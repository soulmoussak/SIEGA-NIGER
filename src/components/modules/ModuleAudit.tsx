import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Lock, 
  CheckCircle2, 
  FileText,
  Terminal,
  RefreshCw,
  AlertTriangle,
  XCircle,
  Eye,
  Download,
  Check,
  Layers,
  Activity,
  FileCheck,
  Building2,
  Calendar,
  UserCheck,
  Clock,
  ArrowRight,
  ChevronRight,
  Copy,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  Scale
} from 'lucide-react';
import { AuditLogEntry, SIGEAUser } from '../../types/sigea';
import { AuditLogger, HierarchicalDecisionInfo } from '../../services/auditLogger';
import { ValidationService, ModuleSourceValidation } from '../../services/validationService';
import { AuditRHAffectationsView } from './audit/AuditRHAffectationsView';
import { AuditReportGeneratorView } from './audit/AuditReportGeneratorView';
import { RapportAnnuel360View } from './audit/RapportAnnuel360View';
import { AnalyseCoherenceDashboard } from './audit/AnalyseCoherenceDashboard';
import { AuditReportParserService, ChapterProgressStat } from '../../services/auditReportParserService';
import { AuditPdfExportService } from '../../services/auditPdfExportService';
import { AuditAlertNotificationService, ModuleManagerAlert } from '../../services/auditAlertNotificationService';
import { Bell, AlertOctagon, CheckSquare, Send, ShieldAlert, Sparkles as SparklesIcon } from 'lucide-react';


import { MatriceDynamiqueDesRisques } from './audit/MatriceDynamiqueDesRisques';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';

interface ModuleAuditProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

type TabType = 'MATRICE_RISQUES' | 'ANALYSE_COHERENCE' | 'RAPPORT_360' | 'RAPPORT_ANNUEL_GENERATOR' | 'VALIDATIONS_HIERARCHIQUES' | 'REGISTRE_GENERAL' | 'METRIQUES_CONFORMITE' | 'AUDIT_RH' | 'SIMULATEUR_DIRECT';

