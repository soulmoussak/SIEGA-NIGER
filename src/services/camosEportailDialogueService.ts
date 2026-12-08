/**
 * Service Métier eGov — Interopérabilité SIGEA & Systèmes Interministériels,
 * e-Portail Saisie Dégradée / Hors-Ligne & Hub d'Interaction Multi-Acteurs CAMOS (Primature Niger)
 */

import { HierarchyLevel, SIGEAUser, SIRole } from '../types/sigea';
import { InternalMessage } from '../types/messagerie';
import { AuditLogger } from './auditLogger';
import { MessagerieStorageService } from './messagerieStorageService';
import { CrossModuleAnalyticsService } from './crossModuleAnalyticsService';
import { PilotageTransversalService } from './pilotageTransversalService';
import { CentralDataRegistryService } from './centralDataRegistryService';
import { EsuReferralStorageService } from './esuReferralStorageService';
import { CamosPrimatureService } from './camosPrimatureService';
import { DeduplicationEngine } from './deduplicationEngine';
import { DataQualityEngine } from './dataQualityEngine';

export type ConnectionMode = 'API_TEMPS_REEL' | 'SYNCHRO_BATCH' | 'MANUEL_EPORTAIL';

export type EportailTemplateId =
  | 'EXECUTION_BUDGETAIRE_RSF'
  | 'INFRASTRUCTURES_ANFICT_63M2'
  | 'DONNEES_SCOLAIRES_VILLAGE_CGDES'
  | 'ENSEIGNEMENT_SUP_RECHERCHE_EFTP'
  | 'RH_CONTRACTUELS_ESU_SOCIAL_SANTE';

export interface CamosSubEntityConnector {
  id: string;
  nom: string;
  sigle: string;
  niveauGouvernance: string;
  responsableType: string;
  modeConnexion: ConnectionMode;
  protocoleOuCanal: string;
  frequenceMaj: string;
  derniereSynchroIso: string;
  enregistrementsDisponibles: number;
  completudePct: number;
  templateEportail: EportailTemplateId;
  champsManquantsOuAttendus: string[];
  targetRoleMessagerie: SIRole;
  targetLevelMessagerie: HierarchyLevel;
}

export interface CamosSystemConnector {
  id: string;
  systemeNom: string;
  institutionSigle: string;
  ministereOuPartenaire: string;
  domaineCouvert: string;
  modeGlobal: ConnectionMode;
  protocoleIntegration: string;
  latenceMs: number | null;
  derniereCollecteIso: string;
  fiabilitePct: number;
  volumeFluxMensuel: number;
  descriptionFlux: string;
  sousEntites: CamosSubEntityConnector[];
}

export interface SigeaLiveIngestionSnapshot {
  horodatageIso: string;
  iqseNational: number;
  ifdNational: number;
  elevesPdiSuivis: number;
  crisesActives: number;
  referencementsInterministeriels: number;
  ecolesHumanitaires: number;
  activitesCentralesEnRegistre: number;
  alertesSgActives: number;
  directionsRemontees: {
    code: string;
    tauxExecutionPct: number;
    statutTransmission: string;
    derniereTransmission: string;
  }[];
  regionsCritiques: {
    code: string;
    region: string;
    strRatio: number;
    elevesPdi: number;
    iqse: number;
    priorite: string;
  }[];
}

export interface CamosEportailSubmission {
  id: string;
  referenceBordereau: string;
  dateSoumissionIso: string;
  systemeId: string;
  systemeNom: string;
  sousEntiteId: string;
  sousEntiteNom: string;
  templateId: EportailTemplateId;
  periodeCouverte: string;
  regionOuPortee: string;
  declarantNom: string;
  declarantFonction: string;
  declarantContact: string;
  statutCamos: 'RECU_EPORTAIL' | 'VERIFIE_CAMOS' | 'INTEGRE_KPIS' | 'COMPLEMENT_REQUIS';
  impactKpiResume: string;
  donneesMetier: Record<string, string | number | boolean>;
  observations: string;
  hashWorm: string;
  notifieMessagerie: boolean;
  organigrammeCode?: string;
  ptfPartenaireCode?: string;
  conventionPtfRef?: string;
  cleUniciteComposite?: string;
  indiceFiabilitePct?: number;
}

export type InteractionType =
  | 'DEMANDE_INFO'
  | 'SUGGESTION_STRATEGIQUE'
  | 'RELANCE_ECHEANCE'
  | 'ALERTE_COHERENCE';

export interface CamosInteractionMessage {
  id: string;
  auteurNom: string;
  auteurEntite: string;
  estCamosPrimature: boolean;
  horodatageIso: string;
  texte: string;
  pieceJointeLabel?: string;
}

export interface CamosActorInteractionThread {
  id: string;
  reference: string;
  type: InteractionType;
  priorite: 'CRITIQUE' | 'HAUTE' | 'NORMALE';
  statut: 'OUVERT' | 'REPONSE_RECUE' | 'ADOPTE_COMITE' | 'TRANSFORME_ACTION' | 'CLOTURE';
  objet: string;
  initiateurEntite: string;
  acteurCibleNom: string;
  acteurCibleStructure: string;
  targetRoleMessagerie: SIRole;
  targetLevelMessagerie: HierarchyLevel;
  systemeLieId?: string;
  echeanceSouhaitee: string;
  dateCreationIso: string;
  impactEstime?: {
    axe: string;
    gainAttendu: string;
    coutOuBudget: string;
  };
  soutiensCount: number;
  aDejaSoutenu?: boolean;
  notifieMessagerieSigea: boolean;
  dossierApprobationGenereRef?: string;
  messages: CamosInteractionMessage[];
}

export interface CamosSmartActionTrigger {
  id: string;
  categorie: 'SYSTEME_HORS_LIGNE' | 'SEUIL_FCSE' | 'TERRAIN_URGENCE' | 'COHERENCE_RH_FIN';
  severite: 'CRITIQUE' | 'HAUTE';
  titre: string;
  constatSource: string;
  acteurCibleNom: string;
  acteurCibleStructure: string;
  targetRoleMessagerie: SIRole;
  targetLevelMessagerie: HierarchyLevel;
  interactionTypeSuggeree: InteractionType;
  objetPreRempli: string;
  messagePreRempli: string;
  systemeLieId?: string;
}

const STORAGE_CONNECTORS = 'SIGEA_CAMOS_CONNECTORS_V5';
const STORAGE_EPORTAIL = 'SIGEA_CAMOS_EPORTAIL_V5';
const STORAGE_DIALOGUE = 'SIGEA_CAMOS_DIALOGUE_V5';

const computeWormHash = (seed: string): string => {
  let acc = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    acc ^= seed.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  const hex = Math.abs(acc).toString(16).padStart(8, '0');
  return `worm_camos_${hex}_${Date.now().toString(16)}`;
};

