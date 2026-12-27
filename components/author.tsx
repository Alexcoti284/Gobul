import Link from "next/link";

import { UserAvatar, type Face } from "./ui/avatar";

type AuthorProps = {
  user: Face & { username: string };
  detail?: React.ReactNode;
};

export function Author({ user, detail }: AuthorProps) {
  return (
    <Link
      href={`/u/${user.username}`}
      className="flex min-w-0 items-center gap-3 rounded-2xl"
    >
      <UserAvatar user={user} />
      <span className="min-w-0">
        <span className="line-clamp-2 font-extrabold wrap-break-word">
          {user.name}
        </span>
        <span className="block truncate text-sm text-soft">
          {detail ?? `@${user.username}`}
        </span>
      </span>
    </Link>
  );
}
