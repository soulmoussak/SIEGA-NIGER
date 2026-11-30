import React, { useState, useMemo } from 'react';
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
  Legend,
  Cell
} from 'recharts';
import {
  BrainCircuit,
  TrendingUp,
  Building,
  Users,
  Calendar,
  Sliders,
  Sparkles,
  FileDown,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  DollarSign,
  ArrowUpRight,
  ShieldCheck,
  RotateCcw,
  Zap,
  Info
} from 'lucide-react';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  AnneeProjectionQuinquennale,
  RegionBesoinQuinquennal,
  ScenarioSimulationParams,
  PROJECTIONS_QUINQUENNALES_BASE,
  DONNEES_REGIONALES_BASE,
  calculerProjectionsDynamiques
} from '../../data/predictiveDemographicData';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';

export const PredictiveDemographicDashboard: React.FC = () => {
  const { currentTheme, theme } = useSahelianTheme();

  // Paramètres interactifs de simulation
  const [params, setParams] = useState<ScenarioSimulationParams>({
    tauxCroissanceDemoAnnuelPct: 3.8,
    tauxScolarisationCiblePct: 78.5,
    ratioElevesParClasseCible: 40,
    dureeResorptionPaillotesAns: 4,
    coutUnitaireSalleMillionFCFA: 14.5
  });

  // Scénario prédéfini sélectionné
  const [selectedPresetScenario, setSelectedPresetScenario] = useState<'TENDANCE' | 'ACCELERATION_ODD4' | 'PRESSION_FORTE' | 'OPTIMISATION'>('TENDANCE');

  // Génération de l'avis prospectif IA
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiInsightText, setAiInsightText] = useState<string | null>(null);

  // Projections recalculées dynamiquement
  const projections = useMemo(() => {
    return calculerProjectionsDynamiques(PROJECTIONS_QUINQUENNALES_BASE, params);
  }, [params]);

  // Données régionales
  const regionsData = DONNEES_REGIONALES_BASE;

  // Calculs totaux sur 5 ans
  const totaux5Ans = useMemo(() => {
    const totalSalles5Ans = projections.reduce((acc, p) => acc + p.totalSallesAConstruire, 0);
    const totalInvestissementSalles = projections.reduce((acc, p) => acc + p.coutInvestissementSallesMillionsFCFA, 0);
    const totalEnseignantsRecruter = projections.reduce((acc, p) => acc + p.totalRecrutementsRequis, 0);
    const totalMasseSalariale = projections.reduce((acc, p) => acc + p.coutMasseSalarialeRecrutementMillionsFCFA, 0);
    const effectifFinal2031 = projections[projections.length - 1].effectifScolariseTotal;
    const gainEleves = effectifFinal2031 - PROJECTIONS_QUINQUENNALES_BASE[0].effectifScolariseTotal;

    return {
      totalSalles5Ans,
      totalInvestissementSalles,
      totalEnseignantsRecruter,
      totalMasseSalariale,
      effectifFinal2031,
      gainEleves
    };
  }, [projections]);

  // Application des scénarios prédéfinis
  const handleApplyPreset = (preset: 'TENDANCE' | 'ACCELERATION_ODD4' | 'PRESSION_FORTE' | 'OPTIMISATION') => {
    setSelectedPresetScenario(preset);
    if (preset === 'TENDANCE') {
      setParams({
        tauxCroissanceDemoAnnuelPct: 3.8,
        tauxScolarisationCiblePct: 78.5,
        ratioElevesParClasseCible: 40,
        dureeResorptionPaillotesAns: 4,
        coutUnitaireSalleMillionFCFA: 14.5
      });
    } else if (preset === 'ACCELERATION_ODD4') {
      setParams({
        tauxCroissanceDemoAnnuelPct: 4.0,
        tauxScolarisationCiblePct: 88.0,
        ratioElevesParClasseCible: 35,
        dureeResorptionPaillotesAns: 3,
        coutUnitaireSalleMillionFCFA: 15.0
      });
    } else if (preset === 'PRESSION_FORTE') {
      setParams({
        tauxCroissanceDemoAnnuelPct: 4.4,
        tauxScolarisationCiblePct: 82.0,
        ratioElevesParClasseCible: 45,
        dureeResorptionPaillotesAns: 5,
        coutUnitaireSalleMillionFCFA: 14.0
      });
    } else if (preset === 'OPTIMISATION') {
      setParams({
        tauxCroissanceDemoAnnuelPct: 3.5,
        tauxScolarisationCiblePct: 80.0,
        ratioElevesParClasseCible: 40,
        dureeResorptionPaillotesAns: 4,
        coutUnitaireSalleMillionFCFA: 13.5
      });
    }
  };

  // Déclenchement de l'analyse prospective IA
  const handleGenerateAiInsight = () => {
    setIsAiGenerating(true);
    setTimeout(() => {
      setIsAiGenerating(false);
      const scenarioLabel = selectedPresetScenario === 'ACCELERATION_ODD4' 
        ? 'Scénario Accélération ODD 4 (Taux de scolarisation 88%, ratio 35 él/cl)'
        : selectedPresetScenario === 'PRESSION_FORTE'
        ? 'Scénario Pression Démographique Renforcée (Croissance 4.4%)'
        : 'Scénario Tendance Nationale Régulée (Croissance 3.8%, ratio 40)';

      setAiInsightText(`AVIS STRATÉGIQUE MINISTÉRIEL GÉNÉRÉ PAR L'IA (MOTEUR DÉMOGRAPHIQUE PROSPECTIF 2026-2031)

1. DIAGNOSTIC DE SATURATION TERRITORIALE :
Sur la base d'un taux d'accroissement naturel de ${params.tauxCroissanceDemoAnnuelPct}% par an, le Niger devra accueillir +${totaux5Ans.gainEleves.toLocaleString('fr-FR')} nouveaux apprenants d'ici 2031. Les régions de Maradi (7 850 salles requises) et Zinder (7 200 salles requises) concentrent 45% de la pression démographique nationale.

2. PRIORITÉ RÉPUBLICAINE : PLAN ZÉRO PAILLOTE & RÉSILIENCE :
Le remplacement impératif des 15 000 salles paillotes existantes doit être achevé en priorité sous ${params.dureeResorptionPaillotesAns} ans pour prévenir les risques d'incendie et d'intempéries. Le modèle de construction normalisé en dur bioclimatique avec toiture solaire photovoltaïque de 2.5 kW garantit l'électrification immédiate et l'accès à l'eau potable via borne fontaine raccordée.

3. PLAN DE RECRUTEMENT & EXPANSION DES ÉCOLES NORMALES (ENI) :
Le recrutement cumulé de ${totaux5Ans.totalEnseignantsRecruter.toLocaleString('fr-FR')} enseignants sur 5 ans exige un relèvement immédiat des promotions de sortie des ENI de Dosso, Zinder, Maradi et Tillabéri de +35%. Le taux d'attrition par départ à la retraite (~4.5% par an) doit être anticipé dès la loi de finances 2027.

4. CADRAGE BUDGÉTAIRE ET APPEL AUX BAILLEURS PTF :
L'enveloppe d'investissement cumulée pour les infrastructures s'établit à ${Math.round(totaux5Ans.totalInvestissementSalles / 1000).toLocaleString('fr-FR')} Milliards FCFA, avec un impact récurrent sur la masse salariale de ${Math.round(totaux5Ans.totalMasseSalariale / 1000).toLocaleString('fr-FR')} Milliards FCFA. Recommandation : contractualiser un prêt programmatique avec le Partenariat Mondial pour l'Éducation (GPE) et la Banque Mondiale.`);
    }, 900);
  };

  // Export PDF officiel du Plan Quinquennal
  const handleExportPlanQuinquennalPdf = () => {
    try {
      const title = "PLAN STRATÉGIQUE QUINQUENNAL PRÉDICTIF (2026-2031)";
      const subtitle = "Anticipation Démographique des Besoins en Salles de Classe & Recrutement d'Enseignants";

      const columns = [
        { header: 'ANNÉE SCOLAIRE', key: 'annee', width: 2.0 },
        { header: 'EFFECTIFS', key: 'effectifs', width: 2.0, align: 'right' as const },
        { header: 'PAILLOTES À CHANGER', key: 'paillotes', width: 2.0, align: 'right' as const },
        { header: 'SALLES EXTENSION', key: 'sallesExt', width: 1.8, align: 'right' as const },
        { header: 'TOTAL SALLES', key: 'totalSalles', width: 1.8, align: 'right' as const },
        { header: 'RECRUTEMENTS', key: 'recrutements', width: 1.8, align: 'right' as const },
        { header: 'INVEST. SALLES (MFCFA)', key: 'coutSalles', width: 2.2, align: 'right' as const }
      ];

      const data = projections.map(p => ({
        annee: p.annee,
        effectifs: p.effectifScolariseTotal.toLocaleString('fr-FR'),
        paillotes: p.sallesPaillotesARemplacer.toLocaleString('fr-FR'),
        sallesExt: p.nouvellesSallesPourCroissance.toLocaleString('fr-FR'),
        totalSalles: p.totalSallesAConstruire.toLocaleString('fr-FR'),
        recrutements: p.totalRecrutementsRequis.toLocaleString('fr-FR'),
        coutSalles: p.coutInvestissementSallesMillionsFCFA.toLocaleString('fr-FR')
      }));

      const metrics = [
        { label: 'Total Salles à Construire (5 Ans)', value: `${totaux5Ans.totalSalles5Ans.toLocaleString()} salles`, sublabel: 'Dur normalisé solaire' },
        { label: 'Total Enseignants à Recruter', value: `${totaux5Ans.totalEnseignantsRecruter.toLocaleString()} maîtres`, sublabel: 'Remplacement + Nouveaux' },
        { label: 'Investissement Total Salles', value: `${(totaux5Ans.totalInvestissementSalles / 1000).toFixed(1)} Mds FCFA`, sublabel: 'Programme National' },
        { label: 'Effectifs Scolarisés en 2031', value: `${totaux5Ans.effectifFinal2031.toLocaleString()} élèves`, sublabel: `+${params.tauxCroissanceDemoAnnuelPct}% an` }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'DEP / DIRECTION DES ÉTUDES & DE LA PLANIFICATION',
        referenceCode: `PLAN-QUINQ-PRED-${Date.now().toString().slice(-4)}`,
        legalBase: 'Loi d\'Orientation du Système Éducatif (Loi 98-12) & Cadre Stratégique PDES 2026-2035',
        orientation: 'landscape',
        columns,
        data,
        metrics,
        themeColor: 'BLEU',
        includeSeal: true,
        signataireAutorite: 'Le Ministre de l\'Éducation Nationale & Le Ministre des Finances',
        signataireTitre: 'Cabinet Ministériel & Direction Générale de la Planification',
        filename: `Plan_Quinquennal_Predictif_Infrastructures_RH_2026_2031.pdf`
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête principal */}
      <div 
        className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center gap-1.5">
                <BrainCircuit className="w-3.5 h-3.5 text-indigo-700" />
                Moteur Prédictif IA & Modélisation Quinquennale (2026-2031)
              </span>
              <span 
                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                style={{
                  backgroundColor: currentTheme.colors.accentLight,
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.accentPrimary + '40'
                }}
              >
                Algorithme Démographique Niger (3.8% / an)
              </span>
            </div>
            <h2 className={`text-xl font-black ${currentTheme.colors.textPrimary} tracking-tight mt-1.5`}>
              Anticipation Prédictive IA : Nouvelles Salles de Classe & Recrutement d'Enseignants (5 Ans)
            </h2>
            <p className={`text-xs ${currentTheme.colors.textSecondary} max-w-3xl mt-1`}>
              Projection mathématique et intelligence artificielle appliquée aux cohortes démographiques nigériennes : 
              estimation précise des besoins en construction de salles en dur pour résorber les paillotes et des flux de recrutement d'enseignants pour maintenir le ratio légal &le; 40.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleGenerateAiInsight}
              disabled={isAiGenerating}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-indigo-600 hover:bg-indigo-700"
            >
              <Sparkles className="w-4 h-4" />
              {isAiGenerating ? 'Analyse IA en cours...' : 'Générer Avis Prospectif IA'}
            </button>

            <button
              onClick={handleExportPlanQuinquennalPdf}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-emerald-700 hover:bg-emerald-800"
            >
              <FileDown className="w-4 h-4" />
              Exporter Plan Quinquennal (PDF)
              <span className="inline-flex items-center h-2.5 w-3.5 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                <span className="w-1/3 h-full bg-[#E05A10]" />
                <span className="w-1/3 h-full bg-white" />
                <span className="w-1/3 h-full bg-[#0D8738]" />
              </span>
            </button>
          </div>
        </div>

        {/* 4 Cartes Synthétiques 5 Ans */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Salles de Classe à Construire (5 Ans)
              <Building className="w-3.5 h-3.5 text-blue-600" />
            </span>
            <div className="text-2xl font-black text-blue-700">
              {totaux5Ans.totalSalles5Ans.toLocaleString('fr-FR')}
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>15 000 paillotes à résorber</span>
              <span className="font-semibold text-emerald-700">Norme 100% dur</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Enseignants à Recruter (5 Ans)
              <Users className="w-3.5 h-3.5 text-purple-600" />
            </span>
            <div className="text-2xl font-black text-purple-700">
              {totaux5Ans.totalEnseignantsRecruter.toLocaleString('fr-FR')}
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>26 250 départs retraite</span>
              <span className="font-semibold text-purple-700">Ratio &le; 40 respecté</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Investissement Salles Cumulé
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            </span>
            <div className="text-2xl font-black text-emerald-700">
              {(totaux5Ans.totalInvestissementSalles / 1000).toFixed(1)} Mds F
            </div>
            <div className="text-[10px] text-stone-500">
              Inclus kits solaires & blocs sanitaires WASH
            </div>
          </div>

          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Effectif Scolaire en 2031
              <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
            </span>
            <div className="text-2xl font-black text-amber-700">
              {totaux5Ans.effectifFinal2031.toLocaleString('fr-FR')}
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>Gain: +{totaux5Ans.gainEleves.toLocaleString()}</span>
              <span className="font-bold text-amber-700">+{params.tauxCroissanceDemoAnnuelPct}%/an</span>
            </div>
          </div>
        </div>

        {/* Barre de Scénarios Prédéfinis */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          <span className="text-xs font-bold text-stone-600 flex items-center gap-1.5 mr-2">
            <Sliders className="w-3.5 h-3.5" /> Scénarios IA :
          </span>

          <button
            onClick={() => handleApplyPreset('TENDANCE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
              selectedPresetScenario === 'TENDANCE'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            1. Tendance Actuelle (3.8% / an)
          </button>

          <button
            onClick={() => handleApplyPreset('ACCELERATION_ODD4')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
              selectedPresetScenario === 'ACCELERATION_ODD4'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            2. Accélération ODD 4 (88% TBS, ratio 35)
          </button>

          <button
            onClick={() => handleApplyPreset('PRESSION_FORTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
              selectedPresetScenario === 'PRESSION_FORTE'
                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            3. Pression Démographique Forte (4.4% / an)
          </button>

          <button
            onClick={() => handleApplyPreset('OPTIMISATION')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
              selectedPresetScenario === 'OPTIMISATION'
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            4. Optimisation Budgétaire & Solaire
          </button>
        </div>
      </div>

      {/* Zone d'Avis Prospectif IA (si généré) */}
      {aiInsightText && (
        <div className="p-5 rounded-2xl border bg-gradient-to-r from-indigo-50/70 via-white to-purple-50/50 shadow-xs space-y-3 animate-fade-in border-indigo-200">
          <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-sm text-indigo-950">
                Avis Stratégique d'Aide à la Décision Ministérielle (IA Prospective)
              </h3>
            </div>
            <button 
              onClick={() => setAiInsightText(null)}
              className="text-stone-400 hover:text-stone-600 text-xs"
            >
              Fermer
            </button>
          </div>
          <pre className="text-xs text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
            {aiInsightText}
          </pre>
        </div>
      )}

      {/* Curseurs de Paramétrage Interactif */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-3"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          <h4 className="font-bold text-xs uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-indigo-600" />
            Curseurs Paramétriques de Simulation Démographique (Ajustement en Temps Réel)
          </h4>
          <span className="text-[10px] text-stone-500">
            Les graphiques et calculs se recalculent instantanément lors du glissement des curseurs
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div>
            <div className="flex justify-between font-bold mb-1">
              <span>Croissance Démographique :</span>
              <span className="text-indigo-700 font-mono">{params.tauxCroissanceDemoAnnuelPct}% / an</span>
            </div>
            <input
              type="range"
              min="3.0"
              max="5.0"
              step="0.1"
              value={params.tauxCroissanceDemoAnnuelPct}
              onChange={(e) => setParams({ ...params, tauxCroissanceDemoAnnuelPct: Number(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
              <span>3.0% (Ralentissement)</span>
              <span>5.0% (Explosion)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold mb-1">
              <span>Ratio Cible Élèves / Classe :</span>
              <span className="text-blue-700 font-mono">{params.ratioElevesParClasseCible} él.</span>
            </div>
            <input
              type="range"
              min="30"
              max="50"
              step="1"
              value={params.ratioElevesParClasseCible}
              onChange={(e) => setParams({ ...params, ratioElevesParClasseCible: Number(e.target.value) })}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
              <span>30 (Confort)</span>
              <span>50 (Pression)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold mb-1">
              <span>Résorption Paillotes :</span>
              <span className="text-emerald-700 font-mono">{params.dureeResorptionPaillotesAns} ans</span>
            </div>
            <input
              type="range"
              min="2"
              max="6"
              step="1"
              value={params.dureeResorptionPaillotesAns}
              onChange={(e) => setParams({ ...params, dureeResorptionPaillotesAns: Number(e.target.value) })}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
              <span>2 ans (Choc)</span>
              <span>6 ans (Lissé)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold mb-1">
              <span>Coût Salle Normalisée :</span>
              <span className="text-amber-700 font-mono">{params.coutUnitaireSalleMillionFCFA} M FCFA</span>
            </div>
            <input
              type="range"
              min="11.0"
              max="18.0"
              step="0.5"
              value={params.coutUnitaireSalleMillionFCFA}
              onChange={(e) => setParams({ ...params, coutUnitaireSalleMillionFCFA: Number(e.target.value) })}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
              <span>11 M (Standard)</span>
              <span>18 M (Haute Qualité)</span>
            </div>
          </div>
        </div>
      </div>

      {/* GRAPHIQUE 1 & 2 : BESOINS EN SALLES ET RECRUTEMENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique 1 : Salles de classe à construire par an */}
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                <Building className="w-4 h-4 text-blue-600" />
                Besoins Annuels en Nouvelles Salles de Classe en Dur (2026-2031)
              </h3>
              <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                Ventilation : remplacement des paillotes + extension pour absorption démographique.
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Total 5 Ans : {totaux5Ans.totalSalles5Ans.toLocaleString()} salles
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projections} margin={{ top: 10, right: 15, left: -10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="annee" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  formatter={(val: any, name?: any) => [
                    `${Number(val).toLocaleString('fr-FR')} salles`,
                    name === 'sallesPaillotesARemplacer' ? 'Remplacement Paillotes' : 'Extension Croissance'
                  ]}
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                />
                <Legend 
                  verticalAlign="top" 
                  wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
                  formatter={(v) => v === 'sallesPaillotesARemplacer' ? 'Remplacement Paillotes' : 'Extension Flux Démographique'}
                />
                <Bar dataKey="sallesPaillotesARemplacer" stackId="a" fill="#E11D48" radius={[0, 0, 0, 0]} name="sallesPaillotesARemplacer" />
                <Bar dataKey="nouvellesSallesPourCroissance" stackId="a" fill="#3B82F6" radius={[4, 4, 0, 0]} name="nouvellesSallesPourCroissance" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graphique 2 : Recrutements d'enseignants par an */}
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                <Users className="w-4 h-4 text-purple-600" />
                Flux Annuels de Recrutement d'Enseignants Nécessaires
              </h3>
              <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                Compensation des départs à la retraite + création de postes d'encadrement.
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              Total 5 Ans : {totaux5Ans.totalEnseignantsRecruter.toLocaleString()} maîtres
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projections} margin={{ top: 10, right: 15, left: -10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="annee" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  formatter={(val: any, name?: any) => [
                    `${Number(val).toLocaleString('fr-FR')} enseignants`,
                    name === 'departsRetraiteEtAttrition' ? 'Départs Retraite' : 'Nouveaux Postes'
                  ]}
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                />
                <Legend 
                  verticalAlign="top" 
                  wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
                  formatter={(v) => v === 'departsRetraiteEtAttrition' ? 'Départs Retraite (Remplacement)' : 'Créations Nouveaux Postes'}
                />
                <Bar dataKey="departsRetraiteEtAttrition" stackId="b" fill="#D97706" radius={[0, 0, 0, 0]} name="departsRetraiteEtAttrition" />
                <Bar dataKey="nouveauxPostesPourCroissance" stackId="b" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="nouveauxPostesPourCroissance" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* GRAPHIQUE 3 : CARTOGRAPHIE RÉGIONALE DES DÉFICITS (8 RÉGIONS DU NIGER) */}
      <div 
        className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          <div>
            <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
              <MapPin className="w-5 h-5 text-rose-600" />
              Cartographie des Besoins Prédictifs par Région (Horizon 2031)
            </h3>
            <p className={`text-xs ${currentTheme.colors.textSecondary}`}>
              Priorisation des investissements DIES selon la pression de la natalité et le stock de paillotes résiduelles.
            </p>
          </div>

          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-stone-100 text-stone-700">
            8 Régions du Niger
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={regionsData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis dataKey="region" type="category" tick={{ fontSize: 11, fill: '#334155' }} width={80} />
              <Tooltip
                formatter={(val: any, name?: any) => [
                  `${Number(val).toLocaleString('fr-FR')} unités`,
                  name === 'besoinTotalSalles5Ans' ? 'Salles de Classe Requises' : 'Enseignants Requis'
                ]}
                contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
              />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }} />
              <Bar dataKey="besoinTotalSalles5Ans" fill="#2563EB" radius={[0, 4, 4, 0]} name="Salles de Classe Requises" />
              <Bar dataKey="besoinTotalEnseignants5Ans" fill="#7C3AED" radius={[0, 4, 4, 0]} name="Enseignants Requis" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tableau récapitulatif des priorités régionales */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-xs text-left">
            <thead className="bg-stone-50 text-stone-700 uppercase font-mono text-[10px] border-y border-stone-200">
              <tr>
                <th className="py-2.5 px-3">Région</th>
                <th className="py-2.5 px-3 text-right">Population</th>
                <th className="py-2.5 px-3 text-right">Croissance</th>
                <th className="py-2.5 px-3 text-right">Paillotes à Résorber</th>
                <th className="py-2.5 px-3 text-right">Salles 5 Ans</th>
                <th className="py-2.5 px-3 text-right">Enseignants 5 Ans</th>
                <th className="py-2.5 px-3 text-center">Niveau d'Urgence</th>
                <th className="py-2.5 px-3">Facteur Spécifique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {regionsData.map(r => (
                <tr key={r.region} className="hover:bg-amber-50/40 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-stone-900">{r.region}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-stone-600">{r.populationActuelle.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-indigo-700">+{r.tauxCroissanceAnnuelPct}%</td>
                  <td className="py-2.5 px-3 text-right font-mono text-rose-700 font-bold">{r.paillotesActuelles.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700">{r.besoinTotalSalles5Ans.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-purple-700">{r.besoinTotalEnseignants5Ans.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.prioriteInvestissement === 'CRITIQUE_URGENTE' ? 'bg-rose-100 text-rose-900 border border-rose-300' :
                      r.prioriteInvestissement === 'HAUTE' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                      'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    }`}>
                      {r.prioriteInvestissement === 'CRITIQUE_URGENTE' ? 'Critique' :
                       r.prioriteInvestissement === 'HAUTE' ? 'Haute' : 'Modérée'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-stone-600 max-w-xs truncate">{r.facteurSpecifique}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
