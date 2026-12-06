-- Part 1: core progression master data
insert into public.elements (code, name, order_index)
values
  ('hoa', 'Hỏa', 1),
  ('moc', 'Mộc', 2),
  ('tho', 'Thổ', 3),
  ('kim', 'Kim', 4),
  ('thuy', 'Thủy', 5)
on conflict (code) do update
  set name = excluded.name,
      order_index = excluded.order_index;

insert into public.cultivation_realms (code, name, order_index, levels_count)
values
  ('luyen_khi', 'Luyện Khí', 1, 9),
  ('truc_co', 'Trúc Cơ', 2, 4),
  ('kim_dan', 'Kim Đan', 3, 4)
on conflict (code) do update
  set name = excluded.name,
      order_index = excluded.order_index,
      levels_count = excluded.levels_count;

insert into public.cultivation_levels (
  realm_id,
  level_index,
  tu_vi_min,
  tu_vi_max,
  lifespan_years,
  breakthrough_rate,
  is_max
)
select
  r.id,
  g.level_index,
  round(100 * power(1.35, (case r.code when 'luyen_khi' then 1 when 'truc_co' then 10 else 14 end + g.level_index - 1) - 1))::bigint,
  round(100 * power(1.35, (case r.code when 'luyen_khi' then 1 when 'truc_co' then 10 else 14 end + g.level_index - 1) - 1))::bigint
    * case when g.level_index = r.levels_count then 4 else 2 end,
  case r.code when 'luyen_khi' then 120 when 'truc_co' then 250 else 500 end,
  case
    when g.level_index = r.levels_count then
      case r.code when 'luyen_khi' then 0.70 when 'truc_co' then 0.55 else 0.40 end
    else 0
  end,
  g.level_index = r.levels_count
from public.cultivation_realms r
cross join lateral generate_series(1, r.levels_count) as g(level_index)
on conflict (realm_id, level_index) do update
  set tu_vi_min = excluded.tu_vi_min,
      tu_vi_max = excluded.tu_vi_max,
      lifespan_years = excluded.lifespan_years,
      breakthrough_rate = excluded.breakthrough_rate,
      is_max = excluded.is_max;

insert into public.root_types (code, name, cultivation_multiplier)
values
  ('bien_di', 'Biến dị (Lôi/Băng/Phong)', 1.8),
  ('thien_linh_can', 'Thiên linh căn', 1.6),
  ('song_linh_can', 'Song linh căn', 1.2),
  ('tam_linh_can', 'Tam linh căn', 1.0),
  ('tu_linh_can', 'Tứ linh căn', 0.8),
  ('ngu_linh_can', 'Ngũ linh căn', 0.6)
on conflict (code) do update
  set name = excluded.name,
      cultivation_multiplier = excluded.cultivation_multiplier;
