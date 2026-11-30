import { WorkflowInstance, SIGEAUser } from '../types/sigea';
import { WORKFLOWS_INITIAL_INSTANCES } from '../data/workflowsCatalog';
import { ValidationService, DemandeValidationItem } from './validationService';
import { AuditLogger } from './auditLogger';

export const WORKFLOW_SYSTEM_REFERENCE_DATE = new Date('2026-09-27T10:00:00Z');

const STORAGE_WORKFLOWS_KEY = 'sigea_workflows_live_v1';
const STORAGE_ADVICE_STATE_KEY = 'sigea_proactive_advice_state_v1';
const STORAGE_NAV_INTENT_KEY = 'sigea_workflow_nav_intent_v1';
const INTELLIGENCE_EVENT = 'sigea:workflow-intelligence-updated';

export type WorkflowSlaStatus = 'DANS_LES_DELAIS' | 'VIGILANCE' | 'EN_RETARD' | 'CLOTURE';

export interface SlaEvaluation {
  delaiMaxJours: number;
  joursEcoules: number;
  joursRestants: number;
  statutDelai: WorkflowSlaStatus;
  dateEcheanceISO: string;
  dateEcheanceStr: string;
  messageDelai: string;
}

export type ConseilPriorite = 'CRITIQUE_RETARD' | 'IMMINENT_48H' | 'ANTICIPATION_J5';

export interface ConseilProactifWorkflow {
  id: string;
  sourceType: 'WORKFLOW' | 'VALIDATION';
  sourceId: string;
  codeReference: string;
  titreDossier: string;
  actionRecommandee: string;
  justificationEcheance: string;
  categorieMetier: string;
  departement: string;
  region: string;
  structureNom: string;
  etapeCourante: string;
  etapeProgression: string;
  acteurAttendu: string;
  niveauHierarchique?: number;
  dateInitiationISO: string;
  dateEcheanceISO: string;
  dateEcheanceStr: string;
  delaiMaxJours: number;
  joursEcoules: number;
  joursRestants: number;
  priorite: ConseilPriorite;
  scorePriorite: number;
  isRelanced: boolean;
  relanceAt?: string;
  isResolved: boolean;
  isSnoozed: boolean;
}

export interface DepartmentBottleneckMetric {
  departement: string;
  region: string;
  totalDossiers: number;
  enCoursCount: number;
  enRetardCount: number;
  vigilanceCount: number;
  dansLesDelaisCount: number;
  cloturesCount: number;
  tempsMoyenTraitementJours: number;
  slaCibleMoyenJours: number;
  ecartSlaJours: number;
  indiceCongestionPct: number;
  tauxConformiteSlaPct: number;
  palierGoulotPrincipal: string;
  dossierLePlusCritiqueTitre: string;
  dossierLePlusCritiqueId: string;
}

export interface StageBottleneckMetric {
  palier: string;
  niveauOrdre: number;
  dossiersEnAttente: number;
  dossiersEnRetard: number;
  tempsMoyenAttenteJours: number;
}

export interface WorkflowNavigationIntent {
  workflowId?: string;
  validationId?: string;
  departementFilter?: string;
  delayFilter?: 'TOUS' | 'EN_RETARD' | 'VIGILANCE' | 'DANS_LES_DELAIS';
  targetView?: 'KANBAN' | 'GANTT' | 'DETAIL' | 'INSIGHTS';
}

interface AdvicePersistedState {
  relanced: Record<string, { dateISO: string; acteur: string }>;
  resolved: string[];
  snoozed: string[];
}

const DEFAULT_WORKFLOW_GEO_META: Record<
  string,
  { departement: string; region: string; structureNom: string; delaiMaxJours: number; degreUrgence: 'NORMALE' | 'HAUTE' | 'URGENCE_ABSOLUE_CRIS' }
> = {
  'WF-INST-001': {
    departement: 'Niamey 1',
    region: 'Niamey',
    structureNom: 'École Primaire Château 1',
    delaiMaxJours: 5,
    degreUrgence: 'HAUTE',
  },
  'WF-INST-002': {
    departement: 'Maradi Ville',
    region: 'Maradi',
    structureNom: 'DREN Maradi',
    delaiMaxJours: 6,
    degreUrgence: 'HAUTE',
  },
  'WF-INST-003': {
    departement: 'Kollo',
    region: 'Tillabéri',
    structureNom: 'CEG Kollo / EP Château 1',
    delaiMaxJours: 4,
    degreUrgence: 'NORMALE',
  },
  'WF-INST-004': {
    departement: 'Niamey 4',
    region: 'Niamey',
    structureNom: 'CEG Gamkalley & EP Gamkalley 2',
    delaiMaxJours: 2,
    degreUrgence: 'URGENCE_ABSOLUE_CRIS',
  },
  'WF-INST-005': {
    departement: 'Niamey 1',
    region: 'Niamey',
    structureNom: 'Direction Statistiques / MDM Centrale',
    delaiMaxJours: 5,
    degreUrgence: 'NORMALE',
  },
};

