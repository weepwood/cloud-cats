// Positions in each transparent sprite's native pixel space.
const eyes = [
  [
    [125, 106, 24, "#ffc76a"],
    [205, 100, 18, "#ffbd5b"],
  ],
  [
    [111, 124, 24, "#c0e3fa"],
    [198, 116, 19, "#c6e2f7"],
  ],
  [
    [109, 122, 25, "#554950"],
    [199, 117, 19, "#534750"],
  ],
  [
    [64, 117, 20, "#844e8c"],
    [151, 123, 25, "#834d88"],
  ],
];
function actor(t, x, y, h, a = 0, b = null, mode = "") {
  const img = images[t];
  if (!img.naturalWidth) return;
  let phase = clock + (b?.id || 0) * 713,
    idle =
      !reduce && !mode && ((!b && !aim) || (b?.k === "enemy" && b.speed < 0.4)),
    hit = mode === "hit" || b?.hurtUntil > clock;
  let breath = idle ? Math.sin(phase * 0.004) : 0;
  ctx.save();
  ctx.translate(x, y - breath * 1.25);
  ctx.rotate(a + breath * 0.035);
  ctx.scale(h / img.naturalHeight, h / img.naturalHeight);
  ctx.translate(
    -img.naturalWidth / 2 - (+t === 0 ? img.naturalHeight * 0.07 : 0),
    -img.naturalHeight / 2,
  );
  ctx.drawImage(img, 0, 0);
  if (hit || (idle && phase % 3400 < 138)) {
    for (let [u, v, r, color] of eyes[t]) {
      ctx.save();
      ctx.translate(u, v);
      ctx.rotate(u < 130 ? 0.12 : -0.12);
      dot(0, 0, r + 2, color);
      if (hit) {
        let d = u < 130 ? 1 : -1;
        line(
          [
            [-d * r * 0.66, -11],
            [d * r * 0.55, 0],
            [-d * r * 0.66, 11],
          ],
          "#321e3f",
          8,
        );
      } else {
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, 0);
        ctx.quadraticCurveTo(0, 14, r * 0.8, 0);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#36223e";
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
function fracture(b, w, h, edge) {
  if (!b.damage) return;
  for (let i = 0; i < (b.damage > 0.63 ? 3 : b.damage > 0.36 ? 2 : 1); i++) {
    let x = w * [0.47, 0.72, 0.25][i],
      m = h * 0.48;
    let path = [
      [x - 4, 2],
      [x + 3, m - 2],
      [x - 3, m + 2],
      [x + 5, h - 2],
    ];
    line(
      path.map(([a, b]) => [a + 1.6, b]),
      "#fff6cdbb",
      3,
    );
    line(path, edge, 2.7);
    line(
      [
        [x + 2, m - 2],
        [x + 10, m + 1],
        [x + 16, m - 3],
      ],
      edge,
      1.8,
    );
  }
}
let streak = 0,
  streakTime = 0;
function fx({ x, y }, k, p, b) {
  if (k === "cat") return;
  if (k === "stun") {
    if (!reduce) b.hurtUntil = clock + 340;
    return;
  }
  let chip = k === "chip",
    mat = chip ? b.k : k,
    enemy = k === "enemy",
    power = k === "power";
  let col = {
    enemy: "#da92ff",
    w: "#ffbd63",
    s: "#adc1d9",
    g: "#95f6ff",
    power: ["#ff9a41", "#88f6ff", "#ffdb45"][s.main?.t || 0],
  }[mat];
  if (enemy) {
    streak = s.combo;
    streakTime = 1050;
  }
  tone(
    {
      g: 1050,
      w: 186,
      s: 83,
      enemy: 690,
      power: [415, 915, 66][s.main?.t || 0],
    }[mat] * (chip ? 1.4 : 1),
    chip ? 0.05 : power ? 0.27 : 0.14,
  );
  if (!reduce) {
    shake = Math.max(shake, enemy || power ? 6 : chip ? 1 : 3);
    if (enemy) parts.push({ x, y, kind: "ghost", life: 440, max: 440 });
    if (!chip)
      parts.push({
        x,
        y,
        kind: "wave",
        col,
        life: 320,
        max: 320,
        r: power && s.main.t === 2 ? 158 : enemy ? 69 : 42,
      });
    for (let i = 0; i < (chip ? 4 : enemy || power ? 14 : 9); i++) {
      const theta = Math.random() * 6.283,
        v = 80 + Math.random() * (chip ? 110 : 310);
      parts.push({
        x,
        y,
        kind: mat,
        col,
        life: 510,
        max: 510,
        vx: v * Math.cos(theta),
        vy: v * Math.sin(theta) - 105,
        angle: theta,
        size: (chip ? 2 : 4) + Math.random() * 4,
      });
    }
  }
  if (p)
    parts.push({
      x,
      y: y - (enemy ? 39 : 16),
      kind: "text",
      text: "+" + p,
      life: 730,
      max: 730,
    });
}
function paintEffects(dt) {
  let c = ctx;
  for (let o of parts) {
    o.life -= dt;
    if (o.life <= 0) continue;
    let f = 1 - o.life / o.max,
      t = (f * o.max) / 1000;
    c.save();
    c.globalAlpha = Math.min(1, (1 - f) * 2.5);
    if (o.kind === "ghost")
      actor(3, o.x, o.y - 72 * t + 185 * t * t, 54, t * 2, null, "hit");
    else if (o.kind === "wave") {
      c.beginPath();
      c.arc(o.x, o.y, o.r * (1 - (1 - f) ** 3), 0, Math.PI * 2);
      c.strokeStyle = o.col;
      c.lineWidth = 7 * (1 - f);
      c.stroke();
    } else if (o.kind === "text") {
      label(
        o.text,
        o.x,
        o.y - (reduce ? 0 : f * 54),
        o.text === "+1000" ? 27 : 19,
        "#fff4ac",
      );
    } else {
      let r = o.size;
      c.translate(o.x + o.vx * t, o.y + o.vy * t + 520 * t * t);
      c.rotate(o.angle + 11 * t);
      c.fillStyle = o.col;
      c.strokeStyle = "#24334999";
      c.lineWidth = 1.5;
      c.beginPath();
      if (o.kind === "w") c.roundRect(-r, -2, r * 2, 4, 1);
      else if (o.kind === "g") {
        c.moveTo(-r, -r);
        c.lineTo(r, 0);
        c.lineTo(0, r * 0.65);
      } else if (o.kind === "s")
        c.roundRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4, 2);
      else
        for (let i = 0; i < 8; i++) {
          let a = (i * Math.PI) / 4,
            l = i % 2 ? r * 0.33 : r;
          c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
        }
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.restore();
  }
  parts = parts.filter((o) => o.life > 0);
  streakTime -= dt;
  if (streak >= 2 && streakTime > 0) {
    c.save();
    c.globalAlpha = Math.min(1, streakTime / 200);
    label("连击 × " + streak, 640, 144, 42, "#ffda49");
    c.restore();
  }
}
function label(text, x, y, size, color) {
  let c = ctx;
  c.textAlign = "center";
  c.font = "900 " + size + "px system-ui";
  c.lineWidth = 6;
  c.strokeStyle = "#232444";
  c.strokeText(text, x, y);
  c.fillStyle = color;
  c.fillText(text, x, y);
}
