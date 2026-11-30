/**
 * SIGEA-MEN Niger - Service Métier 'Direction des Études et de la Programmation (DEP)'
 * Conforme au Décret N° 2021-349/PRN/MEN (Art. 8) et aux normes internationales de la planification éducative (UNESCO-ISU, ODD 4, PSEF).
 * 
 * Sous-modules :
 * 1. Statistiques Annuelles & Recensement National (Ratios, scolarisation par région, genre, flux)
 * 2. Programmation des Projets Éducatifs (PSEF, ODD 4, revues sectorielles, projets PTF)
 * 3. Gestion des Indicateurs de Performance (KPI sectoriels, cibles ODD 4, taux d'achèvement)
 * 4. Formulaires de Saisie Dédiés pour Chaque Direction Sectorielle (DEP, DAF, DGEPP, DRH, DFIC, DGAENF, DPS/CS, Urgence, DESP)
 */

import { AuditLogger } from './auditLogger';
import { CentralDataRegistryService, DirectionCode } from './centralDataRegistryService';

export interface StatistiqueAnnuelleNiveau {
  id: string;
  anneeScolaire: string;
  niveauEnseignement: 'PRE_SCOLAIRE' | 'PRIMAIRE' | 'SECONDAIRE_1' | 'SECONDAIRE_2' | 'NON_FORMEL';
  effectifTotal: number;
  effectifFilles: number;
  pourcentageFilles: number;
  nombreEtablissements: number;
  nombreSallesClasses: number;
  tauxBrutScolarisation: number;
  tauxNetScolarisation: number;
  tauxAchevement: number;
  tauxTransitionNiveauSuperieur: number;
  ratioElevesParMaitre: number;
  ratioElevesParSalle: number;
  statutValidation: 'PROVISOIRE_ENQUETE' | 'CONSOLIDE_DEP' | 'HOMOLOGUE_OFFICIEL';
}

export interface ProjetEducatifDEP {
  id: string;
  codeProjet: string;
  intituleProjet: string;
  directionPilote: DirectionCode;
  partenairesFinanciers: string[];
  budgetGlobalFCFA: number;
  decaissementsCumulesFCFA: number;
  tauxDecaissement: number;
  dateDemarrage: string;
  dateCloturePrevue: string;
  statutAvancement: 'PLANIFIE' | 'EN_EXECUTION' | 'EN_REVUE_A_MI_PARCOURS' | 'CLOTURE';
  objectifStrategiquePSEF: string;
  beneficiairesCibles: string;
  indicateursAssocies: string[];
  pourcentageRealisationPhysique: number;
  responsableProjetNom: string;
  derniereRevueDate: string;
}

export interface IndicateurPerformanceDEP {
  id: string;
  codeIndicateur: string;
  directionRattachement: DirectionCode;
  nomIndicateur: string;
  definitionMethodologique: string;
  periodiciteCalcul: 'ANNUELLE' | 'SEMESTRIELLE' | 'TRIMESTRIELLE' | 'MENSUELLE';
  valeurReference2022: number;
  valeurRealisee2024: number;
  valeurCible2026: number;
  valeurActuelle: number;
  uniteMesure: '%' | 'Ratio' | 'Effectif' | 'Nombre' | 'FCFA';
  cibleAtteintePourcentage: number;
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  criticiteAlerte: 'NORMALE' | 'VIGILANCE' | 'CRITIQUE';
  observationsAnalyse: string;
}

export interface FicheSaisieSectorielleDEP {
  directionCode: DirectionCode;
  directionNom: string;
  directeurNom: string;
  dateDerniereSaisie: string;
  saisiPar: string;
  nombreChampsRenseignes: number;
  nombreChampsTotal: number;
  statutTransmission: 'BROUILLON' | 'TRANSMIS_DEP' | 'VALIDE_DEP';
  donneesSectorielles: Record<string, string | number>;
  commentairesDirection: string;
}

