-- THAO TÁC MỘT LẦN, KHÔNG PHẢI MIGRATION TỰ ĐỘNG.
-- XÓA tiến trình của TẤT CẢ người chơi, không thể hoàn tác nếu không có backup.
-- Giữ auth.users, profiles, game_admins và danh mục nội dung.
-- Ngừng ứng dụng và đóng mọi phiên ghi dữ liệu trước khi chạy.
-- Chạy toàn bộ tệp trong SQL Editor, đúng project. Không chạy lại sau khi chơi mới.
-- Các bảng ngoài schema trong repo có thể cần xử lý riêng.

begin;

do $$
declare
  table_name text;
  affected bigint;
begin
  if to_regclass('public.account_game_saves') is null
     or to_regclass('public.characters') is null then
    raise exception 'Thiếu account_game_saves hoặc characters; dừng để kiểm tra project.';
  end if;

  -- Các bảng thử không cascade khi xóa nhân vật trong JSON.
  foreach table_name in array array[
    'trial_sword_ownership', 'legacy_spiritual_roots', 'trial_thanh_tam_quyet'
  ] loop
    if to_regclass(format('public.%I', table_name)) is not null then
      execute format('delete from public.%I', table_name);
      get diagnostics affected = row_count;
      raise notice 'Đã xóa % dòng trong %.', affected, table_name;
    end if;
  end loop;

  -- Xóa lịch sử mô phỏng, giữ danh mục tông môn. Sự kiện liên quan cascade.
  if to_regclass('public.faction_simulation_rounds') is not null then
    delete from public.faction_simulation_rounds;
    get diagnostics affected = row_count;
    raise notice 'Đã xóa % vòng mô phỏng tông môn.', affected;
  end if;

  -- Các bảng túi, kỹ năng, trang bị, player_saves và lượt bí cảnh
  -- liên quan cascade theo khóa ngoại trong schema đã lưu ở repo.
  delete from public.characters;
  get diagnostics affected = row_count;
  raise notice 'Đã xóa % nhân vật quan hệ.', affected;

  -- Tăng revision để lần ghi theo revision cũ bị từ chối. Cần ngừng
  -- mọi client: script không vô hiệu hóa phiên đăng nhập.
  update public.account_game_saves
  set save_data = '{"version":1,"activeCharacterId":null,"characters":[]}'::jsonb,
      revision = revision + 1,
      updated_at = now();
  get diagnostics affected = row_count;
  raise notice 'Đã làm rỗng % save JSON.', affected;
end $$;

commit;

-- Kiểm tra sau khi chạy, không hiển thị thông tin đăng nhập.
select
  (select count(*) from auth.users) as auth_accounts,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.characters) as characters,
  (select count(*) from public.account_game_saves
    where save_data is distinct from '{"version":1,"activeCharacterId":null,"characters":[]}'::jsonb) as nonempty_saves;
