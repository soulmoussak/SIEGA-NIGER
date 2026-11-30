import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  AlertTriangle,
  Building,
  GraduationCap,
  Droplets,
  Sun,
  Flame,
  Layers,
  Filter,
  Search,
  FileDown,
  Info,
  CheckCircle2,
  ChevronRight,
  TrendingDown,
  ExternalLink,
  MapPin,
  Sparkles
} from 'lucide-react';
import { CommuneNiger, VillageScolaire } from '../../data/communesNigerData';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';

interface D3CouvertureCartographieProps {
  communes: CommuneNiger[];
  selectedCommuneCode?: string;
  onSelectCommune: (code: string) => void;
  onOpenDrenEdit?: (commune: CommuneNiger) => void;
  onSwitchToBesoinsUrgents?: () => void;
  userRole?: string;
}

export type D3AnalyticMode =
  | 'COUVERTURE_GLOBALE'
  | 'ZONES_BLANCHES'
  | 'URGENCE_PAILLOTES'
  | 'DEFICIT_EAU'
  | 'DEFICIT_SOLAIRE'
  | 'RATIO_ELEVES_MAITRE';

interface CommuneDiagnostic {
  commune: CommuneNiger;
  scoreUrgenceGlobal: number; // 0 - 100
  isZoneBlanche: boolean;
  tauxPaillotes: number; // %
  tauxSansEau: number; // %
  tauxSansSolaire: number; // %
  ratioElevesEnseignant: number;
  indiceDeficitScolaire: number; // score 0-100
  actionsRecommandees: string[];
}

