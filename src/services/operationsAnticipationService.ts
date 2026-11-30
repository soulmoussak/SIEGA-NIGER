/**
 * SIGEA-MEN Niger - Service Unifié d'Opérations Avancées, Anticipation,
 * Coordination Inter-Directions / Interministérielle, Suivi-Évaluation (S&E)
 * et Référentiel Étendu d'Indicateurs Multi-Niveaux (Cabinet -> Villages).
 */

import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';
import { EsuReferralStorageService } from './esuReferralStorageService';
import { DocumentExportService } from './documentExport';
import { MinisterialPdfExportService } from '../utils/ministerialPdfExport';
import { PARTNER_MINISTRIES_PREROGATIVES, MinisterePartenaireCode } from '../data/nigerTerritorialCrisisReferralData';

export type AdminIndicatorLevel =
  | 'NIVEAU_1_CABINET_SG'
  | 'NIVEAU_2_DIRECTIONS_CENTRALES'
  | 'NIVEAU_3_DREN_REGION'
  | 'NIVEAU_4_DDEN_ICEP_COMMUNE'
  | 'NIVEAU_5_ETABLISSEMENT_VILLAGE';

export type ActivityHorizon = 'EN_COURS' | 'SUIVANT_J7' | 'ANTICIPE_J30' | 'TERMINE';

export interface AnticipatedActivityItem {
  id: string;
  moduleId: string;
  subModuleId?: string;
  titre: string;
  description: string;
  responsableRole: string;
  directionResponsable: string;
  priorite: 'CRITIQUE' | 'HAUTE' | 'NORMALE';
  horizon: ActivityHorizon;
  echeanceDate: string;
  baseLegale: string;
  prochaineActionConcrete: string;
  progressionPct: number;
  acteursImpactes: string[];
}

export type InterDirectionRequestStatus = 'SOUMISE' | 'EN_INSTRUCTION' | 'VISEE' | 'TRAITEE' | 'RELANCE_URGENTE';

export interface InterDirectionRequestItem {
  id: string;
  reference: string;
  typeFlux: 'DEMANDE_ARBITRAGE' | 'RAPPORT_CONSOLIDE' | 'REQUISITION_MOYENS' | 'TRANSMISSION_DOSSIER' | 'ALERTE_CONFORMITE';
  directionEmettrice: string;
  directionDestinataire: string;
  moduleSourceId: string;
  moduleCibleId: string;
  objet: string;
  resumeDemande: string;
  statut: InterDirectionRequestStatus;
  priorite: 'CRITIQUE' | 'HAUTE' | 'NORMALE';
  dateEmission: string;
  echeanceSLA: string;
  auteurNom: string;
  nombreRelances: number;
  observationReponse?: string;
}

export interface InterministerialOperationItem {
  id: string;
  reference: string;
  ministerePartenaireCode: MinisterePartenaireCode;
  ministerePartenaireSigle: string;
  directionPartenaire: string;
  directionMENPilote: string;
  moduleMENLie: string;
  titreOperation: string;
  justificationPrerogative: string;
  regionCible: string;
  beneficiairesEstimes: number;
  statut: 'PLANIFIEE' | 'COMMISSION_MIXTE' | 'EN_EXECUTION' | 'CLOTUREE';
  echeance: string;
  progressionPct: number;
  prochainJalon: string;
}

export type StatutSuiviEvaluation = 'CONFORME_CIBLE' | 'A_SURVEILLER' | 'RETARD_CRITIQUE' | 'EVALUE_CLOTURE';

export interface OperationMEScoreItem {
  id: string;
  codeOperation: string;
  titreOperation: string;
  moduleId: string;
  directionResponsable: string;
  indicateurResultat: string;
  cibleValeur: number;
  realiseValeur: number;
  unite: string;
  tauxExecutionPct: number;
  scoreQualiteME: number;
  delaiRespecte: boolean;
  statutSE: StatutSuiviEvaluation;
  derniereEvaluationDate: string;
  evaluateur: string;
  recommandationCorrective: string;
}

export interface ExtendedLevelIndicator {
  code: string;
  libelle: string;
  niveau: AdminIndicatorLevel;
  niveauLabel: string;
  domaineStatistique:
    | 'SCOLARISATION_ACCES'
    | 'QUALITE_APPRENTISSAGES'
    | 'RH_PEREQUATION'
    | 'INFRASTRUCTURES_WASH'
    | 'CANTINES_PROTECTION'
    | 'FINANCES_LOLF_PTF'
    | 'URGENCES_PDI_CLIMAT'
    | 'INTERMINISTERIEL_ETAT'
    | 'GOUVERNANCE_FIABILITE';
  moduleSourceId: string;
  valeurActuelle: string;
  cible2026: string;
  previsionT1_2027: string;
  ecartCible: string;
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  frequenceCollecte: 'TEMPS_REEL' | 'HEBDOMADAIRE' | 'MENSUEL' | 'TRIMESTRIEL' | 'ANNUEL';
  besoinStatistiqueAnticipe: string;
  statutAnticipation: 'OPTIMAL' | 'VIGILANCE' | 'ANTICIPATION_REQUISE';
  acteursDestinataires: string[];
}

export interface ModuleAnticipationContextSummary {
  moduleId: string;
  activities: AnticipatedActivityItem[];
  interDirectionRequests: InterDirectionRequestItem[];
  interministerialOps: InterministerialOperationItem[];
  meOperations: OperationMEScoreItem[];
  extendedIndicators: ExtendedLevelIndicator[];
  counts: {
    activeTasks: number;
    upcomingTasks: number;
    pendingInterDir: number;
    activeIntermin: number;
    meCritical: number;
    indicatorsAnticipationAlert: number;
  };
}

const STORAGE_ACTIVITIES = 'sigea_ops_anticipated_activities_v1';
const STORAGE_INTERDIR = 'sigea_ops_interdir_requests_v1';
const STORAGE_INTERMIN = 'sigea_ops_intermin_operations_v1';
const STORAGE_ME_OPS = 'sigea_ops_me_scores_v1';

