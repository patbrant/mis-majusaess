## Purpose

Lets the members of a chalet keep a shared record of what is stocked there, including expiry dates, so nobody has to guess what is in the chalet or whether it is still good.

## ADDED Requirements

### Requirement: Add inventory items
A member SHALL be able to add an item to the chalet inventory with a free-text name and an optional expiry date. The system MUST NOT require categories, quantities or units.

#### Scenario: Add an item with an expiry date
- **WHEN** a member adds "Spaghetti" with the expiry date 2027-03-01
- **THEN** the item appears in the inventory with that date

#### Scenario: Add an item without an expiry date
- **WHEN** a member adds "Hammer" and no expiry date
- **THEN** the item appears in the inventory without an expiry date

#### Scenario: Blank name rejected
- **WHEN** a member adds an item with a blank name
- **THEN** the item is rejected with a validation error

### Requirement: View the inventory
Every member SHALL see the same inventory of a chalet, with each item's name, expiry date if any, and who last changed it and when.

#### Scenario: Shared view
- **GIVEN** Anna added "Reis" to the chalet inventory
- **WHEN** Ben, another member, opens the inventory
- **THEN** Ben sees "Reis" with Anna as last editor

### Requirement: Edit and remove items
A member SHALL be able to change an item's name or expiry date and to remove an item.

#### Scenario: Change an expiry date
- **WHEN** a member changes the expiry date of an item
- **THEN** all members see the new date

#### Scenario: Remove an item
- **WHEN** a member removes an item
- **THEN** it no longer appears in the inventory for any member

### Requirement: Expiring-soon view
The system SHALL show a view of items that are expired or expire within the next 14 days, ordered by expiry date with the earliest first. Expired items MUST be clearly marked as expired.

#### Scenario: Items close to expiry listed
- **GIVEN** items expiring in 3 days, in 10 days and in 60 days, and one that expired yesterday
- **WHEN** a member opens the expiring-soon view
- **THEN** the view lists the expired item first, then the 3-day and the 10-day items, and omits the 60-day item

#### Scenario: Items without a date
- **WHEN** a member opens the expiring-soon view
- **THEN** items without an expiry date are not listed

### Requirement: Expiry warning on opening a chalet
When a member opens a chalet that has expired or soon-expiring items, the system SHALL show how many there are and link to the expiring-soon view.

#### Scenario: Warning shown
- **GIVEN** a chalet with two items that expire within 14 days
- **WHEN** a member opens the chalet
- **THEN** a notice says two items are expiring soon and links to them

### Requirement: Mark an item as needed
A member SHALL be able to move an inventory item to the packing list when it is used up or running low, so it is not forgotten for the next visit.

#### Scenario: Item runs out
- **GIVEN** "Gas" is in the inventory
- **WHEN** a member marks it as needed
- **THEN** "Gas" appears on the packing list and no longer appears in the inventory
