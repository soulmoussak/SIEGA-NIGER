/**
 * SIGEA-MEN Niger V5.0 - Registre Hiérarchique Unifié (3 Niveaux)
 * Unifie pour chaque Module :
 *  - Tous ses Sous-Modules (Niveau 2)
 *  - Tous ses Sous-Sous-Modules (Niveau 3 : Écrans, Formulaires, Registres, Circuits, Rapports)
 *  - Toutes ses Commandes Directes & Exports
 *  - Toutes ses Fonctionnalités & Options Avancées (y compris transversales hors-tableaux de bord)
 *  - Toutes ses Boîtes à Outils (Toolboxes) & Outils Associés
 */

import { ActiveModuleId, NavItem, NavSection, SubMenuItem } from '../components/layout/Sidebar';
import { getToolsForModule, ModuleProfessionalToolsSpec } from './pedagogicalNationalLanguages';
import { getSpecificationForModule } from './moduleDetailedSpecifications';

export type SubSubActionType = 'VUE' | 'FORMULAIRE' | 'REGISTRE' | 'WORKFLOW' | 'RAPPORT' | 'OUTIL';

export interface SubSubMenuItem {
  id: string;
  label: string;
  targetSubModuleId: string;
  actionType: SubSubActionType;
  badge?: string;
  description?: string;
}

export interface ModuleCommandItem {
  id: string;
  label: string;
  category: 'EXPORT' | 'OPERATION' | 'AUDIT' | 'SECURITY' | 'SPEC';
  description: string;
  badge?: string;
  shortcut?: string;
  actionKey:
    | 'EXPORT_PDF_INSTANT'
    | 'EXPORT_PDF_DOSSIER'
    | 'EXPORT_EXCEL'
    | 'EXPORT_CSV'
    | 'EXPORT_NORMES_PDF'
    | 'EXPORT_SE_PDF'
    | 'EXPORT_INDICS_XLSX'
    | 'PRINT_A4'
    | 'OPEN_SPECS_18';
}

export interface ModuleAdvancedOption {
  id: string;
  label: string;
  category: 'ANALYSE_TRANSVERSALE' | 'GOUVERNANCE' | 'ERGONOMIE_TERRAIN';
  description: string;
  badge?: string;
  actionKey:
    | 'COCKPIT_PERFORMANCE'
    | 'COCKPIT_PREDICTIVE'
    | 'TOOLBOX_OPERATIONS'
    | 'TOOLBOX_INDICATEURS'
    | 'TOOLBOX_SPECS'
    | 'INTERCONNECTION'
    | 'DELEGATIONS'
    | 'SNAPSHOT'
    | 'FOCUS_IA'
    | 'VOICE'
    | 'HIGH_CONTRAST'
    | 'FULLSCREEN'
    | 'OFFLINE_SIM'
    | 'USER_SETTINGS';
}

export interface EnrichedSubMenu extends SubMenuItem {
  subSubMenus: SubSubMenuItem[];
}

export interface ModuleFullHierarchy {
  moduleId: ActiveModuleId;
  item: NavItem;
  subModules: EnrichedSubMenu[];
  commands: ModuleCommandItem[];
  advancedOptions: ModuleAdvancedOption[];
  specCommands: { id: string; libelle: string; droitRequis: string; effets: string }[];
  toolboxSpec: ModuleProfessionalToolsSpec;
}

