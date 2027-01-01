# Design

## Context

The starter has a Hono API on Postgres with Drizzle, better-auth (email and password), and a single placeholder resource `eintraege` scoped to one user. The client is an Expo project (web build served by the API container) with only `lib/api.ts`. Every route under `/api/v1` already requires a session. See proposal.md for motivation and scope.

Constraints from the discussion: members often have no reception, the app is a PWA for now, and iOS can evict a PWA's storage when it is not opened for a while. Both constraints shape the sync design.

## Goals / Non-Goals

**Goals:**
- Reads and writes work fully offline, and sync is safe to repeat.
- Data of a chalet is visible only to its members, enforced on the server.
- The server stays the source of truth, so losing device storage never loses synced data.

**Non-Goals:**
- Real-time collaboration, field-level merging, CRDTs or change history.
- Push notifications.
- A native app shell. The design must not rule one out, so the sync protocol stays client-agnostic.

## Decisions

### One `item` table with a state, not two lists
Inventory entries and packing list entries are the same thing in different states:

```
        mark as needed              tick               move to inventory
stocked -----------------> needed -------> packed ------------------------> stocked
   ^                          ^   <-------   |
   |                          |    untick    |
   +---- remove (tombstone) --+--------------+
```

`item(id, chalet_id, name, state, expires_on, deleted, updated_by, updated_at, version)`. `state` is `stocked`, `needed` or `packed`. The inventory view shows `stocked`, the packing list shows `needed` and `packed`, and "moving" is a state change. Alternative: two tables, which needs copy-and-delete across tables and makes sync and conflicts harder. `expires_on` is a plain date and is kept when an item moves, so it is optional on every state.

### Chalet, membership and invites
Tables: `chalet(id, name)`, `chalet_member(chalet_id, user_id)` with a composite primary key, and `chalet_invite(id, chalet_id, token_hash, expires_at, revoked_at)`. Every chalet route is `/api/v1/chalets/:chalet/...` and a middleware loads the membership of the current user, answering 404 when it does not exist, so outsiders cannot tell whether a chalet exists. All queries for items filter on `chalet_id`. This replaces the "always filter by userId" rule of the placeholder. Foreign keys cascade on chalet deletion.

Invite tokens are random, stored as a hash, valid for 7 days, and revocable. The link points to a client route, so a visitor who is not signed in can register first and then redeem the token. Alternative: invite by email address, which needs a mail service. That's overkill for a family app.

### Sync protocol: mutation log and change feed
Offline editing needs idempotent writes and a way to fetch what changed.

- **Client-generated ids.** The client creates item ids (UUIDs), so an item can be created offline and referenced at once.
- **Push.** The client keeps an outbox of mutations, each with a unique `mutation_id`: `upsert(item snapshot)` or `delete(item id)`. It sends them in order to `POST /chalets/:chalet/sync`. The server records each `mutation_id` in a `mutation` table and ignores repeats, which makes retries safe after a dropped connection.
- **Server order decides.** On receipt the server applies the mutation, bumps a per-chalet counter and stamps the item with `updated_by`, `updated_at` (server time) and `version` (the counter value). A device clock is never consulted, so a wrong clock cannot make an old change win.
- **Last write wins per item.** An upsert replaces the whole item with the snapshot. Different items never interact.
- **Removal beats edit.** A delete sets the `deleted` flag (a tombstone). The server ignores upserts for a tombstoned item, so the item stays removed whatever the arrival order. Tombstones are kept so other devices learn about the removal.
- **Pull.** The client sends the highest `version` it has seen, and the server returns all items of the chalet with a higher version, tombstones included, together with the new cursor. The sync call does push and pull in one round trip.

Alternatives: per-field merging, which keeps both edits of one item but needs per-field versions and is not worth the effort for a pantry list. Replaying whole-state snapshots ("send everything") is wasteful on mobile connections and cannot express deletions without tombstones anyway.

### Client store and offline shell
The client is the Expo project built for web. A service worker (cache-first for the app shell, registered from the exported `index.html`) and a web manifest make it installable and startable offline. Local data lives in IndexedDB: one store per chalet for items, an outbox store, a cursor, and the last-sync time. The UI always reads from IndexedDB and writes to it first (optimistic), then triggers a sync. Sync runs on app open, on the browser `online` event, on returning to the foreground, and after each local change. Alternative: SQLite compiled to WASM, which is heavier and gains nothing for these simple queries.

On start the client asks for persistent storage (`navigator.storage.persist()`). If the storage is gone anyway, an empty cursor makes the next sync reload everything from the server. Only unsynced outbox entries are lost, as the spec states.

### Loss of access
The sync endpoint answers 404 when the user is no longer a member. The client then removes that chalet and its outbox from IndexedDB. The chalet list (`GET /chalets`) is refreshed on every sync, so a chalet missing from it is treated the same way.

### Expiry logic runs on the client
"Expiring soon" is computed from `expires_on` and the device's local date on the client, because it must work offline. The 14-day window is a constant in the client. The server has no expiry logic.

### Leaving and deleting
Leave deletes the membership row. If it was the last member, the client asks for confirmation first and the server then deletes the chalet. Delete requires a confirmation in the UI, and the API deletes the chalet with cascading rows. Any member may do both, since all members are owners.

### Language
Code, identifiers, tables and comments are English. User-visible strings are German and live in a single module of the client so that they can be reviewed in one place. API errors keep the existing German messages for the client to show. The existing starter code and comments are German, and the files this change touches are rewritten in English.

### Removing the placeholder
A Drizzle migration drops `eintraege`, and the table, routes and test are deleted. The placeholder has no real data, so no data migration is needed. A new test replaces it, covering that members only see their own chalets.

## Risks / Trade-offs

- [iOS evicts PWA storage after a period without use] → Server is the source of truth, persistent storage is requested, and the app reloads from the server. Unsynced changes in the evicted window can be lost, which the user should notice only if they were offline for weeks.
- [Whole-item last-write-wins drops one of two edits to the same item] → Accepted for a pantry list. Each item shows who changed it last, so a surprise is visible. Revisit only if it causes real trouble.
- [Tombstones grow without bound] → Chalets are small. Purging tombstones older than a long period can be added later if needed.
- [Invite link leaks] → Links expire after 7 days and can be revoked, and joining adds only an equal member, so the risk is bounded to one chalet's pantry list.
- [Service worker caching serves a stale app version] → Version the cache and show a "new version available, reload" notice when a new worker is waiting.
- [Any member can delete the chalet] → Follows from "every member is owner". Mitigated by a confirmation. A trash or undo is out of scope.

## Migration Plan

1. Add the new tables and drop `eintraege` in one Drizzle migration. The API runs migrations at startup, so deployment is the usual container deploy.
2. The placeholder holds no real data, so no data migration is needed. Rollback means restoring the database backup that `server/backup-apps` already takes, and redeploying the previous image.

## Open Questions

- Invite validity (7 days) and the expiring-soon window (14 days) are proposed values and can change without touching the specs' structure.
