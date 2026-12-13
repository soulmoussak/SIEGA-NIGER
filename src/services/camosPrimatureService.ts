/**
 * SIGEA-MEN Niger V5.0 — Service Métier Intégré CAMOS (Primature)
 * Cellule d'Appui à la Mise en Œuvre et de Suivi du Programme Sectoriel de l'Éducation et de la Formation (PSEF / PTSEF)
 * & Coordination du Fonds Commun Sectoriel de l'Éducation (FCSE)
 *
 * Centralise :
 * - Pilotage Multi-Niveaux : Primature/Cabinet Ministre -> 6 Ministères/EPA -> 8 DREN/URSE -> 67 DDEP -> 266 Communes ANFICT -> Villages/CGDES
 * - Suivi des 8 Bailleurs PTF du FCSE (GPE/PME, UNICEF, UE, AFD, LuxDev, Suisse DDC, Norvège, Canada)
 * - Clés de Péréquation ANFICT & Normes Techniques Salles de Classe (63 m², PMR, WASH)
 * - Passation des Marchés SIGMAP/ARCOP & Chaînes d'Approbation eGov avec traçabilité WORM SHA-256
 * - Matrice Unifiée 360° des KPIs de tous les modules SIGEA en 1 clic
 */

import { SIGEAUser } from '../types/sigea';
import { CrossModuleAnalyticsService } from './crossModuleAnalyticsService';
import { PilotageTransversalService } from './pilotageTransversalService';
import { VeilleIntelligenceService } from './veilleIntelligenceService';
import { EsuReferralStorageService } from './esuReferralStorageService';
import { CentralDataRegistryService } from './centralDataRegistryService';
import { AuditLogger } from './auditLogger';
import { DocumentExportService } from './documentExport';
import { MinisterialPdfExportService } from '../utils/ministerialPdfExport';
import { CamosCentralDbService } from './camosCentralDbService';
import { DAFDataService } from './dafDataService';
import { ExamensDataService } from './examensDataService';
import { CarteBiometriqueService } from './carteBiometriqueService';
import { CantinesDataService } from './cantinesDataService';
import { LogistiqueDataService } from './logistiqueDataService';
import { CamosMealService } from './camosMealService';

export type CamosLevelFilter =
  | 'TOUS'
  | 'CABINET_PRIMATURE'
  | 'MINISTERE_EPA'
  | 'DREN_URSE'
  | 'COMMUNE_ANFICT'
  | 'VILLAGE_CGDES';

export type CamosApprovalStatus =
  | 'BROUILLON'
  | 'VERIFICATION_URSE_DREN'
  | 'VISA_CAMOS_PRIMATURE'
  | 'ANO_PTF_DGCMP'
  | 'AUTORISE_TRESOR_ANFICT'
  | 'EXECUTE'
  | 'REVISION_DEMANDEE';

export interface CamosMinistrySector {
  id: string;
  sigle: string;
  nomComplet: string;
  categorie: 'EDUCATION_BASE' | 'SECONDAIRE_FP' | 'SUPERIEUR_RECHERCHE' | 'JEUNESSE_SPORTS' | 'APPUI_TRANSVERSAL' | 'FINANCES_TRESOR';
  ministreTutelle: string;
  budgetAlloueMdsFcfa: number;
  tauxExecutionPct: number;
  programmesCles: string[];
  agencesEtEpa: string[];
  indicateursCles: { label: string; valeur: string; cible: string; statut: 'OPTIMAL' | 'VIGILANCE' | 'CRITIQUE' }[];
  missionCamos: string;
  colorHex: string;
}

export interface FcsePartnerRecord {
  id: string;
  sigle: string;
  nom: string;
  roleSpecifique: string;
  typeContribution: 'DON_FCSE' | 'APPUI_BUDGETAIRE_SECTORIEL' | 'COFINANCEMENT_TECHNIQUE';
  engagementMdsFcfa: number;
  decaisseMdsFcfa: number;
  reliquatMdsFcfa: number;
  tauxDecaissementPct: number;
  ildAssocies: string[];
  seuilConditionnalitePct: number;
  prochaineTrancheStatut: 'DEBLOQUEE' | 'CONDITIONNELLE_75' | 'SOUS_REVUE_RSF';
  missionPartenaire: string;
  objectifPrioritaire: string;
  colorHex: string;
}

export interface FcseAuditTrack {
  id: string;
  typeAudit: string;
  organeControle: string;
  periodicite: string;
  dernierRapportDate: string;
  statutConformite: 'CERTIFIE_SANS_RESERVE' | 'SUIVI_RECOMMANDATIONS' | 'ALERTE_INELIGIBLE';
  depensesIneligiblesFcfa: number;
  tauxApurementPct: number;
  observations: string;
}

export interface CamosRegionDrenUrseNode {
  code: string;
  nom: string;
  urseResponsable: string;
  coordonnees3D: { x: number; z: number };
  dotationFcseMds: number;
  tauxAbsorptionPct: number;
  executionPhysiquePct: number;
  tbsPrimairePct: number;
  indicePariteIpg: number;
  ratioStr: number;
  paillotesRestantes: number;
  ecolesTotales: number;
  communesCouvertes: number;
  cgdesActifs: number;
  elevesPdiRefugies: number;
  ecolesRisqueEsu: number;
  statutSige: 'A_JOUR' | 'RETARD_MINEUR' | 'VIGILANCE_CRISE';
}

export interface CamosCommuneAnfictRecord {
  codeCommune: string;
  commune: string;
  departement: string;
  regionCode: string;
  regionNom: string;
  maireOuAdministrateur: string;
  scorePerequation: number; // Pondération 45% paillotes, 28% pop 7-12 ans, 17% pauvreté, 10% perf
  poidsPaillotesPct: number;
  poidsPop712Pct: number;
  poidsPauvretePct: number;
  poidsPerformancePct: number;
  allocationAnfictFcfa: number;
  sallesDurProgrammees: number;
  sallesDurLivrees: number;
  modeConstruction: 'CLASSIQUE' | 'BTC_TERRE_COMPRIMEE' | 'MIXTE';
  conformiteNorme63m2: boolean;
  rampePmrConforme: boolean;
  latrinesVipBlocs: number;
  cgdesFederes: number;
  tauxJustificationCgdesPct: number;
  enRotationSeuil: boolean;
}

export interface CamosVillageSchoolRecord {
  id: string;
  village: string;
  hameauOuCampement: string;
  commune: string;
  departement: string;
  regionCode: string;
  regionNom: string;
  nomEcole: string;
  typeUnite: 'ECOLE_PRIMAIRE' | 'CEG_PROXIMITE' | 'ECOLE_NOMADE' | 'CENTRE_ETAPE_AENF';
  distanceChefLieuKm: number;
  elevesInscrits: number;
  fillesPct: number;
  elevesPdi: number;
  enseignantsActifs: number;
  sallesEnDur: number;
  classesPaillotes: number;
  cantineActive: boolean;
  forageWash: boolean;
  kitSolaire: boolean;
  subventionCgdesFcfa: number;
  paeValide: boolean;
  statutUrgence: 'NORMAL' | 'ENCLAVE_CRITIQUE' | 'ZONE_ESU_VIGILANCE';
  coordonneesGps: string;
}

export interface CamosApprovalChainItem {
  id: string;
  reference: string;
  titre: string;
  categorie: 'MARCHE_SIGMAP' | 'DELEGATION_DREN' | 'CONVENTION_ANFICT' | 'PROGRAMMATION_PAA_PAP' | 'DECAISSEMENT_FCSE';
  procedureType: 'AOO' | 'DP' | 'COTATION' | 'AMI' | 'DELEGATION_CREDIT' | 'CONVENTION_MAIRIE';
  entiteInitiatrice: string;
  ministereOuRegion: string;
  montantFcfa: number;
  stepIndex: number; // 0..4
  etapes: string[];
  statut: CamosApprovalStatus;
  dossiersJoints: string[];
  dateSoumission: string;
  echeanceValidation: string;
  commentaireActuel: string;
  hashWorm: string;
}

export interface CamosCrossModuleKpiRow {
  id: string;
  moduleId: string;
  moduleNom: string;
  niveauCible: CamosLevelFilter;
  acteurSource: string;
  indicateur: string;
  valeurActuelle: string;
  ciblePsef: string;
  tauxAtteintePct: number;
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  statut: 'OPTIMAL' | 'VIGILANCE' | 'CRITIQUE';
  commentaireCamos: string;
}

const STORAGE_KEYS = {
  APPROVALS: 'SIGEA_CAMOS_APPROVALS_V5',
  VILLAGES: 'SIGEA_CAMOS_VILLAGES_V5'
} as const;

