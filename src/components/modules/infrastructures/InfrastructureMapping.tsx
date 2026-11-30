import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Building,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Layers,
  Search,
  Sparkles,
  Compass,
  Zap,
  Droplets,
  Truck,
  Eye,
  PlusCircle,
  FileDown,
  Printer,
  Maximize2,
  RefreshCw,
  Sun,
  Activity
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { AuditLogger } from '../../../services/auditLogger';

export interface InfrastructureSite {
  id: string;
  codeSite: string;
  nomEtablissement: string;
  region: 'Agadez' | 'Diffa' | 'Dosso' | 'Maradi' | 'Niamey' | 'Tahoua' | 'Tillabéri' | 'Zinder';
  departement: string;
  commune: string;
  // Coordonnées approximatives normalisées pour l'affichage SVG (x, y entre 50 et 750)
  x: number;
  y: number;
  typeEtablissement: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'TECHNIQUE' | 'URGENCE_ESU';
  statutConstruction: 'BETON_DURABLE' | 'SEMI_DUR' | 'PAILLOTE_A_REMPLACER' | 'CHANTIER_EN_COURS';
  nombreSalles: number;
  sallesPaillotes: number;
  avancementChantierPct?: number;
  
  // Indices d'accessibilité (0 à 100)
  indiceAccessibiliteGlobal: number; // 0-100
  distanceRouteGoudronKm: number;
  accesEauPotable: boolean;
  typeSourceEau: 'FORAGE_SOLAIRE' | 'BORNE_FONTAINE' | 'PUITS_TRADITIONNEL' | 'AUCUN';
  electrification: 'SOLAIRE_AUTONOME' | 'RESEAU_NIGELEC' | 'AUCUNE';
  zoneInondable: boolean;
  connectiviteMobile: '4G' | '3G' | '2G_SMS' | 'ZONE_BLANCHE';
}

