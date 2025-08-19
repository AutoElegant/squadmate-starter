-- PostgreSQL schema for SquadMate

create table users (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nickname text,
  lang text default 'ru',
  country text,
  timezone text,
  faceit_id text unique,
  avatar_url text
);

create table faceit_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  elo int,
  level int,
  region text,
  kdr numeric(6,2),
  winrate numeric(5,2),
  hs numeric(5,2)
);

create table faceit_stats (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references faceit_profiles(id) on delete cascade,
  per_map_stats jsonb,
  matches_total int
);

create table preferences (
  user_id uuid primary key references users(id) on delete cascade,
  t_roles jsonb not null,        -- [{role:'IGL', prio:1}, ...]
  ct_positions jsonb not null,   -- { 'de_mirage': {...}, ... }
  elo_min int,
  elo_max int,
  languages jsonb,
  active_hours jsonb,
  servers jsonb
);

create table teams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete set null,
  title text,
  level_band_low int,
  level_band_high int,
  created_at timestamptz not null default now()
);

create table team_members (
  team_id uuid references teams(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  role text,
  faceit_level int,
  primary key(team_id, user_id)
);

create table team_snapshots (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  created_at timestamptz not null default now(),
  members jsonb not null
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  to_user uuid references users(id) on delete cascade,
  role text,
  status text check (status in ('pending','accepted','declined','expired')) default 'pending',
  snapshot_id uuid references team_snapshots(id),
  created_at timestamptz not null default now()
);

create table swipes (
  id uuid primary key default gen_random_uuid(),
  from_user uuid references users(id) on delete cascade,
  to_user uuid references users(id) on delete cascade,
  type text check (type in ('pass','invite')),
  created_at timestamptz not null default now()
);

create table chats (
  id uuid primary key default gen_random_uuid(),
  type text check (type in ('team','dm')),
  team_id uuid references teams(id) on delete cascade,
  members jsonb not null,
  created_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats(id) on delete cascade,
  sender_id uuid references users(id) on delete set null,
  text text,
  attachments jsonb,
  read_by jsonb,
  created_at timestamptz not null default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  from_user uuid references users(id),
  target_user uuid references users(id),
  reason text,
  status text default 'open',
  created_at timestamptz not null default now()
);

create table blocks (
  blocker uuid references users(id),
  blocked uuid references users(id),
  primary key(blocker, blocked)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text,
  payload jsonb,
  seen boolean default false,
  created_at timestamptz not null default now()
);

create index on teams(level_band_low, level_band_high);


-- Telegram linkage for users
alter table users add column if not exists telegram_id text unique;

create index if not exists idx_team_members_levels on team_members(faceit_level);
