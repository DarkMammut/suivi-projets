import { AlertOverview, type LinkedAlert } from "@/components/ui/alert-overview";
import { DeadlineList } from "@/components/ui/deadline-list";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { PlanMap } from "@/components/ui/plan-map";
import { alertesMarche, alertesProjet, contractualiseProjet, echeances } from "@/lib/calculs";
import type { Database } from "@/lib/data/types";
import { formatMoney, formatMoneyShort } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import plan from "@/public/plan commune La Jarrie 2026/1798800821375-d6d9f9e8-43f9-49ad-8793-c3a2a5a3da7e_1.jpg";

type Props = { db: Database; today: string; lang: Locale; t: Dictionary };

export function HomeScene({ db, today, lang, t }: Props) {
  const operations = db.operations.map((operation) => {
    const cost = db.projets
      .filter((p) => p.operation_id === operation.id)
      .reduce((total, p) => total + contractualiseProjet(db, p.id), 0);
    return {
      id: operation.id,
      title: `${operation.numero} — ${operation.intitule}`,
      cost: formatMoney(cost, lang),
      shortCost: formatMoneyShort(cost, lang),
      href: `/${lang}/projets?q=${encodeURIComponent(operation.numero)}`,
    };
  });

  const alerts: LinkedAlert[] = db.projets.flatMap((project) => [
    ...alertesProjet(db, project, today)
      .filter((alerte) => alerte.type === "depassement_prevu")
      .map((alerte) => ({ alerte, href: `/${lang}/projets/${project.id}`, context: project.intitule })),
    ...db.marches
      .filter((m) => m.projet_id === project.id)
      .flatMap((m) =>
        alertesMarche(db, m, today).map((alerte) => ({ alerte, href: `/${lang}/marches/${m.id}`, context: project.intitule })),
      ),
  ]);

  return (
    <PageContainer>
      <PageHeader title={t.home.heading} subtitle={t.home.introduction} />
      <PlanMap image={plan} operations={operations} defaultPoints={db.points} labels={t.plan} common={t.common} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <AlertOverview items={alerts} lang={lang} t={t} />
        <DeadlineList items={echeances(db, today)} today={today} lang={lang} t={t} />
      </div>
    </PageContainer>
  );
}