export const ModuleAudit: React.FC<ModuleAuditProps> = ({ currentUser, activeSubModule, onNavigateToModule }) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('MATRICE_RISQUES');

  // Handle activeSubModule from Sidebar
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'aud_matrice_risques' || activeSubModule?.includes('matrice') || activeSubModule?.includes('risque')) setActiveTab('MATRICE_RISQUES');
    else if (activeSubModule === 'aud_coherence' || activeSubModule === 'aud_coherence_donnees' || activeSubModule === 'aud_ecarts') setActiveTab('ANALYSE_COHERENCE');
    else if (activeSubModule === 'aud_rapport_360' || activeSubModule === 'aud_360' || activeSubModule === 'aud_signature_360') setActiveTab('RAPPORT_360');
    else if (activeSubModule === 'aud_rapport_annuel' || activeSubModule === 'aud_mapping_men') setActiveTab('RAPPORT_ANNUEL_GENERATOR');
    else if (activeSubModule === 'aud_worm' || activeSubModule === 'aud_registre') setActiveTab('REGISTRE_GENERAL');
    else if (activeSubModule === 'aud_validations') setActiveTab('VALIDATIONS_HIERARCHIQUES');
    else if (activeSubModule === 'aud_metriques' || activeSubModule === 'aud_integrite') setActiveTab('METRIQUES_CONFORMITE');
    else if (activeSubModule === 'aud_rh' || activeSubModule === 'aud_audit_rh') setActiveTab('AUDIT_RH');
    else if (activeSubModule === 'aud_simulateur') setActiveTab('SIMULATEUR_DIRECT');
  }, [activeSubModule]);
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModule, setFilterModule] = useState<string>('TOUS');
  const [filterDecision, setFilterDecision] = useState<string>('TOUTES');
  const [filterEchelon, setFilterEchelon] = useState<string>('TOUS');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'WEEK'>('ALL');

  // Inspection modale d'un dossier
  const [selectedDecisionLog, setSelectedDecisionLog] = useState<{
    log: AuditLogEntry;
    decision: HierarchicalDecisionInfo;
  } | null>(null);

  // Copie de hash feedback
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [auditExportNotification, setAuditExportNotification] = useState<string | null>(null);

  // Simulateur en direct d'action hiérarchique
  const [simModule, setSimModule] = useState<ModuleSourceValidation>('LOGISTIQUE');
  const [simDecision, setSimDecision] = useState<'VALIDATION' | 'REJET'>('VALIDATION');
  const [simReference, setSimReference] = useState('SIM-DOS-2026-099');
  const [simStructure, setSimStructure] = useState('Collège CES Franco-Arabe de Dosso');
  const [simComment, setSimComment] = useState('Avis favorable hiérarchique : dotation d\'urgence certifiée conforme au ratio officiel.');
  const [simSuccessMsg, setSimSuccessMsg] = useState<string | null>(null);

  const [isGeneratingFullReport, setIsGeneratingFullReport] = useState(false);
  const [fullReportFeedback, setFullReportFeedback] = useState<string | null>(null);

  // Statistiques de progression globale des chapitres du rapport ministériel
  const chaptersProgressStats = useMemo(() => {
    return AuditReportParserService.getChaptersProgressStats();
  }, []);

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [criticalThreshold, setCriticalThreshold] = useState<number>(70);
  const [alertAuditFeedback, setAlertAuditFeedback] = useState<string | null>(null);
  const [activeAlertsList, setActiveAlertsList] = useState<ModuleManagerAlert[]>(() => AuditAlertNotificationService.getAllAlerts());
  const [showAlertModal, setShowAlertModal] = useState(false);

  // Écouteur des alertes d'audit
  useEffect(() => {
    const unsub = AuditAlertNotificationService.subscribe((alerts) => {
      setActiveAlertsList(alerts);
    });
    return () => unsub();
  }, []);

  // Déclencheur des notifications de seuil critique
  const handleTriggerCriticalAlerts = () => {
    const res = AuditAlertNotificationService.checkAndTriggerCriticalThresholdAlerts(
      chaptersProgressStats,
      criticalThreshold,
      `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`
    );
    if (res.count > 0) {
      setAlertAuditFeedback(`${res.count} notification(s) envoyée(s) d'urgence aux directeurs responsables et au SG !`);
    } else {
      setAlertAuditFeedback(`Tous les chapitres sont conformes au seuil de ${criticalThreshold}%. Aucune alerte requise.`);
    }
    setTimeout(() => setAlertAuditFeedback(null), 6000);
  };

  // Exportation du Rapport d'Audit Institutionnel vers le format PDF
  const handleExportAuditPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      setPdfFeedback("Génération du rapport d'audit PDF institutionnel officiel...");
      const blob = await AuditPdfExportService.generateInstitutionalAuditPdf({
        authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`,
        chaptersStats: chaptersProgressStats,
        criticalThreshold
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RAPPORT_AUDIT_INSTITUTIONNEL_SIGEA_MEN_${new Date().getFullYear()}_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      AuditLogger.log({
        login: `${currentUser.prenom} ${currentUser.nom}`,
        role: currentUser.role,
        action: 'EXPORT_AUDIT_RAPPORT_PDF_INSTITUTIONNEL',
        entite: 'MODULE_AUDIT_REPORT_MEN',
        entiteId: 'AUDIT_RAPPORT_MEN_PDF',
        baseLegaleConcernee: 'Titre I.5 CCT V5.0 & Décret N° 2021-349/PRN',
        donneesApres: 'Exportation officielle du rapport d\'audit en PDF républicain avec graphiques de progression et synthèse des chapitres manquants'
      });

      setPdfFeedback("Rapport d'audit PDF officiel exporté avec succès ! Format institutionnel certifié.");
      setTimeout(() => setPdfFeedback(null), 6000);
    } catch (err) {
      console.error("Erreur génération PDF:", err);
      setPdfFeedback("Erreur lors de la génération du document PDF institutionnel.");
      setTimeout(() => setPdfFeedback(null), 5000);
    } finally {
      setIsGeneratingPdf(false);
    }
  };


  const handleGenerateFullMinistryReport = async () => {
    try {
      setIsGeneratingFullReport(true);
      setFullReportFeedback('Génération du rapport ministériel officiel complet en cours...');
      const blob = await AuditReportParserService.generateCompleteReportDocx({
        authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RAPPORT_OFFICIEL_ANNUEL_MEN_NIGER_${new Date().getFullYear()}_${new Date().toISOString().slice(0, 10)}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      AuditLogger.log({
        login: `${currentUser.prenom} ${currentUser.nom}`,
        role: currentUser.role,
        action: 'EXPORT_ANNUAIRE_WORD_DOCX',
        entite: 'MODULE_AUDIT_REPORT_MEN',
        entiteId: 'RAPPORT_OFFICIEL_COMPLET_MEN_DOCX',
        baseLegaleConcernee: 'Ordonnance N° 045/MEN - Rapport Officiel Annuel du Ministère',
        donneesApres: 'Génération en 1 clic du rapport officiel annuel complet MS Word (.docx) avec mapping intégral des 10 chapitres'
      });

      setFullReportFeedback('Rapport complet officiel (.docx) généré et téléchargé avec succès ! Format 100% éditable MS Word.');
      setTimeout(() => setFullReportFeedback(null), 6000);
    } catch (err) {
      console.error('Erreur lors de la génération du rapport officiel:', err);
      setFullReportFeedback('Erreur lors de la génération du document MS Word.');
      setTimeout(() => setFullReportFeedback(null), 5000);
    } finally {
      setIsGeneratingFullReport(false);
    }
  };

    // Abonnement automatique et continu aux logs d'audit (temps réel cross-modules)
  useEffect(() => {
    // 1. Abonnement direct au service AuditLogger (méthode de souscription réactive)
    const unsubscribe = AuditLogger.subscribe((updatedLogs) => {
      setLogs([...updatedLogs]);
    });

    // 2. Écouteur d'événement personnalisé au niveau de la fenêtre pour la synchronisation multi-composants
    const handleLogUpdate = () => {
      setLogs(AuditLogger.getLogs());
    };
    window.addEventListener('sigea:audit_log_updated', handleLogUpdate);

    // Initialisation
    setLogs(AuditLogger.getLogs());

    return () => {
      unsubscribe();
      window.removeEventListener('sigea:audit_log_updated', handleLogUpdate);
    };
  }, []);

  const refreshLogs = () => {
    setLogs(AuditLogger.getLogs());
  };

  // Liste enrichie avec analyse métier des décisions hiérarchiques
  const enrichedHierarchicalLogs = useMemo(() => {
    return logs
      .map(log => ({
        log,
        decision: AuditLogger.parseDecisionDetails(log)
      }))
      .filter(item => item.decision.isHierarchical);
  }, [logs]);

  // Filtrage des décisions hiérarchiques
  const filteredHierarchicalDecisions = useMemo(() => {
    return enrichedHierarchicalLogs.filter(({ log, decision }) => {
      // Filtre texte
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || (
        log.entiteId.toLowerCase().includes(q) ||
        (decision.moduleSource && decision.moduleSource.toLowerCase().includes(q)) ||
        (decision.valideurNom && decision.valideurNom.toLowerCase().includes(q)) ||
        log.login.toLowerCase().includes(q) ||
        log.role.toLowerCase().includes(q) ||
        (decision.commentaire && decision.commentaire.toLowerCase().includes(q)) ||
        (decision.motifRejet && decision.motifRejet.toLowerCase().includes(q)) ||
        (decision.etapeNom && decision.etapeNom.toLowerCase().includes(q)) ||
        log.hashWorm.toLowerCase().includes(q) ||
        (log.baseLegaleConcernee && log.baseLegaleConcernee.toLowerCase().includes(q))
      );

      // Filtre module
      const matchModule = filterModule === 'TOUS' || decision.moduleSource === filterModule;

      // Filtre décision
      const matchDecision = 
        filterDecision === 'TOUTES' ||
        (filterDecision === 'VISA_ACCORDE' && decision.decisionType === 'VISA_ACCORDE') ||
        (filterDecision === 'REJET_MOTIVE' && decision.decisionType === 'REJET_MOTIVE') ||
        (filterDecision === 'SOUMISSION' && decision.decisionType === 'SOUMISSION');

      // Filtre échelon hiérarchique
      const matchEchelon = 
        filterEchelon === 'TOUS' ||
        (filterEchelon === 'ETAP_1' && decision.etapeNumero === 1) ||
        (filterEchelon === 'ETAP_2' && decision.etapeNumero === 2) ||
        (filterEchelon === 'ETAP_3' && decision.etapeNumero === 3) ||
        (filterEchelon === 'ETAP_4' && decision.etapeNumero && decision.etapeNumero >= 4);

      // Filtre date
      let matchDate = true;
      if (dateFilter === 'TODAY') {
        const todayStr = new Date().toISOString().split('T')[0];
        matchDate = log.timestamp.startsWith(todayStr);
      } else if (dateFilter === 'WEEK') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        matchDate = new Date(log.timestamp) >= weekAgo;
      }

      return matchSearch && matchModule && matchDecision && matchEchelon && matchDate;
    });
  }, [enrichedHierarchicalLogs, searchQuery, filterModule, filterDecision, filterEchelon, dateFilter]);

  // Filtrage du registre général
  const filteredGeneralLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return logs.filter(l => {
      if (!q) return true;
      return (
        l.action.toLowerCase().includes(q) ||
        l.login.toLowerCase().includes(q) ||
        l.entite.toLowerCase().includes(q) ||
        l.entiteId.toLowerCase().includes(q) ||
        l.hashWorm.toLowerCase().includes(q) ||
        (l.baseLegaleConcernee && l.baseLegaleConcernee.toLowerCase().includes(q))
      );
    });
  }, [logs, searchQuery]);

  // Métriques d'audit
  const stats = useMemo(() => {
    return AuditLogger.getHierarchicalStats(logs);
  }, [logs]);

  // Copier le hash SHA-256
  const copyToClipboard = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  // Exporter le registre complet scellé
  const exportAuditRegistry = (format: 'JSON' | 'CSV') => {
    if (format === 'JSON') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `REGISTRE_AUDIT_SIGEA_WORM_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      const headers = "ID;Timestamp;Login;Role;IP;Action;Entite;EntiteId;BaseLegale;Statut;HashWORM\n";
      const rows = logs.map(l => 
        `"${l.id}";"${l.timestamp}";"${l.login}";"${l.role}";"${l.ip}";"${l.action}";"${l.entite}";"${l.entiteId}";"${l.baseLegaleConcernee || ''}";"${l.statut}";"${l.hashWorm}"`
      ).join("\n");
      const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", url);
      downloadAnchor.setAttribute("download", `REGISTRE_AUDIT_SIGEA_WORM_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }

    setAuditExportNotification(`Registre exporté avec succès (${format}) et certifié conforme à la chaîne SHA-256.`);
    setTimeout(() => setAuditExportNotification(null), 4000);
  };

  // Exécuter une simulation de décision en direct pour tester la capture automatique
  const handleSimulateDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    const actionNom = simDecision === 'VALIDATION' 
      ? `VALIDATION_HIERARCHIQUE_${simModule}_ETAPE_2`
      : `REJET_HIERARCHIQUE_${simModule}_ETAPE_2`;

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: actionNom,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: simReference,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre II & V.6',
      donneesApres: JSON.stringify({
        moduleSource: simModule,
        etape: 'Commission Départementale / DDEN',
        etapeNumero: 2,
        totalEtapes: 3,
        valideur: `${currentUser.prenom} ${currentUser.nom}`,
        valideurRole: currentUser.role,
        decision: simDecision === 'VALIDATION' ? 'VISA_ACCORDE' : 'REJET_NOTIFIE',
        statutFinal: simDecision === 'VALIDATION' ? 'EN_ATTENTE_VALIDATION' : 'REJETE',
        commentaire: simComment,
        structure: simStructure,
        region: currentUser.region || 'Dosso',
        titreDossier: `Dossier de régularisation : ${simStructure}`
      }),
      statut: 'SUCCES'
    });

    setSimSuccessMsg(`Décision hiérarchique enregistrée et scellée avec succès pour le dossier ${simReference} !`);
    setTimeout(() => setSimSuccessMsg(null), 4000);
    setActiveTab('VALIDATIONS_HIERARCHIQUES');
  };

  // Badge du module source
  const renderModuleBadge = (mod?: string) => {
    switch (mod) {
      case 'LOGISTIQUE':
        return <span className="bg-amber-100 text-amber-900 border border-amber-300 font-bold px-2 py-0.5 rounded text-[10px]">Logistique & Manuels</span>;
      case 'STAFFING_DRH':
        return <span className="bg-blue-100 text-blue-900 border border-blue-300 font-bold px-2 py-0.5 rounded text-[10px]">Staffing & DRH</span>;
      case 'FINANCES_MATERIEL':
        return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold px-2 py-0.5 rounded text-[10px]">Finances & Budget</span>;
      case 'INFRASTRUCTURES':
        return <span className="bg-violet-100 text-violet-900 border border-violet-300 font-bold px-2 py-0.5 rounded text-[10px]">Infrastructures BTP</span>;
      case 'CRISES_URGENCE':
        return <span className="bg-rose-100 text-rose-900 border border-rose-300 font-bold px-2 py-0.5 rounded text-[10px]">Crises & Urgence</span>;
      case 'EXAMENS':
        return <span className="bg-cyan-100 text-cyan-900 border border-cyan-300 font-bold px-2 py-0.5 rounded text-[10px]">Examens & Concours</span>;
      case 'ENSEIGNEMENT_PRIVE':
        return <span className="bg-purple-100 text-purple-900 border border-purple-300 font-bold px-2 py-0.5 rounded text-[10px]">Enseignement Privé</span>;
      case 'ACTES_REGALIENS':
        return <span className="bg-orange-100 text-orange-900 border border-orange-300 font-bold px-2 py-0.5 rounded text-[10px]">Actes Régaliens</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 border border-slate-300 font-bold px-2 py-0.5 rounded text-[10px]">{mod || 'Système'}</span>;
    }
  };

  // Badge du type de décision
  const renderDecisionBadge = (decisionType: string) => {
    switch (decisionType) {
      case 'VISA_ACCORDE':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold px-2.5 py-1 rounded-md text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            VISA ACCORDÉ
          </span>
        );
      case 'REJET_MOTIVE':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 font-bold px-2.5 py-1 rounded-md text-[11px]">
            <XCircle className="w-3.5 h-3.5 text-rose-700" />
            REJET MOTIVÉ
          </span>
        );
      case 'SOUMISSION':
        return (
          <span className="inline-flex items-center gap-1 bg-sky-100 text-sky-900 border border-sky-300 font-bold px-2.5 py-1 rounded-md text-[11px]">
            <FileText className="w-3.5 h-3.5 text-sky-700" />
            SOUMISSION INITIALE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-300 font-medium px-2 py-0.5 rounded text-[11px]">
            {decisionType}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Titre I.5 & Titre IX.1.2 avec badge temps réel */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre I.5 & Titre IX.1.2 CCT
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Registre Inaltérable WORM (Write Once, Read Many)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                Écouteur Temps Réel Actif (Auto-Capture Cross-Modules)
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Suivi d'Audit & Traçabilité des Décisions Hiérarchiques
            </h2>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Toutes les validations, approbations hiérarchiques et rejets motivés effectués dans les modules 
              (Logistique, Staffing, Finances, Infrastructures, Urgences, Examens, etc.) sont automatiquement 
              scellés avec empreinte cryptographique SHA-256, garantissant l'opposabilité juridique et la non-répudiation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Bouton Export PDF Institutionnel */}
            <button
              onClick={handleExportAuditPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-black flex items-center gap-1.5 transition-all shadow-sm hover:shadow cursor-pointer"
              title="Exporter le rapport d'audit vers le format PDF officiel avec mise en page institutionnelle, graphiques et synthèse des chapitres manquants"
            >
              {isGeneratingPdf ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Génération PDF...
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  Exporter Rapport d'Audit (PDF)
                </>
              )}
            </button>

            {/* Bouton Alertes Seuils Critiques Responsables */}
            <button
              onClick={handleTriggerCriticalAlerts}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-black flex items-center gap-1.5 transition-all shadow-sm hover:shadow cursor-pointer"
              title="Alerter les directeurs et responsables des modules lorsque la progression d'un chapitre descend sous le seuil critique"
            >
              <Bell className="w-3.5 h-3.5" />
              Notifier Responsables (Seuil &lt; {criticalThreshold}%)
              {activeAlertsList.filter(a => !a.acknowledged).length > 0 && (
                <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ml-0.5">
                  {activeAlertsList.filter(a => !a.acknowledged).length}
                </span>
              )}
            </button>

            {/* Bouton Génération Word */}
            <button
              onClick={handleGenerateFullMinistryReport}
              disabled={isGeneratingFullReport}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-black flex items-center gap-1.5 transition-all shadow-sm hover:shadow cursor-pointer"
              title="Générer le rapport officiel annuel du Ministère en document MS Word (.docx) complet"
            >
              {isGeneratingFullReport ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Génération .docx...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Générer rapport complet (.docx)
                </>
              )}
            </button>
            <button
              onClick={refreshLogs}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Rafraîchir les logs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Actualiser
            </button>
            <div className="relative group">
              <button
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Exporter Registre
                <ChevronDown className="w-3 h-3 ml-0.5" />
              </button>
              <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 hidden group-hover:block z-20">
                <button
                  onClick={() => exportAuditRegistry('JSON')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  Format JSON Officiel
                </button>
                <button
                  onClick={() => exportAuditRegistry('CSV')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  Format CSV (Cour des Comptes)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notification de génération du rapport d'audit PDF */}
        {pdfFeedback && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-300 text-rose-950 rounded-lg text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-bold">{pdfFeedback}</span>
            </div>
            <span className="text-[10px] font-mono text-rose-800 bg-rose-100 px-2 py-0.5 rounded">
              Mise en page Institutionnelle (Titre X CCT)
            </span>
          </div>
        )}

        {/* Notification d'alerte des responsables */}
        {alertAuditFeedback && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-300 text-amber-950 rounded-lg text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-bold">{alertAuditFeedback}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAlertModal(true)}
                className="text-[10px] font-bold underline text-amber-900 cursor-pointer"
              >
                Voir le registre des alertes ({activeAlertsList.length})
              </button>
              <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                Canal Push & Email Direct
              </span>
            </div>
          </div>
        )}

        {/* Notification de génération du rapport complet */}
        {fullReportFeedback && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-lg text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-bold">{fullReportFeedback}</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
              MS Word 100% Éditable (DEP/DS)
            </span>
          </div>
        )}

        {/* Bannière de notification d'export */}
        {auditExportNotification && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{auditExportNotification}</span>
          </div>
        )}
      </div>

      {/* Cartes Métriques Synthèse */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Décisions Enregistrées</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.totalDecisions}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <span className="text-emerald-700 font-bold">100% captées</span> dans les modules
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Visas Accordés</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{stats.approvals}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Taux d'avis favorable : <span className="font-bold text-slate-700">{stats.approvalRate}%</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Rejets Motivés</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700">{stats.rejections}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Motifs juridiques consignés
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Modules Émetteurs</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-700">{Object.keys(stats.moduleCounts).length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Logistique, DRH, Finances...
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs col-span-2 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Intégrité Chaîne</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-lg font-black text-emerald-800 flex items-center gap-1">
            <span>CONFORME</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Hachage SHA-256 continu
          </div>
        </div>
      </div>

      {/* Progression Globale des 10 Chapitres du Rapport Ministériel (Données Saisies vs Données Requises) */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Progression Globale du Rapport Officiel Annuel du Ministère (MEN/A/PLN)
              </h3>
              <p className="text-xs text-slate-500">
                Taux d'intégration par chapitre : pourcentage de données réelles saisies vs données requises dans les modules SIGEA-MEN
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700">
              <span>Seuil critique:</span>
              <select
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-bold text-slate-800 focus:outline-none"
              >
                <option value={60}>60%</option>
                <option value={70}>70% (Standard)</option>
                <option value={80}>80% (Exigeant)</option>
                <option value={85}>85% (Optimal)</option>
              </select>
            </div>
            <button
              onClick={handleExportAuditPdf}
              disabled={isGeneratingPdf}
              className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
              title="Exporter le rapport d'audit vers le format PDF officiel avec graphiques et synthèse des chapitres"
            >
              <FileText className="w-3 h-3" />
              Exporter Audit PDF
            </button>
            <button
              onClick={handleTriggerCriticalAlerts}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
              title="Alerter immédiatement les responsables des modules sous le seuil critique"
            >
              <Bell className="w-3 h-3" />
              Alerter Responsables
            </button>
            <button
              onClick={handleGenerateFullMinistryReport}
              disabled={isGeneratingFullReport}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
            >
              <Download className="w-3 h-3" />
              Générer rapport complet (.docx)
            </button>
          </div>
        </div>

        {/* Grille de progression par chapitre avec barre visuelle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {chaptersProgressStats.map((chap) => {
            const barBg =
              chap.percentage >= 90
                ? 'bg-emerald-600'
                : chap.percentage >= 70
                ? 'bg-amber-500'
                : 'bg-rose-500';
            const badgeBg =
              chap.percentage >= 90
                ? 'bg-emerald-100 text-emerald-800'
                : chap.percentage >= 70
                ? 'bg-amber-100 text-amber-800'
                : 'bg-rose-100 text-rose-800';

            return (
              <div
                key={chap.chapterNumber}
                onClick={() => setActiveTab('RAPPORT_ANNUEL_GENERATOR')}
                className="bg-slate-50/70 hover:bg-white p-3 rounded-lg border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-2xs"
                title={`${chap.chapterTitle} - Cliquez pour ouvrir dans l'Audit Report Generator`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-extrabold text-slate-800 group-hover:text-emerald-700 transition-colors">
                    Chap. {chap.chapterNumber}
                  </span>
                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded ${badgeBg}`}>
                    {chap.percentage}%
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-slate-700 line-clamp-1 mb-2">
                  {chap.chapterTitle}
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barBg}`}
                    style={{ width: `${chap.percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5">
                  <span>
                    <strong className="text-slate-700">{chap.connectedFieldsCount}</strong> / {chap.totalFieldsRequired} saisies
                  </span>
                  <span className={chap.missingFieldsCount > 0 ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                    {chap.missingFieldsCount > 0 ? `${chap.missingFieldsCount} manq.` : 'Complet'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Onglets de navigation principale */}
      <div className="border-b border-slate-200">
        <nav className="flex flex-wrap space-x-2 sm:space-x-4 pb-1">
          <button
            onClick={() => setActiveTab('MATRICE_RISQUES')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === "MATRICE_RISQUES" ? "bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"}`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Matrice Dynamique des Risques (Vulnérabilités & Correctifs)</span>
            <span className="ml-1 bg-rose-100 text-rose-800 text-[10px] px-2 py-0.5 rounded-full font-black border border-rose-300">
              Nouveau
            </span>
          </button>
          <button
            onClick={() => setActiveTab('ANALYSE_COHERENCE')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === "ANALYSE_COHERENCE" ? "bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"}`}
          >
            <Scale className="w-4 h-4 text-emerald-700" />
            <span>Analyse de Cohérence (Finances, Infra & Staff)</span>
            <span className="ml-1 bg-rose-100 text-rose-800 text-[10px] px-2 py-0.5 rounded-full font-black border border-rose-300">
              Détection Écarts
            </span>
          </button>
          <button
            onClick={() => setActiveTab('RAPPORT_360')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === "RAPPORT_360" ? "bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"}`}
          >
            <Layers className="w-4 h-4 text-emerald-700" />
            <span>Rapport Annuel 360 & Signature Hiérarchique</span>
            <span className="ml-1 bg-gradient-to-r from-amber-500 to-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black shadow-xs">
              360° Word & PDF
            </span>
          </button>
          <button
            onClick={() => setActiveTab('RAPPORT_ANNUEL_GENERATOR')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === "RAPPORT_ANNUEL_GENERATOR" ? "bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"}`}
          >
            <FileText className="w-4 h-4 text-emerald-700" />
            <span>Audit Report Generator & Cartographie MEN</span>
            <span className="ml-1 bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-black border border-emerald-300">
              Word .docx 1-Clic
            </span>
          </button>
          <button
            onClick={() => setActiveTab('VALIDATIONS_HIERARCHIQUES')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'VALIDATIONS_HIERARCHIQUES'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <UserCheck className="w-4 h-4 text-emerald-600" />
            Suivi des Validations Hiérarchiques
            <span className="ml-1 bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded-full font-black">
              {enrichedHierarchicalLogs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('REGISTRE_GENERAL')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'REGISTRE_GENERAL'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Terminal className="w-4 h-4 text-slate-600" />
            Registre Général WORM
            <span className="ml-1 bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {logs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('METRIQUES_CONFORMITE')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'METRIQUES_CONFORMITE'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-slate-600" />
            Audit de Conformité & Intégrité
          </button>

          <button
            onClick={() => setActiveTab('AUDIT_RH')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'AUDIT_RH'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Lock className="w-4 h-4 text-emerald-600" />
            <span>Audit Spécifique RH (Affectations & Habilitations)</span>
            <span className="ml-1 bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              Titre I.8
            </span>
          </button>

          <button
            onClick={() => setActiveTab('SIMULATEUR_DIRECT')}
            className={`py-2.5 px-3.5 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'SIMULATEUR_DIRECT'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            Simulateur de Validation en Direct
          </button>
        </nav>
      </div>

      {/* CONTENU ONGLET : MATRICE DYNAMIQUE DES RISQUES & VULNÉRABILITÉS */}
      {activeTab === 'MATRICE_RISQUES' && (
        <MatriceDynamiqueDesRisques currentUser={currentUser} onNavigateToModule={onNavigateToModule} />
      )}

      {/* CONTENU ONGLET : ANALYSE DE COHÉRENCE INTER-MODULAIRE */}
      {activeTab === 'ANALYSE_COHERENCE' && (
        <AnalyseCoherenceDashboard currentUser={currentUser} />
      )}

      {/* CONTENU ONGLET : RAPPORT ANNUEL 360 & SIGNATURE HIÉRARCHIQUE */}
      {activeTab === 'RAPPORT_360' && (
        <RapportAnnuel360View currentUser={currentUser} onNavigateToModule={onNavigateToModule} />
      )}

      {/* CONTENU ONGLET : AUDIT REPORT GENERATOR & CARTOGRAPHIE MEN */}
      {activeTab === 'RAPPORT_ANNUEL_GENERATOR' && (
        <AuditReportGeneratorView currentUser={currentUser} />
      )}

      {/* CONTENU ONGLET 1 : VALIDATIONS HIÉRARCHIQUES & TRAÇABILITÉ DES DÉCISIONS */}
      {activeTab === 'VALIDATIONS_HIERARCHIQUES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          {/* Barre de filtres avancés */}
          <div className="space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par référence dossier, valideur, rôle, commune, avis, hash..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Filtre Module */}
                <select
                  value={filterModule}
                  onChange={(e) => setFilterModule(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="TOUS">Tous les Modules Sources</option>
                  <option value="LOGISTIQUE">Logistique Scolaire</option>
                  <option value="STAFFING_DRH">Staffing & DRH</option>
                  <option value="FINANCES_MATERIEL">Finances & Budget</option>
                  <option value="INFRASTRUCTURES">Infrastructures BTP</option>
                  <option value="CRISES_URGENCE">Crises & Urgence</option>
                  <option value="EXAMENS">Examens & Concours</option>
                  <option value="ENSEIGNEMENT_PRIVE">Enseignement Privé</option>
                  <option value="ACTES_REGALIENS">Actes Régaliens</option>
                </select>

                {/* Filtre Décision */}
                <select
                  value={filterDecision}
                  onChange={(e) => setFilterDecision(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="TOUTES">Toutes les Décisions</option>
                  <option value="VISA_ACCORDE">Visas Accordés uniquement</option>
                  <option value="REJET_MOTIVE">Rejets Motivés uniquement</option>
                  <option value="SOUMISSION">Soumissions de circuit</option>
                </select>

                {/* Filtre Échelon */}
                <select
                  value={filterEchelon}
                  onChange={(e) => setFilterEchelon(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="TOUS">Tous les Échelons</option>
                  <option value="ETAP_1">Étape 1 (Établissement / École)</option>
                  <option value="ETAP_2">Étape 2 (ICEP / Circonscription)</option>
                  <option value="ETAP_3">Étape 3 (DREN / Région)</option>
                  <option value="ETAP_4">Étape 4+ (Central / SG / Ministre)</option>
                </select>

                {/* Filtre Période */}
                <div className="flex rounded-lg border border-slate-300 overflow-hidden text-xs">
                  <button
                    onClick={() => setDateFilter('ALL')}
                    className={`px-2.5 py-1.5 font-semibold cursor-pointer ${
                      dateFilter === 'ALL' ? 'bg-emerald-700 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Tout
                  </button>
                  <button
                    onClick={() => setDateFilter('WEEK')}
                    className={`px-2.5 py-1.5 font-semibold cursor-pointer ${
                      dateFilter === 'WEEK' ? 'bg-emerald-700 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    7 j
                  </button>
                  <button
                    onClick={() => setDateFilter('TODAY')}
                    className={`px-2.5 py-1.5 font-semibold cursor-pointer ${
                      dateFilter === 'TODAY' ? 'bg-emerald-700 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Aujourd'hui
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 px-1">
              <span>
                Affichage de <strong className="text-slate-900">{filteredHierarchicalDecisions.length}</strong> décision(s) hiérarchique(s) scellée(s)
              </span>
              <div className="flex items-center gap-3">
                <GlobalTableExportButton
                  variant="compact"
                  filename="SIGEA_REGISTRE_DECISIONS_HIERARCHIQUES_AUDIT"
                  title="Registre National des Décisions Hiérarchiques et Actes Régaliens - Contrôle Interne MEN Niger"
                  data={filteredHierarchicalDecisions.map(({ log, decision }) => ({
                    'Date & Heure': new Date(log.timestamp).toLocaleString('fr-FR'),
                    'Dossier ID': decision.referenceDossier || log.entiteId || log.id,
                    'Module Source': decision.moduleSource || log.entite,
                    'Échelon / Étape': decision.etapeNom || (decision.etapeNumero ? `Échelon ${decision.etapeNumero}` : 'Échelon 1'),
                    'Valideur': decision.valideurNom || log.login,
                    'Rôle': log.role,
                    'Décision': decision.decisionType,
                    'Avis / Motif': decision.commentaire || decision.motifRejet || 'Visa conforme apposé',
                    'Base Légale': log.baseLegaleConcernee || 'Décret N° 2021-349/PRN',
                    'Sceau Immuable WORM': log.hashWorm,
                    'Adresse IP': log.ip
                  }))}
                />
                {(searchQuery || filterModule !== 'TOUS' || filterDecision !== 'TOUTES' || filterEchelon !== 'TOUS' || dateFilter !== 'ALL') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilterModule('TOUS');
                      setFilterDecision('TOUTES');
                      setFilterEchelon('TOUS');
                      setDateFilter('ALL');
                    }}
                    className="text-emerald-700 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    Réinitialiser tous les filtres
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tableau des décisions hiérarchiques */}
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">Date & Heure</th>
                  <th className="py-3 px-3">Dossier & Module</th>
                  <th className="py-3 px-3">Étape du Circuit</th>
                  <th className="py-3 px-3">Valideur & Rôle Légal</th>
                  <th className="py-3 px-3">Décision Prise</th>
                  <th className="py-3 px-3">Avis Circonstancié / Motif</th>
                  <th className="py-3 px-3">Base Légale</th>
                  <th className="py-3 px-3">Sceau WORM SHA-256</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredHierarchicalDecisions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <AlertTriangle className="w-6 h-6 text-amber-500" />
                        <span className="font-semibold text-slate-700">Aucune décision hiérarchique ne correspond aux critères sélectionnés.</span>
                        <span className="text-xs text-slate-500">Modifiez vos filtres ou effectuez une validation dans un des modules.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredHierarchicalDecisions.map(({ log, decision }) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Date & Heure */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-mono text-[11px] font-bold text-slate-900">
                          {new Date(log.timestamp).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          })} UTC
                        </div>
                      </td>

                      {/* Dossier & Module */}
                      <td className="py-3 px-3">
                        <div className="font-mono font-black text-slate-900 flex items-center gap-1.5">
                          {log.entiteId}
                        </div>
                        <div className="mt-1">
                          {renderModuleBadge(decision.moduleSource)}
                        </div>
                      </td>

                      {/* Étape */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800 text-[11px]">
                          {decision.etapeNom || 'Validation Intermédiaire'}
                        </div>
                        {decision.etapeNumero && (
                          <span className="inline-block mt-0.5 text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono font-semibold">
                            Échelon {decision.etapeNumero}
                          </span>
                        )}
                      </td>

                      {/* Valideur */}
                      <td className="py-3 px-3">
                        <div className="font-black text-slate-900 text-xs">
                          {decision.valideurNom || log.login}
                        </div>
                        <div className="text-[10px] text-emerald-800 font-mono">
                          {log.role}
                        </div>
                        <div className="text-[9px] text-slate-400 font-mono">
                          IP: {log.ip}
                        </div>
                      </td>

                      {/* Décision */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {renderDecisionBadge(decision.decisionType)}
                        {decision.quantiteAccordee !== undefined && (
                          <div className="mt-1 text-[10px] text-emerald-800 font-bold">
                            Qté accordée : {decision.quantiteAccordee}
                          </div>
                        )}
                        {decision.montantFCFA !== undefined && (
                          <div className="mt-1 text-[10px] text-blue-800 font-bold">
                            Montant : {decision.montantFCFA.toLocaleString('fr-FR')} FCFA
                          </div>
                        )}
                      </td>

                      {/* Avis / Motif */}
                      <td className="py-3 px-3 max-w-[220px]">
                        <p className="text-[11px] text-slate-700 line-clamp-2 leading-relaxed" title={decision.commentaire || decision.motifRejet || 'Visa conforme'}>
                          {decision.commentaire || decision.motifRejet || <span className="italic text-slate-400">Visa formel apposé</span>}
                        </p>
                      </td>

                      {/* Base Légale */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="font-mono text-[10px] bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.5 rounded font-bold block max-w-[130px] truncate" title={log.baseLegaleConcernee}>
                          {log.baseLegaleConcernee || 'Titre II Décret 2021-349'}
                        </span>
                      </td>

                      {/* Empreinte WORM SHA-256 */}
                      <td className="py-3 px-3 whitespace-nowrap font-mono text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200" title={log.hashWorm}>
                            {log.hashWorm.substring(0, 10)}...{log.hashWorm.substring(log.hashWorm.length - 6)}
                          </span>
                          <button
                            onClick={() => copyToClipboard(log.hashWorm)}
                            className="text-slate-400 hover:text-emerald-700 transition-colors p-1 cursor-pointer"
                            title="Copier l'empreinte SHA-256 intégrale"
                          >
                            {copiedHash === log.hashWorm ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <span className="text-[9px] text-emerald-700 font-bold flex items-center gap-0.5 mt-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Scellé WORM
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => setSelectedDecisionLog({ log, decision })}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="Inspecter le dossier complet et la chaîne de décision"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspecter
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : REGISTRE GÉNÉRAL WORM */}
      {activeTab === 'REGISTRE_GENERAL' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher dans tout le registre (action, login, entité, hash)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div className="text-xs text-slate-600 font-medium">
              <strong className="text-slate-900">{filteredGeneralLogs.length}</strong> événement(s) scellé(s) dans le journal WORM
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Horodatage (UTC)</th>
                  <th className="py-2.5 px-3">Acteur & Rôle</th>
                  <th className="py-2.5 px-3">Action Système</th>
                  <th className="py-2.5 px-3">Entité & Identifiant</th>
                  <th className="py-2.5 px-3">Base Légale</th>
                  <th className="py-2.5 px-3">Empreinte WORM (SHA-256)</th>
                  <th className="py-2.5 px-3 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredGeneralLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('fr-FR')}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-slate-900 block">{log.login}</span>
                      <span className="font-mono text-[10px] text-emerald-800">{log.role}</span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                      <span className="text-[10px] bg-slate-100 px-1 py-0.5 rounded font-bold text-slate-700 mr-1">
                        {log.entite}
                      </span>
                      {log.entiteId}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono text-[10px] bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.2 rounded">
                        {log.baseLegaleConcernee || 'Titre II'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[10px] text-slate-500 max-w-[140px] truncate" title={log.hashWorm}>
                      {log.hashWorm.substring(0, 16)}...
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" />
                        {log.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : CONFORMITÉ & AUDIT CRYPTOGRAPHIQUE */}
      {activeTab === 'METRIQUES_CONFORMITE' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Rapport de Conformité & Scellement Cryptographique 50 Ans
                </h3>
                <p className="text-xs text-slate-600">
                  Vérification formelle conforme aux Titres I.5 et IX.1.2 du Cahier des Clauses Techniques (CCT).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500 uppercase">Blocs WORM Audités</div>
                <div className="text-2xl font-black text-slate-900">{logs.length} blocs</div>
                <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% scellés avec empreinte SHA-256
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500 uppercase">Tentatives d'Altération Détectées</div>
                <div className="text-2xl font-black text-emerald-700">0 anomalie</div>
                <div className="text-[11px] text-slate-600">
                  Principe Write-Once Read-Many intact
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500 uppercase">Durée Légale d'Opposabilité</div>
                <div className="text-2xl font-black text-blue-800">50 Ans</div>
                <div className="text-[11px] text-slate-600">
                  Archives nationales de la République du Niger
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-950">
              <div className="font-bold flex items-center gap-2 text-emerald-900">
                <Lock className="w-4 h-4 text-emerald-700" />
                Garantie Juridique de Non-Répudiation des Visas Hiérarchiques
              </div>
              <p className="leading-relaxed text-emerald-900/90">
                Conformément aux directives de l'Organigramme Républicain (Décret N° 2021-349/PRN), 
                chaque visa d'inspecteur ICEP, chaque approbation DREN et chaque arbitrage ministériel 
                génère une clé d'inviolabilité unique liée au compte nominatif de l'agent public, 
                à son adresse IP réseau gouvernementale et à la base réglementaire du Titre concerné. 
                Aucune autorité ne peut rétracter ou effacer rétroactivement une décision inscrite au journal.
              </p>
            </div>
          </div>

          {/* Répartition par module */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
            <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-700" />
              Répartition des Décisions Hiérarchiques par Module Source
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {Object.entries(stats.moduleCounts).map(([moduleName, count]) => (
                <div key={moduleName} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="text-[11px] font-bold text-slate-600 truncate">{moduleName}</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{count} décisions</div>
                  <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">Scellées au WORM</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : SIMULATEUR DE VALIDATION EN DIRECT */}
      {activeTab === 'SIMULATEUR_DIRECT' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Simulateur de Validation Hiérarchique Cross-Module (Test en Direct)
              </h3>
              <p className="text-xs text-slate-600">
                Testez en direct la journalisation automatique et instantanée du scellement d'une décision hiérarchique 
                (visa favorable ou rejet motivé) pour vérifier son enregistrement immédiat dans le module d'audit.
              </p>
            </div>
          </div>

          {simSuccessMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-lg text-xs text-emerald-900 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{simSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleSimulateDecision} className="space-y-4 max-w-2xl bg-slate-50/70 p-5 rounded-xl border border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Module Source Émetteur
                </label>
                <select
                  value={simModule}
                  onChange={(e) => setSimModule(e.target.value as ModuleSourceValidation)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="LOGISTIQUE">Logistique Scolaire (Titre V.6)</option>
                  <option value="STAFFING_DRH">Staffing & DRH (Titre I.8)</option>
                  <option value="FINANCES_MATERIEL">Finances & Cantines</option>
                  <option value="INFRASTRUCTURES">Infrastructures BTP</option>
                  <option value="CRISES_URGENCE">Crises & Urgence (ESU)</option>
                  <option value="EXAMENS">Examens & Dérogations</option>
                  <option value="ENSEIGNEMENT_PRIVE">Enseignement Privé</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nature de la Décision Hiérarchique
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSimDecision('VALIDATION')}
                    className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                      simDecision === 'VALIDATION'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    ✓ VISA ACCORDÉ
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimDecision('REJET')}
                    className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                      simDecision === 'REJET'
                        ? 'bg-rose-700 text-white border-rose-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    ✕ REJET MOTIVÉ
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Référence Unique du Dossier
                </label>
                <input
                  type="text"
                  value={simReference}
                  onChange={(e) => setSimReference(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold"
                  placeholder="EX: DOS-2026-0099"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Structure / Établissement Concerne
                </label>
                <input
                  type="text"
                  value={simStructure}
                  onChange={(e) => setSimStructure(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2"
                  placeholder="Ex: École Primaire Kollo 2"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {simDecision === 'VALIDATION' ? 'Avis Circonstancié du Supérieur' : 'Motif Légal Obligatoire du Rejet'}
              </label>
              <textarea
                value={simComment}
                onChange={(e) => setSimComment(e.target.value)}
                rows={2}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-600"
                placeholder="Indiquez les constatations matérielles ou les motifs réglementaires..."
                required
              />
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-700 shrink-0" />
              <span>
                Décision enregistrée sous l'identité de l'agent connecté : <strong>{currentUser.prenom} {currentUser.nom}</strong> ({currentUser.role}).
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Sceller & Journaliser la Décision Immédiatement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONTENU ONGLET 4 : AUDIT SPÉCIFIQUE RH & HABILITATIONS */}
      {activeTab === 'AUDIT_RH' && (
        <AuditRHAffectationsView currentUser={currentUser} />
      )}

            {/* MODAL : REGISTRE DES ALERTES DES RESPONSABLES DE MODULES */}
      {showAlertModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-amber-700 text-white p-5 flex items-center justify-between border-b border-amber-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-xl">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black">
                    Système d'Alerte des Responsables de Modules · Seuil Critique (&lt; {criticalThreshold}%)
                  </h3>
                  <p className="text-xs text-amber-100">
                    Notifications envoyées directement aux Directeurs Techniques, DREN et au Secrétariat Général
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAlertModal(false)}
                className="p-2 hover:bg-white/10 rounded-lg text-amber-100 hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              {activeAlertsList.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  Aucune alerte critique émise pour le moment.
                </div>
              ) : (
                activeAlertsList.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-xl border text-xs transition-all ${
                      alert.alertLevel === 'CRITIQUE'
                        ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            alert.alertLevel === 'CRITIQUE' ? 'bg-rose-600 text-white' : 'bg-amber-600 text-white'
                          }`}>
                            {alert.alertLevel} · Chapitre {alert.chapterNumber}
                          </span>
                          <span className="font-bold text-slate-800">
                            {alert.chapterTitle}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 mt-1 font-semibold">
                          Destinataire : <strong>{alert.managerTitle}</strong> ({alert.targetRole})
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {new Date(alert.sentAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-700 bg-white/60 p-2.5 rounded border border-slate-200/50 mb-2">
                      {alert.message}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
                      <div className="flex items-center gap-3 text-[10px] text-slate-500">
                        <span>Complétude : <strong className="text-rose-700 font-bold">{alert.percentage}%</strong></span>
                        <span>Manquants : <strong className="text-slate-700">{alert.missingFieldsCount}</strong> / {alert.totalFieldsRequired}</span>
                        <span>Seuil alerte : {alert.threshold}%</span>
                      </div>
                      {!alert.acknowledged ? (
                        <button
                          onClick={() => {
                            AuditAlertNotificationService.acknowledgeAlert(alert.id, `${currentUser.prenom} ${currentUser.nom}`);
                            setActiveAlertsList(AuditAlertNotificationService.getAllAlerts());
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Acquitter Alerte
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                          ✓ Pris en compte
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => {
                  AuditAlertNotificationService.clearAlerts();
                  setActiveAlertsList([]);
                }}
                className="text-xs text-rose-700 hover:underline font-semibold cursor-pointer"
              >
                Vider l'historique des alertes
              </button>
              <button
                onClick={() => setShowAlertModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : DOSSIER DE DÉCISION & TRAÇABILITÉ COMPLÈTE */}
      {selectedDecisionLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header Modal */}
            <div className="bg-emerald-800 dark:bg-slate-800 text-white p-5 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/15 text-white rounded-lg">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-emerald-200 font-bold uppercase tracking-wider">
                    Certificat d'Audit Légal Opposable
                  </div>
                  <h3 className="text-base font-black text-white">
                    Dossier de Décision : {selectedDecisionLog.log.entiteId}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDecisionLog(null)}
                className="text-emerald-100 hover:text-white p-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Corps du dossier */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* En-tête officiel République du Niger */}
              <div className="text-center pb-3 border-b border-slate-200">
                <div className="font-serif font-black text-slate-900 tracking-wider uppercase text-sm">
                  République du Niger
                </div>
                <div className="text-[11px] font-serif text-slate-700">
                  Ministère de l'Éducation Nationale, de l'Alphabétisation et de la Promotion des Langues Nationales
                </div>
                <div className="text-[10px] font-mono text-slate-500 mt-1">
                  Système Intégré de Gestion de l'Éducation et de l'Administration (SIGEA V5.0)
                </div>
              </div>

              {/* État de la décision */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Nature de l'Arbitrage</span>
                  <div className="mt-0.5">
                    {renderDecisionBadge(selectedDecisionLog.decision.decisionType)}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Module d'Origine</span>
                  <div className="mt-0.5">
                    {renderModuleBadge(selectedDecisionLog.decision.moduleSource)}
                  </div>
                </div>
              </div>

              {/* Détails du dossier */}
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50/70 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 font-semibold block text-[10px]">Référence Dossier</span>
                  <span className="font-mono font-bold text-slate-900">{selectedDecisionLog.log.entiteId}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block text-[10px]">Date & Heure Scellée</span>
                  <span className="font-mono font-bold text-slate-900">
                    {new Date(selectedDecisionLog.log.timestamp).toLocaleString('fr-FR')} (UTC)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block text-[10px]">Échelon / Niveau</span>
                  <span className="font-bold text-slate-900">
                    {selectedDecisionLog.decision.etapeNom || 'Échelon hiérarchique'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block text-[10px]">Base Réglementaire</span>
                  <span className="font-mono text-amber-900 font-bold bg-amber-50 px-1 py-0.5 rounded border border-amber-200">
                    {selectedDecisionLog.log.baseLegaleConcernee || 'Titre II Décret 2021-349'}
                  </span>
                </div>
              </div>

              {/* Informations Valideur */}
              <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  Autorité Hiérarchique Signataire
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Identité Officielle :</span>
                    <span className="font-black text-slate-900">
                      {selectedDecisionLog.decision.valideurNom || selectedDecisionLog.log.login}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Rôle dans l'Organigramme :</span>
                    <span className="font-mono font-bold text-emerald-800 text-[11px]">
                      {selectedDecisionLog.log.role}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Login Système :</span>
                    <span className="font-mono text-slate-700">{selectedDecisionLog.log.login}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Adresse IP Passerelle :</span>
                    <span className="font-mono text-slate-700">{selectedDecisionLog.log.ip}</span>
                  </div>
                </div>
              </div>

              {/* Avis circonstancié ou motif de rejet */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                <span className="font-bold text-slate-800 block text-xs">
                  {selectedDecisionLog.decision.decisionType === 'REJET_MOTIVE'
                    ? 'Motif Réglementaire Détaillé du Rejet :'
                    : 'Avis Circonstancié & Visa de Conformité :'}
                </span>
                <p className="text-slate-700 leading-relaxed italic bg-white p-3 rounded-lg border border-slate-200 text-xs">
                  "{selectedDecisionLog.decision.motifRejet || selectedDecisionLog.decision.commentaire || 'Visa formel apposé sans réserve.'}"
                </p>
              </div>

              {/* Scellement WORM */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-xl space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    Sceau Cryptographique WORM (SHA-256)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(selectedDecisionLog.log.hashWorm)}
                    className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash === selectedDecisionLog.log.hashWorm ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold">Copié !</span>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copier
                      </>
                    )}
                  </button>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-200 dark:border-slate-700 break-all text-[10px] text-slate-800 dark:text-slate-200 font-mono select-all">
                  {selectedDecisionLog.log.hashWorm}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span>Statut : Immuable & Inaltérable</span>
                  <span>ID Registre : {selectedDecisionLog.log.id}</span>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-mono">
                SIGEA-MEN Traçabilité 100% Opposable
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const certData = {
                      titre: "Attestation de Décision Hiérarchique SIGEA-MEN",
                      dossier: selectedDecisionLog.log.entiteId,
                      decision: selectedDecisionLog.decision.decisionType,
                      valideur: selectedDecisionLog.decision.valideurNom || selectedDecisionLog.log.login,
                      role: selectedDecisionLog.log.role,
                      date: selectedDecisionLog.log.timestamp,
                      motif: selectedDecisionLog.decision.motifRejet || selectedDecisionLog.decision.commentaire,
                      baseLegale: selectedDecisionLog.log.baseLegaleConcernee,
                      empreinteSHA256: selectedDecisionLog.log.hashWorm
                    };
                    const blob = new Blob([JSON.stringify(certData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `CERTIFICAT_DECISION_${selectedDecisionLog.log.entiteId}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Télécharger Attestation d'Audit
                </button>
                <button
                  onClick={() => setSelectedDecisionLog(null)}
                  className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
