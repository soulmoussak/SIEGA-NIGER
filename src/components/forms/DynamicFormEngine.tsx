import React, { useState, useEffect, useMemo } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Scale, 
  ShieldCheck, 
  Save, 
  RotateCcw,
  Lock,
  FileCheck,
  AlertTriangle,
  Mic
} from 'lucide-react';
import { SIGEAUser, SIRole, TexteJuridique, DataRecordOwnership, PerimetreDelegation } from '../../types/sigea';
import { LegalRuleEngine, ValidationBaseLegaleResult } from '../../services/legalRuleEngine';
import { AuditLogger } from '../../services/auditLogger';
import { OfflineSyncService } from '../../services/offlineSync';
import { DataQualityEngine, RapportQualiteDonnee } from '../../services/dataQualityEngine';
import { DeduplicationEngine, ConflitDoublon } from '../../services/deduplicationEngine';
import { DelegationEngine } from '../../services/delegationEngine';
import { DataQualityBarometer } from '../common/DataQualityBarometer';
import { AntiDoublonModal } from '../common/AntiDoublonModal';
import { RecordOwnershipBanner } from '../common/RecordOwnershipBanner';
import { SpeechDictationButton } from '../common/SpeechDictationButton';
import { InterconnectedSigeaFieldsBlock } from '../common/InterconnectedSigeaFieldsBlock';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from '../../data/sigeaInterconnectedFormsRegistry';

export interface FormFieldDef {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea' | 'date' | 'checkbox';
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  minRolesAllowed?: SIRole[]; // If specified, only these roles can edit
  readOnlyRoles?: SIRole[];
  validationRegex?: RegExp;
  validationMessage?: string;
  defaultValue?: any;
  helpText?: string;
}

export interface DynamicFormConfig {
  formId: string;
  formTitle: string;
  codeDocument?: string;
  description: string;
  fields: FormFieldDef[];
  entiteMaitreCible: string;
  defaultBaseLegaleId?: string;
  recordOwnership?: DataRecordOwnership;
  perimetre?: PerimetreDelegation;
  onSuccessSubmit?: (data: Record<string, any>) => void;
}

interface DynamicFormEngineProps {
  config: DynamicFormConfig;
  currentUser: SIGEAUser;
  onCancel?: () => void;
  onOpenDelegationModal?: () => void;
}