function enrichWorkflowInstance(wf: WorkflowInstance): WorkflowInstance {
  const geo = DEFAULT_WORKFLOW_GEO_META[wf.id];
  let delaiMax = wf.delaiMaxJours || geo?.delaiMaxJours || 7;
  if (!wf.delaiMaxJours && !geo) {
    if (wf.type === 'CRISE_URGENCE') delaiMax = 2;
    else if (wf.type === 'STAFF_DECLARATION') delaiMax = 5;
    else if (wf.type === 'ACTE_REGALIEN') delaiMax = 6;
    else if (wf.type === 'TRANSFERT_ELEVE') delaiMax = 4;
  }

  let degre = wf.degreUrgence || geo?.degreUrgence || 'NORMALE';
  if (!wf.degreUrgence && !geo) {
    if (wf.type === 'CRISE_URGENCE') degre = 'URGENCE_ABSOLUE_CRIS';
    else if (wf.type === 'STAFF_DECLARATION' || wf.type === 'ACTE_REGALIEN') degre = 'HAUTE';
  }

  const inferredDept =
    wf.departement ||
    geo?.departement ||
    (wf.donneesFormulaire?.departement as string) ||
    inferDepartmentFromText(`${wf.titre} ${wf.structureNom || ''}`);

  const inferredRegion =
    wf.region ||
    geo?.region ||
    inferRegionFromDepartment(inferredDept);

  return {
    ...wf,
    delaiMaxJours: delaiMax,
    degreUrgence: degre,
    departement: inferredDept,
    region: inferredRegion,
    structureNom:
      wf.structureNom ||
      geo?.structureNom ||
      wf.donneesFormulaire?.etablissementNom ||
      wf.donneesFormulaire?.etablissementOrigine ||
      wf.donneesFormulaire?.structureDestination ||
      'Structure MEN',
  };
}

function inferDepartmentFromText(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('niamey 4') || lower.includes('gamkalley')) return 'Niamey 4';
  if (lower.includes('niamey 2')) return 'Niamey 2';
  if (lower.includes('niamey 3')) return 'Niamey 3';
  if (lower.includes('niamey 5')) return 'Niamey 5';
  if (lower.includes('niamey') || lower.includes('château')) return 'Niamey 1';
  if (lower.includes('madarounfa')) return 'Madarounfa';
  if (lower.includes('maradi')) return 'Maradi Ville';
  if (lower.includes('kollo')) return 'Kollo';
  if (lower.includes('tillabéri') || lower.includes('tillaberi')) return 'Tillabéri';
  if (lower.includes('bosso')) return 'Bosso';
  if (lower.includes('diffa')) return 'Diffa';
  if (lower.includes('mirriah')) return 'Mirriah';
  if (lower.includes('zinder')) return 'Zinder Ville';
  if (lower.includes('tahoua')) return 'Tahoua Ville';
  if (lower.includes('dosso')) return 'Dosso';
  if (lower.includes('agadez')) return 'Agadez';
  return 'Niamey 1';
}

function inferRegionFromDepartment(dept: string): string {
  const lower = dept.toLowerCase();
  if (lower.startsWith('niamey')) return 'Niamey';
  if (lower.includes('maradi') || lower.includes('madarounfa') || lower.includes('guidan') || lower.includes('tessaoua')) return 'Maradi';
  if (lower.includes('kollo') || lower.includes('tillab') || lower.includes('say') || lower.includes('tera')) return 'Tillabéri';
  if (lower.includes('bosso') || lower.includes('diffa') || lower.includes('ngourti') || lower.includes('mainé')) return 'Diffa';
  if (lower.includes('mirriah') || lower.includes('zinder') || lower.includes('tanout') || lower.includes('magaria')) return 'Zinder';
  if (lower.includes('tahoua') || lower.includes('konni') || lower.includes('madaoua') || lower.includes('keita')) return 'Tahoua';
  if (lower.includes('dosso') || lower.includes('gaya') || lower.includes('dogondoutchi')) return 'Dosso';
  if (lower.includes('agadez') || lower.includes('arlit') || lower.includes('bilma')) return 'Agadez';
  return 'Niamey';
}

function inferCategoryLabelFromWorkflow(type: string): string {
  switch (type) {
    case 'STAFF_DECLARATION':
      return 'Staffing RH';
    case 'ACTE_REGALIEN':
      return 'Acte Régalien';
    case 'TRANSFERT_ELEVE':
      return 'Scolarité / Transfert';
    case 'CRISE_URGENCE':
      return 'Crise ESU';
    case 'MDM_FUSION':
      return 'Référentiel MDM';
    case 'MUTATION_ENSEIGNANT':
      return 'Mutation RH';
    case 'AGREMENT_PRIVE':
      return 'Agrément Privé';
    default:
      return 'Circuit MEN';
  }
}

