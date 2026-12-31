import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Tabs } from "@/components/layout/tabs";
import { Badge } from "@/components/ui/badge";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { statutMarche } from "@/lib/calculs";
import type { Database, Marche } from "@/lib/data/types";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { db: Database; contract: Marche; today: string; lang: Locale; t: Dictionary; children: React.ReactNode };

/** En-tête et navigation communs aux trois onglets du marché. */
export function ContractShell({ db, contract, today, lang, t, children }: Props) {
  const project = db.projets.find((p) => p.id === contract.projet_id)!;
  const operation = db.operations.find((o) => o.id === project.operation_id)!;
  const status = statutMarche(contract, today);

  return (
    <PageContainer>
      <Breadcrumb
        label={t.breadcrumbLabel}
        items={[
          { label: `${operation.numero} — ${operation.intitule}`, href: `/${lang}/projets?q=${encodeURIComponent(operation.numero)}` },
          { label: project.intitule, href: `/${lang}/projets/${project.id}` },
          { label: `${t.common.contract} ${contract.numero}` },
        ]}
      />
      <PageHeader
        title={`${contract.numero} — ${contract.intitule}`}
        subtitle={contract.description}
        aside={<Badge status={status} label={t.statuses[status]} />}
      />
      <Tabs
        base={`/${lang}/marches/${contract.id}`}
        tabs={[
          { segment: null, label: t.contract.tabs.summary },
          { segment: "donnees", label: t.contract.tabs.data },
          { segment: "lots", label: t.contract.tabs.lots },
        ]}
      />
      {children}
    </PageContainer>
  );
}
