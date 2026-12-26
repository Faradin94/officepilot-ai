# OfficePilot AI — Supabase Setup Guide (for the owner)

Simple steps. Total time: about 10 minutes. Cost: **₹0** (free tier).
You do NOT need a credit card for the Supabase free tier.

## Step 1 — Create your free Supabase project
1. Go to **https://supabase.com** and sign up (GitHub or email).
2. Click **New project**.
3. Name it `officepilot-ai`, set a strong database password (save it in
   your password manager — you will rarely need it), pick the region
   closest to India (e.g. Mumbai / Singapore), and create the project.
4. Wait 1–2 minutes while it provisions.

## Step 2 — Create the tables
1. In your project, open **SQL Editor** (left sidebar) → **New query**.
2. Open `supabase/schema.sql` from this repo, copy everything, paste, **Run**.
3. You should see "Success. No rows returned".

## Step 3 — Turn on security (Row Level Security)
1. New query again.
2. Copy everything from `supabase/rls_policies.sql`, paste, **Run**.
3. This makes every user see only their own data.

## Step 4 — Connect the app
1. In Supabase: **Project Settings → API**.
2. Copy **Project URL** and the **anon public** key.
3. In `mobile-app/`, copy `.env.example` to a new file named `.env` and fill:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Restart the app (`npx expo start`) or rebuild. Settings screen will now
   show **Connected** instead of "Not configured — Demo Mode".

## Step 5 — Register and test
1. Open the app → Register with your name, email and password.
2. If email confirmation is on (Supabase default), confirm from your inbox,
   then log in. (You can turn confirmation off under
   **Authentication → Providers → Email** while testing.)
3. Add a task, run a meeting analysis — they now save to your account.

## Step 6 — Verify privacy (RLS) yourself
1. Register a **second** account with a different email.
2. Log in as the second user: the task list must be **empty** — none of the
   first user's tasks, meetings or reports are visible.
3. That is Row Level Security working.

## Optional — Live AI (real LLM)
Follow `supabase/functions/ai-proxy/README.md`: deploy the Edge Function and
set `LLM_API_KEY` as a **server secret**. The key never goes in the app.
Note: the LLM provider may charge per use — only do this when you decide.

## Security warnings ⚠️
- **Never** put the `service_role` key in the app, in `.env`, or in GitHub.
  It bypasses all security. The app only uses the **anon public** key,
  which is safe because Row Level Security protects the data.
- Never put an LLM/OpenAI API key in the app — only in Supabase secrets.
- `.env` is git-ignored. Keep it that way.
