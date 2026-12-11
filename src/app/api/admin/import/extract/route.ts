import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth";
import { ExtractError, extractImport } from "@/lib/import/extract";
import { fileToBlocks, MAX_UPLOAD_BYTES, UnsupportedFileError } from "@/lib/import/files";
import { isEmptyImport } from "@/lib/import/schema";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!(await getAdminContext())) return fail("管理者のみ実行できます。", 403);

  const form = await req.formData().catch(() => null);
  const files = (form?.getAll("files") ?? []).filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return fail("ファイルを選んでください。", 400);
  if (files.length > 5) return fail("一度に取り込めるのは5ファイルまでです。", 400);
  if (files.reduce((n, f) => n + f.size, 0) > MAX_UPLOAD_BYTES)
    return fail("ファイルが大きすぎます（合計4MBまで）。写真は小さくするか、分けて取り込んでください。", 413);

  try {
    const blocks = (
      await Promise.all(files.map(async (f) => fileToBlocks(f.name, Buffer.from(await f.arrayBuffer()))))
    ).flat();
    const result = await extractImport(blocks);
    if (isEmptyImport(result))
      return fail(result.notes || "資料から時間割・予定・シラバスを見つけられませんでした。", 422);
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    if (e instanceof UnsupportedFileError || e instanceof ExtractError) return fail(e.message, 422);
    return fail("読み取りに失敗しました。もう一度試してください。", 500);
  }
}
