-- Bản thử: một ngọc giản Thanh Tâm Quyết cho mỗi nhân vật.
-- Chạy trên project thử nghiệm sau khi sao lưu và sau migration 001, 002.
begin;
create table public.trial_thanh_tam_quyet (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id text not null check (character_id <> ''),
  claimed boolean not null default true,
  learned boolean not null default false,
  equipped boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, character_id),
  check (claimed),
  check (not equipped or learned)
);
alter table public.trial_thanh_tam_quyet enable row level security;
revoke all on public.trial_thanh_tam_quyet from public, anon, authenticated;
grant select on public.trial_thanh_tam_quyet to authenticated;
create policy trial_technique_owner_select on public.trial_thanh_tam_quyet
  for select to authenticated using (user_id = (select auth.uid()));

-- Nhận một lần; lĩnh ngộ tiêu hao ngọc giản thử, lắp chỉ sau khi học.
create function public.update_trial_thanh_tam_quyet(p_character_id text, p_action text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_state public.trial_thanh_tam_quyet%rowtype;
begin
  if v_user_id is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_character_id is null or p_character_id = '' or p_action is null
     or p_action not in ('claim', 'learn', 'equip', 'unequip') then
    raise exception 'Tham số không hợp lệ' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.account_game_saves s
    cross join lateral pg_catalog.jsonb_array_elements(
      case when pg_catalog.jsonb_typeof(s.save_data -> 'characters') = 'array'
        then s.save_data -> 'characters' else '[]'::jsonb end
    ) as c(value)
    where s.user_id = v_user_id and c.value ->> 'id' = p_character_id
  ) then
    raise exception 'Không tìm thấy nhân vật' using errcode = '22023';
  end if;
  if p_action = 'claim' then
    insert into public.trial_thanh_tam_quyet (user_id, character_id)
      values (v_user_id, p_character_id)
      on conflict (user_id, character_id) do nothing;
    return 'claimed';
  end if;
  select * into v_state from public.trial_thanh_tam_quyet
    where user_id = v_user_id and character_id = p_character_id for update;
  if not found then
    raise exception 'Chưa nhận ngọc giản' using errcode = '22023';
  end if;
  if p_action = 'learn' then
    if v_state.learned then return 'learned'; end if;
    update public.trial_thanh_tam_quyet set learned = true, updated_at = now()
      where user_id = v_user_id and character_id = p_character_id;
    return 'learned';
  end if;
  if not v_state.learned then
    raise exception 'Chưa lĩnh ngộ công pháp' using errcode = '22023';
  end if;
  update public.trial_thanh_tam_quyet set equipped = (p_action = 'equip'), updated_at = now()
    where user_id = v_user_id and character_id = p_character_id;
  return case when p_action = 'equip' then 'equipped' else 'unequipped' end;
end;
$$;
revoke all on function public.update_trial_thanh_tam_quyet(text, text) from public, anon, authenticated;
grant execute on function public.update_trial_thanh_tam_quyet(text, text) to authenticated;
commit;
