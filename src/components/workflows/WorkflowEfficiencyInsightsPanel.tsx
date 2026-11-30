import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  FileDown,
  Filter,
  GitBranch,
  Layers,
  MapPin,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { WorkflowInstance } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  WorkflowIntelligenceService,
  DepartmentBottleneckMetric
} from '../../services/workflowIntelligenceService';
import {
  exportTableToMinisterialPdf,
  MinisterialPdfColumn
} from '../../utils/ministerialPdfExport';

interface WorkflowEfficiencyInsightsPanelProps {
  instances: WorkflowInstance[];
  onFilterByDepartment?: (departement: string, onlyOverdue?: boolean) => void;
}

type ChartFocusMode = 'VOLUME_SLA' | 'DUREE_VS_CIBLE';

export const WorkflowEfficiencyInsightsPanel: React.FC<WorkflowEfficiencyInsightsPanelProps> = ({
  instances,
  onFilterByDepartment,
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [chartFocus, setChartFocus] = useState<ChartFocusMode>('VOLUME_SLA');
  const [selectedDepartement, setSelectedDepartement] = useState<string | null>(null);

  const availableRegions = useMemo(() => {
    const allDepts = WorkflowIntelligenceService.getDepartmentBottleneckInsights(instances, 'ALL');
    const set = new Set<string>();
    allDepts.forEach((d) => set.add(d.region));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [instances]);

  const deptMetrics = useMemo(() => {
    return WorkflowIntelligenceService.getDepartmentBottleneckInsights(instances, regionFilter);
  }, [instances, regionFilter]);

  const stageMetrics = useMemo(() => {
    return WorkflowIntelligenceService.getStageBottleneckInsights(instances, regionFilter);
  }, [instances, regionFilter]);

  const summary = useMemo(() => {
    if (deptMetrics.length === 0) {
      return {
        deptCount: 0,
        topBottleneck: null as DepartmentBottleneckMetric | null,
        avgDuration: 0,
        avgCompliance: 100,
        totalRetards: 0,
      };
    }
    const topBottleneck = deptMetrics[0];
    const totalDossiers = deptMetrics.reduce((s, d) => s + d.totalDossiers, 0);
    const totalRetards = deptMetrics.reduce((s, d) => s + d.enRetardCount, 0);
    const avgDuration = Number(
      (
        deptMetrics.reduce((s, d) => s + d.tempsMoyenTraitementJours * d.totalDossiers, 0) /
        Math.max(1, totalDossiers)
      ).toFixed(1)
    );
    const totalEnCours = deptMetrics.reduce((s, d) => s + d.enCoursCount, 0);
    const avgCompliance =
      totalEnCours > 0
        ? Math.round(((totalEnCours - totalRetards) / totalEnCours) * 100)
        : 100;

    return {
      deptCount: deptMetrics.length,
      topBottleneck,
      avgDuration,
      avgCompliance,
      totalRetards,
    };
  }, [deptMetrics]);

  const handleExportPdf = () => {
    const columns: MinisterialPdfColumn[] = [
      { header: 'Département', key: 'departement' },
      { header: 'Région', key: 'region' },
      { header: 'Dossiers Actifs', key: 'enCoursCount', align: 'right' },
      { header: 'Retards SLA', key: 'enRetardCount', align: 'right' },
      { header: 'Vigilance ≤24h', key: 'vigilanceCount', align: 'right' },
      { header: 'Temps Moyen', key: 'tempsMoyenTraitementJours', align: 'right', format: (v) => `${v} j` },
      { header: 'Indice Goulot', key: 'indiceCongestionPct', align: 'right', format: (v) => `${v}%` },
      { header: 'Palier Bloquant Principal', key: 'palierGoulotPrincipal' },
    ];

    exportTableToMinisterialPdf(
      "Insights d'Efficacité — Goulots d'Étranglement par Département",
      deptMetrics,
      {
        subtitle:
          regionFilter === 'ALL'
            ? 'Analyse consolidée des circuits administratifs (8 DREN / Départements)'
            : `Périmètre filtré : Région ${regionFilter}`,
        category: 'MODULE WORKFLOWS · INSIGHTS EFFICACITÉ',
        columns,
        orientation: 'landscape',
        filename: `SIGEA_Insights_Efficacite_Workflows_${regionFilter}`,
        metrics: [
          { label: 'Départements Analysés', value: String(summary.deptCount) },
          {
            label: 'Goulot Principal',
            value: summary.topBottleneck
              ? `${summary.topBottleneck.departement} (${summary.topBottleneck.indiceCongestionPct}%)`
              : 'Aucun',
          },
          { label: 'Durée Moyenne Instruction', value: `${summary.avgDuration} jours` },
          { label: 'Respect Global SLA', value: `${summary.avgCompliance}%` },
        ],
      }
    );
  };

  const gridStroke = isDarkMode ? '#1e293b' : '#e2e8f0';
  const axisTickColor = isDarkMode ? '#94a3b8' : '#475569';
  const tooltipStyle = {
    backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
    borderColor: isDarkMode ? '#334155' : '#cbd5e1',
    borderRadius: '10px',
    fontSize: '12px',
    color: isDarkMode ? '#f1f5f9' : '#0f172a',
  };

  return (
    <section
      id="section-insights-efficacite-workflows"
      aria-label="Insights d'Efficacité et Goulots par Département"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-5"
    >
      {/* En-tête & contrôles */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 tracking-tight">
                Insights d&apos;Efficacité — Goulots d&apos;Étranglement par Département
              </h3>
              <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                · {summary.deptCount} département{summary.deptCount > 1 ? 's' : ''} · {summary.totalRetards} retard{summary.totalRetards > 1 ? 's' : ''} SLA
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Identification visuelle des zones de congestion administrative, dépassements de délais réglementaires et paliers hiérarchiques bloquants.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Switcher d'analyse graphique */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setChartFocus('VOLUME_SLA')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                chartFocus === 'VOLUME_SLA'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Volume & Retards SLA
            </button>
            <button
              type="button"
              onClick={() => setChartFocus('DUREE_VS_CIBLE')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                chartFocus === 'DUREE_VS_CIBLE'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Durée Moyenne vs Cible
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              aria-label="Filtrer les insights par région"
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value);
                setSelectedDepartement(null);
              }}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
            >
              <option value="ALL">Toutes les Régions</option>
              {availableRegions.map((reg) => (
                <option key={reg} value={reg}>
                  DREN {reg}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Exporter PDF</span>
          </button>
        </div>
      </div>

      {/* 4 KPI de performance opérationnelle */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Départements Suivis</span>
            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {summary.deptCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Périmètre {regionFilter === 'ALL' ? 'National' : regionFilter}
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Goulot Critique N°1</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-base sm:text-lg font-black text-rose-700 dark:text-rose-400 mt-1 truncate">
            {summary.topBottleneck ? summary.topBottleneck.departement : 'Aucun'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {summary.topBottleneck
              ? `Indice congestion ${summary.topBottleneck.indiceCongestionPct}%`
              : 'Flux fluides'}
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Durée Moyenne Instruction</span>
            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {summary.avgDuration} j
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Temps écoulé moyen par dossier
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Conformité SLA Globale</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {summary.avgCompliance}%
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Circuits actifs respectant les délais
          </div>
        </div>
      </div>

      {/* Grille des 2 visualisations Recharts */}
      {deptMetrics.length === 0 ? (
        <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          Aucune donnée de workflow disponible pour la région sélectionnée.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Graphique 1 : Goulots par département */}
          <div className="xl:col-span-7 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wide text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  {chartFocus === 'VOLUME_SLA'
                    ? 'Charge & Retards SLA par Département'
                    : 'Durée Moyenne Réelle vs Cible SLA par Département'}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {chartFocus === 'VOLUME_SLA'
                    ? 'Répartition empilée des dossiers en retard, en vigilance 24h et dans les délais.'
                    : 'Comparaison entre temps moyen écoulé (jours), cible SLA et indice de congestion (%).'}
                </p>
              </div>
            </div>

            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartFocus === 'VOLUME_SLA' ? (
                  <BarChart
                    data={deptMetrics}
                    margin={{ top: 10, right: 12, left: -12, bottom: 20 }}
                    onClick={(state) => {
                      const label = state?.activeLabel;
                      if (typeof label === 'string') {
                        setSelectedDepartement(label);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="departement"
                      tick={{ fontSize: 11, fill: axisTickColor }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={46}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: axisTickColor }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                    <Bar
                      dataKey="enRetardCount"
                      name="En Retard SLA"
                      stackId="sla"
                      fill="#e11d48"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="vigilanceCount"
                      name="Vigilance (≤ 24h)"
                      stackId="sla"
                      fill="#d97706"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="dansLesDelaisCount"
                      name="Dans les Délais"
                      stackId="sla"
                      fill="#059669"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                ) : (
                  <ComposedChart
                    data={deptMetrics}
                    margin={{ top: 10, right: 12, left: -12, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="departement"
                      tick={{ fontSize: 11, fill: axisTickColor }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={46}
                    />
                    <YAxis
                      yAxisId="days"
                      tick={{ fontSize: 11, fill: axisTickColor }}
                      unit="j"
                    />
                    <YAxis
                      yAxisId="pct"
                      orientation="right"
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: axisTickColor }}
                      unit="%"
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                    <Bar
                      yAxisId="days"
                      dataKey="tempsMoyenTraitementJours"
                      name="Durée Moyenne (j)"
                      fill="#2563eb"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      yAxisId="days"
                      dataKey="slaCibleMoyenJours"
                      name="SLA Cible (j)"
                      fill="#94a3b8"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="pct"
                      type="monotone"
                      dataKey="indiceCongestionPct"
                      name="Indice Goulot (%)"
                      stroke="#e11d48"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#e11d48' }}
                    />
                  </ComposedChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Graphique 2 : Goulots par palier hiérarchique */}
          <div className="xl:col-span-5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 space-y-3">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wide text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Congestion par Palier Hiérarchique
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Nombre de dossiers en attente vs en retard SLA à chaque échelon décisionnel.
              </p>
            </div>

            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={stageMetrics}
                  margin={{ top: 6, right: 16, left: 10, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: axisTickColor }} />
                  <YAxis
                    type="category"
                    dataKey="palier"
                    width={150}
                    tick={{ fontSize: 10, fill: axisTickColor }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                  <Bar
                    dataKey="dossiersEnAttente"
                    name="En attente"
                    fill="#3b82f6"
                    radius={[0, 4, 4, 0]}
                    barSize={14}
                  />
                  <Bar
                    dataKey="dossiersEnRetard"
                    name="Dont en retard"
                    fill="#e11d48"
                    radius={[0, 4, 4, 0]}
                    barSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tableau analytique détaillé par département */}
      {deptMetrics.length > 0 && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Classement des Goulots Administratifs par Département
            </span>
            {selectedDepartement && (
              <button
                type="button"
                onClick={() => setSelectedDepartement(null)}
                className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Afficher tous ({deptMetrics.length})
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900">
                  <th className="py-2.5 px-4">Département · Région</th>
                  <th className="py-2.5 px-3 text-right">Actifs</th>
                  <th className="py-2.5 px-3 text-right">Retards SLA</th>
                  <th className="py-2.5 px-3 text-right">Durée Moy.</th>
                  <th className="py-2.5 px-4">Indice Goulot</th>
                  <th className="py-2.5 px-3">Palier Bloquant</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {deptMetrics
                  .filter((row) => !selectedDepartement || row.departement === selectedDepartement)
                  .map((row) => {
                    const isCritical = row.indiceCongestionPct >= 60 || row.enRetardCount > 0;
                    const barColor =
                      row.indiceCongestionPct >= 65
                        ? 'bg-rose-600'
                        : row.indiceCongestionPct >= 40
                          ? 'bg-amber-500'
                          : 'bg-emerald-600';

                    return (
                      <tr
                        key={row.departement}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {row.departement}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            DREN {row.region} · {row.totalDossiers} dossier{row.totalDossiers > 1 ? 's' : ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                          {row.enCoursCount}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                          <span
                            className={
                              row.enRetardCount > 0
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {row.enRetardCount}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {row.tempsMoyenTraitementJours} j{' '}
                          <span className="text-[10px] text-slate-400">
                            / {row.slaCibleMoyenJours} j
                          </span>
                        </td>
                        <td className="py-2.5 px-4 min-w-[140px]">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${row.indiceCongestionPct}%` }}
                              />
                            </div>
                            <span
                              className={`font-mono font-bold tabular-nums text-[11px] ${
                                isCritical
                                  ? 'text-rose-700 dark:text-rose-400'
                                  : 'text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              {row.indiceCongestionPct}%
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                          <div className="font-semibold">{row.palierGoulotPrincipal}</div>
                          <div
                            className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[220px]"
                            title={row.dossierLePlusCritiqueTitre}
                          >
                            {row.dossierLePlusCritiqueTitre}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {onFilterByDepartment && (
                            <button
                              type="button"
                              onClick={() =>
                                onFilterByDepartment(row.departement, row.enRetardCount > 0)
                              }
                              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
                            >
                              <span>Voir circuits</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
