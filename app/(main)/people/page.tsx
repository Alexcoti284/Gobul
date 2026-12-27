import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import { getTranslations } from "next-intl/server";

import { inputClass } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { PersonRow } from "@/components/person-row";
import { PageHeader } from "@/components/page-header";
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
    <>
      <PageHeader act="gavina:idle" title={t("title")} />
      <Form
        action="/people"
        role="search"
        className="mt-6 flex max-w-2xl gap-3"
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
          act="candil:empty"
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
    </>
  );
}

function People({ title, people }: { title?: string; people: Person[] }) {
  if (people.length === 0) return null;
  return (
    <section className="mt-8">
      {title && <h2 className="mb-3 text-xl">{title}</h2>}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:tiles-96">
        {people.map((person) => (
          <li key={person.id}>
            <PersonRow person={person} />
          </li>
        ))}
      </ul>
    </section>
  );
}
