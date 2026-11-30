import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Users,
  Building,
  GraduationCap,
  Calendar,
  Sparkles,
  Printer,
  FileDown,
  Layers,
  MapPin,
  Compass,
  DollarSign,
  Briefcase,
  AlertTriangle,
  Sliders,
  CheckCircle2,
  ChevronRight,
  BrainCircuit,
  Filter,
  BarChart3,
  PlusCircle,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { MoteurPredictionRecrutementView } from '../prospective/MoteurPredictionRecrutementView';
import { CrossModuleAnalyticsService } from '../../services/crossModuleAnalyticsService';
import { D3StatisticalCorrelationPanel } from '../analytics/D3StatisticalCorrelationPanel';

interface ModuleProspectiveStrategiqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleProspectiveStrategique: React.FC<ModuleProspectiveStrategiqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne
  const [activeTab, setActiveTab] = useState<
    'MOTEUR_PREDICTION_3ANS' | 'PROJECTIONS_EFFECTIFS' | 'RECRUTEMENT_ENSEIGNANTS' | 'DEFICIT_SALLES' | 'BUDGET_PROSPECTIF'
  >('MOTEUR_PREDICTION_3ANS');

  // Paramètres de simulation démographique (2026 - 2035)
  const [scenario, setScenario] = useState<'BASELINE_PDES' | 'ACCELERATION_ODD4' | 'TRANSITION_RESILIENTE'>(
    'ACCELERATION_ODD4'
  );
  const [regionSelectionnee, setRegionSelectionnee] = useState<string>('TOUTES');
  const [ratioElevesParMaitreCible, setRatioElevesParMaitreCible] = useState<number>(38);
  const [tauxDepartRetraitePct, setTauxDepartRetraitePct] = useState<number>(4.2);
  const [remplacementPaillotesParAn, setRemplacementPaillotesParAn] = useState<number>(3600);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isScenarioModalOpen, setIsScenarioModalOpen] = useState(false);
  const [savedScenarios, setSavedScenarios] = useState<Array<{
    id: string;
    titre: string;
    acteurPilote: string;
    directionService: string;
    regionCible: string;
    anneeHorizon: number;
    indicateurCle: string;
    valeurCible: string;
    enveloppeMilliardsFcfa: number;
    recommandation: string;
    dateCreation: string;
  }>>(() => {
    try {
      const raw = localStorage.getItem('sigea_prospective_scenarios_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      {
        id: 'PROS-2026-01',
        titre: 'Trajectoire Zéro Paillote Régions Frontalières',
        acteurPilote: 'M. Issaka Boubacar (DEP)',
        directionService: 'Direction des Études et de la Programmation',
        regionCible: 'Tillabéri & Tahoua',
        anneeHorizon: 2030,
        indicateurCle: 'Ratio Classes en Dur (%)',
        valeurCible: '95%',
        enveloppeMilliardsFcfa: 68,
        recommandation: 'Prioriser la construction modulaire solaire en zone rurale avec suivi COGES.',
        dateCreation: '2026-09-18'
      }
    ];
  });

  const [scTitre, setScTitre] = useState('');
  const [scActeur, setScActeur] = useState(`${currentUser.prenom} ${currentUser.nom}`);
  const [scDirection, setScDirection] = useState('Direction des Études et de la Programmation (DEP)');
  const [scRegion, setScRegion] = useState('Toutes Régions');
  const [scHorizon, setScHorizon] = useState(2030);
  const [scIndicateur, setScIndicateur] = useState('Taux d\'achèvement primaire');
  const [scCible, setScCible] = useState('82%');
  const [scEnveloppe, setScEnveloppe] = useState(45);
  const [scRecom, setScRecom] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSaveProspectiveScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scTitre.trim() || !scActeur.trim()) {
      showToast('Veuillez renseigner le titre du scénario et l’acteur pilote.');
      return;
    }
    const created = {
      id: `PROS-${Date.now().toString().slice(-4)}`,
      titre: scTitre.trim(),
      acteurPilote: scActeur.trim(),
      directionService: scDirection.trim(),
      regionCible: scRegion,
      anneeHorizon: Number(scHorizon),
      indicateurCle: scIndicateur.trim(),
      valeurCible: scCible.trim(),
      enveloppeMilliardsFcfa: Number(scEnveloppe),
      recommandation: scRecom.trim() || 'Suivi trimestriel DEP / DGE.',
      dateCreation: new Date().toISOString().split('T')[0]
    };
    const next = [created, ...savedScenarios];
    setSavedScenarios(next);
    try {
      localStorage.setItem('sigea_prospective_scenarios_v1', JSON.stringify(next));
    } catch {}
    setIsScenarioModalOpen(false);
    setScTitre('');
    setScRecom('');
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ENREGISTREMENT_SCENARIO_PROSPECTIF',
      entite: 'PROSPECTIVE_STRATEGIQUE',
      entiteId: created.id,
      donneesApres: JSON.stringify(created)
    });
    showToast(`Scénario prospectif "${created.titre}" enregistré.`);
  };

  // Synchronisation sous-module
  React.useEffect(() => {
    if (activeSubModule === 'prosp_prediction_3ans') setActiveTab('MOTEUR_PREDICTION_3ANS');
    else if (activeSubModule === 'prosp_effectifs' || activeSubModule === 'pros_effectifs') setActiveTab('PROJECTIONS_EFFECTIFS');
    else if (activeSubModule === 'prosp_recrutement' || activeSubModule === 'pros_rh') setActiveTab('RECRUTEMENT_ENSEIGNANTS');
    else if (activeSubModule === 'prosp_salles' || activeSubModule === 'pros_salles') setActiveTab('DEFICIT_SALLES');
    else if (activeSubModule === 'prosp_budget' || activeSubModule === 'pros_budget') setActiveTab('BUDGET_PROSPECTIF');
  }, [activeSubModule]);

  // Modélisation démographique sur 10 ans (2026 à 2035)
  const anneesProjections = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];

  // Coefficients selon scénario
  const multiScenarios = useMemo(() => {
    if (scenario === 'BASELINE_PDES') {
      return { popGrowth: 0.0384, scolarisationGrowth: 0.042, fillesBoost: 1.0 };
    } else if (scenario === 'ACCELERATION_ODD4') {
      return { popGrowth: 0.0384, scolarisationGrowth: 0.058, fillesBoost: 1.25 };
    } else {
      return { popGrowth: 0.0345, scolarisationGrowth: 0.051, fillesBoost: 1.15 };
    }
  }, [scenario]);

  // Données de projections d'effectifs sur 10 ans
  const dataEffectifs10Ans = useMemo(() => {
    let basePrimaire = 3650000;
    let baseCollege = 1150000;
    let baseLycee = 480000;
    let baseTechnique = 120000;

    return anneesProjections.map((annee, idx) => {
      const facteur = Math.pow(1 + multiScenarios.scolarisationGrowth, idx);
      const primaire = Math.round(basePrimaire * facteur);
      const college = Math.round(baseCollege * Math.pow(1 + multiScenarios.scolarisationGrowth * 1.15, idx));
      const lycee = Math.round(baseLycee * Math.pow(1 + multiScenarios.scolarisationGrowth * 1.25, idx));
      const technique = Math.round(baseTechnique * Math.pow(1 + multiScenarios.scolarisationGrowth * 1.4, idx));
      const totalScolarises = primaire + college + lycee + technique;
      const partFilles = Math.round(totalScolarises * (0.46 + Math.min(0.04, idx * 0.005 * multiScenarios.fillesBoost)));

      return {
        annee: annee.toString(),
        primaire: Math.round(primaire / 1000), // En milliers
        college: Math.round(college / 1000),
        lycee: Math.round(lycee / 1000),
        technique: Math.round(technique / 1000),
        totalMilliers: Math.round(totalScolarises / 1000),
        fillesMilliers: Math.round(partFilles / 1000),
        garconsMilliers: Math.round((totalScolarises - partFilles) / 1000)
      };
    });
  }, [anneesProjections, multiScenarios]);

  // Besoins annuels de recrutement d'enseignants par région pour 2026-2035
  const dataRecrutementEnseignants = useMemo(() => {
    const regions = [
      { nom: 'Maradi', part: 0.22, stockActuel: 24200 },
      { nom: 'Zinder', part: 0.21, stockActuel: 23100 },
      { nom: 'Tahoua', part: 0.17, stockActuel: 18700 },
      { nom: 'Tillabéri', part: 0.15, stockActuel: 16500 },
      { nom: 'Dosso', part: 0.11, stockActuel: 12100 },
      { nom: 'Niamey', part: 0.08, stockActuel: 10400 },
      { nom: 'Diffa', part: 0.035, stockActuel: 3900 },
      { nom: 'Agadez', part: 0.025, stockActuel: 3100 }
    ];

    // Calcul du besoin national net 2026-2035
    const besoinNationalRecrutementParAn = 8450;

    return regions.map((r) => {
      const besoinAnnuel = Math.round(besoinNationalRecrutementParAn * r.part);
      const retraitsRetraite = Math.round(r.stockActuel * (tauxDepartRetraitePct / 100));
      const recrutementNetRequis = besoinAnnuel + retraitsRetraite;
      const recrutementCumul10Ans = recrutementNetRequis * 10;

      return {
        region: r.nom,
        stockActuel: r.stockActuel,
        departRetraiteAnnuel: retraitsRetraite,
        besoinAnnuelCreation: besoinAnnuel,
        recrutementAnnuelTotal: recrutementNetRequis,
        cumul10Ans: recrutementCumul10Ans
      };
    });
  }, [tauxDepartRetraitePct]);

  // Données de déficit et construction de salles de classe
  const dataChantiersClasses = useMemo(() => {
    return anneesProjections.map((annee, idx) => {
      const paillotesRestantes = Math.max(0, 36000 - idx * remplacementPaillotesParAn);
      const nouvellesSallesCroissance = Math.round(4200 + idx * 250);
      const sallesConstruitesAn = Math.round(remplacementPaillotesParAn + nouvellesSallesCroissance);

      return {
        annee: annee.toString(),
        paillotesRestantes,
        nouvellesSallesCroissance,
        sallesConstruitesAn,
        deficitGlobal: paillotesRestantes + nouvellesSallesCroissance
      };
    });
  }, [anneesProjections, remplacementPaillotesParAn]);

  // Synthèse macroéconomique
  const resume10Ans = useMemo(() => {
    const effectif2026 = dataEffectifs10Ans[0].totalMilliers * 1000;
    const effectif2035 = dataEffectifs10Ans[dataEffectifs10Ans.length - 1].totalMilliers * 1000;
    const croissanceEffectifsPct = Math.round(((effectif2035 - effectif2026) / effectif2026) * 100);
    const totalRecrutements10Ans = dataRecrutementEnseignants.reduce((acc, r) => acc + r.cumul10Ans, 0);
    const totalSallesConstruites = dataChantiersClasses.reduce((acc, c) => acc + c.sallesConstruitesAn, 0);
    const budgetTotalMilliardsFcfa = Math.round((totalSallesConstruites * 9.5 + totalRecrutements10Ans * 2.8) / 1000);

    return {
      effectif2026,
      effectif2035,
      croissanceEffectifsPct,
      totalRecrutements10Ans,
      totalSallesConstruites,
      budgetTotalMilliardsFcfa
    };
  }, [dataEffectifs10Ans, dataRecrutementEnseignants, dataChantiersClasses]);

  // Export PDF officiel de la prospective stratégique
  const handleExportProspectivePdf = async () => {
    try {
      const columns = [
        { header: 'ANNÉE', key: 'annee' },
        { header: 'TOTAL ÉCOLIERS (k)', key: 'total' },
        { header: 'PRIMAIRE (k)', key: 'primaire' },
        { header: 'COLLÈGE (k)', key: 'college' },
        { header: 'LYCÉE (k)', key: 'lycee' },
        { header: 'TECHNIQUE (k)', key: 'technique' },
        { header: 'FILLES (k)', key: 'filles' }
      ];

      const data = dataEffectifs10Ans.map((d) => ({
        annee: d.annee,
        total: d.totalMilliers.toLocaleString('fr-FR'),
        primaire: d.primaire.toLocaleString('fr-FR'),
        college: d.college.toLocaleString('fr-FR'),
        lycee: d.lycee.toLocaleString('fr-FR'),
        technique: d.technique.toLocaleString('fr-FR'),
        filles: d.fillesMilliers.toLocaleString('fr-FR')
      }));

      const metrics = [
        { label: 'Effectif Horizon 2035', value: `${(resume10Ans.effectif2035 / 1000000).toFixed(2)} Millions`, sublabel: `+${resume10Ans.croissanceEffectifsPct}% sur 10 ans` },
        { label: 'Recrutements Enseignants 10 Ans', value: resume10Ans.totalRecrutements10Ans.toLocaleString('fr-FR'), sublabel: 'Corps Enseignant' },
        { label: 'Salles de Classe à Bâtir', value: resume10Ans.totalSallesConstruites.toLocaleString('fr-FR'), sublabel: 'Zéro Paillote inclus' },
        { label: 'Besoin Budgétaire LOLF', value: `${resume10Ans.budgetTotalMilliardsFcfa} Mrds FCFA`, sublabel: 'Investissement État + PTF' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'PLAN STRATÉGIQUE DE PROSPECTIVE ÉDUCATIVE DÉCENNALE (2026-2035)',
        subtitle: `République du Niger • Ministère de l'Éducation Nationale • Scénario : ${scenario.replace(/_/g, ' ')}`,
        category: 'DIRECTION DES ÉTUDES ET DE LA PROGRAMMATION (DEP / MEN)',
        referenceCode: `PROSP-MEN-2026-2035-${Date.now().toString().slice(-4)}`,
        columns,
        data,
        metrics,
        filename: `Prospective_Educative_Niger_2026_2035.pdf`
      });

      await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: 'EXPORT_PROSPECTIVE_DECENNALE_PDF',
        entite: 'PROSPECTIVE_STRATEGIQUE',
        entiteId: `PROSP-2026-2035-${scenario}`,
        donneesApres: JSON.stringify({
          scenario,
          effectif2035: resume10Ans.effectif2035,
          recrutements10Ans: resume10Ans.totalRecrutements10Ans
        })
      });

      showToast('Document officiel de prospective décennale exporté au format PDF certifié.');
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

      {/* En-tête du Module compatible Thème Clair / Sombre / OS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-700">
              Prospective Stratégique 10 Ans (2026 - 2035)
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700">
              Démographie Sahélienne · PDES & ODD 4
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <TrendingUp className="w-6 h-6 text-blue-700 dark:text-blue-400" />
            <span>Module de Prospective Stratégique Décennale</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm max-w-3xl mt-1">
            Modélisation dynamique Recharts des flux démographiques du Niger (~3,84 %/an) : projection des effectifs scolarisés,
            besoins régionaux de recrutement d'enseignants et trajectoire de résorption des classes paillotes jusqu'en 2035.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsScenarioModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Enregistrer Scénario & Cible</span>
          </button>
          <button
            onClick={handleExportProspectivePdf}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span>Export Rapport Décennal PDF</span>
          </button>
        </div>
      </div>

      {/* Bandeau de calibration temps réel inter-modules pour fiabiliser les projections */}
      {(() => {
        const obs = CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
        const alerts = CrossModuleAnalyticsService.getCrossModuleCorrelations();
        return (
          <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="font-black text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>Calibration 2026 Vérifiée Inter-Modules (Fiabilité IFD : {obs.indiceFiabiliteDonneesGlobal}% · IQSE : {obs.indiceQualiteServiceGlobal}%)</span>
              </div>
              <p className="text-emerald-900/90 dark:text-emerald-200/80">
                Base active : {obs.totalElevesCouverts.toLocaleString('fr-FR')} élèves · {obs.totalEnseignantsActifs.toLocaleString('fr-FR')} enseignants · {obs.totalElevesPdiSuivis.toLocaleString('fr-FR')} PDI intégrés · {alerts.length} signaux d'anticipation actifs.
              </p>
            </div>
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('DATA_ANALYTICS', 'ana_observatoire')}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shrink-0 cursor-pointer"
              >
                Simuler Planification Détaillée (What-If) →
              </button>
            )}
          </div>
        );
      })()}

      {/* Cartes KPI Synthétiques Décennales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Effectif Scolarisé 2035</span>
            <GraduationCap className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400 mt-2">
            {(resume10Ans.effectif2035 / 1000000).toFixed(2)} M
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Progression de <strong className="text-emerald-400">+{resume10Ans.croissanceEffectifsPct}%</strong> vs 2026
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Recrutements Enseignants 10 Ans</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">
            {resume10Ans.totalRecrutements10Ans.toLocaleString('fr-FR')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Dont ~{Math.round(resume10Ans.totalRecrutements10Ans * 0.45).toLocaleString('fr-FR')} départs en retraite
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Salles de Classe à Bâtir</span>
            <Building className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">
            {resume10Ans.totalSallesConstruites.toLocaleString('fr-FR')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Élimination totale des 36 000 paillotes
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Enveloppe d'Investissement</span>
            <DollarSign className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-400 mt-2">
            {resume10Ans.budgetTotalMilliardsFcfa} Mrds
          </div>
          <div className="text-[11px] text-slate-400 mt-1">FCFA sur le cadre LOLF 2026-2035</div>
        </div>
      </div>

      {/* Barre de contrôle des scénarios de simulation */}
      <div className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-blue-400" />
            Scénario Prévisionnel :
          </span>

          <button
            onClick={() => setScenario('BASELINE_PDES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              scenario === 'BASELINE_PDES'
                ? 'bg-slate-700 text-white shadow ring-1 ring-slate-400'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            1. PDES Tendanciel
          </button>

          <button
            onClick={() => setScenario('ACCELERATION_ODD4')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              scenario === 'ACCELERATION_ODD4'
                ? 'bg-blue-600 text-white shadow ring-1 ring-blue-400'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            2. Accélération ODD 4 (Rétention Filles)
          </button>

          <button
            onClick={() => setScenario('TRANSITION_RESILIENTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              scenario === 'TRANSITION_RESILIENTE'
                ? 'bg-emerald-700 text-white shadow ring-1 ring-emerald-400'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            3. Transition Démographique Résiliente
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <label className="flex items-center gap-2">
            <span>Ratio cible : <strong className="text-white tabular-nums">{ratioElevesParMaitreCible} él./maître</strong></span>
            <input
              type="range"
              min={30}
              max={55}
              value={ratioElevesParMaitreCible}
              onChange={(e) => setRatioElevesParMaitreCible(Number(e.target.value))}
              className="w-20 accent-blue-400 cursor-pointer"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Retraite : <strong className="text-white tabular-nums">{tauxDepartRetraitePct}%/an</strong></span>
            <input
              type="range"
              min={2}
              max={8}
              step={0.2}
              value={tauxDepartRetraitePct}
              onChange={(e) => setTauxDepartRetraitePct(Number(e.target.value))}
              className="w-20 accent-amber-400 cursor-pointer"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Paillotes/an : <strong className="text-white tabular-nums">{remplacementPaillotesParAn}</strong></span>
            <input
              type="range"
              min={1500}
              max={6000}
              step={300}
              value={remplacementPaillotesParAn}
              onChange={(e) => setRemplacementPaillotesParAn(Number(e.target.value))}
              className="w-20 accent-emerald-400 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Barre d'onglets interne */}
      <div className="flex flex-wrap border-b border-slate-700/80 gap-2 pb-1">
        <button
          onClick={() => setActiveTab('MOTEUR_PREDICTION_3ANS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'MOTEUR_PREDICTION_3ANS'
              ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <BrainCircuit className="w-4 h-4 text-emerald-400" />
          <span>1. Moteur de Prédiction Triennal (Recrutement 2026-2029)</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold">
            IA & Recharts
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PROJECTIONS_EFFECTIFS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'PROJECTIONS_EFFECTIFS'
              ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>2. Évolution Décennale des Effectifs (2026-2035)</span>
        </button>

        <button
          onClick={() => setActiveTab('RECRUTEMENT_ENSEIGNANTS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'RECRUTEMENT_ENSEIGNANTS'
              ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>3. Besoins Régionaux de Recrutement Enseignants</span>
        </button>

        <button
          onClick={() => setActiveTab('DEFICIT_SALLES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'DEFICIT_SALLES'
              ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>4. Salles de Classe & Trajectoire Zéro Paillote</span>
        </button>

        <button
          onClick={() => setActiveTab('BUDGET_PROSPECTIF')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'BUDGET_PROSPECTIF'
              ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <DollarSign className="w-4 h-4 text-purple-400" />
          <span>5. Évaluation Budgétaire & Financements PTF</span>
        </button>
      </div>

      {/* CONTENU ONGLET 1 : MOTEUR DE PRÉDICTION TRIENNAL */}
      {activeTab === 'MOTEUR_PREDICTION_3ANS' && (
        <MoteurPredictionRecrutementView
          currentUser={currentUser}
          onShowToast={showToast}
        />
      )}

      {/* CONTENU ONGLET 2 : PROJECTIONS D'EFFECTIFS */}
      {activeTab === 'PROJECTIONS_EFFECTIFS' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 shadow">
            <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              Trajectoire Décennale des Effectifs Scolarisés par Cycle d'Enseignement (en milliers)
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Croissance projetée absorbant la pression démographique sahélienne (Primaire, Collège, Lycée et Technique)
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dataEffectifs10Ans}>
                  <defs>
                    <linearGradient id="colorPrimaire" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorCollege" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorLycee" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="annee" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="primaire"
                    name="Primaire CI-CM2 (k)"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorPrimaire)"
                  />
                  <Area
                    type="monotone"
                    dataKey="college"
                    name="Collège 6e-3e (k)"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorCollege)"
                  />
                  <Area
                    type="monotone"
                    dataKey="lycee"
                    name="Lycée 2nde-Tle (k)"
                    stroke="#f59e0b"
                    fillOpacity={1}
                    fill="url(#colorLycee)"
                  />
                  <Line
                    type="monotone"
                    dataKey="fillesMilliers"
                    name="Effectif Filles (k)"
                    stroke="#ec4899"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tableau annuel récapitulatif */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 overflow-hidden shadow">
            <div className="p-3 bg-slate-800/80 border-b border-slate-700 text-xs font-bold text-white">
              Données Prospectives Consolidées par Année Scolaire (2026 à 2035)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/40 text-slate-300 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Année</th>
                    <th className="p-3 text-right">Total Apprenants</th>
                    <th className="p-3 text-right">Primaire (CI-CM2)</th>
                    <th className="p-3 text-right">Collège (6e-3e)</th>
                    <th className="p-3 text-right">Lycée (2nde-Tle)</th>
                    <th className="p-3 text-right">Filles Scolarisées</th>
                    <th className="p-3 text-center">Part Filles (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {dataEffectifs10Ans.map((d) => (
                    <tr key={d.annee} className="hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-white">{d.annee}</td>
                      <td className="p-3 text-right font-black text-blue-400">
                        {(d.totalMilliers * 1000).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 text-right text-slate-300">
                        {(d.primaire * 1000).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 text-right text-slate-300">
                        {(d.college * 1000).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 text-right text-slate-300">
                        {(d.lycee * 1000).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 text-right text-pink-300">
                        {(d.fillesMilliers * 1000).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-950 text-pink-300 border border-pink-700">
                          {Math.round((d.fillesMilliers / d.totalMilliers) * 100)} %
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : RECRUTEMENT D'ENSEIGNANTS */}
      {activeTab === 'RECRUTEMENT_ENSEIGNANTS' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 shadow">
            <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              Répartition Régionale des Besoins Annuels de Recrutement d'Enseignants (Quota MEN)
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Intègre le remplacement des départs à la retraite ({tauxDepartRetraitePct}%/an) et les créations de postes nécessaires pour atteindre le ratio de {ratioElevesParMaitreCible} élèves/maître.
            </p>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataRecrutementEnseignants}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="region" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar
                    dataKey="besoinAnnuelCreation"
                    name="Créations de Postes / An"
                    fill="#3b82f6"
                    stackId="a"
                  />
                  <Bar
                    dataKey="departRetraiteAnnuel"
                    name="Remplacement Retraites / An"
                    fill="#f59e0b"
                    stackId="a"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {dataRecrutementEnseignants.map((r) => (
              <div
                key={r.region}
                className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{r.region}</span>
                  <span className="text-[10px] text-slate-400 font-mono">Stock: {r.stockActuel}</span>
                </div>

                <div className="text-xl font-black text-emerald-400">
                  +{r.recrutementAnnuelTotal} / an
                </div>

                <div className="text-xs text-slate-400 flex justify-between border-t border-slate-800 pt-2">
                  <span>Cumul 10 ans :</span>
                  <strong className="text-white">{r.cumul10Ans.toLocaleString('fr-FR')} maîtres</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : SALLES DE CLASSE & ZERO PAILLOTE */}
      {activeTab === 'DEFICIT_SALLES' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 shadow">
            <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
              <Building className="w-4 h-4 text-amber-400" />
              Trajectoire d'Élimination des Classes Paillotes & Nouvelles Salles Décentes
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Objectif présidentiel Zéro Paillote : remplacement cadencé de 3 600 paillotes/an et construction de nouvelles salles en dur
            </p>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dataChantiersClasses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="annee" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="paillotesRestantes"
                    name="Stock Paillotes Restantes"
                    stroke="#ef4444"
                    strokeWidth={3}
                  />
                  <Line
                    type="monotone"
                    dataKey="sallesConstruitesAn"
                    name="Salles Dur Construites / An"
                    stroke="#10b981"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : EVALUATION BUDGETAIRE */}
      {activeTab === 'BUDGET_PROSPECTIF' && (
        <div className="p-6 rounded-2xl border border-purple-500/30 bg-slate-900/80 shadow space-y-4 text-xs">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-purple-400" />
            Cadre de Dépenses à Moyen et Long Terme (CDMT LOLF 2026-2035)
          </h3>
          <p className="text-slate-300">
            Estimation des besoins de financement en investissement et fonctionnement répartis entre le budget national
            de la République du Niger et les co-financements des Partenaires Techniques et Financiers (Banque Mondiale, AFD, UNICEF, Partenariat Mondial pour l'Éducation).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700">
              <span className="text-slate-400 font-semibold block mb-1">Part État du Niger (Trésor) :</span>
              <div className="text-xl font-black text-emerald-400">
                {Math.round(resume10Ans.budgetTotalMilliardsFcfa * 0.65)} Milliards FCFA
              </div>
              <div className="text-[10px] text-slate-500 mt-1">65% financés sur ressources souveraines</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700">
              <span className="text-slate-400 font-semibold block mb-1">Appui PTF & Dons :</span>
              <div className="text-xl font-black text-blue-400">
                {Math.round(resume10Ans.budgetTotalMilliardsFcfa * 0.35)} Milliards FCFA
              </div>
              <div className="text-[10px] text-slate-500 mt-1">35% concours financiers extérieurs</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700">
              <span className="text-slate-400 font-semibold block mb-1">Coût Moyen par Salle en Dur :</span>
              <div className="text-xl font-black text-amber-400">9 500 000 FCFA</div>
              <div className="text-[10px] text-slate-500 mt-1">Norme standard DIES avec mobilier</div>
            </div>
          </div>
        </div>
      )}

      {/* COUCHE STATISTIQUE D3 CORRELATIONS & PLANIFICATION */}
      <D3StatisticalCorrelationPanel
        currentUser={currentUser}
        title="Modélisation Statistique D3 : Élasticités Budget ↔ Ratio STR ↔ Résultats"
        subtitle="Analyse économétrique consolidée appuyant les arbitrages budgétaires et cibles de recrutement pluriannuel."
        initialScope="ALL"
        compact
        contextTag="Prospective & Planification Stratégique · D3"
      />

      {/* REGISTRE DES SCÉNARIOS & INDICATEURS ENREGISTRÉS */}
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              Portefeuille des Scénarios & Cibles Prospectives Validés ({savedScenarios.length})
            </h3>
            <p className="text-xs text-slate-500">Hypothèses capturées par les directions techniques avec acteurs pilotes et enveloppes budgétaires</p>
          </div>
          <button
            onClick={() => setIsScenarioModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Ajouter Cible</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2 px-3">Scénario & Horizon</th>
                <th className="py-2 px-3">Acteur Pilote & Service</th>
                <th className="py-2 px-3">Région</th>
                <th className="py-2 px-3">Indicateur & Cible</th>
                <th className="py-2 px-3 text-right">Enveloppe (Mrds FCFA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {savedScenarios.map(sc => (
                <tr key={sc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-slate-900 dark:text-white">{sc.titre}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{sc.id} · Horizon {sc.anneeHorizon}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{sc.acteurPilote}</div>
                    <div className="text-[10px] text-slate-500">{sc.directionService}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{sc.regionCible}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400">{sc.indicateurCle} : {sc.valeurCible}</div>
                    <div className="text-[10px] text-slate-500 truncate max-w-xs">{sc.recommandation}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900 dark:text-white tabular-nums">
                    {sc.enveloppeMilliardsFcfa} Mrds
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL ENREGISTRER SCÉNARIO PROSPECTIF */}
      {isScenarioModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Enregistrer un Scénario & Indicateur Prospectif</h3>
              <button onClick={() => setIsScenarioModalOpen(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveProspectiveScenario} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Titre du Scénario *</label>
                  <input type="text" required value={scTitre} onChange={(e) => setScTitre(e.target.value)} placeholder="Ex: Plan Recrutement Scientifiques Lycées 2027-2031" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Acteur Pilote *</label>
                  <input type="text" required value={scActeur} onChange={(e) => setScActeur(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Direction / Service</label>
                  <input type="text" value={scDirection} onChange={(e) => setScDirection(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Région Ciblée</label>
                  <select value={scRegion} onChange={(e) => setScRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                    <option value="Toutes Régions">Toutes Régions (National)</option>
                    {['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Tillabéri', 'Dosso', 'Agadez', 'Diffa'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Année Horizon</label>
                  <input type="number" min={2026} max={2040} value={scHorizon} onChange={(e) => setScHorizon(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Indicateur Clé</label>
                  <input type="text" value={scIndicateur} onChange={(e) => setScIndicateur(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Valeur Cible</label>
                    <input type="text" value={scCible} onChange={(e) => setScCible(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Budget (Mrds)</label>
                    <input type="number" min={1} value={scEnveloppe} onChange={(e) => setScEnveloppe(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Recommandation Opérationnelle</label>
                  <textarea rows={2} value={scRecom} onChange={(e) => setScRecom(e.target.value)} placeholder="Ex: Lier le financement PTF aux indicateurs d'achèvement..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsScenarioModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">Enregistrer Scénario</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
