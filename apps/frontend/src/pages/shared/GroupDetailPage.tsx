import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Role, StudentStatus } from "@oplata/shared";
import { deleteGroup, getGroups, setGroupTeachers, updateGroup } from "../../api/groups";
import { deleteStudent, getStudents, updateStudent } from "../../api/students";
import { getStaff } from "../../api/users";
import { getTenantSettings } from "../../api/tenantSettings";
import { useBasePath } from "../../hooks/useBasePath";
import { useAuthStore } from "../../store/auth.store";
import GroupScheduleEditor from "../../components/GroupScheduleEditor";
import { useT } from "../../i18n";

const ru = {
  statuses: {
    [StudentStatus.ACTIVE]: "Активен",
    [StudentStatus.SICK]: "Болезнь",
    [StudentStatus.VACATION]: "Отпуск",
    [StudentStatus.PAUSE]: "Перерыв",
  } as Record<StudentStatus, string>,
  chooseTeachers: "Выберите преподавателя (можно несколько)",
  noTeachers: "Преподавателей пока нет",
  done: "Готово",
  paid: "Оплачено",
  unpaid: "Не оплачено",
  move: "Перевести",
  delete: "Удалить",
  confirmDeleteStudent: (name: string) => `Удалить ученика «${name}»? Это действие необратимо.`,
  toWhichGroup: "В какую группу?",
  moveError: "Не удалось перевести ученика.",
  deleteStudentError: "Не удалось удалить ученика.",
  loading: "Загрузка…",
  addStudent: "+ Добавить ученика",
  color: "Цвет",
  save: "Сохранить",
  saveError: "Не удалось сохранить изменения.",
  teachers: "Преподаватели",
  saveTeachers: "Сохранить преподавателей",
  confirmDeleteGroup: (name: string) => `Удалить группу «${name}»?`,
  deleteGroup: "Удалить группу",
  deleteGroupError: "Не удалось удалить группу — возможно, в ней ещё остались ученики.",
  perMonth: "/ мес",
  noStudents: "В группе пока нет учеников",
};
const ro: typeof ru = {
  statuses: {
    [StudentStatus.ACTIVE]: "Activ",
    [StudentStatus.SICK]: "Boală",
    [StudentStatus.VACATION]: "Concediu",
    [StudentStatus.PAUSE]: "Pauză",
  } as Record<StudentStatus, string>,
  chooseTeachers: "Alegeți profesorul (puteți alege mai mulți)",
  noTeachers: "Nu există încă profesori",
  done: "Gata",
  paid: "Plătit",
  unpaid: "Neplătit",
  move: "Transferă",
  delete: "Șterge",
  confirmDeleteStudent: (name: string) => `Ștergeți elevul „${name}”? Această acțiune este ireversibilă.`,
  toWhichGroup: "În ce grupă?",
  moveError: "Nu s-a putut transfera elevul.",
  deleteStudentError: "Nu s-a putut șterge elevul.",
  loading: "Se încarcă…",
  addStudent: "+ Adaugă elev",
  color: "Culoare",
  save: "Salvează",
  saveError: "Nu s-au putut salva modificările.",
  teachers: "Profesori",
  saveTeachers: "Salvează profesorii",
  confirmDeleteGroup: (name: string) => `Ștergeți grupa „${name}”?`,
  deleteGroup: "Șterge grupa",
  deleteGroupError: "Nu s-a putut șterge grupa — poate că mai are elevi.",
  perMonth: "/ lună",
  noStudents: "Grupa nu are încă elevi",
};

