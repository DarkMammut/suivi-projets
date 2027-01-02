// Règles de la section 4 du cahier des charges. Rien n'est enregistré : tout est calculé à l'affichage.
import type { Composante, Database, Marche, Projet, Statut } from "./data/types";

export type Alerte =
  | { type: "piece_manquante"; marche: string; piece: string }
  | { type: "date_depassee"; marche: string; composante: string; date: string }
  | { type: "depassement_prevu"; montant: number }
  | { type: "ecart_composantes"; marche: string; montant: number }
  | { type: "depassement_engagement"; marche: string; composante: string; montant: number }
  | { type: "garantie"; marche: string; composante: string; date: string; bloquee: boolean };

const sum = <T>(items: T[], value: (item: T) => number) => items.reduce((total, item) => total + value(item), 0);

export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function statutMarche(marche: Marche, today: string): Statut {
  if (marche.statut_manuel) return marche.statut_manuel;
  if (marche.date_debut && marche.date_debut > today) return "a_venir";
  if (marche.date_fin && marche.date_fin < today) return "termine";
  return "en_cours";
}

export function statutProjet(db: Database, projet: Projet, today: string): Statut {
  if (projet.statut_manuel) return projet.statut_manuel;
  const statuts = db.marches.filter((m) => m.projet_id === projet.id).map((m) => statutMarche(m, today));
  if (statuts.every((s) => s === "a_venir")) return "a_venir";
  if (statuts.every((s) => s === "termine")) return "termine";
  return "en_cours";
}

/** Montants d'une composante. Un lot découpé cumule ses tranches, sans compter ses propres montants. */
export function montantsComposante(
  db: Database,
  composante: Composante,
): { initial: number; avenants: number; actualise: number; mandate: number; reste: number; garantie: number } {
  const tranches = db.composantes.filter((c) => c.parent_id === composante.id);
  if (tranches.length > 0) {
    const values = tranches.map((t) => montantsComposante(db, t));
    return {
      initial: sum(values, (v) => v.initial),
      avenants: sum(values, (v) => v.avenants),
      actualise: sum(values, (v) => v.actualise),
      mandate: sum(values, (v) => v.mandate),
      reste: sum(values, (v) => v.reste),
      garantie: sum(values, (v) => v.garantie),
    };
  }
  const avenants = sum(db.avenants.filter((a) => a.composante_id === composante.id), (a) => a.montant);
  const actualise = composante.montant_ttc + avenants;
  const mandate = sum(db.ecritureComposantes.filter((e) => e.composante_id === composante.id), (e) => e.montant_ttc);
  const garantie = composante.type_garantie ? Math.round((actualise * composante.taux_garantie) / 100) : 0;
  return { initial: composante.montant_ttc, avenants, actualise, mandate, reste: actualise - mandate, garantie };
}

const composantesRacines = (db: Database, marcheId: number) =>
  db.composantes.filter((c) => c.marche_id === marcheId && c.parent_id === null);

export function contractualiseMarche(db: Database, marcheId: number): number {
  return sum(composantesRacines(db, marcheId), (c) => montantsComposante(db, c).actualise);
}

export function realiseMarche(db: Database, marcheId: number, annee?: number): number {
  return sum(
    db.ecritures.filter((e) => e.marche_id === marcheId && (annee === undefined || e.exercice === annee)),
    (e) => e.total_ttc,
  );
}

export function contractualiseProjet(db: Database, projetId: number): number {
  return sum(db.marches.filter((m) => m.projet_id === projetId), (m) => contractualiseMarche(db, m.id));
}

export function realiseProjet(db: Database, projetId: number, annee?: number): number {
  return sum(db.marches.filter((m) => m.projet_id === projetId), (m) => realiseMarche(db, m.id, annee));
}

/** Devis retenus uniquement (point à confirmer, section 11). */
export function prevuProjet(db: Database, projetId: number, annee?: number): number {
  const retenus = new Set(
    db.devis.filter((d) => d.projet_id === projetId && d.statut === "retenu").map((d) => d.id),
  );
  return sum(
    db.devisAnnees.filter((a) => retenus.has(a.devis_id) && (annee === undefined || a.annee === annee)),
    (a) => a.montant,
  );
}

export function anneesProjet(db: Database, projetId: number): number[] {
  const ids = new Set(db.devis.filter((d) => d.projet_id === projetId && d.statut === "retenu").map((d) => d.id));
  return [...new Set(db.devisAnnees.filter((a) => ids.has(a.devis_id)).map((a) => a.annee))].sort();
}

