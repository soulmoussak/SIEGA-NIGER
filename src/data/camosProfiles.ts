/**
 * Référentiel des 8 Pôles Métiers Stratégiques & des 7 Profils Institutionnels RBAC
 * Plateforme SIGEA-MEN Niger — Thème & Pilotage CAMOS Primature
 */

import { SIGEAUser } from '../types/sigea';
import type { ActiveModuleId } from '../components/layout/Sidebar';
import { PRESET_USERS } from './masterData';

export type CamosPoleId =
  | 'POLE_1_PILOTAGE_PRIMATURE'
  | 'POLE_2_PLANIFICATION_DEP'
  | 'POLE_3_FINANCES_DAF'
  | 'POLE_4_PTF_PPP'
  | 'POLE_5_RH_CARRIERES'
  | 'POLE_6_TERRITOIRES_URGENCES'
  | 'POLE_7_ETABLISSEMENTS_VIE'
  | 'POLE_8_GOUVERNANCE_ADMIN';

export type CamosProfileId =
  | 'camos_coord'
  | 'ministre_cabinet'
  | 'dep_dir'
  | 'daf_dir'
  | 'ptf_fcse'
  | 'dren_dir'
  | 'etab_cgdes';

export interface CamosPoleDefinition {
  id: CamosPoleId;
  order: number;
  shortLabel: string;
  label: string;
  description: string;
  accentHex: string;
  moduleIds: ActiveModuleId[];
}

export interface CamosRoleProfile {
  id: CamosProfileId;
  order: number;
  shortTitle: string;
  fullTitle: string;
  headerBadge: string;
  institution: string;
  accreditation: string;
  scopeSummary: string;
  defaultModule: ActiveModuleId;
  defaultSubModule?: string;
  isFullAccess: boolean;
  allowedPoles: CamosPoleId[];
  allowedModules: ActiveModuleId[];
  user: SIGEAUser;
}

