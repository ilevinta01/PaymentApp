import { getLang, localeOf, type Lang } from "../i18n";

// Последние N календарных месяцев (включая текущий) для выбора периода в отчётах —
// отчёты в системе доступны за последние 6 месяцев.
export function getLastMonths(count = 6, lang: Lang = getLang()): { value: string; label: string }[] {
  const months: { value: string; label: string }[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString(localeOf(lang), { month: "long", year: "numeric" });
    months.push({ value, label });
  }

  return months;
}
