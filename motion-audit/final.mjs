import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
const [stage = "after", channel = "chrome"] = process.argv.slice(2),
  root = "motion-audit/",
  base = "http://127.0.0.1:3077",
  b = await chromium.launch({ channel }),
  rows = [];
let p;
const file = root + "logs/" + stage + "-final-" + channel + ".json";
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
      "-final-" +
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
  await page(390, 844, true);
  await p.route("**/Men-black.webp", (r) => r.abort());
  await go("/men");
  await wait(1020);
  await btn("Black");
  await wait(400);
  check(
    "Missing photo swatch fallback",
    await q(".proofs [aria-pressed=true] .colourFallback").isVisible(),
  );
  await snap("fallback");
  await btn("Search");
  await q("dialog input").fill("men black");
  await wait(450);
  check("Search fallback", await q("dialog .colourFallback").isVisible());
  await btn("Close");
  await wait(380);
  await q(".addButton").tap();
  await q("dialog[open]").waitFor();
  await wait(410);
  check(
    "Bag fallback and correct colour",
    (await q("dialog .colourFallback").isVisible()) &&
      /Black/.test(await body()),
  );
  await snap("mobile-cart");
  await close();
  await btn("Forest Green");
  await wait(530);
  check(
    "Recover intact photo",
    await q(".zoom img").evaluate((e) => !!e.naturalWidth && !e.hidden),
  );
  await q(".hamburger").tap();
  await key("Escape");
  await wait(440);
  check("Interrupt opening drawer", !(await q("dialog").isVisible()));
  await page(1366, 768);
  await p.route(/\/women(\?|$)/, async (r) => {
    await wait(1250);
    await r.continue();
  });
  await go("/");
  await wait(320);
  await click('header a[href="/women"]');
  await wait(200);
  check(
    "Pending navigation cue",
    (await p.locator(".routePending").count()) > 0 ||
      p.url().endsWith("/women"),
    p.url(),
  );
  await p.waitForURL("**/women");
  await wait(1080);
  check("Pending clears", !(await p.locator(".routePending").count()));
  await btn("How to measure");
  await wait(370);
  await key("Tab");
  check(
    "Tab reaches Done",
    await q("dialog button.cta").evaluate((e) => e === document.activeElement),
  );
  await key("Shift+Tab");
  check(
    "Reverse to close",
    await q("dialog .icon").evaluate((e) => e === document.activeElement),
  );
  await key("Enter");
  await wait(380);
  await btn("Add to Cart");
  await wait(65);
  await q('header [aria-label="Search"]').click();
  await wait(480);
  check(
    "New search wins over cart",
    (await q("dialog").getAttribute("aria-label")) === "Search",
  );
  await close();
  await p.evaluate(() => document.querySelector("header .logo").click());
  await p.waitForURL("**/#home");
  await wait(780);
  for (const name of ["collections", "about", "contact", "home"]) {
    await click('header a[href="/#' + name + '"]');
    await wait(1200);
    check(
      "Scroll tracker " + name,
      (await q("header a[aria-current]").getAttribute("href")) === "/#" + name,
      await q("header a[aria-current]").getAttribute("href"),
    );
  }
} finally {
  save();
  await b.close();
}