export const CAMOS_POLES: CamosPoleDefinition[] = [
  {
    id: 'POLE_1_PILOTAGE_PRIMATURE',
    order: 1,
    shortLabel: 'Primature & IA',
    label: 'Pilotage Primature & IA',
    description: 'Cockpit CAMOS 3D, Tableaux de bord nationaux, Aide à la décision, Prospective & Veille ESU',
    accentHex: '#15803D',
    moduleIds: [
      'CAMOS_PRIMATURE',
      'DASHBOARD',
      'TABLEAU_DE_BORD_NATIONAL',
      'PILOTAGE_TRANSVERSAL_SG',
      'STRATEGIC_DECISION_SUPPORT',
      'DATA_ANALYTICS',
      'PROSPECTIVE_STRATEGIQUE',
      'VEILLE_INTELLIGENCE_SCOLAIRE'
    ]
  },
  {
    id: 'POLE_2_PLANIFICATION_DEP',
    order: 2,
    shortLabel: 'DEP & Qualité',
    label: 'Planification, DEP & Qualité',
    description: 'DEP, Directions sectorielles, Inspections, Assurance qualité, Psychopédagogie, Assiduité & Livrables',
    accentHex: '#064E3B',
    moduleIds: [
      'DEP',
      'DIRECTIONS_SECTORIELLES',
      'INSPECTION',
      'ASSURANCE_QUALITE',
      'EVALUATION_PSYCHOPEDAGOGIQUE',
      'ASSIDUITE_DECROCHAGE',
      'TRANSITION_NUMERIQUE',
      'LIVRABLES'
    ]
  },
  {
    id: 'POLE_3_FINANCES_DAF',
    order: 3,
    shortLabel: 'Finances & DAF',
    label: 'Finances, DAF & Matériel',
    description: 'DAF, Finances & Matériel, Suivi Fiduciaire, Inventaire, Logistique, Intendance, Parc IT & Infrastructures',
    accentHex: '#15803D',
    moduleIds: [
      'DAF',
      'FINANCES_MATERIEL',
      'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT',
      'INVENTAIRE_MATERIEL',
      'LOGISTIQUE',
      'INTENDANCE_LOGEMENT',
      'PARC_INFORMATIQUE',
      'INFRASTRUCTURES'
    ]
  },
  {
    id: 'POLE_4_PTF_PPP',
    order: 4,
    shortLabel: 'PTF & PPP',
    label: 'Partenaires (PTF), PPP & Coopération',
    description: 'Portail PTF/FCSE, Projets Partenaires, Direction PPP, Référencement Interministériel & Transparence',
    accentHex: '#0284C7',
    moduleIds: [
      'PORTAIL_PTF',
      'PROJETS_PARTENAIRES',
      'DIRECTION_PPP',
      'REFERENCEMENT_INTERMINISTERIEL',
      'TRANSPARENCE_PUBLIQUE'
    ]
  },
  {
    id: 'POLE_5_RH_CARRIERES',
    order: 5,
    shortLabel: 'RH & Carrières',
    label: 'Ressources Humaines & Carrières',
    description: 'DRH, Staff Établissements, Recrutement, Remplacements, Mobilité, Carrières, Formation, Vivier, VAE & Cartes Bio',
    accentHex: '#B45309',
    moduleIds: [
      'DRH',
      'STAFF_ETABLISSEMENT',
      'RECRUTEMENT_ENSEIGNANTS',
      'GESTION_REMPLACEMENTS',
      'MOBILITE_MUTATIONS',
      'CARRIERE_PROMOTION',
      'FORMATION_CONTINUE',
      'VIVIER_TALENTS',
      'VAE',
      'CARTE_PROFESSIONNELLE_BIOMETRIQUE'
    ]
  },
  {
    id: 'POLE_6_TERRITOIRES_URGENCES',
    order: 6,
    shortLabel: 'DREN & Urgences',
    label: 'Territoires, DREN & Urgences (ESU)',
    description: 'Pilotage DREN, SIG Communes & Villages, Gouvernance locale, Crises, Hydro-climat, PDI/Réfugiés & Résilience',
    accentHex: '#B91C1C',
    moduleIds: [
      'PILOTAGE_TERRITORIAL_DREN',
      'SIG_COMMUNES_VILLAGES',
      'GOUVERNANCE_TERRITORIALE_VILLAGES',
      'CRISES_URGENCE',
      'URGENCES_HYDRO_CLIMAT',
      'URGENCES_HUMANITAIRES',
      'SCOLARISATION_REFUGIES_PDI',
      'GESTION_RESILIENCE_SCOLAIRE',
      'PLAN_CONTINUITE',
      'POLICE_PROTECTION_SCOLAIRE'
    ]
  },
  {
    id: 'POLE_7_ETABLISSEMENTS_VIE',
    order: 7,
    shortLabel: 'Écoles & Élèves',
    label: 'Établissements, Élèves & Vie Scolaire',
    description: 'Établissements, Affectations, Examens, Notes, E-Learning, Cantines, Santé, Transport, Privé, Parents & E-Services',
    accentHex: '#0F766E',
    moduleIds: [
      'ETABLISSEMENTS',
      'AFFECTATION_ELEVES',
      'EXAMENS',
      'NOTATION_SUIVI_SCOLAIRE',
      'BANQUE_EPREUVES',
      'E_LEARNING_ELEVES',
      'CANTINES_NUTRITION',
      'SANTE_SCOLAIRE',
      'TRANSPORT_SCOLAIRE',
      'ENSEIGNEMENT_PRIVE',
      'DEMOCRATIE_SCOLAIRE',
      'ENVIRONNEMENT_CLIMAT',
      'ESPACE_PARENTS',
      'ORGANES_COMMUNAUTE',
      'E_SERVICES_SCOLAIRES',
      'E_PARTICIPATION_CITOYENNE'
    ]
  },
  {
    id: 'POLE_8_GOUVERNANCE_ADMIN',
    order: 8,
    shortLabel: 'Gouv. & Admin',
    label: 'Gouvernance, Juridique & Administration',
    description: 'Actes Régaliens, Juridique, Audit, Conformité, Éthique, Diplômes, Workflows, Organigrammes, Rapports, Messagerie & MDM',
    accentHex: '#4338CA',
    moduleIds: [
      'ACTES_REGALIENS',
      'TEXTES_JURIDIQUES',
      'CONTROLE_CONFORMITE',
      'AUDIT',
      'CONTROLE_RISQUES_ETHIQUE',
      'GOUVERNANCE',
      'AUTHENTIFICATION_DIPLOMES',
      'DIGITAL_CREDENTIALS',
      'WORKFLOWS',
      'ORGANIGRAMMES',
      'GESTION_ARCHIVES',
      'DOCUMENTS_CATALOGUE',
      'RAPPORTS',
      'MESSAGERIE',
      'NOTIFICATION_CENTRALE',
      'AGENDA_EVENEMENTIEL',
      'INTEROPERABILITE',
      'INTEROPERABILITE_ETAT',
      'MDM',
      'OFFLINE_SYNC',
      'ADMIN_PLATEFORME',
      'WORKSPACE',
      'TOOLBOX'
    ]
  }
];

