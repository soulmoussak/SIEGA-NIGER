// Module Plateforme E-Learning & Ressources Numériques - SIGEA Niger
// Espace Élèves & Enseignants pour les cours numériques, dépôt de devoirs, forums modérés
// et outil d'accessibilité linguistique vers les langues nationales (Haoussa, Zarma, Tamasheq)

import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  GraduationCap,
  FileText,
  UploadCloud,
  MessageSquare,
  Languages,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  Filter,
  Play,
  Download,
  Send,
  Star,
  Users,
  Award,
  Video,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Check,
  X,
  Volume2
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type NiveauScolaire = 'PRIMAIRE_CM2' | 'COLLEGE_3EME' | 'LYCEE_TLE_D' | 'LYCEE_TLE_A';
export type DisciplineScolaire = 'MATHEMATIQUES' | 'FRANCAIS' | 'SCIENCES_PHYSIQUES' | 'SVT' | 'HISTOIRE_GEO' | 'PHILOSOPHIE';
export type LangueNationale = 'HAOUSSA' | 'ZARMA' | 'TAMASHEQ' | 'KANURI' | 'FULFULDE';

export interface CoursRessource {
  id: string;
  titre: string;
  discipline: DisciplineScolaire;
  niveau: NiveauScolaire;
  dureeMinutes: number;
  enseignantNom: string;
  etablissement: string;
  description: string;
  resumeHaoussa?: string;
  resumeZarma?: string;
  fichierFormat: 'PDF_INDRAP' | 'VIDEO_COURS' | 'AUDIO_ORTN' | 'QUIZ_INTERACTIF';
  nbTelechargements: number;
  estDisponibleHorsLigne: boolean;
}

export interface DevoirRendu {
  id: string;
  titreDevoir: string;
  discipline: DisciplineScolaire;
  eleveNom: string;
  classe: string;
  dateDepot: string;
  dateLimite: string;
  statut: 'RENDU_A_TEMPS' | 'CORRIGE' | 'EN_RETARD';
  noteObtenue?: number;
  commentaireProf?: string;
}

export interface DiscussionForum {
  id: string;
  sujet: string;
  discipline: DisciplineScolaire;
  auteurNom: string;
  roleAuteur: 'ELEVE' | 'ENSEIGNANT';
  datePublication: string;
  nbReponses: number;
  estResolu: boolean;
  messageInitial: string;
  moderateurCertifie: string;
}

