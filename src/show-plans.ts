// Prints SQLite's plan for each app query with your schema: npm run plans
import { APP_QUERIES } from "./app-queries.ts";
import { applySchema, openDb, queryPlan } from "./booking-db.ts";

const db = openDb();
applySchema(db);
for (const query of APP_QUERIES) {
  console.log(`${query.name}:`);
  for (const step of queryPlan(db, query.sql, ...query.params)) console.log(`  ${step}`);
}
