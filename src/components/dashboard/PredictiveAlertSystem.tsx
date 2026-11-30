import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  FileDown,
  FileSpreadsheet,
  GraduationCap,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import {
  CrossModuleAnalyticsService,
  PredictiveAlertItem
} from '../../services/crossModuleAnalyticsService';
import { ActiveModuleId } from '../layout/Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';

interface PredictiveAlertSystemProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
}

type PredictiveDomainMode = 'ABANDON_SCOLAIRE' | 'INFRASTRUCTURES';

const REGION_OPTIONS = [
  { code: 'NATIONAL', label: 'National (8 DREN)' },
  { code: 'NIA', label: 'Niamey (NIA)' },
  { code: 'MAR', label: 'Maradi (MAR)' },
  { code: 'ZIN', label: 'Zinder (ZIN)' },
  { code: 'TAH', label: 'Tahoua (TAH)' },
  { code: 'TIL', label: 'Tillabéri (TIL)' },
  { code: 'DOS', label: 'Dosso (DOS)' },
  { code: 'DIF', label: 'Diffa (DIF)' },
  { code: 'AGA', label: 'Agadez (AGA)' }
];

export const PredictiveAlertSystem: React.FC<PredictiveAlertSystemProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [domainMode, setDomainMode] = useState<PredictiveDomainMode>('ABANDON_SCOLAIRE');
  const [regionCode, setRegionCode] = useState<string>('NATIONAL');
  const [horizonMois, setHorizonMois] = useState<3 | 6 | 12>(6);
  const [activatedPreventiveIds, setActivatedPreventiveIds] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const snapshot = useMemo(() => {
    return CrossModuleAnalyticsService.getPredictiveAlertSystemData(regionCode, horizonMois);
  }, [regionCode, horizonMois]);

  const filteredAlerts = useMemo(() => {
    return snapshot.alertes.filter(a => a.domaine === domainMode);
  }, [snapshot.alertes, domainMode]);

  const handleActivatePrevention = (alert: PredictiveAlertItem) => {
    if (!activatedPreventiveIds.includes(alert.id)) {
      setActivatedPreventiveIds(prev => [...prev, alert.id]);
    }
    setActionNotice(
      `Plan préventif déclenché pour ${alert.region} (${alert.indicateur}) — Orientation vers le module responsable.`
    );
    setTimeout(() => setActionNotice(null), 4000);
    if (onNavigateToModule) {
      onNavigateToModule(alert.moduleCibleId as ActiveModuleId, alert.subModuleCibleId);
    }
  };

  return (
    <section
      id="section-alerte-predictive"
      aria-label="Système d'Alerte Prédictive MEN"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 shadow-xs space-y-4 scroll-mt-4"
    >
      {/* En-tête et contrôles alignés horizontalement */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 tracking-tight">
                Système d'Alerte Prédictive (Anticipation Abandon &amp; Infrastructures)
              </h3>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800 tabular-nums">
                {snapshot.alertesImminentesCount} seuils imminents
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Modélisation sur séries historiques 2021–2026 et remontées ESU/villages pour intervenir avant le passage en zone critique.
            </p>
          </div>
        </div>

        {/* Barre horizontale des filtres et exports */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Bascule Domaine */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setDomainMode('ABANDON_SCOLAIRE')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                domainMode === 'ABANDON_SCOLAIRE'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>Abandon Scolaire</span>
            </button>
            <button
              type="button"
              onClick={() => setDomainMode('INFRASTRUCTURES')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                domainMode === 'INFRASTRUCTURES'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Besoins Infrastructures</span>
            </button>
          </div>

          {/* Sélecteur DREN */}
          <select
            value={regionCode}
            onChange={(e) => setRegionCode(e.target.value)}
            aria-label="Filtrer les prédictions par DREN"
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-hidden cursor-pointer"
          >
            {REGION_OPTIONS.map(r => (
              <option key={r.code} value={r.code}>
                {r.label}
              </option>
            ))}
          </select>

          {/* Horizon */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {([3, 6, 12] as const).map(h => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizonMois(h)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold tabular-nums whitespace-nowrap cursor-pointer ${
                  horizonMois === h
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                +{h}m
              </button>
            ))}
          </div>

          {/* Exports */}
          <button
            type="button"
            onClick={() => CrossModuleAnalyticsService.exportPredictiveAlertsExcel(currentUser, regionCode, horizonMois)}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 flex items-center gap-1 whitespace-nowrap cursor-pointer"
            title="Exporter les alertes prédictives en Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={() => CrossModuleAnalyticsService.exportPredictiveAlertsPdf(currentUser, regionCode, horizonMois)}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1 whitespace-nowrap cursor-pointer"
            title="Exporter le rapport d'anticipation PDF certifié MEN"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Confirmation action préventive */}
      {actionNotice && (
        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* 4 Tuiles de Synthèse Prédictive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
            Abandon Projeté (+{horizonMois} mois)
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
              {snapshot.tauxAbandonProjetePct}%
            </span>
            <span className="text-[11px] font-mono text-rose-700 dark:text-rose-400 font-bold tabular-nums">
              vs {snapshot.tauxAbandonActuelPct}% actuel
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
            Seuil critique fixé à {snapshot.seuilCritiqueAbandonPct}%
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
            Déficit Salles / Paillotes (+{horizonMois}m)
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
              {snapshot.deficitSallesProjete.toLocaleString('fr-FR')}
            </span>
            <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-bold tabular-nums">
              +{(snapshot.deficitSallesProjete - snapshot.deficitSallesActuel).toLocaleString('fr-FR')}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
            Seuil critique : {snapshot.seuilCritiqueSalles.toLocaleString('fr-FR')} salles
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
            Alertes Pré-Critiques Actives
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-rose-700 dark:text-rose-400 tabular-nums">
              {filteredAlerts.length}
            </span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              sur {snapshot.alertesTotalesCount} totales
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
            Dont {snapshot.alertesImminentesCount} à échéance &le; 3 mois
          </span>
        </div>

        <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 block">
            Impact Mesures Préventives
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-emerald-900 dark:text-emerald-100 tabular-nums">
              {snapshot.elevesProtegesSiPrevention.toLocaleString('fr-FR')}
            </span>
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
              élèves
            </span>
          </div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-0.5 block">
            Maintenus si action engagée avant seuil
          </span>
        </div>
      </div>

      {/* Corps analytique : Courbe Historique + Projection & Liste d'Alertes */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Courbe Historique & Projection */}
        <div className="xl:col-span-7 p-4 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {domainMode === 'ABANDON_SCOLAIRE'
                    ? `Courbe Historique (2021–2026) & Prévision Abandon Scolaire — ${snapshot.regionLabel}`
                    : `Courbe Historique (2021–2026) & Prévision Besoins en Salles — ${snapshot.regionLabel}`}
                </span>
              </h4>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-600 inline-block" /> Historique
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-600 inline-block" /> Prédiction
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-600 inline-block" /> Seuil Critique
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={snapshot.series} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#e2e8f0'} />
                <XAxis
                  dataKey="periode"
                  tick={{ fontSize: 10, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                    borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: isDarkMode ? '#f8fafc' : '#0f172a'
                  }}
                />
                <ReferenceLine
                  y={
                    domainMode === 'ABANDON_SCOLAIRE'
                      ? snapshot.seuilCritiqueAbandonPct
                      : snapshot.seuilCritiqueSalles
                  }
                  stroke="#e11d48"
                  strokeDasharray="5 4"
                  strokeWidth={2}
                  label={{
                    value:
                      domainMode === 'ABANDON_SCOLAIRE'
                        ? `Seuil Critique (${snapshot.seuilCritiqueAbandonPct}%)`
                        : `Seuil Critique (${snapshot.seuilCritiqueSalles.toLocaleString('fr-FR')})`,
                    position: 'insideTopLeft',
                    fill: '#e11d48',
                    fontSize: 10
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={domainMode === 'ABANDON_SCOLAIRE' ? 'abandonPrevu' : 'besoinSallesPrevu'}
                  name={domainMode === 'ABANDON_SCOLAIRE' ? 'Projection Abandon (%)' : 'Projection Salles Req.'}
                  fill="#f59e0b"
                  fillOpacity={0.14}
                  stroke="#d97706"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey={domainMode === 'ABANDON_SCOLAIRE' ? 'abandonHistorique' : 'besoinSallesHistorique'}
                  name={domainMode === 'ABANDON_SCOLAIRE' ? 'Historique Abandon (%)' : 'Historique Salles Req.'}
                  stroke="#059669"
                  strokeWidth={3}
                  dot={{ r: 3.5, fill: '#059669' }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* File d'Alertes Pré-Critiques Classées par Délai avant Seuil */}
        <div className="xl:col-span-5 flex flex-col space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
          {filteredAlerts.length === 0 ? (
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-center space-y-1.5 my-auto">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Aucune dérive pré-critique détectée sur ce périmètre
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Les indicateurs projetés demeurent sous les seuils critiques ministériels.
              </p>
            </div>
          ) : (
            filteredAlerts.map(alert => {
              const isActivated = activatedPreventiveIds.includes(alert.id);
              const urgencyBadge =
                alert.niveauAnticipation === 'SEUIL_IMMINENT'
                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800'
                  : alert.niveauAnticipation === 'VIGILANCE_RENFORCEE'
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                    : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800';

              return (
                <div
                  key={alert.id}
                  className="p-3 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                          {alert.region}
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border tabular-nums ${urgencyBadge}`}>
                          <Clock className="w-2.5 h-2.5 inline mr-1" />
                          Seuil dans {alert.moisAvantSeuilCritique} mois
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                        {alert.valeurActuelle} → <strong className="text-rose-700 dark:text-rose-400 tabular-nums">{alert.valeurProjetee}</strong>{' '}
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">(Seuil {alert.seuilCritique})</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleActivatePrevention(alert)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer transition-colors ${
                        isActivated
                          ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                          : 'bg-slate-900 dark:bg-emerald-700 hover:bg-slate-800 dark:hover:bg-emerald-600 text-white'
                      }`}
                    >
                      <span>{isActivated ? 'Plan Ouvert' : 'Plan Préventif'}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {alert.actionPreventiveRecommandee}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-700/70">
                    <span className="truncate pr-2">
                      <AlertTriangle className="w-3 h-3 inline text-amber-500 mr-1" />
                      {alert.facteursExplicatifs[0]}
                    </span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200 shrink-0 tabular-nums">
                      {alert.elevesOuSallesACouvrir}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
