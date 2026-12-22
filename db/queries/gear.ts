import "server-only";

import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { gear, tripGear } from "@/db/schema";

export async function listGear(userId: string) {
  return db
    .select({
      id: gear.id,
      type: gear.type,
      name: gear.name,
      brand: gear.brand,
      notes: gear.notes,
      trips: db.$count(tripGear, eq(tripGear.gearId, gear.id)),
    })
    .from(gear)
    .where(eq(gear.userId, userId))
    .orderBy(asc(gear.type), asc(gear.name));
}
export type GearItem = Awaited<ReturnType<typeof listGear>>[number];
