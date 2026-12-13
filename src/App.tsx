import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar, ActiveModuleId } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Brain, Minimize2, Wrench, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PRESET_USERS } from './data/masterData';
import { SIGEAUser, SupportedLanguage } from './types/sigea';
import { ThemeProvider, useSahelianTheme } from './context/ThemeContext';
import { DynamicBreadcrumb, BreadcrumbHistoryItem } from './components/layout/DynamicBreadcrumb';
import { TopSubmenuBar } from './components/layout/TopSubmenuBar';
import { ModulePedagogicalActionBar } from './components/layout/ModulePedagogicalActionBar';
import {
  CamosRoleProfile,
  getDefaultCamosProfile,
  findMatchingProfileForUser
} from './data/camosProfiles';
import type { ContextualToolboxTab } from './components/toolbox/ContextualModuleToolboxModal';

// Chargement paresseux (Code-Splitting) des modales, tiroirs et assistants
const RoleSwitcherModal = lazy(() => import('./components/layout/RoleSwitcherModal').then(m => ({ default: m.RoleSwitcherModal })));
const DelegationManagementModal = lazy(() => import('./components/delegation/DelegationManagementModal').then(m => ({ default: m.DelegationManagementModal })));
const ActorInterconnectionModal = lazy(() => import('./components/interconnection/ActorInterconnectionModal').then(m => ({ default: m.ActorInterconnectionModal })));
const GuidedJoyrideTour = lazy(() => import('./components/tour/GuidedJoyrideTour').then(m => ({ default: m.GuidedJoyrideTour })));
const DataSnapshotModal = lazy(() => import('./components/common/DataSnapshotModal').then(m => ({ default: m.DataSnapshotModal })));
const GlobalCommandPalette = lazy(() => import('./components/layout/GlobalCommandPalette').then(m => ({ default: m.GlobalCommandPalette })));
const ContextualModuleToolboxModal = lazy(() => import('./components/toolbox/ContextualModuleToolboxModal').then(m => ({ default: m.ContextualModuleToolboxModal })));
const UserSettingsModal = lazy(() => import('./components/layout/UserSettingsModal').then(m => ({ default: m.UserSettingsModal })));
const CamosStrategicAssistantDrawer = lazy(() => import('./components/layout/CamosStrategicAssistantDrawer').then(m => ({ default: m.CamosStrategicAssistantDrawer })));
const GlobalVoiceFieldAssistant = lazy(() => import('./components/common/GlobalVoiceFieldAssistant').then(m => ({ default: m.GlobalVoiceFieldAssistant })));
const UniversalModuleCapturePanel = lazy(() => import('./components/common/UniversalModuleCapturePanel').then(m => ({ default: m.UniversalModuleCapturePanel })));

