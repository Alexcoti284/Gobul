import { afterAll, inject } from "vitest";

process.env.DATABASE_URL = inject("databaseUrl");
process.env.UPLOAD_DIR = inject("uploadDir");

afterAll(async () => {
  const { pool } = await import("@/db");
  await pool.end();
});
