import type en from "@/messages/en.json";

export type ErrorCode = keyof (typeof en)["errors"];

// An error the user can do something about. The code is a key in "errors".
export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public field?: string,
  ) {
    super(code);
  }
}