const INITIAL_ACTIVITIES: AnticipatedActivityItem[] = [
  {
    id: 'ACT-ANT-001',
    moduleId: 'DASHBOARD',
    subModuleId: 'dash_kpi',
    titre: 'Arbitrage Mensuel des Écarts Rentrée 2026-2027 (8 DREN)',
    description: 'Consolidation des effectifs inscrits vs capacités d\'accueil et préparation du bordereau Conseil de Cabinet.',
    responsableRole: 'Cabinet / Secrétaire Général / DEP',
    directionResponsable: 'DEP & Secrétariat Général',
    priorite: 'CRITIQUE',
    horizon: 'EN_COURS',
    echeanceDate: '2026-11-18',
    baseLegale: 'Loi 98-12 Art. 14 · Décret 2021-349/PRN',
    prochaineActionConcrete: 'Valider la note de cadrage DRH/DAF sur Maradi et Zinder',
    progressionPct: 72,
    acteursImpactes: ['Ministre', 'SG', 'DEP', '8 DREN']
  },
  {
    id: 'ACT-ANT-002',
    moduleId: 'STAFF_ETABLISSEMENT',
    subModuleId: 'stf_declaration',
    titre: 'Péréquation & Redéploiement 142 Enseignants vers Zones Surchargées',
    description: 'Affectation prioritaire des enseignants déplacés et suppléants vers les écoles hôtes à STR > 55:1.',
    responsableRole: 'DRH / DREN / DDEN',
    directionResponsable: 'DGRH & DREN Diffa/Tillabéri',
    priorite: 'CRITIQUE',
    horizon: 'EN_COURS',
    echeanceDate: '2026-11-19',
    baseLegale: 'Arrêté 0117/MEN · Statut Particulier Éducation',
    prochaineActionConcrete: 'Émettre les 38 ordres de mutation signés numériquement',
    progressionPct: 58,
    acteursImpactes: ['DRH', 'DREN', 'DDEN', 'Directeurs Écoles']
  },
  {
    id: 'ACT-ANT-003',
    moduleId: 'URGENCES_HUMANITAIRES',
    subModuleId: 'hum_kits',
    titre: 'Déblocage Convoi Urgence 24 Tentes ETA 72m² & Kits Dignité WASH',
    description: 'Répondre au déficit identifié sur les fiches F-HUM-INF à Makalondi (Torodi) et Bosso (Diffa).',
    responsableRole: 'Cellule ESU / DAF / Logistique',
    directionResponsable: 'Cellule Urgence ESU & DAF',
    priorite: 'CRITIQUE',
    horizon: 'SUIVANT_J7',
    echeanceDate: '2026-11-21',
    baseLegale: 'Plan National Contingence ESU · Standards INEE',
    prochaineActionConcrete: 'Signer bon de sortie entrepôt central + ordre transport PAM/UNICEF',
    progressionPct: 40,
    acteursImpactes: ['Cellule ESU', 'DAF', 'DREN Tillabéri', 'DREN Diffa']
  },
  {
    id: 'ACT-ANT-004',
    moduleId: 'REFERENCEMENT_INTERMINISTERIEL',
    subModuleId: 'ref_guichet',
    titre: 'Audiences Foraines État Civil — Dossiers Candidats PDI Sans Acte',
    description: 'Transmission groupée des listes NIM provisoires des candidats CFEPD/BEPC vers DREC/Mairies.',
    responsableRole: 'DEXCO / Chef Étab. / Référent Interministériel',
    directionResponsable: 'DEXCO & Intérieur (DREC)',
    priorite: 'HAUTE',
    horizon: 'SUIVANT_J7',
    echeanceDate: '2026-11-24',
    baseLegale: 'Décret Attributions Ministères · Circulaire DEXCO Art. 4',
    prochaineActionConcrete: 'Joindre les PV de témoignage parent/CGDES aux 18 bordereaux prêts',
    progressionPct: 65,
    acteursImpactes: ['DEXCO', 'Intérieur DREC', 'Mairies', 'CEG/Écoles']
  },
  {
    id: 'ACT-ANT-005',
    moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    subModuleId: 'terr_villages',
    titre: 'Collecte Statistique Anticipée des Écoles Villages Zones Blanches (SMS)',
    description: 'Bouclage mensuel des remontées effectifs, paillotes et points d\'eau des 266 communes.',
    responsableRole: 'ICEP / Chefs Secteur / Directeurs Villages',
    directionResponsable: 'DEP & Gouvernance Territoriale',
    priorite: 'HAUTE',
    horizon: 'SUIVANT_J7',
    echeanceDate: '2026-11-25',
    baseLegale: 'Loi 2002-014 Transfert Communal · CCT V5.0',
    prochaineActionConcrete: 'Relancer les 14 secteurs en retard via passerelle SMS USSD',
    progressionPct: 81,
    acteursImpactes: ['ICEP', 'Mairies', 'Directeurs Écoles', 'CGDES']
  },
  {
    id: 'ACT-ANT-006',
    moduleId: 'INFRASTRUCTURES',
    subModuleId: 'inf_projets',
    titre: 'Réception Technique Programme Zéro Paillote — Lot T2 (94 Salles)',
    description: 'Inspection génie civil DIES et certification des PV de réception avant mandatement DAF.',
    responsableRole: 'DIES / DAF / DREN',
    directionResponsable: 'DIES & DAF',
    priorite: 'HAUTE',
    horizon: 'ANTICIPE_J30',
    echeanceDate: '2026-12-05',
    baseLegale: 'Directive Présidentielle Zéro Paillote · Code Marchés Publics',
    prochaineActionConcrete: 'Planifier missions conjointes DIES/DDEP à Dosso et Tahoua',
    progressionPct: 45,
    acteursImpactes: ['DIES', 'DAF', 'DDEP', 'CGDES']
  },
  {
    id: 'ACT-ANT-007',
    moduleId: 'CANTINES_NUTRITION',
    subModuleId: 'can_stocks',
    titre: 'Pré-positionnement Stock Vivres Cantines PAM — Zones Enclavées T1',
    description: 'Anticiper les besoins de 185 000 rationnaires avant la hausse saisonnière des prix céréaliers.',
    responsableRole: 'DPS_CS / PAM / COGES',
    directionResponsable: 'DPS_CS & DAF',
    priorite: 'HAUTE',
    horizon: 'ANTICIPE_J30',
    echeanceDate: '2026-12-10',
    baseLegale: 'Politique Nationale Alimentation Scolaire · Accord PAM-MEN',
    prochaineActionConcrete: 'Valider les bons de répartition communaux pour Maradi et Zinder',
    progressionPct: 50,
    acteursImpactes: ['DPS_CS', 'COGES', 'PAM', 'DREN']
  },
  {
    id: 'ACT-ANT-008',
    moduleId: 'EXAMENS',
    subModuleId: 'exm_inscription',
    titre: 'Pré-ouverture Registre Biométrique & Dérogations Examens 2027',
    description: 'Vérification anticipée de la cohérence INE/NINA et validation des centres d\'examen en zone de repli.',
    responsableRole: 'DEXCO / Proviseurs / Principaux',
    directionResponsable: 'DEXCO & DSI',
    priorite: 'NORMALE',
    horizon: 'ANTICIPE_J30',
    echeanceDate: '2026-12-15',
    baseLegale: 'Règlement Général des Examens et Concours du Niger',
    prochaineActionConcrete: 'Tester le module d\'import des listes candidates CEG/Lycées',
    progressionPct: 30,
    acteursImpactes: ['DEXCO', 'DSI', 'Proviseurs', 'Principaux']
  },
  {
    id: 'ACT-ANT-009',
    moduleId: 'RAPPORTS',
    subModuleId: 'rap_observatoire_qualite',
    titre: 'Clôture Trimestrielle Annuaire Statistique & Consolidation 9 Directions',
    description: 'Obtention des 3 derniers visas directoriaux manquants dans le Registre Central Unique avant publication.',
    responsableRole: 'DEP / Secrétariat Général / 9 Directeurs',
    directionResponsable: 'DEP & Secrétariat Général',
    priorite: 'CRITIQUE',
    horizon: 'EN_COURS',
    echeanceDate: '2026-11-20',
    baseLegale: 'Décret 2021-349/PRN · Loi 2017-28 WORM',
    prochaineActionConcrete: 'Appeler la validation électronique DGEPP et DFIC',
    progressionPct: 78,
    acteursImpactes: ['SG', 'DEP', '9 Directions Centrales']
  },
  {
    id: 'ACT-ANT-010',
    moduleId: 'FINANCES_MATERIEL',
    subModuleId: 'fin_budget',
    titre: 'Revue d\'Exécution LOLF T4 & Réallocation Lignes Contingence',
    description: 'Arbitrage des reliquats Titre 3/Titre 5 vers les subventions COGES et kits pédagogiques.',
    responsableRole: 'DAF / Contrôle Financier / Cabinet',
    directionResponsable: 'DAF & Cabinet',
    priorite: 'HAUTE',
    horizon: 'SUIVANT_J7',
    echeanceDate: '2026-11-26',
    baseLegale: 'Loi Organique relative aux Lois de Finances (LOLF UEMOA)',
    prochaineActionConcrete: 'Produire le tableau de virements DAF vers MF/DGB',
    progressionPct: 62,
    acteursImpactes: ['DAF', 'Ministère Finances', 'Cabinet', 'COGES']
  }
];

const INITIAL_INTERDIR_REQUESTS: InterDirectionRequestItem[] = [
  {
    id: 'IDR-2026-001',
    reference: 'SAISINE-DEP-DRH-2026-084',
    typeFlux: 'DEMANDE_ARBITRAGE',
    directionEmettrice: 'DEP (Études & Programmation)',
    directionDestinataire: 'DRH (Ressources Humaines)',
    moduleSourceId: 'DEP',
    moduleCibleId: 'DRH',
    objet: 'Déficit critique de 312 maîtres dans les secteurs ruraux de Maradi et Zinder',
    resumeDemande: 'L\'extraction carte scolaire montre un ratio STR > 58:1 dans 47 écoles rurales tandis que 38 enseignants déplacés restent en attente de poste.',
    statut: 'EN_INSTRUCTION',
    priorite: 'CRITIQUE',
    dateEmission: '2026-11-11',
    echeanceSLA: '2026-11-16',
    auteurNom: 'Dr. Ousmane Djibo (DEP)',
    nombreRelances: 1,
    observationReponse: 'Plan de redéploiement en cours de signature par la DRH.'
  },
  {
    id: 'IDR-2026-002',
    reference: 'REQ-ESU-DAF-2026-041',
    typeFlux: 'REQUISITION_MOYENS',
    directionEmettrice: 'Cellule Urgences ESU',
    directionDestinataire: 'DAF (Affaires Financières)',
    moduleSourceId: 'URGENCES_HUMANITAIRES',
    moduleCibleId: 'DAF',
    objet: 'Engagement urgence 24 tentes ETA 72m² & 1 500 kits scolaires Tillabéri/Diffa',
    resumeDemande: 'Suite aux fiches dégâts F-HUM-INF validées par les DREN, sollicitation de déblocage sur la ligne réserve de contingence.',
    statut: 'VISEE',
    priorite: 'CRITIQUE',
    dateEmission: '2026-11-12',
    echeanceSLA: '2026-11-15',
    auteurNom: 'Point Focal National ESU',
    nombreRelances: 0,
    observationReponse: 'Visé par DAF ; bon d\'engagement transmis au Contrôle Financier.'
  },
  {
    id: 'IDR-2026-003',
    reference: 'RAPP-DREN-SG-2026-112',
    typeFlux: 'RAPPORT_CONSOLIDE',
    directionEmettrice: 'DREN Tillabéri & DREN Diffa',
    directionDestinataire: 'Secrétariat Général (SG) / Cabinet',
    moduleSourceId: 'PILOTAGE_TERRITORIAL_DREN',
    moduleCibleId: 'PILOTAGE_TRANSVERSAL_SG',
    objet: 'Rapport hebdomadaire consolidé continuité éducative & centres ETAPE',
    resumeDemande: 'Synthèse des 63 écoles en zones rouges/orange, taux d\'ouverture 87% et effectifs PDI accueillis.',
    statut: 'TRAITEE',
    priorite: 'HAUTE',
    dateEmission: '2026-11-10',
    echeanceSLA: '2026-11-12',
    auteurNom: 'Mme Aïchatou Boubacar (DREN Tillabéri)',
    nombreRelances: 0,
    observationReponse: 'Intégré au tableau de bord du Conseil de Cabinet.'
  },
  {
    id: 'IDR-2026-004',
    reference: 'TRANS-DEXCO-DGAENF-2026-029',
    typeFlux: 'TRANSMISSION_DOSSIER',
    directionEmettrice: 'DGAENF (Alphabétisation & Éduc. Non Formelle)',
    directionDestinataire: 'DEXCO (Examens & Concours)',
    moduleSourceId: 'SCOLARISATION_REFUGIES_PDI',
    moduleCibleId: 'EXAMENS',
    objet: 'Liste certifiée de 218 apprenants passerelles candidats libres au CFEPD',
    resumeDemande: 'Validation des équivalences de niveau et attribution des numéros de table dérogatoires pour apprenants PDI/réfugiés.',
    statut: 'SOUMISE',
    priorite: 'HAUTE',
    dateEmission: '2026-11-13',
    echeanceSLA: '2026-11-20',
    auteurNom: 'Inspecteur IAENF Téra',
    nombreRelances: 0
  },
  {
    id: 'IDR-2026-005',
    reference: 'CONF-IGE-DIES-2026-017',
    typeFlux: 'ALERTE_CONFORMITE',
    directionEmettrice: 'IGE (Inspection Générale) & DPS_CS',
    directionDestinataire: 'DIES (Infrastructures Scolaires)',
    moduleSourceId: 'INSPECTION',
    moduleCibleId: 'INFRASTRUCTURES',
    objet: 'Priorisation forages solaires & latrines filles — 19 écoles villages isolées',
    resumeDemande: 'Les fiches F-TERR-30 signalent l\'absence de point d\'eau potable impactant la rétention des jeunes filles.',
    statut: 'RELANCE_URGENTE',
    priorite: 'HAUTE',
    dateEmission: '2026-11-05',
    echeanceSLA: '2026-11-14',
    auteurNom: 'Inspection Générale MEN',
    nombreRelances: 2,
    observationReponse: 'Inscription au lot hydraulique scolaire DIES T1.'
  }
];

