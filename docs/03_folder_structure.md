# Phase 1 — Folder Structure

Existing workspace is preserved. All mobile work lives in `mobile-app/`.

```
AI_OFFICE_WORKFLOW_COPILOT/
├── README.md, docs/, prompts/, sample_data/, src/, tests/, presentation/   (existing, untouched)
└── mobile-app/                          <- Expo project root (OfficePilot AI)
    ├── app/                             <- Expo Router screens
    │   ├── _layout.tsx                  <- root layout, theme + auth providers
    │   ├── index.tsx                    <- splash / entry redirect
    │   ├── onboarding.tsx
    │   ├── (auth)/login.tsx, register.tsx
    │   └── (tabs)/
    │       ├── dashboard.tsx            <- Module A
    │       ├── meetings.tsx             <- Module B
    │       ├── email.tsx                <- Module C
    │       ├── tasks.tsx                <- Module D
    │       ├── reports.tsx              <- Module E
    │       ├── risk.tsx                 <- Module F
    │       ├── profile.tsx
    │       └── settings.tsx
    ├── src/
    │   ├── components/                  <- cards, badges, buttons, inputs, charts
    │   ├── theme/                       <- colors, spacing, typography (light/dark)
    │   ├── ai/
    │   │   ├── promptLibrary.ts         <- system prompts + JSON schemas per module
    │   │   ├── demoEngine.ts            <- on-device Demo Mode engine (ported logic)
    │   │   ├── liveClient.ts            <- calls Supabase Edge Function (Live AI)
    │   │   ├── validation.ts            <- input + output validation, grounding rules
    │   │   └── types.ts                 <- shared AI result types
    │   ├── services/                    <- supabase client, auth, data services
    │   ├── store/                       <- Zustand stores (auth, tasks, settings/mode)
    │   └── data/sampleData.ts           <- fictional Demo Mode seed data
    ├── supabase/
    │   ├── schema.sql                   <- tables + indexes
    │   ├── rls_policies.sql             <- Row Level Security
    │   └── functions/ai-proxy/          <- Edge Function (server-side LLM call)
    ├── __tests__/                       <- 30+ test cases (Jest)
    ├── assets/                          <- icon, splash, adaptive icon
    ├── docs/                            <- phase docs, changelog, status, test report
    ├── app.json                         <- Expo config (name: OfficePilot AI)
    ├── eas.json                         <- EAS build profiles (APK preview / AAB production)
    ├── .env.example                     <- variable names only, no secrets
    └── package.json
```
