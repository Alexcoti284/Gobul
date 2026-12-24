"use client";

import { Printer } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function PrintButton({ children }: { children: ReactNode }) {
  return (
    <Button size="lg" onClick={() => window.print()}>
      <Printer aria-hidden />
      {children}
    </Button>
  );
}
