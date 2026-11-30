/**
 * SIGEA-MEN Niger - Service de Workflow Pédagogique Adapté aux Contextes de Crise
 * Synchronisé avec le registre des élèves déplacés internes (PDI) et réfugiés (EsuReferralStorageService).
 */

import { RefugeePdiStudentRecord, ModaliteContinuite } from '../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from './esuReferralStorageService';
import { AuditLogger } from './auditLogger';
import { SIGEAUser } from '../types/sigea';

export type EtapeSuiviPedagogique =
  | 'ACCUEIL_SANS_EXCLUSION'
  | 'EVALUATION_POSITIONNEMENT'
  | 'AFFECTATION_MODALITE_ADAPTEE'
  | 'SUIVI_PSYCHOSOCIAL_CONTINU'
  | 'VALIDATION_PASSAGE_EXAMS';

export interface SuiviPedagogiqueStageMeta {
  code: EtapeSuiviPedagogique;
  ordre: number;
  titre: string;
  description: string;
  livrableAttendu: string;
}

export const WORKFLOW_PEDAGOGIQUE_STAGES: SuiviPedagogiqueStageMeta[] = [
  {
    code: 'ACCUEIL_SANS_EXCLUSION',
    ordre: 1,
    titre: '1. Enrôlement & NIM Provisoire',
    description: 'Accueil immédiat sans exigence d\'acte de naissance ou bulletin, génération NIM Provisoire.',
    livrableAttendu: 'Fiche d\'accueil ESU validée par le Directeur'
  },
  {
    code: 'EVALUATION_POSITIONNEMENT',
    ordre: 2,
    titre: '2. Test de Positionnement Acquis',
    description: 'Évaluation diagnostique rapide en lecture, écriture et calcul (langue maternelle & français).',
    livrableAttendu: 'Score de positionnement /100 & classe d\'intégration'
  },
  {
    code: 'AFFECTATION_MODALITE_ADAPTEE',
    ordre: 3,
    titre: '3. Modalité Pédagogique de Crise',
    description: 'Orientation vers SSA-P / Passerelle, Espace Temporaire (ETAPE), Double Flux, Radio ORTN ou Kolibri.',
    livrableAttendu: 'Plan d\'apprentissage adapté & dotation kit scolaire'
  },
  {
    code: 'SUIVI_PSYCHOSOCIAL_CONTINU',
    ordre: 4,
    titre: '4. Tutorat & Soutien Psychosocial',
    description: 'Suivi bimensuel de l\'assiduité, appui psychosocial et référencement MASPFPE / MSP si besoin.',
    livrableAttendu: 'Carnet de continuité & fiche de veille décrochage'
  },
  {
    code: 'VALIDATION_PASSAGE_EXAMS',
    ordre: 5,
    titre: '5. Réintégration / Dérogation Examen',
    description: 'Passage en classe supérieure ordinaire ou validation dérogatoire DEXCO (CFEPD/BEPC/BAC).',
    livrableAttendu: 'Attestation de niveau acquise / PV DEXCO'
  }
];

export interface SuiviPedagogiqueCriseRecord {
  studentId: string;
  etapeActuelle: EtapeSuiviPedagogique;
  niveauRisqueDecrochage: 'CRITIQUE' | 'MODERE' | 'STABLE';
  tauxAssiduiteDernierMoisPct: number;
  planRattrapageActif: string;
  supportLangueNationale: boolean;
  suiviPsychosocialActif: boolean;
  heuresTutoratHebdo: number;
  prochainJalon: string;
  derniereRevueDate: string;
  referentPedagogique: string;
}

const STORAGE_KEY = 'sigea_resilience_pedago_workflow_v1';

