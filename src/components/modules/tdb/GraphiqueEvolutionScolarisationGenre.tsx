// Composant de Visualisation Graphique Recharts
// Évolution Historique du Taux de Scolarisation par Genre au Niveau National (3 Dernières Années : 2023-2024, 2024-2025, 2025-2026)
// Conforme au Cadre Stratégique PEEF / PSEF, ODD4 et Politiques Genre du Ministère de l'Éducation Nationale du Niger

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import {
  TrendingUp,
  Users,
  Award,
  Sparkles,
  Layers,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  Calendar,
  Info,
  HeartHandshake
} from 'lucide-react';

export interface ScolarisationHistoriqueAnnee {
  annee: string;
  libelle: string;
  garcons: number;
  filles: number;
  global: number;
  ipg: number; // Indice de Parité Genre
  ecartPoints: number;
  primaireFilles: number;
  primaireGarcons: number;
  collegeFilles: number;
  collegeGarcons: number;
  lyceeFilles: number;
  lyceeGarcons: number;
}

export const DONNEES_HISTORIQUES_SCOLARISATION: ScolarisationHistoriqueAnnee[] = [
  {
    annee: '2023-2024',
    libelle: 'Année N-2 (2023-2024)',
    garcons: 76.2,
    filles: 64.8,
    global: 70.5,
    ipg: 0.85,
    ecartPoints: 11.4,
    primaireFilles: 69.4,
    primaireGarcons: 78.6,
    collegeFilles: 33.2,
    collegeGarcons: 42.1,
    lyceeFilles: 12.8,
    lyceeGarcons: 18.5
  },
  {
    annee: '2024-2025',
    libelle: 'Année N-1 (2024-2025)',
    garcons: 78.4,
    filles: 68.6,
    global: 73.5,
    ipg: 0.87,
    ecartPoints: 9.8,
    primaireFilles: 73.8,
    primaireGarcons: 80.9,
    collegeFilles: 37.5,
    collegeGarcons: 45.8,
    lyceeFilles: 15.3,
    lyceeGarcons: 21.4
  },
  {
    annee: '2025-2026',
    libelle: 'Année N (2025-2026)',
    garcons: 81.1,
    filles: 73.4,
    global: 77.2,
    ipg: 0.91,
    ecartPoints: 7.7,
    primaireFilles: 78.2,
    primaireGarcons: 83.5,
    collegeFilles: 41.5,
    collegeGarcons: 49.8,
    lyceeFilles: 18.2,
    lyceeGarcons: 24.6
  }
];

