// Module e-Participation Citoyenne & Dialogue Communautaire - SIGEA Niger
// Permet aux parents d'élèves, représentants de la société civile et communautés
// de soumettre des suggestions, participer aux enquêtes de satisfaction et suivre les projets éducatifs locaux

import React, { useState, useMemo } from 'react';
import {
  HeartHandshake,
  MessageSquare,
  Star,
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  PlusCircle,
  ThumbsUp,
  Share2,
  Eye,
  Send,
  Sparkles,
  Users,
  MapPin,
  TrendingUp,
  FileText,
  ShieldCheck,
  Award,
  Vote,
  X,
  Check
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type CategorieSuggestion = 'INFRASTRUCTURE_BATIMENT' | 'CANTINE_NUTRITION' | 'SECURITE_ECOLE' | 'HYGIENE_EAU_WASH' | 'QUALITE_PEDAGOGIE' | 'INCLUSION_FILLES';
export type StatutSuggestion = 'SOUMISE' | 'INSTRUCTION_DREN' | 'VALIDEE_EN_ACTION' | 'REPONSE_PUBLIEE';

export interface SuggestionCitoyenne {
  id: string;
  titre: string;
  auteurNom: string;
  qualiteAuteur: 'PARENT_ELEVE' | 'SOCIETE_CIVILE' | 'CHEF_COMMUNAUTAIRE' | 'ENSEIGNANT' | 'DIASPORA';
  etablissementConcerne: string;
  region: string;
  categorie: CategorieSuggestion;
  description: string;
  dateDepot: string;
  votesSoutien: number;
  statut: StatutSuggestion;
  reponseOfficielleMen?: string;
  dateReponse?: string;
}

export interface EnqueteSatisfaction {
  id: string;
  titre: string;
  theme: string;
  etablissement: string;
  region: string;
  nbRepondants: number;
  noteMoyenne: number; // sur 5
  criteres: {
    etatSallesClasse: number;
    pointsEauPotable: number;
    latrinesSeparees: number;
    securiteCloture: number;
  };
  statut: 'OUVERTE' | 'CLOTUREE';
  dateLimite: string;
}

export interface ProjetEducatifLocal {
  id: string;
  nomProjet: string;
  etablissement: string;
  region: string;
  typeProjet: 'REMPLACEMENT_PAILLOTES' | 'FORAGE_SOLAIRE' | 'REFECTION_CANTINE' | 'CLOTURE_SECURITE' | 'SALLE_INFORMATIQUE';
  budgetFcfa: number;
  financementSource: string;
  avancementPct: number;
  dateDebut: string;
  dateFinPrevue: string;
  responsableChantier: string;
  impactEleves: number;
}

interface ModuleEParticipationCitoyenneProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleEParticipationCitoyenne: React.FC<ModuleEParticipationCitoyenneProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglet courant
  const [activeTab, setActiveTab] = useState<'SUGGESTIONS' | 'ENQUETES' | 'PROJETS_LOCAUX' | 'CONSULTATIONS'>('SUGGESTIONS');

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('TOUTES');
  const [filterCategorie, setFilterCategorie] = useState('TOUTES');

  // Modals
  const [isNewSuggestionModalOpen, setIsNewSuggestionModalOpen] = useState(false);
  const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false);
  const [selectedEnquete, setSelectedEnquete] = useState<EnqueteSatisfaction | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'part_suggestions') setActiveTab('SUGGESTIONS');
    else if (activeSubModule === 'part_enquetes') setActiveTab('ENQUETES');
    else if (activeSubModule === 'part_projets') setActiveTab('PROJETS_LOCAUX');
    else if (activeSubModule === 'part_consultations') setActiveTab('CONSULTATIONS');
  }, [activeSubModule]);

  // Suggestions citoyennes
  const [suggestions, setSuggestions] = useState<SuggestionCitoyenne[]>([
    {
      id: 'SUG-2026-001',
      titre: 'Installation urgente d\'un point d\'eau potable solaire pour la cantine',
      auteurNom: 'Maman Mariama Souley',
      qualiteAuteur: 'PARENT_ELEVE',
      etablissementConcerne: 'École Primaire Centre Zinder',
      region: 'Zinder',
      categorie: 'HYGIENE_EAU_WASH',
      description: 'Les enfants parcourent plus de 600 mètres pour chercher de l’eau pendant la récréation. Un forage solaire au sein de l’école permettrait d’assurer l’hygiène de la cantine et d’éviter les retards.',
      dateDepot: '03/02/2026',
      votesSoutien: 148,
      statut: 'REPONSE_PUBLIEE',
      reponseOfficielleMen: 'Proposition intégrée dans la tranche prioritaire 2026 du Projet WASH-Scolaire avec décaissement prévu fin février.',
      dateReponse: '05/02/2026'
    },
    {
      id: 'SUG-2026-002',
      titre: 'Remplacement des 4 classes sous paillote par des modules semi-durables',
      auteurNom: 'Association des Diplômés pour l’Éducation (Société Civile)',
      qualiteAuteur: 'SOCIETE_CIVILE',
      etablissementConcerne: 'CES Téra',
      region: 'Tillabéri',
      categorie: 'INFRASTRUCTURE_BATIMENT',
      description: 'Avec les vents de poussière et la chaleur sahélienne actuelle, les cours dans les classes en paillote sont fréquemment suspendus dès 11 heures du matin.',
      dateDepot: '28/01/2026',
      votesSoutien: 215,
      statut: 'VALIDEE_EN_ACTION',
      reponseOfficielleMen: 'Chantier inscrit au programme "Zéro Paillote 2026" - Entreprise adjudicataire notifiée.',
      dateReponse: '02/02/2026'
    },
    {
      id: 'SUG-2026-003',
      titre: 'Création d\'un club d\'autonomisation et d\'alphabétisation des jeunes filles',
      auteurNom: 'Réseau Diaspora Nigérienne Solidaire',
      qualiteAuteur: 'DIASPORA',
      etablissementConcerne: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      categorie: 'INCLUSION_FILLES',
      description: 'Mise en place de tutorats le samedi animés bénévolement par d’anciennes élèves diplômées avec don de 50 tablettes pédagogiques.',
      dateDepot: '04/02/2026',
      votesSoutien: 92,
      statut: 'INSTRUCTION_DREN'
    }
  ]);

  // Enquêtes de satisfaction infrastructures
  const [enquetes, setEnquetes] = useState<EnqueteSatisfaction[]>([
    {
      id: 'ENQ-01',
      titre: 'Baromètre Annuel des Infrastructures & Cadre de Vie Scolaire (Maradi)',
      theme: 'Infrastructures Scolaires & WASH',
      etablissement: 'Ensemble des collèges de la DREN Maradi',
      region: 'Maradi',
      nbRepondants: 480,
      noteMoyenne: 3.8,
      criteres: {
        etatSallesClasse: 3.6,
        pointsEauPotable: 3.2,
        latrinesSeparees: 4.1,
        securiteCloture: 4.3
      },
      statut: 'OUVERTE',
      dateLimite: '28/02/2026'
    },
    {
      id: 'ENQ-02',
      titre: 'Enquête Citoyenne sur l’Efficacité des Cantines Scolaires PAM (Tillabéri)',
      theme: 'Nutrition & Rations Alimentaires',
      etablissement: 'Circonscription Scolaire Tillabéri Rural',
      region: 'Tillabéri',
      nbRepondants: 620,
      noteMoyenne: 4.2,
      criteres: {
        etatSallesClasse: 4.0,
        pointsEauPotable: 3.9,
        latrinesSeparees: 4.4,
        securiteCloture: 4.5
      },
      statut: 'OUVERTE',
      dateLimite: '15/03/2026'
    }
  ]);

  // Projets locaux
  const [projetsLocaux, setProjetsLocaux] = useState<ProjetEducatifLocal[]>([
    {
      id: 'PRJ-2026-01',
      nomProjet: 'Construction de 6 Salles en Dur R+1 (Projet Zéro Paillote)',
      etablissement: 'CES Téra',
      region: 'Tillabéri',
      typeProjet: 'REMPLACEMENT_PAILLOTES',
      budgetFcfa: 48500000,
      financementSource: 'Fonds Spécial Éducation & Appui AFD',
      avancementPct: 75,
      dateDebut: '15/10/2025',
      dateFinPrevue: '30/03/2026',
      responsableChantier: 'Entreprise Nigérienne de BTP Sahel',
      impactEleves: 340
    },
    {
      id: 'PRJ-2026-02',
      nomProjet: 'Forage Solaire & Adduction d\'Eau Potable (WASH)',
      etablissement: 'École Primaire Centre Zinder',
      region: 'Zinder',
      typeProjet: 'FORAGE_SOLAIRE',
      budgetFcfa: 12000000,
      financementSource: 'Budget Participatif COGES & Diaspora',
      avancementPct: 40,
      dateDebut: '10/01/2026',
      dateFinPrevue: '25/02/2026',
      responsableChantier: 'Hydraulique Pastorale & Rurale Zinder',
      impactEleves: 650
    },
    {
      id: 'PRJ-2026-03',
      nomProjet: 'Clôture de Sécurité & Électrification Solaire',
      etablissement: 'Complexe Scolaire Dan Baskoré',
      region: 'Maradi',
      typeProjet: 'CLOTURE_SECURITE',
      budgetFcfa: 18000000,
      financementSource: 'Subvention État & PEEF',
      avancementPct: 90,
      dateDebut: '01/11/2025',
      dateFinPrevue: '15/02/2026',
      responsableChantier: 'Direction Régionale de l’Équipement',
      impactEleves: 820
    }
  ]);

  // Formulaire nouvelle suggestion
  const [newSugForm, setNewSugForm] = useState({
    titre: '',
    auteurNom: `${currentUser.prenom} ${currentUser.nom}`,
    qualiteAuteur: 'PARENT_ELEVE' as SuggestionCitoyenne['qualiteAuteur'],
    etablissementConcerne: '',
    region: 'Niamey',
    categorie: 'INFRASTRUCTURE_BATIMENT' as CategorieSuggestion,
    description: ''
  });

  // Vote pour une suggestion
  const handleVoterSuggestion = (id: string) => {
    setSuggestions(prev =>
      prev.map(s => (s.id === id ? { ...s, votesSoutien: s.votesSoutien + 1 } : s))
    );
    showToast('Votre vote de soutien citoyen a été comptabilisé.');
  };

  // Sondages Publics sur les Réformes Éducatives
  const [sondages, setSondages] = useState([
    {
      id: 'SOND-2026-01',
      titre: 'Généralisation de l\'Enseignement Bilingue (Langues Nationales & Français) dès le Primaire',
      cadreReforme: 'LOSEN Révisée / Décision MEN 2026',
      description: 'Consultation relative à l\'introduction formelle du Haoussa, Zarma, Tamajaq, Kanouri et Peul comme langues d\'apprentissage initiales associées au français.',
      dateCloture: '30/04/2026',
      totalParticipants: 4210,
      repartitionVotes: { pour: 68, neutre: 14, contre: 18 },
      repartitionParPublic: {
        parents: { pour: 71, contre: 19 },
        enseignants: { pour: 64, contre: 22 },
        societeCivile: { pour: 76, contre: 10 }
      },
      topRegionsAdhesion: [
        { region: 'Maradi', adhesionPct: 82 },
        { region: 'Zinder', adhesionPct: 78 },
        { region: 'Tahoua', adhesionPct: 72 },
        { region: 'Niamey', adhesionPct: 59 }
      ],
      commentairesCles: [
        'Excellente initiative pour la compréhension conceptuelle des enfants dans les zones rurales.',
        'Nécessite la formation préalable certifiée des instituteurs et l\'impression des manuels adaptés.'
      ]
    },
    {
      id: 'SOND-2026-02',
      titre: 'Adaptation du Calendrier Scolaire aux Périodes de Forte Chaleur Sahélienne',
      cadreReforme: 'Arrêté Calendrier MEN / Climat',
      description: 'Avis sur l\'avancement des vacances du 3e trimestre avant les pics de chaleur de mai-juin dans le Sahel nigérien.',
      dateCloture: '15/05/2026',
      totalParticipants: 3150,
      repartitionVotes: { pour: 84, neutre: 6, contre: 10 },
      repartitionParPublic: {
        parents: { pour: 89, contre: 6 },
        enseignants: { pour: 86, contre: 9 },
        societeCivile: { pour: 72, contre: 18 }
      },
      topRegionsAdhesion: [
        { region: 'Tillabéri', adhesionPct: 91 },
        { region: 'Agadez', adhesionPct: 88 },
        { region: 'Dosso', adhesionPct: 84 },
        { region: 'Diffa', adhesionPct: 83 }
      ],
      commentairesCles: [
        'La température dépasse 44°C sous les hangars en mai ; l\'aménagement horaire est indispensable pour la santé des élèves.',
        'Compenser en débutant l\'année scolaire dès le 15 septembre.'
      ]
    }
  ]);

  const [nouveauSondageModal, setNouveauSondageModal] = useState(false);
  const [newSondageTitre, setNewSondageTitre] = useState('');
  const [newSondageCadre, setNewSondageCadre] = useState('');
  const [newSondageDesc, setNewSondageDesc] = useState('');

  const voterSondage = (sondageId: string, choix: 'POUR' | 'NEUTRE' | 'CONTRE') => {
    setSondages(prev =>
      prev.map(s => {
        if (s.id !== sondageId) return s;
        const total = s.totalParticipants + 1;
        const deltaPour = choix === 'POUR' ? 1 : 0;
        const deltaContre = choix === 'CONTRE' ? 1 : 0;
        const deltaNeutre = choix === 'NEUTRE' ? 1 : 0;
        return {
          ...s,
          totalParticipants: total,
          repartitionVotes: {
            pour: Math.round(((s.repartitionVotes.pour * s.totalParticipants) / 100 + deltaPour) / total * 100),
            neutre: Math.round(((s.repartitionVotes.neutre * s.totalParticipants) / 100 + deltaNeutre) / total * 100),
            contre: Math.round(((s.repartitionVotes.contre * s.totalParticipants) / 100 + deltaContre) / total * 100)
          }
        };
      })
    );
    showToast(`✓ Votre avis "${choix}" a été enregistré dans le baromètre citoyen !`);
  };

  // Soumission suggestion
  const handleCreateSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSugForm.titre || !newSugForm.description || !newSugForm.etablissementConcerne) {
      showToast('⚠️ Veuillez renseigner tous les champs obligatoires.');
      return;
    }

    const created: SuggestionCitoyenne = {
      id: `SUG-${Date.now()}`,
      titre: newSugForm.titre,
      auteurNom: newSugForm.auteurNom,
      qualiteAuteur: newSugForm.qualiteAuteur,
      etablissementConcerne: newSugForm.etablissementConcerne,
      region: newSugForm.region,
      categorie: newSugForm.categorie,
      description: newSugForm.description,
      dateDepot: new Date().toLocaleDateString('fr-FR'),
      votesSoutien: 1,
      statut: 'SOUMISE'
    };

    setSuggestions(prev => [created, ...prev]);
    setIsNewSuggestionModalOpen(false);
    setNewSugForm({
      titre: '',
      auteurNom: `${currentUser.prenom} ${currentUser.nom}`,
      qualiteAuteur: 'PARENT_ELEVE',
      etablissementConcerne: '',
      region: 'Niamey',
      categorie: 'INFRASTRUCTURE_BATIMENT',
      description: ''
    });
    showToast('Votre suggestion citoyenne a été transmise aux services de la DREN.');
  };

  // Filtrage des suggestions
  const suggestionsFiltrees = useMemo(() => {
    return suggestions.filter(s => {
      const matchRegion = selectedRegion === 'TOUTES' || s.region === selectedRegion;
      const matchCat = filterCategorie === 'TOUTES' || s.categorie === filterCategorie;
      const matchQuery =
        searchQuery === '' ||
        s.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.etablissementConcerne.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchCat && matchQuery;
    });
  }, [suggestions, selectedRegion, filterCategorie, searchQuery]);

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
        currentModuleId="ORGANES_COMMUNAUTE"
        currentUser={currentUser}
        activeSubMenuLabel="e-Participation Citoyenne & Dialogue Social"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière principale */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <HeartHandshake className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Plateforme Nationale de Démocratie & e-Participation Citoyenne
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Parents d'Élèves · Société Civile · COGES · Diaspora
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Portail de la Participation Citoyenne & Suivi des Projets
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Espace d'expression démocratique et de transparence républicaine permettant aux familles et aux associations de soumettre des propositions, d'évaluer la qualité des infrastructures scolaires et de suivre en temps réel la réalisation des chantiers éducatifs locaux.
            </p>
          </div>

          {/* KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Propositions Reçues</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{suggestions.length}</div>
              <div className="text-[10px] text-white/90 font-medium">Dialogue ouvert</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Soutiens Citoyens</div>
              <div className="text-2xl font-black text-white tabular-nums">
                {suggestions.reduce((acc, s) => acc + s.votesSoutien, 0)}
              </div>
              <div className="text-[10px] text-emerald-200 font-semibold">Votes de soutien</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Enquêtes Actives</div>
              <div className="text-2xl font-black text-white tabular-nums">{enquetes.length}</div>
              <div className="text-[10px] text-white/90 font-medium">Baromètres école</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Chantiers Suivis</div>
              <div className="text-2xl font-black text-emerald-300 tabular-nums">{projetsLocaux.length}</div>
              <div className="text-[10px] text-white/90 font-medium">Projets locaux</div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('SUGGESTIONS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'SUGGESTIONS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Suggestions & Doléances Citoyennes</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-mono">
              {suggestions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ENQUETES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'ENQUETES'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Enquêtes de Satisfaction des Infrastructures</span>
          </button>

          <button
            onClick={() => setActiveTab('PROJETS_LOCAUX')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'PROJETS_LOCAUX'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Suivi Participatif des Projets Éducatifs Locaux</span>
          </button>

          <button
            onClick={() => setActiveTab('CONSULTATIONS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'CONSULTATIONS'
                ? 'bg-amber-400 text-slate-950 shadow-sm font-black'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Vote className="w-4 h-4 text-amber-900" />
            <span>Consultations Citoyennes & Sondages Réformes</span>
          </button>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher une proposition, école, mot-clé..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 font-medium">Région :</span>
            <select
              value={selectedRegion}
              onChange={e => setSelectedRegion(e.target.value)}
              className="py-1.5 px-2.5 text-xs border border-slate-200 rounded-lg bg-slate-50"
            >
              <option value="TOUTES">Toutes les 8 Régions</option>
              <option value="Niamey">Niamey</option>
              <option value="Tillabéri">Tillabéri</option>
              <option value="Zinder">Zinder</option>
              <option value="Maradi">Maradi</option>
            </select>
          </div>

          {activeTab === 'SUGGESTIONS' && (
            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-medium">Thème :</span>
              <select
                value={filterCategorie}
                onChange={e => setFilterCategorie(e.target.value)}
                className="py-1.5 px-2.5 text-xs border border-slate-200 rounded-lg bg-slate-50"
              >
                <option value="TOUTES">Tous les thèmes</option>
                <option value="INFRASTRUCTURE_BATIMENT">Infrastructures & Salles</option>
                <option value="HYGIENE_EAU_WASH">Hygiène & Eau Potable</option>
                <option value="CANTINE_NUTRITION">Cantine Scolaire</option>
                <option value="INCLUSION_FILLES">Scolarisation des Filles</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'SUGGESTIONS' && (
            <button
              onClick={() => setIsNewSuggestionModalOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Déposer une Suggestion</span>
            </button>
          )}
        </div>
      </div>

      {/* ONGLET 1 : SUGGESTIONS CITOYENNES */}
      {activeTab === 'SUGGESTIONS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {suggestionsFiltrees.map(sug => (
              <div key={sug.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-amber-300 transition-all space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {sug.categorie.replace(/_/g, ' ')}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sug.statut === 'REPONSE_PUBLIEE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sug.statut === 'VALIDEE_EN_ACTION'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {sug.statut.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {sug.etablissementConcerne} ({sug.region})
                      </span>
                    </div>

                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {sug.titre}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {sug.description}
                    </p>

                    <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-2">
                      <span>Proposé par : <strong>{sug.auteurNom}</strong> ({sug.qualiteAuteur.replace(/_/g, ' ')})</span>
                      <span>•</span>
                      <span>Le {sug.dateDepot}</span>
                    </div>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 pt-2 sm:pt-0">
                    <button
                      onClick={() => handleVoterSuggestion(sug.id)}
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-amber-50 hover:text-amber-800 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-200 transition-colors cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-amber-600" />
                      <span>Soutenir ({sug.votesSoutien})</span>
                    </button>
                  </div>
                </div>

                {/* Réponse officielle du Ministère */}
                {sug.reponseOfficielleMen && (
                  <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[11px] text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Réponse Officielle du Ministère de l'Éducation Nationale ({sug.dateReponse}) :</span>
                    </div>
                    <p className="text-emerald-900 pl-5 leading-relaxed italic">
                      "{sug.reponseOfficielleMen}"
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 2 : ENQUÊTES DE SATISFACTION */}
      {activeTab === 'ENQUETES' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enquetes.map(enq => (
              <div key={enq.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {enq.theme}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">
                      {enq.titre}
                    </h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {enq.etablissement} • Clôture le {enq.dateLimite}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 text-amber-500 justify-end">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                      <span className="text-lg font-black text-slate-900">{enq.noteMoyenne}</span>
                      <span className="text-xs text-slate-400">/5</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium">{enq.nbRepondants} avis citoyens</div>
                  </div>
                </div>

                {/* Détail par critères */}
                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                      <span>État des salles de classe :</span>
                      <span className="font-bold">{enq.criteres.etatSallesClasse}/5</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(enq.criteres.etatSallesClasse / 5) * 100}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                      <span>Points d'eau potable WASH :</span>
                      <span className="font-bold">{enq.criteres.pointsEauPotable}/5</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(enq.criteres.pointsEauPotable / 5) * 100}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                      <span>Sécurité des clôtures et portails :</span>
                      <span className="font-bold">{enq.criteres.securiteCloture}/5</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${(enq.criteres.securiteCloture / 5) * 100}%` }}></div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedEnquete(enq);
                    setIsSurveyModalOpen(true);
                  }}
                  className="w-full py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Participer & Noter mon Établissement
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : PROJETS LOCAUX */}
      {activeTab === 'PROJETS_LOCAUX' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projetsLocaux.map(prj => (
              <div key={prj.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase">
                    <span>{prj.region}</span>
                    <span className="text-emerald-700">{prj.avancementPct}% Réalisé</span>
                  </div>
                  <h3 className="font-black text-sm text-slate-900 mt-1 leading-snug">
                    {prj.nomProjet}
                  </h3>
                  <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{prj.etablissement}</span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="h-2.5 rounded-full bg-amber-600 transition-all duration-500"
                    style={{ width: `${prj.avancementPct}%` }}
                  ></div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                  <div><strong>Budget Alloué :</strong> {prj.budgetFcfa.toLocaleString('fr-FR')} FCFA</div>
                  <div><strong>Financement :</strong> {prj.financementSource}</div>
                  <div><strong>Bénéficiaires :</strong> {prj.impactEleves} élèves ciblés</div>
                  <div><strong>Chantier :</strong> {prj.responsableChantier}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 4 : CONSULTATIONS CITOYENNES SUR LES RÉFORMES ÉDUCATIVES */}
      {activeTab === 'CONSULTATIONS' && (
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-amber-100 text-amber-900 border border-amber-300">
                    Dialogue Républicain Direct
                  </span>
                  <span className="text-xs text-slate-500">Avis des Parents, Enseignants et Communautés</span>
                </div>
                <h2 className="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
                  <Vote className="w-5 h-5 text-amber-600" />
                  Sondages Publics sur les Réformes Éducatives
                </h2>
                <p className="text-xs text-slate-600 max-w-2xl mt-1">
                  Participez aux consultations nationales du Ministère de l'Éducation Nationale. Vos avis orientent les arbitrages pédagogiques, statutaires et organisationnels de la République.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNouveauSondageModal(true)}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer self-start md:self-auto"
              >
                <PlusCircle className="w-4 h-4" />
                Créer une Consultation de Réforme
              </button>
            </div>

            {/* Liste interactive des sondages */}
            <div className="space-y-6">
              {sondages.map(sondage => (
                <div
                  key={sondage.id}
                  className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          {sondage.cadreReforme}
                        </span>
                        <span className="text-[11px] text-slate-400">· Clôture le {sondage.dateCloture}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{sondage.titre}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                        {sondage.description}
                      </p>
                    </div>

                    <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-center shrink-0">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Participants</div>
                      <div className="text-xl font-black text-slate-900 font-mono">
                        {sondage.totalParticipants.toLocaleString('fr-FR')}
                      </div>
                    </div>
                  </div>

                  {/* Jauges graphiques du résultat */}
                  <div className="space-y-2 p-4 rounded-xl bg-white border border-slate-200">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-emerald-700">Pour : {sondage.repartitionVotes.pour}%</span>
                      <span className="text-slate-500">Sans avis : {sondage.repartitionVotes.neutre}%</span>
                      <span className="text-rose-700">Contre : {sondage.repartitionVotes.contre}%</span>
                    </div>

                    <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200">
                      <div
                        className="bg-emerald-500 h-full transition-all duration-500"
                        style={{ width: `${sondage.repartitionVotes.pour}%` }}
                        title={`Pour: ${sondage.repartitionVotes.pour}%`}
                      ></div>
                      <div
                        className="bg-slate-400 h-full transition-all duration-500"
                        style={{ width: `${sondage.repartitionVotes.neutre}%` }}
                        title={`Neutre: ${sondage.repartitionVotes.neutre}%`}
                      ></div>
                      <div
                        className="bg-rose-500 h-full transition-all duration-500"
                        style={{ width: `${sondage.repartitionVotes.contre}%` }}
                        title={`Contre: ${sondage.repartitionVotes.contre}%`}
                      ></div>
                    </div>
                  </div>

                  {/* Détail par type de public et top régions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-800 block">Adhésion par profil d'acteurs :</span>
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Parents d'élèves (AME / COGES) :</span>
                          <span className="font-bold text-emerald-700">{sondage.repartitionParPublic.parents.pour}% Pour</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Enseignants & Éducateurs :</span>
                          <span className="font-bold text-emerald-700">{sondage.repartitionParPublic.enseignants.pour}% Pour</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Société Civile & Communautés :</span>
                          <span className="font-bold text-emerald-700">{sondage.repartitionParPublic.societeCivile.pour}% Pour</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-800 block">Taux d'adhésion par région :</span>
                      <div className="space-y-1.5 text-[11px]">
                        {sondage.topRegionsAdhesion.map(reg => (
                          <div key={reg.region} className="flex items-center gap-2">
                            <span className="w-20 text-slate-600 font-medium">{reg.region} :</span>
                            <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-amber-500 h-full rounded-full"
                                style={{ width: `${reg.adhesionPct}%` }}
                              ></div>
                            </div>
                            <span className="font-bold text-slate-800 font-mono w-10 text-right">
                              {reg.adhesionPct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions de vote citoyen direct */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Exprimez votre vote citoyen :</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => voterSondage(sondage.id, 'POUR')}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 transition cursor-pointer"
                      >
                        👍 Favorable (Pour)
                      </button>
                      <button
                        type="button"
                        onClick={() => voterSondage(sondage.id, 'NEUTRE')}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-300 transition cursor-pointer"
                      >
                        ⚖️ Sans Avis / Réservé
                      </button>
                      <button
                        type="button"
                        onClick={() => voterSondage(sondage.id, 'CONTRE')}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs border border-rose-300 transition cursor-pointer"
                      >
                        👎 Défavorable (Contre)
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CRÉATION DE NOUVEAU SONDAGE DE RÉFORME */}
      {nouveauSondageModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Vote className="w-5 h-5 text-amber-600" />
                <span>Publier une Consultation Citoyenne sur une Réforme</span>
              </h3>
              <button
                type="button"
                onClick={() => setNouveauSondageModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const newSondage = {
                  id: `SOND-2026-${String(sondages.length + 1).padStart(2, '0')}`,
                  titre: newSondageTitre,
                  cadreReforme: newSondageCadre || 'Réforme Ministérielle MEN',
                  description: newSondageDesc,
                  dateCloture: '31/05/2026',
                  totalParticipants: 1,
                  repartitionVotes: { pour: 100, neutre: 0, contre: 0 },
                  repartitionParPublic: {
                    parents: { pour: 100, contre: 0 },
                    enseignants: { pour: 100, contre: 0 },
                    societeCivile: { pour: 100, contre: 0 }
                  },
                  topRegionsAdhesion: [
                    { region: 'Niamey', adhesionPct: 100 },
                    { region: 'Maradi', adhesionPct: 80 }
                  ],
                  commentairesCles: ['Consultation lancée avec succès.']
                };
                setSondages([newSondage, ...sondages]);
                setNouveauSondageModal(false);
                setNewSondageTitre('');
                setNewSondageCadre('');
                setNewSondageDesc('');
                showToast(`✓ Le sondage "${newSondage.titre}" est désormais ouvert aux votes citoyens !`);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre de la Consultation :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Harmonisation des tenues scolaires au primaire..."
                  value={newSondageTitre}
                  onChange={e => setNewSondageTitre(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Cadre Réglementaire de la Réforme :</label>
                <input
                  type="text"
                  placeholder="Ex: LOSEN / Décision Ministérielle 2026"
                  value={newSondageCadre}
                  onChange={e => setNewSondageCadre(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description & Enjeux pour les Familles :</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Expliquez la proposition, les objectifs pédagogiques et les impacts attendus..."
                  value={newSondageDesc}
                  onChange={e => setNewSondageDesc(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNouveauSondageModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                >
                  Publier la Consultation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : NOUVELLE SUGGESTION CITOYENNE */}
      {isNewSuggestionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-xs">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-amber-600" />
                Soumettre une Proposition ou Doléance
              </h3>
              <button
                onClick={() => setIsNewSuggestionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSuggestion} className="p-6 space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Titre de la Proposition *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Réfection de la toiture des salles CP ou installation de latrines"
                  value={newSugForm.titre}
                  onChange={e => setNewSugForm({ ...newSugForm, titre: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Votre Rôle / Statut</label>
                  <select
                    value={newSugForm.qualiteAuteur}
                    onChange={e => setNewSugForm({ ...newSugForm, qualiteAuteur: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="PARENT_ELEVE">Parent d'Élève / AME</option>
                    <option value="SOCIETE_CIVILE">Société Civile / ONG</option>
                    <option value="CHEF_COMMUNAUTAIRE">Chef Coutumier / Religieux</option>
                    <option value="DIASPORA">Diaspora Nigérienne</option>
                    <option value="ENSEIGNANT">Enseignant / Éducateur</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Région</label>
                  <select
                    value={newSugForm.region}
                    onChange={e => setNewSugForm({ ...newSugForm, region: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Établissement Scolaire Concerné *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: CES Téra ou École Primaire Centre"
                  value={newSugForm.etablissementConcerne}
                  onChange={e => setNewSugForm({ ...newSugForm, etablissementConcerne: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Thématique</label>
                <select
                  value={newSugForm.categorie}
                  onChange={e => setNewSugForm({ ...newSugForm, categorie: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="INFRASTRUCTURE_BATIMENT">Infrastructures & Bâtiments</option>
                  <option value="HYGIENE_EAU_WASH">Hygiène, Eau Potable & Latrines</option>
                  <option value="CANTINE_NUTRITION">Cantine Scolaire & Rations</option>
                  <option value="SECURITE_ECOLE">Sécurité & Protection des Élèves</option>
                  <option value="QUALITE_PEDAGOGIE">Qualité des Enseignements</option>
                  <option value="INCLUSION_FILLES">Scolarisation des Filles & Inclusion</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Exposé Détaillé du Besoin *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Décrivez la situation constatée, l'impact sur les enfants et vos préconisations..."
                  value={newSugForm.description}
                  onChange={e => setNewSugForm({ ...newSugForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewSuggestionModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-amber-600 hover:bg-amber-700 rounded-lg font-bold cursor-pointer"
                >
                  Transmettre au Ministère
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : PARTICIPATION ENQUÊTE */}
      {isSurveyModalOpen && selectedEnquete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-xs">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                Participation à l'Enquête Citoyenne
              </h3>
              <button
                onClick={() => setIsSurveyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="font-bold text-slate-900 text-sm">{selectedEnquete.titre}</div>
              <p className="text-slate-600 text-[11px]">
                Attribuez une note de 1 à 5 étoiles sur les conditions de votre école :
              </p>

              {['État des toitures et salles', 'Eau potable & Lavage des mains', 'Propreté des latrines', 'Sécurité générale'].map((crit, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="font-medium text-slate-700">{crit}</span>
                  <div className="flex items-center gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="w-4 h-4 fill-amber-400 text-amber-400 cursor-pointer" />
                    ))}
                  </div>
                </div>
              ))}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => {
                    setIsSurveyModalOpen(false);
                    showToast('Merci pour votre participation citoyenne ! Vos réponses sont enregistrées.');
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold cursor-pointer hover:bg-emerald-700"
                >
                  Valider mon Évaluation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
