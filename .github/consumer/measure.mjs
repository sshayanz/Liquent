// Measures the consumer page (see app.tsx) in Chromium and in WebKit as an
// iPhone has it: the first seconds after it opens, at rest, while it scrolls,
// and while each control is used, and whether its glass bends. Writes
// measure.txt and screenshots to the given folder.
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

// Counts every animation frame asked for, by whom, and every one painted.
const PROBE = () => {
  const ask = window.requestAnimationFrame.bind(window);
  window.__asked = 0;
  window.__callers = new Map();
  window.requestAnimationFrame = (callback) => {
    window.__asked++;
    const name = callback.name || "anonymous";
    window.__callers.set(name, (window.__callers.get(name) ?? 0) + 1);
    return ask(callback);
  };
  window.__all = [];
  window.__frames = [];
  const tick = (now) => {
    window.__frames.push(now);
    window.__all.push(now);
    ask(tick);
  };
  ask(tick);
};

// In Chromium, the functions that took the most of the main thread's time
// while `during` ran, by their own time, in ms.
const profile = async (page, during) => {
  const cdp = page.__cdp;
  if (!cdp) return "";
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
  await cdp.send("Profiler.start");
  await during();
  const { profile: made } = await cdp.send("Profiler.stop");
  const self = new Map();
  const step = made.timeDeltas.reduce((a, b) => a + b, 0) / Math.max(1, made.samples.length) / 1000;
  const byId = new Map(made.nodes.map((n) => [n.id, n]));
  for (const id of made.samples) {
    const node = byId.get(id);
    const name = `${node.callFrame.functionName || "(anonymous)"}${node.callFrame.url.includes("index-") || node.callFrame.url.includes("/assets/") ? "" : ""}`;
    if (name === "(idle)" || name === "(program)" || name === "(garbage collector)") continue;
    self.set(name, (self.get(name) ?? 0) + step);
  }
  return [...self].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${Math.round(v)}`).join(", ");
};

const stats = async (page, ms, during) => {
  await page.evaluate(() => {
    window.__asked = 0;
    window.__frames = [];
    window.__callers.clear();
  });
  const cdp = page.__cdp;
  const before = cdp ? await cdp.send("Performance.getMetrics") : null;
  await Promise.all([page.waitForTimeout(ms), during?.()]);
  const after = cdp ? await cdp.send("Performance.getMetrics") : null;
  const { asked, frames, callers } = await page.evaluate(() => ({
    asked: window.__asked,
    frames: window.__frames,
    callers: [...window.__callers].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k}×${v}`).join(" "),
  }));
  const gaps = frames.slice(1).map((t, i) => t - frames[i]);
  const seconds = ms / 1000;
  const long = gaps.filter((g) => g > 25).length;
  const worst = gaps.length ? Math.round(Math.max(...gaps)) : 0;
  let cpu = "";
  if (before && after) {
    const value = (m, name) => m.metrics.find((x) => x.name === name)?.value ?? 0;
    const share = (name) => Math.round(((value(after, name) - value(before, name)) / seconds) * 100);
    cpu = `, busy ${share("TaskDuration")}% (script ${share("ScriptDuration")}%, style ${share("RecalcStyleDuration")}%, layout ${share("LayoutDuration")}%)`;
  }
  return `${Math.round(frames.length / seconds)} fps, long ${long}, worst ${worst}ms, asked ${Math.round(asked / seconds)}/s${cpu}${callers ? ` [${callers}]` : ""}`;
};

