import type { ComponentProps, ReactNode } from "react";

import { Mascot } from "./mascot";

type EmptyStateProps = {
  title: string;
  text: string;
  mood?: ComponentProps<typeof Mascot>["mood"];
  // "h1" when it is all there is on the page.
  heading?: "h1" | "h2";
  children?: ReactNode;
};

export function EmptyState({
  title,
  text,
  mood = "asleep",
  heading: Heading = "h2",
  children,
}: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-10 text-center">
      <Mascot mood={mood} />
      <Heading className="mt-4 text-xl">{title}</Heading>
      <p className="mt-1 text-pretty text-soft">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
