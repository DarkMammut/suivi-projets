import type { Alerte } from "@/lib/calculs";
import { fill, formatDate, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import { Card } from "./page";

export function alertMessage(alerte: Alerte, lang: Locale, t: Dictionary): string {
  const key = alerte.type === "garantie" && alerte.bloquee ? "garantie_bloquee" : alerte.type;
  return fill(t.alerts[key], {
    marche: "marche" in alerte ? alerte.marche : "",
    composante: "composante" in alerte ? alerte.composante : "",
    piece: "piece" in alerte ? alerte.piece : "",
    date: "date" in alerte ? formatDate(alerte.date, lang) : "",
    montant: "montant" in alerte ? formatMoney(alerte.montant, lang) : "",
  });
}

export function AlertList({ alertes, lang, t }: { alertes: Alerte[]; lang: Locale; t: Dictionary }) {
  return (
    <Card title={`${t.alerts.heading} (${alertes.length})`}>
      {alertes.length === 0 ? (
        <p className="text-sm text-muted">{t.alerts.none}</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {alertes.map((alerte, index) => (
            <li key={index} className="rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2">
              {alertMessage(alerte, lang, t)}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
