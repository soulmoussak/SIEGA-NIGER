import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Award,
  BarChart3,
  CheckCircle2,
  Compass,
  Database,
  Download,
  FileDown,
  FileSpreadsheet,
  Filter,
  GitCompare,
  Layers,
  RefreshCw,
  Search,
  ShieldCheck,
  Sliders,
  TrendingUp
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  CrossModuleAnalyticsService,
  ActorAnalyticsLens,
  PlanningSimulationInput,
  RegionalPlanningScorecard
} from '../../services/crossModuleAnalyticsService';
import { CentralDataRegistryService } from '../../services/centralDataRegistryService';
import { SpeechDictationButton } from '../common/SpeechDictationButton';

interface CrossModuleQualityObservatoryProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  defaultLens?: ActorAnalyticsLens;
  compactMode?: boolean;
}

type ObservatoryTab = 'VUE_GENERALE' | 'CORRELATIONS' | 'SCORECARD_DREN' | 'SIMULATEUR';
type DrenSortField = 'iqse' | 'ifd' | 'strRatio' | 'tauxPresencePct' | 'risqueDecrochagePct' | 'elevesPdiLive';

export const CrossModuleQualityObservatory: React.FC<CrossModuleQualityObservatoryProps> = ({
  currentUser,
  onNavigateToModule,
  defaultLens,
  compactMode = false
}) => {
  const inferredLens: ActorAnalyticsLens =
    defaultLens ||
    (currentUser.niveau <= 3 ? 'DECIDEURS' : currentUser.niveau <= 9 ? 'TECHNICIENS' : 'SPECIALISTES');

  const [actorLens, setActorLens] = useState<ActorAnalyticsLens>(inferredLens);
  const [activeTab, setActiveTab] = useState<ObservatoryTab>('VUE_GENERALE');
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filtres vue corrélations
  const [searchCorr, setSearchCorr] = useState<string>('');
  const [urgencyFilter, setUrgencyFilter] = useState<'TOUS' | 'CRITIQUE' | 'ELEVE' | 'MODERE'>('TOUS');

  // Tri & filtre vue Scorecard 8 DREN
  const [drenPriorityFilter, setDrenPriorityFilter] = useState<'TOUTES' | 'URGENCE_ABSOLUE' | 'PRIORITE_HAUTE' | 'CONSOLIDATION'>('TOUTES');
  const [drenSortField, setDrenSortField] = useState<DrenSortField>('iqse');
  const [drenSortAsc, setDrenSortAsc] = useState<boolean>(true);

  // Simulateur prévisionnel What-If
  const [simInput, setSimInput] = useState<PlanningSimulationInput>({
    nouveauxEnseignants: 2500,
    nouvellesSallesDur: 1200,
    nouvellesCantinesEcoles: 450,
    kitsUrgenceEsu: 800
  });

  // Écoute temps réel des saisies inter-modules
  useEffect(() => {
    const onEsuUpdate = () => setRefreshTick(t => t + 1);
    window.addEventListener('sigea:esu_data_updated', onEsuUpdate);
    const unsubRegistry = CentralDataRegistryService.subscribe(() => setRefreshTick(t => t + 1));
    return () => {
      window.removeEventListener('sigea:esu_data_updated', onEsuUpdate);
      unsubRegistry();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const snapshot = useMemo(() => {
    void refreshTick;
    return CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
  }, [refreshTick]);

  const correlations = useMemo(() => {
    void refreshTick;
    return CrossModuleAnalyticsService.getCrossModuleCorrelations();
  }, [refreshTick]);

  const scorecards = useMemo(() => {
    void refreshTick;
    return CrossModuleAnalyticsService.getRegionalPlanningScorecards();
  }, [refreshTick]);

  const simulationResult = useMemo(() => {
    void refreshTick;
    return CrossModuleAnalyticsService.simulatePlanningScenario(simInput);
  }, [simInput, refreshTick]);

  const filteredCorrelations = useMemo(() => {
    const q = searchCorr.trim().toLowerCase();
    return correlations.filter(c => {
      const matchUrgency = urgencyFilter === 'TOUS' || c.niveauUrgence === urgencyFilter;
      const matchQuery =
        !q ||
        c.titre.toLowerCase().includes(q) ||
        c.axeAnalyse.toLowerCase().includes(q) ||
        c.constatAnalytique.toLowerCase().includes(q) ||
        c.recommandationPlanification.toLowerCase().includes(q);
      return matchUrgency && matchQuery;
    });
  }, [correlations, searchCorr, urgencyFilter]);

  const sortedScorecards = useMemo(() => {
    const filtered = scorecards.filter(
      r => drenPriorityFilter === 'TOUTES' || r.prioritePlanification === drenPriorityFilter
    );
    return [...filtered].sort((a, b) => {
      const valA = a[drenSortField];
      const valB = b[drenSortField];
      return drenSortAsc ? Number(valA) - Number(valB) : Number(valB) - Number(valA);
    });
  }, [scorecards, drenPriorityFilter, drenSortField, drenSortAsc]);

  const handleSortDren = (field: DrenSortField) => {
    if (drenSortField === field) {
      setDrenSortAsc(!drenSortAsc);
    } else {
      setDrenSortField(field);
      setDrenSortAsc(field === 'iqse' || field === 'tauxPresencePct');
    }
  };

  const chartDomainData = useMemo(
    () =>
      snapshot.domainMetrics.map(d => ({
        name: d.domaine.split(',')[0].split('&')[0].trim().slice(0, 18),
        IQSE: d.iqseDomaine,
        Fiabilite: d.ifdDomaine
      })),
    [snapshot]
  );

  const chartDrenData = useMemo(
    () =>
      scorecards.map(r => ({
        code: r.code,
        IQSE: r.iqse,
        Presence: r.tauxPresencePct,
        SallesDur: r.sallesDurPct
      })),
    [scorecards]
  );

  const handleExportExcel = () => {
    CrossModuleAnalyticsService.exportCrossModuleExcel(currentUser);
    showToast('Classeur analytique inter-modules (4 feuilles Excel auditées) téléchargé.');
  };

  const handleExportPdf = () => {
    CrossModuleAnalyticsService.exportCrossModulePdf(currentUser, actorLens);
    showToast(`Rapport PDF Certifié (${actorLens}) avec Sceau d'État généré.`);
  };

  const lensGuidance =
    actorLens === 'DECIDEURS'
      ? {
          title: 'Lecture Décideurs (Ministre, SG, Gouverneurs)',
          subtitle: 'Priorité aux arbitrages stratégiques, zones critiques ESU, risques de décrochage et cadrage budgétaire LOLF.'
        }
      : actorLens === 'TECHNICIENS'
        ? {
            title: 'Lecture Techniciens & Planificateurs (DEP, DRH, DAF, DSI)',
            subtitle: 'Contrôle de la fiabilité statistique (IFD), cohérence inter-directions, péréquation RH et simulation prévisionnelle.'
          }
        : {
            title: 'Lecture Spécialistes Terrain (ICEP, IESG, ESU, Santé, Social)',
            subtitle: 'Vérification des écarts locaux village/école, fiches d\'urgence ETA et suivi des transferts sociaux et sanitaires.'
          };

  return (
    <div className="space-y-5">
      {/* Toast confirmation */}
      {toastMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs font-bold text-emerald-900 dark:text-emerald-100 flex items-center justify-between shadow-xs">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </span>
          <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300">OBSERVATOIRE SIGEA</span>
        </div>
      )}

      {/* En-tête & Sélecteur d'Acteurs (Light / Dark / OS haute lisibilité) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-300 dark:border-emerald-700">
                Pilotage Unifié Inter-Modules
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-mono">
                IQSE & Fiabilité Statistique Temps Réel
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>Observatoire Qualité de Service, Fiabilité des Données & Planification</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">
              Consolidation dynamique des indicateurs entre l'Administration Centrale, les 8 DREN, les Écoles de Villages, les Urgences Humanitaires ESU et le Référencement Interministériel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRefreshTick(t => t + 1);
                showToast('Recalcul intégral des indicateurs inter-modules effectué.');
              }}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Recalculer</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Excel Inter-Modules (4 onglets)</span>
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Rapport PDF Planification</span>
            </button>
          </div>
        </div>

        {/* Bascule de vue par niveau d'acteur */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mr-1">Prisme d'analyse :</span>
            {([
              { id: 'DECIDEURS', label: 'Décideurs (Cabinet · SG · DREN)' },
              { id: 'TECHNICIENS', label: 'Techniciens & Planificateurs (DEP · DRH · DAF)' },
              { id: 'SPECIALISTES', label: 'Spécialistes Terrain (ICEP · ESU · Social/Santé)' }
            ] as const).map(lens => (
              <button
                key={lens.id}
                type="button"
                onClick={() => setActorLens(lens.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  actorLens === lens.id
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-500 shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {lens.label}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
            <strong className="text-slate-900 dark:text-slate-100">{lensGuidance.title}</strong> · {lensGuidance.subtitle}
          </div>
        </div>

        {/* Bandeau des 4 KPI Maîtres */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
              <span>Indice Qualité Service (IQSE)</span>
              <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-950 dark:text-white mt-1 tabular-nums">
              {snapshot.indiceQualiteServiceGlobal}%
            </div>
            <div className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-0.5">
              8 domaines · {snapshot.totalEtablissementsUei.toLocaleString('fr-FR')} établissements
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between text-[11px] font-bold text-blue-900 dark:text-blue-200">
              <span>Fiabilité des Données (IFD)</span>
              <Database className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            </div>
            <div className="text-2xl font-black text-blue-950 dark:text-white mt-1 tabular-nums">
              {snapshot.indiceFiabiliteDonneesGlobal}%
            </div>
            <div className="text-[11px] text-blue-800 dark:text-blue-300 mt-0.5">
              Cohérence croisée {snapshot.tauxCoherenceInterModules}% · WORM {snapshot.wormIntegrity.isIntact ? 'Intact' : 'Alerte'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-900 dark:text-amber-200">
              <span>Alertes d'Anticipation Actives</span>
              <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-950 dark:text-white mt-1 tabular-nums">
              {snapshot.activeAnticipationAlertsCount} signaux
            </div>
            <div className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
              {snapshot.totalEcolesZoneCritique} écoles critiques · {correlations.length} liaisons auditées
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
              <span>Continuité & Inclusion État</span>
              <ShieldCheck className="w-4 h-4 text-slate-700 dark:text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
              {snapshot.totalElevesPdiSuivis.toLocaleString('fr-FR')} PDI
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              {snapshot.totalReferencementsInterministeriels} transferts interministériels actifs
            </div>
          </div>
        </div>
      </div>

      {/* Navigation des 4 vues analytiques */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-t-xl">
        {([
          { id: 'VUE_GENERALE', label: '1. Qualité & Fiabilité (8 Domaines)', icon: BarChart3 },
          { id: 'CORRELATIONS', label: `2. Corrélations & Anticipation (${correlations.length})`, icon: GitCompare },
          { id: 'SCORECARD_DREN', label: '3. Scorecard Statistique des 8 DREN', icon: Layers },
          { id: 'SIMULATEUR', label: '4. Simulateur Prévisionnel de Planification', icon: Sliders }
        ] as const).map(tab => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'border-emerald-700 dark:border-emerald-400 text-emerald-900 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-t-lg'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* VUE 1 : QUALITÉ DE SERVICE & FIABILITÉ DES DONNÉES */}
      {activeTab === 'VUE_GENERALE' && (
        <div className="space-y-5">
          {!compactMode && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Décomposition de l'Indice de Fiabilité */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span>Audit de Fiabilité Statistique (IFD)</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Contrôle automatique des 5 critères de qualité avant usage par les décideurs.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Complétude des remontées terrain', value: snapshot.reliabilityBreakdown.completudePct, bar: 'bg-emerald-600' },
                    { label: 'Conformité Identifiants (NIM / UEI / Matricule)', value: snapshot.reliabilityBreakdown.conformiteFormatPct, bar: 'bg-blue-600' },
                    { label: 'Fraîcheur temporelle des saisies (< 7j)', value: snapshot.reliabilityBreakdown.fraicheurTemporellePct, bar: 'bg-amber-600' },
                    { label: 'Cohérence croisée entre modules', value: snapshot.reliabilityBreakdown.coherenceInterModulesPct, bar: 'bg-indigo-600' },
                    { label: 'Traçabilité légale & Scellement WORM SHA-256', value: snapshot.reliabilityBreakdown.baseLegaleTracabilitePct, bar: 'bg-teal-600' }
                  ].map(item => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{item.label}</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">{item.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comparatif Recharts Qualité vs Fiabilité par domaine */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      <span>Qualité de Service (IQSE) vs Fiabilité Statistique (IFD) par Domaine</span>
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Permet d'identifier les secteurs où la donnée est fiable mais le service terrain exige une action urgente.
                    </p>
                  </div>
                </div>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartDomainData} margin={{ top: 8, right: 12, left: -12, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} angle={-15} textAnchor="end" height={45} />
                      <YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderColor: '#cbd5e1',
                          borderRadius: '10px',
                          color: '#0f172a',
                          fontSize: '12px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="IQSE" name="Qualité Service IQSE (%)" fill="#0D8738" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Fiabilite" name="Fiabilité Données IFD (%)" fill="#0284C7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Tableau maître des 8 domaines croisés */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">
                  Matrice Consolidée Inter-Modules (8 Domaines Ministériels)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Colonne recommandation ajustée dynamiquement pour : <strong>{actorLens}</strong>
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Maj : {new Date(snapshot.lastComputedIso).toLocaleTimeString('fr-FR')}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase text-slate-600 dark:text-slate-300 font-bold">
                    <th className="py-3 px-4">Domaine & Modules Couplés</th>
                    <th className="py-3 px-4">Situation Actuelle vs Cible</th>
                    <th className="py-3 px-4 text-right">IQSE</th>
                    <th className="py-3 px-4 text-right">Fiabilité</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4">Analyse & Action ({actorLens})</th>
                    <th className="py-3 px-4 text-right">Accès</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {snapshot.domainMetrics.map(d => {
                    const lensText =
                      actorLens === 'DECIDEURS'
                        ? d.actionDecideur
                        : actorLens === 'TECHNICIENS'
                          ? d.resumeTechnicien
                          : d.specialisteTerrain;

                    return (
                      <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 align-top">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{d.domaine}</div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                            {d.modulesSources.join(' · ')}
                          </div>
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">{d.valeurActuelle}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Cible : {d.cibleNationale} · <span className="font-mono">{d.ecartCible}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right align-top font-mono font-black text-slate-900 dark:text-slate-100 tabular-nums">
                          {d.iqseDomaine}%
                        </td>
                        <td className="py-3 px-4 text-right align-top font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                          {d.ifdDomaine}%
                        </td>
                        <td className="py-3 px-4 align-top">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                              d.statutQualite === 'OPTIMAL'
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                                : d.statutQualite === 'VIGILANCE'
                                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                            }`}
                          >
                            {d.statutQualite}
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top text-slate-700 dark:text-slate-200 max-w-sm">
                          {lensText}
                        </td>
                        <td className="py-3 px-4 text-right align-top">
                          {onNavigateToModule && (
                            <button
                              type="button"
                              onClick={() => onNavigateToModule(d.modulePrincipalId as ActiveModuleId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                            >
                              <span>Ouvrir</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VUE 2 : CORRÉLATIONS & ALERTES D'ANTICIPATION */}
      {activeTab === 'CORRELATIONS' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchCorr}
                  onChange={e => setSearchCorr(e.target.value)}
                  placeholder="Filtrer par module, risque, région ou mot-clé..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <SpeechDictationButton onTranscript={text => setSearchCorr(text)} />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 mr-1" />
              {(['TOUS', 'CRITIQUE', 'ELEVE', 'MODERE'] as const).map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setUrgencyFilter(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    urgencyFilter === lvl
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredCorrelations.map(c => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                        {c.id} · {c.axeAnalyse}
                      </div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 mt-0.5">
                        {c.titre}
                      </h4>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black border shrink-0 ${
                        c.niveauUrgence === 'CRITIQUE'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
                          : c.niveauUrgence === 'ELEVE'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                            : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700'
                      }`}
                    >
                      {c.niveauUrgence}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Mesure Croisée Live</div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">{c.valeurConstatee}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Impact & Liaison</div>
                      <div className="font-bold text-emerald-800 dark:text-emerald-300 mt-0.5 tabular-nums">
                        r = {c.coefficientCorrelationR > 0 ? `+${c.coefficientCorrelationR}` : c.coefficientCorrelationR} · {c.populationImpactee}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {c.constatAnalytique}
                  </p>

                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-100">
                    <strong className="block text-[10px] uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-0.5">
                      Action d'Anticipation & Planification :
                    </strong>
                    {c.recommandationPlanification}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    Seuil : {c.seuilAlerte}
                  </span>
                  {onNavigateToModule && (
                    <button
                      type="button"
                      onClick={() => onNavigateToModule(c.moduleCibleId as ActiveModuleId, c.subModuleCibleId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                    >
                      <span>Intervenir dans le module</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VUE 3 : SCORECARD STATISTIQUE DES 8 DREN */}
      {activeTab === 'SCORECARD_DREN' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">
                  Comparatif Régional Multi-Indicateurs (8 DREN)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Écarts de qualité de service (IQSE), assiduité et résilience des infrastructures en dur.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['TOUTES', 'URGENCE_ABSOLUE', 'PRIORITE_HAUTE', 'CONSOLIDATION'] as const).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDrenPriorityFilter(p)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      drenPriorityFilter === p
                        ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {p === 'TOUTES' ? 'Toutes les DREN' : p.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartDrenData} margin={{ top: 8, right: 12, left: -12, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '10px',
                      color: '#0f172a',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="IQSE" name="Qualité Service IQSE (%)" fill="#0D8738" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Presence" name="Présence Scolaire (%)" fill="#0284C7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="SallesDur" name="Salles en Dur (%)" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase text-slate-600 dark:text-slate-300 font-bold">
                    <th className="py-3 px-3">DREN</th>
                    <th className="py-3 px-3 text-right">Élèves</th>
                    <th className="py-3 px-3 text-right cursor-pointer hover:text-emerald-700" onClick={() => handleSortDren('strRatio')}>
                      Ratio STR ↕
                    </th>
                    <th className="py-3 px-3 text-right cursor-pointer hover:text-emerald-700" onClick={() => handleSortDren('tauxPresencePct')}>
                      Présence ↕
                    </th>
                    <th className="py-3 px-3 text-right cursor-pointer hover:text-emerald-700" onClick={() => handleSortDren('elevesPdiLive')}>
                      PDI Live ↕
                    </th>
                    <th className="py-3 px-3 text-right">Écoles Crise / ETA</th>
                    <th className="py-3 px-3 text-right cursor-pointer hover:text-emerald-700" onClick={() => handleSortDren('risqueDecrochagePct')}>
                      Risque Abandon ↕
                    </th>
                    <th className="py-3 px-3 text-right cursor-pointer hover:text-emerald-700" onClick={() => handleSortDren('iqse')}>
                      IQSE ↕
                    </th>
                    <th className="py-3 px-3 text-right cursor-pointer hover:text-emerald-700" onClick={() => handleSortDren('ifd')}>
                      IFD ↕
                    </th>
                    <th className="py-3 px-3">Priorité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                  {sortedScorecards.map((r: RegionalPlanningScorecard) => (
                    <tr key={r.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                        {r.region} <span className="text-[10px] font-mono text-slate-500">({r.code})</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-800 dark:text-slate-200">
                        {r.inscrits.toLocaleString('fr-FR')}
                      </td>
                      <td className={`py-3 px-3 text-right font-mono font-bold ${r.strRatio > 55 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {r.strRatio}:1
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-800 dark:text-slate-200">
                        {r.tauxPresencePct}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-blue-700 dark:text-blue-400 font-semibold">
                        {r.elevesPdiLive.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {r.ecolesCriseLive} sites · {r.tentesManquantesLive} tentes
                      </td>
                      <td className={`py-3 px-3 text-right font-mono font-bold ${r.risqueDecrochagePct > 10 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {r.risqueDecrochagePct}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-black text-emerald-800 dark:text-emerald-300">
                        {r.iqse}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-blue-700 dark:text-blue-300">
                        {r.ifd}%
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                            r.prioritePlanification === 'URGENCE_ABSOLUE'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
                              : r.prioritePlanification === 'PRIORITE_HAUTE'
                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                          }`}
                        >
                          {r.prioritePlanification.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VUE 4 : SIMULATEUR PRÉVISIONNEL DE PLANIFICATION */}
      {activeTab === 'SIMULATEUR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Paramètres d'arbitrage */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-5">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Leviers de Planification & Allocation LOLF</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Ajustez les cibles d'intervention pour simuler en direct l'impact sur la qualité de service nationale et les besoins budgétaires.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Recrutement / Redéploiement Enseignants</span>
                  <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                    +{simInput.nouveauxEnseignants.toLocaleString('fr-FR')} postes
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8000}
                  step={250}
                  value={simInput.nouveauxEnseignants}
                  onChange={e => setSimInput(s => ({ ...s, nouveauxEnseignants: Number(e.target.value) }))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Construction Salles en Dur (Zéro Paillote)</span>
                  <span className="font-mono font-black text-amber-700 dark:text-amber-400 tabular-nums">
                    +{simInput.nouvellesSallesDur.toLocaleString('fr-FR')} salles
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4000}
                  step={100}
                  value={simInput.nouvellesSallesDur}
                  onChange={e => setSimInput(s => ({ ...s, nouvellesSallesDur: Number(e.target.value) }))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Extension Cantines Scolaires (Zones Rurales)</span>
                  <span className="font-mono font-black text-blue-700 dark:text-blue-400 tabular-nums">
                    +{simInput.nouvellesCantinesEcoles.toLocaleString('fr-FR')} écoles
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1500}
                  step={50}
                  value={simInput.nouvellesCantinesEcoles}
                  onChange={e => setSimInput(s => ({ ...s, nouvellesCantinesEcoles: Number(e.target.value) }))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Kits & Espaces d'Urgence ESU / PDI</span>
                  <span className="font-mono font-black text-purple-700 dark:text-purple-400 tabular-nums">
                    +{simInput.kitsUrgenceEsu.toLocaleString('fr-FR')} dotations
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2500}
                  step={100}
                  value={simInput.kitsUrgenceEsu}
                  onChange={e => setSimInput(s => ({ ...s, kitsUrgenceEsu: Number(e.target.value) }))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Résultats prévisionnels */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Projection d'Impact & Coût Budgétaire LOLF Estimé</span>
              </h3>
              <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                Horizon : {simulationResult.horizonMois} mois
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <div className="text-[10px] font-bold text-emerald-900 dark:text-emerald-300 uppercase">IQSE Projeté</div>
                <div className="text-xl font-black text-emerald-950 dark:text-white mt-1">
                  {simulationResult.iqseProjete}%
                </div>
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  +{simulationResult.gainIqsePoints} pts vs actuel
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                <div className="text-[10px] font-bold text-blue-900 dark:text-blue-300 uppercase">Ratio STR National</div>
                <div className="text-xl font-black text-blue-950 dark:text-white mt-1">
                  {simulationResult.strProjete}:1
                </div>
                <div className="text-[11px] text-blue-800 dark:text-blue-300">
                  Actuel : {simulationResult.strActuel}:1
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <div className="text-[10px] font-bold text-amber-900 dark:text-amber-300 uppercase">Recul Abandon</div>
                <div className="text-xl font-black text-amber-950 dark:text-white mt-1">
                  -{simulationResult.reductionRisqueAbandonPct} pts
                </div>
                <div className="text-[11px] text-amber-800 dark:text-amber-300">
                  {simulationResult.elevesImpactesPositivement.toLocaleString('fr-FR')} bénéficiaires
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase">Enveloppe LOLF</div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {simulationResult.budgetRequisMilliardsFcfa} Mrds
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">FCFA (État + PTF)</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">Ventilation Financement LOLF Requis :</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Masse Salariale RH</span>
                  <strong className="text-slate-900 dark:text-white">{simulationResult.detailBudget.recrutementRhMilliards} Mrds FCFA</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Chantiers DIES</span>
                  <strong className="text-slate-900 dark:text-white">{simulationResult.detailBudget.infrastructuresDurMilliards} Mrds FCFA</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Cantines PAM</span>
                  <strong className="text-slate-900 dark:text-white">{simulationResult.detailBudget.cantinesScolairesMilliards} Mrds FCFA</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Kits Urgence ESU</span>
                  <strong className="text-slate-900 dark:text-white">{simulationResult.detailBudget.kitsUrgenceEsuMilliards} Mrds FCFA</strong>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportPdf}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger le Cahier de Planification PDF Certifié</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