const INITIAL_WORKFLOW_MAP: Record<string, Partial<SuiviPedagogiqueCriseRecord>> = {
  'PDI-STU-001': {
    etapeActuelle: 'VALIDATION_PASSAGE_EXAMS',
    niveauRisqueDecrochage: 'MODERE',
    tauxAssiduiteDernierMoisPct: 91,
    planRattrapageActif: 'Remise à niveau Mathématiques & Français 3e en tutorat renforcé pré-BEPC',
    supportLangueNationale: true,
    suiviPsychosocialActif: true,
    heuresTutoratHebdo: 6,
    prochainJalon: 'Validation définitive liste dérogatoire BEPC DEXCO',
    referentPedagogique: 'Mme Hadiza Mahamadou (CP Tillabéri)'
  },
  'PDI-STU-002': {
    etapeActuelle: 'SUIVI_PSYCHOSOCIAL_CONTINU',
    niveauRisqueDecrochage: 'MODERE',
    tauxAssiduiteDernierMoisPct: 86,
    planRattrapageActif: 'Programme accéléré SSA-P / Passerelle bilingue Kanouri-Français vers CM2',
    supportLangueNationale: true,
    suiviPsychosocialActif: true,
    heuresTutoratHebdo: 8,
    prochainJalon: 'Bilan trimestriel lecture-calcul & renouvellement cantine PAM',
    referentPedagogique: 'M. Aboubacar Malam (Directeur ETAPE Sayam)'
  },
  'PDI-STU-003': {
    etapeActuelle: 'AFFECTATION_MODALITE_ADAPTEE',
    niveauRisqueDecrochage: 'CRITIQUE',
    tauxAssiduiteDernierMoisPct: 72,
    planRattrapageActif: 'Kits auto-portants & tablettes solaires Kolibri en zone d\'accueil sécurisée',
    supportLangueNationale: true,
    suiviPsychosocialActif: true,
    heuresTutoratHebdo: 5,
    prochainJalon: 'Évaluation de positionnement mi-parcours + suivi sanitaire CSI',
    referentPedagogique: 'M. Ibrahim Moussa (ICEP Abala)'
  },
  'PDI-STU-004': {
    etapeActuelle: 'VALIDATION_PASSAGE_EXAMS',
    niveauRisqueDecrochage: 'STABLE',
    tauxAssiduiteDernierMoisPct: 95,
    planRattrapageActif: 'Préparation BAC Série D en double flux & annales numériques',
    supportLangueNationale: false,
    suiviPsychosocialActif: false,
    heuresTutoratHebdo: 4,
    prochainJalon: 'Dépôt fiche orientation MESRIT / ANAB',
    referentPedagogique: 'M. Oumarou Garba (Proviseur)'
  },
  'PDI-STU-005': {
    etapeActuelle: 'EVALUATION_POSITIONNEMENT',
    niveauRisqueDecrochage: 'CRITIQUE',
    tauxAssiduiteDernierMoisPct: 68,
    planRattrapageActif: 'Accueil préscolaire / éveil & nutrition scolaire renforcée sans pièce d\'état civil',
    supportLangueNationale: true,
    suiviPsychosocialActif: true,
    heuresTutoratHebdo: 6,
    prochainJalon: 'Signalement MASPFPE pour enregistrement état civil mobile',
    referentPedagogique: 'Mme Fati Issoufou (Animatrice Préscolaire)'
  },
  'PDI-STU-006': {
    etapeActuelle: 'SUIVI_PSYCHOSOCIAL_CONTINU',
    niveauRisqueDecrochage: 'MODERE',
    tauxAssiduiteDernierMoisPct: 84,
    planRattrapageActif: 'Passerelle AENF pré-professionnelle & alphabétisation fonctionnelle Hausa',
    supportLangueNationale: true,
    suiviPsychosocialActif: true,
    heuresTutoratHebdo: 7,
    prochainJalon: 'Orientation Atelier CFP / MEFTP',
    referentPedagogique: 'M. Sani Lawali (Encadreur AENF Maradi)'
  }
};

function emitWorkflowUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sigea:resilience_workflow_updated'));
  }
}

