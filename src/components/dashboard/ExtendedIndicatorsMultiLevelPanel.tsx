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
import {
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../common/InstitutionalHeaderBanner';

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
      className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-4 shadow-xs space-y-3"
    >
      <InstitutionalTrackingHeader
        variant="banner"
        icon={Layers}
        headingAs="h3"
        kickerSegments={[
          'Pilotage Multi-Niveaux · Cabinet aux Villages',
          `S&E Moyen : ${avgExec}% (${meOps.length} op.)`,
          `${interDir.filter(r => r.statut !== 'TRAITEE').length} saisines · ${interMin.length} interminist.`
        ]}
        kickerHighlight={`${allIndicators.length} Indicateurs`}
        title="Indicateurs Étendus Multi-Niveaux & Suivi-Évaluation Opérationnel"
        description="Anticipation statistique consolidée sur les 5 paliers administratifs du Ministère : Cabinet/SG, Directions Centrales, 8 DREN, DDEN/ICEP/Communes et Écoles/Villages."
        actions={
          <>
            <button
              type="button"
              onClick={() => OperationsAnticipationService.exportExtendedIndicatorsExcel(selectedLevel, currentUser)}
              className={INSTITUTIONAL_BUTTON_STYLES.heroSecondary}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
              <span>Annuaire Excel</span>
            </button>

            <button
              type="button"
              onClick={() => OperationsAnticipationService.exportOperationsMEPdf(currentUser)}
              className={INSTITUTIONAL_BUTTON_STYLES.heroSecondary}
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-200" />
              <span>Rapport S&amp;E PDF</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToModule('TABLEAU_DE_BORD_NATIONAL', 'tdb_suivi_indicateurs')}
              className={INSTITUTIONAL_BUTTON_STYLES.heroHighlight}
            >
              <span>Console Complète S&amp;E</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#15803D]" />
            </button>
          </>
        }
      />

      {/* Sélecteur des 5 paliers hiérarchiques (sans glissement horizontal) */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/80 border border-[#E2E8F0] dark:border-slate-700 rounded-xl">
        {LEVELS.map(lv => (
          <button
            key={lv.id}
            type="button"
            onClick={() => setSelectedLevel(lv.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              selectedLevel === lv.id
                ? 'bg-[#064E3B] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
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
                    className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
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
