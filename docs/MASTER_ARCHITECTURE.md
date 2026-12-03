# ZIVO AI — Master Architecture

## Product modules
1. AI Chat: conversation history, context, timezone-aware date/time, model routing and safe errors.
2. File Intelligence: type detection, bounded parsing, document extraction and image understanding.
3. Dashboard Studio: profiling, data quality, KPIs, charts, filters, drill-down, export and saved workspaces.
4. Code Studio: language-aware generation, syntax highlighting, multi-file editing, conversion, explanation and debugging.
5. App Builder: requirements-to-project planning, file tree generation, previews and source export.
6. Research Assistant: web search, citations, source freshness and clear provenance.
7. Document Studio: reports, presentations, PDF and office document generation.
8. Advanced tools: math, SQL, translation, writing, diagrams, learning, resumes, prompts and automation planning.
9. Workspace: projects, chats, files, dashboard history, local persistence and authenticated cloud sync.
10. Integrations: API connections, OAuth providers, webhooks and user-controlled secrets.

## Runtime boundaries
- Cloudflare Worker is the public API and request router.
- Workers AI is accessed through env.AI.
- Browser code handles UI, local file selection and local-first preferences.
- D1 is intended for metadata, users, projects and saved dashboard definitions.
- R2 is intended for uploaded files and generated artifacts.
- Any code execution must run in a separate sandbox with strict CPU, memory, network and time limits. The main Worker must never evaluate arbitrary user source.
- A language is marked executable only when its runner is configured and tested.

## Data flow
Browser → authenticated Worker API → validated module handler → AI or storage binding → normalized response → safe UI renderer.

## Future D1 entities
users, projects, conversations, messages, dashboards, files and integrations. Every resource must be owner-scoped. Never store provider secrets in browser storage or plain database columns.

## API conventions
- JSON for structured operations.
- Explicit file-size, row-count, token and request limits.
- Stable error envelope with error, code and request_id.
- Validate ownership on every resource read/write.
- Paginate collections.
- Never log file contents or prompts containing secrets.

## Delivery principle
Implement one vertical slice at a time, keep the deployed Worker operational, add tests before enabling routes, and label incomplete integrations honestly.
