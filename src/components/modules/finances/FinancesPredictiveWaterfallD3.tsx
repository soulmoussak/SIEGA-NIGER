import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import {
  TrendingUp,
  TrendingDown,
  FileDown,
  RotateCcw,
  Layers,
  Info,
  CheckCircle2,
  AlertTriangle,
  BarChart3
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import {
  BudgetLineSnapshot,
  ExpenseRecordSnapshot,
  WaterfallScenarioId,
  WaterfallStep,
  WaterfallStepKind,
  buildBudgetWaterfallForecast,
  formatCompactFcfa
} from '../../../services/budgetWaterfallForecastService';

interface FinancesPredictiveWaterfallD3Props {
  currentUser: SIGEAUser;
  budgetLines: BudgetLineSnapshot[];
  recentExpenses: ExpenseRecordSnapshot[];
  compact?: boolean;
  onOpenFullView?: () => void;
}

type ChartViewMode = 'WATERFALL' | 'QUARTERLY';

const SCENARIOS: { id: WaterfallScenarioId; label: string; shortLabel: string }[] = [
  {
    id: 'TENDANCIEL_HISTORIQUE',
    label: 'Tendanciel Historique (2023–2025)',
    shortLabel: 'Tendanciel 3 ans'
  },
  {
    id: 'ACCELERATION_Q4',
    label: 'Accélération T4 (Rattrapage Paillotes & Cantines)',
    shortLabel: 'Accélération T4'
  },
  {
    id: 'RIGUEUR_MAITRISE',
    label: 'Rigueur Budgétaire (-8% T4)',
    shortLabel: 'Rigueur LFI'
  }
];

function getStepPalette(kind: WaterfallStepKind, isDark: boolean, deltaFcfa?: number) {
  switch (kind) {
    case 'INITIAL_BUDGET':
      return {
        fill: isDark ? '#3b82f6' : '#1d4ed8',
        stroke: isDark ? '#60a5fa' : '#1e40af',
        textClass: 'text-blue-700 dark:text-blue-400',
        dotClass: 'bg-blue-700 dark:bg-blue-400',
        tag: 'Plafond LFI'
      };
    case 'ACTUAL_YTD':
      return {
        fill: isDark ? '#0d9488' : '#0f766e',
        stroke: isDark ? '#2dd4bf' : '#115e59',
        textClass: 'text-teal-700 dark:text-teal-400',
        dotClass: 'bg-teal-700 dark:bg-teal-400',
        tag: 'Réel Engagé'
      };
    case 'FORECAST_BASELINE':
      return {
        fill: isDark ? '#6366f1' : '#4f46e5',
        stroke: isDark ? '#818cf8' : '#4338ca',
        textClass: 'text-indigo-700 dark:text-indigo-400',
        dotClass: 'bg-indigo-600 dark:bg-indigo-400',
        tag: 'Projection T4'
      };
    case 'VARIANCE_OVERRUN':
      return {
        fill: isDark ? '#f43f5e' : '#be123c',
        stroke: isDark ? '#fb7185' : '#9f1239',
        textClass: 'text-rose-700 dark:text-rose-400',
        dotClass: 'bg-rose-700 dark:bg-rose-400',
        tag: 'Écart Haussier'
      };
    case 'VARIANCE_SAVING':
      return {
        fill: isDark ? '#10b981' : '#047857',
        stroke: isDark ? '#34d399' : '#065f46',
        textClass: 'text-emerald-700 dark:text-emerald-400',
        dotClass: 'bg-emerald-700 dark:bg-emerald-400',
        tag: 'Sous-Exécution'
      };
    case 'PROJECTED_TOTAL':
      return {
        fill: isDark ? '#f59e0b' : '#b45309',
        stroke: isDark ? '#fbbf24' : '#92400e',
        textClass: 'text-amber-700 dark:text-amber-400',
        dotClass: 'bg-amber-600 dark:bg-amber-400',
        tag: 'Atterrissage 2026'
      };
    case 'NET_VARIANCE':
    default: {
      const isOverrun = (deltaFcfa ?? 0) > 0;
      return isOverrun
        ? {
            fill: isDark ? '#f43f5e' : '#be123c',
            stroke: isDark ? '#fb7185' : '#9f1239',
            textClass: 'text-rose-700 dark:text-rose-400',
            dotClass: 'bg-rose-700 dark:bg-rose-400',
            tag: 'Écart (+Dépassement)'
          }
        : {
            fill: isDark ? '#10b981' : '#047857',
            stroke: isDark ? '#34d399' : '#065f46',
            textClass: 'text-emerald-700 dark:text-emerald-400',
            dotClass: 'bg-emerald-700 dark:bg-emerald-400',
            tag: 'Écart (Reliquat LFI)'
          };
    }
  }
}

export const FinancesPredictiveWaterfallD3: React.FC<FinancesPredictiveWaterfallD3Props> = ({
  currentUser,
  budgetLines,
  recentExpenses,
  compact = false,
  onOpenFullView
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [scopeCode, setScopeCode] = useState<string>('ALL');
  const [scenario, setScenario] = useState<WaterfallScenarioId>('TENDANCIEL_HISTORIQUE');
  const [viewMode, setViewMode] = useState<ChartViewMode>('WATERFALL');
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const forecast = useMemo(
    () => buildBudgetWaterfallForecast(budgetLines, recentExpenses, scopeCode, scenario),
    [budgetLines, recentExpenses, scopeCode, scenario]
  );

  const isFiltered = scopeCode !== 'ALL' || scenario !== 'TENDANCIEL_HISTORIQUE';

  // Dimensions SVG pilotées par D3
  const svgWidth = 920;
  const svgHeight = compact ? 320 : 380;
  const margin = { top: 38, right: 28, bottom: 68, left: 78 };
  const innerWidth = svgWidth - margin.left - margin.right;
  const innerHeight = svgHeight - margin.top - margin.bottom;

  // Calculs D3 pour le Graphique en Cascade (Waterfall)
  const waterfallGeometry = useMemo(() => {
    const steps = forecast.steps;
    const xScale = d3
      .scaleBand<string>()
      .domain(steps.map((s) => s.id))
      .range([0, innerWidth])
      .padding(0.28);

    const maxStepVal = d3.max(steps, (s) => Math.max(s.startFcfa, s.endFcfa)) || 1;
    const minStepVal = d3.min(steps, (s) => Math.min(0, s.startFcfa, s.endFcfa)) || 0;
    const topHeadroom = maxStepVal * 1.12;

    const yScale = d3
      .scaleLinear()
      .domain([minStepVal, topHeadroom])
      .nice()
      .range([innerHeight, 0]);

    const yTicks = yScale.ticks(5);
    const lineGen = d3.line<[number, number]>();

    const bars = steps.map((step, idx) => {
      const x = xScale(step.id) ?? 0;
      const w = xScale.bandwidth();
      const yTop = yScale(Math.max(step.startFcfa, step.endFcfa));
      const yBottom = yScale(Math.min(step.startFcfa, step.endFcfa));
      const height = Math.max(4, yBottom - yTop);

      // Lignes de liaison entre les étapes intermédiaires et vers l'écart final
      let connectorPath: string | null = null;
      if (idx >= 1 && idx <= 5 && idx + 1 < steps.length) {
        const nextStep = steps[idx + 1];
        const nextX = xScale(nextStep.id) ?? 0;
        const bridgeY = yScale(step.endFcfa);
        connectorPath = lineGen([
          [x + w, bridgeY],
          [nextX, bridgeY]
        ]);
      }

      return {
        step,
        x,
        w,
        yTop,
        yBottom,
        height,
        connectorPath
      };
    });

    const budgetThresholdY = yScale(forecast.votedBudgetFcfa);

    return {
      xScale,
      yScale,
      yTicks,
      bars,
      budgetThresholdY
    };
  }, [forecast, innerWidth, innerHeight]);

  // Calculs D3 pour la vue comparative Trimestrielle (Projeté vs Réel + Historique)
  const quarterlyGeometry = useMemo(() => {
    const quarters = forecast.quarters;
    const xGroup = d3
      .scaleBand<string>()
      .domain(quarters.map((q) => q.quarter))
      .range([0, innerWidth])
      .padding(0.28);

    const subKeys = ['projected', 'actual'] as const;
    const xSub = d3
      .scaleBand<string>()
      .domain([...subKeys])
      .range([0, xGroup.bandwidth()])
      .padding(0.14);

    const maxQ =
      d3.max(quarters, (q) => Math.max(q.projectedFcfa, q.actualFcfa ?? 0, q.historicalAvgFcfa)) || 1;
    const yScale = d3
      .scaleLinear()
      .domain([0, maxQ * 1.14])
      .nice()
      .range([innerHeight, 0]);

    const histLineGenerator = d3
      .line<(typeof quarters)[number]>()
      .x((q) => (xGroup(q.quarter) ?? 0) + xGroup.bandwidth() / 2)
      .y((q) => yScale(q.historicalAvgFcfa));

    return {
      xGroup,
      xSub,
      yScale,
      yTicks: yScale.ticks(5),
      histPath: histLineGenerator(quarters) || ''
    };
  }, [forecast, innerWidth, innerHeight]);

  const activeStep: WaterfallStep | null = useMemo(() => {
    const idToFind = hoveredStepId || selectedStepId;
    if (!idToFind) return forecast.steps[forecast.steps.length - 1] || null;
    return forecast.steps.find((s) => s.id === idToFind) || null;
  }, [forecast.steps, hoveredStepId, selectedStepId]);

  const handleReset = () => {
    setScopeCode('ALL');
    setScenario('TENDANCIEL_HISTORIQUE');
    setSelectedStepId(null);
  };

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'Prévisions Budgétaires en Cascade & Analyse des Écarts (D3)',
      subtitle: `${forecast.scopeLabel} · Scénario : ${forecast.scenarioLabel}`,
      category: 'DIRECTION DES AFFAIRES FINANCIÈRES ET DU MATÉRIEL (DRFM)',
      legalBase: 'LOLF Programme 021 · Exercice Fiscal 2026 & Historique 2023–2025',
      themeColor: 'EMERAUDE',
      orientation: 'landscape',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      authorStructure: currentUser.structureNom,
      filtersApplied: {
        'Périmètre Budgétaire': forecast.scopeLabel,
        'Scénario Prédictif': forecast.scenarioLabel,
        'Budget Initial Voté': formatCompactFcfa(forecast.votedBudgetFcfa),
        'Projection Clôture': formatCompactFcfa(forecast.projectedYearEndFcfa)
      },
      metrics: [
        { label: 'Budget Voté LFI', value: formatCompactFcfa(forecast.votedBudgetFcfa) },
        { label: 'Réel Engagé T1–T3', value: `${forecast.executionRateActualPct}%` },
        { label: 'Projeté Clôture', value: `${forecast.executionRateProjectedPct}%` },
        {
          label: 'Écart Prévisionnel Net',
          value: `${forecast.netVarianceFcfa >= 0 ? '+' : ''}${formatCompactFcfa(forecast.netVarianceFcfa)}`
        }
      ],
      columns: [
        { header: 'ÉTAPE CASCADE', key: 'etape', width: 2.3 },
        { header: 'TYPE', key: 'type', width: 1.3 },
        { header: 'VARIATION (FCFA)', key: 'delta', align: 'right', width: 1.5 },
        { header: 'CUMUL / NIVEAU', key: 'cumul', align: 'right', width: 1.5 },
        { header: 'ÉCART % VS LFI', key: 'varLfi', align: 'center', width: 1.1 },
        { header: 'RÉF. HIST. 3 ANS', key: 'histRef', align: 'center', width: 1.2 },
        { header: 'RECOMMANDATION DRFM', key: 'rec', width: 2.6 }
      ],
      data: forecast.steps.map((s) => ({
        etape: s.label,
        type: getStepPalette(s.kind, false, s.deltaFcfa).tag,
        delta: `${s.deltaFcfa >= 0 && s.kind !== 'INITIAL_BUDGET' && s.kind !== 'ACTUAL_YTD' && s.kind !== 'PROJECTED_TOTAL' ? '+' : ''}${formatCompactFcfa(s.deltaFcfa)}`,
        cumul: formatCompactFcfa(Math.abs(s.cumulativeFcfa)),
        varLfi: `${s.variancePctVsBudget > 0 ? '+' : ''}${s.variancePctVsBudget}%`,
        histRef: `${s.historicalAvgVariancePct > 0 ? '+' : ''}${s.historicalAvgVariancePct}%`,
        rec: s.recommendation
      })),
      notes: [
        'Analyse prédictive construite sur les séries historiques d’exécution budgétaire 2023, 2024 et 2025 du MEN Niger.',
        'Tout nouvel engagement saisi dans FORM_DRFM_02 actualise instantanément l’atterrissage fiscal.'
      ],
      includeSeal: true,
      includeSignature: true,
      signataireAutorite: `${currentUser.prenom} ${currentUser.nom}`,
      signataireTitre: currentUser.roleLibelle,
      filename: `SIGEA_Cascade_Budgetaire_D3_${scopeCode}_2026.pdf`
    });
    setExportSuccess('Rapport PDF de prévisions budgétaires en cascade généré.');
    setTimeout(() => setExportSuccess(null), 4000);
  };

  const axisTextColor = isDarkMode ? '#94a3b8' : '#475569';
  const gridLineColor = isDarkMode ? '#334155' : '#e2e8f0';
  const connectorColor = isDarkMode ? '#64748b' : '#94a3b8';

  const netVarianceIsOverrun = forecast.netVarianceFcfa > 0;

  return (
    <section
      id="finances-predictive-waterfall-d3"
      aria-label="Graphique prédictif en cascade des dépenses budgétaires (D3)"
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4"
    >
      {/* En-tête Typographique Améliorée */}
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1 max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              D3.JS ANALYTIQUE · EXERCICE FISCAL 2026
            </span>
            <span aria-hidden="true">·</span>
            <span>Base historique 2023–2025 ({forecast.historical3YAvgVariancePct > 0 ? '+' : ''}{forecast.historical3YAvgVariancePct}% dérive moyenne)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {forecast.scopeCode === 'ALL' ? '5 lignes LOLF consolidées' : `Ligne ${forecast.scopeCode}`}
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
            Prévisions Budgétaires en Cascade : Dépenses Projetées vs Réelles &amp; Écarts Historiques
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Visualisation D3 du pont budgétaire entre les crédits votés en LFI 2026, les engagements réels cumulés à date et l’atterrissage prévisionnel de clôture, en isolant les facteurs historiques de dépassement ou de sous-exécution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {compact && onOpenFullView && (
            <button
              type="button"
              onClick={onOpenFullView}
              className="px-3 py-2 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Vue Complète Cascade &amp; Tableau</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportPdf}
            className="px-3 py-2 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Exporter Cascade PDF</span>
          </button>
        </div>
      </div>

      {exportSuccess && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{exportSuccess}</span>
        </div>
      )}

      {/* KPIs Synthèse 4 colonnes (tabular-nums) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Budget Initial Voté (LFI 2026)
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
            {formatCompactFcfa(forecast.votedBudgetFcfa)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            Plafond annuel autorisé
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Dépenses Réelles Engagées (T1–T3)
          </div>
          <div className="text-xl font-black text-teal-700 dark:text-teal-400 mt-1 tabular-nums">
            {formatCompactFcfa(forecast.actualSpentToDateFcfa)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            {forecast.executionRateActualPct}% du voté · {formatCompactFcfa(forecast.actualLiquidatedFcfa)} ordonnancés
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Dépenses Projetées Clôture 2026
          </div>
          <div className="text-xl font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
            {formatCompactFcfa(forecast.projectedYearEndFcfa)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            Taux projeté : {forecast.executionRateProjectedPct}% du voté
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Écart Prévisionnel Net vs LFI</span>
            {netVarianceIsOverrun ? (
              <TrendingUp className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <TrendingDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            )}
          </div>
          <div
            className={`text-xl font-black mt-1 tabular-nums ${
              netVarianceIsOverrun
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {forecast.netVarianceFcfa >= 0 ? '+' : ''}
            {formatCompactFcfa(forecast.netVarianceFcfa)} ({forecast.netVariancePct >= 0 ? '+' : ''}
            {forecast.netVariancePct}%)
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            {netVarianceIsOverrun ? 'Tension / dépassement à arbitrer' : 'Marge ou report disponible'}
          </div>
        </div>
      </div>

      {/* Barre de contrôles unifiée (Sélection Ligne LOLF, Scénario Historique, Vue Cascade/Trimestre) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="wf-line-select"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              Ligne LOLF :
            </label>
            <select
              id="wf-line-select"
              value={scopeCode}
              onChange={(e) => setScopeCode(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-slate-100 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
            >
              <option value="ALL">Toutes les lignes (Programme 021)</option>
              {budgetLines.map((line) => (
                <option key={line.code} value={line.code}>
                  {line.code} — {line.libelle.slice(0, 42)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            {SCENARIOS.map((sc) => {
              const active = scenario === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScenario(sc.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title={sc.label}
                >
                  {sc.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('WATERFALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'WATERFALL'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Cascade Écarts (D3)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('QUARTERLY')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'QUARTERLY'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Trimestres Projeté vs Réel
            </button>
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>
      </div>

      {/* Zone Graphique SVG calculée via D3 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-3 sm:p-4 overflow-x-auto">
          {viewMode === 'WATERFALL' ? (
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto min-w-[600px] select-none"
              role="img"
              aria-label="Graphique en cascade D3 des dépenses budgétaires projetées versus réelles"
            >
              <g transform={`translate(${margin.left}, ${margin.top})`}>
                {/* Grille horizontale Y et étiquettes */}
                {waterfallGeometry.yTicks.map((tick) => {
                  const yPos = waterfallGeometry.yScale(tick);
                  return (
                    <g key={`ytick-${tick}`} transform={`translate(0, ${yPos})`}>
                      <line
                        x1={0}
                        x2={innerWidth}
                        y1={0}
                        y2={0}
                        stroke={gridLineColor}
                        strokeDasharray={tick === 0 ? undefined : '3,3'}
                        strokeWidth={tick === 0 ? 1.2 : 1}
                      />
                      <text
                        x={-10}
                        y={4}
                        textAnchor="end"
                        fill={axisTextColor}
                        fontSize={11}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {formatCompactFcfa(tick, false)}
                      </text>
                    </g>
                  );
                })}

                {/* Ligne de référence horizontale : Budget Initial Voté (LFI) */}
                <g transform={`translate(0, ${waterfallGeometry.budgetThresholdY})`}>
                  <line
                    x1={0}
                    x2={innerWidth}
                    y1={0}
                    y2={0}
                    stroke={isDarkMode ? '#60a5fa' : '#1d4ed8'}
                    strokeWidth={1.5}
                    strokeDasharray="6,4"
                  />
                  <text
                    x={6}
                    y={-6}
                    textAnchor="start"
                    fill={isDarkMode ? '#93c5fd' : '#1e40af'}
                    fontSize={10.5}
                    fontWeight={700}
                  >
                    Plafond LFI 2026 : {formatCompactFcfa(forecast.votedBudgetFcfa)}
                  </text>
                </g>

                {/* Connecteurs de cascade D3 */}
                {waterfallGeometry.bars.map((bar) =>
                  bar.connectorPath ? (
                    <path
                      key={`conn-${bar.step.id}`}
                      d={bar.connectorPath}
                      fill="none"
                      stroke={connectorColor}
                      strokeWidth={1.3}
                      strokeDasharray="3,3"
                    />
                  ) : null
                )}

                {/* Barres de la cascade D3 */}
                {waterfallGeometry.bars.map((bar) => {
                  const { step, x, w, yTop, height } = bar;
                  const palette = getStepPalette(step.kind, isDarkMode, step.deltaFcfa);
                  const isActive = (hoveredStepId || selectedStepId) === step.id;
                  const isDelta =
                    step.kind === 'VARIANCE_OVERRUN' ||
                    step.kind === 'VARIANCE_SAVING' ||
                    step.kind === 'FORECAST_BASELINE' ||
                    step.kind === 'NET_VARIANCE';

                  const topLabel = `${isDelta && step.deltaFcfa > 0 ? '+' : ''}${formatCompactFcfa(step.deltaFcfa, false)}`;

                  return (
                    <g
                      key={step.id}
                      tabIndex={0}
                      role="button"
                      aria-label={`${step.label} : ${topLabel}`}
                      className="cursor-pointer transition-opacity focus:outline-hidden"
                      onMouseEnter={() => setHoveredStepId(step.id)}
                      onMouseLeave={() => setHoveredStepId(null)}
                      onFocus={() => setHoveredStepId(step.id)}
                      onBlur={() => setHoveredStepId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedStepId((prev) => (prev === step.id ? null : step.id));
                        }
                      }}
                      onClick={() =>
                        setSelectedStepId((prev) => (prev === step.id ? null : step.id))
                      }
                    >
                      <rect
                        x={x}
                        y={yTop}
                        width={w}
                        height={height}
                        rx={5}
                        fill={palette.fill}
                        stroke={isActive ? (isDarkMode ? '#ffffff' : '#0f172a') : palette.stroke}
                        strokeWidth={isActive ? 2.2 : 1}
                        fillOpacity={isActive ? 1 : 0.88}
                      />

                      {/* Valeur numérique au-dessus de la barre */}
                      <text
                        x={x + w / 2}
                        y={Math.max(-18, yTop - 8)}
                        textAnchor="middle"
                        fill={isDarkMode ? '#f1f5f9' : '#0f172a'}
                        fontSize={11}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {topLabel}
                      </text>

                      {/* Badge % écart par rapport au budget voté */}
                      {step.kind !== 'INITIAL_BUDGET' && (
                        <text
                          x={x + w / 2}
                          y={yTop + height / 2 + 4}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize={10}
                          fontWeight={700}
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        >
                          {height >= 20
                            ? `${step.variancePctVsBudget > 0 ? '+' : ''}${step.variancePctVsBudget}%`
                            : ''}
                        </text>
                      )}

                      {/* Libellé axe X */}
                      <text
                        x={x + w / 2}
                        y={innerHeight + 20}
                        textAnchor="middle"
                        fill={isActive ? (isDarkMode ? '#ffffff' : '#0f172a') : axisTextColor}
                        fontSize={10.5}
                        fontWeight={isActive ? 700 : 600}
                      >
                        {step.shortLabel}
                      </text>
                      <text
                        x={x + w / 2}
                        y={innerHeight + 36}
                        textAnchor="middle"
                        fill={axisTextColor}
                        fontSize={9.5}
                      >
                        {palette.tag}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          ) : (
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto min-w-[600px] select-none"
              role="img"
              aria-label="Graphique comparatif trimestriel D3 Projeté vs Réel vs Historique 3 ans"
            >
              <g transform={`translate(${margin.left}, ${margin.top})`}>
                {quarterlyGeometry.yTicks.map((tick) => {
                  const yPos = quarterlyGeometry.yScale(tick);
                  return (
                    <g key={`qtick-${tick}`} transform={`translate(0, ${yPos})`}>
                      <line
                        x1={0}
                        x2={innerWidth}
                        y1={0}
                        y2={0}
                        stroke={gridLineColor}
                        strokeDasharray={tick === 0 ? undefined : '3,3'}
                        strokeWidth={1}
                      />
                      <text
                        x={-10}
                        y={4}
                        textAnchor="end"
                        fill={axisTextColor}
                        fontSize={11}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {formatCompactFcfa(tick, false)}
                      </text>
                    </g>
                  );
                })}

                {/* Courbe moyenne historique 2023-2025 */}
                <path
                  d={quarterlyGeometry.histPath}
                  fill="none"
                  stroke={isDarkMode ? '#fbbf24' : '#b45309'}
                  strokeWidth={2.2}
                  strokeDasharray="5,4"
                />

                {forecast.quarters.map((q) => {
                  const gx = quarterlyGeometry.xGroup(q.quarter) ?? 0;
                  const projX = gx + (quarterlyGeometry.xSub('projected') ?? 0);
                  const actX = gx + (quarterlyGeometry.xSub('actual') ?? 0);
                  const bw = quarterlyGeometry.xSub.bandwidth();

                  const projY = quarterlyGeometry.yScale(q.projectedFcfa);
                  const projH = Math.max(4, innerHeight - projY);

                  const actVal = q.actualFcfa;
                  const actY = actVal !== null ? quarterlyGeometry.yScale(actVal) : innerHeight;
                  const actH = actVal !== null ? Math.max(4, innerHeight - actY) : 0;

                  const histY = quarterlyGeometry.yScale(q.historicalAvgFcfa);
                  const centerX = gx + quarterlyGeometry.xGroup.bandwidth() / 2;

                  return (
                    <g key={q.quarter}>
                      {/* Barre Projetée */}
                      <rect
                        x={projX}
                        y={projY}
                        width={bw}
                        height={projH}
                        rx={4}
                        fill={isDarkMode ? '#6366f1' : '#4338ca'}
                        fillOpacity={0.85}
                      />
                      <text
                        x={projX + bw / 2}
                        y={projY - 7}
                        textAnchor="middle"
                        fill={isDarkMode ? '#c7d2fe' : '#312e81'}
                        fontSize={10}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {formatCompactFcfa(q.projectedFcfa, false)}
                      </text>

                      {/* Barre Réelle (T1-T3) */}
                      {actVal !== null ? (
                        <>
                          <rect
                            x={actX}
                            y={actY}
                            width={bw}
                            height={actH}
                            rx={4}
                            fill={isDarkMode ? '#14b8a6' : '#0f766e'}
                            fillOpacity={0.92}
                          />
                          <text
                            x={actX + bw / 2}
                            y={actY - 7}
                            textAnchor="middle"
                            fill={isDarkMode ? '#99f6e4' : '#115e59'}
                            fontSize={10}
                            fontWeight={700}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          >
                            {formatCompactFcfa(actVal, false)}
                          </text>
                        </>
                      ) : (
                        <rect
                          x={actX}
                          y={innerHeight - 28}
                          width={bw}
                          height={28}
                          rx={4}
                          fill="none"
                          stroke={connectorColor}
                          strokeDasharray="3,3"
                        />
                      )}

                      {/* Point Historique 3 ans */}
                      <circle
                        cx={centerX}
                        cy={histY}
                        r={5}
                        fill={isDarkMode ? '#fbbf24' : '#d97706'}
                        stroke={isDarkMode ? '#0f172a' : '#ffffff'}
                        strokeWidth={2}
                      />

                      <text
                        x={centerX}
                        y={innerHeight + 20}
                        textAnchor="middle"
                        fill={isDarkMode ? '#f1f5f9' : '#0f172a'}
                        fontSize={11}
                        fontWeight={700}
                      >
                        {q.label}
                      </text>
                      <text
                        x={centerX}
                        y={innerHeight + 37}
                        textAnchor="middle"
                        fill={q.varianceFcfa >= 0 ? (isDarkMode ? '#fb7185' : '#be123c') : (isDarkMode ? '#34d399' : '#047857')}
                        fontSize={10}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        Écart : {q.variancePct > 0 ? '+' : ''}{q.variancePct}%
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          )}

          {/* Légende concise sur 1 ligne sans pills */}
          <div className="mt-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {viewMode === 'WATERFALL' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-700 dark:bg-blue-400" />
                  <span>Budget Voté LFI</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 dark:bg-teal-400" />
                  <span>Réel Engagé</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600 dark:bg-indigo-400" />
                  <span>Projection T4 Base</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-700 dark:bg-rose-400" />
                  <span>Écart Haussier (Pression)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700 dark:bg-emerald-400" />
                  <span>Sous-Exécution / Économie</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 dark:bg-amber-400" />
                  <span>Atterrissage Projeté</span>
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-700 dark:bg-indigo-500" />
                  <span>Trajectoire Projetée 2026</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 dark:bg-teal-400" />
                  <span>Exécution Réelle Cumulée</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600 dark:bg-amber-400" />
                  <span>Moyenne Historique 2023–2025</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Panneau latéral d'inspection des écarts et historique 3 ans */}
        <div className="xl:col-span-4 space-y-3">
          {activeStep && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400">
                  Détail de l&apos;étape sélectionnée
                </span>
                <span className={`text-xs font-bold ${getStepPalette(activeStep.kind, isDarkMode, activeStep.deltaFcfa).textClass}`}>
                  {getStepPalette(activeStep.kind, isDarkMode, activeStep.deltaFcfa).tag}
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {activeStep.label}
              </h4>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400 block">Impact / Montant</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                    {activeStep.deltaFcfa > 0 && activeStep.kind !== 'INITIAL_BUDGET' && activeStep.kind !== 'ACTUAL_YTD' && activeStep.kind !== 'PROJECTED_TOTAL' ? '+' : ''}
                    {formatCompactFcfa(activeStep.deltaFcfa)}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400 block">Réf. Historique 3 ans</span>
                  <span className="text-sm font-black text-amber-700 dark:text-amber-400 tabular-nums">
                    {activeStep.historicalAvgVariancePct > 0 ? '+' : ''}
                    {activeStep.historicalAvgVariancePct}%
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeStep.explanation}
              </p>

              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2">
                <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{activeStep.recommendation}</span>
              </div>
            </div>
          )}

          {/* Historique comparatif 2023–2025 */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Référentiel Historique (2023–2025)
              </h4>
              <Layers className="w-4 h-4 text-slate-400" />
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs tabular-nums">
              {forecast.historicalYears.map((yr) => (
                <div key={yr.year} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{yr.year}</span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">
                      Voté {formatCompactFcfa(yr.votedFcfa, false)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 mr-2">
                      Réel {formatCompactFcfa(yr.actualFcfa, false)}
                    </span>
                    <span
                      className={`font-bold ${
                        yr.variancePct > 0
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      ({yr.variancePct > 0 ? '+' : ''}
                      {yr.variancePct}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau détaillé des étapes et écarts (masqué en mode compact si souhaité, affiché en vue complète) */}
      {!compact && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2.5 px-3 font-bold">Étape du Pont Budgétaire</th>
                <th className="py-2.5 px-3 font-bold">Catégorie</th>
                <th className="py-2.5 px-3 font-bold text-right">Variation (FCFA)</th>
                <th className="py-2.5 px-3 font-bold text-right">Cumul / Niveau</th>
                <th className="py-2.5 px-3 font-bold text-center">Écart vs LFI</th>
                <th className="py-2.5 px-3 font-bold text-center">Moy. Hist. 3 ans</th>
                <th className="py-2.5 px-3 font-bold">Diagnostic &amp; Action DRFM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {forecast.steps.map((s) => {
                const palette = getStepPalette(s.kind, isDarkMode, s.deltaFcfa);
                const isSelected = (hoveredStepId || selectedStepId) === s.id;
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedStepId(s.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{s.label}</td>
                    <td className="py-2.5 px-3">
                      <span className={`font-semibold ${palette.textClass}`}>
                        {palette.tag}
                      </span>
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono font-bold ${palette.textClass}`}>
                      {s.deltaFcfa > 0 &&
                      s.kind !== 'INITIAL_BUDGET' &&
                      s.kind !== 'ACTUAL_YTD' &&
                      s.kind !== 'PROJECTED_TOTAL'
                        ? '+'
                        : ''}
                      {formatCompactFcfa(s.deltaFcfa)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatCompactFcfa(Math.abs(s.cumulativeFcfa))}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold">
                      {s.variancePctVsBudget > 0 ? '+' : ''}
                      {s.variancePctVsBudget}%
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-600 dark:text-slate-300">
                      {s.historicalAvgVariancePct > 0 ? '+' : ''}
                      {s.historicalAvgVariancePct}%
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-xs">
                      <span className="inline-flex items-center gap-1">
                        {s.kind === 'VARIANCE_OVERRUN' && (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <span>{s.recommendation}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
