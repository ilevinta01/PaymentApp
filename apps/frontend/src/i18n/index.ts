import { create } from "zustand";

// Язык интерфейса: русский или румынский. Выбор хранится в браузере.
// Тексты лежат рядом с экранами: const ru = {...}; const ro: typeof ru = {...}; const t = useT({ ru, ro });
export type Lang = "ru" | "ro";

const STORAGE_KEY = "oplata-lang";

function readInitial(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "ru" || stored === "ro") return stored;
  } catch {
    /* localStorage может быть недоступен */
  }
  return navigator.language?.toLowerCase().startsWith("ro") ? "ro" : "ru";
}

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export const useLangStore = create<LangState>((set) => ({
  lang: readInitial(),
  setLang: (lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang;
    set({ lang });
  },
}));

document.documentElement.lang = useLangStore.getState().lang;

export function useLang(): Lang {
  return useLangStore((s) => s.lang);
}

/** Язык вне компонентов (запросы к серверу, утилиты). */
export function getLang(): Lang {
  return useLangStore.getState().lang;
}

/** Выбирает набор текстов по текущему языку. Оба набора должны иметь одинаковые ключи. */
export function useT<T>(dict: { ru: T; ro: T }): T {
  return dict[useLang()];
}

/** Локаль для дат и чисел. */
export function localeOf(lang: Lang): string {
  return lang === "ro" ? "ro-RO" : "ru-RU";
}
