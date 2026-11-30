// Utilitaire d'Audit des Permissions et Contexte - SIGEA Niger
// Module Tableau de Bord National (Cabinet, DREN, Société Civile, Diaspora)
// Détection automatique des manquements de permissions, intégrité du contexte et logging console

import { useState, useEffect, useMemo, useCallback } from 'react';
import { SIGEAUser, SIRole, HierarchyLevel } from '../types/sigea';

export type NationalDashboardRole =
  | 'CABINET'
  | 'DREN'
  | 'SOCIETE_CIVILE'
  | 'DIASPORA'
  | 'ADMIN'
  | 'AUTRE';

export type TabTdbNational =
  | 'VUE_CONSOLIDEE'
  | 'CABINET'
  | 'DECISION_STRATEGIQUE'
  | 'DREN'
  | 'SOCIETE_CIVILE'
  | 'DIASPORA'
  | 'ORGANIGRAMME_FLUX'
  | 'QUALITE_INTERMODULES'
  | 'SUIVI_EVALUATION_ETENDU';

export interface PermissionCheckItem {
  code: string;
  libelle: string;
  requis: boolean;
  accordee: boolean;
  description: string;
}

export interface PermissionAuditReport {
  userId: string;
  userName: string;
  userRole: SIRole | string;
  userLevel: HierarchyLevel | number;
  roleCategory: NationalDashboardRole;
  hasAccess: boolean;
  allowedTabs: TabTdbNational[];
  missingPermissions: string[];
  missingContextObjects: string[];
  permissionsDetail: PermissionCheckItem[];
  organizationalDataContext: {
    structureId?: string;
    structureNom?: string;
    region?: string;
    hasTerritorialScope: boolean;
    matricule?: string;
    hierarchyLevel: number;
    statutCompte?: string;
  };
  warnings: string[];
  errors: string[];
  isCompliant: boolean;
  timestamp: string;
}

/**
 * Détermine la catégorie de rôle dans l'organigramme national
 */
export function determineRoleCategory(user: SIGEAUser | null | undefined): NationalDashboardRole {
  if (!user) return 'AUTRE';

  const role = (user.role || '') as string;
  const level = typeof user.niveau === 'number' ? user.niveau : 99;

  // Super Admin / DSI
  if (role === 'ROLE_DSI' || role === 'ROLE_RSSI' || role === 'ROLE_CELLULE_DSI' || level === 23) {
    return 'ADMIN';
  }

  // Cabinet & Secrétariat Général
  const cabinetRoles = [
    'ROLE_PRESIDENCE',
    'ROLE_PRIMATURE',
    'ROLE_MINISTRE',
    'ROLE_CABINET',
    'ROLE_CHEF_CABINET',
    'ROLE_SECRETAIRE_PARTICULIER',
    'ROLE_RESP_COMMUNICATION',
    'ROLE_CONSEILLER_TECHNIQUE',
    'ROLE_SG',
    'ROLE_SG_ADJOINT',
    'ROLE_IGS',
    'ROLE_INSPECTEUR_SERVICES'
  ];
  if (cabinetRoles.includes(role) || level <= 3) {
    return 'CABINET';
  }

  // DREN & Échelons Déconcentrés
  const drenRoles = [
    'ROLE_DREN',
    'ROLE_DREN_DIRECTOR',
    'ROLE_DREN_ADJOINT',
    'ROLE_CORRESPONDANT_DREN',
    'ROLE_IPR',
    'ROLE_IPR_COORDINATOR',
    'ROLE_IPR_INSPECTOR',
    'ROLE_EN',
    'ROLE_EN_DIRECTOR',
    'ROLE_DDEN',
    'ROLE_DDEN_DIRECTOR',
    'ROLE_CORRESPONDANT_DDEN',
    'ROLE_ICEP',
    'ROLE_ICEP_INSPECTOR',
    'ROLE_IESG',
    'ROLE_IESG_INSPECTOR',
    'ROLE_IAENF',
    'ROLE_IAENF_INSPECTOR',
    'ROLE_IEFA',
    'ROLE_IEFA_INSPECTOR',
    'ROLE_SECTEUR',
    'ROLE_SECTEUR_CHIEF'
  ];
  if (drenRoles.includes(role) || (level >= 9 && level <= 17)) {
    return 'DREN';
  }

  // Société Civile & COGES
  const societeRoles = [
    'ROLE_COGES',
    'ROLE_CGDES',
    'ROLE_COMMUNAUTE',
    'ROLE_COMMUNAUTE_CHEF',
    'ROLE_PARENT',
    'ROLE_CITOYEN',
    'ROLE_PTF'
  ];
  if (societeRoles.includes(role) || level === 19 || level === 20) {
    return 'SOCIETE_CIVILE';
  }

  return 'AUTRE';
}

