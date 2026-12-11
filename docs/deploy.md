# 公開手順

## 1. Supabase

1. Supabase で新しいプロジェクトを作る（リージョンは東京）。
2. SQL エディタで、次の順に実行する。
   1. `supabase/migrations/0001_init.sql`
   2. `supabase/migrations/0002_change_log_email.sql`
   3. `supabase/migrations/0003_harden_functions.sql`
3. 実データを入れる前の動作確認には `supabase/seed.sql`（仮データ）を使える。本番では実行しない。
4. Authentication → Providers で Email を有効にし、「Confirm email」はオフ（先生のアカウントは管理者が作るため）。
5. Project Settings → API から次の値を控える。
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`（**サーバー専用。絶対に公開しない**）

## 2. 最初の管理者を作る

管理者は画面から作れないため、最初の1人だけ手で作る。

1. Authentication → Users → Add user で、メールとパスワードを指定して作成（Auto Confirm にチェック）。
2. SQL エディタで、そのユーザーを管理者にする。

   ```sql
   insert into profiles (user_id, role)
   select id, 'admin' from auth.users where email = '管理者のメールアドレス';
   ```

3. 以降の先生アカウントは、`/login` から管理者でログインし `/admin/teachers` で作る。

## 3. Vercel

1. Vercel でこのリポジトリを Import する（Framework: Next.js、設定は既定のまま）。
2. Environment Variables に上の3つを設定する。`SUPABASE_SERVICE_ROLE_KEY` は `NEXT_PUBLIC_` を付けない。
3. Production Branch は `main`。`dev` へのPRにはプレビューが作られる。

## 4. 公開前の確認

- 生徒向け: `/` でクラスを選ぶと、年間スケジュールと時間割が見える。スマホ幅（375px）で崩れない。
- 先生: `/login` でログインでき、担当クラスの予定と時間割を編集できる。担当外のクラスのURLでは「権限がありません」になる。
- 管理者: `/admin` で先生の作成・担当クラスの割り当て・全校共通行事・後期の開始日を設定できる。
- 変更履歴: 先生が編集した内容が `/staff/c/<クラス>/history` に出る。

## 5. 実データの投入

実データ（学科・クラス・時限・予定）を受け取ったら、次の方針で入れる。

- クラスは `/admin/year` の「次年度のクラスを作成」か、`classes` テーブルへの insert で作る。
- 時間割と予定は、担任が画面から入力する。まとめて入れる場合は CSV を用意して、SQL エディタの insert か Supabase の CSV インポートで取り込む（形式は実データを見てから決める）。
- 年度初めの手順: `/admin/year` で後期の開始日を設定し、新年度のクラスを作る。

## ローカルでDBを検証する

Docker が使えない環境では、ローカルの PostgreSQL に接続して次を実行する（`PGHOST` などで接続先を指定）。

```bash
supabase/tests/run-local.sh
```
