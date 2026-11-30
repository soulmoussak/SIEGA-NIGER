import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  MapPin,
  Building,
  Users,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Filter,
  Download,
  Printer,
  Sparkles,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Search
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';

interface ModuleCouverturePostesBudgetairesProps {
  currentUser?: SIGEAUser;
}

export interface RegionPosteBudgetaireData {
  region: string;
  postesBudgetes: number;
  postesPourvus: number;
  deficit: number;
  tauxCouverture2026: number;
  // Prévisions 5 ans (taux de couverture en %)
  prevision2026: number;
  prevision2027: number;
  prevision2028: number;
  prevision2029: number;
  prevision2030: number;
  // Recrutements d'urgence ciblés
  recrutementsUrgents2026: number;
  besoinsPaillotes: number;
}

// Données officielles de couverture des postes budgétaires MEN Niger
export const DONNEES_COUVERTURE_REGIONS: RegionPosteBudgetaireData[] = [
  {
    region: 'Niamey',
    postesBudgetes: 7200,
    postesPourvus: 6980,
    deficit: 220,
    tauxCouverture2026: 96.9,
    prevision2026: 96.9,
    prevision2027: 98.2,
    prevision2028: 99.1,
    prevision2029: 99.7,
    prevision2030: 100.0,
    recrutementsUrgents2026: 120,
    besoinsPaillotes: 45
  },
  {
    region: 'Dosso',
    postesBudgetes: 8900,
    postesPourvus: 7520,
    deficit: 1380,
    tauxCouverture2026: 84.5,
    prevision2026: 84.5,
    prevision2027: 88.0,
    prevision2028: 92.5,
    prevision2029: 96.8,
    prevision2030: 100.0,
    recrutementsUrgents2026: 450,
    besoinsPaillotes: 310
  },
  {
    region: 'Maradi',
    postesBudgetes: 15400,
    postesPourvus: 11450,
    deficit: 3950,
    tauxCouverture2026: 74.4,
    prevision2026: 74.4,
    prevision2027: 80.5,
    prevision2028: 87.0,
    prevision2029: 94.0,
    prevision2030: 100.0,
    recrutementsUrgents2026: 1100,
    besoinsPaillotes: 820
  },
  {
    region: 'Tahoua',
    postesBudgetes: 13800,
    postesPourvus: 10280,
    deficit: 3520,
    tauxCouverture2026: 74.5,
    prevision2026: 74.5,
    prevision2027: 81.0,
    prevision2028: 88.2,
    prevision2029: 95.0,
    prevision2030: 100.0,
    recrutementsUrgents2026: 980,
    besoinsPaillotes: 740
  },
  {
    region: 'Tillabéri',
    postesBudgetes: 12500,
    postesPourvus: 8520,
    deficit: 3980,
    tauxCouverture2026: 68.2,
    prevision2026: 68.2,
    prevision2027: 76.0,
    prevision2028: 84.5,
    prevision2029: 93.2,
    prevision2030: 100.0,
    recrutementsUrgents2026: 1150,
    besoinsPaillotes: 890
  },
  {
    region: 'Zinder',
    postesBudgetes: 14900,
    postesPourvus: 10580,
    deficit: 4320,
    tauxCouverture2026: 71.0,
    prevision2026: 71.0,
    prevision2027: 78.5,
    prevision2028: 86.0,
    prevision2029: 93.8,
    prevision2030: 100.0,
    recrutementsUrgents2026: 1250,
    besoinsPaillotes: 950
  },
  {
    region: 'Diffa',
    postesBudgetes: 4600,
    postesPourvus: 2870,
    deficit: 1730,
    tauxCouverture2026: 62.4,
    prevision2026: 62.4,
    prevision2027: 71.5,
    prevision2028: 82.0,
    prevision2029: 92.5,
    prevision2030: 100.0,
    recrutementsUrgents2026: 480,
    besoinsPaillotes: 410
  },
  {
    region: 'Agadez',
    postesBudgetes: 3800,
    postesPourvus: 3320,
    deficit: 480,
    tauxCouverture2026: 87.4,
    prevision2026: 87.4,
    prevision2027: 90.8,
    prevision2028: 94.5,
    prevision2029: 97.6,
    prevision2030: 100.0,
    recrutementsUrgents2026: 160,
    besoinsPaillotes: 115
  }
];

