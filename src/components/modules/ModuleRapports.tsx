import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar, 
  FileCheck2, 
  Search, 
  Layers, 
  Filter,
  FileSpreadsheet,
  FileDown,
  CheckCircle2,
  Sparkles,
  Scale,
  Award,
  FileSignature,
  ShieldCheck,
  PenTool,
  ExternalLink
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { DocumentExportService } from '../../services/documentExport';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { useSahelianTheme } from '../../context/ThemeContext';
import { 
  ReportPdfExportUtil, 
  MinisterialDocType, 
  SealColorTheme 
} from '../../utils/reportPdfExportUtil';
import { ActeRegalienPdfService } from '../../services/acteRegalienPdfService';
import { AnnuaireMenReportSuite } from './rapports/AnnuaireMenReportSuite';
import { AutomatedPeriodicReportingPanel } from './rapports/AutomatedPeriodicReportingPanel';
import { AutomatedReportsService } from '../../services/automatedReportsService';
import { AudioDocReader } from '../common/AudioDocReader';
import { CrossModuleAnalyticsService } from '../../services/crossModuleAnalyticsService';
import { CrossModuleQualityObservatory } from '../analytics/CrossModuleQualityObservatory';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleRapportsProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleRapports: React.FC<ModuleRapportsProps> = ({ currentUser, activeSubModule, onNavigateToModule }) => {
  const [activeMainSection, setActiveMainSection] = useState<'RAPPORTS_AUTO_COLLAB' | 'ANNUAIRE_MEN_SUITE' | 'CATALOGUE_50_FORMATS' | 'OBSERVATOIRE_QUALITE'>(() =>
    AutomatedReportsService.hasPendingReportId() || activeSubModule === 'rap_campagnes_auto'
      ? 'RAPPORTS_AUTO_COLLAB'
      : 'ANNUAIRE_MEN_SUITE'
  );
  const [reportType, setReportType] = useState<string>('ANNUEL');
  const [selectedReport, setSelectedReport] = useState<string>('REP-ANN-01');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);
  const { theme } = useSahelianTheme();

  // Handle activeSubModule from Sidebar & deep-links from Messagerie
  React.useEffect(() => {
    if (AutomatedReportsService.hasPendingReportId() || activeSubModule === 'rap_campagnes_auto') {
      setActiveMainSection('RAPPORTS_AUTO_COLLAB');
      return;
    }
    if (!activeSubModule) return;
    if (activeSubModule === 'rap_observatoire_qualite') {
      setActiveMainSection('OBSERVATOIRE_QUALITE');
    } else if (['rap_audit_men', 'rap_annuaire_word', 'rap_fiches_collecte', 'rap_consolidation_dren'].includes(activeSubModule)) {
      setActiveMainSection('ANNUAIRE_MEN_SUITE');
    } else {
      setActiveMainSection('CATALOGUE_50_FORMATS');
      if (activeSubModule === 'rap_journalier') setReportType('JOURNALIER');
      else if (activeSubModule === 'rap_hebdo') setReportType('HEBDOMADAIRE');
      else if (activeSubModule === 'rap_mensuel') setReportType('MENSUEL');
      else if (activeSubModule === 'rap_annuel') setReportType('ANNUEL');
      else if (activeSubModule === 'rap_sectoriel') setReportType('SECTORIEL');
      else if (activeSubModule === 'rap_juridique') setReportType('JURIDIQUE');
      else if (activeSubModule === 'rap_staff') setReportType('STAFF');
      else if (activeSubModule === 'rap_mdm') setReportType('MDM');
      else if (activeSubModule === 'rap_export') setIsDocGenModalOpen(true);
    }
  }, [activeSubModule]);

  // États pour l'utilitaire d'export PDF ministériel officiel réutilisable
  const [isDocGenModalOpen, setIsDocGenModalOpen] = useState<boolean>(false);
  const [selectedDocType, setSelectedDocType] = useState<MinisterialDocType>('RAPPORT_MINISTERIEL_COMPLET');
  const [selectedSealColor, setSelectedSealColor] = useState<SealColorTheme>('EMERAUDE_OFFICIEL');
  const [includeSeal, setIncludeSeal] = useState<boolean>(true);
  const [includeWatermark, setIncludeWatermark] = useState<boolean>(true);
  const [watermarkText, setWatermarkText] = useState<string>('RÉPUBLIQUE DU NIGER');
  const [includeQrCode, setIncludeQrCode] = useState<boolean>(true);
  const [customSignataire, setCustomSignataire] = useState<string>(`${currentUser.prenom} ${currentUser.nom}`);
  const [customRecommendation, setCustomRecommendation] = useState<string>(
    'Transmission formelle aux directions centrales et déconcentrées pour application immédiate des mesures de régulation.'
  );

  const categories = [
    { id: 'JOURNALIER', label: '10.1 Rapports Journaliers (Présence, Incidents, Cantine)' },
    { id: 'HEBDOMADAIRE', label: '10.2 Rapports Hebdomadaires (Assiduité, Abandons)' },
    { id: 'MENSUEL', label: '10.3 Rapports Mensuels (Effectifs, RH, Dépenses)' },
    { id: 'ANNUEL', label: '10.4 Rapports Annuels & Annuaires Statistiques Nationaux' },
    { id: 'SECTORIEL', label: '10.5 Bilans Sectoriels (PASEC, RESEN, UNESCO)' },
    { id: 'JURIDIQUE', label: '10.6 Rapports Juridiques (Conformité & Textes)' },
    { id: 'STAFF', label: '10.9 Rapports Staff Établissement (Art. 1.8)' },
    { id: 'MDM', label: '10.11 Rapports Unicité & Qualité des Données' }
  ];

  const reportsList = [
    { 
      id: 'REP-JOUR-01', 
      cat: 'JOURNALIER', 
      titre: 'Rapport Journalier de Présence des Élèves (National)', 
      date: "Aujourd'hui 09:00", 
      taille: '24 Ko',
      desc: 'Pointage consolidé des 22 890 établissements scolaires du Niger.',
      stats: { total: '4 125 000 élèves présents', taux: '94.6%', absents: '235 000' }
    },
    { 
      id: 'REP-JOUR-02', 
      cat: 'JOURNALIER', 
      titre: "Rapport d'Incidents et Alertes de Sécurité Scolaire", 
      date: "Aujourd'hui 07:30", 
      taille: '14 Ko',
      desc: 'Suivi des alertes climatiques, inondations et fermetures préventives.',
      stats: { alertes: '6 zones sous surveillance', eie: '1 450 espaces temporaires', reouvertures: '4 écoles' }
    },
    { 
      id: 'REP-HEBD-01', 
      cat: 'HEBDOMADAIRE', 
      titre: "Synthèse Hebdomadaire d'Assiduité & Détection Abandons", 
      date: 'Lundi 22 Sep', 
      taille: '48 Ko',
      desc: 'Détection précoce du décrochage scolaire, cantines et soutien aux filles.',
      stats: { assiduiteMoyenne: '93.2%', signauxDecrochage: '1 420 élèves ciblés', cantinesActives: '3 850' }
    },
    { 
      id: 'REP-MENS-01', 
      cat: 'MENSUEL', 
      titre: 'Tableau de Bord Mensuel des Effectifs par DREN & Cycle', 
      date: '1er Sep 2026', 
      taille: '180 Ko',
      desc: 'Consolidation mensuelle du Taux Brut de Scolarisation et de la carte scolaire.',
      stats: { inscrits: '4 360 000', enseignants: '76 600', ratioSTR: '56:1', paillotes: '18 200' }
    },
    { 
      id: 'REP-ANN-01', 
      cat: 'ANNUEL', 
      titre: 'Annuaire Statistique National de l\'Éducation et de l\'Alphabétisation (MEN 2025-2026)', 
      date: '31 Août 2026', 
      taille: '4.2 Mo',
      desc: 'Publication officielle de référence : TBS, ratios élèves/classe, infrastructures, déperdition scolaire.',
      stats: { etablissements: '22 890', elevesInscrits: '4 450 000', tauxAchevement: '68.4%', tauxScolarisationFilles: '48.9%' }
    },
    { 
      id: 'REP-SECT-01', 
      cat: 'SECTORIEL', 
      titre: 'Bilan Sectoriel Éducation & Évaluation PASEC / RESEN', 
      date: '15 Juillet 2026', 
      taille: '2.8 Mo',
      desc: 'Diagnostics des acquis fondamentaux en lecture et calcul (CONFEMEN / Banque Mondiale).',
      stats: { acquisLecture: '54.2% seuil suffisant', acquisCalcul: '58.7% seuil suffisant', investissementPIB: '4.1%' }
    },
    { 
      id: 'REP-JUR-01', 
      cat: 'JURIDIQUE', 
      titre: 'Registre de Conformité Juridique des Actes et Décisions', 
      date: '20 Sep 2026', 
      taille: '56 Ko',
      desc: 'Contrôle de légalité au titre de la Constitution 2010 et du Décret 2021-349.',
      stats: { actesControles: '320 actes', conformes: '100%', baseLegaleVerifiee: 'Active' }
    },
    { 
      id: 'REP-STAFF-01', 
      cat: 'STAFF', 
      titre: "État Exhaustif du Personnel Enseignant et d'Appui par École", 
      date: '15 Sep 2026', 
      taille: '92 Ko',
      desc: 'Inventaire nominatif des postes pourvus et des besoins de recrutement (Art. 1.8).',
      stats: { postesPourvus: '76 600 enseignants', personnelAppui: '10 000', deficit: '32 300 postes' }
    },
    { 
      id: 'REP-MDM-01', 
      cat: 'MDM', 
      titre: 'Rapport Qualité MDM : Détection et Résolution des Doublons', 
      date: '24 Sep 2026', 
      taille: '35 Ko',
      desc: 'Rapport de gouvernance sur les 28 entités maîtresses et règles d\'unicité.',
      stats: { uniciteScore: '99.4%', doublonsDetectes: '18 résolus', ueiActives: '22 890' }
    }
  ];

  const filtered = reportsList.filter(r => r.cat === reportType);
  const activeReport = reportsList.find(r => r.id === selectedReport) || reportsList[0];

  // Données dynamiques consolidées par DREN et indicateurs transversaux fiables
  const liveSnapshot = React.useMemo(() => CrossModuleAnalyticsService.getGlobalObservatorySnapshot(), [activeMainSection, reportType]);
  const liveScorecards = React.useMemo(() => CrossModuleAnalyticsService.getRegionalPlanningScorecards(), [activeMainSection, reportType]);

  const drenBreakdownData = liveScorecards.map(r => ({
    code: r.code,
    nom: r.region,
    inscrits: r.inscrits,
    enseignants: r.enseignants,
    presencePct: r.tauxPresencePct,
    incidents: r.ecolesCriseLive,
    iqse: r.iqse,
    ifd: r.ifd,
    pdiLive: r.elevesPdiLive,
    conformite: r.ifd >= 92 ? 'Certifié Fiable' : 'Vérification'
  }));

  // EXPORT EXCEL (.xlsx)
  const handleExportExcel = () => {
    setIsExporting(true);
    try {
      const sheet1Data = drenBreakdownData.map(d => ({
        'Code Région': d.code,
        'Direction Régionale (DREN)': d.nom,
        'Élèves Concernés': d.inscrits,
        'Personnel Enseignant': d.enseignants,
        'Taux de Présence / Assiduité (%)': `${d.presencePct}%`,
        'Écoles en Crise ESU': d.incidents,
        'Élèves PDI Suivis': d.pdiLive,
        'Qualité Service IQSE (%)': `${d.iqse}%`,
        'Fiabilité Statistique IFD (%)': `${d.ifd}%`,
        'Audit Conformité': d.conformite
      }));

      const sheet2Synthese = [
        { Paramètre: 'Référence Officielle du Rapport', Valeur: activeReport.id },
        { Paramètre: 'Titre du Rapport', Valeur: activeReport.titre },
        { Paramètre: 'Catégorie Contractuelle', Valeur: activeReport.cat },
        { Paramètre: 'Ministère Responsable', Valeur: "Ministère de l'Éducation Nationale du Niger" },
        { Paramètre: 'Éditeur Habilité', Valeur: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})` },
        { Paramètre: 'Date & Heure d\'Extraction', Valeur: new Date().toISOString() },
        { Paramètre: 'Total Élèves Couverts', Valeur: liveSnapshot.totalElevesCouverts.toLocaleString('fr-FR') },
        { Paramètre: 'Corps Enseignant Actif', Valeur: liveSnapshot.totalEnseignantsActifs.toLocaleString('fr-FR') },
        { Paramètre: 'Indice Qualité Service Global (IQSE)', Valeur: `${liveSnapshot.indiceQualiteServiceGlobal}%` },
        { Paramètre: 'Indice Fiabilité des Données (IFD)', Valeur: `${liveSnapshot.indiceFiabiliteDonneesGlobal}%` },
        { Paramètre: 'Cohérence Inter-Modules', Valeur: `${liveSnapshot.tauxCoherenceInterModules}%` },
        { Paramètre: 'Base Légale Opposable', Valeur: 'Décret 2021-349/PRN/MEN & Arrêtés 0116/0117' },
        { Paramètre: 'Garantie WORM SHA-256', Valeur: liveSnapshot.wormIntegrity.isIntact ? 'Intégrité 100% Vérifiée' : 'Contrôle Requis' }
      ];

      DocumentExportService.exportToExcel(
        `${activeReport.id}_OFFICIEL_SIGEA_${new Date().toISOString().slice(0, 10)}.xlsx`,
        [
          { sheetName: 'Données DRENs Fiabilisées', data: sheet1Data },
          { sheetName: 'Synthèse Métadonnées', data: sheet2Synthese }
        ]
      );

      setExportSuccessMsg('Classeur Excel (.xlsx) fiabilisé téléchargé avec succès !');
      setTimeout(() => setExportSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Erreur export Excel :', err);
    } finally {
      setIsExporting(false);
    }
  };

  // EXPORT PDF MINISTÉRIEL OFFICIEL (UTILITAIRE RÉUTILISABLE HAUTE FIDÉLITÉ)
  const handleExportPdf = (
    docType: MinisterialDocType = selectedDocType, 
    color: SealColorTheme = selectedSealColor
  ) => {
    setIsExporting(true);
    try {
      const statsCards = Object.entries(activeReport.stats || {}).map(([key, val]) => ({
        label: key.toUpperCase().replace(/_/g, ' '),
        value: String(val),
        sublabel: `Fiabilité IFD ${liveSnapshot.indiceFiabiliteDonneesGlobal}%`
      }));

      const defaultStats = [
        { label: 'ÉLÈVES COUVERTS', value: liveSnapshot.totalElevesCouverts.toLocaleString('fr-FR'), sublabel: '8 DRENs interconnectées' },
        { label: 'QUALITÉ SERVICE (IQSE)', value: `${liveSnapshot.indiceQualiteServiceGlobal}%`, sublabel: 'Baromètre inter-modules' },
        { label: 'FIABILITÉ DONNÉES (IFD)', value: `${liveSnapshot.indiceFiabiliteDonneesGlobal}%`, sublabel: `Cohérence ${liveSnapshot.tauxCoherenceInterModules}%` },
        { label: 'CORPS ENSEIGNANT', value: liveSnapshot.totalEnseignantsActifs.toLocaleString('fr-FR'), sublabel: `${liveSnapshot.totalEtablissementsUei.toLocaleString('fr-FR')} UEI` }
      ];

      const tableSection = {
        title: `Ventilation Régionale Fiabilisée · ${activeReport.titre}`,
        columns: [
          { header: 'Code', key: 'code', width: 0.7 },
          { header: 'Direction Régionale (DREN)', key: 'nom', width: 2.0 },
          { header: 'Élèves Inscrits', key: 'inscritsStr', width: 1.4 },
          { header: 'Présence', key: 'presenceStr', width: 1.0 },
          { header: 'IQSE', key: 'iqseStr', width: 0.9 },
          { header: 'IFD', key: 'ifdStr', width: 0.9 },
          { header: 'Crises ESU', key: 'incidents', width: 0.9 },
          { header: 'Statut Audit', key: 'conformite', width: 1.3 }
        ],
        data: drenBreakdownData.map(d => ({
          code: d.code,
          nom: d.nom,
          inscritsStr: d.inscrits.toLocaleString('fr-FR'),
          presenceStr: `${d.presencePct}%`,
          iqseStr: `${d.iqse}%`,
          ifdStr: `${d.ifd}%`,
          incidents: d.incidents,
          conformite: d.conformite
        }))
      };

      ReportPdfExportUtil.downloadMinisterialReportPdf({
        reportTitle: activeReport.titre,
        reportCategory: activeReport.cat,
        reportId: activeReport.id,
        reportDescription: `${activeReport.desc} · Indice Qualité Service IQSE ${liveSnapshot.indiceQualiteServiceGlobal}% · Fiabilité Statistique IFD ${liveSnapshot.indiceFiabiliteDonneesGlobal}%`,
        authorName: customSignataire,
        authorRole: currentUser.role,
        documentType: docType,
        sealColor: color,
        includeSeal,
        includeWatermark,
        watermarkText,
        includeQrCode,
        statsCards: statsCards.length > 0 ? statsCards : defaultStats,
        tableSection,
        recommendations: [
          customRecommendation,
          "Maintien de la traçabilité continue dans le registre WORM 50 ans du Ministère.",
          "Transmission prioritaire aux inspections pédagogiques ICEP et chefs d'établissement pour régulation."
        ],
        filename: `SIGEA_OFFICIEL_${activeReport.id}_${docType}_${new Date().toISOString().slice(0, 10)}.pdf`
      });

      setExportSuccessMsg(`Document ministériel officiel « ${activeReport.id} » généré et téléchargé en PDF Haute Fidélité avec Sceau Républicain !`);
      setIsDocGenModalOpen(false);
      setTimeout(() => setExportSuccessMsg(null), 4500);
    } catch (err) {
      console.error('Erreur export PDF ministériel :', err);
    } finally {
      setIsExporting(false);
    }
  };

  /* Exportation PDF certifiée aux normes MEN via ministerialPdfExport */
  const handleExportMinisterialTablePdf = () => {
    setIsExporting(true);
    try {
      MinisterialPdfExportService.exportTableToPdf({
        title: activeReport.titre,
        subtitle: `Extraction officielle fiabilisée · ${activeReport.desc} · Année 2026-2027`,
        category: `RAPPORT MEN - ${activeReport.cat}`,
        referenceCode: `SIGEA-RAP-${activeReport.id}`,
        legalBase: "Loi N° 98-12 d'Orientation du Système Éducatif & Décret N° 2021-349/PRN",
        themeColor: 'EMERAUDE',
        authorName: `${currentUser.prenom} ${currentUser.nom}`,
        authorRole: currentUser.role,
        authorStructure: 'Secrétariat Général · Direction des Statistiques et de la Planification',
        columns: [
          { header: 'CODE', key: 'code', width: 0.8 },
          { header: 'RÉGION DREN', key: 'nom', width: 2.0 },
          { header: 'ÉLÈVES', key: 'inscritsStr', align: 'right', width: 1.3 },
          { header: 'PRÉSENCE', key: 'presenceStr', align: 'right', width: 1.0 },
          { header: 'IQSE', key: 'iqseStr', align: 'right', width: 0.9 },
          { header: 'FIABILITÉ', key: 'ifdStr', align: 'right', width: 0.9 },
          { header: 'CRISES ESU', key: 'incidents', align: 'center', width: 1.0 },
          { header: 'AUDIT', key: 'conformite', width: 1.3 }
        ],
        data: drenBreakdownData.map(d => ({
          code: d.code,
          nom: d.nom,
          inscritsStr: d.inscrits.toLocaleString('fr-FR'),
          presenceStr: `${d.presencePct}%`,
          iqseStr: `${d.iqse}%`,
          ifdStr: `${d.ifd}%`,
          incidents: d.incidents,
          conformite: d.conformite
        })),
        metrics: [
          { label: 'Élèves Couverts', value: liveSnapshot.totalElevesCouverts.toLocaleString('fr-FR') },
          { label: 'Qualité Service (IQSE)', value: `${liveSnapshot.indiceQualiteServiceGlobal}%` },
          { label: 'Fiabilité Données (IFD)', value: `${liveSnapshot.indiceFiabiliteDonneesGlobal}%` },
          { label: 'Cohérence Modules', value: `${liveSnapshot.tauxCoherenceInterModules}%` }
        ],
        notes: [
          "Document officiel certifié généré par le moteur ministerialPdfExport du Système Intégré SIGEA-MEN Niger.",
          `Contrôle statistique : Complétude ${liveSnapshot.reliabilityBreakdown.completudePct}%, Conformité ${liveSnapshot.reliabilityBreakdown.conformiteFormatPct}%, Cohérence ${liveSnapshot.tauxCoherenceInterModules}%.`,
          "Horodatage cryptographique WORM 50 ans garantissant l'intégrité absolue des données."
        ],
        includeSeal: true,
        includeSignature: true,
        signataireTitre: 'Le Secrétaire Général du Ministère',
        signataireAutorite: 'Dr. Boubacar HASSANE',
        filename: `SIGEA_OFFICIEL_${activeReport.id}_${new Date().toISOString().slice(0, 10)}`
      });

      setExportSuccessMsg(`Document certifié aux normes MEN pour « ${activeReport.id} » généré avec succès !`);
      setTimeout(() => setExportSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Erreur export PDF ministériel:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast de succès */}
      {exportSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {exportSuccessMsg}
          </span>
          <span className="text-[10px] text-emerald-700 font-mono">SIGEA-DOC-GEN</span>
        </div>
      )}

      {/* Sélecteur de Mode Principal : Rapports Périodiques Auto Word/Comité, Annuaire Word Officiel, Observatoire Qualité & Catalogue 50+ Formats */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveMainSection('RAPPORTS_AUTO_COLLAB')}
          className={`px-4 py-3 text-xs font-black flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeMainSection === 'RAPPORTS_AUTO_COLLAB'
              ? 'border-emerald-700 text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-t-lg shadow-2xs'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <PenTool className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>Rapports Périodiques & Annuels Auto (Word · Messagerie · Comité)</span>
          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-mono font-bold">
            Auto · Word · PDF
          </span>
        </button>

        <button
          onClick={() => setActiveMainSection('ANNUAIRE_MEN_SUITE')}
          className={`px-4 py-3 text-xs font-black flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeMainSection === 'ANNUAIRE_MEN_SUITE'
              ? 'border-blue-700 text-blue-900 dark:text-blue-200 bg-blue-50/70 dark:bg-blue-950/40 rounded-t-lg shadow-2xs'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          <span>Annuaire Statistique National & Moteur Word (.docx Éditable)</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 font-mono font-bold">
            Rapport Officiel MEN
          </span>
        </button>

        <button
          onClick={() => setActiveMainSection('OBSERVATOIRE_QUALITE')}
          className={`px-4 py-3 text-xs font-black flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeMainSection === 'OBSERVATOIRE_QUALITE'
              ? 'border-amber-600 text-amber-900 dark:text-amber-200 bg-amber-50/70 dark:bg-amber-950/40 rounded-t-lg shadow-2xs'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Observatoire Qualité, Fiabilité & Rapports Croisés Inter-Modules</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-mono font-bold tabular-nums">
            IQSE {liveSnapshot.indiceQualiteServiceGlobal}% · IFD {liveSnapshot.indiceFiabiliteDonneesGlobal}%
          </span>
        </button>

        <button
          onClick={() => setActiveMainSection('CATALOGUE_50_FORMATS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeMainSection === 'CATALOGUE_50_FORMATS'
              ? 'border-emerald-700 text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-t-lg shadow-2xs'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Centre des 50+ Formats de Rapports Homologués (Titre X)</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-mono font-bold">
            50+ Modèles
          </span>
        </button>
      </div>

      {/* VUE 0 : RÉDACTION AUTOMATIQUE MULTI-PÉRIODICITÉS, RÉVISION WORD & COMITÉ NATIONAL */}
      {activeMainSection === 'RAPPORTS_AUTO_COLLAB' && (
        <AutomatedPeriodicReportingPanel
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* VUE 1 : RAPPORT ANNUEL OFFICIEL DU MINISTÈRE & MOTEUR WORD COLLABORATIF */}
      {activeMainSection === 'ANNUAIRE_MEN_SUITE' && (
        <AnnuaireMenReportSuite
          currentUser={currentUser}
          activeSubMenu={activeSubModule}
        />
      )}

      {/* VUE INTER-MODULES : OBSERVATOIRE QUALITÉ DE SERVICE & FIABILITÉ STATISTIQUE */}
      {activeMainSection === 'OBSERVATOIRE_QUALITE' && (
        <CrossModuleQualityObservatory
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* VUE 2 : CATALOGUE CLASSIQUE DES 50+ FORMATS HOMOLOGUÉS */}
      {activeMainSection === 'CATALOGUE_50_FORMATS' && (
        <div className="space-y-6">
          {/* Header Titre X sans aucun fond noir */}
          <div 
            className="rounded-2xl border p-6 shadow-xs transition-colors duration-200"
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: theme.colors.borderColorHex
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span 
                    className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                    style={{
                      backgroundColor: theme.colors.accentLight,
                      color: theme.colors.accentPrimary,
                      borderColor: theme.colors.accentPrimary
                    }}
                  >
                    Titre X CCT · Rapports Obligatoires
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    +50 Modèles de Reporting Contractuels
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  Centre de Production & Téléchargement des Rapports Officiels
                </h2>
                <p className="text-xs text-slate-600 max-w-2xl">
                  Génération et extraction de rapports administratifs, pédagogiques, RH et financiers aux formats officiels normalisés (PDF République du Niger, Excel XLSX multi-onglets).
                </p>
              </div>

              {/* Boutons d'exportation PDF & Excel */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsDocGenModalOpen(true)}
                  className="px-3.5 py-2 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:brightness-105 active:scale-[0.98] transition-all bg-amber-600 hover:bg-amber-700 cursor-pointer"
                  title="Ouvrir l'utilitaire d'exportation PDF ministérielle avec Sceau Officiel et personnalisation"
                >
                  <Award className="w-4 h-4 text-amber-200" />
                  <span>Générateur PDF Ministériel (Sceau d'État)</span>
                </button>

                <button
                  onClick={() => handleExportPdf('RAPPORT_MINISTERIEL_COMPLET', selectedSealColor)}
                  disabled={isExporting}
                  className="px-3.5 py-2 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                  title="Générer un PDF officiel avec en-tête républicain et tableau"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Export PDF Rapide</span>
                </button>

                <button
                  onClick={handleExportExcel}
                  disabled={isExporting}
                  className="px-3.5 py-2 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                  style={{ backgroundColor: '#0D8738' }}
                  title="Exporter les données complètes au format Microsoft Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Exporter Excel (.xlsx)</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-200 cursor-pointer"
                  title="Imprimer la vue courante"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Imprimer</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Catégories de rapports (Titre X) */}
            <div 
              className="rounded-2xl border p-4 shadow-xs space-y-2 bg-white"
              style={{ borderColor: theme.colors.borderColorHex }}
            >
          <h3 
            className="text-xs font-black uppercase tracking-wide px-2 mb-2"
            style={{ color: theme.colors.accentPrimary }}
          >
            Catégories Contractuelles (Titre X)
          </h3>
          {categories.map(c => {
            const isSelected = reportType === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setReportType(c.id);
                  const first = reportsList.find(r => r.cat === c.id);
                  if (first) setSelectedReport(first.id);
                }}
                className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between border ${
                  isSelected 
                    ? 'font-bold shadow-2xs' 
                    : 'text-slate-700 hover:bg-slate-50 border-transparent'
                }`}
                style={{
                  backgroundColor: isSelected ? theme.colors.accentLight : undefined,
                  borderColor: isSelected ? theme.colors.accentPrimary : 'transparent',
                  color: isSelected ? theme.colors.accentPrimary : undefined
                }}
              >
                <span className="line-clamp-1">{c.label}</span>
              </button>
            );
          })}
        </div>

        {/* Liste et visualisation du rapport sélectionné */}
        <div className="lg:col-span-2 space-y-4">
          <div 
            className="bg-white rounded-2xl border p-5 shadow-xs space-y-3"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                Rapports Disponibles ({filtered.length})
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Catégorie : <strong>{reportType}</strong>
              </span>
            </div>

            <div className="space-y-2">
              {filtered.map(r => {
                const isSelected = selectedReport === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedReport(r.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected 
                        ? 'border-2 shadow-2xs' 
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                    style={{
                      backgroundColor: isSelected ? theme.colors.accentLight : '#FFFFFF',
                      borderColor: isSelected ? theme.colors.accentPrimary : undefined
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isSelected ? theme.colors.accentPrimary : '#F1F5F9',
                          color: isSelected ? '#FFFFFF' : '#475569'
                        }}
                      >
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{r.titre}</div>
                        <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                          {r.desc}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Réf: <strong>{r.id}</strong> · {r.date}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReport(r.id);
                          ReportPdfExportUtil.downloadMinisterialReportPdf({
                            reportTitle: r.titre,
                            reportCategory: r.cat,
                            reportId: r.id,
                            reportDescription: r.desc,
                            authorName: customSignataire,
                            authorRole: currentUser.role,
                            documentType: 'RAPPORT_MINISTERIEL_COMPLET',
                            sealColor: selectedSealColor,
                            includeSeal: true,
                            includeWatermark: true,
                            includeQrCode: true,
                            statsCards: Object.entries(r.stats || {}).map(([k, v]) => ({
                              label: k.toUpperCase(),
                              value: String(v),
                              sublabel: 'SIGEA-MEN Officiel'
                            })),
                            filename: `MEN_OFFICIEL_${r.id}_${new Date().toISOString().slice(0, 10)}.pdf`
                          });
                          setExportSuccessMsg(`PDF officiel du Ministère téléchargé pour « ${r.titre} ».`);
                          setTimeout(() => setExportSuccessMsg(null), 4000);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        title="Exporter ce rapport en PDF avec en-tête officiel du Ministère"
                      >
                        <FileDown className="w-3 h-3" />
                        <span>PDF MEN</span>
                      </button>
                      <AudioDocReader
                        variant="compact"
                        title={r.titre}
                        text={`${r.titre}. ${r.desc}. Statistiques: ${Object.entries(r.stats || {}).map(([k, v]) => `${k} ${v}`).join(', ')}`}
                      />
                      <span className="text-[10px] font-mono text-slate-500 font-semibold px-2 py-1 bg-slate-100 rounded-md">
                        {r.taille}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Aperçu du document et actions directes */}
          <div 
            className="bg-white rounded-2xl border p-6 shadow-xs space-y-4"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h4 className="text-sm font-black text-slate-900">
                  Aperçu : {activeReport.titre}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Validé et certifié par la Direction des Statistiques et de la Promotion de l'Informatique (DS/PI)
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Certifié WORM SHA-256
              </span>
            </div>

            {/* Cartes d'indicateurs du rapport */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.entries(activeReport.stats || {}).map(([key, val], idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase font-semibold">{key}</div>
                  <div className="text-sm font-black text-slate-900 mt-0.5">{String(val)}</div>
                </div>
              ))}
            </div>

            {/* Sceau officiel et métadonnées de chancellerie */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 bg-slate-50/80 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => setIsDocGenModalOpen(true)}
                  className="w-16 h-16 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 cursor-pointer hover:border-amber-400 hover:scale-105 transition-all shadow-2xs"
                  title="Cliquez pour personnaliser et exporter avec le Sceau d'État"
                >
                  <img 
                    src={ActeRegalienPdfService.generateOfficialSealCanvas(selectedSealColor)} 
                    alt="Sceau Officiel MEN" 
                    className="w-14 h-14 object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>Sceau Officiel de l'État & du Ministère</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Norme Décret N° 2021-349/PRN · Résolution Vectorielle 300 DPI
                  </div>
                  <div className="text-[10px] text-emerald-700 font-mono font-semibold mt-0.5">
                    Certification WORM · Opposabilité administrative garantie
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AudioDocReader
                  title={activeReport.titre}
                  subtitle={`Rapport officiel de catégorie ${activeReport.cat}`}
                  text={`${activeReport.desc}. Données et indicateurs consolidés : ${Object.entries(activeReport.stats || {}).map(([k, v]) => `${k} : ${v}`).join('. ')}. Validé par la Direction des Statistiques du Ministère.`}
                  label="Lecture Audio Synthèse"
                />

                <button
                  type="button"
                  onClick={() => setIsDocGenModalOpen(true)}
                  className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors shrink-0"
                >
                  <Award className="w-3.5 h-3.5 text-amber-200" />
                  <span>Personnaliser & Exporter PDF</span>
                </button>
              </div>
            </div>

            {/* Boutons d'export rapide dans la carte d'aperçu */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Génération instantanée en mémoire · Téléchargement direct sans serveur externe.
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsDocGenModalOpen(true)}
                  disabled={isExporting}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-amber-200" />
                  PDF Ministériel (Sceau)
                </button>
                <button
                  onClick={handleExportMinisterialTablePdf}
                  disabled={isExporting}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all"
                  title="Exporter les données du tableau officiel au format PDF certifié conforme MEN"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-200" />
                  <span>Tableau PDF Certifié MEN</span>
                  <span className="inline-flex items-center h-2 w-3 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                    <span className="w-1/3 h-full bg-[#E05A10]" />
                    <span className="w-1/3 h-full bg-white" />
                    <span className="w-1/3 h-full bg-[#0D8738]" />
                  </span>
                </button>
                <button
                  onClick={handleExportExcel}
                  disabled={isExporting}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Excel (.xlsx)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )}

      {/* MODAL UTILITAIRE D'EXPORTATION PDF MINISTÉRIEL OFFICIEL */}
      {isDocGenModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Ruban officiel tricolore Niger */}
            <div className="flex h-1.5 w-full">
              <div className="bg-amber-600 flex-1" />
              <div className="bg-white flex-1" />
              <div className="bg-emerald-600 flex-1" />
            </div>

            {/* Header Modal */}
            <div className="bg-emerald-800 dark:bg-slate-800 text-white p-5 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-600 rounded-lg text-white">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-amber-200 font-bold uppercase tracking-wider">
                    Chancellerie & Reporting Régalien (Titre X CCT)
                  </div>
                  <h3 className="text-base font-black text-white">
                    Générateur de Documents Ministériels Officiels (PDF)
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDocGenModalOpen(false)}
                className="text-emerald-100 hover:text-white p-1.5 rounded-lg hover:bg-emerald-700/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Corps Modal */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Document sélectionné */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Rapport Source Sélectionné :</span>
                  <div className="font-mono font-bold text-slate-900 text-sm">{activeReport.id}</div>
                  <div className="text-xs text-slate-700 font-medium max-w-md line-clamp-1">{activeReport.titre}</div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                    TITRE X CCT
                  </span>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {activeReport.cat}
                  </div>
                </div>
              </div>

              {/* 1. Format du Document Ministériel */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  1. Sélectionner le Type de Document Administratif :
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDocType('RAPPORT_MINISTERIEL_COMPLET')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedDocType === 'RAPPORT_MINISTERIEL_COMPLET'
                        ? 'bg-amber-50 border-amber-600 text-amber-950 font-bold ring-2 ring-amber-500/20 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <FileCheck2 className="w-4 h-4 text-amber-700" />
                      <span className="text-xs font-bold">Rapport Complet</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-normal leading-tight">
                      Document exhaustif avec cartes d'indicateurs, tableaux régionaux, visas et sceau.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDocType('BORDEREAU_DECISION')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedDocType === 'BORDEREAU_DECISION'
                        ? 'bg-amber-50 border-amber-600 text-amber-950 font-bold ring-2 ring-amber-500/20 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <FileText className="w-4 h-4 text-amber-700" />
                      <span className="text-xs font-bold">Bordereau Décision</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-normal leading-tight">
                      Synthèse d'aide à la décision pour le Cabinet du Ministre et le Secrétariat Général.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDocType('FICHE_SYNTHESE_INSPECTION')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedDocType === 'FICHE_SYNTHESE_INSPECTION'
                        ? 'bg-amber-50 border-amber-600 text-amber-950 font-bold ring-2 ring-amber-500/20 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="w-4 h-4 text-amber-700" />
                      <span className="text-xs font-bold">Fiche Inspection</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-normal leading-tight">
                      Fiche de contrôle et de conformité pour les inspections pédagogiques ICEP et DREN.
                    </span>
                  </button>
                </div>
              </div>

              {/* 2. Sceau Officiel de l'État & Teinte */}
              <div className="p-4 bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/70 rounded-xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <Award className="w-4 h-4 text-amber-700" />
                    <span>Apposition du Sceau Officiel de l'État</span>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSeal}
                      onChange={(e) => setIncludeSeal(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                    />
                    <span>Inclure Sceau</span>
                  </label>
                </div>

                {includeSeal && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                      <img 
                        src={ActeRegalienPdfService.generateOfficialSealCanvas(selectedSealColor)} 
                        alt="Sceau Officiel MEN" 
                        className="w-24 h-24 object-contain drop-shadow-xs"
                      />
                      <span className="text-[9px] font-mono text-slate-500 mt-1 text-center">
                        Sceau Républicain HD
                      </span>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-[11px] font-bold text-slate-700">
                        Teinte d'Encre Officielle du Sceau :
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSealColor('EMERAUDE_OFFICIEL')}
                          className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            selectedSealColor === 'EMERAUDE_OFFICIEL'
                              ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20 shadow-2xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="w-3.5 h-3.5 rounded-full bg-emerald-700 shrink-0" />
                          <div className="text-[11px] font-bold text-slate-900">Émeraude Officiel</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedSealColor('OCRE_ETAT')}
                          className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            selectedSealColor === 'OCRE_ETAT'
                              ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-500/20 shadow-2xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="w-3.5 h-3.5 rounded-full bg-amber-700 shrink-0" />
                          <div className="text-[11px] font-bold text-slate-900">Ocre État</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedSealColor('DORE_CHANCELLERIE')}
                          className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            selectedSealColor === 'DORE_CHANCELLERIE'
                              ? 'bg-yellow-50 border-yellow-600 ring-2 ring-yellow-500/20 shadow-2xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="w-3.5 h-3.5 rounded-full bg-yellow-600 shrink-0" />
                          <div className="text-[11px] font-bold text-slate-900">Doré Chancellerie</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedSealColor('BLEU_REPUBLIQUE')}
                          className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            selectedSealColor === 'BLEU_REPUBLIQUE'
                              ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500/20 shadow-2xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="w-3.5 h-3.5 rounded-full bg-blue-800 shrink-0" />
                          <div className="text-[11px] font-bold text-slate-900">Bleu République</div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Paramètres de Sécurité & Personnalisation */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">
                  Mentions Administratives & Recommandations
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Autorité Signataire / Éditeur :
                    </label>
                    <input
                      type="text"
                      value={customSignataire}
                      onChange={(e) => setCustomSignataire(e.target.value)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-300 font-bold bg-white"
                      placeholder="Nom et titre du signataire"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Filigrane de Sécurité Républicain :
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeWatermark}
                        onChange={(e) => setIncludeWatermark(e.target.checked)}
                        className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4 shrink-0"
                      />
                      <select
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        disabled={!includeWatermark}
                        className="w-full text-xs p-1.5 rounded-lg border border-slate-300 bg-white font-medium disabled:opacity-50"
                      >
                        <option value="RÉPUBLIQUE DU NIGER">RÉPUBLIQUE DU NIGER</option>
                        <option value="DOCUMENT MINISTÉRIEL OFFICIEL">DOCUMENT MINISTÉRIEL OFFICIEL</option>
                        <option value="COPIE AUTHENTIQUE DSI/MEN">COPIE AUTHENTIQUE DSI/MEN</option>
                        <option value="CONFIDENTIEL INSPECTION">CONFIDENTIEL INSPECTION</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Directive Ministérielle Prioritaire (Imprimée sur le document) :
                  </label>
                  <textarea
                    rows={2}
                    value={customRecommendation}
                    onChange={(e) => setCustomRecommendation(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 font-normal bg-white"
                  />
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-600">
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={includeQrCode}
                      onChange={(e) => setIncludeQrCode(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                    />
                    <span>Intégrer le QR Code de traçabilité WORM</span>
                  </label>
                  <span className="font-mono text-emerald-700 font-bold">
                    Validité Juridique Loi 2017-28
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsDocGenModalOpen(false)}
                className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Fermer
              </button>

              <button
                type="button"
                onClick={() => handleExportPdf(selectedDocType, selectedSealColor)}
                disabled={isExporting}
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-xs cursor-pointer transition-all hover:scale-[1.02]"
              >
                <Award className="w-4 h-4 text-amber-200" />
                <span>Générer & Télécharger le Document PDF Officiel</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
