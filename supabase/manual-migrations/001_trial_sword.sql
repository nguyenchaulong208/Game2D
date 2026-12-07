-- Chỉ chạy trên project thử nghiệm sau khi đã sao lưu.
-- Kiếm được lưu riêng; không chỉnh sửa account_game_saves.
begin;

create table public.trial_sword_ownership (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id text not null check (character_id <> ''),
  equipped boolean not null default false,
  granted_at timestamptz not null default now(),
  primary key (user_id, character_id)
);

alter table public.trial_sword_ownership enable row level security;
revoke all on public.trial_sword_ownership from public, anon, authenticated;
grant select on public.trial_sword_ownership to authenticated;
create policy trial_sword_owner_select on public.trial_sword_ownership
  for select to authenticated using (user_id = (select auth.uid()));

-- Kiểm tra nhân vật tồn tại trong save của chính tài khoản đang đăng nhập.
create function public.claim_trial_sword(p_character_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted integer;
begin
  if v_user_id is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_character_id is null or p_character_id = '' or not exists (
    select 1
    from public.account_game_saves s
    cross join lateral pg_catalog.jsonb_array_elements(
      case when pg_catalog.jsonb_typeof(s.save_data -> 'characters') = 'array'
        then s.save_data -> 'characters' else '[]'::jsonb end
    ) character_data
    where s.user_id = v_user_id and character_data ->> 'id' = p_character_id
  ) then
    raise exception 'Không tìm thấy nhân vật' using errcode = '22023';
  end if;
  insert into public.trial_sword_ownership (user_id, character_id)
  values (v_user_id, p_character_id)
  on conflict (user_id, character_id) do nothing;
  get diagnostics v_inserted = row_count;
  return v_inserted = 1;
end;
$$;

create function public.set_trial_sword_equipped(p_character_id text, p_equipped boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_updated integer;
begin
  if v_user_id is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_character_id is null or p_character_id = '' or p_equipped is null then
    raise exception 'Tham số không hợp lệ' using errcode = '22023';
  end if;
  update public.trial_sword_ownership sword
  set equipped = p_equipped
  where sword.user_id = v_user_id
    and sword.character_id = p_character_id
    and exists (
      select 1
      from public.account_game_saves s
      cross join lateral pg_catalog.jsonb_array_elements(
        case when pg_catalog.jsonb_typeof(s.save_data -> 'characters') = 'array'
          then s.save_data -> 'characters' else '[]'::jsonb end
      ) character_data
      where s.user_id = v_user_id and character_data ->> 'id' = p_character_id
    );
  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

revoke all on function public.claim_trial_sword(text) from public, anon, authenticated;
revoke all on function public.set_trial_sword_equipped(text, boolean) from public, anon, authenticated;
grant execute on function public.claim_trial_sword(text) to authenticated;
grant execute on function public.set_trial_sword_equipped(text, boolean) to authenticated;

commit;
