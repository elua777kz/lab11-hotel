import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import * as schema from './schema.js';

export const client = new PGlite('./pgdata');
export const db = drizzle(client, { schema });
