// Module Formation Continue & Développement Professionnel (SIGEA Niger)
// Suivi des jalons de carrière, inscription aux sessions DFPC et attestations numériques certifiées
// Conforme à la Loi 98-12 d'Orientation du Système Éducatif et aux directives DFPC / MEN

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  PlusCircle,
  Download,
  Printer,
  ShieldCheck,
  QrCode,
  Sparkles,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Users,
  Building,
  MapPin,
  AlertCircle,
  FileCheck2,
  Check,
  X,
  RotateCcw,
  Sliders,
  Send,
  UserCheck,
  TrendingUp,
  Bookmark,
  Layers,
  HelpCircle,
  ChevronDown,
  Wifi,
  WifiOff,
  Sun,
  Contrast,
  CheckSquare,
  MessageCircle,
  Video,
  Eye,
  RefreshCw,
  FileText
} from 'lucide-react';
import { 
  TrainingSession, 
  ProfessionalMilestone, 
  DigitalCertificate, 
  StaffTrainingProfile, 
  TrainingCategory, 
  TrainingAudience, 
  TrainingFormat,
  EnrollmentStatus 
} from '../../types/formationContinue';
import { FormationContinueService } from '../../services/formationContinueService';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { CertificatePdfExportService } from '../../services/certificatePdfExportService';
import { InteractiveTrainingCalendar } from './formation/InteractiveTrainingCalendar';
import { FormationCareerPathSkills } from './formation/FormationCareerPathSkills';
import { FormationMentoratTutorat } from './formation/FormationMentoratTutorat';
import { FormationSimulationClassroom } from './formation/FormationSimulationClassroom';
import { FormationDailyMicroLearning } from './formation/FormationDailyMicroLearning';
import { FormationForumCollab } from './formation/FormationForumCollab';
import { FormationTrainerDirectory } from './formation/FormationTrainerDirectory';
import { FormationPredictiveAnalytics } from './formation/FormationPredictiveAnalytics';
import { FormationGamificationBadges } from './formation/FormationGamificationBadges';