export const ResilienceWorkflowService = {
  buildDefaultRecord(student: RefugeePdiStudentRecord): SuiviPedagogiqueCriseRecord {
    const preset = INITIAL_WORKFLOW_MAP[student.id];
    const fallbackStage: EtapeSuiviPedagogique =
      student.derogationExamenValidee
        ? 'VALIDATION_PASSAGE_EXAMS'
        : student.scoreTestPositionnement >= 60
        ? 'SUIVI_PSYCHOSOCIAL_CONTINU'
        : student.scoreTestPositionnement > 0
        ? 'AFFECTATION_MODALITE_ADAPTEE'
        : 'ACCUEIL_SANS_EXCLUSION';

    return {
      studentId: student.id,
      etapeActuelle: preset?.etapeActuelle || fallbackStage,
      niveauRisqueDecrochage:
        preset?.niveauRisqueDecrochage ||
        (student.besoinSoutienPsychosocial && student.scoreTestPositionnement < 55
          ? 'CRITIQUE'
          : student.besoinSoutienPsychosocial
          ? 'MODERE'
          : 'STABLE'),
      tauxAssiduiteDernierMoisPct:
        preset?.tauxAssiduiteDernierMoisPct ??
        (student.scoreTestPositionnement >= 65 ? 90 : 78),
      planRattrapageActif:
        preset?.planRattrapageActif ||
        `Parcours adapté (${student.modaliteApprentissage}) · ${student.observationsPedagogiques}`,
      supportLangueNationale: preset?.supportLangueNationale ?? true,
      suiviPsychosocialActif:
        preset?.suiviPsychosocialActif ?? student.besoinSoutienPsychosocial,
      heuresTutoratHebdo: preset?.heuresTutoratHebdo ?? 5,
      prochainJalon:
        preset?.prochainJalon ||
        'Revue mensuelle équipe pédagogique & ICEP de secteur',
      derniereRevueDate:
        preset?.derniereRevueDate || student.dateInscription || '2026-09-25',
      referentPedagogique:
        preset?.referentPedagogique || `Conseiller Pédagogique ${student.communeAccueil}`
    };
  },

  getWorkflowMap(): Record<string, SuiviPedagogiqueCriseRecord> {
    const students = EsuReferralStorageService.getPdiStudents();
    let stored: Record<string, SuiviPedagogiqueCriseRecord> = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch {
      stored = {};
    }

    const merged: Record<string, SuiviPedagogiqueCriseRecord> = {};
    for (const s of students) {
      merged[s.id] = stored[s.id] || this.buildDefaultRecord(s);
    }
    return merged;
  },

  saveWorkflowMap(map: Record<string, SuiviPedagogiqueCriseRecord>) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
    emitWorkflowUpdate();
  },

  advanceStage(
    studentId: string,
    actor: SIGEAUser,
    overrides?: Partial<SuiviPedagogiqueCriseRecord> & {
      newModalite?: ModaliteContinuite;
      newScore?: number;
      newClasse?: string;
    }
  ): Record<string, SuiviPedagogiqueCriseRecord> {
    const map = this.getWorkflowMap();
    const current = map[studentId];
    if (!current) return map;

    const currentOrder =
      WORKFLOW_PEDAGOGIQUE_STAGES.find(st => st.code === current.etapeActuelle)?.ordre || 1;
    const nextStageMeta =
      WORKFLOW_PEDAGOGIQUE_STAGES.find(st => st.ordre === Math.min(5, currentOrder + 1)) ||
      WORKFLOW_PEDAGOGIQUE_STAGES[WORKFLOW_PEDAGOGIQUE_STAGES.length - 1];

    const updated: SuiviPedagogiqueCriseRecord = {
      ...current,
      ...overrides,
      etapeActuelle: overrides?.etapeActuelle || nextStageMeta.code,
      derniereRevueDate: new Date().toISOString().split('T')[0],
      referentPedagogique:
        overrides?.referentPedagogique || `${actor.prenom} ${actor.nom} (${actor.roleLibelle})`
    };

    const nextMap = { ...map, [studentId]: updated };
    this.saveWorkflowMap(nextMap);

    if (overrides?.newModalite || overrides?.newScore !== undefined || overrides?.newClasse) {
      const students = EsuReferralStorageService.getPdiStudents();
      const targetStudent = students.find(s => s.id === studentId);
      if (targetStudent) {
        EsuReferralStorageService.updatePdiPlacement(
          studentId,
          {
            classeAffectee: overrides.newClasse || targetStudent.classeAffectee,
            modaliteApprentissage: overrides.newModalite || targetStudent.modaliteApprentissage,
            scoreTestPositionnement:
              overrides.newScore !== undefined ? overrides.newScore : targetStudent.scoreTestPositionnement
          },
          actor
        );
      }
    }

    AuditLogger.log({
      login: actor.login,
      role: actor.role,
      action: 'WORKFLOW_PEDAGOGIQUE_CRISE_MAJ',
      entite: 'RESILIENCE_WORKFLOW',
      entiteId: studentId,
      donneesApres: JSON.stringify({
        etape: updated.etapeActuelle,
        risque: updated.niveauRisqueDecrochage,
        assiduite: updated.tauxAssiduiteDernierMoisPct
      })
    }).catch(() => {});

    return nextMap;
  },

  updateRecord(
    studentId: string,
    patch: Partial<SuiviPedagogiqueCriseRecord>,
    actor: SIGEAUser
  ): Record<string, SuiviPedagogiqueCriseRecord> {
    const map = this.getWorkflowMap();
    const current = map[studentId];
    if (!current) return map;

    const nextMap: Record<string, SuiviPedagogiqueCriseRecord> = {
      ...map,
      [studentId]: {
        ...current,
        ...patch,
        derniereRevueDate: new Date().toISOString().split('T')[0]
      }
    };
    this.saveWorkflowMap(nextMap);

    AuditLogger.log({
      login: actor.login,
      role: actor.role,
      action: 'ACTUALISATION_PLAN_PEDAGO_CRISE',
      entite: 'RESILIENCE_WORKFLOW',
      entiteId: studentId,
      donneesApres: JSON.stringify(patch)
    }).catch(() => {});

    return nextMap;
  }
};
