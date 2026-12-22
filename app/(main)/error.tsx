"use client";

import { ErrorMessage, type ErrorProps } from "@/components/error-message";

// Inside the layout, so the navigation stays when a single page fails.
export default function ErrorPage(props: ErrorProps) {
  return (
    <div className="flex min-h-[60dvh] items-center">
      <ErrorMessage {...props} />
    </div>
  );
}
