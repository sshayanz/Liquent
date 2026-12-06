// Measures the consumer page (see app.tsx) in Chromium and in WebKit as an
// iPhone has it: how much the library does at rest, while the page scrolls,
// while the tab bar is held and while the slider is dragged, and whether its
// glass bends. Writes measure.txt and screenshots to the given folder.
import { chromium, webkit, devices } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:5198").replace(/\/$/, "");
const out = process.argv[3] ?? "measure";
mkdirSync(out, { recursive: true });
const lines = [];
const log = (line) => {
  lines.push(line);
  console.log(line);
};

// Counts every animation frame asked for, and every one the page paints.
const PROBE = () => {
  const ask = window.requestAnimationFrame.bind(window);
  window.__asked = 0;
  window.__callers = new Map();
  window.requestAnimationFrame = (callback) => {
    window.__asked++;
    const name = callback.name || (new Error().stack ?? "").split("\n")[2]?.trim().slice(0, 80) || "?";
    window.__callers.set(name, (window.__callers.get(name) ?? 0) + 1);
    return ask(callback);
  };
  window.__frames = [];
  const tick = (now) => {
    window.__frames.push(now);
    ask(tick);
  };
  ask(tick);
};

const stats = async (page, ms, during) => {
  await page.evaluate(() => {
    window.__asked = 0;
    window.__frames = [];
  });
  const cdp = page.__cdp;
  const before = cdp ? await cdp.send("Performance.getMetrics") : null;
  await Promise.all([page.waitForTimeout(ms), during?.()]);
  const after = cdp ? await cdp.send("Performance.getMetrics") : null;
  const { asked, frames } = await page.evaluate(() => ({ asked: window.__asked, frames: window.__frames }));
  const gaps = frames.slice(1).map((t, i) => t - frames[i]);
  const long = gaps.filter((g) => g > 25).length;
  const worst = gaps.length ? Math.max(...gaps) : 0;
  const seconds = ms / 1000;
  let cpu = "";
  if (before && after) {
    const value = (m, name) => m.metrics.find((x) => x.name === name)?.value ?? 0;
    const busy = value(after, "TaskDuration") - value(before, "TaskDuration");
    cpu = ` main thread busy ${Math.round((busy / seconds) * 100)}%`;
  }
  return `frames ${Math.round(frames.length / seconds)}/s, long (>25ms) ${long}, worst ${Math.round(worst)}ms, library frames asked ${Math.round(asked / seconds)}/s${cpu}`;
};

const state = (page) =>
  page.evaluate(() => {
    const bar = document.querySelector(".lq-tab-bar");
    const canvases = document.querySelectorAll("canvas").length;
    const drawn = [...document.querySelectorAll("[data-drawn]")].map((e) => `${e.className.split(" ")[1] ?? e.className}:${e.getAttribute("data-drawn")}`);
    const filtered = [...document.querySelectorAll(".lq-glass")].filter((e) => getComputedStyle(e).backdropFilter.includes("url(")).length;
    const glass = document.querySelectorAll(".lq-glass").length;
    const blur = document.querySelector(".lq-glass") ? getComputedStyle(document.querySelector(".lq-glass")).backdropFilter || getComputedStyle(document.querySelector(".lq-glass")).webkitBackdropFilter : "";
    return `glass ${glass}, refracting by filter ${filtered}, drawn ${drawn.length} [${drawn.slice(0, 6).join(" ")}], canvases ${canvases}, bar bends=${bar?.hasAttribute("data-bends")}, first glass backdrop-filter: ${blur.slice(0, 80)}`;
  });

const runs = [
  ["chromium", chromium, devices["Pixel 7"]],
  ["webkit", webkit, devices["iPhone 15 Pro"]],
];
const variants = [
  ["plain", ""],
  ["picture", "?picture"],
  ["fa", "?fa"],
];

