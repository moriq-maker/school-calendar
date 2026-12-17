-- 時間割のコマに作成・更新日時を持たせる（「時間割が更新されました」のお知らせ用）
alter table timetable_slots add column created_at timestamptz not null default now();
alter table timetable_slots add column updated_at timestamptz not null default now();
-- 既存のコマは、いま変更があったとは言えないので、作成 = 更新にそろえる
update timetable_slots set updated_at = created_at;

create trigger timetable_slots_touch before update on timetable_slots
  for each row execute function touch_updated_at();
