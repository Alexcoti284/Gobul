import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { listSpots } from "@/db/queries/spots";
import { requireUser } from "@/lib/auth";

import { SpotsView } from "./spots-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("spots"))("title") };
}

export default async function SpotsPage({ searchParams }: PageProps<"/spots">) {
  const user = await requireUser();
  const { spot } = await searchParams;
  return (
    <SpotsView
      spots={await listSpots(user.id)}
      initialId={typeof spot === "string" ? spot : undefined}
    />
  );
}
