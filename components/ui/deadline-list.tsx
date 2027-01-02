import Link from "next/link";
import type { Echeance } from "@/lib/calculs";
import { fill, formatDate } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import { Card } from "./page";

type Props = { items: Echeance[]; today: string; lang: Locale; t: Dictionary };

export function DeadlineList({ items, today, lang, t }: Props) {
  const remaining = (date: string) => {
    const days = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
    if (days === 0) return t.deadlines.today;
    return days === 1 ? t.deadlines.tomorrow : fill(t.deadlines.inDays, { days: String(days) });
  };

  return (
    <Card title={`${t.deadlines.heading} (${items.length})`}>
      <p className="mb-3 text-sm text-muted">{t.deadlines.period}</p>
      {items.length === 0 ? (
        <p className="text-sm text-muted">{t.common.none}</p>
      ) : (
        <ol className="flex flex-col divide-y divide-line text-sm">
          {items.map((item, index) => (
            <li key={index}>
              <Link
                href={`/${lang}/marches/${item.marche.id}${item.type === "fin_marche" ? "" : "/lots"}`}
                className="flex items-start justify-between gap-3 py-3 hover:bg-brand-soft"
              >
                <span>
                  <strong className="block">{t.deadlines.types[item.type]}</strong>
                  {t.common.contract} {item.marche.numero} — {item.composante ?? item.marche.intitule}
                </span>
                <span className="text-right whitespace-nowrap">
                  <time className="block font-bold tabular-nums" dateTime={item.date}>{formatDate(item.date, lang)}</time>
                  <span className="text-xs text-muted">{remaining(item.date)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