const INITIAL_MINISTRIES: CamosMinistrySector[] = [
  {
    id: 'MIN-MEN-BASE',
    sigle: 'MEN / Éducation de Base',
    nomComplet: 'Ministère de l\'Éducation Nationale (Préscolaire, Primaire, Base 2 & AENF)',
    categorie: 'EDUCATION_BASE',
    ministreTutelle: 'Ministre de l\'Éducation Nationale (Cabinet · SG · DGE · DGAENF)',
    budgetAlloueMdsFcfa: 184.6,
    tauxExecutionPct: 82.4,
    programmesCles: [
      'Préscolaire communautaire & classes d\'éveil',
      'Cycle Primaire Universel & Zéro Paillote (48 500 salles dur / 18 200 paillotes)',
      'Base 2 (Collèges CEG de proximité & rétention filles)',
      'Alphabétisation, Éducation Non Formelle & Langues Nationales (CNAFA)'
    ],
    agencesEtEpa: ['DGE', 'DGAENF', 'CNAFA', 'ENI (Écoles Normales d\'Instituteurs)', 'INSPECTION GÉNÉRALE'],
    indicateursCles: [
      { label: 'TBS Primaire National', valeur: '78.4%', cible: '85.0%', statut: 'VIGILANCE' },
      { label: 'Indice Parité F/G Primaire', valeur: '0.99', cible: '1.00', statut: 'OPTIMAL' },
      { label: 'Ratio Élèves / Maître', valeur: '56:1', cible: '40:1', statut: 'CRITIQUE' },
      { label: 'Part budget FCSE exécuté', valeur: '81.6%', cible: '80.0%', statut: 'OPTIMAL' }
    ],
    missionCamos: 'Consolidation PAA/PAP, suivi des réformes PSEF, désenclavement rural & coordination CNAFA/ENI.',
    colorHex: '#0D8738'
  },
  {
    id: 'MIN-SEC-FP',
    sigle: 'Enseignement Secondaire & EFTP',
    nomComplet: 'Enseignement Secondaire Général, Technique et Formation Professionnelle',
    categorie: 'SECONDAIRE_FP',
    ministreTutelle: 'Directions Générales Enseignement Secondaire & EFTP',
    budgetAlloueMdsFcfa: 68.4,
    tauxExecutionPct: 77.9,
    programmesCles: [
      'Lycées d\'enseignement général & pôles scientifiques',
      'Centres de Formation Professionnelle (CFP) & lycées techniques',
      'Apprentissage dual et insertion agro-sylvo-pastorale & artisanat',
      'Réhabilitation des plateaux techniques & laboratoires'
    ],
    agencesEtEpa: ['DGES', 'DGEFTP', 'FAFPA (Fonds Appui Formation Prof. & Apprentissage)', 'DEXCO'],
    indicateursCles: [
      { label: 'Taux transition Primaire→Collège', valeur: '61.8%', cible: '72.0%', statut: 'VIGILANCE' },
      { label: 'Apprenants EFTP & CFP', valeur: '64 200', cible: '80 000', statut: 'VIGILANCE' },
      { label: 'Taux insertion sortants FAFPA', valeur: '68.5%', cible: '75.0%', statut: 'OPTIMAL' },
      { label: 'Laboratoires scientifiques équipés', valeur: '54%', cible: '75%', statut: 'CRITIQUE' }
    ],
    missionCamos: 'Adéquation formation-emploi, articulation FAFPA/PTSEF et suivi des dotations d\'équipements techniques.',
    colorHex: '#D97706'
  },
  {
    id: 'MIN-MESRIT',
    sigle: 'MESRI/T (Supérieur & Recherche)',
    nomComplet: 'Ministère de l\'Enseignement Supérieur, de la Recherche et de l\'Innovation Technologique',
    categorie: 'SUPERIEUR_RECHERCHE',
    ministreTutelle: 'Cabinet MESRI/T · Conférence des Recteurs',
    budgetAlloueMdsFcfa: 54.2,
    tauxExecutionPct: 84.1,
    programmesCles: [
      'Réforme LMD & Assurance Qualité (ANAQ-Sup)',
      'Université Numérique du Niger (UNN) & télé-enseignement national',
      '4 Nouvelles Écoles d\'Ingénieurs (ESSN, Polytech Maradi, ENPG, ENISE) + Prépa EMIG',
      '26 Projets de Recherche Compétitifs & Bourses ANAB'
    ],
    agencesEtEpa: ['UNN', 'ANAQ-Sup', 'ANAB (Bourses)', 'ESSN', 'Polytech Maradi', 'ENPG', 'ENISE', 'EMIG'],
    indicateursCles: [
      { label: 'Programmes accrédités ANAQ-Sup', valeur: '74%', cible: '90%', statut: 'VIGILANCE' },
      { label: 'Étudiants en STEM & Ingénieurs', valeur: '28.4%', cible: '35.0%', statut: 'VIGILANCE' },
      { label: 'Projets Recherche actifs financés', valeur: '26 / 26', cible: '26', statut: 'OPTIMAL' },
      { label: 'Étudiants connectés UNN', valeur: '42 800', cible: '50 000', statut: 'OPTIMAL' }
    ],
    missionCamos: 'Suivi PTSEF enseignement supérieur, montée en puissance des écoles d\'ingénieurs et gouvernance bourses ANAB.',
    colorHex: '#2563EB'
  },
  {
    id: 'MIN-MJCAS',
    sigle: 'MJCAS (Jeunesse & Sports)',
    nomComplet: 'Ministère de la Jeunesse, de la Culture, des Arts et des Sports',
    categorie: 'JEUNESSE_SPORTS',
    ministreTutelle: 'Cabinet MJCAS · Directions Jeunesse & Sport Scolaire',
    budgetAlloueMdsFcfa: 19.8,
    tauxExecutionPct: 73.5,
    programmesCles: [
      'Centres de Promotion des Jeunes (CPJ) & Foyers de Jeunes',
      'Maisons des Jeunes et de la Culture (MJC) dans les 8 régions',
      'Insertion socio-économique des jeunes déscolarisés',
      'Championnats Nationaux de Sport Scolaire & Culture'
    ],
    agencesEtEpa: ['CPJ', 'MJC', 'FENASSCO (Sport Scolaire)', 'Fonds Insertion Jeunes'],
    indicateursCles: [
      { label: 'CPJ & MJC opérationnels', valeur: '78 / 92', cible: '92', statut: 'VIGILANCE' },
      { label: 'Jeunes formés insertion / an', valeur: '14 600', cible: '18 000', statut: 'VIGILANCE' },
      { label: 'Écoles participant sport scolaire', valeur: '62%', cible: '80%', statut: 'VIGILANCE' },
      { label: 'Exécution budgétaire MJCAS', valeur: '73.5%', cible: '80%', statut: 'VIGILANCE' }
    ],
    missionCamos: 'Articulation éducation non-formelle/jeunesse, suivi des infrastructures socio-éducatives et insertion post-primaire.',
    colorHex: '#9333EA'
  },
  {
    id: 'MIN-MFPTE',
    sigle: 'MFPTE (Appui Transversal RH)',
    nomComplet: 'Ministère de la Fonction Publique, du Travail et de l\'Emploi',
    categorie: 'APPUI_TRANSVERSAL',
    ministreTutelle: 'Cabinet MFPTE · Direction Générale Fonction Publique',
    budgetAlloueMdsFcfa: 11.5,
    tauxExecutionPct: 88.2,
    programmesCles: [
      'Intégration progressive des enseignants contractuels dans la fonction publique',
      'Assainissement & interopérabilité Fichier Solde (MFPTE ↔ Finances ↔ DRH MEN)',
      'Dialogue social avec les syndicats de l\'éducation & prévention crises',
      'Régulation juridique des contrats d\'apprentissage et travail décent'
    ],
    agencesEtEpa: ['DGFP', 'Direction Travail & Apprentissage', 'Commission Paritaire Éducation'],
    indicateursCles: [
      { label: 'Contractuels intégrés (2024-2026)', valeur: '8 450', cible: '10 000', statut: 'OPTIMAL' },
      { label: 'Fiabilité Fichier Solde croisé', valeur: '97.8%', cible: '99.5%', statut: 'OPTIMAL' },
      { label: 'Accords dialogue social honorés', valeur: '91%', cible: '100%', statut: 'OPTIMAL' },
      { label: 'Délai moyen mandatement recrue', valeur: '34 jours', cible: '30 jours', statut: 'VIGILANCE' }
    ],
    missionCamos: 'Coordination interministérielle sur la masse salariale enseignante, résorption de la contractualisation et paix scolaire.',
    colorHex: '#0F766E'
  },
  {
    id: 'MIN-MFIN',
    sigle: 'Ministère des Finances & BCEAO',
    nomComplet: 'Ministère des Finances (DGB, DGTCP, Trésoreries Régionales) & Comptes BCEAO FCSE',
    categorie: 'FINANCES_TRESOR',
    ministreTutelle: 'Cabinet MFIN · DGB · DGTCP · DGCMP',
    budgetAlloueMdsFcfa: 312.0,
    tauxExecutionPct: 84.7,
    programmesCles: [
      'Gestion des comptes dédiés FCSE à la BCEAO et au Trésor Public',
      'Vérification de la règle d\'additionnalité des financements État',
      'Délégations de crédits aux 8 DREN via Trésoreries Régionales (> 80%)',
      'Production des Rapports de Suivi Financier (RSF) trimestriels & semestriels'
    ],
    agencesEtEpa: ['DGB', 'DGTCP', 'DGCMP', 'ARCOP', 'BCEAO Comptes FCSE'],
    indicateursCles: [
      { label: 'Part budget État allouée Éducation', valeur: '21.4%', cible: '22.0%', statut: 'OPTIMAL' },
      { label: 'Crédits déconcentrés DREN/Communes', valeur: '82.1%', cible: '80.0%', statut: 'OPTIMAL' },
      { label: 'Délai rapprochement RSF BCEAO', valeur: 'J+14', cible: 'J+15', statut: 'OPTIMAL' },
      { label: 'Additionnalité budgétaire État', valeur: '+4.8%', cible: '> 0%', statut: 'OPTIMAL' }
    ],
    missionCamos: 'Fluidification chaîne de la dépense LOLF, suivi des décaissements FCSE BCEAO et préparation des revues financières PTF.',
    colorHex: '#B45309'
  }
];

