import { eq } from "drizzle-orm";
import { existsSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { demoEmail } from "@/config/site";
import { db } from "@/db";
import { canSeePhoto } from "@/db/queries/photos";
import { authSessions, catches, users } from "@/db/schema";
import {
  changePassword,
  changePicture,
  checkLogin,
  deleteAccount,
  register,
  updateProfile,
} from "@/lib/accounts";
import {
  createAuthSession,
  deleteAuthSession,
  findUserByToken,
} from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { readPhoto } from "@/lib/photos";
import { wear } from "@/lib/rewards";

import { errorCode, newUser, PASSWORD, photoWithGps, random } from "./helpers";

const DAY = 86_400_000;

describe("register", () => {
  it("stores a salted hash, never the password", async () => {
    const hashes = await Promise.all(
      [random(), random()].map(async (name) => {
        const id = await register(
          {
            username: `Hash_${name}`,
            email: `${name}@example.com`,
            password: PASSWORD,
          },
          "es",
          name,
        );
        const [user] = await db.select().from(users).where(eq(users.id, id));
        expect(user).toMatchObject({
          username: `hash_${name}`,
          name: `Hash_${name}`,
        });
        return user.passwordHash;
      }),
    );
    expect(hashes[0]).not.toContain(PASSWORD);
    expect(hashes[0]).not.toBe(hashes[1]);
  });

  it("rejects a taken email or username, whatever the case", async () => {
    const user = await newUser();
    const input = {
      username: "other_name",
      email: user.email,
      password: PASSWORD,
    };
    expect(
      await errorCode(
        register({ ...input, email: user.email.toUpperCase() }, "es", "ip-a"),
      ),
    ).toBe("emailTaken");
    expect(
      await errorCode(
        register(
          {
            ...input,
            email: `new-${user.email}`,
            username: user.username.toUpperCase(),
          },
          "es",
          "ip-a",
        ),
      ),
    ).toBe("usernameTaken");
  });

  it("validates on the server", async () => {
    const error = await register(
      { username: "a b", email: "nope", password: "short" },
      "es",
      "ip-b",
    ).catch((error) => error);
    expect(error).toBeInstanceOf(ZodError);
    expect(
      error.issues.map((issue: { message: string }) => issue.message),
    ).toEqual(["usernameInvalid", "emailInvalid", "passwordShort"]);
  });
});

describe("login", () => {
  it("accepts the right password and gives the same error for the rest", async () => {
    const user = await newUser();
    expect(
      await checkLogin({ email: user.email, password: PASSWORD }, "ip-1"),
    ).toBe(user.id);
    expect(
      await errorCode(
        checkLogin({ email: user.email, password: "wrong" }, "ip-1"),
      ),
    ).toBe("badCredentials");
    expect(
      await errorCode(
        checkLogin({ email: "nobody@example.com", password: "wrong" }, "ip-1"),
      ),
    ).toBe("badCredentials");
  });

  it("blocks after five failures, even with the right password", async () => {
    const user = await newUser();
    const attempt = (password: string, ip = "ip-2") =>
      errorCode(checkLogin({ email: user.email, password }, ip));

    for (let i = 0; i < 5; i++)
      expect(await attempt("wrong")).toBe("badCredentials");
    expect(await attempt(PASSWORD)).toBe("tooManyAttempts");
    // The owner can still log in from somewhere else.
    expect(await attempt(PASSWORD, "ip-3")).toBeNull();
  });

  it("starts counting again after a successful login", async () => {
    const user = await newUser();
    const attempt = (password: string) =>
      errorCode(checkLogin({ email: user.email, password }, "ip-4"));

    for (let i = 0; i < 4; i++) await attempt("wrong");
    expect(await attempt(PASSWORD)).toBeNull();
    for (let i = 0; i < 4; i++)
      expect(await attempt("wrong")).toBe("badCredentials");
  });
});

describe("sessions", () => {
  it("finds the user without exposing the hash, until logout", async () => {
    const user = await newUser();
    const token = await createAuthSession(user.id);
    const found = await findUserByToken(token);
    expect(found?.id).toBe(user.id);
    expect(found).not.toHaveProperty("passwordHash");

    const rows = await db
      .select()
      .from(authSessions)
      .where(eq(authSessions.userId, user.id));
    expect(rows[0].id).not.toBe(token);

    await deleteAuthSession(token);
    expect(await findUserByToken(token)).toBeNull();
    expect(await findUserByToken("made-up")).toBeNull();
  });

  it("expires, and is extended while it is used", async () => {
    const user = await newUser();
    const token = await createAuthSession(user.id);
    const setExpiry = (days: number) =>
      db
        .update(authSessions)
        .set({ expiresAt: new Date(Date.now() + days * DAY) })
        .where(eq(authSessions.userId, user.id));

    await setExpiry(3);
    await findUserByToken(token);
    const [row] = await db
      .select()
      .from(authSessions)
      .where(eq(authSessions.userId, user.id));
    expect(row.expiresAt.getTime()).toBeGreaterThan(Date.now() + 29 * DAY);

    await setExpiry(-1);
    expect(await findUserByToken(token)).toBeNull();
  });
});

describe("profile and photos", () => {
  it("stores empty texts as null", async () => {
    const user = await newUser();
    await updateProfile(user.id, { name: " Marta ", bio: "  ", area: "" });
    const [row] = await db.select().from(users).where(eq(users.id, user.id));
    expect(row).toMatchObject({ name: "Marta", bio: null, area: null });
  });

  it("removes EXIF and GPS data and keeps the photo upright", async () => {
    const user = await newUser();
    const photo = await photoWithGps();
    const before = await sharp(await photo.arrayBuffer()).metadata();
    expect(before.orientation).toBe(6);
    // 0x8825 is the tag that points to the GPS block (little-endian).
    expect(before.exif!.includes(Buffer.from([0x25, 0x88]))).toBe(true);

    await changePicture(user, photo);
    const [{ avatar }] = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id));
    for (const size of ["large", "small"] as const) {
      const saved = await sharp(await readPhoto(avatar!, size)).metadata();
      expect(saved).toMatchObject({ format: "webp" });
      expect(saved.exif).toBeUndefined();
      expect(saved.orientation).toBeUndefined();
      expect(saved.height).toBeGreaterThan(saved.width);
    }
  });

  it("rejects files that are not photos, and photos that are too big", async () => {
    const user = await newUser();
    const save = (file: File) => errorCode(changePicture(user, file));
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='9' height='9'/>";

    expect(
      await save(new File(["hello"], "photo.jpg", { type: "image/jpeg" })),
    ).toBe("photoType");
    expect(
      await save(new File([svg], "photo.png", { type: "image/png" })),
    ).toBe("photoType");
    expect(
      await save(new File([new Uint8Array(9 * 1024 * 1024)], "big.jpg")),
    ).toBe("photoSize");
  });

  it("deletes the photo that a drawing, or nothing, takes the place of", async () => {
    const user = await newUser();
    const avatar = async () => {
      const [row] = await db.select().from(users).where(eq(users.id, user.id));
      return row.avatar;
    };
    const next = [
      ["face-cranc", () => wear({ ...user, avatar: photo }, "face-cranc")],
      [null, () => changePicture({ ...user, avatar: photo }, null)],
    ] as const;
    let photo = "";
    for (const [after, change] of next) {
      await changePicture({ ...user, avatar: null }, await photoWithGps());
      photo = (await avatar())!;
      expect(await readPhoto(photo, "small")).toBeTruthy();
      await change();
      expect(await avatar()).toBe(after);
      await expect(readPhoto(photo, "small")).rejects.toThrow("ENOENT");
    }
  });
});

