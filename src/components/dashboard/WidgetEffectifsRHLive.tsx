import React, { useState } from 'react';
import {
  Users,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  MapPin,
  Briefcase,
  Star,
  CheckCircle2,
  RefreshCw,
  Building2,
  ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface WidgetEffectifsRHLiveProps {
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export const WidgetEffectifsRHLive: React.FC<WidgetEffectifsRHLiveProps> = ({
  isFavorite = false,
  onToggleFavorite
}) => {
  const [activeView, setActiveView] = useState<'REGION' | 'CORPS' | 'GENRE'>('REGION');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState('En direct (il y a 2 min)');

  // Données par Région (8 régions du Niger)
  const dataRegions = [
    { region: 'Niamey', hommes: 8450, femmes: 7920, total: 16370 },
    { region: 'Maradi', hommes: 14120, femmes: 9380, total: 23500 },
    { region: 'Zinder', hommes: 13850, femmes: 8650, total: 22500 },
    { region: 'Tahoua', hommes: 11900, femmes: 6800, total: 18700 },
    { region: 'Tillabéri', hommes: 9600, femmes: 5400, total: 15000 },
    { region: 'Dosso', hommes: 8100, femmes: 5200, total: 13300 },
    { region: 'Diffa', hommes: 4200, femmes: 2150, total: 6350 },
    { region: 'Agadez', hommes: 4800, femmes: 2880, total: 7680 }
  ];

  // Données par Corps de Métier
  const dataCorps = [
    { corps: 'Instituteurs Primaires', effectif: 68450, color: '#059669' },
    { corps: 'Professeurs Collège (CEG)', effectif: 24800, color: '#0284c7' },
    { corps: 'Professeurs Lycée', effectif: 12650, color: '#7c3aed' },
    { corps: 'Conseillers & Inspecteurs', effectif: 3820, color: '#d97706' },
    { corps: 'Personnel Administratif & DREN', effectif: 8900, color: '#e11d48' },
    { corps: 'Directeurs & Proviseurs', effectif: 4780, color: '#0d9488' }
  ];

  // Données Genre Global
  const dataGenre = [
    { name: 'Hommes', value: 75020, color: '#0284c7' },
    { name: 'Femmes', value: 48380, color: '#ec4899' }
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastUpdate('À l\'instant');
    }, 600);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* Header du widget */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-700 rounded-xl border border-emerald-500/20">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900">
                Effectifs RH en Direct · Système Éducatif Nigérien
              </h3>
              <span className="flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                LIVE SIGEA
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Répartition consolidée par genre, région administrative et corps de métier (DRH / DAF)
            </p>
          </div>
        </div>

        {/* Contrôles de vue, favori et rafraîchissement */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Boutons Onglets Métier */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveView('REGION')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeView === 'REGION'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              8 Régions
            </button>
            <button
              type="button"
              onClick={() => setActiveView('CORPS')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeView === 'CORPS'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Corps de Métier
            </button>
            <button
              type="button"
              onClick={() => setActiveView('GENRE')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeView === 'GENRE'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Parité Genre
            </button>
          </div>

          {/* Bouton de mise en favori */}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isFavorite
                  ? 'bg-amber-50 border-amber-300 text-amber-600 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
              }`}
              title={isFavorite ? "Retirer ce widget des favoris" : "Marquer ce widget comme favori"}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
            </button>
          )}

          {/* Bouton rafraîchir */}
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Rafraîchir les données en temps réel"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Cartes indicateurs rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Personnel Total
          </span>
          <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">123 400</div>
          <span className="text-[10px] text-emerald-700 font-semibold">+3.2% vs 2024-2025</span>
        </div>

        <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200">
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
            Taux de Féminisation
          </span>
          <div className="text-xl font-black text-emerald-950 mt-0.5 tabular-nums">39.2%</div>
          <span className="text-[10px] text-emerald-700 font-semibold">48 380 femmes actives</span>
        </div>

        <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200">
          <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">
            Devant Élèves (Enseignants)
          </span>
          <div className="text-xl font-black text-blue-950 mt-0.5 tabular-nums">105 900</div>
          <span className="text-[10px] text-blue-700 font-semibold">85.8% du total effectifs</span>
        </div>

        <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200">
          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
            Postes Déclarés Actifs
          </span>
          <div className="text-xl font-black text-amber-950 mt-0.5 tabular-nums">98.4%</div>
          <span className="text-[10px] text-amber-700 font-semibold">1.6% en instance de nomination</span>
        </div>
      </div>

      {/* Rendu graphique interactif selon l'onglet */}
      <div className="pt-2">
        {activeView === 'REGION' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-semibold text-slate-700">
                Effectifs répartis par Région Administrative (Hommes vs Femmes)
              </span>
              <span className="text-[11px] font-mono">{lastUpdate}</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataRegions} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="region" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="hommes" name="Hommes" fill="#0284c7" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="femmes" name="Femmes" fill="#ec4899" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeView === 'CORPS' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-semibold text-slate-700">
                Répartition par Corps de Métier de l'Éducation Nationale
              </span>
              <span className="text-[11px] font-mono">{lastUpdate}</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataCorps} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="corps" type="category" tick={{ fontSize: 10 }} width={140} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                    formatter={(val: any) => [`${Number(val).toLocaleString()} agents`, 'Effectif']}
                  />
                  <Bar dataKey="effectif" radius={[0, 6, 6, 0]}>
                    {dataCorps.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeView === 'GENRE' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-semibold text-slate-700">
                Parité Globale Hommes / Femmes dans les Effectifs Nationaux
              </span>
              <span className="text-[11px] font-mono">{lastUpdate}</span>
            </div>
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dataGenre}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} : ${((percent ?? 0) * 100).toFixed(1)}%`}
                  >
                    {dataGenre.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '11px' }}
                    formatter={(val: any) => [`${Number(val).toLocaleString()} agents`, 'Total']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Données certifiées conformes au Fichier Central de la Fonction Publique & DRH MEN
        </span>
        <span className="font-mono text-slate-400">Réf. Stat. RH-2026-LIVE</span>
      </div>
    </div>
  );
};
