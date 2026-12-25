# WORLDHUB Google Play release checklist

**Release status: NOT PUBLISHED.** Automated compilation and repository checks do not equal a production-ready or Play Store-approved release.

## Verified in CI and backend

- Android debug APK and release AAB compiled and package checks passed: [build run 51539080549](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51539080549). Artifact: `WORLDHUB-Android-Packages` (available until 23 January 2027).
- Website deployment passed, including inline app and service-worker JavaScript syntax checks: [run 51548882211](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51548882211).
- Website structure and JavaScript quality checks passed: [run 51548882182](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51548882182).
- App validation passed, including JavaScript syntax, manifest/PWA checks and pinned-action checks: [run 51548882105](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51548882105).
- ZIP archive validation passed: [run 51548882120](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51548882120).
- The offline service worker caches the app shell, supports offline navigation, and removes only obsolete WORLDHUB cache entries. Its syntax is checked during every Pages deployment.
- Community listing reports now use a mobile-safe in-page form instead of a browser prompt. Automated syntax/structure checks passed; actual report submission still requires end-to-end testing with a dedicated test account.
- Supabase Security Advisor: no findings at last check (24 December 2026).
- Supabase Health Advisor: no findings at last check (24 December 2026).
- Supabase Performance Advisor (latest review, 24 December 2026): 7 informational unused-index notices. These indexes have not been removed because usage should be reviewed over a representative workload before changing production schema.
- Supabase Edge Functions `worldhub`, `worldhub-site`, `worldhub-web`, and `worldhub-delete-account` are ACTIVE.

## Required before production upload

- [ ] Install the debug APK on supported physical Android devices and test first launch, navigation, sign-in, sign-out, network loss/recovery, external links, and back navigation.
- [ ] Test Supabase sign-up, email verification, sign-in, session expiry, profile changes, listing creation, moderation, messaging, saved listings, report flows, and account deletion using dedicated test accounts. Do not test deletion on a real user's account.
- [ ] Review all data collection and third-party network calls. Complete the Play Console Data safety form accurately; do not infer answers from this checklist.
- [ ] Publish a real, accessible privacy policy that identifies the operator, collected data, purposes, retention/deletion practices, third-party processors, and contact route. The current page is explicitly a pre-release notice, not the final approved policy.
- [ ] Provide an operator-approved private support/contact channel and complete store listing assets, app description, screenshots, and content rating. The current `support.html` page links to a public issue tracker only; it is not a staffed private support channel.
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
