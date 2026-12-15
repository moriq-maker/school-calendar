import { normalizeImport, type ImportResult } from "./schema";

/** UTF-8 を優先し、文字化けする場合は Shift_JIS として読む（Excel で保存した CSV 対策）。 */
export function decodeText(bytes: ArrayBuffer | Uint8Array): string {
  const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  if (!utf8.includes("�")) return utf8.replace(/^﻿/, "");
  try {
    return new TextDecoder("shift_jis").decode(bytes);
  } catch {
    return utf8;
  }
}

/** ダブルクォート・改行入りのセルに対応した CSV の分解。 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const norm = (s: string) => s.replace(/[\s　]/g, "").replace(/[（(].*?[）)]/g, "");
const WEEKDAYS: Record<string, number> = { 月: 1, 火: 2, 水: 3, 木: 4, 金: 5 };

export function parseWeekday(v: string): number | null {
  const s = v.trim();
  if (/^[1-5]$/.test(s)) return Number(s);
  return WEEKDAYS[s.charAt(0)] ?? null;
}
export function parseTermCell(v: string): "first" | "second" | null {
  if (/前期|first/i.test(v)) return "first";
  if (/後期|second/i.test(v)) return "second";
  return null;
}
/** 2026-10-1 / 2026/10/1 / 2026年10月1日 を YYYY-MM-DD にそろえる。読めなければ空文字。 */
export function parseDateCell(v: string): string {
  const m = /^\s*(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?\s*$/.exec(v);
  if (!m) return "";
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

type Table = { header: string[]; rows: string[][] };
const col = (t: Table, ...names: string[]) => t.header.findIndex((h) => names.includes(h));
const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");

export type CsvKind = "timetable" | "events" | "syllabus";

export function detectKind(header: string[]): CsvKind | null {
  const h = header.map(norm);
  if (h.includes("曜日") && h.includes("時限")) return "timetable";
  if (h.includes("開始日") && h.includes("タイトル")) return "events";
  if (h.includes("科目") && (h.includes("回") || h.includes("内容"))) return "syllabus";
  return null;
}

export class CsvError extends Error {}

/** 複数の CSV（時間割・予定・シラバス）をまとめて取り込み内容にする。形式は見出し行で判別する。 */
export function importFromCsvTexts(files: { name: string; text: string }[]): ImportResult {
  const raw = { timetables: [] as unknown[], events: [] as unknown[], syllabi: [] as unknown[], notes: "" };
  const problems: string[] = [];

  for (const f of files) {
    const rows = parseCsv(f.text);
    if (rows.length < 2) { problems.push(`${f.name}: データの行がありません。`); continue; }
    const table: Table = { header: rows[0].map(norm), rows: rows.slice(1) };
    const kind = detectKind(table.header);
    if (!kind) { problems.push(`${f.name}: 見出し行から種類を判別できません。テンプレートの見出しを使ってください。`); continue; }

    if (kind === "timetable") {
      const iW = col(table, "曜日"), iP = col(table, "時限"), iS = col(table, "科目"), iT = col(table, "先生", "担当", "担当教員");
      const iR = col(table, "教室"), iB = col(table, "持ち物", "持ち物・準備"), iTerm = col(table, "学期", "期別", "期"), iC = col(table, "クラス");
      // クラス・学期の組ごとに時間割を分ける
      const groups = new Map<string, { classLabel: string; term: string | null; slots: unknown[] }>();
      for (const r of table.rows) {
        const term = parseTermCell(get(r, iTerm));
        const classLabel = get(r, iC);
        const key = `${classLabel}|${term}`;
        if (!groups.has(key)) groups.set(key, { classLabel, term, slots: [] });
        groups.get(key)!.slots.push({
          weekday: parseWeekday(get(r, iW)), period: get(r, iP).replace(/\D/g, ""), subject: get(r, iS), teacher: get(r, iT), room: get(r, iR), belongings: get(r, iB),
        });
      }
      raw.timetables.push(...groups.values());
    } else if (kind === "events") {
      const iT = col(table, "タイトル"), iS = col(table, "開始日"), iE = col(table, "終了日"), iK = col(table, "種別"), iM = col(table, "メモ");
      for (const r of table.rows) {
        const start = parseDateCell(get(r, iS));
        raw.events.push({ title: get(r, iT), startDate: start, endDate: parseDateCell(get(r, iE)) || start, kind: get(r, iK), memo: get(r, iM) });
      }
    } else {
      const idx = {
        subject: col(table, "科目"), term: col(table, "学期", "期別", "期"), teacher: col(table, "担当", "担当教員", "先生"),
        classLabel: col(table, "クラス"), credits: col(table, "単位", "単位数"), perWeek: col(table, "週コマ", "履修コマ数"),
        format: col(table, "形式", "授業形態"), overview: col(table, "概要", "授業概要"),
        exam: col(table, "試験"), task: col(table, "課題"), other: col(table, "他"),
        textbook: col(table, "教科書"), sub: col(table, "副教材", "参考文献"),
        n: col(table, "回"), topic: col(table, "内容", "講義計画"), detail: col(table, "細目", "実施細目"),
      };
      const groups = new Map<string, Record<string, unknown> & { plan: unknown[] }>();
      let currentKey: string | null = null; // 科目が空の行は、直前の科目の続き（講義計画の2回目以降）
      for (const r of table.rows) {
        const own = get(r, idx.subject);
        const term = parseTermCell(get(r, idx.term));
        const key: string | null = own ? `${own}|${term}` : currentKey;
        if (!key) continue;
        currentKey = key;
        const subject = own || key.split("|")[0];
        let g = groups.get(key);
        if (!g) {
          g = { subject, term, teacher: "", classLabel: "", credits: "", sessionsPerWeek: "", format: "", overview: "", grading: {}, textbook: "", subMaterials: "", plan: [] };
          groups.set(key, g);
        }
        const fill = (k: string, v: string) => { if (v && !g![k]) g![k] = v; };
        fill("teacher", get(r, idx.teacher)); fill("classLabel", get(r, idx.classLabel)); fill("credits", get(r, idx.credits));
        fill("sessionsPerWeek", get(r, idx.perWeek)); fill("format", get(r, idx.format)); fill("overview", get(r, idx.overview));
        fill("textbook", get(r, idx.textbook)); fill("subMaterials", get(r, idx.sub));
        const grading = g.grading as Record<string, string>;
        for (const [name, i] of [["試験", idx.exam], ["課題", idx.task], ["他", idx.other]] as const) {
          const v = get(r, i).replace("%", "");
          if (v && grading[name] === undefined) grading[name] = v;
        }
        const topic = get(r, idx.topic), detail = get(r, idx.detail);
        if (topic || detail) g.plan.push({ n: get(r, idx.n).replace(/\D/g, ""), topic, detail });
      }
      raw.syllabi.push(...groups.values());
    }
  }

  const result = normalizeImport(raw);
  const total = result.timetables.length + result.events.length + result.syllabi.length;
  if (total === 0) throw new CsvError(problems.join("\n") || "取り込める行がありませんでした。");
  result.notes = problems.join(" ");
  return result;
}

const bom = "﻿";
export const TEMPLATES: { name: string; label: string; text: string }[] = [
  { name: "時間割テンプレート.csv", label: "時間割", text: `${bom}曜日,時限,科目,先生,教室,持ち物,学期,クラス\n月,1,Linux設計,小野,632教室,ノートPC,後期,ITスペシャリスト科 3年A組\n火,1,クラウド概論,小山,611教室,,後期,ITスペシャリスト科 3年A組\n` },
  { name: "年間予定テンプレート.csv", label: "年間予定", text: `${bom}タイトル,開始日,終了日,種別,メモ\n後期開始,2026-10-01,2026-10-01,行事,\n後期末試験,2026-12-14,2026-12-18,試験,教室は掲示板で確認\n` },
  { name: "シラバステンプレート.csv", label: "シラバス", text: `${bom}科目,学期,担当,クラス,単位,週コマ,形式,概要,試験,課題,他,教科書,副教材,回,内容,細目\nクラウド概論,後期,小山 将彦,3A3B,2,1,講義,AWSの技術や仕組みを学ぶ,80,0,20,AWS認定 クラウドプラクティショナー,オリジナル,1,オリエンテーション,学習内容・日程・評価について\n,,,,,,,,,,,,,2,AWSクラウドの概念,オンプレミスとクラウドの違い\n` },
];
