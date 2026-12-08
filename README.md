# ZIVO AI

ZIVO AI is a unified AI workspace: conversational assistant, file and image analysis, interactive dashboard studio, coding assistant, and a growing set of productivity tools.

## Live application

- App: https://zivo-ai.moontoons42.workers.dev/
- Repository: https://github.com/moontoons42-star/ZIVO-AI

## Cross-platform direction

ZIVO is being developed as one shared product in this repository. The target delivery strategy is a responsive website/PWA, Capacitor for Android and iOS, and Tauri 2 for Windows, macOS and Linux. The existing Worker and root frontend remain the production baseline during a gradual migration. See [Cross-platform architecture](docs/CROSS_PLATFORM_ARCHITECTURE.md) and [Offline-first specification](docs/OFFLINE_FIRST_SPEC.md).

## Architecture

The currently deployed application is a Cloudflare Worker (worker.js) serving the current web UI (index.html, also embedded in the Worker as HOME_HTML). The repository is being expanded into documented modules and language examples without removing the working deployment.

- Frontend: HTML, CSS, JavaScript; responsive browser UI.
- Backend: Cloudflare Workers.
- AI: Cloudflare Workers AI through the AI binding (env.AI).
- Dashboard: browser-side spreadsheet parsing and interactive charts; Worker analytics API.
- Local persistence: browser local storage.
- Cloud persistence: planned D1/R2 integration; requires resource provisioning and access-control design before storing user data.
- Legacy prototype: backend/main.py is an optional FastAPI experiment, not part of the deployed Worker runtime.

## Deploy

Connect the repository to Cloudflare Workers or deploy with Wrangler:

```bash
npx wrangler deploy
```

The checked-in wrangler.jsonc declares the Workers AI binding and a dedicated public/ assets directory. The Worker serves the main UI directly. Do not change the asset directory to the repository root: that could expose source files and project metadata as public static assets.

## AI configuration

The Worker expects a Cloudflare Workers AI binding named AI, available as env.AI. Configure it in Cloudflare or through the Wrangler configuration. Never put API keys or secrets in source files, frontend code, commits, or chat messages.

The app should use Cloudflare Workers AI as its primary provider. An OpenAI secret is optional and must not be required for basic operation. Provider usage and free-tier limits can change; check the current Cloudflare plan and model catalog before promising unlimited free inference.

## Current capabilities and limitations

- Chat assistant with server-generated date/time context.
- Browser file parsing for supported text, PDF, DOCX, spreadsheet, JSON and image inputs.
- Dashboard generation from tabular data, KPI summaries, charts and local saved dashboards.
- Code assistance across a broad range of programming languages.
- Language examples and a capability catalog are maintained under languages/.

Not yet complete: production authentication, multi-user cloud sync, durable project storage, advanced dashboard drill-down/cross-filtering, secure sandboxed code execution, full app-builder generation, voice, and all listed advanced assistants. These must be implemented and tested before being advertised as finished.

## Security and privacy

- Never commit secrets, tokens, private keys or real user data.
- Validate and limit uploaded file sizes and row counts.
- Treat uploaded files and model output as untrusted input.
- Sanitize rendered Markdown and generated HTML.
- Keep user datasets private; do not send full datasets to external providers unless the user explicitly requests it and the data handling is disclosed.
- Do not execute user code inside the main Worker. Code execution requires isolated, resource-limited runtimes.
- Cloud storage requires authentication, authorization, ownership checks, retention rules and secure object access.

## Repository guide

- worker.js: deployed Worker entry point and current embedded UI.
- index.html: editable UI source; keep synchronized with the embedded HOME_HTML when changing the UI.
- wrangler.jsonc: deployment and binding configuration.
- backend/: legacy Python/FastAPI prototype.
- languages/: language catalog and runnable example programs.
- docs/: architecture, implementation status and security decisions.
- public/: safe-to-publish static assets only.
