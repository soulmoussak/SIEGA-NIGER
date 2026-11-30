import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Calendar,
  BarChart3,
  TrendingUp,
  FileText,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Download,
  Award,
  Layers,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  DESDataService,
  CurriculumNational,
  SuiviTempsApprentissageRegion,
  RapportPerformanceCycle,
  CycleEnseignement
} from '../../../services/desDataService';

interface ModuleDESCompletProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleDESComplet: React.FC<ModuleDESCompletProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'CURRICULA' | 'CALENDRIER' | 'PERFORMANCES' | 'SYNTHESE'>('CURRICULA');
  const [statistiques, setStatistiques] = useState(DESDataService.getStatistiquesSynthese());
  const [curricula, setCurricula] = useState<CurriculumNational[]>([]);
  const [tempsApprentissage, setTempsApprentissage] = useState<SuiviTempsApprentissageRegion[]>([]);
  const [rapportsPerformance, setRapportsPerformance] = useState<RapportPerformanceCycle[]>([]);

  // Filtres
  const [cycleFilter, setCycleFilter] = useState<string>('TOUS');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showCurriculumModal, setShowCurriculumModal] = useState(false);
  const [showAjustementTempsModal, setShowAjustementTempsModal] = useState<SuiviTempsApprentissageRegion | null>(null);
  const [showFormulairePerformance, setShowFormulairePerformance] = useState(false);

  // Formulaire Nouveau Curriculum
  const [formCurriculum, setFormCurriculum] = useState({
    cycle: 'PRIMAIRE' as CycleEnseignement,
    niveauClasse: 'CI à CM2',
    discipline: '',
    volumeHoraireHebdo: 5,
    volumeHoraireAnnuel: 150,
    socleCompetencesStr: '',
    manuelOfficielHomologue: 'Collection Nationale INDRAP / MEN',
    statutReformeAPC: 'DEPLOYE_INTEGRAL' as CurriculumNational['statutReformeAPC'],
    dateHomologationINDRAP: new Date().toISOString().substring(0, 10),
    objectifsPedagogiques: '',
    coefficientExamen: 3
  });

  // Formulaire Rapport de Performance
  const [formPerformance, setFormPerformance] = useState({
    cycle: 'COLLEGE' as CycleEnseignement,
    anneeScolaire: '2025-2026',
    trimestre: 2 as 1 | 2 | 3 | 'ANNUEL',
    region: 'Niamey',
    departement: 'Niamey I',
    etablissementOuCirconscription: '',
    effectifTotalEvalues: 450,
    effectifFillesEvaluees: 225,
    tauxReussiteGlobal: 72.5,
    tauxReussiteFilles: 71.0,
    tauxAbandon: 2.5,
    tauxRedoublement: 6.8,
    tauxTransitionCycleSuperieur: 68.0,
    moyenneFrançais: 11.5,
    moyenneMathematiques: 11.0,
    moyenneSciences: 12.0,
    observationsPedagogiques: 'Progression positive suite aux devoirs surveillés communs.',
    recommandationsPrioritaires: 'Maintenir les séances de soutien pour les candidats aux examens.'
  });

  // Formulaire Ajustement Temps d'Apprentissage
  const [formAjustement, setFormAjustement] = useState({
    heuresPerdues: 0,
    motif: '',
    coursRattrapage: 0
  });

  const rechargerDonnees = () => {
    setStatistiques(DESDataService.getStatistiquesSynthese());
    setCurricula(DESDataService.getCurricula());
    setTempsApprentissage(DESDataService.getTempsApprentissage());
    setRapportsPerformance(DESDataService.getRapportsPerformance());
  };

  useEffect(() => {
    rechargerDonnees();
    const unsub = DESDataService.subscribe(() => {
      rechargerDonnees();
    });
    return () => unsub();
  }, []);

  // Sync sous-modules
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('curricula') || activeSubModule.includes('programme')) {
      setActiveTab('CURRICULA');
    } else if (activeSubModule.includes('calendrier') || activeSubModule.includes('900')) {
      setActiveTab('CALENDRIER');
    } else if (activeSubModule.includes('performance') || activeSubModule.includes('saisie')) {
      setActiveTab('PERFORMANCES');
    } else if (activeSubModule.includes('synthese') || activeSubModule.includes('tdb')) {
      setActiveTab('SYNTHESE');
    }
  }, [activeSubModule]);

  const afficherToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Curricula filtrés
  const curriculaFiltres = useMemo(() => {
    return curricula.filter(c => {
      const matchCycle = cycleFilter === 'TOUS' || c.cycle === cycleFilter;
      const matchSearch =
        searchTerm === '' ||
        c.discipline.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.manuelOfficielHomologue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.codeCurriculum.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCycle && matchSearch;
    });
  }, [curricula, cycleFilter, searchTerm]);

  // Actions
  const handleAjouterCurriculum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCurriculum.discipline.trim()) return;

    const socle = formCurriculum.socleCompetencesStr
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    DESDataService.ajouterCurriculum(
      {
        cycle: formCurriculum.cycle,
        niveauClasse: formCurriculum.niveauClasse,
        discipline: formCurriculum.discipline,
        volumeHoraireHebdo: formCurriculum.volumeHoraireHebdo,
        volumeHoraireAnnuel: formCurriculum.volumeHoraireAnnuel,
        socleCompetences: socle.length > 0 ? socle : ['Compétences socles conformes APC'],
        manuelOfficielHomologue: formCurriculum.manuelOfficielHomologue,
        statutReformeAPC: formCurriculum.statutReformeAPC,
        dateHomologationINDRAP: formCurriculum.dateHomologationINDRAP,
        objectifsPedagogiques: formCurriculum.objectifsPedagogiques || 'Programme officiel national INDRAP',
        coefficientExamen: formCurriculum.coefficientExamen
      },
      currentUser.nom
    );

    setShowCurriculumModal(false);
    setFormCurriculum({ ...formCurriculum, discipline: '', socleCompetencesStr: '' });
    afficherToast(`Curriculum national '${formCurriculum.discipline}' homologué avec succès.`);
  };

  const handleSoumettrePerformance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPerformance.etablissementOuCirconscription.trim()) return;

    const ipg = formPerformance.effectifTotalEvalues > 0
      ? Number((formPerformance.effectifFillesEvaluees / (formPerformance.effectifTotalEvalues - formPerformance.effectifFillesEvaluees || 1)).toFixed(2))
      : 1.0;

    DESDataService.soumettreRapportPerformance(
      {
        ...formPerformance,
        indicePariteGenre: ipg,
        auteurLogin: `${currentUser.nom} (${currentUser.role})`
      },
      currentUser.nom
    );

    setShowFormulairePerformance(false);
    afficherToast(`Rapport de performance pour ${formPerformance.etablissementOuCirconscription} validé et archivé.`);
  };

  const handleAjusterTemps = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAjustementTempsModal) return;

    DESDataService.ajusterTempsApprentissage(
      showAjustementTempsModal.id,
      formAjustement.heuresPerdues,
      formAjustement.motif,
      formAjustement.coursRattrapage,
      currentUser.nom
    );

    setShowAjustementTempsModal(null);
    afficherToast(`Ajustement du volume d'apprentissage pour ${showAjustementTempsModal.region} enregistré.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-blue-500 flex items-center space-x-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* HEADER OFFICIEL */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-blue-200 text-xs font-semibold tracking-wider uppercase mb-1">
              <span className="bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-400/30">
                RÉPUBLIQUE DU NIGER • MEN
              </span>
              <span>Décret N° 2021-349/PRN/MEN Art. 14-15 • Homologation INDRAP</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold flex items-center gap-3">
              <GraduationCap className="w-8 h-8 text-amber-300" />
              Direction de l'Enseignement et de la Scolarité (DES)
            </h1>
            <p className="text-blue-100 text-sm mt-1 max-w-2xl">
              Pilotage des curricula nationaux, suivi du calendrier scolaire officiel (respect des 900 heures réglementaires annuelles) et collecte des rapports de performance académique par cycle d'enseignement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowFormulairePerformance(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg border border-emerald-300/30 flex items-center space-x-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Saisir Rapport Performance</span>
            </button>
            <button
              onClick={() => setShowCurriculumModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow transition cursor-pointer flex items-center space-x-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Homologuer Curriculum</span>
            </button>
          </div>
        </div>

        {/* BAROMÈTRE SYNTHÉTIQUE DES */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-blue-800/60">
          <div className="bg-blue-950/40 rounded-xl p-3 border border-blue-700/40">
            <span className="text-xs text-blue-300 block">Curricula Homologués</span>
            <span className="text-xl font-black text-white">{statistiques.totalCurriculaHomologues}</span>
            <span className="text-[11px] text-blue-200 block mt-0.5">{statistiques.curriculaAPCDeployes} déployés APC</span>
          </div>
          <div className="bg-blue-950/40 rounded-xl p-3 border border-blue-700/40">
            <span className="text-xs text-blue-300 block">Temps Moyen Réalisé</span>
            <span className="text-xl font-black text-amber-300">{statistiques.moyenneNationaleHeuresEffectives}h</span>
            <span className="text-[11px] text-blue-200 block mt-0.5">{statistiques.pourcentageObjectif900h}% de la norme 900h</span>
          </div>
          <div className="bg-blue-950/40 rounded-xl p-3 border border-blue-700/40">
            <span className="text-xs text-blue-300 block">Régions Conformes 900h</span>
            <span className="text-xl font-black text-emerald-300">{statistiques.regionsConformes900h} / 8</span>
            <span className="text-[11px] text-blue-200 block mt-0.5">{statistiques.regionsCritiques} en déficit</span>
          </div>
          <div className="bg-blue-950/40 rounded-xl p-3 border border-blue-700/40">
            <span className="text-xs text-blue-300 block">Rapports Enregistrés</span>
            <span className="text-xl font-black text-white">{statistiques.totalRapportsPerformance}</span>
            <span className="text-[11px] text-blue-200 block mt-0.5">par cycle & circo</span>
          </div>
          <div className="bg-blue-950/40 rounded-xl p-3 border border-blue-700/40">
            <span className="text-xs text-blue-300 block">Taux de Réussite Moyen</span>
            <span className="text-xl font-black text-emerald-300">{statistiques.moyenneNationaleTauxReussite}%</span>
            <span className="text-[11px] text-blue-200 block mt-0.5">tous cycles confondus</span>
          </div>
          <div className="bg-blue-950/40 rounded-xl p-3 border border-blue-700/40">
            <span className="text-xs text-blue-300 block">Élèves Évalués</span>
            <span className="text-xl font-black text-cyan-300">{statistiques.totalElevesEvalues.toLocaleString()}</span>
            <span className="text-[11px] text-blue-200 block mt-0.5">{statistiques.totalFillesEvaluees.toLocaleString()} filles</span>
          </div>
        </div>
      </div>

      {/* NAVIGATION PAR ONGLETS */}
      <div className="flex flex-wrap border-b border-gray-200 bg-white rounded-t-xl px-4 py-1.5 gap-y-1 shadow-sm ">
        <button
          onClick={() => setActiveTab('CURRICULA')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'CURRICULA'
              ? 'border-blue-600 text-blue-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>1. Curricula Nationaux & Réformes APC</span>
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {curricula.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('CALENDRIER')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'CALENDRIER'
              ? 'border-blue-600 text-blue-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>2. Calendrier Scolaire & Suivi des 900 Heures</span>
          <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            900h
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PERFORMANCES')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'PERFORMANCES'
              ? 'border-blue-600 text-blue-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>3. Rapports de Performance par Cycle</span>
          <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold ml-1.5">
            {rapportsPerformance.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SYNTHESE')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 whitespace-nowrap flex items-center space-x-2 transition ${
            activeTab === 'SYNTHESE'
              ? 'border-blue-600 text-blue-700 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>4. Synthèse & Rapport Annuel 360</span>
        </button>
      </div>

      {/* --- ONGLET 1 : CURRICULA NATIONAUX --- */}
      {activeTab === 'CURRICULA' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher discipline, manuel..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500">Cycle :</span>
                <select
                  value={cycleFilter}
                  onChange={e => setCycleFilter(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="TOUS">Tous les cycles</option>
                  <option value="PRIMAIRE">Primaire</option>
                  <option value="COLLEGE">Collège (1er cycle)</option>
                  <option value="LYCEE">Lycée (2nd cycle)</option>
                  <option value="TECHNIQUE">Technique & Professionnel</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setShowCurriculumModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Programme Homologué</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {curriculaFiltres.map(c => (
              <div
                key={c.id}
                className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:border-blue-300 transition space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {c.cycle} • {c.niveauClasse}
                    </span>
                    <h3 className="font-bold text-gray-900 text-base mt-1">{c.discipline}</h3>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                      c.statutReformeAPC === 'DEPLOYE_INTEGRAL'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.statutReformeAPC === 'DEPLOYE_INTEGRAL' ? 'APC Déployé' : 'En Expérimentation'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                  <div>
                    <span className="text-gray-500 block">Volume horaire :</span>
                    <strong className="text-gray-800">{c.volumeHoraireHebdo}h / semaine ({c.volumeHoraireAnnuel}h/an)</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Coef. Examen :</span>
                    <strong className="text-gray-800">Coefficient {c.coefficientExamen}</strong>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold text-gray-700 block mb-1">Socle de Compétences Attendues :</span>
                  <ul className="text-xs text-gray-600 space-y-1 list-disc pl-4">
                    {c.socleCompetences.map((comp, idx) => (
                      <li key={idx}>{comp}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-xs">
                  <div className="text-gray-500 truncate max-w-[260px]">
                    <strong>Manuel :</strong> {c.manuelOfficielHomologue}
                  </div>
                  <button
                    onClick={() => afficherToast(`Téléchargement du référentiel pédagogique ${c.codeCurriculum}...`)}
                    className="text-blue-600 hover:text-blue-800 font-semibold flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Guide (.PDF)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2 : CALENDRIER SCOLAIRE & SUIVI DES 900 HEURES --- */}
      {activeTab === 'CALENDRIER' && (
        <div className="space-y-6">
          {/* CALENDRIER TRIMESTRIEL OFFICIEL */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-900 text-base mb-1 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Calendrier Scolaire Officiel National 2025-2026
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Fixé par arrêté ministériel conjoint • Découpage en 3 trimestres pour un total de 34 semaines d'enseignement
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DESDataService.CALENDRIER_TRIMESTRES.map(t => (
                <div key={t.numero} className="bg-gradient-to-b from-blue-50/60 to-white p-4 rounded-xl border border-blue-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-extrabold text-blue-900 text-sm">Trimestre {t.numero}</span>
                    <span className="bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 rounded">
                      {t.semainesPedagogiques} sem. • {t.heuresTheoriques}h
                    </span>
                  </div>
                  <div className="text-xs text-gray-700 font-medium mb-2">
                    Du <strong>{t.dateDebut}</strong> au <strong>{t.dateFin}</strong>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1.5 border-t border-blue-100 pt-2">
                    <div><strong>Évaluations :</strong> {t.evaluationsPeriodiques}</div>
                    <div className="text-slate-500 italic"><strong>Congés :</strong> {t.congesAssocies}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TABLEAU RÉGIONAL DU RESPECT DE LA NORME DES 900 HEURES */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="font-bold text-gray-800 text-base">
                  Baromètre Régional du Temps d'Apprentissage (Norme Réglementaire : 900 Heures Annuelles)
                </h3>
                <p className="text-xs text-gray-500">
                  Détection des déficits d'heures et suivi des plans de rattrapage par circonscription
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700 font-semibold text-xs uppercase border-b border-gray-200">
                  <tr>
                    <th className="p-3">Région & Cycle</th>
                    <th className="p-3">Objectif Légal</th>
                    <th className="p-3">Heures Réalisées</th>
                    <th className="p-3">Heures Perdues</th>
                    <th className="p-3">Motif Principal</th>
                    <th className="p-3">Taux Atteinte</th>
                    <th className="p-3">Rattrapage</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {tempsApprentissage.map(item => {
                    const isConforme = item.statutConformite === 'CONFORME_NORME_900H';
                    const isCritique = item.statutConformite === 'DEFICIT_CRITIQUE';

                    return (
                      <tr key={item.id} className="hover:bg-gray-50 transition">
                        <td className="p-3 font-bold text-gray-900">
                          {item.region}
                          <span className="text-xs text-gray-500 font-normal block">{item.cycle}</span>
                        </td>
                        <td className="p-3 font-semibold text-gray-700">{item.heuresTheoriquesPrevu}h</td>
                        <td className="p-3 font-bold text-blue-700">{item.heuresEffectivesRealisees}h</td>
                        <td className="p-3 font-semibold text-rose-600">
                          {item.heuresPerdues > 0 ? `-${item.heuresPerdues}h` : '0h'}
                        </td>
                        <td className="p-3 text-xs text-gray-600 max-w-[200px] truncate">
                          {item.motifsPrincipauxPerte}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  isConforme ? 'bg-emerald-600' : isCritique ? 'bg-rose-600' : 'bg-amber-500'
                                }`}
                                style={{ width: `${Math.min(item.tauxRealisation, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-gray-700">{item.tauxRealisation}%</span>
                          </div>
                        </td>
                        <td className="p-3">
                          {item.planRattrapageActif ? (
                            <span className="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded font-bold border border-emerald-200">
                              +{item.coursRattrapagePlanifies}h prévu
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Aucun</span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              setShowAjustementTempsModal(item);
                              setFormAjustement({
                                heuresPerdues: item.heuresPerdues,
                                motif: item.motifsPrincipauxPerte,
                                coursRattrapage: item.coursRattrapagePlanifies
                              });
                            }}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300 text-xs font-bold px-2.5 py-1.5 rounded-lg transition"
                          >
                            Ajuster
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

      {/* --- ONGLET 3 : RAPPORTS DE PERFORMANCE PAR CYCLE --- */}
      {activeTab === 'PERFORMANCES' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-800 text-base">
                Fiches et Formulaires de Performance par Cycle d'Enseignement
              </h3>
              <p className="text-xs text-gray-500">
                Collecte des résultats trimestriels et annuels (Préscolaire, Primaire, Collège, Lycée, Technique)
              </p>
            </div>
            <button
              onClick={() => setShowFormulairePerformance(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Saisir Nouveau Rapport</span>
            </button>
          </div>

          <div className="space-y-4">
            {rapportsPerformance.map(r => (
              <div
                key={r.id}
                className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:border-blue-300 transition space-y-3"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-2 border-b pb-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-blue-800 text-sm">{r.codeFiche}</span>
                      <span className="bg-blue-100 text-blue-800 text-xs font-extrabold px-2.5 py-0.5 rounded">
                        Cycle {r.cycle}
                      </span>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                        Trimestre {r.trimestre} ({r.anneeScolaire})
                      </span>
                    </div>
                    <h4 className="font-bold text-gray-900 text-base mt-1">
                      {r.etablissementOuCirconscription} ({r.departement}, Région de {r.region})
                    </h4>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-gray-500 block">Taux de réussite global :</span>
                    <span className="text-xl font-black text-emerald-600">{r.tauxReussiteGlobal}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs bg-gray-50 p-3 rounded-lg border border-gray-200">
                  <div>
                    <span className="text-gray-500 block">Effectif évalué :</span>
                    <strong className="text-gray-900">{r.effectifTotalEvalues} ({r.effectifFillesEvaluees} filles)</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Réussite Filles :</span>
                    <strong className="text-blue-700">{r.tauxReussiteFilles}%</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Parité Genre (IPG) :</span>
                    <strong className="text-purple-700">{r.indicePariteGenre}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Moyenne Français :</span>
                    <strong className="text-gray-900">{r.moyenneFrançais} / 20</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Moyenne Maths :</span>
                    <strong className="text-gray-900">{r.moyenneMathematiques} / 20</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Moyenne Sciences :</span>
                    <strong className="text-gray-900">{r.moyenneSciences} / 20</strong>
                  </div>
                </div>

                <div className="text-xs text-gray-700 space-y-1">
                  <div><strong>Observations pédagogiques :</strong> {r.observationsPedagogiques}</div>
                  <div><strong>Recommandations prioritaires :</strong> {r.recommandationsPrioritaires}</div>
                </div>

                <div className="pt-2 border-t flex justify-between items-center text-xs text-gray-500">
                  <span>Signé le {r.dateSoumission} par {r.auteurLogin}</span>
                  <span className="font-mono text-emerald-700 text-[11px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {r.signatureElectronique}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 4 : SYNTHÈSE ANALYTIQUE --- */}
      {activeTab === 'SYNTHESE' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-900 text-lg mb-2">
              Consolidation Nationale des Performances & Qualité des Apprentissages
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              Transmission automatique vers le Registre Central du SIGEA et le Titre V du Rapport Annuel 360
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-200 space-y-3">
                <h4 className="font-bold text-blue-900 text-sm">Normes et Réformes Curriculaires</h4>
                <ul className="text-xs text-gray-700 space-y-2 list-disc pl-4">
                  <li>Taux de couverture du nouveau curriculum APC au primaire : <strong>100%</strong></li>
                  <li>Expérimentation bilingue (langues nationales) : <strong>450 écoles pilotes</strong></li>
                  <li>Manuels scolaires homologués distribués : <strong>1.8 million d'exemplaires</strong></li>
                </ul>
              </div>

              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 space-y-3">
                <h4 className="font-bold text-emerald-900 text-sm">Objectifs ODD 4.1 & Parité Filles</h4>
                <ul className="text-xs text-gray-700 space-y-2 list-disc pl-4">
                  <li>Taux d'achèvement national primaire : <strong>78.4%</strong></li>
                  <li>Taux de transition Primaire -&gt; Collège : <strong>69.2%</strong></li>
                  <li>Indice de parité filles/garçons national : <strong>0.92</strong></li>
                </ul>
              </div>

              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 space-y-3">
                <h4 className="font-bold text-amber-900 text-sm">Priorités d'Action DES pour le Trimestre 3</h4>
                <ul className="text-xs text-gray-700 space-y-2 list-disc pl-4">
                  <li>Organisation des examens blancs harmonisés pour le BEPC et le Baccalauréat.</li>
                  <li>Déploiement des livrets de rattrapage d'heures dans les 3 régions vulnérables.</li>
                  <li>Renforcement des équipements scientifiques pour les séries C et D.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE SAISIE RAPPORT PERFORMANCE --- */}
      {showFormulairePerformance && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" />
                Formulaire Officiel de Saisie des Performances par Cycle
              </h3>
              <button
                onClick={() => setShowFormulairePerformance(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSoumettrePerformance} className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cycle d'Enseignement</label>
                  <select
                    value={formPerformance.cycle}
                    onChange={e => setFormPerformance({ ...formPerformance, cycle: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="PRIMAIRE">Primaire Élémentaire</option>
                    <option value="COLLEGE">Collège (1er cycle)</option>
                    <option value="LYCEE">Lycée (2nd cycle)</option>
                    <option value="TECHNIQUE">Technique & Professionnel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Trimestre</label>
                  <select
                    value={formPerformance.trimestre}
                    onChange={e => setFormPerformance({ ...formPerformance, trimestre: parseInt(e.target.value) as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value={1}>1er Trimestre</option>
                    <option value={2}>2ème Trimestre</option>
                    <option value={3}>3ème Trimestre</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Région</label>
                  <select
                    value={formPerformance.region}
                    onChange={e => setFormPerformance({ ...formPerformance, region: e.target.value })}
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
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Établissement ou Circonscription</label>
                <input
                  type="text"
                  value={formPerformance.etablissementOuCirconscription}
                  onChange={e => setFormPerformance({ ...formPerformance, etablissementOuCirconscription: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  placeholder="Ex: CEG Ouallam Centre ou IEP Niamey II"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Effectif Total Évalué</label>
                  <input
                    type="number"
                    value={formPerformance.effectifTotalEvalues}
                    onChange={e => setFormPerformance({ ...formPerformance, effectifTotalEvalues: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Dont Filles</label>
                  <input
                    type="number"
                    value={formPerformance.effectifFillesEvaluees}
                    onChange={e => setFormPerformance({ ...formPerformance, effectifFillesEvaluees: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Taux Réussite Global (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formPerformance.tauxReussiteGlobal}
                    onChange={e => setFormPerformance({ ...formPerformance, tauxReussiteGlobal: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Taux Réussite Filles (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formPerformance.tauxReussiteFilles}
                    onChange={e => setFormPerformance({ ...formPerformance, tauxReussiteFilles: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Taux Abandon (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formPerformance.tauxAbandon}
                    onChange={e => setFormPerformance({ ...formPerformance, tauxAbandon: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Moyenne Français (/20)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formPerformance.moyenneFrançais}
                    onChange={e => setFormPerformance({ ...formPerformance, moyenneFrançais: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Moyenne Maths (/20)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formPerformance.moyenneMathematiques}
                    onChange={e => setFormPerformance({ ...formPerformance, moyenneMathematiques: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Moyenne Sciences (/20)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formPerformance.moyenneSciences}
                    onChange={e => setFormPerformance({ ...formPerformance, moyenneSciences: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Observations Pédagogiques</label>
                <textarea
                  rows={2}
                  value={formPerformance.observationsPedagogiques}
                  onChange={e => setFormPerformance({ ...formPerformance, observationsPedagogiques: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Recommandations Prioritaires</label>
                <textarea
                  rows={2}
                  value={formPerformance.recommandationsPrioritaires}
                  onChange={e => setFormPerformance({ ...formPerformance, recommandationsPrioritaires: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowFormulairePerformance(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow"
                >
                  Valider et Signer (WORM)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE AJOUT NOUVEAU CURRICULUM --- */}
      {showCurriculumModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-blue-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Homologation d'un Nouveau Curriculum National
              </h3>
              <button
                onClick={() => setShowCurriculumModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAjouterCurriculum} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cycle</label>
                  <select
                    value={formCurriculum.cycle}
                    onChange={e => setFormCurriculum({ ...formCurriculum, cycle: e.target.value as any })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="PRIMAIRE">Primaire</option>
                    <option value="COLLEGE">Collège (1er cycle)</option>
                    <option value="LYCEE">Lycée (2nd cycle)</option>
                    <option value="TECHNIQUE">Technique</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Niveau / Classes</label>
                  <input
                    type="text"
                    value={formCurriculum.niveauClasse}
                    onChange={e => setFormCurriculum({ ...formCurriculum, niveauClasse: e.target.value })}
                    className="w-full border rounded-lg p-2"
                    placeholder="Ex: CI-CM2, 6ème-3ème, Terminale..."
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Intitulé de la Discipline</label>
                <input
                  type="text"
                  value={formCurriculum.discipline}
                  onChange={e => setFormCurriculum({ ...formCurriculum, discipline: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  placeholder="Ex: Éducation Civique, Informatique & Codage..."
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Heures / Semaine</label>
                  <input
                    type="number"
                    value={formCurriculum.volumeHoraireHebdo}
                    onChange={e => setFormCurriculum({ ...formCurriculum, volumeHoraireHebdo: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Total Annuel (h)</label>
                  <input
                    type="number"
                    value={formCurriculum.volumeHoraireAnnuel}
                    onChange={e => setFormCurriculum({ ...formCurriculum, volumeHoraireAnnuel: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Coef. Examen</label>
                  <input
                    type="number"
                    value={formCurriculum.coefficientExamen}
                    onChange={e => setFormCurriculum({ ...formCurriculum, coefficientExamen: parseInt(e.target.value) || 1 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Manuel Officiel Homologué</label>
                <input
                  type="text"
                  value={formCurriculum.manuelOfficielHomologue}
                  onChange={e => setFormCurriculum({ ...formCurriculum, manuelOfficielHomologue: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Socle de Compétences Attendues (1 par ligne)
                </label>
                <textarea
                  rows={3}
                  value={formCurriculum.socleCompetencesStr}
                  onChange={e => setFormCurriculum({ ...formCurriculum, socleCompetencesStr: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  placeholder="Compétence 1&#10;Compétence 2"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowCurriculumModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow"
                >
                  Homologuer Programme (INDRAP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE AJUSTEMENT TEMPS D'APPRENTISSAGE --- */}
      {showAjustementTempsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-gray-900">
                Ajustement du Volume Horaire : Région de {showAjustementTempsModal.region}
              </h3>
              <button
                onClick={() => setShowAjustementTempsModal(null)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAjusterTemps} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Heures Perdues</label>
                  <input
                    type="number"
                    value={formAjustement.heuresPerdues}
                    onChange={e => setFormAjustement({ ...formAjustement, heuresPerdues: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cours de Rattrapage Prévus</label>
                  <input
                    type="number"
                    value={formAjustement.coursRattrapage}
                    onChange={e => setFormAjustement({ ...formAjustement, coursRattrapage: parseInt(e.target.value) || 0 })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Motif officiel du déficit horaire</label>
                <textarea
                  rows={3}
                  value={formAjustement.motif}
                  onChange={e => setFormAjustement({ ...formAjustement, motif: e.target.value })}
                  className="w-full border rounded-lg p-2"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAjustementTempsModal(null)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow"
                >
                  Enregistrer l'Ajustement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
