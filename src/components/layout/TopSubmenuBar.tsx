import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  Layers,
  SlidersHorizontal,
  Clock,
  BarChart3,
  ChevronDown,
  Activity,
  Wrench,
  CornerDownRight,
  X,
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  ClipboardList
} from 'lucide-react';
import { ActiveModuleId, getNavSections, NavItem, SubMenuItem } from './Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';
import { TRANSLATIONS } from '../../data/translations';
import { buildModuleHierarchy } from '../../data/moduleHierarchyRegistry';
import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';
import { SIGEAUser } from '../../types/sigea';
import { executeModuleCommand } from './HeaderMegaDropdowns';

interface TopSubmenuBarProps {
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  currentUser?: SIGEAUser;
  onSelectSubModule: (subModuleId: string) => void;
  onOpenToolbox?: (tab?: ContextualToolboxTab) => void;
}

export const TopSubmenuBar: React.FC<TopSubmenuBarProps> = ({
  activeModule,
  activeSubModule,
  currentUser,
  onSelectSubModule,
  onOpenToolbox
}) => {
  const { theme, isDarkMode } = useSahelianTheme();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const sections = useMemo(() => getNavSections(TRANSLATIONS['fr'], 3), []);
  const activeItem: NavItem = useMemo(() => {
    for (const s of sections) {
      const found = s.items.find(it => it.id === activeModule);
      if (found) return found;
    }
    return {
      id: activeModule,
      label: activeModule.replace(/_/g, ' '),
      icon: <Layers className="w-4 h-4" />,
      subMenus: [
        { id: 'overview', label: 'Vue Générale & Registres' },
        { id: 'operations', label: 'Opérations & Saisie' },
        { id: 'reports', label: 'Rapports & Certifications' }
      ]
    };
  }, [activeModule, sections]);

  const hierarchy = useMemo(() => buildModuleHierarchy(activeItem), [activeItem]);
  const subMenus: SubMenuItem[] = hierarchy.subModules;

  useEffect(() => {
    setIsCatalogOpen(false);
  }, [activeModule]);

  useEffect(() => {
    if (!isCatalogOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCatalogOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCatalogOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [isCatalogOpen]);

  const triggerToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3500);
  };

  const fallbackUser: SIGEAUser = currentUser || {
    id: 'USR-ACTIVE',
    login: 'agent.men',
    nom: 'MEN',
    prenom: 'Agent',
    matricule: 'MEN-0001',
    role: 'ROLE_MINISTRE',
    roleLibelle: 'Autorité MEN',
    niveau: 0,
    structureId: 'MEN-CENTRAL',
    structureNom: 'Ministère de l’Éducation Nationale',
    region: 'National',
    est2FAActive: true,
    tokenExpireAt: Date.now() + 3600000
  };

  return (
    <div ref={dropdownRef} className="relative mb-1 w-full max-w-full min-w-0">
      <nav 
        aria-label="Barre de sous-menus et vues du module actif"
        className="rounded-xl border transition-colors duration-200 overflow-hidden w-full max-w-full shadow-2xs"
        style={{
          backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
          borderColor: isDarkMode ? '#334155' : theme.colors.borderColorHex
        }}
      >
        <div className="px-2.5 py-1 flex flex-col gap-1 w-full max-w-full min-w-0">
          {/* Ligne supérieure : Titre & description du module + actions transversales */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1 border-b border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div 
                className="w-6 h-6 rounded-lg text-white flex items-center justify-center shrink-0"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-sm font-black text-slate-900 dark:text-white truncate">
                  {activeItem.label}
                </span>
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate hidden md:inline">
                  {hierarchy.toolboxSpec.category}
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  · {subMenus.length} vues
                </span>
              </div>
            </div>

            {/* Actions transversales + Bouton Dropdown « Tout Voir » */}
            <div className="shrink-0 flex flex-wrap items-center gap-1.5">
              {onOpenToolbox && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenToolbox('PERFORMANCE_GLOBALE')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Ouvrir l'Indice de Performance Globale (Finance, RH, Pédagogie)"
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Perf.</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenToolbox('ALERTE_PREDICTIVE')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Ouvrir le Système d'Alerte Prédictive (Abandon & Infrastructures)"
                  >
                    <Activity className="w-3.5 h-3.5 shrink-0" />
                    <span>IA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenToolbox('OPERATIONS_SE')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Anticiper les tâches, gérer les échanges inter-directions/interministériels et le S&E"
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>S&amp;E</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenToolbox('INDICATEURS_MULTI')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Indicateurs statistiques étendus sur les 5 niveaux de l'État"
                  >
                    <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                    <span>5 Niv.</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent('sigea:open-universal-capture', { detail: { openForm: true } })
                      )
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Saisir une activité, ses acteurs, bénéficiaires et indicateurs pour ce service"
                  >
                    <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                    <span>Saisie</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setIsCatalogOpen(prev => !prev)}
                aria-expanded={isCatalogOpen}
                style={
                  isCatalogOpen
                    ? { backgroundColor: theme.colors.accentPrimary, borderColor: theme.colors.accentPrimary, color: '#ffffff' }
                    : { backgroundColor: theme.colors.accentLight, borderColor: theme.colors.borderColorHex, color: theme.colors.accentText }
                }
                className="flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Déplier tous les sous-menus, sous-sous-modules, commandes et outils du module sans débordement"
              >
                <span>Tout Voir ({subMenus.length})</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isCatalogOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Liste ordonnée & lisible des sous-modules (masquée pour CAMOS_PRIMATURE qui affiche sa barre enrichie directement sous l'en-tête Primature) */}
          {activeModule !== 'CAMOS_PRIMATURE' && (
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {subMenus.map((sub, idx) => {
                const isSubActive = activeSubModule 
                  ? activeSubModule === sub.id
                  : idx === 0;

                return (
                  <button
                    key={sub.id}
                    type="button"
                    data-sub-active={isSubActive ? 'true' : 'false'}
                    onClick={() => onSelectSubModule(sub.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer border select-none whitespace-nowrap ${
                      isSubActive
                        ? 'shadow-xs font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100'
                    }`}
                    style={{
                      backgroundColor: isSubActive ? theme.colors.accentPrimary : (isDarkMode ? '#334155' : '#f8fafc'),
                      borderColor: isSubActive ? theme.colors.accentPrimary : (isDarkMode ? '#475569' : theme.colors.borderColorHex),
                      color: isSubActive ? '#ffffff' : (isDarkMode ? '#f8fafc' : theme.colors.textPrimaryHex)
                    }}
                    title={`Accéder au sous-menu : ${sub.label}`}
                  >
                    <span className={`font-mono text-[10.5px] tabular-nums ${isSubActive ? 'text-white/80' : 'opacity-60'}`}>
                      {idx + 1}.
                    </span>
                    <span className="whitespace-nowrap">{sub.label}</span>
                    {sub.badge && (
                      <span 
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold tabular-nums leading-none"
                        style={{
                          backgroundColor: isSubActive ? 'rgba(255,255,255,0.22)' : theme.colors.accentLight,
                          color: isSubActive ? '#ffffff' : theme.colors.accentText
                        }}
                      >
                        {sub.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Dropdown Déplié Clamped dans le Viewport (affiche TOUS sous-menus, sous-sous-modules, commandes & toolboxes) */}
      {isCatalogOpen && (
        <div
          className="fixed inset-x-2 sm:inset-x-4 top-20 sm:top-24 mx-auto max-w-[1160px] max-h-[calc(100vh-7rem)] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 flex flex-col overflow-hidden"
          role="dialog"
          aria-label="Vue déroulante complète des sous-menus, sous-sous-modules et outils"
        >
          <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                Arborescence Complète · {activeItem.label}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {hierarchy.subModules.length} sous-menus · {hierarchy.subModules.reduce((a, b) => a + b.subSubMenus.length, 0)} sous-sous-modules · {hierarchy.toolboxSpec.quickTools.length} outils associés
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCatalogOpen(false)}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {actionToast && (
            <div className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950/70 border-b border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{actionToast}</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Tous les Sous-Menus + Sous-Sous-Modules */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {hierarchy.subModules.map(sm => {
                const isSubActive = activeSubModule === sm.id;
                return (
                  <div
                    key={sm.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSubModule(sm.id);
                        setIsCatalogOpen(false);
                      }}
                      style={
                        isSubActive
                          ? { backgroundColor: theme.colors.accentLight, color: theme.colors.accentText }
                          : undefined
                      }
                      className="w-full text-left px-2.5 py-1.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 border-b border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">{sm.label}</span>
                      {sm.badge && (
                        <span className="text-[9px] font-mono px-1 rounded bg-slate-200 dark:bg-slate-700 shrink-0">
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
                            onSelectSubModule(ssm.targetSubModuleId);
                            setIsCatalogOpen(false);
                          }}
                          className="w-full text-left px-2 py-1 rounded text-[10.5px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-1.5 cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 min-w-0 flex-1">
                            <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{ssm.label}</span>
                          </span>
                          <span className="text-[8.5px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                            {ssm.badge || ssm.actionType}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Commandes Directes, Options Avancées & Toolboxes du Module */}
            <div className="space-y-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-700 pt-3 lg:pt-0 lg:pl-3">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Analyses Transversales (Accessibles Partout)
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {onOpenToolbox && (
                    <>
                      <button
                        type="button"
                        onClick={() => { onOpenToolbox('PERFORMANCE_GLOBALE'); setIsCatalogOpen(false); }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span>Performance Globale (Finance·RH·Pédagogie)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { onOpenToolbox('ALERTE_PREDICTIVE'); setIsCatalogOpen(false); }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/50 text-[11px] font-bold text-rose-900 dark:text-rose-200 flex items-center gap-2 cursor-pointer"
                      >
                        <Activity className="w-3.5 h-3.5 shrink-0" />
                        <span>Système d&apos;Alerte Prédictive</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { onOpenToolbox('OPERATIONS_SE'); setIsCatalogOpen(false); }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/50 text-[11px] font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-2 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>Anticipation J+7/J+30, Inter-Dir &amp; S&amp;E</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { onOpenToolbox('INDICATEURS_MULTI'); setIsCatalogOpen(false); }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/50 text-[11px] font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2 cursor-pointer"
                      >
                        <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                        <span>Indicateurs Statistiques (5 Niveaux État)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Commandes &amp; Exports Directs
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      executeModuleCommand('EXPORT_PDF_INSTANT', {
                        currentUser: fallbackUser,
                        activeModule,
                        activeSubModule,
                        currentLanguage: 'fr',
                        onNavigateToModule: () => {},
                        onOpenToolbox,
                        onNotify: triggerToast
                      })
                    }
                    className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Export PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      executeModuleCommand('EXPORT_EXCEL', {
                        currentUser: fallbackUser,
                        activeModule,
                        activeSubModule,
                        currentLanguage: 'fr',
                        onNavigateToModule: () => {},
                        onOpenToolbox,
                        onNotify: triggerToast
                      })
                    }
                    className="px-2 py-1.5 rounded-lg bg-[#107C41] hover:bg-[#0D6535] text-white text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenToolbox?.('SPECIFICATIONS');
                      setIsCatalogOpen(false);
                    }}
                    className="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">Spéc. 18 Axes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                    <span className="truncate">Imprimer A4</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Outils Métier Associés ({hierarchy.toolboxSpec.quickTools.length})
                </div>
                <div className="space-y-1">
                  {hierarchy.toolboxSpec.quickTools.map(tool => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        onOpenToolbox?.('MODULE_TOOLS');
                        setIsCatalogOpen(false);
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 text-[10.5px] font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Wrench className="w-3 h-3 text-amber-600 shrink-0" />
                        <span className="truncate">{tool.label}</span>
                      </span>
                      {tool.badge && (
                        <span className="text-[8.5px] font-mono px-1 rounded bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 shrink-0">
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
