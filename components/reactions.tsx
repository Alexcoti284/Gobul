import { getFormatter, getNow, getTranslations } from "next-intl/server";

import { deleteCommentAction } from "@/actions/social";
import { getReactions, type Target } from "@/db/queries/social";
import { cn } from "@/lib/utils";

import { Author } from "./author";
import { CommentForm } from "./comment-form";
import { ConfirmDelete } from "./confirm-delete";
import { LikeButton } from "./like-button";

type ReactionsProps = {
  viewerId: string;
  target: Target;
  className?: string;
};

// Likes and comments at the end of a public catch or trip.
export async function Reactions({
  viewerId,
  target,
  className,
}: ReactionsProps) {
  const t = await getTranslations("social");
  const format = await getFormatter();
  const now = await getNow();
  const { likes, liked, comments } = await getReactions(viewerId, target);

  return (
    <section id="comments" className={cn("mt-10 scroll-mt-4", className)}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl">{t("comments")}</h2>
        <LikeButton target={target} liked={liked} likes={likes} />
      </div>

      {comments.length === 0 ? (
        <p className="mt-2 text-soft">{t("noComments")}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">
          {comments.map((comment) => (
            <li key={comment.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <Author
                  user={comment.user}
                  detail={format.relativeTime(comment.createdAt, now)}
                />
                {comment.canDelete && (
                  <ConfirmDelete
                    quiet
                    label={t("deleteComment")}
                    title={t("deleteCommentTitle")}
                    text={t("deleteCommentText")}
                    action={deleteCommentAction.bind(null, comment.id)}
                  />
                )}
              </div>
              <p className="mt-3 break-words whitespace-pre-line">
                {comment.body}
              </p>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6">
        <CommentForm target={target} />
      </div>
    </section>
  );
}
