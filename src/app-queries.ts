// The queries the booking app runs most. Your indexes must let SQLite answer each of them
// without reading a whole table (no "SCAN") and without a separate sort ("USE TEMP B-TREE").
// Run `npm run plans` to see what SQLite plans for each one with your schema.

export type AppQuery = {
  name: string;
  sql: string;
  /** Example values for the ? placeholders. */
  params: (string | number)[];
};

export const APP_QUERIES: AppQuery[] = [
  {
    name: "room-day",
    sql: `SELECT booking_id, guest_id, starts_at, ends_at, status
          FROM bookings
          WHERE room_id = ? AND starts_at >= ? AND starts_at < ?
          ORDER BY starts_at`,
    params: [1, "2026-12-14 00:00", "2026-12-15 00:00"],
  },
  {
    name: "guest-history",
    sql: `SELECT booking_id, room_id, starts_at, ends_at, status
          FROM bookings
          WHERE guest_id = ?
          ORDER BY starts_at DESC`,
    params: [2],
  },
  {
    name: "front-desk-day",
    sql: `SELECT booking_id, room_id, starts_at
          FROM bookings
          WHERE starts_at >= ? AND starts_at < ?
          ORDER BY starts_at`,
    params: ["2026-12-14 00:00", "2026-12-15 00:00"],
  },
  {
    name: "guest-by-email",
    sql: `SELECT guest_id, name FROM guests WHERE email = ? COLLATE NOCASE`,
    params: ["Priya.Shah@Example.com"],
  },
  {
    name: "room-equipment",
    sql: `SELECT item FROM room_equipment WHERE room_id = ? ORDER BY item`,
    params: [1],
  },
];
