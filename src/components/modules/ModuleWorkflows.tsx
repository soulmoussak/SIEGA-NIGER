import React, { useState, useMemo } from 'react';
import { 
  GitBranch, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  FileCheck2, 
  AlertTriangle, 
  FileText, 
  UserCheck, 
  PlusCircle, 
  Search,
  Filter,
  XCircle,
  Scale,
  Download,
  Printer,
  ShieldCheck,
  Send,
  Lock,
  QrCode,
  FileDown,
  Kanban,
  Calendar,
  Layers,
  BarChart3,
  SlidersHorizontal,
  Flame,
  AlertCircle,
  Eye,
  Check,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Building2,
  Users,
  Activity
} from 'lucide-react';
import { WorkflowInstance, SIGEAUser, SIRole } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { WorkflowIntelligenceService } from '../../services/workflowIntelligenceService';
import { WorkflowEfficiencyInsightsPanel } from '../workflows/WorkflowEfficiencyInsightsPanel';

interface ModuleWorkflowsProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

type WorkflowDashboardView = 'KANBAN' | 'GANTT' | 'DETAIL' | 'INSIGHTS';

interface SlaEvaluation {
  delaiMaxJours: number;
  joursEcoules: number;
  joursRestants: number;
  statutDelai: 'DANS_LES_DELAIS' | 'VIGILANCE' | 'EN_RETARD' | 'CLOTURE';
  dateEcheanceStr: string;
  messageDelai: string;
}

