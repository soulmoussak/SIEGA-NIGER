import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileText, 
  Layers, 
  Plus, 
  Trash2, 
  Save, 
  Send, 
  Printer, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight,
  Calculator,
  Lock,
  ExternalLink,
  Sparkles,
  Download,
  Mic
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { HierarchicalLinkDef, getHierarchicalLink } from '../../data/hierarchyLinks';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { VoiceInput, VoiceTextarea, VoiceMicButton } from '../common/VoiceInput';
import { InterconnectedSigeaFieldsBlock } from '../common/InterconnectedSigeaFieldsBlock';
import { AntiDoublonModal } from '../common/AntiDoublonModal';
import { DeduplicationEngine, ConflitDoublon } from '../../services/deduplicationEngine';
import { DataQualityEngine } from '../../services/dataQualityEngine';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from '../../data/sigeaInterconnectedFormsRegistry';

interface ActorModulesAndFormsViewProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: any) => void;
}

export const ActorModulesAndFormsView: React.FC<ActorModulesAndFormsViewProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const { currentTheme } = useSahelianTheme();
  const linkDef: HierarchicalLinkDef = useMemo(() => getHierarchicalLink(currentUser.niveau), [currentUser.niveau]);
  const config = linkDef.masterSubFormDef;

  // Master form state
  const [masterState, setMasterState] = useState<Record<string, any>>({});
  // Subform rows state
  const [rows, setRows] = useState<Array<Record<string, any>>>([]);
  // Action notifications
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conflitDoublon, setConflitDoublon] = useState<ConflitDoublon | null>(null);
  const [isAntiDoublonModalOpen, setIsAntiDoublonModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSavedRef, setLastSavedRef] = useState<string | null>(null);

  // Initialize form state when actor level changes
  useEffect(() => {
    if (config) {
      const initial: Record<string, any> = {
        codeOrganeOrganigramme: ORGANES_MEN_REFERENTIEL[currentUser.niveau >= 9 ? 13 : 5] || ORGANES_MEN_REFERENTIEL[1],
        niveauHierarchiqueRbac: `Niveau ${currentUser.niveau} (${linkDef.titreCourt}) -> Visa N+1 : ${linkDef.superieurAdminTitre}`,
        codeStructureUei: currentUser.structureId || `STR-NIV-${currentUser.niveau}`,
        ancrageTerritorialComplet: `${currentUser.region || 'National'} / ${currentUser.structureNom}`,
        moduleSourceEtSousModule: `${linkDef.modulesHabilites[0] || 'GOUVERNANCE'} -> ${config.codeFormulaire}`,
        sousSousModuleCible: config.titreMaster,
        modulesDestinatairesInterconnectes: `${linkDef.modulesHabilites.slice(0, 3).join(', ')}, CAMOS_PRIMATURE, MDM`,
        acteurInterneResponsableId: `${currentUser.matricule || currentUser.login} · ${currentUser.prenom} ${currentUser.nom}`,
        acteurExterneTypeEtNom: ACTEURS_EXTERNES_TYPES[0],
        partenairePtfCode: PTF_PARTENAIRES_REFERENTIEL[0],
        codeProjetConventionPtf: `LOLF-${config.codeFormulaire}-2026`,
        ministereInterministerielLien: MINISTERES_INTERMINISTERIELS_REFERENTIEL[1],
        referenceProtocoleIntermin: `PASS-${config.codeFormulaire}-2026`,
        baseLegaleActeId: linkDef.baseLegale
      };
      config.champsMaster.forEach(c => {
        if (initial[c.id] === undefined || initial[c.id] === '') {
          initial[c.id] = c.defaultValue || '';
        }
      });
      setMasterState(initial);
      setRows(config.lignesInitiales ? JSON.parse(JSON.stringify(config.lignesInitiales)) : []);
      setLastSavedRef(null);
      setErrorMsg(null);
    }
  }, [config, currentUser, linkDef]);

  const handleMasterChange = (fieldId: string, val: any) => {
    setMasterState(prev => ({ ...prev, [fieldId]: val }));
  };

  const handleRowChange = (index: number, colId: string, val: any) => {
    setRows(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [colId]: val };
      return updated;
    });
  };

  const handleAddRow = () => {
    if (!config) return;
    const newRow: Record<string, any> = {};
    config.sousFormulaireColonnes.forEach(col => {
      newRow[col.id] = col.type === 'number' ? 0 : '';
    });
    setRows(prev => [...prev, newRow]);
  };

  const handleRemoveRow = (index: number) => {
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  // Calculations of totals
  const totals = useMemo(() => {
    if (!config?.colonnesTotal) return {};
    const res: Record<string, number> = {};
    config.colonnesTotal.forEach(colId => {
      const sum = rows.reduce((acc, row) => {
        const val = parseFloat(row[colId]) || 0;
        return acc + val;
      }, 0);
      res[colId] = sum;
    });
    return res;
  }, [rows, config]);

  const verifierFiabiliteEtDoublon = (): { ok: boolean; cleComposite: string; score: number } => {
    setErrorMsg(null);
    const payload = {
      ...masterState,
      id: lastSavedRef || `${config.codeFormulaire}-${currentUser.login}`,
      nom: masterState.titre || masterState.objet || config.titreMaster,
      moduleId: linkDef.modulesHabilites[0] || 'GOUVERNANCE',
      region: currentUser.region || 'National'
    };
    const rapport = DataQualityEngine.evaluerFiabiliteInterconnexion(payload, {
      domaineDedup: 'FORMULAIRE_MAITRE',
      idExclu: lastSavedRef || undefined
    });

    if (rapport.verificationDoublon.estDoublonDetecte && rapport.verificationDoublon.conflit) {
      setConflitDoublon(rapport.verificationDoublon.conflit);
      setIsAntiDoublonModalOpen(true);
      setErrorMsg(rapport.verificationDoublon.conflit.motifRefus);
      return { ok: false, cleComposite: rapport.cleUniciteCalculee, score: rapport.scoreFiabiliteGlobal };
    }

    if (!rapport.estFiablePourEnregistrement) {
      setErrorMsg(
        `Fiabilité insuffisante (${rapport.scoreFiabiliteGlobal}%). ${rapport.anomaliesBloquantes.join(' ')} ${
          rapport.champsManquants.length ? `Champs requis : ${rapport.champsManquants.join(', ')}` : ''
        }`
      );
      return { ok: false, cleComposite: rapport.cleUniciteCalculee, score: rapport.scoreFiabiliteGlobal };
    }

    return { ok: true, cleComposite: rapport.cleUniciteCalculee, score: rapport.scoreFiabiliteGlobal };
  };

  // Save draft
  const handleSaveDraft = async () => {
    const check = verifierFiabiliteEtDoublon();
    if (!check.ok) return;

    setIsSubmitting(true);
    const ref = `${config.codeFormulaire}-DRF-${Date.now().toString().slice(-5)}`;
    DeduplicationEngine.enregistrerEmpreinteUnique('FORMULAIRE_MAITRE', {
      id: ref,
      nom: masterState.titre || masterState.objet || config.titreMaster,
      codeStructureUei: masterState.codeStructureUei,
      codeOrganeOrganigramme: masterState.codeOrganeOrganigramme,
      region: currentUser.region || 'National',
      codeProjetConventionPtf: masterState.codeProjetConventionPtf,
      cleUniciteCompositeMdm: check.cleComposite
    });
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `ENREGISTREMENT_BROUILLON_${config.codeFormulaire}`,
      entite: 'FORMULAIRE_MAITRE_SOUS_FORMULAIRE',
      entiteId: ref,
      baseLegaleConcernee: linkDef.baseLegale,
      donneesApres: JSON.stringify({ master: masterState, lignes: rows, indiceFiabilitePct: check.score }),
      statut: 'SUCCES'
    });
    setLastSavedRef(ref);
    setSuccessMsg(`Brouillon enregistré (${ref} · Fiabilité ${check.score}%, 0 Doublon).`);
    setIsSubmitting(false);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // Submit to hierarchical superior
  const handleSubmitToSuperior = async () => {
    const check = verifierFiabiliteEtDoublon();
    if (!check.ok) return;

    setIsSubmitting(true);
    const ref = `${config.codeFormulaire}-VAL-${Date.now().toString().slice(-6)}`;
    DeduplicationEngine.enregistrerEmpreinteUnique('FORMULAIRE_MAITRE', {
      id: ref,
      nom: masterState.titre || masterState.objet || config.titreMaster,
      codeStructureUei: masterState.codeStructureUei,
      codeOrganeOrganigramme: masterState.codeOrganeOrganigramme,
      region: currentUser.region || 'National',
      codeProjetConventionPtf: masterState.codeProjetConventionPtf,
      cleUniciteCompositeMdm: check.cleComposite
    });
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `TRANSMISSION_HIERARCHIQUE_${config.codeFormulaire}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: ref,
      baseLegaleConcernee: linkDef.baseLegale,
      donneesApres: JSON.stringify({ 
        superieurCible: linkDef.superieurAdminTitre,
        master: masterState, 
        totaux: totals, 
        lignesCount: rows.length,
        indiceFiabilitePct: check.score,
        cleUniciteCompositeMdm: check.cleComposite
      }),
      statut: 'SUCCES'
    });
    setLastSavedRef(ref);
    setSuccessMsg(`Dossier scellé (Fiabilité ${check.score}%, 0 Doublon) et transmis à ${linkDef.superieurAdminTitre} (Réf: ${ref}).`);
    setIsSubmitting(false);
    setTimeout(() => setSuccessMsg(null), 6000);
  };

  // Export official PDF
  const handleExportPdf = () => {
    DocumentExportService.exportToPdf({
      title: config.titreMaster,
      subtitle: `RÉPUBLIQUE DU NIGER · SIGEA-MEN · ${currentUser.structureNom}`,
      referenceCode: lastSavedRef || `${config.codeFormulaire}-OFFICIEL`,
      legalBase: linkDef.baseLegale,
      authorName: `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle})`,
      metrics: [
        { label: 'Niveau Hiérarchique', value: `Niveau ${currentUser.niveau} - ${linkDef.titreCourt}` },
        { label: 'Tutelle Supérieure', value: linkDef.tutelleSuperieure },
        { label: 'Lignes Saisies', value: rows.length },
        { label: 'Statut du Dossier', value: 'VALIDÉ POUR TRANSMISSION' }
      ],
      tables: [
        {
          title: config.sousFormulaireTitre,
          columns: config.sousFormulaireColonnes.map(c => ({
            header: c.label,
            key: c.id,
            width: Math.floor(100 / config.sousFormulaireColonnes.length)
          })),
          data: rows.map(r => {
            const mapped: Record<string, any> = {};
            config.sousFormulaireColonnes.forEach(col => {
              mapped[col.id] = r[col.id] ?? '-';
            });
            return mapped;
          })
        }
      ],
      notes: [
        `Formulaire officiel généré au titre de l'échelon Niveau ${currentUser.niveau}.`,
        `Certification WORM opposable scellée avec signature électronique.`,
        `Transmis à la tutelle : ${linkDef.superieurAdminTitre}.`
      ],
      filename: `${config.codeFormulaire}_${currentUser.login}.pdf`
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Grille des Modules Métier Autorisés pour cet Acteur */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-2xs space-y-4"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                Périmètre Métier Légal · Niveau {currentUser.niveau}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {linkDef.titreCourt}
              </span>
            </div>
            <h3 className="text-base font-black text-slate-900 mt-1">
              Modules & Sous-Modules Dédiés à Votre Fonction
            </h3>
            <p className="text-xs text-slate-600">
              Accès directs aux modules autorisés par l'arrêté ministériel pour votre niveau hiérarchique.
            </p>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg border border-slate-200">
            {linkDef.modulesHabilites.length} Modules Habilités
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pt-2">
          {linkDef.modulesHabilites.map(modId => (
            <div
              key={modId}
              onClick={() => onNavigateToModule && onNavigateToModule(modId)}
              className="p-3.5 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-xs transition-all bg-slate-50/70 hover:bg-white cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-200">
                  {modId}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 transition-colors" />
              </div>
              <div className="mt-3">
                <div className="text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                  {modId.replace(/_/g, ' ')}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                  <span>Habilitation pleine</span>
                  <span>·</span>
                  <span className="text-emerald-700 font-bold">Actif</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Moteur de Formulaire Maître & Sous-Formulaires Métier Intégré */}
      <div 
        className="rounded-2xl border bg-white shadow-sm overflow-hidden"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        {/* En-tête officiel du formulaire maître */}
        <div 
          className="p-5 border-b"
          style={{ 
            backgroundColor: currentTheme.colors.bgSurface, 
            borderColor: currentTheme.colors.borderColorHex 
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                  {config.codeFormulaire}
                </span>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  {config.badgeLoi}
                </span>
                {config.nombreChampsAjoutes && (
                  <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 tabular-nums">
                    +{config.nombreChampsAjoutes} champs interconnectés
                  </span>
                )}
              </div>
              <h3 className="text-lg font-black text-slate-900">
                {config.titreMaster}
              </h3>
              <p className="text-xs text-slate-600 max-w-3xl">
                {config.description}
                {config.cleUniciteComposite && (
                  <span className="block font-mono text-[11px] text-slate-500 mt-0.5">
                    Clé anti-doublon : {config.cleUniciteComposite}
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSaveDraft}
                disabled={isSubmitting}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-slate-600" />
                Enregistrer Brouillon
              </button>
              <button
                onClick={handleSubmitToSuperior}
                disabled={isSubmitting}
                className="px-3.5 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-2xs hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: currentTheme.colors.accentPrimary }}
              >
                <Send className="w-3.5 h-3.5" />
                Transmettre à {linkDef.superieurAdminTitre}
              </button>
              <button
                onClick={handleExportPdf}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                Imprimer (PDF)
              </button>
            </div>
          </div>

          {successMsg && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-300 text-rose-900 rounded-xl text-xs font-bold flex items-center gap-2">
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Corps 1 : Champs du Formulaire Maître */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/50 space-y-4">
          <div className="text-xs font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-amber-700" />
            Données Administratives Maîtresses (Tête de Dossier)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {config.champsMaster.map(champ => (
              <div key={champ.id} className={champ.type === 'textarea' ? 'md:col-span-2 lg:col-span-3' : ''}>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {champ.label} {champ.requis && <span className="text-red-500">*</span>}
                </label>
                {champ.type === 'select' ? (
                  <select
                    value={masterState[champ.id] || ''}
                    onChange={(e) => handleMasterChange(champ.id, e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    {champ.options?.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : champ.type === 'textarea' ? (
                  <VoiceTextarea
                    rows={2}
                    value={masterState[champ.id] || ''}
                    onChangeValue={(val) => handleMasterChange(champ.id, val)}
                    placeholder={champ.placeholder || "Saisie manuelle ou dictée vocale au micro..."}
                  />
                ) : (
                  <VoiceInput
                    type={champ.type}
                    isNumeric={champ.type === 'number'}
                    value={masterState[champ.id] || ''}
                    onChangeValue={(val) => handleMasterChange(champ.id, val)}
                    placeholder={champ.placeholder || "Saisie manuelle ou dictée vocale au micro..."}
                  />
                )}
                {champ.description && (
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                    {champ.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          <InterconnectedSigeaFieldsBlock
            moduleId={linkDef.modulesHabilites[0] || 'GOUVERNANCE'}
            subModuleId={config.codeFormulaire}
            domaineDedup="FORMULAIRE_MAITRE"
            idExclu={lastSavedRef || undefined}
            values={masterState}
            onChange={handleMasterChange}
            compact={true}
            defaultExpanded={false}
          />
        </div>

        {/* Corps 2 : Sous-Formulaire Interactif en Tableau avec Lignes et Totaux */}
        <div className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="text-xs font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-blue-700" />
                  {config.sousFormulaireTitre} ({rows.length} lignes)
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                  <Mic className="w-2.5 h-2.5 text-emerald-600" />
                  Dictée Vocale Active
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {config.sousFormulaireDescription} (Saisie clavier ou dictée vocale directe dans chaque cellule).
              </p>
            </div>
            <button
              onClick={handleAddRow}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5 self-start cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter une Ligne
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                  <th className="p-3 w-10 text-center">#</th>
                  {config.sousFormulaireColonnes.map(col => (
                    <th key={col.id} className="p-3">
                      {col.label}
                    </th>
                  ))}
                  <th className="p-3 w-12 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3 text-center font-mono font-bold text-slate-400 text-[11px]">
                      {idx + 1}
                    </td>
                    {config.sousFormulaireColonnes.map(col => (
                      <td key={col.id} className="p-2">
                        {col.type === 'select' ? (
                          <select
                            value={row[col.id] || ''}
                            onChange={(e) => handleRowChange(idx, col.id, e.target.value)}
                            className="w-full text-xs p-1.5 rounded border border-slate-300 bg-white font-medium"
                          >
                            <option value="">Sélectionner...</option>
                            {col.options?.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <VoiceInput
                            type={col.type === 'number' ? 'number' : 'text'}
                            isNumeric={col.type === 'number'}
                            value={row[col.id] ?? ''}
                            onChangeValue={(val) => handleRowChange(idx, col.id, col.type === 'number' ? parseFloat(val) || 0 : val)}
                            placeholder={col.placeholder || "Dicter ou saisir..."}
                            className={col.type === 'number' ? 'font-mono font-bold text-right' : 'font-medium'}
                          />
                        )}
                      </td>
                    ))}
                    <td className="p-2 text-center">
                      <button
                        onClick={() => handleRemoveRow(idx)}
                        disabled={rows.length <= 1}
                        title="Supprimer la ligne"
                        className="p-1 rounded text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

              {/* Ligne des Totaux Automatisés */}
              {config.colonnesTotal && config.colonnesTotal.length > 0 && (
                <tfoot>
                  <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900">
                    <td className="p-3 text-center text-xs text-slate-500">Σ</td>
                    {config.sousFormulaireColonnes.map(col => {
                      const isTotalCol = config.colonnesTotal?.includes(col.id);
                      return (
                        <td key={col.id} className="p-3">
                          {isTotalCol ? (
                            <div className="font-mono text-xs text-right font-black text-amber-900">
                              {(totals[col.id] || 0).toLocaleString('fr-FR')}
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">Total consolidé</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-3"></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Cartouche récapitulatif & visa hiérarchique */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-700" />
              <span className="font-bold text-slate-800">
                Calculs républicains en temps réel opposables au journal d'audit WORM.
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <span>Signataire Habilité :</span>
              <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                {currentUser.prenom} {currentUser.nom} ({linkDef.titreCourt})
              </span>
            </div>
          </div>
        </div>
      </div>

      <AntiDoublonModal
        isOpen={isAntiDoublonModalOpen}
        onClose={() => setIsAntiDoublonModalOpen(false)}
        conflit={conflitDoublon}
        donneesSaisies={masterState}
        onCorrigerSaisie={() => setIsAntiDoublonModalOpen(false)}
      />
    </div>
  );
};