const CURATED_SUB_SUB_MENUS: Record<string, Omit<SubSubMenuItem, 'targetSubModuleId'>[]> = {
  // Pilotage & Tableaux de Bord
  dash_kpi: [
    { id: 'dash_kpi_global', label: 'Indice de Performance Globale (Finance·RH·Pédagogie)', actionType: 'VUE', badge: 'Transversal' },
    { id: 'dash_kpi_pred', label: 'Système d’Alerte Prédictive (Abandon & Infra)', actionType: 'OUTIL', badge: 'IA Prédictive' },
    { id: 'dash_kpi_ratios', label: 'Tableau Comparatif Ratios CCT par DREN', actionType: 'REGISTRE' },
    { id: 'dash_kpi_export', label: 'Bulletin Synthétique Conseil de Cabinet (PDF)', actionType: 'RAPPORT' }
  ],
  dash_map: [
    { id: 'dash_map_8dren', label: 'Répartition des 8 Académies / DREN', actionType: 'VUE' },
    { id: 'dash_map_paillotes', label: 'Zones Prioritaires Zéro Paillote & WASH', actionType: 'REGISTRE' },
    { id: 'dash_map_enclave', label: 'Cartographie Écoles Rurales & Zones Blanches', actionType: 'VUE' }
  ],
  dash_alerts: [
    { id: 'dash_al_aband', label: 'Alertes Décrochage & Rétention Filles', actionType: 'WORKFLOW', badge: 'Critique' },
    { id: 'dash_al_infra', label: 'Alertes Surcharge Salles & Bâtiments Sinistrés', actionType: 'REGISTRE' },
    { id: 'dash_al_securite', label: 'Remontées Sécuritaires & Fermetures d’Écoles', actionType: 'WORKFLOW' }
  ],
  dash_indicateurs_etendus: [
    { id: 'dash_ind_n1', label: 'Niveau 1 : Cabinet & Secrétariat Général', actionType: 'VUE' },
    { id: 'dash_ind_n2', label: 'Niveau 2 : 9 Directions Centrales Sectorielles', actionType: 'VUE' },
    { id: 'dash_ind_n3', label: 'Niveau 3 & 4 : 8 DREN, DDEP & ICEP', actionType: 'REGISTRE' },
    { id: 'dash_ind_n5', label: 'Niveau 5 : Établissements, Communes & Villages', actionType: 'REGISTRE' }
  ],
  dash_operations_se: [
    { id: 'dash_ops_j7', label: 'Activités Suivantes & Échéances J+7 / J+30', actionType: 'WORKFLOW' },
    { id: 'dash_ops_interdir', label: 'Flux & Rapports Inter-Directions MEN', actionType: 'WORKFLOW' },
    { id: 'dash_ops_intermin', label: 'Opérations Conjointes Interministérielles', actionType: 'WORKFLOW' },
    { id: 'dash_ops_me', label: 'Matrice Suivi & Évaluation (Score Qualité S&E)', actionType: 'RAPPORT' }
  ],
  tdb_consolide: [
    { id: 'tdb_cons_perf', label: 'Performance Globale Multi-Modules', actionType: 'VUE', badge: 'IQSE' },
    { id: 'tdb_cons_pred', label: 'Prévisions Abandon & Infrastructures (6-12 mois)', actionType: 'OUTIL' },
    { id: 'tdb_cons_arb', label: 'Décisions & Arbitrages Exécutifs Actifs', actionType: 'WORKFLOW' }
  ],
  tdb_reporting_dren: [
    { id: 'tdb_rep_fiche', label: 'Consolidation Mensuelle des 8 DREN', actionType: 'REGISTRE' },
    { id: 'tdb_rep_pdf', label: 'Générateur Rapport National Certifié PDF', actionType: 'RAPPORT', badge: 'PDF' },
    { id: 'tdb_rep_xlsx', label: 'Export Tableur Multi-Régions (.xlsx)', actionType: 'RAPPORT' }
  ],

  // Gouvernance Territoriale (Cabinet -> Villages)
  terr_chaine: [
    { id: 'terr_c_central', label: 'Organes Centraux, Cabinet, SG & IGE', actionType: 'VUE' },
    { id: 'terr_c_reg', label: '8 DREN, 67 DDEP & Inspections Pédagogiques', actionType: 'REGISTRE' },
    { id: 'terr_c_comm', label: '266 Communes, Secteurs & CGDES', actionType: 'REGISTRE' }
  ],
  terr_villages: [
    { id: 'terr_v_ecoles', label: 'Annuaire Écoles de Villages, Hameaux & Campements', actionType: 'REGISTRE' },
    { id: 'terr_v_nomades', label: 'Écoles Nomades & Zones Pastorales (Nord/Est)', actionType: 'VUE' },
    { id: 'terr_v_gps', label: 'Géolocalisation & Couverture Réseau/Solaire', actionType: 'OUTIL' }
  ],
  terr_fiche30: [
    { id: 'terr_f30_id', label: 'Bloc 1 : Identité Administrative, GPS & Rattachement', actionType: 'FORMULAIRE', badge: 'Champs 1-10' },
    { id: 'terr_f30_eff', label: 'Bloc 2 : Effectifs Élèves/Filles, Enseignants & Langues', actionType: 'FORMULAIRE', badge: 'Champs 11-20' },
    { id: 'terr_f30_infra', label: 'Bloc 3 : Bâtiments, WASH, Cantine, Risques & Visas', actionType: 'FORMULAIRE', badge: 'Champs 21-30' }
  ],

  // Urgences Humanitaires & Zones Sinistrées
  urg_temps_reel: [
    { id: 'urg_tr_conflit', label: 'Carte Temps Réel Écoles en Zone de Conflit', actionType: 'VUE', badge: 'Direct' },
    { id: 'urg_tr_sinistre', label: 'Suivi Inondations, Incendies Paillotes & Catastrophes', actionType: 'REGISTRE' },
    { id: 'urg_tr_alerte', label: 'Journal d’Incidents & Fermetures Temporaires', actionType: 'WORKFLOW' }
  ],
  urg_infra_kits: [
    { id: 'urg_ik_fiche', label: 'Fiche Constat Dégâts Infrastructures & Bâtiments', actionType: 'FORMULAIRE' },
    { id: 'urg_ik_profs', label: 'Statut Enseignants Déplacés & Primes Risque', actionType: 'FORMULAIRE' },
    { id: 'urg_ik_kits', label: 'Dotation Kits d’Urgence, Tentes ETA 72m² & WASH', actionType: 'WORKFLOW', badge: 'Kits ESU' }
  ],
  urg_transfert_ss: [
    { id: 'urg_ts_maspfpe', label: 'Fiche Structurée Transfert Action Sociale (MASPFPE)', actionType: 'FORMULAIRE', badge: 'Social' },
    { id: 'urg_ts_msp', label: 'Fiche Structurée Référencement Santé / Nutrition (MSP)', actionType: 'FORMULAIRE', badge: 'Santé' },
    { id: 'urg_ts_suivi', label: 'Accusés de Prise en Charge & Bordereaux PDF', actionType: 'RAPPORT' }
  ],

  // Réfugiés & PDI
  esu_accueil_pdi: [
    { id: 'esu_nim', label: 'Attribution NIM Provisoire (Sans Acte de Naissance)', actionType: 'FORMULAIRE', badge: 'NIM' },
    { id: 'esu_equiv', label: 'Test de Positionnement & Équivalences Régionales', actionType: 'OUTIL' },
    { id: 'esu_passerelles', label: 'Centres ETAPE, Classes Passerelles & AENF', actionType: 'REGISTRE' }
  ],
  esu_examens_pdi: [
    { id: 'esu_ex_cfepd', label: 'Dérogations Candidatures CFEPD, BEPC & BAC', actionType: 'WORKFLOW' },
    { id: 'esu_ex_centres', label: 'Centres Spéciaux d’Examens Sites PDI / Camps', actionType: 'REGISTRE' }
  ],

  // Référencement Interministériel
  ref_social_sante: [
    { id: 'ref_ss_fiche', label: 'Émission Fiche Transfert Vulnérable (Social/Santé)', actionType: 'FORMULAIRE', badge: '26 Champs' },
    { id: 'ref_ss_criteres', label: 'Grille de Prérogatives & Urgence 24h', actionType: 'VUE' },
    { id: 'ref_ss_bordereau', label: 'Bordereau Officiel Scellé SHA-256', actionType: 'RAPPORT' }
  ],
  ref_matrice_7min: [
    { id: 'ref_m_mesrit', label: 'MESRIT (Supérieur) & MEFTP (Formation Prof.)', actionType: 'REGISTRE' },
    { id: 'ref_m_int', label: 'Intérieur (État Civil), Action Sociale & Santé', actionType: 'REGISTRE' },
    { id: 'ref_m_dev', label: 'Développement Communautaire & Jeunesse/Sports', actionType: 'REGISTRE' }
  ],

  // Établissements & Personnels
  etab_fiches: [
    { id: 'etab_f_identite', label: 'Signalétique INE, GPS, Arrêté de Création & Cycle', actionType: 'REGISTRE' },
    { id: 'etab_f_edit', label: 'Formulaire d’Enrôlement / Mise à Jour Établissement', actionType: 'FORMULAIRE' },
    { id: 'etab_f_qr', label: 'Fiche Signalétique Homologuée QR Code', actionType: 'RAPPORT' }
  ],
  etab_classes: [
    { id: 'etab_cl_struct', label: 'Structure Pédagogique & Divisions (CI à Tle)', actionType: 'REGISTRE' },
    { id: 'etab_cl_ratio', label: 'Contrôle Ratios Élèves/Classe & Manuels', actionType: 'OUTIL' }
  ],
  drh_mouvements: [
    { id: 'drh_mv_dem', label: 'Saisie Demandes Affectation, Permutation & Détachement', actionType: 'FORMULAIRE' },
    { id: 'drh_mv_bar', label: 'Calculateur Barème Objectif & Zone Enclavée', actionType: 'OUTIL' },
    { id: 'drh_mv_pv', label: 'Procès-Verbaux de Prise de Service Numérisés', actionType: 'RAPPORT' }
  ],
  daf_budget: [
    { id: 'daf_bg_lolf', label: 'Crédits Programmes LOLF (021 / 022 / 023)', actionType: 'REGISTRE' },
    { id: 'daf_bg_eng', label: 'Chaîne Engagement → Liquidation → Ordonnancement', actionType: 'WORKFLOW' },
    { id: 'daf_bg_exec', label: 'Tableau d’Exécution Financière & Écarts', actionType: 'RAPPORT' }
  ],
  dep_stats: [
    { id: 'dep_st_ann', label: 'Annuaire Statistique National (TBS, TNS, Achèvement)', actionType: 'REGISTRE' },
    { id: 'dep_st_odd4', label: 'Suivi ODD 4 & Plan Sectoriel de l’Éducation', actionType: 'VUE' },
    { id: 'dep_st_pred', label: 'Projections Démographiques & Besoins Classes', actionType: 'OUTIL' }
  ],
  reg_parapheur: [
    { id: 'reg_p_signature', label: 'Parapheur Signature Hybride & Sceau de Chancellerie', actionType: 'WORKFLOW', badge: 'AES-256' },
    { id: 'reg_p_visa', label: 'Vérificateur Automatique des Visas Juridiques', actionType: 'OUTIL' },
    { id: 'reg_p_archive', label: 'Registre Inaltérable WORM des Actes Publiés', actionType: 'REGISTRE' }
  ],

  // CAMOS Primature eGov 3D
  camos_cockpit_3d: [
    { id: 'camos_3d_scene', label: 'Scène Architecturale 3D (Architecture · Perf · Flux)', actionType: 'VUE', badge: 'Three.js 3D' },
    { id: 'camos_3d_cascade', label: 'Cascade Institutionnelle 6 Échelons', actionType: 'VUE' },
    { id: 'camos_3d_pdf', label: 'Synthèse Exécutive Primature Certifiée (PDF)', actionType: 'RAPPORT', badge: 'PDF' }
  ],
  camos_acteurs_defis: [
    { id: 'camos_act_scorecard', label: 'Scorecard Performance Globale des 18 Acteurs', actionType: 'VUE', badge: 'Live' },
    { id: 'camos_act_defis', label: 'Registre Défis Majeurs & Goulots par Acteur', actionType: 'REGISTRE', badge: 'Défis' },
    { id: 'camos_act_solutions', label: 'Solutions Proposées, Suivi & Avancement (%)', actionType: 'WORKFLOW', badge: 'Solutions' }
  ],
  camos_gouvernance_echanges: [
    { id: 'camos_gouv_organs', label: '4 Organes Statutaires (COPIL, CTNC, RSC, Conf. Budg.)', actionType: 'VUE', badge: 'Statutaire' },
    { id: 'camos_gouv_arbitrage', label: 'Simulateur Arbitrage Budgétaire N+1 (8 DREN)', actionType: 'OUTIL', badge: 'N+1' },
    { id: 'camos_gouv_protocoles', label: 'Salle d’Échanges & Signature Protocoles Intermin.', actionType: 'WORKFLOW', badge: 'Visas' }
  ],
  camos_interop_eportail: [
    { id: 'camos_int_sigea', label: 'Passerelles Temps Réel SIGEA & Systèmes Interministériels', actionType: 'OUTIL', badge: 'Live API' },
    { id: 'camos_int_eportail', label: 'Formulaires Adaptatifs e-Portail (Sous-Entités Hors-Ligne)', actionType: 'FORMULAIRE', badge: 'e-Portail' },
    { id: 'camos_int_bordereaux', label: 'Contrôle & Intégration Bordereaux WORM aux KPIs', actionType: 'WORKFLOW' }
  ],
  camos_dialogue_acteurs: [
    { id: 'camos_dlg_radar', label: 'Radar Proactif Anomalies & Relances en 1 Clic', actionType: 'OUTIL', badge: 'Smart' },
    { id: 'camos_dlg_demandes', label: 'Demandes d’Informations Multi-Acteurs (+ Messagerie)', actionType: 'WORKFLOW' },
    { id: 'camos_dlg_suggestions', label: 'Boîte à Suggestions Co-Construite & Conversion eGov', actionType: 'FORMULAIRE', badge: 'Co-Action' }
  ],
  camos_ministeres_psef: [
    { id: 'camos_min_men', label: 'MEN / Éducation de Base & CNAFA / ENI', actionType: 'REGISTRE' },
    { id: 'camos_min_mesrit', label: 'MESRI/T : LMD, UNN, 4 Écoles Ingénieurs & 26 Projets', actionType: 'REGISTRE' },
    { id: 'camos_min_trans', label: 'MJCAS, MFPTE (Contractuels/Solde) & Finances BCEAO', actionType: 'REGISTRE' }
  ],
  camos_fcse_bailleurs: [
    { id: 'camos_fcse_pot', label: 'Pot Mutualisé 8 Bailleurs PTF & Conditionnalité 75%', actionType: 'VUE' },
    { id: 'camos_fcse_audits', label: '5 Mécanismes d\'Audit, RSF BCEAO & Inéligibilités', actionType: 'REGISTRE', badge: 'Fiduciaire' }
  ],
  camos_anfict_cgdes: [
    { id: 'camos_anf_per', label: 'Clés Péréquation ANFICT (45/28/17/10) & Normes 63m²', actionType: 'OUTIL' },
    { id: 'camos_anf_vil', label: 'Registre Dernier Kilomètre Villages & Subventions CGDES', actionType: 'FORMULAIRE', badge: 'Villages' }
  ],
  camos_marches_approbations: [
    { id: 'camos_mar_sigmap', label: 'Chaîne Validation SIGMAP/ARCOP & ANO PTF (5 Étapes)', actionType: 'WORKFLOW', badge: 'eGov' },
    { id: 'camos_mar_new', label: 'Soumission Nouveau Dossier Délégation / Marché', actionType: 'FORMULAIRE' }
  ],
  camos_kpi_360: [
    { id: 'camos_kpi_mat', label: 'Matrice Unifiée KPIs Inter-Modules (Tous Niveaux)', actionType: 'VUE', badge: '360°' },
    { id: 'camos_kpi_xls', label: 'Extraction Excel Multi-Onglets Primature (.xlsx)', actionType: 'RAPPORT' }
  ],
  camos_meal_apprentissage: [
    { id: 'camos_meal_etat', label: 'Volet A : Leçons Apprises Ministères, État & DREN', actionType: 'REGISTRE', badge: 'État' },
    { id: 'camos_meal_ptf', label: 'Volet B : Leçons Apprises Partenaires PTF / FCSE', actionType: 'REGISTRE', badge: 'PTF' }
  ]
};

