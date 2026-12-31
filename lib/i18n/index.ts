import { notFound } from "next/navigation";
import { en } from "./en";
import { fr } from "./fr";

export type Dictionary = typeof fr;
export type Locale = "fr" | "en";

export const locales: Locale[] = ["fr", "en"];

export function hasLocale(locale: string): locale is Locale {
  return (locales as string[]).includes(locale);
}

export function getDictionary(locale: Locale): Dictionary {
  return locale === "fr" ? fr : en;
}

export async function resolveLocale(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return { lang, t: getDictionary(lang) };
}
