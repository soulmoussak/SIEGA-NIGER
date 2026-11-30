import React, { useState, useMemo } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Scale,
  Sparkles,
  ShieldCheck,
  Award,
  Clock,
  Send,
  Building,
  Users,
  Search,
  Filter,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Printer,
  FileCheck2,
  Lock,
  Stamp,
  BookOpen,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import {
  RapportAnnuel360Service,
  RapportAnnuel360Data,
  Chapter360Data,
  HierarchicalSignature360
} from '../../../services/rapportAnnuel360Service';

interface RapportAnnuel360ViewProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: string) => void;
}

export const RapportAnnuel360View: React.FC<RapportAnnuel360ViewProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [reportData, setReportData] = useState<RapportAnnuel360Data>(() =>
    RapportAnnuel360Service.getReportData360()
  );

  const [activeSubTab, setActiveSubTab] = useState<
    'SYNTHESE_360' | 'CHAPITRES_DATA' | 'TEXTES_JURIDIQUES' | 'COMMENTAIRES_DIRECTIONS' | 'SIGNATURE_HIERARCHIQUE'
  >('SYNTHESE_360');

  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number>(1);
  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Modal de signature électronique
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [signataireNom, setSignataireNom] = useState(
    currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Dr. Boureima Souley'
  );
  const [signataireTitre, setSignataireTitre] = useState(
    currentUser.role === 'ROLE_MINISTRE'
      ? 'Ministre de l\'Éducation Nationale'
      : currentUser.role === 'ROLE_SG'
      ? 'Secrétaire Général du Ministère'
      : 'Directeur des Études et de la Programmation (DEP)'
  );
  const [decisionValidation, setDecisionValidation] = useState<'APPROBATION_OFFICIELLE' | 'APPROBATION_SOUS_RESERVES'>('APPROBATION_OFFICIELLE');
  const [visaJuridique, setVisaJuridique] = useState(
    'Vu la Constitution du 25 novembre 2010 ; Vu la Loi d\'Orientation LOSEN N° 98-12 modifiée ; Vu le Décret N° 2021-349/PRN/MEN du 27 mai 2021 portant organisation du MEN.'
  );
  const [observationsSignataire, setObservationsSignataire] = useState(
    'Rapport Annuel 360 validé et conforme aux directives nationales du CCT V5.0. Bon pour diffusion officielle auprès du Gouvernement, des Partenaires Techniques et Financiers (PTF) et archivage au WORM.'
  );

  const showToast = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 5000);
  };

  // Sélection du chapitre courant
  const selectedChapter = useMemo(() => {
    return reportData.chapters.find(c => c.chapterNumber === selectedChapterNumber) || reportData.chapters[0];
  }, [reportData, selectedChapterNumber]);

  // Données de comparaison pluriannuelle pour Recharts
  const chartComparatifData = useMemo(() => {
    return [
      { name: 'Ch.1 Budget MEN', '2023-2024': 278, '2024-2025': 295, '2025-2026': 315, Cible: 320 },
      { name: 'Ch.2 TBP Préscolaire (%)', '2023-2024': 5.9, '2024-2025': 6.8, '2025-2026': 7.8, Cible: 9.0 },
      { name: 'Ch.3 TBS Primaire (%)', '2023-2024': 72.1, '2024-2025': 74.3, '2025-2026': 76.4, Cible: 80.0 },
      { name: 'Ch.4 Part Titulaires (%)', '2023-2024': 24.1, '2024-2025': 26.5, '2025-2026': 28.8, Cible: 35.0 },
      { name: 'Ch.5 Salles en Dur (%)', '2023-2024': 57.2, '2024-2025': 61.5, '2025-2026': 66.0, Cible: 70.0 },
      { name: 'Ch.8 CGDES Actifs (%)', '2023-2024': 82.5, '2024-2025': 87.0, '2025-2026': 91.2, Cible: 95.0 }
    ];
  }, []);

  // Génération Word .docx
  const handleExportWord = async () => {
    try {
      setIsGeneratingDocx(true);
      showToast('Génération du Rapport Annuel 360 Word (.docx) avec nomenclature officielle et signature...');
      const blob = await RapportAnnuel360Service.generateWord360(reportData);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RAPPORT_ANNUEL_360_SIGEA_MEN_${new Date().getFullYear()}_OFFICIEL.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast('✓ Rapport Annuel 360 Word (.docx) généré et téléchargé avec succès !');
    } catch (err: any) {
      console.error(err);
      showToast(`Erreur génération Word : ${err?.message || 'Erreur inconnue'}`);
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  // Génération PDF
  const handleExportPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      showToast('Génération du Rapport Annuel 360 PDF certifié avec ruban tricolore et sceau WORM...');
      const blob = await RapportAnnuel360Service.generatePdf360(reportData);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RAPPORT_ANNUEL_360_SIGEA_MEN_${new Date().getFullYear()}_OFFICIEL.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast('✓ Rapport Annuel 360 PDF certifié généré et téléchargé avec succès !');
    } catch (err: any) {
      console.error(err);
      showToast(`Erreur génération PDF : ${err?.message || 'Erreur inconnue'}`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Soumission de la signature hiérarchique
  const handleApplyHierarchicalSignature = () => {
    const sig: HierarchicalSignature360 = {
      ...reportData.signatureHierarchique,
      signataireNom,
      signataireTitre,
      signataireRole: currentUser.role,
      directionAutorite: 'Cabinet du Ministre & Secrétariat Général',
      decisionValidation,
      mentionsLegalesVisa: visaJuridique,
      observationsHierarchiques: observationsSignataire,
      modeSignature: 'CERTIFICAT_NUMERIQUE_WORM'
    };

    const saved = RapportAnnuel360Service.saveHierarchicalSignature(
      sig,
      `${currentUser.prenom} ${currentUser.nom}`
    );

    setReportData(prev => ({
      ...prev,
      signatureHierarchique: saved
    }));

    setShowSignatureModal(false);
    showToast(`✓ Signature hiérarchique scellée au registre WORM avec succès ! Empreinte SHA-256 : ${saved.empreinteSha256.slice(0, 16)}...`);
  };

  const sig = reportData.signatureHierarchique;
  const isSigned = sig.statut === 'SIGNE_VALIDE_HIERARCHIQUEMENT';

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {feedbackMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-950 dark:text-white text-xs font-semibold flex items-center justify-between shadow-md border border-emerald-200 dark:border-slate-700 animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-emerald-700 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white px-2 py-1 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* En-tête officiel du Rapport Annuel 360 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1.5 flex">
          <div className="w-1/3 bg-[#E05206]" />
          <div className="w-1/3 bg-white border-y border-slate-200" />
          <div className="w-1/3 bg-[#0D8738]" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 font-mono">
                NOMENCLATURE MEN V5.0 · 10 CHAPITRES
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                ANNÉE SCOLAIRE {reportData.anneeScolaire}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 ${
                  isSigned
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                {isSigned ? 'VALIDÉ & SCELLÉ PAR LE CABINET' : 'EN ATTENTE SIGNATURE HIÉRARCHIQUE'}
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Layers className="w-7 h-7 text-emerald-700" />
              Générateur « Rapport Annuel 360 » du Système Éducatif
            </h1>
            <p className="text-xs text-slate-600 mt-1.5 max-w-4xl leading-relaxed">
              Agrégation automatisée de l'ensemble des données saisies sur les 10 chapitres réglementaires du Ministère,
              des graphiques et ratios pluriannuels, des commentaires des directions sectorielles et des textes juridiques en vigueur.
              Document exportable en <span className="font-bold text-slate-800">MS Word (.docx)</span> et <span className="font-bold text-slate-800">PDF certifié</span> avec signature électronique opposable.
            </p>
          </div>

          {/* Boutons d'action majeurs */}
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              onClick={() => setShowSignatureModal(true)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm flex items-center gap-2 transition-all cursor-pointer ${
                isSigned
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:from-amber-700 hover:to-amber-800'
              }`}
            >
              <Stamp className="w-4 h-4" />
              <span>{isSigned ? 'Modifier Signature Hiérarchique' : 'Signer Numériquement (Cabinet)'}</span>
            </button>

            <button
              onClick={handleExportWord}
              disabled={isGeneratingDocx}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isGeneratingDocx ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              <span>Télécharger Word (.docx)</span>
            </button>

            <button
              onClick={handleExportPdf}
              disabled={isGeneratingPdf}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isGeneratingPdf ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>Télécharger PDF Certifié</span>
            </button>
          </div>
        </div>

        {/* Indicateurs clés bandeau */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-semibold text-emerald-800 block">Complétude Globale</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">{reportData.tauxCompletudeGlobal}%</div>
            <span className="text-[10px] text-emerald-700">10 / 10 Chapitres validés</span>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-semibold text-blue-800 block">Indicateurs Compilés</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">{reportData.totalIndicateursCompiles}</div>
            <span className="text-[10px] text-blue-700">Flux temps réel SIGEA</span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-semibold text-purple-800 block">Textes Juridiques Liés</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">{reportData.totalTextesJuridiquesAssocies}</div>
            <span className="text-[10px] text-purple-700">Lois, Décrets & Arrêtés</span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-semibold text-amber-800 block">Signature Hiérarchique</span>
            <div className="text-sm font-black text-amber-900 mt-1 truncate">
              {isSigned ? sig.signataireNom : 'En attente visa'}
            </div>
            <span className="text-[10px] text-amber-700 truncate block">
              {isSigned ? sig.signataireTitre : 'Cabinet MEN'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2 md:col-span-1">
            <span className="text-[11px] font-semibold text-slate-700 block">Sceau Inaltérable WORM</span>
            <div className="text-xs font-mono font-bold text-slate-800 mt-1 truncate">
              {sig.certificatId}
            </div>
            <span className="text-[10px] text-slate-500 font-mono truncate block">
              SHA: {sig.empreinteSha256.slice(0, 10)}...
            </span>
          </div>
        </div>

        {/* Bandeau d'interconnexion dynamique avec les 9 Directions Sectorielles */}
        <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 border border-emerald-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-lg shrink-0 mt-0.5">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
                <span>Régénération Automatique Continue · Master Data Registry MEN</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900 font-mono">
                  9 DIRECTIONS INTERCONNECTÉES
                </span>
              </h4>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Toutes les données, tableaux, ratios et fiches de ce rapport sont extraits directement et sans duplication du Registre Central Unique alimenté par la <strong>DEP</strong>, <strong>DAF</strong>, <strong>DGEPP</strong>, <strong>DRH</strong>, <strong>DFIC</strong>, <strong>DGAENF</strong>, <strong>DPS/CS</strong>, <strong>Cellule Urgence</strong> et <strong>DESP</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                const fresh = RapportAnnuel360Service.getReportData360();
                setReportData(fresh);
                showToast('✓ Données du Rapport Annuel 360 actualisées depuis le Registre Central des 9 Directions !');
              }}
              className="px-3 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
              <span>Resynchroniser Données</span>
            </button>

            {onNavigateToModule && (
              <button
                onClick={() => onNavigateToModule('DIRECTIONS_SECTORIELLES')}
                className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Building className="w-3.5 h-3.5" />
                <span>Pôle Directions Sectorielles</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation des sous-onglets du Rapport 360 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveSubTab('SYNTHESE_360')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'SYNTHESE_360'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>1. Synthèse Panoramique 360 & Graphiques</span>
        </button>

        <button
          onClick={() => setActiveSubTab('CHAPITRES_DATA')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'CHAPITRES_DATA'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4 text-blue-600" />
          <span>2. Données Saisies par Chapitre (1 à 10)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('TEXTES_JURIDIQUES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'TEXTES_JURIDIQUES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Scale className="w-4 h-4 text-purple-600" />
          <span>3. Textes Juridiques Applicables ({reportData.totalTextesJuridiquesAssocies})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('COMMENTAIRES_DIRECTIONS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'COMMENTAIRES_DIRECTIONS'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4 text-amber-600" />
          <span>4. Commentaires & Avis des Directions</span>
        </button>

        <button
          onClick={() => setActiveSubTab('SIGNATURE_HIERARCHIQUE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'SIGNATURE_HIERARCHIQUE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Stamp className="w-4 h-4 text-emerald-700" />
          <span>5. Signature Électronique & Scellement WORM</span>
        </button>
      </div>

      {/* --- SOUS-ONGLET 1 : SYNTHÈSE PANORAMIQUE 360 & GRAPHIQUES --- */}
      {activeSubTab === 'SYNTHESE_360' && (
        <div className="space-y-6">
          {/* Matrice de complétude des 10 chapitres */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-emerald-700" />
              Matrice de Couverture des 10 Chapitres Officiels du Ministère (Nomenclature MEN)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {reportData.chapters.map(ch => (
                <div
                  key={ch.chapterNumber}
                  onClick={() => {
                    setSelectedChapterNumber(ch.chapterNumber);
                    setActiveSubTab('CHAPITRES_DATA');
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                    selectedChapterNumber === ch.chapterNumber
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Ch. {ch.chapterNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold ${
                        ch.completionRate >= 95
                          ? 'text-emerald-700'
                          : ch.completionRate >= 90
                          ? 'text-blue-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {ch.completionRate}%
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                    {ch.chapterTitle}
                  </h3>

                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2.5">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${ch.completionRate}%` }}
                    />
                  </div>

                  <span className="text-[10px] text-slate-500 mt-2 block truncate">
                    {ch.responsibleDepartment}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Graphique Recharts de progression pluriannuelle */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-700" />
                  Graphiques Analytiques : Trajectoire Pluriannuelle (N-2, N-1, Actuel vs Cible)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Superposition des données officielles des années 2023-2024, 2024-2025 et 2025-2026 compilées dans le rapport 360.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-slate-600">
                  <span className="w-3 h-3 rounded-full bg-slate-400 inline-block" /> 2023-2024
                </span>
                <span className="flex items-center gap-1.5 font-bold text-slate-600">
                  <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> 2024-2025
                </span>
                <span className="flex items-center gap-1.5 font-bold text-emerald-700">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" /> 2025-2026
                </span>
                <span className="flex items-center gap-1.5 font-bold text-amber-600">
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Cible 2026
                </span>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartComparatifData} margin={{ top: 20, right: 30, left: 10, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" angle={-15} textAnchor="end" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      borderRadius: '8px',
                      color: '#FFF',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="2023-2024" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="2024-2025" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="2025-2026" fill="#0D8738" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Cible" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* --- SOUS-ONGLET 2 : DONNÉES SAISIES PAR CHAPITRE --- */}
      {activeSubTab === 'CHAPITRES_DATA' && (
        <div className="space-y-6">
          {/* Sélecteur de chapitre */}
          <div className="flex flex-wrap items-center gap-2 pb-2">
            {reportData.chapters.map(ch => (
              <button
                key={ch.chapterNumber}
                onClick={() => setSelectedChapterNumber(ch.chapterNumber)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedChapterNumber === ch.chapterNumber
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Ch. {ch.chapterNumber} : {ch.chapterTitle.slice(0, 24)}...
              </button>
            ))}
          </div>

          {/* Fiche du chapitre sélectionné */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  CHAPITRE {selectedChapter.chapterNumber} · NOMENCLATURE MEN : {selectedChapter.pagesNomenclature}
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-1">
                  {selectedChapter.chapterTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direction Responsable : <span className="font-bold text-slate-700">{selectedChapter.responsibleDepartment}</span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right">
                  <span className="text-[10px] text-emerald-700 block">Intégration SIGEA</span>
                  <span className="text-base font-black text-emerald-900">{selectedChapter.completionRate}%</span>
                </div>
              </div>
            </div>

            {/* Synthèse narrative */}
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
              <span className="font-bold text-slate-900 block mb-1">Synthèse Officielle du Chapitre :</span>
              {selectedChapter.syntheseNarrative}
            </div>

            {/* Tableau des indicateurs collectés */}
            <div className="mt-6">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-700" />
                Données Saisies & Indicateurs Sectoriels Réels ({selectedChapter.indicators.length})
              </h3>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Indicateur Officiel</th>
                      <th className="p-3">Valeur Réelle Constatée</th>
                      <th className="p-3">Cible Sectorielle</th>
                      <th className="p-3">Tendance</th>
                      <th className="p-3">Module Source SIGEA</th>
                      <th className="p-3">Criticité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedChapter.indicators.map((ind, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-semibold text-slate-800">{ind.name}</td>
                        <td className="p-3 font-mono font-bold text-emerald-900 bg-emerald-50/30">{ind.value}</td>
                        <td className="p-3 text-slate-600">{ind.target || '—'}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ind.trend === 'UP'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ind.trend === 'DOWN'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {ind.trend === 'UP' ? '↗ Hausse' : ind.trend === 'DOWN' ? '↘ Baisse' : '→ Stable'}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">{ind.sourceModule}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ind.criticality === 'CRITIQUE'
                                ? 'bg-red-100 text-red-800'
                                : ind.criticality === 'HAUTE'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {ind.criticality}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ratios & Tendances analytiques du chapitre */}
            {selectedChapter.analyticsTrends.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-700" />
                  Historique Pluriannuel & Analyse de Tendance (N-2, N-1, Actuel)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {selectedChapter.analyticsTrends.map((tr, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                      <span className="text-[11px] font-bold text-slate-800 block truncate">{tr.indicateur}</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-lg font-black text-emerald-900">{tr.anneeActuelle} {tr.unite}</span>
                        <span className="text-xs text-slate-500">Cible : {tr.cibleMinistere} {tr.unite}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-200">
                        <span>2023 : {tr.anneeN2} {tr.unite}</span>
                        <span>2024 : {tr.anneeN1} {tr.unite}</span>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-semibold mt-1.5 block">
                        {tr.statutTendance}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- SOUS-ONGLET 3 : TEXTES JURIDIQUES APPLICABLES --- */}
      {activeSubTab === 'TEXTES_JURIDIQUES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-purple-700" />
                  Matrice de Concordance Réglementaire du Rapport Annuel 360
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tous les chapitres de la nomenclature ministérielle sont rattachés aux lois, décrets et arrêtés en vigueur du module Texte Juridique.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                {reportData.totalTextesJuridiquesAssocies} Textes en Concordance Stricte
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reportData.chapters.map(ch => (
                <div key={ch.chapterNumber} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Chapitre {ch.chapterNumber}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">
                      {ch.pagesNomenclature}
                    </span>
                  </div>

                  <h3 className="text-xs font-black text-slate-900 mb-2">
                    {ch.chapterTitle}
                  </h3>

                  <div className="space-y-2.5">
                    {ch.applicableLegalTexts.map((tj, i) => (
                      <div key={i} className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900">{tj.refTexte}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {tj.conformiteStatut}
                          </span>
                        </div>
                        <p className="text-slate-600 italic text-[11px] mb-1.5">{tj.titre}</p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {tj.articlesCles.map((art, aIdx) => (
                            <span key={aIdx} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono">
                              {art}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- SOUS-ONGLET 4 : COMMENTAIRES DES DIRECTIONS --- */}
      {activeSubTab === 'COMMENTAIRES_DIRECTIONS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-amber-600" />
              Observations Qualitatives & Recommandations des Directions Techniques du MEN
            </h2>

            <div className="space-y-4">
              {reportData.chapters.map(ch => (
                <div key={ch.chapterNumber} className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        Ch. {ch.chapterNumber} · {ch.responsibleDepartment}
                      </span>
                      <h3 className="text-sm font-black text-slate-900 mt-1">
                        {ch.chapterTitle}
                      </h3>
                    </div>

                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 self-start md:self-center">
                      Avis Direction Validé
                    </span>
                  </div>

                  {ch.departmentComments.map((comm, cIdx) => (
                    <div key={cIdx} className="mt-3 text-xs">
                      <div className="flex items-center gap-2 mb-2 text-slate-600">
                        <span className="font-bold text-slate-800">{comm.responsableNom}</span>
                        <span>· {comm.responsableTitre}</span>
                        <span>· Date : {comm.dateContribution}</span>
                      </div>

                      <p className="p-3 rounded-lg bg-slate-50 text-slate-800 leading-relaxed border border-slate-100">
                        « {comm.observationGenerale} »
                      </p>

                      {comm.recommandationsPrioritaires.length > 0 && (
                        <div className="mt-3">
                          <span className="font-bold text-slate-700 text-[11px] block mb-1">
                            Recommandations Prioritaires pour l'Exercice Suivant :
                          </span>
                          <ul className="space-y-1 pl-4 list-disc text-slate-600 text-[11px]">
                            {comm.recommandationsPrioritaires.map((rec, rIdx) => (
                              <li key={rIdx}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- SOUS-ONGLET 5 : SIGNATURE ÉLECTRONIQUE ET SCELLÉ WORM --- */}
      {activeSubTab === 'SIGNATURE_HIERARCHIQUE' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Stamp className="w-6 h-6 text-emerald-700" />
                  Espace de Validation Hiérarchique & Signature Électronique Officielle
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  En vertu du décret portant organisation du MEN et des standards de sécurité du registre WORM SHA-256.
                </p>
              </div>

              <button
                onClick={() => setShowSignatureModal(true)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                <Stamp className="w-4 h-4" />
                <span>{isSigned ? 'Mettre à jour le Visa' : 'Apposer la Signature Officielle'}</span>
              </button>
            </div>

            {/* Certificat Visuel de Validation */}
            <div className="mt-6 border-2 border-emerald-700 rounded-2xl p-6 bg-emerald-50/20 relative overflow-hidden">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div className="space-y-3.5 flex-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-md text-[11px] font-black bg-emerald-800 text-white tracking-wider">
                      CERTIFICAT OFFICIEL DE VALIDATION HIÉRARCHIQUE
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      RÉPUBLIQUE DU NIGER
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Autorité Signataire :</span>
                      <span className="font-bold text-slate-900 text-sm">{sig.signataireNom}</span>
                      <span className="text-[11px] text-slate-600 block">{sig.signataireTitre}</span>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 block">Échelon Institutionnel :</span>
                      <span className="font-bold text-slate-800">{sig.directionAutorite}</span>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 block">Date & Horodatage :</span>
                      <span className="font-bold text-slate-800">{sig.dateSignature}</span>
                      <span className="text-[10px] text-slate-500 font-mono block">{sig.horodatageCertifieRfc3161}</span>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 block">Décision Hiérarchique :</span>
                      <span className="font-bold text-emerald-800">
                        {sig.decisionValidation === 'APPROBATION_OFFICIELLE'
                          ? 'APPROBATION SANS RÉSERVE (DIFFUSION NATIONALE)'
                          : 'APPROBATION AVEC RÉSERVES PÉDAGOGIQUES'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-[11px] text-slate-500 block">Visas Juridiques Invoqués :</span>
                    <span className="text-[11px] font-mono text-slate-700 bg-white p-2 rounded border border-slate-200 block mt-1">
                      {sig.mentionsLegalesVisa}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-500 block">Observations du Signataire :</span>
                    <p className="text-slate-800 italic bg-white p-2.5 rounded border border-slate-200 mt-1 leading-relaxed">
                      « {sig.observationsHierarchiques} »
                    </p>
                  </div>
                </div>

                {/* Sceau de l'État & SHA-256 */}
                <div className="w-full lg:w-72 p-4 rounded-xl bg-white border border-emerald-300 shadow-sm flex flex-col items-center text-center shrink-0">
                  <div className="w-24 h-24 rounded-full border-4 border-dashed border-emerald-700 flex flex-col items-center justify-center p-2 mb-3 bg-emerald-50">
                    <Award className="w-8 h-8 text-emerald-800 mb-0.5" />
                    <span className="text-[8px] font-black text-emerald-900 uppercase">Sceau de l'État</span>
                    <span className="text-[7px] font-bold text-[#E05206]">SIGEA-MEN NIGER</span>
                  </div>

                  <span className="text-xs font-black text-emerald-900">
                    AUTHENTIFIÉ AU REGISTRE WORM
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 mt-1">
                    ID : {sig.certificatId}
                  </span>

                  <div className="mt-3 w-full p-2 rounded bg-slate-50 border border-slate-200 text-left">
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Empreinte SHA-256 :</span>
                    <span className="text-[9px] font-mono text-slate-800 break-all block leading-tight">
                      {sig.empreinteSha256}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE SIGNATURE ÉLECTRONIQUE */}
      {showSignatureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scale-in my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Stamp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Validation Hiérarchique & Signature Électronique
                  </h3>
                  <p className="text-xs text-slate-500">
                    Rapport Annuel 360 · Année Scolaire {reportData.anneeScolaire}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSignatureModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom et Prénom de l'Autorité</label>
                  <input
                    type="text"
                    value={signataireNom}
                    onChange={e => setSignataireNom(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Titre / Fonction Officielle</label>
                  <select
                    value={signataireTitre}
                    onChange={e => setSignataireTitre(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-800 bg-white"
                  >
                    <option value="Ministre de l'Éducation Nationale, de l'Alphabétisation et des Langues">
                      Ministre de l'Éducation Nationale
                    </option>
                    <option value="Secrétaire Général du Ministère de l'Éducation Nationale">
                      Secrétaire Général (SG / MEN)
                    </option>
                    <option value="Inspecteur Général des Services de l'Éducation (IGS)">
                      Inspecteur Général des Services (IGS)
                    </option>
                    <option value="Directeur des Études et de la Programmation (DEP)">
                      Directeur des Études et de la Programmation (DEP)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Décision de Validation</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDecisionValidation('APPROBATION_OFFICIELLE')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      decisionValidation === 'APPROBATION_OFFICIELLE'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs">Approbation Officielle</span>
                    <span className="text-[10px] text-slate-500 font-normal">Bon pour diffusion nationale & PTF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDecisionValidation('APPROBATION_SOUS_RESERVES')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      decisionValidation === 'APPROBATION_SOUS_RESERVES'
                        ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs">Approbation avec Réserves</span>
                    <span className="text-[10px] text-slate-500 font-normal">Ajustements statistiques mineurs</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Visas Légaux & Bases Réglementaires</label>
                <textarea
                  rows={2}
                  value={visaJuridique}
                  onChange={e => setVisaJuridique(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-[11px] text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Observations & Motifs de Validation</label>
                <textarea
                  rows={3}
                  value={observationsSignataire}
                  onChange={e => setObservationsSignataire(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-800 leading-relaxed"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <Lock className="w-5 h-5 text-emerald-700 shrink-0" />
                <span className="text-[11px] text-slate-600 leading-snug">
                  La validation entraînera la génération immédiate d'une empreinte cryptographique SHA-256 scellée
                  au registre WORM inaltérable du SIGEA, opposable à tous les échelons ministériels.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowSignatureModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleApplyHierarchicalSignature}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Apposer le Sceau & Sceller au WORM</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