export const TOTAL_SIGEA_MODULES_COUNT = CAMOS_POLES.reduce(
  (acc, pole) => acc + pole.moduleIds.length,
  0
);

const ALL_POLE_IDS: CamosPoleId[] = CAMOS_POLES.map((p) => p.id);
const ALL_MODULE_IDS: ActiveModuleId[] = CAMOS_POLES.flatMap((p) => p.moduleIds);

const findPresetUser = (id: string, fallbackIdx: number = 1): SIGEAUser => {
  return PRESET_USERS.find((u) => u.id === id) || PRESET_USERS[fallbackIdx] || PRESET_USERS[0];
};

const camosCoordUser: SIGEAUser = {
  ...findPresetUser('USR-PRIMATURE', 1),
  id: 'USR-CAMOS-COORD',
  login: 'coordonnateur.camos',
  nom: 'Soumaïla',
  prenom: 'Dr. Boubacar',
  matricule: 'PM-CAMOS-001',
  role: 'ROLE_PRIMATURE',
  roleLibelle: 'Coordonnateur National CAMOS (Cabinet du Premier Ministre)',
  niveau: 0,
  structureId: 'STR-MEN-CENTRAL',
  structureNom: 'Cellule CAMOS · Primature de la République du Niger',
  region: 'Niamey',
  est2FAActive: true,
  tokenExpireAt: Date.now() + 86400000
};

const ptfFcseUser: SIGEAUser = {
  id: 'USR-PTF-FCSE',
  login: 'chef.file.ptf',
  nom: 'Diallo',
  prenom: 'Mme Claire',
  matricule: 'PTF-FCSE-001',
  role: 'ROLE_PTF',
  roleLibelle: 'Chef de File PTF & Comité Fiduciaire FCSE',
  niveau: 5,
  structureId: 'STR-PTF-FCSE',
  structureNom: 'Comité Conjoint PTF / FCSE (AFD · BM · PME · UNICEF · UE)',
  region: 'National',
  est2FAActive: true,
  tokenExpireAt: Date.now() + 86400000
};

const depUser: SIGEAUser = {
  ...findPresetUser('USR-DIR-DEP', 8),
  role: 'ROLE_DIR_DEP',
  roleLibelle: 'Directrice des Études et de la Programmation (DEP)',
  niveau: 5
};

const dafUser: SIGEAUser = {
  ...findPresetUser('USR-DIR-DAF', 9),
  role: 'ROLE_DIR_DAF',
  roleLibelle: 'Directeur des Affaires Financières (DAF / PRMP)',
  niveau: 5
};

const drenUser: SIGEAUser = {
  ...findPresetUser('USR-DREN', 14),
  role: 'ROLE_DREN_DIRECTOR',
  roleLibelle: 'Directrice Régionale de l\'Éducation Nationale (DREN)',
  niveau: 9
};

const etabUser: SIGEAUser = {
  ...findPresetUser('USR-DIR-ECOLE', 21),
  role: 'ROLE_ETAB_DIR_PRIMAIRE',
  roleLibelle: 'Directeur d\'Établissement & Président CGDES',
  niveau: 18
};

const ministreUser: SIGEAUser = {
  ...findPresetUser('USR-MINISTRE', 2),
  role: 'ROLE_MINISTRE',
  roleLibelle: 'Ministre, Cabinet & Secrétaire Général du MEN',
  niveau: 0
};

