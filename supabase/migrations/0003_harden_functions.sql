-- 判定用の関数は、ログイン前（anon）には実行させない。
-- is_admin / can_edit_class は RLS の判定で authenticated が使うため残す。
revoke execute on function is_admin() from public, anon;
revoke execute on function can_edit_class(uuid) from public, anon;
grant execute on function is_admin() to authenticated;
grant execute on function can_edit_class(uuid) to authenticated;

-- トリガー専用の関数は、誰にも直接実行させない。
revoke execute on function log_change() from public, anon, authenticated;
revoke execute on function touch_updated_at() from public, anon, authenticated;

alter function touch_updated_at() set search_path = public;
