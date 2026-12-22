import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { Wave } from "@/components/wave";
import { getCurrentUser } from "@/lib/auth";

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const user = await getCurrentUser();

  return (
    <section className="relative flex flex-1 flex-col">
      <div className="mx-auto grid w-full max-w-5xl flex-1 items-end gap-6 px-4 pt-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="text-center lg:self-center lg:pb-24 lg:text-left">
          <h1 className="text-4xl leading-tight sm:text-5xl">
            {t.rich("title", {
              line: (text) => <span className="block">{text}</span>,
            })}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-pretty text-soft lg:mx-0">
            {t("text")}
          </p>
          <div className="mx-auto mt-8 flex max-w-xs flex-col gap-4 lg:mx-0">
            {user ? (
              <Button size="lg" asChild>
                <Link href="/feed">{t("enter")}</Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/register">{t("signUp")}</Link>
                </Button>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/login">{t("logIn")}</Link>
                </Button>
              </>
            )}
          </div>
        </div>
        <Mascot className="mx-auto -mb-14 size-64 lg:size-96" />
      </div>
      <div className="relative text-turquoise">
        <Wave className="h-8" />
        <div className="h-24 bg-turquoise" />
      </div>
    </section>
  );
}
