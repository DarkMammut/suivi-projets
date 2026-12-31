import type { Metadata } from "next";
import { resolveLocale } from "@/lib/i18n";
import { LoginScene } from "@/scenes/login-scene";

export async function generateMetadata({ params }: PageProps<"/[lang]/connexion">): Promise<Metadata> {
  const { t } = await resolveLocale(params);
  return { title: `${t.login.heading} | ${t.title}` };
}

export default async function Page({ params }: PageProps<"/[lang]/connexion">) {
  const { t } = await resolveLocale(params);
  return <LoginScene t={t} />;
}
