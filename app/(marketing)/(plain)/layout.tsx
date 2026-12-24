import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";

export default function PlainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter className="bg-navy text-navy-soft" />
    </>
  );
}
