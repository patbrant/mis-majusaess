## Purpose

Defines chalets as the shared space of a family or group, and how users create, join, leave and delete them. Every member of a chalet has equal rights.

## ADDED Requirements

### Requirement: Create a chalet
A signed-in user SHALL be able to create a chalet with a name. The creator SHALL become its first member.

#### Scenario: Create a chalet
- **WHEN** a signed-in user creates a chalet named "Alp Sura"
- **THEN** the chalet exists and the user is listed as a member

#### Scenario: Empty name rejected
- **WHEN** a user creates a chalet with a blank name
- **THEN** the request is rejected with a validation error and no chalet is created

### Requirement: Belong to several chalets
A user SHALL be able to be a member of any number of chalets and SHALL see only the chalets they belong to.

#### Scenario: List own chalets
- **GIVEN** Anna is a member of two chalets and Ben is a member of a third
- **WHEN** Anna lists her chalets
- **THEN** she sees exactly her two chalets

### Requirement: Equal rights for all members
Every member of a chalet SHALL have the same rights. The system MUST NOT distinguish roles among members.

#### Scenario: Any member can invite
- **WHEN** any member of a chalet creates an invite link
- **THEN** the link is created

### Requirement: Invite by link
A member SHALL be able to create an invite link for their chalet. A signed-in user who opens a valid link SHALL become a member of that chalet. A user who is not signed in SHALL be asked to sign in or register first and then join.

#### Scenario: Join through a link
- **GIVEN** a valid invite link for a chalet
- **WHEN** a signed-in user who is not yet a member opens it
- **THEN** the user becomes a member of the chalet

#### Scenario: Join after registering
- **GIVEN** a valid invite link and a visitor who is not signed in
- **WHEN** the visitor opens the link, registers and signs in
- **THEN** the visitor becomes a member of the chalet

#### Scenario: Already a member
- **WHEN** an existing member opens an invite link for the same chalet
- **THEN** the user stays a single member and sees the chalet

#### Scenario: Invalid link
- **WHEN** a user opens an unknown or expired invite link
- **THEN** the user is told the link is invalid and does not join

### Requirement: Invite links expire
An invite link SHALL expire after a limited time and a member SHALL be able to revoke it.

#### Scenario: Expired link
- **GIVEN** an invite link older than its validity period
- **WHEN** a user opens it
- **THEN** the user does not join

#### Scenario: Revoked link
- **WHEN** a member revokes an invite link and someone then opens it
- **THEN** the user does not join

### Requirement: Data is visible to members only
A user who is not a member of a chalet MUST NOT be able to read or change anything in that chalet, including its members, items and packing list.

#### Scenario: Outsider denied
- **GIVEN** Ben is not a member of Anna's chalet
- **WHEN** Ben requests any data of that chalet
- **THEN** the request is refused as not found

### Requirement: Leave a chalet
A member SHALL be able to leave a chalet. Leaving removes only that member's access, and the chalet and its data remain for the other members.

#### Scenario: Leave with others remaining
- **GIVEN** a chalet with two members
- **WHEN** one member leaves
- **THEN** that member no longer sees the chalet and the other member still does, with all data intact

#### Scenario: Last member leaves
- **GIVEN** a chalet with one member
- **WHEN** that member leaves
- **THEN** the member is asked to confirm, because the chalet and all its data will be deleted

### Requirement: Delete a chalet
Any member SHALL be able to delete the chalet after an explicit confirmation. Deleting removes the chalet, its memberships, invite links, items and packing list for everyone.

#### Scenario: Confirmed deletion
- **WHEN** a member deletes the chalet and confirms
- **THEN** the chalet and all its data are gone for every member

#### Scenario: Deletion not confirmed
- **WHEN** a member starts to delete the chalet but does not confirm
- **THEN** nothing is deleted
