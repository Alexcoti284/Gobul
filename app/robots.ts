import type { MetadataRoute } from "next";

import { appUrl } from "@/config/url";

// The address is only known once it is running, so it cannot be built before.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
