import type { NextRequest } from "next/server";
import { z } from "zod";

import { canSeePhoto } from "@/db/queries/photos";
import { getCurrentUser } from "@/lib/auth";
import { readPhoto } from "@/lib/photos";

// Photos live outside "public" because a private catch has a private photo.
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/photos/[id]">,
) {
  const viewer = await getCurrentUser();
  const { id } = await params;
  const size =
    request.nextUrl.searchParams.get("size") === "small" ? "small" : "large";

  const allowed =
    viewer &&
    z.uuid().safeParse(id).success &&
    (await canSeePhoto(viewer.id, id));
  const photo = allowed && (await readPhoto(id, size).catch(() => null));
  if (!photo) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