export const D3CouvertureCartographie: React.FC<D3CouvertureCartographieProps> = ({
  communes,
  selectedCommuneCode,
  onSelectCommune,
  onOpenDrenEdit,
  onSwitchToBesoinsUrgents,
  userRole
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Modes & filtres
  const [analyticMode, setAnalyticMode] = useState<D3AnalyticMode>('ZONES_BLANCHES');
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [filterType, setFilterType] = useState<string>('TOUS');
  const [filterUrgenceSeulement, setFilterUrgenceSeulement] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCommuneState, setSelectedCommuneState] = useState<CommuneNiger | null>(null);
  const [hoveredCommune, setHoveredCommune] = useState<CommuneDiagnostic | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  // Zoom behavior ref
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Dimensions SVG
  const width = 920;
  const height = 560;

  // Calcul du diagnostic pour chaque commune
  const diagnostics = useMemo<Map<string, CommuneDiagnostic>>(() => {
    const map = new Map<string, CommuneDiagnostic>();

    communes.forEach((c) => {
      let totalSalles = 0;
      let totalPaillotes = 0;
      let sansEauCount = 0;
      let sansSolaireCount = 0;
      let hasCollegeOrLycee = false;

      c.villagesPrincipaux.forEach((v) => {
        const sDur = v.nombreSalles || 6;
        const sPail = v.nombreSallesPaillotes || 0;
        totalSalles += sDur + sPail;
        totalPaillotes += sPail;
        if (!v.statutPointEau) sansEauCount++;
        if (!v.statutSolaire) sansSolaireCount++;
        if (v.typesEcoles.some((t) => t === 'COLLEGE' || t === 'LYCEE')) {
          hasCollegeOrLycee = true;
        }
      });

      const totalVillages = Math.max(1, c.villagesPrincipaux.length);
      const tauxPaillotes = totalSalles > 0 ? Math.round((totalPaillotes / totalSalles) * 100) : 15;
      const tauxSansEau = Math.round((sansEauCount / totalVillages) * 100);
      const tauxSansSolaire = Math.round((sansSolaireCount / totalVillages) * 100);
      const ratioElevesEnseignant =
        c.effectifEnseignants > 0 ? Math.round(c.effectifElevesCommune / c.effectifEnseignants) : 45;

      // Détection Zone Blanche :
      // Commune rurale avec très faible taux de scolarisation (< 50%),
      // OU absence complète de cycle secondaire (aucun collège/lycée)
      // OU moins de 8 écoles pour toute la commune rurale
      const isZoneBlanche =
        c.type === 'RURALE' &&
        (!hasCollegeOrLycee || c.tauxScolarisation < 48 || c.nombreEtablissementsTotal < 6);

      // Indice de déficit global (0 à 100)
      let scoreUrgence = 0;
      if (isZoneBlanche) scoreUrgence += 35;
      if (tauxPaillotes >= 35) scoreUrgence += 25;
      else if (tauxPaillotes >= 20) scoreUrgence += 15;

      if (tauxSansEau >= 50) scoreUrgence += 15;
      if (tauxSansSolaire >= 60) scoreUrgence += 10;
      if (ratioElevesEnseignant >= 50) scoreUrgence += 15;

      scoreUrgence = Math.min(100, Math.max(5, scoreUrgence));

      // Recommandations prioritaires
      const actions: string[] = [];
      if (isZoneBlanche && !hasCollegeOrLycee) {
        actions.push('Construire 1 Collège Rural de Proximité (Désenclavement Secondaire)');
      }
      if (tauxPaillotes > 25) {
        actions.push(`Remplacement prioritaire de ${totalPaillotes} classes en paillote par des modules pérennes`);
      }
      if (tauxSansEau > 40) {
        actions.push(`Forage hydraulique solaire et points d'eau potable dans ${sansEauCount} village(s)`);
      }
      if (tauxSansSolaire > 50) {
        actions.push(`Dotation de kits solaires Kolibri pour électrification de ${sansSolaireCount} école(s)`);
      }
      if (ratioElevesEnseignant > 48) {
        actions.push(`Affectation d'urgence de 5 à 12 enseignants pour résorber le ratio (${ratioElevesEnseignant}:1)`);
      }
      if (actions.length === 0) {
        actions.push('Maintien de la dotation régulière et consolidation de la qualité des apprentissages');
      }

      map.set(c.codeCommune, {
        commune: c,
        scoreUrgenceGlobal: scoreUrgence,
        isZoneBlanche,
        tauxPaillotes,
        tauxSansEau,
        tauxSansSolaire,
        ratioElevesEnseignant,
        indiceDeficitScolaire: 100 - c.tauxScolarisation,
        actionsRecommandees: actions
      });
    });

    return map;
  }, [communes]);

  // Synchronisation sélection
  useEffect(() => {
    if (selectedCommuneCode) {
      const found = communes.find((c) => c.codeCommune === selectedCommuneCode);
      if (found) setSelectedCommuneState(found);
    } else if (communes.length > 0 && !selectedCommuneState) {
      setSelectedCommuneState(communes[0]);
    }
  }, [selectedCommuneCode, communes]);

  // Projection géographique WGS84 -> coordonnées SVG
  const projectCoords = (lat: number, lng: number) => {
    // Niger bounds: lat ~ 11.4 to 22.2, lng ~ 0.0 to 16.3
    const minLat = 11.4;
    const maxLat = 22.4;
    const minLng = 0.0;
    const maxLng = 16.3;

    const x = ((lng - minLng) / (maxLng - minLng)) * (width - 100) + 50;
    const y = height - (((lat - minLat) / (maxLat - minLat)) * (height - 90) + 45);

    return [x, y] as [number, number];
  };

  // Liste filtrée pour la cartographie et le tableau
  const filteredCommunes = useMemo(() => {
    return communes.filter((c) => {
      const diag = diagnostics.get(c.codeCommune);
      const matchesRegion = filterRegion === 'TOUTES' || c.region === filterRegion;
      const matchesType = filterType === 'TOUS' || c.type === filterType;
      const matchesUrgence = !filterUrgenceSeulement || (diag && (diag.isZoneBlanche || diag.scoreUrgenceGlobal >= 60));
      const matchesSearch =
        !searchQuery ||
        c.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.departement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.chefLieu.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.codeCommune.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesRegion && matchesType && matchesUrgence && matchesSearch;
    });
  }, [communes, filterRegion, filterType, filterUrgenceSeulement, searchQuery, diagnostics]);

  // Top 10 communes prioritaires nationales
  const top10Prioritaires = useMemo(() => {
    return Array.from(diagnostics.values())
      .sort((a, b) => b.scoreUrgenceGlobal - a.scoreUrgenceGlobal)
      .slice(0, 10);
  }, [diagnostics]);

  // Rendu D3 du canevas
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Définitions de filtres et gradients D3
    const defs = svg.append('defs');

    // Gradient pour zones blanches
    const gradDanger = defs.append('radialGradient').attr('id', 'gradDanger');
    gradDanger.append('stop').attr('offset', '0%').attr('stop-color', '#ef4444').attr('stop-opacity', 0.85);
    gradDanger.append('stop').attr('offset', '100%').attr('stop-color', '#991b1b').attr('stop-opacity', 0.35);

    // Gradient pour couverture optimale
    const gradSuccess = defs.append('radialGradient').attr('id', 'gradSuccess');
    gradSuccess.append('stop').attr('offset', '0%').attr('stop-color', '#10b981').attr('stop-opacity', 0.85);
    gradSuccess.append('stop').attr('offset', '100%').attr('stop-color', '#047857').attr('stop-opacity', 0.35);

    // Ombre portée
    const filter = defs.append('filter').attr('id', 'd3DropShadow').attr('height', '130%');
    filter.append('feDropShadow').attr('dx', '0').attr('dy', '2').attr('stdDeviation', '3').attr('flood-opacity', '0.25');

    // Groupe principal supportant le zoom et pan
    const g = svg.append('g').attr('class', 'main-zoom-group');

    // Configuration Zoom D3
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 8])
      .translateExtent([
        [-100, -100],
        [width + 100, height + 100]
      ])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // 1. Fond de carte stylisé / Silhouette du Niger (contour indicatif de souveraineté)
    const nigerPathData = `
      M 70 380
      L 110 320
      L 90 280
      L 150 240
      L 220 220
      L 350 140
      L 480 80
      L 620 60
      L 780 120
      L 860 220
      L 820 320
      L 760 380
      L 700 440
      L 580 430
      L 460 410
      L 340 430
      L 230 460
      L 140 450
      Z
    `;

    // Silhouette du Niger en arrière-plan
    g.append('path')
      .attr('d', nigerPathData)
      .attr('fill', '#f8fafc')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '6 3')
      .attr('opacity', 0.65);

    // Tracé indicatif du Fleuve Niger
    const fleuvePath = `
      M 60 290
      Q 90 350 125 390
      Q 155 425 210 470
    `;
    g.append('path')
      .attr('d', fleuvePath)
      .attr('fill', 'none')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 4.5)
      .attr('stroke-linecap', 'round')
      .attr('opacity', 0.7);

    // Label Fleuve Niger
    g.append('text')
      .attr('x', 145)
      .attr('y', 445)
      .attr('fill', '#0284c7')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('font-style', 'italic')
      .attr('transform', 'rotate(25, 145, 445)')
      .text('Fleuve Niger');

    // Label Lac Tchad (Est)
    g.append('ellipse')
      .attr('cx', 830)
      .attr('cy', 370)
      .attr('rx', 25)
      .attr('ry', 35)
      .attr('fill', '#bae6fd')
      .attr('opacity', 0.5)
      .attr('stroke', '#0284c7')
      .attr('stroke-width', 1.5);

    g.append('text')
      .attr('x', 805)
      .attr('y', 420)
      .attr('fill', '#0284c7')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .text('Bassin Lac Tchad');

    // 2. Lignes de triangulation / réseau intercommunal (Delaunay indicatif)
    const pointsData: Array<[number, number, CommuneNiger]> = filteredCommunes.map((c) => {
      const [x, y] = projectCoords(c.latitude, c.longitude);
      return [x, y, c];
    });

    if (pointsData.length > 3) {
      try {
        const delaunay = d3.Delaunay.from(pointsData.map((p) => [p[0], p[1]]));
        const voronoiMesh = delaunay.render();

        g.append('path')
          .attr('d', voronoiMesh)
          .attr('fill', 'none')
          .attr('stroke', '#e2e8f0')
          .attr('stroke-width', 0.7)
          .attr('stroke-opacity', 0.6);
      } catch (err) {
        // En cas de points superposés
      }
    }

    // 3. Dessin des Communes avec échelles de couleurs et dimensions selon le mode D3
    // Détermination de la couleur et du rayon pour chaque commune
    const getColor = (diag: CommuneDiagnostic): string => {
      switch (analyticMode) {
        case 'ZONES_BLANCHES':
          if (diag.isZoneBlanche) return '#dc2626'; // Rouge vif = zone blanche
          if (diag.scoreUrgenceGlobal >= 60) return '#ea580c'; // Orange soutenu = déficit sévère
          if (diag.scoreUrgenceGlobal >= 40) return '#eab308'; // Jaune = modéré
          return '#16a34a'; // Vert = couverture satisfaisante

        case 'COUVERTURE_GLOBALE':
          const t = diag.commune.tauxScolarisation;
          if (t < 50) return '#ef4444';
          if (t < 65) return '#f97316';
          if (t < 80) return '#3b82f6';
          return '#10b981';

        case 'URGENCE_PAILLOTES':
          if (diag.tauxPaillotes >= 35) return '#b91c1c';
          if (diag.tauxPaillotes >= 20) return '#f97316';
          if (diag.tauxPaillotes > 5) return '#facc15';
          return '#059669';

        case 'DEFICIT_EAU':
          if (diag.tauxSansEau >= 50) return '#0284c7';
          if (diag.tauxSansEau >= 25) return '#38bdf8';
          return '#94a3b8';

        case 'DEFICIT_SOLAIRE':
          if (diag.tauxSansSolaire >= 50) return '#7c3aed';
          if (diag.tauxSansSolaire >= 25) return '#a855f7';
          return '#94a3b8';

        case 'RATIO_ELEVES_MAITRE':
          if (diag.ratioElevesEnseignant >= 55) return '#e11d48';
          if (diag.ratioElevesEnseignant >= 42) return '#f59e0b';
          return '#10b981';

        default:
          return '#0d9488';
      }
    };

    const getRadius = (diag: CommuneDiagnostic): number => {
      const base = diag.commune.type === 'URBAINE' ? 7.5 : 5.5;
      if (analyticMode === 'ZONES_BLANCHES' && diag.isZoneBlanche) {
        return base + 3.5;
      }
      if (analyticMode === 'URGENCE_PAILLOTES' && diag.tauxPaillotes >= 30) {
        return base + 3;
      }
      if (diag.commune.codeCommune === selectedCommuneState?.codeCommune) {
        return base + 4;
      }
      return base;
    };

    // Cercles de rayonnement pour les zones blanches / alertes critiques
    const halosGroup = g.append('g').attr('class', 'halos');
    pointsData.forEach(([x, y, c]) => {
      const diag = diagnostics.get(c.codeCommune);
      if (!diag) return;

      const shouldPulse =
        (analyticMode === 'ZONES_BLANCHES' && diag.isZoneBlanche) ||
        (analyticMode === 'URGENCE_PAILLOTES' && diag.tauxPaillotes >= 35) ||
        c.codeCommune === selectedCommuneState?.codeCommune;

      if (shouldPulse) {
        halosGroup
          .append('circle')
          .attr('cx', x)
          .attr('cy', y)
          .attr('r', 16)
          .attr('fill', c.codeCommune === selectedCommuneState?.codeCommune ? '#3b82f6' : '#ef4444')
          .attr('opacity', 0.22)
          .attr('class', 'animate-pulse');
      }
    });

    // Dessin des nœuds de communes
    const nodesGroup = g.append('g').attr('class', 'nodes');

    pointsData.forEach(([x, y, c]) => {
      const diag = diagnostics.get(c.codeCommune);
      if (!diag) return;

      const isSelected = c.codeCommune === selectedCommuneState?.codeCommune;
      const color = getColor(diag);
      const radius = getRadius(diag);

      const node = nodesGroup
        .append('g')
        .attr('class', `commune-node cursor-pointer transition-transform duration-150`)
        .attr('transform', `translate(${x}, ${y})`)
        .on('click', () => {
          setSelectedCommuneState(c);
          onSelectCommune(c.codeCommune);
        })
        .on('mouseenter', (event) => {
          setHoveredCommune(diag);
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) {
            setTooltipPos({
              x: event.clientX - rect.left + 15,
              y: event.clientY - rect.top - 20
            });
          }
        })
        .on('mousemove', (event) => {
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) {
            setTooltipPos({
              x: event.clientX - rect.left + 15,
              y: event.clientY - rect.top - 20
            });
          }
        })
        .on('mouseleave', () => {
          setHoveredCommune(null);
          setTooltipPos(null);
        });

      // Cercle de bordure
      node
        .append('circle')
        .attr('r', radius)
        .attr('fill', color)
        .attr('stroke', isSelected ? '#ffffff' : '#ffffff')
        .attr('stroke-width', isSelected ? 2.5 : 1.2)
        .attr('filter', 'url(#d3DropShadow)');

      // Icône / Indicateur d'alerte sur les zones blanches
      if (diag.isZoneBlanche && analyticMode === 'ZONES_BLANCHES') {
        node
          .append('circle')
          .attr('r', 2.5)
          .attr('fill', '#ffffff');
      }

      // Si sélectionné, ajouter un anneau extérieur
      if (isSelected) {
        node
          .append('circle')
          .attr('r', radius + 5)
          .attr('fill', 'none')
          .attr('stroke', '#2563eb')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '3 2');
      }

      // Label texte pour les chefs-lieux et communes urbaines ou sélectionnées
      if (c.type === 'URBAINE' || isSelected || filteredCommunes.length <= 40) {
        node
          .append('text')
          .attr('x', 0)
          .attr('y', radius + 11)
          .attr('text-anchor', 'middle')
          .attr('font-size', isSelected ? '10px' : '8.5px')
          .attr('font-weight', isSelected ? 'bold' : '600')
          .attr('fill', isSelected ? '#1e3a8a' : '#334155')
          .attr('paint-order', 'stroke')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 2.5)
          .text(c.nom.replace(' (Commune Urbaine)', ''));
      }
    });

    // 4. Repères des 8 Chefs-lieux régionaux (Capitaux régionales)
    const regionalCapitals = [
      { name: 'Niamey', lat: 13.5116, lng: 2.1254 },
      { name: 'Tillabéri', lat: 14.2071, lng: 1.4542 },
      { name: 'Dosso', lat: 13.049, lng: 3.1937 },
      { name: 'Tahoua', lat: 14.8888, lng: 5.2692 },
      { name: 'Maradi', lat: 13.5, lng: 7.1017 },
      { name: 'Zinder', lat: 13.8072, lng: 8.9881 },
      { name: 'Diffa', lat: 13.3154, lng: 12.6113 },
      { name: 'Agadez', lat: 16.9706, lng: 7.9899 }
    ];

    const capsGroup = g.append('g').attr('class', 'capitals');
    regionalCapitals.forEach((cap) => {
      const [cx, cy] = projectCoords(cap.lat, cap.lng);
      capsGroup
        .append('rect')
        .attr('x', cx - 4)
        .attr('y', cy - 4)
        .attr('width', 8)
        .attr('height', 8)
        .attr('transform', `rotate(45, ${cx}, ${cy})`)
        .attr('fill', '#0f172a')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 1.5);

      capsGroup
        .append('text')
        .attr('x', cx + 7)
        .attr('y', cy - 6)
        .attr('font-size', '10px')
        .attr('font-weight', '900')
        .attr('fill', '#0f172a')
        .attr('paint-order', 'stroke')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 3)
        .text(`★ DREN ${cap.name}`);
    });
  }, [
    filteredCommunes,
    analyticMode,
    selectedCommuneState,
    diagnostics,
    width,
    height,
    onSelectCommune
  ]);

  // Actions de zoom D3
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 1.35);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 0.75);
    }
  };

  const handleZoomReset = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(400)
        .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    }
  };

  // Zoomer spécifiquement sur la commune sélectionnée
  const handleFocusSelected = () => {
    if (selectedCommuneState && svgRef.current && zoomBehaviorRef.current) {
      const [x, y] = projectCoords(selectedCommuneState.latitude, selectedCommuneState.longitude);
      const scale = 2.8;
      const transform = d3.zoomIdentity
        .translate(width / 2 - scale * x, height / 2 - scale * y)
        .scale(scale);

      d3.select(svgRef.current).transition().duration(500).call(zoomBehaviorRef.current.transform, transform);
    }
  };

  // Diagnostic actif pour le volet latéral
  const activeDiag = selectedCommuneState ? diagnostics.get(selectedCommuneState.codeCommune) : null;

  // Export PDF Officiel du Diagnostic de Couverture
  const handleExportDiagnosticPdf = () => {
    if (!selectedCommuneState || !activeDiag) return;

    const c = selectedCommuneState;
    const columns = [
      { header: 'VILLAGE / LOCALITÉ', key: 'nom' },
      { header: 'ÉCOLES', key: 'ecoles' },
      { header: 'CYCLES DISPONIBLES', key: 'cycles' },
      { header: 'EFFECTIF', key: 'effectif' },
      { header: 'PAILLOTES', key: 'paillotes' },
      { header: 'EAU POTABLE', key: 'eau' },
      { header: 'SOLAIRE', key: 'solaire' }
    ];

    const data = c.villagesPrincipaux.map((v) => ({
      nom: v.nom,
      ecoles: `${v.nombreEcoles} école(s)`,
      cycles: v.typesEcoles.join(', '),
      effectif: v.effectifTotalEleves.toLocaleString('fr-FR'),
      paillotes: `${v.nombreSallesPaillotes || 0} salle(s)`,
      eau: v.statutPointEau ? '✓ Conforme (Borne)' : '✗ NON (Sans eau)',
      solaire: v.statutSolaire ? '✓ Électrifié' : '✗ Aucun kit'
    }));

    const metrics = [
      {
        label: "Score d'Urgence Infrastructures",
        value: `${activeDiag.scoreUrgenceGlobal} / 100`,
        sublabel: activeDiag.isZoneBlanche ? 'ZONE BLANCHE IDENTIFIÉE' : 'Priorité Territoriale'
      },
      {
        label: 'Taux de Couverture Primaire',
        value: `${c.tauxScolarisation}%`,
        sublabel: `Maintien Filles: ${c.tauxMaintienFilles}%`
      },
      {
        label: 'Classes en Paillote',
        value: `${activeDiag.tauxPaillotes}%`,
        sublabel: `${c.villagesPrincipaux.reduce((acc, v) => acc + (v.nombreSallesPaillotes || 0), 0)} salles recensées`
      },
      {
        label: 'Ratio Élèves / Maître',
        value: `${activeDiag.ratioElevesEnseignant}:1`,
        sublabel: `${c.effectifEnseignants} enseignants en poste`
      }
    ];

    MinisterialPdfExportService.exportTableToPdf({
      title: `FICHE DE DIAGNOSTIC SIG ET COUVERTURE SCOLAIRE D3.JS`,
      subtitle: `Commune de ${c.nom} • Région de ${c.region} (DREN ${c.drenRattachement}) • Code : ${c.codeCommune}`,
      category: 'DIRECTION DES ÉTUDES ET DE LA PROGRAMMATION (DEP / SIGEA)',
      referenceCode: `SIG-DIAG-${c.codeCommune}-${Date.now().toString().slice(-4)}`,
      columns,
      data,
      metrics,
      filename: `Diagnostic_Couverture_SIG_${c.nom.replace(/\s+/g, '_')}.pdf`
    });
  };

  return (
    <div className="space-y-4">
      {/* Barre de Commandes D3 et Modes Analytiques */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                <Compass className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Cartographie Interactive D3.js : Couverture & Zones Blanches du Niger
                </h3>
                <p className="text-xs text-slate-500">
                  Visualisation vectorielle dynamique des 256 communes, calcul des indices de vulnérabilité et ciblage des investissements prioritaires
                </p>
              </div>
            </div>
          </div>

          {/* Badges de comptage et bouton vers le Tableau des Besoins Urgents */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full font-bold flex items-center gap-1.5 border border-red-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {Array.from(diagnostics.values()).filter((d) => d.isZoneBlanche).length} Zones Blanches Détectées
              </span>
            </span>
            <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full font-bold flex items-center gap-1.5 border border-amber-200">
              <Flame className="w-3.5 h-3.5" />
              <span>
                {Array.from(diagnostics.values()).filter((d) => d.tauxPaillotes >= 30).length} Communes à Fort Taux Paillotes
              </span>
            </span>

            {onSwitchToBesoinsUrgents && (
              <button
                type="button"
                onClick={onSwitchToBesoinsUrgents}
                className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded-full font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <span>Tableau des Besoins Urgents & Alertes DREN</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}

            <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full font-bold">
              {filteredCommunes.length} / {communes.length} Communes affichées
            </span>
          </div>
        </div>

        {/* Sélecteur de Modes Analytiques D3 */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Couche D3 :
          </span>

          <button
            onClick={() => setAnalyticMode('ZONES_BLANCHES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              analyticMode === 'ZONES_BLANCHES'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>1. Zones Blanches & Déserts Scolaires</span>
          </button>

          <button
            onClick={() => setAnalyticMode('COUVERTURE_GLOBALE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              analyticMode === 'COUVERTURE_GLOBALE'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>2. Taux de Couverture Scolaire</span>
          </button>

          <button
            onClick={() => setAnalyticMode('URGENCE_PAILLOTES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              analyticMode === 'URGENCE_PAILLOTES'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>3. Remplacement Paillotes & Sécurité</span>
          </button>

          <button
            onClick={() => setAnalyticMode('DEFICIT_EAU')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              analyticMode === 'DEFICIT_EAU'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>4. Points d'Eau & Forages</span>
          </button>

          <button
            onClick={() => setAnalyticMode('DEFICIT_SOLAIRE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              analyticMode === 'DEFICIT_SOLAIRE'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>5. Électrification Solaire</span>
          </button>

          <button
            onClick={() => setAnalyticMode('RATIO_ELEVES_MAITRE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              analyticMode === 'RATIO_ELEVES_MAITRE'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>6. Ratio Élèves / Maître (STR)</span>
          </button>
        </div>

        {/* Barre de Filtres Rapides */}
        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100 text-xs">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Région (DREN) :</label>
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="TOUTES">Toutes les 8 Régions</option>
              <option value="Agadez">Agadez (15 communes)</option>
              <option value="Diffa">Diffa (12 communes)</option>
              <option value="Dosso">Dosso (43 communes)</option>
              <option value="Maradi">Maradi (47 communes)</option>
              <option value="Niamey">Niamey (5 communes)</option>
              <option value="Tahoua">Tahoua (44 communes)</option>
              <option value="Tillabéri">Tillabéri (45 communes)</option>
              <option value="Zinder">Zinder (55 communes)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Statut Territorial :</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="TOUS">Toutes (Urbaines & Rurales)</option>
              <option value="RURALE">Communes Rurales Uniquement</option>
              <option value="URBAINE">Communes Urbaines</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Recherche Commune :</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Ex: Téra, Dogondoutchi, Guidan Roumdji..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setFilterUrgenceSeulement(!filterUrgenceSeulement)}
              className={`w-full py-1.5 px-3 rounded-lg font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                filterUrgenceSeulement
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${filterUrgenceSeulement ? 'text-red-600' : 'text-slate-400'}`} />
              <span>{filterUrgenceSeulement ? 'Filtre Urgence Activé' : 'Isoler les Cas Critiques'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Zone Cartographique D3 + Volet Latéral d'Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Conteneur SVG Cartographique D3 */}
        <div
          ref={containerRef}
          className="lg:col-span-8 bg-slate-900 rounded-xl p-3 border border-slate-800 shadow-md relative overflow-hidden flex flex-col justify-between"
          style={{ minHeight: '580px' }}
        >
          {/* Outils Flottants D3 Zoom & Position */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 bg-slate-800/90 backdrop-blur-md p-1.5 rounded-lg border border-slate-700 shadow-lg">
            <button
              onClick={handleZoomIn}
              title="Zoomer (+)"
              className="p-2 text-slate-200 hover:text-white hover:bg-slate-700 rounded transition cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              title="Dézoomer (-)"
              className="p-2 text-slate-200 hover:text-white hover:bg-slate-700 rounded transition cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomReset}
              title="Réinitialiser l'emprise du Niger"
              className="p-2 text-slate-200 hover:text-white hover:bg-slate-700 rounded transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {selectedCommuneState && (
              <button
                onClick={handleFocusSelected}
                title="Centrer sur la commune sélectionnée"
                className="p-2 text-emerald-400 hover:text-emerald-300 hover:bg-slate-700 rounded transition cursor-pointer border-t border-slate-700"
              >
                <MapPin className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Légende Interactive Flottante D3 */}
          <div className="absolute bottom-4 left-4 z-20 bg-slate-800/90 backdrop-blur-md p-3 rounded-lg border border-slate-700 text-xs text-slate-300 shadow-lg max-w-xs pointer-events-auto">
            <div className="font-bold text-white mb-1.5 flex items-center justify-between">
              <span>Légende Analytique</span>
              <span className="text-[10px] text-emerald-400 font-mono">D3.js ENGINE</span>
            </div>

            {analyticMode === 'ZONES_BLANCHES' && (
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-white shrink-0 animate-pulse"></span>
                  <span>Zone Blanche Scolaire (Sans collège / ratio critique)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span>Déficit Élevé (Score Urgence &gt; 60)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-yellow-400 shrink-0"></span>
                  <span>Vulnérabilité Modérée (Score 40-59)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 shrink-0"></span>
                  <span>Couverture Satisfaisante</span>
                </div>
              </div>
            )}

            {analyticMode === 'URGENCE_PAILLOTES' && (
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-700 shrink-0"></span>
                  <span>&gt; 35% de Salles en Paillote (Urgence Incendie)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-orange-500 shrink-0"></span>
                  <span>20% à 34% de Paillotes</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 shrink-0"></span>
                  <span>Moins de 5% / 100% Salles en Dur</span>
                </div>
              </div>
            )}

            {analyticMode === 'COUVERTURE_GLOBALE' && (
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-500 shrink-0"></span>
                  <span>Taux de Scolarisation &lt; 50%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-orange-500 shrink-0"></span>
                  <span>Taux de Scolarisation 50% - 64%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-blue-500 shrink-0"></span>
                  <span>Taux de Scolarisation 65% - 79%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <span>Taux de Scolarisation &ge; 80%</span>
                </div>
              </div>
            )}

            {analyticMode === 'DEFICIT_EAU' && (
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-sky-600 shrink-0"></span>
                  <span>&gt; 50% Écoles Sans Borne Fontaine / Forage</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-400 shrink-0"></span>
                  <span>Réseau d'Eau Conforme</span>
                </div>
              </div>
            )}

            {analyticMode === 'DEFICIT_SOLAIRE' && (
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span>&gt; 50% Écoles Sans Électrification Solaire</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-400 shrink-0"></span>
                  <span>Kits Kolibri / Réseau Solaire Installé</span>
                </div>
              </div>
            )}

            {analyticMode === 'RATIO_ELEVES_MAITRE' && (
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-rose-600 shrink-0"></span>
                  <span>Ratio &gt; 55 Élèves par Enseignant</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span>Ratio 42 - 54 Élèves par Enseignant</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <span>Ratio Conforme (&le; 40:1)</span>
                </div>
              </div>
            )}

            <div className="mt-2 pt-2 border-t border-slate-700 flex items-center justify-between text-[10px] text-slate-400">
              <span>★ Chef-Lieu DREN</span>
              <span>Molette : Zoom/Pan</span>
            </div>
          </div>

          {/* SVG D3 Principal */}
          <div className="w-full flex items-center justify-center">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto max-h-[580px] select-none"
              style={{ cursor: 'grab' }}
            />
          </div>

          {/* Tooltip interactif D3 au survol */}
          {hoveredCommune && tooltipPos && (
            <div
              className="absolute z-50 bg-slate-900/95 text-white p-3 rounded-xl border border-slate-700 shadow-2xl pointer-events-none text-xs max-w-xs backdrop-blur-md"
              style={{
                left: `${tooltipPos.x}px`,
                top: `${tooltipPos.y}px`
              }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5 mb-1.5">
                <div>
                  <h4 className="font-bold text-white text-sm">{hoveredCommune.commune.nom}</h4>
                  <span className="text-[10px] text-slate-400">
                    {hoveredCommune.commune.region} • Dép. {hoveredCommune.commune.departement}
                  </span>
                </div>
                {hoveredCommune.isZoneBlanche ? (
                  <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-black rounded">
                    ZONE BLANCHE
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded">
                    Score: {hoveredCommune.scoreUrgenceGlobal}/100
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] mb-2">
                <div>
                  <span className="text-slate-400 block">Établissements :</span>
                  <span className="font-bold text-white">
                    {hoveredCommune.commune.nombreEtablissementsTotal} sites
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Élèves :</span>
                  <span className="font-bold text-white">
                    {hoveredCommune.commune.effectifElevesCommune.toLocaleString('fr-FR')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Taux Paillotes :</span>
                  <span className={`font-bold ${hoveredCommune.tauxPaillotes > 25 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {hoveredCommune.tauxPaillotes}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Ratio Élèves/M :</span>
                  <span className="font-bold text-white">{hoveredCommune.ratioElevesEnseignant}:1</span>
                </div>
              </div>

              <div className="text-[10px] text-amber-300 font-medium bg-slate-800 p-1.5 rounded border border-slate-700">
                Action : {hoveredCommune.actionsRecommandees[0]}
              </div>
            </div>
          )}
        </div>

        {/* Volet Latéral D'Inspection de la Commune Sélectionnée */}
        <div className="lg:col-span-4 space-y-4">
          {selectedCommuneState && activeDiag ? (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-4">
              {/* En-tête de la Commune */}
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-mono rounded font-bold">
                      {selectedCommuneState.codeCommune}
                    </span>
                    <h3 className="text-lg font-black text-slate-900 mt-1">{selectedCommuneState.nom}</h3>
                    <p className="text-xs text-slate-500">
                      Région {selectedCommuneState.region} • Chef-lieu : {selectedCommuneState.chefLieu}
                    </p>
                  </div>
                  {activeDiag.isZoneBlanche ? (
                    <span className="px-2.5 py-1 bg-red-100 text-red-800 text-xs font-black rounded-lg border border-red-200 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                      ZONE BLANCHE
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-200">
                      Score : {activeDiag.scoreUrgenceGlobal}/100
                    </span>
                  )}
                </div>
              </div>

              {/* Jauge d'Urgence Globale */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-700">Indice d'Urgence Infrastructures MEN</span>
                  <span
                    className={`font-black ${
                      activeDiag.scoreUrgenceGlobal >= 60 ? 'text-red-600' : 'text-slate-800'
                    }`}
                  >
                    {activeDiag.scoreUrgenceGlobal} / 100
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      activeDiag.scoreUrgenceGlobal >= 70
                        ? 'bg-red-600'
                        : activeDiag.scoreUrgenceGlobal >= 45
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${activeDiag.scoreUrgenceGlobal}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>Modéré (0-44)</span>
                  <span>Priorité 2 (45-69)</span>
                  <span>Urgence Absolue (&ge;70)</span>
                </div>
              </div>

              {/* Métriques Clés d'Infrastructure */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Couverture Scolaire</span>
                  <span className="text-base font-black text-slate-900">
                    {selectedCommuneState.tauxScolarisation}%
                  </span>
                  <span className="text-[10px] text-slate-500 block">Filles : {selectedCommuneState.tauxMaintienFilles}%</span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Classes en Paillote</span>
                  <span
                    className={`text-base font-black ${
                      activeDiag.tauxPaillotes >= 30 ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {activeDiag.tauxPaillotes}%
                  </span>
                  <span className="text-[10px] text-slate-500 block">Vulnérabilité incendie</span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Accès Eau Potable</span>
                  <span
                    className={`text-base font-black ${
                      activeDiag.tauxSansEau >= 50 ? 'text-sky-600' : 'text-slate-900'
                    }`}
                  >
                    {100 - activeDiag.tauxSansEau}%
                  </span>
                  <span className="text-[10px] text-slate-500 block">Écoles avec forage</span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Ratio Élèves / Maître</span>
                  <span
                    className={`text-base font-black ${
                      activeDiag.ratioElevesEnseignant >= 50 ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {activeDiag.ratioElevesEnseignant} : 1
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {selectedCommuneState.effectifEnseignants} enseignants
                  </span>
                </div>
              </div>

              {/* Plan d'Action Recommandé DREN / PTF */}
              <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200 text-xs">
                <h4 className="font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  <span>Recommandations d'Investissement Prioritaire :</span>
                </h4>
                <ul className="space-y-1.5">
                  {activeDiag.actionsRecommandees.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-amber-950 text-[11px]">
                      <span className="text-amber-600 font-bold shrink-0">•</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Liste des Villages Scolaires Rattachés */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Villages & Établissements ({selectedCommuneState.villagesPrincipaux.length})</span>
                  <span className="text-[10px] text-slate-400 font-normal">Données DREN certifiées</span>
                </h4>

                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                  {selectedCommuneState.villagesPrincipaux.map((v, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-800">{v.nom}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-2">
                          <span>{v.nombreEcoles} école(s)</span>
                          <span>•</span>
                          <span>{v.effectifTotalEleves} élèves</span>
                          {v.nombreSallesPaillotes && v.nombreSallesPaillotes > 0 && (
                            <span className="text-red-600 font-bold">
                              • {v.nombreSallesPaillotes} paillote(s)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <span
                          title={v.statutPointEau ? "Point d'eau conforme" : 'Pas de point eau'}
                          className={`p-1 rounded ${v.statutPointEau ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-400'}`}
                        >
                          <Droplets className="w-3 h-3" />
                        </span>
                        <span
                          title={v.statutSolaire ? 'Énergie solaire disponible' : 'Pas de solaire'}
                          className={`p-1 rounded ${v.statutSolaire ? 'bg-purple-100 text-purple-700' : 'bg-slate-200 text-slate-400'}`}
                        >
                          <Sun className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Boutons d'Action */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                {onOpenDrenEdit && (
                  <button
                    onClick={() => onOpenDrenEdit(selectedCommuneState)}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Building className="w-3.5 h-3.5" />
                    <span>Mettre à Jour (Saisie DREN)</span>
                  </button>
                )}

                <button
                  onClick={handleExportDiagnosticPdf}
                  className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  title="Exporter la Fiche de Priorité d'Investissement"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Fiche PDF</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
              <Compass className="w-8 h-8 mx-auto text-slate-400 mb-2" />
              <p className="font-bold text-slate-700">Sélectionnez une commune sur la carte D3</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Cliquez sur n'importe quel nœud pour charger son diagnostic complet d'infrastructure.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tableau Synthétique : Top 10 des Communes en Urgence Prioritaire Nationale */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-red-100 text-red-800 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-sm font-black text-slate-900">
                Top 10 National des Communes en Urgence d'Infrastructures Prioritaires
              </h4>
              <p className="text-xs text-slate-500">
                Classement automatisé selon l'algorithme D3 de calcul du déficit d'infrastructures pour allocation des fonds d'urgence
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400">Algorithme DEP / MEN 2026</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-bold uppercase text-[10px]">
                <th className="py-2.5 px-3">Rang</th>
                <th className="py-2.5 px-3">Commune & Code</th>
                <th className="py-2.5 px-3">Région / DREN</th>
                <th className="py-2.5 px-3">Score Urgence</th>
                <th className="py-2.5 px-3">Statut Zone Blanche</th>
                <th className="py-2.5 px-3">Taux Paillotes</th>
                <th className="py-2.5 px-3">Sans Eau</th>
                <th className="py-2.5 px-3">Action Prioritaire Immédiate</th>
                <th className="py-2.5 px-3 text-right">Sélection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {top10Prioritaires.map((item, index) => {
                const c = item.commune;
                const isSelected = c.codeCommune === selectedCommuneState?.codeCommune;

                return (
                  <tr
                    key={c.codeCommune}
                    onClick={() => {
                      setSelectedCommuneState(c);
                      onSelectCommune(c.codeCommune);
                    }}
                    className={`hover:bg-slate-50 cursor-pointer transition ${
                      isSelected ? 'bg-blue-50/60 font-semibold' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-400">#{index + 1}</td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">{c.nom}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{c.codeCommune}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="text-slate-800 font-medium">{c.region}</div>
                      <div className="text-[10px] text-slate-400">{c.drenRattachement}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full font-black text-xs bg-red-100 text-red-800">
                        {item.scoreUrgenceGlobal} / 100
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {item.isZoneBlanche ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-600 text-white">
                          ZONE BLANCHE
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Déficit Élevé</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-red-600">{item.tauxPaillotes}%</td>
                    <td className="py-2.5 px-3 text-sky-700 font-medium">{item.tauxSansEau}%</td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-700 max-w-xs truncate">
                      {item.actionsRecommandees[0]}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold inline-flex items-center gap-1">
                        <span>Voir</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
