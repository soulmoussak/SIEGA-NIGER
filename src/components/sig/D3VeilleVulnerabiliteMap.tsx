import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MapPin,
  ShieldAlert,
  AlertTriangle,
  Users,
  School
} from 'lucide-react';
import {
  ConflictZoneAlert,
  PdiTerritorialSite,
  SchoolSecurityIncidentReport,
  VulnerableSchoolGeoNode
} from '../../data/resilienceIntelligenceData';

export interface VeilleMapLayersState {
  showSchools: boolean;
  showConflictAlerts: boolean;
  showPdiSites: boolean;
  showIncidents: boolean;
}

interface D3VeilleVulnerabiliteMapProps {
  schools: VulnerableSchoolGeoNode[];
  conflictAlerts: ConflictZoneAlert[];
  pdiSites: PdiTerritorialSite[];
  incidents: SchoolSecurityIncidentReport[];
  selectedSchoolId: string | null;
  onSelectSchool: (school: VulnerableSchoolGeoNode) => void;
  layers: VeilleMapLayersState;
  isDarkMode?: boolean;
}

interface TooltipState {
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  metrics: Array<{ label: string; value: string }>;
  x: number;
  y: number;
}

export const D3VeilleVulnerabiliteMap: React.FC<D3VeilleVulnerabiliteMapProps> = ({
  schools,
  conflictAlerts,
  pdiSites,
  incidents,
  selectedSchoolId,
  onSelectSchool,
  layers,
  isDarkMode = false
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const width = 920;
  const height = 520;

  const projectCoords = (lat: number, lng: number): [number, number] => {
    const minLat = 11.4;
    const maxLat = 22.4;
    const minLng = 0.0;
    const maxLng = 16.3;
    const x = ((lng - minLng) / (maxLng - minLng)) * (width - 100) + 50;
    const y = height - (((lat - minLat) / (maxLat - minLat)) * (height - 90) + 45);
    return [x, y];
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'veilleDropShadow').attr('height', '130%');
    filter
      .append('feDropShadow')
      .attr('dx', '0')
      .attr('dy', '2')
      .attr('stdDeviation', '2.5')
      .attr('flood-opacity', '0.3');

    const g = svg.append('g').attr('class', 'veille-zoom-layer');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.85, 8])
      .translateExtent([
        [-100, -100],
        [width + 100, height + 100]
      ])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // 1. Silhouette du Niger
    const nigerPathData = `
      M 70 355
      L 110 298
      L 90 260
      L 150 222
      L 220 204
      L 350 130
      L 480 74
      L 620 55
      L 780 112
      L 860 205
      L 820 298
      L 760 355
      L 700 410
      L 580 400
      L 460 382
      L 340 400
      L 230 428
      L 140 418
      Z
    `;

    g.append('path')
      .attr('d', nigerPathData)
      .attr('fill', isDarkMode ? '#1e293b' : '#f8fafc')
      .attr('stroke', isDarkMode ? '#475569' : '#94a3b8')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '6 3')
      .attr('opacity', 0.85);

    // Bandes indicatives des zones frontalières à haute vigilance (Liptako-Gourma & Lac Tchad)
    const liptakoZone = g
      .append('ellipse')
      .attr('cx', 155)
      .attr('cy', 355)
      .attr('rx', 75)
      .attr('ry', 55)
      .attr('fill', '#ef4444')
      .attr('opacity', 0.08)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4 3');

    liptakoZone.attr('pointer-events', 'none');

    g.append('ellipse')
      .attr('cx', 775)
      .attr('cy', 360)
      .attr('rx', 65)
      .attr('ry', 46)
      .attr('fill', '#ef4444')
      .attr('opacity', 0.08)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4 3')
      .attr('pointer-events', 'none');

    // Fleuve Niger & Bassin Lac Tchad
    g.append('path')
      .attr('d', 'M 60 270 Q 90 326 125 362 Q 155 395 210 436')
      .attr('fill', 'none')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 3.5)
      .attr('stroke-linecap', 'round')
      .attr('opacity', 0.55);

    g.append('ellipse')
      .attr('cx', 830)
      .attr('cy', 344)
      .attr('rx', 22)
      .attr('ry', 30)
      .attr('fill', '#38bdf8')
      .attr('opacity', 0.28)
      .attr('stroke', '#0284c7')
      .attr('stroke-width', 1.2);

    // 2. Chefs-lieux des 8 DREN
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
        .attr('x', cx - 3.5)
        .attr('y', cy - 3.5)
        .attr('width', 7)
        .attr('height', 7)
        .attr('transform', `rotate(45, ${cx}, ${cy})`)
        .attr('fill', isDarkMode ? '#e2e8f0' : '#0f172a')
        .attr('stroke', isDarkMode ? '#0f172a' : '#ffffff')
        .attr('stroke-width', 1.2);

      capsGroup
        .append('text')
        .attr('x', cx + 7)
        .attr('y', cy - 4)
        .attr('font-size', '9.5px')
        .attr('font-weight', '800')
        .attr('fill', isDarkMode ? '#cbd5e1' : '#334155')
        .attr('paint-order', 'stroke')
        .attr('stroke', isDarkMode ? '#0f172a' : '#ffffff')
        .attr('stroke-width', 2.5)
        .text(cap.name);
    });

    const showTooltipAt = (
      event: MouseEvent,
      payload: Omit<TooltipState, 'x' | 'y'>
    ) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const rawX = event.clientX - rect.left + 14;
      const rawY = event.clientY - rect.top - 16;
      setTooltip({
        ...payload,
        x: Math.min(Math.max(12, rawX), Math.max(12, rect.width - 260)),
        y: Math.min(Math.max(12, rawY), Math.max(12, rect.height - 150))
      });
    };

    // 3. Couche Sites PDI (cercles proportionnels violets)
    if (layers.showPdiSites) {
      const pdiGroup = g.append('g').attr('class', 'pdi-sites-layer');
      pdiSites.forEach((site) => {
        const [x, y] = projectCoords(site.latitude, site.longitude);
        const radius = Math.max(9, Math.min(20, Math.sqrt(site.elevesPdiTotal) * 0.25));

        const node = pdiGroup
          .append('g')
          .attr('class', 'cursor-pointer')
          .attr('transform', `translate(${x}, ${y})`)
          .on('mouseenter', (event: MouseEvent) => {
            showTooltipAt(event, {
              title: site.nomSite,
              subtitle: `${site.region} · Commune de ${site.commune}`,
              badge: 'SITE PDI',
              badgeColor: 'bg-indigo-600 text-white',
              metrics: [
                { label: 'Élèves PDI', value: site.elevesPdiTotal.toLocaleString('fr-FR') },
                { label: 'Continuité', value: `${site.tauxContinuitePct}%` },
                { label: 'Classes ETA', value: String(site.classesEtaInstallees) },
                { label: 'Kits Urgence', value: `${site.tauxCouvertureKitsPct}%` }
              ]
            });
          })
          .on('mouseleave', () => setTooltip(null));

        node
          .append('circle')
          .attr('r', radius)
          .attr('fill', '#6366f1')
          .attr('fill-opacity', 0.24)
          .attr('stroke', '#4f46e5')
          .attr('stroke-width', 1.6)
          .attr('stroke-dasharray', '3 2');
      });
    }

    // 4. Couche Alertes Zones de Conflit (losanges ambre/rouge)
    if (layers.showConflictAlerts) {
      const alertsGroup = g.append('g').attr('class', 'conflict-alerts-layer');
      conflictAlerts.forEach((alert) => {
        const [x, y] = projectCoords(alert.latitude, alert.longitude);
        const isCritical = alert.severite === 'CRITIQUE';
        const color = isCritical ? '#dc2626' : alert.severite === 'ELEVEE' ? '#ea580c' : '#d97706';

        const node = alertsGroup
          .append('g')
          .attr('class', 'cursor-pointer')
          .attr('transform', `translate(${x + 8}, ${y - 8})`)
          .on('mouseenter', (event: MouseEvent) => {
            showTooltipAt(event, {
              title: `${alert.codeAlerte} · ${alert.localite}`,
              subtitle: `${alert.region} · ${alert.commune}`,
              badge: alert.severite,
              badgeColor: isCritical ? 'bg-red-600 text-white' : 'bg-amber-600 text-white',
              metrics: [
                { label: 'Écoles affectées', value: String(alert.ecolesAffectees) },
                { label: 'Élèves exposés', value: alert.elevesExposes.toLocaleString('fr-FR') },
                { label: 'Statut', value: alert.statut.replace(/_/g, ' ') },
                { label: 'ETA activée', value: alert.etaActivee ? 'Oui' : 'Non' }
              ]
            });
          })
          .on('mouseleave', () => setTooltip(null));

        node
          .append('polygon')
          .attr('points', '0,-7 6.5,5 -6.5,5')
          .attr('fill', color)
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.4)
          .attr('filter', 'url(#veilleDropShadow)');
      });
    }

    // 5. Couche Établissements Vulnérables (nœuds principaux cliquables)
    if (layers.showSchools) {
      const schoolsGroup = g.append('g').attr('class', 'vulnerable-schools-layer');

      const getSchoolColor = (level: VulnerableSchoolGeoNode['niveauVulnerabilite']) => {
        switch (level) {
          case 'CRITIQUE':
            return '#dc2626';
          case 'ELEVE':
            return '#ea580c';
          case 'MODERE':
            return '#d97706';
          default:
            return '#0d9488';
        }
      };

      schools.forEach((school) => {
        const [x, y] = projectCoords(school.latitude, school.longitude);
        const isSelected = school.id === selectedSchoolId;
        const color = getSchoolColor(school.niveauVulnerabilite);
        const radius = isSelected ? 10 : school.niveauVulnerabilite === 'CRITIQUE' ? 8 : 6.5;

        if (school.niveauVulnerabilite === 'CRITIQUE' || isSelected) {
          schoolsGroup
            .append('circle')
            .attr('cx', x)
            .attr('cy', y)
            .attr('r', isSelected ? 18 : 14)
            .attr('fill', isSelected ? '#2563eb' : color)
            .attr('opacity', 0.22)
            .attr('class', 'animate-pulse')
            .attr('pointer-events', 'none');
        }

        const node = schoolsGroup
          .append('g')
          .attr('class', 'cursor-pointer')
          .attr('transform', `translate(${x}, ${y})`)
          .on('click', () => onSelectSchool(school))
          .on('mouseenter', (event: MouseEvent) => {
            showTooltipAt(event, {
              title: school.nomEtablissement,
              subtitle: `${school.codeUEI} · ${school.commune} (${school.region})`,
              badge: school.niveauVulnerabilite,
              badgeColor:
                school.niveauVulnerabilite === 'CRITIQUE'
                  ? 'bg-red-600 text-white'
                  : school.niveauVulnerabilite === 'ELEVE'
                  ? 'bg-orange-600 text-white'
                  : 'bg-emerald-600 text-white',
              metrics: [
                { label: 'Élèves total', value: school.elevesTotal.toLocaleString('fr-FR') },
                { label: 'PDI + Réfugiés', value: `${school.elevesPdi + school.elevesRefugies}` },
                { label: 'Ratio É/P', value: `${school.ratioPersonnelEleves}:1` },
                { label: 'Continuité', value: `${school.tauxContinuitePct}%` }
              ]
            });
          })
          .on('mouseleave', () => setTooltip(null));

        node
          .append('circle')
          .attr('r', radius)
          .attr('fill', color)
          .attr('stroke', '#ffffff')
          .attr('stroke-width', isSelected ? 2.5 : 1.5)
          .attr('filter', 'url(#veilleDropShadow)');

        if (isSelected) {
          node
            .append('circle')
            .attr('r', radius + 4.5)
            .attr('fill', 'none')
            .attr('stroke', '#3b82f6')
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', '3 2');
        }

        if (isSelected || schools.length <= 16) {
          node
            .append('text')
            .attr('x', 0)
            .attr('y', radius + 12)
            .attr('text-anchor', 'middle')
            .attr('font-size', isSelected ? '10px' : '8.5px')
            .attr('font-weight', isSelected ? '800' : '600')
            .attr('fill', isDarkMode ? '#f1f5f9' : '#1e293b')
            .attr('paint-order', 'stroke')
            .attr('stroke', isDarkMode ? '#0f172a' : '#ffffff')
            .attr('stroke-width', 2.6)
            .text(school.commune);
        }
      });
    }

    // 6. Couche Incidents Sécuritaires Récents (cercles rouges bordés noir/blanc)
    if (layers.showIncidents) {
      const incGroup = g.append('g').attr('class', 'security-incidents-layer');
      incidents.forEach((inc) => {
        const [x, y] = projectCoords(inc.latitude, inc.longitude);
        const node = incGroup
          .append('g')
          .attr('class', 'cursor-pointer')
          .attr('transform', `translate(${x - 8}, ${y - 6})`)
          .on('mouseenter', (event: MouseEvent) => {
            showTooltipAt(event, {
              title: `${inc.numeroRapport} · ${inc.etablissementNom}`,
              subtitle: `${inc.dateIncident} · ${inc.commune} (${inc.region})`,
              badge: inc.gravite.replace(/_/g, ' '),
              badgeColor: 'bg-rose-700 text-white',
              metrics: [
                { label: 'Catégorie', value: inc.categorie.replace(/_/g, ' ') },
                { label: 'Élèves impactés', value: String(inc.elevesImpactes) },
                { label: 'Personnel', value: String(inc.personnelImpacte) },
                { label: 'Traitement', value: inc.statutTraitement.replace(/_/g, ' ') }
              ]
            });
          })
          .on('mouseleave', () => setTooltip(null));

        node
          .append('rect')
          .attr('x', -4.5)
          .attr('y', -4.5)
          .attr('width', 9)
          .attr('height', 9)
          .attr('rx', 2)
          .attr('fill', '#be123c')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.3);
      });
    }
  }, [schools, conflictAlerts, pdiSites, incidents, selectedSchoolId, layers, isDarkMode]);

  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 1.35);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 0.75);
    }
  };

  const handleZoomReset = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    }
  };

  const handleFocusSelected = () => {
    const selected = schools.find((s) => s.id === selectedSchoolId);
    if (!selected || !svgRef.current || !zoomBehaviorRef.current) return;
    const [x, y] = projectCoords(selected.latitude, selected.longitude);
    const scale = 2.6;
    const transform = d3.zoomIdentity.translate(width / 2 - scale * x, height / 2 - scale * y).scale(scale);
    d3.select(svgRef.current).transition().duration(400).call(zoomBehaviorRef.current.transform, transform);
  };

  return (
    <div
      ref={containerRef}
      className="relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 overflow-hidden"
      style={{ minHeight: '470px' }}
    >
      {/* Contrôles Zoom & Centrage */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1 bg-slate-800/90 backdrop-blur-xs p-1 rounded-lg border border-slate-700 shadow-md">
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoomer"
          className="p-1.5 text-slate-200 hover:text-white hover:bg-slate-700 rounded transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          title="Dézoomer"
          className="p-1.5 text-slate-200 hover:text-white hover:bg-slate-700 rounded transition-colors cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomReset}
          title="Réinitialiser la vue Niger"
          className="p-1.5 text-slate-200 hover:text-white hover:bg-slate-700 rounded transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        {selectedSchoolId && (
          <button
            type="button"
            onClick={handleFocusSelected}
            title="Centrer sur l’établissement sélectionné"
            className="p-1.5 text-emerald-400 hover:text-emerald-300 hover:bg-slate-700 rounded border-t border-slate-700 transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Légende cartographique compacte */}
      <div className="absolute bottom-3 left-3 z-20 bg-slate-800/90 backdrop-blur-xs px-3 py-2.5 rounded-lg border border-slate-700 text-[11px] text-slate-200 space-y-1.5 max-w-xs">
        <div className="font-bold text-white flex items-center justify-between gap-3">
          <span>Légende Cartographique</span>
          <span className="text-[10px] font-mono text-emerald-400">WGS84 · D3</span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white shrink-0" />
            École Critique
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 border border-white shrink-0" />
            Risque Élevé
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600 border border-white shrink-0" />
            Surveillance
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500/50 border border-indigo-400 shrink-0" />
            Site PDI
          </span>
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
            Alerte Conflit
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3 h-3 text-rose-400 shrink-0" />
            Incident DPPS
          </span>
        </div>
      </div>

      {/* Compteur couches actives en haut à droite */}
      <div className="absolute top-3 right-3 z-20 bg-slate-800/90 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-700 text-[11px] text-slate-200 flex items-center gap-3">
        <span className="flex items-center gap-1 font-semibold tabular-nums">
          <School className="w-3.5 h-3.5 text-emerald-400" />
          {schools.length} écoles
        </span>
        <span className="flex items-center gap-1 font-semibold tabular-nums">
          <Users className="w-3.5 h-3.5 text-indigo-400" />
          {pdiSites.length} sites PDI
        </span>
      </div>

      {/* Canevas SVG D3 */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[520px] select-none cursor-grab active:cursor-grabbing"
      />

      {/* Tooltip au survol */}
      {tooltip && (
        <div
          className="absolute z-30 pointer-events-none bg-slate-950/95 text-white p-3 rounded-xl border border-slate-700 shadow-2xl text-xs w-64 space-y-2"
          style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-1.5">
            <div className="min-w-0">
              <div className="font-bold text-white leading-snug truncate">{tooltip.title}</div>
              <div className="text-[10px] text-slate-400 truncate">{tooltip.subtitle}</div>
            </div>
            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${tooltip.badgeColor}`}>
              {tooltip.badge}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {tooltip.metrics.map((m) => (
              <div key={m.label}>
                <div className="text-[10px] text-slate-400">{m.label}</div>
                <div className="font-bold text-slate-100 tabular-nums truncate">{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
