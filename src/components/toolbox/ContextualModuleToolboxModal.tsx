import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wrench,
  BookOpen,
  Calculator,
  FileCheck2,
  X,
  Search,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  Globe2,
  Sliders,
  Layers,
  Sparkles,
  ExternalLink,
  QrCode,
  FileDown,
  ClipboardList,
  CheckCircle,
  FileText,
  ShieldAlert,
  ListChecks,
  Network,
  GitPullRequest,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Download,
  BarChart3,
  Clock
} from 'lucide-react';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { SIGEAUser } from '../../types/sigea';
import {
  getToolsForModule,
  PEDAGOGICAL_TERMS_REF,
  EDUCATION_STANDARDS_MEN,
  PedagogicalTerm,
  MODULE_TOOLS_CATALOG
} from '../../data/pedagogicalNationalLanguages';
import {
  getAllModuleSpecifications,
  getSpecificationForModule,
  evaluerConformitePlateforme,
  SpecificationCompleteModule
} from '../../data/moduleDetailedSpecifications';
import { useSahelianTheme } from '../../context/ThemeContext';
import { OperationsAnticipationConsole } from './OperationsAnticipationConsole';
import { OperationsAnticipationService } from '../../services/operationsAnticipationService';
import { GlobalPerformanceIndexCard } from '../dashboard/GlobalPerformanceIndexCard';
import { PredictiveAlertSystem } from '../dashboard/PredictiveAlertSystem';
import { Activity, ShieldAlert as ShieldAlertIcon } from 'lucide-react';

export type ContextualToolboxTab =
  | 'MODULE_TOOLS'
  | 'GLOSSARY'
  | 'STANDARDS'
  | 'DOCUMENT_GENERATOR'
  | 'SPECIFICATIONS'
  | 'OPERATIONS_SE'
  | 'INDICATEURS_MULTI'
  | 'PERFORMANCE_GLOBALE'
  | 'ALERTE_PREDICTIVE';

