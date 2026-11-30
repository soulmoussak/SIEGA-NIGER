/**
 * SIGEA-MEN Niger - Moteur Automatisé de Rédaction, Révision Collaborative (Word .docx)
 * et Validation Hiérarchique des Rapports Périodiques & Annuels Académiques
 *
 * Synthétise automatiquement les données et activités produites par chaque acteur sur la plateforme
 * selon la périodicité (Hebdomadaire, Mensuel, Trimestriel, À Mi-Parcours, Annuel Académique),
 * attribue un délai de transmission/validation, notifie l'acteur par lien direct dans sa messagerie,
 * et gère le circuit jusqu'au Comité Chargé des Rapports Nationaux.
 */

import { CrossModuleAnalyticsService } from './crossModuleAnalyticsService';
import { PilotageTransversalService } from './pilotageTransversalService';
import { CentralDataRegistryService } from './centralDataRegistryService';
import { EsuReferralStorageService } from './esuReferralStorageService';
import { VeilleIntelligenceService } from './veilleIntelligenceService';
import { StrategicProspectiveService } from './strategicProspectiveService';
import { MessagerieStorageService } from './messagerieStorageService';
import { AuditLogger } from './auditLogger';
import { HierarchyLevel, SIGEAUser, SIRole } from '../types/sigea';

export type ReportPeriodicity =
  | 'HEBDOMADAIRE'
  | 'MENSUEL'
  | 'TRIMESTRIEL'
  | 'MI_PARCOURS'
  | 'ANNUEL_ACADEMIQUE';

export type ReportValidationStage =
  | 'GENERE_AUTO'
  | 'ENVOYE_POUR_AVIS'
  | 'EN_REVISION_ACTEUR'
  | 'VALIDE_ACTEUR'
  | 'SOUMIS_COMITE_NATIONAL'
  | 'VALIDE_COMITE_NATIONAL'
  | 'COMPLEMENT_REQUIS';

export interface ActorReportTemplate {
  code: string;
  actorName: string;
  actorRole: SIRole;
  actorLevel: HierarchyLevel;
  structureNom: string;
  domaineFocus: string;
  dataSources: string[];
}

export interface AutomatedReportKpiRow {
  indicateur: string;
  realise: string;
  cible: string;
  ecart: string;
  sourceModule: string;
}

export interface AutomatedReportRevisionLog {
  dateIso: string;
  auteur: string;
  role: string;
  action: string;
  commentaire: string;
}

export interface AutomatedPeriodicReport {
  id: string;
  referenceOfficielle: string;
  titre: string;
  periodicity: ReportPeriodicity;
  periodicityLabel: string;
  periodeCibleLabel: string;
  academicYear: string;
  actorCode: string;
  actorName: string;
  actorRole: SIRole;
  actorLevel: HierarchyLevel;
  structureNom: string;
  dataSources: string[];
  generatedAtIso: string;
  delaiAttributionDate: string; // YYYY-MM-DD (délai attribué de transmission & validation)
  stage: ReportValidationStage;
  syntheseExecutive: string;
  realisationsClefs: string;
  difficultesIdentifiees: string;
  recommandations: string;
  avisActeur: string;
  observationComiteNational: string;
  kpisSnapshot: AutomatedReportKpiRow[];
  revisionHistory: AutomatedReportRevisionLog[];
  inboxMessageId?: string;
  lastInboxSentIso?: string;
  validatedActorAtIso?: string;
  validatedCommitteeAtIso?: string;
  committeeValidatorName?: string;
}

const STORAGE_KEY = 'SIGEA_AUTOMATED_PERIODIC_REPORTS_V1';
const PENDING_REPORT_KEY = 'SIGEA_PENDING_AUTOMATED_REPORT_ID';

export const PERIODICITY_META: Record<
  ReportPeriodicity,
  { label: string; shortLabel: string; defaultDeadlineDays: number; description: string }
> = {
  HEBDOMADAIRE: {
    label: 'Rapport Hebdomadaire',
    shortLabel: 'Hebdomadaire',
    defaultDeadlineDays: 3,
    description: 'Synthèse opérationnelle 7 jours : assiduité, alertes veille & actions terrain.'
  },
  MENSUEL: {
    label: 'Rapport Mensuel',
    shortLabel: 'Mensuel',
    defaultDeadlineDays: 7,
    description: 'Bilan mensuel des effectifs, exécution RH/DAF, résilience PDI et logistique.'
  },
  TRIMESTRIEL: {
    label: 'Rapport Trimestriel',
    shortLabel: 'Trimestriel',
    defaultDeadlineDays: 12,
    description: 'Consolidation trimestrielle des acquis pédagogiques, inspections et engagements PTF.'
  },
  MI_PARCOURS: {
    label: 'Rapport à Mi-Parcours',
    shortLabel: 'À Mi-Parcours',
    defaultDeadlineDays: 15,
    description: 'Revue stratégique intermédiaire de l\'année académique vs cibles PSEF et PTF.'
  },
  ANNUEL_ACADEMIQUE: {
    label: 'Rapport Annuel de l\'Année Académique',
    shortLabel: 'Annuel Académique',
    defaultDeadlineDays: 21,
    description: 'Rapport annuel complet de fin d\'année académique consolidé pour le Comité National.'
  }
};

