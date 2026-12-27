import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 768, 360]) {
    const p = await b.newPage({
      viewport: { width, height: width == 360 ? 770 : 900 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const btn = (name) => p.getByRole("button", { name, exact: true }).click();
    await p.goto("http://127.0.0.1:3077", { waitUntil: "networkidle" });
    const hero = p.locator("#home");
    assert.equal(await hero.locator("img").count(), 1);
    assert.equal(
      await hero.locator("img").getAttribute("src"),
      "/au/hero-physician.webp",
    );
    assert.equal(await hero.locator("button").count(), 0);
    assert.doesNotMatch(await hero.innerText(), /Navy Blue|Forest Green/);
    await p.locator(".fitSlide[data-leading=true] a").press("ArrowRight");
    await p
      .locator('.fitSlide[data-leading=true] .category[href="/women"]')
      .click();
    await p.waitForURL("**/women");
    await p.waitForTimeout(320);
    await sharp(await p.screenshot({ fullPage: true }))
      .resize(Math.min(width, 750))
      .toFile(".qa/shop" + width + ".jpg");
    const photoBox = await p.locator(".portrait").boundingBox();
    const strip = await p.locator(".proofs").boundingBox();
    assert(Math.abs(photoBox.width - strip.width) < 1);
    await btn("View Black photo");
    assert.equal(
      await p.locator(".swatch[aria-pressed=true]").getAttribute("title"),
      "Black",
    );
    await btn("View Navy Blue photo");
    await btn("Next colour");
    assert.match(p.url(), /wine/);
    await btn("Previous colour");
    await btn("Zoom in on fabric");
    await btn("Show full outfit");
    await btn("How to measure");
    await btn("Done");
    await btn("Add to Cart");
    await btn("Continue shopping");
    await btn("Wine / Burgundy");
    await btn("Add to Cart");
    assert.match(await p.locator("dialog").innerText(), /4,998/);
    await btn("Close");
    await btn("Search");
    await p.locator("dialog input").fill("women's gray");
    await p.locator("dialog .line").click();
    await p.waitForURL("**/women?colour=grey#shop");
    await p.reload({ waitUntil: "networkidle" });
    assert.match(await p.locator(".portrait img").getAttribute("src"), /grey/);
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await b.close();
}
