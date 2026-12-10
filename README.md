# EngiTrail data challenge: Design a room booking schema

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

A co-working space lets members book its meeting rooms. The first version of the booking app kept
everything in loosely typed tables, and last month two teams turned up to the same room at the same
time: nothing in the database stopped an overlapping booking, a booking that ended before it
started, or a guest signed up twice with the same email in different capitals. The room-day screen
is also getting slow, because every query reads the whole bookings table.

Write the schema in `schema/booking.sql` (you can split it into more `.sql` files in `schema/`;
they run in file-name order). The database must enforce every rule below on its own, so that any
program writing to it, not only the app, gets the rule. EngiTrail applies your schema to an empty
database, inserts its own rows and checks which ones are accepted or rejected.

**Foreign keys:** SQLite only enforces `REFERENCES` when the connection runs
`PRAGMA foreign_keys = ON`, and the setting doesn't stay with the database file. `openDb()` in
`src/booking-db.ts` turns it on for every connection, so declare your foreign keys and they'll be
enforced.

### Tables

Use exactly these table and column names. You choose the types and the way each rule is enforced.

**`rooms`**

| Column     | Rules                                                                                   |
| ---------- | --------------------------------------------------------------------------------------- |
| `room_id`  | Primary key, an integer.                                                                |
| `name`     | Required, not blank (only spaces counts as blank). Unique ignoring case: `Oak` = `OAK`. |
| `capacity` | Required. A whole number from 1 to 50: `2.5`, `0`, `51` and `'ten'` are rejected.       |

**`guests`**

| Column     | Rules                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------- |
| `guest_id` | Primary key, an integer.                                                                    |
| `name`     | Required, not blank.                                                                        |
| `email`    | Required. Has an `@` with at least one character before and after it. Unique ignoring case. |

**`room_equipment`** (what each room has)

| Column    | Rules                                                                        |
| --------- | ---------------------------------------------------------------------------- |
| `room_id` | Required, an existing room.                                                  |
| `item`    | Required, not blank. A room lists each item once (`(room_id, item)` unique). |

**`bookings`**

| Column       | Rules                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------- |
| `booking_id` | Primary key, an integer; the database assigns one when it isn't given.                                          |
| `room_id`    | Required, an existing room.                                                                                     |
| `guest_id`   | Required, an existing guest.                                                                                    |
| `starts_at`  | Required, local time written exactly as `YYYY-MM-DD HH:MM` (digits in each place, a space in the middle).       |
| `ends_at`    | Required, the same form, and later than `starts_at` (equal is rejected).                                        |
| `status`     | Required, one of `pending`, `confirmed`, `cancelled` (lower case). A booking inserted without one is `pending`. |

### Rules across rows

- **No double booking.** A room can't have two bookings whose times overlap unless at least one of
  them is `cancelled`. Two bookings overlap when each starts before the other ends, so a booking
  that ends at 10:00 and one that starts at 10:00 don't overlap. The rule holds for inserts **and**
  updates: moving a booking's time or room, or changing a cancelled booking back to `pending` or
  `confirmed`, is rejected when it would overlap. A booking never clashes with itself.
- **Deletes.** A room or a guest that has any booking (in any status) can't be deleted. Deleting a
  room with no bookings also deletes its `room_equipment` rows.

### Queries the app runs

`src/app-queries.ts` holds the five queries the app runs most: a room's bookings for a day, a
guest's history (newest first), the front desk's day sheet, finding a guest by email ignoring case,
and a room's equipment. Your indexes must let SQLite answer each one without reading a whole table
and without a separate sort: in `EXPLAIN QUERY PLAN`, no step starts with `SCAN` and none says
`USE TEMP B-TREE`. Run `npm run plans` to see the plans with your schema.

## Constraints

- Only `schema/*.sql` is yours to write. Don't change `src/`, `data/` or the tests.
- Use exactly the table and column names above. Tests insert rows naming their columns, so column
  order is up to you.
- Every rule must be enforced by the database (constraints, indexes or triggers), not by the app.
- UNIQUE can't express "doesn't overlap": that rule needs a trigger (`CREATE TRIGGER ... BEFORE
INSERT` and `BEFORE UPDATE`, with `SELECT RAISE(ABORT, '...') WHERE EXISTS (...)`).
- SQLite stores whatever you give a column unless a constraint stops it: `CHECK (typeof(...) = ...)`
  or a `STRICT` table keeps the types honest.

## Done means

- Every valid row is accepted and every row that breaks a rule above is rejected.
- Overlapping bookings are rejected on insert and on update; touching, cancelled and other-room
  bookings are fine.
- Rooms and guests with bookings can't be deleted, and a deleted room's equipment goes with it.
- Every app query in `src/app-queries.ts` uses an index, with no `SCAN` and no temporary sort.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you write the schema
npm run typecheck
npm run plans       # how SQLite answers each app query with your schema
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
