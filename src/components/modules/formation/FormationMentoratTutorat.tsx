// Sous-module Mentorat, Tutorat Visioconférence, Journal de Réflexion & Peer-Review (SIGEA Niger - DFPC)
// Accompagnement individualisé des maîtres, coaching en direct, carnet d'auto-évaluation et révision par les pairs

import React, { useState } from 'react';
import {
  Users,
  Video,
  BookOpen,
  CheckCircle2,
  Calendar,
  MessageSquare,
  Clock,
  Sparkles,
  Award,
  Star,
  FileCheck2,
  FileText,
  UserCheck,
  Send,
  PlusCircle,
  ThumbsUp,
  X,
  PhoneCall,
  Mic,
  MicOff,
  VideoOff
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface MentoringPair {
  id: string;
  mentorNom: string;
  mentorTitre: string;
  mentorStructure: string;
  filleulNom: string;
  filleulMatricule: string;
  filleulStructure: string;
  dateDebut: string;
  nbSeancesRealisees: number;
  nbSeancesObjectif: number;
  prochaineSeance: string;
  themeActuel: string;
  statut: 'ACTIF' | 'VALIDE' | 'CLOTURE';
}

interface JournalEntry {
  id: string;
  date: string;
  discipline: string;
  classe: string;
  titreSeance: string;
  methodeAppliquee: string;
  reussitesConstatees: string;
  difficultesRencontrees: string;
  remediationPrevue: string;
  autoEvaluationScore: number; // 1 à 5
}

interface PeerReviewProject {
  id: string;
  titreProjet: string;
  auteurNom: string;
  auteurRegion: string;
  discipline: string;
  dateSoumission: string;
  documentTitre: string;
  statut: 'EN_ATTENTE_EVAL' | 'EVALUE';
  noteMoyenne?: number;
  commentairesPairs: {
    evaluateurNom: string;
    note: number; // sur 20
    remarque: string;
    pointsForts: string;
    axesAmelioration: string;
  }[];
}

interface FormationMentoratTutoratProps {
  currentUser: SIGEAUser;
}

export const FormationMentoratTutorat: React.FC<FormationMentoratTutoratProps> = ({
  currentUser
}) => {
  const { theme } = useSahelianTheme();

  const [activeSubTab, setActiveSubTab] = useState<'MENTORAT' | 'TUTORAT_VIDEO' | 'JOURNAL_REFLEXION' | 'PEER_REVIEW'>('MENTORAT');

  // 1. Données de mentorat (Jumelage)
  const [mentoringPairs] = useState<MentoringPair[]>([
    {
      id: 'PAIR-01',
      mentorNom: 'M. Ousseini Dan Gado',
      mentorTitre: 'Maître d’Application Référent (20 ans exp.)',
      mentorStructure: 'École Normale d’Instituteurs de Dosso',
      filleulNom: `${currentUser.prenom} ${currentUser.nom}`,
      filleulMatricule: currentUser.matricule,
      filleulStructure: currentUser.structureNom || 'École Primaire Château 1',
      dateDebut: '15 Septembre 2026',
      nbSeancesRealisees: 3,
      nbSeancesObjectif: 6,
      prochaineSeance: 'Jeudi 22 Octobre 2026 (16h00)',
      themeActuel: 'Remédiation différenciée en lecture au cours moyen',
      statut: 'ACTIF'
    }
  ]);

  // 2. Journal de réflexion numérique
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([
    {
      id: 'JRN-01',
      date: '2026-10-02',
      discipline: 'Français / Vocabulaire',
      classe: 'CM2',
      titreSeance: 'Les synonymes et antonymes en contexte sahélien',
      methodeAppliquee: 'Travail en îlots de 4 élèves avec ardoises et fiches plastifiées',
      reussitesConstatees: 'Forte participation des élèves timides du fond de classe. 80% des binômes ont réussi les appariements.',
      difficultesRencontrees: 'Gestion du temps lors de la mise en commun (dépassement de 10 minutes sur l’horaire officiel).',
      remediationPrevue: 'Utiliser un sablier visuel au tableau pour limiter le temps de restitution à 2 minutes par groupe.',
      autoEvaluationScore: 4
    }
  ]);

  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [newEntryForm, setNewEntryForm] = useState({
    discipline: 'Mathématiques',
    classe: 'CM2',
    titreSeance: '',
    methodeAppliquee: '',
    reussitesConstatees: '',
    difficultesRencontrees: '',
    remediationPrevue: '',
    autoEvaluationScore: 4
  });

  // 3. Peer-Review (Travaux de fin de stage)
  const [peerProjects, setPeerProjects] = useState<PeerReviewProject[]>([
    {
      id: 'PROJ-01',
      titreProjet: 'Fiche Pédagogique Conjointe : Les fractions et le partage en milieu pastoral',
      auteurNom: 'M. Harouna Souley',
      auteurRegion: 'Niamey',
      discipline: 'Mathématiques CM1/CM2',
      dateSoumission: '2026-10-01',
      documentTitre: 'Fiche_Didactique_Fractions_Pastorales_CM2.pdf',
      statut: 'EVALUE',
      noteMoyenne: 17.5,
      commentairesPairs: [
        {
          evaluateurNom: 'Mme Amina Moussa (Tahoua)',
          note: 18,
          remarque: 'Excellente contextualisation avec le partage des troupeaux et des mesures de mil.',
          pointsForts: 'Clarté des consignes, prise en compte de la langue locale pour débloquer le concept.',
          axesAmelioration: 'Prévoir un barème plus progressif pour les élèves dyscalculiques.'
        }
      ]
    }
  ]);

  // 4. Session de Visioconférence Simulée (Tutorat en Direct)
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);

  const handleSaveJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntryForm.titreSeance) return;

    const entry: JournalEntry = {
      id: `JRN-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      discipline: newEntryForm.discipline,
      classe: newEntryForm.classe,
      titreSeance: newEntryForm.titreSeance,
      methodeAppliquee: newEntryForm.methodeAppliquee,
      reussitesConstatees: newEntryForm.reussitesConstatees,
      difficultesRencontrees: newEntryForm.difficultesRencontrees,
      remediationPrevue: newEntryForm.remediationPrevue,
      autoEvaluationScore: newEntryForm.autoEvaluationScore
    };

    setJournalEntries([entry, ...journalEntries]);
    setIsNewEntryOpen(false);
    setNewEntryForm({
      discipline: 'Mathématiques',
      classe: 'CM2',
      titreSeance: '',
      methodeAppliquee: '',
      reussitesConstatees: '',
      difficultesRencontrees: '',
      remediationPrevue: '',
      autoEvaluationScore: 4
    });
  };

  return (
    <div className="space-y-6">
      {/* En-tête Institutionnel & Commutateur */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Accompagnement Clinique Personnalisé
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Mentorat, Tutorat & Évaluation entre Pairs</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-700" />
            <span>Accompagnement des Maîtres & Évaluation Continue</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Bénéficiez d'un parrainage pédagogique par un maître d'application expérimenté, participez à des séances de coaching en visioconférence et évaluez vos productions entre pairs.
          </p>
        </div>

        {/* Sous-onglets */}
        <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('MENTORAT')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
              activeSubTab === 'MENTORAT' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mentorat (Jumelage)
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('TUTORAT_VIDEO')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
              activeSubTab === 'TUTORAT_VIDEO' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tutorat en Direct (Visio)
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('JOURNAL_REFLEXION')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
              activeSubTab === 'JOURNAL_REFLEXION' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Journal de Réflexion ({journalEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('PEER_REVIEW')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
              activeSubTab === 'PEER_REVIEW' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Peer-Review ({peerProjects.length})
          </button>
        </div>
      </div>

      {/* 1. MENTORAT (JUMELAGE) */}
      {activeSubTab === 'MENTORAT' && (
        <div className="space-y-6">
          {mentoringPairs.map((pair) => (
            <div key={pair.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    Contrat de Jumelage Républicain Homologué DFPC
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">
                    Parrainage Actif : {pair.mentorNom} & {pair.filleulNom}
                  </h3>
                  <span className="text-xs text-slate-500">
                    Initié le {pair.dateDebut} · Statut : <strong className="text-emerald-700">{pair.statut}</strong>
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Séances accomplies</span>
                  <span className="text-xl font-black text-slate-900">{pair.nbSeancesRealisees} / {pair.nbSeancesObjectif}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Carte Mentor */}
                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-amber-900 block">Mentor Référent (Parrain)</span>
                  <h4 className="text-sm font-black text-slate-900">{pair.mentorNom}</h4>
                  <p className="text-xs text-slate-600">{pair.mentorTitre}</p>
                  <p className="text-xs text-slate-500">Structure : {pair.mentorStructure}</p>
                </div>

                {/* Carte Filleul */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-slate-700 block">Enseignant Accompagné (Filleul)</span>
                  <h4 className="text-sm font-black text-slate-900">{pair.filleulNom}</h4>
                  <p className="text-xs text-slate-600">Matricule : {pair.filleulMatricule}</p>
                  <p className="text-xs text-slate-500">Affectation : {pair.filleulStructure}</p>
                </div>
              </div>

              {/* Thématique de travail en cours */}
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Thème Didactique en Cours :</span>
                  <span className="text-emerald-700 font-bold">Prochaine séance : {pair.prochaineSeance}</span>
                </div>
                <p className="text-slate-700">« {pair.themeActuel} »</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('TUTORAT_VIDEO')}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer flex items-center gap-1.5"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  <Video className="w-4 h-4" />
                  <span>Démarrer la Séance de Coaching en Visio</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. TUTORAT EN DIRECT (VISIOCONFÉRENCE SIMULÉE) */}
      {activeSubTab === 'TUTORAT_VIDEO' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
            <div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold uppercase">Salle Numérique DFPC-LIVE-01</span>
              <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                Séance de Tutorat Clinique en Direct
              </h3>
              <span className="text-xs text-slate-600 dark:text-slate-400">Interlocuteur : M. Ousseini Dan Gado (Maître d'Application Référent)</span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isVideoCallActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{isVideoCallActive ? 'En direct (Cryptage AES)' : 'En attente de connexion'}</span>
            </div>
          </div>

          {/* Écran Visio Interactif */}
          <div className="relative rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900 aspect-video max-h-[380px] flex items-center justify-center border border-slate-200 dark:border-slate-700">
            {isVideoCallActive ? (
              <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-slate-800 dark:to-slate-900">
                {/* Simulation de l'expert en visio */}
                <div className="text-center space-y-3 px-4">
                  <div className="w-24 h-24 rounded-full bg-amber-600 border-4 border-amber-300 text-white flex items-center justify-center text-3xl font-black mx-auto shadow-xl">
                    OD
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">M. Ousseini Dan Gado</h4>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">Connecté depuis l'ENI de Dosso · Audio HD</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 italic max-w-md mx-auto bg-white/80 dark:bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
                    « Bonjour M. Souley ! Revenons sur la séance d'écriture de mardi dernier. Comment avez-vous réparti vos groupes ? »
                  </p>
                </div>

                {/* Retour vignette de l'utilisateur (coin bas-droit) */}
                <div className="absolute bottom-4 right-4 w-36 h-24 rounded-lg bg-white dark:bg-slate-800 border-2 border-emerald-500/40 p-2 flex flex-col justify-between text-[10px] shadow-md">
                  <span className="text-slate-900 dark:text-white font-bold">{currentUser.prenom} {currentUser.nom}</span>
                  <span className="text-slate-600 dark:text-slate-400">Votre caméra (Niamey)</span>
                </div>
              </div>
            ) : (
              <div className="text-center p-8 space-y-3">
                <Video className="w-12 h-12 text-slate-400 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Prêt pour votre séance de coaching ?</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  Vérifiez votre micro et votre caméra. La séance sera documentée dans votre carnet de développement professionnel.
                </p>
                <button
                  type="button"
                  onClick={() => setIsVideoCallActive(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shadow-md cursor-pointer inline-flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Rejoindre la Session de Coaching</span>
                </button>
              </div>
            )}
          </div>

          {/* Barre de commandes de l'appel */}
          {isVideoCallActive && (
            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setIsMicMuted(!isMicMuted)}
                className={`p-3 rounded-full cursor-pointer transition-colors ${isMicMuted ? 'bg-rose-600' : 'bg-slate-800 hover:bg-slate-700'}`}
              >
                {isMicMuted ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white" />}
              </button>

              <button
                type="button"
                onClick={() => setIsVideoMuted(!isVideoMuted)}
                className={`p-3 rounded-full cursor-pointer transition-colors ${isVideoMuted ? 'bg-rose-600' : 'bg-slate-800 hover:bg-slate-700'}`}
              >
                {isVideoMuted ? <VideoOff className="w-5 h-5 text-white" /> : <Video className="w-5 h-5 text-white" />}
              </button>

              <button
                type="button"
                onClick={() => setIsVideoCallActive(false)}
                className="px-6 py-2.5 rounded-full bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 cursor-pointer flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                <span>Terminer la Séance</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. JOURNAL DE RÉFLEXION NUMÉRIQUE */}
      {activeSubTab === 'JOURNAL_REFLEXION' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              Consignez l'application concrète en classe des techniques apprises en stage DFPC.
            </span>
            <button
              type="button"
              onClick={() => setIsNewEntryOpen(true)}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-white transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Nouvelle Note de Pratique</span>
            </button>
          </div>

          {journalEntries.map(entry => (
            <div key={entry.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                    <span>{entry.date}</span>
                    <span>·</span>
                    <span className="font-bold text-slate-700 uppercase">{entry.discipline} ({entry.classe})</span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900 mt-0.5">{entry.titreSeance}</h4>
                </div>
                <div className="flex items-center gap-1 text-xs text-amber-600 font-bold">
                  <span>Auto-évaluation :</span>
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-3 h-3 ${s <= entry.autoEvaluationScore ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
                <div className="p-3 rounded-lg bg-slate-50">
                  <strong className="text-slate-800 block mb-1">Méthode DFPC testée :</strong>
                  <p className="text-slate-600">{entry.methodeAppliquee}</p>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100">
                  <strong className="text-emerald-950 block mb-1">Succès observés :</strong>
                  <p className="text-emerald-900/90">{entry.reussitesConstatees}</p>
                </div>
                <div className="p-3 rounded-lg bg-amber-50/50 border border-amber-100">
                  <strong className="text-amber-950 block mb-1">Ajustement prévu :</strong>
                  <p className="text-amber-900/90">{entry.remediationPrevue}</p>
                </div>
              </div>
            </div>
          ))}

          {/* Modal Nouvelle Note de Journal */}
          {isNewEntryOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-black text-slate-900">Consigner une Séance de Classe</h3>
                  <button type="button" onClick={() => setIsNewEntryOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveJournalEntry} className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Intitulé de la séance :</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex : Séance de calcul mental avec le boulier"
                      value={newEntryForm.titreSeance}
                      onChange={e => setNewEntryForm({ ...newEntryForm, titreSeance: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Méthode DFPC expérimentée :</label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Technique découverte lors de la dernière session de formation..."
                      value={newEntryForm.methodeAppliquee}
                      onChange={e => setNewEntryForm({ ...newEntryForm, methodeAppliquee: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Points forts & réactions des élèves :</label>
                    <textarea
                      rows={2}
                      placeholder="Qu'est-ce qui a bien fonctionné ? Quel pourcentage d'élèves a compris ?"
                      value={newEntryForm.reussitesConstatees}
                      onChange={e => setNewEntryForm({ ...newEntryForm, reussitesConstatees: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Remédiation pour la prochaine fois :</label>
                    <input
                      type="text"
                      placeholder="Ajustement prévu..."
                      value={newEntryForm.remediationPrevue}
                      onChange={e => setNewEntryForm({ ...newEntryForm, remediationPrevue: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button type="button" onClick={() => setIsNewEntryOpen(false)} className="px-3 py-1.5 text-slate-600 font-bold">
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-white font-bold rounded-lg shadow-xs"
                      style={{ backgroundColor: theme.colors.accentPrimary }}
                    >
                      Enregistrer dans mon journal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. PEER-REVIEW (RÉVISION PAR LES PAIRS) */}
      {activeSubTab === 'PEER_REVIEW' && (
        <div className="space-y-5">
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs text-amber-950 flex items-center justify-between">
            <span>
              Le système de révision par les pairs permet à chaque stagiaire de faire évaluer ses fiches de préparation par 2 collègues avant validation définitive par l'inspecteur.
            </span>
            <span className="font-bold shrink-0 ml-4">Supervision DFPC</span>
          </div>

          {peerProjects.map(proj => (
            <div key={proj.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-emerald-800 uppercase font-bold">{proj.discipline}</span>
                  <h4 className="text-base font-black text-slate-900 mt-0.5">{proj.titreProjet}</h4>
                  <span className="text-xs text-slate-500">Par {proj.auteurNom} ({proj.auteurRegion}) · Déposé le {proj.dateSoumission}</span>
                </div>

                <div className="text-right">
                  <span className="text-lg font-black text-emerald-800">{proj.noteMoyenne}/20</span>
                  <span className="text-[10px] text-slate-400 block font-semibold">Note par les pairs</span>
                </div>
              </div>

              {/* Évaluations reçues */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Avis et Recommandations des Collègues :
                </span>
                {proj.commentairesPairs.map((com, i) => (
                  <div key={i} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-800">{com.evaluateurNom}</span>
                      <span className="text-emerald-700">{com.note}/20</span>
                    </div>
                    <p className="text-slate-700 italic">« {com.remarque} »</p>
                    <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/80">
                      <strong>Points forts :</strong> {com.pointsForts}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      <strong>Axes d’amélioration :</strong> {com.axesAmelioration}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
