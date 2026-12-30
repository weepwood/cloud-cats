import { readFileSync, writeFileSync } from "node:fs";
const text = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const engine = "node_modules/matter-js/";
const embeds = {
  physics: `/*${text(engine + "LICENSE")}*/\n${text(engine + "build/matter.min.js")}`,
  logic: text("src/world.js"),
  chapter: text("src/chapter.js"),
  effects: text("src/effects.js"),
  runtime: text("src/game.js"),
  styles: text("src/game.css"),
};
for (const file of ["sky.webp", "0.png", "1.png", "2.png", "3.png"])
  embeds[file] =
    `data:image/${file.split(".")[1]};base64,${readFileSync("assets/" + file).toString("base64")}`;
let html = text("src/game.html");
for (const key of [
  "runtime",
  "styles",
  "physics",
  "logic",
  "effects",
  "chapter",
  "sky.webp",
  "0.png",
  "1.png",
  "2.png",
  "3.png",
]) {
  const token = ["logic", "effects", "chapter"].includes(key)
    ? `/* @${key} */`
    : "@" + key;
  if (!html.includes(token)) throw Error("Missing template token " + token);
  html = html.replaceAll(token, () => embeds[key]);
}
writeFileSync("docs/index.html", html);
