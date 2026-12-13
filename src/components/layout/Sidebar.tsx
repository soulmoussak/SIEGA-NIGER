import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  CreditCard,
  Briefcase,
  GitBranch,
  Scale,
  Users,
  GraduationCap,
  Database,
  FileCheck2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Building2,
  History,
  HardDriveDownload,
  ScrollText,
  UserCog,
  Award,
  DollarSign,
  Building,
  FolderGit2,
  HeartHandshake,
  Network,
  Files,
  Terminal,
  CheckSquare,
  Mail,
  Truck,
  Compass,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Layers,
  Edit3,
  Sliders,
  UserCheck,
  Utensils,
  BookOpen,
  TrendingUp,
  MapPin,
  QrCode,
  HeartPulse,
  Archive,
  Boxes,
  Radio,
  Wifi,
  Bell,
  Vote,
  Brain,
  Globe2,
  Laptop,
  CalendarDays,
  Bus,
  Home,
  UserPlus,
  Handshake,
  Calculator,
  ShieldAlert,
  Trees,
  Leaf,
  Lock,
  PanelLeftClose,
  PanelLeft,
  Star,
  Crown,
  Wrench,
  Heart,
  Waves,
  Server,
  Settings,
  Search,
  X,
  Filter,
  CornerDownRight,
  Activity,
  Landmark,
  Eye
} from 'lucide-react';
import { SIGEAUser, SupportedLanguage, HierarchyLevel } from '../../types/sigea';
import { TRANSLATIONS } from '../../data/translations';
import { useSahelianTheme } from '../../context/ThemeContext';
import { buildModuleHierarchy } from '../../data/moduleHierarchyRegistry';
import {
  CamosPoleId,
  CamosRoleProfile,
  getPoleForModule,
  isModuleAllowedForProfile,
  TOTAL_SIGEA_MODULES_COUNT
} from '../../data/camosProfiles';

export type ActiveModuleId =
  | 'WORKSPACE'
  | 'DASHBOARD'
  | 'TABLEAU_DE_BORD_NATIONAL'
  | 'STRATEGIC_DECISION_SUPPORT'
  | 'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT'
  | 'NOTIFICATION_CENTRALE'
  | 'AGENDA_EVENEMENTIEL'
  | 'MESSAGERIE'
  | 'TOOLBOX'
  | 'WORKFLOWS'
  | 'TEXTES_JURIDIQUES'
  | 'ETABLISSEMENTS'
  | 'NOTATION_SUIVI_SCOLAIRE'
  | 'STAFF_ETABLISSEMENT'
  | 'CARTE_PROFESSIONNELLE_BIOMETRIQUE'
  | 'RH'
  | 'VIVIER_TALENTS'
  | 'GESTION_REMPLACEMENTS'
  | 'FORMATION_CONTINUE'
  | 'VAE'
  | 'CARRIERE_PROMOTION'
  | 'RECRUTEMENT_ENSEIGNANTS'
  | 'AFFECTATION_ELEVES'
  | 'EVALUATION_PSYCHOPEDAGOGIQUE'
  | 'E_LEARNING_ELEVES'
  | 'ASSIDUITE_DECROCHAGE'
  | 'BANQUE_EPREUVES'
  | 'EXAMENS'
  | 'AUTHENTIFICATION_DIPLOMES'
  | 'INSPECTION'
  | 'ASSURANCE_QUALITE'
  | 'MDM'
  | 'ACTES_REGALIENS'
  | 'E_SERVICES_SCOLAIRES'
  | 'DIGITAL_CREDENTIALS'
  | 'DOCUMENTS_CATALOGUE'
  | 'GESTION_ARCHIVES'
  | 'ORGANIGRAMMES'
  | 'SIG_COMMUNES_VILLAGES'
  | 'LOGISTIQUE'
  | 'FINANCES_MATERIEL'
  | 'INVENTAIRE_MATERIEL'
  | 'PARC_INFORMATIQUE'
  | 'INTENDANCE_LOGEMENT'
  | 'TRANSITION_NUMERIQUE'
  | 'CANTINES_NUTRITION'
  | 'INFRASTRUCTURES'
  | 'ENSEIGNEMENT_PRIVE'
  | 'PORTAIL_PTF'
  | 'PROJETS_PARTENAIRES'
  | 'ORGANES_COMMUNAUTE'
  | 'DEMOCRATIE_SCOLAIRE'
  | 'E_PARTICIPATION_CITOYENNE'
  | 'TRANSPORT_SCOLAIRE'
  | 'ESPACE_PARENTS'
  | 'SANTE_SCOLAIRE'
  | 'CRISES_URGENCE'
  | 'PLAN_CONTINUITE'
  | 'RAPPORTS'
  | 'PROSPECTIVE_STRATEGIQUE'
  | 'DATA_ANALYTICS'
  | 'GOUVERNANCE'
  | 'AUDIT'
  | 'OFFLINE_SYNC'
  | 'INTEROPERABILITE'
  | 'LIVRABLES'
  | 'DIRECTIONS_SECTORIELLES'
  | 'DEP'
  | 'DRH'
  | 'DAF'
  | 'CONTROLE_CONFORMITE'
  | 'PILOTAGE_TRANSVERSAL_SG'
  | 'POLICE_PROTECTION_SCOLAIRE'
  | 'CONTROLE_RISQUES_ETHIQUE'
  | 'MOBILITE_MUTATIONS'
  | 'ENVIRONNEMENT_CLIMAT'
  | 'PILOTAGE_TERRITORIAL_DREN'
  | 'DIRECTION_PPP'
  | 'TRANSPARENCE_PUBLIQUE'
  | 'INTEROPERABILITE_ETAT'
  | 'URGENCES_HYDRO_CLIMAT'
  | 'GOUVERNANCE_TERRITORIALE_VILLAGES'
  | 'SCOLARISATION_REFUGIES_PDI'
  | 'REFERENCEMENT_INTERMINISTERIEL'
  | 'URGENCES_HUMANITAIRES'
  | 'VEILLE_INTELLIGENCE_SCOLAIRE'
  | 'GESTION_RESILIENCE_SCOLAIRE'
  | 'CAMOS_PRIMATURE'
  | 'ADMIN_PLATEFORME';

import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';

interface SidebarProps {
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  onSelectModule: (module: ActiveModuleId, subModuleId?: string) => void;
  currentUser: SIGEAUser;
  currentLanguage: SupportedLanguage;
  pendingWorkflowsCount: number;
  onOpenToolbox?: (tab?: ContextualToolboxTab) => void;
  onOpenUserSettings?: () => void;
  activeProfile?: CamosRoleProfile | null;
  supervisorAllModules?: boolean;
  onToggleSupervisorAllModules?: () => void;
  onOpenRoleSwitcher?: () => void;
}

export interface SubMenuItem {
  id: string;
  label: string;
  badge?: string | number;
}

export interface NavItem {
  id: ActiveModuleId;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  allowedRoles?: string[];
  /** Niveaux hiérarchiques autorisés selon la gouvernance républicaine du Niger (0 à 23) */
  allowedNiveaux?: HierarchyLevel[];
  /** Niveau hiérarchique maximum admissible (ex: maxNiveau: 10 autorise de 0 à 10) */
  maxNiveau?: number;
  /** Niveau hiérarchique minimum requis */
  minNiveau?: number;
  /** Marque un module sensible régalien ou stratégique */
  isSensitive?: boolean;
  subLabel?: string;
  subMenus: SubMenuItem[];
}

export interface NavSection {
  poleId?: CamosPoleId;
  shortLabel?: string;
  sectionTitle: string;
  items: NavItem[];
}

/**
 * Système de contrôle d'accès basé sur les rôles et le niveau hiérarchique (RBAC - République du Niger CCT V5.0).
 * - Niveau 0 : Ministre, Présidence, Primature (Souveraineté d'État)
 * - Niveaux 1 à 8 : Administration centrale (SG, IGS, DGs, DAF, DRH, DEP, DSI...)
 * - Niveaux 9 à 15 : Administration déconcentrée (DREN, IPR, DDEN, ICEP...)
 * - Niveaux 16 à 18 : Établissements scolaires (Proviseurs, Principaux, Directeurs, Enseignants)
 * - Niveaux 19 à 21 : Communautés, CGDES, APE, Intendance
 * - Niveaux 22 & 23 : Gouvernance SIGEA & Super-Administrateurs DSI (Accès Universel)
 */
export const checkModuleAccess = (
  item: NavItem,
  user: SIGEAUser,
  activeProfile?: CamosRoleProfile | null,
  supervisorAllModules: boolean = false
): boolean => {
  if (supervisorAllModules) return true;
  if (activeProfile) {
    return isModuleAllowedForProfile(item.id, activeProfile, supervisorAllModules);
  }
  // 1. Super-Administrateurs DSI et Gouvernance SIGEA (Niveaux 22 et 23) ou Souveraineté de l'État : Accès total
  if (user.niveau === 22 || user.niveau === 23) return true;
  if (
    user.role === 'ROLE_PRESIDENCE' || 
    user.role === 'ROLE_PRIMATURE' || 
    user.role === 'ROLE_MINISTRE' || 
    user.role === 'ROLE_GOUVERNANCE_SIGEA'
  ) {
    return true;
  }

  // 2. Contrôle par rôles autorisés si explicitement spécifiés
  if (item.allowedRoles && item.allowedRoles.length > 0) {
    if (!item.allowedRoles.includes(user.role)) return false;
  }

  // 3. Contrôle par liste explicite de niveaux hiérarchiques autorisés
  if (item.allowedNiveaux && item.allowedNiveaux.length > 0) {
    if (!item.allowedNiveaux.includes(user.niveau)) {
      return false;
    }
  }

  // 4. Contrôle par niveau hiérarchique maximum admissible
  if (item.maxNiveau !== undefined) {
    if (user.niveau > item.maxNiveau) {
      return false;
    }
  }

  // 5. Contrôle par niveau hiérarchique minimum requis
  if (item.minNiveau !== undefined) {
    if (user.niveau < item.minNiveau) {
      return false;
    }
  }

  return true;
};

