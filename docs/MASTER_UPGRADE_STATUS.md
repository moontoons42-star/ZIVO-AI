# ZIVO AI master-upgrade status

Last updated: 2026-12-09

## Product constraints
- Free-first implementation; no Supabase dependency and no paid app-builder dependency.
- One shared web/PWA codebase is the current target. Native Android and desktop packaging must not be claimed until built and tested.
- Professional ChatGPT-style workspace with only Dark and Light themes; no purple theme.
- Local-first storage. Normal chats persist; Incognito is ephemeral and must not enter history, projects, backups, or memory.
- No decorative-only controls or capability claims without a working implementation.

## Confirmed workspace behavior in the current codebase
- Main chat, conversation history, pin/archive/rename/delete actions, search, local profile and explicitly saved local memories.
- IndexedDB-backed workspace data for history, images, library files, and project files, with local browser storage as the current device boundary.
- Projects and project instructions/files; Library file attachment path; Images section and Dashboard Studio/Code Studio surfaces.
- Thirteen Settings categories and Dark/Light appearance controls.
- Incognito session isolation and explicit provider/infrastructure retention notice.
- PWA manifest and service-worker shell routes.

## Release gaps that must remain visible
- Browser Live Talk currently uses browser speech recognition and speech synthesis. This is not the requested provider-backed, full-duplex streaming Live Talk. The Realtime API frontend path exists, but the Worker session-creation handler is not implemented in this codebase.
- The Worker chat endpoint currently returns a completed JSON response; streaming token delivery is not yet established end-to-end.
- The Worker currently returns no web-research sources from its chat handler. Do not label standalone web research/citations as available until a real search provider is integrated.
- The Worker image-generation and AI dashboard-generation handlers are currently unimplemented stubs. UI affordances must not be treated as proof of working generation.
- Cloud account authentication, cloud sync, remote execution, team/organization accounts, and native Android/desktop packaging are not production-complete.
- Device/browser testing, accessibility testing, storage quota/recovery tests, and production deployment checks remain required.

## Current branch checks
- Frontend and Worker embedded HTML must remain byte-for-byte synchronized.
- Worker JavaScript syntax, source validator, and chat regression tests run in the repository check command.
- Cloudflare preview builds need a `previews.ai.binding = "AI"` setting because the configured preview deploy command is `wrangler preview`.
- Production main and the live Worker remain unchanged while this draft is under validation.
