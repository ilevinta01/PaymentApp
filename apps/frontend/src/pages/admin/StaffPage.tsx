import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GroupDto, Role, UserDto } from "@oplata/shared";
import { createStaff, getStaff, sendStaffAccessLink, setStaffActive, updateStaff } from "../../api/users";
import { getGroups } from "../../api/groups";
import { getTenantSettings } from "../../api/tenantSettings";
import TelegramChatPicker from "../../components/TelegramChatPicker";
import { useT } from "../../i18n";

const ru = {
  noGroups: "Групп пока нет",
  pendingEmail: "Ожидает подтверждения email — вход пока невозможен",
  locked: "Заблокирован после 3 неверных паролей — нужно восстановление",
  resendInvite: "Отправить приглашение ещё раз",
  sendNewPasswordLink: "Отправить ссылку для нового пароля",
  mailSent: "Письмо отправлено.",
  mailNotSent: "Письмо не отправилось. Проверьте почтовые настройки сервера.",
  roleAdmin: "Супер-Админ",
  roleTeacher: "Преподаватель",
  deactivate: "Деактивировать",
  activate: "Активировать",
  groupsList: (names: string) => `Группы: ${names}`,
  noGroupsAssigned: "Группы не назначены",
  edit: "Изменить",
  save: "Сохранить",
  cancel: "Отмена",
  rateLabel: "Ставка за индивидуальное (в час):",
  telegramLinked: "Telegram привязан",
  findChat: "Найти чат",
  emptyHint:
    "Пока никто не писал боту. Попросите сотрудника найти бота и отправить ему /start, затем нажмите ещё раз.",
  adminTelegram: "Telegram для уведомлений об отменённых занятиях (когда отменяет преподаватель):",
  linked: "привязан",
  title: "Сотрудники",
  fullNamePh: "ФИО",
  emailPh: "Email",
  phonePh: "Телефон",
  groupAccess: "Допуск к группам",
  saving: "Сохраняем…",
  addStaff: "Добавить сотрудника",
  passwordNote:
    "Пароль сотрудник задаёт сам: ему придёт письмо со ссылкой, по которой он подтверждает email и придумывает пароль.",
  addedInviteSent: (email: string) => `Сотрудник добавлен. Приглашение отправлено на ${email}.`,
  addedInviteFailed:
    "Сотрудник добавлен, но письмо не отправилось (проверьте почтовые настройки сервера). Отправьте приглашение ещё раз из списка ниже.",
  addError: "Не удалось добавить сотрудника.",
  noStaff: "Сотрудников пока нет",
};
const ro: typeof ru = {
  noGroups: "Încă nu există grupe",
  pendingEmail: "Așteaptă confirmarea adresei de email — autentificarea nu este încă posibilă",
  locked: "Blocat după 3 parole greșite — este necesară recuperarea",
  resendInvite: "Trimite invitația din nou",
  sendNewPasswordLink: "Trimite linkul pentru o parolă nouă",
  mailSent: "E-mailul a fost trimis.",
  mailNotSent: "E-mailul nu a fost trimis. Verificați setările de poștă ale serverului.",
  roleAdmin: "Super-administrator",
  roleTeacher: "Profesor",
  deactivate: "Dezactivează",
  activate: "Activează",
  groupsList: (names: string) => `Grupe: ${names}`,
  noGroupsAssigned: "Nicio grupă atribuită",
  edit: "Modifică",
  save: "Salvează",
  cancel: "Anulează",
  rateLabel: "Tarif pentru lecția individuală (pe oră):",
  telegramLinked: "Telegram conectat",
  findChat: "Găsește chatul",
  emptyHint:
    "Încă nimeni nu a scris botului. Rugați angajatul să găsească botul și să îi trimită /start, apoi apăsați din nou.",
  adminTelegram: "Telegram pentru notificări despre lecțiile anulate (când anulează profesorul):",
  linked: "conectat",
  title: "Angajați",
  fullNamePh: "Nume și prenume",
  emailPh: "Email",
  phonePh: "Telefon",
  groupAccess: "Acces la grupe",
  saving: "Se salvează…",
  addStaff: "Adaugă angajat",
  passwordNote:
    "Parola o setează angajatul însuși: va primi un e-mail cu un link prin care își confirmă adresa de email și își creează parola.",
  addedInviteSent: (email: string) => `Angajatul a fost adăugat. Invitația a fost trimisă la ${email}.`,
  addedInviteFailed:
    "Angajatul a fost adăugat, dar e-mailul nu a fost trimis (verificați setările de poștă ale serverului). Trimiteți invitația din nou din lista de mai jos.",
  addError: "Nu s-a putut adăuga angajatul.",
  noStaff: "Încă nu există angajați",
};

