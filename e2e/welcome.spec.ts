import { expect, test } from "@playwright/test";

const sizes = [
  { width: 375, height: 667 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test("the first screen is for the mascot and the way in", async ({ page }) => {
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    await expect(page.locator("[data-stage=boat]")).toBeInViewport({
      ratio: 0.9,
    });
    await expect(
      page.getByRole("link", { name: "Crear cuenta" }).first(),
    ).toBeInViewport({ ratio: 1 });
    // What the app does waits under the water.
    await expect(page.locator("h2").first()).not.toBeInViewport();
  }
});

test("nothing comes after the ground of the landing", async ({ page }) => {
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    const rest = await page.evaluate(
      () =>
        document.documentElement.scrollHeight -
        document.body.getBoundingClientRect().height,
    );
    expect(rest).toBeLessThan(1);
  }
});

test("without motion, the landing keeps its pictures", async ({ page }) => {
  const models: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/models/")) models.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });

  const picture = page.locator("[data-stage=worm] img").first();
  await picture.scrollIntoViewIfNeeded();
  await expect(picture).toHaveJSProperty("complete", true);
  await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
  await expect(
    page.getByRole("button", { name: "Saludar al siluro" }),
  ).toHaveCount(0);
  expect(models).toEqual([]);
});

test("credits the 3D models of other people", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Créditos" }).click();
  const models = page.getByRole("main").getByRole("listitem");
  await expect(models).toHaveCount(5);
  for (const model of await models.all()) {
    await expect(model).toContainText(/Quaternius|Poly by Google/);
    await expect(
      model.getByRole("link", { name: "Ver en Poly Pizza" }),
    ).toHaveAttribute("href", /^https:\/\/poly\.pizza\/m\//);
    await expect(
      model.getByRole("link", { name: /^CC (0|BY)|^CC0/ }),
    ).toHaveAttribute("href", /^https:\/\/creativecommons\.org\//);
  }
});

test("follows the theme of the device until one is chosen", async ({
  page,
}) => {
  const light = "rgb(234, 241, 243)";
  const dark = "rgb(13, 28, 39)";
  const body = page.locator("body");
  const toggle = page.getByRole("button", {
    name: "Cambiar entre claro y oscuro",
  });

  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(body).toHaveCSS("background-color", dark);

  await toggle.click();
  await expect(body).toHaveCSS("background-color", light);
  // Waits for the server to have it: the button changes the page before.
  await expect
    .poll(async () => (await page.context().cookies()).map(({ name }) => name))
    .toContain("theme");
  await page.goto("/login");
  await expect(body).toHaveCSS("background-color", light);

  await toggle.click();
  await expect(body).toHaveCSS("background-color", dark);
});
