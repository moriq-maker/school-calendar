-- school-calendar 初期スキーマ。クラス = 学科 x 学年。

create table departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table classes (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references departments(id) on delete cascade,
  grade int not null check (grade >= 1),
  fiscal_year int not null,
  unique (department_id, grade, fiscal_year)
);

create table terms (
  fiscal_year int primary key,
  second_term_start date not null
);

create table timetable_slots (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  term text not null check (term in ('first', 'second')),
  weekday int not null check (weekday between 1 and 5),
  period int not null check (period >= 1),
  subject text not null check (length(trim(subject)) > 0),
  teacher text,
  room text,
  unique (class_id, term, weekday, period)
);

-- class_id が null の予定は全校共通行事
create table events (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references classes(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  title text not null check (length(trim(title)) > 0),
  kind text not null,
  memo text,
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index events_class_idx on events (class_id, start_date);

create table profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'teacher'))
);

create table teacher_classes (
  user_id uuid not null references profiles(user_id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  primary key (user_id, class_id)
);

create table change_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_id uuid not null,
  class_id uuid,
  action text not null check (action in ('insert', 'update', 'delete')),
  user_id uuid,
  at timestamptz not null default now(),
  detail jsonb
);
create index change_log_class_idx on change_log (class_id, at desc);

-- 権限判定。RLS の再帰を避けるため security definer。
create function is_admin() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where user_id = auth.uid() and role = 'admin')
$$;

create function can_edit_class(cid uuid) returns boolean
  language sql stable security definer set search_path = public as $$
  select is_admin() or exists (
    select 1 from teacher_classes where user_id = auth.uid() and class_id = cid
  )
$$;

-- 更新日時と変更履歴
create function touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger events_touch before update on events
  for each row execute function touch_updated_at();

create function log_change() returns trigger
  language plpgsql security definer set search_path = public as $$
declare
  r record := case when tg_op = 'DELETE' then old else new end;
begin
  insert into change_log (table_name, row_id, class_id, action, user_id, detail)
  values (tg_table_name, r.id, r.class_id, lower(tg_op), auth.uid(), to_jsonb(r));
  return r;
end $$;

create trigger events_log after insert or update or delete on events
  for each row execute function log_change();
create trigger timetable_slots_log after insert or update or delete on timetable_slots
  for each row execute function log_change();

-- 権限
alter table departments enable row level security;
alter table classes enable row level security;
alter table terms enable row level security;
alter table timetable_slots enable row level security;
alter table events enable row level security;
alter table profiles enable row level security;
alter table teacher_classes enable row level security;
alter table change_log enable row level security;

grant select on departments, classes, terms, timetable_slots, events to anon, authenticated;
grant insert, update, delete on departments, classes, terms, timetable_slots, events,
  profiles, teacher_classes to authenticated;
grant select on profiles, teacher_classes, change_log to authenticated;

create policy read_all on departments for select using (true);
create policy read_all on classes for select using (true);
create policy read_all on terms for select using (true);
create policy read_all on timetable_slots for select using (true);
create policy read_all on events for select using (true);

create policy admin_write on departments for all to authenticated
  using (is_admin()) with check (is_admin());
create policy admin_write on classes for all to authenticated
  using (is_admin()) with check (is_admin());
create policy admin_write on terms for all to authenticated
  using (is_admin()) with check (is_admin());

create policy staff_write on timetable_slots for all to authenticated
  using (can_edit_class(class_id)) with check (can_edit_class(class_id));

create policy staff_write on events for all to authenticated
  using (case when class_id is null then is_admin() else can_edit_class(class_id) end)
  with check (case when class_id is null then is_admin() else can_edit_class(class_id) end);

create policy read_self_or_admin on profiles for select to authenticated
  using (user_id = auth.uid() or is_admin());
create policy admin_write on profiles for all to authenticated
  using (is_admin()) with check (is_admin());

create policy read_self_or_admin on teacher_classes for select to authenticated
  using (user_id = auth.uid() or is_admin());
create policy admin_write on teacher_classes for all to authenticated
  using (is_admin()) with check (is_admin());

create policy staff_read on change_log for select to authenticated
  using (case when class_id is null then is_admin() else can_edit_class(class_id) end);