function inferCategoryLabelFromValidation(moduleSource: string): string {
  switch (moduleSource) {
    case 'LOGISTIQUE':
      return 'Logistique & Dotation';
    case 'STAFFING_DRH':
      return 'Staffing & Affectation';
    case 'INFRASTRUCTURES':
      return 'Infrastructures';
    case 'ACTES_REGALIENS':
      return 'Acte Régalien';
    case 'CRISES_URGENCE':
      return 'Crise ESU';
    case 'ENSEIGNEMENT_PRIVE':
      return 'Agrément Privé';
    case 'FINANCES_MATERIEL':
      return 'Finances CGDES';
    case 'EXAMENS':
      return 'Examens CEP/BEPC';
    case 'ORGANES_COMMUNAUTE':
      return 'Organes CGDES';
    default:
      return moduleSource;
  }
}

function getValidationSlaDays(d: DemandeValidationItem): number {
  if (d.urgence === 'URGENCE_ABSOLUE_CRIS') return 2;
  if (d.moduleSource === 'EXAMENS' || d.moduleSource === 'FINANCES_MATERIEL') return 4;
  if (d.moduleSource === 'LOGISTIQUE' || d.moduleSource === 'STAFFING_DRH') return 4;
  if (d.moduleSource === 'ACTES_REGALIENS') return 5;
  if (d.moduleSource === 'INFRASTRUCTURES' || d.moduleSource === 'ENSEIGNEMENT_PRIVE') return 8;
  return 6;
}

function inferPalierLabel(text: string, niveau?: number): { palier: string; ordre: number } {
  const lower = text.toLowerCase();
  if (niveau === 1 || lower.includes('ministre') || lower.includes('parapheur')) {
    return { palier: 'Ministre / Parapheur (N1)', ordre: 6 };
  }
  if ((niveau !== undefined && niveau <= 4) || lower.includes('secrét') || lower.includes('sg') || lower.includes('cellule de crise')) {
    return { palier: 'SG & Cellule Centrale (N2-4)', ordre: 5 };
  }
  if ((niveau !== undefined && niveau <= 8) || lower.includes('drfm') || lower.includes('drh') || lower.includes('data officer') || lower.includes('ds/pi')) {
    return { palier: 'Directions Centrales (N5-8)', ordre: 4 };
  }
  if (niveau === 9 || lower.includes('dren') || lower.includes('régional')) {
    return { palier: 'DREN Régional (N9)', ordre: 3 };
  }
  if ((niveau !== undefined && niveau >= 12 && niveau <= 14) || lower.includes('icep') || lower.includes('iesg') || lower.includes('dden') || lower.includes('inspection')) {
    return { palier: 'Inspection ICEP / DDEN (N12-13)', ordre: 2 };
  }
  return { palier: 'Établissement / Saisie (N18)', ordre: 1 };
}

function buildRecommendedActionText(
  titre: string,
  etape: string,
  acteur: string,
  joursRestants: number,
  categorie: string
): { actionRecommandee: string; justificationEcheance: string } {
  if (joursRestants < 0) {
    const retard = Math.abs(joursRestants);
    return {
      actionRecommandee: `Escalader et débloquer immédiatement le visa (${acteur}) — ${categorie}`,
      justificationEcheance: `Dépassement SLA de ${retard} jour${retard > 1 ? 's' : ''} sur « ${etape} ». Risque de blocage administratif en chaîne.`,
    };
  }
  if (joursRestants === 0) {
    return {
      actionRecommandee: `Finaliser la signature / validation avant clôture aujourd'hui (${acteur})`,
      justificationEcheance: `Échéance réglementaire atteinte ce jour (J0) à l'étape « ${etape} ».`,
    };
  }
  if (joursRestants <= 2) {
    return {
      actionRecommandee: `Relancer « ${acteur} » et préparer le dossier de contre-signature`,
      justificationEcheance: `Reste ${joursRestants} jour${joursRestants > 1 ? 's' : ''} avant expiration du délai maximal pour « ${titre.slice(0, 64)}${titre.length > 64 ? '…' : ''} ».`,
    };
  }
  return {
    actionRecommandee: `Programmer la revue préventive avec ${acteur} sous 48h`,
    justificationEcheance: `Échéance dans ${joursRestants} jours. Anticipation recommandée pour préserver le taux de conformité SLA.`,
  };
}

