-- Khung tạo nhân vật thử, chạy thủ công sau các migration schema cũ.
-- Chỉ chạy sau khi hoàn tất thao tác reset nếu muốn xóa dữ liệu thử cũ.
-- Không chạy lại script reset 004 sau khi bắt đầu tạo nhân vật mới.
begin;

create or replace function public.create_foundation_character(p_name text, p_appearance text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_name text := pg_catalog.btrim(p_name);
  v_level uuid;
  v_character uuid;
begin
  if v_user is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if v_name is null or pg_catalog.char_length(v_name) < 2 or pg_catalog.char_length(v_name) > 24
     or v_name ~ '[[:cntrl:]]' then
    raise exception 'Tên nhân vật phải có từ 2 đến 24 ký tự và không chứa ký tự điều khiển.'
      using errcode = '22023';
  end if;
  if p_appearance is null or p_appearance not in ('male', 'female') then
    raise exception 'Tạo hình không hợp lệ.' using errcode = '22023';
  end if;

  select l.id into v_level
  from public.cultivation_levels l
  join public.cultivation_realms r on r.id = l.realm_id
  where r.code = 'luyen_khi' and l.level_index = 1;
  if v_level is null then
    raise exception 'Chưa có dữ liệu Luyện Khí tầng 1. Cần cài dữ liệu cảnh giới trước.';
  end if;

  insert into public.profiles (id, display_name)
  values (v_user, 'Đạo hữu')
  on conflict (id) do nothing;

  -- Linh căn, ngộ tính, huyết mạch và quy tắc roll chưa được chốt trong bản mới.
  -- Các giá trị schema mặc định chỉ là dữ liệu tạm, không phải cân bằng chính thức.
  insert into public.characters (player_id, name, current_level_id, appearance)
  values (v_user, v_name, v_level, p_appearance)
  returning id into v_character;
  return v_character;
end;
$$;

revoke all on function public.create_foundation_character(text, text) from public, anon, authenticated;
grant execute on function public.create_foundation_character(text, text) to authenticated;
commit;