const DEFAULT_CONNECTORS: CamosSystemConnector[] = [
  {
    id: 'SYS-SIGEA-MEN',
    systemeNom: 'SIGEA-MEN Niger (Cœur Sectoriel Éducation)',
    institutionSigle: 'MEN / SG / DEP / DRH / DAF',
    ministereOuPartenaire: 'Ministère de l’Éducation Nationale',
    domaineCouvert: 'Effectifs scolaires, RH enseignants, infrastructures 63m², cantines, ESU & logistique',
    modeGlobal: 'API_TEMPS_REEL',
    protocoleIntegration: 'Bus Interne SIGEA V5 (REST/JSON + IndexedDB Sync)',
    latenceMs: 28,
    derniereCollecteIso: '2026-12-07T09:15:00Z',
    fiabilitePct: 97.4,
    volumeFluxMensuel: 22890,
    descriptionFlux: 'Remontée directe des 8 DREN, DDEP, ICEP et 22 890 Unités d’Enseignement & Inspections.',
    sousEntites: [
      {
        id: 'SUB-SIGEA-DIR',
        nom: '9 Directions Centrales & Secrétariat Général',
        sigle: 'SG / DEP / DAF / DRH / DFIC',
        niveauGouvernance: 'Central',
        responsableType: 'Directeurs Nationaux & SG',
        modeConnexion: 'API_TEMPS_REEL',
        protocoleOuCanal: 'Registre Central Unique SIGEA',
        frequenceMaj: 'Temps réel',
        derniereSynchroIso: '2026-12-07T09:15:00Z',
        enregistrementsDisponibles: 1480,
        completudePct: 98.5,
        templateEportail: 'EXECUTION_BUDGETAIRE_RSF',
        champsManquantsOuAttendus: [],
        targetRoleMessagerie: 'ROLE_SG',
        targetLevelMessagerie: 2
      },
      {
        id: 'SUB-SIGEA-DREN',
        nom: '8 DREN / URSE & Cellules Crises ESU',
        sigle: 'DREN / URSE (8 Régions)',
        niveauGouvernance: 'Régional',
        responsableType: 'Directeurs Régionaux & Points Focaux URSE',
        modeConnexion: 'API_TEMPS_REEL',
        protocoleOuCanal: 'API SIGEA + Remontées Hors-Ligne PWA',
        frequenceMaj: 'Quotidien',
        derniereSynchroIso: '2026-12-07T08:42:00Z',
        enregistrementsDisponibles: 4320,
        completudePct: 94.2,
        templateEportail: 'DONNEES_SCOLAIRES_VILLAGE_CGDES',
        champsManquantsOuAttendus: ['Validation trimestrielle écoles nomades Bilma & Banibangou'],
        targetRoleMessagerie: 'ROLE_DREN',
        targetLevelMessagerie: 8
      }
    ]
  },
  {
    id: 'SYS-MFIN-SIGFIP',
    systemeNom: 'SIGFIP / CEGIP / Compte Spécial BCEAO FCSE',
    institutionSigle: 'MFIN (DGB, DGTCP, DGCMP)',
    ministereOuPartenaire: 'Ministère des Finances & Trésor Public',
    domaineCouvert: 'Exécution budgétaire État, décaissements FCSE BCEAO, visas financiers & marchés publics',
    modeGlobal: 'API_TEMPS_REEL',
    protocoleIntegration: 'Passerelle mTLS SIGFIP-TRÉSOR & Relevés BCEAO',
    latenceMs: 145,
    derniereCollecteIso: '2026-12-07T07:30:00Z',
    fiabilitePct: 93.8,
    volumeFluxMensuel: 1940,
    descriptionFlux: 'Synchronisation des crédits délégués DREN/ANFICT et suivi du compte spécial FCSE à la BCEAO.',
    sousEntites: [
      {
        id: 'SUB-MFIN-BCEAO',
        nom: 'Compte Spécial FCSE (BCEAO Niamey) & DGB',
        sigle: 'BCEAO / DGB',
        niveauGouvernance: 'Central',
        responsableType: 'Contrôleur Financier & Agent Comptable FCSE',
        modeConnexion: 'API_TEMPS_REEL',
        protocoleOuCanal: 'Flux SWIFT/ISO-20022 Trésor → CAMOS',
        frequenceMaj: 'J+1 Bancaire',
        derniereSynchroIso: '2026-12-07T07:30:00Z',
        enregistrementsDisponibles: 312,
        completudePct: 99.1,
        templateEportail: 'EXECUTION_BUDGETAIRE_RSF',
        champsManquantsOuAttendus: [],
        targetRoleMessagerie: 'ROLE_DIR_TECH',
        targetLevelMessagerie: 4
      },
      {
        id: 'SUB-MFIN-TRESOR-REG',
        nom: 'Trésoreries Régionales & Paieries URSE (8 Régions)',
        sigle: 'TP-REG / DGTCP',
        niveauGouvernance: 'Régional',
        responsableType: 'Trésoriers Payeurs Régionaux',
        modeConnexion: 'SYNCHRO_BATCH',
        protocoleOuCanal: 'Lot XML Hebdomadaire + Complément e-Portail RSF',
        frequenceMaj: 'Hebdomadaire (Vendredi)',
        derniereSynchroIso: '2026-12-04T17:10:00Z',
        enregistrementsDisponibles: 218,
        completudePct: 81.5,
        templateEportail: 'EXECUTION_BUDGETAIRE_RSF',
        champsManquantsOuAttendus: ['Pièces justificatives RSF T4 Tillabéri & Diffa', 'État des restes à payer cantines'],
        targetRoleMessagerie: 'ROLE_DIR_TECH',
        targetLevelMessagerie: 4
      }
    ]
  },
  {
    id: 'SYS-MFPTE-SOLDE',
    systemeNom: 'SI Fonction Publique & Fichier Solde (SIG-RH)',
    institutionSigle: 'MFPTE (DGFP / Solde / CNSS)',
    ministereOuPartenaire: 'Ministère de la Fonction Publique, du Travail et de l’Emploi',
    domaineCouvert: 'Intégration enseignants contractuels, matricules solde, avancements & régularisations',
    modeGlobal: 'SYNCHRO_BATCH',
    protocoleIntegration: 'Échange SFTP Chiffré Mensuel + Formulaire e-Portail',
    latenceMs: 420,
    derniereCollecteIso: '2026-12-02T14:00:00Z',
    fiabilitePct: 84.0,
    volumeFluxMensuel: 6420,
    descriptionFlux: 'Suivi de la vague d’intégration de 4 500 contractuels/an et apurement des écarts solde DRH-MEN.',
    sousEntites: [
      {
        id: 'SUB-MFPTE-DGFP',
        nom: 'Direction Générale Fonction Publique & Commission Paritaire',
        sigle: 'DGFP / MFPTE',
        niveauGouvernance: 'Central',
        responsableType: 'Directeur des Actes Administratifs & Solde',
        modeConnexion: 'SYNCHRO_BATCH',
        protocoleOuCanal: 'Import CSV Mensuel + Visa Rapide e-Portail',
        frequenceMaj: 'Mensuelle',
        derniereSynchroIso: '2026-12-02T14:00:00Z',
        enregistrementsDisponibles: 3890,
        completudePct: 84.0,
        templateEportail: 'RH_CONTRACTUELS_ESU_SOCIAL_SANTE',
        champsManquantsOuAttendus: ['Liste 342 arrêtés d’intégration en attente de signature', 'État des redéploiements zones ESU'],
        targetRoleMessagerie: 'ROLE_DIR_TECH',
        targetLevelMessagerie: 4
      }
    ]
  },
  {
    id: 'SYS-MESRIT-SUP',
    systemeNom: 'Portail Enseignement Supérieur, Recherche & Écoles Ingénieurs',
    institutionSigle: 'MESRI/T (UNN, ANAB, ANAQ-Sup, 4 Écoles)',
    ministereOuPartenaire: 'Ministère de l’Enseignement Supérieur, Recherche & Innovation Technologique',
    domaineCouvert: 'Système LMD, bourses ANAB, accréditations ANAQ-Sup, UNN, ESSN, Polytech Maradi, ENPG, ENISE, EMIG',
    modeGlobal: 'SYNCHRO_BATCH',
    protocoleIntegration: 'Connecteur Mixte : API UNN/ANAB + e-Portail Écoles & Recherche',
    latenceMs: 310,
    derniereCollecteIso: '2026-12-05T11:20:00Z',
    fiabilitePct: 78.6,
    volumeFluxMensuel: 980,
    descriptionFlux: 'UNN et ANAB remontent par batch ; les écoles d’ingénieurs et 26 projets de recherche passent via e-Portail.',
    sousEntites: [
      {
        id: 'SUB-MESRIT-UNN',
        nom: 'Université Nationale du Niger (UNN) & Bourses ANAB',
        sigle: 'UNN / ANAB / ANAQ-Sup',
        niveauGouvernance: 'Central / EPA',
        responsableType: 'Rectorat UNN & DG ANAB',
        modeConnexion: 'API_TEMPS_REEL',
        protocoleOuCanal: 'API REST LMD & Bourses',
        frequenceMaj: 'Hebdomadaire',
        derniereSynchroIso: '2026-12-06T16:40:00Z',
        enregistrementsDisponibles: 745,
        completudePct: 91.0,
        templateEportail: 'ENSEIGNEMENT_SUP_RECHERCHE_EFTP',
        champsManquantsOuAttendus: ['Taux de versement bourses T4 étudiants hors-Niger'],
        targetRoleMessagerie: 'ROLE_MINISTRE',
        targetLevelMessagerie: 1
      },
      {
        id: 'SUB-MESRIT-INGENIEURS',
        nom: 'Écoles d’Ingénieurs (ESSN, Polytech Maradi, ENPG, ENISE, EMIG) & 26 Projets',
        sigle: 'ESSN / ENPG / EMIG / ENISE',
        niveauGouvernance: 'Établissements Supérieurs',
        responsableType: 'Directeurs Généraux des Écoles & Coordonnateurs Projets',
        modeConnexion: 'MANUEL_EPORTAIL',
        protocoleOuCanal: 'Système local non interconnecté → Formulaire e-Portail CAMOS',
        frequenceMaj: 'Mensuelle (Saisie e-Portail)',
        derniereSynchroIso: '2026-11-28T10:15:00Z',
        enregistrementsDisponibles: 42,
        completudePct: 62.5,
        templateEportail: 'ENSEIGNEMENT_SUP_RECHERCHE_EFTP',
        champsManquantsOuAttendus: ['Effectifs filières numériques & énergies T1', 'Taux insertion diplômés EMIG/ENISE', 'Avancement projets recherche ANR/CAMES'],
        targetRoleMessagerie: 'ROLE_DIR_TECH',
        targetLevelMessagerie: 4
      }
    ]
  },
  {
    id: 'SYS-MJCAS',
    systemeNom: 'Réseau Jeunesse, Culture, Arts, Sports & Loisirs (Hors-Ligne)',
    institutionSigle: 'MJCAS (CPJ, MJC, FENASSCO)',
    ministereOuPartenaire: 'Ministère de la Jeunesse, Culture, Arts et des Sports',
    domaineCouvert: 'Centres de Promotion des Jeunes, Maisons des Jeunes, insertion socio-éducative & sport scolaire',
    modeGlobal: 'MANUEL_EPORTAIL',
    protocoleIntegration: 'Aucun SI central automatisé → Collecte exclusive via e-Portail CAMOS',
    latenceMs: null,
    derniereCollecteIso: '2026-11-21T15:05:00Z',
    fiabilitePct: 58.0,
    volumeFluxMensuel: 165,
    descriptionFlux: 'Les entités CPJ/MJC et ligues FENASSCO saisissent leurs données mensuelles via les formulaires e-Portail Primature.',
    sousEntites: [
      {
        id: 'SUB-MJCAS-CPJ',
        nom: 'Centres de Promotion des Jeunes (CPJ) & Maisons des Jeunes (MJC)',
        sigle: 'MJCAS · CPJ / MJC',
        niveauGouvernance: 'Déconcentré',
        responsableType: 'Directeurs Régionaux Jeunesse & Responsables CPJ',
        modeConnexion: 'MANUEL_EPORTAIL',
        protocoleOuCanal: 'Formulaire e-Portail CAMOS Obligatoire',
        frequenceMaj: 'Mensuelle',
        derniereSynchroIso: '2026-11-21T15:05:00Z',
        enregistrementsDisponibles: 38,
        completudePct: 58.0,
        templateEportail: 'DONNEES_SCOLAIRES_VILLAGE_CGDES',
        champsManquantsOuAttendus: ['Fréquentation jeunes filles T4 dans 24 CPJ', 'Bilan activités sportives & citoyennes rurales', 'Besoin kits réhabilitation MJC Diffa & Zinder'],
        targetRoleMessagerie: 'ROLE_DIR_TECH',
        targetLevelMessagerie: 4
      }
    ]
  },
  {
    id: 'SYS-ANFICT-COLL',
    systemeNom: 'Portail ANFICT · Collectivités (266 Communes) & CGDES Villages',
    institutionSigle: 'Intérieur / ANFICT / 266 Communes / CGDES',
    ministereOuPartenaire: 'Ministère de l’Intérieur / ANFICT & Communautés Éducatives',
    domaineCouvert: 'Péréquation 45/28/17/10, chantiers salles 63m², cantines communales & subventions CGDES',
    modeGlobal: 'SYNCHRO_BATCH',
    protocoleIntegration: 'Passerelle ANFICT + Formulaire Terrain Villages / CGDES',
    latenceMs: 265,
    derniereCollecteIso: '2026-12-06T12:00:00Z',
    fiabilitePct: 86.2,
    volumeFluxMensuel: 3120,
    descriptionFlux: 'L’ANFICT transmet les transferts intergouvernementaux ; les communes et CGDES ruraux remontent par e-Portail.',
    sousEntites: [
      {
        id: 'SUB-ANFICT-GUICHET',
        nom: 'Sous-Guichet Éducation ANFICT (Péréquation & Maîtrise d’Ouvrage)',
        sigle: 'ANFICT-EDU',
        niveauGouvernance: 'National / Communal',
        responsableType: 'Directeur Général ANFICT & Points Focaux',
        modeConnexion: 'SYNCHRO_BATCH',
        protocoleOuCanal: 'Export XML ANFICT + Audit 63m² e-Portail',
        frequenceMaj: 'Hebdomadaire',
        derniereSynchroIso: '2026-12-06T12:00:00Z',
        enregistrementsDisponibles: 266,
        completudePct: 91.5,
        templateEportail: 'INFRASTRUCTURES_ANFICT_63M2',
        champsManquantsOuAttendus: ['PV réception provisoire 14 blocs 63m² Dosso & Tahoua'],
        targetRoleMessagerie: 'ROLE_DREN',
        targetLevelMessagerie: 8
      },
      {
        id: 'SUB-CGDES-VILLAGES',
        nom: 'CGDES, COGES & Écoles Rurales Dernier Kilomètre (Hors-Ligne)',
        sigle: 'CGDES / Villages',
        niveauGouvernance: 'Local / Village',
        responsableType: 'Présidents CGDES & Directeurs d’Écoles',
        modeConnexion: 'MANUEL_EPORTAIL',
        protocoleOuCanal: 'e-Portail Simplifié / Relais ICEP-Commune',
        frequenceMaj: 'Mensuelle',
        derniereSynchroIso: '2026-12-03T09:10:00Z',
        enregistrementsDisponibles: 1412,
        completudePct: 76.4,
        templateEportail: 'DONNEES_SCOLAIRES_VILLAGE_CGDES',
        champsManquantsOuAttendus: ['Emploi subvention PAE CGDES T1', 'Nombre paillotes remplacées & état forages WASH'],
        targetRoleMessagerie: 'ROLE_ETAB_DIR_PRIMAIRE',
        targetLevelMessagerie: 18
      }
    ]
  },
  {
    id: 'SYS-SOCIAL-SANTE',
    systemeNom: 'Passerelle Interministérielle Action Sociale (MASPFPE) & Santé (MSP)',
    institutionSigle: 'MASPFPE & MSP (Protection Enfant & Santé Scolaire)',
    ministereOuPartenaire: 'Ministères de l’Action Sociale & de la Santé Publique',
    domaineCouvert: 'Référencement élèves PDI/réfugiés, prise en charge psycho-sociale, nutrition & visites médicales',
    modeGlobal: 'SYNCHRO_BATCH',
    protocoleIntegration: 'Pont ESU SIGEA ↔ Centres Sociaux & CSI (e-Portail Local)',
    latenceMs: 380,
    derniereCollecteIso: '2026-12-05T16:45:00Z',
    fiabilitePct: 82.5,
    volumeFluxMensuel: 740,
    descriptionFlux: 'Les cas graves transitent par le moteur Référencement ESU ; les centres de santé intégrés complètent sur e-Portail.',
    sousEntites: [
      {
        id: 'SUB-SOCIAL-CENTRES',
        nom: 'Services Départementaux Action Sociale & CSI Districts',
        sigle: 'MASPFPE / MSP-CSI',
        niveauGouvernance: 'Départemental / Local',
        responsableType: 'Assistants Sociaux & Chefs CSI',
        modeConnexion: 'MANUEL_EPORTAIL',
        protocoleOuCanal: 'Formulaire e-Portail Suivi Référencement ESU',
        frequenceMaj: 'Hebdomadaire',
        derniereSynchroIso: '2026-12-05T16:45:00Z',
        enregistrementsDisponibles: 184,
        completudePct: 79.0,
        templateEportail: 'RH_CONTRACTUELS_ESU_SOCIAL_SANTE',
        champsManquantsOuAttendus: ['Accusés de prise en charge 19 dossiers PDI Diffa/Tahoua'],
        targetRoleMessagerie: 'ROLE_DREN',
        targetLevelMessagerie: 8
      }
    ]
  },
  {
    id: 'SYS-PTF-FCSE',
    systemeNom: 'Portail Partenaires Techniques & Financiers (8 Bailleurs FCSE / UNICEF)',
    institutionSigle: 'PTF · UNICEF / GPE / UE / AFD / DDC / LuxDev / Norvège / Canada',
    ministereOuPartenaire: 'Agent Partenaire UNICEF & Groupe Local de l’Éducation (GLE)',
    domaineCouvert: 'Indicateurs Liés au Décaissement (ILD), Avis de Non-Objection (ANO) & Revues Conjointes FCSE',
    modeGlobal: 'API_TEMPS_REEL',
    protocoleIntegration: 'Portail Partagé GLE / UNICEF-CAMOS + e-Portail ANO',
    latenceMs: 190,
    derniereCollecteIso: '2026-12-07T08:05:00Z',
    fiabilitePct: 95.6,
    volumeFluxMensuel: 410,
    descriptionFlux: 'Suivi direct des tranches conditionnelles, ILD et notifications ANO entre bailleurs et Primature.',
    sousEntites: [
      {
        id: 'SUB-PTF-AGENT',
        nom: 'Secrétariat Agent Partenaire (UNICEF) & Pool Bailleurs FCSE',
        sigle: 'UNICEF / 8 PTF FCSE',
        niveauGouvernance: 'Partenaires / International',
        responsableType: 'Chef Éducation UNICEF & Co-Président GLE',
        modeConnexion: 'API_TEMPS_REEL',
        protocoleOuCanal: 'Flux ILD/ANO Sécurisé',
        frequenceMaj: 'Temps réel / Hebdomadaire',
        derniereSynchroIso: '2026-12-07T08:05:00Z',
        enregistrementsDisponibles: 156,
        completudePct: 95.6,
        templateEportail: 'EXECUTION_BUDGETAIRE_RSF',
        champsManquantsOuAttendus: ['Confirmation levée conditionnalité RSF Canada (seuil 75%)'],
        targetRoleMessagerie: 'ROLE_PTF',
        targetLevelMessagerie: 22
      }
    ]
  }
];

