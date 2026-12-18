import { AsyncLocalStorage } from "node:async_hooks";

// Язык ответов сервера: русский или румынский.
//  - Для запросов из приложения язык берётся из заголовка Accept-Language (его шлёт приложение).
//  - Для сообщений, которые уходят вне запроса (Telegram родителям, фоновые напоминания),
//    язык задаётся явно через runWithLang(язык центра, ...).
export type Lang = "ru" | "ro";

const storage = new AsyncLocalStorage<Lang>();

export function parseLang(value: unknown): Lang {
  const first = String(Array.isArray(value) ? value[0] : (value ?? ""))
    .toLowerCase()
    .trim()
    .slice(0, 2);
  return first === "ro" ? "ro" : "ru";
}

export function currentLang(): Lang {
  return storage.getStore() ?? "ru";
}

export function runWithLang<T>(lang: Lang, fn: () => T): T {
  return storage.run(lang, fn);
}

/** Express-middleware: запоминает язык запроса на всё время его обработки. */
export function langMiddleware(req: { headers: Record<string, unknown> }, _res: unknown, next: () => void) {
  storage.run(parseLang(req.headers["accept-language"]), next);
}

/** Выбирает текст по текущему языку: tr({ ru: "Неверный пароль", ro: "Parolă incorectă" }). */
export function tr(text: { ru: string; ro: string }): string {
  return text[currentLang()];
}

/** Локаль для дат и чисел в текстах сообщений. */
export function currentLocale(): string {
  return currentLang() === "ro" ? "ro-RO" : "ru-RU";
}

/** Язык центра для сообщений вне интерфейса (Telegram и т. п.): из TenantSettings.botLanguage. */
export function langOf(settings?: { botLanguage?: string | null } | null): Lang {
  return parseLang(settings?.botLanguage);
}
