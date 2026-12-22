import { useTranslations } from "next-intl";

import type { Person } from "@/db/queries/users";

import { Author } from "./author";
import { FollowButton } from "./follow-button";

export function PersonRow({ person }: { person: Person }) {
  const t = useTranslations("units");
  return (
    <div className="flex items-center justify-between gap-3 rounded-3xl border-2 border-sand-2 bg-white p-3">
      <Author
        user={person}
        detail={
          <>
            @{person.username}
            <span className="hidden sm:inline">
              {" · "}
              {t("catches", { count: person.catches })}
            </span>
          </>
        }
      />
      <FollowButton username={person.username} isFollowed={person.isFollowed} />
    </div>
  );
}
