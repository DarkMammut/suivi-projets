// Modèle issu de BDD.json (DrawDB) avec les modifications de la section 5 du cahier des charges.
// Les montants sont en centimes, les dates au format AAAA-MM-JJ.

export type Statut = "a_venir" | "en_cours" | "termine" | "suspendu" | "abandonne";
export type TypeComposante = "global" | "lot" | "tranche_ferme" | "tranche_optionnelle";
export type TypeGarantie = "caution_bancaire" | "premiere_demande" | "retenue";
export type StatutDevis = "recu" | "retenu" | "refuse";
export type StatutPiece = "manquante" | "fournie";
export type Role = "administrateur" | "gestionnaire" | "lecteur";

export type Operation = { id: number; numero: string; intitule: string };

export type BudgetOperation = { operation_id: number; annee: number; montant: number };

export type Projet = {
  id: number;
  operation_id: number;
  intitule: string;
  description: string;
  statut_manuel: Statut | null;
};

export type Marche = {
  id: number;
  projet_id: number;
  numero: string;
  intitule: string;
  annee: number;
  montant_ttc: number;
  type: string;
  nature: string;
  procedure: string;
  description: string;
  date_debut: string | null;
  date_fin: string | null;
  numero_marche_compta: string;
  statut_manuel: Statut | null;
};

export type Composante = {
  id: number;
  marche_id: number;
  parent_id: number | null;
  numero: string;
  type: TypeComposante;
  intitule: string;
  fournisseur_id: number;
  montant_ttc: number;
  date_debut: string | null;
  date_fin: string | null;
  date_reception: string | null;
  type_garantie: TypeGarantie | null;
  taux_garantie: number;
  organisme_garant: string | null;
  // Absent de la section 5, mais nécessaire pour savoir si des réserves bloquent la libération.
  reserves_notifiees: boolean;
  date_levee_reserves: string | null;
  date_liberation: string | null;
};

export type Fournisseur = { id: number; nom: string; adresse: string };

export type Avenant = {
  id: number;
  composante_id: number;
  numero: string;
  date_avenant: string;
  montant: number; // écart TTC, positif ou négatif
};

export type Engagement = {
  id: number;
  fournisseur_id: number;
  numero: string;
  exercice: number;
  montant_ttc: number;
};

export type EngagementComposante = { engagement_id: number; composante_id: number; montant_ttc: number };

export type Ecriture = {
  id: number;
  article: string;
  operation: string;
  exercice: number;
  paiement: string;
  numero_piece: number;
  numero_bordereau: number;
  engagement_id: number | null;
  marche_id: number | null;
  tiers: string;
  objet: string;
  total_ttc: number;
};

export type EcritureComposante = { ecriture_id: number; composante_id: number; montant_ttc: number };

export type Devis = {
  id: number;
  projet_id: number;
  marche_id: number | null;
  fournisseur_id: number;
  numero: string;
  objet: string;
  date_devis: string;
  montant_ht: number;
  montant_ttc: number;
  statut: StatutDevis;
  nom_fichier: string | null;
};

export type DevisAnnee = { devis_id: number; annee: number; montant: number };

export type TypeDocument = { id: number; code: string; libelle: string; obligatoire: boolean };

type Piece = {
  id: number;
  type_document_id: number;
  nom_fichier: string | null;
  date: string | null;
  statut: StatutPiece;
};

export type DocumentMarche = Piece & { marche_id: number };
export type DocumentAvenant = Piece & { avenant_id: number };

export type Utilisateur = { id: number; nom: string; identifiant: string; role: Role; actif: boolean };

/** Position d'une opération sur le plan, en pourcentage de la largeur et de la hauteur. */
export type PointPlan = { operation_id: number; x: number; y: number };

export type Database = {
  points: PointPlan[];
  operations: Operation[];
  budgets: BudgetOperation[];
  projets: Projet[];
  marches: Marche[];
  composantes: Composante[];
  fournisseurs: Fournisseur[];
  avenants: Avenant[];
  engagements: Engagement[];
  engagementComposantes: EngagementComposante[];
  ecritures: Ecriture[];
  ecritureComposantes: EcritureComposante[];
  devis: Devis[];
  devisAnnees: DevisAnnee[];
  typesDocument: TypeDocument[];
  documentsMarche: DocumentMarche[];
  documentsAvenant: DocumentAvenant[];
  utilisateurs: Utilisateur[];
};
