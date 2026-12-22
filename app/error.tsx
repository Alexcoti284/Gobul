"use client";

import { ErrorMessage, type ErrorProps } from "@/components/error-message";

export default function ErrorPage(props: ErrorProps) {
  return (
    <main className="flex min-h-dvh items-center">
      <ErrorMessage {...props} />
    </main>
  );
}
