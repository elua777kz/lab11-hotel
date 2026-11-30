-- 1. INNER JOIN (3 кесте): брондау + қонақ + бөлме
SELECT b.id, g.full_name, r.number AS room, b.check_in, b.check_out, b.status
FROM bookings b
JOIN guests g ON g.id = b.guest_id
JOIN rooms  r ON r.id = b.room_id
ORDER BY b.check_in;

-- 2. LEFT JOIN: ешқашан брондалмаған бөлмелер
SELECT r.number, r.floor
FROM rooms r
LEFT JOIN bookings b ON b.room_id = r.id
WHERE b.id IS NULL;

-- 3. GROUP BY + HAVING: 1-ден көп брондауы бар қонақтар
SELECT g.full_name, COUNT(b.id) AS bookings_count
FROM guests g
JOIN bookings b ON b.guest_id = g.id
GROUP BY g.id, g.full_name
HAVING COUNT(b.id) > 1;

-- 4. Ішкі сұраныс: бағасы орташадан жоғары бөлмелер
SELECT r.number, rt.name, rt.price_per_night
FROM rooms r
JOIN room_types rt ON rt.id = r.room_type_id
WHERE rt.price_per_night > (SELECT AVG(price_per_night) FROM room_types);

-- 5. Шартты UPDATE: шығу күні өткен checked_in → checked_out
UPDATE bookings
SET status = 'checked_out'
WHERE status = 'checked_in' AND check_out <= DATE '2026-12-01'
RETURNING id, status;

-- 6. ORDER BY + LIMIT: ең қымбат 3 брондау (түн саны × баға)
SELECT b.id, g.full_name, r.number,
       (b.check_out - b.check_in) * rt.price_per_night AS total
FROM bookings b
JOIN guests g      ON g.id = b.guest_id
JOIN rooms r       ON r.id = b.room_id
JOIN room_types rt ON rt.id = r.room_type_id
WHERE b.status <> 'cancelled'
ORDER BY total DESC
LIMIT 3;

-- 7. Қосымша: түрлер бойынша статистика (бөлме саны, брондау саны)
SELECT rt.name, COUNT(DISTINCT r.id) AS rooms, COUNT(b.id) AS bookings
FROM room_types rt
LEFT JOIN rooms r    ON r.room_type_id = rt.id
LEFT JOIN bookings b ON b.room_id = r.id
GROUP BY rt.name
ORDER BY bookings DESC;
