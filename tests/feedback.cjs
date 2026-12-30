const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.setDefaultTimeout(5000);
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("docs/index.html"))
        .href,
    );
    await p.evaluate(() => Promise.all(images.map((i) => i.decode())));
    await p.evaluate(() => {
      load(11);
      s.fire(115, 32);
      while (s.age < 108 && s.active) s.step();
      draw(12);
      pauseGame();
    });
    const age = await p.evaluate(() => s.age);
    await p.waitForFunction(() => dlg.open);
    assert.equal(await p.evaluate(() => s.age), age);
    console.log(
      await p.evaluate(() => ({
        cracks: s.all().filter((b) => b.damage).length,
        particles: parts.length,
        age: s.age,
      })),
    );
    await p.evaluate(() => {
      dlg.style.visibility = "hidden";
      dlg.close();
      dlg.show();
    });
    await p.screenshot({ path: "impact.jpg" });
    await p.evaluate(() => {
      dlg.style.visibility = "";
      dlg.close();
      load(3);
      s.fire(115, 32);
    });
    await p.keyboard.press("p");
    await p.waitForSelector("dialog[open]");
    await p.getByText("继续游戏").click();
    await p.waitForFunction(() => s.age >= 70);
    assert(await p.evaluate(() => s.all().some((b) => b.damage > 0)));
    await p.evaluate(() => {
      s.use();
      load(2);
      s.fire(105, 20);
      s.use();
    });
    assert.equal(
      await p.evaluate(() => s.all().filter((b) => b.k === "cat").length),
      3,
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    await p.locator("#grid button").first().click();
    assert(
      await p.evaluate(() => {
        s.fire(115, 32);
        while (s.active) s.step();
        return reduce && s.won && parts.every((o) => o.kind === "text");
      }),
    );
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await browser.close();
  }
})();
