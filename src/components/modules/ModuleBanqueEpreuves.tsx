import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  FileText,
  Award,
  Sparkles,
  Download,
  Printer,
  FileDown,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Layers,
  GraduationCap,
  Building2,
  Share2,
  Eye,
  Check,
  X,
  PlusCircle,
  HelpCircle,
  ShieldCheck,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  EpreuveHomologuee,
  FichePedagogiqueCaped,
  CycleEpreuve,
  DifficulteEpreuve,
  EPREUVES_HOMOLOGUEES_INITIAL,
  FICHES_PEDAGOGIQUES_CAPED_INITIAL
} from '../../data/banqueEpreuvesData';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';

interface ModuleBanqueEpreuvesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleBanqueEpreuves: React.FC<ModuleBanqueEpreuvesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne
  const [activeTab, setActiveTab] = useState<
    'REPERTOIRE' | 'VISUALISATEUR' | 'FICHES_CAPED' | 'GENERATEUR'
  >('REPERTOIRE');

  // État des épreuves
  const [epreuves, setEpreuves] = useState<EpreuveHomologuee[]>(EPREUVES_HOMOLOGUEES_INITIAL);
  const [fichesCaped, setFichesCaped] = useState<FichePedagogiqueCaped[]>(FICHES_PEDAGOGIQUES_CAPED_INITIAL);
  const [selectedEpreuveId, setSelectedEpreuveId] = useState<string>(EPREUVES_HOMOLOGUEES_INITIAL[0].id);

  // Filtres
  const [cycleFiltre, setCycleFiltre] = useState<string>('TOUS');
  const [matiereFiltre, setMatiereFiltre] = useState<string>('TOUTES');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modale de soumission d'une nouvelle épreuve
  const [isDepotModalOpen, setIsDepotModalOpen] = useState<boolean>(false);
  const [newEpreuveForm, setNewEpreuveForm] = useState({
    titre: '',
    cycle: 'PRIMAIRE' as CycleEpreuve,
    classeNiveau: 'CM2',
    matiere: 'Mathématiques',
    dureeMinutes: 60,
    coefficient: 3,
    difficulte: 'INTERMEDIAIRE' as DifficulteEpreuve,
    regionOrigine: 'Tillabéri',
    resumeContenu: ''
  });

  // Générateur d'épreuve sur mesure
  const [generateurCycle, setGenerateurCycle] = useState<string>('PRIMAIRE');
  const [generateurClasse, setGenerateurClasse] = useState<string>('CM2');
  const [generateurMatiere, setGenerateurMatiere] = useState<string>('Mathématiques');
  const [generateurDuree, setGenerateurDuree] = useState<number>(60);
  const [generateurCoefficient, setGenerateurCoefficient] = useState<number>(3);
  const [generateurBaremeTotal, setGenerateurBaremeTotal] = useState<number>(20);
  const [isEpreuveGeneree, setIsEpreuveGeneree] = useState<boolean>(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronisation avec subModule de la Sidebar si fourni
  React.useEffect(() => {
    if (activeSubModule === 'banq_repertoire') setActiveTab('REPERTOIRE');
    else if (activeSubModule === 'banq_visualisateur') setActiveTab('VISUALISATEUR');
    else if (activeSubModule === 'banq_fiches') setActiveTab('FICHES_CAPED');
    else if (activeSubModule === 'banq_generateur') setActiveTab('GENERATEUR');
  }, [activeSubModule]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Épreuve sélectionnée pour la consultation détaillée
  const currentEpreuve = useMemo(() => {
    return epreuves.find((e) => e.id === selectedEpreuveId) || epreuves[0];
  }, [epreuves, selectedEpreuveId]);

  // Épreuves filtrées
  const filteredEpreuves = useMemo(() => {
    return epreuves.filter((e) => {
      const matchCycle = cycleFiltre === 'TOUS' || e.cycle === cycleFiltre;
      const matchMatiere = matiereFiltre === 'TOUTES' || e.matiere === matiereFiltre;
      const matchSearch =
        e.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.resumeContenu.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.codeEpreuve.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCycle && matchMatiere && matchSearch;
    });
  }, [epreuves, cycleFiltre, matiereFiltre, searchTerm]);

  // Dépôt d'une épreuve
  const handleSoumettreEpreuve = async (e: React.FormEvent) => {
    e.preventDefault();
    const nouvelleEpreuve: EpreuveHomologuee = {
      id: `EPR-2026-${String(epreuves.length + 1).padStart(3, '0')}`,
      codeEpreuve: `EPR-${newEpreuveForm.classeNiveau}-${newEpreuveForm.matiere.slice(0, 3).toUpperCase()}-2026`,
      titre: newEpreuveForm.titre,
      cycle: newEpreuveForm.cycle,
      classeNiveau: newEpreuveForm.classeNiveau,
      matiere: newEpreuveForm.matiere,
      type: 'DEVOIR_SURVEILLE',
      anneeSession: 'Session 2026',
      dureeMinutes: Number(newEpreuveForm.dureeMinutes),
      coefficient: Number(newEpreuveForm.coefficient),
      difficulte: newEpreuveForm.difficulte,
      regionOrigine: newEpreuveForm.regionOrigine,
      inspectionOuEtablissement: 'Cellule d\'Animation CAPED',
      auteurOuCommission: currentUser.nom,
      statutValidation: 'VALIDE_INSPECTION_ICEP',
      totalPoints: 20,
      resumeContenu: newEpreuveForm.resumeContenu,
      questions: [
        {
          id: 'Q-01',
          enonce: 'Exercice 1 : Évaluation des connaissances fondamentales du programme.',
          baremePoints: 8,
          competenceVisee: 'Restitution organisée des savoirs',
          elementsReponse: 'Critères de rigueur selon les consignes officielles.'
        },
        {
          id: 'Q-02',
          enonce: 'Exercice 2 : Situation problème contextualisée au Niger.',
          baremePoints: 12,
          competenceVisee: 'Compétence de transfert et résolution méthodique',
          elementsReponse: 'Raisonnement structuré et précision des unités.'
        }
      ],
      baremeDetaille: 'Notation officielle sur 20 points.',
      conseilsJury: 'Vérifier la présentation et la lisibilité de la copie.',
      telechargementsCount: 1,
      dateMiseEnLigne: new Date().toISOString().split('T')[0]
    };

    setEpreuves([nouvelleEpreuve, ...epreuves]);
    setIsDepotModalOpen(false);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DEPOT_EPREUVE_BANQUE_NATIONALE',
      entite: 'BANQUE_EPREUVES',
      entiteId: nouvelleEpreuve.codeEpreuve,
      donneesApres: JSON.stringify({
        titre: nouvelleEpreuve.titre,
        classe: nouvelleEpreuve.classeNiveau,
        matiere: nouvelleEpreuve.matiere
      })
    });

    showToast(`Épreuve homologuée ${nouvelleEpreuve.codeEpreuve} déposée avec succès.`);
  };

  // Export PDF officiel de l'épreuve
  const handleExportEpreuvePdf = (epreuve: EpreuveHomologuee) => {
    try {
      const columns = [
        { header: 'N° QUESTION', key: 'numero' },
        { header: 'ÉNONCÉ DE L\'EXERCICE', key: 'enonce' },
        { header: 'COMPÉTENCE ÉVALUÉE', key: 'competence' },
        { header: 'BARÈME POINTS', key: 'bareme' }
      ];
      const data = epreuve.questions.map((q, i) => ({
        numero: `Question ${i + 1}`,
        enonce: q.enonce,
        competence: q.competenceVisee,
        bareme: `${q.baremePoints} pts`
      }));

      const metrics = [
        { label: 'Discipline', value: epreuve.matiere, sublabel: epreuve.classeNiveau },
        { label: 'Durée Épreuve', value: `${epreuve.dureeMinutes} minutes`, sublabel: `Coeff. ${epreuve.coefficient}` },
        { label: 'Note Maximale', value: `${epreuve.totalPoints} / 20`, sublabel: 'Barème standard' },
        { label: 'Origine Homologation', value: epreuve.regionOrigine, sublabel: epreuve.statutValidation.replace(/_/g, ' ') }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'ÉPREUVE OFFICIELLE D\'EXAMEN • RÉPUBLIQUE DU NIGER',
        subtitle: `${epreuve.titre} (${epreuve.anneeSession})`,
        category: 'MINISTÈRE DE L\'ÉDUCATION NATIONALE • DIRECTION DES EXAMENS ET CONCOURS (DEXCO)',
        referenceCode: epreuve.codeEpreuve,
        columns,
        data,
        metrics,
        filename: `${epreuve.codeEpreuve}_Sujet_Officiel.pdf`
      });

      showToast(`Épreuve ${epreuve.codeEpreuve} exportée au format PDF officiel d'impression.`);
    } catch (e) {
      console.error(e);
      showToast('Erreur lors de la génération du document PDF.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl bg-indigo-900 border border-indigo-500 text-white text-sm font-medium animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-indigo-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* En-tête du Module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border bg-gradient-to-r from-indigo-950/40 via-slate-900 to-purple-950/30 border-indigo-500/30 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Ressources Didactiques & Examens
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Curriculum National • DEXCO / INDAP
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-indigo-400" />
            Banque Nationale d'Épreuves Mutualisées & Ressources CAPED
          </h1>
          <p className="text-slate-300 text-sm max-w-3xl mt-1">
            Répertoire centralisé d'épreuves d'examens blancs (CEP, BEPC, BAC), fiches pédagogiques homologuées par l'inspection,
            corrigés types officiels et générateur d'épreuves personnalisées avec en-tête républicain.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsDepotModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            Déposer une Épreuve CAPED
          </button>
          <button
            onClick={() => handleExportEpreuvePdf(currentEpreuve)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 shadow transition-all"
          >
            <FileDown className="w-4 h-4 text-indigo-400" />
            Imprimer Sujet Actif PDF
          </button>
        </div>
      </div>

      {/* Barre d'onglets interne */}
      <div className="flex flex-wrap border-b border-slate-700/80 gap-2 pb-1">
        <button
          onClick={() => setActiveTab('REPERTOIRE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'REPERTOIRE'
              ? 'bg-slate-800 text-indigo-400 border-b-2 border-indigo-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <FileText className="w-4 h-4" />
          1. Répertoire des Épreuves Homologuées ({epreuves.length})
        </button>

        <button
          onClick={() => setActiveTab('VISUALISATEUR')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'VISUALISATEUR'
              ? 'bg-slate-800 text-indigo-400 border-b-2 border-indigo-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Eye className="w-4 h-4 text-emerald-400" />
          2. Sujet Complet & Corrigé Type
        </button>

        <button
          onClick={() => setActiveTab('FICHES_CAPED')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'FICHES_CAPED'
              ? 'bg-slate-800 text-indigo-400 border-b-2 border-indigo-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Layers className="w-4 h-4 text-amber-400" />
          3. Fiches Pédagogiques Maîtres (CAPED)
        </button>

        <button
          onClick={() => setActiveTab('GENERATEUR')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'GENERATEUR'
              ? 'bg-slate-800 text-indigo-400 border-b-2 border-indigo-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400" />
          4. Générateur d'Épreuves Personnalisées
        </button>
      </div>

      {/* CONTENU ONGLET 1 : REPERTOIRE DES EPREUVES */}
      {activeTab === 'REPERTOIRE' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-slate-900/60 border-slate-700/60">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par titre, code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white w-64"
                />
              </div>

              <select
                value={cycleFiltre}
                onChange={(e) => setCycleFiltre(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white font-bold"
              >
                <option value="TOUS">Tous les Cycles</option>
                <option value="PRIMAIRE">Primaire (CI - CM2)</option>
                <option value="COLLEGE">Collège (6ème - 3ème)</option>
                <option value="LYCEE">Lycée (2nde - Terminale)</option>
              </select>

              <select
                value={matiereFiltre}
                onChange={(e) => setMatiereFiltre(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white font-bold"
              >
                <option value="TOUTES">Toutes les Matières</option>
                <option value="Mathématiques">Mathématiques</option>
                <option value="Français">Français</option>
                <option value="Sciences Physiques & Chimie">Sciences Physiques & Chimie</option>
              </select>
            </div>

            <div className="text-xs text-slate-400">
              <span className="font-bold text-white">{filteredEpreuves.length}</span> épreuves homologuées trouvées
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredEpreuves.map((epr) => (
              <div
                key={epr.id}
                onClick={() => {
                  setSelectedEpreuveId(epr.id);
                  setActiveTab('VISUALISATEUR');
                }}
                className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 hover:bg-slate-800/80 hover:border-indigo-500 cursor-pointer transition-all flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold">{epr.codeEpreuve}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                      {epr.classeNiveau}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white line-clamp-2 leading-snug">{epr.titre}</h4>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{epr.resumeContenu}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Durée : <strong className="text-white">{epr.dureeMinutes} min</strong></span>
                    <span>Coeff. : <strong className="text-white">{epr.coefficient}</strong></span>
                    <span>Région : <strong className="text-indigo-300">{epr.regionOrigine}</strong></span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Download className="w-3 h-3" /> {epr.telechargementsCount} téléchargements
                    </span>
                    <span className="text-xs font-bold text-indigo-400 flex items-center gap-1">
                      Voir le sujet <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : VISUALISATEUR SUJET ET CORRIGE */}
      {activeTab === 'VISUALISATEUR' && (
        <div className="space-y-6">
          {/* Fiche récapitulative de l'épreuve */}
          <div className="p-5 rounded-xl border border-indigo-500/30 bg-slate-900/80 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-indigo-400 font-bold">{currentEpreuve.codeEpreuve}</span>
              <h2 className="text-lg font-bold text-white mt-1">{currentEpreuve.titre}</h2>
              <div className="text-xs text-slate-400 mt-1">
                Discipline : <strong className="text-white">{currentEpreuve.matiere}</strong> • Niveau :{' '}
                <strong className="text-white">{currentEpreuve.classeNiveau}</strong> • Durée :{' '}
                <strong className="text-white">{currentEpreuve.dureeMinutes} min</strong> • Coefficient :{' '}
                <strong className="text-white">{currentEpreuve.coefficient}</strong> • Région :{' '}
                <strong className="text-indigo-300">{currentEpreuve.regionOrigine}</strong>
              </div>
            </div>

            <button
              onClick={() => handleExportEpreuvePdf(currentEpreuve)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg flex items-center gap-2"
            >
              <FileDown className="w-4 h-4" />
              Télécharger l'Épreuve PDF Certifiée
            </button>
          </div>

          {/* Corps de l'épreuve & Questions */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Contenu Intégral du Sujet d'Examen :
            </h3>

            {currentEpreuve.questions.map((q, idx) => (
              <div key={q.id} className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    Partie / Exercice {idx + 1}
                  </span>
                  <span className="px-2.5 py-0.5 rounded text-xs font-black bg-indigo-950 text-indigo-300 border border-indigo-700">
                    Barème : {q.baremePoints} points
                  </span>
                </div>

                <div className="text-xs text-white leading-relaxed font-sans">{q.enonce}</div>

                <div className="text-[11px] text-slate-400 flex items-center gap-2 border-t border-slate-800 pt-2">
                  <span className="font-semibold text-slate-500">Compétence ciblée :</span>
                  <span>{q.competenceVisee}</span>
                </div>

                {/* Éléments de réponse / Corrigé type */}
                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-200">
                  <span className="font-bold text-emerald-300">Éléments du Corrigé Type : </span>
                  {q.elementsReponse}
                </div>
              </div>
            ))}
          </div>

          {/* Conseils du jury */}
          {currentEpreuve.conseilsJury && (
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20 text-xs text-slate-300">
              <span className="font-bold text-amber-300">Instructions et Conseils du Jury d'Examen : </span>
              {currentEpreuve.conseilsJury}
            </div>
          )}
        </div>
      )}

      {/* CONTENU ONGLET 3 : FICHES PEDAGOGIQUES CAPED */}
      {activeTab === 'FICHES_CAPED' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              Fiches Pédagogiques de Préparation de Cours (Standard INDAP / ICEP)
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Modèles de fiches de cours élaborées et validées par les cellules d'animation pédagogique (CAPED).
              Chaque fiche détaille les étapes méthodologiques, les activités du maître et des élèves.
            </p>
          </div>

          <div className="space-y-4">
            {fichesCaped.map((fich) => (
              <div key={fich.id} className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 space-y-4 shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 font-bold">{fich.id}</span>
                    <h4 className="text-base font-bold text-white mt-0.5">{fich.titreLecon}</h4>
                    <div className="text-xs text-slate-400">
                      Discipline : <strong className="text-white">{fich.discipline}</strong> • Niveau :{' '}
                      <strong className="text-white">{fich.classe}</strong> • Durée de séance :{' '}
                      <strong className="text-white">{fich.dureeSeanceMinutes} min</strong>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-700">
                    Homologuée ICEP
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-300">
                    <span className="font-bold text-white block mb-1">Objectifs Pédagogiques Opérationnels :</span>
                    <ul className="list-disc list-inside space-y-1">
                      {fich.objectifsPedagogiques.map((o, i) => (
                        <li key={i}>{o}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-300">
                    <span className="font-bold text-white block mb-1">Matériel Didactique Recommandé :</span>
                    <ul className="list-disc list-inside space-y-1">
                      {fich.materielDidactique.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Déroulement étape par étape */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Déroulement Méthodologique de la Séance :
                  </span>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-800/60 text-slate-300 text-[10px] uppercase">
                        <tr>
                          <th className="p-2.5">Étape</th>
                          <th className="p-2.5">Durée</th>
                          <th className="p-2.5">Activité du Maître</th>
                          <th className="p-2.5">Activité des Élèves</th>
                          <th className="p-2.5">Modalité</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-[11px]">
                        {fich.deroulementEtapes.map((et, i) => (
                          <tr key={i} className="hover:bg-slate-800/40">
                            <td className="p-2.5 font-bold text-white">{et.etape}</td>
                            <td className="p-2.5 font-mono text-amber-300">{et.dureeMin} min</td>
                            <td className="p-2.5 text-slate-300">{et.activiteMaitre}</td>
                            <td className="p-2.5 text-slate-300">{et.activiteEleves}</td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300">
                                {et.modaliteTravail}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800 pt-2.5">
                  <span>Évaluation Formative : <strong className="text-slate-300">{fich.evaluationFormative}</strong></span>
                  <span>Inspecteur Validateur : <strong className="text-indigo-300">{fich.inspecteurValidateur}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : GENERATEUR D'EPREUVE */}
      {activeTab === 'GENERATEUR' && (
        <div className="p-6 rounded-2xl border border-purple-500/30 bg-slate-900/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Générateur d'Épreuves Personnalisées avec Entête Officiel
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Assemblez automatiquement une épreuve harmonisée pour votre école ou secteur à partir du curriculum national du Niger.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Cycle d'Enseignement</label>
              <select
                value={generateurCycle}
                onChange={(e) => setGenerateurCycle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-bold text-xs"
              >
                <option value="PRIMAIRE">Primaire (CI - CM2)</option>
                <option value="COLLEGE">Collège (6ème - 3ème)</option>
                <option value="LYCEE">Lycée (2nde - Tle)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Niveau / Classe</label>
              <input
                type="text"
                value={generateurClasse}
                onChange={(e) => setGenerateurClasse(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-bold text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Discipline</label>
              <input
                type="text"
                value={generateurMatiere}
                onChange={(e) => setGenerateurMatiere(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-bold text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => {
                setIsEpreuveGeneree(true);
                showToast('Épreuve personnalisée générée avec succès prête pour l\'impression PDF.');
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Générer l'Épreuve avec En-tête Officiel
            </button>
          </div>

          {/* Aperçu de l'épreuve générée */}
          {isEpreuveGeneree && (
            <div className="p-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-4 font-mono text-xs shadow-sm">
              <div className="text-center border-b border-slate-200 dark:border-slate-700 pb-4">
                <div className="text-slate-900 dark:text-white font-bold uppercase tracking-wider">RÉPUBLIQUE DU NIGER</div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400">MINISTÈRE DE L'ÉDUCATION NATIONALE</div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400">DIRECTION GÉNÉRALE DES ENSEIGNEMENTS</div>
                <div className="text-sm font-black text-amber-700 dark:text-amber-400 mt-2">
                  COMPOSITION HARMONISÉE DU 2ÈME TRIMESTRE • {generateurClasse}
                </div>
                <div className="text-[11px] text-slate-700 dark:text-slate-300 mt-1">
                  ÉPREUVE DE : {generateurMatiere.toUpperCase()} • DURÉE : {generateurDuree} MINUTES • COEFFICIENT : {generateurCoefficient}
                </div>
              </div>

              <div className="space-y-3 font-sans text-xs text-slate-700 dark:text-slate-300">
                <div className="p-3 rounded bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">Exercice 1 (8 points) :</div>
                  <p>
                    Résolution d'une situation pratique liée aux activités économiques sahéliennes. Calculez les surfaces,
                    périmètres et coûts d'aménagement selon les consignes du sujet.
                  </p>
                </div>

                <div className="p-3 rounded bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">Exercice 2 (12 points) :</div>
                  <p>
                    Problème d'application guidée avec justification méthodique des étapes et respect des unités du système international.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => handleExportEpreuvePdf(currentEpreuve)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Imprimer le Sujet Officiel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODALE : DÉPÔT D'ÉPREUVE */}
      {isDepotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-indigo-300 dark:border-indigo-500/40 bg-white dark:bg-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Dépôt d'une Épreuve Pédagogique CAPED</h3>
              </div>
              <button type="button" onClick={() => setIsDepotModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSoumettreEpreuve} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Titre de l'Épreuve</label>
                <input
                  type="text"
                  value={newEpreuveForm.titre}
                  onChange={(e) => setNewEpreuveForm({ ...newEpreuveForm, titre: e.target.value })}
                  placeholder="Ex: Examen Blanc Régional du BEPC - Épreuve de Sciences Physiques"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Cycle</label>
                  <select
                    value={newEpreuveForm.cycle}
                    onChange={(e) => setNewEpreuveForm({ ...newEpreuveForm, cycle: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="PRIMAIRE">Primaire</option>
                    <option value="COLLEGE">Collège</option>
                    <option value="LYCEE">Lycée</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Niveau / Classe</label>
                  <input
                    type="text"
                    value={newEpreuveForm.classeNiveau}
                    onChange={(e) => setNewEpreuveForm({ ...newEpreuveForm, classeNiveau: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Discipline</label>
                  <input
                    type="text"
                    value={newEpreuveForm.matiere}
                    onChange={(e) => setNewEpreuveForm({ ...newEpreuveForm, matiere: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Région d'Origine</label>
                  <select
                    value={newEpreuveForm.regionOrigine}
                    onChange={(e) => setNewEpreuveForm({ ...newEpreuveForm, regionOrigine: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Niamey">Niamey</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Résumé & Compétences Testées</label>
                <textarea
                  rows={3}
                  value={newEpreuveForm.resumeContenu}
                  onChange={(e) => setNewEpreuveForm({ ...newEpreuveForm, resumeContenu: e.target.value })}
                  placeholder="Notions abordées, compétences du programme..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsDepotModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg font-bold bg-indigo-700 hover:bg-indigo-800 text-white shadow cursor-pointer"
                >
                  Homologuer dans la Banque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
