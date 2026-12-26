-- ============================================================================
-- OfficePilot AI — Row Level Security policies (Phase 5)
-- Run AFTER schema.sql in the Supabase SQL Editor. Safe to re-run.
--
-- Rule: a signed-in user can only ever see/change their OWN rows.
-- There are deliberately NO policies for the anon/public role, so
-- unauthenticated requests get nothing.
-- ============================================================================

-- Enable RLS on every table ---------------------------------------------------
alter table public.profiles             enable row level security;
alter table public.tasks                enable row level security;
alter table public.meetings             enable row level security;
alter table public.meeting_action_items enable row level security;
alter table public.email_drafts         enable row level security;
alter table public.reports              enable row level security;
alter table public.ai_activity_history  enable row level security;

-- profiles: owner is the row itself (id = auth.uid()) -------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (auth.uid() = id);

-- tasks -----------------------------------------------------------------------
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own" on public.tasks
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own" on public.tasks
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own" on public.tasks
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own" on public.tasks
  for delete to authenticated using (auth.uid() = user_id);

-- meetings --------------------------------------------------------------------
drop policy if exists "meetings_select_own" on public.meetings;
create policy "meetings_select_own" on public.meetings
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "meetings_insert_own" on public.meetings;
create policy "meetings_insert_own" on public.meetings
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "meetings_update_own" on public.meetings;
create policy "meetings_update_own" on public.meetings
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "meetings_delete_own" on public.meetings;
create policy "meetings_delete_own" on public.meetings
  for delete to authenticated using (auth.uid() = user_id);

-- meeting_action_items ---------------------------------------------------------
-- Own rows only, AND the parent meeting must also belong to the same user
-- (prevents attaching items to someone else's meeting).
drop policy if exists "meeting_action_items_select_own" on public.meeting_action_items;
create policy "meeting_action_items_select_own" on public.meeting_action_items
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "meeting_action_items_insert_own" on public.meeting_action_items;
create policy "meeting_action_items_insert_own" on public.meeting_action_items
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.meetings m
      where m.id = meeting_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "meeting_action_items_update_own" on public.meeting_action_items;
create policy "meeting_action_items_update_own" on public.meeting_action_items
  for update to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.meetings m
      where m.id = meeting_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "meeting_action_items_delete_own" on public.meeting_action_items;
create policy "meeting_action_items_delete_own" on public.meeting_action_items
  for delete to authenticated using (auth.uid() = user_id);

-- email_drafts -----------------------------------------------------------------
drop policy if exists "email_drafts_select_own" on public.email_drafts;
create policy "email_drafts_select_own" on public.email_drafts
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "email_drafts_insert_own" on public.email_drafts;
create policy "email_drafts_insert_own" on public.email_drafts
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "email_drafts_update_own" on public.email_drafts;
create policy "email_drafts_update_own" on public.email_drafts
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "email_drafts_delete_own" on public.email_drafts;
create policy "email_drafts_delete_own" on public.email_drafts
  for delete to authenticated using (auth.uid() = user_id);

-- reports ----------------------------------------------------------------------
drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own" on public.reports
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "reports_update_own" on public.reports;
create policy "reports_update_own" on public.reports
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reports_delete_own" on public.reports;
create policy "reports_delete_own" on public.reports
  for delete to authenticated using (auth.uid() = user_id);

-- ai_activity_history ------------------------------------------------------------
drop policy if exists "ai_activity_history_select_own" on public.ai_activity_history;
create policy "ai_activity_history_select_own" on public.ai_activity_history
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "ai_activity_history_insert_own" on public.ai_activity_history;
create policy "ai_activity_history_insert_own" on public.ai_activity_history
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "ai_activity_history_update_own" on public.ai_activity_history;
create policy "ai_activity_history_update_own" on public.ai_activity_history
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "ai_activity_history_delete_own" on public.ai_activity_history;
create policy "ai_activity_history_delete_own" on public.ai_activity_history
  for delete to authenticated using (auth.uid() = user_id);
