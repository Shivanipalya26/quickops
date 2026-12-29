import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { schema } from "./schema";

const defaultDatabasePath = path.join(process.cwd(), "data", "quickops.db");
const databasePath = process.env.QUICKOPS_DB_PATH || defaultDatabasePath;

if (databasePath !== ":memory:") {
  mkdirSync(path.dirname(databasePath), { recursive: true });
}

const globalForDatabase = globalThis as typeof globalThis & {
  db?: Database.Database;
};

const db = globalForDatabase.db ?? new Database(databasePath);

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.db = db;
}

db.pragma("foreign_keys = ON");
if (databasePath !== ":memory:") {
  db.pragma("journal_mode = WAL");
}

db.exec(schema);

export default db;
