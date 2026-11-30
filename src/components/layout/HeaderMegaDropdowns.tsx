import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Search,
  X,
  Layers,
  SlidersHorizontal,
  Wrench,
  FileDown,
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldCheck,
  Clock,
  BarChart3,
  Activity,
  Sparkles,
  Brain,
  Maximize2,
  Mic,
  Eye,
  WifiOff,
  Network,
  Key,
  HardDrive,
  Settings,
  CheckCircle2,
  CornerDownRight,
  FolderOpen,
  Globe2,
  Calculator,
  FileCheck2
} from 'lucide-react';
import {
  ActiveModuleId,
  checkModuleAccess,
  getNavSections
} from './Sidebar';
import {
  buildModuleHierarchy,
  EnrichedNavSection,
  getAllEnrichedNavSections,
  ModuleAdvancedOption,
  ModuleCommandItem
} from '../../data/moduleHierarchyRegistry';
import { SIGEAUser, SupportedLanguage } from '../../types/sigea';
import { TRANSLATIONS } from '../../data/translations';
import { useSahelianTheme } from '../../context/ThemeContext';
import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';
import { TableDataExportService } from '../../services/tableExportService';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { OperationsAnticipationService } from '../../services/operationsAnticipationService';
import { EDUCATION_STANDARDS_MEN, getToolsForModule } from '../../data/pedagogicalNationalLanguages';

export interface UnifiedDropdownActionHandlers {
  currentUser: SIGEAUser;
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  currentLanguage: SupportedLanguage;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenToolbox?: (tab?: ContextualToolboxTab) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  onOpenSnapshot?: () => void;
  onToggleFocusIA?: () => void;
  onToggleFullscreen?: () => void;
  onToggleVoiceAssistant?: () => void;
  onOpenUserSettings?: () => void;
  onToggleSimulateOffline?: () => void;
  onNotify?: (message: string) => void;
}

