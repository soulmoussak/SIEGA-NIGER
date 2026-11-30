// Données de l'Assiduité Numérique et Détection Précoce du Décrochage Scolaire
// Conforme aux directives du Ministère de l'Éducation Nationale du Niger (MEN / DSI / DEP)
// Référence légale : Loi 98-12, Circulaire sur la fréquentation et la rétention scolaire des filles

export type StatutPresence = 'PRESENT' | 'ABSENT_NON_JUSTIFIE' | 'ABSENT_JUSTIFIE' | 'RETARD' | 'DISPENSE_SANTE';

export type NiveauRisqueDecrochage = 'FAIBLE' | 'MODERE' | 'ELEVE' | 'CRITIQUE';

export interface EleveAssiduite {
  id: string;
  nim: string; // Numéro d'Identification Ministère
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  classeId: string;
  classeNom: string;
  etablissementId: string;
  etablissementNom: string;
  region: string;
  nomTuteur: string;
  telephoneTuteur: string;
  distanceEcoleKm: number;
  estOrphelinOuVulnerable: boolean;
  
  // Statistiques cumulées du trimestre
  totalSeances: number;
  presences: number;
  absencesNonJustifiees: number;
  absencesJustifiees: number;
  retards: number;
  tauxAssiduite: number; // en %
  consecutiveAbsences: number; // Nombre de jours consécutifs d'absence
  
  // Scoring IA prédictif de décrochage
  scoreRisque: number; // 0 à 100
  niveauRisque: NiveauRisqueDecrochage;
  facteursDeclenchants: string[];
  statutAlerte: 'RAS' | 'ALERTE_3_JOURS' | 'ENQUETE_COGES' | 'REINTEGRE' | 'ABANDON_CONFIRME';
  
  // Statut de l'appel pour la séance sélectionnée
  statutSeanceActuelle: StatutPresence;
  motifAbsence?: string;
  dateDerniereVisiteCOGES?: string;
}

export interface FicheMediationCOGES {
  id: string;
  eleveId: string;
  eleveNom: string;
  classeNom: string;
  etablissementNom: string;
  region: string;
  dateSignalement: string;
  joursAbsenceConsecutifs: number;
  mediateurNom: string; // Ex: Président COGES, Mère éducatrice AME
  motifIdentifie: 'TRAVAUX_CHAMPETRES' | 'MARIAGE_PRECOCE' | 'MALADIE_FAMILIALE' | 'PAUVRETE_FOURNITURES' | 'CORVEE_EAU_PASTORALE' | 'ELOIGNEMENT_INONDATION' | 'DEPLACEMENT_PDI';
  statutAction: 'A_VISITER' | 'VISITE_EFFECTUEE' | 'ENGAGEMENT_SIGNE' | 'REINTEGRE' | 'ECHEC_TRANSFERT';
  commentaires: string;
  aideProposee?: string;
}

export interface SeanceAppel {
  id: string;
  etablissementId: string;
  classeId: string;
  classeNom: string;
  date: string;
  plageHoraire: '07h30 - 10h00' | '10h15 - 12h30' | '15h00 - 17h30';
  matiere: string;
  enseignantNom: string;
  effectifTotal: number;
  presents: number;
  absents: number;
  retards: number;
  estValideDirecteur: boolean;
}

