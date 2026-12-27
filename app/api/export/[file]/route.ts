import { getTimeZone, getTranslations } from "next-intl/server";

import { siteName } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { exports } from "@/lib/export";

const isExport = (file: string): file is keyof typeof exports =>
  Object.hasOwn(exports, file);

export async function GET(
  _: Request,
  { params }: RouteContext<"/api/export/[file]">,
) {
  const user = await getCurrentUser();
  const { file } = await params;
  if (!user || !isExport(file)) return new Response(null, { status: 404 });

  const t = await getTranslations();
  const rows = await exports[file](user.id, t, await getTimeZone());
  const name = `${siteName}-${t(`export.${file}`)}`.toLowerCase();

  return new Response(toCsv(rows, user.locale), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
