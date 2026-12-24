import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";
import { z } from "zod";

import { AppError, type ErrorCode } from "./errors";

export type Result<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorCode; fields?: Record<string, ErrorCode> };

// For changes that the menu shows too: a trip, a chest, the profile. refresh()
// leaves alone the pages that the browser has already fetched ahead, and those
// bring their own copy of the menu.
export const refreshMenu = () => revalidatePath("/", "layout");

/** The question never got an answer: the database is closed, or starting. */
const isDown = (error: unknown) =>
  error instanceof DrizzleQueryError && !(error.cause instanceof DatabaseError);

// Runs the body of a server action and turns failures into a result that forms
// can show without losing what was typed.
export async function run<T>(body: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await body() };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AppError) {
      return {
        ok: false,
        error: error.code,
        fields: error.field ? { [error.field]: error.code } : undefined,
      };
    }
    if (error instanceof z.ZodError) {
      return {
        ok: false,
        error: "checkFields",
        fields: Object.fromEntries(
          error.issues.map((issue) => [
            String(issue.path[0]),
            issue.message as ErrorCode,
          ]),
        ),
      };
    }
    console.error(error);
    return { ok: false, error: isDown(error) ? "serverDown" : "unexpected" };
  }
}
