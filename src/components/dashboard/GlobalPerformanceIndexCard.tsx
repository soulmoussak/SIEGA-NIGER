import React, { useMemo, useState } from 'react';
import {
  Layers,
  TrendingUp,
  DollarSign,
  Users,
  GraduationCap,
  ArrowUpRight,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { CrossModuleAnalyticsService } from '../../services/crossModuleAnalyticsService';
import { ActiveModuleId } from '../layout/Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';

interface GlobalPerformanceIndexCardProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  compact?: boolean;
}

type WeightPresetKey = 'BALANCED' | 'PEDAGOGIE_FOCUS' | 'RH_FINANCE_URGENCE';

const WEIGHT_PRESETS: Record<
  WeightPresetKey,
  { label: string; short: string; weights: { finance: number; rh: number; pedagogie: number } }
> = {
  BALANCED: {
    label: 'Pondération Standard (30 / 35 / 35)',
    short: 'Standard 30/35/35',
    weights: { finance: 30, rh: 35, pedagogie: 35 }
  },
  PEDAGOGIE_FOCUS: {
    label: 'Priorité Apprentissages (20 / 30 / 50)',
    short: 'Pédagogie 50%',
    weights: { finance: 20, rh: 30, pedagogie: 50 }
  },
  RH_FINANCE_URGENCE: {
    label: 'Redressement Moyens & Staffing (35 / 40 / 25)',
    short: 'Moyens 75%',
    weights: { finance: 35, rh: 40, pedagogie: 25 }
  }
};

