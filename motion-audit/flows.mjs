import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
const [stage = "after", channel = "chrome"] = process.argv.slice(2),
  root = "motion-audit/",
  base = "http://127.0.0.1:3077",
  b = await chromium.launch({ channel }),
  rows = [];
let p;
const file = root + "logs/" + stage + "-flows-" + channel + ".json";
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
      "-flows-" +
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
async function form(prefix) {
  const f = q(prefix + " form"),
    test = (n, v, ...args) => check(prefix + " " + n, v, ...args);
  await f.locator(".cta").click();
  test("Required fields", await f.evaluate((e) => !e.checkValidity()));
  for (const [name, value] of Object.entries({
    name: "  ",
    email: "broken",
    phone: "12",
    message: "A".repeat(190),
  }))
    await f
      .locator(name === "message" ? "textarea" : "[name=" + name + "]")
      .fill(value);
  test(
    "Invalid phone and email",
    await f.evaluate(
      (e) => e.querySelectorAll(":invalid:not(fieldset)").length === 2,
    ),
  );
  await f.locator("[name=email]").fill("shopper@example.com");
  await f.locator("[name=phone]").fill("0400000000");
  await f.locator(".cta").click();
  test("Whitespace rejected", !(await f.locator(".review").count()));
  test(
    "Whitespace correction focuses name",
    await f
      .locator("[name=name]")
      .evaluate((e) => e === document.activeElement),
    await focus(),
    "UI-005",
    "accessibility",
  );
  await f.locator("[name=name]").fill("Demo shopper");
  await f.locator(".cta").click();
  await f.locator(".review").waitFor();
  test("Preview confirmation", /validated/.test(await f.innerText()));
  test(
    "Review focus",
    await f.evaluate(
      (e) => !!e.querySelector(".review")?.contains(document.activeElement),
    ),
    await focus(),
    "UI-005",
    "accessibility",
  );
  test(
    "Long unbroken message fits",
    await f.evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
  );
  await f.locator(".review button").click();
  test(
    "Edit retains data",
    (await f.locator("[name=name]").inputValue()) === "Demo shopper",
  );
  test(
    "Edit focus",
    await f.evaluate((e) =>
      e.querySelector("fieldset").contains(document.activeElement),
    ),
    await focus(),
    "UI-005",
    "accessibility",
  );
}
try {
  await page(390, 844, true);
  await go("/");
  await wait(1100);
  await q(".hamburger").tap();
  await wait(390);
  await snap("menu");
  check("Touch menu", await q("dialog nav").isVisible());
  await close();
  await q(".fitSlide[aria-hidden=false] a").focus();
  await key("ArrowRight");
  await wait(760);
  check(
    "Arrow transfers focus",
    await p.evaluate(
      () =>
        !document.activeElement.closest("[aria-hidden=true]") &&
        !!document.activeElement.closest(".fitSlide"),
    ),
    await focus(),
    "UI-003",
    "accessibility",
  );
  await snap("keyboard");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await btn("Previous collection");
  await wait(120);
  check(
    "Reduced carousel manual",
    (await q(".fitSlide[aria-hidden=false] a").getAttribute("href")) === "/men",
  );
  await go("/men");
  await wait(620);
  await btn("How to measure");
  check("Guide", /Hips/.test(await body()));
  await btn("Done");
  await btn("Buy Now");
  await form("dialog");
  await close();
  await go("/");
  await wait(580);
  await form("#contact");
  await page(1366, 768);
  await go("/");
  await wait(1150);
  await key("Tab");
  check(
    "Skip focused",
    await q(".skip").evaluate((e) => e === document.activeElement),
  );
  await key("Enter");
  check(
    "Skip targets main",
    await focus().then((x) => x.startsWith("MAIN")),
    await focus(),
  );
  for (const name of ["Privacy Policy", "Terms and Conditions"]) {
    await btn(name);
    check(name, (await body()).length > 55);
    await close();
  }
  await btn("Search");
  await wait(310);
  check("Search gets focus", (await focus()).startsWith("INPUT"));
  for (const [term, n] of [
    ["", 10],
    ["women", 5],
    ["men navy", 1],
    ["women's gray", 1],
    ["unknown", 0],
  ]) {
    await q("dialog input").fill(term);
    await wait(45);
    check("Filter " + term, (await p.locator("dialog .line").count()) === n);
  }
  check(
    "Filter feedback live",
    (await p.locator("dialog [role=status],dialog [aria-live]").count()) > 0,
    "",
    "UI-006",
    "accessibility",
  );
  await snap("empty-search");
  await key("Escape");
  await wait(360);
  check(
    "Search Escape clears or closes",
    !(await q("dialog").isVisible()) ||
      (await q("dialog input").inputValue()) === "",
  );
  if (await q("dialog").isVisible()) await close();
  check(
    "Focus restored after Escape",
    await q("[aria-label=Search]").evaluate(
      (e) => document.activeElement === e,
    ),
    await focus(),
  );
  await btn("Shopping bag, 0 items");
  check("Empty bag", /empty/.test(await body()));
  await close();
  await go("/women");
  await wait(1100);
  await q(".proofs button").hover();
  await wait(510);
  check(
    "Thumbnail hover",
    await q(".proofs img").evaluate(
      (e) => getComputedStyle(e).transform !== "none",
    ),
  );
  await btn("Next colour");
  await btn("Next colour");
  await btn("Previous colour");
  await wait(720);
  check(
    "Quick gallery ends on Wine",
    /wine/.test(await q(".portrait img").getAttribute("src")) &&
      /wine/.test(p.url()),
  );
  await btn("Zoom in on fabric");
  await wait(450);
  check(
    "Zoom state",
    (await q(".zoom").getAttribute("aria-pressed")) === "true",
  );
  await btn("Next colour");
  check(
    "Reset zoom",
    (await q(".zoom").getAttribute("aria-pressed")) === "false",
  );
  for (const size of ["XS", "S", "M", "L", "XL", "XXL"]) {
    await btn(size);
    check(
      "Size " + size,
      (await q(".sizes [aria-pressed=true]").innerText()) === size,
    );
  }
  check("Lower bound", await q(".quantity button").isDisabled());
  await q(".addButton").focus();
  const latency = await p.evaluate(
    () =>
      new Promise((resolve) => {
        const start = performance.now(),
          add = document.querySelector(".addButton"),
          dialog = document.querySelector("dialog");
        let response;
        const observer = new MutationObserver(() => {
          if (!response && document.querySelector(".count").textContent === "1")
            response = performance.now() - start;
          if (dialog.open) {
            observer.disconnect();
            resolve([response, performance.now() - start]);
          }
        });
        observer.observe(document.body, {
          subtree: true,
          attributes: true,
          childList: true,
        });
        add.click();
        add.click();
        setTimeout(() => resolve([response, 9999]), 2000);
      }),
  );
  check("Add feedback <400ms", latency[0] < 400, latency, "", "performance");
  check(
    "Drawer starts within 400ms",
    latency[1] < 400,
    latency,
    "UI-001",
    "performance",
  );
  check("Double add deduplicated", (await q(".count").innerText()) === "1");
  await wait(390);
  await snap("cart");
  await close();
  check(
    "Focus restored after add",
    await q(".addButton").evaluate((e) => e === document.activeElement),
    await focus(),
    "UI-002",
    "accessibility",
  );
  await btn("Add to Cart");
  await wait(80);
  await key("Escape");
  await wait(970);
  check(
    "Escape interrupts pending bag",
    !(await q("dialog").isVisible()),
    await focus(),
    "UI-001",
  );
  if (await q("dialog").isVisible()) await close();
  await btn("Shopping bag, 2 items");
  await btn("Remove");
  check("Remove last", /empty/.test(await body()));
  check(
    "Remove keeps focus inside",
    await q("dialog").evaluate((e) => e.contains(document.activeElement)),
    await focus(),
    "UI-002",
    "accessibility",
  );
  await close();
  await p.evaluate(() => {
    document.querySelector('header a[href="/men"]').click();
    document.querySelector('header a[href="/#about"]').click();
  });
  await wait(1500);
  check(
    "Latest navigation wins",
    p.url().endsWith("/#about"),
    p.url(),
    "UI-004",
  );
  await go("/men");
  await wait(880);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await q(".proofs button").hover();
  await wait(140);
  check(
    "Reduced motion disables hover scaling",
    await q(".proofs img").evaluate(
      (e) =>
        getComputedStyle(e).transform === "none" ||
        new DOMMatrix(getComputedStyle(e).transform).isIdentity,
    ),
    "",
    "UI-008",
    "accessibility",
  );
  await p.route("**/Men-black.webp", (r) => r.abort());
  await p.reload({ waitUntil: "networkidle" });
  await btn("Black");
  await wait(250);
  check(
    "Failed photo replaces stale background",
    await q(".zoom").evaluate(
      (e) =>
        getComputedStyle(e).backgroundImage === "none" &&
        /unavailable/i.test(e.innerText),
    ),
    await q(".zoom").evaluate((e) => e.style.backgroundImage),
    "UI-009",
  );
  await snap("image-error");
} finally {
  save();
  await b.close();
}