const CORE_COMMANDS: ModuleCommandItem[] = [
  {
    id: 'cmd_export_pdf_instant',
    label: 'Extraire la Vue en PDF Certifié MEN',
    category: 'EXPORT',
    description: 'Capture automatique des tableaux et indicateurs actifs avec Sceau d’État & Hash SHA-256.',
    badge: 'PDF WORM',
    actionKey: 'EXPORT_PDF_INSTANT'
  },
  {
    id: 'cmd_export_excel',
    label: 'Exporter les Données en Excel (.xlsx)',
    category: 'EXPORT',
    description: 'Génération immédiate du classeur Microsoft Excel pour les tableaux de la vue active.',
    badge: '.XLSX',
    actionKey: 'EXPORT_EXCEL'
  },
  {
    id: 'cmd_export_csv',
    label: 'Exporter en CSV Standard UEMOA (;)',
    category: 'EXPORT',
    description: 'Export UTF-8 avec BOM compatible Excel francophone et outils statistiques.',
    badge: '.CSV',
    actionKey: 'EXPORT_CSV'
  },
  {
    id: 'cmd_export_pdf_dossier',
    label: 'Générer le Dossier de Synthèse Officiel',
    category: 'EXPORT',
    description: 'Rapport complet contextualisé de la direction ou du module courant.',
    badge: 'Chancellerie',
    actionKey: 'EXPORT_PDF_DOSSIER'
  },
  {
    id: 'cmd_export_se_pdf',
    label: 'Exporter la Matrice Suivi & Évaluation (PDF)',
    category: 'AUDIT',
    description: 'Bilan complet des opérations, taux d’exécution et scores qualité S&E.',
    badge: 'S&E',
    actionKey: 'EXPORT_SE_PDF'
  },
  {
    id: 'cmd_export_indics_xlsx',
    label: 'Exporter Indicateurs 5 Niveaux (.xlsx)',
    category: 'AUDIT',
    description: 'Référentiel complet du Cabinet Ministériel jusqu’aux écoles de villages.',
    badge: '5 Niveaux',
    actionKey: 'EXPORT_INDICS_XLSX'
  },
  {
    id: 'cmd_export_normes_pdf',
    label: 'Télécharger le Recueil Normes & Ratios CCT',
    category: 'SPEC',
    description: 'Document normatif officiel des seuils UNESCO/MEN (Loi 98-12).',
    badge: 'CCT V5.0',
    actionKey: 'EXPORT_NORMES_PDF'
  },
  {
    id: 'cmd_open_specs_18',
    label: 'Consulter & Auditer les Spécifications (18 Axes)',
    category: 'SPEC',
    description: 'Matrice RACI, modèle de données, règles de gestion, API & tests d’acceptation.',
    badge: '18 Axes',
    actionKey: 'OPEN_SPECS_18'
  },
  {
    id: 'cmd_print_a4',
    label: 'Impression Officielle Mise en Page A4',
    category: 'OPERATION',
    description: 'Lancer l’impression propre du document ou tableau en cours.',
    shortcut: 'Ctrl+P',
    actionKey: 'PRINT_A4'
  }
];

