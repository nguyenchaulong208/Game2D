-- Game2D core schema: master content + player progress
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'player',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_packages (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  name text not null,
  manifest_json jsonb not null default '{}'::jsonb,
  checksum text,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.elements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  order_index integer not null default 0
);

create table if not exists public.cultivation_realms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  order_index integer not null default 0,
  levels_count integer not null default 0 check (levels_count >= 0)
);

create table if not exists public.cultivation_levels (
  id uuid primary key default gen_random_uuid(),
  realm_id uuid not null references public.cultivation_realms(id) on delete cascade,
  level_index integer not null check (level_index >= 1),
  tu_vi_min bigint not null default 0 check (tu_vi_min >= 0),
  tu_vi_max bigint not null default 0 check (tu_vi_max >= 0),
  lifespan_years integer not null default 0 check (lifespan_years >= 0),
  breakthrough_rate numeric(5,4) not null default 0 check (breakthrough_rate >= 0 and breakthrough_rate <= 1),
  is_max boolean not null default false,
  unique (realm_id, level_index),
  check (tu_vi_max >= tu_vi_min)
);

create table if not exists public.root_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  cultivation_multiplier numeric(6,3) not null default 1 check (cultivation_multiplier > 0)
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  element_id uuid references public.elements(id) on delete set null,
  tier text not null,
  mana_cost integer not null default 0 check (mana_cost >= 0),
  cooldown numeric(10,2) not null default 0 check (cooldown >= 0),
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.skill_effects (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references public.skills(id) on delete cascade,
  effect_type text not null,
  target text,
  chance numeric(5,4) check (chance >= 0 and chance <= 1),
  duration numeric(10,2),
  scale_json jsonb,
  effect_order integer not null default 0
);

create table if not exists public.item_tiers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  order_index integer not null default 0,
  affix_slots integer not null default 0 check (affix_slots >= 0)
);

create table if not exists public.item_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  order_index integer not null default 0
);

create table if not exists public.equipment_sets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category_id uuid not null references public.item_categories(id) on delete restrict,
  tier_id uuid not null references public.item_tiers(id) on delete restrict,
  element_id uuid references public.elements(id) on delete set null,
  description text,
  icon_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.equipment_items (
  item_id uuid primary key references public.items(id) on delete cascade,
  slot_code text not null check (slot_code in ('main_weapon','off_hand','armor','relic')),
  affix_slots smallint not null default 0 check (affix_slots >= 0),
  base_stats jsonb not null default '{}'::jsonb,
  set_id uuid references public.equipment_sets(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.affix_definitions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  stat_key text not null,
  min_value numeric(18,4) not null default 0,
  max_value numeric(18,4) not null default 0,
  roll_weight numeric(10,4) not null default 1 check (roll_weight >= 0),
  description text,
  check (min_value <= max_value)
);

create table if not exists public.equipment_affix_pools (
  item_id uuid not null references public.items(id) on delete cascade,
  affix_id uuid not null references public.affix_definitions(id) on delete cascade,
  roll_min numeric(18,4) not null default 0,
  roll_max numeric(18,4) not null default 0,
  primary key (item_id, affix_id),
  check (roll_min <= roll_max)
);

create table if not exists public.equipment_set_bonuses (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references public.equipment_sets(id) on delete cascade,
  required_piece_count smallint not null check (required_piece_count in (2,4)),
  bonus_name text not null,
  bonus_json jsonb not null default '{}'::jsonb,
  unique (set_id, required_piece_count)
);

create table if not exists public.factions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  element_id uuid references public.elements(id) on delete set null,
  nature text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.npcs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  faction_id uuid references public.factions(id) on delete set null,
  role text,
  temperament text,
  level integer not null default 1 check (level >= 0),
  current_level_id uuid references public.cultivation_levels(id) on delete set null,
  is_story_npc boolean not null default false,
  bio text,
  content_version text not null default 'v1.0.0',
  created_at timestamptz not null default now()
);

create table if not exists public.npc_skill_loadouts (
  npc_id uuid not null references public.npcs(id) on delete cascade,
  slot smallint not null check (slot between 1 and 10),
  skill_id uuid references public.skills(id) on delete set null,
  primary key (npc_id, slot)
);

create table if not exists public.npc_relations (
  id uuid primary key default gen_random_uuid(),
  from_npc_id uuid not null references public.npcs(id) on delete cascade,
  to_npc_id uuid not null references public.npcs(id) on delete cascade,
  relation_type text not null,
  strength numeric(8,2) not null default 0,
  description text,
  unique (from_npc_id, to_npc_id, relation_type),
  check (from_npc_id <> to_npc_id)
);

