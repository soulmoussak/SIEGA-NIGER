/**
 * SIGEA-MEN Niger — Service Partagé des Examens Nationaux & Concours (Direction DEC/OS)
 * Centralise les sessions (BAC, BEPC, CEP/CFEPD), les candidats et les jurys
 * dans la base centrale partagée afin d'alimenter en direct ModuleExamens et CAMOS Primature.
 */

import { AuditLogger } from './auditLogger';
import { CamosCentralDbService } from './camosCentralDbService';

export interface ExamenSessionRecord {
  code: string;
  nom: string;
  cycle: string;
  candidatsInscrits: number;
  centresExamens: number;
  tauxAdmissibilitePct: number;
  tauxAdmissibilite: string;
  statut: 'DELIBERATIONS_TERMINEES' | 'RESULTATS_PUBLIES' | 'EN_COURS';
  dateEpreuve: string;
  baseLegale: string;
}

export interface ExamenCandidatRecord {
  numTable: string;
  examenCode: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
  dateNais: string;
  centre: string;
  serie: string;
  moyenne: string;
  decision: 'ADMIS' | 'ORAL_CONTROLE' | 'AJOURNE';
  mention: string;
  qrToken: string;
}

export interface ExamenJuryRecord {
  id: string;
  examenCode: string;
  centre: string;
  president: string;
  vicePresident: string;
  surveillantsAffectes: number;
  correcteursAffectes: number;
  salles: number;
  statutJury: 'PV_CLOTURE_VALIDE' | 'EN_DELIBERATION' | 'CONSTITUE';
}

const KEY_SESSIONS = 'sigea_examens_sessions_v1';
const KEY_CANDIDATS = 'sigea_examens_candidats_v1';
const KEY_JURYS = 'sigea_examens_jurys_v1';

const INITIAL_SESSIONS: ExamenSessionRecord[] = [
  {
    code: 'BAC-2026',
    nom: 'Baccalauréat National Session 2026',
    cycle: 'Secondaire (Lycée)',
    candidatsInscrits: 84500,
    centresExamens: 215,
    tauxAdmissibilitePct: 51.4,
    tauxAdmissibilite: '51.4%',
    statut: 'DELIBERATIONS_TERMINEES',
    dateEpreuve: 'Du 15 au 20 Juin 2026',
    baseLegale: 'Arrêté n°0116/MEN/SG/DL (Direction DEC/OS)'
  },
  {
    code: 'BEPC-2026',
    nom: "Brevet d'Études du Premier Cycle (BEPC)",
    cycle: 'Moyen (Collège / CEG)',
    candidatsInscrits: 142000,
    centresExamens: 480,
    tauxAdmissibilitePct: 48.9,
    tauxAdmissibilite: '48.9%',
    statut: 'DELIBERATIONS_TERMINEES',
    dateEpreuve: 'Du 02 au 06 Juin 2026',
    baseLegale: 'Arrêté n°0116/MEN/SG/DL'
  },
  {
    code: 'CEP-2026',
    nom: "Certificat de Fin d'Études du Premier Degré (CFEPD / CEP)",
    cycle: 'Primaire (CM2)',
    candidatsInscrits: 310000,
    centresExamens: 1250,
    tauxAdmissibilitePct: 62.7,
    tauxAdmissibilite: '62.7%',
    statut: 'RESULTATS_PUBLIES',
    dateEpreuve: 'Du 22 au 25 Mai 2026',
    baseLegale: 'Arrêté n°0116 & 0117/MEN/SG/DL'
  }
];

const INITIAL_CANDIDATS: ExamenCandidatRecord[] = [
  {
    numTable: 'BAC-NIA-00412',
    examenCode: 'BAC-2026',
    nom: 'Oumarou',
    prenom: 'Mahamadou',
    sexe: 'M',
    dateNais: '2008-11-03',
    centre: 'Lycée Kassey Niamey',
    serie: 'Série D (Scientifique)',
    moyenne: '14.85 / 20',
    decision: 'ADMIS',
    mention: 'Bien',
    qrToken: 'NER-BAC-2026-KAS-00412-SHA256'
  },
  {
    numTable: 'BAC-NIA-00413',
    examenCode: 'BAC-2026',
    nom: 'Seydou',
    prenom: 'Hadiza',
    sexe: 'F',
    dateNais: '2008-05-19',
    centre: 'Lycée Kassey Niamey',
    serie: 'Série A4 (Littéraire)',
    moyenne: '12.40 / 20',
    decision: 'ADMIS',
    mention: 'Assez Bien',
    qrToken: 'NER-BAC-2026-KAS-00413-SHA256'
  },
  {
    numTable: 'BAC-NIA-00414',
    examenCode: 'BAC-2026',
    nom: 'Amadou',
    prenom: 'Ibrahim',
    sexe: 'M',
    dateNais: '2007-09-12',
    centre: 'Lycée Kassey Niamey',
    serie: 'Série C (Mathématiques)',
    moyenne: '09.50 / 20',
    decision: 'ORAL_CONTROLE',
    mention: 'Passable',
    qrToken: 'NER-BAC-2026-KAS-00414-SHA256'
  },
  {
    numTable: 'BAC-MAR-01201',
    examenCode: 'BAC-2026',
    nom: 'Dan Baba',
    prenom: 'Amina',
    sexe: 'F',
    dateNais: '2008-02-14',
    centre: 'Lycée Dan Baskoré Maradi',
    serie: 'Série D (Scientifique)',
    moyenne: '15.60 / 20',
    decision: 'ADMIS',
    mention: 'Bien',
    qrToken: 'NER-BAC-2026-MAR-01201-SHA256'
  }
];

