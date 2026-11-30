import React, { useState } from 'react';
import {
  TrendingUp,
  BarChart3,
  Calendar,
  Layers,
  MapPin,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  AreaChart
} from 'recharts';

export const EvolutionEffectifs5AnsRecharts: React.FC = () => {
  const [selectedCycle, setSelectedCycle] = useState<'GLOBAL' | 'PRIMAIRE' | 'COLLEGE' | 'LYCEE'>('GLOBAL');
  const [displayMode, setDisplayMode] = useState<'AREAS' | 'LINES'>('AREAS');

  // Données historiques des effectifs scolaires par région de 2022 à 2026
  const data5Ans = [
    {
      annee: '2022',
      Niamey: 342000,
      Maradi: 712000,
      Zinder: 698000,
      Tahoua: 565000,
      Tillaberi: 489000,
      Dosso: 425000,
      Diffa: 148000,
      Agadez: 168000,
      totalNational: 3547000
    },
    {
      annee: '2023',
      Niamey: 356000,
      Maradi: 745000,
      Zinder: 730000,
      Tahoua: 590000,
      Tillaberi: 508000,
      Dosso: 442000,
      Diffa: 154000,
      Agadez: 175000,
      totalNational: 3700000
    },
    {
      annee: '2024',
      Niamey: 372000,
      Maradi: 782000,
      Zinder: 765000,
      Tahoua: 618000,
      Tillaberi: 528000,
      Dosso: 460000,
      Diffa: 161000,
      Agadez: 184000,
      totalNational: 3870000
    },
    {
      annee: '2025',
      Niamey: 390000,
      Maradi: 822000,
      Zinder: 804000,
      Tahoua: 648000,
      Tillaberi: 550000,
      Dosso: 479000,
      Diffa: 169000,
      Agadez: 192000,
      totalNational: 4054000
    },
    {
      annee: '2026 (En cours)',
      Niamey: 408000,
      Maradi: 864000,
      Zinder: 845000,
      Tahoua: 681000,
      Tillaberi: 574000,
      Dosso: 498000,
      Diffa: 178000,
      Agadez: 202000,
      totalNational: 4250000
    }
  ];

  // Couleurs distinctes pour chaque région administrative
  const regionColors: Record<string, string> = {
    Maradi: '#059669', // Émeraude (la plus peuplée)
    Zinder: '#0284c7', // Bleu ciel
    Tahoua: '#d97706', // Ocre / Ambre
    Tillaberi: '#dc2626', // Rouge
    Dosso: '#7c3aed', // Violet
    Niamey: '#4f46e5', // Indigo
    Agadez: '#ea580c', // Orange
    Diffa: '#0891b2' // Cyan
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-200">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900">
                Courbes d'Évolution des Effectifs Scolaires par Région (5 Dernières Années : 2022 - 2026)
              </h3>
              <span className="text-[10px] font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                Recharts Multi-Séries
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Analyse prospective inter-régionale et dynamique démographique scolaire consolidée par la DEP
            </p>
          </div>
        </div>

        {/* Contrôles du graphique */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setSelectedCycle('GLOBAL')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCycle === 'GLOBAL' ? 'bg-white text-indigo-950 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Tous Cycles
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle('PRIMAIRE')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCycle === 'PRIMAIRE' ? 'bg-white text-indigo-950 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Primaire
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle('COLLEGE')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCycle === 'COLLEGE' ? 'bg-white text-indigo-950 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Collège
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle('LYCEE')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCycle === 'LYCEE' ? 'bg-white text-indigo-950 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Lycée
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDisplayMode(displayMode === 'AREAS' ? 'LINES' : 'AREAS')}
            className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            {displayMode === 'AREAS' ? 'Mode Lignes' : 'Mode Aires'}
          </button>
        </div>
      </div>

      {/* 4 KPIs de progression 5 ans */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200">
          <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider block">
            Effectif National 2026
          </span>
          <div className="text-xl font-black text-indigo-950 mt-0.5 tabular-nums">4 250 000</div>
          <span className="text-[10px] text-indigo-700 font-semibold flex items-center gap-1 mt-0.5">
            <ArrowUpRight className="w-3 h-3 text-indigo-600" /> +19.8% sur 5 ans (+703 000 élèves)
          </span>
        </div>

        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200">
          <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider block">
            1ère Région (Maradi)
          </span>
          <div className="text-xl font-black text-emerald-950 mt-0.5 tabular-nums">864 000</div>
          <span className="text-[10px] text-emerald-700 font-semibold">20.3% du total national</span>
        </div>

        <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
          <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
            Progression Zinder & Tahoua
          </span>
          <div className="text-xl font-black text-amber-950 mt-0.5 tabular-nums">+21.1%</div>
          <span className="text-[10px] text-amber-700 font-semibold">Forte demande en salles de classe</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
            Moyenne Nationale Annuelle
          </span>
          <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">+4.6% / an</div>
          <span className="text-[10px] text-slate-500 font-semibold">Pression démographique soutenue</span>
        </div>
      </div>

      {/* Graphique Recharts */}
      <div className="h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {displayMode === 'AREAS' ? (
            <AreaChart data={data5Ans} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                {Object.entries(regionColors).map(([region, color]) => (
                  <linearGradient key={`grad-${region}`} id={`grad-${region}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="annee" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                formatter={(val: any) => [`${Number(val).toLocaleString()} élèves`, '']}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {Object.entries(regionColors).map(([region, color]) => (
                <Area
                  key={region}
                  type="monotone"
                  dataKey={region}
                  stroke={color}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={`url(#grad-${region})`}
                />
              ))}
            </AreaChart>
          ) : (
            <LineChart data={data5Ans} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="annee" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                formatter={(val: any) => [`${Number(val).toLocaleString()} élèves`, '']}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {Object.entries(regionColors).map(([region, color]) => (
                <Line
                  key={region}
                  type="monotone"
                  dataKey={region}
                  stroke={color}
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Source : Annuaire Statistique National DEP / DSI SIGEA · Données consolidées 2022-2026
        </span>
        <span className="font-mono text-slate-400">TABLEAU_BORD_NATIONAL · V5.0</span>
      </div>
    </div>
  );
};
