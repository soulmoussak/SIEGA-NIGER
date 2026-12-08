/**
 * SIGEA-MEN Niger V5.0 - Moteur de Formulaires Multi-Sections Ultra-Détaillés (jusqu'à 30+ champs)
 * Conformité : WCAG AAA Clair/Sombre/OS, Dictée Vocale Terrain Universelle, Validation Temps Réel, Export PDF Scellé
 */

import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileDown,
  Save,
  RotateCcw,
  AlertCircle,
  Sparkles,
  Check
} from 'lucide-react';
import { SpeechDictationButton } from '../common/SpeechDictationButton';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { SIGEAUser } from '../../types/sigea';
import { InterconnectedSigeaFieldsBlock } from '../common/InterconnectedSigeaFieldsBlock';
import { AntiDoublonModal } from '../common/AntiDoublonModal';
import { DeduplicationEngine, ConflitDoublon } from '../../services/deduplicationEngine';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from '../../data/sigeaInterconnectedFormsRegistry';

export type RichFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'select'
  | 'textarea'
  | 'checkbox'
  | 'checkboxGroup';

export interface RichFormField {
  key: string;
  label: string;
  type: RichFieldType;
  sectionId: string;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  defaultValue?: any;
  helperText?: string;
  min?: number;
  max?: number;
  colSpan?: 1 | 2 | 3;
}

export interface RichFormSection {
  id: string;
  titre: string;
  description: string;
}

interface RichMultiSectionFormProps {
  formCode: string;
  title: string;
  subtitle: string;
  legalBasis: string;
  sections: RichFormSection[];
  fields: RichFormField[];
  currentUser: SIGEAUser;
  submitLabel?: string;
  initialValues?: Record<string, any>;
  onSubmitForm: (values: Record<string, any>) => void;
}

