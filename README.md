# school-calendar

学校の学科別年間スケジュールとクラス別時間割を閲覧できるWebアプリ。

## ブランチ運用

- `main`: 公開・安定版。`dev` からのPRでのみ更新する
- `dev`: 開発統合ブランチ。機能ブランチのPRをここにマージする
- `feature/<機能名>`: 機能ごとのブランチ。`dev` から切り、`dev` へPRする

フロー: `dev` から `feature/*` を作成 → 実装 → `dev` へPR → GitHubで確認・承認 → マージ

## 開発

```bash
npm install
cp .env.example .env.local   # Supabase の URL と anon key を設定
npm run dev                  # 開発サーバー
npm test                     # テスト (Vitest)
npm run build                # 本番ビルド
```
