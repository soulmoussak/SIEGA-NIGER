// Données Statistiques et Indicateurs de Performance Triennaux (2023-2026)
// Conforme aux directives du Ministère de l'Éducation Nationale du Niger (MEN / DSI / PDES)
// Suivi : Taux de réussite aux examens, Taux d'abandon scolaire, Évolution des effectifs

export interface AnneePerformanceData {
  anneeScolaire: string; // Ex: '2023-2024', '2024-2025', '2025-2026'
  anneeLabel: string;
  effectifTotal: number;
  garcons: number;
  filles: number;
  tauxPariteFillesPct: number;
  tauxReussiteGlobalPct: number;
  tauxReussiteGarconsPct: number;
  tauxReussiteFillesPct: number;
  tauxAbandonGlobalPct: number;
  tauxAbandonGarconsPct: number;
  tauxAbandonFillesPct: number;
  repartitionParCycle: {
    primaire: number;
    college: number;
    lycee: number;
    fpt: number;
  };
  reussiteParExamen: {
    cfepd: number; // Certificat Primaire
    bepc: number;  // Brevet Collège
    bac: number;   // Baccalauréat
    fpt: number;   // CAP / BEP
  };
  abandonParCycle: {
    primaire: number;
    college: number;
    lycee: number;
    fpt: number;
  };
  causesAbandon: Array<{
    cause: string;
    pourcentage: number;
    actionAttenuante: string;
  }>;
}

export interface EtablissementPerformanceTriennale {
  etabId: string;
  codeUEI: string;
  nom: string;
  typeEtablissement: string;
  region: string;
  commune: string;
  evolutionTriennale: {
    '2023-2024': {
      effectif: number;
      tauxReussite: number;
      tauxAbandon: number;
    };
    '2024-2025': {
      effectif: number;
      tauxReussite: number;
      tauxAbandon: number;
    };
    '2025-2026': {
      effectif: number;
      tauxReussite: number;
      tauxAbandon: number;
    };
  };
  progressionEffectifPct: number;
  progressionReussitePoints: number;
  reductionAbandonPoints: number;
  mentionPerformance: 'EXCELLENCE' | 'PROGRESSION_NOTABLE' | 'STABLE_CONFORME' | 'VIGILANCE_REQUISE';
}

