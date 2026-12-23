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
    await expect(
      page.getByRole("button", { name: "Saludar al siluro" }),
    ).toBeInViewport();
    await expect(
      page.getByRole("link", { name: "Crear cuenta" }).first(),
    ).toBeInViewport({ ratio: 1 });
    // The species wait further down.
    await expect(page.locator("main ul").first()).not.toBeInViewport();
  }
});

test("follows the theme of the device until one is chosen", async ({
  page,
}) => {
  const light = "rgb(255, 251, 242)";
  const dark = "rgb(15, 33, 50)";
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
