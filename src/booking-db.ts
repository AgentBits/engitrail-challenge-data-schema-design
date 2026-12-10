// The booking database and small helpers. You don't need to change this file: your work is the
// schema in schema/*.sql.
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Row = Record<string, string | number | null>;
export type SqlFile = { name: string; sql: string };

const SCHEMA_DIR = new URL("../schema/", import.meta.url);

/**
 * A fresh, empty in-memory database. SQLite only enforces foreign keys when the connection
 * turns them on, so this does it for every connection it opens.
 */
export function openDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

/** The SQL with its comments removed and trimmed: "" means nothing has been written yet. */
export function sqlCode(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/--.*$/gm, "")
    .trim();
}

/** Runs each schema file in turn. A file with only comments throws "<name> isn't written yet". */
export function applySchemaFiles(db: DatabaseSync, files: SqlFile[]): void {
  for (const file of files) {
    if (sqlCode(file.sql) === "") throw new Error(`${file.name} isn't written yet`);
    db.exec(file.sql);
  }
}

/** Applies schema/*.sql, in file-name order. */
export function applySchema(db: DatabaseSync): void {
  const names = readdirSync(SCHEMA_DIR)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  applySchemaFiles(
    db,
    names.map((name) => ({
      name: `schema/${name}`,
      sql: readFileSync(new URL(name, SCHEMA_DIR), "utf8"),
    })),
  );
}

/** Inserts the sample rows from data/sample.sql. */
export function loadSample(db: DatabaseSync): void {
  db.exec(readFileSync(new URL("../data/sample.sql", import.meta.url), "utf8"));
}

/** Runs one SQL statement and returns its rows as plain objects. */
export function runSql(db: DatabaseSync, sql: string, ...params: (string | number)[]): Row[] {
  return db
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as Row);
}

/** The steps SQLite plans for a query (EXPLAIN QUERY PLAN), one line each. */
export function queryPlan(db: DatabaseSync, sql: string, ...params: (string | number)[]): string[] {
  return runSql(db, `EXPLAIN QUERY PLAN ${sql}`, ...params).map((row) => String(row.detail));
}