// Données initiales d'élèves pour les séances d'appel
export const ELEVES_ASSIDUITE_INITIAL: EleveAssiduite[] = [
  {
    id: 'ELV-001',
    nim: 'NIM-2024-849201',
    nom: 'Moussa Oumarou',
    prenom: 'Amina',
    genre: 'F',
    classeId: 'CLS-CM2-A',
    classeNom: 'CM2 - A (Pionnière)',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    nomTuteur: 'Oumarou Moussa',
    telephoneTuteur: '+227 96 12 34 56',
    distanceEcoleKm: 6.5,
    estOrphelinOuVulnerable: true,
    totalSeances: 120,
    presences: 98,
    absencesNonJustifiees: 16,
    absencesJustifiees: 4,
    retards: 2,
    tauxAssiduite: 81.7,
    consecutiveAbsences: 4,
    scoreRisque: 84,
    niveauRisque: 'CRITIQUE',
    facteursDeclenchants: ['Absences répétées le vendredi et lundi', 'Éloignement > 6 km', 'Risque précoce de déscolarisation (Fille 13 ans)', 'Travaux domestiques'],
    statutAlerte: 'ALERTE_3_JOURS',
    statutSeanceActuelle: 'ABSENT_NON_JUSTIFIE',
    motifAbsence: 'Aide à la corvée d\'eau et marché hebdomadaire',
    dateDerniereVisiteCOGES: '2026-03-28'
  },
  {
    id: 'ELV-002',
    nim: 'NIM-2024-849202',
    nom: 'Ibrahim Salifou',
    prenom: 'Mahamadou',
    genre: 'M',
    classeId: 'CLS-CM2-A',
    classeNom: 'CM2 - A (Pionnière)',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    nomTuteur: 'Salifou Boubacar',
    telephoneTuteur: '+227 90 44 21 88',
    distanceEcoleKm: 2.1,
    estOrphelinOuVulnerable: false,
    totalSeances: 120,
    presences: 116,
    absencesNonJustifiees: 2,
    absencesJustifiees: 2,
    retards: 0,
    tauxAssiduite: 96.7,
    consecutiveAbsences: 0,
    scoreRisque: 12,
    niveauRisque: 'FAIBLE',
    facteursDeclenchants: [],
    statutAlerte: 'RAS',
    statutSeanceActuelle: 'PRESENT'
  },
  {
    id: 'ELV-003',
    nim: 'NIM-2024-849203',
    nom: 'Abdoulaye Souley',
    prenom: 'Balkissa',
    genre: 'F',
    classeId: 'CLS-CM2-A',
    classeNom: 'CM2 - A (Pionnière)',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    nomTuteur: 'Souley Garba',
    telephoneTuteur: '+227 89 55 11 00',
    distanceEcoleKm: 4.8,
    estOrphelinOuVulnerable: false,
    totalSeances: 120,
    presences: 104,
    absencesNonJustifiees: 10,
    absencesJustifiees: 4,
    retards: 2,
    tauxAssiduite: 86.6,
    consecutiveAbsences: 2,
    scoreRisque: 62,
    niveauRisque: 'ELEVE',
    facteursDeclenchants: ['Éloignement géographique', 'Période de repiquage maraîcher'],
    statutAlerte: 'ENQUETE_COGES',
    statutSeanceActuelle: 'ABSENT_NON_JUSTIFIE'
  },
  {
    id: 'ELV-004',
    nim: 'NIM-2024-849204',
    nom: 'Garba Amadou',
    prenom: 'Issoufou',
    genre: 'M',
    classeId: 'CLS-CM2-A',
    classeNom: 'CM2 - A (Pionnière)',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    nomTuteur: 'Amadou Seyni',
    telephoneTuteur: '+227 94 33 22 11',
    distanceEcoleKm: 1.5,
    estOrphelinOuVulnerable: false,
    totalSeances: 120,
    presences: 118,
    absencesNonJustifiees: 1,
    absencesJustifiees: 1,
    retards: 1,
    tauxAssiduite: 98.3,
    consecutiveAbsences: 0,
    scoreRisque: 8,
    niveauRisque: 'FAIBLE',
    facteursDeclenchants: [],
    statutAlerte: 'RAS',
    statutSeanceActuelle: 'PRESENT'
  },
  {
    id: 'ELV-005',
    nim: 'NIM-2024-849205',
    nom: 'Tahirou Bello',
    prenom: 'Fati',
    genre: 'F',
    classeId: 'CLS-CM2-A',
    classeNom: 'CM2 - A (Pionnière)',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    nomTuteur: 'Bello Tahirou',
    telephoneTuteur: '+227 98 77 66 55',
    distanceEcoleKm: 3.2,
    estOrphelinOuVulnerable: true,
    totalSeances: 120,
    presences: 110,
    absencesNonJustifiees: 4,
    absencesJustifiees: 6,
    retards: 3,
    tauxAssiduite: 91.6,
    consecutiveAbsences: 0,
    scoreRisque: 34,
    niveauRisque: 'MODERE',
    facteursDeclenchants: ['Épisodes récurrents de paludisme saisonnier', 'Précarité financière'],
    statutAlerte: 'RAS',
    statutSeanceActuelle: 'PRESENT'
  },
  {
    id: 'ELV-006',
    nim: 'NIM-2024-849206',
    nom: 'Harouna Dan Mallam',
    prenom: 'Sani',
    genre: 'M',
    classeId: 'CLS-CM2-A',
    classeNom: 'CM2 - A (Pionnière)',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    nomTuteur: 'Dan Mallam Harouna',
    telephoneTuteur: '+227 91 88 44 22',
    distanceEcoleKm: 7.2,
    estOrphelinOuVulnerable: true,
    totalSeances: 120,
    presences: 89,
    absencesNonJustifiees: 22,
    absencesJustifiees: 6,
    retards: 3,
    tauxAssiduite: 74.2,
    consecutiveAbsences: 5,
    scoreRisque: 89,
    niveauRisque: 'CRITIQUE',
    facteursDeclenchants: ['Transhumance du troupeau familial', 'Distance > 7 km', 'Absences supérieures à 20 jours'],
    statutAlerte: 'ALERTE_3_JOURS',
    statutSeanceActuelle: 'ABSENT_NON_JUSTIFIE',
    motifAbsence: 'Parti au campement pastoral sud'
  }
];

