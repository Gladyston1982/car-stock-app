// services/db.ts
import * as SQLite from "expo-sqlite";

export type DB = SQLite.SQLiteDatabase;
let dbPromise: Promise<DB> | null = null;

export async function getDb(): Promise<DB> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync("estoque-veiculos.db");
      await db.execAsync("PRAGMA journal_mode = WAL;");

      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          login TEXT UNIQUE NOT NULL,
          senha TEXT NOT NULL,
          nome TEXT,
          role TEXT DEFAULT 'user',
          created_at TEXT DEFAULT (datetime('now'))
        );
      `);

      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS vehicles (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          marca TEXT NOT NULL,
          modelo TEXT NOT NULL,
          ano INTEGER,
          valor REAL,
          ipva_pago INTEGER DEFAULT 0,
          vendido INTEGER DEFAULT 0,
          revisao TEXT,
          comentarios TEXT,
          cliente_nome TEXT,
          cliente_contato TEXT,
          created_at TEXT DEFAULT (datetime('now'))
        );
      `);

      return db;
    })();
  }
  return dbPromise;
}
