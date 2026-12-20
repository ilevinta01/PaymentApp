import { ru, ro } from "./content.mjs";
import { legal, legalReady } from "./legal.mjs";
import { privacy } from "./privacy.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ICONS = {
  card: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

const phoneHome = (m) => `
<div class="phone" role="img" aria-label="${esc(m.home)}">
  <div class="phone-top"><b>${esc(m.home)}</b><span>${esc(m.owner)}</span></div>
  <div class="phone-body">
    <div class="tile tile-wide"><b>${esc(m.tiles[0])}</b><small>${esc(m.tileSub)}</small></div>
    <div class="tile-row"><div class="tile"><b>${esc(m.tiles[1])}</b></div><div class="tile"><b>${esc(m.tiles[2])}</b></div></div>
    <div class="tile-row"><div class="tile"><b>${esc(m.tiles[3])}</b></div><div class="tile"><b>${esc(m.tiles[4])}</b></div></div>
    <div class="tile tile-wide"><b>${esc(m.tiles[5])}</b></div>
  </div>
</div>`;

const phoneDebtors = (m) => `
<div class="phone phone-small" role="img" aria-label="${esc(m.debtors)}">
  <div class="phone-top"><b>${esc(m.debtors)}</b><span>${esc(m.month)}</span></div>
  <div class="phone-body list">
    ${m.rows.map(([n, g, a]) => `<div class="row"><div><b>${esc(n)}</b><small>${esc(g)}</small></div><em>${esc(a)}</em></div>`).join("")}
    <div class="row total"><b>${esc(m.total)}</b></div>
  </div>
</div>`;

const phoneTelegram = (m) => `
<div class="phone phone-tg" role="img" aria-label="Telegram">
  <div class="tg-top"><i>${esc(m.tgInitial)}</i><div><b>${esc(m.tgName)}</b><small>${esc(m.tgBot)}</small></div></div>
  <div class="tg-body">
    <div class="bubble"><b>${esc(m.tgMsg[0])}</b>${m.tgMsg.slice(1).map((l) => `<div>${esc(l)}</div>`).join("")}</div>
    <div class="bubble"><b>${esc(m.tgMsg2[0])}</b>${m.tgMsg2.slice(1).map((l) => `<div>${esc(l)}</div>`).join("")}</div>
  </div>
</div>`;

const BRAND = "paymall";

export function render(lang, domain) {
  const t = lang === "ro" ? ro : ru;
  const other = lang === "ro" ? ru : ro;
  const base = `https://${domain}`;
  const url = base + t.path;
  const ruUrl = base + "/";
  const roUrl = base + "/ro/";
  const formName = `demo-${t.lang}`;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.items.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  const appLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: BRAND,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, Android, iOS",
    description: t.description,
    url,
    inLanguage: t.lang,
  };

  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${ruUrl}">