const DEFAULT_SUBMISSIONS: CamosEportailSubmission[] = [
  {
    id: 'EP-2026-001',
    referenceBordereau: 'CAMOS-EP/MJCAS/2026-0412',
    dateSoumissionIso: '2026-12-06T14:22:00Z',
    systemeId: 'SYS-MJCAS',
    systemeNom: 'Réseau Jeunesse, Culture, Arts, Sports & Loisirs (Hors-Ligne)',
    sousEntiteId: 'SUB-MJCAS-CPJ',
    sousEntiteNom: 'Centres de Promotion des Jeunes (CPJ) & Maisons des Jeunes (MJC)',
    templateId: 'DONNEES_SCOLAIRES_VILLAGE_CGDES',
    periodeCouverte: 'Novembre 2026 (Mois M-1)',
    regionOuPortee: 'Maradi & Zinder (18 CPJ / MJC)',
    declarantNom: 'M. Harouna Mahamane',
    declarantFonction: 'Point Focal Statistique MJCAS / Direction Jeunesse',
    declarantContact: 'h.mahamane@jeunesse.gouv.ne',
    statutCamos: 'INTEGRE_KPIS',
    impactKpiResume: '+4 820 jeunes formés (dont 51% filles) intégrés à la matrice PSEF Sous-Secteur Jeunesse',
    donneesMetier: {
      structuresCouvertes: 18,
      apprenantsOuBeneficiaires: 4820,
      partFillesPct: 51.4,
      elevesPdiAccueil: 310,
      classesEnDurOuSalles: 26,
      besoinUrgent: 'Équipement ateliers menuiserie & couture dans 6 CPJ ruraux'
    },
    observations: 'Données consolidées manuellement via formulaires papier des 18 CPJ et saisies sur e-Portail CAMOS.',
    hashWorm: 'worm_camos_882a19d4_ep001',
    notifieMessagerie: true
  },
  {
    id: 'EP-2026-002',
    referenceBordereau: 'CAMOS-EP/MESRIT/2026-0398',
    dateSoumissionIso: '2026-12-05T11:10:00Z',
    systemeId: 'SYS-MESRIT-SUP',
    systemeNom: 'Portail Enseignement Supérieur, Recherche & Écoles Ingénieurs',
    sousEntiteId: 'SUB-MESRIT-INGENIEURS',
    sousEntiteNom: 'Écoles d’Ingénieurs (ESSN, Polytech Maradi, ENPG, ENISE, EMIG) & 26 Projets',
    templateId: 'ENSEIGNEMENT_SUP_RECHERCHE_EFTP',
    periodeCouverte: 'T4 2026 (Rentrée LMD)',
    regionOuPortee: 'Niamey, Agadez (EMIG), Maradi (Polytech), Dosso',
    declarantNom: 'Pr. Mariama Abdoulaye',
    declarantFonction: 'Directrice Générale Enseignement Supérieur MESRI/T',
    declarantContact: 'dges@mesrit.gouv.ne',
    statutCamos: 'VERIFIE_CAMOS',
    impactKpiResume: '6 940 étudiants ingénieurs/STEM · Taux insertion pro 81,2% vérifié par CAMOS',
    donneesMetier: {
      etablissementsDeclares: 5,
      etudiantsInscrits: 6940,
      tauxInsertionProPct: 81.2,
      projetsRechercheActifs: 26,
      budgetExecuteFcfa: 1850000000
    },
    observations: 'Transmis en mode e-Portail suite à maintenance de la passerelle locale des écoles d’ingénieurs.',
    hashWorm: 'worm_camos_45f0bc12_ep002',
    notifieMessagerie: true
  },
  {
    id: 'EP-2026-003',
    referenceBordereau: 'CAMOS-EP/ANFICT/2026-0419',
    dateSoumissionIso: '2026-12-06T17:45:00Z',
    systemeId: 'SYS-ANFICT-COLL',
    systemeNom: 'Portail ANFICT · Collectivités (266 Communes) & CGDES Villages',
    sousEntiteId: 'SUB-ANFICT-GUICHET',
    sousEntiteNom: 'Sous-Guichet Éducation ANFICT (Péréquation & Maîtrise d’Ouvrage)',
    templateId: 'INFRASTRUCTURES_ANFICT_63M2',
    periodeCouverte: 'Décembre 2026 — Semaine 1',
    regionOuPortee: 'Tahoua (Abalak & Illela) + Dosso (Dogondoutchi)',
    declarantNom: 'M. Oumarou Zakari',
    declarantFonction: 'Ingénieur Génie Civil · Suivi Chantiers ANFICT',
    declarantContact: 'o.zakari@anfict.ne',
    statutCamos: 'RECU_EPORTAIL',
    impactKpiResume: '14 salles 63m² achevées · 2 réserves mineures PMR signalées sur Abalak',
    donneesMetier: {
      salles63m2Achevees: 14,
      latrinesWashLivrees: 10,
      conformiteNormePmrPct: 85.7,
      montantDecompteFcfa: 238000000,
      reservesMajeures: 'Rampe PMR à reprendre sur bloc C École Tchintabaraden'
    },
    observations: 'En attente de validation technique DIES / CAMOS pour intégration au tableau national des normes 63m².',
    hashWorm: 'worm_camos_91c23e44_ep003',
    notifieMessagerie: false
  }
];

