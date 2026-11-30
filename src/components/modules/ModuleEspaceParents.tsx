import React, { useState, useMemo } from 'react';
import {
  Users,
  GraduationCap,
  Award,
  Calendar,
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  FileText,
  FileDown,
  Printer,
  MessageSquare,
  Send,
  HeartHandshake,
  QrCode,
  ShieldCheck,
  Check,
  X,
  PhoneCall,
  Clock,
  Sparkles,
  Search,
  BookOpen
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  ParentProfil,
  EnfantScolarise,
  BulletinTrimestriel,
  QuittancePaiementCoges,
  MessageCorrespondance,
  PARENTS_DEMO,
  ENFANTS_SCOLARISES_INITIAL,
  BULLETIN_AMINA_T2,
  QUITTANCES_PAIEMENT_INITIAL,
  MESSAGES_CORRESPONDANCE_INITIAL
} from '../../data/espaceParentsData';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { TableauTransparencePublique } from './espaceParents/TableauTransparencePublique';

interface ModuleEspaceParentsProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleEspaceParents: React.FC<ModuleEspaceParentsProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne
  const [activeTab, setActiveTab] = useState<
    'ENFANTS_BULLETINS' | 'ASSIDUITE_ABSENCES' | 'PAIEMENT_COGES' | 'CARNET_CORRESPONDANCE' | 'TRANSPARENCE_PUBLIQUE'
  >('ENFANTS_BULLETINS');

  // Sélection du parent (simulateur de tuteur)
  const [selectedParentId, setSelectedParentId] = useState<string>(PARENTS_DEMO[0].id);
  const currentParent = useMemo(() => {
    return PARENTS_DEMO.find((p) => p.id === selectedParentId) || PARENTS_DEMO[0];
  }, [selectedParentId]);

  // Enfants rattachés
  const [enfants, setEnfants] = useState<EnfantScolarise[]>(ENFANTS_SCOLARISES_INITIAL);
  const [selectedEnfantId, setSelectedEnfantId] = useState<string>(ENFANTS_SCOLARISES_INITIAL[0].id);

  const currentEnfant = useMemo(() => {
    return enfants.find((e) => e.id === selectedEnfantId) || enfants[0];
  }, [enfants, selectedEnfantId]);

  // Quittances de paiement COGES
  const [quittances, setQuittances] = useState<QuittancePaiementCoges[]>(QUITTANCES_PAIEMENT_INITIAL);

  // Messages de correspondance
  const [messages, setMessages] = useState<MessageCorrespondance[]>(MESSAGES_CORRESPONDANCE_INITIAL);
  const [nouveauMessageContenu, setNouveauMessageContenu] = useState<string>('');
  const [nouveauMessageSujet, setNouveauMessageSujet] = useState<string>('');

  // Modale Paiement Mobile Money
  const [isPaiementModalOpen, setIsPaiementModalOpen] = useState<boolean>(false);
  const [operateurPaiement, setOperateurPaiement] = useState<'AIRTEL_MONEY' | 'MOOV_MONEY_FLOOZ' | 'AL_IZZA_CASH' | 'ZAMANI_TELECOM'>('AIRTEL_MONEY');
  const [numeroTelephonePaiement, setNumeroTelephonePaiement] = useState<string>(currentParent.telephone);
  const [montantPaiementFcfa, setMontantPaiementFcfa] = useState<number>(5000);
  const [objetPaiement, setObjetPaiement] = useState<any>('COTISATION_VOLONTAIRE_COGES');
  const [isPaiementEnCours, setIsPaiementEnCours] = useState<boolean>(false);

  // Modale Justification Absence
  const [isJustificationModalOpen, setIsJustificationModalOpen] = useState<boolean>(false);
  const [justificationMotif, setJustificationMotif] = useState<string>('Fièvre / Paludisme');
  const [justificationDetails, setJustificationDetails] = useState<string>('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronisation avec subModule de la Sidebar si fourni
  React.useEffect(() => {
    if (activeSubModule === 'par_bulletins') setActiveTab('ENFANTS_BULLETINS');
    else if (activeSubModule === 'par_absences') setActiveTab('ASSIDUITE_ABSENCES');
    else if (activeSubModule === 'par_mobile_money') setActiveTab('PAIEMENT_COGES');
    else if (activeSubModule === 'par_carnet') setActiveTab('CARNET_CORRESPONDANCE');
    else if (activeSubModule === 'par_transparence') setActiveTab('TRANSPARENCE_PUBLIQUE');
  }, [activeSubModule]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Simulation du paiement Mobile Money
  const handleValiderPaiementMobileMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaiementEnCours(true);

    setTimeout(async () => {
      setIsPaiementEnCours(false);
      setIsPaiementModalOpen(false);

      const txnId = `TXN-${operateurPaiement.slice(0, 3)}-${Date.now().toString().slice(-6)}`;
      const refWorm = `REC-COGES-${Date.now().toString().slice(-4)}`;

      const nouvelleQuittance: QuittancePaiementCoges = {
        id: `QUIT-${Date.now().toString().slice(-4)}`,
        referenceWorm: refWorm,
        parentNom: currentParent.nomComplet,
        parentTelephone: numeroTelephonePaiement,
        enfantId: currentEnfant.id,
        enfantNom: `${currentEnfant.prenom} ${currentEnfant.nom}`,
        classeNom: currentEnfant.classeNom,
        etablissementNom: currentEnfant.etablissementNom,
        montantFcfa: montantPaiementFcfa,
        objetPaiement: objetPaiement,
        moyenPaiement: operateurPaiement,
        numeroTransactionOperateur: txnId,
        datePaiement: new Date().toISOString().replace('T', ' ').slice(0, 16),
        statut: 'VALIDE_CERTIFIE',
        codeSecuriteQr: `SIGEA-${refWorm}-${montantPaiementFcfa}-WORM`
      };

      setQuittances([nouvelleQuittance, ...quittances]);

      // Mettre à jour le statut COGES de l'enfant
      setEnfants((prev) =>
        prev.map((enf) =>
          enf.id === currentEnfant.id
            ? {
                ...enf,
                statutCotisationCoges: 'PAYE',
                montantCotisationPaye: enf.montantCotisationPaye + montantPaiementFcfa
              }
            : enf
        )
      );

      await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: 'PAIEMENT_MOBILE_MONEY_COGES',
        entite: 'PAIEMENT_COGES',
        entiteId: refWorm,
        donneesApres: JSON.stringify({
          montantFcfa: montantPaiementFcfa,
          operateur: operateurPaiement,
          enfant: currentEnfant.nom
        })
      });

      showToast(`Paiement de ${montantPaiementFcfa} FCFA validé avec succès par ${operateurPaiement.replace(/_/g, ' ')}. Quittance disponible.`);
    }, 1500);
  };

  // Envoi d'une justification d'absence
  const handleEnvoyerJustification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsJustificationModalOpen(false);

    // Mettre à jour les absences
    setEnfants((prev) =>
      prev.map((enf) =>
        enf.id === currentEnfant.id
          ? {
              ...enf,
              absencesJustifiees: enf.absencesJustifiees + 1
            }
          : enf
      )
    );

    // Ajouter un message dans le carnet
    const nouveauMsg: MessageCorrespondance = {
      id: `MSG-${Date.now().toString().slice(-4)}`,
      enfantId: currentEnfant.id,
      expediteurRole: 'PARENT',
      expediteurNom: currentParent.nomComplet,
      destinataireNom: currentEnfant.maitreNom,
      sujet: `Justification d'absence : ${justificationMotif}`,
      contenu: justificationDetails || `Je vous informe que l'élève était absent pour le motif suivant : ${justificationMotif}.`,
      dateEnvoi: new Date().toISOString().replace('T', ' ').slice(0, 16),
      estLu: false,
      type: 'ALERTE_ABSENCE'
    };

    setMessages([nouveauMsg, ...messages]);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'JUSTIFICATION_ABSENCE_ENFANT',
      entite: 'ABSENCE_ELEVE',
      entiteId: currentEnfant.id,
      donneesApres: JSON.stringify({
        motif: justificationMotif,
        details: justificationDetails
      })
    });

    showToast('Justification d\'absence transmise au maître de classe.');
  };

  // Envoi d'un message direct au maître
  const handleEnvoyerMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nouveauMessageContenu.trim()) return;

    const nouveauMsg: MessageCorrespondance = {
      id: `MSG-${Date.now().toString().slice(-4)}`,
      enfantId: currentEnfant.id,
      expediteurRole: 'PARENT',
      expediteurNom: currentParent.nomComplet,
      destinataireNom: currentEnfant.maitreNom,
      sujet: nouveauMessageSujet || 'Message direct aux enseignants',
      contenu: nouveauMessageContenu,
      dateEnvoi: new Date().toISOString().replace('T', ' ').slice(0, 16),
      estLu: false,
      type: 'INFO_GENERALE'
    };

    setMessages([nouveauMsg, ...messages]);
    setNouveauMessageContenu('');
    setNouveauMessageSujet('');
    showToast('Message transmis dans le carnet de correspondance officiel.');
  };

  // Export PDF Officiel du Bulletin
  const handleExportBulletinPdf = () => {
    try {
      const columns = [
        { header: 'MATIÈRE ENSEIGNÉE', key: 'matiere' },
        { header: 'NOTE / 20', key: 'note' },
        { header: 'COEFFICIENT', key: 'coeff' },
        { header: 'MOYENNE CLASSE', key: 'moyenne' },
        { header: 'APPRÉCIATION DU MAÎTRE', key: 'appreciation' }
      ];
      const data = BULLETIN_AMINA_T2.matieres.map((m) => ({
        matiere: m.nomMatiere,
        note: `${m.noteSur20} / 20`,
        coeff: m.coefficient.toString(),
        moyenne: `${m.moyenneClasse} / 20`,
        appreciation: m.appreciation
      }));

      const metrics = [
        { label: 'Moyenne Générale Trimestrielle', value: `${BULLETIN_AMINA_T2.moyenneGenerale} / 20`, sublabel: 'Mention Bien' },
        { label: 'Rang dans la Classe', value: `${BULLETIN_AMINA_T2.rang}ème sur ${BULLETIN_AMINA_T2.effectifClasse}`, sublabel: 'Tableau d\'Honneur' },
        { label: 'Conduite & Assiduité', value: BULLETIN_AMINA_T2.conduite, sublabel: 'Régulière' },
        { label: 'Décision du Conseil', value: 'Admise au CEP 2026', sublabel: 'Avis Très Favorable' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'BULLETIN OFFICIEL DE NOTES TRIMESTRIEL • RÉPUBLIQUE DU NIGER',
        subtitle: `${currentEnfant.prenom} ${currentEnfant.nom} (NIM: ${currentEnfant.nim}) - ${currentEnfant.classeNom} - ${BULLETIN_AMINA_T2.trimestre}`,
        category: 'MINISTÈRE DE L\'ÉDUCATION NATIONALE • DIRECTION DES ENSEIGNEMENTS',
        referenceCode: `BULLETIN-MEN-${currentEnfant.nim}-T2`,
        columns,
        data,
        metrics,
        filename: `Bulletin_${currentEnfant.nom}_T2.pdf`
      });

      showToast('Bulletin de notes officiel exporté au format PDF certifié.');
    } catch (e) {
      console.error(e);
      showToast('Erreur lors de l\'exportation du bulletin.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl bg-cyan-900 border border-cyan-500 text-white text-sm font-medium animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* En-tête du Guichet Familles & Communauté */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border bg-gradient-to-r from-cyan-950/40 via-slate-900 to-blue-950/30 border-cyan-500/30 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Guichet Familles & Communauté
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Paiement Mobile Money Sécurisé
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
            <Users className="w-7 h-7 text-cyan-400" />
            Guichet Numérique « Espace Parents & Communauté »
          </h1>
          <p className="text-slate-300 text-sm max-w-3xl mt-1">
            Consultation des bulletins de notes et assiduité en temps réel, règlement dématérialisé des cotisations COGES
            via Airtel Money / Moov Money / Al Izza et carnet de liaison direct avec l'équipe pédagogique.
          </p>
        </div>

        {/* Sélecteur de simulation de profil Parent */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 shadow-2xs">
          <Smartphone className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <div>
            <div className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-bold">Profil Parent Actif :</div>
            <select
              value={selectedParentId}
              onChange={(e) => setSelectedParentId(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
            >
              {PARENTS_DEMO.map((p) => (
                <option key={p.id} value={p.id} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                  {p.nomComplet} ({p.commune})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cartouche des enfants rattachés au parent */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-2xs">
        <span className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300 tracking-wider flex items-center gap-1.5">
          <GraduationCap className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          Enfants Scolarisés Rattachés :
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {enfants.map((enf) => (
            <button
              key={enf.id}
              onClick={() => setSelectedEnfantId(enf.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                selectedEnfantId === enf.id
                  ? 'bg-cyan-600 text-white shadow-md ring-1 ring-cyan-400'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>{enf.prenom} {enf.nom}</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-900/60 text-cyan-200">
                {enf.classeNom}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Barre d'onglets interne */}
      <div className="flex flex-wrap border-b border-slate-700/80 gap-2 pb-1">
        <button
          onClick={() => setActiveTab('ENFANTS_BULLETINS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'ENFANTS_BULLETINS'
              ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Award className="w-4 h-4" />
          1. Bulletin & Évaluations de {currentEnfant.prenom}
        </button>

        <button
          onClick={() => setActiveTab('ASSIDUITE_ABSENCES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'ASSIDUITE_ABSENCES'
              ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Clock className="w-4 h-4" />
          2. Suivi Présences & Justifications
        </button>

        <button
          onClick={() => setActiveTab('PAIEMENT_COGES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'PAIEMENT_COGES'
              ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Smartphone className="w-4 h-4 text-emerald-400" />
          3. Cotisations COGES & Mobile Money
        </button>

        <button
          onClick={() => setActiveTab('CARNET_CORRESPONDANCE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'CARNET_CORRESPONDANCE'
              ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-purple-400" />
          4. Carnet de Correspondance & Messages ({messages.length})
        </button>

        <button
          onClick={() => setActiveTab('TRANSPARENCE_PUBLIQUE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'TRANSPARENCE_PUBLIQUE'
              ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          5. Transparence Régionale & Infrastructures
        </button>
      </div>

      {/* CONTENU ONGLET 1 : BULLETIN DE NOTES */}
      {activeTab === 'ENFANTS_BULLETINS' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-400">Élève inscrit :</span>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {currentEnfant.prenom} {currentEnfant.nom}
                <span className="text-xs font-normal text-slate-400">({currentEnfant.classeNom})</span>
              </h3>
              <div className="text-xs text-slate-400 mt-1">
                Établissement : <strong className="text-slate-200">{currentEnfant.etablissementNom}</strong> • Maître :{' '}
                <strong className="text-slate-200">{currentEnfant.maitreNom}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Moyenne 2ème Trimestre</span>
                <div className="text-2xl font-black text-emerald-400">{currentEnfant.moyenneTrimestre2} / 20</div>
                <div className="text-xs font-bold text-amber-300">Rang : {currentEnfant.rangClasse}</div>
              </div>

              <button
                onClick={handleExportBulletinPdf}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg flex items-center gap-2"
              >
                <FileDown className="w-4 h-4" />
                Télécharger Bulletin Officiel PDF
              </button>
            </div>
          </div>

          {/* Tableau détaillé du bulletin */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 overflow-hidden shadow">
            <div className="p-3 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                Relevé de notes officiel • Session 2025-2026 (2ème Trimestre)
              </span>
              <span className="text-slate-400 font-mono text-[11px]">NIM : {currentEnfant.nim}</span>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/40 text-slate-300 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Discipline Enseignée</th>
                  <th className="p-3 text-center">Note Élève</th>
                  <th className="p-3 text-center">Coefficient</th>
                  <th className="p-3 text-center">Moyenne Classe</th>
                  <th className="p-3">Appréciation Pédagogique du Maître</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {BULLETIN_AMINA_T2.matieres.map((mat) => (
                  <tr key={mat.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-white">{mat.nomMatiere}</td>
                    <td className="p-3 text-center font-black text-sm text-emerald-400">{mat.noteSur20} / 20</td>
                    <td className="p-3 text-center font-bold text-slate-300">{mat.coefficient}</td>
                    <td className="p-3 text-center text-slate-400">{mat.moyenneClasse}</td>
                    <td className="p-3 text-slate-300 italic">{mat.appreciation}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="p-4 bg-slate-800/60 border-t border-slate-700 text-xs text-slate-300 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">Appréciation Générale du Conseil des Maîtres : </span>
                {currentEnfant.appreciationConseil}
              </div>
              <div className="font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded border border-emerald-500/40">
                {BULLETIN_AMINA_T2.avisPassage}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : ASSIDUITE ET JUSTIFICATIONS */}
      {activeTab === 'ASSIDUITE_ABSENCES' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Relevé de Fréquentation & Retards de {currentEnfant.prenom}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Total absences ce trimestre : <strong className="text-amber-400">{currentEnfant.totalAbsencesTrimestre} demi-journées</strong> ({currentEnfant.absencesJustifiees} justifiées par la famille)
              </p>
            </div>

            <button
              onClick={() => setIsJustificationModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              Justifier une Absence en Ligne
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 text-center">
              <span className="text-xs text-slate-400">Total Absences</span>
              <div className="text-2xl font-black text-amber-400 mt-1">{currentEnfant.totalAbsencesTrimestre} j</div>
              <div className="text-[11px] text-slate-500 mt-1">Sur 60 jours de cours effectifs</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 text-center">
              <span className="text-xs text-slate-400">Absences Justifiées</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">{currentEnfant.absencesJustifiees} j</div>
              <div className="text-[11px] text-slate-500 mt-1">Acceptées par la direction</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 text-center">
              <span className="text-xs text-slate-400">Retards Enregistrés</span>
              <div className="text-2xl font-black text-cyan-400 mt-1">{currentEnfant.retards}</div>
              <div className="text-[11px] text-slate-500 mt-1">Tolérance réglementaire</div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : COTISATIONS COGES ET MOBILE MONEY */}
      {activeTab === 'PAIEMENT_COGES' && (
        <div className="space-y-6">
          {/* Situation financière de l'enfant */}
          <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-400">Cotisation Annuelle COGES / APE :</span>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {currentEnfant.prenom} {currentEnfant.nom} • {currentEnfant.classeNom}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Financement de la cantine scolaire, réfection des toitures et trousse de premiers secours.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Montant Dû</span>
                <div className="text-xl font-black text-white">{currentEnfant.montantCotisationDu} FCFA</div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-900/60 text-emerald-300 border border-emerald-500/40">
                  {currentEnfant.statutCotisationCoges === 'PAYE' ? 'À Jour' : 'En Attente'}
                </span>
              </div>

              <button
                onClick={() => setIsPaiementModalOpen(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center gap-2"
              >
                <Smartphone className="w-4 h-4" />
                Payer via Mobile Money
              </button>
            </div>
          </div>

          {/* Liste des Quittances de Paiement */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Historique des Quittances et Reçus Dématérialisés ({quittances.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quittances.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 space-y-3 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-cyan-400 font-bold">{q.referenceWorm}</span>
                      <h5 className="text-sm font-bold text-white mt-0.5">{q.objetPaiement.replace(/_/g, ' ')}</h5>
                      <div className="text-xs text-slate-400">Élève : {q.enfantNom} ({q.classeNom})</div>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-black text-emerald-400">{q.montantFcfa} FCFA</div>
                      <span className="text-[10px] text-slate-500 font-mono">{q.datePaiement}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300 flex items-center justify-between">
                    <div>
                      <div className="text-slate-400 text-[10px]">Opérateur Télécom :</div>
                      <div className="font-bold text-white">{q.moyenPaiement.replace(/_/g, ' ')}</div>
                      <div className="text-[10px] font-mono text-slate-400">{q.numeroTransactionOperateur}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <QrCode className="w-8 h-8 text-cyan-400" />
                      <div className="text-[9px] font-mono text-slate-500">Scellé WORM</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : CARNET DE CORRESPONDANCE */}
      {activeTab === 'CARNET_CORRESPONDANCE' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-950/20">
            <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-purple-400" />
              Carnet de Correspondance Électronique Officiel
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Échangez directement avec le maître de classe et la direction de l'école. Tous les messages ont une valeur d'attestation officielle.
            </p>
          </div>

          {/* Formulaire d'envoi de message */}
          <form onSubmit={handleEnvoyerMessage} className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 space-y-3">
            <h4 className="text-xs font-bold text-white">Écrire un mot au Maître de Classe ({currentEnfant.maitreNom})</h4>
            
            <input
              type="text"
              placeholder="Objet du message (ex: Demande de rendez-vous, information de santé...)"
              value={nouveauMessageSujet}
              onChange={(e) => setNouveauMessageSujet(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white"
              required
            />

            <textarea
              rows={3}
              placeholder="Votre message au maître..."
              value={nouveauMessageContenu}
              onChange={(e) => setNouveauMessageContenu(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white"
              required
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Transmettre dans le Carnet
              </button>
            </div>
          </form>

          {/* Historique des messages du carnet */}
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 space-y-2 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                      {msg.expediteurRole}
                    </span>
                    <span className="font-bold text-white text-xs">{msg.expediteurNom}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{msg.dateEnvoi}</span>
                </div>

                <div className="text-xs font-bold text-purple-300">{msg.sujet}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{msg.contenu}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 5 : TRANSPARENCE GRAND PUBLIC */}
      {activeTab === 'TRANSPARENCE_PUBLIQUE' && (
        <div className="space-y-4">
          <TableauTransparencePublique />
        </div>
      )}

      {/* MODALE : PAIEMENT MOBILE MONEY */}
      {isPaiementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-emerald-300 dark:border-emerald-500/40 bg-white dark:bg-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Règlement via Mobile Money Sahélien</h3>
              </div>
              <button type="button" onClick={() => setIsPaiementModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleValiderPaiementMobileMoney} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Sélectionnez l'Opérateur Télécom</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOperateurPaiement('AIRTEL_MONEY')}
                    className={`p-2.5 rounded-lg border text-center font-bold text-xs transition-all cursor-pointer ${
                      operateurPaiement === 'AIRTEL_MONEY'
                        ? 'bg-red-50 dark:bg-red-900/40 border-red-500 text-red-900 dark:text-red-200 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Airtel Money Niger
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperateurPaiement('MOOV_MONEY_FLOOZ')}
                    className={`p-2.5 rounded-lg border text-center font-bold text-xs transition-all cursor-pointer ${
                      operateurPaiement === 'MOOV_MONEY_FLOOZ'
                        ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-500 text-blue-900 dark:text-blue-200 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Moov Money Flooz
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperateurPaiement('AL_IZZA_CASH')}
                    className={`p-2.5 rounded-lg border text-center font-bold text-xs transition-all cursor-pointer ${
                      operateurPaiement === 'AL_IZZA_CASH'
                        ? 'bg-emerald-50 dark:bg-emerald-900/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Al Izza Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperateurPaiement('ZAMANI_TELECOM')}
                    className={`p-2.5 rounded-lg border text-center font-bold text-xs transition-all cursor-pointer ${
                      operateurPaiement === 'ZAMANI_TELECOM'
                        ? 'bg-amber-50 dark:bg-amber-900/40 border-amber-500 text-amber-900 dark:text-amber-200 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Zamani Telecom
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Numéro Mobile de Facturation</label>
                <input
                  type="text"
                  value={numeroTelephonePaiement}
                  onChange={(e) => setNumeroTelephonePaiement(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Montant à Régler (FCFA)</label>
                <input
                  type="number"
                  value={montantPaiementFcfa}
                  onChange={(e) => setMontantPaiementFcfa(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  required
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300">
                Une notification USSD push sera envoyée sur votre téléphone portable pour saisie de votre code secret
                PIN. Aucune commission supplémentaire n'est facturée aux parents.
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsPaiementModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isPaiementEnCours}
                  className="px-4 py-2 rounded-lg font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow flex items-center gap-1.5 cursor-pointer"
                >
                  {isPaiementEnCours ? 'Validation en cours...' : `Confirmer le Paiement (${montantPaiementFcfa} FCFA)`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALE : JUSTIFICATION ABSENCE */}
      {isJustificationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-cyan-300 dark:border-cyan-500/40 bg-white dark:bg-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Justification d'Absence en Ligne</h3>
              </div>
              <button type="button" onClick={() => setIsJustificationModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnvoyerJustification} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Motif de l'Absence</label>
                <select
                  value={justificationMotif}
                  onChange={(e) => setJustificationMotif(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                >
                  <option value="Fièvre / Paludisme">Fièvre / Épisode de Paludisme</option>
                  <option value="Consultation Médicale / Dispensaire">Consultation au CSI / Dispensaire</option>
                  <option value="Urgence Familiale / Décès">Urgence ou deuil familial</option>
                  <option value="Intempéries / Voies d'accès impraticables">Intempéries / Pistes coupées</option>
                  <option value="Autre motif légitime">Autre motif légitime</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Explications Complémentaires</label>
                <textarea
                  rows={3}
                  value={justificationDetails}
                  onChange={(e) => setJustificationDetails(e.target.value)}
                  placeholder="Précisez les circonstances de l'absence..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsJustificationModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg font-bold bg-cyan-700 hover:bg-cyan-800 text-white shadow cursor-pointer"
                >
                  Transmettre Justificatif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