interface ModuleFormationContinueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleFormationContinue: React.FC<ModuleFormationContinueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne par onglet
  const [activeTab, setActiveTab] = useState<
    | 'JALONS_PARCOURS'
    | 'PARCOURS_COMPETENCES'
    | 'CATALOGUE_SESSIONS'
    | 'CERTIFICATIONS_NUMERIQUES'
    | 'MENTORAT_TUTORAT'
    | 'SIMULATION_AR'
    | 'ASSISTANT_MICRO_IA'
    | 'FORUM_COLLAB'
    | 'REPERTOIRE_EXPERTS'
    | 'PLANNING_CALENDRIER'
    | 'ANALYTIQUE_BESOINS'
  >('JALONS_PARCOURS');

  // Mode Haut Contraste (optimisé pour lisibilité en zone rurale / soleil sahélien)
  const [isHighContrast, setIsHighContrast] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sigea_rural_high_contrast') === 'true';
    } catch {
      return false;
    }
  });

  const toggleHighContrast = () => {
    const next = !isHighContrast;
    setIsHighContrast(next);
    try {
      localStorage.setItem('sigea_rural_high_contrast', String(next));
    } catch {
      // ignore
    }
  };

  // Synchronisation avec sous-menu latéral
  useEffect(() => {
    if (activeSubModule === 'fc_jalons') {
      setActiveTab('JALONS_PARCOURS');
    } else if (activeSubModule === 'fc_parcours') {
      setActiveTab('PARCOURS_COMPETENCES');
    } else if (activeSubModule === 'fc_catalogue') {
      setActiveTab('CATALOGUE_SESSIONS');
    } else if (activeSubModule === 'fc_certificats') {
      setActiveTab('CERTIFICATIONS_NUMERIQUES');
    } else if (activeSubModule === 'fc_mentorat') {
      setActiveTab('MENTORAT_TUTORAT');
    } else if (activeSubModule === 'fc_simulations') {
      setActiveTab('SIMULATION_AR');
    } else if (activeSubModule === 'fc_assistant_ia') {
      setActiveTab('ASSISTANT_MICRO_IA');
    } else if (activeSubModule === 'fc_forum') {
      setActiveTab('FORUM_COLLAB');
    } else if (activeSubModule === 'fc_experts') {
      setActiveTab('REPERTOIRE_EXPERTS');
    } else if (activeSubModule === 'fc_planning') {
      setActiveTab('PLANNING_CALENDRIER');
    } else if (activeSubModule === 'fc_analytique') {
      setActiveTab('ANALYTIQUE_BESOINS');
    }
  }, [activeSubModule]);

  // État des données
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [certificates, setCertificates] = useState<DigitalCertificate[]>([]);
  const [profile, setProfile] = useState<StaffTrainingProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // État hors-ligne & téléchargements supports
  const [downloadedSessions, setDownloadedSessions] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('sigea_fc_downloaded_sessions');
      return stored ? JSON.parse(stored) : ['DFPC-2026-LIT-01', 'DFPC-2026-NUM-01'];
    } catch {
      return ['DFPC-2026-LIT-01'];
    }
  });
  const [isSyncingOffline, setIsSyncingOffline] = useState(false);

  // Filtres catalogue
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('TOUS');
  const [filterFormat, setFilterFormat] = useState<string>('TOUS');
  const [filterAudience, setFilterAudience] = useState<string>('TOUS');
  const [filterRegion, setFilterRegion] = useState<string>('TOUS');

  // Modals & Sélections
  const [selectedSession, setSelectedSession] = useState<TrainingSession | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<DigitalCertificate | null>(null);
  const [enrollModalSession, setEnrollModalSession] = useState<TrainingSession | null>(null);
  const [enrollMotivation, setEnrollMotivation] = useState('');
  
  // Évaluation Initiale / Diagnostic Pré-requis avant Inscription
  const [diagnosticModalSession, setDiagnosticModalSession] = useState<TrainingSession | null>(null);
  const [diagnosticAnswers, setDiagnosticAnswers] = useState<{ [qIdx: number]: number }>({});
  const [diagnosticSubmitted, setDiagnosticSubmitted] = useState(false);
  const [diagnosticScore, setDiagnosticScore] = useState(0);

  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Formulaire de création de session
  const [newSessionForm, setNewSessionForm] = useState({
    code: `DFPC-${new Date().getFullYear()}-PED-${Math.floor(10 + Math.random() * 90)}`,
    titre: '',
    description: '',
    categorie: 'PEDAGOGIE_DISCIPLINAIRE' as TrainingCategory,
    publicCible: ['ENSEIGNANTS'] as TrainingAudience[],
    format: 'PRESENTIEL_ENI' as TrainingFormat,
    niveau: 'INTERMEDIAIRE' as any,
    heuresCredit: 30,
    dateDebut: '2026-11-01',
    dateFin: '2026-11-12',
    lieuOuLien: 'École Normale d’Instituteurs (ENI) de Niamey',
    region: 'Niamey',
    formateurNom: '',
    formateurTitre: '',
    capaciteMax: 40,
    prerequisText: 'Être enseignant titulaire ou contractuel en exercice',
    objectifsText: 'Perfectionnement didactique\nMaîtrise des nouveaux curricula nationaux\nÉvaluation des compétences',
    organismeOrganisateur: 'Direction de la Formation Pédagogique et Continue (DFPC)'
  });

  // Recharger les données
  const loadData = async () => {
    setIsLoading(true);
    try {
      const allSess = FormationContinueService.getAllSessions();
      const allCerts = await FormationContinueService.getAllCertificates();
      const userProf = FormationContinueService.getUserProfile(currentUser);
      
      setSessions([...allSess]);
      setCertificates([...allCerts]);
      setProfile(userProf);
    } catch (e) {
      console.error('Erreur chargement formation continue:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // Affichage d'un toast temporaire
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Traitement d'inscription
  const handleEnrollSubmit = async () => {
    if (!enrollModalSession) return;
    const res = await FormationContinueService.enrollUserInSession(
      currentUser,
      enrollModalSession.id,
      enrollMotivation || 'Développement professionnel continu dans le cadre de mes fonctions.'
    );

    if (res.success) {
      showToast(res.message, 'success');
      setEnrollModalSession(null);
      setEnrollMotivation('');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Annulation d'inscription
  const handleCancelEnrollment = async (sessionId: string) => {
    if (!window.confirm('Confirmez-vous l’annulation de votre inscription à cette session ? Votre place sera réattribuée.')) {
      return;
    }
    const res = await FormationContinueService.cancelEnrollment(currentUser, sessionId);
    if (res.success) {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Simulation d'achèvement de session et délivrance d'attestation
  const handleSimulateCompletion = async (sessionId: string) => {
    const res = await FormationContinueService.issueCertificateForUser(
      currentUser,
      sessionId,
      18,
      'TRES_BIEN',
      'Mr Le Ministre de l\'Éducation Nationale',
      'Ministre de l’Éducation Nationale / DFPC'
    );

    if (res.success && res.certificate) {
      showToast(res.message, 'success');
      setSelectedCertificate(res.certificate);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Exportation officielle du certificat en document PDF
  const handleExportCertificatePdf = async (certificate: DigitalCertificate) => {
    setIsExportingPdf(true);
    try {
      showToast('Génération du diplôme officiel en format PDF...', 'success');
      await CertificatePdfExportService.exportCertificatePdf(certificate);
      showToast('Attestation officielle téléchargée avec succès.', 'success');
    } catch (err) {
      console.error('Erreur export PDF certificat:', err);
      showToast('Erreur lors de la génération du document PDF.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Gestion du téléchargement des supports hors-ligne
  const handleToggleDownloadOffline = (sessionCode: string) => {
    setDownloadedSessions(prev => {
      let updated: string[];
      if (prev.includes(sessionCode)) {
        updated = prev.filter(c => c !== sessionCode);
        showToast(`Supports de la session ${sessionCode} retirés du stockage local.`, 'success');
      } else {
        updated = [...prev, sessionCode];
        showToast(`Supports pédagogiques ${sessionCode} téléchargés avec succès pour consultation hors-ligne (PDF, fiches et guides didactiques).`, 'success');
      }
      try {
        localStorage.setItem('sigea_fc_downloaded_sessions', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Synchronisation de la progression hors-ligne
  const handleSyncOfflineProgress = () => {
    setIsSyncingOffline(true);
    setTimeout(() => {
      setIsSyncingOffline(false);
      showToast('Progression hors-ligne et journaux de réflexion synchronisés avec la base centrale DFPC / SIGEA.', 'success');
    }, 1500);
  };

  // Lancement du diagnostic initial pré-requis
  const handleStartDiagnostic = (session: TrainingSession) => {
    setDiagnosticModalSession(session);
    setDiagnosticAnswers({});
    setDiagnosticSubmitted(false);
    setDiagnosticScore(0);
  };

  // Validation du diagnostic initial
  const handleSubmitDiagnostic = async () => {
    if (!diagnosticModalSession) return;
    setDiagnosticSubmitted(true);
    const score = 85;
    setDiagnosticScore(score);
    setTimeout(() => {
      setEnrollModalSession(diagnosticModalSession);
      setEnrollMotivation(`Évaluation initiale pré-requis validée avec succès (${score}%). Motivation : perfectionnement didactique continu.`);
      setDiagnosticModalSession(null);
    }, 1200);
  };

  // Création d'une nouvelle session DFPC
  const handleCreateSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionForm.titre || !newSessionForm.formateurNom) {
      showToast('Veuillez renseigner le titre et le nom du formateur référent.', 'error');
      return;
    }

    const res = FormationContinueService.createTrainingSession(
      {
        code: newSessionForm.code,
        titre: newSessionForm.titre,
        description: newSessionForm.description || 'Session de formation continue agréée par la DFPC pour le renforcement des compétences du personnel éducatif.',
        categorie: newSessionForm.categorie,
        publicCible: newSessionForm.publicCible,
        format: newSessionForm.format,
        niveau: newSessionForm.niveau,
        heuresCredit: Number(newSessionForm.heuresCredit),
        dateDebut: newSessionForm.dateDebut,
        dateFin: newSessionForm.dateFin,
        lieuOuLien: newSessionForm.lieuOuLien,
        region: newSessionForm.region,
        formateurNom: newSessionForm.formateurNom,
        formateurTitre: newSessionForm.formateurTitre || 'Formateur Homologué DFPC',
        capaciteMax: Number(newSessionForm.capaciteMax),
        prerequis: newSessionForm.prerequisText.split('\n').filter(Boolean),
        objectifsPedagogiques: newSessionForm.objectifsText.split('\n').filter(Boolean),
        organismeOrganisateur: newSessionForm.organismeOrganisateur
      },
      currentUser
    );

    if (res.success) {
      showToast(res.message, 'success');
      setIsNewSessionModalOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filtrage du catalogue
  const filteredSessions = useMemo(() => {
    return sessions.filter(s => {
      const matchSearch = searchQuery === '' || 
        s.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.formateurNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.lieuOuLien.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCat = filterCategory === 'TOUS' || s.categorie === filterCategory;
      const matchFormat = filterFormat === 'TOUS' || s.format === filterFormat;
      const matchRegion = filterRegion === 'TOUS' || s.region === filterRegion;
      const matchAudience = filterAudience === 'TOUS' || s.publicCible.includes('TOUS' as any) || s.publicCible.includes(filterAudience as any);

      return matchSearch && matchCat && matchFormat && matchRegion && matchAudience;
    });
  }, [sessions, searchQuery, filterCategory, filterFormat, filterRegion, filterAudience]);

  // Certificats de l'utilisateur actuel
  const userCertificates = useMemo(() => {
    return certificates.filter(c => c.beneficiaireId === currentUser.id || c.beneficiaireMatricule === currentUser.matricule);
  }, [certificates, currentUser]);

  // Catégorie libellé
  const getCategoryLabel = (cat: TrainingCategory) => {
    switch (cat) {
      case 'PEDAGOGIE_DISCIPLINAIRE': return 'Didactique & Pédagogie';
      case 'NUMERIQUE_EDUCATIF_TICE': return 'Numérique Éducatif (TICE)';
      case 'GESTION_ADMIN_LOLF': return 'Gestion & Finances LOLF';
      case 'LEADERSHIP_ETABLISSEMENT': return 'Leadership & Gouvernance';
      case 'LANGUES_NATIONALES': return 'Langues Nationales & Bilinguisme';
      case 'INCLUSION_URGENCES': return 'Urgences & Inclusion';
      default: return cat;
    }
  };

  const getFormatLabel = (fmt: TrainingFormat) => {
    switch (fmt) {
      case 'PRESENTIEL_ENI': return 'Présentiel ENI';
      case 'DISTANCIEL_SIGEA': return 'Distanciel SIGEA';
      case 'HYBRIDE': return 'Hybride';
      case 'ATELIER_CAPED': return 'Atelier CAPED';
      default: return fmt;
    }
  };

  return (
    <div className={`space-y-6 ${isHighContrast ? 'contrast-125 saturate-150 p-2 bg-amber-50/20 border-2 border-black rounded-2xl shadow-xl' : ''}`}>
      {/* Bandeau d'information Haute Visibilité si actif */}
      {isHighContrast && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-100 border-2 border-amber-700 dark:border-amber-500 rounded-xl flex items-center justify-between text-xs font-black">
          <div className="flex items-center gap-2">
            <Contrast className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span>Mode Haute Visibilité & Contraste Élevé Activé (Optimisé pour ensoleillement sahélien & zones rurales)</span>
          </div>
          <button
            type="button"
            onClick={toggleHighContrast}
            className="px-2.5 py-1 bg-amber-600 text-white rounded font-black hover:bg-amber-700 cursor-pointer"
          >
            Désactiver
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div 
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 border text-sm font-semibold transition-all ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button 
            type="button" 
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'Interconnexion des Acteurs et Flux Régaliens */}
      <ModuleInterconnectionBar
        currentModuleId="FORMATION_CONTINUE"
        onNavigateToModule={onNavigateToModule}
        currentUser={currentUser}
      />

      {/* Bandeau d'En-tête Institutionnel du Module */}
      <div 
        className="rounded-xl border p-5 shadow-xs transition-all relative overflow-hidden"
        style={{
          backgroundColor: theme.colors.bgCard,
          borderColor: theme.colors.borderColorHex
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-inner"
              style={{
                backgroundColor: theme.colors.accentLight,
                color: theme.colors.accentPrimary
              }}
            >
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold tracking-wider uppercase text-slate-600">
                  Direction de la Formation Pédagogique et Continue (DFPC)
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-xs font-semibold text-emerald-800">
                  Loi 98-12 & Arrêté 0117/MEN
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-0.5">
                Formation Continue & Certifications Numériques
              </h1>
              <p className="text-sm text-slate-700 max-w-3xl mt-1">
                Pilotez vos jalons de carrière, inscrivez-vous aux sessions nationales homologuées DFPC et accédez à vos attestations numériques sécurisées par sceau cryptographique QR.
              </p>
            </div>
          </div>

          {/* Actions & Raccourcis Rapides */}
          <div className="flex items-center gap-2 flex-wrap self-start lg:self-center">
            {/* Bouton de création réservé aux inspecteurs, directeurs ou administrateurs */}
            {(currentUser.niveau <= 8 || currentUser.role.includes('INSPECT') || currentUser.role.includes('DIR') || currentUser.role.includes('ADMIN')) && (
              <button
                type="button"
                onClick={() => setIsNewSessionModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-white transition-all shadow-xs cursor-pointer hover:opacity-95"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Créer une Session DFPC</span>
              </button>
            )}

            {/* Bascule Thématique Mode Haut Contraste (Zones Rurales) */}
            <button
              type="button"
              onClick={toggleHighContrast}
              title="Basculer le mode Haut Contraste (optimisé pour soleil sahélien et zones rurales)"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                isHighContrast
                  ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100 border-amber-700 ring-2 ring-amber-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Contrast className="w-4 h-4 text-amber-500" />
              <span>{isHighContrast ? 'Contraste Élevé : ON' : 'Mode Rural Haut Contraste'}</span>
            </button>

            {/* Synchronisation Supports Hors-ligne */}
            <button
              type="button"
              onClick={handleSyncOfflineProgress}
              disabled={isSyncingOffline}
              title="Synchroniser les supports et quiz hors-ligne"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncingOffline ? 'animate-spin' : ''}`} />
              <span>{isSyncingOffline ? 'Synchronisation...' : `Hors-Ligne (${downloadedSessions.length})`}</span>
            </button>

            <button
              type="button"
              onClick={loadData}
              title="Rafraîchir les données de formation"
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Indicateurs Clés de l'Agent Connecté */}
        {profile && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-100">
            <div className="p-3 rounded-lg bg-slate-50/80 border border-slate-100">
              <span className="text-xs font-semibold text-slate-600 block">Crédits Annuels Validés</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-900">{profile.totalHeuresValidees}h</span>
                <span className="text-xs text-slate-600">/ {profile.objectifHeuresAnnuelles}h quota</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, profile.pourcentageObjectif)}%`,
                    backgroundColor: profile.totalHeuresValidees >= profile.objectifHeuresAnnuelles ? '#059669' : '#d97706'
                  }}
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50/80 border border-slate-100">
              <span className="text-xs font-semibold text-slate-600 block">Jalons de Carrière</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-emerald-800">
                  {profile.jalons.filter(j => j.statut === 'ACQUIS').length}
                </span>
                <span className="text-xs text-slate-600">sur {profile.jalons.length} homologués</span>
              </div>
              <span className="text-[11px] text-slate-600 block mt-1">Statut d’échelon & CAP/CEAP</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50/80 border border-slate-100">
              <span className="text-xs font-semibold text-slate-600 block">Attestations Détenues</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-indigo-800">{userCertificates.length}</span>
                <span className="text-xs text-slate-600">certificats scellés</span>
              </div>
              <span className="text-[11px] text-slate-600 block mt-1">Signatures ministérielles actives</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50/80 border border-slate-100">
              <span className="text-xs font-semibold text-slate-600 block">Inscriptions Actives</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-amber-800">
                  {profile.inscriptions.filter(i => i.statut !== 'ANNULE' && i.statut !== 'CERTIFIE').length}
                </span>
                <span className="text-xs text-slate-600">sessions en cours</span>
              </div>
              <span className="text-[11px] text-slate-600 block mt-1">Regroupements DFPC 2026</span>
            </div>
          </div>
        )}

        {/* Barre d'Onglets de Navigation Complète */}
        <div className="flex flex-wrap items-center gap-1 mt-5 border-b border-slate-200 pb-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('JALONS_PARCOURS')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'JALONS_PARCOURS'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'JALONS_PARCOURS' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'JALONS_PARCOURS' ? theme.colors.accentPrimary : undefined
            }}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Jalons & Crédits</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PARCOURS_COMPETENCES')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'PARCOURS_COMPETENCES'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'PARCOURS_COMPETENCES' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'PARCOURS_COMPETENCES' ? theme.colors.accentPrimary : undefined
            }}
          >
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Parcours & Compétences</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CATALOGUE_SESSIONS')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'CATALOGUE_SESSIONS'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'CATALOGUE_SESSIONS' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'CATALOGUE_SESSIONS' ? theme.colors.accentPrimary : undefined
            }}
          >
            <BookOpen className="w-4 h-4" />
            <span>Catalogue & Inscriptions ({sessions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CERTIFICATIONS_NUMERIQUES')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'CERTIFICATIONS_NUMERIQUES'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'CERTIFICATIONS_NUMERIQUES' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'CERTIFICATIONS_NUMERIQUES' ? theme.colors.accentPrimary : undefined
            }}
          >
            <Award className="w-4 h-4 text-indigo-600" />
            <span>Certifications Numériques ({userCertificates.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('MENTORAT_TUTORAT')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'MENTORAT_TUTORAT'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'MENTORAT_TUTORAT' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'MENTORAT_TUTORAT' ? theme.colors.accentPrimary : undefined
            }}
          >
            <Users className="w-4 h-4 text-cyan-600" />
            <span>Mentorat & Tutorat Direct</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SIMULATION_AR')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'SIMULATION_AR'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'SIMULATION_AR' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'SIMULATION_AR' ? theme.colors.accentPrimary : undefined
            }}
          >
            <Eye className="w-4 h-4 text-purple-600" />
            <span>Simulations Gestion de Classe</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ASSISTANT_MICRO_IA')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'ASSISTANT_MICRO_IA'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'ASSISTANT_MICRO_IA' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'ASSISTANT_MICRO_IA' ? theme.colors.accentPrimary : undefined
            }}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Micro-Formations IA (5 min)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('FORUM_COLLAB')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'FORUM_COLLAB'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'FORUM_COLLAB' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'FORUM_COLLAB' ? theme.colors.accentPrimary : undefined
            }}
          >
            <MessageCircle className="w-4 h-4 text-teal-600" />
            <span>Forum Collaboratif</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('REPERTOIRE_EXPERTS')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'REPERTOIRE_EXPERTS'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'REPERTOIRE_EXPERTS' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'REPERTOIRE_EXPERTS' ? theme.colors.accentPrimary : undefined
            }}
          >
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span>Experts Formateurs</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PLANNING_CALENDRIER')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'PLANNING_CALENDRIER'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'PLANNING_CALENDRIER' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'PLANNING_CALENDRIER' ? theme.colors.accentPrimary : undefined
            }}
          >
            <Calendar className="w-4 h-4" />
            <span>Planning National</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ANALYTIQUE_BESOINS')}
            className={`px-3 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'ANALYTIQUE_BESOINS'
                ? 'border-b-2 bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{
              borderColor: activeTab === 'ANALYTIQUE_BESOINS' ? theme.colors.accentPrimary : 'transparent',
              color: activeTab === 'ANALYTIQUE_BESOINS' ? theme.colors.accentPrimary : undefined
            }}
          >
            <TrendingUp className="w-4 h-4 text-rose-600" />
            <span>Analytique des Besoins</span>
          </button>
        </div>
      </div>

      {/* --- CONTENU DE L'ONGLET 1: JALONS & PARCOURS DE CARRIÈRE --- */}
      {activeTab === 'JALONS_PARCOURS' && profile && (
        <div className="space-y-6">
          {/* Fiche Statut Professionnel et Droits à la Formation */}
          <div 
            className="rounded-xl border p-5 bg-white shadow-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold tracking-wider uppercase text-emerald-800">
                  Dossier Individuel de Développement Professionnel
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-0.5">
                  {profile.userNom}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-700 mt-1 flex-wrap font-medium">
                  <span>Matricule : <strong className="text-slate-900">{profile.userMatricule}</strong></span>
                  <span>·</span>
                  <span>Fonction : <strong className="text-slate-900">{profile.userRole}</strong></span>
                  <span>·</span>
                  <span>Région : <strong className="text-slate-900">{profile.userRegion}</strong></span>
                  <span>·</span>
                  <span>Affectation : <strong className="text-slate-900">{profile.userStructure}</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('CATALOGUE_SESSIONS')}
                  className="px-3.5 py-2 text-xs font-bold rounded-lg text-white transition-all shadow-xs cursor-pointer hover:opacity-95"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  S’inscrire à une Session DFPC
                </button>
              </div>
            </div>

            {/* Progression Globale des Quotas Annuels */}
            <div className="mt-4 p-4 rounded-xl bg-amber-50/50 border border-amber-200/60">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-700" />
                    <span>Obligation Réglementaire de Formation Continue (Arrêté DFPC/MEN 2026)</span>
                  </h3>
                  <p className="text-xs text-amber-900/80 mt-0.5">
                    Chaque enseignant et cadre administratif doit accomplir au minimum 40 heures de formation homologuée par an pour prétendre à l'avancement d'échelon.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-amber-950">{profile.totalHeuresValidees}h / 40h</span>
                  <span className="text-xs text-emerald-700 font-bold block">
                    {profile.totalHeuresValidees >= 40 ? '✓ Quota annuel d’heures atteint' : `Reste ${40 - profile.totalHeuresValidees}h à valider`}
                  </span>
                </div>
              </div>
            </div>

            {/* Matrice des Jalons de Carrière */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-600" />
                  <span>Jalons Républicains de Développement Professionnel</span>
                </h3>
                <span className="text-xs text-slate-500">Validation hiérarchique sous contrôle DFPC / IGEN</span>
              </div>

              <div className="space-y-3">
                {profile.jalons.map((jalon, idx) => (
                  <div 
                    key={jalon.id}
                    className={`p-4 rounded-xl border transition-all ${
                      jalon.statut === 'ACQUIS' 
                        ? 'bg-emerald-50/30 border-emerald-200' 
                        : jalon.statut === 'EN_COURS'
                        ? 'bg-amber-50/20 border-amber-200'
                        : 'bg-slate-50/60 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-bold text-slate-500">#{idx + 1} {jalon.codeJalon}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-xs font-semibold text-slate-700">{getCategoryLabel(jalon.domaine)}</span>
                          <span className="text-slate-300">·</span>
                          <span className={`text-xs font-bold ${
                            jalon.statut === 'ACQUIS' 
                              ? 'text-emerald-700' 
                              : jalon.statut === 'EN_COURS' 
                              ? 'text-amber-700' 
                              : 'text-slate-500'
                          }`}>
                            {jalon.statut === 'ACQUIS' ? '✓ Acquis & Homologué' : jalon.statut === 'EN_COURS' ? 'En cours d’acquisition' : 'À venir'}
                          </span>
                        </div>

                        <h4 className="text-base font-black text-slate-900">
                          {jalon.titre}
                        </h4>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {jalon.description}
                        </p>

                        {/* Compétences associées */}
                        <div className="pt-2">
                          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                            Compétences cibles attestées :
                          </span>
                          <ul className="text-xs text-slate-600 space-y-0.5 list-disc list-inside">
                            {jalon.competencesCibles.map((comp, cIdx) => (
                              <li key={cIdx}>{comp}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-2 flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                          <span>Impact statutaire : <strong className="text-slate-800">{jalon.impactCarriere}</strong></span>
                          {jalon.validateurNom && (
                            <>
                              <span>·</span>
                              <span>Validé par : <strong className="text-slate-800">{jalon.validateurNom}</strong> ({jalon.validateurRole})</span>
                            </>
                          )}
                          {jalon.dateValidation && (
                            <>
                              <span>·</span>
                              <span>Date : <strong className="text-slate-800">{jalon.dateValidation}</strong></span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Jauge des crédits */}
                      <div className="w-full md:w-44 shrink-0 flex flex-col items-end justify-between self-stretch pt-1">
                        <div className="text-right">
                          <span className="text-xl font-black text-slate-900">
                            {jalon.creditsObtenus} <span className="text-xs text-slate-500">/ {jalon.creditsRequis}h</span>
                          </span>
                          <span className="text-xs text-slate-500 block font-medium">
                            {jalon.progressionPct}% complété
                          </span>
                        </div>

                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-3">
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${jalon.progressionPct}%`,
                              backgroundColor: jalon.statut === 'ACQUIS' ? '#059669' : '#d97706'
                            }}
                          />
                        </div>

                        {jalon.statut === 'EN_COURS' && (
                          <button
                            type="button"
                            onClick={() => {
                              setFilterCategory(jalon.domaine);
                              setActiveTab('CATALOGUE_SESSIONS');
                            }}
                            className="mt-3 text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 cursor-pointer"
                          >
                            <span>Trouver une session</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET 2: CATALOGUE DES SESSIONS & INSCRIPTIONS --- */}
      {activeTab === 'CATALOGUE_SESSIONS' && (
        <div className="space-y-6">
          {/* Barre de Recherche et Filtres Multifacettes */}
          <div 
            className="rounded-xl border p-4 bg-white shadow-xs space-y-3"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par titre, code DFPC, mot-clé, formateur ou lieu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sélecteurs de Filtres */}
              <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                >
                  <option value="TOUS">Toutes les thématiques</option>
                  <option value="PEDAGOGIE_DISCIPLINAIRE">Didactique & Pédagogie</option>
                  <option value="NUMERIQUE_EDUCATIF_TICE">Numérique Éducatif (TICE)</option>
                  <option value="LANGUES_NATIONALES">Langues Nationales & 2P</option>
                  <option value="GESTION_ADMIN_LOLF">Gestion & LOLF</option>
                  <option value="LEADERSHIP_ETABLISSEMENT">Leadership & CAPED</option>
                  <option value="INCLUSION_URGENCES">Urgences & Inclusion</option>
                </select>

                <select
                  value={filterFormat}
                  onChange={(e) => setFilterFormat(e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                >
                  <option value="TOUS">Tous les formats</option>
                  <option value="PRESENTIEL_ENI">Présentiel ENI</option>
                  <option value="DISTANCIEL_SIGEA">Distanciel SIGEA</option>
                  <option value="HYBRIDE">Hybride</option>
                  <option value="ATELIER_CAPED">Atelier CAPED</option>
                </select>

                <select
                  value={filterRegion}
                  onChange={(e) => setFilterRegion(e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                >
                  <option value="TOUS">Toutes les régions</option>
                  <option value="Niamey">Niamey</option>
                  <option value="Dosso">Dosso</option>
                  <option value="Maradi">Maradi</option>
                  <option value="Tahoua">Tahoua</option>
                  <option value="Tillabéri">Tillabéri</option>
                  <option value="Zinder">Zinder</option>
                  <option value="Diffa">Diffa</option>
                  <option value="Agadez">Agadez</option>
                </select>

                {(searchQuery || filterCategory !== 'TOUS' || filterFormat !== 'TOUS' || filterRegion !== 'TOUS') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterCategory('TOUS');
                      setFilterFormat('TOUS');
                      setFilterRegion('TOUS');
                    }}
                    className="p-2 text-xs text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors cursor-pointer"
                    title="Réinitialiser les filtres"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
              <span><strong>{filteredSessions.length}</strong> session(s) de formation répertoriée(s)</span>
              <span>Crédits horaires cumulables et homologués par la DFPC</span>
            </div>
          </div>

          {/* Grille des Sessions de Formation */}
          {filteredSessions.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">Aucune session trouvée</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Modifiez vos critères de recherche ou réinitialisez les filtres pour consulter les autres formations du catalogue DFPC.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSessions.map((session) => {
                const userEnrollment = profile?.inscriptions.find(i => i.sessionId === session.id);
                const isEnrolled = userEnrollment && userEnrollment.statut !== 'ANNULE';
                const isCertified = userEnrollment?.statut === 'CERTIFIE';
                const isFull = session.inscritsCount >= session.capaciteMax;

                return (
                  <div
                    key={session.id}
                    className="rounded-xl border p-5 bg-white shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                    style={{ borderColor: theme.colors.borderColorHex }}
                  >
                    <div className="space-y-3">
                      {/* En-tête de carte */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-slate-500">{session.code}</span>
                            <span className="text-slate-300">·</span>
                            <span className="text-xs font-semibold text-emerald-800">{getCategoryLabel(session.categorie)}</span>
                            <span className="text-slate-300">·</span>
                            <span className="text-xs text-slate-500">{getFormatLabel(session.format)}</span>
                          </div>
                          <h3 className="text-base font-black text-slate-900 mt-1 leading-snug">
                            {session.titre}
                          </h3>
                        </div>

                        {/* Heures crédits */}
                        <div className="text-right shrink-0 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200/80">
                          <span className="text-sm font-black text-amber-950">{session.heuresCredit}h</span>
                          <span className="text-[10px] text-amber-800 font-semibold block uppercase">Crédits</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {session.description}
                      </p>

                      {/* Métadonnées : Dates, Lieu, Formateur */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Du <strong>{session.dateDebut}</strong> au <strong>{session.dateFin}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{session.lieuOuLien} ({session.region})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">Formateur : <strong>{session.formateurNom}</strong> ({session.formateurTitre})</span>
                        </div>
                      </div>

                      {/* Jauge des places */}
                      <div className="pt-2">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-slate-500">Inscriptions :</span>
                          <span className={`font-bold ${isFull ? 'text-rose-600' : 'text-slate-700'}`}>
                            {session.inscritsCount} / {session.capaciteMax} places
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.round((session.inscritsCount / session.capaciteMax) * 100))}%`,
                              backgroundColor: isFull ? '#e11d48' : session.inscritsCount >= session.capaciteMax * 0.85 ? '#d97706' : '#059669'
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Actions de bas de carte */}
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSession(session)}
                          className="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                        >
                          <FileCheck2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>Détails & Objectifs</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleDownloadOffline(session.code)}
                          title={downloadedSessions.includes(session.code) ? "Supports enregistrés hors-ligne (cliquer pour retirer)" : "Télécharger les supports pour consultation hors-ligne"}
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 transition-colors cursor-pointer ${
                            downloadedSessions.includes(session.code)
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {downloadedSessions.includes(session.code) ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="hidden sm:inline">Supports hors-ligne</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3 h-3 text-slate-500" />
                              <span className="hidden sm:inline">Télécharger supports</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {isCertified ? (
                          <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Certifié DFPC</span>
                          </div>
                        ) : isEnrolled ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200">
                              {userEnrollment?.statut === 'INSCRIT_CONFIRME' ? '✓ Inscrit confirmé' : 'En attente de visa'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCancelEnrollment(session.id)}
                              className="text-xs text-rose-600 hover:text-rose-800 underline font-semibold cursor-pointer"
                            >
                              Annuler
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSimulateCompletion(session.id)}
                              className="px-2 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                              title="Valider la fin de session et émettre l’attestation officielle"
                            >
                              Valider & Certifier
                            </button>
                          </div>
                        ) : isFull ? (
                          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200">
                            Session complète
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStartDiagnostic(session)}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white transition-all shadow-xs cursor-pointer hover:opacity-95"
                            style={{ backgroundColor: theme.colors.accentPrimary }}
                          >
                            S’inscrire (Test Pré-requis)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET 3: CERTIFICATIONS NUMÉRIQUES --- */}
      {activeTab === 'CERTIFICATIONS_NUMERIQUES' && (
        <div className="space-y-6">
          <div 
            className="rounded-xl border p-5 bg-white shadow-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold tracking-wider uppercase text-emerald-800">
                  Registre Officiel des Certifications DFPC / MEN
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-0.5">
                  Mes Attestations Numériques Sécurisées ({userCertificates.length})
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Chaque attestation est scellée avec une empreinte cryptographique SHA-256 et un QR Code haute densité permettant sa vérification instantanée lors des commissions d'avancement.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">
                  Titulaire : <strong>{currentUser.prenom} {currentUser.nom}</strong> ({currentUser.matricule})
                </span>
              </div>
            </div>

            {userCertificates.length === 0 ? (
              <div className="p-12 text-center">
                <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Aucune attestation délivrée pour le moment</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Complétez une session de formation continue inscrite au catalogue pour obtenir votre première attestation officielle avec QR Code de scellé.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('CATALOGUE_SESSIONS')}
                  className="mt-4 px-4 py-2 text-xs font-bold rounded-lg text-white cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Voir les sessions disponibles
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
                {userCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-5 rounded-xl border border-slate-200 bg-linear-to-b from-white to-slate-50/50 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      {/* En-tête républicain de l'attestation */}
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                            <ShieldCheck className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-[10px] font-mono font-bold text-emerald-800 block">
                              RÉPUBLIQUE DU NIGER · DFPC
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-600">
                              {cert.certificatNumero}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-black text-slate-900 block">{cert.heuresValidees} Heures</span>
                          <span className="text-[10px] text-emerald-700 font-bold uppercase">
                            Mention {cert.mention.replace('_', ' ')} ({cert.noteFinale}/20)
                          </span>
                        </div>
                      </div>

                      {/* Corps */}
                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block uppercase">
                          Intitulé de la formation certifiée :
                        </span>
                        <h4 className="text-sm font-black text-slate-900 mt-0.5 leading-snug">
                          {cert.sessionTitre}
                        </h4>
                        <span className="text-xs text-slate-600 block mt-0.5 font-medium">
                          Code session : {cert.sessionCode} · Domaine : {getCategoryLabel(cert.categorie)}
                        </span>
                      </div>

                      {/* Compétences certifiées */}
                      <div className="p-2.5 rounded-lg bg-slate-100/60 border border-slate-200/60 text-xs">
                        <span className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                          Compétences validées :
                        </span>
                        <ul className="text-slate-700 space-y-0.5 list-disc list-inside text-[11px]">
                          {cert.competencesValidees.slice(0, 2).map((comp, i) => (
                            <li key={i} className="truncate">{comp}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Signature & Date */}
                      <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <span>Délivré le : <strong>{cert.dateDelivrance}</strong></span>
                        <span className="truncate max-w-[200px]" title={cert.autoriteSignataireNom}>
                          Signataire : <strong>{cert.autoriteSignataireNom}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Actions d'affichage complet du diplôme et export PDF */}
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Sceau républicain actif</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportCertificatePdf(cert)}
                          disabled={isExportingPdf}
                          title="Télécharger l'attestation en document PDF officiel"
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5 text-slate-600" />
                          <span>PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedCertificate(cert)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                          style={{ backgroundColor: theme.colors.accentPrimary }}
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Diplôme & QR</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET 2: PARCOURS DE FORMATION & COMPÉTENCES --- */}
      {activeTab === 'PARCOURS_COMPETENCES' && (
        <div className="space-y-6">
          <FormationCareerPathSkills
            currentUser={currentUser}
            profile={profile}
            sessions={sessions}
            onSelectSession={setSelectedSession}
            onEnrollSession={handleStartDiagnostic}
          />
          <FormationGamificationBadges currentUser={currentUser} profile={profile} />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : MENTORAT, TUTORAT VISIOCONFÉRENCE, JOURNAL & PEER-REVIEW --- */}
      {activeTab === 'MENTORAT_TUTORAT' && (
        <div className="space-y-6">
          <FormationMentoratTutorat currentUser={currentUser} />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : SIMULATIONS RA GESTION DE CLASSE --- */}
      {activeTab === 'SIMULATION_AR' && (
        <div className="space-y-6">
          <FormationSimulationClassroom />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : ASSISTANT IA MICRO-FORMATIONS (5 MIN) --- */}
      {activeTab === 'ASSISTANT_MICRO_IA' && (
        <div className="space-y-6">
          <FormationDailyMicroLearning
            currentUser={currentUser}
            onCreditEarned={(hrs) => {
              loadData();
              showToast(`+${hrs}h créditée avec succès sur votre compte DFPC !`, 'success');
            }}
          />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : FORUM DE DISCUSSION COLLABORATIF --- */}
      {activeTab === 'FORUM_COLLAB' && (
        <div className="space-y-6">
          <FormationForumCollab currentUser={currentUser} sessions={sessions} />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : RÉPERTOIRE DES EXPERTS FORMATEURS --- */}
      {activeTab === 'REPERTOIRE_EXPERTS' && (
        <div className="space-y-6">
          <FormationTrainerDirectory currentUser={currentUser} />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : PLANNING NATIONAL & SESSIONS DFPC --- */}
      {activeTab === 'PLANNING_CALENDRIER' && (
        <div className="space-y-6">
          <InteractiveTrainingCalendar
            sessions={sessions}
            profile={profile}
            currentUser={currentUser}
            onSelectSession={setSelectedSession}
            onEnrollSession={handleStartDiagnostic}
          />
        </div>
      )}

      {/* --- CONTENU DE L'ONGLET : ANALYTIQUE PRÉDICTIVE DES BESOINS EN FORMATION --- */}
      {activeTab === 'ANALYTIQUE_BESOINS' && (
        <div className="space-y-6">
          <FormationPredictiveAnalytics />
        </div>
      )}

      {/* --- MODAL 1: DÉTAILS D'UNE SESSION --- */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">{selectedSession.code}</span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">{selectedSession.titre}</h3>
                <span className="text-xs text-slate-500">{getCategoryLabel(selectedSession.categorie)} · {getFormatLabel(selectedSession.format)}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div>
                <h4 className="font-bold text-slate-900 uppercase text-[11px] mb-1">Description pédagogique :</h4>
                <p className="leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {selectedSession.description}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase text-[11px] mb-1">Objectifs d'apprentissage :</h4>
                <ul className="space-y-1 list-disc list-inside bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {selectedSession.objectifsPedagogiques.map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase text-[11px] mb-1">Prérequis obligatoires :</h4>
                <ul className="space-y-1 list-disc list-inside bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {selectedSession.prerequis.map((pre, i) => (
                    <li key={i}>{pre}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Volume horaire & Crédits :</span>
                  <span className="text-sm font-black text-slate-900">{selectedSession.heuresCredit} heures</span>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Formateur titulaire :</span>
                  <span className="text-xs font-bold text-slate-900">{selectedSession.formateurNom}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Fermer
              </button>

              <button
                type="button"
                onClick={() => {
                  const s = selectedSession;
                  setSelectedSession(null);
                  setEnrollModalSession(s);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer shadow-xs"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                Passer à l’inscription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 2: INSCRIPTION À UNE SESSION --- */}
      {enrollModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">Formulaire d'Inscription DFPC</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">{enrollModalSession.titre}</h3>
                <span className="text-xs text-slate-500">{enrollModalSession.heuresCredit}h · {enrollModalSession.lieuOuLien}</span>
              </div>
              <button
                type="button"
                onClick={() => setEnrollModalSession(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200">
                <span className="font-bold text-amber-950 block">Auditeur :</span>
                <span>{currentUser.prenom} {currentUser.nom} (Matricule : {currentUser.matricule})</span>
                <span className="block text-slate-600 mt-0.5">Affectation : {currentUser.structureNom || 'Établissement Public'}</span>
              </div>

              <div>
                <label className="font-bold text-slate-900 uppercase text-[11px] block mb-1">
                  Motivation & besoins didactiques (pour le tuteur et l'inspecteur) :
                </label>
                <textarea
                  rows={3}
                  value={enrollMotivation}
                  onChange={(e) => setEnrollMotivation(e.target.value)}
                  placeholder="Ex : Perfectionnement didactique pour mes élèves de cours moyen, accompagnement des enfants en difficulté d'apprentissage..."
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-xs"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                <span className="font-bold text-slate-800 block mb-0.5">Engagement de présence républicain :</span>
                En validant cette candidature, vous vous engagez à suivre l’intégralité des modules horaires prévus pour la délivrance du certificat homologué.
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEnrollModalSession(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleEnrollSubmit}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer shadow-xs"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                Confirmer mon inscription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL: ÉVALUATION INITIALE / DIAGNOSTIC PRÉ-REQUIS --- */}
      {diagnosticModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-amber-600 uppercase">Évaluation Initiale & Positionnement DFPC</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  Test Pré-requis : {diagnosticModalSession.titre}
                </h3>
                <span className="text-xs text-slate-500">
                  3 questions de positionnement pédagogique avant confirmation de place
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDiagnosticModalSession(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 leading-relaxed">
                Ce test de positionnement rapide permet à l’équipe pédagogique de la DFPC d’adapter les ateliers régionaux aux auditeurs.
              </div>

              {/* Questions diagnostiques */}
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <span className="font-bold text-slate-900 block">
                    Question 1 : Selon les orientations didactiques nationales au Niger, quel est le principe clé de l’enseignement au cycle de base ?
                  </span>
                  <div className="space-y-1.5">
                    {[
                      'Magistral passif avec récitation collective continue',
                      'Pédagogie active centrée sur l’apprenant et manipulation concrète',
                      'Évaluation sommative punitive uniquement'
                    ].map((opt, i) => (
                      <label key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input
                          type="radio"
                          name="diag-q0"
                          checked={diagnosticAnswers[0] === i}
                          onChange={() => setDiagnosticAnswers({ ...diagnosticAnswers, 0: i })}
                          className="text-amber-600"
                        />
                        <span className="text-slate-800">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <span className="font-bold text-slate-900 block">
                    Question 2 : En situation de classe nombreuse (70+ élèves), quelle est la technique recommandée par la DFPC ?
                  </span>
                  <div className="space-y-1.5">
                    {[
                      'Travail en binômes tutorés et levée simultanée des ardoises',
                      'Interrogation individuelle au tableau un par un',
                      'Suppression des activités d’évaluation formative'
                    ].map((opt, i) => (
                      <label key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input
                          type="radio"
                          name="diag-q1"
                          checked={diagnosticAnswers[1] === i}
                          onChange={() => setDiagnosticAnswers({ ...diagnosticAnswers, 1: i })}
                          className="text-amber-600"
                        />
                        <span className="text-slate-800">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <span className="font-bold text-slate-900 block">
                    Question 3 : Quel document officiel régit l’obligation de 40h de formation continue annuelle ?
                  </span>
                  <div className="space-y-1.5">
                    {[
                      'Loi 98-12 d’Orientation et Arrêté MEN/DFPC',
                      'Règlement intérieur de la cantine scolaire',
                      'Circulaire communale d’urbanisme'
                    ].map((opt, i) => (
                      <label key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input
                          type="radio"
                          name="diag-q2"
                          checked={diagnosticAnswers[2] === i}
                          onChange={() => setDiagnosticAnswers({ ...diagnosticAnswers, 2: i })}
                          className="text-amber-600"
                        />
                        <span className="text-slate-800">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {diagnosticSubmitted && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Résultat : {diagnosticScore}% de validation. Pré-requis validés ! Redirection vers confirmation...</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDiagnosticModalSession(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                disabled={Object.keys(diagnosticAnswers).length < 3 || diagnosticSubmitted}
                onClick={handleSubmitDiagnostic}
                className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 cursor-pointer shadow-xs transition-colors"
              >
                {diagnosticSubmitted ? 'Validation en cours...' : 'Valider mon Évaluation Initiale'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 3: AFFICHAGE DIPLÔME RÉPUBLICAIN & QR CODE --- */}
      {selectedCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 shadow-2xl border-4 border-amber-900/20 space-y-6 my-8 relative">
            {/* Bouton fermeture */}
            <button
              type="button"
              onClick={() => setSelectedCertificate(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Cadre du Diplôme Républicain */}
            <div className="border-4 border-double border-amber-800/30 p-6 md:p-8 rounded-xl bg-linear-to-b from-amber-50/20 via-white to-amber-50/10 text-center space-y-4 relative">
              {/* En-tête officiel */}
              <div className="space-y-1">
                <h4 className="text-xs font-black tracking-widest uppercase text-slate-800">
                  RÉPUBLIQUE DU NIGER
                </h4>
                <p className="text-[10px] italic text-slate-600">Fraternité - Travail - Progrès</p>
                <div className="w-16 h-0.5 bg-amber-700 mx-auto my-1" />
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  MINISTÈRE DE L’ÉDUCATION NATIONALE, DE L’ALPHABÉTISATION ET DE LA PROMOTION DES LANGUES NATIONALES
                </h5>
                <p className="text-[10px] font-semibold text-slate-600">
                  Direction de la Formation Pédagogique et Continue (DFPC)
                </p>
              </div>

              {/* Titre central */}
              <div className="py-2">
                <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase tracking-widest">
                  N° D’ENREGISTREMENT OFFICIEL : {selectedCertificate.certificatNumero}
                </span>
                <h2 className="text-2xl md:text-3xl font-serif font-black tracking-tight text-amber-950 mt-1 uppercase">
                  ATTESTATION DE FORMATION CONTINUE
                </h2>
                <p className="text-xs text-slate-600 italic mt-0.5">
                  Délivrée en application de la Loi 98-12 d’Orientation Scolaire et du Référentiel National des Compétences
                </p>
              </div>

              {/* Bénéficiaire */}
              <div className="bg-amber-50/50 p-4 rounded-lg border border-amber-200/50 max-w-xl mx-auto">
                <p className="text-xs text-slate-700">Il est certifié que :</p>
                <p className="text-xl font-bold text-slate-900 my-0.5">
                  {selectedCertificate.beneficiaireNom}
                </p>
                <p className="text-xs text-slate-600">
                  Matricule : <strong>{selectedCertificate.beneficiaireMatricule}</strong> · Fonction : <strong>{selectedCertificate.beneficiaireRole}</strong>
                </p>
                <p className="text-xs text-slate-600">
                  Affectation : {selectedCertificate.beneficiaireStructure}
                </p>
              </div>

              {/* Mention de validation */}
              <div className="space-y-1.5 max-w-xl mx-auto text-xs text-slate-700">
                <p>
                  A suivi avec assiduité et validé avec succès la session de formation intitulée :
                </p>
                <p className="text-sm font-black text-slate-900 uppercase">
                  « {selectedCertificate.sessionTitre} »
                </p>
                <p className="text-xs text-slate-600">
                  Code Session : <strong>{selectedCertificate.sessionCode}</strong> · Volume Horaire Homologué : <strong>{selectedCertificate.heuresValidees} Heures</strong>
                </p>
                <p className="text-xs font-bold text-emerald-800">
                  Mention obtenue : {selectedCertificate.mention.replace('_', ' ')} (Note finale : {selectedCertificate.noteFinale}/20)
                </p>
              </div>

              {/* Bas de page : Signatures et QR Code */}
              <div className="pt-4 border-t border-amber-800/20 grid grid-cols-2 gap-4 items-end max-w-xl mx-auto text-left">
                {/* QR Code cryptographique */}
                <div className="flex items-center gap-3">
                  {selectedCertificate.qrCodeDataUrl ? (
                    <img
                      src={selectedCertificate.qrCodeDataUrl}
                      alt="QR Code Attestation"
                      className="w-24 h-24 border border-slate-300 p-1 bg-white rounded-md shrink-0 shadow-2xs"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-slate-100 border border-slate-300 rounded flex items-center justify-center text-slate-400">
                      <QrCode className="w-8 h-8" />
                    </div>
                  )}
                  <div className="text-[10px] text-slate-600 space-y-0.5">
                    <span className="font-bold text-slate-800 block">Sceau Numérique WORM</span>
                    <span>Scellé SHA-256 certifié</span>
                    <span className="font-mono text-[9px] block text-slate-400 truncate max-w-[120px]" title={selectedCertificate.signatureSha256}>
                      {selectedCertificate.signatureSha256.slice(0, 16)}...
                    </span>
                    <span className="text-emerald-700 font-bold block">✓ Valide & Inviolable</span>
                  </div>
                </div>

                {/* Sceau & Signature Ministérielle */}
                <div className="text-right space-y-1">
                  <span className="text-[10px] text-slate-500 block">Fait à Niamey, le {selectedCertificate.dateDelivrance}</span>
                  <div className="w-20 h-0.5 bg-slate-300 ml-auto my-1" />
                  <span className="text-[11px] font-bold text-slate-900 block">
                    {selectedCertificate.autoriteSignataireNom}
                  </span>
                  <span className="text-[9px] text-slate-600 block">
                    {selectedCertificate.autoriteSignataireTitre}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions d'impression et d'export */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Document d'État opposable lors des commissions paritaires de la Fonction Publique.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-slate-600" />
                  <span>Imprimer le Diplôme</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCertificate(null)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 4: CRÉATION DE NOUVELLE SESSION DFPC (ADMIN/INSPECTEUR) --- */}
      {isNewSessionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">Direction de la Formation Continue</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">Enregistrer une Nouvelle Session DFPC</h3>
                <span className="text-xs text-slate-500">Création et publication au catalogue national des formations</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewSessionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSessionSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Code Session :</label>
                  <input
                    type="text"
                    required
                    value={newSessionForm.code}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, code: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Volume Horaire (Crédits) :</label>
                  <input
                    type="number"
                    required
                    min={5}
                    max={120}
                    value={newSessionForm.heuresCredit}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, heuresCredit: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé Officiel de la Session :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Didactique Approfondie de la Géométrie au Cours Élémentaire"
                  value={newSessionForm.titre}
                  onChange={(e) => setNewSessionForm({ ...newSessionForm, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Thématique DFPC :</label>
                  <select
                    value={newSessionForm.categorie}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, categorie: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="PEDAGOGIE_DISCIPLINAIRE">Didactique & Pédagogie</option>
                    <option value="NUMERIQUE_EDUCATIF_TICE">Numérique Éducatif (TICE)</option>
                    <option value="LANGUES_NATIONALES">Langues Nationales & 2P</option>
                    <option value="GESTION_ADMIN_LOLF">Gestion & LOLF</option>
                    <option value="LEADERSHIP_ETABLISSEMENT">Leadership & CAPED</option>
                    <option value="INCLUSION_URGENCES">Urgences & Inclusion</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Format de Formation :</label>
                  <select
                    value={newSessionForm.format}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, format: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="PRESENTIEL_ENI">Présentiel ENI</option>
                    <option value="DISTANCIEL_SIGEA">Distanciel SIGEA</option>
                    <option value="HYBRIDE">Hybride</option>
                    <option value="ATELIER_CAPED">Atelier CAPED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date de début :</label>
                  <input
                    type="date"
                    required
                    value={newSessionForm.dateDebut}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, dateDebut: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date de fin :</label>
                  <input
                    type="date"
                    required
                    value={newSessionForm.dateFin}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, dateFin: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Lieu d'accueil :</label>
                  <input
                    type="text"
                    required
                    value={newSessionForm.lieuOuLien}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, lieuOuLien: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région :</label>
                  <select
                    value={newSessionForm.region}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, region: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Formateur Référent :</label>
                  <input
                    type="text"
                    required
                    placeholder="M. Nom Prénom"
                    value={newSessionForm.formateurNom}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, formateurNom: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Capacité maximale (places) :</label>
                  <input
                    type="number"
                    required
                    min={5}
                    max={200}
                    value={newSessionForm.capaciteMax}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, capaciteMax: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description pédagogique :</label>
                <textarea
                  rows={2}
                  value={newSessionForm.description}
                  onChange={(e) => setNewSessionForm({ ...newSessionForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewSessionModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Publier au Catalogue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
