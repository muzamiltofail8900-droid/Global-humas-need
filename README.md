# WORLDHUB

WORLDHUB is a local-first web/PWA prototype for exploring business, learning, careers, travel, technology and community categories.

## Open and install

- The website entry point is `index.html`.
- The PWA manifest is `manifest.webmanifest`; the icon is `icon.svg`.
- The offline service worker is `sw.js`.
- Serve the repository over HTTPS to use PWA installation and offline caching. On Android Chrome, use the browser's Install app / Add to Home screen option when available.

## Current working features

- Responsive dashboard and category search/filter.
- Business notes and contact notes stored locally in the current browser.
- Supabase email/password sign-up, sign-in and sign-out using the publishable key.
- Private cloud listing drafts saved to the authenticated user's account; listings now enter a moderation queue before public approval.
- Admin-only listing approval/rejection and community report review, gated by trusted Supabase `app_metadata.role = admin`.
- Private member messaging using optional public usernames; message rows are protected by row-level security.
- Live NASA Astronomy Picture of the Day and Near-Earth Object summaries using NASA's public API.
- Live World Bank GDP and population indicators for Pakistan and the world.
- World Bank historical-data explorer for selected global indicators, country codes and year ranges (live API queries; not a complete mirrored archive).
- Local note deletion.
- Basic offline shell caching and PWA installation prompt support.
- GitHub Actions archive and app validation workflows.

## Important limitations

This is an early-stage platform, not a complete production service. Supabase authentication and private listing drafts are connected in the interface, but they still require end-to-end testing after HTTPS deployment. Business notes and contact notes remain local to the browser. There is no verified business directory, payment collection, subscriptions, or payouts. An Android WebView project now builds a debug APK and a release AAB in GitHub Actions; the debug APK is for testing, while release signing, physical-device testing, and Play Store publication are not complete. Messaging and moderation are early-stage and require user-acceptance testing. To enable moderation, assign the trusted `role: admin` claim through Supabase Auth user app metadata; never store an admin role in editable user metadata. For Android, the current site is a PWA that can be installed from a supported browser; it is not a signed APK. Configure the Supabase Auth Site URL and allowed redirect URLs for the final HTTPS domain before public sign-up. Keep email confirmation enabled and never expose service-role or secret keys in the browser. No income or earnings are promised. Do not enter passwords, identity numbers, bank details, or other sensitive information into the demo.

## Deploy with GitHub Pages

The deployment workflow is in `.github/workflows/deploy-pages.yml`. The GitHub Pages site must first be enabled for this repository and set to use **GitHub Actions** under repository Settings → Pages → Build and deployment. Older deployment runs may remain queued until cancelled or GitHub Actions capacity/permissions are restored. The connected GitHub integration cannot grant itself the repository's Pages administration permission, so the workflow cannot create that Pages site automatically. Once Pages is enabled, rerun the workflow from the Actions tab.

## Original uploaded archives

The ZIP archives were extracted and checked. They contain earlier starter/PWA prototypes, including a localStorage demo and a basic Supabase profile SQL schema. The archive report is generated in the source-inspection workflow artifact. The earlier ZIP versions are retained as originals; the active root app is the updated `index.html`.

## Security

Never commit passwords, API keys, service-role keys, payment secrets, bank-card details, PINs or OTPs. A real backend, authentication, database, moderation, privacy review and regulated payment setup require separate implementation and testing.


## Current hosted build

The active Supabase Edge Function is `worldhub-web` (Version 12): https://fhwtjzvlnusexvuqbcek.supabase.co/functions/v1/worldhub-web/ . NASA and World Bank feeds are fetched from their public APIs at page load. The historical-data explorer queries selected World Bank country/indicator time series on demand; this is not a complete mirrored historical database. Supabase security, performance and health checks completed; eight informational unused-index notices remain because the application tables have little or no activity. The GitHub Pages deployment runs are currently queued, so use the active Supabase-hosted URL above as the available HTTPS website while Pages deployment is unresolved. The GitHub repository's `main` branch and the hosted Edge Function HTML were checked and match exactly (53,848 characters); the Edge Function is ACTIVE. Real payment processing and payouts are not configured; do not enter bank-card details or payment credentials into this prototype.
