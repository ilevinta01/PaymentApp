import BigButton from "../../components/BigButton";
import { useBranding } from "../../hooks/useBranding";
import { useT } from "../../i18n";

const ru = {
  logoAlt: "Логотип",
  payment: "Оплата",
  paymentHint: "принять оплату от ученика",
  groups: "Группы",
  students: "Ученики",
  studentsHint: "поиск и добавление",
  reports: "Отчёты",
  staff: "Сотрудники",
  individualLessons: "Индивидуальные занятия",
  schedule: "Расписание",
  settings: "Настройки",
};
const ro: typeof ru = {
  logoAlt: "Siglă",
  payment: "Plată",
  paymentHint: "înregistrați plata de la elev",
  groups: "Grupe",
  students: "Elevi",
  studentsHint: "căutare și adăugare",
  reports: "Rapoarte",
  staff: "Angajați",
  individualLessons: "Lecții individuale",
  schedule: "Orar",
  settings: "Setări",
};

export default function HomePage() {
  const t = useT({ ru, ro });
  const settings = useBranding();

  return (
    <div className="space-y-4">
      {settings?.logoUrl && (
        <div className="flex justify-center rounded-2xl bg-white p-4 shadow-sm">
          <img src={settings.logoUrl} alt={t.logoAlt} className="max-h-20 object-contain" />
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <BigButton to="/admin/payment" label={t.payment} hint={t.paymentHint} />
        </div>
        <BigButton to="/admin/groups" label={t.groups} />
        <BigButton to="/admin/search" label={t.students} hint={t.studentsHint} />
        <BigButton to="/admin/reports" label={t.reports} />
        <BigButton to="/admin/staff" label={t.staff} />
        {settings?.isIndividualLessonsEnabled && (
          <BigButton to="/admin/individual-lessons" label={t.individualLessons} />
        )}
        {settings?.isScheduleEnabled && <BigButton to="/admin/schedule" label={t.schedule} />}
        <div className="col-span-2">
          <BigButton to="/admin/settings" label={t.settings} />
        </div>
      </div>
    </div>
  );
}