const INITIAL_INTERMIN_OPS: InterministerialOperationItem[] = [
  {
    id: 'IOP-001',
    reference: 'CM-MEN-INT-2026-01',
    ministerePartenaireCode: 'INTERIEUR_DREC_CNE_FDS',
    ministerePartenaireSigle: 'Intérieur / DREC & FDS',
    directionPartenaire: 'DREC État Civil & Commandement Sécurisation',
    directionMENPilote: 'DEXCO & Cellule ESU',
    moduleMENLie: 'REFERENCEMENT_INTERMINISTERIEL',
    titreOperation: 'Opération Foraine Jugements Supplétifs Candidats PDI & Réfugiés',
    justificationPrerogative: 'La délivrance des actes d\'état civil et attestations CNE relève du Ministère de l\'Intérieur et de la Justice.',
    regionCible: 'Tillabéri & Diffa',
    beneficiairesEstimes: 1480,
    statut: 'EN_EXECUTION',
    echeance: '2026-12-01',
    progressionPct: 68,
    prochainJalon: 'Audience foraine commune de Torodi & Bosso'
  },
  {
    id: 'IOP-002',
    reference: 'CM-MEN-MSP-2026-02',
    ministerePartenaireCode: 'SANTE_PUBLIQUE_MSP',
    ministerePartenaireSigle: 'Santé Publique (MSP)',
    directionPartenaire: 'Direction Santé Scolaire & CSI Districts / CRENAS',
    directionMENPilote: 'DPS_CS (Santé Scolaire & Cantines)',
    moduleMENLie: 'SANTE_SCOLAIRE',
    titreOperation: 'Campagne Conjointe Dépistage Malnutrition & Vaccination PEV en Zones PDI',
    justificationPrerogative: 'Le dépistage scolaire est assuré par le MEN ; les soins cliniques et suppléments thérapeutiques relèvent du MSP.',
    regionCible: 'Diffa, Maradi & Zinder',
    beneficiairesEstimes: 42500,
    statut: 'EN_EXECUTION',
    echeance: '2026-11-28',
    progressionPct: 74,
    prochainJalon: 'Remise bordereau mensuel CRENAS au District Sanitaire'
  },
  {
    id: 'IOP-003',
    reference: 'CM-MEN-MAS-2026-03',
    ministerePartenaireCode: 'ACTION_SOCIALE_PROTECTION',
    ministerePartenaireSigle: 'Action Sociale (MASPFPE)',
    directionPartenaire: 'Direction Protection de l\'Enfant & Cellules ENA',
    directionMENPilote: 'Cellule ESU & Conseillers Orientation',
    moduleMENLie: 'URGENCES_HUMANITAIRES',
    titreOperation: 'Guichet Rapide 24h Protection Enfants Non Accompagnés (ENA) & VBG',
    justificationPrerogative: 'Le MEN garantit le maintien en classe ; l\'enquête sociale, tutelle et famille d\'accueil relèvent de l\'Action Sociale.',
    regionCible: 'Diffa, Tillabéri & Tahoua',
    beneficiairesEstimes: 315,
    statut: 'COMMISSION_MIXTE',
    echeance: '2026-11-22',
    progressionPct: 82,
    prochainJalon: 'Revue conjointe trimestrielle 24 dossiers sensibles'
  },
  {
    id: 'IOP-004',
    reference: 'CM-MEN-MFP-2026-04',
    ministerePartenaireCode: 'MEFTP',
    ministerePartenaireSigle: 'Formation Prof. (MEFTP)',
    directionPartenaire: 'Centres de Formation Professionnelle (CFP) & Apprentissage',
    directionMENPilote: 'DGAENF & DESG',
    moduleMENLie: 'SCOLARISATION_REFUGIES_PDI',
    titreOperation: 'Passerelle Qualifiante Jeunes AENF/Décrocheurs vers Métiers Solaire & BTP',
    justificationPrerogative: 'Alphabétisation fonctionnelle et 1er cycle relèvent du MEN ; la certification CQP/CAP métier relève du MEFTP.',
    regionCible: 'Tillabéri, Tahoua & Dosso',
    beneficiairesEstimes: 890,
    statut: 'PLANIFIEE',
    echeance: '2026-12-10',
    progressionPct: 45,
    prochainJalon: 'Validation liste 180 jeunes par la commission CFP Téra'
  },
  {
    id: 'IOP-005',
    reference: 'CM-MEN-MAT-2026-05',
    ministerePartenaireCode: 'DEV_COMMUNAUTAIRE',
    ministerePartenaireSigle: 'Dév. Communautaire / Aménagement',
    directionPartenaire: 'Génie Rural & Collectivités Territoriales',
    directionMENPilote: 'DIES & Gouvernance Villages',
    moduleMENLie: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    titreOperation: 'Relocalisation Foncière Écoles Riveraines Hors Zones Inondables',
    justificationPrerogative: 'L\'affectation domaniale des parcelles sûres et digues de protection relève des Mairies et du Développement Communautaire.',
    regionCible: 'Dosso (Gaya/Tanda) & Niamey',
    beneficiairesEstimes: 3400,
    statut: 'EN_EXECUTION',
    echeance: '2026-12-18',
    progressionPct: 55,
    prochainJalon: 'Bornage officiel 7 sites hors crue du Fleuve Niger'
  }
];

