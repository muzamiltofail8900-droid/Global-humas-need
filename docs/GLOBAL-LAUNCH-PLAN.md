# WORLDHUB International Launch Plan

**Release status: Early access / public prototype — not a completed commercial launch.**  
Last reviewed: 26 December 2026.

## Initial rollout markets

1. Pakistan
2. United States
3. United Kingdom
4. United Arab Emirates
5. Singapore
6. Wider international availability after country-specific checks

A publicly reachable website is not proof that every product feature, payment method, or legal obligation is supported in every country.

## What is currently available

- Public responsive website and installable PWA shell.
- Dashboard navigation and category discovery.
- Software directory and outbound links to third-party providers.
- WORLDHUB starter workspaces and browser-local tools.
- Supabase authentication and selected account/community backend features.
- Public information integrations already present in the application.

## Launch blockers — do not advertise as complete

### 1. Commercial payments and payouts
- No production checkout or recurring subscription billing is connected.
- No verified marketplace commission, seller settlement, refund or dispute workflow.
- No payout integration is connected to the owner's bank account.
- Payment sandbox screens are simulations only. Never collect real card details through them.
- Before activation: choose a licensed payment provider available in each target country; complete business/KYC onboarding; implement server-side webhook verification, idempotency, refunds, tax handling and reconciliation; test with provider-approved test accounts.

### 2. International readiness
- Add professionally reviewed translations and a language selector.
- Define supported currencies, locale formatting, time zones and country-specific availability.
- Publish accurate terms, privacy notice, cookie/analytics disclosures and contact/support details.
- Review consumer, marketplace, privacy, tax and data-transfer requirements for each country before offering paid services there.

### 3. Trust, safety and operations
- Complete end-to-end tests for signup, login, account deletion, listing moderation, messaging and reports.
- Verify role-based admin access and row-level security with separate test accounts.
- Add a staffed support process, abuse escalation, incident response and backup/restore drills.
- Run accessibility, mobile-browser, performance and security testing before broad promotion.

### 4. Shared product data and reliability
- Clearly distinguish browser-local starter tools from cloud-synchronised multi-user features.
- Verify that listings, messages, profiles and business records persist correctly across accounts and devices before marketing them as shared services.
- Add monitoring, uptime checks, error reporting, rate limits and documented recovery procedures.

### 5. Mobile app distribution
- The current Android debug build is not a production-signed Play Store release.
- Prepare signing credentials securely, app-store assets, privacy disclosures, release testing and Play Console review.

## Release gates

- [ ] Domain, HTTPS, redirects and production environment configuration verified.
- [ ] Privacy, terms, support and contact pages approved.
- [ ] Authentication, RLS, admin permissions and account deletion independently tested.
- [ ] Core journeys tested on Android, iOS and desktop browsers.
- [ ] Localisation and country availability reviewed for each launch market.
- [ ] Payment provider onboarding and live payment/payout tests completed (only if monetisation is enabled).
- [ ] Monitoring, backups, incident response and support ownership in place.
- [ ] Production Android signing and store review completed (if Android app launch is planned).
- [ ] Public beta feedback reviewed and critical issues resolved.

## Go-to-market sequence

1. Run a small, invitation-based beta with clear prototype/early-access wording.
2. Collect user feedback and fix onboarding, usability and reliability issues.
3. Validate one country and one supported use case at a time.
4. Enable paid services only after provider approval and end-to-end payment testing.
5. Expand to additional countries after legal, support and operational readiness checks.

## Truthful public messaging

Use: “WORLDHUB is an early-access platform for discovering tools, services and workspaces. Features and country availability are evolving.”

Do not claim guaranteed earnings, global payment coverage, fully integrated third-party services, or production-ready enterprise software until those capabilities are implemented and verified.
