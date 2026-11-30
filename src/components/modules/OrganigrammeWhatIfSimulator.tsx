/**
 * SIGEA-MEN Niger - Simulateur 'What-If' de Restructuration d'Organigramme & Chaîne d'Approbation
 * Permet aux administrateurs de simuler l'impact d'une restructuration de service
 * (déplacement, fusion, scission, création) sur les circuits de visas réglementaires,
 * les délais d'instruction, la charge de travail et la conformité à la Loi 2007-26
 * AVANT de valider les changements dans l'organigramme ministériel.
 */

import React, { useState, useMemo } from 'react';
import { 
  GitBranch, 
  GitMerge, 
  ArrowRight, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Sliders, 
  Sparkles, 
  Building2, 
  ShieldCheck, 
  Play, 
  RotateCcw, 
  Check, 
  FileText, 
  Download, 
  Printer, 
  HelpCircle, 
  Layers, 
  Zap, 
  X,
  PlusCircle,
  Eye,
  Landmark,
  Scale
} from 'lucide-react';
import { 
  WhatIfSimulationScenario, 
  WhatIfChaineImpact, 
  TypeOperationWhatIf, 
  SIGEAUser 
} from '../../types/sigea';
import { StatutoryComplianceService } from '../../services/statutoryComplianceService';
import { AdminPlatformService, StructureOrganigrammeNode } from '../../services/adminPlatformService';
import { AdminPushNotificationService } from '../../services/adminPushNotificationService';

interface OrganigrammeWhatIfSimulatorProps {
  currentUser: SIGEAUser;
  onOrganigrammeUpdated?: () => void;
  initialSourceId?: string;
  initialTargetId?: string;
  initialOperationType?: TypeOperationWhatIf;
  isModalMode?: boolean;
  onCloseModal?: () => void;
}

