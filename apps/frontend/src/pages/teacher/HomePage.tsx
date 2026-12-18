import BigButton from "../../components/BigButton";
import { useBranding } from "../../hooks/useBranding";
import { useT } from "../../i18n";

const ru = {
  logoAlt: "Логотип",
  payment: "Оплата",
  paymentHint: "принять оплату от ученика",
  groups: "Группы",
  searchStudent: "Поиск ученика",
  individualLessons: "Индивидуальные занятия",
  schedule: "Расписание",
};
const ro: typeof ru = {
  logoAlt: "Siglă",
  payment: "Plată",
  paymentHint: "înregistrați plata de la elev",
  groups: "Grupe",
  searchStudent: "Căutare elev",
  individualLessons: "Lecții individuale",
  schedule: "Orar",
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
          <BigButton to="/teacher/payment" label={t.payment} hint={t.paymentHint} />
        </div>
        <BigButton to="/teacher/groups" label={t.groups} />
        <BigButton to="/teacher/search" label={t.searchStudent} />
        {settings?.isIndividualLessonsEnabled && (
          <BigButton to="/teacher/individual-lessons" label={t.individualLessons} />
        )}
        {settings?.isScheduleEnabled && <BigButton to="/teacher/schedule" label={t.schedule} />}
      </div>
    </div>
  );
}
