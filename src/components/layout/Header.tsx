import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Globe, 
  UserCheck, 
  ChevronDown,
  Scale,
  Key,
  Network,
  Compass,
  Sparkles,
  Brain,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Layers,
  Menu,
  Wrench,
  Eye,
  Settings,
  Mic,
  Clock,
  BarChart3,
  Activity,
  Search,
  Crown,
  ChevronRight
} from 'lucide-react';
import { SIGEAUser, SupportedLanguage } from '../../types/sigea';
import { TRANSLATIONS } from '../../data/translations';
import { OfflineSyncService } from '../../services/offlineSync';
import { GlobalNotificationCenter } from '../notifications/GlobalNotificationCenter';
import { ThemeSelector } from './ThemeSelector';
import { useSahelianTheme } from '../../context/ThemeContext';
import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';
import { ActiveModuleId, getNavSections } from './Sidebar';
import { ModulesHierarchyDropdown, MenusCommandsToolboxDropdown } from './HeaderMegaDropdowns';
import { CamosRoleProfile, getPoleForModule } from '../../data/camosProfiles';

export interface HeaderProps {
  currentUser: SIGEAUser;
  onOpenRoleSwitcher: () => void;
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  pendingTasksCount: number;
  activeModule?: ActiveModuleId;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  onOpenGuidedTour?: () => void;
  onOpenSnapshot?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  isFocusIAMode?: boolean;
  onToggleFocusIA?: () => void;
  onOpenMobileNav?: () => void;
  onOpenContextualToolbox?: (tab?: ContextualToolboxTab) => void;
  onOpenUserSettings?: () => void;
  isVoiceAssistantOpen?: boolean;
  onToggleVoiceAssistant?: () => void;
  activeProfile?: CamosRoleProfile | null;
  onOpenCommandPalette?: () => void;
  onOpenCamosAssistant?: () => void;
  isCamosAssistantOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenRoleSwitcher,
  currentLanguage,
  onLanguageChange,
  pendingTasksCount,
  activeModule = 'DASHBOARD',
  activeSubModule,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  onOpenGuidedTour,
  onOpenSnapshot,
  isFullscreen: propIsFullscreen,
  onToggleFullscreen,
  isFocusIAMode = false,
  onToggleFocusIA,
  onOpenMobileNav,
  onOpenContextualToolbox,
  onOpenUserSettings,
  isVoiceAssistantOpen = false,
  onToggleVoiceAssistant,
  activeProfile,
  onOpenCommandPalette,
  onOpenCamosAssistant,
  isCamosAssistantOpen = false
}) => {
  const [isOnline, setIsOnline] = useState(OfflineSyncService.isOnline());
  const [pendingSync, setPendingSync] = useState(OfflineSyncService.getPendingCount());
  const [isSyncing, setIsSyncing] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [internalFullscreen, setInternalFullscreen] = useState(false);
  const [showOfflineNotice, setShowOfflineNotice] = useState(false);
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement>(null);

  // Fermeture du menu outils au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setShowToolsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Écoute directe des événements réseau du navigateur
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineNotice(false);
      OfflineSyncService.synchronizeAll();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineNotice(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleToggleSimulateOffline = () => {
    setIsOnline(prev => {
      const next = !prev;
      setShowOfflineNotice(!next);
      return next;
    });
  };

  const isFullscreen = propIsFullscreen !== undefined ? propIsFullscreen : internalFullscreen;

  const t = TRANSLATIONS[currentLanguage];

  // Détection du plein écran navigateur
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFs = Boolean(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setInternalFullscreen(isFs);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    if (onToggleFullscreen) {
      onToggleFullscreen();
      return;
    }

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
        setInternalFullscreen(true);
      } else {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
        setInternalFullscreen(false);
      }
    } catch (e) {
      console.warn("Bascule plein écran via layout :", e);
      setInternalFullscreen(prev => !prev);
    }
  };

  useEffect(() => {
    const unsubscribe = OfflineSyncService.subscribe((online, count) => {
      setIsOnline(online);
      setPendingSync(count);
    });
    return () => unsubscribe();
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await OfflineSyncService.synchronizeAll();
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  const languagesList: { code: SupportedLanguage; label: string; flag: string }[] = [
    { code: 'fr', label: 'Français (Officiel)', flag: '🇳🇪' },
    { code: 'ha', label: 'Hausa (Harshen Ƙasa)', flag: '🇳🇪' },
    { code: 'za', label: 'Zarma (Ciine)', flag: '🇳🇪' },
    { code: 'ff', label: 'Fulfulde (Pulaar)', flag: '🇳🇪' },
    { code: 'tm', label: 'Tamasheq (Tamaziɣt)', flag: '🇳🇪' }
  ];

  const { theme, isDarkMode, toggleDarkMode, highContrast, toggleHighContrast } = useSahelianTheme();
  const activePole = getPoleForModule(activeModule);
  const activeModuleItem = React.useMemo(
    () =>
      getNavSections(TRANSLATIONS[currentLanguage] || TRANSLATIONS.fr)
        .flatMap((s) => s.items)
        .find((i) => i.id === activeModule),
    [activeModule, currentLanguage]
  );
  const activeModuleLabel = activeModuleItem?.label || activeModule.replace(/_/g, ' ');

  return (
    <header className={`${theme.colors.bgHeader} border-b ${theme.colors.border} sticky top-0 z-30 transition-colors duration-200 w-full max-w-full shrink-0`}>
      <div className="px-2.5 sm:px-3.5 py-1 flex items-center justify-between gap-2 relative z-30 w-full max-w-full min-w-0">
        {/* Identité Institutionnelle Desktop : PRIMATURE — CAMOS & Fil d'Ariane Pôle > Module */}
        <div className="hidden md:flex items-center gap-2 min-w-0 shrink-1" data-tour="header-identity-desktop">
          <div className="flex items-center gap-2 shrink-0 select-none">
            <span className="w-7 h-7 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shadow-2xs">
              <Crown className="w-3.5 h-3.5 text-emerald-300" />
            </span>
            <div className="leading-tight">
              <div className="text-[11px] font-black tracking-wide text-[#064E3B] dark:text-white whitespace-nowrap">
                PRIMATURE — CAMOS
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                SIGEA-MEN · République du Niger
              </div>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 pl-2 border-l border-[#E2E8F0] dark:border-slate-700 text-xs min-w-0">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[160px]">
              {activePole.shortLabel}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-[11px] font-bold text-[#064E3B] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-slate-800 border border-[#16A34A]/35 px-2 py-0.5 rounded-md truncate max-w-[200px]">
              {activeModuleLabel}
            </span>
          </div>
        </div>

        {/* Zone Mobile uniquement : Bouton tiroir + titre court */}
        <div className="flex md:hidden items-center gap-2 shrink-0 min-w-0" data-tour="header-identity">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
              aria-label="Ouvrir le tiroir des modules SIGEA MEN"
              title="Modules SIGEA MEN"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-1.5 leading-none select-none">
            <h1 className="text-sm font-black tracking-tight text-[#064E3B] dark:text-white whitespace-nowrap">
              PRIMATURE · CAMOS
            </h1>
          </div>
        </div>

        {/* Zone Actions & Commandes Rapides */}
        <div className="flex-1 flex items-center gap-1.5 flex-wrap justify-end py-0.5 min-w-0 max-w-full">
          {/* Accès rapide Recherche Globale Ctrl+K */}
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#15803D] text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Recherche globale parmi 88 modules (Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0" />
              <span className="hidden sm:inline">Rechercher...</span>
              <kbd className="hidden xl:inline-block px-1 py-0.5 leading-none rounded bg-white dark:bg-slate-700 border border-[#E2E8F0] dark:border-slate-600 text-[9.5px] font-mono text-slate-500 dark:text-slate-300">
                Ctrl+K
              </kbd>
            </button>
          )}

          {/* Bouton Assistant IA CAMOS (Tiroir de synthèse stratégique) */}
          {onOpenCamosAssistant && (
            <button
              type="button"
              onClick={onOpenCamosAssistant}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isCamosAssistantOpen
                  ? 'bg-[#15803D] border-[#15803D] text-white shadow-2xs'
                  : 'bg-[#064E3B] border-[#064E3B] hover:bg-[#065F46] text-white'
              }`}
              title="Ouvrir le panneau d'analyse stratégique Assistant IA CAMOS"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" style={isCamosAssistantOpen ? { color: '#ffffff' } : undefined} />
              <span className="hidden sm:inline">Assistant IA CAMOS</span>
              <span className="sm:hidden">IA CAMOS</span>
            </button>
          )}
          {/* A. Mega-Dropdown Modules → Sous-Modules → Sous-Sous-Modules */}
          {onNavigateToModule && (
            <ModulesHierarchyDropdown
              currentUser={currentUser}
              activeModule={activeModule}
              activeSubModule={activeSubModule}
              currentLanguage={currentLanguage}
              pendingTasksCount={pendingTasksCount}
              onNavigateToModule={onNavigateToModule}
              onOpenToolbox={onOpenContextualToolbox}
              onOpenDelegationModal={onOpenDelegationModal}
              onOpenInterconnectionModal={onOpenInterconnectionModal}
              onOpenSnapshot={onOpenSnapshot}
              onToggleFocusIA={onToggleFocusIA}
              onToggleFullscreen={handleToggleFullscreen}
              onToggleVoiceAssistant={onToggleVoiceAssistant}
              onOpenUserSettings={onOpenUserSettings}
              onToggleSimulateOffline={handleToggleSimulateOffline}
            />
          )}

          {/* B. Mega-Dropdown Menus, Commandes, Options Avancées & Toolboxes */}
          {onNavigateToModule && (
            <MenusCommandsToolboxDropdown
              currentUser={currentUser}
              activeModule={activeModule}
              activeSubModule={activeSubModule}
              currentLanguage={currentLanguage}
              pendingTasksCount={pendingTasksCount}
              onNavigateToModule={onNavigateToModule}
              onOpenToolbox={onOpenContextualToolbox}
              onOpenDelegationModal={onOpenDelegationModal}
              onOpenInterconnectionModal={onOpenInterconnectionModal}
              onOpenSnapshot={onOpenSnapshot}
              onToggleFocusIA={onToggleFocusIA}
              onToggleFullscreen={handleToggleFullscreen}
              onToggleVoiceAssistant={onToggleVoiceAssistant}
              onOpenUserSettings={onOpenUserSettings}
              onToggleSimulateOffline={handleToggleSimulateOffline}
            />
          )}

          {/* 0. Boîte à Outils Métier & Pédagogique */}
          {onOpenContextualToolbox && (
            <button
              type="button"
              onClick={() => onOpenContextualToolbox('MODULE_TOOLS')}
              title="Ouvrir la boîte à outils métier et didactique contextuelle"
              className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Wrench className="w-3.5 h-3.5 shrink-0" style={{ color: theme.colors.accentText }} />
              <span className="hidden lg:inline">Outils</span>
            </button>
          )}

          {/* 1. Mode Plein Écran */}
          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? "Quitter le mode plein écran (Échap)" : "Activer le mode plein écran"}
            style={
              isFullscreen
                ? { backgroundColor: theme.colors.accentPrimary, borderColor: theme.colors.borderColorHex, color: '#ffffff' }
                : undefined
            }
            className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isFullscreen
                ? 'shadow-xs'
                : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-white/90 shrink-0" />
                <span className="hidden lg:inline">Quitter</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                <span className="hidden lg:inline">Plein Écran</span>
              </>
            )}
          </button>

          {/* 2. Mode Focus IA */}
          {onToggleFocusIA && (
            <button
              type="button"
              onClick={onToggleFocusIA}
              title={
                isFocusIAMode
                  ? "Désactiver le Mode Focus IA"
                  : "Activer le Mode Focus IA (allège l'interface)"
              }
              className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isFocusIAMode
                  ? 'bg-violet-700 text-white border-violet-800'
                  : 'bg-white dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Brain className={`w-3.5 h-3.5 shrink-0 ${isFocusIAMode ? 'text-violet-200' : 'text-violet-600 dark:text-violet-400'}`} />
              <span className="hidden lg:inline">Focus IA</span>
              {isFocusIAMode && (
                <span className="px-1 py-0.5 leading-none text-[8px] rounded bg-emerald-400 text-slate-900 font-black">
                  ON
                </span>
              )}
            </button>
          )}

          {/* 2.bis Saisie Vocale Mains Libres Terrain (Alt+V) */}
          {onToggleVoiceAssistant && (
            <button
              type="button"
              onClick={onToggleVoiceAssistant}
              title={
                isVoiceAssistantOpen
                  ? "Désactiver la saisie vocale terrain (Alt+V)"
                  : "Activer la saisie vocale terrain (Alt+V)"
              }
              className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isVoiceAssistantOpen
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Mic className={`w-3.5 h-3.5 shrink-0 ${isVoiceAssistantOpen ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
              <span className="hidden lg:inline">Vocal</span>
            </button>
          )}

          {/* 3. Statut Réseau & Mode Hors-Ligne */}
          <div className="flex items-center relative shrink-0" data-tour="header-offline">
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              title={isOnline ? "Connecté au réseau national MEN (Synchroniser)" : "Mode hors-ligne actif"}
              className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isOnline 
                  ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700' 
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border-amber-400'
              }`}
            >
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
              <span className="hidden lg:inline font-bold">
                {isOnline ? "En Ligne" : "Hors-Ligne"}
              </span>
              {pendingSync > 0 && (
                <span className="bg-amber-600 text-white text-[9px] font-bold px-1 py-0.5 leading-none rounded-full tabular-nums">
                  {pendingSync}
                </span>
              )}
              <RefreshCw className={`w-3 h-3 text-slate-500 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>

            {/* Bannière flottante d'alerte mode hors-ligne (clamped dans le viewport) */}
            {!isOnline && (
              <div className="absolute top-full right-0 sm:left-0 sm:right-auto mt-1 z-50 w-[min(18rem,calc(100vw-1rem))] bg-amber-50 dark:bg-amber-950 text-amber-950 dark:text-amber-100 p-2.5 rounded-xl shadow-xl border border-amber-400 dark:border-amber-700 text-[11px] leading-snug">
                <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 mb-1">
                  <WifiOff className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                  <span>Mode Hors-Ligne Optimisé Actif</span>
                </div>
                <p className="text-[10px] text-amber-900 dark:text-amber-100">
                  Service Worker CCT V5.0 actif. Les données sont sécurisées localement et seront synchronisées dès reconnexion.
                </p>
                {pendingSync > 0 && (
                  <div className="mt-1.5 text-[10px] bg-amber-200/80 dark:bg-amber-800/80 px-2 py-0.5 rounded font-mono font-bold text-amber-950 dark:text-amber-100">
                    {pendingSync} mutation(s) en attente d&apos;envoi.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4. Menu Déroulant « Outils & Décrets » */}
          {!isFocusIAMode && (
            <div className="relative shrink-0" ref={toolsMenuRef}>
              <button
                type="button"
                onClick={() => setShowToolsMenu(!showToolsMenu)}
                style={
                  showToolsMenu
                    ? { backgroundColor: theme.colors.accentLight, borderColor: theme.colors.borderColorHex, color: theme.colors.accentText }
                    : undefined
                }
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showToolsMenu
                    ? ''
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
                title="Accéder aux outils de gouvernance, délégations, base légale et spécifications"
              >
                <Scale className="w-3.5 h-3.5 shrink-0" style={{ color: theme.colors.accentText }} />
                <span className="hidden lg:inline">Décrets</span>
                <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
              </button>

              {showToolsMenu && (
                <div className="absolute right-0 mt-1.5 w-[min(20rem,calc(100vw-1rem))] max-h-[78vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 text-xs">
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
                    Outils de Gouvernance & Décrets
                  </div>

                  {onOpenContextualToolbox && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenContextualToolbox('PERFORMANCE_GLOBALE');
                          setShowToolsMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors border-b border-slate-100 dark:border-slate-700 cursor-pointer"
                      >
                        <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[11px]">Performance Globale Cross-Modules</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Agrégation Finance, RH &amp; Pédagogie</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenContextualToolbox('ALERTE_PREDICTIVE');
                          setShowToolsMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors border-b border-slate-100 dark:border-slate-700 cursor-pointer"
                      >
                        <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[11px]">Système d&apos;Alerte Prédictive</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Anticipation abandon &amp; infrastructures</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenContextualToolbox('OPERATIONS_SE');
                          setShowToolsMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors border-b border-slate-100 dark:border-slate-700 cursor-pointer"
                      >
                        <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[11px]">Opérations, Anticipation &amp; S&amp;E</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Tâches suivantes, Inter-Directions &amp; Interministériel</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenContextualToolbox('INDICATEURS_MULTI');
                          setShowToolsMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors border-b border-slate-100 dark:border-slate-700 cursor-pointer"
                      >
                        <BarChart3 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[11px]">Indicateurs Statistiques 5 Niveaux</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Cabinet → Directions → DREN → DDEN → Villages</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenContextualToolbox('SPECIFICATIONS');
                          setShowToolsMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors border-b border-slate-100 dark:border-slate-700 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[11px]">Spécifications &amp; Audit (18 Axes)</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Matrice RACI, Arborescence, Règles, API</div>
                        </div>
                      </button>
                    </>
                  )}

                  {/* Base Légale */}
                  <div className="px-3 py-2 flex items-start gap-2 border-b border-slate-100 dark:border-slate-800">
                    <Scale className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-100 text-[11px]">
                        Base Légale Régulière
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Décret 2021-349 & Arrêtés 0116/0117 MEN
                      </div>
                    </div>
                  </div>

                  {/* Interconnexion */}
                  {onOpenInterconnectionModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenInterconnectionModal();
                        setShowToolsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      <Network className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <div className="font-bold text-[11px]">Cartographie Inter-Acteurs</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Liens fonctionnels et flux de données</div>
                      </div>
                    </button>
                  )}

                  {/* Délégations */}
                  {onOpenDelegationModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDelegationModal();
                        setShowToolsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      <Key className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-bold text-[11px]">Console des Délégations</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Délégations accordées et reçues</div>
                      </div>
                    </button>
                  )}

                  {/* Tour guidé */}
                  {onOpenGuidedTour && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenGuidedTour();
                        setShowToolsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      <Compass className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="font-bold text-[11px]">Visite Guidée des Rôles</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Découvrir les 23 profils d'acteurs</div>
                      </div>
                    </button>
                  )}

                  {/* Paramètres Utilisateur & Accessibilité */}
                  {onOpenUserSettings && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenUserSettings();
                        setShowToolsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors border-t border-slate-100 dark:border-slate-800"
                    >
                      <Settings className="w-4 h-4 text-amber-600 shrink-0" />
                      <div>
                        <div className="font-bold text-[11px]">Paramètres Utilisateur & Accessibilité</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Mode Haute Lisibilité, Police Dyslexie & Thèmes</div>
                      </div>
                    </button>
                  )}

                  {/* Simulation Offline */}
                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800 px-3 py-1.5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Test Hors-Ligne</span>
                    <button
                      type="button"
                      onClick={handleToggleSimulateOffline}
                      className="text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:underline"
                    >
                      {isOnline ? 'Simuler coupure' : 'Rétablir réseau'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. Sélecteur de Thème Sahélien & Dark Mode */}
          <div data-tour="header-theme" className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={toggleHighContrast}
              style={
                highContrast
                  ? { backgroundColor: theme.colors.accentPrimary, borderColor: theme.colors.borderColorHex, color: '#ffffff' }
                  : undefined
              }
              className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                highContrast
                  ? 'shadow-xs'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
              title={
                highContrast
                  ? "Désactiver le Mode Plein Soleil / Contraste Renforcé"
                  : "Activer le Mode Plein Soleil / Contraste Renforcé"
              }
              aria-label="Mode Contraste Élevé"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" style={{ color: highContrast ? '#ffffff' : theme.colors.accentText }} />
              <span className="hidden 2xl:inline">
                {highContrast ? "Contraste ON" : "Lisibilité"}
              </span>
            </button>

            <ThemeSelector />

            <button
              type="button"
              onClick={toggleDarkMode}
              className={`flex items-center justify-center p-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                isDarkMode 
                  ? 'bg-slate-800 border-amber-400 text-amber-300 hover:bg-slate-700' 
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50'
              }`}
              title={isDarkMode ? "Passer en mode clair" : "Basculer en Mode Sombre"}
              aria-label="Basculer le mode sombre"
            >
              {isDarkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300 fill-slate-700/20" />
              )}
            </button>
          </div>

          {/* 6. Multilinguisme (Français + 4 Langues Nationales) */}
          <div className="relative shrink-0" data-tour="header-languages">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Choisir la langue d'interface"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="uppercase font-mono">{currentLanguage}</span>
              <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-1 w-[min(14rem,calc(100vw-1rem))] max-h-[75vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50 text-xs">
                <div className="px-3 py-1.5 font-bold text-slate-600 dark:text-slate-400 text-[10px] uppercase border-b border-slate-100 dark:border-slate-800">
                  Langues Nationales du Niger
                </div>
                {languagesList.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onLanguageChange(lang.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                      currentLanguage === lang.code ? 'font-bold bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-300' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span>{lang.label}</span>
                    <span className="text-base">{lang.flag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 7. Notifications */}
          <div data-tour="header-notifications" className="shrink-0">
            <GlobalNotificationCenter
              currentUser={currentUser}
              onNavigateToModule={onNavigateToModule}
              mode="HEADER_TRIGGER"
            />
          </div>

          {/* 8. Sélecteur de Rôle Actif & Paramètres */}
          <div className="border-l border-slate-200 dark:border-slate-700 pl-1.5 sm:pl-2 shrink-0 flex items-center gap-1.5" data-tour="header-role-switcher">
            <button
              type="button"
              onClick={onOpenRoleSwitcher}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all shadow-2xs hover:brightness-105 active:scale-[0.98] text-white cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: theme.colors.accentPrimary }}
              title="Changer de profil institutionnel (CAMOS · MEN · PTF · DREN)"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <div className="text-left hidden lg:block leading-tight">
                <div className="text-[11px] font-bold text-white truncate max-w-[175px]">
                  {activeProfile ? activeProfile.headerBadge : `${currentUser.prenom} ${currentUser.nom}`}
                </div>
                <div className="text-[9.5px] text-emerald-200 font-mono truncate max-w-[175px]">
                  Niv {currentUser.niveau} · {currentUser.prenom} {currentUser.nom}
                </div>
              </div>
              <span className="lg:hidden text-[10px] font-black text-white font-mono">
                N{currentUser.niveau}
              </span>
              <ChevronDown className="w-3 h-3 text-white/80 shrink-0" />
            </button>

            {/* 9. Bouton Paramètres Utilisateur & Accessibilité */}
            {onOpenUserSettings && (
              <button
                type="button"
                onClick={onOpenUserSettings}
                className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-amber-700 transition cursor-pointer shadow-2xs"
                title="Paramètres Utilisateur : Mode Haute Lisibilité (Noir sur Blanc pur), Typographie Dyslexie (OpenDyslexic), Thèmes"
                aria-label="Ouvrir les paramètres utilisateur"
              >
                <Settings className="w-4 h-4 text-slate-600 dark:text-slate-300 hover:text-amber-600" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
