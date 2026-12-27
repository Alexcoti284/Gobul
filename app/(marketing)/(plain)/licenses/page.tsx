import { readFile } from "node:fs/promises";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("landing"))("licenses") };
}

// The links and the names of files of a text.
const inline = (text: string): ReactNode[] =>
  text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/).map((part, i) => {
    const [, name, href] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
    if (href) {
      return (
        <a
          key={i}
          href={href}
          className="font-bold text-teal-dark underline underline-offset-4"
        >
          {name}
        </a>
      );
    }
    return part.startsWith("`") ? <b key={i}>{part.slice(1, -1)}</b> : part;
  });

// Only the Markdown that the notices use: titles, lists, paragraphs, and the
// licences themselves, which go as they are.
function Notices({ text }: { text: string }) {
  return text.split(/^```\n([\s\S]*?)^```$/m).map((part, i) =>
    i % 2 === 1 ? (
      <pre
        key={i}
        className="mt-4 inked bg-card p-4 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap"
      >
        {part}
      </pre>
    ) : (
      part
        .trim()
        .split(/\n{2,}/)
        .map((block, j) => {
          const key = `${i}-${j}`;
          if (block.startsWith("### ")) {
            return (
              <h3 key={key} className="mt-8 text-lg">
                {block.slice(4)}
              </h3>
            );
          }
          if (block.startsWith("## ")) {
            return (
              <h2 key={key} className="mt-10 text-2xl">
                {block.slice(3)}
              </h2>
            );
          }
          if (block.startsWith("- ")) {
            return (
              <ul key={key} className="mt-4 list-disc space-y-2 pl-5">
                {block
                  .slice(2)
                  .split("\n- ")
                  .map((item) => (
                    <li key={item}>{inline(item)}</li>
                  ))}
              </ul>
            );
          }
          return (
            <p key={key} className="mt-4">
              {inline(block)}
            </p>
          );
        })
    ),
  );
}

export default async function LicensesPage() {
  const t = await getTranslations("landing");
  const notices = await readFile("THIRD_PARTY_NOTICES.md", "utf8");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-8 pb-16">
      <h1 className="text-4xl">{t("licenses")}</h1>
      <div lang="en">
        {/* Its own title is the one above. */}
        <Notices
          text={notices.replaceAll("\r\n", "\n").replace(/^# .*\n/, "")}
        />
      </div>
    </div>
  );
}
