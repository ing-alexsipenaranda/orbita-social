import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const js = ["model", "planning", "desk", "storage", "demo", "icons", "app"]
  .map((name) =>
    read("src/" + name + ".js")
      .replace(/^import [^;]+;/gm, "")
      .replace(/^export /gm, ""),
  )
  .join("\n");
const html = read("index.html")
  .replace(
    /<link rel="stylesheet"[^>]+>/,
    () => "<style>" + read("src/style.css") + "</style>",
  )
  .replace(
    /<script type="module" src="src\/app.js"><\/script>/,
    () => '<script type="module">' + js + "</script>",
  );
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
