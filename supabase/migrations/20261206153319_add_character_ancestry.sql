alter table public.characters
  add column appearance text not null default 'male' check (appearance in ('male', 'female')),
  add column race_code text not null default 'human' check (race_code in ('human', 'beast', 'spirit')),
  add column bloodline_code text not null default 'common',
  add constraint characters_bloodline_matches_race check (
    bloodline_code = 'common'
    or (race_code, bloodline_code) in (('human', 'sword'), ('beast', 'fox'), ('spirit', 'wood'))
  );
