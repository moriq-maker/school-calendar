# school-calendar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 担任が年間スケジュールと時間割を入力し、生徒がクラスを選ぶだけでスマホから最新を見られるWebアプリを作る。

**Architecture:** Next.js (App Router, TypeScript) が生徒向けの閲覧画面と先生・管理者向けの編集画面を持つ。データと認証は Supabase（PostgreSQL、Auth、行単位の権限制御）。日付・学期・表の組み立てなどの純粋なロジックは `src/lib/` に分離し、画面と権限の外でテストする。

**Tech Stack:** Next.js, TypeScript, Supabase (`@supabase/ssr`), Vitest, Vercel。

**Spec:** `docs/superpowers/specs/2026-12-09-school-calendar-design.md`

## Global Constraints

- クラス = 学科 × 学年。1学年1クラス。年間スケジュールも時間割もクラス単位。
- ゲームクリエイター科はコースを分けず1クラスとして扱う。
- 生徒はログイン不要で閲覧のみ。スマホ優先のレスポンシブ。
- 時間割は前期・後期の基本の週間パターンのみ（月〜金）。臨時変更の機能は作らない。
- 年度は4月始まり。前期・後期の切替日は年度ごとに設定し、日付がその切替日以降なら後期。
- 「変更あり」バッジは、更新日時が直近7日以内の予定に付ける。
- 担任は自クラスだけ編集可。全校共通行事（`class_id` が null の予定）とアカウント管理は管理者のみ。
- 変更履歴は、誰が・いつ・何を変えたかを残す。
- 通知、生徒ログイン、多言語対応は作らない。
- 実データは後日提供。開発中は `supabase/seed.sql` の仮データを使う。
- ブランチ運用: タスクごとに `dev` から `feature/<名前>` を切り、`dev` へPRする。`main` へは `dev` からのみ。

## Review Focus

- 月をまたぐ予定（3/28〜4/2など）は、両方の月の一覧に出る。
- 終了日が開始日より前の予定は、保存できない。
- 切替日ちょうどの日は後期になる。学期設定が未登録の年度では、前期として扱い、画面が落ちない。
- 同じクラス・学期・曜日・時限のコマが重複して登録できない。
- 端末に記憶したクラスが存在しなくなった（年度切替など）ときは、記憶を捨ててクラス選択に戻る。
- 土日は、時間割の「今日」の強調が出ない。
- データが1件もないクラスは、空の表示（「まだ登録されていません」）になり、エラーにならない。
- クラスが紐づいていない先生は、編集画面で案内が出て、他クラスは編集できない。

---

## File Structure

- `src/lib/types.ts`: 共有の型。
- `src/lib/term.ts`: 年度・学期の判定。
- `src/lib/timetable.ts`: 時間割の表の組み立て。
- `src/lib/events.ts`: 予定の月別グループ化、全校行事との結合、「変更あり」判定。
- `src/lib/supabase/{server,client}.ts`: Supabase クライアント。
- `src/lib/data/*.ts`: 画面から使うデータ取得・更新関数。
- `src/app/(student)/...`: 生徒向けページ。`src/app/(staff)/...`: 先生・管理者向けページ。
- `supabase/migrations/*.sql`、`supabase/seed.sql`、`supabase/tests/*.sql`: DB定義・仮データ・権限テスト。

---

### Task 1: プロジェクトの土台（`feature/scaffold`）

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `.env.example`, `.gitignore`
- Modify: `README.md`（起動・テスト手順を追記）