const center = async (page, selector, index = 0) => {
  const box = await page.locator(selector).nth(index).boundingBox();
  return box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : null;
};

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
    await page.goto(`${base}/${query}`, { waitUntil: "load" });
    await page.waitForSelector(".lq-tab-bar");
    log(`\n== ${name} ${variant}`);
    // The first six seconds, half a second at a time: frames painted in each, per second.
    await page.waitForTimeout(6000);
    const opening = await page.evaluate(() => {
      const all = window.__all;
      const start = all[0] ?? 0;
      const buckets = Array(12).fill(0);
      for (const t of all) {
        const at = Math.floor((t - start) / 500);
        if (at < 12) buckets[at] += 2;
      }
      return buckets;
    });
    log(`  opening fps:   ${opening.join(" ")}`);
    log(`  at rest:       ${await stats(page, 2000)}`);
    await page.screenshot({ path: `${out}/${name}-${variant}-top.png` });

    log(
      `  scrolling:     ${await stats(page, 3000, async () => {
        await page.mouse.move(195, 400);
        for (let i = 0; i < 30; i++) {
          await page.mouse.wheel(0, 60);
          await page.waitForTimeout(90);
        }
      })}`,
    );
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${name}-${variant}-scrolled.png` });

    // The tab bar held, its lens dragged across.
    const first = await center(page, ".lq-tab-bar .lq-tab", 0);
    const last = await center(page, ".lq-tab-bar .lq-tab", 3);
    await page.mouse.move(first.x, first.y);
    await page.mouse.down();
    log(
      `  tab bar held:  ${await stats(page, 2000, async () => {
        await page.waitForTimeout(500);
        await page.mouse.move(last.x, last.y, { steps: 40 });
      })}`,
    );
    await page.screenshot({ path: `${out}/${name}-${variant}-held.png` });
    log(`  held:          ${await page.evaluate(() => { const b = document.querySelector(".lq-tab-bar"); return `bends=${b?.hasAttribute("data-bends")} drawn=${!!b?.querySelector(".lq-tab-lens > .lq-drawn")}`; })}`);
    await page.mouse.up();
    log(`  after lift:    ${await stats(page, 1500)}`);

    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    // The segmented control held, its lens dragged across.
    const day = await center(page, ".lq-segmented .lq-tab", 0);
    const year = await center(page, ".lq-segmented .lq-tab", 3);
    await page.mouse.move(day.x, day.y);
    await page.mouse.down();
    log(
      `  segment held:  ${await stats(page, 2000, async () => {
        await page.waitForTimeout(400);
        await page.mouse.move(year.x, year.y, { steps: 40 });
      })}`,
    );
    await page.screenshot({ path: `${out}/${name}-${variant}-segment.png` });
    await page.mouse.up();
    await page.waitForTimeout(800);

    // Switches tapped, one after another.
    log(
      `  switches:      ${await stats(page, 2000, async () => {
        for (let i = 0; i < 3; i++) {
          const at = await center(page, ".lq-switch", i);
          if (!at) continue;
          await page.mouse.click(at.x, at.y);
          await page.waitForTimeout(250);
        }
      })}`,
    );

    // The slider dragged.
    const thumb = await center(page, ".lq-slider-thumb", 0);
    if (thumb) {
      await page.mouse.move(thumb.x, thumb.y);
      await page.mouse.down();
      log(
        `  slider drag:   ${await stats(page, 2000, async () => {
          await page.mouse.move(thumb.x - 150, thumb.y, { steps: 40 });
        })}`,
      );
      await page.screenshot({ path: `${out}/${name}-${variant}-slider.png` });
      await page.mouse.up();
    }
    await page.waitForTimeout(800);

    // A menu opened and closed.
    const more = await center(page, "[aria-label='More']", 0);
    if (more) {
      log(
        `  menu:          ${await stats(page, 2000, async () => {
          await page.mouse.click(more.x, more.y);
          await page.waitForTimeout(900);
          await page.screenshot({ path: `${out}/${name}-${variant}-menu.png` });
          await page.keyboard.press("Escape");
        })}`,
      );
    }
    await page.waitForTimeout(600);
    // A sheet opened and closed.
    log(
      `  sheet:         ${await stats(page, 2500, async () => {
        await page.click("#open-sheet");
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${out}/${name}-${variant}-sheet.png` });
        await page.keyboard.press("Escape");
      })}`,
    );
    await page.waitForTimeout(1000);
    log(`  idle:          ${await stats(page, 2000)}`);
    if (page.__cdp) {
      // Where the script time goes, by function (ms over each run).
      log(
        `  js scrolling:  ${await profile(page, async () => {
          await page.mouse.move(195, 400);
          for (let i = 0; i < 25; i++) {
            await page.mouse.wheel(0, i < 12 ? 60 : -60);
            await page.waitForTimeout(90);
          }
        })}`,
      );
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(500);
      const a = await center(page, ".lq-segmented .lq-tab", 0);
      const b = await center(page, ".lq-segmented .lq-tab", 3);
      log(
        `  js segment:    ${await profile(page, async () => {
          await page.mouse.move(a.x, a.y);
          await page.mouse.down();
          await page.waitForTimeout(300);
          await page.mouse.move(b.x, b.y, { steps: 40 });
          await page.mouse.up();
          await page.waitForTimeout(600);
        })}`,
      );
      const t = await center(page, ".lq-slider-thumb", 0);
      log(
        `  js slider:     ${await profile(page, async () => {
          await page.mouse.move(t.x, t.y);
          await page.mouse.down();
          await page.mouse.move(t.x + 200, t.y, { steps: 40 });
          await page.mouse.up();
          await page.waitForTimeout(400);
        })}`,
      );
    }
    // A new screen: every control mounted afresh, as an app's router does.
    await page.evaluate(() => window.remount());
    log(`  new screen:    ${await stats(page, 2500)}`);
    if (errors.length) log(`  errors: ${errors.slice(0, 5).join(" | ")}`);
    await page.close();
  }
  await browser.close();
}
writeFileSync(`${out}/measure.txt`, lines.join("\n") + "\n");
