import type { Metadata } from "next";
import { getDatabase, getToday } from "@/lib/data";
import type { Statut } from "@/lib/data/types";
import { resolveLocale } from "@/lib/i18n";
import { ContractsScene } from "@/scenes/contracts-scene";

export async function generateMetadata({ params }: PageProps<"/[lang]/marches">): Promise<Metadata> {
  const { t } = await resolveLocale(params);
  return { title: `${t.contracts.heading} | ${t.title}` };
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/marches">) {
  const { lang, t } = await resolveLocale(params);
  const query = await searchParams;
  const [db, today] = await Promise.all([getDatabase(), getToday()]);
  const statut = typeof query.statut === "string" && Object.hasOwn(t.statuses, query.statut) ? (query.statut as Statut) : "";

  return (
    <ContractsScene
      db={db}
      today={today}
      lang={lang}
      t={t}
      filters={{ statut, q: typeof query.q === "string" ? query.q : "" }}
    />
  );
}
