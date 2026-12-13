import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  ArrowRight,
  X,
  Command
} from 'lucide-react';
import { ActiveModuleId, getNavSections, checkModuleAccess } from './Sidebar';
import { TRANSLATIONS } from '../../data/translations';
import { SIGEAUser } from '../../types/sigea';
import { CamosRoleProfile, getPoleForModule } from '../../data/camosProfiles';

interface GlobalCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  currentUser?: SIGEAUser;
  activeProfile?: CamosRoleProfile | null;
  supervisorAllModules?: boolean;
}

interface CommandItem {
  id: string;
  moduleId: ActiveModuleId;
  subModuleId?: string;
  title: string;
  poleLabel: string;
  description: string;
  keywords: string[];
  shortcut?: string;
}

const PRIORITY_SHORTCUT_COMMANDS: CommandItem[] = [
  {
    id: 'cmd-camos-primature-3d',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_cockpit_3d',
    title: 'CAMOS Primature — Cockpit 3D Spatial & PSEF / FCSE',
    poleLabel: 'Pôle 1 · Primature & IA',
    description: 'Tableau de bord 3D Primature : 6 ministères, 8 bailleurs PTF FCSE, 8 DREN/URSE, ANFICT, villages & approbations SIGMAP',
    keywords: ['camos', 'primature', 'fcse', 'psef', 'ptsef', '3d', 'ptf', 'anfict', 'cgdes', 'sigmap', 'arcop', 'mesri', 'mjcas', 'mfpte']
  },
  {
    id: 'cmd-camos-approbations',
    moduleId: 'CAMOS_PRIMATURE',
    subModuleId: 'camos_marches_approbations',
    title: 'CAMOS eGov — Chaînes d\'Approbation SIGMAP, ANFICT & Trésor',
    poleLabel: 'Pôle 1 · Primature & IA',
    description: 'Visas pas-à-pas URSE, CAMOS Primature, ANO PTF/DGCMP et déblocage comptes BCEAO',
    keywords: ['camos', 'approbation', 'visa', 'sigmap', 'arcop', 'ano', 'bceao', 'marché', 'anfict']
  },
  {
    id: 'cmd-dashboard',
    moduleId: 'DASHBOARD',
    subModuleId: 'dash_kpi',
    title: 'Tableau de Bord Exécutif',
    poleLabel: 'Pôle 1 · Primature & IA',
    description: 'KPIs nationaux, cartes d\'écoles, parité, résilience et projections D3.js',
    keywords: ['dashboard', 'kpi', 'accueil', 'statistiques', 'direction', 'vue', 'd3'],
    shortcut: 'Ctrl+B'
  },
  {
    id: 'cmd-messagerie',
    moduleId: 'MESSAGERIE',
    title: 'Messagerie Officielle & Télégrammes',
    poleLabel: 'Pôle 8 · Gouv. & Admin',
    description: 'Communications sécurisées inter-directions, notes de service et télégrammes d\'urgence',
    keywords: ['message', 'mail', 'télégramme', 'contact', 'communication'],
    shortcut: 'Ctrl+M'
  }
];