export const ModuleCouverturePostesBudgetaires: React.FC<ModuleCouverturePostesBudgetairesProps> = () => {
  const [selectedCycle, setSelectedCycle] = useState<'TOUS' | 'PRIMAIRE' | 'SECONDAIRE' | 'TECHNIQUE'>('TOUS');
  const [searchRegion, setSearchRegion] = useState('');
  const [selectedViewMode, setSelectedViewMode] = useState<'TEMPS_REEL_2026' | 'COMPARAISON_5ANS'>('TEMPS_REEL_2026');

  // Filtrage
  const dataFiltree = useMemo(() => {
    return DONNEES_COUVERTURE_REGIONS.filter(r => 
      !searchRegion || r.region.toLowerCase().includes(searchRegion.toLowerCase())
    );
  }, [searchRegion]);

  // Agrégat national
  const nationalStats = useMemo(() => {
    const totalBudgetes = DONNEES_COUVERTURE_REGIONS.reduce((acc, r) => acc + r.postesBudgetes, 0);
    const totalPourvus = DONNEES_COUVERTURE_REGIONS.reduce((acc, r) => acc + r.postesPourvus, 0);
    const totalDeficit = totalBudgetes - totalPourvus;
    const tauxMoyen = Math.round((totalPourvus / totalBudgetes) * 1000) / 10;
    const totalRecrutements = DONNEES_COUVERTURE_REGIONS.reduce((acc, r) => acc + r.recrutementsUrgents2026, 0);
    const totalPaillotes = DONNEES_COUVERTURE_REGIONS.reduce((acc, r) => acc + r.besoinsPaillotes, 0);

    return {
      totalBudgetes,
      totalPourvus,
      totalDeficit,
      tauxMoyen,
      totalRecrutements,
      totalPaillotes
    };
  }, []);

  // Formatage pour graphique Recharts 5 ans (par région ou agrégat)
  const evolution5AnsData = useMemo(() => {
    const annees = [2026, 2027, 2028, 2029, 2030];
    return annees.map(annee => {
      const key = `prevision${annee}` as keyof RegionPosteBudgetaireData;
      const point: Record<string, any> = { annee: `${annee}` };

      DONNEES_COUVERTURE_REGIONS.forEach(r => {
        point[r.region] = r[key];
      });

      // Moyenne nationale
      const somme = DONNEES_COUVERTURE_REGIONS.reduce((acc, r) => acc + (r[key] as number), 0);
      point['Moyenne Nationale'] = Math.round((somme / DONNEES_COUVERTURE_REGIONS.length) * 10) / 10;

      return point;
    });
  }, []);

  // Couleurs pour les barres de couverture
  const getBarColor = (taux: number) => {
    if (taux >= 85) return '#059669'; // Émeraude
    if (taux >= 72) return '#d97706'; // Ambre
    return '#e11d48'; // Rose / Rouge alerte
  };

  return (
    <div className="space-y-6">
      {/* En-tête officiel de la couverture des postes */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 text-white border border-blue-800/40 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Direction des Ressources Humaines & Carte Scolaire
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono text-emerald-300 bg-emerald-500/20 border border-emerald-400/30">
                Postes Budgétaires LOLF 2026-2030
              </span>
            </div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-400" />
              Taux de Couverture des Postes Budgétaires par Région & Projections 5 Ans
            </h2>
            <p className="text-xs text-blue-200/80 max-w-3xl leading-relaxed">
              Tableau de bord de pilotage prévisionnel comparant les postes d'enseignants effectivement pourvus aux postes budgétés dans les 8 régions du Niger, avec trajectoire de comblement des déficits sur 5 ans (2026 - 2030).
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-blue-500/30">
            <button
              onClick={() => setSelectedViewMode('TEMPS_REEL_2026')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                selectedViewMode === 'TEMPS_REEL_2026'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-blue-300 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Temps Réel (Exercice 2026)</span>
            </button>
            <button
              onClick={() => setSelectedViewMode('COMPARAISON_5ANS')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                selectedViewMode === 'COMPARAISON_5ANS'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-blue-300 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Comparaison 5 Ans (2026 - 2030)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cartes KPI Nationaux */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Postes Budgétés</span>
          <div className="text-xl font-black text-slate-900 font-mono">
            {nationalStats.totalBudgetes.toLocaleString('fr-FR')}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">8 Régions déconcentrées</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Postes Pourvus</span>
          <div className="text-xl font-black text-emerald-700 font-mono">
            {nationalStats.totalPourvus.toLocaleString('fr-FR')}
          </div>
          <span className="text-[10px] text-emerald-600 mt-1 block">Enseignants en classe</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Déficit Résiduel</span>
          <div className="text-xl font-black text-rose-700 font-mono">
            {nationalStats.totalDeficit.toLocaleString('fr-FR')}
          </div>
          <span className="text-[10px] text-rose-600 mt-1 block">Postes non couverts</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Couverture Nationale</span>
          <div className="text-xl font-black text-blue-800 font-mono">
            {nationalStats.tauxMoyen}%
          </div>
          <span className="text-[10px] text-blue-600 mt-1 block">Moyenne républicaine</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Recrutements 2026</span>
          <div className="text-xl font-black text-purple-700 font-mono">
            +{nationalStats.totalRecrutements.toLocaleString('fr-FR')}
          </div>
          <span className="text-[10px] text-purple-600 mt-1 block">Concours & Titularisations</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Besoins Paillotes</span>
          <div className="text-xl font-black text-amber-700 font-mono">
            {nationalStats.totalPaillotes.toLocaleString('fr-FR')}
          </div>
          <span className="text-[10px] text-amber-600 mt-1 block">Modules d'urgence</span>
        </div>
      </div>

      {/* --- GRAPHIQUE 1 : TEMPS RÉEL (EXERCICE 2026) --- */}
      {selectedViewMode === 'TEMPS_REEL_2026' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-700" />
                  Taux de Couverture Actuel des Postes par Région (Exercice 2026)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Taux &gt; 85% (Vert), 72% à 84% (Orange), &lt; 72% (Rouge - Zone prioritaire de mutation).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Rechercher Région :</span>
                <input
                  type="text"
                  placeholder="Ex: Diffa, Tillabéri..."
                  value={searchRegion}
                  onChange={(e) => setSearchRegion(e.target.value)}
                  className="p-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 w-36"
                />
              </div>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataFiltree} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="region" stroke="#64748b" fontSize={11} fontWeight={600} />
                  <YAxis stroke="#64748b" fontSize={11} unit="%" domain={[0, 105]} />
                  <Tooltip
                    formatter={(val: any) => [`${val}%`, 'Taux de Couverture']}
                    labelFormatter={(label) => `Région : ${label}`}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  />
                  <Bar dataKey="tauxCouverture2026" name="Taux de Couverture (%)" radius={[6, 6, 0, 0]}>
                    {dataFiltree.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getBarColor(entry.tauxCouverture2026)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* --- GRAPHIQUE 2 : COMPARAISON 5 ANS (2026 - 2030) --- */}
      {selectedViewMode === 'COMPARAISON_5ANS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-700" />
                Trajectoire Prévisionnelle de Couverture des Postes sur 5 Ans (2026 à 2030)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Modélisation de l'objectif sectoriel 100% de couverture de tous les postes d'ici 2030 (Programme LOSEN).
              </p>
            </div>

            <div className="text-xs font-bold text-blue-900 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
              Objectif 2030 : <span className="font-black">100% de couverture</span>
            </div>
          </div>

          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolution5AnsData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="annee" stroke="#64748b" fontSize={11} fontWeight={600} />
                <YAxis stroke="#64748b" fontSize={11} unit="%" domain={[55, 102]} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`]}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="Moyenne Nationale" stroke="#000000" strokeWidth={3} strokeDasharray="4 4" />
                <Line type="monotone" dataKey="Diffa" stroke="#e11d48" strokeWidth={2} />
                <Line type="monotone" dataKey="Tillabéri" stroke="#ea580c" strokeWidth={2} />
                <Line type="monotone" dataKey="Zinder" stroke="#f59e0b" strokeWidth={2} />
                <Line type="monotone" dataKey="Maradi" stroke="#8b5cf6" strokeWidth={2} />
                <Line type="monotone" dataKey="Tahoua" stroke="#06b6d4" strokeWidth={2} />
                <Line type="monotone" dataKey="Dosso" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="Agadez" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="Niamey" stroke="#059669" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tableau détaillé comparatif des 8 Régions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center justify-between">
          <span>Détail Territorial & Trajectoire Quinquennale par Région</span>
          <span className="text-[11px] text-slate-500 font-normal">Source : DGRH & Inspections Déconcentrées</span>
        </h3>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Région</th>
                <th className="py-2.5 px-3 text-right">Postes Budgétés</th>
                <th className="py-2.5 px-3 text-right">Postes Pourvus</th>
                <th className="py-2.5 px-3 text-right">Déficit</th>
                <th className="py-2.5 px-3 text-right font-black">Taux Actuel</th>
                <th className="py-2.5 px-3 text-right">2027 (%)</th>
                <th className="py-2.5 px-3 text-right">2028 (%)</th>
                <th className="py-2.5 px-3 text-right">2029 (%)</th>
                <th className="py-2.5 px-3 text-right font-black">2030 (%)</th>
                <th className="py-2.5 px-3 text-right">Recrutements '26</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {dataFiltree.map((row) => (
                <tr key={row.region} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    <span>{row.region}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                    {row.postesBudgetes.toLocaleString('fr-FR')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-800 font-bold">
                    {row.postesPourvus.toLocaleString('fr-FR')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">
                    {row.deficit.toLocaleString('fr-FR')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-black">
                    <span className={`px-2 py-0.5 rounded ${
                      row.tauxCouverture2026 >= 85 ? 'bg-emerald-100 text-emerald-800' :
                      row.tauxCouverture2026 >= 72 ? 'bg-amber-100 text-amber-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {row.tauxCouverture2026}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-600">{row.prevision2027}%</td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-600">{row.prevision2028}%</td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-600">{row.prevision2029}%</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-800">{row.prevision2030}%</td>
                  <td className="py-2.5 px-3 text-right font-mono text-blue-700 font-bold">
                    +{row.recrutementsUrgents2026}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
