import { readFileSync } from 'node:fs';
import { client } from './db.js';

await client.exec(readFileSync('sql/schema.sql', 'utf8'));
await client.exec(readFileSync('sql/seed.sql', 'utf8'));
const { rows } = await client.query('SELECT COUNT(*)::int AS n FROM rooms');
console.log(`БД готова / ДҚ дайын. rooms = ${rows[0].n}`);
await client.close();
