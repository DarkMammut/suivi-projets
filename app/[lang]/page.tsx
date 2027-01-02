import { getDatabase, getToday } from "@/lib/data";
import { resolveLocale } from "@/lib/i18n";
import { HomeScene } from "@/scenes/home-scene";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await resolveLocale(params);
  const [db, today] = await Promise.all([getDatabase(), getToday()]);
  return <HomeScene db={db} today={today} lang={lang} t={t} />;
}
