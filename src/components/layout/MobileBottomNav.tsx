import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  LayoutDashboard,
  Building2,
  Users,
  Layers,
  Search,
  X,
  ChevronRight,
  ChevronDown,
  ShieldAlert,
  ArrowRight,
  Wrench,
  Globe2,
  CornerDownRight
} from 'lucide-react';
import { SIGEAUser, SupportedLanguage } from '../../types/sigea';
import { TRANSLATIONS } from '../../data/translations';
import { getNavSections, checkModuleAccess, NavItem, ActiveModuleId } from './Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';
import { buildModuleHierarchy } from '../../data/moduleHierarchyRegistry';
import type { CamosRoleProfile } from '../../data/camosProfiles';

import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';

interface MobileBottomNavProps {
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  onSelectModule: (module: ActiveModuleId, subModuleId?: string) => void;
  currentUser: SIGEAUser;
  currentLanguage: SupportedLanguage;
  pendingWorkflowsCount: number;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onOpenToolbox?: (tab?: ContextualToolboxTab) => void;
  activeProfile?: CamosRoleProfile | null;
  supervisorAllModules?: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeModule,
  activeSubModule,
  onSelectModule,
  currentUser,
  currentLanguage,
  pendingWorkflowsCount,
  isOpen,
  onOpen,
  onClose,
  onOpenToolbox,
  activeProfile,
  supervisorAllModules = false
}) => {
  const { theme } = useSahelianTheme();
  const t = TRANSLATIONS[currentLanguage];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus automatique de la recherche à l'ouverture du tiroir
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 250);
      return () => clearTimeout(timer);
    } else {
      setSearchQuery('');
      setExpandedModuleId(null);
    }
  }, [isOpen]);

  // Récupération des sections et items depuis la source de vérité
  const navSections = useMemo(() => {
    return getNavSections(t, pendingWorkflowsCount);
  }, [t, pendingWorkflowsCount]);

  // Tous les modules autorisés pour l'utilisateur et le profil connecté
  const allAuthorizedItems = useMemo(() => {
    const items: { item: NavItem; category: string }[] = [];
    navSections.forEach(section => {
      section.items.forEach(item => {
        if (checkModuleAccess(item, currentUser, activeProfile, supervisorAllModules)) {
          items.push({ item, category: section.sectionTitle });
        }
      });
    });
    return items;
  }, [navSections, currentUser, activeProfile, supervisorAllModules]);

  // Liste des catégories pour le filtre rapide
  const categories = useMemo(() => {
    const list = Array.from(new Set(navSections.map(s => s.sectionTitle)));
    return ['ALL', ...list];
  }, [navSections]);

  // Filtrage selon la recherche et la catégorie
  const filteredItems = useMemo(() => {
    return allAuthorizedItems.filter(({ item, category }) => {
      const matchesCategory = selectedCategory === 'ALL' || category === selectedCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const inLabel = item.label.toLowerCase().includes(q);
      const inSubLabel = item.subLabel ? item.subLabel.toLowerCase().includes(q) : false;
      const inSubMenus = item.subMenus?.some(sm => sm.label.toLowerCase().includes(q));
      return inLabel || inSubLabel || inSubMenus;
    });
  }, [allAuthorizedItems, selectedCategory, searchQuery]);

  // 4 destinations prioritaires au pouce pour l'accès immédiat
  const primaryDestinations: { id: ActiveModuleId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'CAMOS_PRIMATURE',
      label: 'CAMOS',
      icon: <Globe2 className="w-5 h-5" />
    },
    {
      id: 'DASHBOARD',
      label: 'Pilotage',
      icon: <LayoutDashboard className="w-5 h-5" />
    },
    {
      id: 'ETABLISSEMENTS',
      label: 'Écoles',
      icon: <Building2 className="w-5 h-5" />
    },
    {
      id: 'WORKSPACE',
      label: 'Espace',
      icon: <Compass className="w-5 h-5" />
    }
  ];

  const handleSelectPrimary = (id: ActiveModuleId) => {
    onSelectModule(id);
    if (isOpen) onClose();
  };

  const handleSelectAndClose = (id: ActiveModuleId, subId?: string) => {
    onSelectModule(id, subId);
    onClose();
  };

  return (
    <>
      {/* 1. Barre de navigation basse fixe (Thumb Bar) - Visible uniquement sur mobile (< md) */}
      <nav 
        aria-label="Navigation mobile principale"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700 shadow-lg select-none pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          {primaryDestinations.map(dest => {
            const isActive = activeModule === dest.id && !isOpen;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => handleSelectPrimary(dest.id)}
                style={isActive ? { color: theme.colors.accentText } : undefined}
                className={`flex flex-col items-center justify-center h-full min-h-[48px] py-1 px-1 transition-all rounded-lg active:scale-95 ${
                  isActive
                    ? 'font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  {dest.icon}
                  {isActive && (
                    <motion.div
                      layoutId="activeMobileIndicator"
                      style={{ backgroundColor: theme.colors.accentPrimary }}
                      className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                    />
                  )}
                </div>
                <span className="text-[10px] mt-1 tracking-tight truncate max-w-full">
                  {dest.label}
                </span>
              </button>
            );
          })}

          {/* Bouton Tiroir Modules (Ouvre le Drawer complet) */}
          <button
            type="button"
            onClick={() => (isOpen ? onClose() : onOpen())}
            aria-expanded={isOpen}
            aria-label="Tous les modules SIGEA MEN"
            style={isOpen ? { color: theme.colors.accentText, backgroundColor: theme.colors.accentLight } : undefined}
            className={`flex flex-col items-center justify-center h-full min-h-[48px] py-1 px-1 transition-all rounded-lg active:scale-95 ${
              isOpen
                ? 'font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Layers className="w-5 h-5" />
              {pendingWorkflowsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-600 rounded-full border-2 border-white dark:border-slate-900" />
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight font-medium">
              Modules
            </span>
          </button>
        </div>
      </nav>

      {/* 2. Tiroir Ergonomique Bas (Bottom-Navigation Drawer / Mobile Sheet) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
            {/* Voile sombre d'arrière-plan */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            />

            {/* Panneau glissant depuis le bas (Sheet) */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-full max-h-[85vh] bg-white dark:bg-slate-800 rounded-t-3xl shadow-2xl flex flex-col overflow-hidden border-t border-slate-200 dark:border-slate-700 pb-[env(safe-area-inset-bottom)]"
            >
              {/* Poignée tactile de glissement */}
              <div className="pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
                <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>

              {/* En-tête du tiroir avec profil utilisateur & bouton fermer */}
              <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      RÉPUBLIQUE DU NIGER
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700">
                      Niv. {currentUser.niveau}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                    Tous les Modules ({allAuthorizedItems.length})
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer active:scale-95"
                  aria-label="Fermer le tiroir des modules"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Champ de recherche à portée de pouce */}
              <div className="px-4 pt-3 pb-2 space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Filtrer un module ou sous-service..."
                    className="w-full pl-9 pr-8 py-2.5 bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white rounded-xl border border-transparent focus:border-amber-500 focus:bg-white dark:focus:bg-slate-900 outline-hidden transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Bouton d'accès direct Boîte à Outils Métier & Pédagogique */}
                {onOpenToolbox && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenToolbox('MODULE_TOOLS');
                    }}
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                    className="w-full p-2.5 text-white rounded-xl shadow-xs font-bold text-xs flex items-center justify-between active:scale-98 transition-all cursor-pointer hover:brightness-105"
                  >
                    <div className="flex items-center gap-2">
                      <Wrench className="w-4 h-4" />
                      <span>Boîte à Outils Métier & Lexique National</span>
                    </div>
                    <span className="text-[10px] bg-black/20 px-2 py-0.5 rounded-md font-mono text-white/90">
                      CCT V5.0
                    </span>
                  </button>
                )}
              </div>

              {/* Sélecteur complet de catégories (multi-lignes sans défilement horizontal) */}
              <div className="px-4 py-1.5 flex flex-wrap gap-1.5 border-b border-slate-100 dark:border-slate-800/60 shrink-0">
                {categories.map(cat => {
                  const isSelected = selectedCategory === cat;
                  const label = cat === 'ALL' ? 'Tous' : cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      style={
                        isSelected
                          ? { backgroundColor: theme.colors.accentPrimary, color: '#ffffff' }
                          : undefined
                      }
                      className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                        isSelected
                          ? 'shadow-xs font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Liste défilante des modules filtrés */}
              <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800/40">
                {filteredItems.length === 0 ? (
                  <div className="py-12 text-center text-slate-400">
                    <p className="text-sm font-medium">Aucun module correspondant</p>
                    <p className="text-xs text-slate-500 mt-1">Essayez un autre mot-clé ou réinitialisez la recherche</p>
                  </div>
                ) : (
                  filteredItems.map(({ item, category }) => {
                    const isSelected = activeModule === item.id;
                    const hasSubMenus = item.subMenus && item.subMenus.length > 0;
                    const isExpanded = expandedModuleId === item.id;

                    return (
                      <div key={item.id} className="pt-1.5 first:pt-0">
                        {/* Ligne principale du module (cible tactile >= 52px) */}
                        <div
                          style={
                            isSelected
                              ? {
                                  backgroundColor: theme.colors.accentLight,
                                  borderColor: theme.colors.borderColorHex
                                }
                              : undefined
                          }
                          className={`flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer select-none active:scale-[0.99] border ${
                            isSelected
                              ? 'shadow-2xs'
                              : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                          onClick={() => {
                            if (hasSubMenus) {
                              setExpandedModuleId(isExpanded ? null : item.id);
                            } else {
                              handleSelectAndClose(item.id);
                            }
                          }}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {/* Icône du module */}
                            <div
                              style={
                                isSelected
                                  ? { backgroundColor: theme.colors.accentPrimary, color: '#ffffff' }
                                  : undefined
                              }
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'shadow-xs font-bold'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {item.icon}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span 
                                  style={{ color: isSelected ? theme.colors.accentText : undefined }}
                                  className={`text-sm font-bold leading-snug line-clamp-2 ${
                                    isSelected
                                      ? ''
                                      : 'text-slate-800 dark:text-slate-100'
                                  }`}
                                >
                                  {item.label}
                                </span>
                                {item.isSensitive && (
                                  <span title="Module régalien sensible" className="inline-flex items-center shrink-0">
                                    <ShieldAlert className="w-3.5 h-3.5 text-red-500 shrink-0" />
                                  </span>
                                )}
                              </div>
                              {item.subLabel ? (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                  {item.subLabel}
                                </p>
                              ) : (
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mt-0.5">
                                  {category}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Bouton d'action ou chevron sous-menu */}
                          <div className="flex items-center gap-1 shrink-0 ml-2">
                            {item.badge !== undefined && (
                              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
                                {item.badge}
                              </span>
                            )}
                            {hasSubMenus ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedModuleId(isExpanded ? null : item.id);
                                }}
                                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-5 h-5" style={{ color: theme.colors.accentText }} />
                                ) : (
                                  <ChevronRight className="w-5 h-5" />
                                )}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSelectAndClose(item.id)}
                                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                              >
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Sous-menus, Sous-Sous-Modules & Outils extensibles au sein du tiroir */}
                        {hasSubMenus && isExpanded && (() => {
                          const modHierarchy = buildModuleHierarchy(item);
                          return (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mx-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-1.5 mt-1"
                            >
                              {/* Vue d'ensemble du module */}
                              <button
                                type="button"
                                onClick={() => handleSelectAndClose(item.id)}
                                style={{ color: theme.colors.accentText }}
                                className="w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-bold hover:bg-white dark:hover:bg-slate-800 flex items-center justify-between"
                              >
                                <span className="truncate">Vue d&apos;ensemble · {item.label}</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                              </button>

                              {/* Liste des sous-menus & sous-sous-modules */}
                              {modHierarchy.subModules.map((sm, smIdx) => {
                                const isSubActive = activeModule === item.id && activeSubModule === sm.id;
                                return (
                                  <div key={sm.id} className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={() => handleSelectAndClose(item.id, sm.id)}
                                      style={
                                        isSubActive
                                          ? {
                                              backgroundColor: theme.colors.accentLight,
                                              color: theme.colors.accentText
                                            }
                                          : undefined
                                      }
                                      className={`w-full text-left py-2 px-2.5 text-xs font-bold transition-colors flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 ${
                                        isSubActive
                                          ? ''
                                          : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700'
                                      }`}
                                    >
                                      <span className="leading-snug line-clamp-2 flex items-baseline gap-1.5">
                                        <span className="text-[10px] font-mono tabular-nums opacity-60 shrink-0">{smIdx + 1}.</span>
                                        <span>{sm.label}</span>
                                      </span>
                                      {sm.badge && (
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono shrink-0">
                                          {sm.badge}
                                        </span>
                                      )}
                                    </button>
                                    <div className="p-1 space-y-0.5">
                                      {sm.subSubMenus.map(ssm => (
                                        <button
                                          key={ssm.id}
                                          type="button"
                                          onClick={() => handleSelectAndClose(item.id, ssm.targetSubModuleId)}
                                          className="w-full text-left py-1 px-2 rounded text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between gap-1.5"
                                        >
                                          <span className="flex items-center gap-1.5 min-w-0 flex-1">
                                            <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0" />
                                            <span className="truncate">{ssm.label}</span>
                                          </span>
                                          <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                                            {ssm.actionType}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Outils & Cockpits Associés */}
                              {onOpenToolbox && (
                                <div className="pt-1 flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectModule(item.id);
                                      onClose();
                                      onOpenToolbox('MODULE_TOOLS');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-[10.5px] font-bold text-amber-900 dark:text-amber-200"
                                  >
                                    Outils ({modHierarchy.toolboxSpec.quickTools.length})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onClose();
                                      onOpenToolbox('PERFORMANCE_GLOBALE');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[10.5px] font-bold text-emerald-900 dark:text-emerald-200"
                                  >
                                    Perf. Globale
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onClose();
                                      onOpenToolbox('ALERTE_PREDICTIVE');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-[10.5px] font-bold text-rose-900 dark:text-rose-200"
                                  >
                                    Alerte Prédictive
                                  </button>
                                </div>
                              )}
                            </motion.div>
                          );
                        })()}
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
