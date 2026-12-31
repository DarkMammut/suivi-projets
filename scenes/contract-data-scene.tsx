import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { DemoForm } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Card } from "@/components/ui/page";
import type { Database, DocumentAvenant, DocumentMarche, Marche } from "@/lib/data/types";
import { fill, formatDate, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import { contractFields } from "./contract-fields";

type Props = { db: Database; contract: Marche; lang: Locale; t: Dictionary };

export function ContractDataScene({ db, contract, lang, t }: Props) {
  const components = db.composantes.filter((c) => c.marche_id === contract.id);
  const amendments = db.avenants.filter((a) => components.some((c) => c.id === a.composante_id));
  const sheet: [string, string | number][] = [
    [t.common.number, contract.numero],
    [t.common.name, contract.intitule],
    [t.common.year, contract.annee],
    [t.contract.type, contract.type],
    [t.contract.nature, contract.nature],
    [t.contract.procedure, contract.procedure],
    [t.contract.initialAmount, formatMoney(contract.montant_ttc, lang)],
    [t.common.startDate, formatDate(contract.date_debut, lang)],
    [t.common.endDate, formatDate(contract.date_fin, lang)],
    [t.contract.accountingNumber, contract.numero_marche_compta],
    [t.common.description, contract.description],
  ];

  const documents = (items: (DocumentMarche | DocumentAvenant)[]) => (
    <DataTable
      emptyLabel={t.common.none}
      columns={[{ label: t.contract.document }, { label: t.common.status }, { label: t.common.date }, { label: t.common.file }, { label: t.contract.upload }]}
      rows={items.map((item) => {
        const type = db.typesDocument.find((d) => d.id === item.type_document_id)!;
        return {
          key: item.id,
          cells: [
            <div key="name">
              {type.libelle}
              <div className="text-xs text-muted">{type.obligatoire ? t.contract.mandatory : t.contract.optional}</div>
            </div>,
            <Badge key="status" status={item.statut} label={t.documentStatuses[item.statut]} />,
            formatDate(item.date, lang),
            item.nom_fichier ?? "—",
            <button key="upload" className="button" type="button" disabled title={t.demo} aria-label={`${t.contract.upload} : ${type.libelle}`}>
              {t.contract.upload}
            </button>,
          ],
        };
      })}
    />
  );

  return (
    <>
      <Card
        title={t.contract.sheet}
        actions={
          <Drawer title={t.contract.editSheet} closeLabel={t.common.close} label={t.common.edit} variant="secondary">
            <DemoForm key={contract.id} notice={t.demo} submitLabel={t.common.save} fields={contractFields(db, t, contract)} />
          </Drawer>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sheet.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="mt-1">{value || "—"}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title={t.contract.documents}>
        {documents(db.documentsMarche.filter((d) => d.marche_id === contract.id))}
        {amendments.map((amendment) => (
          <div key={amendment.id} className="mt-6">
            <h3 className="mb-2 font-bold">
              {fill(t.contract.amendmentDocuments, {
                number: amendment.numero,
                component: components.find((c) => c.id === amendment.composante_id)!.intitule,
              })}
            </h3>
            {documents(db.documentsAvenant.filter((d) => d.avenant_id === amendment.id))}
          </div>
        ))}
      </Card>
    </>
  );
}
