import type { MetadataRoute } from "next";

import { appUrl } from "@/config/url";

export const dynamic = "force-dynamic";

// What there is to see without an account.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/register", "/login", "/marker", "/privacy", "/licenses"].map(
    (path) => ({ url: appUrl + path }),
  );
}
