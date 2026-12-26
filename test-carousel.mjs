import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [320, 360, 390, 768, 1440].map(async (width) => {
      const page = await b.newPage({
        viewport: { width, height: 800 },
        isMobile: width < 768,
        hasTouch: width < 768,
      });
      page.setDefaultTimeout(4000);
      await page.goto("http://127.0.0.1:3077/#collections", {
        waitUntil: "networkidle",
      });
      const slide = page.locator(".fitSlide[data-leading=true] .category");
      const active = () => slide.getAttribute("href");
      const button = (name) =>
        page.getByRole("button", { name, exact: true }).click();
      const viewport = page.locator(".fitViewport");
      assert.deepEqual(
        await viewport
          .locator(".category")
          .evaluateAll((cards) =>
            cards.map((card) => card.getAttribute("href")),
          ),
        ["/men", "/women"],
      );
      await page.locator("#collections").scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);
      if (width === 390 || width === 1440)
        await page
          .locator("#collections")
          .screenshot({ path: ".qa/fit" + width + ".jpg" });
      if (width >= 768) {
        await page.waitForTimeout(1500);
        const checkGrid = async () => {
          assert.equal(await page.locator(".fitControls").count(), 0);
          assert.equal(await page.locator(".fitSlide").count(), 2);
          const [left, right] = await page
            .locator(".category")
            .evaluateAll((cards) =>
              cards.map((c) => c.getBoundingClientRect()),
            );
          assert(
            left.right < right.left &&
              left.top === right.top &&
              right.right <= width,
          );
          assert.equal(
            await page
              .locator(".fitTrack")
              .evaluate((el) => getComputedStyle(el).transform),
            "none",
          );
        };

        await checkGrid();
        await page.setViewportSize({ width: 767, height: 800 });
        await button("Next collection");
        await page
          .locator('.fitSlide[data-leading=true] a[href="/women"]')
          .waitFor();
        await page.setViewportSize({ width, height: 800 });
        await page.locator(".fitControls").waitFor({ state: "detached" });
        await page.waitForTimeout(200);
        await checkGrid();
        console.log(width, "static grid and resize passed");
        return;
      }
      const waitForFit = (fit) =>
        page
          .locator(`.fitSlide[data-leading=true] a[href="/${fit}"]`)
          .waitFor();
      const period = await viewport.evaluate(
        (el) =>
          new Promise((resolve) => {
            const times = [];
            const observer = new MutationObserver(() => {
              times.push(performance.now());
              if (times.length === 3) {
                observer.disconnect();
                resolve((times[2] - times[0]) / 2);
              }
            });
            observer.observe(el.querySelector(".fitSlide"), {
              attributeFilter: ["data-leading"],
            });
            setTimeout(() => {
              observer.disconnect();
              resolve(0);
            }, 12500);
          }),
      );
      await waitForFit("women");
      console.log(width, "average interval", period, "ms");
      assert(Math.abs(period - 3500) < 100);
      await button("Pause carousel");
      await page.waitForTimeout(900);
      const { x, width: frameWidth } = await viewport.boundingBox();
      assert(Math.abs(width - frameWidth - 2 * x) < 1);
      for (let i = 0; i < 4; i++) {
        await button("Next collection");
        await page.waitForTimeout(1100);
        assert.equal(await active(), i % 2 ? "/women" : "/men");
        const card = await slide.boundingBox();
        assert(Math.abs(card.x - x) < 2);
        assert(Math.abs(card.width - frameWidth) < 1);
        assert.equal(
          await viewport
            .locator('[aria-hidden="true"] .category')
            .evaluate((el) => getComputedStyle(el).opacity),
          "0",
        );
      }
      await button("Previous collection");
      await page.waitForTimeout(1100);
      assert.equal(await active(), "/men");
      if (width < 768) {
        const client = await page.context().newCDPSession(page);
        const box = await viewport.boundingBox();
        for (const [type, dx] of [
          ["touchStart", 0],
          ["touchMove", 60],
          ["touchMove", 140],
          ["touchMove", 190],
          ["touchEnd", 190],
        ]) {
          await client.send("Input.dispatchTouchEvent", {
            type,
            touchPoints:
              type === "touchEnd"
                ? []
                : [{ x: width * 0.75 - dx, y: box.y + 105 }],
          });
          await page.waitForTimeout(90);
        }
        await page.waitForTimeout(1150);
        assert.equal(await active(), "/women");
        await slide.tap();
        await page.waitForURL("**/women");
      }
      console.log(width, "passed");
    }),
  );
} finally {
  await b.close();
}
