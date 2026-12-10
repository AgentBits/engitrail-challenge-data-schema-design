-- A few rows the schema must accept. They're made up.
INSERT INTO rooms (room_id, name, capacity) VALUES
  (1, 'Oak', 6),
  (2, 'Maple', 12),
  (3, 'Birch', 2);

INSERT INTO room_equipment (room_id, item) VALUES
  (1, 'screen'),
  (1, 'whiteboard'),
  (2, 'screen'),
  (2, 'video kit');

INSERT INTO guests (guest_id, name, email) VALUES
  (1, 'Priya Shah', 'priya.shah@example.com'),
  (2, 'Ben Carter', 'ben.carter@example.com'),
  (3, 'Amara Okafor', 'amara@example.com');

INSERT INTO bookings (booking_id, room_id, guest_id, starts_at, ends_at, status) VALUES
  (1, 1, 1, '2026-12-14 09:00', '2026-12-14 10:00', 'confirmed'),
  (2, 1, 2, '2026-12-14 10:00', '2026-12-14 11:30', 'pending'),
  (3, 1, 3, '2026-12-14 10:30', '2026-12-14 11:00', 'cancelled'),
  (4, 2, 1, '2026-12-14 09:30', '2026-12-14 12:00', 'confirmed'),
  (5, 3, 2, '2026-12-15 14:00', '2026-12-15 15:00', 'confirmed');
