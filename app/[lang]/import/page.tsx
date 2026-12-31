import { getDatabase } from "@/lib/data";
import { resolveLocale } from "@/lib/i18n";
import { ImportScene } from "@/scenes/import-scene";

export default async function Page({ params }: PageProps<"/[lang]/import">) {
  const { lang, t } = await resolveLocale(params);
  return <ImportScene db={await getDatabase()} lang={lang} t={t} />;
}
