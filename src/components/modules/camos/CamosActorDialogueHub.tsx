/**
 * Hub Interactif Multi-Acteurs CAMOS (Primature)
 * Demandes d'informations, relances intelligentes depuis SIGEA, boîte à suggestions co-construite
 * et transformation directe en dossiers d'approbation eGov & messages Messagerie SIGEA.
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  MessageSquare,
  Lightbulb,
  Zap,
  ThumbsUp,
  Send,
  Crown,
  CheckCircle2,
  Bell,
  Filter,
  ArrowUpRight,
  Sparkles,
  FileCheck2
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  CamosEportailDialogueService,
  CamosActorInteractionThread,
  CamosSmartActionTrigger,
  InteractionType,
  ACTOR_DIRECTORY_PRESETS
} from '../../../services/camosEportailDialogueService';

interface CamosActorDialogueHubProps {
  currentUser: SIGEAUser;
  threads: CamosActorInteractionThread[];
  onThreadsChange: (updated: CamosActorInteractionThread[]) => void;
  onNotify: (msg: string) => void;
  onApprovalDossierCreated: () => void;
  prefillActorFilter?: { actorStructure: string; systemId: string } | null;
}

const INTERACTION_TYPE_META: Record<
  InteractionType,
  { label: string; badgeStyle: string }
> = {
  DEMANDE_INFO: {
    label: 'Demande d’Info / Justification',
    badgeStyle:
      'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700'
  },
  SUGGESTION_STRATEGIQUE: {
    label: 'Suggestion Stratégique',
    badgeStyle:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
  },
  RELANCE_ECHEANCE: {
    label: 'Relance Échéance / e-Portail',
    badgeStyle:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700'
  },
  ALERTE_COHERENCE: {
    label: 'Alerte Cohérence Données',
    badgeStyle:
      'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
  }
};

export const CamosActorDialogueHub: React.FC<CamosActorDialogueHubProps> = ({
  currentUser,
  threads,
  onThreadsChange,
  onNotify,
  onApprovalDossierCreated,
  prefillActorFilter
}) => {
  const smartTriggers = useMemo(
    () => CamosEportailDialogueService.getSmartActionTriggers(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [threads.length]
  );

  const [typeFilter, setTypeFilter] = useState<'TOUS' | InteractionType>('TOUS');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(ACTOR_DIRECTORY_PRESETS[0].id);
  const [interactionType, setInteractionType] = useState<InteractionType>('DEMANDE_INFO');
  const [priorite, setPriorite] = useState<CamosActorInteractionThread['priorite']>('HAUTE');
  const [objet, setObjet] = useState('');
  const [echeance, setEcheance] = useState('2026-12-18');
  const [messageInitial, setMessageInitial] = useState('');
  const [initiateurEntite, setInitiateurEntite] = useState('Primature · Cellule CAMOS');
  const [impactAxe, setImpactAxe] = useState('Efficience Budgétaire & Absorption FCSE');
  const [impactGain, setImpactGain] = useState('');
  const [impactCout, setImpactCout] = useState('');
  const [notifierMessagerie, setNotifierMessagerie] = useState(true);

  // Réponse rapide par fil
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [replyAsActor, setReplyAsActor] = useState<Record<string, boolean>>({});
  const [notifyReplyMessagerie, setNotifyReplyMessagerie] = useState(true);

  useEffect(() => {
    if (!prefillActorFilter) return;
    const match = ACTOR_DIRECTORY_PRESETS.find(
      (a) => a.systemId === prefillActorFilter.systemId
    );
    if (match) {
      setSelectedPresetId(match.id);
    }
    setInteractionType('RELANCE_ECHEANCE');
    setObjet(`Demande de complément & remontée e-Portail — ${prefillActorFilter.actorStructure}`);
    setMessageInitial(
      `Bonjour, afin de consolider le tableau de bord Primature (CAMOS), merci de vérifier vos données ou de soumettre la fiche périodique correspondante via le e-Portail CAMOS.`
    );
  }, [prefillActorFilter]);

  const selectedPreset = useMemo(
    () =>
      ACTOR_DIRECTORY_PRESETS.find((a) => a.id === selectedPresetId) ||
      ACTOR_DIRECTORY_PRESETS[0],
    [selectedPresetId]
  );

  const filteredThreads = useMemo(() => {
    if (typeFilter === 'TOUS') return threads;
    return threads.filter((t) => t.type === typeFilter);
  }, [threads, typeFilter]);

  const applySmartTrigger = (trigger: CamosSmartActionTrigger, autoSend: boolean) => {
    const presetMatch = ACTOR_DIRECTORY_PRESETS.find(
      (p) => p.systemId === trigger.systemeLieId
    );
    if (presetMatch) setSelectedPresetId(presetMatch.id);

    if (autoSend) {
      const res = CamosEportailDialogueService.createInteractionThread(
        {
          type: trigger.interactionTypeSuggeree,
          priorite: trigger.severite === 'CRITIQUE' ? 'CRITIQUE' : 'HAUTE',
          objet: trigger.objetPreRempli,
          initiateurEntite: 'Primature · Cellule CAMOS (Radar Automatique)',
          acteurCibleNom: trigger.acteurCibleNom,
          acteurCibleStructure: trigger.acteurCibleStructure,
          targetRoleMessagerie: trigger.targetRoleMessagerie,
          targetLevelMessagerie: trigger.targetLevelMessagerie,
          systemeLieId: trigger.systemeLieId,
          echeanceSouhaitee: '2026-12-14',
          messageInitial: trigger.messagePreRempli,
          notifierMessagerieSigea: true
        },
        currentUser
      );
      onThreadsChange(res.allThreads);
      onNotify(
        `Interpellation ${res.thread.reference} transmise à ${trigger.acteurCibleStructure} (+ Messagerie SIGEA).`
      );
      return;
    }

    setInteractionType(trigger.interactionTypeSuggeree);
    setPriorite(trigger.severite === 'CRITIQUE' ? 'CRITIQUE' : 'HAUTE');
    setObjet(trigger.objetPreRempli);
    setMessageInitial(trigger.messagePreRempli);
    if (typeof document !== 'undefined') {
      document.getElementById('camos-dialogue-composer')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objet.trim() || !messageInitial.trim()) return;

    const res = CamosEportailDialogueService.createInteractionThread(
      {
        type: interactionType,
        priorite,
        objet: objet.trim(),
        initiateurEntite,
        acteurCibleNom: selectedPreset.label,
        acteurCibleStructure: selectedPreset.structure,
        targetRoleMessagerie: selectedPreset.role,
        targetLevelMessagerie: selectedPreset.level,
        systemeLieId: selectedPreset.systemId,
        echeanceSouhaitee: echeance,
        messageInitial: messageInitial.trim(),
        impactEstime:
          interactionType === 'SUGGESTION_STRATEGIQUE' && impactGain.trim()
            ? {
                axe: impactAxe,
                gainAttendu: impactGain.trim(),
                coutOuBudget: impactCout.trim() || 'À arbitrer en revue FCSE'
              }
            : undefined,
        notifierMessagerieSigea: notifierMessagerie
      },
      currentUser
    );

    onThreadsChange(res.allThreads);
    setObjet('');
    setMessageInitial('');
    setImpactGain('');
    setImpactCout('');
    onNotify(
      `Échange ${res.thread.reference} ouvert avec ${selectedPreset.label}${
        notifierMessagerie ? ' et envoyé dans la Messagerie SIGEA.' : '.'
      }`
    );
  };

  const handleSendReply = (thread: CamosActorInteractionThread) => {
    const text = (replyTexts[thread.id] || '').trim();
    if (!text) return;
    const asActor = Boolean(replyAsActor[thread.id]);
    const updated = CamosEportailDialogueService.replyToThread(
      thread.id,
      text,
      asActor ? thread.acteurCibleStructure : 'Primature · Cellule CAMOS',
      !asActor,
      currentUser,
      notifyReplyMessagerie
    );
    onThreadsChange(updated);
    setReplyTexts((p) => ({ ...p, [thread.id]: '' }));
    onNotify(
      `Réponse publiée dans le fil ${thread.reference}${
        notifyReplyMessagerie ? ' (notification Messagerie SIGEA envoyée).' : '.'
      }`
    );
  };

  const handleConvertSuggestion = (threadId: string) => {
    const res = CamosEportailDialogueService.convertSuggestionToApprovalDossier(
      threadId,
      currentUser
    );
    if (!res) return;
    onThreadsChange(res.threads);
    onApprovalDossierCreated();
    onNotify(
      `Suggestion convertie en dossier d’approbation officiel ${res.dossierReference} dans le circuit Primature.`
    );
  };

  return (
    <div className="space-y-4">
      {/* BLOC 1 : RADAR INTELLIGENT DES MANQUEMENTS & INTERPELLATIONS EN 1 CLIC */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Radar Proactif CAMOS · Détection d’Écarts SIGEA &amp; Systèmes Partenaires</span>
            </div>
            <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Relances &amp; Suggestions Automatiquement Détectées ({smartTriggers.length})
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            1 clic = ouverture fil + envoi direct dans la Messagerie SIGEA de l’acteur
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {smartTriggers.map((trg) => (
            <div
              key={trg.id}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      trg.severite === 'CRITIQUE'
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                    }`}
                  >
                    {trg.severite} · {trg.categorie.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="text-xs font-black text-slate-900 dark:text-white leading-snug">
                  {trg.titre}
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {trg.constatSource}
                </p>
                <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  Cible : {trg.acteurCibleStructure}
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => applySmartTrigger(trg, true)}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-3 h-3" />
                  <span>Interpeller en 1 Clic</span>
                </button>
                <button
                  type="button"
                  onClick={() => applySmartTrigger(trg, false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                >
                  Éditer
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BLOC 2 : COMPOSER MULTI-ACTEURS (DEMANDES D'INFO OU SUGGESTIONS STRATÉGIQUES) */}
      <form
        id="camos-dialogue-composer"
        onSubmit={handleCreateThread}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-2xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Nouvelle Interaction CAMOS ↔ Acteurs (Demande d’Information ou Suggestion)</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Dialoguez avec n’importe quel maillon : Cabinet Ministre, Directions Centrales, MFIN, MFPTE, MESRI/T, MJCAS, ANFICT, PTF, DREN/URSE ou CGDES de villages.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Type d’Interaction
            </label>
            <select
              value={interactionType}
              onChange={(e) => setInteractionType(e.target.value as InteractionType)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
            >
              <option value="DEMANDE_INFO">Demande d’Information / Justification</option>
              <option value="SUGGESTION_STRATEGIQUE">Suggestion / Proposition Stratégique</option>
              <option value="RELANCE_ECHEANCE">Relance Officielle / e-Portail</option>
              <option value="ALERTE_COHERENCE">Alerte Cohérence Budgétaire ou Terrain</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Acteur ou Institution Cible
            </label>
            <select
              value={selectedPresetId}
              onChange={(e) => setSelectedPresetId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
            >
              {ACTOR_DIRECTORY_PRESETS.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Entité Émettrice
            </label>
            <select
              value={initiateurEntite}
              onChange={(e) => setInitiateurEntite(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
            >
              <option value="Primature · Cellule CAMOS">Primature · Cellule CAMOS (Nationale)</option>
              <option value="Cabinet du Ministre MEN">Cabinet du Ministre MEN</option>
              <option value="DREN / URSE Régionale">DREN / URSE Régionale</option>
              <option value="Collectivité ANFICT / CGDES">Collectivité ANFICT / CGDES</option>
              <option value="Agent Partenaire / Pool PTF FCSE">Agent Partenaire / Pool PTF FCSE</option>
            </select>
          </div>

          <div className="flex gap-2">
            <div className="w-1/2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Priorité
              </label>
              <select
                value={priorite}
                onChange={(e) =>
                  setPriorite(e.target.value as CamosActorInteractionThread['priorite'])
                }
                className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
              >
                <option value="CRITIQUE">Critique</option>
                <option value="HAUTE">Haute</option>
                <option value="NORMALE">Normale</option>
              </select>
            </div>
            <div className="w-1/2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Échéance
              </label>
              <input
                type="date"
                value={echeance}
                onChange={(e) => setEcheance(e.target.value)}
                className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="text-xs">
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Objet de la Demande ou de la Suggestion
          </label>
          <input
            type="text"
            required
            value={objet}
            onChange={(e) => setObjet(e.target.value)}
            placeholder="Ex : État actualisé des chantiers 63m² ou Proposition de mutualisation transports scolaires..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        {interactionType === 'SUGGESTION_STRATEGIQUE' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800 text-xs">
            <div>
              <label className="block font-bold text-emerald-900 dark:text-emerald-200 mb-1">
                Axe Stratégique PSEF
              </label>
              <input
                type="text"
                value={impactAxe}
                onChange={(e) => setImpactAxe(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-emerald-900 dark:text-emerald-200 mb-1">
                Gain / Impact Attendu
              </label>
              <input
                type="text"
                value={impactGain}
                onChange={(e) => setImpactGain(e.target.value)}
                placeholder="Ex : +3,5 pts TBS filles / -18 jours de délai"
                className="w-full px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-emerald-900 dark:text-emerald-200 mb-1">
                Coût ou Économie Estimée
              </label>
              <input
                type="text"
                value={impactCout}
                onChange={(e) => setImpactCout(e.target.value)}
                placeholder="Ex : 85 M FCFA sur reliquat FCSE"
                className="w-full px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        )}

        <div className="text-xs">
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Message Détaillé / Précisions Attendues
          </label>
          <textarea
            rows={2}
            required
            value={messageInitial}
            onChange={(e) => setMessageInitial(e.target.value)}
            placeholder="Formulez clairement les informations attendues, les délais ou la recommandation opérationnelle..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={notifierMessagerie}
              onChange={(e) => setNotifierMessagerie(e.target.checked)}
              className="rounded border-slate-300"
            />
            <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Transmettre simultanément dans la Messagerie Interne SIGEA de l’acteur</span>
          </label>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Lancer l’Échange CAMOS</span>
          </button>
        </div>
      </form>

      {/* BLOC 3 : FILS D'ÉCHANGES & BOÎTE À SUGGESTIONS CO-CONSTRUITE */}
      <div className="space-y-3">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 dark:text-slate-100">
            <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Fils Actifs &amp; Suggestions Co-Construites ({filteredThreads.length})</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'TOUS', label: 'Tous' },
                { id: 'DEMANDE_INFO', label: 'Demandes Info' },
                { id: 'SUGGESTION_STRATEGIQUE', label: 'Suggestions' },
                { id: 'RELANCE_ECHEANCE', label: 'Relances' },
                { id: 'ALERTE_COHERENCE', label: 'Alertes' }
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  typeFilter === f.id
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredThreads.map((thread) => {
          const typeMeta = INTERACTION_TYPE_META[thread.type];
          return (
            <div
              key={thread.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-2xs"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      {thread.reference}
                    </span>
                    <span className={`font-bold px-2 py-0.5 rounded border ${typeMeta.badgeStyle}`}>
                      {typeMeta.label}
                    </span>
                    <span className="font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      Statut : {thread.statut.replace(/_/g, ' ')}
                    </span>
                    {thread.dossierApprobationGenereRef && (
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-emerald-700 text-white">
                        Dossier eGov : {thread.dossierApprobationGenereRef}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    {thread.objet}
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    De <span className="font-bold">{thread.initiateurEntite}</span> →{' '}
                    <span className="font-bold">{thread.acteurCibleStructure}</span> · Échéance{' '}
                    <span className="font-mono">{thread.echeanceSouhaitee}</span>
                  </div>
                </div>

                {/* Actions d'approbation / soutien / transformation */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onThreadsChange(CamosEportailDialogueService.endorseSuggestion(thread.id))
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                      thread.aDejaSoutenu
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="tabular-nums">Appuyer ({thread.soutiensCount})</span>
                  </button>

                  {!thread.dossierApprobationGenereRef &&
                    (thread.type === 'SUGGESTION_STRATEGIQUE' ||
                      thread.statut === 'ADOPTE_COMITE') && (
                      <button
                        type="button"
                        onClick={() => handleConvertSuggestion(thread.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>Créer Dossier Approbation</span>
                      </button>
                    )}

                  {thread.statut !== 'ADOPTE_COMITE' &&
                    thread.statut !== 'TRANSFORME_ACTION' &&
                    thread.statut !== 'CLOTURE' && (
                      <button
                        type="button"
                        onClick={() =>
                          onThreadsChange(
                            CamosEportailDialogueService.updateThreadStatus(
                              thread.id,
                              'ADOPTE_COMITE',
                              currentUser
                            )
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        <span>Adopter</span>
                      </button>
                    )}

                  {thread.statut !== 'CLOTURE' && (
                    <button
                      type="button"
                      onClick={() =>
                        onThreadsChange(
                          CamosEportailDialogueService.updateThreadStatus(
                            thread.id,
                            'CLOTURE',
                            currentUser
                          )
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Clôturer</span>
                    </button>
                  )}
                </div>
              </div>

              {thread.impactEstime && (
                <div className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    {thread.impactEstime.axe} :
                  </span>
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">
                    {thread.impactEstime.gainAttendu}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    ({thread.impactEstime.coutOuBudget})
                  </span>
                </div>
              )}

              {/* Fil chronologique des messages */}
              <div className="space-y-2 pl-1">
                {thread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl border text-xs ${
                      m.estCamosPrimature
                        ? 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                        : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-800/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-black text-slate-900 dark:text-white">
                        {m.auteurNom}{' '}
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          · {m.auteurEntite}
                        </span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {new Date(m.horodatageIso).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{m.texte}</p>
                  </div>
                ))}
              </div>

              {/* Zone de réponse bidirectionnelle */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    type="text"
                    placeholder="Répondre, apporter une information, ou soumettre une contre-proposition..."
                    value={replyTexts[thread.id] || ''}
                    onChange={(e) =>
                      setReplyTexts((p) => ({ ...p, [thread.id]: e.target.value }))
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(replyAsActor[thread.id])}
                        onChange={(e) =>
                          setReplyAsActor((p) => ({ ...p, [thread.id]: e.target.checked }))
                        }
                      />
                      <span>Simuler réponse acteur</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleSendReply(thread)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>Répondre</span>
                    </button>
                  </div>
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyReplyMessagerie}
                    onChange={(e) => setNotifyReplyMessagerie(e.target.checked)}
                  />
                  <span>Notifier les nouvelles réponses dans la Messagerie SIGEA</span>
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
