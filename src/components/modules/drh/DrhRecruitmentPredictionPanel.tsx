import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Users,
  Clock,
  ArrowRightLeft,
  SlidersHorizontal,
  RotateCcw,
  FileDown,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  GraduationCap,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import {
  DrhRecruitmentForecastEngine,
  DrhForecastParams,
  ForecastHorizonYears,
  CorpsFilterId
} from '../../../services/carriereMobiliteForecastService';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { ActiveModuleId } from '../../layout/Sidebar';

interface DrhRecruitmentPredictionPanelProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenRetraitesTab?: () => void;
  onShowToast?: (msg: string) => void;
}

type ChartPerspective = 'TRAJECTOIRE' | 'REGIONAL' | 'CORPS';

const DEFAULT_PARAMS: DrhForecastParams = {
  horizonAnnees: 3,
  regionFilter: 'TOUTES',
  corpsFilter: 'TOUS',
  tauxMobiliteSortantePct: 14,
  tauxReclassementCarrierePct: 15,
  tauxCouvertureCiblePct: 95
};

const REGIONS_NIGER = [
  'Niamey',
  'Tillabéri',
  'Tahoua',
  'Maradi',
  'Zinder',
  'Dosso',
  'Diffa',
  'Agadez'
];

export const DrhRecruitmentPredictionPanel: React.FC<DrhRecruitmentPredictionPanelProps> = ({
  currentUser,
  onNavigateToModule,
  onOpenRetraitesTab,
  onShowToast
}) => {
  const [params, setParams] = useState<DrhForecastParams>(DEFAULT_PARAMS);
  const [chartPerspective, setChartPerspective] = useState<ChartPerspective>('TRAJECTOIRE');
  const [showCalibration, setShowCalibration] = useState<boolean>(false);
  const [syncRevision, setSyncRevision] = useState<number>(0);

  // Synchronisation automatique avec les modules DRH (Retraites/Mouvements), Carrière & Promotion et Mobilité (DMM)
  useEffect(() => {
    return DrhRecruitmentForecastEngine.subscribeAllSources(() => {
      setSyncRevision((v) => v + 1);
    });
  }, []);

  const forecast = useMemo(() => {
    return DrhRecruitmentForecastEngine.computeForecast(params);
  }, [params, syncRevision]);

  const isFiltered =
    params.regionFilter !== 'TOUTES' ||
    params.corpsFilter !== 'TOUS' ||
    params.tauxMobiliteSortantePct !== DEFAULT_PARAMS.tauxMobiliteSortantePct ||
    params.tauxReclassementCarrierePct !== DEFAULT_PARAMS.tauxReclassementCarrierePct ||
    params.tauxCouvertureCiblePct !== DEFAULT_PARAMS.tauxCouvertureCiblePct;

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
  };

  const handleExportPdf = () => {
    const scopeLabel =
      params.regionFilter === 'TOUTES' ? 'National (8 Régions)' : `DREN ${params.regionFilter}`;
    MinisterialPdfExportService.exportTableToPdf({
      title: `PRÉVISION DES BESOINS EN RECRUTEMENT DRH — HORIZON ${params.horizonAnnees} ANS`,
      subtitle: `Modèle croisé : Départs à la Retraite & Flux de Mobilité / Carrière & Promotion (${scopeLabel})`,
      category: 'PROSPECTIVE RH & GPEC',
      referenceCode: `DRH-GPEC-${new Date().getFullYear()}-${params.horizonAnnees}A`,
      legalBase: 'Loi N° 2007-26 portant Statut Général de la Fonction Publique · Décret N° 2021-349/PRN/MEN',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle || 'Direction des Ressources Humaines',
      authorStructure: 'Direction des Ressources Humaines (DRH) · Division Prospective & Effectifs',
      orientation: 'landscape',
      themeColor: 'BLEU',
      metrics: [
        {
          label: `Recrutements Nets (${params.horizonAnnees} ans)`,
          value: forecast.totals.totalRecrutementNet.toLocaleString('fr-FR'),
          sublabel: `${forecast.totals.moyenneAnnuelleRecrutement.toLocaleString('fr-FR')} postes / an`
        },
        {
          label: 'Départs à la Retraite',
          value: forecast.totals.totalDepartsRetraite.toLocaleString('fr-FR'),
          sublabel: `${forecast.sourceSignals.dossiersRetraiteEnCours} dossiers en cours MEF`
        },
        {
          label: 'Flux Mobilité & Carrière',
          value: (
            forecast.totals.totalFluxMobiliteSortante + forecast.totals.totalVacancesPromotions
          ).toLocaleString('fr-FR'),
          sublabel: `${forecast.sourceSignals.agentsCarriereEligibles} promotions éligibles suivies`
        },
        {
          label: 'Écart Concours Externe',
          value: forecast.totals.deficitConcoursExterne.toLocaleString('fr-FR'),
          sublabel: `Après sorties ENI/ENS (${forecast.totals.capaciteEniEnsHorizon.toLocaleString('fr-FR')})`
        }
      ],
      filtersApplied: {
        Horizon: `${params.horizonAnnees} ans`,
        Périmètre: scopeLabel,
        Corps: params.corpsFilter,
        'Mobilité sortante': `${params.tauxMobiliteSortantePct}%`,
        'Reclassements Carrière': `${params.tauxReclassementCarrierePct}%`,
        'Couverture cible': `${params.tauxCouvertureCiblePct}%`
      },
      columns: [
        { header: 'Région / DREN', key: 'region', width: 28 },
        { header: 'Effectif Actuel', key: 'effectifEstime', align: 'right', format: (v) => Number(v).toLocaleString('fr-FR') },
        { header: 'Départs Retraite', key: 'departsRetraite', align: 'right', format: (v) => Number(v).toLocaleString('fr-FR') },
        { header: 'Flux Mobilité Net', key: 'fluxMobiliteNetSortant', align: 'right', format: (v) => Number(v).toLocaleString('fr-FR') },
        { header: 'Vacances Promotions', key: 'vacancesPromotions', align: 'right', format: (v) => Number(v).toLocaleString('fr-FR') },
        { header: 'Recrutement Net Requis', key: 'besoinRecrutementNet', align: 'right', format: (v) => Number(v).toLocaleString('fr-FR') },
        { header: 'Filière Prioritaire', key: 'filierePrioritaire', width: 42 },
        { header: 'Tension', key: 'niveauTension', align: 'center' }
      ],
      data: forecast.regionalBreakdown,
      recommendations: [
        forecast.regionLaPlusTendue
          ? `Prioriser l'ouverture de postes au concours ENI/ENS sur la région ${forecast.regionLaPlusTendue.region} (${forecast.regionLaPlusTendue.besoinRecrutementNet.toLocaleString('fr-FR')} recrutements requis).`
          : 'Maintenir le suivi territorial des vacances de postes.',
        `Anticiper ${forecast.totals.deficitConcoursExterne.toLocaleString('fr-FR')} recrutements complémentaires par concours externe au-delà de la capacité organique des ENI/ENS.`
      ]
    });
    onShowToast?.('Rapport prévisionnel des besoins en recrutement DRH exporté en PDF officiel.');
  };

  // Formatage propre du Tooltip Recharts
  const renderCustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 shadow-lg text-xs">
        <p className="font-bold text-slate-900 dark:text-slate-100 mb-1.5 pb-1 border-b border-slate-100 dark:border-slate-800">
          {label}
        </p>
        <div className="space-y-1">
          {payload.map((entry: any) => (
            <div key={entry.dataKey} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {Number(entry.value).toLocaleString('fr-FR')}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* En-tête analytique du panneau Prédiction Recrutement */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Prospective GPEC &amp; Effectifs DRH</span>
              <span aria-hidden="true">·</span>
              <span>Synchronisé avec Carrière &amp; Promotion</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Base {forecast.totals.effectifReference.toLocaleString('fr-FR')} agents
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Prédiction des Besoins en Recrutement (Retraites &amp; Flux de Mobilité)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Projection pluriannuelle des recrutements nécessaires en croisant les départs à la retraite (limite d'âge 60 ans / 30 ans de service) avec les flux de mobilité géographique et les promotions de corps suivis dans Carrière &amp; Promotion.
            </p>
          </div>

          {/* Contrôles d'action en une ligne */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowCalibration((v) => !v)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                showCalibration
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Calibrer le Modèle</span>
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Exporter Prévisions PDF</span>
            </button>
          </div>
        </div>

        {/* Barre de filtres & Horizon */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Sélecteur d'horizon */}
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {([3, 5] as ForecastHorizonYears[]).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setParams((p) => ({ ...p, horizonAnnees: h }))}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    params.horizonAnnees === h
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Horizon {h} ans ({h === 3 ? '2026–2029' : '2026–2031'})
                </button>
              ))}
            </div>

            {/* Filtre région */}
            <select
              aria-label="Filtrer par région DREN"
              value={params.regionFilter}
              onChange={(e) => setParams((p) => ({ ...p, regionFilter: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="TOUTES">Toutes les Régions (National)</option>
              {REGIONS_NIGER.map((r) => (
                <option key={r} value={r}>
                  DREN {r}
                </option>
              ))}
            </select>

            {/* Filtre corps */}
            <select
              aria-label="Filtrer par corps d'enseignants"
              value={params.corpsFilter}
              onChange={(e) =>
                setParams((p) => ({ ...p, corpsFilter: e.target.value as CorpsFilterId }))
              }
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="TOUS">Tous les Corps Enseignants</option>
              <option value="INSTITUTEURS">Instituteurs &amp; Adjoints (B1-B2-C)</option>
              <option value="PROFESSEURS_CEG">Professeurs de CEG (Cadre A2)</option>
              <option value="PROFESSEURS_LYCEE">Professeurs Certifiés Lycée (A1)</option>
              <option value="INSPECTEURS_ENCADREMENT">Inspecteurs &amp; Encadrement (A1)</option>
            </select>

            {isFiltered && (
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>

          {/* Liens directs inter-modules */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {onOpenRetraitesTab && (
              <button
                type="button"
                onClick={onOpenRetraitesTab}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Dossiers Retraites ({forecast.sourceSignals.dossiersRetraiteEnCours})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('CARRIERE_PROMOTION', 'carr_promotions')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Carrière &amp; Promotion ({forecast.sourceSignals.agentsCarriereEligibles} éligibles)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Panneau de calibration hypothèses (Simulation What-If) */}
        {showCalibration && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-mobilite" className="font-semibold text-slate-700 dark:text-slate-200">
                  Flux mobilité sortante (zones difficiles)
                </label>
                <span className="font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400">
                  {params.tauxMobiliteSortantePct}%
                </span>
              </div>
              <input
                id="slider-mobilite"
                type="range"
                min={5}
                max={30}
                step={1}
                value={params.tauxMobiliteSortantePct}
                onChange={(e) =>
                  setParams((p) => ({ ...p, tauxMobiliteSortantePct: Number(e.target.value) }))
                }
                className="w-full accent-amber-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Impact des fins de séjour (3 ans+) et demandes de mutation vers centres urbains.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-promo" className="font-semibold text-slate-700 dark:text-slate-200">
                  Reclassements &amp; promotions de corps
                </label>
                <span className="font-mono font-bold tabular-nums text-indigo-700 dark:text-indigo-400">
                  {params.tauxReclassementCarrierePct}%
                </span>
              </div>
              <input
                id="slider-promo"
                type="range"
                min={0}
                max={40}
                step={1}
                value={params.tauxReclassementCarrierePct}
                onChange={(e) =>
                  setParams((p) => ({ ...p, tauxReclassementCarrierePct: Number(e.target.value) }))
                }
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Vacances créées dans le cycle d'origine suite aux promotions de grade/corps.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-couverture" className="font-semibold text-slate-700 dark:text-slate-200">
                  Taux cible de couverture des vacances
                </label>
                <span className="font-mono font-bold tabular-nums text-teal-700 dark:text-teal-400">
                  {params.tauxCouvertureCiblePct}%
                </span>
              </div>
              <input
                id="slider-couverture"
                type="range"
                min={70}
                max={100}
                step={1}
                value={params.tauxCouvertureCiblePct}
                onChange={(e) =>
                  setParams((p) => ({ ...p, tauxCouvertureCiblePct: Number(e.target.value) }))
                }
                className="w-full accent-teal-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Arbitrage budgétaire DRH / DAF entre postes libérés et autorisations d'engagement.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bandeau KPI à 4 colonnes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Recrutements Nets Prédits</span>
            <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {forecast.totals.totalRecrutementNet.toLocaleString('fr-FR')}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {forecast.totals.moyenneAnnuelleRecrutement.toLocaleString('fr-FR')} postes / an · Horizon {params.horizonAnnees} ans
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Départs à la Retraite Projetés</span>
            <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-400">
            {forecast.totals.totalDepartsRetraite.toLocaleString('fr-FR')}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {forecast.sourceSignals.dossiersRetraiteEnCours} dossiers MEF · {forecast.sourceSignals.mouvementsRetraiteDRH} actes DRH
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Flux Mobilité &amp; Promotions</span>
            <ArrowRightLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
            {(
              forecast.totals.totalFluxMobiliteSortante + forecast.totals.totalVacancesPromotions
            ).toLocaleString('fr-FR')}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {forecast.sourceSignals.agentsCarriereMobiliteZoneDifficile} en fin de séjour · {forecast.sourceSignals.demandesMutationDMM} demandes DMM
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Concours Externe Requis</span>
            <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-indigo-700 dark:text-indigo-400">
            {forecast.totals.deficitConcoursExterne.toLocaleString('fr-FR')}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Hors capacité ENI/ENS ({forecast.totals.capaciteEniEnsHorizon.toLocaleString('fr-FR')})
          </p>
        </div>
      </div>

      {/* Zone de visualisation Recharts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Graphique principal (2 colonnes sur desktop) */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {chartPerspective === 'TRAJECTOIRE' &&
                  `Décomposition Annuelle des Besoins de Recrutement (${params.horizonAnnees} ans)`}
                {chartPerspective === 'REGIONAL' &&
                  'Comparaison Régionale : Retraites vs Mobilité Carrière & Recrutement Net'}
                {chartPerspective === 'CORPS' &&
                  'Pression de Recrutement par Corps Statutaire & Filière'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {chartPerspective === 'TRAJECTOIRE' &&
                  'Empilement des facteurs de départ (retraite, mobilité sortante, promotion de corps) face au recrutement net et à la capacité ENI/ENS.'}
                {chartPerspective === 'REGIONAL' &&
                  'Identification des DREN déficitaires sous l’effet conjugué des départs en retraite et des sorties de zones difficiles.'}
                {chartPerspective === 'CORPS' &&
                  'Ventilation des postes à pourvoir selon l’origine statutaire du départ.'}
              </p>
            </div>

            {/* Sélecteur d'angle graphique */}
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
              <button
                type="button"
                onClick={() => setChartPerspective('TRAJECTOIRE')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartPerspective === 'TRAJECTOIRE'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Trajectoire Annuelle
              </button>
              <button
                type="button"
                onClick={() => setChartPerspective('REGIONAL')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartPerspective === 'REGIONAL'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Par Région
              </button>
              <button
                type="button"
                onClick={() => setChartPerspective('CORPS')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartPerspective === 'CORPS'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Par Corps
              </button>
            </div>
          </div>

          <div className="h-[340px] w-full">
            {chartPerspective === 'TRAJECTOIRE' && (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={forecast.annualProjections}
                  margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="annee"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => Number(v).toLocaleString('fr-FR')}
                  />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    dataKey="departsRetraite"
                    name="Départs Retraite"
                    stackId="drivers"
                    fill="#e11d48"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={46}
                  />
                  <Bar
                    dataKey="fluxMobiliteSortante"
                    name="Mobilité Sortante (Carrière/DMM)"
                    stackId="drivers"
                    fill="#d97706"
                    maxBarSize={46}
                  />
                  <Bar
                    dataKey="vacancesPromotionsCarriere"
                    name="Promotions Changement Corps"
                    stackId="drivers"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={46}
                  />
                  <Line
                    type="monotone"
                    dataKey="besoinRecrutementNet"
                    name="Recrutement Net Requis"
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0f766e' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="capaciteSortieEniEns"
                    name="Capacité Sorties ENI / ENS"
                    stroke="#475569"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ r: 3, fill: '#475569' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}

            {chartPerspective === 'REGIONAL' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={forecast.regionalBreakdown}
                  margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="region"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => Number(v).toLocaleString('fr-FR')}
                  />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    dataKey="departsRetraite"
                    name="Départs Retraite"
                    fill="#e11d48"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="fluxMobiliteNetSortant"
                    name="Mobilité Sortante (Carrière)"
                    fill="#d97706"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="besoinRecrutementNet"
                    name="Recrutement Net Requis"
                    fill="#0f766e"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}

            {chartPerspective === 'CORPS' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={forecast.corpsBreakdown}
                  layout="vertical"
                  margin={{ top: 10, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                    tickFormatter={(v) => Number(v).toLocaleString('fr-FR')}
                  />
                  <YAxis
                    type="category"
                    dataKey="corpsLabel"
                    width={175}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    dataKey="departsRetraite"
                    name="Départs Retraite"
                    stackId="corps"
                    fill="#e11d48"
                    barSize={22}
                  />
                  <Bar
                    dataKey="fluxMobiliteSortante"
                    name="Mobilité Carrière"
                    stackId="corps"
                    fill="#d97706"
                    barSize={22}
                  />
                  <Bar
                    dataKey="vacancesPromotions"
                    name="Promotions / Reclassements"
                    stackId="corps"
                    fill="#6366f1"
                    radius={[0, 4, 4, 0]}
                    barSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Panneau latéral droit : Courbe cumulée & Signaux Carrière/Retraite */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Trajectoire Cumulée des Recrutements</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Volume cumulé de nouveaux agents à budgéter d'ici {params.horizonAnnees === 3 ? '2029' : '2031'}.
            </p>

            <div className="h-[175px] w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={forecast.annualProjections}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="annee" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip content={renderCustomTooltip} />
                  <Area
                    type="monotone"
                    dataKey="effectifCumuleARecruter"
                    name="Cumul Postes à Recruter"
                    stroke="#0f766e"
                    strokeWidth={2.5}
                    fill="#14b8a6"
                    fillOpacity={0.16}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Synthèse des signaux captés entre modules */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Signaux Inter-Modules Actifs</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">Retraites en liquidation MEF</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {forecast.sourceSignals.dossiersRetraiteEnCours} dossiers
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">Promotions éligibles (Carrière)</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {forecast.sourceSignals.agentsCarriereEligibles} agents
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">Sorties zones difficiles / mutations</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {forecast.sourceSignals.agentsCarriereMobiliteZoneDifficile + forecast.sourceSignals.demandesMutationDMM} flux
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600 dark:text-slate-300">Redéploiements internes compensés</span>
                <span className="font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                  -{forecast.totals.totalRemplacementsInternes.toLocaleString('fr-FR')} postes
                </span>
              </div>
            </div>

            {onNavigateToModule && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateToModule('RECRUTEMENT_ENSEIGNANTS', 'recrut_appels')}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <span>Ouvrir le Module Recrutement &amp; Concours</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tableau détaillé par Région / DREN */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Matrice Prévisionnelle des Besoins par DREN (Horizon {params.horizonAnnees} ans)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ventilation des recrutements nets à programmer par filière prioritaire et niveau de tension.
            </p>
          </div>
          {forecast.regionLaPlusTendue && (
            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Tension maximale :{' '}
              <strong className="text-rose-700 dark:text-rose-400">
                DREN {forecast.regionLaPlusTendue.region} ({forecast.regionLaPlusTendue.besoinRecrutementNet.toLocaleString('fr-FR')} postes)
              </strong>
            </div>
          )}
        </div>

        {forecast.regionalBreakdown.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Aucune donnée régionale ne correspond aux filtres sélectionnés.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  <th className="py-3 px-4">Région / DREN</th>
                  <th className="py-3 px-4 text-right">Effectif Actuel</th>
                  <th className="py-3 px-4 text-right">Retraites Prévues</th>
                  <th className="py-3 px-4 text-right">Mobilité Sortante</th>
                  <th className="py-3 px-4 text-right">Promotions Corps</th>
                  <th className="py-3 px-4 text-right">Recrutement Net Requis</th>
                  <th className="py-3 px-4">Filière &amp; Canal Prioritaire</th>
                  <th className="py-3 px-4">Niveau de Tension</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {forecast.regionalBreakdown.map((row) => (
                  <tr
                    key={row.region}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      <div>DREN {row.region}</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                        {row.dossiersRetraiteActifs} retraites · {row.dossiersCarriereMobilite} signaux carrière
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.effectifEstime.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-rose-700 dark:text-rose-400 font-medium">
                      {row.departsRetraite.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400 font-medium">
                      {row.fluxMobiliteNetSortant.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-indigo-700 dark:text-indigo-400 font-medium">
                      {row.vacancesPromotions.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-teal-700 dark:text-teal-400">
                      +{row.besoinRecrutementNet.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {row.filierePrioritaire}
                    </td>
                    <td className="py-3 px-4">
                      {row.niveauTension === 'CRITIQUE' && (
                        <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Critique (Prioritaire)</span>
                        </span>
                      )}
                      {row.niveauTension === 'ELEVEE' && (
                        <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold">
                          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                          <span>Élevée (À anticiper)</span>
                        </span>
                      )}
                      {row.niveauTension === 'MODEREE' && (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Modérée (Équilibre)</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
