/**
 * Panneau Interopérabilité Temps Réel SIGEA / Systèmes Interministériels & e-Portail de Saisie CAMOS
 */

import React, { useState, useMemo } from 'react';
import {
  Activity,
  RefreshCw,
  Server,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Link2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  Send
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  CamosEportailDialogueService,
  CamosSystemConnector,
  CamosEportailSubmission,
  ConnectionMode,
  EportailTemplateId,
  EPORTAIL_TEMPLATE_LABELS
} from '../../../services/camosEportailDialogueService';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL
} from '../../../data/sigeaInterconnectedFormsRegistry';

interface CamosEportailPanelProps {
  currentUser: SIGEAUser;
  connectors: CamosSystemConnector[];
  submissions: CamosEportailSubmission[];
  onConnectorsChange: (updated: CamosSystemConnector[]) => void;
  onSubmissionsChange: (updated: CamosEportailSubmission[]) => void;
  onNotify: (msg: string) => void;
  onOpenDialogueWithActor?: (actorStructure: string, systemId: string) => void;
}

const REGIONS_NIGER = [
  'Agadez',
  'Diffa',
  'Dosso',
  'Maradi',
  'Niamey',
  'Tahoua',
  'Tillabéri',
  'Zinder',
  'National (8 Régions)'
];

const MODE_LABELS: Record<ConnectionMode, { label: string; style: string }> = {
  API_TEMPS_REEL: {
    label: 'API Temps Réel',
    style:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
  },
  SYNCHRO_BATCH: {
    label: 'Synchro Batch + Complément',
    style:
      'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700'
  },
  MANUEL_EPORTAIL: {
    label: 'Hors-Ligne → e-Portail',
    style:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700'
  }
};

