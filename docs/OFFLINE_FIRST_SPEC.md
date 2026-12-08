# ZIVO AI — Offline-first specification

## Product promise

Installed ZIVO clients should remain useful without a network connection. Offline mode does not mean cloud AI inference is available locally. The interface must clearly distinguish local work from AI requests that need the network.

## Offline capability levels

### Available offline after the relevant data has been stored locally

- Launch the cached application shell.
- Browse saved conversations and messages.
- Create, rename, pin, archive and organise local conversations where the existing local data model supports it.
- Create and edit local notes and project metadata.
- Browse files already downloaded or imported into local storage.
- Edit local code files and locally saved dashboard definitions.
- Change local preferences and theme.
- Search data that is already stored on the device.

### Requires a local capability or further implementation

- Parse and preview files offline only when the parser/runtime is bundled or already available and the file is stored locally.
- Run dashboard calculations offline only against locally available datasets and supported calculation code.
- Camera, microphone, notifications and filesystem access depend on browser/native platform permissions.
- Offline message queue requires durable queue records, retry handling and server-side idempotency before it can safely replay requests.

### Online-only

- Cloud AI model responses and Live Talk AI.
- Web search, external integrations and online plugin calls.
- Cloud file processing and image generation.
- Account sign-in, cloud backup and cross-device sync.
- Any feature that requires a remote API.

## Local data model

Use the existing IndexedDB workspace as the starting point. Add migrations rather than replacing the database. Define storage interfaces so web, Capacitor and Tauri clients can share domain logic while selecting suitable local adapters.

Suggested stores:
- conversations and messages
- projects and project files
- library file metadata and locally stored file blobs
- dashboards and dashboard datasets (subject to quota)
- preferences
- pending operations / outbox
- sync metadata and conflict records

Incognito is a strict exception: it must not be written to normal history, projects, archives, backups, sync queues or durable offline stores. Its in-memory session ends when closed or refreshed. This does not erase operational logs held by service providers.

## Offline queue safety

Do not replay AI messages automatically until the server supports idempotency keys. A safe queue record needs:
- a client-generated unique operation ID
- conversation ID and message ID
- creation time and payload version
- status: pending, sending, sent or failed
- bounded retry policy and visible failure state

The Worker must persist or otherwise deduplicate the idempotency key before the client can safely retry after an uncertain network failure. Until then, retain a pending draft locally and let the user retry manually to avoid duplicate AI requests.

## Synchronisation policy

The intended UX is automatic sync when online plus a manual “Sync now” control. This remains a future capability until authentication and durable user-owned storage are implemented.

Before enabling sync:
1. Authenticate each account and device.
2. Authorize every conversation, file and project by owner.
3. Add stable record IDs, revisions and updated timestamps.
4. Define conflict policy; do not silently overwrite newer content.
5. Use idempotent writes and bounded retry/backoff.
6. Make local data remain readable if sync fails or the account is signed out.
7. Keep Incognito excluded.

## Cache policy

- Cache only versioned static application assets and safe public resources.
- Do not cache chat API, MCP, account, private file or user-specific API responses in the service worker.
- Use a new cache version when shell assets change and clean old ZIVO shell caches on activation.
- Provide an explicit offline status and recovery path.
- Never display an old cached AI response as if it were a new response.

## Acceptance tests

- First install online, then launch offline.
- Force-close and reopen offline; cached shell and local data remain available.
- Create/edit local content offline; it survives restart.
- Try an AI prompt offline; it is clearly marked as pending/unavailable and is not falsely shown as answered.
- Reconnect; only safely idempotent queued operations are replayed.
- Simulate timeout after server acceptance; verify no duplicate message.
- Verify Incognito never enters durable storage or sync.
- Verify cache updates do not strand users on a broken old shell.
- Verify storage quota failures are visible and do not silently delete user data.
