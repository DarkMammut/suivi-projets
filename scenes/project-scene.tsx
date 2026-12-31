import Link from "next/link";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { AlertList } from "@/components/ui/alert-list";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { DemoForm, options, type Field } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Gantt } from "@/components/ui/gantt";
import { Card, PageContainer, PageHeader, Stats } from "@/components/ui/page";
import {
  alertesProjet,
  anneesProjet,
  contractualiseMarche,
  contractualiseProjet,
  prevuProjet,
  realiseMarche,
  realiseProjet,
  statutMarche,
  statutProjet,
} from "@/lib/calculs";
import type { Database, Devis, Projet } from "@/lib/data/types";
import { fill, formatDate, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { db: Database; project: Projet; today: string; lang: Locale; t: Dictionary };

export function ProjectScene({ db, project, today, lang, t }: Props) {
  const money = (cents: number) => formatMoney(cents, lang);
  const operation = db.operations.find((o) => o.id === project.operation_id)!;
  const status = statutProjet(db, project, today);
  const contracts = db.marches.filter((m) => m.projet_id === project.id);
  const quotes = db.devis.filter((d) => d.projet_id === project.id);
  const contracted = contractualiseProjet(db, project.id);
  const paid = realiseProjet(db, project.id);
  const supplier = (id: number) => db.fournisseurs.find((f) => f.id === id)?.nom ?? "—";
  const split = (quote: Devis) => db.devisAnnees.filter((a) => a.devis_id === quote.id);

  const quoteFields = (quote?: Devis): Field[] => [
    { name: "fournisseur", label: t.common.supplier, type: "select", defaultValue: quote?.fournisseur_id, options: db.fournisseurs.map((f) => ({ value: String(f.id), label: f.nom })) },
    { name: "objet", label: t.common.object, defaultValue: quote?.objet },
    { name: "date_devis", label: t.common.date, type: "date", defaultValue: quote?.date_devis },
    { name: "montant_ht", label: t.project.amountExclTax, type: "number", defaultValue: quote && quote.montant_ht / 100 },
    { name: "montant_ttc", label: t.project.amountInclTax, type: "number", defaultValue: quote && quote.montant_ttc / 100 },
    { name: "repartition", label: t.project.split, defaultValue: quote && split(quote).map((a) => `${a.annee}: ${a.montant / 100}`).join(" ; ") },
    { name: "statut", label: t.common.status, type: "select", defaultValue: quote?.statut, options: options(t.quoteStatuses) },
    { name: "fichier", label: t.common.file, type: "file" },
  ];

  return (
    <PageContainer>
      <Breadcrumb
        label={t.breadcrumbLabel}
        items={[
          { label: `${operation.numero} — ${operation.intitule}`, href: `/${lang}/projets?q=${encodeURIComponent(operation.numero)}` },
          { label: project.intitule },
        ]}
      />
      <PageHeader title={project.intitule} subtitle={project.description} aside={<Badge status={status} label={t.statuses[status]} />} />

      <Stats
        items={[
          {
            label: t.project.plannedTotal,
            tone: "planned",
            value: money(prevuProjet(db, project.id)),
            hint: anneesProjet(db, project.id)
              .map((year) => `${year} : ${money(prevuProjet(db, project.id, year))}`)
              .join(" · "),
          },
          { label: t.common.contracted, value: money(contracted), tone: "contracted" },
          { label: t.common.paid, value: money(paid), tone: "paid" },
          { label: t.common.remaining, value: money(contracted - paid), tone: "remaining" },
        ]}
      />

      <AlertList alertes={alertesProjet(db, project, today)} lang={lang} t={t} />

      <Card title={t.project.gantt}>
        <Gantt
          today={today}
          lang={lang}
          t={t}
          items={contracts.map((c) => ({ id: c.id, label: `${c.numero} — ${c.intitule}`, start: c.date_debut, end: c.date_fin, href: `/${lang}/marches/${c.id}` }))}
        />
      </Card>

      <Card title={t.project.contracts}>
        <DataTable
          emptyLabel={t.common.none}
          columns={[
            { label: t.common.number },
            { label: t.common.name },
            { label: t.common.status },
            { label: t.common.startDate },
            { label: t.common.endDate },
            { label: t.project.updatedAmount, numeric: true, tone: "contracted" },
            { label: t.common.paid, numeric: true, tone: "paid" },
          ]}
          rows={contracts.map((contract) => {
            const contractStatus = statutMarche(contract, today);
            return {
              key: contract.id,
              cells: [
                contract.numero,
                <Link key="link" className="link" href={`/${lang}/marches/${contract.id}`}>{contract.intitule}</Link>,
                <Badge key="status" status={contractStatus} label={t.statuses[contractStatus]} />,
                formatDate(contract.date_debut, lang),
                formatDate(contract.date_fin, lang),
                money(contractualiseMarche(db, contract.id)),
                money(realiseMarche(db, contract.id)),
              ],
            };
          })}
        />
      </Card>

      <Card
        title={t.project.quotes}
        actions={
          <Drawer title={t.project.addQuote} closeLabel={t.common.close}>
            <DemoForm fields={quoteFields()} notice={t.demo} submitLabel={t.common.add} />
          </Drawer>
        }
      >
        <DataTable
          emptyLabel={t.common.none}
          columns={[
            { label: t.common.supplier },
            { label: t.common.object },
            { label: t.common.date },
            { label: t.project.amountExclTax, numeric: true },
            { label: t.project.amountInclTax, numeric: true },
            { label: t.project.split },
            { label: t.common.status },
            { label: t.common.file },
            { label: t.common.actions },
          ]}
          rows={quotes.map((quote) => ({
            key: quote.id,
            cells: [
              supplier(quote.fournisseur_id),
              `${quote.numero} — ${quote.objet}`,
              formatDate(quote.date_devis, lang),
              money(quote.montant_ht),
              money(quote.montant_ttc),
              split(quote).map((a) => <div key={a.annee} className="whitespace-nowrap">{a.annee} : {money(a.montant)}</div>),
              <Badge key="status" status={quote.statut} label={t.quoteStatuses[quote.statut]} />,
              quote.nom_fichier ?? "—",
              <Drawer key="edit" title={fill(t.project.editQuote, { number: quote.numero })} closeLabel={t.common.close} variant="icon">
                <DemoForm fields={quoteFields(quote)} notice={t.demo} submitLabel={t.common.save} />
              </Drawer>,
            ],
          }))}
        />
      </Card>
    </PageContainer>
  );
}
