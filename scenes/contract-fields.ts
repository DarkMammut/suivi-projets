import { options, type Field } from "@/components/ui/demo-form";
import type { Database, Marche } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n";

export function contractFields(db: Database, t: Dictionary, contract?: Marche): Field[] {
  return [
    { name: "projet_id", label: t.common.project, type: "select", defaultValue: contract?.projet_id, options: db.projets.map((p) => ({ value: String(p.id), label: p.intitule })) },
    { name: "numero", label: t.common.number, defaultValue: contract?.numero },
    { name: "intitule", label: t.common.name, defaultValue: contract?.intitule },
    { name: "annee", label: t.common.year, type: "number", defaultValue: contract?.annee },
    { name: "type", label: t.contract.type, defaultValue: contract?.type },
    { name: "nature", label: t.contract.nature, defaultValue: contract?.nature },
    { name: "procedure", label: t.contract.procedure, defaultValue: contract?.procedure },
    { name: "description", label: t.common.description, type: "textarea", defaultValue: contract?.description },
    { name: "montant_ttc", label: t.contract.initialAmount, type: "number", defaultValue: contract && contract.montant_ttc / 100 },
    { name: "date_debut", label: t.common.startDate, type: "date", defaultValue: contract?.date_debut ?? undefined },
    { name: "date_fin", label: t.common.endDate, type: "date", defaultValue: contract?.date_fin ?? undefined },
    { name: "numero_marche_compta", label: t.contract.accountingNumber, defaultValue: contract?.numero_marche_compta },
    { name: "statut_manuel", label: t.common.status, type: "select", defaultValue: contract?.statut_manuel ?? "", options: [{ value: "", label: t.common.automatic }, ...options(t.statuses)] },
  ];
}
