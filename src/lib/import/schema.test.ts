import { describe, expect, it } from "vitest";
import { isEmptyImport, normalizeImport } from "./schema";

describe("normalizeImport", () => {
  it("時間割: 不正な行と重複を捨てる", () => {
    const r = normalizeImport({
      timetables: [{ classLabel: "3年A組", term: "second", slots: [
        { weekday: 2, period: 1, subject: "クラウド概論", teacher: "小山", room: "611" },
        { weekday: 2, period: 1, subject: "重複" },
        { weekday: 6, period: 1, subject: "土曜" },
        { weekday: 1, period: 0, subject: "0限" },
        { weekday: 3, period: 2, subject: "" },
      ] }],
    });
    expect(r.timetables[0].slots).toEqual([{ weekday: 2, period: 1, subject: "クラウド概論", teacher: "小山", room: "611", belongings: "" }]);
    expect(r.timetables[0].term).toBe("second");
  });

  it("予定: 日付の形式が不正なら捨て、終了日が前なら開始日にそろえる、未知の種別はその他", () => {
    const r = normalizeImport({
      events: [
        { title: "後期開始", startDate: "2026-10-01", endDate: "2026-09-01", kind: "行事" },
        { title: "不正", startDate: "10/1" },
        { title: "謎", startDate: "2026-11-01", kind: "何か" },
      ],
    });
    expect(r.events).toHaveLength(2);
    expect(r.events[0]).toMatchObject({ endDate: "2026-10-01", kind: "行事" });
    expect(r.events[1]).toMatchObject({ endDate: "2026-11-01", kind: "その他" });
  });

  it("シラバス: 数値を整え、空の授業計画を捨てる", () => {
    const r = normalizeImport({
      syllabi: [{ subject: "クラウド概論", term: "second", credits: "2", grading: { 試験: "80", 課題: 0, 他: 20 },
        plan: [{ n: 1, topic: "オリエンテーション", detail: "" }, { topic: "", detail: "" }, { topic: "概念" }] }],
    });
    const s = r.syllabi[0];
    expect(s.credits).toBe(2);
    expect(s.grading).toEqual({ 試験: 80, 課題: 0, 他: 20 });
    expect(s.plan).toEqual([{ n: 1, topic: "オリエンテーション", detail: "" }, { n: 3, topic: "概念", detail: "" }]);
  });

  it("壊れた入力でも落ちず、空と判定する", () => {
    expect(isEmptyImport(normalizeImport(null))).toBe(true);
    expect(isEmptyImport(normalizeImport({ timetables: "x", events: 3 }))).toBe(true);
  });
});
