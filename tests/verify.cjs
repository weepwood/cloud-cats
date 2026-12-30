const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  try {
    let p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on("pageerror", (e) => console.error(e));
    p.setDefaultTimeout(8000);
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("docs/index.html"))
        .href,
    );
    await p.evaluate(() => Promise.all(images.map((i) => i.decode())));
    await p.screenshot({ path: "chapter.jpg" });
    await p.locator("#grid button").first().click();
    await p.screenshot({ path: "play.jpg" });
    await p.mouse.move(216, 466);
    await p.mouse.down();
    await p.mouse.move(101, 498, { steps: 5 });
    await p.mouse.up();
    await p.waitForSelector("dialog[open]");
    console.log(await p.locator("dialog").innerText());
    await p.getByText("下一关 →").click();
    await p.locator("#pick").click();
    await p.locator("#grid button").last().click();
    console.log(
      await p.evaluate(() => [level, s.total, localStorage.cloudCatsV1]),
    );
    await p.setViewportSize({ width: 375, height: 740 });
    await p.screenshot({ path: "mobile.jpg" });
    await p.locator("#reset").click();
    await p.keyboard.press("r");
    console.log(await p.evaluate(() => s.n));
    await p.evaluate(() => load(0));
    let r = await p.locator("canvas").boundingBox();
    let move = (x, y) =>
      p.mouse.move(r.x + r.width * (1 - y / 720), r.y + (r.height * x) / 1280);
    await move(216, 466);
    await p.mouse.down();
    await move(101, 498);
    await p.mouse.up();
    await p.waitForSelector("dialog[open]");
    console.log("portrait", await p.locator("dialog").innerText());
  } finally {
    await b.close();
  }
})();
