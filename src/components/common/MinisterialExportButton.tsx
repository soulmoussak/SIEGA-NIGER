import React, { useState } from 'react';
import { FileDown, Check, Loader2, ShieldCheck, Printer, ChevronDown } from 'lucide-react';
import {
  MinisterialPdfExportService,
  MinisterialPdfColumn,
  MinisterialPdfMetric,
  MinisterialTableExportOptions
} from '../../utils/ministerialPdfExport';
import { useSahelianTheme } from '../../context/ThemeContext';

export interface MinisterialExportButtonProps {
  title: string;
  subtitle?: string;
  category?: string;
  referenceCode?: string;
  legalBase?: string;
  data?: Record<string, any>[] | (() => Record<string, any>[]);
  columns?: MinisterialPdfColumn[];
  metrics?: MinisterialPdfMetric[];
  notes?: string[];
  recommendations?: string[];
  filename?: string;
  buttonLabel?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'compact' | 'ghost';
  themeColor?: 'EMERAUDE' | 'OCRE' | 'BLEU' | 'DORE';
  targetTableId?: string;
  className?: string;
  showMenu?: boolean;
  onSuccess?: (filename?: string) => void;
  orientation?: 'portrait' | 'landscape' | 'auto';
}

export const MinisterialExportButton: React.FC<MinisterialExportButtonProps> = ({
  title,
  subtitle,
  category = "REGISTRE OFFICIEL MEN",
  referenceCode,
  legalBase,
  data,
  columns,
  metrics,
  notes,
  recommendations,
  filename,
  buttonLabel = "Exporter PDF MEN",
  variant = 'primary',
  themeColor = 'OCRE',
  targetTableId,
  className = '',
  showMenu = false,
  onSuccess,
  orientation = 'auto'
}) => {
  const { currentTheme } = useSahelianTheme();
  const [isExporting, setIsExporting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleExport = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (isExporting) return;

    try {
      setIsExporting(true);

      // Si targetTableId est fourni et qu'il n'y a pas de data explicite
      if (targetTableId && (!data || (Array.isArray(data) && data.length === 0))) {
        const success = MinisterialPdfExportService.exportHtmlTableToPdf(targetTableId, {
          title,
          subtitle,
          category,
          referenceCode,
          legalBase,
          metrics,
          themeColor,
          filename,
          orientation
        });
        if (!success) {
          throw new Error("Tableau HTML introuvable ou vide");
        }
      } else {
        // Résolution des données (fonction ou tableau)
        const resolvedData = typeof data === 'function' ? data() : (data || []);

        const exportOptions: MinisterialTableExportOptions = {
          title,
          subtitle,
          category,
          referenceCode,
          legalBase,
          columns: columns || [],
          data: resolvedData,
          metrics,
          notes,
          recommendations,
          filename,
          themeColor,
          orientation,
          includeSeal: true,
          includeSignature: true
        };

        MinisterialPdfExportService.exportTableToPdf(exportOptions);
      }

      setIsSuccess(true);
      if (onSuccess) {
        onSuccess(filename);
      }
      setTimeout(() => {
        setIsSuccess(false);
      }, 3000);
    } catch (err) {
      console.error("[MinisterialExportButton] Erreur lors de l'exportation:", err);
    } finally {
      setIsExporting(false);
      setIsMenuOpen(false);
    }
  };

  const handleDirectPrint = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    window.print();
  };

  // Styles de base selon le variant
  let btnClasses = "inline-flex items-center gap-1.5 font-bold rounded-lg transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 shadow-xs ";
  
  if (variant === 'compact') {
    btnClasses += "px-2.5 py-1.5 text-xs ";
  } else {
    btnClasses += "px-3 py-1.5 text-xs ";
  }

  if (variant === 'primary') {
    btnClasses += "text-white hover:brightness-110 ";
  } else if (variant === 'outline') {
    btnClasses += "border border-slate-300 bg-white text-[#064E3B] hover:bg-[#ECFDF5] ";
  } else if (variant === 'secondary') {
    btnClasses += "bg-[#ECFDF5] text-[#064E3B] hover:bg-[#D1FAE5] border border-[#A7F3D0] ";
  } else if (variant === 'ghost') {
    btnClasses += "text-[#064E3B] hover:bg-[#ECFDF5] ";
  }

  const primaryBg = themeColor === 'EMERAUDE' 
    ? '#064E3B' 
    : themeColor === 'BLEU'
    ? '#065F46'
    : '#064E3B';

  return (
    <div className={`relative inline-block ${className}`}>
      <div className="inline-flex rounded-lg shadow-xs">
        <button
          onClick={handleExport}
          disabled={isExporting}
          className={`${btnClasses} ${isExporting ? 'opacity-80 cursor-wait' : ''}`}
          style={
            variant === 'primary' 
              ? { backgroundColor: primaryBg } 
              : variant === 'outline'
              ? { borderColor: currentTheme?.colors?.borderColorHex || '#CBD5E1' }
              : undefined
          }
          title="Générer un PDF officiel conforme aux normes du Ministère de l'Éducation Nationale (Décret N° 2021-349/PRN)"
        >
          {isExporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isSuccess ? (
            <Check className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <FileDown className="w-3.5 h-3.5" />
          )}

          <span>
            {isExporting ? "Génération PDF..." : isSuccess ? "Document Exporté !" : buttonLabel}
          </span>

          {/* Badge officiel de Chancellerie (Micro ruban tricolore Niger) */}
          <span className="hidden sm:inline-flex items-center h-2.5 w-4 rounded-xs overflow-hidden border border-black/10 shrink-0 ml-0.5">
            <span className="w-1/3 h-full bg-[#E05A10]" />
            <span className="w-1/3 h-full bg-white" />
            <span className="w-1/3 h-full bg-[#0D8738]" />
          </span>
        </button>

        {showMenu && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="px-1.5 border-l border-white/20 text-white rounded-r-xl transition-colors hover:bg-white/20 cursor-pointer"
            style={variant === 'primary' ? { backgroundColor: primaryBg } : undefined}
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Menu déroulant optionnel */}
      {showMenu && isMenuOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsMenuOpen(false)} 
          />
          <div className="absolute right-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-stone-200 py-1.5 z-50 text-xs">
            <div className="px-3 py-1.5 border-b border-stone-100 flex items-center gap-1.5 text-stone-500 font-semibold text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Normes MEN & Chancellerie
            </div>
            <button
              onClick={handleExport}
              className="w-full text-left px-3 py-2 hover:bg-stone-50 flex items-center gap-2 text-stone-700"
            >
              <FileDown className="w-3.5 h-3.5 text-amber-600" />
              Télécharger le Tableau PDF Scellé
            </button>
            <button
              onClick={handleDirectPrint}
              className="w-full text-left px-3 py-2 hover:bg-stone-50 flex items-center gap-2 text-stone-700"
            >
              <Printer className="w-3.5 h-3.5 text-blue-600" />
              Imprimer directement (Format A4)
            </button>
          </div>
        </>
      )}
    </div>
  );
};
