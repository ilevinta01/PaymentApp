import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getReportSummary } from "../../api/reports";
import { getTenantSettings } from "../../api/tenantSettings";
import { getLastMonths } from "../../utils/months";
import { useT, useLang } from "../../i18n";
import { common } from "../../i18n/common";

const ru = {
  title: "Отчёты",
  linkPayments: "Оплаты (список и редактирование)",
  linkPaymentsReport: "Отчёт по оплатам (по группам)",
  linkDebtors: "Должники",
  linkIndividualDebtors: "Должники по индивидуальным",
  linkChangeLog: "Реестр изменений",
  linkTeacherEarnings: "По преподавателям",
  linkCashCollections: "Касса (инкассация)",
  statCollected: "Собрано за месяц",
  statCash: "Наличными",
  statCard: "Картой",
  statPayments: "Платежей",
  statStudents: "Учеников всего",
  statDebtors: "Должников",
};
const ro: typeof ru = {
  title: "Rapoarte",
  linkPayments: "Plăți (listă și modificare)",
  linkPaymentsReport: "Raport privind plățile (pe grupe)",
  linkDebtors: "Restanțieri",
  linkIndividualDebtors: "Restanțieri la lecțiile individuale",
  linkChangeLog: "Jurnal de modificări",
  linkTeacherEarnings: "Pe profesori",
  linkCashCollections: "Casă (predare numerar)",
  statCollected: "Încasat pe lună",
  statCash: "În numerar",
  statCard: "Cu cardul",
  statPayments: "Plăți",
  statStudents: "Total elevi",
  statDebtors: "Restanțieri",
};

const LINKS: {
  to: string;
  labelKey: keyof typeof ru;
  feature?:
    | "isPaymentsReportEnabled"
    | "isDebtorsReportEnabled"
    | "isIndividualDebtorsReportEnabled"
    | "isChangeLogEnabled"
    | "isTeacherEarningsEnabled"
    | "isCashCollectionEnabled";
}[] = [
  { to: "/admin/reports/payments", labelKey: "linkPayments" },
  {
    to: "/admin/reports/payments-report",
    labelKey: "linkPaymentsReport",
    feature: "isPaymentsReportEnabled" as const,
  },
  { to: "/admin/reports/debtors", labelKey: "linkDebtors", feature: "isDebtorsReportEnabled" as const },
  {
    to: "/admin/reports/individual-debtors",
    labelKey: "linkIndividualDebtors",
    feature: "isIndividualDebtorsReportEnabled" as const,
  },
  { to: "/admin/reports/change-log", labelKey: "linkChangeLog", feature: "isChangeLogEnabled" as const },
  {
    to: "/admin/reports/teacher-earnings",
    labelKey: "linkTeacherEarnings",
    feature: "isTeacherEarningsEnabled" as const,
  },
  {
    to: "/admin/reports/cash-collections",
    labelKey: "linkCashCollections",
    feature: "isCashCollectionEnabled" as const,
  },
];

export default function ReportsPage() {
  const t = useT({ ru, ro });
  const c = useT(common);
  const lang = useLang();
  const months = getLastMonths(6, lang);
  const [periodMonth, setPeriodMonth] = useState(months[0].value);
  const { data, isLoading } = useQuery({
    queryKey: ["reports-summary", periodMonth],
    queryFn: () => getReportSummary(periodMonth),
  });
  const { data: settings } = useQuery({ queryKey: ["tenant-settings"], queryFn: getTenantSettings });

  const links = LINKS.filter((link) => !link.feature || settings?.[link.feature]);

  const stats = data
    ? [
        { label: t.statCollected, value: data.totalCollected },
        { label: t.statCash, value: data.cashTotal },
        { label: t.statCard, value: data.cardTotal },
        { label: t.statPayments, value: data.paymentsCount },
        { label: t.statStudents, value: data.studentsCount },
        { label: t.statDebtors, value: data.debtorsCount },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">{t.title}</h2>
        <select
          value={periodMonth}
          onChange={(e) => setPeriodMonth(e.target.value)}
          className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
        >
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="text-slate-500">{c.loading}</p>}
      {data && (
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-semibold text-slate-900">{stat.value}</p>
              <p className="text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="block px-4 py-4 text-slate-800 active:bg-slate-50">
              {t[link.labelKey] as string}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
