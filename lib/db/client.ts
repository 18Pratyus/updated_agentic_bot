import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA_SQL } from "./schema";
import { runMigrations } from "./migrations";

// Deliberately not named "data" — that directory is reserved for static
// app data (e.g. dummy-conversations.ts) and must never be rm -rf'd together
// with the database file.
const DB_DIR = path.join(process.cwd(), "db");
const DB_PATH = path.join(DB_DIR, "agentbot.db");

function createConnection(): Database.Database {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const connection = new Database(DB_PATH);
  connection.pragma("journal_mode = WAL");
  connection.pragma("foreign_keys = ON");
  connection.exec(SCHEMA_SQL);
  // Creates tables that are missing; runMigrations then adds columns that
  // were introduced after this database file was first created.
  runMigrations(connection);
  return connection;
}

// Cached on globalThis so Next.js dev-mode hot reload doesn't reopen the
// file on every module re-evaluation (which better-sqlite3 does not like).
const globalForDb = globalThis as unknown as { agentbotDb?: Database.Database };

export const db = globalForDb.agentbotDb ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.agentbotDb = db;
}
