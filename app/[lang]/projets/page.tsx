import type { Metadata } from "next";
import { getDatabase, getToday } from "@/lib/data";
import type { Statut } from "@/lib/data/types";
import { resolveLocale } from "@/lib/i18n";
import { ProjectsScene } from "@/scenes/projects-scene";

export async function generateMetadata({ params }: PageProps<"/[lang]/projets">): Promise<Metadata> {
  const { t } = await resolveLocale(params);
  return { title: `${t.projects.heading} | ${t.title}` };
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/projets">) {
  const { lang, t } = await resolveLocale(params);
  const query = await searchParams;
  const [db, today] = await Promise.all([getDatabase(), getToday()]);

  const annee = Number(query.annee);
  const statut = typeof query.statut === "string" && Object.hasOwn(t.statuses, query.statut) ? (query.statut as Statut) : "";

  return (
    <ProjectsScene
      db={db}
      today={today}
      lang={lang}
      t={t}
      filters={{
        annee: Number.isInteger(annee) && annee > 0 ? annee : Number(today.slice(0, 4)),
        statut,
        q: typeof query.q === "string" ? query.q : "",
      }}
    />
  );
}
