-- 開発用の仮データ。実データは後日差し替える。

insert into departments (name) values
  ('ITエンジニア科'), ('情報システム科'), ('ゲームクリエイター科'),
  ('総合デザイン科'), ('建築設計科'), ('インテリアデザイン科'), ('建築士専攻科');

-- 2026年度。インテリアデザイン科は2027年度新設のため含めない。
insert into classes (department_id, grade, fiscal_year)
select d.id, g, 2026
from departments d
cross join lateral generate_series(1, case d.name
  when 'ITエンジニア科' then 3
  when '情報システム科' then 2
  when 'ゲームクリエイター科' then 3
  when '総合デザイン科' then 3
  when '建築設計科' then 2
  when '建築士専攻科' then 1
  else 0 end) as g;

insert into terms (fiscal_year, second_term_start) values (2026, '2026-10-01');

-- 動作確認用: ITエンジニア科1年の時間割と予定
insert into timetable_slots (class_id, term, weekday, period, subject)
select c.id, 'first', w, p, (array['プログラミング','ネットワーク','数学','英語'])[1 + (w + p) % 4]
from classes c join departments d on d.id = c.department_id
cross join generate_series(1, 5) w cross join generate_series(1, 4) p
where d.name = 'ITエンジニア科' and c.grade = 1;

insert into events (class_id, start_date, end_date, title, kind) values
  (null, '2026-04-06', '2026-04-06', '入学式', '行事'),
  (null, '2026-12-27', '2027-01-05', '冬季休業', '休み'),
  ((select c.id from classes c join departments d on d.id = c.department_id
    where d.name = 'ITエンジニア科' and c.grade = 1), '2026-07-15', '2026-07-17', '前期末試験', '試験');
