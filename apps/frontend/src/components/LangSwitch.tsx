import { useLang, useLangStore, type Lang } from "../i18n";

const OPTIONS: Lang[] = ["ru", "ro"];

// Переключатель языка RU | RO. Показывается на входе и в шапке приложения.
export default function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const setLang = useLangStore((s) => s.setLang);

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex overflow-hidden rounded-md border border-slate-300 text-xs font-semibold ${className}`}
    >
      {OPTIONS.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={
            lang === code
              ? "bg-[var(--brand-primary,#4f46e5)] px-2 py-1 text-white"
              : "bg-white px-2 py-1 text-slate-600 hover:bg-slate-50"
          }
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
