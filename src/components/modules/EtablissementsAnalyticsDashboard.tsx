import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  Users, 
  Building2, 
  GraduationCap, 
  DollarSign, 
  Briefcase, 
  HeartHandshake,
  TrendingUp,
  TrendingDown,
  Award,
  UserMinus,
  FileDown,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { FicheDetailleeEtablissement } from '../../data/etablissementsDetailData';
import { useSahelianTheme } from '../../context/ThemeContext';
import { 
  SYNTHESE_TRIENNALE_NATIONALE, 
  ETABLISSEMENTS_PERFORMANCE_TRIENNALE,
  AnneePerformanceData 
} from '../../data/etablissementsKpisTriennauxData';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';

interface EtablissementsAnalyticsDashboardProps {
  etablissements: FicheDetailleeEtablissement[];
  onSelectEtablissement?: (etabId: string) => void;
}

export const EtablissementsAnalyticsDashboard: React.FC<EtablissementsAnalyticsDashboardProps> = ({
  etablissements,
  onSelectEtablissement
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne au tableau de bord
  const [activeAnalyticsView, setActiveAnalyticsView] = useState<'KPIS_TRIENNAUX' | 'RATIOS_EQUIPEMENTS'>('KPIS_TRIENNAUX');

  // Filtre d'année pour l'analyse détaillée
  const [selectedAnnee, setSelectedAnnee] = useState<string>('TOUS_3_ANS');
  const [selectedCycleFilter, setSelectedCycleFilter] = useState<'TOUS' | 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'FPT'>('TOUS');

  // Données Triennales
  const donneesTriennales = SYNTHESE_TRIENNALE_NATIONALE;
  const performanceEtabs = ETABLISSEMENTS_PERFORMANCE_TRIENNALE;

  // Calculs synthétiques triennaux
  const anneeRecente = donneesTriennales[donneesTriennales.length - 1]; // 2025-2026
  const anneeBase = donneesTriennales[0]; // 2023-2024

  const croissanceEffectifsPct = Number((((anneeRecente.effectifTotal - anneeBase.effectifTotal) / anneeBase.effectifTotal) * 100).toFixed(1));
  const gainReussitePoints = Number((anneeRecente.tauxReussiteGlobalPct - anneeBase.tauxReussiteGlobalPct).toFixed(1));
  const baisseAbandonPoints = Number((anneeBase.tauxAbandonGlobalPct - anneeRecente.tauxAbandonGlobalPct).toFixed(1));

  // Préparation des données pour le graphique comparatif des 3 années
  const graphEvolutionEffectifs = useMemo(() => {
    return donneesTriennales.map(d => ({
      annee: d.anneeScolaire,
      label: d.anneeLabel,
      total: d.effectifTotal,
      garcons: d.garcons,
      filles: d.filles,
      primaire: d.repartitionParCycle.primaire,
      college: d.repartitionParCycle.college,
      lycee: d.repartitionParCycle.lycee,
      fpt: d.repartitionParCycle.fpt
    }));
  }, [donneesTriennales]);

  // Préparation du graphique du Taux de Réussite
  const graphTauxReussite = useMemo(() => {
    return donneesTriennales.map(d => ({
      annee: d.anneeScolaire,
      label: d.anneeLabel,
      reussiteGlobale: d.tauxReussiteGlobalPct,
      reussiteGarcons: d.tauxReussiteGarconsPct,
      reussiteFilles: d.tauxReussiteFillesPct,
      cfepd: d.reussiteParExamen.cfepd,
      bepc: d.reussiteParExamen.bepc,
      bac: d.reussiteParExamen.bac,
      fpt: d.reussiteParExamen.fpt,
      cibleNationale: 75.0 // Cible PDES
    }));
  }, [donneesTriennales]);

  // Préparation du graphique du Taux d'Abandon
  const graphTauxAbandon = useMemo(() => {
    return donneesTriennales.map(d => ({
      annee: d.anneeScolaire,
      label: d.anneeLabel,
      abandonGlobal: d.tauxAbandonGlobalPct,
      abandonGarcons: d.tauxAbandonGarconsPct,
      abandonFilles: d.tauxAbandonFillesPct,
      primaire: d.abandonParCycle.primaire,
      college: d.abandonParCycle.college,
      lycee: d.abandonParCycle.lycee,
      fpt: d.abandonParCycle.fpt,
      seuilCritique: 5.0
    }));
  }, [donneesTriennales]);

  // Causes d'abandon (de l'année récente)
  const causesAbandonData = useMemo(() => {
    const selected = selectedAnnee === '2023-2024' ? donneesTriennales[0] :
                     selectedAnnee === '2024-2025' ? donneesTriennales[1] :
                     anneeRecente;
    const colors = ['#EF4444', '#F97316', '#EAB308', '#3B82F6', '#8B5CF6'];
    return selected.causesAbandon.map((c, i) => ({
      name: c.cause,
      value: c.pourcentage,
      action: c.actionAttenuante,
      color: colors[i % colors.length]
    }));
  }, [selectedAnnee, donneesTriennales, anneeRecente]);

  // Synthèse globale (KPIs statiques des fiches en cours)
  const kpis = useMemo(() => {
    let totalEleves = 0;
    let totalGarcons = 0;
    let totalFilles = 0;
    let totalEnseignants = 0;
    let totalTitulaires = 0;
    let totalContractuels = 0;
    let totalClasses = 0;
    let totalBoursiers = 0;
    let totalEDI = 0;
    let totalOrphelins = 0;
    let budgetTotalCoges = 0;

    etablissements.forEach(e => {
      totalEleves += e.effectifsConsolides.eleves.total;
      totalGarcons += e.effectifsConsolides.eleves.garcons;
      totalFilles += e.effectifsConsolides.eleves.filles;
      totalEnseignants += e.effectifsConsolides.enseignants.total;
      totalTitulaires += e.effectifsConsolides.enseignants.titulairesEtat;
      totalContractuels += e.effectifsConsolides.enseignants.contractuels;
      totalClasses += e.repartitionClasses.totalClasses;
      totalBoursiers += e.effectifsConsolides.eleves.boursiers;
      totalEDI += e.effectifsConsolides.eleves.deplacesRefugiesEDI;
      totalOrphelins += e.effectifsConsolides.eleves.orphelinsPrisEnCharge;
      budgetTotalCoges += e.coges.soldeAnnuelFCFA;
    });

    const ratioMoyen = totalEnseignants > 0 ? (totalEleves / totalEnseignants).toFixed(1) : '0';
    const pariteFilles = totalEleves > 0 ? ((totalFilles / totalEleves) * 100).toFixed(1) : '0';

    return {
      totalEtablissements: etablissements.length,
      totalEleves,
      totalGarcons,
      totalFilles,
      pariteFilles,
      totalEnseignants,
      totalTitulaires,
      totalContractuels,
      ratioMoyen,
      totalClasses,
      totalBoursiers,
      totalEDI,
      totalOrphelins,
      budgetTotalCoges
    };
  }, [etablissements]);

  // Effectifs par établissement (BarChart)
  const effectifsParEtab = useMemo(() => {
    return etablissements.map(e => ({
      id: e.id,
      name: e.nom.length > 20 ? e.nom.substring(0, 18) + '...' : e.nom,
      fullName: e.nom,
      garcons: e.effectifsConsolides.eleves.garcons,
      filles: e.effectifsConsolides.eleves.filles,
      totalEleves: e.effectifsConsolides.eleves.total,
      enseignants: e.effectifsConsolides.enseignants.total,
      titulaires: e.effectifsConsolides.enseignants.titulairesEtat,
      contractuels: e.effectifsConsolides.enseignants.contractuels,
      classes: e.repartitionClasses.totalClasses
    }));
  }, [etablissements]);

  // Répartition des classes par catégorie d'établissement
  const repartitionCategories = useMemo(() => {
    let classesPrimaire = 0;
    let classesCollege = 0;
    let classesLycee = 0;
    let classesTechnique = 0;

    etablissements.forEach(e => {
      classesPrimaire += e.repartitionClasses.classesPrimaire;
      classesCollege += e.repartitionClasses.classesCollegeSecondaire;
      classesLycee += e.repartitionClasses.classesLyceeGeneral;
      classesTechnique += e.repartitionClasses.classesTechniqueFPT;
    });

    return [
      { name: 'Écoles Primaires (CI-CM2)', value: classesPrimaire, color: '#0D8738' },
      { name: 'Collèges CEG (6ème-3ème)', value: classesCollege, color: '#2563EB' },
      { name: 'Lycées Généraux (2nde-Tle)', value: classesLycee, color: '#9333EA' },
      { name: 'Enseignement Technique FPT', value: classesTechnique, color: '#D97706' }
    ].filter(item => item.value > 0);
  }, [etablissements]);

  // Ventilation des sources de financement
  const sourcesFinancement = useMemo(() => {
    const agg: Record<string, number> = {
      'Budget État (Prog 021)': 0,
      'Communautaire (COGES)': 0,
      'Partenaires PTF (Bailleurs)': 0,
      'Privé / Promoteur': 0,
      'Orphelinat / Caritatif': 0
    };

    etablissements.forEach(e => {
      e.sourcesFinancement.forEach(sf => {
        if (sf.source === 'ETATIQUE') agg['Budget État (Prog 021)'] += sf.pourcentage;
        else if (sf.source === 'COMMUNAUTAIRE_CGDES') agg['Communautaire (COGES)'] += sf.pourcentage;
        else if (sf.source === 'PARTENAIRE_PTF') agg['Partenaires PTF (Bailleurs)'] += sf.pourcentage;
        else if (sf.source === 'PRIVE') agg['Privé / Promoteur'] += sf.pourcentage;
        else if (sf.source === 'ORPHELINAT') agg['Orphelinat / Caritatif'] += sf.pourcentage;
      });
    });

    return Object.entries(agg)
      .map(([name, sum], idx) => ({
        name,
        value: Math.round(sum / (etablissements.length || 1)),
        color: ['#0D8738', '#C25E20', '#2563EB', '#7C3AED', '#DB2777'][idx]
      }))
      .filter(item => item.value > 0);
  }, [etablissements]);

  // Taux de couverture en équipements didactiques indispensables
  const equipementsCouverture = useMemo(() => {
    const agg: Record<string, { requis: number; disponible: number; critique: boolean }> = {};

    etablissements.forEach(e => {
      e.classes.forEach(c => {
        c.equipements.forEach(eq => {
          const key = eq.designation;
          if (!agg[key]) {
            agg[key] = { requis: 0, disponible: 0, critique: eq.critiquePourCours };
          }
          agg[key].requis += eq.quantiteRequise;
          agg[key].disponible += eq.quantiteDisponible;
        });
      });
    });

    return Object.entries(agg).map(([designation, data]) => {
      const taux = data.requis > 0 ? Math.round((data.disponible / data.requis) * 100) : 100;
      return {
        equipement: designation.length > 20 ? designation.substring(0, 18) + '...' : designation,
        nomComplet: designation,
        requis: data.requis,
        disponible: data.disponible,
        tauxCouverture: Math.min(taux, 100),
        deficit: Math.max(data.requis - data.disponible, 0),
        critique: data.critique,
        statut: taux >= 90 ? 'Conforme' : taux >= 75 ? 'Vigilance' : 'Déficit Critique'
      };
    });
  }, [etablissements]);

  // Scolarisation Inclusive : Déplacés Internes EDI, Boursiers et Orphelins
  const scolarisationInclusive = useMemo(() => {
    return etablissements.map(e => ({
      name: e.nom.length > 16 ? e.nom.substring(0, 14) + '...' : e.nom,
      deplacesEDI: e.effectifsConsolides.eleves.deplacesRefugiesEDI,
      orphelins: e.effectifsConsolides.eleves.orphelinsPrisEnCharge,
      boursiers: e.effectifsConsolides.eleves.boursiers,
      totalVulnerable: e.effectifsConsolides.eleves.deplacesRefugiesEDI + 
                       e.effectifsConsolides.eleves.orphelinsPrisEnCharge + 
                       e.effectifsConsolides.eleves.boursiers
    }));
  }, [etablissements]);

  // Export PDF Officiel du Bilan Triennal de Performance (MEN Niger)
  const handleExportRapportTriennalPdf = () => {
    try {
      const title = "BILAN TRIENNAL DES INDICATEURS DE PERFORMANCE SCOLAIRE (2023-2026)";
      const subtitle = "Ministère de l'Éducation Nationale du Niger - Direction des Statistiques et de l'Informatique (DSI)";

      const columns = [
        { header: 'ANNÉE SCOLAIRE', key: 'annee', width: 2.2 },
        { header: 'EFFECTIF TOTAL', key: 'effectif', width: 1.8, align: 'right' as const },
        { header: 'GARÇONS', key: 'garcons', width: 1.4, align: 'right' as const },
        { header: 'FILLES', key: 'filles', width: 1.4, align: 'right' as const },
        { header: 'PARITÉ (%)', key: 'parite', width: 1.4, align: 'center' as const },
        { header: 'RÉUSSITE (%)', key: 'reussite', width: 1.6, align: 'right' as const },
        { header: 'ABANDON (%)', key: 'abandon', width: 1.6, align: 'right' as const },
        { header: 'OBJECTIF PDES', key: 'objectif', width: 2.2, align: 'center' as const }
      ];

      const data = donneesTriennales.map(d => ({
        annee: d.anneeLabel,
        effectif: d.effectifTotal.toLocaleString('fr-FR'),
        garcons: d.garcons.toLocaleString('fr-FR'),
        filles: d.filles.toLocaleString('fr-FR'),
        parite: `${d.tauxPariteFillesPct}%`,
        reussite: `${d.tauxReussiteGlobalPct}%`,
        abandon: `${d.tauxAbandonGlobalPct}%`,
        objectif: d.tauxReussiteGlobalPct >= 75 ? 'ATTEINT (>= 75%)' : 'EN COURS (Cible 75%)'
      }));

      const metrics = [
        { label: 'Croissance Effectifs 3 Ans', value: `+${croissanceEffectifsPct}%`, sublabel: 'Progression globale' },
        { label: 'Gain Taux Réussite', value: `+${gainReussitePoints} pts`, sublabel: 'Moyenne nationale' },
        { label: 'Baisse Taux Abandon', value: `-${baisseAbandonPoints} pts`, sublabel: 'Sous seuil 5%' },
        { label: 'Parité Actuelle Filles', value: `${anneeRecente.tauxPariteFillesPct}%`, sublabel: 'Cible 50%' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'DSI / DIRECTION DES STATISTIQUES & DE L\'INFORMATIQUE',
        referenceCode: `RAP-PERF-TRIENNAL-2026-${Date.now().toString().slice(-4)}`,
        legalBase: 'Arrêté d\'évaluation des performances scolaires triennales et de pilotage du PDES (Loi 98-12)',
        orientation: 'landscape',
        columns,
        data,
        metrics,
        themeColor: 'EMERAUDE',
        includeSeal: true,
        signataireAutorite: 'Le Directeur Général de la DSI & Le Secrétaire Général du MEN',
        signataireTitre: 'Cabinet du Ministère de l\'Éducation Nationale',
        filename: `Rapport_Triennal_Performance_Scolaire_2023_2026.pdf`
      });
    } catch (err) {
      console.error("Erreur lors de l'export du rapport triennal", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête principal du tableau de bord */}
      <div 
        className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-purple-100 text-purple-900 border border-purple-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                Tableau de Bord National des Indicateurs de Performance (KPIs)
              </span>
              <span 
                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                style={{
                  backgroundColor: currentTheme.colors.accentLight,
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.accentPrimary + '40'
                }}
              >
                Suivi Triennal 2023-2026 · Titre I Loi 98-12
              </span>
            </div>
            <h2 className={`text-2xl font-black ${currentTheme.colors.textPrimary} tracking-tight mt-1.5`}>
              Indicateurs de Performance, Taux de Réussite & Ratios Scolaires
            </h2>
            <p className={`text-xs ${currentTheme.colors.textSecondary} max-w-3xl mt-1`}>
              Pilotage stratégique de l'éducation : analyse de l'évolution des effectifs sur les trois dernières années, 
              suivi du taux de réussite aux examens nationaux (CFEPD, BEPC, BAC, FPT), réduction de l'abandon scolaire et couverture des équipements didactiques.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleExportRapportTriennalPdf}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-emerald-700 hover:bg-emerald-800"
            >
              <FileDown className="w-4 h-4" />
              Exporter Bilan Triennal (PDF)
              <span className="inline-flex items-center h-2.5 w-3.5 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                <span className="w-1/3 h-full bg-[#E05A10]" />
                <span className="w-1/3 h-full bg-white" />
                <span className="w-1/3 h-full bg-[#0D8738]" />
              </span>
            </button>
          </div>
        </div>

        {/* Sélecteur d'onglets internes du dashboard */}
        <div 
          className="flex flex-wrap gap-2 pt-3 border-t"
          style={{ borderColor: currentTheme.colors.borderColorHex }}
        >
          <button
            onClick={() => setActiveAnalyticsView('KPIS_TRIENNAUX')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeAnalyticsView === 'KPIS_TRIENNAUX'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeAnalyticsView === 'KPIS_TRIENNAUX' ? currentTheme.colors.accentPrimary : 'transparent',
              borderColor: activeAnalyticsView === 'KPIS_TRIENNAUX' ? currentTheme.colors.accentPrimary : currentTheme.colors.borderColorHex,
              color: activeAnalyticsView === 'KPIS_TRIENNAUX' ? '#FFFFFF' : undefined
            }}
          >
            <TrendingUp className="w-4 h-4" />
            1. Indicateurs Triennaux de Performance (3 Ans : Réussite, Abandon & Effectifs)
            <span className={`px-2 py-0.2 rounded-full text-[10px] font-mono font-bold ${
              activeAnalyticsView === 'KPIS_TRIENNAUX' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
            }`}>
              2023-2026
            </span>
          </button>

          <button
            onClick={() => setActiveAnalyticsView('RATIOS_EQUIPEMENTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeAnalyticsView === 'RATIOS_EQUIPEMENTS'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeAnalyticsView === 'RATIOS_EQUIPEMENTS' ? currentTheme.colors.accentPrimary : 'transparent',
              borderColor: activeAnalyticsView === 'RATIOS_EQUIPEMENTS' ? currentTheme.colors.accentPrimary : currentTheme.colors.borderColorHex,
              color: activeAnalyticsView === 'RATIOS_EQUIPEMENTS' ? '#FFFFFF' : undefined
            }}
          >
            <Layers className="w-4 h-4" />
            2. Ratios Didactiques, Équipements & Inclusion Éducative
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VUE 1 : INDICATEURS TRIENNAUX DE PERFORMANCE (RÉUSSITE, ABANDON, EFFECTIFS) */}
      {/* ========================================================================= */}
      {activeAnalyticsView === 'KPIS_TRIENNAUX' && (
        <div className="space-y-6 animate-fade-in">
          {/* Cartes KPI Triennaux Macro */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1 : Évolution des effectifs */}
            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-2 relative overflow-hidden"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${currentTheme.colors.textMuted} uppercase`}>
                  Effectif Scolaire Global
                </span>
                <span className="p-2 rounded-xl bg-blue-50 text-blue-700">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <div className={`text-2xl font-black ${currentTheme.colors.textPrimary}`}>
                  {anneeRecente.effectifTotal.toLocaleString('fr-FR')}
                </div>
                <span className="text-xs font-bold text-emerald-700 flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" /> +{croissanceEffectifsPct}% sur 3 ans
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-stone-100">
                <span className={currentTheme.colors.textSecondary}>Garçons: {anneeRecente.garcons.toLocaleString('fr-FR')}</span>
                <span className="font-semibold text-pink-600">Filles: {anneeRecente.filles.toLocaleString('fr-FR')} ({anneeRecente.tauxPariteFillesPct}%)</span>
              </div>
            </div>

            {/* KPI 2 : Taux de Réussite Global */}
            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-2 relative overflow-hidden"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${currentTheme.colors.textMuted} uppercase`}>
                  Taux de Réussite Scolaire
                </span>
                <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <Award className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-black text-emerald-700">
                  {anneeRecente.tauxReussiteGlobalPct}%
                </div>
                <span className="text-xs font-bold text-emerald-700 flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" /> +{gainReussitePoints} pts
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-stone-100">
                <span className={currentTheme.colors.textSecondary}>Objectif PDES: &ge; 75.0%</span>
                <span className="font-semibold text-emerald-800">
                  {anneeRecente.tauxReussiteGlobalPct >= 75 ? '✓ Conforme' : 'Cible Proche'}
                </span>
              </div>
            </div>

            {/* KPI 3 : Taux d'Abandon Scolaire */}
            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-2 relative overflow-hidden"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${currentTheme.colors.textMuted} uppercase`}>
                  Taux d'Abandon Scolaire
                </span>
                <span className="p-2 rounded-xl bg-rose-50 text-rose-700">
                  <UserMinus className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-black text-rose-700">
                  {anneeRecente.tauxAbandonGlobalPct}%
                </div>
                <span className="text-xs font-bold text-emerald-700 flex items-center">
                  <TrendingDown className="w-3.5 h-3.5" /> -{baisseAbandonPoints} pts (recul)
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-stone-100">
                <span className={currentTheme.colors.textSecondary}>Seuil d'alerte MEN: &le; 5.0%</span>
                <span className="font-semibold text-emerald-700">✓ Sous le seuil</span>
              </div>
            </div>

            {/* KPI 4 : Parité Filles / Garçons */}
            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-2 relative overflow-hidden"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${currentTheme.colors.textMuted} uppercase`}>
                  Indice de Parité Filles
                </span>
                <span className="p-2 rounded-xl bg-pink-50 text-pink-700">
                  <GraduationCap className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-black text-pink-600">
                  {anneeRecente.tauxPariteFillesPct}%
                </div>
                <span className="text-xs font-bold text-emerald-700 flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" /> +{(anneeRecente.tauxPariteFillesPct - anneeBase.tauxPariteFillesPct).toFixed(1)} pts
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-stone-100">
                <span className={currentTheme.colors.textSecondary}>2023: 45.9% &rarr; 2026: 48.6%</span>
                <span className="font-semibold text-pink-700">Objectif 50%</span>
              </div>
            </div>
          </div>

          {/* SECTION 1 : GRAPHIQUE ÉVOLUTION DES EFFECTIFS SUR LES 3 DERNIÈRES ANNÉES */}
          <div 
            className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <Users className="w-5 h-5 text-blue-600" />
                  1. Évolution des Effectifs Scolaires sur les 3 Dernières Années (2023-2026)
                </h3>
                <p className={`text-xs ${currentTheme.colors.textSecondary}`}>
                  Progression continue des inscriptions scolaires : ventilation globale, par genre (Garçons / Filles) et par ordre d'enseignement.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-semibold border border-blue-200">
                  Total 2026: {anneeRecente.effectifTotal.toLocaleString()} élèves (+{croissanceEffectifsPct}%)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Graphique Courbes / Barres Effectifs Total + Genre */}
              <div className="lg:col-span-2 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graphEvolutionEffectifs} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="annee" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip 
                      formatter={(val: any, name?: any) => [
                        `${Number(val).toLocaleString('fr-FR')} élèves`,
                        name === 'filles' ? 'Filles' : name === 'garcons' ? 'Garçons' : 'Total Élèves'
                      ]}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
                      formatter={(v) => v === 'filles' ? 'Filles' : v === 'garcons' ? 'Garçons' : 'Total'}
                    />
                    <Bar dataKey="garcons" fill="#3B82F6" radius={[4, 4, 0, 0]} name="garcons" />
                    <Bar dataKey="filles" fill="#EC4899" radius={[4, 4, 0, 0]} name="filles" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Répartition des effectifs par cycle sur les 3 ans */}
              <div 
                className="p-4 rounded-xl border bg-stone-50/50 space-y-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <h4 className={`text-xs font-bold uppercase tracking-wider ${currentTheme.colors.textMuted}`}>
                  Progression par Cycle (3 Ans)
                </h4>

                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-white border border-stone-200">
                    <div className="flex justify-between font-bold">
                      <span className="text-emerald-700">Primaire (CI - CM2)</span>
                      <span>{anneeRecente.repartitionParCycle.primaire.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5 flex justify-between">
                      <span>2023: {donneesTriennales[0].repartitionParCycle.primaire.toLocaleString()}</span>
                      <span className="text-emerald-700 font-bold">+17.2%</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-stone-200">
                    <div className="flex justify-between font-bold">
                      <span className="text-blue-700">Collège (6ème - 3ème)</span>
                      <span>{anneeRecente.repartitionParCycle.college.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5 flex justify-between">
                      <span>2023: {donneesTriennales[0].repartitionParCycle.college.toLocaleString()}</span>
                      <span className="text-blue-700 font-bold">+20.5%</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-stone-200">
                    <div className="flex justify-between font-bold">
                      <span className="text-purple-700">Lycée Général (2nde - Tle)</span>
                      <span>{anneeRecente.repartitionParCycle.lycee.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5 flex justify-between">
                      <span>2023: {donneesTriennales[0].repartitionParCycle.lycee.toLocaleString()}</span>
                      <span className="text-purple-700 font-bold">+20.7%</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-stone-200">
                    <div className="flex justify-between font-bold">
                      <span className="text-amber-700">Formation Professionnelle (FPT)</span>
                      <span>{anneeRecente.repartitionParCycle.fpt.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5 flex justify-between">
                      <span>2023: {donneesTriennales[0].repartitionParCycle.fpt.toLocaleString()}</span>
                      <span className="text-amber-700 font-bold">+29.4%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2 : GRAPHIQUE TAUX DE RÉUSSITE SCOLAIRE SUR 3 ANS */}
          <div 
            className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <Award className="w-5 h-5 text-emerald-600" />
                  2. Taux de Réussite Scolaire et Examens Nationaux (2023-2026)
                </h3>
                <p className={`text-xs ${currentTheme.colors.textSecondary}`}>
                  Évolution comparée du taux de réussite global et par palier d'évaluation : CFEPD, BEPC, Baccalauréat et FPT.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                  Progression : +{gainReussitePoints} points (de {anneeBase.tauxReussiteGlobalPct}% à {anneeRecente.tauxReussiteGlobalPct}%)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Courbes d'évolution par examen */}
              <div className="lg:col-span-2 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={graphTauxReussite} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="annee" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis domain={[40, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip 
                      formatter={(val: any) => [`${val}%`, 'Taux de Réussite']}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
                    />
                    <Line type="monotone" dataKey="reussiteGlobale" stroke="#0D8738" strokeWidth={3} name="Moyenne Globale" />
                    <Line type="monotone" dataKey="cfepd" stroke="#3B82F6" strokeWidth={2} name="CFEPD (Primaire)" />
                    <Line type="monotone" dataKey="bepc" stroke="#EAB308" strokeWidth={2} name="BEPC (Collège)" />
                    <Line type="monotone" dataKey="bac" stroke="#8B5CF6" strokeWidth={2} name="Baccalauréat (Lycée)" />
                    <Line type="monotone" dataKey="cibleNationale" stroke="#DC2626" strokeDasharray="5 5" name="Cible PDES (75%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Analyse de parité Réussite Filles vs Garçons */}
              <div 
                className="p-4 rounded-xl border bg-stone-50/50 space-y-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <h4 className={`text-xs font-bold uppercase tracking-wider ${currentTheme.colors.textMuted}`}>
                  Réussite par Genre (3 Ans)
                </h4>

                <div className="space-y-3 text-xs">
                  {donneesTriennales.map(d => (
                    <div key={d.anneeScolaire} className="p-2.5 rounded-lg bg-white border border-stone-200 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>{d.anneeLabel}</span>
                        <span className="text-emerald-700">{d.tauxReussiteGlobalPct}%</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-stone-100">
                        <span className="text-blue-700">Garçons: {d.tauxReussiteGarconsPct}%</span>
                        <span className="text-pink-600 font-semibold">Filles: {d.tauxReussiteFillesPct}%</span>
                      </div>
                      <div className="text-[10px] text-stone-500">
                        Écart genre: {Math.abs(d.tauxReussiteGarconsPct - d.tauxReussiteFillesPct).toFixed(1)} pt(s) (en résorption)
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3 : GRAPHIQUE TAUX D'ABANDON SCOLAIRE SUR 3 ANS & CAUSES D'ATTRITION */}
          <div 
            className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <UserMinus className="w-5 h-5 text-rose-600" />
                  3. Taux d'Abandon Scolaire & Facteurs d'Attrition (2023-2026)
                </h3>
                <p className={`text-xs ${currentTheme.colors.textSecondary}`}>
                  Suivi de la déperdition scolaire : forte diminution du taux d'abandon de 8.7% à 4.6% grâce au déploiement des cantines scolaires et des bourses d'État.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                  Baisse globale : -{baisseAbandonPoints} pts (Seuil d'alerte &le; 5.0% respecté)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Courbes d'évolution du Taux d'Abandon par Cycle */}
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graphTauxAbandon} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="annee" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip 
                      formatter={(val: any) => [`${val}%`, 'Taux d\'Abandon']}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Legend verticalAlign="top" wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }} />
                    <Bar dataKey="abandonGlobal" fill="#E11D48" radius={[4, 4, 0, 0]} name="Moyenne Nationale" />
                    <Bar dataKey="college" fill="#F97316" radius={[4, 4, 0, 0]} name="Collège (Cycle Critique)" />
                    <Bar dataKey="primaire" fill="#10B981" radius={[4, 4, 0, 0]} name="Primaire" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Répartition des causes majeures d'abandon et actions d'atténuation */}
              <div 
                className="p-4 rounded-xl border bg-stone-50/50 space-y-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <div className="flex items-center justify-between">
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${currentTheme.colors.textMuted}`}>
                    Facteurs d'Attrition Scolaire & Réponses MEN
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                    Année {anneeRecente.anneeScolaire}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {causesAbandonData.map((item, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-white border border-stone-200 space-y-1">
                      <div className="flex justify-between items-center font-bold">
                        <span className="flex items-center gap-1.5 truncate max-w-[80%]">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="truncate">{item.name}</span>
                        </span>
                        <span className="text-rose-700 font-bold shrink-0">{item.value}%</span>
                      </div>
                      <div className="text-[11px] text-stone-600 pl-4">
                        <strong className="text-emerald-700">Levier d'action : </strong>
                        {item.action}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4 : TABLEAU COMPARATIF MULTI-ANNÉES PAR ÉTABLISSEMENT */}
          <div 
            className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-base ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <Building2 className="w-5 h-5 text-amber-600" />
                  4. Palmarès et Synthèse de Performance par Établissement (2023-2026)
                </h3>
                <p className={`text-xs ${currentTheme.colors.textSecondary}`}>
                  Bilan individuel des effectifs, taux de réussite aux examens et réduction de l'abandon sur 3 ans.
                </p>
              </div>

              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-stone-100 text-stone-700">
                {performanceEtabs.length} Établissements Audités
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-stone-50 text-stone-700 uppercase font-mono text-[10px] border-y border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Établissement & UEI</th>
                    <th className="py-2.5 px-3">Région</th>
                    <th className="py-2.5 px-3 text-right">Effectif 23-24</th>
                    <th className="py-2.5 px-3 text-right">Effectif 25-26</th>
                    <th className="py-2.5 px-3 text-center">Progression</th>
                    <th className="py-2.5 px-3 text-right">Réussite 23-24</th>
                    <th className="py-2.5 px-3 text-right">Réussite 25-26</th>
                    <th className="py-2.5 px-3 text-right">Abandon 25-26</th>
                    <th className="py-2.5 px-3 text-center">Mention MEN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {performanceEtabs.map(etab => (
                    <tr 
                      key={etab.etabId}
                      className="hover:bg-amber-50/40 transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-stone-900">{etab.nom}</div>
                        <span className="font-mono text-[10px] text-stone-500">{etab.codeUEI} · {etab.typeEtablissement}</span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-stone-700">
                        {etab.region}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {etab.evolutionTriennale['2023-2024'].effectif}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-stone-900">
                        {etab.evolutionTriennale['2025-2026'].effectif}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-700">
                        +{etab.progressionEffectifPct}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-stone-600">
                        {etab.evolutionTriennale['2023-2024'].tauxReussite}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                        {etab.evolutionTriennale['2025-2026'].tauxReussite}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">
                        {etab.evolutionTriennale['2025-2026'].tauxAbandon}%
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          etab.mentionPerformance === 'EXCELLENCE' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                          etab.mentionPerformance === 'PROGRESSION_NOTABLE' ? 'bg-blue-100 text-blue-900 border border-blue-300' :
                          'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}>
                          {etab.mentionPerformance === 'EXCELLENCE' ? '★ Excellence' :
                           etab.mentionPerformance === 'PROGRESSION_NOTABLE' ? '↗ Progression' : 'Conforme'}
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

      {/* ========================================================================= */}
      {/* VUE 2 : RATIOS DIDACTIQUES, ÉQUIPEMENTS & INCLUSION SCOLAIRE              */}
      {/* ========================================================================= */}
      {activeAnalyticsView === 'RATIOS_EQUIPEMENTS' && (
        <div className="space-y-6 animate-fade-in">
          {/* Cartes KPI Macro existantes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div 
              className="p-3.5 rounded-xl border bg-white shadow-xs"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <span className={`text-[10px] ${currentTheme.colors.textMuted} uppercase font-bold block`}>Établissements</span>
              <div className="text-xl font-black mt-0.5" style={{ color: currentTheme.colors.accentPrimary }}>{kpis.totalEtablissements}</div>
              <span className="text-[10px] font-bold" style={{ color: currentTheme.colors.accentPrimary }}>100% Homologués</span>
            </div>

            <div 
              className="p-3.5 rounded-xl border bg-white shadow-xs"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <span className={`text-[10px] ${currentTheme.colors.textMuted} uppercase font-bold block`}>Total Élèves</span>
              <div className="text-xl font-black mt-0.5" style={{ color: currentTheme.colors.accentPrimary }}>{kpis.totalEleves.toLocaleString()}</div>
              <span className={`text-[10px] ${currentTheme.colors.textMuted} font-semibold`}>{kpis.pariteFilles}% Filles</span>
            </div>

            <div 
              className="p-3.5 rounded-xl border bg-white shadow-xs"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <span className={`text-[10px] ${currentTheme.colors.textMuted} uppercase font-bold block`}>Corps Enseignant</span>
              <div className="text-xl font-black mt-0.5" style={{ color: currentTheme.colors.accentSecondary || '#0284C7' }}>{kpis.totalEnseignants}</div>
              <span className="text-[10px] font-semibold" style={{ color: currentTheme.colors.accentSecondary || '#0284C7' }}>{kpis.totalTitulaires} Titulaires</span>
            </div>

            <div 
              className="p-3.5 rounded-xl border bg-white shadow-xs"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <span className={`text-[10px] ${currentTheme.colors.textMuted} uppercase font-bold block`}>Ratio Élèves / Prof</span>
              <div className="text-xl font-black text-amber-700 mt-0.5">{kpis.ratioMoyen}</div>
              <span className="text-[10px] text-amber-600 font-semibold">Norme MEN: &le; 40</span>
            </div>

            <div 
              className="p-3.5 rounded-xl border bg-white shadow-xs"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <span className={`text-[10px] ${currentTheme.colors.textMuted} uppercase font-bold block`}>Classes Actives</span>
              <div className={`text-xl font-black ${currentTheme.colors.textPrimary} mt-0.5`}>{kpis.totalClasses}</div>
              <span className={`text-[10px] ${currentTheme.colors.textMuted} font-semibold`}>Tous cycles</span>
            </div>

            <div 
              className="p-3.5 rounded-xl border bg-white shadow-xs"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <span className={`text-[10px] ${currentTheme.colors.textMuted} uppercase font-bold block`}>Solde COGES Total</span>
              <div className={`text-base font-black ${currentTheme.colors.textPrimary} mt-1 truncate`}>
                {kpis.budgetTotalCoges.toLocaleString('fr-FR')} F
              </div>
              <span className="text-[10px] font-semibold" style={{ color: currentTheme.colors.accentPrimary }}>Comptes Trésor</span>
            </div>
          </div>

          {/* Grille 1: Effectifs par Établissement (BarChart) & Répartition Catégories (PieChart) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div 
              className="lg:col-span-2 p-5 rounded-2xl border bg-white shadow-xs space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <div>
                  <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    Effectifs des Élèves par Établissement (Parité Garçons / Filles)
                  </h3>
                  <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                    Ventilation par établissement et par genre selon les listes officielles.
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Total : {kpis.totalEleves} élèves
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={effectifsParEtab} margin={{ top: 10, right: 15, left: -10, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 11, fill: '#64748B' }} 
                      interval={0}
                      angle={-10}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip 
                      formatter={(val: any, name?: any) => [
                        `${val} élèves`, 
                        name === 'filles' ? 'Filles' : name === 'garcons' ? 'Garçons' : String(name || '')
                      ]}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
                      formatter={(value) => value === 'filles' ? 'Filles' : 'Garçons'}
                    />
                    <Bar dataKey="filles" fill="#EC4899" radius={[4, 4, 0, 0]} name="filles" />
                    <Bar dataKey="garcons" fill="#3B82F6" radius={[4, 4, 0, 0]} name="garcons" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique 2: Répartition des Classes par Catégorie d'Établissement (Donut PieChart) */}
            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <Building2 className="w-4 h-4 text-purple-600" />
                  Répartition par Catégorie
                </h3>
                <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                  Nombre de classes par ordre d'enseignement (Loi 98-12).
                </p>
              </div>

              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={repartitionCategories}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {repartitionCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: any) => [`${val} classes`, 'Total']}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 pt-2 border-t text-xs" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                {repartitionCategories.map(cat => (
                  <div key={cat.name} className="flex items-center justify-between">
                    <span className={`flex items-center gap-1.5 ${currentTheme.colors.textSecondary}`}>
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                    </span>
                    <strong className={`${currentTheme.colors.textPrimary}`}>{cat.value} classes</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Grille 2: Taux de Couverture des Équipements Scolaires */}
          <div 
            className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <Briefcase className="w-4 h-4 text-amber-600" />
                  Taux de Couverture en Équipements Didactiques Indispensables (%)
                </h3>
                <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                  Quantités requises vs disponibles dans les classes (tables-bancs, triptyques, armoires, kits didactiques).
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> &ge; 90% Satisfaisant
                </span>
                <span className="flex items-center gap-1 text-amber-700 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 75-89% Vigilance
                </span>
                <span className="flex items-center gap-1 text-rose-700 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> &lt; 75% Déficit Critique
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={equipementsCouverture}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis dataKey="equipement" type="category" tick={{ fontSize: 10, fill: '#334155' }} width={140} />
                  <Tooltip
                    formatter={(val: any, _name?: any, props?: any) => [
                      `${val}% de couverture (${props?.payload?.disponible || 0} / ${props?.payload?.requis || 0})`,
                      'Taux'
                    ]}
                    contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Bar dataKey="tauxCouverture" radius={[0, 6, 6, 0]}>
                    {equipementsCouverture.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.tauxCouverture >= 90 ? '#0D8738' : entry.tauxCouverture >= 75 ? '#D97706' : '#E11D48'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t text-xs" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              {equipementsCouverture.map(item => (
                <div 
                  key={item.nomComplet} 
                  className="p-2.5 rounded-lg border bg-stone-50/50"
                  style={{ borderColor: currentTheme.colors.borderColorHex }}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${currentTheme.colors.textPrimary} truncate`}>{item.nomComplet}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      item.tauxCouverture >= 90 ? 'bg-emerald-100 text-emerald-800' :
                      item.tauxCouverture >= 75 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {item.tauxCouverture}%
                    </span>
                  </div>
                  <div className={`text-[11px] ${currentTheme.colors.textMuted} mt-1 flex justify-between`}>
                    <span>Disponible: <strong>{item.disponible}</strong></span>
                    <span>Requis: <strong>{item.requis}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Grille 3: Sources de Financement & Inclusion Scolaire */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  Ventilation Moyenne des Sources de Financement (%)
                </h3>
                <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                  Budget Étatique, cotisations COGES, partenaires PTF et fonds caritatifs.
                </p>
              </div>

              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sourcesFinancement}
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }: any) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    >
                      {sourcesFinancement.map((entry, index) => (
                        <Cell key={`cell-sf-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: any) => [`${val}%`, 'Part budgétaire']}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div 
              className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
              style={{ borderColor: currentTheme.colors.borderColorHex }}
            >
              <div className="border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <h3 className={`font-bold text-sm ${currentTheme.colors.textPrimary} flex items-center gap-2`}>
                  <HeartHandshake className="w-4 h-4 text-rose-600" />
                  Scolarisation Inclusive & Élèves Vulnérables
                </h3>
                <p className={`text-[11px] ${currentTheme.colors.textMuted}`}>
                  Prise en charge des élèves déplacés internes (EDI), orphelins et boursiers d'État.
                </p>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scolarisationInclusive} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '11px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area type="monotone" dataKey="boursiers" stackId="1" stroke="#3B82F6" fill="#93C5FD" name="Boursiers État" />
                    <Area type="monotone" dataKey="deplacesEDI" stackId="1" stroke="#E11D48" fill="#FDA4AF" name="Déplacés EDI" />
                    <Area type="monotone" dataKey="orphelins" stackId="1" stroke="#7C3AED" fill="#DDD6FE" name="Orphelins" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
