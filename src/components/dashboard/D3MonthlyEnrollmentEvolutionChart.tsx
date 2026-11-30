import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { Calendar, Target, TrendingUp } from 'lucide-react';
import { StrategicProspectiveService } from '../../services/strategicProspectiveService';
import { CrossModuleAnalyticsService } from '../../services/crossModuleAnalyticsService';

type EnrollmentMetricMode = 'global' | 'filles' | 'garcons';
type PlanningCycleView = '2025-2026' | '2026-2027';

interface MonthlyRegionPoint {
  monthIndex: number;
  month: string;
  rate: number;
  target: number;
}

interface RegionTrajectorySeries {
  code: string;
  region: string;
  color: string;
  baselineTbs: number;
  targetTbs: number;
  currentMonthRate: number;
  monthlyPoints: MonthlyRegionPoint[];
}

const ACADEMIC_MONTHS = [
  'Oct',
  'Nov',
  'Déc',
  'Jan',
  'Fév',
  'Mar',
  'Avr',
  'Mai',
  'Jun',
  'Jul',
  'Aoû',
  'Sep'
];

const REGION_BASELINES: Record<
  string,
  { global: number; filles: number; garcons: number; target2027: number; color: string }
> = {
  Niamey: { global: 92.4, filles: 91.2, garcons: 93.6, target2027: 95.0, color: '#0D8738' },
  Agadez: { global: 84.1, filles: 80.5, garcons: 87.7, target2027: 88.0, color: '#0284C7' },
  Dosso: { global: 81.8, filles: 78.4, garcons: 85.2, target2027: 86.0, color: '#16A34A' },
  Maradi: { global: 78.3, filles: 73.1, garcons: 83.5, target2027: 84.0, color: '#D97706' },
  Tahoua: { global: 76.5, filles: 71.0, garcons: 82.0, target2027: 83.0, color: '#7C3AED' },
  Tillabéri: { global: 73.9, filles: 69.5, garcons: 78.3, target2027: 81.5, color: '#E05A10' },
  Zinder: { global: 72.1, filles: 66.8, garcons: 77.4, target2027: 80.0, color: '#DB2777' },
  Diffa: { global: 66.4, filles: 61.9, garcons: 70.9, target2027: 77.5, color: '#DC2626' }
};

// Profil saisonnier réaliste de scolarisation au Niger (rentrée d'octobre, consolidation Nov-Fév, saison chaude/travaux Mar-Jun, préparation rentrée)
const SEASONAL_CURVE_DELTAS = [-2.6, -1.3, -0.4, 0.2, 0.7, 0.9, 0.5, 0.0, -0.6, -1.1, -0.7, 0.3];