function TeachersDropdown({
  teachers,
  selectedIds,
  onChange,
}: {
  teachers: { id: string; fullName: string }[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const tr = useT({ ru, ro });
  const [open, setOpen] = useState(false);
  const selectedNames = teachers.filter((t) => selectedIds.includes(t.id)).map((t) => t.fullName);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 px-3 py-2 text-left text-sm"
      >
        <span className={selectedNames.length ? "text-slate-800" : "text-slate-400"}>
          {selectedNames.length ? selectedNames.join(", ") : tr.chooseTeachers}
        </span>
        <span className="text-slate-400">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
          {teachers.map((t) => (
            <label key={t.id} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm active:bg-slate-50">
              <input
                type="checkbox"
                checked={selectedIds.includes(t.id)}
                onChange={() =>
                  onChange(selectedIds.includes(t.id) ? selectedIds.filter((id) => id !== t.id) : [...selectedIds, t.id])
                }
                className="h-4 w-4"
              />
              {t.fullName}
            </label>
          ))}
          {teachers.length === 0 && <p className="px-2 py-2 text-sm text-slate-400">{tr.noTeachers}</p>}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-1 w-full rounded-lg bg-slate-100 py-1.5 text-sm font-medium text-slate-700"
          >
            {tr.done}
          </button>
        </div>
      )}
    </div>
  );
}

