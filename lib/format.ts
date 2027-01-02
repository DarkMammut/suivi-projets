import type { Locale } from "./i18n";

const intlLocales: Record<Locale, string> = { fr: "fr-FR", en: "en-GB" };

export function formatMoney(cents: number, lang: Locale): string {
  return new Intl.NumberFormat(intlLocales[lang], { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function formatMoneyShort(cents: number, lang: Locale): string {
  return new Intl.NumberFormat(intlLocales[lang], {
    style: "currency",
    currency: "EUR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(cents / 100);
}

export function formatDate(date: string | null, lang: Locale): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat(intlLocales[lang], { timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}