function GroupCheckboxes({
  groups,
  selected,
  onChange,
}: {
  groups: GroupDto[];
  selected: string[];
  onChange: (groupIds: string[]) => void;
}) {
  const t = useT({ ru, ro });
  const toggle = (groupId: string) => {
    onChange(selected.includes(groupId) ? selected.filter((id) => id !== groupId) : [...selected, groupId]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {groups.map((group) => (
        <label
          key={group.id}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
            selected.includes(group.id)
              ? "border-[var(--brand-primary)] bg-[var(--brand-primary-light)] text-[var(--brand-primary-dark)]"
              : "border-slate-300 text-slate-600"
          }`}
        >
          <input
            type="checkbox"
            checked={selected.includes(group.id)}
            onChange={() => toggle(group.id)}
            className="h-3.5 w-3.5"
          />
          {group.name}
        </label>
      ))}
      {groups.length === 0 && <p className="text-sm text-slate-500">{t.noGroups}</p>}
    </div>
  );
}

function StaffRow({
  member,
  groups,
  showIndividualLessonRate,
  onChanged,
}: {
  member: UserDto;
  groups: GroupDto[];
  showIndividualLessonRate: boolean;
  onChanged: () => void;
}) {
  const t = useT({ ru, ro });
  const [editingGroups, setEditingGroups] = useState(false);
  const [groupIds, setGroupIds] = useState<string[]>(member.groupIds ?? []);
  const [rate, setRate] = useState(member.individualLessonRate ?? "");

  const groupsMutation = useMutation({
    mutationFn: () => updateStaff(member.id, { groupIds }),
    onSuccess: () => {
      setEditingGroups(false);
      onChanged();
    },
  });

  const activeMutation = useMutation({
    mutationFn: () => setStaffActive(member.id, !member.isActive),
    onSuccess: onChanged,
  });

  const rateMutation = useMutation({
    mutationFn: () => updateStaff(member.id, { individualLessonRate: Number(rate) }),
    onSuccess: onChanged,
  });

  const telegramMutation = useMutation({
    mutationFn: (telegramChatId: string) => updateStaff(member.id, { telegramChatId }),
    onSuccess: onChanged,
  });

  const accessLinkMutation = useMutation({
    mutationFn: () => sendStaffAccessLink(member.id),
    onSuccess: onChanged,
  });
  const needsLink = !member.emailVerified || member.isLocked;

  const assignedNames = groups.filter((g) => (member.groupIds ?? []).includes(g.id)).map((g) => g.name);

  return (
    <li className="space-y-2 px-4 py-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-slate-800">{member.fullName}</p>
          <p className="text-sm text-slate-500">{member.email}</p>
          {member.phone && <p className="text-sm text-slate-500">{member.phone}</p>}
          {member.emailVerified === false && (
            <p className="text-xs text-amber-600">{t.pendingEmail}</p>
          )}
          {member.isLocked && (
            <p className="text-xs text-red-600">{t.locked}</p>
          )}
          {needsLink && member.isActive && (
            <div>
              <button
                onClick={() => accessLinkMutation.mutate()}
                disabled={accessLinkMutation.isPending}
                className="text-xs font-medium text-[var(--brand-primary)] disabled:opacity-60"
              >
                {member.emailVerified === false ? t.resendInvite : t.sendNewPasswordLink}
              </button>
              {accessLinkMutation.isSuccess && (
                <p className={`text-xs ${accessLinkMutation.data.sent ? "text-emerald-600" : "text-red-600"}`}>
                  {accessLinkMutation.data.sent ? t.mailSent : t.mailNotSent}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-sm text-slate-500">
            {member.role === Role.SUPER_ADMIN ? t.roleAdmin : t.roleTeacher}
          </span>
          <button
            onClick={() => activeMutation.mutate()}
            className={`text-xs font-medium ${member.isActive ? "text-red-600" : "text-emerald-600"}`}
          >
            {member.isActive ? t.deactivate : t.activate}
          </button>
        </div>
      </div>

      {member.role === Role.TEACHER && (
        <div className="space-y-2">
          {!editingGroups ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-slate-600">
                {assignedNames.length > 0 ? t.groupsList(assignedNames.join(", ")) : t.noGroupsAssigned}
              </p>
              <button
                onClick={() => setEditingGroups(true)}
                className="text-sm font-medium text-[var(--brand-primary)]"
              >
                {t.edit}
              </button>
            </div>
          ) : (
            <div className="space-y-2 rounded-lg bg-slate-50 p-3">
              <GroupCheckboxes groups={groups} selected={groupIds} onChange={setGroupIds} />
              <div className="flex gap-2">
                <button
                  onClick={() => groupsMutation.mutate()}
                  disabled={groupsMutation.isPending}
                  className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {t.save}
                </button>
                <button
                  onClick={() => {
                    setGroupIds(member.groupIds ?? []);
                    setEditingGroups(false);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}

          {showIndividualLessonRate && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-3">
              <label className="text-sm text-slate-600">{t.rateLabel}</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-sm"
              />
              <button
                onClick={() => rateMutation.mutate()}
                disabled={rateMutation.isPending}
                className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
              >
                {t.save}
              </button>
              {member.telegramChatId ? (
                <span className="text-sm text-emerald-600">{t.telegramLinked}</span>
              ) : (
                <TelegramChatPicker
                  onSelect={(chatId) => telegramMutation.mutate(chatId)}
                  label={t.findChat}
                  emptyHint={t.emptyHint}
                />
              )}
            </div>
          )}
        </div>
      )}

      {member.role === Role.SUPER_ADMIN && showIndividualLessonRate && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-3">
          <span className="text-sm text-slate-600">
            {t.adminTelegram}
          </span>
          {member.telegramChatId ? (
            <span className="text-sm text-emerald-600">{t.linked}</span>
          ) : (
            <TelegramChatPicker
              onSelect={(chatId) => telegramMutation.mutate(chatId)}
              label={t.findChat}
              emptyHint={t.emptyHint}
            />
          )}
        </div>
      )}
    </li>
  );
}

export default function StaffPage() {
  const t = useT({ ru, ro });
  const queryClient = useQueryClient();
  const { data: staff } = useQuery({ queryKey: ["staff"], queryFn: getStaff });
  const { data: groups } = useQuery({ queryKey: ["groups"], queryFn: getGroups });
  const { data: settings } = useQuery({ queryKey: ["tenant-settings"], queryFn: getTenantSettings });

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<Role>(Role.TEACHER);
  const [groupIds, setGroupIds] = useState<string[]>([]);

  const invalidateStaff = () => queryClient.invalidateQueries({ queryKey: ["staff"] });

  const mutation = useMutation({
    mutationFn: () =>
      createStaff({ email, fullName, phone: phone || undefined, role, groupIds }),
    onSuccess: () => {
      invalidateStaff();
      setEmail("");
      setFullName("");
      setPhone("");
      setRole(Role.TEACHER);
      setGroupIds([]);
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">{t.title}</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="flex flex-wrap gap-2">
          <input
            placeholder={t.fullNamePh}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
          />
          <input
            placeholder={t.emailPh}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="min-w-[180px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            placeholder={t.phonePh}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value={Role.TEACHER}>{t.roleTeacher}</option>
            <option value={Role.SUPER_ADMIN}>{t.roleAdmin}</option>
          </select>
        </div>
        {role === Role.TEACHER && (
          <div className="space-y-1">
            <p className="text-sm text-slate-600">{t.groupAccess}</p>
            <GroupCheckboxes groups={groups ?? []} selected={groupIds} onChange={setGroupIds} />
          </div>
        )}
        <button
          disabled={mutation.isPending}
          className="w-full rounded-lg bg-[var(--brand-primary)] py-2.5 font-medium text-white disabled:opacity-60 sm:w-auto sm:px-4"
        >
          {mutation.isPending ? t.saving : t.addStaff}
        </button>
        <p className="text-xs text-slate-500">
          {t.passwordNote}
        </p>
        {mutation.isSuccess && mutation.data.inviteSent && (
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            {t.addedInviteSent(mutation.data.email)}
          </p>
        )}
        {mutation.isSuccess && !mutation.data.inviteSent && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
            {t.addedInviteFailed}
          </p>
        )}
        {mutation.isError && <p className="text-sm text-red-600">{t.addError}</p>}
      </form>

      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {staff?.map((member) => (
          <StaffRow
            key={member.id}
            member={member}
            groups={groups ?? []}
            showIndividualLessonRate={!!settings?.isIndividualLessonsEnabled}
            onChanged={invalidateStaff}
          />
        ))}
        {staff?.length === 0 && <li className="px-4 py-4 text-slate-500">{t.noStaff}</li>}
      </ul>
    </div>
  );
}
