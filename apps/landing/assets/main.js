// Анимации и отправка формы. Без анимаций (prefers-reduced-motion) страница остаётся полностью читаемой.
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Смена слова в заголовке
const rot = document.querySelector(".rot");
if (rot && !reduce) {
  let words = [];
  try { words = JSON.parse(rot.dataset.words); } catch {}
  let i = 0;
  if (words.length > 1) {
    setInterval(() => {
      rot.classList.add("out");
      setTimeout(() => {
        i = (i + 1) % words.length;
        rot.textContent = words[i];
        rot.classList.remove("out");
      }, 380);
    }, 2800);
  }
}

// 2. Появление блоков, цифры и сообщения Telegram
const seen = (el, cb) => {
  if (!("IntersectionObserver" in window)) return cb(el);
  new IntersectionObserver((entries, o) => {
    entries.forEach((e) => { if (e.isIntersecting) { cb(e.target); o.unobserve(e.target); } });
  }, { threshold: 0.2 }).observe(el);
};
document.querySelectorAll(".reveal").forEach((el) => seen(el, (t) => t.classList.add("in")));
document.querySelectorAll(".tg-body").forEach((el) => seen(el, (t) => t.classList.add("in")));
document.querySelectorAll("[data-count]").forEach((el) => {
  const end = Number(el.dataset.count);
  if (reduce || end === 0) return;
  seen(el, () => {
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
});

// 3. Фигуры в первом экране двигаются при прокрутке
const shapes = [...document.querySelectorAll(".shapes span")];
if (shapes.length && !reduce) {
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(scrollY, 900);
      shapes.forEach((s) => (s.style.translate = `0 ${(y * Number(s.dataset.speed)).toFixed(1)}px`));
      ticking = false;
    });
  }, { passive: true });
}

// 4. Форма заявки. На Netlify её принимает Netlify Forms (см. data-netlify в HTML).
document.querySelectorAll("form.form").forEach((form) => {
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = form.dataset.sending;
    button.disabled = true;
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      status.textContent = form.dataset.ok;
      status.classList.add("ok");
      form.reset();
    } catch {
      status.textContent = form.dataset.err;
      status.classList.add("err");
    } finally {
      button.disabled = false;
    }
  });
});