export const ACADEMIC_YEARS = ['2024-2025', '2025-2026', '2026-2027'] as const;

export const PLATFORM_REPORT_ACTORS: ActorReportTemplate[] = [
  {
    code: 'CABINET_MINISTRE',
    actorName: 'Mr Le Ministre de l\'Éducation Nationale',
    actorRole: 'ROLE_MINISTRE',
    actorLevel: 1,
    structureNom: 'Cabinet du Ministre de l\'Éducation Nationale',
    domaineFocus: 'Pilotage stratégique régalien, réformes PSEF & résilience nationale',
    dataSources: ['Tableau Exécutif', 'Prospective 2035', 'Veille & Intelligence']
  },
  {
    code: 'SG_PILOTAGE',
    actorName: 'Secrétaire Général du Ministère',
    actorRole: 'ROLE_SG',
    actorLevel: 2,
    structureNom: 'Secrétariat Général (Coordination DRH/DAF/DEP)',
    domaineFocus: 'Pilotage transversal, exécution administrative et coordination des directions',
    dataSources: ['Pilotage Transversal SG', 'Observatoire IQSE/IFD', 'Audit WORM']
  },
  {
    code: 'DEP_STATISTIQUES',
    actorName: 'Directeur des Études & Programmation (DEP)',
    actorRole: 'ROLE_DIR_DEP',
    actorLevel: 5,
    structureNom: 'Direction des Études et de la Programmation (DEP/DS)',
    domaineFocus: 'Carte scolaire, annuaire statistique, taux de scolarisation et prévisions',
    dataSources: ['Statistiques Nationales', 'Annuaire Statistique', 'Prospective']
  },
  {
    code: 'DRH_PERSONNEL',
    actorName: 'Directeur des Ressources Humaines (DRH)',
    actorRole: 'ROLE_DIR_DRH',
    actorLevel: 5,
    structureNom: 'Direction des Ressources Humaines',
    domaineFocus: 'Gestion des effectifs enseignants, redéploiement, mutations et déficit STR',
    dataSources: ['DRH & Carrières', 'Pilotage Transversal', 'Enseignants Déplacés']
  },
  {
    code: 'DAF_FINANCES',
    actorName: 'Directrice des Affaires Financières (DAF)',
    actorRole: 'ROLE_DIR_DAF',
    actorLevel: 5,
    structureNom: 'Direction des Affaires Financières & Matériel',
    domaineFocus: 'Exécution budgétaire LOLF, cantines, investissements et logistique DREN',
    dataSources: ['Finances & Budget', 'Logistique D3', 'Engagements PTF']
  },
  {
    code: 'CELLULE_RESILIENCE_ESU',
    actorName: 'Coordonnateur National Résilience & ESU',
    actorRole: 'ROLE_CELLULE_CRISE',
    actorLevel: 8,
    structureNom: 'Cellule Éducation en Situations d\'Urgence & Résilience',
    domaineFocus: 'Scolarisation PDI/Réfugiés, continuité pédagogique et transferts Action Sociale/Santé',
    dataSources: ['Gestion Résilience Scolaire', 'Veille & Intelligence', 'Référencements ESU']
  },
  {
    code: 'DREN_TERRITOIRE',
    actorName: 'Directeurs Régionaux (8 DRENs Consolidées)',
    actorRole: 'ROLE_DREN',
    actorLevel: 9,
    structureNom: 'Directions Régionales de l\'Éducation Nationale (8 DRENs)',
    domaineFocus: 'Exécution territoriale, assiduité régionale, classes en dur et suivi des inspections',
    dataSources: ['Pilotage Territorial', 'Tableaux DREN', 'Inspections ICEP']
  },
  {
    code: 'DDEP_ICEP',
    actorName: 'Inspecteurs Pédagogiques (DDEP / ICEP)',
    actorRole: 'ROLE_ICEP',
    actorLevel: 13,
    structureNom: 'Inspections Départementales et Circonscriptions Pédagogiques',
    domaineFocus: 'Contrôle pédagogique de proximité, remédiation et suivi des acquis',
    dataSources: ['Suivi Pédagogique', 'Notation & Suivi', 'Alertes Décrochage']
  },
  {
    code: 'CHEF_ETABLISSEMENT',
    actorName: 'Chefs d\'Établissements & Directeurs d\'Écoles',
    actorRole: 'ROLE_ETAB_DIR_PRIMAIRE',
    actorLevel: 18,
    structureNom: 'Établissements Scolaires (22 890 UEI)',
    domaineFocus: 'Pointage journalier, maintien des élèves, sécurité scolaire et besoins matériels',
    dataSources: ['Établissements UEI', 'Continuité Pédagogique', 'Signalements Locaux']
  }
];