const CORE_ADVANCED_OPTIONS: ModuleAdvancedOption[] = [
  {
    id: 'opt_perf_globale',
    label: 'Indice de Performance Globale (Finance · RH · Pédagogie)',
    category: 'ANALYSE_TRANSVERSALE',
    description: 'Synthèse exécutive croisée avec pondération dynamique accessible depuis tout module.',
    badge: 'Cross-Modules',
    actionKey: 'COCKPIT_PERFORMANCE'
  },
  {
    id: 'opt_alerte_pred',
    label: 'Système d’Alerte Prédictive (Abandon & Infrastructures)',
    category: 'ANALYSE_TRANSVERSALE',
    description: 'Modélisation prévisionnelle 3-12 mois des risques d’abandon et déficits de classes.',
    badge: 'IA Prédictive',
    actionKey: 'COCKPIT_PREDICTIVE'
  },
  {
    id: 'opt_operations_se',
    label: 'Console Anticipation, Inter-Directions, Interministériel & S&E',
    category: 'ANALYSE_TRANSVERSALE',
    description: 'Tâches J+7/J+30, échanges entre directions, opérations d’État et matrice S&E.',
    badge: 'S&E Complet',
    actionKey: 'TOOLBOX_OPERATIONS'
  },
  {
    id: 'opt_indic_5',
    label: 'Indicateurs Statistiques Étendus (5 Niveaux État → Villages)',
    category: 'ANALYSE_TRANSVERSALE',
    description: 'Consultation des indicateurs fiabilisés du Cabinet Ministériel aux écoles rurales.',
    badge: '5 Niveaux',
    actionKey: 'TOOLBOX_INDICATEURS'
  },
  {
    id: 'opt_interconnexion',
    label: 'Cartographie Inter-Acteurs & Flux Hiérarchiques (23 Niveaux)',
    category: 'GOUVERNANCE',
    description: 'Visualiser les circuits d’information entre Cabinet, DREN, ICEP et Établissements.',
    actionKey: 'INTERCONNECTION'
  },
  {
    id: 'opt_delegations',
    label: 'Console des Délégations de Signature & Intérims',
    category: 'GOUVERNANCE',
    description: 'Gérer les délégations accordées et reçues sous contrôle RBAC.',
    actionKey: 'DELEGATIONS'
  },
  {
    id: 'opt_snapshot',
    label: 'Snapshot & Archivage Intègre WORM SHA-256',
    category: 'GOUVERNANCE',
    description: 'Créer ou restaurer une sauvegarde horodatée des données locales et registres.',
    actionKey: 'SNAPSHOT'
  },
  {
    id: 'opt_focus_ia',
    label: 'Mode Focus IA (Allègement Cognitif)',
    category: 'ERGONOMIE_TERRAIN',
    description: 'Masque les éléments périphériques pour concentrer l’espace sur la saisie métier.',
    badge: 'Alt+F',
    actionKey: 'FOCUS_IA'
  },
  {
    id: 'opt_voice',
    label: 'Saisie Vocale Mains Libres Terrain',
    category: 'ERGONOMIE_TERRAIN',
    description: 'Dicter vos rapports et champs de formulaires directement sur le terrain.',
    badge: 'Alt+V',
    actionKey: 'VOICE'
  },
  {
    id: 'opt_high_contrast',
    label: 'Mode Contraste Plein Soleil (WCAG AAA)',
    category: 'ERGONOMIE_TERRAIN',
    description: 'Affichage noir sur blanc pur optimisé pour l’utilisation en extérieur au Sahel.',
    actionKey: 'HIGH_CONTRAST'
  },
  {
    id: 'opt_fullscreen',
    label: 'Mode Plein Écran Étendu',
    category: 'ERGONOMIE_TERRAIN',
    description: 'Étend la zone de travail à 100% de l’écran.',
    actionKey: 'FULLSCREEN'
  },
  {
    id: 'opt_user_settings',
    label: 'Paramètres Utilisateur, Thèmes OS & Police Dyslexie',
    category: 'ERGONOMIE_TERRAIN',
    description: 'Synchronisation thème OS Windows, OpenDyslexic et préférences d’affichage.',
    badge: 'Ctrl+,',
    actionKey: 'USER_SETTINGS'
  }
];

