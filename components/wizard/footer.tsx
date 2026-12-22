import type { ReactNode } from "react";

// Stays in view with the buttons of the current step.
export function WizardFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="sticky bottom-0 z-10 border-t-2 border-sand-2 bg-paper pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-3 pb-4 lg:px-10 lg:py-8">
        {children}
      </div>
    </footer>
  );
}
