import type { ReactNode } from "react";

import type { Act } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";

import { Greeter } from "./greeter";
import { Letters } from "./letters";

type PageHeaderProps = {
  title: string;
  text?: string;
  act: Act; // who receives you
  hat?: Hat; // when it is someone else's Gobul
  skin?: Skin;
  image?: ReactNode; // before the title
  children?: ReactNode; // buttons
};

// The top of each section, with whoever takes care of it.
export function PageHeader({
  title,
  text,
  image,
  children,
  ...greeter
}: PageHeaderProps) {
  return (
    <header className="flex items-center gap-4 lg:gap-6">
      {image}
      <div className="min-w-0 flex-1">
        <h1 className="text-3xl leading-tight wrap-break-word sm:text-4xl">
          <Letters>{title}</Letters>
        </h1>
        {text && <p className="mt-1 text-pretty text-soft">{text}</p>}
        {children && <div className="mt-4 flex gap-3">{children}</div>}
      </div>
      <Greeter
        {...greeter}
        className="size-24 shrink-0 sm:size-32 lg:size-36"
      />
    </header>
  );
}