const MINISTRE_MODULES: ActiveModuleId[] = [
  ...CAMOS_POLES[0].moduleIds, // 8
  ...CAMOS_POLES[1].moduleIds, // 8
  ...CAMOS_POLES[2].moduleIds, // 8
  ...CAMOS_POLES[3].moduleIds, // 5
  ...CAMOS_POLES[4].moduleIds, // 10
  ...CAMOS_POLES[5].moduleIds, // 10
  'ETABLISSEMENTS',
  'AFFECTATION_ELEVES',
  'EXAMENS',
  'CANTINES_NUTRITION',
  'SANTE_SCOLAIRE',
  'ENSEIGNEMENT_PRIVE',
  'DEMOCRATIE_SCOLAIRE',
  'ENVIRONNEMENT_CLIMAT',
  'ACTES_REGALIENS',
  'TEXTES_JURIDIQUES',
  'CONTROLE_CONFORMITE',
  'AUDIT',
  'CONTROLE_RISQUES_ETHIQUE',
  'GOUVERNANCE',
  'AUTHENTIFICATION_DIPLOMES',
  'WORKFLOWS',
  'ORGANIGRAMMES',
  'GESTION_ARCHIVES',
  'DOCUMENTS_CATALOGUE',
  'RAPPORTS',
  'MESSAGERIE',
  'NOTIFICATION_CENTRALE',
  'AGENDA_EVENEMENTIEL',
  'INTEROPERABILITE_ETAT',
  'WORKSPACE',
  'TOOLBOX'
];

const DEP_MODULES: ActiveModuleId[] = [
  ...CAMOS_POLES[1].moduleIds, // 8
  'CAMOS_PRIMATURE',
  'DASHBOARD',
  'TABLEAU_DE_BORD_NATIONAL',
  'PILOTAGE_TRANSVERSAL_SG',
  'STRATEGIC_DECISION_SUPPORT',
  'DATA_ANALYTICS',
  'PROSPECTIVE_STRATEGIQUE',
  'VEILLE_INTELLIGENCE_SCOLAIRE',
  'PORTAIL_PTF',
  'PROJETS_PARTENAIRES',
  'PILOTAGE_TERRITORIAL_DREN',
  'SIG_COMMUNES_VILLAGES',
  'SCOLARISATION_REFUGIES_PDI',
  'GESTION_RESILIENCE_SCOLAIRE',
  'EXAMENS',
  'ETABLISSEMENTS',
  'RAPPORTS',
  'WORKFLOWS',
  'MDM',
  'MESSAGERIE',
  'NOTIFICATION_CENTRALE',
  'AGENDA_EVENEMENTIEL',
  'WORKSPACE',
  'TOOLBOX'
];

const DAF_MODULES: ActiveModuleId[] = [
  ...CAMOS_POLES[2].moduleIds, // 8
  'PORTAIL_PTF',
  'PROJETS_PARTENAIRES',
  'DIRECTION_PPP',
  'TRANSPARENCE_PUBLIQUE',
  'CAMOS_PRIMATURE',
  'DASHBOARD',
  'PILOTAGE_TRANSVERSAL_SG',
  'DRH',
  'CANTINES_NUTRITION',
  'CONTROLE_CONFORMITE',
  'AUDIT',
  'CONTROLE_RISQUES_ETHIQUE',
  'ACTES_REGALIENS',
  'WORKFLOWS',
  'RAPPORTS',
  'MESSAGERIE',
  'NOTIFICATION_CENTRALE',
  'WORKSPACE',
  'TOOLBOX'
];

const PTF_MODULES: ActiveModuleId[] = [
  ...CAMOS_POLES[3].moduleIds, // 5
  'CAMOS_PRIMATURE',
  'TABLEAU_DE_BORD_NATIONAL',
  'DATA_ANALYTICS',
  'VEILLE_INTELLIGENCE_SCOLAIRE',
  'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT',
  'INFRASTRUCTURES',
  'CRISES_URGENCE',
  'URGENCES_HUMANITAIRES',
  'SCOLARISATION_REFUGIES_PDI',
  'GESTION_RESILIENCE_SCOLAIRE',
  'CANTINES_NUTRITION',
  'AUDIT',
  'LIVRABLES',
  'RAPPORTS',
  'MESSAGERIE',
  'NOTIFICATION_CENTRALE',
  'WORKSPACE'
];

