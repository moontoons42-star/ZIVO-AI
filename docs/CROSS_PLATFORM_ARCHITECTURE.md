# ZIVO AI — Cross-platform architecture

## Product decision

ZIVO remains one product in one GitHub repository. It will share one UI system, domain logic, API contract, local-data model and visual identity. Platform-specific projects are packaging and native-integration layers, not separate products.

## Target platforms

| Target | Delivery | Primary technology |
|---|---|---|
| Web | Responsive website | Existing HTML/CSS/JavaScript frontend |
| Installable web app | PWA | Web App Manifest + Service Worker |
| Android | APK/AAB | Capacitor |
| iOS/iPadOS | App | Capacitor |
| Windows 10/11 | Installer | Tauri 2 |
| macOS | App bundle/DMG | Tauri 2 |
| Linux | AppImage/DEB/RPM as practical | Tauri 2 |

Capacitor is the mobile wrapper because it is designed to add native mobile capabilities to an existing web app. Tauri is the desktop wrapper because it supports the major desktop operating systems and can host an HTML/CSS/JavaScript frontend.

Official references:
- Capacitor: https://capacitorjs.com/docs
- Capacitor existing web app setup: https://capacitorjs.com/docs/getting-started
- Tauri: https://v2.tauri.app/start/
- Tauri prerequisites: https://v2.tauri.app/start/prerequisites/

## Current baseline — do not mistake this for the target state

- The production UI is currently a large root `index.html` file.
- `worker.js` embeds the exact same UI in `HOME_HTML`; this duplication is required by the current Worker serving approach.
- `wrangler.jsonc` serves only the dedicated `public/` asset directory. Do not expose the repository root as public assets.
- The Worker dynamically serves `/manifest.webmanifest`, `/icon.svg` and `/sw.js`.
- The current service worker caches a minimal application shell and navigation fallback. It deliberately does not cache `/api/*` or `/mcp`.
- Existing IndexedDB/local browser storage is device-local. It is not cross-device cloud synchronisation.
- The current repository does not yet contain a complete npm app build, Capacitor native projects or Tauri desktop projects.

## Target repository layout

Migrate gradually; do not move or delete the current production entry points in the first step.

```text
ZIVO-AI/
├── apps/
│   ├── web/                 # Shared web entry/build output
│   ├── mobile/              # Capacitor configuration and native projects
│   └── desktop/             # Tauri configuration and Rust shell
├── packages/
│   ├── ui/                  # Shared design system and components
│   ├── core/                # Chat, projects, files and domain logic
│   ├── storage/             # Storage interfaces and adapters
│   ├── offline/             # Queue, sync and connectivity state
│   └── platform/            # Capability detection and native adapters
├── backend/
│   └── worker.js            # Existing Cloudflare Worker (migration later)
├── public/                  # Explicitly public static assets only
├── scripts/
├── docs/
├── index.html               # Keep until migration is validated
├── worker.js                # Keep embedded HOME_HTML exactly in sync
└── wrangler.jsonc
```

The names above describe the destination architecture. Directories should be created only when their first real module or platform project is ready.

## Platform adapter contract

Shared application code must not call browser-only or native-only APIs directly from feature logic. Introduce a small capability layer with adapters for:
- persistent key/value preferences
- conversation and project database
- file selection and file access
- camera and microphone
- notifications
- app lifecycle and connectivity
- share/export
- secure secrets storage

The web adapter uses browser APIs and IndexedDB. Capacitor and Tauri adapters use supported native plugins only where required. Every capability must report whether it is supported; unavailable features must be disabled or explained, not shown as fake working buttons.

## Backend boundary

Keep one Cloudflare Worker API for all clients. The web, mobile and desktop clients use the same validated API contracts. Do not embed AI provider secrets in any client bundle.

The backend currently has Workers AI through the `AI` binding and static assets through `ASSETS`. Preserve these bindings and the optional `OPENAI_API_KEY` secret. Do not introduce Supabase.

Cross-device synchronisation is not enabled merely by adding native wrappers. It requires authentication, per-user ownership checks, durable storage, versioning and conflict handling. Design and test those before enabling sync.

## Migration rules

1. Keep the deployed Worker and root `index.html` operational during extraction.
2. Extract one small shared module at a time and test it before moving the next.
3. Keep the embedded Worker HTML byte-for-byte equal to the canonical web HTML until the deployment architecture no longer requires embedding.
4. Keep platform wrappers thin; business logic belongs in shared packages.
5. Use one version number and one release record across platforms.
6. Build and test each platform on its appropriate CI runner.
7. Never claim a platform build is installable until the generated artifact has been opened and tested on that platform.