// Fiches de médiation initiales du COGES
export const FICHES_MEDIATION_INITIAL: FicheMediationCOGES[] = [
  {
    id: 'MED-2026-001',
    eleveId: 'ELV-001',
    eleveNom: 'Amina Moussa Oumarou',
    classeNom: 'CM2 - A',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    dateSignalement: '2026-03-24',
    joursAbsenceConsecutifs: 4,
    mediateurNom: 'Hadiza Boubacar (Présidente AME / COGES)',
    motifIdentifie: 'CORVEE_EAU_PASTORALE',
    statutAction: 'ENGAGEMENT_SIGNE',
    commentaires: 'Entretien avec le père. Engagement solennel signé pour libérer la jeune fille pour l\'école le matin. Dotation d\'un vélo par le comité de soutien.',
    aideProposee: 'Prise en charge de la cantine scolaire + Don d\'un kit de fournitures scolaires'
  },
  {
    id: 'MED-2026-002',
    eleveId: 'ELV-006',
    eleveNom: 'Sani Harouna Dan Mallam',
    classeNom: 'CM2 - A',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    dateSignalement: '2026-03-26',
    joursAbsenceConsecutifs: 5,
    mediateurNom: 'Elhadj Idi Garba (Chef de Village & Délégué COGES)',
    motifIdentifie: 'TRAVAUX_CHAMPETRES',
    statutAction: 'A_VISITER',
    commentaires: 'Famille installée au campement temporaire. Visite programmée avec le chef de secteur pédagogique le 05 avril.',
    aideProposee: 'Proposition d\'hébergement chez l\'oncle résidant au village centre pendant la période des compositions'
  }
];

// Modèles de messages officiels d'alerte aux parents (SMS / Notification)
export const MODELES_ALERTES_SMS = [
  {
    id: 'SMS-FR-01',
    langue: 'Français',
    titre: 'Alerte Absence Répétée (3 Jours)',
    texte: 'URGENT MEN-SIGEA : M./Mme [TUTEUR], votre enfant [ELEVE] de la classe [CLASSE] cumule 3 jours consécutifs d\'absence sans motif à [ETABLISSEMENT]. Prière de contacter le Directeur ou le relais COGES au plus vite pour préserver sa scolarité.'
  },
  {
    id: 'SMS-HA-02',
    langue: 'Haoussa',
    titre: 'Gargaɗin Rashin Zuwa Makanta',
    texte: 'GARGADI MEN-SIGEA : Malam/Malama [TUTEUR], ɗalibi [ELEVE] na aji [CLASSE] bai je makaranta [ETABLISSEMENT] ba tsawon kwanaki uku. Don Allah a tuntuɓi Shugaban makaranta ko COGES don makomar ɗanku.'
  },
  {
    id: 'SMS-ZR-03',
    langue: 'Zarma',
    titre: 'Waaniyan Lakkal Kaayandi',
    texte: 'WAANIYAN MEN-SIGEA : Baaba/Hannya [TUTEUR], ni izo [ELEVE] kaŋ go aji [CLASSE] mana kaa lakkal [ETABLISSEMENT] za zaari hinza. Boro ma furo koto d\'a Shugaba wala COGES zama izo ma duu faaba.'
  }
];