const DEFAULT_THREADS: CamosActorInteractionThread[] = [
  {
    id: 'INT-2026-001',
    reference: 'CAMOS-REQ/2026-118',
    type: 'DEMANDE_INFO',
    priorite: 'CRITIQUE',
    statut: 'REPONSE_RECUE',
    objet: 'Justification écart RSF Canada (70,9% < seuil 75%) & plan de rattrapage déblocage Tranche 2 FCSE',
    initiateurEntite: 'Cellule CAMOS · Primature (Coordination FCSE)',
    acteurCibleNom: 'Mme Aïssatou Boubacar & Équipe Agent Partenaire UNICEF',
    acteurCibleStructure: 'DAF-MEN / Compte Spécial BCEAO / PTF FCSE',
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 4,
    systemeLieId: 'SYS-MFIN-SIGFIP',
    echeanceSouhaitee: '2026-12-10',
    dateCreationIso: '2026-12-05T09:00:00Z',
    soutiensCount: 6,
    notifieMessagerieSigea: true,
    messages: [
      {
        id: 'MSG-TH-1A',
        auteurNom: 'Coordonnateur National CAMOS',
        auteurEntite: 'Primature · Cellule CAMOS',
        estCamosPrimature: true,
        horodatageIso: '2026-12-05T09:00:00Z',
        texte:
          'Le taux d’absorption consolidé sur la ligne Canada FCSE s’établit à 70,9%, soit 4,1 points sous le seuil conditionnel de 75%. Merci de transmettre l’état des engagements déjà liquidés en attente de décaissement BCEAO afin d’éviter le gel de la tranche T1 2027.'
      },
      {
        id: 'MSG-TH-1B',
        auteurNom: 'Mme Aïssatou Boubacar',
        auteurEntite: 'Directrice des Affaires Financières (MEN)',
        estCamosPrimature: false,
        horodatageIso: '2026-12-06T15:20:00Z',
        texte:
          'Bordereau de 412 M FCFA déjà visé au Trésor ce matin (manuels scolaires & kits filles Tillabéri/Tahoua). Dès comptabilisation BCEAO sous 48h, la ligne Canada remontera mécaniquement à 77,8%. Pièce RSF pré-déposée sur le e-Portail.'
      }
    ]
  },
  {
    id: 'INT-2026-002',
    reference: 'CAMOS-SUG/2026-044',
    type: 'SUGGESTION_STRATEGIQUE',
    priorite: 'HAUTE',
    statut: 'ADOPTE_COMITE',
    objet: 'Mutualiser les livraisons cantines PAM & kits scolaires ESU sur les mêmes convois ANFICT vers Diffa/Tillabéri',
    initiateurEntite: 'DREN Tillabéri & Cellule Urgence ESU',
    acteurCibleNom: 'Cabinet Ministre MEN, Logistique & ANFICT',
    acteurCibleStructure: 'DGAENF / Logistique / ANFICT / PTF',
    targetRoleMessagerie: 'ROLE_CABINET',
    targetLevelMessagerie: 1,
    systemeLieId: 'SYS-ANFICT-COLL',
    echeanceSouhaitee: '2026-12-18',
    dateCreationIso: '2026-12-04T11:30:00Z',
    impactEstime: {
      axe: 'Efficience Logistique & Résilience Zones Crise',
      gainAttendu: '-22% coûts d’escorte sécurisée & délai de livraison réduit de 19 à 7 jours',
      coutOuBudget: 'Économie estimée : 145 M FCFA / trimestre sur crédits FCSE'
    },
    soutiensCount: 14,
    notifieMessagerieSigea: true,
    messages: [
      {
        id: 'MSG-TH-2A',
        auteurNom: 'Directeur Régional Tillabéri',
        auteurEntite: 'DREN / URSE Tillabéri',
        estCamosPrimature: false,
        horodatageIso: '2026-12-04T11:30:00Z',
        texte:
          'Nos convois de manuels vers Banibangou et Ayorou partent séparément des livraisons PAM et matériaux ANFICT. Nous suggérons à la CAMOS un protocole de groupage logistique inter-acteurs au niveau du hub de Niamey.'
      },
      {
        id: 'MSG-TH-2B',
        auteurNom: 'Pôle Suivi-Évaluation CAMOS',
        auteurEntite: 'Primature · Cellule CAMOS',
        estCamosPrimature: true,
        horodatageIso: '2026-12-06T10:05:00Z',
        texte:
          'Proposition retenue par le secrétariat technique CAMOS ! Prête à être convertie en dossier d’approbation eGov pour validation conjointe Cabinet MEN / ANFICT / PTF.'
      }
    ]
  },
  {
    id: 'INT-2026-003',
    reference: 'CAMOS-REL/2026-089',
    type: 'RELANCE_ECHEANCE',
    priorite: 'HAUTE',
    statut: 'OUVERT',
    objet: 'Transmission mensuelle e-Portail obligatoire des 24 CPJ/MJC & ligues FENASSCO (T4 2026)',
    initiateurEntite: 'Cellule CAMOS · Primature',
    acteurCibleNom: 'Direction Statistique & CPJ/MJC (MJCAS)',
    acteurCibleStructure: 'Ministère de la Jeunesse, Culture, Arts et des Sports (MJCAS)',
    targetRoleMessagerie: 'ROLE_DIR_TECH',
    targetLevelMessagerie: 4,
    systemeLieId: 'SYS-MJCAS',
    echeanceSouhaitee: '2026-12-12',
    dateCreationIso: '2026-12-06T08:40:00Z',
    soutiensCount: 3,
    notifieMessagerieSigea: true,
    messages: [
      {
        id: 'MSG-TH-3A',
        auteurNom: 'Analystes Données CAMOS',
        auteurEntite: 'Primature · Cellule CAMOS',
        estCamosPrimature: true,
        horodatageIso: '2026-12-06T08:40:00Z',
        texte:
          'Le sous-système MJCAS étant hors connexion API directe, 6 CPJ sur 24 (Agadez & Diffa) n’ont pas encore soumis leur fiche mensuelle sur le e-Portail CAMOS. Merci de compléter le formulaire « Données Scolaires / Jeunesse » avant le 12 décembre.'
      }
    ]
  }
];