export const ModuleWorkflows: React.FC<ModuleWorkflowsProps> = ({ currentUser, activeSubModule }) => {
  const { currentTheme } = useSahelianTheme();
  
  // Vue active du Dashboard : KANBAN, GANTT ou DETAIL
  const [activeDashboardView, setActiveDashboardView] = useState<WorkflowDashboardView>('KANBAN');

  // Workflows enrichis et synchronisés avec le moteur d'intelligence & conseils proactifs
  const [instances, setInstances] = useState<WorkflowInstance[]>(() =>
    WorkflowIntelligenceService.getInstances()
  );

  const [selectedInstance, setSelectedInstance] = useState<WorkflowInstance | null>(instances[0] || null);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterDepartement, setFilterDepartement] = useState<string>('ALL');
  const [filterDelai, setFilterDelai] = useState<'TOUS' | 'EN_RETARD' | 'VIGILANCE' | 'DANS_LES_DELAIS'>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionComment, setActionComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  // Modal d'initiation d'un nouveau circuit
  const [isNewWorkflowModalOpen, setIsNewWorkflowModalOpen] = useState(false);
  const [newWfType, setNewWfType] = useState<string>('STAFF_DECLARATION');
  const [newWfFormData, setNewWfFormData] = useState<Record<string, any>>({});

  // Sync activeSubModule from Sidebar & navigation intents from Dashboard Conseils Proactifs
  React.useEffect(() => {
    const intent = WorkflowIntelligenceService.consumeNavigationIntent();
    if (intent) {
      if (intent.targetView) setActiveDashboardView(intent.targetView);
      if (intent.departementFilter) setFilterDepartement(intent.departementFilter);
      if (intent.delayFilter) setFilterDelai(intent.delayFilter);
      if (intent.workflowId) {
        const matched = instances.find((w) => w.id === intent.workflowId);
        if (matched) setSelectedInstance(matched);
      }
      return;
    }
    if (!activeSubModule) return;
    if (activeSubModule === 'wfl_kanban' || activeSubModule === 'wf_instances') setActiveDashboardView('KANBAN');
    else if (activeSubModule === 'wfl_instances' || activeSubModule === 'wf_visas') setActiveDashboardView('DETAIL');
    else if (activeSubModule === 'wf_dossiers' || activeSubModule === 'wfl_gantt') setActiveDashboardView('GANTT');
    else if (activeSubModule === 'wf_insights' || activeSubModule === 'wfl_insights') setActiveDashboardView('INSIGHTS');
    else if (activeSubModule === 'wfl_nouveau') setIsNewWorkflowModalOpen(true);
  }, [activeSubModule, instances]);

  // Fonction de calcul SLA et retard pour un workflow donné
  const calculateSla = (wf: WorkflowInstance): SlaEvaluation => {
    const delaiMax = wf.delaiMaxJours || 7;
    const initDate = new Date(wf.dateInitiation);
    const today = new Date('2026-09-27T10:00:00Z'); // Date actuelle du système 2026
    
    // Calcul jours écoulés
    const diffTime = Math.abs(today.getTime() - initDate.getTime());
    const joursEcoules = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const joursRestants = delaiMax - joursEcoules;

    const echeance = new Date(initDate);
    echeance.setDate(echeance.getDate() + delaiMax);
    const dateEcheanceStr = echeance.toLocaleDateString('fr-FR');

    if (wf.statut === 'VALIDE' || wf.statut === 'ARCHIVE') {
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants: 0,
        statutDelai: 'CLOTURE',
        dateEcheanceStr,
        messageDelai: 'Circuit clôturé avec succès'
      };
    }

    if (joursRestants < 0) {
      const retard = Math.abs(joursRestants);
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants,
        statutDelai: 'EN_RETARD',
        dateEcheanceStr,
        messageDelai: `En retard de ${retard} jour${retard > 1 ? 's' : ''}`
      };
    }

    if (joursRestants <= 1) {
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants,
        statutDelai: 'VIGILANCE',
        dateEcheanceStr,
        messageDelai: joursRestants === 0 ? 'Échéance aujourd\'hui' : 'Reste 1 jour'
      };
    }

    return {
      delaiMaxJours: delaiMax,
      joursEcoules,
      joursRestants,
      statutDelai: 'DANS_LES_DELAIS',
      dateEcheanceStr,
      messageDelai: `Dans les délais (${joursRestants}j restants)`
    };
  };

  const departementsList = useMemo(() => {
    const set = new Set<string>();
    instances.forEach((item) => {
      if (item.departement) set.add(item.departement);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [instances]);

  // Liste filtrée selon critères multiples
  const filteredInstances = useMemo(() => {
    return instances.filter(item => {
      const matchesFilter = filterType === 'ALL' || item.type === filterType;
      const matchesDepartement = filterDepartement === 'ALL' || item.departement === filterDepartement;
      
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        item.titre.toLowerCase().includes(q) ||
        item.codeWorkflow.toLowerCase().includes(q) ||
        item.initiateur.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.etapeActuelleLibelle.toLowerCase().includes(q) ||
        (item.departement || '').toLowerCase().includes(q)
      );

      const sla = calculateSla(item);
      let matchesDelai = true;
      if (filterDelai === 'EN_RETARD') matchesDelai = sla.statutDelai === 'EN_RETARD';
      else if (filterDelai === 'VIGILANCE') matchesDelai = sla.statutDelai === 'VIGILANCE';
      else if (filterDelai === 'DANS_LES_DELAIS') matchesDelai = sla.statutDelai === 'DANS_LES_DELAIS';

      return matchesFilter && matchesDepartement && matchesSearch && matchesDelai;
    });
  }, [instances, filterType, filterDepartement, searchQuery, filterDelai]);

  // Statistiques KPIs sur les délais des circuits
  const metrics = useMemo(() => {
    const total = instances.length;
    const enCours = instances.filter(i => i.statut === 'EN_COURS');
    const valides = instances.filter(i => i.statut === 'VALIDE');
    const rejetes = instances.filter(i => i.statut === 'REJETE');
    
    const enRetard = enCours.filter(i => calculateSla(i).statutDelai === 'EN_RETARD');
    const enVigilance = enCours.filter(i => calculateSla(i).statutDelai === 'VIGILANCE');
    const dansLesDelais = enCours.filter(i => calculateSla(i).statutDelai === 'DANS_LES_DELAIS');

    const complianceRate = enCours.length > 0 
      ? Math.round(((dansLesDelais.length + enVigilance.length) / enCours.length) * 100) 
      : 100;

    return {
      total,
      enCoursCount: enCours.length,
      validesCount: valides.length,
      rejetesCount: rejetes.length,
      enRetardCount: enRetard.length,
      enVigilanceCount: enVigilance.length,
      dansLesDelaisCount: dansLesDelais.length,
      complianceRate
    };
  }, [instances]);

  // Action sur le workflow (visa, signature, rejet)
  const handleWorkflowAction = async (action: 'VALIDE' | 'VISE' | 'SIGNE' | 'REJETE' | 'TRANSMIS' | 'ARCHIVE') => {
    if (!selectedInstance) return;
    setIsProcessing(true);

    const isLastStep = selectedInstance.etapeActuelleIndex >= selectedInstance.etapesTotales;
    const newStatus = action === 'REJETE' ? 'REJETE' : (isLastStep || action === 'ARCHIVE') ? 'VALIDE' : 'EN_COURS';

    const newHistoryEntry = {
      etape: `Étape ${selectedInstance.etapeActuelleIndex}: ${selectedInstance.etapeActuelleLibelle}`,
      acteur: `${currentUser.prenom} ${currentUser.nom}`,
      role: currentUser.role,
      action,
      date: new Date().toISOString(),
      commentaire: actionComment || `Action « ${action} » exécutée sous le rôle réglementaire ${currentUser.role}`
    };

    const nextStepIndex = action === 'REJETE' 
      ? selectedInstance.etapeActuelleIndex 
      : Math.min(selectedInstance.etapesTotales, selectedInstance.etapeActuelleIndex + 1);

    const updatedInstance: WorkflowInstance = {
      ...selectedInstance,
      etapeActuelleIndex: nextStepIndex,
      statut: newStatus,
      historiqueEtapes: [...selectedInstance.historiqueEtapes, newHistoryEntry]
    };

    // Journaliser dans l'audit WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `WORKFLOW_ACTION_${action}_${selectedInstance.codeWorkflow}`,
      entite: 'WORKFLOW_INSTANCE',
      entiteId: selectedInstance.id,
      baseLegaleConcernee: selectedInstance.baseLegaleId,
      donneesApres: JSON.stringify(newHistoryEntry),
      statut: 'SUCCES'
    });

    setInstances(prev => {
      const next = prev.map(inst => inst.id === selectedInstance.id ? updatedInstance : inst);
      WorkflowIntelligenceService.saveInstances(next);
      return next;
    });
    setSelectedInstance(updatedInstance);
    setActionComment('');
    setIsProcessing(false);

    setStatusFeedback(`Action « ${action} » enregistrée avec succès. Circuit mis à jour.`);
    setTimeout(() => setStatusFeedback(null), 4000);
  };

  // Création d'un nouveau circuit
  const handleCreateNewWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    const newId = `WF-INST-${Date.now().toString().slice(-4)}`;
    let titre = '';
    let codeWorkflow = '';
    let baseLegaleId = 'TJ-ARRETE-0117';
    let etapesTotales = 5;
    let etapeActuelleLibelle = 'Validation hiérarchique initiale';

    switch (newWfType) {
      case 'STAFF_DECLARATION':
        titre = `Déclaration annuelle du personnel - ${newWfFormData.etablissementNom || 'Établissement scolaire'}`;
        codeWorkflow = 'WF_DECLARATION_STAFF';
        baseLegaleId = 'TJ-ARRETE-0117';
        etapesTotales = 4;
        etapeActuelleLibelle = 'Vérification par l\'Inspection (ICEP/IESG)';
        break;
      case 'ACTE_REGALIEN':
        titre = `Projet d'Arrêté ministériel - ${newWfFormData.candidatNom || 'Nomination de cadre'}`;
        codeWorkflow = 'WF_NOM_CADRE';
        baseLegaleId = 'TJ-ARRETE-0116';
        etapesTotales = 5;
        etapeActuelleLibelle = 'Instruction par le Secrétariat Général';
        break;
      case 'TRANSFERT_ELEVE':
        titre = `Demande de transfert élève: ${newWfFormData.nomEleve || 'Élève'}`;
        codeWorkflow = 'WF_TRANSFERT';
        baseLegaleId = 'TJ-LOI-98-12';
        etapesTotales = 4;
        etapeActuelleLibelle = 'Validation par le Directeur d\'établissement d\'origine';
        break;
      case 'CRISE_URGENCE':
        titre = `Alerte Crise & Continuité Éducative - ${newWfFormData.localite || 'Zone d\'urgence'}`;
        codeWorkflow = 'WF_SIGNALEMENT_CRISE';
        baseLegaleId = 'TJ-CONST-2010';
        etapesTotales = 5;
        etapeActuelleLibelle = 'Mobilisation d\'urgence Cellule de Crise';
        break;
      case 'MUTATION_ENSEIGNANT':
        titre = `Demande de mutation enseignant - ${newWfFormData.enseignantNom || 'Personnel enseignant'}`;
        codeWorkflow = 'WF_MUTATION_ENS';
        baseLegaleId = 'TJ-ARRETE-0117';
        etapesTotales = 5;
        etapeActuelleLibelle = 'Avis de la Direction Départementale (DDEN)';
        break;
      case 'AGREMENT_PRIVE':
        titre = `Dossier d'agrément d'ouverture privée - ${newWfFormData.etabNom || 'Complexe privé'}`;
        codeWorkflow = 'WF_AGREMENT_PRIVE';
        baseLegaleId = 'TJ-LOI-98-12';
        etapesTotales = 6;
        etapeActuelleLibelle = 'Enquête de conformité des locaux par l\'Inspection';
        break;
      default:
        titre = `Dossier administratif officiel - ${newWfFormData.objet || 'Procédure MEN'}`;
        codeWorkflow = 'WF_GENERAL_PROC';
        baseLegaleId = 'TJ-ARRETE-0117';
        etapesTotales = 4;
        etapeActuelleLibelle = 'Instruction préalable';
    }

    const newInstance: WorkflowInstance = {
      id: newId,
      type: newWfType as any,
      codeWorkflow,
      titre,
      initiateur: `${currentUser.prenom} ${currentUser.nom}`,
      dateInitiation: new Date().toISOString(),
      etapesTotales,
      etapeActuelleIndex: 1,
      etapeActuelleLibelle,
      acteursConcernes: [currentUser.role, 'ROLE_ICEP_INSPECTOR', 'ROLE_DREN_DIRECTOR'],
      statut: 'EN_COURS',
      baseLegaleId,
      donneesFormulaire: newWfFormData,
      historiqueEtapes: [
        {
          etape: `1. Initiation du circuit`,
          acteur: `${currentUser.prenom} ${currentUser.nom}`,
          role: currentUser.role,
          action: 'SOUMIS',
          date: new Date().toISOString(),
          commentaire: 'Création et enregistrement initial du circuit'
        }
      ],
      delaiMaxJours: newWfType === 'CRISE_URGENCE' ? 2 : 7,
      degreUrgence: newWfType === 'CRISE_URGENCE' ? 'URGENCE_ABSOLUE_CRIS' : 'NORMALE',
      departement: newWfFormData.departement || 'Niamey 1'
    };

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `CREATION_WORKFLOW_${codeWorkflow}`,
      entite: 'WORKFLOW_INSTANCE',
      entiteId: newId,
      baseLegaleConcernee: baseLegaleId,
      donneesApres: JSON.stringify(newInstance.donneesFormulaire),
      statut: 'SUCCES'
    });

    setInstances(prev => {
      const next = [newInstance, ...prev];
      WorkflowIntelligenceService.saveInstances(next);
      return next;
    });
    setSelectedInstance(newInstance);
    setIsNewWorkflowModalOpen(false);
    setNewWfFormData({});
    setIsProcessing(false);

    setStatusFeedback(`Nouveau circuit « ${titre} » initié avec succès (ID: ${newId}).`);
    setTimeout(() => setStatusFeedback(null), 5000);
  };

  const handleExportWorkflowPdf = () => {
    if (!selectedInstance) return;
    DocumentExportService.exportWorkflowToPdf(selectedInstance);
  };

  // Badge d'indicateur de retard SLA
  const renderSlaBadge = (sla: SlaEvaluation) => {
    switch (sla.statutDelai) {
      case 'EN_RETARD':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 font-extrabold px-2 py-0.5 rounded text-[10px] animate-pulse">
            <AlertTriangle className="w-3 h-3 text-rose-700" />
            {sla.messageDelai}
          </span>
        );
      case 'VIGILANCE':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 font-bold px-2 py-0.5 rounded text-[10px]">
            <Clock className="w-3 h-3 text-amber-700" />
            {sla.messageDelai}
          </span>
        );
      case 'CLOTURE':
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-300 font-semibold px-2 py-0.5 rounded text-[10px]">
            <CheckCircle2 className="w-3 h-3 text-slate-500" />
            Clôturé
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-900 border border-emerald-300 font-bold px-2 py-0.5 rounded text-[10px]">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            {sla.messageDelai}
          </span>
        );
    }
  };

  // Colonnes Kanban réparties par étape du circuit d'approbation
  const kanbanColumns = [
    {
      id: 'COL_ETAPE_1',
      title: '1. Dépôt & Saisie Initiale',
      subTitle: 'Établissement / École (Niveau 18)',
      filterFn: (w: WorkflowInstance) => w.statut === 'EN_COURS' && w.etapeActuelleIndex === 1,
      color: 'border-blue-400'
    },
    {
      id: 'COL_ETAPE_2',
      title: '2. Instruction & Visas',
      subTitle: 'Circonscription (ICEP / DDEN)',
      filterFn: (w: WorkflowInstance) => w.statut === 'EN_COURS' && w.etapeActuelleIndex === 2,
      color: 'border-amber-400'
    },
    {
      id: 'COL_ETAPE_3',
      title: '3. Contrôle & Approbation',
      subTitle: 'Région (DREN / Directions Centrales)',
      filterFn: (w: WorkflowInstance) => w.statut === 'EN_COURS' && w.etapeActuelleIndex === 3,
      color: 'border-purple-400'
    },
    {
      id: 'COL_ETAPE_4_PLUS',
      title: '4. Parapheur & Arbitrage',
      subTitle: 'Niveau Central (SG / Ministre)',
      filterFn: (w: WorkflowInstance) => w.statut === 'EN_COURS' && w.etapeActuelleIndex >= 4,
      color: 'border-rose-400'
    },
    {
      id: 'COL_CLOTURE',
      title: '5. Scellés & Clôturés',
      subTitle: 'Validés Définitifs / Rejetés WORM',
      filterFn: (w: WorkflowInstance) => w.statut === 'VALIDE' || w.statut === 'REJETE' || w.statut === 'ARCHIVE',
      color: 'border-emerald-500'
    }
  ];

  return (
    <div className="space-y-4">
      {/* 1. Header Titre VI & Dashboard Switcher */}
      <div 
        className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 shadow-xs space-y-3"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                Titre VI CCT · 150+ Workflows
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Dashboard des Circuits d&apos;Approbation
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5" />
                Suivi Temps Réel SLA
              </span>
            </div>

            <h2
              className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Circuits de Validation, Diagramme de Gantt &amp; Tableau Kanban
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
              Supervision consolidée de l&apos;ensemble des circuits administratifs en cours dans la République du Niger. 
              Visualisez le cheminement des dossiers, identifiez immédiatement les goulots d&apos;étranglement ou retards 
              et appliquez les visas électroniques en conformité avec la chaîne WORM de 50 ans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setIsNewWorkflowModalOpen(true)}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              Initier un Nouveau Circuit
            </button>
          </div>
        </div>

        {statusFeedback && (
          <div className="p-3 rounded-lg border flex items-center gap-2 text-xs font-bold bg-emerald-50 text-emerald-800 border-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusFeedback}</span>
          </div>
        )}
      </div>

      {/* 2. Cartes de Métriques SLA & Retards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Circuits en Cours</span>
            <GitBranch className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{metrics.enCoursCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Sur un total de <strong className="text-slate-800">{metrics.total}</strong> dossiers
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Dans les Délais</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{metrics.dansLesDelaisCount}</div>
          <div className="text-[11px] text-emerald-800 font-bold mt-1">
            Traitement fluide garanti
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">En Vigilance (≤ 24h)</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700">{metrics.enVigilanceCount}</div>
          <div className="text-[11px] text-amber-800 font-semibold mt-1">
            Échéance imminente
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">En Retard Critique</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700">{metrics.enRetardCount}</div>
          <div className="text-[11px] text-rose-800 font-bold mt-1 flex items-center gap-1">
            <Flame className="w-3 h-3 text-rose-600" /> Dépassement SLA constaté
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs col-span-2 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Taux de Respect SLA</span>
            <BarChart3 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-800">{metrics.complianceRate}%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Conformité des délais CCT
          </div>
        </div>
      </div>

      {/* 3. Barre de Commande & Sélecteur de Vues (Kanban / Gantt / Détail) */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Switcher d'onglets de vue */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveDashboardView('KANBAN')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeDashboardView === 'KANBAN'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Kanban className="w-4 h-4 text-emerald-700" />
            Tableau Kanban en Temps Réel
          </button>

          <button
            onClick={() => setActiveDashboardView('GANTT')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeDashboardView === 'GANTT'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-blue-700" />
            Diagramme de Gantt (Échéancier)
          </button>

          <button
            onClick={() => setActiveDashboardView('DETAIL')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeDashboardView === 'DETAIL'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-700" />
            Parapheur & Circuit Détaillé
          </button>

          <button
            onClick={() => setActiveDashboardView('INSIGHTS')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeDashboardView === 'INSIGHTS'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-4 h-4 text-rose-700" />
            Insights d&apos;Efficacité
          </button>
        </div>

        {/* Filtres de Retard, Département & Recherche */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher par titre, réf, échelon..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <select
            aria-label="Filtrer par département"
            value={filterDepartement}
            onChange={(e) => setFilterDepartement(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold text-slate-700"
          >
            <option value="ALL">Tous Départements</option>
            {departementsList.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={filterDelai}
            onChange={(e) => setFilterDelai(e.target.value as any)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-slate-700"
          >
            <option value="TOUS">Tous les Délais</option>
            <option value="EN_RETARD">En Retard Uniquement</option>
            <option value="VIGILANCE">Échéance Imminente (24h)</option>
            <option value="DANS_LES_DELAIS">Dans les Délais</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium text-slate-700"
          >
            <option value="ALL">Tous les Types</option>
            <option value="STAFF_DECLARATION">Staffing (Art 1.8)</option>
            <option value="ACTE_REGALIEN">Actes Régaliens</option>
            <option value="TRANSFERT_ELEVE">Transferts Élèves</option>
            <option value="CRISE_URGENCE">Crises & Continuité ESU</option>
            <option value="MUTATION_ENSEIGNANT">Mutations</option>
            <option value="AGREMENT_PRIVE">Agréments Privés</option>
          </select>
        </div>
      </div>

      {/* VUE 0 : PANNEAU INSIGHTS D'EFFICACITÉ & GOULOTS PAR DÉPARTEMENT (Recharts) */}
      {activeDashboardView === 'INSIGHTS' && (
        <WorkflowEfficiencyInsightsPanel
          instances={instances}
          onFilterByDepartment={(dept, onlyOverdue) => {
            setFilterDepartement(dept);
            setFilterDelai(onlyOverdue ? 'EN_RETARD' : 'TOUS');
            setActiveDashboardView('KANBAN');
          }}
        />
      )}

      {/* 4. VUE 1 : TABLEAU KANBAN EN TEMPS RÉEL AVEC INDICATEURS DE RETARD */}
      {activeDashboardView === 'KANBAN' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {kanbanColumns.map(col => {
            const columnWorkflows = filteredInstances.filter(col.filterFn);

            return (
              <div
                key={col.id}
                className="bg-slate-50/90 border border-slate-200 rounded-xl p-3 flex flex-col min-w-[270px] space-y-3"
              >
                {/* En-tête de colonne */}
                <div className={`border-t-4 ${col.color} bg-white p-3 rounded-lg border border-slate-200 shadow-2xs`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-900">{col.title}</h3>
                    <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-full">
                      {columnWorkflows.length}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 truncate">{col.subTitle}</p>
                </div>

                {/* Cartes Kanban */}
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[700px] pr-1">
                  {columnWorkflows.length === 0 ? (
                    <div className="text-center py-8 text-[11px] text-slate-400 italic">
                      Aucun dossier à cette étape
                    </div>
                  ) : (
                    columnWorkflows.map(wf => {
                      const sla = calculateSla(wf);
                      const isSelected = selectedInstance?.id === wf.id;

                      return (
                        <div
                          key={wf.id}
                          onClick={() => {
                            setSelectedInstance(wf);
                          }}
                          className={`bg-white rounded-xl border p-3.5 space-y-2.5 shadow-2xs hover:shadow-md transition-all cursor-pointer ${
                            isSelected 
                              ? 'border-emerald-600 ring-2 ring-emerald-600/20' 
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {/* Header Carte : Type & SLA */}
                          <div className="flex items-start justify-between gap-1.5">
                            <span className="font-mono text-[9px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                              {wf.codeWorkflow}
                            </span>
                            {renderSlaBadge(sla)}
                          </div>

                          {/* Titre du Dossier */}
                          <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                            {wf.titre}
                          </h4>

                          {/* Étape Courante & Progression */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-500">
                              <span className="font-bold text-slate-700">Étape {wf.etapeActuelleIndex}/{wf.etapesTotales}</span>
                              <span className="truncate max-w-[130px] font-medium" title={wf.etapeActuelleLibelle}>
                                {wf.etapeActuelleLibelle}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  sla.statutDelai === 'EN_RETARD' 
                                    ? 'bg-rose-600' 
                                    : 'bg-emerald-600'
                                }`}
                                style={{ width: `${(wf.etapeActuelleIndex / wf.etapesTotales) * 100}%` }}
                              ></div>
                            </div>
                          </div>

                          {/* Métadonnées & Actions */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                            <span className="truncate max-w-[120px]">{wf.initiateur}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedInstance(wf);
                                setActiveDashboardView('DETAIL');
                              }}
                              className="text-emerald-700 hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                            >
                              Viser <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. VUE 2 : DIAGRAMME DE GANTT DES ÉCHÉANCIERS RÉGLEMENTAIRES */}
      {activeDashboardView === 'GANTT' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-700" />
                Diagramme de Gantt des Circuits Actifs & Suivi des Délais Réglementaires
              </h3>
              <p className="text-xs text-slate-500">
                Visualisation chronologique des étapes, des dates cibles et des dépassements SLA en temps réel.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-[11px] text-emerald-800 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Étape Réalisée
              </span>
              <span className="flex items-center gap-1 text-[11px] text-blue-800 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Étape en Cours (Dans les Délais)
              </span>
              <span className="flex items-center gap-1 text-[11px] text-rose-800 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse"></span> Retard Constaté
              </span>
            </div>
          </div>

          {/* Grille Gantt Timeline */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <div className="min-w-[900px]">
              {/* En-tête des jours chronologiques */}
              <div className="grid grid-cols-12 bg-slate-100 text-[10px] font-bold text-slate-700 uppercase tracking-wider py-2.5 px-4 border-b border-slate-200">
                <div className="col-span-4">Circuit & Réf Dossier</div>
                <div className="col-span-1 text-center">Début</div>
                <div className="col-span-1 text-center">SLA Max</div>
                <div className="col-span-4 text-center">Progression & Jalons sur la Frise</div>
                <div className="col-span-2 text-right">Statut SLA / Échéance</div>
              </div>

              {/* Lignes de chaque workflow dans le Gantt */}
              <div className="divide-y divide-slate-100">
                {filteredInstances.map(wf => {
                  const sla = calculateSla(wf);
                  const isSelected = selectedInstance?.id === wf.id;

                  return (
                    <div
                      key={wf.id}
                      onClick={() => setSelectedInstance(wf)}
                      className={`grid grid-cols-12 items-center py-3.5 px-4 text-xs hover:bg-slate-50/90 transition-colors cursor-pointer ${
                        isSelected ? 'bg-emerald-50/50' : ''
                      }`}
                    >
                      {/* Colonne 1 : Titre et Réf */}
                      <div className="col-span-4 pr-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-800 px-1.5 py-0.2 rounded">
                            {wf.codeWorkflow}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">{wf.id}</span>
                        </div>
                        <div className="font-bold text-slate-900 truncate mt-0.5" title={wf.titre}>
                          {wf.titre}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          Initié par {wf.initiateur}
                        </div>
                      </div>

                      {/* Colonne 2 : Date de Début */}
                      <div className="col-span-1 text-center font-mono text-[11px] text-slate-600">
                        {new Date(wf.dateInitiation).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                      </div>

                      {/* Colonne 3 : SLA Max en Jours */}
                      <div className="col-span-1 text-center font-mono font-bold text-slate-800 text-xs">
                        {sla.delaiMaxJours} j
                      </div>

                      {/* Colonne 4 : Barre Visuelle Gantt */}
                      <div className="col-span-4 px-2">
                        <div className="w-full bg-slate-100 h-6 rounded-lg p-1 border border-slate-200 flex items-center relative overflow-hidden">
                          {/* Étapes accomplies */}
                          <div
                            className="h-full bg-emerald-600 rounded-l flex items-center justify-center text-white text-[9px] font-bold"
                            style={{ width: `${Math.max(15, ((wf.etapeActuelleIndex - 1) / wf.etapesTotales) * 100)}%` }}
                          >
                            Étape 1..{wf.etapeActuelleIndex - 1}
                          </div>

                          {/* Étape courante */}
                          <div
                            className={`h-full flex items-center justify-center text-white text-[9px] font-bold ${
                              sla.statutDelai === 'EN_RETARD'
                                ? 'bg-rose-600 animate-pulse'
                                : 'bg-blue-600'
                            }`}
                            style={{ width: `${Math.max(25, (1 / wf.etapesTotales) * 100)}%` }}
                          >
                            Étape {wf.etapeActuelleIndex}
                          </div>

                          {/* Étapes restantes */}
                          <div
                            className="h-full bg-slate-200 border-l border-dashed border-slate-300 text-slate-500 text-[8px] flex items-center justify-center"
                            style={{ width: `${Math.max(10, ((wf.etapesTotales - wf.etapeActuelleIndex) / wf.etapesTotales) * 100)}%` }}
                          >
                            Reste {wf.etapesTotales - wf.etapeActuelleIndex}
                          </div>
                        </div>
                      </div>

                      {/* Colonne 5 : Statut Retard & Échéance */}
                      <div className="col-span-2 text-right">
                        <div className="mb-0.5">
                          {renderSlaBadge(sla)}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Échéance : {sla.dateEcheanceStr}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. VUE 3 : PARAPHEUR ÉLECTRONIQUE & DÉTAIL DU DOSSIER */}
      {activeDashboardView === 'DETAIL' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Liste latérale des workflows */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b pb-2">
              Sélectionner un Dossier ({filteredInstances.length})
            </div>

            <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
              {filteredInstances.map(wf => {
                const isSelected = selectedInstance?.id === wf.id;
                const sla = calculateSla(wf);

                return (
                  <div
                    key={wf.id}
                    onClick={() => setSelectedInstance(wf)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-emerald-600 bg-emerald-50/80 shadow-xs' 
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold bg-white text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200">
                        {wf.codeWorkflow}
                      </span>
                      {renderSlaBadge(sla)}
                    </div>

                    <div className="text-xs font-bold mt-1 text-slate-900 line-clamp-2">
                      {wf.titre}
                    </div>

                    <div className="text-[11px] mt-1.5 flex items-center justify-between text-slate-500">
                      <span>Étape {wf.etapeActuelleIndex}/{wf.etapesTotales}</span>
                      <span className="font-mono text-[10px]">{wf.id}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fiche d'instruction & Parapheur du Workflow Sélectionné */}
          {selectedInstance ? (
            <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                      {selectedInstance.codeWorkflow}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{selectedInstance.id}</span>
                    {selectedInstance.estActeRegalien && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Parapheur Électronique
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-black text-slate-900 mt-1">
                    {selectedInstance.titre}
                  </h3>
                  <div className="text-xs mt-0.5 text-slate-500">
                    Initié par <strong className="text-slate-800">{selectedInstance.initiateur}</strong> le {new Date(selectedInstance.dateInitiation).toLocaleDateString('fr-FR')}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportWorkflowPdf}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 hover:bg-slate-50 text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exporter Arrêté / PV PDF
                  </button>
                </div>
              </div>

              {/* Statut du Délai SLA & Indicateur de Retard */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Contrôle du Délai Réglementaire :</span>
                  <div className="mt-1">
                    {renderSlaBadge(calculateSla(selectedInstance))}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="text-[10px] text-slate-500 block">Délai Maximal Autorisé :</span>
                  <strong className="text-slate-800">{selectedInstance.delaiMaxJours || 7} jours ouvrés</strong>
                </div>
              </div>

              {/* Progression du Circuit */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Progression : Étape {selectedInstance.etapeActuelleIndex} sur {selectedInstance.etapesTotales}</span>
                  <span className="font-bold text-emerald-800">{selectedInstance.etapeActuelleLibelle}</span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden bg-slate-100">
                  <div 
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ 
                      width: `${(selectedInstance.etapeActuelleIndex / selectedInstance.etapesTotales) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>

              {/* Métadonnées & Données du Dossier */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                    Contenu du Dossier & Données Métier
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                    Base Légale : {selectedInstance.baseLegaleId}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {Object.entries(selectedInstance.donneesFormulaire).map(([key, val]) => (
                    <div key={key} className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-[10px] font-mono uppercase block text-slate-400">{key}:</span>
                      <div className="font-semibold text-slate-800 mt-0.5">{String(val)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Historique des étapes du circuit */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                  Historique Chronologique des Décisions & Visas
                </h4>
                <div className="space-y-2">
                  {selectedInstance.historiqueEtapes.map((step, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-slate-200 bg-white flex items-start justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{step.etape}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Par <strong className="text-slate-800">{step.acteur}</strong> ({step.role})
                        </div>
                        {step.commentaire && (
                          <div className="text-slate-500 italic mt-1 bg-slate-50 p-2 rounded border border-slate-100">
                            « {step.commentaire} »
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {step.action}
                        </span>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">
                          {new Date(step.date).toLocaleString('fr-FR')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Formulaire d'Action Hiérarchique (Visa, Signature, Rejet) */}
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-3">
                <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  Apposer une Décision Hiérarchique sur ce Dossier
                </h4>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Avis Circonstancié ou Motif Réglementaire :
                  </label>
                  <textarea
                    rows={2}
                    value={actionComment}
                    onChange={(e) => setActionComment(e.target.value)}
                    placeholder="Indiquez ici les constatations matérielles, l'avis conforme ou les motifs de rejet..."
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    onClick={() => handleWorkflowAction('REJETE')}
                    disabled={isProcessing || selectedInstance.statut === 'VALIDE'}
                    className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    Refus Motivé
                  </button>

                  <button
                    onClick={() => handleWorkflowAction('VISE')}
                    disabled={isProcessing || selectedInstance.statut === 'VALIDE'}
                    className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    Apposer Visa Favorable
                  </button>

                  <button
                    onClick={() => handleWorkflowAction('SIGNE')}
                    disabled={isProcessing || selectedInstance.statut === 'VALIDE'}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Valider & Sceller au WORM
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-8 p-12 bg-white rounded-xl border border-slate-200 text-center text-slate-500">
              Sélectionnez un circuit dans la liste pour consulter ses étapes et apposer votre visa.
            </div>
          )}
        </div>
      )}

      {/* PANNEAU INSIGHTS D'EFFICACITÉ TOUJOURS ACCESSIBLE SOUS LES VUES OPÉRATIONNELLES */}
      {activeDashboardView !== 'INSIGHTS' && (
        <WorkflowEfficiencyInsightsPanel
          instances={instances}
          onFilterByDepartment={(dept, onlyOverdue) => {
            setFilterDepartement(dept);
            setFilterDelai(onlyOverdue ? 'EN_RETARD' : 'TOUS');
            setActiveDashboardView('KANBAN');
          }}
        />
      )}

      {/* MODAL : NOUVEAU CIRCUIT DE PROCÉDURE */}
      {isNewWorkflowModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-emerald-800 dark:bg-slate-800 text-white p-5 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-600 rounded-lg text-white">
                  <GitBranch className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">Initier un Nouveau Circuit d'Approbation</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewWorkflowModalOpen(false)}
                className="text-emerald-100 hover:text-white p-1.5 rounded-lg hover:bg-emerald-700/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewWorkflow} className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Type de Circuit Réglementaire</label>
                  <select
                    value={newWfType}
                    onChange={(e) => {
                      setNewWfType(e.target.value);
                      setNewWfFormData({});
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-bold bg-white"
                  >
                    <option value="STAFF_DECLARATION">Déclaration Annuelle du Personnel (Art. 1.8)</option>
                    <option value="ACTE_REGALIEN">Projet d&apos;Acte Régalien (Arrêté / Décret)</option>
                    <option value="TRANSFERT_ELEVE">Demande de Transfert d&apos;Élève</option>
                    <option value="CRISE_URGENCE">Alerte Crise & Continuité Éducative (ESU)</option>
                    <option value="MUTATION_ENSEIGNANT">Demande de Mutation pour Nécessité de Service</option>
                    <option value="AGREMENT_PRIVE">Dossier d&apos;Agrément d&apos;Établissement Privé</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Département Concerné</label>
                  <select
                    value={newWfFormData.departement || 'Niamey 1'}
                    onChange={(e) => setNewWfFormData({ ...newWfFormData, departement: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-semibold bg-white"
                  >
                    <option value="Niamey 1">Niamey 1 (DREN Niamey)</option>
                    <option value="Niamey 4">Niamey 4 (DREN Niamey)</option>
                    <option value="Madarounfa">Madarounfa (DREN Maradi)</option>
                    <option value="Maradi Ville">Maradi Ville (DREN Maradi)</option>
                    <option value="Kollo">Kollo (DREN Tillabéri)</option>
                    <option value="Bosso">Bosso (DREN Diffa)</option>
                    <option value="Mirriah">Mirriah (DREN Zinder)</option>
                    <option value="Tahoua Ville">Tahoua Ville (DREN Tahoua)</option>
                    <option value="Dosso">Dosso (DREN Dosso)</option>
                    <option value="Agadez">Agadez (DREN Agadez)</option>
                  </select>
                </div>
              </div>

              {newWfType === 'STAFF_DECLARATION' && (
                <div className="space-y-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Nom de l'Établissement</label>
                    <input
                      required
                      type="text"
                      placeholder="Ex: École Primaire Château 1"
                      value={newWfFormData.etablissementNom || ''}
                      onChange={(e) => setNewWfFormData({ ...newWfFormData, etablissementNom: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nombre d'Enseignants</label>
                      <input
                        required
                        type="number"
                        placeholder="12"
                        value={newWfFormData.effectifEnseignants || ''}
                        onChange={(e) => setNewWfFormData({ ...newWfFormData, effectifEnseignants: e.target.value })}
                        className="w-full p-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Personnel d'Appui</label>
                      <input
                        type="number"
                        placeholder="2"
                        value={newWfFormData.effectifAppui || ''}
                        onChange={(e) => setNewWfFormData({ ...newWfFormData, effectifAppui: e.target.value })}
                        className="w-full p-2 rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>
                </div>
              )}

              {newWfType === 'ACTE_REGALIEN' && (
                <div className="space-y-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Nom du Cadre Proposé</label>
                    <input
                      required
                      type="text"
                      placeholder="M. Ibrahim Dan Kande"
                      value={newWfFormData.candidatNom || ''}
                      onChange={(e) => setNewWfFormData({ ...newWfFormData, candidatNom: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Poste / Structure Destination</label>
                    <input
                      required
                      type="text"
                      placeholder="Directeur Régional DREN Maradi"
                      value={newWfFormData.structureDestination || ''}
                      onChange={(e) => setNewWfFormData({ ...newWfFormData, structureDestination: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>
              )}

              {newWfType === 'CRISE_URGENCE' && (
                <div className="space-y-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Type de Crise</label>
                    <select
                      value={newWfFormData.typeCrise || 'INONDATION'}
                      onChange={(e) => setNewWfFormData({ ...newWfFormData, typeCrise: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300"
                    >
                      <option value="INONDATION">Inondation / Crue fluviale</option>
                      <option value="INSECURITE">Menace ou attaque armée</option>
                      <option value="INCENDIE">Incendie classes paillotes</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Localité & Écoles Impactées</label>
                    <input
                      required
                      type="text"
                      placeholder="Zone Fleuve Niamey 4 (CEG Gamkalley, EP Château 1...)"
                      value={newWfFormData.localite || ''}
                      onChange={(e) => setNewWfFormData({ ...newWfFormData, localite: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNewWorkflowModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs bg-emerald-700 hover:bg-emerald-800"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isProcessing ? 'Enregistrement WORM...' : 'Créer & Diffuser dans le Circuit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
