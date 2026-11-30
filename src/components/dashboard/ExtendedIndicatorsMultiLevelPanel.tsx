/**
 * Panneau de Synthèse Multi-Niveaux des Indicateurs Étendus & Suivi-Évaluation Opérationnel
 * Intégré sur les Tableaux de Bord pour anticiper les besoins statistiques du Cabinet aux Villages.
 */

import React, { useState, useMemo } from 'react';
import { BarChart3, ArrowUpRight, FileSpreadsheet, FileDown, Layers, ClipboardCheck } from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import {
  OperationsAnticipationService,
  AdminIndicatorLevel
} from '../../services/operationsAnticipationService';
import { ActiveModuleId } from '../layout/Sidebar';

interface ExtendedIndicatorsMultiLevelPanelProps {
  currentUser: SIGEAUser;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

const LEVELS: { id: AdminIndicatorLevel | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tous Niveaux (5)' },
  { id: 'NIVEAU_1_CABINET_SG', label: '1. Cabinet / SG' },
  { id: 'NIVEAU_2_DIRECTIONS_CENTRALES', label: '2. Directions Centrales' },
  { id: 'NIVEAU_3_DREN_REGION', label: '3. 8 DREN' },
  { id: 'NIVEAU_4_DDEN_ICEP_COMMUNE', label: '4. DDEN / ICEP / Communes' },
  { id: 'NIVEAU_5_ETABLISSEMENT_VILLAGE', label: '5. Écoles & Villages' }
];

export const ExtendedIndicatorsMultiLevelPanel: React.FC<ExtendedIndicatorsMultiLevelPanelProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [selectedLevel, setSelectedLevel] = useState<AdminIndicatorLevel | 'ALL'>('ALL');
  const indicators = useMemo(
    () => OperationsAnticipationService.getExtendedIndicators(selectedLevel).slice(0, 8),
    [selectedLevel]
  );
  const allIndicators = OperationsAnticipationService.getExtendedIndicators();
  const meOps = OperationsAnticipationService.getMEOperations();
  const interDir = OperationsAnticipationService.getInterDirectionRequests();
  const interMin = OperationsAnticipationService.getInterministerialOperations();

  const avgExec = Math.round((meOps.reduce((s, m) => s + m.tauxExecutionPct, 0) / Math.max(1, meOps.length)) * 10) / 10;

  return (
    <section
      id="section-indicateurs-multiniveaux"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Indicateurs Étendus Multi-Niveaux &amp; Suivi-Évaluation Opérationnel
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300 mt-1 tabular-nums leading-relaxed">
              <span>{allIndicators.length} indicateurs du Cabinet aux Villages</span>
              <span aria-hidden="true">·</span>
              <span>S&amp;E moyen : <strong className="text-emerald-700 dark:text-emerald-400">{avgExec}%</strong> ({meOps.length} opérations)</span>
              <span aria-hidden="true">·</span>
              <span>{interDir.filter(r => r.statut !== 'TRAITEE').length} saisines inter-directions</span>
              <span aria-hidden="true">·</span>
              <span>{interMin.length} opérations interministérielles</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => OperationsAnticipationService.exportExtendedIndicatorsExcel(selectedLevel, currentUser)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Annuaire Excel</span>
          </button>

          <button
            type="button"
            onClick={() => OperationsAnticipationService.exportOperationsMEPdf(currentUser)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Rapport S&E PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToModule('TABLEAU_DE_BORD_NATIONAL', 'tdb_suivi_indicateurs')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-emerald-700 hover:bg-slate-800 dark:hover:bg-emerald-600 text-white cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Console Complète S&E</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sélecteur des 5 paliers hiérarchiques (sans glissement horizontal) */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {LEVELS.map(lv => (
          <button
            key={lv.id}
            type="button"
            onClick={() => setSelectedLevel(lv.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              selectedLevel === lv.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {lv.label}
          </button>
        ))}
      </div>

      {/* Grille des indicateurs anticipatifs par niveau */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="p-2.5 font-bold">Indicateur & Niveau</th>
              <th className="p-2.5 font-bold text-right">Actuel</th>
              <th className="p-2.5 font-bold text-right">Cible 2026</th>
              <th className="p-2.5 font-bold text-right">Prév. T1 2027</th>
              <th className="p-2.5 font-bold">Besoin Statistique Anticipé</th>
              <th className="p-2.5 font-bold text-right">Module</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
            {indicators.map(ind => (
              <tr key={ind.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="p-2.5 align-top">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{ind.code} · {ind.niveauLabel}</div>
                  <div className="font-bold text-slate-900 dark:text-white">{ind.libelle}</div>
                </td>
                <td className="p-2.5 align-top text-right font-mono font-bold text-slate-900 dark:text-white">{ind.valeurActuelle}</td>
                <td className="p-2.5 align-top text-right font-mono text-slate-600 dark:text-slate-300">{ind.cible2026}</td>
                <td className="p-2.5 align-top text-right font-mono font-bold text-blue-700 dark:text-blue-400">{ind.previsionT1_2027}</td>
                <td className="p-2.5 align-top text-slate-600 dark:text-slate-300 max-w-xs">
                  <span className={`font-bold mr-1.5 ${
                    ind.statutAnticipation === 'OPTIMAL' ? 'text-emerald-700 dark:text-emerald-400' :
                    ind.statutAnticipation === 'VIGILANCE' ? 'text-amber-700 dark:text-amber-400' :
                    'text-rose-700 dark:text-rose-400'
                  }`}>
                    [{ind.statutAnticipation === 'OPTIMAL' ? 'Nominal' : ind.statutAnticipation === 'VIGILANCE' ? 'Vigilance' : 'Urgent'}]
                  </span>
                  {ind.besoinStatistiqueAnticipe}
                </td>
                <td className="p-2.5 align-top text-right">
                  <button
                    type="button"
                    onClick={() => onNavigateToModule(ind.moduleSourceId as ActiveModuleId)}
                    className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold cursor-pointer whitespace-nowrap"
                  >
                    Ouvrir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
