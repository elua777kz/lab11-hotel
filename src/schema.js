// Drizzle-схема — sql/schema.sql-мен толық сәйкес
import { pgTable, serial, integer, varchar, numeric, boolean, date, timestamp,
         primaryKey, index, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const roomTypes = pgTable('room_types', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull().unique(),
  pricePerNight: numeric('price_per_night', { precision: 10, scale: 2 }).notNull(),
  capacity: integer('capacity').notNull(),
}, (t) => [
  check('price_positive', sql`${t.pricePerNight} > 0`),
  check('capacity_range', sql`${t.capacity} BETWEEN 1 AND 6`),
]);

export const rooms = pgTable('rooms', {
  id: serial('id').primaryKey(),
  number: varchar('number', { length: 10 }).notNull().unique(),
  floor: integer('floor').notNull(),
  roomTypeId: integer('room_type_id').notNull()
    .references(() => roomTypes.id, { onDelete: 'restrict' }),
  isAvailable: boolean('is_available').notNull().default(true),
}, (t) => [
  check('floor_positive', sql`${t.floor} >= 1`),
  index('idx_rooms_type').on(t.roomTypeId),
]);

export const guests = pgTable('guests', {
  id: serial('id').primaryKey(),
  fullName: varchar('full_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 100 }).notNull().unique(),
  phone: varchar('phone', { length: 20 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  guestId: integer('guest_id').notNull().references(() => guests.id, { onDelete: 'cascade' }),
  roomId: integer('room_id').notNull().references(() => rooms.id, { onDelete: 'restrict' }),
  checkIn: date('check_in').notNull(),
  checkOut: date('check_out').notNull(),
  status: varchar('status', { length: 20 }).notNull().default('confirmed'),
}, (t) => [
  check('dates_order', sql`${t.checkOut} > ${t.checkIn}`),
  check('status_values', sql`${t.status} IN ('confirmed','checked_in','checked_out','cancelled')`),
  index('idx_bookings_guest').on(t.guestId),
  index('idx_bookings_room').on(t.roomId),
  index('idx_bookings_checkin').on(t.checkIn),
]);

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull().unique(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
}, (t) => [check('service_price', sql`${t.price} >= 0`)]);

export const bookingServices = pgTable('booking_services', {
  bookingId: integer('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  serviceId: integer('service_id').notNull().references(() => services.id, { onDelete: 'restrict' }),
  quantity: integer('quantity').notNull().default(1),
}, (t) => [
  primaryKey({ columns: [t.bookingId, t.serviceId] }),
  check('qty_positive', sql`${t.quantity} > 0`),
]);