export const getNavSections = (
  t: (typeof TRANSLATIONS)['fr'],
  pendingWorkflowsCount: number = 3
): NavSection[] => [
    {
      poleId: 'POLE_1_PILOTAGE_PRIMATURE',
      shortLabel: 'Primature & IA',
      sectionTitle: '1. Pilotage Primature & IA',
      items: [
        {
          id: 'CAMOS_PRIMATURE',
          label: 'CAMOS Primature · Cockpit 3D eGov',
          icon: <Landmark className="w-4 h-4 text-amber-500 font-bold" />,
          subLabel: 'PSEF/FCSE, 6 Ministères, 8 PTF, ANFICT, CGDES & Villages',
          badge: '3D eGov',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 8, 9, 22, 23],
          subMenus: [
            { id: 'camos_cockpit_3d', label: 'Observatoire 3D & Cascade Cabinet → Villages', badge: '3D' },
            { id: 'camos_acteurs_defis', label: 'Performance, Défis & Solutions Acteurs', badge: 'Acteurs' },
            { id: 'camos_gouvernance_echanges', label: 'Gouvernance PSEF, Arbitrage N+1 & Protocoles', badge: 'Échanges' },
            { id: 'camos_interop_eportail', label: 'Interopérabilité SIGEA & e-Portail Saisie', badge: 'e-Portail' },
            { id: 'camos_dialogue_acteurs', label: 'Dialogue, Relances & Suggestions Acteurs', badge: 'Dialogue' },
            { id: 'camos_ministeres_psef', label: 'Coordination 6 Ministères, MFPTE & EPA', badge: '6 Min.' },
            { id: 'camos_fcse_bailleurs', label: 'Fonds Commun FCSE, 8 PTF, ILD & Audits', badge: '8 PTF' },
            { id: 'camos_anfict_cgdes', label: 'ANFICT Péréquation, Normes 63m² & Villages/CGDES', badge: 'ANFICT' },
            { id: 'camos_marches_approbations', label: 'Marchés SIGMAP/ARCOP & Approbations eGov', badge: 'Visas' },
            { id: 'camos_kpi_360', label: 'Matrice KPIs Tous Modules SIGEA (1 Clic)', badge: '360°' },
            { id: 'camos_meal_apprentissage', label: 'Suivi-Éval., Apprentissage & Leçons (MEAL)', badge: 'MEAL' }
          ]
        },
        {
          id: 'DASHBOARD',
          label: t.dashboard,
          icon: <LayoutDashboard className="w-4 h-4" />,
          subLabel: 'Vue d\'ensemble républicaine',
          subMenus: [
            { id: 'dash_kpi', label: 'Synthèse Républicaine des Ratios' },
            { id: 'dash_map', label: 'Carte de Présence Scolaire' },
            { id: 'dash_alerts', label: 'Vigilance & Alertes Nationales' },
            { id: 'dash_resilience', label: 'Résilience Scolaire par Commune', badge: 'ESU' },
            { id: 'dash_statistiques_d3', label: 'Corrélations & Projections D3', badge: 'D3.js' },
            { id: 'dash_indicateurs_etendus', label: 'Indicateurs Étendus (5 Niveaux)', badge: '5 Niv.' },
            { id: 'dash_operations_se', label: 'Anticipation Tâches & Suivi-Éval', badge: 'S&E' },
            { id: 'dash_calendrier_personnel', label: 'Calendrier Personnel (Tâches & Réunions)', badge: 'Agenda' }
          ]
        },
        {
          id: 'TABLEAU_DE_BORD_NATIONAL',
          label: 'Tableau de Bord National (Acteurs)',
          icon: <Globe2 className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Cabinet, DREN, Société civile & Diaspora',
          badge: 'National',
          isSensitive: true,
          maxNiveau: 10,
          subMenus: [
            { id: 'tdb_consolide', label: 'Vue Consolidée des Décisions' },
            { id: 'tdb_cabinet', label: 'Cabinet Ministériel & SG' },
            { id: 'tdb_dren', label: 'DREN & Inspections Déconcentrées' },
            { id: 'tdb_reporting_dren', label: 'Reporting Consolidé DREN & PDF', badge: 'PDF' },
            { id: 'tdb_societe', label: 'Activités Société Civile & ONG' },
            { id: 'tdb_diaspora', label: 'Projets Diaspora Nigérienne' },
            { id: 'tdb_qualite_intermodules', label: 'Qualité de Service & Fiabilité Inter-Modules', badge: 'IQSE' },
            { id: 'tdb_suivi_indicateurs', label: 'Suivi-Évaluation & Indicateurs Étendus', badge: 'S&E' },
            { id: 'tdb_organigramme', label: 'Flux Organigramme & Décisions' }
          ]
        },
        {
          id: 'PILOTAGE_TRANSVERSAL_SG',
          label: 'Pilotage Transversal SG (DRH, DAF, DEP)',
          icon: <ShieldCheck className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Agrégation temps réel, alertes écarts & signature rapide',
          badge: 'SG',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 22, 23],
          subMenus: [
            { id: 'sg_kpis', label: 'KPIs Sectoriels Consolidés (DRH/DAF/DEP)' },
            { id: 'sg_alertes', label: 'Alertes Écarts Budgétaires & Retards' },
            { id: 'sg_decisions', label: 'Parapheur Décisions Urgentes SHA-256' }
          ]
        },
        {
          id: 'STRATEGIC_DECISION_SUPPORT',
          label: 'Aide à la Décision Stratégique (Cabinets)',
          icon: <Crown className="w-4 h-4 text-amber-500 font-bold" />,
          subLabel: 'Présidence & Cabinet : KPIs croisés & arbitrages',
          badge: 'Stratégie',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 22, 23],
          subMenus: [
            { id: 'strat_scorecard', label: 'Scorecard des KPI Multi-Sectoriels' },
            { id: 'strat_radar', label: 'Radar des 8 Régions & Équilibre' },
            { id: 'strat_arbitrages', label: 'Matrice des Arbitrages Décisionnels', badge: 'Alertes' },
            { id: 'strat_simulator', label: 'Simulateur d’Impact Stratégique (What-If)' }
          ]
        },
        {
          id: 'DATA_ANALYTICS',
          label: 'Analyses Transversales & IA',
          icon: <Sparkles className="w-4 h-4 text-amber-600" />,
          subLabel: 'Observatoire IQSE/IFD, simulateur & Policy Briefs',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 22, 23],
          subMenus: [
            { id: 'ana_observatoire', label: 'Observatoire Qualité, Fiabilité & Planification', badge: 'IQSE' },
            { id: 'ana_statistiques_d3', label: 'Corrélations D3 & Planification Stratégique', badge: 'D3.js' },
            { id: 'ana_briefs', label: 'Notes de Cadrage Stratégique' },
            { id: 'ana_gemini', label: 'Générateur de Synthèses IA' },
            { id: 'ana_comparatif', label: 'Analyse Multi-Sectorielle' }
          ]
        },
        {
          id: 'PROSPECTIVE_STRATEGIQUE',
          label: 'Prospective & Modélisation 10 Ans',
          icon: <TrendingUp className="w-4 h-4 text-emerald-600" />,
          subLabel: 'Projections ODD4, flux élèves & besoins RH',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 22, 23],
          subMenus: [
            { id: 'prosp_prediction_3ans', label: 'Prédiction Recrutement (3 Ans)', badge: 'Moteur IA' },
            { id: 'pros_effectifs', label: 'Projections Effectifs (2026-2035)' },
            { id: 'pros_rh', label: 'Besoins en Recrutement Enseignants' },
            { id: 'pros_salles', label: 'Déficit & Planification Salles' },
            { id: 'pros_budget', label: 'Modélisation Budgétaire LOLF' }
          ]
        },
        {
          id: 'VEILLE_INTELLIGENCE_SCOLAIRE',
          label: 'Veille & Intelligence Scolaire',
          icon: <Radio className="w-4 h-4 text-rose-600 font-bold" />,
          subLabel: 'Alertes conflits, PDI, incidents & carte vulnérabilité',
          badge: 'Veille',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 7, 8, 9, 10, 12, 13, 16, 22, 23],
          subMenus: [
            { id: 'veille_carte', label: 'Cartographie Établissements Vulnérables', badge: 'SIG D3' },
            { id: 'veille_conflits', label: 'Alertes Zones de Conflits' },
            { id: 'veille_pdi', label: 'Suivi Déplacés Internes (PDI)' },
            { id: 'veille_incidents', label: 'Rapports d\'Incidents Sécuritaires', badge: 'DPPS' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_2_PLANIFICATION_DEP',
      shortLabel: 'DEP & Qualité',
      sectionTitle: '2. Planification, DEP & Qualité',
      items: [
        {
          id: 'DEP',
          label: 'DEP · Direction des Études & Planification',
          icon: <TrendingUp className="w-4 h-4 text-blue-600 font-bold" />,
          subLabel: 'Statistiques annuelles, projets & indicateurs ODD 4',
          badge: 'DEP',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 22, 23],
          subMenus: [
            { id: 'dep_stats', label: 'Statistiques Annuelles & Scolarisation' },
            { id: 'dep_projets', label: 'Programmation des Projets Éducatifs' },
            { id: 'dep_indicateurs', label: 'Gestion des Indicateurs de Performance' },
            { id: 'dep_saisies', label: 'Formulaires de Saisie des 9 Directions' },
            { id: 'dep_tdb', label: 'Tableau de Bord National DEP' }
          ]
        },
        {
          id: 'DIRECTIONS_SECTORIELLES',
          label: 'Console des 9 Directions Sectorielles',
          icon: <Building2 className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'DEP, DAF, DGEPP, DRH, DFIC, DGAENF, DPS, Urgence, DESP',
          badge: '9 Dir.',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'dir_dep', label: 'DEP · Programmation & Carte Scolaire' },
            { id: 'dir_daf', label: 'DAF · Finances & Budget LOLF' },
            { id: 'dir_dgepp', label: 'DGEPP · Préscolaire & Primaire' },
            { id: 'dir_drh', label: 'DRH · Personnel & Prospective' },
            { id: 'dir_dfic', label: 'DFIC · Formation ENI & Recyclage' },
            { id: 'dir_dgaenf', label: 'DGAENF · Alphabétisation' },
            { id: 'dir_dps_cs', label: 'DPS/CS · Filles & Carte Scolaire' },
            { id: 'dir_urgence', label: 'Cellule Urgence · ESU' },
            { id: 'dir_desp', label: 'DESP · Secondaire CEG/Lycées' },
            { id: 'dir_circuit_validation', label: 'Circuit Global de Consolidation Métier', badge: 'WORM' },
            { id: 'dir_injection_rapport_360', label: 'Console Régénération Rapport 360', badge: 'Auto' }
          ]
        },
        {
          id: 'INSPECTION',
          label: 'Inspections & Pédagogie',
          icon: <UserCog className="w-4 h-4" />,
          subLabel: 'CAPED, visites & notations',
          subMenus: [
            { id: 'ins_rapports', label: 'Rapports d\'Inspection Pédagogique' },
            { id: 'ins_caped', label: 'Commission d\'Animation CAPED' },
            { id: 'ins_notations', label: 'Notations Chiffrées des Maîtres' }
          ]
        },
        {
          id: 'ASSURANCE_QUALITE',
          label: 'Assurance Qualité & Normes',
          icon: <ShieldCheck className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Standards nationaux, ODD 4 & grilles audit',
          badge: 5,
          subMenus: [
            { id: 'qual_dashboard', label: 'Cartographie & Synthèse de Conformité' },
            { id: 'qual_grilles', label: 'Grille d\'Audit d\'Inspection (25 Critères)' },
            { id: 'qual_redressement', label: 'Plans de Redressement & Mises en Demeure' },
            { id: 'qual_predictif', label: 'Anticipation IA 5 Ans (Salles & RH)', badge: 'IA' }
          ]
        },
        {
          id: 'EVALUATION_PSYCHOPEDAGOGIQUE',
          label: 'Évaluation Psychopédagogique & PAP',
          icon: <Brain className="w-4 h-4 text-purple-600 font-bold" />,
          subLabel: 'Profils d\'apprentissage, tests & inclusion',
          badge: 3,
          subMenus: [
            { id: 'psy_profils', label: 'Profils d\'Apprentissage & Élèves' },
            { id: 'psy_tests', label: 'Batterie de Tests Psychométriques' },
            { id: 'psy_pap', label: 'Plans d\'Accompagnement Personnalisés (PAP)' },
            { id: 'psy_stats', label: 'Statistiques & Suivi Longitudinal' }
          ]
        },
        {
          id: 'ASSIDUITE_DECROCHAGE',
          label: 'Assiduité & Décrochage Scolaire',
          icon: <UserCheck className="w-4 h-4 text-emerald-500 font-bold" />,
          subLabel: 'Appel en classe, IA & médiation COGES',
          badge: 4,
          subMenus: [
            { id: 'assid_appel', label: 'Appel Numérique de la Séance' },
            { id: 'assid_ia', label: 'Détection IA du Risque d\'Abandon', badge: 'Alertes' },
            { id: 'assid_mediation', label: 'Enquêtes & Médiation COGES' },
            { id: 'assid_stats', label: 'Analyses & Ratios d\'Assiduité' },
            { id: 'assid_sms', label: 'Passerelle SMS aux Tuteurs' }
          ]
        },
        {
          id: 'TRANSITION_NUMERIQUE',
          label: 'Transition Numérique & Tablettes',
          icon: <Wifi className="w-4 h-4 text-blue-600 font-bold" />,
          subLabel: 'Couverture internet, tablettes & Kolibri',
          badge: 'TIC',
          subMenus: [
            { id: 'trans_couverture', label: 'Couverture Internet & Débit' },
            { id: 'trans_tablettes', label: 'Parc de Tablettes & Maintenance' },
            { id: 'trans_tickets', label: 'Ticketing & Dépannage Réseau' },
            { id: 'trans_kolibri', label: 'Serveurs Hors-Ligne Kolibri' }
          ]
        },
        {
          id: 'LIVRABLES',
          label: 'Matrice des 140 Livrables',
          icon: <CheckSquare className="w-4 h-4" />,
          subLabel: 'Recette contractuelle (Titre XII)',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 22, 23],
          subMenus: [
            { id: 'liv_140', label: 'Matrice des 140 Livrables CCT' },
            { id: 'liv_recette', label: 'Recette Contractuelle Titre XII' },
            { id: 'liv_cloture', label: 'Attestations de Clôture Technique' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_3_FINANCES_DAF',
      shortLabel: 'Finances & DAF',
      sectionTitle: '3. Finances, DAF & Matériel',
      items: [
        {
          id: 'DAF',
          label: 'DAF · Direction des Affaires Financières',
          icon: <DollarSign className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Budget LOLF, dépenses, reddition & crédits délégués',
          badge: 'DAF',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'daf_budget', label: 'Gestion Budgétaire LOLF (Prog 021/022/023)' },
            { id: 'daf_depenses', label: 'Exécution des Dépenses & Chaîne Mandat' },
            { id: 'daf_credits', label: 'Suivi des Crédits Délégués Territoires' },
            { id: 'daf_reddition', label: 'Formulaires Sécurisés de Reddition de Comptes' },
            { id: 'daf_matieres', label: 'Suivi Comptable & Comptabilité Matières' }
          ]
        },
        {
          id: 'FINANCES_MATERIEL',
          label: 'Finances, Budget & Matériel',
          icon: <DollarSign className="w-4 h-4" />,
          subLabel: 'Budget programme, DRFM, cantines',
          subMenus: [
            { id: 'fin_lolf', label: 'Budget Programme LOLF (Prog 021)' },
            { id: 'fin_waterfall', label: 'Prévisions Budgétaires & Cascade (D3)', badge: 'D3' },
            { id: 'fin_cantines', label: 'Cantines Scolaires & Vivres PAM' },
            { id: 'fin_mandats', label: 'Bons d\'Engagement & Mandatement' }
          ]
        },
        {
          id: 'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT',
          label: 'Transparence Financière & Partenaires (PTF, ONGN, ONGI)',
          icon: <DollarSign className="w-4 h-4 text-teal-600 font-bold" />,
          subLabel: 'Bailleurs, ONGN, ONGI : décaissements & impacts',
          badge: 'WORM',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 20, 22, 23],
          subMenus: [
            { id: 'transp_overview', label: 'Vue Consolidée des Décaissements' },
            { id: 'transp_bailleurs', label: 'Bailleurs Multilatéraux / PTF' },
            { id: 'transp_ongi', label: 'ONG Internationales (ONGI)' },
            { id: 'transp_ongn', label: 'ONG Nationales Nigériennes (ONGN)' },
            { id: 'transp_ledger', label: 'Livre-Journal Fiduciary WORM' }
          ]
        },
        {
          id: 'INVENTAIRE_MATERIEL',
          label: 'Inventaire & Maintenance Matériel',
          icon: <Boxes className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Cycle de vie & alertes préventives DIES',
          badge: 6,
          subMenus: [
            { id: 'mat_parc', label: 'Parc & Cycle de Vie Équipements' },
            { id: 'mat_alertes', label: 'Alertes Maintenance Préventive', badge: 'Auto' },
            { id: 'mat_interventions', label: 'Ordres de Travail & Maintenance' },
            { id: 'mat_analytics', label: 'Analytique & Amortissement DIES' }
          ]
        },
        {
          id: 'LOGISTIQUE',
          label: 'Logistique & Fournitures Scolaires',
          icon: <Truck className="w-4 h-4 text-amber-700" />,
          subLabel: 'Stocks, distribution & dotations',
          subMenus: [
            { id: 'log_stocks', label: 'Stocks & Entrepôts Régionaux' },
            { id: 'log_flux_d3', label: 'Cartographie Flux & Goulots (D3.js)', badge: 'D3' },
            { id: 'log_manuels', label: 'Dotations en Manuels CP-CM2' },
            { id: 'log_bancs', label: 'Réquisitions Tables-Bancs' },
            { id: 'log_bordereaux', label: 'Bordereaux de Livraison Officiels' }
          ]
        },
        {
          id: 'INTENDANCE_LOGEMENT',
          label: 'Intendance RH & Logement',
          icon: <Home className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Logements de fonction & primes de zone/pénibilité',
          badge: 'Primes',
          subMenus: [
            { id: 'log_parc', label: 'Parc des Logements de Fonction' },
            { id: 'log_primes', label: 'Calculateur Primes de Pénibilité', badge: 'Calc' },
            { id: 'log_attributions', label: 'Attributions & Décisions de Logement' },
            { id: 'log_bareme', label: 'Barème Officiel des Zones Enclavées' }
          ]
        },
        {
          id: 'PARC_INFORMATIQUE',
          label: 'Gestion du Parc Informatique',
          icon: <Laptop className="w-4 h-4 text-indigo-600 font-bold" />,
          subLabel: 'Salles informatiques, tablettes & ticketing CTR',
          badge: 'CTR',
          subMenus: [
            { id: 'parc_equipements', label: 'Parc Équipements & Tablettes' },
            { id: 'parc_ticketing', label: 'Ticketing CTR & Maintenance', badge: 'Tickets' },
            { id: 'parc_kolibri', label: 'Salles & Serveurs Kolibri' },
            { id: 'parc_tablettes', label: 'Flotte Tablettes Scolaires' }
          ]
        },
        {
          id: 'INFRASTRUCTURES',
          label: 'Infrastructures & Bâtiments',
          icon: <Building className="w-4 h-4" />,
          subLabel: 'DIES, chantiers, emplois du temps',
          subMenus: [
            { id: 'inf_paillotes', label: 'Programme National Zéro Paillote' },
            { id: 'inf_chantiers', label: 'Suivi des Chantiers DIES' },
            { id: 'inf_reception', label: 'PV de Réception Technique' },
            { id: 'inf_mapping', label: 'Cartographie D3.js (Clusters & Chantiers)', badge: 'D3' },
            { id: 'inf_emplois', label: 'Générateur Emploi du Temps IA', badge: 'Auto' },
            { id: 'inf_carte', label: 'Carte Scolaire & Santé Proximité', badge: 'GPS' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_4_PTF_PPP',
      shortLabel: 'PTF & PPP',
      sectionTitle: '4. Partenaires (PTF), PPP & Coopération',
      items: [
        {
          id: 'PORTAIL_PTF',
          label: 'Portail Partenaires PTF',
          icon: <Handshake className="w-4 h-4 text-blue-600 font-bold" />,
          subLabel: 'Bailleurs de fonds, impacts & audits externes',
          badge: 'PTF',
          subMenus: [
            { id: 'ptf_projets', label: 'Projets Financés & Avancement' },
            { id: 'ptf_rapports', label: 'Rapports d\'Impact Financier' },
            { id: 'ptf_audit', label: 'Soumission Audits Externes WORM' },
            { id: 'ptf_indicateurs', label: 'Indicateurs PEEF & Cibles ODD4' }
          ]
        },
        {
          id: 'PROJETS_PARTENAIRES',
          label: 'Projets & Partenaires PTF',
          icon: <FolderGit2 className="w-4 h-4" />,
          subLabel: 'DEP, Banque Mondiale, AFD, UNICEF',
          subMenus: [
            { id: 'ptf_projets', label: 'Projets Banque Mondiale / PEEF' },
            { id: 'ptf_unicef', label: 'Partenariats UNICEF & Filles' },
            { id: 'ptf_fiduciaire', label: 'Suivi des Décaissements' },
            { id: 'ptf_analytics', label: 'Tableau Analytique Recharts ONG & Régions' }
          ]
        },
        {
          id: 'DIRECTION_PPP',
          label: 'Direction Partenariats Public-Privé (DPPP)',
          icon: <Handshake className="w-4 h-4 text-teal-600 font-bold" />,
          subLabel: 'Conventions, ONG/privé, reporting & délégation',
          badge: 'DPPP',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'ppp_conventions', label: 'Suivi Contractuel des Conventions de Financement' },
            { id: 'ppp_reporting', label: 'Workflow de Reporting Mensuel des Partenaires' },
            { id: 'ppp_delegation', label: 'Délégation de Suivi & Validation Hiérarchique' },
            { id: 'ppp_impact', label: 'Évaluation Impact Socio-Éducatif & Fiche PDF' }
          ]
        },
        {
          id: 'REFERENCEMENT_INTERMINISTERIEL',
          label: 'Référencement Interministériel (7 Ministères)',
          icon: <Handshake className="w-4 h-4 text-emerald-700 font-bold" />,
          subLabel: 'MESRIT, MEFTP, Intérieur, Action Sociale, Santé, Dév. Comm.',
          badge: '7 Min.',
          subMenus: [
            { id: 'ref_guichet', label: 'Guichet Unique 7 Ministères & Prérogatives' },
            { id: 'ref_transfert_social_sante', label: 'Fiche Transfert Action Sociale & Santé', badge: 'Social/MSP' },
            { id: 'ref_suivi', label: 'Suivi Transferts & Accusés de Réception' },
            { id: 'ref_orientation_post', label: 'Passerelles MEFTP (Métiers) & MESRIT (Supérieur)' },
            { id: 'ref_protection_etatcivil', label: 'Urgences État Civil, Social, Santé & FDS' },
            { id: 'ref_fiche30', label: 'Bordereau Officiel Référencement (30 Champs)', badge: '30 Ch.' }
          ]
        },
        {
          id: 'TRANSPARENCE_PUBLIQUE',
          label: 'Transparence & Guichet Diaspora',
          icon: <Heart className="w-4 h-4 text-rose-500 font-bold" />,
          subLabel: 'Dotations DREN, mécénat diaspora & reçus fiscaux',
          badge: 'Diaspora',
          isSensitive: false,
          subMenus: [
            { id: 'transp_diaspora', label: 'Guichet Diaspora & Parrainage' },
            { id: 'transp_simulateur', label: 'Simulateur & Reçu Fiscal' },
            { id: 'transp_budget', label: 'Dotations Régionales (LOLF)' },
            { id: 'transp_opendata', label: 'Répertoire Open Data & JSON' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_5_RH_CARRIERES',
      shortLabel: 'RH & Carrières',
      sectionTitle: '5. Ressources Humaines & Carrières',
      items: [
        {
          id: 'DRH',
          label: 'DRH · Direction des Ressources Humaines',
          icon: <Users className="w-4 h-4 text-indigo-600 font-bold" />,
          subLabel: 'Mouvements, notes de service & fiches de poste',
          badge: 'DRH',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'drh_mouvements', label: 'Gestion des Mouvements de Personnel' },
            { id: 'drh_notes', label: 'Notes de Service & Décisions Officielles' },
            { id: 'drh_fiches_poste', label: 'Mise à Jour des Fiches de Poste Homologuées' },
            { id: 'drh_parapheur', label: 'Parapheur & Validation Hiérarchique Strict', badge: 'WORM' },
            { id: 'drh_tdb', label: 'Tableau de Bord des Personnels MEN' },
            { id: 'drh_prediction_recrutement', label: 'Prédiction Recrutement (Retraites & Carrière)', badge: 'Recharts' },
            { id: 'drh_sankey_mobilite', label: 'Parcours Mobilité Inter-DREN (Sankey)', badge: 'Sankey' }
          ]
        },
        {
          id: 'STAFF_ETABLISSEMENT',
          label: t.staffManagement,
          icon: <Users className="w-4 h-4" />,
          subLabel: 'Déclaration & postages (Art. 1.8)',
          subMenus: [
            { id: 'stf_declaration', label: 'Déclaration Annuelle du Personnel' },
            { id: 'stf_fiches', label: 'Fiches Individuelles Enseignants' },
            { id: 'stf_simulation_solde', label: 'Simulation de Solde & Indemnités', badge: 'Solde' },
            { id: 'stf_postes_budgetaires', label: 'Taux de Couverture Postes Budgétaires', badge: '5 Ans' },
            { id: 'stf_mutations', label: 'Formulaire Maître de Mutations' },
            { id: 'stf_rapports_rh', label: 'Générateur de Rapports RH & Carrières', badge: 'Auto' },
            { id: 'stf_analytics', label: 'Tableau de Bord Analytique RH', badge: 'Recharts' }
          ]
        },
        {
          id: 'RECRUTEMENT_ENSEIGNANTS',
          label: 'Gestion des Recrutements',
          icon: <UserPlus className="w-4 h-4 text-cyan-600 font-bold" />,
          subLabel: 'Appels d\'offres, candidatures & intégration RH',
          badge: 'Concours',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 22, 23],
          subMenus: [
            { id: 'recrut_appels', label: 'Appels d\'Offres & Concours' },
            { id: 'recrut_candidats', label: 'Réception des Candidatures' },
            { id: 'recrut_delib', label: 'Délibérations & Résultats' },
            { id: 'recrut_integration', label: 'Intégration Base RH Ministère' }
          ]
        },
        {
          id: 'GESTION_REMPLACEMENTS',
          label: 'Gestion des Remplacements',
          icon: <UserCheck className="w-4 h-4 text-blue-600 font-bold" />,
          subLabel: 'Suppléance d\'urgence & proximité km',
          badge: 'Urgence',
          subMenus: [
            { id: 'remp_absences', label: 'Absences Signalées & Postes Vacants' },
            { id: 'remp_pool', label: 'Pool des Suppléants TZR & Contractuels' },
            { id: 'remp_matrice', label: 'Matrice de Proximité Géographique' },
            { id: 'remp_bilan', label: 'Bilan DRH & Continuité Pédagogique' }
          ]
        },
        {
          id: 'MOBILITE_MUTATIONS',
          label: 'Direction Mobilité & Mutations (DMM)',
          icon: <Users className="w-4 h-4 text-sky-600 font-bold" />,
          subLabel: 'Demandes, algorithme barème & cartographie besoins',
          badge: 'DMM',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 22, 23],
          subMenus: [
            { id: 'mut_demandes', label: 'Demandes de Mutation Enseignants' },
            { id: 'mut_algo', label: 'Algorithme Calcul Points & Barème' },
            { id: 'mut_besoins', label: 'Cartographie des Besoins par Académie' }
          ]
        },
        {
          id: 'CARRIERE_PROMOTION',
          label: 'Gestion de Carrière & Promotion',
          icon: <TrendingUp className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Avancement échelons, points & notifications',
          badge: 'RH',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 22, 23],
          subMenus: [
            { id: 'carr_tableau', label: 'Tableau des Avancements d\'Échelon' },
            { id: 'carr_simulateur', label: 'Calculateur de Points de Carrière' },
            { id: 'carr_promotions', label: 'Promotions Éligibles & Alertes', badge: 'Alertes' },
            { id: 'carr_bareme', label: 'Grille Indiciaire & Barème FP' }
          ]
        },
        {
          id: 'FORMATION_CONTINUE',
          label: 'Formation Continue & DFPC',
          icon: <Award className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Jalons, parcours, IA, mentorat & QR',
          badge: 7,
          subMenus: [
            { id: 'fc_jalons', label: 'Jalons & Crédits de Carrière' },
            { id: 'fc_parcours', label: 'Parcours Graphique & Compétences', badge: 'Nouveau' },
            { id: 'fc_catalogue', label: 'Catalogue & Inscriptions DFPC' },
            { id: 'fc_certificats', label: 'Certifications & Attestations QR' },
            { id: 'fc_mentorat', label: 'Mentorat, Tutorat & Peer-Review', badge: 'Live' },
            { id: 'fc_simulations', label: 'Simulations Gestion de Classe (RA)' },
            { id: 'fc_assistant_ia', label: 'Micro-Formations IA (5 min/jour)', badge: 'IA' },
            { id: 'fc_forum', label: 'Forum Collaboratif Didactique' },
            { id: 'fc_experts', label: 'Répertoire Formateurs Agréés' },
            { id: 'fc_planning', label: 'Planning National & Sessions DFPC' },
            { id: 'fc_analytique', label: 'Analytique Prédictive des Besoins' }
          ]
        },
        {
          id: 'VIVIER_TALENTS',
          label: 'Vivier de Talents & Leadership',
          icon: <Sparkles className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Détection, formateurs & mentorat',
          badge: 'DFPC',
          subMenus: [
            { id: 'viv_repertoire', label: 'Répertoire Officiel des Talents' },
            { id: 'viv_attribution', label: 'Attribution Automatique de Missions' },
            { id: 'viv_mentorat', label: 'Binômes de Mentorat Pédagogique' },
            { id: 'viv_analytique', label: 'Cartographie & Impact National' }
          ]
        },
        {
          id: 'VAE',
          label: 'Validation des Acquis (VAE)',
          icon: <Award className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Dossiers de preuves & jurys académiques',
          badge: 'DFPC',
          subMenus: [
            { id: 'vae_dossiers', label: 'Dossiers de Preuves Soumis' },
            { id: 'vae_jury', label: 'Interface d\'Évaluation du Jury' },
            { id: 'vae_referentiel', label: 'Référentiel des Compétences Métier' },
            { id: 'vae_registre', label: 'Registre des Titres Délivrés' }
          ]
        },
        {
          id: 'CARTE_PROFESSIONNELLE_BIOMETRIQUE',
          label: 'Cartes Professionnelles Biométriques',
          icon: <CreditCard className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Effectifs MEN, directions, public & privé',
          badge: 'Biométrie',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 22, 23],
          subMenus: [
            { id: 'cpb_enrolement', label: 'Gestion Identité Biométrique (Enrôlement & Caméra)', badge: 'Enrôlement' },
            { id: 'cpb_cartes', label: 'Rendu Cartes PVC Recto/Verso (ISO)' },
            { id: 'cpb_controle', label: 'Scanner Mobile Contrôle Inopiné', badge: 'IGS' },
            { id: 'cpb_registre', label: 'Registre National des Personnels' },
            { id: 'cpb_audit_fantomes', label: 'Assainissement Solde & Postes Fantômes', badge: 'Anti-Fraude' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_6_TERRITOIRES_URGENCES',
      shortLabel: 'DREN & Urgences',
      sectionTitle: '6. Territoires, DREN & Urgences (ESU)',
      items: [
        {
          id: 'PILOTAGE_TERRITORIAL_DREN',
          label: 'Pilotage Régional & Dépt. (DREN / DDEP)',
          icon: <Compass className="w-4 h-4 text-blue-600 font-bold" />,
          subLabel: 'Remontées territoriales & Cabinet du Ministre',
          badge: '8 Acad.',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 8, 9, 10, 12, 22, 23],
          subMenus: [
            { id: 'ter_cabinet', label: 'Baromètre Cabinet du Ministre (8 Académies)' },
            { id: 'ter_geo', label: 'Suivi Géographique Taux d\'Exécution' },
            { id: 'ter_remontees', label: 'Formulaires & Registre des Remontées' }
          ]
        },
        {
          id: 'SIG_COMMUNES_VILLAGES',
          label: 'SIG Communes & Villages Scolaires',
          icon: <MapPin className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Carte 256 communes, découpage & saisie DREN',
          badge: '256 SIG',
          subMenus: [
            { id: 'sig_carte', label: 'Carte Interactive des 256 Communes' },
            { id: 'sig_d3_couverture', label: 'Cartographie D3.js & Zones Blanches', badge: 'D3.js' },
            { id: 'sig_besoins_urgents', label: 'Tableau des Besoins Urgents & Alertes DREN', badge: 'Alertes' },
            { id: 'sig_villages', label: 'Découpage des Villages Scolaires' },
            { id: 'sig_infrastructures', label: 'Rattachement & Établissements' },
            { id: 'sig_maj_dren', label: 'Mise à Jour DREN (GPS & Capacités)', badge: 'Saisie' }
          ]
        },
        {
          id: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
          label: 'Organes MEN, Communes & Écoles de Villages',
          icon: <MapPin className="w-4 h-4 text-emerald-700 font-bold" />,
          subLabel: 'Central → 8 DREN → 67 DDEP → ICEP → 266 Communes → Villages',
          badge: '8 Niveaux',
          allowedNiveaux: [0, 1, 2, 3, 4, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 23],
          subMenus: [
            { id: 'terr_chaine', label: 'Chaîne des 8 Organes MEN (Central au Village)' },
            { id: 'terr_villages', label: 'Registre Villages, Hameaux, Campements & Écoles' },
            { id: 'terr_inspections', label: 'Inspections, Secteurs & 256+ Communes' },
            { id: 'terr_fiche30', label: 'Fiche Complète Organe/Village (30 Champs)', badge: '30 Ch.' },
            { id: 'terr_rapports', label: 'Synthèses & Couverture Territoriale PDF' }
          ]
        },
        {
          id: 'CRISES_URGENCE',
          label: t.crisisEmergency,
          icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
          subLabel: 'Conflits, terrorisme, 10 aléas naturels & ESU',
          badge: '10 Aléas',
          subMenus: [
            { id: 'cri_veille', label: 'Cellule de Veille & Crises Actives' },
            { id: 'cri_multi_aleas', label: 'Matrice 10 Aléas (Conflits & Catastrophes)' },
            { id: 'cri_eta', label: 'Espaces Temporaires (ETA) & Relocalisations' },
            { id: 'cri_deplaces', label: 'Passerelle Réfugiés, PDI & Référencement' },
            { id: 'cri_plans', label: 'Plans de Contingence & Continuité' },
            { id: 'cri_fiche30', label: 'Fiche Déclaration Crise ESU (30 Champs)', badge: '30 Ch.' }
          ]
        },
        {
          id: 'URGENCES_HYDRO_CLIMAT',
          label: 'Géo-Veille Inondation & Crues',
          icon: <Waves className="w-4 h-4 text-cyan-600 font-bold" />,
          subLabel: 'Fleuve Niger, koris, alertes prédictives & repli ETA',
          badge: 'Crue',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 7, 8, 9, 12, 16, 18, 22, 23],
          subMenus: [
            { id: 'geo_carte', label: 'Balises Hydrologiques & Débits' },
            { id: 'geo_alertes', label: 'Établissements en Zone Menacée' },
            { id: 'geo_protocoles', label: 'Espaces Repli (ETA) & Continuité' }
          ]
        },
        {
          id: 'URGENCES_HUMANITAIRES',
          label: 'Gestion des Urgences Humanitaires',
          icon: <HeartPulse className="w-4 h-4 text-rose-600 font-bold" />,
          subLabel: 'Temps réel conflit/sinistres, infra, profs & kits',
          badge: 'Live ESU',
          subMenus: [
            { id: 'hum_temps_reel', label: 'Suivi Temps Réel Écoles Sinistrées / Conflit', badge: 'Live' },
            { id: 'hum_infra', label: 'Fiche État des Infrastructures Sinistrées' },
            { id: 'hum_enseignants', label: 'Fiche Statut des Enseignants Déplacés' },
            { id: 'hum_kits', label: 'Fiche Besoins en Kits d\'Urgence' },
            { id: 'hum_transfert', label: 'Référencement Action Sociale & Santé (Transfert)' }
          ]
        },
        {
          id: 'SCOLARISATION_REFUGIES_PDI',
          label: 'Scolarisation Réfugiés & Déplacés (PDI)',
          icon: <GraduationCap className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Préscolaire → Primaire → Collège → Lycée → AENF',
          badge: 'PDI/Réf',
          subMenus: [
            { id: 'pdi_registre', label: 'Registre Tous Niveaux (Préscolaire à Terminale)' },
            { id: 'pdi_parcours', label: 'Positionnement & Équivalences Sans Pièce' },
            { id: 'pdi_eta_mode', label: 'Centres ETAPE, Radio & Kolibri' },
            { id: 'pdi_examens', label: 'Dérogations Examens CFEPD/BEPC/BAC', badge: 'DEXCO' },
            { id: 'pdi_fiche30', label: 'Dossier Complet Élève Réfugié/PDI (30 Champs)', badge: '30 Ch.' }
          ]
        },
        {
          id: 'GESTION_RESILIENCE_SCOLAIRE',
          label: 'Gestion de la Résilience Scolaire',
          icon: <ShieldCheck className="w-4 h-4 text-emerald-700 font-bold" />,
          subLabel: 'PDI/Réfugiés, suivi crise, Social/Santé & communes',
          badge: 'Résilience',
          subMenus: [
            { id: 'res_eleves_pdi', label: 'Centralisation Élèves PDI & Réfugiés' },
            { id: 'res_suivi_pedago', label: 'Workflow Pédagogique de Crise', badge: '5 Étapes' },
            { id: 'res_fiches_social_sante', label: 'Fiches Transfert Action Sociale & Santé', badge: 'MASPFPE/MSP' },
            { id: 'res_continuite_communes', label: 'Continuité Pédagogique par Commune', badge: 'KPIs' }
          ]
        },
        {
          id: 'PLAN_CONTINUITE',
          label: 'Plan de Continuité Pédagogique',
          icon: <Radio className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Basculement distanciel, radio & ressources',
          badge: 4,
          subMenus: [
            { id: 'cont_basculement', label: 'Bascule des Emplois du Temps', badge: 'Auto' },
            { id: 'cont_etablissements', label: 'Établissements Fermés & Statut' },
            { id: 'cont_calendrier_num', label: 'Calendrier des Ressources Numériques' },
            { id: 'cont_canaux', label: 'Canaux de Diffusion (Radio/SMS/Kolibri)' },
            { id: 'cont_arretes', label: 'Arrêtés & Ordres de Continuité' }
          ]
        },
        {
          id: 'POLICE_PROTECTION_SCOLAIRE',
          label: 'Police & Protection Scolaire (DPPS)',
          icon: <ShieldAlert className="w-4 h-4 text-rose-600 font-bold" />,
          subLabel: 'Surveillance, incidents, patrouilles & FDS',
          badge: 'DPPS',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 7, 8, 9, 12, 16, 22, 23],
          subMenus: [
            { id: 'pol_incidents', label: 'Incidents Scolaires & Signalement Directeurs' },
            { id: 'pol_fds', label: 'Coordination Interventions Urgence FDS' },
            { id: 'pol_agents', label: 'Base des Agents de Sécurité' },
            { id: 'pol_patrouilles', label: 'Patrouilles Programmées Établissements' },
            { id: 'pol_vulnerabilites', label: 'Cartographie Zones Vulnérables & Alertes SG' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_7_ETABLISSEMENTS_VIE',
      shortLabel: 'Écoles & Élèves',
      sectionTitle: '7. Établissements, Élèves & Vie Scolaire',
      items: [
        {
          id: 'ETABLISSEMENTS',
          label: 'Établissements & Fiches Complètes',
          icon: <Building2 className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Fiches intégrales, classes & COGES',
          badge: 5,
          subMenus: [
            { id: 'etab_fiches', label: 'Fiches Intégrales des Établissements (Loi 98-12)' },
            { id: 'etab_classes', label: 'Dossiers Réglementaires des Classes' },
            { id: 'etab_sante', label: 'Santé Scolaire & Surveillance PEV', badge: 'Recharts' },
            { id: 'etab_inventaire', label: 'Inventaire Mobilier & Stocks DIES' },
            { id: 'etab_biblio', label: 'Bibliothèque Scolaire & Prêts de Manuels', badge: 'INDAP' },
            { id: 'etab_biblio_num', label: 'Bibliothèque Numérique & Flotte Tablettes', badge: 'Tech' },
            { id: 'etab_finances', label: 'Gestion Financière & Subventions État', badge: 'FCFA' },
            { id: 'etab_livres', label: 'Cahiers Journal & Préparations Pédagogiques' },
            { id: 'etab_coges_secu', label: 'COGES & Sécurité des Établissements' },
            { id: 'etab_analytics', label: 'Tableau de Bord Analytique SIGEA', badge: 'Recharts' }
          ]
        },
        {
          id: 'AFFECTATION_ELEVES',
          label: t.studentLists,
          icon: <GraduationCap className="w-4 h-4" />,
          subLabel: 'Listes officielles par classe (Art. 1.9)',
          subMenus: [
            { id: 'aff_classes', label: 'Listes Officielles par Classe' },
            { id: 'aff_nim', label: 'Attribution Identifiant NIM Unique' },
            { id: 'aff_transfers', label: 'Transferts Inter-Établissements' }
          ]
        },
        {
          id: 'EXAMENS',
          label: 'Examens Nationaux & Concours',
          icon: <Award className="w-4 h-4" />,
          subLabel: 'CEP, BEPC, BAC, délibérations',
          subMenus: [
            { id: 'exa_centres', label: 'Centres d\'Écrit CEP/BEPC/BAC' },
            { id: 'exa_jurys', label: 'Constitution des Jurys & Délibérations' },
            { id: 'exa_notes', label: 'Saisie Sécurisée & Notes' },
            { id: 'exa_attestations', label: 'Attestations avec QR Code' }
          ]
        },
        {
          id: 'NOTATION_SUIVI_SCOLAIRE',
          label: 'Notation & Suivi Scolaire',
          icon: <Calculator className="w-4 h-4 text-indigo-600 font-bold" />,
          subLabel: 'Saisie temps réel, moyennes & alertes parents',
          badge: 'Notes',
          subMenus: [
            { id: 'notes_saisie', label: 'Saisie des Notes de Séance' },
            { id: 'notes_classement', label: 'Classement & Moyennes Trimestre' },
            { id: 'notes_progression', label: 'Progression par Élève' },
            { id: 'notes_performances', label: 'Tableau de Bord des Performances Élèves', badge: 'Comparatif' },
            { id: 'notes_notifications', label: 'Notifications Parents SMS/Email' }
          ]
        },
        {
          id: 'BANQUE_EPREUVES',
          label: 'Banque d\'Épreuves & CAPED',
          icon: <BookOpen className="w-4 h-4 text-indigo-500 font-bold" />,
          subLabel: 'Épreuves, fiches maîtres & corrigés',
          badge: 3,
          subMenus: [
            { id: 'banq_repertoire', label: 'Répertoire des Épreuves Homologuées' },
            { id: 'banq_visualisateur', label: 'Sujets Complets & Corrigés Types' },
            { id: 'banq_fiches', label: 'Fiches Pédagogiques Maîtres (CAPED)' },
            { id: 'banq_generateur', label: 'Générateur d\'Épreuves Personnalisées', badge: 'Auto' }
          ]
        },
        {
          id: 'E_LEARNING_ELEVES',
          label: 'Plateforme E-Learning Élèves',
          icon: <BookOpen className="w-4 h-4 text-blue-600 font-bold" />,
          subLabel: 'Cours en ligne, devoirs & forums modérés',
          badge: 'E-Learning',
          subMenus: [
            { id: 'eln_cours', label: 'Catalogue des Cours & Ressources INDRAP' },
            { id: 'eln_devoirs', label: 'Dépôt & Correction des Devoirs' },
            { id: 'eln_forum', label: 'Forums Didactiques Modérés' },
            { id: 'eln_langues', label: 'Traducteur Langues Nationales' }
          ]
        },
        {
          id: 'CANTINES_NUTRITION',
          label: 'Nutrition Scolaire & Cantines PAM',
          icon: <Utensils className="w-4 h-4 text-amber-500 font-bold" />,
          subLabel: 'Stocks vivres, rations 750 Kcal & convois',
          badge: 4,
          subMenus: [
            { id: 'cant_carto', label: 'Cartographie & État des Cantines' },
            { id: 'cant_stocks', label: 'Gestion des Stocks de Vivres' },
            { id: 'cant_nutrition', label: 'Équilibre Nutritionnel (Menu 750 Kcal)' },
            { id: 'cant_convois', label: 'Circuits Courts & Convois PAM' },
            { id: 'cant_simu', label: 'Simulateur de Réapprovisionnement' }
          ]
        },
        {
          id: 'SANTE_SCOLAIRE',
          label: 'Santé Scolaire & PEV',
          icon: <HeartPulse className="w-4 h-4 text-rose-500 font-bold" />,
          subLabel: 'Carnets de santé, vaccins & urgences',
          badge: 2,
          subMenus: [
            { id: 'san_carnets', label: 'Carnets de Santé des Élèves' },
            { id: 'san_vaccinations', label: 'Campagnes Vaccination PEV' },
            { id: 'san_urgences', label: 'Signalement d\'Urgences Sanitaires', badge: 'SAMU' }
          ]
        },
        {
          id: 'TRANSPORT_SCOLAIRE',
          label: 'Gestion du Transport Scolaire',
          icon: <Bus className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Lignes de bus, cartes élèves & suivi GPS direct',
          badge: 'GPS',
          subMenus: [
            { id: 'transp_suivi', label: 'Suivi Télématique en Direct (GPS)' },
            { id: 'transp_lignes', label: 'Planification des Lignes de Bus' },
            { id: 'transp_cartes', label: 'Cartes de Transport Élèves (QR)' },
            { id: 'transp_alertes', label: 'Alertes Ponctualité & Sécurité' }
          ]
        },
        {
          id: 'ENSEIGNEMENT_PRIVE',
          label: 'Enseignement Privé & Agréments',
          icon: <Building2 className="w-4 h-4" />,
          subLabel: 'DEPRI, autorisations, contrôles',
          subMenus: [
            { id: 'prv_agrements', label: 'Agréments & Autorisations d\'Ouverture' },
            { id: 'prv_controles', label: 'Contrôles de Conformité & Mises en Demeure' },
            { id: 'prv_registre', label: 'Registre National DEPRI' }
          ]
        },
        {
          id: 'DEMOCRATIE_SCOLAIRE',
          label: 'Démocratie Scolaire & Vote COGES',
          icon: <Vote className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Vote électronique, isoloir & PV légaux',
          badge: 'Vote',
          subMenus: [
            { id: 'dem_scrutins', label: 'Tableau des Scrutins & Dépouillement' },
            { id: 'dem_isoloir', label: 'Isoloir Numérique Sécurisé' },
            { id: 'dem_pv', label: 'Procès-Verbaux Électoraux Officiels' }
          ]
        },
        {
          id: 'ENVIRONNEMENT_CLIMAT',
          label: 'Environnement & Climat Scolaire',
          icon: <Trees className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Bosquets, solaire, déchets & bilan carbone régional',
          badge: 'Vert',
          subMenus: [
            { id: 'env_carbone', label: 'Tableau Bilan Carbone Régional (8 Régions)' },
            { id: 'env_audit_energetique', label: 'Audit Énergétique & Éco-responsable (Bilans, Solaire & Maintenance)' },
            { id: 'env_reforest', label: 'Opération Une École, Un Bosquet' },
            { id: 'env_solaire', label: 'Générateurs Solaires Photovoltaïques' },
            { id: 'env_dechets', label: 'Tri Sélectif, Compostage & Potagers' }
          ]
        },
        {
          id: 'ESPACE_PARENTS',
          label: 'Espace Parents & Communauté',
          icon: <Users className="w-4 h-4 text-cyan-500 font-bold" />,
          subLabel: 'Bulletins, Mobile Money & carnet',
          badge: 2,
          subMenus: [
            { id: 'par_bulletins', label: 'Bulletins & Relevés de Notes' },
            { id: 'par_absences', label: 'Suivi Présences & Justifications' },
            { id: 'par_mobile_money', label: 'Cotisations COGES & Mobile Money', badge: 'FCFA' },
            { id: 'par_carnet', label: 'Carnet de Correspondance Électronique' },
            { id: 'par_transparence', label: 'Transparence & Données Ouvertes', badge: 'Open' }
          ]
        },
        {
          id: 'ORGANES_COMMUNAUTE',
          label: 'Organes Collégiaux & CGDES',
          icon: <HeartHandshake className="w-4 h-4" />,
          subLabel: 'CRE, CSRE, COGES, cantines',
          subMenus: [
            { id: 'cog_comites', label: 'Comités de Gestion COGES / CGDES' },
            { id: 'cog_ag', label: 'Assemblées Générales Électives' },
            { id: 'cog_pao', label: 'Plans d\'Action Communautaire' }
          ]
        },
        {
          id: 'E_SERVICES_SCOLAIRES',
          label: 'E-Services Scolaires (Chefs d\'Établissement)',
          icon: <FileCheck2 className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Certificats, livrets & QR cryptographique SHA-256',
          badge: 'Guichet',
          subMenus: [
            { id: 'eserv_certificats', label: 'Génération Documents Sécurisés' },
            { id: 'eserv_effectifs', label: 'Effectifs Centralisés & NIM Unique' },
            { id: 'eserv_registre', label: 'Registre des Visas & QR SHA-256' },
            { id: 'eserv_demandes', label: 'Demandes Usagers en Ligne' }
          ]
        },
        {
          id: 'E_PARTICIPATION_CITOYENNE',
          label: 'e-Participation Citoyenne',
          icon: <HeartHandshake className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Suggestions, enquêtes infrastructures & projets',
          badge: 'Citoyen',
          subMenus: [
            { id: 'part_suggestions', label: 'Boîte à Suggestions Citoyennes' },
            { id: 'part_enquetes', label: 'Enquêtes Numériques Infrastructures' },
            { id: 'part_projets', label: 'Suivi Projets Communautaires' },
            { id: 'part_consultations', label: 'Consultations Publiques Réformes' }
          ]
        }
      ]
    },
    {
      poleId: 'POLE_8_GOUVERNANCE_ADMIN',
      shortLabel: 'Gouv. & Admin',
      sectionTitle: '8. Gouvernance, Juridique & Administration',
      items: [
        {
          id: 'ACTES_REGALIENS',
          label: t.regalActs,
          icon: <FileCheck2 className="w-4 h-4" />,
          subLabel: 'Workflow hybride & QR code AES-256',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'reg_parapheur', label: 'Parapheur Électronique Ministériel' },
            { id: 'reg_arretes', label: 'Arrêtés & Décrets en Signature' },
            { id: 'reg_qr', label: 'Certification & Sceau AES-256' }
          ]
        },
        {
          id: 'TEXTES_JURIDIQUES',
          label: t.legalBase,
          icon: <Scale className="w-4 h-4" />,
          subLabel: 'Registre officiel obligatoire (Art. 1.7)',
          subMenus: [
            { id: 'lex_corpus', label: 'Corpus Juridique Intégral' },
            { id: 'lex_arrete117', label: 'Arrêté 0117/MEN (Titres I à X)' },
            { id: 'lex_moteur', label: 'Moteur de Règle Légale' }
          ]
        },
        {
          id: 'CONTROLE_CONFORMITE',
          label: 'Direction Contrôle Conformité (DCC)',
          icon: <Scale className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Audit conformité RH, textes & fiches d\'écart SG',
          badge: 'DCC',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'conf_audit_rh', label: 'Audit Conformité RH (Dossiers Enseignants)' },
            { id: 'conf_matrice', label: 'Matrice Textes Juridiques & Activités' },
            { id: 'conf_fiches_ecart', label: 'Fiches d\'Écart Automatisées SG' },
            { id: 'conf_alertes', label: 'Alertes Pièces Manquantes / Périmées' }
          ]
        },
        {
          id: 'AUDIT',
          label: t.auditTrail,
          icon: <History className="w-4 h-4" />,
          subLabel: 'Journal inaltérable WORM & Rapport MEN',
          badge: 'Word .docx',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 22, 23],
          subMenus: [
            { id: 'aud_coherence', label: 'Analyse de Cohérence (Finances/Infra/Staff)', badge: 'Écarts' },
            { id: 'aud_rapport_360', label: 'Rapport Annuel 360 & Signature Hiérarchique', badge: '360°' },
            { id: 'aud_rapport_annuel', label: 'Audit Report Generator (Rapport MEN)', badge: '1-Clic' },
            { id: 'aud_validations', label: 'Suivi des Validations Hiérarchiques' },
            { id: 'aud_registre', label: 'Registre Général WORM' },
            { id: 'aud_integrite', label: 'Audit Cryptographique SHA-256' },
            { id: 'aud_rh', label: 'Audit Intégrité RH & Habilitations', badge: 'RH' },
            { id: 'aud_simulateur', label: 'Simulateur de Validation en Direct' }
          ]
        },
        {
          id: 'CONTROLE_RISQUES_ETHIQUE',
          label: 'Contrôle des Risques & Éthique (DCRE)',
          icon: <Lock className="w-4 h-4 text-indigo-600 font-bold" />,
          subLabel: 'Matrice inter-services, déontologie & culture',
          badge: 'DCRE',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 5, 6, 22, 23],
          subMenus: [
            { id: 'eth_matrice', label: 'Matrice Risques Opérationnels Inter-Services' },
            { id: 'eth_signalement', label: 'Canal Déontologique & Signalements Scellés' },
            { id: 'eth_culture', label: 'Auto-Évaluation Culture Organisationnelle' }
          ]
        },
        {
          id: 'GOUVERNANCE',
          label: t.governance,
          icon: <ShieldCheck className="w-4 h-4" />,
          subLabel: 'COPIL, CSSI & DoD (55 conditions)',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 22, 23],
          subMenus: [
            { id: 'gov_copil', label: 'Comité de Pilotage COPIL' },
            { id: 'gov_cssi', label: 'Comité de Sécurité CSSI' },
            { id: 'gov_sondages', label: 'Sondages Administratifs Réformes', badge: 'Vote' },
            { id: 'gov_dod', label: 'Matrice DoD 55 Conditions' }
          ]
        },
        {
          id: 'AUTHENTIFICATION_DIPLOMES',
          label: 'Authentification & Registre des Diplômes',
          icon: <Award className="w-4 h-4 text-emerald-700" />,
          subLabel: 'Vérification QR, CEP/BEPC/BAC & Scellement',
          badge: 'Certif.',
          isSensitive: true,
          maxNiveau: 18,
          subMenus: [
            { id: 'auth_diplomes_registre', label: 'Registre National des Diplômes Scellés' },
            { id: 'auth_diplomes_qr', label: 'Vérification Instantanée par QR / Code' },
            { id: 'auth_diplomes_fraudes', label: 'Alertes Faux Titres & Oppositions' }
          ]
        },
        {
          id: 'DIGITAL_CREDENTIALS',
          label: 'Titres & Cartes Sécurisés QR',
          icon: <QrCode className="w-4 h-4 text-emerald-600" />,
          subLabel: 'Cartes scolaires & Actes certifiés',
          badge: 4,
          subMenus: [
            { id: 'cred_cartes', label: 'Cartes d\'Identité Scolaires (CISN)' },
            { id: 'cred_docs', label: 'Documents Ministériels Certifiés' },
            { id: 'cred_scanner', label: 'Scanner & Vérification Anti-Fraude' },
            { id: 'cred_registre', label: 'Registre National des Titres' }
          ]
        },
        {
          id: 'WORKFLOWS',
          label: t.workflows,
          icon: <GitBranch className="w-4 h-4" />,
          subLabel: 'Circuits de validation (150+)',
          badge: pendingWorkflowsCount,
          subMenus: [
            { id: 'wf_instances', label: '150+ Circuits de Validation', badge: pendingWorkflowsCount },
            { id: 'wf_visas', label: 'Visas de Mon Niveau Hiérarchique' },
            { id: 'wf_dossiers', label: 'Dossiers en Instruction' },
            { id: 'wf_insights', label: "Insights d'Efficacité (Goulots)" }
          ]
        },
        {
          id: 'ORGANIGRAMMES',
          label: 'Organigrammes Dynamiques',
          icon: <Network className="w-4 h-4" />,
          subLabel: 'Démembrements internes (Titre IV)',
          subMenus: [
            { id: 'org_central', label: 'Cabinet & Directions Centrales' },
            { id: 'org_dren', label: 'Directions Régionales (DREN)' },
            { id: 'org_icep', label: 'Inspections ICEP & Établissements' },
            { id: 'org_communes', label: 'Les 256 Communes & Villages Scolaires', badge: '256' },
            { id: 'org_whatif', label: 'Simulateur What-If (Restructuration)' }
          ]
        },
        {
          id: 'GESTION_ARCHIVES',
          label: 'Gestion des Archives Historiques',
          icon: <Archive className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Numérisation, OCR & 1960-2026',
          badge: 6,
          subMenus: [
            { id: 'arch_recherche', label: 'Moteur de Recherche par Mots-clés & Dates' },
            { id: 'arch_series', label: 'Classification Séries Décennales' },
            { id: 'arch_versement', label: 'Numérisation, Versement & OCR' },
            { id: 'arch_registre', label: 'Registre Légal des Actes Scellés WORM' }
          ]
        },
        {
          id: 'DOCUMENTS_CATALOGUE',
          label: 'Catalogue des Documents (400+)',
          icon: <Files className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: '400+ modèles & Éditeur Word Pro',
          badge: 400,
          subMenus: [
            { id: 'doc_400', label: 'Catalogue des 400+ Modèles Homologués', badge: '400+' },
            { id: 'doc_word', label: 'Éditeur Word Républicain (MS Word)' },
            { id: 'doc_maitre', label: 'Formulaires Maître & Sous-Formulaires' },
            { id: 'doc_scelles', label: 'Registre des Paraphes & Sceaux WORM' }
          ]
        },
        {
          id: 'RAPPORTS',
          label: t.reports,
          icon: <FileText className="w-4 h-4 text-emerald-600 font-bold" />,
          subLabel: 'Annuaire Officiel Word, Observatoire IQSE & +50 formats',
          badge: 'Word .docx',
          subMenus: [
            { id: 'rap_campagnes_auto', label: 'Rapports Périodiques & Annuels Auto (Word/PDF)', badge: 'Auto' },
            { id: 'rap_observatoire_qualite', label: 'Observatoire Qualité, Fiabilité & Rapports Croisés', badge: 'Live' },
            { id: 'rap_audit_men', label: 'Audit Ligne à Ligne Rapport Annuel MEN', badge: 'Audit' },
            { id: 'rap_annuaire_word', label: 'Moteur MS Word (.docx Éditable & Collaboratif)', badge: 'Word' },
            { id: 'rap_fiches_collecte', label: 'Fiches & Sous-Formulaires de Collecte (16p)', badge: 'Saisie' },
            { id: 'rap_consolidation_dren', label: 'Consolidation Territoriale (8 DRENs)', badge: 'DREN' },
            { id: 'rap_50', label: '50+ Formats de Rapports Homologués (Titre X)' },
            { id: 'rap_dren', label: 'Rapports Périodiques DREN/DDEN' },
            { id: 'rap_rentree', label: 'Rapports Généraux de Rentrée' }
          ]
        },
        {
          id: 'MESSAGERIE',
          label: 'Messagerie Interne',
          icon: <Mail className="w-4 h-4" />,
          subLabel: 'Instructions & bordereaux',
          badge: 4,
          subMenus: [
            { id: 'msg_instructions', label: 'Instructions Officielles MEN', badge: 2 },
            { id: 'msg_bordereaux', label: 'Bordereaux de Transmission', badge: 2 },
            { id: 'msg_accuses', label: 'Accusés de Réception Certifiés' }
          ]
        },
        {
          id: 'NOTIFICATION_CENTRALE',
          label: 'Notification Centrale & Alertes',
          icon: <Bell className="w-4 h-4 text-rose-600 font-bold" />,
          subLabel: 'Agrégation unifiée & tour de contrôle',
          badge: 7,
          subMenus: [
            { id: 'notif_flux', label: 'Flux des Alertes en Direct', badge: 7 },
            { id: 'notif_regles', label: 'Règles de Regroupement Intelligent' },
            { id: 'notif_acquittement', label: 'Tableau d\'Acquittement & Conformité' }
          ]
        },
        {
          id: 'AGENDA_EVENEMENTIEL',
          label: 'Agenda Événementiel & Télétravail',
          icon: <CalendarDays className="w-4 h-4 text-amber-600 font-bold" />,
          subLabel: 'Examens, réunions, roulement équipes',
          badge: 3,
          subMenus: [
            { id: 'age_agenda', label: 'Calendrier Républicain des Examens' },
            { id: 'age_teletravail', label: 'Demandes de Télétravail' },
            { id: 'age_roulement', label: 'Planning de Roulement Présentiel' }
          ]
        },
        {
          id: 'INTEROPERABILITE',
          label: 'Interopérabilité & API de l\'État',
          icon: <Terminal className="w-4 h-4" />,
          subLabel: 'OpenAPI 3.1, Mairies, Trésor, FP',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 8, 22, 23],
          subMenus: [
            { id: 'api_portail', label: 'Portail OpenAPI 3.1 Officiel' },
            { id: 'api_mairies', label: 'Passerelle Mairies & État Civil' },
            { id: 'api_tresor', label: 'Passerelle Trésor Public' }
          ]
        },
        {
          id: 'INTEROPERABILITE_ETAT',
          label: 'Passerelles d\'État & mTLS',
          icon: <Server className="w-4 h-4 text-teal-600 font-bold" />,
          subLabel: 'RNEC, SIGFIP, Douanes, Santé & CAMES',
          badge: '6 Nœuds',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 8, 22, 23],
          subMenus: [
            { id: 'int_console', label: 'Supervision Télémétrique des Flux' },
            { id: 'int_simulateur', label: 'Simulateur Handshake RNEC/Trésor' },
            { id: 'int_standards', label: 'Spécifications Souveraines' }
          ]
        },
        {
          id: 'MDM',
          label: t.masterDataMDM,
          icon: <Database className="w-4 h-4" />,
          subLabel: 'Unicité absolue & 28 tables',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 3, 4, 8, 22, 23],
          subMenus: [
            { id: 'mdm_tables', label: 'Référentiel des 28 Tables' },
            { id: 'mdm_unicite', label: 'Unicité UEI & Identifiants' },
            { id: 'mdm_doublons', label: 'Détection Doublons & MDM' }
          ]
        },
        {
          id: 'OFFLINE_SYNC',
          label: t.offlineMode,
          icon: <HardDriveDownload className="w-4 h-4" />,
          subLabel: 'File d\'attente & zones blanches',
          subMenus: [
            { id: 'off_queue', label: 'File d\'Attente Locale Hors-Ligne' },
            { id: 'off_zones', label: 'Gestion Zones Blanches du Sahel' },
            { id: 'off_reconcil', label: 'Journal de Réconciliation Réseau' }
          ]
        },
        {
          id: 'ADMIN_PLATEFORME',
          label: 'Administration Centrale & Acteurs',
          icon: <Sliders className="w-4 h-4 text-emerald-700" />,
          subLabel: 'Acteurs, organigramme, droits & textes',
          isSensitive: true,
          allowedNiveaux: [0, 1, 2, 8, 22, 23],
          subMenus: [
            { id: 'adm_gouvernance_organigramme', label: 'Gouvernance Organigramme MEN & Cloisonnement', badge: 'MEN' },
            { id: 'adm_acteurs', label: 'Création & Gestion des Acteurs FP' },
            { id: 'adm_organigramme', label: 'Organigramme & Glisser-Déposer' },
            { id: 'adm_organigramme_dynamique', label: 'Organigramme Dynamique (Attributions Acteurs)' },
            { id: 'adm_integrite_droits', label: 'Vérification Intégrité Droits d\'Accès', badge: 'Audit' },
            { id: 'adm_whatif', label: 'Simulation What-If (Restructuration)' },
            { id: 'adm_conformite_statutaire', label: 'Vérificateur de Conformité Statutaire', badge: '6' },
            { id: 'adm_analytics_directives', label: 'Visualisations & Suivi Directives (Recharts)' },
            { id: 'adm_pilotage_budgetaire', label: 'Pilotage Budgétaire des Réformes (LOLF)' },
            { id: 'adm_veille_prospective', label: 'Veille Stratégique & Prospective PTF (2026-2035)' },
            { id: 'adm_notifications_push', label: 'Notifications Push & Alertes Temps Réel', badge: 'Live' },
            { id: 'adm_droits', label: 'Matrice des Droits & Règles de Cohérence' },
            { id: 'adm_chaines', label: 'Chaînes d\'Approbation Ministérielles' },
            { id: 'adm_textes_versions', label: 'Suivi des Versions des Textes Juridiques' },
            { id: 'adm_audit_log', label: 'Journal Sécurisé d\'Audit WORM' },
            { id: 'adm_conformite', label: 'Audit & Standards Républicains 2026 PTF' },
            { id: 'adm_shortcuts', label: 'Raccourcis Clavier & Touches Globales', badge: 'Touches' }
          ]
        },
        {
          id: 'WORKSPACE',
          label: 'Espace de Travail (Workspace)',
          icon: <Compass className="w-4 h-4 text-amber-600" />,
          subLabel: 'Hiérarchie & 32M+ données territoriales',
          badge: 5,
          subMenus: [
            { id: 'ws_decisions', label: 'Bannette des Décisions en Attente', badge: 5 },
            { id: 'ws_hierarchy', label: 'Organigramme & Démembrements' },
            { id: 'ws_territory', label: 'Explorateur Territorial (32M+)' },
            { id: 'ws_visas', label: 'Historique des Visas Scellés' }
          ]
        },
        {
          id: 'TOOLBOX',
          label: t.toolbox,
          icon: <Briefcase className="w-4 h-4" />,
          subLabel: '32 outils avancés & anticipation S&E',
          badge: 6,
          subMenus: [
            { id: 'tool_24', label: 'Boîte à Outils 24 Éléments' },
            { id: 'tool_anticipation', label: 'Anticipation, Inter-Dir & Intermin.', badge: 'Ops' },
            { id: 'tool_suivi_eval', label: 'Suivi & Évaluation des Opérations', badge: 'S&E' },
            { id: 'tool_indicateurs', label: 'Indicateurs Statistiques 5 Niveaux', badge: 'Stat' },
            { id: 'tool_qr', label: 'Générateur QR Code Sécurisé' },
            { id: 'tool_calc', label: 'Calculateur Ratios Scolaires' }
          ]
        }
      ]
    }
];

