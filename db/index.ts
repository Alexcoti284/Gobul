import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

function createPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  // Without this, PostgreSQL restarting would stop the app too.
  pool.on("error", (error) => console.error("Database:", error.message));
  return pool;
}

// "next dev" reloads modules, so the pool is kept to avoid piling up connections.
const globals = globalThis as unknown as { pool?: Pool };

export const pool = (globals.pool ??= createPool());

export const db = drizzle(pool, { schema, casing: "snake_case" });
