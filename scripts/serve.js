import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const routes = new Set([
  "/index.html",
  "/src/style.css",
  ...["model", "storage", "demo", "icons", "app"].map(
    (x) => "/src/" + x + ".js",
  ),
]);
createServer(async (req, res) => {
  let path = req.url.split("?")[0];
  if (path === "/") path = "/index.html";
  if (!routes.has(path)) {
    res.writeHead(404);
    res.end();
    return;
  }
  try {
    const body = await readFile("." + path);
    res.writeHead(200, {
      "Content-Type":
        (path.endsWith(".js")
          ? "text/javascript"
          : path.endsWith(".css")
            ? "text/css"
            : "text/html") + "; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(500);
    res.end();
  }
}).listen(4173, "127.0.0.1", () =>
  console.log("Órbita · http://127.0.0.1:4173"),
);
