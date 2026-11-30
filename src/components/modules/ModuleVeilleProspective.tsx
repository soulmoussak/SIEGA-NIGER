/**
 * SIGEA-MEN Niger - Module de Veille Stratégique et Prospective Éducative (2026-2035)
 * Analyse des impacts à long terme des réformes éducatives,
 * alignement avec les indicateurs de performance nationaux et les engagements PTF.
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  Compass, 
  Award, 
  Target, 
  Globe, 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Calendar, 
  FileText, 
  BookOpen, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Building,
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
  AreaChart, 
  Area 
} from 'recharts';
import { 
  StrategicProspectiveService, 
  IndicateurPerformanceNational, 
  EngagementBailleurPTF, 
  ScenarioProspectiveProjection 
} from '../../services/strategicProspectiveService';
import { SIGEAUser } from '../../types/sigea';

interface ModuleVeilleProspectiveProps {
  currentUser: SIGEAUser;
}

export const ModuleVeilleProspective: React.FC<ModuleVeilleProspectiveProps> = ({
  currentUser
}) => {
  const [indicateurs] = useState<IndicateurPerformanceNational[]>(StrategicProspectiveService.getIndicateursNationaux());
  const [bailleurs] = useState<EngagementBailleurPTF[]>(StrategicProspectiveService.getEngagementsPTF());
  const [projections] = useState<ScenarioProspectiveProjection[]>(StrategicProspectiveService.getProjectionsProspective());
  const [selectedIndicateurId, setSelectedIndicateurId] = useState<string>(indicateurs[0]?.id || '');
  const [subTab, setSubTab] = useState<'PROJECTIONS_2035' | 'INDICATEURS_NATIONAUX' | 'ENGAGEMENTS_PTF'>('PROJECTIONS_2035');

  const synthese = StrategicProspectiveService.getSyntheseProspective();
  const selectedIndicateur = indicateurs.find(i => i.id === selectedIndicateurId) || indicateurs[0];

  return (
    <div className="space-y-6">
      {/* Header Régalien */}
      <div className="bg-white rounded-2xl border-2 border-indigo-700/30 p-6 shadow-xs relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-50 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-indigo-900 text-white shadow-2xs">
                <Compass className="w-3.5 h-3.5" />
                VEILLE STRATÉGIQUE & PROSPECTIVE (2026-2035)
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                Horizon ODD 4 & PSEF Niger
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                Engagements Partenaires PTF
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <TrendingUp className="w-6 h-6 text-indigo-700" />
              Veille Stratégique & Prospective des Réformes Éducatives
            </h2>

            <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
              Modélisez et anticipez les retombées structurelles des réformes conduites sous le haut patronage de <strong>Mr Le Ministre de l&apos;Éducation Nationale</strong> : suivi des indicateurs DLI (Banque Mondiale, AFD, PME, UNICEF), parité filles/garçons, ratio élèves/maître et trajectoires d'atteinte de l'Objectif de Développement Durable 4 (ODD 4) à l'horizon 2035.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <button
              onClick={() => setSubTab('PROJECTIONS_2035')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subTab === 'PROJECTIONS_2035' ? 'bg-white text-indigo-900 shadow-xs border border-slate-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Projections 2026-2035
            </button>
            <button
              onClick={() => setSubTab('INDICATEURS_NATIONAUX')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subTab === 'INDICATEURS_NATIONAUX' ? 'bg-white text-indigo-900 shadow-xs border border-slate-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Indicateurs Clés PSEF ({indicateurs.length})
            </button>
            <button
              onClick={() => setSubTab('ENGAGEMENTS_PTF')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subTab === 'ENGAGEMENTS_PTF' ? 'bg-white text-indigo-900 shadow-xs border border-slate-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Engagements PTF ({bailleurs.length})
            </button>
          </div>
        </div>

        {/* Baromètre de Synthèse */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Enveloppe PTF Active</span>
            <div className="text-xl font-black text-slate-900 font-mono">
              ${(synthese.totalEngagementsUSD / 1000000).toFixed(0)} Millions USD
            </div>
            <div className="text-[10px] text-slate-500">Décaissements : {synthese.tauxMoyenDecaissement}%</div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[10px] text-emerald-900 font-semibold uppercase">Indicateurs En Avance</span>
            <div className="text-xl font-black text-emerald-900 font-mono">
              {synthese.indicateursEnAvance} cibles
            </div>
            <div className="text-[10px] text-emerald-700">Parité & Zéro Paillote</div>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[10px] text-blue-900 font-semibold uppercase">Sur Trajectoire PSEF</span>
            <div className="text-xl font-black text-blue-900 font-mono">
              {synthese.indicateursSurTrajectoire} cibles
            </div>
            <div className="text-[10px] text-blue-700">TBS & Ratios enseignants</div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[10px] text-amber-900 font-semibold uppercase">Points de Vigilance</span>
            <div className="text-xl font-black text-amber-900 font-mono">
              {synthese.indicateursRisque} cible
            </div>
            <div className="text-[10px] text-amber-700">Transition Collège rurale</div>
          </div>
        </div>
      </div>

      {/* --- SOUS-ONGLET 1 : PROJECTIONS 2026-2035 --- */}
      {subTab === 'PROJECTIONS_2035' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique A : Taux Brut de Scolarisation (TBS) Primaire */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Target className="w-4 h-4 text-emerald-700" />
                    Taux Brut de Scolarisation (TBS) au Primaire : Tendanciel vs Réformes Accélérées
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Objectif 100% de scolarisation universelle à l'horizon 2035 (ODD 4)
                  </p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={projections} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="annee" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis domain={[65, 105]} tick={{ fontSize: 10, fill: '#475569' }} unit="%" />
                    <Tooltip formatter={(v: any) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area type="monotone" dataKey="tbsPrimaireReformeAcceleree" name="Réforme Accélérée (Mr Le Ministre de l'Éducation Nationale)" stroke="#047857" fill="#047857" fillOpacity={0.25} />
                    <Area type="monotone" dataKey="tbsPrimaireTendanciel" name="Scénario Tendanciel Classique" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.15} strokeDasharray="4 4" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique B : Ratio Élèves / Maître (REM) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-700" />
                    Évolution du Ratio Élèves / Maître (Encadrement Pédagogique)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Baisse ciblée de 48.5 à 34.0 élèves par enseignant grâce aux redéploiements
                  </p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={projections} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="annee" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis domain={[30, 52]} tick={{ fontSize: 10, fill: '#475569' }} />
                    <Tooltip formatter={(v: any) => [`${v} élèves / maître`, '']} contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line type="monotone" dataKey="ratioElevesMaitreReformeAcceleree" name="Trajectoire SIGEA Réformes" stroke="#4338ca" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="ratioElevesMaitreTendanciel" name="Projection Tendancielle" stroke="#94a3b8" strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- SOUS-ONGLET 2 : INDICATEURS NATIONAUX DÉTAILLÉS --- */}
      {subTab === 'INDICATEURS_NATIONAUX' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {indicateurs.map((ind) => (
              <button
                key={ind.id}
                onClick={() => setSelectedIndicateurId(ind.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  selectedIndicateurId === ind.id
                    ? 'border-2 border-indigo-700 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                      {ind.code}
                    </span>
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                      ind.statutTrajectoire === 'EN_AVANCE' ? 'bg-emerald-100 text-emerald-900' :
                      ind.statutTrajectoire === 'SUR_TRAJECTOIRE' ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {ind.statutTrajectoire}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs line-clamp-2">{ind.nom}</h4>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">2026 : <strong className="text-slate-800">{ind.valeurActuelle2026} {ind.unite}</strong></span>
                  <span className="text-indigo-900 font-bold">Cible 2035 : {ind.cible2035_ODD4} {ind.unite}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Fiche Détaillée de l'Indicateur */}
          {selectedIndicateur && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded">
                    {selectedIndicateur.code} · Domaine : {selectedIndicateur.domaine}
                  </span>
                  <h3 className="text-base font-black text-slate-900 mt-1">{selectedIndicateur.nom}</h3>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Engagement Bailleurs : <strong>{selectedIndicateur.engagementPTFPrincipal}</strong>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Statut Trajectoire</span>
                  <div className="font-black text-sm text-emerald-800">{selectedIndicateur.statutTrajectoire}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400">Référence 2024</span>
                  <div className="text-base font-black text-slate-700">{selectedIndicateur.valeurReference2024} {selectedIndicateur.unite}</div>
                </div>
                <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200">
                  <span className="text-[10px] text-indigo-800 font-bold">Valeur Réalisée 2026</span>
                  <div className="text-base font-black text-indigo-900">{selectedIndicateur.valeurActuelle2026} {selectedIndicateur.unite}</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400">Cible Intermédiaire 2028</span>
                  <div className="text-base font-black text-slate-700">{selectedIndicateur.cible2028} {selectedIndicateur.unite}</div>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 font-bold">Cible ODD 4 (2035)</span>
                  <div className="text-base font-black text-emerald-900">{selectedIndicateur.cible2035_ODD4} {selectedIndicateur.unite}</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="font-bold text-slate-800">Conduite de la Politique & Effets Constatés :</div>
                <p className="text-slate-600 leading-relaxed">{selectedIndicateur.descriptionPolitique}</p>
                <div className="pt-2 border-t border-slate-200 space-y-1">
                  <span className="font-bold text-indigo-950 text-[11px] flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    Actions Accélératrices Recommandées pour l'Administration :
                  </span>
                  <ul className="list-disc list-inside text-slate-700 space-y-0.5 text-[11px]">
                    {selectedIndicateur.actionsAccélératricesRecommandees.map((act, idx) => (
                      <li key={idx}>{act}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- SOUS-ONGLET 3 : ENGAGEMENTS BAILLEURS PTF --- */}
      {subTab === 'ENGAGEMENTS_PTF' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bailleurs.map((ptf) => (
              <div key={ptf.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {ptf.sigle}
                    </span>
                    <h4 className="font-black text-slate-900 text-sm mt-1">{ptf.partenaireNom}</h4>
                    <div className="text-xs text-slate-500 font-medium">{ptf.programmeTitre}</div>
                  </div>

                  <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-100 text-emerald-900 shrink-0">
                    {ptf.statutConvention}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-400">Montant Total</span>
                    <div className="font-mono font-bold text-slate-800">${(ptf.montantTotalUSD / 1000000).toFixed(1)} M</div>
                  </div>
                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-400">Décaissé</span>
                    <div className="font-mono font-bold text-emerald-700">${(ptf.montantDecaisseUSD / 1000000).toFixed(1)} M</div>
                  </div>
                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-400">Taux</span>
                    <div className="font-mono font-bold text-indigo-900">{ptf.tauxDecaissement}%</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100 text-xs space-y-1">
                  <div className="text-[10px] font-bold text-indigo-950 uppercase">Prochain Déclencheur DLI de Décaissement :</div>
                  <p className="text-[11px] text-indigo-900 leading-relaxed">{ptf.declencheursDecaissementProchain}</p>
                  <div className="text-[10px] text-slate-500 pt-1">Échéance revue conjointe : <strong>{ptf.dateEcheanceProchaineRevue}</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
