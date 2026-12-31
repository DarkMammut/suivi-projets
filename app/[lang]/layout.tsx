import type { Metadata } from "next";
import { AppLayout } from "@/components/layout/app-layout";
import { locales, resolveLocale } from "@/lib/i18n";
import "../globals.css";

type Props = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await resolveLocale(params);
  return { title: t.title, description: t.description };
}

export default async function RootLayout({ children, params }: Props) {
  const { lang, t } = await resolveLocale(params);

  return (
    <html lang={lang}>
      <body>
        <AppLayout lang={lang} t={t}>{children}</AppLayout>
      </body>
    </html>
  );
}
