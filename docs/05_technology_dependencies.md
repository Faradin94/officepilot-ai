# Phase 1 — Technology Dependency List

Versions pinned at scaffold time (Phase 2) via `create-expo-app` latest stable.

## Core
| Package | Purpose |
|---------|---------|
| expo | Managed React Native platform, EAS builds |
| react, react-native | UI runtime |
| typescript | Type safety across app + AI schemas |
| expo-router | File-based navigation (tabs/stack) |
| react-native-safe-area-context, react-native-screens | Navigation foundations |

## Backend & Auth
| Package | Purpose |
|---------|---------|
| @supabase/supabase-js | Auth + Postgres client (anon key + RLS) |
| @react-native-async-storage/async-storage | Session persistence |
| react-native-url-polyfill | Supabase RN requirement |

## State, UI, Charts
| Package | Purpose |
|---------|---------|
| zustand | Lightweight app state (auth, mode, tasks) |
| react-native-svg | Icons/charts rendering |
| (custom components) | Cards/badges/buttons built in-house for premium SaaS look — no heavy UI kit lock-in |

## Device Features
| Package | Purpose |
|---------|---------|
| expo-clipboard | Copy AI outputs |
| expo-sharing / expo-file-system | Export reports/drafts |
| expo-status-bar, expo-splash-screen | Splash + status bar theming |

## Dev & Test
| Package | Purpose |
|---------|---------|
| jest, jest-expo, @testing-library/react-native | 30+ test cases |
| eslint, prettier | Code quality |
| eas-cli (dev/global) | Android APK/AAB cloud builds |

## External Accounts (owner-owned, free tiers)
- **Expo account** — EAS builds (Phase 7).
- **Supabase project** — auth/database/Edge Function (Phase 5).
- **LLM API key** (optional, Live AI only) — stored in Supabase secrets, never in app.
