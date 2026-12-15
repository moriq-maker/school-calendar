-- 持ち物（時間割の各コマ）と、予定の作成日時（「変更あり」の判定用）
alter table timetable_slots add column belongings text;

alter table events add column created_at timestamptz not null default now();
-- 既存の予定は、いま変更があったとは言えないので、作成日時 = 最終更新日時にそろえる
update events set created_at = updated_at;
