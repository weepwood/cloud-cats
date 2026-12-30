const { Engine, Bodies, Body, Composite, Events } = Matter,
  X = 216,
  Y = 466,
  G = 604;
// name, squad, towers [center, floors, material sequence, target floors, width], optional obstacles
const levels = [
  ["风车初见", "001", [[938, 1, "w", "01", 180]]],
  [
    "双子哨站",
    "010",
    [
      [760, 1, "g", "1"],
      [1050, 1, "w", "01"],
    ],
  ],
  ["水晶阁楼", "110", [[945, 2, "gg", "012", 184]]],
  ["穿过石门", "200", [[1020, 1, "s", "01", 182]], [[758, 134, 32, "s"]]],
  [
    "高低之间",
    "1020",
    [
      [770, 2, "gw", "02"],
      [1090, 1, "w", "01"],
    ],
  ],
  [
    "薄冰长廊",
    "120",
    [
      [718, 1, "g", "0"],
      [917, 1, "g", "01"],
      [1116, 1, "g", "0"],
    ],
  ],
  ["云端灯塔", "0210", [[1010, 3, "wgs", "013", 168]], [[730, 105, 38, "w"]]],
  [
    "石心堡垒",
    "2010",
    [
      [806, 1, "s", "01"],
      [1058, 2, "sw", "12"],
    ],
  ],
  [
    "顺风起航",
    "0120",
    [
      [710, 1, "w", "0"],
      [918, 2, "gw", "12"],
      [1130, 2, "gg", "02"],
    ],
  ],
  [
    "隔岸对望",
    "1021",
    [
      [754, 2, "sg", "12"],
      [1130, 2, "ws", "01"],
    ],
    [[936, 158, 32, "s"]],
  ],
  [
    "风暴之眼",
    "2102",
    [
      [706, 1, "s", "1"],
      [912, 3, "ggw", "013"],
      [1120, 1, "w", "01"],
    ],
  ],
  [
    "最后的浮城",
    "01220",
    [
      [696, 2, "wg", "02"],
      [910, 3, "swg", "123"],
      [1130, 2, "gs", "01"],
    ],
  ],
];
const strength = { g: 2.7, w: 6.4, s: 21 };
// Horizontal acceleration per 60 Hz frame in the windmill corridor.
const winds = [0, 0, 0, 0, 0, 0, 0, 0, 0.14, -0.13, 0.21, -0.18];
function gust(i, x, y) {
  return x >= 368 && x <= 600 && y < 585 ? winds[i] : 0;
}
function world(index, fx = () => {}) {
  const [, team, towers, extras = []] = levels[index],
    e = Engine.create({ positionIterations: 12, velocityIterations: 9 }),
    all = () => Composite.allBodies(e.world),
    add = (b, k, w, h) => {
      Composite.add(e.world, b);
      return Object.assign(b, { k, w, h });
    };
  const s = {
    all,
    team,
    n: 0,
    score: 0,
    age: 0,
    active: false,
    won: false,
    over: false,
    skill: false,
  };
  function block(x, bottom, w, h, k) {
    add(
      Bodies.rectangle(x, bottom - h / 2, w, h, {
        friction: 0.85,
        density: { w: 0.0015, s: 0.003, g: 0.001 }[k],
      }),
      k,
      w,
      h,
    );
  }
  add(
    Bodies.rectangle(640, G + 90, 3200, 180, { isStatic: true, friction: 1 }),
    "floor",
  );
  for (let [x, n, mat, targets, w = 152] of towers) {
    for (let j = 0; j <= n; j++) {
      let y = G - 110 * j;
      if (targets.includes(String(j)))
        add(
          Bodies.circle(x, y - 26, 26, { friction: 0.8, frictionAir: 0.007 }),
          "enemy",
        );
      if (j < n) {
        for (let d of [-1, 1]) block(x + d * (w / 2 - 21), y, 26, 86, mat[j]);
        block(x, y - 86, w, 24, mat[j] === "s" ? "w" : mat[j]);
      }
    }
  }
  for (let [x, h, w, k] of extras) block(x, G, w, h, k);
  const targets = () => all().filter((b) => b.k === "enemy").length;
  s.total = targets();
  s.targets = targets;
  for (let i = 0; i < 100; i++) Engine.update(e, 1000 / 120);
  function kill(b) {
    if (b.gone || b.isStatic) return;
    b.gone = true;
    Composite.remove(e.world, b);
    let points = b.k === "enemy" ? 1000 : b.k === "cat" ? 0 : 100;
    if (b.k === "enemy") {
      s.combo++;
      s.bestCombo = Math.max(s.combo, s.bestCombo || 0);
    }
    s.score += points;
    fx(b.position, b.k, points, b);
  }
  Events.on(e, "collisionStart", ({ pairs }) => {
    for (let { bodyA: a, bodyB: b, collision: c } of pairs) {
      let speed = Math.abs(
        (a.velocity.x - b.velocity.x) * c.normal.x +
          (a.velocity.y - b.velocity.y) * c.normal.y,
      );
      for (let [u, v] of [
        [a, b],
        [b, a],
      ]) {
        if (
          u.k === "enemy" &&
          (speed > (index < 4 ? 2.25 : 4.4) || v.k === "cat")
        )
          kill(u);
        if (u.gone) continue;
        if ((u.k === "cat" || u.k === "enemy") && speed > 1.5)
          fx(u.position, "stun", 0, u);
        if (!strength[u.k]) continue;
        // Ignore resting contacts. Repeated moderate blows weaken surviving blocks.
        let force = speed / (strength[u.k] * (v.k === "cat" ? 0.78 : 1));
        if (force < 0.19) continue;
        u.damage = (u.damage || 0) + (force >= 1 ? 1 : force * 0.82);
        if (u.damage >= 1) kill(u);
        else fx(c.supports[0] || u.position, "chip", 0, u);
      }
    }
  });
  function cat(x, y, vx, vy, t, r = 25) {
    let b = add(
      Bodies.circle(x, y, r, {
        density: 0.006,
        restitution: 0.18,
        frictionAir: 0,
        friction: 0.7,
        collisionFilter: { group: -1 },
      }),
      "cat",
    );
    b.t = t;
    Body.setVelocity(b, { x: vx, y: vy });
    return b;
  }
  s.fire = (dx, dy) => {
    if (s.active || s.over || Math.hypot(dx, dy) < 16) return;
    s.main = cat(X - dx, Y + dy, dx * 0.16, -dy * 0.16, +team[s.n++]);
    s.active = s.skill = true;
    s.age = s.quiet = s.combo = 0;
  };
  s.use = () => {
    if (!s.skill || s.over) return;
    let b = s.main,
      { x, y } = b.position,
      v = b.velocity;
    s.skill = false;
    fx(b.position, "power", 0);
    if (b.t === 0)
      Body.setVelocity(b, { x: Math.max(14, v.x * 1.55), y: v.y * 0.65 });
    else if (b.t === 1) {
      for (let d of [-1, 1]) cat(x, y + 32 * d, v.x, v.y + d * 4, 1, 17);
    } else {
      for (let u of all()) {
        let dx = u.position.x - x,
          dy = u.position.y - y,
          l = Math.hypot(dx, dy) || 1;
        if (u.isStatic || l > 158) continue;
        if (l < 146 || u.k === "enemy") kill(u);
        else Body.setVelocity(u, { x: (dx / l) * 12, y: (dy / l) * 12 - 5 });
      }
      kill(b);
    }
  };
  s.step = () => {
    if (!s.active || s.over) return;
    for (let b of all())
      if (b.k === "cat")
        b.force.x +=
          (b.mass * gust(index, b.position.x, b.position.y)) / (1000 / 60) ** 2;
    Engine.update(e, 1000 / 120);
    s.age++;
    let moving = false;
    for (let b of all()) {
      if (b.position.x > 1340 || b.position.x < -60 || b.position.y > 740)
        kill(b);
      if (b.speed > 0.45 && !b.gone) moving = true;
    }
    if (s.main.gone) s.skill = false;
    s.quiet = moving ? 0 : s.quiet + 1;
    if (!targets() || s.age >= 600 || s.quiet > 50) {
      for (let b of all()) if (b.k === "cat") kill(b);
      s.active = s.skill = false;
      s.won = !targets();
      s.over = s.won || s.n === team.length;
      if (s.won) s.score += (team.length - s.n) * 500;
    }
  };
  return s;
}
if (typeof module !== "undefined") module.exports = { world, levels };
