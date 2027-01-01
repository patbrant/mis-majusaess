## Purpose

Gives each chalet one running list of things to bring on the next visit, so nobody forgets towels, bedding or gas.

## ADDED Requirements

### Requirement: One running list per chalet
Each chalet SHALL have exactly one packing list, shared by all its members. The system MUST NOT create separate lists per visit.

#### Scenario: Shared list
- **GIVEN** Anna added "Frotte" to the packing list
- **WHEN** Ben, another member, opens the list
- **THEN** Ben sees "Frotte"

### Requirement: Add entries
A member SHALL be able to add an entry to the packing list with a free-text name.

#### Scenario: Add an entry
- **WHEN** a member adds "Bettwäsche"
- **THEN** it appears on the list as not yet packed

#### Scenario: Blank entry rejected
- **WHEN** a member adds an entry with a blank name
- **THEN** it is rejected with a validation error

### Requirement: Tick off entries
A member SHALL be able to tick an entry as packed and untick it again. Every member SHALL see the same state, together with who changed it last.

#### Scenario: Tick an entry
- **WHEN** a member ticks "Gas" as packed
- **THEN** all members see it as packed

#### Scenario: Untick an entry
- **GIVEN** "Gas" is ticked
- **WHEN** a member unticks it
- **THEN** all members see it as not packed

### Requirement: Remove entries
A member SHALL be able to remove an entry from the list.

#### Scenario: Remove an entry
- **WHEN** a member removes "Frotte"
- **THEN** it no longer appears for any member

### Requirement: Move an entry into the inventory
A member SHALL be able to move a packed entry into the inventory once the item has been brought to the chalet, optionally with an expiry date.

#### Scenario: Arrived at the chalet
- **GIVEN** "Spaghetti" is ticked as packed on the list
- **WHEN** a member moves it into the inventory with the expiry date 2027-03-01
- **THEN** "Spaghetti" is in the inventory with that date and is no longer on the packing list

### Requirement: Clear packed entries
A member SHALL be able to remove all entries ticked as packed at once, after confirming.

#### Scenario: Clear after a trip
- **GIVEN** three entries are ticked and two are not
- **WHEN** a member clears the packed entries and confirms
- **THEN** only the two unticked entries remain
