import type Anthropic from "@anthropic-ai/sdk";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel の関数は 4.5MB まで
export const ACCEPT = ".csv,.tsv,.txt,.xlsx,.docx,.pdf,.png,.jpg,.jpeg,.webp,.gif";

type Block = Anthropic.ContentBlockParam;
type ImageType = "image/jpeg" | "image/png" | "image/gif" | "image/webp";

const IMAGE_TYPES: Record<string, ImageType> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif",
};

const ext = (name: string) => name.toLowerCase().split(".").pop() ?? "";

export class UnsupportedFileError extends Error {}

/** 取り込めるファイルを、AI に渡す内容へ変換する。 */
export async function fileToBlocks(name: string, bytes: Buffer): Promise<Block[]> {
  const e = ext(name);
  const label: Block = { type: "text", text: `【ファイル: ${name}】` };

  if (IMAGE_TYPES[e]) {
    return [label, { type: "image", source: { type: "base64", media_type: IMAGE_TYPES[e], data: bytes.toString("base64") } }];
  }
  if (e === "pdf") {
    return [label, { type: "document", source: { type: "base64", media_type: "application/pdf", data: bytes.toString("base64") } }];
  }
  if (e === "csv" || e === "tsv" || e === "txt") {
    return [label, { type: "text", text: decodeText(bytes) }];
  }
  if (e === "xlsx") {
    return [label, { type: "text", text: await xlsxToText(bytes) }];
  }
  if (e === "docx") {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: bytes });
    return [label, { type: "text", text: value }];
  }
  if (e === "xls" || e === "doc") {
    throw new UnsupportedFileError("古い形式（.xls / .doc）は読めません。.xlsx / .docx で保存し直してください。");
  }
  throw new UnsupportedFileError("このファイル形式は取り込めません。CSV、Excel(.xlsx)、Word(.docx)、PDF、画像を選んでください。");
}

/** UTF-8 を優先し、文字化けする場合は Shift_JIS として読む（Excel 由来の CSV 対策）。 */
export function decodeText(bytes: Buffer): string {
  const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  if (!utf8.includes("�")) return utf8.replace(/^﻿/, "");
  try {
    return new TextDecoder("shift_jis").decode(bytes);
  } catch {
    return utf8;
  }
}

async function xlsxToText(bytes: Buffer): Promise<string> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes as unknown as ArrayBuffer);
  const parts: string[] = [];
  wb.eachSheet((sheet) => {
    const lines: string[] = [];
    sheet.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell) => cells.push(cellText(cell.value)));
      lines.push(cells.join("\t"));
    });
    parts.push(`## シート: ${sheet.name}\n${lines.join("\n")}`);
  });
  return parts.join("\n\n");
}

function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    const o = v as { text?: string; result?: unknown; richText?: { text: string }[] };
    if (o.richText) return o.richText.map((r) => r.text).join("");
    if (o.text !== undefined) return String(o.text);
    if (o.result !== undefined) return cellText(o.result);
    return "";
  }
  return String(v).replace(/[\t\r\n]+/g, " ");
}