export function executeModuleCommand(
  actionKey: ModuleCommandItem['actionKey'],
  handlers: UnifiedDropdownActionHandlers
) {
  const { activeModule, activeSubModule, currentUser, onOpenToolbox, onNotify } = handlers;
  const toolsSpec = getToolsForModule(activeModule);
  const ts = new Date().toISOString().split('T')[0];

  switch (actionKey) {
    case 'EXPORT_EXCEL': {
      const ok = TableDataExportService.exportToExcel({
        filename: `SIGEA_${activeModule}_${ts}`,
        title: `État Administratif · ${toolsSpec.category}`,
        subtitle: `Module : ${activeModule} (${activeSubModule || 'Principal'})`,
        authorName: `${currentUser.prenom} ${currentUser.nom}`,
        authorRole: currentUser.role
      });
      onNotify?.(
        ok
          ? 'Tableau exporté avec succès au format Excel (.xlsx).'
          : 'Aucun tableau HTML actif sur cette vue : utilisez le rapport PDF du module.'
      );
      break;
    }
    case 'EXPORT_CSV': {
      const ok = TableDataExportService.exportToCsv({
        filename: `SIGEA_${activeModule}_${ts}`,
        title: `État Administratif · ${toolsSpec.category}`,
        subtitle: `Module : ${activeModule}`,
        delimiter: ';'
      });
      onNotify?.(
        ok
          ? 'Données exportées au format CSV UEMOA (;).'
          : 'Aucun tableau détecté sur la vue courante.'
      );
      break;
    }
    case 'EXPORT_NORMES_PDF': {
      MinisterialPdfExportService.exportTableToPdf({
        title: 'Référentiel des Normes Pédagogiques & Ratios CCT V5.0',
        subtitle: `Normes Officielles MEN · Module ${activeModule}`,
        category: 'DIRECTIVES RÉGLEMENTAIRES MEN NIGER - LOI 98-12',
        legalBase: 'CCT V5.0 & Standards UNESCO',
        themeColor: 'OCRE',
        authorName: `${currentUser.prenom} ${currentUser.nom}`,
        authorRole: currentUser.role,
        columns: [
          { header: 'CODE', key: 'code', width: 1.2 },
          { header: 'NORME PÉDAGOGIQUE', key: 'label', width: 2.6 },
          { header: 'RATIO CIBLE', key: 'targetRatio', align: 'center', width: 1.3 },
          { header: 'SEUIL CRITIQUE', key: 'criticalThreshold', align: 'center', width: 1.3 },
          { header: 'BASE RÉGLEMENTAIRE', key: 'legalReference', width: 2.3 }
        ],
        data: EDUCATION_STANDARDS_MEN,
        includeSeal: true,
        includeSignature: true,
        filename: `SIGEA_NORMES_CCT_${ts}`
      });
      onNotify?.('Recueil officiel des Normes CCT exporté en PDF certifié.');
      break;
    }
    case 'EXPORT_SE_PDF': {
      OperationsAnticipationService.exportOperationsMEPdf(currentUser);
      onNotify?.('Matrice Suivi & Évaluation exportée en PDF certifié MEN.');
      break;
    }
    case 'EXPORT_INDICS_XLSX': {
      OperationsAnticipationService.exportExtendedIndicatorsExcel();
      onNotify?.('Référentiel Indicateurs 5 Niveaux exporté en Excel (.xlsx).');
      break;
    }
    case 'OPEN_SPECS_18': {
      onOpenToolbox?.('SPECIFICATIONS');
      break;
    }
    case 'PRINT_A4': {
      window.print();
      break;
    }
    case 'EXPORT_PDF_INSTANT':
    case 'EXPORT_PDF_DOSSIER':
    default: {
      MinisterialPdfExportService.exportReportToPdf({
        title: `Dossier Officiel · ${toolsSpec.category}`,
        subtitle: `Module : ${activeModule.replace(/_/g, ' ')} · Vue : ${(activeSubModule || 'Principale').replace(/_/g, ' ')}`,
        category: 'EXTRACTION OFFICIELLE REGISTRE WORM - CHANCELLERIE MEN',
        legalBase: toolsSpec.regulatoryReferences.join(' · ') || 'Loi 98-12 & Décret 2021-349/PRN',
        authorName: `${currentUser.prenom} ${currentUser.nom}`,
        authorRole: currentUser.role,
        authorStructure: currentUser.structureNom,
        metrics: [
          { label: 'Outils Métier', value: toolsSpec.quickTools.length, sublabel: 'Disponibles' },
          { label: 'Conformité', value: 'CCT V5.0', sublabel: 'Homologué' },
          { label: 'Couverture', value: '8 DREN / 266 Com.', sublabel: 'National' }
        ],
        sections: [
          {
            title: '1. Cadrage Opérationnel du Module',
            paragraphs: [toolsSpec.pedagogicalFocus]
          },
          {
            title: '2. Outils & Procédures Associées',
            columns: [
              { header: 'OUTIL', key: 'label', width: 2.5 },
              { header: 'TYPE', key: 'actionType', width: 1.2 },
              { header: 'DESCRIPTION', key: 'description', width: 3.3 }
            ],
            data: toolsSpec.quickTools.map(t => ({
              label: t.label,
              actionType: t.actionType,
              description: t.description
            }))
          }
        ],
        includeSeal: true,
        includeSignature: true,
        filename: `SIGEA_${activeModule}_DOSSIER_${ts}`
      });
      onNotify?.(`Dossier PDF certifié du module « ${activeModule.replace(/_/g, ' ')} » généré.`);
      break;
    }
  }
}

export function executeAdvancedOption(
  actionKey: ModuleAdvancedOption['actionKey'],
  handlers: UnifiedDropdownActionHandlers,
  toggleHighContrastFn?: () => void
) {
  switch (actionKey) {
    case 'COCKPIT_PERFORMANCE':
      handlers.onOpenToolbox?.('PERFORMANCE_GLOBALE');
      break;
    case 'COCKPIT_PREDICTIVE':
      handlers.onOpenToolbox?.('ALERTE_PREDICTIVE');
      break;
    case 'TOOLBOX_OPERATIONS':
      handlers.onOpenToolbox?.('OPERATIONS_SE');
      break;
    case 'TOOLBOX_INDICATEURS':
      handlers.onOpenToolbox?.('INDICATEURS_MULTI');
      break;
    case 'TOOLBOX_SPECS':
      handlers.onOpenToolbox?.('SPECIFICATIONS');
      break;
    case 'INTERCONNECTION':
      handlers.onOpenInterconnectionModal?.();
      break;
    case 'DELEGATIONS':
      handlers.onOpenDelegationModal?.();
      break;
    case 'SNAPSHOT':
      handlers.onOpenSnapshot?.();
      break;
    case 'FOCUS_IA':
      handlers.onToggleFocusIA?.();
      break;
    case 'VOICE':
      handlers.onToggleVoiceAssistant?.();
      break;
    case 'HIGH_CONTRAST':
      toggleHighContrastFn?.();
      break;
    case 'FULLSCREEN':
      handlers.onToggleFullscreen?.();
      break;
    case 'OFFLINE_SIM':
      handlers.onToggleSimulateOffline?.();
      break;
    case 'USER_SETTINGS':
      handlers.onOpenUserSettings?.();
      break;
  }
}

