import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ReferenceDot,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ShieldAlert,
  FileDown,
  Mail,
  Send,
  History,
  MessageSquarePlus,
  Calendar,
  CheckCircle2,
  X,
  Filter,
  Syringe,
  Pill,
  Building2,
  Users,
  Clock,
  Sparkles,
  ChevronRight,
  Info,
  Check,
  Flame,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';
import { SahelianThemeConfig } from '../../../context/ThemeContext';
import {
  PeriodeSante,
  RegionSanteIndicator,
  AlerteStockSante,
  AnnotationGraphiqueSante,
  SANTE_SCOLAIRE_REGIONS_PAR_PERIODE,
  INITIAL_ALERTES_SANTE,
  INITIAL_ANNOTATIONS_SANTE
} from '../../../data/santeScolaireRegionalData';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';

interface SanteScolaireAnalyticsDashboardProps {
  theme: SahelianThemeConfig;
  onShowToast: (msg: string) => void;
}

export const SanteScolaireAnalyticsDashboard: React.FC<SanteScolaireAnalyticsDashboardProps> = ({
  theme,
  onShowToast
}) => {
  // Période temporelle sélectionnée
  const [selectedPeriode, setSelectedPeriode] = useState<PeriodeSante>('T1_2026_2027');
  
  // Seuil critique paramétrable pour le stock global de médicaments d'urgence (défaut: 2500 unités régionales ou 500/médoc)
  const [seuilCritiqueStock, setSeuilCritiqueStock] = useState<number>(2000);
  const [seuilSerumAntivenimeux, setSeuilSerumAntivenimeux] = useState<number>(15);

  // État local des alertes et annotations
  const [alertes, setAlertes] = useState<AlerteStockSante[]>(INITIAL_ALERTES_SANTE);
  const [annotations, setAnnotations] = useState<AnnotationGraphiqueSante[]>(INITIAL_ANNOTATIONS_SANTE);

  // Filtre région active pour zoom
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>('TOUTES');

  // Modales et panneaux latéraux
  const [showDrawerHistory, setShowDrawerHistory] = useState<boolean>(false);
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false);
  const [selectedRegionForEmail, setSelectedRegionForEmail] = useState<RegionSanteIndicator | null>(null);
  const [showAddAnnotationModal, setShowAddAnnotationModal] = useState<boolean>(false);
  const [emailSending, setEmailSending] = useState<boolean>(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState<boolean>(false);

  // Formulaire d'annotation
  const [newAnnotation, setNewAnnotation] = useState<{
    codeRegion: string;
    indicateurCible: 'COUVERTURE_PEV' | 'STOCKS_MEDICAMENTS' | 'SERUM_ANTIVENIMEUX' | 'RETARDS_VACCINAUX';
    auteurNom: string;
    auteurRole: string;
    texte: string;
    niveauPriorite: 'INFO' | 'ATTENTION' | 'URGENCE_SANITAIRE';
  }>({
    codeRegion: 'RN-TIL',
    indicateurCible: 'STOCKS_MEDICAMENTS',
    auteurNom: 'Dr. Souleymane Moussa',
    auteurRole: 'Médecin-Inspecteur Général MEN/DNSS',
    texte: '',
    niveauPriorite: 'URGENCE_SANITAIRE'
  });

  // Données de la période courante
  const regionsData = useMemo(() => {
    return SANTE_SCOLAIRE_REGIONS_PAR_PERIODE[selectedPeriode] || [];
  }, [selectedPeriode]);

  // Données de la période précédente pour comparaison des indicateurs
  const previousPeriodeData = useMemo(() => {
    const previousMap: Record<PeriodeSante, PeriodeSante> = {
      'T1_2026_2027': 'T3_2025_2026',
      'T3_2025_2026': 'T2_2025_2026',
      'T2_2025_2026': 'T1_2025_2026',
      'T1_2025_2026': 'T1_2025_2026'
    };
    const prevKey = previousMap[selectedPeriode];
    return SANTE_SCOLAIRE_REGIONS_PAR_PERIODE[prevKey] || regionsData;
  }, [selectedPeriode, regionsData]);

  // Régions sous le seuil critique (stocks totaux ou sérum antivenimeux)
  const regionsEnAlerteCritique = useMemo(() => {
    return regionsData.filter(r => 
      r.totalStockUnites < seuilCritiqueStock || 
      r.stocksMedicaments.serumAntivenimeux < seuilSerumAntivenimeux
    );
  }, [regionsData, seuilCritiqueStock, seuilSerumAntivenimeux]);

  // Calcul des métriques nationales consolidées
  const nationalMetrics = useMemo(() => {
    if (regionsData.length === 0) return { pevMoyen: 0, totalStocks: 0, populationProtegee: 0, deltaPev: 0 };
    
    const sumPev = regionsData.reduce((acc, r) => acc + r.tauxCouverturePEV, 0);
    const avgPev = sumPev / regionsData.length;

    const sumPrevPev = previousPeriodeData.reduce((acc, r) => acc + r.tauxCouverturePEV, 0);
    const avgPrevPev = sumPrevPev / (previousPeriodeData.length || 1);
    const deltaPev = avgPev - avgPrevPev;

    const totalStocks = regionsData.reduce((acc, r) => acc + r.totalStockUnites, 0);
    const totalEleves = regionsData.reduce((acc, r) => acc + r.populationScolaire, 0);
    const populationProtegee = Math.round(totalEleves * (avgPev / 100));

    return {
      pevMoyen: Math.round(avgPev * 10) / 10,
      totalStocks,
      populationProtegee,
      deltaPev: Math.round(deltaPev * 10) / 10
    };
  }, [regionsData, previousPeriodeData]);

  // Données formatées pour le graphique de couverture vaccinale PEV
  const chartPevData = useMemo(() => {
    return regionsData.map(r => {
      const prev = previousPeriodeData.find(p => p.codeRegion === r.codeRegion);
      const prevPev = prev ? prev.tauxCouverturePEV : r.tauxCouverturePEV;
      const isCritical = r.tauxCouverturePEV < 80;
      return {
        region: r.nomRegion,
        code: r.codeRegion,
        tauxActuel: r.tauxCouverturePEV,
        tauxPrecedent: prevPev,
        objectifNational: 90.0,
        isCritical,
        bcg: r.couvertures.bcg,
        polio: r.couvertures.polio,
        meningite: r.couvertures.meningiteA,
        rougeole: r.couvertures.rougeoleRubeole
      };
    });
  }, [regionsData, previousPeriodeData]);

  // Données formatées pour le graphique des stocks de médicaments
  const chartStocksData = useMemo(() => {
    return regionsData.map(r => {
      const isCritical = r.totalStockUnites < seuilCritiqueStock || r.stocksMedicaments.serumAntivenimeux < seuilSerumAntivenimeux;
      return {
        region: r.nomRegion,
        code: r.codeRegion,
        totalStock: r.totalStockUnites,
        paracetamol: r.stocksMedicaments.paracetamol,
        betadine: r.stocksMedicaments.antiseptiqueBetadine,
        bandes: r.stocksMedicaments.bandesCompresses,
        sro: r.stocksMedicaments.selsRehydratationSRO,
        ctaPaludisme: r.stocksMedicaments.ctaAntipaludique,
        serumAntivenimeux: r.stocksMedicaments.serumAntivenimeux,
        joursCouverture: r.joursCouvertureEstimes,
        isCritical
      };
    });
  }, [regionsData, seuilCritiqueStock, seuilSerumAntivenimeux]);

  // Données radar pour la répartition vaccinale de la région sélectionnée
  const radarData = useMemo(() => {
    const targetRegion = selectedRegionCode === 'TOUTES' 
      ? regionsData[0] 
      : regionsData.find(r => r.codeRegion === selectedRegionCode) || regionsData[0];
    
    if (!targetRegion) return [];

    return [
      { vaccin: 'BCG (Tuberculose)', taux: targetRegion.couvertures.bcg, cible: 95 },
      { vaccin: 'Pentavalent 3', taux: targetRegion.couvertures.pentavalent, cible: 90 },
      { vaccin: 'Polio VPO', taux: targetRegion.couvertures.polio, cible: 95 },
      { vaccin: 'Rougeole-Rubéole', taux: targetRegion.couvertures.rougeoleRubeole, cible: 90 },
      { vaccin: 'Méningite A', taux: targetRegion.couvertures.meningiteA, cible: 90 },
      { vaccin: 'HPV (Jeunes filles)', taux: targetRegion.couvertures.hpvFilles, cible: 85 }
    ];
  }, [regionsData, selectedRegionCode]);

  // Gestion de l'ajout d'une annotation textuelle
  const handleSaveAnnotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnotation.texte.trim()) return;

    const targetReg = regionsData.find(r => r.codeRegion === newAnnotation.codeRegion);
    const created: AnnotationGraphiqueSante = {
      id: `ANN-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
      heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      codeRegion: newAnnotation.codeRegion,
      nomRegion: targetReg?.nomRegion || 'Région',
      indicateurCible: newAnnotation.indicateurCible,
      auteurNom: newAnnotation.auteurNom || 'Autorité Sanitaire',
      auteurRole: newAnnotation.auteurRole || 'Superviseur DNSS',
      texte: newAnnotation.texte.trim(),
      niveauPriorite: newAnnotation.niveauPriorite,
      traitee: false
    };

    setAnnotations(prev => [created, ...prev]);
    setShowAddAnnotationModal(false);
    setNewAnnotation(prev => ({ ...prev, texte: '' }));
    onShowToast(`Annotation enregistrée pour la région ${created.nomRegion}.`);
  };

  // Envoi officiel d'alerte par e-mail au Directeur Régional
  const handleTriggerSendEmailAlert = (region?: RegionSanteIndicator) => {
    const target = region || regionsEnAlerteCritique[0] || regionsData[0];
    setSelectedRegionForEmail(target);
    setEmailSentSuccess(false);
    setShowEmailModal(true);
  };

  const handleConfirmSendEmail = () => {
    if (!selectedRegionForEmail) return;
    setEmailSending(true);

    setTimeout(() => {
      setEmailSending(false);
      setEmailSentSuccess(true);

      // Création automatique de l'entrée dans le journal d'alerte
      const newAlerte: AlerteStockSante = {
        id: `ALT-SANTE-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        codeRegion: selectedRegionForEmail.codeRegion,
        nomRegion: selectedRegionForEmail.nomRegion,
        typeMedicament: 'Alerte Multi-Stocks & Sérum Antivenimeux',
        stockActuel: selectedRegionForEmail.totalStockUnites,
        seuilCritique: seuilCritiqueStock,
        joursRestants: selectedRegionForEmail.joursCouvertureEstimes,
        declencheur: 'AUTOMATIQUE_SURVEILLANCE',
        statut: 'NOTIFICATION_DREN_ENVOYEE',
        observations: `Notification officielle transmise à ${selectedRegionForEmail.directeurRegional.email}. Stock restant: ${selectedRegionForEmail.totalStockUnites} unités (${selectedRegionForEmail.joursCouvertureEstimes} jours de couverture).`,
        actionEntreprise: `Ordre de réassort prioritaire DNSS/DRFM n° ORD-${Date.now().toString().slice(-4)}`,
        dateNotificationEmail: new Date().toISOString().replace('T', ' ').slice(0, 19)
      };

      setAlertes(prev => [newAlerte, ...prev]);
      onShowToast(`Alerte e-mail officielle transmise avec succès à ${selectedRegionForEmail.directeurRegional.nom} (${selectedRegionForEmail.nomRegion}).`);
    }, 1200);
  };

  // Export PDF Officiel du Rapport Santé
  const handleExportRapportSantePdf = () => {
    try {
      const title = `RAPPORT NATIONAL DE SURVEILLANCE DE LA SANTÉ SCOLAIRE`;
      const subtitle = `Indicateurs de Couverture Vaccinale PEV & Stocks Régionaux de Médicaments d'Urgence - Période: ${
        selectedPeriode === 'T1_2026_2027' ? '1er Trimestre 2026-2027 (Actuel)' :
        selectedPeriode === 'T3_2025_2026' ? '3ème Trimestre 2025-2026' :
        selectedPeriode === 'T2_2025_2026' ? '2ème Trimestre 2025-2026' : '1er Trimestre 2025-2026'
      }`;

      const columns = [
        { header: 'RÉGION', key: 'region', width: 2.0 },
        { header: 'POP. SCOLAIRE', key: 'population', width: 1.6, align: 'right' as const },
        { header: 'ÉTABLISSEMENTS', key: 'etabs', width: 1.5, align: 'right' as const },
        { header: 'TAUX PEV (%)', key: 'tauxPev', width: 1.4, align: 'right' as const },
        { header: 'BCG / POLIO', key: 'couvertureBcgPolio', width: 1.6, align: 'center' as const },
        { header: 'STOCK TOTAL', key: 'stockTotal', width: 1.4, align: 'right' as const },
        { header: 'SÉRUM ANTIVEN.', key: 'serum', width: 1.4, align: 'right' as const },
        { header: 'COUVERTURE', key: 'jours', width: 1.4, align: 'center' as const },
        { header: 'STATUT VIGILANCE', key: 'statut', width: 1.7, align: 'center' as const }
      ];

      const data = regionsData.map(r => {
        const isCritical = r.totalStockUnites < seuilCritiqueStock || r.stocksMedicaments.serumAntivenimeux < seuilSerumAntivenimeux;
        const isPevLow = r.tauxCouverturePEV < 80;
        return {
          region: `${r.nomRegion} (${r.codeRegion})`,
          population: r.populationScolaire.toLocaleString('fr-FR'),
          etabs: r.totalEtablissements.toString(),
          tauxPev: `${r.tauxCouverturePEV}%`,
          couvertureBcgPolio: `${r.couvertures.bcg}% / ${r.couvertures.polio}%`,
          stockTotal: `${r.totalStockUnites} u.`,
          serum: `${r.stocksMedicaments.serumAntivenimeux} doses`,
          jours: `${r.joursCouvertureEstimes} jrs`,
          statut: isCritical ? '🔴 RUPTURE CRITIQUE' : isPevLow ? '⚠️ RETARD VACCINAL' : '🟢 CONFORME'
        };
      });

      const metrics = [
        { label: 'Taux Moyen PEV National', value: `${nationalMetrics.pevMoyen}%`, sublabel: 'Objectif National: ≥ 90.0%' },
        { label: 'Élèves Protégés Estimés', value: nationalMetrics.populationProtegee.toLocaleString('fr-FR'), sublabel: 'Sur 3.6M scolarisés' },
        { label: 'Volume Total Médicaments', value: `${nationalMetrics.totalStocks.toLocaleString('fr-FR')} unités`, sublabel: 'Pharmacies scolaires' },
        { label: 'Régions en Alerte Rouge', value: `${regionsEnAlerteCritique.length} sur 8`, sublabel: regionsEnAlerteCritique.map(r => r.nomRegion).join(', ') || 'Aucune' }
      ];

      const notes = [
        `Seuil critique paramétré: ${seuilCritiqueStock} unités de stock global / ${seuilSerumAntivenimeux} doses de sérum antivenimeux d'urgence.`,
        `Régions requérant un réassort immédiat ONPPC / DRFM: ${regionsEnAlerteCritique.map(r => `${r.nomRegion} (${r.joursCouvertureEstimes}j)`).join(', ') || 'Néant'}.`,
        `Annotations de commandement actives: ${annotations.length} consigne(s) consignée(s) dans le registre inviolable de santé scolaire.`
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'DIRECTION NATIONALE DE LA SANTÉ SCOLAIRE (DNSS / MEN)',
        referenceCode: `RAP-SANTE-MEN-${Date.now().toString().slice(-5)}`,
        legalBase: 'Arrêté Conjoint MEN/MSP N° 0184/PRN fixant les normes des infirmeries et pharmacies scolaires d’urgence',
        columns,
        data,
        metrics,
        notes,
        orientation: 'landscape',
        themeColor: 'EMERAUDE',
        signataireAutorite: 'Le Médecin-Inspecteur Général de la Santé Scolaire',
        signataireTitre: 'Ministère de l’Éducation Nationale & Ministère de la Santé Publique',
        includeSeal: true,
        filename: `SIGEA_Rapport_Sante_Scolaire_${selectedPeriode}.pdf`
      });

      onShowToast('Rapport officiel de Santé Scolaire généré et téléchargé en PDF.');
    } catch (err) {
      console.error(err);
      onShowToast('Erreur lors de la génération du rapport PDF de santé.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. BANNIÈRE D'ALERTE SANITAIRE CRITIQUE (Si des régions sont sous le seuil)*/}
      {/* ========================================================================= */}
      {regionsEnAlerteCritique.length > 0 && (
        <div className="p-4 rounded-2xl border-2 border-rose-500 bg-rose-50 text-rose-950 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0 mt-0.5 shadow-sm">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-200 text-rose-900 border border-rose-300">
                  ALERTE ROUGE VIGILANCE DNSS
                </span>
                <span className="text-xs font-bold text-rose-800">
                  {regionsEnAlerteCritique.length} Région(s) sous le Seuil Critique ({seuilCritiqueStock} unités)
                </span>
              </div>
              <h3 className="font-black text-sm text-rose-900 mt-1">
                Rupture imminente de stocks médicaux à {regionsEnAlerteCritique.map(r => r.nomRegion).join(', ')}
              </h3>
              <p className="text-xs text-rose-800 mt-0.5">
                Couverture inférieure à 10 jours. Risque sanitaire majeur en cas de paludisme aigu, déshydratation ou envenimation scorpionique/vipérine.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleTriggerSendEmailAlert()}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Notifier les DREN en Alerte
            </button>
            <button
              onClick={() => setShowDrawerHistory(true)}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-rose-300 text-rose-800 hover:bg-rose-100 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <History className="w-4 h-4" />
              Journal ({alertes.length})
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. BARRE SUPÉRIEURE : SÉLECTEUR DE PÉRIODE & ACTIONS DE COMMANDEMENT       */}
      {/* ========================================================================= */}
      <div 
        className="p-4 rounded-2xl border bg-white shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        {/* Sélecteur de période temporelle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <Calendar className="w-4 h-4" style={{ color: theme.colors.accentPrimary }} />
            <span className={`text-xs font-bold ${theme.colors.textPrimary}`}>Période :</span>
          </div>
          
          <div className="inline-flex rounded-xl p-1 bg-stone-100 border border-stone-200">
            <button
              onClick={() => setSelectedPeriode('T1_2026_2027')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedPeriode === 'T1_2026_2027' 
                  ? 'bg-white text-emerald-800 shadow-xs border border-stone-200' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              T1 2026-2027 (Actuel)
            </button>
            <button
              onClick={() => setSelectedPeriode('T3_2025_2026')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedPeriode === 'T3_2025_2026' 
                  ? 'bg-white text-emerald-800 shadow-xs border border-stone-200' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              T3 2025-2026
            </button>
            <button
              onClick={() => setSelectedPeriode('T2_2025_2026')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedPeriode === 'T2_2025_2026' 
                  ? 'bg-white text-emerald-800 shadow-xs border border-stone-200' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              T2 2025-2026
            </button>
            <button
              onClick={() => setSelectedPeriode('T1_2025_2026')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedPeriode === 'T1_2025_2026' 
                  ? 'bg-white text-emerald-800 shadow-xs border border-stone-200' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              T1 2025-2026
            </button>
          </div>
        </div>

        {/* Boutons d'actions : Exporter Rapport Santé PDF & Annotations & Historique */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Bouton Exporter Rapport Santé */}
          <button
            onClick={handleExportRapportSantePdf}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            style={{ backgroundColor: '#0D8738' }}
          >
            <FileDown className="w-4 h-4" />
            Exporter Rapport Santé (PDF)
          </button>

          {/* Bouton Ajouter Annotation sur Graphique */}
          <button
            onClick={() => setShowAddAnnotationModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <MessageSquarePlus className="w-4 h-4" />
            + Annoter le Graphique
          </button>

          {/* Bouton Ouvrir Historique des Alertes */}
          <button
            onClick={() => setShowDrawerHistory(true)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
              regionsEnAlerteCritique.length > 0 
                ? 'border-rose-400 bg-rose-50 text-rose-800 hover:bg-rose-100' 
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            <History className="w-4 h-4" />
            Alertes Actives ({alertes.length})
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. CARTES D'INDICATEURS NATIONAUX CONSOLIDÉS                              */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Métrique 1: Couverture PEV Globale */}
        <div 
          className="p-4 rounded-2xl border bg-white shadow-xs space-y-1 relative overflow-hidden"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${theme.colors.textMuted}`}>Couverture Vaccinale PEV</span>
            <Syringe className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-black ${theme.colors.textPrimary}`}>
              {nationalMetrics.pevMoyen}%
            </span>
            <div className={`flex items-center text-xs font-bold ${
              nationalMetrics.deltaPev >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}>
              {nationalMetrics.deltaPev >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              {nationalMetrics.deltaPev >= 0 ? `+${nationalMetrics.deltaPev}%` : `${nationalMetrics.deltaPev}%`}
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
            <span>Objectif National: ≥ 90%</span>
            <span className={nationalMetrics.pevMoyen >= 90 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
              {nationalMetrics.pevMoyen >= 90 ? 'Atteint' : 'Sous Objectif'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mt-1.5">
            <div 
              className={`h-full rounded-full transition-all ${
                nationalMetrics.pevMoyen >= 90 ? 'bg-emerald-600' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.min(nationalMetrics.pevMoyen, 100)}%` }}
            />
          </div>
        </div>

        {/* Métrique 2: Volume Total Médicaments */}
        <div 
          className="p-4 rounded-2xl border bg-white shadow-xs space-y-1 relative overflow-hidden"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${theme.colors.textMuted}`}>Stocks Médicaments d’Urgence</span>
            <Pill className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-black ${theme.colors.textPrimary}`}>
              {nationalMetrics.totalStocks.toLocaleString('fr-FR')}
            </span>
            <span className="text-xs text-stone-500 font-semibold">unités</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
            <span>Seuil critique national</span>
            <span className="font-mono font-bold text-stone-700">{seuilCritiqueStock} u./région</span>
          </div>
          <div className="text-[10px] text-stone-500">
            Paracétamol, Bétadine, Bandes, SRO, CTA
          </div>
        </div>

        {/* Métrique 3: Sérum Antivenimeux (Urgence Vitale) */}
        <div 
          className={`p-4 rounded-2xl border shadow-xs space-y-1 relative overflow-hidden ${
            regionsEnAlerteCritique.some(r => r.stocksMedicaments.serumAntivenimeux < seuilSerumAntivenimeux)
              ? 'bg-rose-50/60 border-rose-300'
              : 'bg-white'
          }`}
          style={{ borderColor: regionsEnAlerteCritique.some(r => r.stocksMedicaments.serumAntivenimeux < seuilSerumAntivenimeux) ? undefined : theme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-800">Sérum Antivenimeux Scolaire</span>
            <Flame className="w-4 h-4 text-rose-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-rose-950">
              {regionsData.reduce((acc, r) => acc + r.stocksMedicaments.serumAntivenimeux, 0)}
            </span>
            <span className="text-xs text-rose-700 font-semibold">doses d’urgence</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-rose-800 pt-1">
            <span>Ruptures signalées</span>
            <span className="font-bold text-rose-900">
              {regionsData.filter(r => r.stocksMedicaments.serumAntivenimeux < seuilSerumAntivenimeux).length} région(s)
            </span>
          </div>
          <div className="text-[10px] text-rose-700">
            Zones prioritaires: Tillabéri (4 doses), Diffa (6 doses)
          </div>
        </div>

        {/* Métrique 4: Population Scolaire Couverte */}
        <div 
          className="p-4 rounded-2xl border bg-white shadow-xs space-y-1 relative overflow-hidden"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${theme.colors.textMuted}`}>Élèves Protégés / Vaccinés</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-black ${theme.colors.textPrimary}`}>
              {nationalMetrics.populationProtegee.toLocaleString('fr-FR')}
            </span>
            <span className="text-xs text-stone-500 font-semibold">élèves</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
            <span>Réseau scolaire total</span>
            <span className="font-bold text-stone-700">6 610 établissements</span>
          </div>
          <div className="text-[10px] text-stone-500">
            Liaisons CSI référents certifiées
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. GRAPHIQUE 1: TAUX DE COUVERTURE VACCINALE PEV PAR RÉGION (RECHARTS)    */}
      {/* ========================================================================= */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                Taux de Couverture Vaccinale Obligatoire (PEV) par Région
              </h3>
            </div>
            <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
              Comparaison entre la période actuelle ({selectedPeriode}) et le trimestre précédent. Ligne d’objectif ministériel fixé à 90.0%.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-600" />
              <span className="text-stone-600 font-semibold">Conforme (≥ 90%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500" />
              <span className="text-stone-600 font-semibold">Vigilance (80-89%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-rose-600" />
              <span className="text-stone-600 font-semibold">Alerte Critique (&lt; 80%)</span>
            </div>
          </div>
        </div>

        {/* Graphique Recharts BarChart & ComposedChart */}
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartPevData} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0E5D6" />
              <XAxis 
                dataKey="region" 
                tick={{ fontSize: 11, fill: '#5C4D3E', fontWeight: 600 }}
                tickLine={{ stroke: '#E6D7C3' }}
              />
              <YAxis 
                domain={[60, 100]} 
                tick={{ fontSize: 11, fill: '#5C4D3E' }}
                unit="%"
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const regionAnnotations = annotations.filter(a => a.codeRegion === data.code);
                    return (
                      <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xl text-xs space-y-1.5 max-w-xs z-50">
                        <div className="flex items-center justify-between border-b pb-1 font-bold text-stone-900">
                          <span>Région de {data.region}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            data.tauxActuel >= 90 ? 'bg-emerald-100 text-emerald-800' :
                            data.tauxActuel >= 80 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {data.tauxActuel >= 90 ? 'Conforme' : data.tauxActuel >= 80 ? 'Vigilance' : 'Alerte'}
                          </span>
                        </div>
                        <div className="text-stone-700">
                          Taux PEV Actuel : <strong className="text-stone-900">{data.tauxActuel}%</strong>
                        </div>
                        <div className="text-stone-500 text-[11px]">
                          Trimestre Précédent : {data.tauxPrecedent}% (Évolution: {data.tauxActuel >= data.tauxPrecedent ? '+' : ''}{(data.tauxActuel - data.tauxPrecedent).toFixed(1)}%)
                        </div>
                        <div className="text-[10px] text-stone-500 grid grid-cols-2 gap-1 pt-1 border-t">
                          <span>BCG: {data.bcg}%</span>
                          <span>Polio: {data.polio}%</span>
                          <span>Méningite A: {data.meningite}%</span>
                          <span>Rougeole: {data.rougeole}%</span>
                        </div>
                        {regionAnnotations.length > 0 && (
                          <div className="pt-1.5 border-t border-amber-200 text-[10px] text-amber-900 bg-amber-50 p-1.5 rounded-lg">
                            <strong className="block font-bold">💬 Note DREN ({regionAnnotations[0].auteurNom}):</strong>
                            <p className="line-clamp-2">{regionAnnotations[0].texte}</p>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                verticalAlign="top" 
                align="right" 
                wrapperStyle={{ paddingBottom: 10, fontSize: 11 }}
              />

              {/* Ligne d'objectif ministériel */}
              <ReferenceLine 
                y={90} 
                stroke="#0D8738" 
                strokeDasharray="5 5" 
                strokeWidth={2}
                label={{ value: 'Objectif National MEN (90%)', fill: '#0D8738', fontSize: 10, position: 'top' }}
              />

              {/* Barres actuelles colorisées selon seuil */}
              <Bar dataKey="tauxActuel" name="Taux Actuel (%)" radius={[6, 6, 0, 0]}>
                {chartPevData.map((entry, index) => {
                  let barColor = '#0D8738'; // Conforme
                  if (entry.tauxActuel < 80) barColor = '#E11D48'; // Alerte rouge
                  else if (entry.tauxActuel < 90) barColor = '#D97706'; // Vigilance
                  return <Cell key={`cell-${index}`} fill={barColor} />;
                })}
              </Bar>

              {/* Ligne de tendance du trimestre précédent */}
              <Line 
                type="monotone" 
                dataKey="tauxPrecedent" 
                name="Trimestre Précédent (%)" 
                stroke="#877464" 
                strokeWidth={2}
                dot={{ r: 4, fill: '#877464' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. GRAPHIQUE 2: STOCKS DE MÉDICAMENTS PAR RÉGION AVEC SEUIL CRITIQUE      */}
      {/* ========================================================================= */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                Stocks de Médicaments d’Urgence par Région & Contrôle du Seuil Critique
              </h3>
            </div>
            <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
              Mise en évidence automatique en rouge des régions en rupture d’approvisionnement (Seuil défini: {seuilCritiqueStock} unités).
            </p>
          </div>

          {/* Ajustement interactif du seuil critique */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-xl text-xs">
              <span className="text-stone-600 font-semibold">Seuil critique d'alerte :</span>
              <input 
                type="range" 
                min={1000} 
                max={4000} 
                step={250}
                value={seuilCritiqueStock}
                onChange={(e) => setSeuilCritiqueStock(Number(e.target.value))}
                className="w-24 cursor-pointer accent-rose-600"
              />
              <span className="font-mono font-bold text-rose-700">{seuilCritiqueStock} u.</span>
            </div>

            <button
              onClick={() => handleTriggerSendEmailAlert()}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Alerter DREN
            </button>
          </div>
        </div>

        {/* Graphique Recharts BarChart des stocks */}
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartStocksData} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0E5D6" />
              <XAxis 
                dataKey="region" 
                tick={{ fontSize: 11, fill: '#5C4D3E', fontWeight: 600 }}
              />
              <YAxis 
                tick={{ fontSize: 11, fill: '#5C4D3E' }}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xl text-xs space-y-1.5 max-w-xs z-50">
                        <div className="flex items-center justify-between border-b pb-1 font-bold text-stone-900">
                          <span>Région de {data.region}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            data.isCritical ? 'bg-rose-100 text-rose-800 font-black' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {data.isCritical ? '🔴 SOUS LE SEUIL CRITIQUE' : '🟢 STOCK CONFORME'}
                          </span>
                        </div>
                        <div className="text-stone-700">
                          Stock Total Disponible : <strong className="text-stone-900">{data.totalStock} unités</strong> ({data.joursCouverture} jours restants)
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1 border-t text-stone-600">
                          <span>Paracétamol: <strong>{data.paracetamol}</strong></span>
                          <span>Bétadine: <strong>{data.betadine}</strong></span>
                          <span>Bandes: <strong>{data.bandes}</strong></span>
                          <span>SRO: <strong>{data.sro}</strong></span>
                          <span>CTA Palu: <strong>{data.ctaPaludisme}</strong></span>
                          <span className={data.serumAntivenimeux < 15 ? 'text-rose-700 font-bold' : ''}>
                            Sérum Antiven.: <strong>{data.serumAntivenimeux}</strong>
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 10, fontSize: 11 }} />

              {/* Ligne rouge du seuil critique */}
              <ReferenceLine 
                y={seuilCritiqueStock} 
                stroke="#E11D48" 
                strokeWidth={2}
                strokeDasharray="4 4"
                label={{ 
                  value: `Seuil Critique Régional (${seuilCritiqueStock} u.)`, 
                  fill: '#E11D48', 
                  fontSize: 10, 
                  position: 'insideTopRight' 
                }}
              />

              {/* Barres empilées détaillées */}
              <Bar dataKey="paracetamol" name="Paracétamol" stackId="a" fill="#0284C7" />
              <Bar dataKey="betadine" name="Antiseptiques" stackId="a" fill="#0D8738" />
              <Bar dataKey="sro" name="SRO Diarrhée" stackId="a" fill="#D97706" />
              <Bar dataKey="ctaPaludisme" name="CTA Paludisme" stackId="a" fill="#8F711C" />
              <Bar dataKey="serumAntivenimeux" name="Sérum Antivenimeux" stackId="a" fill="#E11D48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. RADAR & ANNOTATIONS DE COMMANDEMENT SANITAIRE                          */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart des 6 Vaccins Clés */}
        <div 
          className="lg:col-span-6 p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                Profil Vaccinal Radar - PEV Scolaire
              </h3>
              <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
                Couverture par pathologie comparée à la cible de santé publique.
              </p>
            </div>

            {/* Sélecteur de région pour le radar */}
            <select
              value={selectedRegionCode}
              onChange={(e) => setSelectedRegionCode(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold text-stone-800 focus:outline-none"
            >
              <option value="TOUTES">Toutes Régions (Moyenne)</option>
              {regionsData.map(r => (
                <option key={r.codeRegion} value={r.codeRegion}>
                  {r.nomRegion}
                </option>
              ))}
            </select>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#E6D7C3" />
                <PolarAngleAxis dataKey="vaccin" tick={{ fontSize: 10, fill: '#5C4D3E' }} />
                <PolarRadiusAxis angle={30} domain={[50, 100]} tick={{ fontSize: 9 }} />
                <Radar name="Couverture Réelle (%)" dataKey="taux" stroke="#0D8738" fill="#0D8738" fillOpacity={0.4} />
                <Radar name="Cible Recommandée (%)" dataKey="cible" stroke="#D97706" fill="#D97706" fillOpacity={0.15} strokeDasharray="3 3" />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Panneau des Annotations Textuelles Directes */}
        <div 
          className="lg:col-span-6 p-5 rounded-2xl border bg-white shadow-xs space-y-4 flex flex-col justify-between"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div>
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                    Annotations & Consignes de Commandement ({annotations.length})
                  </h3>
                  <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
                    Communication textuelle directe ancrée entre la Direction Nationale et les DREN.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowAddAnnotationModal(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                + Ajouter
              </button>
            </div>

            {/* Liste des annotations */}
            <div className="space-y-3 mt-3 max-h-56 overflow-y-auto pr-1">
              {annotations.map((ann) => (
                <div 
                  key={ann.id} 
                  className={`p-3 rounded-xl border text-xs space-y-1.5 transition-all ${
                    ann.niveauPriorite === 'URGENCE_SANITAIRE'
                      ? 'bg-rose-50/70 border-rose-300'
                      : ann.niveauPriorite === 'ATTENTION'
                      ? 'bg-amber-50/70 border-amber-300'
                      : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900">{ann.nomRegion}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ann.niveauPriorite === 'URGENCE_SANITAIRE' ? 'bg-rose-200 text-rose-900' :
                        ann.niveauPriorite === 'ATTENTION' ? 'bg-amber-200 text-amber-900' : 'bg-stone-200 text-stone-800'
                      }`}>
                        {ann.niveauPriorite === 'URGENCE_SANITAIRE' ? 'URGENCE' : ann.niveauPriorite}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-500 font-mono">
                      {ann.date} {ann.heure}
                    </span>
                  </div>

                  <p className="text-stone-800 leading-relaxed font-medium">
                    "{ann.texte}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-stone-600 pt-1 border-t border-stone-200/60">
                    <span>Auteur: <strong>{ann.auteurNom}</strong> ({ann.auteurRole})</span>
                    <span className="text-emerald-700 font-semibold">
                      {ann.traitee ? '✓ Traité' : '⏳ Action en cours'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 text-[11px] text-stone-500 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-stone-400" />
            <span>Toutes les annotations sont archivées et incluses dans le rapport PDF officiel.</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 7. MODALE : AJOUTER UNE ANNOTATION TEXTUELLE SUR LE GRAPHIQUE             */}
      {/* ========================================================================= */}
      {showAddAnnotationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Ajouter une Annotation sur les Graphiques
                </h3>
              </div>
              <button 
                onClick={() => setShowAddAnnotationModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAnnotation} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Région Ciblée (*)</label>
                  <select
                    value={newAnnotation.codeRegion}
                    onChange={(e) => setNewAnnotation({ ...newAnnotation, codeRegion: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800 focus:outline-none"
                  >
                    {regionsData.map(r => (
                      <option key={r.codeRegion} value={r.codeRegion}>
                        {r.nomRegion} ({r.codeRegion})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-stone-600 font-bold mb-1">Indicateur Lié</label>
                  <select
                    value={newAnnotation.indicateurCible}
                    onChange={(e) => setNewAnnotation({ ...newAnnotation, indicateurCible: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800 focus:outline-none"
                  >
                    <option value="STOCKS_MEDICAMENTS">Stocks de Médicaments</option>
                    <option value="SERUM_ANTIVENIMEUX">Sérum Antivenimeux (Urgence)</option>
                    <option value="COUVERTURE_PEV">Couverture Vaccinale PEV</option>
                    <option value="RETARDS_VACCINAUX">Retards Vaccinaux</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Votre Nom (*)</label>
                  <input
                    type="text"
                    required
                    value={newAnnotation.auteurNom}
                    onChange={(e) => setNewAnnotation({ ...newAnnotation, auteurNom: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Rôle / Fonction (*)</label>
                  <input
                    type="text"
                    required
                    value={newAnnotation.auteurRole}
                    onChange={(e) => setNewAnnotation({ ...newAnnotation, auteurRole: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Niveau de Priorité</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['INFO', 'ATTENTION', 'URGENCE_SANITAIRE'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewAnnotation({ ...newAnnotation, niveauPriorite: p })}
                      className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                        newAnnotation.niveauPriorite === p 
                          ? p === 'URGENCE_SANITAIRE' ? 'bg-rose-100 border-rose-500 text-rose-800' :
                            p === 'ATTENTION' ? 'bg-amber-100 border-amber-500 text-amber-800' : 'bg-emerald-100 border-emerald-500 text-emerald-800'
                          : 'bg-stone-50 border-stone-200 text-stone-600'
                      }`}
                    >
                      {p === 'URGENCE_SANITAIRE' ? '🚨 Urgence' : p === 'ATTENTION' ? '⚠️ Attention' : 'ℹ️ Info'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Texte de l'Annotation / Consigne (*)</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ex: Réassort d'urgence demandé suite à l'inondation des salles de classe et isolement du CSI..."
                  value={newAnnotation.texte}
                  onChange={(e) => setNewAnnotation({ ...newAnnotation, texte: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-1"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddAnnotationModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer l'Annotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. MODALE : NOTIFICATION EMAIL AUTOMATIQUE AUX DIRECTEURS RÉGIONAUX (DREN)*/}
      {/* ========================================================================= */}
      {showEmailModal && selectedRegionForEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-2xl rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-rose-100 text-rose-800">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                    Transmission d'Alerte Officielle par Courriel
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Circulaire ministérielle MEN/DNSS n° 2026-088 relative à la prévention des ruptures de pharmacie scolaire.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowEmailModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {emailSentSuccess ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-black text-base text-stone-900">
                  Alerte Sanitaire Transmise avec Succès
                </h4>
                <p className="text-stone-600 max-w-md mx-auto text-xs">
                  Le message officiel a été acheminé à <strong>{selectedRegionForEmail.directeurRegional.email}</strong> avec copie à la Direction des Ressources Financières et du Matériel (DRFM) et à la Pharmacie Populaire du Niger.
                </p>
                <div className="p-3 bg-stone-50 rounded-xl font-mono text-[11px] text-stone-600 border border-stone-200">
                  Horodatage WORM: {new Date().toISOString()} | Réf: DNSS-ALERTE-{selectedRegionForEmail.codeRegion}
                </div>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-xs cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* En-tête courriel */}
                <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-500 font-semibold">Destinataire Principal :</span>
                    <strong className="text-stone-900 font-mono">
                      {selectedRegionForEmail.directeurRegional.nom} &lt;{selectedRegionForEmail.directeurRegional.email}&gt;
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-500 font-semibold">Copies conformes (CC) :</span>
                    <span className="text-stone-700 font-mono">
                      drfm.appro@education.gouv.ne, dnss.sante@education.gouv.ne, onppc.centrale@sante.gouv.ne
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] border-t pt-1.5 border-stone-200">
                    <span className="text-stone-500 font-semibold">Objet Officiel :</span>
                    <strong className="text-rose-900 font-bold">
                      URGENT - Seuil Critique de Stocks Médicaux Dépassé - DREN {selectedRegionForEmail.nomRegion}
                    </strong>
                  </div>
                </div>

                {/* Corps officiel du message */}
                <div className="p-4 rounded-xl border border-stone-300 bg-white text-stone-800 space-y-3 font-serif text-[12px] leading-relaxed shadow-xs">
                  <p><strong>Monsieur / Madame le Directeur Régional,</strong></p>
                  
                  <p>
                    Le système national de surveillance de la Santé Scolaire (SIGEA-MEN Niger) signale que les stocks de médicaments d'urgence disponibles pour les établissements de votre région (<strong>{selectedRegionForEmail.nomRegion}</strong>) sont passés sous le seuil d'alerte critique :
                  </p>

                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg font-sans text-xs space-y-1">
                    <div>• Stock global restant : <strong>{selectedRegionForEmail.totalStockUnites} unités</strong> (Seuil critique : {seuilCritiqueStock} unités).</div>
                    <div>• Sérum antivenimeux d'urgence : <strong className="text-rose-800">{selectedRegionForEmail.stocksMedicaments.serumAntivenimeux} doses</strong> (Seuil minimal : {seuilSerumAntivenimeux} doses).</div>
                    <div>• Couverture prévisionnelle estimée : <strong>{selectedRegionForEmail.joursCouvertureEstimes} jours seulement</strong>.</div>
                  </div>

                  <p>
                    En application du Décret N° 2021-349/PRN et des instructions de Son Excellence Monsieur le Ministre, il vous est demandé d'émettre sans délai un bordereau d'expression de besoin auprès du dépôt régional de l'Office National des Produits Pharmaceutiques et Chimiques (ONPPC) et d'en tenir informée la DNSS.
                  </p>

                  <p className="pt-2 text-right">
                    <em>Pour le Ministre et par ordre,<br />
                    Le Directeur National de la Santé Scolaire (DNSS)</em>
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => setShowEmailModal(false)}
                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    disabled={emailSending}
                    onClick={handleConfirmSendEmail}
                    className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer flex items-center gap-2 bg-rose-600 hover:bg-rose-700"
                  >
                    {emailSending ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Transmission en cours...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Envoyer l'Alerte Officielle
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. PANNEAU LATÉRAL (DRAWER) : HISTORIQUE CHRONOLOGIQUE DES ALERTES        */}
      {/* ========================================================================= */}
      {showDrawerHistory && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto border-l border-stone-200 space-y-4">
            <div>
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-700" />
                  <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                    Historique Chronologique des Alertes
                  </h3>
                </div>
                <button
                  onClick={() => setShowDrawerHistory(false)}
                  className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-stone-600 mt-2">
                Traçabilité des alertes déclenchées par l'algorithme de surveillance ou les médecins inspecteurs.
              </p>

              {/* Liste chronologique des alertes */}
              <div className="mt-4 space-y-3">
                {alertes.map((alt) => (
                  <div 
                    key={alt.id} 
                    className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2 text-xs hover:border-amber-400 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-stone-500">{alt.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        alt.statut === 'CRITIQUE_NON_TRAITEE' ? 'bg-rose-100 text-rose-800' :
                        alt.statut === 'NOTIFICATION_DREN_ENVOYEE' ? 'bg-amber-100 text-amber-800' :
                        alt.statut === 'ORDRE_ACHEMINEMENT_DRFM' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {alt.statut === 'CRITIQUE_NON_TRAITEE' ? '🔴 Non traitée' :
                         alt.statut === 'NOTIFICATION_DREN_ENVOYEE' ? '✉️ DREN Notifiée' :
                         alt.statut === 'ORDRE_ACHEMINEMENT_DRFM' ? '🚚 En Acheminement' : '🟢 Résolue'}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-stone-900">
                        {alt.nomRegion} - {alt.typeMedicament}
                      </h4>
                      <p className="text-stone-700 text-[11px] mt-0.5 leading-snug">
                        {alt.observations}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between text-[10px] text-stone-500">
                      <span>Déclencheur: <strong>{alt.declencheur}</strong></span>
                      <span className="font-mono">{alt.timestamp}</span>
                    </div>

                    {alt.actionEntreprise && (
                      <div className="p-2 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-medium">
                        ✓ Action: {alt.actionEntreprise}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200">
              <button
                onClick={() => setShowDrawerHistory(false)}
                className="w-full py-2.5 rounded-xl font-bold text-xs border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Fermer le Panneau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
