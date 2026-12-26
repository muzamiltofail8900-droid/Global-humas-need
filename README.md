### Homepage navigation cleanup — 26 December 2026
- Removed the complete `Business & Productivity` and `Community & Workspace` dropdown menus from the homepage navigation; browser tests assert both remain absent.
- Bumped the service-worker shell cache to `worldhub-cache-v91` so returning visitors receive the updated navigation.

# WORLDHUB

## Professional integration review
- Six-track review: [docs/INTEGRATION-REVIEW.md](docs/INTEGRATION-REVIEW.md).
- Homepage SEO now includes canonical, Open Graph, Twitter and JSON-LD metadata.
- Public crawler discovery files: `sitemap.xml` and `robots.txt`.
- Partner and SEO assets are included in the multi-host build and route smoke-test configuration.

WORLDHUB is an early-stage web/PWA platform for exploring business, learning, careers, travel, technology and community categories.

## Live website

- GitHub Pages: https://muzamiltofail8900-droid.github.io/Global-humas-need/
- Supabase-hosted fallback: https://fhwtjzvlnusexvuqbcek.supabase.co/functions/v1/worldhub-web/
- Latest GitHub Pages deployment status is tracked in the repository Actions page; see the latest successful deployment run for the current commit.

## Global Services Hub

- The main dashboard provides one workspace for people worldwide to discover and open online services, business software, learning resources, cloud tools, communications and WORLDHUB's own workspaces.
- Search the available service catalogue by name or category, open official provider websites, and use WORLDHUB modules in the same dashboard.
- External provider websites remain operated by their owners. Some providers block embedded views or require their own sign-in, subscriptions, regional availability or age requirements.
- A directory entry or outbound link is not a live integration. Account connections require each provider's official API/OAuth approval, user consent, secure server-side credentials, applicable terms and testing. WORLDHUB does not copy proprietary software or bypass provider access controls.

## Open and install

- Help and support: `support.html` provides troubleshooting, prototype limitations and a public issue-tracker route. It is not a staffed private support channel.

- Website entry point: `index.html`.
- PWA manifest: `manifest.webmanifest`; icon: `icon.svg`.
- Offline service worker: `sw.js`.
- Open the HTTPS website in a supported browser. On Android Chrome, use the browser's Install app / Add to Home screen option when available.
- Android debug APK is available from the GitHub Actions artifact `WORLDHUB-Android-Packages` in the successful Android build workflow. It is a fresh-install debug build, not a signed production release.

## Unified Work Suites hub

- The main dashboard and Tools menu include a Unified Work Suites workspace.
- The hub groups existing WORLDHUB starter modules into Business & Enterprise, Documents & Productivity, Customer & Team Collaboration, and Research, Data & Web.
- Official Zoho One, Google Workspace, Notion and Bitrix24 links are outbound links, not connected integrations. Users need their own provider accounts.
- WORLDHUB starter modules are not equivalent to full commercial ERP, spreadsheet, document-editing or CRM suites. External private data is not copied into WORLDHUB.
- Future provider connections must use official APIs, documented authorization and each provider's terms and rate limits.

## Current implemented features

- Responsive dashboard and category search/filter.
- Local business and contact notes stored in the current browser.
- Supabase email/password sign-up, sign-in, sign-out, and secure self-service account deletion with fresh password verification and server-side cleanup of associated cloud records.
- Private listing drafts, moderation queue and admin approval/rejection using trusted `app_metadata.role = admin`.
- Private member messaging and community report review, protected by row-level security; listing reports use an in-page form designed to work in mobile browsers and Android WebView.
- NASA Astronomy Picture of the Day and Near-Earth Object summaries through NASA's public API.
- World Bank GDP and population indicators and a selected historical-indicator explorer.
- Basic offline shell caching and PWA installation prompt support.
- WORLDHUB Enterprise Suite starter: editable browser-based spreadsheet with common range formulas and CSV export; local inventory manager; local sales/order register; double-entry journal voucher and trial balance; official SAP, Odoo, ERPNext, Microsoft Excel and Google Sheets product links.
- WORLDHUB Operations Center (`operations.html`): professional module-first dashboard with live local-record KPIs, searchable tool navigation, and click-to-open workspaces for CRM contacts, sales invoices, expenses, HR attendance, project tasks, pricing/margins, inventory, procurement/purchase orders, HR leave, budget planning and fixed assets. Includes CSV exports, local JSON backup/restore, and optional manual per-user cloud backup/restore for Operations Center records. Cloud backup is not automatic or real-time.
- GitHub Actions workflows for Pages deployment, Android builds and archive/app validation.

## Important limitations — not production complete

