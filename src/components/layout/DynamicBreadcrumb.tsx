import React, { useState } from 'react';
import {
  ChevronRight,
  Home,
  ArrowLeft,
  History,
  Command,
  Compass,
  Sparkles,
  ChevronDown,
  Wrench,
  Globe2
} from 'lucide-react';
import { ActiveModuleId } from './Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';
import { getPoleForModule } from '../../data/camosProfiles';

import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';

export interface BreadcrumbHistoryItem {
  moduleId: ActiveModuleId;
  subModuleId?: string;
  title: string;
  timestamp: number;
}

interface DynamicBreadcrumbProps {
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  history: BreadcrumbHistoryItem[];
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenCommandPalette: () => void;
  onOpenToolbox?: (tab?: ContextualToolboxTab) => void;
}

// Libellés conviviaux pour les modules SIGEA
const MODULE_FRIENDLY_NAMES: Record<string, string> = {
  WORKSPACE: 'Mon Espace de Travail',
  DASHBOARD: 'Tableau de Bord Exécutif',
  TABLEAU_DE_BORD_NATIONAL: 'Tableau de Bord National',
  NOTIFICATION_CENTRALE: 'Centre de Notifications',
  AGENDA_EVENEMENTIEL: 'Agenda Ministériel',
  MESSAGERIE: 'Messagerie & Échanges',
  WORKFLOWS: 'Circuits de Validation',
  STAFF_ETABLISSEMENT: 'Gestion des Personnels & RH',
  RH: 'Portail Ressources Humaines',
  ETABLISSEMENTS: 'Annuaire des Établissements',
  GESTION_ARCHIVES: 'Gestion des Archives',
  AUDIT: 'Audit & Conformité Réglementaire',
  DOCUMENTS_CATALOGUE: 'Catalogue & Directives Officielles',
  RAPPORTS: 'Centre de Reporting & Publications',
  NOTATION_SUIVI_SCOLAIRE: 'Notation & Suivi Scolaire',
  CONTROLE_CONFORMITE: 'Contrôle & Conformité Données',
  INSPECTION_PEDAGOGIE: 'Inspection Pédagogique',
  AIDE_DECISION_IA: 'Aide à la Décision IA',
  SIGNATURE_ELECTRONIQUE: 'Signature Électronique',
  OFFLINE_SYNC: 'Synchronisation Hors-Ligne',
  STRATEGIC_DECISION_SUPPORT: 'Support à la Décision Stratégique',
  FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT: 'Transparence Financière & Partenaires',
  VEILLE_INTELLIGENCE_SCOLAIRE: 'Veille & Intelligence Scolaire',
  GESTION_RESILIENCE_SCOLAIRE: 'Gestion de la Résilience Scolaire',
  CAMOS_PRIMATURE: 'Primature · CAMOS Cockpit 3D & FCSE',
  ADMIN_PLATEFORME: 'Administration Plateforme'
};

const SUBMODULE_FRIENDLY_NAMES: Record<string, string> = {
  camos_cockpit_3d: 'Observatoire 3D',
  camos_acteurs_defis: 'Perf. & Défis Acteurs',
  camos_gouvernance_echanges: 'Gouvernance & Protocoles',
  camos_interop_eportail: 'Interop. & e-Portail',
  camos_dialogue_acteurs: 'Dialogue Acteurs',
  camos_ministeres_psef: '6 Ministères & EPA',
  camos_fcse_bailleurs: 'FCSE, 8 PTF & Audits',
  camos_anfict_cgdes: 'ANFICT, Normes & Villages',
  camos_marches_approbations: 'SIGMAP & Visas eGov',
  camos_kpi_360: 'Matrice KPIs 360°',
  camos_meal_apprentissage: 'Suivi-Éval. & Leçons (MEAL)'
};

