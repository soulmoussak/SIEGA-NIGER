// Espace de Forum de Discussion Collaboratif (SIGEA Niger - Formation Continue)
// Permet aux enseignants et personnels administratifs d'échanger sur les contenus didactiques des formations suivies

import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  PlusCircle,
  ThumbsUp,
  MessageCircle,
  Paperclip,
  Search,
  Sparkles,
  UserCheck,
  CheckCircle2,
  Clock,
  Bookmark,
  Share2,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { TrainingSession } from '../../../types/formationContinue';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface ForumThread {
  id: string;
  sessionCode?: string;
  sessionTitre?: string;
  titre: string;
  auteurNom: string;
  auteurRole: string;
  auteurRegion: string;
  dateCreation: string;
  contenu: string;
  categorie: string;
  likesCount: number;
  reponsesCount: number;
  estResolu: boolean;
  estOfficielDFPC?: boolean;
  tags: string[];
  reponses: {
    id: string;
    auteurNom: string;
    auteurRole: string;
    date: string;
    contenu: string;
    estFormateur?: boolean;
    likes: number;
  }[];
}

interface FormationForumCollabProps {
  currentUser: SIGEAUser;
  sessions: TrainingSession[];
}

export const FormationForumCollab: React.FC<FormationForumCollabProps> = ({
  currentUser,
  sessions
}) => {
  const { theme } = useSahelianTheme();

  // Fils de discussion initiaux représentatifs du contexte éducatif nigérien
  const [threads, setThreads] = useState<ForumThread[]>([
    {
      id: 'TH-01',
      sessionCode: 'DFPC-2026-LIT-01',
      sessionTitre: 'Didactique Fondamentale de la Lecture et de l’Écriture au CI/CP',
      titre: 'Comment adapter les coins-lecture dans une classe de 75 élèves sans mobilier ?',
      auteurNom: 'M. Harouna Souley',
      auteurRole: 'Enseignant Titulaire CM2',
      auteurRegion: 'Niamey',
      dateCreation: 'Il y a 2 jours',
      contenu: 'Dans notre école de Château 1, nous appliquons la méthode syllabique vue en stage DFPC. Cependant avec les effectifs de 75 apprenants, la rotation des groupes de lecture pose un défi d’organisation spatiale. Quels supports de substitution fabriquez-vous localement ?',
      categorie: 'Didactique & Matériels locaux',
      likesCount: 18,
      reponsesCount: 4,
      estResolu: true,
      tags: ['Lecture CP', 'Effectifs pléthoriques', 'Matériaux locaux'],
      reponses: [
        {
          id: 'REP-1',
          auteurNom: 'Pr. Idrissa Hassane',
          auteurRole: 'Inspecteur Pédagogique National / Formateur DFPC',
          date: 'Il y a 1 jour',
          contenu: 'Excellente question M. Souley. À l’ENI de Niamey, nous recommandons les "pochettes murales en tissu de récupération" fixées aux parois en banco ou sous paillote. Les élèves de CP peuvent y piocher des étiquettes-mots syllabiques par binômes sans encombrer les allées.',
          estFormateur: true,
          likes: 12
        },
        {
          id: 'REP-2',
          auteurNom: 'Mme Mariama Moussa',
          auteurRole: 'Inspectrice ICEP Niamey Nord',
          date: 'Il y a 18h',
          contenu: 'Nous avons validé cette pratique lors de notre dernière visite CAPED. N’hésitez pas à solliciter le comité COGES pour l’achat de ficelle et cartons de récupération auprès du marché local.',
          estFormateur: false,
          likes: 8
        }
      ]
    },
    {
      id: 'TH-02',
      sessionCode: 'DFPC-2026-TIC-02',
      sessionTitre: 'Intégration du Numérique Éducatif et Utilisation Avancée du SIGEA Hors-Ligne',
      titre: 'Synchronisation des carnets de notes solaires en zone de couverture intermittente',
      auteurNom: 'M. Salifou Ibrahim',
      auteurRole: 'Directeur d’École Primaire',
      auteurRegion: 'Tillabéri',
      dateCreation: 'Il y a 3 jours',
      contenu: 'Nous avons testé la saisie des notes du 1er trimestre en mode WORM déconnecté. La file d’attente locale stocke bien les 320 fiches, mais quelle est la meilleure plage horaire pour la synchronisation automatique 2G vers le serveur central DSI ?',
      categorie: 'Numérique & SIGEA Mobile',
      likesCount: 14,
      reponsesCount: 2,
      estResolu: false,
      estOfficielDFPC: true,
      tags: ['SIGEA Mobile', 'Tablettes solaires', 'Synchronisation'],
      reponses: [
        {
          id: 'REP-3',
          auteurNom: 'M. Ousseini Dan Gado',
          auteurRole: 'Ingénieur Formateur DSI',
          date: 'Il y a 2 jours',
          contenu: 'Le service de synchronisation automatique du SIGEA déclenche un envoi par micro-paquets dès que le signal 2G dépasse 1 barre. Vous pouvez aussi forcer l’envoi manuel depuis le menu "État de la Connexion" en fin de journée.',
          estFormateur: true,
          likes: 9
        }
      ]
    },
    {
      id: 'TH-03',
      sessionCode: 'DFPC-2026-BIL-03',
      sessionTitre: 'Approches Bilingues et Enseignement Conjoint : Langues Nationales et Français',
      titre: 'Partage de fiches didactiques de transition orthographique Hausa -> Français',
      auteurNom: 'Dr. Fatima Saley',
      auteurRole: 'Experte Linguistique DPLN / Formatrice DFPC',
      auteurRegion: 'Maradi',
      dateCreation: 'Il y a 4 jours',
      contenu: 'Chers collègues stagiaires de la vague Maradi/Zinder, je mets à disposition de la communauté 6 fiches d’activités de transferts phonémiques pour la classe de CE1. Vous pouvez les tester et remonter vos retours ici avant l’homologation nationale.',
      categorie: 'Pédagogie Bilingue (2P)',
      likesCount: 29,
      reponsesCount: 6,
      estResolu: true,
      estOfficielDFPC: true,
      tags: ['Langues nationales', 'Fiches CE1', 'DPLN'],
      reponses: []
    }
  ]);

  const [selectedThread, setSelectedThread] = useState<ForumThread | null>(threads[0]);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('TOUS');
  const [newResponseText, setNewResponseText] = useState('');
  const [isNewThreadModalOpen, setIsNewThreadModalOpen] = useState(false);

  // Formulaire nouveau fil
  const [newThreadForm, setNewThreadForm] = useState({
    titre: '',
    sessionCode: '',
    categorie: 'Didactique & Pédagogie',
    contenu: '',
    tagsText: 'Pédagogie, DFPC'
  });

  const handleAddResponse = () => {
    if (!newResponseText.trim() || !selectedThread) return;

    const newRep = {
      id: `REP-${Date.now()}`,
      auteurNom: `${currentUser.prenom} ${currentUser.nom}`,
      auteurRole: currentUser.roleLibelle || currentUser.role,
      date: 'À l’instant',
      contenu: newResponseText,
      estFormateur: currentUser.niveau <= 8,
      likes: 0
    };

    const updated = {
      ...selectedThread,
      reponsesCount: selectedThread.reponsesCount + 1,
      reponses: [...selectedThread.reponses, newRep]
    };

    setThreads(prev => prev.map(t => t.id === selectedThread.id ? updated : t));
    setSelectedThread(updated);
    setNewResponseText('');
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadForm.titre.trim() || !newThreadForm.contenu.trim()) return;

    const matchedSession = sessions.find(s => s.code === newThreadForm.sessionCode);

    const newTh: ForumThread = {
      id: `TH-${Date.now()}`,
      sessionCode: newThreadForm.sessionCode || undefined,
      sessionTitre: matchedSession?.titre,
      titre: newThreadForm.titre,
      auteurNom: `${currentUser.prenom} ${currentUser.nom}`,
      auteurRole: currentUser.roleLibelle || currentUser.role,
      auteurRegion: currentUser.region || 'Niamey',
      dateCreation: 'À l’instant',
      contenu: newThreadForm.contenu,
      categorie: newThreadForm.categorie,
      likesCount: 0,
      reponsesCount: 0,
      estResolu: false,
      tags: newThreadForm.tagsText.split(',').map(t => t.trim()).filter(Boolean),
      reponses: []
    };

    setThreads([newTh, ...threads]);
    setSelectedThread(newTh);
    setIsNewThreadModalOpen(false);
    setNewThreadForm({
      titre: '',
      sessionCode: '',
      categorie: 'Didactique & Pédagogie',
      contenu: '',
      tagsText: 'Pédagogie, DFPC'
    });
  };

  const filteredThreads = threads.filter(t => {
    const matchSearch = searchFilter === '' || 
      t.titre.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.contenu.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.auteurNom.toLowerCase().includes(searchFilter.toLowerCase());

    const matchTag = selectedTag === 'TOUS' || t.tags.includes(selectedTag);
    return matchSearch && matchTag;
  });

  return (
    <div className="space-y-5">
      {/* En-tête du Forum Collaboratif */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Espace Collaboratif Inter-Écoles
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Mutualisation Didactique & Communauté de Pratiques</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-700" />
            <span>Forum Pédagogique des Formations DFPC</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Échangez avec vos pairs et les formateurs certifiés sur la mise en œuvre pratique des méthodes enseignées, partagez vos fiches de préparation et résolvez les défis de classe.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewThreadModalOpen(true)}
          className="px-4 py-2 rounded-lg text-xs font-bold text-white transition-all shadow-xs cursor-pointer flex items-center gap-2 self-start md:self-center"
          style={{ backgroundColor: theme.colors.accentPrimary }}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Poser une Question / Ouvrir un Sujet</span>
        </button>
      </div>

      {/* Disposition en 2 Colonnes (Liste des fils & Fil sélectionné) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Colonne Gauche : Liste des Sujets (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {/* Recherche rapide */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par mot-clé, thématique, auteur..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredThreads.map(th => {
              const isSelected = selectedThread?.id === th.id;
              return (
                <div
                  key={th.id}
                  onClick={() => setSelectedThread(th)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-300 shadow-2xs'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                    <span className="font-bold text-emerald-800 uppercase">{th.categorie}</span>
                    <span>{th.dateCreation}</span>
                  </div>

                  <h4 className="text-xs font-black text-slate-900 leading-snug line-clamp-2">
                    {th.titre}
                  </h4>

                  <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">
                    {th.contenu}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 mt-2 border-t border-slate-100">
                    <span className="truncate max-w-[150px]">
                      Par <strong>{th.auteurNom}</strong> ({th.auteurRegion})
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-2.5 h-2.5 text-slate-400" />
                        {th.likesCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-2.5 h-2.5 text-slate-400" />
                        {th.reponsesCount}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Colonne Droite : Fil de Discussion Actif (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between min-h-[500px]">
          {selectedThread ? (
            <div className="space-y-4">
              {/* En-tête du fil */}
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 flex-wrap text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold uppercase">
                    {selectedThread.categorie}
                  </span>
                  {selectedThread.sessionCode && (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono font-bold">
                      {selectedThread.sessionCode}
                    </span>
                  )}
                  {selectedThread.estResolu && (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Résolu avec validation formateur</span>
                    </span>
                  )}
                </div>

                <h3 className="text-base font-black text-slate-900 mt-1">
                  {selectedThread.titre}
                </h3>

                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5 flex-wrap">
                  <span>Initié par <strong className="text-slate-800">{selectedThread.auteurNom}</strong></span>
                  <span>·</span>
                  <span>{selectedThread.auteurRole}</span>
                  <span>·</span>
                  <span>Région de {selectedThread.auteurRegion}</span>
                  <span>·</span>
                  <span>{selectedThread.dateCreation}</span>
                </div>
              </div>

              {/* Message initial */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 leading-relaxed">
                {selectedThread.contenu}

                <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-slate-200/60 flex-wrap">
                  {selectedThread.tags.map((tag, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Réponses de la communauté */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-slate-500" />
                  <span>Réponses & Conseils Pédagogiques ({selectedThread.reponses.length})</span>
                </h4>

                {selectedThread.reponses.length === 0 ? (
                  <p className="text-xs text-slate-400 italic p-3 text-center bg-slate-50/50 rounded-lg">
                    Aucune réponse pour l’instant. Soyez le premier à apporter votre éclairage didactique !
                  </p>
                ) : (
                  selectedThread.reponses.map(rep => (
                    <div 
                      key={rep.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        rep.estFormateur
                          ? 'bg-amber-50/40 border-amber-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <strong className="text-slate-900">{rep.auteurNom}</strong>
                          <span className="text-[10px] text-slate-500">{rep.auteurRole}</span>
                          {rep.estFormateur && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                              Formateur Homologué DFPC
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">{rep.date}</span>
                      </div>

                      <p className="text-slate-700 leading-relaxed">
                        {rep.contenu}
                      </p>

                      <div className="flex items-center justify-end text-[10px] text-slate-500 pt-1">
                        <button type="button" className="flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                          <ThumbsUp className="w-2.5 h-2.5" />
                          <span>Utile ({rep.likes})</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Zone de saisie d'une réponse */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <textarea
                  rows={2}
                  placeholder="Partagez votre retour d’expérience en classe ou votre conseil méthodologique..."
                  value={newResponseText}
                  onChange={(e) => setNewResponseText(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    Conforme à la Charte Déontologique du Corps Enseignant
                  </span>
                  <button
                    type="button"
                    onClick={handleAddResponse}
                    disabled={!newResponseText.trim()}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publier ma réponse</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs">
              Sélectionnez un sujet dans la liste pour lire les échanges.
            </div>
          )}
        </div>
      </div>

      {/* Modal Création Nouveau Fil */}
      {isNewThreadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">Forum DFPC</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">Ouvrir un Débat Pédagogique</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewThreadModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateThread} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé de votre question / sujet :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Remédiation pour les élèves non-lecteurs en fin de CI"
                  value={newThreadForm.titre}
                  onChange={(e) => setNewThreadForm({ ...newThreadForm, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Thématique :</label>
                  <select
                    value={newThreadForm.categorie}
                    onChange={(e) => setNewThreadForm({ ...newThreadForm, categorie: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="Didactique & Pédagogie">Didactique & Pédagogie</option>
                    <option value="Numérique & SIGEA Mobile">Numérique & SIGEA Mobile</option>
                    <option value="Pédagogie Bilingue (2P)">Pédagogie Bilingue (2P)</option>
                    <option value="Gestion de Classe Plurigrade">Gestion de Classe Plurigrade</option>
                    <option value="Administration & LOLF">Administration & LOLF</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Session DFPC liée :</label>
                  <select
                    value={newThreadForm.sessionCode}
                    onChange={(e) => setNewThreadForm({ ...newThreadForm, sessionCode: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="">Général / Hors session</option>
                    {sessions.map(s => (
                      <option key={s.id} value={s.code}>{s.code} - {s.titre.slice(0, 30)}...</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description détaillée du problème ou partage :</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Expliquez la situation concrète dans votre école, les difficultés rencontrées et ce que vous souhaitez mutualiser..."
                  value={newThreadForm.contenu}
                  onChange={(e) => setNewThreadForm({ ...newThreadForm, contenu: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mots-clés (séparés par virgules) :</label>
                <input
                  type="text"
                  placeholder="Lecture, CP, Matériel local, Niamey"
                  value={newThreadForm.tagsText}
                  onChange={(e) => setNewThreadForm({ ...newThreadForm, tagsText: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewThreadModalOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Publier le sujet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
