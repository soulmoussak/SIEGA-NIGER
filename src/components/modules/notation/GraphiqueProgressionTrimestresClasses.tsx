import React, { useState } from 'react';
import {
  TrendingUp,
  BarChart3,
  Calendar,
  Layers,
  GraduationCap,
  Award,
  Sparkles,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  Users
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';

export const GraphiqueProgressionTrimestresClasses: React.FC = () => {
  const [viewType, setViewType] = useState<'CLASSES' | 'DISCIPLINES'>('CLASSES');
  const [chartType, setChartType] = useState<'LINES' | 'BARS'>('LINES');

  // Données de progression moyenne par trimestre pour chaque classe
  const dataClasses = [
    { trimestre: 'Trimestre 1', '6ème A': 11.8, '6ème B': 10.9, '5ème A': 11.2, '4ème A': 12.1, '3ème A': 13.2, '3ème B': 11.5, moyenneEtab: 11.78 },
    { trimestre: 'Trimestre 2', '6ème A': 12.4, '6ème B': 11.6, '5ème A': 12.0, '4ème A': 12.8, '3ème A': 14.1, '3ème B': 12.3, moyenneEtab: 12.53 },
    { trimestre: 'Trimestre 3', '6ème A': 13.1, '6ème B': 12.2, '5ème A': 12.8, '4ème A': 13.5, '3ème A': 14.8, '3ème B': 13.0, moyenneEtab: 13.23 }
  ];

  // Données de progression par discipline
  const dataDisciplines = [
    { trimestre: 'Trimestre 1', 'Mathématiques': 11.2, 'Français': 12.4, 'SVT': 12.8, 'Histoire-Géo': 13.1, 'Physique-Chimie': 10.8 },
    { trimestre: 'Trimestre 2', 'Mathématiques': 12.1, 'Français': 12.9, 'SVT': 13.4, 'Histoire-Géo': 13.6, 'Physique-Chimie': 11.7 },
    { trimestre: 'Trimestre 3', 'Mathématiques': 13.0, 'Français': 13.5, 'SVT': 14.0, 'Histoire-Géo': 14.2, 'Physique-Chimie': 12.5 }
  ];

  const classColors: Record<string, string> = {
    '6ème A': '#059669', // Émeraude
    '6ème B': '#0284c7', // Bleu ciel
    '5ème A': '#d97706', // Ambre
    '4ème A': '#7c3aed', // Violet
    '3ème A': '#4f46e5', // Indigo
    '3ème B': '#ec4899'  // Rose
  };

  const disciplineColors: Record<string, string> = {
    'Mathématiques': '#0284c7',
    'Français': '#059669',
    'SVT': '#10b981',
    'Histoire-Géo': '#d97706',
    'Physique-Chimie': '#7c3aed'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-700 rounded-xl border border-emerald-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900">
                Progression des Résultats Moyens par Trimestre (Graphiques Recharts)
              </h3>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-mono">
                Comparateur de Classes
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Visualisation comparative des performances globales entre le 1er, 2ème et 3ème trimestre
            </p>
          </div>
        </div>

        {/* Contrôles d'affichage */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setViewType('CLASSES')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewType === 'CLASSES' ? 'bg-white text-emerald-950 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Par Classe
            </button>
            <button
              type="button"
              onClick={() => setViewType('DISCIPLINES')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewType === 'DISCIPLINES' ? 'bg-white text-emerald-950 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Par Discipline
            </button>
          </div>

          <button
            type="button"
            onClick={() => setChartType(chartType === 'LINES' ? 'BARS' : 'LINES')}
            className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            {chartType === 'LINES' ? 'Mode Barres' : 'Mode Courbes'}
          </button>
        </div>
      </div>

      {/* 4 KPIs de synthèse pédagogique */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200">
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
            Moyenne Établissement T3
          </span>
          <div className="text-xl font-black text-emerald-950 mt-0.5 tabular-nums">13.23 / 20</div>
          <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> +1.45 pt vs T1 (11.78)
          </span>
        </div>

        <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200">
          <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider block">
            Classe en Tête (3ème A)
          </span>
          <div className="text-xl font-black text-indigo-950 mt-0.5 tabular-nums">14.80 / 20</div>
          <span className="text-[10px] text-indigo-700 font-semibold">Taux de réussite examens 94%</span>
        </div>

        <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
          <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
            Plus Forte Progression
          </span>
          <div className="text-xl font-black text-amber-950 mt-0.5 tabular-nums">3ème B (+1.50)</div>
          <span className="text-[10px] text-amber-700 font-semibold">Rattrapage réussi en sciences</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
            Seuil d'Admission Minimal
          </span>
          <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">10.00 / 20</div>
          <span className="text-[10px] text-emerald-700 font-semibold">100% classes au-dessus du seuil</span>
        </div>
      </div>

      {/* Rendu graphique Recharts */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {viewType === 'CLASSES' ? (
            chartType === 'LINES' ? (
              <LineChart data={dataClasses} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="trimestre" tick={{ fontSize: 11 }} />
                <YAxis domain={[9, 16]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any) => [`${Number(val).toFixed(2)} / 20`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <ReferenceLine y={10} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Seuil 10/20', fill: '#ef4444', fontSize: 10 }} />
                <ReferenceLine y={12} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Objectif 12/20', fill: '#f59e0b', fontSize: 10 }} />
                {Object.entries(classColors).map(([cls, color]) => (
                  <Line
                    key={cls}
                    type="monotone"
                    dataKey={cls}
                    stroke={color}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            ) : (
              <BarChart data={dataClasses} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="trimestre" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 18]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any) => [`${Number(val).toFixed(2)} / 20`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {Object.entries(classColors).map(([cls, color]) => (
                  <Bar key={cls} dataKey={cls} fill={color} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            )
          ) : (
            chartType === 'LINES' ? (
              <LineChart data={dataDisciplines} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="trimestre" tick={{ fontSize: 11 }} />
                <YAxis domain={[9, 16]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any) => [`${Number(val).toFixed(2)} / 20`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {Object.entries(disciplineColors).map(([disc, color]) => (
                  <Line
                    key={disc}
                    type="monotone"
                    dataKey={disc}
                    stroke={color}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            ) : (
              <BarChart data={dataDisciplines} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="trimestre" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 18]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any) => [`${Number(val).toFixed(2)} / 20`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {Object.entries(disciplineColors).map(([disc, color]) => (
                  <Bar key={disc} dataKey={disc} fill={color} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            )
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