export const DynamicBreadcrumb: React.FC<DynamicBreadcrumbProps> = ({
  activeModule,
  activeSubModule,
  history,
  onNavigateToModule,
  onOpenCommandPalette,
  onOpenToolbox
}) => {
  const { theme } = useSahelianTheme();
  const [isHistoryDropdownOpen, setIsHistoryDropdownOpen] = useState(false);

  const currentModuleName = MODULE_FRIENDLY_NAMES[activeModule] || activeModule.replace(/_/g, ' ');
  const activePole = getPoleForModule(activeModule);
  const previousItem = history.length > 1 ? history[history.length - 2] : null;

  return (
    <nav aria-label="Fil d'Ariane dynamique" className="mb-1 flex items-center justify-between text-xs bg-white/95 dark:bg-slate-800/95 border border-slate-200/80 dark:border-slate-700/80 px-2.5 py-1 rounded-lg w-full max-w-full min-w-0">
      {/* Fil de navigation principal */}
      <ol className="flex items-center gap-1.5 flex-wrap min-w-0">
        {/* Accueil / Workspace */}
        <li className="flex items-center">
          <button
            type="button"
            onClick={() => onNavigateToModule('WORKSPACE')}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors font-semibold"
            title="Revenir à mon espace de travail principal"
          >
            <Home className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" />
            <span className="hidden sm:inline">Accueil</span>
          </button>
        </li>

        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

        {/* Bouton de retour rapide vers la section précédente si disponible */}
        {previousItem && previousItem.moduleId !== activeModule && (
          <li className="flex items-center mr-1">
            <button
              type="button"
              onClick={() => onNavigateToModule(previousItem.moduleId, previousItem.subModuleId)}
              style={{
                backgroundColor: theme.colors.accentLight,
                borderColor: theme.colors.borderColorHex,
                color: theme.colors.accentText
              }}
              className="text-[11px] font-medium border px-2 py-0.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
              title={`Revenir rapidement à : ${previousItem.title}`}
            >
              <ArrowLeft className="w-3 h-3" style={{ color: theme.colors.accentText }} />
              <span className="hidden md:inline">Retour :</span>
              <span className="max-w-[120px] truncate">{previousItem.title}</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1.5" />
          </li>
        )}

        {/* Pôle Actif */}
        <li className="hidden md:flex items-center">
          <span className="font-semibold text-[#064E3B] dark:text-slate-200 px-1.5 py-0.5 rounded bg-[#F8FAFC] dark:bg-slate-700/60 border border-[#E2E8F0] dark:border-slate-600 truncate max-w-[200px]">
            Pôle {activePole.order} · {activePole.shortLabel}
          </span>
        </li>

        <ChevronRight className="hidden md:inline-block w-3.5 h-3.5 text-slate-400 shrink-0" />

        {/* Module Actif */}
        <li className="flex items-center">
          <span className="font-bold text-[#064E3B] dark:text-white bg-[#ECFDF5] dark:bg-slate-700/80 px-2 py-0.5 rounded-md border border-[#16A34A]/40 dark:border-slate-600/60 truncate max-w-[240px] sm:max-w-[340px]">
            {currentModuleName}
          </span>
        </li>

        {/* Sous-module si actif */}
        {activeSubModule && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <li className="flex items-center">
              <span 
                style={{
                  backgroundColor: theme.colors.accentLight,
                  borderColor: theme.colors.borderColorHex,
                  color: theme.colors.accentText
                }}
                className="font-semibold px-2 py-0.5 rounded-md border text-[11px] leading-tight"
              >
                {SUBMODULE_FRIENDLY_NAMES[activeSubModule] || activeSubModule.replace(/_/g, ' ')}
              </span>
            </li>
          </>
        )}
      </ol>

      {/* Raccourcis : Historique récent et Command Palette */}
      <div className="flex items-center gap-1.5 relative shrink-0 ml-2">
        {/* Menu déroulant Historique des sections visitées */}
        {history.length > 1 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsHistoryDropdownOpen(!isHistoryDropdownOpen)}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-100 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              title="Consulter les dernières sections visitées"
            >
              <History className="w-3 h-3 text-slate-500 dark:text-slate-300" />
              <span className="hidden lg:inline">Récents</span>
              <ChevronDown className="w-3 h-3 text-slate-400 dark:text-slate-300" />
            </button>

            {isHistoryDropdownOpen && (
              <div
                className="absolute right-0 top-full mt-1.5 z-50 w-[min(16rem,calc(100vw-1rem))] max-h-[70vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-2 space-y-1"
                onMouseLeave={() => setIsHistoryDropdownOpen(false)}
              >
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-2 py-1 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <span>Historique Récent</span>
                  <span className="font-mono">{history.length}</span>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-0.5 pt-1">
                  {history
                    .slice()
                    .reverse()
                    .map((item, idx) => (
                      <button
                        key={`${item.moduleId}-${item.timestamp}-${idx}`}
                        type="button"
                        onClick={() => {
                          onNavigateToModule(item.moduleId, item.subModuleId);
                          setIsHistoryDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                          item.moduleId === activeModule
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-950 dark:text-emerald-200 font-bold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span className="truncate">{MODULE_FRIENDLY_NAMES[item.moduleId] || item.title}</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono shrink-0 ml-2">
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* (Outils Métier accessibles via En-tête et Sous-menus) */}

        {/* Bouton Raccourci Palette de Recherche Rapide (Ctrl+K) */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          style={{
            backgroundColor: theme.colors.accentLight,
            borderColor: theme.colors.borderColorHex,
            color: theme.colors.accentText
          }}
          className="px-2 py-1 border rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs hover:brightness-95"
          title="Ouvrir la recherche rapide (Raccourci clavier : Ctrl + K)"
        >
          <Command className="w-3 h-3" style={{ color: theme.colors.accentText }} />
          <span className="hidden sm:inline">Recherche</span>
          <kbd 
            style={{
              borderColor: theme.colors.borderColorHex,
              color: theme.colors.accentText
            }}
            className="hidden md:inline-block bg-white/80 dark:bg-slate-800/80 border px-1 py-0.5 leading-none rounded text-[9px] font-mono font-bold"
          >
            Ctrl+K
          </kbd>
        </button>
      </div>
    </nav>
  );
};
