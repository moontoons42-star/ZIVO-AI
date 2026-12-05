# ZIVO AI

ZIVO AI is a browser-based AI workspace for chat, research, file and image analysis, data dashboards, coding assistance, voice interactions, and productivity settings.

## Live project

- **Application:** https://zivo-ai.moontoons42.workers.dev/
- **Apps catalogue:** https://zivo-ai.moontoons42.workers.dev/apps
- **Source repository:** https://github.com/moontoons42-star/ZIVO-AI

## Architecture

- **Frontend:** responsive HTML, CSS and JavaScript in `index.html`.
- **Runtime/API:** Cloudflare Worker in `worker.js`. The current Worker embeds the homepage as `HOME_HTML`; keep it byte-for-byte synchronized with `index.html` when changing the UI.
- **AI:** Cloudflare Workers AI through the `env.AI` binding. Model availability and account-level free usage limits can change; the service is not unlimited.
- **Account data:** Supabase is used for authentication and selected account-scoped data such as settings, memberships, memories and security activity. Review each table's RLS policies before adding data.
- **Browser-local data:** conversation history, some workspace preferences and dashboard state are stored in browser storage. They are not automatically a cross-device backup.
- **Static assets:** only files in `public/` are published by the configured Worker assets binding. Do not point the assets directory at the repository root.

## Development

The current UI is a large single-page HTML application with inline scripts. The Worker is also a single entry file. Make small, reviewable changes and preserve the existing runtime until a tested modular migration is ready.

For UI changes:
1. Update `index.html`.
2. Sync the exact HTML into the `HOME_HTML` string in `worker.js`.
3. Parse-check the inline JavaScript and Worker source.
4. Test the affected flow on desktop and a mobile browser.
5. Deploy only after the checks pass.

The Worker can be deployed with Wrangler:

```bash
npx wrangler deploy
```

Use the existing `wrangler.jsonc` configuration. It declares the Workers AI binding and the dedicated `public/` asset directory.

## Security rules

- Never commit API keys, access tokens, service-role keys, or private user data.
- Keep provider secrets on the server; never put them in browser JavaScript or local storage.
- Treat uploaded files, model responses, custom GPT definitions and imported data as untrusted.
- Prefer DOM construction and `textContent` for user-controlled text. If rich HTML is required, sanitize it with a maintained sanitizer before insertion.
- Validate request sizes, file types, row counts, user ownership and authorization on the server.
- Keep Row Level Security enabled and test policies for every account-scoped Supabase table.
- Never execute arbitrary user code in the main Worker. Code execution needs a separate, isolated and resource-limited runtime.
- Do not advertise planned features as production-ready.

## Current limitations

- Workers AI free usage is quota-limited; ZIVO cannot promise unlimited hosted inference.
- Chat history and some workspace data remain browser-local.
- The public MCP endpoint exposes general workspace information and navigation tools only; it does not authorize access to private ZIVO accounts or files.
- Study Centre, Team Workspace and organization administration are not complete production features.
- End-to-end, accessibility, performance and security regression coverage still needs to be expanded.

See [Implementation Status](docs/IMPLEMENTATION_STATUS.md) and [Master Architecture](docs/MASTER_ARCHITECTURE.md) for more detail.
