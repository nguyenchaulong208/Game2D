-- Game2D runtime, loot, factions, saves
create table if not exists public.bi_canh (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  type text not null check (type in ('chu_truyen','luan_phien','su_kien','chien_truong','thap_tu_luyen')),
  element_id uuid references public.elements(id) on delete set null,
  min_level integer not null default 0 check (min_level >= 0),
  max_level integer not null default 0 check (max_level >= 0),
  is_event boolean not null default false,
  created_at timestamptz not null default now(),
  check (max_level >= min_level)
);

create table if not exists public.monsters (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  element_id uuid references public.elements(id) on delete set null,
  level integer not null default 1 check (level >= 0),
  realm_id uuid references public.cultivation_levels(id) on delete set null,
  hp integer not null default 0 check (hp >= 0),
  attack integer not null default 0 check (attack >= 0),
  defense integer not null default 0 check (defense >= 0),
  speed integer not null default 0 check (speed >= 0),
  intelligence integer not null default 0 check (intelligence >= 0),
  bounty integer not null default 0 check (bounty >= 0),
  content_version text not null default 'v1.0.0'
);

create table if not exists public.loot_tables (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  source_type text not null check (source_type in ('bi_canh','monster','boss','event','faction')),
  source_id uuid not null,
  content_version text not null default 'v1.0.0',
  unique (code, source_type, source_id)
);

create table if not exists public.loot_table_entries (
  id uuid primary key default gen_random_uuid(),
  loot_table_id uuid not null references public.loot_tables(id) on delete cascade,
  item_id uuid references public.items(id) on delete set null,
  monster_id uuid references public.monsters(id) on delete set null,
  drop_chance numeric(5,4) not null default 1 check (drop_chance >= 0 and drop_chance <= 1),
  min_qty integer not null default 1 check (min_qty >= 0),
  max_qty integer check (max_qty is null or max_qty >= min_qty),
  weight numeric(10,4) not null default 1 check (weight >= 0),
  min_tier_id uuid references public.item_tiers(id) on delete set null,
  content_version text not null default 'v1.0.0',
  check (item_id is not null or monster_id is not null)
);

