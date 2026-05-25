create extension if not exists "pgcrypto";

create type public.node_kind as enum (
  'character',
  'event',
  'place',
  'object',
  'mystery'
);

create type public.node_spoiler_status as enum (
  'safe',
  'uncertain',
  'spoiler_hidden'
);

create type public.edge_line_style as enum (
  'solid',
  'dashed',
  'dotted'
);

create type public.edge_direction as enum (
  'none',
  'one_way',
  'two_way'
);

create type public.edge_confidence as enum (
  'confirmed',
  'theory',
  'unknown'
);

create type public.edge_spoiler_status as enum (
  'safe',
  'hidden_until_episode'
);

create type public.board_visibility as enum (
  'private',
  'share_link'
);

create type public.board_view_type as enum (
  'freeform',
  'timeline',
  'family_tree',
  'theory_tree'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  show_title text not null,
  current_season integer not null default 1 check (current_season >= 0),
  current_episode integer not null default 1 check (current_episode >= 0),
  description text not null default '',
  spoiler_settings jsonb not null default jsonb_build_object(
    'allowedYears', jsonb_build_array(),
    'blockedKeywords', jsonb_build_array(
      'death',
      'father',
      'mother',
      'son',
      'daughter',
      'wife',
      'husband',
      'twist',
      'reveal',
      'ending',
      'family tree',
      'explained',
      'wiki',
      'spoiler'
    ),
    'spoilerSafeMode', true
  ),
  visibility public.board_visibility not null default 'private',
  share_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.nodes (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  type public.node_kind not null default 'character',
  name text not null,
  actor_name text,
  year_era text,
  image_url text,
  notes text not null default '',
  tags text[] not null default '{}',
  color text not null default '#d9a441',
  spoiler_status public.node_spoiler_status not null default 'safe',
  position_x double precision not null default 0,
  position_y double precision not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.edges (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  source_node_id uuid not null references public.nodes(id) on delete cascade,
  target_node_id uuid not null references public.nodes(id) on delete cascade,
  relationship_type text not null default 'mystery',
  label text not null default '',
  color text not null default '#c2410c',
  line_style public.edge_line_style not null default 'solid',
  direction public.edge_direction not null default 'one_way',
  confidence public.edge_confidence not null default 'unknown',
  spoiler_status public.edge_spoiler_status not null default 'safe',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (source_node_id <> target_node_id)
);

create table public.image_assets (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  node_id uuid references public.nodes(id) on delete set null,
  image_url text not null,
  thumbnail_url text,
  source_url text,
  source_domain text,
  title text,
  approved_by_user boolean not null default false,
  safety_flags jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.board_views (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  name text not null,
  type public.board_view_type not null default 'freeform',
  viewport jsonb not null default '{}'::jsonb,
  layout_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index boards_owner_id_idx on public.boards(owner_id);
create index boards_share_token_idx on public.boards(share_token) where share_token is not null;
create index nodes_board_id_idx on public.nodes(board_id);
create index nodes_year_era_idx on public.nodes(board_id, year_era);
create index edges_board_id_idx on public.edges(board_id);
create index image_assets_board_id_idx on public.image_assets(board_id);
create index board_views_board_id_idx on public.board_views(board_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_boards_updated_at before update on public.boards
for each row execute function public.set_updated_at();

create trigger set_nodes_updated_at before update on public.nodes
for each row execute function public.set_updated_at();

create trigger set_edges_updated_at before update on public.edges
for each row execute function public.set_updated_at();

create trigger set_board_views_updated_at before update on public.board_views
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.boards enable row level security;
alter table public.nodes enable row level security;
alter table public.edges enable row level security;
alter table public.image_assets enable row level security;
alter table public.board_views enable row level security;

create policy "Users can read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can read own boards"
on public.boards for select
using (auth.uid() = owner_id);

create policy "Users can create own boards"
on public.boards for insert
with check (auth.uid() = owner_id);

create policy "Users can update own boards"
on public.boards for update
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Users can delete own boards"
on public.boards for delete
using (auth.uid() = owner_id);

create policy "Anyone can read shared boards"
on public.boards for select
using (visibility = 'share_link' and share_token is not null);

create policy "Users can read nodes on own boards"
on public.nodes for select
using (exists (
  select 1 from public.boards b
  where b.id = nodes.board_id and b.owner_id = auth.uid()
));

create policy "Users can manage nodes on own boards"
on public.nodes for all
using (exists (
  select 1 from public.boards b
  where b.id = nodes.board_id and b.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.boards b
  where b.id = nodes.board_id and b.owner_id = auth.uid()
));

create policy "Anyone can read nodes on shared boards"
on public.nodes for select
using (exists (
  select 1 from public.boards b
  where b.id = nodes.board_id
    and b.visibility = 'share_link'
    and b.share_token is not null
));

create policy "Users can read edges on own boards"
on public.edges for select
using (exists (
  select 1 from public.boards b
  where b.id = edges.board_id and b.owner_id = auth.uid()
));

create policy "Users can manage edges on own boards"
on public.edges for all
using (exists (
  select 1 from public.boards b
  where b.id = edges.board_id and b.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.boards b
  where b.id = edges.board_id and b.owner_id = auth.uid()
));

create policy "Anyone can read edges on shared boards"
on public.edges for select
using (exists (
  select 1 from public.boards b
  where b.id = edges.board_id
    and b.visibility = 'share_link'
    and b.share_token is not null
));

create policy "Users can manage image assets on own boards"
on public.image_assets for all
using (exists (
  select 1 from public.boards b
  where b.id = image_assets.board_id and b.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.boards b
  where b.id = image_assets.board_id and b.owner_id = auth.uid()
));

create policy "Anyone can read image assets on shared boards"
on public.image_assets for select
using (exists (
  select 1 from public.boards b
  where b.id = image_assets.board_id
    and b.visibility = 'share_link'
    and b.share_token is not null
));

create policy "Users can manage board views on own boards"
on public.board_views for all
using (exists (
  select 1 from public.boards b
  where b.id = board_views.board_id and b.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.boards b
  where b.id = board_views.board_id and b.owner_id = auth.uid()
));

create policy "Anyone can read board views on shared boards"
on public.board_views for select
using (exists (
  select 1 from public.boards b
  where b.id = board_views.board_id
    and b.visibility = 'share_link'
    and b.share_token is not null
));

insert into storage.buckets (id, name, public)
values ('board-images', 'board-images', true)
on conflict (id) do nothing;

create policy "Users can upload images for owned boards"
on storage.objects for insert
with check (
  bucket_id = 'board-images'
  and exists (
    select 1 from public.boards b
    where b.id::text = split_part(name, '/', 1)
      and b.owner_id = auth.uid()
  )
);

create policy "Users can update images for owned boards"
on storage.objects for update
using (
  bucket_id = 'board-images'
  and exists (
    select 1 from public.boards b
    where b.id::text = split_part(name, '/', 1)
      and b.owner_id = auth.uid()
  )
)
with check (
  bucket_id = 'board-images'
  and exists (
    select 1 from public.boards b
    where b.id::text = split_part(name, '/', 1)
      and b.owner_id = auth.uid()
  )
);

create policy "Users can delete images for owned boards"
on storage.objects for delete
using (
  bucket_id = 'board-images'
  and exists (
    select 1 from public.boards b
    where b.id::text = split_part(name, '/', 1)
      and b.owner_id = auth.uid()
  )
);
