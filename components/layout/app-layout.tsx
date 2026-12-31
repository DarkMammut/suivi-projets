import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import logo from "@/public/Logo_La_Jarrie_Chte-Mme.gif";
import { LanguageSwitcher } from "./language-switcher";
import { MainNav, NavList, type NavLink } from "./main-nav";

type Props = { lang: Locale; t: Dictionary; children: React.ReactNode };

export function AppLayout({ lang, t, children }: Props) {
  const links: NavLink[] = [
    { href: `/${lang}`, label: t.nav.home, icon: "home", exact: true },
    { href: `/${lang}/operations`, label: t.nav.operations, icon: "operations" },
    { href: `/${lang}/projets`, label: t.nav.projects, icon: "projects" },
    { href: `/${lang}/marches`, label: t.nav.contracts, icon: "contracts" },
    { href: `/${lang}/import`, label: t.nav.import, icon: "import" },
    { href: `/${lang}/admin/utilisateurs`, label: t.nav.users, icon: "users" },
  ];
  const account: NavLink[] = [{ href: `/${lang}/connexion`, label: t.nav.login, icon: "login" }];

  return (
    <div className="md:grid md:min-h-screen md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 border-b border-line bg-white p-4 md:sticky md:top-0 md:h-screen md:overflow-y-auto md:border-r md:border-b-0">
        <Link className="flex items-center gap-3 md:flex-col md:gap-2 md:py-3" href={`/${lang}`}>
          <Image className="h-16 w-auto md:h-28" src={logo} alt="La Jarrie" loading="eager" unoptimized />
          <span className="text-sm font-bold text-stone">{t.title}</span>
        </Link>
        <Suspense fallback={<NavList label={t.nav.label} links={links} />}>
          <MainNav label={t.nav.label} links={links} />
        </Suspense>
        <div className="flex flex-col gap-3 md:mt-auto md:border-t md:border-line md:pt-3">
          <Suspense fallback={null}>
            <MainNav label={t.login.heading} links={account} />
            <LanguageSwitcher lang={lang} label={t.languageLabel} />
          </Suspense>
        </div>
      </aside>
      <div className="mx-auto w-full max-w-[76rem] px-4 md:px-8">{children}</div>
    </div>
  );
}
