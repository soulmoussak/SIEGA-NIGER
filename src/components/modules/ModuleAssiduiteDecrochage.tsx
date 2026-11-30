import React, { useState, useMemo } from 'react';
import {
  Calendar,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  UserX,
  Clock,
  Sparkles,
  HeartHandshake,
  MessageSquare,
  FileDown,
  Printer,
  Search,
  Filter,
  Users,
  Building2,
  TrendingDown,
  TrendingUp,
  BrainCircuit,
  Phone,
  ShieldAlert,
  Send,
  Check,
  X,
  MapPin,
  ChevronRight,
  Eye,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  EleveAssiduite,
  StatutPresence,
  FicheMediationCOGES,
  ELEVES_ASSIDUITE_INITIAL,
  FICHES_MEDIATION_INITIAL,
  MODELES_ALERTES_SMS
} from '../../data/assiduiteDecrochageData';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';

interface ModuleAssiduiteDecrochageProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleAssiduiteDecrochage: React.FC<ModuleAssiduiteDecrochageProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne
  const [activeTab, setActiveTab] = useState<
    'APPEL_CLASSE' | 'PREDICTIF_DECROCHAGE' | 'MEDIATION_COGES' | 'STATISTIQUES' | 'ALERTES_SMS'
  >('APPEL_CLASSE');

  // État des élèves pour l'appel
  const [eleves, setEleves] = useState<EleveAssiduite[]>(ELEVES_ASSIDUITE_INITIAL);
  const [fichesMediation, setFichesMediation] = useState<FicheMediationCOGES[]>(FICHES_MEDIATION_INITIAL);

  // Filtres d'appel
  const [selectedClasse, setSelectedClasse] = useState<string>('CLS-CM2-A');
  const [dateSeance, setDateSeance] = useState<string>('2026-04-06');
  const [plageHoraire, setPlageHoraire] = useState<string>('07h30 - 10h00');
  const [matiereSeance, setMatiereSeance] = useState<string>('Calcul & Raisonnement');
  const [isAppelValide, setIsAppelValide] = useState<boolean>(false);

  // Filtres de recherche
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filtreRisque, setFiltreRisque] = useState<string>('TOUS');

  // Modal d'enquête / médiation
  const [isMediationModalOpen, setIsMediationModalOpen] = useState<boolean>(false);
  const [selectedEleveForMediation, setSelectedEleveForMediation] = useState<EleveAssiduite | null>(null);
  const [newMediationForm, setNewMediationForm] = useState({
    mediateurNom: 'Hadiza Boubacar (Présidente AME / COGES)',
    motifIdentifie: 'CORVEE_EAU_PASTORALE' as any,
    statutAction: 'VISITE_EFFECTUEE' as any,
    commentaires: '',
    aideProposee: ''
  });

  // Modal SMS
  const [isSmsModalOpen, setIsSmsModalOpen] = useState<boolean>(false);
  const [selectedEleveForSms, setSelectedEleveForSms] = useState<EleveAssiduite | null>(null);
  const [selectedSmsTemplate, setSelectedSmsTemplate] = useState<string>(MODELES_ALERTES_SMS[0].id);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronisation avec subModule de la Sidebar si fourni
  React.useEffect(() => {
    if (activeSubModule === 'assid_appel') setActiveTab('APPEL_CLASSE');
    else if (activeSubModule === 'assid_ia') setActiveTab('PREDICTIF_DECROCHAGE');
    else if (activeSubModule === 'assid_mediation') setActiveTab('MEDIATION_COGES');
    else if (activeSubModule === 'assid_stats') setActiveTab('STATISTIQUES');
    else if (activeSubModule === 'assid_sms') setActiveTab('ALERTES_SMS');
  }, [activeSubModule]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Statistiques calculées en direct
  const statsSeance = useMemo(() => {
    const total = eleves.length;
    const presents = eleves.filter((e) => e.statutSeanceActuelle === 'PRESENT').length;
    const absentsNonJustifies = eleves.filter((e) => e.statutSeanceActuelle === 'ABSENT_NON_JUSTIFIE').length;
    const absentsJustifies = eleves.filter((e) => e.statutSeanceActuelle === 'ABSENT_JUSTIFIE').length;
    const retards = eleves.filter((e) => e.statutSeanceActuelle === 'RETARD').length;
    const dispenses = eleves.filter((e) => e.statutSeanceActuelle === 'DISPENSE_SANTE').length;
    const tauxPresence = total > 0 ? Math.round((presents / total) * 100) : 0;
    const elevesAlerte3Jours = eleves.filter((e) => e.consecutiveAbsences >= 3).length;
    const elevesCritiques = eleves.filter((e) => e.niveauRisque === 'CRITIQUE').length;

    return {
      total,
      presents,
      absentsNonJustifies,
      absentsJustifies,
      retards,
      dispenses,
      tauxPresence,
      elevesAlerte3Jours,
      elevesCritiques
    };
  }, [eleves]);

  // Données graphiques pour l'assiduité
  const dataAssiduiteSemaines = [
    { semaine: 'Sem 1', taux: 94.2, cibles: 90 },
    { semaine: 'Sem 2', taux: 92.5, cibles: 90 },
    { semaine: 'Sem 3 (Récoltes)', taux: 82.1, cibles: 90 },
    { semaine: 'Sem 4 (Récoltes)', taux: 79.4, cibles: 90 },
    { semaine: 'Sem 5', taux: 88.0, cibles: 90 },
    { semaine: 'Sem 6 (Actuelle)', taux: 89.2, cibles: 90 }
  ];

  const dataMotifsAbsences = [
    { name: 'Travaux champêtres / Récoltes', value: 38, color: '#f59e0b' },
    { name: 'Corvées d\'eau & domestiques', value: 24, color: '#06b6d4' },
    { name: 'Maladies saisonnières (Palu/Pneumo)', value: 18, color: '#ef4444' },
    { name: 'Éloignement & Pistes inondées', value: 12, color: '#8b5cf6' },
    { name: 'Risque mariage / Déscolarisation', value: 8, color: '#ec4899' }
  ];

  // Gestion du changement de statut d'un élève pendant l'appel
  const handleUpdateStatutEleve = (eleveId: string, nouveauStatut: StatutPresence) => {
    setEleves((prev) =>
      prev.map((e) => {
        if (e.id === eleveId) {
          const newConsecutive =
            nouveauStatut === 'ABSENT_NON_JUSTIFIE'
              ? e.consecutiveAbsences + 1
              : nouveauStatut === 'PRESENT'
              ? 0
              : e.consecutiveAbsences;
          return {
            ...e,
            statutSeanceActuelle: nouveauStatut,
            consecutiveAbsences: newConsecutive,
            statutAlerte: newConsecutive >= 3 ? 'ALERTE_3_JOURS' : e.statutAlerte
          };
        }
        return e;
      })
    );
  };

  // Marquer tous présents
  const handleMarquerTousPresents = () => {
    setEleves((prev) =>
      prev.map((e) => ({
        ...e,
        statutSeanceActuelle: 'PRESENT'
      }))
    );
    showToast('Tous les élèves ont été marqués présents pour cette séance.');
  };

  // Validation solennelle de l'appel
  const handleValiderAppel = async () => {
    setIsAppelValide(true);
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'VALIDATION_APPEL_CLASSE',
      entite: 'ASSIDUITE_CLASSE',
      entiteId: 'CLS-CM2-A',
      donneesApres: JSON.stringify({
        seance: plageHoraire,
        presents: statsSeance.presents,
        absents: statsSeance.absentsNonJustifies
      })
    });
    showToast(`Appel validé avec succès (${statsSeance.tauxPresence}% de présence). Rapport transmis au Directeur.`);
  };

  // Création d'une fiche de médiation
  const handleCreerMediation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEleveForMediation) return;

    const nouvelleFiche: FicheMediationCOGES = {
      id: `MED-2026-${String(fichesMediation.length + 1).padStart(3, '0')}`,
      eleveId: selectedEleveForMediation.id,
      eleveNom: `${selectedEleveForMediation.prenom} ${selectedEleveForMediation.nom}`,
      classeNom: selectedEleveForMediation.classeNom,
      etablissementNom: selectedEleveForMediation.etablissementNom,
      region: selectedEleveForMediation.region,
      dateSignalement: new Date().toISOString().split('T')[0],
      joursAbsenceConsecutifs: selectedEleveForMediation.consecutiveAbsences || 3,
      mediateurNom: newMediationForm.mediateurNom,
      motifIdentifie: newMediationForm.motifIdentifie,
      statutAction: newMediationForm.statutAction,
      commentaires: newMediationForm.commentaires,
      aideProposee: newMediationForm.aideProposee
    };

    setFichesMediation([nouvelleFiche, ...fichesMediation]);
    setIsMediationModalOpen(false);

    // Mettre à jour l'élève
    setEleves((prev) =>
      prev.map((elv) =>
        elv.id === selectedEleveForMediation.id
          ? { ...elv, statutAlerte: 'ENQUETE_COGES', dateDerniereVisiteCOGES: nouvelleFiche.dateSignalement }
          : elv
      )
    );

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'CREATION_MEDIATION_COGES',
      entite: 'MEDIATION_COGES',
      entiteId: nouvelleFiche.id,
      donneesApres: JSON.stringify({
        eleve: selectedEleveForMediation.nom,
        motif: newMediationForm.motifIdentifie
      })
    });

    showToast(`Fiche de médiation ${nouvelleFiche.id} enregistrée. Relais communautaire notifié.`);
  };

  // Envoi d'alerte SMS
  const handleEnvoyerSmsAlerte = async () => {
    if (!selectedEleveForSms) return;
    const modele = MODELES_ALERTES_SMS.find((m) => m.id === selectedSmsTemplate) || MODELES_ALERTES_SMS[0];

    setIsSmsModalOpen(false);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ENVOI_SMS_ALERTE_TUTEUR',
      entite: 'NOTIFICATION_SMS',
      entiteId: selectedEleveForSms.id,
      donneesApres: JSON.stringify({
        tuteur: selectedEleveForSms.nomTuteur,
        telephone: selectedEleveForSms.telephoneTuteur,
        langue: modele.langue
      })
    });

    showToast(`SMS d'alerte officiel transmis au ${selectedEleveForSms.telephoneTuteur} en langue ${modele.langue}.`);
  };

  // Export PDF Officiel du Registre d'Appel et Décrochage
  const handleExportRapportAssiduitePdf = () => {
    try {
      const columns = [
        { header: 'NIM', key: 'nim' },
        { header: 'ÉLÈVE', key: 'eleve' },
        { header: 'GENRE', key: 'genre' },
        { header: 'PRÉSENCES', key: 'presences' },
        { header: 'ABSENCES NJ', key: 'absences' },
        { header: 'TAUX (%)', key: 'taux' },
        { header: 'RISQUE IA', key: 'risque' },
        { header: 'STATUT', key: 'statut' }
      ];

      const data = eleves.map((e) => ({
        nim: e.nim,
        eleve: `${e.nom} ${e.prenom}`,
        genre: e.genre,
        presences: `${e.presences}/${e.totalSeances}`,
        absences: e.absencesNonJustifiees.toString(),
        taux: `${e.tauxAssiduite}%`,
        risque: `${e.scoreRisque}/100 (${e.niveauRisque})`,
        statut: e.statutAlerte
      }));

      const metrics = [
        { label: 'Taux de Fréquentation Global', value: `${statsSeance.tauxPresence}%`, sublabel: 'Séance du jour' },
        { label: 'Élèves en Alerte Décrochage (3+ j)', value: `${statsSeance.elevesAlerte3Jours}`, sublabel: 'Seuil d\'alerte MEN' },
        { label: 'Cas Risque Critique IA', value: `${statsSeance.elevesCritiques}`, sublabel: 'Médiation requise' },
        { label: 'Médiations COGES Actives', value: `${fichesMediation.length}`, sublabel: 'Comités de soutien' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'REGISTRE OFFICIEL D\'ASSIDUITÉ & DÉTECTION PRÉCOCE DU DÉCROCHAGE',
        subtitle: `École Primaire de Dantchandou - Classe CM2-A - Séance du ${dateSeance} (${plageHoraire})`,
        category: 'GESTION PÉDAGOGIQUE & RÉTENTION SCOLAIRE (LOI 98-12 / MEN)',
        referenceCode: `MEN-SIGEA-ASSID-2026-${Date.now().toString().slice(-4)}`,
        columns,
        data,
        metrics,
        filename: `Rapport_Assiduite_Decrochage_${dateSeance}.pdf`
      });

      showToast('Rapport officiel d\'assiduité et décrochage téléchargé au format PDF certifié.');
    } catch (error) {
      console.error(error);
      showToast('Erreur lors de la génération du document PDF.');
    }
  };

  // Élèves filtrés
  const filteredEleves = useMemo(() => {
    return eleves.filter((e) => {
      const matchSearch =
        e.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.nim.toLowerCase().includes(searchTerm.toLowerCase());
      const matchRisque = filtreRisque === 'TOUS' || e.niveauRisque === filtreRisque;
      return matchSearch && matchRisque;
    });
  }, [eleves, searchTerm, filtreRisque]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl bg-emerald-900 border border-emerald-500 text-white text-sm font-medium animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* En-tête du Module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border bg-gradient-to-r from-emerald-900/30 via-slate-900 to-amber-900/20 border-emerald-500/30 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Module Régalien • Rétention Scolaire
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Loi 98-12 • ODD 4
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
            <UserCheck className="w-7 h-7 text-emerald-400" />
            Assiduité Numérique & Détection Précoce du Décrochage
          </h1>
          <p className="text-slate-300 text-sm max-w-3xl mt-1">
            Appel numérique journalier en classe, algorithme prédictif d'identification du risque d'abandon scolaire, 
            alertes automatiques (seuil 3 jours) et protocole de médiation de proximité avec les comités COGES / AME.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportRapportAssiduitePdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 shadow transition-all"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            Imprimer Fiche Officielle
          </button>
          <button
            onClick={handleExportRapportAssiduitePdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition-all"
          >
            <FileDown className="w-4 h-4" />
            Export Rapport PDF Certifié
          </button>
        </div>
      </div>

      {/* Cartes KPI Synthétiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Taux Présence Séance</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">{statsSeance.tauxPresence}%</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {statsSeance.presents} présents sur {statsSeance.total} inscrits
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Absences Non Justifiées</span>
            <UserX className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 mt-2">{statsSeance.absentsNonJustifies}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {statsSeance.retards} retards signalés ce matin
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Alertes Décrochage (3+ Jours)</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">{statsSeance.elevesAlerte3Jours}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Seuil légal d'intervention immédiate
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Médiations COGES Ouvertes</span>
            <HeartHandshake className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 mt-2">{fichesMediation.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Relais communautaires mobilisés
          </div>
        </div>
      </div>

      {/* Barre d'onglets interne */}
      <div className="flex flex-wrap border-b border-slate-700/80 gap-2 pb-1">
        <button
          onClick={() => setActiveTab('APPEL_CLASSE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'APPEL_CLASSE'
              ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          1. Appel Numérique de la Séance
        </button>

        <button
          onClick={() => setActiveTab('PREDICTIF_DECROCHAGE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'PREDICTIF_DECROCHAGE'
              ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <BrainCircuit className="w-4 h-4 text-amber-400" />
          2. Détection IA du Risque d'Abandon
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-bold">
            {statsSeance.elevesCritiques} critiques
          </span>
        </button>

        <button
          onClick={() => setActiveTab('MEDIATION_COGES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'MEDIATION_COGES'
              ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <HeartHandshake className="w-4 h-4 text-cyan-400" />
          3. Enquêtes & Médiation COGES ({fichesMediation.length})
        </button>

        <button
          onClick={() => setActiveTab('STATISTIQUES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'STATISTIQUES'
              ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          4. Analyses & Ratios d'Assiduité
        </button>

        <button
          onClick={() => setActiveTab('ALERTES_SMS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'ALERTES_SMS'
              ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Phone className="w-4 h-4 text-purple-400" />
          5. Passerelle SMS / Tuteurs
        </button>
      </div>

      {/* CONTENU ONGLET 1 : APPEL NUMÉRIQUE */}
      {activeTab === 'APPEL_CLASSE' && (
        <div className="space-y-4">
          {/* Panneau de configuration de la séance d'appel */}
          <div className="p-4 rounded-xl border bg-slate-900/80 border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Classe</label>
                <select
                  value={selectedClasse}
                  onChange={(e) => setSelectedClasse(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 border border-slate-600 text-white"
                >
                  <option value="CLS-CM2-A">CM2 - A (Pionnière) - 48 élèves</option>
                  <option value="CLS-CM1-B">CM1 - B - 52 élèves</option>
                  <option value="CLS-CE2-A">CE2 - A - 45 élèves</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Date</label>
                <input
                  type="date"
                  value={dateSeance}
                  onChange={(e) => setDateSeance(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-600 text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Plage Horaire</label>
                <select
                  value={plageHoraire}
                  onChange={(e) => setPlageHoraire(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-600 text-white"
                >
                  <option value="07h30 - 10h00">07h30 - 10h00 (Matinée 1)</option>
                  <option value="10h15 - 12h30">10h15 - 12h30 (Matinée 2)</option>
                  <option value="15h00 - 17h30">15h00 - 17h30 (Après-midi)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Discipline</label>
                <input
                  type="text"
                  value={matiereSeance}
                  onChange={(e) => setMatiereSeance(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-600 text-white w-48"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleMarquerTousPresents}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700/60 hover:bg-emerald-600 text-emerald-200 border border-emerald-500/40 transition-all flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Marquer Tous Présents
              </button>

              <button
                onClick={handleValiderAppel}
                disabled={isAppelValide}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all flex items-center gap-1.5 shadow ${
                  isAppelValide
                    ? 'bg-emerald-900 border border-emerald-500 text-emerald-300'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isAppelValide ? 'Appel Validé & Scellé' : 'Valider la Séance'}
              </button>
            </div>
          </div>

          {/* Tableau de l'appel */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 overflow-hidden shadow">
            <div className="p-3 border-b border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                Feuille d'émargement officielle ({eleves.length} apprenants inscrits)
              </span>
              <span>Légende : P = Présent | ANJ = Absent non justifié | AJ = Justifié | R = Retard</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-300 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">N° / NIM</th>
                    <th className="p-3">Nom & Prénom de l'Élève</th>
                    <th className="p-3">Genre</th>
                    <th className="p-3">Tuteur & Contact</th>
                    <th className="p-3 text-center">Taux Trim.</th>
                    <th className="p-3 text-center">Abs. Conséc.</th>
                    <th className="p-3 text-center">Statut Séance</th>
                    <th className="p-3 text-right">Actions Directes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {eleves.map((elv, idx) => (
                    <tr
                      key={elv.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        elv.consecutiveAbsences >= 3 ? 'bg-rose-950/20' : ''
                      }`}
                    >
                      <td className="p-3">
                        <span className="font-bold text-slate-400">#{idx + 1}</span>
                        <div className="font-mono text-[10px] text-slate-500">{elv.nim}</div>
                      </td>

                      <td className="p-3">
                        <div className="font-bold text-white">
                          {elv.nom} {elv.prenom}
                        </div>
                        {elv.distanceEcoleKm > 5 && (
                          <span className="text-[10px] text-amber-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" /> Éloigné ({elv.distanceEcoleKm} km)
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            elv.genre === 'F' ? 'bg-pink-900/40 text-pink-300 border border-pink-700/50' : 'bg-blue-900/40 text-blue-300 border border-blue-700/50'
                          }`}
                        >
                          {elv.genre === 'F' ? 'Fille' : 'Garçon'}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="text-slate-300">{elv.nomTuteur}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{elv.telephoneTuteur}</div>
                      </td>

                      <td className="p-3 text-center">
                        <span
                          className={`font-bold ${
                            elv.tauxAssiduite >= 90
                              ? 'text-emerald-400'
                              : elv.tauxAssiduite >= 80
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {elv.tauxAssiduite}%
                        </span>
                      </td>

                      <td className="p-3 text-center">
                        {elv.consecutiveAbsences > 0 ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-black ${
                              elv.consecutiveAbsences >= 3
                                ? 'bg-rose-600 text-white animate-pulse'
                                : 'bg-amber-900/60 text-amber-300'
                            }`}
                          >
                            {elv.consecutiveAbsences} j
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        <div className="inline-flex rounded-lg border border-slate-700 p-0.5 bg-slate-800/80 gap-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateStatutEleve(elv.id, 'PRESENT')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                              elv.statutSeanceActuelle === 'PRESENT'
                                ? 'bg-emerald-600 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title="Présent"
                          >
                            P
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatutEleve(elv.id, 'ABSENT_NON_JUSTIFIE')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                              elv.statutSeanceActuelle === 'ABSENT_NON_JUSTIFIE'
                                ? 'bg-rose-600 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title="Absent Non Justifié"
                          >
                            ANJ
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatutEleve(elv.id, 'ABSENT_JUSTIFIE')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                              elv.statutSeanceActuelle === 'ABSENT_JUSTIFIE'
                                ? 'bg-amber-600 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title="Absent Justifié"
                          >
                            AJ
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatutEleve(elv.id, 'RETARD')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                              elv.statutSeanceActuelle === 'RETARD'
                                ? 'bg-cyan-600 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title="Retard"
                          >
                            R
                          </button>
                        </div>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {elv.consecutiveAbsences >= 3 && (
                            <button
                              onClick={() => {
                                setSelectedEleveForMediation(elv);
                                setIsMediationModalOpen(true);
                              }}
                              className="px-2 py-1 rounded text-[10px] font-bold bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1 shadow"
                              title="Déclencher Enquête COGES"
                            >
                              <HeartHandshake className="w-3 h-3" />
                              Médiation
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedEleveForSms(elv);
                              setIsSmsModalOpen(true);
                            }}
                            className="px-2 py-1 rounded text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1"
                            title="Alerter Tuteur par SMS"
                          >
                            <Phone className="w-3 h-3 text-purple-400" />
                            SMS
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : DÉTECTION IA DU DÉCROCHAGE */}
      {activeTab === 'PREDICTIF_DECROCHAGE' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border bg-amber-950/20 border-amber-500/30 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-300">
                Moteur IA d'Identification Précoce du Décrochage Scolaire (Sahel-Retention-AI)
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                L'algorithme analyse les corrélations multiples : régularité de présence, absentéisme sélectif (lundi/vendredi),
                saisonnalité agricole (récoltes, transhumance pastorale), éloignement kilométrique (&gt; 5 km), et vulnérabilité
                liée au genre pour alerter les autorités avant que l'abandon ne devienne définitif.
              </p>
            </div>
          </div>

          {/* Filtres de la vue IA */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-slate-900/60 border-slate-700/60">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par nom ou NIM..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white w-64"
                />
              </div>

              <select
                value={filtreRisque}
                onChange={(e) => setFiltreRisque(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white font-bold"
              >
                <option value="TOUS">Tous les niveaux de risque</option>
                <option value="CRITIQUE">Risque Critique (&gt; 75/100)</option>
                <option value="ELEVE">Risque Élevé (50 - 75/100)</option>
                <option value="MODERE">Risque Modéré (25 - 50/100)</option>
                <option value="FAIBLE">Risque Faible (&lt; 25/100)</option>
              </select>
            </div>

            <div className="text-xs text-slate-400">
              Affichage de <span className="font-bold text-white">{filteredEleves.length}</span> élèves analysés
            </div>
          </div>

          {/* Grille des élèves à risque */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEleves.map((elv) => (
              <div
                key={elv.id}
                className={`p-4 rounded-xl border transition-all ${
                  elv.niveauRisque === 'CRITIQUE'
                    ? 'bg-rose-950/20 border-rose-600/40 hover:border-rose-500'
                    : elv.niveauRisque === 'ELEVE'
                    ? 'bg-amber-950/20 border-amber-600/40 hover:border-amber-500'
                    : 'bg-slate-900/60 border-slate-700/60'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">
                        {elv.nom} {elv.prenom}
                      </span>
                      <span
                        className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                          elv.genre === 'F' ? 'bg-pink-900/40 text-pink-300' : 'bg-blue-900/40 text-blue-300'
                        }`}
                      >
                        {elv.genre === 'F' ? 'Fille' : 'Garçon'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">{elv.nim} • {elv.classeNom}</div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-black ${
                        elv.niveauRisque === 'CRITIQUE'
                          ? 'bg-rose-600 text-white'
                          : elv.niveauRisque === 'ELEVE'
                          ? 'bg-amber-600 text-white'
                          : elv.niveauRisque === 'MODERE'
                          ? 'bg-cyan-700 text-cyan-200'
                          : 'bg-emerald-700 text-emerald-200'
                      }`}
                    >
                      Score Risque : {elv.scoreRisque}/100
                    </span>
                  </div>
                </div>

                {/* Barre de progression du risque */}
                <div className="mt-3">
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${
                        elv.scoreRisque >= 75
                          ? 'bg-rose-500'
                          : elv.scoreRisque >= 50
                          ? 'bg-amber-500'
                          : elv.scoreRisque >= 25
                          ? 'bg-cyan-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${elv.scoreRisque}%` }}
                    />
                  </div>
                </div>

                {/* Facteurs déclenchants détectés */}
                {elv.facteursDeclenchants.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Signaux d'alerte détectés par l'IA :
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {elv.facteursDeclenchants.map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300"
                        >
                          • {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pied de carte avec actions */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-[11px] text-slate-400">
                    Tuteur : <span className="text-white font-medium">{elv.nomTuteur}</span> ({elv.telephoneTuteur})
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedEleveForSms(elv);
                        setIsSmsModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5 text-purple-400" />
                      Alerter SMS
                    </button>
                    <button
                      onClick={() => {
                        setSelectedEleveForMediation(elv);
                        setIsMediationModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1 shadow"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      Médiation COGES
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : MÉDIATION COGES */}
      {activeTab === 'MEDIATION_COGES' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-slate-900/60 border-slate-700/60">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-cyan-400" />
                Registre des Enquêtes de Proximité et Accompagnement COGES / AME
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Suivi des visites à domicile et engagements de retour à l'école signés par les tuteurs en présence des chefs de village.
              </p>
            </div>

            <button
              onClick={() => {
                const premierCritique = eleves.find((e) => e.niveauRisque === 'CRITIQUE') || eleves[0];
                setSelectedEleveForMediation(premierCritique);
                setIsMediationModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow flex items-center gap-1.5"
            >
              <HeartHandshake className="w-4 h-4" />
              Ouvrir Nouvelle Enquête
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fichesMediation.map((med) => (
              <div
                key={med.id}
                className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/70 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">{med.id}</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{med.eleveNom}</h4>
                    <div className="text-xs text-slate-400">
                      {med.classeNom} • {med.etablissementNom} ({med.region})
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      med.statutAction === 'REINTEGRE'
                        ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40'
                        : med.statutAction === 'ENGAGEMENT_SIGNE'
                        ? 'bg-blue-900/60 text-blue-300 border border-blue-500/40'
                        : 'bg-amber-900/60 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {med.statutAction.replace('_', ' ')}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-800/60 text-xs text-slate-300 space-y-1.5 border border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Médiateur désigné :</span>
                    <span className="font-semibold text-white">{med.mediateurNom}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Cause identifiée :</span>
                    <span className="font-semibold text-amber-300">{med.motifIdentifie}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Jours consécutifs manqués :</span>
                    <span className="font-bold text-rose-400">{med.joursAbsenceConsecutifs} jours</span>
                  </div>
                </div>

                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-400">Rapport de visite : </span>
                  {med.commentaires}
                </div>

                {med.aideProposee && (
                  <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                    <Award className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong className="text-white">Levier activé :</strong> {med.aideProposee}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : STATISTIQUES RECHARTS */}
      {activeTab === 'STATISTIQUES' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique 1 : Évolution du taux d'assiduité par semaine */}
            <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 shadow">
              <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Évolution Hebdomadaire du Taux d'Assiduité Global (%)
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Impact visible des périodes de récoltes et transhumance pastorale sur la fréquentation
              </p>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataAssiduiteSemaines}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="semaine" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis domain={[60, 100]} stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="taux"
                      name="Taux Réel Effectif (%)"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="cibles"
                      name="Seuil Cible National (90%)"
                      stroke="#f59e0b"
                      strokeDasharray="5 5"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique 2 : Motifs d'absentéisme */}
            <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 shadow">
              <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-cyan-400" />
                Répartition des Facteurs d'Absentéisme (Diagnostic MEN)
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Analyse causale permettant de cibler les mesures de remédiation (cantines, bourses, vélos)
              </p>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dataMotifsAbsences}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(((percent as number) || 0) * 100).toFixed(0)}%)`}
                    >
                      {dataMotifsAbsences.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 5 : PASSERELLE SMS / TUTEURS */}
      {activeTab === 'ALERTES_SMS' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl border border-purple-500/30 bg-purple-950/20">
            <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
              <Phone className="w-4 h-4 text-purple-400" />
              Passerelle SMS Nationale pour l'Alerte aux Familles (Zones 2G / 3G)
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl">
              Dans les zones rurales à faible connectivité internet, les alertes d'absences prolongées sont relayées
              par SMS automatisés vers les tuteurs légaux dans les principales langues nationales du Niger 
              (Français, Haoussa, Zarma).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MODELES_ALERTES_SMS.map((mod) => (
              <div
                key={mod.id}
                className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-900/40 text-purple-300 border border-purple-500/40">
                      {mod.langue}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{mod.id}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white">{mod.titre}</h4>
                  <p className="text-xs text-slate-300 mt-2 p-3 rounded bg-slate-800/80 border border-slate-700/60 italic font-mono leading-relaxed">
                    "{mod.texte}"
                  </p>
                </div>

                <button
                  onClick={() => {
                    const elv = eleves.find((e) => e.consecutiveAbsences >= 3) || eleves[0];
                    setSelectedEleveForSms(elv);
                    setSelectedSmsTemplate(mod.id);
                    setIsSmsModalOpen(true);
                  }}
                  className="mt-4 w-full py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center gap-2 shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                  Tester Envoi avec ce Modèle
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL : ENQUÊTE ET MÉDIATION COGES */}
      {isMediationModalOpen && selectedEleveForMediation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Fiche de Médiation COGES • {selectedEleveForMediation.prenom} {selectedEleveForMediation.nom}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMediationModalOpen(false)}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreerMediation} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Médiateur Responsable (Relais)</label>
                <input
                  type="text"
                  value={newMediationForm.mediateurNom}
                  onChange={(e) => setNewMediationForm({ ...newMediationForm, mediateurNom: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Motif Principal Constaté</label>
                <select
                  value={newMediationForm.motifIdentifie}
                  onChange={(e) => setNewMediationForm({ ...newMediationForm, motifIdentifie: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="CORVEE_EAU_PASTORALE">Corvée d'eau / Tâches domestiques</option>
                  <option value="TRAVAUX_CHAMPETRES">Travaux champêtres / Récoltes</option>
                  <option value="MARIAGE_PRECOCE">Risque de mariage précoce</option>
                  <option value="PAUVRETE_FOURNITURES">Manque de fournitures / cantine</option>
                  <option value="MALADIE_FAMILIALE">Maladie de l'élève ou parent</option>
                  <option value="ELOIGNEMENT_INONDATION">Pistes coupées / Inondations</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Statut de la Médiation</label>
                <select
                  value={newMediationForm.statutAction}
                  onChange={(e) => setNewMediationForm({ ...newMediationForm, statutAction: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="A_VISITER">Visite programmée</option>
                  <option value="VISITE_EFFECTUEE">Visite effectuée au domicile</option>
                  <option value="ENGAGEMENT_SIGNE">Engagement de retour signé</option>
                  <option value="REINTEGRE">Élève réintégré en classe</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Observations & Synthèse de l'entretien</label>
                <textarea
                  rows={3}
                  value={newMediationForm.commentaires}
                  onChange={(e) => setNewMediationForm({ ...newMediationForm, commentaires: e.target.value })}
                  placeholder="Compte-rendu des échanges avec le père/la mère..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Aide ou Solution Proposée (Levier)</label>
                <input
                  type="text"
                  value={newMediationForm.aideProposee}
                  onChange={(e) => setNewMediationForm({ ...newMediationForm, aideProposee: e.target.value })}
                  placeholder="Ex: Prise en charge repas cantine, don d'un vélo, kit scolaire..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsMediationModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg font-bold bg-amber-600 hover:bg-amber-700 text-white shadow cursor-pointer"
                >
                  Enregistrer l'Enquête COGES
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : ENVOI SMS TUTEUR */}
      {isSmsModalOpen && selectedEleveForSms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-purple-300 dark:border-purple-500/40 bg-white dark:bg-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Alerte SMS Officielle au Tuteur</h3>
              </div>
              <button type="button" onClick={() => setIsSmsModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400">Destinataire :</div>
                <div className="text-slate-900 dark:text-white font-bold">{selectedEleveForSms.nomTuteur}</div>
                <div className="text-purple-700 dark:text-purple-300 font-mono font-bold mt-0.5">{selectedEleveForSms.telephoneTuteur}</div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Choix de la Langue du SMS</label>
                <select
                  value={selectedSmsTemplate}
                  onChange={(e) => setSelectedSmsTemplate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                >
                  {MODELES_ALERTES_SMS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.langue} - {m.titre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-mono text-[11px] leading-relaxed">
                {MODELES_ALERTES_SMS.find((m) => m.id === selectedSmsTemplate)
                  ?.texte.replace('[TUTEUR]', selectedEleveForSms.nomTuteur)
                  .replace('[ELEVE]', `${selectedEleveForSms.prenom} ${selectedEleveForSms.nom}`)
                  .replace('[CLASSE]', selectedEleveForSms.classeNom)
                  .replace('[ETABLISSEMENT]', selectedEleveForSms.etablissementNom)}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsSmsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleEnvoyerSmsAlerte}
                  className="px-4 py-2 rounded-lg font-bold bg-purple-700 hover:bg-purple-800 text-white shadow flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Transmettre via Passerelle Télécom
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
