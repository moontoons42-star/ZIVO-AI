# ZIVO AI master-upgrade status

Last updated: 2026-12-09

## Product constraints
- Free-first implementation; no Supabase dependency and no paid app-builder dependency.
- One shared web/PWA codebase is the current target. Native Android and desktop packaging must not be claimed until built and tested.
- Professional ChatGPT-style workspace with Dark and Light visual themes; System Default is an OS-following mode, not a third theme. Steel-blue/graphite palette, no purple.
- Local-first storage. Normal chats persist; Incognito is ephemeral and must not enter history, projects, backups, or memory.
- No decorative-only controls or capability claims without a working implementation.

## Implemented in this upgrade branch
- Desktop Settings category navigation and mobile category-list/detail/back navigation.
- Thirteen Settings categories (About grouped under Account; Developer control panel grouped under Code Studio).
- Dark/Light dashboard theme selector and steel-blue chart palette. System Default continuously follows OS color-scheme changes and the dashboard selector shows the resolved mode.
- Worker chat streaming via Workers AI SSE; the frontend already consumes partial response chunks and now receives a streamed Worker response.
- Image generation through Workers AI FLUX.1 schnell; reference-image editing through FLUX.2 Klein 4B with up to four resized references.
- AI dashboard planning from dataset field profiles; validated title, layout, category/measure fields, chart types and insights are applied to the dashboard. Chart values remain calculated from the uploaded data in the browser.
- Worker request-stream size limits, strict JSON request-object validation, and regression coverage for the new endpoints.
- Cloudflare preview AI binding configured; the previous wrangler preview binding failure is addressed.
- Worker-embedded HTML remains synchronized with index.html.

## Current storage and workspace boundary
- Main chat history, pin/archive/rename/delete, search, local profile and explicitly saved local memories.
- IndexedDB-backed workspace data for history, images, library files, and project files; data remains local to the browser/device unless separately exported.
- Projects and project instructions/files; Library file attachment path; Images, Dashboard Studio and Code Studio surfaces.
- Incognito session isolation and explicit provider/infrastructure retention notice.
- PWA manifest and service-worker shell routes. This is an installable web app, not a native Android/desktop package.

## Release gaps that must remain visible
- Browser Live Talk currently uses browser speech recognition and speech synthesis. This is not the requested provider-backed, full-duplex streaming Live Talk. The Worker has an optional Realtime client-secret endpoint, but it remains disabled unless both OPENAI_API_KEY and ENABLE_PAID_REALTIME=true are configured. Even if a provider key exists, the feature stays off by default. The OpenAI Realtime API is usage-billed, so it is deliberately not enabled in the free-first setup.
- Standalone web research is not complete because no search-provider binding is configured. Web Search and Deep Research marketplace cards are visibly disabled, commands explain the missing provider, and the Worker rejects explicit web-search requests instead of returning fabricated sources. Do not claim source-backed browsing/citations until a real provider is integrated.
- Current dashboard renderer supports up to eight prompt-selected modules: bar, line/area, doughnut, pie, scatter (two numeric fields), radar, polar area, heatmap, table and KPI. It supports one-, two-, three- and four-column layouts, KPIs and a dataset preview. Arbitrary custom JavaScript chart types and unrestricted layout authoring are not implemented.
- Current chat file parsing supports PDF, DOCX, PPTX, RTF, ODT/ODS/ODP, XLS/XLSX/CSV, JSON, common text/code formats, and PNG/JPEG/WEBP/GIF images. It does not yet cover every file type (for example legacy DOC and legacy binary PPT).
- Cloud account authentication, cross-device cloud sync, remote execution, team/organization accounts, and native Android/desktop packaging are not production-complete.
- Device/browser testing, accessibility testing, storage quota/recovery tests, and production deployment checks remain required.

## Cost boundary
- Workers AI currently includes 10,000 Neurons per day at no charge. Usage above that on a Workers Paid account is billed at published per-model rates; this is not unlimited free generation. FLUX.2 Klein 4B is priced per input/output image tile. Check account usage before scaling image generation.
- Official pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/

## Current branch checks
- Frontend and Worker embedded HTML must remain byte-for-byte synchronized.
- Worker JavaScript syntax, source validator, chat regression tests, streaming, image-generation, dashboard-planning, Settings and privacy tests run in the repository check command.
- Cloudflare preview builds need previews.ai.binding = AI because the configured preview deploy command is wrangler preview.
- Settings foundation and follow-up upgrades were merged to main (PR #44, PR #46 and PR #47). The production Worker build succeeded at commit 23e2a2c5acef842cdcd4388fc24117b0b45aa146. A live health check returned ai_configured=true and realtime_configured=false.
