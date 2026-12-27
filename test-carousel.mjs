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
      page.setDefaultTimeout(8000);
      await page.goto(
        (process.env.BASE_URL ?? "http://127.0.0.1:3077") + "/#collections",
        {
          waitUntil: "networkidle",
        },
      );
      const slide = page.locator(".fitSlide[data-leading=true] .category");
      const active = () => slide.getAttribute("href");
      const viewport = page.locator(".fitViewport");
      assert.deepEqual(
        await viewport
          .locator(".fitSlide .category")
          .evaluateAll((cards) =>
            cards.map((card) => card.getAttribute("href")),
          ),
        ["/men", "/women"],
      );
      await page.locator("#collections").scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);
      assert.equal(
        await page
          .locator(
            "#collections button, #collections svg, #collections [role=tab], .fitProgress",
          )
          .count(),
        0,
      );
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const waitForFit = async (fit) => {
        await page
          .locator('.fitSlide[data-leading=true] a[href="/' + fit + '"]')
          .waitFor();
        await page.waitForTimeout(1000);
        const frame = await viewport.boundingBox();
        const card = await slide.boundingBox();
        const other = viewport.locator(
          ".fitSlide[data-leading=false] .category",
        );
        const preview = await other.boundingBox();
        assert(Math.abs(card.width - 3 * preview.width) < 1);
        assert.equal(
          await slide
            .locator("img")
            .evaluate((img) => getComputedStyle(img).opacity),
          "1",
        );
        assert.equal(
          await other
            .locator("img")
            .evaluate((img) => getComputedStyle(img).opacity),
          "0.45",
        );
        const visible = viewport.locator(".fitSlide .category");
        assert.equal(await visible.count(), 2);
        for (const fit of ["men", "women"]) {
          const link = visible.and(page.locator('a[href="/' + fit + '"]'));
          const label = await link.locator("span").boundingBox();
          assert(
            label.x >= frame.x - 1 && label.x < frame.x + frame.width - 60,
          );
          assert.equal(
            await link.locator("img").evaluate((img) => img.naturalWidth > 0),
            true,
          );
        }
      };
      if (width >= 768) await viewport.hover();
      assert.equal(await active(), "/men");
      const verifyInterval = async (fit) => {
        const start = Date.now();
        await waitForFit(fit);
        // waitForFit allows a second for animation after selection.
        const elapsed = Date.now() - start;
        assert(
          elapsed >= 4600 && elapsed <= 5600,
          "Unexpected interval " + elapsed,
        );
      };
      await waitForFit("women");
      await verifyInterval("men");
      await slide.press("ArrowRight");
      await waitForFit("women");
      await verifyInterval("men");
      await slide.press("ArrowLeft");
      await waitForFit("women");
      await slide.press("ArrowRight");
      await waitForFit("men");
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
        await waitForFit("women");
        await verifyInterval("men");
        await verifyInterval("women");
        await slide.tap();
        await page.waitForURL("**/women");
      } else {
        const box = await viewport.boundingBox();
        const y = box.y + box.height / 2;
        await page.mouse.move(box.x + box.width * 0.62, y);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.16, y, { steps: 40 });
        await page.mouse.up();
        await waitForFit("women");
        await verifyInterval("men");
        await verifyInterval("women");
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.mouse.move(0, 0);
        await slide.evaluate((el) => el.blur());
        await page.waitForTimeout(5000);
        assert.equal(await active(), "/women");
        await slide.click();
        await page.waitForURL("**/women");
      }
      assert.deepEqual(errors, []);
      console.log(width, "passed");
    }),
  );
} finally {
  await b.close();
}
