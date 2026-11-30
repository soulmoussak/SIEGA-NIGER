import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Search,
  RotateCcw,
  RefreshCw,
  Users,
  Clock,
  ArrowRightLeft,
  ShieldAlert
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  DrhRecruitmentForecastEngine,
  ProactiveVacancyAlert,
  ProactiveVacancyMotif
} from '../../services/carriereMobiliteForecastService';
import { GlobalNotificationService } from '../../services/globalNotificationService';

interface ProactiveHrVacancyAlertsWidgetProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
}

type SeveriteFilter = 'TOUTES' | 'CRITIQUE' | 'HAUTE' | 'VIGILANCE';

const MOTIF_LABELS: Record<ProactiveVacancyMotif, string> = {
  RETRAITE_IMMINENTE: 'Retraites Imminentes',
  EXODE_ZONE_DIFFICILE: 'Sorties Zones Difficiles',
  RECLASSEMENT_PROMOTION: 'Promotions / Reclassements',
  DESEQUILIBRE_MUTATIONS: 'Déséquilibre Mutations'
};

export const ProactiveHrVacancyAlertsWidget: React.FC<ProactiveHrVacancyAlertsWidgetProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [alerts, setAlerts] = useState<ProactiveVacancyAlert[]>(() =>
    DrhRecruitmentForecastEngine.getProactiveVacancyAlerts()
  );
  const [lastScanAt, setLastScanAt] = useState<string>(() =>
    DrhRecruitmentForecastEngine.getProactiveState().lastScanAt
  );
  const [severiteFilter, setSeveriteFilter] = useState<SeveriteFilter>('TOUTES');
  const [regionFilter, setRegionFilter] = useState<string>('TOUTES');
  const [motifFilter, setMotifFilter] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const refreshAlerts = useCallback(() => {
    setAlerts(DrhRecruitmentForecastEngine.getProactiveVacancyAlerts());
    setLastScanAt(DrhRecruitmentForecastEngine.getProactiveState().lastScanAt);
  }, []);

  useEffect(() => {
    refreshAlerts();
    return DrhRecruitmentForecastEngine.subscribeProactiveAlerts(refreshAlerts);
  }, [refreshAlerts]);

  const showFeedback = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4200);
  };

  const regionsDisponibles = useMemo(() => {
    return Array.from(new Set(alerts.map((a) => a.region))).sort((a, b) =>
      a.localeCompare(b, 'fr')
    );
  }, [alerts]);

  const kpis = useMemo(() => {
    const totalVacants = alerts.reduce((s, a) => s + a.postesVacantsAnticipes, 0);
    const critiques = alerts.filter((a) => a.severite === 'CRITIQUE').length;
    const totalAgents = alerts.reduce((s, a) => s + a.agentsIdentifies, 0);
    const plansLances = alerts.filter((a) => a.statutAnticipation === 'PLAN_LANCE').length;
    return { totalVacants, critiques, totalAgents, plansLances };
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return alerts.filter((a) => {
      if (severiteFilter !== 'TOUTES' && a.severite !== severiteFilter) return false;
      if (regionFilter !== 'TOUTES' && a.region !== regionFilter) return false;
      if (motifFilter !== 'TOUS' && a.motifPrincipal !== motifFilter) return false;
      if (q) {
        const hay = `${a.titre} ${a.region} ${a.corpsOuDiscipline} ${a.actionRecommandee} ${a.sourceAnalyse}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [alerts, severiteFilter, regionFilter, motifFilter, searchQuery]);

  const displayedAlerts = showAll ? filteredAlerts : filteredAlerts.slice(0, 4);
  const isFiltered =
    severiteFilter !== 'TOUTES' ||
    regionFilter !== 'TOUTES' ||
    motifFilter !== 'TOUS' ||
    searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setSeveriteFilter('TOUTES');
    setRegionFilter('TOUTES');
    setMotifFilter('TOUS');
    setSearchQuery('');
  };

  const handleRunScan = () => {
    const res = DrhRecruitmentForecastEngine.runProactiveVacancyScan(
      currentUser.login || `${currentUser.prenom}.${currentUser.nom}`
    );
    refreshAlerts();
    showFeedback(
      `Analyse tendancielle actualisée : ${res.totalAlerts} alertes détectées (${res.criticalCount} critiques · ${res.anticipatedVacancies.toLocaleString('fr-FR')} postes vacants anticipés).`
    );
  };

  const handleLaunchPlan = (alert: ProactiveVacancyAlert) => {
    DrhRecruitmentForecastEngine.launchProactiveVacancyPlan(
      alert.id,
      currentUser.login || `${currentUser.prenom}.${currentUser.nom}`
    );
    refreshAlerts();
    showFeedback(
      `Plan d'anticipation enregistré pour DREN ${alert.region} (${alert.postesVacantsAnticipes} postes).`
    );
  };

  const handleBroadcast = (alert: ProactiveVacancyAlert) => {
    GlobalNotificationService.addAlert({
      category: 'GENERAL_ALERT',
      title: `Anticipation RH · ${alert.titre}`,
      message: `${alert.postesVacantsAnticipes} postes vacants anticipés sous ${alert.horizonJours} jours (${alert.corpsOuDiscipline}). ${alert.actionRecommandee}`,
      severity: alert.severite === 'CRITIQUE' ? 'CRITIQUE' : alert.severite === 'HAUTE' ? 'HAUTE' : 'NORMALE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_DRH', 'ROLE_DREN', 'ROLE_DREN_DIRECTOR', 'ROLE_DG'],
      targetRegion: alert.region,
      targetModule: alert.targetModule,
      targetSubModule: alert.targetSubModule,
      referenceDoc: alert.id,
      legalBase: 'Loi N° 2007-26 Fonction Publique · Anticipation GPEC DRH'
    });
    DrhRecruitmentForecastEngine.markAlertBroadcasted(
      alert.id,
      currentUser.login || `${currentUser.prenom}.${currentUser.nom}`
    );
    refreshAlerts();
    showFeedback(`Alerte proactive diffusée au flux ministériel pour la DREN ${alert.region}.`);
  };

  const formattedScanTime = useMemo(() => {
    try {
      return new Date(lastScanAt).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '--:--';
    }
  }, [lastScanAt]);

  return (
    <section
      aria-label="Alertes proactives sur les vacances de postes RH et mobilité"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5"
    >
      {/* En-tête */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Veille Proactive RH &amp; Mobilité</span>
            <span aria-hidden="true">·</span>
            <span>Croisement Retraites, Carrière &amp; Mutations DMM</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Analyse {formattedScanTime}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Anticipation des Postes Vacants (Tendances RH &amp; Flux de Mobilité)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed mt-1">
            Détection avancée des tensions disciplinaires et régionales avant la vacance effective des chaires, à partir des départs à la retraite à venir, des fins de séjour en zones difficiles et des reclassements de corps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunScan}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Analyser Tendances RH</span>
          </button>

          {onNavigateToModule && (
            <button
              type="button"
              onClick={() => onNavigateToModule('DRH', 'drh_sankey_mobilite')}
              className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Parcours Mobilité DRH (Sankey)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Feedback action */}
      {toastMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 text-xs font-semibold cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Bandeau KPI 4 colonnes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Postes Vacants Anticipés</span>
            <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {kpis.totalVacants.toLocaleString('fr-FR')} postes
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Sur {alerts.length} foyers de tension détectés
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Signaux Critiques (&le; 90j)</span>
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-1.5 text-xl font-bold tabular-nums text-rose-700 dark:text-rose-400">
            {kpis.critiques} alertes
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Action DRH / Recrutement prioritaire
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Agents en Trajectoire Départ</span>
            <ArrowRightLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-1.5 text-xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
            {kpis.totalAgents.toLocaleString('fr-FR')} dossiers
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Retraites + fins séjour + reclassements
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Plans d'Anticipation Lancés</span>
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-1.5 text-xl font-bold tabular-nums text-indigo-700 dark:text-indigo-400">
            {kpis.plansLances} / {alerts.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Arbitrages de remplacement engagés
          </div>
        </div>
      </div>

      {/* Barre de filtrage */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          {(
            [
              { id: 'TOUTES', label: `Toutes (${alerts.length})` },
              { id: 'CRITIQUE', label: 'Critiques' },
              { id: 'HAUTE', label: 'Hautes' },
              { id: 'VIGILANCE', label: 'Vigilance' }
            ] as Array<{ id: SeveriteFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSeveriteFilter(tab.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                severiteFilter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="DREN, discipline, motif..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-44 sm:w-52"
            />
          </div>

          <select
            aria-label="Filtrer par DREN"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="TOUTES">Toutes DREN</option>
            {regionsDisponibles.map((r) => (
              <option key={r} value={r}>
                DREN {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par motif RH"
            value={motifFilter}
            onChange={(e) => setMotifFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="TOUS">Tous motifs RH</option>
            {Object.entries(MOTIF_LABELS).map(([k, lbl]) => (
              <option key={k} value={k}>
                {lbl}
              </option>
            ))}
          </select>

          {isFiltered && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>
      </div>

      {/* Liste des alertes proactives */}
      {displayedAlerts.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Aucune alerte proactive RH ne correspond aux critères sélectionnés.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {displayedAlerts.map((alert) => {
            const severiteText =
              alert.severite === 'CRITIQUE'
                ? 'Critique'
                : alert.severite === 'HAUTE'
                ? 'Priorité Haute'
                : 'Vigilance';
            const severiteClass =
              alert.severite === 'CRITIQUE'
                ? 'text-rose-700 dark:text-rose-400'
                : alert.severite === 'HAUTE'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-blue-700 dark:text-blue-400';

            return (
              <div
                key={alert.id}
                className="p-4 sm:p-5 bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`inline-flex items-center gap-1 font-bold ${severiteClass}`}>
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{severiteText}</span>
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      DREN {alert.region}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {MOTIF_LABELS[alert.motifPrincipal]}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                      Échéance J-{alert.horizonJours}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                      <TrendingUp className="w-3 h-3 shrink-0" />
                      <span>+{alert.tendanceVariationPct}% tendance</span>
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {alert.titre}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong className="text-slate-800 dark:text-slate-200">Action anticipée :</strong>{' '}
                    {alert.actionRecommandee}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{alert.corpsOuDiscipline}</span>
                    <span aria-hidden="true">·</span>
                    <strong className="text-slate-800 dark:text-slate-200">
                      {alert.postesVacantsAnticipes} postes vacants prévus
                    </strong>
                    <span aria-hidden="true">·</span>
                    <span>{alert.agentsIdentifies} dossiers analysés</span>
                    <span aria-hidden="true">·</span>
                    <span>{alert.sourceAnalyse}</span>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {alert.statutAnticipation === 'PLAN_LANCE' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Plan Lancé</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleLaunchPlan(alert)}
                      className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      Anticiper le Poste
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleBroadcast(alert)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>{alert.statutAnticipation === 'DIFFUSEE' ? 'Rediffuser' : 'Notifier'}</span>
                  </button>

                  {onNavigateToModule && (
                    <button
                      type="button"
                      onClick={() => onNavigateToModule(alert.targetModule, alert.targetSubModule)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <span>Ouvrir DRH</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredAlerts.length > 4 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-4 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            {showAll
              ? 'Afficher les 4 alertes les plus urgentes'
              : `Voir toutes les alertes (${filteredAlerts.length})`}
          </button>
        </div>
      )}
    </section>
  );
};
