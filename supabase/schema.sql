create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key,
  email text unique,
  display_name text,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  bio text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email,
        display_name = coalesce(public.profiles.display_name, excluded.display_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default timezone('utc', now())
);

insert into public.categories (name, description)
values
  ('Games', 'Interactive play, challenges, or score-based experiences'),
  ('Productivity', 'Task, planning, or workflow helpers'),
  ('Education', 'Learning, teaching, or practice tools'),
  ('Creative', 'Art, music, storytelling, or expressive interfaces'),
  ('Utilities', 'Practical helpers and lightweight tools'),
  ('Storytelling', 'Narrative or scene-based experiences'),
  ('Data Visualization', 'Charts, dashboards, or visual exploration'),
  ('Experimental', 'Concepts that do not fit a primary category')
on conflict (name) do nothing;

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text,
  instructions text,
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'approved', 'rejected', 'archived')),
  primary_category text check (primary_category in ('Games', 'Productivity', 'Education', 'Creative', 'Utilities', 'Storytelling', 'Data Visualization', 'Experimental')),
  tags text[] not null default '{}',
  summary text,
  current_version_id uuid,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.work_drafts (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null unique references public.works(id) on delete cascade,
  title text not null,
  description text,
  instructions text,
  html text not null default '',
  css text not null default '',
  js text not null default '',
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.work_versions (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  version_number integer not null,
  status text not null check (status in ('pending_review', 'approved', 'rejected', 'superseded', 'pruned')),
  source_mode text not null check (source_mode in ('editor', 'upload', 'restore')),
  submission_notes text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  html text not null default '',
  css text not null default '',
  js text not null default '',
  approved_at timestamptz,
  rejected_at timestamptz,
  superseded_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (work_id, version_number)
);

alter table public.works
  drop constraint if exists works_current_version_id_fkey;

alter table public.works
  add constraint works_current_version_id_fkey
  foreign key (current_version_id) references public.work_versions(id) on delete set null;

create table if not exists public.work_ai_classifications (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null unique references public.works(id) on delete cascade,
  primary_category text not null check (primary_category in ('Games', 'Productivity', 'Education', 'Creative', 'Utilities', 'Storytelling', 'Data Visualization', 'Experimental')),
  tags text[] not null default '{}',
  summary text not null,
  moderation_notes text,
  confidence numeric(3,2),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (work_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.work_views (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  viewer_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.ai_advice_sessions (
  id uuid primary key default gen_random_uuid(),
  work_id uuid references public.works(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  prompt text not null,
  response text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approve', 'reject', 'hide_comment', 'unhide_comment')),
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists works_status_idx on public.works(status);
create index if not exists works_author_idx on public.works(author_id);
create index if not exists work_versions_work_status_idx on public.work_versions(work_id, status);
create index if not exists comments_work_idx on public.comments(work_id, created_at);
create index if not exists work_views_work_idx on public.work_views(work_id, created_at);
create index if not exists reports_work_idx on public.reports(work_id, created_at);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists works_updated_at on public.works;
create trigger works_updated_at before update on public.works
for each row execute procedure public.set_updated_at();

drop trigger if exists work_ai_classifications_updated_at on public.work_ai_classifications;
create trigger work_ai_classifications_updated_at before update on public.work_ai_classifications
for each row execute procedure public.set_updated_at();

create or replace function public.viewer_role()
returns text
language sql
stable
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_teacher()
returns boolean
language sql
stable
as $$
  select coalesce(public.viewer_role() in ('teacher', 'admin'), false)
$$;

create or replace function public.promote_user_by_email(target_email text, next_role text)
returns void
language plpgsql
security definer
as $$
begin
  update public.profiles
  set role = next_role
  where email = target_email;
end;
$$;

create or replace view public.works_catalog as
select
  w.id,
  w.title,
  w.slug,
  w.description,
  w.status,
  w.primary_category,
  w.tags,
  w.summary,
  w.author_id,
  p.display_name as author_name,
  coalesce((select count(*) from public.likes l where l.work_id = w.id), 0)::int as like_count,
  coalesce((select count(*) from public.comments c where c.work_id = w.id and c.is_hidden = false), 0)::int as comment_count,
  coalesce((select count(*) from public.work_views v where v.work_id = w.id), 0)::int as view_count,
  w.published_at,
  w.created_at,
  w.updated_at,
  w.current_version_id
from public.works w
join public.profiles p on p.id = w.author_id;

alter table public.profiles enable row level security;
alter table public.works enable row level security;
alter table public.work_drafts enable row level security;
alter table public.work_versions enable row level security;
alter table public.work_ai_classifications enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.work_views enable row level security;
alter table public.reports enable row level security;
alter table public.ai_advice_sessions enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.categories enable row level security;

drop policy if exists "public can view categories" on public.categories;
create policy "public can view categories" on public.categories
for select using (true);

drop policy if exists "public can view approved works" on public.works;
create policy "public can view approved works" on public.works
for select using (status = 'approved' or author_id = auth.uid() or public.is_teacher());

drop policy if exists "owners can insert works" on public.works;
create policy "owners can insert works" on public.works
for insert with check (author_id = auth.uid());

drop policy if exists "owners can update works" on public.works;
create policy "owners can update works" on public.works
for update using (author_id = auth.uid() or public.is_teacher())
with check (author_id = auth.uid() or public.is_teacher());

drop policy if exists "owners and teachers can view drafts" on public.work_drafts;
create policy "owners and teachers can view drafts" on public.work_drafts
for select using (
  exists (
    select 1 from public.works w
    where w.id = work_id and (w.author_id = auth.uid() or public.is_teacher())
  )
);

drop policy if exists "owners can upsert drafts" on public.work_drafts;
create policy "owners can upsert drafts" on public.work_drafts
for all using (
  exists (
    select 1 from public.works w
    where w.id = work_id and w.author_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.works w
    where w.id = work_id and w.author_id = auth.uid()
  )
);

drop policy if exists "visible versions" on public.work_versions;
create policy "visible versions" on public.work_versions
for select using (
  status = 'approved'
  or exists (
    select 1 from public.works w
    where w.id = work_id and (w.author_id = auth.uid() or public.is_teacher())
  )
);

drop policy if exists "owners and teachers mutate versions" on public.work_versions;
create policy "owners and teachers mutate versions" on public.work_versions
for all using (
  exists (
    select 1 from public.works w
    where w.id = work_id and (w.author_id = auth.uid() or public.is_teacher())
  )
)
with check (
  exists (
    select 1 from public.works w
    where w.id = work_id and (w.author_id = auth.uid() or public.is_teacher())
  )
);

drop policy if exists "view classifications for visible works" on public.work_ai_classifications;
create policy "view classifications for visible works" on public.work_ai_classifications
for select using (
  exists (
    select 1 from public.works w
    where w.id = work_id and (w.status = 'approved' or w.author_id = auth.uid() or public.is_teacher())
  )
);

drop policy if exists "teachers manage classifications" on public.work_ai_classifications;
create policy "teachers manage classifications" on public.work_ai_classifications
for all using (public.is_teacher())
with check (public.is_teacher());

drop policy if exists "authenticated like visible works" on public.likes;
create policy "authenticated like visible works" on public.likes
for select using (true);

drop policy if exists "authenticated manage own likes" on public.likes;
create policy "authenticated manage own likes" on public.likes
for all using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "view comments" on public.comments;
create policy "view comments" on public.comments
for select using (
  not is_hidden
  or user_id = auth.uid()
  or public.is_teacher()
);

drop policy if exists "authenticated create comments" on public.comments;
create policy "authenticated create comments" on public.comments
for insert with check (user_id = auth.uid());

drop policy if exists "authors manage own comments or teachers" on public.comments;
create policy "authors manage own comments or teachers" on public.comments
for update using (user_id = auth.uid() or public.is_teacher())
with check (user_id = auth.uid() or public.is_teacher());

drop policy if exists "authors delete own comments or teachers" on public.comments;
create policy "authors delete own comments or teachers" on public.comments
for delete using (user_id = auth.uid() or public.is_teacher());

drop policy if exists "view own advice" on public.ai_advice_sessions;
create policy "view own advice" on public.ai_advice_sessions
for select using (user_id = auth.uid() or public.is_teacher());

drop policy if exists "create own advice" on public.ai_advice_sessions;
create policy "create own advice" on public.ai_advice_sessions
for insert with check (user_id = auth.uid());

drop policy if exists "authenticated reports" on public.reports;
create policy "authenticated reports" on public.reports
for insert with check (reporter_id = auth.uid());

drop policy if exists "teachers view reports" on public.reports;
create policy "teachers view reports" on public.reports
for select using (public.is_teacher());

drop policy if exists "teachers view moderation actions" on public.moderation_actions;
create policy "teachers view moderation actions" on public.moderation_actions
for select using (public.is_teacher());

drop policy if exists "teachers create moderation actions" on public.moderation_actions;
create policy "teachers create moderation actions" on public.moderation_actions
for insert with check (public.is_teacher());

drop policy if exists "public can view profiles" on public.profiles;
create policy "public can view profiles" on public.profiles
for select using (true);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
for update using (id = auth.uid() or public.is_teacher())
with check (id = auth.uid() or public.is_teacher());

drop policy if exists "view work views as teachers" on public.work_views;
create policy "view work views as teachers" on public.work_views
for select using (public.is_teacher());

drop policy if exists "insert work views" on public.work_views;
create policy "insert work views" on public.work_views
for insert with check (viewer_id = auth.uid() or viewer_id is null);

-- Run this manually after the target user has signed up:
select public.promote_user_by_email('alpacazero000@gmail.com', 'admin');
