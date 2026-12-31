import { notFound } from "next/navigation";
import { getDatabase, getToday } from "@/lib/data";
import { resolveLocale } from "@/lib/i18n";
import { ProjectScene } from "@/scenes/project-scene";

export default async function Page({ params }: PageProps<"/[lang]/projets/[id]">) {
  const { lang, t } = await resolveLocale(params);
  const { id } = await params;
  const db = await getDatabase();
  const project = db.projets.find((p) => String(p.id) === id);
  if (!project) notFound();

  return <ProjectScene db={db} project={project} today={await getToday()} lang={lang} t={t} />;
}
