import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RoomDto } from "@oplata/shared";
import { getTenantSettings, updateTenantSettings } from "../../api/tenantSettings";
import { createRoom, deleteRoom, getRooms, updateRoom } from "../../api/rooms";
import { useT } from "../../i18n";

const ru = {
  deleteRoomConfirm: (name: string) => `Удалить зал «${name}»?`,
  delete: "Удалить",
  workingHours: "Часы работы:",
  save: "Сохранить",
  allowDouble: "Разрешить двойное бронирование",
  roomsTitle: "Залы / классы",
  roomsNote:
    "Часы работы зала используются как границы сетки в расписании. Если у зала выключено «Разрешить двойное бронирование», при пересечении с другим занятием система не даст создать запись — иначе будет показано лишь предупреждение, решение остаётся за пользователем.",
  roomNamePh: "Название зала",
  add: "Добавить",
  noRooms: "Залы ещё не добавлены",
  loading: "Загрузка…",
  cardTitle: "Оплата картой",
  cardOn: "Подключена — родители могут оплачивать безналичным способом.",
  cardOff: "Не подключена. Чтобы включить оплату картой, обратитесь к владельцу платформы.",
  botTitle: "Telegram-бот для чеков",
  botNote: "Токен вашего бота — родители получат автоматический чек с суммой и способом оплаты.",
  tokenPh: "123456:AAAA-ваш-токен-бота",
  tokenSaved: "Токен сохранён.",
  botLangLabel: "Язык сообщений бота",
  botLangNote: "На этом языке родители и сотрудники получают чеки и уведомления в Telegram.",
  botLangRu: "Русский",
  botLangRo: "Румынский",
  botOff: "Не подключена. Чтобы включить отправку чеков в Telegram, обратитесь к владельцу платформы.",
  lessonColorTitle: "Цвет индивидуальных занятий",
  lessonColorNote:
    "Единый цвет для всех индивидуальных занятий в расписании — у каждой группы свой цвет задаётся на странице самой группы.",
  retentionTitle: "Хранение данных учеников",
  retentionNote:
    "Закон о защите персональных данных требует не хранить их дольше необходимого. Если выбрать срок, то ночью система сама обезличит учеников, у которых нет долга и не было оплат и занятий за этот срок: имя, телефоны и данные родителей будут стёрты, а платежи останутся в отчётах без имени. Действие необратимо. Каждое обезличивание записывается в журнал изменений.",
  retentionNone: "Не обезличивать автоматически",
  retentionOption: (y: number) => `Через ${y} ${y === 1 ? "год" : y < 5 ? "года" : "лет"} без активности`,
  saved: "Сохранено.",
  saveFailed: "Не удалось сохранить.",
};
const ro: typeof ru = {
  deleteRoomConfirm: (name: string) => `Ștergeți sala „${name}”?`,
  delete: "Șterge",
  workingHours: "Program de lucru:",
  save: "Salvează",
  allowDouble: "Permite dubla rezervare",
  roomsTitle: "Săli / clase",
  roomsNote:
    "Programul de lucru al sălii se folosește ca limite ale grilei din orar. Dacă pentru sală este dezactivată opțiunea „Permite dubla rezervare”, în caz de suprapunere cu altă lecție sistemul nu va permite crearea înregistrării — altfel va fi afișat doar un avertisment, iar decizia rămâne a utilizatorului.",
  roomNamePh: "Denumirea sălii",
  add: "Adaugă",
  noRooms: "Încă nu au fost adăugate săli",
  loading: "Se încarcă…",
  cardTitle: "Plata cu cardul",
  cardOn: "Conectată — părinții pot plăti fără numerar.",
  cardOff: "Neconectată. Pentru a activa plata cu cardul, adresați-vă proprietarului platformei.",
  botTitle: "Bot Telegram pentru chitanțe",
  botNote: "Tokenul botului dumneavoastră — părinții vor primi automat o chitanță cu suma și modalitatea de plată.",
  tokenPh: "123456:AAAA-tokenul-botului-dvs.",
  tokenSaved: "Tokenul a fost salvat.",
  botLangLabel: "Limba mesajelor botului",
  botLangNote: "În această limbă părinții și angajații primesc chitanțele și notificările în Telegram.",
  botLangRu: "Rusă",
  botLangRo: "Română",
  botOff: "Neconectat. Pentru a activa trimiterea chitanțelor în Telegram, adresați-vă proprietarului platformei.",
  lessonColorTitle: "Culoarea lecțiilor individuale",
  lessonColorNote:
    "O culoare unică pentru toate lecțiile individuale din orar — fiecare grupă își setează propria culoare pe pagina grupei.",
  retentionTitle: "Păstrarea datelor elevilor",
  retentionNote:
    "Legea privind protecția datelor cu caracter personal cere ca acestea să nu fie păstrate mai mult decât este necesar. Dacă alegeți o perioadă, în timpul nopții sistemul va anonimiza automat elevii care nu au datorii și nu au avut plăți sau lecții în această perioadă: numele, telefoanele și datele părinților vor fi șterse, iar plățile vor rămâne în rapoarte fără nume. Acțiunea este ireversibilă. Fiecare anonimizare este înregistrată în jurnalul de modificări.",
  retentionNone: "Nu anonimiza automat",
  retentionOption: (y: number) => `După ${y} ${y === 1 ? "an" : "ani"} de inactivitate`,
  saved: "Salvat.",
  saveFailed: "Nu s-a putut salva.",
};