const getSubSubBadgeClasses = (type: string) => {
  switch (type) {
    case 'FORMULAIRE':
      return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    case 'WORKFLOW':
      return 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
    case 'RAPPORT':
      return 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    case 'OUTIL':
      return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  }
};

// ============================================================================
// 1. MEGA-DROPDOWN HIÉRARCHIE COMPLÈTE : MODULES -> SOUS-MODULES -> SOUS-SOUS-MODULES
// ============================================================================
export const ModulesHierarchyDropdown: React.FC<
  UnifiedDropdownActionHandlers & { pendingTasksCount?: number }
> = (props) => {
  const { theme, toggleHighContrast } = useSahelianTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedModuleId, setInspectedModuleId] = useState<ActiveModuleId>(props.activeModule);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInspectedModuleId(props.activeModule);
  }, [props.activeModule, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [isOpen]);

  const enrichedSections: EnrichedNavSection[] = useMemo(() => {
    const rawSections = getNavSections(TRANSLATIONS[props.currentLanguage] || TRANSLATIONS['fr'], props.pendingTasksCount || 3);
    const filtered = rawSections
      .map(sec => ({
        ...sec,
        items: sec.items.filter(it => checkModuleAccess(it, props.currentUser))
      }))
      .filter(sec => sec.items.length > 0);
    return getAllEnrichedNavSections(filtered);
  }, [props.currentLanguage, props.currentUser, props.pendingTasksCount]);

  const allFlatModules = useMemo(() => enrichedSections.flatMap(s => s.modules), [enrichedSections]);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return enrichedSections;
    return enrichedSections
      .map(sec => ({
        ...sec,
        modules: sec.modules.filter(m => {
          if (m.item.label.toLowerCase().includes(q)) return true;
          if ((m.item.subLabel || '').toLowerCase().includes(q)) return true;
          if (m.subModules.some(sm => sm.label.toLowerCase().includes(q) || sm.subSubMenus.some(ss => ss.label.toLowerCase().includes(q)))) {
            return true;
          }
          if (m.toolboxSpec.quickTools.some(t => t.label.toLowerCase().includes(q))) return true;
          return false;
        })
      }))
      .filter(sec => sec.modules.length > 0);
  }, [enrichedSections, searchQuery]);

  const inspectedHierarchy = useMemo(() => {
    return (
      allFlatModules.find(m => m.moduleId === inspectedModuleId) ||
      allFlatModules.find(m => m.moduleId === props.activeModule) ||
      allFlatModules[0]
    );
  }, [allFlatModules, inspectedModuleId, props.activeModule]);

  const showFeedback = (msg: string) => {
    setActionToast(msg);
    props.onNotify?.(msg);
    setTimeout(() => setActionToast(null), 3500);
  };

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        style={
          isOpen
            ? { backgroundColor: theme.colors.accentPrimary, borderColor: theme.colors.accentPrimary, color: '#ffffff' }
            : {
                backgroundColor: theme.colors.accentLight,
                borderColor: theme.colors.borderColorHex,
                color: theme.colors.accentText
              }
        }
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
        title="Ouvrir le catalogue déroulant complet : Modules → Sous-Modules → Sous-Sous-Modules & Outils"
      >
        <Layers className="w-3.5 h-3.5 shrink-0" />
        <span>Modules (3 Niv.)</span>
        <span
          className={`text-[10px] font-mono font-bold px-1 py-0.2 rounded tabular-nums ${
            isOpen ? 'bg-white/20 text-white' : 'bg-white/80 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
          }`}
        >
          {allFlatModules.length}
        </span>
        <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && inspectedHierarchy && (
        <div
          className="fixed inset-x-2 sm:inset-x-4 top-[62px] sm:top-[68px] mx-auto max-w-[1260px] max-h-[calc(100vh-5rem)] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 flex flex-col overflow-hidden"
          role="dialog"
          aria-label="Catalogue hiérarchique complet des modules SIGEA MEN"
        >
          {/* En-tête du Dropdown + Recherche */}
          <div className="px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Layers className="w-4 h-4 shrink-0" style={{ color: theme.colors.accentText }} />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  Catalogue Intégral : Modules → Sous-Modules → Sous-Sous-Modules
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  {allFlatModules.length} modules autorisés (Niveau {props.currentUser.niveau}) · Navigation directe
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher module, sous-module, outil..."
                  autoFocus
                  className="w-full pl-8 pr-7 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 cursor-pointer shrink-0"
                aria-label="Fermer le catalogue des modules"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {actionToast && (
            <div className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950/70 border-b border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{actionToast}</span>
            </div>
          )}

          {/* Corps Maître-Détail 3 Colonnes (Responsive anti-débordement) */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto lg:overflow-hidden">
            {/* Col 1 : Sections & Modules (Niveau 1) */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-700 lg:overflow-y-auto p-3 space-y-3.5 bg-slate-50/50 dark:bg-slate-900/40 max-h-[38vh] lg:max-h-none overflow-y-auto">
              {filteredSections.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                  Aucun module trouvé pour « {searchQuery} ».
                </div>
              ) : (
                filteredSections.map((sec, secIdx) => (
                  <div key={sec.sectionTitle} className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 first:border-t-0 first:pt-0">
                    <div
                      className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide flex items-center justify-between gap-2"
                      style={{ color: theme.colors.accentText }}
                    >
                      <span className="leading-snug">
                        <span className="font-mono opacity-75 mr-1 tabular-nums">{String(secIdx + 1).padStart(2, '0')}.</span>
                        {sec.sectionTitle}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {sec.modules.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {sec.modules.map(m => {
                        const isInspected = inspectedHierarchy.moduleId === m.moduleId;
                        const isCurrent = props.activeModule === m.moduleId;
                        return (
                          <button
                            key={m.moduleId}
                            type="button"
                            onMouseEnter={() => setInspectedModuleId(m.moduleId)}
                            onClick={() => setInspectedModuleId(m.moduleId)}
                            onDoubleClick={() => {
                              props.onNavigateToModule(m.moduleId);
                              setIsOpen(false);
                            }}
                            style={
                              isInspected
                                ? {
                                    backgroundColor: theme.colors.accentLight,
                                    borderColor: theme.colors.borderColorHex,
                                    color: theme.colors.accentText
                                  }
                                : undefined
                            }
                            className={`w-full text-left px-2.5 py-2 rounded-lg border text-[12.5px] flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                              isInspected
                                ? 'font-bold'
                                : 'border-transparent text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                            }`}
                          >
                            <div className="flex items-start gap-2 min-w-0 flex-1">
                              <span className="shrink-0 mt-0.5">{m.item.icon}</span>
                              <div className="min-w-0 flex-1">
                                <div className="leading-snug">{m.item.label}</div>
                                {m.item.subLabel && (
                                  <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                    {m.item.subLabel}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 mt-0.5">
                              {isCurrent && (
                                <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded bg-emerald-600 text-white font-bold">
                                  Actif
                                </span>
                              )}
                              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                {m.subModules.length} vues
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Col 2 : Tous les Sous-Modules (Niv. 2) & Sous-Sous-Modules (Niv. 3) du module inspecté */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-700 lg:overflow-y-auto p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                    <FolderOpen className="w-3.5 h-3.5 shrink-0" style={{ color: theme.colors.accentText }} />
                    <span className="truncate">{inspectedHierarchy.item.label}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {inspectedHierarchy.subModules.length} sous-modules · {inspectedHierarchy.subModules.reduce((acc, s) => acc + s.subSubMenus.length, 0)} sous-sous-modules
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    props.onNavigateToModule(inspectedHierarchy.moduleId);
                    setIsOpen(false);
                  }}
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                  className="px-2.5 py-1 rounded-lg text-white text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer hover:brightness-105"
                >
                  Ouvrir Module
                </button>
              </div>

              <div className="space-y-2">
                {inspectedHierarchy.subModules.map(sm => {
                  const isActiveSub = props.activeModule === inspectedHierarchy.moduleId && props.activeSubModule === sm.id;
                  return (
                    <div
                      key={sm.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 overflow-hidden"
                    >
                      {/* Sous-Module (Niveau 2) */}
                      <button
                        type="button"
                        onClick={() => {
                          props.onNavigateToModule(inspectedHierarchy.moduleId, sm.id);
                          setIsOpen(false);
                        }}
                        style={
                          isActiveSub
                            ? { backgroundColor: theme.colors.accentLight, color: theme.colors.accentText }
                            : undefined
                        }
                        className="w-full text-left px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer border-b border-slate-200/70 dark:border-slate-700/70"
                      >
                        <span className="truncate">{sm.label}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {sm.badge && (
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                              {sm.badge}
                            </span>
                          )}
                          <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono">
                            {sm.subSubMenus.length} vues
                          </span>
                        </div>
                      </button>

                      {/* Sous-Sous-Modules (Niveau 3) */}
                      <div className="p-1.5 space-y-1 bg-white dark:bg-slate-900/60">
                        {sm.subSubMenus.map(ssm => (
                          <button
                            key={ssm.id}
                            type="button"
                            onClick={() => {
                              props.onNavigateToModule(inspectedHierarchy.moduleId, ssm.targetSubModuleId);
                              setIsOpen(false);
                            }}
                            className="w-full text-left px-2 py-1 rounded-md text-[10.5px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                            title={ssm.description || ssm.label}
                          >
                            <span className="flex items-center gap-1.5 min-w-0 flex-1">
                              <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{ssm.label}</span>
                            </span>
                            <span
                              className={`text-[8.5px] font-mono font-bold px-1.5 py-0.2 rounded border shrink-0 ${getSubSubBadgeClasses(ssm.actionType)}`}
                            >
                              {ssm.badge || ssm.actionType}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Col 3 : Commandes, Options Avancées & Toolboxes du Module Inspecté */}
            <div className="lg:col-span-3 lg:overflow-y-auto p-3 space-y-3 bg-slate-50/40 dark:bg-slate-900/30">
              {/* Toolboxes & Outils Associés */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-amber-600" />
                    Toolboxes Associés ({inspectedHierarchy.toolboxSpec.quickTools.length})
                  </span>
                </div>
                <div className="space-y-1">
                  {inspectedHierarchy.toolboxSpec.quickTools.map(tool => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        props.onNavigateToModule(inspectedHierarchy.moduleId);
                        if (tool.id === 'anticiper_taches_module' || tool.id === 'echanges_inter_directions_se') {
                          props.onOpenToolbox?.('OPERATIONS_SE');
                        } else if (tool.id === 'indicateurs_stat_multiniveaux') {
                          props.onOpenToolbox?.('INDICATEURS_MULTI');
                        } else if (tool.actionType === 'TERMINOLOGY') {
                          props.onOpenToolbox?.('GLOSSARY');
                        } else {
                          props.onOpenToolbox?.('MODULE_TOOLS');
                        }
                        setIsOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-400 dark:hover:border-amber-600 transition-colors cursor-pointer"
                      title={tool.description}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10.5px] font-bold text-slate-800 dark:text-slate-100 truncate">
                          {tool.label}
                        </span>
                        {tool.badge && (
                          <span className="text-[8.5px] font-mono px-1 rounded bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[9.5px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {tool.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Commandes Directes */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Commandes & Exports ({inspectedHierarchy.commands.length})
                </div>
                <div className="space-y-1">
                  {inspectedHierarchy.commands.slice(0, 6).map(cmd => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => {
                        executeModuleCommand(cmd.actionKey, {
                          ...props,
                          activeModule: inspectedHierarchy.moduleId,
                          onNotify: showFeedback
                        });
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10.5px] font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-1.5 cursor-pointer"
                    >
                      <span className="truncate">{cmd.label}</span>
                      {cmd.badge && (
                        <span className="text-[8.5px] font-mono px-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0">
                          {cmd.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Options Avancées & Transversales */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Options Avancées (Hors-Dashboard)
                </div>
                <div className="space-y-1">
                  {inspectedHierarchy.advancedOptions.slice(0, 6).map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        executeAdvancedOption(opt.actionKey, props, toggleHighContrast);
                        setIsOpen(false);
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 text-[10.5px] font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-1.5 cursor-pointer"
                    >
                      <span className="truncate">{opt.label}</span>
                      {opt.badge && (
                        <span className="text-[8.5px] font-mono px-1 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 shrink-0">
                          {opt.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. MEGA-DROPDOWN MENUS, COMMANDES, OPTIONS AVANCÉES & TOOLBOXES DU MODULE ACTIF
// ============================================================================
export const MenusCommandsToolboxDropdown: React.FC<
  UnifiedDropdownActionHandlers & { pendingTasksCount?: number }
> = (props) => {
  const { theme, toggleHighContrast } = useSahelianTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [isOpen]);

  const activeHierarchy = useMemo(() => {
    const sections = getNavSections(TRANSLATIONS[props.currentLanguage] || TRANSLATIONS['fr'], props.pendingTasksCount || 3);
    const flat = sections.flatMap(s => s.items);
    const found = flat.find(it => it.id === props.activeModule) || flat[0];
    return buildModuleHierarchy(found);
  }, [props.activeModule, props.currentLanguage, props.pendingTasksCount]);

  const q = filterText.trim().toLowerCase();

  const filteredSubModules = useMemo(() => {
    if (!q) return activeHierarchy.subModules;
    return activeHierarchy.subModules.filter(
      sm => sm.label.toLowerCase().includes(q) || sm.subSubMenus.some(ss => ss.label.toLowerCase().includes(q))
    );
  }, [activeHierarchy, q]);

  const filteredCommands = useMemo(() => {
    if (!q) return activeHierarchy.commands;
    return activeHierarchy.commands.filter(c => c.label.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }, [activeHierarchy, q]);

  const filteredOptions = useMemo(() => {
    if (!q) return activeHierarchy.advancedOptions;
    return activeHierarchy.advancedOptions.filter(o => o.label.toLowerCase().includes(q) || o.description.toLowerCase().includes(q));
  }, [activeHierarchy, q]);

  const showFeedback = (msg: string) => {
    setToastMsg(msg);
    props.onNotify?.(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        style={
          isOpen
            ? { backgroundColor: theme.colors.accentPrimary, borderColor: theme.colors.accentPrimary, color: '#ffffff' }
            : undefined
        }
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
          isOpen
            ? 'shadow-xs'
            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700'
        }`}
        title="Ouvrir tous les sous-menus, commandes, options avancées et toolboxes du module actif"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" style={{ color: isOpen ? '#ffffff' : theme.colors.accentText }} />
        <span>Menus, Outils & Options</span>
        <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          className="fixed inset-x-2 sm:inset-x-4 top-[62px] sm:top-[68px] mx-auto max-w-[1160px] max-h-[calc(100vh-5rem)] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 flex flex-col overflow-hidden"
          role="dialog"
          aria-label="Menus, Commandes, Options Avancées et Toolboxes"
        >
          {/* Header */}
          <div className="px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2 truncate">
                <Wrench className="w-4 h-4 shrink-0" style={{ color: theme.colors.accentText }} />
                <span className="truncate">
                  Menu Complet · {activeHierarchy.item.label}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Tous les sous-menus, sous-sous-menus, commandes d’exécution, fonctions avancées transversales & toolboxes associés
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filtrer commande, menu, outil..."
                  className="w-full pl-8 pr-7 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {filterText && (
                  <button
                    type="button"
                    onClick={() => setFilterText('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 cursor-pointer shrink-0"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {toastMsg && (
            <div className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950/70 border-b border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Grille 3 colonnes sans débordement */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Colonne 1 : Tous les Sous-Menus & Sous-Sous-Modules */}
            <div className="space-y-2 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-700">
                <span>Sous-Menus &amp; Sous-Sous-Modules</span>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {filteredSubModules.length}
                </span>
              </div>
              <div className="space-y-2">
                {filteredSubModules.map(sm => {
                  const isActiveSub = props.activeSubModule === sm.id;
                  return (
                    <div
                      key={sm.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          props.onNavigateToModule(props.activeModule, sm.id);
                          setIsOpen(false);
                        }}
                        style={
                          isActiveSub
                            ? { backgroundColor: theme.colors.accentLight, color: theme.colors.accentText }
                            : undefined
                        }
                        className="w-full text-left px-2.5 py-1.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-slate-700/70 cursor-pointer"
                      >
                        <span className="truncate">{sm.label}</span>
                        {sm.badge && (
                          <span className="text-[9px] font-mono px-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
                            {sm.badge}
                          </span>
                        )}
                      </button>
                      <div className="p-1.5 space-y-1 bg-white dark:bg-slate-900/50">
                        {sm.subSubMenus.map(ssm => (
                          <button
                            key={ssm.id}
                            type="button"
                            onClick={() => {
                              props.onNavigateToModule(props.activeModule, ssm.targetSubModuleId);
                              setIsOpen(false);
                            }}
                            className="w-full text-left px-2 py-1 rounded text-[10.5px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-1.5 cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5 min-w-0 flex-1">
                              <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{ssm.label}</span>
                            </span>
                            <span className={`text-[8.5px] font-mono px-1 rounded border shrink-0 ${getSubSubBadgeClasses(ssm.actionType)}`}>
                              {ssm.badge || ssm.actionType}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Colonne 2 : Toutes les Commandes Directes & Exports */}
            <div className="space-y-2 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-700">
                <span>Commandes &amp; Exports Directs</span>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {filteredCommands.length + activeHierarchy.specCommands.length}
                </span>
              </div>

              <div className="space-y-1.5">
                {filteredCommands.map(cmd => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => executeModuleCommand(cmd.actionKey, { ...props, onNotify: showFeedback })}
                    className="w-full text-left p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                        {cmd.label}
                      </span>
                      {cmd.badge && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
                          {cmd.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {cmd.description}
                    </p>
                  </button>
                ))}
              </div>

              {/* Commandes Métier Certifiées CMD-Mxx issues du Référentiel 18 Axes */}
              {activeHierarchy.specCommands.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Commandes Spécifiques du Module (CMD)
                  </div>
                  {activeHierarchy.specCommands.map(sc => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        props.onOpenToolbox?.('SPECIFICATIONS');
                        setIsOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold text-slate-800 dark:text-slate-100 truncate">
                          {sc.libelle}
                        </span>
                        <span className="text-[9px] font-mono text-indigo-700 dark:text-indigo-300 shrink-0">
                          {sc.id}
                        </span>
                      </div>
                      <p className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        Droit : {sc.droitRequis} · {sc.effets}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Colonne 3 : Options Avancées Transversales & Toolboxes Associés */}
            <div className="space-y-3 min-w-0 md:col-span-2 lg:col-span-1">
              <div className="space-y-1.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 pb-1.5 border-b border-slate-200 dark:border-slate-700">
                  Options Avancées (Accessibles Partout)
                </div>
                <div className="space-y-1.5">
                  {filteredOptions.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        executeAdvancedOption(opt.actionKey, props, toggleHighContrast);
                        setIsOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                          {opt.label}
                        </span>
                        {opt.badge && (
                          <span className="text-[8.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 shrink-0">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {opt.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toolboxes & Outils Associés */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Boîtes à Outils &amp; Outils Associés
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      props.onOpenToolbox?.('MODULE_TOOLS');
                      setIsOpen(false);
                    }}
                    className="p-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-[10.5px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  >
                    <Wrench className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Outils Métier ({activeHierarchy.toolboxSpec.quickTools.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      props.onOpenToolbox?.('GLOSSARY');
                      setIsOpen(false);
                    }}
                    className="p-2 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-[10.5px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  >
                    <Globe2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Lexique 5 Langues</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      props.onOpenToolbox?.('STANDARDS');
                      setIsOpen(false);
                    }}
                    className="p-2 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 text-[10.5px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  >
                    <Calculator className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Calculateur CCT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      props.onOpenToolbox?.('DOCUMENT_GENERATOR');
                      setIsOpen(false);
                    }}
                    className="p-2 rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 text-[10.5px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Actes &amp; Sceaux QR</span>
                  </button>
                </div>

                <div className="space-y-1 pt-1">
                  {activeHierarchy.toolboxSpec.quickTools.map(tool => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        props.onOpenToolbox?.('MODULE_TOOLS');
                        setIsOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-[10.5px] font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">{tool.label}</span>
                      {tool.badge && (
                        <span className="text-[8.5px] font-mono px-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0">
                          {tool.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