const DREN_MODULES: ActiveModuleId[] = [
  ...CAMOS_POLES[5].moduleIds, // 10
  'DASHBOARD',
  'TABLEAU_DE_BORD_NATIONAL',
  'VEILLE_INTELLIGENCE_SCOLAIRE',
  'INSPECTION',
  'ASSURANCE_QUALITE',
  'ASSIDUITE_DECROCHAGE',
  'STAFF_ETABLISSEMENT',
  'GESTION_REMPLACEMENTS',
  'MOBILITE_MUTATIONS',
  'FORMATION_CONTINUE',
  'ETABLISSEMENTS',
  'AFFECTATION_ELEVES',
  'EXAMENS',
  'NOTATION_SUIVI_SCOLAIRE',
  'CANTINES_NUTRITION',
  'SANTE_SCOLAIRE',
  'TRANSPORT_SCOLAIRE',
  'ENSEIGNEMENT_PRIVE',
  'ORGANES_COMMUNAUTE',
  'INFRASTRUCTURES',
  'WORKFLOWS',
  'RAPPORTS',
  'MESSAGERIE',
  'NOTIFICATION_CENTRALE',
  'AGENDA_EVENEMENTIEL',
  'WORKSPACE',
  'TOOLBOX'
];

const ETAB_MODULES: ActiveModuleId[] = [
  'ETABLISSEMENTS',
  'AFFECTATION_ELEVES',
  'EXAMENS',
  'NOTATION_SUIVI_SCOLAIRE',
  'BANQUE_EPREUVES',
  'E_LEARNING_ELEVES',
  'CANTINES_NUTRITION',
  'SANTE_SCOLAIRE',
  'TRANSPORT_SCOLAIRE',
  'DEMOCRATIE_SCOLAIRE',
  'ENVIRONNEMENT_CLIMAT',
  'ESPACE_PARENTS',
  'ORGANES_COMMUNAUTE',
  'E_SERVICES_SCOLAIRES',
  'E_PARTICIPATION_CITOYENNE',
  'STAFF_ETABLISSEMENT',
  'ASSIDUITE_DECROCHAGE',
  'EVALUATION_PSYCHOPEDAGOGIQUE',
  'INVENTAIRE_MATERIEL',
  'INFRASTRUCTURES',
  'DASHBOARD',
  'MESSAGERIE',
  'NOTIFICATION_CENTRALE',
  'AGENDA_EVENEMENTIEL',
  'WORKSPACE',
  'TOOLBOX'
];

