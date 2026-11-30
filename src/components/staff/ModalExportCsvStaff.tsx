import React, { useState } from 'react';
import {
  X,
  FileSpreadsheet,
  Download,
  Check,
  Filter,
  DollarSign,
  Building,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';
import { AgentPersonnel } from '../../types/sigea';

interface ModalExportCsvStaffProps {
  isOpen: boolean;
  onClose: () => void;
  staffData: AgentPersonnel[];
  structureNom?: string;
}

interface ColumnOption {
  id: string;
  label: string;
  category: 'IDENTITE' | 'POSTE' | 'PAIE' | 'ADMIN';
  selected: boolean;
  extractor: (agent: AgentPersonnel, structureNom?: string) => string;
}

export const ModalExportCsvStaff: React.FC<ModalExportCsvStaffProps> = ({
  isOpen,
  onClose,
  staffData,
  structureNom = 'Établissement Scolaire'
}) => {
  const [columns, setColumns] = useState<ColumnOption[]>([
    {
      id: 'matricule',
      label: 'Matricule Fonction Publique',
      category: 'IDENTITE',
      selected: true,
      extractor: (a) => a.matricule
    },
    {
      id: 'nom',
      label: 'Nom de Famille',
      category: 'IDENTITE',
      selected: true,
      extractor: (a) => a.nom
    },
    {
      id: 'prenom',
      label: 'Prénom(s)',
      category: 'IDENTITE',
      selected: true,
      extractor: (a) => a.prenom
    },
    {
      id: 'specialite',
      label: 'Spécialité Pédagogique / Discipline',
      category: 'POSTE',
      selected: true,
      extractor: (a) => (a as any).specialite || a.roleFonctionnel
    },
    {
      id: 'etablissement',
      label: 'Établissement d\'Affectation',
      category: 'POSTE',
      selected: true,
      extractor: (a, s) => s || a.structureId
    },
    {
      id: 'type',
      label: 'Statut Administratif (Titulaire / Contractuel)',
      category: 'ADMIN',
      selected: true,
      extractor: (a) => a.type
    },
    {
      id: 'corps',
      label: 'Corps & Hiérarchie',
      category: 'ADMIN',
      selected: false,
      extractor: (a) => a.corps
    },
    {
      id: 'indice',
      label: 'Indice de Rémunération / Catégorie',
      category: 'PAIE',
      selected: true,
      extractor: (a) => (a as any).indice ? String((a as any).indice) : (a.type === 'FONCTIONNAIRE' ? 'Cat. A2 / Ind. 650' : 'Cat. B1 / Ind. 420')
    },
    {
      id: 'banque',
      label: 'Organisme Payeur / RIB Bancaire',
      category: 'PAIE',
      selected: true,
      extractor: (a) => (a as any).ribBancaire || 'Trésor Public - Trésorerie Régionale'
    },
    {
      id: 'datePriseService',
      label: 'Date de Prise de Service / Fonction',
      category: 'ADMIN',
      selected: false,
      extractor: (a) => a.datePriseFonction || (a as any).datePriseService || '2024-10-01'
    },
    {
      id: 'statut',
      label: 'Statut d\'Activité (Actif, Suspendu...)',
      category: 'ADMIN',
      selected: false,
      extractor: (a) => a.statut
    }
  ]);

  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleColumn = (id: string) => {
    setColumns(prev => prev.map(c => c.id === id ? { ...c, selected: !c.selected } : c));
  };

  const handleSelectPreset = (preset: 'PAIE_ESSENTIEL' | 'TOUT' | 'PEDAGOGIQUE') => {
    if (preset === 'PAIE_ESSENTIEL') {
      // Uniquement : nom, matricule, spécialité, établissement, indice, organisme payeur
      setColumns(prev => prev.map(c => ({
        ...c,
        selected: ['matricule', 'nom', 'prenom', 'specialite', 'etablissement', 'indice', 'banque'].includes(c.id)
      })));
    } else if (preset === 'TOUT') {
      setColumns(prev => prev.map(c => ({ ...c, selected: true })));
    } else if (preset === 'PEDAGOGIQUE') {
      setColumns(prev => prev.map(c => ({
        ...c,
        selected: ['matricule', 'nom', 'prenom', 'specialite', 'etablissement', 'type', 'datePriseService'].includes(c.id)
      })));
    }
  };

  const handleDownloadCsv = () => {
    const selectedCols = columns.filter(c => c.selected);
    if (selectedCols.length === 0) {
      setExportFeedback("⚠️ Veuillez sélectionner au moins une colonne pour l'export.");
      setTimeout(() => setExportFeedback(null), 4000);
      return;
    }

    // Ligne d'en-tête CSV
    const headers = selectedCols.map(c => `"${c.label.replace(/"/g, '""')}"`).join(';');

    // Lignes de données
    const rows = staffData.map(agent => {
      return selectedCols
        .map(col => {
          const val = col.extractor(agent, structureNom) || '';
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(';');
    });

    // Concaténation avec BOM UTF-8 (\uFEFF) pour compatibilité Excel
    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `EXPORT_PAIE_STAFF_${structureNom.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportFeedback(`Fichier CSV de ${staffData.length} agents exporté avec succès pour le traitement de la paie !`);
    setTimeout(() => setExportFeedback(null), 4000);
  };

  const selectedCount = columns.filter(c => c.selected).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden space-y-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl">
              <FileSpreadsheet className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Exportation CSV Personnalisée · Fichier de Paie RH
              </h2>
              <p className="text-xs text-emerald-200">
                Sélectionnez les colonnes requises (nom, matricule, spécialité, établissement) pour vos traitements de paie externes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 space-y-4 text-xs">
          {/* Préréglages rapides */}
          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
              Préréglages de colonnes :
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectPreset('PAIE_ESSENTIEL')}
                className="px-2.5 py-1 bg-emerald-100 text-emerald-950 font-bold rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer"
                title="Nom, matricule, spécialité, établissement, indice et organisme payeur"
              >
                Profil Paie Externe
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('PEDAGOGIQUE')}
                className="px-2.5 py-1 bg-blue-100 text-blue-950 font-bold rounded-lg hover:bg-blue-200 transition-colors cursor-pointer"
              >
                Pédagogique
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('TOUT')}
                className="px-2.5 py-1 bg-slate-200 text-slate-800 font-bold rounded-lg hover:bg-slate-300 transition-colors cursor-pointer"
              >
                Tout sélectionner
              </button>
            </div>
          </div>

          {/* Grille des colonnes avec cases à cocher */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Colonnes à inclure dans le fichier CSV :</span>
              <span className="text-[11px] font-bold text-emerald-700 font-mono">
                {selectedCount} sélectionnée(s) sur {columns.length}
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1 border border-slate-200 rounded-xl bg-slate-50/50">
              {columns.map((col) => (
                <label
                  key={col.id}
                  onClick={() => toggleColumn(col.id)}
                  className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-all ${
                    col.selected
                      ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 font-bold'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={col.selected}
                    onChange={() => {}} // géré par le parent label
                    className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                  />
                  <div className="flex-1 truncate">
                    <span className="text-[11px]">{col.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Aperçu du format */}
          <div className="p-3 bg-slate-100 rounded-xl text-slate-600 space-y-1 text-[11px]">
            <div className="flex items-center justify-between">
              <span>Nombre d'agents à exporter :</span>
              <strong className="text-slate-900 font-mono">{staffData.length} lignes</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Format de sortie :</span>
              <strong className="text-slate-900 font-mono">CSV (Séparateur point-virgule, UTF-8 avec BOM)</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Compatibilité :</span>
              <strong className="text-emerald-700">Microsoft Excel, LibreOffice Calc, Logiciels Paie DAF</strong>
            </div>
          </div>

          {exportFeedback && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {exportFeedback}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={selectedCount === 0}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Télécharger le Fichier CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
