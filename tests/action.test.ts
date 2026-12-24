import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { expect, it, vi } from "vitest";

import { db } from "@/db";
import { run } from "@/lib/action";

it("tells a closed database from a query that fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const closed = drizzle("postgresql://app:app@localhost:1/app");

  expect(await run(() => closed.execute(sql`select 1`))).toEqual({
    ok: false,
    error: "serverDown",
  });
  expect(await run(() => db.execute(sql`select nothing`))).toEqual({
    ok: false,
    error: "unexpected",
  });
});