export const SYNTHESE_TRIENNALE_NATIONALE: AnneePerformanceData[] = [
  {
    anneeScolaire: '2023-2024',
    anneeLabel: '2023-2024 (N-2)',
    effectifTotal: 3850,
    garcons: 2080,
    filles: 1770,
    tauxPariteFillesPct: 45.9,
    tauxReussiteGlobalPct: 63.8,
    tauxReussiteGarconsPct: 65.4,
    tauxReussiteFillesPct: 61.8,
    tauxAbandonGlobalPct: 8.7,
    tauxAbandonGarconsPct: 7.9,
    tauxAbandonFillesPct: 9.6,
    repartitionParCycle: {
      primaire: 2150,
      college: 1120,
      lycee: 410,
      fpt: 170
    },
    reussiteParExamen: {
      cfepd: 71.2,
      bepc: 54.8,
      bac: 51.4,
      fpt: 78.0
    },
    abandonParCycle: {
      primaire: 6.8,
      college: 12.4,
      lycee: 7.2,
      fpt: 5.1
    },
    causesAbandon: [
      { cause: 'Déplacements forcés / Insécurité frontalière (EDI)', pourcentage: 34, actionAttenuante: 'Mise en place de classes passerelles et cantines mobiles' },
      { cause: 'Précarité économique des ménages & travaux champêtres', pourcentage: 28, actionAttenuante: 'Exemption de frais COGES et appui vivres PAM' },
      { cause: 'Mariage précoce et grossesses en milieu rural', pourcentage: 22, actionAttenuante: 'Bourses d\'excellence filles et sensibilisation AME' },
      { cause: 'Éloignement géographique des collèges de rattachement', pourcentage: 11, actionAttenuante: 'Construction de CEG de proximité et internats ruraux' },
      { cause: 'Échecs répétés et difficultés didactiques', pourcentage: 5, actionAttenuante: 'Remédiation APC et tutorat par les enseignants volontaires' }
    ]
  },
  {
    anneeScolaire: '2024-2025',
    anneeLabel: '2024-2025 (N-1)',
    effectifTotal: 4210,
    garcons: 2210,
    filles: 2000,
    tauxPariteFillesPct: 47.5,
    tauxReussiteGlobalPct: 69.4,
    tauxReussiteGarconsPct: 70.2,
    tauxReussiteFillesPct: 68.5,
    tauxAbandonGlobalPct: 6.4,
    tauxAbandonGarconsPct: 5.9,
    tauxAbandonFillesPct: 7.0,
    repartitionParCycle: {
      primaire: 2340,
      college: 1230,
      lycee: 450,
      fpt: 190
    },
    reussiteParExamen: {
      cfepd: 76.5,
      bepc: 61.2,
      bac: 57.8,
      fpt: 82.5
    },
    abandonParCycle: {
      primaire: 4.8,
      college: 9.3,
      lycee: 5.6,
      fpt: 4.0
    },
    causesAbandon: [
      { cause: 'Déplacements forcés / Insécurité frontalière (EDI)', pourcentage: 26, actionAttenuante: 'Sécurisation des sites scolaires et bourses d\'urgence' },
      { cause: 'Précarité économique des ménages & travaux champêtres', pourcentage: 25, actionAttenuante: 'Extension des cantines scolaires gouvernementales' },
      { cause: 'Mariage précoce et grossesses en milieu rural', pourcentage: 19, actionAttenuante: 'Comités de protection de la jeune fille scolarisée' },
      { cause: 'Éloignement géographique des collèges de rattachement', pourcentage: 10, actionAttenuante: 'Transport scolaire et hébergement chez l\'habitant' },
      { cause: 'Échecs répétés et difficultés didactiques', pourcentage: 5, actionAttenuante: 'Distribution de manuels scolaires 1 élève / 1 livre' }
    ]
  },
  {
    anneeScolaire: '2025-2026',
    anneeLabel: '2025-2026 (Année en cours)',
    effectifTotal: 4585,
    garcons: 2355,
    filles: 2230,
    tauxPariteFillesPct: 48.6,
    tauxReussiteGlobalPct: 74.8,
    tauxReussiteGarconsPct: 75.1,
    tauxReussiteFillesPct: 74.4,
    tauxAbandonGlobalPct: 4.6,
    tauxAbandonGarconsPct: 4.3,
    tauxAbandonFillesPct: 4.9,
    repartitionParCycle: {
      primaire: 2520,
      college: 1350,
      lycee: 495,
      fpt: 220
    },
    reussiteParExamen: {
      cfepd: 82.1,
      bepc: 67.9,
      bac: 64.3,
      fpt: 85.0
    },
    abandonParCycle: {
      primaire: 3.2,
      college: 6.9,
      lycee: 4.1,
      fpt: 2.8
    },
    causesAbandon: [
      { cause: 'Précarité économique des ménages & travaux champêtres', pourcentage: 28, actionAttenuante: 'Plein déploiement cantines 100% riz & niébé local' },
      { cause: 'Déplacements forcés / Insécurité frontalière (EDI)', pourcentage: 22, actionAttenuante: 'Intégration systématique sans frais d\'inscription' },
      { cause: 'Mariage précoce et grossesses en milieu rural', pourcentage: 15, actionAttenuante: 'Sensibilisation chefferie traditionnelle et AME' },
      { cause: 'Éloignement géographique des collèges de rattachement', pourcentage: 8, actionAttenuante: 'Nouveaux CEG de proximité ruraux' },
      { cause: 'Autres motifs / Raisons de santé', pourcentage: 7, actionAttenuante: 'Visites de santé scolaire et vaccinations PEV' }
    ]
  }
];

