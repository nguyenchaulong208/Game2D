-- Chạy sau 001 trên project thử nghiệm, sau khi sao lưu.
-- Không ghi đè save cũ và không tự gán hệ cho nhân vật.
begin;
create table public.legacy_spiritual_roots (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id text not null check (character_id <> ''),
  root_code text not null,
  elements text[] not null,
  chosen_at timestamptz not null default now(),
  primary key (user_id, character_id)
);
alter table public.legacy_spiritual_roots enable row level security;
revoke all on public.legacy_spiritual_roots from public, anon, authenticated;
grant select on public.legacy_spiritual_roots to authenticated;
create policy legacy_roots_owner_select on public.legacy_spiritual_roots
  for select to authenticated using (user_id = (select auth.uid()));

create function public.choose_legacy_spiritual_roots(p_character_id text, p_elements text[])
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_character jsonb;
  v_root text;
  v_count integer;
  v_inserted integer;
begin
  if v_user_id is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_character_id is null or p_character_id = '' then
    raise exception 'Nhân vật không hợp lệ' using errcode = '22023';
  end if;
  select c.value into v_character
  from public.account_game_saves s
  cross join lateral pg_catalog.jsonb_array_elements(
    case when pg_catalog.jsonb_typeof(s.save_data -> 'characters') = 'array'
      then s.save_data -> 'characters' else '[]'::jsonb end
  ) as c(value)
  where s.user_id = v_user_id and c.value ->> 'id' = p_character_id;
  if v_character is null then
    raise exception 'Không tìm thấy nhân vật' using errcode = '22023';
  end if;
  if v_character ? 'rootElements' then
    raise exception 'Nhân vật đã có dữ liệu hệ linh căn' using errcode = '22023';
  end if;
  v_root := v_character ->> 'rootCode';
  v_count := case v_root when 'thien_linh_can' then 1 when 'song_linh_can' then 2
    when 'tam_linh_can' then 3 when 'tu_linh_can' then 4 when 'ngu_linh_can' then 5
    else null end;
  if v_count is null or p_elements is null or pg_catalog.cardinality(p_elements) <> v_count
    or pg_catalog.array_ndims(p_elements) <> 1
    or exists (select 1 from pg_catalog.unnest(p_elements) as e(value)
      where e.value is null or e.value not in ('kim', 'moc', 'thuy', 'hoa', 'tho'))
    or (select pg_catalog.count(distinct e.value) from pg_catalog.unnest(p_elements) as e(value)) <> v_count
  then
    raise exception 'Hệ linh căn không hợp lệ' using errcode = '22023';
  end if;
  insert into public.legacy_spiritual_roots (user_id, character_id, root_code, elements)
  values (v_user_id, p_character_id, v_root, p_elements)
  on conflict (user_id, character_id) do nothing;
  get diagnostics v_inserted = row_count;
  return v_inserted = 1;
end;
$$;
revoke all on function public.choose_legacy_spiritual_roots(text, text[]) from public, anon, authenticated;
grant execute on function public.choose_legacy_spiritual_roots(text, text[]) to authenticated;
commit;