export const CAMOS_INSTITUTIONAL_PROFILES: CamosRoleProfile[] = [
  {
    id: 'camos_coord',
    order: 1,
    shortTitle: 'Coordonnateur National CAMOS',
    fullTitle: 'Coordonnateur National CAMOS (Cabinet du Premier Ministre)',
    headerBadge: 'Primature — Coordonnateur CAMOS',
    institution: 'Primature · Cellule CAMOS',
    accreditation: 'Niveau 0 · Vue Supervision Primature',
    scopeSummary:
      'Accès intégral aux 88 modules, cockpit 3D interministériel, arbitrages FCSE/PSEF et chaîne des visas eGov.',
    defaultModule: 'CAMOS_PRIMATURE',
    defaultSubModule: 'camos_cockpit_3d',
    isFullAccess: true,
    allowedPoles: ALL_POLE_IDS,
    allowedModules: ALL_MODULE_IDS,
    user: camosCoordUser
  },
  {
    id: 'ministre_cabinet',
    order: 2,
    shortTitle: 'Ministre / Cabinet & Secrétaire Général',
    fullTitle: 'Ministre de l\'Éducation Nationale, Cabinet & Secrétariat Général',
    headerBadge: 'Cabinet MEN — Ministre & SG',
    institution: 'Cabinet du Ministre & Secrétariat Général',
    accreditation: 'Niveaux 0 à 2 · Pilotage Ministériel',
    scopeSummary:
      'Supervision stratégique des directions centrales, 8 DREN, actes régaliens, qualité pédagogique et budgets.',
    defaultModule: 'DASHBOARD',
    defaultSubModule: 'dash_kpi',
    isFullAccess: false,
    allowedPoles: ALL_POLE_IDS,
    allowedModules: MINISTRE_MODULES,
    user: ministreUser
  },
  {
    id: 'dep_dir',
    order: 3,
    shortTitle: 'Directrice des Études & Programmation (DEP)',
    fullTitle: 'Direction des Études et de la Programmation (DEP)',
    headerBadge: 'DEP — Planification & Qualité',
    institution: 'MEN · Direction des Études et Programmation',
    accreditation: 'Niveau 5 · Planification & Statistiques',
    scopeSummary:
      'Carte scolaire nationale, PTA/PAR, prospective D3.js, veille ESU, livrables et rapports sectoriels consolidés.',
    defaultModule: 'DEP',
    defaultSubModule: 'dep_carte_scolaire',
    isFullAccess: false,
    allowedPoles: [
      'POLE_2_PLANIFICATION_DEP',
      'POLE_1_PILOTAGE_PRIMATURE',
      'POLE_4_PTF_PPP',
      'POLE_6_TERRITOIRES_URGENCES',
      'POLE_7_ETABLISSEMENTS_VIE',
      'POLE_8_GOUVERNANCE_ADMIN'
    ],
    allowedModules: DEP_MODULES,
    user: depUser
  },
  {
    id: 'daf_dir',
    order: 4,
    shortTitle: 'Directeur Administratif & Financier (DAF)',
    fullTitle: 'Direction des Affaires Financières & Marchés Publics (DAF / PRMP)',
    headerBadge: 'DAF — Finances, FCSE & Marchés',
    institution: 'MEN · Direction des Affaires Financières',
    accreditation: 'Niveau 5 · Exécution Budgétaire & SIGMAP',
    scopeSummary:
      'Exécution financière, décaissements FCSE, marchés SIGMAP, inventaires matériels, logistique et conformité.',
    defaultModule: 'DAF',
    defaultSubModule: 'daf_budget',
    isFullAccess: false,
    allowedPoles: [
      'POLE_3_FINANCES_DAF',
      'POLE_4_PTF_PPP',
      'POLE_1_PILOTAGE_PRIMATURE',
      'POLE_5_RH_CARRIERES',
      'POLE_7_ETABLISSEMENTS_VIE',
      'POLE_8_GOUVERNANCE_ADMIN'
    ],
    allowedModules: DAF_MODULES,
    user: dafUser
  },
  {
    id: 'ptf_fcse',
    order: 5,
    shortTitle: 'Partenaire Technique & Financier (PTF / FCSE)',
    fullTitle: 'Partenaire Technique & Financier — Comité Fiduciaire FCSE',
    headerBadge: 'PTF · Bailleur FCSE / PSEF',
    institution: 'Bailleurs FCSE (AFD · BM · PME/GPE · UNICEF · UE · DDC)',
    accreditation: 'Partenaire Accrédité · Suivi ILD & Audits',
    scopeSummary:
      'Suivi des décaissements FCSE, indicateurs liés au décaissement (ILD), transparence financière et projets PTF.',
    defaultModule: 'PORTAIL_PTF',
    defaultSubModule: 'ptf_fcse',
    isFullAccess: false,
    allowedPoles: [
      'POLE_4_PTF_PPP',
      'POLE_1_PILOTAGE_PRIMATURE',
      'POLE_3_FINANCES_DAF',
      'POLE_6_TERRITOIRES_URGENCES',
      'POLE_7_ETABLISSEMENTS_VIE',
      'POLE_8_GOUVERNANCE_ADMIN'
    ],
    allowedModules: PTF_MODULES,
    user: ptfFcseUser
  },
  {
    id: 'dren_dir',
    order: 6,
    shortTitle: 'Directeur Régional (DREN) / Inspecteur',
    fullTitle: 'Direction Régionale de l\'Éducation Nationale & Corps d\'Inspection',
    headerBadge: 'DREN — Pilotage Territorial',
    institution: '8 DREN · 67 DDEN · Inspections ICEP/IESG',
    accreditation: 'Niveaux 9 à 15 · Déconcentré Territorial',
    scopeSummary:
      'Coordination régionale DREN, villages & communes ANFICT, urgences ESU, inspection pédagogique et dotations.',
    defaultModule: 'PILOTAGE_TERRITORIAL_DREN',
    defaultSubModule: 'dren_overview',
    isFullAccess: false,
    allowedPoles: [
      'POLE_6_TERRITOIRES_URGENCES',
      'POLE_7_ETABLISSEMENTS_VIE',
      'POLE_1_PILOTAGE_PRIMATURE',
      'POLE_2_PLANIFICATION_DEP',
      'POLE_3_FINANCES_DAF',
      'POLE_5_RH_CARRIERES',
      'POLE_8_GOUVERNANCE_ADMIN'
    ],
    allowedModules: DREN_MODULES,
    user: drenUser
  },
  {
    id: 'etab_cgdes',
    order: 7,
    shortTitle: 'Directeur d\'Établissement / CGDES',
    fullTitle: 'Chef d\'Établissement Scolaire & Comité de Gestion CGDES/COGES',
    headerBadge: 'Établissement — École & CGDES',
    institution: 'Écoles Primaires, CEG, Lycées & Comités CGDES',
    accreditation: 'Niveaux 18 à 20 · Unité Éducative de Base',
    scopeSummary:
      'Effectifs élèves, assiduité, notes et examens, cantines scolaires, santé, parents d\'élèves et gestion CGDES.',
    defaultModule: 'ETABLISSEMENTS',
    defaultSubModule: 'etab_fiche',
    isFullAccess: false,
    allowedPoles: [
      'POLE_7_ETABLISSEMENTS_VIE',
      'POLE_1_PILOTAGE_PRIMATURE',
      'POLE_2_PLANIFICATION_DEP',
      'POLE_3_FINANCES_DAF',
      'POLE_5_RH_CARRIERES',
      'POLE_8_GOUVERNANCE_ADMIN'
    ],
    allowedModules: ETAB_MODULES,
    user: etabUser
  }
];

