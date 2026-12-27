import type { ReactNode } from "react";

import type { Act } from "@/data/characters";
import { cn } from "@/lib/utils";

import { Greeter } from "./greeter";
import { Letters } from "./letters";

type PageHeaderProps = {
  title: string;
  text?: string;
  act: Act; // who receives you
  children?: ReactNode; // buttons
};

// The top of each section, with whoever takes care of it.
export function PageHeader({ title, text, act, children }: PageHeaderProps) {
  // His chin is higher than the feet of the others.
  const isGobul = act.startsWith("gobul:");
  return (
    <header className="relative flex items-end gap-4 lg:gap-6">
      {/* The line where whoever receives you stands. */}
      <svg
        aria-hidden
        viewBox="0 0 400 4"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-1.5 w-full stroke-pen"
        fill="none"
        strokeWidth="2.5"
      >
        <path
          d="M0 2.6Q50 0.9 110 2.2T230 1.9 330 2.6 400 1.7"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="min-w-0 flex-1 pb-4 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:pb-5">
        <h1 className="text-3xl leading-tight wrap-break-word sm:text-4xl">
          <Letters>{title}</Letters>
        </h1>
        {text && <p className="mt-1 text-pretty text-soft lg:w-full">{text}</p>}
        {children && <div className="mt-4 flex gap-3 lg:mt-0">{children}</div>}
      </div>
      <Greeter
        act={act}
        className={cn(
          "size-24 shrink-0 sm:size-32 lg:size-36",
          isGobul && "translate-y-[3.5%]",
        )}
      />
    </header>
  );
}
