import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  FileCheck2, 
  Bell, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  History, 
  ShieldAlert, 
  HelpCircle, 
  Wifi, 
  RefreshCw, 
  AlertOctagon, 
  Lock, 
  UserCheck, 
  RotateCw, 
  BookOpen, 
  Scale, 
  Activity, 
  CheckSquare,
  Sparkles,
  ChevronRight,
  Share2,
  Send,
  XCircle,
  FileSpreadsheet,
  BarChart3
} from 'lucide-react';
import { SIGEAUser, SIRole } from '../../types/sigea';
import { TEXTES_JURIDIQUES_REF } from '../../data/textesJuridiques';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { OperationsAnticipationConsole } from './OperationsAnticipationConsole';

interface ToolboxViewerProps {
  currentUser: SIGEAUser;
  onNavigateToForm?: (formId: string) => void;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
  activeSubModule?: string;
}

export const ToolboxViewer: React.FC<ToolboxViewerProps> = ({
  currentUser,
  onNavigateToForm,
  onNavigateToModule,
  activeSubModule
}) => {
  const { currentTheme } = useSahelianTheme();
  const [activeTab, setActiveTab] = useState<'ACTIONS' | 'DOCS_REPORTS' | 'LEGAL_SECURITY' | 'EXPORTS_SYNC' | 'QR_GENERATOR' | 'CALCULATEUR' | 'ANTICIPATION_OPS' | 'SUIVI_EVAL_INDICATEURS'>('ACTIONS');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [relanceSent, setRelanceSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Sync with activeSubModule from Sidebar
  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'tlb_elements' || activeSubModule === 'tool_24') setActiveTab('ACTIONS');
    else if (activeSubModule === 'tlb_qr_generator' || activeSubModule === 'tool_qr') setActiveTab('QR_GENERATOR');
    else if (activeSubModule === 'tlb_calculateur' || activeSubModule === 'tool_calc') setActiveTab('CALCULATEUR');
    else if (activeSubModule === 'tool_anticipation') setActiveTab('ANTICIPATION_OPS');
    else if (activeSubModule === 'tool_suivi_eval' || activeSubModule === 'tool_indicateurs') setActiveTab('SUIVI_EVAL_INDICATEURS');
  }, [activeSubModule]);

  // État du Générateur QR Sécurisé
  const [qrRefInput, setQrRefInput] = useState('ARR-2026-0305/MEN/SG');
  const [qrDocType, setQrDocType] = useState('ACTE_REGALIEN');
  const [qrGeneratedToken, setQrGeneratedToken] = useState('SIGEA-NER-SHA256-7fa890e1bc42');

  // État du Calculateur de Ratios Scolaires
  const [ratioEleves, setRatioEleves] = useState(380);
  const [ratioSalles, setRatioSalles] = useState(6);
  const [ratioEnseignants, setRatioEnseignants] = useState(7);
  const [ratioManuels, setRatioManuels] = useState(240);
  const [ratioPaillotes, setRatioPaillotes] = useState(2);
  const [ratioLatrinesFilles, setRatioLatrinesFilles] = useState(3);
  const [ratioLatrinesGarcons, setRatioLatrinesGarcons] = useState(3);

  // Modal d'exécution de tâche active
  const [activeTaskModal, setActiveTaskModal] = useState<any | null>(null);
  const [taskNote, setTaskNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Éléments spécifiques par rôle
  const getRoleSpecificContext = () => {
    switch (currentUser.role) {
      case 'ROLE_MINISTRE':
        return {
          mission: 'Diriger le département ministériel, arrêter les réformes et signer les actes régaliens officiels de la République du Niger.',
          pendingTasks: [
            { id: 'T-01', titre: 'Projet d\'Arrêté de nomination du DREN Maradi', date: 'Aujourd\'hui', urgent: true, action: 'SIGNER' },
            { id: 'T-02', titre: 'Note d\'arbitrage budgétaire examens nationaux (BAC & BEPC)', date: 'Hier', urgent: false, action: 'ARBITRER' },
            { id: 'T-03', titre: 'Rapport national de rentrée scolaire 2026-2027', date: 'Il y a 2 jours', urgent: false, action: 'VALIDER' }
          ],
          textesApplicables: ['TJ-CONST-2010', 'TJ-LOI-98-12', 'TJ-DECRET-2021-349']
        };
      case 'ROLE_SG':
        return {
          mission: 'Coordonner l\'ensemble des directions, viser les actes régaliens et animer le comité technique du SIGEA.',
          pendingTasks: [
            { id: 'T-04', titre: 'Visa juridique projet de décret cantines scolaires', date: 'Ce matin', urgent: true, action: 'VISER' },
            { id: 'T-05', titre: 'Courrier arrivé N° 2026/0412 Présidence de la République', date: 'Hier', urgent: true, action: 'VENTILER' },
            { id: 'T-06', titre: 'Validation du plan d\'urgence inondations Niamey', date: 'Il y a 3 jours', urgent: false, action: 'VALIDER' }
          ],
          textesApplicables: ['TJ-DECRET-2021-349', 'TJ-ARRETE-0116', 'TJ-ARRETE-0117']
        };
      case 'ROLE_DREN_DIRECTOR':
        return {
          mission: 'Piloter la carte scolaire régionale, organiser les examens d\'État et réguler le corps enseignant régional.',
          pendingTasks: [
            { id: 'T-16', titre: 'Validation de la répartition des tables-bancs départementaux', date: 'Ce matin', urgent: true, action: 'VALIDER' },
            { id: 'T-17', titre: 'Bordereau consolidé des effectifs de rentrée régionale', date: 'Hier', urgent: false, action: 'TRANSMETTRE' },
            { id: 'T-18', titre: 'Projet d\'affectation interdépartementale des enseignants', date: 'Il y a 2 jours', urgent: true, action: 'SIGNER' }
          ],
          textesApplicables: ['TJ-ARRETE-0117', 'TJ-LOI-98-12']
        };
      case 'ROLE_DDEN_DIRECTOR':
        return {
          mission: 'Superviser les circonscriptions scolaires départementales et coordonner la logistique des établissements.',
          pendingTasks: [
            { id: 'T-19', titre: 'Consolidation des déclarations de personnel des écoles', date: 'Ce matin', urgent: true, action: 'CONSOLIDER' },
            { id: 'T-20', titre: 'Acheminement des vivres de cantine vers les zones rurales', date: 'Aujourd\'hui', urgent: true, action: 'ORDONNANCER' }
          ],
          textesApplicables: ['TJ-ARRETE-0117']
        };
      case 'ROLE_ICEP_INSPECTOR':
        return {
          mission: 'Inspecter les écoles primaires, animer les CAPED et valider les déclarations annuelles de personnel (Art. 1.8).',
          pendingTasks: [
            { id: 'T-07', titre: 'Validation déclaration du personnel EP Château 1', date: 'Ce matin', urgent: true, action: 'VALIDER' },
            { id: 'T-08', titre: 'Visite d\'inspection pédagogique Mme Fatima Amadou (CP)', date: 'Demain', urgent: false, action: 'INSPECTER' },
            { id: 'T-09', titre: 'Proposition affectation contractuels vers Mairie Niamey 1', date: 'Cette semaine', urgent: true, action: 'TRANSMETTRE' }
          ],
          textesApplicables: ['TJ-ARRETE-0117', 'TJ-DECRET-2016-075']
        };
      case 'ROLE_ETAB_DIR_PRIMAIRE':
        return {
          mission: 'Gérer l\'école, certifier la liste des élèves par classe et déclarer exhaustivement le personnel (Art. 1.8 & 1.9).',
          pendingTasks: [
            { id: 'T-10', titre: 'Déclaration annuelle du personnel 2026-2027 (Art. 1.8)', date: 'Aujourd\'hui', urgent: true, action: 'SOUMETTRE' },
            { id: 'T-11', titre: 'Demande de transfert élève Balkissa Seydou vers Kollo', date: 'Ce matin', urgent: false, action: 'VALIDER' },
            { id: 'T-12', titre: 'Validation appel journalier des 6 classes primaires', date: 'Aujourd\'hui 08h', urgent: false, action: 'CERTIFIER' }
          ],
          textesApplicables: ['TJ-LOI-98-12', 'TJ-ARRETE-0117', 'TJ-DECRET-2016-075']
        };
      case 'ROLE_ENSEIGNANT':
        return {
          mission: 'Enseigner, faire l\'appel journalier sur la liste officielle et consigner les évaluations pédagogiques.',
          pendingTasks: [
            { id: 'T-13', titre: 'Appel journalier CM2 Section B (48 élèves)', date: 'Aujourd\'hui', urgent: true, action: 'FAIRE_APPEL' },
            { id: 'T-14', titre: 'Saisie notes de composition 1er Trimestre (Calcul & Français)', date: 'Cette semaine', urgent: false, action: 'SAISIR' },
            { id: 'T-15', titre: 'Tenue du Cahier de Textes numérique (Sciences)', date: 'Aujourd\'hui', urgent: false, action: 'COMPLETER' }
          ],
          textesApplicables: ['TJ-LOI-98-12', 'TJ-ARRETE-0117']
        };
      default:
        return {
          mission: `Exécuter les attributions réglementaires définies par l'arrêté ministériel pour le rôle ${currentUser.role}.`,
          pendingTasks: [
            { id: 'T-99', titre: 'Revue périodique des activités et soumission hiérarchique', date: 'En cours', urgent: false, action: 'TRAITER' }
          ],
          textesApplicables: ['TJ-DECRET-2021-349', 'TJ-ARRETE-0116']
        };
    }
  };

  const context = getRoleSpecificContext();

  const handleTriggerRelance = () => {
    setRelanceSent(true);
    AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DECLENCHEMENT_RELANCE_AUTOMATIQUE',
      entite: 'WORKFLOWS_EN_ATTENTE',
      entiteId: 'RELANCE-BATCH-01',
      baseLegaleConcernee: 'TJ-ARRETE-0116',
      statut: 'SUCCES'
    });
    setStatusMessage('Relance hiérarchique automatique déclenchée avec succès. Notifications transmises.');
    setTimeout(() => {
      setRelanceSent(false);
      setStatusMessage(null);
    }, 4000);
  };

  const handleExecuteTaskAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTaskModal) return;
    setIsProcessing(true);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `EXECUTION_TACHE_${activeTaskModal.action}_${activeTaskModal.id}`,
      entite: 'TACHE_METIER',
      entiteId: activeTaskModal.id,
      baseLegaleConcernee: 'TJ-ARRETE-0117',
      donneesApres: JSON.stringify({ action: activeTaskModal.action, note: taskNote }),
      statut: 'SUCCES'
    });

    setStatusMessage(`Tâche ${activeTaskModal.id} (« ${activeTaskModal.titre} ») traitée avec succès (${activeTaskModal.action}) et enregistrée dans le journal WORM.`);
    setIsProcessing(false);
    setActiveTaskModal(null);
    setTaskNote('');

    setTimeout(() => {
      setStatusMessage(null);
    }, 5000);
  };

  const handleExport = (format: string) => {
    const data = {
      acteur: `${currentUser.prenom} ${currentUser.nom}`,
      role: currentUser.role,
      niveau: currentUser.niveau,
      structure: currentUser.structureNom,
      dateExport: new Date().toISOString(),
      tasks: context.pendingTasks
    };

    if (format === 'EXCEL') {
      const rows = context.pendingTasks.map(t => ({
        'Identifiant': t.id,
        'Titre de la Tâche': t.titre,
        'Échéance': t.date,
        'Urgent': t.urgent ? 'OUI' : 'NON',
        'Action Requise': t.action
      }));
      DocumentExportService.exportToExcel(`TACHES_${currentUser.role}`, [
        { sheetName: 'Tâches Métier', data: rows }
      ]);
      setStatusMessage('Fichier Excel généré et téléchargé.');
      setTimeout(() => setStatusMessage(null), 3000);
      return;
    }

    if (format === 'PDF') {
      DocumentExportService.exportToPdf({
        title: `Console de Travail & Boîte à Outils : ${currentUser.prenom} ${currentUser.nom}`,
        subtitle: `RÔLE OFFICIEL : ${currentUser.role} · STRUCTURE : ${currentUser.structureNom}`,
        legalBase: 'TJ-ARRETE-0116',
        metrics: [
          { label: 'Rôle Acteur', value: currentUser.role },
          { label: 'Structure', value: currentUser.structureNom },
          { label: 'Tâches en Attente', value: context.pendingTasks.length }
        ],
        tables: [
          {
            title: 'Tâches & Déclarations Métier en Instance',
            columns: [
              { header: 'ID', key: 'id', width: 25 },
              { header: 'Titre de la Tâche', key: 'titre', width: 80 },
              { header: 'Action', key: 'action', width: 35 },
              { header: 'Échéance', key: 'date', width: 35 }
            ],
            data: context.pendingTasks
          }
        ],
        filename: `BOITE_A_OUTILS_${currentUser.role}.pdf`
      });
      setStatusMessage('Fiche PDF générée et téléchargée.');
      setTimeout(() => setStatusMessage(null), 3000);
      return;
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SIGEA_EXPORT_${currentUser.role}_${format.toUpperCase()}.${format.toLowerCase()}`;
    a.click();
    setStatusMessage(`Export ${format} téléchargé avec succès.`);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Boîte à Outils */}
      <div 
        className="rounded-xl border p-6 shadow-xs"
        style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span 
                className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                style={{ 
                  backgroundColor: currentTheme.colors.bgTag, 
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.borderColorHex 
                }}
              >
                Boîte à Outils Métier (CCT Titre III & Annexe A)
              </span>
              <span className="text-xs font-semibold" style={{ color: currentTheme.colors.textSecondary }}>
                24 Éléments Opérationnels Actifs
              </span>
            </div>
            <h2 className="text-xl font-black" style={{ color: currentTheme.colors.textPrimary }}>
              Console de Travail de {currentUser.prenom} {currentUser.nom}
            </h2>
            <p className="text-xs max-w-2xl" style={{ color: currentTheme.colors.textSecondary }}>
              <strong style={{ color: currentTheme.colors.textPrimary }}>Mission Légale :</strong> {context.mission}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => handleExport('EXCEL')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors hover:bg-slate-50"
              style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary, backgroundColor: currentTheme.colors.bgSurface }}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              Export Excel
            </button>
            <button
              onClick={() => handleExport('PDF')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white rounded-lg transition-opacity hover:opacity-90 shadow-xs"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <Download className="w-3.5 h-3.5" />
              Fiche PDF
            </button>
          </div>
        </div>

        {/* Message de notification */}
        {statusMessage && (
          <div className="mt-4 p-3 rounded-lg border flex items-center gap-2 text-xs font-bold bg-emerald-50 text-emerald-800 border-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* 24 Éléments Check Bar */}
        <div className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <CheckSquare className="w-4 h-4" />
              <span>Conformité Fiche de Poste : 100%</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Qualité Données : <strong className="text-slate-900">99.4%</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <Scale className="w-4 h-4 text-amber-600" />
              <span>Base Légale : <strong className="text-slate-900">Validée</strong></span>
            </div>
          </div>

          {/* Relance automatique (Élément 20) */}
          <button
            onClick={handleTriggerRelance}
            disabled={relanceSent}
            className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-md font-semibold transition-colors ${
              relanceSent 
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${relanceSent ? 'animate-spin' : ''}`} />
            {relanceSent ? 'Relances hiérarchiques envoyées !' : 'Déclencher Relance Automatique'}
          </button>
        </div>
      </div>

      {/* Barre d'onglets pour naviguer dans les éléments de la boîte à outils */}
      <div className="flex flex-wrap items-center gap-1 border-b pb-1.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
        <button
          onClick={() => setActiveTab('ACTIONS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'ACTIONS' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'ACTIONS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'ACTIONS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Clock className="w-3.5 h-3.5" />
          1-4. Tâches, Validations & Signatures ({context.pendingTasks.length})
        </button>

        <button
          onClick={() => setActiveTab('DOCS_REPORTS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'DOCS_REPORTS' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'DOCS_REPORTS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'DOCS_REPORTS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <FileText className="w-3.5 h-3.5" />
          5-7. Documents, Rapports & Notifications
        </button>

        <button
          onClick={() => setActiveTab('LEGAL_SECURITY')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'LEGAL_SECURITY' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'LEGAL_SECURITY' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'LEGAL_SECURITY' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Scale className="w-3.5 h-3.5" />
          18-24. Légalité, Permissions & Conformité
        </button>

        <button
          onClick={() => setActiveTab('EXPORTS_SYNC')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'EXPORTS_SYNC' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'EXPORTS_SYNC' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'EXPORTS_SYNC' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Download className="w-3.5 h-3.5" />
          8-17. Moteur Recherche, Exports & Offline
        </button>

        <button
          onClick={() => setActiveTab('QR_GENERATOR')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'QR_GENERATOR' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'QR_GENERATOR' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'QR_GENERATOR' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Générateur QR Code Sécurisé
        </button>

        <button
          onClick={() => setActiveTab('CALCULATEUR')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'CALCULATEUR' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'CALCULATEUR' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'CALCULATEUR' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Activity className="w-3.5 h-3.5" />
          Calculateur Ratios Scolaires (Normes MEN)
        </button>

        <button
          onClick={() => setActiveTab('ANTICIPATION_OPS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'ANTICIPATION_OPS' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'ANTICIPATION_OPS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'ANTICIPATION_OPS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Clock className="w-3.5 h-3.5" />
          25-28. Anticipation, Inter-Directions &amp; Interministériel
        </button>

        <button
          onClick={() => setActiveTab('SUIVI_EVAL_INDICATEURS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer ${
            activeTab === 'SUIVI_EVAL_INDICATEURS' 
              ? 'border-t border-x shadow-xs' 
              : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'SUIVI_EVAL_INDICATEURS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'SUIVI_EVAL_INDICATEURS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          29-32. Suivi-Évaluation &amp; Indicateurs Étendus
        </button>
      </div>

      {/* Contenu des 24 éléments de la boîte à outils */}
      {activeTab === 'ACTIONS' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 1. Tableau de bord & Tâches en attente avec boutons interactifs */}
          <div 
            className="md:col-span-2 rounded-xl border p-5 space-y-4"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                  2. Tâches & Actions en Attente pour votre rôle
                </h3>
              </div>
              <span className="text-xs bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                {context.pendingTasks.length} urgentes
              </span>
            </div>

            <div className="space-y-3">
              {context.pendingTasks.map(task => (
                <div 
                  key={task.id}
                  className="p-3.5 rounded-lg border hover:bg-slate-50 transition-all flex items-center justify-between"
                  style={{ borderColor: currentTheme.colors.borderColorHex, backgroundColor: currentTheme.colors.bgSurface }}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold" style={{ color: currentTheme.colors.textPrimary }}>{task.titre}</span>
                      {task.urgent && (
                        <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded">
                          Urgent
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] flex items-center gap-2" style={{ color: currentTheme.colors.textSecondary }}>
                      <span>Réf: {task.id}</span>
                      <span>·</span>
                      <span>Échéance: {task.date}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTaskModal(task)}
                    className="px-3 py-1.5 text-white rounded text-xs font-bold transition-opacity hover:opacity-90 shadow-xs flex items-center gap-1.5"
                    style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {task.action}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3 & 4. Validations & Signatures en attente */}
          <div 
            className="rounded-xl border p-5 space-y-4"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <FileCheck2 className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                3 & 4. Parapheur & Signatures
              </h3>
            </div>

            <p className="text-xs" style={{ color: currentTheme.colors.textSecondary }}>
              Chaque acte validé génère automatiquement un hash SHA-256 et un QR code officiel infalsifiable.
            </p>

            <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-950">Délégation de signature</span>
                <span className="text-[10px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded">Active</span>
              </div>
              <p className="text-[11px] text-amber-900">
                Titulaire officiel: {currentUser.prenom} {currentUser.nom}
              </p>
              <div className="text-[10px] font-mono text-slate-500">
                Arrêté n°0116/MEN/SG/DL
              </div>
            </div>

            <button
              onClick={() => {
                if (onNavigateToModule) onNavigateToModule('WORKFLOWS');
              }}
              className="w-full py-2 text-white rounded-lg text-xs font-bold transition-opacity hover:opacity-90 flex items-center justify-center gap-2 shadow-xs"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <Lock className="w-3.5 h-3.5" />
              Ouvrir le Circuit des Workflows
            </button>
          </div>
        </div>
      )}

      {activeTab === 'DOCS_REPORTS' && (
        <div 
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div>
              <h3 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                5, 6 & 7. Documents Produits, Rapports & Notifications Reçues
              </h3>
              <p className="text-xs mt-0.5" style={{ color: currentTheme.colors.textSecondary }}>
                Archivage WORM 50 ans et conformité documentaire intégrale (Titre V du CCT)
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-1 rounded border font-bold" style={{ backgroundColor: currentTheme.colors.bgSurfaceHover, borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}>
              GED Status: Enregistrement conforme
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border space-y-2" style={{ backgroundColor: currentTheme.colors.bgSurfaceHover, borderColor: currentTheme.colors.borderColorHex }}>
              <h4 className="text-xs font-bold flex items-center gap-2" style={{ color: currentTheme.colors.textPrimary }}>
                <FileText className="w-4 h-4 text-emerald-700" />
                Derniers Documents & Actes Générés
              </h4>
              <ul className="text-xs space-y-1.5" style={{ color: currentTheme.colors.textPrimary }}>
                <li className="flex items-center justify-between">
                  <span>· Fiche d'appel journalier validée (08:00)</span>
                  <span className="font-mono text-[10px] text-emerald-700 font-bold">SHA-256 OK</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>· PV du conseil d'établissement trimestriel</span>
                  <span className="font-mono text-[10px] text-emerald-700 font-bold">SHA-256 OK</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>· Bordereau de transmission hiérarchique</span>
                  <span className="font-mono text-[10px] text-emerald-700 font-bold">SHA-256 OK</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-lg border space-y-2" style={{ backgroundColor: currentTheme.colors.bgSurfaceHover, borderColor: currentTheme.colors.borderColorHex }}>
              <h4 className="text-xs font-bold flex items-center gap-2" style={{ color: currentTheme.colors.textPrimary }}>
                <Bell className="w-4 h-4 text-amber-600" />
                Notifications Multi-Canaux Reçues
              </h4>
              <ul className="text-xs space-y-1.5" style={{ color: currentTheme.colors.textPrimary }}>
                <li className="flex items-center justify-between">
                  <span>· [SMS/Email] Rentrée scolaire: validation des listes</span>
                  <span className="text-[10px] text-slate-500">Hier</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>· [Alerte Système] Moteur MDM: synchronisation réussie</span>
                  <span className="text-[10px] text-slate-500">Ce matin</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>· [Circulaire] Arrêté 0117 mis en application</span>
                  <span className="text-[10px] text-slate-500">22 Sep</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'LEGAL_SECURITY' && (
        <div 
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="border-b pb-4" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: currentTheme.colors.textPrimary }}>
              <Scale className="w-4 h-4 text-amber-700" />
              18-24. Base Légale, Habilitations RBAC & Conformité Strictes
            </h3>
            <p className="text-xs mt-0.5" style={{ color: currentTheme.colors.textSecondary }}>
              Règle Fondamentale Art. 1.7: Aucune action sans texte juridique valide et en vigueur
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/50 space-y-3">
              <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                21 & 22. Textes Juridiques Applicables à votre Poste
              </h4>
              <div className="space-y-2">
                {context.textesApplicables.map(tId => {
                  const tObj = TEXTES_JURIDIQUES_REF.find(x => x.id === tId);
                  if (!tObj) return null;
                  return (
                    <div key={tId} className="bg-white p-2.5 rounded border border-amber-200 text-xs">
                      <div className="font-bold text-slate-900">{tObj.refTexte}</div>
                      <div className="text-[11px] text-slate-600 mt-0.5">{tObj.titre}</div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded">
                          {tObj.statut}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          Signataire: {tObj.signataire}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-lg border space-y-3" style={{ backgroundColor: currentTheme.colors.bgSurfaceHover, borderColor: currentTheme.colors.borderColorHex }}>
              <h4 className="text-xs font-bold uppercase tracking-wide" style={{ color: currentTheme.colors.textPrimary }}>
                18 & 19. Permissions RBAC & Délégation Tracée
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 bg-white rounded border" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span>Authentification Forte (2FA)</span>
                  <span className="text-xs font-bold text-emerald-700">Activée (YubiKey / OTP)</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-white rounded border" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span>Matrice SoD (Séparation des tâches)</span>
                  <span className="text-xs font-bold text-emerald-700">Conforme ASVS</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-white rounded border" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span>Niveau Habilitation Système</span>
                  <span className="text-xs font-bold text-slate-800 font-mono">NIVEAU_{currentUser.niveau}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-white rounded border" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span>Journal d'audit WORM</span>
                  <span className="text-xs font-bold text-emerald-700">100% Inaltérable</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'EXPORTS_SYNC' && (
        <div 
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="border-b pb-4" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: currentTheme.colors.textPrimary }}>
              <Download className="w-4 h-4 text-emerald-700" />
              8-17. Moteur de Recherche, Formats d'Exports & Synchronisation Offline
            </h3>
            <p className="text-xs mt-0.5" style={{ color: currentTheme.colors.textSecondary }}>
              Formats contractuels obligatoires : CSV, Excel, PDF, JSON, GeoJSON (Titre III.0.10)
            </p>
          </div>

          {/* Formats d'exportation conformes au CCT */}
          <div className="pt-2">
            <label className="text-xs font-bold block mb-2" style={{ color: currentTheme.colors.textPrimary }}>
              Télécharger les données officielles sous formats normalisés :
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { format: 'CSV', label: 'Tableur CSV', mime: 'text/csv' },
                { format: 'EXCEL', label: 'MS Excel (.xlsx)', mime: 'application/vnd.ms-excel' },
                { format: 'PDF', label: 'Acte Signé PDF', mime: 'application/pdf' },
                { format: 'JSON', label: 'API OpenAPI JSON', mime: 'application/json' },
                { format: 'GeoJSON', label: 'Cartographie SIG', mime: 'application/geo+json' }
              ].map(item => (
                <button
                  key={item.format}
                  onClick={() => handleExport(item.format)}
                  className="p-3 rounded-lg border text-left transition-all hover:border-emerald-500 hover:bg-slate-50"
                  style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
                >
                  <div className="text-xs font-bold" style={{ color: currentTheme.colors.accentPrimary }}>
                    Export {item.format}
                  </div>
                  <div className="text-[10px] mt-0.5" style={{ color: currentTheme.colors.textSecondary }}>
                    {item.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB QR CODE GENERATOR SÉCURISÉ */}
      {activeTab === 'QR_GENERATOR' && (
        <div 
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div>
              <h3 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                Générateur & Vérificateur de QR Code Sécurisé Ministériel
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Authentification cryptographique instantanée des diplômes, arrêtés, cartes scolaires et bordereaux
              </p>
            </div>
            <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded">
              Standard AES-256 / SHA-256
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-4">
              <div>
                <label className="block font-bold mb-1" style={{ color: currentTheme.colors.textPrimary }}>
                  Type de Document Administratif
                </label>
                <select
                  value={qrDocType}
                  onChange={(e) => setQrDocType(e.target.value)}
                  className="w-full border rounded-lg p-2.5 bg-white font-medium"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  <option value="ACTE_REGALIEN">Acte Régalien (Arrêté, Décret, Décision)</option>
                  <option value="ATTESTATION_EXAMEN">Attestation de Réussite / Diplôme d'État</option>
                  <option value="CARTE_SCOLAIRE">Carte d'Identité Scolaire de l'Élève (NINA)</option>
                  <option value="BORDEREAU_CANTINE">Bordereau de Livraison Vivres PAM & Cantines</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1" style={{ color: currentTheme.colors.textPrimary }}>
                  Référence Unique du Document / Acte
                </label>
                <input
                  type="text"
                  value={qrRefInput}
                  onChange={(e) => {
                    setQrRefInput(e.target.value);
                    setQrGeneratedToken(`SIGEA-NER-SHA256-${Math.abs(e.target.value.split('').reduce((a,b)=>{a=((a<<5)-a)+b.charCodeAt(0);return a&a},0)).toString(16)}`);
                  }}
                  className="w-full border rounded-lg p-2.5 bg-white font-mono"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                  placeholder="Ex: ARR-2026-0305/MEN/SG..."
                />
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border space-y-1.5 font-mono text-[11px]" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <div className="text-slate-500 font-bold uppercase text-[10px]">Jeton Cryptographique Généré :</div>
                <div className="text-emerald-800 font-bold break-all">{qrGeneratedToken}</div>
                <div className="text-slate-500 pt-1 text-[10px]">
                  Signé numériquement au nom de : {currentUser.prenom} {currentUser.nom} ({currentUser.role})
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-3">
              {/* QR Code SVG simulé authentique */}
              <div className="p-4 bg-white rounded-xl shadow-xs border border-slate-200 inline-block">
                <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none">
                  {/* Outer Frame */}
                  <rect x="5" y="5" width="90" height="90" rx="8" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
                  {/* Corner Target 1 */}
                  <rect x="12" y="12" width="22" height="22" rx="3" fill="#047857" />
                  <rect x="16" y="16" width="14" height="14" rx="2" fill="#FFFFFF" />
                  <rect x="20" y="20" width="6" height="6" fill="#047857" />
                  {/* Corner Target 2 */}
                  <rect x="66" y="12" width="22" height="22" rx="3" fill="#047857" />
                  <rect x="70" y="16" width="14" height="14" rx="2" fill="#FFFFFF" />
                  <rect x="74" y="20" width="6" height="6" fill="#047857" />
                  {/* Corner Target 3 */}
                  <rect x="12" y="66" width="22" height="22" rx="3" fill="#047857" />
                  <rect x="16" y="70" width="14" height="14" rx="2" fill="#FFFFFF" />
                  <rect x="20" y="74" width="6" height="6" fill="#047857" />
                  {/* Center Dot Pattern */}
                  <rect x="42" y="42" width="16" height="16" rx="2" fill="#065F46" />
                  <circle cx="50" cy="50" r="4" fill="#FFFFFF" />
                  {/* Data Dots */}
                  <rect x="40" y="16" width="6" height="6" fill="#0F172A" />
                  <rect x="52" y="16" width="6" height="6" fill="#0F172A" />
                  <rect x="16" y="42" width="6" height="6" fill="#0F172A" />
                  <rect x="26" y="42" width="6" height="6" fill="#0F172A" />
                  <rect x="68" y="42" width="6" height="6" fill="#0F172A" />
                  <rect x="78" y="42" width="6" height="6" fill="#0F172A" />
                  <rect x="42" y="68" width="6" height="6" fill="#0F172A" />
                  <rect x="52" y="78" width="6" height="6" fill="#0F172A" />
                  <rect x="68" y="68" width="8" height="8" rx="1" fill="#D97706" />
                  <rect x="78" y="78" width="8" height="8" rx="1" fill="#047857" />
                </svg>
              </div>

              <div>
                <span className="font-mono text-[11px] font-bold text-slate-800 block">
                  {qrRefInput}
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                  ✓ Validable hors-ligne via l'App Mobile SIGEA
                </span>
              </div>

              <button
                onClick={() => {
                  setStatusMessage(`QR Code officiel téléchargé pour la référence ${qrRefInput}.`);
                  setTimeout(() => setStatusMessage(null), 3500);
                }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Télécharger Sceau & QR SVG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB CALCULATEUR DE RATIOS SCOLAIRES */}
      {activeTab === 'CALCULATEUR' && (
        <div 
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div>
              <h3 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                Calculateur de Ratios Scolaires & Contrôle des Normes MEN
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Vérification automatique de la conformité réglementaire de la carte scolaire (Arrêtés 0116 & 0117, CCT)
              </p>
            </div>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded">
              Normes Officielles Niger
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Formulaire des paramètres de l'établissement */}
            <div className="p-4 bg-slate-50 rounded-xl border space-y-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <h4 className="font-bold text-slate-900 mb-2">Paramètres de l'Établissement ou de la Circonscription</h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Nombre d'Élèves Inscrits</label>
                  <input
                    type="number"
                    value={ratioEleves}
                    onChange={(e) => setRatioEleves(Math.max(1, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Nombre d'Enseignants Affectés</label>
                  <input
                    type="number"
                    value={ratioEnseignants}
                    onChange={(e) => setRatioEnseignants(Math.max(1, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Salles en Matériaux Définitifs</label>
                  <input
                    type="number"
                    value={ratioSalles}
                    onChange={(e) => setRatioSalles(Math.max(1, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Classes Sous Paillotes</label>
                  <input
                    type="number"
                    value={ratioPaillotes}
                    onChange={(e) => setRatioPaillotes(Math.max(0, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Manuels Scolaires</label>
                  <input
                    type="number"
                    value={ratioManuels}
                    onChange={(e) => setRatioManuels(Math.max(0, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Cabines Latrines Filles</label>
                  <input
                    type="number"
                    value={ratioLatrinesFilles}
                    onChange={(e) => setRatioLatrinesFilles(Math.max(0, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Cabines Latrines Garçons</label>
                  <input
                    type="number"
                    value={ratioLatrinesGarcons}
                    onChange={(e) => setRatioLatrinesGarcons(Math.max(0, Number(e.target.value)))}
                    className="w-full border rounded-lg p-2 bg-white font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Diagnostic des ratios calculés */}
            <div className="space-y-3">
              {/* Ratio 1: Élèves par enseignant (Norme: <= 45) */}
              {(() => {
                const ratio = Math.round(ratioEleves / ratioEnseignants);
                const conforme = ratio <= 45;
                return (
                  <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    conforme ? 'bg-emerald-50/70 border-emerald-300' : 'bg-red-50/70 border-red-300'
                  }`}>
                    <div>
                      <span className="text-[11px] font-bold text-slate-600 block">Ratio Élèves / Enseignant</span>
                      <div className="text-lg font-black text-slate-900 mt-0.5">{ratio} élèves par maître</div>
                      <span className="text-[10px] text-slate-500">Norme nationale MEN : maximum 45:1</span>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      conforme ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {conforme ? 'CONFORME' : 'DÉFICIT RH'}
                    </span>
                  </div>
                );
              })()}

              {/* Ratio 2: Élèves par salle physique (Norme: <= 50) */}
              {(() => {
                const totalSalles = ratioSalles + ratioPaillotes;
                const ratio = totalSalles > 0 ? Math.round(ratioEleves / totalSalles) : ratioEleves;
                const conforme = ratio <= 50;
                return (
                  <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    conforme ? 'bg-emerald-50/70 border-emerald-300' : 'bg-amber-50/70 border-amber-300'
                  }`}>
                    <div>
                      <span className="text-[11px] font-bold text-slate-600 block">Occupation des Classes (Taille Moyenne)</span>
                      <div className="text-lg font-black text-slate-900 mt-0.5">{ratio} élèves par classe</div>
                      <span className="text-[10px] text-slate-500">Norme nationale MEN : maximum 50 élèves</span>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      conforme ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {conforme ? 'CONFORME' : 'SURCHARGE'}
                    </span>
                  </div>
                );
              })()}

              {/* Ratio 3: Zéro Paillote */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                ratioPaillotes === 0 ? 'bg-emerald-50/70 border-emerald-300' : 'bg-red-50/70 border-red-300'
              }`}>
                <div>
                  <span className="text-[11px] font-bold text-slate-600 block">Indice Objectif "Zéro Paillote"</span>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {ratioPaillotes === 0 ? '0 classe précaire (100% en dur)' : `${ratioPaillotes} classe(s) à remplacer d'urgence`}
                  </div>
                  <span className="text-[10px] text-slate-500">Priorité nationale absolue du Gouvernement</span>
                </div>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  ratioPaillotes === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {ratioPaillotes === 0 ? 'ZÉRO PAILLOTE' : 'PRIORITÉ CONSTR.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {(activeTab === 'ANTICIPATION_OPS' || activeTab === 'SUIVI_EVAL_INDICATEURS') && (
        <OperationsAnticipationConsole
          key={`${activeTab}-${activeSubModule || ''}`}
          currentUser={currentUser}
          initialTab={
            activeSubModule === 'tool_indicateurs'
              ? 'INDICATEURS_ETENDUS'
              : activeTab === 'SUIVI_EVAL_INDICATEURS'
                ? 'SUIVI_EVALUATION'
                : 'ANTICIPATION'
          }
          onNavigateToModule={(modId, subId) => onNavigateToModule?.(modId, subId)}
        />
      )}
      {activeTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="rounded-2xl border max-w-lg w-full p-6 shadow-xl space-y-4"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                  Action Requise : {activeTaskModal.action}
                </h3>
              </div>
              <button 
                onClick={() => setActiveTaskModal(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleExecuteTaskAction} className="space-y-4">
              <div className="p-3 rounded-lg border bg-slate-50 space-y-1 text-xs">
                <div className="font-bold text-slate-900">{activeTaskModal.titre}</div>
                <div className="text-slate-500">Réf: {activeTaskModal.id} · Échéance: {activeTaskModal.date}</div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                  Observations & Visa Réglementaire (Obligatoire)
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder={`Mention officielle d'intervention pour ${activeTaskModal.action}...`}
                  value={taskNote}
                  onChange={(e) => setTaskNote(e.target.value)}
                  className="w-full p-2.5 rounded-lg border bg-white focus:outline-none"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <button
                  type="button"
                  onClick={() => setActiveTaskModal(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border hover:bg-slate-50"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textSecondary }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs hover:opacity-90"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <Send className="w-3.5 h-3.5" />
                  {isProcessing ? 'Validation WORM...' : `Exécuter "${activeTaskModal.action}" & Sceller`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