// Chargement paresseux (Code-Splitting) des 88 modules métiers SIGEA & CAMOS
const ModuleDashboard = lazy(() => import('./components/modules/ModuleDashboard').then(m => ({ default: m.ModuleDashboard })));
const ModuleWorkspaceActeur = lazy(() => import('./components/modules/ModuleWorkspaceActeur').then(m => ({ default: m.ModuleWorkspaceActeur })));
const ModuleMessagerie = lazy(() => import('./components/modules/ModuleMessagerie').then(m => ({ default: m.ModuleMessagerie })));
const ToolboxViewer = lazy(() => import('./components/toolbox/ToolboxViewer').then(m => ({ default: m.ToolboxViewer })));
const ModuleWorkflows = lazy(() => import('./components/modules/ModuleWorkflows').then(m => ({ default: m.ModuleWorkflows })));
const ModuleTextesJuridiques = lazy(() => import('./components/modules/ModuleTextesJuridiques').then(m => ({ default: m.ModuleTextesJuridiques })));
const ModuleEtablissements = lazy(() => import('./components/modules/ModuleEtablissements').then(m => ({ default: m.ModuleEtablissements })));
const ModuleStaffEtablissement = lazy(() => import('./components/modules/ModuleStaffEtablissement').then(m => ({ default: m.ModuleStaffEtablissement })));
const ModuleFormationContinue = lazy(() => import('./components/modules/ModuleFormationContinue').then(m => ({ default: m.ModuleFormationContinue })));
const ModuleAffectationEleves = lazy(() => import('./components/modules/ModuleAffectationEleves').then(m => ({ default: m.ModuleAffectationEleves })));
const ModuleMDM = lazy(() => import('./components/modules/ModuleMDM').then(m => ({ default: m.ModuleMDM })));
const ModuleActesRegaliens = lazy(() => import('./components/modules/ModuleActesRegaliens').then(m => ({ default: m.ModuleActesRegaliens })));
const DigitalCredentialIssuer = lazy(() => import('./components/modules/DigitalCredentialIssuer').then(m => ({ default: m.DigitalCredentialIssuer })));
const ModuleCrisesUrgence = lazy(() => import('./components/modules/ModuleCrisesUrgence').then(m => ({ default: m.ModuleCrisesUrgence })));
const ModulePlanContinuitePedagogique = lazy(() => import('./components/modules/ModulePlanContinuitePedagogique').then(m => ({ default: m.ModulePlanContinuitePedagogique })));
const ModuleInspectionPedagogie = lazy(() => import('./components/modules/ModuleInspectionPedagogie').then(m => ({ default: m.ModuleInspectionPedagogie })));
const ModuleAssuranceQualite = lazy(() => import('./components/modules/ModuleAssuranceQualite').then(m => ({ default: m.ModuleAssuranceQualite })));
const ModuleAssiduiteDecrochage = lazy(() => import('./components/modules/ModuleAssiduiteDecrochage').then(m => ({ default: m.ModuleAssiduiteDecrochage })));
const ModuleCantinesNutrition = lazy(() => import('./components/modules/ModuleCantinesNutrition').then(m => ({ default: m.ModuleCantinesNutrition })));
const ModuleEspaceParents = lazy(() => import('./components/modules/ModuleEspaceParents').then(m => ({ default: m.ModuleEspaceParents })));
const ModuleBanqueEpreuves = lazy(() => import('./components/modules/ModuleBanqueEpreuves').then(m => ({ default: m.ModuleBanqueEpreuves })));
const ModuleRapports = lazy(() => import('./components/modules/ModuleRapports').then(m => ({ default: m.ModuleRapports })));
const ModuleProspectiveStrategique = lazy(() => import('./components/modules/ModuleProspectiveStrategique').then(m => ({ default: m.ModuleProspectiveStrategique })));
const AdvancedDataAnalytics = lazy(() => import('./components/modules/AdvancedDataAnalytics').then(m => ({ default: m.AdvancedDataAnalytics })));
const ModuleGouvernanceSIGEA = lazy(() => import('./components/modules/ModuleGouvernanceSIGEA').then(m => ({ default: m.ModuleGouvernanceSIGEA })));
const ModuleAudit = lazy(() => import('./components/modules/ModuleAudit').then(m => ({ default: m.ModuleAudit })));
const ModuleOfflineSync = lazy(() => import('./components/modules/ModuleOfflineSync').then(m => ({ default: m.ModuleOfflineSync })));
const ModuleExamens = lazy(() => import('./components/modules/ModuleExamens').then(m => ({ default: m.ModuleExamens })));
const ModuleFinancesMateriel = lazy(() => import('./components/modules/ModuleFinancesMateriel').then(m => ({ default: m.ModuleFinancesMateriel })));
const ModuleInfrastructures = lazy(() => import('./components/modules/ModuleInfrastructures').then(m => ({ default: m.ModuleInfrastructures })));
const ModuleEnseignementPrive = lazy(() => import('./components/modules/ModuleEnseignementPrive').then(m => ({ default: m.ModuleEnseignementPrive })));
const ModuleProjetsPartenaires = lazy(() => import('./components/modules/ModuleProjetsPartenaires').then(m => ({ default: m.ModuleProjetsPartenaires })));
const ModuleOrganesCommunaute = lazy(() => import('./components/modules/ModuleOrganesCommunaute').then(m => ({ default: m.ModuleOrganesCommunaute })));
const ModuleOrganigrammes = lazy(() => import('./components/modules/ModuleOrganigrammes').then(m => ({ default: m.ModuleOrganigrammes })));
const ModuleLogistique = lazy(() => import('./components/modules/ModuleLogistique').then(m => ({ default: m.ModuleLogistique })));
const ModuleDocumentsCatalogue = lazy(() => import('./components/modules/ModuleDocumentsCatalogue').then(m => ({ default: m.ModuleDocumentsCatalogue })));
const ModuleGestionArchives = lazy(() => import('./components/modules/ModuleGestionArchives').then(m => ({ default: m.ModuleGestionArchives })));
const ModuleInventaireMateriel = lazy(() => import('./components/modules/ModuleInventaireMateriel').then(m => ({ default: m.ModuleInventaireMateriel })));
const ModuleNotificationCentrale = lazy(() => import('./components/modules/ModuleNotificationCentrale').then(m => ({ default: m.ModuleNotificationCentrale })));
const ModuleEvaluationPsychopedagogique = lazy(() => import('./components/modules/ModuleEvaluationPsychopedagogique').then(m => ({ default: m.ModuleEvaluationPsychopedagogique })));
const ModuleTransitionNumerique = lazy(() => import('./components/modules/ModuleTransitionNumerique').then(m => ({ default: m.ModuleTransitionNumerique })));
const ModuleDemocratieScolaire = lazy(() => import('./components/modules/ModuleDemocratieScolaire').then(m => ({ default: m.ModuleDemocratieScolaire })));
const ModuleTableauDeBordNational = lazy(() => import('./components/modules/ModuleTableauDeBordNational').then(m => ({ default: m.ModuleTableauDeBordNational })));
const ModuleAgendaEvenementiel = lazy(() => import('./components/modules/ModuleAgendaEvenementiel').then(m => ({ default: m.ModuleAgendaEvenementiel })));
const ModuleEServicesScolaires = lazy(() => import('./components/modules/ModuleEServicesScolaires').then(m => ({ default: m.ModuleEServicesScolaires })));
const ModuleEParticipationCitoyenne = lazy(() => import('./components/modules/ModuleEParticipationCitoyenne').then(m => ({ default: m.ModuleEParticipationCitoyenne })));
const ModuleELearningEleves = lazy(() => import('./components/modules/ModuleELearningEleves').then(m => ({ default: m.ModuleELearningEleves })));
const ModuleAuthentificationDiplomes = lazy(() => import('./components/modules/ModuleAuthentificationDiplomes').then(m => ({ default: m.ModuleAuthentificationDiplomes })));
const ModuleVivierTalents = lazy(() => import('./components/modules/ModuleVivierTalents').then(m => ({ default: m.ModuleVivierTalents })));
const ModuleGestionRemplacements = lazy(() => import('./components/modules/ModuleGestionRemplacements').then(m => ({ default: m.ModuleGestionRemplacements })));
const ModuleVAE = lazy(() => import('./components/modules/ModuleVAE').then(m => ({ default: m.ModuleVAE })));
const ModuleCarrierePromotion = lazy(() => import('./components/modules/ModuleCarrierePromotion').then(m => ({ default: m.ModuleCarrierePromotion })));
const ModuleRecrutementEnseignants = lazy(() => import('./components/modules/ModuleRecrutementEnseignants').then(m => ({ default: m.ModuleRecrutementEnseignants })));
const ModuleTransportScolaire = lazy(() => import('./components/modules/ModuleTransportScolaire').then(m => ({ default: m.ModuleTransportScolaire })));
const ModulePortailPTF = lazy(() => import('./components/modules/ModulePortailPTF').then(m => ({ default: m.ModulePortailPTF })));
const ModuleNotationSuiviScolaire = lazy(() => import('./components/modules/ModuleNotationSuiviScolaire').then(m => ({ default: m.ModuleNotationSuiviScolaire })));
const ModuleIntendanceLogement = lazy(() => import('./components/modules/ModuleIntendanceLogement').then(m => ({ default: m.ModuleIntendanceLogement })));
const ModuleParcInformatique = lazy(() => import('./components/modules/ModuleParcInformatique').then(m => ({ default: m.ModuleParcInformatique })));
const ModuleSIGCommunesVillages = lazy(() => import('./components/modules/ModuleSIGCommunesVillages').then(m => ({ default: m.ModuleSIGCommunesVillages })));
const ModuleCarteProfessionnelleBiometrique = lazy(() => import('./components/modules/ModuleCarteProfessionnelleBiometrique').then(m => ({ default: m.ModuleCarteProfessionnelleBiometrique })));
const ModuleInteroperabilite = lazy(() => import('./components/modules/ModuleInteroperabilite').then(m => ({ default: m.ModuleInteroperabilite })));
const ModuleLivrables = lazy(() => import('./components/modules/ModuleLivrables').then(m => ({ default: m.ModuleLivrables })));
const ModuleAdminPlateforme = lazy(() => import('./components/modules/ModuleAdminPlateforme').then(m => ({ default: m.ModuleAdminPlateforme })));
const ModuleDirectionsSectorielles = lazy(() => import('./components/modules/ModuleDirectionsSectorielles').then(m => ({ default: m.ModuleDirectionsSectorielles })));
const ModuleDEPComplet = lazy(() => import('./components/modules/dep/ModuleDEPComplet').then(m => ({ default: m.ModuleDEPComplet })));
const ModuleDRHComplet = lazy(() => import('./components/modules/drh/ModuleDRHComplet').then(m => ({ default: m.ModuleDRHComplet })));
const ModuleDAFComplet = lazy(() => import('./components/modules/daf/ModuleDAFComplet').then(m => ({ default: m.ModuleDAFComplet })));
const ModuleSanteScolaireComplet = lazy(() => import('./components/modules/sante/ModuleSanteScolaireComplet').then(m => ({ default: m.ModuleSanteScolaireComplet })));
const ModuleControleConformite = lazy(() => import('./components/modules/conformite/ModuleControleConformite').then(m => ({ default: m.ModuleControleConformite })));
const TableauBordPilotageTransversalSG = lazy(() => import('./components/modules/tdb/TableauBordPilotageTransversalSG').then(m => ({ default: m.TableauBordPilotageTransversalSG })));
const ModulePoliceProtectionScolaire = lazy(() => import('./components/modules/surete/ModulePoliceProtectionScolaire').then(m => ({ default: m.ModulePoliceProtectionScolaire })));
const ModuleControleRisquesEthique = lazy(() => import('./components/modules/audit/ModuleControleRisquesEthique').then(m => ({ default: m.ModuleControleRisquesEthique })));
const ModuleMobiliteMutations = lazy(() => import('./components/modules/mobilite/ModuleMobiliteMutations').then(m => ({ default: m.ModuleMobiliteMutations })));
const ModuleEnvironnementClimatScolaire = lazy(() => import('./components/modules/climat/ModuleEnvironnementClimatScolaire').then(m => ({ default: m.ModuleEnvironnementClimatScolaire })));
const ModulePilotageTerritorial = lazy(() => import('./components/modules/dren/ModulePilotageTerritorial').then(m => ({ default: m.ModulePilotageTerritorial })));
const ModuleDirectionPPP = lazy(() => import('./components/modules/partenariats/ModuleDirectionPPP').then(m => ({ default: m.ModuleDirectionPPP })));
const StrategicDecisionSupport = lazy(() => import('./components/dashboard/StrategicDecisionSupport').then(m => ({ default: m.StrategicDecisionSupport })));
const ModuleFinancialTransparencyPartnerOversight = lazy(() => import('./components/modules/ModuleFinancialTransparencyPartnerOversight').then(m => ({ default: m.ModuleFinancialTransparencyPartnerOversight })));
const ModuleTransparencePublique = lazy(() => import('./components/modules/ModuleTransparencePublique').then(m => ({ default: m.ModuleTransparencePublique })));
const ModuleInteroperabiliteEtat = lazy(() => import('./components/modules/ModuleInteroperabiliteEtat').then(m => ({ default: m.ModuleInteroperabiliteEtat })));
const ModuleGeoVeilleUrgences = lazy(() => import('./components/modules/ModuleGeoVeilleUrgences').then(m => ({ default: m.ModuleGeoVeilleUrgences })));
const ModuleGouvernanceTerritorialeVillages = lazy(() => import('./components/modules/territorial/ModuleGouvernanceTerritorialeVillages').then(m => ({ default: m.ModuleGouvernanceTerritorialeVillages })));
const ModuleScolarisationRefugiesPdi = lazy(() => import('./components/modules/esu/ModuleScolarisationRefugiesPdi').then(m => ({ default: m.ModuleScolarisationRefugiesPdi })));
const ModuleReferencementInterministeriel = lazy(() => import('./components/modules/interministeriel/ModuleReferencementInterministeriel').then(m => ({ default: m.ModuleReferencementInterministeriel })));
const ModuleUrgencesHumanitaires = lazy(() => import('./components/modules/esu/ModuleUrgencesHumanitaires').then(m => ({ default: m.ModuleUrgencesHumanitaires })));
const ModuleVeilleIntelligenceScolaire = lazy(() => import('./components/modules/ModuleVeilleIntelligenceScolaire').then(m => ({ default: m.ModuleVeilleIntelligenceScolaire })));
const ModuleGestionResilienceScolaire = lazy(() => import('./components/modules/esu/ModuleGestionResilienceScolaire').then(m => ({ default: m.ModuleGestionResilienceScolaire })));
const ModuleCamosPrimature = lazy(() => import('./components/modules/camos/ModuleCamosPrimature').then(m => ({ default: m.ModuleCamosPrimature })));

