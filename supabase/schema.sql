-- Rise Chronicles: Phase 2 database (NOT run yet).
-- Mirrors lib/schema/story.ts. Text that a visitor reads is stored as
-- jsonb {"en": "...", "bn": "..."} exactly like the JSON content files.
--
-- Run once in the Supabase SQL editor, then set DATA_SOURCE=supabase.
-- Security: visitors (anon role) can READ content and can only INSERT
-- into subscribers and poll_votes. They can never read emails or edit rows.

create extension if not exists citext;

-- Keeps updated_at fresh on every update.
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- A {en, bn?} text value: English is required, Bangla optional.
create or replace function public.is_localized_text(v jsonb) returns boolean
language sql immutable as $$
  select jsonb_typeof(v) = 'object'
     and jsonb_typeof(v -> 'en') = 'string'
     and length(trim(v ->> 'en')) > 0
     and (v ? 'bn' is false or jsonb_typeof(v -> 'bn') = 'string')
$$;

-- ───────────── Categories ─────────────
create table if not exists public.categories (
  id          text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label       jsonb not null check (public.is_localized_text(label)),
  description jsonb not null check (public.is_localized_text(description)),
  object      text  not null,
  position    int   not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

insert into public.categories (id, label, description, object, position) values
  ('classic-literature', '{"en":"Classic Literature","bn":"ক্লাসিক সাহিত্য"}', '{"en":"Plays, novels and short stories that people still talk about."}', 'book-cover', 1),
  ('money-mindset',      '{"en":"Money & Mindset","bn":"টাকা ও মানসিকতা"}',   '{"en":"Big ideas about money, habits and thinking, made simple."}',   'coin-stack', 2),
  ('life-lessons',       '{"en":"Life Lessons","bn":"জীবনের শিক্ষা"}',        '{"en":"Stories that teach you something you can use tomorrow."}',      'light-bulb', 3)
on conflict (id) do nothing;

-- ───────────── Stories ─────────────
create table if not exists public.stories (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         jsonb not null check (public.is_localized_text(title)),
  author        jsonb not null check (public.is_localized_text(author)),
  category_id   text not null references public.categories(id) on update cascade,
  color         text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  object        text not null check (object ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  published_at  date not null,
  public_domain boolean not null default false,
  hook          jsonb not null check (public.is_localized_text(hook)),
  summary       jsonb not null check (public.is_localized_text(summary)),
  question      jsonb not null check (public.is_localized_text(question)),
  -- {"text":{en,bn?},"speaker":{en,bn?}?,"source":"..."?}; only for public-domain works
  quote         jsonb check (quote is null or public.is_localized_text(quote -> 'text')),
  featured      boolean not null default false,
  seo           jsonb,  -- {"title"?: "...", "description"?: "..."}
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint quote_only_public_domain check (quote is null or public_domain)
);
create index if not exists stories_published_at_idx on public.stories (published_at desc);
create index if not exists stories_category_idx on public.stories (category_id);

-- ───────────── Lessons (3–5 per story) ─────────────
create table if not exists public.story_lessons (
  id         uuid primary key default gen_random_uuid(),
  story_id   uuid not null references public.stories(id) on delete cascade,
  position   int  not null check (position between 1 and 5),
  title      jsonb not null check (public.is_localized_text(title)),
  body       jsonb not null check (public.is_localized_text(body)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (story_id, position)
);

-- ───────────── Characters (novels/plays) or key ideas (non-fiction) ─────────────
create table if not exists public.story_characters (
  id          uuid primary key default gen_random_uuid(),
  story_id    uuid not null references public.stories(id) on delete cascade,
  kind        text not null default 'character' check (kind in ('character', 'key_idea')),
  position    int  not null,
  name        jsonb not null check (public.is_localized_text(name)),        -- character name / idea title
  description jsonb not null check (public.is_localized_text(description)), -- who they are / idea body
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (story_id, kind, position)
);

-- ───────────── Videos (long + Shorts, English + Bangla) ─────────────
create table if not exists public.story_videos (
  id           uuid primary key default gen_random_uuid(),
  story_id     uuid not null references public.stories(id) on delete cascade,
  position     int  not null default 0,
  youtube_id   text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title        text not null,
  format       text not null check (format in ('long', 'short')),
  language     text not null default 'en' check (language in ('en', 'bn')),
  duration_sec int  check (duration_sec > 0),
  thumbnail    text not null,
  published_at date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists story_videos_story_idx on public.story_videos (story_id);

-- ───────────── Study-notes subscribers ─────────────
create table if not exists public.subscribers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(name) between 1 and 120),
  email      citext not null unique check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  source     text,
  locale     text not null default 'en' check (locale in ('en', 'bn')),
  confirmed  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────── Poll: vote for the next story ─────────────
create table if not exists public.poll_options (
  poll_id    text not null,
  option_id  text not null,
  label      jsonb not null check (public.is_localized_text(label)),
  object     text,
  position   int  not null default 0,
  is_open    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (poll_id, option_id)
);

insert into public.poll_options (poll_id, option_id, label, object, position) values
  ('next-story-1', 'macbeth',             '{"en":"Macbeth","bn":"ম্যাকবেথ"}',                       'crown',          1),
  ('next-story-1', 'animal-farm',         '{"en":"Animal Farm","bn":"অ্যানিমেল ফার্ম"}',             'little-house',   2),
  ('next-story-1', '1984',                '{"en":"1984","bn":"১৯৮৪"}',                               'brain',          3),
  ('next-story-1', 'old-man-and-the-sea', '{"en":"The Old Man and the Sea","bn":"দ্য ওল্ড ম্যান অ্যান্ড দ্য সি"}', 'treasure-chest', 4)
on conflict do nothing;

create table if not exists public.poll_votes (
  id         uuid primary key default gen_random_uuid(),
  poll_id    text not null,
  option_id  text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (poll_id, option_id) references public.poll_options(poll_id, option_id)
);
create index if not exists poll_votes_poll_idx on public.poll_votes (poll_id);

-- Public totals without exposing individual vote rows.
create or replace view public.poll_results with (security_invoker = false) as
  select o.poll_id, o.option_id, count(v.id)::int as votes
  from public.poll_options o
  left join public.poll_votes v on v.poll_id = o.poll_id and v.option_id = o.option_id
  group by o.poll_id, o.option_id;

-- ───────────── updated_at triggers ─────────────
do $$
declare t text;
begin
  foreach t in array array['categories','stories','story_lessons','story_characters','story_videos','subscribers','poll_options','poll_votes']
  loop
    execute format('drop trigger if exists %I_updated_at on public.%I', t, t);
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ───────────── Row-level security ─────────────
alter table public.categories       enable row level security;
alter table public.stories          enable row level security;
alter table public.story_lessons    enable row level security;
alter table public.story_characters enable row level security;
alter table public.story_videos     enable row level security;
alter table public.subscribers      enable row level security;
alter table public.poll_options     enable row level security;
alter table public.poll_votes       enable row level security;

-- Content: anyone can read (published stories only).
create policy "public read categories" on public.categories for select using (true);
create policy "public read stories" on public.stories for select using (is_published);
create policy "public read lessons" on public.story_lessons for select
  using (exists (select 1 from public.stories s where s.id = story_id and s.is_published));
create policy "public read characters" on public.story_characters for select
  using (exists (select 1 from public.stories s where s.id = story_id and s.is_published));
create policy "public read videos" on public.story_videos for select
  using (exists (select 1 from public.stories s where s.id = story_id and s.is_published));
create policy "public read poll options" on public.poll_options for select using (true);

-- Subscribers and votes: insert-only. No select/update/delete policy = denied.
create policy "anyone can subscribe" on public.subscribers for insert to anon, authenticated
  with check (confirmed = false);
create policy "anyone can vote on open polls" on public.poll_votes for insert to anon, authenticated
  with check (exists (select 1 from public.poll_options o
                      where o.poll_id = poll_votes.poll_id and o.option_id = poll_votes.option_id and o.is_open));

grant select on public.poll_results to anon, authenticated;
