import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

const expoDb = openDatabaseSync('trace_db.sqlite');

expoDb.execSync(`DROP TABLE IF EXISTS notes;`);
expoDb.execSync(`
  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    title TEXT,
    content TEXT,
    type TEXT NOT NULL,
    audio_path TEXT,
    image_path TEXT,
    timestamp INTEGER NOT NULL,
    date TEXT NOT NULL
  );
`);

export const db = drizzle(expoDb, { schema });