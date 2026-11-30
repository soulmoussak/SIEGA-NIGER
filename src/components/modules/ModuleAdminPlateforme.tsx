/**
 * SIGEA-MEN Niger - Module Administrateur Central de la Plateforme & Gouvernance Républicaine
 * Conforme au Titre II (Organigramme & Acteurs), Titre IV (Structures), Titre VII (Gouvernance),
 * et aux règles de la Fonction Publique Nigérienne (Loi 2007-26, Décret organisation MEN, Arrêté 0117/MEN).
 * 
 * Inclus :
 * 1. Moteur de règles pour valider automatiquement la cohérence des droits d'accès selon le rang et les textes juridiques.
 * 2. Visualisation dynamique type arbre hiérarchique avec glisser-déposer (Drag & Drop) des structures.
 * 3. Export PDF structuré conforme aux normes administratives républicaines en vigueur.
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Sliders, 
  Users, 
  UserPlus, 
  Building2, 
  Key, 
  Award, 
  FileCheck2, 
  Scale, 
  GitBranch, 
  AlertTriangle, 
  AlertCircle,
  CheckCircle2, 
  Search, 
  ArrowRight, 
  Lock, 
  Unlock, 
  Eye, 
  Edit3, 
  Network, 
  Download, 
  Printer, 
  RefreshCw, 
  X, 
  Check, 
  Landmark, 
  ShieldAlert, 
  Sparkles, 
  AlertOctagon,
  ShieldCheck,
  Briefcase,
  Layers,
  ChevronRight,
  ChevronDown,
  Clock,
  Send,
  HelpCircle,
  Move,
  FileText,
  FolderTree,
  Wrench,
  CheckSquare,
  History,
  FilePlus2,
  Diff,
  Shield,
  BookOpen,
  HardDriveDownload,
  TrendingUp,
  GitMerge,
  Bell,
  BellRing,
  DollarSign,
  Compass,
  Radio,
  SendHorizontal,
  CheckCircle,
  ExternalLink,
  Play,
  Keyboard
} from 'lucide-react';
import { ShortcutManagerPanel } from '../admin/ShortcutManagerPanel';
import { StatutoryComplianceChecker } from './StatutoryComplianceChecker';
import { DirectivesAndComplianceVisualizations } from './DirectivesAndComplianceVisualizations';
import { OrganigrammeWhatIfSimulator } from './OrganigrammeWhatIfSimulator';
import { ModulePilotageBudgetaireReformes } from './ModulePilotageBudgetaireReformes';
import { ModuleVeilleProspective } from './ModuleVeilleProspective';
import { DataSnapshotManager } from '../admin/DataSnapshotManager';
import { AuditTableauDeBordNationalScript } from '../admin/AuditTableauDeBordNationalScript';
import { OutilVerificationIntegriteDroits } from '../admin/OutilVerificationIntegriteDroits';
import { ParametrageOrganigrammeGouvernanceMEN } from './admin/ParametrageOrganigrammeGouvernanceMEN';
import { MEN_ORGANIGRAMME_22_NIVEAUX } from '../../data/organigrammeData';
import { AdminPushNotificationService, AdminPushNotification } from '../../services/adminPushNotificationService';
import { 
  SIGEAUser, 
  AdministrationActeurConfig, 
  ChaineApprobationReglementaire,
  SIRole,
  HierarchyLevel,
  TypeActeNomination,
  CategorieFonctionPublique,
  PositionStatutaireFP,
  CommandesAutoriseesConfig,
  PerimetreActionTerritorial,
  TexteJuridiqueStructureVersion,
  StatutTexteJuridique,
  ModificationAttribution,
  AuditLogEntry
} from '../../types/sigea';
import { 
  AdminPlatformService, 
  StructureOrganigrammeNode, 
  RapportConformitePlatforme,
  ResultatEvaluationCoherence
} from '../../services/adminPlatformService';
import { DeduplicationEngine } from '../../services/deduplicationEngine';
import { DataQualityBarometer } from '../common/DataQualityBarometer';
import { DataQualityEngine, RapportQualiteDonnee } from '../../services/dataQualityEngine';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { GlobalNotificationCenter } from '../notifications/GlobalNotificationCenter';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleAdminPlateformeProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

export const ModuleAdminPlateforme: React.FC<ModuleAdminPlateformeProps> = ({
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'ACTEURS' 
    | 'ORGANIGRAMME' 
    | 'DROITS' 
    | 'CHAINES' 
    | 'TEXTES_VERSIONS' 
    | 'AUDIT_LOG_SECURISE' 
    | 'CONFORMITE_STATUTAIRE' 
    | 'ANALYTICS_DIRECTIVES' 
    | 'SIMULATION_WHATIF' 
    | 'PILOTAGE_BUDGETAIRE'
    | 'VEILLE_STRATEGIQUE'
    | 'NOTIFICATIONS_PUSH'
    | 'GOUVERNANCE_ORGANIGRAMME_MEN'
    | 'AUDIT_CONFORMITE'
    | 'SNAPSHOT_DONNEES'
    | 'RACCOURCIS_CLAVIER'
  >('ACTEURS');
  const [acteurs, setActeurs] = useState<AdministrationActeurConfig[]>(AdminPlatformService.getActeurs());
  const [structures, setStructures] = useState<StructureOrganigrammeNode[]>(AdminPlatformService.getStructuresOrganigramme());
  const [chaines, setChaines] = useState<ChaineApprobationReglementaire[]>(AdminPlatformService.getChainesApprobation());
  const [conformiteRapport, setConformiteRapport] = useState<RapportConformitePlatforme>(AdminPlatformService.verifierConformitePlatforme());

  // Notifications Push Automatisées & Alertes Temps Réel
  const [pushNotifs, setPushNotifs] = useState<AdminPushNotification[]>(AdminPushNotificationService.getNotifications());
  const [unreadPushCount, setUnreadPushCount] = useState<number>(() => AdminPushNotificationService.getNotifications().filter(n => !n.estLue).length);
  const [pushFilterType, setPushFilterType] = useState<string>('TOUS');
  const [pushFilterSeverite, setPushFilterSeverite] = useState<string>('TOUTES');
  const [isPushSuccess, setIsPushSuccess] = useState(false);
  const [showGlobalUnifiedFeed, setShowGlobalUnifiedFeed] = useState(false);

  // Formulaire d'émission manuelle de notification push
  const [newPushTitre, setNewPushTitre] = useState('');
  const [newPushMessage, setNewPushMessage] = useState('');
  const [newPushType, setNewPushType] = useState<AdminPushNotification['typeEvenement']>('CHAINE_APPROBATION');
  const [newPushSeverite, setNewPushSeverite] = useState<AdminPushNotification['severite']>('URGENT');
  const [newPushRoles, setNewPushRoles] = useState<SIRole[]>(['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DREN', 'ROLE_DIR_DRH']);
  const [newPushRef, setNewPushRef] = useState('Note Circulaire N° 0042/MEN/SG');

  useEffect(() => {
    const unsub = AdminPushNotificationService.subscribe((list, unread) => {
      setPushNotifs([...list]);
      setUnreadPushCount(unread);
    });
    return () => unsub();
  }, []);

  // Textes juridiques rattachés aux structures & versioning
  const [textesVersions, setTextesVersions] = useState<TexteJuridiqueStructureVersion[]>(AdminPlatformService.getAllTextesVersions());
  const [textesSearchQuery, setTextesSearchQuery] = useState('');
  const [textesFilterStructure, setTextesFilterStructure] = useState<string>('TOUTES');
  const [textesFilterStatut, setTextesFilterStatut] = useState<string>('TOUS');
  const [textesFilterTypeActe, setTextesFilterTypeActe] = useState<string>('TOUS');
  const [selectedVersionForDetails, setSelectedVersionForDetails] = useState<TexteJuridiqueStructureVersion | null>(null);
  const [isVersionDetailsModalOpen, setIsVersionDetailsModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [compareVersion1Id, setCompareVersion1Id] = useState<string>('');
  const [compareVersion2Id, setCompareVersion2Id] = useState<string>('');
  const [isNewVersionModalOpen, setIsNewVersionModalOpen] = useState(false);

  // Formulaire d'enregistrement d'un nouvel avenant / version de texte
  const [newVerStructureId, setNewVerStructureId] = useState('STR-MEN-SG');
  const [newVerReference, setNewVerReference] = useState('Arrêté N° 0385/MENAPLN/SG');
  const [newVerVersion, setNewVerVersion] = useState('v2.2');
  const [newVerNumeroVersion, setNewVerNumeroVersion] = useState(4);
  const [newVerTitre, setNewVerTitre] = useState('Portant réorganisation des services et traçabilité WORM');
  const [newVerTypeActe, setNewVerTypeActe] = useState<TypeActeNomination>('ARRETE_MINISTERIEL');
  const [newVerDateSignature, setNewVerDateSignature] = useState(new Date().toISOString().slice(0, 10));
  const [newVerDateEffet, setNewVerDateEffet] = useState(new Date().toISOString().slice(0, 10));
  const [newVerSignataire, setNewVerSignataire] = useState('Mr Le Ministre de l\'Éducation Nationale');
  const [newVerSignataireRole, setNewVerSignataireRole] = useState('Ministre de l\'Éducation Nationale, de l\'Alphabétisation et de la Promotion des Langues Nationales');
  const [newVerStatut, setNewVerStatut] = useState<StatutTexteJuridique>('EN_VIGUEUR');
  const [newVerResume, setNewVerResume] = useState('Mise en conformité des attributions avec les standards républicains 2026 et audit PTF.');
  const [newVerImpactOrg, setNewVerImpactOrg] = useState('Création d\'une cellule de veille stratégique et renforcement de l\'audit interne.');
  const [newVerImpactPostes, setNewVerImpactPostes] = useState('Nomination de 3 cadres supplémentaires sous visa ministériel.');
  const [newVerDomaine, setNewVerDomaine] = useState('Gouvernance & Audit WORM');
  const [newVerAvant, setNewVerAvant] = useState('Procédures papier non centralisées');
  const [newVerApres, setNewVerApres] = useState('Journalisation WORM inaltérable et horodatage RFC 3161');

  // Journal d'audit sécurisé WORM
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(AdminPlatformService.getJournalAuditAdministrateurs());
  const [auditCategoryFilter, setAuditCategoryFilter] = useState<string>('TOUTES');
  const [auditStatutFilter, setAuditStatutFilter] = useState<string>('TOUS');
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [isVerifyingIntegrity, setIsVerifyingIntegrity] = useState(false);
  const [integrityReport, setIntegrityReport] = useState<any | null>(null);
  const [selectedLogForDetails, setSelectedLogForDetails] = useState<AuditLogEntry | null>(null);
  const [isLogDetailsModalOpen, setIsLogDetailsModalOpen] = useState(false);

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterInstitution, setFilterInstitution] = useState<string>('TOUTES');
  const [filterCorps, setFilterCorps] = useState<string>('TOUS');

  // Vue Organigramme : Arbre Hiérarchique vs Cartes
  const [organigrammeViewMode, setOrganigrammeViewMode] = useState<'TREE' | 'CARDS'>('TREE');
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [draggedStructureId, setDraggedStructureId] = useState<string | null>(null);
  const [dragOverStructureId, setDragOverStructureId] = useState<string | null>(null);
  const [reorgNotification, setReorgNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Simulation What-If Restructuration Organigramme & Impact Chaîne d'Approbation
  const [isWhatIfModalOpen, setIsWhatIfModalOpen] = useState(false);
  const [whatIfSourceId, setWhatIfSourceId] = useState<string | undefined>(undefined);
  const [whatIfTargetId, setWhatIfTargetId] = useState<string | undefined>(undefined);
  const [enableWhatIfOnDrop, setEnableWhatIfOnDrop] = useState(true);

  // Modals et tiroirs
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPermModalOpen, setIsPermModalOpen] = useState(false);
  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
  const [isCertificatModalOpen, setIsCertificatModalOpen] = useState(false);
  const [selectedActeur, setSelectedActeur] = useState<AdministrationActeurConfig | null>(null);

  // Formulaire de modification des permissions
  const [permModules, setPermModules] = useState<string[]>([]);
  const [permCommandes, setPermCommandes] = useState<CommandesAutoriseesConfig>({
    lecture: true,
    saisieModification: false,
    visaHierarchique: false,
    validationRegalienne: false,
    signatureElectronique: false,
    delegationEquipe: false,
    scellementWorm: false,
    ordonnancementFinancier: false
  });
  const [permPerimetre, setPermPerimetre] = useState<PerimetreActionTerritorial>('ETABLISSEMENT');

  // État du formulaire de création d'acteur (5 étapes)
  const [createStep, setCreateStep] = useState<number>(1);
  const [formNom, setFormNom] = useState('');
  const [formPrenom, setFormPrenom] = useState('');
  const [formGenre, setFormGenre] = useState<'M' | 'F'>('M');
  const [formDateNaissance, setFormDateNaissance] = useState('1985-06-15');
  const [formLieuNaissance, setFormLieuNaissance] = useState('Niamey');
  const [formNina, setFormNina] = useState('NER-1985-FP-009412');
  const [formEmail, setFormEmail] = useState('');
  const [formTelephone, setFormTelephone] = useState('+227 96 ');
  const [formMatricule, setFormMatricule] = useState('MAT-');
  const [formTypePersonnel, setFormTypePersonnel] = useState<'FONCTIONNAIRE' | 'CONTRACTUEL_ETAT' | 'APPEL_SNU' | 'VOLONTAIRE'>('FONCTIONNAIRE');
  const [formCorps, setFormCorps] = useState('Cadre de l\'Enseignement du 1er Degré');
  const [formCadre, setFormCadre] = useState('Instituteurs Titulaires');
  const [formCategorie, setFormCategorie] = useState<CategorieFonctionPublique>('A2');
  const [formEchelon, setFormEchelon] = useState<number>(4);
  const [formIndice, setFormIndice] = useState<number>(950);
  const [formPositionStatutaire, setFormPositionStatutaire] = useState<PositionStatutaireFP>('ACTIVITE');
  const [formRoleSI, setFormRoleSI] = useState<SIRole>('ROLE_ENSEIGNANT');
  const [formRoleLibelle, setFormRoleLibelle] = useState('Enseignant Titulaire');
  const [formNiveau, setFormNiveau] = useState<HierarchyLevel>(18);
  const [formInstitution, setFormInstitution] = useState<'PRESIDENCE' | 'PRIMATURE' | 'MINISTERE_CENTRAL' | 'DREN' | 'DDEN' | 'ICEP' | 'ETABLISSEMENT'>('ETABLISSEMENT');
  const [formStructureId, setFormStructureId] = useState<string>('STR-ETAB-EP-CHATEAU1');
  const [formSuperieurId, setFormSuperieurId] = useState<string>('ACT-DIR-001');
  const [formSuperieurN2, setFormSuperieurN2] = useState<string>('Inspecteur ICEP');
  const [formTypeActe, setFormTypeActe] = useState<TypeActeNomination>('ARRETE_MINISTERIEL');
  const [formRefActe, setFormRefActe] = useState('Arrêté N° 0924/MEN/SG/DRH');
  const [formDateActe, setFormDateActe] = useState('2026-09-01');
  const [formSignataireActe, setFormSignataireActe] = useState('Ministre de l\'Éducation Nationale');
  const [formModules, setFormModules] = useState<string[]>(['WORKSPACE', 'STAFF_ETABLISSEMENT', 'AFFECTATION_ELEVES']);
  const [formCommandes, setFormCommandes] = useState<CommandesAutoriseesConfig>({
    lecture: true,
    saisieModification: true,
    visaHierarchique: false,
    validationRegalienne: false,
    signatureElectronique: false,
    delegationEquipe: false,
    scellementWorm: false,
    ordonnancementFinancier: false
  });
  const [formError, setFormError] = useState<string | null>(null);

  // État du formulaire de structure
  const [structNom, setStructNom] = useState('');
  const [structCode, setStructCode] = useState('');
  const [structType, setStructType] = useState<StructureOrganigrammeNode['type']>('SERVICE');
  const [structParentId, setStructParentId] = useState('STR-MEN-SG');
  const [structRefActe, setStructRefActe] = useState('Arrêté N° 0117/MEN/SG');
  const [structSignataire, setStructSignataire] = useState('Ministre de l\'Éducation Nationale');
  const [structRespNom, setStructRespNom] = useState('');
  const [structRespMatricule, setStructRespMatricule] = useState('');
  const [structRegion, setStructRegion] = useState('Niamey');

  // Synchronisation avec sous-menus
  useEffect(() => {
    if (activeSubModule === 'adm_acteurs') {
      setActiveTab('ACTEURS');
    } else if (activeSubModule === 'adm_organigramme' || activeSubModule === 'adm_organigramme_dynamique' || activeSubModule === 'adm_gouvernance_organigramme') {
      setActiveTab('GOUVERNANCE_ORGANIGRAMME_MEN');
    } else if (activeSubModule === 'adm_droits') {
      setActiveTab('DROITS');
    } else if (activeSubModule === 'adm_chaines') {
      setActiveTab('CHAINES');
    } else if (activeSubModule === 'adm_textes_versions') {
      setActiveTab('TEXTES_VERSIONS');
    } else if (activeSubModule === 'adm_audit_log') {
      setActiveTab('AUDIT_LOG_SECURISE');
    } else if (activeSubModule === 'adm_conformite') {
      setActiveTab('AUDIT_CONFORMITE');
    } else if (activeSubModule === 'adm_conformite_statutaire') {
      setActiveTab('CONFORMITE_STATUTAIRE');
    } else if (activeSubModule === 'adm_analytics_directives') {
      setActiveTab('ANALYTICS_DIRECTIVES');
    } else if (activeSubModule === 'adm_whatif') {
      setActiveTab('SIMULATION_WHATIF');
    } else if (activeSubModule === 'adm_pilotage_budgetaire') {
      setActiveTab('PILOTAGE_BUDGETAIRE');
    } else if (activeSubModule === 'adm_veille_prospective') {
      setActiveTab('VEILLE_STRATEGIQUE');
    } else if (activeSubModule === 'adm_notifications_push') {
      setActiveTab('NOTIFICATIONS_PUSH');
    } else if (activeSubModule === 'adm_snapshot') {
      setActiveTab('SNAPSHOT_DONNEES');
    } else if (activeSubModule === 'adm_shortcuts') {
      setActiveTab('RACCOURCIS_CLAVIER');
    }
  }, [activeSubModule]);

  // Recalcul des acteurs filtrés
  const filteredActeurs = useMemo(() => {
    return AdminPlatformService.getActeurs({
      recherche: searchQuery,
      institution: filterInstitution,
      corps: filterCorps
    });
  }, [acteurs, searchQuery, filterInstitution, filterCorps]);

  // Évaluation de la qualité de la saisie d'acteur (Données de base)
  const acteurFormQualityReport: RapportQualiteDonnee = useMemo(() => {
    return DataQualityEngine.evaluerQualiteGenerique([
      { nom: 'matricule', valeur: formMatricule, requis: true, label: 'Matricule Fonction Publique valide' },
      { nom: 'nina', valeur: formNina, requis: true, label: 'Numéro National d\'Identification (NINA)' },
      { nom: 'nom', valeur: formNom, requis: true, label: 'Nom de famille' },
      { nom: 'prenom', valeur: formPrenom, requis: true, label: 'Prénom(s)' },
      { nom: 'superieur', valeur: formSuperieurId, requis: true, label: 'Supérieur hiérarchique N+1 (Zéro orphelin)' },
      { nom: 'acteNomination', valeur: formRefActe, requis: true, label: 'Référence de l\'acte de nomination' }
    ], 'TJ-LOI-2007-26');
  }, [formMatricule, formNina, formNom, formPrenom, formSuperieurId, formRefActe]);

  // --- MOTEUR DE RÈGLES DE VALIDATION AUTOMATIQUE DE LA COHÉRENCE DES DROITS D'ACCÈS ---
  // Évaluation en temps réel pour le formulaire de création
  const creationCoherenceReport: ResultatEvaluationCoherence = useMemo(() => {
    return AdminPlatformService.evaluerCoherenceDroits({
      niveau: formNiveau,
      roleSI: formRoleSI,
      roleLibelle: formRoleLibelle,
      baseLegaleNomination: {
        typeActe: formTypeActe,
        reference: formRefActe,
        dateSignature: formDateActe,
        signataire: formSignataireActe,
        hashSha256: ''
      },
      commandesAutorisees: formCommandes,
      modulesAutorises: formModules,
      perimetreTerritorial: formInstitution === 'PRESIDENCE' || formInstitution === 'PRIMATURE' || formInstitution === 'MINISTERE_CENTRAL' 
        ? 'NATIONAL' 
        : formInstitution === 'DREN' ? 'REGIONAL' : 'ETABLISSEMENT'
    });
  }, [formNiveau, formRoleSI, formRoleLibelle, formTypeActe, formRefActe, formDateActe, formSignataireActe, formCommandes, formModules, formInstitution]);

  // Évaluation en temps réel pour le modal d'édition des permissions d'un acteur sélectionné
  const editCoherenceReport: ResultatEvaluationCoherence = useMemo(() => {
    if (!selectedActeur) {
      return {
        estValide: true,
        scoreCoherence: 100,
        anomalies: [],
        ajustementsSuggeres: {
          commandes: permCommandes,
          modules: permModules,
          perimetre: permPerimetre
        }
      };
    }
    return AdminPlatformService.evaluerCoherenceDroits({
      ...selectedActeur,
      commandesAutorisees: permCommandes,
      modulesAutorises: permModules,
      perimetreTerritorial: permPerimetre
    });
  }, [selectedActeur, permCommandes, permModules, permPerimetre]);

  // Auto-harmonisation pour le formulaire de création
  const handleAutoHarmonizeCreation = () => {
    const harmonise = creationCoherenceReport.ajustementsSuggeres;
    setFormCommandes(harmonise.commandes);
    setFormModules(harmonise.modules);
  };

  // Auto-harmonisation pour le modal de modification
  const handleAutoHarmonizeEdit = () => {
    const harmonise = editCoherenceReport.ajustementsSuggeres;
    setPermCommandes(harmonise.commandes);
    setPermModules(harmonise.modules);
    setPermPerimetre(harmonise.perimetre);
  };

  // Ouverture du modal de modification des permissions
  const handleOpenPermModal = (act: AdministrationActeurConfig) => {
    setSelectedActeur(act);
    setPermModules([...act.modulesAutorises]);
    setPermCommandes({ ...act.commandesAutorisees });
    setPermPerimetre(act.perimetreTerritorial);
    setIsPermModalOpen(true);
  };

  // Sauvegarde des permissions modifiées
  const handleSavePermissions = async () => {
    if (!selectedActeur) return;
    if (!editCoherenceReport.estValide) {
      setReorgNotification({
        type: 'error',
        message: 'Impossible d\'enregistrer : Des règles régaliennes bloquantes sont enfreintes. Veuillez corriger les anomalies ou cliquer sur « Auto-Harmoniser selon les Normes ».'
      });
      setTimeout(() => setReorgNotification(null), 6000);
      return;
    }

    selectedActeur.perimetreTerritorial = permPerimetre;
    await AdminPlatformService.mettreAJourPermissions(selectedActeur.id, permModules, permCommandes, currentUser);
    setActeurs(AdminPlatformService.getActeurs());
    setIsPermModalOpen(false);
  };

  // Soumission de la création d'acteur
  const handleCreateActeur = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!creationCoherenceReport.estValide) {
      setFormError('Règles Républicaines Enfreintes : Des droits d\'accès incompatibles avec le rang hiérarchique ou l\'acte de nomination ont été détectés. Cliquez sur « Auto-Harmoniser selon les Normes » à l\'étape 5.');
      setCreateStep(5);
      return;
    }

    const supActeur = acteurs.find(a => a.id === formSuperieurId);
    if (!supActeur) {
      setFormError('Le supérieur hiérarchique N+1 sélectionné est invalide. Tout agent doit avoir un chef direct rattaché.');
      return;
    }

    const struct = structures.find(s => s.id === formStructureId);
    const structNomFinal = struct ? struct.nom : 'Structure Non Définie';

    const res = await AdminPlatformService.creerActeur({
      login: `${formPrenom.toLowerCase().replace(/\s+/g, '.')}.${formNom.toLowerCase().replace(/\s+/g, '')}`,
      nom: formNom.trim(),
      prenom: formPrenom.trim(),
      genre: formGenre,
      dateNaissance: formDateNaissance,
      lieuNaissance: formLieuNaissance,
      nina: formNina.trim(),
      email: formEmail.trim() || `${formPrenom.toLowerCase()}.${formNom.toLowerCase()}@education.gouv.ne`,
      telephone: formTelephone.trim(),
      matricule: formMatricule.trim().toUpperCase(),
      typePersonnel: formTypePersonnel,
      corps: formCorps,
      cadre: formCadre,
      categorie: formCategorie,
      echelon: formEchelon,
      indice: formIndice,
      positionStatutaire: formPositionStatutaire,
      roleSI: formRoleSI,
      roleLibelle: formRoleLibelle,
      niveau: formNiveau,
      institutionRattachement: formInstitution,
      structureId: formStructureId,
      structureNom: structNomFinal,
      superieurHierarchiqueId: supActeur.id,
      superieurHierarchiqueNom: `${supActeur.prenom} ${supActeur.nom}`,
      superieurHierarchiqueRole: supActeur.roleSI,
      superieurHierarchiqueMatricule: supActeur.matricule,
      superieurN2Nom: formSuperieurN2,
      baseLegaleNomination: {
        typeActe: formTypeActe,
        reference: formRefActe.trim(),
        dateSignature: formDateActe,
        signataire: formSignataireActe.trim(),
        hashSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
      },
      modulesAutorises: formModules,
      commandesAutorisees: formCommandes,
      perimetreTerritorial: formInstitution === 'PRESIDENCE' || formInstitution === 'PRIMATURE' || formInstitution === 'MINISTERE_CENTRAL' ? 'NATIONAL' : formInstitution === 'DREN' ? 'REGIONAL' : 'ETABLISSEMENT',
      chainesApprobationAssignees: ['WF-MUT-01'],
      statutCompte: 'ACTIF',
      authentification2FA: true,
      createurAdmin: currentUser.id
    }, currentUser);

    if (!res.succes) {
      setFormError(res.erreur || 'Erreur lors de la création de l\'acteur.');
      return;
    }

    setActeurs(AdminPlatformService.getActeurs());
    setConformiteRapport(AdminPlatformService.verifierConformitePlatforme());
    setIsCreateModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormNom('');
    setFormPrenom('');
    setFormMatricule('MAT-');
    setFormNina('NER-1990-FP-');
    setCreateStep(1);
    setFormError(null);
  };

  // Enregistrement de structure
  const handleCreateStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!structNom || !structCode || !structRefActe) return;

    const parent = structures.find(s => s.id === structParentId);

    await AdminPlatformService.creerStructure({
      codeStructure: structCode.trim().toUpperCase(),
      nom: structNom.trim(),
      type: structType,
      niveau: structType === 'DIVISION' ? 7 : structType === 'SERVICE' ? 8 : 12,
      structureParenteId: structParentId,
      structureParenteNom: parent ? parent.nom : 'Secrétariat Général',
      baseLegaleCreation: {
        typeActe: 'ARRETE_MINISTERIEL',
        reference: structRefActe.trim(),
        dateActe: new Date().toISOString().slice(0, 10),
        signataire: structSignataire.trim()
      },
      region: structRegion,
      responsableNom: structRespNom.trim() || 'Poste à pourvoir',
      responsableRole: 'ROLE_CHEF_DIVISION',
      responsableMatricule: structRespMatricule.trim() || 'VACANT',
      effectifTotalAgents: 1,
      statut: 'ACTIF'
    }, currentUser);

    setStructures([...AdminPlatformService.getStructuresOrganigramme()]);
    setConformiteRapport(AdminPlatformService.verifierConformitePlatforme());
    setIsStructureModalOpen(false);
    setStructNom('');
    setStructCode('');
  };

  // --- GESTION DU DRAG & DROP DE L'ARBRE HIÉRARCHIQUE ---
  const handleDragStart = (e: React.DragEvent, structureId: string) => {
    e.dataTransfer.setData('text/plain', structureId);
    setDraggedStructureId(structureId);
  };

  const handleDragOver = (e: React.DragEvent, targetStructureId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedStructureId && draggedStructureId !== targetStructureId) {
      setDragOverStructureId(targetStructureId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverStructureId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStructureId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverStructureId(null);

    const sourceId = e.dataTransfer.getData('text/plain') || draggedStructureId;
    setDraggedStructureId(null);

    if (!sourceId || sourceId === targetStructureId) return;

    const sourceNode = structures.find(s => s.id === sourceId);
    const targetNode = structures.find(s => s.id === targetStructureId);

    if (!sourceNode || !targetNode) return;

    // INTERCEPTION WHAT-IF : Tester l'impact de la restructuration sur la chaîne d'approbation avant validation
    if (enableWhatIfOnDrop) {
      setWhatIfSourceId(sourceId);
      setWhatIfTargetId(targetStructureId);
      setIsWhatIfModalOpen(true);
      return;
    }

    // Confirmation d'ajustement direct (si mode What-If désactivé)
    const confirmMove = window.confirm(
      `Confirmez-vous le réajustement officiel de l'organigramme ministériel ?\n\n` +
      `Déplacer « ${sourceNode.nom} » sous la tutelle directe de « ${targetNode.nom} » ?\n\n` +
      `Cette décision sera journalisée dans le registre d'audit WORM inaltérable.`
    );

    if (!confirmMove) return;

    const res = await AdminPlatformService.deplacerStructureOrganigramme(sourceId, targetStructureId, currentUser);

    if (res.succes) {
      setStructures([...AdminPlatformService.getStructuresOrganigramme()]);
      setConformiteRapport(AdminPlatformService.verifierConformitePlatforme());
      setReorgNotification({
        type: 'success',
        message: `Ajustement validé : « ${sourceNode.nom} » est désormais rattaché à « ${targetNode.nom} ». Empreinte WORM scellée.`
      });
      // Émission automatisée d'alerte push
      AdminPushNotificationService.emettreNotificationPush({
        typeEvenement: 'CHAINE_APPROBATION',
        titre: `Chaîne hiérarchique actualisée : ${sourceNode.nom}`,
        message: `Rattachement validé sous la tutelle de « ${targetNode.nom} ». Circuits de visas hiérarchiques et d'approbations recalculés.`,
        severite: 'URGENT',
        destinatairesRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_TECH', 'ROLE_DG_ENSEIGNEMENTS', 'ROLE_DREN'],
        lienModuleCible: 'ADMIN_PLATEFORME',
        declencheurAdmin: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`,
        referenceDocumentaire: 'Décret Réorganisation Organigramme'
      }, currentUser);
      setTimeout(() => setReorgNotification(null), 6000);
    } else {
      setReorgNotification({
        type: 'error',
        message: res.erreur || 'Erreur lors du déplacement de la structure.'
      });
      setTimeout(() => setReorgNotification(null), 6000);
    }
  };

  // Export PDF Officiel de l'Organigramme
  const handleExportPDF = () => {
    AdminPlatformService.exporterOrganigrammePDF(structures, currentUser);
  };

  // Recalcul des versions de textes filtrées
  const filteredTextesVersions = useMemo(() => {
    return AdminPlatformService.getAllTextesVersions({
      recherche: textesSearchQuery,
      structureId: textesFilterStructure,
      statut: textesFilterStatut,
      typeActe: textesFilterTypeActe
    });
  }, [textesVersions, textesSearchQuery, textesFilterStructure, textesFilterStatut, textesFilterTypeActe]);

  const statsTextes = useMemo(() => {
    return AdminPlatformService.getTextesVersionsStats();
  }, [textesVersions]);

  // Recalcul des événements d'audit filtrés
  const filteredAuditLogs = useMemo(() => {
    return AdminPlatformService.getJournalAuditAdministrateurs({
      categorie: auditCategoryFilter,
      statut: auditStatutFilter,
      recherche: auditSearchQuery
    });
  }, [auditLogs, auditCategoryFilter, auditStatutFilter, auditSearchQuery]);

  // Handler création nouvelle version de texte
  const handleCreateNewVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    const struct = structures.find(s => s.id === newVerStructureId);
    const structNom = struct ? struct.nom : 'Structure Non Définie';
    const codeStructure = struct ? struct.codeStructure : 'STR-GEN';

    const res = await AdminPlatformService.ajouterVersionTexteJuridique({
      structureId: newVerStructureId,
      structureNom: structNom,
      codeStructure: codeStructure,
      typeActe: newVerTypeActe,
      reference: newVerReference.trim(),
      version: newVerVersion.trim(),
      numeroVersion: newVerNumeroVersion,
      titre: newVerTitre.trim(),
      dateSignature: newVerDateSignature,
      dateEffet: newVerDateEffet,
      signataire: newVerSignataire.trim(),
      signataireRole: newVerSignataireRole.trim(),
      statut: newVerStatut,
      resumeChangements: newVerResume.trim(),
      modificationsAttributions: [
        {
          domaine: newVerDomaine.trim(),
          avant: newVerAvant.trim(),
          apres: newVerApres.trim(),
          baseArticle: 'Arrêté d\'application'
        }
      ],
      impactOrganigramme: newVerImpactOrg.trim(),
      impactPostes: newVerImpactPostes.trim(),
      fichierRef: `ARCH-${newVerReference.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
    }, currentUser);

    if (res.succes) {
      setTextesVersions(AdminPlatformService.getAllTextesVersions());
      setStructures([...AdminPlatformService.getStructuresOrganigramme()]);
      setAuditLogs(AdminPlatformService.getJournalAuditAdministrateurs());
      setIsNewVersionModalOpen(false);
      setReorgNotification({
        type: 'success',
        message: `Nouvelle version homologuée : « ${newVerReference} (${newVerVersion}) » rattachée à ${structNom}. Empreinte SHA-256 scellée dans le registre WORM.`
      });
      // Émission automatisée d'alerte push régalienne
      AdminPushNotificationService.emettreNotificationPush({
        typeEvenement: 'TEXTE_JURIDIQUE',
        titre: `Mise à jour juridique régalienne : ${newVerReference} (${newVerVersion})`,
        message: `Nouvelle version homologuée pour ${structNom} : « ${newVerTitre} ». Signataire : ${newVerSignataire}.`,
        severite: 'CRITIQUE_SOUVERAIN',
        destinatairesRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_DRH', 'ROLE_DIR_DRFM', 'ROLE_DREN', 'ROLE_DDEN'],
        lienModuleCible: 'ADMIN_PLATEFORME',
        declencheurAdmin: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`,
        referenceDocumentaire: newVerReference
      }, currentUser);
      setTimeout(() => setReorgNotification(null), 6000);
    } else {
      setReorgNotification({
        type: 'error',
        message: res.erreur || 'Erreur lors de l\'enregistrement de la nouvelle version.'
      });
      setTimeout(() => setReorgNotification(null), 6000);
    }
  };

  // Handler vérification cryptographique WORM
  const handleVerifyWormIntegrity = () => {
    setIsVerifyingIntegrity(true);
    setTimeout(() => {
      const rep = AdminPlatformService.verifierIntegriteChaineWORM();
      setIntegrityReport(rep);
      setIsVerifyingIntegrity(false);
    }, 600);
  };

  // Handler export Audit PDF
  const handleExportAuditPdf = () => {
    AdminPlatformService.exporterJournalAuditPDF(currentUser, {
      categorie: auditCategoryFilter,
      statut: auditStatutFilter,
      recherche: auditSearchQuery
    });
  };

  // Handler export Textes PDF
  const handleExportTextesPdf = () => {
    AdminPlatformService.exporterHistoriqueTextesPDF(
      currentUser, 
      textesFilterStructure !== 'TOUTES' ? textesFilterStructure : undefined
    );
  };

  // Fonction de construction récursive de l'arbre
  const renderTreeNode = (node: StructureOrganigrammeNode, level = 0) => {
    const isCollapsed = collapsedNodes[node.id];
    const children = structures.filter(s => s.structureParenteId === node.id);
    const isDragging = draggedStructureId === node.id;
    const isDragOver = dragOverStructureId === node.id;
    const canDrag = node.type !== 'PRESIDENCE' && node.type !== 'PRIMATURE';

    return (
      <div key={node.id} className="space-y-2">
        <div
          draggable={canDrag}
          onDragStart={(e) => canDrag && handleDragStart(e, node.id)}
          onDragOver={(e) => handleDragOver(e, node.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, node.id)}
          className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isDragOver 
              ? 'border-2 border-dashed border-emerald-500 bg-emerald-50 scale-101 shadow-md' 
              : isDragging 
                ? 'opacity-40 border-slate-300 bg-slate-100' 
                : node.niveau === 0 
                  ? 'border-emerald-800 bg-emerald-50/50 shadow-xs' 
                  : node.niveau <= 4 
                    ? 'border-blue-300 bg-blue-50/40 shadow-2xs' 
                    : 'border-slate-200 bg-white hover:border-slate-300 shadow-2xs'
          }`}
          style={{ marginLeft: `${Math.min(level * 20, 100)}px` }}
        >
          <div className="flex items-center gap-3">
            {children.length > 0 ? (
              <button
                type="button"
                onClick={() => setCollapsedNodes(prev => ({ ...prev, [node.id]: !prev[node.id] }))}
                className="p-1 rounded hover:bg-slate-200/60 text-slate-500 cursor-pointer"
              >
                {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            ) : (
              <div className="w-6 h-6 flex items-center justify-center text-slate-300">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              </div>
            )}

            {canDrag && (
              <div title="Glisser pour réorganiser dans l'organigramme" className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700">
                <Move className="w-3.5 h-3.5" />
              </div>
            )}

            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                  {node.codeStructure}
                </span>
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                  node.niveau === 0 
                    ? 'bg-emerald-800 text-white' 
                    : node.niveau <= 4 
                      ? 'bg-blue-100 text-blue-900' 
                      : 'bg-purple-100 text-purple-900'
                }`}>
                  Niveau {node.niveau} · {node.type}
                </span>
                <span className="text-[10px] text-slate-500">
                  {children.length} entité(s) rattachée(s)
                </span>
              </div>
              <h4 className="font-bold text-slate-900 text-xs">{node.nom}</h4>
              <div className="text-[11px] text-slate-500">
                Responsable : <strong className="text-slate-800">{node.responsableNom}</strong> ({node.responsableMatricule})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
            {canDrag && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWhatIfSourceId(node.id);
                  const potentialTarget = structures.find(s => s.id !== node.id && (s.type === 'SECRETARIAT_GENERAL' || s.type === 'CABINET_MINISTRE')) || structures[0];
                  setWhatIfTargetId(potentialTarget?.id);
                  setIsWhatIfModalOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                title="Tester l'impact d'une restructuration de cette entité sur les chaînes de visas (What-If)"
              >
                <GitMerge className="w-3.5 h-3.5 text-indigo-700" />
                <span className="text-[10px]">Simuler What-If</span>
              </button>
            )}

            <div className="text-right hidden md:block">
              <div className="text-[10px] text-slate-400 font-mono">Base Légale :</div>
              <div className="text-[11px] font-semibold text-slate-700 truncate max-w-xs">{node.baseLegaleCreation.reference}</div>
            </div>

            {isDragOver && (
              <span className="px-2 py-1 rounded bg-emerald-700 text-white text-[10px] font-bold animate-pulse">
                Déposer sous cette tutelle
              </span>
            )}
          </div>
        </div>

        {/* Rendu des enfants si non replié */}
        {!isCollapsed && children.length > 0 && (
          <div className="space-y-2 border-l-2 border-slate-200/80 ml-4 pl-2">
            {children.map(child => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // Racine de l'arbre (Présidence)
  const rootStructures = structures.filter(s => !s.structureParenteId || s.type === 'PRESIDENCE');

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="ADMIN_PLATEFORME"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        onOpenDelegationModal={onOpenDelegationModal}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
      />

      {/* En-tête Institutionnel Souverain */}
      <div className="bg-white rounded-2xl border-2 border-emerald-700/20 p-6 shadow-sm relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-50 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-emerald-800 text-white shadow-2xs">
                <Landmark className="w-3.5 h-3.5" />
                RÉPUBLIQUE DU NIGER
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                Loi 2007-26 & Arrêté N° 0117/MEN
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                Moteur de Règles & Organigramme Dynamique
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <Sliders className="w-6 h-6 text-emerald-700" />
              Module Administrateur Central & Gouvernance Républicaine
            </h1>
            
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Supervision régalienne de la plateforme : Création et paramétrage des acteurs de l'État (de la <strong>Présidence</strong> et la <strong>Primature</strong> jusqu'à l'<strong>École primaire</strong>), rattachement obligatoire dans l'organigramme (<strong>Règle Zéro Orphelin</strong>), <strong>moteur de règles de validation automatique des droits d'accès</strong> selon le rang et les textes juridiques, <strong>visualisation dynamique par arbre hiérarchique avec glisser-déposer (Drag & Drop)</strong> et <strong>génération de PDF officiel structuré</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setIsCreateModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all hover:scale-102"
            >
              <UserPlus className="w-4 h-4 text-emerald-300" />
              Créer un Nouvel Acteur Républicain
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              className="px-3.5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Exporter Organigramme PDF
            </button>
          </div>
        </div>

        {/* Baromètre de Conformité en Bandeau Rapide */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold uppercase">Score Conformité</div>
            <div className="text-lg font-black text-emerald-800">{conformiteRapport.scoreGlobalConformite} / 100</div>
            <div className="text-[10px] text-emerald-700 font-medium">Audit Régalien Valide</div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold uppercase">Total Acteurs Enregistrés</div>
            <div className="text-lg font-black text-slate-900">{conformiteRapport.totalActeurs}</div>
            <div className="text-[10px] text-slate-500">{conformiteRapport.acteursActifs} comptes actifs</div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-[10px] text-emerald-800 font-semibold uppercase">Orphelins Organigramme</div>
            <div className="text-lg font-black text-emerald-800">{conformiteRapport.totalOrphelins}</div>
            <div className="text-[10px] text-emerald-700 font-bold">100% Rattachés (Règle Zéro)</div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-[10px] text-emerald-800 font-semibold uppercase">Base Légale Obligatoire</div>
            <div className="text-lg font-black text-emerald-800">{conformiteRapport.totalSansBaseLegale === 0 ? '100%' : 'Déficit'}</div>
            <div className="text-[10px] text-emerald-700 font-medium">Décrets & Arrêtés Liés</div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-[10px] text-emerald-800 font-semibold uppercase">Zéro Doublon Matricule</div>
            <div className="text-lg font-black text-emerald-800">{conformiteRapport.totalDoublonsRisques === 0 ? '0 Doublon' : 'Alerte'}</div>
            <div className="text-[10px] text-emerald-700 font-medium">Unicité FP Certifiée</div>
          </div>

          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
            <div className="text-[10px] text-blue-800 font-semibold uppercase">Couverture 2FA Postes</div>
            <div className="text-lg font-black text-blue-800">{conformiteRapport.tauxCouverture2FA}%</div>
            <div className="text-[10px] text-blue-700 font-medium">Sécurité Républicaine</div>
          </div>
        </div>
      </div>

      {/* Onglets de Pilotage (Navigation fluide avec défilement horizontal sans débordement) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1 ">
        <button
          onClick={() => setActiveTab('ACTEURS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'ACTEURS'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-700" />
          Acteurs & Utilisateurs Fonction Publique ({acteurs.length})
        </button>

        <button
          onClick={() => setActiveTab('GOUVERNANCE_ORGANIGRAMME_MEN')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'GOUVERNANCE_ORGANIGRAMME_MEN'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Network className="w-4 h-4 text-emerald-700" />
          Gouvernance Organigramme MEN & Cloisonnement Régional
        </button>

        <button
          onClick={() => setActiveTab('ORGANIGRAMME')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'ORGANIGRAMME'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Network className="w-4 h-4 text-blue-700" />
          Organigramme Dynamique (Drag & Drop) & Textes ({structures.length})
        </button>

        <button
          onClick={() => setActiveTab('DROITS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'DROITS'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Key className="w-4 h-4 text-amber-700" />
          Moteur de Règles de Cohérence des Droits (RBAC/ABAC)
        </button>

        <button
          onClick={() => setActiveTab('CHAINES')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'CHAINES'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <GitBranch className="w-4 h-4 text-purple-700" />
          Chaînes d'Approbation Ministérielles ({chaines.length})
        </button>

        <button
          onClick={() => setActiveTab('TEXTES_VERSIONS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'TEXTES_VERSIONS'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4 text-emerald-700" />
          Versions & Historique Textes Juridiques ({textesVersions.length})
        </button>

        <button
          onClick={() => setActiveTab('AUDIT_LOG_SECURISE')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'AUDIT_LOG_SECURISE'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <History className="w-4 h-4 text-indigo-700" />
          Journal Sécurisé d'Audit WORM ({filteredAuditLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('CONFORMITE_STATUTAIRE')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'CONFORMITE_STATUTAIRE'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Scale className="w-4 h-4 text-emerald-700" />
          Vérificateur de Conformité Statutaire
        </button>

        <button
          onClick={() => setActiveTab('ANALYTICS_DIRECTIVES')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'ANALYTICS_DIRECTIVES'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-700" />
          Visualisations Recharts & Directives
        </button>

        <button
          onClick={() => setActiveTab('SIMULATION_WHATIF')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'SIMULATION_WHATIF'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <GitMerge className="w-4 h-4 text-indigo-700" />
          Simulation What-If (Restructuration)
        </button>

        <button
          onClick={() => setActiveTab('PILOTAGE_BUDGETAIRE')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'PILOTAGE_BUDGETAIRE'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <DollarSign className="w-4 h-4 text-emerald-700" />
          Pilotage Budgétaire LOLF (Prog 021-023)
        </button>

        <button
          onClick={() => setActiveTab('VEILLE_STRATEGIQUE')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'VEILLE_STRATEGIQUE'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4 text-blue-700" />
          Veille Stratégique & Prospective PTF (2026-2035)
        </button>

        <button
          onClick={() => setActiveTab('NOTIFICATIONS_PUSH')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer relative shrink-0 whitespace-nowrap ${
            activeTab === 'NOTIFICATIONS_PUSH'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bell className="w-4 h-4 text-amber-600" />
          Notifications Push & Alertes
          {unreadPushCount > 0 && (
            <span className="ml-1 px-1.5 py-0.5 text-[10px] font-black bg-rose-600 text-white rounded-full">
              {unreadPushCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('AUDIT_CONFORMITE')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'AUDIT_CONFORMITE'
              ? 'bg-white border-t-2 border-x-2 border-emerald-800 text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          Audit & Standards Républicains 2026 PTF
        </button>

        <button
          onClick={() => setActiveTab('SNAPSHOT_DONNEES')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'SNAPSHOT_DONNEES'
              ? 'bg-white border-t-2 border-x-2 border-amber-800 text-amber-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <HardDriveDownload className="w-4 h-4 text-amber-700" />
          Snapshots & Archivage Données
        </button>

        <button
          onClick={() => setActiveTab('RACCOURCIS_CLAVIER')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'RACCOURCIS_CLAVIER'
              ? 'bg-white border-t-2 border-x-2 border-indigo-700 text-indigo-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Keyboard className="w-4 h-4 text-indigo-600" />
          Raccourcis Clavier & Touches
        </button>
      </div>

      {/* --- ONGLET 1 : ACTEURS & UTILISATEURS FONCTION PUBLIQUE --- */}
      {activeTab === 'ACTEURS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          {/* Barre de recherche et filtres */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par nom, matricule, rôle, structure..."
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={filterInstitution}
                onChange={(e) => setFilterInstitution(e.target.value)}
                className="p-2 rounded-lg border border-slate-300 bg-white font-medium"
              >
                <option value="TOUTES">Toutes les Institutions</option>
                <option value="PRESIDENCE">Présidence de la République</option>
                <option value="PRIMATURE">Primature (Chef du Gouvernement)</option>
                <option value="MINISTERE_CENTRAL">Ministère Central (Cabinet & SG)</option>
                <option value="DREN">Directions Régionales (DREN)</option>
                <option value="DDEN">Directions Départementales (DDEN)</option>
                <option value="ICEP">Inspections ICEP</option>
                <option value="ETABLISSEMENT">Établissements Scolaires</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterInstitution('TOUTES');
                  setFilterCorps('TOUS');
                }}
                className="px-3 py-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer font-medium"
              >
                Réinitialiser
              </button>
            </div>
          </div>

          {/* Tableau des Acteurs Régaliens */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">Acteur / Identité</th>
                  <th className="py-3 px-3">Matricule & NINA</th>
                  <th className="py-3 px-3">Statut Fonction Publique</th>
                  <th className="py-3 px-3">Structure & Poste</th>
                  <th className="py-3 px-3">Supérieur N+1 (Organigramme)</th>
                  <th className="py-3 px-3">Base Légale Nomination</th>
                  <th className="py-3 px-3 text-center">Modules</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredActeurs.map((act) => (
                  <tr key={act.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        {act.prenom} {act.nom}
                        {act.authentification2FA && (
                          <span title="Authentification 2FA Active" className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{act.email}</div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded inline-block border border-emerald-200">
                        {act.matricule}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{act.nina}</div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-slate-800 font-semibold">{act.corps}</div>
                      <div className="text-[11px] text-slate-500">
                        Cat. <strong className="text-slate-900">{act.categorie}</strong> · Éch. <strong className="text-slate-900">{act.echelon}</strong> · Indice {act.indice}
                      </div>
                      <span className="text-[9px] font-bold uppercase bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded mt-0.5 inline-block">
                        {act.positionStatutaire}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{act.structureNom}</div>
                      <div className="text-[11px] text-slate-500">{act.roleLibelle}</div>
                      <span className="text-[9px] font-mono font-bold bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.2 rounded inline-block mt-0.5">
                        Niveau {act.niveau}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-200">
                        <div className="font-bold text-slate-800 text-[11px] flex items-center gap-1">
                          <ArrowRight className="w-3 h-3 text-emerald-600 shrink-0" />
                          {act.superieurHierarchiqueNom}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">{act.superieurHierarchiqueMatricule}</div>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-[11px] font-semibold text-slate-800">{act.baseLegaleNomination.reference}</div>
                      <div className="text-[10px] text-slate-500">Du {act.baseLegaleNomination.dateSignature}</div>
                      <div className="text-[10px] text-slate-400 italic">Par {act.baseLegaleNomination.signataire}</div>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                        {act.modulesAutorises.length} mod.
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedActeur(act);
                            setIsCertificatModalOpen(true);
                          }}
                          title="Générer Fiche d'Habilitation Républicaine"
                          className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <FileCheck2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenPermModal(act)}
                          title="Contrôler & Paramétrer Droits (Moteur de Règles)"
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <Key className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ONGLET GOUVERNANCE ORGANIGRAMME MEN & CLOISONNEMENT RÉGIONAL --- */}
      {activeTab === 'GOUVERNANCE_ORGANIGRAMME_MEN' && (
        <ParametrageOrganigrammeGouvernanceMEN currentUser={currentUser} />
      )}

      {/* --- ONGLET 2 : STRUCTURES, ORGANIGRAMME DYNAMIQUE (DRAG & DROP) & PDF --- */}
      {activeTab === 'ORGANIGRAMME' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded inline-flex border border-blue-200 mb-1">
                  Titre II & Titre IV - Architecture des 23 Niveaux
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Organigramme Dynamique des Services (Glisser-Déposer / Drag & Drop)
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Glissez-déposez un service ou une direction sur une entité parente pour réajuster la chaîne de commandement en temps réel, ou exportez l'organigramme en PDF officiel.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Switcher Vue Arbre / Vue Cartes */}
                <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setOrganigrammeViewMode('TREE')}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                      organigrammeViewMode === 'TREE' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <FolderTree className="w-3.5 h-3.5" />
                    Arbre Dynamique
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrganigrammeViewMode('CARDS')}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                      organigrammeViewMode === 'CARDS' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Vue Cartes
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEnableWhatIfOnDrop(prev => !prev)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    enableWhatIfOnDrop
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-900 shadow-2xs'
                      : 'bg-slate-100 border-slate-300 text-slate-600'
                  }`}
                  title="Intercepter le glisser-déposer pour tester la chaîne d'approbation avant toute validation"
                >
                  <GitMerge className={`w-3.5 h-3.5 ${enableWhatIfOnDrop ? 'text-indigo-700' : 'text-slate-400'}`} />
                  <span>Simulation What-If : <strong className={enableWhatIfOnDrop ? 'text-indigo-800 font-black' : 'text-slate-500 font-normal'}>{enableWhatIfOnDrop ? 'ACTIVÉE' : 'DÉSACTIVÉE'}</strong></span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const s = structures[4] || structures[0];
                    const t = structures[3] || structures[1];
                    setWhatIfSourceId(s.id);
                    setWhatIfTargetId(t.id);
                    setIsWhatIfModalOpen(true);
                  }}
                  className="px-3.5 py-2 bg-indigo-800 hover:bg-indigo-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-all hover:scale-102"
                >
                  <GitMerge className="w-3.5 h-3.5 text-indigo-200" />
                  Simuler Restructuration (What-If)
                </button>

                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Générer PDF Structuré
                </button>

                <button
                  type="button"
                  onClick={() => setIsStructureModalOpen(true)}
                  className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  + Entité
                </button>
              </div>
            </div>

            {/* Notification de réorganisation */}
            {reorgNotification && (
              <div className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2.5 animate-fadeIn ${
                reorgNotification.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' 
                  : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}>
                {reorgNotification.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>{reorgNotification.message}</span>
              </div>
            )}

            {/* Bannière de Simulation 'What-If' dans le Module Organigramme */}
            <div className="p-3.5 bg-gradient-to-r from-indigo-50/80 via-slate-50 to-emerald-50/50 border border-indigo-200/80 rounded-xl text-xs text-indigo-950 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-800 text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <GitMerge className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold flex items-center gap-2">
                    <span>Simulateur 'What-If' de Restructuration & Chaînes d'Approbation</span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.2 rounded bg-indigo-200 text-indigo-900 font-black">
                      Loi 2007-26 & Titre IV
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Testez préalablement l'impact d'une restructuration de service sur la <strong>chaîne d'approbation</strong>, les <strong>délais d'instruction</strong> et la <strong>charge des signataires</strong> avant de valider l'organigramme ministériel.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const s = structures[4] || structures[0];
                    const t = structures[3] || structures[1];
                    setWhatIfSourceId(s.id);
                    setWhatIfTargetId(t.id);
                    setIsWhatIfModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <Play className="w-3.5 h-3.5 text-indigo-200" />
                  Tester un Scénario
                </button>
              </div>
            </div>

            {/* VUE ARBRE HIÉRARCHIQUE DYNAMIQUE (DRAG & DROP) */}
            {organigrammeViewMode === 'TREE' && (
              <div className="space-y-4 pt-2">
                <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Move className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>
                      <strong>Mode Réorganisation Actif :</strong> Cliquez sur une entité (sauf Présidence/Primature) et glissez-la sur la structure cible pour la placer sous sa tutelle administrative.
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-blue-700 font-bold shrink-0">
                    Traçabilité WORM active
                  </span>
                </div>

                <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  {rootStructures.map(root => renderTreeNode(root))}
                </div>
              </div>
            )}

            {/* VUE CARTES DE L'ORGANIGRAMME */}
            {organigrammeViewMode === 'CARDS' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {structures.map((str) => (
                  <div key={str.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 hover:border-blue-400 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {str.codeStructure}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                        Niveau {str.niveau}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-xs line-clamp-2">{str.nom}</h4>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Rattaché à : <strong className="text-slate-800">{str.structureParenteNom || 'Souveraineté Suprême'}</strong>
                      </div>
                    </div>

                    <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs space-y-1">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Texte Juridique de Création</div>
                      <div className="font-semibold text-slate-800 text-[11px]">{str.baseLegaleCreation.reference}</div>
                      <div className="text-[10px] text-slate-500">Signé le {str.baseLegaleCreation.dateActe} par {str.baseLegaleCreation.signataire}</div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                      <div>
                        <span className="text-slate-500 text-[11px]">Responsable : </span>
                        <strong className="text-slate-900">{str.responsableNom}</strong>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">{str.effectifTotalAgents} agents</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setWhatIfSourceId(str.id);
                        const potentialTarget = structures.find(s => s.id !== str.id && (s.type === 'SECRETARIAT_GENERAL' || s.type === 'CABINET_MINISTRE')) || structures[0];
                        setWhatIfTargetId(potentialTarget?.id);
                        setIsWhatIfModalOpen(true);
                      }}
                      className="w-full mt-2 py-1.5 px-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    >
                      <GitMerge className="w-3.5 h-3.5 text-indigo-700" />
                      Simuler Restructuration 'What-If'
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- ONGLET 3 : MOTEUR DE RÈGLES DE VALIDATION DE COHÉRENCE (RBAC/ABAC) --- */}
      {activeTab === 'DROITS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="border-b border-slate-200 pb-4">
            <div className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded inline-flex border border-amber-200 mb-1">
              Moteur de Règles Automatique · Conformité Décret N° 2021-349 & Loi 2017-28
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Contrôle de Cohérence Régaliène des Droits d'Accès vs Rang & Base Légale
            </h3>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Le moteur vérifie en permanence que les commandes attribuées respectent la <strong>réserve régalienne</strong> (validation réservée aux rangs habilités par arrêté/décret), la <strong>ségrégation financière</strong> (LOLF) et la <strong>déconcentration territoriale</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                nom: 'Consultation & Lecture',
                desc: 'Accès en lecture seule sur le périmètre territorial assigné (National, Régional, Départemental, Établissement).',
                icone: Eye,
                color: 'text-slate-700 bg-slate-100'
              },
              {
                nom: 'Saisie & Modification',
                desc: 'Réservé au créateur original de la donnée, sauf délégation formelle accordée à l\'équipe.',
                icone: Edit3,
                color: 'text-blue-700 bg-blue-100'
              },
              {
                nom: 'Visa Hiérarchique (N+1)',
                desc: 'Avis formel émis par le supérieur immédiat (Directeur, ICEP, DDEN, DREN, SG) avant transmission supérieure.',
                icone: ArrowRight,
                color: 'text-purple-700 bg-purple-100'
              },
              {
                nom: 'Validation & Signature WORM',
                desc: 'Approbation finale, émission d\'arrêtés, ordonnancement budgétaire et scellement inaltérable SHA-256.',
                icone: ShieldCheck,
                color: 'text-emerald-700 bg-emerald-100'
              }
            ].map((cmd, idx) => {
              const IconComp = cmd.icone;
              return (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${cmd.color}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs">{cmd.nom}</h4>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{cmd.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Tableau d'Audit de Cohérence des Acteurs */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-xs text-slate-800">
                Diagnostic de Cohérence des Droits par Acteur (Audit Automatique)
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {acteurs.length} fiches analysées
              </span>
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {acteurs.map((act) => {
                const report = AdminPlatformService.evaluerCoherenceDroits(act);
                return (
                  <div key={act.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 text-xs flex items-center gap-2">
                        {act.prenom} {act.nom}
                        <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                          {act.matricule}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          report.estValide ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          Score Cohérence : {report.scoreCoherence}% {report.estValide ? '· CONFORME' : `· ${report.anomalies.length} anomalie(s)`}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {act.roleLibelle} · {act.structureNom} (Niveau {act.niveau} · Acte : <span className="font-semibold text-slate-700">{act.baseLegaleNomination.typeActe}</span>)
                      </div>

                      {/* Affichage des anomalies éventuelles */}
                      {report.anomalies.length > 0 && (
                        <div className="pt-1 space-y-1">
                          {report.anomalies.map((anom, aIdx) => (
                            <div key={aIdx} className={`text-[10px] p-1.5 rounded flex items-center gap-1.5 ${
                              anom.severite === 'BLOQUANT' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}>
                              <AlertCircle className="w-3 h-3 shrink-0" />
                              <span><strong>{anom.regle} :</strong> {anom.message}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenPermModal(act)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-colors flex items-center gap-1.5"
                    >
                      <Wrench className="w-3.5 h-3.5 text-slate-500" />
                      Ajuster Habilitations
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4 : CHAINES D'APPROBATION MINISTÉRIELLES --- */}
      {activeTab === 'CHAINES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="border-b border-slate-200 pb-4">
            <div className="text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded inline-flex border border-purple-200 mb-1">
              Instructions du Ministre, du SG & Procédures Officielles
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Circuits Réglementaires d'Approbation et Traçabilité des Visas
            </h3>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Ces chaînes formalisent les étapes obligatoires pour valider un acte ou une opération dans le ministère (mutations d'enseignants, ouverture d'école, cantines, gestion des crises).
            </p>
          </div>

          <div className="space-y-6">
            {chaines.map((ch) => (
              <div key={ch.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded">
                        {ch.code}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {ch.statut}
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        Instruction : {ch.instructionOrigine}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{ch.nom}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{ch.description}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-slate-400 font-mono block">Base Légale :</span>
                    <span className="text-xs font-semibold text-slate-800">{ch.baseLegale}</span>
                  </div>
                </div>

                {/* Étapes du circuit */}
                <div className="pt-2">
                  <div className="text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-2">
                    Étapes Séquentielles Obligatoires ({ch.etapes.length})
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {ch.etapes.map((etp) => (
                      <div key={etp.ordre} className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5 shadow-2xs relative">
                        <div className="flex items-center justify-between">
                          <span className="w-5 h-5 rounded-full bg-purple-700 text-white font-black text-[10px] flex items-center justify-center">
                            {etp.ordre}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            etp.typeAction === 'SIGNATURE_FINALE' 
                              ? 'bg-rose-100 text-rose-800' 
                              : etp.typeAction === 'APPROBATION' 
                                ? 'bg-purple-100 text-purple-800' 
                                : 'bg-slate-100 text-slate-700'
                          }`}>
                            {etp.typeAction}
                          </span>
                        </div>

                        <div className="font-bold text-slate-900 text-xs line-clamp-2">
                          {etp.libelleEtape}
                        </div>

                        <div className="text-[10px] text-slate-500 font-mono">
                          Rôle : {etp.roleRequis}
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                          <span>Délai légal : {etp.delaiLegalJours}j</span>
                          {etp.estBloquant && <span className="font-bold text-rose-600">Bloquant</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET : SUIVI DES VERSIONS DES TEXTES JURIDIQUES RATTACHÉS AUX STRUCTURES --- */}
      {activeTab === 'TEXTES_VERSIONS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
            {/* En-tête officiel du tableau de bord de suivi des versions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded inline-flex items-center gap-1.5 border border-emerald-200">
                    <Landmark className="w-3.5 h-3.5" />
                    République du Niger · MENAPLN
                  </span>
                  <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                    Sous le haut patronage de Mr Le Ministre de l&apos;Éducation Nationale
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    Loi 2007-26 & Décret 2024-042
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-700" />
                  Tableau de Bord de Suivi des Versions des Textes Juridiques de Création
                </h3>
                <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
                  Historique opposable des décrets, arrêtés ministériels et décisions régissant les directions, divisions, services et inspections déconcentrées. Consultation du <strong>diff chronologique</strong> des attributions, contrôle des abrogations et traçabilité des signatures régaliennes.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsNewVersionModalOpen(true)}
                  className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all hover:scale-102"
                >
                  <FilePlus2 className="w-4 h-4 text-emerald-300" />
                  Enregistrer un Nouvel Avenant / Version
                </button>

                <button
                  type="button"
                  onClick={() => setIsCompareModalOpen(true)}
                  className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <Diff className="w-4 h-4" />
                  Comparer Deux Versions (Diff)
                </button>

                <button
                  type="button"
                  onClick={handleExportTextesPdf}
                  className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exporter Registre PDF
                </button>
              </div>
            </div>

            {/* Cartes d'indicateurs de pilotage juridique */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                <div className="text-[10px] text-slate-500 font-semibold uppercase">Total Versions</div>
                <div className="text-xl font-black text-slate-900">{statsTextes.total}</div>
                <div className="text-[10px] text-slate-500">Actes homologués</div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-0.5">
                <div className="text-[10px] text-emerald-800 font-semibold uppercase">En Vigueur</div>
                <div className="text-xl font-black text-emerald-800">{statsTextes.enVigueur}</div>
                <div className="text-[10px] text-emerald-700 font-bold">Opposables immédiatement</div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-0.5">
                <div className="text-[10px] text-blue-800 font-semibold uppercase">Remplacés / Archivés</div>
                <div className="text-xl font-black text-blue-800">{statsTextes.remplaces + statsTextes.modifies}</div>
                <div className="text-[10px] text-blue-700 font-medium">Historique préservé</div>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-0.5">
                <div className="text-[10px] text-rose-800 font-semibold uppercase">Abrogés</div>
                <div className="text-xl font-black text-rose-800">{statsTextes.abroges}</div>
                <div className="text-[10px] text-rose-700 font-medium">Textes caducs</div>
              </div>

              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-0.5">
                <div className="text-[10px] text-purple-800 font-semibold uppercase">Structures Couvertes</div>
                <div className="text-xl font-black text-purple-800">{statsTextes.structuresCouvertes}</div>
                <div className="text-[10px] text-purple-700 font-medium">100% avec base légale</div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-0.5">
                <div className="text-[10px] text-amber-800 font-semibold uppercase">Révisions 2024-2026</div>
                <div className="text-xl font-black text-amber-800">{statsTextes.dernieresRevisions}</div>
                <div className="text-[10px] text-amber-700 font-bold">Transition républicaine</div>
              </div>
            </div>

            {/* Barre de recherche et de filtres avancés */}
            <div className="flex flex-col md:flex-row gap-3 pt-2">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={textesSearchQuery}
                  onChange={(e) => setTextesSearchQuery(e.target.value)}
                  placeholder="Rechercher par référence (ex: 0116, 0380), titre, signataire ou structure..."
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={textesFilterStructure}
                  onChange={(e) => setTextesFilterStructure(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="TOUTES">Toutes les structures ({structures.length})</option>
                  {structures.map(s => (
                    <option key={s.id} value={s.id}>{s.codeStructure} - {s.nom.slice(0, 40)}...</option>
                  ))}
                </select>

                <select
                  value={textesFilterStatut}
                  onChange={(e) => setTextesFilterStatut(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                >
                  <option value="TOUS">Tous les statuts</option>
                  <option value="EN_VIGUEUR">En Vigueur uniquement</option>
                  <option value="MODIFIE">Modifiés</option>
                  <option value="REMPLACE">Remplacés</option>
                  <option value="ABROGE">Abrogés</option>
                </select>

                <select
                  value={textesFilterTypeActe}
                  onChange={(e) => setTextesFilterTypeActe(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="TOUS">Tous types d'actes</option>
                  <option value="DECRET_PRESIDENTIEL">Décrets Présidentiels</option>
                  <option value="DECRET_PRIMATURE">Décrets Primature</option>
                  <option value="ARRETE_MINISTERIEL">Arrêtés Ministériels</option>
                  <option value="DECISION_SG">Décisions SG</option>
                </select>
              </div>
            </div>

            {/* Liste chronologique des versions des textes */}
            <div className="space-y-4 pt-2">
              {filteredTextesVersions.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                  <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold">Aucune version de texte juridique ne correspond aux critères de recherche.</p>
                </div>
              ) : (
                filteredTextesVersions.map((item) => (
                  <div 
                    key={item.id} 
                    className={`p-5 rounded-2xl border transition-all space-y-3 ${
                      item.statut === 'EN_VIGUEUR' 
                        ? 'bg-emerald-50/20 border-emerald-300 shadow-2xs hover:border-emerald-500' 
                        : item.statut === 'REMPLACE'
                          ? 'bg-blue-50/20 border-blue-200 opacity-90'
                          : item.statut === 'ABROGE'
                            ? 'bg-rose-50/20 border-rose-200 opacity-80'
                            : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                          {item.codeStructure}
                        </span>
                        <span className="font-bold text-xs text-slate-900">
                          {item.structureNom}
                        </span>
                        <span className="font-mono text-[10px] font-black px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-200">
                          {item.version}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.statut === 'EN_VIGUEUR' 
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                            : item.statut === 'REMPLACE'
                              ? 'bg-blue-100 text-blue-800 border border-blue-200'
                              : item.statut === 'MODIFIE'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-rose-100 text-rose-800 border border-rose-200'
                        }`}>
                          {item.statut === 'EN_VIGUEUR' ? 'EN VIGUEUR' : item.statut === 'REMPLACE' ? 'REMPLACÉ' : item.statut}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Signé le : <strong className="text-slate-800">{item.dateSignature}</strong></span>
                        <span>· Effet : <strong className="text-slate-800">{item.dateEffet}</strong></span>
                        {item.numeroJO && (
                          <span className="font-mono text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                            {item.numeroJO}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Titre et Signataire */}
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-slate-900">
                        {item.reference} : {item.titre}
                      </h4>
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                        <span>Signataire officiel : <strong className="text-emerald-950 font-bold">{item.signataire}</strong> ({item.signataireRole})</span>
                        {item.abrogeParRef && (
                          <span className="text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                            Remplacé par : {item.abrogeParRef}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed pt-1">
                        {item.resumeChangements}
                      </p>
                    </div>

                    {/* Attributions et Diff Modifications */}
                    {item.modificationsAttributions && item.modificationsAttributions.length > 0 && (
                      <div className="pt-2">
                        <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1.5">
                          Modifications Notables des Attributions :
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          {item.modificationsAttributions.map((mod, mIdx) => (
                            <div key={mIdx} className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-1 text-[11px]">
                              <div className="font-bold text-slate-900 flex items-center justify-between">
                                <span>{mod.domaine}</span>
                                {mod.baseArticle && <span className="text-[9px] font-mono text-purple-700 bg-purple-50 px-1 rounded">{mod.baseArticle}</span>}
                              </div>
                              <div className="text-slate-500 line-through text-[10px]">
                                Avant : {mod.avant}
                              </div>
                              <div className="text-emerald-900 font-semibold bg-emerald-50/60 p-1 rounded">
                                Après : {mod.apres}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Impact Organigramme & Scellement SHA-256 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                      <div className="space-y-0.5">
                        <div className="text-[11px] text-slate-600">
                          <strong>Impact Organigramme :</strong> {item.impactOrganigramme}
                        </div>
                        <div className="font-mono text-[9px] text-slate-400 truncate max-w-lg">
                          SHA-256 : {item.empreinteSha256}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVersionForDetails(item);
                            setIsVersionDetailsModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-xs cursor-pointer transition-colors"
                        >
                          Consulter Fiche & Attributions
                        </button>

                        {item.historiquePrecedentId && (
                          <button
                            type="button"
                            onClick={() => {
                              setCompareVersion1Id(item.historiquePrecedentId || item.id);
                              setCompareVersion2Id(item.id);
                              setIsCompareModalOpen(true);
                            }}
                            className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold rounded-lg text-xs border border-purple-200 cursor-pointer transition-colors flex items-center gap-1"
                          >
                            <Diff className="w-3.5 h-3.5" />
                            Diff Version Précédente
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET : JOURNAL SÉCURISÉ D'AUDIT WORM (TRAÇABILITÉ RÉPUBLICAINE) --- */}
      {activeTab === 'AUDIT_LOG_SECURISE' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
            {/* En-tête officiel du Registre d'Audit WORM */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded inline-flex items-center gap-1.5 border border-indigo-200">
                    <Shield className="w-3.5 h-3.5" />
                    Registre d'Audit WORM Inaltérable
                  </span>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                    Loi 2007-26 (Fonction Publique) & Loi 2017-28
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    Chaîne Scellée SHA-256
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-700" />
                  Journal Sécurisé d'Audit & Traçabilité des Actions Administratives
                </h3>
                <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
                  Traçabilité intégrale et non répudiable de toutes les actions d'<strong>ajustement de l'organigramme ministériel</strong> (glisser-déposer de services, rattachements hiérarchiques), d'<strong>attribution des droits et commandes</strong>, de <strong>nomination des acteurs de l'État</strong> et de <strong>mise à jour des textes juridiques</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleVerifyWormIntegrity}
                  disabled={isVerifyingIntegrity}
                  className="px-3.5 py-2 bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingIntegrity ? 'animate-spin' : ''}`} />
                  {isVerifyingIntegrity ? 'Vérification en cours...' : 'Vérifier la Chaîne WORM'}
                </button>

                <button
                  type="button"
                  onClick={handleExportAuditPdf}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exporter Registre d'Audit PDF
                </button>
              </div>
            </div>

            {/* Certificat de vérification cryptographique WORM si actif */}
            {integrityReport && (
              <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-xs space-y-2 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-black text-emerald-950 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    CERTIFICAT OFFICIEL D'INTÉGRITÉ CRYPTOGRAPHIQUE WORM VALIDE
                  </div>
                  <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-bold">
                    100% INTACT
                  </span>
                </div>
                <p className="text-emerald-900 text-xs leading-relaxed">
                  L'ensemble des <strong>{integrityReport.totalChecked} blocs d'audit</strong> ont été inspectés bloc par bloc. Aucun hachage corrompu, aucune rupture de chaîne ni modification a posteriori n'ont été détectés. Le registre est opposable devant l'Inspection Générale des Services (IGS), la Cour des Comptes et les Partenaires Techniques et Financiers (PTF).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[10px] text-emerald-800">
                  <div className="bg-white/80 p-2 rounded border border-emerald-200 truncate">
                    <strong>Bloc Genesis :</strong> {integrityReport.hashGenesis}
                  </div>
                  <div className="bg-white/80 p-2 rounded border border-emerald-200 truncate">
                    <strong>Dernier Bloc WORM :</strong> {integrityReport.hashDernierBloc}
                  </div>
                </div>
              </div>
            )}

            {/* Statistiques d'audit */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                <div className="text-[10px] text-slate-500 font-semibold uppercase">Total Événements</div>
                <div className="text-xl font-black text-slate-900">{auditLogs.length}</div>
                <div className="text-[10px] text-slate-500">Horodatés RFC 3161</div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 space-y-0.5">
                <div className="text-[10px] text-indigo-800 font-semibold uppercase">Organigramme & Services</div>
                <div className="text-xl font-black text-indigo-800">
                  {auditLogs.filter(l => l.action.includes('ORGANIGRAMME') || l.action.includes('STRUCTURE')).length}
                </div>
                <div className="text-[10px] text-indigo-700 font-medium">Glisser-déposer & tutelles</div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-0.5">
                <div className="text-[10px] text-amber-800 font-semibold uppercase">Droits & Commandes</div>
                <div className="text-xl font-black text-amber-800">
                  {auditLogs.filter(l => l.action.includes('PERMISSION') || l.action.includes('DROITS')).length}
                </div>
                <div className="text-[10px] text-amber-700 font-medium">Habilitations révisées</div>
              </div>

              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-0.5">
                <div className="text-[10px] text-purple-800 font-semibold uppercase">Acteurs & Créations FP</div>
                <div className="text-xl font-black text-purple-800">
                  {auditLogs.filter(l => l.action.includes('ACTEUR') || l.action.includes('CREATION')).length}
                </div>
                <div className="text-[10px] text-purple-700 font-medium">Agents rattachés N+1</div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-0.5">
                <div className="text-[10px] text-emerald-800 font-semibold uppercase">Intégrité WORM</div>
                <div className="text-xl font-black text-emerald-800">100%</div>
                <div className="text-[10px] text-emerald-700 font-bold">Zéro falsification</div>
              </div>
            </div>

            {/* Filtres de recherche */}
            <div className="flex flex-col md:flex-row gap-3 pt-2">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={auditSearchQuery}
                  onChange={(e) => setAuditSearchQuery(e.target.value)}
                  placeholder="Rechercher par action, matricule, login administrateur ou base légale..."
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-700/30"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={auditCategoryFilter}
                  onChange={(e) => setAuditCategoryFilter(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                >
                  <option value="TOUTES">Toutes les catégories d'actions</option>
                  <option value="ORGANIGRAMME">Organigramme & Glisser-Déposer</option>
                  <option value="DROITS_COMMANDES">Droits d'accès & Commandes</option>
                  <option value="UTILISATEURS_ACTEURS">Acteurs & Nominations FP</option>
                  <option value="TEXTES_JURIDIQUES">Textes Juridiques & Avenants</option>
                </select>

                <select
                  value={auditStatutFilter}
                  onChange={(e) => setAuditStatutFilter(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="TOUS">Tous statuts</option>
                  <option value="SUCCES">Succès uniquement</option>
                  <option value="ECHEC_DROITS">Échecs droits</option>
                  <option value="ALERTE_SECURITE">Alertes sécurité</option>
                </select>
              </div>
            </div>

            {/* Tableau détaillé des événements d'audit */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto max-h-[500px]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-100/80 sticky top-0 z-10 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Horodatage (UTC)</th>
                      <th className="p-3">Administrateur</th>
                      <th className="p-3">Action Républicaine</th>
                      <th className="p-3">Entité Cible</th>
                      <th className="p-3">Base Légale</th>
                      <th className="p-3">Empreinte WORM</th>
                      <th className="p-3 text-right">Détails</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAuditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-slate-400">
                          Aucun événement d'audit ne correspond aux filtres saisis.
                        </td>
                      </tr>
                    ) : (
                      filteredAuditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {log.timestamp.replace('T', ' ').slice(0, 19)}
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{log.login}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{log.role}</div>
                          </td>
                          <td className="p-3">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              log.action.includes('ORGANIGRAMME') || log.action.includes('STRUCTURE')
                                ? 'bg-indigo-100 text-indigo-900 border border-indigo-200'
                                : log.action.includes('PERMISSION') || log.action.includes('DROITS')
                                  ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                  : log.action.includes('TEXTE_JURIDIQUE')
                                    ? 'bg-purple-100 text-purple-900 border border-purple-200'
                                    : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                            }`}>
                              {log.action}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-[11px] text-slate-700">
                            {log.entiteId || log.entite}
                          </td>
                          <td className="p-3 text-[11px] text-slate-600 max-w-xs truncate" title={log.baseLegaleConcernee}>
                            {log.baseLegaleConcernee || 'Règlement Intérieur'}
                          </td>
                          <td className="p-3 font-mono text-[9px] text-slate-400 truncate max-w-xs" title={log.hashWorm}>
                            {log.hashWorm ? `${log.hashWorm.slice(0, 16)}...` : 'N/A'}
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLogForDetails(log);
                                setIsLogDetailsModalOpen(true);
                              }}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded text-[11px] cursor-pointer transition-colors"
                            >
                              Inspecter Diff
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 5 : AUDIT & CONFORMITÉ RÉPUBLICAINE + STANDARDS 2026 PTF --- */}
      {activeTab === 'AUDIT_CONFORMITE' && (
        <div className="space-y-6">
          {/* Script d'Audit Automatisé du Tableau de Bord National (Cabinet, DREN, Société Civile, Diaspora) */}
          <AuditTableauDeBordNationalScript
            currentUser={currentUser}
            onNavigateToModule={onNavigateToModule}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded inline-flex border border-emerald-200 mb-1">
                  Audit Républicain en Temps Réel · Standards 2026
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Rapport de Conformité, Intégrité Institutionnelle et Standards PTF 2026
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sous le haut patronage de <strong>Mr Le Ministre de l&apos;Éducation Nationale</strong>, de l&apos;Alphabétisation et de la Promotion des Langues Nationales.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setConformiteRapport(AdminPlatformService.verifierConformitePlatforme())}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Réexécuter l'Audit Républicain
              </button>
            </div>

            {/* Contrôles statutaires */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {conformiteRapport.detailsControles.map((ctrl, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 text-xs">{ctrl.regle}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      ctrl.statut === 'VALIDE' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : ctrl.statut === 'ATTENTION' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-rose-100 text-rose-800'
                    }`}>
                      {ctrl.statut}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ctrl.description}</p>
                  <div className="text-xs font-bold text-slate-800 pt-1 border-t border-slate-200/60">
                    Constat : {ctrl.valeur}
                  </div>
                </div>
              ))}
            </div>

            {/* Enjeux 2026 : Anticiper les défis techniques, administratifs et avec les PTF */}
            <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-700" />
                Anticipation des Défis Techniques, Juridiques & Partenaires Techniques et Financiers (PTF 2026)
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Le SIGEA V5.0 intègre les exigences de la Stratégie Sectorielle de l'Éducation (PSEF) et les recommandations conjointes des bailleurs de fonds :
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                <div className="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-emerald-700" />
                    Banque Mondiale & UNESCO
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Indicateurs DLI certifiés : équité d'affectation des enseignants, ratio élèves/maître maîtrisé et fin des postes fantômes via le matricule FP unique.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <HardDriveDownload className="w-3.5 h-3.5 text-blue-700" />
                    Résilience & Mode Hors-Ligne
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Continuité opérationnelle garantie pour les établissements de Tillabéri, Diffa et Agadez : cache local WORM et réconciliation dès reconnexion.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                    Souveraineté des Données
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Hébergement exclusif sur territoire nigérien, signature certifiée et scellement WORM inaltérable opposable aux cours constitutionnelles et financières.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 8 : VÉRIFICATEUR DE CONFORMITÉ STATUTAIRE --- */}
      {activeTab === 'CONFORMITE_STATUTAIRE' && (
        <StatutoryComplianceChecker 
          currentUser={currentUser}
          onNavigateToOrganigramme={() => setActiveTab('ORGANIGRAMME')}
        />
      )}

      {/* --- ONGLET 9 : VISUALISATIONS RECHARTS & SUIVI DES DIRECTIVES --- */}
      {activeTab === 'ANALYTICS_DIRECTIVES' && (
        <DirectivesAndComplianceVisualizations
          currentUser={currentUser}
        />
      )}

      {/* --- ONGLET 10 : SIMULATION WHAT-IF RESTRUCTURATION ORGANIGRAMME --- */}
      {activeTab === 'SIMULATION_WHATIF' && (
        <OrganigrammeWhatIfSimulator
          currentUser={currentUser}
          onOrganigrammeUpdated={() => {
            setStructures([...AdminPlatformService.getStructuresOrganigramme()]);
            setConformiteRapport(AdminPlatformService.verifierConformitePlatforme());
          }}
        />
      )}

      {/* --- ONGLET 11 : PILOTAGE BUDGÉTAIRE DES RÉFORMES ADMINISTRATIVES (LOLF) --- */}
      {activeTab === 'PILOTAGE_BUDGETAIRE' && (
        <ModulePilotageBudgetaireReformes
          currentUser={currentUser}
        />
      )}

      {/* --- ONGLET 12 : VEILLE STRATÉGIQUE ET PROSPECTIVE ÉDUCATIVE (PTF & INDICATEURS NATIONAUX) --- */}
      {activeTab === 'VEILLE_STRATEGIQUE' && (
        <ModuleVeilleProspective
          currentUser={currentUser}
        />
      )}

      {/* --- ONGLET 13 : CENTRE DE NOTIFICATIONS PUSH & ALERTES AUTOMATISÉES TEMPS RÉEL --- */}
      {activeTab === 'NOTIFICATIONS_PUSH' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
            {/* En-tête officiel du centre push */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded inline-flex items-center gap-1.5 border border-amber-200">
                    <Radio className="w-3.5 h-3.5 animate-pulse text-amber-700" />
                    Service Push Automatisé Actif (Latence &lt; 1.2s)
                  </span>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                    Traçabilité WORM & Multi-Canaux
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    Diffusion Ciblée par Rôles Républicains
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <BellRing className="w-5 h-5 text-amber-600" />
                  Centre de Notifications Push Automatisé & Alertes Ministérielles en Temps Réel
                </h3>
                <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
                  Alerte instantanément les acteurs clés (Ministre, Secrétaire Général, DREN, DDEN, DRH, DRFM) lors des <strong>modifications de la chaîne d'approbation</strong>, des <strong>mises à jour de textes juridiques</strong>, des <strong>décisions budgétaires LOLF</strong> ou des <strong>alertes de conformité statutaire</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined' && 'Notification' in window) {
                      Notification.requestPermission().then(perm => {
                        if (perm === 'granted') {
                          setReorgNotification({
                            type: 'success',
                            message: 'Notifications push du navigateur autorisées pour le SIGEA-MEN.'
                          });
                          setTimeout(() => setReorgNotification(null), 5000);
                        }
                      });
                    }
                  }}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Bell className="w-4 h-4 text-slate-600" />
                  Activer Push Navigateur
                </button>

                <button
                  type="button"
                  onClick={() => AdminPushNotificationService.toutMarquerCommeLu()}
                  className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-300" />
                  Tout Marquer Comme Lu
                </button>
              </div>
            </div>

            {/* Basculeur de Vue : Flux Push DSI vs Centre Global de Notifications Unifiées */}
            <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setShowGlobalUnifiedFeed(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !showGlobalUnifiedFeed
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Flux Push Administrateur DSI
              </button>
              <button
                type="button"
                onClick={() => setShowGlobalUnifiedFeed(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  showGlobalUnifiedFeed
                    ? 'bg-amber-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Centre Global de Notifications (Approbations, Pédagogie, Maintenance)
              </button>
            </div>

            {showGlobalUnifiedFeed && (
              <div className="mt-2">
                <GlobalNotificationCenter
                  currentUser={currentUser}
                  mode="STANDALONE_FEED"
                  onNavigateToModule={onNavigateToModule}
                />
              </div>
            )}

            {/* Cartes métriques du service de notifications */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                <div className="text-[10px] text-slate-500 font-semibold uppercase">Total Alertes Émises</div>
                <div className="text-xl font-black text-slate-900">{pushNotifs.length}</div>
                <div className="text-[10px] text-slate-500">Traçabilité WORM garantie</div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-0.5">
                <div className="text-[10px] text-amber-800 font-semibold uppercase">Alertes Non Lues</div>
                <div className="text-xl font-black text-amber-800">{unreadPushCount}</div>
                <div className="text-[10px] text-amber-700 font-bold">À traiter en priorité</div>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-0.5">
                <div className="text-[10px] text-rose-800 font-semibold uppercase">Critiques / Souveraines</div>
                <div className="text-xl font-black text-rose-800">
                  {pushNotifs.filter(n => n.severite === 'CRITIQUE_SOUVERAIN').length}
                </div>
                <div className="text-[10px] text-rose-700 font-medium">Textes républicains & sécurité</div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-0.5">
                <div className="text-[10px] text-emerald-800 font-semibold uppercase">Taux de Délivrabilité</div>
                <div className="text-xl font-black text-emerald-800">99.8%</div>
                <div className="text-[10px] text-emerald-700 font-medium">Latence moyenne : 840ms</div>
              </div>
            </div>

            {/* Formulaire d'émission manuelle d'une alerte push ministérielle */}
            <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-2">
                  <SendHorizontal className="w-4 h-4 text-amber-700" />
                  Diffuser une Notification Push Ministérielle Immédiate
                </h4>
                {isPushSuccess && (
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded flex items-center gap-1 animate-fadeIn">
                    <CheckCircle className="w-3.5 h-3.5" /> Notification push diffusée avec succès !
                  </span>
                )}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newPushTitre.trim() || !newPushMessage.trim()) return;
                  await AdminPushNotificationService.emettreNotificationPush({
                    typeEvenement: newPushType,
                    titre: newPushTitre.trim(),
                    message: newPushMessage.trim(),
                    severite: newPushSeverite,
                    destinatairesRoles: newPushRoles,
                    lienModuleCible: 'ADMIN_PLATEFORME',
                    declencheurAdmin: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`,
                    referenceDocumentaire: newPushRef.trim() || undefined
                  }, currentUser);
                  setNewPushTitre('');
                  setNewPushMessage('');
                  setIsPushSuccess(true);
                  setTimeout(() => setIsPushSuccess(false), 4000);
                }}
                className="space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Type d'Événement :</label>
                    <select
                      value={newPushType}
                      onChange={(e) => setNewPushType(e.target.value as AdminPushNotification['typeEvenement'])}
                      className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium"
                    >
                      <option value="CHAINE_APPROBATION">Chaîne d'Approbation (Modification de circuit)</option>
                      <option value="TEXTE_JURIDIQUE">Texte Juridique (Nouveau décret / arrêté)</option>
                      <option value="BUDGET_REFORME">Budget Réforme (LOLF / Crédits)</option>
                      <option value="CONFORMITE_STATUTAIRE">Conformité Statutaire (Alerte RH)</option>
                      <option value="AUDIT_SECURITE">Audit de Sécurité & WORM</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Sévérité :</label>
                    <select
                      value={newPushSeverite}
                      onChange={(e) => setNewPushSeverite(e.target.value as AdminPushNotification['severite'])}
                      className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium"
                    >
                      <option value="INFO">Information Normale</option>
                      <option value="URGENT">Urgent (Action requise)</option>
                      <option value="CRITIQUE_SOUVERAIN">Critique Souverain (Ministre & SG)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Référence Documentaire :</label>
                    <input
                      type="text"
                      value={newPushRef}
                      onChange={(e) => setNewPushRef(e.target.value)}
                      placeholder="Ex: Arrêté N° 0117/MEN/SG"
                      className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Titre de l'Alerte :</label>
                    <input
                      type="text"
                      value={newPushTitre}
                      onChange={(e) => setNewPushTitre(e.target.value)}
                      placeholder="Ex: Révision du circuit d'approbation des mutations"
                      required
                      className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Corps du Message Push :</label>
                    <input
                      type="text"
                      value={newPushMessage}
                      onChange={(e) => setNewPushMessage(e.target.value)}
                      placeholder="Ex: L'échelon DREN valide désormais directement sous 48h..."
                      required
                      className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
                    <span className="font-bold">Rôles cibles :</span>
                    <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-mono">
                      Ministre, SG, DREN, DDEN, DRH, DRFM
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                  >
                    <SendHorizontal className="w-3.5 h-3.5" />
                    Diffuser la Notification Push en Temps Réel
                  </button>
                </div>
              </form>
            </div>

            {/* Barre de filtrage des notifications */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Bell className="w-4 h-4 text-slate-500" />
                Historique des Notifications Push Émises ({pushNotifs.length})
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={pushFilterType}
                  onChange={(e) => setPushFilterType(e.target.value)}
                  className="text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="TOUS">Tous les types d'événements</option>
                  <option value="CHAINE_APPROBATION">Chaînes d'Approbation</option>
                  <option value="TEXTE_JURIDIQUE">Textes Juridiques</option>
                  <option value="BUDGET_REFORME">Budget LOLF</option>
                  <option value="CONFORMITE_STATUTAIRE">Conformité Statutaire</option>
                  <option value="AUDIT_SECURITE">Audit Sécurité</option>
                </select>

                <select
                  value={pushFilterSeverite}
                  onChange={(e) => setPushFilterSeverite(e.target.value)}
                  className="text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="TOUTES">Toutes les sévérités</option>
                  <option value="INFO">Information Normale</option>
                  <option value="URGENT">Urgent</option>
                  <option value="CRITIQUE_SOUVERAIN">Critique Souverain</option>
                </select>
              </div>
            </div>

            {/* Liste des alertes push */}
            <div className="space-y-3">
              {pushNotifs
                .filter(n => pushFilterType === 'TOUS' || n.typeEvenement === pushFilterType)
                .filter(n => pushFilterSeverite === 'TOUTES' || n.severite === pushFilterSeverite)
                .map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-xl border transition-all ${
                      !notif.estLue
                        ? 'bg-amber-50/60 border-amber-300 shadow-2xs'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            notif.severite === 'CRITIQUE_SOUVERAIN'
                              ? 'bg-rose-100 text-rose-900 border border-rose-200'
                              : notif.severite === 'URGENT'
                                ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                : 'bg-blue-100 text-blue-900 border border-blue-200'
                          }`}>
                            {notif.severite}
                          </span>

                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {notif.typeEvenement}
                          </span>

                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(notif.dateEmission).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>

                          {!notif.estLue && (
                            <span className="text-[9px] font-black uppercase text-amber-800 bg-amber-200/80 px-1.5 py-0.2 rounded">
                              Non lue
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-900">
                          {notif.titre}
                        </h4>

                        <p className="text-xs text-slate-700 leading-relaxed">
                          {notif.message}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500">
                          <div>
                            Émetteur / Déclencheur : <strong className="text-slate-700">{notif.declencheurAdmin}</strong>
                          </div>
                          {notif.referenceDocumentaire && (
                            <div>
                              Base : <strong className="text-slate-700">{notif.referenceDocumentaire}</strong>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <span>Destinataires :</span>
                            <span className="font-mono text-[10px] text-slate-600">
                              {notif.destinatairesRoles.join(', ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                        {!notif.estLue && (
                          <button
                            type="button"
                            onClick={() => AdminPushNotificationService.marquerCommeLue(notif.id)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                          >
                            Marquer lue
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 14 : SNAPSHOT DE DONNÉES & ARCHIVAGE GLOBAL --- */}
      {activeTab === 'SNAPSHOT_DONNEES' && (
        <DataSnapshotManager currentUser={currentUser} />
      )}

      {/* --- ONGLET 15 : RACCOURCIS CLAVIER GLOBAUX & REBINDING --- */}
      {activeTab === 'RACCOURCIS_CLAVIER' && (
        <ShortcutManagerPanel />
      )}

      {/* --- MODAL DE SIMULATION WHAT-IF DE RESTRUCTURATION D'ORGANIGRAMME --- */}
      {isWhatIfModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-50 rounded-2xl max-w-6xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-900 text-white flex items-center justify-center shadow-xs">
                  <GitMerge className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">
                    Simulateur 'What-If' : Restructuration de Service & Impact sur les Chaînes d'Approbation
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Mesure en temps réel des conséquences sur les circuits de visas ministériels, les délais légaux et la conformité statutaire avant validation officielle.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsWhatIfModalOpen(false);
                  setWhatIfSourceId(undefined);
                  setWhatIfTargetId(undefined);
                }}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <OrganigrammeWhatIfSimulator
              currentUser={currentUser}
              initialSourceId={whatIfSourceId}
              initialTargetId={whatIfTargetId}
              isModalMode={true}
              onCloseModal={() => {
                setIsWhatIfModalOpen(false);
                setWhatIfSourceId(undefined);
                setWhatIfTargetId(undefined);
              }}
              onOrganigrammeUpdated={() => {
                setStructures([...AdminPlatformService.getStructuresOrganigramme()]);
                setConformiteRapport(AdminPlatformService.verifierConformitePlatforme());
              }}
            />
          </div>
        </div>
      )}

      {/* --- MODAL DE MODIFICATION ET CONTRÔLE DE COHÉRENCE DES DROITS D'ACCÈS --- */}
      {isPermModalOpen && selectedActeur && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border-2 border-blue-600/30 shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-mono font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded inline-block">
                  Moteur de Règles RBAC/ABAC
                </div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Ajustement des Droits : {selectedActeur.prenom} {selectedActeur.nom}
                </h3>
                <p className="text-xs text-slate-500">
                  Rang : Niveau {selectedActeur.niveau} ({selectedActeur.roleLibelle}) · Acte : {selectedActeur.baseLegaleNomination.reference}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPermModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Diagnostic du Moteur de Règles */}
            <div className={`p-4 rounded-xl border space-y-2 ${
              editCoherenceReport.estValide 
                ? 'bg-emerald-50/70 border-emerald-200' 
                : 'bg-rose-50/70 border-rose-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold flex items-center gap-1.5 ${
                  editCoherenceReport.estValide ? 'text-emerald-900' : 'text-rose-900'
                }`}>
                  {editCoherenceReport.estValide ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertOctagon className="w-4 h-4 text-rose-600" />
                  )}
                  Score de Cohérence Régaliène : {editCoherenceReport.scoreCoherence}%
                </span>

                {!editCoherenceReport.estValide && (
                  <button
                    type="button"
                    onClick={handleAutoHarmonizeEdit}
                    className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-[10px] font-bold cursor-pointer shadow-2xs transition-colors"
                  >
                    Auto-Harmoniser selon les Normes
                  </button>
                )}
              </div>

              {editCoherenceReport.anomalies.length > 0 && (
                <div className="space-y-1.5 pt-1 text-xs">
                  {editCoherenceReport.anomalies.map((anom, idx) => (
                    <div key={idx} className={`p-2 rounded text-[11px] ${
                      anom.severite === 'BLOQUANT' ? 'bg-white/80 text-rose-800 border border-rose-200' : 'bg-white/80 text-amber-800 border border-amber-200'
                    }`}>
                      <div className="font-bold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {anom.regle} ({anom.severite})
                      </div>
                      <div className="text-slate-700 mt-0.5">{anom.message}</div>
                      <div className="text-[10px] text-emerald-800 font-semibold mt-0.5">Recommandation : {anom.recommandation}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Périmètre territorial */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Périmètre Territorial Assigné :</label>
              <select
                value={permPerimetre}
                onChange={(e) => setPermPerimetre(e.target.value as any)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white font-bold"
              >
                <option value="NATIONAL">National (Toutes structures du pays)</option>
                <option value="REGIONAL">Régional (Circonscription DREN)</option>
                <option value="DEPARTEMENTAL">Départemental (Circonscription DDEN)</option>
                <option value="CIRCONSCRIPTION">Circonscription ICEP</option>
                <option value="ETABLISSEMENT">Établissement Uniquement (UEI)</option>
              </select>
            </div>

            {/* Commandes autorisées */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Commandes Républicaines :</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { key: 'lecture', label: 'Lecture / Consultation' },
                  { key: 'saisieModification', label: 'Saisie / Modification (Créateur)' },
                  { key: 'visaHierarchique', label: 'Visa Hiérarchique N+1' },
                  { key: 'validationRegalienne', label: 'Validation Régaliène (Réserve)' },
                  { key: 'signatureElectronique', label: 'Signature Électronique WORM' },
                  { key: 'delegationEquipe', label: 'Délégation d\'Autorité à l\'Équipe' },
                  { key: 'ordonnancementFinancier', label: 'Ordonnancement Financier' },
                  { key: 'scellementWorm', label: 'Scellement WORM SHA-256' }
                ].map((c) => (
                  <label key={c.key} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(permCommandes as any)[c.key]}
                      onChange={(e) => setPermCommandes({ ...permCommandes, [c.key]: e.target.checked })}
                      className="rounded text-emerald-600"
                    />
                    <span className="font-semibold text-slate-800">{c.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsPermModalOpen(false)}
                className="px-3.5 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer font-bold text-xs"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                disabled={!editCoherenceReport.estValide}
                className={`px-4 py-2 rounded-lg font-bold text-xs cursor-pointer shadow-xs ${
                  editCoherenceReport.estValide
                    ? 'bg-blue-700 hover:bg-blue-800 text-white'
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                }`}
              >
                Valider et Sceller les Droits
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DE CRÉATION RÉPUBLICAINE D'ACTEUR (5 ÉTAPES) --- */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full border-2 border-emerald-700/30 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-800 rounded-xl text-white">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-emerald-300 font-bold uppercase tracking-wider">
                    Fonction Publique Nigérienne · Loi 2007-26 & Arrêté 0117/MEN
                  </div>
                  <h3 className="text-base font-black">
                    Création & Habilitation d'un Acteur Régalien (Étape {createStep} / 5)
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-emerald-300 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stepper visuel */}
            <div className="bg-slate-50 px-6 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
              {[
                { n: 1, label: 'Identité Civile' },
                { n: 2, label: 'Statut FP' },
                { n: 3, label: 'Organigramme' },
                { n: 4, label: 'Acte Nomination' },
                { n: 5, label: 'Droits & Accès' }
              ].map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => setCreateStep(s.n)}
                  className={`flex items-center gap-1.5 font-bold cursor-pointer ${
                    createStep === s.n ? 'text-emerald-800' : 'text-slate-400'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${
                    createStep === s.n ? 'bg-emerald-800 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {s.n}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              ))}
            </div>

            {/* Corps du formulaire */}
            <form onSubmit={handleCreateActeur} className="p-6 space-y-5 overflow-y-auto flex-1">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* ÉTAPE 1 : IDENTITÉ CIVILE & ÉTAT CIVIL */}
              {createStep === 1 && (
                <div className="space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">1. Identité Civile & État Civil de l'Agent</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nom de Famille *</label>
                      <input
                        type="text"
                        required
                        value={formNom}
                        onChange={(e) => setFormNom(e.target.value)}
                        placeholder="Ex: Abdoulaye, Moussa, Garba..."
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Prénom(s) *</label>
                      <input
                        type="text"
                        required
                        value={formPrenom}
                        onChange={(e) => setFormPrenom(e.target.value)}
                        placeholder="Ex: Fatima, Idrissa, Harouna..."
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Genre *</label>
                      <select
                        value={formGenre}
                        onChange={(e) => setFormGenre(e.target.value as 'M' | 'F')}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="M">Masculin</option>
                        <option value="F">Féminin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Date de Naissance *</label>
                      <input
                        type="date"
                        required
                        value={formDateNaissance}
                        onChange={(e) => setFormDateNaissance(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Lieu de Naissance *</label>
                      <input
                        type="text"
                        required
                        value={formLieuNaissance}
                        onChange={(e) => setFormLieuNaissance(e.target.value)}
                        placeholder="Ex: Maradi, Zinder, Niamey..."
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro NINA / NPI *</label>
                      <input
                        type="text"
                        required
                        value={formNina}
                        onChange={(e) => setFormNina(e.target.value)}
                        placeholder="Ex: NER-1985-FP-009412"
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Téléphone de Contact</label>
                      <input
                        type="tel"
                        value={formTelephone}
                        onChange={(e) => setFormTelephone(e.target.value)}
                        placeholder="+227 96 00 00 00"
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Email Officiel</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="agent@education.gouv.ne"
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 2 : STATUT FONCTION PUBLIQUE */}
              {createStep === 2 && (
                <div className="space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">2. Modalités et Procédures de la Fonction Publique Nigérienne</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Matricule Fonction Publique (Format Réglementaire) *</label>
                      <input
                        type="text"
                        required
                        value={formMatricule}
                        onChange={(e) => setFormMatricule(e.target.value)}
                        placeholder="Ex: MAT-88412 ou ENS-99412"
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono font-bold text-emerald-800"
                      />
                      <span className="text-[10px] text-slate-500">Validation temps réel Zéro Doublon active.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Type d'Engagement Statutaire *</label>
                      <select
                        value={formTypePersonnel}
                        onChange={(e) => setFormTypePersonnel(e.target.value as any)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="FONCTIONNAIRE">Fonctionnaire Titularisé (Loi 2007-26)</option>
                        <option value="CONTRACTUEL_ETAT">Contractuel de l'État (MEN)</option>
                        <option value="APPEL_SNU">Appelé du Service National (SNU)</option>
                        <option value="VOLONTAIRE">Volontaire de l'Éducation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Corps Fonction Publique *</label>
                      <input
                        type="text"
                        required
                        value={formCorps}
                        onChange={(e) => setFormCorps(e.target.value)}
                        placeholder="Ex: Cadre de l'Enseignement, Administration..."
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Cadre Statutaire *</label>
                      <input
                        type="text"
                        required
                        value={formCadre}
                        onChange={(e) => setFormCadre(e.target.value)}
                        placeholder="Ex: Instituteurs, Attachés d'Administration..."
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Catégorie Fonction Publique *</label>
                      <select
                        value={formCategorie}
                        onChange={(e) => setFormCategorie(e.target.value as any)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                      >
                        <option value="A1">Catégorie A1 (Hauts Cadres / Inspecteurs / DGs)</option>
                        <option value="A2">Catégorie A2 (Cadres Supérieurs / Professeurs CEG)</option>
                        <option value="B1">Catégorie B1 (Cadres Moyens / Instituteurs)</option>
                        <option value="B2">Catégorie B2 (Adjoints Techniques)</option>
                        <option value="C">Catégorie C (Agents d'Exécution)</option>
                        <option value="D">Catégorie D (Personnel d'Appui)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Échelon (1 à 12)</label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={formEchelon}
                          onChange={(e) => setFormEchelon(Number(e.target.value))}
                          className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Indice de Solde</label>
                        <input
                          type="number"
                          value={formIndice}
                          onChange={(e) => setFormIndice(Number(e.target.value))}
                          className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Position Statutaire *</label>
                      <select
                        value={formPositionStatutaire}
                        onChange={(e) => setFormPositionStatutaire(e.target.value as any)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="ACTIVITE">En Activité</option>
                        <option value="DETACHEMENT">En Détachement</option>
                        <option value="DISPONIBILITE">En Disponibilité</option>
                        <option value="STAGE">En Stage de Formation</option>
                        <option value="SOUS_LES_DRAPEAUX">Sous les Drapeaux</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 3 : ORGANIGRAMME & RATTACHEMENT HIÉRARCHIQUE */}
              {createStep === 3 && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <strong>Règle Zéro Orphelin :</strong> Tout acteur doit obligatoirement être relié à un supérieur N+1 identifié dans l'organigramme de l'État.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Institution de Rattachement *</label>
                      <select
                        value={formInstitution}
                        onChange={(e) => setFormInstitution(e.target.value as any)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                      >
                        <option value="PRESIDENCE">Présidence de la République</option>
                        <option value="PRIMATURE">Primature (Chef du Gouvernement)</option>
                        <option value="MINISTERE_CENTRAL">Ministère Central (Cabinet / SG / DGs)</option>
                        <option value="DREN">Direction Régionale (DREN)</option>
                        <option value="DDEN">Direction Départementale (DDEN)</option>
                        <option value="ICEP">Inspection Pédagogique (ICEP)</option>
                        <option value="ETABLISSEMENT">Établissement Scolaire (UEI)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Structure Administrative d'Affectation *</label>
                      <select
                        value={formStructureId}
                        onChange={(e) => setFormStructureId(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white"
                      >
                        {structures.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nom} ({s.codeStructure})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Supérieur Hiérarchique Direct N+1 (Obligatoire) *</label>
                      <select
                        value={formSuperieurId}
                        onChange={(e) => setFormSuperieurId(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-900"
                      >
                        {acteurs.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.prenom} {a.nom} — {a.roleLibelle} ({a.matricule})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Supérieur Hiérarchique N+2 (Contrôle Supérieur)</label>
                      <input
                        type="text"
                        value={formSuperieurN2}
                        onChange={(e) => setFormSuperieurN2(e.target.value)}
                        placeholder="Ex: Secrétaire Général, DREN Maradi..."
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Rôle SI Attribué *</label>
                      <select
                        value={formRoleSI}
                        onChange={(e) => {
                          setFormRoleSI(e.target.value as SIRole);
                          setFormRoleLibelle(e.target.selectedOptions[0].text);
                        }}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-mono"
                      >
                        <option value="ROLE_ENSEIGNANT">ROLE_ENSEIGNANT — Enseignant Titulaire</option>
                        <option value="ROLE_ETAB_DIR_PRIMAIRE">ROLE_ETAB_DIR_PRIMAIRE — Directeur École Primaire</option>
                        <option value="ROLE_ETAB_DIR_CEG">ROLE_ETAB_DIR_CEG — Principal CEG</option>
                        <option value="ROLE_ETAB_PROVISEUR">ROLE_ETAB_PROVISEUR — Proviseur de Lycée</option>
                        <option value="ROLE_ICEP_INSPECTOR">ROLE_ICEP_INSPECTOR — Inspecteur ICEP</option>
                        <option value="ROLE_DDEN_DIRECTOR">ROLE_DDEN_DIRECTOR — Directeur DDEN</option>
                        <option value="ROLE_DREN_DIRECTOR">ROLE_DREN_DIRECTOR — Directeur DREN</option>
                        <option value="ROLE_CHEF_DIVISION">ROLE_CHEF_DIVISION — Chef de Division Centrale</option>
                        <option value="ROLE_DIR_TECH">ROLE_DIR_TECH — Directeur Technique</option>
                        <option value="ROLE_DIR_DRH">ROLE_DIR_DRH — Directeur des Ressources Humaines</option>
                        <option value="ROLE_DG_ENSEIGNEMENTS">ROLE_DG_ENSEIGNEMENTS — Directeur Général Enseignements</option>
                        <option value="ROLE_SG">ROLE_SG — Secrétaire Général</option>
                        <option value="ROLE_MINISTRE">ROLE_MINISTRE — Ministre de l'Éducation</option>
                        <option value="ROLE_PRIMATURE">ROLE_PRIMATURE — Primature (Chef du Gouvernement)</option>
                        <option value="ROLE_PRESIDENCE">ROLE_PRESIDENCE — Présidence de la République</option>
                        <option value="ROLE_GOUVERNANCE_SIGEA">ROLE_GOUVERNANCE_SIGEA — Super Administrateur / DSI</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Niveau Hiérarchique (0 à 23)</label>
                      <input
                        type="number"
                        min={0}
                        max={23}
                        value={formNiveau}
                        onChange={(e) => setFormNiveau(Number(e.target.value) as HierarchyLevel)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 4 : ACTE DE NOMINATION & TEXTES JURIDIQUES */}
              {createStep === 4 && (
                <div className="space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">4. Acte Juridique de Nomination ou de Création (Titre I.7)</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Type d'Acte Régalien *</label>
                      <select
                        value={formTypeActe}
                        onChange={(e) => setFormTypeActe(e.target.value as any)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                      >
                        <option value="DECRET_PRESIDENTIEL">Décret Présidentiel (Chef de l'État)</option>
                        <option value="DECRET_PRIMATURE">Décret de la Primature (Premier Ministre)</option>
                        <option value="ARRETE_MINISTERIEL">Arrêté Ministériel (Ministre de l'Éducation)</option>
                        <option value="DECISION_SG">Décision du Secrétaire Général (SG)</option>
                        <option value="NOTE_SERVICE">Note de Service Officielle</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Référence Officielle de l'Acte *</label>
                      <input
                        type="text"
                        required
                        value={formRefActe}
                        onChange={(e) => setFormRefActe(e.target.value)}
                        placeholder="Ex: Arrêté N° 0924/MEN/SG/DRH"
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Date de Signature / Notification *</label>
                      <input
                        type="date"
                        required
                        value={formDateActe}
                        onChange={(e) => setFormDateActe(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Autorité Signataire *</label>
                      <input
                        type="text"
                        required
                        value={formSignataireActe}
                        onChange={(e) => setFormSignataireActe(e.target.value)}
                        placeholder="Ex: Ministre de l'Éducation Nationale"
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Scellement et intégrité :</span>
                    <p className="text-slate-600 text-[11px]">
                      Cet acte sera scellé dans le registre d'audit WORM avec une empreinte cryptographique SHA-256 unique.
                    </p>
                  </div>
                </div>
              )}

              {/* ÉTAPE 5 : DROITS D'ACCÈS, COMMANDES & MOTEUR DE RÈGLES */}
              {createStep === 5 && (
                <div className="space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">5. Matrice des Droits d'Accès aux Modules & Commandes</h4>
                  
                  {/* Carte d'Évaluation du Moteur de Règles Automatique */}
                  <div className={`p-4 rounded-xl border space-y-2 ${
                    creationCoherenceReport.estValide ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold flex items-center gap-1.5 ${
                        creationCoherenceReport.estValide ? 'text-emerald-900' : 'text-rose-900'
                      }`}>
                        {creationCoherenceReport.estValide ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertOctagon className="w-4 h-4 text-rose-600" />
                        )}
                        Score de Cohérence Régaliène : {creationCoherenceReport.scoreCoherence}%
                      </span>

                      {!creationCoherenceReport.estValide && (
                        <button
                          type="button"
                          onClick={handleAutoHarmonizeCreation}
                          className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-[10px] font-bold cursor-pointer shadow-2xs"
                        >
                          Auto-Harmoniser selon les Normes
                        </button>
                      )}
                    </div>

                    {creationCoherenceReport.anomalies.length > 0 && (
                      <div className="space-y-1.5 pt-1 text-xs">
                        {creationCoherenceReport.anomalies.map((anom, idx) => (
                          <div key={idx} className={`p-2 rounded text-[11px] ${
                            anom.severite === 'BLOQUANT' ? 'bg-white/80 text-rose-800 border border-rose-200' : 'bg-white/80 text-amber-800 border border-amber-200'
                          }`}>
                            <div className="font-bold flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              {anom.regle} ({anom.severite})
                            </div>
                            <div className="text-slate-700 mt-0.5">{anom.message}</div>
                            <div className="text-[10px] text-emerald-800 font-semibold mt-0.5">Recommandation : {anom.recommandation}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">Commandes Républicaines Autorisées :</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {[
                        { key: 'lecture', label: 'Lecture Seule' },
                        { key: 'saisieModification', label: 'Saisie / Création' },
                        { key: 'visaHierarchique', label: 'Visa N+1' },
                        { key: 'validationRegalienne', label: 'Validation Finale' },
                        { key: 'signatureElectronique', label: 'Signature WORM' },
                        { key: 'delegationEquipe', label: 'Délégation Équipe' },
                        { key: 'ordonnancementFinancier', label: 'Ordonnateur' },
                        { key: 'scellementWorm', label: 'Scellement DSI' }
                      ].map((cmd) => (
                        <label key={cmd.key} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(formCommandes as any)[cmd.key]}
                            onChange={(e) => setFormCommandes({ ...formCommandes, [cmd.key]: e.target.checked })}
                            className="rounded text-emerald-600"
                          />
                          <span className="font-semibold text-slate-800">{cmd.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Baromètre de Qualité en direct */}
                  <div className="pt-2">
                    <div className="text-xs font-bold text-slate-700 mb-1">Contrôle de Qualité Régalien du Formulaire :</div>
                    <DataQualityBarometer rapport={acteurFormQualityReport} />
                  </div>
                </div>
              )}

              {/* Boutons de navigation du formulaire */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  disabled={createStep === 1}
                  onClick={() => setCreateStep(createStep - 1)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 cursor-pointer ${
                    createStep === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  Précédent
                </button>

                {createStep < 5 ? (
                  <button
                    type="button"
                    onClick={() => setCreateStep(createStep + 1)}
                    className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    Suivant
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    Enregistrer et Habiliter l'Acteur Républicain
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL AJOUT DE STRUCTURE ORGANIGRAMME --- */}
      {isStructureModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-700" />
                Ajouter une Entité / Direction dans l'Organigramme
              </h3>
              <button
                type="button"
                onClick={() => setIsStructureModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStructure} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Désignation de la Structure *</label>
                <input
                  type="text"
                  required
                  value={structNom}
                  onChange={(e) => setStructNom(e.target.value)}
                  placeholder="Ex: Division des Bourses et Aides Scolaires"
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Code Structure (MDM) *</label>
                  <input
                    type="text"
                    required
                    value={structCode}
                    onChange={(e) => setStructCode(e.target.value)}
                    placeholder="Ex: MEN-DIV-BOURSES-07"
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type d'Entité *</label>
                  <select
                    value={structType}
                    onChange={(e) => setStructType(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="DIRECTION_TECHNIQUE">Direction Technique</option>
                    <option value="DIVISION">Division Centrale</option>
                    <option value="SERVICE">Service Déconcentré</option>
                    <option value="BUREAU">Bureau Opérationnel</option>
                    <option value="ETABLISSEMENT">Établissement Scolaire (UEI)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rattachement Supérieur (Structure Parente N+1) *</label>
                <select
                  value={structParentId}
                  onChange={(e) => setStructParentId(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                >
                  {structures.map((s) => (
                    <option key={s.id} value={s.id}>{s.nom} ({s.codeStructure})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Arrêté Ministériel ou Décret de Création *</label>
                <input
                  type="text"
                  required
                  value={structRefActe}
                  onChange={(e) => setStructRefActe(e.target.value)}
                  placeholder="Ex: Arrêté N° 0117/MEN/SG - Titre II"
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Responsable Provisoire</label>
                  <input
                    type="text"
                    value={structRespNom}
                    onChange={(e) => setStructRespNom(e.target.value)}
                    placeholder="Nom du Chef désigné"
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Région</label>
                  <select
                    value={structRegion}
                    onChange={(e) => setStructRegion(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                  >
                    {['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Agadez', 'Dosso', 'Tillabéri', 'Diffa'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsStructureModalOpen(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold cursor-pointer shadow-xs"
                >
                  Créer et Rattacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL CERTIFICAT RÉPUBLICAIN D'HABILITATION --- */}
      {isCertificatModalOpen && selectedActeur && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-300 shadow-2xl p-6 space-y-5">
            <div className="text-center border-b-2 border-emerald-800 pb-4 space-y-1">
              <div className="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-900">
                RÉPUBLIQUE DU NIGER · MINISTÈRE DE L'ÉDUCATION NATIONALE
              </div>
              <h3 className="text-lg font-black text-slate-900">
                CERTIFICAT OFFICIEL D'HABILITATION & DE NOMINATION SIGEA
              </h3>
              <p className="text-[11px] text-slate-500">
                Généré en vertu du Statut Général de la Fonction Publique (Loi 2007-26) et de l'Arrêté N° 0117/MEN
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Identité de l'Acteur</div>
                <div className="text-sm font-bold text-slate-900">{selectedActeur.prenom} {selectedActeur.nom}</div>
                <div>Matricule FP : <strong className="font-mono text-emerald-800">{selectedActeur.matricule}</strong></div>
                <div>NINA / NPI : <span className="font-mono">{selectedActeur.nina}</span></div>
                <div>Corps : {selectedActeur.corps}</div>
                <div>Catégorie : <strong>{selectedActeur.categorie}</strong> · Échelon {selectedActeur.echelon}</div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Rattachement & Organigramme</div>
                <div className="font-bold text-slate-900">{selectedActeur.roleLibelle}</div>
                <div>Structure : {selectedActeur.structureNom}</div>
                <div>Supérieur N+1 : <strong className="text-slate-900">{selectedActeur.superieurHierarchiqueNom}</strong></div>
                <div>Matricule N+1 : <span className="font-mono">{selectedActeur.superieurHierarchiqueMatricule}</span></div>
                <div>Périmètre : <span className="font-bold text-purple-800">{selectedActeur.perimetreTerritorial}</span></div>
              </div>
            </div>

            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs space-y-1">
              <div className="text-[10px] uppercase font-bold text-emerald-900">Base Légale & Sceau Cryptographique WORM</div>
              <div>Acte de nomination : <strong className="text-emerald-950">{selectedActeur.baseLegaleNomination.reference}</strong> ({selectedActeur.baseLegaleNomination.typeActe})</div>
              <div>Signé le {selectedActeur.baseLegaleNomination.dateSignature} par {selectedActeur.baseLegaleNomination.signataire}</div>
              <div className="font-mono text-[9px] text-emerald-700 truncate">
                Empreinte WORM SHA-256 : {selectedActeur.empreinteWormSha256}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-[10px] text-slate-400 font-mono">Date d'émission : {new Date().toLocaleDateString('fr-FR')}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimer / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setIsCertificatModalOpen(false)}
                  className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 1 : FICHE DÉTAILLÉE D'UNE VERSION DE TEXTE JURIDIQUE --- */}
      {isVersionDetailsModalOpen && selectedVersionForDetails && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-300 shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-emerald-800 pb-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded">
                    {selectedVersionForDetails.codeStructure}
                  </span>
                  <span className="font-mono text-[10px] font-black px-2 py-0.5 rounded bg-purple-100 text-purple-900">
                    {selectedVersionForDetails.version}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    selectedVersionForDetails.statut === 'EN_VIGUEUR' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {selectedVersionForDetails.statut}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {selectedVersionForDetails.reference}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Rattaché à : {selectedVersionForDetails.structureNom}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsVersionDetailsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[10px] uppercase font-bold text-slate-500">Titre Officiel de l'Acte</div>
                <div className="text-sm font-bold text-slate-900">{selectedVersionForDetails.titre}</div>
                <div className="text-slate-600 text-[11px] pt-1 leading-relaxed">
                  {selectedVersionForDetails.resumeChangements}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Autorité Signataire</div>
                  <div className="font-bold text-slate-900">{selectedVersionForDetails.signataire}</div>
                  <div className="text-slate-500">{selectedVersionForDetails.signataireRole}</div>
                  <div className="pt-1 text-slate-700">Type d'acte : <strong>{selectedVersionForDetails.typeActe}</strong></div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Calendrier Réglementaire</div>
                  <div>Date de Signature : <strong>{selectedVersionForDetails.dateSignature}</strong></div>
                  <div>Date d'Entrée en Vigueur : <strong className="text-emerald-800">{selectedVersionForDetails.dateEffet}</strong></div>
                  {selectedVersionForDetails.numeroJO && <div>Publication JO : <span className="font-mono">{selectedVersionForDetails.numeroJO}</span></div>}
                </div>
              </div>

              {/* Attributions détaillées */}
              {selectedVersionForDetails.modificationsAttributions && selectedVersionForDetails.modificationsAttributions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase text-slate-700">
                    Attributions & Missions Réglementaires Révisées :
                  </div>
                  <div className="space-y-2">
                    {selectedVersionForDetails.modificationsAttributions.map((mod, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                        <div className="font-bold text-slate-900 flex items-center justify-between">
                          <span>{mod.domaine}</span>
                          {mod.baseArticle && <span className="text-[10px] font-mono text-purple-700">{mod.baseArticle}</span>}
                        </div>
                        <div className="text-slate-500 text-[11px]">
                          <strong>Attribution Antérieure :</strong> {mod.avant}
                        </div>
                        <div className="text-emerald-900 font-semibold bg-emerald-50/80 p-1.5 rounded text-[11px]">
                          <strong>Nouvelle Attribution Homologuée :</strong> {mod.apres}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Impact sur l'Organigramme</div>
                  <div className="text-xs text-slate-800 mt-0.5">{selectedVersionForDetails.impactOrganigramme}</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Impact sur les Postes & Effectifs</div>
                  <div className="text-xs text-slate-800 mt-0.5">{selectedVersionForDetails.impactPostes}</div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 font-mono text-[10px] text-emerald-900 space-y-0.5">
                <div className="font-bold uppercase tracking-wider text-[9px] text-emerald-800">Scellement Numérique WORM SHA-256</div>
                <div className="truncate">{selectedVersionForDetails.empreinteSha256}</div>
                <div className="text-slate-500">Numéro d'archive : {selectedVersionForDetails.fichierRef}</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsVersionDetailsModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 2 : COMPARATIF DE DEUX VERSIONS (DIFF HISTORIQUE) --- */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-300 shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-mono font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded inline-block">
                  Audit Diff Réglementaire
                </div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Diff className="w-5 h-5 text-purple-700" />
                  Comparateur Chronologique des Textes et Attributions Juridiques
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sélecteurs des deux versions à comparer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Version Source (Base / Antérieure) :</label>
                <select
                  value={compareVersion1Id || (textesVersions[1] ? textesVersions[1].id : '')}
                  onChange={(e) => setCompareVersion1Id(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-medium"
                >
                  {textesVersions.map(t => (
                    <option key={t.id} value={t.id}>{t.codeStructure} · {t.reference} ({t.version} - {t.statut})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Version Cible (Révisée / Récente) :</label>
                <select
                  value={compareVersion2Id || (textesVersions[0] ? textesVersions[0].id : '')}
                  onChange={(e) => setCompareVersion2Id(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-medium"
                >
                  {textesVersions.map(t => (
                    <option key={t.id} value={t.id}>{t.codeStructure} · {t.reference} ({t.version} - {t.statut})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Rendu du diff comparatif */}
            {(() => {
              const v1Id = compareVersion1Id || (textesVersions[1] ? textesVersions[1].id : '');
              const v2Id = compareVersion2Id || (textesVersions[0] ? textesVersions[0].id : '');
              const diffResult = AdminPlatformService.comparerVersionsTextes(v1Id, v2Id);

              if (!diffResult) {
                return <div className="text-center text-xs text-slate-500 py-6">Veuillez sélectionner deux versions distinctes.</div>;
              }

              return (
                <div className="space-y-4 text-xs">
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-900 text-xs">
                    {diffResult.resumeImpact}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Colonne Version 1 */}
                    <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          {diffResult.v1.version}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">{diffResult.v1.statut}</span>
                      </div>
                      <div className="font-bold text-slate-900">{diffResult.v1.reference}</div>
                      <div className="text-slate-600">{diffResult.v1.titre}</div>
                      <div className="text-slate-500 text-[11px]">Signataire : {diffResult.v1.signataire}</div>
                      <div className="text-slate-500 text-[11px]">Date : {diffResult.v1.dateSignature}</div>
                    </div>

                    {/* Colonne Version 2 */}
                    <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/20 space-y-2">
                      <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                        <span className="font-mono text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                          {diffResult.v2.version}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700">{diffResult.v2.statut}</span>
                      </div>
                      <div className="font-bold text-emerald-950">{diffResult.v2.reference}</div>
                      <div className="text-slate-700">{diffResult.v2.titre}</div>
                      <div className="text-emerald-900 font-semibold text-[11px]">Signataire : {diffResult.v2.signataire}</div>
                      <div className="text-slate-600 text-[11px]">Date d'effet : {diffResult.v2.dateEffet}</div>
                    </div>
                  </div>

                  {/* Tableau des modifications d'attributions */}
                  <div className="space-y-2">
                    <h5 className="font-bold text-xs uppercase text-slate-700">Différences et Évolutions des Attributions :</h5>
                    <div className="space-y-2">
                      {diffResult.diffAttributions.map((diff, dIdx) => (
                        <div key={dIdx} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5 text-xs">
                          <div className="font-bold text-slate-900 flex items-center justify-between">
                            <span>{diff.domaine}</span>
                            {diff.baseArticle && <span className="font-mono text-[10px] text-purple-700">{diff.baseArticle}</span>}
                          </div>
                          <div className="p-2 bg-rose-50 text-rose-900 rounded border border-rose-200/60 line-through text-[11px]">
                            Ancienne rédaction : {diff.avant}
                          </div>
                          <div className="p-2 bg-emerald-50 text-emerald-950 font-medium rounded border border-emerald-200 text-[11px]">
                            Nouvelle rédaction républicaine : {diff.apres}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 3 : ENREGISTREMENT D'UN NOUVEL AVENANT / VERSION DE TEXTE --- */}
      {isNewVersionModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-300 shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-block">
                  Enregistrement Réglementaire
                </div>
                <h3 className="text-base font-black text-slate-900">
                  Nouvel Avenant / Version d'Arrêté Ministériel
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewVersionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewVersion} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Structure Rattachée *</label>
                  <select
                    value={newVerStructureId}
                    onChange={(e) => setNewVerStructureId(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                  >
                    {structures.map(s => (
                      <option key={s.id} value={s.id}>{s.codeStructure} - {s.nom.slice(0, 35)}...</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Type d'Acte Juridique *</label>
                  <select
                    value={newVerTypeActe}
                    onChange={(e) => setNewVerTypeActe(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                  >
                    <option value="ARRETE_MINISTERIEL">Arrêté Ministériel (Signé Ministre)</option>
                    <option value="DECRET_PRESIDENTIEL">Décret Présidentiel</option>
                    <option value="DECRET_PRIMATURE">Décret Primature</option>
                    <option value="DECISION_SG">Décision SG</option>
                    <option value="NOTE_SERVICE">Note de Service</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Référence Officielle de l'Acte *</label>
                  <input
                    type="text"
                    required
                    value={newVerReference}
                    onChange={(e) => setNewVerReference(e.target.value)}
                    placeholder="Ex: Arrêté N° 0385/MENAPLN/SG"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Version *</label>
                    <input
                      type="text"
                      required
                      value={newVerVersion}
                      onChange={(e) => setNewVerVersion(e.target.value)}
                      placeholder="v2.2"
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">N° Ordre</label>
                    <input
                      type="number"
                      value={newVerNumeroVersion}
                      onChange={(e) => setNewVerNumeroVersion(Number(e.target.value))}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Titre Officiel de l'Arrêté ou Décret *</label>
                  <input
                    type="text"
                    required
                    value={newVerTitre}
                    onChange={(e) => setNewVerTitre(e.target.value)}
                    placeholder="Portant réorganisation et attributions du service..."
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date de Signature *</label>
                  <input
                    type="date"
                    required
                    value={newVerDateSignature}
                    onChange={(e) => setNewVerDateSignature(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date d'Entrée en Vigueur *</label>
                  <input
                    type="date"
                    required
                    value={newVerDateEffet}
                    onChange={(e) => setNewVerDateEffet(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Autorité Signataire *</label>
                  <input
                    type="text"
                    required
                    value={newVerSignataire}
                    onChange={(e) => setNewVerSignataire(e.target.value)}
                    placeholder="Mr Le Ministre de l'Éducation Nationale"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Statut Initial *</label>
                  <select
                    value={newVerStatut}
                    onChange={(e) => setNewVerStatut(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-bold text-emerald-800"
                  >
                    <option value="EN_VIGUEUR">En Vigueur (Remplace la précédente)</option>
                    <option value="MODIFIE">Avenant Modificatif</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Résumé des Changements & Motivation *</label>
                  <textarea
                    rows={2}
                    required
                    value={newVerResume}
                    onChange={(e) => setNewVerResume(e.target.value)}
                    placeholder="Motivation légale et modifications majeures apportées..."
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="sm:col-span-2 p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-xs text-slate-800">Spécification d'une Attribution Modifiée :</div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">Domaine / Article :</label>
                    <input
                      type="text"
                      value={newVerDomaine}
                      onChange={(e) => setNewVerDomaine(e.target.value)}
                      placeholder="Ex: Coordination PTF ou Pointage Biométrique"
                      className="w-full text-xs p-2 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-1">Attribution Antérieure :</label>
                      <input
                        type="text"
                        value={newVerAvant}
                        onChange={(e) => setNewVerAvant(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-1">Nouvelle Attribution :</label>
                      <input
                        type="text"
                        value={newVerApres}
                        onChange={(e) => setNewVerApres(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-slate-300 bg-white font-medium text-emerald-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNewVersionModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Homologuer & Sceller WORM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 4 : INSPECTION DIFF & CERTIFICAT D'UN ÉVÉNEMENT D'AUDIT WORM --- */}
      {isLogDetailsModalOpen && selectedLogForDetails && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-300 shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-mono font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded inline-block">
                  Certificat WORM Authentifié
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {selectedLogForDetails.action}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsLogDetailsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Administrateur Acteur</div>
                  <div className="font-bold text-slate-900">{selectedLogForDetails.login}</div>
                  <div className="text-slate-500 font-mono text-[10px]">{selectedLogForDetails.role}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Horodatage & IP</div>
                  <div>{selectedLogForDetails.timestamp.replace('T', ' ').slice(0, 19)}</div>
                  <div className="text-slate-500 font-mono text-[10px]">IP : {selectedLogForDetails.ip}</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Entité & Base Légale Invoquée</div>
                <div>Entité cible : <strong className="font-mono text-slate-900">{selectedLogForDetails.entiteId || selectedLogForDetails.entite}</strong></div>
                <div>Base légale : <strong className="text-emerald-900">{selectedLogForDetails.baseLegaleConcernee || 'Règlement Intérieur'}</strong></div>
              </div>

              {selectedLogForDetails.donneesAvant && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">État Antérieur (Avant Modification) :</div>
                  <pre className="p-2.5 bg-slate-100 rounded-lg text-[10px] font-mono text-slate-700 overflow-x-auto">
                    {JSON.stringify(JSON.parse(selectedLogForDetails.donneesAvant), null, 2)}
                  </pre>
                </div>
              )}

              {selectedLogForDetails.donneesApres && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-emerald-800 uppercase">État Postérieur (Après Modification & Scellement) :</div>
                  <pre className="p-2.5 bg-emerald-50 rounded-lg text-[10px] font-mono text-emerald-950 border border-emerald-200 overflow-x-auto">
                    {JSON.stringify(JSON.parse(selectedLogForDetails.donneesApres), null, 2)}
                  </pre>
                </div>
              )}

              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl font-mono text-[10px] text-indigo-950 space-y-0.5">
                <div className="font-bold text-[9px] uppercase tracking-wider text-indigo-800">Empreinte Cryptographique WORM SHA-256</div>
                <div className="truncate">{selectedLogForDetails.hashWorm}</div>
                <div className="text-indigo-700 text-[9px]">Garantie d'intégrité absolue · Non répudiable</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsLogDetailsModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