export const getDefaultCamosProfile = (): CamosRoleProfile => CAMOS_INSTITUTIONAL_PROFILES[0];

export const getCamosProfileById = (id: CamosProfileId): CamosRoleProfile => {
  return CAMOS_INSTITUTIONAL_PROFILES.find((p) => p.id === id) || CAMOS_INSTITUTIONAL_PROFILES[0];
};

export const getPoleForModule = (moduleId: ActiveModuleId): CamosPoleDefinition => {
  const normalized: ActiveModuleId = moduleId === 'RH' ? 'STAFF_ETABLISSEMENT' : moduleId;
  return (
    CAMOS_POLES.find((pole) => pole.moduleIds.includes(normalized)) || CAMOS_POLES[0]
  );
};

export const findMatchingProfileForUser = (user: SIGEAUser): CamosRoleProfile | null => {
  if (user.id === 'USR-CAMOS-COORD' || user.role === 'ROLE_PRIMATURE') {
    return getCamosProfileById('camos_coord');
  }
  if (user.role === 'ROLE_MINISTRE' || user.role === 'ROLE_CABINET' || user.role === 'ROLE_SG') {
    return getCamosProfileById('ministre_cabinet');
  }
  if (user.role === 'ROLE_DIR_DEP') return getCamosProfileById('dep_dir');
  if (user.role === 'ROLE_DIR_DAF' || user.role === 'ROLE_DIR_DRFM') return getCamosProfileById('daf_dir');
  if (user.role === 'ROLE_PTF') return getCamosProfileById('ptf_fcse');
  if (user.niveau >= 9 && user.niveau <= 15) return getCamosProfileById('dren_dir');
  if (user.niveau >= 16 && user.niveau <= 20) return getCamosProfileById('etab_cgdes');
  return null;
};

export const isModuleAllowedForProfile = (
  moduleId: ActiveModuleId,
  activeProfile: CamosRoleProfile | null | undefined,
  supervisorAllModules: boolean
): boolean => {
  if (supervisorAllModules) return true;
  if (!activeProfile) return true;
  if (activeProfile.isFullAccess) return true;
  const normalized: ActiveModuleId = moduleId === 'RH' ? 'STAFF_ETABLISSEMENT' : moduleId;
  return activeProfile.allowedModules.includes(normalized);
};

export const getAccessibleModulesCount = (
  profile: CamosRoleProfile | null | undefined,
  supervisorAllModules: boolean
): number => {
  if (supervisorAllModules || !profile || profile.isFullAccess) {
    return TOTAL_SIGEA_MODULES_COUNT;
  }
  return profile.allowedModules.length;
};