create table if not exists public.storylines (
  id uuid primary key default gen_random_uuid(),
  npc_id uuid not null references public.npcs(id) on delete cascade,
  title text not null,
  order_index integer not null default 0,
  content_version text not null default 'v1.0.0',
  unique (npc_id, order_index)
);

create table if not exists public.story_stages (
  id uuid primary key default gen_random_uuid(),
  storyline_id uuid not null references public.storylines(id) on delete cascade,
  stage_order integer not null check (stage_order >= 1),
  title text not null,
  summary text,
  content_version text not null default 'v1.0.0',
  unique (storyline_id, stage_order)
);

create table if not exists public.story_choices (
  id uuid primary key default gen_random_uuid(),
  stage_id uuid not null references public.story_stages(id) on delete cascade,
  option_text text not null,
  next_stage_id uuid references public.story_stages(id) on delete set null,
  outcome_json jsonb not null default '{}'::jsonb
);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  current_level_id uuid not null references public.cultivation_levels(id),
  root_id uuid references public.root_types(id) on delete set null,
  talent smallint not null default 1 check (talent between 1 and 100),
  cultivation bigint not null default 0 check (cultivation >= 0),
  is_customized boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_skills (
  character_id uuid not null references public.characters(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  proficiency_level smallint not null default 1 check (proficiency_level between 1 and 4),
  learned_at timestamptz not null default now(),
  primary key (character_id, skill_id)
);

create table if not exists public.character_loadouts (
  character_id uuid not null references public.characters(id) on delete cascade,
  slot smallint not null check (slot between 1 and 10),
  skill_id uuid references public.skills(id) on delete set null,
  primary key (character_id, slot)
);

create table if not exists public.item_instances (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  owner_character_id uuid not null references public.characters(id) on delete cascade,
  acquired_at timestamptz not null default now()
);

create table if not exists public.instance_affixes (
  instance_id uuid not null references public.item_instances(id) on delete cascade,
  affix_id uuid not null references public.affix_definitions(id) on delete cascade,
  rolled_value numeric(18,4) not null default 0,
  rolled_at timestamptz not null default now(),
  primary key (instance_id, affix_id)
);

create table if not exists public.inventory_items (
  character_id uuid not null references public.characters(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  qty integer not null default 1 check (qty > 0),
  acquired_at timestamptz not null default now(),
  primary key (character_id, item_id)
);

create table if not exists public.character_equipment (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters(id) on delete cascade,
  slot_code text not null check (slot_code in ('main_weapon','off_hand','armor','relic')),
  slot_index smallint not null default 0 check (slot_index >= 0),
  item_instance_id uuid not null references public.item_instances(id) on delete cascade,
  unique (item_instance_id),
  unique (character_id, slot_code, slot_index)
);

create index if not exists characters_player_id_idx on public.characters(player_id);
create index if not exists character_skills_skill_id_idx on public.character_skills(skill_id);
create index if not exists item_instances_owner_character_id_idx on public.item_instances(owner_character_id);
create index if not exists inventory_items_item_id_idx on public.inventory_items(item_id);
create index if not exists npcs_faction_id_idx on public.npcs(faction_id);
create index if not exists npc_relations_from_npc_id_idx on public.npc_relations(from_npc_id);
create index if not exists npc_relations_to_npc_id_idx on public.npc_relations(to_npc_id);
create index if not exists storylines_npc_id_idx on public.storylines(npc_id);
create index if not exists story_stages_storyline_id_idx on public.story_stages(storyline_id);
create index if not exists story_choices_stage_id_idx on public.story_choices(stage_id);

alter table public.profiles enable row level security;
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

alter table public.content_packages enable row level security;
drop policy if exists content_packages_select_public on public.content_packages;
create policy content_packages_select_public on public.content_packages for select to anon, authenticated using (true);

alter table public.elements enable row level security;
drop policy if exists elements_select_public on public.elements;
create policy elements_select_public on public.elements for select to anon, authenticated using (true);

alter table public.cultivation_realms enable row level security;
drop policy if exists cultivation_realms_select_public on public.cultivation_realms;
create policy cultivation_realms_select_public on public.cultivation_realms for select to anon, authenticated using (true);

alter table public.cultivation_levels enable row level security;
drop policy if exists cultivation_levels_select_public on public.cultivation_levels;
create policy cultivation_levels_select_public on public.cultivation_levels for select to anon, authenticated using (true);

alter table public.root_types enable row level security;
drop policy if exists root_types_select_public on public.root_types;
create policy root_types_select_public on public.root_types for select to anon, authenticated using (true);

alter table public.skills enable row level security;
drop policy if exists skills_select_public on public.skills;
create policy skills_select_public on public.skills for select to anon, authenticated using (true);

alter table public.skill_effects enable row level security;
drop policy if exists skill_effects_select_public on public.skill_effects;
create policy skill_effects_select_public on public.skill_effects for select to anon, authenticated using (true);

alter table public.item_tiers enable row level security;
drop policy if exists item_tiers_select_public on public.item_tiers;
create policy item_tiers_select_public on public.item_tiers for select to anon, authenticated using (true);

alter table public.item_categories enable row level security;
drop policy if exists item_categories_select_public on public.item_categories;
create policy item_categories_select_public on public.item_categories for select to anon, authenticated using (true);

alter table public.equipment_sets enable row level security;
drop policy if exists equipment_sets_select_public on public.equipment_sets;
create policy equipment_sets_select_public on public.equipment_sets for select to anon, authenticated using (true);

alter table public.items enable row level security;
drop policy if exists items_select_public on public.items;
create policy items_select_public on public.items for select to anon, authenticated using (true);

alter table public.equipment_items enable row level security;
drop policy if exists equipment_items_select_public on public.equipment_items;
create policy equipment_items_select_public on public.equipment_items for select to anon, authenticated using (true);

alter table public.affix_definitions enable row level security;
drop policy if exists affix_definitions_select_public on public.affix_definitions;
create policy affix_definitions_select_public on public.affix_definitions for select to anon, authenticated using (true);

alter table public.equipment_affix_pools enable row level security;
drop policy if exists equipment_affix_pools_select_public on public.equipment_affix_pools;
create policy equipment_affix_pools_select_public on public.equipment_affix_pools for select to anon, authenticated using (true);

alter table public.equipment_set_bonuses enable row level security;
drop policy if exists equipment_set_bonuses_select_public on public.equipment_set_bonuses;
create policy equipment_set_bonuses_select_public on public.equipment_set_bonuses for select to anon, authenticated using (true);

alter table public.factions enable row level security;
drop policy if exists factions_select_public on public.factions;
create policy factions_select_public on public.factions for select to anon, authenticated using (true);

alter table public.npcs enable row level security;
drop policy if exists npcs_select_public on public.npcs;
create policy npcs_select_public on public.npcs for select to anon, authenticated using (true);

alter table public.npc_skill_loadouts enable row level security;
drop policy if exists npc_skill_loadouts_select_public on public.npc_skill_loadouts;
create policy npc_skill_loadouts_select_public on public.npc_skill_loadouts for select to anon, authenticated using (true);

alter table public.npc_relations enable row level security;
drop policy if exists npc_relations_select_public on public.npc_relations;
create policy npc_relations_select_public on public.npc_relations for select to anon, authenticated using (true);

alter table public.storylines enable row level security;
drop policy if exists storylines_select_public on public.storylines;
create policy storylines_select_public on public.storylines for select to anon, authenticated using (true);

alter table public.story_stages enable row level security;
drop policy if exists story_stages_select_public on public.story_stages;
create policy story_stages_select_public on public.story_stages for select to anon, authenticated using (true);

alter table public.story_choices enable row level security;
drop policy if exists story_choices_select_public on public.story_choices;
create policy story_choices_select_public on public.story_choices for select to anon, authenticated using (true);

alter table public.characters enable row level security;
drop policy if exists characters_select_own on public.characters;
create policy characters_select_own on public.characters for select to authenticated using (player_id = auth.uid());
drop policy if exists characters_insert_own on public.characters;
create policy characters_insert_own on public.characters for insert to authenticated with check (player_id = auth.uid());
drop policy if exists characters_update_own on public.characters;
create policy characters_update_own on public.characters for update to authenticated using (player_id = auth.uid()) with check (player_id = auth.uid());
drop policy if exists characters_delete_own on public.characters;
create policy characters_delete_own on public.characters for delete to authenticated using (player_id = auth.uid());

alter table public.character_skills enable row level security;
drop policy if exists character_skills_select_own on public.character_skills;
create policy character_skills_select_own on public.character_skills for select to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists character_skills_insert_own on public.character_skills;
create policy character_skills_insert_own on public.character_skills for insert to authenticated with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists character_skills_update_own on public.character_skills;
create policy character_skills_update_own on public.character_skills for update to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid())) with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists character_skills_delete_own on public.character_skills;
create policy character_skills_delete_own on public.character_skills for delete to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));