/**
 * Scanne l'état des permissions utilisateur pour le Tableau de Bord National.
 * Vérifie l'injection des objets de contexte et logge les anomalies dans la console pour faciliter le débogage.
 */
export function scanNationalDashboardPermissions(
  user: SIGEAUser | null | undefined,
  contextObjects?: {
    theme?: any;
    activeSubModule?: string;
    onNavigateToModule?: any;
    customContext?: Record<string, any>;
  }
): PermissionAuditReport {
  const timestamp = new Date().toISOString();
  const missingContextObjects: string[] = [];
  const missingPermissions: string[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];

  // 1. Vérification de l'objet utilisateur
  if (!user) {
    errors.push('CRITIQUE: Objet currentUser non injecté ou null dans le contexte du Tableau de Bord National.');
    missingContextObjects.push('currentUser');
    console.error('❌ [SIGEA Audit] Objet currentUser manquant dans ModuleTableauDeBordNational. L\'affichage ne doit pas crasher.');
  }

  // 2. Vérification des services contextuels injectés
  if (contextObjects) {
    if (!contextObjects.theme) {
      warnings.push('AVERTISSEMENT: ThemeContext non détecté, utilisation de la palette par défaut.');
      missingContextObjects.push('ThemeContext');
      console.warn('⚠️ [SIGEA Audit] ThemeContext non injecté dans ModuleTableauDeBordNational.');
    }
  }

  const userId = user?.id || 'USR_ANONYMOUS';
  const userName = user ? `${user.prenom || ''} ${user.nom || ''}`.trim() || user.login : 'Utilisateur Inconnu';
  const userRole = (user?.role || 'ROLE_ANONYME') as SIRole;
  const userLevel = typeof user?.niveau === 'number' ? user.niveau : 99;
  const roleCategory = determineRoleCategory(user);

  // 3. Contrôle des données organisationnelles
  const orgContext = {
    structureId: user?.structureId,
    structureNom: user?.structureNom,
    region: user?.region,
    hasTerritorialScope: Boolean(user?.region && user.region !== 'National'),
    matricule: user?.matricule,
    hierarchyLevel: userLevel,
    statutCompte: user ? 'ACTIF' : 'NON_AUTHENTIFIE'
  };

  if (user && !user.structureNom) {
    warnings.push(`Donnée organisationnelle manquante: structureNom pour ${user.login}`);
    console.warn(`⚠️ [SIGEA Audit] Utilisateur ${user.login} : structureNom non renseigné.`);
  }

  if (user && !user.matricule) {
    warnings.push(`Donnée organisationnelle manquante: matricule républicain pour ${user.login}`);
    console.warn(`⚠️ [SIGEA Audit] Utilisateur ${user.login} : matricule absent.`);
  }

  // 4. Évaluation des permissions par sous-module (RBAC)
  const permissionsDetail: PermissionCheckItem[] = [];

  // Test Permission 1: Visualisation Synthèse Globale
  const canViewConsolide = Boolean(user);
  permissionsDetail.push({
    code: 'VOIR_SYNTHESE_NATIONALE',
    libelle: 'Accès à la synthèse consolidée nationale',
    requis: true,
    accordee: canViewConsolide,
    description: 'Permet de consulter les 9 chantiers prioritaires et les ratios transversaux'
  });
  if (!canViewConsolide) missingPermissions.push('VOIR_SYNTHESE_NATIONALE');

  // Test Permission 2: Prérogatives Cabinet (Arbitrage & Visa)
  const isCabinetOrAdmin = roleCategory === 'CABINET' || roleCategory === 'ADMIN';
  permissionsDetail.push({
    code: 'ARBITRAGE_DECISIONNEL_CABINET',
    libelle: 'Arbitrage et ordonnancement Cabinet / SG',
    requis: roleCategory === 'CABINET',
    accordee: isCabinetOrAdmin,
    description: 'Accès aux arbitrages budgétaires et signature des actes officiels'
  });
  if (roleCategory === 'CABINET' && !isCabinetOrAdmin) {
    missingPermissions.push('ARBITRAGE_DECISIONNEL_CABINET');
    errors.push('Le profil Cabinet ne possède pas le niveau requis pour ordonnancer les réformes.');
  }

  // Test Permission 3: Prérogatives DREN (Décentralisation territoriale)
  const isDrenAccessible = roleCategory === 'DREN' || isCabinetOrAdmin;
  permissionsDetail.push({
    code: 'SUPERVISION_TERRITORIALE_DREN',
    libelle: 'Supervision territoriale des 8 Régions & 36 Inspections',
    requis: roleCategory === 'DREN',
    accordee: isDrenAccessible,
    description: 'Consultation des rondes CAPED, cantines scolaires régionales et affectations'
  });
  if (roleCategory === 'DREN' && !user?.region) {
    warnings.push('Utilisateur DREN sans région explicite configurée. Affichage en mode supervision multi-régionale.');
    console.warn(`⚠️ [SIGEA Audit] Profil DREN ${user?.login} sans région territoriale assignée.`);
  }

  // Test Permission 4: Prérogatives Société Civile (Transparence COGES)
  const canViewSociete = true; // Ouvert pour démocratie scolaire
  permissionsDetail.push({
    code: 'CONSULTATION_COGES_TRANSPARENCE',
    libelle: 'Accès aux registres COGES et assiduité citoyenne',
    requis: false,
    accordee: canViewSociete,
    description: 'Lecture publique des 1 240 comités COGES et suivi des repas scolaires'
  });

  // Test Permission 5: Protection WORM contre l'édition non autorisée par la société civile
  const canSignStateActs = isCabinetOrAdmin;
  permissionsDetail.push({
    code: 'EDITION_ACTES_REGALIENS',
    libelle: 'Édition & signature des actes d\'autorité',
    requis: false,
    accordee: canSignStateActs,
    description: 'Verrouillage WORM : les acteurs de la société civile sont limités à la consultation'
  });

  // Définition des onglets autorisés
  const allowedTabs: TabTdbNational[] = ['VUE_CONSOLIDEE', 'QUALITE_INTERMODULES', 'SUIVI_EVALUATION_ETENDU', 'ORGANIGRAMME_FLUX'];
  if (isCabinetOrAdmin) {
    allowedTabs.push('CABINET', 'DREN', 'SOCIETE_CIVILE', 'DIASPORA');
  } else if (roleCategory === 'DREN') {
    allowedTabs.push('DREN', 'SOCIETE_CIVILE');
  } else if (roleCategory === 'SOCIETE_CIVILE') {
    allowedTabs.push('SOCIETE_CIVILE');
  } else {
    allowedTabs.push('SOCIETE_CIVILE', 'DIASPORA');
  }

  const isCompliant = errors.length === 0;

  // Log récapitulatif console
  if (!isCompliant) {
    console.group(`🚨 [SIGEA Audit Tools] Échec de conformité pour ${userName} (${roleCategory})`);
    console.error('Erreurs bloquantes :', errors);
    console.warn('Manquements de permissions :', missingPermissions);
    console.info('Contexte organisationnel :', orgContext);
    console.groupEnd();
  } else {
    console.groupCollapsed(`✅ [SIGEA Audit Tools] Contexte validé pour ${userName} (${roleCategory})`);
    console.log('Permissions accordées :', permissionsDetail.filter(p => p.accordee).map(p => p.code));
    if (warnings.length > 0) console.warn('Avertissements :', warnings);
    console.groupEnd();
  }

  return {
    userId,
    userName,
    userRole,
    userLevel,
    roleCategory,
    hasAccess: Boolean(user),
    allowedTabs,
    missingPermissions,
    missingContextObjects,
    permissionsDetail,
    organizationalDataContext: orgContext,
    warnings,
    errors,
    isCompliant,
    timestamp
  };
}

