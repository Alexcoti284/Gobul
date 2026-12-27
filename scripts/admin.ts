// What there is no page for. Next to the server it is "node admin.mjs":
//   npm run admin password <username>    a new one, for who forgot theirs
//   npm run admin delete <username> yes  the account and all it has
import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";

import { db, pool } from "@/db";
import { catches, users } from "@/db/schema";
import { removeAccount, setPassword } from "@/lib/accounts";

// Without the letters and numbers that look alike, as someone will copy it.
const symbols = "abcdefghjkmnpqrstuvwxyz23456789";
const newPassword = () =>
  Array.from({ length: 12 }, () => symbols[randomInt(symbols.length)]).join("");

const [command, username = "", confirm] = process.argv.slice(2);
const [user] = await db
  .select()
  .from(users)
  .where(eq(users.username, username.toLowerCase()));

if (!["password", "delete"].includes(command) || !username) {
  console.error("Use: password <username> | delete <username> yes");
  process.exitCode = 1;
} else if (!user) {
  console.error(`There is nobody called ${username}`);
  process.exitCode = 1;
} else if (command === "password") {
  const password = newPassword();
  await setPassword(user.id, password);
  console.log(`New password of ${user.username}: ${password}`);
  console.log("Their devices have been logged out. Ask them to change it.");
} else if (confirm !== "yes") {
  const total = await db.$count(catches, eq(catches.userId, user.id));
  console.log(
    `${user.username} (${user.name}) has ${total} catches. Nothing has been deleted: add "yes" at the end to do it, for good.`,
  );
} else {
  await removeAccount(user);
  console.log(`${user.username} is gone, with everything they had`);
}
await pool.end();