export const DynamicFormEngine: React.FC<DynamicFormEngineProps> = ({
  config,
  currentUser,
  onCancel,
  onOpenDelegationModal
}) => {
  const [formData, setFormData] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {
      baseLegaleId: config.defaultBaseLegaleId || 'TJ-ARRETE-0117',
      codeOrganeOrganigramme: ORGANES_MEN_REFERENTIEL[currentUser.niveau >= 9 ? 13 : 5] || ORGANES_MEN_REFERENTIEL[1],
      niveauHierarchiqueRbac: `Niveau ${currentUser.niveau} -> Tutelle Directe`,
      codeStructureUei: currentUser.structureId || 'UEI-MEN-001',
      ancrageTerritorialComplet: `${currentUser.region && currentUser.region !== 'National' ? currentUser.region : 'Niamey'} / Chef-lieu / Commune`,
      moduleSourceEtSousModule: `${config.entiteMaitreCible} -> ${config.formId}`,
      sousSousModuleCible: config.formTitle,
      modulesDestinatairesInterconnectes: 'MDM, DASHBOARD, CAMOS_PRIMATURE, AUDIT',
      acteurInterneResponsableId: `${currentUser.matricule || currentUser.login} · ${currentUser.prenom} ${currentUser.nom}`,
      acteurExterneTypeEtNom: ACTEURS_EXTERNES_TYPES[0],
      partenairePtfCode: PTF_PARTENAIRES_REFERENTIEL[0],
      codeProjetConventionPtf: `LOLF-${config.formId.slice(0, 6)}-2026`,
      ministereInterministerielLien: MINISTERES_INTERMINISTERIELS_REFERENTIEL[1],
      referenceProtocoleIntermin: 'INTERNE-MEN'
    };
    config.fields.forEach(f => {
      initial[f.name] = f.defaultValue !== undefined ? f.defaultValue : '';
    });
    return initial;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [legalValidation, setLegalValidation] = useState<ValidationBaseLegaleResult>({ estValide: true, message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [wormReceipt, setWormReceipt] = useState<string | null>(null);
  const [submissionErrorMessage, setSubmissionErrorMessage] = useState<string | null>(null);

  // États pour la Règle Zéro-Doublon et Paternité
  const [conflitDoublon, setConflitDoublon] = useState<ConflitDoublon | null>(null);
  const [isAntiDoublonModalOpen, setIsAntiDoublonModalOpen] = useState(false);

  const availableLegalTexts = LegalRuleEngine.getTousLesTextes();

  // Évaluation en temps réel du Baromètre de Qualité de Données
  const qualityReport: RapportQualiteDonnee = useMemo(() => {
    if (config.entiteMaitreCible === 'REF_ELEVE') {
      return DataQualityEngine.evaluerQualiteEleve({ ...formData, baseLegaleId: formData.baseLegaleId });
    }
    if (config.entiteMaitreCible === 'REF_AGENT' || config.entiteMaitreCible === 'REF_ENSEIGNANT') {
      return DataQualityEngine.evaluerQualiteAgent({ ...formData, baseLegaleId: formData.baseLegaleId });
    }
    if (config.entiteMaitreCible === 'REF_ETABLISSEMENT' || config.entiteMaitreCible === 'REF_STRUCTURE') {
      return DataQualityEngine.evaluerQualiteStructure({ ...formData, baseLegaleId: formData.baseLegaleId });
    }

    return DataQualityEngine.evaluerQualiteGenerique(
      config.fields.map(f => ({
        nom: f.name,
        valeur: formData[f.name],
        requis: f.required,
        regex: f.validationRegex,
        label: f.label
      })),
      formData.baseLegaleId
    );
  }, [formData, config]);

  // Validate legal base on change
  useEffect(() => {
    const res = LegalRuleEngine.validerBaseLegale(formData.baseLegaleId);
    setLegalValidation(res);
  }, [formData.baseLegaleId]);

  // Real-time field validation
  const validateField = (name: string, value: any): string | null => {
    const fieldDef = config.fields.find(f => f.name === name);
    if (!fieldDef) return null;

    if (fieldDef.required && (!value || String(value).trim() === '')) {
      return `Le champ "${fieldDef.label}" est obligatoire.`;
    }

    if (fieldDef.validationRegex && value) {
      if (!fieldDef.validationRegex.test(String(value))) {
        return fieldDef.validationMessage || `Format invalide pour "${fieldDef.label}".`;
      }
    }

    return null;
  };

  const handleFieldChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));

    const errorMsg = validateField(name, value);
    setErrors(prev => {
      const next = { ...prev };
      if (errorMsg) next[name] = errorMsg;
      else delete next[name];
      return next;
    });
  };

  const handleBlur = (name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const errorMsg = validateField(name, formData[name]);
    if (errorMsg) {
      setErrors(prev => ({ ...prev, [name]: errorMsg }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Verify Legal Base strictly (Art. 1.7)
    const legalRes = LegalRuleEngine.validerBaseLegale(formData.baseLegaleId);
    setLegalValidation(legalRes);
    if (!legalRes.estValide) {
      setSubmissionErrorMessage(`Erreur de conformité légale (Art 1.7): ${legalRes.message}`);
      return;
    }

    // 2. Validate all fields
    const newErrors: Record<string, string> = {};
    let hasError = false;
    config.fields.forEach(f => {
      const err = validateField(f.name, formData[f.name]);
      if (err) {
        newErrors[f.name] = err;
        hasError = true;
      }
    });

    setErrors(newErrors);
    if (hasError) {
      return;
    }

    // 3. Vérification de la Paternité Souveraine (Seul le créateur ou son délégataire peut modifier)
    if (config.recordOwnership) {
      const droit = DelegationEngine.verifierDroitModification(
        currentUser,
        config.recordOwnership,
        config.perimetre || 'TOUT',
        'MODIFICATION'
      );
      if (!droit.autorise) {
        setSubmissionErrorMessage(`Accès Refusé (Paternité Souveraine) : ${droit.message}`);
        return;
      }
    }

    // 4. Contrôle Anti-Doublon Strict en Temps Réel (ZÉRO DOUBLONS)
    const verifDoublon = DeduplicationEngine.verifierUnicite(
      config.entiteMaitreCible,
      formData,
      config.recordOwnership ? config.recordOwnership.createurId : undefined
    );
    if (verifDoublon.estDoublonDetecte && verifDoublon.conflit) {
      setConflitDoublon(verifDoublon.conflit);
      setIsAntiDoublonModalOpen(true);
      return;
    }

    const verifUniv = DeduplicationEngine.verifierUniciteUniverselle(
      config.entiteMaitreCible,
      formData,
      config.recordOwnership ? config.recordOwnership.createurId : undefined
    );
    if (verifUniv.estDoublonDetecte && verifUniv.conflit) {
      setConflitDoublon(verifUniv.conflit);
      setIsAntiDoublonModalOpen(true);
      return;
    }

    // 5. Contrôle du Baromètre de Qualité (Quality Gate)
    if (!qualityReport.estValidePourProduction && qualityReport.anomaliesBloquantes.length > 0) {
      setSubmissionErrorMessage(`Score de qualité insuffisant (${qualityReport.scoreGlobal}%). Vous devez corriger les anomalies suivantes avant enregistrement républicain : ` + qualityReport.anomaliesBloquantes.join(', '));
      return;
    }

    setIsSubmitting(true);

    try {
      // 6. Register WORM immutable Audit Log
      const auditEntry = await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: `SUBMISSION_${config.formId}`,
        entite: config.entiteMaitreCible,
        entiteId: formData.id || formData.code || `NEW-${Date.now()}`,
        baseLegaleConcernee: formData.baseLegaleId,
        donneesApres: JSON.stringify(formData),
        statut: 'SUCCES'
      });

      // Indexation immédiate pour bloquer tout futur doublon en direct
      DeduplicationEngine.indexerNouvelElement(config.entiteMaitreCible, formData);
      DeduplicationEngine.enregistrerEmpreinteUnique(config.entiteMaitreCible, formData);

      // 4. Save to Offline queue if offline or for sync continuity
      OfflineSyncService.addMutation({
        type: 'CREATION',
        entite: config.entiteMaitreCible,
        payload: {
          ...formData,
          submittedBy: currentUser.login,
          role: currentUser.role,
          date: new Date().toISOString()
        }
      });

      setWormReceipt(auditEntry.hashWorm);
      setSubmitSuccess(true);
      if (config.onSuccessSubmit) {
        config.onSuccessSubmit(formData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    const initial: Record<string, any> = {
      baseLegaleId: config.defaultBaseLegaleId || 'TJ-ARRETE-0117'
    };
    config.fields.forEach(f => {
      initial[f.name] = f.defaultValue !== undefined ? f.defaultValue : '';
    });
    setFormData(initial);
    setErrors({});
    setTouched({});
    setSubmitSuccess(false);
    setWormReceipt(null);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Form Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
              {config.codeDocument || config.formId}
            </span>
            <h3 className="text-base font-bold text-slate-900">
              {config.formTitle}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {config.description}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-white px-2.5 py-1 rounded border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="font-mono text-[11px]">MDM Target: {config.entiteMaitreCible}</span>
        </div>
      </div>

      {/* Submission Error Banner */}
      {submissionErrorMessage && (
        <div className="mx-6 mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-bold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{submissionErrorMessage}</span>
          </div>
          <button onClick={() => setSubmissionErrorMessage(null)} className="text-red-700 hover:text-red-900 font-bold ml-2">
            ✕
          </button>
        </div>
      )}

      {submitSuccess ? (
        <div className="p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="text-lg font-bold text-slate-900">Formulaire Enregistré et Validé avec Succès</h4>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            L'opération a été journalisée de façon inaltérable dans le registre d'audit WORM du SIGEA-MEN sous la base légale sélectionnée.
          </p>
          {wormReceipt && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left max-w-lg mx-auto">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                Preuve d'intégrité numérique SHA-256 (WORM Hash):
              </div>
              <code className="text-[11px] font-mono text-emerald-800 break-all select-all block bg-white p-2 rounded border border-slate-200">
                {wormReceipt}
              </code>
            </div>
          )}
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={resetForm}
              className="px-4 py-2 bg-[#0F6CBD] text-white rounded-lg text-xs font-bold hover:bg-[#115EA3] transition-colors shadow-xs"
            >
              Nouvelle saisie
            </button>
            {onCancel && (
              <button
                onClick={onCancel}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
              >
                Retour
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Paternité Souveraine de la Donnée (si modification d'un enregistrement) */}
          {config.recordOwnership && (
            <RecordOwnershipBanner
              ownership={config.recordOwnership}
              currentUser={currentUser}
              perimetre={config.perimetre}
              onOpenDelegationModal={onOpenDelegationModal}
            />
          )}

          {/* Baromètre de Qualité & Conformité Républicaine en Direct */}
          <DataQualityBarometer
            rapport={qualityReport}
            titre={`Contrôle Qualité Temps Réel · ${config.formTitle}`}
            showDetailsDefault={false}
          />

          {/* Section 1 : BASE LEGALE OBLIGATOIRE (Art. 1.7 CCT) */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-4">
            <div className="flex items-start gap-2.5">
              <Scale className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
              <div className="flex-1">
                <label className="block text-xs font-bold text-amber-950 uppercase tracking-wide">
                  Base Légale Obligatoire (Art. 1.7 CCT) <span className="text-red-600">*</span>
                </label>
                <p className="text-[11px] text-amber-800/90 mb-2">
                  Toute action administrative, nomination ou saisie doit être reliée à un texte juridique en vigueur.
                </p>
                <select
                  value={formData.baseLegaleId}
                  onChange={(e) => setFormData(prev => ({ ...prev, baseLegaleId: e.target.value }))}
                  className="w-full text-xs font-medium bg-white border border-amber-300 rounded-md p-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {availableLegalTexts.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.refTexte} — {t.titre} ({t.statut})
                    </option>
                  ))}
                </select>

                {/* Feedback état légal */}
                {!legalValidation.estValide ? (
                  <div className="mt-2 text-xs font-semibold text-red-700 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{legalValidation.message}</span>
                  </div>
                ) : (
                  <div className="mt-1.5 text-[11px] text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Texte validé et applicable. Opposabilité juridique confirmée.</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2 : CHAMPS DYNAMIQUES AVEC SAISIE VOCALE INTÉGRÉE (TERRAIN SANS CLAVIER) */}
          <div className="bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2.5 flex items-center justify-between text-xs font-semibold text-emerald-900 dark:text-emerald-200">
            <span className="flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Saisie Vocale Républicaine Activée : Cliquez sur le micro de n&apos;importe quel champ pour dicter sans clavier.</span>
            </span>
            <span className="text-[10px] bg-emerald-200/80 dark:bg-emerald-800 text-emerald-900 dark:text-white px-2 py-0.5 rounded font-mono font-bold shrink-0">
              Web Speech API
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.fields.map(field => {
              // Vérification des droits d'édition par rôle
              const isReadOnly = field.readOnlyRoles?.includes(currentUser.role) || 
                (field.minRolesAllowed && !field.minRolesAllowed.includes(currentUser.role));

              const fieldError = touched[field.name] && errors[field.name];
              const isFilled = touched[field.name] && !fieldError && formData[field.name];
              const isVoiceSupportedField = !isReadOnly && (field.type === 'text' || field.type === 'textarea' || field.type === 'number');

              return (
                <div 
                  key={field.name} 
                  className={field.type === 'textarea' ? 'md:col-span-2' : ''}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-red-500">*</span>}
                      {isReadOnly && (
                        <span className="text-[10px] text-slate-400 flex items-center gap-0.5 ml-1">
                          <Lock className="w-2.5 h-2.5" /> Lecture seule
                        </span>
                      )}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {/* Saisie vocale disponible pour TOUS les champs textes, nombres et textarea */}
                      {isVoiceSupportedField && (
                        <SpeechDictationButton
                          size="xs"
                          isNumeric={field.type === 'number'}
                          tooltip={`Dicter "${field.label}" au micro`}
                          onTranscript={(text) => {
                            if (field.type === 'textarea') {
                              const current = formData[field.name] || '';
                              const separator = current && !current.endsWith(' ') ? ' ' : '';
                              handleFieldChange(field.name, `${current}${separator}${text}`);
                            } else {
                              handleFieldChange(field.name, text);
                            }
                          }}
                        />
                      )}
                      {isFilled && (
                        <span className="text-[10px] text-emerald-600 flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Valide
                        </span>
                      )}
                    </div>
                  </div>

                  {field.type === 'select' ? (
                    <select
                      value={formData[field.name] || ''}
                      disabled={isReadOnly}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      onBlur={() => handleBlur(field.name)}
                      className={`w-full text-xs p-2 rounded-md border transition-all ${
                        fieldError 
                          ? 'border-red-400 bg-red-50/30 text-red-900 focus:ring-red-500' 
                          : 'border-slate-300 bg-white text-slate-900 focus:border-emerald-600 focus:ring-emerald-500'
                      } ${isReadOnly ? 'bg-slate-100 cursor-not-allowed text-slate-500' : ''}`}
                    >
                      <option value="">-- Sélectionner une option --</option>
                      {field.options?.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <div className="relative">
                      <textarea
                        rows={3}
                        value={formData[field.name] || ''}
                        disabled={isReadOnly}
                        placeholder={field.placeholder || "Saisissez ou cliquez sur 'Dicter' pour la saisie vocale..."}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        className={`w-full text-xs p-2 pb-6 rounded-md border transition-all ${
                          fieldError 
                            ? 'border-red-400 bg-red-50/30 text-red-900' 
                            : 'border-slate-300 bg-white text-slate-900 focus:border-emerald-600 focus:ring-emerald-500'
                        } ${isReadOnly ? 'bg-slate-100 cursor-not-allowed' : ''}`}
                      />
                      {!isReadOnly && (
                        <div className="absolute bottom-1.5 right-1.5">
                          <SpeechDictationButton
                            size="xs"
                            iconOnly
                            tooltip="Dicter ce paragraphe au micro"
                            onTranscript={(text) => {
                              const current = formData[field.name] || '';
                              const separator = current && !current.endsWith(' ') ? ' ' : '';
                              handleFieldChange(field.name, `${current}${separator}${text}`);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ) : field.type === 'checkbox' ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="checkbox"
                        checked={!!formData[field.name]}
                        disabled={isReadOnly}
                        onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span className="text-xs text-slate-600">{field.helpText || field.label}</span>
                    </div>
                  ) : (
                    <div className="relative flex items-center">
                      <input
                        type={field.type}
                        value={formData[field.name] || ''}
                        disabled={isReadOnly}
                        placeholder={field.placeholder}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        className={`w-full text-xs p-2 ${!isReadOnly ? 'pr-8' : ''} rounded-md border transition-all ${
                          fieldError 
                            ? 'border-red-400 bg-red-50/30 text-red-900' 
                            : 'border-slate-300 bg-white text-slate-900 focus:border-emerald-600 focus:ring-emerald-500'
                        } ${isReadOnly ? 'bg-slate-100 cursor-not-allowed text-slate-500' : ''}`}
                      />
                      {!isReadOnly && (
                        <div className="absolute right-1.5">
                          <SpeechDictationButton
                            size="xs"
                            iconOnly
                            isNumeric={field.type === 'number'}
                            tooltip={`Dicter au micro (${field.type === 'number' ? 'Nombre automatique' : 'Texte'})`}
                            onTranscript={(text) => handleFieldChange(field.name, text)}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {fieldError && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {fieldError}
                    </p>
                  )}

                  {field.helpText && !fieldError && field.type !== 'checkbox' && (
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {field.helpText}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <InterconnectedSigeaFieldsBlock
            moduleId={config.entiteMaitreCible}
            subModuleId={config.formId}
            domaineDedup={config.entiteMaitreCible}
            idExclu={config.recordOwnership?.createurId}
            values={{
              ...formData,
              baseLegaleActeId: formData.baseLegaleId
            }}
            onChange={(field, value) => handleFieldChange(field, value)}
            compact={true}
            defaultExpanded={false}
          />

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>

            <div className="flex items-center gap-2">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting || !legalValidation.estValide}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                {isSubmitting ? 'Validation en cours...' : 'Enregistrer & Journaliser WORM'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Modal d'Interdiction de Doublon (Règle Absolue Zéro Doublon) */}
      <AntiDoublonModal
        isOpen={isAntiDoublonModalOpen}
        onClose={() => setIsAntiDoublonModalOpen(false)}
        conflit={conflitDoublon}
        donneesSaisies={formData}
        onCorrigerSaisie={() => setIsAntiDoublonModalOpen(false)}
      />
    </div>
  );
};
