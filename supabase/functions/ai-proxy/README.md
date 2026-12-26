# ai-proxy Edge Function — Deploy Guide (Phase 5, owner steps)

Live AI runs server-side so the LLM API key never ships in the app.
Nothing here costs money until the owner adds an LLM key with billing.

## Owner steps (Phase 5)
1. Create a free Supabase project at supabase.com.
2. Install Supabase CLI and link the project:
   `supabase link --project-ref <your-project-ref>`
3. Set secrets (values never go in code or chat):
   ```
   supabase secrets set LLM_API_KEY=<your key>
   supabase secrets set LLM_MODEL=<model name>
   # optional, for OpenAI-compatible providers:
   supabase secrets set LLM_BASE_URL=https://api.openai.com/v1
   ```
4. Deploy: `supabase functions deploy ai-proxy`
5. In the app `.env` (copy from `.env.example`), set
   `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   from Project Settings → API. The anon key is public by design and
   protected by Row Level Security; the LLM key stays server-side.
6. Rebuild the app (EAS) so the env values are bundled, sign in, then
   enable Live AI in Settings.

Until then the app stays in clearly labelled Demo Mode, and Live requests
return an explicit "not configured" error — never silent demo output.
