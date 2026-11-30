import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowRightLeft,
  ArrowUpRight,
  FileDown,
  RotateCcw,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Users
} from 'lucide-react';
import { ResponsiveContainer, Sankey, Tooltip } from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import { ActiveModuleId } from '../../layout/Sidebar';
import {
  DrhRecruitmentForecastEngine,
  SankeyDisplayMode,
  MOBILITY_MOTIF_LABELS,
  MobilityMotifCategory
} from '../../../services/carriereMobiliteForecastService';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface DrhMobilitySankeyPanelProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenPredictionTab?: () => void;
  onOpenMouvementsTab?: () => void;
  onShowToast?: (msg: string) => void;
}

const REGIONS_NIGER = [
  'Tillabéri',
  'Diffa',
  'Tahoua',
  'Agadez',
  'Maradi',
  'Zinder',
  'Dosso',
  'Niamey'
];

export const DrhMobilitySankeyPanel: React.FC<DrhMobilitySankeyPanelProps> = ({
  currentUser,
  onNavigateToModule,
  onOpenPredictionTab,
  onOpenMouvementsTab,
  onShowToast
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [mode, setMode] = useState<SankeyDisplayMode>('DIRECT_DREN');
  const [regionFocus, setRegionFocus] = useState<string>('TOUTES');
  const [motifFilter, setMotifFilter] = useState<string>('TOUS');
  const [hoveredLinkIndex, setHoveredLinkIndex] = useState<number | null>(null);
  const [syncRev, setSyncRev] = useState<number>(0);

  useEffect(() => {
    return DrhRecruitmentForecastEngine.subscribeAllSources(() => {
      setSyncRev((v) => v + 1);
    });
  }, []);

  const sankeyData = useMemo(() => {
    return DrhRecruitmentForecastEngine.computeInterDrenSankey({
      mode,
      regionFocus,
      motifFilter
    });
  }, [mode, regionFocus, motifFilter, syncRev]);

  const isFiltered = regionFocus !== 'TOUTES' || motifFilter !== 'TOUS';

  const handleReset = () => {
    setRegionFocus('TOUTES');
    setMotifFilter('TOUS');
  };

  const handleExportPdf = () => {
    const scopeLabel = regionFocus === 'TOUTES' ? 'Toutes les DREN' : `Focus DREN ${regionFocus}`;
    MinisterialPdfExportService.exportTableToPdf({
      title: 'CARTOGRAPHIE DES PARCOURS DE MOBILITÉ INTER-DREN (FLUX SANKEY DRH)',
      subtitle: `Analyse des corridors de mutation entre académies régionales (${scopeLabel})`,
      category: 'MOBILITÉ & MOUVEMENTS DRH',
      referenceCode: `DRH-SANKEY-${new Date().getFullYear()}`,
      legalBase: 'Statut Général de la Fonction Publique · Barème National des Mutations MEN Niger',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle || 'Direction des Ressources Humaines',
      authorStructure: 'Direction des Ressources Humaines (DRH) · Division Mouvements & Mobilité',
      orientation: 'landscape',
      themeColor: 'BLEU',
      metrics: [
        {
          label: 'Total Agents Mobiles',
          value: sankeyData.totalEnseignantsMobiles.toLocaleString('fr-FR'),
          sublabel: `${sankeyData.corridors.length} corridors actifs`
        },
        {
          label: 'Corridor Principal',
          value: sankeyData.topCorridor
            ? `${sankeyData.topCorridor.origine} -> ${sankeyData.topCorridor.destination}`
            : 'N/A',
          sublabel: sankeyData.topCorridor
            ? `${sankeyData.topCorridor.volume} enseignants`
            : ''
        },
        {
          label: 'DREN Plus Déficitaire',
          value: sankeyData.drenPlusDeficitaire ? sankeyData.drenPlusDeficitaire.region : 'N/A',
          sublabel: sankeyData.drenPlusDeficitaire
            ? `Solde ${sankeyData.drenPlusDeficitaire.soldeNet} postes`
            : ''
        },
        {
          label: 'DREN Plus Attractive',
          value: sankeyData.drenPlusAttractive ? sankeyData.drenPlusAttractive.region : 'N/A',
          sublabel: sankeyData.drenPlusAttractive
            ? `Solde +${sankeyData.drenPlusAttractive.soldeNet} postes`
            : ''
        }
      ],
      filtersApplied: {
        Mode: mode === 'DIRECT_DREN' ? 'Flux Direct Origine -> Destination' : 'Parcours avec Motif Statutaire',
        Périmètre: scopeLabel,
        Motif:
          motifFilter === 'TOUS'
            ? 'Tous motifs'
            : MOBILITY_MOTIF_LABELS[motifFilter as MobilityMotifCategory] || motifFilter
      },
      columns: [
        { header: 'DREN Origine', key: 'origine', width: 24 },
        { header: 'DREN Destination', key: 'destination', width: 24 },
        { header: 'Motif Statutaire Dominant', key: 'motifLabel', width: 42 },
        { header: 'Corps / Filière Dominante', key: 'corpsDominant', width: 42 },
        { header: 'Volume Agents', key: 'volume', align: 'right', format: (v) => Number(v).toLocaleString('fr-FR') },
        { header: 'Part du Flux', key: 'partFluxTotalPct', align: 'right', format: (v) => `${v}%` }
      ],
      data: sankeyData.corridors,
      recommendations: [
        sankeyData.drenPlusDeficitaire
          ? `Compenser en priorité le déficit migratoire de la DREN ${sankeyData.drenPlusDeficitaire.region} (${sankeyData.drenPlusDeficitaire.soldeNet} postes nets) via les sorties ENI/ENS.`
          : 'Maintenir la veille sur l’équilibre migratoire inter-régional.',
        'Conditionner les mutations en sortie de zones difficiles à un pré-positionnement de remplacement au tour précédent.'
      ]
    });
    onShowToast?.('Cartographie Sankey des parcours de mobilité inter-DREN exportée en PDF.');
  };

  // Rendu SVG personnalisé des nœuds Sankey
  const renderCustomNode = (nodeProps: any) => {
    const { x, y, width, height, payload } = nodeProps;
    const stage: string = payload?.stage || 'ORIGINE';
    const nodeColor: string = payload?.color || '#4f46e5';
    const labelText: string = payload?.displayLabel || payload?.name || '';
    const valueText: string = Number(payload?.value || 0).toLocaleString('fr-FR');
    const isOrigin = stage === 'ORIGINE';
    const isMotif = stage === 'MOTIF';

    const labelFill = isDarkMode ? '#e2e8f0' : '#0f172a';
    const subFill = isDarkMode ? '#94a3b8' : '#64748b';
    const strokeColor = isDarkMode ? '#0f172a' : '#ffffff';

    let textX = x + width + 8;
    let textAnchor: 'start' | 'end' | 'middle' = 'start';
    if (isOrigin) {
      textX = x - 8;
      textAnchor = 'end';
    } else if (isMotif) {
      textX = x + width / 2;
      textAnchor = 'middle';
    }

    const canClickRegion = Boolean(payload?.region);

    return (
      <g
        onClick={() => {
          if (canClickRegion) {
            setRegionFocus((prev) => (prev === payload.region ? 'TOUTES' : payload.region));
          }
        }}
        style={{ cursor: canClickRegion ? 'pointer' : 'default' }}
      >
        <rect
          x={x}
          y={y}
          width={width}
          height={Math.max(4, height)}
          rx={3}
          fill={nodeColor}
          stroke={strokeColor}
          strokeWidth={1}
        />
        {isMotif ? (
          <text
            x={textX}
            y={Math.max(14, y - 6)}
            textAnchor="middle"
            fill={labelFill}
            fontSize={11}
            fontWeight={700}
          >
            {labelText} ({valueText})
          </text>
        ) : (
          <>
            <text
              x={textX}
              y={y + Math.max(4, height) / 2 - 2}
              textAnchor={textAnchor}
              fill={labelFill}
              fontSize={11.5}
              fontWeight={600}
            >
              {labelText}
            </text>
            <text
              x={textX}
              y={y + Math.max(4, height) / 2 + 11}
              textAnchor={textAnchor}
              fill={subFill}
              fontSize={10.5}
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {valueText} ens.
            </text>
          </>
        )}
      </g>
    );
  };

  // Rendu SVG personnalisé des liens Bezier Sankey avec surbrillance au survol
  const renderCustomLink = (linkProps: any) => {
    const {
      sourceX,
      targetX,
      sourceY,
      targetY,
      sourceControlX,
      targetControlX,
      linkWidth,
      index,
      payload
    } = linkProps;
    const strokeColor = payload?.color || payload?.source?.color || '#6366f1';
    const isHovered = hoveredLinkIndex === index;
    const opacity = hoveredLinkIndex === null ? 0.36 : isHovered ? 0.72 : 0.14;

    return (
      <path
        d={`
          M${sourceX},${sourceY}
          C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}
        `}
        fill="none"
        stroke={strokeColor}
        strokeWidth={Math.max(2, linkWidth)}
        strokeOpacity={opacity}
        onMouseEnter={() => setHoveredLinkIndex(index)}
        onMouseLeave={() => setHoveredLinkIndex(null)}
        style={{ transition: 'stroke-opacity 150ms ease', cursor: 'pointer' }}
      />
    );
  };

  // Tooltip personnalisé Sankey
  const renderSankeyTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const item = payload[0]?.payload;
    if (!item) return null;

    // Distinguer lien vs nœud
    const isLink = item.source !== undefined && item.target !== undefined;
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 shadow-lg text-xs max-w-xs">
        {isLink ? (
          <div className="space-y-1">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              {item.origine || item.source?.name} &rarr; {item.destination || item.target?.name}
            </p>
            <p className="font-mono font-bold tabular-nums text-indigo-700 dark:text-indigo-400">
              {Number(item.value || 0).toLocaleString('fr-FR')} enseignants
            </p>
            {item.motifLabel && (
              <p className="text-slate-600 dark:text-slate-300">Motif : {item.motifLabel}</p>
            )}
            {item.corpsDominant && (
              <p className="text-slate-500 dark:text-slate-400">Profil : {item.corpsDominant}</p>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              {item.displayLabel || item.name}
            </p>
            <p className="font-mono font-bold tabular-nums text-teal-700 dark:text-teal-400">
              Volume total : {Number(item.value || 0).toLocaleString('fr-FR')} enseignants
            </p>
            {item.region && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Cliquer sur le nœud pour filtrer cette DREN
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* En-tête et contrôles */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Cartographie des Mutations DRH</span>
              <span aria-hidden="true">·</span>
              <span>Flux Inter-DREN (8 Académies)</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {sankeyData.totalEnseignantsMobiles.toLocaleString('fr-FR')} parcours suivis
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Parcours de Mobilité des Enseignants entre DREN (Diagramme Sankey)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
              Visualisation des flux de départ et d'accueil entre les 8 DREN du Niger afin d'identifier les corridors de délestage des zones difficiles, l'attraction des pôles urbains et les besoins de compensation par recrutement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenPredictionTab && (
              <button
                type="button"
                onClick={onOpenPredictionTab}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Prédiction Recrutement</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Exporter Corridors PDF</span>
            </button>
          </div>
        </div>

        {/* Barre de filtres */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setMode('DIRECT_DREN')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'DIRECT_DREN'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Flux Direct Origine &rarr; Destination
              </button>
              <button
                type="button"
                onClick={() => setMode('AVEC_MOTIF')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'AVEC_MOTIF'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Parcours avec Motif Statutaire
              </button>
            </div>

            <select
              aria-label="Filtrer par DREN"
              value={regionFocus}
              onChange={(e) => setRegionFocus(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="TOUTES">Toutes les DREN (Vue Nationale)</option>
              {REGIONS_NIGER.map((r) => (
                <option key={r} value={r}>
                  Focus DREN {r}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par motif de mutation"
              value={motifFilter}
              onChange={(e) => setMotifFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="TOUS">Tous Motifs de Mobilité</option>
              {Object.entries(MOBILITY_MOTIF_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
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

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {onOpenMouvementsTab && (
              <button
                type="button"
                onClick={onOpenMouvementsTab}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Registre des Mouvements</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('MOBILITE_MUTATIONS', 'mut_algo')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Algorithme DMM</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bandeau KPI 4 colonnes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Volume Total de Mobilité</span>
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {sankeyData.totalEnseignantsMobiles.toLocaleString('fr-FR')}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {sankeyData.corridors.length} corridors inter-DREN actifs
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Corridor Principal</span>
            <ArrowRightLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
            {sankeyData.topCorridor
              ? `${sankeyData.topCorridor.origine} → ${sankeyData.topCorridor.destination}`
              : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {sankeyData.topCorridor
              ? `${sankeyData.topCorridor.volume} enseignants (${sankeyData.topCorridor.partFluxTotalPct}%)`
              : 'Aucun flux'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">DREN la Plus Déficitaire</span>
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-rose-700 dark:text-rose-400">
            {sankeyData.drenPlusDeficitaire
              ? `DREN ${sankeyData.drenPlusDeficitaire.region} (${sankeyData.drenPlusDeficitaire.soldeNet})`
              : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Solde net sortant nécessitant recrutement
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">DREN la Plus Attractive</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-teal-700 dark:text-teal-400">
            {sankeyData.drenPlusAttractive
              ? `DREN ${sankeyData.drenPlusAttractive.region} (+${sankeyData.drenPlusAttractive.soldeNet})`
              : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Solde net d'accueil par mutations
          </p>
        </div>
      </div>

      {/* Diagramme Sankey Recharts */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Flux de Mobilité Inter-DREN ({mode === 'DIRECT_DREN' ? 'Origine → Destination' : 'Origine → Motif → Destination'})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Survolez un ruban pour inspecter le corridor et cliquez sur une DREN dans le graphe pour isoler ses flux entrants et sortants.
            </p>
          </div>
          {regionFocus !== 'TOUTES' && (
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
              Filtre actif : DREN {regionFocus}
            </span>
          )}
        </div>

        {sankeyData.links.length === 0 ? (
          <div className="p-10 text-center space-y-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Aucun parcours de mobilité ne correspond aux filtres sélectionnés.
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
          <div className="w-full h-[460px] overflow-x-auto">
            <div className="min-w-[740px] h-full">
              <ResponsiveContainer width="100%" height="100%">
                <Sankey
                  data={{ nodes: sankeyData.nodes, links: sankeyData.links }}
                  nodeWidth={14}
                  nodePadding={22}
                  linkCurvature={0.48}
                  iterations={48}
                  sort={false}
                  margin={{ top: 24, right: 175, bottom: 20, left: 175 }}
                  node={renderCustomNode}
                  link={renderCustomLink}
                >
                  <Tooltip content={renderSankeyTooltip} />
                </Sankey>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Grille analytique : Balance migratoire par DREN & Table des corridors */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Balance par DREN */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Balance Migratoire par DREN
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Entrants vs Sortants sur le périmètre affiché
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  <th className="py-2.5 px-4">DREN</th>
                  <th className="py-2.5 px-3 text-right">Sortants</th>
                  <th className="py-2.5 px-3 text-right">Entrants</th>
                  <th className="py-2.5 px-4 text-right">Solde Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sankeyData.drenBalances.map((b) => (
                  <tr
                    key={b.region}
                    onClick={() =>
                      setRegionFocus((prev) => (prev === b.region ? 'TOUTES' : b.region))
                    }
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer ${
                      regionFocus === b.region ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      DREN {b.region}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-rose-700 dark:text-rose-400">
                      -{b.sortants}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-teal-700 dark:text-teal-400">
                      +{b.entrants}
                    </td>
                    <td
                      className={`py-2.5 px-4 text-right font-mono tabular-nums font-bold ${
                        b.soldeNet < 0
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {b.soldeNet > 0 ? `+${b.soldeNet}` : b.soldeNet}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Détail des corridors */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Détail des Corridors de Mutation Inter-DREN ({sankeyData.corridors.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Classés par volume de déplacements d'enseignants et motifs réglementaires dominants.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[360px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Parcours Origine &rarr; Destination</th>
                  <th className="py-2.5 px-4">Motif Statutaire</th>
                  <th className="py-2.5 px-4">Corps / Filière Dominante</th>
                  <th className="py-2.5 px-4 text-right">Volume</th>
                  <th className="py-2.5 px-4 text-right">Part</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sankeyData.corridors.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      <span>{c.origine}</span>
                      <span className="mx-1.5 text-slate-400">&rarr;</span>
                      <span>{c.destination}</span>
                      {c.dossiersActifsSources > 0 && (
                        <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                          {c.dossiersActifsSources} dossier(s) actifs synchronisés
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                      {c.motifLabel}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                      {c.corpsDominant}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                      {c.volume.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {c.partFluxTotalPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
