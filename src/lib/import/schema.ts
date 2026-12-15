import { EVENT_KINDS } from "../eventInput";
import type { Term } from "../types";

export interface ImportSlot {
  weekday: number; // 1=月 ... 5=金
  period: number;
  subject: string;
  teacher: string;
  room: string;
  belongings: string;
}
export interface ImportTimetable {
  classLabel: string; // 資料に書かれた学科・学年・組（例: ITスペシャリスト科 3年A組）
  term: Term | null;
  slots: ImportSlot[];
}
export interface ImportEvent {
  title: string;
  startDate: string;
  endDate: string;
  kind: string;
  memo: string;
}
export interface ImportSyllabus {
  subject: string;
  term: Term | null;
  teacher: string;
  classLabel: string;
  credits: number | null;
  sessionsPerWeek: number | null;
  format: string;
  overview: string;
  grading: Record<string, number>;
  textbook: string;
  subMaterials: string;
  plan: { n: number; topic: string; detail: string }[];
}
export interface ImportResult {
  timetables: ImportTimetable[];
  events: ImportEvent[];
  syllabi: ImportSyllabus[];
  notes: string;
}

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const int = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && String(v ?? "").trim() !== "" ? Math.round(n) : null;
};
const term = (v: unknown): Term | null => (v === "first" || v === "second" ? v : null);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** AI の出力を、画面とDBで安全に扱える形に整える。不正な行は捨てる。 */
export function normalizeImport(raw: unknown): ImportResult {
  const r = obj(raw);

  const timetables = arr(r.timetables).map((t): ImportTimetable => {
    const o = obj(t);
    const seen = new Set<string>();
    const slots: ImportSlot[] = [];
    for (const s of arr(o.slots)) {
      const x = obj(s);
      const weekday = int(x.weekday);
      const period = int(x.period);
      const subject = str(x.subject);
      if (!subject || weekday === null || period === null) continue;
      if (weekday < 1 || weekday > 5 || period < 1) continue;
      const key = `${weekday}-${period}`;
      if (seen.has(key)) continue; // 同じコマは最初の1件だけ
      seen.add(key);
      slots.push({ weekday, period, subject, teacher: str(x.teacher), room: str(x.room), belongings: str(x.belongings) });
    }
    return { classLabel: str(o.classLabel), term: term(o.term), slots };
  }).filter((t) => t.slots.length > 0);

  const events = arr(r.events).flatMap((e): ImportEvent[] => {
    const x = obj(e);
    const title = str(x.title);
    const startDate = str(x.startDate);
    let endDate = str(x.endDate) || startDate;
    if (!title || !isDate(startDate) || !isDate(endDate)) return [];
    if (endDate < startDate) endDate = startDate;
    const kind = (EVENT_KINDS as readonly string[]).includes(str(x.kind)) ? str(x.kind) : "その他";
    return [{ title, startDate, endDate, kind, memo: str(x.memo) }];
  });

  const syllabi = arr(r.syllabi).flatMap((s): ImportSyllabus[] => {
    const x = obj(s);
    const subject = str(x.subject);
    if (!subject) return [];
    const grading: Record<string, number> = {};
    for (const [k, v] of Object.entries(obj(x.grading))) {
      const n = int(v);
      if (k.trim() && n !== null) grading[k.trim()] = n;
    }
    const plan = arr(x.plan).flatMap((p, i) => {
      const y = obj(p);
      const topic = str(y.topic);
      const detail = str(y.detail);
      if (!topic && !detail) return [];
      return [{ n: int(y.n) ?? i + 1, topic, detail }];
    });
    return [{
      subject, term: term(x.term), teacher: str(x.teacher), classLabel: str(x.classLabel),
      credits: int(x.credits), sessionsPerWeek: int(x.sessionsPerWeek), format: str(x.format),
      overview: str(x.overview), grading, textbook: str(x.textbook), subMaterials: str(x.subMaterials), plan,
    }];
  });

  return { timetables, events, syllabi, notes: str(r.notes) };
}

export const isEmptyImport = (r: ImportResult) =>
  r.timetables.length === 0 && r.events.length === 0 && r.syllabi.length === 0;
