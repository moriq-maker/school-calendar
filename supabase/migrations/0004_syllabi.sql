-- シラバス（授業計画）。科目 x 学期ごとに1件。閲覧は誰でも、書き込みは管理者のみ。
create table syllabi (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  subject text not null check (length(trim(subject)) > 0),
  term text not null check (term in ('first', 'second')),
  teacher text,
  class_label text,          -- 資料に書かれた組の表記（例: 3A3B）
  credits int,
  sessions_per_week int,
  format text,               -- 講義・演習など
  overview text,
  grading jsonb,             -- 例: {"試験": 80, "課題": 0, "他": 20}
  textbook text,
  sub_materials text,
  plan jsonb not null default '[]'::jsonb, -- [{ "n": 1, "topic": "...", "detail": "..." }]
  updated_at timestamptz not null default now(),
  unique (class_id, subject, term)
);

alter table syllabi enable row level security;
grant select on syllabi to anon, authenticated;
grant insert, update, delete on syllabi to authenticated;
create policy read_all on syllabi for select using (true);
create policy admin_write on syllabi for all to authenticated
  using (is_admin()) with check (is_admin());

create trigger syllabi_touch before update on syllabi
  for each row execute function touch_updated_at();