create table if not exists public.bi_canh_rooms (
  id uuid primary key default gen_random_uuid(),
  bi_canh_id uuid not null references public.bi_canh(id) on delete cascade,
  room_order integer not null check (room_order >= 1),
  room_type text not null check (room_type in ('danh_phai','tin_anh','kho_bau','ky_ng','linh_tuyen','thuong_nhan','boss')),
  danger_level integer not null default 0 check (danger_level >= 0),
  reward_table_id uuid references public.loot_tables(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (bi_canh_id, room_order)
);

create table if not exists public.bi_canh_runs (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  bi_canh_id uuid not null references public.bi_canh(id) on delete restrict,
  seed bigint not null,
  current_room_id uuid references public.bi_canh_rooms(id) on delete set null,
  state_json jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  unique (character_id, seed)
);

create table if not exists public.bi_canh_run_rooms (
  run_id uuid not null references public.bi_canh_runs(id) on delete cascade,
  room_id uuid not null references public.bi_canh_rooms(id) on delete cascade,
  visited boolean not null default false,
  reward_claimed boolean not null default false,
  primary key (run_id, room_id)
);

create table if not exists public.faction_simulation_rounds (
  id uuid primary key default gen_random_uuid(),
  faction_id uuid not null references public.factions(id) on delete cascade,
  round_number integer not null check (round_number >= 1),
  world_date date,
  seed bigint not null,
  summary_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (faction_id, round_number)
);

create table if not exists public.faction_events (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.faction_simulation_rounds(id) on delete cascade,
  event_type text not null,
  title text not null,
  payload_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.player_saves (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  save_version text not null,
  content_version text not null,
  data jsonb not null default '{}'::jsonb,
  checksum text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (profile_id, character_id)
);

create unique index if not exists player_saves_active_key on public.player_saves(profile_id) where is_active;
create index if not exists bi_canh_runs_character_id_started_at_idx on public.bi_canh_runs(character_id, started_at desc);
create index if not exists bi_canh_run_rooms_room_id_idx on public.bi_canh_run_rooms(room_id);
create index if not exists faction_events_round_id_idx on public.faction_events(round_id);
create index if not exists player_saves_character_id_idx on public.player_saves(character_id);

alter table public.monsters enable row level security;
drop policy if exists monsters_select_public on public.monsters;
create policy monsters_select_public on public.monsters for select to anon, authenticated using (true);

alter table public.loot_tables enable row level security;
drop policy if exists loot_tables_select_public on public.loot_tables;
create policy loot_tables_select_public on public.loot_tables for select to anon, authenticated using (true);

alter table public.loot_table_entries enable row level security;
drop policy if exists loot_table_entries_select_public on public.loot_table_entries;
create policy loot_table_entries_select_public on public.loot_table_entries for select to anon, authenticated using (true);

alter table public.bi_canh enable row level security;
drop policy if exists bi_canh_select_public on public.bi_canh;
create policy bi_canh_select_public on public.bi_canh for select to anon, authenticated using (true);

alter table public.bi_canh_rooms enable row level security;
drop policy if exists bi_canh_rooms_select_public on public.bi_canh_rooms;
create policy bi_canh_rooms_select_public on public.bi_canh_rooms for select to anon, authenticated using (true);

alter table public.bi_canh_runs enable row level security;
drop policy if exists bi_canh_runs_select_own on public.bi_canh_runs;
create policy bi_canh_runs_select_own on public.bi_canh_runs for select to authenticated using (player_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists bi_canh_runs_insert_own on public.bi_canh_runs;
create policy bi_canh_runs_insert_own on public.bi_canh_runs for insert to authenticated with check (player_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists bi_canh_runs_update_own on public.bi_canh_runs;
create policy bi_canh_runs_update_own on public.bi_canh_runs for update to authenticated using (player_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid())) with check (player_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists bi_canh_runs_delete_own on public.bi_canh_runs;
create policy bi_canh_runs_delete_own on public.bi_canh_runs for delete to authenticated using (player_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));

alter table public.bi_canh_run_rooms enable row level security;
drop policy if exists bi_canh_run_rooms_select_own on public.bi_canh_run_rooms;
create policy bi_canh_run_rooms_select_own on public.bi_canh_run_rooms for select to authenticated using (exists (select 1 from public.bi_canh_runs r where r.id = run_id and r.player_id = auth.uid()));
drop policy if exists bi_canh_run_rooms_insert_own on public.bi_canh_run_rooms;
create policy bi_canh_run_rooms_insert_own on public.bi_canh_run_rooms for insert to authenticated with check (exists (select 1 from public.bi_canh_runs r where r.id = run_id and r.player_id = auth.uid()));
drop policy if exists bi_canh_run_rooms_update_own on public.bi_canh_run_rooms;
create policy bi_canh_run_rooms_update_own on public.bi_canh_run_rooms for update to authenticated using (exists (select 1 from public.bi_canh_runs r where r.id = run_id and r.player_id = auth.uid())) with check (exists (select 1 from public.bi_canh_runs r where r.id = run_id and r.player_id = auth.uid()));
drop policy if exists bi_canh_run_rooms_delete_own on public.bi_canh_run_rooms;
create policy bi_canh_run_rooms_delete_own on public.bi_canh_run_rooms for delete to authenticated using (exists (select 1 from public.bi_canh_runs r where r.id = run_id and r.player_id = auth.uid()));

alter table public.faction_simulation_rounds enable row level security;
alter table public.faction_events enable row level security;

alter table public.player_saves enable row level security;
drop policy if exists player_saves_select_own on public.player_saves;
create policy player_saves_select_own on public.player_saves for select to authenticated using (profile_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists player_saves_insert_own on public.player_saves;
create policy player_saves_insert_own on public.player_saves for insert to authenticated with check (profile_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists player_saves_update_own on public.player_saves;
create policy player_saves_update_own on public.player_saves for update to authenticated using (profile_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid())) with check (profile_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists player_saves_delete_own on public.player_saves;
create policy player_saves_delete_own on public.player_saves for delete to authenticated using (profile_id = auth.uid() and exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
