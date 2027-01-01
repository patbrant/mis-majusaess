## Purpose

Keeps the app usable at the chalet without reception. Members can read and edit the inventory and packing list offline, and changes are merged with other members' changes when the device is back online.

## ADDED Requirements

### Requirement: Installable app
The client SHALL be installable on iOS and Android from the browser and SHALL start without a network connection once it has been loaded.

#### Scenario: Open offline
- **GIVEN** the app was opened online at least once and installed
- **WHEN** the device has no connection and the user starts the app
- **THEN** the app starts and shows the last synced data

### Requirement: Read offline
While offline, a member SHALL be able to read the inventory, the expiring-soon view and the packing list of each of their chalets as of the last sync. The app MUST show when the data was last synced.

#### Scenario: View the inventory offline
- **GIVEN** the device synced yesterday
- **WHEN** a member opens the inventory without a connection
- **THEN** the items from the last sync are shown, with the time of that sync

### Requirement: Edit offline
While offline, a member SHALL be able to add, change, remove and tick items in the inventory and on the packing list. The app MUST show the result immediately and keep the changes until they are synced.

#### Scenario: Add an item offline
- **WHEN** a member adds "Gas" to the packing list without a connection
- **THEN** "Gas" appears on the list immediately and is marked as not yet synced

#### Scenario: Changes survive a restart
- **GIVEN** unsynced changes on the device
- **WHEN** the app is closed and reopened, still offline
- **THEN** the unsynced changes are still shown and still pending

### Requirement: Sync when online
When a connection is available, the app SHALL send pending changes to the server and receive other members' changes, without the user starting it. The app SHALL also sync each time it is opened with a connection.

#### Scenario: Reconnect
- **GIVEN** three pending changes made offline
- **WHEN** the device regains a connection
- **THEN** the changes reach the server, appear for other members, and are no longer marked as not yet synced

#### Scenario: Receive others' changes
- **GIVEN** Ben changed an item while Anna's device was offline
- **WHEN** Anna's device syncs
- **THEN** Anna sees Ben's change

### Requirement: Last write wins per item
When two members change the same item, the change the server receives last SHALL win for that item. Changes to different items MUST NOT affect each other. The system MUST NOT depend on the time shown by a device clock to decide the winner.

#### Scenario: Same item edited by two members
- **GIVEN** Anna and Ben both change the expiry date of "Reis" while offline
- **WHEN** Anna syncs first and Ben syncs later
- **THEN** all members see Ben's date

#### Scenario: Different items edited
- **GIVEN** Anna changes "Reis" and Ben changes "Gas" while offline
- **WHEN** both sync
- **THEN** both changes are kept

#### Scenario: Wrong device clock
- **GIVEN** Ben's device clock is a day behind
- **WHEN** Ben syncs after Anna has synced a change to the same item
- **THEN** Ben's change still wins, because it reached the server last

### Requirement: Removal beats edit
If one member removes an item while another changes it offline, the item SHALL stay removed after both have synced.

#### Scenario: Remove versus edit
- **GIVEN** Anna removes "Reis" and Ben changes its expiry date while offline
- **WHEN** both sync, in either order
- **THEN** "Reis" is gone for all members

### Requirement: Show who changed an item
Each item and packing list entry SHALL show who changed it last and when, after sync.

#### Scenario: Attribution
- **GIVEN** Ben's change to "Gas" has synced
- **WHEN** Anna views "Gas"
- **THEN** it shows Ben as last editor

### Requirement: Sync failures do not lose changes
If a sync fails, the app MUST keep the pending changes and retry later. A change MUST NOT be applied twice when a request is repeated.

#### Scenario: Connection drops during sync
- **GIVEN** pending changes are being sent
- **WHEN** the connection drops before the server confirms
- **THEN** the changes remain pending and are sent again later, and the server ends up with each change applied once

### Requirement: Recover from lost local data
If the device's local data is lost, for example when the operating system clears storage, the app SHALL reload everything from the server after signing in. Changes that had not been synced are lost, and the app SHALL ask the browser to keep its storage so this is rare.

#### Scenario: Local storage cleared
- **GIVEN** the operating system cleared the app's local storage
- **WHEN** the user opens the app online and signs in
- **THEN** all inventory and packing list data of their chalets is loaded again

### Requirement: Access removed during offline use
If a member loses access to a chalet, for example by leaving it, the device SHALL stop showing that chalet and discard its local data at the next sync. Pending changes for that chalet MUST be rejected.

#### Scenario: Left on another device
- **GIVEN** Anna left a chalet on her phone, and her tablet still holds it with pending changes
- **WHEN** the tablet syncs
- **THEN** the chalet disappears from the tablet and its pending changes are discarded
