import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PaymentMethod, Role, StudentStatus } from "@oplata/shared";
import { anonymizeStudent, depositBalance, getStudent, updateStudent, updateStudentStatus } from "../../api/students";
import { createPayment } from "../../api/payments";
import { getIndividualLessonsForStudent } from "../../api/individualLessons";
import { getTenantSettings, requestParentConsent } from "../../api/tenantSettings";
import { useAuthStore } from "../../store/auth.store";
import TelegramChatPicker from "../../components/TelegramChatPicker";
import { localeOf, useLang, useT } from "../../i18n";

const ru = {
  statuses: {
    [StudentStatus.ACTIVE]: "Активен",
    [StudentStatus.SICK]: "Болезнь",
    [StudentStatus.VACATION]: "Отпуск",
    [StudentStatus.PAUSE]: "Перерыв",
  } as Record<StudentStatus, string>,
  confirmAnonymize: (name: string | undefined) =>
    `Обезличить ученика «${name}»?\n\n` +
    "Будут безвозвратно стёрты: ФИО, дата рождения, телефоны, данные родителя, Telegram и согласие.\n" +
    "Платежи и суммы останутся для отчётности, но без имени.\n\n" +
    "Отменить это действие невозможно.",
  loading: "Загрузка…",
  perMonth: "/ мес",
  paidCurrentMonth: "Оплачено за текущий месяц",
  unpaidCurrentMonth: "Не оплачено за текущий месяц",
  anonymizedNote: (date: string) =>
    `Данные ученика обезличены ${date}. Персональная информация удалена, платежи сохранены без имени.`,
  recordPayment: "Зафиксировать оплату",
  amountPlaceholder: "Сумма",
  fixedAmount: (amount: string | number | undefined) => `Фиксированная сумма: ${amount}`,
  saving: "Сохраняем…",
  cash: "Наличные",
  card: "Карта",
  fromBalance: "С баланса",
  paymentError: "Не удалось записать оплату.",
  balanceTitle: (balance: string | number) => `Баланс (аванс): ${balance}`,
  depositPlaceholder: "Сумма пополнения",
  depositing: "Пополняем…",
  deposit: "Пополнить",
  depositError: "Не удалось пополнить баланс.",
  depositSuccess: "Баланс пополнен.",
  contacts: "Контактные данные",
  cancel: "Отмена",
  edit: "Изменить",
  dateOfBirth: "Дата рождения",
  studentPhone: "Телефон ученика",
  parentFullName: "ФИО родителя",
  parentPhone: "Телефон родителя",
  parentTelegramShort: "Telegram родителя",
  connected: "подключён",
  consentLabel: "Согласие на обработку данных",
  consentAccepted: "получено — уведомления включены",
  consentRevoked: "отозвано — уведомления не отправляются",
  consentPending: "не подтверждено — уведомления не отправляются",
  sending: "Отправляем…",
  sendConsent: "Отправить родителю запрос согласия",
  consentSent: "Запрос отправлен в Telegram.",
  botNotConfigured: "Бот не настроен.",
  consentError: "Не удалось отправить. Родитель должен сначала написать боту /start.",
  parentTelegramReceipts: "Telegram родителя (для чеков)",
  save: "Сохранить",
  individualLessons: "Индивидуальные занятия",
  share: (amount: string | number) => `Доля: ${amount}`,
  paid: "Оплачено",
  unpaid: "Не оплачено",
  noLessonsYet: "Занятий пока не было",
  dataProtection: "Защита персональных данных",
  dataProtectionText:
    "По просьбе родителя или по истечении срока хранения можно стереть персональные данные ученика. Платежи останутся в отчётах без имени. Действие необратимо.",
  anonymizing: "Обезличиваем…",
  anonymize: "Анонимизировать ученика",
  anonymizeError: "Не удалось обезличить ученика.",
};
const ro: typeof ru = {
  statuses: {
    [StudentStatus.ACTIVE]: "Activ",
    [StudentStatus.SICK]: "Boală",
    [StudentStatus.VACATION]: "Concediu",
    [StudentStatus.PAUSE]: "Pauză",
  } as Record<StudentStatus, string>,
  confirmAnonymize: (name: string | undefined) =>
    `Anonimizați elevul „${name}”?\n\n` +
    "Vor fi șterse definitiv: numele complet, data nașterii, telefoanele, datele părintelui, Telegram și acordul.\n" +
    "Plățile și sumele vor rămâne pentru raportare, dar fără nume.\n\n" +
    "Această acțiune nu poate fi anulată.",
  loading: "Se încarcă…",
  perMonth: "/ lună",
  paidCurrentMonth: "Plătit pentru luna curentă",
  unpaidCurrentMonth: "Neplătit pentru luna curentă",
  anonymizedNote: (date: string) =>
    `Datele elevului au fost anonimizate la ${date}. Informațiile personale au fost șterse, plățile au fost păstrate fără nume.`,
  recordPayment: "Înregistrează plata",
  amountPlaceholder: "Sumă",
  fixedAmount: (amount: string | number | undefined) => `Sumă fixă: ${amount}`,
  saving: "Se salvează…",
  cash: "Numerar",
  card: "Card",
  fromBalance: "Din sold",
  paymentError: "Nu s-a putut înregistra plata.",
  balanceTitle: (balance: string | number) => `Sold (avans): ${balance}`,
  depositPlaceholder: "Suma de alimentare",
  depositing: "Se alimentează…",
  deposit: "Alimentează",
  depositError: "Nu s-a putut alimenta soldul.",
  depositSuccess: "Soldul a fost alimentat.",
  contacts: "Date de contact",
  cancel: "Anulează",
  edit: "Modifică",
  dateOfBirth: "Data nașterii",
  studentPhone: "Telefonul elevului",
  parentFullName: "Numele complet al părintelui",
  parentPhone: "Telefonul părintelui",
  parentTelegramShort: "Telegram părinte",
  connected: "conectat",
  consentLabel: "Acord pentru prelucrarea datelor",
  consentAccepted: "primit — notificările sunt activate",
  consentRevoked: "retras — notificările nu se trimit",
  consentPending: "neconfirmat — notificările nu se trimit",
  sending: "Se trimite…",
  sendConsent: "Trimite părintelui cererea de acord",
  consentSent: "Cererea a fost trimisă în Telegram.",
  botNotConfigured: "Botul nu este configurat.",
  consentError: "Nu s-a putut trimite. Părintele trebuie mai întâi să scrie botului /start.",
  parentTelegramReceipts: "Telegram părinte (pentru chitanțe)",
  save: "Salvează",
  individualLessons: "Lecții individuale",
  share: (amount: string | number) => `Cotă: ${amount}`,
  paid: "Plătit",
  unpaid: "Neplătit",
  noLessonsYet: "Încă nu au fost lecții",
  dataProtection: "Protecția datelor personale",
  dataProtectionText:
    "La cererea părintelui sau la expirarea termenului de păstrare, datele personale ale elevului pot fi șterse. Plățile vor rămâne în rapoarte fără nume. Acțiunea este ireversibilă.",
  anonymizing: "Se anonimizează…",
  anonymize: "Anonimizează elevul",
  anonymizeError: "Nu s-a putut anonimiza elevul.",
};

