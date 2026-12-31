import { DataTable } from "@/components/ui/data-table";
import { DemoForm, options } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Card } from "@/components/ui/page";
import { tones, type Tone } from "@/components/ui/tones";
import { garantie, montantsComposante } from "@/lib/calculs";
import type { Avenant, Composante, Database, Engagement, Marche } from "@/lib/data/types";
import { fill, formatDate, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { db: Database; contract: Marche; today: string; lang: Locale; t: Dictionary };

export function ContractLotsScene({ db, contract, today, lang, t }: Props) {
  const money = (cents: number) => formatMoney(cents, lang);
  const components = db.composantes.filter((c) => c.marche_id === contract.id);
  const componentOptions = components.map((c) => ({ value: String(c.id), label: `${c.numero} — ${c.intitule}` }));
  const supplierOptions = db.fournisseurs.map((f) => ({ value: String(f.id), label: f.nom }));
  const supplier = (id: number) => db.fournisseurs.find((f) => f.id === id)?.nom ?? "—";
  // Les tranches sont placées juste après leur lot.
  const ordered = components
    .filter((c) => c.parent_id === null)
    .flatMap((c) => [c, ...components.filter((child) => child.parent_id === c.id)]);

  // Sans élément : bouton d'ajout ; avec : bouton de modification prérempli.
  const drawerProps = (addTitle: string, editName?: string) => ({
    title: editName ? `${t.common.edit} — ${editName}` : addTitle,
    closeLabel: t.common.close,
    variant: editName ? ("icon" as const) : ("primary" as const),
  });

  const componentDrawer = (component?: Composante) => (
    <Drawer
      {...drawerProps(t.lots.addComponent, component?.intitule)}
      {...(component && { variant: "secondary" as const, label: t.common.edit })}
    >
      <DemoForm
        notice={t.demo}
        submitLabel={t.common.save}
        fields={[
          { name: "parent_id", label: t.lots.parent, type: "select", defaultValue: component?.parent_id ?? "", options: [{ value: "", label: "—" }, ...componentOptions] },
          { name: "type", label: t.contract.type, type: "select", defaultValue: component?.type, options: options(t.componentTypes) },
          { name: "numero", label: t.common.number, defaultValue: component?.numero },
          { name: "intitule", label: t.common.name, defaultValue: component?.intitule },
          { name: "fournisseur_id", label: t.lots.holder, type: "select", defaultValue: component?.fournisseur_id, options: supplierOptions },
          { name: "montant_ttc", label: t.common.amount, type: "number", defaultValue: component && component.montant_ttc / 100 },
          { name: "date_debut", label: t.common.startDate, type: "date", defaultValue: component?.date_debut ?? undefined },
          { name: "date_fin", label: t.common.endDate, type: "date", defaultValue: component?.date_fin ?? undefined },
          { name: "date_reception", label: t.lots.reception, type: "date", defaultValue: component?.date_reception ?? undefined },
          { name: "type_garantie", label: t.lots.guaranteeType, type: "select", defaultValue: component?.type_garantie ?? "", options: [{ value: "", label: "—" }, ...options(t.guaranteeTypes)] },
          { name: "taux_garantie", label: t.lots.rate, type: "number", defaultValue: component?.taux_garantie ?? 5 },
          { name: "organisme_garant", label: t.lots.guarantor, defaultValue: component?.organisme_garant ?? undefined },
        ]}
      />
    </Drawer>
  );

  const amendmentDrawer = (amendment?: Avenant) => (
    <Drawer key="amendment" {...drawerProps(t.lots.addAmendment, amendment && fill(t.lots.amendment, { number: amendment.numero }))}>
      <DemoForm
        notice={t.demo}
        submitLabel={t.common.save}
        fields={[
          { name: "composante_id", label: t.lots.component, type: "select", defaultValue: amendment?.composante_id, options: componentOptions },
          { name: "numero", label: t.common.number, defaultValue: amendment?.numero },
          { name: "date_avenant", label: t.common.date, type: "date", defaultValue: amendment?.date_avenant },
          { name: "montant", label: t.common.amount, type: "number", defaultValue: amendment && amendment.montant / 100 },
        ]}
      />
    </Drawer>
  );

  const commitmentDrawer = (commitment?: Engagement, componentId?: number) => (
    <Drawer key="commitment" {...drawerProps(t.lots.addCommitment, commitment && `${t.lots.commitment} ${commitment.numero}`)}>
      <DemoForm
        notice={t.demo}
        submitLabel={t.common.save}
        fields={[
          { name: "numero", label: t.common.number, defaultValue: commitment?.numero },
          { name: "exercice", label: t.lots.fiscalYear, type: "number", defaultValue: commitment?.exercice },
          { name: "fournisseur_id", label: t.common.supplier, type: "select", defaultValue: commitment?.fournisseur_id, options: supplierOptions },
          { name: "montant_ttc", label: t.common.amount, type: "number", defaultValue: commitment && commitment.montant_ttc / 100 },
          { name: "composante_id", label: t.lots.component, type: "select", defaultValue: componentId, options: componentOptions },
        ]}
      />
    </Drawer>
  );

  const row = (component: Composante) => {
    const amounts = montantsComposante(db, component);
    const state = garantie(component, today);
    const commitments = db.engagementComposantes.filter((e) => e.composante_id === component.id);
    const entries = db.ecritureComposantes.filter((e) => e.composante_id === component.id);
    const amendments = db.avenants.filter((a) => a.composante_id === component.id);
    const hasStages = components.some((c) => c.parent_id === component.id);
    const figures: [string, number, Tone][] = [
      [t.lots.initial, amounts.initial, "initial"],
      [t.lots.amendments, amounts.avenants, "amendment"],
      [t.lots.updated, amounts.actualise, "contracted"],
      [t.common.paid, amounts.mandate, "paid"],
      [t.lots.rest, amounts.reste, "remaining"],
      [t.lots.guarantee, amounts.garantie, "guarantee"],
    ];

    return (
      <details key={component.id} className={`rounded-lg border border-line ${component.parent_id ? "ml-6" : ""}`}>
        <summary className="cursor-pointer p-3">
          <span className="font-bold">{component.numero} — {component.intitule}</span>
          <span className="ml-2 text-sm text-muted">
            {t.componentTypes[component.type]} · {t.lots.holder} : {supplier(component.fournisseur_id)}
          </span>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3 lg:grid-cols-6">
            {figures.map(([label, value, tone]) => (
              <div key={label} className={`rounded-lg px-2.5 py-1.5 ${tones[tone].soft}`}>
                <dt className="text-xs font-bold">{label}</dt>
                <dd className="font-bold tabular-nums">{money(value)}</dd>
              </div>
            ))}
          </dl>
          {component.type_garantie && (
            <p className="mt-2 text-xs text-muted">
              {t.guaranteeTypes[component.type_garantie]}
              {component.date_liberation
                ? ` · ${fill(t.lots.released, { date: formatDate(component.date_liberation, lang) })}`
                : state && ` · ${fill(t.lots.deadline, { date: formatDate(state.echeance, lang), limit: formatDate(state.limite, lang) })}`}
            </p>
          )}
        </summary>

        <div className="flex flex-col gap-4 border-t border-line p-3">
          <div>{componentDrawer(component)}</div>
          {state?.aLiberer && (
            <div>
              {state.bloquee && <p className="notice">{t.lots.blocked}</p>}
              <button className="button" type="button" disabled title={t.demo}>
                {component.type_garantie === "retenue" ? t.lots.releaseRetention : t.lots.releaseLetter}
              </button>
            </div>
          )}
          {!hasStages && (
            <>
              <div>
                <h3 className="mb-1 font-bold">{t.lots.amendments}</h3>
                <DataTable
                  emptyLabel={t.common.none}
                  columns={[{ label: t.common.number }, { label: t.common.date }, { label: t.common.amount, numeric: true }, { label: t.common.actions }]}
                  rows={amendments.map((a) => ({
                    key: a.id,
                    cells: [fill(t.lots.amendment, { number: a.numero }), formatDate(a.date_avenant, lang), money(a.montant), amendmentDrawer(a)],
                  }))}
                />
              </div>
              <div>
                <h3 className="mb-1 font-bold">{t.lots.commitments}</h3>
                <DataTable
                  emptyLabel={t.common.none}
                  columns={[{ label: t.common.number }, { label: t.lots.fiscalYear }, { label: t.common.supplier }, { label: t.common.amount, numeric: true }, { label: t.lots.share, numeric: true }, { label: t.common.actions }]}
                  rows={commitments.map((link) => {
                    const commitment = db.engagements.find((e) => e.id === link.engagement_id)!;
                    return {
                      key: commitment.id,
                      cells: [commitment.numero, commitment.exercice, supplier(commitment.fournisseur_id), money(commitment.montant_ttc), money(link.montant_ttc), commitmentDrawer(commitment, link.composante_id)],
                    };
                  })}
                />
              </div>
              <div>
                <h3 className="mb-1 font-bold">{t.lots.entries}</h3>
                <DataTable
                  emptyLabel={t.common.none}
                  columns={[{ label: t.common.date }, { label: t.lots.mandate }, { label: t.lots.slip }, { label: t.lots.commitment }, { label: t.common.object }, { label: t.common.amount, numeric: true }, { label: t.lots.share, numeric: true }]}
                  rows={entries.map((link) => {
                    const entry = db.ecritures.find((e) => e.id === link.ecriture_id)!;
                    return {
                      key: entry.id,
                      cells: [
                        formatDate(entry.paiement, lang),
                        entry.numero_piece,
                        entry.numero_bordereau,
                        db.engagements.find((e) => e.id === entry.engagement_id)?.numero ?? "—",
                        entry.objet,
                        money(entry.total_ttc),
                        money(link.montant_ttc),
                      ],
                    };
                  })}
                />
              </div>
            </>
          )}
        </div>
      </details>
    );
  };

  return (
    <Card
      title={t.lots.heading}
      actions={
        <>
          {componentDrawer()}
          {amendmentDrawer()}
          {commitmentDrawer()}
          <Drawer title={t.lots.split} closeLabel={t.common.close} variant="secondary">
            <DemoForm
              notice={t.demo}
              submitLabel={t.common.save}
              fields={[
                { name: "reference", label: t.lots.reference },
                ...components
                  .filter((c) => !components.some((child) => child.parent_id === c.id))
                  .map((c) => ({ name: `part_${c.id}`, label: `${c.numero} — ${c.intitule}`, type: "number" as const })),
              ]}
            />
          </Drawer>
        </>
      }
    >
      {ordered.length === 0 ? <p className="text-sm text-muted">{t.common.none}</p> : <div className="flex flex-col gap-3">{ordered.map(row)}</div>}
    </Card>
  );
}
