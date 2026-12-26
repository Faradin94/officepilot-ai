/**
 * Live AI client (Phase 4 architecture; enabled in Phase 5 once the owner
 * creates a Supabase project and sets server secrets).
 *
 * The app NEVER holds an LLM API key. It POSTs {module, input, options} to
 * the Supabase Edge Function `ai-proxy`, which holds the key server-side.
 *
 * Honesty rule: on any failure this returns status:'error' with a clear
 * message. It NEVER silently falls back to Demo Mode output.
 */
import type { AiModuleId, AiResult, AiRunOptions } from './types';
import { checkResultSanity } from './validation';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export function isLiveConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function errorResult(module: AiModuleId, message: string): AiResult {
  return {
    module,
    mode: 'live',
    status: 'error',
    summary: message,
    sections: [{ title: 'Live AI unavailable', items: [message] }],
    missingInformation: [],
    markdown: `## Live AI unavailable\n\n${message}`,
    structured: {},
  };
}

export async function runLiveModule(
  module: AiModuleId,
  input: string,
  options: AiRunOptions = {},
): Promise<AiResult> {
  if (!isLiveConfigured()) {
    return errorResult(
      module,
      'Live AI is not configured yet. It needs a Supabase project and a server-side API key ' +
        '(Phase 5 setup). Demo Mode remains available — no demo output was substituted.',
    );
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 30000);
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-proxy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY as string,
        Authorization: `Bearer ${options.accessToken ?? SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({
        module,
        input,
        options: {
          replyTone: options.replyTone,
          reportDate: options.reportDate,
          author: options.author,
        },
      }),
      signal: controller.signal,
    });
    if (response.status === 401) {
      return errorResult(module, 'Live AI rejected the request (401). Please sign in again.');
    }
    if (response.status === 429) {
      return errorResult(module, 'Live AI rate limit reached (429). Please wait and try again.');
    }
    if (!response.ok) {
      return errorResult(module, `Live AI server error (${response.status}). Please try again later.`);
    }
    const data = (await response.json()) as Partial<AiResult>;
    const result: AiResult = {
      module,
      mode: 'live',
      status: data.status === 'invalid_input' ? 'invalid_input' : 'ok',
      summary: data.summary ?? '',
      sections: data.sections ?? [],
      missingInformation: data.missingInformation ?? [],
      markdown: data.markdown ?? '',
      structured: data.structured ?? {},
    };
    const problems = checkResultSanity(result);
    if (problems.length) {
      return errorResult(module, `Live AI returned an invalid result: ${problems.join(' ')}`);
    }
    return result;
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    return errorResult(
      module,
      aborted
        ? 'Live AI request timed out. Check your connection and try again.'
        : 'Could not reach Live AI (network error). Check your connection and try again.',
    );
  } finally {
    clearTimeout(timeout);
  }
}
