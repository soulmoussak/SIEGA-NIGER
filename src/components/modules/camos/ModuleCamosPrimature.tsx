/**
 * Module Spécialisé eGov / GovTech — CAMOS (Cellule d'Appui à la Mise en Œuvre et de Suivi)
 * Rattachée au Cabinet du Premier Ministre (Primature — République du Niger)
 * Pilotage intégral PSEF / PTSEF / FCSE · Tableau de Bord 3D Spatial · Chaînes d'Approbation
 * Coordination 6 Ministères + 8 PTF + 8 DREN/URSE + ANFICT Communes + Villages/CGDES
 */

import React, { useState, useMemo, useEffect, Suspense, lazy } from 'react';
import {
  Landmark,
  Box,
  Building2,
  Coins,
  MapPin,
  FileCheck2,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  FileDown,
  FileSpreadsheet,
  Search,
  Plus,
  Check,
  RotateCcw,
  Crown,
  Layers,
  ShieldCheck,
  Users,
  Compass,
  Send,
  UploadCloud,
  MessageSquare,
  Activity,
  Handshake,
  ClipboardCheck,
  Calculator,
  BrainCircuit,
  Database,
  Upload,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import { ActiveModuleId } from '../../layout/Sidebar';
import { ModuleInterconnectionBar } from '../../common/ModuleInterconnectionBar';
import {
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../../common/InstitutionalHeaderBanner';
import {
  CamosPrimatureService,
  CamosLevelFilter,
  CamosApprovalChainItem,
  CamosVillageSchoolRecord
} from '../../../services/camosPrimatureService';
import type { Camos3DSelectedNode } from './Camos3DGovernanceScene';

const Camos3DGovernanceScene = lazy(() =>
  import('./Camos3DGovernanceScene').then((m) => ({ default: m.Camos3DGovernanceScene }))
);
import {
  CamosEportailDialogueService,
  CamosSystemConnector,
  CamosEportailSubmission,
  CamosActorInteractionThread
} from '../../../services/camosEportailDialogueService';
import {
  CamosGovernanceEnrichmentService,
  CamosActorPerformanceRecord,
  CamosInterministerialProtocol,
  FCSE_ELIGIBLE_DOMAINS,
  DREN_COMMUNE_CONSTRUCTION_STAGES,
  EPAS_DETAILED_PROFILES,
  SIGMAP_DAO_CHECKLIST_ITEMS
} from '../../../services/camosGovernanceEnrichmentService';
import { CamosEportailPanel } from './CamosEportailPanel';
import { CamosActorDialogueHub } from './CamosActorDialogueHub';
import { CamosActorPerformanceHub } from './CamosActorPerformanceHub';
import { CamosGovernanceProtocolsPanel } from './CamosGovernanceProtocolsPanel';
import { CamosAiCompletionForecastPanel } from './CamosAiCompletionForecastPanel';
import { CamosMealSeparationPanel } from './CamosMealSeparationPanel';
import { CamosCentralDbService, CentralSyncBundle } from '../../../services/camosCentralDbService';
import { CamosMealLessonRecord, CamosMealService } from '../../../services/camosMealService';

export type CamosSubModuleTab =
  | 'camos_cockpit_3d'
  | 'camos_acteurs_defis'
  | 'camos_gouvernance_echanges'
  | 'camos_interop_eportail'
  | 'camos_dialogue_acteurs'
  | 'camos_ministeres_psef'
  | 'camos_fcse_bailleurs'
  | 'camos_anfict_cgdes'
  | 'camos_marches_approbations'
  | 'camos_kpi_360'
  | 'camos_meal_apprentissage';

interface ModuleCamosPrimatureProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

const VALID_CAMOS_TABS: CamosSubModuleTab[] = [
  'camos_cockpit_3d',
  'camos_acteurs_defis',
  'camos_gouvernance_echanges',
  'camos_interop_eportail',
  'camos_dialogue_acteurs',
  'camos_ministeres_psef',
  'camos_fcse_bailleurs',
  'camos_anfict_cgdes',
  'camos_marches_approbations',
  'camos_kpi_360',
  'camos_meal_apprentissage'
];

export const ModuleCamosPrimature: React.FC<ModuleCamosPrimatureProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<CamosSubModuleTab>(() =>
    activeSubModule && VALID_CAMOS_TABS.includes(activeSubModule as CamosSubModuleTab)
      ? (activeSubModule as CamosSubModuleTab)
      : 'camos_cockpit_3d'
  );

  useEffect(() => {
    if (activeSubModule && VALID_CAMOS_TABS.includes(activeSubModule as CamosSubModuleTab)) {
      setActiveTab(activeSubModule as CamosSubModuleTab);
    }
  }, [activeSubModule]);

  const selectTab = (tabId: CamosSubModuleTab) => {
    setActiveTab(tabId);
    onNavigateToModule('CAMOS_PRIMATURE', tabId);
  };

  const [selectedLevel, setSelectedLevel] = useState<CamosLevelFilter>('TOUS');
  const [selectedMinistryId, setSelectedMinistryId] = useState<string>('ALL');
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [syncVersion, setSyncVersion] = useState(0);
  const [mealVoletPref, setMealVoletPref] = useState<'COMPARATIF' | 'MINISTERES_ETAT' | 'PARTENAIRES_PTF'>(
    'COMPARATIF'
  );

  // Données métier chargées depuis CamosPrimatureService
  const ministries = useMemo(() => CamosPrimatureService.getMinistries(), []);
  const partners = useMemo(() => CamosPrimatureService.getFcsePartners(), []);
  const audits = useMemo(() => CamosPrimatureService.getFcseAudits(), []);
  const regions = useMemo(() => CamosPrimatureService.getRegionalDrenUrseNodes(), []);
  const communesAnfict = useMemo(() => CamosPrimatureService.getAnfictCommunes(), []);
  const allKpis360 = useMemo(() => CamosPrimatureService.getAllModulesKpiMatrix(), [syncVersion]);

  const [villages, setVillages] = useState<CamosVillageSchoolRecord[]>(() =>
    CamosPrimatureService.getVillagesAndSchools()
  );
  const [approvals, setApprovals] = useState<CamosApprovalChainItem[]>(() =>
    CamosPrimatureService.getApprovalChains()
  );
  const [connectors, setConnectors] = useState<CamosSystemConnector[]>(() =>
    CamosEportailDialogueService.getConnectors()
  );
  const [eportailSubmissions, setEportailSubmissions] = useState<CamosEportailSubmission[]>(() =>
    CamosEportailDialogueService.getEportailSubmissions()
  );
  const [dialogueThreads, setDialogueThreads] = useState<CamosActorInteractionThread[]>(() =>
    CamosEportailDialogueService.getInteractionThreads()
  );
  const [prefillDialogueFilter, setPrefillDialogueFilter] = useState<{
    actorStructure: string;
    systemId: string;
  } | null>(null);
  const [actorPerformances, setActorPerformances] = useState<CamosActorPerformanceRecord[]>(() =>
    CamosGovernanceEnrichmentService.getAllActorPerformances()
  );
  const [protocols, setProtocols] = useState<CamosInterministerialProtocol[]>(() =>
    CamosGovernanceEnrichmentService.getProtocols()
  );
  const [mealLessons, setMealLessons] = useState<CamosMealLessonRecord[]>(() =>
    CamosMealService.getLessons()
  );
  const [prefillActorPerfFilter, setPrefillActorPerfFilter] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = CamosCentralDbService.subscribe(() => {
      setSyncVersion((v) => v + 1);
      setApprovals(CamosPrimatureService.getApprovalChains());
      setVillages(CamosPrimatureService.getVillagesAndSchools());
      setConnectors(CamosEportailDialogueService.getConnectors());
      setEportailSubmissions(CamosEportailDialogueService.getEportailSubmissions());
      setDialogueThreads(CamosEportailDialogueService.getInteractionThreads());
      setActorPerformances(CamosGovernanceEnrichmentService.getAllActorPerformances());
      setProtocols(CamosGovernanceEnrichmentService.getProtocols());
      setMealLessons(CamosMealService.getLessons());
    });
    return unsubscribe;
  }, []);
  const [daoChecklistState, setDaoChecklistState] = useState<Record<string, boolean>>({
    'CHK-1': true,
    'CHK-2': true,
    'CHK-4': true,
    'CHK-7': true
  });
  const [cgdesSimInput, setCgdesSimInput] = useState({
    elevesInscrits: 240,
    tauxFillesPct: 49,
    distanceKm: 52,
    elevesPdi: 28,
    paeValide: true
  });

  const cgdesSimResult = useMemo(
    () => CamosGovernanceEnrichmentService.computeCgdesSubsidyFormula(cgdesSimInput),
    [cgdesSimInput]
  );

  const openThreadsCount = useMemo(
    () => dialogueThreads.filter((t) => t.statut !== 'CLOTURE').length,
    [dialogueThreads]
  );

  const offlineSubEntitiesCount = useMemo(
    () =>
      connectors
        .flatMap((c) => c.sousEntites)
        .filter((se) => se.modeConnexion === 'MANUEL_EPORTAIL').length,
    [connectors]
  );

  const criticalActorsCount = useMemo(
    () => actorPerformances.filter((a) => a.statutPerformance !== 'PERFORMANT').length,
    [actorPerformances]
  );

  const summary = useMemo(
    () => CamosPrimatureService.getExecutiveSummary(),
    [approvals, villages, syncVersion]
  );

  const liveAggregation = useMemo(
    () => CamosPrimatureService.getLiveSigeaLineByLineAggregation(),
    [syncVersion, approvals, villages, mealLessons]
  );

  const [selected3DNode, setSelected3DNode] = useState<Camos3DSelectedNode | null>({
    kind: 'PRIMATURE',
    id: 'CAMOS_CENTRE',
    label: 'Primature · Cellule CAMOS',
    subtitle: 'Cabinet du Premier Ministre · Pilotage PSEF / PTSEF & FCSE',
    metricLabel: 'Budget Consolidé & FCSE',
    metricValue: `${summary.budgetTotalSecteurMds} Mds FCFA · ${summary.tauxDecaissementFcsePct}% FCSE`,
    secondaryValue: `${summary.partDecentraliseePct}% crédits décentralisés (8 DREN / 266 Communes / CGDES)`,
    statusColor: 'emerald'
  });

  // État formulaire nouveau dossier d'approbation eGov
  const [showNewDossierForm, setShowNewDossierForm] = useState(false);
  const [newDossier, setNewDossier] = useState({
    titre: '',
    categorie: 'MARCHE_SIGMAP' as CamosApprovalChainItem['categorie'],
    procedureType: 'AOO' as CamosApprovalChainItem['procedureType'],
    entiteInitiatrice: 'ANFICT / URSE Régionale',
    ministereOuRegion: 'Tillabéri (Communes Rurales)',
    montantFcfa: 450000000,
    commentaireActuel: 'Dossier complet vérifié conformément aux normes PSEF / FCSE.'
  });
  const [approvalNotes, setApprovalNotes] = useState<Record<string, string>>({});

  // État formulaire nouvelle fiche village/CGDES
  const [showNewVillageForm, setShowNewVillageForm] = useState(false);
  const [newVillage, setNewVillage] = useState({
    village: '',
    hameauOuCampement: '',
    commune: 'Téra',
    departement: 'Téra',
    regionCode: 'TIL',
    regionNom: 'Tillabéri',
    nomEcole: '',
    typeUnite: 'ECOLE_PRIMAIRE' as CamosVillageSchoolRecord['typeUnite'],
    distanceChefLieuKm: 45,
    elevesInscrits: 210,
    fillesPct: 48,
    elevesPdi: 18,
    enseignantsActifs: 4,
    sallesEnDur: 3,
    classesPaillotes: 2,
    cantineActive: true,
    forageWash: true,
    kitSolaire: false,
    subventionCgdesFcfa: 650000,
    paeValide: true,
    statutUrgence: 'NORMAL' as CamosVillageSchoolRecord['statutUrgence'],
    coordonneesGps: '14.120°N, 0.850°E'
  });

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4200);
  };

  const handleExportSyncBundle = () => {
    const bundle = CamosCentralDbService.exportSyncBundle(`${currentUser.prenom} ${currentUser.nom}`);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SIGEA_CAMOS_SyncBundle_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(
      `Paquet JSON centralisé exporté (${bundle.collectionsCount} collections · ${bundle.totalRecords} enregistrements · ${bundle.checksumSha256Like}).`
    );
  };

  const handleImportSyncFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as CentralSyncBundle;
        const res = CamosCentralDbService.importSyncBundle(parsed);
        setSyncVersion((v) => v + 1);
        notify(
          `Synchronisation importée : ${res.importedCollections} collections et ${res.totalRecords} enregistrements consolidés.`
        );
      } catch {
        notify('Fichier JSON de synchronisation SIGEA invalide ou incompatible.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredMinistries = useMemo(() => {
    if (selectedMinistryId === 'ALL') return ministries;
    return ministries.filter((m) => m.id === selectedMinistryId);
  }, [ministries, selectedMinistryId]);

  const filteredVillages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return villages.filter((v) => {
      if (selectedRegionCode !== 'ALL' && v.regionCode !== selectedRegionCode) return false;
      if (!q) return true;
      return (
        v.village.toLowerCase().includes(q) ||
        v.commune.toLowerCase().includes(q) ||
        v.nomEcole.toLowerCase().includes(q) ||
        v.regionNom.toLowerCase().includes(q)
      );
    });
  }, [villages, selectedRegionCode, searchQuery]);

  const filteredKpis360 = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allKpis360.filter((k) => {
      if (selectedLevel !== 'TOUS' && k.niveauCible !== selectedLevel) return false;
      if (!q) return true;
      return (
        k.moduleNom.toLowerCase().includes(q) ||
        k.indicateur.toLowerCase().includes(q) ||
        k.acteurSource.toLowerCase().includes(q)
      );
    });
  }, [allKpis360, selectedLevel, searchQuery]);

  const fcseChartData = useMemo(
    () =>
      partners.map((p) => ({
        sigle: p.sigle,
        engage: p.engagementMdsFcfa,
        decaisse: p.decaisseMdsFcfa,
        tauxPct: p.tauxDecaissementPct
      })),
    [partners]
  );

  const handleApprovalAction = (
    dossierId: string,
    action: 'APPROVE_NEXT' | 'REQUEST_REVISION' | 'ESCALATE_PRIMATURE'
  ) => {
    const note = approvalNotes[dossierId] || '';
    const updated = CamosPrimatureService.advanceApprovalDossier(dossierId, action, note, currentUser);
    setApprovals(updated);
    setApprovalNotes((prev) => ({ ...prev, [dossierId]: '' }));
    notify(
      action === 'APPROVE_NEXT'
        ? 'Visa eGov enregistré et scellé SHA-256 — Dossier transmis à l\'étape suivante.'
        : action === 'ESCALATE_PRIMATURE'
          ? 'Dossier inscrit à l\'arbitrage du Comité de Pilotage Primature / CAMOS.'
          : 'Demande de révision motivée notifiée à l\'entité initiatrice.'
    );
  };

  const handleCreateDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDossier.titre.trim()) return;
    const created = CamosPrimatureService.createApprovalDossier(newDossier, currentUser);
    setApprovals((prev) => [created, ...prev]);
    setShowNewDossierForm(false);
    setNewDossier((p) => ({ ...p, titre: '' }));
    notify(`Nouveau dossier eGov ${created.reference} soumis au circuit d'approbation CAMOS.`);
  };

  const handleCreateVillage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVillage.village.trim() || !newVillage.nomEcole.trim()) return;
    const regObj = regions.find((r) => r.code === newVillage.regionCode);
    const created = CamosPrimatureService.addVillageSchoolRecord(
      {
        ...newVillage,
        regionNom: regObj ? regObj.nom : newVillage.regionNom
      },
      currentUser
    );
    setVillages((prev) => [created, ...prev]);
    setShowNewVillageForm(false);
    setNewVillage((p) => ({ ...p, village: '', nomEcole: '' }));
    notify(`Unité villageoise ${created.nomEcole} enregistrée dans le référentiel CAMOS/CGDES.`);
  };

  return (
    <div className="space-y-3">
      <ModuleInterconnectionBar
        currentModuleId="CAMOS_PRIMATURE"
        currentUser={currentUser}
        activeSubMenuLabel={activeTab}
        onNavigateToModule={onNavigateToModule}
      />

      {toastMsg && (
        <div className="p-2.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#16A34A]/40 dark:border-emerald-700 text-[#064E3B] dark:text-emerald-100 text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </span>
          <span className="text-[10px] font-mono text-[#15803D] dark:text-emerald-300">PRIMATURE · WORM SHA-256</span>
        </div>
      )}

      {/* EN-TÊTE EXÉCUTIF PRIMATURE / CAMOS (THÈME OFFICIEL VERT SOUVERAIN #064E3B / #15803D) */}
      <div className="bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] dark:from-slate-950 dark:via-[#064E3B]/85 dark:to-slate-900 text-white rounded-2xl border border-[#16A34A]/40 dark:border-emerald-900 p-3.5 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-emerald-100 uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Crown className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Primature · Cabinet du Premier Ministre</span>
              </span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <span className="text-emerald-300/70" aria-hidden="true">·</span>
                <span className="text-white font-bold">Coordination PSEF / PTSEF &amp; FCSE</span>
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-white leading-tight">
              Tour de Contrôle eGov 3D — Cellule CAMOS
            </h1>
            <p className="text-xs text-emerald-50/95 max-w-3xl leading-snug">
              Supervision consolidée du Cabinet du Ministre jusqu&apos;aux écoles de villages : 6 ministères sectoriels, 8 bailleurs FCSE, 8 DREN/URSE, sous-guichet ANFICT, CGDES/COGES et chaînes de validation SIGMAP/Trésor.
            </p>
          </div>

          {/* Boutons exécutifs principaux (alignés sans écraser le titre) */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 lg:justify-end">
            <button
              type="button"
              onClick={() =>
                CamosPrimatureService.exportCamosOfficialPdf(
                  currentUser,
                  'Rapport Exécutif CAMOS — Primature & Secrétariat Technique FCSE/PSEF'
                )
              }
              className={INSTITUTIONAL_BUTTON_STYLES.heroPrimary}
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Rapport PDF Primature</span>
            </button>
            <button
              type="button"
              onClick={() => {
                CamosPrimatureService.exportKpiMatrixExcel();
                notify('Classeur Excel Matrice 360° & 8 DREN/URSE téléchargé.');
              }}
              className={INSTITUTIONAL_BUTTON_STYLES.heroSecondary}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
              <span>Export Excel 360°</span>
            </button>
            <button
              type="button"
              onClick={() => {
                selectTab('camos_cockpit_3d');
                setTimeout(() => {
                  document
                    .getElementById('camos-ai-completion-forecast')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 60);
              }}
              className={INSTITUTIONAL_BUTTON_STYLES.heroSecondary}
            >
              <BrainCircuit className="w-3.5 h-3.5 text-emerald-200" />
              <span>Prévisions IA Achèvement</span>
            </button>
            <button
              type="button"
              onClick={() => selectTab('camos_marches_approbations')}
              className={INSTITUTIONAL_BUTTON_STYLES.heroHighlight}
            >
              <FileCheck2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Visas en Attente ({summary.pendingApprovalsCount})</span>
            </button>
          </div>
        </div>

        {/* Bandeau de 5 KPIs souverains (tabular-nums) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2.5 border-t border-white/15">
          <div className="bg-[#022C22]/60 dark:bg-slate-900/80 rounded-xl p-2.5 border border-emerald-200/25 min-w-0">
            <div className="text-[11px] font-semibold text-emerald-100 leading-snug">
              Engagements &amp; Décaissements FCSE
            </div>
            <div className="text-base sm:text-lg font-black text-white tabular-nums mt-0.5 leading-tight">
              {summary.totalDecaisseFcseMds} / {summary.totalEngagementFcseMds} Mds
            </div>
            <div className="text-[11px] font-semibold text-emerald-200 tabular-nums mt-0.5 leading-snug">
              {summary.tauxDecaissementFcsePct}% décaissés (8 PTF)
            </div>
          </div>

          <div className="bg-[#022C22]/60 dark:bg-slate-900/80 rounded-xl p-2.5 border border-emerald-200/25 min-w-0">
            <div className="text-[11px] font-semibold text-emerald-100 leading-snug">
              Absorption DREN &amp; Conditionnalité
            </div>
            <div className="text-base sm:text-lg font-black text-white tabular-nums mt-0.5 leading-tight">
              {summary.tauxAbsorptionMoyenPct}%
            </div>
            <div className="text-[11px] font-semibold text-emerald-200 tabular-nums mt-0.5 leading-snug">
              Seuil tranche 75% atteint · {summary.partDecentraliseePct}% déconcentré
            </div>
          </div>

          <div className="bg-[#022C22]/60 dark:bg-slate-900/80 rounded-xl p-2.5 border border-emerald-200/25 min-w-0">
            <div className="text-[11px] font-semibold text-emerald-100 leading-snug">
              Portefeuille Interministériel PSEF
            </div>
            <div className="text-base sm:text-lg font-black text-white tabular-nums mt-0.5 leading-tight">
              {summary.budgetTotalSecteurMds} Mds FCFA
            </div>
            <div className="text-[11px] font-semibold text-emerald-200 tabular-nums mt-0.5 leading-snug">
              6 ministères · 4,36M élèves · 22 890 UEI
            </div>
          </div>

          <div className="bg-[#022C22]/60 dark:bg-slate-900/80 rounded-xl p-2.5 border border-emerald-200/25 min-w-0">
            <div className="text-[11px] font-semibold text-emerald-100 leading-snug">
              Qualité &amp; Fiabilité SIGEA (IQSE/IFD)
            </div>
            <div className="text-base sm:text-lg font-black text-white tabular-nums mt-0.5 leading-tight">
              {summary.iqseGlobal}% / {summary.ifdGlobal}%
            </div>
            <div className="text-[11px] font-semibold text-emerald-200 tabular-nums mt-0.5 leading-snug">
              {summary.elevesPdiRefugies.toLocaleString('fr-FR')} PDI/Réfugiés suivis
            </div>
          </div>

          <div className="bg-[#022C22]/60 dark:bg-slate-900/80 rounded-xl p-2.5 border border-emerald-200/25 min-w-0 sm:col-span-2 lg:col-span-1">
            <div className="text-[11px] font-semibold text-emerald-100 leading-snug">
              Conformité Fiduciaire &amp; Audits
            </div>
            <div className="text-base sm:text-lg font-black text-white tabular-nums mt-0.5 leading-tight">
              {(summary.totalIneligiblesFcfa / 1000000).toFixed(1)} M FCFA
            </div>
            <div className="text-[11px] font-semibold text-amber-200 mt-0.5 leading-snug">
              En cours d&apos;apurement · 5 axes d&apos;audit
            </div>
          </div>
        </div>
      </div>

      {/* BARRE BASE CENTRALE PARTAGÉE & SYNCHRONISATION LOCALE TEMPS RÉEL (SANS CLOUD EXTERNE) */}
      <div className="bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-200 tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#064E3B] dark:text-emerald-300">
            <Database className="w-3.5 h-3.5 text-[#15803D]" />
            <span>{liveAggregation.syncStats.storageBackend}</span>
          </span>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <span>
            <strong className="text-slate-900 dark:text-white">{liveAggregation.syncStats.activeCollections}</strong>{' '}
            collections actives ·{' '}
            <strong className="text-slate-900 dark:text-white">{liveAggregation.syncStats.totalRecords}</strong>{' '}
            enregistrements SIGEA
          </span>
          <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">|</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Bus inter-onglets :{' '}
            <strong className="text-[#15803D] dark:text-emerald-400">
              {liveAggregation.syncStats.broadcastActive ? 'Actif' : 'Local'}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSyncVersion((v) => v + 1);
              notify('Consolidation temps réel des registres SIGEA actualisée.');
            }}
            className={INSTITUTIONAL_BUTTON_STYLES.surfaceOutline}
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Actualiser Registres</span>
          </button>
          <button
            type="button"
            onClick={handleExportSyncBundle}
            className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Exporter Sync JSON</span>
          </button>
          <label className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}>
            <Upload className="w-3.5 h-3.5" />
            <span>Importer Sync JSON</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportSyncFile}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* BARRE DES 11 SOUS-MODULES CAMOS */}
      <div className="bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 flex flex-wrap items-center gap-1 shadow-2xs">
        {[
          { id: 'camos_cockpit_3d' as CamosSubModuleTab, label: 'Observatoire 3D', icon: Box },
          { id: 'camos_acteurs_defis' as CamosSubModuleTab, label: 'Perf. & Défis Acteurs', icon: Activity },
          { id: 'camos_gouvernance_echanges' as CamosSubModuleTab, label: 'Gouvernance & Protocoles', icon: Handshake },
          { id: 'camos_interop_eportail' as CamosSubModuleTab, label: 'Interop. & e-Portail', icon: UploadCloud },
          { id: 'camos_dialogue_acteurs' as CamosSubModuleTab, label: 'Dialogue Acteurs', icon: MessageSquare },
          { id: 'camos_ministeres_psef' as CamosSubModuleTab, label: '6 Ministères & EPA', icon: Building2 },
          { id: 'camos_fcse_bailleurs' as CamosSubModuleTab, label: 'FCSE, 8 PTF & Audits', icon: Coins },
          { id: 'camos_anfict_cgdes' as CamosSubModuleTab, label: 'ANFICT, Normes & Villages', icon: MapPin },
          { id: 'camos_marches_approbations' as CamosSubModuleTab, label: 'SIGMAP & Visas eGov', icon: FileCheck2 },
          { id: 'camos_kpi_360' as CamosSubModuleTab, label: 'Matrice KPIs 360°', icon: BarChart3 },
          { id: 'camos_meal_apprentissage' as CamosSubModuleTab, label: 'Suivi-Éval. & Leçons (MEAL)', icon: ClipboardCheck }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'camos_acteurs_defis') setPrefillActorPerfFilter(null);
                selectTab(tab.id);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                active
                  ? 'bg-[#064E3B] text-white border-[#16A34A] shadow-2xs'
                  : 'text-[#064E3B] dark:text-slate-200 border-transparent hover:bg-[#ECFDF5] dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-emerald-300' : 'text-[#15803D] dark:text-emerald-400'}`} />
              <span>{tab.label}</span>
              {tab.id === 'camos_acteurs_defis' && criticalActorsCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#B91C1C] text-white tabular-nums leading-none">
                  {criticalActorsCount} vig.
                </span>
              )}
              {tab.id === 'camos_gouvernance_echanges' && protocols.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#047857] text-white tabular-nums leading-none">
                  {protocols.length}
                </span>
              )}
              {tab.id === 'camos_marches_approbations' && summary.pendingApprovalsCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#15803D] text-white tabular-nums leading-none">
                  {summary.pendingApprovalsCount}
                </span>
              )}
              {tab.id === 'camos_interop_eportail' && offlineSubEntitiesCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#B45309] text-white tabular-nums leading-none">
                  {offlineSubEntitiesCount} hors-ligne
                </span>
              )}
              {tab.id === 'camos_dialogue_acteurs' && openThreadsCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#065F46] text-white tabular-nums leading-none">
                  {openThreadsCount}
                </span>
              )}
              {tab.id === 'camos_meal_apprentissage' && mealLessons.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#064E3B] text-white tabular-nums leading-none">
                  {mealLessons.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SOUS-MODULE 1 : COCKPIT 3D SPATIAL & DRILL-DOWN HIÉRARCHIQUE */}
      {activeTab === 'camos_cockpit_3d' && (
        <div className="space-y-3">
          <Suspense
            fallback={
              <div className="h-[340px] w-full rounded-2xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col items-center justify-center gap-2 text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                <div className="w-7 h-7 rounded-full border-2 border-[#15803D] border-t-transparent animate-spin" />
                <span>Initialisation de l&apos;Observatoire 3D CAMOS...</span>
              </div>
            }
          >
            <Camos3DGovernanceScene
              ministries={ministries}
              partners={partners}
              regions={regions}
              villages={villages}
              selectedNode={selected3DNode}
              onSelectNode={setSelected3DNode}
            />
          </Suspense>

          {/* Fiche d'inspection du nœud sélectionné dans la scène 3D + Défis & Solutions Acteur */}
          {selected3DNode && (() => {
            const linkedLookup = selected3DNode.kind === 'PTF' ? 'SYS-PTF-FCSE' : selected3DNode.id;
            const nodePerf = actorPerformances.find(
              (a) => a.entiteIdLie === linkedLookup || a.id === linkedLookup
            );
            return (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-2xs">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="font-mono uppercase text-slate-500 dark:text-slate-400">
                        NIVEAU 3D · {selected3DNode.kind}
                      </span>
                      {nodePerf && (
                        <>
                          <span className="text-slate-400">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-black tabular-nums">
                            Perf. Acteur {nodePerf.scorePerformanceGlobal}%
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">{selected3DNode.label}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{selected3DNode.subtitle}</p>
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums">
                      {selected3DNode.metricLabel} : <span className="font-black">{selected3DNode.metricValue}</span> ·{' '}
                      <span className="text-slate-600 dark:text-slate-400 font-normal">{selected3DNode.secondaryValue}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {nodePerf && (
                      <button
                        type="button"
                        onClick={() => {
                          setPrefillActorPerfFilter(nodePerf.sigle);
                          selectTab('camos_acteurs_defis');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#065F46] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Activity className="w-3.5 h-3.5" />
                        <span>Défis &amp; Solutions ({nodePerf.defisMajeurs.length})</span>
                      </button>
                    )}
                    {selected3DNode.kind === 'MINISTRY' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMinistryId(selected3DNode.id);
                          selectTab('camos_ministeres_psef');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>Ouvrir Fiche Ministère</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {selected3DNode.kind === 'PTF' && (
                      <button
                        type="button"
                        onClick={() => selectTab('camos_fcse_bailleurs')}
                        className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>Voir Suivi FCSE &amp; ILD</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {(selected3DNode.kind === 'REGION' || selected3DNode.kind === 'VILLAGE') && (
                      <button
                        type="button"
                        onClick={() => {
                          if (selected3DNode.kind === 'REGION') {
                            setSelectedRegionCode(selected3DNode.id);
                          }
                          selectTab('camos_anfict_cgdes');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>Explorer ANFICT &amp; Villages</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => selectTab('camos_kpi_360')}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Matrice 360°
                    </button>
                  </div>
                </div>

                {nodePerf && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5">
                      <div className="font-bold text-rose-700 dark:text-rose-400">
                        Défi prioritaire identifié :
                      </div>
                      <div className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5">
                        {nodePerf.defisMajeurs[0]?.titre || 'Aucun défi critique ouvert'}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5">
                      <div className="font-bold text-emerald-700 dark:text-emerald-400">
                        Solution en cours ({nodePerf.solutionsActives[0]?.avancementPct || 0}%) :
                      </div>
                      <div className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5">
                        {nodePerf.solutionsActives[0]?.titre || 'Plan d’action actif'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Cascade Institutionnelle du Sommet au Dernier Kilomètre */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Chaîne de Commande Intégrée : De la Primature aux Écoles de Villages
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Cliquez sur n&apos;importe quel échelon pour accéder aux données détaillées ou aux tableaux SIGEA associés.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                {
                  niveau: 'Échelon 1',
                  titre: 'Primature · CAMOS',
                  chiffre: '644,5 Mds',
                  detail: 'Arbitrage PSEF/PTSEF & FCSE',
                  action: () => selectTab('camos_fcse_bailleurs')
                },
                {
                  niveau: 'Échelon 2',
                  titre: 'Cabinet Ministre & 6 Min.',
                  chiffre: '6 Ministères',
                  detail: 'MEN, EFTP, MESRI/T, MJCAS, MFPTE, MFIN',
                  action: () => selectTab('camos_ministeres_psef')
                },
                {
                  niveau: 'Échelon 3',
                  titre: '8 DREN & 8 URSE',
                  chiffre: `${summary.tauxAbsorptionMoyenPct}% absorb.`,
                  detail: 'SIGE, Carte Scolaire & PTA/PAR',
                  action: () => selectTab('camos_anfict_cgdes')
                },
                {
                  niveau: 'Échelon 4',
                  titre: '67 DDEP & ICEP/IESG',
                  chiffre: '480 Inspect.',
                  detail: 'Suivi pédagogique & réceptions',
                  action: () => onNavigateToModule('GOUVERNANCE_TERRITORIALE_VILLAGES')
                },
                {
                  niveau: 'Échelon 5',
                  titre: '266 Communes ANFICT',
                  chiffre: 'Péréquation 45/28',
                  detail: 'Salles 63m², PMR & WASH',
                  action: () => selectTab('camos_anfict_cgdes')
                },
                {
                  niveau: 'Échelon 6',
                  titre: 'Villages & CGDES',
                  chiffre: '18 710 CGDES',
                  detail: 'PAE/PAAQ & cantines locales',
                  action: () => selectTab('camos_anfict_cgdes')
                }
              ].map((step) => (
                <button
                  key={step.niveau}
                  type="button"
                  onClick={step.action}
                  className="text-left p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 hover:bg-[#ECFDF5] dark:hover:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#15803D] transition-colors cursor-pointer space-y-0.5"
                >
                  <div className="text-[10px] font-mono font-bold text-[#15803D] dark:text-emerald-400 uppercase">
                    {step.niveau}
                  </div>
                  <div className="text-xs font-black text-[#064E3B] dark:text-white">{step.titre}</div>
                  <div className="text-sm font-black text-[#064E3B] dark:text-slate-100 tabular-nums">{step.chiffre}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">{step.detail}</div>
                </button>
              ))}
            </div>
          </div>

          {/* COCKPIT EXÉCUTIF : GRAPHIQUE RÉGIONAL 8 DREN & ALERTES PRIORITAIRES */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Comparatif Exécution Physique vs Absorption Financière (8 DREN/URSE) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-3.5 shadow-2xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-[#064E3B] dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#15803D]" />
                    <span>Exécution Physique vs Absorption Financière · 8 DREN / URSE (%)</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Comparaison des performances territoriales consolidées (seuil conditionnel de tranche FCSE à 75%).
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold bg-[#ECFDF5] dark:bg-slate-800 border border-[#16A34A]/40 dark:border-slate-700 text-[#064E3B] dark:text-emerald-300 tabular-nums">
                  Moy. {summary.tauxAbsorptionMoyenPct}% absorb.
                </span>
              </div>

              <div className="h-[235px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={regions.map((r) => ({
                      code: r.code,
                      nom: r.nom,
                      physique: r.executionPhysiquePct,
                      absorption: r.tauxAbsorptionPct
                    }))}
                    margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="code"
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#064E3B' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <Tooltip
                      formatter={(val, name) => [`${val ?? 0}%`, String(name ?? '')]}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 700 }} />
                    <Bar
                      dataKey="physique"
                      name="Exécution Physique (%)"
                      fill="#064E3B"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="absorption"
                      name="Absorption Financière (%)"
                      fill="#16A34A"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Panel Alertes Prioritaires & Arbitrages */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-3.5 shadow-2xs flex flex-col justify-between space-y-2.5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#064E3B] dark:text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#B91C1C]" />
                    <span>Alertes Prioritaires &amp; Arbitrages CAMOS</span>
                  </h3>
                  <span className="text-[10.5px] font-mono font-bold text-[#B91C1C] dark:text-rose-400 tabular-nums">
                    {criticalActorsCount + summary.pendingApprovalsCount} signaux
                  </span>
                </div>

                {/* Blocs synthétiques d'action rapide */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => selectTab('camos_marches_approbations')}
                    className="text-left p-2.5 rounded-xl bg-[#ECFDF5] dark:bg-slate-800 border border-[#16A34A]/40 hover:border-[#15803D] transition-colors cursor-pointer"
                  >
                    <div className="text-[10.5px] font-bold uppercase text-[#15803D] dark:text-emerald-300">
                      Visas eGov SIGMAP
                    </div>
                    <div className="text-base font-black text-[#064E3B] dark:text-white tabular-nums mt-0.5">
                      {summary.pendingApprovalsCount} dossiers
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">En attente d&apos;arbitrage</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab('camos_interop_eportail')}
                    className="text-left p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#064E3B] transition-colors cursor-pointer"
                  >
                    <div className="text-[10.5px] font-bold uppercase text-[#064E3B] dark:text-slate-300">
                      e-Portail Hors-Ligne
                    </div>
                    <div className="text-base font-black text-[#B45309] dark:text-amber-400 tabular-nums mt-0.5">
                      {offlineSubEntitiesCount} entités
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">Remontées manuelles</div>
                  </button>
                </div>

                {/* Top acteurs nécessitant attention */}
                <div className="space-y-1.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Entités sous vigilance ou critique
                  </div>
                  {actorPerformances
                    .filter((a) => a.statutPerformance !== 'PERFORMANT')
                    .slice(0, 3)
                    .map((act) => {
                      const isCritical = act.statutPerformance === 'CRITIQUE';
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => {
                            setPrefillActorPerfFilter(act.sigle);
                            selectTab('camos_acteurs_defis');
                          }}
                          className="w-full text-left p-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 hover:bg-[#ECFDF5] dark:hover:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 transition-colors cursor-pointer space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-[#064E3B] dark:text-white truncate">
                              {act.sigle} · {act.nomActeur}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums shrink-0 ${
                                isCritical
                                  ? 'bg-rose-50 dark:bg-rose-950/60 text-[#B91C1C] dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                              }`}
                            >
                              {act.scorePerformanceGlobal}%
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                            {act.defisMajeurs[0]?.titre || act.niveauTerritorial}
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPrefillActorPerfFilter(null);
                  selectTab('camos_acteurs_defis');
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Ouvrir la Matrice Complète Défis &amp; Solutions</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-300" />
              </button>
            </div>
          </div>

          {/* ANALYSE PRÉVISIONNELLE PAR IA DES TAUX D'ACHÈVEMENT SCOLAIRE PAR RÉGION (4 AXES D'ACTIVITÉS) */}
          <div id="camos-ai-completion-forecast">
            <CamosAiCompletionForecastPanel
              currentUser={currentUser}
              regions={regions}
              actorPerformances={actorPerformances}
              onSelectRegion={(code) => {
                setSelectedRegionCode(code);
                selectTab('camos_anfict_cgdes');
              }}
              onNotify={notify}
            />
          </div>

          {/* TABLEAU SYNTHÉTIQUE DES 8 DREN / URSE */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E2E8F0] dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] dark:bg-slate-800/70">
              <div>
                <h3 className="text-sm font-black text-[#064E3B] dark:text-white">
                  Synthèse Opérationnelle des 8 Académies / DREN &amp; Unités URSE
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Cliquez sur une région pour ouvrir le détail des communes ANFICT, chantiers et CGDES associés.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedRegionCode('ALL');
                  selectTab('camos_anfict_cgdes');
                }}
                className="text-xs font-bold text-[#064E3B] dark:text-emerald-300 hover:text-[#15803D] flex items-center gap-1 cursor-pointer"
              >
                <span>Explorer ANFICT &amp; Villages</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="camos-data-table w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="bg-[#F0FDF4] dark:bg-slate-800/90 border-b border-[#CBD5E1] dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-200">
                    <th className="py-2.5 px-3 text-left">Région / DREN &amp; URSE</th>
                    <th className="py-2.5 px-3 text-right">Dotation FCSE</th>
                    <th className="py-2.5 px-3 text-right">Exéc. Physique</th>
                    <th className="py-2.5 px-3 text-right">Absorption</th>
                    <th className="py-2.5 px-3 text-right">Écoles (Risque ESU)</th>
                    <th className="py-2.5 px-3 text-right">Élèves PDI/Réf.</th>
                    <th className="py-2.5 px-3 text-right">Statut SIGE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {regions.map((reg) => {
                    const statutBadge =
                      reg.statutSige === 'A_JOUR'
                        ? {
                            label: 'À JOUR',
                            cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          }
                        : reg.statutSige === 'RETARD_MINEUR'
                          ? {
                              label: 'RETARD MINEUR',
                              cls: 'bg-amber-50 dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            }
                          : {
                              label: 'VIGILANCE CRISE',
                              cls: 'bg-rose-50 dark:bg-rose-950/60 text-[#B91C1C] dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            };
                    return (
                      <tr
                        key={reg.code}
                        onClick={() => {
                          setSelectedRegionCode(reg.code);
                          selectTab('camos_anfict_cgdes');
                        }}
                        className="hover:bg-[#F0FDF4] dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3">
                          <div className="font-extrabold text-[#064E3B] dark:text-white">
                            {reg.nom} <span className="font-mono text-[10.5px] text-slate-500">({reg.code})</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {reg.urseResponsable} · {reg.communesCouvertes} communes · {reg.cgdesActifs.toLocaleString('fr-FR')} CGDES
                          </div>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-[#064E3B] dark:text-slate-100">
                          {reg.dotationFcseMds.toFixed(1)} Mds
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-[#064E3B] dark:text-slate-200">
                          {reg.executionPhysiquePct}%
                        </td>
                        <td className="py-2 px-3 text-right font-extrabold text-[#15803D] dark:text-emerald-400">
                          {reg.tauxAbsorptionPct}%
                        </td>
                        <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-300">
                          {reg.ecolesTotales.toLocaleString('fr-FR')}
                          {reg.ecolesRisqueEsu > 0 && (
                            <span className="ml-1 text-[#B91C1C] dark:text-rose-400 font-bold">
                              ({reg.ecolesRisqueEsu} ESU)
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-slate-700 dark:text-slate-300">
                          {reg.elevesPdiRefugies.toLocaleString('fr-FR')}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${statutBadge.cls}`}>
                            {statutBadge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SOUS-MODULE 2 : COORDINATION INTERMINISTÉRIELLE (6 MINISTÈRES & EPA) */}
      {activeTab === 'camos_ministeres_psef' && (
        <div className="space-y-3">
          <InstitutionalTrackingHeader
            variant="subtle"
            icon={Landmark}
            headingAs="h2"
            kickerSegments={['Coordination Interministérielle', '6 Ministères & EPA']}
            kickerHighlight="PSEF / PTSEF"
            title="Portefeuille Interministériel Accompagné par CAMOS (PSEF / PTSEF)"
            description="Suivi consolidé des sous-secteurs éducatifs, des agences (UNN, ANAQ-Sup, ANAB, FAFPA, CNAFA, ENI) et des appuis transversaux MFPTE & Finances."
            actions={
              <>
                <button
                  type="button"
                  onClick={() => setSelectedMinistryId('ALL')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    selectedMinistryId === 'ALL'
                      ? 'bg-[#064E3B] text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                  }`}
                >
                  Tous (6)
                </button>
                {ministries.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMinistryId(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      selectedMinistryId === m.id
                        ? 'bg-[#15803D] text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                    }`}
                  >
                    {m.sigle.split(' ')[0]}
                  </button>
                ))}
              </>
            }
          />

          <div className="rounded-xl border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/35 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-[#064E3B] dark:text-emerald-200 font-semibold">
              <strong>Cloisonnement Gouvernemental :</strong> Les budgets, réalisations et évaluations de ce volet concernent exclusivement les <strong>6 Ministères, EPA &amp; 8 DREN</strong> (séparés des appuis PTF).
            </span>
            <button
              type="button"
              onClick={() => {
                setMealVoletPref('MINISTERES_ETAT');
                selectTab('camos_meal_apprentissage');
              }}
              className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Leçons Apprises (MEAL Ministères)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredMinistries.map((m) => {
              const minPerf = actorPerformances.find((a) => a.entiteIdLie === m.id);
              return (
                <div
                  key={m.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4 space-y-3 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                          style={{ backgroundColor: m.colorHex }}
                        />
                        <h3 className="text-base font-black text-slate-900 dark:text-white">{m.sigle}</h3>
                        {minPerf && (
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                            · Perf. {minPerf.scorePerformanceGlobal}%
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{m.nomComplet}</p>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">{m.ministreTutelle}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                        {m.budgetAlloueMdsFcfa.toFixed(1)} Mds
                      </div>
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        Exécution : {m.tauxExecutionPct}%
                      </div>
                    </div>
                  </div>

                  {/* Barre d'exécution */}
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${m.tauxExecutionPct}%`, backgroundColor: m.colorHex }}
                    />
                  </div>

                  {/* Indicateurs clés du ministère */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {m.indicateursCles.map((ind) => (
                      <div
                        key={ind.label}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70"
                      >
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{ind.label}</div>
                        <div className="flex items-baseline justify-between gap-2 mt-0.5">
                          <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                            {ind.valeur}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              ind.statut === 'OPTIMAL'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : ind.statut === 'VIGILANCE'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            Cible {ind.cible}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Défis & Solutions du Ministère visibles directement */}
                  {minPerf && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-rose-700 dark:text-rose-400">
                          Défi majeur :
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefillActorPerfFilter(minPerf.sigle);
                            selectTab('camos_acteurs_defis');
                          }}
                          className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Détails Défis &amp; Solutions →
                        </button>
                      </div>
                      <div className="text-slate-800 dark:text-slate-200 font-semibold">
                        {minPerf.defisMajeurs[0]?.titre}
                      </div>
                      <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
                        <strong>Solution ({minPerf.solutionsActives[0]?.avancementPct || 0}%) :</strong>{' '}
                        {minPerf.solutionsActives[0]?.titre}
                      </div>
                    </div>
                  )}

                  {/* Programmes & Écoles / Agences supervisées */}
                  <div className="space-y-1.5 text-xs">
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      Chantiers &amp; Entités sous coordination CAMOS :
                    </div>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                      {m.programmesCles.map((prog) => (
                        <li key={prog} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{prog}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                      <strong>Structures / EPA :</strong> {m.agencesEtEpa.join(' · ')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Répertoire Établissements Publics Autonomes & Agences (FAFPA, ENI, CNAFA, UNN & 4 Écoles Ingénieurs, ANAQ-Sup, ANAB) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                Suivi Détaillé des Agences, Écoles Normales (ENI), CNAFA, UNN &amp; 4 Écoles d&apos;Ingénieurs
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Performance opérationnelle, défis et solutions en cours pour chaque organisme technique autonome sous coordination CAMOS.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {EPAS_DETAILED_PROFILES.map((epa) => (
                <div
                  key={epa.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        {epa.tutelle}
                      </div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">{epa.sigle}</h4>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">{epa.nomComplet}</div>
                    </div>
                    <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      {epa.tauxPerformancePct}%
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {epa.chiffreCle}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{epa.missionPsef}</p>
                  <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1 text-[11px]">
                    <div className="text-rose-700 dark:text-rose-400">
                      <strong>Défi :</strong> {epa.defiPrincipal}
                    </div>
                    <div className="text-emerald-800 dark:text-emerald-300">
                      <strong>Solution :</strong> {epa.solutionEnCours}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SOUS-MODULE 3 : FCSE, 8 PARTENAIRES PTF & AUDITS */}
      {activeTab === 'camos_fcse_bailleurs' && (
        <div className="space-y-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Fonds Commun Sectoriel de l&apos;Éducation (FCSE) — Suivi des 8 Bailleurs PTF
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Fonds mutualisé non affecté (créé le 5 juillet 2017 · comptes BCEAO &amp; Trésor) · Tranches conditionnelles &amp; ILD.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                  Seuil Conditionnel Tranche : 75% Absorption (Atteint : {summary.tauxAbsorptionMoyenPct}%)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMealVoletPref('PARTENAIRES_PTF');
                    selectTab('camos_meal_apprentissage');
                  }}
                  className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Leçons Apprises (MEAL PTF)</span>
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fcseChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
                  <XAxis dataKey="sigle" tick={{ fontSize: 11, fontWeight: 600 }} />
                  <YAxis tick={{ fontSize: 11 }} unit=" Mds" />
                  <Tooltip
                    formatter={(val: any, name: any) => [
                      `${Number(val).toFixed(1)} Mds FCFA`,
                      name === 'engage' ? 'Engagement FCSE' : 'Montant Décaissé'
                    ]}
                  />
                  <Legend
                    formatter={(val) => (val === 'engage' ? 'Engagements (Mds FCFA)' : 'Décaissements (Mds FCFA)')}
                  />
                  <Bar dataKey="engage" fill="#064E3B" radius={[5, 5, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="decaisse" fill="#16A34A" radius={[5, 5, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4 Domaines Éligibles FCSE & Règle Bourses ANAB vs Subventions */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                4 Domaines Éligibles FCSE &amp; Allocation Décentralisée (&gt; 80% Régions / Communes)
              </h3>
              <button
                type="button"
                onClick={() => {
                  setPrefillActorPerfFilter('Pool 8 PTF');
                  selectTab('camos_acteurs_defis');
                }}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Voir Défis &amp; Solutions PTF FCSE →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {FCSE_ELIGIBLE_DOMAINS.map((dom) => (
                <div
                  key={dom.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-black text-slate-900 dark:text-white">{dom.domaine}</h4>
                    <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      {dom.partIndicativePct}%
                    </span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {dom.depensesEligibles.map((dep) => (
                      <li key={dep} className="flex items-start gap-1">
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{dep}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 pt-1 border-t border-slate-200/80 dark:border-slate-700/80">
                    {dom.regleSpecifique}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fiches détaillées des 8 partenaires PTF (missions & objectifs) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partners.map((p) => (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: p.colorHex }} />
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">{p.sigle}</h3>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        · {p.typeContribution.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{p.nom} — {p.roleSpecifique}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                      {p.decaisseMdsFcfa.toFixed(1)} / {p.engagementMdsFcfa.toFixed(1)} Mds
                    </div>
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {p.tauxDecaissementPct}% (Seuil {p.seuilConditionnalitePct}%)
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-xl">
                  <div><strong>Mission :</strong> {p.missionPartenaire}</div>
                  <div><strong>Objectif prioritaire :</strong> {p.objectifPrioritaire}</div>
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold">
                    ILD liés : {p.ildAssocies.join(' · ')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 5 Dispositifs d'Audit & Contrôle Fiduciaire */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              Gouvernance Fiduciaire : 5 Mécanismes d&apos;Audit, RSF BCEAO &amp; Cour des Comptes
            </h3>
            <div className="table-responsive">
              <table className="camos-data-table w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="bg-[#F0FDF4] dark:bg-slate-800/90 border-b border-[#CBD5E1] dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-200">
                    <th className="py-2.5 px-3 text-left">Dispositif d&apos;Audit</th>
                    <th className="py-2.5 px-3 text-left">Organe</th>
                    <th className="py-2.5 px-3 text-left">Périodicité</th>
                    <th className="py-2.5 px-3 text-right">Apurement</th>
                    <th className="py-2.5 px-3 text-right">Inéligibles</th>
                    <th className="py-2.5 px-3 text-left">Observation CAMOS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {audits.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F0FDF4]/80 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3 font-bold text-[#064E3B] dark:text-white">{a.typeAudit}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{a.organeControle}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{a.periodicite}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#15803D] dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {a.tauxApurementPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#B45309] dark:text-amber-300 tabular-nums whitespace-nowrap">
                        {(a.depensesIneligiblesFcfa / 1000000).toFixed(1)} M FCFA
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{a.observations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SOUS-MODULE 4 : ANFICT, DREN/URSE, NORMES 63m² & VILLAGES/CGDES */}
      {activeTab === 'camos_anfict_cgdes' && (
        <div className="space-y-3">
          {/* Critères Péréquation ANFICT & Normes Techniques Salles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2.5">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Sous-Guichet Éducation ANFICT — Clé de Péréquation Communale
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Déficit Paillotes', poids: '45%', cible: 'Plage 40–50%' },
                  { label: 'Population 7–12 ans', poids: '28%', cible: 'Plage 25–30%' },
                  { label: 'Indice de Pauvreté', poids: '17%', cible: 'Plage 15–20%' },
                  { label: 'Perf. Antérieure', poids: '10%', cible: 'Seuil 10%' }
                ].map((c) => (
                  <div
                    key={c.label}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{c.label}</div>
                    <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums">{c.poids}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{c.cible}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Mécanisme de rotation par seuils dès qu&apos;une commune atteint son objectif d&apos;absorption · Plafond de financement des fédérations CGDES fixé strictement à 5%.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Normes Techniques Complètes Constructions &amp; Équipements Scolaires
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">Classe Primaire / Préscolaire</div>
                  <div className="font-black text-slate-900 dark:text-white tabular-nums">63 m² / Présc. 80 m²</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">Hauteur &amp; Ratio Surface</div>
                  <div className="font-black text-slate-900 dark:text-white tabular-nums">3,2–3,5m · 1,25–1,5m²/él.</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">Accessibilité PMR</div>
                  <div className="font-black text-slate-900 dark:text-white tabular-nums">Rampe &lt; 5–8%</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">Toiture &amp; Isolation</div>
                  <div className="font-black text-slate-900 dark:text-white tabular-nums">Tôle 35–45/100e + Faux-plafond</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">Équipement Salle</div>
                  <div className="font-black text-slate-900 dark:text-white tabular-nums">25 Tables-Bancs · Tab. 4×1,2m</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">Emprise Foncière</div>
                  <div className="font-black text-slate-900 dark:text-white tabular-nums">2,5 ha · Orient. N-S</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Véranda 1,8–2,0m anti-ensoleillement · Matériaux BTC stabilisés autorisés · Latrines VIP séparées Filles/Garçons + forage WASH.
              </p>
            </div>
          </div>

          {/* Répartition Juridique en 6 Étapes : Commune vs DREN/URSE vs CGDES */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Cycle de Construction Scolaire en 6 Étapes : Maîtrise d&apos;Ouvrage Communale &amp; Droit de Veto DREN
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Clarification institutionnelle complète : la Commune gère le chantier, la DREN/DIES détient le veto technique et cosigne les PV, le CGDES assure la veille citoyenne.
              </p>
            </div>
            <div className="table-responsive">
              <table className="camos-data-table w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="bg-[#F0FDF4] dark:bg-slate-800/90 border-b border-[#CBD5E1] dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-200">
                    <th className="py-2.5 px-3 text-left">Phase</th>
                    <th className="py-2.5 px-3 text-left">Commune (Maître d&apos;Ouvrage)</th>
                    <th className="py-2.5 px-3 text-left">DREN / URSE / DIES (Veto Technique)</th>
                    <th className="py-2.5 px-3 text-left">CGDES (Veille Citoyenne)</th>
                    <th className="py-2.5 px-3 text-left">Point de Vigilance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {DREN_COMMUNE_CONSTRUCTION_STAGES.map((st) => (
                    <tr key={st.etapeNum} className="hover:bg-[#F0FDF4]/80 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3 font-black text-[#064E3B] dark:text-white whitespace-nowrap">
                        {st.etapeNum}. {st.phase}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{st.roleCommuneMaitreOuvrage}</td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{st.roleDrenAppuiTechnique}</td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{st.roleCgdesVeille}</td>
                      <td className="py-2.5 px-3 text-[#B45309] dark:text-amber-300 font-semibold">{st.pointVigilance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Simulateur Formule Subvention Directe CGDES (30% fixe + 50% effectifs + 20% équité) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Simulateur Subvention Directe École / CGDES (30% Fixe + 50% Effectifs + 20% Bonus Équité)</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setPrefillActorPerfFilter('DREN/URSE');
                  selectTab('camos_acteurs_defis');
                }}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Perf., Défis &amp; Solutions des 8 DREN &amp; CGDES →
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Élèves inscrits</label>
                <input
                  type="number"
                  min={20}
                  max={2500}
                  value={cgdesSimInput.elevesInscrits}
                  onChange={(e) =>
                    setCgdesSimInput((p) => ({ ...p, elevesInscrits: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Part Filles (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={cgdesSimInput.tauxFillesPct}
                  onChange={(e) =>
                    setCgdesSimInput((p) => ({ ...p, tauxFillesPct: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Distance chef-lieu (km)</label>
                <input
                  type="number"
                  min={0}
                  max={400}
                  value={cgdesSimInput.distanceKm}
                  onChange={(e) =>
                    setCgdesSimInput((p) => ({ ...p, distanceKm: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Élèves PDI accueillis</label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={cgdesSimInput.elevesPdi}
                  onChange={(e) =>
                    setCgdesSimInput((p) => ({ ...p, elevesPdi: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 w-full cursor-pointer font-bold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={cgdesSimInput.paeValide}
                    onChange={(e) => setCgdesSimInput((p) => ({ ...p, paeValide: e.target.checked }))}
                  />
                  <span>PAE validé AG</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs tabular-nums">
              <div>
                <div className="text-slate-500 dark:text-slate-400">Socle fixe (30%)</div>
                <div className="font-black text-slate-900 dark:text-white">
                  {cgdesSimResult.partFixeSocle.toLocaleString('fr-FR')} FCFA
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Prorata Effectifs (50%)</div>
                <div className="font-black text-slate-900 dark:text-white">
                  {cgdesSimResult.partVariableEffectifs.toLocaleString('fr-FR')} FCFA
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Bonus Filles/Enclave/PDI</div>
                <div className="font-black text-amber-700 dark:text-amber-400">
                  {cgdesSimResult.partBonificationEquite.toLocaleString('fr-FR')} FCFA
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Plafond Féd. FCC (5%)</div>
                <div className="font-black text-slate-700 dark:text-slate-300">
                  {cgdesSimResult.plafondFederation5Pct.toLocaleString('fr-FR')} FCFA
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Subvention Totale CGDES</div>
                <div className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                  {cgdesSimResult.eligible ? `${cgdesSimResult.montantTotalFcfa.toLocaleString('fr-FR')} FCFA` : 'Bloqué (PAE requis)'}
                </div>
              </div>
            </div>
          </div>

          {/* Tableau des 8 DREN / URSE + Communes ANFICT */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Performance des 8 URSE Régionales &amp; Allocations ANFICT Communes
              </h3>
              <select
                value={selectedRegionCode}
                onChange={(e) => setSelectedRegionCode(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="ALL">Toutes les 8 Régions</option>
                {regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    DREN / URSE {r.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="table-responsive">
              <table className="camos-data-table w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="bg-[#F0FDF4] dark:bg-slate-800/90 border-b border-[#CBD5E1] dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-200">
                    <th className="py-2.5 px-3 text-left">Commune ANFICT (Région)</th>
                    <th className="py-2.5 px-3 text-right">Score Péréquation</th>
                    <th className="py-2.5 px-3 text-right">Dotation ANFICT</th>
                    <th className="py-2.5 px-3 text-right">Salles 63m² (Livrées/Prog.)</th>
                    <th className="py-2.5 px-3 text-left">Mode / PMR</th>
                    <th className="py-2.5 px-3 text-right">CGDES Fédérés</th>
                    <th className="py-2.5 px-3 text-right">Justification CGDES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {communesAnfict
                    .filter((c) => selectedRegionCode === 'ALL' || c.regionCode === selectedRegionCode)
                    .map((c) => (
                      <tr key={c.codeCommune} className="hover:bg-[#F0FDF4]/80 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#064E3B] dark:text-white">{c.commune}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {c.departement} · {c.regionNom}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-black text-[#15803D] dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {c.scorePerequation} / 100
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[#064E3B] dark:text-white tabular-nums whitespace-nowrap">
                          {(c.allocationAnfictFcfa / 1000000).toFixed(0)} M FCFA
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                          {c.sallesDurLivrees} / {c.sallesDurProgrammees} salles
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                          {c.modeConstruction.replace(/_/g, ' ')} · {c.rampePmrConforme ? 'PMR OK' : 'Reprise PMR'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                          {c.cgdesFederes}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[#15803D] dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {c.tauxJustificationCgdesPct}%
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Écoles de Villages, Hameaux & CGDES (Dernier Kilomètre) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Suivi du Dernier Kilomètre : Villages Isolés, Écoles Nomades &amp; CGDES/COGES
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Remontées jusqu&apos;aux villages reculés (GPS, distance chef-lieu, PDI, paillotes, subventions PAE/PAAQ CGDES).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher village, commune..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewVillageForm((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Enregistrer École Village</span>
                </button>
              </div>
            </div>

            {showNewVillageForm && (
              <form
                onSubmit={handleCreateVillage}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs"
              >
                <input
                  required
                  type="text"
                  placeholder="Nom du village / campement"
                  value={newVillage.village}
                  onChange={(e) => setNewVillage((p) => ({ ...p, village: e.target.value }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <input
                  required
                  type="text"
                  placeholder="Nom de l'école (ex: EP Tadrast)"
                  value={newVillage.nomEcole}
                  onChange={(e) => setNewVillage((p) => ({ ...p, nomEcole: e.target.value }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Commune rattachée"
                  value={newVillage.commune}
                  onChange={(e) => setNewVillage((p) => ({ ...p, commune: e.target.value }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <select
                  value={newVillage.regionCode}
                  onChange={(e) => setNewVillage((p) => ({ ...p, regionCode: e.target.value }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {regions.map((r) => (
                    <option key={r.code} value={r.code}>{r.nom}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Élèves inscrits"
                  value={newVillage.elevesInscrits}
                  onChange={(e) => setNewVillage((p) => ({ ...p, elevesInscrits: Number(e.target.value) || 0 }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  placeholder="Subvention CGDES (FCFA)"
                  value={newVillage.subventionCgdesFcfa}
                  onChange={(e) => setNewVillage((p) => ({ ...p, subventionCgdesFcfa: Number(e.target.value) || 0 }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <div className="sm:col-span-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewVillageForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                  >
                    Valider &amp; Sceller
                  </button>
                </div>
              </form>
            )}

            <div className="table-responsive">
              <table className="camos-data-table w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="bg-[#F0FDF4] dark:bg-slate-800/90 border-b border-[#CBD5E1] dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-200">
                    <th className="py-2.5 px-3 text-left">École / Village</th>
                    <th className="py-2.5 px-3 text-left">Commune · Région</th>
                    <th className="py-2.5 px-3 text-right">Distance &amp; GPS</th>
                    <th className="py-2.5 px-3 text-right">Élèves (dont PDI)</th>
                    <th className="py-2.5 px-3 text-right">Dur / Paillotes</th>
                    <th className="py-2.5 px-3 text-left">Cantine / WASH / Solaire</th>
                    <th className="py-2.5 px-3 text-right">Subvention CGDES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredVillages.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F0FDF4]/80 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#064E3B] dark:text-white">{v.nomEcole}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {v.village} ({v.hameauOuCampement})
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        {v.commune} · <strong>{v.regionNom}</strong>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {v.distanceChefLieuKm} km · <span className="text-[10px]">{v.coordonneesGps}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <strong>{v.elevesInscrits}</strong> ({v.fillesPct}% F) ·{' '}
                        <span className="text-[#B45309] dark:text-amber-300 font-semibold">{v.elevesPdi} PDI</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="text-[#15803D] dark:text-emerald-400 font-bold">{v.sallesEnDur} dur</span> /{' '}
                        <span className="text-[#B91C1C] dark:text-rose-400 font-semibold">{v.classesPaillotes} paillotes</span>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-700 dark:text-slate-300">
                        {v.cantineActive ? 'Cantine OK' : 'Sans cantine'} · {v.forageWash ? 'WASH OK' : 'Sans eau'} ·{' '}
                        {v.kitSolaire ? 'Solaire OK' : 'Hors solaire'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#064E3B] dark:text-white tabular-nums whitespace-nowrap">
                        {v.subventionCgdesFcfa.toLocaleString('fr-FR')} FCFA
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SOUS-MODULE 5 : PASSATION DES MARCHÉS SIGMAP/ARCOP & CHAÎNE D'APPROBATION eGOV */}
      {activeTab === 'camos_marches_approbations' && (
        <div className="space-y-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Circuits d&apos;Approbation eGov, Marchés SIGMAP/ARCOP &amp; Délégations Trésor
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Validation pas-à-pas scellée SHA-256 : URSE/Direction → CAMOS Primature → ANO PTF/DGCMP → Trésor/ANFICT → Réception cosignée.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewDossierForm((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Initier Dossier eGov CAMOS</span>
            </button>
          </div>

          {showNewDossierForm && (
            <form
              onSubmit={handleCreateDossier}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-300 dark:border-emerald-700 p-3.5 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs shadow-sm"
            >
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Intitulé du Dossier / Marché</label>
                <input
                  required
                  type="text"
                  placeholder="Ex: Lot AOO construction 45 salles 63m² + latrines VIP à Tahoua"
                  value={newDossier.titre}
                  onChange={(e) => setNewDossier((p) => ({ ...p, titre: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Montant (FCFA)</label>
                <input
                  type="number"
                  value={newDossier.montantFcfa}
                  onChange={(e) => setNewDossier((p) => ({ ...p, montantFcfa: Number(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Catégorie eGov</label>
                <select
                  value={newDossier.categorie}
                  onChange={(e) =>
                    setNewDossier((p) => ({ ...p, categorie: e.target.value as CamosApprovalChainItem['categorie'] }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="MARCHE_SIGMAP">Marché Public SIGMAP/ARCOP</option>
                  <option value="DELEGATION_DREN">Délégation Crédits DREN</option>
                  <option value="CONVENTION_ANFICT">Convention ANFICT-Communes</option>
                  <option value="PROGRAMMATION_PAA_PAP">Programmation PAA / PAP</option>
                  <option value="DECAISSEMENT_FCSE">Décaissement Compte FCSE</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Procédure</label>
                <select
                  value={newDossier.procedureType}
                  onChange={(e) =>
                    setNewDossier((p) => ({
                      ...p,
                      procedureType: e.target.value as CamosApprovalChainItem['procedureType']
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="AOO">Appel d&apos;Offres Ouvert (AOO)</option>
                  <option value="DP">Demande de Propositions (DP)</option>
                  <option value="COTATION">Demande de Cotation</option>
                  <option value="AMI">Appel à Manifestation d&apos;Intérêt (AMI)</option>
                  <option value="DELEGATION_CREDIT">Délégation Trésor</option>
                  <option value="CONVENTION_MAIRIE">Convention Mairie / ANFICT</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Région / Ministère</label>
                <input
                  type="text"
                  value={newDossier.ministereOuRegion}
                  onChange={(e) => setNewDossier((p) => ({ ...p, ministereOuRegion: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewDossierForm(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#065F46] text-white font-bold cursor-pointer"
                >
                  Soumettre au Parapheur CAMOS
                </button>
              </div>
            </form>
          )}

          {/* Vérificateur Réglementaire Conformité DAO / SIGMAP 2.0 & ARCOP */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Contrôle Réglementaire DAO / SIGMAP 2.0 &amp; Recours ARCOP</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Liste vérifiable avant transmission DGCMP / ANO PTF : pièces fiscales &lt; 3 mois, garanties 1–2% / 100%, recours CRD 5 jours ouvrés.
                </p>
              </div>
              <div className="text-xs font-black text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                {Object.values(daoChecklistState).filter(Boolean).length} / {SIGMAP_DAO_CHECKLIST_ITEMS.length} contrôles validés
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
              {SIGMAP_DAO_CHECKLIST_ITEMS.map((chk) => {
                const checked = Boolean(daoChecklistState[chk.id]);
                return (
                  <label
                    key={chk.id}
                    className={`p-2 rounded-xl cursor-pointer transition-colors flex items-start gap-2 ${
                      checked
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setDaoChecklistState((prev) => ({ ...prev, [chk.id]: e.target.checked }))
                      }
                      className="mt-0.5 accent-emerald-700"
                    />
                    <div className="space-y-0.5">
                      <div className="font-black text-[11px]">
                        {chk.code} · <span className="font-mono text-emerald-700 dark:text-emerald-400">{chk.validiteOuSeuil}</span>
                      </div>
                      <div className="text-[11px] leading-snug">{chk.libelle}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4 space-y-3 shadow-2xs"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                        {item.reference}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">
                        {item.procedureType} · {item.ministereOuRegion}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span
                        className={`font-black ${
                          item.statut === 'EXECUTE'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : item.statut === 'REVISION_DEMANDEE'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {item.statut.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">{item.titre}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.commentaireActuel}</p>
                  </div>

                  <div className="text-left lg:text-right shrink-0">
                    <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                      {(item.montantFcfa / 1000000).toLocaleString('fr-FR')} M FCFA
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Échéance : {item.echeanceValidation}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">{item.hashWorm.slice(0, 26)}...</div>
                  </div>
                </div>

                {/* Frise des 5 étapes de la chaîne d'approbation */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {item.etapes.map((stepLabel, idx) => {
                    const completed = idx < item.stepIndex || item.statut === 'EXECUTE';
                    const activeStep = idx === item.stepIndex && item.statut !== 'EXECUTE';
                    return (
                      <div
                        key={stepLabel}
                        className={`p-2 rounded-lg border text-[11px] leading-snug ${
                          completed
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 font-semibold'
                            : activeStep
                              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-600 text-amber-950 dark:text-amber-100 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <div className="text-[10px] font-mono mb-0.5">
                          Étape {idx + 1}/5 {completed ? '· Visé' : activeStep ? '· En cours' : ''}
                        </div>
                        {stepLabel}
                      </div>
                    );
                  })}
                </div>

                {/* Actions d'approbation intégrées */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    placeholder="Observation / motif de visa ou de révision..."
                    value={approvalNotes[item.id] || ''}
                    onChange={(e) => setApprovalNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {item.statut !== 'EXECUTE' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleApprovalAction(item.id, 'APPROVE_NEXT')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Viser &amp; Valider Étape</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApprovalAction(item.id, 'REQUEST_REVISION')}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Révision</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApprovalAction(item.id, 'ESCALATE_PRIMATURE')}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Crown className="w-3.5 h-3.5" />
                          <span>Arbitrage Primature</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        CamosPrimatureService.exportCamosOfficialPdf(currentUser, `Bordereau eGov CAMOS — ${item.reference}`)
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>PDF Visa</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SOUS-MODULE 6 : MATRICE UNIFIÉE KPIs DE TOUS LES MODULES SIGEA */}
      {activeTab === 'camos_kpi_360' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Matrice Intégrale KPIs Inter-Modules (Tout l&apos;Écosystème Éducation en 1 Clic)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Consolidation temps réel des indicateurs clés de tous les modules SIGEA, filtrable par niveau institutionnel ou territorial.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrer module, indicateur..."
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as CamosLevelFilter)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="TOUS">Tous les Niveaux</option>
                <option value="CABINET_PRIMATURE">Primature &amp; Cabinet Ministre</option>
                <option value="MINISTERE_EPA">Ministères Sectoriels &amp; EPA</option>
                <option value="DREN_URSE">8 DREN &amp; URSE</option>
                <option value="COMMUNE_ANFICT">266 Communes &amp; ANFICT</option>
                <option value="VILLAGE_CGDES">Villages, Écoles &amp; CGDES</option>
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="camos-data-table w-full text-left text-xs border-collapse tabular-nums">
              <thead>
                <tr className="bg-[#F0FDF4] dark:bg-slate-800/90 border-b border-[#CBD5E1] dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-200">
                  <th className="py-2.5 px-3 text-left">Module &amp; Acteur Source</th>
                  <th className="py-2.5 px-3 text-left">Indicateur Clé</th>
                  <th className="py-2.5 px-3 text-right">Valeur Actuelle</th>
                  <th className="py-2.5 px-3 text-right">Cible PSEF</th>
                  <th className="py-2.5 px-3 text-right">Atteinte</th>
                  <th className="py-2.5 px-3 text-left">Note Analytique CAMOS</th>
                  <th className="py-2.5 px-3 text-right">Accès 1 Clic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredKpis360.map((k) => (
                  <tr key={k.id} className="hover:bg-[#F0FDF4]/80 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-[#064E3B] dark:text-white">{k.moduleNom}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{k.acteurSource}</div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">{k.indicateur}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-black text-[#064E3B] dark:text-white tabular-nums whitespace-nowrap">
                      {k.valeurActuelle}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {k.ciblePsef}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <span
                        className={`font-mono font-black tabular-nums ${
                          k.statut === 'OPTIMAL'
                            ? 'text-[#15803D] dark:text-emerald-400'
                            : k.statut === 'VIGILANCE'
                              ? 'text-[#B45309] dark:text-amber-400'
                              : 'text-[#B91C1C] dark:text-rose-400'
                        }`}
                      >
                        {k.tauxAtteintePct}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-xs">{k.commentaireCamos}</td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onNavigateToModule(k.moduleId as ActiveModuleId)}
                        className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-emerald-100 text-[#064E3B] dark:text-emerald-200 border border-[#BBF7D0] dark:border-emerald-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <span>Ouvrir</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* AGRÉGATION LIGNE À LIGNE TEMPS RÉEL DES REGISTRES SIGEA (SANS SIMULATION) */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-black text-[#064E3B] dark:text-white">
                  Agrégation Ligne à Ligne Temps Réel des Registres SIGEA (Sans Simulation)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Calcul direct sur les enregistrements stockés dans DAF LOLF, DEC/OS Examens, Biométrie RH, Cantines PAM et Logistique DRFM.
                </p>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#15803D] dark:text-emerald-300 tabular-nums">
                {liveAggregation.syncStats.totalRecords} lignes indexées · Actualisé en direct
              </span>
            </div>

            {/* 4 cartes de synthèse issue des registres */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-[#064E3B] dark:text-emerald-300">
                    DAF · LOLF ({liveAggregation.dafSummary.lignesCount} lignes)
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateToModule('DAF')}
                    className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Ouvrir →
                  </button>
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {liveAggregation.dafSummary.tauxExecutionPonderePct}% exécuté
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                  {liveAggregation.dafSummary.mandatsPayes}/{liveAggregation.dafSummary.mandatsCount} mandats payés ·{' '}
                  {liveAggregation.dafSummary.tauxJustificationMoyenPct}% justifié
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-[#064E3B] dark:text-emerald-300">
                    Examens DEC/OS ({liveAggregation.examensSummary.sessions.length} sessions)
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateToModule('EXAMENS')}
                    className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Ouvrir →
                  </button>
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {liveAggregation.examensSummary.tauxAdmissibilitePonderePct}% admissibilité
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                  {liveAggregation.examensSummary.totalInscrits.toLocaleString('fr-FR')} inscrits ·{' '}
                  {liveAggregation.examensSummary.jurysClotures}/{liveAggregation.examensSummary.jurysTotal} jurys clôturés
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-[#064E3B] dark:text-emerald-300">
                    Biométrie RH ({liveAggregation.biometrieSummary.total} dossiers)
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateToModule('CARTE_PROFESSIONNELLE_BIOMETRIQUE')}
                    className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Ouvrir →
                  </button>
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {liveAggregation.biometrieSummary.tauxCouvertureBiometriquePct}% certifiés
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                  {liveAggregation.biometrieSummary.litigesAnomalies} litiges ·{' '}
                  {(liveAggregation.biometrieSummary.economieTotaleFcfa / 1e6).toFixed(1)} M FCFA économisés
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-[#064E3B] dark:text-emerald-300">
                    Cantines &amp; Logistique
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateToModule('CANTINES_NUTRITION')}
                    className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Ouvrir →
                  </button>
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {liveAggregation.cantinesSummary.totalRationnaires.toLocaleString('fr-FR')} rationnaires
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                  {liveAggregation.cantinesSummary.cantinesCritiques} cantines critiques ·{' '}
                  {liveAggregation.logistiqueSummary.articlesCritiquesCount} ruptures logistiques
                </div>
              </div>
            </div>

            {/* Tables détaillées ligne à ligne */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Lignes budgétaires DAF LOLF */}
              <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 overflow-hidden">
                <div className="bg-[#F0FDF4] dark:bg-slate-800 px-3.5 py-2 border-b border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between">
                  <span className="text-xs font-black text-[#064E3B] dark:text-emerald-200">
                    Lignes Budgétaires LOLF (DAF Live)
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                    {(liveAggregation.dafSummary.totalCreditsOuvertsFcfa / 1e9).toFixed(2)} Mds ouverts
                  </span>
                </div>
                <div className="table-responsive">
                  <table className="camos-data-table w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] font-extrabold uppercase text-slate-600 dark:text-slate-300">
                        <th className="py-2 px-3 text-left">Ligne &amp; Libellé</th>
                        <th className="py-2 px-3 text-right">Ouverts (M)</th>
                        <th className="py-2 px-3 text-right">Engagés (M)</th>
                        <th className="py-2 px-3 text-right">Exéc.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {liveAggregation.dafSummary.lignes.slice(0, 5).map((ligne) => (
                        <tr key={ligne.id} className="hover:bg-[#F0FDF4]/60 dark:hover:bg-slate-800/40">
                          <td className="py-2 px-3">
                            <div className="font-mono font-bold text-[#064E3B] dark:text-emerald-300">
                              {ligne.codeLigne}
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-[220px]">
                              {ligne.libelle}
                            </div>
                          </td>
                          <td className="py-2 px-3 text-right font-mono">
                            {(ligne.creditsOuvertsFCFA / 1e6).toFixed(0)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono">
                            {(ligne.engagementsFCFA / 1e6).toFixed(0)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-black text-[#15803D] dark:text-emerald-400">
                            {ligne.tauxExecution}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sessions Examens & Alertes Biométriques */}
              <div className="space-y-4">
                <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 overflow-hidden">
                  <div className="bg-[#F0FDF4] dark:bg-slate-800 px-3.5 py-2 border-b border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between">
                    <span className="text-xs font-black text-[#064E3B] dark:text-emerald-200">
                      Sessions Examens Nationaux (DEC/OS Live)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                      {liveAggregation.examensSummary.totalCentres.toLocaleString('fr-FR')} centres
                    </span>
                  </div>
                  <div className="table-responsive">
                    <table className="camos-data-table w-full text-xs border-collapse tabular-nums">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[10px] font-extrabold uppercase text-slate-600 dark:text-slate-300">
                          <th className="py-2 px-3 text-left">Session</th>
                          <th className="py-2 px-3 text-right">Inscrits</th>
                          <th className="py-2 px-3 text-right">Centres</th>
                          <th className="py-2 px-3 text-right">Admissibilité</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {liveAggregation.examensSummary.sessions.map((sess) => (
                          <tr key={sess.code} className="hover:bg-[#F0FDF4]/60 dark:hover:bg-slate-800/40">
                            <td className="py-2 px-3">
                              <div className="font-bold text-slate-900 dark:text-white">{sess.code}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{sess.cycle}</div>
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {sess.candidatsInscrits.toLocaleString('fr-FR')}
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {sess.centresExamens.toLocaleString('fr-FR')}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-black text-[#064E3B] dark:text-emerald-300">
                              {sess.tauxAdmissibilitePct}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Alertes Nominatives Biométrie & Cantines/Logistique critiques */}
                <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-700 overflow-hidden">
                  <div className="bg-[#F0FDF4] dark:bg-slate-800 px-3.5 py-2 border-b border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between">
                    <span className="text-xs font-black text-[#064E3B] dark:text-emerald-200">
                      Vigilances Directes Terrain (Biométrie, Cantines &amp; Logistique)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#B91C1C] dark:text-rose-400 tabular-nums">
                      {liveAggregation.biometrieSummary.alertesNominatives.length} RH ·{' '}
                      {liveAggregation.cantinesSummary.cantinesCritiques} cantines
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {liveAggregation.biometrieSummary.alertesNominatives.slice(0, 2).map((pers) => (
                      <div key={pers.id} className="px-3.5 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">
                            [CPB-MEN] {pers.prenom} {pers.nom} · {pers.region}
                          </div>
                          <div className="text-[11px] text-rose-700 dark:text-rose-400 truncate">
                            {pers.alerteControle || pers.statutBiometrique}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                          {pers.economiePotentielleFcfa
                            ? `${(pers.economiePotentielleFcfa / 1e6).toFixed(1)} M`
                            : pers.statutBiometrique}
                        </span>
                      </div>
                    ))}
                    {liveAggregation.cantinesSummary.cantines
                      .filter(
                        (c) =>
                          c.statutFonctionnement === 'STOCK_CRITIQUE' ||
                          c.statutFonctionnement === 'RUPTURE_IMMINENTE'
                      )
                      .slice(0, 2)
                      .map((cant) => (
                        <div key={cant.id} className="px-3.5 py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              [Cantine] {cant.etablissementNom} · {cant.region}
                            </div>
                            <div className="text-[11px] text-amber-700 dark:text-amber-400">
                              {cant.effectifRationnaires} rationnaires · Autonomie {cant.stockJoursRestants} j
                            </div>
                          </div>
                          <span className="font-mono font-bold text-amber-800 dark:text-amber-300 shrink-0">
                            {cant.statutFonctionnement}
                          </span>
                        </div>
                      ))}
                    {liveAggregation.logistiqueSummary.stocks
                      .filter((s) => s.quantiteDisponible < s.seuilCritique)
                      .slice(0, 2)
                      .map((stk) => (
                        <div key={stk.id} className="px-3.5 py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              [Stock] {stk.designation}
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-300">
                              {stk.entrepotPrincipal} · Seuil critique {stk.seuilCritique.toLocaleString('fr-FR')}
                            </div>
                          </div>
                          <span className="font-mono font-bold text-rose-700 dark:text-rose-400 tabular-nums shrink-0">
                            {stk.quantiteDisponible.toLocaleString('fr-FR')} dispo
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SOUS-MODULE 7 : INTEROPÉRABILITÉ TEMPS RÉEL SIGEA & e-PORTAIL SAISIE */}
      {activeTab === 'camos_interop_eportail' && (
        <CamosEportailPanel
          currentUser={currentUser}
          connectors={connectors}
          submissions={eportailSubmissions}
          onConnectorsChange={setConnectors}
          onSubmissionsChange={setEportailSubmissions}
          onNotify={notify}
          onOpenDialogueWithActor={(actorStructure, systemId) => {
            setPrefillDialogueFilter({ actorStructure, systemId });
            selectTab('camos_dialogue_acteurs');
          }}
        />
      )}

      {/* SOUS-MODULE 8 : HUB D'INTERACTION MULTI-ACTEURS & SUGGESTIONS */}
      {activeTab === 'camos_dialogue_acteurs' && (
        <CamosActorDialogueHub
          currentUser={currentUser}
          threads={dialogueThreads}
          onThreadsChange={setDialogueThreads}
          onNotify={notify}
          onApprovalDossierCreated={() =>
            setApprovals(CamosPrimatureService.getApprovalChains())
          }
          prefillActorFilter={prefillDialogueFilter}
        />
      )}

      {/* SOUS-MODULE 9 : PERFORMANCE, DÉFIS & SOLUTIONS DE CHAQUE ACTEUR */}
      {activeTab === 'camos_acteurs_defis' && (
        <CamosActorPerformanceHub
          currentUser={currentUser}
          performances={actorPerformances}
          onPerformancesChange={setActorPerformances}
          onNotify={notify}
          onOpenDialogueWithActor={(actorStructure, linkedId) => {
            setPrefillDialogueFilter({ actorStructure, systemId: linkedId });
            selectTab('camos_dialogue_acteurs');
          }}
          initialLinkedEntityFilter={prefillActorPerfFilter}
        />
      )}

      {/* SOUS-MODULE 10 : GOUVERNANCE, ARBITRAGE N+1 & PROTOCOLES INTERMINISTÉRIELS */}
      {activeTab === 'camos_gouvernance_echanges' && (
        <CamosGovernanceProtocolsPanel
          currentUser={currentUser}
          protocols={protocols}
          onProtocolsChange={setProtocols}
          onNotify={notify}
        />
      )}

      {/* SOUS-MODULE 11 : SUIVI-ÉVALUATION, APPRENTISSAGE & LEÇONS APPRISES (MINISTÈRES VS PARTENAIRES) */}
      {activeTab === 'camos_meal_apprentissage' && (
        <CamosMealSeparationPanel
          currentUser={currentUser}
          lessons={mealLessons}
          ministries={ministries}
          partners={partners}
          onLessonsChange={setMealLessons}
          onNotify={notify}
          initialVolet={mealVoletPref}
        />
      )}
    </div>
  );
};