function RoomRow({ room, onChanged }: { room: RoomDto; onChanged: () => void }) {
  const t = useT({ ru, ro });
  const [start, setStart] = useState(room.workingHoursStart);
  const [end, setEnd] = useState(room.workingHoursEnd);

  const hoursMutation = useMutation({
    mutationFn: () => updateRoom(room.id, { workingHoursStart: start, workingHoursEnd: end }),
    onSuccess: onChanged,
  });

  const toggleMutation = useMutation({
    mutationFn: (allowDoubleBooking: boolean) => updateRoom(room.id, { allowDoubleBooking }),
    onSuccess: onChanged,
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteRoom(room.id),
    onSuccess: onChanged,
  });

  const hoursChanged = start !== room.workingHoursStart || end !== room.workingHoursEnd;

  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-slate-800">{room.name}</span>
        <button
          onClick={() => {
            if (confirm(t.deleteRoomConfirm(room.name))) deleteMutation.mutate();
          }}
          className="text-sm font-medium text-red-600"
        >
          {t.delete}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <span>{t.workingHours}</span>
        <input
          type="time"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="rounded-lg border border-slate-300 px-2 py-1"
        />
        <span className="text-slate-400">–</span>
        <input
          type="time"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="rounded-lg border border-slate-300 px-2 py-1"
        />
        {hoursChanged && (
          <button
            onClick={() => hoursMutation.mutate()}
            disabled={hoursMutation.isPending}
            className="rounded-lg bg-[var(--brand-primary)] px-3 py-1 text-xs font-medium text-white disabled:opacity-60"
          >
            {t.save}
          </button>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={room.allowDoubleBooking}
          onChange={(e) => toggleMutation.mutate(e.target.checked)}
          className="h-4 w-4"
        />
        {t.allowDouble}
      </label>
    </li>
  );
}

function RoomsSection() {
  const t = useT({ ru, ro });
  const queryClient = useQueryClient();
  const { data: rooms } = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const [name, setName] = useState("");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("21:00");

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["rooms"] });

  const createMutation = useMutation({
    mutationFn: () => createRoom({ name, workingHoursStart: start, workingHoursEnd: end }),
    onSuccess: () => {
      setName("");
      invalidate();
    },
  });

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold text-slate-900">{t.roomsTitle}</h2>
      <p className="text-sm text-slate-500">
        {t.roomsNote}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) createMutation.mutate();
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          placeholder={t.roomNamePh}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
        />
        <input
          type="time"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="rounded-lg border border-slate-300 px-2 py-2"
        />
        <input
          type="time"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="rounded-lg border border-slate-300 px-2 py-2"
        />
        <button
          disabled={createMutation.isPending || !name.trim()}
          className="rounded-lg bg-[var(--brand-primary)] text-white px-4 py-2 font-medium disabled:opacity-60"
        >
          {t.add}
        </button>
      </form>
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {rooms?.map((room) => (
          <RoomRow key={room.id} room={room} onChanged={invalidate} />
        ))}
        {rooms?.length === 0 && <li className="px-4 py-4 text-slate-500">{t.noRooms}</li>}
      </ul>
    </div>
  );
}

