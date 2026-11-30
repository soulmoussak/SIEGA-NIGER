/**
 * SIGEA-MEN Niger V5.0 - Service de Persistance & Traçabilité WORM pour :
 * 1) Unités Territoriales & Écoles de Villages (F-TERR-30)
 * 2) Crises Multi-Aléas & Urgences Éducatives ESU (F-ESU-30)
 * 3) Scolarisation Élèves Réfugiés & PDI (F-PDI-30)
 * 4) Référencement Interministériel selon Prérogatives (F-REF-30)
 */

import {
  OrganeVillageOperationalRecord,
  CrisisEventRecord,
  RefugeePdiStudentRecord,
  InterministerialReferralRecord,
  StatutReferencement,
  HumanitarianSchoolStatusRecord,
  StatutOperationnelHumanitaire,
  InfrastructureDamageSheetRecord,
  DisplacedTeacherRecord,
  StatutEnseignantDeplace,
  EmergencyKitNeedRecord,
  StatutLivraisonKit,
  INITIAL_ORGANES_VILLAGES,
  INITIAL_CRISIS_EVENTS,
  INITIAL_PDI_REFUGEES,
  INITIAL_INTERMINISTERIAL_REFERRALS,
  INITIAL_HUMANITARIAN_SCHOOLS,
  INITIAL_INFRA_DAMAGE_SHEETS,
  INITIAL_DISPLACED_TEACHERS,
  INITIAL_EMERGENCY_KIT_NEEDS
} from '../data/nigerTerritorialCrisisReferralData';
import { AuditLogger } from './auditLogger';
import { SIGEAUser } from '../types/sigea';

const KEYS = {
  TERRITORIAL: 'SIGEA_TERR_VILLAGES_V5',
  CRISES: 'SIGEA_ESU_CRISES_V5',
  PDI: 'SIGEA_PDI_REFUGEES_V5',
  REFERRALS: 'SIGEA_INTERMIN_REFERRALS_V5',
  HUM_SCHOOLS: 'SIGEA_HUM_SCHOOLS_V5',
  HUM_INFRA: 'SIGEA_HUM_INFRA_V5',
  HUM_TEACHERS: 'SIGEA_HUM_TEACHERS_V5',
  HUM_KITS: 'SIGEA_HUM_KITS_V5'
} as const;

function loadList<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback sur jeu initial
  }
  return fallback;
}

function saveList<T>(key: string, data: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sigea:esu_data_updated', { detail: { key } }));
    }
  } catch {
    // Quota localStorage sécurisé
  }
}

export class EsuReferralStorageService {
  // ---- 1. TERRITORIAL & VILLAGES ----
  static getOrganesVillages(): OrganeVillageOperationalRecord[] {
    return loadList<OrganeVillageOperationalRecord>(KEYS.TERRITORIAL, INITIAL_ORGANES_VILLAGES);
  }

