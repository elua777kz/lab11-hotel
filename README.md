# Lab 11 — Нұсқа 4: Қонақ үй

Кестелер: room_types, rooms, guests, bookings, services, booking_services (M:N).

```
npm install        # егер стартердің node_modules жоқ болса
npm run init       # ДҚ дайын. rooms = 8
npm run sql -- sql/queries.sql
npm start          # http://localhost:3000/api/rooms
npm run check      # басқа терминалда → 13 OK, 0 FAIL
```

API: GET /api/rooms (JOIN), GET /api/rooms/stats (GROUP BY), GET /api/rooms/:id,
POST /api/rooms (201/400/409), PUT /api/rooms/:id, DELETE /api/rooms/:id (404, 409 RESTRICT),
POST /api/bookings (транзакция: брондау + қызметтер), DELETE /api/bookings/:id, GET /api/guests.
