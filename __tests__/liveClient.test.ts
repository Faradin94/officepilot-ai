/**
 * Live AI client tests. Fetch is mocked — no real Supabase/LLM is called.
 * Env vars are read at module load, so each scenario re-requires the module.
 */
const INPUT = 'Weekly review notes with enough text to analyse properly here.';

function loadClient(configured: boolean) {
  jest.resetModules();
  if (configured) {
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example-project.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key-not-a-real-secret';
  } else {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@/ai/liveClient') as typeof import('@/ai/liveClient');
}

afterEach(() => {
  jest.restoreAllMocks();
  delete process.env.EXPO_PUBLIC_SUPABASE_URL;
  delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
});

describe('Live AI client (mocked fetch)', () => {
  it('not-configured returns an explicit error, never demo output', async () => {
    const { runLiveModule, isLiveConfigured } = loadClient(false);
    expect(isLiveConfigured()).toBe(false);
    const r = await runLiveModule('meeting_notes_analyzer', INPUT);
    expect(r.status).toBe('error');
    expect(r.mode).toBe('live');
    expect(r.summary).toMatch(/not configured/i);
    expect(r.summary).toMatch(/no demo output was substituted/i);
  });

  it('maps HTTP 429 to a rate-limit error', async () => {
    const { runLiveModule } = loadClient(true);
    global.fetch = jest.fn(async () => ({ status: 429, ok: false })) as unknown as typeof fetch;
    const r = await runLiveModule('email_intelligence', INPUT);
    expect(r.status).toBe('error');
    expect(r.summary).toMatch(/rate limit/i);
  });

  it('maps a network failure to a network error', async () => {
    const { runLiveModule } = loadClient(true);
    global.fetch = jest.fn(async () => {
      throw new Error('socket closed');
    }) as unknown as typeof fetch;
    const r = await runLiveModule('email_intelligence', INPUT);
    expect(r.status).toBe('error');
    expect(r.summary).toMatch(/network error/i);
  });

  it('returns a valid live result labelled mode live', async () => {
    const { runLiveModule } = loadClient(true);
    global.fetch = jest.fn(async () => ({
      status: 200,
      ok: true,
      json: async () => ({
        status: 'ok',
        summary: 'Live summary from server.',
        sections: [{ title: 'Meeting Summary', items: ['Live summary from server.'] }],
        missingInformation: [],
        markdown: '## Meeting Summary\nLive summary from server.',
        structured: {},
      }),
    })) as unknown as typeof fetch;
    const r = await runLiveModule('meeting_notes_analyzer', INPUT);
    expect(r.status).toBe('ok');
    expect(r.mode).toBe('live');
    expect(r.summary).toContain('Live summary');
  });

  it('maps HTTP 401 to a sign-in error', async () => {
    const { runLiveModule } = loadClient(true);
    global.fetch = jest.fn(async () => ({ status: 401, ok: false })) as unknown as typeof fetch;
    const r = await runLiveModule('risk_followup_assistant', INPUT);
    expect(r.status).toBe('error');
    expect(r.summary).toMatch(/sign in/i);
  });
});
