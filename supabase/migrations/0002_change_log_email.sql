-- 変更履歴に変更者のメールアドレスを残す（先生は auth.users を読めないため）。
alter table change_log add column user_email text;

create or replace function log_change() returns trigger
  language plpgsql security definer set search_path = public as $$
declare
  r record := case when tg_op = 'DELETE' then old else new end;
begin
  insert into change_log (table_name, row_id, class_id, action, user_id, user_email, detail)
  values (tg_table_name, r.id, r.class_id, lower(tg_op), auth.uid(),
          nullif(auth.jwt() ->> 'email', ''), to_jsonb(r));
  return r;
end $$;
