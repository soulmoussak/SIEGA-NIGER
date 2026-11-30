/**
 * SIGEA-MEN Niger - Service Métier 'Direction de l'Enseignement et de la Scolarité' (DES / DESP)
 * Conforme au Décret N° 2021-349/PRN/MEN (Art. 14 et 15), à la Loi d'Orientation du Système Éducatif Nigérien (LOSEN),
 * et aux arrêtés portant organisation du calendrier scolaire et des programmes d'études nationaux.
 * 
 * Sous-modules couverts :
 * 1. Gestion des Curricula Nationaux (Programmes officiels, volumes horaires, compétences socles, réformes APC)
 * 2. Suivi du Calendrier Scolaire Officiel & Respect du Seuil Réglementaire de 900 Heures
 * 3. Formulaires de Saisie Sécurisés pour les Rapports de Performance par Cycle d'Enseignement
 * 4. Consolidation & Tableaux de Bord Analytiques des Performances Académiques
 */

import { AuditLogger } from './auditLogger';
import { CentralDataRegistryService } from './centralDataRegistryService';

export type CycleEnseignement = 'PRESCOLAIRE' | 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'TECHNIQUE';

export interface CurriculumNational {
  id: string;
  codeCurriculum: string;
  cycle: CycleEnseignement;
  niveauClasse: string; // Ex: CI-CP, CM1-CM2, 6ème-3ème, Terminale C/D
  discipline: string;
  volumeHoraireHebdo: number; // en heures
  volumeHoraireAnnuel: number;
  socleCompetences: string[];
  manuelOfficielHomologue: string;
  statutReformeAPC: 'DEPLOYE_INTEGRAL' | 'PILOTAGE_EXPERIMENTATION' | 'EN_REVISION';
  dateHomologationINDRAP: string;
  objectifsPedagogiques: string;
  coefficientExamen: number;
}

export interface TrimestreCalendrier {
  numero: number;
  intitule: string;
  dateDebut: string;
  dateFin: string;
  semainesPedagogiques: number;
  heuresTheoriques: number;
  congesAssocies: string;
  evaluationsPeriodiques: string;
}

export interface SuiviTempsApprentissageRegion {
  id: string;
  region: string;
  cycle: CycleEnseignement;
  heuresTheoriquesPrevu: number; // 900h
  heuresEffectivesRealisees: number;
  heuresPerdues: number;
  motifsPrincipauxPerte: string;
  tauxRealisation: number; // %
  planRattrapageActif: boolean;
  coursRattrapagePlanifies: number; // en heures
  statutConformite: 'CONFORME_NORME_900H' | 'VULNERABLE' | 'DEFICIT_CRITIQUE';
  derniereInspectionDate: string;
}

export interface RapportPerformanceCycle {
  id: string;
  codeFiche: string;
  cycle: CycleEnseignement;
  anneeScolaire: string;
  trimestre: 1 | 2 | 3 | 'ANNUEL';
  region: string;
  departement: string;
  etablissementOuCirconscription: string;
  effectifTotalEvalues: number;
  effectifFillesEvaluees: number;
  tauxReussiteGlobal: number; // en %
  tauxReussiteFilles: number;
  tauxAbandon: number;
  tauxRedoublement: number;
  tauxTransitionCycleSuperieur: number;
  moyenneFrançais: number; // sur 20
  moyenneMathematiques: number; // sur 20
  moyenneSciences: number; // sur 20
  indicePariteGenre: number; // ratio filles/garçons
  observationsPedagogiques: string;
  recommandationsPrioritaires: string;
  statutValidation: 'BROUILLON' | 'SOUMIS_INSPECTION' | 'VALIDE_DIRECTION_DES' | 'CONSOLIDE_DEP';
  signatureElectronique?: string;
  dateSoumission: string;
  auteurLogin: string;
}