/**
 * Hook de récupération et de gestion sécurisée des données organisationnelles du Tableau de Bord National.
 * Assure que le hook gère correctement les autorisations d'accès aux données organisationnelles
 * pour les rôles 'Cabinet', 'DREN', 'Société Civile' et prévient toute erreur d'affichage bloquante.
 */
export function useNationalDashboardData(
  currentUser: SIGEAUser | null | undefined,
  activeSubModule?: string
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Exécution de l'audit des permissions
  const auditReport = useMemo(() => {
    return scanNationalDashboardPermissions(currentUser, { activeSubModule });
  }, [currentUser, activeSubModule]);

  // Synchronisation de l'onglet actif avec les sous-menus et les autorisations
  const [activeTab, setActiveTab] = useState<TabTdbNational>(() => {
    if (activeSubModule === 'tdb_suivi_indicateurs') return 'SUIVI_EVALUATION_ETENDU';
    if (activeSubModule === 'tdb_qualite_intermodules') return 'QUALITE_INTERMODULES';
    if (activeSubModule === 'tdb_cabinet') return 'CABINET';
    if (activeSubModule === 'tdb_dren') return 'DREN';
    if (activeSubModule === 'tdb_societe') return 'SOCIETE_CIVILE';
    if (activeSubModule === 'tdb_diaspora') return 'DIASPORA';
    if (activeSubModule === 'tdb_organigramme') return 'ORGANIGRAMME_FLUX';
    if (activeSubModule === 'tdb_consolide') return 'VUE_CONSOLIDEE';
    return 'VUE_CONSOLIDEE';
  });

  useEffect(() => {
    if (activeSubModule === 'tdb_suivi_indicateurs') setActiveTab('SUIVI_EVALUATION_ETENDU');
    else if (activeSubModule === 'tdb_qualite_intermodules') setActiveTab('QUALITE_INTERMODULES');
    else if (activeSubModule === 'tdb_cabinet') setActiveTab('CABINET');
    else if (activeSubModule === 'tdb_dren') setActiveTab('DREN');
    else if (activeSubModule === 'tdb_societe') setActiveTab('SOCIETE_CIVILE');
    else if (activeSubModule === 'tdb_diaspora') setActiveTab('DIASPORA');
    else if (activeSubModule === 'tdb_organigramme') setActiveTab('ORGANIGRAMME_FLUX');
    else if (activeSubModule === 'tdb_consolide') setActiveTab('VUE_CONSOLIDEE');
  }, [activeSubModule]);

  // Données organisationnelles de cadrage Cabinet
  const cabinetData = useMemo(() => ({
    entite: 'Cabinet du Ministre & Secrétariat Général',
    arbitrages2026: [
      { id: 'ARB-01', titre: 'Validation de la feuille de route LOSEN V5', statut: 'VALIDE', impact: 'National', echeance: '2026-10-15' },
      { id: 'ARB-02', titre: 'Affectation des 14 000 contractuels et fonctionnaires', statut: 'EN_COURS', impact: '8 Régions', echeance: '2026-10-20' },
      { id: 'ARB-03', titre: 'Plan d’Urgence Cantines Scolaires et Inondations Fleuve', statut: 'VALIDE', impact: 'Tillabéri / Niamey / Dosso', echeance: '2026-10-12' },
      { id: 'ARB-04', titre: 'Chiffrement WORM et Scellement des Épreuves DEXCO', statut: 'CLOTURE', impact: '420 000 candidats', echeance: '2026-10-01' }
    ],
    budgetAlloueFcfa: 45000000,
    visasEnAttente: 2,
    signataireOfficiel: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Cabinet du Ministre'
  }), [currentUser]);

  // Données organisationnelles de la chaîne déconcentrée DREN (8 régions)
  const drenData = useMemo(() => ([
    { region: 'Niamey', drentNom: 'Dr. Issoufou Amadou', icepTotal: 5, classesEnDur: 92, cantinesActives: 140, tauxAvancementRentrée: 96 },
    { region: 'Tillabéri', drentNom: 'Mme Aïchatou Boubacar', icepTotal: 6, classesEnDur: 68, cantinesActives: 310, tauxAvancementRentrée: 85 },
    { region: 'Maradi', drentNom: 'M. Ibrahim Mamane', icepTotal: 7, classesEnDur: 74, cantinesActives: 420, tauxAvancementRentrée: 88 },
    { region: 'Zinder', drentNom: 'M. Moustapha Ousmane', icepTotal: 6, classesEnDur: 71, cantinesActives: 390, tauxAvancementRentrée: 89 },
    { region: 'Tahoua', drentNom: 'Mme Hadiza Salifou', icepTotal: 5, classesEnDur: 65, cantinesActives: 280, tauxAvancementRentrée: 84 },
    { region: 'Dosso', drentNom: 'M. Seydou Garba', icepTotal: 4, classesEnDur: 79, cantinesActives: 210, tauxAvancementRentrée: 91 },
    { region: 'Diffa', drentNom: 'M. Mahamadou Lawan', icepTotal: 3, classesEnDur: 58, cantinesActives: 185, tauxAvancementRentrée: 82 },
    { region: 'Agadez', drentNom: 'M. Abdoulkarim Rhissa', icepTotal: 3, classesEnDur: 81, cantinesActives: 130, tauxAvancementRentrée: 93 }
  ]), []);

  // Données organisationnelles Société Civile & COGES
  const societeCivileData = useMemo(() => ({
    totalComitesCoges: 1240,
    cantinesGerees: 185000,
    partenairesActifs: ['PAM Niger', 'UNICEF', 'Aide & Action', 'Fédération Nationale des COGES'],
    syndicatsPartenaires: ['SNEN', 'SYNAPET', 'FENAPEN', 'Collectif APE'],
    tauxMaintienFillesRurales: 78.4,
    alertesRemonteesMois: 14
  }), []);

  // Données organisationnelles Diaspora
  const diasporaData = useMemo(() => ({
    portefeuilleTotalFcfa: 350000000,
    laboratoiresSolairesInstalles: 38,
    laboratoiresObjectif: 50,
    boursesFillesAttribuees: 650,
    mentoratsActifsSTEM: 400,
    sectionsHcnePartenaires: ['France & Europe', 'Côte d’Ivoire & CEDEAO', 'États-Unis & Canada']
  }), []);

  return {
    loading,
    error,
    activeTab,
    setActiveTab,
    auditReport,
    cabinetData,
    drenData,
    societeCivileData,
    diasporaData,
    hasCabinetAccess: auditReport.roleCategory === 'CABINET' || auditReport.roleCategory === 'ADMIN',
    hasDrenAccess: auditReport.roleCategory === 'DREN' || auditReport.roleCategory === 'CABINET' || auditReport.roleCategory === 'ADMIN'
  };
}
