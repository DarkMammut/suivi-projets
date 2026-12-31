"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Flag } from "@/components/ui/flag";
import { Icon } from "@/components/ui/icons";
import { locales, type Locale } from "@/lib/i18n";

const names: Record<Locale, string> = { fr: "Français", en: "English" };

export function LanguageSwitcher({ lang, label }: { lang: Locale; label: string }) {
  const pathname = usePathname();
  const suffix = pathname.slice(`/${lang}`.length);
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative text-sm"
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        className="flex w-full items-center gap-2 rounded-lg border border-line bg-white px-3 py-2"
        aria-expanded={open}
        aria-label={`${label} : ${names[lang]}`}
        onClick={(event) => {
          event.currentTarget.focus(); // Safari ne donne pas le focus au clic.
          setOpen(!open);
        }}
      >
        <Flag locale={lang} />
        <span className="grow text-left">{names[lang]}</span>
        <Icon name="chevron" className="size-4" />
      </button>
      {open && (
        <ul className="absolute bottom-full left-0 z-10 mb-1 w-full min-w-36 rounded-lg border border-line bg-white p-1 shadow-lg">
          {locales.map((locale) => (
            <li key={locale}>
              <Link
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-brand-soft aria-[current=page]:font-bold"
                href={`/${locale}${suffix}`}
                hrefLang={locale}
                lang={locale}
                aria-current={locale === lang ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Flag locale={locale} />
                {names[locale]}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
