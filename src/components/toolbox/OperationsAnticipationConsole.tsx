/**
 * Console Universelle d'Opérations Avancées, Anticipation, Coordination Inter-Directions,
 * Opérations Interministérielles, Suivi-Évaluation (S&E) & Indicateurs Multi-Niveaux.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  ArrowRight,
  CheckCircle2,
  Plus,
  Send,
  Search,
  Building2,
  Landmark,
  BarChart3,
  ClipboardCheck,
  FileSpreadsheet,
  FileDown,
  AlertTriangle,
  RefreshCw,
  Layers,
  Filter
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import {
  OperationsAnticipationService,
  AdminIndicatorLevel,
  InterDirectionRequestStatus
} from '../../services/operationsAnticipationService';
import { PARTNER_MINISTRIES_PREROGATIVES, MinisterePartenaireCode } from '../../data/nigerTerritorialCrisisReferralData';

export type AnticipationConsoleTab =
  | 'ANTICIPATION'
  | 'INTER_DIRECTIONS'
  | 'INTERMINISTERIEL'
  | 'SUIVI_EVALUATION'
  | 'INDICATEURS_ETENDUS';

interface OperationsAnticipationConsoleProps {
  currentUser: SIGEAUser;
  activeModuleId?: string;
  initialTab?: AnticipationConsoleTab;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

const NIVEAU_OPTIONS: { id: AdminIndicatorLevel | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tous les 5 Niveaux' },
  { id: 'NIVEAU_1_CABINET_SG', label: '1. Cabinet & SG' },
  { id: 'NIVEAU_2_DIRECTIONS_CENTRALES', label: '2. Directions Centrales' },
  { id: 'NIVEAU_3_DREN_REGION', label: '3. 8 DREN Régionales' },
  { id: 'NIVEAU_4_DDEN_ICEP_COMMUNE', label: '4. DDEN / ICEP / Communes' },
  { id: 'NIVEAU_5_ETABLISSEMENT_VILLAGE', label: '5. Écoles, Villages & COGES' }
];

export const OperationsAnticipationConsole: React.FC<OperationsAnticipationConsoleProps> = ({
  currentUser,
  activeModuleId = 'DASHBOARD',
  initialTab = 'ANTICIPATION',
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<AnticipationConsoleTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyCurrentModule, setOnlyCurrentModule] = useState(false);
  const [niveauFilter, setNiveauFilter] = useState<AdminIndicatorLevel | 'ALL'>('ALL');
  const [domaineFilter, setDomaineFilter] = useState<string>('ALL');
  const [meFilter, setMeFilter] = useState<string>('ALL');
  const [toast, setToast] = useState<string | null>(null);
  const [, setVersion] = useState(0);

  // Sync tab when prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Reactive subscription to OperationsAnticipationService
  useEffect(() => {
    return OperationsAnticipationService.subscribe(() => setVersion(v => v + 1));
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const contextSummary = OperationsAnticipationService.getModuleContextSummary(activeModuleId);

  // Form states : Nouvelle Activité Anticipée
  const [showNewActForm, setShowNewActForm] = useState(false);
  const [actTitre, setActTitre] = useState('');
  const [actHorizon, setActHorizon] = useState<'EN_COURS' | 'SUIVANT_J7' | 'ANTICIPE_J30'>('SUIVANT_J7');
  const [actPriorite, setActPriorite] = useState<'CRITIQUE' | 'HAUTE' | 'NORMALE'>('HAUTE');
  const [actDirection, setActDirection] = useState('DEP / DREN');
  const [actActionConcrete, setActActionConcrete] = useState('');

  // Form states : Nouvelle Demande / Rapport Inter-Direction
  const [showNewIdrForm, setShowNewIdrForm] = useState(false);
  const [idrType, setIdrType] = useState<'DEMANDE_ARBITRAGE' | 'RAPPORT_CONSOLIDE' | 'REQUISITION_MOYENS' | 'TRANSMISSION_DOSSIER' | 'ALERTE_CONFORMITE'>('DEMANDE_ARBITRAGE');
  const [idrDest, setIdrDest] = useState('DRH (Ressources Humaines)');
  const [idrObjet, setIdrObjet] = useState('');
  const [idrResume, setIdrResume] = useState('');

  // Form states : Nouvelle Opération Interministérielle
  const [showNewInterMinForm, setShowNewInterMinForm] = useState(false);
  const [imMinCode, setImMinCode] = useState<MinisterePartenaireCode>('ACTION_SOCIALE_PROTECTION');
  const [imTitre, setImTitre] = useState('');
  const [imRegion, setImRegion] = useState('Tillabéri');
  const [imJalon, setImJalon] = useState('');

  // Inline M&E edit state
  const [editingMeId, setEditingMeId] = useState<string | null>(null);
  const [editingMeVal, setEditingMeVal] = useState<string>('');
  const [editingMeNote, setEditingMeNote] = useState<string>('');

  const q = searchQuery.toLowerCase().trim();

  const filteredActivities = useMemo(() => {
    return contextSummary.activities.filter(a => {
      if (onlyCurrentModule && a.moduleId !== activeModuleId) return false;
      if (!q) return true;
      return (
        a.titre.toLowerCase().includes(q) ||
        a.directionResponsable.toLowerCase().includes(q) ||
        a.prochaineActionConcrete.toLowerCase().includes(q)
      );
    });
  }, [contextSummary.activities, onlyCurrentModule, activeModuleId, q]);

  const filteredInterDir = useMemo(() => {
    return contextSummary.interDirectionRequests.filter(r => {
      if (onlyCurrentModule && r.moduleSourceId !== activeModuleId && r.moduleCibleId !== activeModuleId) return false;
      if (!q) return true;
      return (
        r.objet.toLowerCase().includes(q) ||
        r.directionEmettrice.toLowerCase().includes(q) ||
        r.directionDestinataire.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q)
      );
    });
  }, [contextSummary.interDirectionRequests, onlyCurrentModule, activeModuleId, q]);

  const filteredInterMin = useMemo(() => {
    return contextSummary.interministerialOps.filter(o => {
      if (onlyCurrentModule && o.moduleMENLie !== activeModuleId) return false;
      if (!q) return true;
      return (
        o.titreOperation.toLowerCase().includes(q) ||
        o.ministerePartenaireSigle.toLowerCase().includes(q) ||
        o.regionCible.toLowerCase().includes(q)
      );
    });
  }, [contextSummary.interministerialOps, onlyCurrentModule, activeModuleId, q]);

  const filteredMeOps = useMemo(() => {
    return contextSummary.meOperations.filter(m => {
      if (onlyCurrentModule && m.moduleId !== activeModuleId) return false;
      if (meFilter !== 'ALL' && m.statutSE !== meFilter) return false;
      if (!q) return true;
      return (
        m.titreOperation.toLowerCase().includes(q) ||
        m.directionResponsable.toLowerCase().includes(q) ||
        m.codeOperation.toLowerCase().includes(q)
      );
    });
  }, [contextSummary.meOperations, onlyCurrentModule, activeModuleId, meFilter, q]);

  const filteredIndicators = useMemo(() => {
    return OperationsAnticipationService.getExtendedIndicators(niveauFilter, domaineFilter).filter(ind => {
      if (onlyCurrentModule && ind.moduleSourceId !== activeModuleId) return false;
      if (!q) return true;
      return (
        ind.libelle.toLowerCase().includes(q) ||
        ind.code.toLowerCase().includes(q) ||
        ind.besoinStatistiqueAnticipe.toLowerCase().includes(q)
      );
    });
  }, [niveauFilter, domaineFilter, onlyCurrentModule, activeModuleId, q]);

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitre.trim()) return;
    OperationsAnticipationService.addActivity(
      {
        moduleId: activeModuleId,
        titre: actTitre.trim(),
        description: `Activité planifiée depuis le module ${activeModuleId} par ${currentUser.prenom} ${currentUser.nom}.`,
        responsableRole: currentUser.role,
        directionResponsable: actDirection,
        priorite: actPriorite,
        horizon: actHorizon,
        echeanceDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        baseLegale: 'Loi 98-12 · CCT V5.0',
        prochaineActionConcrete: actActionConcrete.trim() || 'Instruction opérationnelle et visa hiérarchique',
        acteursImpactes: [currentUser.structureNom, actDirection]
      },
      currentUser
    );
    setActTitre('');
    setActActionConcrete('');
    setShowNewActForm(false);
    notify('Nouvelle activité anticipée enregistrée et indexée dans le journal WORM.');
  };

  const handleCreateInterDir = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idrObjet.trim()) return;
    OperationsAnticipationService.addInterDirectionRequest(
      {
        typeFlux: idrType,
        directionEmettrice: currentUser.structureNom || activeModuleId,
        directionDestinataire: idrDest,
        moduleSourceId: activeModuleId,
        moduleCibleId: idrDest.startsWith('DRH') ? 'DRH' : idrDest.startsWith('DAF') ? 'DAF' : idrDest.startsWith('DEP') ? 'DEP' : 'WORKFLOWS',
        objet: idrObjet.trim(),
        resumeDemande: idrResume.trim() || `Transmission formelle depuis ${activeModuleId}.`,
        priorite: 'HAUTE',
        echeanceSLA: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
        auteurNom: `${currentUser.prenom} ${currentUser.nom}`
      },
      currentUser
    );
    setIdrObjet('');
    setIdrResume('');
    setShowNewIdrForm(false);
    notify('Saisine / rapport inter-directions transmis avec accusé WORM.');
  };

  const handleCreateInterMin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imTitre.trim()) return;
    const minSpec = PARTNER_MINISTRIES_PREROGATIVES.find(m => m.code === imMinCode);
    OperationsAnticipationService.addInterministerialOperation(
      {
        ministerePartenaireCode: imMinCode,
        directionPartenaire: minSpec?.directionPointFocal || 'Direction Partenaire Compétente',
        directionMENPilote: currentUser.structureNom || 'Direction MEN',
        titreOperation: imTitre.trim(),
        regionCible: imRegion,
        beneficiairesEstimes: 250,
        echeance: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        prochainJalon: imJalon.trim() || 'Réunion de coordination commission mixte'
      },
      currentUser
    );
    setImTitre('');
    setImJalon('');
    setShowNewInterMinForm(false);
    notify('Opération conjointe interministérielle enregistrée.');
  };

  const handleSaveMeUpdate = (id: string) => {
    const val = Number(editingMeVal);
    if (Number.isNaN(val) || val < 0) return;
    OperationsAnticipationService.updateMEOperationProgress(id, val, editingMeNote.trim() || undefined, currentUser);
    setEditingMeId(null);
    setEditingMeVal('');
    setEditingMeNote('');
    notify('Évaluation S&E mise à jour et scellée dans le journal d’audit.');
  };

  return (
    <div className="space-y-4 text-slate-900 dark:text-slate-100">
      {/* En-tête de synthèse & Exports globaux */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
            Centre d’Opérations Avancées, Anticipation & Suivi-Évaluation Multi-Niveaux
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            <span>Contexte : <strong className="text-slate-900 dark:text-white">{activeModuleId.replace(/_/g, ' ')}</strong></span>
            <span aria-hidden="true">·</span>
            <span>{contextSummary.counts.activeTasks} tâches en cours / {contextSummary.counts.upcomingTasks} anticipées</span>
            <span aria-hidden="true">·</span>
            <span>{contextSummary.counts.pendingInterDir} saisines inter-directions</span>
            <span aria-hidden="true">·</span>
            <span>{EXTENDED_COUNT_LABEL(OperationsAnticipationService.getExtendedIndicators().length)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              OperationsAnticipationService.exportExtendedIndicatorsExcel(niveauFilter, currentUser);
              notify('Classeur Excel Multi-Niveaux & S&E téléchargé.');
            }}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel S&E & Indicateurs</span>
          </button>

          <button
            type="button"
            onClick={() => {
              OperationsAnticipationService.exportOperationsMEPdf(currentUser);
              notify('Rapport PDF Certifié Suivi-Évaluation généré.');
            }}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Rapport PDF S&E</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast(null)} className="text-xs underline cursor-pointer">
            Fermer
          </button>
        </div>
      )}

      {/* Onglets fonctionnels */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setActiveTab('ANTICIPATION')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
            activeTab === 'ANTICIPATION'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          <span>1. Activités & Tâches Suivantes ({contextSummary.activities.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INTER_DIRECTIONS')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
            activeTab === 'INTER_DIRECTIONS'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-blue-600" />
          <span>2. Demandes & Rapports Inter-Directions ({contextSummary.interDirectionRequests.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INTERMINISTERIEL')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
            activeTab === 'INTERMINISTERIEL'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Landmark className="w-3.5 h-3.5 text-emerald-600" />
          <span>3. Opérations Interministérielles ({contextSummary.interministerialOps.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('SUIVI_EVALUATION')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
            activeTab === 'SUIVI_EVALUATION'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span>4. Suivi & Évaluation Opérations ({contextSummary.meOperations.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INDICATEURS_ETENDUS')}
          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
            activeTab === 'INDICATEURS_ETENDUS'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5 text-rose-600" />
          <span>5. Indicateurs Multi-Niveaux ({OperationsAnticipationService.getExtendedIndicators().length})</span>
        </button>
      </div>

      {/* Barre de filtrage commune */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer par mot-clé, direction, code indicateur, région..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 outline-hidden focus:border-emerald-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyCurrentModule(prev => !prev)}
            className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              onlyCurrentModule
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{onlyCurrentModule ? `Filtre : ${activeModuleId}` : 'Périmètre : Global MEN'}</span>
          </button>
        </div>
      </div>

      {/* VUE 1 : ACTIVITÉS SUIVANTES & TÂCHES EN COURS */}
      {activeTab === 'ANTICIPATION' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              File d’Anticipation Opérationnelle (En cours · J+7 · J+30)
            </h4>
            <button
              type="button"
              onClick={() => setShowNewActForm(prev => !prev)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Planifier une Activité Suivante</span>
            </button>
          </div>

          {showNewActForm && (
            <form onSubmit={handleCreateActivity} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="font-bold block mb-1">Titre de l’activité ou tâche à anticiper</label>
                <input
                  type="text"
                  required
                  value={actTitre}
                  onChange={e => setActTitre(e.target.value)}
                  placeholder="Ex: Préparer bordereau dotation manuels bilingues T2..."
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Horizon temporel</label>
                <select value={actHorizon} onChange={e => setActHorizon(e.target.value as any)} className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
                  <option value="EN_COURS">En cours (Priorité immédiate)</option>
                  <option value="SUIVANT_J7">Activité suivante (J+7)</option>
                  <option value="ANTICIPE_J30">Anticipation planifiée (J+30)</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Direction / Organe responsable</label>
                <input
                  type="text"
                  value={actDirection}
                  onChange={e => setActDirection(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="md:col-span-2">
                <label className="font-bold block mb-1">Prochaine action concrète requise</label>
                <input
                  type="text"
                  value={actActionConcrete}
                  onChange={e => setActActionConcrete(e.target.value)}
                  placeholder="Action attendue de l’acteur ou du validateur..."
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowNewActForm(false)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold cursor-pointer">
                  Annuler
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">
                  Enregistrer l’Activité
                </button>
              </div>
            </form>
          )}

          {filteredActivities.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-500">
              Aucune tâche correspondant aux filtres actifs. Réinitialisez le filtre module ou planifiez une nouvelle activité.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredActivities.map(act => (
                <div key={act.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{act.id} · {act.directionResponsable} · Échéance {act.echeanceDate}</span>
                      <span className={`font-bold ${
                        act.horizon === 'TERMINE' ? 'text-emerald-700 dark:text-emerald-400' :
                        act.horizon === 'EN_COURS' ? 'text-amber-700 dark:text-amber-400' :
                        'text-blue-700 dark:text-blue-400'
                      }`}>
                        {act.horizon === 'EN_COURS' ? 'En cours' : act.horizon === 'SUIVANT_J7' ? 'Suivant J+7' : act.horizon === 'ANTICIPE_J30' ? 'Anticipé J+30' : 'Clôturé'}
                      </span>
                    </div>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">{act.titre}</h5>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{act.description}</p>
                    <div className="text-xs pt-1 text-emerald-800 dark:text-emerald-300 font-semibold">
                      Prochaine étape : {act.prochaineActionConcrete}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs tabular-nums">
                      <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${act.progressionPct}%` }} />
                      </div>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{act.progressionPct}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {onNavigateToModule && (
                        <button
                          type="button"
                          onClick={() => onNavigateToModule(act.moduleId, act.subModuleId)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1"
                        >
                          <span>Ouvrir</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {act.horizon !== 'TERMINE' && (
                        <button
                          type="button"
                          onClick={() => {
                            OperationsAnticipationService.advanceActivityHorizon(act.id, currentUser);
                            notify(`Activité ${act.id} avancée à l’étape suivante.`);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Avancer étape
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VUE 2 : DEMANDES & RAPPORTS INTER-DIRECTIONS */}
      {activeTab === 'INTER_DIRECTIONS' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Guichet Unifié des Saisines, Rapports & Arbitrages Inter-Directions MEN
            </h4>
            <button
              type="button"
              onClick={() => setShowNewIdrForm(prev => !prev)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Nouvelle Demande / Rapport Inter-Direction</span>
            </button>
          </div>

          {showNewIdrForm && (
            <form onSubmit={handleCreateInterDir} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Nature du flux</label>
                <select value={idrType} onChange={e => setIdrType(e.target.value as any)} className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
                  <option value="DEMANDE_ARBITRAGE">Demande d’Arbitrage / Péréquation</option>
                  <option value="RAPPORT_CONSOLIDE">Rapport Consolidé Périodique</option>
                  <option value="REQUISITION_MOYENS">Réquisition Moyens / Crédits</option>
                  <option value="TRANSMISSION_DOSSIER">Transmission Dossier Réglementaire</option>
                  <option value="ALERTE_CONFORMITE">Alerte Conformité / Anomalie</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Direction / Acteur destinataire</label>
                <select value={idrDest} onChange={e => setIdrDest(e.target.value)} className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
                  <option value="Secrétariat Général (SG) / Cabinet">Secrétariat Général (SG) / Cabinet</option>
                  <option value="DEP (Études & Programmation)">DEP (Études & Programmation)</option>
                  <option value="DRH (Ressources Humaines)">DRH (Ressources Humaines)</option>
                  <option value="DAF (Affaires Financières)">DAF (Affaires Financières)</option>
                  <option value="DIES (Infrastructures Scolaires)">DIES (Infrastructures Scolaires)</option>
                  <option value="DEXCO (Examens & Concours)">DEXCO (Examens & Concours)</option>
                  <option value="IGE (Inspection Générale)">IGE (Inspection Générale)</option>
                  <option value="8 DREN Régionales">8 DREN Régionales</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="font-bold block mb-1">Objet de la demande ou du rapport</label>
                <input
                  type="text"
                  required
                  value={idrObjet}
                  onChange={e => setIdrObjet(e.target.value)}
                  placeholder="Ex: Demande d’affectation d’urgence de 12 instituteurs bilingues..."
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="md:col-span-2">
                <label className="font-bold block mb-1">Exposé des motifs & pièces statistiques associées</label>
                <textarea
                  rows={2}
                  value={idrResume}
                  onChange={e => setIdrResume(e.target.value)}
                  placeholder="Préciser les chiffres, circonscriptions et l’échéance attendue..."
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowNewIdrForm(false)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold cursor-pointer">
                  Annuler
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer">
                  Transmettre avec Visa WORM
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3 font-bold">Référence & Flux</th>
                  <th className="p-3 font-bold">Émetteur → Destinataire</th>
                  <th className="p-3 font-bold">Objet & Résumé</th>
                  <th className="p-3 font-bold">Statut / SLA</th>
                  <th className="p-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {filteredInterDir.map(req => (
                  <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 align-top">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{req.reference}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{req.typeFlux.replace(/_/g, ' ')}</div>
                    </td>
                    <td className="p-3 align-top">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{req.directionEmettrice}</div>
                      <div className="text-[11px] text-blue-700 dark:text-blue-400">→ {req.directionDestinataire}</div>
                    </td>
                    <td className="p-3 align-top max-w-md">
                      <div className="font-bold text-slate-900 dark:text-white">{req.objet}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{req.resumeDemande}</div>
                      {req.observationReponse && (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                          Suite : {req.observationReponse}
                        </div>
                      )}
                    </td>
                    <td className="p-3 align-top">
                      <div className={`font-bold ${
                        req.statut === 'TRAITEE' ? 'text-emerald-700 dark:text-emerald-400' :
                        req.statut === 'RELANCE_URGENTE' ? 'text-rose-700 dark:text-rose-400' :
                        'text-amber-700 dark:text-amber-400'
                      }`}>
                        {req.statut.replace(/_/g, ' ')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        SLA : {req.echeanceSLA} · {req.nombreRelances} relance(s)
                      </div>
                    </td>
                    <td className="p-3 align-top text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {req.statut !== 'TRAITEE' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const nextSt: InterDirectionRequestStatus = req.statut === 'SOUMISE' ? 'EN_INSTRUCTION' : req.statut === 'EN_INSTRUCTION' ? 'VISEE' : 'TRAITEE';
                                OperationsAnticipationService.updateInterDirectionStatus(req.id, nextSt, `Validé par ${currentUser.prenom} ${currentUser.nom}`, currentUser);
                                notify(`Dossier ${req.reference} passé au statut ${nextSt}.`);
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                            >
                              {req.statut === 'VISEE' ? 'Clôturer' : 'Viser / Avancer'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                OperationsAnticipationService.updateInterDirectionStatus(req.id, 'RELANCE_URGENTE', undefined, currentUser);
                                notify(`Relance officielle envoyée sur ${req.reference}.`);
                              }}
                              className="px-2.5 py-1 rounded border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold cursor-pointer"
                            >
                              Relancer
                            </button>
                          </>
                        )}
                        {onNavigateToModule && (
                          <button
                            type="button"
                            onClick={() => onNavigateToModule(req.moduleCibleId)}
                            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                          >
                            Module
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VUE 3 : OPÉRATIONS & ACTIVITÉS INTERMINISTÉRIELLES */}
      {activeTab === 'INTERMINISTERIEL' && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Commissions Mixtes & Opérations Interministérielles (MEN × 7 Ministères Partenaires)
            </h4>
            <div className="flex items-center gap-2">
              {onNavigateToModule && (
                <button
                  type="button"
                  onClick={() => onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_guichet')}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1"
                >
                  <span>Guichet Transferts Élèves</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowNewInterMinForm(prev => !prev)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouvelle Opération Interministérielle</span>
              </button>
            </div>
          </div>

          {showNewInterMinForm && (
            <form onSubmit={handleCreateInterMin} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Ministère partenaire compétent</label>
                <select value={imMinCode} onChange={e => setImMinCode(e.target.value as MinisterePartenaireCode)} className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
                  {PARTNER_MINISTRIES_PREROGATIVES.map(m => (
                    <option key={m.code} value={m.code}>{m.sigle} — {m.nomOfficiel}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Région DREN concernée</label>
                <select value={imRegion} onChange={e => setImRegion(e.target.value)} className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800">
                  {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="font-bold block mb-1">Intitulé de l’opération conjointe</label>
                <input
                  type="text"
                  required
                  value={imTitre}
                  onChange={e => setImTitre(e.target.value)}
                  placeholder="Ex: Délivrance groupée de 300 actes de naissance candidats CFEPD..."
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="md:col-span-2">
                <label className="font-bold block mb-1">Prochain jalon opérationnel</label>
                <input
                  type="text"
                  value={imJalon}
                  onChange={e => setImJalon(e.target.value)}
                  placeholder="Ex: Signature protocole terrain Préfet / DREN / Service Social"
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowNewInterMinForm(false)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 font-bold cursor-pointer">
                  Annuler
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer">
                  Lancer la Coordination Interministérielle
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredInterMin.map(op => (
              <div key={op.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="font-mono font-bold text-slate-500 dark:text-slate-400">
                    {op.reference} · {op.ministerePartenaireSigle}
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {op.statut.replace(/_/g, ' ')} ({op.progressionPct}%)
                  </span>
                </div>
                <h5 className="text-sm font-bold text-slate-900 dark:text-white">{op.titreOperation}</h5>
                <p className="text-xs text-slate-600 dark:text-slate-300">{op.justificationPrerogative}</p>
                <div className="text-xs text-slate-700 dark:text-slate-200 tabular-nums">
                  Pilote MEN : <strong>{op.directionMENPilote}</strong> · Région : <strong>{op.regionCible}</strong> · {op.beneficiairesEstimes.toLocaleString('fr-FR')} bénéficiaires
                </div>
                <div className="text-xs text-blue-700 dark:text-blue-300 font-semibold">
                  Jalon : {op.prochainJalon}
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">Échéance : {op.echeance}</span>
                  {op.statut !== 'CLOTUREE' && (
                    <button
                      type="button"
                      onClick={() => {
                        OperationsAnticipationService.advanceInterministerialOp(op.id, currentUser);
                        notify(`Avancement mis à jour sur ${op.reference}.`);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Valider Jalon Suivant
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VUE 4 : SUIVI & ÉVALUATION (S&E) DE TOUTES LES OPÉRATIONS */}
      {activeTab === 'SUIVI_EVALUATION' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Matrice de Suivi & Évaluation (S&E) des Opérations Stratégiques & Opérationnelles
            </h4>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {[
                { id: 'ALL', label: 'Toutes' },
                { id: 'CONFORME_CIBLE', label: 'Conforme' },
                { id: 'A_SURVEILLER', label: 'À surveiller' },
                { id: 'RETARD_CRITIQUE', label: 'Retard critique' }
              ].map(st => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setMeFilter(st.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                    meFilter === st.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3 font-bold">Opération & Direction</th>
                  <th className="p-3 font-bold">Indicateur de Résultat</th>
                  <th className="p-3 font-bold text-right">Réalisé / Cible</th>
                  <th className="p-3 font-bold text-right">Taux & Score S&E</th>
                  <th className="p-3 font-bold">Statut & Recommandation</th>
                  <th className="p-3 font-bold text-right">Évaluer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {filteredMeOps.map(op => (
                  <tr key={op.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 align-top">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{op.codeOperation} · {op.directionResponsable}</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{op.titreOperation}</div>
                    </td>
                    <td className="p-3 align-top text-slate-600 dark:text-slate-300">
                      {op.indicateurResultat}
                      <div className="text-[11px] text-slate-400 mt-0.5">Maj : {op.derniereEvaluationDate} · {op.evaluateur}</div>
                    </td>
                    <td className="p-3 align-top text-right font-mono">
                      <div className="font-bold text-slate-900 dark:text-white">{op.realiseValeur.toLocaleString('fr-FR')} {op.unite}</div>
                      <div className="text-[11px] text-slate-500">sur {op.cibleValeur.toLocaleString('fr-FR')}</div>
                    </td>
                    <td className="p-3 align-top text-right">
                      <div className="font-mono font-black text-slate-900 dark:text-white">{op.tauxExecutionPct}%</div>
                      <div className="text-[11px] text-indigo-700 dark:text-indigo-400 font-bold">Score {op.scoreQualiteME}/100</div>
                    </td>
                    <td className="p-3 align-top max-w-xs">
                      <div className={`font-bold ${
                        op.statutSE === 'CONFORME_CIBLE' || op.statutSE === 'EVALUE_CLOTURE' ? 'text-emerald-700 dark:text-emerald-400' :
                        op.statutSE === 'A_SURVEILLER' ? 'text-amber-700 dark:text-amber-400' :
                        'text-rose-700 dark:text-rose-400'
                      }`}>
                        {op.statutSE.replace(/_/g, ' ')}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{op.recommandationCorrective}</div>

                      {editingMeId === op.id && (
                        <div className="mt-2 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 space-y-1.5">
                          <input
                            type="number"
                            value={editingMeVal}
                            onChange={e => setEditingMeVal(e.target.value)}
                            placeholder={`Nouveau réalisé (${op.unite})`}
                            className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold"
                          />
                          <input
                            type="text"
                            value={editingMeNote}
                            onChange={e => setEditingMeNote(e.target.value)}
                            placeholder="Observation évaluateur..."
                            className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button type="button" onClick={() => setEditingMeId(null)} className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 font-bold cursor-pointer">
                              Annuler
                            </button>
                            <button type="button" onClick={() => handleSaveMeUpdate(op.id)} className="px-2.5 py-1 rounded bg-emerald-700 text-white font-bold cursor-pointer">
                              Valider S&E
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="p-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMeId(op.id);
                          setEditingMeVal(String(op.realiseValeur));
                          setEditingMeNote(op.recommandationCorrective);
                        }}
                        className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold cursor-pointer whitespace-nowrap"
                      >
                        Mettre à jour
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VUE 5 : INDICATEURS ÉTENDUS MULTI-NIVEAUX (POUR ANTICIPER LE BESOIN STATISTIQUE) */}
      {activeTab === 'INDICATEURS_ETENDUS' && (
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {NIVEAU_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setNiveauFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    niveauFilter === opt.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              value={domaineFilter}
              onChange={e => setDomaineFilter(e.target.value)}
              className="p-2 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous Domaines Statistiques</option>
              <option value="SCOLARISATION_ACCES">Scolarisation & Accès</option>
              <option value="QUALITE_APPRENTISSAGES">Qualité & Apprentissages</option>
              <option value="RH_PEREQUATION">RH & Péréquation</option>
              <option value="INFRASTRUCTURES_WASH">Infrastructures & WASH</option>
              <option value="CANTINES_PROTECTION">Cantines & Protection</option>
              <option value="FINANCES_LOLF_PTF">Finances LOLF & PTF</option>
              <option value="URGENCES_PDI_CLIMAT">Urgences PDI & Climat</option>
              <option value="INTERMINISTERIEL_ETAT">Interministériel État</option>
              <option value="GOUVERNANCE_FIABILITE">Gouvernance & Fiabilité WORM</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3 font-bold">Indicateur & Palier</th>
                  <th className="p-3 font-bold text-right">Actuel</th>
                  <th className="p-3 font-bold text-right">Cible 2026</th>
                  <th className="p-3 font-bold text-right">Prév. T1 2027</th>
                  <th className="p-3 font-bold">Anticipation du Besoin Statistique</th>
                  <th className="p-3 font-bold text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {filteredIndicators.map(ind => (
                  <tr key={ind.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 align-top">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {ind.code} · {ind.niveauLabel}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">{ind.libelle}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Collecte {ind.frequenceCollecte.toLowerCase()} · Destinataires : {ind.acteursDestinataires.join(', ')}
                      </div>
                    </td>
                    <td className="p-3 align-top text-right font-mono font-bold text-slate-900 dark:text-white">
                      {ind.valeurActuelle}
                    </td>
                    <td className="p-3 align-top text-right font-mono text-slate-600 dark:text-slate-300">
                      {ind.cible2026}
                      <div className="text-[10px] text-slate-500">{ind.ecartCible}</div>
                    </td>
                    <td className="p-3 align-top text-right font-mono font-bold text-blue-700 dark:text-blue-400">
                      {ind.previsionT1_2027}
                    </td>
                    <td className="p-3 align-top max-w-sm">
                      <div className={`font-bold ${
                        ind.statutAnticipation === 'OPTIMAL' ? 'text-emerald-700 dark:text-emerald-400' :
                        ind.statutAnticipation === 'VIGILANCE' ? 'text-amber-700 dark:text-amber-400' :
                        'text-rose-700 dark:text-rose-400'
                      }`}>
                        {ind.statutAnticipation === 'OPTIMAL' ? 'Nominal' : ind.statutAnticipation === 'VIGILANCE' ? 'Vigilance Statistique' : 'Anticipation Requise'}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {ind.besoinStatistiqueAnticipe}
                      </div>
                    </td>
                    <td className="p-3 align-top text-right">
                      {onNavigateToModule && (
                        <button
                          type="button"
                          onClick={() => onNavigateToModule(ind.moduleSourceId)}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold cursor-pointer whitespace-nowrap"
                        >
                          Ouvrir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

function EXTENDED_COUNT_LABEL(count: number): string {
  return `${count} indicateurs statistiques sur 5 niveaux`;
}
