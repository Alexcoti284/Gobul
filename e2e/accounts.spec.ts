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
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Perfil guardado")).toBeVisible();
  // The menu knows before the page is loaded again.
  await expect(page.getByText("Marta Ribera")).toHaveCount(1);
  await page.reload();
  await expect(page.locator("[name=name]")).toHaveValue("Marta Ribera");

  // One of the pictures that come with the app, and then a photo.
  const dialog = page.getByRole("dialog");
  const picture = page.getByRole("button", {
    name: "Cambiar tu imagen de perfil",
  });
  const save = dialog.getByRole("button", { name: "Guardar imagen" });
  await picture.click();
  await expect(save).toBeDisabled();
  await dialog.getByTitle("Candil").click();
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(picture.locator("img[src*='face-candil']")).toBeVisible();
  await picture.click();
  await dialog.locator("input[type=file]").setInputFiles(await photo());
  await save.click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(picture.locator("img[src*='/api/photos/']")).toBeVisible();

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

test("change the password, take the data and log in with the new one", async ({
  page,
}) => {
  const checkConsole = failOnConsoleErrors(page);
  const user = await signUp(page);
  await page.goto("/settings");

  const download = page.waitForEvent("download");
  await page
    .getByRole("link", { name: "Capturas", exact: true })
    .last()
    .click();
  expect((await download).suggestedFilename()).toBe("gobul-capturas.csv");

  await page.getByRole("button", { name: "Cambiar la contraseña" }).click();
  const dialog = page.getByRole("dialog");
  const current = dialog.locator("[name=current]");
  await current.fill("wrong");
  await dialog.locator("[name=password]").fill("another-password");
  await dialog.locator("button[type=submit]").click();
  await expect(current).toHaveAttribute("aria-invalid", "true");
  await expect(current).toHaveAttribute("type", "password");

  const eye = dialog.getByRole("button", { name: "Mostrar la contraseña" });
  await eye.first().click();
  await expect(current).toHaveAttribute("type", "text");
  await current.fill(password);
  await dialog.locator("button[type=submit]").click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Contraseña cambiada")).toBeVisible();

  // This device is still in, and the next one needs the new password.
  await page.reload();
  await expect(page.getByText(user.email)).toBeVisible();
  await page.context().clearCookies();
  await page.goto("/login");
  await page.locator("[name=email]").fill(user.email);
  await page.locator("[name=password]").fill("another-password");
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/feed");

  await deleteAccount(page, "another-password");
  checkConsole();
});