export const ETABLISSEMENTS_PERFORMANCE_TRIENNALE: EtablissementPerformanceTriennale[] = [
  {
    etabId: 'STR-ETAB-EP-CHATEAU1',
    codeUEI: 'UEI-NIA-EP-0012',
    nom: 'École Primaire Château 1',
    typeEtablissement: 'PRIMAIRE',
    region: 'Niamey',
    commune: 'Arrondissement Communal 1',
    evolutionTriennale: {
      '2023-2024': { effectif: 420, tauxReussite: 78.4, tauxAbandon: 4.1 },
      '2024-2025': { effectif: 465, tauxReussite: 82.0, tauxAbandon: 3.0 },
      '2025-2026': { effectif: 512, tauxReussite: 86.5, tauxAbandon: 1.8 }
    },
    progressionEffectifPct: 21.9,
    progressionReussitePoints: 8.1,
    reductionAbandonPoints: -2.3,
    mentionPerformance: 'EXCELLENCE'
  },
  {
    etabId: 'STR-ETAB-CEG-25NIA',
    codeUEI: 'UEI-NIA-CEG-0025',
    nom: 'CEG 25 Niamey (Collège d\'Enseignement Général)',
    typeEtablissement: 'COLLEGE',
    region: 'Niamey',
    commune: 'Arrondissement Communal 4',
    evolutionTriennale: {
      '2023-2024': { effectif: 680, tauxReussite: 59.2, tauxAbandon: 8.5 },
      '2024-2025': { effectif: 740, tauxReussite: 66.8, tauxAbandon: 6.2 },
      '2025-2026': { effectif: 810, tauxReussite: 72.4, tauxAbandon: 4.5 }
    },
    progressionEffectifPct: 19.1,
    progressionReussitePoints: 13.2,
    reductionAbandonPoints: -4.0,
    mentionPerformance: 'PROGRESSION_NOTABLE'
  },
  {
    etabId: 'STR-ETAB-LYCEE-SARRAOUNIA',
    codeUEI: 'UEI-DOS-LYC-0003',
    nom: 'Lycée Sarraounia Mangou Dosso',
    typeEtablissement: 'LYCEE',
    region: 'Dosso',
    commune: 'Commune Urbaine de Dosso',
    evolutionTriennale: {
      '2023-2024': { effectif: 590, tauxReussite: 56.1, tauxAbandon: 7.2 },
      '2024-2025': { effectif: 635, tauxReussite: 62.4, tauxAbandon: 5.5 },
      '2025-2026': { effectif: 690, tauxReussite: 68.7, tauxAbandon: 3.9 }
    },
    progressionEffectifPct: 16.9,
    progressionReussitePoints: 12.6,
    reductionAbandonPoints: -3.3,
    mentionPerformance: 'PROGRESSION_NOTABLE'
  },
  {
    etabId: 'STR-ETAB-CFA-MARADI',
    codeUEI: 'UEI-MAR-CFA-0002',
    nom: 'Complexe Franco-Arabe Al-Hikma de Maradi',
    typeEtablissement: 'COMPLEXE_FRANCO_ARABE',
    region: 'Maradi',
    commune: 'Maradi Ville 2',
    evolutionTriennale: {
      '2023-2024': { effectif: 720, tauxReussite: 67.5, tauxAbandon: 9.8 },
      '2024-2025': { effectif: 790, tauxReussite: 73.1, tauxAbandon: 7.1 },
      '2025-2026': { effectif: 865, tauxReussite: 78.4, tauxAbandon: 5.2 }
    },
    progressionEffectifPct: 20.1,
    progressionReussitePoints: 10.9,
    reductionAbandonPoints: -4.6,
    mentionPerformance: 'PROGRESSION_NOTABLE'
  },
  {
    etabId: 'STR-ETAB-LT-ZINDER',
    codeUEI: 'UEI-ZIN-LT-0001',
    nom: 'Lycée Technique et Professionnel Dan Baskoré de Zinder',
    typeEtablissement: 'TECHNIQUE_FPT',
    region: 'Zinder',
    commune: 'Commune Urbaine Zinder 1',
    evolutionTriennale: {
      '2023-2024': { effectif: 450, tauxReussite: 76.0, tauxAbandon: 5.8 },
      '2024-2025': { effectif: 495, tauxReussite: 81.2, tauxAbandon: 4.2 },
      '2025-2026': { effectif: 550, tauxReussite: 85.6, tauxAbandon: 2.9 }
    },
    progressionEffectifPct: 22.2,
    progressionReussitePoints: 9.6,
    reductionAbandonPoints: -2.9,
    mentionPerformance: 'EXCELLENCE'
  },
  {
    etabId: 'STR-ETAB-EP-TAHOUA1',
    codeUEI: 'UEI-TAH-EP-0004',
    nom: 'École Primaire Urbaine 1 de Tahoua',
    typeEtablissement: 'PRIMAIRE',
    region: 'Tahoua',
    commune: 'Tahoua Commune 1',
    evolutionTriennale: {
      '2023-2024': { effectif: 490, tauxReussite: 64.0, tauxAbandon: 8.9 },
      '2024-2025': { effectif: 535, tauxReussite: 69.5, tauxAbandon: 6.8 },
      '2025-2026': { effectif: 588, tauxReussite: 74.2, tauxAbandon: 4.8 }
    },
    progressionEffectifPct: 20.0,
    progressionReussitePoints: 10.2,
    reductionAbandonPoints: -4.1,
    mentionPerformance: 'PROGRESSION_NOTABLE'
  },
  {
    etabId: 'STR-ETAB-CEG-AGADEZ',
    codeUEI: 'UEI-AGA-CEG-0002',
    nom: 'CEG Sultanat d\'Agadez',
    typeEtablissement: 'COLLEGE',
    region: 'Agadez',
    commune: 'Commune Urbaine d\'Agadez',
    evolutionTriennale: {
      '2023-2024': { effectif: 500, tauxReussite: 61.5, tauxAbandon: 10.4 },
      '2024-2025': { effectif: 550, tauxReussite: 68.0, tauxAbandon: 7.9 },
      '2025-2026': { effectif: 570, tauxReussite: 72.8, tauxAbandon: 5.6 }
    },
    progressionEffectifPct: 14.0,
    progressionReussitePoints: 11.3,
    reductionAbandonPoints: -4.8,
    mentionPerformance: 'PROGRESSION_NOTABLE'
  }
];
