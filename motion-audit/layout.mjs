import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
const [stage = "after", channel = "chrome"] = process.argv.slice(2),
  root = "motion-audit/",
  base = "http://127.0.0.1:3077",
  b = await chromium.launch({ channel }),
  rows = [];
let p;
const file = root + "logs/" + stage + "-" + channel + ".json";
const save = () =>
  fs.writeFileSync(
    file,
    JSON.stringify(
      { date: new Date(), os: os.release(), browser: b.version(), rows },
      null,
      2,
    ),
  );
function check(scenario, pass, detail = "", id = "", category = "functional") {
  const v = p.viewportSize();
  rows.push({
    route: p.url().replace(base, ""),
    viewport: v.width + "x" + v.height,
    scenario,
    pass: !!pass,
    detail,
    id: pass ? "" : id,
    category,
  });
  if (!pass) console.log(scenario, detail);
  save();
}
async function page(width, height, touch = false) {
  if (p) await p.close();
  p = await b.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
  });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => check("runtime", false, e.message));
  await p.addInitScript(() => {
    window.metrics = { cls: 0, lcp: 0, long: [], events: [], shifts: [] };
    for (const type of [
      "layout-shift",
      "largest-contentful-paint",
      "longtask",
      "event",
    ])
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (type === "layout-shift" && !e.hadRecentInput) {
            metrics.cls += e.value;
            metrics.shifts.push(e.sources.map((s) => s.node?.className));
          }
          if (type === "largest-contentful-paint") metrics.lcp = e.startTime;
          if (type === "longtask") metrics.long.push(Math.round(e.duration));
          if (type === "event" && e.interactionId)
            metrics.events.push(e.duration);
        }
      }).observe({ type, buffered: true, durationThreshold: 16 });
  });
}
const go = async (path) => {
  await p.goto(base + path);
  await p.evaluate(() => document.fonts.ready);
};
const wait = (ms) => p.waitForTimeout(ms);
const snap = async (name) => {
  const v = p.viewportSize();
  await p.screenshot({
    path:
      root +
      "screenshots/" +
      stage +
      "-" +
      channel +
      "-" +
      name +
      "-" +
      v.width +
      "x" +
      v.height +
      ".png",
  });
};
try {
  for (const [w, h] of channel === "chrome"
    ? [
        [390, 844],
        [1366, 768],
        [768, 1024],
        [1920, 1080],
      ]
    : [
        [390, 844],
        [1366, 768],
      ]) {
    for (const [name, path] of [
      ["home", "/"],
      ["men", "/men"],
      ["women", "/women"],
      ["missing", "/unknown-fit"],
    ]) {
      await page(w, h, w < 768);
      await go(path);
      await wait(1500);
      const data = await p.evaluate(() => {
        let nav = performance.getEntriesByType("navigation")[0],
          r = performance.getEntriesByType("resource");
        return {
          ...metrics,
          ttfb: nav.responseStart,
          fcp: performance.getEntriesByName("first-contentful-paint")[0]
            ?.startTime,
          load: nav.loadEventEnd,
          requests: r.length + 1,
          bytes: r.reduce((a, e) => a + e.transferSize, nav.transferSize),
          dom: document.getElementsByTagName("*").length,
          heap: performance.memory?.usedJSHeapSize,
          overflow: document.documentElement.scrollWidth - innerWidth,
          title: document.querySelector("h1")?.innerText,
          smallLinks: [
            ...document.querySelectorAll(
              "header a, footer a, .switchFit,.discover",
            ),
          ]
            .filter((e) => e.offsetHeight && e.offsetHeight < 24)
            .map((e) => [e.textContent, e.offsetHeight]),
          imgs: [...document.images].filter(
            (i) => i.complete && !i.naturalWidth,
          ).length,
        };
      });
      check("layout shifts <=0.1", data.cls <= 0.1, data, "", "performance");
      check(
        "No horizontal overflow",
        data.overflow === 0,
        data.overflow,
        "",
        "responsive",
      );
      check("Heading present", data.title, data.title, "", "accessibility");
      check("No broken completed photos", !data.imgs, data.imgs, "", "visual");
      check(
        "Navigation link heights >=24px",
        !data.smallLinks.length,
        data.smallLinks,
        "UI-007",
        "layout",
      );
      if (channel === "chrome" && [390, 1366].includes(w)) await snap(name);
    }
  }
  if (channel === "chrome") {
    await page(390, 844, true);
    for (const path of ["/", "/men", "/women"]) {
      await go(path);
      await p.emulateMedia({ reducedMotion: "reduce" });
      await wait(450);
      for (const width of [
        320, 350, 360, 375, 380, 393, 414, 430, 480, 599, 600, 767, 768, 800,
        820, 912, 959, 960, 1024, 1280, 1440, 1536, 1600, 2560, 844,
      ]) {
        await p.setViewportSize({
          width,
          height: width === 844 ? 390 : width < 768 ? 844 : 900,
        });
        await wait(75);
        const v = await p.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          header: !!document.querySelector("header nav").offsetWidth,
          overlap: [...document.querySelectorAll("header nav a")].some(
            (e) =>
              e.offsetWidth &&
              (e.getBoundingClientRect().left <
                document.querySelector("header .logo").getBoundingClientRect()
                  .right ||
                e.getBoundingClientRect().right >
                  document.querySelector("header .icon").getBoundingClientRect()
                    .left),
          ),
          clip: [
            ...document.querySelectorAll(
              ".headlineLine,.actions,.options,.entry,footer,.sizes",
            ),
          ]
            .filter((e) => e.scrollWidth - e.clientWidth > 2)
            .map((e) => e.className),
        }));
        check(
          "Breakpoint, content fit & header clearance",
          !v.overflow &&
            !v.overlap &&
            !v.clip.length &&
            v.header === width >= 960,
          v,
          "",
          "responsive",
        );
      }
    }
  }
} finally {
  save();
  await b.close();
}
