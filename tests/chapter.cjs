const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const routes = [
  [[105, 36]],
  [[105, 36]],
  [[105, 20, 44]],
  [[105, 48, 95]],
  [[115, 44, 44]],
  [[105, 24, 44]],
  [
    [95, 48],
    [105, 20, 95],
  ],
  [
    [85, 60, 118],
    [105, 28],
  ],
  [
    [100, 52],
    [105, 20, 44],
  ],
  [
    [85, 68, 44],
    [95, 60],
  ],
  [
    [105, 36, 95],
    [115, 20, 44],
  ],
  [
    [88, 82],
    [115, 28, 44],
  ],
];
(async () => {
  let b = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  try {
    let p = await b.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("docs/index.html"))
        .href,
    );
    await p.evaluate(
      () =>
        (localStorage.cloudCatsV1 = JSON.stringify([
          { score: 9999, stars: 2 },
        ])),
    );
    await p.reload();
    assert.equal(await p.evaluate(() => tally().stars), 2);
    await p.locator("#grid button").last().click();
    await p.evaluate(() => clamp(88, 82));
    await p.screenshot({ path: "wind.jpg" });
    console.log(
      await p.evaluate(
        (routes) =>
          routes.map((moves, i) => {
            load(i);
            for (let [x, y, t] of moves) {
              if (Math.hypot(x, y) > 126) throw Error("range");
              s.fire(x, y);
              while (s.active) {
                if (t === s.age) s.use();
                s.step();
              }
            }
            if (!s.won || s.team.length - s.n < 2)
              throw Error("failed " + (i + 1));
            result();
            return s.n;
          }),
        routes,
      ),
    );
    await p.reload();
    assert.deepEqual(await p.evaluate(() => tally()), { stars: 36, done: 12 });
    assert.equal(await p.evaluate(() => records[0].score), 9999);
    await p.setViewportSize({ width: 375, height: 740 });
    await p.screenshot({ path: "chapter-mobile.jpg" });
    assert.deepEqual(errors, []);
    console.log("36 stars and legacy score OK");
  } finally {
    await b.close();
  }
})();
