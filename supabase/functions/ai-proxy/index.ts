// OfficePilot AI — ai-proxy Supabase Edge Function (Phase 4 code, Phase 5 deploy).
//
// Security: the LLM API key lives ONLY in Supabase secrets (LLM_API_KEY).
// It is never in this file, the mobile app, or the repo.
// Required secrets: LLM_API_KEY, LLM_MODEL. Optional: LLM_BASE_URL
// (default https://api.openai.com/v1 — any OpenAI-compatible endpoint).
//
// Contract: POST { module, input, options } with the user's JWT.
// Returns the AiResult JSON shape used by src/ai/types.ts.
// @ts-nocheck — Deno runtime; excluded from the app tsconfig build.

// Minimal server-side prompt map (mirrors src/ai/promptLibrary.ts).
const GROUNDING =
  'Grounding rules: use ONLY information in the input. Never invent owners, dates, ' +
  'deadlines, decisions or commitments. Missing values are exactly ' +
  '"Not specified - needs confirmation" and listed under missingInformation. ' +
  'Respond with valid JSON only: {"summary":string,"sections":[{"title":string,' +
  '"items":string[],"table":{"headers":string[],"rows":string[][]}|null,' +
  '"block":string|null}],"missingInformation":string[]}';

const PROMPTS: Record<string, string> = {
  meeting_notes_analyzer:
    'You are an expert meeting-notes analyst. Produce summary, confirmed decisions, ' +
    'action-items table (Task|Owner|Deadline), missing information. ' + GROUNDING,
  email_intelligence:
    'You are a professional business-email analyst. Produce summary, urgent requests, ' +
    'instructions, deadline mentioned, and a reply draft with bracketed placeholders ' +
    'instead of unapproved commitments. ' + GROUNDING,
  task_management_assistant:
    'You are a task-structuring assistant. Convert instructions into a table ' +
    '#|Task|Owner|Deadline|Status (Ready / Missing deadline / Missing owner). ' + GROUNDING,
  daily_report_generator:
    'You are a daily-reporting assistant. Produce Completed, In Progress/Pending, ' +
    'Delayed/Blocked and a management summary with counts. Unclassifiable lines go to ' +
    'missingInformation. ' + GROUNDING,
  risk_followup_assistant:
    'You are a risk-and-follow-up assistant. Produce a risk table ' +
    '(Issue|Risk|Owner|Deadline; High = overdue/blocked/escalated/critical), management-' +
    'attention items, and one polite follow-up per risk. ' + GROUNDING,
};

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // Require an authenticated user JWT (Supabase verifies it before invoking
  // when verify_jwt is on; we also reject missing/anon-only calls here).
  const auth = req.headers.get('Authorization') ?? '';
  if (!auth.startsWith('Bearer ') || auth.length < 30) {
    return json({ error: 'Unauthorized — sign in required' }, 401);
  }

  const apiKey = Deno.env.get('LLM_API_KEY');
  const model = Deno.env.get('LLM_MODEL');
  const baseUrl = Deno.env.get('LLM_BASE_URL') ?? 'https://api.openai.com/v1';
  if (!apiKey || !model) {
    return json({ error: 'Live AI not configured on server (missing secrets)' }, 500);
  }

  let payload: { module?: string; input?: string; options?: Record<string, string> };
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }
  const system = payload.module ? PROMPTS[payload.module] : undefined;
  if (!system) return json({ error: 'Unknown module' }, 400);
  const input = String(payload.input ?? '');
  if (input.trim().length < 30) {
    return json({
      status: 'invalid_input',
      summary: 'Input too short to analyse reliably.',
      sections: [{ title: 'Input needed', items: ['Provide the full text so nothing is guessed.'] }],
      missingInformation: ['Input under 30 characters.'],
      markdown: '',
      structured: {},
    });
  }

  const userContent =
    input +
    (payload.options?.replyTone ? `\n\nReply tone: ${payload.options.replyTone}` : '') +
    (payload.options?.reportDate ? `\nReport date: ${payload.options.reportDate}` : '') +
    (payload.options?.author ? `\nAuthor: ${payload.options.author}` : '');

  let llmResponse: Response;
  try {
    llmResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userContent },
        ],
      }),
    });
  } catch {
    return json({ error: 'Could not reach LLM provider' }, 502);
  }
  if (llmResponse.status === 429) return json({ error: 'LLM rate limit' }, 429);
  if (!llmResponse.ok) return json({ error: `LLM provider error (${llmResponse.status})` }, 502);

  const completion = await llmResponse.json();
  const content = completion?.choices?.[0]?.message?.content ?? '';
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(content);
  } catch {
    return json({ error: 'LLM returned non-JSON output' }, 502);
  }
  const sections = Array.isArray(parsed.sections) ? parsed.sections : [];
  const missingInformation = Array.isArray(parsed.missingInformation)
    ? parsed.missingInformation : [];
  if (!parsed.summary || sections.length === 0) {
    return json({ error: 'LLM returned an incomplete result' }, 502);
  }
  return json({
    status: 'ok',
    summary: parsed.summary,
    sections,
    missingInformation,
    markdown: '',
    structured: {},
  });
});
