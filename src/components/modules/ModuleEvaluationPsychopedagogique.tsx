// Module Évaluation Psychopédagogique & Inclusion Scolaire - SIGEA Niger
// Suivi des profils d'apprentissage par les conseillers d'orientation,
// passation de tests psychométriques et génération de Plans d'Accompagnement Personnalisés (PAP / PPRE)

import React, { useState, useMemo } from 'react';
import {
  Brain,
  Sparkles,
  Users,
  GraduationCap,
  FileText,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  PlusCircle,
  Printer,
  Download,
  Clock,
  HeartPulse,
  BookOpen,
  Award,
  Calendar,
  Building2,
  Smile,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  Eye,
  Check,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type ProfilCognitif = 'VISUEL' | 'AUDITIF' | 'KINESTHESIQUE' | 'MIXTE';
export type TypeTestPsycho = 'RAISONNEMENT_NON_VERBAL' | 'MEMOIRE_TRAVAIL' | 'DYSLEXIE_DYSORTHOGRAPHIE' | 'ATTENTION_CONCENTRATION' | 'TRAUMATISME_POST_CRISE';
export type StatutAccompagnement = 'EN_OBSERVATION' | 'PLAN_ACTIF' | 'EN_REMEDIATION' | 'CONSOLIDE';

export interface TestPsychometrique {
  id: string;
  nomTest: string;
  typeTest: TypeTestPsycho;
  datePassation: string;
  scoreBrut: number;
  scoreMax: number;
  percentile: number;
  conclusionClinique: string;
}

export interface PlanAccompagnement {
  id: string;
  dateCreation: string;
  amenagementsClasses: string[];
  tiersTempsExamens: boolean;
  tuteurPairAssigne?: string;
  objectifsPedagogiques: string;
  visaScolaireInspecteur: boolean;
}

export interface ElevePsychopedagogique {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  classe: string;
  etablissement: string;
  region: string;
  profilCognitif: ProfilCognitif;
  vitesseTraitement: 'LENTE' | 'MOYENNE' | 'RAPIDE';
  besoinInclusion: string; // Ex: Dyslexie développementale, Élève déplacé interne traumatisé, HPI
  conseillerReferent: string;
  statut: StatutAccompagnement;
  moyenneActuelle: number;
  evolutionMoyenne: number; // Ex: +1.8 pts
  tests: TestPsychometrique[];
  plan?: PlanAccompagnement;
}

interface ModuleEvaluationPsychopedagogiqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleEvaluationPsychopedagogique: React.FC<ModuleEvaluationPsychopedagogiqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglet courant
  const [activeTab, setActiveTab] = useState<'PROFILS' | 'TESTS_PSYCHO' | 'PLANS_PAP' | 'STATISTIQUES'>('PROFILS');

  // Recherche & Filtres
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');

  // Élève sélectionné pour détail / PAP
  const [selectedEleveId, setSelectedEleveId] = useState<string>('ELV-NER-2026-001');

  // Modals
  const [isNewTestModalOpen, setIsNewTestModalOpen] = useState<boolean>(false);
  const [isNewPlanModalOpen, setIsNewPlanModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'psy_profils') setActiveTab('PROFILS');
    else if (activeSubModule === 'psy_tests') setActiveTab('TESTS_PSYCHO');
    else if (activeSubModule === 'psy_pap') setActiveTab('PLANS_PAP');
    else if (activeSubModule === 'psy_stats') setActiveTab('STATISTIQUES');
  }, [activeSubModule]);

  // Données des élèves suivis
  const [eleves, setEleves] = useState<ElevePsychopedagogique[]>([
    {
      id: 'ELV-NER-2026-001',
      matricule: 'MAT-2026-89412',
      nom: 'Amadou',
      prenom: 'Fatima',
      classe: '6ème A (Collège)',
      etablissement: 'CES Téra',
      region: 'Tillabéri',
      profilCognitif: 'VISUEL',
      vitesseTraitement: 'MOYENNE',
      besoinInclusion: 'Dyslexie mixte & troubles de l\'attention avec hyperactivité légère (TDA)',
      conseillerReferent: 'M. Ousseini Dan Kaka (Conseiller COP)',
      statut: 'PLAN_ACTIF',
      moyenneActuelle: 11.8,
      evolutionMoyenne: 2.1,
      tests: [
        {
          id: 'TST-01',
          nomTest: 'Matrices Progressives de Raven (Raisonnement non-verbal)',
          typeTest: 'RAISONNEMENT_NON_VERBAL',
          datePassation: '14/11/2025',
          scoreBrut: 48,
          scoreMax: 60,
          percentile: 82,
          conclusionClinique: 'Potentiel intellectuel très solide. Capacités d\'abstraction supérieures à la moyenne de la classe d\'âge.'
        },
        {
          id: 'TST-02',
          nomTest: 'Test de Dépistage Lexical & Lecture Éducative Sahel',
          typeTest: 'DYSLEXIE_DYSORTHOGRAPHIE',
          datePassation: '20/11/2025',
          scoreBrut: 22,
          scoreMax: 50,
          percentile: 25,
          conclusionClinique: 'Ralentissement significatif en décodage syllabique. Nécessite police adaptée et lecture à voix haute des consignes.'
        }
      ],
      plan: {
        id: 'PAP-2026-001',
        dateCreation: '28/11/2025',
        amenagementsClasses: [
          'Agrandissement des polycopiés en police Arial 14 ou OpenDyslexic',
          'Autorisation d’utiliser une tablette audio pour écouter les textes de français',
          'Privilégier les évaluations orales ou à choix multiples',
          'Place assise au 1er rang face au tableau'
        ],
        tiersTempsExamens: true,
        tuteurPairAssigne: 'Zeinabou Boubacar (Élève déléguée)',
        objectifsPedagogiques: 'Augmenter la fluidité de lecture à 80 mots/minute et stabiliser la moyenne générale au-dessus de 12/20.',
        visaScolaireInspecteur: true
      }
    },
    {
      id: 'ELV-NER-2026-002',
      matricule: 'MAT-2026-77341',
      nom: 'Ibrahim',
      prenom: 'Mahamadou',
      classe: 'CM2 Primaire',
      etablissement: 'Complexe Scolaire Dan Baskoré',
      region: 'Maradi',
      profilCognitif: 'KINESTHESIQUE',
      vitesseTraitement: 'LENTE',
      besoinInclusion: 'Élève déplacé interne (PDI) - Anxiété de performance et stress post-crise',
      conseillerReferent: 'Mme Aïssata Garba (Psychologue Scolaire DREN)',
      statut: 'EN_REMEDIATION',
      moyenneActuelle: 10.2,
      evolutionMoyenne: 1.5,
      tests: [
        {
          id: 'TST-03',
          nomTest: 'Échelle d’Évaluation du Stress Scolaire & Traumatismes',
          typeTest: 'TRAUMATISME_POST_CRISE',
          datePassation: '10/01/2026',
          scoreBrut: 36,
          scoreMax: 40,
          percentile: 90,
          conclusionClinique: 'Forte charge émotionnelle résiduelle suite au déplacement d\'urgence. Besoin de soutien psychosocial hebdomadaire.'
        }
      ],
      plan: {
        id: 'PAP-2026-002',
        dateCreation: '15/01/2026',
        amenagementsClasses: [
          'Entretiens de soutien bimensuels avec le psychologue scolaire',
          'Pause calme de 5 minutes autorisée en cas de montée d\'anxiété',
          'Accompagnement bienveillant pour la réintégration dans le groupe de pairs'
        ],
        tiersTempsExamens: false,
        objectifsPedagogiques: 'Restauration de la confiance en soi et consolidation des acquis fondamentaux en calcul.',
        visaScolaireInspecteur: true
      }
    },
    {
      id: 'ELV-NER-2026-003',
      matricule: 'MAT-2026-55902',
      nom: 'Saley',
      prenom: 'Balkissa',
      classe: '4ème Collège',
      etablissement: 'Lycée Kassaï de Niamey',
      region: 'Niamey',
      profilCognitif: 'AUDITIF',
      vitesseTraitement: 'RAPIDE',
      besoinInclusion: 'Déficit visuel partiel (basse vision) appareillé',
      conseillerReferent: 'M. Harouna Souleymane (Conseiller COP)',
      statut: 'CONSOLIDE',
      moyenneActuelle: 14.5,
      evolutionMoyenne: 0.8,
      tests: [
        {
          id: 'TST-04',
          nomTest: 'Évaluation des Compétences Verbales & Mémoire de Travail',
          typeTest: 'MEMOIRE_TRAVAIL',
          datePassation: '05/10/2025',
          scoreBrut: 55,
          scoreMax: 60,
          percentile: 95,
          conclusionClinique: 'Excellentes aptitudes verbales et auditives. Compensation visuelle remarquable.'
        }
      ],
      plan: {
        id: 'PAP-2026-003',
        dateCreation: '12/10/2025',
        amenagementsClasses: [
          'Supports imprimés en gros caractères (A3 ou police 18)',
          'Utilisation d’une loupe électronique ou d’une tablette avec zoom',
          'Éclairage d’appoint renforcé'
        ],
        tiersTempsExamens: true,
        objectifsPedagogiques: 'Maintien de l\'excellence académique et orientation vers la filière scientifique C.',
        visaScolaireInspecteur: true
      }
    }
  ]);

  const eleveActif = useMemo(() => {
    return eleves.find(e => e.id === selectedEleveId) || eleves[0];
  }, [eleves, selectedEleveId]);

  // Filtrage des élèves
  const filteredEleves = useMemo(() => {
    return eleves.filter(e => {
      const matchRegion = selectedRegion === 'TOUTES' || e.region === selectedRegion;
      const matchStatut = filterStatut === 'TOUS' || e.statut === filterStatut;
      const matchQuery =
        searchQuery === '' ||
        e.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.matricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.etablissement.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchStatut && matchQuery;
    });
  }, [eleves, selectedRegion, filterStatut, searchQuery]);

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
        currentModuleId="AFFECTATION_ELEVES"
        currentUser={currentUser}
        activeSubMenuLabel="Évaluation Psychopédagogique & Inclusion"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière d'en-tête */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <Brain className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Direction de l'Orientation & de l'Inclusion Scolaire (DOIS)
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Conseillers d'Orientation & Psychologues Scolaires
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Évaluation Psychopédagogique & Plans d'Accompagnement (PAP)
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Diagnostic clinique et cognitif des profils d'apprentissage, passation de tests psychométriques standardisés pour le Sahel, dépistage précoce des troubles DYS, accompagnement des élèves déplacés internes (PDI) et génération des Plans d'Accompagnement Personnalisés officiels.
            </p>
          </div>

          {/* KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Élèves Accompagnés</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{eleves.length}</div>
              <div className="text-[10px] text-white/90 font-medium">Dossiers actifs</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Taux de Progrès</div>
              <div className="text-2xl font-black text-white tabular-nums">+1.8 pts</div>
              <div className="text-[10px] text-emerald-200 font-semibold">Gain moyen aux examens</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">PAP Validés</div>
              <div className="text-2xl font-black text-white tabular-nums">
                {eleves.filter(e => e.plan?.visaScolaireInspecteur).length}
              </div>
              <div className="text-[10px] text-white/90 font-medium">Visés par l'inspection</div>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('PROFILS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'PROFILS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Profils d'Apprentissage & Élèves</span>
          </button>

          <button
            onClick={() => setActiveTab('TESTS_PSYCHO')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'TESTS_PSYCHO'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>Batterie de Tests Psychométriques</span>
          </button>

          <button
            onClick={() => setActiveTab('PLANS_PAP')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'PLANS_PAP'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Plans Personnalisés d'Accompagnement (PAP)</span>
          </button>
        </div>
      </div>

      {/* Filtres & Recherche */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par élève, matricule, école..."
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
              className="py-1.5 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
            >
              <option value="TOUTES">Toutes régions</option>
              <option value="Niamey">Niamey</option>
              <option value="Tillabéri">Tillabéri</option>
              <option value="Maradi">Maradi</option>
              <option value="Tahoua">Tahoua</option>
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 font-medium">Statut :</span>
            <select
              value={filterStatut}
              onChange={e => setFilterStatut(e.target.value)}
              className="py-1.5 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
            >
              <option value="TOUS">Tous statuts</option>
              <option value="PLAN_ACTIF">Plan Actif</option>
              <option value="EN_REMEDIATION">En Remédiation</option>
              <option value="CONSOLIDE">Consolidé</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => showToast('Dossier psychopédagogique exporté en PDF sécurisé.')}
            className="px-3.5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimer Bilan</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : PROFILS D'APPRENTISSAGE */}
      {activeTab === 'PROFILS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Liste des élèves suivis */}
          <div className="lg:col-span-1 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dossiers Ouverts ({filteredEleves.length})
            </div>

            {filteredEleves.map(eleve => (
              <div
                key={eleve.id}
                onClick={() => setSelectedEleveId(eleve.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  eleve.id === selectedEleveId
                    ? 'bg-amber-50/70 border-amber-400 shadow-xs ring-2 ring-amber-300'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-slate-500">{eleve.matricule}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    eleve.statut === 'PLAN_ACTIF'
                      ? 'bg-emerald-100 text-emerald-800'
                      : eleve.statut === 'EN_REMEDIATION'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {eleve.statut.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="font-bold text-sm text-slate-900 mt-1">
                  {eleve.prenom} {eleve.nom}
                </div>

                <div className="text-xs text-slate-500">
                  {eleve.classe} • {eleve.etablissement} ({eleve.region})
                </div>

                <div className="mt-2 text-[11px] text-slate-600 line-clamp-1 italic">
                  {eleve.besoinInclusion}
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Moyenne : <strong className="text-slate-800">{eleve.moyenneActuelle}/20</strong></span>
                  <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" />
                    +{eleve.evolutionMoyenne} pts
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Fiche détaillée de l'élève actif */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                    Conseiller Référent : {eleveActif.conseillerReferent}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    {eleveActif.prenom} {eleveActif.nom} ({eleveActif.classe})
                  </h3>
                  <div className="text-xs text-slate-500">
                    {eleveActif.etablissement} — Région de {eleveActif.region}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500">Profil Dominant</span>
                  <div className="text-base font-black text-slate-800 flex items-center gap-1.5 justify-end">
                    <Brain className="w-4 h-4 text-amber-600" />
                    <span>{eleveActif.profilCognitif}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">Vitesse : {eleveActif.vitesseTraitement}</div>
                </div>
              </div>

              {/* Diagnostic inclusion */}
              <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 space-y-1">
                <div className="text-xs font-bold text-amber-900 uppercase">Diagnostic & Besoins Spécifiques :</div>
                <p className="text-xs text-amber-800 leading-relaxed font-medium">
                  {eleveActif.besoinInclusion}
                </p>
              </div>

              {/* Tests psychométriques passés */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Bilans Psychométriques Enregistrés ({eleveActif.tests.length})
                  </h4>
                  <button
                    onClick={() => showToast('Formulaire de passation de test ouvert.')}
                    className="text-xs text-amber-700 hover:text-amber-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Ajouter Bilan Test</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {eleveActif.tests.map(test => (
                    <div key={test.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-xs text-slate-900">{test.nomTest}</div>
                        <div className="text-xs font-mono font-bold text-slate-800">
                          Score : {test.scoreBrut}/{test.scoreMax} (Rang : {test.percentile}e percentile)
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 leading-relaxed">
                        <strong>Conclusion :</strong> {test.conclusionClinique}
                      </div>
                      <div className="text-[10px] text-slate-400">Date de passation : {test.datePassation}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aménagements actifs (PAP) */}
              {eleveActif.plan && (
                <div className="p-5 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-emerald-950 uppercase flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Plan d'Accompagnement Personnalisé (PAP) en Vigueur
                    </h4>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Homologué par l'Inspection
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-xs text-emerald-900">
                    {eleveActif.plan.amenagementsClasses.map((am, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{am}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-emerald-800">
                      Aménagement Examens : {eleveActif.plan.tiersTempsExamens ? 'Bénéficiaire du Tiers-Temps (+33% temps)' : 'Temps standard'}
                    </span>
                    {eleveActif.plan.tuteurPairAssigne && (
                      <span className="text-emerald-700">
                        Tuteur élève : <strong>{eleveActif.plan.tuteurPairAssigne}</strong>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : TESTS PSYCHOMÉTRIQUES */}
      {activeTab === 'TESTS_PSYCHO' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Brain className="w-4 h-4 text-amber-600" />
              Catalogue des Outils Psychométriques Normés (Sahel & Niger)
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Batterie de tests validée par la Direction de l'Orientation et de l'Inclusion Scolaire (DOIS), adaptée aux contextes multilingues (Haoussa, Zarma, Français) pour éliminer les biais culturels lors de l'évaluation du raisonnement logique et des apprentissages.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                <div className="font-bold text-xs text-slate-900">Matrices de Raven Adaptées (APM / SPM)</div>
                <div className="text-xs text-slate-600 mt-1">Évaluation du raisonnement déductif et de l'intelligence fluide sans barrière linguistique.</div>
                <div className="mt-3 text-[10px] text-amber-700 font-bold">Standardisé sur 12 000 élèves au Niger (2025)</div>
              </div>

              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                <div className="font-bold text-xs text-slate-900">Test de Décodage Phonologique & Lexical Sahel</div>
                <div className="text-xs text-slate-600 mt-1">Dépistage de la dyslexie et des difficultés d'apprentissage de la lecture en cycle primaire et collège.</div>
                <div className="mt-3 text-[10px] text-emerald-700 font-bold">Outil officiel INDRAP / DOIS</div>
              </div>

              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                <div className="font-bold text-xs text-slate-900">Grille d'Évaluation Attentionnelle (Conners Révisée)</div>
                <div className="text-xs text-slate-600 mt-1">Évaluation croisée enseignant/parent pour l'identification des troubles du déficit de l'attention (TDAH).</div>
                <div className="mt-3 text-[10px] text-blue-700 font-bold">Validée pour la pratique scolaire</div>
              </div>

              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                <div className="font-bold text-xs text-slate-900">Échelle Post-Trauma pour Enfants Déplacés (EiE)</div>
                <div className="text-xs text-slate-600 mt-1">Dépistage clinique de l'anxiété et du stress post-traumatique chez les élèves en situation de crise sécuritaire.</div>
                <div className="mt-3 text-[10px] text-purple-700 font-bold">Protocole conjoint UNICEF - MEN</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : PLANS D'ACCOMPAGNEMENT (PAP) */}
      {activeTab === 'PLANS_PAP' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              Registre des Plans d'Accompagnement Personnalisés (PAP) Homologués
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Les PAP confèrent un cadre légal contraignant aux aménagements pédagogiques en classe et lors des épreuves d'examens officiels (CFEPD, BEPC, Baccalauréat).
            </p>

            <div className="divide-y divide-slate-100">
              {eleves.filter(e => e.plan).map(e => (
                <div key={e.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      {e.prenom} {e.nom} — {e.classe} ({e.etablissement})
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {e.besoinInclusion}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Créé le {e.plan?.dateCreation} • Référent : {e.conseillerReferent}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                      Visa Inspecteur ✓
                    </span>
                    <button
                      onClick={() => showToast(`PAP officiel imprimé pour ${e.prenom} ${e.nom}.`)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimer PAP</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
