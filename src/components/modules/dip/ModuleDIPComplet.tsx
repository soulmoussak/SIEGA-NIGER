import React, { useState, useEffect, useMemo } from 'react';
import {
  UserCog,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Plus,
  FileText,
  Star,
  Users,
  AlertTriangle,
  Download,
  Building,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  MapPin,
  HelpCircle
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  DIPDataService,
  RapportVisiteClasse,
  TourneeInspectionProgrammee,
  RecommandationPedagogique,
  MentionInspection,
  AvisTitularisation,
  StatutProgrammation,
  StatutRecommandation
} from '../../../services/dipDataService';

interface ModuleDIPCompletProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleDIPComplet: React.FC<ModuleDIPCompletProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'RAPPORTS' | 'PROGRAMMATION' | 'RECOMMANDATIONS' | 'SYNTHESE'>('RAPPORTS');
  const [statistiques, setStatistiques] = useState(DIPDataService.getStatistiquesSynthese());
  const [rapports, setRapports] = useState<RapportVisiteClasse[]>([]);
  const [programmations, setProgrammations] = useState<TourneeInspectionProgrammee[]>([]);
  const [recommandations, setRecommandations] = useState<RecommandationPedagogique[]>([]);

  // Filtres
  const [regionFilter, setRegionFilter] = useState('TOUTES');
  const [mentionFilter, setMentionFilter] = useState('TOUTES');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showRapportModal, setShowRapportModal] = useState(false);
  const [showTourneeModal, setShowTourneeModal] = useState(false);
  const [showRecommandationModal, setShowRecommandationModal] = useState(false);
  const [selectedRapportDetail, setSelectedRapportDetail] = useState<RapportVisiteClasse | null>(null);
  const [contreVisiteModal, setContreVisiteModal] = useState<RecommandationPedagogique | null>(null);
  const [commentaireContreVisite, setCommentaireContreVisite] = useState('');

  // Formulaire Rapport Visite de Classe (FORM_ICEP_01)
  const [formRapport, setFormRapport] = useState({
    dateVisite: new Date().toISOString().substring(0, 10),
    enseignantMatricule: '',
    enseignantNom: '',
    statutEnseignant: 'CONTRACTUEL' as RapportVisiteClasse['statutEnseignant'],
    etablissement: '',
    circonscription: 'IEP Niamey I',
    region: 'Niamey',
    cycle: 'PRIMAIRE' as const,
    classeTenue: 'CM1 (Effectif: 45)',
    effectifPresents: 42,
    discipline: 'Français (Lecture & Compréhension)',
    titreLeçon: '',
    notePreparationEcrite: 3.0,
    noteDemarcheDidactique: 4.5,
    noteClimatEtParticipation: 3.5,
    noteTenueCahiersEleves: 2.0,
    noteMaterielDidactique: 2.0,
    pointsForts: 'Bonne participation des élèves et préparation conforme.',
    pointsAmeliorer: 'Approfondir la remédiation pour les élèves en difficulté.',
    recommandationsStr: 'Organiser des exercices de remédiation en petits groupes.'
  });

  // Formulaire Nouvelle Tournée
  const [formTournee, setFormTournee] = useState({
    circonscription: '',
    region: 'Niamey',
    inspecteurNom: currentUser.nom,
    dateDebut: new Date().toISOString().substring(0, 10),
    dateFin: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().substring(0, 10),
    typeVisite: 'TITULARISATION_CAP' as TourneeInspectionProgrammee['typeVisite'],
    quotaEnseignantsPrevus: 20,
    enseignantsInspectesRealises: 0,
    statut: 'PLANIFIEE' as StatutProgrammation,
    vehiculeOuLogistique: 'Véhicule de liaison DREN',
    observations: 'Priorité aux maîtres contractuels en attente de titularisation.'
  });

  // Formulaire Nouvelle Recommandation
  const [formRecommandation, setFormRecommandation] = useState({
    enseignantMatricule: '',
    enseignantNom: '',
    etablissement: '',
    circonscription: 'IEP Niamey I',
    region: 'Niamey',
    datePrescription: new Date().toISOString().substring(0, 10),
    echeanceApplication: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().substring(0, 10),
    domaine: 'DIDACTIQUE_DISCIPLINE' as RecommandationPedagogique['domaine'],
    descriptionPrescription: '',
    urgence: 'RECOMMANDE' as RecommandationPedagogique['urgence'],
    statut: 'PRESCRITE' as StatutRecommandation,
    inspecteurAuteur: currentUser.nom
  });

  const rechargerDonnees = () => {
    setStatistiques(DIPDataService.getStatistiquesSynthese());
    setRapports(DIPDataService.getRapports());
    setProgrammations(DIPDataService.getProgrammations());
    setRecommandations(DIPDataService.getRecommandations());
  };

  useEffect(() => {
    rechargerDonnees();
    const unsub = DIPDataService.subscribe(() => {
      rechargerDonnees();
    });
    return () => unsub();
  }, []);

  // Synchronisation des sous-menus
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('rapport') || activeSubModule.includes('visite')) {
      setActiveTab('RAPPORTS');
    } else if (activeSubModule.includes('prog') || activeSubModule.includes('tournee')) {
      setActiveTab('PROGRAMMATION');
    } else if (activeSubModule.includes('recom') || activeSubModule.includes('prescrip')) {
      setActiveTab('RECOMMANDATIONS');
    } else if (activeSubModule.includes('synthese') || activeSubModule.includes('tdb')) {
      setActiveTab('SYNTHESE');
    }
  }, [activeSubModule]);

  const afficherToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Rapports filtrés
  const rapportsFiltres = useMemo(() => {
    return rapports.filter(r => {
      const matchRegion = regionFilter === 'TOUTES' || r.region === regionFilter;
      const matchMention = mentionFilter === 'TOUTES' || r.mention === mentionFilter;
      const matchSearch =
        searchTerm === '' ||
        r.enseignantNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.enseignantMatricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.etablissement.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.discipline.toLowerCase().includes(searchTerm.toLowerCase());
      return matchRegion && matchMention && matchSearch;
    });
  }, [rapports, regionFilter, mentionFilter, searchTerm]);

  // Actions
  const handleEnregistrerRapport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRapport.enseignantNom.trim() || !formRapport.etablissement.trim()) return;

    const noteGlobale = Number(
      (
        formRapport.notePreparationEcrite +
        formRapport.noteDemarcheDidactique +
        formRapport.noteClimatEtParticipation +
        formRapport.noteTenueCahiersEleves +
        formRapport.noteMaterielDidactique
      ).toFixed(1)
    );

    let mention: MentionInspection = 'PASSABLE';
    let avis: AvisTitularisation = 'A_ENCOURAGER';

    if (noteGlobale >= 16) {
      mention = 'TRES_BIEN';
      avis = 'FAVORABLE_AVEC_FELICITATIONS';
    } else if (noteGlobale >= 14) {
      mention = 'BIEN';
      avis = 'FAVORABLE';
    } else if (noteGlobale >= 12) {
      mention = 'ASSEZ_BIEN';
      avis = 'FAVORABLE';
    } else if (noteGlobale >= 10) {
      mention = 'PASSABLE';
      avis = 'A_ENCOURAGER';
    } else {
      mention = 'INSUFFISANT';
      avis = 'AJOURNE_CONTRE_VISITE';
    }

    const recs = formRapport.recommandationsStr
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const matricule = formRapport.enseignantMatricule.trim()
      ? formRapport.enseignantMatricule
      : `ENS-${formRapport.region.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    DIPDataService.enregistrerRapportVisite(
      {
        ...formRapport,
        enseignantMatricule: matricule,
        noteGlobale,
        mention,
        avisPromotionDRH: avis,
        recommandationsPrescrites: recs,
        inspecteurNom: currentUser.nom,
        inspecteurMatricule: currentUser.matricule || 'IEP-MEN-01'
      },
      currentUser.nom
    );

    setShowRapportModal(false);
    afficherToast(`Rapport de visite pour ${formRapport.enseignantNom} enregistré avec la note de ${noteGlobale}/20.`);
  };

  const handlePlanifierTournee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTournee.circonscription.trim()) return;

    DIPDataService.planifierTournee(formTournee, currentUser.nom);
    setShowTourneeModal(false);
    afficherToast(`Tournée d'inspection planifiée pour la circonscription de ${formTournee.circonscription}.`);
  };

  const handleAjouterRecommandation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRecommandation.enseignantNom.trim() || !formRecommandation.descriptionPrescription.trim()) return;

    const matricule = formRecommandation.enseignantMatricule.trim()
      ? formRecommandation.enseignantMatricule
      : `ENS-${Math.floor(1000 + Math.random() * 9000)}`;

    DIPDataService.ajouterRecommandation(
      {
        ...formRecommandation,
        enseignantMatricule: matricule
      },
      currentUser.nom
    );

    setShowRecommandationModal(false);
    afficherToast(`Recommandation pédagogique prescrite à ${formRecommandation.enseignantNom} enregistrée.`);
  };

  const handleValiderContreVisite = () => {
    if (!contreVisiteModal) return;

    DIPDataService.mettreAJourStatutRecommandation(
      contreVisiteModal.id,
      'CONTRE_VISITE_VALIDEE',
      commentaireContreVisite || 'Levée certifiée des réserves lors de la contre-visite d\'inspection.',
      currentUser.nom
    );

    setContreVisiteModal(null);
    setCommentaireContreVisite('');
    afficherToast(`Contre-visite validée pour ${contreVisiteModal.enseignantNom}. Réserves officiellement levées.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-indigo-500 flex items-center space-x-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* HEADER OFFICIEL */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-200 text-xs font-semibold tracking-wider uppercase mb-1">
              <span className="bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                RÉPUBLIQUE DU NIGER • MEN
              </span>
              <span>Guide National de l'Inspection FORM_ICEP_01 • Décret N° 2021-349/PRN/MEN</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold flex items-center gap-3">
              <UserCog className="w-8 h-8 text-amber-300" />
              Direction de l'Inspection Pédagogique (DIP)
            </h1>
            <p className="text-indigo-100 text-sm mt-1 max-w-2xl">
              Suivi et numérisation des rapports de visite de classe, programmation annuelle des tournées IEP/IPR par circonscription et base de données centralisée des recommandations didactiques adressées aux enseignants.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowRapportModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg border border-emerald-300/30 flex items-center space-x-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Rapport de Visite</span>
            </button>
            <button
              onClick={() => setShowTourneeModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow transition cursor-pointer flex items-center space-x-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Programmer Tournée</span>
            </button>
            <button
              onClick={() => setShowRecommandationModal(true)}
              className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow transition cursor-pointer flex items-center space-x-2"
            >
              <Award className="w-4 h-4" />
              <span>Prescrire Recommandation</span>
            </button>
          </div>
        </div>

        {/* BAROMÈTRE SYNTHÉTIQUE DIP */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-indigo-800/60">
          <div className="bg-indigo-950/40 rounded-xl p-3 border border-indigo-700/40">
            <span className="text-xs text-indigo-300 block">Rapports de Visite</span>
            <span className="text-xl font-black text-white">{statistiques.totalRapportsVisite}</span>
            <span className="text-[11px] text-indigo-200 block mt-0.5">formulaires FORM_ICEP</span>
          </div>
          <div className="bg-indigo-950/40 rounded-xl p-3 border border-indigo-700/40">
            <span className="text-xs text-indigo-300 block">Note Moyenne Nationale</span>
            <span className="text-xl font-black text-amber-300">{statistiques.moyenneNoteGlobale} / 20</span>
            <span className="text-[11px] text-indigo-200 block mt-0.5">sur 5 critères officiels</span>
          </div>
          <div className="bg-indigo-950/40 rounded-xl p-3 border border-indigo-700/40">
            <span className="text-xs text-indigo-300 block">Tournées Programmées</span>
            <span className="text-xl font-black text-cyan-300">{statistiques.totalTourneesProgrammes}</span>
            <span className="text-[11px] text-indigo-200 block mt-0.5">par circonscription</span>
          </div>
          <div className="bg-indigo-950/40 rounded-xl p-3 border border-indigo-700/40">
            <span className="text-xs text-indigo-300 block">Taux de Couverture</span>
            <span className="text-xl font-black text-emerald-300">{statistiques.tauxCouvertureTournees}%</span>
            <span className="text-[11px] text-indigo-200 block mt-0.5">du quota d'enseignants</span>
          </div>
          <div className="bg-indigo-950/40 rounded-xl p-3 border border-indigo-700/40">
            <span className="text-xs text-indigo-300 block">Recommandations Émises</span>
            <span className="text-xl font-black text-white">{statistiques.totalRecommandations}</span>
            <span className="text-[11px] text-indigo-200 block mt-0.5">{statistiques.recommandationsUrgentes} urgentes</span>
          </div>
          <div className="bg-indigo-950/40 rounded-xl p-3 border border-indigo-700/40">
            <span className="text-xs text-indigo-300 block">Avis Favorable Titularisation</span>
            <span className="text-xl font-black text-emerald-300">{statistiques.avisFavorablesTitularisation}</span>
            <span className="text-[11px] text-indigo-200 block mt-0.5">transmis à la DRH</span>
          </div>
        </div>
      </div>

      {/* NAVIGATION ONGLETS */}
      <div className="flex flex-wrap border-b border-gray-200 bg-white rounded-t-xl px-4 py-1.5 gap-y-1 shadow-sm ">
        <button
          onClick={() => setActiveTab('RAPPORTS')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'RAPPORTS'
              ? 'border-indigo-600 text-indigo-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>1. Rapports de Visite de Classe & Grille Multicritères</span>
          <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {rapports.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PROGRAMMATION')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'PROGRAMMATION'
              ? 'border-indigo-600 text-indigo-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>2. Programmation des Inspections par Circonscription</span>
          <span className="bg-cyan-100 text-cyan-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {programmations.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('RECOMMANDATIONS')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'RECOMMANDATIONS'
              ? 'border-indigo-600 text-indigo-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>3. Base Centralisée des Recommandations Pédagogiques</span>
          <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {recommandations.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SYNTHESE')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'SYNTHESE'
              ? 'border-indigo-600 text-indigo-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>4. Tableau de Bord & Qualité Pédagogique (DRH/DFIC)</span>
        </button>
      </div>

      {/* --- ONGLET 1 : RAPPORTS DE VISITE DE CLASSE --- */}
      {activeTab === 'RAPPORTS' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher enseignant, école, matricule..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500">Région :</span>
                <select
                  value={regionFilter}
                  onChange={e => setRegionFilter(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="TOUTES">Toutes les régions</option>
                  <option value="Niamey">Niamey</option>
                  <option value="Maradi">Maradi</option>
                  <option value="Tillabéri">Tillabéri</option>
                  <option value="Zinder">Zinder</option>
                  <option value="Tahoua">Tahoua</option>
                  <option value="Dosso">Dosso</option>
                  <option value="Diffa">Diffa</option>
                  <option value="Agadez">Agadez</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500">Mention :</span>
                <select
                  value={mentionFilter}
                  onChange={e => setMentionFilter(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="TOUTES">Toutes les mentions</option>
                  <option value="TRES_BIEN">Très Bien (16-20)</option>
                  <option value="BIEN">Bien (14-15.9)</option>
                  <option value="ASSEZ_BIEN">Assez Bien (12-13.9)</option>
                  <option value="PASSABLE">Passable (10-11.9)</option>
                  <option value="INSUFFISANT">Insuffisant (&lt;10)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setShowRapportModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Rapport FORM_ICEP</span>
            </button>
          </div>

          <div className="space-y-4">
            {rapportsFiltres.map(r => (
              <div
                key={r.id}
                className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:border-indigo-300 transition space-y-4"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-2 border-b pb-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-indigo-900 text-sm">{r.codeRapport}</span>
                      <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2.5 py-0.5 rounded">
                        {r.circonscription} ({r.region})
                      </span>
                      <span className="text-xs text-gray-500 font-medium">Visite du {r.dateVisite}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mt-1 flex items-center gap-2">
                      <span>{r.enseignantNom}</span>
                      <span className="text-xs font-mono font-normal text-gray-500">({r.enseignantMatricule})</span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-normal">
                        {r.statutEnseignant}
                      </span>
                    </h3>
                    <div className="text-xs text-gray-600 mt-0.5">
                      <strong>Établissement :</strong> {r.etablissement} • <strong>Classe :</strong> {r.classeTenue} (Presents: {r.effectifPresents})
                    </div>
                  </div>

                  <div className="text-right flex md:flex-col items-center md:items-end justify-between">
                    <div>
                      <span className="text-xs text-gray-500 block">Note Pédagogique Officielle</span>
                      <span className="text-2xl font-black text-indigo-700">{r.noteGlobale} / 20</span>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold mt-1 ${
                        r.mention === 'TRES_BIEN'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.mention === 'BIEN'
                          ? 'bg-blue-100 text-blue-800'
                          : r.mention === 'ASSEZ_BIEN'
                          ? 'bg-cyan-100 text-cyan-800'
                          : r.mention === 'PASSABLE'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      Mention {r.mention.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                {/* GRILLE MULTICRITÈRES FORM_ICEP */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs">
                  <div>
                    <span className="text-gray-500 block">Préparation écrite :</span>
                    <strong className="text-gray-900">{r.notePreparationEcrite} / 4</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Démarche didactique :</span>
                    <strong className="text-gray-900">{r.noteDemarcheDidactique} / 6</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Climat & participation :</span>
                    <strong className="text-gray-900">{r.noteClimatEtParticipation} / 4</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Tenue des cahiers :</span>
                    <strong className="text-gray-900">{r.noteTenueCahiersEleves} / 3</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Matériel didactique :</span>
                    <strong className="text-gray-900">{r.noteMaterielDidactique} / 3</strong>
                  </div>
                </div>

                <div className="text-xs text-gray-700 space-y-1.5">
                  <div>
                    <strong>Leçon observée :</strong> {r.discipline} — <em>« {r.titreLeçon} »</em>
                  </div>
                  <div><strong>Points forts :</strong> {r.pointsForts}</div>
                  <div><strong>Axes d'amélioration :</strong> {r.pointsAmeliorer}</div>
                  {r.recommandationsPrescrites.length > 0 && (
                    <div>
                      <strong>Recommandations immédiates :</strong>
                      <ul className="list-disc pl-4 text-gray-600 mt-0.5">
                        {r.recommandationsPrescrites.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-gray-500">
                  <div>
                    <strong>Inspecteur Évaluateur :</strong> {r.inspecteurNom} ({r.inspecteurMatricule}) •{' '}
                    <strong>Avis DRH :</strong>{' '}
                    <span className="text-indigo-700 font-bold">{r.avisPromotionDRH.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-emerald-700 text-[11px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {r.signatureElectronique}
                    </span>
                    <button
                      onClick={() => afficherToast(`Téléchargement du procès-verbal officiel de visite pour ${r.enseignantNom}...`)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-2.5 py-1 rounded border flex items-center space-x-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>PV Officiel (.PDF)</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2 : PROGRAMMATION DES TOURNÉES D'INSPECTION --- */}
      {activeTab === 'PROGRAMMATION' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-800 text-base">
                Calendrier Prévisionnel des Tournées d'Inspection par Circonscription
              </h3>
              <p className="text-xs text-gray-500">
                Planification des visites IEP/IPR, ciblage prioritaire des maîtres contractuels et probation CAP
              </p>
            </div>
            <button
              onClick={() => setShowTourneeModal(true)}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Programmer une Tournée</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {programmations.map(p => {
              const taux = p.quotaEnseignantsPrevus > 0
                ? Math.round((p.enseignantsInspectesRealises / p.quotaEnseignantsPrevus) * 100)
                : 0;

              return (
                <div
                  key={p.id}
                  className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:border-cyan-300 transition space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-cyan-800 text-sm">{p.codeMission}</span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                            p.statut === 'CONFIRMEE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.statut === 'REALISEE'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.statut}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-base mt-1">{p.circonscription}</h4>
                      <div className="text-xs text-gray-500 font-medium">Région de {p.region}</div>
                    </div>

                    <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {p.typeVisite.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-200 space-y-1">
                    <div><strong>Inspecteur Responsable :</strong> {p.inspecteurNom}</div>
                    <div><strong>Période :</strong> Du {p.dateDebut} au {p.dateFin}</div>
                    <div><strong>Moyens Logistiques :</strong> {p.vehiculeOuLogistique}</div>
                    <div><strong>Observations :</strong> {p.observations}</div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">Progression des visites :</span>
                      <strong className="text-gray-900">
                        {p.enseignantsInspectesRealises} / {p.quotaEnseignantsPrevus} enseignants ({taux}%)
                      </strong>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-cyan-600 h-2 rounded-full" style={{ width: `${taux}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- ONGLET 3 : BASE CENTRALISÉE DES RECOMMANDATIONS PÉDAGOGIQUES --- */}
      {activeTab === 'RECOMMANDATIONS' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-800 text-base">
                Répertoire Centralisé des Prescriptions & Recommandations Pédagogiques
              </h3>
              <p className="text-xs text-gray-500">
                Traçabilité des remédiations didactiques, suivi des délais d'application et validation par contre-visite
              </p>
            </div>
            <button
              onClick={() => setShowRecommandationModal(true)}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Prescrire Recommandation</span>
            </button>
          </div>

          <div className="space-y-3">
            {recommandations.map(rec => {
              const isValidee = rec.statut === 'CONTRE_VISITE_VALIDEE';
              const isPrescrite = rec.statut === 'PRESCRITE';
              const isEnCours = rec.statut === 'EN_COURS_APPLICATION';

              return (
                <div
                  key={rec.id}
                  className={`bg-white p-5 rounded-xl shadow-sm border transition flex flex-col md:flex-row justify-between gap-4 ${
                    isValidee ? 'border-emerald-300 bg-emerald-50/20' : 'border-gray-200 hover:border-amber-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-amber-800 text-sm">{rec.codeRecommandation}</span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          rec.urgence === 'IMPERATIF'
                            ? 'bg-rose-100 text-rose-800'
                            : rec.urgence === 'ELEVE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {rec.urgence}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-semibold">
                        {rec.domaine.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h4 className="font-bold text-gray-900 text-base">
                      {rec.enseignantNom} ({rec.enseignantMatricule}) • {rec.etablissement} ({rec.circonscription})
                    </h4>

                    <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <strong>Prescription :</strong> {rec.descriptionPrescription}
                    </p>

                    {rec.resultatContreVisite && (
                      <div className="text-xs text-emerald-800 bg-emerald-100/60 p-2 rounded border border-emerald-300">
                        <strong>Résultat de la contre-visite :</strong> {rec.resultatContreVisite}
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      Prescrit le {rec.datePrescription} par {rec.inspecteurAuteur} • Échéance :{' '}
                      <strong className="text-rose-700">{rec.echeanceApplication}</strong>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end min-w-[200px]">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-bold ${
                        isValidee
                          ? 'bg-emerald-100 text-emerald-800'
                          : isEnCours
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {rec.statut.replace(/_/g, ' ')}
                    </span>

                    {!isValidee && (
                      <button
                        onClick={() => {
                          setContreVisiteModal(rec);
                          setCommentaireContreVisite('');
                        }}
                        className="mt-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition"
                      >
                        Valider Contre-Visite
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- ONGLET 4 : SYNTHÈSE ANALYTIQUE DRH / DFIC --- */}
      {activeTab === 'SYNTHESE' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-900 text-lg mb-2">
              Interconnexion de l'Inspection avec la DRH & la DFIC
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              Les notations chiffrées conditionnent l'avancement d'échelon (DRH) et orientent les programmes de formation continue (DFIC)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-200 space-y-3">
                <h4 className="font-bold text-indigo-900 text-sm">Avis de Titularisation & DRH</h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-indigo-200">
                    <span>Avis Favorable avec félicitations :</span>
                    <strong className="text-emerald-700">18 enseignants</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-indigo-200">
                    <span>Avis Favorable régulier :</span>
                    <strong className="text-blue-700">42 enseignants</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-indigo-200">
                    <span>À encourager (suivi renforcé) :</span>
                    <strong className="text-amber-700">12 enseignants</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Ajourné avec contre-visite :</span>
                    <strong className="text-rose-700">3 enseignants</strong>
                  </div>
                </div>
              </div>

              <div className="bg-cyan-50/50 p-4 rounded-xl border border-cyan-200 space-y-3">
                <h4 className="font-bold text-cyan-900 text-sm">Cartographie des Besoins DFIC</h4>
                <ul className="text-xs text-gray-700 space-y-2 list-disc pl-4">
                  <li>38% des réserves concernent la tenue des cahiers d'élèves et la correction.</li>
                  <li>29% concernent la démarche didactique active face à des effectifs pléthoriques.</li>
                  <li>21% concernent la manipulation des matériels didactiques et expériences scientifiques.</li>
                  <li>12% concernent la préparation écrite et le cahier journal.</li>
                </ul>
              </div>

              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 space-y-3">
                <h4 className="font-bold text-amber-900 text-sm">Levée des Réserves et Contre-Visites</h4>
                <div className="space-y-2 text-xs text-gray-700">
                  <p>
                    Toute réserve formulée par un inspecteur fait l'objet d'un délai d'application obligatoire de 30 jours maximum.
                  </p>
                  <div className="bg-white p-2 rounded border border-amber-200 font-semibold text-amber-800">
                    Taux de conformité après contre-visite : 87.5%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE NOUVEAU RAPPORT FORM_ICEP --- */}
      {showRapportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-indigo-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Formulaire Officiel d'Inspection Pédagogique (FORM_ICEP_01)
              </h3>
              <button
                onClick={() => setShowRapportModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEnregistrerRapport} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nom et Prénom de l'Enseignant</label>
                  <input
                    type="text"
                    value={formRapport.enseignantNom}
                    onChange={e => setFormRapport({ ...formRapport, enseignantNom: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: M. Ousmane Salifou"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Matricule Solde / SIGEA</label>
                  <input
                    type="text"
                    value={formRapport.enseignantMatricule}
                    onChange={e => setFormRapport({ ...formRapport, enseignantMatricule: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: ENS-NIA-2041"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Statut Enseignant</label>
                  <select
                    value={formRapport.statutEnseignant}
                    onChange={e => setFormRapport({ ...formRapport, statutEnseignant: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="CONTRACTUEL">Contractuel</option>
                    <option value="TITULAIRE">Titulaire</option>
                    <option value="STAGIAIRE_CAP">Stagiaire CAP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Région</label>
                  <select
                    value={formRapport.region}
                    onChange={e => setFormRapport({ ...formRapport, region: e.target.value })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Circonscription</label>
                  <input
                    type="text"
                    value={formRapport.circonscription}
                    onChange={e => setFormRapport({ ...formRapport, circonscription: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Établissement Scolaire</label>
                  <input
                    type="text"
                    value={formRapport.etablissement}
                    onChange={e => setFormRapport({ ...formRapport, etablissement: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Classe Tenue & Effectif</label>
                  <input
                    type="text"
                    value={formRapport.classeTenue}
                    onChange={e => setFormRapport({ ...formRapport, classeTenue: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Discipline Observée</label>
                  <input
                    type="text"
                    value={formRapport.discipline}
                    onChange={e => setFormRapport({ ...formRapport, discipline: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Titre de la Leçon</label>
                  <input
                    type="text"
                    value={formRapport.titreLeçon}
                    onChange={e => setFormRapport({ ...formRapport, titreLeçon: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: Les accords du participe passé"
                    required
                  />
                </div>
              </div>

              {/* GRILLE DE NOTATION OFFICIELLE /20 */}
              <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-200 space-y-3">
                <div className="font-bold text-xs text-indigo-900 uppercase">
                  Grille Multicritères Officielle (/20)
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs">
                  <div>
                    <label className="block text-gray-700 mb-0.5">Préparation (/4)</label>
                    <input
                      type="number"
                      step="0.5"
                      max={4}
                      min={0}
                      value={formRapport.notePreparationEcrite}
                      onChange={e => setFormRapport({ ...formRapport, notePreparationEcrite: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-0.5">Didactique (/6)</label>
                    <input
                      type="number"
                      step="0.5"
                      max={6}
                      min={0}
                      value={formRapport.noteDemarcheDidactique}
                      onChange={e => setFormRapport({ ...formRapport, noteDemarcheDidactique: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-0.5">Climat (/4)</label>
                    <input
                      type="number"
                      step="0.5"
                      max={4}
                      min={0}
                      value={formRapport.noteClimatEtParticipation}
                      onChange={e => setFormRapport({ ...formRapport, noteClimatEtParticipation: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-0.5">Cahiers (/3)</label>
                    <input
                      type="number"
                      step="0.5"
                      max={3}
                      min={0}
                      value={formRapport.noteTenueCahiersEleves}
                      onChange={e => setFormRapport({ ...formRapport, noteTenueCahiersEleves: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-0.5">Matériel (/3)</label>
                    <input
                      type="number"
                      step="0.5"
                      max={3}
                      min={0}
                      value={formRapport.noteMaterielDidactique}
                      onChange={e => setFormRapport({ ...formRapport, noteMaterielDidactique: parseFloat(e.target.value) || 0 })}
                      className="w-full border rounded p-1.5 bg-white font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs font-bold pt-1 border-t border-indigo-200">
                  <span className="text-gray-700">Total calculé automatiquement :</span>
                  <span className="text-base text-indigo-900 font-black">
                    {(
                      formRapport.notePreparationEcrite +
                      formRapport.noteDemarcheDidactique +
                      formRapport.noteClimatEtParticipation +
                      formRapport.noteTenueCahiersEleves +
                      formRapport.noteMaterielDidactique
                    ).toFixed(1)}{' '}
                    / 20
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Points Forts Observés</label>
                <textarea
                  rows={2}
                  value={formRapport.pointsForts}
                  onChange={e => setFormRapport({ ...formRapport, pointsForts: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Axes d'Amélioration</label>
                <textarea
                  rows={2}
                  value={formRapport.pointsAmeliorer}
                  onChange={e => setFormRapport({ ...formRapport, pointsAmeliorer: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Recommandations Didactiques Prescrites (1 par ligne)
                </label>
                <textarea
                  rows={2}
                  value={formRapport.recommandationsStr}
                  onChange={e => setFormRapport({ ...formRapport, recommandationsStr: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  placeholder="Recommandation 1&#10;Recommandation 2"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowRapportModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow"
                >
                  Certifier et Signer Rapport (WORM)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE PLANIFICATION TOURNÉE --- */}
      {showTourneeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-cyan-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-cyan-600" />
                Planification d'une Tournée d'Inspection
              </h3>
              <button
                onClick={() => setShowTourneeModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePlanifierTournee} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Région</label>
                  <select
                    value={formTournee.region}
                    onChange={e => setFormTournee({ ...formTournee, region: e.target.value })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Circonscription</label>
                  <input
                    type="text"
                    value={formTournee.circonscription}
                    onChange={e => setFormTournee({ ...formTournee, circonscription: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: IEP Dosso Commune"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Type de Visite</label>
                  <select
                    value={formTournee.typeVisite}
                    onChange={e => setFormTournee({ ...formTournee, typeVisite: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="TITULARISATION_CAP">Titularisation CAP/CEAP</option>
                    <option value="AVANCEMENT_ECHELON">Avancement d'Échelon</option>
                    <option value="VISITE_CONSEIL_DEBUTANT">Visite Conseil Débutant</option>
                    <option value="CONTRE_VISITE_REMEDIATION">Contre-visite de Remédiation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Quota Enseignants</label>
                  <input
                    type="number"
                    value={formTournee.quotaEnseignantsPrevus}
                    onChange={e => setFormTournee({ ...formTournee, quotaEnseignantsPrevus: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Logistique / Transport</label>
                <input
                  type="text"
                  value={formTournee.vehiculeOuLogistique}
                  onChange={e => setFormTournee({ ...formTournee, vehiculeOuLogistique: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowTourneeModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg shadow"
                >
                  Enregistrer Tournée
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE NOUVELLE RECOMMANDATION --- */}
      {showRecommandationModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-amber-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                Prescription d'une Recommandation Pédagogique
              </h3>
              <button
                onClick={() => setShowRecommandationModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAjouterRecommandation} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Enseignant</label>
                  <input
                    type="text"
                    value={formRecommandation.enseignantNom}
                    onChange={e => setFormRecommandation({ ...formRecommandation, enseignantNom: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Établissement</label>
                  <input
                    type="text"
                    value={formRecommandation.etablissement}
                    onChange={e => setFormRecommandation({ ...formRecommandation, etablissement: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Domaine Pédagogique</label>
                  <select
                    value={formRecommandation.domaine}
                    onChange={e => setFormRecommandation({ ...formRecommandation, domaine: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="DIDACTIQUE_DISCIPLINE">Didactique de la Discipline</option>
                    <option value="CORRECTION_CAHIERS">Tenue & Correction des Cahiers</option>
                    <option value="GESTION_CLASSE">Gestion de Classe & Climat</option>
                    <option value="PREPARATION_ECRITE">Préparation Écrite & Fiches</option>
                    <option value="EVALUATION_FORMATIVE">Évaluation Formative & Remédiation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Urgence</label>
                  <select
                    value={formRecommandation.urgence}
                    onChange={e => setFormRecommandation({ ...formRecommandation, urgence: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="IMPERATIF">Impératif</option>
                    <option value="ELEVE">Élevé</option>
                    <option value="RECOMMANDE">Recommandé</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Description Précise de la Prescription</label>
                <textarea
                  rows={3}
                  value={formRecommandation.descriptionPrescription}
                  onChange={e => setFormRecommandation({ ...formRecommandation, descriptionPrescription: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowRecommandationModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg shadow"
                >
                  Prescrire Recommandation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE VALIDATION CONTRE-VISITE --- */}
      {contreVisiteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Validation de la Contre-Visite
              </h3>
              <button
                onClick={() => setContreVisiteModal(null)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-sm space-y-3">
              <div className="bg-gray-50 p-3 rounded-lg border text-xs">
                <div><strong>Enseignant :</strong> {contreVisiteModal.enseignantNom}</div>
                <div><strong>Prescription :</strong> {contreVisiteModal.descriptionPrescription}</div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Procès-verbal de constat & levée des réserves
                </label>
                <textarea
                  rows={3}
                  value={commentaireContreVisite}
                  onChange={e => setCommentaireContreVisite(e.target.value)}
                  className="w-full border rounded-lg p-2 text-xs"
                  placeholder="Constat de l'inspecteur confirmant la mise en œuvre de la recommandation..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setContreVisiteModal(null)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100 text-xs"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleValiderContreVisite}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow text-xs"
                >
                  Certifier Levée des Réserves
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
