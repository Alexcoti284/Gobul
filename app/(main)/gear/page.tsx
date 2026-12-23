import { Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { GearDialog } from "@/components/gear-dialog";
import { PixelIcon } from "@/components/pixel-icon";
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
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl">{t("gear.title")}</h1>
        <GearDialog>
          <Button>
            <Plus aria-hidden strokeWidth={3} />
            {t("common.add")}
          </Button>
        </GearDialog>
      </div>

      {items.length === 0 && (
        <EmptyState title={t("gear.emptyTitle")} text={t("gear.emptyText")} />
      )}
      {gearTypes
        .filter((type) => items.some((item) => item.type === type))
        .map((type) => (
          <section key={type} className="mt-8">
            <h2 className="flex items-center gap-3 text-xl">
              <span className="flex w-8 justify-center">
                <PixelIcon name={type} />
              </span>
              {t(`gearTypes.${type}`)}
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items
                .filter((item) => item.type === type)
                .map((item) => (
                  <li key={item.id}>
                    <GearDialog item={item}>
                      <button
                        type="button"
                        className="flex size-full cursor-pointer items-start justify-between gap-3 rounded-3xl border-2 border-sand-2 bg-card p-4 text-left hover:bg-sand-1"
                      >
                        <span className="min-w-0">
                          <span className="block font-extrabold break-words">
                            {item.name}
                          </span>
                          {item.brand && (
                            <span className="block font-semibold break-words text-soft">
                              {item.brand}
                            </span>
                          )}
                          {item.notes && (
                            <span className="mt-1 block text-sm break-words whitespace-pre-line">
                              {item.notes}
                            </span>
                          )}
                          <span className="mt-1 block text-sm font-semibold text-soft">
                            {t("gear.used", { count: item.trips })}
                          </span>
                        </span>
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-turquoise-1 text-turquoise-dark">
                          <Pencil
                            role="img"
                            aria-label={t("common.edit")}
                            className="size-4"
                            strokeWidth={3}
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