export class DEPDataService {
  private static readonly STORAGE_KEY_STATS = 'sigea_dep_statistiques_annuelles_v1';
  private static readonly STORAGE_KEY_PROJETS = 'sigea_dep_projets_educatifs_v1';
  private static readonly STORAGE_KEY_KPIS = 'sigea_dep_indicateurs_performance_v1';
  private static readonly STORAGE_KEY_SAISIES_SECT = 'sigea_dep_saisies_sectorielles_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // Initialisation Master Data Statistiques Annuelles
  public static getStatistiquesAnnuelles(): StatistiqueAnnuelleNiveau[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_STATS);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }

    const defaultStats: StatistiqueAnnuelleNiveau[] = [
      {
        id: 'STAT-2025-PRE',
        anneeScolaire: '2025-2026',
        niveauEnseignement: 'PRE_SCOLAIRE',
        effectifTotal: 184500,
        effectifFilles: 95940,
        pourcentageFilles: 52.0,
        nombreEtablissements: 1940,
        nombreSallesClasses: 4850,
        tauxBrutScolarisation: 12.4,
        tauxNetScolarisation: 9.8,
        tauxAchevement: 88.5,
        tauxTransitionNiveauSuperieur: 94.2,
        ratioElevesParMaitre: 32,
        ratioElevesParSalle: 38,
        statutValidation: 'HOMOLOGUE_OFFICIEL'
      },
      {
        id: 'STAT-2025-PRIM',
        anneeScolaire: '2025-2026',
        niveauEnseignement: 'PRIMAIRE',
        effectifTotal: 3412500,
        effectifFilles: 1535625,
        pourcentageFilles: 45.0,
        nombreEtablissements: 21850,
        nombreSallesClasses: 68400,
        tauxBrutScolarisation: 76.8,
        tauxNetScolarisation: 62.4,
        tauxAchevement: 58.2,
        tauxTransitionNiveauSuperieur: 64.5,
        ratioElevesParMaitre: 39,
        ratioElevesParSalle: 49,
        statutValidation: 'HOMOLOGUE_OFFICIEL'
      },
      {
        id: 'STAT-2025-SEC1',
        anneeScolaire: '2025-2026',
        niveauEnseignement: 'SECONDAIRE_1',
        effectifTotal: 785400,
        effectifFilles: 337722,
        pourcentageFilles: 43.0,
        nombreEtablissements: 2420,
        nombreSallesClasses: 14200,
        tauxBrutScolarisation: 38.6,
        tauxNetScolarisation: 28.1,
        tauxAchevement: 34.0,
        tauxTransitionNiveauSuperieur: 52.1,
        ratioElevesParMaitre: 28,
        ratioElevesParSalle: 55,
        statutValidation: 'CONSOLIDE_DEP'
      },
      {
        id: 'STAT-2025-SEC2',
        anneeScolaire: '2025-2026',
        niveauEnseignement: 'SECONDAIRE_2',
        effectifTotal: 294200,
        effectifFilles: 117680,
        pourcentageFilles: 40.0,
        nombreEtablissements: 680,
        nombreSallesClasses: 5100,
        tauxBrutScolarisation: 16.5,
        tauxNetScolarisation: 11.2,
        tauxAchevement: 24.8,
        tauxTransitionNiveauSuperieur: 78.4,
        ratioElevesParMaitre: 22,
        ratioElevesParSalle: 57,
        statutValidation: 'CONSOLIDE_DEP'
      },
      {
        id: 'STAT-2025-NONFORM',
        anneeScolaire: '2025-2026',
        niveauEnseignement: 'NON_FORMEL',
        effectifTotal: 142000,
        effectifFilles: 89460,
        pourcentageFilles: 63.0,
        nombreEtablissements: 2850,
        nombreSallesClasses: 3100,
        tauxBrutScolarisation: 8.5,
        tauxNetScolarisation: 6.2,
        tauxAchevement: 72.0,
        tauxTransitionNiveauSuperieur: 31.0,
        ratioElevesParMaitre: 25,
        ratioElevesParSalle: 45,
        statutValidation: 'HOMOLOGUE_OFFICIEL'
      }
    ];

    try {
      localStorage.setItem(this.STORAGE_KEY_STATS, JSON.stringify(defaultStats));
    } catch {
      // ignore
    }
    return defaultStats;
  }

  // Initialisation Master Data Projets Éducatifs
  public static getProjetsEducatifs(): ProjetEducatifDEP[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_PROJETS);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }

    const defaultProjets: ProjetEducatifDEP[] = [
      {
        id: 'PRJ-PSEF-01',
        codeProjet: 'PSEF-AXE1-ACCES',
        intituleProjet: 'Programme Sectoriel de Développement de l\'Éducation de Base (Accès & Équité)',
        directionPilote: 'DGEPP',
        partenairesFinanciers: ['Banque Mondiale (IDA)', 'Partenariat Mondial pour l\'Éducation (GPE)', 'État du Niger'],
        budgetGlobalFCFA: 65400000000,
        decaissementsCumulesFCFA: 48200000000,
        tauxDecaissement: 73.7,
        dateDemarrage: '2023-01-01',
        dateCloturePrevue: '2027-12-31',
        statutAvancement: 'EN_EXECUTION',
        objectifStrategiquePSEF: 'Augmenter le TBS primaire à 82% et construire 3 500 salles de classe durables en matériaux définitifs.',
        beneficiairesCibles: '1 200 000 élèves ruraux et 12 000 instituteurs',
        indicateursAssocies: ['DEP-TBS-PRIMAIRE', 'DEP-PARITE-GENRE', 'DEP-RATIO-ELEVE-SALLE'],
        pourcentageRealisationPhysique: 76,
        responsableProjetNom: 'M. Idrissa Hassane (Coordonnateur National)',
        derniereRevueDate: '2026-02-15'
      },
      {
        id: 'PRJ-ODD4-QUALITE',
        codeProjet: 'QUAL-ENI-2026',
        intituleProjet: 'Projet d\'Appui à la Formation Initiale et Continue des Maîtres (ENI & CAPED)',
        directionPilote: 'DFIC',
        partenairesFinanciers: ['AFD (France)', 'Union Européenne', 'UNICEF'],
        budgetGlobalFCFA: 24800000000,
        decaissementsCumulesFCFA: 19600000000,
        tauxDecaissement: 79.0,
        dateDemarrage: '2023-06-01',
        dateCloturePrevue: '2026-11-30',
        statutAvancement: 'EN_REVUE_A_MI_PARCOURS',
        objectifStrategiquePSEF: 'Former 4 500 nouveaux instituteurs titulaires et recycler 22 000 enseignants contractuels.',
        beneficiairesCibles: '8 Écoles Normales d\'Instituteurs (ENI) et 145 secteurs CAPED',
        indicateursAssocies: ['DFIC-RECYCLES-ANNUEL', 'DRH-TITULAIRES-RATIO'],
        pourcentageRealisationPhysique: 82,
        responsableProjetNom: 'Dr. Souleymane Zakari (Directeur DFIC)',
        derniereRevueDate: '2026-03-01'
      },
      {
        id: 'PRJ-FILLES-BURKINA',
        codeProjet: 'PURSIC-FILLES-NIG',
        intituleProjet: 'Projet National de Promotion de la Scolarisation des Filles & Cantines d\'Excellence',
        directionPilote: 'DPS_CS',
        partenairesFinanciers: ['UNICEF', 'PAM', 'Gouvernement du Canada'],
        budgetGlobalFCFA: 18200000000,
        decaissementsCumulesFCFA: 13900000000,
        tauxDecaissement: 76.4,
        dateDemarrage: '2024-01-15',
        dateCloturePrevue: '2027-06-30',
        statutAvancement: 'EN_EXECUTION',
        objectifStrategiquePSEF: 'Parvenir à l\'indice de parité 0.95 au primaire et octroyer 28 000 bourses de maintien aux collégiennes.',
        beneficiairesCibles: '28 500 filles boursières et 850 cantines scolaires des zones vulnérables',
        indicateursAssocies: ['DPS-BOURSES-FILLES', 'DPS-INDICE-PARITE', 'DEP-ACHEVEMENT-PRIMAIRE'],
        pourcentageRealisationPhysique: 80,
        responsableProjetNom: 'Mme Hadiza Moussa (Coordonnatrice DPS/CS)',
        derniereRevueDate: '2026-03-10'
      },
      {
        id: 'PRJ-ESU-URGENCE',
        codeProjet: 'ESU-RESILIENCE-SAHEL',
        intituleProjet: 'Dispositif d\'Urgence pour la Continuité Éducative en Zone de Conflit (Diffa, Tillabéri, Tahoua)',
        directionPilote: 'CELLULE_URGENCE',
        partenairesFinanciers: ['Education Cannot Wait (ECW)', 'UNHCR', 'UNICEF'],
        budgetGlobalFCFA: 14500000000,
        decaissementsCumulesFCFA: 11800000000,
        tauxDecaissement: 81.4,
        dateDemarrage: '2023-10-01',
        dateCloturePrevue: '2026-12-31',
        statutAvancement: 'EN_EXECUTION',
        objectifStrategiquePSEF: 'Assurer la scolarisation d\'urgence de 125 000 enfants déplacés et réhabiliter 320 ETA.',
        beneficiairesCibles: 'Élèves déplacés internes (PDI), enfants réfugiés et écoles hôtes',
        indicateursAssocies: ['CELLULE-URGENCE-PDI', 'CELLULE-URGENCE-ETA', 'CELLULE-URGENCE-ECOLES-FERMEES'],
        pourcentageRealisationPhysique: 85,
        responsableProjetNom: 'M. Moustapha Dan Koma (Chef Cellule Urgence)',
        derniereRevueDate: '2026-02-28'
      },
      {
        id: 'PRJ-NUMERIQUE-KOLIBRI',
        codeProjet: 'DIGIT-SIGEA-2026',
        intituleProjet: 'Déploiement National du SIGEA, des Serveurs Kolibri et de la Carte Biométrique MEN',
        directionPilote: 'DEP',
        partenairesFinanciers: ['Union Européenne', 'Banque Mondiale', 'Budget National'],
        budgetGlobalFCFA: 8900000000,
        decaissementsCumulesFCFA: 7400000000,
        tauxDecaissement: 83.1,
        dateDemarrage: '2024-03-01',
        dateCloturePrevue: '2026-12-31',
        statutAvancement: 'EN_EXECUTION',
        objectifStrategiquePSEF: 'Digitaliser à 100% les remontées statistiques des 256 communes et équiper 1 200 collèges en tablettes.',
        beneficiairesCibles: '21 850 écoles, 8 DRENs, 44 DDENs, 115 ICEPs et 100 000 personnels MEN',
        indicateursAssocies: ['DEP-RECOUVREMENT-STATS', 'DRH-ENROLEMENT-BIOMETRIQUE'],
        pourcentageRealisationPhysique: 91,
        responsableProjetNom: 'M. Amadou Oumarou (Directeur DEP)',
        derniereRevueDate: '2026-03-25'
      }
    ];

    try {
      localStorage.setItem(this.STORAGE_KEY_PROJETS, JSON.stringify(defaultProjets));
    } catch {
      // ignore
    }
    return defaultProjets;
  }

  // Initialisation Master Data Indicateurs de Performance (KPIs)
  public static getIndicateursPerformance(): IndicateurPerformanceDEP[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_KPIS);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }

    const defaultKPIs: IndicateurPerformanceDEP[] = [
      {
        id: 'KPI-DEP-001',
        codeIndicateur: 'DEP-TBS-PRIMAIRE',
        directionRattachement: 'DEP',
        nomIndicateur: 'Taux Brut de Scolarisation au Primaire (TBS)',
        definitionMethodologique: 'Effectif total scolarisé au primaire divisé par la population officielle âgée de 7 à 12 ans selon projections INS.',
        periodiciteCalcul: 'ANNUELLE',
        valeurReference2022: 73.5,
        valeurRealisee2024: 75.1,
        valeurCible2026: 80.0,
        valeurActuelle: 76.8,
        uniteMesure: '%',
        cibleAtteintePourcentage: 96.0,
        tendance: 'HAUSSE',
        criticiteAlerte: 'NORMALE',
        observationsAnalyse: 'Progression continue portée par la gratuité des fournitures et l\'ouverture de 450 nouvelles classes.'
      },
      {
        id: 'KPI-DEP-002',
        codeIndicateur: 'DEP-PARITE-GENRE',
        directionRattachement: 'DPS_CS',
        nomIndicateur: 'Indice de Parité entre les Sexes (IPS - Primaire)',
        definitionMethodologique: 'Rapport entre le TBS des filles et le TBS des garçons. L\'égalité parfaite correspond à 1.00.',
        periodiciteCalcul: 'ANNUELLE',
        valeurReference2022: 0.84,
        valeurRealisee2024: 0.88,
        valeurCible2026: 0.95,
        valeurActuelle: 0.91,
        uniteMesure: 'Ratio',
        cibleAtteintePourcentage: 95.8,
        tendance: 'HAUSSE',
        criticiteAlerte: 'NORMALE',
        observationsAnalyse: 'Amélioration nette à Tahoua et Zinder suite à la distribution des bourses de scolarisation féminines.'
      },
      {
        id: 'KPI-DEP-003',
        codeIndicateur: 'DEP-ACHEVEMENT-PRIMAIRE',
        directionRattachement: 'DGEPP',
        nomIndicateur: 'Taux d\'Achèvement du Cycle Primaire (TAP)',
        definitionMethodologique: 'Nombre de nouveaux inscrits en classe de CM2 divisé par la population totale ayant l\'âge officiel de 12 ans.',
        periodiciteCalcul: 'ANNUELLE',
        valeurReference2022: 52.4,
        valeurRealisee2024: 55.6,
        valeurCible2026: 65.0,
        valeurActuelle: 58.2,
        uniteMesure: '%',
        cibleAtteintePourcentage: 89.5,
        tendance: 'HAUSSE',
        criticiteAlerte: 'VIGILANCE',
        observationsAnalyse: 'Des déperditions persistent entre le CE2 et le CM1, particulièrement en zone pastorale.'
      },
      {
        id: 'KPI-DEP-004',
        codeIndicateur: 'DEP-RATIO-ELEVE-MAITRE',
        directionRattachement: 'DRH',
        nomIndicateur: 'Ratio Élèves par Enseignant au Primaire',
        definitionMethodologique: 'Effectif total d\'élèves inscrits divisé par le nombre total d\'enseignants effectivement présents en classe.',
        periodiciteCalcul: 'TRIMESTRIELLE',
        valeurReference2022: 43.0,
        valeurRealisee2024: 41.0,
        valeurCible2026: 35.0,
        valeurActuelle: 39.0,
        uniteMesure: 'Ratio',
        cibleAtteintePourcentage: 89.7,
        tendance: 'BAISSE',
        criticiteAlerte: 'NORMALE',
        observationsAnalyse: 'Objectif de baisse atteint grâce au redéploiement des maîtres et au recrutement de 3 200 contractuels.'
      },
      {
        id: 'KPI-DEP-005',
        codeIndicateur: 'DEP-DISP-MANUELS',
        directionRattachement: 'DAF',
        nomIndicateur: 'Ratio Manuels de Lecture & Calcul par Élève',
        definitionMethodologique: 'Nombre de manuels scolaires homologués disponibles divisé par l\'effectif total des élèves du CI au CM2.',
        periodiciteCalcul: 'SEMESTRIELLE',
        valeurReference2022: 0.65,
        valeurRealisee2024: 0.82,
        valeurCible2026: 1.00,
        valeurActuelle: 0.88,
        uniteMesure: 'Ratio',
        cibleAtteintePourcentage: 88.0,
        tendance: 'HAUSSE',
        criticiteAlerte: 'NORMALE',
        observationsAnalyse: 'Distribution de 1.2M nouveaux manuels didactiques INDAP finalisée en février 2026.'
      },
      {
        id: 'KPI-DEP-006',
        codeIndicateur: 'DEP-RECOUVREMENT-STATS',
        directionRattachement: 'DEP',
        nomIndicateur: 'Taux de Rentrée des Fiches Statistiques Communales',
        definitionMethodologique: 'Nombre de fiches d\'enquête scolaires validées reçues divisé par le total des 21 850 établissements déclarés.',
        periodiciteCalcul: 'MENSUELLE',
        valeurReference2022: 88.0,
        valeurRealisee2024: 93.5,
        valeurCible2026: 100.0,
        valeurActuelle: 98.4,
        uniteMesure: '%',
        cibleAtteintePourcentage: 98.4,
        tendance: 'HAUSSE',
        criticiteAlerte: 'NORMALE',
        observationsAnalyse: 'Transmission synchronisée en direct via l\'application SIGEA hors-ligne et tablettes inspecteurs.'
      }
    ];

    try {
      localStorage.setItem(this.STORAGE_KEY_KPIS, JSON.stringify(defaultKPIs));
    } catch {
      // ignore
    }
    return defaultKPIs;
  }

  // Initialisation Formulaires de Saisie Dédiés pour Chaque Direction Sectorielle
  public static getFichesSaisiesSectorielles(): Record<DirectionCode, FicheSaisieSectorielleDEP> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_SAISIES_SECT);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }

    const defaultFiches: Record<DirectionCode, FicheSaisieSectorielleDEP> = {
      DEP: {
        directionCode: 'DEP',
        directionNom: 'Direction des Études et de la Programmation',
        directeurNom: 'M. Amadou Oumarou',
        dateDerniereSaisie: '2026-03-24',
        saisiPar: 'Salifou Hamidou (Chef Div. Stats)',
        nombreChampsRenseignes: 8,
        nombreChampsTotal: 8,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          tauxBrutScolarisation: 76.8,
          tauxNetScolarisation: 62.4,
          indicePariteGenre: 0.91,
          tauxAchevementPrimaire: 58.2,
          tauxTransitionCollege: 64.5,
          tauxRapatriementStats: 98.4,
          nombreEtablissementsCartographies: 21850,
          ecolesNormesImplantation: 92.1
        },
        commentairesDirection: 'Données statistiques consolidées conformément aux résultats de l\'enquête nationale de rentrée 2025-2026.'
      },
      DAF: {
        directionCode: 'DAF',
        directionNom: 'Direction des Affaires Financières',
        directeurNom: 'M. Abdoulaye Mamane',
        dateDerniereSaisie: '2026-03-22',
        saisiPar: 'Boureima Daouda (Chef Div. Budget)',
        nombreChampsRenseignes: 7,
        nombreChampsTotal: 7,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          budgetAlloueTotalFCFA: 315400000000,
          tauxExecutionBudget: 68.4,
          tauxEngagementTitre2: 74.2,
          tauxEngagementTitre3: 65.8,
          tauxEngagementTitre5: 59.3,
          montantCreditsDeleguesFCFA: 42800000000,
          tauxJustificationReddition: 76.2
        },
        commentairesDirection: 'Exécution budgétaire conforme à la programmation LOLF T3. Les pièces justificatives des DRENs sont apurées à 76.2%.'
      },
      DGEPP: {
        directionCode: 'DGEPP',
        directionNom: 'Direction Générale des Enseignements Préscolaire et Primaire',
        directeurNom: 'Mme Ramatou Seydou',
        dateDerniereSaisie: '2026-03-20',
        saisiPar: 'Souley Harouna (Inspecteur Primaire)',
        nombreChampsRenseignes: 6,
        nombreChampsTotal: 6,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          effectifPrescolaire: 184500,
          effectifPrimaire: 3412500,
          tauxReussiteCEP: 68.7,
          nombreEcolesCasesToutPetits: 1940,
          ratioManuelsLecture: 0.88,
          tauxCouvertureCantines: 58.4
        },
        commentairesDirection: 'Stabilisation des effectifs et renforcement des apprentissages fondamentaux en lecture/écriture.'
      },
      DRH: {
        directionCode: 'DRH',
        directionNom: 'Direction des Ressources Humaines',
        directeurNom: 'M. Abdoulaye Maïga',
        dateDerniereSaisie: '2026-03-21',
        saisiPar: 'Idrissa Adamou (Expert GPEC)',
        nombreChampsRenseignes: 7,
        nombreChampsTotal: 7,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          effectifTotalEnseignants: 87450,
          pourcentageEnseignantsTitulaires: 42.8,
          pourcentageContractuels: 57.2,
          mutationsInstruites: 1420,
          actesAdministratifsSignes: 3850,
          departsRetraitePrevus: 1840,
          tauxPresenceControlee: 96.8
        },
        commentairesDirection: 'La cartographie biométrique permet un assainissement rigoureux du fichier de la solde et la suppression des doublons.'
      },
      DFIC: {
        directionCode: 'DFIC',
        directionNom: 'Direction de la Formation Initiale et Continue',
        directeurNom: 'Dr. Souleymane Zakari',
        dateDerniereSaisie: '2026-03-18',
        saisiPar: 'Moustapha Balla (Chef Div. ENI)',
        nombreChampsRenseignes: 5,
        nombreChampsTotal: 5,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          elevesMaitresEniPromo: 4620,
          enseignantsRecyclesAnnuel: 24800,
          modulesPedagogiquesDidactiques: 48,
          tauxCertificationDiplomation: 91.5,
          sessionsCapedOrganisees: 480
        },
        commentairesDirection: 'Formation continue intensifiée sur les nouvelles approches bilingues et la remédiation cognitive.'
      },
      DGAENF: {
        directionCode: 'DGAENF',
        directionNom: 'Direction Générale de l\'Alphabétisation et de l\'Éducation Non Formelle',
        directeurNom: 'M. Boureima Daouda',
        dateDerniereSaisie: '2026-03-15',
        saisiPar: 'Ali Mamane (Chef Div. Alphabétisation)',
        nombreChampsRenseignes: 5,
        nombreChampsTotal: 5,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          apprenantsInscritsCentres: 142000,
          centresAlphabetisationActifs: 2850,
          tauxAlphabetisationFemmes: 64.2,
          passerellesVersFormelReussies: 12400,
          animateursFormes: 3100
        },
        commentairesDirection: 'Impact marqué des centres d\'éducation passerelle pour les adolescents déscolarisés en milieu rural.'
      },
      DPS_CS: {
        directionCode: 'DPS_CS',
        directionNom: 'Direction de la Promotion de la Scolarisation / Filles & Carte Scolaire',
        directeurNom: 'Mme Hadiza Moussa',
        dateDerniereSaisie: '2026-03-23',
        saisiPar: 'Amina Moussa (Planificatrice)',
        nombreChampsRenseignes: 6,
        nombreChampsTotal: 6,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          boursesFillesDistribuees: 28500,
          tauxMaintienCollegeFilles: 78.4,
          zonesSousScolariseesCiblees: 45,
          etablissementsNormalisesCarte: 1840,
          trousseauxKitsGenreDistribues: 45000,
          tauxGrossessesPrecocesBaisse: -34.0
        },
        commentairesDirection: 'Les mesures incitatives ont permis un maintien record des filles en classes de 4ème et 3ème.'
      },
      CELLULE_URGENCE: {
        directionCode: 'CELLULE_URGENCE',
        directionNom: 'Cellule Nationale de Gestion des Crises et Urgences Éducatives (ESU)',
        directeurNom: 'M. Moustapha Dan Koma',
        dateDerniereSaisie: '2026-03-25',
        saisiPar: 'Amadou Seydou (Point Focal Crise)',
        nombreChampsRenseignes: 6,
        nombreChampsTotal: 6,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          ecolesFermeesSecurite: 820,
          elevesPdiReintegres: 128450,
          espacesTemporairesApprentissage: 412,
          enseignantsFormesSecourisme: 4850,
          rationsAlimentairesUrgence: 65000,
          kitsSoutienPsychosocial: 38000
        },
        commentairesDirection: 'Réouverture progressive de 122 écoles dans la région de Tillabéri grâce au dispositif sécurisé.'
      },
      DESP: {
        directionCode: 'DESP',
        directionNom: 'Direction des Enseignements Secondaires et Professionnels',
        directeurNom: 'Dr. Idrissa Adamou',
        dateDerniereSaisie: '2026-03-21',
        saisiPar: 'Mahamadou Saley (Inspecteur Secondaire)',
        nombreChampsRenseignes: 6,
        nombreChampsTotal: 6,
        statutTransmission: 'VALIDE_DEP',
        donneesSectorielles: {
          effectifTotalCollegeLycée: 1079600,
          tauxReussiteBEPC: 48.5,
          tauxReussiteBaccalaureat: 38.2,
          nombreLaboratoiresScientifiques: 340,
          ratioElevesParSalleSecondaire: 56,
          orientationFiliereScientifique: 28.5
        },
        commentairesDirection: 'Dotation prioritaire en matériel d\'expérimentation scientifique pour les lycées régionaux.'
      }
    };

    try {
      localStorage.setItem(this.STORAGE_KEY_SAISIES_SECT, JSON.stringify(defaultFiches));
    } catch {
      // ignore
    }
    return defaultFiches;
  }

  // Mettre à jour une fiche de saisie sectorielle
  public static sauvegarderSaisieSectorielle(
    directionCode: DirectionCode,
    champsModifies: Record<string, string | number>,
    commentaires: string,
    operateurNom: string
  ): void {
    const fiches = this.getFichesSaisiesSectorielles();
    const current = fiches[directionCode];

    if (!current) return;

    current.donneesSectorielles = {
      ...current.donneesSectorielles,
      ...champsModifies
    };
    current.dateDerniereSaisie = new Date().toISOString().slice(0, 10);
    current.saisiPar = operateurNom;
    current.commentairesDirection = commentaires;
    current.statutTransmission = 'VALIDE_DEP';

    fiches[directionCode] = current;
    localStorage.setItem(this.STORAGE_KEY_SAISIES_SECT, JSON.stringify(fiches));

    // Répercussion automatique sur le registre central
    CentralDataRegistryService.mettreAJourObservationDirection(
      directionCode,
      `[Mise à jour Fiche Saisie DEP par ${operateurNom}] : ${commentaires}`
    );

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DEP_SAISIE_SECTORIELLE_UPDATE',
      entite: 'DEP_FICHE_SECTORIELLE',
      entiteId: `DEP-${directionCode}`,
      baseLegaleConcernee: 'Décret N° 2021-349/PRN/MEN Art. 8',
      donneesApres: JSON.stringify({ directionCode, champsModifies }),
      statut: 'SUCCES'
    });

    this.notify();
  }

  // Mettre à jour un projet éducatif
  public static mettreAJourProjet(
    projetId: string,
    avancementPhysique: number,
    statut: ProjetEducatifDEP['statutAvancement'],
    decaissements: number,
    operateurNom: string
  ): void {
    const projets = this.getProjetsEducatifs();
    const prj = projets.find(p => p.id === projetId);
    if (!prj) return;

    prj.pourcentageRealisationPhysique = avancementPhysique;
    prj.statutAvancement = statut;
    prj.decaissementsCumulesFCFA = decaissements;
    prj.tauxDecaissement = Number(((decaissements / prj.budgetGlobalFCFA) * 100).toFixed(1));
    prj.derniereRevueDate = new Date().toISOString().slice(0, 10);

    localStorage.setItem(this.STORAGE_KEY_PROJETS, JSON.stringify(projets));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DEP_PROJET_UPDATE',
      entite: 'DEP_PROJET_EDUCATIF',
      entiteId: projetId,
      baseLegaleConcernee: 'PSEF / ODD 4',
      donneesApres: JSON.stringify({ projetId, avancementPhysique, statut }),
      statut: 'SUCCES'
    });

    this.notify();
  }

  // Mettre à jour un indicateur de performance KPI
  public static mettreAJourIndicateur(
    indicateurId: string,
    nouvelleValeur: number,
    operateurNom: string,
    analyse: string
  ): void {
    const kpis = this.getIndicateursPerformance();
    const kpi = kpis.find(k => k.id === indicateurId);
    if (!kpi) return;

    kpi.valeurActuelle = nouvelleValeur;
    kpi.cibleAtteintePourcentage = Number(((nouvelleValeur / kpi.valeurCible2026) * 100).toFixed(1));
    kpi.observationsAnalyse = analyse;

    localStorage.setItem(this.STORAGE_KEY_KPIS, JSON.stringify(kpis));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DEP_KPI_UPDATE',
      entite: 'DEP_INDICATEUR_PERFORMANCE',
      entiteId: indicateurId,
      baseLegaleConcernee: 'CCT V5.0 Indicateurs ODD 4',
      donneesApres: JSON.stringify({ indicateurId, nouvelleValeur, analyse }),
      statut: 'SUCCES'
    });

    this.notify();
  }

  // Abonnements aux modifications
  public static subscribe(listener: () => void): () => void {
    this.LISTENERS.push(listener);
    return () => {
      const idx = this.LISTENERS.indexOf(listener);
      if (idx !== -1) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notify(): void {
    this.LISTENERS.forEach(l => l());
  }
}
