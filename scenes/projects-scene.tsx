import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { DemoForm, options } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Card, PageContainer, PageHeader, Stats } from "@/components/ui/page";
import { contractualiseProjet, prevuProjet, realiseProjet, statutProjet, totauxOperation } from "@/lib/calculs";
import type { Database, Statut } from "@/lib/data/types";
import { formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

export type ProjectFilters = { annee: number; statut: Statut | ""; q: string };

type Props = { db: Database; today: string; filters: ProjectFilters; lang: Locale; t: Dictionary };

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function ProjectsScene({ db, today, filters, lang, t }: Props) {
  const money = (cents: number) => formatMoney(cents, lang);
  const years = [...new Set([filters.annee, ...db.budgets.map((b) => b.annee)])].sort();
  const search = normalize(filters.q.trim());

  const blocks = db.operations
    .map((operation) => ({
      operation,
      totals: totauxOperation(db, operation.id, filters.annee),
      projects: db.projets.filter((project) => {
        if (project.operation_id !== operation.id) return false;
        if (filters.statut && statutProjet(db, project, today) !== filters.statut) return false;
        const searchable = [
          project.intitule,
          operation.numero,
          operation.intitule,
          ...db.marches.filter((m) => m.projet_id === project.id).map((m) => m.numero),
        ];
        return !search || searchable.some((value) => normalize(value).includes(search));
      }),
    }))
    .filter((block) => block.projects.length > 0);

  return (
    <PageContainer>
      <PageHeader
        title={t.projects.heading}
        aside={
          <Drawer title={t.projects.add} closeLabel={t.common.close}>
            <DemoForm
              notice={t.demo}
              submitLabel={t.common.add}
              fields={[
                { name: "operation_id", label: t.common.operation, type: "select", options: db.operations.map((o) => ({ value: String(o.id), label: `${o.numero} — ${o.intitule}` })) },
                { name: "intitule", label: t.common.name },
                { name: "description", label: t.common.description, type: "textarea" },
                { name: "statut_manuel", label: t.common.status, type: "select", options: [{ value: "", label: t.common.automatic }, ...options(t.statuses)] },
              ]}
            />
          </Drawer>
        }
      />

      <form className="flex flex-wrap items-end gap-3" role="search">
        <label className="flex flex-col gap-1 text-sm font-bold">
          {t.common.year}
          <select key={filters.annee} className="field" name="annee" defaultValue={filters.annee}>
            {years.map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          {t.common.status}
          <select key={filters.statut} className="field" name="statut" defaultValue={filters.statut}>
            <option value="">{t.common.all}</option>
            {Object.entries(t.statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="flex grow flex-col gap-1 text-sm font-bold">
          {t.projects.search}
          <input key={filters.q} className="field" type="search" name="q" defaultValue={filters.q} />
        </label>
        <button className="button" type="submit">{t.common.show}</button>
      </form>

      {blocks.length === 0 && <p className="text-muted">{t.projects.noResult}</p>}

      {blocks.map(({ operation, totals, projects }) => (
        <Card key={operation.id} title={`${t.common.operation} ${operation.numero} — ${operation.intitule}`}>
          <div className="mb-4">
            <Stats
              items={[
                { label: `${t.common.budget} ${filters.annee}`, value: money(totals.budget), tone: "budget" },
                {
                  label: `${t.common.planned} ${filters.annee}`,
                  value: money(totals.prevu),
                  tone: "planned",
                  hint: `${t.common.gap} : ${money(totals.prevu - totals.budget)}`,
                  over: totals.prevu > totals.budget,
                },
                {
                  label: `${t.common.actual} ${filters.annee}`,
                  value: money(totals.realise),
                  tone: "paid",
                  hint: `${t.common.gap} : ${money(totals.realise - totals.budget)}`,
                  over: totals.realise > totals.budget,
                },
                { label: t.projects.allYears, value: money(totals.contractualise), tone: "contracted" },
              ]}
            />
          </div>
          <DataTable
            emptyLabel={t.common.none}
            columns={[
              { label: t.common.project },
              { label: t.common.status },
              { label: `${t.common.planned} ${filters.annee}`, numeric: true, tone: "planned" },
              { label: `${t.common.actual} ${filters.annee}`, numeric: true, tone: "paid" },
              { label: t.common.contracted, numeric: true, tone: "contracted" },
            ]}
            rows={[
              ...projects.map((project) => {
                const status = statutProjet(db, project, today);
                return {
                  key: project.id,
                  cells: [
                    <Link key="link" className="link" href={`/${lang}/projets/${project.id}`}>{project.intitule}</Link>,
                    <Badge key="status" status={status} label={t.statuses[status]} />,
                    money(prevuProjet(db, project.id, filters.annee)),
                    money(realiseProjet(db, project.id, filters.annee)),
                    money(contractualiseProjet(db, project.id)),
                  ],
                };
              }),
              { key: "outside", cells: [<em key="label">{t.projects.outsideContract}</em>, "", "", money(totals.horsMarche), ""] },
            ]}
          />
        </Card>
      ))}
    </PageContainer>
  );
}
