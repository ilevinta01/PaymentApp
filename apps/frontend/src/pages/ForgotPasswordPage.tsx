import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { errorMessage, forgotPassword } from "../api/auth";
import { useT } from "../i18n";
import { common } from "../i18n/common";
import LangSwitch from "../components/LangSwitch";

const ru = {
  title: "Восстановление пароля",
  hint: "Введите email аккаунта — мы отправим на него ссылку, по которой можно задать новый пароль.",
  sent: "Если такой аккаунт есть, письмо со ссылкой уже отправлено. Проверьте почту (и папку «Спам»). Ссылка действует 1 час.",
  sendFailed: "Не удалось отправить письмо.",
  sending: "Отправляем…",
  send: "Отправить ссылку",
  backToLogin: "← Вернуться ко входу",
};
const ro: typeof ru = {
  title: "Recuperarea parolei",
  hint: "Introduceți adresa de email a contului — vă vom trimite un link prin care puteți seta o parolă nouă.",
  sent: "Dacă există un cont cu această adresă, mesajul cu link-ul a fost deja trimis. Verificați poșta electronică (și dosarul „Spam”). Link-ul este valabil 1 oră.",
  sendFailed: "Nu s-a putut trimite mesajul.",
  sending: "Se trimite…",
  send: "Trimite link-ul",
  backToLogin: "← Înapoi la autentificare",
};

export default function ForgotPasswordPage() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");

  const mutation = useMutation({ mutationFn: () => forgotPassword(email) });

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="relative w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4"
      >
        <LangSwitch className="absolute top-3 right-3" />
        <div className="pt-6">
          <h1 className="text-xl font-semibold text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-500">{t.hint}</p>
        </div>

        {mutation.isSuccess ? (
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{t.sent}</p>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{c.email}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {mutation.isError && (
              <p className="text-sm text-red-600">{errorMessage(mutation.error, t.sendFailed)}</p>
            )}
            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full rounded-lg bg-indigo-600 text-white py-2 font-medium hover:bg-indigo-700 disabled:opacity-60"
            >
              {mutation.isPending ? t.sending : t.send}
            </button>
          </>
        )}
        <div className="text-center">
          <Link to="/login" className="text-sm text-slate-500 hover:text-indigo-600">
            {t.backToLogin}
          </Link>
        </div>
      </form>
    </div>
  );
}