export const ACTOR_DIRECTORY_PRESETS: {
  id: string;
  label: string;
  structure: string;
  role: SIRole;
  level: HierarchyLevel;
  systemId?: string;
}[] = [
  {
    id: 'ACT-CAB-MIN',
    label: 'Cabinet du Ministre de l’Éducation Nationale',
    structure: 'MEN · Cabinet Ministériel (Niveau 1)',
    role: 'ROLE_MINISTRE',
    level: 1,
    systemId: 'SYS-SIGEA-MEN'
  },
  {
    id: 'ACT-SG-MEN',
    label: 'Secrétariat Général & 9 Directions Centrales (DRH/DAF/DEP)',
    structure: 'MEN · Secrétariat Général (Niveau 2)',
    role: 'ROLE_SG',
    level: 2,
    systemId: 'SYS-SIGEA-MEN'
  },
  {
    id: 'ACT-MFIN-BCEAO',
    label: 'MFIN · DGB, Trésor & Compte Spécial FCSE (BCEAO)',
    structure: 'Ministère des Finances & Trésor Public',
    role: 'ROLE_DIR_TECH',
    level: 4,
    systemId: 'SYS-MFIN-SIGFIP'
  },
  {
    id: 'ACT-MFPTE',
    label: 'MFPTE · DGFP & Fichier Solde (Contractuels)',
    structure: 'Ministère Fonction Publique & Emploi',
    role: 'ROLE_DIR_TECH',
    level: 4,
    systemId: 'SYS-MFPTE-SOLDE'
  },
  {
    id: 'ACT-MESRIT',
    label: 'MESRI/T · UNN, ANAB, ANAQ-Sup & Écoles Ingénieurs',
    structure: 'Ministère Enseignement Supérieur & Recherche',
    role: 'ROLE_DIR_TECH',
    level: 4,
    systemId: 'SYS-MESRIT-SUP'
  },
  {
    id: 'ACT-MJCAS',
    label: 'MJCAS · Réseau CPJ / MJC & FENASSCO',
    structure: 'Ministère Jeunesse, Culture, Arts & Sports',
    role: 'ROLE_DIR_TECH',
    level: 4,
    systemId: 'SYS-MJCAS'
  },
  {
    id: 'ACT-ANFICT',
    label: 'ANFICT & 266 Communes (Infrastructures 63m²)',
    structure: 'Intérieur / ANFICT Sous-Guichet Éducation',
    role: 'ROLE_DREN',
    level: 8,
    systemId: 'SYS-ANFICT-COLL'
  },
  {
    id: 'ACT-PTF-UNICEF',
    label: 'Agent Partenaire UNICEF & Pool 8 Bailleurs FCSE',
    structure: 'UNICEF / GLE / Bailleurs PSEF',
    role: 'ROLE_PTF',
    level: 20,
    systemId: 'SYS-PTF-FCSE'
  },
  {
    id: 'ACT-DREN-URSE',
    label: '8 DREN / URSE & Cellules Crises ESU',
    structure: 'Directions Régionales de l’Éducation Nationale',
    role: 'ROLE_DREN',
    level: 8,
    systemId: 'SYS-SIGEA-MEN'
  },
  {
    id: 'ACT-CGDES-VILLAGES',
    label: 'Directeurs Écoles Rurales & Présidents CGDES',
    structure: 'Établissements & CGDES Villages Dernier Kilomètre',
    role: 'ROLE_ETAB_DIR_PRIMAIRE',
    level: 18,
    systemId: 'SYS-ANFICT-COLL'
  }
];

export const EPORTAIL_TEMPLATE_LABELS: Record<EportailTemplateId, string> = {
  EXECUTION_BUDGETAIRE_RSF: 'Exécution Budgétaire, RSF Trésor & Conditions FCSE',
  INFRASTRUCTURES_ANFICT_63M2: 'Infrastructures ANFICT, Normes 63m² & Réception Chantiers',
  DONNEES_SCOLAIRES_VILLAGE_CGDES: 'Remontée Terrain Villages, CGDES, Paillotes & CPJ/MJCAS',
  ENSEIGNEMENT_SUP_RECHERCHE_EFTP: 'MESRI/T · LMD, Écoles d’Ingénieurs, Recherche & Bourses',
  RH_CONTRACTUELS_ESU_SOCIAL_SANTE: 'MFPTE Solde Contractuels & Référencements Social/Santé'
};

export class CamosEportailDialogueService {
  private static hasStorage(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  // ---------------------------------------------------------------------------
  // 1. INGESTION TEMPS RÉEL DEPUIS LES MOTEURS INTERNES SIGEA-MEN
  // ---------------------------------------------------------------------------
  public static getSigeaLiveIngestion(): SigeaLiveIngestionSnapshot {
    const obs = CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
    const scorecards = CrossModuleAnalyticsService.getRegionalPlanningScorecards();
    const kpisDir = PilotageTransversalService.getKpisConsolides();
    const alertesSg = PilotageTransversalService.getAlertesTransversales();
    const activites = CentralDataRegistryService.getActivites();
    const crises = EsuReferralStorageService.getCrises();
    const pdi = EsuReferralStorageService.getPdiStudents();
    const refs = EsuReferralStorageService.getReferrals();
    const humSchools = EsuReferralStorageService.getHumanitarianSchools();

    return {
      horodatageIso: new Date().toISOString(),
      iqseNational: obs.indiceQualiteServiceGlobal,
      ifdNational: obs.indiceFiabiliteDonneesGlobal,
      elevesPdiSuivis: obs.totalElevesPdiSuivis || pdi.length,
      crisesActives: crises.filter((c) => c.statut !== 'STABILISE').length,
      referencementsInterministeriels: refs.length,
      ecolesHumanitaires: humSchools.length,
      activitesCentralesEnRegistre: activites.length,
      alertesSgActives: alertesSg.filter((a) => a.statutPriseEnCompte !== 'CLOTURE').length,
      directionsRemontees: kpisDir.map((d) => ({
        code: d.codeDirection,
        tauxExecutionPct: d.tauxExecutionGlobal,
        statutTransmission: d.statutTransmission,
        derniereTransmission: d.derniereTransmission
      })),
      regionsCritiques: scorecards
        .slice()
        .sort((a, b) => a.iqse - b.iqse)
        .slice(0, 4)
        .map((r) => ({
          code: r.code,
          region: r.region,
          strRatio: r.strRatio,
          elevesPdi: r.elevesPdiLive,
          iqse: r.iqse,
          priorite: r.prioritePlanification
        }))
    };
  }

  // ---------------------------------------------------------------------------
  // 2. CONNECTEURS INTERMINISTÉRIELS & SOUS-ENTITÉS (API vs e-PORTAIL)
  // ---------------------------------------------------------------------------
  public static getConnectors(): CamosSystemConnector[] {
    if (!this.hasStorage()) return DEFAULT_CONNECTORS;
    try {
      const raw = window.localStorage.getItem(STORAGE_CONNECTORS);
      if (!raw) return DEFAULT_CONNECTORS;
      const parsed = JSON.parse(raw) as CamosSystemConnector[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CONNECTORS;
    } catch {
      return DEFAULT_CONNECTORS;
    }
  }

  private static saveConnectors(list: CamosSystemConnector[]): void {
    if (!this.hasStorage()) return;
    window.localStorage.setItem(STORAGE_CONNECTORS, JSON.stringify(list));
  }

  public static toggleSubEntityConnectionMode(
    systemId: string,
    subEntityId: string,
    newMode: ConnectionMode,
    user: SIGEAUser
  ): CamosSystemConnector[] {
    const nowIso = new Date().toISOString();
    const updated = this.getConnectors().map((sys) => {
      if (sys.id !== systemId) return sys;
      const updatedSubs = sys.sousEntites.map((sub) =>
        sub.id === subEntityId
          ? {
              ...sub,
              modeConnexion: newMode,
              derniereSynchroIso: nowIso,
              protocoleOuCanal:
                newMode === 'MANUEL_EPORTAIL'
                  ? 'Passerelle indisponible / Bascule e-Portail CAMOS active'
                  : newMode === 'API_TEMPS_REEL'
                    ? 'Connecteur API REST / mTLS Temps Réel Actif'
                    : 'Synchronisation Batch Programmée + Complément e-Portail'
            }
          : sub
      );
      const hasApi = updatedSubs.some((s) => s.modeConnexion === 'API_TEMPS_REEL');
      const allManual = updatedSubs.every((s) => s.modeConnexion === 'MANUEL_EPORTAIL');
      const nextGlobalMode: ConnectionMode = allManual
        ? 'MANUEL_EPORTAIL'
        : hasApi && updatedSubs.length === 1
          ? 'API_TEMPS_REEL'
          : 'SYNCHRO_BATCH';
      return {
        ...sys,
        sousEntites: updatedSubs,
        modeGlobal: nextGlobalMode,
        latenceMs: allManual ? null : sys.latenceMs ?? 210
      };
    });

    this.saveConnectors(updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_TOGGLE_CONNEXION_SOUS_ENTITE',
      entite: 'CAMOS_INTEROPERABILITE',
      entiteId: `${systemId}:${subEntityId}`,
      donneesApres: JSON.stringify({ newMode, nowIso }),
      statut: 'SUCCES'
    });
    return updated;
  }

  public static syncSystemNow(systemId: string, user: SIGEAUser): {
    connectors: CamosSystemConnector[];
    syncedRecords: number;
    requiresEportail: boolean;
  } {
    const nowIso = new Date().toISOString();
    let syncedRecords = 0;
    let requiresEportail = false;

    const updated = this.getConnectors().map((sys) => {
      if (sys.id !== systemId) return sys;
      const subs = sys.sousEntites.map((sub) => {
        if (sub.modeConnexion === 'MANUEL_EPORTAIL') {
          requiresEportail = true;
          return sub;
        }
        const delta = Math.floor(8 + Math.random() * 24);
        syncedRecords += delta;
        return {
          ...sub,
          derniereSynchroIso: nowIso,
          enregistrementsDisponibles: sub.enregistrementsDisponibles + delta,
          completudePct: Math.min(100, Number((sub.completudePct + 0.6).toFixed(1)))
        };
      });
      return {
        ...sys,
        derniereCollecteIso: nowIso,
        fiabilitePct: requiresEportail ? sys.fiabilitePct : Math.min(99.8, Number((sys.fiabilitePct + 0.4).toFixed(1))),
        sousEntites: subs
      };
    });

    this.saveConnectors(updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_SYNCHRO_SYSTEME_INTERMINISTERIEL',
      entite: 'CAMOS_INTEROPERABILITE',
      entiteId: systemId,
      donneesApres: JSON.stringify({ syncedRecords, requiresEportail, nowIso }),
      statut: 'SUCCES'
    });
    return { connectors: updated, syncedRecords, requiresEportail };
  }

