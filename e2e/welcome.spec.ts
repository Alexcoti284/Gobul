import { expect, test } from "@playwright/test";

const sizes = [
  { width: 375, height: 667 },
  { width: 1024, height: 768 },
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

test("the line goes from the boat to the chest around the texts", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    const line = page.locator("svg > path[d^=M][d*=V][d*=C]").last();
    const ends = async () => {
      const [path, chest] = [
        await line.boundingBox(),
        await page.locator("[data-stage=chest]").boundingBox(),
      ];
      return path!.y + path!.height - chest!.y;
    };
    await expect.poll(ends).toBeGreaterThan(0);
    // Nothing of it goes over a text.
    const crossed = await line.evaluate((path: SVGPathElement) => {
      const words = [...document.querySelectorAll("[data-words]")].map((box) =>
        box.getBoundingClientRect(),
      );
      const { left, top } = path.ownerSVGElement!.getBoundingClientRect();
      const length = path.getTotalLength();
      return Array.from({ length: 800 }, (_, i) => {
        const { x, y } = path.getPointAtLength((length * i) / 799);
        return words.some(
          (box) =>
            x + left > box.left &&
            x + left < box.right &&
            y + top > box.top &&
            y + top < box.bottom,
        );
      }).filter(Boolean).length;
    });
    expect(crossed).toBe(0);
  }
});

test("nothing swims or opens over a text", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    await page.locator("[data-stage=chest]").scrollIntoViewIfNeeded();
    const covered = () =>
      page.evaluate(() => {
        const boxes = (query: string) =>
          [...document.querySelectorAll(query)].map((element) =>
            element.getBoundingClientRect(),
          );
        const words = boxes("[data-words]");
        // The fish cross the whole page, so only their height counts.
        const fish = boxes("[data-stop] > [data-scene] [data-shy]").filter(
          ({ top, bottom }) =>
            words.some((box) => top < box.bottom && bottom > box.top),
        );
        const chest = boxes("[data-stage=chest] g").filter(
          ({ left, right, top, bottom }) =>
            words.some(
              (box) =>
                left < box.right &&
                right > box.left &&
                top < box.bottom &&
                bottom > box.top,
            ),
        );
        return fish.length + chest.length;
      });
    expect(await covered()).toBe(0);
  }
});

test("at night the lighthouse points at the mouse", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const beam = page.locator("[data-beam]");
  const angle = async (y: number) => {
    await page.mouse.move(900, y);
    return beam.evaluate((beam) => parseFloat(beam.style.rotate));
  };
  await expect.poll(() => angle(100)).toBeLessThan(0);
  await expect.poll(() => angle(880)).toBeGreaterThan(0);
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
