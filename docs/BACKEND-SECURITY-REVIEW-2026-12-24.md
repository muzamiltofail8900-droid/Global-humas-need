# WORLDHUB backend security review — corrected 26 December 2026

## Scope and evidence

This is a configuration review based on the recorded Supabase review and current repository files. It is not a penetration test, legal review or proof of end-to-end security.

## Recorded backend results

- Supabase Security Advisor and Health Advisor had no findings at the 24 December 2026 review.
- Six exposed public tables had row-level security enabled: `data_sources`, `listings`, `messages`, `profiles`, `reports` and `saved_items`.
- Admin moderation uses the trusted `app_metadata.role = admin` JWT claim rather than user-editable profile metadata.
- The five user-data tables had no user-generated rows at the recorded review; dedicated-account end-to-end tests therefore remain essential.
- Eight unused-index notices were informational at that review. Do not remove indexes without representative workload evidence.

## Current application facts

- A privacy notice exists at `privacy.html`. It is explicitly a pre-release notice and still requires review and approval by the legal operator.
- A support/help page exists at `support.html`. It links to the public GitHub issue tracker and clearly warns users not to submit confidential information. It is not a staffed private support service and does not provide a guaranteed response time.
- Self-service account deletion is implemented in the application and uses fresh password re-authentication plus the server-side `worldhub-delete-account` function. Dedicated test-account verification remains outstanding.
- Supabase Auth Site URL and allowed redirect URLs must still be checked against the final production domain.
- Device-only notes are not removed by cloud account deletion.
- The app has no live payment collection, subscription billing or payout integration.

## Remaining verification work

1. Test signup, email confirmation, sign-in/out, session expiry and profile visibility with dedicated test accounts.
2. Test listing creation, moderation, saved items, messaging, reports and account deletion across separate accounts.
3. Confirm the live Supabase Auth redirect configuration.
4. Reconcile the privacy notice with actual deployed data flows, processors, retention and deletion practices; obtain operator/legal approval.
5. Supply the legal operator identity, jurisdiction and an appropriate private support contact before commercial public launch.
6. Complete mobile-device, accessibility, performance, incident-response and backup/restore tests.
7. Keep production signing, Play Store review and payment-provider onboarding as separate external release gates.

## Scope limitations

No database schema, access policy, user record or Supabase production setting was changed as part of this documentation correction. This review does not certify compliance, penetration-test security or payment readiness.
