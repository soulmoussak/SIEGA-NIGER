import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Search,
  RotateCcw,
  Check,
  Filter,
  GitBranch,
  MapPin,
  UserCheck,
  CalendarClock
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  WorkflowIntelligenceService,
  ConseilProactifWorkflow,
  ConseilPriorite
} from '../../services/workflowIntelligenceService';

interface ProactiveWorkflowAdviceWidgetProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
}

type UrgencyWindowFilter = 'TOUS' | ConseilPriorite;

const PRIORITY_META: Record<
  ConseilPriorite,
  {
    label: string;
    dotClass: string;
    countdownClass: string;
    rowAccentClass: string;
  }
> = {
  CRITIQUE_RETARD: {
    label: 'Critique / Retard J0',
    dotClass: 'bg-rose-600 dark:bg-rose-400',
    countdownClass: 'text-rose-700 dark:text-rose-300 font-bold',
    rowAccentClass: 'bg-rose-50/40 dark:bg-rose-950/20',
  },
  IMMINENT_48H: {
    label: 'Échéance ≤ 48h',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    countdownClass: 'text-amber-700 dark:text-amber-300 font-bold',
    rowAccentClass: 'bg-amber-50/35 dark:bg-amber-950/15',
  },
  ANTICIPATION_J5: {
    label: 'À anticiper (≤ 5j)',
    dotClass: 'bg-blue-600 dark:bg-blue-400',
    countdownClass: 'text-blue-700 dark:text-blue-300 font-semibold',
    rowAccentClass: 'bg-white dark:bg-slate-900',
  },
};

