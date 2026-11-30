import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Filter,
  Layers,
  MapPin,
  TrendingDown,
  Info,
  Download,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export interface RegionalRiskCell {
  region: string;
  domaine: string;
  score: number; // 1 to 25
  niveau: 'CRITIQUE' | 'ELEVE' | 'MOYEN' | 'FAIBLE';
  incidentsCount: number;
  anomaliePrincipale: string;
  actionRecommandee: string;
  tauxConformitePct: number;
}

const REGIONS = [
  'Niamey',
  'Maradi',
  'Zinder',
  'Tahoua',
  'Tillabéri',
  'Dosso',
  'Diffa',
  'Agadez'
];

const DOMAINES = [
  'Ressources Humaines & Postes',
  'Gestion Budgétaire & DAF',
  'Pédagogie & Examens',
  'Infrastructures & Bâti',
  'Cantines & Vivres',
  'Intégrité Données SIGEA'
];

// Données consolidées de risque extraites des audits régionaux
const INITIAL_RISK_DATA: RegionalRiskCell[] = [
  // Tillabéri (Frontière, sécurité, cantines)
  { region: 'Tillabéri', domaine: 'Ressources Humaines & Postes', score: 20, niveau: 'CRITIQUE', incidentsCount: 42, anomaliePrincipale: 'Postes d\'enseignants vacants en zone rurale isolée', actionRecommandee: 'Déploiement d\'urgence de maîtres contractuels avec prime de brousse', tauxConformitePct: 58 },
  { region: 'Tillabéri', domaine: 'Cantines & Vivres', score: 22, niveau: 'CRITIQUE', incidentsCount: 38, anomaliePrincipale: 'Rupture d\'approvisionnement céréales cantines', actionRecommandee: 'Sécurisation des convois OPVN et régie d\'avance DAF', tauxConformitePct: 52 },
  { region: 'Tillabéri', domaine: 'Infrastructures & Bâti', score: 18, niveau: 'CRITIQUE', incidentsCount: 65, anomaliePrincipale: 'Classes paillotes dégradées par intempéries', actionRecommandee: 'Attribution prioritaire de modules préfabriqués', tauxConformitePct: 62 },
  { region: 'Tillabéri', domaine: 'Gestion Budgétaire & DAF', score: 14, niveau: 'ELEVE', incidentsCount: 19, anomaliePrincipale: 'Justificatifs de dépenses décentralisées en retard', actionRecommandee: 'Mission d\'assistance comptable DAF sur site', tauxConformitePct: 74 },
  { region: 'Tillabéri', domaine: 'Pédagogie & Examens', score: 12, niveau: 'ELEVE', incidentsCount: 15, anomaliePrincipale: 'Retard dans la délivrance des manuels CP/CE', actionRecommandee: 'Distribution accélérée depuis le magasin DREN', tauxConformitePct: 79 },
  { region: 'Tillabéri', domaine: 'Intégrité Données SIGEA', score: 15, niveau: 'CRITIQUE', incidentsCount: 28, anomaliePrincipale: 'Synchronisation hors-ligne retardée de 14 jours', actionRecommandee: 'Renforcement routeurs solaires et clés 4G DSI', tauxConformitePct: 66 },

  // Diffa (Bassin du Lac, effectifs)
  { region: 'Diffa', domaine: 'Ressources Humaines & Postes', score: 19, niveau: 'CRITIQUE', incidentsCount: 34, anomaliePrincipale: 'Déficit d\'instituteurs certifiés', actionRecommandee: 'Affectation d\'élèves-maîtres ENI en fin de formation', tauxConformitePct: 61 },
  { region: 'Diffa', domaine: 'Cantines & Vivres', score: 16, niveau: 'CRITIQUE', incidentsCount: 22, anomaliePrincipale: 'Tension sur les stocks vivres réfugiés/déplacés', actionRecommandee: 'Coordination PAM/MEN pour dotation d\'urgence', tauxConformitePct: 68 },
  { region: 'Diffa', domaine: 'Infrastructures & Bâti', score: 14, niveau: 'ELEVE', incidentsCount: 29, anomaliePrincipale: 'Points d\'eau scolaires en panne (WASH)', actionRecommandee: 'Contrat de maintenance forage avec la DREH', tauxConformitePct: 72 },
  { region: 'Diffa', domaine: 'Gestion Budgétaire & DAF', score: 11, niveau: 'ELEVE', incidentsCount: 12, anomaliePrincipale: 'Écart de rapprochement bancaire Trésor', actionRecommandee: 'Apurement des régies secondaires DREN', tauxConformitePct: 80 },
  { region: 'Diffa', domaine: 'Pédagogie & Examens', score: 9, niveau: 'MOYEN', incidentsCount: 8, anomaliePrincipale: 'Calendrier des devoirs harmonisés décalé', actionRecommandee: 'Mise à niveau du calendrier pédagogique', tauxConformitePct: 85 },
  { region: 'Diffa', domaine: 'Intégrité Données SIGEA', score: 12, niveau: 'ELEVE', incidentsCount: 16, anomaliePrincipale: 'Absence de saisie biométrique des candidats', actionRecommandee: 'Mission itinérante de la DEXCO', tauxConformitePct: 77 },

  // Maradi (Forte population, charges d'effectifs)
  { region: 'Maradi', domaine: 'Ressources Humaines & Postes', score: 15, niveau: 'CRITIQUE', incidentsCount: 48, anomaliePrincipale: 'Surcharge des classes urbaines (>80 élèves/classe)', actionRecommandee: 'Dédoublement des flux et recrutement d\'appoint', tauxConformitePct: 69 },
  { region: 'Maradi', domaine: 'Infrastructures & Bâti', score: 16, niveau: 'CRITIQUE', incidentsCount: 82, anomaliePrincipale: 'Nombre élevé de classes sous paillote (Maradi Sud)', actionRecommandee: 'Programme d\'urgence de constructions modulaires', tauxConformitePct: 64 },
  { region: 'Maradi', domaine: 'Gestion Budgétaire & DAF', score: 8, niveau: 'MOYEN', incidentsCount: 14, anomaliePrincipale: 'Délai d\'ordonnancement des bourses', actionRecommandee: 'Validation groupée DAF-Budget', tauxConformitePct: 88 },
  { region: 'Maradi', domaine: 'Cantines & Vivres', score: 10, niveau: 'ELEVE', incidentsCount: 21, anomaliePrincipale: 'Stock cantines à 15 jours de réserve', actionRecommandee: 'Réapprovisionnement trimestriel anticipé', tauxConformitePct: 82 },
  { region: 'Maradi', domaine: 'Pédagogie & Examens', score: 7, niveau: 'MOYEN', incidentsCount: 11, anomaliePrincipale: 'Couverture des programmes à 84%', actionRecommandee: 'Cours de rattrapage le samedi matin', tauxConformitePct: 89 },
  { region: 'Maradi', domaine: 'Intégrité Données SIGEA', score: 6, niveau: 'FAIBLE', incidentsCount: 7, anomaliePrincipale: 'Anomalies mineures de saisie des âges élèves', actionRecommandee: 'Contrôle automatique anti-doublon activé', tauxConformitePct: 93 },

  // Zinder (Démographie, déperdition)
  { region: 'Zinder', domaine: 'Ressources Humaines & Postes', score: 14, niveau: 'ELEVE', incidentsCount: 39, anomaliePrincipale: 'Disparité d\'affectation entre milieu urbain et rural', actionRecommandee: 'Rééquilibrage des tableaux de service DREN', tauxConformitePct: 73 },
  { region: 'Zinder', domaine: 'Infrastructures & Bâti', score: 15, niveau: 'CRITIQUE', incidentsCount: 76, anomaliePrincipale: 'Déficit de tables-bancs dans les collèges', actionRecommandee: 'Livraison du lot de mobilier scolaire national', tauxConformitePct: 67 },
  { region: 'Zinder', domaine: 'Gestion Budgétaire & DAF', score: 9, niveau: 'MOYEN', incidentsCount: 15, anomaliePrincipale: 'Retard de transmission des états financiers', actionRecommandee: 'Rappel à l\'ordre et formation des comptables', tauxConformitePct: 86 },
  { region: 'Zinder', domaine: 'Cantines & Vivres', score: 12, niveau: 'ELEVE', incidentsCount: 25, anomaliePrincipale: 'Non-conformité de pesée chez un fournisseur', actionRecommandee: 'Mise en demeure et contrôle qualitatif', tauxConformitePct: 78 },
  { region: 'Zinder', domaine: 'Pédagogie & Examens', score: 8, niveau: 'MOYEN', incidentsCount: 12, anomaliePrincipale: 'Faible taux de scolarisation des filles en 4ème/3ème', actionRecommandee: 'Sensibilisation COGES et bourses d\'encouragement', tauxConformitePct: 87 },
  { region: 'Zinder', domaine: 'Intégrité Données SIGEA', score: 5, niveau: 'FAIBLE', incidentsCount: 6, anomaliePrincipale: 'Mises à jour conformes à 96%', actionRecommandee: 'Audit de routine', tauxConformitePct: 95 },

  // Tahoua
  { region: 'Tahoua', domaine: 'Ressources Humaines & Postes', score: 11, niveau: 'ELEVE', incidentsCount: 26, anomaliePrincipale: 'Absences non justifiées d\'enseignants nomades', actionRecommandee: 'Inspection de proximité par les chefs de secteur', tauxConformitePct: 81 },
  { region: 'Tahoua', domaine: 'Infrastructures & Bâti', score: 13, niveau: 'ELEVE', incidentsCount: 45, anomaliePrincipale: 'Toitures d\'écoles emportées par les vents', actionRecommandee: 'Intervention fonds d\'urgence DIES', tauxConformitePct: 75 },
  { region: 'Tahoua', domaine: 'Cantines & Vivres', score: 14, niveau: 'ELEVE', incidentsCount: 28, anomaliePrincipale: 'Zones pastorales difficiles d\'accès logistique', actionRecommandee: 'Pré-positionnement des stocks avant l\'hivernage', tauxConformitePct: 72 },
  { region: 'Tahoua', domaine: 'Gestion Budgétaire & DAF', score: 7, niveau: 'MOYEN', incidentsCount: 9, anomaliePrincipale: 'Dépenses courantes conformes aux plafonds', actionRecommandee: 'Maintien de la surveillance budgétaire', tauxConformitePct: 90 },
  { region: 'Tahoua', domaine: 'Pédagogie & Examens', score: 6, niveau: 'FAIBLE', incidentsCount: 8, anomaliePrincipale: 'Examens blancs menés selon les normes', actionRecommandee: 'Consolidation des résultats', tauxConformitePct: 92 },
  { region: 'Tahoua', domaine: 'Intégrité Données SIGEA', score: 6, niveau: 'FAIBLE', incidentsCount: 5, anomaliePrincipale: 'Taux de pointage journalier satisfaisant', actionRecommandee: 'Vérification mensuelle', tauxConformitePct: 94 },

  // Dosso
  { region: 'Dosso', domaine: 'Ressources Humaines & Postes', score: 8, niveau: 'MOYEN', incidentsCount: 17, anomaliePrincipale: 'Quelques mutations croisées non formalisées', actionRecommandee: 'Régularisation par décision DREN', tauxConformitePct: 88 },
  { region: 'Dosso', domaine: 'Infrastructures & Bâti', score: 10, niveau: 'ELEVE', incidentsCount: 32, anomaliePrincipale: 'Vétusté des clôtures d\'écoles primaires', actionRecommandee: 'Appui COGES pour clôtures végétales / grillages', tauxConformitePct: 83 },
  { region: 'Dosso', domaine: 'Cantines & Vivres', score: 7, niveau: 'MOYEN', incidentsCount: 11, anomaliePrincipale: 'Gestion régulière des stocks', actionRecommandee: 'Contrôles d\'hygiène périodiques', tauxConformitePct: 91 },
  { region: 'Dosso', domaine: 'Gestion Budgétaire & DAF', score: 5, niveau: 'FAIBLE', incidentsCount: 6, anomaliePrincipale: 'Conformité comptable attestée', actionRecommandee: 'Aucune mesure requise', tauxConformitePct: 96 },
  { region: 'Dosso', domaine: 'Pédagogie & Examens', score: 5, niveau: 'FAIBLE', incidentsCount: 5, anomaliePrincipale: 'Taux de réussite satisfaisant aux examens', actionRecommandee: 'Poursuite du tutorat', tauxConformitePct: 95 },
  { region: 'Dosso', domaine: 'Intégrité Données SIGEA', score: 4, niveau: 'FAIBLE', incidentsCount: 3, anomaliePrincipale: 'Remontées DREN complètes', actionRecommandee: 'Validation trimestrielle', tauxConformitePct: 97 },

  // Niamey (Capitale, forte intégrité, saturation bâti)
  { region: 'Niamey', domaine: 'Ressources Humaines & Postes', score: 5, niveau: 'FAIBLE', incidentsCount: 12, anomaliePrincipale: 'Concentration élevée d\'enseignants en ville', actionRecommandee: 'Incitations au redéploiement péri-urbain', tauxConformitePct: 94 },
  { region: 'Niamey', domaine: 'Infrastructures & Bâti', score: 11, niveau: 'ELEVE', incidentsCount: 35, anomaliePrincipale: 'Pression foncière et saturation des cours d\'école', actionRecommandee: 'Surélévation d\'étages pour les lycées urbains', tauxConformitePct: 82 },
  { region: 'Niamey', domaine: 'Gestion Budgétaire & DAF', score: 4, niveau: 'FAIBLE', incidentsCount: 5, anomaliePrincipale: 'Engagements DAF centralisés et vérifiés', actionRecommandee: 'Clôture semestrielle', tauxConformitePct: 97 },
  { region: 'Niamey', domaine: 'Cantines & Vivres', score: 3, niveau: 'FAIBLE', incidentsCount: 2, anomaliePrincipale: 'Faible recours cantines (milieu urbain)', actionRecommandee: 'Surveillance nutritionnelle ponctuelle', tauxConformitePct: 98 },
  { region: 'Niamey', domaine: 'Pédagogie & Examens', score: 4, niveau: 'FAIBLE', incidentsCount: 4, anomaliePrincipale: 'Meilleur taux national de couverture des cours', actionRecommandee: 'Partage des bonnes pratiques pédagogiques', tauxConformitePct: 96 },
  { region: 'Niamey', domaine: 'Intégrité Données SIGEA', score: 2, niveau: 'FAIBLE', incidentsCount: 1, anomaliePrincipale: 'Pointage biométrique 100% opérationnel', actionRecommandee: 'Modèle de référence national', tauxConformitePct: 99 },

  // Agadez (Grand Nord, dispersion nomade)
  { region: 'Agadez', domaine: 'Ressources Humaines & Postes', score: 12, niveau: 'ELEVE', incidentsCount: 18, anomaliePrincipale: 'Isolement des écoles nomades du Nord', actionRecommandee: 'Affectation d\'enseignants polyvalents et bilingues', tauxConformitePct: 79 },
  { region: 'Agadez', domaine: 'Cantines & Vivres', score: 13, niveau: 'ELEVE', incidentsCount: 20, anomaliePrincipale: 'Délais de transport des vivres vers Bilma et Arlit', actionRecommandee: 'Création d\'un hub logistique intermédiaire', tauxConformitePct: 76 },
  { region: 'Agadez', domaine: 'Infrastructures & Bâti', score: 9, niveau: 'MOYEN', incidentsCount: 16, anomaliePrincipale: 'Écoles sous tentes traditionnelles nomades', actionRecommandee: 'Fourniture de tentes renforcées anti-sable', tauxConformitePct: 86 },
  { region: 'Agadez', domaine: 'Gestion Budgétaire & DAF', score: 6, niveau: 'FAIBLE', incidentsCount: 7, anomaliePrincipale: 'Comptabilité conforme aux directives', actionRecommandee: 'Audit de régularité annuel', tauxConformitePct: 92 },
  { region: 'Agadez', domaine: 'Pédagogie & Examens', score: 7, niveau: 'MOYEN', incidentsCount: 9, anomaliePrincipale: 'Adaptation aux cycles pastoraux requise', actionRecommandee: 'Calendrier scolaire pastoral modulé', tauxConformitePct: 89 },
  { region: 'Agadez', domaine: 'Intégrité Données SIGEA', score: 8, niveau: 'MOYEN', incidentsCount: 11, anomaliePrincipale: 'Zones blanches télécoms (Tchirozérine/Bilma)', actionRecommandee: 'Synchronisation par clé USB cryptée', tauxConformitePct: 87 }
];