const INITIAL_ME_OPERATIONS: OperationMEScoreItem[] = [
  {
    id: 'SE-OP-01',
    codeOperation: 'OP-MEN-2026-ZP',
    titreOperation: 'Remplacement des Salles en Paillotes (Programme Zéro Paillote)',
    moduleId: 'INFRASTRUCTURES',
    directionResponsable: 'DIES',
    indicateurResultat: 'Salles en dur livrées avec PV officiel',
    cibleValeur: 450,
    realiseValeur: 356,
    unite: 'salles',
    tauxExecutionPct: 79.1,
    scoreQualiteME: 84,
    delaiRespecte: true,
    statutSE: 'A_SURVEILLER',
    derniereEvaluationDate: '2026-11-10',
    evaluateur: 'Mission Conjointe IGE / DIES',
    recommandationCorrective: 'Accélérer les levées de réserves sur les chantiers de Zinder et Tahoua.'
  },
  {
    id: 'SE-OP-02',
    codeOperation: 'OP-MEN-2026-RH',
    titreOperation: 'Déploiement & Prise de Service Effec. Enseignants 2026-2027',
    moduleId: 'STAFF_ETABLISSEMENT',
    directionResponsable: 'DRH',
    indicateurResultat: 'Postes effectivement pourvus & visés ICEP',
    cibleValeur: 14200,
    realiseValeur: 12496,
    unite: 'enseignants',
    tauxExecutionPct: 88.0,
    scoreQualiteME: 86,
    delaiRespecte: false,
    statutSE: 'A_SURVEILLER',
    derniereEvaluationDate: '2026-11-12',
    evaluateur: 'DRH / Inspection Services',
    recommandationCorrective: 'Clôturer la vague de redéploiement des enseignants PDI en attente.'
  },
  {
    id: 'SE-OP-03',
    codeOperation: 'OP-MEN-2026-ESU',
    titreOperation: 'Déploiement Kits Urgence, Tentes ETA & Scolarisation PDI',
    moduleId: 'URGENCES_HUMANITAIRES',
    directionResponsable: 'Cellule ESU / DREN',
    indicateurResultat: 'Élèves zones de crise réintégrés en ETA / École hôte',
    cibleValeur: 135000,
    realiseValeur: 124126,
    unite: 'élèves',
    tauxExecutionPct: 91.9,
    scoreQualiteME: 88,
    delaiRespecte: true,
    statutSE: 'CONFORME_CIBLE',
    derniereEvaluationDate: '2026-11-13',
    evaluateur: 'Cellule ESU / Cluster Éducation',
    recommandationCorrective: 'Combler le reliquat de tentes ETA à Bosso (Diffa) et Torodi.'
  },
  {
    id: 'SE-OP-04',
    codeOperation: 'OP-MEN-2026-CAN',
    titreOperation: 'Approvisionnement Cantines Scolaires & Rétention Filles',
    moduleId: 'CANTINES_NUTRITION',
    directionResponsable: 'DPS_CS',
    indicateurResultat: 'Rationnaires servis régulièrement (≥ 18j/mois)',
    cibleValeur: 195000,
    realiseValeur: 185000,
    unite: 'élèves',
    tauxExecutionPct: 94.9,
    scoreQualiteME: 93,
    delaiRespecte: true,
    statutSE: 'CONFORME_CIBLE',
    derniereEvaluationDate: '2026-11-11',
    evaluateur: 'DPS_CS / PAM Niger',
    recommandationCorrective: 'Maintenir la réserve tampon pour les communes de Diffa et Tillabéri.'
  },
  {
    id: 'SE-OP-05',
    codeOperation: 'OP-MEN-2026-REF',
    titreOperation: 'Traçabilité des Référencements Interministériels (7 Ministères)',
    moduleId: 'REFERENCEMENT_INTERMINISTERIEL',
    directionResponsable: 'Cabinet / Point Focal Interministériel',
    indicateurResultat: 'Dossiers accusés réception < 72h par ministère cible',
    cibleValeur: 100,
    realiseValeur: 76,
    unite: '% SLA respecté',
    tauxExecutionPct: 76.0,
    scoreQualiteME: 79,
    delaiRespecte: false,
    statutSE: 'RETARD_CRITIQUE',
    derniereEvaluationDate: '2026-11-13',
    evaluateur: 'Secrétariat Général MEN',
    recommandationCorrective: 'Activer le protocole d\'escalade hebdomadaire avec DREC Intérieur et MEFTP.'
  },
  {
    id: 'SE-OP-06',
    codeOperation: 'OP-MEN-2026-TER',
    titreOperation: 'Couverture Statistique Communes & Écoles de Villages (F-TERR-30)',
    moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    directionResponsable: 'DEP / DDEN / ICEP',
    indicateurResultat: 'Communes & villages ayant remonté la fiche complète',
    cibleValeur: 266,
    realiseValeur: 249,
    unite: 'communes',
    tauxExecutionPct: 93.6,
    scoreQualiteME: 91,
    delaiRespecte: true,
    statutSE: 'CONFORME_CIBLE',
    derniereEvaluationDate: '2026-11-12',
    evaluateur: 'DEP Statistique',
    recommandationCorrective: 'Assister les 17 dernières communes rurales via relais SMS hors-ligne.'
  },
  {
    id: 'SE-OP-07',
    codeOperation: 'OP-MEN-2026-INS',
    titreOperation: 'Inspections Pédagogiques & Encadrement CAPED',
    moduleId: 'INSPECTION',
    directionResponsable: 'IGE / IPR / ICEP',
    indicateurResultat: 'Visites pédagogiques formatives réalisées T1',
    cibleValeur: 2400,
    realiseValeur: 1940,
    unite: 'visites',
    tauxExecutionPct: 80.8,
    scoreQualiteME: 85,
    delaiRespecte: true,
    statutSE: 'CONFORME_CIBLE',
    derniereEvaluationDate: '2026-11-09',
    evaluateur: 'Inspection Générale Éducation',
    recommandationCorrective: 'Prioriser les maîtres nouvellement recrutés en classes bilingues.'
  },
  {
    id: 'SE-OP-08',
    codeOperation: 'OP-MEN-2026-LOLF',
    titreOperation: 'Exécution Budgétaire LOLF & Subventions Directes COGES',
    moduleId: 'FINANCES_MATERIEL',
    directionResponsable: 'DAF',
    indicateurResultat: 'Taux d\'engagement crédits fonctionnement & cantines',
    cibleValeur: 85,
    realiseValeur: 79.1,
    unite: '% budget',
    tauxExecutionPct: 93.1,
    scoreQualiteME: 89,
    delaiRespecte: true,
    statutSE: 'CONFORME_CIBLE',
    derniereEvaluationDate: '2026-11-13',
    evaluateur: 'DAF / Contrôle Interne',
    recommandationCorrective: 'Sécuriser les justificatifs COGES pour le déblocage de la 2e tranche.'
  }
];

