import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
const [stage = "after", channel = "chrome"] = process.argv.slice(2),
  root = "motion-audit/",
  base = "http://127.0.0.1:3077",
  b = await chromium.launch({ channel }),
  rows = [];
let p;
const file = root + "logs/" + stage + "-extra-" + channel + ".json";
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
  p.setDefaultTimeout(10000);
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
      "-extra-" +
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
const click = (s) => p.locator(s).first().click(),
  key = (k) => p.keyboard.press(k),
  q = (s) => p.locator(s).first(),
  body = async () => q("dialog").innerText(),
  focus = () =>
    p.evaluate(
      () =>
        document.activeElement.tagName + "." + document.activeElement.className,
    ),
  btn = (name) => p.getByRole("button", { name, exact: true }).first().click(),
  close = async () => {
    await key("Escape");
    await q("dialog").waitFor({ state: "hidden" });
  };
try {
  await page(1366, 768);
  await p.addInitScript(() => {
    window.scrollReads = 0;
    window.renders = 0;
    const old = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      if (this.tagName === "SECTION") window.scrollReads++;
      return old.call(this);
    };
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true,
      inject() {
        return 1;
      },
      onCommitFiberRoot() {
        window.renders++;
      },
      onCommitFiberUnmount() {},
      onPostCommitFiberRoot() {},
    };
  });
  await go("/");
  await wait(1700);
  await p.evaluate(() => {
    window.renders = 0;
    window.scrollReads = 0;
  });
  await p.evaluate(async () => {
    for (let n = 1; n <= 24; n++) {
      scrollTo({ top: n * 3, behavior: "instant" });
      await new Promise(requestAnimationFrame);
    }
  });
  const reads = await p.evaluate(() => [window.scrollReads, window.renders]);
  check(
    "24 small scroll steps avoid repeated layout reads",
    reads[0] < 24,
    reads,
    "UI-011",
    "performance",
  );
  await btn("Search");
  await wait(400);
  await p.evaluate(() => {
    window.renders = 0;
  });
  await p.keyboard.type("women grey", { delay: 40 });
  await wait(220);
  check(
    "Filter updates on each keystroke",
    (await p.locator("dialog .line").count()) === 1,
    await p.evaluate(() => [window.renders, metrics.events]),
  );
  await click("dialog .line");
  await p.waitForURL("**/women?colour=grey#shop");
  await wait(900);
  check(
    "Search deep link",
    (await q(".portrait img").evaluate((el) => new URL(el.src).pathname)) ===
      "/au/Women-grey.webp",
    await q(".portrait img").getAttribute("src"),
  );
  await click(".switchFit");
  await p.waitForURL("**/men?colour=grey");
  await wait(820);
  check(
    "Switch fit preserves variant",
    (await q(".portrait img").evaluate((el) => new URL(el.src).pathname)) ===
      "/au/Men-grey.webp",
    await q(".portrait img").getAttribute("src"),
  );
  await p.goBack();
  await wait(850);
  check("Browser back to fit", p.url().includes("women?colour=grey"));
  await p.goForward();
  await wait(880);
  check("Forward to fit", p.url().includes("men?colour=grey"));
  await p.route("**/Men-black.webp", async (r) => {
    await wait(1800);
    await r.continue();
  });
  await p.reload({ waitUntil: "domcontentloaded" });
  await wait(670);
  await btn("Black");
  await wait(100);
  check(
    "Slow variant clearly pending",
    (await q(".zoom").getAttribute("aria-busy")) === "true",
    await q(".zoom").evaluate((e) => [
      e.innerText,
      e.querySelector("img")?.complete,
      e.style.backgroundImage,
    ]),
    "UI-009",
  );
  await btn("Forest Green");
  await wait(1600);
  check(
    "Late response does not overwrite new choice",
    /forest/.test(await q(".zoom img").getAttribute("src")),
  );
  await p.evaluate(() => localStorage.setItem("so-beau", "bad json"));
  await p.reload({ waitUntil: "networkidle" });
  check("Corrupt local data fallback", (await q(".count").innerText()) === "0");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await btn("Add to Cart");
  await q("dialog").waitFor();
  check("Reduced motion skips flight", !(await q(".bagFlight").count()));
  await btn("Continue shopping");
  await btn("Grey");
  await btn("Add to Cart");
  check(
    "Distinct variants retained",
    (await p.locator("dialog .line").count()) === 2,
  );
  await click("dialog .line .text-sm");
  check("Remove one item", (await p.locator("dialog .line").count()) === 1);
  await btn("Checkout");
  await btn("Back to bag");
  check("Checkout return", (await body()).includes("Subtotal"));
  await close();
  await go("/");
  await wait(650);
  await click(".actions .cta");
  await wait(400);
  check("Hero collection anchor", p.url().endsWith("#collections"));
  await click(".discover");
  await wait(340);
  check("Discover anchor", p.url().endsWith("#about"));
  for (let i = 0; i < 6; i++) {
    let el = p.locator("summary").nth(i);
    await el.focus();
    await key("Space");
    check(
      "Keyboard accordion " + i,
      await el.evaluate((e) => e.parentElement.open),
    );
    await key("Enter");
    check("Collapse " + i, await el.evaluate((e) => !e.parentElement.open));
  }
  await btn("Back to top");
  await wait(210);
  check("Back to top", await p.evaluate(() => scrollY < 3));
  await p.setViewportSize({ width: 640, height: 400 });
  await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  check(
    "Narrow enlarged root font",
    await p.evaluate(() => document.documentElement.scrollWidth === innerWidth),
  );
} finally {
  save();
  await b.close();
}