  static addOrganeVillage(record: Omit<OrganeVillageOperationalRecord, 'id'>, user: SIGEAUser): OrganeVillageOperationalRecord {
    const list = this.getOrganesVillages();
    const created: OrganeVillageOperationalRecord = {
      ...record,
      id: `OV-${Date.now().toString(36).toUpperCase()}`
    };
    const next = [created, ...list];
    saveList(KEYS.TERRITORIAL, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'ENREGISTREMENT_FICHE_TERRITORIALE_VILLAGE_30',
      entite: 'ORGANE_ECOLE_VILLAGE',
      entiteId: created.codeUnite,
      baseLegaleConcernee: 'Loi 2002-014 & Décret CGDES / Carte Scolaire MEN',
      donneesApres: JSON.stringify({
        nomEtablissement: created.nomEtablissement,
        commune: created.commune,
        localite: created.nomLocalite,
        elevesTotal: created.elevesTotal,
        elevesPdiRefugies: created.elevesPdiRefugies
      })
    });
    return created;
  }

  // ---- 2. CRISES MULTI-ALÉAS ----
  static getCrises(): CrisisEventRecord[] {
    return loadList<CrisisEventRecord>(KEYS.CRISES, INITIAL_CRISIS_EVENTS);
  }

  static addCrisis(record: Omit<CrisisEventRecord, 'id' | 'codeAlerte'>, user: SIGEAUser): CrisisEventRecord {
    const list = this.getCrises();
    const regPrefix = (record.region || 'NER').slice(0, 3).toUpperCase();
    const created: CrisisEventRecord = {
      ...record,
      id: `CRI-${Date.now().toString(36).toUpperCase()}`,
      codeAlerte: `ESU-${regPrefix}-2026-${String(list.length + 1).padStart(3, '0')}`
    };
    const next = [created, ...list];
    saveList(KEYS.CRISES, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'DECLARATION_CRISE_MULTI_ALEA_ESU_30',
      entite: 'EVENEMENT_CRISE_ESU',
      entiteId: created.codeAlerte,
      baseLegaleConcernee: 'Plan National de Contingence ESU & Protocole Écoles Sûres',
      donneesApres: JSON.stringify({
        alea: created.alea,
        niveauSecurite: created.niveauSecurite,
        commune: created.commune,
        elevesImpactes: created.elevesImpactes
      })
    });
    return created;
  }

  static updateCrisisStatut(id: string, statut: CrisisEventRecord['statut'], user: SIGEAUser): CrisisEventRecord[] {
    const list = this.getCrises();
    const next = list.map(c => (c.id === id ? { ...c, statut } : c));
    saveList(KEYS.CRISES, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'MAJ_STATUT_CRISE_ESU',
      entite: 'EVENEMENT_CRISE_ESU',
      entiteId: id,
      donneesApres: JSON.stringify({ statut })
    });
    return next;
  }

  // ---- 3. RÉFUGIÉS & PDI ----
  static getPdiStudents(): RefugeePdiStudentRecord[] {
    return loadList<RefugeePdiStudentRecord>(KEYS.PDI, INITIAL_PDI_REFUGEES);
  }

  static addPdiStudent(
    record: Omit<RefugeePdiStudentRecord, 'id' | 'nimProvisoire'>,
    user: SIGEAUser
  ): RefugeePdiStudentRecord {
    const list = this.getPdiStudents();
    const seq = String(list.length + 610).padStart(4, '0');
    const created: RefugeePdiStudentRecord = {
      ...record,
      id: `PDI-${Date.now().toString(36).toUpperCase()}`,
      nimProvisoire: `NIM-PDI-2026-${seq}`
    };
    const next = [created, ...list];
    saveList(KEYS.PDI, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'INSCRIPTION_ELEVE_REFUGIE_PDI_30',
      entite: 'ELEVE_REFUGIE_PDI',
      entiteId: created.nimProvisoire,
      baseLegaleConcernee: 'Constitution du Niger & Directive Dérogatoire ESU Sans Acte',
      donneesApres: JSON.stringify({
        nomComplet: created.nomComplet,
        statutMobilite: created.statutMobilite,
        cycleScolaire: created.cycleScolaire,
        classeAffectee: created.classeAffectee
      })
    });
    return created;
  }

  static toggleDerogationExamenPdi(id: string, user: SIGEAUser): RefugeePdiStudentRecord[] {
    const list = this.getPdiStudents();
    const next = list.map(s => (s.id === id ? { ...s, derogationExamenValidee: !s.derogationExamenValidee } : s));
    saveList(KEYS.PDI, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'VALIDATION_DEROGATION_EXAMEN_PDI',
      entite: 'ELEVE_REFUGIE_PDI',
      entiteId: id,
      baseLegaleConcernee: 'Arrêté Dérogatoire DEXCO Sans Acte de Naissance'
    });
    return next;
  }

  static updatePdiPlacement(
    id: string,
    updates: Partial<Pick<RefugeePdiStudentRecord, 'classeAffectee' | 'cycleScolaire' | 'modaliteApprentissage' | 'scoreTestPositionnement'>>,
    user: SIGEAUser
  ): RefugeePdiStudentRecord[] {
    const list = this.getPdiStudents();
    const next = list.map(s => (s.id === id ? { ...s, ...updates } : s));
    saveList(KEYS.PDI, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'REPOSITIONNEMENT_PEDAGOGIQUE_PDI',
      entite: 'ELEVE_REFUGIE_PDI',
      entiteId: id,
      donneesApres: JSON.stringify(updates)
    });
    return next;
  }

  // ---- 4. RÉFÉRENCEMENT INTERMINISTÉRIEL ----
  static getReferrals(): InterministerialReferralRecord[] {
    return loadList<InterministerialReferralRecord>(KEYS.REFERRALS, INITIAL_INTERMINISTERIAL_REFERRALS);
  }

  static addReferral(
    record: Omit<InterministerialReferralRecord, 'id' | 'numeroBordereau' | 'dateCreation'>,
    user: SIGEAUser
  ): InterministerialReferralRecord {
    const list = this.getReferrals();
    const minCode = record.ministereCible.slice(0, 3).toUpperCase();
    const seq = String(list.length + 101).padStart(4, '0');
    const created: InterministerialReferralRecord = {
      ...record,
      id: `REF-${Date.now().toString(36).toUpperCase()}`,
      numeroBordereau: `REF-MEN-${minCode}-2026-${seq}`,
      dateCreation: new Date().toISOString().split('T')[0]
    };
    const next = [created, ...list];
    saveList(KEYS.REFERRALS, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'CREATION_BORDEREAU_REFERENCEMENT_INTERMINISTERIEL_30',
      entite: 'REFERENCEMENT_INTERMINISTERIEL',
      entiteId: created.numeroBordereau,
      baseLegaleConcernee: 'Décret Attribution Ministères & Protocole Passerelles État',
      donneesApres: JSON.stringify({
        ministereCible: created.ministereCible,
        urgence: created.urgence,
        motifPrincipal: created.motifPrincipal
      })
    });
    return created;
  }

  static updateReferralStatus(
    id: string,
    statut: StatutReferencement,
    noteSuivi: string | undefined,
    user: SIGEAUser
  ): InterministerialReferralRecord[] {
    const list = this.getReferrals();
    const today = new Date().toISOString().split('T')[0];
    const next = list.map(r => {
      if (r.id !== id) return r;
      return {
        ...r,
        statut,
        dateTransmission: statut === 'TRANSMIS_MINISTERE' && !r.dateTransmission ? today : r.dateTransmission,
        accuseReceptionRef:
          statut === 'PRIS_EN_CHARGE' && !r.accuseReceptionRef
            ? `ACK-${r.ministereCible.slice(0, 3)}-${Math.floor(100 + Math.random() * 899)}`
            : r.accuseReceptionRef,
        observationsSuivi: noteSuivi ? `${r.observationsSuivi} | [${today}] ${noteSuivi}` : r.observationsSuivi
      };
    });
    saveList(KEYS.REFERRALS, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: `WORKFLOW_REFERENCEMENT_${statut}`,
      entite: 'REFERENCEMENT_INTERMINISTERIEL',
      entiteId: id,
      donneesApres: JSON.stringify({ statut, noteSuivi })
    });
    return next;
  }

  // ---- 5. GESTION DES URGENCES HUMANITAIRES ----
  static getHumanitarianSchools(): HumanitarianSchoolStatusRecord[] {
    return loadList<HumanitarianSchoolStatusRecord>(KEYS.HUM_SCHOOLS, INITIAL_HUMANITARIAN_SCHOOLS);
  }

  static updateHumanitarianSchoolStatus(
    id: string,
    statutOperationnel: StatutOperationnelHumanitaire,
    user: SIGEAUser
  ): HumanitarianSchoolStatusRecord[] {
    const list = this.getHumanitarianSchools();
    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    const next = list.map(s =>
      s.id === id ? { ...s, statutOperationnel, dernierSignalement: stamp } : s
    );
    saveList(KEYS.HUM_SCHOOLS, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'MAJ_STATUT_TEMPS_REEL_ECOLE_SINISTREE',
      entite: 'ECOLE_URGENCE_HUMANITAIRE',
      entiteId: id,
      donneesApres: JSON.stringify({ statutOperationnel, dernierSignalement: stamp })
    });
    return next;
  }

  static addHumanitarianSchool(
    record: Omit<HumanitarianSchoolStatusRecord, 'id' | 'dernierSignalement'>,
    user: SIGEAUser
  ): HumanitarianSchoolStatusRecord {
    const list = this.getHumanitarianSchools();
    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    const created: HumanitarianSchoolStatusRecord = {
      ...record,
      id: `HUM-SCH-${Date.now().toString(36).toUpperCase()}`,
      dernierSignalement: stamp
    };
    const next = [created, ...list];
    saveList(KEYS.HUM_SCHOOLS, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'ENROLEMENT_ECOLE_ZONE_CONFLIT_SINISTREE',
      entite: 'ECOLE_URGENCE_HUMANITAIRE',
      entiteId: created.codeEtablissement,
      donneesApres: JSON.stringify({ nomEtablissement: created.nomEtablissement, aleaActif: created.aleaActif })
    });
    return created;
  }

  static getInfraDamageSheets(): InfrastructureDamageSheetRecord[] {
    return loadList<InfrastructureDamageSheetRecord>(KEYS.HUM_INFRA, INITIAL_INFRA_DAMAGE_SHEETS);
  }

  static addInfraDamageSheet(
    record: Omit<InfrastructureDamageSheetRecord, 'id' | 'numeroFiche'>,
    user: SIGEAUser
  ): InfrastructureDamageSheetRecord {
    const list = this.getInfraDamageSheets();
    const seq = String(list.length + 14).padStart(3, '0');
    const created: InfrastructureDamageSheetRecord = {
      ...record,
      id: `INF-DMG-${Date.now().toString(36).toUpperCase()}`,
      numeroFiche: `HUM-INF-2026-${seq}`
    };
    const next = [created, ...list];
    saveList(KEYS.HUM_INFRA, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'SAISIE_FICHE_INFRASTRUCTURE_SINISTREE',
      entite: 'INFRASTRUCTURE_HUMANITAIRE',
      entiteId: created.numeroFiche,
      baseLegaleConcernee: 'Plan National de Contingence ESU & DIES',
      donneesApres: JSON.stringify({
        nomEtablissement: created.nomEtablissement,
        sallesDurDetruites: created.sallesDurDetruites,
        paillotesBruleesOuDetruites: created.paillotesBruleesOuDetruites,
        tentesEtaNecessaires: created.tentesEtaNecessaires
      })
    });
    return created;
  }

  static getDisplacedTeachers(): DisplacedTeacherRecord[] {
    return loadList<DisplacedTeacherRecord>(KEYS.HUM_TEACHERS, INITIAL_DISPLACED_TEACHERS);
  }

  static addDisplacedTeacher(
    record: Omit<DisplacedTeacherRecord, 'id'>,
    user: SIGEAUser
  ): DisplacedTeacherRecord {
    const list = this.getDisplacedTeachers();
    const created: DisplacedTeacherRecord = {
      ...record,
      id: `ENS-DEP-${Date.now().toString(36).toUpperCase()}`
    };
    const next = [created, ...list];
    saveList(KEYS.HUM_TEACHERS, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'ENREGISTREMENT_ENSEIGNANT_DEPLACE',
      entite: 'ENSEIGNANT_DEPLACE_ESU',
      entiteId: created.matricule,
      baseLegaleConcernee: 'Directives DRH MEN Redéploiement Urgence',
      donneesApres: JSON.stringify({
        nomComplet: created.nomComplet,
        ecoleOrigineFermee: created.ecoleOrigineFermee,
        statut: created.statut
      })
    });
    return created;
  }

  static updateDisplacedTeacherStatus(
    id: string,
    statut: StatutEnseignantDeplace,
    etablissementRedepoiement: string | undefined,
    user: SIGEAUser
  ): DisplacedTeacherRecord[] {
    const list = this.getDisplacedTeachers();
    const next = list.map(t =>
      t.id === id
        ? {
            ...t,
            statut,
            etablissementRedepoiement: etablissementRedepoiement || t.etablissementRedepoiement
          }
        : t
    );
    saveList(KEYS.HUM_TEACHERS, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'MAJ_REDEPLOIEMENT_ENSEIGNANT_DEPLACE',
      entite: 'ENSEIGNANT_DEPLACE_ESU',
      entiteId: id,
      donneesApres: JSON.stringify({ statut, etablissementRedepoiement })
    });
    return next;
  }

  static getEmergencyKitNeeds(): EmergencyKitNeedRecord[] {
    return loadList<EmergencyKitNeedRecord>(KEYS.HUM_KITS, INITIAL_EMERGENCY_KIT_NEEDS);
  }

  static addEmergencyKitNeed(
    record: Omit<EmergencyKitNeedRecord, 'id' | 'numeroDemande'>,
    user: SIGEAUser
  ): EmergencyKitNeedRecord {
    const list = this.getEmergencyKitNeeds();
    const regPrefix = (record.region || 'NER').slice(0, 3).toUpperCase();
    const seq = String(list.length + 42).padStart(3, '0');
    const created: EmergencyKitNeedRecord = {
      ...record,
      id: `KIT-URG-${Date.now().toString(36).toUpperCase()}`,
      numeroDemande: `KIT-${regPrefix}-2026-${seq}`
    };
    const next = [created, ...list];
    saveList(KEYS.HUM_KITS, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'SAISIE_BESOIN_KITS_URGENCE_HUMANITAIRE',
      entite: 'KITS_URGENCE_HUMANITAIRE',
      entiteId: created.numeroDemande,
      donneesApres: JSON.stringify({
        siteOuEtablissement: created.siteOuEtablissement,
        kitsElevesQte: created.kitsElevesQte,
        tentesEta72m2Qte: created.tentesEta72m2Qte,
        priorite: created.priorite
      })
    });
    return created;
  }

  static updateKitDeliveryStatus(
    id: string,
    statutLivraison: StatutLivraisonKit,
    user: SIGEAUser
  ): EmergencyKitNeedRecord[] {
    const list = this.getEmergencyKitNeeds();
    const next = list.map(k => (k.id === id ? { ...k, statutLivraison } : k));
    saveList(KEYS.HUM_KITS, next);
    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: `MAJ_ACHEMINEMENT_KIT_${statutLivraison}`,
      entite: 'KITS_URGENCE_HUMANITAIRE',
      entiteId: id,
      donneesApres: JSON.stringify({ statutLivraison })
    });
    return next;
  }
}