export const EXTENDED_MULTI_LEVEL_INDICATORS: ExtendedLevelIndicator[] = [
  // NIVEAU 1 : CABINET, PRÉSIDENCE & SECRÉTARIAT GÉNÉRAL
  {
    code: 'IND-N1-IQSE',
    libelle: 'Indice Global de Qualité du Service Éducatif (IQSE National)',
    niveau: 'NIVEAU_1_CABINET_SG',
    niveauLabel: '1. Cabinet Ministériel & Secrétariat Général',
    domaineStatistique: 'GOUVERNANCE_FIABILITE',
    moduleSourceId: 'RAPPORTS',
    valeurActuelle: '70.6 / 100',
    cible2026: '78.0 / 100',
    previsionT1_2027: '74.5 / 100',
    ecartCible: '-7.4 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TEMPS_REEL',
    besoinStatistiqueAnticipe: 'Calibration pondération Q2 sur infrastructures et redéploiement RH rural',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['Ministre', 'Présidence', 'SG', 'PTF']
  },
  {
    code: 'IND-N1-BUDGET-EDU',
    libelle: 'Part Exécutée du Budget Sectoriel Éducation (LOLF Titres 2-5)',
    niveau: 'NIVEAU_1_CABINET_SG',
    niveauLabel: '1. Cabinet Ministériel & Secrétariat Général',
    domaineStatistique: 'FINANCES_LOLF_PTF',
    moduleSourceId: 'FINANCES_MATERIEL',
    valeurActuelle: '79.1%',
    cible2026: '90.0%',
    previsionT1_2027: '88.4%',
    ecartCible: '-10.9 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Prévision d\'accélération des décaissements d\'urgence fin d\'exercice',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['Ministre', 'DAF', 'Ministère Finances']
  },
  {
    code: 'IND-N1-TBS-PRIM',
    libelle: 'Taux Brut de Scolarisation Primaire (TBS National Consolidé)',
    niveau: 'NIVEAU_1_CABINET_SG',
    niveauLabel: '1. Cabinet Ministériel & Secrétariat Général',
    domaineStatistique: 'SCOLARISATION_ACCES',
    moduleSourceId: 'DASHBOARD',
    valeurActuelle: '78.4%',
    cible2026: '83.5%',
    previsionT1_2027: '81.2%',
    ecartCible: '-5.1 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TRIMESTRIEL',
    besoinStatistiqueAnticipe: 'Intégration statistique des cohortes PDI et classes passerelles AENF',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['Cabinet', 'DEP', 'UNESCO', 'Banque Mondiale']
  },
  {
    code: 'IND-N1-PARITE-IPG',
    libelle: 'Indice de Parité Genre (IPG Filles/Garçons Tous Cycles)',
    niveau: 'NIVEAU_1_CABINET_SG',
    niveauLabel: '1. Cabinet Ministériel & Secrétariat Général',
    domaineStatistique: 'SCOLARISATION_ACCES',
    moduleSourceId: 'TABLEAU_DE_BORD_NATIONAL',
    valeurActuelle: '0.89',
    cible2026: '0.96',
    previsionT1_2027: '0.92',
    ecartCible: '-0.07',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TRIMESTRIEL',
    besoinStatistiqueAnticipe: 'Suivi décrochage filles au passage CM2 -> 6ème par commune',
    statutAnticipation: 'OPTIMAL',
    acteursDestinataires: ['Cabinet', 'DPS_CS', 'UNICEF', 'COGES']
  },
  {
    code: 'IND-N1-WORM-IFD',
    libelle: 'Indice de Fiabilité Statistique & Intégrité WORM (IFD)',
    niveau: 'NIVEAU_1_CABINET_SG',
    niveauLabel: '1. Cabinet Ministériel & Secrétariat Général',
    domaineStatistique: 'GOUVERNANCE_FIABILITE',
    moduleSourceId: 'CONTROLE_CONFORMITE',
    valeurActuelle: '96.5%',
    cible2026: '99.0%',
    previsionT1_2027: '97.8%',
    ecartCible: '-2.5 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TEMPS_REEL',
    besoinStatistiqueAnticipe: 'Audit automatisé anti-doublons INE/Matricule avant Annuaire Officiel',
    statutAnticipation: 'OPTIMAL',
    acteursDestinataires: ['SG', 'DSI', 'Audit Interne', 'DEP']
  },

  // NIVEAU 2 : DIRECTIONS CENTRALES (DEP, DRH, DAF, DIES, DEXCO, DGAENF, IGE)
  {
    code: 'IND-N2-STR-NAT',
    libelle: 'Ratio Élèves / Enseignant Moyen (STR Primaire Public)',
    niveau: 'NIVEAU_2_DIRECTIONS_CENTRALES',
    niveauLabel: '2. Directions Générales Centrales',
    domaineStatistique: 'RH_PEREQUATION',
    moduleSourceId: 'DRH',
    valeurActuelle: '57.0 : 1',
    cible2026: '45.0 : 1',
    previsionT1_2027: '52.4 : 1',
    ecartCible: '+12.0 élèves',
    tendance: 'BAISSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Projection recrutement contractuels & péréquation inter-DREN T1 2027',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['DRH', 'DEP', 'DAF']
  },
  {
    code: 'IND-N2-ZEROPAIL',
    libelle: 'Taux d\'Élimination des Classes en Paillotes (DIES)',
    niveau: 'NIVEAU_2_DIRECTIONS_CENTRALES',
    niveauLabel: '2. Directions Générales Centrales',
    domaineStatistique: 'INFRASTRUCTURES_WASH',
    moduleSourceId: 'INFRASTRUCTURES',
    valeurActuelle: '79.1% réalisé',
    cible2026: '100% lot 2026',
    previsionT1_2027: '91.5%',
    ecartCible: '-20.9 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Cartographie GPS des paillotes résiduelles vulnérables aux incendies',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['DIES', 'DAF', 'Cabinet']
  },
  {
    code: 'IND-N2-REUSSITE-EXAM',
    libelle: 'Taux de Réussite Prévisionnel Examens Nationaux (CFEPD / BEPC / BAC)',
    niveau: 'NIVEAU_2_DIRECTIONS_CENTRALES',
    niveauLabel: '2. Directions Générales Centrales',
    domaineStatistique: 'QUALITE_APPRENTISSAGES',
    moduleSourceId: 'EXAMENS',
    valeurActuelle: '58.4% (sim. T1)',
    cible2026: '65.0%',
    previsionT1_2027: '61.8%',
    ecartCible: '-6.6 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TRIMESTRIEL',
    besoinStatistiqueAnticipe: 'Détection précoce des établissements < 35% aux évaluations trimestrielles',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['DEXCO', 'IGE', 'DESG']
  },
  {
    code: 'IND-N2-ACTES-PDI',
    libelle: 'Couverture Actes État Civil / Dérogations Candidats PDI (Interministériel)',
    niveau: 'NIVEAU_2_DIRECTIONS_CENTRALES',
    niveauLabel: '2. Directions Générales Centrales',
    domaineStatistique: 'INTERMINISTERIEL_ETAT',
    moduleSourceId: 'REFERENCEMENT_INTERMINISTERIEL',
    valeurActuelle: '68.5%',
    cible2026: '100% candidats',
    previsionT1_2027: '89.0%',
    ecartCible: '-31.5 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'HEBDOMADAIRE',
    besoinStatistiqueAnticipe: 'Liste nominative par commune des élèves sans jugement supplétif à M-3',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['DEXCO', 'Ministère Intérieur DREC', 'DGAENF']
  },
  {
    code: 'IND-N2-REGISTRE-9DIR',
    libelle: 'Taux de Consolidation Validée des 9 Directions Centrales',
    niveau: 'NIVEAU_2_DIRECTIONS_CENTRALES',
    niveauLabel: '2. Directions Générales Centrales',
    domaineStatistique: 'GOUVERNANCE_FIABILITE',
    moduleSourceId: 'DIRECTIONS_SECTORIELLES',
    valeurActuelle: '7 / 9 (77.8%)',
    cible2026: '9 / 9 (100%)',
    previsionT1_2027: '100%',
    ecartCible: '-2 directions',
    tendance: 'HAUSSE',
    frequenceCollecte: 'HEBDOMADAIRE',
    besoinStatistiqueAnticipe: 'Clôture du Registre Central Unique avant extraction Annuaire DEP',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['DEP', 'SG', '9 Directeurs Centraux']
  },
  {
    code: 'IND-N2-DECAIS-PTF',
    libelle: 'Taux de Décaissement des Conventions PTF & Projets Partenaires',
    niveau: 'NIVEAU_2_DIRECTIONS_CENTRALES',
    niveauLabel: '2. Directions Générales Centrales',
    domaineStatistique: 'FINANCES_LOLF_PTF',
    moduleSourceId: 'PORTAIL_PTF',
    valeurActuelle: '82.0%',
    cible2026: '85.0%',
    previsionT1_2027: '86.5%',
    ecartCible: '-3.0 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Justification trimestrielle des décaissements UNICEF / PAM / GPE',
    statutAnticipation: 'OPTIMAL',
    acteursDestinataires: ['DAF', 'DEP', 'PTF']
  },

  // NIVEAU 3 : 8 DIRECTIONS RÉGIONALES (DREN)
  {
    code: 'IND-N3-DREN-RENTREE',
    libelle: 'Taux d\'Effectivité de la Rentrée & Ouverture Écoles (8 DREN)',
    niveau: 'NIVEAU_3_DREN_REGION',
    niveauLabel: '3. Directions Régionales (8 DREN)',
    domaineStatistique: 'SCOLARISATION_ACCES',
    moduleSourceId: 'PILOTAGE_TERRITORIAL_DREN',
    valeurActuelle: '88.8% moy. nat.',
    cible2026: '96.0%',
    previsionT1_2027: '92.1%',
    ecartCible: '-7.2 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'HEBDOMADAIRE',
    besoinStatistiqueAnticipe: 'Ventilation détaillée Diffa (82%) et Tahoua (84%) vs Niamey (96%)',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['8 DREN', 'SG', 'DEP']
  },
  {
    code: 'IND-N3-DREN-PDI-CONTINUITE',
    libelle: 'Taux de Réintégration Scolaire des Élèves PDI / Réfugiés en Zones Crise',
    niveau: 'NIVEAU_3_DREN_REGION',
    niveauLabel: '3. Directions Régionales (8 DREN)',
    domaineStatistique: 'URGENCES_PDI_CLIMAT',
    moduleSourceId: 'SCOLARISATION_REFUGIES_PDI',
    valeurActuelle: '91.9%',
    cible2026: '98.0%',
    previsionT1_2027: '94.6%',
    ecartCible: '-6.1 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TEMPS_REEL',
    besoinStatistiqueAnticipe: 'Anticiper flux de rentrée d\'hiver des sites ETAPE vers écoles hôtes',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['DREN Tillabéri', 'DREN Diffa', 'DREN Tahoua', 'Cellule ESU']
  },
  {
    code: 'IND-N3-DREN-BILINGUE',
    libelle: 'Part des Classes Primaires Pratiquant l\'Enseignement Bilingue Homologué',
    niveau: 'NIVEAU_3_DREN_REGION',
    niveauLabel: '3. Directions Régionales (8 DREN)',
    domaineStatistique: 'QUALITE_APPRENTISSAGES',
    moduleSourceId: 'INSPECTION',
    valeurActuelle: '38.4%',
    cible2026: '50.0%',
    previsionT1_2027: '44.0%',
    ecartCible: '-11.6 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TRIMESTRIEL',
    besoinStatistiqueAnticipe: 'Dotation manuels Hausa, Zarma, Fulfulde, Tamajaq et Kanuri avant Q2',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['DREN', 'DGAENF', 'IGE']
  },
  {
    code: 'IND-N3-DREN-DECROCHAGE',
    libelle: 'Risque Prévisionnel de Décrochage Trimestriel Régional',
    niveau: 'NIVEAU_3_DREN_REGION',
    niveauLabel: '3. Directions Régionales (8 DREN)',
    domaineStatistique: 'SCOLARISATION_ACCES',
    moduleSourceId: 'ASSIDUITE_DECROCHAGE',
    valeurActuelle: '8.7% moy.',
    cible2026: '< 5.0%',
    previsionT1_2027: '7.1%',
    ecartCible: '+3.7 pts',
    tendance: 'BAISSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Ciblage préventif cantines & transfert social dans les zones > 11%',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['DREN', 'DPS_CS', 'MASPFPE Action Sociale']
  },
  {
    code: 'IND-N3-DREN-HYDROMETEO',
    libelle: 'Établissements en Alerte Hydro-Climatique / Risque Crue Niger',
    niveau: 'NIVEAU_3_DREN_REGION',
    niveauLabel: '3. Directions Régionales (8 DREN)',
    domaineStatistique: 'URGENCES_PDI_CLIMAT',
    moduleSourceId: 'URGENCES_HYDRO_CLIMAT',
    valeurActuelle: '19 sites veille',
    cible2026: '100% plan repli',
    previsionT1_2027: '12 sites sécurisés',
    ecartCible: '7 relocalisations',
    tendance: 'STABLE',
    frequenceCollecte: 'TEMPS_REEL',
    besoinStatistiqueAnticipe: 'Croisement prévisions hydrologiques avec parcelles de repli MATDC',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['DREN Dosso/Niamey/Tillabéri', 'DIES', 'MATDC']
  },

  // NIVEAU 4 : DDEN, INSPECTIONS (ICEP/IESG/IAENF) & 266 COMMUNES
  {
    code: 'IND-N4-ICEP-VISITES',
    libelle: 'Taux d\'Couverture des Visites Pédagogiques par Circonscription ICEP',
    niveau: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
    niveauLabel: '4. DDEN, Inspections (ICEP/IESG) & 266 Communes',
    domaineStatistique: 'QUALITE_APPRENTISSAGES',
    moduleSourceId: 'INSPECTION',
    valeurActuelle: '80.8% (1 940 vis.)',
    cible2026: '95.0% (2 400 vis.)',
    previsionT1_2027: '89.5%',
    ecartCible: '-14.2 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Planification moto-carburant et ordres de mission ICEP rurales',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['ICEP', 'IESG', 'DDEN', 'IGE']
  },
  {
    code: 'IND-N4-COMMUNE-REMONTEE',
    libelle: 'Taux de Remontée Statistique Complète des 266 Communes (F-TERR-30)',
    niveau: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
    niveauLabel: '4. DDEN, Inspections (ICEP/IESG) & 266 Communes',
    domaineStatistique: 'GOUVERNANCE_FIABILITE',
    moduleSourceId: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    valeurActuelle: '93.6% (249/266)',
    cible2026: '100% (266/266)',
    previsionT1_2027: '98.5%',
    ecartCible: '-17 communes',
    tendance: 'HAUSSE',
    frequenceCollecte: 'HEBDOMADAIRE',
    besoinStatistiqueAnticipe: 'Capture hors-ligne / relais SMS des 17 communes en zone blanche',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['DDEN', 'Mairies', 'DEP']
  },
  {
    code: 'IND-N4-COMMUNE-KITS-ETA',
    libelle: 'Couverture Communale Besoins Tentes ETA & Kits Urgence Livrés Conforme',
    niveau: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
    niveauLabel: '4. DDEN, Inspections (ICEP/IESG) & 266 Communes',
    domaineStatistique: 'URGENCES_PDI_CLIMAT',
    moduleSourceId: 'URGENCES_HUMANITAIRES',
    valeurActuelle: '62.5%',
    cible2026: '95.0%',
    previsionT1_2027: '86.0%',
    ecartCible: '-32.5 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TEMPS_REEL',
    besoinStatistiqueAnticipe: 'Alerte rupture stock sur Torodi, Bosso et Abalak à J+7',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['DDEN', 'Chefs Secteurs', 'Logistique MEN', 'UNICEF']
  },
  {
    code: 'IND-N4-TRANSFERT-INTERMIN',
    libelle: 'Délai Moyen de Prise en Charge Interministérielle (Social / Santé / Intérieur)',
    niveau: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
    niveauLabel: '4. DDEN, Inspections (ICEP/IESG) & 266 Communes',
    domaineStatistique: 'INTERMINISTERIEL_ETAT',
    moduleSourceId: 'REFERENCEMENT_INTERMINISTERIEL',
    valeurActuelle: '4.2 jours',
    cible2026: '≤ 3.0 jours',
    previsionT1_2027: '2.8 jours',
    ecartCible: '+1.2 jours',
    tendance: 'BAISSE',
    frequenceCollecte: 'HEBDOMADAIRE',
    besoinStatistiqueAnticipe: 'Relance automatique bordereaux dépassant le SLA 72h en préfecture',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['DDEN', 'CSI MSP', 'Services Action Sociale', 'Mairies']
  },

  // NIVEAU 5 : ÉTABLISSEMENTS, ÉCOLES DE VILLAGES, CAMPEMENTS & COGES
  {
    code: 'IND-N5-ETAB-APPEL-JOUR',
    libelle: 'Taux de Saisie de l\'Appel Journalier Numérique (Élèves & Maîtres)',
    niveau: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
    niveauLabel: '5. Établissements, Écoles de Villages & COGES',
    domaineStatistique: 'SCOLARISATION_ACCES',
    moduleSourceId: 'ASSIDUITE_DECROCHAGE',
    valeurActuelle: '86.2%',
    cible2026: '95.0%',
    previsionT1_2027: '91.4%',
    ecartCible: '-8.8 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TEMPS_REEL',
    besoinStatistiqueAnticipe: 'Détection d\'absences répétées > 3 jours pour alerte COGES / Parents',
    statutAnticipation: 'OPTIMAL',
    acteursDestinataires: ['Directeurs', 'Enseignants', 'COGES', 'Parents']
  },
  {
    code: 'IND-N5-VILLAGE-WASH',
    libelle: 'Écoles de Villages Disposant d\'Eau Potable & Latrines Filles Séparées',
    niveau: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
    niveauLabel: '5. Établissements, Écoles de Villages & COGES',
    domaineStatistique: 'INFRASTRUCTURES_WASH',
    moduleSourceId: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    valeurActuelle: '64.8%',
    cible2026: '85.0%',
    previsionT1_2027: '76.2%',
    ecartCible: '-20.2 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'MENSUEL',
    besoinStatistiqueAnticipe: 'Inventaire forages en panne avant pic thermique de mars-mai',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['Directeurs Villages', 'CGDES', 'DIES', 'Hydraulique']
  },
  {
    code: 'IND-N5-MANUELS-ELEVE',
    libelle: 'Ratio Manuels Essentiels (Lecture + Calcul) par Élève en Classe',
    niveau: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
    niveauLabel: '5. Établissements, Écoles de Villages & COGES',
    domaineStatistique: 'QUALITE_APPRENTISSAGES',
    moduleSourceId: 'LOGISTIQUE',
    valeurActuelle: '0.78 manuel/élève',
    cible2026: '1.00 manuel/élève',
    previsionT1_2027: '0.91 manuel/élève',
    ecartCible: '-0.22',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TRIMESTRIEL',
    besoinStatistiqueAnticipe: 'Calcul automatique du réassort manuels avant rentrée trimestrielle',
    statutAnticipation: 'VIGILANCE',
    acteursDestinataires: ['Directeurs', 'Logistique MEN', 'ICEP']
  },
  {
    code: 'IND-N5-CANTINE-RATIONS',
    libelle: 'Jours d\'Autonomie des Stocks Vivres Cantines Scolaires (PAM / CGDES)',
    niveau: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
    niveauLabel: '5. Établissements, Écoles de Villages & COGES',
    domaineStatistique: 'CANTINES_PROTECTION',
    moduleSourceId: 'CANTINES_NUTRITION',
    valeurActuelle: '26 jours moy.',
    cible2026: '≥ 45 jours',
    previsionT1_2027: '38 jours',
    ecartCible: '-19 jours',
    tendance: 'BAISSE',
    frequenceCollecte: 'HEBDOMADAIRE',
    besoinStatistiqueAnticipe: 'Déclenchement préventif bon de livraison dès seuil < 15 jours',
    statutAnticipation: 'ANTICIPATION_REQUISE',
    acteursDestinataires: ['Gestionnaires Cantines', 'COGES', 'DPS_CS', 'PAM']
  },
  {
    code: 'IND-N5-COGES-COMPTES',
    libelle: 'Écoles avec Budget CGDES/COGES Validé & Publié en Transparence',
    niveau: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
    niveauLabel: '5. Établissements, Écoles de Villages & COGES',
    domaineStatistique: 'FINANCES_LOLF_PTF',
    moduleSourceId: 'ORGANES_COMMUNAUTE',
    valeurActuelle: '83.4% (1 240+ com.)',
    cible2026: '95.0%',
    previsionT1_2027: '91.0%',
    ecartCible: '-11.6 pts',
    tendance: 'HAUSSE',
    frequenceCollecte: 'TRIMESTRIEL',
    besoinStatistiqueAnticipe: 'Contrôle justificatifs subvention école avant versement tranche T2',
    statutAnticipation: 'OPTIMAL',
    acteursDestinataires: ['COGES/CGDES', 'APE', 'DAF', 'Mairies']
  }
];

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / node env
  }
}

