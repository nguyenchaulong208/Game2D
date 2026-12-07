create table public.account_game_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 save_data jsonb not null check (jsonb_typeof(save_data) = 'object'),
 revision bigint not null default 1 check (revision > 0),
 updated_at timestamptz not null default now()
);
alter table public.account_game_saves enable row level security;
revoke all on public.account_game_saves from anon, authenticated;
grant select, insert, update on public.account_game_saves to authenticated;
create policy account_save_select on public.account_game_saves for select to authenticated using ((select auth.uid()) = user_id);
create policy account_save_insert on public.account_game_saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy account_save_update on public.account_game_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