function buildDefaultSubSubMenus(sub: SubMenuItem, moduleLabel: string): SubSubMenuItem[] {
  const curated = CURATED_SUB_SUB_MENUS[sub.id];
  if (curated && curated.length > 0) {
    return curated.map(c => ({ ...c, targetSubModuleId: sub.id }));
  }

  const cleanSubLabel = sub.label.replace(/\s*\(.*?\)\s*/g, '').trim();
  return [
    {
      id: `${sub.id}_registre`,
      label: `Registre & Consultation · ${cleanSubLabel}`,
      targetSubModuleId: sub.id,
      actionType: 'REGISTRE',
      description: `Vue tabulaire filtrable et recherche instantanée pour ${moduleLabel}.`
    },
    {
      id: `${sub.id}_saisie`,
      label: `Fiche de Saisie Complète · ${cleanSubLabel}`,
      targetSubModuleId: sub.id,
      actionType: 'FORMULAIRE',
      badge: 'Formulaire',
      description: `Création, mise à jour et validation des champs réglementaires.`
    },
    {
      id: `${sub.id}_workflow`,
      label: `Circuit Hiérarchique & Visas WORM`,
      targetSubModuleId: sub.id,
      actionType: 'WORKFLOW',
      description: `Suivi des approbations, relances et traçabilité SHA-256.`
    },
    {
      id: `${sub.id}_rapport`,
      label: `Rapport Officiel PDF & Export Tableur`,
      targetSubModuleId: sub.id,
      actionType: 'RAPPORT',
      badge: 'PDF/XLSX',
      description: `Édition certifiée et extraction Excel/CSV de la vue.`
    }
  ];
}