- Supabase authentication, listing moderation and messaging require end-to-end testing with real test accounts. The current listing, message, profile and report tables have no user-generated rows yet.
- Business and contact notes remain local to each browser; this is not a verified business directory.
- The historical-data explorer queries selected World Bank series on demand; it is not a complete mirrored global database.
- The Android debug APK is for testing and uses a debug signing certificate. It is not a signed production APK. The release AAB build output has not been signed with a production upload key or submitted to Google Play. Physical-device installation and acceptance testing remain outstanding.
- Spreadsheet and ERP starter records remain local to the current browser/device. Operations Center records are also local by default; its optional cloud backup is manual, per-user and only for the Operations Center record set. It is not real-time sync or a shared multi-user company database. Dashboard KPIs are calculated from the current browser's local records and update after records are saved; they do not represent a shared company-wide database. Invoice and expense registers do not automatically post to the general ledger, reconcile bank statements, calculate tax, run payroll or move money. These modules are starter tools, not a replacement for SAP, Microsoft Excel desktop or a production ERP. AI provider connectivity and external ERP OAuth/API integrations are not yet implemented.
- There is no live payment collection, subscription billing, or payout integration. The separate payment sandbox only simulates order states locally and never moves money. No income or earnings are promised.
- Public launch requires a complete privacy policy, support contact, abuse-reporting, moderation, reliability and security review. Account deletion is implemented but still needs end-to-end testing with a dedicated test account. Device-only notes remain on the device and are not deleted with the cloud account. Do not enter passwords, identity numbers, bank details, card details, PINs or OTPs into demo fields.

## Deployment

- Supabase Edge Function `worldhub-web` is active at version 59 and serves the current dashboard, Operations Center, WorkHub, Enterprise OS, Integration Review, health diagnostics, support, privacy notice, PWA manifest, icon, sitemap, robots.txt and service worker. The public `/health` and `/api/status` routes provide service diagnostics. The source builder regenerates embedded pages from the canonical repository files.
- The one-click System Check at `health.html` tests GitHub Pages assets and the corresponding Supabase-hosted routes.
- The service-worker app-shell cache is currently `worldhub-cache-v111`; it includes the Integration Review page and preserves unrelated caches on the same origin.
- The 26 Dec 2026 workspace design refresh standardizes tool title bars, card surfaces, KPI tiles, form controls, table readability and mobile overflow handling across the main dashboard, Operations Center, WorkHub and Enterprise OS. This is a presentation update; it does not create missing third-party integrations or convert local-first modules into a shared production ERP.
- The homepage exposes the registered workspace routes through categorized navigation. The `New & Updated · Release 01` menu contains exactly ten entries. The official provider directory contains 213 outbound website links; the separate directory total of 223 includes ten WORLDHUB workspaces.
- Latest fully verified release checks for commit `3070bdacb8d26eb48f5bfdd0f41c953bc066b427` (26 December 2026):
  - [GitHub Pages deployment run 51991900016](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51991900016)
  - [App validation run 51991899911](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51991899911)
  - [Website quality checks run 51991899836](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51991899836)
  - [Archive validation run 51991899861](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51991899861)

- Previous hosted release checks for commit `c2dd3e57065a3d5e5e5219379405d2d7bc9173ac` (26 December 2026):
  - [Deploy WORLDHUB everywhere run 51990695309](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51990695309)
  - [App validation run 51990695292](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51990695292)
  - [Website quality checks run 51990695315](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51990695315)
  - [Archive validation run 51990695336](https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/runs/51990695336)

These successful CI runs verify only the steps that actually ran. They do not replace physical-device testing, dedicated test-account testing, production signing, privacy-policy approval or Google Play review. Supabase project health and security/performance checks currently report no issues; the active Edge Function version is verified separately.

See [Google Play release checklist](docs/PLAY-STORE-RELEASE-CHECKLIST.md) for the remaining production gates.

## Supabase

The active `worldhub-web` Edge Function is at:
https://fhwtjzvlnusexvuqbcek.supabase.co/functions/v1/worldhub-web/

Supabase security, performance and health checks are complete. 13 unused-index notices are informational and may be expected while tables have little activity. All current public application tables have row-level security enabled. Keep service-role and secret keys server-side; only publishable keys may be used in public clients. Configure the Supabase Auth Site URL and allowed redirect URLs for the final HTTPS domain before public sign-up.

## Android build

The workflow `.github/workflows/build-android.yml` runs `assembleDebug bundleRelease`, checks both generated archives and uploads the `WORLDHUB-Android-Packages` artifact. The debug APK is the direct-install file. The AAB is a Play Store package source, not a direct-install APK; production signing and Play Store publishing are not configured.

## Security

Never commit passwords, API keys, service-role keys, payment secrets, bank-card details, PINs or OTPs. Real payment processing requires a regulated provider integration, server-side verification, compliance review and secure merchant configuration.


### Account deletion endpoint

- Function: `worldhub-delete-account` (active, version 2).
- Endpoint: `https://fhwtjzvlnusexvuqbcek.supabase.co/functions/v1/worldhub-delete-account`.
- Requires a freshly re-authenticated user session (last sign-in within five minutes), and performs server-side cleanup before deleting the authenticated user.
- Never expose the service-role key in the browser. The endpoint validates the caller's bearer token and uses the server-side secret only inside the Edge Function.
- Account deletion is irreversible. Test only with dedicated test accounts. The app does not delete device-only local notes.


## Global commerce marketplace

The public marketplace supports moderated product, service and business listings with category, city, country, optional price/currency and a secure HTTPS website link. Sellers save private drafts and submit them for moderator review; only approved listings are public. Buyers can search/filter the directory, save listings, report concerns and contact sellers through WORLDHUB messaging when the seller has a public username.

The marketplace is a discovery and enquiry platform. Checkout, escrow, shipping fulfilment, seller payouts, tax handling and payment processing are not active. Do not represent a listing as verified, a sale as completed, or a payment as collected unless separately confirmed by the relevant authorised provider. The commerce metadata migration is tracked at `supabase/migrations/20261226175135_global_commerce_listing_metadata.sql`.
