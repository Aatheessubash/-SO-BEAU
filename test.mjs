import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(4500);
  page.on("pageerror", (e) => console.error(e));
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text());
  });
  const click = (s) => page.locator(s).click();
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const dialog = page.locator("dialog");
  const fits = () =>
    page.evaluate(() => document.documentElement.scrollWidth === innerWidth);
  await page.goto("http://localhost:3077", { waitUntil: "networkidle" });
  assert.equal(await page.getByText("Shop this look").count(), 0);
  assert.equal(await page.locator("#shop").count(), 0);
  assert.equal(await page.locator("#collections + #about").count(), 1);
  for (const width of [1440, 1024, 768, 430, 390, 375, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(150);
    assert(await fits());
    const copy = await page.locator(".heroCopy").boundingBox();
    const image = await page.locator("#home img").boundingBox();
    if (width < 768) assert(copy.y + copy.height <= image.y + 1);
    else
      assert(
        copy.y >= image.y && copy.y + copy.height <= image.y + image.height + 1,
      );
    await page.locator(".actions a").first().click({ trial: true });
    await page.screenshot({ path: ".qa/" + width + ".png", fullPage: true });
    if (width < 960) {
      await button("Menu");
      await click("dialog a[href='/men']");
    } else await click("header a[href='/men']");
    await page.waitForURL("**/men");
    assert(await fits());
    assert.match(
      await page.locator(".portrait img").getAttribute("src"),
      /Men-/,
    );
    await button("Add to Cart");
    assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await button("Remove");
    assert.match(await dialog.innerText(), /empty/);
    await button("Close");
    await click("header .logo");
    await page.locator("#home").waitFor();
    console.log(width, "ok");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const path of ["men", "women"]) {
    await page.locator("#collections").scrollIntoViewIfNeeded();
    if (
      !(await page
        .locator(".fitSlide[data-leading=true] .category[href='/" + path + "']")
        .count())
    )
      await page.locator(".fitSlide[data-leading=true] a").press("ArrowRight");
    await click(".fitSlide[data-leading=true] .category[href='/" + path + "']");
    await page.waitForURL("**/" + path);
    assert.equal(
      await page.locator("h1").innerText(),
      path === "men" ? "Men’s Scrubs" : "Women’s Scrubs",
    );
    assert.equal(
      await page
        .locator(".portrait")
        .evaluate((el) => getComputedStyle(el).animationName),
      "unveil",
    );
    await page.waitForTimeout(750);
    assert(await page.evaluate(() => scrollY < 5));
    if (path === "men") {
      await page.goBack();
      await page.locator("#home").waitFor();
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const c of [
    "Black",
    "Grey",
    "Wine / Burgundy",
    "Forest Green",
    "Navy Blue",
  ])
    await button(c);
  await button("XL");
  await button("Increase quantity");
  await button("Add to Cart");
  await click("dialog [aria-label='Increase quantity']");
  await page.reload({ waitUntil: "networkidle" });
  await button("Shopping bag, 3 items");
  assert.match(await dialog.innerText(), /Navy Blue · XL/);
  assert.match(await dialog.innerText(), /7,497/);
  await click("dialog [aria-label='Decrease quantity']");
  await button("Checkout");
  for (const parent of ["dialog", "#contact"]) {
    const form = page.locator(parent + " form");
    await form.locator("button").click();
    assert(!(await form.evaluate((f) => f.checkValidity())));
    for (const [name, value] of Object.entries({
      name: "Test",
      email: "test@example.org",
      phone: "9876543210",
    }))
      await form.locator("[name=" + name + "]").fill(value);
    await form.locator("textarea").fill("Test entry");
    await form.locator("button").click();
    await form.getByText(/validated/).waitFor();
    if (parent === "dialog") {
      await button("Close");
      await click("footer a[href='/#contact']");
      await page.locator("#contact").waitFor();
      await page
        .getByRole("button", { name: "Shopping bag, 2 items" })
        .waitFor();
    }
  }
  await button("Search");
  await page.locator("dialog input").fill("men wine");
  await click("dialog .line");
  await page.waitForURL("**/men?colour=wine#shop");
  await button("Buy Now");
  assert.match(await dialog.innerText(), /Men · Wine/);
  console.log("Commerce and forms passed");
} finally {
  await browser.close();
}