const INITIAL_FCSE_PARTNERS: FcsePartnerRecord[] = [
  {
    id: 'PTF-GPE',
    sigle: 'GPE / PME',
    nom: 'Partenariat Mondial pour l\'Éducation',
    roleSpecifique: 'Financement principal du FCSE & Appui à la transformation systémique',
    typeContribution: 'DON_FCSE',
    engagementMdsFcfa: 42.5,
    decaisseMdsFcfa: 34.8,
    reliquatMdsFcfa: 7.7,
    tauxDecaissementPct: 81.9,
    ildAssocies: ['ILD-1 : Déploiement ciblé enseignants zones rurales', 'ILD-2 : Réduction paillotes & qualité apprentissages'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'DEBLOQUEE',
    missionPartenaire: 'Soutenir l\'accès universel de qualité, l\'équité filles/garçons et l\'efficacité du pilotage sectoriel.',
    objectifPrioritaire: 'Résorber le déficit enseignants ruraux et améliorer le score d\'apprentissage lecture/mathématiques.',
    colorHex: '#0D8738'
  },
  {
    id: 'PTF-UNICEF',
    sigle: 'UNICEF',
    nom: 'Fonds des Nations Unies pour l\'Enfance',
    roleSpecifique: 'Agent Partenaire GPE & Chef de file des PTF Éducation',
    typeContribution: 'DON_FCSE',
    engagementMdsFcfa: 18.4,
    decaisseMdsFcfa: 16.2,
    reliquatMdsFcfa: 2.2,
    tauxDecaissementPct: 88.0,
    ildAssocies: ['ILD-3 : Scolarisation filles & zones d\'urgence ESU', 'ILD-4 : Collecte SIGE / Annuaire Statistique dans les délais'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'DEBLOQUEE',
    missionPartenaire: 'Coordination technique des PTF, supervision fiduciaire agent partenaire et protection/ESU en zones de crise.',
    objectifPrioritaire: '100% continuité éducative PDI/réfugiés, kits ESU et fiabilisation des données SIGE.',
    colorHex: '#0284C7'
  },
  {
    id: 'PTF-AFD',
    sigle: 'AFD',
    nom: 'Agence Française de Développement',
    roleSpecifique: 'Bailleur majeur du FCSE — Infrastructures, Collèges & Formation Maîtres',
    typeContribution: 'DON_FCSE',
    engagementMdsFcfa: 26.0,
    decaisseMdsFcfa: 19.8,
    reliquatMdsFcfa: 6.2,
    tauxDecaissementPct: 76.2,
    ildAssocies: ['ILD-5 : Fonctionnement des ENI & formation initiale', 'ILD-6 : Construction salles en dur normes 63 m²'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'DEBLOQUEE',
    missionPartenaire: 'Renforcer le premier cycle secondaire (Base 2), la formation des enseignants et l\'infrastructure durable.',
    objectifPrioritaire: 'Augmenter le taux d\'achèvement au collège et moderniser la carte des ENI.',
    colorHex: '#2563EB'
  },
  {
    id: 'PTF-UE',
    sigle: 'Union Européenne',
    nom: 'Délégation de l\'Union Européenne au Niger',
    roleSpecifique: 'Appui Gouvernance Sectorielle, ANFICT & Résilience Sahel',
    typeContribution: 'APPUI_BUDGETAIRE_SECTORIEL',
    engagementMdsFcfa: 24.5,
    decaisseMdsFcfa: 18.1,
    reliquatMdsFcfa: 6.4,
    tauxDecaissementPct: 73.9,
    ildAssocies: ['ILD-7 : Transparence financière & audits RSF BCEAO', 'ILD-8 : Péréquation ANFICT Sous-Guichet Éducation'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'CONDITIONNELLE_75',
    missionPartenaire: 'Appuyer la décentralisation éducative communale, l\'additionnalité budgétaire et la reddition des comptes.',
    objectifPrioritaire: 'Atteindre >= 75% d\'absorption déconcentrée avant déclenchement de la tranche fixe/variable T4.',
    colorHex: '#4F46E5'
  },
  {
    id: 'PTF-LUXDEV',
    sigle: 'LuxDev',
    nom: 'Coopération Luxembourgeoise au Développement',
    roleSpecifique: 'Formation Professionnelle (EFTP), FAFPA & Emploi des Jeunes',
    typeContribution: 'COFINANCEMENT_TECHNIQUE',
    engagementMdsFcfa: 14.2,
    decaisseMdsFcfa: 11.9,
    reliquatMdsFcfa: 2.3,
    tauxDecaissementPct: 83.8,
    ildAssocies: ['ILD-9 : Insertion jeunes CFP & qualité apprentissage FAFPA'],
    seuilConditionnalitePct: 70,
    prochaineTrancheStatut: 'DEBLOQUEE',
    missionPartenaire: 'Développer l\'EFTP de proximité, l\'ingénierie de formation et l\'insertion économique des jeunes.',
    objectifPrioritaire: 'Connecter 45 CFP aux bassins économiques locaux avec équipement des ateliers.',
    colorHex: '#0D9488'
  },
  {
    id: 'PTF-DDC',
    sigle: 'DDC Suisse',
    nom: 'Direction du Développement et de la Coopération (Suisse)',
    roleSpecifique: 'Alphabétisation, Langues Nationales (CNAFA) & Décentralisation CGDES',
    typeContribution: 'DON_FCSE',
    engagementMdsFcfa: 11.8,
    decaisseMdsFcfa: 9.7,
    reliquatMdsFcfa: 2.1,
    tauxDecaissementPct: 82.2,
    ildAssocies: ['ILD-10 : Gestion participative CGDES & reddition de comptes locale'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'DEBLOQUEE',
    missionPartenaire: 'Renforcer les compétences de base en langues nationales et l\'autonomie de gestion des CGDES.',
    objectifPrioritaire: '90% des CGDES dotés d\'un PAE validé et justifiant leurs subventions annuelles.',
    colorHex: '#DC2626'
  },
  {
    id: 'PTF-NORVEGE',
    sigle: 'Norvège',
    nom: 'Royaume de Norvège (Norad)',
    roleSpecifique: 'Éducation des Filles, Inclusion & Zones Pastorales/Vulnérables',
    typeContribution: 'DON_FCSE',
    engagementMdsFcfa: 9.4,
    decaisseMdsFcfa: 7.4,
    reliquatMdsFcfa: 2.0,
    tauxDecaissementPct: 78.7,
    ildAssocies: ['ILD-11 : Maintien des jeunes filles au Collège & protection ESU'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'DEBLOQUEE',
    missionPartenaire: 'Réduire les disparités de genre et soutenir la scolarisation en milieu nomade et vulnérable.',
    objectifPrioritaire: 'Garantir l\'accès sécurisé avec latrines séparées VIP et appuis ciblés pour filles.',
    colorHex: '#1D4ED8'
  },
  {
    id: 'PTF-CANADA',
    sigle: 'Canada (AMC)',
    nom: 'Affaires Mondiales Canada',
    roleSpecifique: 'Égalité des Genres, Cantines & Enseignement Supérieur/UNN',
    typeContribution: 'COFINANCEMENT_TECHNIQUE',
    engagementMdsFcfa: 8.6,
    decaisseMdsFcfa: 6.1,
    reliquatMdsFcfa: 2.5,
    tauxDecaissementPct: 70.9,
    ildAssocies: ['ILD-12 : Environnement scolaire sûr et inclusif / cantines locales'],
    seuilConditionnalitePct: 75,
    prochaineTrancheStatut: 'SOUS_REVUE_RSF',
    missionPartenaire: 'Promouvoir la gouvernance sensible au genre, la nutrition scolaire et l\'accès des femmes aux filières STEM.',
    objectifPrioritaire: 'Finaliser la revue RSF semestrielle pour porter le décaissement au-delà du seuil de 75%.',
    colorHex: '#E11D48'
  }
];

const INITIAL_AUDIT_TRACKS: FcseAuditTrack[] = [
  {
    id: 'AUD-FIN-EXT',
    typeAudit: 'Audit Financier & Comptable Externe (Annuel)',
    organeControle: 'Cabinet Indépendant International + Comité Audit FCSE',
    periodicite: 'Annuelle (Clôture Exercice N-1)',
    dernierRapportDate: '2026-06-15',
    statutConformite: 'CERTIFIE_SANS_RESERVE',
    depensesIneligiblesFcfa: 0,
    tauxApurementPct: 98.4,
    observations: 'Comptes dédiés BCEAO rapprochés à 100%, pièces justificatives DREN conformes à 98.4%.'
  },
  {
    id: 'AUD-MARCHES',
    typeAudit: 'Audit Passation des Marchés Publics (SIGMAP / ARCOP)',
    organeControle: 'DGCMP / ARCOP / Revue Indépendante PTF',
    periodicite: 'Semestrielle',
    dernierRapportDate: '2026-09-20',
    statutConformite: 'SUIVI_RECOMMANDATIONS',
    depensesIneligiblesFcfa: 18500000,
    tauxApurementPct: 91.2,
    observations: '2 marchés de fournitures communales en cours de régularisation documentaire (ANO rétroactive).'
  },
  {
    id: 'AUD-TECH-TERRAIN',
    typeAudit: 'Audit Technique Terrain Infrastructures (Normes 63 m²)',
    organeControle: 'Ingénieurs Conseils / DIES / Missions Conjointes CAMOS-ANFICT',
    periodicite: 'Continue par lot de réception',
    dernierRapportDate: '2026-11-10',
    statutConformite: 'SUIVI_RECOMMANDATIONS',
    depensesIneligiblesFcfa: 42000000,
    tauxApurementPct: 93.6,
    observations: 'Correction exigée sur pente rampe PMR (> 8%) dans 3 écoles rurales avant levée retenue de garantie.'
  },
  {
    id: 'AUD-RSF-BCEAO',
    typeAudit: 'Rapports de Suivi Financier (RSF) & Rapprochement Trésor',
    organeControle: 'CAMOS / DGTCP / Agent Partenaire UNICEF',
    periodicite: 'Trimestrielle & Semestrielle',
    dernierRapportDate: '2026-11-28',
    statutConformite: 'CERTIFIE_SANS_RESERVE',
    depensesIneligiblesFcfa: 0,
    tauxApurementPct: 99.1,
    observations: 'Absorption consolidée à 81.4% (seuil conditionnel 75% dépassé pour libération tranche suivante).'
  },
  {
    id: 'AUD-COUR-COMPTES',
    typeAudit: 'Contrôle Supérieur des Finances Publiques (IGF / Cour des Comptes)',
    organeControle: 'Inspection Générale des Finances & Cour des Comptes',
    periodicite: 'Annuelle / Inopinée',
    dernierRapportDate: '2026-10-04',
    statutConformite: 'CERTIFIE_SANS_RESERVE',
    depensesIneligiblesFcfa: 0,
    tauxApurementPct: 96.8,
    observations: 'Respect strict de la règle d\'additionnalité budgétaire État et suivi des délégations régionales.'
  }
];

const INITIAL_REGIONAL_NODES: CamosRegionDrenUrseNode[] = [
  {
    code: 'NIA',
    nom: 'Niamey',
    urseResponsable: 'URSE Niamey · Mme Mariama Moussa',
    coordonnees3D: { x: -7.5, z: 3.4 },
    dotationFcseMds: 14.8,
    tauxAbsorptionPct: 89.2,
    executionPhysiquePct: 87.5,
    tbsPrimairePct: 94.2,
    indicePariteIpg: 1.01,
    ratioStr: 42,
    paillotesRestantes: 190,
    ecolesTotales: 1120,
    communesCouvertes: 5,
    cgdesActifs: 980,
    elevesPdiRefugies: 4820,
    ecolesRisqueEsu: 6,
    statutSige: 'A_JOUR'
  },
  {
    code: 'TIL',
    nom: 'Tillabéri',
    urseResponsable: 'URSE Tillabéri · M. Oumarou Garba',
    coordonnees3D: { x: -11.2, z: -0.8 },
    dotationFcseMds: 24.6,
    tauxAbsorptionPct: 76.4,
    executionPhysiquePct: 72.1,
    tbsPrimairePct: 71.8,
    indicePariteIpg: 0.91,
    ratioStr: 61,
    paillotesRestantes: 3640,
    ecolesTotales: 3280,
    communesCouvertes: 45,
    cgdesActifs: 2450,
    elevesPdiRefugies: 58400,
    ecolesRisqueEsu: 184,
    statutSige: 'VIGILANCE_CRISE'
  },
  {
    code: 'DOS',
    nom: 'Dosso',
    urseResponsable: 'URSE Dosso · M. Abdoulaye Sani',
    coordonnees3D: { x: -6.2, z: 7.4 },
    dotationFcseMds: 18.2,
    tauxAbsorptionPct: 84.5,
    executionPhysiquePct: 81.9,
    tbsPrimairePct: 84.5,
    indicePariteIpg: 0.96,
    ratioStr: 51,
    paillotesRestantes: 2150,
    ecolesTotales: 2940,
    communesCouvertes: 43,
    cgdesActifs: 2620,
    elevesPdiRefugies: 4120,
    ecolesRisqueEsu: 14,
    statutSige: 'A_JOUR'
  },
  {
    code: 'TAH',
    nom: 'Tahoua',
    urseResponsable: 'URSE Tahoua · Mme Hadiza Issoufou',
    coordonnees3D: { x: -1.4, z: 1.5 },
    dotationFcseMds: 25.4,
    tauxAbsorptionPct: 79.8,
    executionPhysiquePct: 76.5,
    tbsPrimairePct: 73.4,
    indicePariteIpg: 0.89,
    ratioStr: 59,
    paillotesRestantes: 3890,
    ecolesTotales: 4120,
    communesCouvertes: 44,
    cgdesActifs: 3340,
    elevesPdiRefugies: 26800,
    ecolesRisqueEsu: 68,
    statutSige: 'RETARD_MINEUR'
  },
  {
    code: 'MAR',
    nom: 'Maradi',
    urseResponsable: 'URSE Maradi · M. Ibrahim Lawali',
    coordonnees3D: { x: 2.8, z: 6.2 },
    dotationFcseMds: 26.8,
    tauxAbsorptionPct: 86.1,
    executionPhysiquePct: 83.4,
    tbsPrimairePct: 79.2,
    indicePariteIpg: 0.92,
    ratioStr: 55,
    paillotesRestantes: 3120,
    ecolesTotales: 4480,
    communesCouvertes: 47,
    cgdesActifs: 3780,
    elevesPdiRefugies: 31400,
    ecolesRisqueEsu: 52,
    statutSige: 'A_JOUR'
  },
  {
    code: 'ZIN',
    nom: 'Zinder',
    urseResponsable: 'URSE Zinder · Mme Balkissa Mahaman',
    coordonnees3D: { x: 7.4, z: 4.5 },
    dotationFcseMds: 25.9,
    tauxAbsorptionPct: 83.2,
    executionPhysiquePct: 80.1,
    tbsPrimairePct: 74.6,
    indicePariteIpg: 0.90,
    ratioStr: 57,
    paillotesRestantes: 3290,
    ecolesTotales: 4210,
    communesCouvertes: 55,
    cgdesActifs: 3560,
    elevesPdiRefugies: 7200,
    ecolesRisqueEsu: 12,
    statutSige: 'A_JOUR'
  },
  {
    code: 'AGA',
    nom: 'Agadez',
    urseResponsable: 'URSE Agadez · M. Rhissa Ag Boula',
    coordonnees3D: { x: 3.2, z: -7.6 },
    dotationFcseMds: 11.4,
    tauxAbsorptionPct: 74.1,
    executionPhysiquePct: 70.8,
    tbsPrimairePct: 76.1,
    indicePariteIpg: 0.93,
    ratioStr: 46,
    paillotesRestantes: 640,
    ecolesTotales: 940,
    communesCouvertes: 15,
    cgdesActifs: 790,
    elevesPdiRefugies: 2950,
    ecolesRisqueEsu: 19,
    statutSige: 'RETARD_MINEUR'
  },
  {
    code: 'DIF',
    nom: 'Diffa',
    urseResponsable: 'URSE Diffa · M. Kalla Modu',
    coordonnees3D: { x: 11.4, z: 0.9 },
    dotationFcseMds: 17.9,
    tauxAbsorptionPct: 78.9,
    executionPhysiquePct: 74.2,
    tbsPrimairePct: 68.5,
    indicePariteIpg: 0.91,
    ratioStr: 58,
    paillotesRestantes: 1280,
    ecolesTotales: 1800,
    communesCouvertes: 12,
    cgdesActifs: 1190,
    elevesPdiRefugies: 49600,
    ecolesRisqueEsu: 112,
    statutSige: 'VIGILANCE_CRISE'
  }
];

const INITIAL_ANFICT_COMMUNES: CamosCommuneAnfictRecord[] = [
  {
    codeCommune: 'ANF-TIL-01',
    commune: 'Téra (Commune Rurale)',
    departement: 'Téra',
    regionCode: 'TIL',
    regionNom: 'Tillabéri',
    maireOuAdministrateur: 'Administrateur Délégué Téra',
    scorePerequation: 91.4,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 485000000,
    sallesDurProgrammees: 24,
    sallesDurLivrees: 18,
    modeConstruction: 'BTC_TERRE_COMPRIMEE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 12,
    cgdesFederes: 86,
    tauxJustificationCgdesPct: 88,
    enRotationSeuil: false
  },
  {
    codeCommune: 'ANF-TIL-02',
    commune: 'Torodi',
    departement: 'Torodi',
    regionCode: 'TIL',
    regionNom: 'Tillabéri',
    maireOuAdministrateur: 'Administrateur Délégué Torodi',
    scorePerequation: 94.2,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 520000000,
    sallesDurProgrammees: 28,
    sallesDurLivrees: 16,
    modeConstruction: 'MIXTE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 14,
    cgdesFederes: 74,
    tauxJustificationCgdesPct: 81,
    enRotationSeuil: false
  },
  {
    codeCommune: 'ANF-MAR-01',
    commune: 'Madarounfa / Gabi',
    departement: 'Madarounfa',
    regionCode: 'MAR',
    regionNom: 'Maradi',
    maireOuAdministrateur: 'Maire de Gabi',
    scorePerequation: 86.7,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 410000000,
    sallesDurProgrammees: 21,
    sallesDurLivrees: 19,
    modeConstruction: 'CLASSIQUE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 10,
    cgdesFederes: 92,
    tauxJustificationCgdesPct: 94,
    enRotationSeuil: true
  },
  {
    codeCommune: 'ANF-TAH-01',
    commune: 'Abalak / Tamaya',
    departement: 'Abalak',
    regionCode: 'TAH',
    regionNom: 'Tahoua',
    maireOuAdministrateur: 'Maire de Tamaya',
    scorePerequation: 88.5,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 365000000,
    sallesDurProgrammees: 18,
    sallesDurLivrees: 14,
    modeConstruction: 'BTC_TERRE_COMPRIMEE',
    conformiteNorme63m2: true,
    rampePmrConforme: false,
    latrinesVipBlocs: 9,
    cgdesFederes: 64,
    tauxJustificationCgdesPct: 86,
    enRotationSeuil: false
  },
  {
    codeCommune: 'ANF-DIF-01',
    commune: 'Maïné-Soroa',
    departement: 'Maïné-Soroa',
    regionCode: 'DIF',
    regionNom: 'Diffa',
    maireOuAdministrateur: 'Administrateur Délégué Maïné-Soroa',
    scorePerequation: 92.8,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 440000000,
    sallesDurProgrammees: 22,
    sallesDurLivrees: 17,
    modeConstruction: 'CLASSIQUE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 11,
    cgdesFederes: 58,
    tauxJustificationCgdesPct: 90,
    enRotationSeuil: false
  },
  {
    codeCommune: 'ANF-ZIN-01',
    commune: 'Mirriah / Gaffati',
    departement: 'Mirriah',
    regionCode: 'ZIN',
    regionNom: 'Zinder',
    maireOuAdministrateur: 'Maire de Gaffati',
    scorePerequation: 84.1,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 390000000,
    sallesDurProgrammees: 19,
    sallesDurLivrees: 19,
    modeConstruction: 'CLASSIQUE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 10,
    cgdesFederes: 104,
    tauxJustificationCgdesPct: 96,
    enRotationSeuil: true
  },
  {
    codeCommune: 'ANF-DOS-01',
    commune: 'Loga / Falwel',
    departement: 'Loga',
    regionCode: 'DOS',
    regionNom: 'Dosso',
    maireOuAdministrateur: 'Maire de Falwel',
    scorePerequation: 79.3,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 315000000,
    sallesDurProgrammees: 15,
    sallesDurLivrees: 13,
    modeConstruction: 'BTC_TERRE_COMPRIMEE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 8,
    cgdesFederes: 78,
    tauxJustificationCgdesPct: 92,
    enRotationSeuil: true
  },
  {
    codeCommune: 'ANF-AGA-01',
    commune: 'Tchirozérine / Tabelot',
    departement: 'Tchirozérine',
    regionCode: 'AGA',
    regionNom: 'Agadez',
    maireOuAdministrateur: 'Maire de Tabelot',
    scorePerequation: 81.6,
    poidsPaillotesPct: 45,
    poidsPop712Pct: 28,
    poidsPauvretePct: 17,
    poidsPerformancePct: 10,
    allocationAnfictFcfa: 295000000,
    sallesDurProgrammees: 12,
    sallesDurLivrees: 9,
    modeConstruction: 'BTC_TERRE_COMPRIMEE',
    conformiteNorme63m2: true,
    rampePmrConforme: true,
    latrinesVipBlocs: 6,
    cgdesFederes: 41,
    tauxJustificationCgdesPct: 87,
    enRotationSeuil: false
  }
];

const INITIAL_VILLAGES_SCHOOLS: CamosVillageSchoolRecord[] = [
  {
    id: 'VIL-01',
    village: 'Bangou Koirey',
    hameauOuCampement: 'Hameau Nord',
    commune: 'Téra',
    departement: 'Téra',
    regionCode: 'TIL',
    regionNom: 'Tillabéri',
    nomEcole: 'EP Bangou Koirey',
    typeUnite: 'ECOLE_PRIMAIRE',
    distanceChefLieuKm: 48,
    elevesInscrits: 264,
    fillesPct: 47.3,
    elevesPdi: 58,
    enseignantsActifs: 4,
    sallesEnDur: 3,
    classesPaillotes: 3,
    cantineActive: true,
    forageWash: true,
    kitSolaire: false,
    subventionCgdesFcfa: 680000,
    paeValide: true,
    statutUrgence: 'ZONE_ESU_VIGILANCE',
    coordonneesGps: '14.084°N, 0.721°E'
  },
  {
    id: 'VIL-02',
    village: 'Makalondi Peulh',
    hameauOuCampement: 'Campement Koba',
    commune: 'Torodi',
    departement: 'Torodi',
    regionCode: 'TIL',
    regionNom: 'Tillabéri',
    nomEcole: 'EP / ETAPE Makalondi',
    typeUnite: 'CENTRE_ETAPE_AENF',
    distanceChefLieuKm: 72,
    elevesInscrits: 318,
    fillesPct: 49.1,
    elevesPdi: 142,
    enseignantsActifs: 5,
    sallesEnDur: 2,
    classesPaillotes: 4,
    cantineActive: true,
    forageWash: false,
    kitSolaire: true,
    subventionCgdesFcfa: 820000,
    paeValide: true,
    statutUrgence: 'ZONE_ESU_VIGILANCE',
    coordonneesGps: '12.831°N, 1.674°E'
  },
  {
    id: 'VIL-03',
    village: 'Tabelot Oasis',
    hameauOuCampement: 'Aïr Oriental',
    commune: 'Tabelot',
    departement: 'Tchirozérine',
    regionCode: 'AGA',
    regionNom: 'Agadez',
    nomEcole: 'École Nomade Tabelot',
    typeUnite: 'ECOLE_NOMADE',
    distanceChefLieuKm: 134,
    elevesInscrits: 146,
    fillesPct: 45.9,
    elevesPdi: 12,
    enseignantsActifs: 3,
    sallesEnDur: 3,
    classesPaillotes: 1,
    cantineActive: true,
    forageWash: true,
    kitSolaire: true,
    subventionCgdesFcfa: 540000,
    paeValide: true,
    statutUrgence: 'ENCLAVE_CRITIQUE',
    coordonneesGps: '17.612°N, 8.854°E'
  },
  {
    id: 'VIL-04',
    village: 'Tamaya Tadrast',
    hameauOuCampement: 'Site Pastoral Nord',
    commune: 'Tamaya',
    departement: 'Abalak',
    regionCode: 'TAH',
    regionNom: 'Tahoua',
    nomEcole: 'EP Tamaya Tadrast',
    typeUnite: 'ECOLE_PRIMAIRE',
    distanceChefLieuKm: 61,
    elevesInscrits: 215,
    fillesPct: 44.2,
    elevesPdi: 34,
    enseignantsActifs: 4,
    sallesEnDur: 3,
    classesPaillotes: 2,
    cantineActive: true,
    forageWash: false,
    kitSolaire: true,
    subventionCgdesFcfa: 610000,
    paeValide: true,
    statutUrgence: 'ENCLAVE_CRITIQUE',
    coordonneesGps: '15.814°N, 6.102°E'
  },
  {
    id: 'VIL-05',
    village: 'Gabi Sabongari',
    hameauOuCampement: 'Secteur Rural Sud',
    commune: 'Gabi',
    departement: 'Madarounfa',
    regionCode: 'MAR',
    regionNom: 'Maradi',
    nomEcole: 'CEG Proximité Gabi',
    typeUnite: 'CEG_PROXIMITE',
    distanceChefLieuKm: 29,
    elevesInscrits: 412,
    fillesPct: 48.8,
    elevesPdi: 47,
    enseignantsActifs: 9,
    sallesEnDur: 8,
    classesPaillotes: 0,
    cantineActive: true,
    forageWash: true,
    kitSolaire: true,
    subventionCgdesFcfa: 950000,
    paeValide: true,
    statutUrgence: 'NORMAL',
    coordonneesGps: '13.218°N, 7.211°E'
  },
  {
    id: 'VIL-06',
    village: 'Chétimari Koura',
    hameauOuCampement: 'Zone Bassin Komadougou',
    commune: 'Maïné-Soroa',
    departement: 'Maïné-Soroa',
    regionCode: 'DIF',
    regionNom: 'Diffa',
    nomEcole: 'EP Résilience Chétimari',
    typeUnite: 'ECOLE_PRIMAIRE',
    distanceChefLieuKm: 44,
    elevesInscrits: 356,
    fillesPct: 48.0,
    elevesPdi: 168,
    enseignantsActifs: 6,
    sallesEnDur: 4,
    classesPaillotes: 2,
    cantineActive: true,
    forageWash: true,
    kitSolaire: true,
    subventionCgdesFcfa: 790000,
    paeValide: true,
    statutUrgence: 'ZONE_ESU_VIGILANCE',
    coordonneesGps: '13.186°N, 12.238°E'
  },
  {
    id: 'VIL-07',
    village: 'Gaffati Garin Malam',
    hameauOuCampement: 'Canton Gaffati',
    commune: 'Gaffati',
    departement: 'Mirriah',
    regionCode: 'ZIN',
    regionNom: 'Zinder',
    nomEcole: 'EP Gaffati II (Norme 63m²)',
    typeUnite: 'ECOLE_PRIMAIRE',
    distanceChefLieuKm: 36,
    elevesInscrits: 392,
    fillesPct: 49.5,
    elevesPdi: 8,
    enseignantsActifs: 7,
    sallesEnDur: 6,
    classesPaillotes: 0,
    cantineActive: true,
    forageWash: true,
    kitSolaire: true,
    subventionCgdesFcfa: 720000,
    paeValide: true,
    statutUrgence: 'NORMAL',
    coordonneesGps: '13.702°N, 9.289°E'
  },
  {
    id: 'VIL-08',
    village: 'Falwel Zongo',
    hameauOuCampement: 'Plateau Dallol',
    commune: 'Falwel',
    departement: 'Loga',
    regionCode: 'DOS',
    regionNom: 'Dosso',
    nomEcole: 'EP Falwel Zongo',
    typeUnite: 'ECOLE_PRIMAIRE',
    distanceChefLieuKm: 31,
    elevesInscrits: 298,
    fillesPct: 50.3,
    elevesPdi: 4,
    enseignantsActifs: 6,
    sallesEnDur: 5,
    classesPaillotes: 1,
    cantineActive: false,
    forageWash: true,
    kitSolaire: false,
    subventionCgdesFcfa: 640000,
    paeValide: true,
    statutUrgence: 'NORMAL',
    coordonneesGps: '13.681°N, 3.314°E'
  }
];

const INITIAL_APPROVAL_CHAINS: CamosApprovalChainItem[] = [
  {
    id: 'APP-CAMOS-01',
    reference: 'SIGMAP/FCSE/2026-AOO-014',
    titre: 'Construction de 120 Salles en Dur Norme 63m² + Rampe PMR & Latrines VIP (Tillabéri & Tahoua)',
    categorie: 'MARCHE_SIGMAP',
    procedureType: 'AOO',
    entiteInitiatrice: 'ANFICT / DIES · Guichet Communes',
    ministereOuRegion: 'Tillabéri & Tahoua (12 Communes)',
    montantFcfa: 1860000000,
    stepIndex: 2,
    etapes: [
      'Montage DAO & Visas URSE/DREN',
      'Contrôle Conformité CAMOS Primature',
      'Avis Non-Objection PTF & DGCMP (COA)',
      'Ordre de Service & Exécution Chantier',
      'PV Réception Technique Cosigné + Paiement Trésor'
    ],
    statut: 'ANO_PTF_DGCMP',
    dossiersJoints: ['DAO Normes 63m²', 'PV Commission Ouverture Plis (COA)', 'Matrice Péréquation ANFICT'],
    dateSoumission: '2026-11-18',
    echeanceValidation: '2026-12-12',
    commentaireActuel: 'Évaluation COA validée ; en attente signature ANO DGCMP / Agent Partenaire UNICEF.',
    hashWorm: 'sha256:9c4a7b8e1102f4c3d6a98b0e21f74c52a81e04d7'
  },
  {
    id: 'APP-CAMOS-02',
    reference: 'FCSE/DEL-DREN/2026-T4-08',
    titre: 'Délégation de Crédits Déconcentrés T4 aux 8 DREN & 8 URSE (82% Part Décentralisée)',
    categorie: 'DELEGATION_DREN',
    procedureType: 'DELEGATION_CREDIT',
    entiteInitiatrice: 'DAF MEN / DGB Finances',
    ministereOuRegion: 'Ensemble des 8 DREN & Trésoreries Régionales',
    montantFcfa: 14200000000,
    stepIndex: 3,
    etapes: [
      'Consolidation PTA Régionales (URSE)',
      'Vérification Rapprochement RSF (CAMOS)',
      'Visa Ordonnateur & DGTCP Trésor',
      'Notification Crédits Trésoreries Régionales',
      'Mise à disposition effective & Suivi Absorption'
    ],
    statut: 'AUTORISE_TRESOR_ANFICT',
    dossiersJoints: ['Grille PTA 8 Régions', 'RSF BCEAO T3', 'Attestation Additionnalité État'],
    dateSoumission: '2026-11-22',
    echeanceValidation: '2026-12-10',
    commentaireActuel: 'Virement Trésor en cours de dénouement vers les 8 Trésoreries Régionales (seuil 75% atteint).',
    hashWorm: 'sha256:4f81d2c9a712e8b03c14a92f67d10e3b5c228a19'
  },
  {
    id: 'APP-CAMOS-03',
    reference: 'CONV-ANFICT/CGDES/2026-109',
    titre: 'Convention ANFICT — 32 Communes Rurales pour Subventions PAE/PAAQ CGDES (Plafond Féd. 5%)',
    categorie: 'CONVENTION_ANFICT',
    procedureType: 'CONVENTION_MAIRIE',
    entiteInitiatrice: 'ANFICT Sous-Guichet Éducation',
    ministereOuRegion: 'Maradi, Zinder, Dosso & Diffa',
    montantFcfa: 920000000,
    stepIndex: 1,
    etapes: [
      'Délibération Conseils Municipaux & PAE CGDES',
      'Revue Clé Péréquation & Visa CAMOS',
      'Approbation Tutelle Intérieur / Finances',
      'Signature Convention & Virement ANFICT',
      'Justification Pièces CGDES / COGES'
    ],
    statut: 'VISA_CAMOS_PRIMATURE',
    dossiersJoints: ['Grille Péréquation 45/28/17/10', 'Liste 480 CGDES éligibles', 'Quitus justification N-1'],
    dateSoumission: '2026-11-29',
    echeanceValidation: '2026-12-15',
    commentaireActuel: 'Vérification du respect du plafond de 5% pour les fédérations CGDES par les analystes CAMOS.',
    hashWorm: 'sha256:7b20e5f1a904d3c812e76b0a45f91c2d8e304f11'
  },
  {
    id: 'APP-CAMOS-04',
    reference: 'SIGMAP/MESRIT-FAFPA/2026-DP-05',
    titre: 'Équipement Laboratoires 4 Nouvelles Écoles d\'Ingénieurs & Ateliers EFTP FAFPA',
    categorie: 'MARCHE_SIGMAP',
    procedureType: 'DP',
    entiteInitiatrice: 'MESRI/T & Secrétariat Exécutif FAFPA',
    ministereOuRegion: 'Maradi (Polytech), Niamey (ESSN/UNN), Agadez (EMIG Prépa)',
    montantFcfa: 1140000000,
    stepIndex: 1,
    etapes: [
      'Spécifications Techniques & AMI/DP',
      'Contrôle Interministériel CAMOS-PTSEF',
      'Avis Non-Objection LuxDev / AFD',
      'Attribution ARCOP & Contrat',
      'Installation & Mise en Service Académique'
    ],
    statut: 'VISA_CAMOS_PRIMATURE',
    dossiersJoints: ['Cahier Clauses MESRI/T', 'Liste 26 Projets Recherche', 'PV Évaluation Technique'],
    dateSoumission: '2026-12-01',
    echeanceValidation: '2026-12-18',
    commentaireActuel: 'Soumis à l\'arbitrage CAMOS pour alignement PTSEF et déblocage cofinancement.',
    hashWorm: 'sha256:2d94a8c1e315f7b089a42c6d17e50b3f9a18c422'
  },
  {
    id: 'APP-CAMOS-05',
    reference: 'FCSE/PAA-PAP/2026-REV-02',
    titre: 'Programme Annuel d\'Activités & Plan d\'Action Budgétisé Consolidé (6 Ministères + ANFICT)',
    categorie: 'PROGRAMMATION_PAA_PAP',
    procedureType: 'DELEGATION_CREDIT',
    entiteInitiatrice: 'Comité Technique Interministériel CAMOS',
    ministereOuRegion: 'National (Cabinet Premier Ministre · Ministres · PTF)',
    montantFcfa: 64800000000,
    stepIndex: 4,
    etapes: [
      'Remontée PTAB 6 Ministères & 8 URSE',
      'Consolidation Technique CAMOS',
      'Revue Conjointe Gouvernement — PTF',
      'Approbation Comité de Pilotage Primature',
      'Exécution & Publication Opposable'
    ],
    statut: 'EXECUTE',
    dossiersJoints: ['PAA/PAP 2026-2027', 'Cadre Logique ILD', 'PV Revue Sectorielle Conjointe'],
    dateSoumission: '2026-10-12',
    echeanceValidation: '2026-11-15',
    commentaireActuel: 'Approuvé à l\'unanimité en Comité de Pilotage Primature — Exécution en cours.',
    hashWorm: 'sha256:6e12f4b8c730a5d910e48b2f37c61d4a8b90e315'
  }
];

function safeLoad<T>(key: string, fallback: T[]): T[] {
  const parsed = CamosCentralDbService.readCollection<T[]>(key, []);
  if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  return fallback;
}

function safeSave<T>(key: string, data: T[]): void {
  CamosCentralDbService.writeCollection(key, data);
}

export class CamosPrimatureService {
  static getMinistries(): CamosMinistrySector[] {
    return INITIAL_MINISTRIES;
  }

  static getFcsePartners(): FcsePartnerRecord[] {
    return INITIAL_FCSE_PARTNERS;
  }

  static getFcseAudits(): FcseAuditTrack[] {
    return INITIAL_AUDIT_TRACKS;
  }

  static getRegionalDrenUrseNodes(): CamosRegionDrenUrseNode[] {
    return INITIAL_REGIONAL_NODES;
  }

  static getAnfictCommunes(): CamosCommuneAnfictRecord[] {
    return INITIAL_ANFICT_COMMUNES;
  }

  static getVillagesAndSchools(): CamosVillageSchoolRecord[] {
    return safeLoad<CamosVillageSchoolRecord>(STORAGE_KEYS.VILLAGES, INITIAL_VILLAGES_SCHOOLS);
  }

  static addVillageSchoolRecord(
    input: Omit<CamosVillageSchoolRecord, 'id'>,
    user: SIGEAUser
  ): CamosVillageSchoolRecord {
    const current = this.getVillagesAndSchools();
    const created: CamosVillageSchoolRecord = {
      ...input,
      id: `VIL-${(current.length + 1).toString().padStart(2, '0')}`
    };
    safeSave(STORAGE_KEYS.VILLAGES, [created, ...current]);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'ENREGISTREMENT_ECOLE_VILLAGE',
      entite: 'CAMOS_PRIMATURE',
      entiteId: created.id,
      donneesApres: `${created.nomEcole} (${created.village}, ${created.commune} / ${created.regionNom}) ajoutée au suivi CAMOS/CGDES.`
    });
    return created;
  }

  static getApprovalChains(): CamosApprovalChainItem[] {
    return safeLoad<CamosApprovalChainItem>(STORAGE_KEYS.APPROVALS, INITIAL_APPROVAL_CHAINS);
  }

  static createApprovalDossier(
    payload: {
      titre: string;
      categorie: CamosApprovalChainItem['categorie'];
      procedureType: CamosApprovalChainItem['procedureType'];
      entiteInitiatrice: string;
      ministereOuRegion: string;
      montantFcfa: number;
      commentaireActuel: string;
    },
    user: SIGEAUser
  ): CamosApprovalChainItem {
    const list = this.getApprovalChains();
    const refCode = `CAMOS/eGOV/${new Date().getFullYear()}-${(list.length + 10).toString().padStart(3, '0')}`;
    const hashWorm = MinisterialPdfExportService.generateDeterministicHash(
      `${refCode}|${payload.titre}|${payload.montantFcfa}|${user.nom}`
    );
    const created: CamosApprovalChainItem = {
      id: `APP-CAMOS-${Date.now().toString(36).toUpperCase()}`,
      reference: refCode,
      titre: payload.titre,
      categorie: payload.categorie,
      procedureType: payload.procedureType,
      entiteInitiatrice: payload.entiteInitiatrice,
      ministereOuRegion: payload.ministereOuRegion,
      montantFcfa: payload.montantFcfa,
      stepIndex: 1,
      etapes: [
        'Initiation & Montage Technique (URSE/Direction)',
        'Contrôle & Visa CAMOS Primature',
        'Avis Non-Objection PTF / DGCMP (SIGMAP)',
        'Autorisation Trésor / ANFICT BCEAO',
        'Exécution & PV Réception Technique'
      ],
      statut: 'VISA_CAMOS_PRIMATURE',
      dossiersJoints: ['Fiche Engagement eGov', 'Justification Péréquation / PTSEF'],
      dateSoumission: new Date().toISOString().slice(0, 10),
      echeanceValidation: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      commentaireActuel: payload.commentaireActuel,
      hashWorm: `sha256:${hashWorm.slice(0, 40)}`
    };
    const updated = [created, ...list];
    safeSave(STORAGE_KEYS.APPROVALS, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CREATION_CHAINE_APPROBATION',
      entite: 'CAMOS_PRIMATURE',
      entiteId: created.id,
      donneesApres: `Création dossier eGov CAMOS ${created.reference} (${created.montantFcfa.toLocaleString('fr-FR')} FCFA).`
    });
    return created;
  }

  static advanceApprovalDossier(
    id: string,
    action: 'APPROVE_NEXT' | 'REQUEST_REVISION' | 'ESCALATE_PRIMATURE',
    note: string,
    user: SIGEAUser
  ): CamosApprovalChainItem[] {
    const list = this.getApprovalChains();
    const statusOrder: CamosApprovalStatus[] = [
      'VERIFICATION_URSE_DREN',
      'VISA_CAMOS_PRIMATURE',
      'ANO_PTF_DGCMP',
      'AUTORISE_TRESOR_ANFICT',
      'EXECUTE'
    ];

    const updated = list.map((item) => {
      if (item.id !== id) return item;
      if (action === 'REQUEST_REVISION') {
        const nextHash = MinisterialPdfExportService.generateDeterministicHash(
          `${item.reference}|REV|${note}|${Date.now()}`
        );
        return {
          ...item,
          statut: 'REVISION_DEMANDEE' as CamosApprovalStatus,
          commentaireActuel: `[Révision demandée par ${user.prenom} ${user.nom}] ${note || 'Compléments techniques / SIGMAP requis avant visa.'}`,
          hashWorm: `sha256:${nextHash.slice(0, 40)}`
        };
      }
      if (action === 'ESCALATE_PRIMATURE') {
        const nextHash = MinisterialPdfExportService.generateDeterministicHash(
          `${item.reference}|ESC|${note}|${Date.now()}`
        );
        return {
          ...item,
          stepIndex: Math.max(item.stepIndex, 1),
          statut: 'VISA_CAMOS_PRIMATURE' as CamosApprovalStatus,
          commentaireActuel: `[Arbitrage Prioritaire Cabinet PM / CAMOS par ${user.prenom} ${user.nom}] ${note || 'Transmis à l\'ordre du jour du Comité de Pilotage Primature.'}`,
          hashWorm: `sha256:${nextHash.slice(0, 40)}`
        };
      }

      const nextStep = Math.min(4, item.stepIndex + 1);
      const nextStatus = statusOrder[nextStep] || 'EXECUTE';
      const nextHash = MinisterialPdfExportService.generateDeterministicHash(
        `${item.reference}|${nextStatus}|${user.nom}|${Date.now()}`
      );
      return {
        ...item,
        stepIndex: nextStep,
        statut: nextStatus,
        commentaireActuel: note?.trim()
          ? `[Visa ${user.role} — ${user.prenom} ${user.nom}] ${note}`
          : `[Validé étape ${nextStep + 1}/5 par ${user.prenom} ${user.nom}] Conforme aux normes PSEF / FCSE.`,
        hashWorm: `sha256:${nextHash.slice(0, 40)}`
      };
    });

    safeSave(STORAGE_KEYS.APPROVALS, updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: `APPROBATION_${action}`,
      entite: 'CAMOS_PRIMATURE',
      entiteId: id,
      donneesApres: `Action eGov (${action}) exécutée sur le dossier ${id} par ${user.prenom} ${user.nom}.`
    });
    return updated;
  }

  /**
   * Agrégation temps réel de la synthèse globale Primature / FCSE / SIGEA
   */
  static getExecutiveSummary() {
    const partners = this.getFcsePartners();
    const regions = this.getRegionalDrenUrseNodes();
    const ministries = this.getMinistries();
    const approvals = this.getApprovalChains();
    const audits = this.getFcseAudits();

    const totalEngagementFcseMds = Number(partners.reduce((acc, p) => acc + p.engagementMdsFcfa, 0).toFixed(1));
    const totalDecaisseFcseMds = Number(partners.reduce((acc, p) => acc + p.decaisseMdsFcfa, 0).toFixed(1));
    const tauxDecaissementFcsePct = Number(((totalDecaisseFcseMds / totalEngagementFcseMds) * 100).toFixed(1));
    const tauxAbsorptionMoyenPct = Number(
      (regions.reduce((acc, r) => acc + r.tauxAbsorptionPct, 0) / regions.length).toFixed(1)
    );
    const budgetTotalSecteurMds = Number(ministries.reduce((acc, m) => acc + m.budgetAlloueMdsFcfa, 0).toFixed(1));

    const obsSnap = CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
    const resilienceList = VeilleIntelligenceService.getCommuneResilienceKpis();
    const resilienceSummary = VeilleIntelligenceService.getNationalResilienceSummary(resilienceList);
    const pendingApprovalsCount = approvals.filter(a => a.statut !== 'EXECUTE').length;
    const totalIneligibles = audits.reduce((acc, a) => acc + a.depensesIneligiblesFcfa, 0);

    return {
      totalEngagementFcseMds,
      totalDecaisseFcseMds,
      tauxDecaissementFcsePct,
      tauxAbsorptionMoyenPct,
      budgetTotalSecteurMds,
      partDecentraliseePct: 82.1,
      nbEcolesTotal: 22890,
      nbElevesTotal: obsSnap.totalElevesCouverts || 4360000,
      nbEnseignantsTotal: obsSnap.totalEnseignantsActifs || 76600,
      iqseGlobal: obsSnap.indiceQualiteServiceGlobal,
      ifdGlobal: obsSnap.indiceFiabiliteDonneesGlobal,
      elevesPdiRefugies: resilienceSummary.totalElevesPdi + resilienceSummary.enfantsRefugiesScolarises,
      continuitePedagoCrisePct: resilienceSummary.tauxMoyenContinuitePct,
      pendingApprovalsCount,
      totalIneligiblesFcfa: totalIneligibles,
      seuilConditionnelAtteint: tauxAbsorptionMoyenPct >= 75
    };
  }

  /**
   * Agrégation directe ligne à ligne des registres réels SIGEA (sans aucune simulation externe)
   */
  static getLiveSigeaLineByLineAggregation() {
    const dafSummary = DAFDataService.getAggregatedLolfSummary();
    const examensSummary = ExamensDataService.getAggregatedSummary();
    const biometrieSummary = CarteBiometriqueService.getStatistiquesControle();
    const cantinesSummary = CantinesDataService.getAggregatedSummary();
    const logistiqueSummary = LogistiqueDataService.getAggregatedSummary();
    const mealLessons = CamosMealService.getLessons();
    const syncStats = CamosCentralDbService.getSyncStats();

    return {
      generatedAtIso: new Date().toISOString(),
      syncStats,
      dafSummary,
      examensSummary,
      biometrieSummary,
      cantinesSummary,
      logistiqueSummary,
      mealStats: {
        total: mealLessons.length,
        ministeresCount: mealLessons.filter((l) => l.volet === 'MINISTERES_ETAT').length,
        ptfCount: mealLessons.filter((l) => l.volet === 'PARTENAIRES_PTF').length
      }
    };
  }

  /**
   * Matrice 360° consolidant les KPIs réels de TOUS les modules SIGEA + Institutions accompagnées par CAMOS
   */
  static getAllModulesKpiMatrix(): CamosCrossModuleKpiRow[] {
    const obsSnap = CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
    const sgKpis = PilotageTransversalService.getKpisConsolides();
    const resilienceList = VeilleIntelligenceService.getCommuneResilienceKpis();
    const resSummary = VeilleIntelligenceService.getNationalResilienceSummary(resilienceList);
    const referralsCount = EsuReferralStorageService.getReferrals().length;
    const registryDocs = CentralDataRegistryService.getActivites().length;

    // Agrégations réelles ligne à ligne des services SIGEA
    const dafAgg = DAFDataService.getAggregatedLolfSummary();
    const examAgg = ExamensDataService.getAggregatedSummary();
    const bioAgg = CarteBiometriqueService.getStatistiquesControle();
    const cantAgg = CantinesDataService.getAggregatedSummary();
    const logAgg = LogistiqueDataService.getAggregatedSummary();

    const drh = sgKpis.find(k => k.codeDirection === 'DRH');
    const dep = sgKpis.find(k => k.codeDirection === 'DEP');

    return [
      {
        id: 'KPI-MOD-DASH',
        moduleId: 'DASHBOARD',
        moduleNom: 'Tableau de Bord Exécutif MEN',
        niveauCible: 'CABINET_PRIMATURE',
        acteurSource: 'Cabinet Ministre & DEP',
        indicateur: 'TBS National / Indice Parité Filles-Garçons',
        valeurActuelle: '78.4% · IPG 0.92',
        ciblePsef: '85.0% · IPG 1.00',
        tauxAtteintePct: 92.2,
        tendance: 'HAUSSE',
        statut: 'OPTIMAL',
        commentaireCamos: 'Dynamique favorable au primaire (IPG 0.99); effort ciblé sur le cycle collège et lycée.'
      },
      {
        id: 'KPI-MOD-IQSE',
        moduleId: 'RAPPORTS',
        moduleNom: 'Observatoire Qualité & Rapports Nationaux',
        niveauCible: 'CABINET_PRIMATURE',
        acteurSource: 'Comité National Rapports & SIGEA',
        indicateur: 'Indices IQSE & Fiabilité Statistique IFD',
        valeurActuelle: `IQSE ${obsSnap.indiceQualiteServiceGlobal}% · IFD ${obsSnap.indiceFiabiliteDonneesGlobal}%`,
        ciblePsef: 'IQSE >= 85% · IFD >= 95%',
        tauxAtteintePct: Math.min(100, Math.round((obsSnap.indiceQualiteServiceGlobal / 85) * 100)),
        tendance: 'HAUSSE',
        statut: obsSnap.indiceQualiteServiceGlobal >= 80 ? 'OPTIMAL' : 'VIGILANCE',
        commentaireCamos: `Cohérence inter-modules à ${obsSnap.tauxCoherenceInterModules}% ; ${registryDocs} enregistrements centraux certifiés.`
      },
      {
        id: 'KPI-MOD-BIOMETRIE',
        moduleId: 'CARTE_PROFESSIONNELLE_BIOMETRIQUE',
        moduleNom: 'Contrôle Biométrique & Assiduité RH (CPB-MEN)',
        niveauCible: 'MINISTERE_EPA',
        acteurSource: 'DRH MEN & IGS (Registre Nominatif Live)',
        indicateur: 'Enrôlement Certifié, Litiges & Économies Solde',
        valeurActuelle: `${bioAgg.tauxCouvertureBiometriquePct}% certifiés · ${bioAgg.litigesAnomalies} litiges · ${(bioAgg.economieTotaleFcfa / 1000000).toFixed(1)} M récup.`,
        ciblePsef: '100% enrôlés · 0 litige actif',
        tauxAtteintePct: bioAgg.tauxCouvertureBiometriquePct,
        tendance: bioAgg.litigesAnomalies > 0 ? 'STABLE' : 'HAUSSE',
        statut: bioAgg.litigesAnomalies > 1 ? 'VIGILANCE' : 'OPTIMAL',
        commentaireCamos: `Assiduité moyenne mesurée à ${bioAgg.assiduiteMoyenne}% sur ${bioAgg.total} dossiers contrôlés (${bioAgg.alertesNominatives.length} alertes nominatives).`
      },
      {
        id: 'KPI-MOD-DRH',
        moduleId: 'DRH',
        moduleNom: 'Ressources Humaines & MFPTE',
        niveauCible: 'MINISTERE_EPA',
        acteurSource: 'DRH MEN & MFPTE',
        indicateur: 'Exécution RH & Intégration Contractuels',
        valeurActuelle: `${drh ? drh.tauxExecutionGlobal : 86.4}% · 8 450 intégrés`,
        ciblePsef: '95% · 10 000 intégrés',
        tauxAtteintePct: Math.round(drh ? drh.tauxExecutionGlobal : 86.4),
        tendance: 'STABLE',
        statut: 'VIGILANCE',
        commentaireCamos: 'Déficit enseignant concentré à Tillabéri (STR 61:1) et Tahoua (STR 59:1).'
      },
      {
        id: 'KPI-MOD-DAF',
        moduleId: 'DAF',
        moduleNom: 'Affaires Financières LOLF & Crédits Délégués',
        niveauCible: 'MINISTERE_EPA',
        acteurSource: 'DAF MEN & DGB / DGTCP (Registres LOLF Live)',
        indicateur: 'Exécution Pondérée LOLF & Justification Délégations',
        valeurActuelle: `${dafAgg.tauxExecutionPonderePct}% engagé · ${dafAgg.tauxJustificationMoyenPct}% justifié`,
        ciblePsef: '>= 85% exécuté · >= 95% justifié',
        tauxAtteintePct: Math.round(dafAgg.tauxExecutionPonderePct),
        tendance: 'HAUSSE',
        statut: dafAgg.lignesEnVigilance > 1 || dafAgg.delegationsAvecReservesOuAttente > 1 ? 'VIGILANCE' : 'OPTIMAL',
        commentaireCamos: `${dafAgg.lignesCount} lignes LOLF (${(dafAgg.totalCreditsOuvertsFcfa / 1e9).toFixed(1)} Mds FCFA ouverts), ${dafAgg.mandatsPayes}/${dafAgg.mandatsCount} mandats payés, ${dafAgg.delegationsCount} délégations territoriales.`
      },
      {
        id: 'KPI-MOD-EXAMENS',
        moduleId: 'EXAMENS',
        moduleNom: 'Examens Nationaux & Concours (DEC/OS)',
        niveauCible: 'MINISTERE_EPA',
        acteurSource: 'DEC/OS MEN (Registre Sessions & Jurys Live)',
        indicateur: 'Admissibilité Pondérée BAC / BEPC / CEP',
        valeurActuelle: `${examAgg.tauxAdmissibilitePonderePct}% (${examAgg.totalInscrits.toLocaleString('fr-FR')} inscrits · ${examAgg.totalCentres} centres)`,
        ciblePsef: '>= 65% réussite pondérée',
        tauxAtteintePct: Math.round(examAgg.tauxAdmissibilitePonderePct),
        tendance: 'STABLE',
        statut: examAgg.tauxAdmissibilitePonderePct >= 60 ? 'OPTIMAL' : 'VIGILANCE',
        commentaireCamos: `${examAgg.sessions.length} sessions consolidées (~${examAgg.totalAdmisEstimes.toLocaleString('fr-FR')} admis estimés), ${examAgg.jurysClotures}/${examAgg.jurysTotal} jurys clôturés.`
      },
      {
        id: 'KPI-MOD-DEP',
        moduleId: 'DEP',
        moduleNom: 'Planification, Carte Scolaire & URSE',
        niveauCible: 'DREN_URSE',
        acteurSource: 'DEP & 8 URSE Régionales',
        indicateur: 'Annuaire Statistique SIGE & Grilles PTA/PAR',
        valeurActuelle: `${dep ? dep.tauxExecutionGlobal : 89.2}% · 8/8 URSE actives`,
        ciblePsef: '100% remontées SIGE',
        tauxAtteintePct: Math.round(dep ? dep.tauxExecutionGlobal : 89.2),
        tendance: 'HAUSSE',
        statut: 'OPTIMAL',
        commentaireCamos: 'Collecte SIGE et couverture géographique consolidées dans les 266 communes.'
      },
      {
        id: 'KPI-MOD-INFRA',
        moduleId: 'INFRASTRUCTURES',
        moduleNom: 'Infrastructures DIES, ANFICT & Zéro Paillote',
        niveauCible: 'COMMUNE_ANFICT',
        acteurSource: 'DIES MEN & ANFICT Sous-Guichet',
        indicateur: 'Salles en Dur (63m² PMR) vs Paillotes',
        valeurActuelle: '48 500 en dur · 18 200 paillotes',
        ciblePsef: 'Résorption < 10 000 paillotes',
        tauxAtteintePct: 72.7,
        tendance: 'HAUSSE',
        statut: 'VIGILANCE',
        commentaireCamos: 'Formule de péréquation ANFICT priorisant à 45% les communes à fort déficit de paillotes.'
      },
      {
        id: 'KPI-MOD-CANTINES',
        moduleId: 'CANTINES_NUTRITION',
        moduleNom: 'Cantines & Nutrition Scolaire (DIES / PAM)',
        niveauCible: 'VILLAGE_CGDES',
        acteurSource: 'DIES MEN & PAM (Registre Vivres & Convois Live)',
        indicateur: 'Rationnaires, Cantines Critiques & Stocks Vivres',
        valeurActuelle: `${cantAgg.totalRationnaires.toLocaleString('fr-FR')} élèves · ${cantAgg.cantinesCritiques} critiques · ${(cantAgg.stockTotalKg / 1000).toFixed(1)} t`,
        ciblePsef: '0 cantine en tension alimentaire',
        tauxAtteintePct: cantAgg.totalCantines > 0 ? Math.round((cantAgg.cantinesPleinRegime / cantAgg.totalCantines) * 100) : 100,
        tendance: cantAgg.cantinesCritiques > 0 ? 'BAISSE' : 'HAUSSE',
        statut: cantAgg.cantinesCritiques > 0 ? 'VIGILANCE' : 'OPTIMAL',
        commentaireCamos: `${cantAgg.totalFilles} filles nourries ; ${cantAgg.stocksSousSeuil} lots sous seuil d’alerte ; ${cantAgg.tonnageConvoisEnRoute} t en convoi actif.`
      },
      {
        id: 'KPI-MOD-LOG',
        moduleId: 'LOGISTIQUE',
        moduleNom: 'Logistique Manuels, Tables-Bancs & Kits ESU',
        niveauCible: 'COMMUNE_ANFICT',
        acteurSource: 'Direction Logistique DRFM & DREN (Registre Live)',
        indicateur: 'Disponibilité Articles, Alertes & Expéditions',
        valeurActuelle: `${logAgg.expeditionsLivrees}/${logAgg.totalExpeditions} livrés · ${logAgg.articlesCritiquesCount} alertes critiques`,
        ciblePsef: '0 rupture critique · 100% livrés J+15',
        tauxAtteintePct: Math.max(40, Math.round(((logAgg.totalArticlesReferences - logAgg.articlesCritiquesCount) / Math.max(1, logAgg.totalArticlesReferences)) * 100)),
        tendance: logAgg.articlesCritiquesCount > 0 ? 'STABLE' : 'HAUSSE',
        statut: logAgg.articlesCritiquesCount > 0 ? 'VIGILANCE' : 'OPTIMAL',
        commentaireCamos: `Stock valorisé à ${(logAgg.valeurStockDisponibleFcfa / 1e6).toFixed(1)} M FCFA · ${logAgg.totalDemandes} réquisitions dont ${logAgg.demandesUrgenceEsu} urgence absolue ESU.`
      },
      {
        id: 'KPI-MOD-RESIL',
        moduleId: 'GESTION_RESILIENCE_SCOLAIRE',
        moduleNom: 'Résilience Scolaire, PDI & Réfugiés (ESU)',
        niveauCible: 'VILLAGE_CGDES',
        acteurSource: 'Cellule ESU, MASPFPE (Social) & MSP (Santé)',
        indicateur: 'Continuité Pédagogique & Référencements',
        valeurActuelle: `${resSummary.tauxMoyenContinuitePct}% · ${referralsCount} transferts actifs`,
        ciblePsef: '>= 90% continuité ESU',
        tauxAtteintePct: Math.round(resSummary.tauxMoyenContinuitePct),
        tendance: 'HAUSSE',
        statut: resSummary.tauxMoyenContinuitePct >= 82 ? 'OPTIMAL' : 'VIGILANCE',
        commentaireCamos: `${resSummary.totalElevesPdi.toLocaleString('fr-FR')} élèves PDI & ${resSummary.enfantsRefugiesScolarises.toLocaleString('fr-FR')} réfugiés suivis.`
      },
      {
        id: 'KPI-MOD-MESRIT',
        moduleId: 'DIRECTION_PPP',
        moduleNom: 'MESRI/T (UNN, Écoles d\'Ingénieurs & ANAQ-Sup)',
        niveauCible: 'MINISTERE_EPA',
        acteurSource: 'MESRI/T · ANAQ-Sup · ANAB',
        indicateur: 'Réforme LMD, 4 Écoles Ingénieurs & 26 Projets',
        valeurActuelle: '26/26 projets · 42 800 UNN',
        ciblePsef: '50 000 UNN · 90% ANAQ',
        tauxAtteintePct: 84.1,
        tendance: 'HAUSSE',
        statut: 'OPTIMAL',
        commentaireCamos: 'Montée en charge ESSN, Polytech Maradi, ENPG, ENISE et prépa EMIG.'
      },
      {
        id: 'KPI-MOD-CGDES',
        moduleId: 'ORGANES_COMMUNAUTE',
        moduleNom: 'CGDES / COGES & Écoles de Villages',
        niveauCible: 'VILLAGE_CGDES',
        acteurSource: 'Fédérations CGDES & Directeurs Villages',
        indicateur: 'Subventions PAE/PAAQ & Reddition Comptes',
        valeurActuelle: '18 710 CGDES · 89.6% justifiés',
        ciblePsef: '100% PAE & justification >= 95%',
        tauxAtteintePct: 89.6,
        tendance: 'HAUSSE',
        statut: 'OPTIMAL',
        commentaireCamos: 'Respect du plafond de 5% pour les fédérations CGDES sous contrôle ANFICT/DREN.'
      }
    ];
  }

  /**
   * Export PDF Officiel Primature / Cabinet du Ministre pour un dossier ou la synthèse CAMOS
   */
  static exportCamosOfficialPdf(user: SIGEAUser, focusedTitle?: string): void {
    const summary = this.getExecutiveSummary();
    const partners = this.getFcsePartners();
    const regions = this.getRegionalDrenUrseNodes();
    const approvals = this.getApprovalChains();

    MinisterialPdfExportService.exportReportToPdf({
      title: focusedTitle || 'Note de Synthèse Exécutive CAMOS — Primature & Pilotage PSEF / FCSE',
      subtitle: 'Cellule d\'Appui à la Mise en Œuvre et de Suivi · Coordination Interministérielle, FCSE, ANFICT & 8 DREN',
      category: 'PRIMATURE / CABINET DU PREMIER MINISTRE · RAPPORT eGOV CAMOS',
      referenceCode: `PRIM-CAMOS/2026/${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      legalBase: 'Protocole FCSE du 5 Juillet 2017 · PSEF / PTSEF · Loi 98-12 & Décret N° 2021-349/PRN',
      authorName: `${user.prenom} ${user.nom}`,
      authorRole: user.role,
      authorStructure: 'CAMOS · Cellule de la Primature (Cabinet du Premier Ministre)',
      metrics: [
        { label: 'Engagements FCSE PTF', value: `${summary.totalEngagementFcseMds} Mds FCFA`, sublabel: `${summary.totalDecaisseFcseMds} Mds décaissés (${summary.tauxDecaissementFcsePct}%)` },
        { label: 'Absorption Régionale', value: `${summary.tauxAbsorptionMoyenPct}%`, sublabel: `Seuil tranche conditionnelle : 75%` },
        { label: 'Part Décentralisée', value: `${summary.partDecentraliseePct}%`, sublabel: 'Crédits DREN / ANFICT / CGDES' },
        { label: 'Indices IQSE / IFD', value: `${summary.iqseGlobal}% / ${summary.ifdGlobal}%`, sublabel: `${summary.nbElevesTotal.toLocaleString('fr-FR')} élèves suivis` }
      ],
      sections: [
        {
          title: '1. Situation Financière du Fonds Commun Sectoriel (FCSE) par Partenaire PTF',
          description: 'Suivi mutualisé des engagements, décaissements et statuts de conditionnalité (ILD & seuil d\'absorption).',
          columns: [
            { header: 'Partenaire PTF', key: 'sigle', width: 1.4 },
            { header: 'Engagé (Mds)', key: 'engage', width: 1.2 },
            { header: 'Décaissé (Mds)', key: 'decaisse', width: 1.2 },
            { header: 'Taux', key: 'taux', width: 0.9 },
            { header: 'Statut Tranche', key: 'statut', width: 1.6 }
          ],
          data: partners.map(p => ({
            sigle: p.sigle,
            engage: p.engagementMdsFcfa.toFixed(1),
            decaisse: p.decaisseMdsFcfa.toFixed(1),
            taux: `${p.tauxDecaissementPct}%`,
            statut: p.prochaineTrancheStatut.replace(/_/g, ' ')
          }))
        },
        {
          title: '2. Performance Territoriale Déconcentrée (8 DREN / URSE)',
          description: 'Absorption financière, exécution physique des salles, TBS et prise en charge ESU jusqu\'au niveau communal et villageois.',
          columns: [
            { header: 'DREN / URSE', key: 'nom', width: 1.4 },
            { header: 'Dotation (Mds)', key: 'dot', width: 1.1 },
            { header: 'Absorption', key: 'abs', width: 1.1 },
            { header: 'Exéc. Phys.', key: 'phys', width: 1.1 },
            { header: 'TBS', key: 'tbs', width: 0.9 },
            { header: 'CGDES Actifs', key: 'cgdes', width: 1.1 }
          ],
          data: regions.map(r => ({
            nom: r.nom,
            dot: r.dotationFcseMds.toFixed(1),
            abs: `${r.tauxAbsorptionPct}%`,
            phys: `${r.executionPhysiquePct}%`,
            tbs: `${r.tbsPrimairePct}%`,
            cgdes: r.cgdesActifs.toLocaleString('fr-FR')
          }))
        },
        {
          title: '3. Chaînes d\'Approbation eGov & Passation des Marchés SIGMAP',
          description: 'État des validations multi-niveaux (URSE, CAMOS, PTF/DGCMP, Trésor/ANFICT).',
          columns: [
            { header: 'Référence', key: 'ref', width: 1.6 },
            { header: 'Intitulé', key: 'titre', width: 2.4 },
            { header: 'Montant (M)', key: 'montant', width: 1.0 },
            { header: 'Statut eGov', key: 'statut', width: 1.5 }
          ],
          data: approvals.map(a => ({
            ref: a.reference,
            titre: a.titre.slice(0, 62),
            montant: `${Math.round(a.montantFcfa / 1000000).toLocaleString('fr-FR')} M`,
            statut: a.statut.replace(/_/g, ' ')
          }))
        }
      ],
      recommendations: [
        'Maintenir l\'absorption déconcentrée au-dessus du seuil de 75–80% dans les 8 DREN pour sécuriser les tranches UE & Canada.',
        'Accélérer la réception technique cosignée (Commune + DREN) des salles 63m² avec contrôle strict des rampes PMR (< 8%) et latrines VIP.',
        'Consolider la justification des subventions CGDES/COGES dans les zones ESU (Tillabéri, Diffa) et poursuivre l\'intégration MFPTE des contractuels.'
      ],
      includeSeal: true,
      includeSignature: true,
      signataireAutorite: 'Coordonnateur National CAMOS',
      signataireTitre: 'Cabinet du Premier Ministre · Primature de la République du Niger',
      filename: `CAMOS_Primature_Synthese_eGov_${new Date().toISOString().slice(0, 10)}.pdf`
    });
  }

  static exportKpiMatrixExcel(): void {
    const matrix = this.getAllModulesKpiMatrix();
    const sheetKpis = matrix.map(k => ({
      Module: k.moduleNom,
      Niveau: k.niveauCible,
      Acteur: k.acteurSource,
      Indicateur: k.indicateur,
      Valeur: k.valeurActuelle,
      Cible_PSEF: k.ciblePsef,
      Atteinte_Pct: `${k.tauxAtteintePct}%`,
      Statut: k.statut,
      Observation_CAMOS: k.commentaireCamos
    }));
    const sheetRegions = this.getRegionalDrenUrseNodes().map(r => ({
      Region: r.nom,
      URSE: r.urseResponsable,
      Dotation_FCSE_Mds: r.dotationFcseMds,
      Absorption_Pct: `${r.tauxAbsorptionPct}%`,
      Execution_Physique_Pct: `${r.executionPhysiquePct}%`,
      TBS_Primaire_Pct: `${r.tbsPrimairePct}%`,
      Paillotes_Restantes: r.paillotesRestantes,
      CGDES_Actifs: r.cgdesActifs
    }));
    DocumentExportService.exportToExcel(
      `CAMOS_Primature_Matrice_360_SIGEA_${new Date().toISOString().slice(0, 10)}.xlsx`,
      [
        { sheetName: 'KPIs_InterModules_360', data: sheetKpis },
        { sheetName: '8_DREN_URSE_FCSE', data: sheetRegions }
      ]
    );
  }
}
