import type { ReactNode } from "react";

import type { Act } from "@/data/characters";

import { Character, type Move } from "./character";

type EmptyStateProps = {
  title: string;
  text: string;
  act?: Act;
  move?: Move; // see Character
  // "h1" when it is all there is on the page.
  heading?: "h1" | "h2";
  children?: ReactNode;
};

export function EmptyState({
  title,
  text,
  act = "gobul:sleep",
  move,
  heading: Heading = "h2",
  children,
}: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-8 text-center">
      <Character act={act} move={move} className="size-44" />
      <Heading className="mt-3 text-2xl">{title}</Heading>
      <p className="mt-1 text-pretty text-soft">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
