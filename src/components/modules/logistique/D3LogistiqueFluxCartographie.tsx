import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  FileDown,
  Filter,
  GitBranch,
  Map as MapIcon,
  RefreshCw,
  RotateCcw,
  Search,
  Zap,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import type {
  DemandeMateriel,
  DistributionShipment,
  StockArticle
} from '../ModuleLogistique';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { GlobalTableExportButton } from '../../common/GlobalTableExportButton';
import {
  BottleneckSeverity,
  CATEGORY_LABELS,
  DetectedBottleneck,
  LogistiqueFlowLink,
  LogistiqueFlowNode,
  SupplyCategoryKey,
  buildLogistiqueFlowNetwork
} from '../../../services/logistiqueFluxD3Service';

interface D3LogistiqueFluxCartographieProps {
  currentUser: SIGEAUser;
  stocks: StockArticle[];
  distributions: DistributionShipment[];
  demandes: DemandeMateriel[];
  onNavigateTab: (tab: 'STOCKS' | 'DISTRIBUTIONS' | 'DEMANDES' | 'INDICATEURS') => void;
  onTriggerAutoReplenishment: (article: StockArticle) => void;
  onOpenAdjustStock: (article: StockArticle) => void;
}

type D3ViewMode = 'FLUX_RESEAU' | 'CARTE_NIGER';

type SelectionTarget =
  | { kind: 'NODE'; node: LogistiqueFlowNode }
  | { kind: 'LINK'; link: LogistiqueFlowLink }
  | { kind: 'BOTTLENECK'; bottleneck: DetectedBottleneck }
  | null;

interface HoverTooltip {
  x: number;
  y: number;
  title: string;
  subtitle: string;
  severity: BottleneckSeverity;
  metrics: Array<{ label: string; value: string }>;
  note?: string;
}

const REGIONS_NIGER = [
  'Niamey',
  'Tillabéri',
  'Dosso',
  'Tahoua',
  'Maradi',
  'Zinder',
  'Diffa',
  'Agadez'
];

const SEVERITY_COLORS: Record<
  BottleneckSeverity,
  { stroke: string; fill: string; textClass: string; label: string }
> = {
  CRITIQUE: {
    stroke: '#dc2626',
    fill: '#ef4444',
    textClass: 'text-rose-700 dark:text-rose-400',
    label: 'Goulot Critique'
  },
  TENSION: {
    stroke: '#d97706',
    fill: '#f59e0b',
    textClass: 'text-amber-700 dark:text-amber-400',
    label: 'Sous Tension'
  },
  FLUIDE: {
    stroke: '#0d9488',
    fill: '#10b981',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    label: 'Flux Fluide'
  }
};

