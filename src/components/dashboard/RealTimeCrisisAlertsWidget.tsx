import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Radio,
  ArrowUpRight,
  MapPin,
  Users,
  School,
  Tent,
  CheckCircle2,
  Plus,
  RefreshCw,
  BellRing,
  Search,
  RotateCcw,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  EsuReferralStorageService
} from '../../services/esuReferralStorageService';
import {
  CriseUrgenceService,
  IncidentSecuritaireAlerte
} from '../../services/criseUrgenceService';
import {
  CrisisEventRecord,
  HAZARDS_ESU_NIGER,
  TypeAleaNiger
} from '../../data/nigerTerritorialCrisisReferralData';
import { GlobalNotificationService } from '../../services/globalNotificationService';

interface RealTimeCrisisAlertsWidgetProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

type CrisisFilterMode = 'TOUS' | 'IMMEDIAT' | 'INTERVENTION' | 'STABILISE';

interface UnifiedImmediateRisk {
  uid: string;
  sourceType: 'ESU_CRISIS' | 'CCUE_INCIDENT';
  sourceId: string;
  code: string;
  titre: string;
  region: string;
  localite: string;
  dateStr: string;
  riskTier: 'ROUGE_EXTREME' | 'ORANGE_MAJEUR' | 'VERT_STABILISE';
  statutLabel: string;
  statutCode: string;
  ecolesImpactees: number;
  elevesImpactes: number;
  elevesContinuite: number;
  etaDeployes: number;
  description: string;
  rawCrisis?: CrisisEventRecord;
  rawIncident?: IncidentSecuritaireAlerte;
}

const HAZARD_LABELS = new Map<string, string>(
  HAZARDS_ESU_NIGER.map((h) => [h.code, h.label])
);