<link rel="alternate" hreflang="ro" href="${roUrl}">
<link rel="alternate" hreflang="x-default" href="${ruUrl}">
<meta name="theme-color" content="#1d5a9e">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${t.ogLocale}">
<meta property="og:locale:alternate" content="${other.ogLocale}">
<meta property="og:image" content="${base}/assets/icon-512.png">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/assets/icon-192.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/style.css">
<link rel="stylesheet" href="/assets/theme.css">
<script>document.documentElement.classList.add("js")</script>
<script type="application/ld+json">${JSON.stringify(appLd)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>

<header class="header">
  <div class="wrap header-in">
    <a class="logo" href="${t.path}"><img src="/assets/logo.png" alt="${BRAND}" width="110" height="40"></a>
    <nav class="nav" aria-label="Menu">${t.nav.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join("")}</nav>
    <div class="header-right">
      <a class="lang" href="${other.path}" hreflang="${other.lang}" lang="${other.lang}" title="${esc(t.switchLabel)}">${other.lang.toUpperCase()}</a>
      <a class="btn btn-sm" href="#demo">${esc(t.cta)}</a>
    </div>
  </div>
</header>

<main id="main">
<section class="hero">
  <div class="shapes" aria-hidden="true"><span data-speed="0.12"></span><span data-speed="-0.08"></span><span data-speed="0.2"></span></div>
  <div class="wrap hero-in">
    <div class="hero-text">
      <p class="eyebrow">${esc(t.hero.eyebrow)}</p>
      <h1><span class="lead-line">${esc(t.hero.h1)}</span> <span class="rot" data-words="${esc(JSON.stringify(t.hero.rot))}">${esc(t.hero.rot[0])}</span></h1>
      <p class="sub">${esc(t.hero.sub)}</p>
      <div class="hero-cta">
        <a class="btn" href="#demo">${esc(t.hero.primary)}</a>
        <a class="btn btn-ghost" href="#features">${esc(t.hero.secondary)}</a>
      </div>
      <ul class="ticks">${t.hero.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
    </div>
    <figure class="hero-art">
      <div class="phones">${phoneHome(t.mock)}${phoneDebtors(t.mock)}</div>
      <ul class="pills" aria-hidden="true">${[0, 1, 2, 5].map((i) => `<li>${icon(t.features.items[i][0])}${esc(t.features.items[i][1])}</li>`).join("")}</ul>
      <figcaption>${esc(t.hero.caption)}</figcaption>
    </figure>
  </div>
</section>

<section class="stats" aria-label="stats">
  <div class="wrap stats-in">${t.stats.map(([n, u, l]) => `<div class="stat"><b>${/^\d+$/.test(n) ? `<span data-count="${n}">${n}</span>` : esc(n)}${esc(u)}</b><span>${esc(l)}</span></div>`).join("")}</div>
</section>

<section class="section">
  <div class="wrap">
    <h2>${esc(t.problems.h2)}</h2>
    <div class="grid grid-3">${t.problems.items.map(([h, p]) => `<article class="card card-problem reveal"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
  </div>
</section>

<section class="section section-alt" id="features">
  <div class="wrap">
    <h2>${esc(t.features.h2)}</h2>
    <p class="lead">${esc(t.features.lead)}</p>
    <div class="grid grid-4">${t.features.items.map(([i, h, p]) => `<article class="card feature reveal"><span class="ico" aria-hidden="true">${icon(i)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
  </div>
</section>

<section class="section" id="telegram">
  <div class="wrap split">
    <div>
      <h2>${esc(t.telegram.h2)}</h2>
      <p class="lead">${esc(t.telegram.lead)}</p>
      <ul class="ticks">${t.telegram.points.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
    </div>
    <figure class="art">
      ${phoneTelegram(t.mock)}
      <figcaption>${esc(t.telegram.caption)}</figcaption>
    </figure>
  </div>
</section>

<section class="section section-alt" id="how">
  <div class="wrap">
    <h2>${esc(t.how.h2)}</h2>
    <ol class="steps">${t.how.steps.map(([h, p], i) => `<li class="card reveal"><span class="num">${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>
  </div>
</section>

<section class="section" id="security">
  <div class="wrap">
    <h2>${esc(t.security.h2)}</h2>
    <p class="lead">${esc(t.security.lead)}</p>
    <div class="grid grid-4">${t.security.items.map(([h, p]) => `<article class="card reveal"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
    <p class="note-line">${esc(t.security.note)}</p>
  </div>
</section>

<section class="section" id="forwhom">
  <div class="wrap">
    <h2>${esc(t.forwhom.h2)}</h2>
    <ul class="chips">${t.forwhom.items.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
  </div>
</section>

<section class="section" id="faq">
  <div class="wrap narrow">
    <h2>${esc(t.faq.h2)}</h2>
    ${t.faq.items.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
  </div>
</section>

<section class="section cta-section" id="demo">
  <div class="wrap narrow">
    <h2>${esc(t.form.h2)}</h2>
    <p class="lead">${esc(t.form.lead)}</p>
    <form class="form" name="${formName}" method="POST" action="/" data-netlify="true" netlify-honeypot="bot-field"
      data-ok="${esc(t.form.ok)}" data-err="${esc(t.form.err)}" data-sending="${esc(t.form.sending)}">
      <input type="hidden" name="form-name" value="${formName}">
      <input type="hidden" name="language" value="${t.lang}">
      <p class="hp" aria-hidden="true"><label>Do not fill: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <label>${esc(t.form.name)}<input name="name" required maxlength="100" autocomplete="name"></label>
      <label>${esc(t.form.center)}<input name="center" required maxlength="150"></label>
      <label>${esc(t.form.contact)}<input name="contact" required maxlength="100" autocomplete="tel"></label>
      <label>${esc(t.form.message)}<textarea name="message" rows="3" maxlength="1000"></textarea></label>
      <label class="check"><input type="checkbox" name="consent" value="yes" required><span>${esc(t.form.consent)}</span></label>
      <button class="btn" type="submit">${esc(t.form.submit)}</button>
      <p class="form-status" role="status" aria-live="polite"></p>
      <p class="small">${esc(t.form.note)}${legalReady ? ` <a href="${privacy[t.lang].path}">${esc(privacy[t.lang].link)}</a>` : ""}</p>
    </form>
  </div>
</section>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <a class="logo" href="${t.path}"><img src="/assets/logo.png" alt="${BRAND}" width="96" height="35"></a>
    <p>${esc(t.footer)}</p>
    <p class="small">© ${new Date().getFullYear()} ${BRAND}${legalReady ? ` · <a href="${privacy[t.lang].path}">${esc(privacy[t.lang].link)}</a>` : ""}</p>
  </div>
</footer>
<script src="/assets/main.js" defer></script>
</body>
</html>
`;
}

const fill = (s, lang) => s.replace(/\{operator\}/g, legal.operator[lang]).replace(/\{email\}/g, legal.email);

export function renderPrivacy(lang, domain) {
  const t = lang === "ro" ? ro : ru;
  const p = privacy[lang];
  const base = `https://${domain}`;
  const url = base + p.path;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${base}${privacy.ru.path}">
<link rel="alternate" hreflang="ro" href="${base}${privacy.ro.path}">
<meta name="theme-color" content="#1d5a9e">
<link rel="icon" href="/assets/icon-192.png">
<link rel="stylesheet" href="/assets/style.css">
<link rel="stylesheet" href="/assets/theme.css">
</head>
<body>
<header class="header">
  <div class="wrap header-in">
    <a class="logo" href="${t.path}"><img src="/assets/logo.png" alt="${BRAND}" width="110" height="40"></a>
    <div class="header-right">
      <a class="lang" href="${privacy[lang === "ro" ? "ru" : "ro"].path}" hreflang="${lang === "ro" ? "ru" : "ro"}">${lang === "ro" ? "RU" : "RO"}</a>
    </div>
  </div>
</header>
<main id="main" class="section">
  <article class="wrap narrow legal">
    <p><a href="${t.path}">${esc(p.back)}</a></p>
    <h1>${esc(p.h1)}</h1>
    <p class="small">${esc(p.updated)}</p>
    ${p.sections.map(([h, paras]) => `<h2>${esc(h)}</h2>${paras.map((x) => `<p>${esc(fill(x, lang))}</p>`).join("")}`).join("")}
  </article>
</main>
<footer class="footer">
  <div class="wrap footer-in">
    <a class="logo" href="${t.path}"><img src="/assets/logo.png" alt="${BRAND}" width="96" height="35"></a>
    <p>${esc(t.footer)}</p>
    <p class="small">© ${new Date().getFullYear()} ${BRAND}</p>
  </div>
</footer>
</body>
</html>
`;
}