export class DESDataService {
  private static readonly STORAGE_KEY_CURRICULA = 'sigea_des_curricula_v1';
  private static readonly STORAGE_KEY_TEMPS_APPRENTISSAGE = 'sigea_des_temps_apprentissage_v1';
  private static readonly STORAGE_KEY_PERFORMANCES = 'sigea_des_performances_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // --- 1. RÉFÉRENTIEL DES CURRICULA NATIONAUX OFFICIELS HOMOLOGUÉS ---
  private static readonly DEFAULT_CURRICULA: CurriculumNational[] = [
    {
      id: 'CURR-PRI-01',
      codeCurriculum: 'CURR-FRAN-CI-CM2',
      cycle: 'PRIMAIRE',
      niveauClasse: 'CI à CM2 (Cours Élémentaire & Moyen)',
      discipline: 'Français (Lecture, Écriture, Grammaire, Expression orale)',
      volumeHoraireHebdo: 9,
      volumeHoraireAnnuel: 270,
      socleCompetences: [
        'Décoder et lire couramment un texte adapté de 150 mots',
        'Rédiger un paragraphe narratif ou descriptif sans contresens',
        'Comprendre et appliquer les accords grammaticaux fondamentaux'
      ],
      manuelOfficielHomologue: 'Collection « Le Flamboyant Nigérien » (Édition INDRAP / MEN 2024)',
      statutReformeAPC: 'DEPLOYE_INTEGRAL',
      dateHomologationINDRAP: '2024-06-15',
      objectifsPedagogiques: 'Maîtrise fondamentale des outils de communication écrite et orale.',
      coefficientExamen: 4
    },
    {
      id: 'CURR-PRI-02',
      codeCurriculum: 'CURR-MATH-CI-CM2',
      cycle: 'PRIMAIRE',
      niveauClasse: 'CI à CM2',
      discipline: 'Mathématiques & Résolution de Problèmes',
      volumeHoraireHebdo: 7,
      volumeHoraireAnnuel: 210,
      socleCompetences: [
        'Maîtrise des quatre opérations fondamentales sur entiers et décimaux',
        'Calcul des périmètres, surfaces et volumes usuels',
        'Résolution autonome de situations-problèmes concrètes de la vie rurale et urbaine'
      ],
      manuelOfficielHomologue: '« Mathématiques pour le Primaire au Niger » (INDRAP)',
      statutReformeAPC: 'DEPLOYE_INTEGRAL',
      dateHomologationINDRAP: '2024-05-10',
      objectifsPedagogiques: 'Développement de l\'esprit logique et du raisonnement déductif.',
      coefficientExamen: 4
    },
    {
      id: 'CURR-PRI-03',
      codeCurriculum: 'CURR-LANG-NAT-PRI',
      cycle: 'PRIMAIRE',
      niveauClasse: 'CI au CE2 (Écoles Bilingues)',
      discipline: 'Langues Nationales (Haoussa, Zarma-Songhay, Tamajaq, Kanuri, Fulfulde)',
      volumeHoraireHebdo: 4,
      volumeHoraireAnnuel: 120,
      socleCompetences: [
        'Lecture fluide et orthographe dans la langue maternelle nationale',
        'Transfert des compétences de lecture vers la langue seconde d\'enseignement',
        'Valorisation du patrimoine culturel et des contes traditionnels'
      ],
      manuelOfficielHomologue: 'Manuels Bilingues INDRAP-DGAENF 2023',
      statutReformeAPC: 'PILOTAGE_EXPERIMENTATION',
      dateHomologationINDRAP: '2023-09-01',
      objectifsPedagogiques: 'Consolidation des bases cognitives dans la langue maternelle.',
      coefficientExamen: 2
    },
    {
      id: 'CURR-COL-01',
      codeCurriculum: 'CURR-MATH-COL-6-3',
      cycle: 'COLLEGE',
      niveauClasse: '6ème à la 3ème (Collège)',
      discipline: 'Mathématiques Collège & Géométrie',
      volumeHoraireHebdo: 5,
      volumeHoraireAnnuel: 150,
      socleCompetences: [
        'Propriétés des triangles, cercle, théorème de Pythagore et Thalès',
        'Équations et inéquations du 1er degré, fonctions affines et linéaires',
        'Statistiques descriptives élémentaires et probabilités simples'
      ],
      manuelOfficielHomologue: 'Collection CIAM Mathématiques Collège',
      statutReformeAPC: 'DEPLOYE_INTEGRAL',
      dateHomologationINDRAP: '2023-07-20',
      objectifsPedagogiques: 'Préparation stricte au BEPC et acquisition de l\'abstraction scientifique.',
      coefficientExamen: 3
    },
    {
      id: 'CURR-COL-02',
      codeCurriculum: 'CURR-SVT-COL-6-3',
      cycle: 'COLLEGE',
      niveauClasse: '6ème à la 3ème',
      discipline: 'Sciences de la Vie et de la Terre (SVT) & Écologie du Sahel',
      volumeHoraireHebdo: 3,
      volumeHoraireAnnuel: 90,
      socleCompetences: [
        'Biologie humaine, santé reproductive et hygiène préventive',
        'Écosystèmes sahéliens, lutte contre la désertification et changement climatique',
        'Géologie appliquée : ressources en eau et sols du Niger'
      ],
      manuelOfficielHomologue: 'Guide SVT Collège Niger INDRAP',
      statutReformeAPC: 'DEPLOYE_INTEGRAL',
      dateHomologationINDRAP: '2024-01-18',
      objectifsPedagogiques: 'Conscience écologique et compréhension des défis environnementaux nationaux.',
      coefficientExamen: 2
    },
    {
      id: 'CURR-LYC-01',
      codeCurriculum: 'CURR-PHY-LYC-C-D',
      cycle: 'LYCEE',
      niveauClasse: '2nde, 1ère, Terminale C & D',
      discipline: 'Sciences Physiques & Chimie Appliquée',
      volumeHoraireHebdo: 6,
      volumeHoraireAnnuel: 180,
      socleCompetences: [
        'Mécanique newtonienne, électromagnétisme et circuits RLC',
        'Chimie organique, équilibres en solution et réactions d\'oxydoréduction',
        'Pratique expérimentale en laboratoire et démarche scientifique rigoureuse'
      ],
      manuelOfficielHomologue: 'Collection Eurin-Gié adaptée MEN Niger',
      statutReformeAPC: 'DEPLOYE_INTEGRAL',
      dateHomologationINDRAP: '2023-11-05',
      objectifsPedagogiques: 'Formation d\'ingénieurs, scientifiques et médecins pour le développement national.',
      coefficientExamen: 5
    },
    {
      id: 'CURR-TECH-01',
      codeCurriculum: 'CURR-GENIE-ELEC-F3',
      cycle: 'TECHNIQUE',
      niveauClasse: '1ère et Terminale F3 (Électrotechnique & Énergie Solaire)',
      discipline: 'Technologie des Installations Électriques & Énergies Renouvelables',
      volumeHoraireHebdo: 10,
      volumeHoraireAnnuel: 300,
      socleCompetences: [
        'Dimensionnement et maintenance des centrales photovoltaïques sahéliennes',
        'Câblage industriel, schémas normalisés et sécurité haute tension',
        'Automatismes programmables et régulation'
      ],
      manuelOfficielHomologue: 'Référentiel National DFPT / MEN 2025',
      statutReformeAPC: 'DEPLOYE_INTEGRAL',
      dateHomologationINDRAP: '2025-02-10',
      objectifsPedagogiques: 'Insertion professionnelle directe et souveraineté énergétique.',
      coefficientExamen: 6
    }
  ];

