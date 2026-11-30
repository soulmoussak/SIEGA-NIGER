import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  GraduationCap,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ActiveModuleId } from '../layout/Sidebar';
import { VeilleIntelligenceService } from '../../services/veilleIntelligenceService';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';
import { ModaliteContinuiteBadge } from '../../data/resilienceIntelligenceData';

interface CommuneResilienceKpiSectionProps {
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

const MODALITE_LABELS: Record<ModaliteContinuiteBadge, string> = {
  ETA: 'ETA Urgence',
  DOUBLE_FLUX: 'Double Flux',
  RADIO_ORTN: 'Radio ORTN',
  KOLIBRI_OFFLINE: 'Kolibri Offline',
  ECOLE_HOTE: 'École Hôte'
};

export const CommuneResilienceKpiSection: React.FC<CommuneResilienceKpiSectionProps> = ({
  onNavigateToModule
}) => {
  const { theme, isDarkMode } = useSahelianTheme();
  const [regionFilter, setRegionFilter] = useState<string>('TOUTES');
  const [zoneFilter, setZoneFilter] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allCommunes = useMemo(
    () => VeilleIntelligenceService.getCommuneResilienceKpis(),
    []
  );

  const filteredCommunes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCommunes.filter((c) => {
      const okRegion = regionFilter === 'TOUTES' || c.region === regionFilter;
      const okZone = zoneFilter === 'TOUTES' || c.niveauZone === zoneFilter;
      const okSearch =
        !q ||
        c.commune.toLowerCase().includes(q) ||
        c.departement.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q);
      return okRegion && okZone && okSearch;
    });
  }, [allCommunes, regionFilter, zoneFilter, searchQuery]);

  const summary = useMemo(
    () => VeilleIntelligenceService.getNationalResilienceSummary(filteredCommunes),
    [filteredCommunes]
  );

  const chartData = useMemo(
    () =>
      filteredCommunes.slice(0, 12).map((c) => ({
        commune: c.commune.replace(' (Accueil PDI)', ''),
        scolarisationRefugies: c.tauxScolarisationRefugiesPct,
        continuitePedagogique: c.tauxContinuitePedagogiquePct,
        ratioPersonnelEleves: c.ratioPersonnelEleves
      })),
    [filteredCommunes]
  );

  const uniqueRegions = useMemo(
    () => Array.from(new Set(allCommunes.map((c) => c.region))),
    [allCommunes]
  );

  return (
    <div
      id="section-resilience-communes"
      className="bg-white dark:bg-slate-900 rounded-2xl border p-6 space-y-5 shadow-xs scroll-mt-4"
      style={{ borderColor: isDarkMode ? '#334155' : theme.colors.borderColorHex }}
    >
      {/* En-tête de section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-bold uppercase text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
              Bibliothèque KPIs · Résilience Scolaire par Commune
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-semibold tabular-nums">
              {filteredCommunes.length} communes analysées · {summary.communesCritiques} en zone
              critique
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            Scolarisation des Réfugiés, Ratio Personnel/Élèves en Zone de Crise &amp; Continuité
            Pédagogique
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Suivi désagrégé au niveau communal de l&apos;intégration des enfants réfugiés et PDI,
            de la pression sur l&apos;encadrement et du maintien des apprentissages malgré les
            interruptions sécuritaires.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <GlobalTableExportButton
            variant="compact"
            filename="SIGEA_KPI_Resilience_Scolaire_Communes"
            title="Indicateurs de Résilience Scolaire par Commune"
            tableSelector="#table-resilience-communes"
          />
          <button
            type="button"
            onClick={() => onNavigateToModule('VEILLE_INTELLIGENCE_SCOLAIRE', 'veille_carte')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Ouvrir Veille &amp; Intelligence Scolaire</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bandeau synthétique des 4 KPIs de Résilience */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
            <span>Scolarisation Enfants Réfugiés</span>
            <GraduationCap className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-800 dark:text-emerald-300 tabular-nums">
            {summary.tauxScolarisationRefugiesPct}%
          </div>
          <div className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 tabular-nums">
            {summary.enfantsRefugiesScolarises.toLocaleString('fr-FR')} /{' '}
            {summary.enfantsRefugiesScolarisables.toLocaleString('fr-FR')} enfants scolarisables
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-900 dark:text-amber-200">
            <span>Ratio Personnel / Élèves (Crise)</span>
            <Users className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-800 dark:text-amber-300 tabular-nums">
            {summary.ratioMoyenZoneCrise} : 1
          </div>
          <div className="text-[11px] text-amber-800/80 dark:text-amber-300/80 tabular-nums">
            {summary.personnelActifCrise.toLocaleString('fr-FR')} personnels actifs · Cible 40:1
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-blue-900 dark:text-blue-200">
            <span>Continuité Pédagogique</span>
            <Radio className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-800 dark:text-blue-300 tabular-nums">
            {summary.tauxMoyenContinuitePct}%
          </div>
          <div className="text-[11px] text-blue-800/80 dark:text-blue-300/80">
            Malgré interruptions (ETA, Radio ORTN, Kolibri)
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-rose-900 dark:text-rose-200">
            <span>Élèves PDI &amp; Écoles Affectées</span>
            <AlertTriangle className="w-4 h-4 text-rose-700 dark:text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-800 dark:text-rose-300 tabular-nums">
            {summary.totalElevesPdi.toLocaleString('fr-FR')} PDI
          </div>
          <div className="text-[11px] text-rose-800/80 dark:text-rose-300/80 tabular-nums">
            {summary.ecolesRelocaliseesOuFermees} écoles relocalisées ou fermées
          </div>
        </div>
      </div>

      {/* Filtres communaux */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une commune..."
              className="pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 w-52"
            />
          </div>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <option value="TOUTES">Toutes les régions</option>
            {uniqueRegions.map((r) => (
              <option key={r} value={r}>
                DREN {r}
              </option>
            ))}
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <option value="TOUTES">Tous niveaux de vigilance</option>
            <option value="ROUGE_CRITIQUE">Zone Rouge (Critique)</option>
            <option value="ORANGE_VIGILANCE">Zone Orange (Vigilance)</option>
            <option value="VERTE_NORMALE">Zone Verte (Accueil stable)</option>
          </select>
        </div>

        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
          {filteredCommunes.length} commune(s) affichée(s)
        </span>
      </div>

      {/* Graphique comparatif Recharts par commune */}
      <div className="bg-slate-50/60 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-800 dark:text-slate-100">
            Comparatif Communal : Scolarisation Réfugiés (%), Continuité Pédagogique (%) &amp; Ratio
            Personnel/Élèves
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Ligne verte : Norme encadrement 40:1
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 15, left: -15, bottom: 20 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDarkMode ? '#334155' : '#e2e8f0'}
              />
              <XAxis
                dataKey="commune"
                tick={{ fontSize: 10, fill: isDarkMode ? '#cbd5e1' : '#475569', fontWeight: 600 }}
                interval={0}
                angle={-20}
                textAnchor="end"
              />
              <YAxis
                yAxisId="pct"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
              />
              <YAxis
                yAxisId="ratio"
                orientation="right"
                domain={[20, 85]}
                tick={{ fontSize: 10, fill: '#d97706' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                  borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                  color: isDarkMode ? '#f8fafc' : '#0f172a',
                  borderRadius: '10px',
                  fontSize: '11px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <ReferenceLine
                yAxisId="ratio"
                y={40}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Bar
                yAxisId="pct"
                dataKey="scolarisationRefugies"
                name="Scolarisation Réfugiés (%)"
                fill="#0D8738"
                radius={[4, 4, 0, 0]}
                maxBarSize={20}
              />
              <Bar
                yAxisId="pct"
                dataKey="continuitePedagogique"
                name="Continuité Pédagogique (%)"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                maxBarSize={20}
              />
              <Line
                yAxisId="ratio"
                type="monotone"
                dataKey="ratioPersonnelEleves"
                name="Ratio Élèves / Personnel"
                stroke="#E05A10"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tableau détaillé par commune */}
      <div className="overflow-x-auto">
        <table id="table-resilience-communes" className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px]">
            <tr>
              <th className="py-2.5 px-3">Commune &amp; DREN</th>
              <th className="py-2.5 px-3">Vigilance</th>
              <th className="py-2.5 px-3">Scolarisation Réfugiés</th>
              <th className="py-2.5 px-3">Élèves PDI</th>
              <th className="py-2.5 px-3">Ratio Pers./Élèves</th>
              <th className="py-2.5 px-3">Continuité (Interruptions)</th>
              <th className="py-2.5 px-3">Dispositifs Actifs</th>
              <th className="py-2.5 px-3 text-right">Veille</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredCommunes.map((c) => (
              <tr
                key={c.codeCommune}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <td className="py-2.5 px-3">
                  <div className="font-bold text-slate-900 dark:text-white">{c.commune}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Dép. {c.departement} · {c.dren}
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      c.niveauZone === 'ROUGE_CRITIQUE'
                        ? 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
                        : c.niveauZone === 'ORANGE_VIGILANCE'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    {c.niveauZone === 'ROUGE_CRITIQUE'
                      ? 'CRITIQUE'
                      : c.niveauZone === 'ORANGE_VIGILANCE'
                      ? 'VIGILANCE'
                      : 'STABLE'}
                  </span>
                </td>
                <td className="py-2.5 px-3 tabular-nums">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {c.tauxScolarisationRefugiesPct}%
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      ({c.enfantsRefugiesScolarises}/{c.enfantsRefugiesScolarisables})
                    </span>
                  </div>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{ width: `${c.tauxScolarisationRefugiesPct}%` }}
                    />
                  </div>
                </td>
                <td className="py-2.5 px-3 tabular-nums font-semibold text-indigo-700 dark:text-indigo-300">
                  {c.elevesPdi.toLocaleString('fr-FR')}
                </td>
                <td className="py-2.5 px-3 tabular-nums">
                  <span
                    className={`px-2 py-0.5 rounded font-mono font-bold ${
                      c.ratioPersonnelEleves >= 65
                        ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-200'
                        : c.ratioPersonnelEleves >= 55
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200'
                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                    }`}
                  >
                    {c.ratioPersonnelEleves} : 1
                  </span>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {c.personnelActifCrise} pers. (+{c.enseignantsVolontairesEta} ETA)
                  </div>
                </td>
                <td className="py-2.5 px-3 tabular-nums">
                  <div className="font-bold text-blue-700 dark:text-blue-400">
                    {c.tauxContinuitePedagogiquePct}%
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {c.joursInterruptionTrimestre} j. d&apos;interruption / trim.
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                    {c.modalitesContinuite.map((m) => MODALITE_LABELS[m]).join(' · ')}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {c.ecolesOuvertes} ouv. · {c.ecolesRelocalisees} ETA · {c.ecolesFermees} ferm.
                  </div>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateToModule('VEILLE_INTELLIGENCE_SCOLAIRE', 'veille_carte')
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Carte</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
