import express from 'express';
import { eq, sql, count, avg, and, lt, gt, ne } from 'drizzle-orm';
import { db } from './db.js';
import { rooms, roomTypes, bookings, bookingServices, guests } from './schema.js';

const app = express();
app.use(express.json());
app.use(express.static('public'));

const pgCode = (e) => e?.code ?? e?.cause?.code;

// 1. GET тізім — JOIN rooms + room_types
app.get('/api/rooms', async (req, res) => {
  const list = await db.select({
    id: rooms.id, number: rooms.number, floor: rooms.floor,
    isAvailable: rooms.isAvailable,
    typeName: roomTypes.name, pricePerNight: roomTypes.pricePerNight,
    capacity: roomTypes.capacity,
  }).from(rooms)
    .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
    .orderBy(rooms.number);
  res.json(list);
});

// 5. GET статистика — GROUP BY түр: саны және орташа баға
app.get('/api/rooms/stats', async (req, res) => {
  const stats = await db.select({
    typeName: roomTypes.name,
    roomsCount: count(rooms.id),
    avgPrice: avg(roomTypes.pricePerNight),
  }).from(roomTypes)
    .leftJoin(rooms, eq(rooms.roomTypeId, roomTypes.id))
    .groupBy(roomTypes.name)
    .orderBy(roomTypes.name);
  res.json(stats);
});

// 2. GET /:id — жоқ болса 404
app.get('/api/rooms/:id', async (req, res) => {
  const [room] = await db.select().from(rooms).where(eq(rooms.id, Number(req.params.id)));
  if (!room) return res.status(404).json({ error: 'Бөлме табылмады' });
  res.json(room);
});

// 3. POST — 201 / 400 / 409
app.post('/api/rooms', async (req, res) => {
  const { number, floor, roomTypeId, isAvailable } = req.body ?? {};
  if (!number || !floor || !roomTypeId)
    return res.status(400).json({ error: 'number, floor, roomTypeId міндетті' });
  try {
    const [room] = await db.insert(rooms)
      .values({ number: String(number), floor, roomTypeId, isAvailable }).returning();
    res.status(201).json(room);
  } catch (e) {
    if (pgCode(e) === '23505') return res.status(409).json({ error: 'Мұндай нөмірлі бөлме бар' });
    if (pgCode(e) === '23503' || pgCode(e) === '23514')
      return res.status(400).json({ error: 'Қате деректер (түр немесе қабат)' });
    throw e;
  }
});

// 4a. PUT — жоқ болса 404
app.put('/api/rooms/:id', async (req, res) => {
  const { number, floor, roomTypeId, isAvailable } = req.body ?? {};
  try {
    const [room] = await db.update(rooms)
      .set({ number, floor, roomTypeId, isAvailable })
      .where(eq(rooms.id, Number(req.params.id))).returning();
    if (!room) return res.status(404).json({ error: 'Бөлме табылмады' });
    res.json(room);
  } catch (e) {
    if (pgCode(e) === '23505') return res.status(409).json({ error: 'Мұндай нөмірлі бөлме бар' });
    throw e;
  }
});

// 4b. DELETE — жоқ болса 404, брондауы бар болса 409 (ON DELETE RESTRICT)
app.delete('/api/rooms/:id', async (req, res) => {
  try {
    const [room] = await db.delete(rooms).where(eq(rooms.id, Number(req.params.id))).returning();
    if (!room) return res.status(404).json({ error: 'Бөлме табылмады' });
    res.json({ deleted: room.id });
  } catch (e) {
    if (['23503', '23001'].includes(pgCode(e))) return res.status(409).json({ error: 'Бөлменің брондаулары бар' });
    throw e;
  }
});

// Қосымша: брондау + қызметтер (M:N) — транзакция ішінде
app.post('/api/bookings', async (req, res) => {
  const { guestId, roomId, checkIn, checkOut, services = [] } = req.body ?? {};
  if (!guestId || !roomId || !checkIn || !checkOut)
    return res.status(400).json({ error: 'guestId, roomId, checkIn, checkOut міндетті' });
  try {
    const booking = await db.transaction(async (tx) => {
      const overlap = await tx.select({ id: bookings.id }).from(bookings).where(and(
        eq(bookings.roomId, roomId), ne(bookings.status, 'cancelled'),
        lt(bookings.checkIn, checkOut), gt(bookings.checkOut, checkIn)));
      if (overlap.length) { const err = new Error('busy'); err.status = 409; throw err; }
      const [b] = await tx.insert(bookings).values({ guestId, roomId, checkIn, checkOut }).returning();
      if (services.length)
        await tx.insert(bookingServices).values(
          services.map(s => ({ bookingId: b.id, serviceId: s.serviceId, quantity: s.quantity ?? 1 })));
      return b;
    });
    res.status(201).json(booking);
  } catch (e) {
    if (e.status === 409) return res.status(409).json({ error: 'Бөлме бұл күндері бос емес' });
    if (['23503', '23514'].includes(pgCode(e))) return res.status(400).json({ error: 'Қате деректер' });
    throw e;
  }
});

app.delete('/api/bookings/:id', async (req, res) => {
  const [b] = await db.delete(bookings).where(eq(bookings.id, Number(req.params.id))).returning();
  if (!b) return res.status(404).json({ error: 'Брондау табылмады' });
  res.json({ deleted: b.id });
});

app.get('/api/guests', async (req, res) => {
  res.json(await db.select().from(guests).orderBy(guests.id));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Сервер қатесі' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API: http://localhost:${PORT}/api/rooms`));
