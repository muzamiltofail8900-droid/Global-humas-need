# WORLDHUB

WORLDHUB is a local-first web/PWA prototype for exploring business, learning, careers, travel, technology and community categories.

## Open and install

- The website entry point is `index.html`.
- The PWA manifest is `manifest.webmanifest`; the icon is `icon.svg`.
- The offline service worker is `sw.js`.
- Serve the repository over HTTPS to use PWA installation and offline caching. On Android Chrome, use the browser's Install app / Add to Home screen option when available.

## Current working features

- Responsive dashboard and category search/filter.
- Business notes, listing drafts and contact notes stored locally in the current browser.
- Local note deletion.
- Basic offline shell caching and PWA installation prompt support.
- GitHub Actions archive and app validation workflows.

## Important limitations

This is a front-end prototype, not a complete production platform. Local notes do not sync to a server. There is no live user registration/login, cloud database, verified business directory, messaging, admin backend, payment collection, subscriptions, payouts, or native Android APK. No income or earnings are promised. Do not enter passwords, identity numbers, bank details, or other sensitive information into the demo.

## Deploy with GitHub Pages

The deployment workflow is in `.github/workflows/deploy-pages.yml`. The GitHub Pages site must first be enabled for this repository and set to use **GitHub Actions** under repository Settings → Pages → Build and deployment. The connected GitHub integration cannot grant itself the repository's Pages administration permission, so the workflow cannot create that Pages site automatically. Once Pages is enabled, rerun the workflow from the Actions tab.

## Original uploaded archives

The ZIP archives were extracted and checked. They contain earlier starter/PWA prototypes, including a localStorage demo and a basic Supabase profile SQL schema. The archive report is generated in the source-inspection workflow artifact. The earlier ZIP versions are retained as originals; the active root app is the updated `index.html`.

## Security

Never commit passwords, API keys, service-role keys, payment secrets, bank-card details, PINs or OTPs. A real backend, authentication, database, moderation, privacy review and regulated payment setup require separate implementation and testing.