export const GlobalPerformanceIndexCard: React.FC<GlobalPerformanceIndexCardProps> = ({
  onNavigateToModule,
  compact = false
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [presetKey, setPresetKey] = useState<WeightPresetKey>('BALANCED');
  const [showTrendChart, setShowTrendChart] = useState<boolean>(!compact);

  const snapshot = useMemo(() => {
    return CrossModuleAnalyticsService.getGlobalPerformanceSnapshot(
      WEIGHT_PRESETS[presetKey].weights
    );
  }, [presetKey]);

  const statusTone =
    snapshot.statutGlobal === 'TRAJECTOIRE_OPTIMALE'
      ? {
          badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
          bar: 'bg-emerald-600',
          text: 'text-emerald-700 dark:text-emerald-400',
          label: 'Trajectoire Optimale'
        }
      : snapshot.statutGlobal === 'PILOTAGE_SOUS_VIGILANCE'
        ? {
            badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800',
            bar: 'bg-amber-500',
            text: 'text-amber-700 dark:text-amber-400',
            label: 'Pilotage sous Vigilance'
          }
        : {
            badge: 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800',
            bar: 'bg-rose-600',
            text: 'text-rose-700 dark:text-rose-400',
            label: 'Intervention Requise'
          };

  const getPillarIcon = (id: 'FINANCE' | 'RH' | 'PEDAGOGIE') => {
    if (id === 'FINANCE') return <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
    if (id === 'RH') return <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
    return <GraduationCap className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
  };

  return (
    <section
      aria-label="Performance Globale Transversale Finance RH Pédagogie"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 shadow-xs space-y-4"
    >
      {/* En-tête Exécutif Unifié */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Performance Globale Transversale (Finance × RH × Pédagogie)
              </h3>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${statusTone.badge}`}>
                {statusTone.label}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {snapshot.synergieInterModules}
            </p>
          </div>
        </div>

        {/* Sélecteur de pondération analytique */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ml-1.5 mr-0.5 shrink-0" />
            {(Object.keys(WEIGHT_PRESETS) as WeightPresetKey[]).map(key => (
              <button
                key={key}
                type="button"
                onClick={() => setPresetKey(key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  presetKey === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs border border-slate-200 dark:border-slate-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={WEIGHT_PRESETS[key].label}
              >
                {WEIGHT_PRESETS[key].short}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowTrendChart(prev => !prev)}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
          >
            {showTrendChart ? 'Masquer Courbe 5 ans' : 'Courbe 5 ans'}
          </button>
        </div>
      </div>

      {/* Corps : Score Exécutif Unique + 3 Piliers Agrégés */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* Colonne 1 : Indicateur Unique de Performance Globale */}
        <div className="xl:col-span-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Indice Composite MEN
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
                {snapshot.scoreGlobal}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400 tabular-nums">/ 100</span>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`inline-flex items-center gap-1 text-xs font-bold tabular-nums ${statusTone.text}`}>
                <TrendingUp className="w-3.5 h-3.5" />
                {snapshot.deltaVsN1 >= 0 ? `+${snapshot.deltaVsN1}` : snapshot.deltaVsN1} pts vs N-1
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                · Cible {snapshot.cibleNationale}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${statusTone.bar}`}
                style={{ width: `${Math.min(100, snapshot.scoreGlobal)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
              <strong className="text-slate-800 dark:text-slate-100">Arbitrage prioritaire :</strong>{' '}
              {snapshot.recommandationPrioritaire}
            </p>
          </div>
        </div>

        {/* Colonne 2 : 3 Piliers Agrégés (Finance, RH, Pédagogie) */}
        <div className="xl:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-3">
          {snapshot.pillars.map(pillar => {
            const pColor =
              pillar.statut === 'PERFORMANT'
                ? 'bg-emerald-600'
                : pillar.statut === 'VIGILANCE'
                  ? 'bg-amber-500'
                  : 'bg-rose-600';

            return (
              <div
                key={pillar.id}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2.5 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                        {getPillarIcon(pillar.id)}
                      </div>
                      <span className="text-xs font-black text-slate-900 dark:text-slate-100 truncate">
                        {pillar.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      Poids {pillar.weightPct}%
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between mt-2.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                        {pillar.score}%
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {pillar.deltaN1 >= 0 ? `+${pillar.deltaN1}` : pillar.deltaN1} pts
                      </span>
                    </div>
                    {onNavigateToModule && (
                      <button
                        type="button"
                        onClick={() => onNavigateToModule(pillar.targetModuleId as ActiveModuleId)}
                        className="text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>Module</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden mt-1.5">
                    <div
                      className={`h-full rounded-full ${pColor}`}
                      style={{ width: `${Math.min(100, pillar.score)}%` }}
                    />
                  </div>
                </div>

                {/* Sous-indicateurs vérifiés */}
                <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-700/80">
                  {pillar.subMetrics.map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11px] gap-2">
                      <span className="text-slate-600 dark:text-slate-300 truncate flex items-center gap-1">
                        {m.ok ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                        )}
                        <span className="truncate">{m.label}</span>
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 shrink-0 tabular-nums">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trajectoire Pluriannuelle Transversale (2022 - 2027) */}
      {showTrendChart && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Trajectoire Historique de Performance Globale vs Piliers (2022–2027)
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-900 dark:bg-white inline-block" />
                Performance Globale
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                Finance
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                RH
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                Pédagogie
              </span>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={snapshot.historiqueTendances} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#e2e8f0'} />
                <XAxis
                  dataKey="periode"
                  tick={{ fontSize: 11, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                />
                <YAxis
                  domain={[60, 100]}
                  tick={{ fontSize: 11, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                    borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: isDarkMode ? '#f8fafc' : '#0f172a'
                  }}
                />
                <ReferenceLine
                  y={snapshot.cibleNationale}
                  stroke="#059669"
                  strokeDasharray="4 4"
                  label={{
                    value: `Cible ${snapshot.cibleNationale}`,
                    position: 'insideTopRight',
                    fill: '#059669',
                    fontSize: 10
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="performanceGlobale"
                  name="Performance Globale"
                  stroke={isDarkMode ? '#f8fafc' : '#0f172a'}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="finance"
                  name="Finance LOLF"
                  stroke="#10b981"
                  strokeWidth={1.8}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="rh"
                  name="RH"
                  stroke="#3b82f6"
                  strokeWidth={1.8}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="pedagogie"
                  name="Pédagogie"
                  stroke="#f59e0b"
                  strokeWidth={1.8}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
};
