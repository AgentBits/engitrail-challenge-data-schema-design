import { expect, it } from "vitest";
import { APP_QUERIES } from "../src/app-queries";
import { applySchemaFiles, openDb, runSql, sqlCode } from "../src/booking-db";

it("turns foreign keys on for every connection", () => {
  expect(runSql(openDb(), "PRAGMA foreign_keys")).toEqual([{ foreign_keys: 1 }]);
  const db = openDb();
  applySchemaFiles(db, [
    {
      name: "tiny.sql",
      sql: `CREATE TABLE parent (id INTEGER PRIMARY KEY);
            CREATE TABLE child (parent_id INTEGER REFERENCES parent (id));`,
    },
  ]);
  expect(() => db.exec("INSERT INTO child VALUES (99)")).toThrow(/FOREIGN KEY/);
});

it("says when a schema file has only comments", () => {
  expect(sqlCode("-- todo\n/* later */\n")).toBe("");
  expect(() => applySchemaFiles(openDb(), [{ name: "schema/x.sql", sql: "-- todo" }])).toThrow(
    "schema/x.sql isn't written yet",
  );
});

it("lists the app queries with a value for every placeholder", () => {
  expect(APP_QUERIES.map((q) => q.name)).toEqual([
    "room-day",
    "guest-history",
    "front-desk-day",
    "guest-by-email",
    "room-equipment",
  ]);
  for (const q of APP_QUERIES) expect(q.sql.split("?").length - 1).toBe(q.params.length);
});
