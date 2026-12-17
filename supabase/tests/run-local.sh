#!/usr/bin/env bash
# Docker なしで DB を検証する: 起動済みの PostgreSQL（PG* 環境変数で接続先指定）に
# 使い捨てDBを作り、スタブ・マイグレーション・シード・テストを順に流す。
set -euo pipefail
cd "$(dirname "$0")/.."
DB="school_calendar_test_$$"
createdb "$DB"
trap 'dropdb --if-exists "$DB"' EXIT
run() { psql -X -q -v ON_ERROR_STOP=1 -d "$DB" "$@"; }
# anon/authenticated はクラスタ共通のため、前回分があれば無視する
psql -X -q -d "$DB" -c "do \$\$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
end \$\$" 
sed -e '/^create role/d' tests/stub_supabase.sql | run -f -
run -f migrations/0001_init.sql
run -f migrations/0002_change_log_email.sql
run -f migrations/0003_harden_functions.sql
run -f migrations/0004_syllabi.sql
run -f migrations/0005_feedback_round1.sql
run -f migrations/0006_slot_timestamps.sql
run -f seed.sql
run -f tests/rls.test.sql 2>&1
echo "ALL DB TESTS PASSED"
