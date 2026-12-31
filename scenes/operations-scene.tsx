import Link from "next/link";
import { DemoForm, type Field } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Card, PageContainer, PageHeader, Stats } from "@/components/ui/page";
import { totauxOperation } from "@/lib/calculs";
import type { Database, Operation } from "@/lib/data/types";
import { fill, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { db: Database; year: number; lang: Locale; t: Dictionary };

export function OperationsScene({ db, year, lang, t }: Props) {
  const money = (cents: number) => formatMoney(cents, lang);
  const years = [...new Set([year, ...db.budgets.map((b) => b.annee)])].sort();

  const operationFields = (operation?: Operation): Field[] => {
    const budget = db.budgets.find((b) => b.operation_id === operation?.id && b.annee === year);
    return [
      { name: "numero", label: t.common.number, defaultValue: operation?.numero },
      { name: "intitule", label: t.common.name, defaultValue: operation?.intitule },
      { name: "annee", label: t.operations.budgetYear, type: "number", defaultValue: year },
      { name: "budget", label: t.common.budget, type: "number", defaultValue: budget && budget.montant / 100 },
    ];
  };

  return (
    <PageContainer>
      <PageHeader
        title={t.operations.heading}
        aside={
          <Drawer title={t.operations.add} closeLabel={t.common.close}>
            <DemoForm key={year} fields={operationFields()} notice={t.demo} submitLabel={t.common.add} />
          </Drawer>
        }
      />

      <form className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-bold">
          {t.common.year}
          <select key={year} className="field" name="annee" defaultValue={year}>
            {years.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button className="button" type="submit">{t.common.show}</button>
      </form>

      {db.operations.map((operation) => {
        const totals = totauxOperation(db, operation.id, year);
        const projects = db.projets.filter((p) => p.operation_id === operation.id).length;
        const title = `${operation.numero} — ${operation.intitule}`;
        return (
          <Card
            key={operation.id}
            title={title}
            actions={
              <Drawer title={`${t.common.edit} — ${title}`} label={t.common.edit} closeLabel={t.common.close} variant="secondary">
                {/* La clé remet le budget à jour quand l'année change. */}
                <DemoForm key={year} fields={operationFields(operation)} notice={t.demo} submitLabel={t.common.save} />
              </Drawer>
            }
          >
            <Stats
              items={[
                { label: `${t.common.budget} ${year}`, value: money(totals.budget), tone: "budget" },
                {
                  label: `${t.common.planned} ${year}`,
                  value: money(totals.prevu),
                  tone: "planned",
                  hint: `${t.common.gap} : ${money(totals.prevu - totals.budget)}`,
                  over: totals.prevu > totals.budget,
                },
                {
                  label: `${t.common.actual} ${year}`,
                  value: money(totals.realise),
                  tone: "paid",
                  hint: `${t.common.gap} : ${money(totals.realise - totals.budget)}`,
                  over: totals.realise > totals.budget,
                },
                { label: t.projects.allYears, value: money(totals.contractualise), tone: "contracted" },
              ]}
            />
            <p className="mt-3 text-sm">
              <Link className="link" href={`/${lang}/projets?q=${encodeURIComponent(operation.numero)}&annee=${year}`}>
                {fill(t.operations.viewProjects, { number: String(projects) })}
              </Link>
            </p>
          </Card>
        );
      })}
    </PageContainer>
  );
}
