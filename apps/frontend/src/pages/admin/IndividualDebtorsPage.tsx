import { useQuery } from "@tanstack/react-query";
import { getIndividualDebtors } from "../../api/reports";
import { useT, useLang, localeOf } from "../../i18n";
import { common } from "../../i18n/common";

const ru = {
  title: "Должники по индивидуальным занятиям",
  subtitle: "Неоплаченные индивидуальные занятия, сгруппированные по преподавателям.",
  none: "Должников нет",
  owe: "Должны:",
};
const ro: typeof ru = {
  title: "Restanțieri la lecțiile individuale",
  subtitle: "Lecții individuale neplătite, grupate pe profesori.",
  none: "Nu există restanțieri",
  owe: "Datorează:",
};

export default function IndividualDebtorsPage() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const lang = useLang();
  const { data: teachers, isLoading } = useQuery({
    queryKey: ["individual-debtors"],
    queryFn: getIndividualDebtors,
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{t.title}</h2>
        <p className="text-sm text-slate-500">{t.subtitle}</p>
      </div>
      {isLoading && <p className="text-slate-500">{c.loading}</p>}
      {teachers?.length === 0 && <p className="text-slate-500">{t.none}</p>}
      <div className="space-y-4">
        {teachers?.map((teacher) => (
          <div key={teacher.teacherId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between bg-slate-50 px-4 py-2">
              <p className="font-semibold text-slate-800">{teacher.teacherName}</p>
              <span className="text-sm font-medium text-red-600">
                {t.owe} {teacher.totalOwed}
              </span>
            </div>
            <ul className="divide-y divide-slate-200">
              {teacher.debtors.map((d) => (
                <li key={d.participantId} className="flex items-center justify-between gap-2 px-4 py-3 text-sm">
                  <div>
                    <p className="text-slate-800">{d.studentName}</p>
                    <p className="text-slate-500">
                      {new Date(d.lessonStartAt).toLocaleString(localeOf(lang))}
                      {d.subject ? ` · ${d.subject}` : ""}
                    </p>
                  </div>
                  <span className="font-medium text-slate-700">{d.shareAmount}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
