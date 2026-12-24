import { inspect } from "node:util";
import { DrizzleQueryError } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

// The error of a failed query carries its values, and errors end up in the logs.
// An e-mail or the place of a private spot must not.
Object.assign(DrizzleQueryError.prototype, {
  [inspect.custom](this: DrizzleQueryError) {
    return `Failed query: ${this.query}\n${this.cause?.stack}`;
  },
});

function createPool() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Opening a connection takes longer than most queries, so they stay open.
    idleTimeoutMillis: 10 * 60_000,
    // Nobody waits forever for a database that does not answer.
    connectionTimeoutMillis: 5000,
  });
  // Without this, PostgreSQL restarting would stop the app too.
  pool.on("error", (error) => console.error("Database:", error.message));
  return pool;
}

// "next dev" reloads modules, so the pool is kept to avoid piling up connections.
const globals = globalThis as unknown as { pool?: Pool };

export const pool = (globals.pool ??= createPool());

export const db = drizzle(pool, { schema, casing: "snake_case" });
