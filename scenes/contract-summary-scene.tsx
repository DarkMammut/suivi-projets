import { AlertList } from "@/components/ui/alert-list";
import { Gantt } from "@/components/ui/gantt";
import { Card, Stats } from "@/components/ui/page";
import { alertesMarche, contractualiseMarche, realiseMarche } from "@/lib/calculs";
import type { Database, Marche } from "@/lib/data/types";
import { formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { db: Database; contract: Marche; today: string; lang: Locale; t: Dictionary };

export function ContractSummaryScene({ db, contract, today, lang, t }: Props) {
  const money = (cents: number) => formatMoney(cents, lang);
  const contracted = contractualiseMarche(db, contract.id);
  const paid = realiseMarche(db, contract.id);

  return (
    <>
      <Stats
        items={[
          { label: t.contract.initialAmount, value: money(contract.montant_ttc), tone: "initial" },
          { label: t.common.contracted, value: money(contracted), tone: "contracted" },
          { label: t.common.paid, value: money(paid), tone: "paid" },
          { label: t.common.remaining, value: money(contracted - paid), tone: "remaining" },
        ]}
      />
      <AlertList alertes={alertesMarche(db, contract, today)} lang={lang} t={t} />
      <Card title={t.contract.gantt}>
        <Gantt
          today={today}
          lang={lang}
          t={t}
          items={db.composantes
            .filter((c) => c.marche_id === contract.id)
            .map((c) => ({ id: c.id, label: `${c.numero} — ${c.intitule}`, start: c.date_debut, end: c.date_fin }))}
        />
      </Card>
    </>
  );
}
