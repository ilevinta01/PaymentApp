// Сборка лендинга: node apps/landing/build.mjs  (результат в apps/landing/dist)
// Домен берётся из переменной LANDING_DOMAIN (пока домена нет — временный адрес).
import { mkdirSync, writeFileSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, renderPrivacy } from "./src/template.mjs";
import { legalReady } from "./src/legal.mjs";

export const root = dirname(fileURLToPath(import.meta.url));
const domain = process.env.LANDING_DOMAIN || "example.md";

// Страницы, sitemap и robots в виде { "/путь": "текст" }. Картинки/CSS/JS лежат в assets/ как есть.
export function pages() {
  const base = `https://${domain}`;
  const today = new Date().toISOString().slice(0, 10);
  const alt = `<xhtml:link rel="alternate" hreflang="ru" href="${base}/"/><xhtml:link rel="alternate" hreflang="ro" href="${base}/ro/"/><xhtml:link rel="alternate" hreflang="x-default" href="${base}/"/>`;
  return {
    "/index.html": render("ru", domain),
    "/ro/index.html": render("ro", domain),
    // Страницы конфиденциальности появляются только когда заданы оператор и e-mail (src/legal.mjs).
    ...(legalReady
      ? {
          "/privacy/index.html": renderPrivacy("ru", domain),
          "/ro/confidentialitate/index.html": renderPrivacy("ro", domain),
        }
      : {}),
    "/sitemap.xml":
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">` +
      ["/", "/ro/", ...(legalReady ? ["/privacy/", "/ro/confidentialitate/"] : [])].map((p) => `<url><loc>${base}${p}</loc><lastmod>${today}</lastmod>${alt}</url>`).join("") +
      `</urlset>\n`,
    "/robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
  };
}

export function build() {
  const out = join(root, "dist");
  for (const [path, text] of Object.entries(pages())) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), text);
  }
  cpSync(join(root, "assets"), join(out, "assets"), { recursive: true });
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("Built:", build(), "domain:", domain);
}