alter table public.character_loadouts enable row level security;
drop policy if exists character_loadouts_select_own on public.character_loadouts;
create policy character_loadouts_select_own on public.character_loadouts for select to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists character_loadouts_insert_own on public.character_loadouts;
create policy character_loadouts_insert_own on public.character_loadouts for insert to authenticated with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists character_loadouts_update_own on public.character_loadouts;
create policy character_loadouts_update_own on public.character_loadouts for update to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid())) with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists character_loadouts_delete_own on public.character_loadouts;
create policy character_loadouts_delete_own on public.character_loadouts for delete to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));

alter table public.item_instances enable row level security;
drop policy if exists item_instances_select_own on public.item_instances;
create policy item_instances_select_own on public.item_instances for select to authenticated using (exists (select 1 from public.characters c where c.id = owner_character_id and c.player_id = auth.uid()));
drop policy if exists item_instances_insert_own on public.item_instances;
create policy item_instances_insert_own on public.item_instances for insert to authenticated with check (exists (select 1 from public.characters c where c.id = owner_character_id and c.player_id = auth.uid()));
drop policy if exists item_instances_update_own on public.item_instances;
create policy item_instances_update_own on public.item_instances for update to authenticated using (exists (select 1 from public.characters c where c.id = owner_character_id and c.player_id = auth.uid())) with check (exists (select 1 from public.characters c where c.id = owner_character_id and c.player_id = auth.uid()));
drop policy if exists item_instances_delete_own on public.item_instances;
create policy item_instances_delete_own on public.item_instances for delete to authenticated using (exists (select 1 from public.characters c where c.id = owner_character_id and c.player_id = auth.uid()));

