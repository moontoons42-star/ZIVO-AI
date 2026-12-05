# ZIVO AI — Master Architecture

## Current runtime

- **Browser client:** `index.html`, a responsive single-page HTML/CSS/JavaScript application.
- **API/runtime:** `worker.js`, the Cloudflare Worker entry point. It serves the homepage from an embedded `HOME_HTML` string and handles API routes.
- **AI provider:** Cloudflare Workers AI through `env.AI`. Provider limits and model availability are external constraints; no unlimited free inference is assumed.
- **Account services:** Supabase authentication and selected account-scoped records (settings, memberships, memories and security activity).
- **Local state:** browser storage is used for conversation history and selected workspace preferences/data.
- **Static assets:** Cloudflare Worker assets are restricted to the dedicated `public/` directory.

## Product areas

1. AI chat and conversation history.
2. File and image analysis.
3. Web research and source display.
4. Dashboard Studio and local data analysis.
5. Code Studio and coding assistance.
6. Voice input/output and Realtime session support.
7. Settings, personality controls and local profiles.
8. Membership and feature-entitlement UI.
9. Public MCP discovery/navigation tools.
10. Planned study, team, organization and external integration capabilities.

## Trust boundaries

- Treat all browser input, local storage, imported backups, uploaded files, MCP arguments and model output as untrusted.
- Use DOM APIs and `textContent` for untrusted text. Rich HTML must be sanitized before insertion.
- Validate every API payload on the Worker. Enforce request and upload limits before expensive processing.
- Account-scoped Supabase data must be protected by RLS and server-side authorization; never trust a client-supplied user ID alone.
- Keep API keys and service-role credentials in server-side secrets only.
- Never run arbitrary user code in the main Worker. Any execution service must be isolated, resource-limited and deny network access by default.
- Public MCP tools must not imply private account access unless a separate authenticated authorization flow is implemented.

## Data flow

Browser UI → bounded request → Worker route → input validation → AI/provider or account service → normalized response → safe DOM renderer.

## Persistence boundaries

- Current browser-local data is device/browser scoped and can be cleared by browser storage controls.
- Supabase stores selected account-scoped records. Each table needs explicit ownership rules, RLS tests and retention expectations.
- D1/R2 are not assumed to be configured for current user data. Introduce them only through a reviewed migration and explicit provisioning.

## API conventions

- Use JSON for structured requests and stable, non-sensitive error messages.
- Bound request bodies, arrays, text lengths, attachment sizes and processing time.
- Validate time-zone identifiers before formatting dates.
- Apply rate limits and quota handling before expensive AI operations.
- Avoid logging prompts, file contents, tokens or secrets.
- Return request identifiers for diagnostics without exposing internal stack traces.

## Delivery principle

Ship small, reviewable vertical slices. Keep the current deployment operational, sync the embedded homepage, run static checks, test the changed flow on desktop and mobile, and label unverified or planned capabilities honestly.
