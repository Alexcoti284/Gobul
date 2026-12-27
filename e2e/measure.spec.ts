import { expect, test } from "@playwright/test";

import { seeded, takePhoto, type Shot } from "@/tests/measure-photo";
import { loadOpenCV } from "@/tests/opencv";

import { deleteAccount, failOnConsoleErrors, signUp } from "./helpers";

async function fishPhoto(shot: Omit<Shot, "random">) {
  const { cv } = await loadOpenCV();
  const { jpeg } = await takePhoto(cv, { ...shot, random: seeded(1) });
  return { name: "fish.jpg", mimeType: "image/jpeg", buffer: jpeg };
}

test("measures a fish with a photo, and gives no number without a reference", async ({
  page,
}) => {
  const checkConsole = failOnConsoleErrors(page);
  await signUp(page);
  await page.goto("/log/catch");
  await page.getByText("Lubina", { exact: true }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Saltar" }).click();

  await page.getByRole("button", { name: "Medir con una foto" }).click();
  const dialog = page.getByRole("dialog");
  const choose = dialog.locator("input[type=file]");
  await choose.setInputFiles(await fishPhoto({ reference: null }));
  // The first photo waits for the 12 MB that measuring needs.
  await expect(dialog.getByRole("alert")).toContainText("No encuentro", {
    timeout: 30_000,
  });
  await expect(dialog).not.toContainText(/\d cm/);

  await choose.setInputFiles(
    await fishPhoto({ reference: "marker", length: 423, tilt: 12 }),
  );
  await expect(dialog.getByText("Talla estimada")).toBeVisible({
    timeout: 30_000,
  });
  await dialog.getByRole("button", { name: "Usar esta talla" }).click();
  await expect(dialog).toBeHidden();
  const length = page.getByRole("textbox");
  const value = await length.inputValue();
  expect(Math.abs(parseFloat(value.replace(",", ".")) - 42.3)).toBeLessThan(2);

  await page.getByRole("button", { name: "Guardar ya" }).click();
  // Without a trip, it is the catch that starts the streak.
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "1 semana de racha" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Título nuevo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("link", { name: "Ver captura" }).click();
  await expect(page.getByText("Talla estimada")).toBeVisible();
  await expect(page.getByText(`${value} cm`)).toBeVisible();

  await deleteAccount(page);
  checkConsole();
});

test("prints the marker at its real size", async ({ page }) => {
  await page.goto("/marker");
  await page.emulateMedia({ media: "print" });
  const box = await page
    .getByRole("img", { name: "Marcador" })
    .locator("path")
    .first()
    .boundingBox();
  // A CSS inch is 96 pixels.
  expect((box!.width / 96) * 25.4).toBeCloseTo(100, 1);
  expect((box!.height / 96) * 25.4).toBeCloseTo(100, 1);
});
