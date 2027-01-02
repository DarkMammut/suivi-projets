// Données entièrement fictives, à remplacer par la base SQLite.
import type { Composante, Database } from "./types";

const euros = (value: number) => Math.round(value * 100);

function composante(
  values: Pick<Composante, "id" | "marche_id" | "numero" | "type" | "intitule" | "fournisseur_id" | "montant_ttc"> &
    Partial<Composante>,
): Composante {
  return {
    parent_id: null,
    date_debut: null,
    date_fin: null,
    date_reception: null,
    type_garantie: null,
    taux_garantie: 5,
    organisme_garant: null,
    reserves_notifiees: false,
    date_levee_reserves: null,
    date_liberation: null,
    ...values,
  };
}

export const mockDatabase: Database = {
  points: [
    { operation_id: 1, x: 62.5, y: 42.5 },
    { operation_id: 2, x: 37, y: 66 },
  ],
  operations: [
    { id: 1, numero: "101", intitule: "Bâtiments scolaires" },
    { id: 2, numero: "205", intitule: "Voirie et réseaux" },
  ],
  budgets: [
    { operation_id: 1, annee: 2025, montant: euros(450000) },
    { operation_id: 1, annee: 2026, montant: euros(600000) },
    { operation_id: 1, annee: 2027, montant: euros(300000) },
    { operation_id: 2, annee: 2025, montant: euros(200000) },
    { operation_id: 2, annee: 2026, montant: euros(350000) },
    { operation_id: 2, annee: 2027, montant: euros(250000) },
  ],
  projets: [
    { id: 1, operation_id: 1, intitule: "Rénovation de l’école des Tilleuls", description: "Isolation, menuiseries et chauffage du groupe scolaire.", statut_manuel: null },
    { id: 2, operation_id: 1, intitule: "Extension du restaurant scolaire", description: "Création d’une salle supplémentaire et mise aux normes de la cuisine.", statut_manuel: null },
    { id: 3, operation_id: 2, intitule: "Réfection de la rue des Lavandes", description: "Reprise de la chaussée, des trottoirs et de l’éclairage.", statut_manuel: null },
    { id: 4, operation_id: 2, intitule: "Piste cyclable intercommunale", description: "Liaison douce entre le centre et la zone d’activités.", statut_manuel: "suspendu" },
  ],
  marches: [
    {
      id: 1, projet_id: 1, numero: "2025-01", intitule: "Travaux de rénovation énergétique", annee: 2025,
      montant_ttc: euros(540000), type: "Travaux", nature: "Bâtiment", procedure: "Procédure adaptée",
      description: "Marché alloti : menuiseries et chauffage.", date_debut: "2025-03-01", date_fin: "2027-06-30",
      numero_marche_compta: "202501", statut_manuel: null,
    },
    {
      id: 2, projet_id: 1, numero: "2025-02", intitule: "Maîtrise d’œuvre", annee: 2025,
      montant_ttc: euros(48000), type: "Services", nature: "Études", procedure: "Procédure adaptée",
      description: "Conception et suivi des travaux.", date_debut: "2025-01-15", date_fin: "2026-09-30",
      numero_marche_compta: "202502", statut_manuel: null,
    },
    {
      id: 3, projet_id: 3, numero: "2026-01", intitule: "Travaux de voirie", annee: 2026,
      montant_ttc: euros(280000), type: "Travaux", nature: "Voirie", procedure: "Appel d’offres ouvert",
      description: "Chaussée et éclairage public.", date_debut: "2026-04-01", date_fin: "2027-04-30",
      numero_marche_compta: "202601", statut_manuel: null,
    },
  ],
  composantes: [
    composante({ id: 1, marche_id: 1, numero: "1", type: "lot", intitule: "Menuiseries extérieures", fournisseur_id: 1, montant_ttc: euros(210000), date_debut: "2025-03-01", date_fin: "2025-12-15", date_reception: "2026-01-20", type_garantie: "retenue" }),
    composante({ id: 2, marche_id: 1, numero: "2", type: "lot", intitule: "Chauffage et ventilation", fournisseur_id: 2, montant_ttc: 0, date_debut: "2025-06-01", date_fin: "2027-06-30" }),
    composante({ id: 3, marche_id: 1, parent_id: 2, numero: "2.1", type: "tranche_ferme", intitule: "Chaufferie", fournisseur_id: 2, montant_ttc: euros(230000), date_debut: "2025-06-01", date_fin: "2026-10-31", type_garantie: "caution_bancaire", organisme_garant: "Banque Exemple" }),
    composante({ id: 4, marche_id: 1, parent_id: 2, numero: "2.2", type: "tranche_optionnelle", intitule: "Ventilation double flux", fournisseur_id: 2, montant_ttc: euros(100000), date_debut: "2026-09-01", date_fin: "2027-06-30", type_garantie: "caution_bancaire", organisme_garant: "Banque Exemple" }),
    composante({ id: 5, marche_id: 2, numero: "1", type: "global", intitule: "Mission complète", fournisseur_id: 3, montant_ttc: euros(48000), date_debut: "2025-01-15", date_fin: "2026-09-30", date_reception: "2026-10-05" }),
    composante({ id: 6, marche_id: 3, numero: "1", type: "global", intitule: "Voirie et éclairage", fournisseur_id: 4, montant_ttc: euros(280000), date_debut: "2026-04-01", date_fin: "2027-04-30", type_garantie: "premiere_demande", organisme_garant: "Banque Exemple" }),
  ],
  fournisseurs: [
    { id: 1, nom: "Menuiserie Exemple", adresse: "1 rue du Modèle, 00000 Villefictive" },
    { id: 2, nom: "Thermique Démo", adresse: "2 avenue du Test, 00000 Villefictive" },
    { id: 3, nom: "Atelier d’architecture Fictif", adresse: "3 place de l’Essai, 00000 Villefictive" },
    { id: 4, nom: "Routes Exemple", adresse: "4 chemin du Prototype, 00000 Villefictive" },
  ],
  avenants: [
    { id: 1, composante_id: 1, numero: "1", date_avenant: "2025-09-10", montant: euros(12500) },
    { id: 2, composante_id: 3, numero: "1", date_avenant: "2026-02-18", montant: euros(-4000) },
  ],
  engagements: [
    { id: 1, fournisseur_id: 1, numero: "000125", exercice: 2025, montant_ttc: euros(222500) },
    { id: 2, fournisseur_id: 2, numero: "000126", exercice: 2025, montant_ttc: euros(326000) },
    { id: 3, fournisseur_id: 3, numero: "000087", exercice: 2025, montant_ttc: euros(48000) },
    { id: 4, fournisseur_id: 4, numero: "000412", exercice: 2026, montant_ttc: euros(292000) },
  ],
  engagementComposantes: [
    { engagement_id: 1, composante_id: 1, montant_ttc: euros(222500) },
    { engagement_id: 2, composante_id: 3, montant_ttc: euros(226000) },
    { engagement_id: 2, composante_id: 4, montant_ttc: euros(100000) },
    { engagement_id: 3, composante_id: 5, montant_ttc: euros(48000) },
    { engagement_id: 4, composante_id: 6, montant_ttc: euros(292000) },
  ],
  ecritures: [
    { id: 1, article: "2313", operation: "101", exercice: 2025, paiement: "2025-07-15", numero_piece: 510, numero_bordereau: 41, engagement_id: 1, marche_id: 1, tiers: "Menuiserie Exemple", objet: "Situation n° 1", total_ttc: euros(120000) },
    { id: 2, article: "2313", operation: "101", exercice: 2026, paiement: "2026-02-10", numero_piece: 82, numero_bordereau: 7, engagement_id: 1, marche_id: 1, tiers: "Menuiserie Exemple", objet: "Solde du lot 1", total_ttc: euros(102500) },
    { id: 3, article: "2313", operation: "101", exercice: 2026, paiement: "2026-05-12", numero_piece: 433, numero_bordereau: 35, engagement_id: 2, marche_id: 1, tiers: "Thermique Démo", objet: "Situation chaufferie et ventilation", total_ttc: euros(160000) },
    { id: 4, article: "2313", operation: "101", exercice: 2026, paiement: "2026-05-20", numero_piece: 0, numero_bordereau: 0, engagement_id: 2, marche_id: 1, tiers: "Thermique Démo", objet: "Annulation partielle", total_ttc: euros(-5000) },
    { id: 5, article: "2031", operation: "101", exercice: 2025, paiement: "2025-04-30", numero_piece: 260, numero_bordereau: 22, engagement_id: 3, marche_id: 2, tiers: "Atelier d’architecture Fictif", objet: "Esquisse et avant-projet", total_ttc: euros(19200) },
    { id: 6, article: "2031", operation: "101", exercice: 2026, paiement: "2026-10-20", numero_piece: 902, numero_bordereau: 71, engagement_id: 3, marche_id: 2, tiers: "Atelier d’architecture Fictif", objet: "Réception des travaux", total_ttc: euros(28800) },
    { id: 7, article: "2184", operation: "101", exercice: 2026, paiement: "2026-08-25", numero_piece: 744, numero_bordereau: 58, engagement_id: null, marche_id: null, tiers: "Mobilier Exemple", objet: "Mobilier de classe", total_ttc: euros(8450) },
    { id: 8, article: "2315", operation: "205", exercice: 2026, paiement: "2026-07-03", numero_piece: 618, numero_bordereau: 49, engagement_id: 4, marche_id: 3, tiers: "Routes Exemple", objet: "Situation n° 1", total_ttc: euros(96000) },
    { id: 9, article: "2315", operation: "205", exercice: 2026, paiement: "2026-11-18", numero_piece: 1012, numero_bordereau: 84, engagement_id: null, marche_id: null, tiers: "Signalisation Démo", objet: "Panneaux provisoires", total_ttc: euros(3200) },
  ],
  ecritureComposantes: [
    { ecriture_id: 1, composante_id: 1, montant_ttc: euros(120000) },
    { ecriture_id: 2, composante_id: 1, montant_ttc: euros(102500) },
    { ecriture_id: 3, composante_id: 3, montant_ttc: euros(130000) },
    { ecriture_id: 3, composante_id: 4, montant_ttc: euros(30000) },
    { ecriture_id: 4, composante_id: 3, montant_ttc: euros(-5000) },
    { ecriture_id: 5, composante_id: 5, montant_ttc: euros(19200) },
    { ecriture_id: 6, composante_id: 5, montant_ttc: euros(28800) },
    { ecriture_id: 8, composante_id: 6, montant_ttc: euros(96000) },
  ],
  devis: [
    { id: 1, projet_id: 1, marche_id: 1, fournisseur_id: 1, numero: "D-118", objet: "Menuiseries extérieures", date_devis: "2024-11-12", montant_ht: euros(175000), montant_ttc: euros(210000), statut: "retenu", nom_fichier: "devis_D-118.pdf" },
    { id: 2, projet_id: 1, marche_id: 1, fournisseur_id: 2, numero: "D-204", objet: "Chauffage et ventilation", date_devis: "2024-12-03", montant_ht: euros(275000), montant_ttc: euros(330000), statut: "retenu", nom_fichier: "devis_D-204.pdf" },
    { id: 3, projet_id: 1, marche_id: 2, fournisseur_id: 3, numero: "D-031", objet: "Maîtrise d’œuvre", date_devis: "2024-10-21", montant_ht: euros(40000), montant_ttc: euros(48000), statut: "retenu", nom_fichier: null },
    { id: 4, projet_id: 2, marche_id: null, fournisseur_id: 3, numero: "D-090", objet: "Étude de faisabilité", date_devis: "2026-11-30", montant_ht: euros(6500), montant_ttc: euros(7800), statut: "recu", nom_fichier: "devis_D-090.pdf" },
    { id: 5, projet_id: 3, marche_id: 3, fournisseur_id: 4, numero: "D-412", objet: "Voirie et éclairage", date_devis: "2026-01-14", montant_ht: euros(233333.33), montant_ttc: euros(280000), statut: "retenu", nom_fichier: "devis_D-412.pdf" },
    { id: 6, projet_id: 3, marche_id: null, fournisseur_id: 4, numero: "D-398", objet: "Variante avec enrobé drainant", date_devis: "2026-01-09", montant_ht: euros(260000), montant_ttc: euros(312000), statut: "refuse", nom_fichier: null },
  ],
  devisAnnees: [
    { devis_id: 1, annee: 2025, montant: euros(120000) },
    { devis_id: 1, annee: 2026, montant: euros(90000) },
    { devis_id: 2, annee: 2026, montant: euros(200000) },
    { devis_id: 2, annee: 2027, montant: euros(130000) },
    { devis_id: 3, annee: 2025, montant: euros(19200) },
    { devis_id: 3, annee: 2026, montant: euros(28800) },
    { devis_id: 4, annee: 2027, montant: euros(7800) },
    { devis_id: 5, annee: 2026, montant: euros(120000) },
    { devis_id: 5, annee: 2027, montant: euros(160000) },
    { devis_id: 6, annee: 2026, montant: euros(312000) },
  ],
  typesDocument: [
    { id: 1, code: "AE", libelle: "Acte d’engagement", obligatoire: true },
    { id: 2, code: "CCAP", libelle: "Cahier des clauses administratives", obligatoire: true },
    { id: 3, code: "OS", libelle: "Ordre de service", obligatoire: true },
    { id: 4, code: "PV", libelle: "Procès-verbal de réception", obligatoire: false },
    { id: 5, code: "AVT", libelle: "Avenant signé", obligatoire: true },
  ],
  documentsMarche: [
    { id: 1, marche_id: 1, type_document_id: 1, nom_fichier: "2025-01_AE_2025-02-20.pdf", date: "2025-02-20", statut: "fournie" },
    { id: 2, marche_id: 1, type_document_id: 2, nom_fichier: "2025-01_CCAP_2025-02-20.pdf", date: "2025-02-20", statut: "fournie" },
    { id: 3, marche_id: 1, type_document_id: 3, nom_fichier: null, date: null, statut: "manquante" },
    { id: 4, marche_id: 1, type_document_id: 4, nom_fichier: null, date: null, statut: "manquante" },
    { id: 5, marche_id: 2, type_document_id: 1, nom_fichier: "2025-02_AE_2025-01-10.pdf", date: "2025-01-10", statut: "fournie" },
    { id: 6, marche_id: 3, type_document_id: 1, nom_fichier: "2026-01_AE_2026-03-12.pdf", date: "2026-03-12", statut: "fournie" },
    { id: 7, marche_id: 3, type_document_id: 2, nom_fichier: null, date: null, statut: "manquante" },
  ],
  documentsAvenant: [
    { id: 1, avenant_id: 1, type_document_id: 5, nom_fichier: "2025-01_AVT_2025-09-10.pdf", date: "2025-09-10", statut: "fournie" },
    { id: 2, avenant_id: 2, type_document_id: 5, nom_fichier: null, date: null, statut: "manquante" },
  ],
  utilisateurs: [
    { id: 1, nom: "Admin Démo", identifiant: "admin", role: "administrateur", actif: true },
    { id: 2, nom: "Gestionnaire Démo", identifiant: "gestion", role: "gestionnaire", actif: true },
    { id: 3, nom: "Lecteur Démo", identifiant: "lecture", role: "lecteur", actif: false },
  ],
};