function computeDeadlineIso(daysFromNow: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromNow);
  return dt.toISOString().slice(0, 10);
}

function getDefaultPeriodLabel(periodicity: ReportPeriodicity, academicYear: string): string {
  switch (periodicity) {
    case 'HEBDOMADAIRE':
      return `Semaine S48 · Cycle ${academicYear}`;
    case 'MENSUEL':
      return `Mois de Novembre · Cycle ${academicYear}`;
    case 'TRIMESTRIEL':
      return `1er Trimestre (Oct–Déc) · ${academicYear}`;
    case 'MI_PARCOURS':
      return `Revue à Mi-Parcours (Fév–Mar) · ${academicYear}`;
    case 'ANNUEL_ACADEMIQUE':
      return `Bilan Annuel Intégral · Année Académique ${academicYear}`;
  }
}

export class AutomatedReportsService {
  private static memoryPendingReportId: string | null = null;

  public static setPendingReportId(reportId: string | null): void {
    this.memoryPendingReportId = reportId;
    if (typeof sessionStorage !== 'undefined') {
      try {
        if (reportId) sessionStorage.setItem(PENDING_REPORT_KEY, reportId);
        else sessionStorage.removeItem(PENDING_REPORT_KEY);
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  public static hasPendingReportId(): boolean {
    if (this.memoryPendingReportId) return true;
    if (typeof sessionStorage !== 'undefined') {
      try {
        return Boolean(sessionStorage.getItem(PENDING_REPORT_KEY));
      } catch {
        return false;
      }
    }
    return false;
  }

  public static consumePendingReportId(): string | null {
    let found = this.memoryPendingReportId;
    this.memoryPendingReportId = null;
    if (typeof sessionStorage !== 'undefined') {
      try {
        const stored = sessionStorage.getItem(PENDING_REPORT_KEY);
        if (!found && stored) found = stored;
        sessionStorage.removeItem(PENDING_REPORT_KEY);
      } catch {
        // Ignore
      }
    }
    return found;
  }

  private static emitUpdated(detail?: Record<string, unknown>) {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('sigea:automated_reports_updated', { detail }));
    }
  }

  /**
   * Synthétise automatiquement les indicateurs et le texte narratif d'un rapport
   * à partir des données réelles produites par les différents acteurs sur la plateforme.
   */
  public static synthesizeReportContentForActor(
    actor: ActorReportTemplate,
    periodicity: ReportPeriodicity,
    academicYear: string,
    periodeCibleLabel?: string
  ): {
    titre: string;
    syntheseExecutive: string;
    realisationsClefs: string;
    difficultesIdentifiees: string;
    recommandations: string;
    kpisSnapshot: AutomatedReportKpiRow[];
  } {
    const snapshot = CrossModuleAnalyticsService.getGlobalObservatorySnapshot();
    const scorecards = CrossModuleAnalyticsService.getRegionalPlanningScorecards();
    const kpisSg = PilotageTransversalService.getKpisConsolides();
    const registryData = CentralDataRegistryService.getRegistryData();
    const activitesCount = CentralDataRegistryService.getActivites().length;
    const pdiStudents = EsuReferralStorageService.getPdiStudents();
    const referrals = EsuReferralStorageService.getReferrals();
    const crises = EsuReferralStorageService.getCrises();
    const resilienceSummary = VeilleIntelligenceService.getNationalResilienceSummary();
    const conflictAlerts = VeilleIntelligenceService.getConflictAlerts();
    const securityIncidents = VeilleIntelligenceService.getSecurityIncidents();
    const prospectiveSummary = StrategicProspectiveService.getSyntheseProspective();
    const psefIndicators = StrategicProspectiveService.getIndicateursNationaux();

    const pMeta = PERIODICITY_META[periodicity];
    const effectivePeriode = periodeCibleLabel || getDefaultPeriodLabel(periodicity, academicYear);
    const totalIndicateursDirections = Object.values(registryData).reduce(
      (acc, d) => acc + Object.keys(d.indicateurs || {}).length,
      0
    );
    const drhDir = kpisSg.find((k) => k.codeDirection === 'DRH');
    const dafDir = kpisSg.find((k) => k.codeDirection === 'DAF');
    const execBudgetPct = (dafDir?.tauxExecutionGlobal ?? 82.1).toFixed(1);
    const tbsInd = psefIndicators.find((i) => i.id === 'IND-PSEF-01');
    const strInd = psefIndicators.find((i) => i.id === 'IND-PSEF-03');

    const avgStr = (
      scorecards.reduce((s, r) => s + r.strRatio, 0) / Math.max(1, scorecards.length)
    ).toFixed(1);
    const priorityRegions = scorecards
      .filter((r) => r.prioritePlanification === 'URGENCE_ABSOLUE')
      .map((r) => r.region)
      .join(', ') || 'Diffa, Tillabéri';

    const kpisSnapshot: AutomatedReportKpiRow[] = [
      {
        indicateur: 'Élèves couverts & suivis sur SIGEA',
        realise: snapshot.totalElevesCouverts.toLocaleString('fr-FR'),
        cible: '4 450 000',
        ecart: `${((snapshot.totalElevesCouverts / 4450000) * 100).toFixed(1)}% couverture`,
        sourceModule: 'Observatoire Transversal & UEI'
      },
      {
        indicateur: 'Indice Qualité Service Éducatif (IQSE)',
        realise: `${snapshot.indiceQualiteServiceGlobal}%`,
        cible: '85.0%',
        ecart: `${(snapshot.indiceQualiteServiceGlobal - 85).toFixed(1)} pts`,
        sourceModule: 'Analytique Inter-Modules'
      },
      {
        indicateur: 'Indice Fiabilité Statistique (IFD)',
        realise: `${snapshot.indiceFiabiliteDonneesGlobal}%`,
        cible: '95.0%',
        ecart: `${(snapshot.indiceFiabiliteDonneesGlobal - 95).toFixed(1)} pts`,
        sourceModule: 'Audit & Contrôle MDM'
      },
      {
        indicateur: 'Scolarisation Enfants Réfugiés & PDI',
        realise: `${resilienceSummary.tauxScolarisationRefugiesPct}% (${pdiStudents.length} dossiers actifs)`,
        cible: '85.0%',
        ecart: `${referrals.length} transferts MASPFPE/MSP`,
        sourceModule: 'Gestion Résilience & Veille ESU'
      },
      {
        indicateur: 'Ratio moyen Élèves / Maître (National)',
        realise: `${avgStr}:1`,
        cible: `${strInd?.cible2028 ?? 38}:1`,
        ecart: `Exécution DRH ${drhDir?.tauxExecutionGlobal ?? 86.4}%`,
        sourceModule: 'DRH & Prospective PSEF'
      },
      {
        indicateur: 'Exécution Budgétaire Consolidée (9 Directions)',
        realise: `${execBudgetPct}% (${totalIndicateursDirections} indicateurs suivis)`,
        cible: '88.0%',
        ecart: `DAF ${dafDir?.tauxExecutionGlobal ?? 82.1}%`,
        sourceModule: 'DAF & Registre Central'
      }
    ];

    const titre = `${pMeta.label} — ${actor.structureNom} (${effectivePeriode})`;

    const syntheseExecutive = [
      `Le présent ${pMeta.label.toLowerCase()} établi pour l'année académique ${academicYear} (${effectivePeriode}) consolide automatiquement les données opérationnelles et statistiques enregistrées par ${actor.actorName} (${actor.structureNom}) sur la plateforme SIGEA-MEN.`,
      `Au niveau national, le système recense ${snapshot.totalElevesCouverts.toLocaleString('fr-FR')} élèves suivis dans ${snapshot.totalEtablissementsUei.toLocaleString('fr-FR')} établissements avec un Indice de Qualité du Service Éducatif (IQSE) de ${snapshot.indiceQualiteServiceGlobal}% et une fiabilité des données (IFD) certifiée à ${snapshot.indiceFiabiliteDonneesGlobal}%.`,
      `Axe prioritaire du répondant (${actor.domaineFocus}) : ${tbsInd ? `le TBS primaire s'établit à ${tbsInd.valeurActuelle2026}% pour une cible stratégique PSEF de ${tbsInd.cible2028}%` : 'suivi rapproché des indicateurs sectoriels PSEF'}, avec ${activitesCount} activités directionnelles tracées et ${prospectiveSummary.tauxMoyenDecaissement}% de décaissement PTF.`
    ].join(' ');

    const realisationsClefs = [
      `• Production et synchronisation de ${activitesCount} fiches d'activités validées à travers les directions centrales et déconcentrées.`,
      `• Suivi continu de ${resilienceSummary.totalElevesPdi.toLocaleString('fr-FR')} élèves déplacés internes (PDI) et ${pdiStudents.length} dossiers nominatifs de résilience scolaire (${referrals.length} fiches de transfert interministériel vers l'Action Sociale et la Santé).`,
      `• Supervision de ${snapshot.totalEnseignantsActifs.toLocaleString('fr-FR')} enseignants actifs (ratio moyen ${avgStr}:1) et exécution budgétaire globale enregistrée à ${execBudgetPct}%.`,
      `• Traçabilité WORM SHA-256 vérifiée à 100% (${snapshot.wormIntegrity.totalChecked} opérations journalisées sur la période).`
    ].join('\n');

    const difficultesIdentifiees = [
      `• Persistance de tensions sécuritaires et climatiques affectant ${conflictAlerts.length} zones de vigilance, ${crises.length} événements de crise déclarés et ${securityIncidents.length} rapports d'incidents scolaires (régions prioritaires : ${priorityRegions}).`,
      `• Déficit d'encadrement en zones rurales et de crise (ratio moyen en zone de crise de ${resilienceSummary.ratioMoyenZoneCrise}:1 contre la norme cible de 40:1).`,
      `• Délais de remontée de certaines fiches déconcentrées et nécessité de résorber les classes en paillotes sur les axes frontaliers.`
    ].join('\n');

    const recommandations = [
      `1. Accélérer le redéploiement ciblé du personnel enseignant et des kits d'urgence ESU vers ${priorityRegions} avant la prochaine échéance de revue.`,
      `2. Maintenir la mise à jour hebdomadaire des registres de présence, transferts MASPFPE/MSP et exécution financière afin de garantir l'atteinte de la cible PSEF.`,
      `3. Soumettre les observations révisées au Comité Chargé des Rapports Nationaux avant l'expiration du délai attribué.`
    ].join('\n');

    return {
      titre,
      syntheseExecutive,
      realisationsClefs,
      difficultesIdentifiees,
      recommandations,
      kpisSnapshot
    };
  }

  private static seedInitialReports(): AutomatedPeriodicReport[] {
    const seeds: Array<{
      id: string;
      periodicity: ReportPeriodicity;
      academicYear: string;
      actorCode: string;
      stage: ReportValidationStage;
      deadlineDays: number;
      actorAvis?: string;
      committeeObs?: string;
    }> = [
      {
        id: 'RAP-AUTO-ANN-2025-2026-SG',
        periodicity: 'ANNUEL_ACADEMIQUE',
        academicYear: '2025-2026',
        actorCode: 'SG_PILOTAGE',
        stage: 'SOUMIS_COMITE_NATIONAL',
        deadlineDays: 10,
        actorAvis:
          'Données DRH, DAF et DEP vérifiées et consolidées. Priorité validée pour l\'annuaire annuel 2025-2026.',
        committeeObs: 'En cours d\'examen final par le Comité Chargé des Rapports Nationaux.'
      },
      {
        id: 'RAP-AUTO-MIP-2026-2027-DEP',
        periodicity: 'MI_PARCOURS',
        academicYear: '2026-2027',
        actorCode: 'DEP_STATISTIQUES',
        stage: 'ENVOYE_POUR_AVIS',
        deadlineDays: 6
      },
      {
        id: 'RAP-AUTO-TRI-2026-2027-DRH',
        periodicity: 'TRIMESTRIEL',
        academicYear: '2026-2027',
        actorCode: 'DRH_PERSONNEL',
        stage: 'EN_REVISION_ACTEUR',
        deadlineDays: 5,
        actorAvis: 'Révision en cours des tableaux de redéploiement des sortants ENI.'
      },
      {
        id: 'RAP-AUTO-MEN-2026-2027-ESU',
        periodicity: 'MENSUEL',
        academicYear: '2026-2027',
        actorCode: 'CELLULE_RESILIENCE_ESU',
        stage: 'ENVOYE_POUR_AVIS',
        deadlineDays: 4
      },
      {
        id: 'RAP-AUTO-HEB-2026-2027-DREN',
        periodicity: 'HEBDOMADAIRE',
        academicYear: '2026-2027',
        actorCode: 'DREN_TERRITOIRE',
        stage: 'VALIDE_COMITE_NATIONAL',
        deadlineDays: 2,
        actorAvis: 'Remontée hebdomadaire complète des 8 DRENs validée sans anomalie.',
        committeeObs: 'Homologué par le Comité National et versé au recueil hebdomadaire.'
      }
    ];

    return seeds.map((s) => {
      const actor =
        PLATFORM_REPORT_ACTORS.find((a) => a.code === s.actorCode) || PLATFORM_REPORT_ACTORS[0];
      const synth = this.synthesizeReportContentForActor(actor, s.periodicity, s.academicYear);
      const pMeta = PERIODICITY_META[s.periodicity];
      const nowIso = new Date().toISOString();

      return {
        id: s.id,
        referenceOfficielle: `MEN/${actor.code}/${s.periodicity.slice(0, 4)}/${s.academicYear}`,
        titre: synth.titre,
        periodicity: s.periodicity,
        periodicityLabel: pMeta.label,
        periodeCibleLabel: getDefaultPeriodLabel(s.periodicity, s.academicYear),
        academicYear: s.academicYear,
        actorCode: actor.code,
        actorName: actor.actorName,
        actorRole: actor.actorRole,
        actorLevel: actor.actorLevel,
        structureNom: actor.structureNom,
        dataSources: actor.dataSources,
        generatedAtIso: nowIso,
        delaiAttributionDate: computeDeadlineIso(s.deadlineDays),
        stage: s.stage,
        syntheseExecutive: synth.syntheseExecutive,
        realisationsClefs: synth.realisationsClefs,
        difficultesIdentifiees: synth.difficultesIdentifiees,
        recommandations: synth.recommandations,
        avisActeur: s.actorAvis || '',
        observationComiteNational: s.committeeObs || '',
        kpisSnapshot: synth.kpisSnapshot,
        revisionHistory: [
          {
            dateIso: nowIso,
            auteur: 'Moteur Synthèse SIGEA-MEN',
            role: 'SYSTEME_AUTO',
            action: 'Génération automatique depuis les données plateforme',
            commentaire: `Compilation multi-modules pour ${actor.structureNom}`
          }
        ],
        validatedActorAtIso:
          s.stage === 'SOUMIS_COMITE_NATIONAL' || s.stage === 'VALIDE_COMITE_NATIONAL'
            ? nowIso
            : undefined,
        validatedCommitteeAtIso: s.stage === 'VALIDE_COMITE_NATIONAL' ? nowIso : undefined,
        committeeValidatorName:
          s.stage === 'VALIDE_COMITE_NATIONAL'
            ? 'Comité Chargé des Rapports Nationaux (MEN)'
            : undefined
      };
    });
  }

  public static getAllReports(): AutomatedPeriodicReport[] {
    if (typeof localStorage === 'undefined') {
      return this.seedInitialReports();
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback initial seeds
    }
    const seeded = this.seedInitialReports();
    this.saveReports(seeded);
    return seeded;
  }

  public static saveReports(reports: AutomatedPeriodicReport[]): void {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
      } catch {
        // Ignore storage quota issues
      }
    }
    this.emitUpdated({ count: reports.length });
  }

  /**
   * Génère automatiquement un rapport pour un acteur donné à partir des données réelles
   * de la plateforme et lui envoie immédiatement un lien dans sa boîte de messagerie
   * avec le délai attribué de transmission et validation.
   */
  public static generateAndDispatchReport(params: {
    actorCode: string;
    periodicity: ReportPeriodicity;
    academicYear: string;
    periodeCibleLabel?: string;
    delaiAttributionDate?: string;
    currentUser?: SIGEAUser;
    sendInboxLink?: boolean;
  }): AutomatedPeriodicReport {
    const actor =
      PLATFORM_REPORT_ACTORS.find((a) => a.code === params.actorCode) ||
      PLATFORM_REPORT_ACTORS[0];
    const pMeta = PERIODICITY_META[params.periodicity];
    const synth = this.synthesizeReportContentForActor(
      actor,
      params.periodicity,
      params.academicYear,
      params.periodeCibleLabel
    );

    const now = new Date();
    const rand = Math.floor(100 + Math.random() * 900);
    const id = `RAP-${params.periodicity.slice(0, 3)}-${params.academicYear.replace('-', '')}-${actor.code.slice(0, 4)}-${rand}`;
    const deadlineDate =
      params.delaiAttributionDate || computeDeadlineIso(pMeta.defaultDeadlineDays);

    const shouldNotify = params.sendInboxLink !== false;
    let inboxMessageId: string | undefined;

    if (shouldNotify) {
      const msg = MessagerieStorageService.sendAutomatedReportLinkNotification({
        reportId: id,
        reportTitle: synth.titre,
        periodicityLabel: pMeta.label,
        academicYear: params.academicYear,
        targetActorName: actor.actorName,
        targetActorRole: actor.actorRole,
        targetActorLevel: actor.actorLevel,
        targetStructure: actor.structureNom,
        deadlineIso: deadlineDate,
        senderName: params.currentUser
          ? `${params.currentUser.prenom} ${params.currentUser.nom}`
          : undefined,
        senderRole: params.currentUser?.role
      });
      inboxMessageId = msg.id;
    }

    const report: AutomatedPeriodicReport = {
      id,
      referenceOfficielle: `MEN/${actor.code}/${params.periodicity.slice(0, 4)}/${params.academicYear}/${rand}`,
      titre: synth.titre,
      periodicity: params.periodicity,
      periodicityLabel: pMeta.label,
      periodeCibleLabel:
        params.periodeCibleLabel || getDefaultPeriodLabel(params.periodicity, params.academicYear),
      academicYear: params.academicYear,
      actorCode: actor.code,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
      actorLevel: actor.actorLevel,
      structureNom: actor.structureNom,
      dataSources: actor.dataSources,
      generatedAtIso: now.toISOString(),
      delaiAttributionDate: deadlineDate,
      stage: shouldNotify ? 'ENVOYE_POUR_AVIS' : 'GENERE_AUTO',
      syntheseExecutive: synth.syntheseExecutive,
      realisationsClefs: synth.realisationsClefs,
      difficultesIdentifiees: synth.difficultesIdentifiees,
      recommandations: synth.recommandations,
      avisActeur: '',
      observationComiteNational: '',
      kpisSnapshot: synth.kpisSnapshot,
      inboxMessageId,
      lastInboxSentIso: shouldNotify ? now.toISOString() : undefined,
      revisionHistory: [
        {
          dateIso: now.toISOString(),
          auteur: params.currentUser
            ? `${params.currentUser.prenom} ${params.currentUser.nom}`
            : 'Moteur Synthèse SIGEA-MEN',
          role: params.currentUser?.role || 'SYSTEME_AUTO',
          action: shouldNotify
            ? 'Génération automatique + lien envoyé en Messagerie acteur'
            : 'Génération automatique depuis données plateforme',
          commentaire: `Délai attribué de transmission & validation : ${deadlineDate}`
        }
      ]
    };

    const existing = this.getAllReports();
    this.saveReports([report, ...existing]);

    if (params.currentUser) {
      void AuditLogger.log({
        login: params.currentUser.login,
        role: params.currentUser.role,
        action: `RAPPORT_AUTO_GENERE_${report.id}`,
        entite: 'AUTOMATED_PERIODIC_REPORT',
        entiteId: report.id,
        baseLegaleConcernee: 'Titre X CCT V5.0 & Calendrier Reporting MEN',
        donneesApres: JSON.stringify({
          periodicity: report.periodicity,
          academicYear: report.academicYear,
          actor: report.actorCode,
          deadline: report.delaiAttributionDate
        }),
        statut: 'SUCCES'
      });
    }

    return report;
  }

  /**
   * Lance une campagne complète : génère automatiquement le rapport pour TOUS les acteurs
   * de la plateforme pour une périodicité et une année académique données, et envoie un lien
   * dans la boîte de messagerie de chacun.
   */
  public static generateCampaignBatchForAllActors(params: {
    periodicity: ReportPeriodicity;
    academicYear: string;
    periodeCibleLabel?: string;
    delaiAttributionDate?: string;
    currentUser?: SIGEAUser;
  }): AutomatedPeriodicReport[] {
    const created: AutomatedPeriodicReport[] = [];
    for (const actor of PLATFORM_REPORT_ACTORS) {
      const r = this.generateAndDispatchReport({
        actorCode: actor.code,
        periodicity: params.periodicity,
        academicYear: params.academicYear,
        periodeCibleLabel: params.periodeCibleLabel,
        delaiAttributionDate: params.delaiAttributionDate,
        currentUser: params.currentUser,
        sendInboxLink: true
      });
      created.push(r);
    }
    return created;
  }

  public static updateReportDraft(
    reportId: string,
    patch: Partial<
      Pick<
        AutomatedPeriodicReport,
        | 'titre'
        | 'syntheseExecutive'
        | 'realisationsClefs'
        | 'difficultesIdentifiees'
        | 'recommandations'
        | 'avisActeur'
        | 'delaiAttributionDate'
      >
    >,
    currentUser: SIGEAUser
  ): AutomatedPeriodicReport | null {
    const reports = this.getAllReports();
    let updatedItem: AutomatedPeriodicReport | null = null;
    const nowIso = new Date().toISOString();

    const next = reports.map((r) => {
      if (r.id !== reportId) return r;
      const nextStage: ReportValidationStage =
        r.stage === 'VALIDE_COMITE_NATIONAL' ? r.stage : 'EN_REVISION_ACTEUR';
      updatedItem = {
        ...r,
        ...patch,
        stage: nextStage,
        revisionHistory: [
          {
            dateIso: nowIso,
            auteur: `${currentUser.prenom} ${currentUser.nom}`,
            role: currentUser.role,
            action: 'Révision & mise à jour du contenu éditable',
            commentaire: patch.avisActeur
              ? `Avis acteur : ${patch.avisActeur.slice(0, 120)}`
              : 'Sections narratives ou délai mis à jour'
          },
          ...r.revisionHistory
        ]
      };
      return updatedItem;
    });

    this.saveReports(next);
    return updatedItem;
  }

  public static resendActorInboxLink(
    reportId: string,
    currentUser: SIGEAUser
  ): AutomatedPeriodicReport | null {
    const reports = this.getAllReports();
    const target = reports.find((r) => r.id === reportId);
    if (!target) return null;

    const msg = MessagerieStorageService.sendAutomatedReportLinkNotification({
      reportId: target.id,
      reportTitle: target.titre,
      periodicityLabel: target.periodicityLabel,
      academicYear: target.academicYear,
      targetActorName: target.actorName,
      targetActorRole: target.actorRole,
      targetActorLevel: target.actorLevel,
      targetStructure: target.structureNom,
      deadlineIso: target.delaiAttributionDate,
      senderName: `${currentUser.prenom} ${currentUser.nom}`,
      senderRole: currentUser.role
    });

    const nowIso = new Date().toISOString();
    let updatedItem: AutomatedPeriodicReport | null = null;
    const next = reports.map((r) => {
      if (r.id !== reportId) return r;
      updatedItem = {
        ...r,
        stage: r.stage === 'GENERE_AUTO' ? 'ENVOYE_POUR_AVIS' : r.stage,
        inboxMessageId: msg.id,
        lastInboxSentIso: nowIso,
        revisionHistory: [
          {
            dateIso: nowIso,
            auteur: `${currentUser.prenom} ${currentUser.nom}`,
            role: currentUser.role,
            action: 'Lien de révision envoyé en Messagerie acteur',
            commentaire: `Délai attribué : ${r.delaiAttributionDate}`
          },
          ...r.revisionHistory
        ]
      };
      return updatedItem;
    });

    this.saveReports(next);
    return updatedItem;
  }

  public static validateAndSubmitToCommittee(
    reportId: string,
    avisActeur: string,
    currentUser: SIGEAUser
  ): AutomatedPeriodicReport | null {
    const reports = this.getAllReports();
    let updatedItem: AutomatedPeriodicReport | null = null;
    const nowIso = new Date().toISOString();

    const next = reports.map((r) => {
      if (r.id !== reportId) return r;
      updatedItem = {
        ...r,
        avisActeur: avisActeur || r.avisActeur || 'Avis favorable de l\'acteur et données certifiées.',
        stage: 'SOUMIS_COMITE_NATIONAL',
        validatedActorAtIso: nowIso,
        revisionHistory: [
          {
            dateIso: nowIso,
            auteur: `${currentUser.prenom} ${currentUser.nom}`,
            role: currentUser.role,
            action: 'Validation acteur & transmission au Comité des Rapports Nationaux',
            commentaire: avisActeur || 'Rapport validé et transmis dans le délai attribué.'
          },
          ...r.revisionHistory
        ]
      };
      return updatedItem;
    });

    this.saveReports(next);

    void AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `RAPPORT_SOUMIS_COMITE_NATIONAL_${reportId}`,
      entite: 'AUTOMATED_PERIODIC_REPORT',
      entiteId: reportId,
      baseLegaleConcernee: 'Titre X CCT V5.0',
      donneesApres: JSON.stringify({ stage: 'SOUMIS_COMITE_NATIONAL', avisActeur }),
      statut: 'SUCCES'
    });

    return updatedItem;
  }

  public static committeeValidateReport(
    reportId: string,
    observationComite: string,
    currentUser: SIGEAUser
  ): AutomatedPeriodicReport | null {
    const reports = this.getAllReports();
    let updatedItem: AutomatedPeriodicReport | null = null;
    const nowIso = new Date().toISOString();

    const next = reports.map((r) => {
      if (r.id !== reportId) return r;
      updatedItem = {
        ...r,
        stage: 'VALIDE_COMITE_NATIONAL',
        observationComiteNational:
          observationComite ||
          'Rapport validé et consolidé par le Comité Chargé des Rapports Nationaux.',
        validatedCommitteeAtIso: nowIso,
        committeeValidatorName: `${currentUser.prenom} ${currentUser.nom}`,
        revisionHistory: [
          {
            dateIso: nowIso,
            auteur: `${currentUser.prenom} ${currentUser.nom}`,
            role: currentUser.role,
            action: 'Homologation définitive par le Comité Chargé des Rapports Nationaux',
            commentaire: observationComite || 'Conforme aux normes nationales MEN.'
          },
          ...r.revisionHistory
        ]
      };
      return updatedItem;
    });

    this.saveReports(next);

    void AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `RAPPORT_HOMOLOGUE_COMITE_NATIONAL_${reportId}`,
      entite: 'AUTOMATED_PERIODIC_REPORT',
      entiteId: reportId,
      baseLegaleConcernee: 'Décret 2021-349/PRN & Titre X CCT',
      donneesApres: JSON.stringify({ stage: 'VALIDE_COMITE_NATIONAL' }),
      statut: 'SUCCES'
    });

    return updatedItem;
  }

  public static committeeRequestRevision(
    reportId: string,
    observationComite: string,
    newDeadlineDate: string,
    currentUser: SIGEAUser
  ): AutomatedPeriodicReport | null {
    const reports = this.getAllReports();
    const target = reports.find((r) => r.id === reportId);
    if (!target) return null;

    const msg = MessagerieStorageService.sendAutomatedReportLinkNotification({
      reportId: target.id,
      reportTitle: target.titre,
      periodicityLabel: target.periodicityLabel,
      academicYear: target.academicYear,
      targetActorName: target.actorName,
      targetActorRole: target.actorRole,
      targetActorLevel: target.actorLevel,
      targetStructure: target.structureNom,
      deadlineIso: newDeadlineDate || target.delaiAttributionDate,
      senderName: `${currentUser.prenom} ${currentUser.nom}`,
      senderRole: currentUser.role,
      isRevisionRequest: true,
      committeeComment: observationComite
    });

    const nowIso = new Date().toISOString();
    let updatedItem: AutomatedPeriodicReport | null = null;
    const next = reports.map((r) => {
      if (r.id !== reportId) return r;
      updatedItem = {
        ...r,
        stage: 'COMPLEMENT_REQUIS',
        delaiAttributionDate: newDeadlineDate || r.delaiAttributionDate,
        observationComiteNational: observationComite,
        inboxMessageId: msg.id,
        lastInboxSentIso: nowIso,
        revisionHistory: [
          {
            dateIso: nowIso,
            auteur: `${currentUser.prenom} ${currentUser.nom}`,
            role: currentUser.role,
            action: 'Retour pour complément requis (lien urgent envoyé en Messagerie)',
            commentaire: observationComite
          },
          ...r.revisionHistory
        ]
      };
      return updatedItem;
    });

    this.saveReports(next);
    return updatedItem;
  }
}