  // ---------------------------------------------------------------------------
  // 3. FORMULAIRES e-PORTAIL & TRANSMISSION VERS CAMOS
  // ---------------------------------------------------------------------------
  public static getEportailSubmissions(): CamosEportailSubmission[] {
    if (!this.hasStorage()) return DEFAULT_SUBMISSIONS;
    try {
      const raw = window.localStorage.getItem(STORAGE_EPORTAIL);
      if (!raw) return DEFAULT_SUBMISSIONS;
      const parsed = JSON.parse(raw) as CamosEportailSubmission[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SUBMISSIONS;
    } catch {
      return DEFAULT_SUBMISSIONS;
    }
  }

  private static saveEportailSubmissions(list: CamosEportailSubmission[]): void {
    if (!this.hasStorage()) return;
    window.localStorage.setItem(STORAGE_EPORTAIL, JSON.stringify(list));
  }

  public static submitEportailForm(
    payload: {
      systemeId: string;
      sousEntiteId: string;
      templateId: EportailTemplateId;
      periodeCouverte: string;
      regionOuPortee: string;
      declarantNom: string;
      declarantFonction: string;
      declarantContact: string;
      donneesMetier: Record<string, string | number | boolean>;
      observations: string;
      notifieMessagerie: boolean;
      organigrammeCode?: string;
      ptfPartenaireCode?: string;
      conventionPtfRef?: string;
      cleUniciteComposite?: string;
    },
    user: SIGEAUser
  ): { submission: CamosEportailSubmission; allSubmissions: CamosEportailSubmission[] } {
    const connectors = this.getConnectors();
    const sys = connectors.find((s) => s.id === payload.systemeId);
    const sub = sys?.sousEntites.find((se) => se.id === payload.sousEntiteId);
    const nowIso = new Date().toISOString();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const id = `EP-2026-${rand}`;
    const ref = `CAMOS-EP/${sys?.institutionSigle.split(' ')[0] || 'ENT'}/2026-${rand}`;

    const evalPayload = {
      ...payload,
      codeOrganeOrganigramme: payload.organigrammeCode || sys?.institutionSigle || 'CAMOS-PRIMATURE',
      niveauHierarchiqueRbac: 'Niveau 1-8 · Remontée Interministérielle CAMOS',
      codeStructureUei: payload.sousEntiteId,
      ancrageTerritorialComplet: payload.regionOuPortee,
      moduleSourceEtSousModule: `CAMOS_PRIMATURE -> ${payload.templateId}`,
      sousSousModuleCible: sub?.nom || payload.sousEntiteId,
      modulesDestinatairesInterconnectes: 'CAMOS_PRIMATURE, DASHBOARD, INTEROPERABILITE_ETAT, RAPPORTS',
      acteurInterneResponsableId: payload.declarantNom || user.nom,
      acteurExterneTypeEtNom: sys?.ministereOuPartenaire || 'Partenaire Interministériel',
      partenairePtfCode: payload.ptfPartenaireCode || 'FCSE-PANIER-COMMUN',
      codeProjetConventionPtf: payload.conventionPtfRef || `EPORTAIL-${payload.templateId}`,
      ministereInterministerielLien: sys?.ministereOuPartenaire || 'PRIMATURE_CAMOS',
      referenceProtocoleIntermin: payload.systemeId,
      baseLegaleActeId: 'TJ-DECRET-2021-349',
      cleUniciteCompositeMdm: payload.cleUniciteComposite,
      titre: `${sub?.nom || payload.sousEntiteId} · ${payload.periodeCouverte} · ${payload.regionOuPortee}`
    };

    const existingSubs = this.getEportailSubmissions();
    const normStr = (v: string) => v.trim().toLowerCase();
    const localDuplicate = existingSubs.find(
      (s) =>
        s.systemeId === payload.systemeId &&
        s.sousEntiteId === payload.sousEntiteId &&
        normStr(s.periodeCouverte) === normStr(payload.periodeCouverte) &&
        normStr(s.regionOuPortee) === normStr(payload.regionOuPortee)
    );
    if (localDuplicate) {
      throw new Error(
        `Doublon e-Portail bloqué (Zéro Doublon) : un bordereau existe déjà pour ${localDuplicate.sousEntiteNom} sur ${localDuplicate.periodeCouverte} (${localDuplicate.referenceBordereau}).`
      );
    }

    const dedupCheck = DeduplicationEngine.verifierUniciteUniverselle('EPORTAIL_CAMOS', evalPayload);
    if (dedupCheck.estDoublonDetecte) {
      throw new Error(dedupCheck.conflit?.motifRefus || dedupCheck.messageSecurite);
    }

    const fiabilite = DataQualityEngine.evaluerFiabiliteInterconnexion(evalPayload, {
      domaineDedup: 'EPORTAIL_CAMOS'
    });
    if (!fiabilite.estFiablePourEnregistrement) {
      throw new Error(
        fiabilite.anomaliesBloquantes[0] ||
          `Fiabilité e-Portail insuffisante (${fiabilite.scoreFiabiliteGlobal}%).`
      );
    }

    const metricsSummary = Object.entries(payload.donneesMetier)
      .slice(0, 3)
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ');

    const submission: CamosEportailSubmission = {
      id,
      referenceBordereau: ref,
      dateSoumissionIso: nowIso,
      systemeId: payload.systemeId,
      systemeNom: sys?.systemeNom || payload.systemeId,
      sousEntiteId: payload.sousEntiteId,
      sousEntiteNom: sub?.nom || payload.sousEntiteId,
      templateId: payload.templateId,
      periodeCouverte: payload.periodeCouverte,
      regionOuPortee: payload.regionOuPortee,
      declarantNom: payload.declarantNom || user.nom,
      declarantFonction: payload.declarantFonction || user.roleLibelle || 'Point Focal e-Portail',
      declarantContact: payload.declarantContact || user.login,
      statutCamos: 'RECU_EPORTAIL',
      impactKpiResume: `${payload.regionOuPortee} · ${metricsSummary}`,
      donneesMetier: payload.donneesMetier,
      observations: payload.observations,
      hashWorm: computeWormHash(`${ref}|${payload.systemeId}|${nowIso}`),
      notifieMessagerie: payload.notifieMessagerie,
      organigrammeCode: evalPayload.codeOrganeOrganigramme,
      ptfPartenaireCode: evalPayload.partenairePtfCode,
      conventionPtfRef: evalPayload.codeProjetConventionPtf,
      cleUniciteComposite: fiabilite.cleUniciteCalculee,
      indiceFiabilitePct: fiabilite.scoreFiabiliteGlobal
    };

    DeduplicationEngine.enregistrerEmpreinteUnique('EPORTAIL_CAMOS', {
      ...evalPayload,
      id: submission.id,
      referenceBordereau: submission.referenceBordereau,
      cleUniciteCompositeMdm: fiabilite.cleUniciteCalculee
    });

    const all = [submission, ...existingSubs];
    this.saveEportailSubmissions(all);

    // Mettre à jour la complétude du connecteur source
    const updatedConnectors = connectors.map((c) => {
      if (c.id !== payload.systemeId) return c;
      return {
        ...c,
        derniereCollecteIso: nowIso,
        sousEntites: c.sousEntites.map((se) =>
          se.id === payload.sousEntiteId
            ? {
                ...se,
                derniereSynchroIso: nowIso,
                enregistrementsDisponibles: se.enregistrementsDisponibles + 1,
                completudePct: Math.min(99.5, Number((se.completudePct + 4.2).toFixed(1)))
              }
            : se
        )
      };
    });
    this.saveConnectors(updatedConnectors);

    if (payload.notifieMessagerie) {
      this.dispatchToSigeaMessagerie(
        {
          objet: `[e-Portail CAMOS] Bordereau reçu : ${ref} (${sub?.sigle || sys?.institutionSigle})`,
          corps: [
            `La Cellule CAMOS (Primature) accuse réception du bordereau e-Portail ${ref}.`,
            `Entité déclarante : ${sub?.nom || sys?.systemeNom} — Période : ${payload.periodeCouverte}.`,
            `Portée territoriale : ${payload.regionOuPortee}.`,
            `Synthèse : ${submission.impactKpiResume}`,
            `Empreinte WORM : ${submission.hashWorm}`
          ].join('\n'),
          priorite: 'NORMAL',
          categorie: 'BORDEREAU_ENVOI',
          targetRole: 'ROLE_SG',
          targetLevel: 2,
          targetStructure: 'Primature CAMOS & Secrétariat Général MEN',
          subModuleId: 'camos_interop_eportail',
          entityId: submission.id
        },
        user
      );
    }

    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_EPORTAIL_SOUMISSION',
      entite: 'CAMOS_EPORTAIL',
      entiteId: submission.id,
      baseLegaleConcernee: 'Protocole eGov Primature CAMOS / PSEF',
      donneesApres: JSON.stringify(submission),
      statut: 'SUCCES'
    });

