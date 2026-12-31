import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";

export function HomeScene({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <main className="main">
      <p className="eyebrow">{t.home.eyebrow}</p>
      <h1>{t.home.heading}</h1>
      <p className="intro">{t.home.introduction}</p>
      <Link className="button" href={`/${lang}/projets`}>{t.home.cta}</Link>
    </main>
  );
}
