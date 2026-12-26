-- ============================================================================
-- OfficePilot AI — Database schema (Phase 5)
-- Run this FIRST in the Supabase SQL Editor, then run rls_policies.sql.
-- Safe to re-run: tables/indexes use IF NOT EXISTS, triggers are recreated.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper: keep updated_at fresh
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- profiles — one row per auth user (id = auth.users.id)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text,
  company text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- tasks — Smart Task Manager
-- owner_name / deadline_text keep the user's own words; the app stores
-- 'Not specified - needs confirmation' when a value was never stated.
-- deadline_date is only set when a real calendar date is known.
-- ----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  owner_name text,
  deadline_text text,
  deadline_date date,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'done')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  source_module text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- meetings + meeting_action_items — Meeting Intelligence
-- ----------------------------------------------------------------------------
create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text,
  raw_notes text,
  summary text,
  decisions jsonb not null default '[]'::jsonb,
  missing_information jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.meeting_action_items (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  task text not null,
  owner_name text,
  deadline_text text,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'done')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- email_drafts — Email Intelligence
-- ----------------------------------------------------------------------------
create table if not exists public.email_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text,
  summary text,
  urgent_requests jsonb not null default '[]'::jsonb,
  instructions jsonb not null default '[]'::jsonb,
  reply_draft text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- reports — Daily Report Generator
-- ----------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  report_type text not null default 'daily'
    check (report_type in ('daily', 'weekly')),
  report_date date,
  completed jsonb not null default '[]'::jsonb,
  pending jsonb not null default '[]'::jsonb,
  delayed jsonb not null default '[]'::jsonb,
  management_summary text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- ai_activity_history — every AI run (demo or live), for history/audit
-- ----------------------------------------------------------------------------
create table if not exists public.ai_activity_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  module text not null,
  mode text not null check (mode in ('demo', 'live')),
  input_preview text,
  result jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Indexes (every user-scoped query filters by user_id, newest first)
-- ----------------------------------------------------------------------------
create index if not exists idx_tasks_user_created
  on public.tasks (user_id, created_at desc);
create index if not exists idx_meetings_user_created
  on public.meetings (user_id, created_at desc);
create index if not exists idx_meeting_action_items_user
  on public.meeting_action_items (user_id);
create index if not exists idx_meeting_action_items_meeting
  on public.meeting_action_items (meeting_id);
create index if not exists idx_email_drafts_user_created
  on public.email_drafts (user_id, created_at desc);
create index if not exists idx_reports_user_created
  on public.reports (user_id, created_at desc);
create index if not exists idx_ai_activity_user_created
  on public.ai_activity_history (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at triggers
-- ----------------------------------------------------------------------------
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Auto-create a profile row when a user registers.
-- full_name comes from signUp options.data.full_name (raw_user_meta_data).
-- SECURITY DEFINER so it can write despite RLS; search_path pinned.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
