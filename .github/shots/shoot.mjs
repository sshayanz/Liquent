// Screenshots of glass held, in Chromium and in WebKit as an iPhone has it:
// the first page's tab bar, the segmented control's page, and the first
// page's segmented control and slider on their panel of glass.
import { chromium, webkit, devices } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:5199").replace(/\/$/, "");
const out = process.argv[3] ?? "shots";
mkdirSync(out, { recursive: true });

const runs = [
  ["chromium", chromium, devices["Pixel 7"]],
  ["webkit", webkit, devices["iPhone 15 Pro"]],
];
const targets = [
  ["tab", "/docs/components/tab-bar", ".preview-stage .lq-tab-bar", 1, 1.6, ".preview-stage"],
  ["seg", "/docs/components/segmented-control", ".preview-stage .lq-segmented", 1, 1.7, ".preview-stage"],
  // On a panel of glass: the lens must show the panel, not the bare picture.
  ["hero-seg", "/", ".hero-panel .lq-segmented", 0, 1.7, ".hero-panel"],
  // Light page, plain backdrop: the lens over the bar's own glass and the page.
  ["tab-plain", "/docs/components/tab-bar", ".preview-stage .lq-tab-bar", 0, 1.6, ".preview-stage", "plain"],
  ["seg-plain", "/docs/components/segmented-control", ".preview-stage .lq-segmented", 0, 1.7, ".preview-stage", "plain"],
  ["seg-sand", "/docs/components/segmented-control", ".preview-stage .lq-segmented", 0, 1.7, ".preview-stage", "sand"],
  ["seg-white", "/docs/components/segmented-control", ".preview-stage .lq-segmented", 0, 1.7, ".preview-stage", "white"],
  // The landing page, top and whole.
  ["home", "/", null, 0, 0, null, "page"],
];

for (const [name, type, device] of runs) {
  const browser = await type.launch();
  const logs = [];
  for (const [target, path, selector, index, far, stage, scene] of targets) {
    const page = await browser.newPage({ ...device, hasTouch: false, isMobile: false, viewport: { width: 400, height: 860 }, deviceScaleFactor: 3, colorScheme: "light" });
    page.on("console", (m) => logs.push(`${target} ${m.type()}: ${m.text()}`));
    page.on("pageerror", (e) => logs.push(`${target} error: ${e.message}`));
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    if (scene === "page") {
      await page.screenshot({ path: `${out}/${name}-${target}-top.png` });
      await page.setViewportSize({ width: 1280, height: 860 });
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${out}/${name}-${target}-wide.png`, fullPage: true });
      await page.close();
      continue;
    }
    if (scene === "plain" || scene === "white") {
      await page.locator(".swatches button").last().click();
      await page.waitForTimeout(600);
    }
    if (scene === "sand") {
      await page.locator(".swatches button").nth(3).click();
      await page.waitForTimeout(1500);
    }
    if (scene === "white") {
      await page.addStyleTag({ content: ".preview-stage{background:#fff !important;background-image:none !important} .preview-stage .backdrop{display:none !important}" });
      await page.waitForTimeout(300);
    }
    const bar = page.locator(selector).first();
    await bar.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const preview = page.locator(stage).first();
    await preview.screenshot({ path: `${out}/${name}-${target}-rest.png` });
    const box = await bar.locator(".lq-tab").nth(index).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(900);
    await preview.screenshot({ path: `${out}/${name}-${target}-held.png` });
    logs.push(`${target} held: bends=${await bar.evaluate((b) => b.hasAttribute("data-bends"))} drawn=${await bar.evaluate((b) => !!b.querySelector(".lq-tab-lens > .lq-drawn"))}`);
    await page.mouse.move(box.x + box.width * (far / 2 + 0.25), box.y + box.height / 2, { steps: 8 });
    await page.waitForTimeout(120);
    await preview.screenshot({ path: `${out}/${name}-${target}-mid.png` });
    await page.mouse.move(box.x + box.width * far, box.y + box.height / 2, { steps: 12 });
    await page.waitForTimeout(700);
    await preview.screenshot({ path: `${out}/${name}-${target}-end.png` });
    await page.mouse.up();
    await page.waitForTimeout(120);
    await preview.screenshot({ path: `${out}/${name}-${target}-let.png` });
    await page.waitForTimeout(900);
    await preview.screenshot({ path: `${out}/${name}-${target}-after.png` });
    await page.close();
  }
  // The components' own pages, at rest: each first example.
  for (const slug of ["list", "navigation-bar", "card", "gauge", "disclosure"]) {
    const page = await browser.newPage({ ...device, hasTouch: false, isMobile: false, viewport: { width: 420, height: 900 }, deviceScaleFactor: 2 });
    page.on("pageerror", (e) => logs.push(`${slug} error: ${e.message}`));
    await page.goto(`${base}/docs/components/${slug}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const stage = page.locator(".preview-stage").first();
    await stage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await stage.screenshot({ path: `${out}/${name}-page-${slug}.png` });
    // The card's backdrop moves: a second look, a moment later.
    if (slug === "card") {
      await page.waitForTimeout(1500);
      await stage.screenshot({ path: `${out}/${name}-page-${slug}-later.png` });
    }
  }
  writeFileSync(`${out}/${name}-log.txt`, logs.join("\n"));
  await browser.close();
}
