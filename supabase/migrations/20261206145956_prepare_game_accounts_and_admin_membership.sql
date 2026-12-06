create table public.game_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.game_admins enable row level security;
revoke all on table public.game_admins from public, anon, authenticated;
grant select on table public.game_admins to authenticated;
create policy "Read own game admin membership"
  on public.game_admins for select to authenticated
  using (user_id = (select auth.uid()));

create schema if not exists game_private;
revoke all on schema game_private from public, anon, authenticated;
create function game_private.create_player_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, 'Đạo hữu')
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function game_private.create_player_profile() from public, anon, authenticated;
create trigger game_create_player_profile
  after insert on auth.users
  for each row execute function game_private.create_player_profile();

insert into public.profiles (id, display_name)
select id, 'Đạo hữu' from auth.users
on conflict (id) do nothing;
