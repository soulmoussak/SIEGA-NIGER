import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar, ActiveModuleId } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { RoleSwitcherModal } from './components/layout/RoleSwitcherModal';
import { ModuleDashboard } from './components/modules/ModuleDashboard';
import { ModuleWorkspaceActeur } from './components/modules/ModuleWorkspaceActeur';
import { ModuleMessagerie } from './components/modules/ModuleMessagerie';
import { ToolboxViewer } from './components/toolbox/ToolboxViewer';
import { ModuleWorkflows } from './components/modules/ModuleWorkflows';
import { ModuleTextesJuridiques } from './components/modules/ModuleTextesJuridiques';
import { ModuleEtablissements } from './components/modules/ModuleEtablissements';
import { ModuleStaffEtablissement } from './components/modules/ModuleStaffEtablissement';
import { ModuleFormationContinue } from './components/modules/ModuleFormationContinue';
import { ModuleAffectationEleves } from './components/modules/ModuleAffectationEleves';
import { ModuleMDM } from './components/modules/ModuleMDM';
import { ModuleActesRegaliens } from './components/modules/ModuleActesRegaliens';
import { DigitalCredentialIssuer } from './components/modules/DigitalCredentialIssuer';
import { ModuleCrisesUrgence } from './components/modules/ModuleCrisesUrgence';
import { ModulePlanContinuitePedagogique } from './components/modules/ModulePlanContinuitePedagogique';
import { ModuleInspectionPedagogie } from './components/modules/ModuleInspectionPedagogie';
import { ModuleAssuranceQualite } from './components/modules/ModuleAssuranceQualite';
import { ModuleAssiduiteDecrochage } from './components/modules/ModuleAssiduiteDecrochage';
import { ModuleCantinesNutrition } from './components/modules/ModuleCantinesNutrition';
import { ModuleEspaceParents } from './components/modules/ModuleEspaceParents';
import { ModuleBanqueEpreuves } from './components/modules/ModuleBanqueEpreuves';
import { ModuleRapports } from './components/modules/ModuleRapports';
import { ModuleProspectiveStrategique } from './components/modules/ModuleProspectiveStrategique';
import { AdvancedDataAnalytics } from './components/modules/AdvancedDataAnalytics';
import { ModuleGouvernanceSIGEA } from './components/modules/ModuleGouvernanceSIGEA';
import { ModuleAudit } from './components/modules/ModuleAudit';
import { ModuleOfflineSync } from './components/modules/ModuleOfflineSync';
import { ModuleExamens } from './components/modules/ModuleExamens';
import { ModuleFinancesMateriel } from './components/modules/ModuleFinancesMateriel';
import { ModuleInfrastructures } from './components/modules/ModuleInfrastructures';
import { ModuleEnseignementPrive } from './components/modules/ModuleEnseignementPrive';
import { ModuleProjetsPartenaires } from './components/modules/ModuleProjetsPartenaires';
import { ModuleOrganesCommunaute } from './components/modules/ModuleOrganesCommunaute';
import { ModuleOrganigrammes } from './components/modules/ModuleOrganigrammes';
import { ModuleLogistique } from './components/modules/ModuleLogistique';
import { ModuleDocumentsCatalogue } from './components/modules/ModuleDocumentsCatalogue';
import { ModuleGestionArchives } from './components/modules/ModuleGestionArchives';
import { ModuleInventaireMateriel } from './components/modules/ModuleInventaireMateriel';
import { ModuleNotificationCentrale } from './components/modules/ModuleNotificationCentrale';
import { ModuleEvaluationPsychopedagogique } from './components/modules/ModuleEvaluationPsychopedagogique';
import { ModuleTransitionNumerique } from './components/modules/ModuleTransitionNumerique';
import { ModuleDemocratieScolaire } from './components/modules/ModuleDemocratieScolaire';
import { ModuleTableauDeBordNational } from './components/modules/ModuleTableauDeBordNational';
import { ModuleAgendaEvenementiel } from './components/modules/ModuleAgendaEvenementiel';
import { ModuleEServicesScolaires } from './components/modules/ModuleEServicesScolaires';
import { ModuleEParticipationCitoyenne } from './components/modules/ModuleEParticipationCitoyenne';
import { ModuleELearningEleves } from './components/modules/ModuleELearningEleves';
import { ModuleAuthentificationDiplomes } from './components/modules/ModuleAuthentificationDiplomes';
import { ModuleVivierTalents } from './components/modules/ModuleVivierTalents';
import { ModuleGestionRemplacements } from './components/modules/ModuleGestionRemplacements';
import { ModuleVAE } from './components/modules/ModuleVAE';
import { ModuleCarrierePromotion } from './components/modules/ModuleCarrierePromotion';
import { ModuleRecrutementEnseignants } from './components/modules/ModuleRecrutementEnseignants';
import { ModuleTransportScolaire } from './components/modules/ModuleTransportScolaire';
import { ModulePortailPTF } from './components/modules/ModulePortailPTF';
import { ModuleNotationSuiviScolaire } from './components/modules/ModuleNotationSuiviScolaire';
import { ModuleIntendanceLogement } from './components/modules/ModuleIntendanceLogement';
import { ModuleParcInformatique } from './components/modules/ModuleParcInformatique';
import { ModuleSIGCommunesVillages } from './components/modules/ModuleSIGCommunesVillages';
import { ModuleCarteProfessionnelleBiometrique } from './components/modules/ModuleCarteProfessionnelleBiometrique';
import { ModuleInteroperabilite } from './components/modules/ModuleInteroperabilite';
import { ModuleLivrables } from './components/modules/ModuleLivrables';
import { ModuleAdminPlateforme } from './components/modules/ModuleAdminPlateforme';
import { ModuleDirectionsSectorielles } from './components/modules/ModuleDirectionsSectorielles';
import { ModuleDEPComplet } from './components/modules/dep/ModuleDEPComplet';
import { ModuleDRHComplet } from './components/modules/drh/ModuleDRHComplet';
import { ModuleDAFComplet } from './components/modules/daf/ModuleDAFComplet';
import { ModuleSanteScolaireComplet } from './components/modules/sante/ModuleSanteScolaireComplet';
import { ModuleControleConformite } from './components/modules/conformite/ModuleControleConformite';
import { TableauBordPilotageTransversalSG } from './components/modules/tdb/TableauBordPilotageTransversalSG';
import { ModulePoliceProtectionScolaire } from './components/modules/surete/ModulePoliceProtectionScolaire';
import { ModuleControleRisquesEthique } from './components/modules/audit/ModuleControleRisquesEthique';
import { ModuleMobiliteMutations } from './components/modules/mobilite/ModuleMobiliteMutations';
import { ModuleEnvironnementClimatScolaire } from './components/modules/climat/ModuleEnvironnementClimatScolaire';
import { ModulePilotageTerritorial } from './components/modules/dren/ModulePilotageTerritorial';
import { ModuleDirectionPPP } from './components/modules/partenariats/ModuleDirectionPPP';
import { StrategicDecisionSupport } from './components/dashboard/StrategicDecisionSupport';
import { ModuleFinancialTransparencyPartnerOversight } from './components/modules/ModuleFinancialTransparencyPartnerOversight';
import { ModuleTransparencePublique } from './components/modules/ModuleTransparencePublique';
import { ModuleInteroperabiliteEtat } from './components/modules/ModuleInteroperabiliteEtat';
import { ModuleGeoVeilleUrgences } from './components/modules/ModuleGeoVeilleUrgences';
import { ModuleGouvernanceTerritorialeVillages } from './components/modules/territorial/ModuleGouvernanceTerritorialeVillages';
import { ModuleScolarisationRefugiesPdi } from './components/modules/esu/ModuleScolarisationRefugiesPdi';
import { ModuleReferencementInterministeriel } from './components/modules/interministeriel/ModuleReferencementInterministeriel';
import { ModuleUrgencesHumanitaires } from './components/modules/esu/ModuleUrgencesHumanitaires';
import { ModuleVeilleIntelligenceScolaire } from './components/modules/ModuleVeilleIntelligenceScolaire';
import { ModuleGestionResilienceScolaire } from './components/modules/esu/ModuleGestionResilienceScolaire';
import { ModuleCamosPrimature } from './components/modules/camos/ModuleCamosPrimature';
import { DelegationManagementModal } from './components/delegation/DelegationManagementModal';
import { ActorInterconnectionModal } from './components/interconnection/ActorInterconnectionModal';
import { GuidedJoyrideTour } from './components/tour/GuidedJoyrideTour';
import { DataSnapshotModal } from './components/common/DataSnapshotModal';
import { Brain, Minimize2, Wrench, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PRESET_USERS } from './data/masterData';
import { SIGEAUser, SupportedLanguage } from './types/sigea';
import { ThemeProvider, useSahelianTheme } from './context/ThemeContext';
import { GlobalCommandPalette } from './components/layout/GlobalCommandPalette';
import { DynamicBreadcrumb, BreadcrumbHistoryItem } from './components/layout/DynamicBreadcrumb';
import { TopSubmenuBar } from './components/layout/TopSubmenuBar';
import { ContextualModuleToolboxModal } from './components/toolbox/ContextualModuleToolboxModal';
import { ModulePedagogicalActionBar } from './components/layout/ModulePedagogicalActionBar';
import { UserSettingsModal } from './components/layout/UserSettingsModal';
import { GlobalVoiceFieldAssistant } from './components/common/GlobalVoiceFieldAssistant';
import { UniversalModuleCapturePanel } from './components/common/UniversalModuleCapturePanel';
import type { ContextualToolboxTab } from './components/toolbox/ContextualModuleToolboxModal';

