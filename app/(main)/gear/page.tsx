import { Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { GearDialog } from "@/components/gear-dialog";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { gearTypes } from "@/data/catalog";
import { listGear } from "@/db/queries/gear";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("gear"))("title") };
}

export default async function GearPage() {
  const user = await requireUser();
  const t = await getTranslations();
  const items = await listGear(user.id);

  return (
    <>
      <PageHeader act="rumbo:idle" title={t("gear.title")}>
        <GearDialog>
          <Button variant="secondary">
            <Plus aria-hidden strokeWidth={3} />
            {t("common.add")}
          </Button>
        </GearDialog>
      </PageHeader>

      {items.length === 0 && (
        <EmptyState
          act="candil:empty"
          title={t("gear.emptyTitle")}
          text={t("gear.emptyText")}
        />
      )}
      {gearTypes
        .filter((type) => items.some((item) => item.type === type))
        .map((type) => (
          <section
            key={type}
            className="mt-8 gap-6 lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)]"
          >
            <h2 className="text-xl">{t(`gearTypes.${type}`)}</h2>
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-0 lg:tiles-64">
              {items
                .filter((item) => item.type === type)
                .map((item) => (
                  <li key={item.id}>
                    <GearDialog item={item}>
                      <button
                        type="button"
                        className="group flex size-full card cursor-pointer items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-mist"
                      >
                        <span className="min-w-0">
                          <span className="block font-extrabold break-words">
                            {item.name}
                          </span>
                          {item.brand && (
                            <span className="block font-bold break-words text-soft">
                              {item.brand}
                            </span>
                          )}
                          {item.notes && (
                            <span className="mt-1 block text-sm break-words whitespace-pre-line">
                              {item.notes}
                            </span>
                          )}
                          <span className="mt-1 block text-sm font-bold text-soft">
                            {t("gear.used", { count: item.trips })}
                          </span>
                        </span>
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-soft group-hover:bg-teal-1 group-hover:text-teal-dark">
                          <Pencil
                            role="img"
                            aria-label={t("common.edit")}
                            className="size-4"
                            strokeWidth={2.5}
                          />
                        </span>
                      </button>
                    </GearDialog>
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </>
  );
}
