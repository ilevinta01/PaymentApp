import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Role } from "@oplata/shared";
import { getStudents } from "../../api/students";
import { useBasePath } from "../../hooks/useBasePath";
import { useAuthStore } from "../../store/auth.store";
import { useT } from "../../i18n";
import { common } from "../../i18n/common";

const ru = {
  addStudent: "+ Добавить ученика",
  placeholder: "Введите имя или фамилию…",
  searching: "Ищем…",
  notFound: "Ничего не найдено",
};
const ro: typeof ru = {
  addStudent: "+ Adaugă elev",
  placeholder: "Introduceți prenumele sau numele…",
  searching: "Se caută…",
  notFound: "Nu s-a găsit nimic",
};

export default function SearchStudentPage() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const basePath = useBasePath();
  const isAdmin = useAuthStore((s) => s.user?.role) === Role.SUPER_ADMIN;
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  const { data: students, isFetching } = useQuery({
    queryKey: ["students-search", trimmed],
    queryFn: () => getStudents({ search: trimmed }),
    enabled: trimmed.length >= 2,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{c.students}</h2>
        {isAdmin && (
          <Link to="/admin/students/new" className="text-sm font-medium text-[var(--brand-primary)]">
            {t.addStudent}
          </Link>
        )}
      </div>
      <input
        autoFocus
        placeholder={t.placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base"
      />
      {trimmed.length >= 2 && isFetching && <p className="text-slate-500">{t.searching}</p>}
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {students?.map((student) => (
          <li key={student.id}>
            <Link
              to={`${basePath}/students/${student.id}`}
              className="flex items-center justify-between gap-2 px-4 py-4 active:bg-slate-50"
            >
              <span className="font-medium text-slate-800">{student.fullName}</span>
              <span className="text-sm text-slate-500">{student.group?.name}</span>
            </Link>
          </li>
        ))}
        {trimmed.length >= 2 && students?.length === 0 && !isFetching && (
          <li className="px-4 py-4 text-slate-500">{t.notFound}</li>
        )}
      </ul>
    </div>
  );
}
