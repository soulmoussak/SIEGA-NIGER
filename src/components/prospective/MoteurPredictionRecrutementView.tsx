import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  BrainCircuit,
  Users,
  Sliders,
  DollarSign,
  GraduationCap,
  Sparkles,
  FileDown,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Layers,
  ArrowRight,
  ShieldCheck,
  Building
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  MoteurPredictionRecrutement,
  DONNEES_HISTORIQUES_5_ANS,
  ParametresSimulationPrediction
} from '../../services/moteurPredictionRecrutement';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { SIGEAUser } from '../../types/sigea';

interface MoteurPredictionRecrutementViewProps {
  currentUser: SIGEAUser;
  onShowToast: (msg: string) => void;
}

export const MoteurPredictionRecrutementView: React.FC<MoteurPredictionRecrutementViewProps> = ({
  currentUser,
  onShowToast
}) => {
  // Paramètres de simulation interactifs
  const [scenario, setScenario] = useState<'TENDANCIEL' | 'ACCELERATION_PDES' | 'RESILIENCE_CRISE'>(
    'ACCELERATION_PDES'
  );
  const [ratioCiblePrimaire, setRatioCiblePrimaire] = useState<number>(38);
  const [ratioCibleCollege, setRatioCibleCollege] = useState<number>(30);
  const [ratioCibleLycee, setRatioCibleLycee] = useState<number>(25);
  const [tauxDepartRetraite, setTauxDepartRetraite] = useState<number>(4.1);
  const [tauxAttrition, setTauxAttrition] = useState<number>(1.4);
  const [tauxResorption, setTauxResorption] = useState<number>(100);

  // Vue graphique active
  const [graphiqueActif, setGraphiqueActif] = useState<'TRAJECTOIRE_GLOBALE' | 'DECOMPOSITION_BESOINS' | 'REGIONAL' | 'DISCIPLINES'>(
    'TRAJECTOIRE_GLOBALE'
  );

  // Exécution du moteur de prédiction
  const resultatPrediction = useMemo(() => {
    const params: ParametresSimulationPrediction = {
      scenario,
      ratioCiblePrimaire,
      ratioCibleCollege,
      ratioCibleLycee,
      tauxDepartRetraiteAnnuelPct: tauxDepartRetraite,
      tauxAttritionAnnuelPct: tauxAttrition,
      tauxResorptionDeficitPct: tauxResorption
    };

    return MoteurPredictionRecrutement.calculerProjections3Ans(params);
  }, [
    scenario,
    ratioCiblePrimaire,
    ratioCibleCollege,
    ratioCibleLycee,
    tauxDepartRetraite,
    tauxAttrition,
    tauxResorption
  ]);

  // Données combinées pour le graphique historique + projection (8 points)
  const dataHistoriqueEtProjection = useMemo(() => {
    const historiques = DONNEES_HISTORIQUES_5_ANS.map((d) => ({
      annee: d.anneeScolaire,
      type: 'Historique Constaté',
      totalEleves: Math.round(d.effectifTotal / 1000), // en milliers
      primaire: Math.round(d.effectifPrimaire / 1000),
      secondaire: Math.round((d.effectifCollege + d.effectifLycee + d.effectifTechnique) / 1000),
      enseignantsEnPoste: d.enseignantsEnPoste,
      recrutementsRealises: d.recrutementsEffectues,
      isProjete: false
    }));

    const projections = resultatPrediction.projections.map((p) => ({
      annee: p.anneeScolaire + ' (Projeté)',
      type: 'Projection Prédictive',
      totalEleves: Math.round(p.effectifTotalProjete / 1000),
      primaire: Math.round(p.effectifPrimaireProjete / 1000),
      secondaire: Math.round(
        (p.effectifCollegeProjete + p.effectifLyceeProjete + p.effectifTechniqueProjete) / 1000
      ),
      enseignantsEnPoste: p.stockEnseignantsRequisTotal,
      recrutementsRealises: p.totalRecrutementRequis,
      isProjete: true
    }));

    return [...historiques, ...projections];
  }, [resultatPrediction]);

  // Données pour la décomposition annuelle des recrutements (3 ans)
  const dataDecompositionRecrutement = useMemo(() => {
    return resultatPrediction.projections.map((p) => ({
      annee: p.anneeScolaire,
      creationsNettes: p.creationsNettesPostes,
      remplacementRetraite: p.remplacementsDepartsRetraite,
      remplacementAttrition: p.remplacementsAttrition,
      totalRequis: p.totalRecrutementRequis,
      primaire: p.recrutementPrimaire,
      college: p.recrutementCollege,
      lycee: p.recrutementLycee,
      technique: p.recrutementTechnique
    }));
  }, [resultatPrediction]);

  // Exportation officielle PDF du Rapport Triennal de Recrutement
  const handleExportRapportTriennalPdf = () => {
    try {
      const columns = [
        { header: 'ANNÉE SCOLAIRE', key: 'annee' },
        { header: 'EFFECTIF ÉLÈVES', key: 'eleves' },
        { header: 'STOCK CIBLE', key: 'stock' },
        { header: 'CRÉATIONS NETTES', key: 'creations' },
        { header: 'DÉPARTS RETRAITE', key: 'retraite' },
        { header: 'ATTRITION', key: 'attrition' },
        { header: 'TOTAL RECRUTEMENT', key: 'total' },
        { header: 'BUDGET (M FCFA)', key: 'budget' }
      ];

      const data = resultatPrediction.projections.map((p) => ({
        annee: p.anneeScolaire,
        eleves: p.effectifTotalProjete.toLocaleString('fr-FR'),
        stock: p.stockEnseignantsRequisTotal.toLocaleString('fr-FR'),
        creations: `+${p.creationsNettesPostes.toLocaleString('fr-FR')}`,
        retraite: p.remplacementsDepartsRetraite.toLocaleString('fr-FR'),
        attrition: p.remplacementsAttrition.toLocaleString('fr-FR'),
        total: p.totalRecrutementRequis.toLocaleString('fr-FR'),
        budget: `${(p.impactMasseSalarialeMillionsFcfa + p.coutFormationInitialeMillionsFcfa).toLocaleString('fr-FR')}`
      }));

      const metrics = [
        {
          label: 'Besoin Triennal Total de Recrutement',
          value: resultatPrediction.syntheseTriennale.totalRecrutements3Ans.toLocaleString('fr-FR'),
          sublabel: 'Sur 3 années scolaires (2026-2029)'
        },
        {
          label: 'Créations Nettes de Postes Requis',
          value: resultatPrediction.syntheseTriennale.creationsNettesTotal.toLocaleString('fr-FR'),
          sublabel: 'Pour respecter les ratios d\'encadrement'
        },
        {
          label: 'Remplacements Départs Retraite & Attrition',
          value: (
            resultatPrediction.syntheseTriennale.remplacementsRetraiteTotal +
            resultatPrediction.syntheseTriennale.remplacementsAttritionTotal
          ).toLocaleString('fr-FR'),
          sublabel: 'Renouvellement générationnel'
        },
        {
          label: 'Impact Budgétaire Triennal LOLF',
          value: `${resultatPrediction.syntheseTriennale.budgetGlobalMilliardsFcfa} Mrds FCFA`,
          sublabel: 'Masse salariale + formation ENI/ENS'
        }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'PLANIFICATION TRIENNALE DES BESOINS DE RECRUTEMENT D\'ENSEIGNANTS (2026-2029)',
        subtitle: `République du Niger • Ministère de l'Éducation Nationale • Moteur de Prédiction Statistique (R² = ${resultatPrediction.r2Global})`,
        category: 'DIRECTION DES RESSOURCES HUMAINES & DIRECTION DES ÉTUDES ET DE LA PROGRAMMATION',
        referenceCode: `PRED-RH-MEN-${Date.now().toString().slice(-4)}`,
        columns,
        data,
        metrics,
        filename: 'Plan_Triennal_Recrutement_Enseignants_2026_2029.pdf'
      });

      onShowToast('Fiche officielle de planification triennale des recrutements exportée au format PDF.');
    } catch (e) {
      console.error(e);
      onShowToast('Erreur lors de l\'exportation du document PDF.');
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête du Moteur de Prédiction */}
      <div className="p-5 rounded-2xl border border-slate-700/80 bg-slate-900/80 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg">
                <BrainCircuit className="w-5 h-5" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Algorithme Prédictif & Régression Moindres Carrés
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-900/50 text-blue-300 border border-blue-700/50">
                R² = {resultatPrediction.r2Global} (Très Haute Fiabilité)
              </span>
            </div>

            <h2 className="text-xl font-black text-white tracking-tight">
              Moteur de Prédiction Triennal des Recrutements d'Enseignants (2026-2029)
            </h2>
            <p className="text-xs text-slate-400 max-w-3xl mt-1">
              Modélisation continue à partir des séries chronologiques 2021-2026 des effectifs scolaires du Niger.
              Projection automatisée des départs à la retraite, des besoins en création de postes et des arbitrages budgétaires pluriannuels.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportRapportTriennalPdf}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Exporter Rapport Triennal PDF</span>
            </button>
          </div>
        </div>

        {/* 4 Cartes Synthétiques Clés de la Prédiction Triennale */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Recrutements 3 Ans (Total)</span>
              <Users className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {resultatPrediction.syntheseTriennale.totalRecrutements3Ans.toLocaleString('fr-FR')}
            </div>
            <span className="text-[11px] text-slate-400">
              Moyenne : ~{Math.round(resultatPrediction.syntheseTriennale.totalRecrutements3Ans / 3).toLocaleString('fr-FR')} / an
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Créations Nettes Requis</span>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-blue-400 mt-1">
              {resultatPrediction.syntheseTriennale.creationsNettesTotal.toLocaleString('fr-FR')}
            </div>
            <span className="text-[11px] text-slate-400">Pour absorber le flux d'élèves</span>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Remplacement Sorties</span>
              <GraduationCap className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {(
                resultatPrediction.syntheseTriennale.remplacementsRetraiteTotal +
                resultatPrediction.syntheseTriennale.remplacementsAttritionTotal
              ).toLocaleString('fr-FR')}
            </div>
            <span className="text-[11px] text-slate-400">Retraite ({tauxDepartRetraite}%) & Attrition ({tauxAttrition}%)</span>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Impact Budgétaire LOLF</span>
              <DollarSign className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-black text-purple-400 mt-1">
              {resultatPrediction.syntheseTriennale.budgetGlobalMilliardsFcfa} Mrds
            </div>
            <span className="text-[11px] text-slate-400">FCFA (Masse salariale + ENI)</span>
          </div>
        </div>
      </div>

      {/* Panneau des Paramètres & Curseurs de Simulation Prédictive */}
      <div className="p-5 rounded-2xl border border-slate-700/80 bg-slate-900/60 shadow space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Paramètres Variables du Moteur Prédictif
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Modifiez les hypothèses pour recalculer instantanément les projections Recharts
          </span>
        </div>

        {/* Choix du Scénario */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-slate-400">Scénario de Pression Scolaire :</span>
          <button
            onClick={() => setScenario('TENDANCIEL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              scenario === 'TENDANCIEL'
                ? 'bg-slate-700 text-white ring-1 ring-slate-400'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            1. Tendance Historique Linéaire
          </button>
          <button
            onClick={() => setScenario('ACCELERATION_PDES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              scenario === 'ACCELERATION_PDES'
                ? 'bg-blue-600 text-white ring-1 ring-blue-400 shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            2. Accélération Volontariste PDES / ODD4 (Officiel)
          </button>
          <button
            onClick={() => setScenario('RESILIENCE_CRISE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              scenario === 'RESILIENCE_CRISE'
                ? 'bg-emerald-700 text-white ring-1 ring-emerald-400'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            3. Scénario Résilience Sahélienne
          </button>
        </div>

        {/* Curseurs Dynamiques (Sliders) */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 pt-2">
          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
              <span>Ratio Primaire Cible</span>
              <strong className="text-blue-400 font-bold">{ratioCiblePrimaire}:1</strong>
            </div>
            <input
              type="range"
              min="32"
              max="48"
              step="1"
              value={ratioCiblePrimaire}
              onChange={(e) => setRatioCiblePrimaire(parseInt(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Norme UNESCO: 35-40</span>
          </div>

          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
              <span>Ratio Collège Cible</span>
              <strong className="text-emerald-400 font-bold">{ratioCibleCollege}:1</strong>
            </div>
            <input
              type="range"
              min="24"
              max="38"
              step="1"
              value={ratioCibleCollege}
              onChange={(e) => setRatioCibleCollege(parseInt(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Cible PDES: 30:1</span>
          </div>

          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
              <span>Ratio Lycée Cible</span>
              <strong className="text-amber-400 font-bold">{ratioCibleLycee}:1</strong>
            </div>
            <input
              type="range"
              min="18"
              max="32"
              step="1"
              value={ratioCibleLycee}
              onChange={(e) => setRatioCibleLycee(parseInt(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Cible PDES: 25:1</span>
          </div>

          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
              <span>Taux Retraite / An</span>
              <strong className="text-purple-400 font-bold">{tauxDepartRetraite}%</strong>
            </div>
            <input
              type="range"
              min="3.0"
              max="5.5"
              step="0.1"
              value={tauxDepartRetraite}
              onChange={(e) => setTauxDepartRetraite(parseFloat(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Limite d'âge 60 ans</span>
          </div>

          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
              <span>Attrition Annuelle</span>
              <strong className="text-rose-400 font-bold">{tauxAttrition}%</strong>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={tauxAttrition}
              onChange={(e) => setTauxAttrition(parseFloat(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Démissions, invalidité</span>
          </div>

          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
              <span>Résorption Déficit</span>
              <strong className="text-cyan-400 font-bold">{tauxResorption}%</strong>
            </div>
            <input
              type="range"
              min="60"
              max="100"
              step="10"
              value={tauxResorption}
              onChange={(e) => setTauxResorption(parseInt(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Sur l'horizon 3 ans</span>
          </div>
        </div>
      </div>

      {/* Sélecteur de Visualisation Recharts */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 pb-2 ">
        <button
          onClick={() => setGraphiqueActif('TRAJECTOIRE_GLOBALE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            graphiqueActif === 'TRAJECTOIRE_GLOBALE'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>1. Continuité Historique (2021-2026) vs Projections (2026-2029)</span>
        </button>

        <button
          onClick={() => setGraphiqueActif('DECOMPOSITION_BESOINS')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            graphiqueActif === 'DECOMPOSITION_BESOINS'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>2. Décomposition des Recrutements (Créations vs Départs)</span>
        </button>

        <button
          onClick={() => setGraphiqueActif('REGIONAL')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            graphiqueActif === 'REGIONAL'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>3. Quotas Triennaux par Région (Les 8 DRENs)</span>
        </button>

        <button
          onClick={() => setGraphiqueActif('DISCIPLINES')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            graphiqueActif === 'DISCIPLINES'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>4. Besoins par Spécialité & Discipline Déficitaire</span>
        </button>
      </div>

      {/* Zone Graphique Recharts */}
      <div className="p-5 rounded-2xl border border-slate-700/80 bg-slate-900/60 shadow">
        {graphiqueActif === 'TRAJECTOIRE_GLOBALE' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">
                  Évolution des Effectifs Élèves (Milliers) & Corps Enseignant : Réel 2021-2026 vs Prédiction 2026-2029
                </h4>
                <p className="text-xs text-slate-400">
                  La ligne pointillée matérialise l'horizon prédictif triennal calculé par régression linéaire.
                </p>
              </div>
              <span className="text-xs text-emerald-400 font-mono font-bold bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800">
                Croissance annuelle : +5.4%
              </span>
            </div>

            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dataHistoriqueEtProjection}>
                  <defs>
                    <linearGradient id="colorTotalEleves" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="annee" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" stroke="#94a3b8" tick={{ fontSize: 11 }} unit="k" />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="totalEleves"
                    name="Effectif Total Scolarisé (en milliers)"
                    fill="url(#colorTotalEleves)"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="enseignantsEnPoste"
                    name="Stock Enseignants en Poste"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="recrutementsRealises"
                    name="Recrutements Annuels Requis"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {graphiqueActif === 'DECOMPOSITION_BESOINS' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">
                  Décomposition Triennale des Postes : Créations Nettes vs Remplacement des Départs
                </h4>
                <p className="text-xs text-slate-400">
                  Visualisation de la structure des recrutements à planifier pour chaque rentrée scolaire (2026-2029).
                </p>
              </div>
            </div>

            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataDecompositionRecrutement}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="annee" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar
                    dataKey="creationsNettes"
                    name="Créations Nettes de Postes"
                    fill="#3b82f6"
                    stackId="recrutement"
                  />
                  <Bar
                    dataKey="remplacementRetraite"
                    name="Remplacement Départs à la Retraite"
                    fill="#f59e0b"
                    stackId="recrutement"
                  />
                  <Bar
                    dataKey="remplacementAttrition"
                    name="Remplacement Attrition & Décès"
                    fill="#ec4899"
                    stackId="recrutement"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {graphiqueActif === 'REGIONAL' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">
                  Besoins Cumulés de Recrutement par Région (DREN) sur 3 Ans (2026-2029)
                </h4>
                <p className="text-xs text-slate-400">
                  Pondéré par le déficit actuel et la pression démographique rurale (Maradi et Zinder en tension critique).
                </p>
              </div>
            </div>

            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resultatPrediction.repartitionRegionale} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="region" type="category" stroke="#94a3b8" width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar
                    dataKey="recrutement2026_2027"
                    name="Rentrée 2026-2027"
                    fill="#3b82f6"
                    stackId="regional"
                  />
                  <Bar
                    dataKey="recrutement2027_2028"
                    name="Rentrée 2027-2028"
                    fill="#10b981"
                    stackId="regional"
                  />
                  <Bar
                    dataKey="recrutement2028_2029"
                    name="Rentrée 2028-2029"
                    fill="#f59e0b"
                    stackId="regional"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {graphiqueActif === 'DISCIPLINES' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">
                  Besoins de Recrutement Triennal par Discipline & Spécialité Déficitaire
                </h4>
                <p className="text-xs text-slate-400">
                  Priorité absolue aux instituteurs polyvalents et aux professeurs de mathématiques et sciences physiques.
                </p>
              </div>
            </div>

            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resultatPrediction.repartitionDisciplinaire}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="discipline" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar
                    dataKey="totalTriennal"
                    name="Postes à Pourvoir sur 3 Ans"
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="besoinAnnuelMoyen"
                    name="Besoin Annuel Moyen"
                    fill="#06b6d4"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Tableau Officiel de Programmation Triennale DPBEP */}
      <div className="p-5 rounded-2xl border border-slate-700/80 bg-slate-900/60 shadow">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-black text-white uppercase tracking-wider">
              Cadre de Dépenses à Moyen Terme (CDMT 2026-2029) : Programmation des Recrutements
            </h4>
            <p className="text-xs text-slate-400">
              Données projetées transmises au Ministère de l'Économie et des Finances pour la Loi de Finances annuelle
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-blue-400 bg-blue-950/70 px-3 py-1 rounded-lg border border-blue-800">
            Horizon N+1, N+2, N+3
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-800/80 text-slate-300 font-bold uppercase text-[10px]">
                <th className="p-3">Année Scolaire</th>
                <th className="p-3">Élèves Projetés</th>
                <th className="p-3">Stock Cible Requis</th>
                <th className="p-3">Créations Nettes</th>
                <th className="p-3">Rempl. Retraite</th>
                <th className="p-3">Rempl. Attrition</th>
                <th className="p-3 text-emerald-400">Total Recrutement</th>
                <th className="p-3 text-right">Masse Salariale (FCFA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {resultatPrediction.projections.map((p) => (
                <tr key={p.anneeScolaire} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-bold text-white flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span>{p.anneeScolaire}</span>
                  </td>
                  <td className="p-3 font-mono">
                    {p.effectifTotalProjete.toLocaleString('fr-FR')}
                  </td>
                  <td className="p-3 font-mono font-bold text-blue-300">
                    {p.stockEnseignantsRequisTotal.toLocaleString('fr-FR')}
                  </td>
                  <td className="p-3 font-mono text-emerald-400">
                    +{p.creationsNettesPostes.toLocaleString('fr-FR')}
                  </td>
                  <td className="p-3 font-mono text-amber-400">
                    {p.remplacementsDepartsRetraite.toLocaleString('fr-FR')}
                  </td>
                  <td className="p-3 font-mono text-rose-400">
                    {p.remplacementsAttrition.toLocaleString('fr-FR')}
                  </td>
                  <td className="p-3 font-mono font-black text-emerald-400 text-sm">
                    {p.totalRecrutementRequis.toLocaleString('fr-FR')}
                  </td>
                  <td className="p-3 font-mono font-bold text-right text-purple-300">
                    {p.impactMasseSalarialeMillionsFcfa.toLocaleString('fr-FR')} M FCFA
                  </td>
                </tr>
              ))}
              {/* Ligne Total */}
              <tr className="bg-slate-800/90 font-black text-white border-t-2 border-slate-600">
                <td className="p-3 uppercase">Total Triennal (3 Ans)</td>
                <td className="p-3 font-mono text-slate-300">
                  {resultatPrediction.syntheseTriennale.effectifEleves2029.toLocaleString('fr-FR')} (2029)
                </td>
                <td className="p-3 font-mono text-blue-400">—</td>
                <td className="p-3 font-mono text-emerald-400">
                  +{resultatPrediction.syntheseTriennale.creationsNettesTotal.toLocaleString('fr-FR')}
                </td>
                <td className="p-3 font-mono text-amber-400">
                  {resultatPrediction.syntheseTriennale.remplacementsRetraiteTotal.toLocaleString('fr-FR')}
                </td>
                <td className="p-3 font-mono text-rose-400">
                  {resultatPrediction.syntheseTriennale.remplacementsAttritionTotal.toLocaleString('fr-FR')}
                </td>
                <td className="p-3 font-mono text-emerald-400 text-base">
                  {resultatPrediction.syntheseTriennale.totalRecrutements3Ans.toLocaleString('fr-FR')}
                </td>
                <td className="p-3 font-mono text-right text-purple-400 text-base">
                  {resultatPrediction.syntheseTriennale.budgetGlobalMilliardsFcfa} Mrds FCFA
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
