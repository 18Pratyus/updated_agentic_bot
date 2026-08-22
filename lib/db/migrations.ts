import type Database from "better-sqlite3";

/**
 * Additive column migrations.
 *
 * schema.ts uses CREATE TABLE IF NOT EXISTS, which is a no-op once a table
 * exists — so a column added to a table definition there never reaches a
 * database that was created before the change. This file closes that gap:
 * for every column listed below, it is added only if the live table doesn't
 * already have it.
 *
 * Deliberately additive-only. Renames, drops and type changes need a real
 * table rebuild and should be written as an explicit one-off, not smuggled
 * into a list that runs on every boot.
 *
 * To add a column: put it in schema.ts (so fresh databases get it) AND here
 * (so existing ones do). Both, always — they are two halves of one change.
 */
const ADDED_COLUMNS: Record<string, Record<string, string>> = {
  // Point 9 (Self-RAG): the original rag_jobs draft predates the per-user
  // agent registry and the user-tunable chunking config.
  rag_jobs: {
    rag_agent_id: "TEXT REFERENCES rag_agents(rag_agent_id)",
    storage_mode: "TEXT NOT NULL DEFAULT 'platform'",
    source_filename: "TEXT",
    char_count: "INTEGER",
    chunk_size: "INTEGER",
    chunk_overlap: "INTEGER",
    embedded_count: "INTEGER NOT NULL DEFAULT 0",
    embedding_model: "TEXT",
    embedding_dimension: "INTEGER",
    created_at: "TEXT",
  },
};

function existingColumns(connection: Database.Database, table: string): Set<string> {
  const rows = connection.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  return new Set(rows.map((row) => row.name));
}

export function runMigrations(connection: Database.Database): void {
  for (const [table, columns] of Object.entries(ADDED_COLUMNS)) {
    const present = existingColumns(connection, table);
    // An empty set means the table isn't there at all — schema.ts will have
    // just created it with every column, so there is nothing to patch.
    if (present.size === 0) continue;

    for (const [column, definition] of Object.entries(columns)) {
      if (present.has(column)) continue;
      connection.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  }
}
