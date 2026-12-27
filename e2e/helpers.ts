import { randomBytes, randomInt } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import sharp from "sharp";

export const password = "a-good-password";

export async function signUp(page: Page) {
  const username = `e2e_${randomBytes(5).toString("hex")}`;
  // Each test comes from its own address, or the limit of new accounts per
  // address would stop them after a few runs.
  await page.context().setExtraHTTPHeaders({
    "x-forwarded-for": Array.from({ length: 4 }, () => randomInt(1, 255)).join(
      ".",
    ),
  });
  await page.goto("/register");
  await page.locator("[name=username]").fill(username);
  await page.locator("[name=email]").fill(`${username}@example.com`);
  await page.locator("[name=password]").fill(password);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/feed");
  return { username, email: `${username}@example.com` };
}

export async function deleteAccount(page: Page, secret = password) {
  await page.goto("/settings");
  await page
    .getByRole("button", {
      name: /^(Borrar la cuenta|Delete (your )?account)$/,
    })
    .click();
  await page.getByRole("dialog").locator("[name=password]").fill(secret);
  await page.getByRole("dialog").locator("button[type=submit]").click();
  await page.waitForURL((url) => url.pathname === "/");
}

export const photo = async (color = "#2a6fb0") => ({
  name: "photo.jpg",
  mimeType: "image/jpeg",
  buffer: await sharp({
    create: { width: 900, height: 600, channels: 3, background: color },
  })
    .jpeg()
    .toBuffer(),
});

// OpenStreetMap's server is for people, not for tests.
export const withoutMapServer = (page: Page) =>
  page.route("https://tile.openstreetmap.org/**", async (route) =>
    route.fulfill({
      contentType: "image/png",
      body: await sharp({
        create: { width: 256, height: 256, channels: 3, background: "#cfe6ee" },
      })
        .png()
        .toBuffer(),
    }),
  );

export function failOnConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  return () => expect(errors).toEqual([]);
}
