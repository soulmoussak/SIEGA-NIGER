import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  GraduationCap, 
  Building2, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  MapPin, 
  ArrowUpRight,
  BarChart3,
  PieChart as PieChartIcon,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Droplet,
  Layers,
  Activity,
  Radio,
  Sliders,
  Filter,
  Eye,
  Info,
  ExternalLink,
  Zap,
  Sun,
  BookOpen,
  ArrowRight,
  FileDown,
  FileSpreadsheet,
  Download,
  Printer,
  ClipboardCheck,
  Settings2,
  UserCheck,
  RotateCcw,
  Check,
  Award,
  Home,
  Columns3,
  EyeOff,
  Key,
  Network,
  Landmark
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
  LineChart,
  Line,
  AreaChart,
  Area,
  ComposedChart
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { DocumentExportService } from '../../services/documentExport';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DelegationManagementModal } from '../delegation/DelegationManagementModal';
import { ActorInterconnectionModal } from '../interconnection/ActorInterconnectionModal';
import { MDMEngine } from '../../services/mdmEngine';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { TimelineEcheancesWidget } from '../dashboard/TimelineEcheancesWidget';
import { ActiveModuleId } from '../layout/Sidebar';
import { SectionAlertesPrioritairesDREN } from './dren/SectionAlertesPrioritairesDREN';
import { motion, AnimatePresence } from 'framer-motion';
import { WidgetEffectifsRHLive } from '../dashboard/WidgetEffectifsRHLive';
import { ModalShareDashboardView } from '../dashboard/ModalShareDashboardView';
import { Star, GripVertical, Share2, Move, Bookmark, Flame, AlertOctagon, Crown } from 'lucide-react';
import { StrategicDecisionSupport } from '../dashboard/StrategicDecisionSupport';
import { CrossModuleAnalyticsService } from '../../services/crossModuleAnalyticsService';
import { ExtendedIndicatorsMultiLevelPanel } from '../dashboard/ExtendedIndicatorsMultiLevelPanel';
import { OperationsAnticipationConsole } from '../toolbox/OperationsAnticipationConsole';
import { GlobalPerformanceIndexCard } from '../dashboard/GlobalPerformanceIndexCard';
import { PredictiveAlertSystem } from '../dashboard/PredictiveAlertSystem';
import { PersonalCalendarWidget } from '../dashboard/PersonalCalendarWidget';
import { ProactiveWorkflowAdviceWidget } from '../dashboard/ProactiveWorkflowAdviceWidget';
import { RealTimeCrisisAlertsWidget } from '../dashboard/RealTimeCrisisAlertsWidget';
import { ProactiveHrVacancyAlertsWidget } from '../dashboard/ProactiveHrVacancyAlertsWidget';
import { CommuneResilienceKpiSection } from '../dashboard/CommuneResilienceKpiSection';
import { VeilleIntelligenceService } from '../../services/veilleIntelligenceService';
import { D3StatisticalCorrelationPanel } from '../analytics/D3StatisticalCorrelationPanel';
import { D3MonthlyEnrollmentEvolutionChart } from '../dashboard/D3MonthlyEnrollmentEvolutionChart';

