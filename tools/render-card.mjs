import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const input = resolve(root, process.argv[2] || "dist/fardachi-card.svg");
const output = resolve(root, process.argv[3] || "dist/fardachi-card.png");
await mkdir(resolve(root, "dist"), { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1080, height: 1350 },
    deviceScaleFactor: 1
  });
  await page.goto(pathToFileURL(input).href, { waitUntil: "load" });
  await page.screenshot({ path: output, type: "png" });
  process.stdout.write(`Rendered ${output}\n`);
} finally {
  await browser.close();
}
