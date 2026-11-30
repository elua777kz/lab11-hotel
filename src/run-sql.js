import { readFileSync } from 'node:fs';
import { client } from './db.js';

const file = process.argv[2] || 'sql/queries.sql';
const text = readFileSync(file, 'utf8');
// Әр сұранысты түсініктемесімен бірге бөлек орындау
const blocks = text.split(/;\s*\n/).map(s => s.trim()).filter(s => s.replace(/--.*$/gm, '').trim());
for (const block of blocks) {
  const title = (block.match(/^--\s*(.*)$/m) || [, block.slice(0, 60)])[1];
  console.log(`\n=== ${title} ===`);
  const res = await client.query(block);
  if (res.rows.length) console.table(res.rows);
  else console.log(`(жол жоқ; өзгерген: ${res.affectedRows ?? 0})`);
}
await client.close();