const INITIAL_JURYS: ExamenJuryRecord[] = [
  {
    id: 'JURY-01',
    examenCode: 'BAC-2026',
    centre: 'Centre N° 01 - Lycée Kassey Niamey',
    president: 'Dr. Abdoulaye Mounkaila (Enseignant-Chercheur UAM)',
    vicePresident: 'M. Harouna Ide (Inspecteur IESG Niamey)',
    surveillantsAffectes: 36,
    correcteursAffectes: 24,
    salles: 18,
    statutJury: 'PV_CLOTURE_VALIDE'
  },
  {
    id: 'JURY-12',
    examenCode: 'BAC-2026',
    centre: 'Centre N° 12 - Lycée Dan Baskoré Maradi',
    president: 'Dr. Salissou Rabo (Université Dan Dicko Dankoulodo)',
    vicePresident: 'Mme Zeinabou Dan Kande (Inspectrice IESG)',
    surveillantsAffectes: 40,
    correcteursAffectes: 28,
    salles: 20,
    statutJury: 'PV_CLOTURE_VALIDE'
  }
];

export class ExamensDataService {
  static getSessions(): ExamenSessionRecord[] {
    const existing = CamosCentralDbService.readCollection<ExamenSessionRecord[]>(KEY_SESSIONS, []);
    if (existing.length > 0) return existing;
    CamosCentralDbService.writeCollection(KEY_SESSIONS, INITIAL_SESSIONS);
    return INITIAL_SESSIONS;
  }

  static saveSessions(sessions: ExamenSessionRecord[], authorLogin: string): void {
    CamosCentralDbService.writeCollection(KEY_SESSIONS, sessions);
    AuditLogger.log({
      login: authorLogin,
      role: 'ROLE_DIR_DECOS',
      action: 'UPDATE_SESSIONS_EXAMENS',
      entite: 'EXAMENS_DECOS',
      entiteId: `EXA-${Date.now()}`,
      donneesApres: `${sessions.length} sessions d'examens nationaux synchronisées.`
    });
  }

  static getCandidats(): ExamenCandidatRecord[] {
    const existing = CamosCentralDbService.readCollection<ExamenCandidatRecord[]>(KEY_CANDIDATS, []);
    if (existing.length > 0) return existing;
    CamosCentralDbService.writeCollection(KEY_CANDIDATS, INITIAL_CANDIDATS);
    return INITIAL_CANDIDATS;
  }

  static getJurys(): ExamenJuryRecord[] {
    const existing = CamosCentralDbService.readCollection<ExamenJuryRecord[]>(KEY_JURYS, []);
    if (existing.length > 0) return existing;
    CamosCentralDbService.writeCollection(KEY_JURYS, INITIAL_JURYS);
    return INITIAL_JURYS;
  }

  static getAggregatedSummary() {
    const sessions = this.getSessions();
    const candidats = this.getCandidats();
    const jurys = this.getJurys();

    const totalInscrits = sessions.reduce((acc, s) => acc + s.candidatsInscrits, 0);
    const totalCentres = sessions.reduce((acc, s) => acc + s.centresExamens, 0);
    const pondere =
      totalInscrits > 0
        ? sessions.reduce((acc, s) => acc + s.candidatsInscrits * s.tauxAdmissibilitePct, 0) / totalInscrits
        : 0;
    const totalAdmisEstimes = Math.round(
      sessions.reduce((acc, s) => acc + s.candidatsInscrits * (s.tauxAdmissibilitePct / 100), 0)
    );
    const jurysClotures = jurys.filter((j) => j.statutJury === 'PV_CLOTURE_VALIDE').length;
    const candidatsAdmisRegistre = candidats.filter((c) => c.decision === 'ADMIS').length;

    return {
      sessions,
      totalInscrits,
      totalCentres,
      tauxAdmissibilitePonderePct: Number(pondere.toFixed(1)),
      totalAdmisEstimes,
      jurysTotal: jurys.length,
      jurysClotures,
      candidatsRegistreTotal: candidats.length,
      candidatsAdmisRegistre
    };
  }
}
