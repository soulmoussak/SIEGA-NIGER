/**
 * SIGEA-MEN Niger - Panneau d'Analyse Statistique Avancée & Planification Stratégique (D3.js)
 * Visualisations D3 interactives :
 * 1. Nuage de corrélation D3 avec droite de régression MCO et bande de confiance 95%
 * 2. Matrice de corrélation de Pearson 4x4 interactive (Budget, Ratio STR, Résultats, Continuité)
 * 3. Simulateur de planification stratégique 2026-2029 avec courbe de projection D3
 */

import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import {
  Activity,
  BarChart3,
  Calculator,
  Compass,
  FileDown,
  FileSpreadsheet,
  Sliders,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import {
  STAT_VARIABLES,
  StatScope,
  StatVariableKey,
  StatisticalCorrelationD3Service,
  StrategicSimulationParams,
  TerritorialStatObservation
} from '../../services/statisticalCorrelationD3Service';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../services/tableExportService';

interface D3StatisticalCorrelationPanelProps {
  currentUser: SIGEAUser;
  title?: string;
  subtitle?: string;
  initialScope?: StatScope;
  initialXKey?: StatVariableKey;
  initialYKey?: StatVariableKey;
  compact?: boolean;
  contextTag?: string;
}

const REGIONS_FILTER = ['TOUTES', 'Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'];

const RISK_COLORS: Record<TerritorialStatObservation['niveauRisque'], string> = {
  FAIBLE: '#059669',
  MODERE: '#D97706',
  ELEVE: '#EA580C',
  CRITIQUE: '#E11D48'
};

const RISK_LABELS: Record<TerritorialStatObservation['niveauRisque'], string> = {
  FAIBLE: 'Stable / Optimal',
  MODERE: 'Vigilance modérée',
  ELEVE: 'Tension élevée',
  CRITIQUE: 'Zone prioritaire / Crise'
};

export const D3StatisticalCorrelationPanel: React.FC<D3StatisticalCorrelationPanelProps> = ({
  currentUser,
  title = 'Analyse Statistique Avancée & Corrélations Ressources ↔ Ratio ↔ Résultats (D3.js)',
  subtitle = 'Modélisation économétrique des relations entre dotations budgétaires, ratio personnel/élèves et performance pédagogique avec projections stratégiques 2026-2029.',
  initialScope = 'ALL',
  initialXKey = 'budgetParEleveKFcfa',
  initialYKey = 'tauxReussitePedagogiquePct',
  compact = false,
  contextTag = 'Observatoire Statistique D3'
}) => {
  const [scope, setScope] = useState<StatScope>(initialScope);
  const [regionFilter, setRegionFilter] = useState<string>('TOUTES');
  const [xKey, setXKey] = useState<StatVariableKey>(initialXKey);
  const [yKey, setYKey] = useState<StatVariableKey>(initialYKey);
  const [hoveredObs, setHoveredObs] = useState<TerritorialStatObservation | null>(null);
  const [selectedObsId, setSelectedObsId] = useState<string | null>(null);
  const [activeSubView, setActiveSubView] = useState<'CORRELATION' | 'PLANIFICATION'>('CORRELATION');

  const [simParams, setSimParams] = useState<StrategicSimulationParams>({
    budgetDeltaPct: 12,
    targetStr: 40,
    executionGainPct: 6,
    continuityPackagePct: 15
  });

  const dataset = useMemo(
    () => StatisticalCorrelationD3Service.getDataset(scope, regionFilter),
    [scope, regionFilter]
  );

  const xMeta = useMemo(() => STAT_VARIABLES.find(v => v.key === xKey) || STAT_VARIABLES[0], [xKey]);
  const yMeta = useMemo(() => STAT_VARIABLES.find(v => v.key === yKey) || STAT_VARIABLES[3], [yKey]);

  const regression = useMemo(
    () => StatisticalCorrelationD3Service.computeLinearRegression(dataset, xKey, yKey),
    [dataset, xKey, yKey]
  );

  const matrix = useMemo(
    () => StatisticalCorrelationD3Service.computeCorrelationMatrix(dataset),
    [dataset]
  );

  const projection = useMemo(
    () => StatisticalCorrelationD3Service.computeStrategicProjection(dataset, simParams),
    [dataset, simParams]
  );

  const selectedObs = useMemo(
    () => dataset.find(d => d.id === selectedObsId) || hoveredObs || dataset[0] || null,
    [dataset, selectedObsId, hoveredObs]
  );

  // Dimensions et échelles D3 pour le nuage de corrélation
  const scatterGeom = useMemo(() => {
    const width = 660;
    const height = compact ? 320 : 370;
    const margin = { top: 24, right: 24, bottom: 48, left: 56 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const xVals = dataset.map(d => d[xKey]);
    const yVals = dataset.map(d => d[yKey]);
    const xExt = d3.extent(xVals) as [number, number];
    const yExt = d3.extent(yVals) as [number, number];

    const xMinRaw = xExt[0] ?? 0;
    const xMaxRaw = xExt[1] ?? 100;
    const yMinRaw = yExt[0] ?? 0;
    const yMaxRaw = yExt[1] ?? 100;

    const xPad = Math.max(2, (xMaxRaw - xMinRaw) * 0.12);
    const yPad = Math.max(2, (yMaxRaw - yMinRaw) * 0.14);

    const xScale = d3
      .scaleLinear()
      .domain([xMinRaw - xPad, xMaxRaw + xPad])
      .nice()
      .range([0, innerW]);

    const yScale = d3
      .scaleLinear()
      .domain([Math.max(0, yMinRaw - yPad), Math.min(100, yMaxRaw + yPad)])
      .nice()
      .range([innerH, 0]);

    const sizeExt = d3.extent(dataset, d => d.effectifsEleves) as [number, number];
    const rScale = d3
      .scaleSqrt()
      .domain([sizeExt[0] || 5000, sizeExt[1] || 950000])
      .range([5.5, 16]);

    const lineGenerator = d3
      .line<{ x: number; yHat: number }>()
      .x(d => xScale(d.x))
      .y(d => yScale(d.yHat));

    const areaGenerator = d3
      .area<{ x: number; ciLow: number; ciHigh: number }>()
      .x(d => xScale(d.x))
      .y0(d => yScale(Math.max(0, d.ciLow)))
      .y1(d => yScale(Math.min(100, d.ciHigh)));

    return {
      width,
      height,
      margin,
      innerW,
      innerH,
      xScale,
      yScale,
      rScale,
      xTicks: xScale.ticks(6),
      yTicks: yScale.ticks(5),
      regLinePath: lineGenerator(regression.bandPoints) || '',
      ciAreaPath: areaGenerator(regression.bandPoints) || ''
    };
  }, [dataset, xKey, yKey, regression.bandPoints, compact]);

  // Dimensions et échelles D3 pour les projections stratégiques 2026-2029
  const projGeom = useMemo(() => {
    const width = 640;
    const height = 285;
    const margin = { top: 22, right: 26, bottom: 38, left: 50 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const traj = projection.trajectory;
    const xScale = d3.scaleLinear().domain([2026, 2029]).range([0, innerW]);
    const allY = traj.flatMap(t => [t.baselineReussite, t.low95, t.high95, t.simulatedContinuite]);
    const minY = Math.max(30, Math.floor((d3.min(allY) ?? 45) / 5) * 5 - 3);
    const maxY = Math.min(100, Math.ceil((d3.max(allY) ?? 95) / 5) * 5 + 3);
    const yScale = d3.scaleLinear().domain([minY, maxY]).range([innerH, 0]);

    const bandPath =
      d3
        .area<(typeof traj)[number]>()
        .x(d => xScale(d.annee))
        .y0(d => yScale(d.low95))
        .y1(d => yScale(d.high95))
        .curve(d3.curveMonotoneX)(traj) || '';

    const baselinePath =
      d3
        .line<(typeof traj)[number]>()
        .x(d => xScale(d.annee))
        .y(d => yScale(d.baselineReussite))
        .curve(d3.curveMonotoneX)(traj) || '';

    const simReussitePath =
      d3
        .line<(typeof traj)[number]>()
        .x(d => xScale(d.annee))
        .y(d => yScale(d.simulatedReussite))
        .curve(d3.curveMonotoneX)(traj) || '';

    const simContinuitePath =
      d3
        .line<(typeof traj)[number]>()
        .x(d => xScale(d.annee))
        .y(d => yScale(d.simulatedContinuite))
        .curve(d3.curveMonotoneX)(traj) || '';

    return {
      width,
      height,
      margin,
      innerW,
      innerH,
      xScale,
      yScale,
      yTicks: yScale.ticks(5),
      bandPath,
      baselinePath,
      simReussitePath,
      simContinuitePath
    };
  }, [projection.trajectory]);

  const heatmapColorScale = useMemo(
    () =>
      d3
        .scaleLinear<string>()
        .domain([-1, 0, 1])
        .range(['#E11D48', '#F8FAFC', '#059669']),
    []
  );

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'ANALYSE STATISTIQUE & PROJECTIONS STRATÉGIQUES (D3.JS)',
      subtitle: `${xMeta.label} vs ${yMeta.label} · r = ${regression.pearsonR} (R² = ${regression.rSquared})`,
      category: 'OBSERVATOIRE STATISTIQUE & PLANIFICATION STRATÉGIQUE MEN',
      referenceCode: `STAT-D3-${new Date().toISOString().split('T')[0]}`,
      themeColor: 'EMERAUDE',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'Territoire', key: 'territoire', width: 46 },
        { header: 'Budget/Él. (kFCFA)', key: 'budget', width: 28 },
        { header: 'Ratio STR', key: 'str', width: 22 },
        { header: 'Résultats (%)', key: 'reussite', width: 24 },
        { header: 'Continuité (%)', key: 'continuite', width: 24 },
        { header: 'Écart Modèle', key: 'ecart', width: 24 }
      ],
      data: dataset.slice(0, 18).map(obs => {
        const res = regression.residuals.find(r => r.id === obs.id);
        return {
          territoire: obs.label,
          budget: `${obs.budgetParEleveKFcfa.toFixed(1)} k`,
          str: `${obs.ratioElevesPersonnel.toFixed(1)}:1`,
          reussite: `${obs.tauxReussitePedagogiquePct.toFixed(1)}%`,
          continuite: `${obs.tauxContinuitePedagogiquePct.toFixed(1)}%`,
          ecart: res ? `${res.residual >= 0 ? '+' : ''}${res.residual.toFixed(1)} pts` : '—'
        };
      }),
      metrics: [
        { label: 'Corrélation Pearson r', value: `${regression.pearsonR}` },
        { label: 'Variance expliquée R²', value: `${(regression.rSquared * 100).toFixed(1)}%` },
        { label: 'Gain Résultats 2029', value: `+${projection.gainReussite2029} pts` },
        { label: 'Cible STR', value: `${simParams.targetStr}:1` }
      ],
      recommendations: [
        `Chaque +10 000 FCFA/élève est associé statistiquement à ${projection.elasticiteBudgetReussite >= 0 ? '+' : ''}${projection.elasticiteBudgetReussite} pts de réussite pédagogique.`,
        `Une réduction du ratio de -5 élèves/enseignant génère un gain estimé de +${Math.abs(projection.elasticiteStrReussite)} pts sur les acquis.`,
        `Le scénario simulé (+${simParams.budgetDeltaPct}% budget, cible STR ${simParams.targetStr}:1) projette +${projection.gainReussite2029} pts d'amélioration d'ici 2029.`
      ],
      filename: `Analyse_Statistique_D3_MEN_${new Date().toISOString().split('T')[0]}.pdf`
    });
  };

  const handleExportCsv = () => {
    TableDataExportService.exportToCsv({
      filename: `Correlations_Ressources_RH_Resultats_${new Date().toISOString().split('T')[0]}`,
      title: 'Corrélations Statistiques Ressources ↔ Ratio ↔ Résultats',
      columns: [
        { header: 'Entité Territoriale', key: 'label' },
        { header: 'Région', key: 'region' },
        { header: 'Périmètre', key: 'scope' },
        { header: 'Budget par Élève (kFCFA)', key: 'budgetParEleveKFcfa' },
        { header: 'Exécution Budgétaire (%)', key: 'tauxExecutionBudgetPct' },
        { header: 'Ratio Personnel/Élèves', key: 'ratioElevesPersonnel' },
        { header: 'Résultats Pédagogiques (%)', key: 'tauxReussitePedagogiquePct' },
        { header: 'Continuité Pédagogique (%)', key: 'tauxContinuitePedagogiquePct' },
        { header: 'Achèvement (%)', key: 'tauxAchevementPct' }
      ],
      data: dataset
    });
  };

  // Calcul sûr de la position du tooltip dans le viewBox SVG
  const hoveredCoords = useMemo(() => {
    if (!hoveredObs) return null;
    const rawX = scatterGeom.margin.left + scatterGeom.xScale(hoveredObs[xKey]);
    const rawY = scatterGeom.margin.top + scatterGeom.yScale(hoveredObs[yKey]);
    const boxW = 216;
    const boxH = 88;
    const tx = rawX + boxW + 18 > scatterGeom.width ? rawX - boxW - 12 : rawX + 12;
    const ty = Math.max(8, Math.min(scatterGeom.height - boxH - 8, rawY - boxH / 2));
    return { rawX, rawY, tx, ty, boxW, boxH };
  }, [hoveredObs, scatterGeom, xKey, yKey]);

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs p-5 space-y-5">
      {/* En-tête analytique */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Calculator className="w-4 h-4 shrink-0" />
            <span>{contextTag}</span>
            <span className="text-slate-400">·</span>
            <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              n = {regression.n} unités territoriales
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveSubView('CORRELATION')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                activeSubView === 'CORRELATION'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>Corrélations D3</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubView('PLANIFICATION')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                activeSubView === 'PLANIFICATION'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              <span>Projections 2026–2029</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>PDF Analytique</span>
          </button>
        </div>
      </div>

      {/* Barre de paramétrage statistique */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
            Périmètre d'analyse
          </label>
          <select
            value={scope}
            onChange={e => setScope(e.target.value as StatScope)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
          >
            <option value="ALL">Consolidé (8 DREN + 16 Communes)</option>
            <option value="DREN">8 DRENs Régionales Uniquement</option>
            <option value="COMMUNE">16 Communes Résilience / Crise</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
            Région / DREN
          </label>
          <select
            value={regionFilter}
            onChange={e => setRegionFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
          >
            {REGIONS_FILTER.map(r => (
              <option key={r} value={r}>
                {r === 'TOUTES' ? 'Toutes les Régions (Niger)' : `DREN ${r}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
            Variable Explicative (Axe X)
          </label>
          <select
            value={xKey}
            onChange={e => setXKey(e.target.value as StatVariableKey)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
          >
            {STAT_VARIABLES.map(v => (
              <option key={v.key} value={v.key}>
                {v.label} ({v.unit})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
            Indicateur de Résultat (Axe Y)
          </label>
          <select
            value={yKey}
            onChange={e => setYKey(e.target.value as StatVariableKey)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
          >
            {STAT_VARIABLES.map(v => (
              <option key={v.key} value={v.key}>
                {v.label} ({v.unit})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Synthèse économétrique 4 indicateurs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Corrélation Pearson (r)
          </div>
          <div
            className={`text-2xl font-black font-mono tabular-nums mt-0.5 ${
              regression.pearsonR >= 0.4
                ? 'text-emerald-700 dark:text-emerald-400'
                : regression.pearsonR <= -0.4
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {regression.pearsonR >= 0 ? '+' : ''}
            {regression.pearsonR.toFixed(3)}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
            {regression.strengthLabel} · {regression.directionLabel}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Pouvoir Explicatif (R²)
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {(regression.rSquared * 100).toFixed(1)} %
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
            t = {regression.tStat.toFixed(2)} ({regression.pValueLabel})
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Pente Régression MCO (β)
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {regression.slope >= 0 ? '+' : ''}
            {regression.slope.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
            {yMeta.unit} par +{1} {xMeta.unit} (RMSE {regression.rmse})
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Gain Projeté 2029 (Scénario)
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
            +{projection.gainReussite2029} pts
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
            Continuité +{projection.gainContinuite2029} pts · Cible STR {simParams.targetStr}:1
          </div>
        </div>
      </div>

      {/* VUE 1 : NUAGE DE CORRÉLATION D3 + MATRICE DE PEARSON + DIAGNOSTIC DES RÉSIDUS */}
      {activeSubView === 'CORRELATION' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Nuage D3 interactif */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Régression Linéaire &amp; Bande de Confiance 95% (D3.js)</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Taille des bulles = Effectifs élèves · Losanges = DREN · Cercles = Communes
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                {(['FAIBLE', 'MODERE', 'ELEVE', 'CRITIQUE'] as const).map(tier => (
                  <span key={tier} className="inline-flex items-center gap-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: RISK_COLORS[tier] }}
                    />
                    {tier === 'FAIBLE' ? 'Optimal' : tier === 'MODERE' ? 'Modéré' : tier === 'ELEVE' ? 'Élevé' : 'Critique'}
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${scatterGeom.width} ${scatterGeom.height}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Graphique de corrélation D3 entre ressources, ratio personnel et résultats"
              >
                <g transform={`translate(${scatterGeom.margin.left}, ${scatterGeom.margin.top})`}>
                  {/* Grille horizontale */}
                  {scatterGeom.yTicks.map(t => (
                    <g key={`gy-${t}`} transform={`translate(0, ${scatterGeom.yScale(t)})`}>
                      <line
                        x1={0}
                        x2={scatterGeom.innerW}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={-8}
                        y={4}
                        textAnchor="end"
                        className="text-[10px] fill-slate-500 dark:fill-slate-400 font-mono"
                      >
                        {t}
                      </text>
                    </g>
                  ))}

                  {/* Grille verticale */}
                  {scatterGeom.xTicks.map(t => (
                    <g key={`gx-${t}`} transform={`translate(${scatterGeom.xScale(t)}, 0)`}>
                      <line
                        y1={0}
                        y2={scatterGeom.innerH}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text
                        y={scatterGeom.innerH + 16}
                        textAnchor="middle"
                        className="text-[10px] fill-slate-500 dark:fill-slate-400 font-mono"
                      >
                        {t}
                      </text>
                    </g>
                  ))}

                  {/* Seuil norme STR 40:1 si ratio sur X ou Y */}
                  {xKey === 'ratioElevesPersonnel' && (
                    <g transform={`translate(${scatterGeom.xScale(40)}, 0)`}>
                      <line
                        y1={0}
                        y2={scatterGeom.innerH}
                        stroke="#059669"
                        strokeWidth={1.5}
                        strokeDasharray="5 4"
                      />
                      <text x={4} y={12} className="text-[10px] font-bold fill-emerald-700 dark:fill-emerald-400">
                        Norme 40:1
                      </text>
                    </g>
                  )}

                  {/* Bande de confiance 95% D3 */}
                  {scatterGeom.ciAreaPath && (
                    <path
                      d={scatterGeom.ciAreaPath}
                      fill="#10B981"
                      fillOpacity={0.14}
                    />
                  )}

                  {/* Droite de régression MCO D3 */}
                  {scatterGeom.regLinePath && (
                    <path
                      d={scatterGeom.regLinePath}
                      fill="none"
                      stroke="#047857"
                      strokeWidth={2.2}
                      strokeDasharray="6 3"
                    />
                  )}

                  {/* Points territoriaux */}
                  {dataset.map(obs => {
                    const cx = scatterGeom.xScale(obs[xKey]);
                    const cy = scatterGeom.yScale(obs[yKey]);
                    const r = scatterGeom.rScale(obs.effectifsEleves);
                    const color = RISK_COLORS[obs.niveauRisque];
                    const isSelected = selectedObsId === obs.id || hoveredObs?.id === obs.id;

                    if (obs.scope === 'DREN') {
                      const dSize = r * 1.15;
                      const path = `M ${cx} ${cy - dSize} L ${cx + dSize} ${cy} L ${cx} ${cy + dSize} L ${cx - dSize} ${cy} Z`;
                      return (
                        <g key={obs.id} className="cursor-pointer">
                          <path
                            d={path}
                            fill={color}
                            fillOpacity={isSelected ? 0.98 : 0.8}
                            stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                            strokeWidth={isSelected ? 2 : 1.2}
                            onMouseEnter={() => setHoveredObs(obs)}
                            onMouseLeave={() => setHoveredObs(null)}
                            onClick={() => setSelectedObsId(obs.id)}
                          />
                          <text
                            x={cx}
                            y={cy - dSize - 4}
                            textAnchor="middle"
                            className="text-[9px] font-bold fill-slate-700 dark:fill-slate-200 pointer-events-none"
                          >
                            {obs.region}
                          </text>
                        </g>
                      );
                    }

                    return (
                      <circle
                        key={obs.id}
                        cx={cx}
                        cy={cy}
                        r={isSelected ? r + 2 : r}
                        fill={color}
                        fillOpacity={isSelected ? 0.95 : 0.72}
                        stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                        strokeWidth={isSelected ? 2 : 1.2}
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setHoveredObs(obs)}
                        onMouseLeave={() => setHoveredObs(null)}
                        onClick={() => setSelectedObsId(obs.id)}
                      />
                    );
                  })}

                  {/* Titres d'axes */}
                  <text
                    x={scatterGeom.innerW / 2}
                    y={scatterGeom.innerH + 38}
                    textAnchor="middle"
                    className="text-[11px] font-bold fill-slate-700 dark:fill-slate-300"
                  >
                    {xMeta.label} ({xMeta.unit})
                  </text>
                  <text
                    transform={`translate(${-40}, ${scatterGeom.innerH / 2}) rotate(-90)`}
                    textAnchor="middle"
                    className="text-[11px] font-bold fill-slate-700 dark:fill-slate-300"
                  >
                    {yMeta.shortLabel} ({yMeta.unit})
                  </text>
                </g>

                {/* Infobulle SVG bornée */}
                {hoveredObs && hoveredCoords && (
                  <g transform={`translate(${hoveredCoords.tx}, ${hoveredCoords.ty})`} className="pointer-events-none">
                    <rect
                      width={hoveredCoords.boxW}
                      height={hoveredCoords.boxH}
                      rx={8}
                      fill="#0F172A"
                      fillOpacity={0.94}
                      stroke="#334155"
                    />
                    <text x={10} y={18} className="text-[11px] font-bold fill-white">
                      {hoveredObs.label}
                    </text>
                    <text x={10} y={35} className="text-[10px] fill-emerald-300 font-mono">
                      Budget: {hoveredObs.budgetParEleveKFcfa} kFCFA · STR {hoveredObs.ratioElevesPersonnel}:1
                    </text>
                    <text x={10} y={51} className="text-[10px] fill-amber-300 font-mono">
                      Résultats: {hoveredObs.tauxReussitePedagogiquePct}% · Cont.: {hoveredObs.tauxContinuitePedagogiquePct}%
                    </text>
                    <text x={10} y={69} className="text-[10px] fill-slate-300">
                      Effectifs: {hoveredObs.effectifsEleves.toLocaleString('fr-FR')} él. ({RISK_LABELS[hoveredObs.niveauRisque]})
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Colonne Droite : Matrice de corrélation D3 + Diagnostic territorial */}
          <div className="lg:col-span-5 space-y-4">
            {/* Matrice de Pearson 4x4 interactive */}
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wide text-slate-800 dark:text-slate-100">
                  Matrice de Corrélation de Pearson (r)
                </h3>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Cliquer une cellule pour tracer
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr>
                      <th className="p-1.5 text-left text-slate-500 dark:text-slate-400 font-bold">Variable</th>
                      {matrix.variables.map(col => (
                        <th key={col.key} className="p-1.5 text-center text-slate-700 dark:text-slate-200 font-bold">
                          {col.shortLabel}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.variables.map(row => (
                      <tr key={row.key}>
                        <td className="p-1.5 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          {row.shortLabel}
                        </td>
                        {matrix.variables.map(col => {
                          const cell = matrix.cells.find(
                            c => c.rowKey === row.key && c.colKey === col.key
                          );
                          const val = cell?.r ?? 0;
                          const isDiag = row.key === col.key;
                          const isActivePair =
                            (xKey === col.key && yKey === row.key) ||
                            (xKey === row.key && yKey === col.key);
                          const bgColor = isDiag ? '#E2E8F0' : heatmapColorScale(val);
                          const textLight = !isDiag && Math.abs(val) >= 0.55;

                          return (
                            <td key={col.key} className="p-1">
                              <button
                                type="button"
                                disabled={isDiag}
                                onClick={() => {
                                  if (!isDiag) {
                                    setXKey(col.key);
                                    setYKey(row.key);
                                  }
                                }}
                                style={{ backgroundColor: bgColor }}
                                className={`w-full py-2 px-1 rounded-md font-mono font-black tabular-nums transition-transform ${
                                  isDiag
                                    ? 'text-slate-500 cursor-default opacity-70'
                                    : textLight
                                    ? 'text-white cursor-pointer hover:scale-105'
                                    : 'text-slate-900 cursor-pointer hover:scale-105'
                                } ${isActivePair ? 'ring-2 ring-slate-900 dark:ring-amber-400' : ''}`}
                              >
                                {isDiag ? '1.00' : `${val >= 0 ? '+' : ''}${val.toFixed(2)}`}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Entité sélectionnée & Écarts au modèle */}
            {selectedObs && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                      Diagnostic Résiduel Territoire Sélectionné
                    </div>
                    <div className="font-black text-sm text-slate-900 dark:text-white">
                      {selectedObs.label}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    {selectedObs.effectifsEleves.toLocaleString('fr-FR')} él.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 tabular-nums">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Dotation / Élève</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {selectedObs.budgetParEleveKFcfa} kFCFA
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Ratio Personnel/Él.</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {selectedObs.ratioElevesPersonnel}:1
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Résultats Pédag.</span>
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {selectedObs.tauxReussitePedagogiquePct}%
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Continuité Crise</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {selectedObs.tauxContinuitePedagogiquePct}%
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                  <strong>Équation estimée :</strong>{' '}
                  <span className="font-mono">
                    {yMeta.shortLabel} = {regression.intercept} {regression.slope >= 0 ? '+' : '−'}{' '}
                    {Math.abs(regression.slope)} × {xMeta.shortLabel}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VUE 2 : SIMULATEUR DE PLANIFICATION STRATÉGIQUE & COURBE DE PROJECTION D3 */}
      {activeSubView === 'PLANIFICATION' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Leviers interactifs */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-600" />
                <span>Leviers Budgétaires &amp; RH (2026–2029)</span>
              </h3>
              <button
                type="button"
                onClick={() =>
                  setSimParams({
                    budgetDeltaPct: 12,
                    targetStr: 40,
                    executionGainPct: 6,
                    continuityPackagePct: 15
                  })
                }
                className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Réinitialiser
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Variation Allocation Budgétaire / Élève</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {simParams.budgetDeltaPct >= 0 ? '+' : ''}
                    {simParams.budgetDeltaPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-5}
                  max={40}
                  step={1}
                  value={simParams.budgetDeltaPct}
                  onChange={e =>
                    setSimParams(p => ({ ...p, budgetDeltaPct: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Cible Ratio Personnel / Élèves (STR)</span>
                  <span className="font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                    {simParams.targetStr}:1
                  </span>
                </div>
                <input
                  type="range"
                  min={34}
                  max={52}
                  step={1}
                  value={simParams.targetStr}
                  onChange={e =>
                    setSimParams(p => ({ ...p, targetStr: Number(e.target.value) }))
                  }
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Amélioration Taux d'Exécution LOLF</span>
                  <span className="font-mono text-slate-800 dark:text-slate-100 tabular-nums">
                    +{simParams.executionGainPct} pts
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={simParams.executionGainPct}
                  onChange={e =>
                    setSimParams(p => ({ ...p, executionGainPct: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Investissement Dispositifs Crise (ETAPE/Kits)</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                    +{simParams.continuityPackagePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={simParams.continuityPackagePct}
                  onChange={e =>
                    setSimParams(p => ({ ...p, continuityPackagePct: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs tabular-nums">
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 block">Coût incrémental 2029</span>
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  +{projection.coutIncrementalMrdsFcfa} Mrds FCFA
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 block">Élèves impactés</span>
                <span className="font-mono font-black text-emerald-700 dark:text-emerald-400">
                  {projection.elevesImpactes.toLocaleString('fr-FR')}
                </span>
              </div>
            </div>
          </div>

          {/* Courbe de projection D3 avec bande de confiance */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Trajectoire Stratégique Projetée 2026–2029 (D3.js)</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Comparaison Tendanciel (pointillé) vs Scénario Optimisé (avec intervalle 95%)
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  Résultats +{projection.gainReussite2029} pts
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${projGeom.width} ${projGeom.height}`}
                className="w-full h-auto"
                role="img"
                aria-label="Courbe D3 des projections stratégiques 2026 à 2029"
              >
                <g transform={`translate(${projGeom.margin.left}, ${projGeom.margin.top})`}>
                  {projGeom.yTicks.map(t => (
                    <g key={`py-${t}`} transform={`translate(0, ${projGeom.yScale(t)})`}>
                      <line
                        x1={0}
                        x2={projGeom.innerW}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={-8}
                        y={4}
                        textAnchor="end"
                        className="text-[10px] fill-slate-500 dark:fill-slate-400 font-mono"
                      >
                        {t}%
                      </text>
                    </g>
                  ))}

                  {/* Intervalle de confiance 95% */}
                  <path d={projGeom.bandPath} fill="#10B981" fillOpacity={0.16} />

                  {/* Tendanciel */}
                  <path
                    d={projGeom.baselinePath}
                    fill="none"
                    stroke="#64748B"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />

                  {/* Scénario Résultats Pédagogiques */}
                  <path
                    d={projGeom.simReussitePath}
                    fill="none"
                    stroke="#059669"
                    strokeWidth={3}
                  />

                  {/* Scénario Continuité Pédagogique */}
                  <path
                    d={projGeom.simContinuitePath}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth={2.5}
                  />

                  {projection.trajectory.map(pt => {
                    const x = projGeom.xScale(pt.annee);
                    const ySim = projGeom.yScale(pt.simulatedReussite);
                    const yCont = projGeom.yScale(pt.simulatedContinuite);
                    return (
                      <g key={pt.annee}>
                        <text
                          x={x}
                          y={projGeom.innerH + 22}
                          textAnchor="middle"
                          className="text-[11px] font-bold fill-slate-700 dark:fill-slate-300 font-mono"
                        >
                          {pt.annee}
                        </text>
                        <circle cx={x} cy={ySim} r={4.5} fill="#059669" stroke="#FFFFFF" strokeWidth={1.5} />
                        <text
                          x={x}
                          y={ySim - 9}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-emerald-700 dark:fill-emerald-300 font-mono"
                        >
                          {pt.simulatedReussite}%
                        </text>
                        <circle cx={x} cy={yCont} r={4} fill="#D97706" stroke="#FFFFFF" strokeWidth={1.5} />
                        <text
                          x={x}
                          y={yCont - 8}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-amber-700 dark:fill-amber-300 font-mono"
                        >
                          {pt.simulatedContinuite}%
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-emerald-600 inline-block" /> Résultats Simulés
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-amber-600 inline-block" /> Continuité Pédag.
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-500 inline-block" /> Tendanciel
                </span>
              </div>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                Élasticité : +{projection.elasticiteBudgetReussite} pts / +10k FCFA · +{Math.abs(projection.elasticiteStrReussite)} pts / -5 STR
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
