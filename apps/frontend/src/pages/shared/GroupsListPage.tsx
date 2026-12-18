import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Role } from "@oplata/shared";
import { createGroup, getGroups } from "../../api/groups";
import { useBasePath } from "../../hooks/useBasePath";
import { useAuthStore } from "../../store/auth.store";
import { useT } from "../../i18n";
import { common } from "../../i18n/common";

const ru = {
  namePlaceholder: "Название группы",
  pricePlaceholder: "Цена/мес",
  createFailed: "Не удалось создать группу.",
  perMonth: "/ мес",
  noGroups: "Групп пока нет",
  adminHint: "Откройте группу, чтобы изменить цену, преподавателей, расписание или перевести учеников.",
};
const ro: typeof ru = {
  namePlaceholder: "Denumirea grupei",
  pricePlaceholder: "Preț/lună",
  createFailed: "Nu s-a putut crea grupa.",
  perMonth: "/ lună",
  noGroups: "Încă nu există grupe",
  adminHint: "Deschideți grupa pentru a modifica prețul, profesorii, orarul sau pentru a transfera elevii.",
};

function CreateGroupForm({ onCreated }: { onCreated: () => void }) {
  const t = useT({ ru, ro });
  const c = useT(common);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  const mutation = useMutation({
    mutationFn: () => createGroup({ name, monthlyPrice: Number(price) }),
    onSuccess: () => {
      onCreated();
      setName("");
      setPrice("");
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
      className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-4"
    >
      <input
        placeholder={t.namePlaceholder}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
      />
      <input
        placeholder={t.pricePlaceholder}
        type="number"
        min={0}
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        required
        className="w-28 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        disabled={mutation.isPending}
        className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {c.add}
      </button>
      {mutation.isError && <p className="w-full text-sm text-red-600">{t.createFailed}</p>}
    </form>
  );
}

export default function GroupsListPage() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const basePath = useBasePath();
  const isAdmin = useAuthStore((s) => s.user?.role) === Role.SUPER_ADMIN;
  const queryClient = useQueryClient();
  const { data: groups, isLoading } = useQuery({ queryKey: ["groups"], queryFn: getGroups });

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">{c.groups}</h2>
      {isAdmin && (
        <CreateGroupForm onCreated={() => queryClient.invalidateQueries({ queryKey: ["groups"] })} />
      )}
      {isLoading && <p className="text-slate-500">{c.loading}</p>}
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {groups?.map((group) => (
          <li key={group.id}>
            <Link
              to={`${basePath}/groups/${group.id}`}
              className="flex items-center justify-between gap-2 px-4 py-4 active:bg-slate-50"
            >
              <span className="font-medium text-slate-800">{group.name}</span>
              <span className="text-sm text-slate-500">
                {group.monthlyPrice} {t.perMonth}
              </span>
            </Link>
          </li>
        ))}
        {groups?.length === 0 && <li className="px-4 py-4 text-slate-500">{t.noGroups}</li>}
      </ul>
      {isAdmin && <p className="text-xs text-slate-400">{t.adminHint}</p>}
    </div>
  );
}
