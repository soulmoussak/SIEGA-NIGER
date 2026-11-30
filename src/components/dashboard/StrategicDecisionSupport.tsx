/**
 * StrategicDecisionSupport.tsx
 * Composant de Support à la Décision Stratégique & Pilotage Transversal
 * Spécialement calibré pour les Tableaux de Bord Ministériels (Cabinet MEN, Secrétariat Général)
 * et Présidentiels (Présidence de la République / Conseil National / Primature).
 *
 * Consolide et agrège en temps réel les indicateurs clés multi-sectoriels :
 * 1. Accès & Équité Éducative (TBS, Parité Fille/Garçon, Rétention, Crises)
 * 2. Disponibilité & Sécurité des Infrastructures (Plan Zéro Paillote, Eau/WASH, Solaire)
 * 3. Taux d'Exécution & Efficience Budgétaire (LOLF Prog 021/022/023, Bailleurs PTF)
 * 4. Qualité des Ressources Humaines & Encadrement Pédagogique
 */

import React, { useState, useMemo } from 'react';
import {
  Crown,
  Building2,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Target,
  DollarSign,
  Users,
  Layers,
  Award,
  Sparkles,
  Sliders,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe2,
  PieChart as LucidePie,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Compass,
  FileText,
  RotateCcw,
  Check,
  Send,
  Flag
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export interface StrategicDecisionSupportProps {
  currentUser: SIGEAUser;
  defaultMode?: 'PRESIDENTIAL' | 'MINISTERIAL';
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
  className?: string;
}

export interface StrategicKpiItem {
  id: string;
  category: 'ACCESS' | 'INFRASTRUCTURE' | 'BUDGET' | 'STAFF';
  label: string;
  shortLabel: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  trend: 'UP' | 'DOWN' | 'STABLE';
  status: 'OPTIMAL' | 'VIGILANCE' | 'CRITICAL';
  baseline: number;
  presidentialPriority: boolean;
  ministerialNote: string;
}

export interface StrategicDecisionArbitrage {
  id: string;
  title: string;
  entity: string;
  budgetImpactFcfa: number;
  kpiImpacted: string;
  urgencyLevel: 'HAUTE' | 'TRES_HAUTE' | 'VITALE';
  status: 'EN_ATTENTE_ARBITRAGE' | 'VALIDE_CABINET' | 'TRANSMIS_CONSEIL_MINISTRES';
  deadline: string;
  recommandation: string;
}

export const StrategicDecisionSupport: React.FC<StrategicDecisionSupportProps> = ({
  currentUser,
  defaultMode = 'PRESIDENTIAL',
  activeSubModule,
  onNavigateToModule,
  className = ''
}) => {
  const { theme } = useSahelianTheme();

  // Mode Exécutif : Présidentiel (macro-stratégique) vs Ministériel (opérationnel-sectoriel)
  const [executiveMode, setExecutiveMode] = useState<'PRESIDENTIAL' | 'MINISTERIAL'>(defaultMode);
  const [selectedPillar, setSelectedPillar] = useState<'ALL' | 'ACCESS' | 'INFRASTRUCTURE' | 'BUDGET' | 'STAFF'>('ALL');
  const [activeTab, setActiveTab] = useState<'SCORECARD' | 'REGIONAL_RADAR' | 'ARBITRAGES' | 'SIMULATOR'>('SCORECARD');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showNewArbitrageModal, setShowNewArbitrageModal] = useState(false);
  const [newArbForm, setNewArbForm] = useState({
    title: '',
    entity: currentUser ? `${currentUser.prenom} ${currentUser.nom} (${currentUser.structureNom})` : 'Cabinet MEN / SG',
    budgetImpactFcfa: 500000000,
    kpiImpacted: 'TBS Primaire (+2.1%)',
    urgencyLevel: 'HAUTE' as StrategicDecisionArbitrage['urgencyLevel'],
    deadline: 'Sous 7 jours',
    recommandation: ''
  });
  const [showNewKpiModal, setShowNewKpiModal] = useState(false);
  const [newKpiForm, setNewKpiForm] = useState({
    category: 'ACCESS' as StrategicKpiItem['category'],
    label: '',
    currentValue: 70,
    targetValue: 85,
    unit: '%',
    ministerialNote: ''
  });

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'strat_scorecard') setActiveTab('SCORECARD');
    else if (activeSubModule === 'strat_radar') setActiveTab('REGIONAL_RADAR');
    else if (activeSubModule === 'strat_arbitrages') setActiveTab('ARBITRAGES');
    else if (activeSubModule === 'strat_simulator') setActiveTab('SIMULATOR');
  }, [activeSubModule]);

  // Indicateurs transversaux consolidés
  const [kpiList, setKpiList] = useState<StrategicKpiItem[]>([
    // AXE 1 : ACCÈS & ÉQUITÉ
    {
      id: 'kpi-tbs-primaire',
      category: 'ACCESS',
      label: 'Taux Brut de Scolarisation (TBS) Primaire National',
      shortLabel: 'TBS Primaire',
      currentValue: 74.8,
      targetValue: 82.0,
      baseline: 69.2,
      unit: '%',
      trend: 'UP',
      status: 'VIGILANCE',
      presidentialPriority: true,
      ministerialNote: 'Progression tirée par les zones sécurisées de Dosso et Niamey. Retard persistant dans certaines communes de Tillabéri.'
    },
    {
      id: 'kpi-parite-filles',
      category: 'ACCESS',
      label: 'Indice de Parité Filles/Garçons (Cycle Primaire & Collège)',
      shortLabel: 'Parité Genre (IPG)',
      currentValue: 0.88,
      targetValue: 0.95,
      baseline: 0.81,
      unit: 'ratio',
      trend: 'UP',
      status: 'OPTIMAL',
      presidentialPriority: true,
      ministerialNote: 'Impact mesurable des transferts monétaires PEEF et de la gratuité ciblée des fournitures pour les jeunes filles.'
    },
    {
      id: 'kpi-retention-cm2',
      category: 'ACCESS',
      label: 'Taux d’Achèvement & Rétention au CM2',
      shortLabel: 'Rétention CM2',
      currentValue: 64.2,
      targetValue: 72.0,
      baseline: 58.0,
      unit: '%',
      trend: 'UP',
      status: 'VIGILANCE',
      presidentialPriority: false,
      ministerialNote: 'Érosion en milieu pastoral pendant la transhumance. Nécessite l’extension des écoles passerelles.'
    },
    // AXE 2 : INFRASTRUCTURES & SÉCURITÉ
    {
      id: 'kpi-zero-paillote',
      category: 'INFRASTRUCTURE',
      label: 'Remplacement des Classes en Paillote (Plan National Zéro Paillote)',
      shortLabel: 'Éradication Paillotes',
      currentValue: 46.5,
      targetValue: 70.0,
      baseline: 28.0,
      unit: '%',
      trend: 'UP',
      status: 'CRITICAL',
      presidentialPriority: true,
      ministerialNote: '36 000 salles cibles. Accélération urgente requise à Maradi et Zinder avant les prochaines saisons des pluies.'
    },
    {
      id: 'kpi-wash-eau',
      category: 'INFRASTRUCTURE',
      label: 'Établissements avec Point d’Eau Potable & Latrines Séparées (WASH)',
      shortLabel: 'Couverture Eau & WASH',
      currentValue: 56.4,
      targetValue: 75.0,
      baseline: 42.1,
      unit: '%',
      trend: 'UP',
      status: 'VIGILANCE',
      presidentialPriority: true,
      ministerialNote: 'Partenariats UNICEF & AFD actifs sur 940 forages récents. Forte corrélation avec la scolarisation des filles.'
    },
    {
      id: 'kpi-electrification-solaire',
      category: 'INFRASTRUCTURE',
      label: 'Raccordement Électrique Solaire & Hubs Numériques',
      shortLabel: 'Électrification Solaire',
      currentValue: 34.2,
      targetValue: 50.0,
      baseline: 18.5,
      unit: '%',
      trend: 'UP',
      status: 'VIGILANCE',
      presidentialPriority: false,
      ministerialNote: 'Indispensable pour le fonctionnement des tablettes MDM et la synchronisation offline SIGEA.'
    },
    // AXE 3 : EXÉCUTION BUDGÉTAIRE
    {
      id: 'kpi-budget-execution',
      category: 'BUDGET',
      label: 'Taux d’Exécution Budgétaire Global MEN (LOLF Prog 021, 022, 023)',
      shortLabel: 'Exécution Budget MEN',
      currentValue: 83.6,
      targetValue: 90.0,
      baseline: 71.4,
      unit: '%',
      trend: 'UP',
      status: 'OPTIMAL',
      presidentialPriority: true,
      ministerialNote: 'Engagements DAF conformes au calendrier trimestriel. Ordonnancements Trésor à surveiller en fin de trimestre.'
    },
    {
      id: 'kpi-budget-part-pib',
      category: 'BUDGET',
      label: 'Part de l’Éducation Nationale dans le Budget Général de l’État',
      shortLabel: 'Part Budget National',
      currentValue: 21.4,
      targetValue: 22.0,
      baseline: 19.8,
      unit: '%',
      trend: 'STABLE',
      status: 'OPTIMAL',
      presidentialPriority: true,
      ministerialNote: 'Conforme aux engagements d’Incheon et recommandations UNESCO (minimum 20% requis).'
    },
    {
      id: 'kpi-absorption-ptf',
      category: 'BUDGET',
      label: 'Taux d’Absorption des Financements Extérieurs & Bailleurs PTF',
      shortLabel: 'Absorption Fonds PTF',
      currentValue: 73.1,
      targetValue: 85.0,
      baseline: 59.0,
      unit: '%',
      trend: 'UP',
      status: 'VIGILANCE',
      presidentialPriority: false,
      ministerialNote: 'Déblocage conditionnel de la tranche 3 Banque Mondiale / AFD en cours de finalisation fiduciaire.'
    },
    // AXE 4 : RESSOURCES HUMAINES & ENCADREMENT
    {
      id: 'kpi-ratio-eleve-maitre',
      category: 'STAFF',
      label: 'Ratio Élèves / Enseignant Qualifié (Moyenne Nationale Primaire)',
      shortLabel: 'Ratio Élèves / Maître',
      currentValue: 39,
      targetValue: 35,
      baseline: 47,
      unit: 'élèves/ens.',
      trend: 'DOWN',
      status: 'OPTIMAL',
      presidentialPriority: true,
      ministerialNote: 'Recrutement spécial et déploiement de 4 800 contractuels ayant réduit la surcharge des classes rurales.'
    },
    {
      id: 'kpi-couverture-postes',
      category: 'STAFF',
      label: 'Couverture des Postes Vacants & Équité Territoriale (Rural vs Urbain)',
      shortLabel: 'Couverture Postes Vacants',
      currentValue: 91.8,
      targetValue: 96.0,
      baseline: 82.5,
      unit: '%',
      trend: 'UP',
      status: 'OPTIMAL',
      presidentialPriority: false,
      ministerialNote: 'Système d’incitation aux zones reculées et biométrie SIGEA ayant résorbé l’absentéisme non justifié.'
    }
  ]);

  // Arbitrages décisionnels en attente
  const [arbitrages, setArbitrages] = useState<StrategicDecisionArbitrage[]>([
    {
      id: 'ARB-2026-001',
      title: 'Allocation d’Urgence pour le Plan Zéro Paillote (DREN Maradi & Zinder)',
      entity: 'Cabinet du Ministre / DAF / DEP',
      budgetImpactFcfa: 4500000000,
      kpiImpacted: 'Remplacement des Classes en Paillote (+8.5%)',
      urgencyLevel: 'VITALE',
      status: 'EN_ATTENTE_ARBITRAGE',
      deadline: 'Sous 72 heures',
      recommandation: 'Valider le redéploiement de crédits non consommés sur le Programme 022 pour contractualiser 600 modules préfabriqués ignifugés.'
    },
    {
      id: 'ARB-2026-002',
      title: 'Approbation du Déploiement Conjoint MEN-PAM Cantines Scolaires en Zone Pastorale',
      entity: 'Cabinet / Direction de la Vie Scolaire / PAM',
      budgetImpactFcfa: 1850000000,
      kpiImpacted: 'Rétention CM2 & Parité Fille/Garçon (+4.2%)',
      urgencyLevel: 'TRES_HAUTE',
      status: 'EN_ATTENTE_ARBITRAGE',
      deadline: 'Avant fin du mois',
      recommandation: 'Valider le protocole d’approvisionnement en circuits courts pour 320 nouvelles écoles de Tahoua, Tillabéri et Diffa.'
    },
    {
      id: 'ARB-2026-003',
      title: 'Validation de la Grille Spécifique des Enseignants de Sciences en Collèges de Proximité',
      entity: 'Cabinet / DRH / Ministère de la Fonction Publique',
      budgetImpactFcfa: 2400000000,
      kpiImpacted: 'Couverture Postes Vacants & Qualité Pédagogique',
      urgencyLevel: 'HAUTE',
      status: 'VALIDE_CABINET',
      deadline: 'Conseil des Ministres du jeudi',
      recommandation: 'Transmettre le projet de décret au Secrétariat Général du Gouvernement pour adoption en Conseil des Ministres.'
    }
  ]);

  // Données régionales consolidées pour le Radar et la comparaison
  const regionalPerformanceData = [
    { region: 'Niamey', acces: 92, infrastructure: 78, budget: 89, rh: 94, global: 88.2 },
    { region: 'Dosso', acces: 81, infrastructure: 64, budget: 85, rh: 87, global: 79.2 },
    { region: 'Tahoua', acces: 73, infrastructure: 52, budget: 82, rh: 83, global: 72.5 },
    { region: 'Maradi', acces: 71, infrastructure: 44, budget: 80, rh: 81, global: 69.0 },
    { region: 'Zinder', acces: 69, infrastructure: 41, budget: 81, rh: 79, global: 67.5 },
    { region: 'Tillabéri', acces: 66, infrastructure: 48, budget: 86, rh: 76, global: 69.0 },
    { region: 'Diffa', acces: 68, infrastructure: 56, budget: 88, rh: 78, global: 72.5 },
    { region: 'Agadez', acces: 84, infrastructure: 62, budget: 84, rh: 89, global: 79.7 }
  ];

  // Données radar multi-axes
  const radarData = [
    { axis: 'TBS Primaire', national: 75, cible: 85, presidential: 90 },
    { axis: 'Parité Filles', national: 88, cible: 95, presidential: 95 },
    { axis: 'Zéro Paillote', national: 47, cible: 70, presidential: 85 },
    { axis: 'Eau & WASH', national: 56, cible: 75, presidential: 80 },
    { axis: 'Exécution Budget', national: 84, cible: 90, presidential: 95 },
    { axis: 'Encadrement RH', national: 78, cible: 85, presidential: 88 }
  ];

  // Évolution historique sur 5 ans des 3 grands piliers
  const historicTrendsData = [
    { annee: '2022', acces: 66.8, infrastructure: 24.5, budget: 68.2 },
    { annee: '2023', acces: 69.4, infrastructure: 31.0, budget: 74.0 },
    { annee: '2024', acces: 71.8, infrastructure: 37.8, budget: 78.5 },
    { annee: '2025', acces: 73.5, infrastructure: 42.1, budget: 81.0 },
    { annee: '2026', acces: 74.8, infrastructure: 46.5, budget: 83.6 }
  ];

  // Simulateur de scénarios stratégiques croisés (What-If)
  const [simBudgetBoostPct, setSimBudgetBoostPct] = useState<number>(5);
  const [simPailloteReplaceCount, setSimPailloteReplaceCount] = useState<number>(1500);
  const [simBoursesFillesCount, setSimBoursesFillesCount] = useState<number>(75000);

  // Calcul dynamique des impacts simulés
  const simulatedResults = useMemo(() => {
    // Calcul impact TBS
    const tbsImpact = (simBudgetBoostPct * 0.35) + (simBoursesFillesCount / 30000) * 0.45;
    const projectedTbs = Math.min(100, Number((74.8 + tbsImpact).toFixed(1)));

    // Calcul impact Zéro Paillote
    const pailloteGainPct = (simPailloteReplaceCount / 36000) * 100;
    const projectedPaillote = Math.min(100, Number((46.5 + pailloteGainPct).toFixed(1)));

    // Calcul parité genre
    const pariteGain = (simBoursesFillesCount / 100000) * 0.04;
    const projectedParite = Math.min(1.0, Number((0.88 + pariteGain).toFixed(2)));

    // Coût estimé en Milliards FCFA
    const coutSimuleMilliards = Number((
      (simBudgetBoostPct * 4.2) + 
      (simPailloteReplaceCount * 0.0075) + 
      (simBoursesFillesCount * 0.000035)
    ).toFixed(2));

    return {
      projectedTbs,
      tbsDelta: Number((projectedTbs - 74.8).toFixed(1)),
      projectedPaillote,
      pailloteDelta: Number((projectedPaillote - 46.5).toFixed(1)),
      projectedParite,
      pariteDelta: Number((projectedParite - 0.88).toFixed(2)),
      coutSimuleMilliards
    };
  }, [simBudgetBoostPct, simPailloteReplaceCount, simBoursesFillesCount]);

  // Filtrage des indicateurs
  const filteredKpis = useMemo(() => {
    return kpiList.filter(kpi => {
      if (executiveMode === 'PRESIDENTIAL' && !kpi.presidentialPriority) return false;
      if (selectedPillar !== 'ALL' && kpi.category !== selectedPillar) return false;
      return true;
    });
  }, [kpiList, executiveMode, selectedPillar]);

  // Action d'arbitrage
  const handleValiderArbitrage = (id: string, newStatus: StrategicDecisionArbitrage['status']) => {
    setArbitrages(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    const statusLabel = newStatus === 'VALIDE_CABINET' 
      ? 'Arbitrage validé par le Cabinet du Ministre.' 
      : 'Dossier transmis au Secrétariat Général du Gouvernement pour le Conseil des Ministres.';
    setToastMessage(statusLabel);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Export PDF Officiel Haute Sécurité
  const handleExportPdfBriefing = async () => {
    setIsExportingPdf(true);
    try {
      await MinisterialPdfSecurityService.generateSecurePdf({
        titre: executiveMode === 'PRESIDENTIAL' 
          ? "NOTE DE CADRAGE STRATÉGIQUE PRÉSIDENTIELLE - TABLEAU DE BORD DE L'ÉDUCATION"
          : "SYNTHÈSE EXÉCUTIVE MINISTÉRIELLE DES KPI MULTI-SECTORIELS",
        referenceActe: `NOTE-STRAT-PRN-MEN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        dateEmission: new Date().toLocaleDateString('fr-FR'),
        signataireNom: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Cabinet du Ministre',
        signataireTitre: currentUser.roleLibelle || 'Secrétaire Général / Directeur de Cabinet',
        entiteEmettrice: "Cabinet du Ministre de l'Éducation Nationale",
        classificationNiveau: 'OFFICIEL_CABINET',
        destinataires: [
          executiveMode === 'PRESIDENTIAL' 
            ? "Son Excellence Monsieur le Président du Conseil National pour la Sauvegarde de la Patrie, Chef de l'État"
            : "Monsieur le Ministre de l'Éducation Nationale, de l'Alphabétisation et de la Promotion des Langues Nationales"
        ],
        resumeContenu: `RÉSUMÉ EXÉCUTIF DES 3 GRANDES PRIORITÉS RÉPUBLICAINES :
1. Accès & Rétention Éducative : TBS National établi à 74.8% avec un Indice de Parité Fille/Garçon en nette amélioration à 0.88.
2. Plan National Zéro Paillote : 46.5% d'éradication consolidée avec un besoin urgent d'accélération dans les régions de Maradi et Zinder.
3. Exécution Budgétaire & Fiscale : Taux d'exécution global MEN de 83.6%, respectant la cible minimale de 20% du budget général de l'État (réalisé à 21.4%).

DÉCISIONS ET ARBITRAGES STRATÉGIQUES RECOMMANDÉS :
- Engagement prioritaire de 4.5 Milliards FCFA sur les infrastructures d'urgence.
- Approbation du protocole cantines en circuits courts pour les 320 écoles de zones pastorales et vulnérables.`
      });
      setToastMessage("Note de cadrage stratégique officielle générée et téléchargée avec succès (certifiée WORM SHA-256).");
    } catch (err) {
      console.error("Erreur génération PDF:", err);
      setToastMessage("Erreur lors de la génération du document PDF.");
    } finally {
      setIsExportingPdf(false);
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs font-semibold">{toastMessage}</p>
        </div>
      )}

      {/* BANNIÈRE STRATÉGIQUE RÉPUBLICAINE */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Décoration d'arrière-plan */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                Cellule de Décision Stratégique & Prospective
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                RÉPUBLIQUE DU NIGER · SIGEA CENTRAL
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                CONSOLIDATION TEMPS RÉEL (8 RÉGIONS)
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <Compass className="w-8 h-8 text-emerald-400 shrink-0" />
              Support à la Décision Stratégique (Cabinets Exécutifs)
            </h1>

            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Agrégation macro-sectorielle de haute précision conçue pour le <strong>Président de la République</strong>, le <strong>Premier Ministre</strong> et le <strong>Ministre de l’Éducation Nationale</strong>. Corrélation directe entre Accès scolaire, Zéro Paillote, Exécution Budgétaire et Déploiement Enseignant.
            </p>
          </div>

          {/* SÉLECTEUR DE MODE & ACTIONS */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Bascule Mode Présidentiel / Ministériel */}
            <div className="bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700/80 flex items-center gap-1 shadow-inner">
              <button
                onClick={() => setExecutiveMode('PRESIDENTIAL')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                  executiveMode === 'PRESIDENTIAL'
                    ? 'bg-amber-500 text-slate-950 shadow-md scale-100'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Afficher les KPI macro-stratégiques pour la Présidence / Primature"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Mode Présidentiel</span>
              </button>

              <button
                onClick={() => setExecutiveMode('MINISTERIAL')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                  executiveMode === 'MINISTERIAL'
                    ? 'bg-emerald-600 text-white shadow-md scale-100'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Afficher l'ensemble des KPI sectoriels pour le Cabinet du Ministre & SG"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Mode Ministériel</span>
              </button>
            </div>

            {/* Bouton Export Briefing */}
            <button
              onClick={handleExportPdfBriefing}
              disabled={isExportingPdf}
              className="px-4 py-2.5 rounded-2xl text-xs font-black bg-white hover:bg-slate-100 text-slate-950 flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>{isExportingPdf ? 'Génération...' : 'Note de Cadrage PDF'}</span>
            </button>
          </div>
        </div>

        {/* 4 GRANDES STATISTIQUES MACRO EN VUE SYNTHÉTIQUE */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-3.5 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Users className="w-3 h-3 text-emerald-400" />
              Accès Scolaire Global
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-white">74.8%</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +1.3%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">TBS Primaire · Cible 2026 : 82%</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-3.5 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-amber-400" />
              Zéro Paillote National
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-amber-300">46.5%</span>
              <span className="text-xs font-bold text-amber-400 flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +4.4%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Classes éradiquées · 16 740 / 36k</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-3.5 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-teal-400" />
              Exécution Budgétaire
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-white">83.6%</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +2.6%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Lignes LOLF · 21.4% budget État</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-3.5 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-rose-400" />
              Arbitrages En Attente
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-rose-400">
                {arbitrages.filter(a => a.status === 'EN_ATTENTE_ARBITRAGE').length}
              </span>
              <span className="text-xs font-bold text-rose-300 bg-rose-950/80 px-1.5 py-0.5 rounded">
                Urgences
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Décisions d'impact budgétaire</p>
          </div>
        </div>
      </div>

      {/* NAVIGATION INTERNE DES ONGLETS STRATÉGIQUES */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 max-w-full">
          <button
            onClick={() => setActiveTab('SCORECARD')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'SCORECARD'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Target className="w-4 h-4 text-emerald-600" />
            <span>Tableau de Bord des KPI Croisés</span>
          </button>

          <button
            onClick={() => setActiveTab('REGIONAL_RADAR')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'REGIONAL_RADAR'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Globe2 className="w-4 h-4 text-teal-600" />
            <span>Radar & Disparités Régionales (8 Régions)</span>
          </button>

          <button
            onClick={() => setActiveTab('ARBITRAGES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'ARBITRAGES'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Matrice d'Arbitrages Décisionnels</span>
            {arbitrages.filter(a => a.status === 'EN_ATTENTE_ARBITRAGE').length > 0 && (
              <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-bold">
                {arbitrages.filter(a => a.status === 'EN_ATTENTE_ARBITRAGE').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('SIMULATOR')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'SIMULATOR'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>Simulateur d'Impact Stratégique (What-If)</span>
          </button>
        </div>

        {/* Filtre par Pilier quand on est sur le Scorecard */}
        {activeTab === 'SCORECARD' && (
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-bold text-slate-500 mr-1 hidden sm:inline">Pilier :</span>
            {(['ALL', 'ACCESS', 'INFRASTRUCTURE', 'BUDGET', 'STAFF'] as const).map(p => (
              <button
                key={p}
                onClick={() => setSelectedPillar(p)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  selectedPillar === p
                    ? 'bg-emerald-100 text-emerald-900 font-black'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p === 'ALL' && 'Tous'}
                {p === 'ACCESS' && 'Accès'}
                {p === 'INFRASTRUCTURE' && 'Infrastructures'}
                {p === 'BUDGET' && 'Budget'}
                {p === 'STAFF' && 'Ressources H.'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ONGLET 1 : SCORECARD DES KPI CROISÉS */}
      {activeTab === 'SCORECARD' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              {filteredKpis.length} indicateur(s) stratégique(s) consolidé(s)
            </span>
            <button
              type="button"
              onClick={() => setShowNewKpiModal(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              + Enregistrer un Indicateur Stratégique
            </button>
          </div>

          {/* Grille des KPI */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredKpis.map(kpi => {
              const progressPct = Math.min(100, Math.round((kpi.currentValue / kpi.targetValue) * 100));
              return (
                <div
                  key={kpi.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        kpi.category === 'ACCESS' ? 'bg-blue-100 text-blue-800' :
                        kpi.category === 'INFRASTRUCTURE' ? 'bg-amber-100 text-amber-800' :
                        kpi.category === 'BUDGET' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {kpi.category === 'ACCESS' && 'Accès & Équité'}
                        {kpi.category === 'INFRASTRUCTURE' && 'Infrastructures'}
                        {kpi.category === 'BUDGET' && 'Budget & LOLF'}
                        {kpi.category === 'STAFF' && 'Ressources Humaines'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {kpi.presidentialPriority && (
                          <span className="text-[10px] font-black bg-amber-500/20 text-amber-800 px-2 py-0.5 rounded-md flex items-center gap-1 border border-amber-300">
                            <Crown className="w-2.5 h-2.5 text-amber-600" />
                            Présidence
                          </span>
                        )}
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          kpi.status === 'OPTIMAL' ? 'bg-emerald-500' :
                          kpi.status === 'VIGILANCE' ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'
                        }`} title={`Statut : ${kpi.status}`} />
                      </div>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm leading-snug">
                      {kpi.label}
                    </h3>

                    <div className="flex items-baseline justify-between mt-4">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-black text-slate-900">
                          {kpi.currentValue}
                        </span>
                        <span className="text-xs font-bold text-slate-500">{kpi.unit}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-semibold">Cible Ministérielle</span>
                        <span className="text-xs font-bold text-slate-700">
                          {kpi.targetValue} {kpi.unit}
                        </span>
                      </div>
                    </div>

                    {/* Barre de progression */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
                        <span>Taux d’atteinte cible</span>
                        <span className="font-bold text-slate-800">{progressPct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            progressPct >= 90 ? 'bg-emerald-500' :
                            progressPct >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Note ministérielle explicative */}
                  <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50/70 -mx-5 -mb-5 p-4 rounded-b-2xl">
                    <p className="text-[11px] text-slate-600 leading-relaxed italic">
                      « {kpi.ministerialNote} »
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Graphique d'évolution historique des 3 Piliers */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  Trajectoire Multi-Annuelle des Piliers Stratégiques (2022 - 2026)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparaison dynamique entre Accès, Zéro Paillote et Exécution Budgétaire
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-blue-600">
                  <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> TBS Accès
                </span>
                <span className="flex items-center gap-1.5 text-amber-600">
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Zéro Paillote
                </span>
                <span className="flex items-center gap-1.5 text-emerald-600">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" /> Exécution Budget
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historicTrendsData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAcces" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPaillote" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="annee" stroke="#64748b" tick={{ fontSize: 12, fontWeight: 600 }} />
                  <YAxis unit="%" stroke="#64748b" domain={[20, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff' }}
                    formatter={(val: any) => [`${val}%`, '']}
                  />
                  <Area type="monotone" dataKey="acces" name="Accès Éducatif (TBS)" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorAcces)" />
                  <Area type="monotone" dataKey="infrastructure" name="Plan Zéro Paillote" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorPaillote)" />
                  <Area type="monotone" dataKey="budget" name="Exécution Budgétaire" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#colorBudget)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : RADAR & DISPARITÉS RÉGIONALES */}
      {activeTab === 'REGIONAL_RADAR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Radar Global */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-teal-600" />
                Radar d’Équilibre Sectoriel National
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Confrontation entre la Réalisation Actuelle et les Cibles Présidentielles
              </p>
            </div>

            <div className="h-80 w-full my-3">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="axis" stroke="#475569" tick={{ fontSize: 11, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" tick={{ fontSize: 9 }} />
                  <Radar name="Réalisation Actuelle" dataKey="national" stroke="#059669" fill="#10b981" fillOpacity={0.4} strokeWidth={2} />
                  <Radar name="Cible Présidentielle" dataKey="presidential" stroke="#f59e0b" fill="#fbbf24" fillOpacity={0.15} strokeWidth={2} strokeDasharray="4 4" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '0.75rem', color: '#fff' }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200">
              <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Diagnostic Transversal Synthétique
              </span>
              <p className="text-[11px] text-emerald-800 mt-1 leading-relaxed">
                Le point de tension stratégique majeur réside dans la vitesse de construction du Plan Zéro Paillote (47% réalisé vs 85% cible). Le volet budgétaire (84%) et la parité filles (88%) affichent une dynamique favorable.
              </p>
            </div>
          </div>

          {/* Classement & Barres Régionales */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-emerald-600" />
                  Indice de Performance Stratégique par Région (DREN)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Moyenne pondérée des 4 composantes (Accès, Infrastructures, Budget, Personnel)
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                8 Régions
              </span>
            </div>

            <div className="space-y-3.5">
              {regionalPerformanceData.sort((a, b) => b.global - a.global).map((reg, idx) => (
                <div key={reg.region} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center ${
                        idx === 0 ? 'bg-amber-400 text-slate-950 font-black' :
                        idx === 1 ? 'bg-slate-300 text-slate-800' :
                        idx === 2 ? 'bg-amber-700/60 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        #{idx + 1}
                      </span>
                      <span className="font-bold text-sm text-slate-900">{reg.region}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 hidden sm:inline">Score Consolidé :</span>
                      <span className={`text-sm font-black px-2.5 py-0.5 rounded-lg ${
                        reg.global >= 80 ? 'bg-emerald-100 text-emerald-800' :
                        reg.global >= 70 ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {reg.global}%
                      </span>
                    </div>
                  </div>

                  {/* Sous-barres d'axes */}
                  <div className="grid grid-cols-4 gap-2 text-[10px] text-slate-500 pt-1">
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>Accès</span>
                        <span className="font-bold text-slate-700">{reg.acces}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${reg.acces}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>Infras</span>
                        <span className="font-bold text-slate-700">{reg.infrastructure}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${reg.infrastructure}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>Budget</span>
                        <span className="font-bold text-slate-700">{reg.budget}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${reg.budget}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>Personnel</span>
                        <span className="font-bold text-slate-700">{reg.rh}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 rounded-full" style={{ width: `${reg.rh}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : MATRICE D'ARBITRAGES DÉCISIONNELS */}
      {activeTab === 'ARBITRAGES' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-900 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider">
                  Matrice d'Arbitrage Haute Priorité (Conseil de Cabinet / Présidence)
                </h4>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Ces dossiers requièrent une validation formelle pour engager les dépenses d'urgence et orienter les décisions gouvernementales.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowNewArbitrageModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              + Nouvel Arbitrage Cabinet
            </button>
          </div>

          <div className="space-y-4">
            {arbitrages.map(arb => (
              <div
                key={arb.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {arb.id}
                    </span>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                      arb.urgencyLevel === 'VITALE' ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse' :
                      arb.urgencyLevel === 'TRES_HAUTE' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      Urgence : {arb.urgencyLevel}
                    </span>
                    <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Échéance : {arb.deadline}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {arb.title}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-slate-50 p-2 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Impact Budgétaire</span>
                      <span className="font-mono font-black text-emerald-700">
                        {(arb.budgetImpactFcfa / 1000000).toLocaleString('fr-FR')} Millions FCFA
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Gain Cible KPI</span>
                      <span className="font-bold text-slate-800">
                        {arb.kpiImpacted}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 bg-amber-50/60 p-3 rounded-xl border border-amber-100 italic">
                    <strong>Recommandation du Cabinet :</strong> {arb.recommandation}
                  </p>
                </div>

                {/* Actions d'arbitrage */}
                <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 md:w-56">
                  {arb.status === 'EN_ATTENTE_ARBITRAGE' ? (
                    <>
                      <button
                        onClick={() => handleValiderArbitrage(arb.id, 'VALIDE_CABINET')}
                        className="w-full px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Valider en Cabinet</span>
                      </button>

                      <button
                        onClick={() => handleValiderArbitrage(arb.id, 'TRANSMIS_CONSEIL_MINISTRES')}
                        className="w-full px-4 py-2.5 rounded-xl text-xs font-black bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Send className="w-4 h-4 text-amber-400" />
                        <span>Transmettre au Conseil</span>
                      </button>
                    </>
                  ) : (
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                      <span className="text-xs font-bold text-emerald-900 block">
                        {arb.status === 'VALIDE_CABINET' ? 'Validé par le Cabinet' : 'Transmis au Conseil'}
                      </span>
                      <span className="text-[10px] text-emerald-700">En cours d’exécution</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 4 : SIMULATEUR D'IMPACT STRATÉGIQUE (WHAT-IF) */}
      {activeTab === 'SIMULATOR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Panneau des Curseurs de Simulation */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-600" />
                Paramètres de Simulation Stratégique (Scénario 2026-2027)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ajustez les leviers d'action pour modéliser instantanément leurs répercussions transversales.
              </p>
            </div>

            {/* Curseur 1 : Augmentation de l'Exécution Budgétaire */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-800 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  Accélération de l'Exécution Budgétaire MEN :
                </label>
                <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                  +{simBudgetBoostPct}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={simBudgetBoostPct}
                onChange={e => setSimBudgetBoostPct(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>0% (Statu quo 83.6%)</span>
                <span>+7% (Recommandé)</span>
                <span>+15% (Plafond maxi)</span>
              </div>
            </div>

            {/* Curseur 2 : Remplacement des classes en paillote */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-amber-600" />
                  Construction Accélérée de Classes Durables :
                </label>
                <span className="font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                  +{simPailloteReplaceCount.toLocaleString('fr-FR')} classes
                </span>
              </div>
              <input
                type="range"
                min="500"
                max="5000"
                step="250"
                value={simPailloteReplaceCount}
                onChange={e => setSimPailloteReplaceCount(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>+500 classes</span>
                <span>+2 500 (Objectif annuel)</span>
                <span>+5 000 (Scénario d'urgence)</span>
              </div>
            </div>

            {/* Curseur 3 : Bourses & Cantines Filles */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-blue-600" />
                  Kits de Rétention & Bourses Filles Déployés :
                </label>
                <span className="font-mono font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200">
                  +{simBoursesFillesCount.toLocaleString('fr-FR')} bénéficiaires
                </span>
              </div>
              <input
                type="range"
                min="20000"
                max="200000"
                step="10000"
                value={simBoursesFillesCount}
                onChange={e => setSimBoursesFillesCount(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>20 000 filles</span>
                <span>100 000 (Cible PEEF)</span>
                <span>200 000 (Universel)</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setSimBudgetBoostPct(5);
                  setSimPailloteReplaceCount(1500);
                  setSimBoursesFillesCount(75000);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser les paramètres aux valeurs de référence</span>
              </button>
            </div>
          </div>

          {/* Résultats Projetés */}
          <div className="lg:col-span-6 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Impacts Modélisés en Temps Réel
              </span>
              <h3 className="text-xl font-black text-white mt-0.5">
                Projections Stratégiques Estimées
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Nouveau TBS Projeté</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-black text-white">{simulatedResults.projectedTbs}%</span>
                  <span className="text-xs font-bold text-emerald-400 font-mono">
                    +{simulatedResults.tbsDelta}%
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">Réf actuelle : 74.8%</span>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Zéro Paillote Projeté</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-black text-amber-300">{simulatedResults.projectedPaillote}%</span>
                  <span className="text-xs font-bold text-amber-400 font-mono">
                    +{simulatedResults.pailloteDelta}%
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">Réf actuelle : 46.5%</span>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Indice Parité Projeté</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-black text-blue-300">{simulatedResults.projectedParite}</span>
                  <span className="text-xs font-bold text-blue-400 font-mono">
                    +{simulatedResults.pariteDelta}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">Réf actuelle : 0.88</span>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Coût Budgétaire Estimé</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-black text-emerald-400">
                    {simulatedResults.coutSimuleMilliards}
                  </span>
                  <span className="text-xs font-bold text-slate-300">Mds FCFA</span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">Financement État + PTF</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/30">
              <span className="text-xs font-bold text-emerald-300 block mb-1">
                Avis Prospectif du Secrétariat Général :
              </span>
              <p className="text-[11px] text-emerald-200 leading-relaxed">
                Ce scénario permettrait d'atteindre <strong>{simulatedResults.projectedTbs}%</strong> de TBS dès l’année scolaire suivante tout en sécurisant <strong>{simPailloteReplaceCount} salles en dur</strong> pour 75 000 élèves supplémentaires. L’impact budgétaire de {simulatedResults.coutSimuleMilliards} Milliards FCFA est absorbable via l’activation de la fenêtre concessionnelle Banque Mondiale / AFD.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nouvel Arbitrage Stratégique */}
      {showNewArbitrageModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <h3 className="text-base font-black text-slate-900">Soumettre un Dossier d'Arbitrage Exécutif</h3>
            <form
              onSubmit={e => {
                e.preventDefault();
                const created: StrategicDecisionArbitrage = {
                  id: `ARB-2026-0${arbitrages.length + 1}`,
                  title: newArbForm.title,
                  entity: newArbForm.entity,
                  budgetImpactFcfa: Number(newArbForm.budgetImpactFcfa),
                  kpiImpacted: newArbForm.kpiImpacted,
                  urgencyLevel: newArbForm.urgencyLevel,
                  status: 'EN_ATTENTE_ARBITRAGE',
                  deadline: newArbForm.deadline,
                  recommandation: newArbForm.recommandation
                };
                setArbitrages(prev => [created, ...prev]);
                setShowNewArbitrageModal(false);
                setNewArbForm({ ...newArbForm, title: '', recommandation: '' });
                setToastMessage(`Arbitrage ${created.id} ajouté au parapheur décisionnel.`);
                setTimeout(() => setToastMessage(null), 4000);
              }}
              className="space-y-3"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Objet de l'Arbitrage * :</label>
                <input
                  type="text"
                  required
                  value={newArbForm.title}
                  onChange={e => setNewArbForm({ ...newArbForm, title: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Acteur / Direction Porteur :</label>
                  <input
                    type="text"
                    required
                    value={newArbForm.entity}
                    onChange={e => setNewArbForm({ ...newArbForm, entity: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Impact Budgétaire (FCFA) :</label>
                  <input
                    type="number"
                    min={0}
                    value={newArbForm.budgetImpactFcfa}
                    onChange={e => setNewArbForm({ ...newArbForm, budgetImpactFcfa: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">KPI Impacté :</label>
                  <input
                    type="text"
                    value={newArbForm.kpiImpacted}
                    onChange={e => setNewArbForm({ ...newArbForm, kpiImpacted: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Urgence :</label>
                  <select
                    value={newArbForm.urgencyLevel}
                    onChange={e => setNewArbForm({ ...newArbForm, urgencyLevel: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="VITALE">Vitale</option>
                    <option value="TRES_HAUTE">Très Haute</option>
                    <option value="HAUTE">Haute</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Échéance :</label>
                  <input
                    type="text"
                    value={newArbForm.deadline}
                    onChange={e => setNewArbForm({ ...newArbForm, deadline: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Recommandation Technique * :</label>
                <textarea
                  rows={2}
                  required
                  value={newArbForm.recommandation}
                  onChange={e => setNewArbForm({ ...newArbForm, recommandation: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewArbitrageModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 font-bold">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">
                  Enregistrer l'Arbitrage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nouvel Indicateur Stratégique */}
      {showNewKpiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <h3 className="text-base font-black text-slate-900">Enregistrer un Nouvel Indicateur Stratégique</h3>
            <form
              onSubmit={e => {
                e.preventDefault();
                const ratio = newKpiForm.targetValue > 0 ? newKpiForm.currentValue / newKpiForm.targetValue : 0;
                const created: StrategicKpiItem = {
                  id: `kpi-custom-${Date.now()}`,
                  category: newKpiForm.category,
                  label: newKpiForm.label,
                  shortLabel: newKpiForm.label.slice(0, 24),
                  currentValue: Number(newKpiForm.currentValue),
                  targetValue: Number(newKpiForm.targetValue),
                  baseline: Number(newKpiForm.currentValue) * 0.9,
                  unit: newKpiForm.unit,
                  trend: 'UP',
                  status: ratio >= 0.85 ? 'OPTIMAL' : ratio >= 0.65 ? 'VIGILANCE' : 'CRITICAL',
                  presidentialPriority: true,
                  ministerialNote: newKpiForm.ministerialNote || 'Indicateur suivi par le Cabinet & le Secrétariat Général.'
                };
                setKpiList(prev => [created, ...prev]);
                setShowNewKpiModal(false);
                setNewKpiForm({ ...newKpiForm, label: '', ministerialNote: '' });
                setToastMessage(`Indicateur « ${created.shortLabel} » ajouté au Scorecard Exécutif.`);
                setTimeout(() => setToastMessage(null), 4000);
              }}
              className="space-y-3"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Pilier :</label>
                <select
                  value={newKpiForm.category}
                  onChange={e => setNewKpiForm({ ...newKpiForm, category: e.target.value as any })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="ACCESS">Accès & Équité</option>
                  <option value="INFRASTRUCTURE">Infrastructures</option>
                  <option value="BUDGET">Budget & LOLF</option>
                  <option value="STAFF">Ressources Humaines</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Libellé Indicateur * :</label>
                <input
                  type="text"
                  required
                  value={newKpiForm.label}
                  onChange={e => setNewKpiForm({ ...newKpiForm, label: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Actuel :</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newKpiForm.currentValue}
                    onChange={e => setNewKpiForm({ ...newKpiForm, currentValue: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cible :</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newKpiForm.targetValue}
                    onChange={e => setNewKpiForm({ ...newKpiForm, targetValue: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unité :</label>
                  <input
                    type="text"
                    value={newKpiForm.unit}
                    onChange={e => setNewKpiForm({ ...newKpiForm, unit: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Note Ministérielle :</label>
                <input
                  type="text"
                  value={newKpiForm.ministerialNote}
                  onChange={e => setNewKpiForm({ ...newKpiForm, ministerialNote: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewKpiModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 font-bold">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">
                  Ajouter l'Indicateur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
