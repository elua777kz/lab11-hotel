INSERT INTO room_types (name, price_per_night, capacity) VALUES
  ('Standard', 25000, 2),
  ('Superior', 35000, 2),
  ('Family',   45000, 4),
  ('Deluxe',   60000, 2),
  ('Suite',    95000, 3);

INSERT INTO rooms (number, floor, room_type_id, is_available) VALUES
  ('101', 1, 1, TRUE),
  ('102', 1, 1, TRUE),
  ('201', 2, 2, FALSE),
  ('202', 2, 3, TRUE),
  ('301', 3, 4, FALSE),
  ('302', 3, 4, TRUE),
  ('401', 4, 5, TRUE),
  ('402', 4, 3, TRUE);

INSERT INTO guests (full_name, email, phone) VALUES
  ('Айдар Сейтқали',   'aidar@mail.kz',  '+77011112233'),
  ('Мария Иванова',    'maria@mail.kz',  '+77022223344'),
  ('Ержан Омаров',     'erzhan@mail.kz', '+77033334455'),
  ('Динара Әбенова',   'dinara@mail.kz', '+77044445566'),
  ('John Smith',       'john@mail.com',  '+12025550123'),
  ('Ақбота Нұрланқызы','akbota@mail.kz', NULL);

INSERT INTO bookings (guest_id, room_id, check_in, check_out, status) VALUES
  (1, 3, '2026-11-25', '2026-12-02', 'checked_in'),
  (2, 5, '2026-11-28', '2026-12-01', 'checked_in'),
  (3, 1, '2026-10-10', '2026-10-12', 'checked_out'),
  (1, 7, '2026-12-20', '2026-12-25', 'confirmed'),
  (4, 4, '2026-12-05', '2026-12-08', 'confirmed'),
  (5, 5, '2026-10-01', '2026-10-05', 'checked_out'),
  (3, 2, '2026-12-10', '2026-12-11', 'cancelled');

INSERT INTO services (name, price) VALUES
  ('Таңғы ас',     5000),
  ('Трансфер',     12000),
  ('SPA',          20000),
  ('Кір жуу',      3000),
  ('Кеш шығу',     10000);

INSERT INTO booking_services (booking_id, service_id, quantity) VALUES
  (1, 1, 7), (1, 2, 1),
  (2, 1, 3), (2, 3, 1),
  (4, 2, 2), (4, 3, 2),
  (5, 1, 3);