export const D3RiskHeatmapByRegion: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedCell, setSelectedCell] = useState<RegionalRiskCell | null>(null);
  const [filterRegion, setFilterRegion] = useState<string>('TOUS');
  const [filterCriticite, setFilterCriticite] = useState<string>('TOUS');
  const [isExporting, setIsExporting] = useState(false);

  // Filtrage des données
  const displayData = INITIAL_RISK_DATA.filter((cell) => {
    const matchReg = filterRegion === 'TOUS' || cell.region === filterRegion;
    const matchCrit = filterCriticite === 'TOUS' || cell.niveau === filterCriticite;
    return matchReg && matchCrit;
  });

  // Calcul des statistiques globales
  const totalRisquesCritiques = INITIAL_RISK_DATA.filter(c => c.niveau === 'CRITIQUE').length;
  const totalRisquesEleves = INITIAL_RISK_DATA.filter(c => c.niveau === 'ELEVE').length;
  const moyenneConformite = Math.round(
    INITIAL_RISK_DATA.reduce((acc, c) => acc + c.tauxConformitePct, 0) / INITIAL_RISK_DATA.length
  );

  // Rendu de la Heatmap interactive avec D3.js
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Dimensions et marges
    const margin = { top: 70, right: 30, bottom: 40, left: 210 };
    const width = 880 - margin.left - margin.right;
    const height = 460 - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Échelles D3
    const x = d3
      .scaleBand()
      .range([0, width])
      .domain(REGIONS)
      .padding(0.08);

    const y = d3
      .scaleBand()
      .range([0, height])
      .domain(DOMAINES)
      .padding(0.08);

    // Échelle de couleur D3 (Vert -> Jaune -> Ambre -> Rouge -> Carmin)
    const colorScale = d3
      .scaleLinear<string>()
      .domain([1, 6, 12, 18, 25])
      .range(['#10b981', '#84cc16', '#f59e0b', '#ef4444', '#991b1b']);

    // Axe X (Régions) placé en haut
    g.append('g')
      .attr('class', 'x-axis')
      .call(d3.axisTop(x).tickSize(0))
      .selectAll('text')
      .style('font-size', '11px')
      .style('font-weight', 'bold')
      .style('fill', '#0f172a')
      .style('text-anchor', 'middle')
      .attr('dy', '-10px');

    // Axe Y (Domaines de Conformité)
    g.append('g')
      .attr('class', 'y-axis')
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll('text')
      .style('font-size', '11px')
      .style('font-weight', '600')
      .style('fill', '#334155')
      .attr('dx', '-8px');

    // Supprimer les lignes d'axes pour un style épuré
    g.selectAll('.domain').remove();

    // Dessin des cellules de la matrice
    const cells = g
      .selectAll('.risk-cell')
      .data(INITIAL_RISK_DATA)
      .enter()
      .append('g')
      .attr('class', 'risk-cell')
      .attr('transform', (d) => `translate(${x(d.region) || 0},${y(d.domaine) || 0})`);

    // Rectangles de couleur
    cells
      .append('rect')
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('fill', (d) => colorScale(d.score))
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .style('transition', 'all 0.2s ease')
      .on('mouseover', function (event, d) {
        d3.select(this)
          .attr('stroke', '#0f172a')
          .attr('stroke-width', 3)
          .style('filter', 'drop-shadow(0 4px 6px rgba(0,0,0,0.25))');
      })
      .on('mouseout', function () {
        d3.select(this)
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 2)
          .style('filter', 'none');
      })
      .on('click', (event, d) => {
        setSelectedCell(d);
      });

    // Texte du score dans la cellule
    cells
      .append('text')
      .attr('x', x.bandwidth() / 2)
      .attr('y', y.bandwidth() / 2 + 1)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#ffffff')
      .style('font-size', '12px')
      .style('font-weight', '900')
      .style('pointer-events', 'none')
      .text((d) => d.score);

    // Pastille d'alerte pulsante pour les scores critiques (>= 18)
    cells
      .filter((d) => d.score >= 18)
      .append('circle')
      .attr('cx', x.bandwidth() - 8)
      .attr('cy', 8)
      .attr('r', 3.5)
      .attr('fill', '#ffffff')
      .style('pointer-events', 'none');

    // Légende horizontale en bas
    const legendWidth = 240;
    const legendHeight = 10;
    const legendX = width - legendWidth;
    const legendY = height + 24;

    const legendG = g.append('g').attr('transform', `translate(${legendX}, ${legendY})`);

    const defs = svg.append('defs');
    const linearGradient = defs
      .append('linearGradient')
      .attr('id', 'd3-heatmap-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    linearGradient.append('stop').attr('offset', '0%').attr('stop-color', '#10b981');
    linearGradient.append('stop').attr('offset', '30%').attr('stop-color', '#84cc16');
    linearGradient.append('stop').attr('offset', '60%').attr('stop-color', '#f59e0b');
    linearGradient.append('stop').attr('offset', '85%').attr('stop-color', '#ef4444');
    linearGradient.append('stop').attr('offset', '100%').attr('stop-color', '#991b1b');

    legendG
      .append('rect')
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .attr('rx', 4)
      .style('fill', 'url(#d3-heatmap-gradient)');

    legendG
      .append('text')
      .attr('x', 0)
      .attr('y', legendHeight + 12)
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .style('fill', '#64748b')
      .text('Faible (1)');

    legendG
      .append('text')
      .attr('x', legendWidth / 2)
      .attr('y', legendHeight + 12)
      .attr('text-anchor', 'middle')
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .style('fill', '#64748b')
      .text('Moyen (12)');

    legendG
      .append('text')
      .attr('x', legendWidth)
      .attr('y', legendHeight + 12)
      .attr('text-anchor', 'end')
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .style('fill', '#dc2626')
      .text('Critique (25)');
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-500/10 text-rose-700 rounded-xl border border-rose-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-slate-900">
                Heatmap Visuelle des Risques de Conformité (Moteur D3.js)
              </h3>
              <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-900 px-2 py-0.5 rounded-full">
                D3.js Data Driven
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Cartographie matricielle dynamique des zones de non-conformité par région administrative (8 DREN) et domaine ministériel
            </p>
          </div>
        </div>

        {/* Filtres et Sélecteurs */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            className="p-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 bg-white"
          >
            <option value="TOUS">Toutes les Régions (8)</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={filterCriticite}
            onChange={(e) => setFilterCriticite(e.target.value)}
            className="p-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 bg-white"
          >
            <option value="TOUS">Toutes Criticité</option>
            <option value="CRITIQUE">Critique (Score &ge; 15)</option>
            <option value="ELEVE">Élevé (10 - 14)</option>
            <option value="MOYEN">Moyen (6 - 9)</option>
            <option value="FAIBLE">Faible (&le; 5)</option>
          </select>
        </div>
      </div>

      {/* Cartes d'indicateurs rapides de conformité */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
          <span className="text-[10px] uppercase font-bold text-rose-900">Zones Critiques Détectées</span>
          <div className="text-2xl font-black text-rose-950 mt-0.5 tabular-nums">{totalRisquesCritiques}</div>
          <span className="text-[10px] text-rose-700 font-semibold">Tillabéri, Diffa & Maradi en alerte</span>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
          <span className="text-[10px] uppercase font-bold text-amber-900">Risques Élevés en Surveillance</span>
          <div className="text-2xl font-black text-amber-950 mt-0.5 tabular-nums">{totalRisquesEleves}</div>
          <span className="text-[10px] text-amber-700 font-semibold">Plans de mitigation en cours</span>
        </div>

        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <span className="text-[10px] uppercase font-bold text-emerald-900">Taux Moyen de Conformité</span>
          <div className="text-2xl font-black text-emerald-950 mt-0.5 tabular-nums">{moyenneConformite}%</div>
          <span className="text-[10px] text-emerald-700 font-semibold">Base auditable 2025-2026</span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-700">Région Modèle</span>
          <div className="text-2xl font-black text-slate-900 mt-0.5">Niamey</div>
          <span className="text-[10px] text-emerald-700 font-semibold">96.3% conformité globale</span>
        </div>
      </div>

      {/* Conteneur SVG pour le graphique D3.js */}
      <div className="overflow-x-auto bg-slate-50/50 p-4 rounded-xl border border-slate-200">
        <div className="min-w-[880px] flex justify-center">
          <svg ref={svgRef} width="880" height="460" className="overflow-visible" />
        </div>
      </div>

      {/* Panneau de détails lorsqu'une cellule de la heatmap est sélectionnée */}
      {selectedCell && (
        <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl shadow-lg border border-slate-700 space-y-3 animate-in fade-in text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-white text-sm">
                Focus Régional : {selectedCell.region} · {selectedCell.domaine}
              </span>
              <span
                className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full font-mono ${
                  selectedCell.niveau === 'CRITIQUE'
                    ? 'bg-rose-500 text-white'
                    : selectedCell.niveau === 'ELEVE'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-emerald-500 text-white'
                }`}
              >
                {selectedCell.niveau} (Score: {selectedCell.score}/25)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="text-slate-400 hover:text-white font-bold"
            >
              Fermer Focus
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
              <span className="text-slate-400 block text-[10px]">Anomalie Critique Identifiée :</span>
              <strong className="text-rose-300 mt-0.5 block">{selectedCell.anomaliePrincipale}</strong>
            </div>

            <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
              <span className="text-slate-400 block text-[10px]">Mesure de Mitigation Recommandée :</span>
              <strong className="text-amber-300 mt-0.5 block">{selectedCell.actionRecommandee}</strong>
            </div>

            <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
              <span className="text-slate-400 block text-[10px]">Indicateurs Associés :</span>
              <div className="flex items-center justify-between mt-1 text-slate-200">
                <span>Incidents : <strong>{selectedCell.incidentsCount}</strong></span>
                <span>Conformité : <strong className="text-emerald-400">{selectedCell.tauxConformitePct}%</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