  // --- 2. CALENDRIER SCOLAIRE OFFICIEL NATIONAL ---
  public static readonly CALENDRIER_TRIMESTRES: TrimestreCalendrier[] = [
    {
      numero: 1,
      intitule: '1er Trimestre : Rentrée académique & Fondamentaux',
      dateDebut: '2025-10-01',
      dateFin: '2025-12-23',
      semainesPedagogiques: 12,
      heuresTheoriques: 360,
      congesAssocies: 'Congés de fin de premier trimestre : du 24 Décembre 2025 au 04 Janvier 2026',
      evaluationsPeriodiques: 'Évaluations formatives continues + Compositions du 1er Trimestre (15-20 Décembre)'
    },
    {
      numero: 2,
      intitule: '2ème Trimestre : Approfondissement & Préparation aux examens',
      dateDebut: '2026-01-05',
      dateFin: '2026-03-27',
      semainesPedagogiques: 12,
      heuresTheoriques: 360,
      congesAssocies: 'Congés de fin de second trimestre : du 28 Mars au 12 Avril 2026',
      evaluationsPeriodiques: 'Examens blancs d\'étape + Compositions du 2ème Trimestre (20-25 Mars)'
    },
    {
      numero: 3,
      intitule: '3ème Trimestre : Consolidation, Examens blancs & Examens Nationaux',
      dateDebut: '2026-04-13',
      dateFin: '2026-06-26',
      semainesPedagogiques: 10,
      heuresTheoriques: 280,
      congesAssocies: 'Grandes vacances scolaires : du 01 Juillet au 30 Septembre 2026',
      evaluationsPeriodiques: 'CEP (fin Mai) - BEPC (mi-Juin) - Baccalauréat National (fin Juin/début Juillet)'
    }
  ];