interface ModuleELearningElevesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleELearningEleves: React.FC<ModuleELearningElevesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglet courant
  const [activeTab, setActiveTab] = useState<'COURS' | 'DEVOIRS' | 'FORUM' | 'TRADUCTEUR_LANGUES'>('COURS');

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('TOUTES');
  const [selectedNiveau, setSelectedNiveau] = useState<string>('TOUS');

  // Traducteur Langues Nationales
  const [texteSourceFrancais, setTexteSourceFrancais] = useState(
    'La photosynthèse est le processus bioénergétique qui permet aux plantes vertes de synthétiser de la matière organique grâce à l’énergie lumineuse du soleil et à l’eau absorbée par les racines.'
  );
  const [langueCible, setLangueCible] = useState<LangueNationale>('HAOUSSA');
  const [traductionResultat, setTraductionResultat] = useState<string>(
    'Tsarin hoton-haske (Photosynthèse) wani tsari ne na kwayoyin halitta wanda yake ba wa tsirrai kore damar samar da abinci ta hanyar amfani da hasken rana da ruwan da aka shaka daga saiwoyi.'
  );
  const [isTranslating, setIsTranslating] = useState(false);

  // Modals & toast
  const [isNewDevoirModalOpen, setIsNewDevoirModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'eln_cours') setActiveTab('COURS');
    else if (activeSubModule === 'eln_devoirs') setActiveTab('DEVOIRS');
    else if (activeSubModule === 'eln_forum') setActiveTab('FORUM');
    else if (activeSubModule === 'eln_langues') setActiveTab('TRADUCTEUR_LANGUES');
  }, [activeSubModule]);

  // Catalogue des cours numériques
  const [coursList, setCoursList] = useState<CoursRessource[]>([
    {
      id: 'CRS-01',
      titre: 'Théorème de Thalès & Homothétie dans le Plan',
      discipline: 'MATHEMATIQUES',
      niveau: 'COLLEGE_3EME',
      dureeMinutes: 45,
      enseignantNom: 'M. Ousmane Abdou (Lycée Dan Baskoré)',
      etablissement: 'DREN Maradi',
      description: 'Démonstrations géométriques pas à pas, exercices corrigés du BEPC et résumés en audio pour révision.',
      resumeHaoussa: 'Ka’idar Thalès da yadda ake amfani da ita wajen auna tazarar layuka a lissafi.',
      resumeZarma: 'Thalès alkaasi dumi kaŋ ga gaaba nda biroizey a teeyan dumi.',
      fichierFormat: 'VIDEO_COURS',
      nbTelechargements: 1240,
      estDisponibleHorsLigne: true
    },
    {
      id: 'CRS-02',
      titre: 'Optique Géométrique : Réfraction & Lentilles Minces',
      discipline: 'SCIENCES_PHYSIQUES',
      niveau: 'LYCEE_TLE_D',
      dureeMinutes: 60,
      enseignantNom: 'Dr. Saley Harouna',
      etablissement: 'Lycée Kassaï Niamey',
      description: 'Lois de Snell-Descartes, construction des images virtuelles et réelles, applications aux microscopes.',
      resumeHaoussa: 'Hasken kimiyya da yadda madubin gani yake sarrafa haske.',
      fichierFormat: 'PDF_INDRAP',
      nbTelechargements: 980,
      estDisponibleHorsLigne: true
    },
    {
      id: 'CRS-03',
      titre: 'La Révolution Industrielle & l’Histoire Coloniale au Sahel',
      discipline: 'HISTOIRE_GEO',
      niveau: 'COLLEGE_3EME',
      dureeMinutes: 40,
      enseignantNom: 'Mme Aïchatou Boureima',
      etablissement: 'CES Téra (Tillabéri)',
      description: 'Cours conforme au programme officiel du MEN avec cartes interactives et repères chronologiques.',
      fichierFormat: 'AUDIO_ORTN',
      nbTelechargements: 840,
      estDisponibleHorsLigne: true
    }
  ]);

  // Devoirs et travaux rendus
  const [devoirs, setDevoirs] = useState<DevoirRendu[]>([
    {
      id: 'DEV-01',
      titreDevoir: 'Devoir Maison n°3 : Fonctions Polynômes et Dérivées',
      discipline: 'MATHEMATIQUES',
      eleveNom: 'Aïssata Moussa',
      classe: 'Terminale D',
      dateDepot: '03/02/2026',
      dateLimite: '05/02/2026',
      statut: 'CORRIGE',
      noteObtenue: 17,
      commentaireProf: 'Excellent raisonnement rigoureux sur l’étude des variations et le tracé de la courbe asymptotique.'
    },
    {
      id: 'DEV-02',
      titreDevoir: 'Dissertation Littéraire : Le rôle du conte sahélien dans l’éducation',
      discipline: 'FRANCAIS',
      eleveNom: 'Souleymane Boubacar',
      classe: '1ère A',
      dateDepot: '04/02/2026',
      dateLimite: '06/02/2026',
      statut: 'RENDU_A_TEMPS'
    }
  ]);

  // Forum d'entraide
  const [discussions, setDiscussions] = useState<DiscussionForum[]>([
    {
      id: 'DISC-01',
      sujet: 'Comment différencier une réaction acide-base d’une oxydoréduction ?',
      discipline: 'SCIENCES_PHYSIQUES',
      auteurNom: 'Ibrahim Abdoulaye (Élève 2nde C)',
      roleAuteur: 'ELEVE',
      datePublication: 'Hier à 14:30',
      nbReponses: 4,
      estResolu: true,
      messageInitial: 'Bonjour camarades et professeurs, j’ai une difficulté pour identifier le transfert d’électrons versus le transfert de protons H+ dans les équations bilans...',
      moderateurCertifie: 'M. Dan Kaka (Professeur Certifié de Physique)'
    },
    {
      id: 'DISC-02',
      sujet: 'Méthodologie du commentaire de texte philosophique pour le Bac',
      discipline: 'PHILOSOPHIE',
      auteurNom: 'Fatima Amadou (Élève Tle A)',
      roleAuteur: 'ELEVE',
      datePublication: 'Ce matin à 09:15',
      nbReponses: 2,
      estResolu: false,
      messageInitial: 'Quelle est la meilleure structure pour introduire un texte de Hampâté Bâ sans faire de paraphrase ?',
      moderateurCertifie: 'Mme Zeinabou (Professeure de Lettres & Philosophie)'
    }
  ]);

  // Simulation traduction en langues nationales
  const handleTraduire = () => {
    setIsTranslating(true);
    setTimeout(() => {
      if (langueCible === 'HAOUSSA') {
        setTraductionResultat(
          'Bayani cikin Harshen Hausa : Tsarin hoton-haske (Photosynthèse) wani tsari ne na kwayoyin halitta wanda yake ba wa tsirrai kore damar samar da abinci ta hanyar amfani da hasken rana da ruwan da aka shaka daga saiwoyi.'
        );
      } else if (langueCible === 'ZARMA') {
        setTraductionResultat(
          'Bayani dumi Zarma-Songhay : Photosynthèse ga ti dumi kaŋ ga tuuri kukoy fo no kaŋ nda a ga ŋwaari te nda wayna kaano nda hari kaŋ a ga koku nda a liiŋey.'
        );
      } else if (langueCible === 'TAMASHEQ') {
        setTraductionResultat(
          'Tamasheq Tifinagh : Asileɣ n tafukt d aman ad yikf taddart iɣafan n tsekla d asnefli n tewlafin n ugama.'
        );
      }
      setIsTranslating(false);
      showToast(`Traduction pédagogique vers le ${langueCible} générée avec succès.`);
    }, 700);
  };

  // Filtrage des cours
  const coursFiltres = useMemo(() => {
    return coursList.filter(c => {
      const matchDisc = selectedDiscipline === 'TOUTES' || c.discipline === selectedDiscipline;
      const matchNiv = selectedNiveau === 'TOUS' || c.niveau === selectedNiveau;
      const matchQuery =
        searchQuery === '' ||
        c.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.enseignantNom.toLowerCase().includes(searchQuery.toLowerCase());
      return matchDisc && matchNiv && matchQuery;
    });
  }, [coursList, selectedDiscipline, selectedNiveau, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="WORKSPACE"
        currentUser={currentUser}
        activeSubMenuLabel="Plateforme E-Learning & Langues Nationales"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière principale */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <GraduationCap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Plateforme E-Learning Éducative Sahel (MEN / INDRAP)
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Accès Numérique Inclusif & Multilingue
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              E-Learning Élèves & Traduction en Langues Nationales
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Espace de formation en ligne et hors-ligne pour les élèves et enseignants du Niger : cours interactifs certifiés INDRAP, dépôt sécurisé de devoirs, forums d'entraide didactique et vulgarisation pédagogique en Haoussa, Zarma-Songhaï et Tamasheq.
            </p>
          </div>

          {/* Synthèse KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Leçons En Ligne</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{coursList.length}</div>
              <div className="text-[10px] text-white/90 font-medium">Programme officiel</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Devoirs Corrigés</div>
              <div className="text-2xl font-black text-white tabular-nums">{devoirs.length}</div>
              <div className="text-[10px] text-emerald-200 font-semibold">Suivi continu</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Langues Gérées</div>
              <div className="text-2xl font-black text-white tabular-nums">5</div>
              <div className="text-[10px] text-white/90 font-medium">Haoussa, Zarma...</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Mode Hors-Ligne</div>
              <div className="text-2xl font-black text-emerald-300 tabular-nums">100%</div>
              <div className="text-[10px] text-white/90 font-medium">Clés USB / Kolibri</div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('COURS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'COURS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Catalogue de Cours & Leçons</span>
          </button>

          <button
            onClick={() => setActiveTab('DEVOIRS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'DEVOIRS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Dépôt & Correction des Devoirs</span>
          </button>

          <button
            onClick={() => setActiveTab('FORUM')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'FORUM'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Forum Didactique Modéré</span>
          </button>

          <button
            onClick={() => setActiveTab('TRADUCTEUR_LANGUES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'TRADUCTEUR_LANGUES'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span>Aide Linguistique : Traducteur National</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : CATALOGUE DE COURS */}
      {activeTab === 'COURS' && (
        <div className="space-y-6">
          {/* Filtres */}
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[240px] flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par matière, mot-clé, professeur..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-500 font-medium">Matière :</span>
                <select
                  value={selectedDiscipline}
                  onChange={e => setSelectedDiscipline(e.target.value)}
                  className="py-1.5 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
                >
                  <option value="TOUTES">Toutes les matières</option>
                  <option value="MATHEMATIQUES">Mathématiques</option>
                  <option value="SCIENCES_PHYSIQUES">Sciences Physiques</option>
                  <option value="HISTOIRE_GEO">Histoire-Géographie</option>
                  <option value="FRANCAIS">Français</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grille des leçons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coursFiltres.map(crs => (
              <div key={crs.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {crs.discipline}
                    </span>
                    <span className="text-slate-500 font-medium">
                      {crs.dureeMinutes} min · {crs.fichierFormat.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 leading-snug">
                    {crs.titre}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {crs.description}
                  </p>

                  {/* Résumé en langue nationale si disponible */}
                  {crs.resumeHaoussa && (
                    <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-700 italic">
                      <span className="font-bold text-amber-800 not-italic block">Hausa :</span>
                      "{crs.resumeHaoussa}"
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">
                    Par {crs.enseignantNom}
                  </span>
                  <button
                    onClick={() => showToast(`Leçon "${crs.titre}" ouverte en streaming local Kolibri.`)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Lancer le Cours</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 2 : DEVOIRS & CORRECTIONS */}
      {activeTab === 'DEVOIRS' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-emerald-600" />
                <span>Devoirs Déposés & Retours Évalués ({devoirs.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Dépôt PDF ou photo manuscrite</span>
            </div>

            <div className="divide-y divide-slate-100">
              {devoirs.map(dev => (
                <div key={dev.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {dev.discipline}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dev.statut === 'CORRIGE' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {dev.statut.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="font-bold text-sm text-slate-900 mt-1">
                      {dev.titreDevoir}
                    </div>

                    <div className="text-xs text-slate-500 mt-0.5">
                      Rendu par {dev.eleveNom} ({dev.classe}) • Déposé le {dev.dateDepot}
                    </div>

                    {dev.commentaireProf && (
                      <div className="mt-2 text-xs text-emerald-900 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                        <strong>Appréciation :</strong> {dev.commentaireProf}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {dev.noteObtenue !== undefined ? (
                      <div className="text-right">
                        <div className="text-xl font-black text-emerald-700">{dev.noteObtenue}/20</div>
                        <div className="text-[10px] text-slate-400">Note finale</div>
                      </div>
                    ) : (
                      <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-1 rounded">
                        En cours de correction
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : FORUM DIDACTIQUE */}
      {activeTab === 'FORUM' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-600" />
                <span>Discussions & Entraide Scolaire Modérée</span>
              </h3>
              <span className="text-xs text-slate-500">Supervisé par les professeurs agréés</span>
            </div>

            {discussions.map(disc => (
              <div key={disc.id} className="p-5 space-y-2 hover:bg-slate-50/80">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {disc.discipline}
                    </span>
                    {disc.estResolu && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Résolu ✓
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">{disc.datePublication}</span>
                </div>

                <h4 className="font-bold text-sm text-slate-900">{disc.sujet}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{disc.messageInitial}</p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Auteur : {disc.auteurNom}</span>
                  <span className="text-amber-800 font-semibold">Modérateur : {disc.moderateurCertifie}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 4 : TRADUCTION LANGUES NATIONALES */}
      {activeTab === 'TRADUCTEUR_LANGUES' && (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Languages className="w-5 h-5 text-amber-600" />
                  Outil d'Aide à l'Apprentissage & Traduction en Langues Nationales
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assistance IA linguistique pour lever les blocages de compréhension des concepts scientifiques
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Texte pédagogique source (Français) :
                </label>
                <textarea
                  rows={4}
                  value={texteSourceFrancais}
                  onChange={e => setTexteSourceFrancais(e.target.value)}
                  className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-700">Traduire vers :</span>
                  <select
                    value={langueCible}
                    onChange={e => setLangueCible(e.target.value as LangueNationale)}
                    className="p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold text-amber-900"
                  >
                    <option value="HAOUSSA">Haoussa (Harshen Hausa)</option>
                    <option value="ZARMA">Zarma-Songhaï (Zarmaciine)</option>
                    <option value="TAMASHEQ">Tamasheq (Tamajaq)</option>
                    <option value="KANURI">Kanuri</option>
                    <option value="FULFULDE">Fulfulde (Peul)</option>
                  </select>
                </div>

                <button
                  onClick={handleTraduire}
                  disabled={isTranslating}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isTranslating ? 'Traduction en cours...' : 'Traduire avec Gemini Éducatif'}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Explication vulgarisée en {langueCible} :
                </label>
                <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 text-xs text-amber-950 leading-relaxed font-medium">
                  {traductionResultat}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
