import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales } from "./dictionaries";
import "../globals.css";

type Props = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dictionary = getDictionary(lang);
  return { title: dictionary.title, description: dictionary.description };
}

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dictionary = getDictionary(lang);

  return (
    <html lang={lang}>
      <body>
        <div className="shell">
          <header className="header">
            <span className="brand">{dictionary.title}</span>
            <nav className="languages" aria-label={dictionary.languageLabel}>
              <Link href="/fr" hrefLang="fr" lang="fr" aria-current={lang === "fr" ? "page" : undefined}>
                Français
              </Link>
              <Link href="/en" hrefLang="en" lang="en" aria-current={lang === "en" ? "page" : undefined}>
                English
              </Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
