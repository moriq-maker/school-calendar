-- 権限・制約・履歴のテスト。失敗すると例外で止まる（psql -v ON_ERROR_STOP=1）。
-- 実行: supabase/tests/run-local.sh

create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claim.sub', coalesce(uid::text, ''), false);
  perform set_config('request.jwt.claim.email', coalesce((select email from auth.users where id = uid), ''), false);
  if uid is null then set role anon; else set role authenticated; end if;
end $$;

create function pg_temp.denied(stmt text) returns boolean language plpgsql as $$
declare n int;
begin
  execute stmt;
  get diagnostics n = row_count;
  return n = 0;                       -- RLS が行を隠した場合
exception when insufficient_privilege or check_violation then
  return true;                        -- 拒否された場合
end $$;

create function pg_temp.check_that(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FAIL: %', label; end if;
  raise notice 'ok: %', label;
end $$;

-- 準備（スーパーユーザー）
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@example.com'),
  ('00000000-0000-0000-0000-0000000000b1', 'teacher1@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'teacher2@example.com');
insert into profiles values
  ('00000000-0000-0000-0000-0000000000a1', 'admin'),
  ('00000000-0000-0000-0000-0000000000b1', 'teacher'),
  ('00000000-0000-0000-0000-0000000000b2', 'teacher');

create temp table ctx as
select
  (select c.id from classes c join departments d on d.id = c.department_id
     where d.name = 'ITエンジニア科' and c.grade = 1) as own_class,
  (select c.id from classes c join departments d on d.id = c.department_id
     where d.name = '情報システム科' and c.grade = 1) as other_class;
grant select on ctx to anon, authenticated;
insert into teacher_classes select '00000000-0000-0000-0000-0000000000b1', own_class from ctx;

-- 1. 誰でも読める / 匿名は書けない
select pg_temp.act_as(null);
select pg_temp.check_that((select count(*) from events) >= 3, 'anon can read events');
select pg_temp.check_that(
  pg_temp.denied($$insert into events (class_id, start_date, end_date, title, kind)
                   values (null, '2026-05-01', '2026-05-01', 'x', '行事')$$),
  'anon cannot write events');

-- 2. 担任は自クラスだけ書ける
select pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
insert into events (class_id, start_date, end_date, title, kind)
  select own_class, '2026-05-01', '2026-05-02', '自クラス行事', '行事' from ctx;
select pg_temp.check_that(
  exists (select 1 from events where title = '自クラス行事'), 'teacher can write own class event');
select pg_temp.check_that(
  pg_temp.denied(format($$insert into events (class_id, start_date, end_date, title, kind)
    values (%L, '2026-05-01', '2026-05-01', 'x', '行事')$$, (select other_class from ctx))),
  'teacher cannot write other class event');
select pg_temp.check_that(
  pg_temp.denied($$insert into events (class_id, start_date, end_date, title, kind)
    values (null, '2026-05-01', '2026-05-01', 'x', '行事')$$),
  'teacher cannot write school-wide event');
select pg_temp.check_that(
  pg_temp.denied($$update events set title = 'hack' where class_id is null$$),
  'teacher cannot update school-wide event');
select pg_temp.check_that(
  pg_temp.denied(format($$insert into timetable_slots (class_id, term, weekday, period, subject)
    values (%L, 'first', 1, 9, 'x')$$, (select other_class from ctx))),
  'teacher cannot write other class timetable');
select pg_temp.check_that(
  pg_temp.denied($$update teacher_classes set user_id = user_id$$) and
  pg_temp.denied($$insert into profiles values (gen_random_uuid(), 'admin')$$),
  'teacher cannot manage accounts');

-- 3. 制約
select pg_temp.check_that(
  pg_temp.denied(format($$insert into events (class_id, start_date, end_date, title, kind)
    values (%L, '2026-05-02', '2026-05-01', 'x', '行事')$$, (select own_class from ctx))),
  'end date before start date is rejected');
insert into timetable_slots (class_id, term, weekday, period, subject)
  select own_class, 'second', 1, 1, '数学' from ctx;
select pg_temp.check_that(
  (select count(*) from (select 1 from timetable_slots t, ctx
     where t.class_id = ctx.own_class and t.term = 'second' and t.weekday = 1 and t.period = 1) q) = 1,
  'slot inserted');

reset role;
do $$
begin
  begin
    insert into timetable_slots (class_id, term, weekday, period, subject)
      select own_class, 'second', 1, 1, '重複' from ctx;
    raise exception 'FAIL: duplicate slot accepted';
  exception when unique_violation then raise notice 'ok: duplicate slot rejected';
  end;
end $$;

-- 4. 管理者はすべて書ける
select pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
insert into events (class_id, start_date, end_date, title, kind)
  values (null, '2026-06-01', '2026-06-01', '全校行事', '行事');
select pg_temp.check_that(exists (select 1 from events where title = '全校行事'), 'admin can write school-wide event');
insert into events (class_id, start_date, end_date, title, kind)
  select other_class, '2026-06-02', '2026-06-02', '他クラス', '行事' from ctx;
select pg_temp.check_that(exists (select 1 from events where title = '他クラス'), 'admin can write any class event');

-- 5. 変更履歴
select pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
select pg_temp.check_that(
  exists (select 1 from change_log l, ctx where l.class_id = ctx.own_class and l.user_id = '00000000-0000-0000-0000-0000000000b1' and l.action = 'insert'),
  'change_log records teacher insert');
select pg_temp.check_that(
  exists (select 1 from change_log where user_email = 'teacher1@example.com'),
  'change_log records the editor email');
select pg_temp.check_that(
  not exists (select 1 from change_log l, ctx where l.class_id = ctx.other_class),
  'teacher cannot see other class history');
select pg_temp.check_that(
  pg_temp.denied($$insert into change_log (table_name, row_id, action) values ('events', gen_random_uuid(), 'insert')$$),
  'change_log cannot be written directly');

-- 6. 更新日時が更新される
reset role;
do $$
declare before timestamptz; after timestamptz; eid uuid;
begin
  select id, updated_at into eid, before from events where title = '全校行事';
  perform pg_sleep(0.05);
  update events set memo = 'm' where id = eid;
  select updated_at into after from events where id = eid;
  if after <= before then raise exception 'FAIL: updated_at not touched'; end if;
  raise notice 'ok: updated_at is touched on update';
end $$;

-- 7. シラバス: 誰でも読めて、書けるのは管理者だけ
reset role;
insert into syllabi (class_id, subject, term) select own_class, 'テスト科目', 'second' from ctx;
select pg_temp.act_as(null);
select pg_temp.check_that(exists (select 1 from syllabi where subject = 'テスト科目'), 'anyone can read syllabi');
select pg_temp.check_that(
  pg_temp.denied($$insert into syllabi (class_id, subject, term) select own_class, 'x', 'first' from ctx$$),
  'anon cannot write syllabi');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
select pg_temp.check_that(
  pg_temp.denied($$insert into syllabi (class_id, subject, term) select own_class, 'y', 'first' from ctx$$),
  'teacher cannot write syllabi');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
insert into syllabi (class_id, subject, term) select other_class, 'admin科目', 'first' from ctx;
select pg_temp.check_that(exists (select 1 from syllabi where subject = 'admin科目'), 'admin can write syllabi');