export default function SettingsPage() {
  const t = useT({ ru, ro });
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["tenant-settings"], queryFn: getTenantSettings });
  const [token, setToken] = useState("");
  const [lessonColor, setLessonColor] = useState("#f59e0b");

  useEffect(() => {
    setToken(data?.telegramBotToken ?? "");
  }, [data?.telegramBotToken]);

  useEffect(() => {
    if (data?.individualLessonColor) setLessonColor(data.individualLessonColor);
  }, [data?.individualLessonColor]);

  const tokenMutation = useMutation({
    mutationFn: () => updateTenantSettings({ telegramBotToken: token }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tenant-settings"] }),
  });

  const botLangMutation = useMutation({
    mutationFn: (lang: "ru" | "ro") => updateTenantSettings({ botLanguage: lang }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tenant-settings"] }),
  });

  const lessonColorMutation = useMutation({
    mutationFn: () => updateTenantSettings({ individualLessonColor: lessonColor }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tenant-settings"] }),
  });

  const [retention, setRetention] = useState("");
  useEffect(() => {
    setRetention(data?.retentionYears ? String(data.retentionYears) : "");
  }, [data?.retentionYears]);

  const retentionMutation = useMutation({
    mutationFn: () => updateTenantSettings({ retentionYears: retention ? Number(retention) : null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tenant-settings"] }),
  });

  if (isLoading) return <p className="text-slate-500">{t.loading}</p>;

  return (
    <div className="max-w-md space-y-6">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">{t.cardTitle}</h2>
        {data?.isCardEnabled ? (
          <p className="rounded-lg bg-white border border-slate-200 p-4 text-slate-700">
            {t.cardOn}
          </p>
        ) : (
          <p className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-500">
            {t.cardOff}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">{t.botTitle}</h2>
        {data?.isTelegramEnabled ? (
          <>
            <p className="text-sm text-slate-500">
              {t.botNote}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                tokenMutation.mutate();
              }}
              className="flex gap-2 bg-white border border-slate-200 rounded-lg p-4"
            >
              <input
                placeholder={t.tokenPh}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
              />
              <button
                disabled={tokenMutation.isPending}
                className="rounded-lg bg-[var(--brand-primary)] text-white px-4 py-2 font-medium disabled:opacity-60"
              >
                {t.save}
              </button>
            </form>
            {tokenMutation.isSuccess && <p className="text-sm text-emerald-600">{t.tokenSaved}</p>}
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <label className="block text-sm font-medium text-slate-700">{t.botLangLabel}</label>
              <select
                value={data?.botLanguage ?? "ru"}
                onChange={(e) => botLangMutation.mutate(e.target.value as "ru" | "ro")}
                disabled={botLangMutation.isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="ru">{t.botLangRu}</option>
                <option value="ro">{t.botLangRo}</option>
              </select>
              <p className="text-xs text-slate-500">{t.botLangNote}</p>
              {botLangMutation.isSuccess && <p className="text-sm text-emerald-600">{t.saved}</p>}
            </div>
          </>
        ) : (
          <p className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-500">
            {t.botOff}
          </p>
        )}
      </div>

      {data?.isIndividualLessonsEnabled && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">{t.lessonColorTitle}</h2>
          <p className="text-sm text-slate-500">
            {t.lessonColorNote}
          </p>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={lessonColor}
              onChange={(e) => setLessonColor(e.target.value)}
              className="h-9 w-14 cursor-pointer rounded border-0 bg-transparent p-0"
            />
            <button
              onClick={() => lessonColorMutation.mutate()}
              disabled={lessonColorMutation.isPending || lessonColor === data?.individualLessonColor}
              className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {t.save}
            </button>
          </div>
        </div>
      )}

      {data?.isScheduleEnabled && <RoomsSection />}

      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">{t.retentionTitle}</h2>
        <p className="text-sm text-slate-500">
          {t.retentionNote}
        </p>
        <div className="flex gap-2 rounded-lg border border-slate-200 bg-white p-4">
          <select
            value={retention}
            onChange={(e) => setRetention(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">{t.retentionNone}</option>
            {[1, 2, 3, 5, 7].map((y) => (
              <option key={y} value={y}>
                {t.retentionOption(y)}
              </option>
            ))}
          </select>
          <button
            onClick={() => retentionMutation.mutate()}
            disabled={retentionMutation.isPending || retention === (data?.retentionYears ? String(data.retentionYears) : "")}
            className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 font-medium text-white disabled:opacity-60"
          >
            {t.save}
          </button>
        </div>
        {retentionMutation.isSuccess && <p className="text-sm text-emerald-600">{t.saved}</p>}
        {retentionMutation.isError && <p className="text-sm text-red-600">{t.saveFailed}</p>}
      </div>
    </div>
  );
}