export const D3LogistiqueFluxCartographie: React.FC<D3LogistiqueFluxCartographieProps> = ({
  currentUser,
  stocks,
  distributions,
  demandes,
  onNavigateTab,
  onTriggerAutoReplenishment,
  onOpenAdjustStock
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [viewMode, setViewMode] = useState<D3ViewMode>('FLUX_RESEAU');
  const [categorieFilter, setCategorieFilter] = useState<string>('TOUTES');
  const [regionFilter, setRegionFilter] = useState<string>('TOUTES');
  const [onlyBottlenecks, setOnlyBottlenecks] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [hoveredLinkId, setHoveredLinkId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<HoverTooltip | null>(null);
  const [zoomScaleDisplay, setZoomScaleDisplay] = useState<number>(100);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomGroupRef = useRef<SVGGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const svgWidth = 980;
  const svgHeight = 540;

  const network = useMemo(() => {
    return buildLogistiqueFlowNetwork(stocks, distributions, demandes, {
      categorie: categorieFilter,
      region: regionFilter,
      onlyBottlenecks,
      searchQuery
    });
  }, [stocks, distributions, demandes, categorieFilter, regionFilter, onlyBottlenecks, searchQuery]);

  const isFiltered =
    categorieFilter !== 'TOUTES' ||
    regionFilter !== 'TOUTES' ||
    onlyBottlenecks ||
    searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setCategorieFilter('TOUTES');
    setRegionFilter('TOUTES');
    setOnlyBottlenecks(false);
    setSearchQuery('');
    setSelection(null);
  };

  // Initialiser d3.zoom sur le SVG pour navigation fluide (pan & zoom)
  useEffect(() => {
    if (!svgRef.current || !zoomGroupRef.current) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(zoomGroupRef.current);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.75, 4.5])
      .translateExtent([
        [-140, -100],
        [svgWidth + 140, svgHeight + 100]
      ])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
        setZoomScaleDisplay(Math.round(event.transform.k * 100));
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    return () => {
      svg.on('.zoom', null);
    };
  }, [viewMode, network.links.length]);

  const handleZoomBy = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(180)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(200)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  // Calcul géométrique D3 pour Mode 1 : Flux Multi-Niveaux (Entrepôts -> DREN -> Écoles)
  const tierLayout = useMemo(() => {
    const colX: Record<'ENTREPOT' | 'DREN' | 'ECOLE', number> = {
      ENTREPOT: 138,
      DREN: 485,
      ECOLE: 825
    };
    const nodeWidth = 174;
    const topPad = 64;
    const bottomPad = 24;
    const usableHeight = svgHeight - topPad - bottomPad;

    const severityRank = (s: BottleneckSeverity) =>
      s === 'CRITIQUE' ? 0 : s === 'TENSION' ? 1 : 2;

    const positionedNodes = new Map<
      string,
      LogistiqueFlowNode & { x: number; y: number; w: number; h: number; cx: number; cy: number }
    >();

    (['ENTREPOT', 'DREN', 'ECOLE'] as const).forEach((tier) => {
      const list = network.nodes
        .filter((n) => n.tier === tier)
        .sort((a, b) => {
          const rDiff = severityRank(a.severity) - severityRank(b.severity);
          if (rDiff !== 0) return rDiff;
          return b.volumeTotal - a.volumeTotal;
        });

      const count = Math.max(1, list.length);
      const maxH = tier === 'DREN' ? 46 : 56;
      const gap = count > 6 ? 8 : 12;
      const boxH = Math.min(maxH, Math.max(32, (usableHeight - gap * (count - 1)) / count));
      const totalStackH = count * boxH + (count - 1) * gap;
      const startY = topPad + Math.max(0, (usableHeight - totalStackH) / 2);

      list.forEach((n, i) => {
        const x = colX[tier] - nodeWidth / 2;
        const y = startY + i * (boxH + gap);
        positionedNodes.set(n.id, {
          ...n,
          x,
          y,
          w: nodeWidth,
          h: boxH,
          cx: colX[tier],
          cy: y + boxH / 2
        });
      });
    });

    const maxVol = d3.max(network.links, (l) => l.volume) || 1000;
    const strokeScale = d3.scaleSqrt().domain([1, maxVol]).range([2.5, 13]).clamp(true);
    const linkGenerator = d3
      .linkHorizontal<{ source: [number, number]; target: [number, number] }, [number, number]>()
      .source((d) => d.source)
      .target((d) => d.target);

    const renderedLinks = network.links
      .map((l) => {
        const src = positionedNodes.get(l.sourceId);
        const tgt = positionedNodes.get(l.targetId);
        if (!src || !tgt) return null;

        const sx = src.x + src.w;
        const sy = src.cy;
        const tx = tgt.x;
        const ty = tgt.cy;
        const pathD = linkGenerator({ source: [sx, sy], target: [tx, ty] }) || '';
        const midX = (sx + tx) / 2;
        const midY = (sy + ty) / 2;

        return {
          link: l,
          pathD,
          strokeWidth: strokeScale(Math.max(1, l.volume)),
          midX,
          midY
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      nodes: Array.from(positionedNodes.values()),
      links: renderedLinks
    };
  }, [network]);

  // Calcul géométrique D3 pour Mode 2 : Carte Territoriale du Niger & Corridors
  const geoLayout = useMemo(() => {
    const projectCoords = (lat: number, lng: number): [number, number] => {
      const minLat = 11.4;
      const maxLat = 22.4;
      const minLng = 0.0;
      const maxLng = 16.3;
      const x = ((lng - minLng) / (maxLng - minLng)) * (svgWidth - 130) + 65;
      const y = svgHeight - (((lat - minLat) / (maxLat - minLat)) * (svgHeight - 95) + 48);
      return [x, y];
    };

    const maxVol = d3.max(network.links, (l) => l.volume) || 1000;
    const strokeScale = d3.scaleSqrt().domain([1, maxVol]).range([2, 10]).clamp(true);
    const radiusScale = d3
      .scaleSqrt()
      .domain([0, d3.max(network.nodes, (n) => n.volumeTotal) || 50000])
      .range([7, 17])
      .clamp(true);

    const geoNodes = new Map<
      string,
      LogistiqueFlowNode & { gx: number; gy: number; r: number }
    >();

    network.nodes.forEach((n) => {
      const [gx, gy] = projectCoords(n.lat, n.lng);
      const baseR = radiusScale(n.volumeTotal);
      const tierBoost = n.tier === 'ENTREPOT' ? 3 : n.tier === 'DREN' ? 1 : -1;
      geoNodes.set(n.id, { ...n, gx, gy, r: Math.max(6, baseR + tierBoost) });
    });

    const geoLinks = network.links
      .map((l, idx) => {
        const src = geoNodes.get(l.sourceId);
        const tgt = geoNodes.get(l.targetId);
        if (!src || !tgt) return null;

        const dx = tgt.gx - src.gx;
        const dy = tgt.gy - src.gy;
        const dist = Math.hypot(dx, dy) || 1;
        const curveSign = idx % 2 === 0 ? -1 : 1;
        const curveOffset = Math.min(48, dist * 0.22) * curveSign;
        const cx = (src.gx + tgt.gx) / 2 - (dy / dist) * curveOffset;
        const cy = (src.gy + tgt.gy) / 2 + (dx / dist) * curveOffset;
        const pathD = `M ${src.gx},${src.gy} Q ${cx},${cy} ${tgt.gx},${tgt.gy}`;
        const midX = 0.25 * src.gx + 0.5 * cx + 0.25 * tgt.gx;
        const midY = 0.25 * src.gy + 0.5 * cy + 0.25 * tgt.gy;

        return {
          link: l,
          pathD,
          strokeWidth: strokeScale(Math.max(1, l.volume)),
          midX,
          midY
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      nodes: Array.from(geoNodes.values()),
      links: geoLinks
    };
  }, [network]);

  const showTooltipNearMouse = (
    e: React.MouseEvent<SVGElement>,
    payload: Omit<HoverTooltip, 'x' | 'y'>
  ) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = e.clientX - rect.left + 14;
    const rawY = e.clientY - rect.top - 14;
    setTooltip({
      ...payload,
      x: Math.min(Math.max(12, rawX), Math.max(12, rect.width - 290)),
      y: Math.min(Math.max(12, rawY), Math.max(12, rect.height - 170))
    });
  };

  // Résoudre l'article/demande/expédition lié à la sélection active (ou au goulot #1 par défaut)
  const activeInspector = useMemo(() => {
    const topBottleneck = network.bottlenecks[0] || null;
    if (selection?.kind === 'NODE') {
      const node = selection.node;
      const relatedLinks = network.links.filter(
        (l) => l.sourceId === node.id || l.targetId === node.id
      );
      const relatedArticle = node.linkedArticleId
        ? stocks.find((s) => s.id === node.linkedArticleId)
        : stocks.find((s) => s.entrepotPrincipal === node.label);
      return {
        kind: 'NODE' as const,
        title: node.label,
        subtitle: node.sublabel,
        severity: node.severity,
        region: node.region,
        volumeText: `${node.volumeTotal.toLocaleString('fr-FR')} unités en transit/stock`,
        reason:
          node.bottleneckReason ||
          'Nœud opérationnel nominal sans anomalie bloquante détectée.',
        relatedLinks,
        relatedArticle,
        targetTab: (node.tier === 'ENTREPOT'
          ? 'STOCKS'
          : node.linkedDemandeId
          ? 'DEMANDES'
          : 'DISTRIBUTIONS') as 'STOCKS' | 'DISTRIBUTIONS' | 'DEMANDES'
      };
    }

    if (selection?.kind === 'LINK') {
      const link = selection.link;
      const relatedArticle = link.linkedArticleId
        ? stocks.find((s) => s.id === link.linkedArticleId)
        : undefined;
      return {
        kind: 'LINK' as const,
        title: `${link.sourceLabel} → ${link.targetLabel}`,
        subtitle: `${link.categorieLabel}${link.referenceDoc ? ` · Réf. ${link.referenceDoc}` : ''}`,
        severity: link.severity,
        region: link.region,
        volumeText: `${link.volume.toLocaleString('fr-FR')} ${link.unite}`,
        reason:
          link.bottleneckDetail ||
          `Corridor nominal : délai moyen ${link.delaiMoyenJours} j (cible SLA ${link.slaCibleJours} j).`,
        delaiInfo: `Délai ${link.delaiMoyenJours} j vs SLA ${link.slaCibleJours} j`,
        relatedLinks: [link],
        relatedArticle,
        targetTab: (link.linkedDemandeId
          ? 'DEMANDES'
          : link.linkedShipmentId
          ? 'DISTRIBUTIONS'
          : 'STOCKS') as 'STOCKS' | 'DISTRIBUTIONS' | 'DEMANDES'
      };
    }

    if (selection?.kind === 'BOTTLENECK' || topBottleneck) {
      const bn =
        selection?.kind === 'BOTTLENECK' ? selection.bottleneck : topBottleneck!;
      const relatedArticle = bn.linkedArticleId
        ? stocks.find((s) => s.id === bn.linkedArticleId)
        : undefined;
      return {
        kind: 'BOTTLENECK' as const,
        title: bn.titre,
        subtitle: `${bn.typeLabel} · ${bn.corridor}`,
        severity: bn.severity,
        region: bn.region,
        volumeText: bn.impactQuantite,
        reason: bn.causeRacine,
        delaiInfo: `Retard estimé : +${bn.retardJours} jour(s)`,
        actionRecommandee: bn.actionRecommandee,
        relatedLinks: network.links.filter((l) => l.id === bn.linkId),
        relatedArticle,
        targetTab: bn.targetTab
      };
    }

    return null;
  }, [selection, network, stocks]);

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'CARTOGRAPHIE D3 DES FLUX LOGISTIQUES & GOULOTS D’ÉTRANGLEMENT',
      subtitle:
        'Chaîne nationale d’approvisionnement scolaire (Entrepôts Centraux → DREN → Écoles Cibles)',
      category: 'LOGISTIQUE & DOTATIONS MEN',
      referenceCode: `LOG-D3-FLUX-${new Date().getFullYear()}`,
      legalBase: 'Arrêté N°0116/MEN/DRFM · Traçabilité Chaîne d’Approvisionnement Scolaire',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle || 'Direction Logistique & DRFM',
      authorStructure: 'Direction des Ressources Financières & Matériel (DRFM) · MEN Niger',
      orientation: 'landscape',
      themeColor: 'OCRE',
      metrics: [
        {
          label: 'Volume Total en Flux',
          value: network.kpis.volumeTotalEnFlux.toLocaleString('fr-FR'),
          sublabel: `${network.kpis.corridorsActifs} segments actifs`
        },
        {
          label: 'Goulots Critiques',
          value: String(network.kpis.goulotsCritiques),
          sublabel: `${network.kpis.tensionsLogistiques} corridors sous tension`
        },
        {
          label: 'Taux de Fluidité',
          value: `${network.kpis.tauxFluiditePct}%`,
          sublabel: 'Segments respectant le SLA'
        },
        {
          label: 'Délai Moyen',
          value: `${network.kpis.delaiMoyenJours} j`,
          sublabel: 'Entrepôt central → École'
        }
      ],
      filtersApplied: {
        Catégorie:
          categorieFilter === 'TOUTES'
            ? 'Toutes catégories'
            : CATEGORY_LABELS[categorieFilter as SupplyCategoryKey] || categorieFilter,
        Région: regionFilter === 'TOUTES' ? '8 Régions (National)' : `DREN ${regionFilter}`,
        Vue: viewMode === 'FLUX_RESEAU' ? 'Flux Multi-Niveaux D3' : 'Carte Corridors Niger'
      },
      columns: [
        { header: 'Sévérité', key: 'severity', width: 18 },
        { header: 'Type de Goulot', key: 'typeLabel', width: 32 },
        { header: 'Corridor Affecté', key: 'corridor', width: 42 },
        { header: 'Cause Racine Identifiée', key: 'causeRacine', width: 58 },
        { header: 'Volume Impacté', key: 'impactQuantite', width: 26 },
        {
          header: 'Retard Est.',
          key: 'retardJours',
          align: 'right',
          format: (v) => `+${v} j`
        }
      ],
      data: network.bottlenecks,
      recommendations: [
        'Déclencher les ordres de réapprovisionnement automatique sur les entrepôts sous seuil critique avant saturation des DREN.',
        'Prioriser l’arbitrage DRFM des réquisitions d’urgence ESU (Diffa / Tillabéri) et fluidifier les quais de préparation.'
      ]
    });
  };

  const exportTableRows = useMemo(
    () =>
      network.bottlenecks.map((b) => ({
        Sévérité: b.severity,
        Type: b.typeLabel,
        Titre: b.titre,
        Corridor: b.corridor,
        Région: b.region,
        'Cause Racine': b.causeRacine,
        'Volume Impacté': b.impactQuantite,
        'Retard (jours)': b.retardJours,
        'Action Recommandée': b.actionRecommandee
      })),
    [network.bottlenecks]
  );

  // Silhouette du Niger pour Mode 2 (alignée avec D3VeilleVulnerabiliteMap)
  const nigerOutlinePath = `
    M 75 368 L 118 308 L 96 268 L 160 228 L 234 210 L 372 134 L 510 76
    L 660 56 L 830 116 L 916 212 L 874 308 L 810 368 L 745 425 L 618 414
    L 490 396 L 362 414 L 245 444 L 148 434 Z
  `;

  return (
    <div className="space-y-6">
      {/* En-tête & Barre de Filtres */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Cartographie Interactive D3.js</span>
              <span aria-hidden="true">·</span>
              <span>Entrepôts Centraux &rarr; DREN &rarr; Écoles</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {network.kpis.corridorsActifs} segments actifs surveillés
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Cartographie des Flux de Fournitures &amp; Détection des Goulots Logistiques
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
              Visualisation dynamique des flux de manuels, kits élèves, tables-bancs et kits d’urgence depuis les magasins centraux vers les DREN et établissements cibles, synchronisée avec les niveaux de stocks, bordereaux d’expédition et réquisitions en attente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Exporter Bilan Goulots PDF</span>
            </button>
          </div>
        </div>

        {/* Barre de contrôles */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Switch Mode D3 */}
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode('FLUX_RESEAU')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  viewMode === 'FLUX_RESEAU'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>Flux Multi-Niveaux</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('CARTE_NIGER')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  viewMode === 'CARTE_NIGER'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Carte Corridors Niger</span>
              </button>
            </div>

            <select
              aria-label="Filtrer par catégorie de fourniture"
              value={categorieFilter}
              onChange={(e) => setCategorieFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="TOUTES">Toutes catégories de fournitures</option>
              {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrer par DREN"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="TOUTES">Toutes les 8 DREN</option>
              {REGIONS_NIGER.map((r) => (
                <option key={r} value={r}>
                  DREN {r}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyBottlenecks((v) => !v)}
              className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                onlyBottlenecks
                  ? 'bg-rose-600 border-rose-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Goulots &amp; Tensions Uniquement</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[210px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher entrepôt, DREN, école, BL..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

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
      </div>

      {/* 4 KPIs Temps Réel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Volume Total en Chaîne</span>
            <Boxes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {network.kpis.volumeTotalEnFlux.toLocaleString('fr-FR')}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {network.kpis.corridorsActifs} segments actifs cartographiés
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Goulots Critiques Détectés</span>
            <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-400">
            {network.kpis.goulotsCritiques}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            + {network.kpis.tensionsLogistiques} corridors sous tension
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Taux de Fluidité Réseau</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {network.kpis.tauxFluiditePct}%
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Segments acheminés dans le SLA cible
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Délai Moyen d’Acheminement</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {network.kpis.delaiMoyenJours} j
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Du Magasin Central jusqu’à l’établissement
          </p>
        </div>
      </div>

      {/* Zone Principale : Canevas D3.js (8 cols) + Inspecteur de Goulot (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Canevas D3 */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {viewMode === 'FLUX_RESEAU'
                  ? 'Graphe D3 des Flux : Entrepôts Centraux → DREN → Écoles'
                  : 'Carte Territoriale D3 des Corridors d’Acheminement (Niger)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Survolez ou cliquez sur un ruban ou un nœud pour diagnostiquer la cause du goulot et agir en 1 clic.
              </p>
            </div>

            {/* Contrôles Zoom D3 */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleZoomBy(1.25)}
                aria-label="Zoom avant"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomBy(0.8)}
                aria-label="Zoom arrière"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-mono tabular-nums text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                title="Réinitialiser le zoom D3"
              >
                {zoomScaleDisplay}%
              </button>
            </div>
          </div>

          {network.links.length === 0 ? (
            <div className="flex-1 min-h-[420px] flex flex-col items-center justify-center text-center p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Aucun flux logistique ne correspond aux filtres sélectionnés.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div
              ref={containerRef}
              className="relative w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden"
            >
              <svg
                ref={svgRef}
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-[460px] select-none"
                role="img"
                aria-label="Visualisation interactive D3 des flux logistiques scolaires et goulots d'étranglement"
              >
                <defs>
                  <marker
                    id="arrowCritique"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
                  </marker>
                  <marker
                    id="arrowTension"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
                  </marker>
                  <marker
                    id="arrowFluide"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
                  </marker>
                </defs>

                <g ref={zoomGroupRef}>
                  {viewMode === 'FLUX_RESEAU' ? (
                    <>
                      {/* En-têtes de colonnes 3 niveaux */}
                      {[
                        { x: 138, label: '1. ENTREPÔTS CENTRAUX & DÉPÔTS' },
                        { x: 485, label: '2. HUBS RÉGIONAUX (DREN)' },
                        { x: 825, label: '3. ÉTABLISSEMENTS & ICEP CIBLES' }
                      ].map((col) => (
                        <g key={col.label}>
                          <line
                            x1={col.x}
                            y1={42}
                            x2={col.x}
                            y2={svgHeight - 16}
                            stroke={isDarkMode ? '#1e293b' : '#e2e8f0'}
                            strokeWidth={1}
                            strokeDasharray="4 4"
                          />
                          <text
                            x={col.x}
                            y={26}
                            textAnchor="middle"
                            fontSize={10.5}
                            fontWeight={700}
                            letterSpacing="0.04em"
                            fill={isDarkMode ? '#94a3b8' : '#475569'}
                          >
                            {col.label}
                          </text>
                        </g>
                      ))}

                      {/* Liens D3 Bezier */}
                      {tierLayout.links.map(({ link, pathD, strokeWidth, midX, midY }) => {
                        const palette = SEVERITY_COLORS[link.severity];
                        const isSelected =
                          selection?.kind === 'LINK' && selection.link.id === link.id;
                        const isHovered = hoveredLinkId === link.id;
                        const dimmed =
                          (hoveredLinkId !== null && !isHovered) ||
                          (hoveredNodeId !== null &&
                            link.sourceId !== hoveredNodeId &&
                            link.targetId !== hoveredNodeId);

                        return (
                          <g key={link.id}>
                            <path
                              d={pathD}
                              fill="none"
                              stroke={palette.stroke}
                              strokeWidth={isSelected || isHovered ? strokeWidth + 2 : strokeWidth}
                              strokeOpacity={dimmed ? 0.14 : isSelected || isHovered ? 0.85 : 0.45}
                              strokeDasharray={link.inTransit ? '8 5' : undefined}
                              className="cursor-pointer transition-opacity duration-150"
                              onMouseEnter={(e) => {
                                setHoveredLinkId(link.id);
                                showTooltipNearMouse(e, {
                                  title: `${link.sourceLabel} → ${link.targetLabel}`,
                                  subtitle: `${link.categorieLabel}${
                                    link.referenceDoc ? ` · ${link.referenceDoc}` : ''
                                  }`,
                                  severity: link.severity,
                                  metrics: [
                                    {
                                      label: 'Volume en flux',
                                      value: `${link.volume.toLocaleString('fr-FR')} ${link.unite}`
                                    },
                                    {
                                      label: 'Délai vs SLA',
                                      value: `${link.delaiMoyenJours} j / ${link.slaCibleJours} j`
                                    }
                                  ],
                                  note: link.bottleneckDetail
                                });
                              }}
                              onMouseLeave={() => {
                                setHoveredLinkId(null);
                                setTooltip(null);
                              }}
                              onClick={() => setSelection({ kind: 'LINK', link })}
                            />

                            {/* Marqueur explicite de goulot sur le corridor */}
                            {link.severity !== 'FLUIDE' && (
                              <g
                                transform={`translate(${midX}, ${midY})`}
                                className="cursor-pointer"
                                onClick={() => setSelection({ kind: 'LINK', link })}
                              >
                                <circle
                                  r={9}
                                  fill={palette.stroke}
                                  stroke={isDarkMode ? '#0f172a' : '#ffffff'}
                                  strokeWidth={1.8}
                                />
                                <text
                                  textAnchor="middle"
                                  dy="0.35em"
                                  fontSize={10}
                                  fontWeight={800}
                                  fill="#ffffff"
                                >
                                  {link.severity === 'CRITIQUE' ? '!' : '⏱'}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                      {/* Nœuds 3 niveaux */}
                      {tierLayout.nodes.map((node) => {
                        const palette = SEVERITY_COLORS[node.severity];
                        const isSelected =
                          selection?.kind === 'NODE' && selection.node.id === node.id;
                        const cardBg = isDarkMode ? '#0f172a' : '#ffffff';
                        const cardBorder = isSelected
                          ? palette.stroke
                          : node.severity === 'CRITIQUE'
                          ? '#dc2626'
                          : node.severity === 'TENSION'
                          ? '#d97706'
                          : isDarkMode
                          ? '#334155'
                          : '#cbd5e1';

                        return (
                          <g
                            key={node.id}
                            transform={`translate(${node.x}, ${node.y})`}
                            className="cursor-pointer"
                            onMouseEnter={(e) => {
                              setHoveredNodeId(node.id);
                              showTooltipNearMouse(e, {
                                title: node.label,
                                subtitle: node.sublabel,
                                severity: node.severity,
                                metrics: [
                                  {
                                    label: 'Volume géré',
                                    value: `${node.volumeTotal.toLocaleString('fr-FR')} u.`
                                  },
                                  {
                                    label: 'Charge / Tension',
                                    value: `${node.capacityRatePct}%`
                                  }
                                ],
                                note: node.bottleneckReason
                              });
                            }}
                            onMouseLeave={() => {
                              setHoveredNodeId(null);
                              setTooltip(null);
                            }}
                            onClick={() => setSelection({ kind: 'NODE', node })}
                          >
                            <rect
                              width={node.w}
                              height={node.h}
                              rx={8}
                              fill={cardBg}
                              stroke={cardBorder}
                              strokeWidth={isSelected || node.severity === 'CRITIQUE' ? 2 : 1.2}
                            />
                            {/* Barre de statut en haut du nœud */}
                            <rect
                              x={1}
                              y={1}
                              width={Math.max(8, ((node.w - 2) * Math.min(100, node.capacityRatePct)) / 100)}
                              height={3}
                              rx={1.5}
                              fill={palette.stroke}
                            />
                            <text
                              x={10}
                              y={node.h > 42 ? 19 : 16}
                              fontSize={10.5}
                              fontWeight={700}
                              fill={isDarkMode ? '#f1f5f9' : '#0f172a'}
                            >
                              {node.shortLabel.length > 23
                                ? `${node.shortLabel.slice(0, 22)}…`
                                : node.shortLabel}
                            </text>
                            <text
                              x={10}
                              y={node.h > 42 ? 33 : 28}
                              fontSize={9.5}
                              fontFamily="ui-monospace, SFMono-Regular, monospace"
                              fill={
                                node.severity === 'FLUIDE'
                                  ? isDarkMode
                                    ? '#94a3b8'
                                    : '#475569'
                                  : palette.stroke
                              }
                              fontWeight={node.severity === 'FLUIDE' ? 500 : 700}
                            >
                              {node.volumeTotal.toLocaleString('fr-FR')} u. ·{' '}
                              {node.severity === 'CRITIQUE'
                                ? 'GOULOT CRITIQUE'
                                : node.severity === 'TENSION'
                                ? 'SOUS TENSION'
                                : 'FLUIDE'}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      {/* Mode 2 : Carte Territoriale D3 du Niger */}
                      <path
                        d={nigerOutlinePath}
                        fill={isDarkMode ? '#1e293b' : '#f1f5f9'}
                        stroke={isDarkMode ? '#475569' : '#94a3b8'}
                        strokeWidth={2}
                        strokeDasharray="6 3"
                      />
                      {/* Fleuve Niger & Bassin Lac Tchad */}
                      <path
                        d="M 65 275 Q 98 335 135 372 Q 168 408 225 450"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth={3.5}
                        strokeOpacity={0.45}
                        strokeLinecap="round"
                      />
                      <ellipse
                        cx={885}
                        cy={352}
                        rx={24}
                        ry={32}
                        fill="#38bdf8"
                        fillOpacity={0.22}
                        stroke="#0284c7"
                        strokeWidth={1}
                      />

                      {/* Corridors courbes D3 */}
                      {geoLayout.links.map(({ link, pathD, strokeWidth, midX, midY }) => {
                        const palette = SEVERITY_COLORS[link.severity];
                        const isHovered = hoveredLinkId === link.id;
                        const markerId =
                          link.severity === 'CRITIQUE'
                            ? 'url(#arrowCritique)'
                            : link.severity === 'TENSION'
                            ? 'url(#arrowTension)'
                            : 'url(#arrowFluide)';
                        return (
                          <g key={link.id}>
                            <path
                              d={pathD}
                              fill="none"
                              stroke={palette.stroke}
                              strokeWidth={isHovered ? strokeWidth + 2 : strokeWidth}
                              strokeOpacity={isHovered ? 0.9 : 0.58}
                              strokeDasharray={link.inTransit ? '7 4' : undefined}
                              markerEnd={markerId}
                              className="cursor-pointer"
                              onMouseEnter={(e) => {
                                setHoveredLinkId(link.id);
                                showTooltipNearMouse(e, {
                                  title: `${link.sourceLabel} → ${link.targetLabel}`,
                                  subtitle: `${link.categorieLabel}`,
                                  severity: link.severity,
                                  metrics: [
                                    {
                                      label: 'Volume',
                                      value: `${link.volume.toLocaleString('fr-FR')} ${link.unite}`
                                    },
                                    {
                                      label: 'Délai vs SLA',
                                      value: `${link.delaiMoyenJours} j / ${link.slaCibleJours} j`
                                    }
                                  ],
                                  note: link.bottleneckDetail
                                });
                              }}
                              onMouseLeave={() => {
                                setHoveredLinkId(null);
                                setTooltip(null);
                              }}
                              onClick={() => setSelection({ kind: 'LINK', link })}
                            />
                            {link.severity !== 'FLUIDE' && (
                              <circle
                                cx={midX}
                                cy={midY}
                                r={6}
                                fill={palette.stroke}
                                stroke={isDarkMode ? '#0f172a' : '#ffffff'}
                                strokeWidth={1.5}
                                className="cursor-pointer"
                                onClick={() => setSelection({ kind: 'LINK', link })}
                              />
                            )}
                          </g>
                        );
                      })}

                      {/* Nœuds géographiques */}
                      {geoLayout.nodes.map((node) => {
                        const palette = SEVERITY_COLORS[node.severity];
                        const isSelected =
                          selection?.kind === 'NODE' && selection.node.id === node.id;
                        return (
                          <g
                            key={node.id}
                            transform={`translate(${node.gx}, ${node.gy})`}
                            className="cursor-pointer"
                            onMouseEnter={(e) => {
                              setHoveredNodeId(node.id);
                              showTooltipNearMouse(e, {
                                title: node.label,
                                subtitle: node.sublabel,
                                severity: node.severity,
                                metrics: [
                                  {
                                    label: 'Volume',
                                    value: `${node.volumeTotal.toLocaleString('fr-FR')} u.`
                                  },
                                  {
                                    label: 'Niveau',
                                    value:
                                      node.tier === 'ENTREPOT'
                                        ? 'Entrepôt'
                                        : node.tier === 'DREN'
                                        ? 'Hub DREN'
                                        : 'Établissement'
                                  }
                                ],
                                note: node.bottleneckReason
                              });
                            }}
                            onMouseLeave={() => {
                              setHoveredNodeId(null);
                              setTooltip(null);
                            }}
                            onClick={() => setSelection({ kind: 'NODE', node })}
                          >
                            {node.severity === 'CRITIQUE' && (
                              <circle
                                r={node.r + 6}
                                fill="none"
                                stroke="#dc2626"
                                strokeWidth={1.5}
                                strokeDasharray="3 2"
                              />
                            )}
                            {node.tier === 'ENTREPOT' ? (
                              <rect
                                x={-node.r}
                                y={-node.r}
                                width={node.r * 2}
                                height={node.r * 2}
                                rx={3}
                                fill={palette.fill}
                                stroke={isSelected ? '#0f172a' : '#ffffff'}
                                strokeWidth={isSelected ? 2.5 : 1.5}
                              />
                            ) : (
                              <circle
                                r={node.r}
                                fill={palette.fill}
                                stroke={isSelected ? '#0f172a' : '#ffffff'}
                                strokeWidth={isSelected ? 2.5 : 1.5}
                              />
                            )}
                            <text
                              x={node.r + 5}
                              y={3}
                              fontSize={9.5}
                              fontWeight={700}
                              fill={isDarkMode ? '#e2e8f0' : '#0f172a'}
                              paintOrder="stroke"
                              stroke={isDarkMode ? '#0f172a' : '#ffffff'}
                              strokeWidth={2.5}
                            >
                              {node.shortLabel}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  )}
                </g>
              </svg>

              {/* Tooltip flottant borné */}
              {tooltip && (
                <div
                  className="pointer-events-none absolute z-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 px-3.5 py-2.5 shadow-lg text-xs max-w-[280px]"
                  style={{ left: tooltip.x, top: tooltip.y }}
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    {tooltip.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {tooltip.subtitle}
                  </div>
                  <div className="mt-1.5 space-y-0.5">
                    {tooltip.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="flex items-center justify-between gap-3 text-[11px]"
                      >
                        <span className="text-slate-500 dark:text-slate-400">{m.label}</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                  {tooltip.note && (
                    <p className={`mt-1.5 text-[11px] font-medium ${SEVERITY_COLORS[tooltip.severity].textClass}`}>
                      {tooltip.note}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Légende structurée */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded-xs bg-rose-600 inline-block" />
                <span>Goulot critique (rupture / blocage)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded-xs bg-amber-600 inline-block" />
                <span>Corridor sous tension / retard SLA</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded-xs bg-teal-600 inline-block" />
                <span>Acheminement fluide</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 border-t-2 border-dashed border-slate-500 inline-block" />
                <span>Convoi en transit actif</span>
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Épaisseur proportionnelle aux quantités
            </span>
          </div>
        </div>

        {/* Inspecteur de Goulot & Actions Directes */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Inspecteur Logistique
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Diagnostic temps réel &amp; levée de goulot
                </p>
              </div>
              {selection && (
                <button
                  type="button"
                  onClick={() => setSelection(null)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                >
                  Vue globale
                </button>
              )}
            </div>

            {activeInspector ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {activeInspector.severity === 'CRITIQUE' ? (
                      <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    ) : activeInspector.severity === 'TENSION' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    <span className={SEVERITY_COLORS[activeInspector.severity].textClass}>
                      {SEVERITY_COLORS[activeInspector.severity].label}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      DREN {activeInspector.region}
                    </span>
                  </div>

                  <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {activeInspector.title}
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeInspector.subtitle}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Volume impacté</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                      {activeInspector.volumeText}
                    </span>
                  </div>
                  {'delaiInfo' in activeInspector && activeInspector.delaiInfo && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Performance SLA</span>
                      <span className="font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                        {activeInspector.delaiInfo}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                    Cause racine détectée :
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeInspector.reason}
                  </p>
                </div>

                {activeInspector.relatedArticle && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Stock amont : {activeInspector.relatedArticle.codeArticle}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                        {activeInspector.relatedArticle.quantiteDisponible.toLocaleString('fr-FR')} /{' '}
                        {activeInspector.relatedArticle.seuilCritique.toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {activeInspector.relatedArticle.entrepotPrincipal}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {activeInspector.relatedArticle.quantiteDisponible <
                        activeInspector.relatedArticle.seuilCritique &&
                        !activeInspector.relatedArticle.reapprovisionnementAutoId && (
                          <button
                            type="button"
                            onClick={() =>
                              onTriggerAutoReplenishment(activeInspector.relatedArticle!)
                            }
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>Auto-Réapprovisionner</span>
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => onOpenAdjustStock(activeInspector.relatedArticle!)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Ajuster le stock</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Chaîne logistique fluide
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aucun goulot d’étranglement actif sur le périmètre affiché. Cliquez sur un nœud ou un corridor pour inspecter les flux.
                </p>
              </div>
            )}
          </div>

          {/* Actions de navigation vers l'onglet opérationnel */}
          {activeInspector && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab(activeInspector.targetTab)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {activeInspector.targetTab === 'STOCKS'
                    ? 'Ouvrir l’Inventaire des Stocks'
                    : activeInspector.targetTab === 'DISTRIBUTIONS'
                    ? 'Gérer les Convois & Bordereaux'
                    : 'Traiter les Réquisitions en Instance'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Registre des Goulots d'Étranglement Identifiés en Temps Réel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Registre Temps Réel des Goulots d’Étranglement ({network.bottlenecks.length})
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Classés par gravité opérationnelle · Cliquer sur une ligne pour localiser le goulot sur la cartographie D3.
            </p>
          </div>
          <GlobalTableExportButton
            data={exportTableRows}
            filename="GOULOTS_LOGISTIQUE_SCOLAIRE_MEN"
            title="Registre des Goulots d'Étranglement Logistiques"
            subtitle="Ministère de l'Éducation Nationale · Chaîne Entrepôts → DREN → Écoles"
            label="Exporter Tableau"
            variant="compact"
          />
        </div>

        {network.bottlenecks.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Aucun goulot d’étranglement actif détecté pour les filtres actuels.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  <th className="py-3 px-4">Niveau</th>
                  <th className="py-3 px-4">Goulot &amp; Corridor</th>
                  <th className="py-3 px-4">Cause Racine Identifiée</th>
                  <th className="py-3 px-4 text-right">Volume Impacté</th>
                  <th className="py-3 px-4 text-right">Retard Est.</th>
                  <th className="py-3 px-4 text-right">Action Directe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {network.bottlenecks.map((bn) => {
                  const relatedArticle = bn.linkedArticleId
                    ? stocks.find((s) => s.id === bn.linkedArticleId)
                    : undefined;
                  const canAutoReplenish = Boolean(
                    relatedArticle &&
                      relatedArticle.quantiteDisponible < relatedArticle.seuilCritique &&
                      !relatedArticle.reapprovisionnementAutoId
                  );
                  const isCrit = bn.severity === 'CRITIQUE';

                  return (
                    <tr
                      key={bn.id}
                      onClick={() => setSelection({ kind: 'BOTTLENECK', bottleneck: bn })}
                      className="hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            isCrit
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {isCrit ? (
                            <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{isCrit ? 'Critique' : 'Tension'}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {bn.titre}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {bn.corridor}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 max-w-md">
                        {bn.causeRacine}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {bn.impactQuantite}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                        +{bn.retardJours} j
                      </td>
                      <td
                        className="py-2.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canAutoReplenish && relatedArticle ? (
                          <button
                            type="button"
                            onClick={() => onTriggerAutoReplenishment(relatedArticle)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Zap className="w-3 h-3" />
                            <span>Réapprovisionner</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onNavigateTab(bn.targetTab)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Traiter</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
