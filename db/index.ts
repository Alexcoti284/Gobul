import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

// "next dev" reloads modules, so the pool is kept to avoid piling up connections.
const globals = globalThis as unknown as { pool?: Pool };

export const pool = (globals.pool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
}));

export const db = drizzle(pool, { schema, casing: "snake_case" });