function readAdviceState(): AdvicePersistedState {
  if (typeof window === 'undefined') {
    return { relanced: {}, resolved: [], snoozed: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_ADVICE_STATE_KEY);
    if (!raw) return { relanced: {}, resolved: [], snoozed: [] };
    const parsed = JSON.parse(raw);
    return {
      relanced: parsed?.relanced && typeof parsed.relanced === 'object' ? parsed.relanced : {},
      resolved: Array.isArray(parsed?.resolved) ? parsed.resolved : [],
      snoozed: Array.isArray(parsed?.snoozed) ? parsed.snoozed : [],
    };
  } catch {
    return { relanced: {}, resolved: [], snoozed: [] };
  }
}

function writeAdviceState(state: AdvicePersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_ADVICE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

function notifyUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(INTELLIGENCE_EVENT));
  }
}

export class WorkflowIntelligenceService {
  static getInitialEnrichedInstances(): WorkflowInstance[] {
    return WORKFLOWS_INITIAL_INSTANCES.map(enrichWorkflowInstance);
  }

  static getInstances(): WorkflowInstance[] {
    if (typeof window === 'undefined') {
      return this.getInitialEnrichedInstances();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_WORKFLOWS_KEY);
      if (!raw) {
        return this.getInitialEnrichedInstances();
      }
      const parsed = JSON.parse(raw) as WorkflowInstance[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return this.getInitialEnrichedInstances();
      }
      return parsed.map(enrichWorkflowInstance);
    } catch {
      return this.getInitialEnrichedInstances();
    }
  }

  static saveInstances(instances: WorkflowInstance[]): void {
    const enriched = instances.map(enrichWorkflowInstance);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_WORKFLOWS_KEY, JSON.stringify(enriched));
      } catch {
        // Ignore quota error
      }
    }
    notifyUpdated();
  }

  static setNavigationIntent(intent: WorkflowNavigationIntent): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_NAV_INTENT_KEY, JSON.stringify(intent));
    } catch {
      // Ignore
    }
  }

  static consumeNavigationIntent(): WorkflowNavigationIntent | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_NAV_INTENT_KEY);
      if (!raw) return null;
      window.localStorage.removeItem(STORAGE_NAV_INTENT_KEY);
      return JSON.parse(raw) as WorkflowNavigationIntent;
    } catch {
      return null;
    }
  }

  static evaluateWorkflowSla(wf: WorkflowInstance): SlaEvaluation {
    const delaiMax = wf.delaiMaxJours || 7;
    const initDate = new Date(wf.dateInitiation);
    const today = WORKFLOW_SYSTEM_REFERENCE_DATE;

    const diffTime = Math.max(0, today.getTime() - initDate.getTime());
    const joursEcoules = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const joursRestants = delaiMax - joursEcoules;

    const echeance = new Date(initDate);
    echeance.setDate(echeance.getDate() + delaiMax);
    const dateEcheanceISO = echeance.toISOString();
    const dateEcheanceStr = echeance.toLocaleDateString('fr-FR');

    if (wf.statut === 'VALIDE' || wf.statut === 'ARCHIVE' || wf.statut === 'REJETE') {
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants: 0,
        statutDelai: 'CLOTURE',
        dateEcheanceISO,
        dateEcheanceStr,
        messageDelai: wf.statut === 'REJETE' ? 'Circuit rejeté / clôturé' : 'Circuit clôturé avec succès',
      };
    }

    if (joursRestants < 0) {
      const retard = Math.abs(joursRestants);
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants,
        statutDelai: 'EN_RETARD',
        dateEcheanceISO,
        dateEcheanceStr,
        messageDelai: `En retard de ${retard} jour${retard > 1 ? 's' : ''}`,
      };
    }

    if (joursRestants <= 1) {
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants,
        statutDelai: 'VIGILANCE',
        dateEcheanceISO,
        dateEcheanceStr,
        messageDelai: joursRestants === 0 ? "Échéance aujourd'hui" : 'Reste 1 jour',
      };
    }

    return {
      delaiMaxJours: delaiMax,
      joursEcoules,
      joursRestants,
      statutDelai: 'DANS_LES_DELAIS',
      dateEcheanceISO,
      dateEcheanceStr,
      messageDelai: `Dans les délais (${joursRestants}j restants)`,
    };
  }

  static evaluateValidationSla(d: DemandeValidationItem): SlaEvaluation {
    const delaiMax = getValidationSlaDays(d);
    const initDate = new Date(`${d.dateSoumission}T08:00:00Z`);
    const today = WORKFLOW_SYSTEM_REFERENCE_DATE;

    const diffTime = Math.max(0, today.getTime() - initDate.getTime());
    const joursEcoules = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const joursRestants = delaiMax - joursEcoules;

    const echeance = new Date(initDate);
    echeance.setDate(echeance.getDate() + delaiMax);
    const dateEcheanceISO = echeance.toISOString();
    const dateEcheanceStr = echeance.toLocaleDateString('fr-FR');

    if (d.statutGlobal === 'VALIDE_DEFINITIF' || d.statutGlobal === 'REJETE') {
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants: 0,
        statutDelai: 'CLOTURE',
        dateEcheanceISO,
        dateEcheanceStr,
        messageDelai: d.statutGlobal === 'REJETE' ? 'Demande rejetée' : 'Validation définitive',
      };
    }

    if (joursRestants < 0) {
      const retard = Math.abs(joursRestants);
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants,
        statutDelai: 'EN_RETARD',
        dateEcheanceISO,
        dateEcheanceStr,
        messageDelai: `En retard de ${retard} jour${retard > 1 ? 's' : ''}`,
      };
    }

    if (joursRestants <= 1) {
      return {
        delaiMaxJours: delaiMax,
        joursEcoules,
        joursRestants,
        statutDelai: 'VIGILANCE',
        dateEcheanceISO,
        dateEcheanceStr,
        messageDelai: joursRestants === 0 ? "Échéance aujourd'hui" : 'Reste 1 jour',
      };
    }

    return {
      delaiMaxJours: delaiMax,
      joursEcoules,
      joursRestants,
      statutDelai: 'DANS_LES_DELAIS',
      dateEcheanceISO,
      dateEcheanceStr,
      messageDelai: `Dans les délais (${joursRestants}j restants)`,
    };
  }

  static getConseilsProactifs(includeResolved = false): ConseilProactifWorkflow[] {
    const adviceState = readAdviceState();
    const workflows = this.getInstances().filter((w) => w.statut === 'EN_COURS');
    const validations = ValidationService.getAllDemandes().filter(
      (d) => d.statutGlobal === 'EN_ATTENTE_VALIDATION' || d.statutGlobal === 'COMPLEMENT_REQUIS'
    );

    const conseils: ConseilProactifWorkflow[] = [];

    // 1. Conseils issus des instances Workflow actives
    for (const wf of workflows) {
      const sla = this.evaluateWorkflowSla(wf);
      const dept = wf.departement || 'Niamey 1';
      const region = wf.region || 'Niamey';
      const categorie = inferCategoryLabelFromWorkflow(wf.type);
      const acteurMatch = wf.etapeActuelleLibelle.match(/\(([^)]+)\)/);
      const acteurAttendu = acteurMatch ? acteurMatch[1] : wf.etapeActuelleLibelle;
      const priorite: ConseilPriorite =
        sla.joursRestants <= 0
          ? 'CRITIQUE_RETARD'
          : sla.joursRestants <= 2
            ? 'IMMINENT_48H'
            : 'ANTICIPATION_J5';

      const urgencyBonus =
        wf.degreUrgence === 'URGENCE_ABSOLUE_CRIS' ? 40 : wf.degreUrgence === 'HAUTE' ? 20 : 0;
      const scorePriorite = Math.max(10, 100 - sla.joursRestants * 15 + urgencyBonus);

      const { actionRecommandee, justificationEcheance } = buildRecommendedActionText(
        wf.titre,
        wf.etapeActuelleLibelle,
        acteurAttendu,
        sla.joursRestants,
        categorie
      );

      const id = `ADV-WF-${wf.id}`;
      const relInfo = adviceState.relanced[id];
      const isResolved = adviceState.resolved.includes(id);
      const isSnoozed = adviceState.snoozed.includes(id);

      if (!includeResolved && (isResolved || isSnoozed)) continue;

      conseils.push({
        id,
        sourceType: 'WORKFLOW',
        sourceId: wf.id,
        codeReference: wf.codeWorkflow,
        titreDossier: wf.titre,
        actionRecommandee,
        justificationEcheance,
        categorieMetier: categorie,
        departement: dept,
        region,
        structureNom: wf.structureNom || 'Structure MEN',
        etapeCourante: wf.etapeActuelleLibelle,
        etapeProgression: `Étape ${wf.etapeActuelleIndex}/${wf.etapesTotales}`,
        acteurAttendu,
        dateInitiationISO: wf.dateInitiation,
        dateEcheanceISO: sla.dateEcheanceISO,
        dateEcheanceStr: sla.dateEcheanceStr,
        delaiMaxJours: sla.delaiMaxJours,
        joursEcoules: sla.joursEcoules,
        joursRestants: sla.joursRestants,
        priorite,
        scorePriorite,
        isRelanced: Boolean(relInfo),
        relanceAt: relInfo?.dateISO,
        isResolved,
        isSnoozed,
      });
    }

    // 2. Conseils issus des circuits hiérarchiques multi-niveaux (ValidationService)
    for (const d of validations) {
      const sla = this.evaluateValidationSla(d);
      if (sla.joursRestants > 5) continue; // Focus on approaching deadlines (<= 5 days or overdue)

      const currentStep = d.etapes[d.etapeActuelleIndex] || d.etapes[0];
      const acteurAttendu = currentStep?.acteurAttenduTitre || 'Responsable Hiérarchique';
      const etapeLabel = currentStep?.roleLibelleAttendu || 'Validation en cours';
      const categorie = inferCategoryLabelFromValidation(d.moduleSource);

      const priorite: ConseilPriorite =
        sla.joursRestants <= 0
          ? 'CRITIQUE_RETARD'
          : sla.joursRestants <= 2
            ? 'IMMINENT_48H'
            : 'ANTICIPATION_J5';

      const urgencyBonus =
        d.urgence === 'URGENCE_ABSOLUE_CRIS' ? 40 : d.urgence === 'HAUTE' ? 20 : 0;
      const scorePriorite = Math.max(10, 100 - sla.joursRestants * 15 + urgencyBonus);

      const { actionRecommandee, justificationEcheance } = buildRecommendedActionText(
        d.titre,
        etapeLabel,
        acteurAttendu,
        sla.joursRestants,
        categorie
      );

      const id = `ADV-VAL-${d.id}`;
      const relInfo = adviceState.relanced[id];
      const isResolved = adviceState.resolved.includes(id);
      const isSnoozed = adviceState.snoozed.includes(id);

      if (!includeResolved && (isResolved || isSnoozed)) continue;

      conseils.push({
        id,
        sourceType: 'VALIDATION',
        sourceId: d.id,
        codeReference: d.reference,
        titreDossier: d.titre,
        actionRecommandee,
        justificationEcheance,
        categorieMetier: categorie,
        departement: d.departement,
        region: d.region,
        structureNom: d.structureNom,
        etapeCourante: etapeLabel,
        etapeProgression: `Étape ${d.etapeActuelleIndex + 1}/${d.etapes.length}`,
        acteurAttendu,
        niveauHierarchique: currentStep?.niveauHierarchique,
        dateInitiationISO: d.dateSoumission,
        dateEcheanceISO: sla.dateEcheanceISO,
        dateEcheanceStr: sla.dateEcheanceStr,
        delaiMaxJours: sla.delaiMaxJours,
        joursEcoules: sla.joursEcoules,
        joursRestants: sla.joursRestants,
        priorite,
        scorePriorite,
        isRelanced: Boolean(relInfo),
        relanceAt: relInfo?.dateISO,
        isResolved,
        isSnoozed,
      });
    }

    return conseils.sort((a, b) => {
      if (b.scorePriorite !== a.scorePriorite) return b.scorePriorite - a.scorePriorite;
      return a.joursRestants - b.joursRestants;
    });
  }

  static async relancerDossier(
    conseil: ConseilProactifWorkflow,
    currentUser: SIGEAUser
  ): Promise<void> {
    const state = readAdviceState();
    state.relanced[conseil.id] = {
      dateISO: new Date().toISOString(),
      acteur: `${currentUser.prenom} ${currentUser.nom}`,
    };
    writeAdviceState(state);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `RELANCE_PROACTIVE_${conseil.codeReference}`,
      entite: 'CONSEIL_PROACTIF_WORKFLOW',
      entiteId: conseil.sourceId,
      baseLegaleConcernee: 'TJ-ARRETE-0117',
      donneesApres: JSON.stringify({
        departement: conseil.departement,
        acteurAttendu: conseil.acteurAttendu,
        joursRestants: conseil.joursRestants,
      }),
      statut: 'SUCCES',
    });

    notifyUpdated();
  }

  static async marquerConseilTraite(
    conseil: ConseilProactifWorkflow,
    currentUser: SIGEAUser
  ): Promise<void> {
    const state = readAdviceState();
    if (!state.resolved.includes(conseil.id)) {
      state.resolved.push(conseil.id);
    }
    writeAdviceState(state);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `CONSEIL_PROACTIF_TRAITE_${conseil.codeReference}`,
      entite: 'CONSEIL_PROACTIF_WORKFLOW',
      entiteId: conseil.sourceId,
      statut: 'SUCCES',
    });

    notifyUpdated();
  }

  static reporterConseil(conseilId: string): void {
    const state = readAdviceState();
    if (!state.snoozed.includes(conseilId)) {
      state.snoozed.push(conseilId);
    }
    writeAdviceState(state);
    notifyUpdated();
  }

  static reinitialiserConseils(): void {
    const state = readAdviceState();
    writeAdviceState({
      relanced: state.relanced,
      resolved: [],
      snoozed: [],
    });
    notifyUpdated();
  }

  static getDepartmentBottleneckInsights(
    workflowsInput?: WorkflowInstance[],
    regionFilter: string = 'ALL'
  ): DepartmentBottleneckMetric[] {
    const workflows = workflowsInput ? workflowsInput.map(enrichWorkflowInstance) : this.getInstances();
    const validations = ValidationService.getAllDemandes();

    type DeptBucket = {
      departement: string;
      region: string;
      dossiers: Array<{
        id: string;
        titre: string;
        sla: SlaEvaluation;
        palier: string;
        isClosed: boolean;
        severityWeight: number;
      }>;
    };

    const buckets = new Map<string, DeptBucket>();

    const ensureBucket = (dept: string, region: string): DeptBucket => {
      const existing = buckets.get(dept);
      if (existing) return existing;
      const created: DeptBucket = { departement: dept, region, dossiers: [] };
      buckets.set(dept, created);
      return created;
    };

    for (const wf of workflows) {
      const dept = wf.departement || 'Niamey 1';
      const region = wf.region || inferRegionFromDepartment(dept);
      if (regionFilter !== 'ALL' && region !== regionFilter) continue;

      const sla = this.evaluateWorkflowSla(wf);
      const { palier } = inferPalierLabel(wf.etapeActuelleLibelle);
      const isClosed = wf.statut === 'VALIDE' || wf.statut === 'ARCHIVE' || wf.statut === 'REJETE';
      const severityWeight =
        (sla.statutDelai === 'EN_RETARD' ? 35 : sla.statutDelai === 'VIGILANCE' ? 18 : 5) +
        (wf.degreUrgence === 'URGENCE_ABSOLUE_CRIS' ? 20 : wf.degreUrgence === 'HAUTE' ? 10 : 0) +
        Math.max(0, -sla.joursRestants * 10);

      ensureBucket(dept, region).dossiers.push({
        id: wf.id,
        titre: wf.titre,
        sla,
        palier,
        isClosed,
        severityWeight,
      });
    }

    for (const d of validations) {
      const dept = d.departement || 'Niamey 1';
      const region = d.region || inferRegionFromDepartment(dept);
      if (regionFilter !== 'ALL' && region !== regionFilter) continue;

      const sla = this.evaluateValidationSla(d);
      const currentStep = d.etapes[d.etapeActuelleIndex] || d.etapes[0];
      const { palier } = inferPalierLabel(
        `${currentStep?.roleLibelleAttendu || ''} ${currentStep?.acteurAttenduTitre || ''}`,
        currentStep?.niveauHierarchique
      );
      const isClosed = d.statutGlobal === 'VALIDE_DEFINITIF' || d.statutGlobal === 'REJETE';
      const severityWeight =
        (sla.statutDelai === 'EN_RETARD' ? 35 : sla.statutDelai === 'VIGILANCE' ? 18 : 5) +
        (d.urgence === 'URGENCE_ABSOLUE_CRIS' ? 20 : d.urgence === 'HAUTE' ? 10 : 0) +
        Math.max(0, -sla.joursRestants * 10);

      ensureBucket(dept, region).dossiers.push({
        id: d.id,
        titre: d.titre,
        sla,
        palier,
        isClosed,
        severityWeight,
      });
    }

    const metrics: DepartmentBottleneckMetric[] = [];

    for (const bucket of buckets.values()) {
      const totalDossiers = bucket.dossiers.length;
      if (totalDossiers === 0) continue;

      const enCours = bucket.dossiers.filter((x) => !x.isClosed);
      const cloturesCount = totalDossiers - enCours.length;
      const enRetardCount = enCours.filter((x) => x.sla.statutDelai === 'EN_RETARD').length;
      const vigilanceCount = enCours.filter((x) => x.sla.statutDelai === 'VIGILANCE').length;
      const dansLesDelaisCount = enCours.filter((x) => x.sla.statutDelai === 'DANS_LES_DELAIS').length;

      const tempsMoyenTraitementJours = Number(
        (
          bucket.dossiers.reduce((sum, x) => sum + x.sla.joursEcoules, 0) / totalDossiers
        ).toFixed(1)
      );
      const slaCibleMoyenJours = Number(
        (
          bucket.dossiers.reduce((sum, x) => sum + x.sla.delaiMaxJours, 0) / totalDossiers
        ).toFixed(1)
      );
      const ecartSlaJours = Number((tempsMoyenTraitementJours - slaCibleMoyenJours).toFixed(1));

      const tauxConformiteSlaPct =
        enCours.length > 0
          ? Math.round(((enCours.length - enRetardCount) / enCours.length) * 100)
          : 100;

      // Indice de congestion / goulot (0-100)
      const overdueRatio = enCours.length > 0 ? enRetardCount / enCours.length : 0;
      const vigilanceRatio = enCours.length > 0 ? vigilanceCount / enCours.length : 0;
      const dwellPressure = Math.min(1, tempsMoyenTraitementJours / Math.max(1, slaCibleMoyenJours));
      const rawCongestion = Math.round(
        overdueRatio * 52 + vigilanceRatio * 23 + dwellPressure * 25
      );
      const indiceCongestionPct = Math.min(99, Math.max(8, rawCongestion));

      // Palier le plus bloquant dans ce département
      const palierCounts = new Map<string, number>();
      for (const item of enCours.length > 0 ? enCours : bucket.dossiers) {
        const w = item.sla.statutDelai === 'EN_RETARD' ? 3 : item.sla.statutDelai === 'VIGILANCE' ? 2 : 1;
        palierCounts.set(item.palier, (palierCounts.get(item.palier) || 0) + w);
      }
      let palierGoulotPrincipal = 'Inspection ICEP / DDEN (N12-13)';
      let maxPalierWeight = -1;
      for (const [palier, weight] of palierCounts.entries()) {
        if (weight > maxPalierWeight) {
          maxPalierWeight = weight;
          palierGoulotPrincipal = palier;
        }
      }

      const sortedBySeverity = [...bucket.dossiers].sort((a, b) => b.severityWeight - a.severityWeight);
      const topDossier = sortedBySeverity[0];

      metrics.push({
        departement: bucket.departement,
        region: bucket.region,
        totalDossiers,
        enCoursCount: enCours.length,
        enRetardCount,
        vigilanceCount,
        dansLesDelaisCount,
        cloturesCount,
        tempsMoyenTraitementJours,
        slaCibleMoyenJours,
        ecartSlaJours,
        indiceCongestionPct,
        tauxConformiteSlaPct,
        palierGoulotPrincipal,
        dossierLePlusCritiqueTitre: topDossier?.titre || 'Dossier en attente',
        dossierLePlusCritiqueId: topDossier?.id || '',
      });
    }

    return metrics.sort((a, b) => {
      if (b.indiceCongestionPct !== a.indiceCongestionPct) {
        return b.indiceCongestionPct - a.indiceCongestionPct;
      }
      return b.enRetardCount - a.enRetardCount;
    });
  }

  static getStageBottleneckInsights(
    workflowsInput?: WorkflowInstance[],
    regionFilter: string = 'ALL'
  ): StageBottleneckMetric[] {
    const workflows = workflowsInput ? workflowsInput.map(enrichWorkflowInstance) : this.getInstances();
    const validations = ValidationService.getAllDemandes();

    const stageMap = new Map<
      string,
      { ordre: number; totalDays: number; count: number; delayed: number }
    >();

    const recordStage = (palier: string, ordre: number, days: number, isDelayed: boolean) => {
      const curr = stageMap.get(palier) || { ordre, totalDays: 0, count: 0, delayed: 0 };
      curr.count += 1;
      curr.totalDays += days;
      if (isDelayed) curr.delayed += 1;
      stageMap.set(palier, curr);
    };

    for (const wf of workflows) {
      if (wf.statut !== 'EN_COURS') continue;
      const region = wf.region || 'Niamey';
      if (regionFilter !== 'ALL' && region !== regionFilter) continue;
      const sla = this.evaluateWorkflowSla(wf);
      const { palier, ordre } = inferPalierLabel(wf.etapeActuelleLibelle);
      recordStage(palier, ordre, sla.joursEcoules, sla.statutDelai === 'EN_RETARD');
    }

    for (const d of validations) {
      if (d.statutGlobal === 'VALIDE_DEFINITIF' || d.statutGlobal === 'REJETE') continue;
      if (regionFilter !== 'ALL' && d.region !== regionFilter) continue;
      const sla = this.evaluateValidationSla(d);
      const currentStep = d.etapes[d.etapeActuelleIndex] || d.etapes[0];
      const { palier, ordre } = inferPalierLabel(
        `${currentStep?.roleLibelleAttendu || ''} ${currentStep?.acteurAttenduTitre || ''}`,
        currentStep?.niveauHierarchique
      );
      recordStage(palier, ordre, sla.joursEcoules, sla.statutDelai === 'EN_RETARD');
    }

    return Array.from(stageMap.entries())
      .map(([palier, val]) => ({
        palier,
        niveauOrdre: val.ordre,
        dossiersEnAttente: val.count,
        dossiersEnRetard: val.delayed,
        tempsMoyenAttenteJours: Number((val.totalDays / Math.max(1, val.count)).toFixed(1)),
      }))
      .sort((a, b) => b.dossiersEnRetard - a.dossiersEnRetard || b.tempsMoyenAttenteJours - a.tempsMoyenAttenteJours);
  }

  static subscribe(listener: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const handler = () => listener();
    window.addEventListener(INTELLIGENCE_EVENT, handler);
    return () => window.removeEventListener(INTELLIGENCE_EVENT, handler);
  }
}