export const CamosEportailPanel: React.FC<CamosEportailPanelProps> = ({
  currentUser,
  connectors,
  submissions,
  onConnectorsChange,
  onSubmissionsChange,
  onNotify,
  onOpenDialogueWithActor
}) => {
  const [sigeaRefreshTick, setSigeaRefreshTick] = useState(0);
  const sigeaLive = useMemo(
    () => CamosEportailDialogueService.getSigeaLiveIngestion(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sigeaRefreshTick, submissions.length]
  );

  const [expandedSystemIds, setExpandedSystemIds] = useState<Record<string, boolean>>({
    'SYS-SIGEA-MEN': true,
    'SYS-MESRIT-SUP': true,
    'SYS-MJCAS': true,
    'SYS-ANFICT-COLL': true
  });

  // État du formulaire e-Portail adaptatif
  const [selectedSystemId, setSelectedSystemId] = useState<string>('SYS-MJCAS');
  const currentSystem = useMemo(
    () => connectors.find((c) => c.id === selectedSystemId) || connectors[0],
    [connectors, selectedSystemId]
  );

  const [selectedSubEntityId, setSelectedSubEntityId] = useState<string>(
    currentSystem?.sousEntites[0]?.id || ''
  );

  const currentSubEntity = useMemo(
    () =>
      currentSystem?.sousEntites.find((se) => se.id === selectedSubEntityId) ||
      currentSystem?.sousEntites[0],
    [currentSystem, selectedSubEntityId]
  );

  const [templateId, setTemplateId] = useState<EportailTemplateId>(
    currentSubEntity?.templateEportail || 'DONNEES_SCOLAIRES_VILLAGE_CGDES'
  );
  const [periodeCouverte, setPeriodeCouverte] = useState('Décembre 2026 (T4)');
  const [regionOuPortee, setRegionOuPortee] = useState('Tillabéri');
  const [declarantNom, setDeclarantNom] = useState(currentUser.nom);
  const [declarantFonction, setDeclarantFonction] = useState(
    currentUser.roleLibelle || 'Point Focal Institutionnel e-Portail'
  );
  const [declarantContact, setDeclarantContact] = useState(currentUser.login || 'focal@gouv.ne');
  const [observations, setObservations] = useState('');
  const [notifierMessagerie, setNotifierMessagerie] = useState(true);
  const [organigrammeCode, setOrganigrammeCode] = useState(ORGANES_MEN_REFERENTIEL[18]);
  const [ptfPartenaireCode, setPtfPartenaireCode] = useState(PTF_PARTENAIRES_REFERENTIEL[0]);
  const [conventionPtfRef, setConventionPtfRef] = useState('PSEF-CAMOS-2026-T4');
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Champs dynamiques par gabarit métier
  const [formMetrics, setFormMetrics] = useState<Record<string, string | number>>({
    // Budget / RSF
    montantEngageFcfa: 420000000,
    montantDecaisseFcfa: 365000000,
    piecesJustifieesPct: 92,
    // Infra 63m2
    salles63m2Achevees: 12,
    latrinesWashLivrees: 8,
    conformiteNormePmrPct: 95,
    // Villages / CGDES / MJCAS
    structuresCouvertes: 15,
    apprenantsOuBeneficiaires: 1840,
    partFillesPct: 49.2,
    elevesPdiAccueil: 115,
    paillotesRemplacees: 6,
    // MESRI/T
    etablissementsDeclares: 4,
    etudiantsInscrits: 3250,
    tauxInsertionProPct: 79.5,
    projetsRechercheActifs: 12,
    // MFPTE / Social / Santé
    dossiersTraites: 245,
    dossiersEnAttente: 38,
    visitesMedicalesOuReferencements: 94
  });

  const handleSelectSystemForEportail = (sysId: string, subId?: string) => {
    const sys = connectors.find((c) => c.id === sysId);
    if (!sys) return;
    const sub = sys.sousEntites.find((s) => s.id === subId) || sys.sousEntites[0];
    setSelectedSystemId(sys.id);
    if (sub) {
      setSelectedSubEntityId(sub.id);
      setTemplateId(sub.templateEportail);
    }
    if (typeof document !== 'undefined') {
      document.getElementById('camos-eportail-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleSubMode = (sysId: string, subId: string, mode: ConnectionMode) => {
    const updated = CamosEportailDialogueService.toggleSubEntityConnectionMode(
      sysId,
      subId,
      mode,
      currentUser
    );
    onConnectorsChange(updated);
    onNotify(`Mode d'intégration mis à jour : ${MODE_LABELS[mode].label}.`);
  };

  const handleSyncSystem = (sysId: string, sysName: string) => {
    const res = CamosEportailDialogueService.syncSystemNow(sysId, currentUser);
    onConnectorsChange(res.connectors);
    if (res.syncedRecords > 0) {
      onNotify(
        `Synchronisation ${sysName} réussie : +${res.syncedRecords} enregistrements consolidés.${
          res.requiresEportail ? ' Sous-entités hors-ligne à compléter via e-Portail.' : ''
        }`
      );
    } else {
      onNotify(`${sysName} opère en mode hors-ligne : utilisez le formulaire e-Portail ci-dessous.`);
      handleSelectSystemForEportail(sysId);
    }
  };

  const getTemplatePayloadSubset = (): Record<string, string | number | boolean> => {
    switch (templateId) {
      case 'EXECUTION_BUDGETAIRE_RSF':
        return {
          montantEngageFcfa: Number(formMetrics.montantEngageFcfa || 0),
          montantDecaisseFcfa: Number(formMetrics.montantDecaisseFcfa || 0),
          piecesJustifieesPct: Number(formMetrics.piecesJustifieesPct || 0)
        };
      case 'INFRASTRUCTURES_ANFICT_63M2':
        return {
          salles63m2Achevees: Number(formMetrics.salles63m2Achevees || 0),
          latrinesWashLivrees: Number(formMetrics.latrinesWashLivrees || 0),
          conformiteNormePmrPct: Number(formMetrics.conformiteNormePmrPct || 0)
        };
      case 'ENSEIGNEMENT_SUP_RECHERCHE_EFTP':
        return {
          etablissementsDeclares: Number(formMetrics.etablissementsDeclares || 0),
          etudiantsInscrits: Number(formMetrics.etudiantsInscrits || 0),
          tauxInsertionProPct: Number(formMetrics.tauxInsertionProPct || 0),
          projetsRechercheActifs: Number(formMetrics.projetsRechercheActifs || 0)
        };
      case 'RH_CONTRACTUELS_ESU_SOCIAL_SANTE':
        return {
          dossiersTraites: Number(formMetrics.dossiersTraites || 0),
          dossiersEnAttente: Number(formMetrics.dossiersEnAttente || 0),
          visitesMedicalesOuReferencements: Number(formMetrics.visitesMedicalesOuReferencements || 0)
        };
      default:
        return {
          structuresCouvertes: Number(formMetrics.structuresCouvertes || 0),
          apprenantsOuBeneficiaires: Number(formMetrics.apprenantsOuBeneficiaires || 0),
          partFillesPct: Number(formMetrics.partFillesPct || 0),
          elevesPdiAccueil: Number(formMetrics.elevesPdiAccueil || 0),
          paillotesRemplacees: Number(formMetrics.paillotesRemplacees || 0)
        };
    }
  };

  const handleSubmitEportail = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    try {
      const res = CamosEportailDialogueService.submitEportailForm(
        {
          systemeId: selectedSystemId,
          sousEntiteId: selectedSubEntityId || currentSubEntity?.id || '',
          templateId,
          periodeCouverte,
          regionOuPortee,
          declarantNom,
          declarantFonction,
          declarantContact,
          organigrammeCode,
          ptfPartenaireCode,
          conventionPtfRef,
          donneesMetier: getTemplatePayloadSubset(),
          observations:
            observations.trim() || 'Déclaration officielle transmise via le e-Portail CAMOS Primature.',
          notifieMessagerie: notifierMessagerie
        },
        currentUser
      );
      onSubmissionsChange(res.allSubmissions);
      onConnectorsChange(CamosEportailDialogueService.getConnectors());
      setObservations('');
      onNotify(
        `Bordereau e-Portail ${res.submission.referenceBordereau} transmis (Fiabilité ${
          res.submission.indiceFiabilitePct ?? 95
        }%, 0 Doublon) et scellé SHA-256.`
      );
    } catch (err: any) {
      setSubmitError(
        err?.message ||
          'Bordereau rejeté par le contrôle Anti-Doublon & Fiabilité CAMOS.'
      );
    }
  };

  const handleStatusChange = (
    submissionId: string,
    status: CamosEportailSubmission['statutCamos']
  ) => {
    const updated = CamosEportailDialogueService.updateEportailStatus(
      submissionId,
      status,
      currentUser
    );
    onSubmissionsChange(updated);
    onNotify(`Statut du bordereau e-Portail mis à jour (${status.replace(/_/g, ' ')}).`);
  };

  const subEntitiesStats = useMemo(() => {
    const allSubs = connectors.flatMap((c) => c.sousEntites);
    const apiCount = allSubs.filter((s) => s.modeConnexion === 'API_TEMPS_REEL').length;
    const batchCount = allSubs.filter((s) => s.modeConnexion === 'SYNCHRO_BATCH').length;
    const manualCount = allSubs.filter((s) => s.modeConnexion === 'MANUEL_EPORTAIL').length;
    return { total: allSubs.length, apiCount, batchCount, manualCount };
  }, [connectors]);

  return (
    <div className="space-y-4">
      {/* BLOC 1 : INGESTION DIRECTE SIGEA-MEN TEMPS RÉEL */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <Activity className="w-3.5 h-3.5" />
              <span>Flux Direct SIGEA-MEN Niger → Cellule CAMOS Primature</span>
            </div>
            <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Alimentation Automatique Temps Réel depuis les Moteurs SIGEA
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Agrégation directe des données produites dans SIGEA (Directions DRH/DAF/DEP, Crises ESU, Référencements Social/Santé et Scorecards des 8 DREN).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSigeaRefreshTick((t) => t + 1);
              onNotify('Flux internes SIGEA-MEN ré-aspirés en temps réel par la Primature CAMOS.');
            }}
            className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualiser Flux SIGEA</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">IQSE / IFD Live</div>
            <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
              {sigeaLive.iqseNational}% / {sigeaLive.ifdNational}%
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Élèves PDI / Réfugiés</div>
            <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
              {sigeaLive.elevesPdiSuivis.toLocaleString('fr-FR')}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Crises &amp; Écoles ESU</div>
            <div className="text-base font-black text-amber-700 dark:text-amber-300 tabular-nums">
              {sigeaLive.crisesActives} / {sigeaLive.ecolesHumanitaires}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Fiches Social &amp; Santé</div>
            <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
              {sigeaLive.referencementsInterministeriels}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Activités Directions</div>
            <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
              {sigeaLive.activitesCentralesEnRegistre}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Sous-Entités Connectées</div>
            <div className="text-base font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
              {subEntitiesStats.apiCount + subEntitiesStats.batchCount} / {subEntitiesStats.total}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-black text-slate-800 dark:text-slate-100 mb-2">
              Flux Directions Centrales (DRH / DAF / DEP)
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {sigeaLive.directionsRemontees.map((dir) => (
                <div
                  key={dir.code}
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <div className="font-black text-slate-900 dark:text-white">{dir.code}</div>
                  <div className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                    {dir.tauxExecutionPct}% exéc.
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {dir.statutTransmission.replace(/_/g, ' ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-black text-slate-800 dark:text-slate-100 mb-2">
              Régions en Vigilance Remontées automatiquement par SIGEA
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {sigeaLive.regionsCritiques.map((reg) => (
                <div
                  key={reg.code}
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <div className="font-black text-slate-900 dark:text-white truncate">{reg.region}</div>
                  <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                    IQSE {reg.iqse} · {reg.strRatio}:1
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {reg.elevesPdi.toLocaleString('fr-FR')} PDI
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BLOC 2 : SWITCHBOARD SYSTÈMES INTERMINISTÉRIELS & SOUS-ENTITÉS */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Passerelles Interministérielles &amp; Sous-Entités (Bascule Auto e-Portail)</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Visualisez chaque système (MFIN, MFPTE, MESRI/T, MJCAS, ANFICT, MASPFPE/MSP, PTF) et ses sous-entités. Basculez un mode en « Hors-Ligne → e-Portail » pour activer la collecte par formulaire.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold shrink-0">
            <span className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700 tabular-nums">
              {subEntitiesStats.apiCount} API Live
            </span>
            <span className="px-2 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-700 tabular-nums">
              {subEntitiesStats.batchCount} Batch
            </span>
            <span className="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-700 tabular-nums">
              {subEntitiesStats.manualCount} e-Portail Requis
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {connectors.map((sys) => {
            const expanded = Boolean(expandedSystemIds[sys.id]);
            const modeMeta = MODE_LABELS[sys.modeGlobal];
            const hasManualSub = sys.sousEntites.some((se) => se.modeConnexion === 'MANUEL_EPORTAIL');

            return (
              <div
                key={sys.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 overflow-hidden"
              >
                <div className="p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                        {sys.institutionSigle}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${modeMeta.style}`}>
                        {modeMeta.label}
                      </span>
                      {hasManualSub && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200">
                          Formulaire e-Portail actif sur sous-entité
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">{sys.systemeNom}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{sys.descriptionFlux}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="text-right mr-1 hidden sm:block">
                      <div className="text-xs font-black text-slate-900 dark:text-white tabular-nums">
                        Fiabilité {sys.fiabilitePct}%
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {sys.latenceMs ? `${sys.latenceMs} ms` : 'Hors-ligne (e-Portail)'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSyncSystem(sys.id, sys.institutionSigle)}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Synchroniser</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSystemForEportail(sys.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>e-Portail</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSystemIds((prev) => ({ ...prev, [sys.id]: !prev[sys.id] }))
                      }
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                      aria-label="Afficher les sous-entités"
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
                    {sys.sousEntites.map((sub) => {
                      const subMeta = MODE_LABELS[sub.modeConnexion];
                      return (
                        <div
                          key={sub.id}
                          className="p-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">{sub.nom}</span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${subMeta.style}`}>
                                {subMeta.label}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                                Complétude {sub.completudePct}% · {sub.enregistrementsDisponibles.toLocaleString('fr-FR')} dossiers
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              Canal : {sub.protocoleOuCanal}
                              {sub.champsManquantsOuAttendus.length > 0 && (
                                <span className="text-amber-700 dark:text-amber-300 font-semibold">
                                  {' '}
                                  · Attendu : {sub.champsManquantsOuAttendus[0]}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              value={sub.modeConnexion}
                              onChange={(e) =>
                                handleToggleSubMode(sys.id, sub.id, e.target.value as ConnectionMode)
                              }
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-900 dark:text-white"
                            >
                              <option value="API_TEMPS_REEL">API Temps Réel</option>
                              <option value="SYNCHRO_BATCH">Synchro Batch</option>
                              <option value="MANUEL_EPORTAIL">Hors-Ligne → e-Portail</option>
                            </select>

                            {sub.modeConnexion === 'MANUEL_EPORTAIL' ? (
                              <button
                                type="button"
                                onClick={() => handleSelectSystemForEportail(sys.id, sub.id)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <UploadCloud className="w-3 h-3" />
                                <span>Remplir Formulaire</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSelectSystemForEportail(sys.id, sub.id)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                              >
                                Compléter e-Portail
                              </button>
                            )}

                            {onOpenDialogueWithActor && (
                              <button
                                type="button"
                                onClick={() => onOpenDialogueWithActor(sub.nom, sys.id)}
                                className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <MessageSquarePlus className="w-3 h-3" />
                                <span>Relancer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* BLOC 3 : FORMULAIRE ADAPTATIF e-PORTAIL CAMOS */}
      <form
        id="camos-eportail-form-anchor"
        onSubmit={handleSubmitEportail}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-2xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Guichet Numérique de Suppléance · e-Portail CAMOS Primature</span>
            </div>
            <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Formulaire Adaptatif de Saisie &amp; Transmission vers la CAMOS
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pour toute entité ou sous-entité non connectée par API (MJCAS, Écoles d’Ingénieurs MESRI/T, CGDES ruraux, Trésoreries, CSI), déclarez directement vos données structurées avec accusé WORM SHA-256.
            </p>
          </div>
          {currentSubEntity?.modeConnexion === 'MANUEL_EPORTAIL' && (
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center gap-1.5 shrink-0 self-start">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Système hors connexion API — Saisie e-Portail requise</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Ministère / Système Source
            </label>
            <select
              value={selectedSystemId}
              onChange={(e) => {
                const sys = connectors.find((c) => c.id === e.target.value);
                setSelectedSystemId(e.target.value);
                if (sys?.sousEntites[0]) {
                  setSelectedSubEntityId(sys.sousEntites[0].id);
                  setTemplateId(sys.sousEntites[0].templateEportail);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
            >
              {connectors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.institutionSigle} — {c.ministereOuPartenaire}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sous-Entité Déclarante
            </label>
            <select
              value={selectedSubEntityId}
              onChange={(e) => {
                setSelectedSubEntityId(e.target.value);
                const sub = currentSystem?.sousEntites.find((s) => s.id === e.target.value);
                if (sub) setTemplateId(sub.templateEportail);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
            >
              {currentSystem?.sousEntites.map((se) => (
                <option key={se.id} value={se.id}>
                  {se.sigle} ({MODE_LABELS[se.modeConnexion].label})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Gabarit de Formulaire e-Portail
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value as EportailTemplateId)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
            >
              {(Object.keys(EPORTAIL_TEMPLATE_LABELS) as EportailTemplateId[]).map((tid) => (
                <option key={tid} value={tid}>
                  {EPORTAIL_TEMPLATE_LABELS[tid]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Région / Portée &amp; Période
            </label>
            <div className="flex gap-1.5">
              <select
                value={regionOuPortee}
                onChange={(e) => setRegionOuPortee(e.target.value)}
                className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {REGIONS_NIGER.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={periodeCouverte}
                onChange={(e) => setPeriodeCouverte(e.target.value)}
                className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Champs dynamiques adaptés au gabarit */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="text-xs font-black text-slate-900 dark:text-white">
            Données Métier Requises — {EPORTAIL_TEMPLATE_LABELS[templateId]}
          </div>

          {templateId === 'EXECUTION_BUDGETAIRE_RSF' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Montant Engagé (FCFA)
                </label>
                <input
                  type="number"
                  value={formMetrics.montantEngageFcfa}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, montantEngageFcfa: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Montant Décaissé / Payé (FCFA)
                </label>
                <input
                  type="number"
                  value={formMetrics.montantDecaisseFcfa}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, montantDecaisseFcfa: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Pièces Justificatives RSF Validées (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formMetrics.piecesJustifieesPct}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, piecesJustifieesPct: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>
          )}

          {templateId === 'INFRASTRUCTURES_ANFICT_63M2' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Salles Standard 63m² Achevées
                </label>
                <input
                  type="number"
                  value={formMetrics.salles63m2Achevees}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, salles63m2Achevees: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Blocs Latrines / Points WASH Livrés
                </label>
                <input
                  type="number"
                  value={formMetrics.latrinesWashLivrees}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, latrinesWashLivrees: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Taux Conformité Norme PMR / 63m² (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formMetrics.conformiteNormePmrPct}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, conformiteNormePmrPct: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>
          )}

          {templateId === 'DONNEES_SCOLAIRES_VILLAGE_CGDES' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Écoles / CPJ Couverts
                </label>
                <input
                  type="number"
                  value={formMetrics.structuresCouvertes}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, structuresCouvertes: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Élèves / Jeunes Actifs
                </label>
                <input
                  type="number"
                  value={formMetrics.apprenantsOuBeneficiaires}
                  onChange={(e) =>
                    setFormMetrics((p) => ({
                      ...p,
                      apprenantsOuBeneficiaires: Number(e.target.value)
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Part Filles (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formMetrics.partFillesPct}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, partFillesPct: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Élèves PDI Accueillis
                </label>
                <input
                  type="number"
                  value={formMetrics.elevesPdiAccueil}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, elevesPdiAccueil: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Paillotes Remplacées
                </label>
                <input
                  type="number"
                  value={formMetrics.paillotesRemplacees}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, paillotesRemplacees: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>
          )}

          {templateId === 'ENSEIGNEMENT_SUP_RECHERCHE_EFTP' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Écoles / Instituts Déclarants
                </label>
                <input
                  type="number"
                  value={formMetrics.etablissementsDeclares}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, etablissementsDeclares: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Étudiants Inscrits LMD/STEM
                </label>
                <input
                  type="number"
                  value={formMetrics.etudiantsInscrits}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, etudiantsInscrits: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Taux d’Insertion Pro (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formMetrics.tauxInsertionProPct}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, tauxInsertionProPct: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Projets Recherche Actifs
                </label>
                <input
                  type="number"
                  value={formMetrics.projetsRechercheActifs}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, projetsRechercheActifs: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>
          )}

          {templateId === 'RH_CONTRACTUELS_ESU_SOCIAL_SANTE' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Dossiers Traités (Solde / ESU)
                </label>
                <input
                  type="number"
                  value={formMetrics.dossiersTraites}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, dossiersTraites: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Dossiers en Instance / Visa
                </label>
                <input
                  type="number"
                  value={formMetrics.dossiersEnAttente}
                  onChange={(e) =>
                    setFormMetrics((p) => ({ ...p, dossiersEnAttente: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Prises en Charge Social/Santé (%)
                </label>
                <input
                  type="number"
                  max={100}
                  value={formMetrics.visitesMedicalesOuReferencements}
                  onChange={(e) =>
                    setFormMetrics((p) => ({
                      ...p,
                      visitesMedicalesOuReferencements: Number(e.target.value)
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>
          )}
        </div>

        {/* Signataire & Observations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nom du Déclarant / Point Focal
            </label>
            <input
              type="text"
              required
              value={declarantNom}
              onChange={(e) => setDeclarantNom(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Fonction Officielle
            </label>
            <input
              type="text"
              value={declarantFonction}
              onChange={(e) => setDeclarantFonction(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Contact / Identifiant
            </label>
            <input
              type="text"
              value={declarantContact}
              onChange={(e) => setDeclarantContact(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Rattachement Organigramme MEN, PTF & Convention (Interconnexion & Anti-Doublon) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Organe MEN / Tutelle Rattachée
            </label>
            <select
              value={organigrammeCode}
              onChange={(e) => setOrganigrammeCode(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {ORGANES_MEN_REFERENTIEL.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              PTF / Guichet de Financement Associé
            </label>
            <select
              value={ptfPartenaireCode}
              onChange={(e) => setPtfPartenaireCode(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {PTF_PARTENAIRES_REFERENTIEL.map((ptf) => (
                <option key={ptf} value={ptf}>
                  {ptf}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Référence Convention / Imputation LOLF
            </label>
            <input
              type="text"
              value={conventionPtfRef}
              onChange={(e) => setConventionPtfRef(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>

        <div className="text-xs">
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Observations, Points de Blocage ou Précisions pour la Primature (CAMOS)
          </label>
          <textarea
            rows={2}
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Ex : Retards acheminement terrain, écarts relevés, besoins d'arbitrage interministériel..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        {submitError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={notifierMessagerie}
              onChange={(e) => setNotifierMessagerie(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Émettre un accusé officiel dans la Messagerie Interne SIGEA</span>
          </label>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Transmettre à la CAMOS (Scellement WORM)</span>
          </button>
        </div>
      </form>

      {/* BLOC 4 : FILE DE RÉCEPTION & CONTRÔLE e-PORTAIL */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Bordereaux e-Portail Reçus &amp; Vérifiés par la CAMOS ({submissions.length})</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Intégration directe KPIs Primature
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-bold">Bordereau &amp; Date</th>
                <th className="py-2 pr-3 font-bold">Entité &amp; Déclarant</th>
                <th className="py-2 pr-3 font-bold">Synthèse Données</th>
                <th className="py-2 pr-3 font-bold">Statut CAMOS</th>
                <th className="py-2 font-bold text-right">Contrôle Analyste</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-3">
                    <div className="font-mono font-bold text-slate-900 dark:text-white">
                      {sub.referenceBordereau}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {new Date(sub.dateSoumissionIso).toLocaleDateString('fr-FR')} · {sub.periodeCouverte}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{sub.sousEntiteNom}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sub.declarantNom} ({sub.declarantFonction})
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 max-w-xs">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{sub.impactKpiResume}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      {sub.hashWorm}
                      {sub.indiceFiabilitePct ? ` · Fiabilité ${sub.indiceFiabilitePct}%` : ''}
                    </div>
                    {sub.cleUniciteComposite && (
                      <div className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 truncate">
                        Clé MDM : {sub.cleUniciteComposite}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-block font-bold px-2 py-0.5 rounded text-[10px] border ${
                        sub.statutCamos === 'INTEGRE_KPIS'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                          : sub.statutCamos === 'VERIFIE_CAMOS'
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700'
                            : sub.statutCamos === 'COMPLEMENT_REQUIS'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700'
                              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                      }`}
                    >
                      {sub.statutCamos.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1">
                      {sub.statutCamos !== 'INTEGRE_KPIS' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sub.id, 'INTEGRE_KPIS')}
                          className="px-2 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Intégrer KPIs</span>
                        </button>
                      )}
                      {sub.statutCamos === 'RECU_EPORTAIL' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sub.id, 'VERIFIE_CAMOS')}
                          className="px-2 py-1 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          <span>Vérifier</span>
                        </button>
                      )}
                      {sub.statutCamos !== 'COMPLEMENT_REQUIS' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sub.id, 'COMPLEMENT_REQUIS')}
                          className="px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-700 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          Complément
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
    </div>
  );
};
