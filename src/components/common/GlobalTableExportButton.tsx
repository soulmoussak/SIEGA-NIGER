import React, { useState, useRef, useEffect } from 'react';
import {
  FileSpreadsheet,
  Download,
  FileText,
  ChevronDown,
  Copy,
  Check,
  CheckCircle2,
  Table as TableIcon,
  Sparkles,
  Layers,
  Printer
} from 'lucide-react';
import { TableDataExportService, TableExportColumn } from '../../services/tableExportService';
import { useSahelianTheme } from '../../context/ThemeContext';

export interface GlobalTableExportButtonProps {
  /** Données brutes optionnelles (sinon extrait automatiquement depuis le tableau HTML visible) */
  data?: Record<string, any>[];
  /** Colonnes d'exportation optionnelles */
  columns?: TableExportColumn[];
  /** Nom du fichier sans extension */
  filename?: string;
  /** Titre officiel du document */
  title?: string;
  /** Sous-titre ou contexte */
  subtitle?: string;
  /** Sélecteur CSS du tableau cible (par défaut: tableau principal visible) */
  tableSelector?: string;
  /** Libellé du bouton principal */
  label?: string;
  /** Style visuel du composant */
  variant?: 'full' | 'compact' | 'dropdown' | 'icon-only';
  /** Classes CSS supplémentaires */
  className?: string;
  /** Déclenché après un export réussi */
  onExportSuccess?: (format: 'CSV' | 'EXCEL' | 'CLIPBOARD') => void;
}

