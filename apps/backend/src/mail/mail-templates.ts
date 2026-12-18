import { tr } from "../i18n/lang";

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function layout(title: string, paragraphs: string[], buttonText: string, link: string, footer: string) {
  const body = paragraphs
    .map((p) => `<p style="margin:0 0 14px;color:#334155;font-size:15px;line-height:1.5">${escapeHtml(p)}</p>`)
    .join("");
  const fallback = tr({
    ru: "Если кнопка не работает, скопируйте ссылку в браузер:",
    ro: "Dacă butonul nu funcționează, copiați linkul în browser:",
  });
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px">
<h2 style="margin:0 0 16px;color:#0f172a">${escapeHtml(title)}</h2>${body}
<p style="margin:20px 0"><a href="${link}" style="background:#4f46e5;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold;display:inline-block">${escapeHtml(buttonText)}</a></p>
<p style="margin:0 0 6px;color:#64748b;font-size:13px">${fallback}<br><span style="word-break:break-all">${escapeHtml(link)}</span></p>
<p style="margin:14px 0 0;color:#94a3b8;font-size:12px">${escapeHtml(footer)}</p></div>`;
}

export function inviteEmail(fullName: string, link: string) {
  const ignore = tr({
    ru: "Если вы не ожидали это письмо, просто проигнорируйте его.",
    ro: "Dacă nu așteptați acest mesaj, pur și simplu ignorați-l.",
  });
  const text = tr({
    ru:
      `Здравствуйте, ${fullName}!\n\nДля вас создан аккаунт в системе «Оплата». ` +
      `Откройте ссылку, чтобы подтвердить email и задать свой пароль (ссылка действует 7 дней):\n${link}\n\n` +
      ignore,
    ro:
      `Bună ziua, ${fullName}!\n\nPentru dumneavoastră a fost creat un cont în sistemul «Plată». ` +
      `Deschideți linkul pentru a confirma adresa de email și a seta parola (linkul este valabil 7 zile):\n${link}\n\n` +
      ignore,
  });
  const html = layout(
    tr({ ru: "Добро пожаловать в «Оплата»", ro: "Bun venit în «Plată»" }),
    [
      tr({ ru: `Здравствуйте, ${fullName}!`, ro: `Bună ziua, ${fullName}!` }),
      tr({
        ru: "Для вас создан аккаунт. Подтвердите email и задайте свой пароль. Ссылка действует 7 дней.",
        ro: "Pentru dumneavoastră a fost creat un cont. Confirmați adresa de email și setați parola. Linkul este valabil 7 zile.",
      }),
    ],
    tr({ ru: "Подтвердить email и задать пароль", ro: "Confirmați emailul și setați parola" }),
    link,
    ignore,
  );
  return { subject: tr({ ru: "Приглашение в систему «Оплата»", ro: "Invitație în sistemul «Plată»" }), text, html };
}

export function resetEmail(fullName: string, link: string, locked: boolean) {
  const lead = locked
    ? tr({
        ru: "Ваш аккаунт заблокирован после трёх неверных попыток ввода пароля. Чтобы разблокировать его, задайте новый пароль.",
        ro: "Contul dumneavoastră a fost blocat după trei încercări greșite de introducere a parolei. Pentru a-l debloca, setați o parolă nouă.",
      })
    : tr({
        ru: "Мы получили запрос на восстановление пароля. Задайте новый пароль по кнопке ниже.",
        ro: "Am primit o solicitare de recuperare a parolei. Setați o parolă nouă folosind butonul de mai jos.",
      });
  const ignore = tr({
    ru: "Если это были не вы, проигнорируйте письмо — ваш пароль не изменится.",
    ro: "Dacă nu dumneavoastră ați făcut această solicitare, ignorați mesajul — parola nu se va modifica.",
  });
  const text = tr({
    ru: `Здравствуйте, ${fullName}!\n\n${lead}\nСсылка действует 1 час:\n${link}\n\n` + ignore,
    ro: `Bună ziua, ${fullName}!\n\n${lead}\nLinkul este valabil 1 oră:\n${link}\n\n` + ignore,
  });
  const html = layout(
    locked
      ? tr({ ru: "Аккаунт заблокирован", ro: "Cont blocat" })
      : tr({ ru: "Восстановление пароля", ro: "Recuperarea parolei" }),
    [
      tr({ ru: `Здравствуйте, ${fullName}!`, ro: `Bună ziua, ${fullName}!` }),
      lead,
      tr({ ru: "Ссылка действует 1 час.", ro: "Linkul este valabil 1 oră." }),
    ],
    tr({ ru: "Задать новый пароль", ro: "Setați o parolă nouă" }),
    link,
    ignore,
  );
  return {
    subject: locked
      ? tr({ ru: "Аккаунт заблокирован — «Оплата»", ro: "Cont blocat — «Plată»" })
      : tr({ ru: "Восстановление пароля — «Оплата»", ro: "Recuperarea parolei — «Plată»" }),
    text,
    html,
  };
}
