import { useQuery } from "@tanstack/react-query";
import { getDebtors } from "../../api/debtors";
import { useT } from "../../i18n";
import { common } from "../../i18n/common";

const ru = {
  title: "Должники",
  subtitle:
    "Ученики без оплаты за текущий месяц (кроме тех, у кого активен статус Болезнь/Отпуск/Перерыв), сгруппированные по группам.",
  none: "Должников нет",
  people: "чел.",
};
const ro: typeof ru = {
  title: "Restanțieri",
  subtitle:
    "Elevii fără plată pentru luna curentă (cu excepția celor cu statut activ Boală/Concediu/Pauză), grupați pe grupe.",
  none: "Nu există restanțieri",
  people: "pers.",
};

export default function DebtorsPage() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const { data: groups, isLoading } = useQuery({ queryKey: ["debtors"], queryFn: getDebtors });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{t.title}</h2>
        <p className="text-sm text-slate-500">{t.subtitle}</p>
      </div>
      {isLoading && <p className="text-slate-500">{c.loading}</p>}
      {groups?.length === 0 && <p className="text-slate-500">{t.none}</p>}
      <div className="space-y-4">
        {groups?.map((group) => (
          <div key={group.groupId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between bg-slate-50 px-4 py-2">
              <p className="font-semibold text-slate-800">{group.groupName}</p>
              <span className="text-sm text-slate-500">
                {group.students.length} {t.people}
              </span>
            </div>
            <ul className="divide-y divide-slate-200">
              {group.students.map((student) => (
                <li key={student.id} className="px-4 py-3 text-slate-800">
                  {student.fullName}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