export function totauxOperation(db: Database, operationId: number, annee: number) {
  const operation = db.operations.find((o) => o.id === operationId)!;
  const projets = db.projets.filter((p) => p.operation_id === operationId);
  const ecritures = db.ecritures.filter((e) => e.operation === operation.numero && e.exercice === annee);
  return {
    budget: db.budgets.find((b) => b.operation_id === operationId && b.annee === annee)?.montant ?? 0,
    prevu: sum(projets, (p) => prevuProjet(db, p.id, annee)),
    realise: sum(ecritures, (e) => e.total_ttc),
    contractualise: sum(projets, (p) => contractualiseProjet(db, p.id)),
    horsMarche: sum(ecritures.filter((e) => e.marche_id === null), (e) => e.total_ttc),
  };
}

export function garantie(composante: Composante, today: string) {
  if (!composante.type_garantie || !composante.date_reception) return null;
  const echeance = addMonths(composante.date_reception, 12);
  return {
    echeance,
    limite: addMonths(echeance, 1),
    bloquee: composante.reserves_notifiees && !composante.date_levee_reserves,
    // Alerte à partir de 30 jours avant l'échéance, tant que la garantie n'est pas libérée.
    aLiberer: !composante.date_liberation && today >= addDays(echeance, -30),
  };
}

export type Echeance = {
  type: "fin_marche" | "fin_composante" | "garantie";
  date: string;
  marche: Marche;
  composante?: string;
};

/** Échéances entre aujourd'hui et les douze prochains mois, de la plus proche à la plus lointaine. */
export function echeances(db: Database, today: string): Echeance[] {
  const liste: Echeance[] = [];
  for (const marche of db.marches) {
    // Un marché suspendu ou abandonné n'a plus de fin de travaux attendue, mais ses garanties courent.
    const arrete = marche.statut_manuel === "suspendu" || marche.statut_manuel === "abandonne";
    const termine = marche.statut_manuel === "termine";
    if (!arrete && !termine && marche.date_fin) liste.push({ type: "fin_marche", date: marche.date_fin, marche });

    const composantes = db.composantes.filter((c) => c.marche_id === marche.id);
    for (const composante of composantes) {
      if (composantes.some((c) => c.parent_id === composante.id)) continue;
      const base = { marche, composante: composante.intitule };
      if (!arrete && !termine && composante.type !== "global" && composante.date_fin && !composante.date_reception) {
        liste.push({ type: "fin_composante", date: composante.date_fin, ...base });
      }
      const etat = garantie(composante, today);
      if (etat && !composante.date_liberation) liste.push({ type: "garantie", date: etat.echeance, ...base });
    }
  }
  const limite = addMonths(today, 12);
  return liste.filter((e) => e.date >= today && e.date <= limite).sort((a, b) => a.date.localeCompare(b.date));
}

export function alertesMarche(db: Database, marche: Marche, today: string): Alerte[] {
  const alertes: Alerte[] = [];
  const composantes = db.composantes.filter((c) => c.marche_id === marche.id);

  const avenants = new Set(
    db.avenants.filter((a) => composantes.some((c) => c.id === a.composante_id)).map((a) => a.id),
  );
  const pieces = [
    ...db.documentsMarche.filter((d) => d.marche_id === marche.id),
    ...db.documentsAvenant.filter((d) => avenants.has(d.avenant_id)),
  ];
  for (const piece of pieces) {
    const type = db.typesDocument.find((t) => t.id === piece.type_document_id);
    if (piece.statut === "manquante" && type?.obligatoire) {
      alertes.push({ type: "piece_manquante", marche: marche.numero, piece: type.libelle });
    }
  }

  // L'écart se mesure sur les montants initiaux : les avenants ne modifient pas marche.montant_ttc.
  const ecart = sum(composantesRacines(db, marche.id), (c) => montantsComposante(db, c).initial) - marche.montant_ttc;
  if (ecart !== 0) alertes.push({ type: "ecart_composantes", marche: marche.numero, montant: ecart });

  for (const composante of composantes) {
    if (composantes.some((c) => c.parent_id === composante.id)) continue;
    const base = { marche: marche.numero, composante: composante.intitule };

    if (composante.date_fin && composante.date_fin < today && !composante.date_reception) {
      alertes.push({ type: "date_depassee", ...base, date: composante.date_fin });
    }

    const engage = sum(
      db.engagementComposantes.filter((e) => e.composante_id === composante.id),
      (e) => e.montant_ttc,
    );
    const depassement = engage - montantsComposante(db, composante).actualise;
    if (depassement > 0) alertes.push({ type: "depassement_engagement", ...base, montant: depassement });

    const etat = garantie(composante, today);
    if (etat?.aLiberer) alertes.push({ type: "garantie", ...base, date: etat.echeance, bloquee: etat.bloquee });
  }
  return alertes;
}

export function alertesProjet(db: Database, projet: Projet, today: string): Alerte[] {
  const alertes = db.marches.filter((m) => m.projet_id === projet.id).flatMap((m) => alertesMarche(db, m, today));
  const prevu = prevuProjet(db, projet.id);
  const depassement = contractualiseProjet(db, projet.id) - prevu;
  if (depassement > 0) alertes.unshift({ type: "depassement_prevu", montant: depassement });
  return alertes;
}
