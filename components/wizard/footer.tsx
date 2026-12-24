import type { ReactNode } from "react";

// Stays in view with the buttons of the current step.
export function WizardFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="sticky bottom-0 z-10 border-t-[1.5px] border-line bg-paper pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-5xl items-center justify-end gap-3 px-4 pt-3 pb-4 lg:px-10 lg:py-5">
        {children}
      </div>
    </footer>
  );
}