**Interfaces:**
- Produces: `npm run dev` / `npm run build` / `npm test`（Vitest）。環境変数 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY` を `.env.example` に定義。

- [ ] **Step 1:** `create-next-app` 相当の構成（TypeScript、App Router、`src/` ディレクトリ）を手で作る。Vitest と `@supabase/ssr`、`@supabase/supabase-js` を追加する。
- [ ] **Step 2:** `src/app/page.tsx` に「school-calendar」の見出しだけを出す。スマホ幅の `viewport` を `layout.tsx` に設定し、`lang="ja"` にする。
- [ ] **Step 3:** 確認: `npm run build` が成功し、`npm test` が「テストなしで正常終了」する（`passWithNoTests`）。
- [ ] **Step 4:** コミット `chore: scaffold Next.js app with Vitest`。

### Task 2: 型と学期・年度ロジック（`feature/domain-term`）

**Files:**
- Create: `src/lib/types.ts`, `src/lib/term.ts`, `src/lib/term.test.ts`

**Interfaces:**
- Produces（`types.ts`）: `type Weekday = 1|2|3|4|5`、`type Term = 'first'|'second'`、`interface ClassInfo { id: string; departmentName: string; grade: number; fiscalYear: number }`、`interface TimetableSlot { classId: string; term: Term; weekday: Weekday; period: number; subject: string; teacher?: string; room?: string }`、`interface ScheduleEvent { id: string; classId: string | null; startDate: string; endDate: string; title: string; kind: string; memo?: string; updatedAt: string }`（日付は `YYYY-MM-DD`、`updatedAt` はISO文字列）。
- Produces（`term.ts`）: `fiscalYearOf(date: string): number`（4月始まり。2027-03-31 → 2026、2027-04-01 → 2027）、`termOf(date: string, secondTermStart: string | null): Term`（`null` なら `'first'`、切替日ちょうどは `'second'`）。

- [ ] **Step 1:** `term.test.ts` に失敗するテストを書く: `fiscalYearOf('2027-03-31') === 2026`、`fiscalYearOf('2027-04-01') === 2027`、`termOf('2026-09-30','2026-10-01') === 'first'`、`termOf('2026-10-01','2026-10-01') === 'second'`、`termOf('2026-10-01', null) === 'first'`。
- [ ] **Step 2:** `npx vitest run src/lib/term.test.ts` で失敗を確認する。
- [ ] **Step 3:** 上のシグネチャで `term.ts` を実装する。日付は文字列比較で足りる（ゼロ埋めの `YYYY-MM-DD`）。
- [ ] **Step 4:** テストが通ることを確認し、コミット `feat: add term and fiscal year logic`。

### Task 3: 時間割の表と予定のロジック（`feature/domain-views`）

**Files:**
- Create: `src/lib/timetable.ts`, `src/lib/timetable.test.ts`, `src/lib/events.ts`, `src/lib/events.test.ts`

**Interfaces:**
- Consumes: `types.ts` の型。
- Produces（`timetable.ts`）: `buildTimetableGrid(slots: TimetableSlot[], periods: number): (TimetableSlot | null)[][]`（`grid[period-1][weekday-1]`、行は時限・列は月〜金）、`todayWeekday(date: string): Weekday | null`（土日は `null`）。
- Produces（`events.ts`）: `mergeEvents(classEvents: ScheduleEvent[], schoolEvents: ScheduleEvent[]): ScheduleEvent[]`（開始日の昇順、同日はタイトル順）、`groupEventsByMonth(events: ScheduleEvent[], fiscalYear: number): { month: string; events: ScheduleEvent[] }[]`（`month` は `YYYY-MM`、4月から翌年3月まで12件を必ず返す）、`isRecentlyChanged(updatedAt: string, now: Date, days?: number): boolean`（`days` の既定は7、ちょうど7日前は `true`）、`validateEventRange(startDate: string, endDate: string): boolean`（終了日 ≥ 開始日）。

- [ ] **Step 1:** `timetable.test.ts`: コマが `grid[1][2]`（2限・水曜）に入ること、空きが `null` であること、`todayWeekday('2026-12-12') === null`（土曜）、`todayWeekday('2026-12-14') === 1`（月曜）。
- [ ] **Step 2:** `events.test.ts`: 3/28〜4/2 の予定が `2026-03` と `2026-04` の両方に出る（年度2025のとき）、12か月が空でも返る、`isRecentlyChanged` の境界（7日前ちょうど `true`、8日前 `false`）、`validateEventRange('2026-04-02','2026-04-01') === false`。
- [ ] **Step 3:** 失敗を確認し、上のシグネチャで実装する。
- [ ] **Step 4:** テストが通ることを確認し、コミット `feat: add timetable grid and event logic`。

### Task 4: データベースの定義と権限（`feature/db-schema`）

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `supabase/seed.sql`, `supabase/tests/rls.test.sql`

**Interfaces:**
- Produces（テーブル）: `departments(id, name)`、`classes(id, department_id, grade, fiscal_year, unique(department_id, grade, fiscal_year))`、`terms(fiscal_year primary key, second_term_start date)`、`timetable_slots(id, class_id, term, weekday, period, subject, teacher, room, unique(class_id, term, weekday, period))`、`events(id, class_id null, start_date, end_date, title, kind, memo, updated_at, check(end_date >= start_date))`、`profiles(user_id primary key, role in ('admin','teacher'))`、`teacher_classes(user_id, class_id)`、`change_log(id, table_name, row_id, action, user_id, at, detail jsonb)`。
- 権限: 閲覧系テーブルは誰でも select 可（`anon` を含む）。`timetable_slots` と `events` の書き込みは、`teacher_classes` に自分と該当 `class_id` がある場合、または `role = 'admin'` の場合のみ。`class_id` が null の `events` は管理者のみ。`profiles`、`teacher_classes`、`terms`、`classes`、`departments` の書き込みは管理者のみ。`change_log` は先生・管理者が select でき、書き込みはトリガーのみ。
- Produces（トリガー）: `timetable_slots` と `events` の insert / update / delete で `change_log` に1行を追加する。`events.updated_at` は update 時に自動更新する。
- Seed: 7学科（ゲームクリエイター科は1つ）の2026年度クラス（インテリアデザイン科は新設のため1年を含めない）と、動作確認用の仮の時間割・予定・学期設定を入れる。

- [ ] **Step 1:** `rls.test.sql`（pgTAP）に失敗するテストを書く: `anon` が `events` を読める、`anon` が `events` を書けない、担任が自クラスの `events` を書ける、担任が他クラスと全校行事（`class_id` null）を書けない、管理者はすべて書ける、重複した `timetable_slots` が一意制約で弾かれる、`end_date < start_date` が弾かれる、書き込み後に `change_log` に行が増える。
- [ ] **Step 2:** `supabase test db` で失敗を確認する（ローカルのSupabase、Dockerが必要）。
- [ ] **Step 3:** マイグレーションとシードを実装する。
- [ ] **Step 4:** `supabase db reset && supabase test db` が全て通ることを確認し、コミット `feat: add database schema, RLS and seed data`。

### Task 5: クラス選択と記憶（`feature/student-class-select`）

**Files:**
- Create: `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/lib/data/classes.ts`, `src/app/(student)/page.tsx`, `src/app/(student)/c/[classId]/layout.tsx`, `src/components/ClassPicker.tsx`, `src/lib/rememberedClass.ts`, `src/lib/rememberedClass.test.ts`
- Modify: `src/app/page.tsx`（削除し、`(student)/page.tsx` に統合）

**Interfaces:**
- Consumes: `ClassInfo`。
- Produces: `listClasses(fiscalYear: number): Promise<ClassInfo[]>`、`getClass(id: string): Promise<ClassInfo | null>`、`resolveRememberedClass(storedId: string | null, classes: ClassInfo[]): string | null`（一覧に存在しない ID は `null`）。クラスを選ぶと `/c/<classId>` に遷移し、その ID を `localStorage` の `school-calendar:classId` に記憶する。記憶したクラスがあれば `/` から `/c/<classId>` に自動で移動する。
- ルート `/c/[classId]` のレイアウトに「年間スケジュール」「時間割」の2タブと、クラス名・「クラスを変更」リンクを置く。存在しない `classId` は「クラスが見つかりません」と表示してクラス選択へ戻す。

- [ ] **Step 1:** `rememberedClass.test.ts`: 一覧にある ID はそのまま返り、一覧にない ID と `null` は `null`。
- [ ] **Step 2:** 失敗を確認し、実装する。
- [ ] **Step 3:** クラス選択（学科→学年の2段）とレイアウトを実装する。年度は `fiscalYearOf(今日)` で決める。
- [ ] **Step 4:** `npm test` が通り、`npm run build` が成功し、ローカルでスマホ幅（375px）でクラス選択が崩れないことを確認する。コミット `feat: add class selection with remembered class`。

### Task 6: 生徒向け年間スケジュール（`feature/student-schedule`）

**Files:**
- Create: `src/lib/data/events.ts`, `src/app/(student)/c/[classId]/schedule/page.tsx`, `src/components/EventList.tsx`, `src/components/EventCalendar.tsx`

**Interfaces:**
- Consumes: `mergeEvents`、`groupEventsByMonth`、`isRecentlyChanged`、`getClass`。
- Produces: `listEvents(classId: string, fiscalYear: number): Promise<{ classEvents: ScheduleEvent[]; schoolEvents: ScheduleEvent[] }>`。ページは月ごとの一覧を基本とし、表示切替でカレンダー表示にできる。全校共通行事には「全校」のラベルを付け、直近7日以内に更新された予定には「変更あり」バッジを付ける。予定が1件もない月は「予定なし」と表示する。

- [ ] **Step 1:** `listEvents` を実装する（`class_id = :classId` と `class_id is null` の2系統を取得）。
- [ ] **Step 2:** `EventList`（月ごとの見出し、日付範囲、種別、バッジ）と `EventCalendar`（月カレンダー、期間予定を日ごとに表示）を実装する。コンポーネントの表示ロジックは Task 3 の関数を使い、重複した判定は書かない。
- [ ] **Step 3:** 確認: シードの仮データで、月をまたぐ予定が両月に出ること、全校行事がラベル付きで混ざること、データなしのクラスが「まだ登録されていません」になることを手で確認する。
- [ ] **Step 4:** `npm run build` が成功することを確認し、コミット `feat: add student annual schedule view`。

### Task 7: 生徒向け時間割（`feature/student-timetable`）

**Files:**
- Create: `src/lib/data/timetable.ts`, `src/app/(student)/c/[classId]/timetable/page.tsx`, `src/components/TimetableGrid.tsx`

**Interfaces:**
- Consumes: `buildTimetableGrid`、`todayWeekday`、`termOf`。
- Produces: `getTimetable(classId: string, term: Term): Promise<TimetableSlot[]>`、`getSecondTermStart(fiscalYear: number): Promise<string | null>`。ページは今日の日付と学期設定から前期・後期を自動で選び、「前期」「後期」の切替ボタンで手動でも切り替えられる。今日が平日なら、その曜日の列を強調する。コマがない学期は「まだ登録されていません」と表示する。時限数は、そのクラス・学期のコマの最大時限とする（私の判断。実データを受け取ったら見直す）。

- [ ] **Step 1:** データ取得関数を実装する。
- [ ] **Step 2:** `TimetableGrid` を実装する。科目名のほか、先生名と教室があれば小さく表示する。375px 幅で横スクロールなしに収まるようにする。
- [ ] **Step 3:** 確認: 学期の自動選択、手動切替、土日に強調が出ないこと、空の学期の表示を手で確認する。
- [ ] **Step 4:** `npm run build` が成功することを確認し、コミット `feat: add student timetable view`。

### Task 8: 先生ログインと編集の入口（`feature/staff-auth`）

**Files:**
- Create: `src/app/(staff)/login/page.tsx`, `src/app/(staff)/staff/page.tsx`, `src/middleware.ts`, `src/lib/auth.ts`

**Interfaces:**
- Produces: `getStaffContext(): Promise<{ userId: string; role: 'admin' | 'teacher'; classIds: string[] } | null>`（未ログインは `null`）。`middleware.ts` は `/staff` 以下を未ログインなら `/login` に送る。ログイン方式は Supabase Auth のメール＋パスワードにする（私の判断。設計書の未確定事項。メールリンク方式への変更は `login/page.tsx` の差し替えで済む）。`/staff` は担当クラスの一覧を出し、担当クラスがない先生には「担当クラスが未設定です。管理者に連絡してください」と表示する。

- [ ] **Step 1:** ログイン画面、ログアウト、`getStaffContext` を実装する。
- [ ] **Step 2:** 確認: 未ログインで `/staff` が `/login` に飛ぶこと、シードの先生でログインでき担当クラスが出ること、担当なしの先生に案内が出ることを手で確認する。
- [ ] **Step 3:** コミット `feat: add staff login and landing page`。

### Task 9: 先生の予定編集（`feature/staff-events`）

**Files:**
- Create: `src/lib/data/eventsWrite.ts`, `src/app/(staff)/staff/c/[classId]/events/page.tsx`, `src/components/EventForm.tsx`

**Interfaces:**
- Consumes: `validateEventRange`、`getStaffContext`。
- Produces: `saveEvent(input: { id?: string; classId: string | null; startDate: string; endDate: string; title: string; kind: string; memo?: string }): Promise<{ ok: true } | { ok: false; error: string }>`、`deleteEvent(id: string): Promise<{ ok: true } | { ok: false; error: string }>`。フォームは終了日が開始日より前なら保存前にエラーを出す。タイトルが空なら保存できない。種別は「行事」「試験」「休み」「就職」「その他」から選ぶ（私の仮置き。実データで見直す）。担任が担当外のクラスのURLを開いたら「権限がありません」を表示する。

- [ ] **Step 1:** 失敗するテストを書く（`validateEventRange` を使う保存前チェックと、空タイトルの拒否。`saveEvent` の入力検証部分を純粋関数 `checkEventInput(input): string | null` として切り出してテストする）。
- [ ] **Step 2:** 失敗を確認し、実装する。
- [ ] **Step 3:** 一覧と追加・編集・削除の画面を実装する（スマホで操作できるサイズ）。
- [ ] **Step 4:** 確認: 追加した予定が生徒画面にすぐ出て「変更あり」が付くこと、担当外のクラスで拒否されることを手で確認する。コミット `feat: add staff event editing`。

### Task 10: 先生の時間割編集（`feature/staff-timetable`）

**Files:**
- Create: `src/lib/data/timetableWrite.ts`, `src/app/(staff)/staff/c/[classId]/timetable/page.tsx`, `src/components/SlotForm.tsx`

**Interfaces:**
- Produces: `saveSlot(input: TimetableSlot): Promise<{ ok: true } | { ok: false; error: string }>`、`deleteSlot(classId: string, term: Term, weekday: Weekday, period: number): Promise<{ ok: true } | { ok: false; error: string }>`。保存は同じ `(classId, term, weekday, period)` があれば上書きにする（重複は作らない）。画面は前期・後期の切替と、表のコマをタップして編集する形にする。科目名が空なら保存できない。

- [ ] **Step 1:** 失敗するテスト: 入力検証 `checkSlotInput(input): string | null`（空の科目名、時限が1未満、曜日が範囲外）。
- [ ] **Step 2:** 失敗を確認し、実装する。
- [ ] **Step 3:** 編集画面を実装する。
- [ ] **Step 4:** 確認: 同じコマを保存し直しても1件のままであること、生徒画面に反映されることを手で確認する。コミット `feat: add staff timetable editing`。

### Task 11: 管理者機能（`feature/admin`）

**Files:**
- Create: `src/app/(staff)/admin/page.tsx`, `src/app/(staff)/admin/teachers/page.tsx`, `src/app/(staff)/admin/school-events/page.tsx`, `src/app/(staff)/admin/year/page.tsx`, `src/lib/data/admin.ts`

**Interfaces:**
- Consumes: `saveEvent`（`classId: null` で全校行事）、`getStaffContext`（`role === 'admin'` のみ入れる。それ以外は「権限がありません」）。
- Produces: `createTeacher(email: string, password: string, classIds: string[]): Promise<{ ok: true } | { ok: false; error: string }>`、`assignClasses(userId: string, classIds: string[]): Promise<...>`、`setSecondTermStart(fiscalYear: number, date: string): Promise<...>`、`rolloverYear(fromYear: number): Promise<{ created: number }>`（前年度の学年を1つ進めたクラスを作り、最終学年は作らない。新入生のクラス（1年）は各学科で作る。時間割と予定は複製しない（私の判断。年度ごとに内容が違うため。複製が必要なら後から追加する））。先生アカウントの作成にはサーバー側の Supabase 管理キーを使い、キーはクライアントに出さない。

- [ ] **Step 1:** 失敗するテスト: `rolloverYear` の計算部分を純粋関数 `nextYearClasses(classes: ClassInfo[], departmentYears: Record<string, number>): { departmentName: string; grade: number }[]` として切り出す。3年制の2年生が3年生になる、3年生は消える、1年生が各学科で作られる、を確認する。
- [ ] **Step 2:** 失敗を確認し、実装する。
- [ ] **Step 3:** 各管理画面を実装する。
- [ ] **Step 4:** 確認: 先生を作成してログインできること、全校行事が全クラスに出ること、学期切替日の変更が生徒の時間割の学期選択に効くことを手で確認する。コミット `feat: add admin features`。

### Task 12: 変更履歴の閲覧（`feature/change-log`）

**Files:**
- Create: `src/lib/data/changeLog.ts`, `src/app/(staff)/staff/c/[classId]/history/page.tsx`

**Interfaces:**
- Produces: `listChangeLog(classId: string, limit?: number): Promise<{ at: string; userEmail: string; action: 'insert' | 'update' | 'delete'; summary: string }[]>`（新しい順、`limit` の既定は50）。画面は、日時・変更者・内容を並べる。履歴がないクラスは「履歴はありません」と表示する。

- [ ] **Step 1:** 失敗するテスト: `summarizeChange(row): string`（例: 予定の追加は「予定を追加: <タイトル>」、時間割の削除は「時間割を削除: 月曜2限」）。
- [ ] **Step 2:** 失敗を確認し、実装する。
- [ ] **Step 3:** 履歴画面を実装する。
- [ ] **Step 4:** 確認: Task 9・10 の編集が履歴に出ること、担当外のクラスの履歴は見えないことを手で確認する。コミット `feat: add change history view`。

### Task 13: 公開と実データ投入（`feature/deploy`）

**Files:**
- Modify: `README.md`（公開手順、環境変数、管理者の初期作成手順）
- Create: `docs/deploy.md`

**Interfaces:**
- Produces: Vercel へのデプロイ設定と、実データを取り込む手順。公開先のSupabaseに、マイグレーションを適用する。初期の管理者アカウント1つを手順書どおりに作る。

- [ ] **Step 1:** `docs/deploy.md` に、Supabaseプロジェクト作成、マイグレーション適用、環境変数（公開側と管理キー）、Vercel連携、初期管理者の作成手順を書く。
- [ ] **Step 2:** 実データ（学科・クラス・時限・予定）を受け取ったら、`supabase/seed.sql` とは別の取り込み手順を決めて追記する。
- [ ] **Step 3:** 確認: プレビュー環境で、生徒向け画面と先生ログインが通ることを確認する。コミット `docs: add deploy guide`。

---

## Self-review（実施済み）

- 設計書の機能（生徒向け閲覧、先生の編集、管理者機能、変更履歴、「変更あり」表示、権限）は Task 5〜12 に対応する。年度切替と学期切替日は Task 11。
- 型名と関数名は、Task 2・3 の定義を以降のタスクで同じ綴りで使っている。
- Review Focus の各項目は、月またぎ・期間検証・学期境界・重複・記憶したクラス・土日・空データ・担当なしの先生を、それぞれ Task 3、4、5、7、8 のテストまたは確認手順に持たせた。
