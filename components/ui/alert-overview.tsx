import Link from "next/link";
import type { Alerte } from "@/lib/calculs";
import type { Dictionary, Locale } from "@/lib/i18n";
import { alertMessage } from "./alert-list";
import { Card } from "./page";

export type LinkedAlert = { alerte: Alerte; href: string; context: string };

export function AlertOverview({ items, lang, t }: { items: LinkedAlert[]; lang: Locale; t: Dictionary }) {
  const types = Object.keys(t.alertTypes) as Alerte["type"][];
  const counts = types
    .map((type) => ({ type, count: items.filter((i) => i.alerte.type === type).length }))
    .filter((c) => c.count > 0);

  return (
    <Card title={`${t.alerts.heading} (${items.length})`}>
      {items.length === 0 ? (
        <p className="text-sm text-muted">{t.alerts.none}</p>
      ) : (
        <>
          <dl className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {counts.map(({ type, count }) => (
              <div key={type} className="flex flex-col-reverse justify-end rounded-lg bg-amber-50 p-3">
                <dt className="text-xs font-bold">{t.alertTypes[type]}</dt>
                <dd className="text-2xl font-bold tabular-nums">{count}</dd>
              </div>
            ))}
          </dl>
          <ul className="flex flex-col gap-2 text-sm">
            {items.map(({ alerte, href, context }, index) => (
              <li key={index}>
                <Link href={href} className="block rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 hover:bg-amber-100">
                  <span className="block text-xs font-bold text-muted">{context}</span>
                  {alertMessage(alerte, lang, t)}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