function AppContent() {
  const defaultProfile = getDefaultCamosProfile();
  const [activeProfile, setActiveProfile] = useState<CamosRoleProfile | null>(defaultProfile);
  const [currentUser, setCurrentUser] = useState<SIGEAUser>(defaultProfile.user);
  const [supervisorAllModules, setSupervisorAllModules] = useState<boolean>(false);
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('fr');
  const [activeModule, setActiveModule] = useState<ActiveModuleId>('CAMOS_PRIMATURE');
  const [activeSubModule, setActiveSubModule] = useState<string | undefined>('camos_cockpit_3d');
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const [isUserSettingsOpen, setIsUserSettingsOpen] = useState(false);
  const [isDelegationModalOpen, setIsDelegationModalOpen] = useState(false);
  const [isInterconnectionModalOpen, setIsInterconnectionModalOpen] = useState(false);
  const [isGuidedTourOpen, setIsGuidedTourOpen] = useState(false);
  const [isDataSnapshotOpen, setIsDataSnapshotOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isCamosAssistantOpen, setIsCamosAssistantOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isContextualToolboxOpen, setIsContextualToolboxOpen] = useState(false);
  const [toolboxInitialTab, setToolboxInitialTab] = useState<ContextualToolboxTab>('MODULE_TOOLS');
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  const [roleToastMessage, setRoleToastMessage] = useState<string | null>(null);

  const showRoleSwitchToast = (msg: string) => {
    setRoleToastMessage(msg);
    window.setTimeout(() => {
      setRoleToastMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleToggleSupervisorAllModules = () => {
    setSupervisorAllModules((prev) => {
      const next = !prev;
      showRoleSwitchToast(
        next
          ? 'Mode Superviseur activé — Tous les 88 modules sont temporairement visibles.'
          : 'Mode Superviseur désactivé — Navigation filtrée selon votre profil actif.'
      );
      return next;
    });
  };

  const handleOpenContextualToolbox = (tab?: ContextualToolboxTab) => {
    setToolboxInitialTab(tab || 'MODULE_TOOLS');
    setIsContextualToolboxOpen(true);
  };

  // État du mode 'Focus IA' (charge cognitive allégée) avec persistance
  const [isFocusIAMode, setIsFocusIAMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('SIGEA_FOCUS_IA_MODE') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleFocusIA = () => {
    setIsFocusIAMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('SIGEA_FOCUS_IA_MODE', String(next));
      } catch {}
      return next;
    });
  };

  // Historique de navigation pour le fil d'Ariane dynamique
  const [navigationHistory, setNavigationHistory] = useState<BreadcrumbHistoryItem[]>([
    {
      moduleId: 'CAMOS_PRIMATURE',
      subModuleId: 'camos_cockpit_3d',
      title: 'Primature · CAMOS Cockpit 3D & FCSE',
      timestamp: Date.now()
    }
  ]);

  // État du mode plein écran (source unique fiable pour navigateur natif & iframe)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const nativeFullscreenActiveRef = React.useRef<boolean>(false);
  const { theme, currentThemeId } = useSahelianTheme();

  const handleExitFullscreen = async () => {
    setIsFullscreen(false);
    try {
      const doc = document as any;
      if (doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
      }
    } catch {
      // Ignorer si déjà hors plein écran natif
    } finally {
      nativeFullscreenActiveRef.current = false;
    }
  };

  // Gestionnaire global des raccourcis clavier (Ctrl+K, Ctrl+M, Ctrl+B, Échap)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Ignorer si on est dans un input ou textarea pour les frappes simples
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      // Ctrl+K ou Cmd+K : Ouvrir/Fermer la palette de recherche rapide
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
        return;
      }

      // Ctrl+M : Ouvrir la Messagerie
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleSelectModule('MESSAGERIE');
        return;
      }

      // Ctrl+B : Ouvrir le Dashboard
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleSelectModule('DASHBOARD', 'dash_kpi');
        return;
      }

      // Alt+B ou Alt+O : Ouvrir la Boîte à Outils Métier Contextuelle & Pédagogique
      if (e.altKey && (e.key.toLowerCase() === 'b' || e.key.toLowerCase() === 'o')) {
        e.preventDefault();
        setIsContextualToolboxOpen(prev => !prev);
        return;
      }

      // Alt+F ou Ctrl+Shift+F : Basculer le Mode Focus IA
      if ((e.altKey && e.key.toLowerCase() === 'f') || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'f')) {
        e.preventDefault();
        handleToggleFocusIA();
        return;
      }

      // Ctrl+, ou Alt+P : Ouvrir les Paramètres Utilisateur & Accessibilité
      if (((e.ctrlKey || e.metaKey) && e.key === ',') || (e.altKey && e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        setIsUserSettingsOpen(true);
        return;
      }

      // Alt+V : Basculer la Saisie Vocale Mains Libres Terrain
      if (e.altKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        setIsVoiceAssistantOpen(prev => !prev);
        return;
      }

      // Échap : Fermer la palette/assistant ou quitter le mode plein écran
      if (e.key === 'Escape') {
        if (isCommandPaletteOpen) {
          setIsCommandPaletteOpen(false);
          return;
        }
        if (isVoiceAssistantOpen) {
          setIsVoiceAssistantOpen(false);
          return;
        }
        if (isFullscreen) {
          e.preventDefault();
          void handleExitFullscreen();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isCommandPaletteOpen, isVoiceAssistantOpen, isFullscreen]);

  // Synchronisation avec l'API Fullscreen native (sans écraser le mode plein écran conteneur en iframe)
  React.useEffect(() => {
    const handleFsChange = () => {
      const isNativeFs = Boolean(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      if (isNativeFs) {
        nativeFullscreenActiveRef.current = true;
        setIsFullscreen(true);
      } else if (nativeFullscreenActiveRef.current) {
        nativeFullscreenActiveRef.current = false;
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    document.addEventListener('mozfullscreenchange', handleFsChange);
    document.addEventListener('MSFullscreenChange', handleFsChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
      document.removeEventListener('mozfullscreenchange', handleFsChange);
      document.removeEventListener('MSFullscreenChange', handleFsChange);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    if (isFullscreen) {
      await handleExitFullscreen();
      return;
    }

    // Active immédiatement le plein écran applicatif (maximise tout l'espace même en iframe)
    setIsFullscreen(true);
    try {
      const doc = document as any;
      const docEl = document.documentElement as any;
      if (!doc.fullscreenElement && !doc.webkitFullscreenElement && !doc.mozFullScreenElement && !doc.msFullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        } else if (docEl.mozRequestFullScreen) {
          await docEl.mozRequestFullScreen();
        } else if (docEl.msRequestFullscreen) {
          await docEl.msRequestFullscreen();
        }
        nativeFullscreenActiveRef.current = true;
      }
    } catch {
      // Restriction iframe/navigateur : le mode plein écran conteneur reste proprement actif
    }
  };

  // Le tour guidé reste accessible à la demande depuis Header -> Décrets -> Visite Guidée (pas de blocage au premier chargement)

  const handleSelectModule = (moduleId: ActiveModuleId, subModuleId?: string) => {
    setActiveModule(moduleId);
    setActiveSubModule(subModuleId);

    // Mettre à jour l'historique de navigation pour le fil d'Ariane
    setNavigationHistory(prev => {
      const newItem: BreadcrumbHistoryItem = {
        moduleId,
        subModuleId,
        title: moduleId.replace(/_/g, ' '),
        timestamp: Date.now()
      };
      // Éviter les doublons consécutifs
      if (prev.length > 0 && prev[prev.length - 1].moduleId === moduleId && prev[prev.length - 1].subModuleId === subModuleId) {
        return prev;
      }
      return [...prev.slice(-7), newItem];
    });
  };

  const handleSelectCamosProfile = (profile: CamosRoleProfile) => {
    setActiveProfile(profile);
    setCurrentUser(profile.user);
    handleSelectModule(profile.defaultModule, profile.defaultSubModule);
    showRoleSwitchToast(
      `Profil basculé sur : ${profile.shortTitle} — Menu et tableau de bord adaptés.`
    );
  };

  const handleSelectLegacyUser = (newUser: SIGEAUser) => {
    setCurrentUser(newUser);
    const matchedProfile = findMatchingProfileForUser(newUser);
    setActiveProfile(matchedProfile);
    if (matchedProfile) {
      handleSelectModule(matchedProfile.defaultModule, matchedProfile.defaultSubModule);
    }
    showRoleSwitchToast(
      `Profil basculé sur : ${newUser.prenom} ${newUser.nom} — Menu et tableau de bord adaptés.`
    );
  };

  return (
    <div 
      className={`h-screen w-full max-w-[100vw] overflow-hidden flex flex-col font-sans transition-colors duration-200 ${theme.colors.bgApp} ${theme.colors.textPrimary} ${currentThemeId === 'window-men' ? 'compact-density' : ''} ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {/* Bandeau Tricolore National du Niger en tête pleine largeur (prolonge la barre des modules jusqu'en haut) */}
      <div className="h-1 w-full flex shrink-0">
        <div className="w-1/3 bg-[#E05A10]" title="Bande Orange (Soleil et Sahara)"></div>
        <div className="w-1/3 bg-white flex items-center justify-center relative">
          <div className="w-1 h-1 rounded-full bg-[#E05A10]"></div>
        </div>
        <div className="w-1/3 bg-[#0D8738]" title="Bande Verte (Plaines fertiles et Espoir)"></div>
      </div>

      {/* Coque Desktop : Barre des Modules Pleine Hauteur à gauche + En-tête & Espace de Travail à droite */}
      <div className="flex-1 flex w-full max-w-full min-w-0 min-h-0 overflow-hidden">
        {!isFullscreen && (
          <Sidebar
            activeModule={activeModule}
            activeSubModule={activeSubModule}
            onSelectModule={handleSelectModule}
            currentUser={currentUser}
            currentLanguage={currentLanguage}
            pendingWorkflowsCount={3}
            onOpenToolbox={handleOpenContextualToolbox}
            onOpenUserSettings={() => setIsUserSettingsOpen(true)}
            activeProfile={activeProfile}
            supervisorAllModules={supervisorAllModules}
            onToggleSupervisorAllModules={handleToggleSupervisorAllModules}
            onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)}
          />
        )}

        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* En-tête de commandes au-dessus de la zone métier (hors plein écran) */}
          {!isFullscreen && (
            <Header
              currentUser={currentUser}
              activeModule={activeModule}
              activeSubModule={activeSubModule}
              onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)}
              currentLanguage={currentLanguage}
              onLanguageChange={setCurrentLanguage}
              pendingTasksCount={4}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              onOpenGuidedTour={() => setIsGuidedTourOpen(true)}
              isFullscreen={isFullscreen}
              onToggleFullscreen={handleToggleFullscreen}
              isFocusIAMode={isFocusIAMode}
              onToggleFocusIA={handleToggleFocusIA}
              onOpenMobileNav={() => setIsMobileDrawerOpen(true)}
              onOpenContextualToolbox={handleOpenContextualToolbox}
              onOpenSnapshot={() => setIsDataSnapshotOpen(true)}
              onOpenUserSettings={() => setIsUserSettingsOpen(true)}
              isVoiceAssistantOpen={isVoiceAssistantOpen}
              onToggleVoiceAssistant={() => setIsVoiceAssistantOpen(prev => !prev)}
              activeProfile={activeProfile}
              onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
              onOpenCamosAssistant={() => setIsCamosAssistantOpen(prev => !prev)}
              isCamosAssistantOpen={isCamosAssistantOpen}
            />
          )}

          {/* Barre épurée de Mode Plein Écran */}
          {isFullscreen && (
            <div
              className={`${theme.colors.bgHeader} border-b ${theme.colors.border} px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2 shrink-0 z-30`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                  SIGEA MEN · Mode Plein Écran
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
                  — {activeModule.replace(/_/g, ' ')}
                  {activeSubModule ? ` / ${activeSubModule.replace(/_/g, ' ')}` : ''}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Recherche rapide de module (Ctrl+K)"
                >
                  <Command className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Modules (Ctrl+K)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenContextualToolbox('MODULE_TOOLS')}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Outils du module"
                >
                  <Wrench className="w-3.5 h-3.5" style={{ color: theme.colors.accentText }} />
                  <span className="hidden sm:inline">Outils</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                  className="px-3 py-1 rounded-lg text-white text-xs font-bold flex items-center gap-1.5 shadow-xs hover:brightness-105 cursor-pointer whitespace-nowrap"
                  title="Quitter le mode plein écran (Échap)"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Quitter (Échap)</span>
                </button>
              </div>
            </div>
          )}

          <main 
            data-tour="main-content"
            className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden w-full min-w-0 transition-all duration-200 ${
              isFullscreen ? 'px-3 sm:px-5 py-2.5 max-w-none' : 'p-2 sm:p-2.5 lg:p-3 pb-16 md:pb-3 max-w-[1720px] mx-auto'
            }`}
          >
            {/* Mode Focus IA : Bannière de concentration cognitive allégée */}
            {isFocusIAMode && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-3 p-3 bg-gradient-to-r from-violet-800 via-indigo-800 to-slate-800 text-white rounded-xl border border-violet-600/80 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-violet-600/30 border border-violet-500/50 text-violet-300 shrink-0">
                    <Brain className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <div className="font-bold text-violet-100 flex items-center gap-2">
                      <span className="text-sm">Mode Focus IA Actif</span>
                      <span className="text-[10px] bg-violet-500 text-white px-2 py-0.2 rounded-full font-mono font-bold tracking-wide">
                        ALLÈGEMENT COGNITIF
                      </span>
                    </div>
                    <p className="text-[11px] text-violet-200/85 mt-0.5 leading-relaxed">
                      Les indicateurs périphériques, notifications et éléments non essentiels sont masqués pour concentrer 100% de votre attention sur le module actif et les outils de saisie opérationnels.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleToggleFocusIA}
                  className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  Quitter Focus IA (Alt+F)
                </button>
              </motion.div>
            )}

            {/* Navigation contextuelle (masquée en Focus IA ; allégée en Plein Écran) */}
            {!isFocusIAMode && (
              <>
                {!isFullscreen && (
                  <DynamicBreadcrumb
                    activeModule={activeModule}
                    activeSubModule={activeSubModule}
                    history={navigationHistory}
                    onNavigateToModule={handleSelectModule}
                    onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
                    onOpenToolbox={handleOpenContextualToolbox}
                  />
                )}
                <TopSubmenuBar
                  activeModule={activeModule}
                  activeSubModule={activeSubModule}
                  currentUser={currentUser}
                  onSelectSubModule={(subId) => handleSelectModule(activeModule, subId)}
                  onOpenToolbox={handleOpenContextualToolbox}
                />
                {!isFullscreen && (
                  <ModulePedagogicalActionBar
                    activeModule={activeModule}
                    activeSubModule={activeSubModule}
                    currentUser={currentUser}
                    onOpenToolbox={handleOpenContextualToolbox}
                  />
                )}
              </>
            )}

          {/* Transitions fluides framer-motion + chargement paresseux Suspense */}
          <div id="active-module-viewport" className="w-full max-w-full min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeModule}_${activeSubModule || 'base'}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="w-full"
            >
              <Suspense
                fallback={
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-6 flex items-center justify-center gap-3 text-xs font-semibold text-[#064E3B] dark:text-emerald-300 shadow-xs">
                    <div className="w-4 h-4 rounded-full border-2 border-[#15803D] border-t-transparent animate-spin" />
                    <span>Chargement du module SIGEA…</span>
                  </div>
                }
              >

          {activeModule === 'WORKSPACE' && (
            <ModuleWorkspaceActeur
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'DASHBOARD' && (
            <ModuleDashboard
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'TABLEAU_DE_BORD_NATIONAL' && (
            <ModuleTableauDeBordNational
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'STRATEGIC_DECISION_SUPPORT' && (
            <StrategicDecisionSupport
              currentUser={currentUser}
              defaultMode={currentUser.niveau === 1 ? 'PRESIDENTIAL' : 'MINISTERIAL'}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'NOTIFICATION_CENTRALE' && (
            <ModuleNotificationCentrale
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'AGENDA_EVENEMENTIEL' && (
            <ModuleAgendaEvenementiel
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'MESSAGERIE' && (
            <ModuleMessagerie
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'TOOLBOX' && (
            <ToolboxViewer
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'WORKFLOWS' && (
            <ModuleWorkflows currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'ETABLISSEMENTS' && (
            <ModuleEtablissements
              currentUser={currentUser}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'NOTATION_SUIVI_SCOLAIRE' && (
            <ModuleNotationSuiviScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {(activeModule === 'STAFF_ETABLISSEMENT' || activeModule === 'RH') && (
            <ModuleStaffEtablissement 
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'CARTE_PROFESSIONNELLE_BIOMETRIQUE' && (
            <ModuleCarteProfessionnelleBiometrique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'VIVIER_TALENTS' && (
            <ModuleVivierTalents
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'GESTION_REMPLACEMENTS' && (
            <ModuleGestionRemplacements
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'FORMATION_CONTINUE' && (
            <ModuleFormationContinue
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'VAE' && (
            <ModuleVAE
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'CARRIERE_PROMOTION' && (
            <ModuleCarrierePromotion
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'RECRUTEMENT_ENSEIGNANTS' && (
            <ModuleRecrutementEnseignants
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'AFFECTATION_ELEVES' && (
            <ModuleAffectationEleves 
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'EVALUATION_PSYCHOPEDAGOGIQUE' && (
            <ModuleEvaluationPsychopedagogique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'E_LEARNING_ELEVES' && (
            <ModuleELearningEleves
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'ASSIDUITE_DECROCHAGE' && (
            <ModuleAssiduiteDecrochage
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'EXAMENS' && (
            <ModuleExamens currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'AUTHENTIFICATION_DIPLOMES' && (
            <ModuleAuthentificationDiplomes
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'INSPECTION' && (
            <ModuleInspectionPedagogie 
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'BANQUE_EPREUVES' && (
            <ModuleBanqueEpreuves
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'ASSURANCE_QUALITE' && (
            <ModuleAssuranceQualite
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'TEXTES_JURIDIQUES' && (
            <ModuleTextesJuridiques currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'MDM' && (
            <ModuleMDM 
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'ACTES_REGALIENS' && (
            <ModuleActesRegaliens
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'E_SERVICES_SCOLAIRES' && (
            <ModuleEServicesScolaires
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DIGITAL_CREDENTIALS' && (
            <DigitalCredentialIssuer
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DOCUMENTS_CATALOGUE' && (
            <ModuleDocumentsCatalogue currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'GESTION_ARCHIVES' && (
            <ModuleGestionArchives
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'ORGANIGRAMMES' && (
            <ModuleOrganigrammes currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'LOGISTIQUE' && (
            <ModuleLogistique currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'FINANCES_MATERIEL' && (
            <ModuleFinancesMateriel currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'INVENTAIRE_MATERIEL' && (
            <ModuleInventaireMateriel
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'PARC_INFORMATIQUE' && (
            <ModuleParcInformatique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'INTENDANCE_LOGEMENT' && (
            <ModuleIntendanceLogement
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'TRANSITION_NUMERIQUE' && (
            <ModuleTransitionNumerique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'CANTINES_NUTRITION' && (
            <ModuleCantinesNutrition
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'INFRASTRUCTURES' && (
            <ModuleInfrastructures currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'ENSEIGNEMENT_PRIVE' && (
            <ModuleEnseignementPrive currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'PROJETS_PARTENAIRES' && (
            <ModuleProjetsPartenaires currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'PORTAIL_PTF' && (
            <ModulePortailPTF
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT' && (
            <ModuleFinancialTransparencyPartnerOversight
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'TRANSPARENCE_PUBLIQUE' && (
            <ModuleTransparencePublique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'SIG_COMMUNES_VILLAGES' && (
            <ModuleSIGCommunesVillages
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'ORGANES_COMMUNAUTE' && (
            <ModuleOrganesCommunaute currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'DEMOCRATIE_SCOLAIRE' && (
            <ModuleDemocratieScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'E_PARTICIPATION_CITOYENNE' && (
            <ModuleEParticipationCitoyenne
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'TRANSPORT_SCOLAIRE' && (
            <ModuleTransportScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'ESPACE_PARENTS' && (
            <ModuleEspaceParents
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'SANTE_SCOLAIRE' && (
            <ModuleSanteScolaireComplet
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'CRISES_URGENCE' && (
            <ModuleCrisesUrgence
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'GOUVERNANCE_TERRITORIALE_VILLAGES' && (
            <ModuleGouvernanceTerritorialeVillages
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'SCOLARISATION_REFUGIES_PDI' && (
            <ModuleScolarisationRefugiesPdi
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'REFERENCEMENT_INTERMINISTERIEL' && (
            <ModuleReferencementInterministeriel
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'URGENCES_HUMANITAIRES' && (
            <ModuleUrgencesHumanitaires
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'VEILLE_INTELLIGENCE_SCOLAIRE' && (
            <ModuleVeilleIntelligenceScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
            />
          )}

          {activeModule === 'URGENCES_HYDRO_CLIMAT' && (
            <ModuleGeoVeilleUrgences
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'PLAN_CONTINUITE' && (
            <ModulePlanContinuitePedagogique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'RAPPORTS' && (
            <ModuleRapports
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'PROSPECTIVE_STRATEGIQUE' && (
            <ModuleProspectiveStrategique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DATA_ANALYTICS' && (
            <AdvancedDataAnalytics
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'GOUVERNANCE' && (
            <ModuleGouvernanceSIGEA currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'AUDIT' && (
            <ModuleAudit
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'OFFLINE_SYNC' && (
            <ModuleOfflineSync currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'INTEROPERABILITE' && (
            <ModuleInteroperabilite currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'INTEROPERABILITE_ETAT' && (
            <ModuleInteroperabiliteEtat
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'LIVRABLES' && (
            <ModuleLivrables currentUser={currentUser} activeSubModule={activeSubModule} />
          )}

          {activeModule === 'ADMIN_PLATEFORME' && (
            <ModuleAdminPlateforme
              currentUser={currentUser}
              onNavigateToModule={handleSelectModule}
              onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
              onOpenInterconnectionModal={() => setIsInterconnectionModalOpen(true)}
              activeSubModule={activeSubModule}
            />
          )}

          {activeModule === 'DIRECTIONS_SECTORIELLES' && (
            <ModuleDirectionsSectorielles
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DEP' && (
            <ModuleDEPComplet
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DRH' && (
            <ModuleDRHComplet
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DAF' && (
            <ModuleDAFComplet
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'CONTROLE_CONFORMITE' && (
            <ModuleControleConformite
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'PILOTAGE_TRANSVERSAL_SG' && (
            <TableauBordPilotageTransversalSG
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'POLICE_PROTECTION_SCOLAIRE' && (
            <ModulePoliceProtectionScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'CONTROLE_RISQUES_ETHIQUE' && (
            <ModuleControleRisquesEthique
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'MOBILITE_MUTATIONS' && (
            <ModuleMobiliteMutations
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'ENVIRONNEMENT_CLIMAT' && (
            <ModuleEnvironnementClimatScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'PILOTAGE_TERRITORIAL_DREN' && (
            <ModulePilotageTerritorial
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'DIRECTION_PPP' && (
            <ModuleDirectionPPP
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'GESTION_RESILIENCE_SCOLAIRE' && (
            <ModuleGestionResilienceScolaire
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}

          {activeModule === 'CAMOS_PRIMATURE' && (
            <ModuleCamosPrimature
              currentUser={currentUser}
              activeSubModule={activeSubModule}
              onNavigateToModule={handleSelectModule}
            />
          )}
              </Suspense>
            </motion.div>
          </AnimatePresence>

          {!isFocusIAMode && (
            <Suspense fallback={null}>
              <UniversalModuleCapturePanel
                currentUser={currentUser}
                activeModule={activeModule}
                activeSubModule={activeSubModule}
              />
            </Suspense>
          )}
          </div>
        </main>
        </div>
      </div>

      {/* Toast d'adaptation RBAC lors du basculement de profil */}
      {roleToastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-5 right-4 z-50 max-w-md px-4 py-3 rounded-xl bg-[#064E3B] text-white border border-[#16A34A] shadow-xl text-xs font-semibold flex items-center justify-between gap-3"
        >
          <span>{roleToastMessage}</span>
          <button
            type="button"
            onClick={() => setRoleToastMessage(null)}
            className="text-emerald-100 hover:text-white font-bold cursor-pointer shrink-0"
            aria-label="Fermer la notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* Navigation Basse & Tiroir Ergonomique pour Appareils Mobiles (Smartphones) */}
      <MobileBottomNav
        activeModule={activeModule}
        activeSubModule={activeSubModule}
        onSelectModule={handleSelectModule}
        currentUser={currentUser}
        currentLanguage={currentLanguage}
        pendingWorkflowsCount={3}
        isOpen={isMobileDrawerOpen}
        onOpen={() => setIsMobileDrawerOpen(true)}
        onClose={() => setIsMobileDrawerOpen(false)}
        onOpenToolbox={handleOpenContextualToolbox}
        activeProfile={activeProfile}
        supervisorAllModules={supervisorAllModules}
      />

      {/* Modal Sélecteur de Profils Institutionnels & 23 Niveaux (montage conditionnel paresseux) */}
      {isRoleSwitcherOpen && (
        <Suspense fallback={null}>
          <RoleSwitcherModal
            isOpen={isRoleSwitcherOpen}
            onClose={() => setIsRoleSwitcherOpen(false)}
            currentUser={currentUser}
            onSelectUser={handleSelectLegacyUser}
            onOpenUserSettings={() => setIsUserSettingsOpen(true)}
            activeProfile={activeProfile}
            onSelectProfile={handleSelectCamosProfile}
            supervisorAllModules={supervisorAllModules}
            onToggleSupervisorAllModules={handleToggleSupervisorAllModules}
          />
        </Suspense>
      )}

      {/* Console de Gouvernance & Délégation d'Équipe */}
      {isDelegationModalOpen && (
        <Suspense fallback={null}>
          <DelegationManagementModal
            isOpen={isDelegationModalOpen}
            onClose={() => setIsDelegationModalOpen(false)}
            currentUser={currentUser}
          />
        </Suspense>
      )}

      {/* Matrice d'Interconnexion des Acteurs, Menus et Flux */}
      {isInterconnectionModalOpen && (
        <Suspense fallback={null}>
          <ActorInterconnectionModal
            isOpen={isInterconnectionModalOpen}
            onClose={() => setIsInterconnectionModalOpen(false)}
            currentUser={currentUser}
            onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
            onNavigateToModule={handleSelectModule}
          />
        </Suspense>
      )}

      {/* Tour Guidé Interactif (Joyride) selon le profil utilisateur */}
      {isGuidedTourOpen && (
        <Suspense fallback={null}>
          <GuidedJoyrideTour
            isOpen={isGuidedTourOpen}
            onClose={() => setIsGuidedTourOpen(false)}
            currentUser={currentUser}
            onSelectUser={handleSelectLegacyUser}
            onNavigateToModule={handleSelectModule}
          />
        </Suspense>
      )}

      {/* Modal Global de Snapshot de Données */}
      {isDataSnapshotOpen && (
        <Suspense fallback={null}>
          <DataSnapshotModal
            isOpen={isDataSnapshotOpen}
            onClose={() => setIsDataSnapshotOpen(false)}
            currentUser={currentUser}
          />
        </Suspense>
      )}

      {/* Palette de Recherche Rapide Globale (Ctrl+K) */}
      {isCommandPaletteOpen && (
        <Suspense fallback={null}>
          <GlobalCommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            onNavigateToModule={handleSelectModule}
            currentUser={currentUser}
            activeProfile={activeProfile}
            supervisorAllModules={supervisorAllModules}
          />
        </Suspense>
      )}

      {/* Tiroir Latéral Droit : Assistant IA CAMOS */}
      {isCamosAssistantOpen && (
        <Suspense fallback={null}>
          <CamosStrategicAssistantDrawer
            isOpen={isCamosAssistantOpen}
            onClose={() => setIsCamosAssistantOpen(false)}
            activeModule={activeModule}
            activeSubModule={activeSubModule}
            currentUser={currentUser}
            activeProfile={activeProfile}
            onNavigateToModule={handleSelectModule}
            onOpenToolbox={handleOpenContextualToolbox}
          />
        </Suspense>
      )}

      {/* Boîte à Outils Métier & Pédagogique Contextuelle Universelle */}
      {isContextualToolboxOpen && (
        <Suspense fallback={null}>
          <ContextualModuleToolboxModal
            isOpen={isContextualToolboxOpen}
            onClose={() => setIsContextualToolboxOpen(false)}
            activeModule={activeModule}
            activeSubModule={activeSubModule}
            currentUser={currentUser}
            initialTab={toolboxInitialTab}
            onNavigateToModule={handleSelectModule}
          />
        </Suspense>
      )}

      {/* Boîte de Dialogue des Paramètres Utilisateur & Accessibilité */}
      {isUserSettingsOpen && (
        <Suspense fallback={null}>
          <UserSettingsModal
            isOpen={isUserSettingsOpen}
            onClose={() => setIsUserSettingsOpen(false)}
            currentUser={currentUser}
          />
        </Suspense>
      )}

      {/* Assistant Flottant de Saisie Vocale Universelle pour Formulaires Terrain (Alt+V) */}
      <Suspense fallback={null}>
        <GlobalVoiceFieldAssistant
          isOpen={isVoiceAssistantOpen}
          onClose={() => setIsVoiceAssistantOpen(false)}
          onOpenDock={() => setIsVoiceAssistantOpen(true)}
        />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
