import type { ReactNode } from "react";

import { requireUser } from "@/lib/auth";

// Full screen, without navigation: one thing at a time.
export default async function LogLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return <div className="flex min-h-dvh flex-col">{children}</div>;
}
