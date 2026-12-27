import { expect, test, type Page } from "@playwright/test";

import {
  deleteAccount,
  failOnConsoleErrors,
  photo,
  signUp,
  withoutMapServer,
} from "./helpers";

const fact = (page: Page, label: string) =>
  page
    .locator("dl > div")
    .filter({ has: page.locator("dt", { hasText: label }) })
    .locator("dd");

test("from signing up to completing a catch days later, keeping the spot secret", async ({
  page,
  browser,
}) => {
  const checkConsole = failOnConsoleErrors(page);
  const dialog = page.getByRole("dialog");
  const next = page.getByRole("button", { name: "Continuar" });
  const skip = page.getByRole("button", { name: "Saltar" });
  await withoutMapServer(page);
  await page.context().grantPermissions(["geolocation"]);
  await page
    .context()
    .setGeolocation({ latitude: 41.385123, longitude: 2.203456 });
  await signUp(page);

  // Someone new knows where to start, and has something to look at.
  const steps = page.getByRole("region", { name: "Primeros pasos" });
  await expect(steps.getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Descubrir" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  // A spot, private unless the angler says otherwise.
  await steps.getByRole("link", { name: "Guarda un spot" }).click();
  await page.waitForURL("**/spots");
  await page.getByRole("button", { name: "Añadir" }).click();
  await dialog.getByRole("button", { name: "Usar mi ubicación" }).click();
  await expect(dialog.locator("[name=lat]")).toHaveValue(/^41\.3851/);
  await dialog.locator("[name=name]").fill("Roca del secreto");
  await expect(dialog.getByLabel("Spot público")).not.toBeChecked();
  await dialog.getByRole("button", { name: "Guardar spot" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Solo lo ves tú").first()).toBeVisible();

  // A trip there.
  await page.getByRole("link", { name: "Registrar" }).first().click();
  await page.getByRole("link", { name: "Empezar una salida" }).click();
  await page
    .getByLabel("Spot", { exact: true })
    .selectOption("Roca del secreto");
  await page.getByRole("button", { name: "Empezar" }).click();
  await page.waitForURL(/\/trips\/[0-9a-f-]{36}$/);
  const tripUrl = page.url();
  await expect(
    page.getByRole("heading", { name: "Salida en curso" }),
  ).toBeVisible();

  // A catch with a photo and without its weight.
  await page.getByRole("link", { name: "Apuntar captura" }).first().click();
  await page.getByText("Lubina", { exact: true }).click();
  await next.click();
  await page.locator("main input[type=file]").setInputFiles(await photo());
  await next.click();
  await page.getByLabel("Talla en cm").fill("42,5");
  await next.click();
  await expect(page.getByLabel("Peso en kg")).toBeFocused();
  await skip.click();
  await skip.click();
  await page.getByText("Sí, la solté").click();
  await page.getByRole("button", { name: "Guardar captura" }).click();
  const title = (name: string) =>
    page.getByRole("heading", { level: 1, name, exact: true });
  await expect(title("Nueva en tu bestiario: Lubina")).toBeVisible();

  // The first one brings a title and a chest.
  await next.click();
  await expect(title("Título nuevo")).toBeVisible();
  await page.getByRole("button", { name: "Ponérmelo" }).click();
  await expect(page.getByRole("button", { name: "En uso" })).toBeDisabled();
  await next.click();
  await expect(title("Te has ganado un cofre")).toBeVisible();
  await page.getByRole("button", { name: "Abrir cofre" }).click();
  await expect(dialog).toContainText("Te ha tocado");
  await dialog.getByRole("button", { name: "Usarlo ya" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Ir a la salida" }).click();

  // The end of the day.
  await page.getByRole("button", { name: "Terminar salida" }).click();
  await dialog.getByRole("button", { name: "Terminar salida" }).click();
  await expect(dialog).toContainText("Buena jornada");
  await expect(dialog).toContainText("1 semana de racha");
  await dialog.getByRole("button", { name: "Ver la salida" }).click();
  await expect(page.getByText("Salida en curso")).toHaveCount(0);

  await page.goto("/feed");
  const post = page.getByRole("article");
  await expect(post).toHaveCount(1);
  await expect(steps.getByRole("link")).toHaveText(["Sigue a alguien"]);
  await expect(post).toContainText("42,5 cm");
  await expect(post).toContainText("Sin apuntar");
  await expect(post.getByRole("img", { name: /Lubina/ })).toHaveJSProperty(
    "complete",
    true,
  );

  await page.goto("/stats");
  await expect(fact(page, "Salidas")).toHaveText("1");
  await expect(fact(page, "Capturas")).toHaveText("1");
  await expect(page.getByRole("row", { name: /Lubina/ })).toContainText(
    /42,5 cm.*Sin apuntar/,
  );

  await page.goto("/bestiary");
  await expect(
    page.getByText(/^1 de \d+ especies pescadas$/).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Lubina 1 captura" }).click();
  await dialog.getByRole("link", { name: "Ver su ficha" }).click();
  await page.waitForURL("**/bestiary/dicentrarchus-labrax");
  await expect(fact(page, "Veces pescada")).toHaveText("1");
  await expect(fact(page, "Récord de talla")).toHaveText("42,5 cm");
  await expect(fact(page, "Récord de peso")).toContainText("Sin apuntar");

  // Later, from the same place, the weight.
  await page.getByRole("link", { name: /42,5 cm.*Sin apuntar/ }).click();
  await page.waitForURL(/\/catches\/[0-9a-f-]{36}$/);
  const catchUrl = page.url();
  await page.getByRole("button", { name: /^Peso.*Sin apuntar/ }).click();
  await dialog.getByLabel("Peso en kg").fill("0,935");
  await dialog.getByRole("button", { name: "Guardar" }).click();
  await expect(
    page.getByRole("button", { name: /^Peso.*0,935 kg/ }),
  ).toBeVisible();

  // Escape closes the calendar, and only then what is being edited.
  await page.getByRole("button", { name: /^Fecha/ }).click();
  await dialog.getByRole("button", { name: "Abrir el calendario" }).click();
  const calendar = dialog.getByRole("button", { name: "Listo" });
  await expect(calendar).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(calendar).toBeHidden();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page.goto("/bestiary/dicentrarchus-labrax");
  await expect(fact(page, "Récord de peso")).toHaveText("0,935 kg");
  await expect(fact(page, "Peso medio")).toContainText("0,935 kg");

  // Another angler sees the catch and the trip, but not where they happened.
  const visitor = await (
    await browser.newContext({ locale: "es-ES" })
  ).newPage();
  await withoutMapServer(visitor);
  await signUp(visitor);
  for (const url of [catchUrl, tripUrl]) {
    const response = await visitor.goto(url);
    await expect(visitor.getByText("Spot privado")).toBeVisible();
    expect(await response!.text()).not.toMatch(/41\.385|2\.2034|del secreto/);
  }
  const map = await visitor.goto("/spots");
  expect(await map!.text()).not.toMatch(/41\.385|2\.2034|del secreto/);

  await deleteAccount(visitor);
  await visitor.context().close();
  await deleteAccount(page);
  checkConsole();
});

test("chooses the start of a past trip in the calendar", async ({ page }) => {
  const checkConsole = failOnConsoleErrors(page);
  await signUp(page);
  await page.goto("/log/past-trip");
  await page.getByRole("button", { name: "Abrir el calendario" }).click();
  await expect(
    page.getByRole("button", { name: "Mes siguiente" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Mes anterior" }).click();
  await page.getByRole("button", { name: /\b10 de / }).click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.getByRole("combobox", { name: /^Hora/ }).selectOption("07");
  await page.getByRole("combobox", { name: /^Minutos/ }).selectOption("30");
  await page.getByRole("button", { name: "Listo" }).click();
  await expect(page.getByLabel("Empezó")).toHaveValue(/-11T07:30$/);

  await page.getByLabel("Horas").fill("3");
  await page.getByRole("button", { name: "Guardar salida" }).click();
  await page.waitForURL(/\/trips\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("main")).toContainText(/\b11 de .*7:30/);
  await deleteAccount(page);
  checkConsole();
});

test("counts what is pressed while the page is still loading", async ({
  page,
}) => {
  const checkConsole = failOnConsoleErrors(page);
  await signUp(page);

  // With a slow phone, a page is seen and pressed before its scripts arrive.
  const { promise: scripts, resolve: arrive } = Promise.withResolvers<void>();
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await scripts;
    await route.continue();
  });
  const next = page.getByRole("button", { name: "Continuar" });
  await page.goto("/log/catch", { waitUntil: "commit" });
  await page.getByText("Lubina", { exact: true }).click();
  await expect(next).toBeDisabled();
  arrive();
  await expect(next).toBeEnabled();
  // It stays where the list was, not at the top.
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);

  await page.unrouteAll({ behavior: "wait" });
  await deleteAccount(page);
  checkConsole();
});