  // Données régionales de suivi des 900 heures
  private static readonly DEFAULT_TEMPS_APPRENTISSAGE: SuiviTempsApprentissageRegion[] = [
    {
      id: 'TEMPS-REG-NIA',
      region: 'Niamey',
      cycle: 'PRIMAIRE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 885,
      heuresPerdues: 15,
      motifsPrincipauxPerte: 'Demi-journées de canicule extrême fin avril',
      tauxRealisation: 98.3,
      planRattrapageActif: false,
      coursRattrapagePlanifies: 0,
      statutConformite: 'CONFORME_NORME_900H',
      derniereInspectionDate: '2026-04-05'
    },
    {
      id: 'TEMPS-REG-DOS',
      region: 'Dosso',
      cycle: 'PRIMAIRE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 860,
      heuresPerdues: 40,
      motifsPrincipauxPerte: 'Intempéries pluvieuses et foire agropastorale',
      tauxRealisation: 95.6,
      planRattrapageActif: true,
      coursRattrapagePlanifies: 24,
      statutConformite: 'CONFORME_NORME_900H',
      derniereInspectionDate: '2026-03-29'
    },
    {
      id: 'TEMPS-REG-TIL',
      region: 'Tillabéri',
      cycle: 'PRIMAIRE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 730,
      heuresPerdues: 170,
      motifsPrincipauxPerte: 'Insécurité dans les zones frontalières et fermetures temporaires',
      tauxRealisation: 81.1,
      planRattrapageActif: true,
      coursRattrapagePlanifies: 90,
      statutConformite: 'DEFICIT_CRITIQUE',
      derniereInspectionDate: '2026-04-01'
    },
    {
      id: 'TEMPS-REG-TAH',
      region: 'Tahoua',
      cycle: 'COLLEGE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 810,
      heuresPerdues: 90,
      motifsPrincipauxPerte: 'Transhumance pastorale saisonnière et retards de reprise',
      tauxRealisation: 90.0,
      planRattrapageActif: true,
      coursRattrapagePlanifies: 50,
      statutConformite: 'VULNERABLE',
      derniereInspectionDate: '2026-03-22'
    },
    {
      id: 'TEMPS-REG-MAR',
      region: 'Maradi',
      cycle: 'COLLEGE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 845,
      heuresPerdues: 55,
      motifsPrincipauxPerte: 'Absences saisonnières de récoltes et canicule',
      tauxRealisation: 93.9,
      planRattrapageActif: true,
      coursRattrapagePlanifies: 30,
      statutConformite: 'CONFORME_NORME_900H',
      derniereInspectionDate: '2026-04-02'
    },
    {
      id: 'TEMPS-REG-ZIN',
      region: 'Zinder',
      cycle: 'LYCEE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 870,
      heuresPerdues: 30,
      motifsPrincipauxPerte: 'Aménagements d\'horaires lors du Ramadan',
      tauxRealisation: 96.7,
      planRattrapageActif: false,
      coursRattrapagePlanifies: 0,
      statutConformite: 'CONFORME_NORME_900H',
      derniereInspectionDate: '2026-03-30'
    },
    {
      id: 'TEMPS-REG-DIF',
      region: 'Diffa',
      cycle: 'PRIMAIRE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 755,
      heuresPerdues: 145,
      motifsPrincipauxPerte: 'Inondations fluviales de la Komadougou et vulnérabilité sécuritaire',
      tauxRealisation: 83.9,
      planRattrapageActif: true,
      coursRattrapagePlanifies: 80,
      statutConformite: 'DEFICIT_CRITIQUE',
      derniereInspectionDate: '2026-03-25'
    },
    {
      id: 'TEMPS-REG-AGA',
      region: 'Agadez',
      cycle: 'LYCEE',
      heuresTheoriquesPrevu: 900,
      heuresEffectivesRealisees: 880,
      heuresPerdues: 20,
      motifsPrincipauxPerte: 'Vents de sable violents et alertes météorologiques',
      tauxRealisation: 97.8,
      planRattrapageActif: false,
      coursRattrapagePlanifies: 0,
      statutConformite: 'CONFORME_NORME_900H',
      derniereInspectionDate: '2026-04-06'
    }
  ];