interface ContextualModuleToolboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  currentUser: SIGEAUser;
  initialTab?: ContextualToolboxTab;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ContextualModuleToolboxModal: React.FC<ContextualModuleToolboxModalProps> = ({
  isOpen,
  onClose,
  activeModule,
  activeSubModule,
  currentUser,
  initialTab = 'MODULE_TOOLS',
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();
  const [activeTab, setActiveTab] = useState<ContextualToolboxTab>(initialTab);
  const [selectedModuleOverride, setSelectedModuleOverride] = useState<string>(activeModule);
  const [toolToast, setToolToast] = useState<string | null>(null);
  
  // État de l'inspecteur de spécifications (18 axes)
  const [selectedSpecModuleKey, setSelectedSpecModuleKey] = useState<string>(activeModule || 'DASHBOARD');
  const [specAxeFilter, setSpecAxeFilter] = useState<string>('ALL');
  const [specCopied, setSpecCopied] = useState<boolean>(false);

  // Sync with prop when opened
  React.useEffect(() => {
    setSelectedModuleOverride(activeModule);
    setSelectedSpecModuleKey(activeModule || 'DASHBOARD');
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [activeModule, isOpen, initialTab]);

  const toolsSpec = useMemo(() => {
    return getToolsForModule(selectedModuleOverride);
  }, [selectedModuleOverride]);

  // État du glossaire didactique
  const [glossarySearch, setGlossarySearch] = useState('');
  const [selectedGlossaryCategory, setSelectedGlossaryCategory] = useState<string>('ALL');
  const [copiedTermId, setCopiedTermId] = useState<string | null>(null);

  // État du calculateur de ratios
  const [elevesCount, setElevesCount] = useState<number>(360);
  const [enseignantsCount, setEnseignantsCount] = useState<number>(8);
  const [sallesDur, setSallesDur] = useState<number>(6);
  const [sallesPaillotes, setSallesPaillotes] = useState<number>(2);
  const [latrinesFilles, setLatrinesFilles] = useState<number>(3);
  const [latrinesGarcons, setLatrinesGarcons] = useState<number>(3);
  const [manuelsCount, setManuelsCount] = useState<number>(280);

  // État du générateur d'acte / attestation
  const [docType, setDocType] = useState('ATTESTATION_SCOLARITE');
  const [docBeneficiaire, setDocBeneficiaire] = useState('Moussa Ibrahim Oumarou');
  const [docReference, setDocReference] = useState(`MEN/DREN/2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [docObservation, setDocObservation] = useState('Élève régulièrement inscrit en classe de 3ème bilingue (Hausa-Français) avec assiduité irréprochable.');
  const [isGenerated, setIsGenerated] = useState(false);

  // Calculs dynamiques
  const ratioEleveMaitre = enseignantsCount > 0 ? Math.round(elevesCount / enseignantsCount) : 0;
  const totalSalles = sallesDur + sallesPaillotes;
  const pctPaillotes = totalSalles > 0 ? Math.round((sallesPaillotes / totalSalles) * 100) : 0;
  const ratioManuels = elevesCount > 0 ? Number((manuelsCount / elevesCount).toFixed(2)) : 0;
  const effectifFillesEstime = Math.round(elevesCount * 0.48);
  const ratioLatrinesFilles = latrinesFilles > 0 ? Math.round(effectifFillesEstime / latrinesFilles) : 999;

  // Filtrage du glossaire
  const filteredTerms = useMemo(() => {
    return PEDAGOGICAL_TERMS_REF.filter(term => {
      const matchCat = selectedGlossaryCategory === 'ALL' || term.category === selectedGlossaryCategory;
      if (!matchCat) return false;
      if (!glossarySearch.trim()) return true;
      const q = glossarySearch.toLowerCase().trim();
      return (
        term.french.toLowerCase().includes(q) ||
        term.hausa.toLowerCase().includes(q) ||
        term.zarma.toLowerCase().includes(q) ||
        term.fulfulde.toLowerCase().includes(q) ||
        term.tamajaq.toLowerCase().includes(q) ||
        term.pedagogicalDefinition.toLowerCase().includes(q)
      );
    });
  }, [selectedGlossaryCategory, glossarySearch]);

  const handleCopyTerm = (term: PedagogicalTerm) => {
    const text = `${term.french} | Hausa: ${term.hausa} | Zarma: ${term.zarma} | Fulfulde: ${term.fulfulde} | Tamajaq: ${term.tamajaq}`;
    navigator.clipboard?.writeText(text);
    setCopiedTermId(term.id);
    setTimeout(() => setCopiedTermId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
        {/* Voile sombre d'arrière-plan */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
        />

        {/* Boîte Principale */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-[min(64rem,calc(100vw-1rem))] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] z-10"
        >
          {/* Bandeau Tricolore National */}
          <div className="h-1.5 w-full flex">
            <div className="w-1/3 bg-[#E05A10]"></div>
            <div className="w-1/3 bg-white flex items-center justify-center relative">
              <div className="w-1.5 h-1.5 rounded-full bg-[#E05A10]"></div>
            </div>
            <div className="w-1/3 bg-[#0D8738]"></div>
          </div>

          {/* En-tête */}
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black tracking-widest text-[#E05A10] uppercase">
                    RÉPUBLIQUE DU NIGER · SIGEA MEN
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800">
                    CCT V5.0
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Boîte à Outils Métier & Pédagogique
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Module actif : <span className="font-bold text-slate-800 dark:text-slate-200">{toolsSpec.category}</span> ({selectedModuleOverride})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              {/* Sélecteur rapide de module pour consulter d'autres outils sans changer de page */}
              <select
                value={selectedModuleOverride}
                onChange={(e) => setSelectedModuleOverride(e.target.value)}
                className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl px-2.5 py-1.5 font-bold outline-hidden focus:border-amber-500"
                title="Consulter les outils d'un autre module"
              >
                {Object.keys(MODULE_TOOLS_CATALOG).map(modKey => (
                  <option key={modKey} value={modKey}>
                    Outils: {MODULE_TOOLS_CATALOG[modKey].category}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Fermer la boîte à outils"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Onglets de navigation principale */}
          <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 bg-white dark:bg-slate-900 gap-x-1">
            <button
              type="button"
              onClick={() => setActiveTab('MODULE_TOOLS')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'MODULE_TOOLS'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>Outils Métier ({toolsSpec.quickTools.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('GLOSSARY')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'GLOSSARY'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Globe2 className="w-4 h-4 text-emerald-600" />
              <span>Lexique & Langues Nationales</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('STANDARDS')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'STANDARDS'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Calculator className="w-4 h-4 text-amber-600" />
              <span>Ratios & Normes Scolaires CCT</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('DOCUMENT_GENERATOR')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'DOCUMENT_GENERATOR'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <FileCheck2 className="w-4 h-4 text-indigo-600" />
              <span>Générateur d'Actes & Attestations</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('SPECIFICATIONS')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'SPECIFICATIONS'
                  ? 'border-[#E05A10] text-[#E05A10] dark:text-[#f38038]'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-[#E05A10]" />
              <div className="flex items-center gap-1.5">
                <span>Spécifications (18 Axes CCT)</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-700">
                  18/18 Axes
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('OPERATIONS_SE')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'OPERATIONS_SE'
                  ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Opérations, Anticipation & S&amp;E</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('INDICATEURS_MULTI')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                activeTab === 'INDICATEURS_MULTI'
                  ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>Indicateurs 5 Niveaux ({OperationsAnticipationService.getExtendedIndicators().length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('PERFORMANCE_GLOBALE')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                activeTab === 'PERFORMANCE_GLOBALE'
                  ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Performance Globale</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ALERTE_PREDICTIVE')}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                activeTab === 'ALERTE_PREDICTIVE'
                  ? 'border-rose-600 text-rose-700 dark:text-rose-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Activity className="w-4 h-4 text-rose-600" />
              <span>Alerte Prédictive</span>
            </button>
          </div>

          {/* Corps de la boîte d'outils */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-900">
            {toolToast && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                <span>{toolToast}</span>
                <button type="button" onClick={() => setToolToast(null)} className="text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer">
                  Fermer
                </button>
              </div>
            )}
            {/* ONGLET 1 : OUTILS SPÉCIFIQUES DU MODULE */}
            {activeTab === 'MODULE_TOOLS' && (
              <div className="space-y-6">
                <div className="p-4 bg-amber-50/80 dark:bg-amber-950/20 rounded-2xl border border-amber-200 dark:border-amber-900/40 text-xs">
                  <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Orientation Pédagogique Spécifique</span>
                  </div>
                  <p className="mt-1 text-amber-900/80 dark:text-amber-300/80 leading-relaxed">
                    {toolsSpec.pedagogicalFocus}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
                      Textes applicables :
                    </span>
                    {toolsSpec.regulatoryReferences.map((ref, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-800 text-slate-800 dark:text-slate-200 font-bold"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cartes des outils rapides */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {toolsSpec.quickTools.map(tool => (
                    <div
                      key={tool.id}
                      className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono">
                            {tool.actionType}
                          </span>
                          {tool.badge && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                              {tool.badge}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 transition-colors">
                          {tool.label}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {tool.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            if (tool.id === 'anticiper_taches_module' || tool.id === 'echanges_inter_directions_se') {
                              setActiveTab('OPERATIONS_SE');
                            } else if (tool.id === 'indicateurs_stat_multiniveaux') {
                              setActiveTab('INDICATEURS_MULTI');
                            } else if (tool.actionType === 'TERMINOLOGY') setActiveTab('GLOSSARY');
                            else if (tool.actionType === 'CALCULATOR' || tool.actionType === 'SIMULATOR') setActiveTab('STANDARDS');
                            else if (tool.actionType === 'DOCUMENT' || tool.actionType === 'EXPORT') setActiveTab('DOCUMENT_GENERATOR');
                            else {
                              setToolToast(`Outil professionnel « ${tool.label} » activé pour la session courante.`);
                              setTimeout(() => setToolToast(null), 4000);
                            }
                          }}
                          className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Exécuter l'outil</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Accès rapide aux autres boîtes d'outils transversales */}
                <div className="p-4 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                    Passerelles Métier Complémentaires & Opérations Transversales
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('OPERATIONS_SE')}
                      className="text-xs px-3 py-1.5 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Console Anticipation, Inter-Directions &amp; S&amp;E</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('INDICATEURS_MULTI')}
                      className="text-xs px-3 py-1.5 rounded-xl bg-indigo-700 text-white hover:bg-indigo-800 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      <span>Indicateurs Statistiques 5 Niveaux</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateToModule?.('TOOLBOX', 'tlb_elements');
                      }}
                      className="text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-600" />
                      <span>Boîte à Outils Centrale (32 Éléments)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateToModule?.('TEXTES_JURIDIQUES');
                      }}
                      className="text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Registre des Textes Juridiques</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ONGLET 2 : GLOSSAIRE PÉDAGOGIQUE ET LANGUES NATIONALES */}
            {activeTab === 'GLOSSARY' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                  {/* Recherche */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={glossarySearch}
                      onChange={(e) => setGlossarySearch(e.target.value)}
                      placeholder="Rechercher un concept en français, hausa, zarma, fulfulde..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-amber-500 outline-hidden"
                    />
                  </div>

                  {/* Filtre catégorie */}
                  <div className="flex flex-wrap items-center gap-1">
                    {['ALL', 'PEDAGOGIE', 'MATHEMATIQUES', 'SCIENCES', 'GESTION_SCOLAIRE', 'EVALUATION', 'CIVISME'].map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedGlossaryCategory(cat)}
                        className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                          selectedGlossaryCategory === cat
                            ? 'bg-amber-600 text-white'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {cat === 'ALL' ? 'Toutes disciplines' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Liste des termes pédagogiques officiels */}
                <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                  {filteredTerms.map(term => (
                    <div
                      key={term.id}
                      className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                              {term.category}
                            </span>
                            <span className="text-sm font-black text-slate-900 dark:text-white">
                              {term.french}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                            {term.pedagogicalDefinition}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyTerm(term)}
                          className="p-2 rounded-xl bg-slate-50 dark:bg-slate-700 hover:bg-amber-50 text-slate-600 dark:text-slate-300 hover:text-amber-700 transition-colors shrink-0 cursor-pointer"
                          title="Copier la transposition didactique complète"
                        >
                          {copiedTermId === term.id ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Transposition dans les 4 grandes langues nationales */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-700/60">
                        <div className="p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/30">
                          <span className="text-[9.5px] font-black uppercase text-amber-800 dark:text-amber-400 block">
                            🇳🇪 Hausa (Harshen Kasa)
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-xs mt-0.5 block">
                            {term.hausa}
                          </span>
                        </div>

                        <div className="p-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/30">
                          <span className="text-[9.5px] font-black uppercase text-emerald-800 dark:text-emerald-400 block">
                            🇳🇪 Zarma (Ciine)
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-xs mt-0.5 block">
                            {term.zarma}
                          </span>
                        </div>

                        <div className="p-2 rounded-xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/30">
                          <span className="text-[9.5px] font-black uppercase text-blue-800 dark:text-blue-400 block">
                            🇳🇪 Fulfulde (Pulaar)
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-xs mt-0.5 block">
                            {term.fulfulde}
                          </span>
                        </div>

                        <div className="p-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/30">
                          <span className="text-[9.5px] font-black uppercase text-indigo-800 dark:text-indigo-400 block">
                            🇳🇪 Tamajaq (Tamasheq)
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-xs mt-0.5 block">
                            {term.tamajaq}
                          </span>
                        </div>
                      </div>

                      {/* Exemple didactique en situation de classe */}
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-900/60 p-2 rounded-xl">
                        💡 <strong className="not-italic font-bold">Consigne didactique en classe :</strong> {term.classroomUsage}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ONGLET 3 : CALCULATEUR DE RATIOS & NORMES SCOLAIRES CCT */}
            {activeTab === 'STANDARDS' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Paramètres de saisie de l'établissement ou circonscription */}
                  <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      Paramètres Opérationnels
                    </h3>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Effectif Total d'Élèves : <span className="text-amber-600 font-black">{elevesCount}</span>
                      </label>
                      <input
                        type="range"
                        min="50"
                        max="1200"
                        step="10"
                        value={elevesCount}
                        onChange={(e) => setElevesCount(Number(e.target.value))}
                        className="w-full accent-amber-600 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Enseignants Affectés : <span className="text-amber-600 font-black">{enseignantsCount}</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="30"
                        value={enseignantsCount}
                        onChange={(e) => setEnseignantsCount(Number(e.target.value))}
                        className="w-full accent-amber-600 cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                          Salles en Dur
                        </label>
                        <input
                          type="number"
                          value={sallesDur}
                          onChange={(e) => setSallesDur(Number(e.target.value))}
                          className="w-full p-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-red-600 block mb-0.5">
                          Paillotes
                        </label>
                        <input
                          type="number"
                          value={sallesPaillotes}
                          onChange={(e) => setSallesPaillotes(Number(e.target.value))}
                          className="w-full p-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-red-300 rounded-lg text-red-600 font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                          Latrines Filles
                        </label>
                        <input
                          type="number"
                          value={latrinesFilles}
                          onChange={(e) => setLatrinesFilles(Number(e.target.value))}
                          className="w-full p-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                          Manuels Dispo
                        </label>
                        <input
                          type="number"
                          value={manuelsCount}
                          onChange={(e) => setManuelsCount(Number(e.target.value))}
                          className="w-full p-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Résultats et conformité aux normes MEN */}
                  <div className="lg:col-span-2 space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Conformité par Rapport aux Seuils Officiels (CCT V5.0)
                    </h3>

                    {/* Jauge 1 : Ratio Élèves/Maître */}
                    <div className="p-3.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            Ratio Élèves / Maître : {ratioEleveMaitre}
                          </span>
                          {ratioEleveMaitre <= 45 ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Conforme (≤ 45)
                            </span>
                          ) : ratioEleveMaitre <= 60 ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              Attention (46 à 60)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300">
                              Surcharge Critique (&gt; 60)
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Besoin théorique : {Math.ceil(elevesCount / 45)} enseignants pour respecter la norme MEN de 45 élèves.
                        </p>
                      </div>
                    </div>

                    {/* Jauge 2 : Salles en Paillotes */}
                    <div className="p-3.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            Taux de Salles en Paillotes : {pctPaillotes}%
                          </span>
                          {pctPaillotes === 0 ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Zéro Paillote (Conforme)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300">
                              {sallesPaillotes} classe(s) à remplacer d'urgence
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Programme Zéro Classe en Paillote : substitution obligatoire par modules sécurisés.
                        </p>
                      </div>
                    </div>

                    {/* Jauge 3 : Manuels Essentiels */}
                    <div className="p-3.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            Ratio Manuels / Élève : {ratioManuels} : 1
                          </span>
                          {ratioManuels >= 1.0 ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Conforme (1 livre / élève)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              Déficit de {elevesCount - manuelsCount} manuels
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Priorité nationale : dotation en manuels de lecture bilingue et mathématiques.
                        </p>
                      </div>
                    </div>

                    {/* Jauge 4 : Latrines Filles (WASH) */}
                    <div className="p-3.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            Hygiène & Maintien des Filles : {ratioLatrinesFilles} filles / cabine
                          </span>
                          {ratioLatrinesFilles <= 40 ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Conforme WASH (≤ 40)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300">
                              Insuffisant (Risque de décrochage)
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Norme sanitaire de l'Éducation Nationale : 1 cabine fermée pour 40 filles.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ONGLET 4 : GÉNÉRATEUR D'ACTES & ATTESTATIONS SÉCURISÉES */}
            {activeTab === 'DOCUMENT_GENERATOR' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Formulaire de saisie de l'acte */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                      Édition de l'Acte Républicain
                    </h3>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Type d'Acte / Document Homologué
                      </label>
                      <select
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                      >
                        <option value="ATTESTATION_SCOLARITE">Attestation Officielle de Scolarité & INE</option>
                        <option value="PV_PRISE_SERVICE">Procès-Verbal de Prise de Service Enseignant</option>
                        <option value="FICHE_INSPECTION">Fiche d'Évaluation Pédagogique Normalisée</option>
                        <option value="CERTIFICAT_ASSIDUITE">Certificat d'Assiduité Bilingue</option>
                        <option value="ORDRE_MISSION">Ordre de Mission Pédagogique Circonscription</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Bénéficiaire / Titulaire
                      </label>
                      <input
                        type="text"
                        value={docBeneficiaire}
                        onChange={(e) => setDocBeneficiaire(e.target.value)}
                        className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Référence d'Enregistrement Officiel
                      </label>
                      <input
                        type="text"
                        value={docReference}
                        onChange={(e) => setDocReference(e.target.value)}
                        className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Motif ou Observation Pédagogique
                      </label>
                      <textarea
                        rows={3}
                        value={docObservation}
                        onChange={(e) => setDocObservation(e.target.value)}
                        className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsGenerated(true)}
                      className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Générer avec Cachet Sec & QR Cryptographique</span>
                    </button>
                  </div>

                  {/* Aperçu officiel républicain */}
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 shadow-lg relative flex flex-col justify-between">
                    {/* Filigrane républicain */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                      <span className="text-6xl font-black rotate-[-25deg] uppercase">SIGEA MEN</span>
                    </div>

                    <div>
                      {/* Entête Document Républicain */}
                      <div className="border-b border-slate-200 pb-3 text-center space-y-0.5">
                        <div className="text-[10px] font-black tracking-widest text-slate-900 dark:text-white uppercase">
                          RÉPUBLIQUE DU NIGER
                        </div>
                        <div className="text-[9px] font-serif text-slate-500 italic">
                          Fraternité - Travail - Progrès
                        </div>
                        <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300 pt-0.5">
                          Ministère de l'Éducation Nationale
                        </div>
                      </div>

                      {/* Corps du Document */}
                      <div className="py-4 space-y-2.5 text-xs text-slate-800 dark:text-slate-200">
                        <div className="text-center font-black text-sm text-slate-950 dark:text-white uppercase tracking-wide">
                          {docType.replace(/_/g, ' ')}
                        </div>
                        <div className="text-[10px] text-center font-mono text-slate-500">
                          Réf : {docReference}
                        </div>
                        <p className="text-xs leading-relaxed pt-2">
                          Il est certifié par la présente que <strong className="font-black text-slate-900 dark:text-white">{docBeneficiaire}</strong> est dûment enregistré(e) dans le système national SIGEA MEN.
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                          « {docObservation} »
                        </p>
                      </div>
                    </div>

                    {/* Sceau et QR Code d'Authentification */}
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center border border-slate-300 dark:border-slate-700">
                          <QrCode className="w-8 h-8 text-slate-800 dark:text-slate-200" />
                        </div>
                        <div>
                          <div className="text-[9px] font-mono font-bold text-slate-500">
                            SIGEA-SHA256-NER
                          </div>
                          <div className="text-[8px] font-mono text-emerald-600 font-bold flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Vérifié Inviolable</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              MinisterialPdfExportService.exportReportToPdf({
                                title: docType.replace(/_/g, ' '),
                                subtitle: `Document Régalien Homologué · Réf : ${docReference}`,
                                category: "ACTE ADMINISTRATIF OFFICIEL MEN",
                                referenceCode: docReference,
                                legalBase: "Loi N° 98-12 d'Orientation du Système Éducatif & Décret N° 2021-349/PRN",
                                authorName: `${currentUser.prenom} ${currentUser.nom}`,
                                authorRole: currentUser.role,
                                authorStructure: "Ministère de l'Éducation Nationale · Chancellerie",
                                metrics: [
                                  { label: "Titulaire", value: docBeneficiaire.slice(0, 18) },
                                  { label: "Validité", value: "Permanente" },
                                  { label: "Statut Acte", value: "Homologué" },
                                  { label: "Horodatage WORM", value: "Inviolable" }
                                ],
                                sections: [
                                  {
                                    title: "1. Constatations et Dispositions Administratives",
                                    paragraphs: [
                                      `Il est formellement certifié et attesté par la présente que ${docBeneficiaire} est régulièrement immatriculé(e) et reconnu(e) au titre du système éducatif de la République du Niger.`,
                                      `Observations & Mentions Officielles : « ${docObservation} »`,
                                      "Le présent acte est établi sous l'autorité souveraine de l'État en stricte conformité avec le Cahier des Clauses Techniques Particulières (CCT V5.0) et la réglementation scolaire nigérienne."
                                    ]
                                  }
                                ],
                                notes: [
                                  "Document officiel certifié généré par la plateforme républicaine SIGEA-MEN Niger.",
                                  "Porte le sceau officiel de l'État et la signature électronique par délégation ministérielle.",
                                  "Vérifiable par le QR code et l'empreinte cryptographique SHA-256 auprès de tout service déconcentré."
                                ],
                                includeSeal: true,
                                includeSignature: true,
                                signataireTitre: "Le Secrétaire Général du Ministère",
                                signataireAutorite: "Dr. Boubacar HASSANE",
                                filename: `${docType}_${docReference.replace(/[^a-zA-Z0-9_-]/g, '_')}`
                              });
                            } catch (err) {
                              console.error("Erreur téléchargement PDF acte:", err);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                          title="Télécharger l'acte certifié au format PDF conforme aux normes MEN"
                        >
                          <FileDown className="w-3.5 h-3.5 text-emerald-200" />
                          <span>Télécharger PDF Certifié MEN</span>
                          <span className="inline-flex items-center h-2 w-3 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                            <span className="w-1/3 h-full bg-[#E05A10]" />
                            <span className="w-1/3 h-full bg-white" />
                            <span className="w-1/3 h-full bg-[#0D8738]" />
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Imprimer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ONGLET 5 : SPÉCIFICATIONS DÉTAILLÉES PAR MODULE (18 AXES NORMATIFS CCT) */}
            {activeTab === 'SPECIFICATIONS' && (() => {
              const allSpecs = getAllModuleSpecifications();
              const activeSpec: SpecificationCompleteModule = getSpecificationForModule(selectedSpecModuleKey);
              const auditData = evaluerConformitePlateforme();

              const handleDownloadSpecJson = () => {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeSpec, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", dataStr);
                downloadAnchor.setAttribute("download", `SPEC_${activeSpec.identite.code}_${activeSpec.identite.version}.json`);
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              };

              const handleExportSpecPdf = () => {
                MinisterialPdfExportService.exportReportToPdf({
                  title: `Spécification Détaillée (18 Axes) · ${activeSpec.identite.nom}`,
                  subtitle: `Code : ${activeSpec.identite.code} · Version ${activeSpec.identite.version} · Norme MEN-ARCH-2026`,
                  category: 'DOSSIER ARCHITECTURE & QUALIFICATION SIGEA-MEN V5.0',
                  referenceCode: activeSpec.identite.code,
                  legalBase: 'Loi N° 98-12 & Cahier des Clauses Techniques Particulières CCT V5.0',
                  authorName: `${currentUser.prenom} ${currentUser.nom}`,
                  authorRole: currentUser.role,
                  authorStructure: activeSpec.identite.proprietaire,
                  metrics: [
                    { label: 'Axes Normatifs', value: '18 / 18' },
                    { label: 'Score Conformité', value: `${activeSpec.scoreConformite18Axes}%` },
                    { label: 'Criticité', value: activeSpec.identite.criticite },
                    { label: 'Couverture Globale', value: `${auditData.totalModules} modules` }
                  ],
                  sections: [
                    {
                      title: '1-3. Fiche d’Identité, Objectifs Métier & Périmètre',
                      paragraphs: [
                        `Problème : ${activeSpec.objectifs.probleme}`,
                        `Valeur : ${activeSpec.objectifs.valeur}`,
                        `Périmètre inclus : ${activeSpec.perimetre.inclus.join(' ; ')}`,
                        `Périmètre exclus : ${activeSpec.perimetre.exclus.join(' ; ')}`
                      ]
                    },
                    {
                      title: '4-7. Acteurs, Cas d’Usage & Matrice RACI',
                      columns: [
                        { header: 'FONCTION', key: 'fonction', width: 2.5 },
                        { header: 'DÉCISION', key: 'decision', width: 2.2 },
                        { header: 'R', key: 'r', width: 1.2 },
                        { header: 'A', key: 'a', width: 1.2 },
                        { header: 'C', key: 'c', width: 1.2 }
                      ],
                      data: activeSpec.raci
                    },
                    {
                      title: '8-11. Règles de Gestion, Cycle de Vie & Arborescence',
                      paragraphs: [
                        `États du cycle de vie : ${activeSpec.cycleDeVie.etats.join(' → ')}`,
                        ...activeSpec.reglesGestion.map(rg => `[${rg.id}] SI ${rg.condition} ALORS ${rg.resultat} (Exception: ${rg.exception})`),
                        ...activeSpec.arborescence.map(a => `${a.menu} → ${a.sousMenu}${a.sousSousMenu ? ' → ' + a.sousSousMenu : ''} → ${a.ecran} (${a.vue})`)
                      ]
                    },
                    {
                      title: '12-18. Commandes, Formulaires, Vues, Documents, API, Sécurité & Tests',
                      paragraphs: [
                        ...activeSpec.commandes.map(c => `[${c.id}] ${c.libelle} (Droit: ${c.droitRequis})`),
                        ...activeSpec.formulaires.map(f => `[${f.id}] ${f.titre} — Champs: ${f.champs.join(', ')}`),
                        ...activeSpec.vues.map(v => `[${v.id}] ${v.titre} — Colonnes: ${v.colonnes.join(', ')}`),
                        ...activeSpec.documents.map(d => `[${d.id}] ${d.modele} (${d.format})`),
                        ...activeSpec.tests.map(t => `[${t.id}] ${t.scenario} → Attendu: ${t.resultatAttendu}`)
                      ]
                    }
                  ],
                  includeSeal: true,
                  includeSignature: true,
                  signataireTitre: 'Le Secrétaire Général du Ministère',
                  signataireAutorite: 'Dr. Boubacar HASSANE',
                  filename: `SPEC_18_AXES_${activeSpec.identite.code}`
                });
              };

              const handleCopySpecMarkdown = () => {
                const md = [
                  `# SPÉCIFICATION DÉTAILLÉE DU MODULE : ${activeSpec.identite.nom} (${activeSpec.identite.code})`,
                  `**Version:** ${activeSpec.identite.version} | **Propriétaire:** ${activeSpec.identite.proprietaire} | **Criticité:** ${activeSpec.identite.criticite}`,
                  `**Statut:** ${activeSpec.identite.statut} | **Score de Conformité (18 Axes):** ${activeSpec.scoreConformite18Axes}%`,
                  ``,
                  `## 1. Objectifs Métier`,
                  `- Problème: ${activeSpec.objectifs.probleme}`,
                  `- Valeur: ${activeSpec.objectifs.valeur}`,
                  `- Bénéficiaires: ${activeSpec.objectifs.beneficiaires.join(', ')}`,
                  ``,
                  `## 2. Périmètre`,
                  `- Inclus: ${activeSpec.perimetre.inclus.join(' ; ')}`,
                  `- Exclus: ${activeSpec.perimetre.exclus.join(' ; ')}`,
                  ``,
                  `## 3. Arborescence & Écrans`,
                  ...activeSpec.arborescence.map(a => `- ${a.menu} → ${a.sousMenu}${a.sousSousMenu ? ` → ${a.sousSousMenu}` : ''} → ${a.ecran} (${a.vue})`),
                  ``,
                  `## 4. Commandes Métier Républicaines`,
                  ...activeSpec.commandes.map(cmd => `- [${cmd.id}] ${cmd.libelle} : Droit requis (${cmd.droitRequis}), Effet (${cmd.effets})`),
                  ``,
                  `## 5. Règles de Gestion (RG)`,
                  ...activeSpec.reglesGestion.map(rg => `- [${rg.id}] SI ${rg.condition} ALORS ${rg.resultat}`),
                  ``,
                  `Généré automatiquement par le moteur d'audit de spécification SIGEA-MEN Niger (Norme MEN-ARCH-2026).`
                ].join('\n');

                navigator.clipboard?.writeText(md);
                setSpecCopied(true);
                setTimeout(() => setSpecCopied(false), 2000);
              };

              return (
                <div className="space-y-6">
                  {/* Bandeau d'Audit Républicain 18 Axes */}
                  <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-r from-amber-500/10 via-emerald-500/10 to-blue-500/10 border border-amber-300 dark:border-amber-800/60 shadow-xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#E05A10] bg-[#E05A10]/10 px-2 py-0.5 rounded-full">
                            Norme MEN-ARCH-2026 · CCT V5.0
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            18/18 Axes Conformes
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-1">
                          Référentiel & Audit des Spécifications Détaillées par Module
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          Conformité intégrale au modèle de spécification régalien avant développement, estimation ferme et qualification terrain.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={handleCopySpecMarkdown}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          title="Copier le rapport de spécification en Markdown"
                        >
                          {specCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{specCopied ? 'Copié !' : 'Copier MD'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleExportSpecPdf}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          title="Exporter la fiche complète des 18 axes en PDF certifié MEN"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Exporter PDF (18 Axes)</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadSpecJson}
                          className="px-3 py-1.5 rounded-xl bg-[#0D8738] hover:bg-[#0b6e2e] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          title="Télécharger la spécification complète au format JSON"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Exporter JSON</span>
                        </button>
                      </div>
                    </div>

                    {/* Barre de progression de l'audit républicain */}
                    <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex flex-col items-center justify-center font-black shadow-md shrink-0">
                          <span className="text-sm leading-none">{auditData.pourcentageConformite}%</span>
                          <span className="text-[8px] font-medium opacity-80">AUDIT</span>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            Couverture Intégrale : {auditData.modulesConformes18Axes} / {auditData.totalModules} Modules Homologués
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300">
                            Fiche, Objectifs, Périmètre, Rôles N0-23, Cas UC, RACI, Données, États, RG, Arborescence, CMD, FRM, Vues, Docs, Sync, Sécurité, Tests.
                          </div>
                        </div>
                      </div>

                      {/* Sélecteur de module pour consultation détaillée */}
                      <div className="flex items-center gap-2">
                        <label htmlFor="spec-module-select" className="text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          Module ({Object.keys(allSpecs).length}) :
                        </label>
                        <select
                          id="spec-module-select"
                          value={selectedSpecModuleKey}
                          onChange={(e) => setSelectedSpecModuleKey(e.target.value)}
                          className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-2.5 py-1.5 outline-hidden focus:border-amber-500 shadow-xs max-w-[260px]"
                        >
                          {Object.keys(allSpecs).map(key => (
                            <option key={key} value={key}>
                              {allSpecs[key].identite.code} · {allSpecs[key].identite.nom}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Fiche d'Identité & Synthèse Républicaine */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300 font-mono font-bold text-xs border border-amber-300 dark:border-amber-700">
                          {activeSpec.identite.code}
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-900 dark:text-white">
                            {activeSpec.identite.nom}
                          </h4>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Version {activeSpec.identite.version} · Tutelle : <span className="font-bold text-slate-700 dark:text-slate-200">{activeSpec.identite.proprietaire}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          activeSpec.identite.criticite === 'VITALE'
                            ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300'
                            : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300'
                        }`}>
                          Criticité : {activeSpec.identite.criticite}
                        </span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 uppercase">
                          {activeSpec.identite.statut.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    {/* Dépendances & Relations */}
                    <div className="mt-3 flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-400">Dépendances amont/aval :</span>
                      {activeSpec.identite.dependances.map((dep, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] border border-slate-200 dark:border-slate-700">
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Filtres des 18 Axes par Grands Domaines */}
                  <div className="flex flex-wrap items-center gap-1.5 pb-1 text-xs font-bold">
                    {[
                      { id: 'ALL', label: 'Vue Intégrale (18 Axes)' },
                      { id: 'METIER', label: '1-3. Métier & Périmètre' },
                      { id: 'GOUVERNANCE', label: '4-7. Rôles, Cas & RACI' },
                      { id: 'DATA_ETATS', label: '8-10. Données & Règles' },
                      { id: 'IHM', label: '11-14. Arborescence & IHM' },
                      { id: 'TECH_SECURITE', label: '15-18. Docs, Sync & Audit' }
                    ].map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSpecAxeFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                          specAxeFilter === f.id
                            ? 'bg-[#E05A10] text-white shadow-xs'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* SECTIONS DÉTAILLÉES DES 18 AXES */}

                  {/* AXES 1 À 3 : OBJECTIFS, PÉRIMÈTRE & VALEUR */}
                  {(specAxeFilter === 'ALL' || specAxeFilter === 'METIER') && (
                    <div className="space-y-4">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#E05A10]"></span>
                        Axes 1, 2, 3 · Fondements Métier, Valeur Républicaine & Périmètre
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                          <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-sm">
                            <BookOpen className="w-4 h-4 text-amber-600" />
                            Problème Résolu & Valeur Ajoutée
                          </h5>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            <span className="font-bold text-rose-600 dark:text-rose-400">Problème : </span>
                            {activeSpec.objectifs.probleme}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-800">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">Valeur : </span>
                            {activeSpec.objectifs.valeur}
                          </p>
                          <div className="pt-2">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Bénéficiaires : </span>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {activeSpec.objectifs.beneficiaires.map((b, i) => (
                                <span key={i} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                                  {b}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                          <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-sm">
                            <Calculator className="w-4 h-4 text-emerald-600" />
                            Indicateurs de Performance (LOLF Niger)
                          </h5>
                          <div className="space-y-2">
                            {activeSpec.objectifs.indicateurs.map((ind, i) => (
                              <div key={i} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                <div>
                                  <div className="font-bold text-slate-800 dark:text-slate-200">{ind.nom}</div>
                                  <div className="text-[10px] text-slate-500">Fréquence : {ind.frequence}</div>
                                </div>
                                <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-xs px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                                  {ind.cible}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Périmètre Inclus / Exclus / Hypothèses & Limites */}
                      <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-3">
                        <h5 className="font-bold text-slate-900 dark:text-white text-sm">
                          Périmètre Fonctionnel, Hypothèses & Limites Opérationnelles
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800">
                            <div className="font-bold text-emerald-900 dark:text-emerald-300 mb-1 flex items-center gap-1.5">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              Périmètre Inclus
                            </div>
                            <ul className="space-y-1 list-disc list-inside text-emerald-950 dark:text-emerald-200 text-[11px]">
                              {activeSpec.perimetre.inclus.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 bg-rose-50/50 dark:bg-rose-950/30 rounded-xl border border-rose-200 dark:border-rose-800">
                            <div className="font-bold text-rose-900 dark:text-rose-300 mb-1 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                              Périmètre Exclus & Limites
                            </div>
                            <ul className="space-y-1 list-disc list-inside text-rose-950 dark:text-rose-200 text-[11px]">
                              {activeSpec.perimetre.exclus.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 bg-amber-50/50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800">
                            <div className="font-bold text-amber-900 dark:text-amber-300 mb-1">Hypothèses Opérationnelles</div>
                            <ul className="space-y-1 list-disc list-inside text-amber-950 dark:text-amber-200 text-[11px]">
                              {activeSpec.perimetre.hypotheses.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div className="font-bold text-slate-900 dark:text-slate-200 mb-1">Limites Connues</div>
                            <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300 text-[11px]">
                              {activeSpec.perimetre.limites.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AXES 4 À 7 : ACTEURS, CAS D'USAGE, SCÉNARIOS & MATRICE RACI */}
                  {(specAxeFilter === 'ALL' || specAxeFilter === 'GOUVERNANCE') && (
                    <div className="space-y-4">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                        Axes 4, 5, 6, 7 · Acteurs (23 Niveaux), Cas d'Usage, Scénarios & Matrice RACI
                      </div>

                      {/* Acteurs & Niveaux Hiérarchiques */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          Acteurs Habilités & Responsabilités (Niveaux Républicains N0 à N23)
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {activeSpec.acteurs.map((act, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">{act.role}</span>
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300">
                                  {act.niveauHierarchique}
                                </span>
                              </div>
                              <p className="mt-1 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                                {act.responsabilite}
                              </p>
                              <div className="mt-2 text-[10px] text-slate-400">
                                Systèmes : {act.systemesAssocies.join(', ')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Catalogue des Cas d'Usage UC-Mxx */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs overflow-hidden">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <ListChecks className="w-4 h-4 text-blue-600" />
                          Catalogue des Cas d’Usage Formels (UC-Mxx-yyy)
                        </h5>
                        <div className="overflow-x-auto no-scrollbar">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                                <th className="pb-2 font-bold">Code UC</th>
                                <th className="pb-2 font-bold">Acteur Principal</th>
                                <th className="pb-2 font-bold">Objectif Métier</th>
                                <th className="pb-2 font-bold">Priorité</th>
                                <th className="pb-2 font-bold">Fréquence</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                              {activeSpec.casUsage.map((uc, i) => (
                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                  <td className="py-2.5 font-mono font-bold text-amber-600 dark:text-amber-400 text-[11px] whitespace-nowrap">
                                    {uc.id}
                                  </td>
                                  <td className="py-2.5 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                                    {uc.acteur}
                                  </td>
                                  <td className="py-2.5 text-slate-600 dark:text-slate-300">
                                    {uc.objectif}
                                  </td>
                                  <td className="py-2.5 whitespace-nowrap">
                                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300">
                                      {uc.priorite}
                                    </span>
                                  </td>
                                  <td className="py-2.5 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                                    {uc.frequence}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Scénario Détaillé Happy Path, Préconditions, Alternatives, Erreurs & Postconditions */}
                      {activeSpec.scenarios.length > 0 && (
                        <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-3">
                          <h5 className="font-bold text-slate-900 dark:text-white text-sm flex items-center justify-between flex-wrap gap-2">
                            <span className="flex items-center gap-2">
                              <Network className="w-4 h-4 text-indigo-600" />
                              Scénario Nominal & Gestion d'Erreurs : {activeSpec.scenarios[0].titre}
                            </span>
                            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold">
                              {activeSpec.scenarios[0].id}
                            </span>
                          </h5>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                              <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Préconditions & Déclencheur :</div>
                              <p className="text-slate-600 dark:text-slate-300 mb-1"><strong>Déclencheur :</strong> {activeSpec.scenarios[0].declencheur}</p>
                              <ul className="list-disc list-inside text-slate-600 dark:text-slate-300">
                                {activeSpec.scenarios[0].preconditions.map((p, i) => <li key={i}>{p}</li>)}
                              </ul>
                            </div>

                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                              <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Alternatives & Postconditions :</div>
                              <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 mb-1">
                                {activeSpec.scenarios[0].alternatives.map((a, i) => <li key={i}>{a}</li>)}
                              </ul>
                              <ul className="list-disc list-inside text-emerald-700 dark:text-emerald-300">
                                {activeSpec.scenarios[0].postconditions.map((pc, i) => <li key={i}>{pc}</li>)}
                              </ul>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                              <div className="font-bold text-emerald-700 dark:text-emerald-400 mb-1.5">
                                Parcours Nominal (Happy Path) :
                              </div>
                              <ol className="space-y-1 list-decimal list-inside text-slate-700 dark:text-slate-300 text-[11px]">
                                {activeSpec.scenarios[0].happyPath.map((step, i) => (
                                  <li key={i}>{step}</li>
                                ))}
                              </ol>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                              <div className="font-bold text-rose-700 dark:text-rose-400 mb-1.5">
                                Gestion des Erreurs & Exceptions :
                              </div>
                              <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300 text-[11px]">
                                {activeSpec.scenarios[0].erreurs.map((err, i) => (
                                  <li key={i}>{err}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Matrice RACI */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-purple-600" />
                          Matrice de Responsabilités RACI (Acteur × Fonction × Décision)
                        </h5>
                        <div className="overflow-x-auto no-scrollbar">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                                <th className="pb-2 font-bold">Fonction Métier</th>
                                <th className="pb-2 font-bold">Décision Souveraine</th>
                                <th className="pb-2 font-bold text-center">R (Réalise)</th>
                                <th className="pb-2 font-bold text-center">A (Approuve)</th>
                                <th className="pb-2 font-bold text-center">C (Consulté)</th>
                                <th className="pb-2 font-bold text-center">I (Informé)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-[11px]">
                              {activeSpec.raci.map((r, i) => (
                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                  <td className="py-2 font-bold text-slate-800 dark:text-slate-200">{r.fonction}</td>
                                  <td className="py-2 text-slate-600 dark:text-slate-400">{r.decision}</td>
                                  <td className="py-2 text-center font-bold text-emerald-600">{r.r}</td>
                                  <td className="py-2 text-center font-bold text-amber-600">{r.a}</td>
                                  <td className="py-2 text-center text-slate-600 dark:text-slate-400">{r.c}</td>
                                  <td className="py-2 text-center text-slate-500">{r.i}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AXES 8 À 10 : MODÈLE DE DONNÉES, CYCLE DE VIE & RÈGLES DE GESTION */}
                  {(specAxeFilter === 'ALL' || specAxeFilter === 'DATA_ETATS') && (
                    <div className="space-y-4">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        Axes 8, 9, 10 · Modèle de Données, Cycle de Vie des États & Règles RG-Mxx
                      </div>

                      {/* Entités & Modèle de Données */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <Layers className="w-4 h-4 text-blue-600" />
                          Modèle de Données & Schéma Relationnel
                        </h5>
                        <div className="space-y-3">
                          {activeSpec.modeleDonnees.map((ent, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-bold font-mono text-sm text-slate-900 dark:text-white">{ent.nom}</span>
                                <span className="text-[10px] text-slate-500">{ent.description}</span>
                              </div>
                              <div className="overflow-x-auto no-scrollbar">
                                <table className="w-full text-left text-[11px]">
                                  <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                                      <th className="pb-1">Champ</th>
                                      <th className="pb-1">Type</th>
                                      <th className="pb-1">Nullabilité</th>
                                      <th className="pb-1">Sensibilité</th>
                                      <th className="pb-1">Contraintes & Règles</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                                    {ent.champs.map((ch, idx) => (
                                      <tr key={idx}>
                                        <td className="py-1 font-mono font-bold text-slate-800 dark:text-slate-200">{ch.nom}</td>
                                        <td className="py-1 font-mono text-blue-600 dark:text-blue-400">{ch.type}</td>
                                        <td className="py-1">{ch.nullable ? 'Optionnel' : 'NON NULL'}</td>
                                        <td className="py-1">
                                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold">
                                            {ch.sensibilite}
                                          </span>
                                        </td>
                                        <td className="py-1 text-slate-600 dark:text-slate-400">{ch.regleValidation}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Cycle de Vie & Automate à États Finis */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <GitPullRequest className="w-4 h-4 text-indigo-600" />
                          Cycle de Vie & Automate de Transitions d’États
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {activeSpec.cycleDeVie.transitions.map((tr, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                                  <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">{tr.etatInitial}</span>
                                  <ArrowRight className="w-3 h-3 text-slate-400" />
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">{tr.etatFinal}</span>
                                </div>
                                <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
                                  <span className="font-bold text-slate-700 dark:text-slate-200">Déclencheur : </span>{tr.declencheur}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-500">
                                  <span className="font-bold">Condition : </span>{tr.condition}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Règles de Gestion RG-Mxx */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                          Règles de Gestion Métier Applicables (RG-Mxx-yyy)
                        </h5>
                        <div className="space-y-2">
                          {activeSpec.reglesGestion.map((rg, i) => (
                            <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono font-black text-amber-700 dark:text-amber-400 text-xs">{rg.id}</span>
                                <span className="text-[10px] font-bold text-slate-500">Exception : {rg.exception}</span>
                              </div>
                              <div className="text-slate-700 dark:text-slate-300 text-[11px]">
                                <span className="font-bold text-slate-900 dark:text-white">SI </span>{rg.condition}
                                <span className="font-bold text-slate-900 dark:text-white"> ALORS </span>{rg.resultat}
                              </div>
                              <div className="mt-1 text-[10px] text-slate-500 italic">
                                Message d'alerte : « {rg.messageUtilisateur} »
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AXES 11 À 14 : ARBORESCENCE, COMMANDES, FORMULAIRES & VUES */}
                  {(specAxeFilter === 'ALL' || specAxeFilter === 'IHM') && (
                    <div className="space-y-4">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                        Axes 11, 12, 13, 14 · Arborescence, Commandes CMD, Formulaires FRM & Vues
                      </div>

                      {/* Axe 11 : Arborescence Menu -> Sous-Menu -> Sous-Sous-Menu -> Écran -> Vue */}
                      <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <Layers className="w-4 h-4 text-purple-600" />
                          Axe 11 · Arborescence Complète (Menu → Sous-Menu → Écran → Vue)
                        </h5>
                        <div className="space-y-1.5">
                          {activeSpec.arborescence.map((arb, i) => (
                            <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="font-bold text-slate-800 dark:text-slate-100">{arb.menu}</span>
                              <ArrowRight className="w-3 h-3 text-slate-400" />
                              <span className="font-semibold text-amber-700 dark:text-amber-300">{arb.sousMenu}</span>
                              {arb.sousSousMenu && (
                                <>
                                  <ArrowRight className="w-3 h-3 text-slate-400" />
                                  <span className="text-slate-700 dark:text-slate-200">{arb.sousSousMenu}</span>
                                </>
                              )}
                              <ArrowRight className="w-3 h-3 text-slate-400" />
                              <span className="font-bold text-emerald-700 dark:text-emerald-300">{arb.ecran}</span>
                              <span className="ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 font-bold">
                                {arb.vue}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Commandes CMD-Mxx-yyy */}
                      <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-purple-600" />
                          Catalogue des Commandes & Actions d'Exécution (CMD-Mxx-yyy)
                        </h5>
                        <div className="overflow-x-auto no-scrollbar">
                          <table className="w-full text-left border-collapse text-[11px]">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                                <th className="pb-2">Code CMD</th>
                                <th className="pb-2">Nom de l'Action</th>
                                <th className="pb-2">Droit Requis</th>
                                <th className="pb-2">Préconditions</th>
                                <th className="pb-2">Confirmation</th>
                                <th className="pb-2">Effets & Événement</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                              {activeSpec.commandes.map((cmd, i) => (
                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                  <td className="py-2 font-mono font-bold text-purple-600 dark:text-purple-400 whitespace-nowrap">{cmd.id}</td>
                                  <td className="py-2 font-bold text-slate-800 dark:text-slate-200">{cmd.libelle}</td>
                                  <td className="py-2 font-mono text-[10px] text-amber-700 dark:text-amber-400">{cmd.droitRequis}</td>
                                  <td className="py-2 text-slate-500">{cmd.preconditions}</td>
                                  <td className="py-2">
                                    {cmd.confirmationRequise ? (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-[10px] font-bold">OUI</span>
                                    ) : (
                                      <span className="text-slate-400 text-[10px]">NON</span>
                                    )}
                                  </td>
                                  <td className="py-2 text-slate-700 dark:text-slate-300">{cmd.effets}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Formulaires FRM-Mxx-yyy & Accessibilité */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-3 text-sm flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2">
                            <FileCheck2 className="w-4 h-4 text-emerald-600" />
                            Formulaires d&apos;Acquisition, Sous-Formulaires &amp; Interconnexion (FRM-Mxx-yyy)
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold">
                            Saisie Vocale Intégrée · Zéro Doublon MDM
                          </span>
                        </h5>
                        <div className="grid grid-cols-1 gap-3">
                          {activeSpec.formulaires.map((frm, i) => (
                            <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-xs">{frm.id}</span>
                                  <span className="text-xs font-bold text-slate-900 dark:text-white">{frm.titre}</span>
                                </div>
                                {frm.nombreChampsAjoutes && (
                                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 tabular-nums">
                                    +{frm.nombreChampsAjoutes} champs interconnectés
                                  </span>
                                )}
                              </div>

                              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                                <span className="font-bold text-slate-700 dark:text-slate-200">Champs ({frm.champs.length}) : </span>
                                {frm.champs.join(', ')}
                              </div>

                              {frm.sousFormulaireTitre && (
                                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                                  <span className="font-bold text-slate-700 dark:text-slate-200">Sous-formulaire : </span>
                                  {frm.sousFormulaireTitre}
                                  {frm.sousFormulaireColonnes && frm.sousFormulaireColonnes.length > 0 && (
                                    <span className="text-slate-500 dark:text-slate-400">
                                      {' '}({frm.sousFormulaireColonnes.map(c => c.label).join(' · ')})
                                    </span>
                                  )}
                                </div>
                              )}

                              {(frm.organesOrganigramme || frm.ptfLies || frm.ministeresInterministeriels) && (
                                <div className="text-[10px] text-slate-600 dark:text-slate-400 space-y-0.5 pt-1 border-t border-slate-200 dark:border-slate-800">
                                  {frm.organesOrganigramme && (
                                    <div><strong>Organes MEN :</strong> {frm.organesOrganigramme.join(' · ')}</div>
                                  )}
                                  {frm.ptfLies && (
                                    <div><strong>PTF :</strong> {frm.ptfLies.join(' · ')}</div>
                                  )}
                                  {frm.ministeresInterministeriels && (
                                    <div><strong>Interministériel :</strong> {frm.ministeresInterministeriels.join(' · ')}</div>
                                  )}
                                </div>
                              )}

                              {frm.champsDetailles && frm.champsDetailles.length > 0 && (
                                <details className="pt-1">
                                  <summary className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 cursor-pointer">
                                    Consulter le dictionnaire des {frm.champsDetailles.length} champs &amp; descriptions
                                  </summary>
                                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                                    {frm.champsDetailles.map((ch) => (
                                      <div key={ch.id} className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] space-y-0.5">
                                        <div className="font-bold text-slate-900 dark:text-white">{ch.label}</div>
                                        <div className="text-slate-600 dark:text-slate-300">{ch.description}</div>
                                        <div className="font-mono text-slate-500">{ch.regleValidation}</div>
                                      </div>
                                    ))}
                                  </div>
                                </details>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] pt-1">
                                <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                                  Accessibilité : {frm.accessibilite}
                                </span>
                                {frm.cleUniciteComposite && (
                                  <span className="font-mono text-slate-500 dark:text-slate-400">
                                    Clé MDM : {frm.cleUniciteComposite}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Vues VUE-Mxx-yyy */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <Layers className="w-4 h-4 text-blue-600" />
                          Vues Tabulaires & Consultation (VUE-Mxx-yyy)
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {activeSpec.vues.map((v, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-blue-600 text-xs">{v.id}</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">{v.titre}</span>
                              </div>
                              <div className="mt-1.5 text-[11px] text-slate-500">
                                <span className="font-bold text-slate-600 dark:text-slate-400">Colonnes : </span>
                                {v.colonnes.join(', ')}
                              </div>
                              <div className="mt-1 text-[11px] text-slate-500">
                                <span className="font-bold text-slate-600 dark:text-slate-400">Filtres : </span>
                                {v.filtres.join(', ')}
                              </div>
                              <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                                <span>Pagination : {v.pagination}</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Export Excel/CSV/PDF</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AXES 15 À 18 : DOCUMENTS, SYNC OFFLINE, SÉCURITÉ & TESTS */}
                  {(specAxeFilter === 'ALL' || specAxeFilter === 'TECH_SECURITE') && (
                    <div className="space-y-4">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                        Axes 15, 16, 17, 18 · Documents Scellés, Sync Offline, Sécurité Républicaine & Tests
                      </div>

                      {/* Documents DOC-Mxx-yyy */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-600" />
                          Modèles de Documents & Actes Officiels Scellés (DOC-Mxx-yyy)
                        </h5>
                        <div className="space-y-2">
                          {activeSpec.documents.map((doc, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-emerald-600 text-xs">{doc.id}</span>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">{doc.modele}</span>
                                </div>
                                <div className="mt-1 text-[11px] text-slate-500">
                                  Format : <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">{doc.format}</span> · Version : {doc.version} · Archivage : {doc.archivageLegal}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300">
                                  {doc.signatureElectronique ? 'Signature Électronique Certifiée' : 'Visa Manuel'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Interfaces & Offline First */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <Network className="w-4 h-4 text-blue-600" />
                          Interfaces, Événements & Synchronisation Décentralisée
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {activeSpec.interfaces.map((intf, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">{intf.nom}</span>
                                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 font-bold">{intf.type}</span>
                              </div>
                              <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
                                Contrat : <span className="font-mono">{intf.contrat}</span>
                              </div>
                              <div className="mt-1 text-[10px] text-slate-500">
                                Politiques : {intf.retryPolicy} (Timeout: {intf.timeoutMs}ms)
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Sécurité & Audit Républicain */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-3">
                        <h5 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                          <ShieldAlert className="w-4 h-4 text-rose-600" />
                          Exigences de Sécurité, Séparation des Tâches & Audit WORM
                        </h5>
                        {activeSpec.securite.map((sec, i) => (
                          <div key={i} className="p-3 rounded-xl bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-rose-900 dark:text-rose-300">
                                Classification : {sec.classificationDonnees}
                              </span>
                              <span className="font-mono text-[10px] text-rose-700 dark:text-rose-400 font-bold">
                                Rétention Légale : {sec.retentionLegaleAnnees} ans
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-700 dark:text-slate-300">
                              <span className="font-bold text-slate-900 dark:text-white">Séparation des tâches : </span>
                              {sec.separationTaches}
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400">
                              <span className="font-bold text-slate-800 dark:text-slate-200">Journal d'audit : </span>
                              {sec.logsTraitements}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Tests & Acceptation */}
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                        <h5 className="font-bold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          Scénarios de Qualification & Tests d'Acceptation (TST-Mxx-yyy)
                        </h5>
                        <div className="space-y-2">
                          {activeSpec.tests.map((tst, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-emerald-600 text-xs">{tst.id}</span>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">{tst.scenario}</span>
                                </div>
                                <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                                  Attendu : {tst.resultatAttendu} · Preuve : {tst.preuveExigee}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                                  Défauts tolérés : {tst.defautsToleres}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {(activeTab === 'OPERATIONS_SE' || activeTab === 'INDICATEURS_MULTI') && (
              <OperationsAnticipationConsole
                key={activeTab}
                currentUser={currentUser}
                activeModuleId={selectedModuleOverride}
                initialTab={activeTab === 'INDICATEURS_MULTI' ? 'INDICATEURS_ETENDUS' : 'ANTICIPATION'}
                onNavigateToModule={(modId, subId) => {
                  onClose();
                  onNavigateToModule?.(modId, subId);
                }}
              />
            )}

            {activeTab === 'PERFORMANCE_GLOBALE' && (
              <div className="space-y-4">
                <GlobalPerformanceIndexCard
                  currentUser={currentUser}
                  onNavigateToModule={(modId, subId) => {
                    onClose();
                    onNavigateToModule?.(modId, subId);
                  }}
                />
              </div>
            )}

            {activeTab === 'ALERTE_PREDICTIVE' && (
              <div className="space-y-4">
                <PredictiveAlertSystem
                  currentUser={currentUser}
                  onNavigateToModule={(modId, subId) => {
                    onClose();
                    onNavigateToModule?.(modId, subId);
                  }}
                />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
