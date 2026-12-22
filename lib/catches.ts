import "server-only";

import { and, count, countDistinct, eq, max, ne } from "drizzle-orm";

import { db } from "@/db";
import { catches, spots, trips } from "@/db/schema";

import { AppError } from "./errors";
import { requireOwn } from "./ownership";
import { deletePhoto, uploadPhoto } from "./photos";
import { catchSchema, newCatchSchema } from "./validation";

type CatchInput = ReturnType<typeof catchSchema.parse>;

// From the names of the form to the columns, only for the fields received.
function toColumns<T extends Partial<CatchInput>>(data: T) {
  const { length, lengthSource, weight, ...columns } = data;
  return {
    ...columns,
    ...(length !== undefined && {
      lengthMm: length,
      lengthSource: length === null ? null : (lengthSource ?? "manual"),
    }),
    ...(weight !== undefined && { weightG: weight }),
  };
}

export async function createCatch(
  userId: string,
  input: unknown,
  photo: File | null,
) {
  const { id: clientId, ...data } = newCatchSchema.parse(input);
  await requireOwn(userId, spots, [data.spotId]);
  await requireOwn(userId, trips, [data.tripId]);

  const photoId = photo && (await uploadPhoto(userId, photo));
  const [created] = await db
    .insert(catches)
    .values({ ...toColumns(data), id: clientId, userId, photo: photoId })
    .onConflictDoNothing({ target: catches.id })
    .returning();

  // Sent twice, because the answer got lost on the way: the first one counts.
  if (!created) await deletePhoto(photoId);
  const [saved] = created
    ? [created]
    : await db
        .select()
        .from(catches)
        .where(and(eq(catches.id, clientId), eq(catches.userId, userId)));
  if (!saved) throw new AppError("notFound");

  const [before] = await db
    .select({
      count: count(),
      lengthMm: max(catches.lengthMm),
      weightG: max(catches.weightG),
    })
    .from(catches)
    .where(
      and(
        eq(catches.userId, userId),
        eq(catches.speciesId, saved.speciesId),
        ne(catches.id, saved.id),
      ),
    );
  const [{ species }] = await db
    .select({ species: countDistinct(catches.speciesId) })
    .from(catches)
    .where(eq(catches.userId, userId));

  const beats = (value: number | null, record: number | null) =>
    value !== null && record !== null && value > record;

  return {
    id: saved.id,
    count: before.count + 1,
    species,
    lengthRecord: beats(saved.lengthMm, before.lengthMm),
    weightRecord: beats(saved.weightG, before.weightG),
  };
}

// Changes only the fields that come in the form.
export async function updateCatch(
  userId: string,
  id: string,
  input: Record<string, unknown>,
  photo?: File | "remove",
) {
  const received = Object.fromEntries(
    Object.keys(catchSchema.shape)
      .filter((key) => key in input)
      .map((key) => [key, true]),
  ) as { [key in keyof CatchInput]?: true };
  const data: Partial<CatchInput> = catchSchema.pick(received).parse(input);
  await requireOwn(userId, spots, [data.spotId]);
  await requireOwn(userId, trips, [data.tripId]);

  const isOwn = and(eq(catches.id, id), eq(catches.userId, userId));
  const [current] = await db.select().from(catches).where(isOwn);
  if (!current) throw new AppError("notFound");

  // Saving the same length again does not turn an estimate into a manual one.
  if (data.length === current.lengthMm && !data.lengthSource) {
    delete data.length;
  }

  const newPhoto =
    photo === undefined
      ? current.photo
      : photo === "remove"
        ? null
        : await uploadPhoto(userId, photo);
  await db
    .update(catches)
    .set({ ...toColumns(data), photo: newPhoto })
    .where(isOwn);
  if (newPhoto !== current.photo) await deletePhoto(current.photo);
}

export async function deleteCatch(userId: string, id: string) {
  const [deleted] = await db
    .delete(catches)
    .where(and(eq(catches.id, id), eq(catches.userId, userId)))
    .returning({ photo: catches.photo });
  if (!deleted) throw new AppError("notFound");
  await deletePhoto(deleted.photo);
}