export const GraphiqueEvolutionScolarisationGenre: React.FC = () => {
  const [selectedVue, setSelectedVue] = useState<'GLOBAL_CHRONO' | 'PAR_CYCLE' | 'ECART_PARITE'>('GLOBAL_CHRONO');
  const [cycleFiltre, setCycleFiltre] = useState<'TOUS' | 'PRIMAIRE' | 'COLLEGE' | 'LYCEE'>('TOUS');

  // Données adaptées pour le cycle sélectionné
  const donneesAffichees = DONNEES_HISTORIQUES_SCOLARISATION.map(d => {
    if (cycleFiltre === 'PRIMAIRE') {
      return {
        ...d,
        garcons: d.primaireGarcons,
        filles: d.primaireFilles,
        global: +( (d.primaireGarcons + d.primaireFilles) / 2 ).toFixed(1),
        ipg: +(d.primaireFilles / d.primaireGarcons).toFixed(2),
        ecartPoints: +(d.primaireGarcons - d.primaireFilles).toFixed(1)
      };
    }
    if (cycleFiltre === 'COLLEGE') {
      return {
        ...d,
        garcons: d.collegeGarcons,
        filles: d.collegeFilles,
        global: +( (d.collegeGarcons + d.collegeFilles) / 2 ).toFixed(1),
        ipg: +(d.collegeFilles / d.collegeGarcons).toFixed(2),
        ecartPoints: +(d.collegeGarcons - d.collegeFilles).toFixed(1)
      };
    }
    if (cycleFiltre === 'LYCEE') {
      return {
        ...d,
        garcons: d.lyceeGarcons,
        filles: d.lyceeFilles,
        global: +( (d.lyceeGarcons + d.lyceeFilles) / 2 ).toFixed(1),
        ipg: +(d.lyceeFilles / d.lyceeGarcons).toFixed(2),
        ecartPoints: +(d.lyceeGarcons - d.lyceeFilles).toFixed(1)
      };
    }
    return d;
  });

  const derniereAnnee = DONNEES_HISTORIQUES_SCOLARISATION[2];
  const premiereAnnee = DONNEES_HISTORIQUES_SCOLARISATION[0];
  const progressionFilles3Ans = +(derniereAnnee.filles - premiereAnnee.filles).toFixed(1);
  const reductionEcart3Ans = +(premiereAnnee.ecartPoints - derniereAnnee.ecartPoints).toFixed(1);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
      {/* En-tête avec indicateurs clés et filtres de navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
              Indicateurs Clés PEEF · ODD 4.1
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Ministère de l'Éducation Nationale du Niger
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-700" />
            Évolution Historique du Taux de Scolarisation par Genre (3 Dernières Années)
          </h3>
          <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
            Suivi longitudinal national du Taux Brut de Scolarisation (TBS) désagrégé entre filles et garçons,
            évolution de l'Indice de Parité Genre (IPG) et réduction de l'écart territorial sur la période 2023-2026.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sélecteur de sous-vue graphique */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-700">
            <button
              onClick={() => setSelectedVue('GLOBAL_CHRONO')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedVue === 'GLOBAL_CHRONO'
                  ? 'bg-white text-purple-900 shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Évolution Globale
            </button>
            <button
              onClick={() => setSelectedVue('PAR_CYCLE')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedVue === 'PAR_CYCLE'
                  ? 'bg-white text-purple-900 shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Par Cycle Éducatif
            </button>
            <button
              onClick={() => setSelectedVue('ECART_PARITE')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedVue === 'ECART_PARITE'
                  ? 'bg-white text-purple-900 shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Écart & Indice Parité
            </button>
          </div>

          {/* Filtre par cycle */}
          <select
            value={cycleFiltre}
            onChange={(e) => setCycleFiltre(e.target.value as any)}
            className="p-1.5 border border-slate-200 rounded-xl text-xs font-bold bg-white text-slate-800"
          >
            <option value="TOUS">Tous Cycles Réunis (Global)</option>
            <option value="PRIMAIRE">Primaire Uniquement</option>
            <option value="COLLEGE">Collège (CEG)</option>
            <option value="LYCEE">Lycée (Secondaire)</option>
          </select>
        </div>
      </div>

      {/* Cartes KPI Synthétiques sur les 3 Ans */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-purple-700">TBS Filles 2026</span>
            <Users className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-950 mt-0.5">{derniereAnnee.filles}%</div>
          <div className="text-[10px] text-purple-700 font-bold flex items-center gap-1 mt-0.5">
            <ArrowUpRight className="w-3 h-3 text-emerald-600" />
            <span className="text-emerald-700">+{progressionFilles3Ans} pts</span> en 3 ans
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-blue-700">TBS Garçons 2026</span>
            <Users className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-950 mt-0.5">{derniereAnnee.garcons}%</div>
          <div className="text-[10px] text-blue-700 font-bold flex items-center gap-1 mt-0.5">
            <ArrowUpRight className="w-3 h-3 text-emerald-600" />
            <span className="text-emerald-700">+4.9 pts</span> en 3 ans
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-emerald-700">Indice Parité (IPG)</span>
            <Award className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-950 mt-0.5">{derniereAnnee.ipg}</div>
          <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
            0.85 (2024) ➔ 0.91 (2026)
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-amber-700">Rapprochement Genre</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-950 mt-0.5">{derniereAnnee.ecartPoints} pts</div>
          <div className="text-[10px] text-amber-800 font-bold mt-0.5">
            Écart réduit de -{reductionEcart3Ans} pts
          </div>
        </div>
      </div>

      {/* Rendu Graphique Recharts selon la vue sélectionnée */}
      <div className="p-4 rounded-xl bg-slate-50/50 border border-slate-200">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {selectedVue === 'GLOBAL_CHRONO' ? (
              <ComposedChart data={donneesAffichees} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                <defs>
                  <linearGradient id="fillesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9333ea" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#9333ea" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="garconsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="annee" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
                <YAxis domain={[50, 95]} tick={{ fill: '#475569', fontSize: 11 }} unit="%" />
                <Tooltip
                  formatter={(val: any, name: any) => [`${val}%`, name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <ReferenceLine y={85} stroke="#10b981" strokeDasharray="4 4" label={{ value: 'Cible Nationale 2027 (85%)', fill: '#059669', fontSize: 11, position: 'insideTopRight' }} />
                <Area type="monotone" dataKey="filles" name="Taux Filles (TBS)" stroke="#9333ea" strokeWidth={3} fill="url(#fillesGrad)" />
                <Area type="monotone" dataKey="garcons" name="Taux Garçons (TBS)" stroke="#2563eb" strokeWidth={3} fill="url(#garconsGrad)" />
                <Line type="monotone" dataKey="global" name="Moyenne Nationale" stroke="#059669" strokeWidth={2.5} strokeDasharray="5 5" dot={{ r: 5 }} />
              </ComposedChart>
            ) : selectedVue === 'PAR_CYCLE' ? (
              <ComposedChart data={DONNEES_HISTORIQUES_SCOLARISATION} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="annee" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
                <YAxis domain={[0, 90]} tick={{ fill: '#475569', fontSize: 11 }} unit="%" />
                <Tooltip
                  formatter={(val: any, name: any) => [`${val}%`, name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="primaireFilles" name="Primaire Filles" fill="#c084fc" radius={[4, 4, 0, 0]} />
                <Bar dataKey="primaireGarcons" name="Primaire Garçons" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collegeFilles" name="Collège Filles" fill="#9333ea" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collegeGarcons" name="Collège Garçons" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="global" name="Moyenne Tous Cycles" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
              </ComposedChart>
            ) : (
              <ComposedChart data={DONNEES_HISTORIQUES_SCOLARISATION} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="annee" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
                <YAxis yAxisId="left" domain={[0, 15]} tick={{ fill: '#d97706', fontSize: 11 }} unit=" pts" />
                <YAxis yAxisId="right" orientation="right" domain={[0.7, 1.05]} tick={{ fill: '#059669', fontSize: 11 }} />
                <Tooltip
                  formatter={(val: any, name: any) => [name.includes('Indice') ? val : `${val} pts`, name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar yAxisId="left" dataKey="ecartPoints" name="Écart Garçons - Filles (points)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="ipg" name="Indice Parité F/G (Cible = 1.0)" stroke="#10b981" strokeWidth={3} dot={{ r: 6 }} />
                <ReferenceLine yAxisId="right" y={1.0} stroke="#059669" strokeDasharray="3 3" label={{ value: 'Parité Parfaite (1.00)', fill: '#059669', fontSize: 11 }} />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Synthèse Stratégique & Politiques Publiques d'Accompagnement */}
      <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200/80 space-y-2 text-xs">
        <div className="flex items-center gap-2 text-purple-900 font-bold">
          <HeartHandshake className="w-4 h-4 text-purple-700 shrink-0" />
          <span>Analyses Clés sur la Réduction de la Fracture de Genre (2023 - 2026) :</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-slate-700 pt-1">
          <div className="p-2.5 rounded-lg bg-white border border-purple-200/70 space-y-1">
            <span className="font-bold text-slate-900 block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Bond Remarquable des Filles (+8.6%)
            </span>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Le taux chez les filles est passé de 64.8% à 73.4%, sous l'impulsion directe des bourses scolaires de maintien UNICEF et des cantines scolaires PAM.
            </p>
          </div>

          <div className="p-2.5 rounded-lg bg-white border border-purple-200/70 space-y-1">
            <span className="font-bold text-slate-900 block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Resserrement de l'Écart (-3.7 pts)
            </span>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Le fossé entre garçons et filles s'est réduit de 11.4 points en 2023 à 7.7 points en 2026. L'Indice de Parité atteint 0.91, proche de la cible républicaine 1.00.
            </p>
          </div>

          <div className="p-2.5 rounded-lg bg-white border border-purple-200/70 space-y-1">
            <span className="font-bold text-slate-900 block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Priorité Collèges de Proximité
            </span>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Le goulot d'étranglement historique CM2 / 6ème s'atténue avec 41.5% de taux d'accès des filles au collège en 2026 contre 33.2% en 2023.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
