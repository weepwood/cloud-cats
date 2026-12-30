/* @logic */
const $ = (id) => document.getElementById(id),
  cv = document.querySelector("canvas"),
  ctx = cv.getContext("2d"),
  dlg = document.querySelector("dialog"),
  images = ["@0.png", "@1.png", "@2.png", "@3.png"].map((src) => {
    let a = new Image();
    a.src = src;
    return a;
  }),
  names = ["橘宝 · 冲刺", "冰蓝 · 分身", "闪电 · 爆破"],
  reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let s,
  level = 0,
  drag = null,
  aim = null,
  parts = [],
  trail = [],
  muted = false,
  audio,
  records = [],
  end = 0,
  last = 0,
  acc = 0,
  shake = 0,
  clock = 0;
try {
  records = JSON.parse(localStorage.cloudCatsV1 || "[]");
} catch {}
function tone(f = 360, d = 0.12) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    let a = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    a.frequency.value = f;
    a.frequency.exponentialRampToValueAtTime(f * 0.46, t + d);
    g.gain.value = 0.075;
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    a.connect(g).connect(audio.destination);
    a.start();
    a.stop(t + d);
  } catch {}
}
/* @effects */
function load(i) {
  level = i;
  dlg.close();
  parts = [];
  trail = [];
  drag = aim = null;
  end = acc = shake = streakTime = streak = 0;
  s = world(i, fx);
  $("pick").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z"/></svg>' +
    String(i + 1).padStart(2, "0") +
    "　" +
    levels[i][0];
  hud();
}
function hud() {
  let t = s.active ? s.main.t : +s.team[s.n];
  $("count").textContent = s.targets() + " / " + s.total;
  $("points").textContent = "得分　" + s.score.toLocaleString();
  $("tip").textContent = s.over
    ? s.won
      ? "云岛安全了！"
      : "猫队已出动完毕"
    : s.active
      ? s.skill
        ? "点击画面释放技能"
        : "等待落稳…"
      : aim
        ? "力度 " +
          Math.round((Math.hypot(...aim) / 126) * 100) +
          "%　仰角 " +
          Math.round((Math.atan2(aim[1], aim[0]) * 180) / Math.PI) +
          "°"
        : s.n
          ? "继续瞄准 · 剩余 " + (s.team.length - s.n) + " 发"
          : hints[level];
  $("team").innerHTML = s.team
    .slice(s.n)
    .split("")
    .map((i) => `<img alt="${names[i]}" src="${images[i].src}">`)
    .join("");
  $("ability").textContent = s.over
    ? "查看结果"
    : s.active
      ? s.skill
        ? names[t]
        : "技能已用"
      : aim
        ? "发射"
        : names[t] + "  ?";
}
function line(points, color, width) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function dot(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function pauseGame() {
  if (s.over) return;
  cancel();
  modal(
    `<h2>已暂停</h2><p>第 ${level + 1} 关 · ${levels[level][0]}</p><button onclick="load(level)">重新开始</button><button class="gold" onclick="dlg.close();cv.focus()">继续游戏</button>`,
  );
}
$("pause").onclick = pauseGame;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !dlg.open) pauseGame();
});
function wood(b) {
  let { w, h, k } = b;
  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  ctx.rotate(b.angle);
  if (h > w) {
    [w, h] = [h, w];
    ctx.rotate(Math.PI / 2);
  }
  let [edge, top, mid, base] = {
    w: ["#6a331f", "#ffe092", "#df8a36", "#a95421"],
    s: ["#28394d", "#dae1ed", "#8b9eb5", "#50627c"],
    g: ["#19678c", "#edffff", "#69e3fa", "#28aacf"],
  }[k];
  ctx.translate(-w / 2, -h / 2);
  let grad = ctx.createLinearGradient(0, 0, 0, h);
  [top, mid, mid, base].forEach((v, i) => grad.addColorStop(i / 3, v));
  ctx.fillStyle = grad;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1, 1, w - 2, h - 2, 5);
  ctx.fill();
  ctx.stroke();
  line(
    [
      [6, 5],
      [w - 6, 5],
    ],
    top,
    2,
  );
  if (k === "g") {
    for (let i = 16; i < w - 12; i += 39)
      line(
        [
          [i, 18],
          [i + 11, 6],
        ],
        "#ffffffa8",
        5,
      );
  } else {
    for (let i of [10, w - 10]) {
      dot(i, h / 2, 3, edge);
      dot(i - 1, h / 2 - 1, 1, top);
    }
    if (k === "w") {
      line(
        [
          [18, 11],
          [w * 0.4, 10],
          [w * 0.64, 14],
          [w - 18, 12],
        ],
        "#aa5324aa",
        1.8,
      );
      line(
        [
          [20, 17],
          [w * 0.45, 15],
        ],
        base,
        1.3,
      );
    }
  }
  fracture(b, w, h, edge);
  ctx.restore();
}
function draw(dt) {
  let c = ctx;
  c.setTransform(1.5, 0, 0, 1.5, 0, 0);
  c.clearRect(0, 0, 1280, 720);
  c.lineCap = c.lineJoin = "round";
  if (!reduce)
    c.translate(shake * (Math.random() - 0.5), shake * (Math.random() - 0.5));
  shake *= 0.87;
  for (let i = 0; i < 26; i++) {
    let x = (i * 283 + clock * 0.017) % 1300,
      y = 560 - ((i * 53) % 362) + Math.sin(clock * 0.001 + i) * 12;
    dot(x, y, 1 + (i % 3), "#ffffd6ad");
  }
  for (let x of [216, ...levels[level][2].map((v) => v[0])]) {
    c.fillStyle = "#2e452f59";
    c.beginPath();
    c.ellipse(x, G + 3, x === 216 ? 64 : 100, 10, 0, 0, 7);
    c.fill();
  }
  let [dx, dy] = aim || [0, 0],
    x = X - dx,
    y = Y + dy;
  function fork(a) {
    for (let [col, w] of [
      ["#502e24", 29],
      ["#ac5529", 22],
      ["#ec9b4a", 13],
      ["#ffcf78", 4],
    ])
      line(a, col, w);
    let [u, v] = a.at(-1);
    for (let j = 0; j < 3; j++)
      line(
        [
          [u - 12, v + j * 6],
          [u + 12, v + 2 + j * 6],
        ],
        j === 1 ? "#ffd265" : "#c74926",
        6,
      );
  }
  fork([
    [210, 598],
    [217, 522],
    [246, 454],
  ]);
  if (!s.active && !s.over) {
    line(
      [
        [246, 460],
        [x, y],
      ],
      "#442137",
      12,
    );
    line(
      [
        [246, 458],
        [x, y - 2],
      ],
      "#9c4240",
      4,
    );
    actor(s.team[s.n], x, y + (aim ? 0 : Math.sin(clock * 0.004) * 2), 60);
    line(
      [
        [183, 461],
        [x - 20, y + 4],
      ],
      "#532436",
      10,
    );
  } else
    line(
      [
        [183, 461],
        [216, 474],
        [246, 461],
      ],
      "#532436",
      8,
    );
  fork([
    [217, 522],
    [185, 454],
  ]);
  windField();
  if (aim) {
    previewArc(x, y, dx, dy);
  } else if (!s.active && !s.over) {
    let z = 404 + Math.sin(clock * 0.005) * 5;
    line(
      [
        [204, z - 9],
        [216, z],
        [228, z - 9],
      ],
      "#25344e",
      10,
    );
    line(
      [
        [204, z - 9],
        [216, z],
        [228, z - 9],
      ],
      "#ffd346",
      5,
    );
  }
  trail.forEach(([a, b], i) => dot(a, b, 1 + i * 0.24, "#fffcdcaa"));
  for (let b of s.all()) {
    let { x, y } = b.position;
    if (b.k === "enemy") actor(3, x, y, 55, b.angle, b);
    else if (b.k === "cat") actor(b.t, x, y, b.circleRadius * 2.15, b.angle, b);
    else if (!b.isStatic) wood(b);
  }
  paintEffects(dt);
}
function frame(t) {
  let dt = Math.min(66, t - last);
  last = t;
  if (!dlg.open) {
    clock += reduce ? 0 : dt;
    acc += dt;
    let state = [s.score, s.active, s.skill].join();
    while (acc >= 1000 / 120) {
      s.step();
      acc -= 1000 / 120;
      if (s.active && !s.main.gone && s.age % 3 === 0) {
        trail.push([s.main.position.x, s.main.position.y]);
        if (trail.length > 18) trail.shift();
      }
    }
    if (!s.active || s.main?.gone) trail.shift();
    if (state !== [s.score, s.active, s.skill].join()) hud();
    draw(dt);
    if (s.over && (end += dt) > 850) result();
  }
  requestAnimationFrame(frame);
}
function clamp(x, y) {
  x = Math.max(0, x);
  y = Math.max(-45, y);
  let f = Math.max(1, Math.hypot(x, y) / 126);
  aim = [x / f, y / f];
  hud();
}
function shoot() {
  if (s.active) {
    s.use();
  } else if (aim) {
    s.fire(...aim);
    if (s.active) tone(530, 0.23);
    aim = null;
  }
  hud();
}
function pos(e) {
  let r = cv.getBoundingClientRect();
  if (matchMedia("(orientation:portrait)").matches)
    return [
      ((e.clientY - r.top) * 1280) / r.height,
      ((r.right - e.clientX) * 720) / r.width,
    ];
  return [
    ((e.clientX - r.left) * 1280) / r.width,
    ((e.clientY - r.top) * 720) / r.height,
  ];
}
cv.onpointerdown = (e) => {
  if (e.button || drag || s.over) return;
  if (s.active) return shoot();
  let [x, y] = pos(e);
  if (x > X + 95) {
    let dx = 107,
      dy = 30;
    for (let i = 0; i < 6; i++) {
      let t = (x - X + dx) / (0.16 * dx);
      dy = (Y - y + 0.138889 * t * (t + 0.5)) / (0.16 * t - 1);
    }
    clamp(dx, dy);
    shoot();
    return;
  }
  drag = [x, y, e.pointerId];
  cv.setPointerCapture(e.pointerId);
  cv.style.cursor = "grabbing";
};
cv.onpointermove = (e) => {
  if (drag?.[2] === e.pointerId) {
    let [x, y] = pos(e);
    clamp(drag[0] - x, y - drag[1]);
  }
};
cv.onpointerup = (e) => {
  if (drag?.[2] === e.pointerId) {
    drag = null;
    cv.style.cursor = "crosshair";
    shoot();
  }
};
function cancel() {
  drag = aim = null;
  cv.style.cursor = "crosshair";
  hud();
}
cv.onlostpointercapture = () => {
  if (drag) cancel();
};
window.onblur = cancel;
window.onkeydown = (e) => {
  if (dlg.open) return;
  if (e.key.toLowerCase() === "p") return pauseGame();
  if (e.key.toLowerCase() === "r") return load(level);
  if (e.key === "Escape") cancel();
  if (e.key.startsWith("Arrow") && !s.active) {
    e.preventDefault();
    let [x, y] = aim || [105, 32];
    clamp(
      x + (e.key === "ArrowLeft" ? 2 : e.key === "ArrowRight" ? -2 : 0),
      y + (e.key === "ArrowUp" ? 2 : e.key === "ArrowDown" ? -2 : 0),
    );
  }
  if (e.code === "Space" && !e.repeat && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    if (!aim && !s.active) clamp(105, 32);
    shoot();
  }
};
/* @chapter */
dlg.style.setProperty(
  "--sky",
  getComputedStyle(document.querySelector("main")).backgroundImage,
);
function help() {
  modal(
    `<img src="${images[0].src}"><h2>云岛猫炮队</h2><p>击倒全部紫色小怪，尽量少用猫咪。<br>向左下拉弹弓，松手发射。也可直接点目标。<br>飞行时再点一次画面，释放一次技能。</p><p>橘宝向前冲刺，冰蓝分成三只<br>闪电在近处爆破，适合对付石墙</p><p>裂纹越多，支柱越容易被击碎。<br>一发击倒多只小怪可触发连击。</p><p>第 9 关起，气流会改变飞行速度。<br>黄色轨迹点表示进入风区。剩两只猫即可三星。</p><p>方向键微调 · 空格发射或放技能<br>P 暂停 · R 重玩</p><button class="gold" onclick="dlg.close();cv.focus()">继续游戏</button>`,
  );
}
$("pick").title = "第一章 · 云海风车谷 · 选关";
dlg.oncancel = (e) => {
  if (s.over) e.preventDefault();
};
$("pick").onclick = pick;
$("help").onclick = help;
$("reset").onclick = () => load(level);
$("ability").onclick = () =>
  s.over ? result() : s.active || aim ? shoot() : help();
$("sound").onclick = () => {
  muted = !muted;
  $("wave").setAttribute(
    "d",
    muted ? "M17 9l6 6m0-6-6 6" : "M17 9q3 3 0 6M20 5q6 7 0 14",
  );
  tone();
};
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    modal(
      '<p>当前窗口不支持全屏，请在浏览器中打开。</p><button onclick="dlg.close()">返回</button>',
    );
  }
};
load(0);
requestAnimationFrame(frame);
pick();