function formatDate(value: string | null | undefined, locale: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(locale);
}

export default function StudentDetailPage() {
  const t = useT({ ru, ro });
  const locale = localeOf(useLang());
  const { studentId } = useParams<{ studentId: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const isAdmin = useAuthStore((s) => s.user?.role) === Role.SUPER_ADMIN;

  const { data: student, isLoading } = useQuery({
    queryKey: ["student", studentId],
    queryFn: () => getStudent(studentId!),
    enabled: !!studentId,
  });
  const { data: settings } = useQuery({ queryKey: ["tenant-settings"], queryFn: getTenantSettings });
  const { data: individualLessons } = useQuery({
    queryKey: ["individual-lessons-for-student", studentId],
    queryFn: () => getIndividualLessonsForStudent(studentId!),
    enabled: !!studentId && !!settings?.isIndividualLessonsEnabled,
  });

  const invalidateStudent = () => {
    queryClient.invalidateQueries({ queryKey: ["student", studentId] });
    queryClient.invalidateQueries({ queryKey: ["students"] });
  };

  // Оплата
  const [amount, setAmount] = useState("");
  const paymentMutation = useMutation({
    mutationFn: (payload: { paymentMethod: PaymentMethod } | { fromBalance: true }) =>
      createPayment({
        studentId: studentId!,
        amount: isAdmin ? Number(amount) : undefined,
        ...payload,
      }),
    onSuccess: () => {
      invalidateStudent();
      setAmount("");
    },
  });

  // Баланс (аванс) — только Супер-Админ пополняет (сумма произвольная, доверять её ввод
  // преподавателю нельзя, как и произвольную сумму обычного платежа).
  const [depositAmount, setDepositAmount] = useState("");
  const [depositMethod, setDepositMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const depositMutation = useMutation({
    mutationFn: () => depositBalance(studentId!, { amount: Number(depositAmount), paymentMethod: depositMethod }),
    onSuccess: () => {
      invalidateStudent();
      setDepositAmount("");
    },
  });

  // Запрос согласия на обработку данных: бот пишет родителю политику и кнопку «Согласен».
  const consentMutation = useMutation({
    mutationFn: () => requestParentConsent(student!.parentTelegramChatId!),
    onSuccess: invalidateStudent,
  });

  // Обезличивание: необратимо стирает персональные данные, платежи остаются.
  const anonymizeMutation = useMutation({
    mutationFn: () => anonymizeStudent(studentId!),
    onSuccess: () => {
      queryClient.invalidateQueries();
      navigate(-1);
    },
  });
  const confirmAnonymize = () => {
    const ok = window.confirm(t.confirmAnonymize(student?.fullName));
    if (ok) anonymizeMutation.mutate();
  };

  // Статус приостановки (только Супер-Админ)
  const statusMutation = useMutation({
    mutationFn: (status: StudentStatus) => updateStudentStatus(studentId!, { status }),
    onSuccess: invalidateStudent,
  });

  // Контактные данные
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    parentFullName: "",
    parentPhone: "",
    parentTelegramChatId: "",
    phone: "",
    dateOfBirth: "",
  });

  useEffect(() => {
    if (student) {
      setForm({
        parentFullName: student.parentFullName ?? "",
        parentPhone: student.parentPhone ?? "",
        parentTelegramChatId: student.parentTelegramChatId ?? "",
        phone: student.phone ?? "",
        dateOfBirth: student.dateOfBirth ? student.dateOfBirth.slice(0, 10) : "",
      });
    }
  }, [student]);

  const updateMutation = useMutation({
    mutationFn: () =>
      updateStudent(studentId!, {
        parentFullName: form.parentFullName,
        parentPhone: form.parentPhone,
        parentTelegramChatId: form.parentTelegramChatId,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth || undefined,
      }),
    onSuccess: () => {
      invalidateStudent();
      setEditing(false);
    },
  });

  if (isLoading || !student) return <p className="text-slate-500">{t.loading}</p>;

  const enteredAmount = isAdmin ? Number(amount) : Number(student.group?.monthlyPrice ?? 0);
  const canPayFromBalance = enteredAmount > 0 && Number(student.balance) >= enteredAmount;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">{student.fullName}</h2>
        <p className="text-sm text-slate-500">
          {student.group?.name} · {student.group?.monthlyPrice} {t.perMonth}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              student.isPaidCurrentMonth ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
            }`}
          >
            {student.isPaidCurrentMonth ? t.paidCurrentMonth : t.unpaidCurrentMonth}
          </span>
          {isAdmin && !student.anonymizedAt ? (
            <select
              value={student.status}
              onChange={(e) => statusMutation.mutate(e.target.value as StudentStatus)}
              className="rounded-full border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {Object.values(StudentStatus).map((status) => (
                <option key={status} value={status}>
                  {t.statuses[status]}
                </option>
              ))}
            </select>
          ) : (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {t.statuses[student.status]}
            </span>
          )}
        </div>
      </div>

      {student.anonymizedAt && (
        <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
          {t.anonymizedNote(formatDate(student.anonymizedAt, locale))}
        </p>
      )}

      {!student.isPaidCurrentMonth && !student.anonymizedAt && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{t.recordPayment}</h3>
          {isAdmin ? (
            <input
              type="number"
              min={0.01}
              step="0.01"
              placeholder={t.amountPlaceholder}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          ) : (
            <p className="text-sm text-slate-500">{t.fixedAmount(student.group?.monthlyPrice)}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => paymentMutation.mutate({ paymentMethod: PaymentMethod.CASH })}
              disabled={paymentMutation.isPending || (isAdmin && !amount)}
              className="flex-1 rounded-lg bg-[var(--brand-primary)] py-2.5 font-medium text-white disabled:opacity-60"
            >
              {paymentMutation.isPending ? t.saving : t.cash}
            </button>
            {settings?.isCardEnabled && (
              <button
                onClick={() => paymentMutation.mutate({ paymentMethod: PaymentMethod.CARD })}
                disabled={paymentMutation.isPending || (isAdmin && !amount)}
                className="flex-1 rounded-lg bg-[var(--brand-primary)] py-2.5 font-medium text-white disabled:opacity-60"
              >
                {paymentMutation.isPending ? t.saving : t.card}
              </button>
            )}
            {canPayFromBalance && (
              <button
                onClick={() => paymentMutation.mutate({ fromBalance: true })}
                disabled={paymentMutation.isPending}
                className="flex-1 rounded-lg border border-[var(--brand-primary)] py-2.5 font-medium text-[var(--brand-primary)] disabled:opacity-60"
              >
                {t.fromBalance}
              </button>
            )}
          </div>
          {paymentMutation.isError && <p className="text-sm text-red-600">{t.paymentError}</p>}
        </div>
      )}

      {isAdmin && !student.anonymizedAt && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{t.balanceTitle(student.balance)}</h3>
          <div className="flex flex-wrap gap-2">
            <input
              type="number"
              min={0.01}
              step="0.01"
              placeholder={t.depositPlaceholder}
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="min-w-[140px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
            />
            {settings?.isCardEnabled && (
              <select
                value={depositMethod}
                onChange={(e) => setDepositMethod(e.target.value as PaymentMethod)}
                className="rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value={PaymentMethod.CASH}>{t.cash}</option>
                <option value={PaymentMethod.CARD}>{t.card}</option>
              </select>
            )}
            <button
              onClick={() => depositMutation.mutate()}
              disabled={depositMutation.isPending || !depositAmount}
              className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 font-medium text-white disabled:opacity-60"
            >
              {depositMutation.isPending ? t.depositing : t.deposit}
            </button>
          </div>
          {depositMutation.isError && <p className="text-sm text-red-600">{t.depositError}</p>}
          {depositMutation.isSuccess && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{t.depositSuccess}</p>}
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">{t.contacts}</h3>
          {isAdmin && !student.anonymizedAt && (
            <button onClick={() => setEditing((v) => !v)} className="text-sm font-medium text-[var(--brand-primary)]">
              {editing ? t.cancel : t.edit}
            </button>
          )}
        </div>

        {!editing && (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t.dateOfBirth}</dt>
              <dd className="text-right text-slate-800">{formatDate(student.dateOfBirth, locale)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t.studentPhone}</dt>
              <dd className="text-right text-slate-800">{student.phone ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t.parentFullName}</dt>
              <dd className="text-right text-slate-800">{student.parentFullName ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t.parentPhone}</dt>
              <dd className="text-right text-slate-800">{student.parentPhone ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t.parentTelegramShort}</dt>
              <dd className="text-right text-slate-800">
                {student.parentTelegramChatId ? t.connected : "—"}
              </dd>
            </div>
            {student.parentConsentStatus && (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">{t.consentLabel}</dt>
                <dd className="text-right">
                  {student.parentConsentStatus === "ACCEPTED" && (
                    <span className="text-emerald-600">{t.consentAccepted}</span>
                  )}
                  {student.parentConsentStatus !== "ACCEPTED" && (
                    <div className="space-y-1">
                      <p className={student.parentConsentStatus === "REVOKED" ? "text-red-600" : "text-amber-600"}>
                        {student.parentConsentStatus === "REVOKED"
                          ? t.consentRevoked
                          : t.consentPending}
                      </p>
                      {isAdmin && (
                        <button
                          onClick={() => consentMutation.mutate()}
                          disabled={consentMutation.isPending}
                          className="text-xs font-medium text-[var(--brand-primary)] disabled:opacity-60"
                        >
                          {consentMutation.isPending ? t.sending : t.sendConsent}
                        </button>
                      )}
                      {consentMutation.isSuccess && (
                        <p className="text-xs text-emerald-600">
                          {consentMutation.data.sent ? t.consentSent : t.botNotConfigured}
                        </p>
                      )}
                      {consentMutation.isError && (
                        <p className="text-xs text-red-600">
                          {t.consentError}
                        </p>
                      )}
                    </div>
                  )}
                </dd>
              </div>
            )}
          </dl>
        )}

        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMutation.mutate();
            }}
            className="space-y-3"
          >
            <label className="block text-sm">
              <span className="text-slate-600">{t.dateOfBirth}</span>
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-600">{t.studentPhone}</span>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-600">{t.parentFullName}</span>
              <input
                value={form.parentFullName}
                onChange={(e) => setForm({ ...form, parentFullName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-600">{t.parentPhone}</span>
              <input
                value={form.parentPhone}
                onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-600">{t.parentTelegramReceipts}</span>
              <input
                value={form.parentTelegramChatId}
                onChange={(e) => setForm({ ...form, parentTelegramChatId: e.target.value })}
                placeholder="chat_id"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <TelegramChatPicker onSelect={(chatId) => setForm({ ...form, parentTelegramChatId: chatId })} />
            <button
              disabled={updateMutation.isPending}
              className="w-full rounded-lg bg-[var(--brand-primary)] py-2.5 font-medium text-white disabled:opacity-60"
            >
              {updateMutation.isPending ? t.saving : t.save}
            </button>
          </form>
        )}
      </div>

      {settings?.isIndividualLessonsEnabled && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{t.individualLessons}</h3>
          <ul className="divide-y divide-slate-200">
            {individualLessons?.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <div>
                  <p className="text-slate-800">
                    {new Date(p.individualLesson.startAt).toLocaleDateString(locale)} ·{" "}
                    {p.individualLesson.teacherName}
                  </p>
                  <p className="text-slate-500">{t.share(p.shareAmount)}</p>
                </div>
                <span className={p.isPaid ? "text-emerald-600" : "text-red-600"}>
                  {p.isPaid ? t.paid : t.unpaid}
                </span>
              </li>
            ))}
            {individualLessons?.length === 0 && <li className="py-2 text-slate-500">{t.noLessonsYet}</li>}
          </ul>
        </div>
      )}

      {isAdmin && !student.anonymizedAt && (
        <div className="space-y-2 rounded-xl border border-red-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{t.dataProtection}</h3>
          <p className="text-sm text-slate-500">
            {t.dataProtectionText}
          </p>
          <button
            onClick={confirmAnonymize}
            disabled={anonymizeMutation.isPending}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 disabled:opacity-60"
          >
            {anonymizeMutation.isPending ? t.anonymizing : t.anonymize}
          </button>
          {anonymizeMutation.isError && <p className="text-sm text-red-600">{t.anonymizeError}</p>}
        </div>
      )}
    </div>
  );
}