export const D3MonthlyEnrollmentEvolutionChart: React.FC = () => {
  const [metricMode, setMetricMode] = useState<EnrollmentMetricMode>('global');
  const [planningCycle, setPlanningCycle] = useState<PlanningCycleView>('2026-2027');
  const [selectedRegions, setSelectedRegions] = useState<string[]>([
    'Niamey',
    'Dosso',
    'Maradi',
    'Tillabéri',
    'Diffa'
  ]);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const strategicData = useMemo(() => {
    const indicators = StrategicProspectiveService.getIndicateursNationaux();
    const projections = StrategicProspectiveService.getProjectionsProspective();
    const tbsInd = indicators.find((i) => i.id === 'IND-PSEF-01');
    const scorecards = CrossModuleAnalyticsService.getRegionalPlanningScorecards();
    return { tbsInd, projections, scorecards };
  }, []);

  const seriesList: RegionTrajectorySeries[] = useMemo(() => {
    const yearShift = planningCycle === '2026-2027' ? 2.4 : 0;

    return strategicData.scorecards.map((sc) => {
      const cfg = REGION_BASELINES[sc.region] || {
        global: 76.0,
        filles: 72.0,
        garcons: 80.0,
        target2027: 83.0,
        color: '#0D8738'
      };
      const baseVal =
        (metricMode === 'filles'
          ? cfg.filles
          : metricMode === 'garcons'
            ? cfg.garcons
            : cfg.global) + yearShift;

      const presenceFactor = (sc.tauxPresencePct - 90) * 0.12;
      const targetEnd =
        metricMode === 'filles'
          ? cfg.target2027 - 1.5
          : metricMode === 'garcons'
            ? cfg.target2027 + 1.5
            : cfg.target2027;

      const monthlyPoints: MonthlyRegionPoint[] = ACADEMIC_MONTHS.map((month, idx) => {
        const trendStep = (idx / 11) * (yearShift > 0 ? 2.1 : 1.4);
        const rate = Number(
          Math.min(
            99.2,
            Math.max(52.0, baseVal + SEASONAL_CURVE_DELTAS[idx] + trendStep + presenceFactor)
          ).toFixed(1)
        );
        const target = Number(
          (targetEnd - (1 - idx / 11) * 2.2).toFixed(1)
        );
        return { monthIndex: idx, month, rate, target };
      });

      return {
        code: sc.code,
        region: sc.region,
        color: cfg.color,
        baselineTbs: Number(baseVal.toFixed(1)),
        targetTbs: Number(targetEnd.toFixed(1)),
        currentMonthRate: monthlyPoints[monthlyPoints.length - 1].rate,
        monthlyPoints
      };
    });
  }, [strategicData.scorecards, metricMode, planningCycle]);

  const activeSeries = useMemo(
    () => seriesList.filter((s) => selectedRegions.includes(s.region)),
    [seriesList, selectedRegions]
  );

  // Trajectoire cible nationale issue de StrategicProspectiveService
  const nationalTargetLine = useMemo(() => {
    const startVal = strategicData.tbsInd?.valeurReference2024 ?? 73.2;
    const midVal = strategicData.tbsInd?.valeurActuelle2026 ?? 79.8;
    const endVal = strategicData.tbsInd?.cible2028 ?? 86.0;
    const anchor = planningCycle === '2026-2027' ? (midVal + endVal) / 2 : midVal;
    const startAnchor = planningCycle === '2026-2027' ? midVal - 1.2 : startVal + 2.5;

    return ACADEMIC_MONTHS.map((month, idx) => ({
      monthIndex: idx,
      month,
      value: Number((startAnchor + (idx / 11) * (anchor - startAnchor)).toFixed(1))
    }));
  }, [strategicData.tbsInd, planningCycle]);

  const toggleRegion = (regionName: string) => {
    setSelectedRegions((prev) => {
      if (prev.includes(regionName)) {
        return prev.length > 1 ? prev.filter((r) => r !== regionName) : prev;
      }
      return [...prev, regionName];
    });
  };

  // Géométrie D3 SVG responsive
  const width = 760;
  const height = 310;
  const margin = { top: 20, right: 24, bottom: 34, left: 46 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const { xScale, yScale, yTicks, lineGen, areaGen, targetPath } = useMemo(() => {
    const allValues = [
      ...activeSeries.flatMap((s) => s.monthlyPoints.map((p) => p.rate)),
      ...nationalTargetLine.map((t) => t.value)
    ];
    const minVal = Math.max(45, Math.floor(((d3.min(allValues) ?? 60) - 4) / 5) * 5);
    const maxVal = Math.min(100, Math.ceil(((d3.max(allValues) ?? 96) + 3) / 5) * 5);

    const x = d3
      .scalePoint<string>()
      .domain(ACADEMIC_MONTHS)
      .range([0, innerW])
      .padding(0.2);

    const y = d3.scaleLinear().domain([minVal, maxVal]).range([innerH, 0]);
    const ticks = y.ticks(5);

    const lGen = d3
      .line<MonthlyRegionPoint>()
      .x((d) => x(d.month) ?? 0)
      .y((d) => y(d.rate))
      .curve(d3.curveMonotoneX);

    const aGen = d3
      .area<MonthlyRegionPoint>()
      .x((d) => x(d.month) ?? 0)
      .y0(innerH)
      .y1((d) => y(d.rate))
      .curve(d3.curveMonotoneX);

    const tGen = d3
      .line<{ month: string; value: number }>()
      .x((d) => x(d.month) ?? 0)
      .y((d) => y(d.value))
      .curve(d3.curveMonotoneX);

    return {
      xScale: x,
      yScale: y,
      yTicks: ticks,
      lineGen: lGen,
      areaGen: aGen,
      targetPath: tGen(nationalTargetLine) || ''
    };
  }, [activeSeries, nationalTargetLine, innerW, innerH]);

  const hoveredMonth = hoveredMonthIdx !== null ? ACADEMIC_MONTHS[hoveredMonthIdx] : null;
  const hoveredX = hoveredMonth ? (xScale(hoveredMonth) ?? 0) : 0;
  const tooltipW = 212;
  const tooltipX = Math.max(
    6,
    Math.min(innerW - tooltipW - 6, hoveredX > innerW * 0.62 ? hoveredX - tooltipW - 14 : hoveredX + 14)
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
      {/* En-tête + Sélecteurs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Modélisation D3.js · Planification Stratégique PSEF ({strategicData.tbsInd?.code || 'TBS-PRIM-NAT'})</span>
          </div>
          <h4 className="text-base font-black text-slate-900 dark:text-white">
            Évolution Mensuelle des Taux de Scolarisation par Région vs Cible PSEF (%)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Suivi mensuel sur les 12 mois du cycle académique (Octobre à Septembre) adossé aux cibles de planification stratégique ({strategicData.tbsInd?.valeurActuelle2026 ?? 79.8}% → cible {strategicData.tbsInd?.cible2028 ?? 86.0}%).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-[11px] font-bold">
            {(
              [
                { id: 'global', label: 'Global' },
                { id: 'filles', label: 'Filles' },
                { id: 'garcons', label: 'Garçons' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMetricMode(opt.id)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  metricMode === opt.id
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-[11px] font-bold tabular-nums">
            {(['2025-2026', '2026-2027'] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setPlanningCycle(yr)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1 ${
                  planningCycle === yr
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Calendar className="w-3 h-3" />
                <span>{yr}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sélecteur des 8 DRENs / Régions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
          Régions affichées :
        </span>
        {seriesList.map((s) => {
          const isActive = selectedRegions.includes(s.region);
          return (
            <button
              key={s.region}
              type="button"
              onClick={() => toggleRegion(s.region)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: isActive ? s.color : '#94A3B8' }}
              />
              <span>{s.region}</span>
              <span className="font-mono tabular-nums text-[10px] opacity-80">
                {s.currentMonthRate}%
              </span>
            </button>
          );
        })}
        <span className="ml-auto text-[11px] font-mono text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
          <span>Ligne pointillée : Trajectoire Cible PSEF</span>
        </span>
      </div>

      {/* Graphique D3.js Interactif */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[600px] select-none"
          role="img"
          aria-label="Graphique D3 évolution mensuelle des taux de scolarisation par région"
        >
          <g transform={`translate(${margin.left}, ${margin.top})`}>
            {/* Grille horizontale */}
            {yTicks.map((tick) => {
              const yPos = yScale(tick);
              return (
                <g key={tick}>
                  <line
                    x1={0}
                    x2={innerW}
                    y1={yPos}
                    y2={yPos}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={-8}
                    y={yPos + 4}
                    textAnchor="end"
                    fontSize={10}
                    fontFamily="monospace"
                    fill="#64748B"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* Axe X mois académiques */}
            {ACADEMIC_MONTHS.map((m) => {
              const xPos = xScale(m) ?? 0;
              return (
                <text
                  key={m}
                  x={xPos}
                  y={innerH + 20}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={600}
                  fill="#475569"
                >
                  {m}
                </text>
              );
            })}

            {/* Aire légère sous la série leader */}
            {activeSeries[0] && (
              <path
                d={areaGen(activeSeries[0].monthlyPoints) || ''}
                fill={activeSeries[0].color}
                fillOpacity={0.06}
              />
            )}

            {/* Trajectoire cible nationale PSEF (pointillée) */}
            <path
              d={targetPath}
              fill="none"
              stroke="#0F172A"
              strokeWidth={2}
              strokeDasharray="6 4"
              opacity={0.75}
            />

            {/* Courbes mensuelles par région */}
            {activeSeries.map((series) => (
              <g key={series.region}>
                <path
                  d={lineGen(series.monthlyPoints) || ''}
                  fill="none"
                  stroke={series.color}
                  strokeWidth={2.3}
                />
                {series.monthlyPoints.map((pt) => (
                  <circle
                    key={`${series.region}-${pt.month}`}
                    cx={xScale(pt.month) ?? 0}
                    cy={yScale(pt.rate)}
                    r={hoveredMonthIdx === pt.monthIndex ? 4.5 : 2.6}
                    fill={series.color}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                  />
                ))}
              </g>
            ))}

            {/* Ligne verticale de survol */}
            {hoveredMonthIdx !== null && (
              <line
                x1={hoveredX}
                x2={hoveredX}
                y1={0}
                y2={innerH}
                stroke="#94A3B8"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
            )}

            {/* Zones de capture souris mensuelles */}
            {ACADEMIC_MONTHS.map((m, idx) => {
              const xPos = xScale(m) ?? 0;
              const colW = innerW / ACADEMIC_MONTHS.length;
              return (
                <rect
                  key={`hover-${m}`}
                  x={xPos - colW / 2}
                  y={0}
                  width={colW}
                  height={innerH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                />
              );
            })}

            {/* Infobulle SVG bornée */}
            {hoveredMonthIdx !== null && (
              <g transform={`translate(${tooltipX}, 8)`} pointerEvents="none">
                <rect
                  width={tooltipW}
                  height={42 + activeSeries.length * 16}
                  rx={8}
                  fill="#0F172A"
                  fillOpacity={0.94}
                  stroke="#334155"
                />
                <text x={10} y={18} fontSize={11} fontWeight={700} fill="#FFFFFF">
                  {hoveredMonth} · Cycle {planningCycle}
                </text>
                <text x={10} y={32} fontSize={10} fontFamily="monospace" fill="#FBBF24">
                  Cible PSEF : {nationalTargetLine[hoveredMonthIdx]?.value}%
                </text>
                {activeSeries.map((s, idx) => {
                  const val = s.monthlyPoints[hoveredMonthIdx]?.rate ?? 0;
                  return (
                    <g key={s.region} transform={`translate(10, ${48 + idx * 16})`}>
                      <rect x={0} y={-8} width={8} height={8} rx={2} fill={s.color} />
                      <text x={14} y={0} fontSize={10} fill="#E2E8F0">
                        {s.region}
                      </text>
                      <text
                        x={tooltipW - 20}
                        y={0}
                        textAnchor="end"
                        fontSize={10}
                        fontFamily="monospace"
                        fontWeight={700}
                        fill="#FFFFFF"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* Tableau compact d'alignement avec la planification stratégique */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        {seriesList.map((s) => {
          const gap = (s.currentMonthRate - s.targetTbs).toFixed(1);
          const isAhead = s.currentMonthRate >= s.targetTbs;
          return (
            <div
              key={s.code}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-0.5"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-800 dark:text-slate-200">
                <span className="truncate">{s.region}</span>
                <span className="w-2 h-2 rounded-xs shrink-0" style={{ backgroundColor: s.color }} />
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white font-mono tabular-nums">
                {s.currentMonthRate}%
              </div>
              <div
                className={`text-[10px] font-mono font-bold tabular-nums ${
                  isAhead ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                Cible {s.targetTbs}% ({Number(gap) >= 0 ? `+${gap}` : gap})
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
