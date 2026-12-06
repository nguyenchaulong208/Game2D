-- Part 2: item tiers/categories, equipment sets, factions, content package
insert into public.content_packages (version, name, manifest_json, is_current)
values ('1.0.0', 'Game2D MVP v1.0.0', '{"scope":"kim_dan","min_level":1,"max_level":17}'::jsonb, true)
on conflict (version) do update
  set name = excluded.name,
      manifest_json = excluded.manifest_json,
      is_current = true;

insert into public.item_tiers (code, name, order_index, affix_slots)
values
  ('hoang', 'Hoàng', 1, 1),
  ('huyen', 'Huyền', 2, 2),
  ('dia', 'Địa', 3, 3),
  ('thien', 'Thiên', 4, 4)
on conflict (code) do update
  set name = excluded.name,
      order_index = excluded.order_index,
      affix_slots = excluded.affix_slots;

insert into public.item_categories (code, name, order_index)
values
  ('vat_lieu', 'Vật liệu', 1),
  ('dan_duoc', 'Đan dược', 2),
  ('booty', 'Bảo vật', 3)
on conflict (code) do update
  set name = excluded.name,
      order_index = excluded.order_index;

insert into public.equipment_sets (code, name, description)
values
  ('set_hoa_long', 'Bộ Hỏa Long', 'Bộ theme hỏa, tăng đốt và công hỏa.'),
  ('set_kim_bach', 'Bộ Kim Bạch', 'Bộ theme kim, tăng phòng và kháng kim.'),
  ('set_thuynghia', 'Bộ Thủy Nghiêng', 'Bộ theme thủy, tăng hồi linh và phản phá.')
on conflict (code) do update
  set name = excluded.name,
      description = excluded.description;

insert into public.factions (code, name, nature, description)
values
  ('thai_huu_kiem_tong', 'Thái Hư Kiếm Tông', 'hiếu chiến', 'Tông chính, chủ đạo hỏa/kim, thiên về tấn công và kỷ luật.'),
  ('huyet_ma_co', 'Huyết Ma Cốc', 'bảo thủ', 'Tông trung lập, chủ đạo mộc/thủy, thiên về phòng thủ và kế bài.'),
  ('van_bao_minh', 'Vạn Bảo Minh', 'buôn bán', 'Tông trung lập, chủ đạo thổ/kim, thiên về tài nguyên và thương mại.')
on conflict (code) do update
  set name = excluded.name,
      nature = excluded.nature,
      description = excluded.description;