interface ModuleDashboardProps {
  currentUser: SIGEAUser;
  onNavigateToModule: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

// Types des données analytiques
type EducationCycle = 'GLOBAL' | 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
type ChartSection = 'ALL' | 'ENROLLMENT' | 'RATIO' | 'INFRASTRUCTURE' | 'REGIONAL_DETAIL' | 'INSPECTIONS_TRENDS' | 'RESILIENCE' | 'STATISTIQUES_D3';
type SummaryGridCategory = 'ALL' | 'SCHOOLS' | 'STUDENTS' | 'INSPECTIONS' | 'RESILIENCE';
type GridDensity = 'cols-4' | 'cols-3' | 'cols-2';

interface RegionData {
  code: string;
  nom: string;
  etablissements: number;
  eleves: number;
  enseignants: number;
  reussiteBac: string;
  crises: number;
  tauxScolarisation: {
    GLOBAL: { filles: number; garcons: number; total: number; ipg: number };
    PRIMAIRE: { filles: number; garcons: number; total: number; ipg: number };
    COLLEGE: { filles: number; garcons: number; total: number; ipg: number };
    LYCEE: { filles: number; garcons: number; total: number; ipg: number };
  };
  ratioElevesEnseignant: {
    global: number;
    urbain: number;
    rural: number;
    deficitEnseignants: number;
  };
  infrastructures: {
    sallesDur: number;
    paillotes: number;
    espacesUrgences: number;
    accesEauPct: number;
    latrinesSepareesPct: number;
    energieSolairePct: number;
    cloturesPct: number;
    tablesBancsSuffisantsPct: number;
  };
}

export const ModuleDashboard: React.FC<ModuleDashboardProps> = ({
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const [selectedCycle, setSelectedCycle] = useState<EducationCycle>('GLOBAL');
  const [activeTab, setActiveTab] = useState<ChartSection>('ALL');

  // Synchronisation avec les sous-menus de la barre latérale
  useEffect(() => {
    if (activeSubModule === 'dash_kpi') {
      setActiveTab('ALL');
    } else if (activeSubModule === 'dash_map') {
      setActiveTab('REGIONAL_DETAIL');
    } else if (activeSubModule === 'dash_alerts') {
      setActiveTab('ALL');
      setTimeout(() => {
        document.getElementById('section-alerte-predictive')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else if (activeSubModule === 'dash_indicateurs_etendus') {
      setActiveTab('ALL');
      setTimeout(() => {
        document.getElementById('section-indicateurs-multiniveaux')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else if (activeSubModule === 'dash_operations_se') {
      setActiveTab('ALL');
      setTimeout(() => {
        document.getElementById('section-operations-anticipation-dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else if (activeSubModule === 'dash_calendrier_personnel') {
      setActiveTab('ALL');
      setTimeout(() => {
        document.getElementById('section-calendrier-personnel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else if (activeSubModule === 'dash_resilience') {
      setActiveTab('RESILIENCE');
      setSummaryCategory('RESILIENCE');
      setTimeout(() => {
        document.getElementById('section-resilience-communes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else if (activeSubModule === 'dash_statistiques_d3') {
      setActiveTab('STATISTIQUES_D3');
      setTimeout(() => {
        document.getElementById('section-statistiques-d3')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  }, [activeSubModule]);
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>('MAR'); // Maradi sélectionné par défaut
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [lastRefreshed, setLastRefreshed] = useState<string>(new Date().toLocaleTimeString('fr-FR'));
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [telemetryCounter, setTelemetryCounter] = useState<number>(142);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [executiveLens, setExecutiveLens] = useState<'MINISTRE' | 'CAMOS_PTF' | 'TERRITOIRES' | 'ECOLES'>('MINISTRE');
  const { theme, isDarkMode } = useSahelianTheme();

  // Détection du rôle DREN et pilotage des alertes prioritaires d'inspection
  const isDrenRole = useMemo(() => {
    return (
      (currentUser?.role && currentUser.role.includes('DREN')) ||
      currentUser?.role === 'ROLE_DREN_DIRECTOR' ||
      currentUser?.role === 'ROLE_DREN_ADJOINT' ||
      currentUser?.role === 'ROLE_CORRESPONDANT_DREN' ||
      (currentUser?.structureNom && currentUser.structureNom.includes('DREN')) ||
      activeSubModule === 'dash_alerts'
    );
  }, [currentUser, activeSubModule]);
  const [showDrenPriorityAlerts, setShowDrenPriorityAlerts] = useState<boolean>(true);

  // États de la grille personnalisable de cartes de synthèse (Écoles, Élèves, Inspections Pédagogiques)
  const [summaryCategory, setSummaryCategory] = useState<SummaryGridCategory>('ALL');
  const [gridDensity, setGridDensity] = useState<GridDensity>('cols-4');
  const [isGridDetailed, setIsGridDetailed] = useState<boolean>(true);
  const [isCustomizeGridModalOpen, setIsCustomizeGridModalOpen] = useState<boolean>(false);
  const [isDelegationModalOpen, setIsDelegationModalOpen] = useState<boolean>(false);
  const [isActorInterconnectionModalOpen, setIsActorInterconnectionModalOpen] = useState<boolean>(false);
  const [visibleCardIds, setVisibleCardIds] = useState<string[]>([
    'card-schools-total',
    'card-schools-paillotes',
    'card-schools-wash',
    'card-schools-cantines',
    'card-students-total',
    'card-students-attendance',
    'card-students-parity',
    'card-students-retention',
    'card-inspections-missions',
    'card-inspections-teachers',
    'card-inspections-inspectors',
    'card-inspections-compliance',
    'card-resilience-refugees',
    'card-resilience-ratio',
    'card-resilience-continuity',
    'card-resilience-pdi-communes'
  ]);

  // États pour la personnalisation Drag-and-Drop, Favoris et Partage URL
  const [isDragDropMode, setIsDragDropMode] = useState<boolean>(false);
  const [draggedCardIndex, setDraggedCardIndex] = useState<number | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Mode 'Vue Adaptative' (réorganisation dynamique selon urgences, échéances, alertes ministérielles)
  const [isAdaptiveView, setIsAdaptiveView] = useState<boolean>(() => {
    try {
      return localStorage.getItem('SIGEA_DASHBOARD_ADAPTIVE_VIEW') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleAdaptiveView = () => {
    setIsAdaptiveView(prev => {
      const next = !prev;
      try {
        localStorage.setItem('SIGEA_DASHBOARD_ADAPTIVE_VIEW', String(next));
      } catch {}
      setShareToast(
        next
          ? 'Mode Vue Adaptative Activé : Widgets et KPIs réorganisés selon les priorités du Ministère !'
          : 'Mode Vue Adaptative Désactivé : Disposition standard rétablie.'
      );
      setTimeout(() => setShareToast(null), 3500);
      return next;
    });
  };

  // Support à la Décision Stratégique (Cabinets Ministériel & Présidentiel)
  const [showStrategicDecisionSupport, setShowStrategicDecisionSupport] = useState<boolean>(false);

  // Favoris mémorisés dans le localStorage
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('SIGEA_DASHBOARD_FAVORITES');
      if (saved) return JSON.parse(saved);
    } catch {}
    return ['card-schools-total', 'card-students-attendance', 'widget-rh-live'];
  });

  const toggleFavorite = (id: string) => {
    setFavoriteIds(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      try {
        localStorage.setItem('SIGEA_DASHBOARD_FAVORITES', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Chargement / Sauvegarde de la mise en page selon le rôle professionnel
  const handleSaveLayoutForRole = (roleKey?: string) => {
    const role = roleKey || currentUser.role || 'ROLE_DEFAULT';
    try {
      const payload = { visibleCardIds, gridDensity, summaryCategory };
      localStorage.setItem(`SIGEA_LAYOUT_ROLE_${role}`, JSON.stringify(payload));
      setShareToast(`Disposition sauvegardée pour le profil ${currentUser.role} !`);
      setTimeout(() => setShareToast(null), 3000);
    } catch (e) {
      console.warn('Erreur sauvegarde layout rôle:', e);
    }
  };

  const handleResetDefaultLayout = () => {
    setVisibleCardIds([
      'card-schools-total',
      'card-schools-paillotes',
      'card-schools-wash',
      'card-schools-cantines',
      'card-students-total',
      'card-students-attendance',
      'card-students-parity',
      'card-students-retention',
      'card-inspections-missions',
      'card-inspections-teachers',
      'card-inspections-inspectors',
      'card-inspections-compliance',
      'card-resilience-refugees',
      'card-resilience-ratio',
      'card-resilience-continuity',
      'card-resilience-pdi-communes'
    ]);
    setGridDensity('cols-4');
    setSummaryCategory('ALL');
    setShareToast('Mise en page réinitialisée aux réglages ministériels par défaut.');
    setTimeout(() => setShareToast(null), 3000);
  };

  // Restauration de la mise en page par rôle au chargement
  useEffect(() => {
    try {
      const role = currentUser.role || 'ROLE_DEFAULT';
      const saved = localStorage.getItem(`SIGEA_LAYOUT_ROLE_${role}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.visibleCardIds && Array.isArray(parsed.visibleCardIds)) {
          setVisibleCardIds(parsed.visibleCardIds);
        }
        if (parsed.gridDensity) setGridDensity(parsed.gridDensity);
      }
    } catch {}
  }, [currentUser.role]);

  // Détection automatique d'une vue de dashboard partagée par URL (?dashboardView=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get('dashboardView');
      if (encoded) {
        const decoded = JSON.parse(atob(decodeURIComponent(encoded)));
        if (decoded.c && Array.isArray(decoded.c)) {
          setVisibleCardIds(decoded.c);
        }
        if (decoded.d) setGridDensity(decoded.d);
        if (decoded.cat) setSummaryCategory(decoded.cat);
        setShareToast(`Vue personnalisée chargée avec succès (${decoded.perm === 'EDIT' ? 'Mode Édition' : 'Lecture Seule'})`);
        setTimeout(() => setShareToast(null), 4000);
      }
    } catch (e) {
      console.warn('Erreur décodage vue partagée par URL:', e);
    }
  }, []);

  const [lastTelemetryMessage, setLastTelemetryMessage] = useState<string>(
    'DREN Maradi (DDEN Madarounfa) : Synchronisation de 452 fiches élèves et pointage journalier'
  );

  // Données de base des 8 Régions du Niger (Référentiel officiel DREN / MEN Niger)
  const [regionsData, setRegionsData] = useState<RegionData[]>([
    {
      code: 'NIA',
      nom: 'Niamey',
      etablissements: 1420,
      eleves: 430000,
      enseignants: 8200,
      reussiteBac: '54.2%',
      crises: 1,
      tauxScolarisation: {
        GLOBAL: { filles: 87.2, garcons: 89.8, total: 88.5, ipg: 0.97 },
        PRIMAIRE: { filles: 93.5, garcons: 94.9, total: 94.2, ipg: 0.99 },
        COLLEGE: { filles: 57.1, garcons: 59.7, total: 58.4, ipg: 0.96 },
        LYCEE: { filles: 35.4, garcons: 38.2, total: 36.8, ipg: 0.93 }
      },
      ratioElevesEnseignant: { global: 52, urbain: 54, rural: 46, deficitEnseignants: 2450 },
      infrastructures: {
        sallesDur: 7200,
        paillotes: 950,
        espacesUrgences: 120,
        accesEauPct: 92.4,
        latrinesSepareesPct: 94.1,
        energieSolairePct: 68.5,
        cloturesPct: 88.0,
        tablesBancsSuffisantsPct: 76.5
      }
    },
    {
      code: 'MAR',
      nom: 'Maradi',
      etablissements: 4850,
      eleves: 910000,
      enseignants: 15400,
      reussiteBac: '46.8%',
      crises: 0,
      tauxScolarisation: {
        GLOBAL: { filles: 72.1, garcons: 80.7, total: 76.4, ipg: 0.89 },
        PRIMAIRE: { filles: 77.8, garcons: 85.4, total: 81.6, ipg: 0.91 },
        COLLEGE: { filles: 29.5, garcons: 38.9, total: 34.2, ipg: 0.76 },
        LYCEE: { filles: 11.8, garcons: 18.4, total: 15.1, ipg: 0.64 }
      },
      ratioElevesEnseignant: { global: 59, urbain: 52, rural: 64, deficitEnseignants: 7350 },
      infrastructures: {
        sallesDur: 9800,
        paillotes: 4300,
        espacesUrgences: 180,
        accesEauPct: 58.4,
        latrinesSepareesPct: 69.2,
        energieSolairePct: 38.0,
        cloturesPct: 52.4,
        tablesBancsSuffisantsPct: 47.1
      }
    },
    {
      code: 'ZIN',
      nom: 'Zinder',
      etablissements: 4620,
      eleves: 880000,
      enseignants: 14800,
      reussiteBac: '45.1%',
      crises: 0,
      tauxScolarisation: {
        GLOBAL: { filles: 69.8, garcons: 78.6, total: 74.2, ipg: 0.89 },
        PRIMAIRE: { filles: 75.4, garcons: 84.2, total: 79.8, ipg: 0.90 },
        COLLEGE: { filles: 28.2, garcons: 38.0, total: 33.1, ipg: 0.74 },
        LYCEE: { filles: 10.9, garcons: 17.5, total: 14.2, ipg: 0.62 }
      },
      ratioElevesEnseignant: { global: 59, urbain: 50, rural: 63, deficitEnseignants: 7200 },
      infrastructures: {
        sallesDur: 9200,
        paillotes: 4100,
        espacesUrgences: 150,
        accesEauPct: 56.2,
        latrinesSepareesPct: 66.8,
        energieSolairePct: 36.4,
        cloturesPct: 49.8,
        tablesBancsSuffisantsPct: 45.2
      }
    },
    {
      code: 'TAH',
      nom: 'Tahoua',
      etablissements: 3910,
      eleves: 740000,
      enseignants: 12900,
      reussiteBac: '47.5%',
      crises: 0,
      tauxScolarisation: {
        GLOBAL: { filles: 68.5, garcons: 77.1, total: 72.8, ipg: 0.89 },
        PRIMAIRE: { filles: 74.1, garcons: 82.3, total: 78.2, ipg: 0.90 },
        COLLEGE: { filles: 27.8, garcons: 37.8, total: 32.8, ipg: 0.74 },
        LYCEE: { filles: 10.4, garcons: 17.4, total: 13.9, ipg: 0.60 }
      },
      ratioElevesEnseignant: { global: 57, urbain: 48, rural: 61, deficitEnseignants: 5600 },
      infrastructures: {
        sallesDur: 7800,
        paillotes: 3400,
        espacesUrgences: 190,
        accesEauPct: 61.0,
        latrinesSepareesPct: 71.5,
        energieSolairePct: 42.1,
        cloturesPct: 54.3,
        tablesBancsSuffisantsPct: 49.0
      }
    },
    {
      code: 'TIL',
      nom: 'Tillabéri',
      etablissements: 3450,
      eleves: 590000,
      enseignants: 10400,
      reussiteBac: '42.9%',
      crises: 3,
      tauxScolarisation: {
        GLOBAL: { filles: 67.4, garcons: 74.6, total: 71.0, ipg: 0.90 },
        PRIMAIRE: { filles: 72.8, garcons: 80.2, total: 76.5, ipg: 0.91 },
        COLLEGE: { filles: 26.5, garcons: 36.3, total: 31.4, ipg: 0.73 },
        LYCEE: { filles: 9.8, garcons: 15.8, total: 12.8, ipg: 0.62 }
      },
      ratioElevesEnseignant: { global: 56, urbain: 46, rural: 59, deficitEnseignants: 4350 },
      infrastructures: {
        sallesDur: 6200,
        paillotes: 2650,
        espacesUrgences: 410,
        accesEauPct: 59.8,
        latrinesSepareesPct: 70.4,
        energieSolairePct: 39.5,
        cloturesPct: 51.0,
        tablesBancsSuffisantsPct: 46.8
      }
    },
    {
      code: 'DOS',
      nom: 'Dosso',
      etablissements: 2890,
      eleves: 510000,
      enseignants: 9200,
      reussiteBac: '49.3%',
      crises: 0,
      tauxScolarisation: {
        GLOBAL: { filles: 75.3, garcons: 80.5, total: 77.9, ipg: 0.94 },
        PRIMAIRE: { filles: 81.2, garcons: 87.0, total: 84.1, ipg: 0.93 },
        COLLEGE: { filles: 34.6, garcons: 44.4, total: 39.5, ipg: 0.78 },
        LYCEE: { filles: 14.5, garcons: 21.9, total: 18.2, ipg: 0.66 }
      },
      ratioElevesEnseignant: { global: 55, urbain: 45, rural: 58, deficitEnseignants: 3550 },
      infrastructures: {
        sallesDur: 5600,
        paillotes: 1750,
        espacesUrgences: 80,
        accesEauPct: 69.5,
        latrinesSepareesPct: 78.1,
        energieSolairePct: 48.0,
        cloturesPct: 63.5,
        tablesBancsSuffisantsPct: 55.4
      }
    },
    {
      code: 'DIF',
      nom: 'Diffa',
      etablissements: 980,
      eleves: 165000,
      enseignants: 3100,
      reussiteBac: '41.0%',
      crises: 2,
      tauxScolarisation: {
        GLOBAL: { filles: 60.1, garcons: 68.3, total: 64.2, ipg: 0.88 },
        PRIMAIRE: { filles: 65.4, garcons: 74.2, total: 69.8, ipg: 0.88 },
        COLLEGE: { filles: 22.8, garcons: 31.6, total: 27.2, ipg: 0.72 },
        LYCEE: { filles: 8.1, garcons: 12.9, total: 10.5, ipg: 0.63 }
      },
      ratioElevesEnseignant: { global: 53, urbain: 44, rural: 56, deficitEnseignants: 1025 },
      infrastructures: {
        sallesDur: 1450,
        paillotes: 580,
        espacesUrgences: 240,
        accesEauPct: 54.1,
        latrinesSepareesPct: 64.0,
        energieSolairePct: 41.5,
        cloturesPct: 46.0,
        tablesBancsSuffisantsPct: 42.0
      }
    },
    {
      code: 'AGA',
      nom: 'Agadez',
      etablissements: 760,
      eleves: 135000,
      enseignants: 2600,
      reussiteBac: '52.1%',
      crises: 0,
      tauxScolarisation: {
        GLOBAL: { filles: 79.5, garcons: 83.1, total: 81.3, ipg: 0.96 },
        PRIMAIRE: { filles: 86.2, garcons: 90.6, total: 88.4, ipg: 0.95 },
        COLLEGE: { filles: 41.2, garcons: 51.2, total: 46.2, ipg: 0.80 },
        LYCEE: { filles: 18.6, garcons: 26.4, total: 22.5, ipg: 0.70 }
      },
      ratioElevesEnseignant: { global: 51, urbain: 43, rural: 54, deficitEnseignants: 775 },
      infrastructures: {
        sallesDur: 1250,
        paillotes: 470,
        espacesUrgences: 80,
        accesEauPct: 74.2,
        latrinesSepareesPct: 82.5,
        energieSolairePct: 62.0,
        cloturesPct: 72.0,
        tablesBancsSuffisantsPct: 64.2
      }
    }
  ]);

  // Évolution historique pluriannuelle nationale (2022-2027)
  const historicalTrendData = [
    { annee: '2022-2023', tauxGlobal: 72.4, filles: 66.8, garcons: 78.0, parite: 0.86, ratioMoyen: 63 },
    { annee: '2023-2024', tauxGlobal: 74.1, filles: 69.2, garcons: 79.0, parite: 0.88, ratioMoyen: 61 },
    { annee: '2024-2025', tauxGlobal: 75.8, filles: 71.5, garcons: 80.1, parite: 0.89, ratioMoyen: 59 },
    { annee: '2025-2026', tauxGlobal: 77.2, filles: 73.4, garcons: 81.0, parite: 0.91, ratioMoyen: 57 },
    { annee: '2026-2027', tauxGlobal: 78.4, filles: 75.1, garcons: 81.7, parite: 0.92, ratioMoyen: 56 }
  ];

  // Simulation télémétrique en temps réel
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      setTelemetryCounter(prev => prev + 1);
      setLastRefreshed(new Date().toLocaleTimeString('fr-FR'));

      const telemetricMessages = [
        'DREN Maradi (DDEN Madarounfa) : 18 nouveaux élèves inscrits dans l\'UEI-MAR-0042',
        'DREN Tillabéri (DDEN Ouallam) : Rapport d\'état de 3 espaces temporaires EiE validé',
        'DREN Zinder (DDEN Mirriah) : Affectation de 4 enseignants certifiés via WF_AFF_FONCT',
        'DREN Diffa (DDEN N\'Guigmi) : Réception de 120 tables-bancs financés par le PSEF',
        'DREN Niamey (DDEN Niamey 1) : Validation des listes définitives de candidats au BEPC',
        'DREN Tahoua (DDEN Illela) : Réception de nouveau forage solaire WASH opérationnel'
      ];
      const randomMsg = telemetricMessages[Math.floor(Math.random() * telemetricMessages.length)];
      setLastTelemetryMessage(randomMsg);
    }, 7000);

    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastRefreshed(new Date().toLocaleTimeString('fr-FR'));
      setTelemetryCounter(c => c + 3);
      setIsRefreshing(false);
    }, 600);
  };

  // 1. Données pour le graphique de scolarisation par région
  const chartEnrollmentData = useMemo(() => {
    return regionsData.map(r => {
      const cycleStats = r.tauxScolarisation[selectedCycle];
      return {
        code: r.code,
        region: r.nom,
        filles: cycleStats.filles,
        garcons: cycleStats.garcons,
        total: cycleStats.total,
        ipg: Math.round(cycleStats.ipg * 100) / 100
      };
    });
  }, [regionsData, selectedCycle]);

  // 2. Données pour le graphique des ratios élèves/enseignant
  const chartRatioData = useMemo(() => {
    return regionsData.map(r => ({
      code: r.code,
      region: r.nom,
      ratioGlobal: r.ratioElevesEnseignant.global,
      ratioUrbain: r.ratioElevesEnseignant.urbain,
      ratioRural: r.ratioElevesEnseignant.rural,
      normeUnesco: 40,
      seuilCritique: 50,
      deficit: r.ratioElevesEnseignant.deficitEnseignants
    }));
  }, [regionsData]);

  // 3. Totaux et agrégations des infrastructures nationales
  const totalInfrastructures = useMemo(() => {
    let sallesDur = 0;
    let paillotes = 0;
    let espacesUrgences = 0;
    let sommeEau = 0;
    let sommeLatrines = 0;
    let sommeSolaire = 0;
    let sommeClotures = 0;
    let sommeTablesBancs = 0;

    regionsData.forEach(r => {
      sallesDur += r.infrastructures.sallesDur;
      paillotes += r.infrastructures.paillotes;
      espacesUrgences += r.infrastructures.espacesUrgences;
      sommeEau += r.infrastructures.accesEauPct;
      sommeLatrines += r.infrastructures.latrinesSepareesPct;
      sommeSolaire += r.infrastructures.energieSolairePct;
      sommeClotures += r.infrastructures.cloturesPct;
      sommeTablesBancs += r.infrastructures.tablesBancsSuffisantsPct;
    });

    const nb = regionsData.length;
    return {
      sallesDur,
      paillotes,
      espacesUrgences,
      totalSalles: sallesDur + paillotes + espacesUrgences,
      moyenneEau: Math.round((sommeEau / nb) * 10) / 10,
      moyenneLatrines: Math.round((sommeLatrines / nb) * 10) / 10,
      moyenneSolaire: Math.round((sommeSolaire / nb) * 10) / 10,
      moyenneClotures: Math.round((sommeClotures / nb) * 10) / 10,
      moyenneTablesBancs: Math.round((sommeTablesBancs / nb) * 10) / 10
    };
  }, [regionsData]);

  // Données pour le PieChart de typologie des salles de classe
  const pieInfrastructureData = useMemo(() => [
    { 
      name: 'Salles en dur (béton)', 
      value: totalInfrastructures.sallesDur, 
      color: '#0D8738',
      pourcentage: Math.round((totalInfrastructures.sallesDur / totalInfrastructures.totalSalles) * 1000) / 10
    },
    { 
      name: 'Classes paillotes (à résorber)', 
      value: totalInfrastructures.paillotes, 
      color: '#E05A10',
      pourcentage: Math.round((totalInfrastructures.paillotes / totalInfrastructures.totalSalles) * 1000) / 10
    },
    { 
      name: 'Espaces d\'urgence (EiE)', 
      value: totalInfrastructures.espacesUrgences, 
      color: '#0284C7',
      pourcentage: Math.round((totalInfrastructures.espacesUrgences / totalInfrastructures.totalSalles) * 1000) / 10
    }
  ], [totalInfrastructures]);

  // Données de couverture des services WASH & Énergie par région
  const regionalServicesCoverageData = useMemo(() => {
    return regionsData.map(r => ({
      region: r.nom,
      eau: r.infrastructures.accesEauPct,
      latrines: r.infrastructures.latrinesSepareesPct,
      solaire: r.infrastructures.energieSolairePct,
      cloture: r.infrastructures.cloturesPct,
      tablesBancs: r.infrastructures.tablesBancsSuffisantsPct
    }));
  }, [regionsData]);

  // Région sélectionnée pour la fiche de détail
  const selectedRegion = useMemo(() => {
    return regionsData.find(r => r.code === selectedRegionCode) || regionsData[0];
  }, [regionsData, selectedRegionCode]);

  // Total national du déficit d'enseignants
  const nationalTeacherDeficit = useMemo(() => {
    return regionsData.reduce((acc, r) => acc + r.ratioElevesEnseignant.deficitEnseignants, 0);
  }, [regionsData]);

  // --- GRILLE PERSONNALISABLE DE CARTES DE SYNTHÈSE (ÉCOLES, ÉLÈVES, INSPECTIONS, RÉSILIENCE COMMUNALE) ---
  const activeInspectionsCount = 142 + (telemetryCounter % 5);
  const inspectedTeachersCount = 3840 + (telemetryCounter % 9);
  const activePointageCount = 4125000 + (telemetryCounter * 12);
  const presenceToday = (94.6 + ((telemetryCounter % 3) * 0.1)).toFixed(1);

  const communeResilienceList = useMemo(
    () => VeilleIntelligenceService.getCommuneResilienceKpis(),
    []
  );
  const resilienceSummary = useMemo(
    () => VeilleIntelligenceService.getNationalResilienceSummary(communeResilienceList),
    [communeResilienceList]
  );

  const summaryCards = useMemo(() => [
    // --- 1. ÉCOLES & ÉTABLISSEMENTS (SCHOOLS) ---
    {
      id: 'card-schools-total',
      category: 'SCHOOLS' as const,
      categoryLabel: 'Écoles & Établissements',
      title: 'Établissements Scolaires (UEI)',
      value: '22 890',
      trend: '+34 créations rentrée 2026',
      trendType: 'positive' as const,
      sublabel: '18 450 primaires · 3 420 CEG · 1 020 lycées',
      badge: '100% GÉOLOCALISÉS',
      icon: Building2,
      colorBorder: 'hover:border-emerald-400',
      colorBgIcon: 'bg-emerald-50 text-emerald-700',
      targetModule: 'STAFF_ETABLISSEMENT'
    },
    {
      id: 'card-schools-paillotes',
      category: 'SCHOOLS' as const,
      categoryLabel: 'Écoles & Établissements',
      title: 'Chantier Zéro Paillote',
      value: '18 200',
      trend: '-1 450 paillotes résorbées en dur',
      trendType: 'positive' as const,
      sublabel: '48 500 en dur · 1 450 espaces d\'urgence EiE',
      badge: 'PROGRAMME NATIONAL',
      icon: Home,
      colorBorder: 'hover:border-amber-400',
      colorBgIcon: 'bg-amber-50 text-amber-700',
      targetModule: 'INFRASTRUCTURES'
    },
    {
      id: 'card-schools-wash',
      category: 'SCHOOLS' as const,
      categoryLabel: 'Écoles & Établissements',
      title: 'Raccordement Eau & Solaire',
      value: `${totalInfrastructures.moyenneEau}% Eau`,
      trend: `${totalInfrastructures.moyenneSolaire}% électrification solaire`,
      trendType: 'positive' as const,
      sublabel: '17 580 écoles avec forages certifiés WASH',
      badge: 'NORMES WASH & OMS',
      icon: Droplet,
      colorBorder: 'hover:border-blue-400',
      colorBgIcon: 'bg-blue-50 text-blue-700',
      targetModule: 'INFRASTRUCTURES'
    },
    {
      id: 'card-schools-cantines',
      category: 'SCHOOLS' as const,
      categoryLabel: 'Écoles & Établissements',
      title: 'Cantines Scolaires Actives',
      value: '3 850 Cantines',
      trend: '720 000 rations journalières',
      trendType: 'live' as const,
      sublabel: '98.2% taux approvisionnement vivres PAM/État',
      badge: 'ZONES RURALES & NOMADES',
      icon: BookOpen,
      colorBorder: 'hover:border-orange-400',
      colorBgIcon: 'bg-orange-50 text-orange-700',
      targetModule: 'LOGISTIQUE'
    },

    // --- 2. ÉLÈVES & EFFECTIFS (STUDENTS) ---
    {
      id: 'card-students-total',
      category: 'STUDENTS' as const,
      categoryLabel: 'Élèves & Effectifs',
      title: 'Effectif National Élèves (DGE)',
      value: '4 360 000',
      trend: '+3.8% de croissance 2026',
      trendType: 'positive' as const,
      sublabel: '2 092 800 filles (48%) · 2 267 200 garçons',
      badge: 'POPULATION SCOLAIRE',
      icon: GraduationCap,
      colorBorder: 'hover:border-emerald-400',
      colorBgIcon: 'bg-emerald-50 text-emerald-700',
      targetModule: 'AFFECTATION_ELEVES'
    },
    {
      id: 'card-students-attendance',
      category: 'STUDENTS' as const,
      categoryLabel: 'Élèves & Effectifs',
      title: 'Pointage Journalier (Temps Réel)',
      value: `${presenceToday}% Présence`,
      trend: `${activePointageCount.toLocaleString()} pointages validés`,
      trendType: 'live' as const,
      sublabel: '235 000 absences régulées sous 48h',
      badge: 'POINTAGE DIGITAL SIGEA',
      icon: CheckCircle2,
      colorBorder: 'hover:border-emerald-400',
      colorBgIcon: 'bg-emerald-50 text-emerald-700',
      targetModule: 'AFFECTATION_ELEVES'
    },
    {
      id: 'card-students-parity',
      category: 'STUDENTS' as const,
      categoryLabel: 'Élèves & Effectifs',
      title: 'Indice de Parité F/G (IPG)',
      value: '0.92 IPG Global',
      trend: '0.99 au Primaire (quasi-parité)',
      trendType: 'positive' as const,
      sublabel: 'Collège: 0.96 · Lycée: 0.78 (Cible PSEF: 1.00)',
      badge: 'OBJECTIF PSEF 2026',
      icon: TrendingUp,
      colorBorder: 'hover:border-purple-400',
      colorBgIcon: 'bg-purple-50 text-purple-700',
      targetModule: 'AFFECTATION_ELEVES'
    },
    {
      id: 'card-students-retention',
      category: 'STUDENTS' as const,
      categoryLabel: 'Élèves & Effectifs',
      title: 'Rétention & Prévention Abandons',
      value: '88.4% Maintien',
      trend: '1 420 signaux décrochage traités',
      trendType: 'positive' as const,
      sublabel: 'Soutien ciblé aux filles et cantines scolaires',
      badge: 'COMMUNAUTÉ CGDES',
      icon: Users,
      colorBorder: 'hover:border-indigo-400',
      colorBgIcon: 'bg-indigo-50 text-indigo-700',
      targetModule: 'AFFECTATION_ELEVES'
    },

    // --- 3. INSPECTIONS PÉDAGOGIQUES ACTIVES (INSPECTIONS) ---
    {
      id: 'card-inspections-missions',
      category: 'INSPECTIONS' as const,
      categoryLabel: 'Inspections Pédagogiques',
      title: 'Missions d\'Inspection en Cours',
      value: `${activeInspectionsCount} En Cours`,
      trend: '8 DRENs & 42 DDENs mobilisées',
      trendType: 'live' as const,
      sublabel: 'Visites inopinées et contrôles didactiques',
      badge: 'EN DIRECT TERRAIN',
      icon: ClipboardCheck,
      colorBorder: 'hover:border-amber-400',
      colorBgIcon: 'bg-amber-50 text-amber-700',
      targetModule: 'INSPECTION'
    },
    {
      id: 'card-inspections-teachers',
      category: 'INSPECTIONS' as const,
      categoryLabel: 'Inspections Pédagogiques',
      title: 'Enseignants Inspectés (T3)',
      value: `${inspectedTeachersCount.toLocaleString()} Évalués`,
      trend: 'Note pédagogique moyenne : 14.8 / 20',
      trendType: 'positive' as const,
      sublabel: '96.4% d\'enseignants avec fiche numérisée',
      badge: 'CORPS DIDACTIQUE',
      icon: UserCheck,
      colorBorder: 'hover:border-blue-400',
      colorBgIcon: 'bg-blue-50 text-blue-700',
      targetModule: 'INSPECTION'
    },
    {
      id: 'card-inspections-inspectors',
      category: 'INSPECTIONS' as const,
      categoryLabel: 'Inspections Pédagogiques',
      title: 'Inspecteurs & Conseillers Déployés',
      value: '480 Inspecteurs',
      trend: '100% circonscriptions ICEP couvertes',
      trendType: 'positive' as const,
      sublabel: 'Inspecteurs primaires, secondaires & conseillers',
      badge: 'ENCADREMENT PROXIMITÉ',
      icon: ShieldCheck,
      colorBorder: 'hover:border-emerald-400',
      colorBgIcon: 'bg-emerald-50 text-emerald-700',
      targetModule: 'INSPECTION'
    },
    {
      id: 'card-inspections-compliance',
      category: 'INSPECTIONS' as const,
      categoryLabel: 'Inspections Pédagogiques',
      title: 'Conformité Curricula & Cahiers',
      value: '92.5% Conforme',
      trend: '18 régularisations didactiques notifiées',
      trendType: 'warning' as const,
      sublabel: 'Progression conforme aux décrets MEN Niger',
      badge: 'VISA RÉGLEMENTAIRE',
      icon: Award,
      colorBorder: 'hover:border-amber-400',
      colorBgIcon: 'bg-amber-50 text-amber-700',
      targetModule: 'INSPECTION'
    },

    // --- 4. RÉSILIENCE SCOLAIRE PAR COMMUNE (RESILIENCE) ---
    {
      id: 'card-resilience-refugees',
      category: 'RESILIENCE' as const,
      categoryLabel: 'Résilience Scolaire',
      title: 'Scolarisation Enfants Réfugiés',
      value: `${resilienceSummary.tauxScolarisationRefugiesPct}%`,
      trend: `${resilienceSummary.enfantsRefugiesScolarises.toLocaleString('fr-FR')} / ${resilienceSummary.enfantsRefugiesScolarisables.toLocaleString('fr-FR')} scolarisés`,
      trendType: 'positive' as const,
      sublabel: `Suivi communal sur ${resilienceSummary.totalCommunesSuivies} communes d'accueil`,
      badge: 'ESU · RÉFUGIÉS',
      icon: GraduationCap,
      colorBorder: 'hover:border-emerald-400',
      colorBgIcon: 'bg-emerald-50 text-emerald-700',
      targetModule: 'VEILLE_INTELLIGENCE_SCOLAIRE'
    },
    {
      id: 'card-resilience-ratio',
      category: 'RESILIENCE' as const,
      categoryLabel: 'Résilience Scolaire',
      title: 'Ratio Pers./Élèves (Zone Crise)',
      value: `${resilienceSummary.ratioMoyenZoneCrise} : 1`,
      trend: `${resilienceSummary.personnelActifCrise.toLocaleString('fr-FR')} personnels actifs`,
      trendType: 'warning' as const,
      sublabel: 'Norme UNESCO 40:1 · Renforts ETA inclus',
      badge: 'ZONE DE CRISE',
      icon: Users,
      colorBorder: 'hover:border-rose-400',
      colorBgIcon: 'bg-rose-50 text-rose-700',
      targetModule: 'VEILLE_INTELLIGENCE_SCOLAIRE'
    },
    {
      id: 'card-resilience-continuity',
      category: 'RESILIENCE' as const,
      categoryLabel: 'Résilience Scolaire',
      title: 'Continuité Pédagogique (ESU)',
      value: `${resilienceSummary.tauxMoyenContinuitePct}%`,
      trend: 'ETA, Double Flux, Radio ORTN & Kolibri',
      trendType: 'live' as const,
      sublabel: 'Maintien des apprentissages malgré interruptions',
      badge: 'CONTINUITÉ SCOLAIRE',
      icon: Radio,
      colorBorder: 'hover:border-blue-400',
      colorBgIcon: 'bg-blue-50 text-blue-700',
      targetModule: 'VEILLE_INTELLIGENCE_SCOLAIRE'
    },
    {
      id: 'card-resilience-pdi-communes',
      category: 'RESILIENCE' as const,
      categoryLabel: 'Résilience Scolaire',
      title: 'Veille Communale & Élèves PDI',
      value: `${resilienceSummary.totalElevesPdi.toLocaleString('fr-FR')} PDI`,
      trend: `${resilienceSummary.communesCritiques} communes critiques · ${resilienceSummary.ecolesRelocaliseesOuFermees} sites ETA/fermés`,
      trendType: 'warning' as const,
      sublabel: 'Couplé au module Veille & Intelligence Scolaire',
      badge: 'VEILLE COMMUNALE',
      icon: AlertTriangle,
      colorBorder: 'hover:border-amber-400',
      colorBgIcon: 'bg-amber-50 text-amber-700',
      targetModule: 'VEILLE_INTELLIGENCE_SCOLAIRE'
    }
  ], [telemetryCounter, totalInfrastructures, presenceToday, activeInspectionsCount, inspectedTeachersCount, activePointageCount, resilienceSummary]);

  // Données régionales des inspections pédagogiques pour les visualisations graphiques Recharts
  const regionalInspectionsData = useMemo(() => [
    { region: 'Maradi', code: 'MAR', inspectionsActives: 28, enseignantsEvalues: 680, conformitePct: 94.2, inspecteurs: 82 },
    { region: 'Zinder', code: 'ZIN', inspectionsActives: 26, enseignantsEvalues: 640, conformitePct: 93.5, inspecteurs: 78 },
    { region: 'Niamey', code: 'NIA', inspectionsActives: 22, enseignantsEvalues: 590, conformitePct: 96.8, inspecteurs: 64 },
    { region: 'Tahoua', code: 'TAH', inspectionsActives: 21, enseignantsEvalues: 520, conformitePct: 92.1, inspecteurs: 62 },
    { region: 'Tillabéri', code: 'TIL', inspectionsActives: 18, enseignantsEvalues: 460, conformitePct: 89.4, inspecteurs: 56 },
    { region: 'Dosso', code: 'DOS', inspectionsActives: 14, enseignantsEvalues: 410, conformitePct: 95.0, inspecteurs: 50 },
    { region: 'Diffa', code: 'DIF', inspectionsActives: 8, enseignantsEvalues: 290, conformitePct: 91.2, inspecteurs: 44 },
    { region: 'Agadez', code: 'AGA', inspectionsActives: 7, enseignantsEvalues: 250, conformitePct: 95.5, inspecteurs: 44 }
  ], [telemetryCounter]);

  // Données pluriannuelles d'inscription d'élèves (2022-2027)
  const studentEnrollmentTrendData = useMemo(() => [
    { annee: '2022-2023', total: 3820000, filles: 1720000, garcons: 2100000, ipg: 0.82 },
    { annee: '2023-2024', total: 3990000, filles: 1840000, garcons: 2150000, ipg: 0.86 },
    { annee: '2024-2025', total: 4160000, filles: 1960000, garcons: 2200000, ipg: 0.89 },
    { annee: '2025-2026', total: 4280000, filles: 2030000, garcons: 2250000, ipg: 0.90 },
    { annee: '2026-2027', total: 4360000, filles: 2092800, garcons: 2267200, ipg: 0.92 }
  ], []);

  // --- ACTIONS D'EXPORT EXCEL DU DASHBOARD ---
  const handleExportDashboardExcel = () => {
    setIsExporting(true);
    try {
      const sheetScolarisation = regionsData.map(r => ({
        'Code Région': r.code,
        'Direction Régionale (DREN)': r.nom,
        'Établissements': r.etablissements,
        'Élèves Inscrits': r.eleves,
        'TBS Filles (%)': `${r.tauxScolarisation[selectedCycle].filles}%`,
        'TBS Garçons (%)': `${r.tauxScolarisation[selectedCycle].garcons}%`,
        'Taux Global (%)': `${r.tauxScolarisation[selectedCycle].total}%`,
        'Indice Parité (IPG)': r.tauxScolarisation[selectedCycle].ipg
      }));

      const sheetRatios = regionsData.map(r => ({
        'Code Région': r.code,
        'Direction Régionale (DREN)': r.nom,
        'Enseignants': r.enseignants,
        'Ratio STR Moyen': `${r.ratioElevesEnseignant.global}:1`,
        'Ratio Milieu Urbain': `${r.ratioElevesEnseignant.urbain}:1`,
        'Ratio Milieu Rural': `${r.ratioElevesEnseignant.rural}:1`,
        'Norme UNESCO Cible': '40:1',
        'Déficit Enseignants': r.ratioElevesEnseignant.deficitEnseignants
      }));

      const sheetInfrastructures = regionsData.map(r => ({
        'Code Région': r.code,
        'Direction Régionale (DREN)': r.nom,
        'Salles en Dur': r.infrastructures.sallesDur,
        'Classes Paillotes': r.infrastructures.paillotes,
        'Espaces EiE': r.infrastructures.espacesUrgences,
        'Accès Eau Potable (%)': `${r.infrastructures.accesEauPct}%`,
        'Latrines Filles/Garçons (%)': `${r.infrastructures.latrinesSepareesPct}%`,
        'Électrification Solaire (%)': `${r.infrastructures.energieSolairePct}%`,
        'Clôtures de Sécurité (%)': `${r.infrastructures.cloturesPct}%`
      }));

      const sheetTrajectoire = historicalTrendData.map(h => ({
        'Année Scolaire': h.annee,
        'Taux Global (%)': `${h.tauxGlobal}%`,
        'Taux Filles (%)': `${h.filles}%`,
        'Taux Garçons (%)': `${h.garcons}%`,
        'Indice Parité': h.parite,
        'Ratio STR Moyen': `${h.ratioMoyen}:1`
      }));

      const sheetResilience = communeResilienceList.map(c => ({
        'Code Commune': c.codeCommune,
        'Commune': c.commune,
        'Région (DREN)': c.region,
        'Vigilance': c.niveauZone,
        'Scolarisation Réfugiés (%)': `${c.tauxScolarisationRefugiesPct}%`,
        'Élèves PDI': c.elevesPdi,
        'Ratio Pers./Élèves Crise': `${c.ratioPersonnelEleves}:1`,
        'Continuité Pédagogique (%)': `${c.tauxContinuitePedagogiquePct}%`,
        'Jours Interruption': c.joursInterruptionTrimestre
      }));

      DocumentExportService.exportToExcel(
        `SIGEA_Tableau_Bord_National_Indicateurs_${new Date().toISOString().slice(0, 10)}.xlsx`,
        [
          { sheetName: 'Scolarisation Régionale', data: sheetScolarisation },
          { sheetName: 'Ratios Élèves-Enseignants', data: sheetRatios },
          { sheetName: 'Infrastructures & WASH', data: sheetInfrastructures },
          { sheetName: 'Trajectoire 2022-2027', data: sheetTrajectoire },
          { sheetName: 'Résilience Communes', data: sheetResilience }
        ]
      );

      setExportNotice('Export Excel (.xlsx) généré avec succès (4 feuilles de calcul) !');
      setTimeout(() => setExportNotice(null), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(false);
    }
  };

  // --- ACTIONS D'EXPORT PDF DU DASHBOARD ---
  const handleExportDashboardPdf = () => {
    setIsExporting(true);
    try {
      const metrics = [
        { label: 'Total Élèves Inscrits', value: '4 360 000', sublabel: '2.09M filles (48%)' },
        { label: 'Personnel Enseignant', value: '76 600', sublabel: `Déficit : ${nationalTeacherDeficit.toLocaleString()}` },
        { label: 'Ratio STR National', value: '56 : 1', sublabel: 'Norme UNESCO 40:1' },
        { label: 'Salles en Dur', value: '48 500', sublabel: '18 200 paillotes à résorber' }
      ];

      const tables = [
        {
          title: `Indicateurs Régionaux de Scolarisation & Pédagogie (Cycle : ${selectedCycle})`,
          columns: [
            { header: 'Code', key: 'code', width: 0.8 },
            { header: 'DREN (Région)', key: 'nom', width: 2 },
            { header: 'Inscrits', key: 'elevesStr', width: 1.5 },
            { header: 'Enseignants', key: 'ensStr', width: 1.2 },
            { header: 'Ratio STR', key: 'ratioStr', width: 1.2 },
            { header: 'Filles (%)', key: 'fillesStr', width: 1.2 },
            { header: 'Parité IPG', key: 'ipg', width: 1 }
          ],
          data: regionsData.map(r => ({
            code: r.code,
            nom: r.nom,
            elevesStr: r.eleves.toLocaleString(),
            ensStr: r.enseignants.toLocaleString(),
            ratioStr: `${r.ratioElevesEnseignant.global}:1`,
            fillesStr: `${r.tauxScolarisation[selectedCycle].filles}%`,
            ipg: r.tauxScolarisation[selectedCycle].ipg
          }))
        },
        {
          title: 'État du Parc d\'Infrastructures Scolaires et Couverture des Services Clés',
          columns: [
            { header: 'DREN', key: 'nom', width: 1.8 },
            { header: 'Salles en Dur', key: 'durStr', width: 1.5 },
            { header: 'Paillotes', key: 'paillotesStr', width: 1.5 },
            { header: 'EiE', key: 'eie', width: 1 },
            { header: 'Eau Potable', key: 'eauStr', width: 1.4 },
            { header: 'Latrines F/G', key: 'latrinesStr', width: 1.4 },
            { header: 'Énergie Solaire', key: 'solaireStr', width: 1.4 }
          ],
          data: regionsData.map(r => ({
            nom: r.nom,
            durStr: r.infrastructures.sallesDur.toLocaleString(),
            paillotesStr: r.infrastructures.paillotes.toLocaleString(),
            eie: r.infrastructures.espacesUrgences,
            eauStr: `${r.infrastructures.accesEauPct}%`,
            latrinesStr: `${r.infrastructures.latrinesSepareesPct}%`,
            solaireStr: `${r.infrastructures.energieSolairePct}%`
          }))
        }
      ];

      MinisterialPdfExportService.exportReportToPdf({
        title: "Tableau de Bord National des Indicateurs de l'Éducation",
        subtitle: `Année Scolaire 2026-2027 · Synthèse des 8 DRENs et 22 890 établissements du Niger (Cycle : ${selectedCycle})`,
        category: "RAPPORT EXÉCUTIF OFFICIEL MEN - CHANCELLERIE",
        referenceCode: `SIGEA-MEN/2026/TBN-${selectedCycle}`,
        legalBase: "Loi N° 98-12 d'Orientation du Système Éducatif & Décret N° 2021-349/PRN",
        authorName: `${currentUser.prenom} ${currentUser.nom}`,
        authorRole: currentUser.role,
        authorStructure: "Cabinet du Ministre · Direction des Statistiques et de la Planification (DEP)",
        metrics,
        sections: [
          {
            title: `1. Indicateurs Régionaux de Scolarisation & Pédagogie (Cycle : ${selectedCycle})`,
            description: "Ventilation des effectifs d'élèves, enseignants et parité filles/garçons par DREN.",
            columns: [
              { header: 'Code', key: 'code', width: 0.8 },
              { header: 'DREN (Région)', key: 'nom', width: 2 },
              { header: 'Inscrits', key: 'elevesStr', width: 1.5 },
              { header: 'Enseignants', key: 'ensStr', width: 1.2 },
              { header: 'Ratio STR', key: 'ratioStr', width: 1.2 },
              { header: 'Filles (%)', key: 'fillesStr', width: 1.2 },
              { header: 'Parité IPG', key: 'ipg', width: 1 }
            ],
            data: regionsData.map(r => ({
              code: r.code,
              nom: r.nom,
              elevesStr: r.eleves.toLocaleString(),
              ensStr: r.enseignants.toLocaleString(),
              ratioStr: `${r.ratioElevesEnseignant.global}:1`,
              fillesStr: `${r.tauxScolarisation[selectedCycle].filles}%`,
              ipg: r.tauxScolarisation[selectedCycle].ipg
            }))
          },
          {
            title: "2. État du Parc d'Infrastructures Scolaires et Couverture des Services Clés",
            description: "Suivi des salles en dur, résorption des classes paillotes et équipements WASH/Solaire.",
            columns: [
              { header: 'DREN', key: 'nom', width: 1.8 },
              { header: 'Salles en Dur', key: 'durStr', width: 1.5 },
              { header: 'Paillotes', key: 'paillotesStr', width: 1.5 },
              { header: 'EiE', key: 'eie', width: 1 },
              { header: 'Eau Potable', key: 'eauStr', width: 1.4 },
              { header: 'Latrines F/G', key: 'latrinesStr', width: 1.4 },
              { header: 'Énergie Solaire', key: 'solaireStr', width: 1.4 }
            ],
            data: regionsData.map(r => ({
              nom: r.nom,
              durStr: r.infrastructures.sallesDur.toLocaleString(),
              paillotesStr: r.infrastructures.paillotes.toLocaleString(),
              eie: r.infrastructures.espacesUrgences,
              eauStr: `${r.infrastructures.accesEauPct}%`,
              latrinesStr: `${r.infrastructures.latrinesSepareesPct}%`,
              solaireStr: `${r.infrastructures.energieSolairePct}%`
            }))
          },
          {
            title: "3. Indicateurs de Résilience Scolaire par Commune (Réfugiés, PDI, Continuité)",
            description: "Suivi communal du taux de scolarisation des enfants réfugiés, du ratio personnel/élèves en zone de crise et de la continuité pédagogique.",
            columns: [
              { header: 'Commune', key: 'commune', width: 1.8 },
              { header: 'DREN', key: 'region', width: 1.2 },
              { header: 'Réfugiés (%)', key: 'refPct', width: 1.2 },
              { header: 'Élèves PDI', key: 'pdi', width: 1.1 },
              { header: 'Ratio Crise', key: 'ratio', width: 1.1 },
              { header: 'Continuité', key: 'continuite', width: 1.2 }
            ],
            data: communeResilienceList.map(c => ({
              commune: c.commune,
              region: c.region,
              refPct: `${c.tauxScolarisationRefugiesPct}%`,
              pdi: c.elevesPdi.toLocaleString('fr-FR'),
              ratio: `${c.ratioPersonnelEleves}:1`,
              continuite: `${c.tauxContinuitePedagogiquePct}%`
            }))
          }
        ],
        recommendations: [
          "Prioriser l'affectation des nouveaux enseignants contractuels dans les DREN présentant un ratio supérieur à 60:1 (Tillabéri, Tahoua).",
          "Accélérer le remplacement des classes paillotes par des modules sécurisés en matériaux locaux durables.",
          "Renforcer l'équipement solaire photovoltaïque des collèges et lycées en zones rurales déconnectées."
        ],
        notes: [
          "Rapport officiel certifié conforme aux normes du Ministère de l'Éducation Nationale de la République du Niger.",
          "Intégrité garantie par horodatage cryptographique WORM et signature électronique réglementée (Loi 2017-28).",
          "Conformité stricte avec la Loi N° 98-12 d'Orientation et le Décret N° 2021-349/PRN."
        ],
        includeSeal: true,
        includeSignature: true,
        signataireAutorite: "Dr. Boubacar HASSANE",
        signataireTitre: "Le Secrétaire Général du Ministère",
        filename: `SIGEA_Tableau_Bord_National_Indicateurs_${new Date().toISOString().slice(0, 10)}.pdf`
      });

      setExportNotice('Rapport de synthèse PDF certifié conforme aux normes MEN généré avec succès !');
      setTimeout(() => setExportNotice(null), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Toast de confirmation d'export */}
      {exportNotice && (
        <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {exportNotice}
          </span>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono">EXPORTATION RÉUSSIE</span>
        </div>
      )}

      {/* 0. Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="DASHBOARD"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal || (() => setIsActorInterconnectionModalOpen(true))}
        onOpenDelegationModal={onOpenDelegationModal || (() => setIsDelegationModalOpen(true))}
      />

      {/* 1. EN-TÊTE EXÉCUTIF GOVTECH POUR LE MINISTRE, LA PRIMATURE, LES PTF ET LES ACTEURS */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <span>République du Niger · Année Scolaire 2026–2027</span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-300">8 DREN · 67 DDEP · 266 Communes · 22 890 UEI</span>
            </div>

            <h2
              className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Tableau de Bord Exécutif de l&apos;Éducation Nationale
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {executiveLens === 'MINISTRE' &&
                'Pilotage régalien consolidé : scolarisation TBS/TNS, parité F/G, déficit d\'encadrement UNESCO, résorption des paillotes et performance inter-directions.'}
              {executiveLens === 'CAMOS_PTF' &&
                'Suivi conjoint Primature (CAMOS) & Partenaires Techniques et Financiers (FCSE) : décaissements mutualisés, seuil d\'absorption 75%, ILD et additionnalité État.'}
              {executiveLens === 'TERRITOIRES' &&
                'Supervision déconcentrée des 8 DREN/URSE et 266 Communes (ANFICT) : péréquation, continuité pédagogique en zone de crise et réceptions 63m².'}
              {executiveLens === 'ECOLES' &&
                'Suivi de proximité des établissements, écoles de villages et CGDES/COGES : présence journalière, cantines, dotations WASH/solaire et kits ESU.'}
            </p>

            {/* Sélecteur d'angle exécutif + Accès 1 clic Cockpit 3D CAMOS */}
            <div className="pt-1 flex flex-wrap items-center gap-1.5">
              {[
                { id: 'MINISTRE' as const, label: 'Cabinet Ministre & SG' },
                { id: 'CAMOS_PTF' as const, label: 'Primature CAMOS & PTF' },
                { id: 'TERRITOIRES' as const, label: '8 DREN & Communes' },
                { id: 'ECOLES' as const, label: 'Écoles & CGDES' }
              ].map((lens) => (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setExecutiveLens(lens.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    executiveLens === lens.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                  }`}
                >
                  {lens.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => onNavigateToModule('CAMOS_PRIMATURE', 'camos_cockpit_3d')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Cockpit 3D CAMOS</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4 Indicateurs de Synthèse Haute Lisibilité (sans backdrop-blur) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2.5 shrink-0 xl:w-[370px]">
            <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-xl">
              <div className="text-[11px] font-medium text-slate-400">
                {executiveLens === 'CAMOS_PTF' ? 'Décaissement FCSE' : 'Taux Scolarisation'}
              </div>
              <div className="text-xl font-black text-amber-300 tabular-nums mt-0.5">
                {executiveLens === 'CAMOS_PTF' ? '79.3%' : '78.4%'}
              </div>
              <div className="text-[11px] text-emerald-400 font-semibold">
                {executiveLens === 'CAMOS_PTF' ? '124.1 / 156.4 Mds FCFA' : '+4.3 pts vs 2023'}
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-xl">
              <div className="text-[11px] font-medium text-slate-400">
                {executiveLens === 'CAMOS_PTF' ? 'Absorption DREN' : 'Indice Parité F/G'}
              </div>
              <div className="text-xl font-black text-white tabular-nums mt-0.5">
                {executiveLens === 'CAMOS_PTF' ? '81.9%' : '0.92'}
              </div>
              <div className="text-[11px] text-slate-300">
                {executiveLens === 'CAMOS_PTF' ? 'Seuil PTF 75% dépassé' : 'Cible PSEF : 1.00'}
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-xl">
              <div className="text-[11px] font-medium text-slate-400">
                {executiveLens === 'ECOLES' ? 'Présence Terrain' : 'Ratio Élèves / Maître'}
              </div>
              <div className="text-xl font-black text-white tabular-nums mt-0.5">
                {executiveLens === 'ECOLES' ? `${presenceToday}%` : '56 : 1'}
              </div>
              <div className="text-[11px] text-amber-300 font-medium">
                {executiveLens === 'ECOLES' ? '22 890 UEI actives' : 'Norme UNESCO 40:1'}
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-xl">
              <div className="text-[11px] font-medium text-slate-400">Continuité ESU / Crise</div>
              <div className="text-xl font-black text-emerald-300 tabular-nums mt-0.5">
                {resilienceSummary.tauxMoyenContinuitePct}%
              </div>
              <div className="text-[11px] text-slate-300 tabular-nums">
                {resilienceSummary.totalCommunesSuivies} communes ESU
              </div>
            </div>
          </div>
        </div>

        {/* Barre inférieure sobre de synchronisation */}
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 min-w-0">
            <Activity className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-semibold text-slate-400 shrink-0">Dernière remontée :</span>
            <span className="truncate text-slate-100">{lastTelemetryMessage}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 text-[11px]">
            <span className="text-slate-400">
              Synchro : <strong className="text-slate-100 font-mono">{lastRefreshed}</strong>
            </span>
            <button
              type="button"
              onClick={() => setIsLiveStreaming(!isLiveStreaming)}
              className="px-2.5 py-1 rounded-lg font-bold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 cursor-pointer whitespace-nowrap"
            >
              {isLiveStreaming ? 'Actualisation Auto : Active' : 'Actualisation en Pause'}
            </button>
          </div>
        </div>
      </div>

      {/* BANNIÈRE VUE ADAPTATIVE : EXPLICATION DES PRIORITÉS MINISTÉRIELLES */}
      {isAdaptiveView && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="p-3.5 bg-rose-950 text-white rounded-2xl border border-rose-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-900 border border-rose-700 shrink-0">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="font-black text-rose-100 flex items-center gap-2">
                <span className="text-sm">Mode Vue Adaptative Ministérielle Actif</span>
                <span className="text-[10px] bg-rose-700 text-white px-2 py-0.5 rounded font-mono font-bold tracking-wide">
                  PRIORITÉS RÉGALIENNES
                </span>
              </div>
              <p className="text-[11px] text-rose-200/90 mt-0.5 leading-relaxed">
                Widgets et indicateurs réorganisés par niveau d&apos;urgence : <strong>1. Alertes terrain DREN</strong> &gt; <strong>2. Échéances réglementaires</strong> &gt; <strong>3. KPIs sous seuils critiques</strong>.
              </p>
            </div>
          </div>
          <button
            onClick={handleToggleAdaptiveView}
            className="px-3 py-1.5 bg-rose-800 hover:bg-rose-700 rounded-xl text-xs font-bold text-white shrink-0 self-start sm:self-auto cursor-pointer transition-colors"
          >
            Quitter la vue adaptative
          </button>
        </motion.div>
      )}

      {/* SECTION SUPPORT À LA DÉCISION STRATÉGIQUE (CABINETS EXÉCUTIFS) */}
      {showStrategicDecisionSupport && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mb-2"
        >
          <StrategicDecisionSupport
            currentUser={currentUser}
            defaultMode={currentUser.niveau === 1 ? 'PRESIDENTIAL' : 'MINISTERIAL'}
            onNavigateToModule={onNavigateToModule}
          />
        </motion.div>
      )}

      {/* RÉORGANISATION DYNAMIQUE SELON LE MODE ADAPTATIF */}
      {isAdaptiveView ? (
        <>
          {/* Priorité 1 : Urgences et Alertes DREN au sommet */}
          <SectionAlertesPrioritairesDREN
            currentUser={currentUser}
            onNavigateToModule={onNavigateToModule}
          />
          {/* Priorité 2 : Timeline des échéances imminentes */}
          <TimelineEcheancesWidget onNavigateToModule={onNavigateToModule} />
        </>
      ) : (
        <>
          {/* 1.5. WIDGET TIMELINE SYNCHRONISÉE : ÉCHÉANCES CRITIQUES & NOTIFICATIONS NATIONALES */}
          <TimelineEcheancesWidget onNavigateToModule={onNavigateToModule} />

          {/* 1.8. SECTION D'ALERTES PRIORITAIRES DREN : VISITES PÉDAGOGIQUES EXPIRÉES OU REQUISES */}
          {(isDrenRole || showDrenPriorityAlerts) && (
            <SectionAlertesPrioritairesDREN
              currentUser={currentUser}
              onNavigateToModule={onNavigateToModule}
            />
          )}
        </>
      )}

      {/* 1.82. WIDGET CALENDRIER PERSONNEL DE L'UTILISATEUR CONNECTÉ (TÂCHES & RÉUNIONS À VENIR) */}
      <PersonalCalendarWidget
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* 1.83. CONSEILS PROACTIFS : ACTIONS PRIORITAIRES SUR ÉCHÉANCES WORKFLOWS */}
      <ProactiveWorkflowAdviceWidget
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* 1.84. VEILLE TEMPS RÉEL CRISES & URGENCES (SYNCHRONISÉE MODULE ESU) */}
      <RealTimeCrisisAlertsWidget
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* 1.845. ALERTES PROACTIVES RH & MOBILITÉ : ANTICIPATION DES POSTES VACANTS */}
      <ProactiveHrVacancyAlertsWidget
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* Toast de partage / réorganisation */}
      {shareToast && (
        <div className="p-2.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 rounded-xl text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {shareToast}
          </span>
          <span className="text-[10px] text-amber-800 dark:text-amber-300 font-mono">DASHBOARD SIGEA</span>
        </div>
      )}

      {/* 1.85. PERFORMANCE GLOBALE TRANSVERSALE (FINANCE × RH × PÉDAGOGIE) */}
      <GlobalPerformanceIndexCard
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* 1.88. SYSTÈME D'ALERTE PRÉDICTIVE (ABANDON SCOLAIRE & BESOINS INFRASTRUCTURES) */}
      <PredictiveAlertSystem
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* 1.9. BAROMÈTRE TRANSVERSAL QUALITÉ DE SERVICE (IQSE) & FIABILITÉ STATISTIQUE INTER-MODULES */}
      {(() => {
        const obsSnap = CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
        const topAlerts = CrossModuleAnalyticsService.getCrossModuleCorrelations().slice(0, 3);
        return (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4.5 shadow-xs space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                      Baromètre Transversal Qualité de Service &amp; Fiabilité des Données
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700 tabular-nums">
                      IQSE {obsSnap.indiceQualiteServiceGlobal}%
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-700 tabular-nums">
                      Fiabilité IFD {obsSnap.indiceFiabiliteDonneesGlobal}%
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700 tabular-nums">
                      {obsSnap.activeAnticipationAlertsCount} signaux d&apos;anticipation
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Cohérence inter-modules à <strong>{obsSnap.tauxCoherenceInterModules}%</strong> · {obsSnap.totalElevesPdiSuivis.toLocaleString('fr-FR')} élèves PDI/Réfugiés suivis · {obsSnap.totalReferencementsInterministeriels} transferts interministériels actifs.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigateToModule('RAPPORTS', 'rap_observatoire_qualite')}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer flex items-center gap-1.5"
                >
                  <span>Observatoire & Rapports Croisés</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToModule('DATA_ANALYTICS', 'ana_observatoire')}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  Simulateur Planification
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              {topAlerts.map(a => (
                <div
                  key={a.id}
                  onClick={() => onNavigateToModule(a.moduleCibleId as ActiveModuleId, a.subModuleCibleId)}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 cursor-pointer transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 truncate">
                      {a.axeAnalyse}
                    </span>
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${
                      a.niveauUrgence === 'CRITIQUE'
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                    }`}>
                      {a.niveauUrgence}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">{a.titre}</div>
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold truncate">{a.valeurConstatee}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* 1.10. INDICATEURS STATISTIQUES ÉTENDUS (5 NIVEAUX) & ANTICIPATION S&E */}
      <div id="section-indicateurs-multiniveaux" className="scroll-mt-4">
        <ExtendedIndicatorsMultiLevelPanel
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      </div>

      {/* 1.11. CONSOLE D'ANTICIPATION, INTER-DIRECTIONS & SUIVI-ÉVALUATION (Ouverte via sous-menu dash_operations_se) */}
      {activeSubModule === 'dash_operations_se' && (
        <div id="section-operations-anticipation-dashboard" className="scroll-mt-4">
          <OperationsAnticipationConsole
            currentUser={currentUser}
            activeModuleId="DASHBOARD"
            initialTab="ANTICIPATION"
            onNavigateToModule={onNavigateToModule}
          />
        </div>
      )}

      {/* SECTION DÉDIÉE : ACCÈS RAPIDE & FAVORIS */}
      {favoriteIds.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50/90 via-amber-100/40 to-emerald-50/70 p-4 rounded-2xl border border-amber-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-amber-500 text-white rounded-lg shadow-2xs">
                <Star className="w-4 h-4 fill-white" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wide">
                  Accès Rapide &amp; Vos Favoris ({favoriteIds.length})
                </h3>
                <p className="text-xs sm:text-sm text-amber-900/80 dark:text-amber-300/80">
                  Rapports et métriques épinglés pour un suivi prioritaire
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-amber-800 font-medium hidden sm:inline">
                Cliquez sur l'étoile d'une carte pour ajouter ou retirer un favori
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {summaryCards
              .filter(c => favoriteIds.includes(c.id))
              .map(fav => (
                <div
                  key={`fav-${fav.id}`}
                  onClick={() => fav.targetModule && onNavigateToModule(fav.targetModule as ActiveModuleId)}
                  className="bg-white p-2.5 rounded-xl border border-amber-200 hover:border-amber-400 shadow-2xs hover:shadow-xs transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold text-slate-800 line-clamp-1">{fav.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(fav.id);
                      }}
                      className="text-amber-500 hover:text-amber-700"
                      title="Retirer des favoris"
                    >
                      <Star className="w-3 h-3 fill-amber-500" />
                    </button>
                  </div>
                  <div className="text-sm font-black text-slate-900 tabular-nums">
                    {fav.value}
                  </div>
                  <span className="text-[9px] text-emerald-700 font-semibold truncate mt-0.5">
                    {fav.trend}
                  </span>
                </div>
              ))}

            {/* Raccourci rapide vers le widget RH en direct s'il est favori */}
            {favoriteIds.includes('widget-rh-live') && (
              <div
                onClick={() => {
                  const el = document.getElementById('section-rh-live');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white p-2.5 rounded-xl border border-emerald-300 hover:border-emerald-500 shadow-2xs transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold text-emerald-950">Effectifs RH Live</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite('widget-rh-live');
                    }}
                    className="text-amber-500"
                  >
                    <Star className="w-3 h-3 fill-amber-500" />
                  </button>
                </div>
                <div className="text-sm font-black text-emerald-900 tabular-nums">123 400</div>
                <span className="text-[9px] text-slate-500">Personnel national</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. GRILLE PERSONNALISABLE DE CARTES DE SYNTHÈSE (ÉCOLES, ÉLÈVES, INSPECTIONS PÉDAGOGIQUES) */}
      <div className="space-y-3">
        {/* Barre de pilotage de la grille et filtres d'affichage */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
          {/* Filtres par thématique (groupés en barre compacte sans perte d'espace) */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-full">
            <button
              onClick={() => setSummaryCategory('ALL')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                summaryCategory === 'ALL'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
              }`}
            >
              Toutes ({summaryCards.filter(c => visibleCardIds.includes(c.id)).length})
            </button>
            <button
              onClick={() => setSummaryCategory('SCHOOLS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                summaryCategory === 'SCHOOLS'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Écoles & Établissements ({summaryCards.filter(c => c.category === 'SCHOOLS' && visibleCardIds.includes(c.id)).length})
            </button>
            <button
              onClick={() => setSummaryCategory('STUDENTS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                summaryCategory === 'STUDENTS'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Élèves & Effectifs ({summaryCards.filter(c => c.category === 'STUDENTS' && visibleCardIds.includes(c.id)).length})
            </button>
            <button
              onClick={() => setSummaryCategory('INSPECTIONS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                summaryCategory === 'INSPECTIONS'
                  ? 'bg-blue-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Inspections Pédagogiques ({summaryCards.filter(c => c.category === 'INSPECTIONS' && visibleCardIds.includes(c.id)).length})
            </button>
            <button
              onClick={() => setSummaryCategory('RESILIENCE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                summaryCategory === 'RESILIENCE'
                  ? 'bg-rose-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Résilience Scolaire ({summaryCards.filter(c => c.category === 'RESILIENCE' && visibleCardIds.includes(c.id)).length})
            </button>
          </div>

          {/* Outils de personnalisation et gouvernance (multi-lignes sans glissement horizontal) */}
          <div className="flex flex-wrap items-center gap-2 max-w-full">
            {/* Bouton Mode Vue Adaptative */}
            <button
              onClick={handleToggleAdaptiveView}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all shrink-0 whitespace-nowrap ${
                isAdaptiveView
                  ? 'bg-rose-700 text-white ring-2 ring-rose-400 shadow-xs'
                  : 'bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-900 dark:text-rose-200 border border-rose-300 dark:border-rose-700'
              }`}
              title="Réorganiser automatiquement les widgets selon les priorités ministérielles (urgences, échéances, alertes)"
            >
              <Zap className={`w-3.5 h-3.5 ${isAdaptiveView ? 'text-amber-200 fill-amber-200' : 'text-rose-700 dark:text-rose-400'}`} />
              <span>{isAdaptiveView ? 'Vue Adaptative : Active' : 'Vue Adaptative'}</span>
            </button>

            {/* Bouton Support à la Décision Stratégique (Cabinets) */}
            <button
              onClick={() => setShowStrategicDecisionSupport(!showStrategicDecisionSupport)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all shrink-0 whitespace-nowrap ${
                showStrategicDecisionSupport
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white ring-2 ring-amber-300 shadow-md'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
              }`}
              title="Afficher le Support à la Décision Stratégique (KPIs croisés Accès, Zéro Paillote, Budget)"
            >
              <Crown className="w-3.5 h-3.5 text-amber-700" />
              <span>{showStrategicDecisionSupport ? 'Masquer Décision Stratégique' : 'Décision Stratégique'}</span>
            </button>

            {/* Bouton Mode Personnalisation Drag-and-Drop */}
            <button
              onClick={() => setIsDragDropMode(!isDragDropMode)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all shrink-0 whitespace-nowrap ${
                isDragDropMode
                  ? 'bg-amber-600 text-white ring-2 ring-amber-300 shadow-md'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
              }`}
              title="Organiser les KPIs par glisser-déposer selon vos priorités métiers"
            >
              <Move className="w-3.5 h-3.5" />
              <span>{isDragDropMode ? 'Terminer Drag & Drop' : 'Mode Drag & Drop'}</span>
            </button>

            {/* Bouton Partage de Vue par URL */}
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors shrink-0 whitespace-nowrap"
              title="Partager cette vue de dashboard par URL avec permissions de lecture ou édition"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-700" />
              <span>Partager Vue URL</span>
            </button>

            {/* Sauvegarde mise en page par rôle */}
            <button
              onClick={() => handleSaveLayoutForRole()}
              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors shrink-0 whitespace-nowrap"
              title="Enregistrer cette disposition pour votre profil professionnel"
            >
              <Check className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden md:inline">Sauvegarder rôle</span>
            </button>

            <button
              onClick={handleResetDefaultLayout}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
              title="Réinitialiser la disposition par défaut"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden lg:inline">Défaut</span>
            </button>

            <button
              onClick={() => setIsCustomizeGridModalOpen(true)}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Personnaliser les cartes affichées, la densité de grille et le mode détaillé"
            >
              <Settings2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Grille</span>
            </button>
          </div>
        </div>

        {/* Message d'aide lors du mode Drag & Drop */}
        {isDragDropMode && (
          <div className="p-3 bg-amber-100/80 border border-amber-300 text-amber-950 rounded-xl text-xs flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <Move className="w-4 h-4 text-amber-700 animate-bounce" />
              <strong>Mode Personnalisation Drag-and-Drop Actif :</strong> Glissez les cartes pour modifier leur ordre selon vos priorités.
            </span>
            <button
              onClick={() => setIsDragDropMode(false)}
              className="px-2.5 py-1 bg-amber-600 text-white font-bold rounded-lg text-[11px]"
            >
              Terminer
            </button>
          </div>
        )}

        {/* Grille dynamique des cartes de synthèse avec animations Framer-Motion */}
        <AnimatePresence>
          <div className={`grid ${
            gridDensity === 'cols-2' ? 'grid-cols-1 sm:grid-cols-2' :
            gridDensity === 'cols-3' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
            'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          } gap-4`}>
            {summaryCards
              .filter(card => {
                const matchesCat = summaryCategory === 'ALL' || card.category === summaryCategory;
                const isVisible = visibleCardIds.includes(card.id);
                return matchesCat && isVisible;
              })
              .sort((a, b) => {
                if (!isAdaptiveView) return 0;
                const priorityIds = [
                  'card-schools-paillotes',
                  'card-students-parity',
                  'card-schools-wash',
                  'card-students-attendance',
                  'card-inspections-compliance'
                ];
                const aPri = priorityIds.indexOf(a.id);
                const bPri = priorityIds.indexOf(b.id);
                if (aPri !== -1 && bPri !== -1) return aPri - bPri;
                if (aPri !== -1) return -1;
                if (bPri !== -1) return 1;
                return 0;
              })
              .map((card, index) => {
                const IconComp = card.icon;
                const isFav = favoriteIds.includes(card.id);

                return (
                  <motion.div
                    key={card.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                    draggable={isDragDropMode}
                    onDragStart={() => setDraggedCardIndex(index)}
                    onDragOver={(e) => {
                      if (isDragDropMode) e.preventDefault();
                    }}
                    onDrop={() => {
                      if (isDragDropMode && draggedCardIndex !== null && draggedCardIndex !== index) {
                        const newCards = [...visibleCardIds];
                        const [moved] = newCards.splice(draggedCardIndex, 1);
                        newCards.splice(index, 0, moved);
                        setVisibleCardIds(newCards);
                        setDraggedCardIndex(null);
                      }
                    }}
                    onClick={() => !isDragDropMode && card.targetModule && onNavigateToModule(card.targetModule as ActiveModuleId)}
                    className={`bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-2.5 transition-all ${card.colorBorder} cursor-pointer group hover:shadow-sm relative ${
                      isDragDropMode ? 'ring-2 ring-amber-400 ring-offset-1 cursor-grab active:cursor-grabbing' : ''
                    }`}
                  >
                    {/* Poignée de drag & drop si mode actif */}
                    {isDragDropMode && (
                      <div className="absolute top-2 left-2 p-1 bg-amber-500 text-white rounded cursor-grab">
                        <GripVertical className="w-3.5 h-3.5" />
                      </div>
                    )}

                    {isAdaptiveView && ['card-schools-paillotes', 'card-students-parity', 'card-schools-wash', 'card-students-attendance', 'card-inspections-compliance'].includes(card.id) && (
                      <div className="flex items-center gap-1 text-[9px] font-black text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-700 px-2 py-0.5 rounded-md w-fit">
                        <Flame className="w-2.5 h-2.5 text-rose-600 dark:text-rose-400" />
                        <span>Priorité Ministérielle</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 text-xs font-semibold pl-1">
                      <span className="line-clamp-1">{card.title}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(card.id);
                          }}
                          className={`p-1 rounded-md transition-colors ${
                            isFav ? 'text-amber-500 hover:text-amber-600' : 'text-slate-300 dark:text-slate-600 hover:text-amber-500'
                          }`}
                          title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                        >
                          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500' : ''}`} />
                        </button>
                        <div className={`p-2 rounded-lg ${card.colorBgIcon} shrink-0 group-hover:scale-105 transition-transform`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                        {card.value}
                      </div>
                      {card.trendType === 'live' && (
                        <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                          Temps réel
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      {card.trendType === 'positive' ? (
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : card.trendType === 'warning' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      ) : (
                        <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      )}
                      <span className={
                        card.trendType === 'positive' ? 'text-emerald-800 dark:text-emerald-300' :
                        card.trendType === 'warning' ? 'text-amber-800 dark:text-amber-300' : 'text-blue-800 dark:text-blue-300'
                      }>
                        {card.trend}
                      </span>
                    </div>

                    {isGridDetailed && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="line-clamp-1">{card.sublabel}</span>
                        <span className="font-mono font-bold text-slate-500 dark:text-slate-400 shrink-0 ml-1">
                          {card.badge}
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
          </div>
        </AnimatePresence>

        {/* WIDGET EFFECTIFS RH EN DIRECT (RECHARTS) */}
        <div id="section-rh-live" className="pt-2">
          <WidgetEffectifsRHLive
            isFavorite={favoriteIds.includes('widget-rh-live')}
            onToggleFavorite={() => toggleFavorite('widget-rh-live')}
          />
        </div>
      </div>

      {/* 3. BARRE DE COMMANDE, FILTRAGE & ACTIONS D'EXPORT DU DASHBOARD */}
      <div 
        className="bg-white dark:bg-slate-900 p-2.5 sm:p-3 rounded-xl border shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-2.5"
        style={{ borderColor: isDarkMode ? '#334155' : theme.colors.borderColorHex }}
      >
        {/* Onglets de sections d'analyse visibles sans glissement horizontal */}
        <div className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-[11px] font-semibold">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'ALL'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Vue Synthèse
          </button>
          
          <button
            onClick={() => setActiveTab('ENROLLMENT')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'ENROLLMENT'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Scolarisation
          </button>

          <button
            onClick={() => setActiveTab('RATIO')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'RATIO'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Ratios STR (40:1)
          </button>

          <button
            onClick={() => setActiveTab('INFRASTRUCTURE')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'INFRASTRUCTURE'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Infrastructures &amp; WASH
          </button>

          <button
            onClick={() => setActiveTab('REGIONAL_DETAIL')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'REGIONAL_DETAIL'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            Drill-Down
          </button>

          <button
            onClick={() => setActiveTab('INSPECTIONS_TRENDS')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'INSPECTIONS_TRENDS'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Inspections &amp; Effectifs
          </button>

          <button
            onClick={() => setActiveTab('RESILIENCE')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'RESILIENCE'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            Résilience Communale
          </button>

          <button
            onClick={() => setActiveTab('STATISTIQUES_D3')}
            className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'STATISTIQUES_D3'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            Corrélations &amp; Projections D3
          </button>
        </div>

        {/* Sélecteurs de Cycle et Boutons d'export Excel / PDF */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex flex-wrap items-center gap-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">Cycle :</span>
            <div className="flex flex-wrap p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-medium">
              {(['GLOBAL', 'PRIMAIRE', 'COLLEGE', 'LYCEE'] as EducationCycle[]).map(cycle => (
                <button
                  key={cycle}
                  onClick={() => setSelectedCycle(cycle)}
                  className={`px-2 py-1 rounded-md transition-all text-[11px] whitespace-nowrap cursor-pointer ${
                    selectedCycle === cycle
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cycle === 'GLOBAL' ? 'Tous' : cycle === 'PRIMAIRE' ? 'Primaire' : cycle === 'COLLEGE' ? 'Collèges' : 'Lycées'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block"></div>

          {/* Boutons d'export du Dashboard */}
          <button
            onClick={handleExportDashboardPdf}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-2xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-75"
            style={{ backgroundColor: '#0D8738' }}
            title="Générer le rapport PDF certifié conforme aux normes du Ministère de l'Éducation Nationale (Décret N° 2021-349/PRN)"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-200" />
            <span>PDF Certifié MEN</span>
            <span className="inline-flex items-center h-2 w-3.5 rounded-xs overflow-hidden border border-white/40 ml-0.5">
              <span className="w-1/3 h-full bg-[#E05A10]" />
              <span className="w-1/3 h-full bg-white" />
              <span className="w-1/3 h-full bg-[#0D8738]" />
            </span>
          </button>

          <button
            onClick={handleExportDashboardExcel}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-2xs transition-colors"
            title="Exporter l'ensemble des données du tableau de bord dans un classeur Excel multi-onglets"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>

          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
            title="Rafraîchir les données"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* 4. VISUALISATIONS GRAPHIQUES RECHARTS (SECTIONS DÉTAILLÉES SANS FOND NOIR) */}

      {/* SECTION 4.1 : TAUX DE SCOLARISATION (ENROLLMENT) */}
      {(activeTab === 'ALL' || activeTab === 'ENROLLMENT') && (
        <div 
          className="bg-white rounded-2xl border p-6 space-y-5 shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span 
                  className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: theme.colors.accentLight,
                    color: theme.colors.accentPrimary,
                    borderColor: theme.colors.accentPrimary
                  }}
                >
                  Indicateur 1 : Scolarisation Régionale
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Cycle sélectionné : <span className="font-bold text-slate-900">{selectedCycle}</span>
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Taux de Scolarisation par Région : Comparatif Filles vs Garçons (%)
              </h3>
              <p className="text-xs text-slate-500">
                Évaluation de la couverture scolaire et de la réduction des disparités de genre dans les 8 régions du Niger.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-[11px] text-slate-500 font-medium">Moyenne Nationale Filles</div>
                <div className="text-sm font-black text-amber-700 tabular-nums">75.1%</div>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div className="text-right">
                <div className="text-[11px] text-slate-500 font-medium">Moyenne Nationale Garçons</div>
                <div className="text-sm font-black text-emerald-800 tabular-nums">81.7%</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Graphique principal : BarChart Filles vs Garçons par Région */}
            <div className="lg:col-span-2 space-y-2">
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartEnrollmentData}
                    margin={{ top: 15, right: 15, left: -15, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="region" 
                      tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} 
                      axisLine={{ stroke: '#CBD5E1' }}
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      tick={{ fontSize: 11, fill: '#64748B' }} 
                      axisLine={{ stroke: '#CBD5E1' }}
                      unit="%"
                    />
                    {/* Tooltip clair sans fond noir */}
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white text-slate-900 p-3.5 rounded-xl shadow-xl text-xs space-y-2 border border-slate-200 min-w-[210px]">
                              <div className="font-black text-slate-900 border-b border-slate-100 pb-1.5 flex items-center justify-between">
                                <span>{label}</span>
                                <span className="text-amber-800 font-mono font-bold">Total : {data.total}%</span>
                              </div>
                              <div className="flex items-center justify-between text-amber-900 font-semibold">
                                <span className="flex items-center gap-1.5">
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#E05A10]"></span> Filles :
                                </span>
                                <span className="tabular-nums font-bold">{data.filles}%</span>
                              </div>
                              <div className="flex items-center justify-between text-emerald-900 font-semibold">
                                <span className="flex items-center gap-1.5">
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#0D8738]"></span> Garçons :
                                </span>
                                <span className="tabular-nums font-bold">{data.garcons}%</span>
                              </div>
                              <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                                <span>Indice Parité (F/G) :</span>
                                <span className="font-mono font-black text-emerald-800">
                                  {data.ipg}
                                </span>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      align="right"
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '12px' }}
                      formatter={(val) => val === 'filles' ? 'Filles (%)' : 'Garçons (%)'}
                    />
                    <Bar dataKey="filles" fill="#E05A10" name="filles" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="garcons" fill="#0D8738" name="garcons" radius={[6, 6, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 px-2">
                <span>* Données actualisées issues des recensements officiels DGE / Annuaire MEN Niger.</span>
                <span className="text-emerald-800 font-bold">Cible Stratégique PSEF 2030 : 85%</span>
              </div>
            </div>

            {/* Graphique secondaire : Évolution pluriannuelle (AreaChart) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    Trajectoire Pluriannuelle Nationale
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">2022-2027</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Progression continue du Taux Global de Scolarisation et convergence de la scolarisation des filles.
                </p>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historicalTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorGlobal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0D8738" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#0D8738" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="colorFilles" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E05A10" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#E05A10" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="annee" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis domain={[60, 90]} tick={{ fontSize: 10, fill: '#64748B' }} unit="%" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '10px', color: '#1E293B', fontSize: '11px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                      formatter={(val: any, name: any) => [
                        `${val}%`, 
                        name === 'tauxGlobal' ? 'Taux Global' : 'Filles'
                      ]}
                    />
                    <Area type="monotone" dataKey="tauxGlobal" stroke="#0D8738" strokeWidth={2} fillOpacity={1} fill="url(#colorGlobal)" />
                    <Area type="monotone" dataKey="filles" stroke="#E05A10" strokeWidth={2} fillOpacity={1} fill="url(#colorFilles)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-[11px] text-slate-700 space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>Gain net 2022-2027 :</span>
                  <span className="text-emerald-700 font-bold">+6.0 pts global (+8.3 pts filles)</span>
                </div>
                <div className="text-[10px] text-slate-500">
                  Effet combiné des cantines scolaires et de l'exonération des frais pour les jeunes filles.
                </div>
              </div>
            </div>
          </div>

          <D3MonthlyEnrollmentEvolutionChart />
        </div>
      )}

      {/* SECTION 4.2 : RATIOS ÉLÈVES / ENSEIGNANT (STUDENT-TEACHER RATIO) */}
      {(activeTab === 'ALL' || activeTab === 'RATIO') && (
        <div 
          className="bg-white rounded-2xl border p-6 space-y-5 shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Indicateur 2 : Ratios Pédagogiques & Encadrement
                </span>
                <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  Norme Cible UNESCO : 40 Élèves / Maître
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Ratios Élèves / Enseignant (STR) & Disparités Urbain-Rural
              </h3>
              <p className="text-xs text-slate-500">
                Comparaison régionale de la charge d'enseignement et évaluation des tensions d'affectation du personnel enseignant.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl text-right">
              <div className="text-[10px] uppercase font-bold text-amber-900">Déficit National Enseignants</div>
              <div className="text-base font-black text-amber-700 tabular-nums">
                {nationalTeacherDeficit.toLocaleString()} postes
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            {/* Graphique principal : BarChart des Ratios avec ligne de référence UNESCO */}
            <div className="lg:col-span-2 space-y-2">
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartRatioData}
                    margin={{ top: 20, right: 15, left: -15, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="region" 
                      tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} 
                      axisLine={{ stroke: '#CBD5E1' }}
                    />
                    <YAxis 
                      domain={[20, 75]} 
                      tick={{ fontSize: 11, fill: '#64748B' }} 
                      axisLine={{ stroke: '#CBD5E1' }}
                    />
                    {/* Tooltip clair sans fond noir */}
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const ecart = data.ratioGlobal - 40;
                          return (
                            <div className="bg-white text-slate-900 p-3.5 rounded-xl shadow-xl text-xs space-y-2 border border-slate-200 min-w-[220px]">
                              <div className="font-black text-slate-900 border-b border-slate-100 pb-1 flex items-center justify-between">
                                <span>{label}</span>
                                <span className="text-blue-700 font-mono font-bold">{data.ratioGlobal} : 1</span>
                              </div>
                              <div className="space-y-1 text-[11px]">
                                <div className="flex justify-between text-slate-700">
                                  <span>Milieu Urbain :</span>
                                  <span className="font-bold text-slate-900">{data.ratioUrbain} él. / ens.</span>
                                </div>
                                <div className="flex justify-between text-slate-700">
                                  <span>Milieu Rural :</span>
                                  <span className="font-bold text-amber-800">{data.ratioRural} él. / ens.</span>
                                </div>
                                <div className="flex justify-between text-slate-700">
                                  <span>Norme UNESCO :</span>
                                  <span className="font-bold text-emerald-800">40 : 1</span>
                                </div>
                              </div>
                              <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="text-red-700 font-semibold">Écart à la norme :</span>
                                <span className="font-black text-red-700">+{ecart} él./ens.</span>
                              </div>
                              <div className="text-[10px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-200">
                                Besoin estimé : <strong className="text-slate-900">{data.deficit.toLocaleString()} enseignants</strong>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      align="right"
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '12px' }}
                      formatter={(val) => val === 'ratioGlobal' ? 'Ratio Moyen Régional' : val === 'ratioRural' ? 'Ratio Milieu Rural' : 'Ratio Milieu Urbain'}
                    />
                    <ReferenceLine 
                      y={40} 
                      stroke="#10B981" 
                      strokeWidth={2}
                      strokeDasharray="4 4" 
                      label={{ 
                        value: 'Norme UNESCO (40:1)', 
                        fill: '#059669', 
                        fontSize: 11, 
                        fontWeight: 700,
                        position: 'top' 
                      }} 
                    />
                    <ReferenceLine 
                      y={50} 
                      stroke="#EF4444" 
                      strokeWidth={1.5}
                      strokeDasharray="3 3" 
                      label={{ 
                        value: 'Seuil Critique (50:1)', 
                        fill: '#DC2626', 
                        fontSize: 10, 
                        position: 'bottom' 
                      }} 
                    />
                    <Bar dataKey="ratioGlobal" fill="#2563EB" name="ratioGlobal" radius={[6, 6, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="ratioRural" fill="#D97706" name="ratioRural" radius={[6, 6, 0, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 px-2 gap-2">
                <span>Ligne verte : Objectif qualité de l'apprentissage (40 élèves par classe max).</span>
                <span className="text-amber-800 font-semibold">Tension maximale observée à Maradi & Zinder (64:1 en milieu rural).</span>
              </div>
            </div>

            {/* Diagnostic d'encadrement pédagogique */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  Diagnostic Sectoriel des Ratios
                </h4>
                <p className="text-xs text-slate-500">
                  Mesures correctives requises selon les directives de la DRH / MEN.
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Zones à Forte Pression (&gt;55:1)</span>
                    <span className="text-red-600 font-bold">6 DRENs sur 8</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Maradi (59:1), Zinder (59:1), Tahoua (57:1) et Tillabéri (56:1) requièrent l'activation prioritaire du plan d'affectation déconcentré.
                  </p>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Disparité Urbain / Rural</span>
                    <span className="text-amber-600 font-bold">+12 él./ens. en brousse</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Concentration des enseignants titulaires en chefs-lieux au détriment des zones rurales et nomades.
                  </p>
                </div>

                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    Action en cours : Recrutement 2026
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Déploiement de 4 500 nouveaux instituteurs contractuels d'État formés dans les Écoles Normales d'Instituteurs (ENI).
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigateToModule('STAFF_ETABLISSEMENT')}
                className="w-full py-2 text-white rounded-lg text-xs font-bold transition-all shadow-2xs hover:brightness-105 flex items-center justify-center gap-2"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <span>Consulter les Affectations RH (Module Staff)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4.3 : COUVERTURE DES INFRASTRUCTURES SCOLAIRES & BÂTI */}
      {(activeTab === 'ALL' || activeTab === 'INFRASTRUCTURE') && (
        <div 
          className="bg-white rounded-2xl border p-6 space-y-5 shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Indicateur 3 : Infrastructures & Environnement Scolaire
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Recensement national : <strong className="text-slate-800">{totalInfrastructures.totalSalles.toLocaleString()} classes</strong>
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Couverture des Bâtis, Équipements Clés et Normes WASH du Niger
              </h3>
              <p className="text-xs text-slate-500">
                Programme « Zéro classe paillote », alimentation en eau potable, électrification solaire et latrines séparées.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold rounded-lg flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                18 200 Paillotes à éradiquer
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Graphique 1 : Donut Chart Typologie des classes */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1">
                  <span>Typologie des Salles de Classe</span>
                  <span className="font-mono text-slate-500 text-[10px]">National</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Répartition des 68 150 salles répertoriées dans la base MDM.
                </p>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieInfrastructureData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {pieInfrastructureData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#FFFFFF', 
                        borderRadius: '10px', 
                        color: '#1E293B',
                        fontSize: '11px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                      }}
                      formatter={(val: any, name: any) => [
                        `${Number(val).toLocaleString()} salles (${pieInfrastructureData.find(d => d.name === name)?.pourcentage}%)`, 
                        name
                      ]}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200 text-xs">
                <div className="flex justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Dur définitif :
                  </span>
                  <span className="font-bold tabular-nums">48 500 (71.2%)</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span> Classes paillotes :
                  </span>
                  <span className="font-bold tabular-nums text-amber-700">18 200 (26.7%)</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Espaces temporaires EiE :
                  </span>
                  <span className="font-bold tabular-nums text-blue-700">1 450 (2.1%)</span>
                </div>
              </div>
            </div>

            {/* Graphique 2 : BarChart comparatif de couverture des services WASH & Équipements par Région */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">
                    Taux de Couverture des Équipements Clés par Région (%)
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Eau potable (WASH), Latrines séparées F/G et Clôtures de protection.
                  </p>
                </div>
                <span className="text-slate-500 font-mono text-[11px]">Source : DIES / MEN</span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={regionalServicesCoverageData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} unit="%" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#FFFFFF', 
                        borderRadius: '8px', 
                        color: '#1E293B',
                        fontSize: '11px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                      }}
                      formatter={(val: any, name: any) => [
                        `${val}%`, 
                        name === 'eau' ? 'Points d\'eau potable' : name === 'latrines' ? 'Latrines séparées F/G' : name === 'cloture' ? 'Clôture de sécurité' : 'Énergie solaire'
                      ]}
                    />
                    <Legend 
                      verticalAlign="top" 
                      align="right"
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
                      formatter={(val) => val === 'eau' ? 'Eau Potable' : val === 'latrines' ? 'Latrines F/G' : val === 'cloture' ? 'Clôture Sécurité' : 'Électrification Solaire'}
                    />
                    <Bar dataKey="eau" fill="#0284C7" name="eau" radius={[4, 4, 0, 0]} maxBarSize={18} />
                    <Bar dataKey="latrines" fill="#0D8738" name="latrines" radius={[4, 4, 0, 0]} maxBarSize={18} />
                    <Bar dataKey="cloture" fill="#D97706" name="cloture" radius={[4, 4, 0, 0]} maxBarSize={18} />
                    <Bar dataKey="solaire" fill="#7C3AED" name="solaire" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Barres de progression synthétiques nationales */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-600">Latrines F/G :</span>
                    <span className="font-bold text-emerald-800">{totalInfrastructures.moyenneLatrines}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${totalInfrastructures.moyenneLatrines}%` }} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-600">Eau Potable :</span>
                    <span className="font-bold text-blue-800">{totalInfrastructures.moyenneEau}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${totalInfrastructures.moyenneEau}%` }} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-600">Clôtures :</span>
                    <span className="font-bold text-amber-800">{totalInfrastructures.moyenneClotures}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-600 h-full rounded-full" style={{ width: `${totalInfrastructures.moyenneClotures}%` }} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-600">Énergie Solaire :</span>
                    <span className="font-bold text-purple-800">{totalInfrastructures.moyenneSolaire}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-600 h-full rounded-full" style={{ width: `${totalInfrastructures.moyenneSolaire}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4.4 : DRILL-DOWN RÉGIONAL INTERACTIF */}
      {(activeTab === 'ALL' || activeTab === 'REGIONAL_DETAIL') && (
        <div 
          className="bg-white rounded-2xl border p-6 space-y-5 shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                  Fiche de Bord Déconcentrée
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Inspection approfondie par Direction Régionale (DREN)
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-700" />
                Détail Territorial : DREN {selectedRegion.nom}
              </h3>
            </div>

            {/* Sélecteur de Région */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Changer de DREN :</span>
              <select
                value={selectedRegionCode}
                onChange={(e) => setSelectedRegionCode(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
              >
                {regionsData.map(r => (
                  <option key={r.code} value={r.code}>
                    {r.nom} ({r.etablissements} établissements)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grille détaillée de la région sélectionnée */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Effectif Scolarisé</div>
              <div className="text-xl font-black text-slate-900 tabular-nums">
                {selectedRegion.eleves.toLocaleString()} élèves
              </div>
              <div className="text-[11px] text-slate-600">
                Répartis dans {selectedRegion.etablissements.toLocaleString()} écoles et collèges
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Corps Enseignant Actif</div>
              <div className="text-xl font-black text-blue-700 tabular-nums">
                {selectedRegion.enseignants.toLocaleString()} enseignants
              </div>
              <div className="text-[11px] text-red-600 font-medium">
                Déficit : +{selectedRegion.ratioElevesEnseignant.deficitEnseignants.toLocaleString()} à la norme 40:1
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Taux de Réussite Bac</div>
              <div className="text-xl font-black text-emerald-700 tabular-nums">
                {selectedRegion.reussiteBac}
              </div>
              <div className="text-[11px] text-slate-600">
                Session officielle 2026 MEN
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Classes Paillotes</div>
              <div className="text-xl font-black text-amber-700 tabular-nums">
                {selectedRegion.infrastructures.paillotes.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-600">
                Contre {selectedRegion.infrastructures.sallesDur.toLocaleString()} salles en dur
              </div>
            </div>
          </div>

          {/* Comparatif par cycle de la région sélectionnée */}
          <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-700" />
                Indice de Parité Filles / Garçons à {selectedRegion.nom} :
                <span className="text-sm font-mono font-black text-amber-700">
                  {selectedRegion.tauxScolarisation.GLOBAL.ipg}
                </span>
              </div>
              <p className="text-xs text-amber-900">
                Primaire : {selectedRegion.tauxScolarisation.PRIMAIRE.filles}% filles vs {selectedRegion.tauxScolarisation.PRIMAIRE.garcons}% garçons · Collège : {selectedRegion.tauxScolarisation.COLLEGE.filles}% filles · Lycée : {selectedRegion.tauxScolarisation.LYCEE.filles}% filles.
              </p>
            </div>

            <button
              onClick={() => onNavigateToModule('AFFECTATION_ELEVES')}
              className="px-4 py-2 text-white rounded-lg text-xs font-bold transition-all shadow-2xs hover:brightness-105 whitespace-nowrap"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              Voir les listes officielles de classes
            </button>
          </div>
        </div>
      )}

      {/* SECTION 4.5 : ANALYSE DES INSPECTIONS PÉDAGOGIQUES ET DYNAMIQUE DES EFFECTIFS D'ÉLÈVES (RECHARTS) */}
      {(activeTab === 'ALL' || activeTab === 'INSPECTIONS_TRENDS') && (
        <div className="space-y-6">
          <div 
            className="bg-white rounded-2xl border p-6 space-y-6 shadow-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span 
                    className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                    style={{
                      backgroundColor: theme.colors.accentLight,
                      color: theme.colors.accentPrimary,
                      borderColor: theme.colors.accentPrimary
                    }}
                  >
                    Indicateur Spécial : Inspections Didactiques & Dynamique Temporelle
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    Couverture Nationale : <span className="font-bold text-slate-900">8 DRENs / 42 DDENs</span>
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  Cartographie des Inspections Pédagogiques & Trajectoire Pluriannuelle des Effectifs
                </h3>
                <p className="text-xs text-slate-500">
                  Suivi en temps réel des missions de terrain des inspecteurs ICEP et projection historique de la parité filles/garçons.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigateToModule('INSPECTION')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Module Inspections</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Graphique 1 : Distribution Régionale des Inspections Pédagogiques Actives */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 text-amber-600" />
                    <span>Missions d'Inspection & Enseignants Évalués par Région</span>
                  </h4>
                  <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                    {activeInspectionsCount} Missions Actives
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={regionalInspectionsData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis 
                        dataKey="region" 
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        interval={0}
                        angle={-25}
                        textAnchor="end"
                      />
                      <YAxis 
                        tick={{ fontSize: 10, fill: '#64748B' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#FFFFFF', 
                          borderColor: '#CBD5E1', 
                          borderRadius: '8px', 
                          fontSize: '11px', 
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                        }}
                        formatter={(val: any, name: any) => [
                          name === 'inspectionsActives' ? `${val} missions sur le terrain` : `${val} enseignants évalués`,
                          name === 'inspectionsActives' ? 'Inspections en cours' : 'Enseignants évalués'
                        ]}
                      />
                      <Legend 
                        wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                        formatter={(value) => value === 'inspectionsActives' ? 'Missions d\'inspection actives' : 'Enseignants évalués (/20)'}
                      />
                      <Bar dataKey="inspectionsActives" fill="#D97706" radius={[4, 4, 0, 0]} name="inspectionsActives" />
                      <Bar dataKey="enseignantsEvalues" fill="#0D8738" radius={[4, 4, 0, 0]} name="enseignantsEvalues" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Conformité didactique moyenne : <strong className="text-emerald-700">93.4%</strong></span>
                  <span>Inspecteurs mobilisés : <strong className="text-slate-900">480</strong></span>
                </div>
              </div>

              {/* Graphique 2 : Trajectoire Pluriannuelle des Effectifs d'Élèves (2022-2027) */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-emerald-700" />
                    <span>Évolution Pluriannuelle des Inscriptions Scolaires</span>
                  </h4>
                  <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                    4.36M Élèves (2026-2027)
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={studentEnrollmentTrendData}
                      margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis 
                        dataKey="annee" 
                        tick={{ fontSize: 10, fill: '#64748B' }}
                      />
                      <YAxis 
                        yAxisId="left"
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                      />
                      <YAxis 
                        yAxisId="right" 
                        orientation="right" 
                        domain={[0.7, 1.05]}
                        tick={{ fontSize: 10, fill: '#94A3B8' }}
                        tickFormatter={(v) => v.toFixed(2)}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#FFFFFF', 
                          borderColor: '#CBD5E1', 
                          borderRadius: '8px', 
                          fontSize: '11px', 
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                        }}
                        formatter={(val: any, name: any) => [
                          name === 'ipg' ? val : Number(val).toLocaleString() + ' élèves',
                          name === 'filles' ? 'Filles scolarisées' : name === 'garcons' ? 'Garçons scolarisés' : 'Indice de parité (IPG)'
                        ]}
                      />
                      <Legend 
                        wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                        formatter={(value) => value === 'filles' ? 'Filles inscrites' : value === 'garcons' ? 'Garçons inscrits' : 'Indice Parité (IPG)'}
                      />
                      <Area yAxisId="left" type="monotone" dataKey="filles" fill="#FDE68A" stroke="#D97706" fillOpacity={0.6} />
                      <Area yAxisId="left" type="monotone" dataKey="garcons" fill="#A7F3D0" stroke="#0D8738" fillOpacity={0.4} />
                      <Line yAxisId="right" type="monotone" dataKey="ipg" stroke="#7C3AED" strokeWidth={2.5} dot={{ r: 4 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Progression IPG : <strong className="text-purple-700">0.82 (2022) → 0.92 (2026)</strong></span>
                  <span>Cible Parité Parfaite : <strong className="text-emerald-700">1.00 (PSEF)</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4.6 : BIBLIOTHÈQUE KPIs DE RÉSILIENCE SCOLAIRE PAR COMMUNE */}
      {(activeTab === 'ALL' || activeTab === 'RESILIENCE') && (
        <CommuneResilienceKpiSection onNavigateToModule={onNavigateToModule} />
      )}

      {/* SECTION 4.7 : COUCHE STATISTIQUE AVANCÉE D3 (BUDGET ↔ RATIO RH ↔ RÉSULTATS) */}
      {(activeTab === 'ALL' || activeTab === 'STATISTIQUES_D3') && (
        <div id="section-statistiques-d3">
          <D3StatisticalCorrelationPanel
            currentUser={currentUser}
            compact={activeTab === 'ALL'}
            contextTag="Tableau de Bord Exécutif · Statistique D3"
          />
        </div>
      )}

      {/* 5. TABLEAU RÉCAPITULATIF TERRITORIAL COMPLET DES 8 DRENs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div 
          className="lg:col-span-2 bg-white p-6 rounded-2xl border shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700" />
                Matrice Territoriale Consolidée (8 DRENs)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Cliquez sur une région pour filtrer les indicateurs en direct
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
              8 DRENs Connectées
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Région (DREN)</th>
                  <th className="py-2.5 px-3">Établissements</th>
                  <th className="py-2.5 px-3">Élèves</th>
                  <th className="py-2.5 px-3">Ratio É/E</th>
                  <th className="py-2.5 px-3">TBS Filles</th>
                  <th className="py-2.5 px-3">Paillotes</th>
                  <th className="py-2.5 px-3 text-right">Crises</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {regionsData.map(reg => {
                  const isSelected = reg.code === selectedRegionCode;
                  return (
                    <tr 
                      key={reg.code} 
                      onClick={() => setSelectedRegionCode(reg.code)}
                      className={`cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-amber-50/80 font-bold' 
                          : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-2.5 px-3 text-slate-900 flex items-center gap-2">
                        <span 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: isSelected ? theme.colors.accentPrimary : '#94A3B8' }}
                        ></span>
                        <span className={isSelected ? 'font-black' : ''} style={{ color: isSelected ? theme.colors.accentPrimary : undefined }}>
                          {reg.nom}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">{reg.etablissements.toLocaleString()}</td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-800">{reg.eleves.toLocaleString()}</td>
                      <td className="py-2.5 px-3 tabular-nums">
                        <span className={`px-1.5 py-0.5 rounded font-mono font-bold ${
                          reg.ratioElevesEnseignant.global <= 52 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : reg.ratioElevesEnseignant.global <= 56 
                              ? 'bg-amber-100 text-amber-900' 
                              : 'bg-red-100 text-red-900'
                        }`}>
                          {reg.ratioElevesEnseignant.global} : 1
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-amber-700">
                        {reg.tauxScolarisation.GLOBAL.filles}%
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-600">
                        {reg.infrastructures.paillotes.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {reg.crises > 0 ? (
                          <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                            {reg.crises} active{reg.crises > 1 ? 's' : ''}
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-700 font-medium">0</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Raccourcis et Accès Métier aux Modules Développés */}
        <div 
          className="bg-white p-6 rounded-2xl border shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              Règles Fondamentales Actives
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Conformité stricte aux exigences contractuelles V5.0
            </p>
          </div>

          <div className="space-y-2.5">
            {/* Règle Souveraine : Paternité de la Donnée & Délégations d'Équipe */}
            <div 
              onClick={() => setIsDelegationModalOpen(true)}
              className="p-3 rounded-xl border border-amber-300 bg-amber-50/70 hover:border-amber-500 hover:bg-amber-100/60 cursor-pointer transition-all flex items-center justify-between shadow-2xs"
            >
              <div>
                <div className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-700" />
                  <span>Paternité & Délégation d'Équipe</span>
                  <span className="text-[9px] font-mono bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded font-bold">RÈGLE STRICTE</span>
                </div>
                <div className="text-[11px] text-amber-800">Modifiable par son créateur seul ou son équipe déléguée</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-amber-700" />
            </div>

            {/* Règle Qualité & Zéro Doublons MDM */}
            <div 
              onClick={() => onNavigateToModule('MDM')}
              className="p-3 rounded-xl border border-emerald-300 bg-emerald-50/60 hover:border-emerald-500 hover:bg-emerald-100/60 cursor-pointer transition-all flex items-center justify-between shadow-2xs"
            >
              <div>
                <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Zéro Doublons & Qualité MDM</span>
                  <span className="text-[9px] font-mono bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded font-bold">Score 99.4%</span>
                </div>
                <div className="text-[11px] text-emerald-800">Détection d'unicité temps réel (NPI, UEI, Matricule)</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            {/* Cartographie des Liens Inter-Modules & Acteurs */}
            <div 
              onClick={() => setIsActorInterconnectionModalOpen(true)}
              className="p-3 rounded-xl border border-blue-300 bg-blue-50/60 hover:border-blue-500 hover:bg-blue-100/60 cursor-pointer transition-all flex items-center justify-between shadow-2xs"
            >
              <div>
                <div className="text-xs font-black text-blue-950 flex items-center gap-1.5">
                  <Network className="w-3.5 h-3.5 text-blue-700" />
                  <span>Liens Acteurs & Inter-Modules</span>
                  <span className="text-[9px] font-mono bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded font-bold">Titre II CCT</span>
                </div>
                <div className="text-[11px] text-blue-800">Chaîne hiérarchique, menus et flux entrants/sortants</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-blue-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('WORKSPACE')}
              className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-black text-blue-950 flex items-center gap-1.5">
                  <span>Mon Workspace de Commandement</span>
                  <span className="text-[10px] font-mono bg-blue-200 text-blue-900 px-1.5 py-0.2 rounded font-bold">32M+ Données</span>
                </div>
                <div className="text-[11px] text-blue-700">Supérieurs directs, subordonnés & couverture jusqu'au hameau</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-blue-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('MDM')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">1.6 Règle d'Unicité (MDM)</div>
                <div className="text-[11px] text-slate-500">28 entités maîtres surveillées</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('TEXTES_JURIDIQUES')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">1.7 Base Légale Obligatoire</div>
                <div className="text-[11px] text-slate-500">Décrets & Arrêtés opposables</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('STAFF_ETABLISSEMENT')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">1.8 Staff par Établissement</div>
                <div className="text-[11px] text-slate-500">Gestion exhaustive des postes</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('AFFECTATION_ELEVES')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">1.9 Listes Élèves par Enseignant</div>
                <div className="text-[11px] text-slate-500">Mise à jour automatique en temps réel</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('ACTES_REGALIENS')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">Titre VIII: Zéro Papier Hybride</div>
                <div className="text-[11px] text-slate-500">39 actes régaliens à QR Code AES-256</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('LOGISTIQUE')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">Titre V.6: Logistique & Fournitures</div>
                <div className="text-[11px] text-slate-500">Stocks en temps réel, BL & réquisitions</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>

            <div 
              onClick={() => onNavigateToModule('CRISES_URGENCE')}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">Titre I.10: Crises & Urgences (EiE)</div>
                <div className="text-[11px] text-slate-500">Tillabéri (3), Diffa (2), Niamey (1)</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
            </div>
          </div>
        </div>
      </div>

      {/* MODAL : PERSONNALISATION DE LA GRILLE DE SYNTHÈSE */}
      {isCustomizeGridModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-emerald-800 dark:bg-slate-800 text-white p-5 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <Settings2 className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="text-base font-black text-white">Personnaliser la Grille de Synthèse</h3>
                  <p className="text-xs text-emerald-100">Sélectionnez les indicateurs en temps réel et la disposition</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomizeGridModalOpen(false)}
                className="text-emerald-100 hover:text-white p-1.5 rounded-lg hover:bg-emerald-700/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Presets rapides */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-2">
                  Préconfigurations Rapides :
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCardIds(summaryCards.map(c => c.id))}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer transition-colors"
                  >
                    Toutes les cartes ({summaryCards.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCardIds(summaryCards.filter(c => c.category === 'SCHOOLS').map(c => c.id))}
                    className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold cursor-pointer transition-colors"
                  >
                    Focus Établissements (4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCardIds(summaryCards.filter(c => c.category === 'STUDENTS').map(c => c.id))}
                    className="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold cursor-pointer transition-colors"
                  >
                    Focus Élèves (4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCardIds(summaryCards.filter(c => c.category === 'INSPECTIONS').map(c => c.id))}
                    className="px-2.5 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold cursor-pointer transition-colors"
                  >
                    Focus Inspections (4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCardIds(summaryCards.filter(c => c.category === 'RESILIENCE').map(c => c.id))}
                    className="px-2.5 py-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 font-bold cursor-pointer transition-colors"
                  >
                    Focus Résilience (4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCardIds([
                      'card-schools-total', 
                      'card-schools-paillotes', 
                      'card-students-total', 
                      'card-students-attendance', 
                      'card-inspections-missions', 
                      'card-inspections-teachers'
                    ])}
                    className="px-2.5 py-1.5 rounded-lg border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold cursor-pointer transition-colors"
                  >
                    Essentiel Décisionnel (6)
                  </button>
                </div>
              </div>

              {/* Disposition et densité */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Colonnes de la Grille :
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGridDensity('cols-4')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        gridDensity === 'cols-4' 
                          ? 'bg-slate-900 text-white shadow-2xs' 
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      4 Colonnes (Large)
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridDensity('cols-3')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        gridDensity === 'cols-3' 
                          ? 'bg-slate-900 text-white shadow-2xs' 
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      3 Colonnes
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridDensity('cols-2')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        gridDensity === 'cols-2' 
                          ? 'bg-slate-900 text-white shadow-2xs' 
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      2 Colonnes
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Niveau de Détail :
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800 pt-1">
                    <input
                      type="checkbox"
                      checked={isGridDetailed}
                      onChange={(e) => setIsGridDetailed(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                    />
                    <span>Afficher sous-indicateurs et badges</span>
                  </label>
                </div>
              </div>

              {/* Sélection individuelle des cartes */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-2">
                  Activer / Désactiver les Cartes Individuellement ({visibleCardIds.length} / {summaryCards.length}) :
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {summaryCards.map(card => {
                    const isChecked = visibleCardIds.includes(card.id);
                    return (
                      <label 
                        key={card.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isChecked 
                            ? 'bg-white border-slate-300 shadow-2xs' 
                            : 'bg-slate-50 border-slate-200 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setVisibleCardIds(prev => [...prev, card.id]);
                              } else {
                                setVisibleCardIds(prev => prev.filter(id => id !== card.id));
                              }
                            }}
                            className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{card.title}</div>
                            <div className="text-[10px] text-slate-500">{card.categoryLabel}</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-800 text-[11px]">
                          {card.value}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setVisibleCardIds(summaryCards.map(c => c.id))}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Réinitialiser Tout
              </button>
              <button
                type="button"
                onClick={() => setIsCustomizeGridModalOpen(false)}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold cursor-pointer shadow-xs transition-colors"
              >
                Appliquer les Modifications
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : GOUVERNANCE & DÉLÉGATIONS D'ÉQUIPE */}
      <DelegationManagementModal
        currentUser={currentUser}
        isOpen={isDelegationModalOpen}
        onClose={() => setIsDelegationModalOpen(false)}
      />

      {/* MODAL : CARTOGRAPHIE DES LIENS ACTEURS & MODULES */}
      <ActorInterconnectionModal
        currentUser={currentUser}
        isOpen={isActorInterconnectionModalOpen}
        onClose={() => setIsActorInterconnectionModalOpen(false)}
        onOpenDelegationModal={() => {
          setIsActorInterconnectionModalOpen(false);
          setIsDelegationModalOpen(true);
        }}
        onNavigateToModule={onNavigateToModule}
      />

      {/* MODAL : PARTAGER LA VUE DU DASHBOARD PAR URL */}
      <ModalShareDashboardView
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        currentRole={currentUser.role}
        visibleCardIds={visibleCardIds}
        gridDensity={gridDensity}
        selectedCategory={summaryCategory}
      />
    </div>
  );
};
