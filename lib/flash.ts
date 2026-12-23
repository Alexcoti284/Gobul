import "server-only";

import { cookies } from "next/headers";

import { FLASH_COOKIE, type Flash } from "@/config/flash";

// Leaves a notice for the next page. The browser reads it and deletes it, so it
// is only the name of a text.
export async function flash(name: Flash) {
  (await cookies()).set(FLASH_COOKIE, name, {
    path: "/",
    sameSite: "lax",
    maxAge: 20,
  });
}
