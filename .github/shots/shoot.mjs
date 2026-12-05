// Screenshots of the first page's tab bar, its lens held, in Chromium and in WebKit as an iPhone has it.
import { chromium, webkit, devices } from "playwright";
import { mkdirSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:5199/";
const out = process.argv[3] ?? "shots";
mkdirSync(out, { recursive: true });

const runs = [
  ["chromium", chromium, devices["Pixel 7"]],
  ["webkit", webkit, devices["iPhone 15 Pro"]],
];

for (const [name, type, device] of runs) {
  const browser = await type.launch();
  const page = await browser.newPage({ ...device, hasTouch: false, isMobile: false, viewport: { width: 400, height: 860 }, deviceScaleFactor: 3 });
  const logs = [];
  page.on("console", (m) => logs.push(`${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => logs.push(`error: ${e.message}`));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const bar = page.locator(".lq-tab-bar").first();
  await bar.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const preview = page.locator(".preview-stage").first();
  await preview.screenshot({ path: `${out}/${name}-rest.png` });
  const tabs = bar.locator(".lq-tab");
  const box = await tabs.nth(1).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(900);
  await preview.screenshot({ path: `${out}/${name}-held.png` });
  logs.push("held: bends=" + (await page.evaluate(() => document.querySelector(".lq-tab-bar")?.hasAttribute("data-bends"))) + " drawnInLens=" + (await page.evaluate(() => !!document.querySelector(".lq-tab-lens > .lq-drawn"))));
  // Dragged towards the bar's end, held.
  await page.mouse.move(box.x + box.width * 1.6, box.y + box.height / 2, { steps: 12 });
  await page.waitForTimeout(700);
  await preview.screenshot({ path: `${out}/${name}-held-end.png` });
  await page.mouse.up();
  const info = await page.evaluate(() => ({
    ua: navigator.userAgent,
    bends: document.querySelector(".lq-tab-bar")?.hasAttribute("data-bends"),
    canvases: [...document.querySelectorAll(".preview-stage canvas")].map((c) => [c.className, c.width, c.height, c.parentElement?.className]),
  }));
  logs.push(JSON.stringify(info));
  const { writeFileSync } = await import("node:fs");
  writeFileSync(`${out}/${name}-log.txt`, logs.join("\n"));
  await browser.close();
}