export class OperationsAnticipationService {
  private static listeners: Set<() => void> = new Set();

  public static subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private static notify(): void {
    this.listeners.forEach(fn => {
      try {
        fn();
      } catch {
        // ignore listener failure
      }
    });
  }

  // --------------------------------------------------------------------------
  // 1. ACTIVITÉS ANTICIPÉES & TÂCHES EN COURS
  // --------------------------------------------------------------------------
  public static getActivities(): AnticipatedActivityItem[] {
    return safeReadStorage<AnticipatedActivityItem[]>(STORAGE_ACTIVITIES, INITIAL_ACTIVITIES);
  }

  public static addActivity(
    payload: Omit<AnticipatedActivityItem, 'id' | 'progressionPct'>,
    user?: SIGEAUser
  ): AnticipatedActivityItem {
    const current = this.getActivities();
    const newItem: AnticipatedActivityItem = {
      ...payload,
      id: `ACT-ANT-${String(current.length + 1).padStart(3, '0')}`,
      progressionPct: payload.horizon === 'TERMINE' ? 100 : payload.horizon === 'EN_COURS' ? 35 : 10
    };
    const next = [newItem, ...current];
    safeWriteStorage(STORAGE_ACTIVITIES, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'PLANIFICATION_ACTIVITE_ANTICIPEE',
        entite: 'ANTICIPATION_OPERATIONNELLE',
        entiteId: newItem.id,
        baseLegaleConcernee: newItem.baseLegale || 'CCT V5.0',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return newItem;
  }

  public static advanceActivityHorizon(id: string, user?: SIGEAUser): AnticipatedActivityItem[] {
    const order: ActivityHorizon[] = ['ANTICIPE_J30', 'SUIVANT_J7', 'EN_COURS', 'TERMINE'];
    const current = this.getActivities();
    const next = current.map(item => {
      if (item.id !== id) return item;
      const idx = order.indexOf(item.horizon);
      const nextHorizon = order[Math.min(order.length - 1, idx + 1)];
      const nextPct = nextHorizon === 'TERMINE' ? 100 : nextHorizon === 'EN_COURS' ? Math.max(item.progressionPct, 65) : 30;
      return { ...item, horizon: nextHorizon, progressionPct: nextPct };
    });
    safeWriteStorage(STORAGE_ACTIVITIES, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'AVANCEMENT_TACHE_ANTICIPEE',
        entite: 'ANTICIPATION_OPERATIONNELLE',
        entiteId: id,
        baseLegaleConcernee: 'TJ-ARRETE-0117',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return next;
  }

  // --------------------------------------------------------------------------
  // 2. DEMANDES & RAPPORTS INTER-DIRECTIONS / ACTEURS MEN
  // --------------------------------------------------------------------------
  public static getInterDirectionRequests(): InterDirectionRequestItem[] {
    return safeReadStorage<InterDirectionRequestItem[]>(STORAGE_INTERDIR, INITIAL_INTERDIR_REQUESTS);
  }

  public static addInterDirectionRequest(
    payload: Omit<InterDirectionRequestItem, 'id' | 'reference' | 'statut' | 'dateEmission' | 'nombreRelances'>,
    user?: SIGEAUser
  ): InterDirectionRequestItem {
    const current = this.getInterDirectionRequests();
    const item: InterDirectionRequestItem = {
      ...payload,
      id: `IDR-2026-${String(current.length + 1).padStart(3, '0')}`,
      reference: `SAISINE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
      statut: 'SOUMISE',
      dateEmission: new Date().toISOString().split('T')[0],
      nombreRelances: 0
    };
    const next = [item, ...current];
    safeWriteStorage(STORAGE_INTERDIR, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'EMISSION_DEMANDE_INTERDIRECTION',
        entite: 'FLUX_INTERDIRECTIONS',
        entiteId: item.reference,
        baseLegaleConcernee: 'TJ-DECRET-2021-349',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return item;
  }

  public static updateInterDirectionStatus(
    id: string,
    statut: InterDirectionRequestStatus,
    observation?: string,
    user?: SIGEAUser
  ): InterDirectionRequestItem[] {
    const current = this.getInterDirectionRequests();
    const next = current.map(r => {
      if (r.id !== id) return r;
      return {
        ...r,
        statut,
        nombreRelances: statut === 'RELANCE_URGENTE' ? r.nombreRelances + 1 : r.nombreRelances,
        observationReponse: observation ?? r.observationReponse
      };
    });
    safeWriteStorage(STORAGE_INTERDIR, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: `TRANSITION_INTERDIRECTION_${statut}`,
        entite: 'FLUX_INTERDIRECTIONS',
        entiteId: id,
        baseLegaleConcernee: 'TJ-ARRETE-0116',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return next;
  }

  // --------------------------------------------------------------------------
  // 3. OPÉRATIONS & ACTIVITÉS INTERMINISTÉRIELLES
  // --------------------------------------------------------------------------
  public static getInterministerialOperations(): InterministerialOperationItem[] {
    const saved = safeReadStorage<InterministerialOperationItem[]>(STORAGE_INTERMIN, INITIAL_INTERMIN_OPS);
    // Enrichir avec les compteurs live de référencements de EsuReferralStorageService
    try {
      const liveRefs = EsuReferralStorageService.getReferrals();
      if (liveRefs.length > 0 && saved.length > 0) {
        return saved.map(op => {
          const matchingRefs = liveRefs.filter(r => r.ministereCible === op.ministerePartenaireCode);
          if (matchingRefs.length > 0) {
            const doneCount = matchingRefs.filter(r => r.statut === 'PRIS_EN_CHARGE' || r.statut === 'CLOTURE_SUIVI').length;
            const liveRatio = Math.round((doneCount / matchingRefs.length) * 100);
            return {
              ...op,
              prochainJalon: `${op.prochainJalon} (${matchingRefs.length} bordereau(x) actif(s) · ${liveRatio}% pris en charge)`
            };
          }
          return op;
        });
      }
    } catch {
      // safe fallback
    }
    return saved;
  }

  public static addInterministerialOperation(
    payload: {
      ministerePartenaireCode: MinisterePartenaireCode;
      directionPartenaire: string;
      directionMENPilote: string;
      titreOperation: string;
      regionCible: string;
      beneficiairesEstimes: number;
      echeance: string;
      prochainJalon: string;
    },
    user?: SIGEAUser
  ): InterministerialOperationItem {
    const current = safeReadStorage<InterministerialOperationItem[]>(STORAGE_INTERMIN, INITIAL_INTERMIN_OPS);
    const minSpec = PARTNER_MINISTRIES_PREROGATIVES.find(m => m.code === payload.ministerePartenaireCode);
    const newOp: InterministerialOperationItem = {
      id: `IOP-${String(current.length + 1).padStart(3, '0')}`,
      reference: `CM-MEN-${minSpec?.sigle.slice(0, 4).toUpperCase() || 'PART'}-2026-${String(current.length + 1).padStart(2, '0')}`,
      ministerePartenaireCode: payload.ministerePartenaireCode,
      ministerePartenaireSigle: minSpec?.sigle || payload.ministerePartenaireCode,
      directionPartenaire: payload.directionPartenaire,
      directionMENPilote: payload.directionMENPilote,
      moduleMENLie: 'REFERENCEMENT_INTERMINISTERIEL',
      titreOperation: payload.titreOperation,
      justificationPrerogative: minSpec?.horsPrerogativeMEN || 'Répartition des attributions entre le MEN et le ministère partenaire.',
      regionCible: payload.regionCible,
      beneficiairesEstimes: payload.beneficiairesEstimes,
      statut: 'COMMISSION_MIXTE',
      echeance: payload.echeance,
      progressionPct: 25,
      prochainJalon: payload.prochainJalon
    };
    const next = [newOp, ...current];
    safeWriteStorage(STORAGE_INTERMIN, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'CREATION_OPERATION_INTERMINISTERIELLE',
        entite: 'PASSERELLE_INTERMINISTERIELLE',
        entiteId: newOp.reference,
        baseLegaleConcernee: 'DECRET_ATTRIBUTIONS_MINISTERES',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return newOp;
  }

  public static advanceInterministerialOp(id: string, user?: SIGEAUser): InterministerialOperationItem[] {
    const order: InterministerialOperationItem['statut'][] = ['PLANIFIEE', 'COMMISSION_MIXTE', 'EN_EXECUTION', 'CLOTUREE'];
    const current = safeReadStorage<InterministerialOperationItem[]>(STORAGE_INTERMIN, INITIAL_INTERMIN_OPS);
    const next = current.map(op => {
      if (op.id !== id) return op;
      const idx = order.indexOf(op.statut);
      const nextStatus = order[Math.min(order.length - 1, idx + 1)];
      const nextPct = nextStatus === 'CLOTUREE' ? 100 : Math.min(95, op.progressionPct + 20);
      return { ...op, statut: nextStatus, progressionPct: nextPct };
    });
    safeWriteStorage(STORAGE_INTERMIN, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'SUIVI_OPERATION_INTERMINISTERIELLE',
        entite: 'PASSERELLE_INTERMINISTERIELLE',
        entiteId: id,
        baseLegaleConcernee: 'PROTOCOLE_INTERMINISTERIEL',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return next;
  }

  // --------------------------------------------------------------------------
  // 4. SUIVI & ÉVALUATION (S&E) DE TOUTES LES OPÉRATIONS
  // --------------------------------------------------------------------------
  public static getMEOperations(): OperationMEScoreItem[] {
    return safeReadStorage<OperationMEScoreItem[]>(STORAGE_ME_OPS, INITIAL_ME_OPERATIONS);
  }

  public static updateMEOperationProgress(
    id: string,
    realiseValeur: number,
    recommandation?: string,
    user?: SIGEAUser
  ): OperationMEScoreItem[] {
    const current = this.getMEOperations();
    const next = current.map(op => {
      if (op.id !== id) return op;
      const pct = op.cibleValeur > 0 ? Math.min(100, Math.round((realiseValeur / op.cibleValeur) * 1000) / 10) : 0;
      let statutSE: StatutSuiviEvaluation = 'CONFORME_CIBLE';
      if (pct >= 99) statutSE = 'EVALUE_CLOTURE';
      else if (pct < 75) statutSE = 'RETARD_CRITIQUE';
      else if (pct < 90) statutSE = 'A_SURVEILLER';

      return {
        ...op,
        realiseValeur,
        tauxExecutionPct: pct,
        scoreQualiteME: Math.min(99, Math.max(55, Math.round(pct * 0.92 + 6))),
        statutSE,
        derniereEvaluationDate: new Date().toISOString().split('T')[0],
        evaluateur: user ? `${user.prenom} ${user.nom}` : op.evaluateur,
        recommandationCorrective: recommandation || op.recommandationCorrective
      };
    });
    safeWriteStorage(STORAGE_ME_OPS, next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'EVALUATION_SE_OPERATION',
        entite: 'SUIVI_EVALUATION_MEN',
        entiteId: id,
        baseLegaleConcernee: 'LOLF_SUIVI_PERFORMANCE',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return next;
  }

  // --------------------------------------------------------------------------
  // 5. INDICATEURS ÉTENDUS MULTI-NIVEAUX (5 PALIERS ADMINISTRATIFS)
  // --------------------------------------------------------------------------
  public static getExtendedIndicators(niveauFilter?: AdminIndicatorLevel | 'ALL', domaineFilter?: string): ExtendedLevelIndicator[] {
    return EXTENDED_MULTI_LEVEL_INDICATORS.filter(ind => {
      const okNiveau = !niveauFilter || niveauFilter === 'ALL' || ind.niveau === niveauFilter;
      const okDom = !domaineFilter || domaineFilter === 'ALL' || ind.domaineStatistique === domaineFilter;
      return okNiveau && okDom;
    });
  }

  public static getModuleContextSummary(moduleId: string): ModuleAnticipationContextSummary {
    const allActivities = this.getActivities();
    const allInterDir = this.getInterDirectionRequests();
    const allInterMin = this.getInterministerialOperations();
    const allME = this.getMEOperations();
    const allInds = this.getExtendedIndicators();

    // Prioriser les éléments liés au module tout en conservant une vision transversale
    const sortByModuleFirst = <T extends { moduleId?: string; moduleSourceId?: string; moduleCibleId?: string; moduleMENLie?: string }>(
      arr: T[]
    ): T[] => {
      return [...arr].sort((a, b) => {
        const aMatch =
          a.moduleId === moduleId || a.moduleSourceId === moduleId || a.moduleCibleId === moduleId || a.moduleMENLie === moduleId ? 0 : 1;
        const bMatch =
          b.moduleId === moduleId || b.moduleSourceId === moduleId || b.moduleCibleId === moduleId || b.moduleMENLie === moduleId ? 0 : 1;
        return aMatch - bMatch;
      });
    };

    return {
      moduleId,
      activities: sortByModuleFirst(allActivities),
      interDirectionRequests: sortByModuleFirst(allInterDir),
      interministerialOps: sortByModuleFirst(allInterMin),
      meOperations: sortByModuleFirst(allME),
      extendedIndicators: sortByModuleFirst(allInds),
      counts: {
        activeTasks: allActivities.filter(a => a.horizon === 'EN_COURS').length,
        upcomingTasks: allActivities.filter(a => a.horizon === 'SUIVANT_J7' || a.horizon === 'ANTICIPE_J30').length,
        pendingInterDir: allInterDir.filter(r => r.statut !== 'TRAITEE').length,
        activeIntermin: allInterMin.filter(o => o.statut !== 'CLOTUREE').length,
        meCritical: allME.filter(m => m.statutSE === 'RETARD_CRITIQUE' || m.statutSE === 'A_SURVEILLER').length,
        indicatorsAnticipationAlert: allInds.filter(i => i.statutAnticipation !== 'OPTIMAL').length
      }
    };
  }

  // --------------------------------------------------------------------------
  // 6. EXPORTS MULTI-NIVEAUX EXCEL & PDF CERTIFIÉ S&E
  // --------------------------------------------------------------------------
  public static exportExtendedIndicatorsExcel(
    niveauFilter: AdminIndicatorLevel | 'ALL' = 'ALL',
    user?: SIGEAUser
  ): void {
    const inds = this.getExtendedIndicators(niveauFilter);
    const meOps = this.getMEOperations();
    const interDir = this.getInterDirectionRequests();
    const interMin = this.getInterministerialOperations();

    DocumentExportService.exportToExcel(`SIGEA_INDICATEURS_ETENDUS_SE_${new Date().toISOString().split('T')[0]}`, [
      {
        sheetName: 'Indicateurs Multi-Niveaux',
        data: inds.map(i => ({
          Code: i.code,
          Niveau_Administratif: i.niveauLabel,
          Domaine: i.domaineStatistique,
          Indicateur: i.libelle,
          Valeur_Actuelle: i.valeurActuelle,
          Cible_2026: i.cible2026,
          Prevision_Statistique_T1_2027: i.previsionT1_2027,
          Ecart_Cible: i.ecartCible,
          Tendance: i.tendance,
          Frequence_Collecte: i.frequenceCollecte,
          Statut_Anticipation: i.statutAnticipation,
          Besoin_Statistique_Anticipe: i.besoinStatistiqueAnticipe,
          Acteurs_Destinataires: i.acteursDestinataires.join(', ')
        }))
      },
      {
        sheetName: 'Suivi_Evaluation_Operations',
        data: meOps.map(m => ({
          Code: m.codeOperation,
          Operation: m.titreOperation,
          Direction: m.directionResponsable,
          Indicateur_Resultat: m.indicateurResultat,
          Realise: m.realiseValeur,
          Cible: m.cibleValeur,
          Unite: m.unite,
          Taux_Execution_Pct: m.tauxExecutionPct,
          Score_Qualite_SE: m.scoreQualiteME,
          Statut_SE: m.statutSE,
          Recommandation: m.recommandationCorrective
        }))
      },
      {
        sheetName: 'Demandes_InterDirections',
        data: interDir.map(d => ({
          Reference: d.reference,
          Type: d.typeFlux,
          Emetteur: d.directionEmettrice,
          Destinataire: d.directionDestinataire,
          Objet: d.objet,
          Priorite: d.priorite,
          Statut: d.statut,
          Echeance_SLA: d.echeanceSLA,
          Relances: d.nombreRelances
        }))
      },
      {
        sheetName: 'Operations_Interministerielles',
        data: interMin.map(o => ({
          Reference: o.reference,
          Ministere_Partenaire: o.ministerePartenaireSigle,
          Direction_MEN: o.directionMENPilote,
          Operation: o.titreOperation,
          Region: o.regionCible,
          Beneficiaires: o.beneficiairesEstimes,
          Avancement_Pct: o.progressionPct,
          Statut: o.statut,
          Prochain_Jalon: o.prochainJalon
        }))
      }
    ]);

    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'EXPORT_EXCEL_INDICATEURS_ETENDUS_SE',
        entite: 'ANNUAIRE_INDICATEURS_MULTI_NIVEAUX',
        entiteId: niveauFilter,
        baseLegaleConcernee: 'CCT V5.0 · Annuaire Statistique',
        statut: 'SUCCES'
      });
    }
  }

  public static exportOperationsMEPdf(user?: SIGEAUser): void {
    const meOps = this.getMEOperations();
    const inds = this.getExtendedIndicators();
    const avgExec = Math.round((meOps.reduce((s, o) => s + o.tauxExecutionPct, 0) / Math.max(1, meOps.length)) * 10) / 10;

    MinisterialPdfExportService.exportTableToPdf({
      title: 'Rapport Consolidé de Suivi & Évaluation (S&E) & Indicateurs Multi-Niveaux',
      subtitle: 'Anticipation des Activités, Flux Inter-Directions, Opérations Interministérielles & Statistiques (5 Niveaux)',
      category: 'CONTRÔLE S&E & PLANIFICATION STATISTIQUE - SIGEA MEN',
      legalBase: 'Loi 98-12 d’Orientation · Décret N° 2021-349/PRN · Directives LOLF UEMOA',
      themeColor: 'EMERAUDE',
      authorName: user ? `${user.prenom} ${user.nom}` : 'Direction Générale des Études et de la Programmation',
      authorRole: user?.role || 'Pilotage S&E MEN',
      metrics: [
        { label: 'Opérations S&E Suivies', value: meOps.length },
        { label: 'Exécution Moyenne S&E', value: `${avgExec}%` },
        { label: 'Indicateurs Multi-Niveaux', value: inds.length },
        { label: 'Flux Interministériels', value: this.getInterministerialOperations().length }
      ],
      columns: [
        { header: 'CODE', key: 'codeOperation', width: 1.2 },
        { header: 'OPÉRATION & DIRECTION', key: 'opDir', width: 2.8 },
        { header: 'RÉALISÉ / CIBLE', key: 'avancement', width: 1.8 },
        { header: 'TAUX %', key: 'tauxStr', align: 'center', width: 0.9 },
        { header: 'SCORE S&E', key: 'scoreStr', align: 'center', width: 0.9 },
        { header: 'STATUT', key: 'statutSE', width: 1.4 }
      ],
      data: meOps.map(m => ({
        codeOperation: m.codeOperation,
        opDir: `${m.titreOperation} (${m.directionResponsable})`,
        avancement: `${m.realiseValeur.toLocaleString('fr-FR')} / ${m.cibleValeur.toLocaleString('fr-FR')} ${m.unite}`,
        tauxStr: `${m.tauxExecutionPct}%`,
        scoreStr: `${m.scoreQualiteME}/100`,
        statutSE: m.statutSE
      })),
      notes: [
        'Synthèse certifiée combinant les échelons du Cabinet Ministériel jusqu\'aux Écoles de Villages et COGES.',
        'Inclut la traçabilité des saisines inter-directions et des commissions mixtes interministérielles.',
        'Document scellé par empreinte cryptographique SHA-256 (Loi 2017-28).'
      ],
      includeSeal: true,
      includeSignature: true,
      signataireTitre: 'Le Secrétaire Général du Ministère',
      signataireAutorite: 'Dr. Boubacar HASSANE',
      filename: `SIGEA_SUIVI_EVALUATION_MULTI_NIVEAUX_${new Date().toISOString().split('T')[0]}`
    });
  }
}
