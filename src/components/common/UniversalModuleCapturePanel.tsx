/**
 * SIGEA-MEN Niger - Panneau Universel de Capture des Activités, Acteurs,
 * Champs Opérationnels & Indicateurs Multi-Niveaux par Module et Service.
 *
 * Présent dans l'espace de travail de chacun des 86 modules afin de garantir
 * que chaque module et chacun de ses services/sous-modules puisse capturer
 * l'ensemble des informations destinées aux activités, aux acteurs et aux indicateurs.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  ClipboardList,
  PlusCircle,
  Users,
  BarChart3,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileDown,
  FileSpreadsheet,
  Search,
  Building2,
  Trash2,
  Sliders,
  X,
  Phone,
  ShieldCheck,
  Target,
  Plus,
  Coins
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId, getNavSections, SubMenuItem } from '../layout/Sidebar';
import { TRANSLATIONS } from '../../data/translations';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  ModuleActivityActorService,
  ModuleActivityActorRecord,
  ModuleIndicatorCapture,
  ActivityCaptureType,
  FundingSourceType,
  NIGER_REGIONS,
  ADMIN_LEVEL_LABELS,
  computeIndicatorStatus
} from '../../services/moduleActivityActorService';
import { AdminIndicatorLevel, ActivityHorizon } from '../../services/operationsAnticipationService';
import { InterconnectedSigeaFieldsBlock } from './InterconnectedSigeaFieldsBlock';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from '../../data/sigeaInterconnectedFormsRegistry';

interface UniversalModuleCapturePanelProps {
  currentUser: SIGEAUser;
  activeModule: ActiveModuleId;
  activeSubModule?: string;
}

const ACTIVITY_TYPE_LABELS: Record<ActivityCaptureType, string> = {
  OPERATION_TERRAIN: 'Opération Terrain & Déploiement',
  MISSION_INSPECTION: 'Mission d’Inspection & Contrôle',
  COLLECTE_DONNEES: 'Collecte Statistique & Enquête',
  FORMATION_CAPACITES: 'Formation & Renforcement de Capacités',
  AFFECTATION_DEPLOIEMENT: 'Affectation, Mobilité & Dotation',
  PASSATION_EXECUTION: 'Exécution Budgétaire & Marchés',
  URGENCE_INTERVENTION: 'Intervention d’Urgence & Crise',
  CONCERTATION_ACTEURS: 'Concertation, COGES & Arbitrage'
};

const FUNDING_LABELS: Record<FundingSourceType, string> = {
  BUDGET_ETAT_LOLF: 'Budget National (LOLF / Trésor)',
  FONDS_COMMUN_SECTORIEL: 'Fonds Commun Sectoriel Éducation (FCSE)',
  UNICEF: 'UNICEF',
  BANQUE_MONDIALE: 'Banque Mondiale (LIRE / PASEC)',
  PAM: 'Programme Alimentaire Mondial (PAM)',
  AFD: 'Agence Française de Développement (AFD)',
  COGES_LOCAL: 'Contribution COGES / Collectivités',
  AUTRE: 'Autre Financement Partenaire'
};

export const UniversalModuleCapturePanel: React.FC<UniversalModuleCapturePanelProps> = ({
  currentUser,
  activeModule,
  activeSubModule
}) => {
  const { isDarkMode } = useSahelianTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [records, setRecords] = useState<ModuleActivityActorRecord[]>([]);
  const [filterServiceOnly, setFilterServiceOnly] = useState(false);
  const [filterHorizon, setFilterHorizon] = useState<'ALL' | ActivityHorizon>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editProgress, setEditProgress] = useState<number>(0);
  const [editStatut, setEditStatut] = useState<ModuleActivityActorRecord['statut']>('EN_COURS');
  const [editIndicatorVals, setEditIndicatorVals] = useState<Record<string, number>>({});

  // Récupération de la liste des services/sous-modules du module courant
  const availableServices: SubMenuItem[] = useMemo(() => {
    const sections = getNavSections(TRANSLATIONS['fr'], 3);
    for (const s of sections) {
      const found = s.items.find(it => it.id === activeModule);
      if (found && found.subMenus && found.subMenus.length > 0) {
        return found.subMenus;
      }
    }
    return [
      { id: `${activeModule.toLowerCase()}_general`, label: 'Service Principal & Opérations' },
      { id: `${activeModule.toLowerCase()}_acteurs`, label: 'Coordination Acteurs & Bénéficiaires' },
      { id: `${activeModule.toLowerCase()}_indicateurs`, label: 'Indicateurs & Rapports S&E' }
    ];
  }, [activeModule]);

  const activeServiceObj = useMemo(() => {
    if (activeSubModule) {
      const match = availableServices.find(s => s.id === activeSubModule);
      if (match) return match;
    }
    return availableServices[0];
  }, [availableServices, activeSubModule]);

  const blueprint = useMemo(
    () => ModuleActivityActorService.getCaptureBlueprint(activeModule, activeSubModule),
    [activeModule, activeSubModule]
  );

  // Formulaire complet multi-sections (Activité + Acteurs + Nouveaux champs + Indicateurs)
  const buildEmptyForm = () => ({
    subModuleId: activeServiceObj?.id || `${activeModule.toLowerCase()}_general`,
    serviceLabel: activeServiceObj?.label || 'Service Opérationnel',
    titre: '',
    typeActivite: 'OPERATION_TERRAIN' as ActivityCaptureType,
    description: '',
    horizon: 'EN_COURS' as ActivityHorizon,
    priorite: 'HAUTE' as 'CRITIQUE' | 'HAUTE' | 'NORMALE',
    statut: 'EN_COURS' as ModuleActivityActorRecord['statut'],
    progressionPct: 35,

    acteurPrincipalNom: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    acteurPrincipalMatricule: currentUser?.matricule || 'MEN-2026-001',
    acteurPrincipalRole: currentUser?.roleLibelle || blueprint.defaultRoleActeur,
    contactTelephone: '+227 96 00 00 00',
    directionServiceEmetteur: currentUser?.structureNom || blueprint.defaultDirectionEmettrice,
    directionServiceDestinataire: 'Secrétariat Général / DREN & Acteurs Terrain',
    acteursCoIntervenantsStr: 'Chef d’Établissement, Inspecteur ICEP, Représentant COGES',
    partenairesExternesStr: 'Collectivité Locale, PTF Sectoriel',
    delegueA: '',
    beneficiairesFilles: 120,
    beneficiairesGarcons: 125,
    beneficiairesEnseignants: 12,
    etablissementsImpactes: 3,

    dateDebut: new Date().toISOString().split('T')[0],
    echeanceDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    livrableAttendu: blueprint.defaultLivrable,
    baseLegale: blueprint.defaultBaseLegale,
    budgetAlloueFcfa: 2500000,
    budgetEngageFcfa: 1500000,
    sourceFinancement: 'BUDGET_ETAT_LOLF' as FundingSourceType,
    zoneRegion: currentUser?.region && currentUser.region !== 'National' ? currentUser.region : 'Niamey',
    zoneDepartement: 'Chef-lieu / Département',
    zoneCommuneVillage: 'Commune Urbaine / Rurale',
    codeUeiStructure: currentUser?.structureId || 'UEI-MEN-001',
    pieceJustificativeRef: `PV-${activeModule.slice(0, 4)}-2026`,
    observationsTerrain: '',
    codeOrganeOrganigramme: ORGANES_MEN_REFERENTIEL[currentUser?.niveau >= 9 ? 13 : 5] || ORGANES_MEN_REFERENTIEL[1],
    niveauHierarchiqueRbac: `Niveau ${currentUser?.niveau ?? 5} -> Visa N+1 : Tutelle Directe`,
    codeStructureUei: currentUser?.structureId || 'UEI-MEN-001',
    ancrageTerritorialComplet: `${currentUser?.region && currentUser.region !== 'National' ? currentUser.region : 'Niamey'} / Chef-lieu / Commune`,
    moduleSourceEtSousModule: `${activeModule} -> ${activeServiceObj?.id || `${activeModule.toLowerCase()}_general`}`,
    sousSousModuleCible: activeServiceObj?.label || 'Écran Opérationnel Principal',
    modulesDestinatairesInterconnectes: 'DASHBOARD, CAMOS_PRIMATURE, RAPPORTS, MDM',
    acteurInterneResponsableId: `${currentUser?.matricule || 'MEN-2026-001'} · ${currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Agent MEN'}`,
    acteurExterneTypeEtNom: ACTEURS_EXTERNES_TYPES[0],
    partenairePtfCode: PTF_PARTENAIRES_REFERENTIEL[0],
    codeProjetConventionPtf: `LOLF-${activeModule.slice(0, 4)}-2026`,
    ministereInterministerielLien: MINISTERES_INTERMINISTERIELS_REFERENTIEL[1],
    referenceProtocoleIntermin: `PASS-${activeModule.slice(0, 4)}-2026-01`,
    baseLegaleActeId: blueprint.defaultBaseLegale,
    indicateurs: blueprint.suggestedIndicators.map(ind => ({
      code: ind.code,
      libelle: ind.libelle,
      niveauAdmin: ind.niveauAdmin,
      valeurRealisee: Math.round(ind.valeurCible * 0.72),
      valeurCible: ind.valeurCible,
      seuilCritique: ind.seuilCritique,
      unite: ind.unite,
      tendance: 'HAUSSE' as 'HAUSSE' | 'STABLE' | 'BAISSE',
      recommandationCorrective: 'Poursuivre la collecte hebdomadaire auprès des points focaux.'
    }))
  });

  const [formState, setFormState] = useState(buildEmptyForm);

  // Rafraîchir les données et réinitialiser les valeurs par défaut du formulaire lors du changement de module/service
  const loadRecords = () => {
    setRecords(ModuleActivityActorService.getRecordsByModule(activeModule, activeSubModule));
  };

  useEffect(() => {
    loadRecords();
    const unsub = ModuleActivityActorService.subscribe(loadRecords);
    return () => unsub();
  }, [activeModule, activeSubModule]);

  useEffect(() => {
    setFormState(buildEmptyForm());
  }, [activeModule, activeSubModule]);

  // Ouverture depuis les barres supérieures (TopSubmenuBar / ModulePedagogicalActionBar)
  useEffect(() => {
    const handleOpenEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ openForm?: boolean }>;
      setIsExpanded(true);
      if (customEv.detail?.openForm) {
        setFormState(buildEmptyForm());
        setIsCaptureModalOpen(true);
      }
    };
    window.addEventListener('sigea:open-universal-capture', handleOpenEvent);
    return () => window.removeEventListener('sigea:open-universal-capture', handleOpenEvent);
  }, [activeModule, activeSubModule]);

  const summary = useMemo(
    () => ModuleActivityActorService.getSummaryForModule(activeModule, activeSubModule),
    [records, activeModule, activeSubModule]
  );

  const visibleRecords = useMemo(() => {
    return records.filter(r => {
      if (filterServiceOnly && activeServiceObj && r.subModuleId !== activeServiceObj.id) return false;
      if (filterHorizon !== 'ALL' && r.horizon !== filterHorizon) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hay = `${r.titre} ${r.serviceLabel} ${r.acteurPrincipalNom} ${r.zoneRegion} ${r.zoneCommuneVillage} ${r.reference}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, filterServiceOnly, activeServiceObj, filterHorizon, searchTerm]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSubmitNewCapture = (e: React.FormEvent) => {
    e.preventDefault();
    setCaptureError(null);
    if (!formState.titre.trim() || !formState.acteurPrincipalNom.trim()) return;

    const selectedService = availableServices.find(s => s.id === formState.subModuleId);

    try {
      const created = ModuleActivityActorService.createRecord(
        {
          moduleId: activeModule,
          subModuleId: formState.subModuleId,
          serviceLabel: selectedService?.label || formState.serviceLabel,
          titre: formState.titre.trim(),
          typeActivite: formState.typeActivite,
          description:
            formState.description.trim() ||
            `Activité opérationnelle saisie dans le service « ${selectedService?.label || formState.serviceLabel} »`,
          horizon: formState.horizon,
          priorite: formState.priorite,
          statut: formState.statut,
          progressionPct: Number(formState.progressionPct),
          acteurPrincipalNom: formState.acteurPrincipalNom.trim(),
          acteurPrincipalMatricule: formState.acteurPrincipalMatricule.trim(),
          acteurPrincipalRole: formState.acteurPrincipalRole.trim(),
          contactTelephone: formState.contactTelephone.trim(),
          directionServiceEmetteur: formState.directionServiceEmetteur.trim(),
          directionServiceDestinataire: formState.directionServiceDestinataire.trim(),
          acteursCoIntervenants: formState.acteursCoIntervenantsStr
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
          partenairesExternes: formState.partenairesExternesStr
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
          delegueA: formState.delegueA.trim() || undefined,
          beneficiairesFilles: Number(formState.beneficiairesFilles) || 0,
          beneficiairesGarcons: Number(formState.beneficiairesGarcons) || 0,
          beneficiairesEnseignants: Number(formState.beneficiairesEnseignants) || 0,
          etablissementsImpactes: Number(formState.etablissementsImpactes) || 0,
          dateDebut: formState.dateDebut,
          echeanceDate: formState.echeanceDate,
          livrableAttendu: formState.livrableAttendu.trim(),
          baseLegale: formState.baseLegale.trim(),
          budgetAlloueFcfa: Number(formState.budgetAlloueFcfa) || 0,
          budgetEngageFcfa: Number(formState.budgetEngageFcfa) || 0,
          sourceFinancement: formState.sourceFinancement,
          zoneRegion: formState.zoneRegion,
          zoneDepartement: formState.zoneDepartement.trim(),
          zoneCommuneVillage: formState.zoneCommuneVillage.trim(),
          codeUeiStructure: formState.codeUeiStructure.trim(),
          pieceJustificativeRef: formState.pieceJustificativeRef.trim(),
          observationsTerrain: formState.observationsTerrain.trim() || 'RAS — Saisie validée au niveau du service.',
          indicateurs: formState.indicateurs,
          organigrammeCode: formState.codeOrganeOrganigramme,
          organigrammeNiveau: formState.niveauHierarchiqueRbac,
          sousSousModuleId: `${formState.subModuleId}_detail`,
          sousSousModuleLabel: formState.sousSousModuleCible,
          modulesDestinataires: formState.modulesDestinatairesInterconnectes
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
          acteurExterneType: formState.acteurExterneTypeEtNom,
          ptfPartenaireCode: formState.partenairePtfCode,
          conventionPtfRef: formState.codeProjetConventionPtf,
          ministereInterministerielLien: formState.ministereInterministerielLien,
          protocoleInterminRef: formState.referenceProtocoleIntermin
        },
        currentUser
      );

      setIsCaptureModalOpen(false);
      setIsExpanded(true);
      setFormState(buildEmptyForm());
      showToast(
        `Fiche « ${created.reference} » enregistrée (Fiabilité ${created.indiceFiabilitePct ?? 95}%, 0 Doublon) et scellée WORM.`
      );
    } catch (err: any) {
      setCaptureError(
        err?.message ||
          'Enregistrement bloqué par le moteur MDM Anti-Doublon & Fiabilité. Vérifiez les champs obligatoires.'
      );
    }
  };

  const handleAddIndicatorRow = () => {
    setFormState(prev => ({
      ...prev,
      indicateurs: [
        ...prev.indicateurs,
        {
          code: `IND-${activeModule.slice(0, 4)}-${prev.indicateurs.length + 1}`,
          libelle: '',
          niveauAdmin: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
          valeurRealisee: 0,
          valeurCible: 100,
          seuilCritique: 50,
          unite: '%',
          tendance: 'HAUSSE',
          recommandationCorrective: ''
        }
      ]
    }));
  };

  const handleSaveInlineUpdate = (rec: ModuleActivityActorRecord) => {
    ModuleActivityActorService.updateProgressAndIndicator(
      rec.id,
      editProgress,
      editStatut,
      editIndicatorVals,
      currentUser
    );
    setEditingRecordId(null);
    showToast(`Indicateurs et avancement mis à jour pour ${rec.reference}.`);
  };

  return (
    <section
      aria-label="Collecte Universelle des Activités, Acteurs et Indicateurs du Module"
      className="mt-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs overflow-hidden"
    >
      {/* Toast */}
      {toastMessage && (
        <div className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toastMessage}
          </span>
          <button type="button" onClick={() => setToastMessage(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bandeau Synthétique Toujours Visible sur Tous les Modules & Services */}
      <div className="px-3.5 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span className="text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              Capture Unifiée Service · {blueprint.categoryLabel}
            </span>
            <span>·</span>
            <span className="text-slate-700 dark:text-slate-200 truncate">
              Service actif : {activeServiceObj?.label}
            </span>
          </div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Registre des Activités, Acteurs, Bénéficiaires & Indicateurs du Service</span>
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span>
              <strong className="text-slate-900 dark:text-white">{summary.totalRecordsModule}</strong> fiche(s) module
              {activeSubModule ? ` (${summary.totalRecordsService} sur ce service)` : ''}
            </span>
            <span>·</span>
            <span>
              <strong className="text-slate-900 dark:text-white">{summary.uniqueActorsCount}</strong> acteur(s) & partenaires
            </span>
            <span>·</span>
            <span>
              <strong className="text-slate-900 dark:text-white">
                {summary.totalBeneficiairesEleves.toLocaleString('fr-FR')}
              </strong>{' '}
              élèves ({summary.totalBeneficiairesFilles.toLocaleString('fr-FR')} F)
            </span>
            <span>·</span>
            <span>
              Indicateurs :{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {summary.avgIndicatorAchievementPct}%
              </strong>
              {summary.criticalIndicators > 0 && (
                <span className="text-rose-600 dark:text-rose-400 font-bold">
                  {' '}
                  ({summary.criticalIndicators} seuil critique)
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setFormState(buildEmptyForm());
              setIsCaptureModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#064E3B] hover:bg-[#065F46] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Nouvelle Saisie Activité / Acteurs / Indicateurs</span>
          </button>

          <button
            type="button"
            onClick={() => ModuleActivityActorService.exportModuleCapturePdf(activeModule, currentUser, activeSubModule)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#ECFDF5] dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Exporter les activités, acteurs et indicateurs de ce module en PDF certifié"
          >
            <FileDown className="w-3.5 h-3.5 text-rose-600" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={() => ModuleActivityActorService.exportModuleCaptureExcel(activeModule, activeSubModule)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#ECFDF5] dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Exporter vers Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>{isExpanded ? 'Masquer le Registre' : `Voir Registre (${records.length})`}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Corps Dépliable : Barre de filtres + Cartes détaillées */}
      {isExpanded && (
        <div className="p-3.5 space-y-3">
          {/* KPI Détaillés */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Activités du Module</div>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {summary.totalRecordsModule}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {summary.totalRecordsService} rattachée(s) au service actif
              </div>
            </div>
            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Acteurs & Équipes</div>
              <div className="text-lg font-black text-[#064E3B] dark:text-emerald-400 mt-0.5 tabular-nums">
                {summary.uniqueActorsCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Dont {summary.totalEnseignants.toLocaleString('fr-FR')} personnels encadrés
              </div>
            </div>
            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Budget Engagé / Alloué</div>
              <div className="text-lg font-black text-amber-700 dark:text-amber-400 mt-0.5 tabular-nums">
                {(summary.totalBudgetEngage / 1000000).toFixed(1)}M / {(summary.totalBudgetAlloue / 1000000).toFixed(1)}M
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">FCFA mobilisés sur les services</div>
            </div>
            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Indicateurs Multi-Niveaux</div>
              <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                {summary.avgIndicatorAchievementPct}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {summary.indicatorCount} indicateur(s) mesuré(s)
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Filtrer par activité, acteur, région..."
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 w-60"
                />
              </div>

              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterServiceOnly}
                  onChange={e => setFilterServiceOnly(e.target.checked)}
                  className="rounded border-slate-300 accent-emerald-600"
                />
                <span>Service actif uniquement ({activeServiceObj?.label})</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'EN_COURS', 'SUIVANT_J7', 'ANTICIPE_J30', 'TERMINE'] as const).map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setFilterHorizon(h)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    filterHorizon === h
                      ? 'bg-[#064E3B] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-[#ECFDF5] dark:hover:bg-slate-700'
                  }`}
                >
                  {h === 'ALL'
                    ? 'Tous horizons'
                    : h === 'EN_COURS'
                    ? 'En cours'
                    : h === 'SUIVANT_J7'
                    ? 'Prochains J+7'
                    : h === 'ANTICIPE_J30'
                    ? 'Anticipé J+30'
                    : 'Terminé'}
                </button>
              ))}
            </div>
          </div>

          {/* Liste des fiches */}
          {visibleRecords.length === 0 ? (
            <div className="p-4 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Aucune fiche d’activité et d’acteurs n’est encore enregistrée pour « {blueprint.categoryLabel} » selon vos filtres actuels.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFormState(buildEmptyForm());
                  setIsCaptureModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#065F46] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Créer la première fiche pour ce service</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleRecords.map(rec => {
                const isEditing = editingRecordId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/40 space-y-2.5"
                  >
                    {/* Ligne de titre & métadonnées sans pills surchargées */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{rec.reference}</span>
                          <span>·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">{rec.serviceLabel}</span>
                          <span>·</span>
                          <span>{ACTIVITY_TYPE_LABELS[rec.typeActivite]}</span>
                          <span>·</span>
                          <span
                            className={`font-bold ${
                              rec.priorite === 'CRITIQUE'
                                ? 'text-rose-600 dark:text-rose-400'
                                : rec.priorite === 'HAUTE'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            Priorité {rec.priorite}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">{rec.titre}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{rec.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {rec.progressionPct}% · {rec.statut.replace(/_/g, ' ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingRecordId(null);
                            } else {
                              setEditingRecordId(rec.id);
                              setEditProgress(rec.progressionPct);
                              setEditStatut(rec.statut);
                              const map: Record<string, number> = {};
                              rec.indicateurs.forEach(ind => {
                                map[ind.id] = ind.valeurRealisee;
                              });
                              setEditIndicatorVals(map);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                        >
                          {isEditing ? 'Fermer' : 'Mettre à jour'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            ModuleActivityActorService.deleteRecord(rec.id, currentUser);
                            showToast(`Fiche ${rec.reference} retirée.`);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                          title="Supprimer cette fiche"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Grille Acteurs, Territoire & Budget */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/80 dark:border-slate-700">
                      <div className="space-y-1">
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Acteur Pilote & Équipe</span>
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {rec.acteurPrincipalNom} ({rec.acteurPrincipalMatricule})
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          {rec.acteurPrincipalRole} · {rec.contactTelephone}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          Flux : {rec.directionServiceEmetteur} ➔ {rec.directionServiceDestinataire}
                        </div>
                        {rec.acteursCoIntervenants.length > 0 && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Co-intervenants : {rec.acteursCoIntervenants.join(', ')}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-600" />
                          <span>Territoire, Échéance & Livrable</span>
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {rec.zoneRegion} · {rec.zoneDepartement} ({rec.zoneCommuneVillage})
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                          Structure {rec.codeUeiStructure} · Échéance {rec.echeanceDate}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          Livrable : {rec.livrableAttendu}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Réf. légale : {rec.baseLegale}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Bénéficiaires & Financement</span>
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {rec.beneficiairesFilles.toLocaleString('fr-FR')} filles ·{' '}
                          {rec.beneficiairesGarcons.toLocaleString('fr-FR')} garçons ·{' '}
                          {rec.beneficiairesEnseignants.toLocaleString('fr-FR')} ens.
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                          {rec.etablissementsImpactes} établissement(s) · Pièce : {rec.pieceJustificativeRef}
                        </div>
                        <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          Budget : {rec.budgetEngageFcfa.toLocaleString('fr-FR')} / {rec.budgetAlloueFcfa.toLocaleString('fr-FR')} FCFA
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {FUNDING_LABELS[rec.sourceFinancement]}
                        </div>
                      </div>
                    </div>

                    {/* Indicateurs Mesurés */}
                    {rec.indicateurs.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {rec.indicateurs.map(ind => {
                          const ratioPct =
                            ind.valeurCible > 0
                              ? Math.min(100, Math.round((ind.valeurRealisee / ind.valeurCible) * 100))
                              : 0;
                          return (
                            <div
                              key={ind.id}
                              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-800 dark:text-slate-100">
                                  [{ind.code}] {ind.libelle}
                                </span>
                                <span
                                  className={`text-[11px] font-black shrink-0 ${
                                    ind.statutSeuil === 'OPTIMAL'
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : ind.statutSeuil === 'VIGILANCE'
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-rose-600 dark:text-rose-400'
                                  }`}
                                >
                                  {ind.statutSeuil}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                <span>{ADMIN_LEVEL_LABELS[ind.niveauAdmin]}</span>
                                <span className="font-mono font-bold text-slate-900 dark:text-white">
                                  {ind.valeurRealisee} / {ind.valeurCible} {ind.unite} ({ratioPct}%)
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    ind.statutSeuil === 'OPTIMAL'
                                      ? 'bg-emerald-600'
                                      : ind.statutSeuil === 'VIGILANCE'
                                      ? 'bg-amber-500'
                                      : 'bg-rose-600'
                                  }`}
                                  style={{ width: `${ratioPct}%` }}
                                />
                              </div>
                              {ind.recommandationCorrective && (
                                <div className="text-[11px] text-slate-600 dark:text-slate-400">
                                  Action corrective : {ind.recommandationCorrective}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Panneau de mise à jour inline */}
                    {isEditing && (
                      <div className="p-3 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                              Avancement Activité (%) : {editProgress}%
                            </label>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={editProgress}
                              onChange={e => setEditProgress(Number(e.target.value))}
                              className="w-full accent-emerald-600"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                              Statut d’Exécution :
                            </label>
                            <select
                              value={editStatut}
                              onChange={e => setEditStatut(e.target.value as ModuleActivityActorRecord['statut'])}
                              className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                            >
                              <option value="PLANIFIEE">Planifiée</option>
                              <option value="EN_COURS">En cours d’exécution</option>
                              <option value="VALIDATION_REQUISE">Validation hiérarchique requise</option>
                              <option value="ACHEVEE">Achevée & certifiée</option>
                            </select>
                          </div>
                        </div>

                        {rec.indicateurs.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {rec.indicateurs.map(ind => (
                              <div key={ind.id}>
                                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                                  Valeur réalisée · {ind.code} ({ind.unite}) :
                                </label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editIndicatorVals[ind.id] ?? ind.valeurRealisee}
                                  onChange={e =>
                                    setEditIndicatorVals(prev => ({
                                      ...prev,
                                      [ind.id]: Number(e.target.value)
                                    }))
                                  }
                                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingRecordId(null)}
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs font-bold cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveInlineUpdate(rec)}
                            className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                          >
                            Enregistrer Mise à Jour
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modale Riche Multi-Sections : Capture Activité, Acteurs, Champs Étendus & Indicateurs */}
      {isCaptureModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-label="Saisie complète activité, acteurs et indicateurs"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-4 sm:p-5 space-y-3.5 text-xs">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-2.5">
              <div>
                <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Module {activeModule} · {blueprint.categoryLabel}
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  Nouvelle Fiche de Capture — Activité, Acteurs & Indicateurs du Service
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tous les champs sont horodatés dans le registre WORM et synchronisés avec le moteur S&amp;E national.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCaptureModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewCapture} className="space-y-3.5">
              {/* SECTION 1 : ACTIVITÉ, SERVICE & ANCRAGE TERRITORIAL */}
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
                <div className="font-black text-slate-900 dark:text-white flex items-center gap-2 text-xs uppercase tracking-wider">
                  <ClipboardList className="w-4 h-4 text-emerald-600" />
                  1. Identification de l’Activité, Service & Ancrage Territorial
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Service / Sous-Module Concerné * :
                    </label>
                    <select
                      value={formState.subModuleId}
                      onChange={e => {
                        const found = availableServices.find(s => s.id === e.target.value);
                        setFormState(prev => ({
                          ...prev,
                          subModuleId: e.target.value,
                          serviceLabel: found?.label || prev.serviceLabel
                        }));
                      }}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold"
                    >
                      {availableServices.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Type d’Activité * :
                    </label>
                    <select
                      value={formState.typeActivite}
                      onChange={e =>
                        setFormState(prev => ({ ...prev, typeActivite: e.target.value as ActivityCaptureType }))
                      }
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    >
                      {Object.entries(ACTIVITY_TYPE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Intitulé de l’Activité / Opération * :
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex : Déploiement des kits pédagogiques et inspection des effectifs CE1..."
                    value={formState.titre}
                    onChange={e => setFormState(prev => ({ ...prev, titre: e.target.value }))}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Description Opérationnelle & Objectifs :
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Détaillez le périmètre d’exécution, les cibles et modalités terrain..."
                    value={formState.description}
                    onChange={e => setFormState(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Horizon :</label>
                    <select
                      value={formState.horizon}
                      onChange={e => setFormState(prev => ({ ...prev, horizon: e.target.value as ActivityHorizon }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    >
                      <option value="EN_COURS">En cours</option>
                      <option value="SUIVANT_J7">Suivant (J+7)</option>
                      <option value="ANTICIPE_J30">Anticipé (J+30)</option>
                      <option value="TERMINE">Terminé</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Priorité :</label>
                    <select
                      value={formState.priorite}
                      onChange={e =>
                        setFormState(prev => ({
                          ...prev,
                          priorite: e.target.value as 'CRITIQUE' | 'HAUTE' | 'NORMALE'
                        }))
                      }
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    >
                      <option value="CRITIQUE">Critique</option>
                      <option value="HAUTE">Haute</option>
                      <option value="NORMALE">Normale</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Date Début :</label>
                    <input
                      type="date"
                      value={formState.dateDebut}
                      onChange={e => setFormState(prev => ({ ...prev, dateDebut: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Échéance :</label>
                    <input
                      type="date"
                      value={formState.echeanceDate}
                      onChange={e => setFormState(prev => ({ ...prev, echeanceDate: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Région / DREN :</label>
                    <select
                      value={formState.zoneRegion}
                      onChange={e => setFormState(prev => ({ ...prev, zoneRegion: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    >
                      {NIGER_REGIONS.map(reg => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Département / DDEN :</label>
                    <input
                      type="text"
                      value={formState.zoneDepartement}
                      onChange={e => setFormState(prev => ({ ...prev, zoneDepartement: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Commune / Village :</label>
                    <input
                      type="text"
                      value={formState.zoneCommuneVillage}
                      onChange={e => setFormState(prev => ({ ...prev, zoneCommuneVillage: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Code Structure / UEI :</label>
                    <input
                      type="text"
                      value={formState.codeUeiStructure}
                      onChange={e => setFormState(prev => ({ ...prev, codeUeiStructure: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2 : ACTEURS, CO-INTERVENANTS & BÉNÉFICIAIRES */}
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
                <div className="font-black text-slate-900 dark:text-white flex items-center gap-2 text-xs uppercase tracking-wider">
                  <Users className="w-4 h-4 text-[#064E3B] dark:text-emerald-400" />
                  2. Acteurs Mobilisés, Collaborateurs & Bénéficiaires
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Acteur Principal * :
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.acteurPrincipalNom}
                      onChange={e => setFormState(prev => ({ ...prev, acteurPrincipalNom: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Matricule / ID Acteur :
                    </label>
                    <input
                      type="text"
                      value={formState.acteurPrincipalMatricule}
                      onChange={e => setFormState(prev => ({ ...prev, acteurPrincipalMatricule: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Fonction / Rôle :
                    </label>
                    <input
                      type="text"
                      value={formState.acteurPrincipalRole}
                      onChange={e => setFormState(prev => ({ ...prev, acteurPrincipalRole: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Téléphone Contact :
                    </label>
                    <input
                      type="text"
                      value={formState.contactTelephone}
                      onChange={e => setFormState(prev => ({ ...prev, contactTelephone: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Direction / Service Émetteur :
                    </label>
                    <input
                      type="text"
                      value={formState.directionServiceEmetteur}
                      onChange={e => setFormState(prev => ({ ...prev, directionServiceEmetteur: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Service Destinataire / Tutelle :
                    </label>
                    <input
                      type="text"
                      value={formState.directionServiceDestinataire}
                      onChange={e => setFormState(prev => ({ ...prev, directionServiceDestinataire: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Délégué / Suppléant Désigné :
                    </label>
                    <input
                      type="text"
                      placeholder="Nom & rôle si délégation"
                      value={formState.delegueA}
                      onChange={e => setFormState(prev => ({ ...prev, delegueA: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Co-Intervenants / Équipe (séparés par virgule) :
                    </label>
                    <input
                      type="text"
                      value={formState.acteursCoIntervenantsStr}
                      onChange={e => setFormState(prev => ({ ...prev, acteursCoIntervenantsStr: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Partenaires Externes / PTF / Communauté :
                    </label>
                    <input
                      type="text"
                      value={formState.partenairesExternesStr}
                      onChange={e => setFormState(prev => ({ ...prev, partenairesExternesStr: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Bénéficiaires Filles :
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.beneficiairesFilles}
                      onChange={e => setFormState(prev => ({ ...prev, beneficiairesFilles: Number(e.target.value) }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Bénéficiaires Garçons :
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.beneficiairesGarcons}
                      onChange={e => setFormState(prev => ({ ...prev, beneficiairesGarcons: Number(e.target.value) }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Enseignants / Agents :
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.beneficiairesEnseignants}
                      onChange={e =>
                        setFormState(prev => ({ ...prev, beneficiairesEnseignants: Number(e.target.value) }))
                      }
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Établissements Impactés :
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.etablissementsImpactes}
                      onChange={e =>
                        setFormState(prev => ({ ...prev, etablissementsImpactes: Number(e.target.value) }))
                      }
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3 : FINANCEMENT, LIVRABLE & INDICATEURS MULTI-NIVEAUX */}
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-black text-slate-900 dark:text-white flex items-center gap-2 text-xs uppercase tracking-wider">
                    <BarChart3 className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                    3. Nouveaux Champs Financement, Livrables & Indicateurs Mesurés
                  </div>
                  <button
                    type="button"
                    onClick={handleAddIndicatorRow}
                    className="px-2.5 py-1 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter un indicateur</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Budget Alloué (FCFA) :
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.budgetAlloueFcfa}
                      onChange={e => setFormState(prev => ({ ...prev, budgetAlloueFcfa: Number(e.target.value) }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Budget Engagé (FCFA) :
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.budgetEngageFcfa}
                      onChange={e => setFormState(prev => ({ ...prev, budgetEngageFcfa: Number(e.target.value) }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Source de Financement :
                    </label>
                    <select
                      value={formState.sourceFinancement}
                      onChange={e =>
                        setFormState(prev => ({ ...prev, sourceFinancement: e.target.value as FundingSourceType }))
                      }
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    >
                      {Object.entries(FUNDING_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Livrable Attendu :
                    </label>
                    <input
                      type="text"
                      value={formState.livrableAttendu}
                      onChange={e => setFormState(prev => ({ ...prev, livrableAttendu: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Base Légale / Circulaire :
                    </label>
                    <input
                      type="text"
                      value={formState.baseLegale}
                      onChange={e => setFormState(prev => ({ ...prev, baseLegale: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Référence Pièce Justificative :
                    </label>
                    <input
                      type="text"
                      value={formState.pieceJustificativeRef}
                      onChange={e => setFormState(prev => ({ ...prev, pieceJustificativeRef: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Lignes dynamiques d'indicateurs */}
                <div className="space-y-2.5 pt-2">
                  {formState.indicateurs.map((ind, idx) => {
                    const previewStatus = computeIndicatorStatus(
                      ind.valeurRealisee,
                      ind.valeurCible,
                      ind.seuilCritique
                    );
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-slate-600 dark:text-slate-300">
                            Indicateur #{idx + 1} · Statut calculé :{' '}
                            <span
                              className={
                                previewStatus === 'OPTIMAL'
                                  ? 'text-emerald-600'
                                  : previewStatus === 'VIGILANCE'
                                  ? 'text-amber-600'
                                  : 'text-rose-600'
                              }
                            >
                              {previewStatus}
                            </span>
                          </span>
                          {formState.indicateurs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setFormState(prev => ({
                                  ...prev,
                                  indicateurs: prev.indicateurs.filter((_, i) => i !== idx)
                                }))
                              }
                              className="text-rose-600 hover:underline cursor-pointer"
                            >
                              Retirer
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Code (ex: IND-01)"
                            value={ind.code}
                            onChange={e =>
                              setFormState(prev => ({
                                ...prev,
                                indicateurs: prev.indicateurs.map((item, i) =>
                                  i === idx ? { ...item, code: e.target.value } : item
                                )
                              }))
                            }
                            className="p-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Libellé de l'indicateur mesuré *"
                            value={ind.libelle}
                            onChange={e =>
                              setFormState(prev => ({
                                ...prev,
                                indicateurs: prev.indicateurs.map((item, i) =>
                                  i === idx ? { ...item, libelle: e.target.value } : item
                                )
                              }))
                            }
                            className="sm:col-span-2 p-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          <select
                            value={ind.niveauAdmin}
                            onChange={e =>
                              setFormState(prev => ({
                                ...prev,
                                indicateurs: prev.indicateurs.map((item, i) =>
                                  i === idx ? { ...item, niveauAdmin: e.target.value as AdminIndicatorLevel } : item
                                )
                              }))
                            }
                            className="col-span-2 p-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                          >
                            {Object.entries(ADMIN_LEVEL_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            step="0.1"
                            placeholder="Réalisé"
                            title="Valeur réalisée"
                            value={ind.valeurRealisee}
                            onChange={e =>
                              setFormState(prev => ({
                                ...prev,
                                indicateurs: prev.indicateurs.map((item, i) =>
                                  i === idx ? { ...item, valeurRealisee: Number(e.target.value) } : item
                                )
                              }))
                            }
                            className="p-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                          />
                          <input
                            type="number"
                            step="0.1"
                            placeholder="Cible"
                            title="Valeur cible"
                            value={ind.valeurCible}
                            onChange={e =>
                              setFormState(prev => ({
                                ...prev,
                                indicateurs: prev.indicateurs.map((item, i) =>
                                  i === idx ? { ...item, valeurCible: Number(e.target.value) } : item
                                )
                              }))
                            }
                            className="p-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                          />
                          <input
                            type="text"
                            placeholder="Unité (%, ratio, élèves)"
                            value={ind.unite}
                            onChange={e =>
                              setFormState(prev => ({
                                ...prev,
                                indicateurs: prev.indicateurs.map((item, i) =>
                                  i === idx ? { ...item, unite: e.target.value } : item
                                )
                              }))
                            }
                            className="p-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] font-semibold text-slate-500">Seuil Critique d’Alerte :</label>
                            <input
                              type="number"
                              step="0.1"
                              value={ind.seuilCritique}
                              onChange={e =>
                                setFormState(prev => ({
                                  ...prev,
                                  indicateurs: prev.indicateurs.map((item, i) =>
                                    i === idx ? { ...item, seuilCritique: Number(e.target.value) } : item
                                  )
                                }))
                              }
                              className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-semibold text-slate-500">
                              Recommandation Corrective Associée :
                            </label>
                            <input
                              type="text"
                              value={ind.recommandationCorrective}
                              onChange={e =>
                                setFormState(prev => ({
                                  ...prev,
                                  indicateurs: prev.indicateurs.map((item, i) =>
                                    i === idx ? { ...item, recommandationCorrective: e.target.value } : item
                                  )
                                }))
                              }
                              className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                    Observations Terrain & Remarques Acteurs :
                  </label>
                  <input
                    type="text"
                    placeholder="Contraintes relevées, appuis logistiques ou décisions attendues..."
                    value={formState.observationsTerrain}
                    onChange={e => setFormState(prev => ({ ...prev, observationsTerrain: e.target.value }))}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              {/* SECTION 4 : INTERCONNEXION ORGANIGRAMME, PTF, INTERMINISTÉRIEL & FIABILITÉ */}
              <InterconnectedSigeaFieldsBlock
                moduleId={activeModule}
                subModuleId={formState.subModuleId}
                domaineDedup="FICHE_ACTIVITE"
                values={{
                  ...formState,
                  codeStructureUei: formState.codeStructureUei || formState.codeUeiStructure,
                  baseLegaleActeId: formState.baseLegaleActeId || formState.baseLegale,
                  montantLiquidePayeFcfa: formState.budgetEngageFcfa
                }}
                onChange={(field, value) =>
                  setFormState(prev => ({
                    ...prev,
                    [field]: value,
                    ...(field === 'codeStructureUei' ? { codeUeiStructure: value } : {}),
                    ...(field === 'baseLegaleActeId' ? { baseLegale: value } : {})
                  }))
                }
                compact={false}
                defaultExpanded={false}
              />

              {captureError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{captureError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setCaptureError(null);
                    setIsCaptureModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Enregistrer & Sceller WORM</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
