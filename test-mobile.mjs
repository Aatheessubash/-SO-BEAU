import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width, height },
    });
    page.setDefaultTimeout(4000);
    await page.goto("http://127.0.0.1:3077", { waitUntil: "networkidle" });
    const menu = page.locator("header .hamburger");
    const drawer = page.locator("dialog");
    const show = async () => {
      await menu.tap();
      await drawer.waitFor();
      await page.waitForTimeout(320);
      assert.equal(await menu.getAttribute("aria-expanded"), "true");
    };
    const closed = async () => {
      await drawer.waitFor({ state: "hidden" });
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
      assert.notEqual(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).overflow,
        ),
        "hidden",
      );
    };
    await show();
    const rect = await drawer.boundingBox();
    assert(rect.x > 0);
    await page.touchscreen.tap(rect.x / 2, 120);
    await closed();
    await show();
    const session = await page.context().newCDPSession(page);
    for (const [type, offset] of [
      ["touchStart", 0],
      ["touchMove", 40],
      ["touchMove", 120],
      ["touchEnd", 120],
    ]) {
      await page.waitForTimeout(45);
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd" ? [] : [{ x: rect.x + 70 + offset, y: 170 }],
      });
    }
    await closed();
    await page.waitForTimeout(250);
    await show();
    await drawer.evaluate((el) => (el.scrollTop = el.scrollHeight));
    assert((await drawer.locator(".drawerHeading").boundingBox()).y >= 0);
    await drawer.locator('[aria-label="Close"]').tap();
    await closed();
    await show();
    await drawer.getByText("Search", { exact: true }).tap();
    await drawer.locator("input").fill("grey");
    assert.equal(await drawer.locator(".line").count(), 2);
    await drawer.locator("input").fill("");
    await page.keyboard.press("Escape");
    await closed();
    await show();
    await drawer.locator(".menuTools button").last().tap();
    await drawer.getByText("Your shopping bag is empty.").waitFor();
    await drawer.locator('[aria-label="Close"]').tap();
    await closed();
    for (const section of ["collections", "about", "contact", "home"]) {
      await show();
      await drawer.locator('nav a[href="/#' + section + '"]').tap();
      await closed();
      await page.waitForTimeout(950);
      const top = (await page.locator("#" + section).boundingBox()).y;
      assert(
        Math.abs(top - (await page.locator("header").boundingBox()).height) < 3,
        section + " at " + top,
      );
    }
    console.log(width, height, "touch menu passed");
    await page.close();
  }
} finally {
  await browser.close();
}