export const SITES_INFRASTRUCTURES_NIGER: InfrastructureSite[] = [
  // Tillabéri & Niamey
  {
    id: 'INF-001',
    codeSite: 'SITE-TIL-DANT',
    nomEtablissement: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    departement: 'Kollo',
    commune: 'Dantchandou',
    x: 160,
    y: 450,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'SEMI_DUR',
    nombreSalles: 8,
    sallesPaillotes: 3,
    indiceAccessibiliteGlobal: 68,
    distanceRouteGoudronKm: 14,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: '3G'
  },
  {
    id: 'INF-002',
    codeSite: 'SITE-NIA-KASS',
    nomEtablissement: 'Lycée d\'Excellence Kassaï Niamey',
    region: 'Niamey',
    departement: 'Niamey III',
    commune: 'Niamey',
    x: 140,
    y: 470,
    typeEtablissement: 'LYCEE',
    statutConstruction: 'BETON_DURABLE',
    nombreSalles: 24,
    sallesPaillotes: 0,
    indiceAccessibiliteGlobal: 98,
    distanceRouteGoudronKm: 0.2,
    accesEauPotable: true,
    typeSourceEau: 'BORNE_FONTAINE',
    electrification: 'RESEAU_NIGELEC',
    zoneInondable: false,
    connectiviteMobile: '4G'
  },
  {
    id: 'INF-003',
    codeSite: 'SITE-TIL-TERA',
    nomEtablissement: 'Chantier CEG de Proximité de Téra',
    region: 'Tillabéri',
    departement: 'Téra',
    commune: 'Téra',
    x: 90,
    y: 380,
    typeEtablissement: 'COLLEGE',
    statutConstruction: 'CHANTIER_EN_COURS',
    nombreSalles: 6,
    sallesPaillotes: 2,
    avancementChantierPct: 65,
    indiceAccessibiliteGlobal: 54,
    distanceRouteGoudronKm: 28,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: '3G'
  },

  // Dosso
  {
    id: 'INF-004',
    codeSite: 'SITE-DOS-GAYA',
    nomEtablissement: 'Complexe Scolaire Gaya Frontière',
    region: 'Dosso',
    departement: 'Gaya',
    commune: 'Gaya',
    x: 210,
    y: 570,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'BETON_DURABLE',
    nombreSalles: 12,
    sallesPaillotes: 0,
    indiceAccessibiliteGlobal: 85,
    distanceRouteGoudronKm: 1.5,
    accesEauPotable: true,
    typeSourceEau: 'BORNE_FONTAINE',
    electrification: 'RESEAU_NIGELEC',
    zoneInondable: true,
    connectiviteMobile: '4G'
  },
  {
    id: 'INF-005',
    codeSite: 'SITE-DOS-DOGON',
    nomEtablissement: 'École Pastorale de Dogondoutchi',
    region: 'Dosso',
    departement: 'Dogondoutchi',
    commune: 'Dogondoutchi',
    x: 230,
    y: 470,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'PAILLOTE_A_REMPLACER',
    nombreSalles: 6,
    sallesPaillotes: 5,
    indiceAccessibiliteGlobal: 42,
    distanceRouteGoudronKm: 32,
    accesEauPotable: false,
    typeSourceEau: 'PUITS_TRADITIONNEL',
    electrification: 'AUCUNE',
    zoneInondable: false,
    connectiviteMobile: '2G_SMS'
  },

  // Tahoua
  {
    id: 'INF-006',
    codeSite: 'SITE-TAH-TCHIN',
    nomEtablissement: 'Centre de Formation Métiers de Tchin-Tabaraden',
    region: 'Tahoua',
    departement: 'Tchin-Tabaraden',
    commune: 'Tchin-Tabaraden',
    x: 310,
    y: 340,
    typeEtablissement: 'TECHNIQUE',
    statutConstruction: 'BETON_DURABLE',
    nombreSalles: 10,
    sallesPaillotes: 0,
    indiceAccessibiliteGlobal: 58,
    distanceRouteGoudronKm: 45,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: '3G'
  },
  {
    id: 'INF-007',
    codeSite: 'SITE-TAH-ILLE',
    nomEtablissement: 'Chantier Zéro Paillote d\'Illéla',
    region: 'Tahoua',
    departement: 'Illéla',
    commune: 'Illéla',
    x: 290,
    y: 420,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'CHANTIER_EN_COURS',
    nombreSalles: 8,
    sallesPaillotes: 4,
    avancementChantierPct: 82,
    indiceAccessibiliteGlobal: 62,
    distanceRouteGoudronKm: 12,
    accesEauPotable: true,
    typeSourceEau: 'BORNE_FONTAINE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: '3G'
  },

  // Maradi
  {
    id: 'INF-008',
    codeSite: 'SITE-MAR-SABON',
    nomEtablissement: 'Complexe Scolaire Sabon Gari Maradi',
    region: 'Maradi',
    departement: 'Madarounfa',
    commune: 'Dan Issa',
    x: 410,
    y: 500,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'BETON_DURABLE',
    nombreSalles: 16,
    sallesPaillotes: 0,
    indiceAccessibiliteGlobal: 88,
    distanceRouteGoudronKm: 2.0,
    accesEauPotable: true,
    typeSourceEau: 'BORNE_FONTAINE',
    electrification: 'RESEAU_NIGELEC',
    zoneInondable: false,
    connectiviteMobile: '4G'
  },
  {
    id: 'INF-009',
    codeSite: 'SITE-MAR-AGUIE',
    nomEtablissement: 'CEG Rural d\'Aguié Sud',
    region: 'Maradi',
    departement: 'Aguié',
    commune: 'Aguié',
    x: 430,
    y: 480,
    typeEtablissement: 'COLLEGE',
    statutConstruction: 'PAILLOTE_A_REMPLACER',
    nombreSalles: 8,
    sallesPaillotes: 6,
    indiceAccessibiliteGlobal: 46,
    distanceRouteGoudronKm: 26,
    accesEauPotable: true,
    typeSourceEau: 'PUITS_TRADITIONNEL',
    electrification: 'AUCUNE',
    zoneInondable: false,
    connectiviteMobile: '2G_SMS'
  },

  // Zinder
  {
    id: 'INF-010',
    codeSite: 'SITE-ZIN-MAGA',
    nomEtablissement: 'Chantier Lycée Technique de Magaria',
    region: 'Zinder',
    departement: 'Magaria',
    commune: 'Magaria',
    x: 520,
    y: 520,
    typeEtablissement: 'TECHNIQUE',
    statutConstruction: 'CHANTIER_EN_COURS',
    nombreSalles: 14,
    sallesPaillotes: 2,
    avancementChantierPct: 40,
    indiceAccessibiliteGlobal: 72,
    distanceRouteGoudronKm: 8,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'RESEAU_NIGELEC',
    zoneInondable: false,
    connectiviteMobile: '4G'
  },
  {
    id: 'INF-011',
    codeSite: 'SITE-ZIN-TANOUT',
    nomEtablissement: 'École Primaire Pastorale de Tanout',
    region: 'Zinder',
    departement: 'Tanout',
    commune: 'Tanout',
    x: 490,
    y: 400,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'SEMI_DUR',
    nombreSalles: 7,
    sallesPaillotes: 3,
    indiceAccessibiliteGlobal: 51,
    distanceRouteGoudronKm: 35,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: '3G'
  },

  // Diffa
  {
    id: 'INF-012',
    codeSite: 'SITE-DIF-NGUIG',
    nomEtablissement: 'Espace Temporaire d\'Apprentissage (ETA) N\'Guigmi',
    region: 'Diffa',
    departement: 'N\'Guigmi',
    commune: 'N\'Guigmi',
    x: 710,
    y: 460,
    typeEtablissement: 'URGENCE_ESU',
    statutConstruction: 'PAILLOTE_A_REMPLACER',
    nombreSalles: 10,
    sallesPaillotes: 8,
    indiceAccessibiliteGlobal: 36,
    distanceRouteGoudronKm: 65,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: true,
    connectiviteMobile: '2G_SMS'
  },
  {
    id: 'INF-013',
    codeSite: 'SITE-DIF-MAINE',
    nomEtablissement: 'Chantier DIES Maine-Soroa',
    region: 'Diffa',
    departement: 'Maine-Soroa',
    commune: 'Maine-Soroa',
    x: 660,
    y: 510,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'CHANTIER_EN_COURS',
    nombreSalles: 8,
    sallesPaillotes: 4,
    avancementChantierPct: 55,
    indiceAccessibiliteGlobal: 60,
    distanceRouteGoudronKm: 18,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: '3G'
  },

  // Agadez
  {
    id: 'INF-014',
    codeSite: 'SITE-AGA-ARLIT',
    nomEtablissement: 'Complexe Minier Arlit Nord',
    region: 'Agadez',
    departement: 'Arlit',
    commune: 'Arlit',
    x: 390,
    y: 190,
    typeEtablissement: 'TECHNIQUE',
    statutConstruction: 'BETON_DURABLE',
    nombreSalles: 18,
    sallesPaillotes: 0,
    indiceAccessibiliteGlobal: 76,
    distanceRouteGoudronKm: 3.5,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'RESEAU_NIGELEC',
    zoneInondable: false,
    connectiviteMobile: '4G'
  },
  {
    id: 'INF-015',
    codeSite: 'SITE-AGA-BILMA',
    nomEtablissement: 'École Oasienne du Kawar (Bilma)',
    region: 'Agadez',
    departement: 'Bilma',
    commune: 'Bilma',
    x: 620,
    y: 220,
    typeEtablissement: 'PRIMAIRE',
    statutConstruction: 'SEMI_DUR',
    nombreSalles: 4,
    sallesPaillotes: 1,
    indiceAccessibiliteGlobal: 28,
    distanceRouteGoudronKm: 280,
    accesEauPotable: true,
    typeSourceEau: 'FORAGE_SOLAIRE',
    electrification: 'SOLAIRE_AUTONOME',
    zoneInondable: false,
    connectiviteMobile: 'ZONE_BLANCHE'
  }
];

