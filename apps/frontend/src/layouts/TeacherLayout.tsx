import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import { useBranding } from "../hooks/useBranding";
import { useT } from "../i18n";
import { common } from "../i18n/common";
import LangSwitch from "../components/LangSwitch";

const ru = {
  title: "Кабинет преподавателя",
};
const ro: typeof ru = {
  title: "Cabinetul profesorului",
};

export default function TeacherLayout() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();
  const isHome = location.pathname === "/teacher";
  useBranding();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {!isHome && (
            <Link to="/teacher" aria-label={c.backHome} className="text-xl leading-none text-[var(--brand-primary)]">
              ←
            </Link>
          )}
          <div>
            <p className="font-semibold text-slate-900">{t.title}</p>
            <p className="text-sm text-slate-500">{user?.fullName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LangSwitch />
          <Link to="/teacher/password" className="text-sm text-slate-500">
            {c.password}
          </Link>
          <button onClick={logout} className="text-sm font-medium text-[var(--brand-primary)]">
            {c.logout}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-lg p-4">
        <Outlet />
      </main>
    </div>
  );
}