for (const [name, type, device] of runs) {
  const browser = await type.launch();
  for (const [variant, query] of variants) {
    const page = await browser.newPage({ ...device, hasTouch: false, isMobile: false, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.addInitScript(PROBE);
    if (name === "chromium") {
      page.__cdp = await page.context().newCDPSession(page);
      await page.__cdp.send("Performance.enable");
    }
    const started = Date.now();
    await page.goto(`${base}/${query}`, { waitUntil: "load" });
    await page.waitForSelector(".lq-tab-bar");
    log(`\n== ${name} ${variant}: ready in ${Date.now() - started}ms`);
    await page.waitForTimeout(2000);
    log(`  state: ${await state(page)}`);
    log(`  at rest:      ${await stats(page, 3000)}`);
    await page.screenshot({ path: `${out}/${name}-${variant}-top.png` });
    log(
      `  scrolling:    ${await stats(page, 3000, async () => {
        await page.mouse.move(195, 400);
        for (let i = 0; i < 30; i++) {
          await page.mouse.wheel(0, 60);
          await page.waitForTimeout(90);
        }
      })}`,
    );
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${name}-${variant}-scrolled.png` });
    log(`  after scroll: ${await stats(page, 2000)}`);
    // Holding the tab bar: its lens lifts and is dragged across.
    const tab = await page.locator(".lq-tab-bar .lq-tab").nth(0).boundingBox();
    const last = await page.locator(".lq-tab-bar .lq-tab").nth(3).boundingBox();
    await page.mouse.move(tab.x + tab.width / 2, tab.y + tab.height / 2);
    await page.mouse.down();
    log(
      `  tab bar held: ${await stats(page, 2000, async () => {
        await page.waitForTimeout(500);
        await page.mouse.move(last.x + last.width / 2, last.y + last.height / 2, { steps: 40 });
      })}`,
    );
    await page.screenshot({ path: `${out}/${name}-${variant}-held.png` });
    log(`  held state: ${await page.evaluate(() => { const b = document.querySelector(".lq-tab-bar"); return `lifted=${b?.hasAttribute("data-lifted")} bends=${b?.hasAttribute("data-bends")} lens drawn=${!!b?.querySelector(".lq-tab-lens > .lq-drawn")}`; })}`);
    await page.mouse.up();
    log(`  after lift:   ${await stats(page, 2000)}`);
    // The slider dragged.
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(400);
    const thumb = await page.locator(".lq-slider-thumb").first().boundingBox();
    if (thumb) {
      await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
      await page.mouse.down();
      log(
        `  slider drag:  ${await stats(page, 2000, async () => {
          await page.mouse.move(thumb.x + 200, thumb.y + thumb.height / 2, { steps: 40 });
        })}`,
      );
      await page.screenshot({ path: `${out}/${name}-${variant}-slider.png` });
      await page.mouse.up();
    }
    log(`  idle again:   ${await stats(page, 3000)}`);
    // What asks for frames while the page is left alone.
    await page.evaluate(() => window.__callers.clear());
    await page.waitForTimeout(2000);
    log(`  idle askers:  ${await page.evaluate(() => [...window.__callers].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}×${v}`).join(", ") || "none")}`);
    // What changes the page while it's left alone: each change wakes glass that's resting.
    log(
      `  idle changes: ${await page.evaluate(
        () =>
          new Promise((done) => {
            const seen = new Map();
            const watch = new MutationObserver((records) => {
              for (const r of records) {
                const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
                const name = `${r.type}:${r.attributeName ?? ""}@${(t?.className?.baseVal ?? t?.className ?? t?.nodeName ?? "").toString().split(" ").slice(0, 2).join(".")}`;
                seen.set(name, (seen.get(name) ?? 0) + 1);
              }
            });
            watch.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
            setTimeout(() => {
              watch.disconnect();
              done([...seen].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}×${v}`).join(", ") || "none");
            }, 2000);
          }),
      )}`,
    );
    // A new screen: every control mounted afresh, as an app's router does.
    await page.evaluate(() => window.remount());
    log(`  new screen:   ${await stats(page, 3000)}`);
    if (errors.length) log(`  errors: ${errors.slice(0, 5).join(" | ")}`);
    await page.close();
  }
  await browser.close();
}
writeFileSync(`${out}/measure.txt`, lines.join("\n") + "\n");