export const GlobalCommandPalette: React.FC<GlobalCommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigateToModule,
  currentUser,
  activeProfile,
  supervisorAllModules = true
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Indexation dynamique de l'intégralité des 88 modules + 8 Pôles + sous-menus (uniquement quand ouvert)
  const allCommands = useMemo<CommandItem[]>(() => {
    if (!isOpen) return [];
    const sections = getNavSections(TRANSLATIONS['fr'], 3);
    const dynamicItems: CommandItem[] = [];

    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        if (currentUser && !checkModuleAccess(item, currentUser, activeProfile, supervisorAllModules)) {
          return;
        }
        const pole = getPoleForModule(item.id);
        const subMenuKeywords = item.subMenus.flatMap((sm) => [sm.label, sm.id]);
        dynamicItems.push({
          id: `mod-${item.id}`,
          moduleId: item.id,
          subModuleId: item.subMenus[0]?.id,
          title: item.label,
          poleLabel: `Pôle ${pole.order} · ${pole.shortLabel}`,
          description: item.subLabel || item.subMenus.map((s) => s.label).slice(0, 3).join(' · '),
          keywords: [
            item.id.toLowerCase(),
            item.label.toLowerCase(),
            (item.subLabel || '').toLowerCase(),
            pole.label.toLowerCase(),
            pole.shortLabel.toLowerCase(),
            ...subMenuKeywords.map((k) => k.toLowerCase())
          ]
        });
      });
    });

    const allowedPriority = PRIORITY_SHORTCUT_COMMANDS.filter((p) => {
      if (!currentUser || supervisorAllModules || !activeProfile || activeProfile.isFullAccess) return true;
      return activeProfile.allowedModules.includes(p.moduleId);
    });

    // Fusion sans doublon de moduleId si même sous-module par défaut
    const seen = new Set(allowedPriority.map((c) => `${c.moduleId}::${c.subModuleId || ''}`));
    const merged = [...allowedPriority];
    dynamicItems.forEach((d) => {
      const key = `${d.moduleId}::${d.subModuleId || ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(d);
      }
    });
    return merged;
  }, [isOpen, currentUser, activeProfile, supervisorAllModules]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return allCommands.slice(0, 24);
    return allCommands.filter(
      (cmd) =>
        cmd.title.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.poleLabel.toLowerCase().includes(q) ||
        cmd.moduleId.toLowerCase().includes(q) ||
        cmd.keywords.some((k) => k.includes(q))
    );
  }, [allCommands, query]);

  const handleSelect = (cmd: CommandItem) => {
    onNavigateToModule(cmd.moduleId, cmd.subModuleId);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 p-4 bg-slate-900/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Recherche rapide SIGEA (88 modules)"
    >
      <div
        className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-[#E2E8F0] dark:border-slate-700 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Champ de recherche principal */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800">
          <Search className="w-5 h-5 text-[#15803D] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher un module, pôle, FCSE, Cantines, DREN, PTF, Paie..."
            className="w-full bg-transparent text-sm font-semibold text-[#064E3B] dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 bg-white dark:bg-slate-700 border border-[#E2E8F0] dark:border-slate-600 rounded text-[10px] font-mono text-slate-500 dark:text-slate-200 font-bold">
            Échap
          </kbd>
        </div>

        {/* Liste des résultats */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-xs">
              Aucun module ou indicateur trouvé pour « {query} »
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={() => handleSelect(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`px-3 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#064E3B] text-white shadow-xs'
                      : 'hover:bg-[#F0FDF4] dark:hover:bg-slate-800 text-[#064E3B] dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`p-1.5 rounded-lg shrink-0 ${
                        isSelected ? 'bg-[#15803D] text-white' : 'bg-slate-100 dark:bg-slate-800 text-[#064E3B] dark:text-slate-300'
                      }`}
                    >
                      <Command className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-[#064E3B] dark:text-white'}`}>
                          {cmd.title}
                        </span>
                        <span
                          className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded-md font-bold ${
                            isSelected
                              ? 'bg-white/20 text-emerald-200'
                              : 'bg-[#ECFDF5] dark:bg-slate-700 text-[#15803D] dark:text-emerald-300'
                          }`}
                        >
                          {cmd.poleLabel}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          isSelected ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {cmd.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {cmd.shortcut && (
                      <kbd
                        className={`hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700'
                        }`}
                      >
                        {cmd.shortcut}
                      </kbd>
                    )}
                    <ArrowRight className={`w-4 h-4 ${isSelected ? 'text-emerald-300' : 'text-slate-400'}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pied */}
        <div className="px-4 py-2 bg-[#F8FAFC] dark:bg-slate-800 border-t border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300 font-medium tabular-nums">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="font-mono bg-white dark:bg-slate-700 border border-[#E2E8F0] dark:border-slate-600 px-1 rounded text-[10px] mr-1">
                ↑↓
              </kbd>
              Naviguer
            </span>
            <span>
              <kbd className="font-mono bg-white dark:bg-slate-700 border border-[#E2E8F0] dark:border-slate-600 px-1 rounded text-[10px] mr-1">
                Entrée
              </kbd>
              Ouvrir
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-[#064E3B] dark:text-emerald-300">
            {allCommands.length} modules indexés · CAMOS Primature
          </span>
        </div>
      </div>
    </div>
  );
};