  // --- 3. RAPPORTS DE PERFORMANCE PAR CYCLE D'ENSEIGNEMENT ---
  private static readonly DEFAULT_RAPPORTS_PERFORMANCE: RapportPerformanceCycle[] = [
    {
      id: 'PERF-2026-001',
      codeFiche: 'PERF-PRI-NIA-26',
      cycle: 'PRIMAIRE',
      anneeScolaire: '2025-2026',
      trimestre: 2,
      region: 'Niamey',
      departement: 'Niamey I',
      etablissementOuCirconscription: 'Circonscription Pédagogique Niamey Commune 1',
      effectifTotalEvalues: 14250,
      effectifFillesEvaluees: 7320,
      tauxReussiteGlobal: 76.8,
      tauxReussiteFilles: 78.2,
      tauxAbandon: 1.4,
      tauxRedoublement: 5.2,
      tauxTransitionCycleSuperieur: 74.5,
      moyenneFrançais: 12.4,
      moyenneMathematiques: 11.8,
      moyenneSciences: 13.1,
      indicePariteGenre: 1.05,
      observationsPedagogiques: 'Progression très nette en lecture guidée grâce au renouvellement des manuels Le Flamboyant.',
      recommandationsPrioritaires: 'Renforcer le calcul mental quotidien et les travaux pratiques de sciences d\'observation.',
      statutValidation: 'VALIDE_DIRECTION_DES',
      signatureElectronique: 'SHA256-DES-PERF-NIA-1-CERTIFIED',
      dateSoumission: '2026-03-28',
      auteurLogin: 'Mme Ramatou Seydou (Inspectrice Pédagogique)'
    },
    {
      id: 'PERF-2026-002',
      codeFiche: 'PERF-COL-MAR-26',
      cycle: 'COLLEGE',
      anneeScolaire: '2025-2026',
      trimestre: 2,
      region: 'Maradi',
      departement: 'Madarounfa',
      etablissementOuCirconscription: 'CEG Madarounfa & CEG Dan-Issa',
      effectifTotalEvalues: 2180,
      effectifFillesEvaluees: 990,
      tauxReussiteGlobal: 68.4,
      tauxReussiteFilles: 65.1,
      tauxAbandon: 3.8,
      tauxRedoublement: 8.9,
      tauxTransitionCycleSuperieur: 62.0,
      moyenneFrançais: 10.8,
      moyenneMathematiques: 10.2,
      moyenneSciences: 11.5,
      indicePariteGenre: 0.83,
      observationsPedagogiques: 'Disparité persistante sur les mathématiques en classe de 3ème. Taux d\'abandon des filles contenu grâce aux bourses.',
      recommandationsPrioritaires: 'Organiser des séances hebdomadaires de tutorat en mathématiques pour les candidates au BEPC.',
      statutValidation: 'VALIDE_DIRECTION_DES',
      signatureElectronique: 'SHA256-DES-PERF-MAR-2-CERTIFIED',
      dateSoumission: '2026-03-30',
      auteurLogin: 'M. Saley Yacouba (Principal de Collège)'
    },
    {
      id: 'PERF-2026-003',
      codeFiche: 'PERF-LYC-ZIN-26',
      cycle: 'LYCEE',
      anneeScolaire: '2025-2026',
      trimestre: 2,
      region: 'Zinder',
      departement: 'Mirriah',
      etablissementOuCirconscription: 'Lycée Amadou Kouran Daga de Zinder',
      effectifTotalEvalues: 1850,
      effectifFillesEvaluees: 810,
      tauxReussiteGlobal: 72.3,
      tauxReussiteFilles: 71.0,
      tauxAbandon: 2.1,
      tauxRedoublement: 7.4,
      tauxTransitionCycleSuperieur: 69.5,
      moyenneFrançais: 11.9,
      moyenneMathematiques: 12.6,
      moyenneSciences: 12.8,
      indicePariteGenre: 0.78,
      observationsPedagogiques: 'Excellents résultats dans les séries scientifiques C et D avec 84% de moyenne au bac blanc.',
      recommandationsPrioritaires: 'Acquérir du matériel réactif supplémentaire pour les laboratoires de chimie.',
      statutValidation: 'VALIDE_DIRECTION_DES',
      signatureElectronique: 'SHA256-DES-PERF-ZIN-3-CERTIFIED',
      dateSoumission: '2026-04-02',
      auteurLogin: 'Mme Salamatou Harouna (Proviseure)'
    },
    {
      id: 'PERF-2026-004',
      codeFiche: 'PERF-PRI-TIL-26',
      cycle: 'PRIMAIRE',
      anneeScolaire: '2025-2026',
      trimestre: 2,
      region: 'Tillabéri',
      departement: 'Ouallam',
      etablissementOuCirconscription: 'Circonscription de Ouallam & Espaces ETA',
      effectifTotalEvalues: 4890,
      effectifFillesEvaluees: 2340,
      tauxReussiteGlobal: 61.2,
      tauxReussiteFilles: 60.5,
      tauxAbandon: 5.6,
      tauxRedoublement: 10.1,
      tauxTransitionCycleSuperieur: 54.0,
      moyenneFrançais: 9.8,
      moyenneMathematiques: 9.5,
      moyenneSciences: 10.4,
      indicePariteGenre: 0.92,
      observationsPedagogiques: 'Impact fort des perturbations sécuritaires. Les élèves ayant suivi la radio scolaire obtiennent 2.4 points de plus.',
      recommandationsPrioritaires: 'Intensifier la distribution des livrets d\'auto-apprentissage et les cours de soutien du samedi.',
      statutValidation: 'SOUMIS_INSPECTION',
      dateSoumission: '2026-04-05',
      auteurLogin: 'M. Ousmane Adamou (Inspecteur Adjoint)'
    }
  ];

