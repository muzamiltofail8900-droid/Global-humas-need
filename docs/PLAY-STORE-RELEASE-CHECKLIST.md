# WORLDHUB Google Play release checklist

**Release status: NOT PUBLISHED.** Automated compilation and repository checks do not equal a production-ready or Play Store-approved release.

## Verified in CI

- Android debug APK and release AAB build completed in [Android build run 51533706277](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51533706277); this package build still requires a fresh run after the latest app changes.
- Latest app validation passed: [run 51537154526](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51537154526).
- Latest website quality checks passed: [run 51537202205](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51537202205).
- Latest archive validation passed: [run 51537202209](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51537202209).
- GitHub Pages deployment workflow passed: [run 51528433016](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51528433016).

## Required before production upload

- [ ] Install the debug APK on supported physical Android devices and test first launch, navigation, sign-in, sign-out, network loss/recovery, external links, and back navigation.
- [ ] Test Supabase sign-up, email verification, sign-in, session expiry, profile changes, listing creation, moderation, messaging, saved listings, report flows, and account deletion using dedicated test accounts.
- [ ] Review all data collection and third-party network calls. Complete the Play Console Data safety form accurately; do not infer answers from this checklist.
- [ ] Publish a real, accessible privacy policy that identifies the operator, collected data, purposes, retention/deletion practices, third-party processors, and contact route. The policy must match the shipped app and backend configuration.
- [ ] Provide working support/contact details and complete store listing assets, app description, screenshots, and content rating.
- [ ] Complete Play Console app-access instructions for any gated features and provide reviewer-safe test credentials through Play Console's secure mechanism only, if required.
- [x] Implement self-service account deletion with fresh password re-authentication, Android-WebView-compatible in-page confirmation and server-side cleanup of user-owned profiles, listings, saved items, reports and messages. The endpoint is deployed as `worldhub-delete-account` v2. End-to-end deletion testing remains required before release.
- [ ] Confirm target audience, age suitability, ads declaration, permissions, account deletion requirements, and all other Play Console declarations against actual product behavior and current Google policies.
- [ ] Configure a production upload key using a secure, adult-managed process. Never commit the keystore or passwords. The current CI artifact is not confirmed to be signed with a production upload key.
- [ ] Build and verify the production-signed AAB, record its SHA-256 digest, and retain a protected backup of the signing material.
- [ ] Complete the required Play testing track and review process in Play Console; submit for review only after all policy and technical checks pass.
- [ ] Confirm Google approval and public availability before describing WORLDHUB as published.

## Important technical facts

- Application ID: `com.worldhub.app`.
- Version currently configured: `1.0.3` (versionCode `4`).
- Minimum Android SDK: `23`; target SDK: `35`.
- The debug APK uses the separate `com.worldhub.app.fresh` application ID for clean test installation.
- The current workflow compiles `assembleDebug` and `bundleRelease`. A successful build alone does not prove production signing, device compatibility, policy compliance, or store acceptance.
- No live payment collection, subscription billing, or payout transfer is implemented or verified. Do not advertise payment or earnings functionality.

## Account and safety boundary

Play Console ownership, age/eligibility requirements, legal declarations, payment profile and release submission must be handled by an authorized adult account holder. Do not share Google passwords, one-time codes, identity documents, bank credentials, or signing-key passwords in chat or source control.