const hierarchyCache = new Map<string, ModuleFullHierarchy>();

export function buildModuleHierarchy(item: NavItem): ModuleFullHierarchy {
  const cacheKey = `${item.id}_${item.subMenus?.length || 0}`;
  const cached = hierarchyCache.get(cacheKey);
  if (cached) return cached;

  const baseSubMenus: SubMenuItem[] =
    item.subMenus && item.subMenus.length > 0
      ? item.subMenus
      : [
          { id: 'overview', label: 'Vue Générale & Registres' },
          { id: 'operations', label: 'Opérations & Saisie' },
          { id: 'reports', label: 'Rapports & Certifications' }
        ];

  const spec = getSpecificationForModule(item.id);
  const toolboxSpec = getToolsForModule(item.id);

  const subModules: EnrichedSubMenu[] = baseSubMenus.map((sub, idx) => {
    const subSubMenus = buildDefaultSubSubMenus(sub, item.label);
    // Compléter éventuellement avec les vues/formulaires issus des spécifications 18 axes pour le 1er sous-menu
    if (idx === 0 && !CURATED_SUB_SUB_MENUS[sub.id] && spec.formulaires?.length > 0) {
      const frm = spec.formulaires[0];
      if (frm && !subSubMenus.some(s => s.id === frm.id)) {
        subSubMenus.splice(1, 0, {
          id: `${sub.id}_${frm.id}`,
          label: `${frm.titre} (${frm.champs.length} champs)`,
          targetSubModuleId: sub.id,
          actionType: 'FORMULAIRE',
          badge: frm.id
        });
      }
    }
    return {
      ...sub,
      subSubMenus
    };
  });

  const specCommands = (spec.commandes || []).map(c => ({
    id: c.id,
    libelle: c.libelle,
    droitRequis: c.droitRequis,
    effets: c.effets
  }));

  const hierarchy: ModuleFullHierarchy = {
    moduleId: item.id,
    item,
    subModules,
    commands: CORE_COMMANDS,
    advancedOptions: CORE_ADVANCED_OPTIONS,
    specCommands,
    toolboxSpec
  };

  hierarchyCache.set(cacheKey, hierarchy);
  return hierarchy;
}

export interface EnrichedNavSection {
  sectionTitle: string;
  modules: ModuleFullHierarchy[];
}

export function getAllEnrichedNavSections(sections: NavSection[]): EnrichedNavSection[] {
  return sections.map(sec => ({
    sectionTitle: sec.sectionTitle,
    modules: sec.items.map(item => buildModuleHierarchy(item))
  }));
}
