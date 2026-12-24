# WORLDHUB backend security review — 24 December 2026

## Scope and evidence

Reviewed the configured Supabase project using read-only schema, policy and advisor checks. This is a configuration review, not a penetration test or proof of end-to-end security.

## Results

- Supabase Security Advisor: no current security lint findings.
- Supabase Health Advisor: no current health lint findings.
- All six exposed `public` tables have Row Level Security enabled: `data_sources`, `listings`, `messages`, `profiles`, `reports`, and `saved_items`.
- The `data_sources` table contains 46 rows. The five user-data tables currently contain zero rows, so real-user workflows have not yet been demonstrated against populated production-like data.
- Reviewed the policies for ownership checks and privileged moderation. Admin decisions use the trusted `app_metadata.role` JWT claim, not user-editable profile metadata.
- The current policies restrict message reads to sender/recipient, saved items to their owner, and profile updates to the profile owner. Public usernames are discoverable by design.
- Eight unused-index notices are informational. Do not drop indexes solely because the project currently has little user traffic; reassess after representative usage.

## Remaining launch blockers

1. There is no privacy policy page or published policy URL in the repository. The operator's legal identity, support contact, data retention/deletion commitments, and applicable jurisdictional disclosures must be supplied and reviewed before publishing a truthful policy.
2. End-to-end tests with dedicated accounts are still required for signup/email confirmation, sign-in/out, profile/username visibility, listings, saved items, messages, reports, moderation and account deletion.
3. The application currently has no in-app account deletion flow. Decide and implement a user-facing deletion process, including the associated Auth user and user-owned rows, before public launch where required.
4. Confirm Supabase Auth Site URL and allowed redirect URLs match the final public HTTPS domain.
5. Confirm exact data collection, processors and retention practices from the live Supabase project and third-party services before completing store Data safety declarations.
6. Production signing, device testing and Google Play review remain separate required steps.

## Important scope notes

- No database schema or access policy was changed during this review.
- No user records were created, read, or modified.
- No payment processing or payout feature was tested; the product must not claim to collect or transfer money.
- The current unused-index findings are not evidence of a security vulnerability.

## Current Supabase documentation note

Supabase's 2026 changelog says new public-schema tables are no longer automatically exposed through the Data API by default. This review made no new table and did not change API exposure. Continue to verify explicit grants and RLS together whenever adding future tables.