export const GlobalTableExportButton: React.FC<GlobalTableExportButtonProps> = ({
  data,
  columns,
  filename,
  title,
  subtitle,
  tableSelector,
  label = 'Exporter les Données',
  variant = 'full',
  className = '',
  onExportSuccess
}) => {
  const { theme } = useSahelianTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fermer le menu au clic à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getTargetTable = (): HTMLTableElement | null => {
    if (tableSelector && typeof document !== 'undefined') {
      const el = document.querySelector(tableSelector);
      if (el instanceof HTMLTableElement) return el;
      if (el) {
        const nested = el.querySelector('table');
        if (nested) return nested;
      }
    }
    return TableDataExportService.findActiveTable();
  };

  const handleExportExcel = () => {
    setIsOpen(false);
    const table = !data || data.length === 0 ? getTargetTable() : null;

    const success = TableDataExportService.exportToExcel({
      filename: filename || `SIGEA_EXPORT_${new Date().toISOString().split('T')[0]}`,
      title: title || 'État Récapitulatif Administratif & Scolaire',
      subtitle: subtitle || 'Extraction Officielle SIGEA-MEN Niger pour Rapports Hors-Ligne',
      data,
      columns,
      tableElement: table,
      includeMetadata: true
    });

    if (success) {
      setToastMessage('Données exportées avec succès vers Microsoft Excel (.xlsx) !');
      onExportSuccess?.('EXCEL');
      setTimeout(() => setToastMessage(null), 3500);
    } else {
      setToastMessage('Aucun tableau de données exploitable détecté sur cette vue.');
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const handleExportCsv = (delimiter: ';' | ',' = ';') => {
    setIsOpen(false);
    const table = !data || data.length === 0 ? getTargetTable() : null;

    const success = TableDataExportService.exportToCsv({
      filename: filename || `SIGEA_EXPORT_${new Date().toISOString().split('T')[0]}`,
      title: title || 'État Récapitulatif Administratif & Scolaire',
      subtitle: subtitle || 'Extraction Officielle SIGEA-MEN Niger pour Rapports Hors-Ligne',
      data,
      columns,
      tableElement: table,
      delimiter,
      includeMetadata: true
    });

    if (success) {
      const formatLabel = delimiter === ';' ? 'CSV (Point-Virgule UEMOA/Excel)' : 'CSV (Standard Virgule)';
      setToastMessage(`Données exportées avec succès au format ${formatLabel} !`);
      onExportSuccess?.('CSV');
      setTimeout(() => setToastMessage(null), 3500);
    } else {
      setToastMessage('Aucun tableau de données exploitable détecté sur cette vue.');
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const handleCopyClipboard = async () => {
    setIsOpen(false);
    const table = !data || data.length === 0 ? getTargetTable() : null;

    const success = await TableDataExportService.copyTableToClipboard({
      data,
      columns,
      tableElement: table
    });

    if (success) {
      setIsCopied(true);
      setToastMessage('Tableau copié au presse-papiers (prêt à coller dans Excel / Google Sheets) !');
      onExportSuccess?.('CLIPBOARD');
      setTimeout(() => {
        setIsCopied(false);
        setToastMessage(null), 3500;
      }, 3000);
    } else {
      setToastMessage('Impossible de copier les données tabulaires.');
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      {/* Toast contextuel de feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-white text-slate-900 px-4 py-3 rounded-xl shadow-2xl border-2 border-emerald-600 flex items-center gap-2.5 animate-in fade-in duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-xs font-bold text-slate-900">{toastMessage}</span>
        </div>
      )}

      {/* BOUTON PRINCIPAL */}
      {variant === 'icon-only' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          title="Exporter le tableau vers Excel ou CSV"
          className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-[#ECFDF5] dark:hover:bg-slate-700 text-[#064E3B] dark:text-emerald-300 transition-all shadow-2xs cursor-pointer active:scale-95 shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
        </button>
      ) : variant === 'compact' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          title="Exporter vers Excel ou CSV"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-[#A7F3D0] dark:border-emerald-700 bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-emerald-950/70 dark:hover:bg-emerald-900 text-[#064E3B] dark:text-emerald-200 transition-all shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400" />
          <span>Excel / CSV</span>
          <ChevronDown className="w-3 h-3 text-[#064E3B] dark:text-emerald-300" />
        </button>
      ) : (
        <div className="inline-flex rounded-lg shadow-xs shrink-0">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-l-lg bg-[#15803D] hover:bg-[#166534] text-white border border-emerald-300/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Exporter directement ce tableau dans Microsoft Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-100" />
            <span>{label}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="px-2 rounded-r-lg bg-[#064E3B] hover:bg-[#022C22] text-white border border-l-0 border-emerald-300/40 transition-colors cursor-pointer shrink-0"
            title="Options d'exportation CSV et Tableur"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* MENU DÉROULANT DES FORMATS D'EXPORTATION */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 z-50 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-1.5 space-y-1 animate-in fade-in duration-100 text-xs">
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between font-bold text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              Formats Hors-Ligne MEN
            </span>
            <span className="font-mono text-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-1 rounded">
              Zéro Papier
            </span>
          </div>

          {/* Option Excel */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold flex items-start gap-2.5 transition-colors cursor-pointer"
          >
            <div className="w-6 h-6 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
              <FileSpreadsheet className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-bold flex items-center gap-1.5 text-emerald-900 dark:text-emerald-300">
                Classeur Excel (.xlsx)
                <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-200/60 dark:bg-emerald-900 font-mono">
                  Recommandé
                </span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                Multi-colonnes auto-ajustées, prêt pour Microsoft Excel & LibreOffice Calc
              </div>
            </div>
          </button>

          {/* Option CSV Point-Virgule */}
          <button
            type="button"
            onClick={() => handleExportCsv(';')}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-amber-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold flex items-start gap-2.5 transition-colors cursor-pointer"
          >
            <div className="w-6 h-6 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-bold text-amber-900 dark:text-amber-300">
                Fichier CSV (.csv · Point-Virgule)
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                Standard UEMOA & francophone avec UTF-8 BOM (aucun problème d'accents)
              </div>
            </div>
          </button>

          {/* Option CSV Virgule Standard International */}
          <button
            type="button"
            onClick={() => handleExportCsv(',')}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold flex items-start gap-2.5 transition-colors cursor-pointer"
          >
            <div className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
              <TableIcon className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                Fichier CSV (.csv · Virgule US)
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                Format international idéal pour les logiciels SIG, Python, R et bases SQL
              </div>
            </div>
          </button>

          {/* Option Copier au presse-papiers */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
            <button
              type="button"
              onClick={handleCopyClipboard}
              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isCopied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span>Copier le tableau (Format Tabulé TSV)</span>
              </span>
              <span className="text-[10px] text-slate-400">Ctrl+V</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