  public static subscribe(listener: () => void): () => void {
    this.LISTENERS.push(listener);
    return () => {
      const idx = this.LISTENERS.indexOf(listener);
      if (idx !== -1) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notify(): void {
    this.LISTENERS.forEach(cb => {
      try { cb(); } catch (e) { console.error(e); }
    });
  }

  // --- GETTERS ---
  public static getCurricula(): CurriculumNational[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_CURRICULA);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_CURRICULA, JSON.stringify(this.DEFAULT_CURRICULA));
      return this.DEFAULT_CURRICULA;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_CURRICULA;
    }
  }

  public static getTempsApprentissage(): SuiviTempsApprentissageRegion[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_TEMPS_APPRENTISSAGE);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_TEMPS_APPRENTISSAGE, JSON.stringify(this.DEFAULT_TEMPS_APPRENTISSAGE));
      return this.DEFAULT_TEMPS_APPRENTISSAGE;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_TEMPS_APPRENTISSAGE;
    }
  }

  public static getRapportsPerformance(): RapportPerformanceCycle[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_PERFORMANCES);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_PERFORMANCES, JSON.stringify(this.DEFAULT_RAPPORTS_PERFORMANCE));
      return this.DEFAULT_RAPPORTS_PERFORMANCE;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_RAPPORTS_PERFORMANCE;
    }
  }

  // --- ACTIONS CURRICULA ---
  public static ajouterCurriculum(
    curr: Omit<CurriculumNational, 'id' | 'codeCurriculum'>,
    operateurNom: string
  ): CurriculumNational {
    const list = this.getCurricula();
    const newCurr: CurriculumNational = {
      ...curr,
      id: `CURR-${curr.cycle.substring(0, 3)}-${String(list.length + 1).padStart(2, '0')}`,
      codeCurriculum: `CURR-${curr.discipline.substring(0, 4).toUpperCase()}-${curr.cycle}`
    };

    list.unshift(newCurr);
    localStorage.setItem(this.STORAGE_KEY_CURRICULA, JSON.stringify(list));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DES_CURRICULUM_HOMOLOGUE_AJOUTE',
      entite: 'CURRICULUM_NATIONAL',
      entiteId: newCurr.id,
      baseLegaleConcernee: 'Décret N° 2021-349/PRN/MEN & Homologation INDRAP',
      signatureElectronique: `SHA256-${Date.now()}-CURR-${newCurr.id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { discipline: newCurr.discipline, cycle: newCurr.cycle, manuel: newCurr.manuelOfficielHomologue }
    });

    this.notify();
    return newCurr;
  }

  // --- ACTIONS TEMPS D'APPRENTISSAGE ---
  public static ajusterTempsApprentissage(
    id: string,
    heuresPerdues: number,
    motif: string,
    coursRattrapage: number,
    operateurNom: string
  ): void {
    const list = this.getTempsApprentissage().map(t => {
      if (t.id === id) {
        const effectives = Math.max(0, 900 - heuresPerdues + coursRattrapage);
        const taux = Number(((effectives / 900) * 100).toFixed(1));
        const statut: SuiviTempsApprentissageRegion['statutConformite'] =
          taux >= 95 ? 'CONFORME_NORME_900H' : taux >= 88 ? 'VULNERABLE' : 'DEFICIT_CRITIQUE';

        return {
          ...t,
          heuresPerdues,
          heuresEffectivesRealisees: effectives,
          tauxRealisation: taux,
          planRattrapageActif: coursRattrapage > 0,
          coursRattrapagePlanifies: coursRattrapage,
          motifsPrincipauxPerte: motif,
          statutConformite: statut,
          derniereInspectionDate: new Date().toISOString().substring(0, 10)
        };
      }
      return t;
    });

    localStorage.setItem(this.STORAGE_KEY_TEMPS_APPRENTISSAGE, JSON.stringify(list));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DES_CALENDRIER_TEMPS_APPRENTISSAGE_AJUSTE',
      entite: 'SUIVI_TEMPS_APPRENTISSAGE',
      entiteId: id,
      baseLegaleConcernee: 'Norme Réglementaire Nationale des 900 Heures Annuelles',
      signatureElectronique: `SHA256-${Date.now()}-TEMPS-${id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { heuresPerdues, motif, coursRattrapage }
    });

    this.notify();
  }

  // --- ACTIONS FORMULAIRE DE SAISIE DE PERFORMANCE ---
  public static soumettreRapportPerformance(
    rapport: Omit<RapportPerformanceCycle, 'id' | 'codeFiche' | 'statutValidation' | 'signatureElectronique' | 'dateSoumission'>,
    operateurNom: string
  ): RapportPerformanceCycle {
    const list = this.getRapportsPerformance();
    const id = `PERF-2026-${String(list.length + 1).padStart(3, '0')}`;
    const codeFiche = `PERF-${rapport.cycle.substring(0, 3)}-${rapport.region.substring(0, 3).toUpperCase()}-26`;
    const signature = `SHA256-DES-${Date.now()}-${codeFiche}`;

    const newRapport: RapportPerformanceCycle = {
      ...rapport,
      id,
      codeFiche,
      statutValidation: 'VALIDE_DIRECTION_DES',
      signatureElectronique: signature,
      dateSoumission: new Date().toISOString().substring(0, 10)
    };

    list.unshift(newRapport);
    localStorage.setItem(this.STORAGE_KEY_PERFORMANCES, JSON.stringify(list));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DES_RAPPORT_PERFORMANCE_CYCLE_SOUMIS',
      entite: 'RAPPORT_PERFORMANCE_CYCLE',
      entiteId: id,
      baseLegaleConcernee: 'Décret N° 2021-349/PRN/MEN Art. 14-15 & Cadre Évaluation DES',
      signatureElectronique: signature,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: {
        cycle: newRapport.cycle,
        region: newRapport.region,
        etablissement: newRapport.etablissementOuCirconscription,
        tauxReussite: newRapport.tauxReussiteGlobal
      }
    });

    // Synchronisation automatique vers le registre central
    CentralDataRegistryService.mettreAJourIndicateur(
      'DESP',
      'DESP-TAUX-REUSSITE-BEPC',
      newRapport.tauxReussiteGlobal,
      operateurNom,
      `Calcul consolidé DES - Fiche ${codeFiche} : ${newRapport.tauxReussiteGlobal}% de réussite`
    );

    this.notify();
    return newRapport;
  }

  // --- STATISTIQUES CONSOLIDÉES ---
  public static getStatistiquesSynthese() {
    const curr = this.getCurricula();
    const temps = this.getTempsApprentissage();
    const perfs = this.getRapportsPerformance();

    const moyenneNationaleTauxReussite = perfs.length > 0
      ? Number((perfs.reduce((acc, p) => acc + p.tauxReussiteGlobal, 0) / perfs.length).toFixed(1))
      : 71.4;

    const moyenneNationaleHeuresEffectives = temps.length > 0
      ? Math.round(temps.reduce((acc, t) => acc + t.heuresEffectivesRealisees, 0) / temps.length)
      : 840;

    const regionsConformes900h = temps.filter(t => t.statutConformite === 'CONFORME_NORME_900H').length;
    const regionsCritiques = temps.filter(t => t.statutConformite === 'DEFICIT_CRITIQUE').length;

    return {
      totalCurriculaHomologues: curr.length,
      curriculaAPCDeployes: curr.filter(c => c.statutReformeAPC === 'DEPLOYE_INTEGRAL').length,
      moyenneNationaleHeuresEffectives,
      pourcentageObjectif900h: Number(((moyenneNationaleHeuresEffectives / 900) * 100).toFixed(1)),
      regionsConformes900h,
      regionsCritiques,
      totalRapportsPerformance: perfs.length,
      moyenneNationaleTauxReussite,
      totalElevesEvalues: perfs.reduce((acc, p) => acc + p.effectifTotalEvalues, 0),
      totalFillesEvaluees: perfs.reduce((acc, p) => acc + p.effectifFillesEvaluees, 0)
    };
  }
}
