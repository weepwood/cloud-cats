const hints = [
  "向左下拖动猫咪，松开发射",
  "瞄准前塔的玻璃柱，试试冲刺",
  "靠近高塔前点击，让冰蓝分身",
  "越过石墙后，点击引爆闪电",
  "从高处打穿前塔的玻璃支柱",
  "贴近地面分身，扫过玻璃长廊",
  "绕过矮墙，瞄准灯塔中段",
  "让闪电在两座塔之间爆破",
  "顺风会加速，试着少拉一点",
  "逆风会减速，拉满再越过石墙",
  "借顺风飞到中塔附近再爆破",
  "迎风抬高弹道，先拆中央高塔",
];
const stages = ["牧场初飞", "高塔攻防", "风车试炼"];
function tally() {
  return levels.reduce(
    (v, l, i) => {
      let n = records[i]?.stars || 0;
      v.stars += n;
      v.done += Number(n > 0);
      return v;
    },
    { stars: 0, done: 0 },
  );
}
function modal(html, style = "") {
  dlg.className = style;
  dlg.innerHTML = html;
  let heading = dlg.querySelector("h1,h2");
  dlg.setAttribute("aria-label", heading?.textContent || "游戏提示");
  let primary =
    dlg.querySelector("[autofocus]") ||
    dlg.querySelector("button.gold") ||
    dlg.querySelector("button");
  if (primary) primary.autofocus = true;
  if (!dlg.open) dlg.showModal();
  else primary?.focus({ preventScroll: true });
  dlg.scrollTop = 0;
}
function pick() {
  let { done, stars } = tally(),
    next = levels.findIndex((_, i) => !records[i]?.stars);
  if (next < 0) next = levels.findIndex((_, i) => records[i].stars < 3);
  modal(
    `<div class="vista"><div><span>第一章　/　云岛猫炮队</span><h1>云海风车谷</h1><span>${done === 12 ? "全章通关" : `已过 ${done} / 12 关`}　 ·　★ ${stars} / 36</span></div><img alt="" src="${images[0].src}"></div>
 <div id="grid">${levels
   .map(([name, team], i) => {
     let r = records[i],
       n = r?.stars || 0;
     return `${i % 4 ? "" : `<div class="stage">0${1 + i / 4}　${stages[i / 4]}</div>`}<button class="${level === i ? "gold" : ""}" onclick="load(${i})" aria-label="第 ${i + 1} 关 ${name} ${n} 星" title="${hints[i]}"><span>${String(i + 1).padStart(2, "0")} ${name}</span><small>${"★".repeat(n) + "☆".repeat(3 - n)}</small><em>${r ? r.score.toLocaleString() + " 分" : team.length + " 只猫咪"}</em></button>`;
   })
   .join("")}</div>
 <div class="actions"><button onclick="${s.over ? "result()" : "dlg.close()"}">${s.over ? "返回结算" : "返回游戏"}</button>${next < 0 ? "全章满星！" : `<button class="gold" autofocus onclick="load(${next})">${done === 12 ? "挑战三星" : done ? "继续闯关" : "开始冒险"} · ${next + 1}</button>`}</div>`,
    "chapter",
  );
}
function result() {
  let stars = s.won ? Math.min(3, 1 + s.team.length - s.n) : 0;
  if (!s.settled) {
    s.settled = true;
    s.improved = s.won && s.score > (records[level]?.score || 0);
    if (s.won) {
      let old = records[level];
      records[level] = {
        ...old,
        stars: Math.max(stars, old?.stars || 0),
        score: Math.max(s.score, old?.score || 0),
        shots: Math.min(s.n, old?.shots ?? Infinity),
      };
      try {
        localStorage.cloudCatsV1 = JSON.stringify(records);
      } catch {
        s.unsaved = true;
      }
      tone(880, 0.32);
    }
  }
  let { done, stars: total } = tally(),
    next =
      level === 11 ? levels.findIndex((_, i) => !records[i]?.stars) : level + 1;
  let title = !s.won
    ? `还剩 ${s.targets()} 只小怪`
    : total === 36
      ? "风车谷全三星！"
      : done === 12
        ? "风车谷全章通关！"
        : "云岛安全了！";
  modal(
    `<small>云海风车谷　/　第 ${level + 1} 关 · ${levels[level][0]}</small>${s.won ? `<div id="stars">${"★".repeat(stars) + "☆".repeat(3 - stars)}</div>` : `<div><img alt="" src="${images[3].src}"></div>`}<h1>${title}</h1>
 <div class="scoreline">${s.score.toLocaleString()} 分　${s.improved ? "新纪录" : "最佳 " + (records[level]?.score || 0).toLocaleString() + " 分"}</div>
 <p>用了 ${s.n} 发　·　单发最多击倒 ${s.bestCombo || 0} 只<br>${s.won ? "剩余猫咪奖励 " + (s.team.length - s.n) * 500 + " 分" : hints[level]}</p>
 <div class="summary">已过 ${done} / 12 关　　★ ${total} / 36<progress max="36" value="${total}" aria-label="章节星星"></progress>${s.unsaved ? "本次成绩仅保留到关闭页面" : ""}</div>
 <button onclick="pick()">选关</button>${s.won ? `<button onclick="load(level)">重玩</button><button class="gold" onclick="${next < 0 ? "pick()" : `load(${next})`}">${next < 0 ? "章节回顾" : level === 11 ? "补完第 " + (next + 1) + " 关" : "下一关 →"}</button>` : '<button class="gold" onclick="load(level)">再试一次</button>'}`,
    "results",
  );
}
function windField() {
  let w = winds[level];
  if (!w) return;
  let c = ctx,
    d = Math.sign(w);
  c.save();
  c.beginPath();
  c.rect(368, 96, 232, 489);
  c.clip();
  let g = c.createLinearGradient(368, 0, 600, 0);
  g.addColorStop(0, "#ffffff00");
  g.addColorStop(0.5, "#ffffff36");
  g.addColorStop(1, "#ffffff00");
  c.fillStyle = g;
  c.fillRect(368, 96, 232, 489);
  for (let i = 0; i < 9; i++) {
    let x = 368 + ((clock * Math.abs(w) * 0.68 + i * 71) % 232),
      y = 180 + i * 46;
    c.save();
    c.translate(d > 0 ? x : 968 - x, y);
    c.scale(d, 1);
    line(
      [
        [-45, 0],
        [0, 0],
      ],
      "#24648866",
      4,
    );
    line(
      [
        [-45, 0],
        [0, 0],
      ],
      "#ffffffdf",
      2,
    );
    line(
      [
        [-8, -6],
        [0, 0],
        [-8, 6],
      ],
      "#ffffffed",
      3,
    );
    c.restore();
  }
  c.restore();
  label(
    (d > 0 ? "顺风 →" : "← 逆风") + (Math.abs(w) > 0.16 ? " 强" : " 弱"),
    484,
    132,
    21,
    "#fff8c1",
  );
}
function previewArc(x, y, dx, dy) {
  let vx = dx * 0.16,
    vy = -dy * 0.16;
  for (let j = 1; j <= 114; j++) {
    vx += gust(level, x, y) * 0.5;
    vy += 0.138888889;
    x += vx * 0.5;
    y += vy * 0.5;
    if (y > G - 25 || x > 1280) break;
    if (j % 3 === 0) {
      dot(x, y, 5, "#19375688");
      dot(x, y, 3.5, gust(level, x, y) ? "#ffdc36" : "white");
    }
  }
}
