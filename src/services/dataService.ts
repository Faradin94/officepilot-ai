/**
 * Data service (Phase 5): tasks CRUD + saving AI results to Supabase.
 *
 * Privacy is enforced twice: Row Level Security in the database, and an
 * explicit user_id filter on every query here. When Supabase is not
 * configured or nobody is signed in, calls return an honest error result
 * instead of pretending to save.
 */
import type { AiModuleId, AiResult } from '@/ai/types';

import { NOT_CONFIGURED_ERROR, isSupabaseConfigured, supabase } from './supabaseClient';

export type ServiceResult<T> = { ok: boolean; data?: T; error?: string };

export type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  owner_name: string | null;
  deadline_text: string | null;
  deadline_date: string | null;
  status: 'pending' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  source_module: string | null;
  created_at: string;
  updated_at: string;
};

export type NewTask = {
  title: string;
  ownerName?: string;
  deadlineText?: string;
  deadlineDate?: string | null;
  status?: TaskRow['status'];
  priority?: TaskRow['priority'];
  sourceModule?: string;
};

async function requireUserId(): Promise<{ userId: string } | { error: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: NOT_CONFIGURED_ERROR };
  const { data, error } = await supabase.auth.getSession();
  if (error) return { error: error.message };
  const userId = data.session?.user?.id;
  if (!userId) return { error: 'Not signed in — data is kept locally in Demo Mode.' };
  return { userId };
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------
export async function listTasks(): Promise<ServiceResult<TaskRow[]>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { data, error } = await supabase!
    .from('tasks')
    .select('*')
    .eq('user_id', auth.userId)
    .order('created_at', { ascending: false });
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: (data ?? []) as TaskRow[] };
}

export async function createTask(task: NewTask): Promise<ServiceResult<TaskRow>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { data, error } = await supabase!
    .from('tasks')
    .insert({
      user_id: auth.userId,
      title: task.title,
      owner_name: task.ownerName ?? null,
      deadline_text: task.deadlineText ?? null,
      deadline_date: task.deadlineDate ?? null,
      status: task.status ?? 'pending',
      priority: task.priority ?? 'medium',
      source_module: task.sourceModule ?? null,
    })
    .select('*')
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as TaskRow };
}

export async function updateTask(
  id: string,
  patch: Partial<NewTask>,
): Promise<ServiceResult<TaskRow>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const row: Record<string, unknown> = {};
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.ownerName !== undefined) row.owner_name = patch.ownerName;
  if (patch.deadlineText !== undefined) row.deadline_text = patch.deadlineText;
  if (patch.deadlineDate !== undefined) row.deadline_date = patch.deadlineDate;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.priority !== undefined) row.priority = patch.priority;
  if (patch.sourceModule !== undefined) row.source_module = patch.sourceModule;
  const { data, error } = await supabase!
    .from('tasks')
    .update(row)
    .eq('id', id)
    .eq('user_id', auth.userId)
    .select('*')
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as TaskRow };
}

export async function deleteTask(id: string): Promise<ServiceResult<null>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { error } = await supabase!
    .from('tasks')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.userId);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: null };
}

// ---------------------------------------------------------------------------
// Saving AI results
// ---------------------------------------------------------------------------
const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export async function saveMeetingAnalysis(
  rawNotes: string,
  result: AiResult,
  title?: string,
): Promise<ServiceResult<{ meetingId: string }>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { data, error } = await supabase!
    .from('meetings')
    .insert({
      user_id: auth.userId,
      title: title ?? null,
      raw_notes: rawNotes,
      summary: result.summary,
      decisions: asArray(result.structured.decisions),
      missing_information: result.missingInformation,
    })
    .select('id')
    .single();
  if (error) return { ok: false, error: error.message };
  const meetingId = (data as { id: string }).id;
  const items = asArray(result.structured.actionItems) as {
    task: string; owner: string; deadline: string;
  }[];
  if (items.length > 0) {
    const { error: itemsError } = await supabase!
      .from('meeting_action_items')
      .insert(
        items.map((t) => ({
          meeting_id: meetingId,
          user_id: auth.userId,
          task: t.task,
          owner_name: t.owner,
          deadline_text: t.deadline,
          status: 'pending',
        })),
      );
    if (itemsError) return { ok: false, error: itemsError.message };
  }
  return { ok: true, data: { meetingId } };
}

export async function saveEmailDraft(
  result: AiResult,
  subject?: string,
): Promise<ServiceResult<{ id: string }>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { data, error } = await supabase!
    .from('email_drafts')
    .insert({
      user_id: auth.userId,
      subject: subject ?? null,
      summary: result.summary,
      urgent_requests: asArray(result.structured.urgentRequests),
      instructions: asArray(result.structured.instructions),
      reply_draft:
        typeof result.structured.suggestedReply === 'string'
          ? result.structured.suggestedReply
          : null,
    })
    .select('id')
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: { id: (data as { id: string }).id } };
}

export async function saveReport(
  result: AiResult,
  reportType: 'daily' | 'weekly' = 'daily',
  reportDate?: string,
): Promise<ServiceResult<{ id: string }>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { data, error } = await supabase!
    .from('reports')
    .insert({
      user_id: auth.userId,
      report_type: reportType,
      report_date: reportDate ?? new Date().toISOString().slice(0, 10),
      completed: asArray(result.structured.completed),
      pending: asArray(result.structured.pending),
      delayed: asArray(result.structured.delayed),
      management_summary: result.summary,
    })
    .select('id')
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: { id: (data as { id: string }).id } };
}

export async function logAiActivity(
  module: AiModuleId,
  input: string,
  result: AiResult,
): Promise<ServiceResult<null>> {
  const auth = await requireUserId();
  if ('error' in auth) return { ok: false, error: auth.error };
  const { error } = await supabase!.from('ai_activity_history').insert({
    user_id: auth.userId,
    module,
    mode: result.mode,
    input_preview: input.slice(0, 200),
    result: {
      status: result.status,
      summary: result.summary,
      sections: result.sections,
      missingInformation: result.missingInformation,
      structured: result.structured,
    },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: null };
}

/**
 * Fire-and-forget persistence after an AI run (Phase 5 UI wiring).
 * Saves the module-specific record + activity log when signed in.
 * Failures are swallowed by design: saving must never block or break the
 * result screen. Returns false when nothing was saved (demo/not configured).
 */
export async function persistAiResult(
  module: AiModuleId,
  input: string,
  result: AiResult,
): Promise<boolean> {
  try {
    if (result.status !== 'ok') return false;
    if (module === 'meeting_notes_analyzer') await saveMeetingAnalysis(input, result);
    else if (module === 'email_intelligence') await saveEmailDraft(result);
    else if (module === 'daily_report_generator') await saveReport(result);
    const logged = await logAiActivity(module, input, result);
    return logged.ok;
  } catch {
    return false;
  }
}
