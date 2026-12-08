import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Network,
  ChevronDown,
  ChevronUp,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Layers
} from 'lucide-react';
import {
  SOCLE_CANONIQUE_16_CHAMPS,
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES,
  getEnrichedFormBundleForModule,
  InterconnectedFieldSpec
} from '../../data/sigeaInterconnectedFormsRegistry';
import { DataQualityEngine } from '../../services/dataQualityEngine';
import { SpeechDictationButton } from './SpeechDictationButton';

interface InterconnectedSigeaFieldsBlockProps {
  moduleId: string;
  subModuleId?: string;
  values: Record<string, any>;
  onChange: (field: string, value: any) => void;
  domaineDedup?: string;
  idExclu?: string;
  compact?: boolean;
  defaultExpanded?: boolean;
}

export const InterconnectedSigeaFieldsBlock: React.FC<InterconnectedSigeaFieldsBlockProps> = ({
  moduleId,
  subModuleId,
  values,
  onChange,
  domaineDedup,
  idExclu,
  compact = false,
  defaultExpanded = true
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [showDictionary, setShowDictionary] = useState<boolean>(false);

  const bundle = useMemo(() => getEnrichedFormBundleForModule(moduleId), [moduleId]);

  const fiabilite = useMemo(
    () =>
      DataQualityEngine.evaluerFiabiliteInterconnexion(
        {
          ...values,
          moduleId,
          subModuleId,
          moduleSourceEtSousModule:
            values.moduleSourceEtSousModule || `${moduleId} -> ${subModuleId || 'general'}`
        },
        {
          domaineDedup: domaineDedup || moduleId,
          idExclu
        }
      ),
    [values, moduleId, subModuleId, domaineDedup, idExclu]
  );

  const renderFieldInput = (spec: InterconnectedFieldSpec) => {
    const val = values[spec.id] ?? '';
    const isText = spec.type === 'text' || spec.type === 'textarea' || spec.type === 'number';

    return (
      <div
        key={spec.id}
        className={`flex flex-col gap-1 ${
          spec.type === 'textarea' ? 'sm:col-span-2 lg:col-span-3' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <label className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
            {spec.label}
            {spec.requis && <span className="text-rose-600 dark:text-rose-400 ml-0.5">*</span>}
          </label>
          {isText && (
            <SpeechDictationButton
              size="xs"
              iconOnly
              isNumeric={spec.type === 'number'}
              tooltip={`Dicter « ${spec.label} » au micro`}
              onTranscript={(txt) => {
                if (spec.type === 'number') {
                  onChange(spec.id, Number(txt) || 0);
                } else {
                  onChange(spec.id, txt);
                }
              }}
            />
          )}
        </div>

        {spec.type === 'select' ? (
          <select
            value={String(val)}
            onChange={(e) => onChange(spec.id, e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
          >
            <option value="">-- Sélectionner dans le référentiel officiel --</option>
            {(spec.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : spec.type === 'textarea' ? (
          <textarea
            rows={2}
            value={String(val)}
            placeholder={spec.placeholder || ''}
            onChange={(e) => onChange(spec.id, e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
          />
        ) : spec.type === 'checkbox' ? (
          <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(val)}
              onChange={(e) => onChange(spec.id, e.target.checked)}
              className="rounded border-slate-300 accent-emerald-600"
            />
            <span>Oui / Confirmé</span>
          </label>
        ) : (
          <input
            type={spec.type === 'number' ? 'number' : spec.type === 'date' ? 'date' : 'text'}
            value={spec.type === 'number' ? val || '' : String(val)}
            placeholder={spec.placeholder || ''}
            onChange={(e) =>
              onChange(
                spec.id,
                spec.type === 'number'
                  ? e.target.value === ''
                    ? ''
                    : Number(e.target.value)
                  : e.target.value
              )
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
          />
        )}

        <p className="text-[10px] leading-snug text-slate-600 dark:text-slate-400">
          {spec.description}
        </p>
      </div>
    );
  };

  // Sélection des 13 champs canoniques éditables (les 3 champs MDM/Base Légale/Score restent pilotés/visibles en synthèse)
  const coreEditableFields = useMemo(() => {
    const orderedIds = [
      'codeOrganeOrganigramme',
      'niveauHierarchiqueRbac',
      'codeStructureUei',
      'ancrageTerritorialComplet',
      'moduleSourceEtSousModule',
      'sousSousModuleCible',
      'modulesDestinatairesInterconnectes',
      'acteurInterneResponsableId',
      'acteurExterneTypeEtNom',
      'partenairePtfCode',
      'codeProjetConventionPtf',
      'ministereInterministerielLien',
      'referenceProtocoleIntermin'
    ];
    return orderedIds
      .map((id) => SOCLE_CANONIQUE_16_CHAMPS.find((c) => c.id === id))
      .filter((c): c is InterconnectedFieldSpec => Boolean(c));
  }, []);

  const isDuplicateBlocked = fiabilite.verificationDoublon.estDoublonDetecte;
  const isReliable = fiabilite.estFiablePourEnregistrement;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/40 overflow-hidden">
      {/* Barre de synthèse Fiabilité & Anti-Doublon */}
      <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
              <Network className="w-3.5 h-3.5 shrink-0" />
              <span className="uppercase tracking-wider">
                Interconnexion Organigramme · PTF · Acteurs · Interministériel
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                +{bundle.nombreTotalChampsEnrichis} champs ({bundle.nombreChampsSocleCanonique} socle +{' '}
                {bundle.nombreChampsMetierAjoutes} métier)
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Famille : {bundle.familyLabel} · Sous-formulaire : {bundle.sousFormulaireMaitreTitre}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowDictionary((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Dictionnaire ({bundle.nombreTotalChampsEnrichis} champs)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{isExpanded ? 'Réduire champs' : 'Compléter champs'}</span>
            </button>
          </div>
        </div>

        {/* 3 Indicateurs Live : Fiabilité, Unicité Zéro Doublon, Clé MDM */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div
            className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
              isReliable
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isReliable ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase opacity-80">Fiabilité Donnée SIGEA</div>
                <div className="font-black truncate">
                  {fiabilite.statut === 'CERTIFIE_EXCELLENT'
                    ? 'Certifié Excellence'
                    : fiabilite.statut === 'CONFORME_STANDARD'
                    ? 'Conforme Standard'
                    : 'Compléments Requis'}
                </div>
              </div>
            </div>
            <span className="font-mono text-base font-black tabular-nums shrink-0">
              {fiabilite.scoreFiabiliteGlobal}%
            </span>
          </div>

          <div
            className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
              isDuplicateBlocked
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
                : 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isDuplicateBlocked ? (
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase opacity-80">Contrôle Anti-Doublon</div>
                <div className="font-black truncate">
                  {isDuplicateBlocked ? 'Doublon Détecté' : 'Zéro Doublon Confirmé'}
                </div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-bold shrink-0">
              {isDuplicateBlocked
                ? `${fiabilite.verificationDoublon.conflit?.tauxSimilarite || 100}%`
                : 'OK'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 flex items-center gap-2 min-w-0">
            <KeyRound className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Clé Composite Unicité MDM
              </div>
              <div className="font-mono text-[11px] font-bold truncate" title={fiabilite.cleUniciteCalculee}>
                {fiabilite.cleUniciteCalculee}
              </div>
            </div>
          </div>
        </div>

        {/* Alertes bloquantes ou recommandations */}
        {(fiabilite.anomaliesBloquantes.length > 0 || fiabilite.champsManquants.length > 0) && (
          <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-950 dark:text-amber-200 space-y-1">
            {fiabilite.anomaliesBloquantes.map((an, i) => (
              <div key={i} className="font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>{an}</span>
              </div>
            ))}
            {fiabilite.champsManquants.length > 0 && (
              <div>
                <span className="font-bold">Champs d&apos;interconnexion à compléter :</span>{' '}
                {fiabilite.champsManquants.join(' · ')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dictionnaire complet des champs ajoutés & descriptions */}
      {showDictionary && (
        <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              Dictionnaire Officiel des {bundle.nombreTotalChampsEnrichis} Champs Ajoutés &amp; Sous-Formulaire ({moduleId})
            </h4>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Clé : {bundle.cleUniciteCompositeFormule}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
            {[...bundle.champsSocle, ...bundle.champsMetier].map((ch, idx) => (
              <div
                key={ch.id}
                className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-[11px] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {idx + 1}. {ch.label}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 shrink-0">
                    {ch.categorie}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-snug">{ch.description}</p>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2">
                  <span>Règle : {ch.regleValidation}</span>
                  <span>·</span>
                  <span>Propagation : {ch.modulesCiblesPropagation.join(', ')}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-[11px] space-y-1">
            <div className="font-bold text-slate-800 dark:text-slate-100">
              Colonnes du Sous-Formulaire ({bundle.sousFormulaireColonnes.length}) :
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              {bundle.sousFormulaireColonnes.map((col) => `${col.label} (${col.description})`).join(' · ')}
            </div>
          </div>
        </div>
      )}

      {/* Champs de saisie éditables */}
      {isExpanded && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {coreEditableFields.map(renderFieldInput)}
          </div>

          {!compact && bundle.champsMetier.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Champs Métier Spécialisés Ajoutés ({bundle.champsMetier.length} champs · {bundle.familyLabel})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {bundle.champsMetier.map(renderFieldInput)}
              </div>
            </div>
          )}

          {/* Référentiels résumés */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-600 dark:text-slate-400">
            <span>
              <strong>Organes MEN :</strong> {bundle.organesOrganigrammeImpliques.join(' · ')}
            </span>
            <span>
              <strong>PTF :</strong> {bundle.partenairesPtfLies.join(' · ')}
            </span>
            <span>
              <strong>Interministériel :</strong> {bundle.ministeresInterministerielsLies.join(' · ')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
