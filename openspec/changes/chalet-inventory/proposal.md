# Proposal

## Why

Our family uses an alpine chalet only occasionally. Nobody knows what is stocked up there, whether the food has expired, or what to bring next time (towels, bedding, gas). Other families with holiday homes have the same problem. A simple shared app that works at the chalet, where reception is poor, solves it.

## What Changes

- Add a **chalet** as the unit of sharing. A user can belong to several chalets, and every member is an owner with no roles.
- Add **invite links** so members can bring in family and friends.
- Add a shared **inventory** of free-text items with an optional expiry date, and an "expiring soon" view.
- Add one running **packing list** per chalet for things to bring next time.
- Add **offline support**: view and edit inventory and packing list without a connection, and sync when back online. Conflicts resolve as last write wins per item, and each item shows who changed it last.
- Ship the client as an installable **PWA**. The UI text is German, code and identifiers are English.
- **BREAKING**: Remove the `eintraege` placeholder (table, API routes and test). Data is scoped to a chalet instead of a single user.
- Out of scope: the weekend calendar and booking (a later change), push notifications, roles and permissions, categories, quantities and units.

## Capabilities

### New Capabilities
- `chalet-membership`: Creating chalets, belonging to several chalets, inviting members by link, leaving, and deleting a chalet.
- `inventory`: Free-text items per chalet with an optional expiry date and an expiring-soon view.
- `packing-list`: One running list per chalet of things to bring next time.
- `offline-sync`: Offline viewing and editing with later sync, last-write-wins conflict handling and last-changed-by attribution.

### Modified Capabilities

None. The project has no existing specs.

## Impact

- `apps/api`: new tables (`chalet`, membership, invite, item, packing entry), new `/api/v1` routes and a sync endpoint. The `eintraege` table, routes and test are removed, and a migration drops the table.
- `apps/client`: the first real UI (German), a service worker and web manifest, a local store and a sync queue.
- Authentication (better-auth, email and password) is reused unchanged.
- `Dockerfile` and `compose.yml`: no change expected. The web build is already served by the API container.
