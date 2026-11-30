const BASE = 'http://localhost:3000/api';
let ok = 0, fail = 0;

async function req(method, path, body) {
  const r = await fetch(BASE + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null; try { data = await r.json(); } catch {}
  return { status: r.status, data };
}
function check(name, cond) {
  if (cond) { ok++; console.log('✔ OK  ', name); }
  else { fail++; console.log('✘ FAIL', name); }
}

const num = 'T' + (Date.now() % 1e6);

let r = await req('GET', '/rooms');
check('GET /rooms → 200, JOIN (typeName бар)', r.status === 200 && Array.isArray(r.data) && r.data[0]?.typeName);

r = await req('GET', '/rooms/1');
check('GET /rooms/1 → 200', r.status === 200 && r.data.id === 1);

r = await req('GET', '/rooms/99999');
check('GET /rooms/99999 → 404', r.status === 404);

r = await req('POST', '/rooms', { number: num, floor: 5, roomTypeId: 1 });
const newId = r.data?.id;
check('POST /rooms → 201', r.status === 201 && newId);

r = await req('POST', '/rooms', { number: num, floor: 5, roomTypeId: 1 });
check('POST /rooms (қайталанған нөмір) → 409', r.status === 409);

r = await req('POST', '/rooms', { number: '', floor: 5 });
check('POST /rooms (бос өрістер) → 400', r.status === 400);

r = await req('PUT', '/rooms/99999', { floor: 2 });
check('PUT /rooms/99999 → 404', r.status === 404);

r = await req('GET', '/rooms/stats');
check('GET /rooms/stats → GROUP BY', r.status === 200 && r.data.length > 0 && 'roomsCount' in r.data[0]);

r = await req('POST', '/bookings', { guestId: 6, roomId: newId, checkIn: '2027-01-10', checkOut: '2027-01-12',
                                    services: [{ serviceId: 1, quantity: 2 }] });
const bookingId = r.data?.id;
check('POST /bookings (транзакция) → 201', r.status === 201);

r = await req('POST', '/bookings', { guestId: 1, roomId: newId, checkIn: '2027-01-11', checkOut: '2027-01-13' });
check('POST /bookings (күндер қиылысады) → 409', r.status === 409);

r = await req('DELETE', `/rooms/${newId}`);
check('DELETE бөлме брондауымен → 409 (RESTRICT)', r.status === 409);

await req('DELETE', `/bookings/${bookingId}`);
r = await req('DELETE', `/rooms/${newId}`);
check('DELETE /rooms/:id → 200', r.status === 200);

r = await req('DELETE', `/rooms/${newId}`);
check('DELETE /rooms/:id (қайта) → 404', r.status === 404);

console.log(`\nНәтиже: ${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