    return { submission, allSubmissions: all };
  }

  public static updateEportailStatus(
    submissionId: string,
    nextStatus: CamosEportailSubmission['statutCamos'],
    user: SIGEAUser
  ): CamosEportailSubmission[] {
    const updated = this.getEportailSubmissions().map((s) =>
      s.id === submissionId ? { ...s, statutCamos: nextStatus } : s
    );
    this.saveEportailSubmissions(updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: `CAMOS_EPORTAIL_STATUT_${nextStatus}`,
      entite: 'CAMOS_EPORTAIL',
      entiteId: submissionId,
      donneesApres: JSON.stringify({ statutCamos: nextStatus }),
      statut: 'SUCCES'
    });
    return updated;
  }

  // ---------------------------------------------------------------------------
  // 4. INTERACTIONS MULTI-ACTEURS, DEMANDES D'INFO & SUGGESTIONS CRÉATIVES
  // ---------------------------------------------------------------------------
  public static getInteractionThreads(): CamosActorInteractionThread[] {
    if (!this.hasStorage()) return DEFAULT_THREADS;
    try {
      const raw = window.localStorage.getItem(STORAGE_DIALOGUE);
      if (!raw) return DEFAULT_THREADS;
      const parsed = JSON.parse(raw) as CamosActorInteractionThread[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_THREADS;
    } catch {
      return DEFAULT_THREADS;
    }
  }

  private static saveInteractionThreads(list: CamosActorInteractionThread[]): void {
    if (!this.hasStorage()) return;
    window.localStorage.setItem(STORAGE_DIALOGUE, JSON.stringify(list));
  }

  public static createInteractionThread(
    input: {
      type: InteractionType;
      priorite: CamosActorInteractionThread['priorite'];
      objet: string;
      initiateurEntite: string;
      acteurCibleNom: string;
      acteurCibleStructure: string;
      targetRoleMessagerie: SIRole;
      targetLevelMessagerie: HierarchyLevel;
      systemeLieId?: string;
      echeanceSouhaitee: string;
      messageInitial: string;
      impactEstime?: CamosActorInteractionThread['impactEstime'];
      notifierMessagerieSigea: boolean;
    },
    user: SIGEAUser
  ): { thread: CamosActorInteractionThread; allThreads: CamosActorInteractionThread[] } {
    const nowIso = new Date().toISOString();
    const rand = Math.floor(100 + Math.random() * 899);
    const prefix =
      input.type === 'SUGGESTION_STRATEGIQUE'
        ? 'CAMOS-SUG'
        : input.type === 'RELANCE_ECHEANCE'
          ? 'CAMOS-REL'
          : input.type === 'ALERTE_COHERENCE'
            ? 'CAMOS-ALR'
            : 'CAMOS-REQ';

    const thread: CamosActorInteractionThread = {
      id: `INT-${Date.now()}-${rand}`,
      reference: `${prefix}/2026-${rand}`,
      type: input.type,
      priorite: input.priorite,
      statut: 'OUVERT',
      objet: input.objet,
      initiateurEntite: input.initiateurEntite || 'Primature · Cellule CAMOS',
      acteurCibleNom: input.acteurCibleNom,
      acteurCibleStructure: input.acteurCibleStructure,
      targetRoleMessagerie: input.targetRoleMessagerie,
      targetLevelMessagerie: input.targetLevelMessagerie,
      systemeLieId: input.systemeLieId,
      echeanceSouhaitee: input.echeanceSouhaitee,
      dateCreationIso: nowIso,
      impactEstime: input.impactEstime,
      soutiensCount: 1,
      aDejaSoutenu: true,
      notifieMessagerieSigea: input.notifierMessagerieSigea,
      messages: [
        {
          id: `M-${Date.now()}`,
          auteurNom: user.nom,
          auteurEntite: input.initiateurEntite || 'Primature · Cellule CAMOS',
          estCamosPrimature: true,
          horodatageIso: nowIso,
          texte: input.messageInitial
        }
      ]
    };

    const allThreads = [thread, ...this.getInteractionThreads()];
    this.saveInteractionThreads(allThreads);

    if (input.notifierMessagerieSigea) {
      this.dispatchToSigeaMessagerie(
        {
          objet: `[CAMOS Primature · ${thread.reference}] ${input.objet}`,
          corps: [
            `Destinataire : ${input.acteurCibleNom} (${input.acteurCibleStructure})`,
            `Type d'interaction : ${input.type.replace(/_/g, ' ')} — Priorité : ${input.priorite}`,
            `Échéance attendue : ${input.echeanceSouhaitee}`,
            '',
            input.messageInitial,
            '',
            'Répondez directement depuis le module CAMOS Primature > Dialogue & Suggestions Acteurs.'
          ].join('\n'),
          priorite: input.priorite === 'CRITIQUE' ? 'TRES_URGENT' : input.priorite === 'HAUTE' ? 'URGENT' : 'NORMAL',
          categorie: input.type === 'DEMANDE_INFO' || input.type === 'RELANCE_ECHEANCE' ? 'DEMANDE_EXPLICATION' : 'COMMUNICATION_INTERNE',
          targetRole: input.targetRoleMessagerie,
          targetLevel: input.targetLevelMessagerie,
          targetStructure: input.acteurCibleStructure,
          subModuleId: 'camos_dialogue_acteurs',
          entityId: thread.id,
          deadlineIso: input.echeanceSouhaitee
        },
        user
      );
    }

    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: `CAMOS_CREATION_${input.type}`,
      entite: 'CAMOS_DIALOGUE_ACTEURS',
      entiteId: thread.id,
      donneesApres: JSON.stringify({ reference: thread.reference, objet: thread.objet, cible: thread.acteurCibleStructure }),
      statut: 'SUCCES'
    });

    return { thread, allThreads };
  }

  public static replyToThread(
    threadId: string,
    texte: string,
    auteurEntite: string,
    estCamosPrimature: boolean,
    user: SIGEAUser,
    notifierMessagerie?: boolean
  ): CamosActorInteractionThread[] {
    const nowIso = new Date().toISOString();
    let targetThread: CamosActorInteractionThread | null = null;

    const updated = this.getInteractionThreads().map((t) => {
      if (t.id !== threadId) return t;
      const newMsg: CamosInteractionMessage = {
        id: `M-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        auteurNom: user.nom,
        auteurEntite,
        estCamosPrimature,
        horodatageIso: nowIso,
        texte
      };
      const nextStatus: CamosActorInteractionThread['statut'] =
        t.statut === 'OUVERT' && !estCamosPrimature ? 'REPONSE_RECUE' : t.statut;
      targetThread = {
        ...t,
        statut: nextStatus,
        messages: [...t.messages, newMsg]
      };
      return targetThread;
    });

    this.saveInteractionThreads(updated);

    if (notifierMessagerie && targetThread) {
      const th = targetThread as CamosActorInteractionThread;
      this.dispatchToSigeaMessagerie(
        {
          objet: `[Réponse CAMOS · ${th.reference}] ${th.objet}`,
          corps: `${auteurEntite} (${user.nom}) a publié une nouvelle réponse :\n\n« ${texte} »`,
          priorite: 'URGENT',
          categorie: 'COMMUNICATION_INTERNE',
          targetRole: th.targetRoleMessagerie,
          targetLevel: th.targetLevelMessagerie,
          targetStructure: th.acteurCibleStructure,
          subModuleId: 'camos_dialogue_acteurs',
          entityId: th.id
        },
        user
      );
    }

    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: 'CAMOS_REPONSE_DIALOGUE',
      entite: 'CAMOS_DIALOGUE_ACTEURS',
      entiteId: threadId,
      donneesApres: JSON.stringify({ auteurEntite, texte }),
      statut: 'SUCCES'
    });

    return updated;
  }

  public static endorseSuggestion(threadId: string): CamosActorInteractionThread[] {
    const updated = this.getInteractionThreads().map((t) => {
      if (t.id !== threadId) return t;
      const already = Boolean(t.aDejaSoutenu);
      return {
        ...t,
        aDejaSoutenu: !already,
        soutiensCount: already ? Math.max(0, t.soutiensCount - 1) : t.soutiensCount + 1
      };
    });
    this.saveInteractionThreads(updated);
    return updated;
  }

  public static updateThreadStatus(
    threadId: string,
    statut: CamosActorInteractionThread['statut'],
    user: SIGEAUser
  ): CamosActorInteractionThread[] {
    const updated = this.getInteractionThreads().map((t) =>
      t.id === threadId ? { ...t, statut } : t
    );
    this.saveInteractionThreads(updated);
    AuditLogger.log({
      login: user.login || user.nom,
      role: user.role,
      action: `CAMOS_DIALOGUE_STATUT_${statut}`,
      entite: 'CAMOS_DIALOGUE_ACTEURS',
      entiteId: threadId,
      donneesApres: JSON.stringify({ statut }),
      statut: 'SUCCES'
    });
    return updated;
  }

  public static convertSuggestionToApprovalDossier(
    threadId: string,
    user: SIGEAUser
  ): { threads: CamosActorInteractionThread[]; dossierReference: string } | null {
    const threads = this.getInteractionThreads();
    const target = threads.find((t) => t.id === threadId);
    if (!target) return null;

    const dossier = CamosPrimatureService.createApprovalDossier(
      {
        titre: `[Issu Dialogue CAMOS ${target.reference}] ${target.objet}`,
        categorie: 'PROGRAMMATION_PAA_PAP',
        procedureType: 'DELEGATION_CREDIT',
        entiteInitiatrice: `${target.initiateurEntite} & Cellule CAMOS`,
        ministereOuRegion: target.acteurCibleStructure,
        montantFcfa: 150000000,
        commentaireActuel:
          target.impactEstime?.gainAttendu ||
          `Suggestion soutenue (${target.soutiensCount} appuis) transformée en dossier d'approbation eGov.`
      },
      user
    );

    const updated = threads.map((t) =>
      t.id === threadId
        ? {
            ...t,
            statut: 'TRANSFORME_ACTION' as const,
            dossierApprobationGenereRef: dossier.reference,
            messages: [
              ...t.messages,
              {
                id: `M-CONV-${Date.now()}`,
                auteurNom: user.nom,
                auteurEntite: 'Primature · Parapheur eGov CAMOS',
                estCamosPrimature: true,
                horodatageIso: new Date().toISOString(),
                texte: `Décision transformée en dossier d'approbation officiel ${dossier.reference} dans le circuit SIGMAP / Primature.`
              }
            ]
          }
        : t
    );
    this.saveInteractionThreads(updated);

    return { threads: updated, dossierReference: dossier.reference };
  }

  // ---------------------------------------------------------------------------
  // 5. RADAR CRÉATIF DES ANOMALIES INTER-SYSTÈMES & RELANCES EN 1 CLIC
  // ---------------------------------------------------------------------------
  public static getSmartActionTriggers(): CamosSmartActionTrigger[] {
    const connectors = this.getConnectors();
    const sigeaLive = this.getSigeaLiveIngestion();
    const partners = CamosPrimatureService.getFcsePartners();
    const triggers: CamosSmartActionTrigger[] = [];

    // 1) Détecter systèmes / sous-entités en mode MANUEL_EPORTAIL avec complétude < 75%
    connectors.forEach((sys) => {
      sys.sousEntites.forEach((sub) => {
        if (sub.modeConnexion === 'MANUEL_EPORTAIL' && sub.completudePct < 80) {
          triggers.push({
            id: `TRG-${sub.id}`,
            categorie: 'SYSTEME_HORS_LIGNE',
            severite: sub.completudePct < 65 ? 'CRITIQUE' : 'HAUTE',
            titre: `Remontée e-Portail incomplète : ${sub.sigle} (${sub.completudePct}%)`,
            constatSource: `${sys.systemeNom} — Champs manquants : ${sub.champsManquantsOuAttendus[0] || 'Données périodiques'}`,
            acteurCibleNom: sub.responsableType,
            acteurCibleStructure: sub.nom,
            targetRoleMessagerie: sub.targetRoleMessagerie,
            targetLevelMessagerie: sub.targetLevelMessagerie,
            interactionTypeSuggeree: 'RELANCE_ECHEANCE',
            objetPreRempli: `Complément de saisie e-Portail requis — ${sub.sigle}`,
            messagePreRempli: `Bonjour, votre système (${sub.nom}) opérant en mode e-Portail affiche une complétude de ${sub.completudePct}%. La Primature / CAMOS vous prie de renseigner le formulaire « ${EPORTAIL_TEMPLATE_LABELS[sub.templateEportail]} » pour couvrir : ${sub.champsManquantsOuAttendus.join(' ; ')}.`,
            systemeLieId: sys.id
          });
        }
      });
    });

    // 2) Détecter bailleurs FCSE sous la barre conditionnelle 75%
    const lowPartners = partners.filter((p) => p.tauxDecaissementPct < 75);
    if (lowPartners.length > 0) {
      const lp = lowPartners[0];
      triggers.push({
        id: `TRG-FCSE-${lp.id}`,
        categorie: 'SEUIL_FCSE',
        severite: 'CRITIQUE',
        titre: `Alerte Seuil FCSE 75% : Ligne ${lp.sigle} à ${lp.tauxDecaissementPct}%`,
        constatSource: `Décaissement ${lp.decaisseMdsFcfa} / ${lp.engagementMdsFcfa} Mds FCFA — Risque blocage tranche suivante.`,
        acteurCibleNom: 'DAF-MEN & Secrétariat Agent Partenaire',
        acteurCibleStructure: `DAF / Trésor & ${lp.nom}`,
        targetRoleMessagerie: 'ROLE_PTF',
        targetLevelMessagerie: 20,
        interactionTypeSuggeree: 'DEMANDE_INFO',
        objetPreRempli: `Plan d'accélération absorption FCSE — Ligne ${lp.sigle} (${lp.tauxDecaissementPct}%)`,
        messagePreRempli: `La ligne FCSE ${lp.nom} se situe à ${lp.tauxDecaissementPct}% d'exécution, sous la barre contractuelle des 75%. Merci de communiquer sous 72h la liste des décomptes prêts à être ordonnancés au Trésor/BCEAO.`,
        systemeLieId: 'SYS-PTF-FCSE'
      });
    }

    // 3) Détecter région critique depuis les données live SIGEA
    const criticalRegion = sigeaLive.regionsCritiques[0];
    if (criticalRegion) {
      triggers.push({
        id: `TRG-REG-${criticalRegion.code}`,
        categorie: 'TERRAIN_URGENCE',
        severite: 'CRITIQUE',
        titre: `Pression ESU & Ratio Élèves/Maître critique : ${criticalRegion.region}`,
        constatSource: `IQSE ${criticalRegion.iqse}/100 · STR ${criticalRegion.strRatio}:1 · ${criticalRegion.elevesPdi.toLocaleString('fr-FR')} élèves PDI/Réfugiés`,
        acteurCibleNom: `Directeur Régional & Chef URSE ${criticalRegion.region}`,
        acteurCibleStructure: `DREN / URSE ${criticalRegion.region} & Communes ANFICT`,
        targetRoleMessagerie: 'ROLE_DREN',
        targetLevelMessagerie: 8,
        interactionTypeSuggeree: 'SUGGESTION_STRATEGIQUE',
        objetPreRempli: `Déploiement d'urgence enseignants mobiles & classes modulaires — ${criticalRegion.region}`,
        messagePreRempli: `Les flux SIGEA temps réel signalent un ratio de ${criticalRegion.strRatio} élèves/enseignant et ${criticalRegion.elevesPdi.toLocaleString('fr-FR')} élèves PDI sur ${criticalRegion.region}. CAMOS propose d'activer un redéploiement ciblé avec prime de zone ESU et financement ANFICT prioritaire.`,
        systemeLieId: 'SYS-SIGEA-MEN'
      });
    }

    return triggers;
  }

  private static dispatchToSigeaMessagerie(
    params: {
      objet: string;
      corps: string;
      priorite: InternalMessage['priorite'];
      categorie: InternalMessage['categorie'];
      targetRole: SIRole;
      targetLevel: HierarchyLevel;
      targetStructure: string;
      subModuleId: string;
      entityId: string;
      deadlineIso?: string;
    },
    user: SIGEAUser
  ): void {
    const now = new Date();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const msg: InternalMessage = {
      id: `MSG-CAMOS-${now.getTime()}-${rand}`,
      referenceOfficielle: `PRIMATURE/CAMOS/2026/${rand}`,
      expediteurId: user.id || 'PRIMATURE-CAMOS',
      expediteurNom: `${user.nom} (Cellule CAMOS)`,
      expediteurRole: user.role,
      expediteurNiveau: user.niveau || 1,
      expediteurStructure: 'Primature · Cellule d’Appui à la Mise en Œuvre et de Suivi (CAMOS)',
      destinataires: [
        {
          role: params.targetRole,
          niveau: params.targetLevel,
          nomStructure: params.targetStructure,
          estLu: false
        }
      ],
      priorite: params.priorite,
      categorie: params.categorie,
      objet: params.objet,
      corps: params.corps,
      baseLegale: 'Décret Primature CAMOS · Coordination Interministérielle PSEF/FCSE',
      piecesJointes: [],
      dateEnvoi: now.toISOString(),
      estConfidentiel: false,
      estAccuseReceptionExige: true,
      accusesReception: [],
      statutTransmission: 'TRANSMIS',
      deadlineIso: params.deadlineIso,
      actionLink: {
        label: 'Ouvrir dans le Cockpit CAMOS Primature',
        moduleId: 'CAMOS_PRIMATURE',
        subModuleId: params.subModuleId,
        entityId: params.entityId
      }
    };

    MessagerieStorageService.addMessage(msg);
  }
}
