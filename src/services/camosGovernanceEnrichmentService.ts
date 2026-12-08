/**
 * Service Métier Enrichi — Performance, Défis & Solutions par Acteur,
 * Gouvernance PSEF/FCSE, Simulateur d'Arbitrage N+1, Normes Complètes ANFICT/CGDES/SIGMAP
 * et Protocoles d'Échanges Interministériels CAMOS (Primature Niger)
 */

import { HierarchyLevel, SIGEAUser, SIRole } from '../types/sigea';
import { AuditLogger } from './auditLogger';
import { CamosPrimatureService } from './camosPrimatureService';

export type ActorCategoryGroup =
  | 'PRIMATURE_CABINET'
  | 'MINISTERE_SECTORIEL'
  | 'EPA_AGENCE'
  | 'DREN_URSE'
  | 'PTF_BAILLEUR'
  | 'COLLECTIVITE_CGDES';

export type ChallengeCategory =
  | 'FINANCE_TRESOR'
  | 'RH_CAPACITES'
  | 'INFRA_TERRAIN'
  | 'INTEROPERABILITE'
  | 'SECURITE_ESU'
  | 'MARCHES_SIGMAP';

export type SolutionStatus = 'PROPOSEE' | 'EN_COURS_IMPLEMENTATION' | 'DEPLOYEE';

export interface ActorChallengeItem {
  id: string;
  titre: string;
  categorie: ChallengeCategory;
  severite: 'CRITIQUE' | 'HAUTE' | 'MODEREE';
  impactQuantifie: string;
  dateIdentification: string;
}

export interface ActorSolutionItem {
  id: string;
  defiLieId?: string;
  titre: string;
  description: string;
  statut: SolutionStatus;
  responsable: string;
  echeance: string;
  avancementPct: number;
  gainAttendu: string;
}

export interface CamosActorPerformanceRecord {
  id: string;
  entiteIdLie?: string;
  nomActeur: string;
  sigle: string;
  groupe: ActorCategoryGroup;
  niveauTerritorial: string;
  responsable: string;
  scorePerformanceGlobal: number; // 0..100
  tauxExecutionBudgPct: number;
  tauxExecutionPhysPct: number;
  fiabiliteDonneesPct: number;
  delaiMoyenTraitementJours: number;
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  statutPerformance: 'PERFORMANT' | 'VIGILANCE' | 'CRITIQUE';
  realisationsCles: string[];
  defisMajeurs: ActorChallengeItem[];
  solutionsActives: ActorSolutionItem[];
  targetRoleMessagerie: SIRole;
  targetLevelMessagerie: HierarchyLevel;
}

export interface CamosGovernanceOrganRecord {
  id: string;
  sigle: string;
  nom: string;
  baseJuridique: string;
  presidence: string;
  frequence: string;
  membresCles: string[];
  mandatPrincipal: string;
  prochaineSession: string;
  statutTenue: 'TENUE_CONFORME' | 'EN_PREPARATION' | 'SUIVI_RECOMMANDATIONS';
}

export interface CamosFcseEligibleDomain {
  id: string;
  domaine: string;
  partIndicativePct: number;
  depensesEligibles: string[];
  regleSpecifique: string;
}

export interface CamosDrenCommuneConstructionStep {
  etapeNum: number;
  phase: string;
  roleCommuneMaitreOuvrage: string;
  roleDrenAppuiTechnique: string;
  roleCgdesVeille: string;
  pointVigilance: string;
}

export interface CamosInterministerialProtocol {
  id: string;
  reference: string;
  titre: string;
  ministeresImpliques: string[];
  objectifOperationnel: string;
  statut: 'EN_NEGOCIATION' | 'SIGNE_ACTIF' | 'ARBITRAGE_PRIMATURE';
  avancementPct: number;
  echeance: string;
  engagementsCles: string[];
  signatairesValides: string[];
  dateMiseAJour: string;
}

export interface CamosEpaAgencyProfile {
  id: string;
  sigle: string;
  nomComplet: string;
  tutelle: string;
  missionPsef: string;
  chiffreCle: string;
  tauxPerformancePct: number;
  defiPrincipal: string;
  solutionEnCours: string;
}

export interface CamosBudgetArbitrageSimulationRow {
  regionCode: string;
  regionNom: string;
  dotationActuelleMds: number;
  scoreBesoinPct: number;
  tauxAbsorptionPct: number;
  ajustementPct: number;
  enveloppeProposeeN1Mds: number;
  motifArbitrage: string;
}

const STORAGE_ACTOR_PERF = 'SIGEA_CAMOS_ACTOR_PERF_V5';
const STORAGE_PROTOCOLS = 'SIGEA_CAMOS_PROTOCOLS_V5';

