import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { DemoForm } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Card, PageContainer, PageHeader } from "@/components/ui/page";
import { contractualiseMarche, realiseMarche, statutMarche } from "@/lib/calculs";
import type { Database, Statut } from "@/lib/data/types";
import { formatDate, formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import { contractFields } from "./contract-fields";

export type ContractFilters = { statut: Statut | ""; q: string };

type Props = { db: Database; today: string; filters: ContractFilters; lang: Locale; t: Dictionary };

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function ContractsScene({ db, today, filters, lang, t }: Props) {
  const money = (cents: number) => formatMoney(cents, lang);
  const search = normalize(filters.q.trim());
  const contracts = db.marches
    .map((contract) => ({
      contract,
      status: statutMarche(contract, today),
      project: db.projets.find((p) => p.id === contract.projet_id)!,
    }))
    .filter(({ contract, status, project }) => {
      if (filters.statut && status !== filters.statut) return false;
      return !search || [contract.numero, contract.intitule, project.intitule].some((value) => normalize(value).includes(search));
    });

  return (
    <PageContainer>
      <PageHeader
        title={t.contracts.heading}
        aside={
          <Drawer title={t.contracts.add} closeLabel={t.common.close}>
            <DemoForm fields={contractFields(db, t)} notice={t.demo} submitLabel={t.common.add} />
          </Drawer>
        }
      />

      <form className="flex flex-wrap items-end gap-3" role="search">
        <label className="flex flex-col gap-1 text-sm font-bold">
          {t.common.status}
          <select key={filters.statut} className="field" name="statut" defaultValue={filters.statut}>
            <option value="">{t.common.all}</option>
            {Object.entries(t.statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="flex grow flex-col gap-1 text-sm font-bold">
          {t.contracts.search}
          <input key={filters.q} className="field" type="search" name="q" defaultValue={filters.q} />
        </label>
        <button className="button" type="submit">{t.common.show}</button>
      </form>

      <Card>
        <DataTable
          emptyLabel={t.contracts.noResult}
          columns={[
            { label: t.common.number },
            { label: t.common.name },
            { label: t.common.project },
            { label: t.common.status },
            { label: t.common.startDate },
            { label: t.common.endDate },
            { label: t.project.updatedAmount, numeric: true, tone: "contracted" },
            { label: t.common.paid, numeric: true, tone: "paid" },
          ]}
          rows={contracts.map(({ contract, status, project }) => ({
            key: contract.id,
            cells: [
              contract.numero,
              <Link key="contract" className="link" href={`/${lang}/marches/${contract.id}`}>{contract.intitule}</Link>,
              <Link key="project" className="link" href={`/${lang}/projets/${project.id}`}>{project.intitule}</Link>,
              <Badge key="status" status={status} label={t.statuses[status]} />,
              formatDate(contract.date_debut, lang),
              formatDate(contract.date_fin, lang),
              money(contractualiseMarche(db, contract.id)),
              money(realiseMarche(db, contract.id)),
            ],
          }))}
        />
      </Card>
    </PageContainer>
  );
}
