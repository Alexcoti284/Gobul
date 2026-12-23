import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import { getTranslations } from "next-intl/server";

import { inputClass } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { PersonRow } from "@/components/person-row";
import { Button } from "@/components/ui/button";
import {
  getFollowed,
  getRecentlyActive,
  searchPeople,
  type Person,
} from "@/db/queries/users";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("people"))("title") };
}

export default async function PeoplePage({
  searchParams,
}: PageProps<"/people">) {
  const user = await requireUser();
  const t = await getTranslations("people");
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 40) : "";
  const found = query ? await searchPeople(user.id, query) : null;

  return (
    <div className="mx-auto max-w-2xl lg:max-w-none">
      <h1 className="text-3xl">{t("title")}</h1>
      <Form
        action="/people"
        role="search"
        className="mt-4 flex max-w-2xl gap-3"
      >
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-soft"
          />
          <input
            key={query}
            type="search"
            name="q"
            defaultValue={query}
            maxLength={40}
            aria-label={t("search")}
            placeholder={t("search")}
            className={`${inputClass} pl-12`}
          />
        </div>
        <Button type="submit">{t("go")}</Button>
      </Form>

      {found?.length === 0 && (
        <EmptyState
          gesture="lost"
          title={t("noneTitle")}
          text={t("noneText")}
        />
      )}
      {found ? (
        <People people={found} />
      ) : (
        <>
          <People title={t("following")} people={await getFollowed(user.id)} />
          <People
            title={t("active")}
            people={await getRecentlyActive(user.id)}
          />
        </>
      )}
    </div>
  );
}

function People({ title, people }: { title?: string; people: Person[] }) {
  if (people.length === 0) return null;
  return (
    <section className="mt-6 lg:mt-10">
      {title && <h2 className="mb-3 text-xl">{title}</h2>}
      <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        {people.map((person) => (
          <li key={person.id}>
            <PersonRow person={person} />
          </li>
        ))}
      </ul>
    </section>
  );
}
