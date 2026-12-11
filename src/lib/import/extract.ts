import Anthropic from "@anthropic-ai/sdk";
import { normalizeImport, type ImportResult } from "./schema";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

export class ExtractError extends Error {}

const TOOL: Anthropic.Tool = {
  name: "submit_import",
  description: "資料から読み取った時間割・年間行事・シラバスを提出する。該当しない種類は空の配列にする。",
  input_schema: {
    type: "object",
    properties: {
      timetables: {
        type: "array",
        description: "時間割表。クラスごと・学期ごとに1件。",
        items: {
          type: "object",
          properties: {
            classLabel: { type: "string", description: "資料に書かれた学科・学年・組の表記。例: ITスペシャリスト科 3年A組" },
            term: { type: "string", enum: ["first", "second"], description: "前期=first、後期=second。不明なら省略" },
            slots: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  weekday: { type: "integer", description: "1=月 2=火 3=水 4=木 5=金" },
                  period: { type: "integer", description: "時限の番号（1,2,3…）。H.R.・昼休みの行は含めない" },
                  subject: { type: "string" },
                  teacher: { type: "string", description: "先生名。「先生」は付けず名字のみでもよい。なければ空" },
                  room: { type: "string", description: "教室。なければ空" },
                },
                required: ["weekday", "period", "subject"],
              },
            },
          },
          required: ["slots"],
        },
      },
      events: {
        type: "array",
        description: "年間スケジュールの予定・行事・試験・休み。日付は YYYY-MM-DD。年が書かれていなければ年度から補う。",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            startDate: { type: "string", description: "YYYY-MM-DD" },
            endDate: { type: "string", description: "YYYY-MM-DD。1日だけなら開始日と同じ" },
            kind: { type: "string", enum: ["行事", "試験", "休み", "就職", "その他"] },
            memo: { type: "string" },
          },
          required: ["title", "startDate", "kind"],
        },
      },
      syllabi: {
        type: "array",
        description: "シラバス（授業計画）。科目ごとに1件。",
        items: {
          type: "object",
          properties: {
            subject: { type: "string", description: "授業科目" },
            term: { type: "string", enum: ["first", "second"] },
            teacher: { type: "string" },
            classLabel: { type: "string", description: "資料に書かれたクラス表記。例: 3A3B" },
            credits: { type: "integer", description: "単位数" },
            sessionsPerWeek: { type: "integer", description: "履修コマ数（週あたり）" },
            format: { type: "string", description: "授業形態。講義・演習など" },
            overview: { type: "string", description: "授業概要" },
            grading: { type: "object", description: "評価割合。例: {\"試験\":80,\"課題\":0,\"他\":20}", additionalProperties: { type: "number" } },
            textbook: { type: "string" },
            subMaterials: { type: "string", description: "副教材および参考文献" },
            plan: {
              type: "array",
              description: "講義計画。第1回から順に。",
              items: {
                type: "object",
                properties: {
                  n: { type: "integer" },
                  topic: { type: "string", description: "講義計画の欄" },
                  detail: { type: "string", description: "実施細目の欄" },
                },
                required: ["topic"],
              },
            },
          },
          required: ["subject"],
        },
      },
      notes: { type: "string", description: "読み取れなかった部分や不確かな点があれば、日本語で短く書く" },
    },
    required: ["timetables", "events", "syllabi"],
  },
};

const SYSTEM = `あなたは専門学校の資料から、時間割・年間スケジュール・シラバスを読み取る担当です。
渡されたファイル（表、写真、PDF、文書）の内容を読み、submit_import ツールで1回だけ提出してください。

守ること:
- 書かれていないことを推測で補わない。読み取れない・自信がない項目は空にして、notes に書く。
- 時間割は、曜日（月〜金）と時限（1,2,3…）ごとに科目・先生・教室を対応づける。1つのコマに科目名、教室、先生名が縦に並んでいる表が多い。H.R.・昼休み・自主学習の行は時間割に含めない。
- 灰色などで注記された科目（放送大学など）は、科目名をそのまま入れ、memo の代わりに科目名の後ろに括弧で添えてよい。
- 年間スケジュールは、日付を YYYY-MM-DD にそろえる。年が書かれていない場合は、資料の年度（例: 2026年度）から判断する。4月〜12月はその年、1月〜3月は翌年。
- シラバスは、授業科目、担当教員、クラス、期別、履修コマ数、授業形態、単位数、授業概要、評価割合、教科書、副教材、講義計画（第n回の内容と実施細目）を読み取る。日付が空欄の回は、内容だけを入れる。
- 1つのファイルに複数の種類が含まれていてもよい。該当しない種類は空の配列にする。
- 期別の「前期」は first、「後期」は second。`;

/** ファイルの内容を AI に読ませて、時間割・予定・シラバスを取り出す。 */
export async function extractImport(content: Anthropic.ContentBlockParam[]): Promise<ImportResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new ExtractError("AI の設定（ANTHROPIC_API_KEY）がまだ登録されていません。Vercel の環境変数に追加してください。");
  }
  const client = new Anthropic();
  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    system: SYSTEM,
    tools: [TOOL],
    tool_choice: { type: "auto" },
    messages: [{
      role: "user",
      content: [...content, { type: "text", text: "上のファイルから読み取れる内容を、submit_import で提出してください。" }],
    }],
  });

  let message: Anthropic.Message;
  try {
    message = await stream.finalMessage();
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new ExtractError("AI の API キーが正しくありません。");
    if (e instanceof Anthropic.RateLimitError) throw new ExtractError("AI の利用が混み合っています。少し待ってからもう一度試してください。");
    if (e instanceof Anthropic.BadRequestError) throw new ExtractError("このファイルは AI が読めませんでした。ページ数や大きさを減らして試してください。");
    throw new ExtractError("読み取りに失敗しました。もう一度試してください。");
  }

  if (message.stop_reason === "refusal") throw new ExtractError("このファイルは読み取れませんでした。");
  const use = message.content.find((b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === TOOL.name);
  if (!use) throw new ExtractError("資料から時間割・予定・シラバスを見つけられませんでした。");
  return normalizeImport(use.input);
}
