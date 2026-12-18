import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { errorMessage, setPassword } from "../api/auth";
import { useT } from "../i18n";
import LangSwitch from "../components/LangSwitch";

const ru = {
  saved: "Пароль сохранён",
  title: "Задайте пароль",
  hint: "Придумайте пароль для входа: минимум 8 символов, хотя бы одна буква и одна цифра.",
  incompleteLink: "Ссылка неполная. Откройте её из письма ещё раз.",
  emailConfirmed: "Email подтверждён. Теперь войдите с новым паролем.",
  goToLogin: "Перейти ко входу",
  newPassword: "Новый пароль",
  repeatPassword: "Повторите пароль",
  mismatch: "Пароли не совпадают",
  saveFailed: "Не удалось сохранить пароль.",
  requestNewLink: "Запросить новую ссылку →",
  saving: "Сохраняем…",
  savePassword: "Сохранить пароль",
};
const ro: typeof ru = {
  saved: "Parola a fost salvată",
  title: "Setați parola",
  hint: "Alegeți o parolă pentru autentificare: minimum 8 caractere, cel puțin o literă și o cifră.",
  incompleteLink: "Link-ul este incomplet. Deschideți-l din nou din mesajul primit.",
  emailConfirmed: "Email-ul a fost confirmat. Acum autentificați-vă cu parola nouă.",
  goToLogin: "Mergeți la autentificare",
  newPassword: "Parolă nouă",
  repeatPassword: "Repetați parola",
  mismatch: "Parolele nu coincid",
  saveFailed: "Nu s-a putut salva parola.",
  requestNewLink: "Solicitați un link nou →",
  saving: "Se salvează…",
  savePassword: "Salvează parola",
};

// Страница по ссылке из письма: приглашение нового сотрудника (подтверждение email + первый пароль)
// и восстановление забытого/заблокированного пароля.
export default function SetPasswordPage() {
  const t = useT({ ru, ro });
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPasswordValue] = useState("");
  const [repeat, setRepeat] = useState("");

  const mutation = useMutation({ mutationFn: () => setPassword(token, password) });
  const mismatch = repeat.length > 0 && password !== repeat;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!mismatch) mutation.mutate();
        }}
        className="relative w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4"
      >
        <LangSwitch className="absolute top-3 right-3" />
        {mutation.isSuccess ? (
          <h1 className="pt-6 text-xl font-semibold text-slate-900">{t.saved}</h1>
        ) : (
          <div className="pt-6">
            <h1 className="text-xl font-semibold text-slate-900">{t.title}</h1>
            <p className="text-sm text-slate-500">{t.hint}</p>
          </div>
        )}

        {!token ? (
          <p className="text-sm text-red-600">{t.incompleteLink}</p>
        ) : mutation.isSuccess ? (
          <div className="space-y-3">
            <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{t.emailConfirmed}</p>
            <Link
              to="/login"
              className="block w-full rounded-lg bg-indigo-600 py-2 text-center font-medium text-white hover:bg-indigo-700"
            >
              {t.goToLogin}
            </Link>
          </div>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.newPassword}</label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPasswordValue(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.repeatPassword}</label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {mismatch && <p className="mt-1 text-sm text-red-600">{t.mismatch}</p>}
            </div>
            {mutation.isError && (
              <div className="space-y-1">
                <p className="text-sm text-red-600">{errorMessage(mutation.error, t.saveFailed)}</p>
                <Link to="/forgot-password" className="text-sm font-medium text-indigo-600">
                  {t.requestNewLink}
                </Link>
              </div>
            )}
            <button
              type="submit"
              disabled={mutation.isPending || mismatch}
              className="w-full rounded-lg bg-indigo-600 text-white py-2 font-medium hover:bg-indigo-700 disabled:opacity-60"
            >
              {mutation.isPending ? t.saving : t.savePassword}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