const getPoleIcon = (poleId?: CamosPoleId) => {
  switch (poleId) {
    case 'POLE_1_PILOTAGE_PRIMATURE':
      return <Crown className="w-4 h-4" />;
    case 'POLE_2_PLANIFICATION_DEP':
      return <Compass className="w-4 h-4" />;
    case 'POLE_3_FINANCES_DAF':
      return <DollarSign className="w-4 h-4" />;
    case 'POLE_4_PTF_PPP':
      return <Handshake className="w-4 h-4" />;
    case 'POLE_5_RH_CARRIERES':
      return <Users className="w-4 h-4" />;
    case 'POLE_6_TERRITOIRES_URGENCES':
      return <MapPin className="w-4 h-4" />;
    case 'POLE_7_ETABLISSEMENTS_VIE':
      return <GraduationCap className="w-4 h-4" />;
    case 'POLE_8_GOUVERNANCE_ADMIN':
    default:
      return <ShieldCheck className="w-4 h-4" />;
  }
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  activeSubModule,
  onSelectModule,
  currentUser,
  currentLanguage,
  pendingWorkflowsCount,
  onOpenToolbox,
  onOpenUserSettings,
  activeProfile,
  supervisorAllModules: supervisorProp,
  onToggleSupervisorAllModules,
  onOpenRoleSwitcher
}) => {
  const t = TRANSLATIONS[currentLanguage];
  const { currentThemeId, isDarkMode } = useSahelianTheme();
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [internalSupervisor, setInternalSupervisor] = useState(false);
  const supervisorAllModules = supervisorProp !== undefined ? supervisorProp : internalSupervisor;
  const handleToggleSupervisor = () => {
    if (onToggleSupervisorAllModules) {
      onToggleSupervisorAllModules();
    } else {
      setInternalSupervisor(prev => !prev);
    }
  };

  const [selectedPoleId, setSelectedPoleId] = useState<CamosPoleId>(() => getPoleForModule(activeModule).id);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    [activeModule]: true
  });
  const [expandedSubMenus, setExpandedSubMenus] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');

  // Synchroniser automatiquement le pôle actif quand le module change via Ctrl+K, Header ou fil d'Ariane
  useEffect(() => {
    const poleForActive = getPoleForModule(activeModule);
    setSelectedPoleId(poleForActive.id);
    setExpandedModules(prev => ({ ...prev, [activeModule]: true }));
  }, [activeModule]);

  // Favoris persistants dans localStorage
  const [favoriteModules, setFavoriteModules] = useState<ActiveModuleId[]>(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('SIGEA_SIDEBAR_FAVORITES');
        if (saved) return JSON.parse(saved);
      }
    } catch {}
    return ['CAMOS_PRIMATURE', 'DASHBOARD', 'DEP', 'DAF', 'PORTAIL_PTF'];
  });

  const toggleFavoriteModule = (id: ActiveModuleId, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setFavoriteModules(prev => {
      const next = prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id];
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('SIGEA_SIDEBAR_FAVORITES', JSON.stringify(next));
        }
      } catch {}
      return next;
    });
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSubMenuExpand = (subKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedSubMenus(prev => ({ ...prev, [subKey]: !prev[subKey] }));
  };

  const allNavSections = useMemo(
    () => getNavSections(t, pendingWorkflowsCount),
    [t, pendingWorkflowsCount]
  );
  const allFlatItems = useMemo(() => allNavSections.flatMap(sec => sec.items), [allNavSections]);
  const visibleModulesCount = useMemo(
    () =>
      allFlatItems.filter(item =>
        checkModuleAccess(item, currentUser, activeProfile, supervisorAllModules)
      ).length,
    [allFlatItems, currentUser, activeProfile, supervisorAllModules]
  );

  const queryLower = searchQuery.trim().toLowerCase();

  // Calcul des sections visibles selon recherche ou pôle actif
  const activePoleSection =
    allNavSections.find(sec => sec.poleId === selectedPoleId) || allNavSections[0];

  const filteredSections = (queryLower ? allNavSections : [activePoleSection])
    .map(section => {
      const matchPoleTitle = section.sectionTitle.toLowerCase().includes(queryLower);
      const visibleItems = section.items.filter(item => {
        if (!checkModuleAccess(item, currentUser, activeProfile, supervisorAllModules)) return false;
        if (!queryLower) return true;
        if (matchPoleTitle) return true;
        const matchLabel = item.label.toLowerCase().includes(queryLower);
        const matchSub = (item.subLabel || '').toLowerCase().includes(queryLower);
        const matchId = item.id.toLowerCase().includes(queryLower);
        const hierarchy = buildModuleHierarchy(item);
        const matchSubMenus = hierarchy.subModules.some(
          sm =>
            sm.label.toLowerCase().includes(queryLower) ||
            sm.id.toLowerCase().includes(queryLower) ||
            sm.subSubMenus.some(ss => ss.label.toLowerCase().includes(queryLower))
        );
        const matchTools = hierarchy.toolboxSpec.quickTools.some(tool =>
          tool.label.toLowerCase().includes(queryLower)
        );
        return matchLabel || matchSub || matchId || matchSubMenus || matchTools;
      });
      return {
        ...section,
        items: visibleItems
      };
    })
    .filter(sec => sec.items.length > 0);

  const visibleFavorites = favoriteModules
    .map(favId => allFlatItems.find(it => it.id === favId))
    .filter(
      (it): it is NavItem =>
        Boolean(it && checkModuleAccess(it, currentUser, activeProfile, supervisorAllModules))
    );

  // Repli automatique si le module actif n'est plus autorisé dans le profil courant
  useEffect(() => {
    const activeItem = allFlatItems.find(it => it.id === activeModule);
    if (activeItem && !checkModuleAccess(activeItem, currentUser, activeProfile, supervisorAllModules)) {
      const firstAllowed = allFlatItems.find(it =>
        checkModuleAccess(it, currentUser, activeProfile, supervisorAllModules)
      );
      onSelectModule(firstAllowed ? firstAllowed.id : 'WORKSPACE');
    }
  }, [currentUser, activeProfile, supervisorAllModules, activeModule]);

  const isCamosTheme = currentThemeId === 'camos-primature';
  const activePoleIndex = allNavSections.findIndex(s => s.poleId === selectedPoleId) + 1;
  const activePoleTotal = activePoleSection?.items.length || 0;
  const activePoleVisibleCount =
    activePoleSection?.items.filter(it =>
      checkModuleAccess(it, currentUser, activeProfile, supervisorAllModules)
    ).length || 0;

  return (
    <aside
      data-tour="sidebar-nav"
      data-camos-shell="true"
      className="hidden md:flex h-full min-h-0 shrink-0 select-none"
    >
      {/* NIVEAU 1 — RAIL D'ICÔNES PERMANENT 64px (Vert Souverain var(--camos-navy) #064E3B) */}
      <div
        data-camos-rail="true"
        style={{ backgroundColor: 'var(--camos-navy, #064E3B)' }}
        className="w-16 min-w-[64px] max-w-[64px] h-full flex flex-col items-center py-2 px-1.5 border-r border-white/15 text-white shrink-0 z-20"
      >
        {/* Sceau / Raccourci CAMOS Primature */}
        <button
          type="button"
          onClick={() => {
            setSelectedPoleId('POLE_1_PILOTAGE_PRIMATURE');
            setSearchQuery('');
            onSelectModule('CAMOS_PRIMATURE', 'camos_cockpit_3d');
            if (isPanelCollapsed) setIsPanelCollapsed(false);
          }}
          title="CAMOS · Cellule d'Appui Primature (République du Niger)"
          className="w-11 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex flex-col items-center justify-center gap-0.5 mb-2 transition-colors cursor-pointer shrink-0"
        >
          <span className="w-4.5 h-4.5 rounded-md bg-[var(--camos-ochre,#15803D)] text-white flex items-center justify-center shadow-xs">
            <Crown className="w-3 h-3" />
          </span>
          <span className="text-[8px] font-black tracking-wider text-white/95 leading-none">
            CAMOS
          </span>
        </button>

        {/* Les 8 Pôles Métiers Stratégiques */}
        <nav
          aria-label="Pôles Métiers SIGEA"
          className="flex-1 w-full overflow-y-auto no-scrollbar flex flex-col items-center gap-1 py-0.5"
        >
          {allNavSections.map((sec, idx) => {
            const poleId = sec.poleId || 'POLE_1_PILOTAGE_PRIMATURE';
            const isPoleSelected = selectedPoleId === poleId && !queryLower;
            const visibleInPole = sec.items.filter(it =>
              checkModuleAccess(it, currentUser, activeProfile, supervisorAllModules)
            ).length;
            const containsActiveModule = sec.items.some(it => it.id === activeModule);

            return (
              <button
                key={poleId}
                type="button"
                onClick={() => {
                  setSelectedPoleId(poleId);
                  setSearchQuery('');
                  if (isPanelCollapsed) setIsPanelCollapsed(false);
                }}
                aria-current={isPoleSelected ? 'true' : undefined}
                aria-label={`${sec.sectionTitle} (${visibleInPole} sur ${sec.items.length} modules accessibles)`}
                title={`${sec.sectionTitle} (${visibleInPole}/${sec.items.length} modules)`}
                className={`relative w-12 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer shrink-0 ${
                  isPoleSelected
                    ? 'bg-[var(--camos-ochre,#15803D)] text-white shadow-sm ring-1 ring-white/40'
                    : containsActiveModule
                    ? 'bg-white/15 text-emerald-200 hover:bg-white/20'
                    : visibleInPole > 0
                    ? 'text-emerald-50 hover:bg-white/10 hover:text-white'
                    : 'text-emerald-200/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="shrink-0">{getPoleIcon(poleId)}</span>
                <span className="text-[9px] font-mono font-bold leading-none tabular-nums">
                  P{idx + 1}·{visibleInPole}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Utilitaires Bas du Rail */}
        <div className="pt-1.5 mt-1 border-t border-white/15 w-full flex flex-col items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsPanelCollapsed(prev => !prev)}
            aria-expanded={!isPanelCollapsed}
            title={isPanelCollapsed ? 'Déplier le panneau des modules (240px)' : 'Replier le panneau des modules'}
            aria-label={isPanelCollapsed ? 'Déplier le panneau des modules' : 'Replier le panneau des modules'}
            className="w-10 h-8 rounded-lg text-emerald-50 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPanelCollapsed ? (
              <PanelLeft className="w-4 h-4 text-emerald-300" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          {onOpenRoleSwitcher && (
            <button
              type="button"
              onClick={onOpenRoleSwitcher}
              title={`Changer de profil actif (${activeProfile?.shortTitle || currentUser.roleLibelle})`}
              className="w-10 h-7 rounded-lg bg-white/10 hover:bg-[var(--camos-ochre,#15803D)] text-white text-[10px] font-mono font-black flex items-center justify-center transition-colors cursor-pointer tabular-nums"
            >
              N{currentUser.niveau}
            </button>
          )}

          {onOpenToolbox && (
            <button
              type="button"
              onClick={() => onOpenToolbox('MODULE_TOOLS')}
              title="Boîte à Outils Métier & Langues (Alt+B)"
              className="w-10 h-7 rounded-lg text-emerald-50 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
            </button>
          )}

          {onOpenUserSettings && (
            <button
              type="button"
              onClick={onOpenUserSettings}
              title="Paramètres d'accessibilité & Thèmes"
              aria-label="Paramètres d'accessibilité"
              className="w-10 h-7 rounded-lg text-emerald-50 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* NIVEAU 2 — PANNEAU LATÉRAL RÉTRACTABLE 240px (var(--camos-surface) #FFFFFF / Dark #1E293B) */}
      {!isPanelCollapsed && (
        <div
          data-camos-panel="true"
          className="w-60 min-w-[240px] max-w-[240px] h-full min-h-0 flex flex-col bg-[var(--camos-surface)] dark:bg-slate-900 border-r border-[var(--camos-border)] dark:border-slate-700 shadow-[var(--camos-shadow-card)] overflow-hidden transition-all duration-200"
        >
          {/* En-tête du Pôle Actif */}
          <div className="px-2.5 py-2 border-b border-[var(--camos-border)] dark:border-slate-700 bg-[var(--camos-surface)] dark:bg-slate-900 shrink-0 space-y-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--camos-ochre,#15803D)] dark:text-emerald-400 tabular-nums">
                {queryLower ? 'RECHERCHE GLOBALE' : `PÔLE ${activePoleIndex} / 8`}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[var(--camos-bg)] dark:bg-slate-800 border border-[var(--camos-border)] dark:border-slate-700 text-[var(--camos-navy,#064E3B)] dark:text-slate-200 tabular-nums">
                  {visibleModulesCount}/{TOTAL_SIGEA_MODULES_COUNT}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPanelCollapsed(true)}
                  aria-label="Réduire le panneau des modules"
                  title="Réduire le panneau (240px)"
                  className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:text-[var(--camos-navy,#064E3B)] hover:bg-[var(--camos-bg)] dark:hover:bg-slate-800 cursor-pointer"
                >
                  <PanelLeftClose className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="text-[12.5px] font-black text-[var(--camos-navy,#064E3B)] dark:text-white leading-snug">
              {queryLower
                ? 'Résultats multi-pôles'
                : activePoleSection?.sectionTitle.replace(/^\d+\.\s*/, '')}
            </div>

            {/* Interrupteur Mode Superviseur (Tous les modules) */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate">
                <Eye className="w-3.5 h-3.5 text-[var(--camos-navy,#064E3B)] dark:text-emerald-400 shrink-0" />
                <span className="truncate">Mode Superviseur</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={supervisorAllModules}
                onClick={handleToggleSupervisor}
                title="Afficher temporairement l'ensemble des modules quel que soit le profil"
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                  supervisorAllModules ? 'bg-[var(--camos-ochre,#15803D)]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                    supervisorAllModules ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Recherche instantanée dans les modules & pôles */}
          <div className="px-2.5 py-1.5 border-b border-[var(--camos-border)] dark:border-slate-700 bg-[var(--camos-bg)] dark:bg-slate-800/60 shrink-0 space-y-1">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Escape' && searchQuery) {
                    e.stopPropagation();
                    setSearchQuery('');
                  }
                }}
                placeholder="Rechercher un module..."
                aria-label="Rechercher instantanément dans tous les modules SIGEA"
                className="w-full pl-8 pr-7 py-1 bg-[var(--camos-surface)] dark:bg-slate-900 border border-[var(--camos-border)] dark:border-slate-700 rounded-lg text-xs text-[var(--camos-navy,#064E3B)] dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--camos-ochre,#15803D)] font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-2 p-0.5 text-slate-600 hover:text-[var(--camos-navy,#064E3B)] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                  title="Effacer le filtre"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between text-[10.5px] text-slate-600 dark:text-slate-400 px-0.5 tabular-nums">
              {queryLower ? (
                <span className="font-semibold text-[var(--camos-ochre,#15803D)] dark:text-emerald-400">
                  {filteredSections.reduce((a, s) => a + s.items.length, 0)} module(s) trouvé(s)
                </span>
              ) : (
                <span>
                  {activePoleVisibleCount} / {activePoleTotal} modules affichés
                </span>
              )}
              {activeProfile && !supervisorAllModules && !activeProfile.isFullAccess && (
                <button
                  type="button"
                  onClick={handleToggleSupervisor}
                  className="font-semibold text-[var(--camos-navy,#064E3B)] dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  Tout voir
                </button>
              )}
            </div>
          </div>

          {/* Liste des Favoris & Modules du Pôle (Scroll vertical fluide) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-1.5 space-y-2">
            {/* Section Favoris */}
            {visibleFavorites.length > 0 && !queryLower && (
              <div className="p-1.5 rounded-xl bg-[var(--camos-bg)] dark:bg-slate-800/70 border border-[var(--camos-border)] dark:border-slate-700 space-y-1">
                <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[var(--camos-ochre,#15803D)] text-[var(--camos-ochre,#15803D)]" />
                    <span>Favoris ({visibleFavorites.length})</span>
                  </span>
                </div>
                <div className="space-y-0.5">
                  {visibleFavorites.map(favItem => {
                    const isActive = activeModule === favItem.id;
                    return (
                      <div
                        key={`fav-${favItem.id}`}
                        className={`px-1.5 py-1 rounded-lg flex items-center justify-between gap-1 text-xs transition-colors border ${
                          isActive
                            ? 'bg-[#ECFDF5] dark:bg-slate-700 text-[var(--camos-navy,#064E3B)] dark:text-white font-bold border-[var(--camos-ochre,#15803D)]'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-[var(--camos-surface)] dark:hover:bg-slate-800 border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectModule(favItem.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer px-0.5 rounded"
                        >
                          <span className={`shrink-0 ${isActive ? 'text-[var(--camos-ochre,#15803D)]' : 'text-slate-600 dark:text-slate-400'}`}>
                            {favItem.icon}
                          </span>
                          <span className="truncate text-[11.5px] font-semibold">{favItem.label}</span>
                        </button>
                        <button
                          type="button"
                          onClick={e => toggleFavoriteModule(favItem.id, e)}
                          aria-label={`Retirer ${favItem.label} des favoris`}
                          className="p-0.5 text-[var(--camos-ochre,#15803D)] hover:scale-110 transition-transform cursor-pointer shrink-0"
                          title="Retirer des favoris"
                        >
                          <Star className="w-3 h-3 fill-current" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Liste principale des modules */}
            {filteredSections.length === 0 ? (
              <div className="p-3 text-center space-y-2 rounded-xl border border-dashed border-[var(--camos-border)] dark:border-slate-700">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Aucun module accessible dans cette sélection.
                </p>
                {!supervisorAllModules && (
                  <button
                    type="button"
                    onClick={handleToggleSupervisor}
                    className="px-3 py-1.5 rounded-lg bg-[var(--camos-navy,#064E3B)] text-white text-[11px] font-bold hover:bg-[var(--camos-navy-hover,#065F46)] cursor-pointer"
                  >
                    Activer le Mode Superviseur ({TOTAL_SIGEA_MODULES_COUNT})
                  </button>
                )}
              </div>
            ) : (
              filteredSections.map(section => (
                <div key={section.sectionTitle} className="space-y-0.5">
                  {queryLower && (
                    <div className="px-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--camos-ochre,#15803D)] dark:text-emerald-400">
                      {section.sectionTitle}
                    </div>
                  )}

                  {section.items.map(item => {
                    const isActive = activeModule === item.id;
                    const isExpanded = Boolean(expandedModules[item.id]) || isActive || Boolean(queryLower);
                    const isFav = favoriteModules.includes(item.id);
                    const modHierarchy = isExpanded ? buildModuleHierarchy(item) : null;

                    return (
                      <div key={item.id} className="space-y-0.5">
                        <div
                          className={`group/item w-full px-2 py-1 rounded-xl border flex items-start justify-between gap-1 transition-colors ${
                            isActive
                              ? 'bg-[#ECFDF5] dark:bg-slate-800 border-[var(--camos-ochre,#15803D)] text-[var(--camos-navy,#064E3B)] dark:text-white shadow-[var(--camos-shadow-card)]'
                              : 'bg-[var(--camos-surface)] dark:bg-slate-900 border-transparent hover:border-[var(--camos-border)] dark:hover:border-slate-700 hover:bg-[#F0FDF4] dark:hover:bg-slate-800/70 text-[var(--camos-navy,#064E3B)] dark:text-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectModule(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            title={item.subLabel ? `${item.label} — ${item.subLabel}` : item.label}
                            className="flex items-start gap-2 min-w-0 flex-1 text-left cursor-pointer py-0.5 rounded-lg"
                          >
                            <span
                              className={`shrink-0 mt-0.5 ${
                                isActive ? 'text-[var(--camos-ochre,#15803D)]' : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {item.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-1">
                                <span
                                  className={`text-[12px] leading-snug line-clamp-2 flex-1 min-w-0 ${
                                    isActive ? 'font-extrabold text-[var(--camos-navy,#064E3B)] dark:text-white' : 'font-semibold'
                                  }`}
                                >
                                  {item.label}
                                </span>
                                {item.isSensitive && (
                                  <Lock
                                    className={`w-3 h-3 shrink-0 mt-0.5 ${
                                      isActive ? 'text-[var(--camos-ochre,#15803D)]' : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                    aria-label="Accès restreint"
                                  />
                                )}
                              </div>
                              {item.subLabel && (
                                <div className="text-[10.5px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                                  {item.subLabel}
                                </div>
                              )}
                            </div>
                          </button>

                          <div className="flex items-center gap-0.5 shrink-0 mt-0.5">
                            {item.badge !== undefined &&
                              (typeof item.badge === 'number' ? item.badge > 0 : Boolean(item.badge)) && (
                                <span
                                  className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                                    isActive
                                      ? 'bg-[var(--camos-ochre,#15803D)] text-white'
                                      : 'bg-slate-100 dark:bg-slate-800 text-[var(--camos-navy,#064E3B)] dark:text-slate-300'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            <button
                              type="button"
                              onClick={e => toggleFavoriteModule(item.id, e)}
                              aria-pressed={isFav}
                              aria-label={isFav ? `Retirer ${item.label} des favoris` : `Ajouter ${item.label} aux favoris`}
                              className={`p-1 rounded transition-opacity cursor-pointer ${
                                isFav
                                  ? 'text-[var(--camos-ochre,#15803D)] opacity-100'
                                  : 'opacity-0 group-hover/item:opacity-80 focus:opacity-100 hover:!opacity-100 text-slate-500'
                              }`}
                              title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                            >
                              <Star className={`w-3 h-3 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={e => toggleExpand(item.id, e)}
                              aria-expanded={isExpanded}
                              className={`p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-transform cursor-pointer ${
                                isExpanded ? 'rotate-90 text-[var(--camos-ochre,#15803D)]' : 'text-slate-500 dark:text-slate-400'
                              }`}
                              aria-label={`Sous-menus de ${item.label}`}
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Sous-Menus & Sous-Sous-Modules */}
                        {isExpanded && modHierarchy && (
                          <div className="ml-2 p-1 space-y-0.5 rounded-xl bg-[var(--camos-bg)] dark:bg-slate-800/60 border border-[var(--camos-border)] dark:border-slate-700">
                            {modHierarchy.subModules.map((sub, subIdx) => {
                              const isSubActive = activeModule === item.id && activeSubModule === sub.id;
                              const subExpandKey = `${item.id}::${sub.id}`;
                              const isSubExpanded =
                                Boolean(expandedSubMenus[subExpandKey]) ||
                                isSubActive ||
                                (Boolean(queryLower) &&
                                  sub.subSubMenus.some(ss => ss.label.toLowerCase().includes(queryLower)));

                              return (
                                <div key={sub.id} className="space-y-0.5">
                                  <div
                                    className={`text-[11.5px] px-1.5 py-1 rounded-lg border flex items-start justify-between gap-1 transition-colors ${
                                      isSubActive
                                        ? 'bg-[var(--camos-surface)] dark:bg-slate-700 border-[var(--camos-ochre,#15803D)] text-[var(--camos-navy,#064E3B)] dark:text-white font-bold shadow-[var(--camos-shadow-card)]'
                                        : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-[var(--camos-surface)] dark:hover:bg-slate-700/70'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={e => {
                                        e.stopPropagation();
                                        onSelectModule(item.id, sub.id);
                                      }}
                                      aria-current={isSubActive ? 'page' : undefined}
                                      className="leading-snug flex-1 min-w-0 text-left cursor-pointer px-0.5 rounded"
                                    >
                                      <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400 mr-1 tabular-nums">
                                        {subIdx + 1}.
                                      </span>
                                      {sub.label}
                                    </button>
                                    <div className="flex items-center gap-1 shrink-0 mt-0.5">
                                      {sub.badge && (
                                        <span
                                          className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded-md ${
                                            isSubActive
                                              ? 'bg-[var(--camos-ochre,#15803D)] text-white'
                                              : 'bg-slate-200/80 dark:bg-slate-700 text-[var(--camos-navy,#064E3B)] dark:text-slate-200'
                                          }`}
                                        >
                                          {sub.badge}
                                        </span>
                                      )}
                                      {sub.subSubMenus.length > 0 && (
                                        <button
                                          type="button"
                                          onClick={e => toggleSubMenuExpand(subExpandKey, e)}
                                          aria-expanded={isSubExpanded}
                                          aria-label={`Sous-sous-modules de ${sub.label}`}
                                          className="p-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-600 cursor-pointer text-slate-600 dark:text-slate-300"
                                          title="Afficher les sous-sous-modules"
                                        >
                                          <ChevronRight
                                            className={`w-3 h-3 transition-transform ${
                                              isSubExpanded ? 'rotate-90 text-[var(--camos-ochre,#15803D)]' : ''
                                            }`}
                                          />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {isSubExpanded && sub.subSubMenus.length > 0 && (
                                    <div className="pl-3 space-y-0.5">
                                      {sub.subSubMenus.map(ssm => (
                                        <button
                                          key={ssm.id}
                                          type="button"
                                          onClick={e => {
                                            e.stopPropagation();
                                            onSelectModule(item.id, ssm.targetSubModuleId);
                                          }}
                                          className="w-full text-left px-2 py-1 rounded text-[10.5px] leading-snug text-slate-700 dark:text-slate-300 hover:bg-[var(--camos-surface)] dark:hover:bg-slate-700/50 flex items-center justify-between gap-1 cursor-pointer"
                                        >
                                          <span className="flex items-center gap-1 min-w-0 flex-1">
                                            <CornerDownRight className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                                            <span className="truncate">{ssm.label}</span>
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                            {onOpenToolbox && (
                              <div className="pt-1 mt-1 border-t border-[var(--camos-border)] dark:border-slate-700 flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    onSelectModule(item.id);
                                    onOpenToolbox('MODULE_TOOLS');
                                  }}
                                  className="flex-1 min-w-0 px-2 py-1 rounded-md bg-[var(--camos-surface)] dark:bg-slate-900 border border-[var(--camos-border)] dark:border-slate-700 text-[10px] font-bold text-[var(--camos-navy,#064E3B)] dark:text-emerald-300 hover:border-[var(--camos-ochre,#15803D)] flex items-center gap-1 cursor-pointer"
                                >
                                  <Wrench className="w-3 h-3 text-[var(--camos-ochre,#15803D)] shrink-0" />
                                  <span className="truncate">
                                    Outils ({modHierarchy.toolboxSpec.quickTools.length})
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    onOpenToolbox('PERFORMANCE_GLOBALE');
                                  }}
                                  className="px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold text-[#15803D] dark:text-emerald-200 cursor-pointer shrink-0"
                                >
                                  Perf.
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Pied du Panneau Niveau 2 */}
          <div className="shrink-0 border-t border-[var(--camos-border)] dark:border-slate-700 bg-[var(--camos-surface)] dark:bg-slate-900 px-2.5 py-1.5 space-y-1">
            {onOpenToolbox && (
              <button
                type="button"
                onClick={() => onOpenToolbox('MODULE_TOOLS')}
                className="w-full py-1.5 px-2.5 rounded-lg bg-[var(--camos-navy,#064E3B)] hover:bg-[var(--camos-navy-hover,#065F46)] text-white font-bold text-xs flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Wrench className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="truncate">Outils Métier &amp; Langues</span>
                </span>
                <span className="text-[9px] bg-white/15 px-1.5 py-0.2 rounded font-mono text-white shrink-0">
                  Alt+B
                </span>
              </button>
            )}
            <div className="flex items-center justify-between text-[10px] px-0.5 text-slate-600 dark:text-slate-400">
              <span className="font-medium truncate">Zéro Papier · SHA-256</span>
              <span className="font-bold text-[var(--camos-navy,#064E3B)] dark:text-emerald-400 shrink-0">
                CCT V5.0
              </span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