describe("delete account", () => {
  it("belongs to everybody when it is the demo one", async () => {
    const [demo] = await db
      .insert(users)
      .values({
        username: `demo_${random()}`,
        name: "Demo",
        email: demoEmail,
        passwordHash: await hashPassword(PASSWORD),
        locale: "es",
      })
      // It may be there already with a TEST_DATABASE_URL.
      .onConflictDoUpdate({
        target: users.email,
        set: { passwordHash: await hashPassword(PASSWORD) },
      })
      .returning();
    const change = { current: PASSWORD, password: "another-password" };
    expect(await errorCode(changePassword(demo.id, change))).toBe(
      "demoAccount",
    );
    expect(await errorCode(deleteAccount(demo.id, PASSWORD))).toBe(
      "demoAccount",
    );
    expect(
      await errorCode(
        checkLogin({ email: demoEmail, password: PASSWORD }, "ip-demo"),
      ),
    ).toBeNull();
  });

  it("asks for the password, then removes rows and files", async () => {
    const user = await newUser();
    const other = await newUser();
    await changePicture(user, await photoWithGps());
    await db.insert(catches).values({
      userId: user.id,
      speciesId: "sparus-aurata",
      caughtAt: new Date(),
    });
    const [{ avatar }] = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id));
    expect(await canSeePhoto(other.id, avatar!)).toBe(true);

    expect(await errorCode(deleteAccount(user.id, "wrong"))).toBe(
      "wrongPassword",
    );
    await deleteAccount(user.id, PASSWORD);

    expect(await db.select().from(users).where(eq(users.id, user.id))).toEqual(
      [],
    );
    expect(
      await db.select().from(catches).where(eq(catches.userId, user.id)),
    ).toEqual([]);
    const dir = process.env.UPLOAD_DIR!;
    expect(
      existsSync(dir) &&
        readdirSync(dir).filter((file) => file.startsWith(avatar!)),
    ).toEqual([]);
  });
});

describe("changing the password", () => {
  it("asks for the current one and closes every session", async () => {
    const user = await newUser();
    const other = await newUser();
    const token = await createAuthSession(user.id);
    const otherToken = await createAuthSession(other.id);
    const login = (password: string) =>
      errorCode(checkLogin({ email: user.email, password }, "ip-change"));

    const wrong = { current: "wrong", password: "another-password" };
    expect(await errorCode(changePassword(user.id, wrong))).toBe(
      "wrongPassword",
    );
    expect((await findUserByToken(token))?.id).toBe(user.id);

    await changePassword(user.id, { ...wrong, current: PASSWORD });
    expect(await findUserByToken(token)).toBeNull();
    expect((await findUserByToken(otherToken))?.id).toBe(other.id);
    expect(await login(PASSWORD)).toBe("badCredentials");
    expect(await login("another-password")).toBeNull();
  });

  it("wants a good one, and does not let anyone guess", async () => {
    const user = await newUser();
    const error = await changePassword(user.id, {
      current: PASSWORD,
      password: "short",
    }).catch((error) => error);
    expect(error).toBeInstanceOf(ZodError);

    const guess = { current: "wrong", password: "another-password" };
    for (let i = 0; i < 5; i++) await errorCode(changePassword(user.id, guess));
    expect(
      await errorCode(changePassword(user.id, { ...guess, current: PASSWORD })),
    ).toBe("tooManyAttempts");
  });
});
