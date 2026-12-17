# KRCスケジュール（school-calendar）

専門学校の**年間スケジュール**と**クラス別時間割**を、生徒がスマホで常に最新の状態で見られるようにする Web アプリです。

紙やグループLINEで配っていた予定・時間割を1か所に集約します。担任の先生が画面から変更を入力すると、生徒側にすぐ反映されます。

## 主な機能

### 生徒（ログイン不要）

- クラス（学科 × 学年）を選ぶだけで閲覧でき、選んだクラスは端末に記憶される
- 年間スケジュール（月ごとの一覧とカレンダー表示。全校共通の行事も表示）
- 時間割（曜日 × 時限。前期・後期は開始日で自動切り替え）
- 今日の授業と直近の予定
- シラバス（授業計画）

### 担任の先生（ログイン必須）

- 担当クラスの予定と時間割の追加・変更・削除
- 変更履歴の閲覧（誰が・いつ・何を変えたか）
- パスワードの変更

### 管理者

- 先生アカウントの作成とクラスへの割り当て
- 全校共通行事の編集
- 年度の切り替え（新年度のクラス作成、後期の開始日の設定）
- 時間割・年間スケジュール・シラバスの CSV 一括取り込み
- 全クラスの変更履歴の閲覧

権限は Supabase の行レベルセキュリティ（RLS）で制御しています。担当外のクラスは、URL を直接開いても編集できません。

## 技術構成

| 区分 | 技術 |
|---|---|
| フレームワーク | Next.js（App Router）/ React / TypeScript |
| データ・認証 | Supabase（PostgreSQL・認証・RLS） |
| テスト | Vitest（アプリのロジック）、SQL によるRLSテスト（`supabase/tests/`） |
| ホスティング | Vercel（東京リージョン） |

## 画面一覧

| パス | 内容 |
|---|---|
| `/` , `/classes` | クラスの選択 |
| `/c/[classId]` | クラスのトップ（今日の授業・直近の予定） |
| `/c/[classId]/schedule` | 年間スケジュール |
| `/c/[classId]/timetable` | 時間割 |
| `/c/[classId]/syllabus` | シラバス |
| `/login` | 先生・管理者のログイン |
| `/staff` , `/staff/c/[classId]/…` | 先生向け：予定・時間割の編集、変更履歴 |
| `/admin/…` | 管理者向け：先生・全校行事・年度・取り込み・履歴 |

## 開発

Node.js と、Supabase のプロジェクトが必要です。

```bash
npm install
cp .env.example .env.local   # 下の環境変数を設定
npm run dev                  # 開発サーバー
npm test                     # テスト (Vitest)
npm run build                # 本番ビルド
```

### 環境変数

| 変数 | 内容 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase の Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase の anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | サーバー専用のキー。**公開しないこと**（`NEXT_PUBLIC_` を付けない） |

### データベース

`supabase/migrations/` のSQLを番号順に Supabase の SQL エディタで実行します。動作確認用の仮データは `supabase/seed.sql` です（本番では実行しません）。

RLS のテストは、ローカルの PostgreSQL に対して `supabase/tests/run-local.sh` で実行できます。

公開手順（Supabase・Vercel の設定、最初の管理者の作り方など）は [docs/deploy.md](docs/deploy.md) を参照してください。

## ディレクトリ構成

```text
src/
├── app/
│   ├── (student)/     生徒向け画面（クラス選択・スケジュール・時間割・シラバス）
│   └── (staff)/       ログイン・先生向け画面・管理者向け画面
├── components/        UI コンポーネント
├── lib/
│   ├── data/          Supabase の読み書き
│   ├── import/        CSV 取り込み（解析・クラスとの照合・検証）
│   └── supabase/      Supabase クライアント（ブラウザ / サーバー / 管理用）
└── proxy.ts           ログイン状態の更新
supabase/
├── migrations/        テーブル定義・RLS・関数
├── tests/             RLS のテスト
└── seed.sql           動作確認用の仮データ
docs/
├── deploy.md          公開手順
└── superpowers/       設計書と実装計画
```

## ドキュメント

- [設計書](docs/superpowers/specs/2026-12-09-school-calendar-design.md)：目的、権限、データモデル、検討した作り方
- [デプロイ手順](docs/deploy.md)

## ブランチ運用

- `main`: 公開・安定版。`dev` からのPRでのみ更新する
- `dev`: 開発統合ブランチ。機能ブランチのPRをここにマージする
- `feature/<機能名>`: 機能ごとのブランチ。`dev` から切り、`dev` へPRする

フロー: `dev` から `feature/*` を作成 → 実装 → `dev` へPR → GitHubで確認・承認 → マージ