export const ProactiveWorkflowAdviceWidget: React.FC<ProactiveWorkflowAdviceWidgetProps> = ({
  currentUser,
  onNavigateToModule,
}) => {
  const [conseils, setConseils] = useState<ConseilProactifWorkflow[]>(() =>
    WorkflowIntelligenceService.getConseilsProactifs(false)
  );
  const [windowFilter, setWindowFilter] = useState<UrgencyWindowFilter>('TOUS');
  const [departementFilter, setDepartementFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const refreshConseils = useCallback(() => {
    setConseils(WorkflowIntelligenceService.getConseilsProactifs(false));
  }, []);

  useEffect(() => {
    refreshConseils();
    const unsubscribe = WorkflowIntelligenceService.subscribe(refreshConseils);
    return unsubscribe;
  }, [refreshConseils]);

  const showToast = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 4500);
  };

  const departementsDisponibles = useMemo(() => {
    const set = new Set<string>();
    conseils.forEach((c) => {
      if (c.departement) set.add(c.departement);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [conseils]);

  const kpis = useMemo(() => {
    const total = conseils.length;
    const critiques = conseils.filter((c) => c.priorite === 'CRITIQUE_RETARD').length;
    const imminents = conseils.filter((c) => c.priorite === 'IMMINENT_48H').length;
    const avgRestant =
      total > 0
        ? Number(
            (
              conseils.reduce((acc, c) => acc + Math.max(0, c.joursRestants), 0) / total
            ).toFixed(1)
          )
        : 0;
    return { total, critiques, imminents, avgRestant };
  }, [conseils]);

  const filteredConseils = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return conseils.filter((c) => {
      if (windowFilter !== 'TOUS' && c.priorite !== windowFilter) return false;
      if (departementFilter !== 'ALL' && c.departement !== departementFilter) return false;
      if (q) {
        const haystack = `${c.titreDossier} ${c.actionRecommandee} ${c.departement} ${c.region} ${c.acteurAttendu} ${c.codeReference} ${c.categorieMetier}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [conseils, windowFilter, departementFilter, searchQuery]);

  const displayedConseils = showAll ? filteredConseils : filteredConseils.slice(0, 5);

  const handleOpenWorkflow = (conseil: ConseilProactifWorkflow) => {
    WorkflowIntelligenceService.setNavigationIntent({
      workflowId: conseil.sourceType === 'WORKFLOW' ? conseil.sourceId : undefined,
      validationId: conseil.sourceType === 'VALIDATION' ? conseil.sourceId : undefined,
      departementFilter: conseil.departement,
      targetView: conseil.sourceType === 'WORKFLOW' ? 'DETAIL' : 'KANBAN',
    });
    if (onNavigateToModule) {
      onNavigateToModule('WORKFLOWS', 'wf_visas');
    }
  };

  const handleOpenBottlenecks = () => {
    WorkflowIntelligenceService.setNavigationIntent({
      targetView: 'INSIGHTS',
    });
    if (onNavigateToModule) {
      onNavigateToModule('WORKFLOWS', 'wf_insights');
    }
  };

  const handleRelancer = async (conseil: ConseilProactifWorkflow) => {
    setProcessingId(conseil.id);
    await WorkflowIntelligenceService.relancerDossier(conseil, currentUser);
    refreshConseils();
    setProcessingId(null);
    showToast(
      `Relance officielle transmise à « ${conseil.acteurAttendu} » (${conseil.departement}) et tracée au journal d'audit.`
    );
  };

  const handleMarquerTraite = async (conseil: ConseilProactifWorkflow) => {
    setProcessingId(conseil.id);
    await WorkflowIntelligenceService.marquerConseilTraite(conseil, currentUser);
    refreshConseils();
    setProcessingId(null);
    showToast(`Conseil sur « ${conseil.codeReference} » marqué comme traité.`);
  };

  const handleResetFiltersAndAdvice = () => {
    setWindowFilter('TOUS');
    setDepartementFilter('ALL');
    setSearchQuery('');
    WorkflowIntelligenceService.reinitialiserConseils();
    refreshConseils();
    showToast('Liste complète des conseils proactifs actualisée.');
  };

  const formatCountdown = (joursRestants: number) => {
    if (joursRestants < 0) {
      const r = Math.abs(joursRestants);
      return `Retard ${r}j`;
    }
    if (joursRestants === 0) return 'Échéance J0';
    return `Reste ${joursRestants}j`;
  };

  return (
    <section
      id="section-conseils-proactifs"
      aria-label="Conseils Proactifs sur les échéances Workflows"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 scroll-mt-4"
    >
      {/* En-tête */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Conseils Proactifs — Actions Prioritaires Workflows
              </h3>
              <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                · {kpis.total} action{kpis.total > 1 ? 's' : ''} détectée{kpis.total > 1 ? 's' : ''}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Recommandations automatisées générées à partir des dates limites approchantes et retards SLA des circuits administratifs en cours.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenBottlenecks}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <GitBranch className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Insights d&apos;Efficacité</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToModule && onNavigateToModule('WORKFLOWS', 'wf_instances')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <span>Ouvrir Module Workflows</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bandeau de synthèse chiffrée (tabular-nums) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Actions Prioritaires</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {kpis.total}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Circuits actifs surveillés
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Critiques / Retard J0</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-xl font-black text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
            {kpis.critiques}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Intervention immédiate requise
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Échéances ≤ 48h</span>
            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
            {kpis.imminents}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Relance préventive conseillée
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Marge Moyenne Restante</span>
            <CalendarClock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {kpis.avgRestant} j
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Avant expiration globale SLA
          </div>
        </div>
      </div>

      {/* Barre de filtres interactifs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'TOUS', label: `Toutes (${conseils.length})` },
              { id: 'CRITIQUE_RETARD', label: `Retard / J0 (${kpis.critiques})` },
              { id: 'IMMINENT_48H', label: `≤ 48h (${kpis.imminents})` },
              {
                id: 'ANTICIPATION_J5',
                label: `À anticiper (${Math.max(0, conseils.length - kpis.critiques - kpis.imminents)})`,
              },
            ] as const
          ).map((tab) => {
            const isActive = windowFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setWindowFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer dossier, acteur..."
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              aria-label="Filtrer par département"
              value={departementFilter}
              onChange={(e) => setDepartementFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
            >
              <option value="ALL">Tous départements</option>
              {departementsDisponibles.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Confirmation action */}
      {feedbackNotice && (
        <div className="px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{feedbackNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackNotice(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:underline text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Liste des Conseils Proactifs */}
      {conseils.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5">
          <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Toutes les actions prioritaires ont été traitées
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Aucun dossier urgent en attente dans votre file de conseils proactifs.
          </p>
          <button
            type="button"
            onClick={handleResetFiltersAndAdvice}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réafficher tous les conseils actifs</span>
          </button>
        </div>
      ) : displayedConseils.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Aucun conseil ne correspond aux filtres sélectionnés
          </div>
          <button
            type="button"
            onClick={() => {
              setWindowFilter('TOUS');
              setDepartementFilter('ALL');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser les filtres</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {displayedConseils.map((conseil) => {
            const meta = PRIORITY_META[conseil.priorite];
            const isBusy = processingId === conseil.id;

            return (
              <div
                key={conseil.id}
                className={`p-3.5 sm:p-4 transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${meta.rowAccentClass}`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  {/* Ligne 1 : Statut priorité + compte à rebours + métadonnées unboxed séparées par · */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} />
                      <span>{meta.label}</span>
                    </span>
                    <span className={`font-mono tabular-nums ${meta.countdownClass}`}>
                      · {formatCountdown(conseil.joursRestants)}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      Éch. {conseil.dateEcheanceStr}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      {conseil.departement} ({conseil.region})
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {conseil.codeReference} · {conseil.etapeProgression}
                    </span>
                  </div>

                  {/* Ligne 2 : Action recommandée */}
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {conseil.actionRecommandee}
                  </h4>

                  {/* Ligne 3 : Dossier concerné + justification */}
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {conseil.titreDossier}
                    </span>
                    {' — '}
                    {conseil.justificationEcheance}
                  </p>

                  {/* Ligne 4 : Acteur attendu & état de relance */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="w-3 h-3 text-slate-400" />
                      Attendu : <strong className="text-slate-700 dark:text-slate-300">{conseil.acteurAttendu}</strong>
                    </span>
                    <span>· {conseil.categorieMetier}</span>
                    {conseil.isRelanced && (
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        · Relance transmise
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions directes */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRelancer(conseil)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      conseil.isRelanced
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>{conseil.isRelanced ? 'Relancé' : 'Relancer'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleMarquerTraite(conseil)}
                    title="Marquer ce conseil comme traité"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Traité</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenWorkflow(conseil)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                  >
                    <span>Traiter</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pied de pagination / réinitialisation */}
      {filteredConseils.length > 5 && (
        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            Affichage de {displayedConseils.length} sur {filteredConseils.length} conseils prioritaires
          </span>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            {showAll
              ? 'Réduire la liste'
              : `Voir tous les ${filteredConseils.length} conseils`}
          </button>
        </div>
      )}
    </section>
  );
};