alter table public.instance_affixes enable row level security;
drop policy if exists instance_affixes_select_own on public.instance_affixes;
create policy instance_affixes_select_own on public.instance_affixes for select to authenticated using (exists (select 1 from public.item_instances ii join public.characters c on c.id = ii.owner_character_id where ii.id = instance_id and c.player_id = auth.uid()));
drop policy if exists instance_affixes_insert_own on public.instance_affixes;
create policy instance_affixes_insert_own on public.instance_affixes for insert to authenticated with check (exists (select 1 from public.item_instances ii join public.characters c on c.id = ii.owner_character_id where ii.id = instance_id and c.player_id = auth.uid()));
drop policy if exists instance_affixes_update_own on public.instance_affixes;
create policy instance_affixes_update_own on public.instance_affixes for update to authenticated using (exists (select 1 from public.item_instances ii join public.characters c on c.id = ii.owner_character_id where ii.id = instance_id and c.player_id = auth.uid())) with check (exists (select 1 from public.item_instances ii join public.characters c on c.id = ii.owner_character_id where ii.id = instance_id and c.player_id = auth.uid()));
drop policy if exists instance_affixes_delete_own on public.instance_affixes;
create policy instance_affixes_delete_own on public.instance_affixes for delete to authenticated using (exists (select 1 from public.item_instances ii join public.characters c on c.id = ii.owner_character_id where ii.id = instance_id and c.player_id = auth.uid()));

alter table public.inventory_items enable row level security;
drop policy if exists inventory_items_select_own on public.inventory_items;
create policy inventory_items_select_own on public.inventory_items for select to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists inventory_items_insert_own on public.inventory_items;
create policy inventory_items_insert_own on public.inventory_items for insert to authenticated with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists inventory_items_update_own on public.inventory_items;
create policy inventory_items_update_own on public.inventory_items for update to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid())) with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));
drop policy if exists inventory_items_delete_own on public.inventory_items;
create policy inventory_items_delete_own on public.inventory_items for delete to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()));

alter table public.character_equipment enable row level security;
drop policy if exists character_equipment_select_own on public.character_equipment;
create policy character_equipment_select_own on public.character_equipment for select to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()) and exists (select 1 from public.item_instances ii join public.characters c2 on c2.id = ii.owner_character_id where ii.id = item_instance_id and c2.player_id = auth.uid()));
drop policy if exists character_equipment_insert_own on public.character_equipment;
create policy character_equipment_insert_own on public.character_equipment for insert to authenticated with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()) and exists (select 1 from public.item_instances ii join public.characters c2 on c2.id = ii.owner_character_id where ii.id = item_instance_id and c2.player_id = auth.uid()));
drop policy if exists character_equipment_update_own on public.character_equipment;
create policy character_equipment_update_own on public.character_equipment for update to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()) and exists (select 1 from public.item_instances ii join public.characters c2 on c2.id = ii.owner_character_id where ii.id = item_instance_id and c2.player_id = auth.uid())) with check (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()) and exists (select 1 from public.item_instances ii join public.characters c2 on c2.id = ii.owner_character_id where ii.id = item_instance_id and c2.player_id = auth.uid()));
drop policy if exists character_equipment_delete_own on public.character_equipment;
create policy character_equipment_delete_own on public.character_equipment for delete to authenticated using (exists (select 1 from public.characters c where c.id = character_id and c.player_id = auth.uid()) and exists (select 1 from public.item_instances ii join public.characters c2 on c2.id = ii.owner_character_id where ii.id = item_instance_id and c2.player_id = auth.uid()));
