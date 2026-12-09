-- CHỈ DÙNG CHO DỮ LIỆU THỬ NGHIỆM, không phải migration phát hành.
-- 1. Đăng xuất/đóng mọi phiên game của tài khoản và sao lưu save_data, revision.
-- 2. Thay CẢ HAI giá trị bên dưới bằng user_id và id nhân vật chính xác.
--    Có thể xem id bằng:
--    select user_id, revision, save_data->'characters' from public.account_game_saves;
-- 3. Chạy trong Supabase SQL Editor trên project thử, sau đó đăng nhập lại.
-- Cảnh giới tối đa hiện tại: Kim Đan bậc 4. Không thay tu vi hay túi đồ.

do $$
declare
  target_user text := 'DIEN_USER_ID';
  target_character text := 'DIEN_CHARACTER_ID';
  current_save jsonb;
  character_count integer;
  updated_characters jsonb;
begin
  if target_user = 'DIEN_USER_ID' or target_character = 'DIEN_CHARACTER_ID'
     or target_user = '' or target_character = '' then
    raise exception 'Hãy điền user_id và character_id trước khi chạy.';
  end if;

  select save_data into current_save
  from public.account_game_saves
  where user_id = target_user::uuid
  for update;

  if not found then
    raise exception 'Không tìm thấy save của tài khoản.';
  end if;
  if jsonb_typeof(current_save->'characters') is distinct from 'array' then
    raise exception 'Danh sách nhân vật không hợp lệ; không cập nhật.';
  end if;

  select count(*) into character_count
  from jsonb_array_elements(current_save->'characters') as entry(character)
  where character->>'id' = target_character;

  if character_count <> 1 then
    raise exception 'Cần đúng một nhân vật khớp ID, tìm thấy %.', character_count;
  end if;

  select jsonb_agg(
    case when character->>'id' = target_character
      then character || jsonb_build_object('realmCode', 'kim_dan', 'levelIndex', 4)
      else character end order by position
  ) into updated_characters
  from jsonb_array_elements(current_save->'characters') with ordinality as entry(character, position);

  update public.account_game_saves
  set save_data = jsonb_set(current_save, '{characters}', updated_characters),
      revision = revision + 1,
      updated_at = now()
  where user_id = target_user::uuid;
  raise notice 'Đã đặt nhân vật % lên Kim Đan bậc 4/4.', target_character;
end $$;
