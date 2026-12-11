# 生徒画面UI刷新 Implementation Plan

**Goal:** 生徒向け画面を Google カレンダー風の操作性＋学校カラーに刷新する。

**Architecture:** CSS変数でテーマ化（ライト/ダーク）。下部タブバー（今日/時間割/カレンダー/授業計画）。時限の時刻・今日の予定の純粋ロジックは `src/lib` に置きテストする。詳細表示はネイティブ `<dialog>` のシート。

**Tech Stack:** Next.js 16 (App Router), React 19, Vitest, 素のCSS。

**Spec:** `docs/superpowers/specs/2026-12-11-ui-redesign-design.md`

## Global Constraints
- 青 `#276db6` = 主色、赤 `#dc000c` = 学校名・今日の日付のみ。エラー/削除は `#b42318`。
- 種別色: 行事=青 / 試験=オレンジ / 休み=緑 / 就職=紫 / その他=灰。
- 時限: 1限 9:15–10:45、2限 11:00–12:30、3限 13:20–14:50、4限 15:05–16:00。
- 360px で崩れない、タップ領域 44px 以上、ダークモード、reduced-motion 対応、画像なし。

## Review Focus
- 土日・時間外（授業前/後/昼休み）の「今日」画面 → 現在の時限なし、案内表示（`currentPeriod` のテスト）
- 予定0件 → 空表示
- 4限より後の時限（5限など）→ 時刻未定として時刻を出さない（`periodTime` が null）
- 期間予定が日をまたぐ → 日ごとに含まれる（`eventsOn` のテスト）

### Task 1: 時限・今日の予定ロジック
- Create `src/lib/periods.ts`: `PERIOD_TIMES`, `periodTime(p): {start,end}|null`, `currentPeriod(hhmm): number|null`（休み時間は null）。
- Create `src/lib/upcoming.ts`: `eventsOn(events, date)`, `groupUpcoming(events, today, days): {date, events}[]`。
- Tests: `periods.test.ts`, `upcoming.test.ts`。

### Task 2: テーマ・シェル
- `globals.css` に変数・ダーク・種別色、`ClassTabs` を下部タブバーへ、layout をワードマークヘッダーへ。

### Task 3: 今日画面 `/c/[classId]`
- `page.tsx` 新規、`TodayLessons` を時刻付きに、ClassPicker のリダイレクト先を `/c/<id>` に。

### Task 4: 時間割（時刻列＋セルのシート） / Task 5: 月カレンダー（種別色＋日シート） / Task 6: 一覧・授業計画の見た目 / Task 7: スタッフ画面の色合わせ
### Task 8: 検証 — vitest, tsc, build, Playwright(360/390/768, ライト/ダーク)
