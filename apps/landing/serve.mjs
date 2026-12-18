// Локальный сервер лендинга: node apps/landing/serve.mjs  ->  http://localhost:5180
// Страницы собираются в памяти на каждый запрос: правки в src/ и assets/ видны после F5.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { pages, root } from "./build.mjs";

const PORT = Number(process.env.PORT || 5180);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

createServer(async (req, res) => {
  if (req.method === "POST") {
    // Локально заявки никуда не уходят — просто выводим в консоль.
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      console.log("Заявка (локальный тест):", decodeURIComponent(body.replace(/\+/g, " ")));
      res.writeHead(200).end("ok");
    });
    return;
  }
  try {
    const url = new URL(req.url, "http://x");
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    const type = TYPES[extname(path)] || "application/octet-stream";
    const page = pages()[path];
    if (page !== undefined) return res.writeHead(200, { "Content-Type": type }).end(page);
    const assets = join(root, "assets");
    const file = normalize(join(root, path));
    if (!file.startsWith(assets)) return res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    res.writeHead(200, { "Content-Type": type }).end(await readFile(file));
  } catch (e) {
    res.writeHead(e.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain" }).end("Error");
  }
}).listen(PORT, () => console.log(`Лендинг: http://localhost:${PORT}  (RU)  и  http://localhost:${PORT}/ro/  (RO)`));
