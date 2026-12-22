import { randomBytes } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import sharp from "sharp";

export const password = "a-good-password";

export async function signUp(page: Page) {
  const username = `e2e_${randomBytes(5).toString("hex")}`;
  await page.goto("/register");
  await page.locator("[name=username]").fill(username);
  await page.locator("[name=email]").fill(`${username}@example.com`);
  await page.locator("[name=password]").fill(password);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/feed");
  return { username, email: `${username}@example.com` };
}

export async function deleteAccount(page: Page) {
  await page.goto("/settings");
  await page
    .getByRole("button", {
      name: /^(Borrar la cuenta|Delete (your )?account)$/,
    })
    .click();
  await page.getByRole("dialog").locator("[name=password]").fill(password);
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

export function failOnConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  return () => expect(errors).toEqual([]);
}
