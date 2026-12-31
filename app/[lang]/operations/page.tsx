import type { Metadata } from "next";
import { getDatabase, getToday } from "@/lib/data";
import { resolveLocale } from "@/lib/i18n";
import { OperationsScene } from "@/scenes/operations-scene";

export async function generateMetadata({ params }: PageProps<"/[lang]/operations">): Promise<Metadata> {
  const { t } = await resolveLocale(params);
  return { title: `${t.operations.heading} | ${t.title}` };
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/operations">) {
  const { lang, t } = await resolveLocale(params);
  const query = await searchParams;
  const [db, today] = await Promise.all([getDatabase(), getToday()]);
  const annee = Number(query.annee);

  return <OperationsScene db={db} lang={lang} t={t} year={Number.isInteger(annee) && annee > 0 ? annee : Number(today.slice(0, 4))} />;
}
