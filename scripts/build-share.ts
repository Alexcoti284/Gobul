// Draws public/icons/share.png, what a chat shows when someone shares a link: the
// top of the landing page, with the name in place of the text and the buttons.
// Run it with the app running, after changing that drawing.
import { chromium } from "@playwright/test";
import sharp from "sharp";

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: "light",
  reducedMotion: "reduce",
});
await page.goto(process.env.BASE_URL ?? "http://localhost:3000");
await page.addStyleTag({
  content: `
    header > div, h1, h1 + div { visibility: hidden }
    header > a { position: absolute; top: 150px; left: 60px; scale: 2.9; transform-origin: 0 0 }
  `,
});
await page.waitForTimeout(500);
await sharp(await page.screenshot())
  .png({ palette: true, compressionLevel: 9 })
  .toFile("public/icons/share.png");
await browser.close();
