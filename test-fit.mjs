import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  await p.goto("http://127.0.0.1:3077/#collections", {
    waitUntil: "networkidle",
  });
  let failures = 0;
  for (const [width, height] of [
    [460, 320],
    [1366, 632],
    [1351, 637],
    [1280, 720],
    [1366, 768],
    [1920, 1080],
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [820, 1180],
    [844, 390],
    [932, 430],
    [768, 360],
    [960, 540],
    [767, 800],
    [667, 375],
    [568, 320],
    [500, 360],
    [480, 360],
    [320, 480],
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 932],
    [600, 960],
    [2560, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(180);
    await p.evaluate(() => window.scrollTo(0, 0));
    if (width >= 960) await p.click('header nav a[href="/#collections"]');
    else await p.click('.actions a[href="#collections"]');
    await p.waitForTimeout(70);
    const result = await p.evaluate(() => {
      const rect = (s) => document.querySelector(s)?.getBoundingClientRect();
      const top = rect("header").bottom,
        intro = rect(".collectionIntro"),
        frame = rect(".categoryFrame"),
        label = rect(".category span"),
        controls = rect(".fitControls"),
        end = Math.max(controls?.bottom ?? 0, label.bottom),
        section = rect("#collections");
      const pass =
        intro.top >= top - 1 &&
        frame.top >= top - 1 &&
        end <= innerHeight + 1 &&
        end <= section.bottom + 1 &&
        frame.height >= 105 &&
        document.documentElement.scrollWidth <= innerWidth &&
        (!controls || controls.top > intro.bottom - 1) &&
        (innerWidth < 768 ||
          Math.abs(
            rect(".fitSlide:last-child .category span").bottom - label.bottom,
          ) < 1);
      return [
        pass,
        Math.round(intro.top - top),
        Math.round(frame.width),
        Math.round(frame.height),
        Math.round(innerHeight - end),
        Math.round(section.bottom),
      ];
    });
    console.log(width, height, ...result);
    if (!result[0]) failures++;
    if ([1366, 390, 844, 667, 768].includes(width))
      await p.screenshot({ path: ".qa/fit-" + width + "-" + height + ".png" });
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  for (const [width, height] of [
    [1366, 632],
    [390, 844],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto("http://127.0.0.1:3077/", { waitUntil: "networkidle" });
    await p.click(".actions .cta");
    await p.waitForTimeout(1400);
    const section = await p.locator("#collections").boundingBox(),
      header = await p.locator("header").boundingBox();
    console.log("animated", width, section.y, section.height);
    if (
      Math.abs(section.y - header.height) > 2 ||
      section.y + section.height > height + 2
    )
      failures++;
  }
  if (failures) process.exitCode = 1;
} finally {
  await b.close();
}