interface InfrastructureMappingProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const InfrastructureMapping: React.FC<InfrastructureMappingProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Filtres
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [selectedStatut, setSelectedStatut] = useState<string>('TOUS');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Site sélectionné pour inspection détaillée
  const [selectedSite, setSelectedSite] = useState<InfrastructureSite>(SITES_INFRASTRUCTURES_NIGER[0]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtrage des sites
  const sitesFiltres = useMemo(() => {
    return SITES_INFRASTRUCTURES_NIGER.filter((s) => {
      const matchRegion = selectedRegion === 'TOUTES' || s.region === selectedRegion;
      const matchStatut = selectedStatut === 'TOUS' || s.statutConstruction === selectedStatut;
      const matchSearch =
        s.nomEtablissement.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.commune.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.codeSite.toLowerCase().includes(searchTerm.toLowerCase());
      return matchRegion && matchStatut && matchSearch;
    });
  }, [selectedRegion, selectedStatut, searchTerm]);

  // Statistiques calculées
  const statsInfras = useMemo(() => {
    const total = sitesFiltres.length;
    const durables = sitesFiltres.filter((s) => s.statutConstruction === 'BETON_DURABLE').length;
    const chantiers = sitesFiltres.filter((s) => s.statutConstruction === 'CHANTIER_EN_COURS').length;
    const paillotes = sitesFiltres.filter((s) => s.statutConstruction === 'PAILLOTE_A_REMPLACER').length;
    const moyenneAccessibilite =
      total > 0
        ? Math.round(sitesFiltres.reduce((acc, s) => acc + s.indiceAccessibiliteGlobal, 0) / total)
        : 0;

    return { total, durables, chantiers, paillotes, moyenneAccessibilite };
  }, [sitesFiltres]);

  // Rendu de la carte interactive D3.js
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 580;

    // Conteneur principal avec zoom et pan D3
    const g = svg.append('g').attr('class', 'main-map-group');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Dessin du fond de carte stylisé de la République du Niger
    // Tracé géographique stylisé des contours du Niger
    const nigerOutlinePath =
      'M 120 410 L 80 340 L 160 280 L 260 260 L 320 180 L 420 120 L 580 150 L 680 190 L 740 280 L 730 420 L 660 520 L 520 540 L 400 520 L 250 580 L 180 540 L 140 480 Z';

    // Polygone du Niger
    g.append('path')
      .attr('d', nigerOutlinePath)
      .attr('fill', '#0f172a')
      .attr('stroke', '#334155')
      .attr('stroke-width', 2.5)
      .attr('stroke-linejoin', 'round')
      .attr('filter', 'drop-shadow(0px 8px 16px rgba(0,0,0,0.5))');

    // Lignes de maillage régional stylisé
    const regionsGrid = [
      { name: 'Agadez (Nord Saharien)', x: 480, y: 220, color: '#334155' },
      { name: 'Tahoua (Ader)', x: 300, y: 380, color: '#334155' },
      { name: 'Tillabéri / Niamey (Fleuve)', x: 140, y: 440, color: '#334155' },
      { name: 'Dosso (Boboye)', x: 220, y: 530, color: '#334155' },
      { name: 'Maradi (Katsina)', x: 420, y: 510, color: '#334155' },
      { name: 'Zinder (Damagaram)', x: 530, y: 490, color: '#334155' },
      { name: 'Diffa (Manga / Lac Tchad)', x: 670, y: 470, color: '#334155' }
    ];

    // Libellés régionaux discrets
    regionsGrid.forEach((r) => {
      g.append('text')
        .attr('x', r.x)
        .attr('y', r.y)
        .attr('text-anchor', 'middle')
        .attr('fill', '#475569')
        .attr('font-size', '11px')
        .attr('font-family', 'sans-serif')
        .attr('font-weight', '600')
        .attr('letter-spacing', '1px')
        .text(r.name);
    });

    // Fleuve Niger stylisé
    const fleuvePath = 'M 90 390 Q 130 450 160 480 T 210 575';
    g.append('path')
      .attr('d', fleuvePath)
      .attr('fill', 'none')
      .attr('stroke', '#0284c7')
      .attr('stroke-width', 4)
      .attr('stroke-opacity', 0.6)
      .attr('stroke-linecap', 'round');

    // Tracé des axes routiers nationaux (RN1, etc.)
    const rn1Path = 'M 140 470 L 230 470 L 300 440 L 410 490 L 520 490 L 660 480';
    g.append('path')
      .attr('d', rn1Path)
      .attr('fill', 'none')
      .attr('stroke', '#475569')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4')
      .attr('stroke-opacity', 0.5);

    // Dessin des clusters d'infrastructures D3
    const clusterGroup = g.append('g').attr('class', 'infrastructure-clusters');

    sitesFiltres.forEach((site) => {
      const siteG = clusterGroup
        .append('g')
        .attr('transform', `translate(${site.x}, ${site.y})`)
        .attr('class', 'site-node cursor-pointer')
        .on('click', () => {
          setSelectedSite(site);
          showToast(`Site inspecté : ${site.nomEtablissement} (${site.statutConstruction.replace(/_/g, ' ')})`);
        });

      // Couleur selon statut
      let nodeColor = '#10b981'; // Béton durable
      if (site.statutConstruction === 'CHANTIER_EN_COURS') nodeColor = '#f59e0b';
      else if (site.statutConstruction === 'PAILLOTE_A_REMPLACER') nodeColor = '#ef4444';
      else if (site.statutConstruction === 'SEMI_DUR') nodeColor = '#3b82f6';

      // Cercle d'impulsion pour les chantiers en cours ou paillotes critiques
      if (site.statutConstruction === 'CHANTIER_EN_COURS' || site.statutConstruction === 'PAILLOTE_A_REMPLACER') {
        siteG
          .append('circle')
          .attr('r', 16)
          .attr('fill', nodeColor)
          .attr('fill-opacity', 0.2)
          .attr('stroke', nodeColor)
          .attr('stroke-width', 1.5)
          .attr('class', 'animate-ping origin-center');
      }

      // Cercle externe d'accessibilité
      siteG
        .append('circle')
        .attr('r', 12)
        .attr('fill', '#1e293b')
        .attr('stroke', nodeColor)
        .attr('stroke-width', 2.5);

      // Cercle interne avec taille proportionnelle au nombre de salles
      const innerRadius = Math.min(8, Math.max(4, site.nombreSalles / 3));
      siteG
        .append('circle')
        .attr('r', innerRadius)
        .attr('fill', nodeColor);

      // Label du nom d'établissement
      siteG
        .append('text')
        .attr('x', 14)
        .attr('y', 4)
        .attr('fill', '#f8fafc')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .attr('font-family', 'sans-serif')
        .text(site.nomEtablissement.slice(0, 18) + (site.nomEtablissement.length > 18 ? '...' : ''));

      // Badge d'accessibilité numérique sous le point
      siteG
        .append('text')
        .attr('x', 14)
        .attr('y', 16)
        .attr('fill', '#94a3b8')
        .attr('font-size', '9px')
        .attr('font-family', 'monospace')
        .text(`Accès: ${site.indiceAccessibiliteGlobal}/100 • ${site.region}`);
    });
  }, [sitesFiltres]);

  // Export PDF officiel de la cartographie
  const handleExportCartographiePdf = () => {
    try {
      const columns = [
        { header: 'CODE SITE', key: 'code' },
        { header: 'ÉTABLISSEMENT', key: 'nom' },
        { header: 'RÉGION', key: 'region' },
        { header: 'STATUT BÂTIMENT', key: 'statut' },
        { header: 'SALLES PAILLOTES', key: 'paillotes' },
        { header: 'INDICE ACCÈS (/100)', key: 'acces' },
        { header: 'EAU POTABLE', key: 'eau' },
        { header: 'ÉNERGIE', key: 'energie' }
      ];

      const data = sitesFiltres.map((s) => ({
        code: s.codeSite,
        nom: s.nomEtablissement,
        region: s.region,
        statut: s.statutConstruction.replace(/_/g, ' '),
        paillotes: s.sallesPaillotes.toString(),
        acces: `${s.indiceAccessibiliteGlobal}/100`,
        eau: s.typeSourceEau.replace(/_/g, ' '),
        energie: s.electrification.replace(/_/g, ' ')
      }));

      const metrics = [
        { label: 'Sites Cartographiés D3.js', value: statsInfras.total, sublabel: 'Couverture nationale' },
        { label: 'Bâtiments Béton Durables', value: statsInfras.durables, sublabel: 'Conformes DIES' },
        { label: 'Chantiers en Cours (DIES)', value: statsInfras.chantiers, sublabel: 'En construction' },
        { label: 'Paillotes Urgentes', value: statsInfras.paillotes, sublabel: 'À éradiquer' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'ATLAS DES INFRASTRUCTURES SCOLAIRES & INDICES D\'ACCESSIBILITÉ DU NIGER',
        subtitle: 'Système National d\'Information Géographique de l\'Éducation (SIGE-DIES / MEN)',
        category: 'DIRECTION DES INFRASTRUCTURES ET DES ÉQUIPEMENTS SCOLAIRES (DIES)',
        referenceCode: `CARTOG-DIES-D3-2026-${Date.now().toString().slice(-4)}`,
        columns,
        data,
        metrics,
        filename: `Atlas_Infrastructures_Scolaires_Niger_2026.pdf`
      });

      showToast('Atlas officiel des infrastructures scolaires exporté en PDF certifié.');
    } catch (e) {
      console.error(e);
      showToast('Erreur lors de la génération du document PDF.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl bg-amber-900 border border-amber-500 text-white text-sm font-medium animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* En-tête du Module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border bg-gradient-to-r from-amber-950/40 via-slate-900 to-emerald-950/30 border-amber-500/30 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Visualisation Géospatiale D3.js
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Atlas DIES • Zéro Paillote
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
            <Compass className="w-7 h-7 text-amber-400" />
            InfrastructureMapping • Cartographie Interactive D3.js
          </h1>
          <p className="text-slate-300 text-sm max-w-3xl mt-1">
            Visualisation des grappes d'établissements scolaires sur le territoire du Niger : géolocalisation des chantiers DIES,
            identification des classes paillotes prioritaires et calcul multicritère des indices d'accessibilité (eau, énergie, routes).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCartographiePdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-lg transition-all"
          >
            <FileDown className="w-4 h-4" />
            Export Atlas Cartographique PDF
          </button>
        </div>
      </div>

      {/* Cartes KPI Synthétiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Sites Géoréférencés</span>
            <Building className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{statsInfras.total}</div>
          <div className="text-[11px] text-slate-400 mt-1">Établissements audités par GPS</div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Bâtiments Durables</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">{statsInfras.durables}</div>
          <div className="text-[11px] text-slate-400 mt-1">Béton armé standard DIES</div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Chantiers Actifs DIES</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">{statsInfras.chantiers}</div>
          <div className="text-[11px] text-slate-400 mt-1">Travaux de maçonnerie en cours</div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Indice Accessibilité Moyen</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 mt-2">
            {statsInfras.moyenneAccessibilite} / 100
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Score pondéré (eau, piste, solaire)</div>
        </div>
      </div>

      {/* Barre de filtrage */}
      <div className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher école, commune..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white w-60"
            />
          </div>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white font-bold"
          >
            <option value="TOUTES">Toutes les Régions (8)</option>
            <option value="Agadez">Agadez</option>
            <option value="Diffa">Diffa</option>
            <option value="Dosso">Dosso</option>
            <option value="Maradi">Maradi</option>
            <option value="Niamey">Niamey</option>
            <option value="Tahoua">Tahoua</option>
            <option value="Tillabéri">Tillabéri</option>
            <option value="Zinder">Zinder</option>
          </select>

          <select
            value={selectedStatut}
            onChange={(e) => setSelectedStatut(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white font-bold"
          >
            <option value="TOUS">Tous les statuts de construction</option>
            <option value="BETON_DURABLE">Béton Durable (Conforme)</option>
            <option value="CHANTIER_EN_COURS">Chantier en Cours DIES</option>
            <option value="PAILLOTE_A_REMPLACER">Paillote à Remplacer (Urgent)</option>
            <option value="SEMI_DUR">Semi-Dur</option>
          </select>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>Légende :</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Béton</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block animate-pulse" /> Chantier</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Paillote</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> Semi-dur</span>
        </div>
      </div>

      {/* Zone Cartographique D3 & Fiche Inspecteur Latérale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas SVG D3 de la Carte du Niger */}
        <div className="lg:col-span-2 p-4 rounded-2xl border border-slate-700/80 bg-slate-950 shadow-inner relative overflow-hidden">
          <div className="absolute top-6 left-6 z-10 bg-slate-900/90 backdrop-blur p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              République du Niger • D3.js Projection
            </div>
            <div className="text-slate-500 text-[10px]">Molette / Tactile : Zoom & Déplacement actif</div>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 800 580"
            className="w-full h-auto min-h-[480px] select-none"
          />
        </div>

        {/* Fiche Inspecteur Latérale du Site Sélectionné */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xs space-y-4">
          <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
            <div>
              <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 font-bold">{selectedSite.codeSite}</span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{selectedSite.nomEtablissement}</h3>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {selectedSite.commune} • {selectedSite.region}
              </div>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                selectedSite.statutConstruction === 'BETON_DURABLE'
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                  : selectedSite.statutConstruction === 'CHANTIER_EN_COURS'
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700 animate-pulse'
                  : 'bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
              }`}
            >
              {selectedSite.statutConstruction.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Jauge d'accessibilité globale */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                Indice Global d'Accessibilité
              </span>
              <span className="text-base font-black text-cyan-700 dark:text-cyan-400">
                {selectedSite.indiceAccessibiliteGlobal} / 100
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full ${
                  selectedSite.indiceAccessibiliteGlobal >= 70
                    ? 'bg-emerald-500'
                    : selectedSite.indiceAccessibiliteGlobal >= 45
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${selectedSite.indiceAccessibiliteGlobal}%` }}
              />
            </div>
          </div>

          {/* Métriques d'infrastructure détaillée */}
          <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Truck className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                Distance Goudron :
              </span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">{selectedSite.distanceRouteGoudronKm} km</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Droplets className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                Point d'Eau :
              </span>
              <span className="font-bold text-cyan-800 dark:text-cyan-300">{selectedSite.typeSourceEau.replace(/_/g, ' ')}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Source Énergie :
              </span>
              <span className="font-bold text-amber-800 dark:text-amber-300">{selectedSite.electrification.replace(/_/g, ' ')}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                Classes Paillotes :
              </span>
              <span
                className={`font-black ${
                  selectedSite.sallesPaillotes > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {selectedSite.sallesPaillotes} sur {selectedSite.nombreSalles} salles
              </span>
            </div>
          </div>

          {/* Avancement chantier si applicable */}
          {selectedSite.statutConstruction === 'CHANTIER_EN_COURS' && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-600/40 text-xs text-amber-900 dark:text-amber-300 space-y-1.5">
              <div className="flex justify-between font-bold">
                <span>Avancement Chantier DIES :</span>
                <span>{selectedSite.avancementChantierPct} %</span>
              </div>
              <div className="w-full bg-amber-200 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-600 h-full"
                  style={{ width: `${selectedSite.avancementChantierPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={() => {
                showToast(`Ordre d'intervention technique DIES généré pour ${selectedSite.nomEtablissement}`);
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow transition-all flex items-center justify-center gap-1.5"
            >
              <Activity className="w-4 h-4" />
              Planifier Intervention / Réception DIES
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
