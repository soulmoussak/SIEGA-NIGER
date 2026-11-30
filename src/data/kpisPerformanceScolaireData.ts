/**
 * SIGEA-MEN Niger - Indicateurs Clés de Performance Scolaire (KPIs Pluriannuels)
 * Taux de Réussite aux Examens, Taux d'Abandon Scolaire & Évolution des Effectifs
 * Historique consolidé sur les 3 dernières années scolaires (2023-2024, 2024-2025, 2025-2026) et prévisions 2026-2027
 * Conforme aux objectifs du Plan de Transition du Secteur de l'Éducation (PTSE) et de la Stratégie Nationale de Scolarisation des Filles
 */

export interface ExamenPerformanceAnnuelle {
  anneeScolaire: string;
  libelleAnnee: string;
  // Taux de réussite global (%)
  tauxReussiteGlobal: number;
  cibleMinisterielle: number; // 75%
  // Par examen national (%)
  tauxReussiteCEP: number;
  tauxReussiteBEPC: number;
  tauxReussiteBAC: number;
  // Équité de genre (%)
  tauxReussiteFilles: number;
  tauxReussiteGarcons: number;
  // Nombre de candidats
  totalCandidatsPresents: number;
  totalAdmis: number;
  totalMentionsBienEtTresBien: number;
}

export interface AbandonScolaireAnnuelle {
  anneeScolaire: string;
  libelleAnnee: string;
  tauxAbandonGlobal: number; // En pourcentage des effectifs
  seuilMaximalTolerable: number; // Objectif national: < 5.0%
  // Par cycle d'enseignement (%)
  abandonPrimaire: number;
  abandonCollege: number;
  abandonLycee: number;
  // Par genre (%)
  abandonFilles: number;
  abandonGarcons: number;
  // Ventilation par causes / motifs répertoriés (nombre d'élèves)
  causesAbandon: {
    precariteEconomique: number;
    mariagePrecoceFilles: number;
    transhumanceNomadisme: number;
    eloignementCollege: number;
    insecuriteDeplacementEDI: number;
    autresCauses: number;
  };
  totalElevesDecroches: number;
  elevesReintegresViaPasserelle: number;
}

export interface EffectifsPluriannuelsItem {
  anneeScolaire: string;
  libelleAnnee: string;
  effectifTotal: number;
  garcons: number;
  filles: number;
  tauxPariteFillesPct: number; // % filles / total
  nouveauxInscrits: number;
  tauxRetentionScolaire: number; // % transition vers cycle supérieur
  nombreClassesOuvertes: number;
  sallesEnDurNormalisees: number;
  paillotesResorbees: number;
  ratioElevesParClasse: number;
}

// 1. Taux de réussite aux examens sur 3 ans (+ prévisionnel actuel)
export const HISTORIQUE_REUSSITE_EXAMENS: ExamenPerformanceAnnuelle[] = [
  {
    anneeScolaire: '2023-2024',
    libelleAnnee: 'Session 2024',
    tauxReussiteGlobal: 68.4,
    cibleMinisterielle: 75.0,
    tauxReussiteCEP: 74.2,
    tauxReussiteBEPC: 61.5,
    tauxReussiteBAC: 58.8,
    tauxReussiteFilles: 64.9,
    tauxReussiteGarcons: 71.4,
    totalCandidatsPresents: 412,
    totalAdmis: 282,
    totalMentionsBienEtTresBien: 42
  },
  {
    anneeScolaire: '2024-2025',
    libelleAnnee: 'Session 2025',
    tauxReussiteGlobal: 72.8,
    cibleMinisterielle: 75.0,
    tauxReussiteCEP: 78.5,
    tauxReussiteBEPC: 67.2,
    tauxReussiteBAC: 63.4,
    tauxReussiteFilles: 70.1,
    tauxReussiteGarcons: 75.2,
    totalCandidatsPresents: 435,
    totalAdmis: 317,
    totalMentionsBienEtTresBien: 58
  },
  {
    anneeScolaire: '2025-2026',
    libelleAnnee: 'Session 2026 (Clôturée)',
    tauxReussiteGlobal: 77.2, // Objectif dépassé
    cibleMinisterielle: 75.0,
    tauxReussiteCEP: 83.1,
    tauxReussiteBEPC: 73.0,
    tauxReussiteBAC: 69.8,
    tauxReussiteFilles: 75.8,
    tauxReussiteGarcons: 78.4,
    totalCandidatsPresents: 468,
    totalAdmis: 361,
    totalMentionsBienEtTresBien: 79
  },
  {
    anneeScolaire: '2026-2027',
    libelleAnnee: 'Session 2027 (Objectif)',
    tauxReussiteGlobal: 81.0,
    cibleMinisterielle: 75.0,
    tauxReussiteCEP: 86.0,
    tauxReussiteBEPC: 77.5,
    tauxReussiteBAC: 73.5,
    tauxReussiteFilles: 80.0,
    tauxReussiteGarcons: 81.9,
    totalCandidatsPresents: 495,
    totalAdmis: 401,
    totalMentionsBienEtTresBien: 95
  }
];

