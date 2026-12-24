import { expect, test } from "@playwright/test";

import {
  deleteAccount,
  failOnConsoleErrors,
  password,
  photo,
  signUp,
} from "./helpers";

test("register, edit the profile, change language, log in again and delete", async ({
  page,
}) => {
  const checkConsole = failOnConsoleErrors(page);
  const user = await signUp(page);

  await page.goto("/settings");
  await page.locator("[name=name]").fill("Marta Ribera");
  await page.locator("[name=bio]").fill("Lubinas al amanecer.");
  await page.locator("input[type=file]").setInputFiles(await photo());
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Perfil guardado")).toBeVisible();
  // The menu knows before the page is loaded again.
  await expect(page.getByText("Marta Ribera")).toHaveCount(1);
  await page.reload();
  await expect(page.locator("[name=name]")).toHaveValue("Marta Ribera");
  await expect(
    page.locator("main img[src*='/api/photos/']").first(),
  ).toBeVisible();

  // The page changes at once, and the profile remembers it on another device.
  await page.getByRole("button", { name: "English" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Settings", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await page.context().clearCookies();
  await page.goto("/settings");
  await page.waitForURL("**/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  await page.locator("[name=email]").fill(user.email);
  await page.locator("[name=password]").fill("wrong");
  await page.locator("button[type=submit]").click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  await page.locator("[name=password]").fill(password);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/feed");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await deleteAccount(page);
  await page.goto("/settings");
  await page.waitForURL("**/login");
  checkConsole();
});

test("shows form errors next to each field without losing what was typed", async ({
  page,
}) => {
  await page.goto("/register");
  await page.locator("[name=username]").fill("a b");
  await page.locator("[name=email]").fill("nope");
  await page.locator("[name=password]").fill("short");
  await page.locator("button[type=submit]").click();
  await expect(page.locator("[aria-invalid=true]")).toHaveCount(3);
  await expect(page.locator("[name=username]")).toHaveValue("a b");
  await expect(page.locator("[name=username]")).toBeFocused();
});