function StudentRow({
  student,
  groups,
  basePath,
  onChanged,
}: {
  student: { id: string; fullName: string; groupId: string; isPaidCurrentMonth?: boolean; status: StudentStatus };
  groups: { id: string; name: string }[];
  basePath: string;
  onChanged: () => void;
}) {
  const t = useT({ ru, ro });
  const [moving, setMoving] = useState(false);
  const [targetGroupId, setTargetGroupId] = useState("");

  const moveMutation = useMutation({
    mutationFn: () => updateStudent(student.id, { groupId: targetGroupId }),
    onSuccess: () => {
      setMoving(false);
      onChanged();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteStudent(student.id),
    onSuccess: onChanged,
  });

  return (
    <li className="px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <Link to={`${basePath}/students/${student.id}`} className="flex-1 font-medium text-slate-800">
          {student.fullName}
        </Link>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            student.isPaidCurrentMonth ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
          }`}
        >
          {student.isPaidCurrentMonth ? t.paid : t.unpaid}
        </span>
        {student.status !== StudentStatus.ACTIVE && (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            {t.statuses[student.status]}
          </span>
        )}
        <button onClick={() => setMoving((v) => !v)} className="text-sm font-medium text-[var(--brand-primary)]">
          {t.move}
        </button>
        <button
          onClick={() => {
            if (confirm(t.confirmDeleteStudent(student.fullName))) deleteMutation.mutate();
          }}
          disabled={deleteMutation.isPending}
          className="text-sm font-medium text-red-600"
        >
          {t.delete}
        </button>
      </div>
      {moving && (
        <div className="mt-2 flex items-center gap-2">
          <select
            value={targetGroupId}
            onChange={(e) => setTargetGroupId(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="">{t.toWhichGroup}</option>
            {groups
              .filter((g) => g.id !== student.groupId)
              .map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
          </select>
          <button
            onClick={() => moveMutation.mutate()}
            disabled={!targetGroupId || moveMutation.isPending}
            className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {t.done}
          </button>
        </div>
      )}
      {moveMutation.isError && <p className="mt-1 text-sm text-red-600">{t.moveError}</p>}
      {deleteMutation.isError && (
        <p className="mt-1 text-sm text-red-600">
          {(deleteMutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            t.deleteStudentError}
        </p>
      )}
    </li>
  );
}

export default function GroupDetailPage() {
  const t = useT({ ru, ro });
  const { groupId } = useParams<{ groupId: string }>();
  const basePath = useBasePath();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAdmin = useAuthStore((s) => s.user?.role) === Role.SUPER_ADMIN;

  const { data: groups } = useQuery({ queryKey: ["groups"], queryFn: getGroups });
  const { data: staff } = useQuery({ queryKey: ["staff"], queryFn: getStaff, enabled: isAdmin });
  const { data: settings } = useQuery({ queryKey: ["tenant-settings"], queryFn: getTenantSettings });
  const { data: students, isLoading } = useQuery({
    queryKey: ["students", { groupId }],
    queryFn: () => getStudents({ groupId }),
    enabled: !!groupId,
  });

  const group = groups?.find((g) => g.id === groupId);
  const teachers = staff?.filter((s) => s.role === Role.TEACHER) ?? [];

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [color, setColor] = useState("#6366f1");
  const [teacherIds, setTeacherIds] = useState<string[]>([]);

  useEffect(() => {
    if (group) {
      setName(group.name);
      setPrice(group.monthlyPrice);
      setColor(group.color);
      setTeacherIds(group.teachers?.map((t) => t.id) ?? []);
    }
  }, [group]);

  const invalidateGroups = () => queryClient.invalidateQueries({ queryKey: ["groups"] });
  const invalidateStudents = () => queryClient.invalidateQueries({ queryKey: ["students", { groupId }] });

  const saveMutation = useMutation({
    mutationFn: () => updateGroup(groupId!, { name, monthlyPrice: Number(price), color }),
    onSuccess: invalidateGroups,
  });

  const teachersMutation = useMutation({
    mutationFn: () => setGroupTeachers(groupId!, teacherIds),
    onSuccess: invalidateGroups,
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteGroup(groupId!),
    onSuccess: () => navigate(`${basePath}/groups`),
  });

  if (!group) return <p className="text-slate-500">{t.loading}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{group.name}</h2>
        {isAdmin && (
          <Link to={`/admin/students/new?groupId=${groupId}`} className="text-sm font-medium text-[var(--brand-primary)]">
            {t.addStudent}
          </Link>
        )}
      </div>

      {isAdmin ? (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-28 rounded-lg border border-slate-300 px-3 py-2"
            />
            {settings?.isScheduleEnabled && (
              <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-2 py-1 text-sm text-slate-600">
                {t.color}
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </label>
            )}
            <button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !name.trim()}
              className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {t.save}
            </button>
          </div>
          {saveMutation.isError && <p className="text-sm text-red-600">{t.saveError}</p>}

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">{t.teachers}</p>
            <TeachersDropdown teachers={teachers} selectedIds={teacherIds} onChange={setTeacherIds} />
            <button
              onClick={() => teachersMutation.mutate()}
              disabled={teachersMutation.isPending}
              className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {t.saveTeachers}
            </button>
          </div>

          {settings?.isScheduleEnabled && <GroupScheduleEditor group={group} onChanged={invalidateGroups} />}

          <div className="border-t border-slate-100 pt-3">
            <button
              onClick={() => {
                if (confirm(t.confirmDeleteGroup(group.name))) deleteMutation.mutate();
              }}
              disabled={deleteMutation.isPending}
              className="text-sm font-medium text-red-600"
            >
              {t.deleteGroup}
            </button>
            {deleteMutation.isError && (
              <p className="mt-1 text-sm text-red-600">
                {t.deleteGroupError}
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">{group.monthlyPrice} {t.perMonth}</p>
      )}

      {isLoading && <p className="text-slate-500">{t.loading}</p>}
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {students?.map((student) =>
          isAdmin ? (
            <StudentRow
              key={student.id}
              student={student}
              groups={groups ?? []}
              basePath={basePath}
              onChanged={invalidateStudents}
            />
          ) : (
            <li key={student.id}>
              <Link
                to={`${basePath}/students/${student.id}`}
                className="flex items-center justify-between gap-2 px-4 py-4 active:bg-slate-50"
              >
                <span className="font-medium text-slate-800">{student.fullName}</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    student.isPaidCurrentMonth ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                  }`}
                >
                  {student.isPaidCurrentMonth ? t.paid : t.unpaid}
                </span>
              </Link>
            </li>
          ),
        )}
        {students?.length === 0 && <li className="px-4 py-4 text-slate-500">{t.noStudents}</li>}
      </ul>
    </div>
  );
}
