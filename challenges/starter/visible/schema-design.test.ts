import { expect, it } from "vitest";
import { applySchema, loadSample, openDb, runSql } from "../../../src/booking-db";

function bookingDb() {
  const db = openDb();
  applySchema(db);
  loadSample(db);
  return db;
}

it("accepts the sample rooms, guests, equipment and bookings", () => {
  const db = bookingDb();
  expect(runSql(db, "SELECT COUNT(*) AS n FROM bookings")).toEqual([{ n: 5 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM room_equipment")).toEqual([{ n: 4 }]);
});

it("rejects a booking that ends before it starts", () => {
  const db = bookingDb();
  expect(() =>
    db.exec(`INSERT INTO bookings (room_id, guest_id, starts_at, ends_at)
             VALUES (3, 1, '2026-12-16 11:00', '2026-12-16 10:00')`),
  ).toThrow();
});

it("rejects a second booking of Oak at 09:30 on the 14th", () => {
  const db = bookingDb();
  expect(() =>
    db.exec(`INSERT INTO bookings (room_id, guest_id, starts_at, ends_at, status)
             VALUES (1, 3, '2026-12-14 09:30', '2026-12-14 09:45', 'pending')`),
  ).toThrow();
});
