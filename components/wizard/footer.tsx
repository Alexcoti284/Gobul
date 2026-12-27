import type { ReactNode } from "react";

// Stays in view with the buttons of the current step.
export function WizardFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="ruled-t sticky bottom-0 z-10 bg-paper pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-page items-center justify-end gap-3 px-4 pt-3 pb-4 lg:px-10 lg:py-5">
        {children}
      </div>
    </footer>
  );
}
