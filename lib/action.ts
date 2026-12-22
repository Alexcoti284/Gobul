import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

import type en from "@/messages/en.json";

export type ErrorCode = keyof (typeof en)["errors"];

export type Result<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorCode; fields?: Record<string, ErrorCode> };

// An error the user can do something about. The code is a key in "errors".
export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public field?: string,
  ) {
    super(code);
  }
}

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
    return { ok: false, error: "unexpected" };
  }
}
