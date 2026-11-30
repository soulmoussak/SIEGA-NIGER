import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  FileCheck2,
  FileText,
  Scale,
  Sparkles,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  AlertTriangle,
  Building2,
  Award,
  ChevronRight,
  UserCheck,
  Stamp,
  BookOpen,
  Send,
  Save,
  CheckSquare,
  Lock
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  DRHDataService,
  MouvementPersonnel,
  NoteDeServiceOfficielle,
  FicheDePosteReglementaire,
  TypeMouvementPersonnel,
  EchelonValidationActe,
  CorpsPersonnelMEN,
  DossierDepartRetraite
} from '../../../services/drhDataService';
import { DollarSign, Calendar, GraduationCap, TrendingUp, ArrowRightLeft } from 'lucide-react';
import { DrhRecruitmentPredictionPanel } from './DrhRecruitmentPredictionPanel';
import { DrhMobilitySankeyPanel } from './DrhMobilitySankeyPanel';

interface ModuleDRHCompletProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleDRHComplet: React.FC<ModuleDRHCompletProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const resolveDrhTab = (
    sub?: string
  ):
    | 'MOUVEMENTS'
    | 'NOTES_SERVICE'
    | 'FICHES_POSTE'
    | 'PARAPHEUR_ACTES'
    | 'TABLEAU_BORD'
    | 'DEPARTS_RETRAITE'
    | 'PREDICTION_RECRUTEMENT'
    | 'SANKEY_MOBILITE' => {
    if (!sub) return 'MOUVEMENTS';
    if (sub.includes('sankey') || sub.includes('mobilite_dren')) return 'SANKEY_MOBILITE';
    if (sub.includes('predict') || sub.includes('recrut')) return 'PREDICTION_RECRUTEMENT';
    if (sub.includes('mouvements') || sub.includes('mouv')) return 'MOUVEMENTS';
    if (sub.includes('notes') || sub.includes('service')) return 'NOTES_SERVICE';
    if (sub.includes('fiches') || sub.includes('poste')) return 'FICHES_POSTE';
    if (sub.includes('validations') || sub.includes('actes')) return 'PARAPHEUR_ACTES';
    if (sub.includes('tableau') || sub.includes('corps')) return 'TABLEAU_BORD';
    if (sub.includes('retraite') || sub.includes('pension')) return 'DEPARTS_RETRAITE';
    return 'MOUVEMENTS';
  };

  const [activeTab, setActiveTab] = useState<
    | 'MOUVEMENTS'
    | 'NOTES_SERVICE'
    | 'FICHES_POSTE'
    | 'PARAPHEUR_ACTES'
    | 'TABLEAU_BORD'
    | 'DEPARTS_RETRAITE'
    | 'PREDICTION_RECRUTEMENT'
    | 'SANKEY_MOBILITE'
  >(() => resolveDrhTab(activeSubModule));

  // Synchronisation avec les sous-menus
  useEffect(() => {
    if (!activeSubModule) return;
    setActiveTab(resolveDrhTab(activeSubModule));
  }, [activeSubModule]);

  // Données du service
  const [mouvements, setMouvements] = useState<MouvementPersonnel[]>(() => DRHDataService.getMouvements());
  const [notes, setNotes] = useState<NoteDeServiceOfficielle[]>(() => DRHDataService.getNotesDeService());
  const [fiches, setFiches] = useState<FicheDePosteReglementaire[]>(() => DRHDataService.getFichesDePoste());
  const [retraites, setRetraites] = useState<DossierDepartRetraite[]>(() => DRHDataService.getDepartsRetraite());
  const [filterStatutRetraite, setFilterStatutRetraite] = useState<string>('TOUS');
  const [searchRetraite, setSearchRetraite] = useState<string>('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtres
  const [searchMouv, setSearchMouv] = useState('');
  const [filterTypeMouv, setFilterTypeMouv] = useState<string>('TOUS');
  const [filterStatutMouv, setFilterStatutMouv] = useState<string>('TOUS');

  // Modales
  const [showNewMouvModal, setShowNewMouvModal] = useState(false);
  const [showNewNoteModal, setShowNewNoteModal] = useState(false);
  const [selectedMouvDetails, setSelectedMouvDetails] = useState<MouvementPersonnel | null>(null);
  const [selectedFicheEdit, setSelectedFicheEdit] = useState<FicheDePosteReglementaire | null>(null);

  // Formulaire nouveau mouvement
  const [newMatricule, setNewMatricule] = useState('');
  const [newNom, setNewNom] = useState('');
  const [newPrenom, setNewPrenom] = useState('');
  const [newTypeMouv, setNewTypeMouv] = useState<TypeMouvementPersonnel>('MUTATION_INTER_REGIONALE');
  const [newCorps, setNewCorps] = useState<CorpsPersonnelMEN>('INSTITUTEUR_TITULAIRE_B2');
  const [newSpecialite, setNewSpecialite] = useState('Enseignement Primaire');
  const [newStructureOrig, setNewStructureOrig] = useState('');
  const [newRegionOrig, setNewRegionOrig] = useState('Maradi');
  const [newStructureDest, setNewStructureDest] = useState('');
  const [newRegionDest, setNewRegionDest] = useState('Niamey');
  const [newMotif, setNewMotif] = useState('');

  // Formulaire nouvelle note de service
  const [newNoteObjet, setNewNoteObjet] = useState('');
  const [newNoteDestinataires, setNewNoteDestinataires] = useState('Mesdames et Messieurs les DRENs et Chefs d\'Établissement');
  const [newNoteCorps, setNewNoteCorps] = useState('');
  const [newNoteInstruction1, setNewNoteInstruction1] = useState('');

  useEffect(() => {
    const unsub = DRHDataService.subscribe(() => {
      setMouvements(DRHDataService.getMouvements());
      setNotes(DRHDataService.getNotesDeService());
      setFiches(DRHDataService.getFichesDePoste());
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Filtrage des mouvements
  const filteredMouvements = useMemo(() => {
    return mouvements.filter(m => {
      const matchSearch =
        m.agentNom.toLowerCase().includes(searchMouv.toLowerCase()) ||
        m.agentPrenom.toLowerCase().includes(searchMouv.toLowerCase()) ||
        m.agentMatricule.toLowerCase().includes(searchMouv.toLowerCase()) ||
        m.referenceDossier.toLowerCase().includes(searchMouv.toLowerCase());
      const matchType = filterTypeMouv === 'TOUS' || m.typeMouvement === filterTypeMouv;
      const matchStatut = filterStatutMouv === 'TOUS' || m.statutValidation === filterStatutMouv;
      return matchSearch && matchType && matchStatut;
    });
  }, [mouvements, searchMouv, filterTypeMouv, filterStatutMouv]);

  // Création d'un mouvement
  const handleCreateMouvement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatricule.trim() || !newNom.trim() || !newStructureDest.trim()) {
      showToast('Veuillez renseigner les champs obligatoires.');
      return;
    }

    const mouv: MouvementPersonnel = {
      id: `MOUV-${Date.now().toString().slice(-4)}`,
      referenceDossier: `DOS-${newTypeMouv.slice(0, 3)}-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      typeMouvement: newTypeMouv,
      dateDemande: new Date().toISOString().slice(0, 10),
      agentMatricule: newMatricule.trim(),
      agentNom: newNom.trim(),
      agentPrenom: newPrenom.trim(),
      corpsGrade: newCorps,
      specialiteDiscipline: newSpecialite.trim() || 'Généraliste',
      structureOrigineNom: newStructureOrig.trim() || 'Structure Actuelle',
      regionOrigine: newRegionOrig,
      structureDestinationNom: newStructureDest.trim(),
      regionDestination: newRegionDest,
      motifLegal: newMotif.trim() || 'Nécessité de service public',
      statutValidation: 'INSTRUCTION_DIVISION',
      observations: 'Dossier instruit par le bureau des mouvements DRH.'
    };

    DRHDataService.enregistrerMouvement(mouv, `${currentUser.prenom} ${currentUser.nom}`);
    setShowNewMouvModal(false);
    showToast(`✓ Dossier de mouvement créé : ${mouv.referenceDossier} (${mouv.agentNom} ${mouv.agentPrenom})`);
  };

  // Validation d'échelon hiérarchique
  const handleValiderEchelon = (mouvId: string, nouvelEchelon: EchelonValidationActe) => {
    const valideur = `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle || 'Autorité DRH'})`;
    const res = DRHDataService.validerMouvementEchelon(
      mouvId,
      nouvelEchelon,
      valideur,
      `${currentUser.prenom} ${currentUser.nom}`
    );
    if (res) {
      if (selectedMouvDetails && selectedMouvDetails.id === mouvId) {
        setSelectedMouvDetails(res);
      }
      showToast(`✓ Dossier ${res.referenceDossier} passé à l'échelon : ${nouvelEchelon}`);
    }
  };

  // Création note de service
  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteObjet.trim() || !newNoteCorps.trim()) {
      showToast('Veuillez renseigner l\'objet et le contenu de la note.');
      return;
    }

    const noteNum = `NS-N°0${notes.length + 14}/MEN/SG/DRH du ${new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}`;
    const note: NoteDeServiceOfficielle = {
      id: `NS-${Date.now()}`,
      referenceNumero: noteNum,
      dateEmission: new Date().toISOString().slice(0, 10),
      objet: newNoteObjet.trim(),
      emetteurTitre: 'Directeur des Ressources Humaines',
      emetteurNom: 'M. Abdoulaye Maïga',
      destinatairesCibles: newNoteDestinataires.trim(),
      corpsTexte: newNoteCorps.trim(),
      visasJuridiques: [
        'Vu la Constitution du 25 novembre 2010',
        'Vu la Loi N° 2007-26 portant Statut Général de la Fonction Publique',
        'Vu le Décret N° 2021-349/PRN/MEN du 27 mai 2021 portant organisation du MEN'
      ],
      instructionsCles: newNoteInstruction1.trim()
        ? [newNoteInstruction1.trim(), 'Application stricte par les responsables territoriaux.']
        : ['Exécution sans délai par les chefs de services concernés.'],
      statutDiffusion: 'SOUMIS_VISA',
      accusesReceptionRecus: 0,
      accusesReceptionAttendus: 256,
      empreinteSha256: ''
    };

    DRHDataService.creerNoteDeService(note, `${currentUser.prenom} ${currentUser.nom}`);
    setShowNewNoteModal(false);
    setNewNoteObjet('');
    setNewNoteCorps('');
    setNewNoteInstruction1('');
    showToast(`✓ Note de service officielle créée : ${note.referenceNumero}`);
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-950 dark:text-white text-xs font-semibold flex items-center justify-between shadow-md border border-emerald-200 dark:border-slate-700 animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-700 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white px-2 py-1 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* En-tête officiel DRH */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-400">
                Direction Centrale Métier · Décret 2021-349 Art. 12
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                92 430 enseignants
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Procédures scellées WORM
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2.5 leading-tight">
              <Users className="w-7 h-7 text-indigo-600 dark:text-indigo-400 shrink-0" />
              Direction des Ressources Humaines (DRH)
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
              Pilotage ministériel des mouvements de personnel, rédaction et diffusion des notes de service, homologation des fiches de poste réglementaires et parapheur électronique de validation hiérarchique des arrêtés.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => setShowNewMouvModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Mouvement</span>
            </button>
            <button
              onClick={() => setShowNewNoteModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Rédiger Note de Service</span>
            </button>
          </div>
        </div>
      </div>

      {/* Barre de navigation des sous-modules DRH */}
      <div className="flex flex-wrap items-center gap-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 rounded-xl shadow-xs">
        <button
          onClick={() => setActiveTab('MOUVEMENTS')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'MOUVEMENTS'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>1. Mouvements ({mouvements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('NOTES_SERVICE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'NOTES_SERVICE'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>2. Notes de Service ({notes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('FICHES_POSTE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'FICHES_POSTE'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <Scale className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>3. Fiches de Poste ({fiches.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('PARAPHEUR_ACTES')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'PARAPHEUR_ACTES'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <Stamp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>4. Parapheur &amp; Validation</span>
        </button>

        <button
          onClick={() => setActiveTab('TABLEAU_BORD')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'TABLEAU_BORD'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <Award className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>5. Pyramide &amp; Stats RH</span>
        </button>

        <button
          onClick={() => setActiveTab('DEPARTS_RETRAITE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'DEPARTS_RETRAITE'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>6. Retraites ({retraites.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('PREDICTION_RECRUTEMENT')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'PREDICTION_RECRUTEMENT'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>7. Prédiction Recrutement</span>
        </button>

        <button
          onClick={() => setActiveTab('SANKEY_MOBILITE')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            activeTab === 'SANKEY_MOBILITE'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>8. Parcours Mobilité (Sankey)</span>
        </button>
      </div>

      {/* ONGLET 1 : MOUVEMENTS DE PERSONNEL */}
      {activeTab === 'MOUVEMENTS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  Registre National des Mouvements de Personnel
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mutations inter-régionales, affectations en premier poste, redéploiements ESU et départs à la retraite.
                </p>
              </div>

              {/* Filtres de recherche */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Matricule, nom, dossier..."
                    value={searchMouv}
                    onChange={e => setSearchMouv(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-48 sm:w-56"
                  />
                </div>
                <select
                  value={filterTypeMouv}
                  onChange={e => setFilterTypeMouv(e.target.value)}
                  className="p-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                >
                  <option value="TOUS">Tous types de mouvement</option>
                  <option value="MUTATION_INTER_REGIONALE">Mutations Inter-régionales</option>
                  <option value="AFFECTATION_PREMIERE">Premières Affectations</option>
                  <option value="REDEPLOIEMENT_URGENCE">Redéploiements Urgence ESU</option>
                  <option value="DEPART_RETRAITE">Départs à la Retraite</option>
                </select>
                <select
                  value={filterStatutMouv}
                  onChange={e => setFilterStatutMouv(e.target.value)}
                  className="p-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                >
                  <option value="TOUS">Tous statuts</option>
                  <option value="INSTRUCTION_DIVISION">Instruction Division</option>
                  <option value="VISE_DRH">Visé DRH</option>
                  <option value="VISE_SG">Visé Secrétariat Général</option>
                  <option value="SIGNE_MINISTRE">Signé & Scellé Ministre</option>
                </select>
              </div>
            </div>

            {/* Tableau des mouvements */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3 px-4">Dossier & Type</th>
                    <th className="py-3 px-4">Agent Enseignant</th>
                    <th className="py-3 px-4">Corps & Discipline</th>
                    <th className="py-3 px-4">Origine ➔ Destination</th>
                    <th className="py-3 px-4">Motif Légal</th>
                    <th className="py-3 px-4">Échelon Validation</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMouvements.map(mouv => {
                    const isSigned = mouv.statutValidation === 'SIGNE_MINISTRE';

                    return (
                      <tr key={mouv.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900 block">{mouv.referenceDossier}</span>
                          <span className="text-[10px] font-semibold text-indigo-700">
                            {mouv.typeMouvement.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          <div>
                            {mouv.agentNom} {mouv.agentPrenom}
                            <span className="block text-[10px] text-slate-400 font-mono">
                              Matr: {mouv.agentMatricule}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          <span className="font-medium text-slate-800">{mouv.corpsGrade.replace(/_/g, ' ')}</span>
                          <span className="block text-[10px] text-slate-500">{mouv.specialiteDiscipline}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-600">{mouv.regionOrigine}</span>
                            <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="font-bold text-emerald-700">{mouv.regionDestination}</span>
                          </div>
                          <span className="block text-[10px] text-slate-500 truncate max-w-xs">
                            {mouv.structureDestinationNom}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-[11px] max-w-xs truncate" title={mouv.motifLegal}>
                          {mouv.motifLegal}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                              isSigned
                                ? 'bg-emerald-100 text-emerald-800'
                                : mouv.statutValidation === 'VISE_SG'
                                ? 'bg-blue-100 text-blue-800'
                                : mouv.statutValidation === 'VISE_DRH'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {mouv.statutValidation}
                          </span>
                          {mouv.referenceArreteActe && (
                            <span className="block text-[10px] font-mono text-slate-500 mt-0.5">
                              {mouv.referenceArreteActe}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedMouvDetails(mouv)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Examiner
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : NOTES DE SERVICE OFFICIELLES */}
      {activeTab === 'NOTES_SERVICE' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" />
                  Notes de Service & Décisions Réglementaires Ministérielles
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Diffusion hiérarchique officielle vers les 8 DRENs, 36 DDENs et 256 inspections ICEP avec suivi des accusés de réception.
                </p>
              </div>

              <button
                onClick={() => setShowNewNoteModal(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Rédiger une Note</span>
              </button>
            </div>

            <div className="space-y-4">
              {notes.map(note => (
                <div
                  key={note.id}
                  className="p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all bg-white space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 font-mono">
                          {note.referenceNumero}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs font-semibold text-slate-500">Date : {note.dateEmission}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {note.statutDiffusion}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900">
                        {note.objet}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        <span className="font-semibold text-slate-700">Destinataires :</span> {note.destinatairesCibles}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-semibold text-slate-700 block">{note.emetteurNom}</span>
                      <span className="text-[10px] text-slate-400">{note.emetteurTitre}</span>
                      <div className="mt-2 text-xs font-mono font-bold text-indigo-700">
                        Accusés : {note.accusesReceptionRecus} / {note.accusesReceptionAttendus} DRENs
                      </div>
                    </div>
                  </div>

                  {/* Corps de texte extrait */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed font-serif">
                    {note.corpsTexte}
                  </div>

                  {/* Instructions clés */}
                  <div className="flex items-center justify-between pt-2 text-xs border-t border-slate-100 flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-800 text-[11px]">Instructions régaliennes :</span>
                      {note.instructionsCles.map((inst, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                          {inst}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          DRHDataService.diffuserNoteDeService(note.id, `${currentUser.prenom} ${currentUser.nom}`);
                          showToast(`✓ Note ${note.referenceNumero} télédiffusée à toutes les structures éducatives !`);
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 cursor-pointer"
                      >
                        Télédiffuser aux DRENs
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : FICHES DE POSTE HOMOLOGUÉES */}
      {activeTab === 'FICHES_POSTE' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-purple-600" />
                  Référentiel National des Fiches de Poste Républicaines
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Définition des profils de compétences, corps requis (A1 à C), missions et indicateurs de performance opposables.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                Homologation MEN & Fonction Publique
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {fiches.map(fiche => (
                <div
                  key={fiche.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-purple-300 transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
                        {fiche.codePoste}
                      </span>
                      <span className="text-[10px] font-bold text-purple-700">
                        {fiche.niveauHierarchiqueN}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900">
                      {fiche.intitulePoste}
                    </h4>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p><strong>Corps requis :</strong> <span className="text-slate-800 font-semibold">{fiche.corpsExige.replace(/_/g, ' ')}</span></p>
                      <p><strong>Rattachement :</strong> {fiche.directionRattachement}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
                      <span className="font-bold text-slate-800 text-[11px] block">Missions principales :</span>
                      <ul className="space-y-0.5 text-slate-600 text-[11px]">
                        {fiche.missionsPrincipales.slice(0, 2).map((m, i) => (
                          <li key={i}>• {m}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500">Effectifs pourvus :</span>
                      <span className="font-mono font-bold text-slate-900">
                        {fiche.effectifOccupeActuel.toLocaleString()} / {fiche.effectifCibleOrganigramme.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">
                      Rév. {fiche.derniereRevisionDate}
                    </span>
                    <button
                      onClick={() => setSelectedFicheEdit(fiche)}
                      className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                    >
                      Mettre à jour
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 4 : PARAPHEUR & VALIDATION HIÉRARCHIQUE DES ACTES */}
      {activeTab === 'PARAPHEUR_ACTES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Stamp className="w-4 h-4 text-emerald-600" />
                Parapheur Électronique Ministériel & Validation Strict des Actes
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Circuit républicain obligatoire à 4 échelons : Division ➔ Visa DRH ➔ Visa Secrétariat Général ➔ Signature & Sceau Ministériel avec empreinte SHA-256.
              </p>
            </div>

            {/* Dossiers en attente de visa */}
            <div className="space-y-4">
              {mouvements.map(mouv => (
                <div
                  key={mouv.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4 hover:border-slate-300 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 text-sm">{mouv.referenceDossier}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                          {mouv.typeMouvement.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Agent : <strong>{mouv.agentNom} {mouv.agentPrenom}</strong> ({mouv.agentMatricule}) · {mouv.corpsGrade.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {mouv.structureOrigineNom} ({mouv.regionOrigine}) ➔ <strong>{mouv.structureDestinationNom} ({mouv.regionDestination})</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Échelon Actuel</span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 inline-block mt-0.5">
                        {mouv.statutValidation}
                      </span>
                    </div>
                  </div>

                  {/* Étapes du parapheur */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 block">1. DIVISION</span>
                      <span className="text-slate-800 font-semibold">{mouv.visaDivisionPar || 'Validé'}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 block">2. VISA DRH</span>
                      <span className="text-slate-800 font-semibold">{mouv.visaDRHPar || 'En attente'}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 block">3. VISA SG</span>
                      <span className="text-slate-800 font-semibold">{mouv.visaSGPar || 'En attente'}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 block">4. MINISTRE</span>
                      <span className="text-slate-800 font-semibold">{mouv.signatureMinistrePar || 'En attente'}</span>
                    </div>
                  </div>

                  {/* Actions de visa direct */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-wrap gap-2">
                    <span className="text-[11px] text-slate-500">
                      {mouv.referenceArreteActe ? (
                        <span className="font-mono text-emerald-700 font-bold">Arrêté officiel : {mouv.referenceArreteActe}</span>
                      ) : (
                        <span>En cours d'instruction administrative</span>
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      {mouv.statutValidation === 'INSTRUCTION_DIVISION' && (
                        <button
                          onClick={() => handleValiderEchelon(mouv.id, 'VISE_DRH')}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                        >
                          Apposer Visa DRH
                        </button>
                      )}
                      {mouv.statutValidation === 'VISE_DRH' && (
                        <button
                          onClick={() => handleValiderEchelon(mouv.id, 'VISE_SG')}
                          className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                        >
                          Apposer Visa SG
                        </button>
                      )}
                      {mouv.statutValidation === 'VISE_SG' && (
                        <button
                          onClick={() => handleValiderEchelon(mouv.id, 'SIGNE_MINISTRE')}
                          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          <Stamp className="w-3.5 h-3.5" />
                          <span>Signer & Sceller (Ministre)</span>
                        </button>
                      )}
                      {mouv.statutValidation === 'SIGNE_MINISTRE' && (
                        <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                          ✓ Acte Scellé au Registre WORM
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 5 : PYRAMIDE DES CORPS & STATISTIQUES RH */}
      {activeTab === 'TABLEAU_BORD' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Total Personnel Enseignant</span>
              <span className="text-2xl font-black text-slate-900 block mt-1">92 430</span>
              <span className="text-[10px] text-emerald-600 font-bold block mt-1">100% enregistrés au SIGEA</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Titulaires Fonction Publique</span>
              <span className="text-2xl font-black text-indigo-700 block mt-1">26 620 (28.8%)</span>
              <span className="text-[10px] text-indigo-600 font-bold block mt-1">Corps A1, A2, B1, B2</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Enseignants Contractuels</span>
              <span className="text-2xl font-black text-amber-600 block mt-1">65 810 (71.2%)</span>
              <span className="text-[10px] text-amber-700 font-bold block mt-1">Contrats d'État CCT V5.0</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Départs Retraite à 3 Ans</span>
              <span className="text-2xl font-black text-rose-600 block mt-1">4 120 agents</span>
              <span className="text-[10px] text-rose-600 font-bold block mt-1">Anticipation GPEC active</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              Répartition des Effectifs par Corps et Catégories de la Fonction Publique
            </h3>
            <div className="space-y-3">
              {[
                { corps: 'Inspecteurs de l\'Éducation (A1)', effectif: 1240, part: '1.3%', couleur: 'bg-purple-600' },
                { corps: 'Professeurs Certifiés du Secondaire (A1)', effectif: 8420, part: '9.1%', couleur: 'bg-indigo-600' },
                { corps: 'Professeurs de Collège CEG (A2)', effectif: 14500, part: '15.7%', couleur: 'bg-blue-600' },
                { corps: 'Instituteurs Principaux (B1)', effectif: 21400, part: '23.2%', couleur: 'bg-emerald-600' },
                { corps: 'Instituteurs Titulaires (B2)', effectif: 31200, part: '33.8%', couleur: 'bg-teal-600' },
                { corps: 'Instituteurs Adjoints & Auxiliaires (C)', effectif: 15670, part: '16.9%', couleur: 'bg-amber-600' }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{item.corps}</span>
                    <span className="font-mono text-slate-600"><strong>{item.effectif.toLocaleString()}</strong> ({item.part})</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className={`${item.couleur} h-full`} style={{ width: item.part }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL NOUVEAU MOUVEMENT */}
      {showNewMouvModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                Initier une Demande de Mouvement de Personnel
              </h3>
              <button
                onClick={() => setShowNewMouvModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMouvement} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Matricule Agent :</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: ENS-89412"
                    value={newMatricule}
                    onChange={e => setNewMatricule(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type de Mouvement :</label>
                  <select
                    value={newTypeMouv}
                    onChange={e => setNewTypeMouv(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="MUTATION_INTER_REGIONALE">Mutation Inter-Régionale</option>
                    <option value="MUTATION_REGIONALE">Mutation Régionale</option>
                    <option value="AFFECTATION_PREMIERE">Première Affectation</option>
                    <option value="REDEPLOIEMENT_URGENCE">Redéploiement Urgence ESU</option>
                    <option value="DEPART_RETRAITE">Départ à la Retraite</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nom de l'Agent :</label>
                  <input
                    type="text"
                    required
                    placeholder="Nom"
                    value={newNom}
                    onChange={e => setNewNom(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Prénom de l'Agent :</label>
                  <input
                    type="text"
                    required
                    placeholder="Prénom"
                    value={newPrenom}
                    onChange={e => setNewPrenom(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Corps / Grade :</label>
                  <select
                    value={newCorps}
                    onChange={e => setNewCorps(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="INSTITUTEUR_TITULAIRE_B2">Instituteur Titulaire B2</option>
                    <option value="INSTITUTEUR_PRINCIPAL_B1">Instituteur Principal B1</option>
                    <option value="INSTITUTEUR_ADJOINT_C">Instituteur Adjoint C</option>
                    <option value="PROFESSEUR_CEG_A2">Professeur CEG A2</option>
                    <option value="PROFESSEUR_CERTIFIE_A1">Professeur Certifié A1</option>
                    <option value="INSPECTEUR_ENSEIGNEMENT_A1">Inspecteur A1</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Discipline / Spécialité :</label>
                  <input
                    type="text"
                    placeholder="Ex : Français, Maths..."
                    value={newSpecialite}
                    onChange={e => setNewSpecialite(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Région Origine :</label>
                  <select
                    value={newRegionOrig}
                    onChange={e => setNewRegionOrig(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Tillabéri', 'Dosso', 'Diffa', 'Agadez'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Région Destination :</label>
                  <select
                    value={newRegionDest}
                    onChange={e => setNewRegionDest(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Tillabéri', 'Dosso', 'Diffa', 'Agadez'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Établissement / Structure de Destination :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : CES Gamkalley Niamey"
                  value={newStructureDest}
                  onChange={e => setNewStructureDest(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Motif Légal Justificatif :</label>
                <textarea
                  rows={2}
                  placeholder="Ex : Rapprochement de conjoints, nécessité absolue de service public..."
                  value={newMotif}
                  onChange={e => setNewMotif(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewMouvModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                >
                  Créer le Dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NOUVELLE NOTE DE SERVICE */}
      {showNewNoteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600" />
                Rédiger une Note de Service Ministérielle
              </h3>
              <button
                onClick={() => setShowNewNoteModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Objet de la Note :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Rappel des obligations de présence..."
                  value={newNoteObjet}
                  onChange={e => setNewNoteObjet(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Destinataires Officiels :</label>
                <input
                  type="text"
                  value={newNoteDestinataires}
                  onChange={e => setNewNoteDestinataires(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Corps de la Note (Texte Républicain) :</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Rédigez les motifs et instructions officielles..."
                  value={newNoteCorps}
                  onChange={e => setNewNoteCorps(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500 font-serif"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Instruction Impérative :</label>
                <input
                  type="text"
                  placeholder="Ex : Remontée obligatoire des états d'émargement sous 48h..."
                  value={newNoteInstruction1}
                  onChange={e => setNewNoteInstruction1(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewNoteModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  Enregistrer & Soumettre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EXAMEN DÉTAILLÉ D'UN DOSSIER DE MOUVEMENT */}
      {selectedMouvDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 font-mono">DOSSIER DRH</span>
                <h3 className="text-sm font-black text-slate-900">
                  {selectedMouvDetails.referenceDossier}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMouvDetails(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px]">AGENT</span>
                  <strong className="text-slate-900">{selectedMouvDetails.agentNom} {selectedMouvDetails.agentPrenom}</strong>
                  <span className="block font-mono text-[11px] text-slate-500">Matr: {selectedMouvDetails.agentMatricule}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px]">CORPS & GRADE</span>
                  <strong className="text-slate-900">{selectedMouvDetails.corpsGrade.replace(/_/g, ' ')}</strong>
                  <span className="block text-slate-500">{selectedMouvDetails.specialiteDiscipline}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-400 block font-semibold text-[10px]">MOUVEMENT GÉOGRAPHIQUE</span>
                <p><strong>Origine :</strong> {selectedMouvDetails.structureOrigineNom} ({selectedMouvDetails.regionOrigine})</p>
                <p><strong>Destination :</strong> {selectedMouvDetails.structureDestinationNom} ({selectedMouvDetails.regionDestination})</p>
                <p><strong>Motif Légal :</strong> {selectedMouvDetails.motifLegal}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-400 block font-semibold text-[10px]">PARAPHEUR & VISAS ENREGISTRÉS</span>
                <p>• Division : {selectedMouvDetails.visaDivisionPar || 'Validé'}</p>
                <p>• Visa DRH : {selectedMouvDetails.visaDRHPar || 'En attente'}</p>
                <p>• Visa SG : {selectedMouvDetails.visaSGPar || 'En attente'}</p>
                <p>• Signature Ministre : {selectedMouvDetails.signatureMinistrePar || 'En attente'}</p>
                {selectedMouvDetails.referenceArreteActe && (
                  <p className="font-mono text-emerald-700 font-bold pt-1">
                    Arrêté : {selectedMouvDetails.referenceArreteActe} (Signé le {selectedMouvDetails.dateSignatureActe})
                  </p>
                )}
                {selectedMouvDetails.empreinteSha256Acte && (
                  <p className="font-mono text-[10px] text-slate-400 break-all">
                    Empreinte WORM : {selectedMouvDetails.empreinteSha256Acte}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-700">
                Statut : <span className="text-indigo-700">{selectedMouvDetails.statutValidation}</span>
              </span>
              <div className="flex items-center gap-2">
                {selectedMouvDetails.statutValidation !== 'SIGNE_MINISTRE' && (
                  <button
                    onClick={() => {
                      if (selectedMouvDetails.statutValidation === 'INSTRUCTION_DIVISION') {
                        handleValiderEchelon(selectedMouvDetails.id, 'VISE_DRH');
                      } else if (selectedMouvDetails.statutValidation === 'VISE_DRH') {
                        handleValiderEchelon(selectedMouvDetails.id, 'VISE_SG');
                      } else if (selectedMouvDetails.statutValidation === 'VISE_SG') {
                        handleValiderEchelon(selectedMouvDetails.id, 'SIGNE_MINISTRE');
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                  >
                    Valider Échelon Suivant
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedMouvDetails(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MISE À JOUR FICHE DE POSTE */}
      {selectedFicheEdit && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">
                Mettre à jour : {selectedFicheEdit.intitulePoste}
              </h3>
              <button
                onClick={() => setSelectedFicheEdit(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Missions Principales (séparées par des virgules) :</label>
                <textarea
                  rows={3}
                  value={selectedFicheEdit.missionsPrincipales.join(', ')}
                  onChange={e =>
                    setSelectedFicheEdit({
                      ...selectedFicheEdit,
                      missionsPrincipales: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                    })
                  }
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Compétences Clés Exigées :</label>
                <textarea
                  rows={2}
                  value={selectedFicheEdit.competencesClesRequises.join(', ')}
                  onChange={e =>
                    setSelectedFicheEdit({
                      ...selectedFicheEdit,
                      competencesClesRequises: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                    })
                  }
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effectif Actuel Pourvu :</label>
                  <input
                    type="number"
                    value={selectedFicheEdit.effectifOccupeActuel}
                    onChange={e =>
                      setSelectedFicheEdit({
                        ...selectedFicheEdit,
                        effectifOccupeActuel: Number(e.target.value)
                      })
                    }
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effectif Cible Organigramme :</label>
                  <input
                    type="number"
                    value={selectedFicheEdit.effectifCibleOrganigramme}
                    onChange={e =>
                      setSelectedFicheEdit({
                        ...selectedFicheEdit,
                        effectifCibleOrganigramme: Number(e.target.value)
                      })
                    }
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedFicheEdit(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  DRHDataService.mettreAJourFicheDePoste(
                    selectedFicheEdit,
                    `${currentUser.prenom} ${currentUser.nom}`
                  );
                  setSelectedFicheEdit(null);
                  showToast(`✓ Fiche de poste "${selectedFicheEdit.intitulePoste}" actualisée et homologuée !`);
                }}
                className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer"
              >
                Enregistrer & Homologuer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 6 : GESTION DES DÉPARTS À LA RETRAITE & RECRUTEMENTS DE REMPLACEMENT */}
      {activeTab === 'DEPARTS_RETRAITE' && (
        <div className="space-y-6">
          {/* Header statistique retraites */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Départs Prévisionnels</p>
                <p className="text-2xl font-black text-slate-800">{retraites.length}</p>
                <p className="text-[11px] text-rose-600 font-semibold mt-0.5">Campagne 2026 - 2027</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Dossiers MEF Liquidés</p>
                <p className="text-2xl font-black text-slate-800">
                  {retraites.filter(r => r.statutDossier === 'LIQUIDE_MEF').length}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Bordereaux DGTCP reçus</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Postes à Remplacer</p>
                <p className="text-2xl font-black text-slate-800">
                  {retraites.filter(r => r.planRemplacement.statutRemplacement !== 'A_PLANIFIER').length} / {retraites.length}
                </p>
                <p className="text-[11px] text-blue-600 font-semibold mt-0.5">Plans remplacement calés</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Masse Pensions Estimée</p>
                <p className="text-xl font-black text-slate-800">
                  {(retraites.reduce((acc, r) => acc + r.montantPensionEstimeeFcfa, 0) / 1000).toLocaleString('fr-FR')} k FCFA
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">Mensuel prévisionnel</p>
              </div>
            </div>
          </div>

          {/* Liste prévisionnelle et gestion des dossiers de liquidation */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-rose-600" />
                  Listes Prévisionnelles & Liquidation des Pensions de Retraite
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enseignants et personnels atteignant la limite d'âge statutaire (60 ans) ou l'ancienneté requise (Loi N° 2007-26).
                </p>
              </div>

              {/* Filtres et recherche */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchRetraite}
                    onChange={e => setSearchRetraite(e.target.value)}
                    placeholder="Matricule, nom, structure..."
                    className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 w-52"
                  />
                </div>

                <select
                  value={filterStatutRetraite}
                  onChange={e => setFilterStatutRetraite(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="TOUS">Tous les statuts de dossier</option>
                  <option value="PREVISIONNEL">Prévisionnel</option>
                  <option value="DOSSIER_CONSTITUE">Dossier Constitué</option>
                  <option value="TRANSMIS_MIN_FINANCES">Transmis au Min. Finances</option>
                  <option value="LIQUIDE_MEF">Liquidé par le MEF</option>
                </select>
              </div>
            </div>

            {/* Table des départs */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Agent & Matricule</th>
                    <th className="p-3">Corps & Spécialité</th>
                    <th className="p-3">Structure & Région</th>
                    <th className="p-3 text-center">Âge / Ancienneté</th>
                    <th className="p-3">Date Prévue</th>
                    <th className="p-3 text-right">Pension Estimée</th>
                    <th className="p-3 text-center">Statut Dossier MEF</th>
                    <th className="p-3">Plan Remplacement</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {retraites
                    .filter(r => {
                      if (filterStatutRetraite !== 'TOUS' && r.statutDossier !== filterStatutRetraite) return false;
                      if (!searchRetraite) return true;
                      const q = searchRetraite.toLowerCase();
                      return (
                        r.nomComplet.toLowerCase().includes(q) ||
                        r.matricule.toLowerCase().includes(q) ||
                        r.structureActuelle.toLowerCase().includes(q)
                      );
                    })
                    .map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-semibold text-slate-900">
                          <div>{item.nomComplet}</div>
                          <div className="font-mono text-[11px] text-slate-500">{item.matricule}</div>
                        </td>
                        <td className="p-3">
                          <span className="font-medium text-slate-800">{item.corpsGrade.replace(/_/g, ' ')}</span>
                          <span className="block text-[11px] text-slate-500">{item.specialite}</span>
                        </td>
                        <td className="p-3">
                          <div className="text-slate-800 font-medium">{item.structureActuelle}</div>
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600">
                            {item.region}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <div className="font-bold text-slate-800">{item.ageRevolu} ans</div>
                          <div className="text-[11px] text-slate-500">{item.anneesServiceEffectives} ans service</div>
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-slate-800">{item.datePrevueDepart}</span>
                          <span className="block text-[10px] text-slate-400">
                            {item.motifDepart === 'LIMITE_AGE_60' ? 'Limite 60 ans' : '30 ans service'}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">
                          {item.montantPensionEstimeeFcfa.toLocaleString('fr-FR')} FCFA
                        </td>
                        <td className="p-3 text-center">
                          {item.statutDossier === 'LIQUIDE_MEF' && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              ✓ Liquidé MEF
                            </span>
                          )}
                          {item.statutDossier === 'TRANSMIS_MIN_FINANCES' && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                              Transmis MEF
                            </span>
                          )}
                          {item.statutDossier === 'DOSSIER_CONSTITUE' && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              Dossier Constitué
                            </span>
                          )}
                          {item.statutDossier === 'PREVISIONNEL' && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                              Prévisionnel
                            </span>
                          )}
                          {item.referenceBordereauMEF && (
                            <span className="block text-[9px] font-mono text-slate-500 mt-1">
                              {item.referenceBordereauMEF}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-slate-800 text-[11px]">
                            {item.planRemplacement.statutRemplacement.replace(/_/g, ' ')}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Prise fonction : {item.planRemplacement.dateCiblePriseFonction}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          {item.statutDossier !== 'LIQUIDE_MEF' && item.statutDossier !== 'TRANSMIS_MIN_FINANCES' ? (
                            <button
                              onClick={() => {
                                DRHDataService.genererDossierLiquidationMEF(item.id);
                                setRetraites(DRHDataService.getDepartsRetraite());
                                showToast(`✓ Dossier de liquidation transmis au Ministère des Finances pour ${item.nomComplet} !`);
                              }}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[11px] transition shadow-xs cursor-pointer"
                            >
                              Transmettre MEF
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                showToast(`Export PDF du bordereau de pension ${item.referenceBordereauMEF || item.matricule} en cours...`);
                              }}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-[11px] transition cursor-pointer flex items-center justify-center gap-1 mx-auto"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Fiche MEF
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Planification Prévisionnelle des Recrutements de Remplacement */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  Planification Prévisionnelle des Recrutements de Remplacement (Arbitrage DRH / Finances)
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('PREDICTION_RECRUTEMENT')}
                  className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Ouvrir Simulateur Prédictif (Recharts)</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Pour chaque départ à la retraite, le SIGEA synchronise le besoin avec la programmation du concours d'entrée dans les Écoles Normales d'Instituteurs (ENI) et l'ENS.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-slate-700">Enseignement Fondamental (Primaire)</span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                      142 départs
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Remplacement assuré à 60% par la sortie de promotion des ENI (session juillet 2026) et 40% par redéploiement inter-régional.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-slate-700">Secondaire Scientifique (Maths / Physiques)</span>
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px]">
                      48 départs (Tension)
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Recrutement spécial sur titre pour les diplômés universitaires de niveau Master avec formation pédagogique accélérée.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-slate-700">Corps d'Inspection & Encadrement</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px]">
                      18 départs
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Pourvu par concours professionnel d'Inspecteurs de l'Éducation Nationale (IEN) et Conseillers Pédagogiques (CP).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 7 : PRÉDICTION DES BESOINS EN RECRUTEMENT (RECHARTS : RETRAITES + MOBILITÉ CARRIÈRE) */}
      {activeTab === 'PREDICTION_RECRUTEMENT' && (
        <DrhRecruitmentPredictionPanel
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
          onOpenRetraitesTab={() => setActiveTab('DEPARTS_RETRAITE')}
          onShowToast={showToast}
        />
      )}

      {/* ONGLET 8 : PARCOURS DE MOBILITÉ INTER-DREN (SANKEY) */}
      {activeTab === 'SANKEY_MOBILITE' && (
        <DrhMobilitySankeyPanel
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
          onOpenPredictionTab={() => setActiveTab('PREDICTION_RECRUTEMENT')}
          onOpenMouvementsTab={() => setActiveTab('MOUVEMENTS')}
          onShowToast={showToast}
        />
      )}
    </div>
  );
};
