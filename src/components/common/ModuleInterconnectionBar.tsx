/**
 * SIGEA-MEN Niger - Barre d'Interconnexion des Modules, Menus & Acteurs
 * Met en évidence la logique et la circulation des flux d'information entre :
 * - Tous les modules connexes du système
 * - Tous les 23 niveaux d'acteurs de la chaîne hiérarchique
 * - Les sous-menus et prérogatives de création/délégation
 */

import React, { useState } from 'react';
import { 
  Network, 
  ArrowRight, 
  ShieldCheck, 
  Users, 
  Key, 
  Building2, 
  Compass, 
  Sparkles, 
  Layers,
  ChevronRight,
  ChevronDown,
  Award,
  HelpCircle,
  FileCheck
} from 'lucide-react';
import { SIGEAUser, HierarchyLevel } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';

interface ModuleInterconnectionBarProps {
  currentModuleId: ActiveModuleId;
  currentUser: SIGEAUser;
  activeSubMenuLabel?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenInterconnectionModal?: () => void;
  onOpenDelegationModal?: () => void;
}

interface LinkedModuleStep {
  moduleId: ActiveModuleId;
  label: string;
  roleActors: string;
  relation: string;
}

export const ModuleInterconnectionBar: React.FC<ModuleInterconnectionBarProps> = ({
  currentModuleId,
  currentUser,
  activeSubMenuLabel,
  onNavigateToModule,
  onOpenInterconnectionModal,
  onOpenDelegationModal
}) => {
  const { theme } = useSahelianTheme();
  const [showChainFlow, setShowChainFlow] = useState(false);

  const CAMOS_SUBMODULE_LABELS: Record<string, string> = {
    camos_cockpit_3d: 'Observatoire 3D',
    camos_acteurs_defis: 'Perf. & Défis Acteurs',
    camos_gouvernance_echanges: 'Gouvernance & Protocoles',
    camos_interop_eportail: 'Interop. & e-Portail',
    camos_dialogue_acteurs: 'Dialogue Acteurs',
    camos_ministeres_psef: '6 Ministères & EPA',
    camos_fcse_bailleurs: 'FCSE, 8 PTF & Audits',
    camos_anfict_cgdes: 'ANFICT, Normes & Villages',
    camos_marches_approbations: 'SIGMAP & Visas eGov',
    camos_kpi_360: 'Matrice KPIs 360°',
    camos_meal_apprentissage: 'Suivi-Éval. & Leçons (MEAL)'
  };

  const formattedSubLabel = activeSubMenuLabel
    ? CAMOS_SUBMODULE_LABELS[activeSubMenuLabel] ||
      activeSubMenuLabel
        .replace(/^camos_/, '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase())
    : undefined;

  // Cartographie des enchaînements logiques et modules connexes selon le CCT V5.0
  const MODULE_WORKFLOW_CHAINS: Partial<Record<ActiveModuleId, {
    titreLigne: string;
    descriptionLogique: string;
    acteursImpliques: string[];
    precedents: LinkedModuleStep[];
    suivants: LinkedModuleStep[];
  }>> = {
    STAFF_ETABLISSEMENT: {
      titreLigne: 'Chaîne RH Pédagogique & Affectations des Enseignants',
      descriptionLogique: 'Les agents déclarés dans l\'établissement sont affectés aux classes, audités par les inspections pédagogiques et régularisés par acte régalien.',
      acteursImpliques: ['Directeur École (N18)', 'Inspecteur ICEP (N13)', 'DREN (N9)', 'DRH MEN (N6)'],
      precedents: [
        { moduleId: 'WORKSPACE', label: 'Espace de Travail', roleActors: 'Directeur', relation: 'Validation administrative' }
      ],
      suivants: [
        { moduleId: 'AFFECTATION_ELEVES', label: 'Affectation & Classes', roleActors: 'Enseignants', relation: 'Attribution des classes' },
        { moduleId: 'INSPECTION', label: 'Inspections Pédagogiques', roleActors: 'Inspecteur ICEP', relation: 'Visites et notations' },
        { moduleId: 'ACTES_REGALIENS', label: 'Actes Régaliens', roleActors: 'DREN / SG', relation: 'Arrêtés d\'affectation' }
      ]
    },
    AFFECTATION_ELEVES: {
      titreLigne: 'Chaîne de Scolarité, Inscriptions & Appel Journalier',
      descriptionLogique: 'L\'inscription des élèves alimente l\'appel journalier, consolide les taux de rétention pour la DREN et transmet les dossiers aux Examens.',
      acteursImpliques: ['Directeur École (N18)', 'Maître Titulaire (N18)', 'Conseiller ICEP (N13)', 'DREN (N9)'],
      precedents: [
        { moduleId: 'STAFF_ETABLISSEMENT', label: 'Personnel & Enseignants', roleActors: 'Direction', relation: 'Attribution des maîtres' }
      ],
      suivants: [
        { moduleId: 'EXAMENS', label: 'Examens (CEP/BEPC)', roleActors: 'DECO / DDEN', relation: 'Inscriptions aux examens' },
        { moduleId: 'MDM', label: 'Registre National MDM', roleActors: 'DSI / DGE', relation: 'Garantie d\'unicité INE' },
        { moduleId: 'RAPPORTS', label: 'Rapports & Statistiques', roleActors: 'DS/PI / DREN', relation: 'Tableaux de scolarisation' }
      ]
    },
    INSPECTION: {
      titreLigne: 'Chaîne de la Qualité Pédagogique & Encadrement de Proximité',
      descriptionLogique: 'Les visites de classe produisent les fiches ICEP, déclenchent les sessions CAPED et remontent à l\'Inspection Pédagogique Régionale (IPR).',
      acteursImpliques: ['Inspecteur ICEP (N13)', 'Conseiller Pédagogique (N17)', 'Coordonnateur IPR (N10)', 'DGPQ (N4)'],
      precedents: [
        { moduleId: 'STAFF_ETABLISSEMENT', label: 'Personnel Établissement', roleActors: 'Directeur', relation: 'Fiche de poste de l\'agent' },
        { moduleId: 'AFFECTATION_ELEVES', label: 'Classes & Effectifs', roleActors: 'Enseignant', relation: 'Effectifs visités' }
      ],
      suivants: [
        { moduleId: 'FORMATION_CONTINUE', label: 'Formation Continue DFPC', roleActors: 'DFPC / ICEP', relation: 'Sessions CAPED & Perfectionnement' },
        { moduleId: 'ACTES_REGALIENS', label: 'Titularisation & Visas', roleActors: 'DREN / Ministre', relation: 'Arrêté d\'avancement' },
        { moduleId: 'ASSURANCE_QUALITE', label: 'Assurance Qualité', roleActors: 'DAQNP / IGE', relation: 'Audits et homologations' },
        { moduleId: 'RAPPORTS', label: 'Rapports d\'Inspection', roleActors: 'DGPQ / SG', relation: 'Baromètre pédagogique' }
      ]
    },
    FORMATION_CONTINUE: {
      titreLigne: 'Perfectionnement Professionnel, Jalons DFPC & Certifications Numériques',
      descriptionLogique: 'Suivi des 40h de formation annuelle obligatoire, inscription aux sessions régionales/ENI et délivrance des attestations officielles scellées par QR code cryptographique.',
      acteursImpliques: ['Enseignants & Directeurs (N18)', 'Inspecteurs ICEP (N13)', 'DFPC / DGE (N4)', 'DRH / Ministre (N0)'],
      precedents: [
        { moduleId: 'STAFF_ETABLISSEMENT', label: 'Dossier Enseignant', roleActors: 'DRH / Direction', relation: 'Matricule & échelon' },
        { moduleId: 'INSPECTION', label: 'Besoins Didactiques', roleActors: 'Inspecteur ICEP', relation: 'Recommandations de visite' }
      ],
      suivants: [
        { moduleId: 'DIGITAL_CREDENTIALS', label: 'Titres & Sceaux QR', roleActors: 'DSI / DFPC', relation: 'Attestations certifiées' },
        { moduleId: 'ACTES_REGALIENS', label: 'Avancements & Titularisation', roleActors: 'SG / DREN', relation: 'Arrêté d\'avancement de grade' },
        { moduleId: 'AUDIT', label: 'Piste d\'Audit WORM', roleActors: 'Contrôleur', relation: 'Certification SHA-256' }
      ]
    },
    ASSURANCE_QUALITE: {
      titreLigne: 'Chaîne d\'Assurance Qualité, Normes & Homologation des Établissements',
      descriptionLogique: 'Les grilles d\'audit d\'inspection évaluent la conformité aux standards Loi 98-12 et ODD 4, ordonnent les plans de redressement et alimentent la modélisation prédictive IA.',
      acteursImpliques: ['Inspecteur Général (N3)', 'Directeur DAQNP (N5)', 'Inspecteurs ICEP/IESG (N13-N14)', 'Chefs d\'Établissement (N18)'],
      precedents: [
        { moduleId: 'ETABLISSEMENTS', label: 'Fiches Établissements', roleActors: 'Directeur', relation: 'Données de base et COGES' },
        { moduleId: 'INSPECTION', label: 'Inspections Pédagogiques', roleActors: 'Inspecteurs', relation: 'Visites de terrain' }
      ],
      suivants: [
        { moduleId: 'ACTES_REGALIENS', label: 'Actes d\'Homologation', roleActors: 'Ministre / SG', relation: 'Certificats de conformité' },
        { moduleId: 'INFRASTRUCTURES', label: 'Infrastructures & DIES', roleActors: 'DIES', relation: 'Résorption paillotes & chantiers' }
      ]
    },
    DASHBOARD: {
      titreLigne: 'Pilotage Stratégique, Télémesure & Vigilance Nationale',
      descriptionLogique: 'Consolidation républicaine en temps réel des données des 8 DREN, 36 DDEN, 150+ ICEP et 22 000+ établissements scolaires.',
      acteursImpliques: ['Ministre (N0)', 'Secrétaire Général (N2)', 'Gouverneurs (N20)', 'DREN (N9)'],
      precedents: [
        { moduleId: 'WORKSPACE', label: 'Workspace Décisionnel', roleActors: 'Tout Acteur', relation: 'Remontées consolidées' }
      ],
      suivants: [
        { moduleId: 'RAPPORTS', label: 'Générateur PDF Ministériel', roleActors: 'Cabinet / SG', relation: 'Documents officiels' },
        { moduleId: 'WORKFLOWS', label: 'Circuits de Décision', roleActors: 'Directions', relation: 'Actions correctives' },
        { moduleId: 'CRISES_URGENCE', label: 'Cellule de Vigilance', roleActors: 'Cellule Crise', relation: 'Alertes sécuritaires' }
      ]
    },
    WORKSPACE: {
      titreLigne: 'Espace Décisionnel de l\'Acteur, Hiérarchie & 32M+ Données',
      descriptionLogique: 'Bannette des décisions, exécution des directives supérieures et arbitrage des remontées de vos subordonnés déconcentrés.',
      acteursImpliques: ['Tout Acteur Connecté (Niveaux N0 à N23)', 'Supérieurs Hiérarchiques', 'Subordonnés'],
      precedents: [],
      suivants: [
        { moduleId: 'DASHBOARD', label: 'Tableau de Bord', roleActors: 'National', relation: 'Agrégation des ratios' },
        { moduleId: 'WORKFLOWS', label: 'Workflows & Visas', roleActors: 'Circuits', relation: 'Signature des dossiers' }
      ]
    },
    MDM: {
      titreLigne: 'Master Data Management & Règle Absolue « Zéro Doublon »',
      descriptionLogique: 'Registre d\'unicité des 28 Entités Maîtres (Élèves, Enseignants, Écoles, Actes). Détection et arbitrage des collisions.',
      acteursImpliques: ['Data Officer (N8)', 'DSI / DGE (N4)', 'Directeurs Écoles (N18)'],
      precedents: [
        { moduleId: 'AFFECTATION_ELEVES', label: 'Élèves & NPI', roleActors: 'Scolarité', relation: 'Contrôle d\'état civil' },
        { moduleId: 'STAFF_ETABLISSEMENT', label: 'Agents & Matricules', roleActors: 'Personnel', relation: 'Unicité fonction publique' }
      ],
      suivants: [
        { moduleId: 'AUDIT', label: 'Audit WORM SHA-256', roleActors: 'Inspection', relation: 'Traçabilité inaltérable' }
      ]
    },
    ACTES_REGALIENS: {
      titreLigne: 'Chancellerie Républicaine, Sceau d\'État & Signature Électronique',
      descriptionLogique: 'Émission des 39 actes régaliens (Arrêtés, Décisions, Agréments) sous sceau officiel et conformité à la Loi 2017-28.',
      acteursImpliques: ['Ministre (N0)', 'Secrétaire Général (N2)', 'DREN (N9)', 'Chancellerie'],
      precedents: [
        { moduleId: 'TEXTES_JURIDIQUES', label: 'Textes Juridiques', roleActors: 'SG / Cabinet', relation: 'Base légale supérieure' },
        { moduleId: 'WORKFLOWS', label: 'Workflows Validés', roleActors: 'Directions', relation: 'Dossiers instruits' }
      ],
      suivants: [
        { moduleId: 'DIGITAL_CREDENTIALS', label: 'Titres & Cartes QR', roleActors: 'DSI / DEXCO', relation: 'Sceau QR & Certification' },
        { moduleId: 'RAPPORTS', label: 'Bordereaux & Rapports', roleActors: 'Cabinet', relation: 'Diffusion officielle' }
      ]
    },
    DIGITAL_CREDENTIALS: {
      titreLigne: 'Émission de Titres Sécurisés, QR Codes & Lutte Anti-Fraude',
      descriptionLogique: 'Génération cryptographique des Cartes d\'Identité Scolaires Numériques (CISN) et Actes Régaliens Certifiés (ARCE) avec QR Code inviolable.',
      acteursImpliques: ['Directeurs d\'Établissement (N18)', 'DEXCO (N4)', 'Secrétaire Général (N2)', 'Ministre (N0)'],
      precedents: [
        { moduleId: 'AFFECTATION_ELEVES', label: 'Registres Élèves & NIM', roleActors: 'Scolarité', relation: 'Données d\'identité certifiées' },
        { moduleId: 'ACTES_REGALIENS', label: 'Actes & Décisions', roleActors: 'Chancellerie', relation: 'Parapheur officiel' }
      ],
      suivants: [
        { moduleId: 'AUDIT', label: 'Journal Cryptographique', roleActors: 'DSI / Inspection', relation: 'Preuve d\'ancrage WORM' },
        { moduleId: 'ESPACE_PARENTS', label: 'Espace Parents & Élèves', roleActors: 'Communauté', relation: 'Consultation & badge mobile' }
      ]
    },
    ADMIN_PLATEFORME: {
      titreLigne: 'Gouvernance Républicaine, Acteurs & Organigramme Souverain',
      descriptionLogique: 'Supervision régalienne : Présidence de la République -> Primature -> Ministre -> SG -> Déconcentrés. Création des acteurs, rattachement dans l\'organigramme, gestion des habilitations et chaînes d\'approbation.',
      acteursImpliques: ['Président CNSP (État)', 'Premier Ministre (Primature)', 'Ministre MEN (N0)', 'Secrétaire Général (N2)', 'Super Admin DSI (N22)'],
      precedents: [
        { moduleId: 'ORGANIGRAMMES', label: 'Organigrammes', roleActors: 'Présidence / SG', relation: 'Structure de l\'État' },
        { moduleId: 'TEXTES_JURIDIQUES', label: 'Textes Juridiques', roleActors: 'DL / Cabinet', relation: 'Décrets & Arrêtés' }
      ],
      suivants: [
        { moduleId: 'MDM', label: 'Référentiel MDM', roleActors: 'DSI / DRH', relation: 'Unicité des 28 tables' },
        { moduleId: 'WORKFLOWS', label: 'Chaînes de Validation', roleActors: 'Circuits', relation: 'Exécution des visas' },
        { moduleId: 'AUDIT', label: 'Piste d\'Audit WORM', roleActors: 'Contrôleur', relation: 'Certification SHA-256' }
      ]
    },
    SIG_COMMUNES_VILLAGES: {
      titreLigne: 'Chaîne Géographique Républicaine · 256 Communes & Villages Scolaires',
      descriptionLogique: 'Le découpage des 256 communes et villages scolaires relie chaque école aux DREN et ICEP, pilote les dotations en cantines/eau/énergie et garantit la mise à jour GPS.',
      acteursImpliques: ['Directeurs DREN (N9)', 'Inspecteurs ICEP (N13)', 'DIES / DEP (N6)', 'Maires & COGES (N18)'],
      precedents: [
        { moduleId: 'INFRASTRUCTURES', label: 'Infrastructures DIES', roleActors: 'DIES', relation: 'Bâtiments et forages' },
        { moduleId: 'TABLEAU_DE_BORD_NATIONAL', label: 'Tableau de Bord National', roleActors: 'Cabinet', relation: 'Maillage territorial' }
      ],
      suivants: [
        { moduleId: 'STAFF_ETABLISSEMENT', label: 'Affectations RH', roleActors: 'DRH / DREN', relation: 'Postes par commune' },
        { moduleId: 'CANTINES_NUTRITION', label: 'Cantines PAM / Vivres', roleActors: 'DRFM / PAM', relation: 'Dotation des villages' },
        { moduleId: 'TRANSITION_NUMERIQUE', label: 'Transition Numérique', roleActors: 'DSI', relation: 'Kits solaires et Kolibri' }
      ]
    },
    CARTE_PROFESSIONNELLE_BIOMETRIQUE: {
      titreLigne: 'Chaîne de Sécurisation de l\'Identité Biométrique & Contrôle des Effectifs',
      descriptionLogique: 'Enrôlement biométrique 10 doigts et reconnaissance faciale des personnels, scellement QR Code 2D-Doc SHA-256 et éradication des postes fantômes.',
      acteursImpliques: ['DRH MEN (N6)', 'Inspection Générale des Services (N3)', 'DREN (N9)', 'Direction de la Solde / Finances (N0)'],
      precedents: [
        { moduleId: 'STAFF_ETABLISSEMENT', label: 'Déclaration du Personnel', roleActors: 'Directeur', relation: 'Matricule Fonction Publique' },
        { moduleId: 'MDM', label: 'Référentiel MDM', roleActors: 'DSI', relation: 'Garantie d\'unicité NID' }
      ],
      suivants: [
        { moduleId: 'AUDIT', label: 'Audit Anti-Fraude & Solde', roleActors: 'IGS / DRH', relation: 'Assainissement des effectifs' },
        { moduleId: 'ACTES_REGALIENS', label: 'Actes Régaliens & Arrêtés', roleActors: 'SG / Ministre', relation: 'Titularisation et carrières' },
        { moduleId: 'PROSPECTIVE_STRATEGIQUE', label: 'Prospective RH', roleActors: 'DEP / DRH', relation: 'Besoins de renouvellement' }
      ]
    },
    GOUVERNANCE_TERRITORIALE_VILLAGES: {
      titreLigne: 'Chaîne Territoriale Intégrale : Cabinet MEN → DREN → DDEP → ICEP → Communes → Villages',
      descriptionLogique: 'Relie chaque école de village, hameau ou campement nomade à la hiérarchie MEN et déclenche les réponses ESU ou interministérielles.',
      acteursImpliques: ['Directeur École Village (N18)', 'Conseiller Secteur (N17)', 'Inspecteur ICEP (N13)', 'DDEP / DREN (N9-12)'],
      precedents: [
        { moduleId: 'SIG_COMMUNES_VILLAGES', label: 'SIG 256 Communes', roleActors: 'DEP / DREN', relation: 'Découpage géographique' }
      ],
      suivants: [
        { moduleId: 'CRISES_URGENCE', label: 'Crises Multi-Aléas ESU', roleActors: 'Cellule ESU', relation: 'Signalement chocs locaux' },
        { moduleId: 'SCOLARISATION_REFUGIES_PDI', label: 'Réfugiés & PDI', roleActors: 'Écoles Hôtes', relation: 'Accueil sur site' },
        { moduleId: 'REFERENCEMENT_INTERMINISTERIEL', label: 'Passerelles État', roleActors: 'DDEP / Maires', relation: 'Appui hors MEN' }
      ]
    },
    SCOLARISATION_REFUGIES_PDI: {
      titreLigne: 'Chaîne de Continuité Éducative Réfugiés & PDI (Préscolaire → Terminale & AENF)',
      descriptionLogique: 'Assure l\'enrôlement sans pièce via NIM provisoire, le test de positionnement, les centres ETAPE et les dérogations aux examens nationaux.',
      acteursImpliques: ['Directeur / Centre ETAPE (N18)', 'Inspecteurs ICEP/IESG/IAENF (N13-15)', 'DREN (N9)', 'DEXCO (N5)'],
      precedents: [
        { moduleId: 'CRISES_URGENCE', label: 'Déclaration Crises ESU', roleActors: 'Cellule Veille', relation: 'Déplacements recensés' },
        { moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES', label: 'Villages & Sites PDI', roleActors: 'Secteur Pédagogique', relation: 'Capacités d\'accueil' }
      ],
      suivants: [
        { moduleId: 'EXAMENS', label: 'Examens Nationaux', roleActors: 'DEXCO', relation: 'Candidats dérogatoires' },
        { moduleId: 'REFERENCEMENT_INTERMINISTERIEL', label: 'Passerelles 7 Ministères', roleActors: 'Partenaires État', relation: 'État civil, Social, Santé, MEFTP, MESRIT' }
      ]
    },
    REFERENCEMENT_INTERMINISTERIEL: {
      titreLigne: 'Chaîne de Référencement Interministériel Strictement Scopé aux Prérogatives',
      descriptionLogique: 'Transfère avec bordereau officiel et accusé de réception les dossiers dépassant le mandat MEN vers Action Sociale, Santé MSP, MESRIT, MEFTP, Intérieur, Dév. Comm. et Jeunesse.',
      acteursImpliques: ['Établissement / ICEP Émetteur', 'DDEP / DREN (N9-12)', 'Secrétariat Général MEN (N2)', 'Points Focaux 7 Ministères'],
      precedents: [
        { moduleId: 'URGENCES_HUMANITAIRES', label: 'Urgences Humanitaires', roleActors: 'Terrain ESU', relation: 'Transferts élèves vulnérables' },
        { moduleId: 'SCOLARISATION_REFUGIES_PDI', label: 'Élèves Réfugiés & PDI', roleActors: 'MEN / ETAPE', relation: 'Besoins état civil, santé, orientation' }
      ],
      suivants: [
        { moduleId: 'INTEROPERABILITE_ETAT', label: 'Passerelles API État', roleActors: 'DSI / État', relation: 'Échanges mTLS certifiés' },
        { moduleId: 'AUDIT', label: 'Registre WORM', roleActors: 'IGS / Audit', relation: 'Traçabilité bordereaux' }
      ]
    },
    URGENCES_HUMANITAIRES: {
      titreLigne: 'Chaîne Temps Réel Urgences Humanitaires : Écoles Sinistrées → Infra / Profs / Kits → Social & Santé',
      descriptionLogique: 'Assure la remontée en direct des écoles en zone de conflit ou sinistrées, le constat matériel, le redéploiement des enseignants et la redirection des élèves vulnérables vers l\'Action Sociale et la Santé.',
      acteursImpliques: ['Directeur École Sinistrée (N18)', 'ICEP / DDEP (N12-13)', 'Cellule ESU / DREN (N9)', 'MASPFPE / MSP (Partenaires)'],
      precedents: [
        { moduleId: 'CRISES_URGENCE', label: 'Crises Multi-Aléas ESU', roleActors: 'Cellule Veille', relation: 'Alertes zones critiques' },
        { moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES', label: 'Écoles de Villages', roleActors: 'Communes / Villages', relation: 'Unité scolaire terrain' }
      ],
      suivants: [
        { moduleId: 'SCOLARISATION_REFUGIES_PDI', label: 'Réfugiés & PDI', roleActors: 'Centres ETAPE', relation: 'Accueil élèves déplacés' },
        { moduleId: 'REFERENCEMENT_INTERMINISTERIEL', label: 'Action Sociale & Santé', roleActors: 'MASPFPE / MSP', relation: 'Fiches transfert structurées' }
      ]
    },
    VEILLE_INTELLIGENCE_SCOLAIRE: {
      titreLigne: 'Chaîne de Veille Sécuritaire, Suivi PDI & Protection des Établissements Vulnérables',
      descriptionLogique: 'Centralise les alertes des zones de conflits, les effectifs déplacés internes (PDI), les incidents DPPS et la cartographie des écoles vulnérables en lien direct avec le Tableau de Bord Exécutif.',
      acteursImpliques: ['Directeurs & Comités CGDES (N18)', 'ICEP / DDEP / DREN (N9-13)', 'DPPS / Cellule ESU (N4-7)', 'Cabinet & FDS (N0-2)'],
      precedents: [
        { moduleId: 'CRISES_URGENCE', label: 'Crises Multi-Aléas ESU', roleActors: 'Cellule Veille', relation: 'Signalement chocs sécuritaires' },
        { moduleId: 'POLICE_PROTECTION_SCOLAIRE', label: 'Police & Protection (DPPS)', roleActors: 'DPPS / FDS', relation: 'Escortes & enquêtes terrain' }
      ],
      suivants: [
        { moduleId: 'DASHBOARD', label: 'KPIs Résilience Communale', roleActors: 'Cabinet / DEP', relation: 'Consolidation par commune' },
        { moduleId: 'GESTION_RESILIENCE_SCOLAIRE', label: 'Gestion Résilience Scolaire', roleActors: 'Cellule ESU / Écoles', relation: 'Suivi PDI & transferts' },
        { moduleId: 'PLAN_CONTINUITE', label: 'Plan de Continuité', roleActors: 'DREN / DSI', relation: 'Bascule ETA / Radio / Kolibri' }
      ]
    },
    GESTION_RESILIENCE_SCOLAIRE: {
      titreLigne: 'Chaîne Résilience Scolaire : Centralisation PDI/Réfugiés → Suivi Pédagogique → Transferts Action Sociale & Santé',
      descriptionLogique: 'Fédère le suivi pédagogique adapté aux contextes de crise, l\'orientation vers l\'Action Sociale (MASPFPE) et la Santé (MSP), et la mesure de continuité pédagogique par commune.',
      acteursImpliques: ['Chefs d\'Établissement & Centres ETAPE (N18)', 'Conseillers Pédagogiques & ICEP (N13)', 'MASPFPE & MSP (Partenaires)', 'Cellule ESU & DEP (N4-7)'],
      precedents: [
        { moduleId: 'VEILLE_INTELLIGENCE_SCOLAIRE', label: 'Veille & Intelligence Scolaire', roleActors: 'DPPS / Veille', relation: 'Alertes conflits & sites vulnérables' },
        { moduleId: 'SCOLARISATION_REFUGIES_PDI', label: 'Scolarisation Réfugiés & PDI', roleActors: 'Écoles Hôtes', relation: 'Enrôlement NIM Provisoire' }
      ],
      suivants: [
        { moduleId: 'REFERENCEMENT_INTERMINISTERIEL', label: 'Guichet Action Sociale & Santé', roleActors: 'MASPFPE / MSP', relation: 'Prise en charge sociale & sanitaire' },
        { moduleId: 'DASHBOARD', label: 'Tableau de Bord & Corrélations D3', roleActors: 'Cabinet / DEP', relation: 'Indicateurs de continuité communale' }
      ]
    },
    CAMOS_PRIMATURE: {
      titreLigne: 'Chaîne Primature CAMOS : PSEF/PTSEF & FCSE (6 Ministères · 8 PTF · ANFICT · Villages/CGDES)',
      descriptionLogique: 'Assure la coordination stratégique Primature/Cabinet, la gestion mutualisée du FCSE (BCEAO/Trésor), la péréquation ANFICT (63m² PMR) et les visas SIGMAP/ARCOP jusqu\'aux villages.',
      acteursImpliques: ['Cabinet Premier Ministre / CAMOS (N0)', 'Ministre Éducation & 5 Ministères (N0)', '8 Bailleurs PTF / UNICEF', '8 DREN/URSE, ANFICT & CGDES'],
      precedents: [
        { moduleId: 'DASHBOARD', label: 'Tableau de Bord Exécutif', roleActors: 'Cabinet / DEP', relation: 'Indicateurs sectoriels agrégés' },
        { moduleId: 'DAF', label: 'Finances LOLF & BCEAO', roleActors: 'DAF / MFIN', relation: 'Délégations & rapprochements RSF' }
      ],
      suivants: [
        { moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES', label: 'Communes & Villages', roleActors: 'ANFICT / CGDES', relation: 'Déploiement dernier kilomètre' },
        { moduleId: 'RAPPORTS', label: 'Rapports Nationaux Automatisés', roleActors: 'Comité National', relation: 'Revues conjointes PTF/État' }
      ]
    }
  };

  const currentChain = MODULE_WORKFLOW_CHAINS[currentModuleId] || {
    titreLigne: 'Interconnexion Métier & Flux Administratif',
    descriptionLogique: 'Module intégré à la chaîne de commandement et de production du SIGEA-MEN Niger.',
    acteursImpliques: [currentUser.roleLibelle, 'Hiérarchie Tutelle', 'Équipes Déconcentrées'],
    precedents: [{ moduleId: 'WORKSPACE', label: 'Workspace', roleActors: 'Acteur', relation: 'Navigation' }],
    suivants: [{ moduleId: 'DASHBOARD', label: 'Tableau de Bord', roleActors: 'Pilotage', relation: 'Consolidation' }]
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 space-y-1.5 mb-1.5 transition-colors w-full max-w-full min-w-0 overflow-hidden">
      {/* Ligne 1 : Contexte de l'Acteur connecté & Prérogatives */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div 
            className="w-6 h-6 rounded-lg text-white flex items-center justify-center font-black text-[10.5px] shrink-0"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            N{currentUser.niveau}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                {currentUser.prenom} {currentUser.nom}
              </span>
              <span 
                className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded text-white leading-none"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                {currentUser.role}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-300 font-medium truncate">
                · {currentUser.structureNom} ({currentUser.region})
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">·</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 text-xs">{currentChain.titreLigne}</span>
              {formattedSubLabel && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-[#064E3B] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 px-1.5 py-0.5 rounded font-bold text-[11px] leading-none">
                    {formattedSubLabel}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Boutons d'Action Rapide : Chaîne Métier, Matrice Acteurs, Délégations */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setShowChainFlow((prev) => !prev)}
            className="px-2 py-1 bg-[#F8FAFC] dark:bg-slate-700 hover:bg-[#ECFDF5] dark:hover:bg-slate-600 text-[#064E3B] dark:text-slate-100 border border-[#E2E8F0] dark:border-slate-600 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Afficher ou masquer la frise d'enchaînement inter-modules"
          >
            <span>Chaîne Métier ({currentChain.precedents.length + currentChain.suivants.length})</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showChainFlow ? 'rotate-180' : ''}`} />
          </button>

          {onOpenInterconnectionModal && (
            <button
              type="button"
              onClick={onOpenInterconnectionModal}
              className="px-2.5 py-1 bg-[#064E3B] hover:bg-[#065F46] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Network className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              Matrice Inter-Acteurs
            </button>
          )}

          {onOpenDelegationModal && (
            <button
              type="button"
              onClick={onOpenDelegationModal}
              className="px-2.5 py-1 bg-[#15803D] hover:bg-[#166534] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Key className="w-3.5 h-3.5 shrink-0" />
              Délégations d&apos;Équipe
            </button>
          )}
        </div>
      </div>

      {/* Ligne 2 : Frise de circulation des données & Liens vers modules connexes (dépliable) */}
      {showChainFlow && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs min-w-0 pt-1.5 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">
              Enchaînement Métier :
            </span>

            {/* Modules précédents */}
            {currentChain.precedents.map((prec) => (
              <div key={prec.moduleId} className="flex items-center gap-1.5 max-w-full">
                <button
                  type="button"
                  onClick={() => onNavigateToModule?.(prec.moduleId)}
                  className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 rounded-lg text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer max-w-full"
                  title={`${prec.relation} (${prec.roleActors})`}
                >
                  <span className="truncate">{prec.label}</span>
                  <span className="text-[9px] text-slate-500 dark:text-slate-300 font-mono shrink-0">({prec.roleActors})</span>
                </button>
                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              </div>
            ))}

            {/* Module courant actif */}
            <div className="px-2 py-0.5 bg-[#ECFDF5] dark:bg-emerald-950/70 border border-[#16A34A]/40 dark:border-emerald-700 text-[#064E3B] dark:text-emerald-200 font-bold rounded-lg text-[11px] shrink-0">
              Module Actif
            </div>

            {/* Modules suivants */}
            {currentChain.suivants.map((suiv) => (
              <div key={suiv.moduleId} className="flex items-center gap-1.5 max-w-full">
                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => onNavigateToModule?.(suiv.moduleId)}
                  className="px-2 py-1 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer max-w-full"
                  title={`${suiv.relation} (${suiv.roleActors})`}
                >
                  <span className="truncate">{suiv.label}</span>
                  <span className="text-[9px] text-emerald-700 dark:text-emerald-300 font-mono shrink-0">({suiv.roleActors})</span>
                </button>
              </div>
            ))}
          </div>

          {/* Acteurs habilités */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold">Acteurs clés :</span>
            <span className="text-slate-800 dark:text-slate-200 truncate max-w-[260px]">{currentChain.acteursImpliques.slice(0, 3).join(', ')}</span>
          </div>
        </div>
      )}
    </div>
  );
};
