/**
 * Hub CAMOS — Performance, Défis Majeurs & Solutions de Chaque Acteur
 * Couvre les 6 niveaux : Primature CAMOS, 6 Ministères Sectoriels, ANFICT/EPA, 8 PTF FCSE,
 * les 8 DREN/URSE et les Fédérations CGDES/COGES (18 710 comités).
 */

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  MessageSquare,
  Plus,
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  Wrench,
  ArrowRight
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
import { SIGEAUser } from '../../../types/sigea';
import {
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../../common/InstitutionalHeaderBanner';
import {
  ActorCategoryGroup,
  ActorChallengeItem,
  CamosActorPerformanceRecord,
  CamosGovernanceEnrichmentService,
  ChallengeCategory,
  SolutionStatus
} from '../../../services/camosGovernanceEnrichmentService';

interface CamosActorPerformanceHubProps {
  currentUser: SIGEAUser;
  performances: CamosActorPerformanceRecord[];
  onPerformancesChange: (next: CamosActorPerformanceRecord[]) => void;
  onNotify: (msg: string) => void;
  onOpenDialogueWithActor: (actorStructure: string, linkedId: string) => void;
  initialLinkedEntityFilter?: string | null;
}

const GROUP_LABELS: { id: 'ALL' | ActorCategoryGroup; label: string }[] = [
  { id: 'ALL', label: 'Tous les Acteurs (18)' },
  { id: 'PRIMATURE_CABINET', label: 'Primature CAMOS' },
  { id: 'MINISTERE_SECTORIEL', label: '6 Ministères' },
  { id: 'EPA_AGENCE', label: 'ANFICT & EPA' },
  { id: 'DREN_URSE', label: '8 DREN / URSE' },
  { id: 'PTF_BAILLEUR', label: 'Pool 8 PTF' },
  { id: 'COLLECTIVITE_CGDES', label: 'CGDES / Villages' }
];

const CHALLENGE_CAT_LABELS: Record<ChallengeCategory, string> = {
  FINANCE_TRESOR: 'Finances & Trésor',
  RH_CAPACITES: 'RH & Capacités',
  INFRA_TERRAIN: 'Infrastructures & Terrain',
  INTEROPERABILITE: 'Interopérabilité SI',
  SECURITE_ESU: 'Sécurité & ESU',
  MARCHES_SIGMAP: 'Marchés SIGMAP / ANO'
};

export const CamosActorPerformanceHub: React.FC<CamosActorPerformanceHubProps> = ({
  currentUser,
  performances,
  onPerformancesChange,
  onNotify,
  onOpenDialogueWithActor,
  initialLinkedEntityFilter
}) => {
  const [voletFilter, setVoletFilter] = useState<'ALL' | 'MINISTERES_ETAT' | 'PARTENAIRES_PTF'>('ALL');
  const [groupFilter, setGroupFilter] = useState<'ALL' | ActorCategoryGroup>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PERFORMANT' | 'VIGILANCE' | 'CRITIQUE'>('ALL');
  const [challengeCatFilter, setChallengeCatFilter] = useState<'ALL' | ChallengeCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState(initialLinkedEntityFilter || '');

  const [challengeFormActorId, setChallengeFormActorId] = useState<string | null>(null);
  const [newChallenge, setNewChallenge] = useState({
    titre: '',
    categorie: 'INFRA_TERRAIN' as ChallengeCategory,
    severite: 'HAUTE' as ActorChallengeItem['severite'],
    impactQuantifie: ''
  });

  const [solutionFormActorId, setSolutionFormActorId] = useState<string | null>(null);
  const [newSolution, setNewSolution] = useState({
    defiLieId: '',
    titre: '',
    description: '',
    responsable: '',
    echeance: '2027-03-31',
    gainAttendu: '',
    statut: 'PROPOSEE' as SolutionStatus
  });

  const filteredActors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return performances.filter((a) => {
      if (voletFilter === 'MINISTERES_ETAT' && a.groupe === 'PTF_BAILLEUR') return false;
      if (voletFilter === 'PARTENAIRES_PTF' && a.groupe !== 'PTF_BAILLEUR') return false;
      if (groupFilter !== 'ALL' && a.groupe !== groupFilter) return false;
      if (statusFilter !== 'ALL' && a.statutPerformance !== statusFilter) return false;
      if (
        challengeCatFilter !== 'ALL' &&
        !a.defisMajeurs.some((d) => d.categorie === challengeCatFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        a.nomActeur.toLowerCase().includes(q) ||
        a.sigle.toLowerCase().includes(q) ||
        a.responsable.toLowerCase().includes(q) ||
        (a.entiteIdLie || '').toLowerCase().includes(q) ||
        a.defisMajeurs.some((d) => d.titre.toLowerCase().includes(q)) ||
        a.solutionsActives.some((s) => s.titre.toLowerCase().includes(q))
      );
    });
  }, [performances, voletFilter, groupFilter, statusFilter, challengeCatFilter, searchQuery]);

  const kpis = useMemo(() => {
    const avgScore =
      performances.reduce((acc, a) => acc + a.scorePerformanceGlobal, 0) / Math.max(1, performances.length);
    const totalDefis = performances.reduce((acc, a) => acc + a.defisMajeurs.length, 0);
    const critDefis = performances.reduce(
      (acc, a) => acc + a.defisMajeurs.filter((d) => d.severite === 'CRITIQUE').length,
      0
    );
    const allSols = performances.flatMap((a) => a.solutionsActives);
    const solsDeployOrActive = allSols.filter((s) => s.statut !== 'PROPOSEE').length;
    const vigilCount = performances.filter((a) => a.statutPerformance !== 'PERFORMANT').length;

    const stateActors = performances.filter((a) => a.groupe !== 'PTF_BAILLEUR');
    const ptfActors = performances.filter((a) => a.groupe === 'PTF_BAILLEUR');
    const stateAvgScore =
      stateActors.reduce((acc, a) => acc + a.scorePerformanceGlobal, 0) / Math.max(1, stateActors.length);
    const ptfAvgScore =
      ptfActors.reduce((acc, a) => acc + a.scorePerformanceGlobal, 0) / Math.max(1, ptfActors.length);

    return {
      avgScore: avgScore.toFixed(1),
      totalDefis,
      critDefis,
      totalSols: allSols.length,
      solsDeployOrActive,
      vigilCount,
      stateCount: stateActors.length,
      ptfCount: ptfActors.length,
      stateAvgScore: stateAvgScore.toFixed(1),
      ptfAvgScore: ptfAvgScore.toFixed(1)
    };
  }, [performances]);

  const chartData = useMemo(
    () =>
      filteredActors.slice(0, 12).map((a) => ({
        name: a.sigle.replace('DREN/URSE ', '').replace(' · ', ' '),
        score: a.scorePerformanceGlobal,
        budget: a.tauxExecutionBudgPct,
        fiabilite: a.fiabiliteDonneesPct
      })),
    [filteredActors]
  );

  const handleSubmitChallenge = (e: React.FormEvent, actor: CamosActorPerformanceRecord) => {
    e.preventDefault();
    if (!newChallenge.titre.trim()) return;
    const updated = CamosGovernanceEnrichmentService.addChallengeForActor(
      actor.id,
      {
        titre: newChallenge.titre.trim(),
        categorie: newChallenge.categorie,
        severite: newChallenge.severite,
        impactQuantifie: newChallenge.impactQuantifie.trim() || 'Impact opérationnel en cours d’évaluation CAMOS'
      },
      currentUser
    );
    onPerformancesChange(updated);
    setChallengeFormActorId(null);
    setNewChallenge({
      titre: '',
      categorie: 'INFRA_TERRAIN',
      severite: 'HAUTE',
      impactQuantifie: ''
    });
    onNotify(`Nouveau défi enregistré pour ${actor.sigle} et journalisé WORM.`);
  };

  const handleSubmitSolution = (e: React.FormEvent, actor: CamosActorPerformanceRecord) => {
    e.preventDefault();
    if (!newSolution.titre.trim()) return;
    const updated = CamosGovernanceEnrichmentService.addSolutionForActor(
      actor.id,
      {
        defiLieId: newSolution.defiLieId || undefined,
        titre: newSolution.titre.trim(),
        description: newSolution.description.trim() || 'Action corrective interministérielle pilotée par CAMOS.',
        responsable: newSolution.responsable.trim() || actor.responsable,
        echeance: newSolution.echeance,
        gainAttendu: newSolution.gainAttendu.trim() || 'Amélioration directe du score de performance',
        statut: newSolution.statut
      },
      currentUser
    );
    onPerformancesChange(updated);
    setSolutionFormActorId(null);
    setNewSolution({
      defiLieId: '',
      titre: '',
      description: '',
      responsable: '',
      echeance: '2027-03-31',
      gainAttendu: '',
      statut: 'PROPOSEE'
    });
    onNotify(`Solution enregistrée et affectée à ${actor.sigle}.`);
  };

  const handleAdvanceSolution = (
    actorId: string,
    solId: string,
    currentStatus: SolutionStatus,
    currentPct: number
  ) => {
    const nextPct = Math.min(100, currentPct + 20);
    const nextStatus: SolutionStatus =
      nextPct >= 100
        ? 'DEPLOYEE'
        : currentStatus === 'PROPOSEE'
          ? 'EN_COURS_IMPLEMENTATION'
          : currentStatus;
    const updated = CamosGovernanceEnrichmentService.advanceSolutionProgress(
      actorId,
      solId,
      nextStatus,
      nextPct,
      currentUser
    );
    onPerformancesChange(updated);
    onNotify(
      nextStatus === 'DEPLOYEE'
        ? 'Solution marquée Déployée (100%) — Score de performance de l’acteur recalculé.'
        : `Avancement de la solution actualisé à ${nextPct}% (${nextStatus.replace(/_/g, ' ')}).`
    );
  };

  return (
    <div className="space-y-4">
      {/* En-tête synthétique & 4 KPIs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4">
        <InstitutionalTrackingHeader
          variant="subtle"
          icon={Activity}
          kickerSegments={['Observatoire CAMOS Primature', '6 Niveaux Institutionnels']}
          title="Observatoire Performance, Défis & Solutions par Acteur"
          description="Visibilité intégrale de la CAMOS sur chaque ministère, agence EPA/ANFICT, partenaire FCSE, DREN/URSE et fédération CGDES."
          actions={
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-200 tabular-nums">
              <span>Indice moyen : <strong className="text-slate-900 dark:text-white">{kpis.avgScore}%</strong></span>
              <span>·</span>
              <span>Sous vigilance : <strong className="text-amber-700 dark:text-amber-400">{kpis.vigilCount}</strong></span>
              <span>·</span>
              <span>Défis critiques : <strong className="text-rose-700 dark:text-rose-400">{kpis.critDefis}/{kpis.totalDefis}</strong></span>
              <span>·</span>
              <span>Solutions actives : <strong className="text-emerald-700 dark:text-emerald-400">{kpis.solsDeployOrActive}/{kpis.totalSols}</strong></span>
            </div>
          }
        />

        {/* Séparation stricte Volet Ministères / État vs Volet Partenaires PTF */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL' as const, label: `Tous Volets (${performances.length})` },
              { id: 'MINISTERES_ETAT' as const, label: `Volet Ministères, État & DREN (${kpis.stateCount})` },
              { id: 'PARTENAIRES_PTF' as const, label: `Volet Partenaires PTF / FCSE (${kpis.ptfCount})` }
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setVoletFilter(v.id);
                  if (v.id === 'PARTENAIRES_PTF') setGroupFilter('PTF_BAILLEUR');
                  else if (v.id === 'MINISTERES_ETAT' && groupFilter === 'PTF_BAILLEUR') setGroupFilter('ALL');
                  else if (v.id === 'ALL') setGroupFilter('ALL');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  voletFilter === v.id
                    ? 'bg-[#064E3B] dark:bg-[#15803D] text-white border-[#064E3B] dark:border-emerald-500 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#BBF7D0] dark:border-emerald-800 text-[#064E3B] dark:text-emerald-200 font-bold">
              Volet Ministères &amp; État : <strong className="font-black">{kpis.stateAvgScore}%</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200 font-bold">
              Volet Partenaires PTF : <strong className="font-black">{kpis.ptfAvgScore}%</strong>
            </span>
          </div>
        </div>

        {/* Barre de filtrage multi-axes */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {GROUP_LABELS.filter((g) => {
              if (voletFilter === 'MINISTERES_ETAT') return g.id !== 'PTF_BAILLEUR';
              if (voletFilter === 'PARTENAIRES_PTF') return g.id === 'PTF_BAILLEUR';
              return true;
            }).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroupFilter(g.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  groupFilter === g.id
                    ? 'bg-[#064E3B] dark:bg-[#15803D] text-white border-[#064E3B] dark:border-emerald-500 shadow-2xs'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Acteur, défi, solution..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Tous Statuts</option>
              <option value="PERFORMANT">Performant (≥ 80%)</option>
              <option value="VIGILANCE">Vigilance (70–79%)</option>
              <option value="CRITIQUE">Critique (&lt; 70%)</option>
            </select>

            <select
              value={challengeCatFilter}
              onChange={(e) => setChallengeCatFilter(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Tous Types de Défis</option>
              {Object.entries(CHALLENGE_CAT_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Graphique comparatif des performances acteurs */}
        {chartData.length > 0 && (
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fontWeight: 600 }}
                  angle={-18}
                  textAnchor="end"
                  height={48}
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    `${Number(val).toFixed(1)}%`,
                    name === 'score'
                      ? 'Score Global CAMOS'
                      : name === 'budget'
                        ? 'Exéc. Budgétaire'
                        : 'Fiabilité SIGEA'
                  ]}
                />
                <Legend
                  formatter={(val) =>
                    val === 'score'
                      ? 'Score Performance'
                      : val === 'budget'
                        ? 'Exécution Budgétaire'
                        : 'Fiabilité Données'
                  }
                />
                <Bar dataKey="score" fill="#0d8738" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="budget" fill="#0284c7" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="fiabilite" fill="#d97706" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Liste détaillée des acteurs : Performance, Réalisations, Défis, Solutions */}
      <div className="space-y-4">
        {filteredActors.map((actor) => {
          const scoreTone =
            actor.statutPerformance === 'PERFORMANT'
              ? 'text-emerald-700 dark:text-emerald-400'
              : actor.statutPerformance === 'VIGILANCE'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-rose-700 dark:text-rose-400';

          return (
            <div
              key={actor.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-2xs"
            >
              {/* En-tête Acteur (aucune pilule statique) */}
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span className="font-mono uppercase text-slate-700 dark:text-slate-200">{actor.sigle}</span>
                    <span>·</span>
                    <span>{actor.niveauTerritorial}</span>
                    <span>·</span>
                    <span className={`font-bold ${scoreTone}`}>{actor.statutPerformance}</span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">{actor.nomActeur}</h3>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Responsable suivi : <strong className="text-slate-800 dark:text-slate-100">{actor.responsable}</strong>
                  </div>
                </div>

                {/* Métriques tabulaires + actions rapides */}
                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="grid grid-cols-4 gap-3 text-right tabular-nums">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Score</div>
                      <div className={`text-base font-black flex items-center justify-end gap-1 ${scoreTone}`}>
                        <span>{actor.scorePerformanceGlobal}%</span>
                        {actor.tendance === 'HAUSSE' ? (
                          <TrendingUp className="w-3.5 h-3.5" />
                        ) : actor.tendance === 'BAISSE' ? (
                          <TrendingDown className="w-3.5 h-3.5" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" />
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Budget</div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {actor.tauxExecutionBudgPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Physique</div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {actor.tauxExecutionPhysPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Fiabilité / Délai</div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {actor.fiabiliteDonneesPct}% · {actor.delaiMoyenTraitementJours}j
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDialogueWithActor(actor.sigle, actor.entiteIdLie || actor.id)}
                    className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Interpeller l&apos;acteur</span>
                  </button>
                </div>
              </div>

              {/* Réalisations clés */}
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Acquis &amp; Réalisations Validés
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {actor.realisationsCles.map((rel) => (
                    <div
                      key={rel}
                      className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-2.5 py-2 flex items-start gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{rel}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grille 2 colonnes sans bordures imbriquées : Défis vs Solutions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                {/* Colonne 1 : Défis Majeurs */}
                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      <span>Défis &amp; Goulots Identifiés ({actor.defisMajeurs.length})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setChallengeFormActorId((prev) => (prev === actor.id ? null : actor.id))
                      }
                      className="text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Signaler un Défi</span>
                    </button>
                  </div>

                  {challengeFormActorId === actor.id && (
                    <form
                      onSubmit={(e) => handleSubmitChallenge(e, actor)}
                      className="p-2.5 rounded-lg bg-white dark:bg-slate-900 space-y-2 text-xs"
                    >
                      <input
                        required
                        type="text"
                        placeholder="Intitulé du défi ou blocage terrain..."
                        value={newChallenge.titre}
                        onChange={(e) => setNewChallenge((p) => ({ ...p, titre: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newChallenge.categorie}
                          onChange={(e) =>
                            setNewChallenge((p) => ({ ...p, categorie: e.target.value as ChallengeCategory }))
                          }
                          className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          {Object.entries(CHALLENGE_CAT_LABELS).map(([k, lbl]) => (
                            <option key={k} value={k}>
                              {lbl}
                            </option>
                          ))}
                        </select>
                        <select
                          value={newChallenge.severite}
                          onChange={(e) =>
                            setNewChallenge((p) => ({
                              ...p,
                              severite: e.target.value as ActorChallengeItem['severite']
                            }))
                          }
                          className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          <option value="CRITIQUE">Sévérité Critique</option>
                          <option value="HAUTE">Sévérité Haute</option>
                          <option value="MODEREE">Sévérité Modérée</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Impact quantifié (ex: retard 12j, 42 classes...)"
                        value={newChallenge.impactQuantifie}
                        onChange={(e) => setNewChallenge((p) => ({ ...p, impactQuantifie: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setChallengeFormActorId(null)}
                          className={INSTITUTIONAL_BUTTON_STYLES.surfaceOutline}
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className={INSTITUTIONAL_BUTTON_STYLES.heroDanger}
                        >
                          Enregistrer Défi
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
                    {actor.defisMajeurs.map((defi) => (
                      <div key={defi.id} className="py-2 first:pt-0 last:pb-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span
                            className={
                              defi.severite === 'CRITIQUE'
                                ? 'text-rose-700 dark:text-rose-400'
                                : defi.severite === 'HAUTE'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-slate-600 dark:text-slate-400'
                            }
                          >
                            {defi.severite}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-600 dark:text-slate-300">
                            {CHALLENGE_CAT_LABELS[defi.categorie]}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {defi.dateIdentification}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{defi.titre}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">{defi.impactQuantifie}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Colonne 2 : Solutions Proposées & En Cours */}
                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Solutions Proposées &amp; En Cours ({actor.solutionsActives.length})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSolutionFormActorId((prev) => (prev === actor.id ? null : actor.id))
                      }
                      className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Proposer une Solution</span>
                    </button>
                  </div>

                  {solutionFormActorId === actor.id && (
                    <form
                      onSubmit={(e) => handleSubmitSolution(e, actor)}
                      className="p-2.5 rounded-lg bg-white dark:bg-slate-900 space-y-2 text-xs"
                    >
                      <input
                        required
                        type="text"
                        placeholder="Titre de la solution proposée ou action corrective..."
                        value={newSolution.titre}
                        onChange={(e) => setNewSolution((p) => ({ ...p, titre: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <textarea
                        rows={2}
                        placeholder="Modalités d'exécution interministérielle..."
                        value={newSolution.description}
                        onChange={(e) => setNewSolution((p) => ({ ...p, description: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newSolution.defiLieId}
                          onChange={(e) => setNewSolution((p) => ({ ...p, defiLieId: e.target.value }))}
                          className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          <option value="">Défi associé (optionnel)</option>
                          {actor.defisMajeurs.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.titre.slice(0, 42)}...
                            </option>
                          ))}
                        </select>
                        <select
                          value={newSolution.statut}
                          onChange={(e) =>
                            setNewSolution((p) => ({ ...p, statut: e.target.value as SolutionStatus }))
                          }
                          className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          <option value="PROPOSEE">Proposée</option>
                          <option value="EN_COURS_IMPLEMENTATION">En cours d&apos;implémentation</option>
                          <option value="DEPLOYEE">Déployée</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Responsable désigné"
                          value={newSolution.responsable}
                          onChange={(e) => setNewSolution((p) => ({ ...p, responsable: e.target.value }))}
                          className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                        <input
                          type="text"
                          placeholder="Gain attendu (ex: -10j délai)"
                          value={newSolution.gainAttendu}
                          onChange={(e) => setNewSolution((p) => ({ ...p, gainAttendu: e.target.value }))}
                          className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSolutionFormActorId(null)}
                          className={INSTITUTIONAL_BUTTON_STYLES.surfaceOutline}
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
                        >
                          Valider Solution
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
                    {actor.solutionsActives.map((sol) => (
                      <div key={sol.id} className="py-2 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                              <span
                                className={
                                  sol.statut === 'DEPLOYEE'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : sol.statut === 'EN_COURS_IMPLEMENTATION'
                                      ? 'text-sky-700 dark:text-sky-400'
                                      : 'text-amber-700 dark:text-amber-400'
                                }
                              >
                                {sol.statut.replace(/_/g, ' ')}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-600 dark:text-slate-300">{sol.responsable}</span>
                              <span className="text-slate-400">·</span>
                              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                Échéance {sol.echeance}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">{sol.titre}</div>
                          </div>

                          <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                            {sol.avancementPct}%
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-600 dark:text-slate-300">{sol.description}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                          <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                            Impact visé : {sol.gainAttendu}
                          </span>
                          {sol.statut !== 'DEPLOYEE' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleAdvanceSolution(actor.id, sol.id, sol.statut, sol.avancementPct)
                              }
                              className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
                            >
                              <Wrench className="w-3 h-3" />
                              <span>Avancer (+20%)</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredActors.length === 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Aucun acteur ne correspond aux filtres sélectionnés.
          </div>
        )}
      </div>
    </div>
  );
};
