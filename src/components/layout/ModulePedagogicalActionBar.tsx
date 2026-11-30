import React, { useState } from 'react';
import {
  Wrench,
  Globe2,
  Calculator,
  FileCheck2,
  FileDown,
  Sparkles,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  FileText,
  Loader2,
  Share2,
  Maximize2,
  Printer,
  Compass,
  Award,
  Table,
  Zap,
  Clock,
  BarChart3,
  Network,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { ActiveModuleId } from './Sidebar';
import { getToolsForModule, EDUCATION_STANDARDS_MEN } from '../../data/pedagogicalNationalLanguages';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../services/tableExportService';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';
import { OperationsAnticipationService } from '../../services/operationsAnticipationService';

interface ModulePedagogicalActionBarProps {
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  currentUser?: SIGEAUser;
  onOpenToolbox: (tab?: ContextualToolboxTab) => void;
}

type RibbonTab = 'HOME' | 'DATA_EXPORT' | 'TOOLS' | 'ANTICIPATION_SE' | 'INDICATORS_MULTI' | 'STANDARDS' | 'LANGUAGES' | 'CHANCELLERY';

export const ModulePedagogicalActionBar: React.FC<ModulePedagogicalActionBarProps> = ({
  activeModule,
  activeSubModule,
  currentUser,
  onOpenToolbox
}) => {
  const toolsSpec = getToolsForModule(activeModule);
  const { theme, currentThemeId } = useSahelianTheme();
  const isWindowMEN = currentThemeId === 'window-men';

  const [activeTab, setActiveTab] = useState<RibbonTab>('HOME');
  const [isRibbonCollapsed, setIsRibbonCollapsed] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleExportTableExcel = () => {
    const success = TableDataExportService.exportToExcel({
      filename: `SIGEA_${activeModule}_${new Date().toISOString().split('T')[0]}`,
      title: `État Administratif & Données de la Vue · ${toolsSpec.category}`,
      subtitle: `Module : ${activeModule} (${activeSubModule ? activeSubModule.replace(/_/g, ' ') : 'Général'})`,
      authorName: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Direction Centrale MEN',
      authorRole: currentUser?.role || 'Cadre Supérieur MEN'
    });
    if (success) {
      setExportNotice('Tableau exporté avec succès au format Microsoft Excel (.xlsx) !');
      setTimeout(() => setExportNotice(null), 4000);
    } else {
      setExportNotice('Aucun tableau de données détecté sur cette vue.');
      setTimeout(() => setExportNotice(null), 4000);
    }
  };

  const handleExportTableCsv = (delimiter: ';' | ',' = ';') => {
    const success = TableDataExportService.exportToCsv({
      filename: `SIGEA_${activeModule}_${new Date().toISOString().split('T')[0]}`,
      title: `État Administratif & Données de la Vue · ${toolsSpec.category}`,
      subtitle: `Module : ${activeModule} (${activeSubModule ? activeSubModule.replace(/_/g, ' ') : 'Général'})`,
      delimiter
    });
    if (success) {
      setExportNotice(`Tableau exporté avec succès en CSV (${delimiter === ';' ? 'Point-Virgule UEMOA/Excel' : 'Virgule Standard'}) !`);
      setTimeout(() => setExportNotice(null), 4000);
    } else {
      setExportNotice('Aucun tableau de données détecté sur cette vue.');
      setTimeout(() => setExportNotice(null), 4000);
    }
  };

  /**
   * Fonction d'exportation PDF contextuelle intelligente du module courant
   * Scrape et analyse le DOM actif du module (tableaux, indicateurs, KPIs, cartes)
   * et génère instantanément un document certifié aux normes MEN via MinisterialPdfExportService
   */
  const handleExportContextualPdf = (mode: 'AUTO_INSTANT' | 'LIVE_TABLE' | 'MODULE_DOSSIER' | 'STANDARDS_DOSSIER' = 'AUTO_INSTANT') => {
    setIsExporting(true);

    try {
      const friendlyModuleName = activeModule.replace(/_/g, ' ');
      const friendlySubModuleName = activeSubModule ? activeSubModule.replace(/_/g, ' ') : 'Vue Principale';
      const timestampStr = new Date().toISOString().split('T')[0];
      const main =
        document.querySelector('#active-module-viewport') ||
        document.querySelector('main') ||
        document.body;

      // 1. Détection des métriques / indicateurs affichés à l'écran
      const detectedMetrics: { label: string; value: string | number; sublabel?: string }[] = [];
      const metricCards = main.querySelectorAll('[class*="rounded-2xl"], [class*="rounded-xl"], [class*="p-4"]');

      metricCards.forEach(card => {
        if (detectedMetrics.length >= 6) return;
        const numEl = card.querySelector('[class*="text-2xl"], [class*="text-3xl"], [class*="text-xl"], [class*="font-black"], [class*="font-mono"]');
        const labelEl = card.querySelector('[class*="text-xs"], [class*="text-sm"], [class*="text-slate-500"], [class*="text-slate-400"]');
        if (numEl && labelEl) {
          const val = numEl.textContent?.trim() || '';
          const lbl = labelEl.textContent?.trim() || '';
          if (val.length > 0 && val.length <= 18 && lbl.length > 2 && lbl.length <= 40) {
            if (!detectedMetrics.some(m => m.label === lbl)) {
              detectedMetrics.push({ label: lbl, value: val });
            }
          }
        }
      });

      // Ratios et indicateurs de repli si aucun KPI n'est présent
      if (detectedMetrics.length === 0) {
        detectedMetrics.push(
          { label: 'Outils Métier', value: toolsSpec.quickTools.length, sublabel: 'Opérationnels' },
          { label: 'Statut Légal', value: 'Homologué', sublabel: 'CCT V5.0' },
          { label: 'Couverture Territoire', value: '8 DRENs', sublabel: 'National' },
          { label: 'Horodatage WORM', value: 'SHA-256', sublabel: 'Loi 2017-28' }
        );
      }

      // 2. Détection des tableaux HTML de la vue active
      const tables = main.querySelectorAll('table');
      let primaryTable: HTMLTableElement | null = null;
      let extractedColumns: { header: string; key: string; width?: number; align?: 'left' | 'center' | 'right' }[] = [];
      let extractedRows: Record<string, any>[] = [];

      for (let i = 0; i < tables.length; i++) {
        const tbl = tables[i];
        const ths = tbl.querySelectorAll('thead th, tr:first-child th');
        const trs = tbl.querySelectorAll('tbody tr, tr:not(:first-child)');
        if (ths.length > 0 && trs.length > 0) {
          primaryTable = tbl;

          ths.forEach((th, idx) => {
            const headerText = th.textContent?.trim() || `Colonne ${idx + 1}`;
            if (headerText.toLowerCase() !== 'actions' && headerText !== '...' && headerText !== '⚙️') {
              extractedColumns.push({
                header: headerText.slice(0, 32),
                key: `col_${idx}`,
                align: 'left'
              });
            }
          });

          trs.forEach(tr => {
            const cells = tr.querySelectorAll('td, th');
            if (cells.length > 0) {
              const row: Record<string, any> = {};
              let hasText = false;
              cells.forEach((cell, idx) => {
                if (extractedColumns[idx]) {
                  const text = cell.textContent?.trim().replace(/\s+/g, ' ') || '';
                  row[extractedColumns[idx].key] = text.slice(0, 100);
                  if (text) hasText = true;
                }
              });
              if (hasText) extractedRows.push(row);
            }
          });
          break; // Utiliser le tableau principal
        }
      }

      // MODE NORMES & RATIOS
      if (mode === 'STANDARDS_DOSSIER') {
        MinisterialPdfExportService.exportTableToPdf({
          title: 'Référentiel des Normes Pédagogiques & Ratios CCT V5.0',
          subtitle: `Normes Officielles de Supervision & Directives Didactiques · Module ${activeModule}`,
          category: 'DIRECTIVES RÉGLEMENTAIRES MEN NIGER - LOI 98-12',
          legalBase: 'Cahier des Clauses Techniques Particulières (CCT V5.0) & Standards UNESCO',
          themeColor: 'OCRE',
          authorName: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Inspection Générale de l’Éducation (IGE)',
          authorRole: currentUser?.role || 'IGE / Secrétariat Général',
          columns: [
            { header: 'CODE', key: 'code', width: 1.2 },
            { header: 'NORME PÉDAGOGIQUE', key: 'label', width: 2.6 },
            { header: 'RATIO CIBLE', key: 'targetRatio', align: 'center', width: 1.3, format: (v, r) => `${v} ${r.unit}` },
            { header: 'SEUIL CRITIQUE', key: 'criticalThreshold', align: 'center', width: 1.3, format: (v, r) => `${v} ${r.unit}` },
            { header: 'BASE RÉGLEMENTAIRE', key: 'legalReference', width: 2.3 }
          ],
          data: EDUCATION_STANDARDS_MEN,
          metrics: [
            { label: 'Normes Officielles', value: EDUCATION_STANDARDS_MEN.length },
            { label: 'Ratio STR Cible', value: '40:1', sublabel: 'Norme UNESCO' },
            { label: 'Zéro Paillote', value: '100%', sublabel: 'Directive Présidentielle' },
            { label: 'Langues Nationales', value: '5 Langues', sublabel: 'Hausa, Zarma, Fulfulde, Tamajaq' }
          ],
          notes: [
            'Document normatif souverain émis par le Ministère de l’Éducation Nationale, de l’Alphabétisation et de la Promotion des Langues Nationales.',
            'Obligation de stricte conformité pour l’ensemble des directions centrales, 8 DREN, inspections d’enseignement et chefs d’établissement.',
            'Empreinte d’intégrité WORM certifiée conforme à la Loi 2017-28 relative aux transactions électroniques.'
          ],
          includeSeal: true,
          includeSignature: true,
          signataireTitre: 'Le Secrétaire Général du Ministère',
          signataireAutorite: 'Dr. Boubacar HASSANE',
          filename: `SIGEA_NORMES_CCT_V5_${timestampStr}`
        });

        setExportNotice('Dossier officiel des normes CCT V5.0 exporté en PDF certifié avec Sceau d’État !');
        setTimeout(() => setExportNotice(null), 4000);
        return;
      }

      // CAS A : UN TABLEAU EST PRÉSENT DANS LA VUE (Mode AUTO_INSTANT ou LIVE_TABLE)
      if (extractedRows.length > 0 && mode !== 'MODULE_DOSSIER') {
        const tableTitle = primaryTable?.querySelector('caption')?.textContent?.trim()
          || primaryTable?.closest('section, div')?.querySelector('h2, h3, h4')?.textContent?.trim()
          || `Données Extraites · ${toolsSpec.category}`;

        MinisterialPdfExportService.exportTableToPdf({
          title: `Extraction des Données du Module · ${friendlyModuleName}`,
          subtitle: `${tableTitle} · Sous-module : ${friendlySubModuleName} · Année Scolaire 2026-2027`,
          category: 'EXTRACTION OFFICIELLE REGISTRE WORM - CHANCELLERIE MEN',
          referenceCode: `SIGEA-EXT/${activeModule}/${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          legalBase: toolsSpec.regulatoryReferences.join(' · ') || 'Loi N° 98-12 d’Orientation du Système Éducatif & Décret N° 2021-349/PRN',
          columns: extractedColumns,
          data: extractedRows,
          metrics: detectedMetrics,
          themeColor: 'EMERAUDE',
          authorName: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Direction Centrale du Ministère',
          authorRole: currentUser?.role || 'Cadre Supérieur MEN',
          authorStructure: 'Secrétariat Général · SIGEA-MEN Niger',
          includeSeal: true,
          includeSignature: true,
          signataireTitre: 'Le Secrétaire Général du Ministère',
          signataireAutorite: 'Dr. Boubacar HASSANE',
          filename: `EXTRACTION_${activeModule}_${extractedRows.length}_LIGNES_${timestampStr}`
        });

        setExportNotice(`Extraction réussie : ${extractedRows.length} lignes du module « ${friendlyModuleName} » exportées en PDF certifié MEN !`);
        setTimeout(() => setExportNotice(null), 4000);
        return;
      }

      // CAS B : AUCUN TABLEAU HTML DÉTECTÉ OU MODE DOSSIER MINISTÉRIEL
      // Extraction des textes / descriptions affichés dans la vue
      const detectedParagraphs: string[] = [];
      const textCards = main.querySelectorAll('p');
      textCards.forEach(p => {
        const text = p.textContent?.trim() || '';
        if (text.length > 25 && text.length < 350 && detectedParagraphs.length < 5) {
          if (!detectedParagraphs.includes(text)) {
            detectedParagraphs.push(text);
          }
        }
      });

      if (detectedParagraphs.length === 0) {
        detectedParagraphs.push(toolsSpec.pedagogicalFocus);
        detectedParagraphs.push('Le Système Intégré de Gestion de l’Éducation et des Apprentissages (SIGEA-MEN) applique la doctrine républicaine d’harmonisation administrative, d’équité territoriale et de bilinguisme didactique.');
      }

      MinisterialPdfExportService.exportReportToPdf({
        title: `Rapport Contextuel d’Extraction · ${toolsSpec.category}`,
        subtitle: `Module : ${friendlyModuleName} · Sous-module : ${friendlySubModuleName} · Année Scolaire 2026-2027`,
        category: 'EXTRACTION OFFICIELLE REGISTRE WORM - CHANCELLERIE MEN',
        referenceCode: `SIGEA-EXT/${activeModule}/${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        legalBase: toolsSpec.regulatoryReferences.join(' · ') || 'Loi N° 98-12 d’Orientation du Système Éducatif & Décret N° 2021-349/PRN',
        authorName: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Cabinet du Ministre',
        authorRole: currentUser?.role || 'Autorité MEN',
        authorStructure: 'Secrétariat Général · SIGEA-MEN Niger',
        metrics: detectedMetrics,
        sections: [
          {
            title: '1. Données Actives & Synthèse de la Vue Opérationnelle',
            description: `État instantané extrait de la vue « ${friendlySubModuleName} » du module ${friendlyModuleName}.`,
            paragraphs: detectedParagraphs
          },
          {
            title: '2. Catalogue des Outils Métier & Procédures Homologuées',
            description: 'Spécifications techniques et réglementaires associées au module opérationnel.',
            columns: [
              { header: 'OUTIL / PROCÉDURE', key: 'label', width: 2.4 },
              { header: 'TYPE', key: 'actionType', width: 1.2 },
              { header: 'QUALIFICATION', key: 'badge', width: 1.2 },
              { header: 'DESCRIPTION OPÉRATIONNELLE', key: 'description', width: 3.2 }
            ],
            data: toolsSpec.quickTools.map(t => ({
              label: t.label,
              actionType: t.actionType,
              badge: t.badge || 'Homologué',
              description: t.description
            }))
          },
          {
            title: '3. Dispositions Légales et Textes de Chancellerie Applicables',
            paragraphs: [
              `Références réglementaires : ${toolsSpec.regulatoryReferences.join(', ')}.`,
              'En application de la Loi N° 98-12 d’Orientation du Système Éducatif Nigérien et de la Loi 2017-28 relative aux transactions électroniques, ce document certifié fait foi auprès de toutes les institutions républicaines et partenaires techniques et financiers (PTF).'
            ]
          }
        ],
        recommendations: [
          'Veiller à la synchronisation quotidienne des données locales avec la base centrale MDM de Niamey.',
          'Assurer la traçabilité continue des validations hiérarchiques conformément au circuit d’approbation en vigueur.',
          'Mobiliser le lexique didactique en langues nationales pour renforcer l’appropriation communautaire.'
        ],
        notes: [
          'Document officiel certifié généré par le Système Intégré SIGEA-MEN Niger.',
          'Revêtu du Sceau Officiel de l’État et de la signature par délégation ministérielle.',
          'Horodatage cryptographique SHA-256 infalsifiable conforme aux normes de chancellerie républicaine.'
        ],
        includeSeal: true,
        includeSignature: true,
        signataireAutorite: 'Dr. Boubacar HASSANE',
        signataireTitre: 'Le Secrétaire Général du Ministère',
        filename: `EXTRACTION_CONTEXTUELLE_${activeModule}_${timestampStr}`
      });

      setExportNotice(`Synthèse contextuelle du module « ${friendlyModuleName} » extraite et exportée en PDF certifié MEN !`);
      setTimeout(() => setExportNotice(null), 4000);
    } catch (err) {
      console.error('Erreur exportation PDF contextuelle:', err);
      setExportNotice('Erreur lors de l’extraction et de la génération du document PDF.');
      setTimeout(() => setExportNotice(null), 4000);
    } finally {
      setIsExporting(false);
    }
  };

  // Rétrocompatibilité
  const handleExportCertifiedPdf = (mode: 'MODULE_SYNTHESIS' | 'TABLE_DATA' | 'STANDARDS_DOSSIER' = 'MODULE_SYNTHESIS') => {
    if (mode === 'TABLE_DATA') {
      handleExportContextualPdf('LIVE_TABLE');
    } else if (mode === 'STANDARDS_DOSSIER') {
      handleExportContextualPdf('STANDARDS_DOSSIER');
    } else {
      handleExportContextualPdf('AUTO_INSTANT');
    }
  };

  return (
    <div className="mb-1.5 space-y-1 select-none w-full max-w-full overflow-hidden">
      {/* Toast de confirmation d'action */}
      {exportNotice && (
        <div className="p-2 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 rounded-lg text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2 shadow-2xs animate-in fade-in duration-200 max-w-full">
          <span className="flex items-center gap-2 min-w-0 truncate">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{exportNotice}</span>
          </span>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono whitespace-nowrap shrink-0">
            CERTIFICATION WORM 50 ANS
          </span>
        </div>
      )}

      {/* CONTENEUR COMPACT DU RUBAN OUTILS & EXPORTS */}
      <div className="windowmen-ribbon rounded-xl border border-slate-300 dark:border-slate-700 shadow-2xs overflow-hidden w-full max-w-full">
        {/* 1. Barre Supérieure Compacte : Onglets + Exports Rapides + Toggle Ruban */}
        <div className="px-2.5 py-1 bg-slate-100/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-2 flex-wrap min-w-0 max-w-full">
          {/* Gauche : Cadrage contextuel concis */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 whitespace-nowrap shrink-0">
              {toolsSpec.category}
            </span>
            <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate hidden lg:inline max-w-[420px]">
              {toolsSpec.pedagogicalFocus}
            </span>
          </div>

          {/* Droite : Exports 1-clic & Déploiement du Ruban */}
          <div className="flex items-center flex-wrap gap-1.5 max-w-full">
            <button
              type="button"
              onClick={handleExportTableExcel}
              className="px-2 py-0.5 rounded bg-white dark:bg-slate-700 hover:bg-emerald-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-[#107C41] dark:text-emerald-300 font-bold text-[10.5px] transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              title="Export Rapide Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Excel</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportTableCsv(';')}
              className="px-2 py-0.5 rounded bg-white dark:bg-slate-700 hover:bg-amber-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-amber-800 dark:text-amber-300 font-bold text-[10.5px] transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              title="Export Rapide CSV UEMOA (.csv)"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportContextualPdf('AUTO_INSTANT')}
              disabled={isExporting}
              className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10.5px] transition-all flex items-center gap-1 shadow-2xs cursor-pointer disabled:opacity-50 active:scale-95 whitespace-nowrap shrink-0"
              title="Extraire instantanément les données du module courant en PDF certifié (Tableaux + Métriques)"
            >
              {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : <FileDown className="w-3.5 h-3.5 shrink-0" />}
              <span>Export PDF</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenToolbox('SPECIFICATIONS')}
              className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              title="Consulter et exporter la fiche de spécification détaillée en 18 axes de ce module"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Spéc. 18 Axes</span>
            </button>

            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-slate-600 mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setIsRibbonCollapsed(!isRibbonCollapsed)}
              className="px-2 py-0.5 rounded bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-1 text-[10.5px] font-bold whitespace-nowrap shrink-0"
              title={isRibbonCollapsed ? "Développer le ruban complet d'outils et de normes" : "Réduire le ruban pour libérer de l'espace"}
            >
              <span>{isRibbonCollapsed ? 'Ruban Outils' : 'Réduire'}</span>
              {isRibbonCollapsed ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
            </button>
          </div>
        </div>

        {/* 2. Onglets du Ruban (affichés uniquement quand le ruban est déplié pour éliminer l'espace inutile) */}
        {!isRibbonCollapsed && (
          <div className="flex flex-wrap items-center gap-1 px-2 py-1 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 max-w-full">
          <button
            type="button"
            onClick={() => { setActiveTab('HOME'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'HOME' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Accueil &amp; Synthèse
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('DATA_EXPORT'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'DATA_EXPORT' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Données &amp; Exportation
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('TOOLS'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'TOOLS' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Outils Métier ({toolsSpec.quickTools.length})
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('ANTICIPATION_SE'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'ANTICIPATION_SE' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Anticipation &amp; S&amp;E
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('INDICATORS_MULTI'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'INDICATORS_MULTI' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Indicateurs 5 Niveaux
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('STANDARDS'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'STANDARDS' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Normes &amp; Ratios CCT
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('LANGUAGES'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'LANGUAGES' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Langues Nationales
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('CHANCELLERY'); if (isRibbonCollapsed) setIsRibbonCollapsed(false); }}
            className={`windowmen-ribbon-tab whitespace-nowrap shrink-0 ${activeTab === 'CHANCELLERY' && !isRibbonCollapsed ? 'active' : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'}`}
          >
            Actes &amp; Chancellerie
          </button>
        </div>
        )}

        {/* 3. Zone de Commandes Groupées Dynamiques (Masquable via chevron) */}
        {!isRibbonCollapsed && (
          <div className="p-1.5 bg-white dark:bg-slate-800 flex flex-wrap items-stretch gap-1.5 min-h-[58px]">
            {/* ONGLET 1 : ACCUEIL & SYNTHÈSE */}
            {activeTab === 'HOME' && (
              <>
                {/* Groupe 1 : Extraction Contextuelle & Synthèse */}
                <div className="windowmen-group">
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => handleExportContextualPdf('AUTO_INSTANT')}
                      disabled={isExporting}
                      className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-60 active:scale-95"
                      title="Extraire instantanément les données du module courant en document PDF certifié aux normes MEN"
                    >
                      {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-200" />}
                      <div className="flex flex-col text-left leading-tight">
                        <span>Extraire Données Module (PDF)</span>
                        <span className="text-[9px] font-normal text-rose-100">1-Clic Instantané · WORM</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportContextualPdf('MODULE_DOSSIER')}
                      disabled={isExporting}
                      className="px-2 py-1 rounded bg-[#0F6CBD] hover:bg-[#115EA3] text-white text-xs font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer disabled:opacity-60"
                      title="Générer le rapport officiel de synthèse ministérielle (WORM SHA-256)"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Rapport Officiel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenToolbox('MODULE_TOOLS')}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Boîte à outils métier"
                    >
                      <Wrench className="w-3.5 h-3.5 text-amber-600" />
                      <span>Boîte à Outils</span>
                    </button>
                  </div>
                  <div className="windowmen-group-label">Extraction Contextuelle & Pilotage</div>
                </div>

                {/* Groupe 2 : Cadrage Pédagogique Républicain */}
                <div className="windowmen-group flex-1 min-w-[200px]">
                  <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium line-clamp-2 leading-tight">
                    {toolsSpec.pedagogicalFocus}
                  </div>
                  <div className="windowmen-group-label">Cadrage Pédagogique MEN</div>
                </div>

                {/* Groupe 3 : Intégrité Républicaine */}
                <div className="windowmen-group shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-1 rounded border border-emerald-200 dark:border-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WORM SHA-256</span>
                    </div>
                    <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400">
                      Loi 98-12
                    </span>
                  </div>
                  <div className="windowmen-group-label">Conformité Juridique</div>
                </div>
              </>
            )}

            {/* ONGLET 2 : DONNÉES & EXPORTATION */}
            {activeTab === 'DATA_EXPORT' && (
              <>
                {/* Groupe Excel & Tableurs */}
                <div className="windowmen-group">
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={handleExportTableExcel}
                      className="px-2.5 py-1 rounded bg-[#107C41] hover:bg-[#0D6535] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      title="Exporter les données du tableau affiché en classeur Microsoft Excel"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Classeur Excel (.xlsx)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportTableCsv(';')}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Exporter en CSV UEMOA (Point-virgule avec UTF-8 BOM)"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      <span>CSV UEMOA (;)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportTableCsv(',')}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Exporter en CSV Standard (Virgule)"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>CSV Standard (,)</span>
                    </button>
                  </div>
                  <div className="windowmen-group-label">Tableurs & Formats Ouverts</div>
                </div>

                {/* Groupe PDF Certifié Tableaux & Extraction Contextuelle */}
                <div className="windowmen-group">
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => handleExportContextualPdf('AUTO_INSTANT')}
                      disabled={isExporting}
                      className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-60 active:scale-95"
                      title="Extraction automatique intelligente : capture les tableaux, métriques et données de la vue active en PDF certifié MEN"
                    >
                      {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
                      <span>Extraction Vue en PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportContextualPdf('LIVE_TABLE')}
                      disabled={isExporting}
                      className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-60"
                      title="Extraire le tableau actuel en document PDF certifié avec en-tête républicain"
                    >
                      <Table className="w-3.5 h-3.5" />
                      <span>Tableau en PDF</span>
                    </button>

                    <GlobalTableExportButton
                      variant="compact"
                      filename={`SIGEA_${activeModule}_TABLEAU_${new Date().toISOString().split('T')[0]}`}
                      title={`État Récapitulatif Administratif · ${toolsSpec.category}`}
                      subtitle={`Module SIGEA-MEN : ${activeModule} (${activeSubModule || 'Principal'})`}
                    />
                  </div>
                  <div className="windowmen-group-label">Extractions Officielles WORM</div>
                </div>
              </>
            )}

            {/* ONGLET 3 : OUTILS MÉTIER */}
            {activeTab === 'TOOLS' && (
              <>
                <div className="windowmen-group flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onOpenToolbox('MODULE_TOOLS')}
                      className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Catalogue Complet ({toolsSpec.quickTools.length})</span>
                    </button>

                    {toolsSpec.quickTools.slice(0, 3).map((tool, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onOpenToolbox('MODULE_TOOLS')}
                        className="px-2 py-1 rounded bg-slate-100 hover:bg-amber-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[11px] font-medium transition flex items-center gap-1 cursor-pointer truncate max-w-[180px]"
                        title={tool.description}
                      >
                        <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                        <span className="truncate">{tool.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="windowmen-group-label">Procédures & Outils Contextuels</div>
                </div>
              </>
            )}

            {/* ONGLET 3B : ANTICIPATION, INTER-DIRECTIONS & SUIVI-ÉVALUATION */}
            {activeTab === 'ANTICIPATION_SE' && (() => {
              const ctx = OperationsAnticipationService.getModuleContextSummary(activeModule);
              const avgExec = Math.round(
                ctx.meOperations.reduce((sum, op) => sum + op.tauxExecutionPct, 0) / Math.max(1, ctx.meOperations.length)
              );
              return (
                <>
                  <div className="windowmen-group shrink-0">
                    <div className="flex items-center gap-1.5 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenToolbox('OPERATIONS_SE')}
                        className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
                      >
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>Console Anticipation &amp; S&amp;E ({ctx.activities.length} tâches)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenToolbox('OPERATIONS_SE')}
                        className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 text-xs font-semibold transition flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Network className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <span>Inter-Directions ({ctx.interDirectionRequests.length}) &amp; Interministériel ({ctx.interministerialOps.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenToolbox('PERFORMANCE_GLOBALE')}
                        className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                        <span>Performance Globale</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenToolbox('ALERTE_PREDICTIVE')}
                        className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Alerte Prédictive</span>
                      </button>
                    </div>
                    <div className="windowmen-group-label">Anticipation Tâches, Analytique Transversale &amp; Flux Inter-Acteurs</div>
                  </div>

                  <div className="windowmen-group shrink-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          OperationsAnticipationService.exportOperationsMEPdf(currentUser);
                          setExportNotice('Matrice de Suivi-Évaluation exportée en PDF certifié MEN.');
                          setTimeout(() => setExportNotice(null), 4000);
                        }}
                        className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <FileDown className="w-3.5 h-3.5 shrink-0" />
                        <span>Bilan S&amp;E (PDF)</span>
                      </button>
                      <span className="text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 tabular-nums whitespace-nowrap shrink-0">
                        Exécution moy. {avgExec}%
                      </span>
                    </div>
                    <div className="windowmen-group-label">Suivi &amp; Évaluation des Opérations</div>
                  </div>
                </>
              );
            })()}

            {/* ONGLET 3C : INDICATEURS STATISTIQUES MULTI-NIVEAUX */}
            {activeTab === 'INDICATORS_MULTI' && (() => {
              const ctx = OperationsAnticipationService.getModuleContextSummary(activeModule);
              const allInds = OperationsAnticipationService.getExtendedIndicators();
              return (
                <>
                  <div className="windowmen-group">
                    <div className="flex items-center gap-1.5 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenToolbox('INDICATEURS_MULTI')}
                        className="px-2.5 py-1 rounded bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>Explorer les {allInds.length} Indicateurs (5 Niveaux)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          OperationsAnticipationService.exportExtendedIndicatorsExcel();
                          setExportNotice('Répertoire statistique 5 niveaux exporté en Excel (.xlsx).');
                          setTimeout(() => setExportNotice(null), 4000);
                        }}
                        className="px-2 py-1 rounded bg-[#107C41] hover:bg-[#0D6535] text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Exporter Indicateurs (.xlsx)</span>
                      </button>
                    </div>
                    <div className="windowmen-group-label">Anticipation des Besoins Statistiques</div>
                  </div>

                  <div className="windowmen-group shrink-0">
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Couverture :</span>
                      <span className="font-mono font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-700">
                        Cabinet → Villages ({ctx.extendedIndicators.length} liés)
                      </span>
                    </div>
                    <div className="windowmen-group-label">Chaîne Statistique Nationale</div>
                  </div>
                </>
              );
            })()}

            {/* ONGLET 4 : NORMES & RATIOS CCT */}
            {activeTab === 'STANDARDS' && (
              <>
                <div className="windowmen-group">
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenToolbox('STANDARDS')}
                      className="px-2.5 py-1 rounded bg-[#0F6CBD] hover:bg-[#115EA3] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      title="Calculateur instantané de conformité aux ratios scolaires"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Calculateur de Conformité</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportCertifiedPdf('STANDARDS_DOSSIER')}
                      disabled={isExporting}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Exporter le recueil complet des normes CCT V5.0 en PDF certifié"
                    >
                      <FileDown className="w-3.5 h-3.5 text-blue-600" />
                      <span>Recueil Normes CCT (PDF)</span>
                    </button>
                  </div>
                  <div className="windowmen-group-label">Supervision & Ratios UNESCO</div>
                </div>

                <div className="windowmen-group shrink-0">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Ratio STR :</span>
                    <span className="font-mono font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 px-1 rounded">40:1 Cible</span>
                    <span className="font-mono font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-200 px-1 rounded">&gt;60 Critique</span>
                  </div>
                  <div className="windowmen-group-label">Seuils Réglementaires</div>
                </div>
              </>
            )}

            {/* ONGLET 5 : LANGUES NATIONALES */}
            {activeTab === 'LANGUAGES' && (
              <>
                <div className="windowmen-group">
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenToolbox('GLOSSARY')}
                      className="px-2.5 py-1 rounded bg-[#0D8738] hover:bg-[#0A6E2D] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      title="Ouvrir le lexique didactique bilingue officiel"
                    >
                      <Globe2 className="w-3.5 h-3.5" />
                      <span>Lexique Bilingue Officiel</span>
                    </button>
                  </div>
                  <div className="windowmen-group-label">Promotion des Langues</div>
                </div>

                <div className="windowmen-group flex-1">
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 font-bold text-amber-900 dark:text-amber-200">🇳🇪 Hausa</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 font-bold text-emerald-900 dark:text-emerald-200">🇳🇪 Zarma</span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 font-bold text-blue-900 dark:text-blue-200">🇳🇪 Fulfulde</span>
                    <span className="px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800 font-bold text-purple-900 dark:text-purple-200">🇳🇪 Tamajaq</span>
                  </div>
                  <div className="windowmen-group-label">Langues Enseignées</div>
                </div>
              </>
            )}

            {/* ONGLET 6 : CHANCELLERIE & ACTES */}
            {activeTab === 'CHANCELLERY' && (
              <>
                <div className="windowmen-group">
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenToolbox('DOCUMENT_GENERATOR')}
                      className="px-2.5 py-1 rounded bg-[#0F6CBD] hover:bg-[#115EA3] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      title="Générateur officiel d'actes réglementaires avec cachet sec et QR Code"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      <span>Générateur d'Actes & Attestations</span>
                    </button>
                  </div>
                  <div className="windowmen-group-label">Actes Régaliens & Sceau d'État</div>
                </div>

                <div className="windowmen-group shrink-0">
                  <div className="flex items-center gap-2 text-[10px] text-slate-700 dark:text-slate-300">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>Loi 2017-28 & Décret 2021-349/PRN</span>
                  </div>
                  <div className="windowmen-group-label">Autorité Républicaine</div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
