import { describe, expect, it } from "vitest";
import { CsvError, decodeText, detectKind, importFromCsvTexts, parseCsv, parseDateCell, parseWeekday, TEMPLATES } from "./csv";

describe("parseCsv", () => {
  it("クォート・改行・空行を扱う", () => {
    expect(parseCsv('a,"b,c","d""e"\r\n\r\nx,"1\n2",y\n')).toEqual([["a", "b,c", 'd"e'], ["x", "1\n2", "y"]]);
  });
});

describe("セルの読み取り", () => {
  it("曜日・日付の表記ゆれ", () => {
    expect(parseWeekday("火曜日")).toBe(2);
    expect(parseWeekday("3")).toBe(3);
    expect(parseWeekday("土")).toBeNull();
    expect(parseDateCell("2026/10/1")).toBe("2026-10-01");
    expect(parseDateCell("2026年10月1日")).toBe("2026-10-01");
    expect(parseDateCell("10/1")).toBe("");
  });
  it("Shift_JIS も読める", () => {
    expect(decodeText(new Uint8Array([0x8c, 0x8e, 0x2c, 0x89, 0xce]))).toBe("月,火");
  });
});

describe("importFromCsvTexts", () => {
  it("見出しで種類を判別する", () => {
    expect(detectKind(["曜日", "時限", "科目"])).toBe("timetable");
    expect(detectKind(["タイトル", "開始日"])).toBe("events");
    expect(detectKind(["科目", "回", "内容"])).toBe("syllabus");
    expect(detectKind(["a", "b"])).toBeNull();
  });

  it("ひな形3種はそのまま読み込める", () => {
    const r = importFromCsvTexts(TEMPLATES.map((t) => ({ name: t.name, text: t.text })));
    expect(r.timetables).toHaveLength(1);
    expect(r.timetables[0]).toMatchObject({ classLabel: "ITスペシャリスト科 3年A組", term: "second" });
    expect(r.timetables[0].slots).toHaveLength(2);
    expect(r.events).toHaveLength(2);
    expect(r.syllabi).toHaveLength(1);
    expect(r.syllabi[0]).toMatchObject({ subject: "クラウド概論", term: "second", credits: 2, grading: { 試験: 80, 課題: 0, 他: 20 } });
    expect(r.syllabi[0].plan).toHaveLength(2);
  });

  it("クラス・学期が違う時間割は分けて返す", () => {
    const csv = "曜日,時限,科目,学期\n月,1,A,前期\n月,1,B,後期\n";
    const r = importFromCsvTexts([{ name: "t.csv", text: csv }]);
    expect(r.timetables.map((t) => t.term).sort()).toEqual(["first", "second"]);
  });

  it("判別できないCSVや空はエラー、一部だけ不正なら読めた分を返してメモに残す", () => {
    expect(() => importFromCsvTexts([{ name: "x.csv", text: "a,b\n1,2\n" }])).toThrow(CsvError);
    const r = importFromCsvTexts([
      { name: "ok.csv", text: "タイトル,開始日\n行事,2026-05-01\n" },
      { name: "bad.csv", text: "a,b\n1,2\n" },
    ]);
    expect(r.events).toHaveLength(1);
    expect(r.notes).toContain("bad.csv");
  });
});
