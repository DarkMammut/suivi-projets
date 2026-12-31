import { resolveLocale } from "@/lib/i18n";
import { HomeScene } from "@/scenes/home-scene";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await resolveLocale(params);
  return <HomeScene lang={lang} t={t} />;
}
