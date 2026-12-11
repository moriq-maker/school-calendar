import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { decodeText, fileToBlocks, UnsupportedFileError } from "./files";

describe("fileToBlocks", () => {
  it("CSV は文字としてそのまま渡す", async () => {
    const blocks = await fileToBlocks("a.csv", Buffer.from("月,火\n数学,英語", "utf-8"));
    expect(blocks.some((b) => b.type === "text" && b.text.includes("数学,英語"))).toBe(true);
  });
  it("Shift_JIS の CSV も読める", () => {
    const sjis = new Uint8Array([0x8c, 0x8e, 0x2c, 0x89, 0xce]); // 月,火
    expect(decodeText(Buffer.from(sjis))).toBe("月,火");
  });
  it("画像・PDF は AI にそのまま渡す", async () => {
    const img = await fileToBlocks("p.JPG", Buffer.from([1, 2, 3]));
    expect(img.some((b) => b.type === "image")).toBe(true);
    const pdf = await fileToBlocks("p.pdf", Buffer.from([1, 2, 3]));
    expect(pdf.some((b) => b.type === "document")).toBe(true);
  });
  it("Excel は各シートを表の文字にする", async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("後期");
    ws.addRow(["", "月", "火"]);
    ws.addRow([1, "数学", "英語"]);
    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const blocks = await fileToBlocks("t.xlsx", buf);
    const text = blocks.map((b) => (b.type === "text" ? b.text : "")).join("\n");
    expect(text).toContain("シート: 後期");
    expect(text).toContain("1\t数学\t英語");
  });
  it("古い形式や未対応の形式は分かりやすいエラー", async () => {
    await expect(fileToBlocks("a.xls", Buffer.from([]))).rejects.toBeInstanceOf(UnsupportedFileError);
    await expect(fileToBlocks("a.zip", Buffer.from([]))).rejects.toBeInstanceOf(UnsupportedFileError);
  });
});