// 2. Taux d'abandon scolaire sur 3 ans
export const HISTORIQUE_ABANDON_SCOLAIRE: AbandonScolaireAnnuelle[] = [
  {
    anneeScolaire: '2023-2024',
    libelleAnnee: 'Année 2023-2024',
    tauxAbandonGlobal: 8.6,
    seuilMaximalTolerable: 5.0,
    abandonPrimaire: 5.8,
    abandonCollege: 11.4,
    abandonLycee: 7.2,
    abandonFilles: 10.4,
    abandonGarcons: 7.0,
    causesAbandon: {
      precariteEconomique: 24,
      mariagePrecoceFilles: 18,
      transhumanceNomadisme: 12,
      eloignementCollege: 15,
      insecuriteDeplacementEDI: 8,
      autresCauses: 5
    },
    totalElevesDecroches: 82,
    elevesReintegresViaPasserelle: 22
  },
  {
    anneeScolaire: '2024-2025',
    libelleAnnee: 'Année 2024-2025',
    tauxAbandonGlobal: 6.7,
    seuilMaximalTolerable: 5.0,
    abandonPrimaire: 4.2,
    abandonCollege: 8.9,
    abandonLycee: 5.8,
    abandonFilles: 8.1,
    abandonGarcons: 5.5,
    causesAbandon: {
      precariteEconomique: 19,
      mariagePrecoceFilles: 12,
      transhumanceNomadisme: 9,
      eloignementCollege: 11,
      insecuriteDeplacementEDI: 6,
      autresCauses: 4
    },
    totalElevesDecroches: 61,
    elevesReintegresViaPasserelle: 28
  },
  {
    anneeScolaire: '2025-2026',
    libelleAnnee: 'Année 2025-2026',
    tauxAbandonGlobal: 4.8, // En dessous du seuil maximal !
    seuilMaximalTolerable: 5.0,
    abandonPrimaire: 2.9,
    abandonCollege: 6.4,
    abandonLycee: 4.1,
    abandonFilles: 5.6,
    abandonGarcons: 4.1,
    causesAbandon: {
      precariteEconomique: 13,
      mariagePrecoceFilles: 7,
      transhumanceNomadisme: 6,
      eloignementCollege: 7,
      insecuriteDeplacementEDI: 4,
      autresCauses: 3
    },
    totalElevesDecroches: 40,
    elevesReintegresViaPasserelle: 25
  },
  {
    anneeScolaire: '2026-2027',
    libelleAnnee: 'Année 2026-2027 (En cours)',
    tauxAbandonGlobal: 3.5,
    seuilMaximalTolerable: 5.0,
    abandonPrimaire: 2.1,
    abandonCollege: 4.5,
    abandonLycee: 3.0,
    abandonFilles: 3.9,
    abandonGarcons: 3.1,
    causesAbandon: {
      precariteEconomique: 8,
      mariagePrecoceFilles: 4,
      transhumanceNomadisme: 4,
      eloignementCollege: 4,
      insecuriteDeplacementEDI: 2,
      autresCauses: 2
    },
    totalElevesDecroches: 24,
    elevesReintegresViaPasserelle: 18
  }
];

// 3. Évolution des effectifs scolaires sur 3 ans
export const HISTORIQUE_EFFECTIFS_PLURIANNUELS: EffectifsPluriannuelsItem[] = [
  {
    anneeScolaire: '2023-2024',
    libelleAnnee: '2023-2024',
    effectifTotal: 780,
    garcons: 435,
    filles: 345,
    tauxPariteFillesPct: 44.2,
    nouveauxInscrits: 175,
    tauxRetentionScolaire: 88.5,
    nombreClassesOuvertes: 16,
    sallesEnDurNormalisees: 11,
    paillotesResorbees: 3,
    ratioElevesParClasse: 48.8
  },
  {
    anneeScolaire: '2024-2025',
    libelleAnnee: '2024-2025',
    effectifTotal: 845,
    garcons: 455,
    filles: 390,
    tauxPariteFillesPct: 46.2,
    nouveauxInscrits: 195,
    tauxRetentionScolaire: 91.2,
    nombreClassesOuvertes: 18,
    sallesEnDurNormalisees: 14,
    paillotesResorbees: 4,
    ratioElevesParClasse: 46.9
  },
  {
    anneeScolaire: '2025-2026',
    libelleAnnee: '2025-2026',
    effectifTotal: 920,
    garcons: 480,
    filles: 440,
    tauxPariteFillesPct: 47.8,
    nouveauxInscrits: 215,
    tauxRetentionScolaire: 94.6,
    nombreClassesOuvertes: 20,
    sallesEnDurNormalisees: 18,
    paillotesResorbees: 5,
    ratioElevesParClasse: 46.0
  },
  {
    anneeScolaire: '2026-2027',
    libelleAnnee: '2026-2027 (Actuelle)',
    effectifTotal: 985,
    garcons: 505,
    filles: 480,
    tauxPariteFillesPct: 48.7, // Proche de la parité 50/50 !
    nouveauxInscrits: 230,
    tauxRetentionScolaire: 96.5,
    nombreClassesOuvertes: 21,
    sallesEnDurNormalisees: 21, // 100% Salles en dur (Zéro Paillote atteint)
    paillotesResorbees: 6,
    ratioElevesParClasse: 46.9
  }
];
