# Tasks

## 1. Remove the placeholder and add the schema

- [ ] 1.1 Add `chalet`, `chalet_member`, `chalet_invite`, `item` and `mutation` tables to `db/schema.ts` and generate a Drizzle migration that also drops `eintraege`. Verify the migration applies to an empty database and `eintraege` no longer exists.
- [ ] 1.2 Delete the `eintraege` routes from `app.ts` and delete `test/eintraege.test.ts`. Verify `grep -ri eintraege apps` finds nothing and the API still starts and `/healthz` answers `ok`.

## 2. Chalets, membership and invites (API)

- [ ] 2.1 Add chalet routes (create, list own, delete) and a membership middleware for `/chalets/:chalet/*` that answers 404 for non-members. Verify tests: a created chalet lists its creator, a blank name gives 400, an outsider gets 404 on every chalet route, and a user in two chalets sees only their own.
- [ ] 2.2 Add leave and delete with cascading removal. Verify tests: leaving keeps data for the remaining member, the last member leaving deletes the chalet and its items, and deleting removes memberships, invites and items.
- [ ] 2.3 Add invite routes (create, revoke, redeem) with hashed tokens and a 7-day expiry. Verify tests: any member can invite, a valid link joins a non-member, an existing member stays a single member, and an unknown, expired or revoked link does not join.

## 3. Sync endpoint (API)

- [ ] 3.1 Implement `POST /chalets/:chalet/sync` that accepts mutations (`upsert` of an item snapshot, `delete`) and a cursor, applies them in order, stamps `updated_by`, `updated_at` and a per-chalet `version`, and returns changes newer than the cursor, tombstones included. Verify tests: an upsert is returned to a second member's pull, and different items do not affect each other.
- [ ] 3.2 Make mutations idempotent by `mutation_id`. Verify a test that sends the same batch twice and ends with each change applied once.
- [ ] 3.3 Apply last write wins by server arrival order and make deletes final. Verify tests: two members editing one item end with the later arrival's value regardless of client timestamps, and a delete followed or preceded by an edit leaves the item removed.
- [ ] 3.4 Make the sync call and chalet list reveal lost access. Verify a test that a removed member gets 404 for sync and the chalet is missing from their chalet list.

## 4. Client foundation

- [ ] 4.1 Add the German strings module, the sign-in and registration screens using the existing auth client, and the chalet list with create. Verify in a browser: register, sign in, create a chalet and see it listed, with all text in German.
- [ ] 4.2 Add the web manifest, the service worker with an app-shell cache, and the "new version available" notice. Verify with browser dev tools that the app is installable and starts with the network turned off after one online load.
- [ ] 4.3 Add the IndexedDB store (items per chalet, outbox, cursor, last-sync time) and request persistent storage. Verify a unit test for the store, and that data survives a page reload in the browser.

## 5. Sync engine (client)

- [ ] 5.1 Implement the outbox and the sync loop (on open, `online` event, foreground, after local changes) with retry and no loss on failure. Verify unit tests with a fake server: offline changes stay pending across restart, a dropped connection leads to a retry, and a repeated request does not duplicate.
- [ ] 5.2 Handle loss of access and loss of local data: drop a chalet and its outbox on 404, and reload fully from an empty cursor. Verify unit tests for both and a manual check after clearing site data.
- [ ] 5.3 Show sync state in the UI: last-synced time, a "not yet synced" mark on pending items, and who changed an item last. Verify in the browser with the network turned off and on.

## 6. Inventory and packing list (client)

- [ ] 6.1 Build the inventory screen: add, edit and remove items with a free-text name and optional expiry date, all working offline. Verify tests for the item store operations and a browser check offline.
- [ ] 6.2 Add the expiring-soon view (expired or within 14 days, earliest first, expired marked) and the notice when opening a chalet. Verify a unit test of the date logic with items at -1, 3, 10 and 60 days and without a date.
- [ ] 6.3 Build the packing list screen: add, tick, untick, remove entries and clear packed entries after confirmation. Verify tests for each state change and a browser check offline.
- [ ] 6.4 Implement the state moves: mark an item as needed, and move a packed entry into the inventory with an optional expiry date. Verify tests that the item appears in exactly one of the two views after each move.

## 7. Members and invites (client)

- [ ] 7.1 Add the members screen with create and revoke invite links, the invite landing route that lets a visitor register or sign in and then join, and the leave and delete flows with confirmations (including the last-member warning). Verify in the browser with two accounts: join through a link, leave, and delete.

## 8. Integration checks

- [ ] 8.1 Run the whole flow with two devices or browser profiles: both go offline, edit the same and different items, reconnect, and confirm the outcome matches the offline-sync spec, including remove versus edit. Verify the results against each scenario.
- [ ] 8.2 Run the API tests and a type check in CI and confirm `openspec validate chalet-inventory --strict` passes. Verify the CI workflow is green.

## Workflow follow-up

- Archive the change after review, so that the specs become the project's main specs.
- Delete or move the brief at `openspec/specs/spec`, which is not a spec in OpenSpec format.