function AppContent() {
  const [currentUser, setCurrentUser] = useState<SIGEAUser>(PRESET_USERS[0]); // Par défaut : Ministre
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('fr');
  const [activeModule, setActiveModule] = useState<ActiveModuleId>('DASHBOARD');
  const [activeSubModule, setActiveSubModule] = useState<string | undefined>('dash_kpi');
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const [isUserSettingsOpen, setIsUserSettingsOpen] = useState(false);
  const [isDelegationModalOpen, setIsDelegationModalOpen] = useState(false);
  const [isInterconnectionModalOpen, setIsInterconnectionModalOpen] = useState(false);
  const [isGuidedTourOpen, setIsGuidedTourOpen] = useState(false);
  const [isDataSnapshotOpen, setIsDataSnapshotOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isContextualToolboxOpen, setIsContextualToolboxOpen] = useState(false);
  const [toolboxInitialTab, setToolboxInitialTab] = useState<ContextualToolboxTab>('MODULE_TOOLS');
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);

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
      moduleId: 'DASHBOARD',
      subModuleId: 'dash_kpi',
      title: 'Tableau de Bord Exécutif',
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

  // Détection première visite pour lancement automatique du Tour Guidé Joyride
  React.useEffect(() => {
    try {
      const hasCompleted = localStorage.getItem('sigea_joyride_completed');
      if (!hasCompleted) {
        const timer = setTimeout(() => {
          setIsGuidedTourOpen(true);
        }, 700);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      // Ignorer si localStorage restreint
    }
  }, []);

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

          {/* Transitions fluides framer-motion lors des transitions entre modules métier */}
          <div id="active-module-viewport" className="w-full max-w-full min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeModule}_${activeSubModule || 'base'}`}
              initial={{ opacity: 0, y: 8, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.995 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="w-full"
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
            </motion.div>
          </AnimatePresence>

          {!isFocusIAMode && (
            <UniversalModuleCapturePanel
              currentUser={currentUser}
              activeModule={activeModule}
              activeSubModule={activeSubModule}
            />
          )}
          </div>
        </main>
        </div>
      </div>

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
      />

      {/* Modal Sélecteur de Rôles (23 Niveaux Hiérarchiques) */}
      <RoleSwitcherModal
        isOpen={isRoleSwitcherOpen}
        onClose={() => setIsRoleSwitcherOpen(false)}
        currentUser={currentUser}
        onSelectUser={(newUser) => {
          setCurrentUser(newUser);
          setIsRoleSwitcherOpen(false);
        }}
        onOpenUserSettings={() => setIsUserSettingsOpen(true)}
      />

      {/* Console de Gouvernance & Délégation d'Équipe */}
      <DelegationManagementModal
        isOpen={isDelegationModalOpen}
        onClose={() => setIsDelegationModalOpen(false)}
        currentUser={currentUser}
      />

      {/* Matrice d'Interconnexion des Acteurs, Menus et Flux */}
      <ActorInterconnectionModal
        isOpen={isInterconnectionModalOpen}
        onClose={() => setIsInterconnectionModalOpen(false)}
        currentUser={currentUser}
        onOpenDelegationModal={() => setIsDelegationModalOpen(true)}
        onNavigateToModule={handleSelectModule}
      />

      {/* Tour Guidé Interactif (Joyride) selon le profil utilisateur */}
      <GuidedJoyrideTour
        isOpen={isGuidedTourOpen}
        onClose={() => setIsGuidedTourOpen(false)}
        currentUser={currentUser}
        onSelectUser={(newUser) => setCurrentUser(newUser)}
        onNavigateToModule={handleSelectModule}
      />

      {/* (Snapshot de données accessible via Menus & Commandes pour ne pas masquer la barre latérale) */}

      {/* Modal Global de Snapshot de Données */}
      <DataSnapshotModal
        isOpen={isDataSnapshotOpen}
        onClose={() => setIsDataSnapshotOpen(false)}
        currentUser={currentUser}
      />

      {/* Palette de Raccourcis Clavier Globale (Ctrl+K) */}
      <GlobalCommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateToModule={handleSelectModule}
      />

      {/* Boîte à Outils Métier & Pédagogique Contextuelle Universelle */}
      <ContextualModuleToolboxModal
        isOpen={isContextualToolboxOpen}
        onClose={() => setIsContextualToolboxOpen(false)}
        activeModule={activeModule}
        activeSubModule={activeSubModule}
        currentUser={currentUser}
        initialTab={toolboxInitialTab}
        onNavigateToModule={handleSelectModule}
      />

      {/* Boîte de Dialogue des Paramètres Utilisateur & Accessibilité (Mode Haute Lisibilité / Dyslexie) */}
      <UserSettingsModal
        isOpen={isUserSettingsOpen}
        onClose={() => setIsUserSettingsOpen(false)}
        currentUser={currentUser}
      />

      {/* Assistant Flottant de Saisie Vocale Universelle pour Formulaires Terrain (Alt+V) */}
      <GlobalVoiceFieldAssistant
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
        onOpenDock={() => setIsVoiceAssistantOpen(true)}
      />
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
