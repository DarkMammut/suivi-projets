import { DataTable } from "@/components/ui/data-table";
import { DemoForm } from "@/components/ui/demo-form";
import { Card, PageContainer, PageHeader } from "@/components/ui/page";
import type { Database } from "@/lib/data/types";
import { formatDate, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

export function ImportScene({ db, lang, t }: { db: Database; lang: Locale; t: Dictionary }) {
  return (
    <PageContainer>
      <PageHeader title={t.import.heading} subtitle={t.import.introduction} />
      <Card>
        <DemoForm notice={t.demo} submitLabel={t.import.check} fields={[{ name: "fichier", label: t.import.file, type: "file" }]} />
      </Card>
      <Card title={t.import.unattached}>
        <DataTable
          emptyLabel={t.common.none}
          columns={[
            { label: t.common.date },
            { label: t.common.operation },
            { label: t.lots.fiscalYear },
            { label: t.lots.mandate },
            { label: t.lots.slip },
            { label: t.import.third },
            { label: t.common.object },
            { label: t.common.amount, numeric: true },
          ]}
          rows={db.ecritures
            .filter((e) => e.marche_id === null)
            .map((e) => ({
              key: e.id,
              cells: [formatDate(e.paiement, lang), e.operation, e.exercice, e.numero_piece, e.numero_bordereau, e.tiers, e.objet, formatMoney(e.total_ttc, lang)],
            }))}
        />
      </Card>
    </PageContainer>
  );
}
