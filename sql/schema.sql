-- Нұсқа 4. Қонақ үй: бөлмелер, қонақтар, брондау (3НФ)
DROP TABLE IF EXISTS booking_services, bookings, services, guests, rooms, room_types CASCADE;

-- Бөлме түрлері (1:N → rooms)
CREATE TABLE room_types (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(50)   NOT NULL UNIQUE,
  price_per_night NUMERIC(10,2) NOT NULL CHECK (price_per_night > 0),
  capacity        INT           NOT NULL CHECK (capacity BETWEEN 1 AND 6)
);

-- Бөлмелер
CREATE TABLE rooms (
  id           SERIAL PRIMARY KEY,
  number       VARCHAR(10) NOT NULL UNIQUE,
  floor        INT         NOT NULL CHECK (floor >= 1),
  room_type_id INT         NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT,
  is_available BOOLEAN     NOT NULL DEFAULT TRUE
);

-- Қонақтар
CREATE TABLE guests (
  id         SERIAL PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  phone      VARCHAR(20),
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Брондау (guests 1:N bookings, rooms 1:N bookings)
CREATE TABLE bookings (
  id        SERIAL PRIMARY KEY,
  guest_id  INT         NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  room_id   INT         NOT NULL REFERENCES rooms(id)  ON DELETE RESTRICT,
  check_in  DATE        NOT NULL,
  check_out DATE        NOT NULL,
  status    VARCHAR(20) NOT NULL DEFAULT 'confirmed'
            CHECK (status IN ('confirmed','checked_in','checked_out','cancelled')),
  CHECK (check_out > check_in)
);

-- Қосымша қызметтер
CREATE TABLE services (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(50)   NOT NULL UNIQUE,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

-- M:N: bookings ↔ services (құрама PK)
CREATE TABLE booking_services (
  booking_id INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  service_id INT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  quantity   INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  PRIMARY KEY (booking_id, service_id)
);

-- Индекстер: FK және жиі WHERE
CREATE INDEX idx_rooms_type       ON rooms(room_type_id);
CREATE INDEX idx_bookings_guest   ON bookings(guest_id);
CREATE INDEX idx_bookings_room    ON bookings(room_id);
CREATE INDEX idx_bookings_checkin ON bookings(check_in);