export const RichMultiSectionForm: React.FC<RichMultiSectionFormProps> = ({
  formCode,
  title,
  subtitle,
  legalBasis,
  sections,
  fields,
  currentUser,
  submitLabel = 'Enregistrer & Sceller WORM',
  initialValues,
  onSubmitForm
}) => {
  const buildDefaults = () => {
    const acc: Record<string, any> = {
      codeOrganeOrganigramme: ORGANES_MEN_REFERENTIEL[currentUser.niveau >= 9 ? 13 : 5] || ORGANES_MEN_REFERENTIEL[1],
      niveauHierarchiqueRbac: `Niveau ${currentUser.niveau} -> Tutelle Directe`,
      codeStructureUei: currentUser.structureId || 'UEI-MEN-001',
      ancrageTerritorialComplet: `${currentUser.region && currentUser.region !== 'National' ? currentUser.region : 'Niamey'} / Chef-lieu / Commune`,
      moduleSourceEtSousModule: `${formCode} -> fiche_detaillee`,
      sousSousModuleCible: title,
      modulesDestinatairesInterconnectes: 'DASHBOARD, CAMOS_PRIMATURE, RAPPORTS, MDM',
      acteurInterneResponsableId: `${currentUser.matricule || currentUser.login} · ${currentUser.prenom} ${currentUser.nom}`,
      acteurExterneTypeEtNom: ACTEURS_EXTERNES_TYPES[0],
      partenairePtfCode: PTF_PARTENAIRES_REFERENTIEL[0],
      codeProjetConventionPtf: `LOLF-${formCode.slice(0, 6)}-2026`,
      ministereInterministerielLien: MINISTERES_INTERMINISTERIELS_REFERENTIEL[1],
      referenceProtocoleIntermin: `PASS-${formCode.slice(0, 4)}-2026`,
      baseLegaleActeId: legalBasis
    };
    fields.forEach(f => {
      if (initialValues && initialValues[f.key] !== undefined) {
        acc[f.key] = initialValues[f.key];
      } else if (f.defaultValue !== undefined) {
        acc[f.key] = f.defaultValue;
      } else if (f.type === 'checkbox') {
        acc[f.key] = false;
      } else if (f.type === 'checkboxGroup') {
        acc[f.key] = [];
      } else if (f.type === 'number') {
        acc[f.key] = 0;
      } else {
        acc[f.key] = '';
      }
    });
    return acc;
  };

  const [values, setValues] = useState<Record<string, any>>(buildDefaults);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    sections.forEach(s => {
      map[s.id] = true;
    });
    return map;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [conflitDoublon, setConflitDoublon] = useState<ConflitDoublon | null>(null);
  const [isAntiDoublonModalOpen, setIsAntiDoublonModalOpen] = useState(false);

  React.useEffect(() => {
    if (initialValues) {
      setValues(prev => ({ ...prev, ...initialValues }));
    }
  }, [initialValues]);

  const completedCount = useMemo(() => {
    return fields.filter(f => {
      const val = values[f.key];
      if (f.type === 'checkbox') return typeof val === 'boolean';
      if (f.type === 'checkboxGroup') return Array.isArray(val) && val.length > 0;
      if (f.type === 'number') return val !== '' && val !== null && val !== undefined;
      return String(val ?? '').trim().length > 0;
    }).length;
  }, [fields, values]);

  const completionPct = fields.length > 0 ? Math.round((completedCount / fields.length) * 100) : 0;

  const updateValue = (key: string, val: any) => {
    setValues(prev => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const toggleGroupOption = (key: string, optVal: string) => {
    const current: string[] = Array.isArray(values[key]) ? values[key] : [];
    const next = current.includes(optVal)
      ? current.filter(x => x !== optVal)
      : [...current, optVal];
    updateValue(key, next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    fields.forEach(f => {
      if (!f.required) return;
      const val = values[f.key];
      if (f.type === 'checkboxGroup') {
        if (!Array.isArray(val) || val.length === 0) {
          newErrors[f.key] = 'Sélectionnez au moins un élément.';
        }
      } else if (f.type === 'number') {
        if (val === '' || val === null || val === undefined || Number.isNaN(Number(val))) {
          newErrors[f.key] = 'Valeur numérique requise.';
        }
      } else if (String(val ?? '').trim() === '') {
        newErrors[f.key] = 'Ce champ réglementaire est requis.';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Ouvrir toutes les sections contenant une erreur
      const nextExp = { ...expandedSections };
      fields.forEach(f => {
        if (newErrors[f.key]) nextExp[f.sectionId] = true;
      });
      setExpandedSections(nextExp);
      return;
    }

    const dedupCheck = DeduplicationEngine.verifierUniciteUniverselle(formCode, {
      ...values,
      nom: values.titre || values.nomComplet || values.ecoleNom || values.codeDossier || title,
      codeStructureUei: values.codeStructureUei || values.codeUei || values.ecoleCode,
      region: values.region || currentUser.region
    });

    if (dedupCheck.estDoublonDetecte && dedupCheck.conflit) {
      setConflitDoublon(dedupCheck.conflit);
      setIsAntiDoublonModalOpen(true);
      return;
    }

    DeduplicationEngine.enregistrerEmpreinteUnique(formCode, {
      ...values,
      nom: values.titre || values.nomComplet || values.ecoleNom || values.codeDossier || title,
      codeStructureUei: values.codeStructureUei || values.codeUei || values.ecoleCode,
      region: values.region || currentUser.region
    });

    onSubmitForm(values);
    setSavedBanner(`Fiche ${formCode} validée sans doublon et enregistrée avec succès (${completedCount}/${fields.length} champs renseignés).`);
    setTimeout(() => setSavedBanner(null), 6000);
  };

  const handleExportPdf = () => {
    const rows = fields.map((f, idx) => ({
      num: idx + 1,
      section: sections.find(s => s.id === f.sectionId)?.titre || f.sectionId,
      champ: f.label,
      valeur: Array.isArray(values[f.key])
        ? values[f.key].join(', ') || '-'
        : typeof values[f.key] === 'boolean'
        ? values[f.key]
          ? 'OUI'
          : 'NON'
        : String(values[f.key] ?? '-')
    }));

    MinisterialPdfExportService.exportTableToPdf({
      title: `${formCode} · ${title}`,
      subtitle,
      category: 'Fiche Officielle Détaillée SIGEA-MEN',
      referenceCode: `${formCode}-${Date.now().toString().slice(-5)}`,
      legalBase: legalBasis,
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      authorStructure: currentUser.structureNom,
      columns: [
        { header: 'N°', key: 'num', width: 12 },
        { header: 'Section', key: 'section', width: 42 },
        { header: 'Champ / Indicateur', key: 'champ', width: 65 },
        { header: 'Valeur Saisie', key: 'valeur', width: 70 }
      ],
      data: rows,
      metrics: [
        { label: 'Champs Renseignés', value: `${completedCount}/${fields.length}` },
        { label: 'Complétude', value: `${completionPct}%` },
        { label: 'Code Fiche', value: formCode }
      ],
      filename: `${formCode}_${new Date().toISOString().split('T')[0]}`,
      themeColor: 'EMERAUDE'
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* En-tête de complétude */}
      <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                {formCode}
              </span>
              <span>· {fields.length} Champs Détaillés</span>
              <span>· {sections.length} Sections</span>
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {subtitle} — <span className="font-medium text-slate-700 dark:text-slate-200">{legalBasis}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setValues(buildDefaults());
                setErrors({});
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              PDF Fiche
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {submitLabel}
            </button>
          </div>
        </div>

        {/* Barre de progression de saisie */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Complétude du dossier terrain (dictée vocale activée sur chaque champ texte)
            </span>
            <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {completedCount} / {fields.length} ({completionPct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{Object.keys(errors).length} champ(s) obligatoire(s) à compléter avant validation WORM.</span>
        </div>
      )}

      {/* Sections du formulaire */}
      {sections.map((section, sIdx) => {
        const secFields = fields.filter(f => f.sectionId === section.id);
        const isExpanded = expandedSections[section.id] !== false;
        const secErrorsCount = secFields.filter(f => Boolean(errors[f.key])).length;

        return (
          <div
            key={section.id}
            className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs"
          >
            <button
              type="button"
              onClick={() =>
                setExpandedSections(prev => ({ ...prev, [section.id]: !isExpanded }))
              }
              className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black text-amber-700 dark:text-amber-400">
                    SECTION {sIdx + 1}
                  </span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    {section.titre}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    ({secFields.length} champs)
                  </span>
                  {secErrorsCount > 0 && (
                    <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                      · {secErrorsCount} requis
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {section.description}
                </p>
              </div>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>

            {isExpanded && (
              <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {secFields.map(field => {
                  const spanClass =
                    field.colSpan === 3
                      ? 'md:col-span-2 lg:col-span-3'
                      : field.colSpan === 2
                      ? 'md:col-span-2'
                      : '';
                  const val = values[field.key];
                  const err = errors[field.key];

                  return (
                    <div key={field.key} className={`flex flex-col gap-1.5 ${spanClass}`}>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`${formCode}_${field.key}`}
                          className="text-xs font-bold text-slate-800 dark:text-slate-200"
                        >
                          {field.label}
                          {field.required && <span className="text-rose-600 ml-1">*</span>}
                        </label>
                        {(field.type === 'text' || field.type === 'textarea') && (
                          <SpeechDictationButton
                            size="xs"
                            iconOnly
                            onTranscript={txt => {
                              const prevText = String(values[field.key] || '').trim();
                              updateValue(field.key, prevText ? `${prevText} ${txt}` : txt);
                            }}
                          />
                        )}
                      </div>

                      {field.type === 'text' && (
                        <input
                          id={`${formCode}_${field.key}`}
                          type="text"
                          value={String(val ?? '')}
                          placeholder={field.placeholder || ''}
                          onChange={e => updateValue(field.key, e.target.value)}
                          className={`w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                            err
                              ? 'border-rose-500 dark:border-rose-500'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        />
                      )}

                      {field.type === 'number' && (
                        <input
                          id={`${formCode}_${field.key}`}
                          type="number"
                          min={field.min ?? 0}
                          max={field.max}
                          value={val ?? 0}
                          onChange={e => updateValue(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                          className={`w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                            err
                              ? 'border-rose-500 dark:border-rose-500'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        />
                      )}

                      {field.type === 'date' && (
                        <input
                          id={`${formCode}_${field.key}`}
                          type="date"
                          value={String(val ?? '')}
                          onChange={e => updateValue(field.key, e.target.value)}
                          className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                            err
                              ? 'border-rose-500 dark:border-rose-500'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        />
                      )}

                      {field.type === 'select' && (
                        <select
                          id={`${formCode}_${field.key}`}
                          value={String(val ?? '')}
                          onChange={e => updateValue(field.key, e.target.value)}
                          className={`w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                            err
                              ? 'border-rose-500 dark:border-rose-500'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          <option value="">-- Sélectionner --</option>
                          {(field.options || []).map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      )}

                      {field.type === 'textarea' && (
                        <textarea
                          id={`${formCode}_${field.key}`}
                          rows={2}
                          value={String(val ?? '')}
                          placeholder={field.placeholder || ''}
                          onChange={e => updateValue(field.key, e.target.value)}
                          className={`w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                            err
                              ? 'border-rose-500 dark:border-rose-500'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        />
                      )}

                      {field.type === 'checkbox' && (
                        <label
                          htmlFor={`${formCode}_${field.key}`}
                          className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <input
                            id={`${formCode}_${field.key}`}
                            type="checkbox"
                            checked={Boolean(val)}
                            onChange={e => updateValue(field.key, e.target.checked)}
                            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                          />
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {field.helperText || 'Oui / Confirmé'}
                          </span>
                        </label>
                      )}

                      {field.type === 'checkboxGroup' && (
                        <div className="flex flex-wrap gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                          {(field.options || []).map(opt => {
                            const selected = Array.isArray(val) && val.includes(opt.value);
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => toggleGroupOption(field.key, opt.value)}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-emerald-700 text-white border-emerald-700'
                                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" />}
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {field.helperText && field.type !== 'checkbox' && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {field.helperText}
                        </span>
                      )}
                      {err && (
                        <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                          {err}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      <InterconnectedSigeaFieldsBlock
        moduleId={formCode}
        subModuleId={formCode}
        domaineDedup={formCode}
        values={values}
        onChange={updateValue}
        compact={true}
        defaultExpanded={false}
      />

      <AntiDoublonModal
        isOpen={isAntiDoublonModalOpen}
        onClose={() => setIsAntiDoublonModalOpen(false)}
        conflit={conflitDoublon}
        donneesSaisies={values}
        onCorrigerSaisie={() => setIsAntiDoublonModalOpen(false)}
      />
    </form>
  );
};
