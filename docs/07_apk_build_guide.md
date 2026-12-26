# Phase 7 — Android APK Build Guide (Expo EAS)

App is build-ready: name **OfficePilot AI**, package `com.officepilot.ai`,
version 1.0.0, custom icon/splash, `eas.json` preview profile = APK.
Build runs on Expo's cloud (free tier) — no Android SDK needed locally.

## Owner steps (one time, ~5 minutes)
1. Go to **https://expo.dev** → **Sign up** (free). Use your own email.
   Verify the email if asked. Do NOT buy any plan — free tier is enough.
2. After login, open **Account settings → Access tokens**
   (https://expo.dev/accounts/[your-username]/settings/access-tokens).
3. Click **Create token**, name it `officepilot-build`, copy the token.
   ⚠️ The token is shown once. Do not paste it in normal chat, WhatsApp,
   or any file. Chippy will give you a secure entry card for it.
4. Tell Chippy: "Expo account ready hai" — he will open the secure card,
   you paste the token there, and the build starts.

## What Chippy runs after that
```bash
# token used only as an environment variable for this build, never saved in files
EXPO_TOKEN=<from secure vault> npx eas-cli build --platform android --profile preview
```
- First build also creates the EAS project + Android keystore on your
  Expo account (managed credentials — keep the account safe; the keystore
  is needed for future updates).
- Free-tier builds queue; the build page shows progress. Chippy will share
  the build link + final APK download link.

## Install on your OnePlus
1. Open the APK link on your phone → download.
2. Tap the file → allow "Install unknown apps" for your browser if asked
   (this is normal for direct APK installs outside Play Store).
3. Install → open **OfficePilot AI** → Continue in Demo Mode → test all
   six modules, light/dark theme, task add/toggle.
4. Send Chippy screenshots of anything that looks wrong vs Template 5.

## Notes
- APK = direct install/demo. Play Store later needs the `production`
  profile (AAB) + a Play Console account (paid, only with your approval).
- Revoke the access token anytime from the same Expo settings page.
