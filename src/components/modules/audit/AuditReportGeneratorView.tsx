import React, { useState, useMemo } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  FileCheck2,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  FolderGit2,
  Flame,
  Check,
  Building,
  GraduationCap,
  Users,
  Coins,
  ShieldAlert,
  Printer,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  AuditReportParserService,
  AuditReportSectionMapping,
  AuditReportFieldMapping,
  IntegrationStatus
} from '../../../services/auditReportParserService';
import { AnnuaireWordGeneratorService } from '../../../services/annuaireWordGeneratorService';
import { AuditPdfExportService } from '../../../services/auditPdfExportService';
import { AuditAlertNotificationService, ModuleManagerAlert } from '../../../services/auditAlertNotificationService';
import { Bell, AlertOctagon, CheckSquare } from 'lucide-react';
import { AuditLogger } from '../../../services/auditLogger';
import { RapportAnnuel360View } from './RapportAnnuel360View';

interface AuditReportGeneratorViewProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: string) => void;
}

export const AuditReportGeneratorView: React.FC<AuditReportGeneratorViewProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [reportData, setReportData] = useState(() => AuditReportParserService.getReportMappingOverview());
  const [selectedSectionId, setSelectedSectionId] = useState<string>(reportData.sections[0]?.sectionId || '');
  const [filterStatus, setFilterStatus] = useState<string>('TOUS');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);
  const [generationFeedback, setGenerationFeedback] = useState<string | null>(null);
  const [expandedFieldIds, setExpandedFieldIds] = useState<Record<string, boolean>>({});
  const [simulationDisconnectedMode, setSimulationDisconnectedMode] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [criticalThreshold, setCriticalThreshold] = useState<number>(70);
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);
  const [alertsList, setAlertsList] = useState<ModuleManagerAlert[]>(() => AuditAlertNotificationService.getAllAlerts());
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showRapport360, setShowRapport360] = useState(false);

  // Écouteur d'alertes
  React.useEffect(() => {
    const unsub = AuditAlertNotificationService.subscribe((alerts) => {
      setAlertsList(alerts);
    });
    return () => unsub();
  }, []);

  // Handler Export PDF Institutionnel
  const handleExportAuditPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      setPdfFeedback("Génération du rapport d'audit PDF institutionnel officiel...");
      const blob = await AuditPdfExportService.generateInstitutionalAuditPdf({
        authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role}) - DEP / DS`,
        overview: reportData,
        chaptersStats: chaptersProgress,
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
        entite: 'AUDIT_REPORT_GENERATOR',
        entiteId: 'AUDIT_RAPPORT_MEN_PDF',
        baseLegaleConcernee: 'Titre I.5 CCT V5.0 & Décret N° 2021-349/PRN',
        donneesApres: 'Exportation du rapport d\'audit au format PDF avec graphiques de progression et synthèse des chapitres manquants'
      });

      setPdfFeedback("Rapport d'audit officiel téléchargé au format PDF institutionnel !");
      setTimeout(() => setPdfFeedback(null), 6000);
    } catch (err) {
      console.error("Erreur export PDF audit:", err);
      setPdfFeedback("Erreur lors de la génération du document PDF institutionnel.");
      setTimeout(() => setPdfFeedback(null), 5000);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Handler Alerter Responsables sous le seuil critique
  const handleTriggerAlerts = () => {
    const res = AuditAlertNotificationService.checkAndTriggerCriticalThresholdAlerts(
      chaptersProgress,
      criticalThreshold,
      `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`
    );
    if (res.count > 0) {
      setAlertFeedback(`${res.count} alerte(s) critique(s) notifiée(s) aux directeurs des modules et au Secrétariat Général.`);
    } else {
      setAlertFeedback(`Tous les chapitres dépassent le seuil critique de ${criticalThreshold}%. Aucune notification requise.`);
    }
    setTimeout(() => setAlertFeedback(null), 6000);
  };


  // Progression globale par chapitre (Saisies vs Requises)
  const chaptersProgress = useMemo(() => {
    return AuditReportParserService.getChaptersProgressStats(reportData);
  }, [reportData]);

  // Vue comparative des goulots historiques
  const bottlenecks = useMemo(() => AuditReportParserService.getHistoricalBottleneckAudit(), []);

  // Section active sélectionnée
  const activeSection = useMemo(() => {
    return reportData.sections.find(s => s.sectionId === selectedSectionId) || reportData.sections[0];
  }, [reportData, selectedSectionId]);

  // Filtrage des sections
  const filteredSections = useMemo(() => {
    return reportData.sections.filter(sec => {
      const matchSearch =
        sec.chapterTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sec.sectionTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sec.primaryModuleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sec.responsibleDepartment.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchSearch) return false;

      if (filterStatus === 'TOUS') return true;
      if (filterStatus === 'CONNECTED' && sec.status === 'CONNECTED') return true;
      if (filterStatus === 'PARTIALLY_CONNECTED' && sec.status === 'PARTIALLY_CONNECTED') return true;
      if (filterStatus === 'MISSING_DATA' && (sec.status === 'MISSING_DATA' || sec.missingFieldsCount > 0)) return true;
      if (filterStatus === 'DISCONNECTED' && sec.status === 'DISCONNECTED') return true;
      return true;
    });
  }, [reportData.sections, searchTerm, filterStatus]);

  // Bascule du mode simulation de coupure / déconnexion de flux pour test d'audit
  const toggleSimulationDisconnected = () => {
    setSimulationDisconnectedMode(prev => {
      const next = !prev;
      if (next) {
        // Simuler deux modules déconnectés (ex: Cantines et Alphabétisation) pour visualiser l'alerte
        setReportData(prevData => ({
          ...prevData,
          overallCompletenessPct: 78,
          disconnectedModulesCount: 2,
          missingFieldsTotal: 8,
          criticalGapsCount: 2,
          sections: prevData.sections.map(s => {
            if (s.sectionId === 'sec_ch7_alphabetisation_aenf') {
              return {
                ...s,
                status: 'DISCONNECTED' as IntegrationStatus,
                completionRate: 42,
                connectedFieldsCount: 2,
                missingFieldsCount: 4,
                disconnectedCount: 2,
                actionRequiredIfDisconnected: 'Module VAE / AENF déconnecté du flux national : relancer la synchronisation API.',
                fields: s.fields.map(f => ({
                  ...f,
                  fieldExtractionStatus: (f.criticality === 'CRITIQUE' ? 'DISCONNECTED' : 'PARTIAL') as any
                }))
              };
            }
            if (s.sectionId === 'sec_ch8_cgdes_cantines') {
              return {
                ...s,
                status: 'PARTIALLY_CONNECTED' as IntegrationStatus,
                completionRate: 65,
                missingFieldsCount: 2,
                actionRequiredIfDisconnected: 'Dernière transmission PAM / Cantines interrompue : contrôle de synchronisation requis.',
                fields: s.fields.map((f, idx) => idx % 2 === 0 ? f : {
                  ...f,
                  fieldExtractionStatus: 'NOT_YET_COLLECTED' as any
                })
              };
            }
            return s;
          })
        }));
      } else {
        // Réinitialiser à l'état connecté standard
        setReportData(AuditReportParserService.getReportMappingOverview());
      }
      return next;
    });
  };

  const toggleFieldExpand = (fieldId: string) => {
    setExpandedFieldIds(prev => ({
      ...prev,
      [fieldId]: !prev[fieldId]
    }));
  };

  // Génération en 1 Clic du Document MS Word .docx officiel
  const handleOneClickWordGeneration = async () => {
    try {
      setIsGeneratingDocx(true);
      setGenerationFeedback('Génération en cours du document Word officiel avec mise en page républicaine...');

      // Génération intégrale du document officiel Word avec mapping des 10 chapitres
      const blob = await AuditReportParserService.generateCompleteReportDocx({
        anneeScolaire: reportData.schoolYear,
        authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role}) - DEP / DS`,
        overview: reportData
      });

      // Téléchargement immédiat
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ANNUAIRE_STATISTIQUE_MEN_NIGER_2025_2026_${new Date().toISOString().slice(0, 10)}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Traçabilité WORM
      AuditLogger.log({
        login: `${currentUser.prenom} ${currentUser.nom}`,
        role: currentUser.role,
        action: 'EXPORT_ANNUAIRE_WORD_DOCX',
        entite: 'AUDIT_REPORT_GENERATOR',
        entiteId: 'ANNUAIRE_MEN_2025_2026_DOCX',
        baseLegaleConcernee: 'Ordonnance ministérielle N° 045/MEN - Annuaire Statistique Officiel',
        donneesApres: 'Génération en 1 clic du document MS Word (.docx) avec cartographie intégrale des 10 chapitres'
      });

      setGenerationFeedback('Document MS Word (.docx) officiel téléchargé avec succès ! Format 100% éditable.');
      setTimeout(() => setGenerationFeedback(null), 6000);
    } catch (err) {
      console.error('Erreur génération Word:', err);
      setGenerationFeedback('Une erreur est survenue lors de la compilation du fichier Word.');
      setTimeout(() => setGenerationFeedback(null), 5000);
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  const getStatusBadge = (status: IntegrationStatus) => {
    switch (status) {
      case 'CONNECTED':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2 py-0.5 rounded text-[11px]">
            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
            100% Connecté
          </span>
        );
      case 'PARTIALLY_CONNECTED':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 font-bold px-2 py-0.5 rounded text-[11px]">
            <AlertTriangle className="w-3 h-3 text-amber-700" />
            Partiellement Connecté
          </span>
        );
      case 'DISCONNECTED':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 font-bold px-2 py-0.5 rounded text-[11px] animate-pulse">
            <ShieldAlert className="w-3 h-3 text-rose-700" />
            Module Déconnecté
          </span>
        );
      case 'MISSING_DATA':
        return (
          <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-900 border border-orange-300 font-bold px-2 py-0.5 rounded text-[11px]">
            <AlertTriangle className="w-3 h-3 text-orange-700" />
            Données Incomplètes
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête Républicain du Générateur & Auditeur */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Audit Report Generator • Titre I & Titre X CCT
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Direction des Études et de la Programmation (DEP / DS)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300">
                <Check className="w-3 h-3" />
                Moteur MS Word .docx Actif
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <FileCheck2 className="w-7 h-7 text-emerald-700" />
              Auditeur & Générateur en 1 Clic du Rapport Annuel du MEN
            </h2>
            <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
              Analyse chirurgicale ligne par ligne de l'<strong>Annuaire Statistique National Officiel</strong> du Ministère. 
              Cet outil cartographie chaque chapitre et tableau vers son module source SIGEA-MEN, identifie les champs 
              manquants ou modules déconnectés, et permet de générer instantanément l'intégralité du document officiel 
              en <strong>MS Word éditable (.docx)</strong> pour les contributions collaboratives des équipes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleSimulationDisconnected}
              className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border ${
                simulationDisconnectedMode
                  ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                  : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
              }`}
              title="Tester la détection visuelle d'un module déconnecté ou d'un champ manquant"
            >
              <ShieldAlert className={`w-3.5 h-3.5 ${simulationDisconnectedMode ? 'text-rose-600' : 'text-slate-500'}`} />
              {simulationDisconnectedMode ? 'Mode Normal (Réinitialiser)' : 'Simuler Module Déconnecté'}
            </button>

            {/* Bouton Export PDF Institutionnel */}
            <button
              onClick={handleExportAuditPdf}
              disabled={isGeneratingPdf}
              className="px-4 py-2.5 bg-rose-700 hover:bg-rose-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-black flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
              title="Exporter le rapport d'audit vers le format PDF officiel avec mise en page institutionnelle, graphiques de progression et synthèse des chapitres manquants"
            >
              {isGeneratingPdf ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Génération PDF...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Exporter Rapport d'Audit (PDF)
                </>
              )}
            </button>

            {/* Bouton Notifier Responsables Seuil Critique */}
            <button
              onClick={handleTriggerAlerts}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-black flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
              title="Alerter les directeurs et responsables des modules lorsque la progression d'un chapitre descend sous le seuil critique"
            >
              <Bell className="w-4 h-4" />
              Notifier Responsables (Seuil &lt; {criticalThreshold}%)
              {alertsList.filter(a => !a.acknowledged).length > 0 && (
                <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ml-1">
                  {alertsList.filter(a => !a.acknowledged).length}
                </span>
              )}
            </button>

            {/* Bouton Rapport Annuel 360 */}
            <button
              onClick={() => setShowRapport360(!showRapport360)}
              className={`px-4 py-2.5 rounded-lg text-xs font-black flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5 ${
                showRapport360
                  ? 'bg-theme-accent text-white border border-transparent'
                  : 'bg-gradient-to-r from-amber-600 via-emerald-700 to-emerald-800 text-white'
              }`}
              title="Ouvrir la compilation 360° complète : données saisies, graphiques, commentaires, textes juridiques et signature électronique"
            >
              <Layers className="w-4 h-4 text-amber-300" />
              <span>{showRapport360 ? '← Revenir à la Cartographie' : 'Rapport Annuel 360° & Signature'}</span>
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.2 rounded font-mono">
                Word/PDF
              </span>
            </button>

            {/* Bouton Générer Word .docx */}
            <button
              onClick={handleOneClickWordGeneration}
              disabled={isGeneratingDocx}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-black flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
            >
              {isGeneratingDocx ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Génération .docx en cours...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Générer Rapport Annuel Word (.docx) en 1 Clic
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feedback Export PDF */}
        {pdfFeedback && (
          <div className="mt-4 p-3.5 bg-rose-50 border border-rose-300 text-rose-950 rounded-lg text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{pdfFeedback}</span>
            </div>
            <span className="text-[10px] font-mono text-rose-800 bg-rose-100 px-2 py-0.5 rounded">
              Format PDF Institutionnel (DEP/DS)
            </span>
          </div>
        )}

        {/* Feedback Alerte Responsables */}
        {alertFeedback && (
          <div className="mt-4 p-3.5 bg-amber-50 border border-amber-300 text-amber-950 rounded-lg text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-semibold">{alertFeedback}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAlertModal(true)}
                className="text-[10px] font-bold underline text-amber-900 cursor-pointer"
              >
                Consulter les alertes émises ({alertsList.length})
              </button>
              <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                Canal Push & SG
              </span>
            </div>
          </div>
        )}

        {/* Feedback Génération Word */}
        {generationFeedback && (
          <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-lg text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">{generationFeedback}</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
              Conformité République du Niger
            </span>
          </div>
        )}
      </div>

      {/* VUE RAPPORT ANNUEL 360 SI ACTIVÉE */}
      {showRapport360 ? (
        <div className="space-y-4">
          <div className="p-3 bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Générateur Officiel « Rapport Annuel 360 » : 10 chapitres, graphiques pluriannuels, textes juridiques et signature hiérarchique</span>
            </div>
            <button
              onClick={() => setShowRapport360(false)}
              className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Fermer la vue 360°
            </button>
          </div>
          <RapportAnnuel360View currentUser={currentUser} onNavigateToModule={onNavigateToModule} />
        </div>
      ) : (
        <>

      {/* Cartes Métriques Synthèse de l'Intégration */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Taux d'Intégration Global</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{reportData.overallCompletenessPct}%</div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                reportData.overallCompletenessPct >= 90
                  ? 'bg-emerald-600'
                  : reportData.overallCompletenessPct >= 75
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${reportData.overallCompletenessPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {reportData.sections.length} chapitres analysés
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Champs de Données Mappés</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-800">
            {reportData.totalFieldsAudited - reportData.missingFieldsTotal} / {reportData.totalFieldsAudited}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {reportData.missingFieldsTotal === 0 ? (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <Check className="w-3 h-3" /> 100% champs couverts
              </span>
            ) : (
              <span className="text-amber-700 font-bold">
                {reportData.missingFieldsTotal} champ(s) en consolidation
              </span>
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Modules SIGEA Connectés</span>
            <FolderGit2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-800">{reportData.connectedModulesCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            RH, TDB, Carto, DIES, Budget...
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Modules Déconnectés</span>
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          </div>
          <div className={`text-2xl font-black ${reportData.disconnectedModulesCount > 0 ? 'text-rose-700 animate-pulse' : 'text-slate-900'}`}>
            {reportData.disconnectedModulesCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {reportData.disconnectedModulesCount > 0 ? (
              <span className="text-rose-700 font-bold">Action corrective requise</span>
            ) : (
              <span className="text-emerald-700 font-bold">Aucune déconnexion</span>
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Gain de Disponibilité</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-black text-emerald-800">
            2.4 sec <span className="text-xs font-normal text-slate-500">vs 11.8 mois</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Disponibilité J+1 rentrée scolaire
          </div>
        </div>
      </div>

      {/* Bannière d'alerte si module déconnecté ou données manquantes */}
      {(reportData.disconnectedModulesCount > 0 || reportData.criticalGapsCount > 0) && (
        <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-xl text-rose-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-600 text-white rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black">
                Alerte Déconnexion Flux : {reportData.disconnectedModulesCount} module(s) déconnecté(s) identifié(s)
              </h4>
              <p className="text-xs text-rose-800 mt-0.5">
                Certains chapitres du rapport officiel ne peuvent pas être compilés avec 100% des données réelles. Consultez le détail ci-dessous.
              </p>
            </div>
          </div>
          <button
            onClick={() => setFilterStatus('DISCONNECTED')}
            className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer"
          >
            Filtrer Modules Déconnectés
          </button>
        </div>
      )}

            {/* Barre de Progression Visuelle Globale pour Chaque Chapitre du Rapport Ministériel */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                <TrendingUp className="w-4 h-4" />
              </span>
              <h3 className="text-base font-black text-slate-900">
                Progression Globale par Chapitre du Rapport Ministériel
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Taux d'intégration des données saisies dans les modules SIGEA-MEN vs données réglementaires requises (DEP / DS)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700">
              <span>Seuil critique d'alerte :</span>
              <select
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-bold text-slate-800 focus:outline-none"
              >
                <option value={60}>60%</option>
                <option value={70}>70% (Défaut)</option>
                <option value={80}>80%</option>
                <option value={85}>85%</option>
              </select>
            </div>
            <button
              onClick={handleExportAuditPdf}
              disabled={isGeneratingPdf}
              className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Exporter le rapport d'audit vers le format PDF officiel avec graphiques et synthèse des chapitres"
            >
              <FileText className="w-3.5 h-3.5" />
              Exporter Audit PDF
            </button>
            <button
              onClick={handleTriggerAlerts}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Alerter les responsables des modules lorsque la progression d'un chapitre descend sous le seuil critique"
            >
              <Bell className="w-3.5 h-3.5" />
              Alerter Responsables
            </button>
            <button
              onClick={handleOneClickWordGeneration}
              disabled={isGeneratingDocx}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Générer rapport complet
            </button>
          </div>
        </div>

        {/* Grille des 10 Chapitres avec Barres de Progression Visuelle */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {chaptersProgress.map((chap) => {
            const isSelected = activeSection.chapterNumber === chap.chapterNumber;
            const barColor =
              chap.percentage >= 90
                ? 'bg-emerald-600'
                : chap.percentage >= 70
                ? 'bg-amber-500'
                : 'bg-rose-500';
            const badgeBg =
              chap.percentage >= 90
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : chap.percentage >= 70
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-rose-50 text-rose-800 border-rose-200';

            return (
              <div
                key={chap.chapterNumber}
                onClick={() => {
                  const targetSec = reportData.sections.find(s => s.chapterNumber === chap.chapterNumber);
                  if (targetSec) setSelectedSectionId(targetSec.sectionId);
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-white text-xs font-black flex items-center justify-center shrink-0">
                      {chap.chapterNumber}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1" title={chap.chapterTitle}>
                      {chap.chapterTitle}
                    </h4>
                  </div>
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border shrink-0 ${badgeBg}`}>
                    {chap.percentage}%
                  </span>
                </div>

                {/* Barre de progression visuelle */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${chap.percentage}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>
                      <strong className="text-slate-800">{chap.connectedFieldsCount}</strong> saisies / <strong className="text-slate-800">{chap.totalFieldsRequired}</strong> requises
                    </span>
                    <span>
                      {chap.missingFieldsCount > 0 ? (
                        <span className="text-amber-700 font-bold">{chap.missingFieldsCount} manquante(s)</span>
                      ) : chap.disconnectedCount > 0 ? (
                        <span className="text-rose-700 font-bold">{chap.disconnectedCount} déconnecté(s)</span>
                      ) : (
                        <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Intégralité SIGEA
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Modules rattachés */}
                <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                  <span className="truncate max-w-[240px]">
                    Modules : {chap.primaryModules.join(', ')}
                  </span>
                  <span className="font-semibold text-emerald-800 hover:underline">
                    Détails &rarr;
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interface Visuelle de Cartographie : 2 Colonnes (Liste Chapitres + Détail & Champs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Colonne Gauche : Liste des Chapitres du Rapport Officiel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                Chapitres du Rapport Annuel MEN
              </h3>
              <span className="text-xs font-bold text-slate-500">
                {filteredSections.length} section(s)
              </span>
            </div>

            {/* Barre de Recherche et Filtres */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher chapitre, module, direction..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 pb-1 text-xs">
                <button
                  onClick={() => setFilterStatus('TOUS')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                    filterStatus === 'TOUS' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Tous
                </button>
                <button
                  onClick={() => setFilterStatus('CONNECTED')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                    filterStatus === 'CONNECTED' ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  Connectés
                </button>
                <button
                  onClick={() => setFilterStatus('MISSING_DATA')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                    filterStatus === 'MISSING_DATA' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  Données Incomplètes
                </button>
                <button
                  onClick={() => setFilterStatus('DISCONNECTED')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                    filterStatus === 'DISCONNECTED' ? 'bg-rose-700 text-white' : 'bg-rose-50 text-rose-900 hover:bg-rose-100'
                  }`}
                >
                  Déconnectés
                </button>
              </div>
            </div>

            {/* Liste scrollable des sections */}
            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {filteredSections.map((section) => {
                const isSelected = section.sectionId === selectedSectionId;
                const isDisconnected = section.status === 'DISCONNECTED';
                const hasMissing = section.missingFieldsCount > 0;

                return (
                  <div
                    key={section.sectionId}
                    onClick={() => setSelectedSectionId(section.sectionId)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 shadow-sm ring-1 ring-emerald-600'
                        : isDisconnected
                        ? 'border-rose-300 bg-rose-50/40 hover:bg-rose-50'
                        : hasMissing
                        ? 'border-amber-200 bg-amber-50/30 hover:bg-amber-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {section.sectionCode}
                        </span>
                        <span className="text-xs font-black text-slate-900 line-clamp-1">
                          {section.chapterTitle}
                        </span>
                      </div>
                      {getStatusBadge(section.status)}
                    </div>

                    <p className="text-[11px] text-slate-600 font-medium mt-1 line-clamp-2">
                      {section.sectionTitle}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-700">Module :</span>
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800 font-mono">
                          {section.primaryModuleName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 font-bold">
                        <span className={section.completionRate === 100 ? 'text-emerald-700' : 'text-amber-700'}>
                          {section.completionRate}%
                        </span>
                        <span>({section.connectedFieldsCount}/{section.totalFieldsRequired} flds)</span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredSections.length === 0 && (
                <div className="p-8 text-center text-slate-500 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Aucun chapitre ne correspond aux critères de filtre.
                </div>
              )}
            </div>
          </div>

          {/* Audit des Goulots Historiques */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-600" />
              Pourquoi le Rapport MEN avait-il 9 à 14 mois de retard ?
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Comparaison rigoureuse entre l'ancien processus manuel du Ministère et l'automatisation SIGEA :
            </p>

            <div className="space-y-2">
              {bottlenecks.map((item, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span className="text-[11px]">{item.etape}</span>
                    <span className="text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded text-[10px] border border-rose-200">
                      {item.delaiHistorique}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 italic">
                    Goulot : {item.impact}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-emerald-800 font-semibold pt-1 border-t border-slate-200/60">
                    <span>Solution : {item.solutionSIGEA}</span>
                    <span className="bg-emerald-100 text-emerald-900 px-1 py-0.2 rounded font-mono font-bold">
                      {item.gainSIGEA}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Colonne Droite : Visualisation Détail du Chapitre Sélectionné, Mappings & Champs Manquants */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            {/* Header du Chapitre Sélectionné */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-emerald-700 text-white px-2 py-0.5 rounded">
                    {activeSection.sectionCode}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {activeSection.targetDocumentPages}
                  </span>
                  {getStatusBadge(activeSection.status)}
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {activeSection.chapterTitle}
                </h3>
                <p className="text-xs text-slate-600 font-medium">
                  {activeSection.sectionTitle}
                </p>
              </div>

              {/* Bouton pour aller directement dans le module source si disponible */}
              {onNavigateToModule && (
                <button
                  onClick={() => onNavigateToModule(activeSection.primaryModuleId)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  Ouvrir Module Source
                </button>
              )}
            </div>

            {/* Diagnostic d'intégration & Filiation Administrative */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 font-medium">Direction Technique Responsable :</span>
                <div className="font-bold text-slate-900 mt-0.5">{activeSection.responsibleDepartment}</div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Module Principal d'Alimentation :</span>
                <div className="font-bold text-emerald-800 mt-0.5 flex items-center gap-1">
                  <FolderGit2 className="w-3.5 h-3.5" />
                  {activeSection.primaryModuleName}
                </div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Temps de Génération SIGEA :</span>
                <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  {activeSection.sigeaGenerationTimeSec} secondes
                  <span className="text-[10px] text-slate-500">(vs {activeSection.historicalLagMonths} mois d'attente historique)</span>
                </div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Tableaux Statistiques Officiels :</span>
                <div className="font-bold text-slate-900 mt-0.5">
                  {activeSection.tableCountInReport} tableaux républicains intégrés
                </div>
              </div>
            </div>

            {/* Alerte si action corrective requise pour ce chapitre */}
            {activeSection.actionRequiredIfDisconnected && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <span className="font-black">Action requise : </span>
                  <span>{activeSection.actionRequiredIfDisconnected}</span>
                </div>
              </div>
            )}

            {/* Analyse narrative de complétude */}
            <div className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200/80 leading-relaxed">
              <span className="font-bold text-slate-900">Synthèse d'audit DEP : </span>
              {activeSection.dataCompletenessAnalysis}
            </div>

            {/* Cartographie Ligne par Ligne des Champs Requis */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Cartographie des Données Ligne par Ligne ({activeSection.fields.length} champs)
                </h4>
                <span className="text-[11px] text-slate-500">
                  {activeSection.connectedFieldsCount} valides • {activeSection.missingFieldsCount} manquants
                </span>
              </div>

              <div className="space-y-2">
                {activeSection.fields.map((field) => {
                  const isExpanded = !!expandedFieldIds[field.fieldId];
                  const isAvailable = field.fieldExtractionStatus === 'AVAILABLE';
                  const isDisconnected = field.fieldExtractionStatus === 'DISCONNECTED';
                  const isPartial = field.fieldExtractionStatus === 'PARTIAL';
                  const isNotCollected = field.fieldExtractionStatus === 'NOT_YET_COLLECTED';

                  return (
                    <div
                      key={field.fieldId}
                      className={`p-3 rounded-lg border transition-all text-xs ${
                        isDisconnected
                          ? 'border-rose-300 bg-rose-50/50'
                          : isPartial || isNotCollected
                          ? 'border-amber-300 bg-amber-50/40'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {field.reportFieldName}
                            </span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                              field.criticality === 'CRITIQUE'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : field.criticality === 'HAUTE'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {field.criticality}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span>Module : <strong className="text-slate-700">{field.sourceModuleName}</strong></span>
                            <span>•</span>
                            <span className="font-mono text-slate-600">{field.sourceModelEntity}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isAvailable && (
                            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Disponible
                            </span>
                          )}
                          {isDisconnected && (
                            <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 px-2 py-0.5 rounded text-[10px] font-bold">
                              <ShieldAlert className="w-3 h-3 text-rose-600" />
                              Déconnecté
                            </span>
                          )}
                          {(isPartial || isNotCollected) && (
                            <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[10px] font-bold">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              {isNotCollected ? 'Non Collecté' : 'Partiel'}
                            </span>
                          )}

                          <button
                            onClick={() => toggleFieldExpand(field.fieldId)}
                            className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                          >
                            <ChevronDown className={`w-3.5 h-3.5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Valeur Réelle extraite */}
                      {field.sampleValue && (
                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 font-medium">Donnée consolidée officielle :</span>
                          <span className="font-bold font-mono text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {field.sampleValue}
                          </span>
                        </div>
                      )}

                      {/* Détail déroulant si ouvert */}
                      {isExpanded && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-200 text-[11px] text-slate-600 space-y-1 bg-slate-50 p-2 rounded">
                          <div>
                            <span className="font-semibold text-slate-700">Entité Modèle : </span>
                            <code className="text-emerald-800 font-mono">{field.sourceModelEntity}</code>
                          </div>
                          <div>
                            <span className="font-semibold text-slate-700">Statut de cartographie : </span>
                            <span>{field.isFieldMapped ? 'Entièrement mappé vers le schéma SIGEA' : 'En attente d\'intégration'}</span>
                          </div>
                          {field.notes && (
                            <div className="text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200 font-medium">
                              Note d'audit : {field.notes}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions rapides bas de page */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Toutes les sections sont prêtes pour l'export Word éditable (.docx).
              </div>
              <button
                onClick={handleOneClickWordGeneration}
                disabled={isGeneratingDocx}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Générer Tout le Document Word (.docx)
              </button>
            </div>
          </div>
        </div>
      </div>
      </>
    )}
    </div>
  );
};