export const RealTimeCrisisAlertsWidget: React.FC<RealTimeCrisisAlertsWidgetProps> = ({
  currentUser,
  onNavigateToModule,
}) => {
  const [crises, setCrises] = useState<CrisisEventRecord[]>(() =>
    EsuReferralStorageService.getCrises()
  );
  const [incidents, setIncidents] = useState<IncidentSecuritaireAlerte[]>(() =>
    CriseUrgenceService.getIncidents()
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<Date>(() => new Date());
  const [filterMode, setFilterMode] = useState<CrisisFilterMode>('TOUS');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showQuickDeclare, setShowQuickDeclare] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Formulaire rapide de signalement synchronisé immédiatement avec le module Crises & Urgences
  const [quickRegion, setQuickRegion] = useState<string>(currentUser.region || 'Tillabéri');
  const [quickDepartement, setQuickDepartement] = useState<string>('');
  const [quickCommune, setQuickCommune] = useState<string>('');
  const [quickVillages, setQuickVillages] = useState<string>('');
  const [quickAlea, setQuickAlea] = useState<TypeAleaNiger>('INONDATION_CRUE');
  const [quickEcoles, setQuickEcoles] = useState<number>(2);
  const [quickEleves, setQuickEleves] = useState<number>(240);
  const [quickResume, setQuickResume] = useState<string>('');

  const syncFromModules = useCallback(() => {
    setCrises(EsuReferralStorageService.getCrises());
    setIncidents(CriseUrgenceService.getIncidents());
    setLastSyncedAt(new Date());
  }, []);

  useEffect(() => {
    syncFromModules();
    const unsubCriseService = CriseUrgenceService.subscribe(syncFromModules);
    const onEsuUpdated = () => syncFromModules();
    const onCcueUpdated = () => syncFromModules();
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.includes('ESU') || e.key.includes('ccue')) {
        syncFromModules();
      }
    };

    window.addEventListener('sigea:esu_data_updated', onEsuUpdated);
    window.addEventListener('sigea:ccue_data_updated', onCcueUpdated);
    window.addEventListener('storage', onStorage);

    // Scrutation légère toutes les 15s pour garantir la fraîcheur des remontées terrain
    const poll = window.setInterval(syncFromModules, 15000);

    return () => {
      unsubCriseService();
      window.removeEventListener('sigea:esu_data_updated', onEsuUpdated);
      window.removeEventListener('sigea:ccue_data_updated', onCcueUpdated);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(poll);
    };
  }, [syncFromModules]);

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  const unifiedRisks: UnifiedImmediateRisk[] = useMemo(() => {
    const list: UnifiedImmediateRisk[] = [];

    for (const c of crises) {
      const isStabilized = c.statut === 'STABILISE';
      const isImmediate =
        !isStabilized &&
        (c.niveauSecurite === 'ROUGE_CRITIQUE' || c.statut === 'ALERTE_CRITIQUE');

      const riskTier: UnifiedImmediateRisk['riskTier'] = isStabilized
        ? 'VERT_STABILISE'
        : isImmediate
          ? 'ROUGE_EXTREME'
          : 'ORANGE_MAJEUR';

      const statutLabel =
        c.statut === 'ALERTE_CRITIQUE'
          ? 'Alerte Critique'
          : c.statut === 'INTERVENTION_ACTIVE'
            ? 'Intervention Active'
            : c.statut === 'REDEPLOIEMENT_ETA'
              ? 'Redéploiement ETA'
              : 'Situation Stabilisée';

      list.push({
        uid: `ESU-${c.id}`,
        sourceType: 'ESU_CRISIS',
        sourceId: c.id,
        code: c.codeAlerte,
        titre: `${HAZARD_LABELS.get(c.alea) || c.alea} — ${c.commune}`,
        region: c.region,
        localite: `${c.departement} · ${c.villagesImpactes}`,
        dateStr: c.dateDeclenchement,
        riskTier,
        statutLabel,
        statutCode: c.statut,
        ecolesImpactees: c.ecolesFermees,
        elevesImpactes: c.elevesImpactes,
        elevesContinuite: c.elevesPrisEnChargeContinuite,
        etaDeployes: c.etaDeployes,
        description: c.planReponseResume,
        rawCrisis: c,
      });
    }

    for (const inc of incidents) {
      const isClosed = inc.statutAlerte === 'CLOTUREE';
      const riskTier: UnifiedImmediateRisk['riskTier'] = isClosed
        ? 'VERT_STABILISE'
        : inc.gravite === 'EXTREME'
          ? 'ROUGE_EXTREME'
          : 'ORANGE_MAJEUR';

      list.push({
        uid: `INC-${inc.id}`,
        sourceType: 'CCUE_INCIDENT',
        sourceId: inc.id,
        code: inc.id,
        titre: `${inc.typeIncident.replace(/_/g, ' ')} — ${inc.villageEtablissement}`,
        region: inc.region,
        localite: `${inc.commune} · Signalé par ${inc.signalePar}`,
        dateStr: inc.dateHeure,
        riskTier,
        statutLabel:
          inc.statutAlerte === 'DIFFUSEE_CABINET'
            ? 'Diffusée Cabinet'
            : inc.statutAlerte === 'INTERVENTION_FDS'
              ? 'Intervention FDS'
              : 'Clôturée',
        statutCode: inc.statutAlerte,
        ecolesImpactees: 1,
        elevesImpactes: inc.personnelEvacue ? 180 : 0,
        elevesContinuite: 0,
        etaDeployes: 0,
        description: inc.actionsPrises,
        rawIncident: inc,
      });
    }

    return list.sort((a, b) => {
      const rank = { ROUGE_EXTREME: 0, ORANGE_MAJEUR: 1, VERT_STABILISE: 2 };
      if (rank[a.riskTier] !== rank[b.riskTier]) return rank[a.riskTier] - rank[b.riskTier];
      return b.dateStr.localeCompare(a.dateStr);
    });
  }, [crises, incidents]);

  const metrics = useMemo(() => {
    const immediateCount = unifiedRisks.filter((r) => r.riskTier === 'ROUGE_EXTREME').length;
    const activeCount = unifiedRisks.filter((r) => r.riskTier !== 'VERT_STABILISE').length;
    const ecolesFermees = crises.reduce((s, c) => s + c.ecolesFermees, 0);
    const elevesImpactes = crises.reduce((s, c) => s + c.elevesImpactes, 0);
    const elevesContinuite = crises.reduce((s, c) => s + c.elevesPrisEnChargeContinuite, 0);
    const continuitePct =
      elevesImpactes > 0 ? Math.round((elevesContinuite / elevesImpactes) * 100) : 100;
    return {
      immediateCount,
      activeCount,
      ecolesFermees,
      elevesImpactes,
      continuitePct,
    };
  }, [unifiedRisks, crises]);

  const regionsDisponibles = useMemo(() => {
    const set = new Set<string>();
    unifiedRisks.forEach((r) => set.add(r.region));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [unifiedRisks]);

  const filteredRisks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return unifiedRisks.filter((r) => {
      if (filterMode === 'IMMEDIAT' && r.riskTier !== 'ROUGE_EXTREME') return false;
      if (
        filterMode === 'INTERVENTION' &&
        !(r.statutCode === 'INTERVENTION_ACTIVE' || r.statutCode === 'REDEPLOIEMENT_ETA' || r.statutCode === 'INTERVENTION_FDS')
      ) {
        return false;
      }
      if (filterMode === 'STABILISE' && r.riskTier !== 'VERT_STABILISE') return false;
      if (regionFilter !== 'ALL' && r.region !== regionFilter) return false;
      if (q) {
        const hay = `${r.code} ${r.titre} ${r.region} ${r.localite} ${r.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [unifiedRisks, filterMode, regionFilter, searchQuery]);

  const handleUpdateCrisisStatus = (
    crisis: CrisisEventRecord,
    newStatus: CrisisEventRecord['statut']
  ) => {
    EsuReferralStorageService.updateCrisisStatut(crisis.id, newStatus, currentUser);
    syncFromModules();
    showToast(`Statut de l'alerte ${crisis.codeAlerte} mis à jour et synchronisé avec le module Crises & Urgences.`);
  };

  const handleBroadcastToNotifications = (risk: UnifiedImmediateRisk) => {
    GlobalNotificationService.addAlert({
      category: 'GENERAL_ALERT',
      title: `Risque Immédiat ESU (${risk.region}) : ${risk.titre}`,
      message: `${risk.description} (${risk.localite}).`,
      severity: risk.riskTier === 'ROUGE_EXTREME' ? 'CRITIQUE' : 'HAUTE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DREN_DIRECTOR', 'ROLE_CELLULE_CRISE'],
      targetRegion: risk.region,
      targetModule: 'CRISES_URGENCE',
      targetSubModule: 'cri_veille',
      referenceDoc: risk.code,
      legalBase: 'Plan National de Contingence ESU · Arrêté N° 0117/MEN Titre VII',
    });
    showToast(`Alerte ${risk.code} diffusée dans le flux global de notifications.`);
  };

  const handleQuickDeclareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCommune.trim() || !quickVillages.trim() || !quickResume.trim()) return;

    const created = EsuReferralStorageService.addCrisis(
      {
        region: quickRegion,
        departement: quickDepartement.trim() || quickCommune.trim(),
        commune: quickCommune.trim(),
        villagesImpactes: quickVillages.trim(),
        alea: quickAlea,
        niveauSecurite: 'ROUGE_CRITIQUE',
        dateDeclenchement: new Date().toISOString().split('T')[0],
        statut: 'ALERTE_CRITIQUE',
        ecolesFermees: Number(quickEcoles) || 1,
        ecolesRelocalisees: 0,
        elevesImpactes: Number(quickEleves) || 120,
        elevesPrisEnChargeContinuite: 0,
        enseignantsDeplaces: Math.max(1, Math.round((Number(quickEleves) || 120) / 45)),
        sallesDetruites: 0,
        etaDeployes: 0,
        modaliteContinuitePrincipale: 'CENTRE_ETAPE_URGENCE',
        besoinsPrioritaires: ['Tentes ETA & Kits Scolaires', 'Escorte & Sécurité FDS (Intérieur)'],
        coordinateurs: 'DREN · DDEP · Cellule Nationale ESU',
        transmissionSG: true,
        partenairesSollicites: 'UNICEF, Protection Civile, FDS',
        planReponseResume: quickResume.trim(),
      },
      currentUser
    );

    GlobalNotificationService.addAlert({
      category: 'GENERAL_ALERT',
      title: `ALERTE CRITIQUE ESU : ${HAZARD_LABELS.get(quickAlea) || quickAlea} (${quickRegion})`,
      message: `${quickCommune.trim()} (${quickVillages.trim()}) — ${created.ecolesFermees} école(s), ${created.elevesImpactes} élèves impactés.`,
      severity: 'CRITIQUE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DREN_DIRECTOR', 'ROLE_CELLULE_CRISE'],
      targetRegion: quickRegion,
      targetModule: 'CRISES_URGENCE',
      targetSubModule: 'cri_veille',
      referenceDoc: created.codeAlerte,
    });

    setQuickDepartement('');
    setQuickCommune('');
    setQuickVillages('');
    setQuickResume('');
    setShowQuickDeclare(false);
    syncFromModules();
    showToast(`Risque immédiat ${created.codeAlerte} signalé et synchronisé avec le module Crises & Urgences.`);
  };

  return (
    <section
      id="section-alertes-crises-temps-reel"
      aria-label="Alertes Temps Réel Crises et Urgences"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 scroll-mt-4"
    >
      {/* En-tête Temps Réel */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Veille Crises &amp; Urgences en Temps Réel (Risques Immédiats)
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                Synchro ESU · {lastSyncedAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Flux bidirectionnel connecté au module Crises et Urgences (ESU) signalant les menaces sécuritaires, sinistres et fermetures d&apos;écoles.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={syncFromModules}
            title="Forcer la synchronisation avec le module Crises & Urgences"
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualiser</span>
          </button>

          <button
            type="button"
            onClick={() => setShowQuickDeclare((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Signaler Risque Immédiat</span>
          </button>

          {onNavigateToModule && (
            <button
              type="button"
              onClick={() => onNavigateToModule('CRISES_URGENCE', 'cri_veille')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-slate-800 hover:bg-black dark:hover:bg-slate-700 text-white border border-slate-800 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <span>Module Crises &amp; Urgences</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Synthèse KPI Temps Réel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Risques Immédiats (Rouge)</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-xl font-black text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
            {metrics.immediateCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Escalades Cabinet / FDS actives
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Foyers &amp; Incidents Actifs</span>
            <Radio className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {metrics.activeCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Alertes non clôturées
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Écoles Fermées / Suspendues</span>
            <School className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {metrics.ecolesFermees}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Sous suivi de relocalisation ETA
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>Élèves Impactés (Reprise)</span>
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {metrics.elevesImpactes.toLocaleString('fr-FR')}{' '}
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              ({metrics.continuitePct}%)
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Taux de continuité pédagogique
          </div>
        </div>
      </div>

      {/* Formulaire Rapide de Signalement Synchronisé avec Crises & Urgences */}
      {showQuickDeclare && (
        <form
          onSubmit={handleQuickDeclareSubmit}
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wide text-rose-900 dark:text-rose-200">
              Déclaration Rapide de Risque Immédiat (Synchronisée vers ESU)
            </h4>
            <button
              type="button"
              onClick={() => setShowQuickDeclare(false)}
              className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              aria-label="Fermer le formulaire de signalement"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Région</label>
              <select
                value={quickRegion}
                onChange={(e) => setQuickRegion(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Aléa / Risque</label>
              <select
                value={quickAlea}
                onChange={(e) => setQuickAlea(e.target.value as TypeAleaNiger)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {HAZARDS_ESU_NIGER.map((h) => (
                  <option key={h.code} value={h.code}>{h.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Commune</label>
              <input
                required
                type="text"
                value={quickCommune}
                onChange={(e) => setQuickCommune(e.target.value)}
                placeholder="Ex: Torodi, Gaya, Bosso..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Département</label>
              <input
                type="text"
                value={quickDepartement}
                onChange={(e) => setQuickDepartement(e.target.value)}
                placeholder="Ex: Say, Téra..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Écoles / Villes Impactées</label>
              <input
                required
                type="text"
                value={quickVillages}
                onChange={(e) => setQuickVillages(e.target.value)}
                placeholder="Ex: EP Makalondi & Village Yoro"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Écoles</label>
                <input
                  type="number"
                  min={1}
                  value={quickEcoles}
                  onChange={(e) => setQuickEcoles(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Élèves</label>
                <input
                  type="number"
                  min={1}
                  value={quickEleves}
                  onChange={(e) => setQuickEleves(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Description de l&apos;Urgence &amp; Mesures Immédiates
            </label>
            <input
              required
              type="text"
              value={quickResume}
              onChange={(e) => setQuickResume(e.target.value)}
              placeholder="Ex: Montée rapide des eaux — évacuation préventive requise et déploiement 2 tentes ETA."
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowQuickDeclare(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
            >
              Publier Alerte &amp; Synchroniser ESU
            </button>
          </div>
        </form>
      )}

      {/* Filtres */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'TOUS', label: `Toutes (${unifiedRisks.length})` },
              { id: 'IMMEDIAT', label: `Risques Immédiats (${metrics.immediateCount})` },
              { id: 'INTERVENTION', label: 'Interventions Actives' },
              { id: 'STABILISE', label: 'Stabilisés / Clôturés' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                filterMode === tab.id
                  ? 'bg-rose-700 text-white border-rose-700'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher localité, aléa, code..."
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </div>

          <select
            aria-label="Filtrer les alertes crises par région"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
          >
            <option value="ALL">Toutes les Régions</option>
            {regionsDisponibles.map((reg) => (
              <option key={reg} value={reg}>
                DREN {reg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedbackMsg && (
        <div className="px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            className="text-emerald-700 dark:text-emerald-300 font-bold text-[11px] hover:underline cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Liste des Alertes Synchronisées */}
      {filteredRisks.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Aucun signalement de crise pour ces critères
          </div>
          <button
            type="button"
            onClick={() => {
              setFilterMode('TOUS');
              setRegionFilter('ALL');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser les filtres</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {filteredRisks.slice(0, 6).map((risk) => {
            const tierLabel =
              risk.riskTier === 'ROUGE_EXTREME'
                ? 'Risque Immédiat'
                : risk.riskTier === 'ORANGE_MAJEUR'
                  ? 'Vigilance Active'
                  : 'Stabilisé';

            const tierTextClass =
              risk.riskTier === 'ROUGE_EXTREME'
                ? 'text-rose-700 dark:text-rose-400'
                : risk.riskTier === 'ORANGE_MAJEUR'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400';

            const rowBg =
              risk.riskTier === 'ROUGE_EXTREME'
                ? 'bg-rose-50/35 dark:bg-rose-950/15'
                : 'bg-white dark:bg-slate-900';

            return (
              <div
                key={risk.uid}
                className={`p-3.5 sm:p-4 transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${rowBg}`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                    <span className={`font-black ${tierTextClass}`}>{tierLabel}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {risk.statutLabel}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {risk.code}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      {risk.region} ({risk.localite})
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {risk.dateStr}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {risk.titre}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {risk.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <School className="w-3 h-3 text-slate-400" />
                      <strong className="text-slate-700 dark:text-slate-300">{risk.ecolesImpactees}</strong> école(s)
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" />
                      <strong className="text-slate-700 dark:text-slate-300">{risk.elevesImpactes.toLocaleString('fr-FR')}</strong> élèves impactés
                    </span>
                    {risk.etaDeployes > 0 && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Tent className="w-3 h-3 text-slate-400" />
                          <strong className="text-slate-700 dark:text-slate-300">{risk.etaDeployes}</strong> abris ETA
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions temps réel synchronisées */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  {risk.rawCrisis && risk.rawCrisis.statut !== 'INTERVENTION_ACTIVE' && risk.rawCrisis.statut !== 'STABILISE' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateCrisisStatus(risk.rawCrisis!, 'INTERVENTION_ACTIVE')}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Activer Intervention
                    </button>
                  )}

                  {risk.rawCrisis && risk.rawCrisis.statut !== 'STABILISE' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateCrisisStatus(risk.rawCrisis!, 'STABILISE')}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Stabiliser
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleBroadcastToNotifications(risk)}
                    title="Diffuser cette alerte dans le flux de notifications"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>Diffuser</span>
                  </button>

                  {onNavigateToModule && (
                    <button
                      type="button"
                      onClick={() => onNavigateToModule('CRISES_URGENCE', 'cri_veille')}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                    >
                      <span>Gérer ESU</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