export const OrganigrammeWhatIfSimulator: React.FC<OrganigrammeWhatIfSimulatorProps> = ({
  currentUser,
  onOrganigrammeUpdated,
  initialSourceId,
  initialTargetId,
  initialOperationType,
  isModalMode,
  onCloseModal
}) => {
  const [scenarios, setScenarios] = useState<WhatIfSimulationScenario[]>(
    StatutoryComplianceService.getScenariosWhatIf()
  );
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(scenarios[0]?.id || '');
  const [structures] = useState<StructureOrganigrammeNode[]>(AdminPlatformService.getStructuresOrganigramme());

  // Formulaire nouveau scénario personnalisé
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customTypeOp, setCustomTypeOp] = useState<TypeOperationWhatIf>(initialOperationType || 'DEPLACEMENT_SERVICE');
  const [customSourceId, setCustomSourceId] = useState<string>(initialSourceId || structures[4]?.id || 'STR-MEN-DEXCO');
  const [customTargetId, setCustomTargetId] = useState<string>(initialTargetId || structures[3]?.id || 'STR-MEN-SG');
  const [customTitre, setCustomTitre] = useState('');

  // Initialisation dynamique lors du passage d'une source et cible (ex: via Drag & Drop ou action de l'organigramme)
  React.useEffect(() => {
    if (initialSourceId && initialTargetId) {
      const srcNode = structures.find(s => s.id === initialSourceId);
      const tgtNode = structures.find(s => s.id === initialTargetId);
      if (srcNode && tgtNode && srcNode.id !== tgtNode.id) {
        const generatedSim = StatutoryComplianceService.simulerRestructuration(
          initialOperationType || 'DEPLACEMENT_SERVICE',
          srcNode,
          tgtNode,
          `Simulation Immédiate : Déplacement de « ${srcNode.nom} » vers « ${tgtNode.nom} »`
        );
        setScenarios(prev => [generatedSim, ...prev.filter(p => p.id !== generatedSim.id)]);
        setSelectedScenarioId(generatedSim.id);
        setCustomSourceId(srcNode.id);
        setCustomTargetId(tgtNode.id);
        if (initialOperationType) setCustomTypeOp(initialOperationType);
      }
    } else if (initialSourceId) {
      const srcNode = structures.find(s => s.id === initialSourceId);
      if (srcNode) {
        const potentialTarget = structures.find(s => s.id !== srcNode.id && (s.type === 'SECRETARIAT_GENERAL' || s.type === 'CABINET_MINISTRE')) || structures[0];
        if (potentialTarget && srcNode.id !== potentialTarget.id) {
          const generatedSim = StatutoryComplianceService.simulerRestructuration(
            'DEPLACEMENT_SERVICE',
            srcNode,
            potentialTarget,
            `Simulation : Rattachement de « ${srcNode.nom} » sous « ${potentialTarget.nom} »`
          );
          setScenarios(prev => [generatedSim, ...prev.filter(p => p.id !== generatedSim.id)]);
          setSelectedScenarioId(generatedSim.id);
          setCustomSourceId(srcNode.id);
          setCustomTargetId(potentialTarget.id);
        }
      }
    }
  }, [initialSourceId, initialTargetId, initialOperationType, structures]);

  // Notification & Feedback
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const selectedScenario = useMemo(() => {
    return scenarios.find(s => s.id === selectedScenarioId) || scenarios[0];
  }, [scenarios, selectedScenarioId]);

  // Handler création scénario custom
  const handleCreateCustomScenario = (e: React.FormEvent) => {
    e.preventDefault();
    const source = structures.find(s => s.id === customSourceId);
    const target = structures.find(s => s.id === customTargetId);

    if (!source || !target) {
      setNotification({ type: 'error', message: 'Veuillez sélectionner une structure source et une structure cible valides.' });
      setTimeout(() => setNotification(null), 4000);
      return;
    }

    if (source.id === target.id) {
      setNotification({ type: 'error', message: 'La structure source et la structure cible ne peuvent pas être identiques.' });
      setTimeout(() => setNotification(null), 4000);
      return;
    }

    const newScenario = StatutoryComplianceService.simulerRestructuration(
      customTypeOp,
      source,
      target,
      customTitre.trim() || undefined
    );

    const updated = [newScenario, ...scenarios];
    setScenarios(updated);
    StatutoryComplianceService.saveScenariosWhatIf(updated);
    setSelectedScenarioId(newScenario.id);
    setIsCustomModalOpen(false);

    setNotification({
      type: 'success',
      message: `Scénario « ${newScenario.titre} » simulé avec succès ! Consultez les impacts ci-dessous.`
    });
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler application officielle de la restructuration dans l'organigramme
  const handleApplyRestructuring = async () => {
    if (!selectedScenario) return;

    const confirmApply = window.confirm(
      `CONFIRMATION MINISTÉRIELLE SOLENNELLE :\n\n` +
      `Êtes-vous certain de vouloir APPLIQUER RÉELLEMENT cette restructuration dans l'organigramme officiel du MEN ?\n\n` +
      `Scénario : ${selectedScenario.titre}\n` +
      `Source : ${selectedScenario.sourceStructureNom}\n` +
      `Cible : ${selectedScenario.targetStructureNom}\n\n` +
      `Cette opération modifiera les chaînes d'approbation et sera scellée au journal d'audit WORM (Loi 2007-26).`
    );

    if (!confirmApply) return;

    setIsApplying(true);
    const res = await StatutoryComplianceService.appliquerSimulationDansOrganigramme(
      selectedScenario,
      currentUser
    );

    if (res.succes) {
      setNotification({
        type: 'success',
        message: res.message
      });

      // Émission de notification push d'alerte ministérielle
      AdminPushNotificationService.emettreNotificationPush({
        typeEvenement: 'CHAINE_APPROBATION',
        titre: `Chaîne d'approbation réajustée (Simulation What-If validée)`,
        message: `La restructuration de « ${selectedScenario.sourceStructureNom} » sous « ${selectedScenario.targetStructureNom} » a été officiellement appliquée. Score de fluidité : ${selectedScenario.scoreFluiditeApres}%. Circuits de visas recalculés.`,
        severite: 'URGENT',
        destinatairesRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_TECH', 'ROLE_DG_ENSEIGNEMENTS', 'ROLE_DREN'],
        lienModuleCible: 'ADMIN_PLATEFORME',
        declencheurAdmin: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`,
        referenceDocumentaire: 'Décret Réorganisation Organigramme / Simulation Validée'
      }, currentUser);

      if (onOrganigrammeUpdated) {
        onOrganigrammeUpdated();
      }
      if (onCloseModal) {
        setTimeout(() => {
          onCloseModal();
        }, 1500);
      }
    } else {
      setNotification({
        type: 'error',
        message: res.erreur || 'Erreur lors de l\'application de la restructuration.'
      });
    }
    setIsApplying(false);
    setTimeout(() => setNotification(null), 6000);
  };

  // Export Fiche d'Impact Simulation
  const handleExportImpact = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedScenario, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `SIMULATION_WHATIF_${selectedScenario.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 shadow-md animate-fadeIn ${
          notification.type === 'success' 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
            : 'bg-rose-50 border-rose-300 text-rose-900'
        }`}>
          <div className="flex items-center gap-2 text-xs font-bold">
            {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-rose-600" />}
            {notification.message}
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Régalien du Simulateur What-If */}
      <div className="bg-white rounded-2xl border-2 border-indigo-700/30 p-6 shadow-xs relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-50 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-indigo-900 text-white shadow-2xs">
                <GitBranch className="w-3.5 h-3.5" />
                SIMULATEUR WHAT-IF
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                Aide à la Décision Ministérielle
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                Loi 2007-26 & Arrêté 0117/MEN
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <GitMerge className="w-6 h-6 text-indigo-700" />
              Simulateur 'What-If' : Restructuration de Service & Impact sur les Chaînes d'Approbation
            </h2>

            <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
              Testez et mesurez en temps réel l'impact d'une réorganisation administrative (déplacement d'une direction, fusion de structures, création d'échelon) sur la <strong>chaîne d'approbation ministérielle</strong>, les <strong>délais moyens d'instruction</strong>, la <strong>charge de travail des signataires</strong> et la <strong>légalité républicaine</strong> avant toute validation officielle dans le SIGEA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all hover:scale-102"
            >
              <PlusCircle className="w-4 h-4 text-indigo-200" />
              Configurer une Simulation Personnalisée
            </button>

            <button
              type="button"
              onClick={handleExportImpact}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-2 border border-slate-300 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Exporter Fiche d'Impact
            </button>

            {isModalMode && onCloseModal && (
              <button
                type="button"
                onClick={onCloseModal}
                className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
                Fermer sans Valider
              </button>
            )}
          </div>
        </div>

        {isModalMode && (
          <div className="mt-4 p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-700 shrink-0" />
            <span>
              <strong>Contrôle Pré-Validation Actif :</strong> Vous testez l'impact direct de la restructuration sur les circuits de visas et la charge de travail. Cliquez sur « Valider & Appliquer » pour inscrire définitivement la décision au journal WORM et recalculer les chaînes d'approbation.
            </span>
          </div>
        )}

        {/* Baromètre de Synthèse du Scénario Sélectionné */}
        {selectedScenario && (
          <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Fluidité Avant</span>
              <div className="text-xl font-black text-slate-700">{selectedScenario.scoreFluiditeAvant}%</div>
              <div className="text-[10px] text-slate-500">Score de réactivité</div>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
              <span className="text-[10px] text-indigo-900 font-semibold uppercase">Fluidité Simulée</span>
              <div className="text-xl font-black text-indigo-900">{selectedScenario.scoreFluiditeApres}%</div>
              <div className={`text-[10px] font-bold ${selectedScenario.scoreFluiditeApres >= selectedScenario.scoreFluiditeAvant ? 'text-emerald-700' : 'text-rose-700'}`}>
                {selectedScenario.scoreFluiditeApres >= selectedScenario.scoreFluiditeAvant ? `+${selectedScenario.scoreFluiditeApres - selectedScenario.scoreFluiditeAvant}% de gain` : `${selectedScenario.scoreFluiditeApres - selectedScenario.scoreFluiditeAvant}% régression`}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Variation Charge Cible</span>
              <div className="text-xl font-black text-slate-900">
                {selectedScenario.variationChargeTravailCible > 0 ? `+${selectedScenario.variationChargeTravailCible}%` : `${selectedScenario.variationChargeTravailCible}%`}
              </div>
              <div className="text-[10px] text-slate-500">Volume de dossiers</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Risque Réglementaire</span>
              <div className={`text-xl font-black ${
                selectedScenario.indiceRisqueJuridique === 'FAIBLE' || selectedScenario.indiceRisqueJuridique === 'TRES_FAIBLE' 
                  ? 'text-emerald-700' 
                  : 'text-rose-700'
              }`}>
                {selectedScenario.indiceRisqueJuridique}
              </div>
              <div className="text-[10px] text-slate-500">Loi 2007-26 & FP</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Avis de Faisabilité</span>
              <div className="flex items-center gap-2 pt-0.5">
                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  selectedScenario.statutFaisabilite === 'RECOMMANDÉ' 
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                    : selectedScenario.statutFaisabilite === 'SOUS_CONDITION'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-rose-100 text-rose-900 border border-rose-300'
                }`}>
                  {selectedScenario.statutFaisabilite}
                </span>
                <span className="text-[10px] text-slate-600 line-clamp-1">
                  {selectedScenario.syntheseImpactAvis}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sélecteur des Scénarios de Test */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-700" />
            Bibliothèque des Scénarios de Restructuration Simulés :
          </span>
          <span className="text-[11px] text-slate-500 font-mono">
            {scenarios.length} scénario(s) enregistré(s)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {scenarios.map((scen) => (
            <button
              key={scen.id}
              onClick={() => setSelectedScenarioId(scen.id)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                selectedScenarioId === scen.id
                  ? 'border-2 border-indigo-700 bg-indigo-50/50 shadow-xs'
                  : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-slate-700 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                    {scen.typeOperation.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                    scen.statutFaisabilite === 'RECOMMANDÉ' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                  }`}>
                    {scen.statutFaisabilite}
                  </span>
                </div>
                <div className="font-bold text-slate-900 text-xs line-clamp-2">{scen.titre}</div>
                <p className="text-[10px] text-slate-500 line-clamp-2">{scen.description}</p>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Fluidité :</span>
                <strong className={`font-mono font-black ${scen.scoreFluiditeApres >= scen.scoreFluiditeAvant ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {scen.scoreFluiditeAvant}% → {scen.scoreFluiditeApres}%
                </strong>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* --- VISUALISATION COMPARATIVE CÔTE À CÔTE DE LA CHAÎNE D'APPROBATION --- */}
      {selectedScenario && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  {selectedScenario.id}
                </span>
                <h3 className="text-base font-black text-slate-900">{selectedScenario.titre}</h3>
              </div>
              <p className="text-xs text-slate-600 mt-1">{selectedScenario.description}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleApplyRestructuring}
                disabled={isApplying}
                className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-all hover:scale-102 disabled:opacity-50"
              >
                {isApplying ? <Clock className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Valider & Appliquer dans l'Organigramme
              </button>
            </div>
          </div>

          {/* Analyse des Chaînes Impactées */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-emerald-700" />
              Comparaison Directe des Chaînes d'Approbation (Avant vs Après Restructuration) :
            </h4>

            {selectedScenario.impactsChaines.map((impact) => (
              <div key={impact.chaineId} className="rounded-xl border border-slate-200 p-5 bg-slate-50/50 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">{impact.chaineCode}</span>
                    <h5 className="font-black text-slate-900 text-sm">{impact.chaineNom}</h5>
                    <div className="text-[11px] text-slate-500">Domaine de compétence : {impact.domaine}</div>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500">Délai d'instruction :</span>
                      <div className="font-mono font-black text-slate-800">
                        {impact.ancienDelaiTotalJours}j → <span className={impact.gainOuPerteDelaiJours <= 0 ? 'text-emerald-800' : 'text-rose-800'}>{impact.nouveauDelaiTotalJours}j</span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      impact.gainOuPerteDelaiJours <= 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                    }`}>
                      {impact.gainOuPerteDelaiJours <= 0 ? `${impact.gainOuPerteDelaiJours} jours (Gain)` : `+${impact.gainOuPerteDelaiJours} jours (Retard)`}
                    </span>
                  </div>
                </div>

                {/* Circuit Côte à Côte */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Chaîne Actuelle */}
                  <div className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 uppercase text-[10px] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Chaîne d'Approbation ACTUELLE ({impact.anciennesEtapes.length} étapes)
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">{impact.ancienDelaiTotalJours} jours</span>
                    </div>

                    <div className="space-y-1.5">
                      {impact.anciennesEtapes.map((etape) => (
                        <div key={etape.ordre} className="flex items-center gap-2 p-2 rounded-md bg-slate-50 border border-slate-100 text-xs">
                          <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                            {etape.ordre}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-slate-800 text-[11px] truncate">{etape.libelleEtape}</div>
                            <div className="text-[10px] text-slate-500">{etape.roleLabel} (Niv. {etape.niveau})</div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">{etape.delaiJours}j</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chaîne Simulée What-If */}
                  <div className="p-3.5 rounded-lg bg-indigo-50/40 border-2 border-indigo-200 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-indigo-950 uppercase text-[10px] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-700" />
                        Chaîne Simulée WHAT-IF ({impact.nouvellesEtapes.length} étapes)
                      </span>
                      <span className="font-mono text-[10px] font-bold text-indigo-900">{impact.nouveauDelaiTotalJours} jours</span>
                    </div>

                    <div className="space-y-1.5">
                      {impact.nouvellesEtapes.map((etape) => (
                        <div key={etape.ordre} className="flex items-center gap-2 p-2 rounded-md bg-white border border-indigo-100 text-xs shadow-2xs">
                          <span className="w-5 h-5 rounded-full bg-indigo-800 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {etape.ordre}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-indigo-950 text-[11px] truncate">{etape.libelleEtape}</div>
                            <div className="text-[10px] text-indigo-700">{etape.roleLabel} (Niv. {etape.niveau})</div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-indigo-900 shrink-0">{etape.delaiJours}j</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Diagnostics de Goulots et Alertes Légales */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-700 uppercase flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-600" />
                      Goulots d'Étranglement & Points de Vigilance :
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-600">
                      {impact.goulotsEtranglementDetectes.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-700 uppercase flex items-center gap-1">
                      <Scale className="w-3 h-3 text-emerald-700" />
                      Conformité Statutaire Républicaine (Loi 2007-26) :
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-600">
                      {impact.alertesConformiteReglementaire.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- MODAL CONFIGURATION SCÉNARIO PERSONNALISÉ --- */}
      {isCustomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <GitBranch className="w-5 h-5 text-indigo-700" />
                <h3 className="font-black text-slate-900 text-sm">
                  Nouvelle Simulation 'What-If' d'Organigramme
                </h3>
              </div>
              <button onClick={() => setIsCustomModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomScenario} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Titre explicatif du scénario :</label>
                <input
                  type="text"
                  value={customTitre}
                  onChange={(e) => setCustomTitre(e.target.value)}
                  placeholder="Ex: Rallongement ou court-circuitage hiérarchique..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Type d'opération organisationnelle :</label>
                <select
                  value={customTypeOp}
                  onChange={(e) => setCustomTypeOp(e.target.value as TypeOperationWhatIf)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-white"
                >
                  <option value="DEPLACEMENT_SERVICE">Déplacement d'un Service / Direction vers une autre tutelle</option>
                  <option value="CREATION_NOUVELLE_DIRECTION">Création d'une nouvelle Direction / Échelon central</option>
                  <option value="FUSION_STRUCTURES">Fusion de deux structures administratives</option>
                  <option value="SUPPRESSION_ECHELON_INTERMEDIAIRE">Suppression d'un échelon intermédiaire (Reporting direct)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Structure Source (qui sera restructurée) :</label>
                <select
                  value={customSourceId}
                  onChange={(e) => setCustomSourceId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-white"
                >
                  {structures.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nom} ({s.codeStructure} · Niv. {s.niveau})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Structure Cible (nouvelle tutelle hiérarchique) :</label>
                <select
                  value={customTargetId}
                  onChange={(e) => setCustomTargetId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-white"
                >
                  {structures.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nom} ({s.codeStructure} · Niv. {s.niveau})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900 leading-relaxed">
                Ce simulateur recalculera automatiquement le nombre d'étapes de validation, le délai moyen total, les nouveaux goulots d'étranglement et la conformité légale à la <strong>Loi 2007-26</strong>.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white font-bold flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Play className="w-4 h-4" />
                  Calculer la Simulation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