const INITIAL_ACTOR_PERFORMANCES: CamosActorPerformanceRecord[] = [
  {
    id: 'ACT-PERF-CAMOS',
    entiteIdLie: 'CAMOS_CENTRE',
    nomActeur: 'Cellule d’Appui à la Mise en Œuvre et de Suivi (CAMOS)',
    sigle: 'Primature · CAMOS',
    groupe: 'PRIMATURE_CABINET',
    niveauTerritorial: 'National · Cabinet du Premier Ministre',
    responsable: 'Coordonnateur National CAMOS',
    scorePerformanceGlobal: 88,
    tauxExecutionBudgPct: 84.5,
    tauxExecutionPhysPct: 82.1,
    fiabiliteDonneesPct: 95.4,
    delaiMoyenTraitementJours: 4,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      'Consolidation PTSEF/PAA 6 ministères & 8 DREN (644,5 Mds FCFA)',
      '82,1% des ressources décentralisées vers DREN/ANFICT/CGDES (cible >= 80%)',
      'Rapprochement RSF BCEAO J+14 maintenu sans réserve financière majeure'
    ],
    defisMajeurs: [
      {
        id: 'DEF-CAM-01',
        titre: 'Mobilité administrative fréquente des points focaux ministériels et URSE',
        categorie: 'RH_CAPACITES',
        severite: 'HAUTE',
        impactQuantifie: 'Ralentit de 12 à 18 jours la remontée des PAP/PTA lors des remaniements',
        dateIdentification: '2026-10-15'
      },
      {
        id: 'DEF-CAM-02',
        titre: 'Systèmes sectoriels hétérogènes (MJCAS & écoles supérieures hors API)',
        categorie: 'INTEROPERABILITE',
        severite: 'HAUTE',
        impactQuantifie: '24% de données externes nécessitant une collecte manuelle trimestrielle',
        dateIdentification: '2026-11-02'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-CAM-01',
        defiLieId: 'DEF-CAM-02',
        titre: 'Déploiement e-Portail CAMOS & Bus SIGEA Temps Réel',
        description: 'Collecte automatique SIGEA + formulaires adaptatifs pour entités non connectées avec scellement SHA-256.',
        statut: 'DEPLOYEE',
        responsable: 'Pôle SI & Suivi-Évaluation CAMOS',
        echeance: '2026-12-30',
        avancementPct: 95,
        gainAttendu: '100% couverture multi-acteurs y compris zones hors-ligne'
      },
      {
        id: 'SOL-CAM-02',
        defiLieId: 'DEF-CAM-01',
        titre: 'Kit de Passation de Consignes Standardisé & Certification Points Focaux',
        description: 'Formation continue trimestrielle des suppléants URSE/DAF/DRH et guide vidéo intégré.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'Secrétariat Technique CAMOS',
        echeance: '2027-02-15',
        avancementPct: 68,
        gainAttendu: '-60% délai d’adaptation lors des nominations'
      }
    ],
    targetRoleMessagerie: 'ROLE_PRIMATURE',
    targetLevelMessagerie: 1
  },
  {
    id: 'ACT-PERF-MEN',
    entiteIdLie: 'MIN-MEN-BASE',
    nomActeur: 'Ministère de l’Éducation Nationale (Cabinet, SG & Base/AENF)',
    sigle: 'MEN · Base & AENF',
    groupe: 'MINISTERE_SECTORIEL',
    niveauTerritorial: 'Central · 9 Directions & 8 DREN',
    responsable: 'Ministre / Secrétaire Général MEN',
    scorePerformanceGlobal: 82,
    tauxExecutionBudgPct: 82.4,
    tauxExecutionPhysPct: 79.1,
    fiabiliteDonneesPct: 93.8,
    delaiMoyenTraitementJours: 7,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      '4,36 M élèves suivis dans 22 890 Unités d’Enseignement & Inspections',
      'Indice de Parité Filles/Garçons primaire porté à 0,99',
      'Déploiement continu des manuels & classes passerelles AENF (CNAFA)'
    ],
    defisMajeurs: [
      {
        id: 'DEF-MEN-01',
        titre: '18 200 classes en paillote et pression démographique (+3,8%/an)',
        categorie: 'INFRA_TERRAIN',
        severite: 'CRITIQUE',
        impactQuantifie: 'Ratio national Élèves/Maître à 56:1 (cible PSEF 40:1)',
        dateIdentification: '2026-09-20'
      },
      {
        id: 'DEF-MEN-02',
        titre: 'Fermetures ou vulnérabilité d’écoles en zones ESU (Tillabéri, Diffa, Tahoua)',
        categorie: 'SECURITE_ESU',
        severite: 'CRITIQUE',
        impactQuantifie: '185 290 élèves PDI/Réfugiés nécessitant un suivi renforcé',
        dateIdentification: '2026-10-08'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-MEN-01',
        defiLieId: 'DEF-MEN-01',
        titre: 'Programme Accéléré Zéro Paillote (Mix Classique 63m² + BTC)',
        description: 'Autorisation des matériaux locaux stabilisés BTC et préfabriqués modulaires pour accélérer les livraisons.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'DIES MEN & ANFICT',
        echeance: '2027-09-30',
        avancementPct: 62,
        gainAttendu: '-32% coût unitaire/salle et délai réduit de 8 à 4 mois'
      },
      {
        id: 'SOL-MEN-02',
        defiLieId: 'DEF-MEN-02',
        titre: 'Centres de Regroupement Sécurisés & Classes Passerelles ESU',
        description: 'Redéploiement d’urgence enseignants, kits scolaires et référencement MASPFPE/MSP.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'Cellule Crise ESU & DREN',
        echeance: '2027-03-30',
        avancementPct: 74,
        gainAttendu: 'Continuité pédagogique > 88% dans les communes cibles'
      }
    ],
    targetRoleMessagerie: 'ROLE_SG',
    targetLevelMessagerie: 2
  },
  {
    id: 'ACT-PERF-SEC-EFTP',
    entiteIdLie: 'MIN-SEC-FP',
    nomActeur: 'Enseignement Secondaire Général & EFTP (DGES / DGEFTP / FAFPA)',
    sigle: 'Secondaire & EFTP',
    groupe: 'MINISTERE_SECTORIEL',
    niveauTerritorial: 'Central & Centres CFP/Lycées Techniques',
    responsable: 'Directeurs Généraux DGES & DGEFTP',
    scorePerformanceGlobal: 76,
    tauxExecutionBudgPct: 77.9,
    tauxExecutionPhysPct: 74.0,
    fiabiliteDonneesPct: 87.5,
    delaiMoyenTraitementJours: 9,
    tendance: 'STABLE',
    statutPerformance: 'VIGILANCE',
    realisationsCles: [
      '64 200 apprenants en EFTP/CFP et 68,5% d’insertion sortants FAFPA',
      'Taux transition Primaire→Collège à 61,8% avec CEG de proximité'
    ],
    defisMajeurs: [
      {
        id: 'DEF-EFTP-01',
        titre: 'Sous-équipement des ateliers et laboratoires scientifiques (54%)',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: '46% des lycées et CFP manquent de plateaux techniques conformes',
        dateIdentification: '2026-10-12'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-EFTP-01',
        defiLieId: 'DEF-EFTP-01',
        titre: 'Marchés Groupés Plateaux Techniques & Apprentissage Dual FAFPA-LuxDev',
        description: 'Acquisition mutualisée d’équipements d’ateliers pour 45 CFP connectés aux bassins d’emploi.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'DGEFTP & FAFPA',
        echeance: '2027-06-15',
        avancementPct: 58,
        gainAttendu: 'Porter l’équipement des laboratoires/ateliers à 78% et l’insertion à 75%'
      }
    ],
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 5
  },
  {
    id: 'ACT-PERF-MESRIT',
    entiteIdLie: 'MIN-MESRIT',
    nomActeur: 'Ministère Enseignement Supérieur, Recherche & Innovation (MESRI/T)',
    sigle: 'MESRI/T · Supérieur',
    groupe: 'MINISTERE_SECTORIEL',
    niveauTerritorial: '8 Universités Publiques, UNN & 4 Écoles Ingénieurs',
    responsable: 'Cabinet MESRI/T · DG Enseignement Supérieur',
    scorePerformanceGlobal: 84,
    tauxExecutionBudgPct: 84.1,
    tauxExecutionPhysPct: 83.2,
    fiabiliteDonneesPct: 81.4,
    delaiMoyenTraitementJours: 8,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      'Opérationnalisation de 4 Écoles d’Ingénieurs (ESSN, Polytech Maradi, ENPG, ENISE) + Prépa EMIG',
      '42 800 étudiants connectés à l’Université Numérique du Niger (UNN)',
      '26 projets de recherche compétitifs financés sur 4 pôles souverains'
    ],
    defisMajeurs: [
      {
        id: 'DEF-SUP-01',
        titre: 'Déséquilibre historique vers les filières généralistes et sureffectifs amphis',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: 'Seuls 28,4% des étudiants sont inscrits en STEM/Ingénieurs (cible 35%)',
        dateIdentification: '2026-09-30'
      },
      {
        id: 'DEF-SUP-02',
        titre: 'Remontée statistique fragmentée entre UNN, ANAB et Écoles d’Ingénieurs',
        categorie: 'INTEROPERABILITE',
        severite: 'MODEREE',
        impactQuantifie: 'Complétude des données écoles d’ingénieurs à 62,5% hors API',
        dateIdentification: '2026-11-18'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-SUP-01',
        defiLieId: 'DEF-SUP-01',
        titre: 'Studios Pédagogiques UNN & Bourses ANAB Fléchées STEM',
        description: 'Réorientation des allocations ANAB vers les filières scientifiques + cours hybrides UNN sur 8 campus.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'UNN, ANAB & ANAQ-Sup',
        echeance: '2027-04-30',
        avancementPct: 76,
        gainAttendu: 'Désengorgement de 28% des amphithéâtres L1/L2'
      },
      {
        id: 'SOL-SUP-02',
        defiLieId: 'DEF-SUP-02',
        titre: 'Guichet Unique e-Portail Écoles Ingénieurs & Conseil National Recherche',
        description: 'Consolidation mensuelle numérisée des 26 projets de recherche et accréditations ANAQ-Sup.',
        statut: 'PROPOSEE',
        responsable: 'DEP MESRI/T & CAMOS',
        echeance: '2027-01-31',
        avancementPct: 35,
        gainAttendu: '95% complétude données LMD/Recherche sur tableau Primature'
      }
    ],
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 4
  },
  {
    id: 'ACT-PERF-MJCAS',
    entiteIdLie: 'MIN-MJCAS',
    nomActeur: 'Ministère Jeunesse, Culture, Arts & Sports (MJCAS)',
    sigle: 'MJCAS · Jeunesse',
    groupe: 'MINISTERE_SECTORIEL',
    niveauTerritorial: 'Central & 92 CPJ / MJC · FENASSCO',
    responsable: 'Cabinet MJCAS · Direction Jeunesse',
    scorePerformanceGlobal: 69,
    tauxExecutionBudgPct: 73.5,
    tauxExecutionPhysPct: 68.4,
    fiabiliteDonneesPct: 58.0,
    delaiMoyenTraitementJours: 16,
    tendance: 'STABLE',
    statutPerformance: 'CRITIQUE',
    realisationsCles: [
      '78 CPJ et MJC actifs offrant formations alternatives et insertion AGR',
      '14 600 jeunes déscolarisés accompagnés en citoyenneté et métiers artisanaux'
    ],
    defisMajeurs: [
      {
        id: 'DEF-MJC-01',
        titre: 'Absence de SI automatisé dans les CPJ/MJC et retards de remontée',
        categorie: 'INTEROPERABILITE',
        severite: 'CRITIQUE',
        impactQuantifie: '58% de complétude statistique seulement ; 6 CPJ sur 24 sans bilan T4',
        dateIdentification: '2026-11-21'
      },
      {
        id: 'DEF-MJC-02',
        titre: 'Sous-équipement sportif et didactique de 14 Maisons des Jeunes régionales',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: 'Taux exécution budgétaire plafonné à 73,5%',
        dateIdentification: '2026-10-25'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-MJC-01',
        defiLieId: 'DEF-MJC-01',
        titre: 'Collecte Mensuelle Obligatoire par Formulaire e-Portail CAMOS',
        description: 'Saisie standardisée des effectifs jeunes, part filles et kits insertion directement par les chefs CPJ.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'Point Focal Statistique MJCAS',
        echeance: '2026-12-20',
        avancementPct: 60,
        gainAttendu: 'Passer la complétude de 58% à 92% dès T1 2027'
      },
      {
        id: 'SOL-MJC-02',
        defiLieId: 'DEF-MJC-02',
        titre: 'Groupement en GIE Jeunes & Dotation Kits Réhabilitation MJC',
        description: 'Structuration en groupements d’intérêt économique (appui UNICEF/FCSE) et marché réhabilitation.',
        statut: 'PROPOSEE',
        responsable: 'MJCAS & Agent Partenaire UNICEF',
        echeance: '2027-03-15',
        avancementPct: 25,
        gainAttendu: '+3 400 jeunes insérés et relèvement exécution à 82%'
      }
    ],
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 4
  },
  {
    id: 'ACT-PERF-MFPTE',
    entiteIdLie: 'MIN-MFPTE',
    nomActeur: 'Ministère Fonction Publique, Travail & Emploi (MFPTE)',
    sigle: 'MFPTE · DGFP/Solde',
    groupe: 'MINISTERE_SECTORIEL',
    niveauTerritorial: 'Appui Transversal RH · Central & Commissions Paritaires',
    responsable: 'DG Fonction Publique & Commission Paritaire',
    scorePerformanceGlobal: 85,
    tauxExecutionBudgPct: 88.2,
    tauxExecutionPhysPct: 84.5,
    fiabiliteDonneesPct: 94.6,
    delaiMoyenTraitementJours: 11,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      '8 450 enseignants contractuels intégrés (2024–2026) sur cible 10 000',
      'Fiabilité Fichier Solde croisé MFPTE–MFIN–DRH portée à 97,8%',
      '91% des accords de dialogue social honorés (prévention grèves)'
    ],
    defisMajeurs: [
      {
        id: 'DEF-MFP-01',
        titre: '342 arrêtés d’intégration en instance et délai mandatement à 34 jours',
        categorie: 'RH_CAPACITES',
        severite: 'HAUTE',
        impactQuantifie: '4 jours au-dessus du SLA de 30 jours, créant tensions syndicales locales',
        dateIdentification: '2026-11-12'
      },
      {
        id: 'DEF-MFP-02',
        titre: 'Persistance de postes non pourvus en zones rurales vs concentration urbaine',
        categorie: 'RH_CAPACITES',
        severite: 'HAUTE',
        impactQuantifie: 'Ratio élèves/maître > 59:1 à Tillabéri & Tahoua malgré effectifs globaux',
        dateIdentification: '2026-10-19'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-MFP-01',
        defiLieId: 'DEF-MFP-01',
        titre: 'Protocole Interministériel Tripartite « Zéro Poste Fictif & Visa J+21 »',
        description: 'Apurement mensuel SFTP Solde ↔ DRH MEN et signature groupée des arrêtés contractuels.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'DGFP MFPTE, DGB MFIN & DRH MEN',
        echeance: '2027-01-30',
        avancementPct: 78,
        gainAttendu: 'Réduction délai mandatement de 34 à 21 jours'
      }
    ],
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 4
  },
  {
    id: 'ACT-PERF-MFIN',
    entiteIdLie: 'MIN-MFIN',
    nomActeur: 'Ministère des Finances (DGB, DGTCP, DGCMP) & Comptes BCEAO',
    sigle: 'MFIN · DGB/Trésor',
    groupe: 'MINISTERE_SECTORIEL',
    niveauTerritorial: 'Central, BCEAO Niamey & 8 Trésoreries Régionales',
    responsable: 'DGB · Payeur Général Trésor · DGCMP',
    scorePerformanceGlobal: 86,
    tauxExecutionBudgPct: 84.7,
    tauxExecutionPhysPct: 83.0,
    fiabiliteDonneesPct: 96.2,
    delaiMoyenTraitementJours: 9,
    tendance: 'STABLE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      '21,4% du budget national alloué à l’Éducation (+4,8% additionnalité État)',
      'Comptes dédiés FCSE BCEAO rapprochés à J+14 sans fongibilité Trésor',
      '82,1% des crédits délégués aux Trésoreries Régionales & ANFICT'
    ],
    defisMajeurs: [
      {
        id: 'DEF-FIN-01',
        titre: 'Lenteurs chaîne de la dépense LOLF et dénouement RSF T4 en Trésoreries Régionales',
        categorie: 'FINANCE_TRESOR',
        severite: 'HAUTE',
        impactQuantifie: 'Ligne FCSE Canada à 70,9% (< seuil 75%) faute de liquidation BCEAO rapide',
        dateIdentification: '2026-11-28'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-FIN-01',
        defiLieId: 'DEF-FIN-01',
        titre: 'Couloir Rapide Ordonnancement FCSE & Pré-dépôt RSF e-Portail',
        description: 'Suivi hebdomadaire des instances de paiement aux 8 Trésoreries Régionales avant clôture trimestrielle.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'DGTCP, DAF-MEN & Agent Comptable FCSE',
        echeance: '2026-12-15',
        avancementPct: 82,
        gainAttendu: 'Passage absorption Canada > 77,8% et levée conditionnalité T1 2027'
      }
    ],
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 4
  },
  {
    id: 'ACT-PERF-ANFICT',
    entiteIdLie: 'SYS-ANFICT-COLL',
    nomActeur: 'Agence Nationale de Financement des Collectivités Territoriales (ANFICT)',
    sigle: 'ANFICT · Sous-Guichet',
    groupe: 'EPA_AGENCE',
    niveauTerritorial: 'National & 8 Délégations Régionales (266 Communes)',
    responsable: 'Directeur Général ANFICT',
    scorePerformanceGlobal: 83,
    tauxExecutionBudgPct: 85.0,
    tauxExecutionPhysPct: 78.6,
    fiabiliteDonneesPct: 89.4,
    delaiMoyenTraitementJours: 10,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      'Application clé de péréquation 45/28/17/10 sur les 266 communes',
      'Contractualisation systématique avant décaissement vers Trésors régionaux',
      'Contrôle strict du plafond 5% frais de gestion fédérations CGDES'
    ],
    defisMajeurs: [
      {
        id: 'DEF-ANF-01',
        titre: 'Effet de seuil financier dans petites communes et retards PV réception cosignés',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: '14 blocs 63m² en attente de PV définitif (dont 3 défauts pente PMR > 8%)',
        dateIdentification: '2026-11-10'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-ANF-01',
        defiLieId: 'DEF-ANF-01',
        titre: 'Système de Rotation Annuelle par Seuil & Visas Techniques Cosignés DREN-Maire',
        description: 'Attribution d’un bloc complet 2-3 classes en année N avec rotation équitable N+1 + blocage paiement sans rampe PMR conforme.',
        statut: 'DEPLOYEE',
        responsable: 'Délégations Régionales ANFICT & URSE',
        echeance: '2026-12-31',
        avancementPct: 90,
        gainAttendu: '100% ouvrages viables livrés et conformité PMR < 8%'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-CGDES',
    entiteIdLie: 'SUB-CGDES-VILLAGES',
    nomActeur: 'Fédérations Communales CGDES/COGES & Communautés Locales',
    sigle: 'CGDES / COGES (18 710)',
    groupe: 'COLLECTIVITE_CGDES',
    niveauTerritorial: 'Local · Villages, Hameaux & Campements (FCC / FDC)',
    responsable: 'Fédérations Communales (FCC) & Bureau Élu CGDES',
    scorePerformanceGlobal: 79,
    tauxExecutionBudgPct: 89.6,
    tauxExecutionPhysPct: 84.0,
    fiabiliteDonneesPct: 76.4,
    delaiMoyenTraitementJours: 14,
    tendance: 'HAUSSE',
    statutPerformance: 'VIGILANCE',
    realisationsCles: [
      '18 710 CGDES/COGES actifs associant Directeurs, Enseignants, APE, AME & Chefs de village',
      '3 Assemblées Générales statutaires/an et tenue de cahiers de caisse PAE/PAAQ',
      'Veille citoyenne permanente sur les chantiers communaux 63m²'
    ],
    defisMajeurs: [
      {
        id: 'DEF-CGD-01',
        titre: 'Difficultés à produire dans les délais des justificatifs conformes aux audits PTF',
        categorie: 'FINANCE_TRESOR',
        severite: 'HAUTE',
        impactQuantifie: '10,4% des subventions PAE en retard de justification documentaire (zones enclavées)',
        dateIdentification: '2026-11-05'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-CGD-01',
        defiLieId: 'DEF-CGD-01',
        titre: 'Code Simplifié Subventions & Accompagnement FCC (Plafond 5%)',
        description: 'Cahier de caisse standard illustré + appui comptable de proximité par les Fédérations Communales et ICEP.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'FCC CGDES, ICEP & ANFICT',
        echeance: '2027-02-28',
        avancementPct: 71,
        gainAttendu: 'Porter le taux de justification CGDES de 89,6% à >= 95%'
      }
    ],
    targetRoleMessagerie: 'ROLE_CGDES',
    targetLevelMessagerie: 19
  },
  {
    id: 'ACT-PERF-PTF',
    entiteIdLie: 'SYS-PTF-FCSE',
    nomActeur: 'Pool des 8 Bailleurs FCSE & Agent Partenaire (UNICEF / GPE)',
    sigle: 'Pool 8 PTF / UNICEF',
    groupe: 'PTF_BAILLEUR',
    niveauTerritorial: 'Partenaires Techniques & Financiers (GLE)',
    responsable: 'Chef de File UNICEF & Co-Présidence PTF',
    scorePerformanceGlobal: 81,
    tauxExecutionBudgPct: 80.1,
    tauxExecutionPhysPct: 81.4,
    fiabiliteDonneesPct: 95.6,
    delaiMoyenTraitementJours: 10,
    tendance: 'STABLE',
    statutPerformance: 'VIGILANCE',
    realisationsCles: [
      '124,0 Mds FCFA déjà décaissés sur 155,0 Mds d’engagements mutualisés (80,0%)',
      '6 bailleurs sur 8 au-dessus du seuil tranche conditionnelle (GPE, UNICEF, AFD, LuxDev, DDC, Norvège)',
      '12 Indicateurs Liés aux Décaissements (ILD) monitorés conjointement'
    ],
    defisMajeurs: [
      {
        id: 'DEF-PTF-01',
        titre: 'Prévisibilité inégale des décaissements & conditionnalités (UE 73,9% · Canada 70,9%)',
        categorie: 'FINANCE_TRESOR',
        severite: 'CRITIQUE',
        impactQuantifie: '8,9 Mds FCFA de tranches conditionnelles exposées au seuil de 75%',
        dateIdentification: '2026-11-28'
      },
      {
        id: 'DEF-PTF-02',
        titre: 'Délais d’Avis de Non-Objection (ANO) sur marchés complexes SIGMAP',
        categorie: 'MARCHES_SIGMAP',
        severite: 'HAUTE',
        impactQuantifie: 'Moyenne de 14 jours ouvrés entre évaluation COA et ANO final',
        dateIdentification: '2026-11-15'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-PTF-01',
        defiLieId: 'DEF-PTF-01',
        titre: 'Revue Conjointe Accélérée État–PTF & Plan de Liquidation Trésor 72h',
        description: 'Priorisation des décaissements éligibles (manuels, kits filles, salles 63m²) avant arrêté trimestriel.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'CAMOS, Agent Partenaire UNICEF & UE/AMC',
        echeance: '2026-12-18',
        avancementPct: 79,
        gainAttendu: 'Sécurisation des 2 tranches conditionnelles T4/T1'
      }
    ],
    targetRoleMessagerie: 'ROLE_PTF',
    targetLevelMessagerie: 20
  },
  // 8 DREN / URSE individuelles pour visibilité complète de chaque région
  {
    id: 'ACT-PERF-DREN-TIL',
    entiteIdLie: 'TIL',
    nomActeur: 'DREN & URSE Tillabéri',
    sigle: 'DREN/URSE Tillabéri',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Tillabéri · 45 Communes · 3 280 Écoles',
    responsable: 'DREN & Chef URSE Tillabéri (M. Oumarou Garba)',
    scorePerformanceGlobal: 68,
    tauxExecutionBudgPct: 76.4,
    tauxExecutionPhysPct: 72.1,
    fiabiliteDonneesPct: 86.2,
    delaiMoyenTraitementJours: 13,
    tendance: 'STABLE',
    statutPerformance: 'CRITIQUE',
    realisationsCles: [
      '58 400 élèves PDI/Réfugiés accueillis dans les dispositifs de continuité pédagogique',
      '2 450 CGDES actifs maintenus malgré contraintes sécuritaires'
    ],
    defisMajeurs: [
      {
        id: 'DEF-TIL-01',
        titre: '184 écoles en zone d’urgence ESU, STR critique 61:1 et 3 640 paillotes',
        categorie: 'SECURITE_ESU',
        severite: 'CRITIQUE',
        impactQuantifie: 'Forte surcharge classe et surcoûts d’escorte sécurisée (+35%)',
        dateIdentification: '2026-11-20'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-TIL-01',
        defiLieId: 'DEF-TIL-01',
        titre: 'Groupage Convois PAM–ANFICT–SIGEA & Affectation Enseignants Mobiles',
        description: 'Mutualisation logistique sécurisée vers Banibangou/Téra/Torodi + construction BTC rapide.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'URSE Tillabéri & Cellule ESU',
        echeance: '2027-02-20',
        avancementPct: 65,
        gainAttendu: '-22% coûts logistiques et réouverture 42 écoles'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-DIF',
    entiteIdLie: 'DIF',
    nomActeur: 'DREN & URSE Diffa',
    sigle: 'DREN/URSE Diffa',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Diffa · 12 Communes · 1 800 Écoles',
    responsable: 'DREN & Chef URSE Diffa (M. Kalla Modu)',
    scorePerformanceGlobal: 71,
    tauxExecutionBudgPct: 78.9,
    tauxExecutionPhysPct: 74.2,
    fiabiliteDonneesPct: 85.4,
    delaiMoyenTraitementJours: 12,
    tendance: 'HAUSSE',
    statutPerformance: 'VIGILANCE',
    realisationsCles: [
      '49 600 élèves PDI/Réfugiés scolarisés avec 1 190 CGDES actifs',
      'Seuil absorption 75% dépassé (78,9%) grâce au suivi hebdomadaire URSE'
    ],
    defisMajeurs: [
      {
        id: 'DEF-DIF-01',
        titre: '112 écoles à risque ESU (bassin Komadougou) et TBS primaire bas (68,5%)',
        categorie: 'SECURITE_ESU',
        severite: 'CRITIQUE',
        impactQuantifie: 'Accès et maintien difficiles dans les sites d’accueil déplacés',
        dateIdentification: '2026-11-18'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-DIF-01',
        defiLieId: 'DEF-DIF-01',
        titre: 'Classes Passerelles & Kits Solaires / Cantines Résilience Maïné-Soroa',
        description: 'Référencement immédiat MASPFPE/MSP et dotation kits solaires hors-réseau.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'URSE Diffa & UNICEF/PAM',
        echeance: '2027-03-01',
        avancementPct: 70,
        gainAttendu: '+4,5 pts TBS dans les communes d’accueil'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-TAH',
    entiteIdLie: 'TAH',
    nomActeur: 'DREN & URSE Tahoua',
    sigle: 'DREN/URSE Tahoua',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Tahoua · 44 Communes · 4 120 Écoles',
    responsable: 'DREN & Chef URSE Tahoua (Mme Hadiza Issoufou)',
    scorePerformanceGlobal: 74,
    tauxExecutionBudgPct: 79.8,
    tauxExecutionPhysPct: 76.5,
    fiabiliteDonneesPct: 87.0,
    delaiMoyenTraitementJours: 11,
    tendance: 'HAUSSE',
    statutPerformance: 'VIGILANCE',
    realisationsCles: [
      '3 340 CGDES opérationnels et 26 800 élèves PDI suivis',
      '79,8% d’absorption FCSE validée au Trésor Régional'
    ],
    defisMajeurs: [
      {
        id: 'DEF-TAH-01',
        titre: '3 890 paillotes restantes, IPG à 0,89 et 3 rampes PMR non conformes à Abalak',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: 'Retenue de garantie 42 M FCFA bloquée avant reprise des rampes PMR',
        dateIdentification: '2026-11-10'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-TAH-01',
        defiLieId: 'DEF-TAH-01',
        titre: 'Mise en Demeure Entreprises PMR (< 8%) & Prime Équité Filles Abalak',
        description: 'Reprise immédiate des rampes avant réception définitive + sensibilisation AME.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'URSE Tahoua, DIES & Mairie Tamaya',
        echeance: '2027-01-15',
        avancementPct: 64,
        gainAttendu: 'Levée des réserves techniques et IPG porté à 0,94'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-AGA',
    entiteIdLie: 'AGA',
    nomActeur: 'DREN & URSE Agadez',
    sigle: 'DREN/URSE Agadez',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Agadez · 15 Communes · 940 Écoles',
    responsable: 'DREN & Chef URSE Agadez (M. Rhissa Ag Boula)',
    scorePerformanceGlobal: 73,
    tauxExecutionBudgPct: 74.1,
    tauxExecutionPhysPct: 70.8,
    fiabiliteDonneesPct: 82.0,
    delaiMoyenTraitementJours: 14,
    tendance: 'STABLE',
    statutPerformance: 'VIGILANCE',
    realisationsCles: [
      'Ratio Élèves/Maître maîtrisé à 46:1 et déploiement écoles nomades Tabelot',
      'Kits solaires déployés sur 68% des écoles sahariennes'
    ],
    defisMajeurs: [
      {
        id: 'DEF-AGA-01',
        titre: 'Absorption à 74,1% (juste sous 75%) et enclavement extrême (> 130 km)',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: 'Retards de saisie trimestrielle (11 j) et coûts transport élevés',
        dateIdentification: '2026-11-22'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-AGA-01',
        defiLieId: 'DEF-AGA-01',
        titre: 'Construction Locale BTC & Synchronisation Satellite/Hors-Ligne PWA',
        description: 'Utilisation briques BTC locales réduisant le fret lourd + saisie hors-ligne.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'URSE Agadez & ANFICT Tchirozérine',
        echeance: '2027-02-10',
        avancementPct: 72,
        gainAttendu: 'Absorption portée à >= 78% et réduction délai saisie < 5 j'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-MAR',
    entiteIdLie: 'MAR',
    nomActeur: 'DREN & URSE Maradi',
    sigle: 'DREN/URSE Maradi',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Maradi · 47 Communes · 4 480 Écoles',
    responsable: 'DREN & Chef URSE Maradi (M. Ibrahim Lawali)',
    scorePerformanceGlobal: 85,
    tauxExecutionBudgPct: 86.1,
    tauxExecutionPhysPct: 83.4,
    fiabiliteDonneesPct: 92.4,
    delaiMoyenTraitementJours: 6,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      '86,1% d’absorption FCSE (2e meilleure performance nationale)',
      '3 780 CGDES actifs avec 94% de justification financière à Madarounfa/Gabi'
    ],
    defisMajeurs: [
      {
        id: 'DEF-MAR-01',
        titre: 'Forte densité démographique (3 120 paillotes) & 31 400 élèves PDI (Nord-Maradi)',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: 'Besoin additionnel de 180 salles 63m² pour absorber la croissance',
        dateIdentification: '2026-10-29'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-MAR-01',
        defiLieId: 'DEF-MAR-01',
        titre: 'Bonus Performance Allocation N+1 & CEG de Proximité Ruraux',
        description: 'Réallocation prioritaire vers les communes à fort taux de justification CGDES.',
        statut: 'DEPLOYEE',
        responsable: 'URSE Maradi & ANFICT',
        echeance: '2026-12-31',
        avancementPct: 88,
        gainAttendu: 'Résorption annuelle de 420 paillotes'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-ZIN',
    entiteIdLie: 'ZIN',
    nomActeur: 'DREN & URSE Zinder',
    sigle: 'DREN/URSE Zinder',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Zinder · 55 Communes · 4 210 Écoles',
    responsable: 'DREN & Chef URSE Zinder (Mme Balkissa Mahaman)',
    scorePerformanceGlobal: 81,
    tauxExecutionBudgPct: 83.2,
    tauxExecutionPhysPct: 80.1,
    fiabiliteDonneesPct: 91.5,
    delaiMoyenTraitementJours: 7,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      '96% de justification CGDES à Mirriah/Gaffati et 100% livraisons salles programmées',
      '3 560 CGDES fédérés avec suivi régulier des cantines'
    ],
    defisMajeurs: [
      {
        id: 'DEF-ZIN-01',
        titre: '3 290 classes en paillote restantes et ratio 57:1 en zones rurales',
        categorie: 'INFRA_TERRAIN',
        severite: 'HAUTE',
        impactQuantifie: 'Dispersion sur 55 communes exigeant des plans de rotation ANFICT stricts',
        dateIdentification: '2026-11-04'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-ZIN-01',
        defiLieId: 'DEF-ZIN-01',
        titre: 'Rotation Communale Élargie & Appui Fédérations FCC Zinder',
        description: 'Ciblage des communes à plus fort déficit paillotes (critère 45%) en 2027.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'URSE Zinder & ANFICT',
        echeance: '2027-04-15',
        avancementPct: 77,
        gainAttendu: 'Réduction STR vers 51:1 sur 18 communes'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-DOS',
    entiteIdLie: 'DOS',
    nomActeur: 'DREN & URSE Dosso',
    sigle: 'DREN/URSE Dosso',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Dosso · 43 Communes · 2 940 Écoles',
    responsable: 'DREN & Chef URSE Dosso (M. Abdoulaye Sani)',
    scorePerformanceGlobal: 86,
    tauxExecutionBudgPct: 84.5,
    tauxExecutionPhysPct: 81.9,
    fiabiliteDonneesPct: 93.2,
    delaiMoyenTraitementJours: 6,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      'TBS primaire à 84,5% (2e national) et parité filles/garçons à 0,96',
      '92% de conformité pièces justificatives CGDES sur 2 620 comités'
    ],
    defisMajeurs: [
      {
        id: 'DEF-DOS-01',
        titre: 'Couverture incomplète des cantines sur certaines écoles rurales (Falwel)',
        categorie: 'INFRA_TERRAIN',
        severite: 'MODEREE',
        impactQuantifie: '2 150 paillotes encore en service dans les hameaux périphériques',
        dateIdentification: '2026-10-20'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-DOS-01',
        defiLieId: 'DEF-DOS-01',
        titre: 'Extension Cantines Endogènes CGDES & Lots BTC 63m²',
        description: 'Partenariat communes/producteurs locaux pour approvisionner les écoles sans cantine.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'URSE Dosso & Communes',
        echeance: '2027-03-30',
        avancementPct: 80,
        gainAttendu: 'Rétention scolaire +3,2 pts en zones rurales'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  },
  {
    id: 'ACT-PERF-DREN-NIA',
    entiteIdLie: 'NIA',
    nomActeur: 'DREN & URSE Niamey',
    sigle: 'DREN/URSE Niamey',
    groupe: 'DREN_URSE',
    niveauTerritorial: 'Région Niamey · 5 Arrondissements · 1 120 Écoles',
    responsable: 'DREN & Chef URSE Niamey (Mme Mariama Moussa)',
    scorePerformanceGlobal: 91,
    tauxExecutionBudgPct: 89.2,
    tauxExecutionPhysPct: 87.5,
    fiabiliteDonneesPct: 97.1,
    delaiMoyenTraitementJours: 4,
    tendance: 'HAUSSE',
    statutPerformance: 'PERFORMANT',
    realisationsCles: [
      '89,2% d’absorption FCSE (1er rang national) et TBS 94,2% (IPG 1,01)',
      'Ratio Élèves/Maître stabilisé à 42:1 (proche cible PSEF 40:1)'
    ],
    defisMajeurs: [
      {
        id: 'DEF-NIA-01',
        titre: 'Foncier scolaire contraint en zone urbaine dense pour extension 2,5 ha',
        categorie: 'INFRA_TERRAIN',
        severite: 'MODEREE',
        impactQuantifie: 'Surcharge ponctuelle en périphérie (Saga, Gamkalé, Pays-Bas)',
        dateIdentification: '2026-10-14'
      }
    ],
    solutionsActives: [
      {
        id: 'SOL-NIA-01',
        defiLieId: 'DEF-NIA-01',
        titre: 'Construction R+1 Normalisée Urbaine & Dédoublement Pédagogique',
        description: 'Adaptation des plans types DIES en R+1 pour économiser l’emprise foncière urbaine.',
        statut: 'EN_COURS_IMPLEMENTATION',
        responsable: 'Ville de Niamey, DIES & URSE',
        echeance: '2027-05-01',
        avancementPct: 84,
        gainAttendu: '+60 nouvelles classes urbaines sans extension foncière'
      }
    ],
    targetRoleMessagerie: 'ROLE_DREN',
    targetLevelMessagerie: 9
  }
];

export const GOVERNANCE_ORGANS: CamosGovernanceOrganRecord[] = [
  {
    id: 'ORG-COPIL',
    sigle: 'COPIL / PSEF',
    nom: 'Comité National de Pilotage du PSEF / PTSEF',
    baseJuridique: 'Arrêté Premier Ministre (Création FCSE du 5 juillet 2017 · Opérationnel 2019)',
    presidence: 'Cabinet du Premier Ministre (Primature) & Ministres Secteur Éducation',
    frequence: 'Semestrielle (et sessions extraordinaires)',
    membresCles: ['Primature / CAMOS', '6 Ministères Sectoriels', 'Ministère des Finances', '8 PTF (Agent Partenaire UNICEF)', 'ANFICT'],
    mandatPrincipal: 'Valide le PAA/PAP consolidé, approuve les arbitrages interministériels et statue sur la libération des tranches FCSE.',
    prochaineSession: '2026-12-22',
    statutTenue: 'EN_PREPARATION'
  },
  {
    id: 'ORG-COMTECH',
    sigle: 'CTNC / CAMOS',
    nom: 'Comité Technique National de Coordination',
    baseJuridique: 'Lettre d’Entente Commune État–PTF & Manuel de Procédures FCSE',
    presidence: 'Secrétaires Généraux & Coordonnateur National CAMOS',
    frequence: 'Trimestrielle (avant chaque revue RSF)',
    membresCles: ['DEP des 6 Ministères', 'DAF / DRH', 'DGB / DGTCP Finances', 'Chef de file PTF (UNICEF)', '8 URSE'],
    mandatPrincipal: 'Assure l’alignement technique des PAP, examine les rapports de suivi financier RSF BCEAO et prépare les conférences budgétaires.',
    prochaineSession: '2026-12-16',
    statutTenue: 'TENUE_CONFORME'
  },
  {
    id: 'ORG-REVUE',
    sigle: 'RSC Annuelle',
    nom: 'Revue Sectorielle Conjointe Annuelle (État – PTF – Société Civile)',
    baseJuridique: 'Pacte de Partenariat PSEF / PTSEF & Conventions Bilatérales PTF',
    presidence: 'Co-Présidence Gouvernement du Niger & Chef de File PTF',
    frequence: 'Annuelle (T2 / T3)',
    membresCles: ['Ministères Éducation & Finances', '8 PTF', 'Organisations Société Civile & Syndicats', 'Fédérations CGDES/COGES', '8 URSE'],
    mandatPrincipal: 'Évalue l’atteinte des indicateurs PTSEF, vérifie l’additionnalité budgétaire, audite les ILD et émet des recommandations contraignantes.',
    prochaineSession: '2027-04-10',
    statutTenue: 'SUIVI_RECOMMANDATIONS'
  },
  {
    id: 'ORG-CONF-BUDG',
    sigle: 'Conf. Budg.',
    nom: 'Conférences Budgétaires Sectorielles & Arbitrage N+1',
    baseJuridique: 'Procédure Annuelle LOLF / FCSE (Septembre – Novembre)',
    presidence: 'CAMOS Primature, DGB MFIN & DEP Centrales',
    frequence: 'Annuelle (Septembre → Novembre)',
    membresCles: ['CAMOS', 'DGB MFIN', '8 DREN / URSE', 'ANFICT', 'Directions Centrales'],
    mandatPrincipal: 'Notifie les plafonds régionaux indicatifs combinant équité (besoins paillotes/PDI) et ajustement performance (taux d’absorption N).',
    prochaineSession: '2027-09-15',
    statutTenue: 'TENUE_CONFORME'
  }
];

export const FCSE_ELIGIBLE_DOMAINS: CamosFcseEligibleDomain[] = [
  {
    id: 'DOM-INFRA',
    domaine: '1. Infrastructures & Équipements Scolaires',
    partIndicativePct: 44,
    depensesEligibles: [
      'Construction & réhabilitation salles en dur (63m² / BTC / modulaires) pour résorber les paillotes',
      'Blocs administratifs, ateliers EFTP, latrines VIP séparées Filles/Garçons et forages WASH',
      'Mobilier normé (25 tables-bancs/classe, bureaux maîtres, armoires, équipements labos)'
    ],
    regleSpecifique: 'Maîtrise d’ouvrage communale (ANFICT) avec cosignature technique obligatoire DREN/URSE.'
  },
  {
    id: 'DOM-PEDAGO',
    domaine: '2. Intrants Pédagogiques & Qualité des Apprentissages',
    partIndicativePct: 26,
    depensesEligibles: [
      'Achat & acheminement de manuels scolaires, guides maîtres et fournitures élèves',
      'Réforme des curricula, supports didactiques & promotion des langues nationales (CNAFA)',
      'Formation initiale dans les ENI et formation continue de proximité (CAPED / inspections)'
    ],
    regleSpecifique: 'Appels d’offres consolidés SIGMAP avec contrôle physique jusqu’aux écoles de villages.'
  },
  {
    id: 'DOM-EQUITE',
    domaine: '3. Équité, Inclusion, ESU & Aides aux Apprenants',
    partIndicativePct: 19,
    depensesEligibles: [
      'Scolarisation des filles, sensibilisation, kits scolaires et classes passerelles AENF',
      'Dispositifs Éducation en Situation d’Urgence (ESU) et accueil élèves PDI/réfugiés',
      'Subventions aux internats, cantines & kits d’insertion professionnelle des centres'
    ],
    regleSpecifique:
      'Distinction stricte : les bourses individuelles relèvent du Budget National (ANAB) ; le FCSE finance les structures & kits collectifs.'
  },
  {
    id: 'DOM-GOUV',
    domaine: '4. Gouvernance, Décentralisation & Renforcement Capacités',
    partIndicativePct: 11,
    depensesEligibles: [
      'Appui au fonctionnement opérationnel des 8 DREN, DDEP et inspections pédagogiques',
      'Transferts aux communes (ANFICT) et subventions PAE/PAAQ aux CGDES/COGES',
      'Financement des audits financiers/marchés/techniques, évaluations acquis & formations GAR'
    ],
    regleSpecifique: 'Plus de 80% des ressources FCSE sont orientées vers les régions, communes et écoles.'
  }
];

export const DREN_COMMUNE_CONSTRUCTION_STAGES: CamosDrenCommuneConstructionStep[] = [
  {
    etapeNum: 1,
    phase: 'Identification & Sécurisation Foncière',
    roleCommuneMaitreOuvrage: 'Inscrit l’école au PDC et délivre l’acte de cession ou titre foncier sécurisé (norme 2,5 ha en rural).',
    roleDrenAppuiTechnique: 'Valide le besoin sur la carte scolaire (effectifs, distance, paillotes) et contrôle l’accessibilité du site.',
    roleCgdesVeille: 'Identifie le besoin dans le PAE local et mobilise les autorités coutumières pour libérer le terrain.',
    pointVigilance: 'Aucun chantier ne démarre sans titre/acte de cession foncière au nom de l’école.'
  },
  {
    etapeNum: 2,
    phase: 'Montage Financier & Contractualisation',
    roleCommuneMaitreOuvrage: 'Signe la convention ANFICT et gère la subvention logée sur son compte au Trésor Régional.',
    roleDrenAppuiTechnique: 'Intègre le projet au Plan d’Action Régional (PAR) consolidé par l’URSE et arbitré par CAMOS.',
    roleCgdesVeille: 'Valide le plan d’action communautaire en Assemblée Générale (3 sessions/an).',
    pointVigilance: 'Séparation stricte des pouvoirs : la DREN ne manipule pas les fonds des chantiers communaux.'
  },
  {
    etapeNum: 3,
    phase: 'Passation des Marchés Communaux',
    roleCommuneMaitreOuvrage: 'Lance l’appel d’offres via sa Commission Communale des Marchés, attribue et signe le contrat BTP.',
    roleDrenAppuiTechnique: 'Fournit les plans-types normalisés (63m², véranda 1,8–2m, orientation N-S) et siège à la COA à titre consultatif.',
    roleCgdesVeille: 'Assiste en observateur citoyen à l’ouverture publique des plis.',
    pointVigilance: 'Respect des seuils SIGMAP 2.0 et vérification des pièces fiscales/CNSS (< 3 mois).'
  },
  {
    etapeNum: 4,
    phase: 'Exécution des Travaux & Contrôle',
    roleCommuneMaitreOuvrage: 'Délivre l’ordre de service et assure le suivi quotidien avec le bureau d’études.',
    roleDrenAppuiTechnique: 'Dépêche DIES & URSE pour contrôler fondations, chaînages, tôles 35–45/100e et pente rampe PMR (< 5–8%).',
    roleCgdesVeille: 'Veille citoyenne quotidienne : alerte immédiatement Mairie et DREN en cas d’arrêt chantier ou malfaçon.',
    pointVigilance: 'Droit de veto technique : la DREN bloque toute non-conformité structurelle.'
  },
  {
    etapeNum: 5,
    phase: 'Réception & Paiement des Décomptes',
    roleCommuneMaitreOuvrage: 'Prononce la réception provisoire/définitive et ordonne le paiement des décomptes au Trésor.',
    roleDrenAppuiTechnique: 'Cosigne obligatoirement les PV d’attachement et de réception technique (condition sine qua non du paiement).',
    roleCgdesVeille: 'Vérifie la livraison effective des 25 tables-bancs, tableau 4×1,2m et latrines VIP séparées.',
    pointVigilance: 'Paiement bloqué sans cosignature technique DREN/DIES et vérification rampe PMR + WASH.'
  },
  {
    etapeNum: 6,
    phase: 'Mise en Service & Maintenance Durable',
    roleCommuneMaitreOuvrage: 'Assure l’entretien courant des ouvrages inscrits au patrimoine communal.',
    roleDrenAppuiTechnique: 'Affecte le directeur et les enseignants et dote l’école en manuels & guides pédagogiques.',
    roleCgdesVeille: 'Exécute l’entretien courant et tient le cahier de caisse des subventions FCSE/ANFICT.',
    pointVigilance: 'Justification des subventions conditionnant l’éligibilité de l’année N+1.'
  }
];

export const EPAS_DETAILED_PROFILES: CamosEpaAgencyProfile[] = [
  {
    id: 'EPA-FAFPA',
    sigle: 'FAFPA',
    nomComplet: 'Fonds d’Appui à la Formation Professionnelle et à l’Apprentissage',
    tutelle: 'EFTP / Emploi (Appui CAMOS & LuxDev)',
    missionPsef: 'Financer la formation qualifiante, l’apprentissage dual et l’insertion économique des jeunes.',
    chiffreCle: '68,5% taux insertion · 45 CFP ciblés',
    tauxPerformancePct: 82,
    defiPrincipal: 'Adéquation rapide des référentiels métiers aux besoins ruraux (agro-pastoral, solaire, BTP).',
    solutionEnCours: 'Co-construction des cursus avec chambres de métiers et kits d’installation jeunes.'
  },
  {
    id: 'EPA-ENI',
    sigle: 'ENI (11 Écoles)',
    nomComplet: 'Écoles Normales d’Instituteurs du Niger',
    tutelle: 'MEN · Direction Formation Initiale & Continue (DFIC)',
    missionPsef: 'Assurer la formation initiale certifiante des futurs enseignants du préscolaire et primaire.',
    chiffreCle: '4 500 élèves-maîtres / an · Réforme curriculaire',
    tauxPerformancePct: 80,
    defiPrincipal: 'Capacité d’accueil internats & renouvellement formateurs en pédagogie bilingue / ESU.',
    solutionEnCours: 'Appui FCSE (AFD) pour réhabilitation des campus ENI et modules ESU obligatoires.'
  },
  {
    id: 'EPA-CNAFA',
    sigle: 'CNAFA',
    nomComplet: 'Centre National d’Alphabétisation et de Formation des Adultes',
    tutelle: 'MEN · DGAENF (Appui DDC Suisse)',
    missionPsef: 'Promouvoir l’alphabétisation fonctionnelle, les classes passerelles et les langues nationales.',
    chiffreCle: '1 240 centres AENF · 5 langues nationales codifiées',
    tauxPerformancePct: 78,
    defiPrincipal: 'Disponibilité continue des livrets didactiques en langues nationales dans les villages isolés.',
    solutionEnCours: 'Fonds dédiés DDC Suisse & impression décentralisée de livrets bilingues.'
  },
  {
    id: 'EPA-UNN',
    sigle: 'UNN & 4 Écoles Ingénieurs',
    nomComplet: 'Université Numérique du Niger, ESSN, Polytech Maradi, ENPG, ENISE & Prépa EMIG',
    tutelle: 'MESRI/T',
    missionPsef: 'Désengorger les amphithéâtres par le numérique et former des ingénieurs dans les secteurs souverains.',
    chiffreCle: '42 800 étudiants UNN · 26 projets recherche · 4 pôles',
    tauxPerformancePct: 84,
    defiPrincipal: 'Bande passante inter-campus régionaux et interconnexion statistique des écoles spécialisées.',
    solutionEnCours: 'Studios pédagogiques régionaux + intégration directe via e-Portail CAMOS.'
  },
  {
    id: 'EPA-ANAQ',
    sigle: 'ANAQ-Sup & ANAB',
    nomComplet: 'Agence Nationale d’Assurance Qualité & Agence Nationale des Bourses',
    tutelle: 'MESRI/T',
    missionPsef: 'Accréditer les offres LMD (publiques/privées) et rationaliser les bourses d’études vers les STEM.',
    chiffreCle: '74% programmes accrédités · Numérisation bourses ANAB',
    tauxPerformancePct: 81,
    defiPrincipal: 'Mise à niveau des établissements privés du supérieur et ciblage social optimal des allocations.',
    solutionEnCours: 'Opérationnalisation complète du conseil scientifique ANAQ-Sup & registre biométrique ANAB.'
  }
];

export const SIGMAP_DAO_CHECKLIST_ITEMS: {
  id: string;
  code: string;
  libelle: string;
  validiteOuSeuil: string;
  phase: 'RECEVABILITE' | 'GARANTIE' | 'CONTROLE_RECOURS';
}[] = [
  { id: 'CHK-1', code: 'ARF', libelle: 'Attestation de Régularité Fiscale à jour', validiteOuSeuil: '< 3 mois', phase: 'RECEVABILITE' },
  { id: 'CHK-2', code: 'CNSS', libelle: 'Attestation de Cotisation Sociale CNSS', validiteOuSeuil: '< 3 mois', phase: 'RECEVABILITE' },
  { id: 'CHK-3', code: 'NON-FAILLITE', libelle: 'Attestation de Non-Faillite / Liquidation', validiteOuSeuil: '< 3 mois', phase: 'RECEVABILITE' },
  { id: 'CHK-4', code: 'RCCM / NIF', libelle: 'Registre Commerce (RCCM) & Numéro Identification Fiscale (NIF)', validiteOuSeuil: 'Conforme DAO', phase: 'RECEVABILITE' },
  { id: 'CHK-5', code: 'CAUT-SOUM', libelle: 'Caution Bancaire de Soumission (AOO / seuils supérieurs)', validiteOuSeuil: '1% à 2% offre', phase: 'GARANTIE' },
  { id: 'CHK-6', code: 'AVANCE-100', libelle: 'Caution Bancaire 100% pour Avance de Démarrage', validiteOuSeuil: '100% avance', phase: 'GARANTIE' },
  { id: 'CHK-7', code: 'COA + ANO', libelle: 'Rapport Commission Ouverture/Évaluation (COA) + ANO PTF & DGCMP', validiteOuSeuil: 'Seuils SIGMAP', phase: 'CONTROLE_RECOURS' },
  { id: 'CHK-8', code: 'ARCOP-CRD', libelle: 'Respect délai recours gracieux (5 j ouvrés) & Comité Différends ARCOP', validiteOuSeuil: '5 jours ouvrés', phase: 'CONTROLE_RECOURS' }
];

const INITIAL_PROTOCOLS: CamosInterministerialProtocol[] = [
  {
    id: 'PROT-2026-01',
    reference: 'PRIM/CAMOS-PROT/2026-01',
    titre: 'Pacte Tripartite Assainissement Fichier Solde & Intégration Contractuels (10 000 postes)',
    ministeresImpliques: ['MEN (DRH)', 'MFPTE (DGFP)', 'MFIN (DGB / Solde)', 'Primature CAMOS'],
    objectifOperationnel: 'Ramener le délai de mandatement de 34 à 21 jours et supprimer 100% des écarts de solde.',
    statut: 'SIGNE_ACTIF',
    avancementPct: 84,
    echeance: '2027-01-31',
    engagementsCles: [
      'Échange mensuel automatisé SFTP Solde ↔ SIGEA-DRH',
      'Apurement immédiat des 342 arrêtés en instance en Commission Paritaire',
      'Priorisation des affectations contractuels vers Tillabéri (61:1) et Tahoua (59:1)'
    ],
    signatairesValides: ['MFPTE (DGFP)', 'MFIN (DGB)', 'MEN (SG/DRH)', 'CAMOS Primature'],
    dateMiseAJour: '2026-12-04'
  },
  {
    id: 'PROT-2026-02',
    reference: 'PRIM/CAMOS-PROT/2026-02',
    titre: 'Protocole DIES–ANFICT–Communes sur Cosignature Réceptions 63m² & Norme PMR',
    ministeresImpliques: ['MEN (DIES / 8 DREN)', 'Intérieur / ANFICT', '266 Communes', 'Équipement'],
    objectifOperationnel: 'Garantir 100% de salles conformes (63m², rampe PMR < 8%, VIP WASH) et lever les retards de paiement.',
    statut: 'SIGNE_ACTIF',
    avancementPct: 76,
    echeance: '2027-03-15',
    engagementsCles: [
      'Visas techniques DREN dématérialisés sous 5 jours après demande du Maire',
      'Application du modèle BTC autorisé en zones enclavées (Agadez, Nord-Tahoua)',
      'Contrôle citoyen CGDES joint au PV de réception provisoire'
    ],
    signatairesValides: ['ANFICT', 'MEN (DIES)', 'CAMOS Primature'],
    dateMiseAJour: '2026-12-05'
  },
  {
    id: 'PROT-2026-03',
    reference: 'PRIM/CAMOS-PROT/2026-03',
    titre: 'Convention Interministérielle Prise en Charge Globale Élèves PDI & Jeunes Déscolarisés',
    ministeresImpliques: ['MEN (Cellule ESU)', 'MASPFPE (Action Sociale)', 'MSP (Santé)', 'MJCAS (CPJ)'],
    objectifOperationnel: 'Connecter 100% des centres sociaux, CSI et CPJ/MJC aux alertes ESU de SIGEA-MEN via e-Portail.',
    statut: 'EN_NEGOCIATION',
    avancementPct: 62,
    echeance: '2027-01-20',
    engagementsCles: [
      'Traitement sous 48h des fiches de référencement psycho-social et sanitaire PDI',
      'Passerelle automatique jeunes déscolarisés AENF vers les 92 CPJ/MJC du MJCAS',
      'Couverture vaccinale et visites médicales trimestrielles en écoles d’accueil'
    ],
    signatairesValides: ['MEN (ESU)', 'CAMOS Primature'],
    dateMiseAJour: '2026-12-06'
  },
  {
    id: 'PROT-2026-04',
    reference: 'PRIM/CAMOS-PROT/2026-04',
    titre: 'Passerelle Recherche–Emploi STEM (4 Écoles Ingénieurs MESRI/T ↔ FAFPA ↔ EFTP)',
    ministeresImpliques: ['MESRI/T', 'MEN / DGEFTP', 'FAFPA', 'MFPTE (Emploi)'],
    objectifOperationnel: 'Aligner les 26 projets de recherche et filières EFTP sur les pôles énergie, souveraineté alimentaire et numérique.',
    statut: 'ARBITRAGE_PRIMATURE',
    avancementPct: 48,
    echeance: '2027-02-28',
    engagementsCles: [
      'Mutualisation des plateaux techniques entre lycées professionnels, CFP et Polytech Maradi / ENISE',
      'Fléchage des bourses ANAB et subventions LuxDev sur les filières prioritaires',
      'Remontée unifiée des taux d’insertion professionnelle à la CAMOS'
    ],
    signatairesValides: ['MESRI/T', 'FAFPA'],
    dateMiseAJour: '2026-12-06'
  }
];

const MEMORY_FALLBACK_STORE = new Map<string, unknown[]>();

function safeLoadStorage<T>(key: string, fallback: T[]): T[] {
  if (typeof localStorage === 'undefined') {
    return (MEMORY_FALLBACK_STORE.get(key) as T[] | undefined) || fallback;
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback silencieux
  }
  return (MEMORY_FALLBACK_STORE.get(key) as T[] | undefined) || fallback;
}

function safeSaveStorage<T>(key: string, list: T[]): void {
  MEMORY_FALLBACK_STORE.set(key, list);
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // quota sécurisé
  }
}

export class CamosGovernanceEnrichmentService {
  // ---------------------------------------------------------------------------
  // 1. PERFORMANCE, DÉFIS & SOLUTIONS DE CHAQUE ACTEUR
  // ---------------------------------------------------------------------------
  static getAllActorPerformances(): CamosActorPerformanceRecord[] {
    return safeLoadStorage<CamosActorPerformanceRecord>(
      STORAGE_ACTOR_PERF,
      INITIAL_ACTOR_PERFORMANCES
    );
  }

  static getPerformanceByLinkedEntity(linkedId: string): CamosActorPerformanceRecord | undefined {
    return this.getAllActorPerformances().find(
      (a) => a.entiteIdLie === linkedId || a.id === linkedId
    );
  }

  static addSolutionForActor(
    actorId: string,
    payload: {
      defiLieId?: string;
      titre: string;
      description: string;
      responsable: string;
      echeance: string;
      gainAttendu: string;
      statut: SolutionStatus;
    },
    user: SIGEAUser
  ): CamosActorPerformanceRecord[] {
    const list = this.getAllActorPerformances();
    const newSol: ActorSolutionItem = {
      id: `SOL-${Date.now().toString(36).toUpperCase()}`,
      defiLieId: payload.defiLieId,
      titre: payload.titre,
      description: payload.description,
      statut: payload.statut,
      responsable: payload.responsable || user.nom,
      echeance: payload.echeance,
      avancementPct:
        payload.statut === 'DEPLOYEE'
          ? 100
          : payload.statut === 'EN_COURS_IMPLEMENTATION'
            ? 45
            : 15,
      gainAttendu: payload.gainAttendu
    };

    const updated = list.map((actor) =>
      actor.id === actorId
        ? {
            ...actor,
            solutionsActives: [newSol, ...actor.solutionsActives]
          }
        : actor
    );
    safeSaveStorage(STORAGE_ACTOR_PERF, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_AJOUT_SOLUTION_ACTEUR',
      entite: 'CAMOS_PERFORMANCE_ACTEURS',
      entiteId: actorId,
      donneesApres: JSON.stringify(newSol),
      statut: 'SUCCES'
    });
    return updated;
  }

  static advanceSolutionProgress(
    actorId: string,
    solutionId: string,
    nextStatus: SolutionStatus,
    nextPct: number,
    user: SIGEAUser
  ): CamosActorPerformanceRecord[] {
    const updated = this.getAllActorPerformances().map((actor) => {
      if (actor.id !== actorId) return actor;
      const sols = actor.solutionsActives.map((s) =>
        s.id === solutionId
          ? {
              ...s,
              statut: nextStatus,
              avancementPct: nextStatus === 'DEPLOYEE' ? 100 : Math.min(99, Math.max(5, nextPct))
            }
          : s
      );
      const avgSolProgress =
        sols.reduce((acc, s) => acc + s.avancementPct, 0) / Math.max(1, sols.length);
      const nextScore = Math.min(98, Math.round(actor.scorePerformanceGlobal * 0.85 + avgSolProgress * 0.15));
      return {
        ...actor,
        scorePerformanceGlobal: nextScore,
        statutPerformance: (nextScore >= 80
          ? 'PERFORMANT'
          : nextScore >= 70
            ? 'VIGILANCE'
            : 'CRITIQUE') as CamosActorPerformanceRecord['statutPerformance'],
        solutionsActives: sols
      };
    });

    safeSaveStorage(STORAGE_ACTOR_PERF, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_PROGRESSION_SOLUTION',
      entite: 'CAMOS_PERFORMANCE_ACTEURS',
      entiteId: `${actorId}:${solutionId}`,
      donneesApres: JSON.stringify({ nextStatus, nextPct }),
      statut: 'SUCCES'
    });
    return updated;
  }

  static addChallengeForActor(
    actorId: string,
    payload: {
      titre: string;
      categorie: ChallengeCategory;
      severite: ActorChallengeItem['severite'];
      impactQuantifie: string;
    },
    user: SIGEAUser
  ): CamosActorPerformanceRecord[] {
    const newCh: ActorChallengeItem = {
      id: `DEF-${Date.now().toString(36).toUpperCase()}`,
      titre: payload.titre,
      categorie: payload.categorie,
      severite: payload.severite,
      impactQuantifie: payload.impactQuantifie,
      dateIdentification: new Date().toISOString().slice(0, 10)
    };
    const updated = this.getAllActorPerformances().map((a) =>
      a.id === actorId ? { ...a, defisMajeurs: [newCh, ...a.defisMajeurs] } : a
    );
    safeSaveStorage(STORAGE_ACTOR_PERF, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_SIGNALEMENT_DEFI_ACTEUR',
      entite: 'CAMOS_PERFORMANCE_ACTEURS',
      entiteId: actorId,
      donneesApres: JSON.stringify(newCh),
      statut: 'SUCCES'
    });
    return updated;
  }

  // ---------------------------------------------------------------------------
  // 2. PROTOCOLES & SALLE D'ÉCHANGES INTERMINISTÉRIELS
  // ---------------------------------------------------------------------------
  static getProtocols(): CamosInterministerialProtocol[] {
    return safeLoadStorage<CamosInterministerialProtocol>(STORAGE_PROTOCOLS, INITIAL_PROTOCOLS);
  }

  static createProtocol(
    payload: {
      titre: string;
      ministeresImpliques: string[];
      objectifOperationnel: string;
      echeance: string;
      engagementInitial: string;
    },
    user: SIGEAUser
  ): CamosInterministerialProtocol[] {
    const list = this.getProtocols();
    const created: CamosInterministerialProtocol = {
      id: `PROT-${Date.now().toString(36).toUpperCase()}`,
      reference: `PRIM/CAMOS-PROT/2026-${(list.length + 1).toString().padStart(2, '0')}`,
      titre: payload.titre,
      ministeresImpliques:
        payload.ministeresImpliques.length > 0
          ? payload.ministeresImpliques
          : ['MEN', 'MFIN', 'CAMOS Primature'],
      objectifOperationnel: payload.objectifOperationnel,
      statut: 'EN_NEGOCIATION',
      avancementPct: 25,
      echeance: payload.echeance,
      engagementsCles: [payload.engagementInitial || 'Suivi conjoint trimestriel en Comité Technique CAMOS'],
      signatairesValides: ['CAMOS Primature'],
      dateMiseAJour: new Date().toISOString().slice(0, 10)
    };
    const updated = [created, ...list];
    safeSaveStorage(STORAGE_PROTOCOLS, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_NOUVEAU_PROTOCOLE_INTERMINISTERIEL',
      entite: 'CAMOS_PROTOCOLES_INTERMINISTERIELS',
      entiteId: created.id,
      donneesApres: JSON.stringify(created),
      statut: 'SUCCES'
    });
    return updated;
  }

  static signOrAdvanceProtocol(
    protocolId: string,
    signatoryName: string,
    user: SIGEAUser
  ): CamosInterministerialProtocol[] {
    const updated = this.getProtocols().map((p) => {
      if (p.id !== protocolId) return p;
      const sigs = p.signatairesValides.includes(signatoryName)
        ? p.signatairesValides
        : [...p.signatairesValides, signatoryName];
      const nextAvancement = Math.min(100, p.avancementPct + 18);
      const nextStatut: CamosInterministerialProtocol['statut'] =
        sigs.length >= Math.max(3, p.ministeresImpliques.length) || nextAvancement >= 75
          ? 'SIGNE_ACTIF'
          : p.statut;
      return {
        ...p,
        signatairesValides: sigs,
        avancementPct: nextAvancement,
        statut: nextStatut,
        dateMiseAJour: new Date().toISOString().slice(0, 10)
      };
    });
    safeSaveStorage(STORAGE_PROTOCOLS, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_VISA_PROTOCOLE_INTERMINISTERIEL',
      entite: 'CAMOS_PROTOCOLES_INTERMINISTERIELS',
      entiteId: protocolId,
      donneesApres: JSON.stringify({ signatoryName }),
      statut: 'SUCCES'
    });
    return updated;
  }

  // ---------------------------------------------------------------------------
  // 3. SIMULATEUR D'ARBITRAGE BUDGÉTAIRE N+1 (BESOINS vs PERFORMANCE ABSORPTION)
  // ---------------------------------------------------------------------------
  static simulateRegionalArbitrageN1(
    poidsBesoinsPct: number,
    poidsPerformancePct: number,
    budgetGlobalMds: number
  ): CamosBudgetArbitrageSimulationRow[] {
    const regions = CamosPrimatureService.getRegionalDrenUrseNodes();
    const sumWeights = Math.max(1, poidsBesoinsPct + poidsPerformancePct);
    const wNeeds = poidsBesoinsPct / sumWeights;
    const wPerf = poidsPerformancePct / sumWeights;

    const rawScores = regions.map((r) => {
      // Score de besoin : paillotes + ratio STR + pression PDI + faible TBS
      const needRaw =
        Math.min(100, (r.paillotesRestantes / 4000) * 45 + (r.ratioStr / 65) * 30 + (r.elevesPdiRefugies / 60000) * 25);
      const perfRaw = r.tauxAbsorptionPct;
      const composite = needRaw * wNeeds + perfRaw * wPerf;
      return { r, needRaw: Number(needRaw.toFixed(1)), composite };
    });

    const totalComposite = rawScores.reduce((acc, item) => acc + item.composite, 0);

    return rawScores.map(({ r, needRaw, composite }) => {
      const targetShare = composite / Math.max(1, totalComposite);
      const proposed = Number((budgetGlobalMds * targetShare).toFixed(1));
      const deltaPct = Number(
        (((proposed - r.dotationFcseMds) / Math.max(0.1, r.dotationFcseMds)) * 100).toFixed(1)
      );
      const motif =
        r.tauxAbsorptionPct < 75
          ? 'Ajustement vigilance absorption (< 75%) compensé par vulnérabilité ESU/enclave'
          : r.elevesPdiRefugies > 25000
            ? 'Bonification urgence ESU (élèves PDI) + déficit paillotes'
            : deltaPct > 0
              ? 'Prime performance d’absorption (> 82%) & justification CGDES'
              : 'Équilibre budgétaire maintenu selon dotation par élève';

      return {
        regionCode: r.code,
        regionNom: r.nom,
        dotationActuelleMds: r.dotationFcseMds,
        scoreBesoinPct: needRaw,
        tauxAbsorptionPct: r.tauxAbsorptionPct,
        ajustementPct: deltaPct,
        enveloppeProposeeN1Mds: proposed,
        motifArbitrage: motif
      };
    });
  }

  // ---------------------------------------------------------------------------
  // 4. CALCULATEUR DE SUBVENTION DIRECTE CGDES (30% FIXE + 50% EFFECTIFS + 20% BONUS)
  // ---------------------------------------------------------------------------
  static computeCgdesSubsidyFormula(input: {
    elevesInscrits: number;
    tauxFillesPct: number;
    distanceKm: number;
    elevesPdi: number;
    paeValide: boolean;
  }) {
    if (!input.paeValide) {
      return {
        eligible: false,
        partFixeSocle: 0,
        partVariableEffectifs: 0,
        partBonificationEquite: 0,
        plafondFederation5Pct: 0,
        montantTotalFcfa: 0
      };
    }
    const partFixeSocle = 350000; // ~30% socle de base incompressible
    const partVariableEffectifs = Math.round(input.elevesInscrits * 1850); // ~50% au prorata SIGE
    let bonus = 0;
    if (input.tauxFillesPct >= 48) bonus += 120000;
    if (input.distanceKm >= 40) bonus += 160000;
    if (input.elevesPdi >= 20) bonus += 180000;
    const total = partFixeSocle + partVariableEffectifs + bonus;
    const plafondFederation5Pct = Math.round(total * 0.05);

    return {
      eligible: true,
      partFixeSocle,
      partVariableEffectifs,
      partBonificationEquite: bonus,
      plafondFederation5Pct,
      montantTotalFcfa: total
    };
  }
}
