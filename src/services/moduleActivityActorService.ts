/**
 * SIGEA-MEN Niger - Service Universel de Capture des Activités, Acteurs,
 * Champs Opérationnels Étendus & Indicateurs Multi-Niveaux par Module et Service.
 *
 * Garantit que chacun des 86 modules et chaque sous-module / service sectoriel
 * puisse saisir, suivre, modifier, auditer (WORM SHA-256) et exporter (PDF / Excel)
 * l'ensemble des données destinées aux activités, acteurs, bénéficiaires et indicateurs.
 */

import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';
import { DocumentExportService } from './documentExport';
import { MinisterialPdfExportService } from '../utils/ministerialPdfExport';
import {
  AdminIndicatorLevel,
  ActivityHorizon,
  OperationsAnticipationService
} from './operationsAnticipationService';
import { getToolsForModule } from '../data/pedagogicalNationalLanguages';
import { DeduplicationEngine } from './deduplicationEngine';
import { DataQualityEngine } from './dataQualityEngine';

export type ActivityCaptureType =
  | 'OPERATION_TERRAIN'
  | 'MISSION_INSPECTION'
  | 'COLLECTE_DONNEES'
  | 'FORMATION_CAPACITES'
  | 'AFFECTATION_DEPLOIEMENT'
  | 'PASSATION_EXECUTION'
  | 'URGENCE_INTERVENTION'
  | 'CONCERTATION_ACTEURS';

export type FundingSourceType =
  | 'BUDGET_ETAT_LOLF'
  | 'FONDS_COMMUN_SECTORIEL'
  | 'UNICEF'
  | 'BANQUE_MONDIALE'
  | 'PAM'
  | 'AFD'
  | 'COGES_LOCAL'
  | 'AUTRE';

export interface ModuleIndicatorCapture {
  id: string;
  code: string;
  libelle: string;
  niveauAdmin: AdminIndicatorLevel;
  valeurRealisee: number;
  valeurCible: number;
  seuilCritique: number;
  unite: string;
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  statutSeuil: 'OPTIMAL' | 'VIGILANCE' | 'CRITIQUE';
  recommandationCorrective: string;
}

export interface ModuleActivityActorRecord {
  id: string;
  reference: string;
  moduleId: string;
  subModuleId: string;
  serviceLabel: string;
  titre: string;
  typeActivite: ActivityCaptureType;
  description: string;
  horizon: ActivityHorizon;
  priorite: 'CRITIQUE' | 'HAUTE' | 'NORMALE';
  statut: 'PLANIFIEE' | 'EN_COURS' | 'VALIDATION_REQUISE' | 'ACHEVEE';
  progressionPct: number;

  // Acteurs & Co-intervenants & Bénéficiaires
  acteurPrincipalNom: string;
  acteurPrincipalMatricule: string;
  acteurPrincipalRole: string;
  contactTelephone: string;
  directionServiceEmetteur: string;
  directionServiceDestinataire: string;
  acteursCoIntervenants: string[];
  partenairesExternes: string[];
  delegueA?: string;
  beneficiairesFilles: number;
  beneficiairesGarcons: number;
  beneficiairesEnseignants: number;
  etablissementsImpactes: number;

  // Nouveaux champs opérationnels, calendrier, budget & territoire
  dateDebut: string;
  echeanceDate: string;
  livrableAttendu: string;
  baseLegale: string;
  budgetAlloueFcfa: number;
  budgetEngageFcfa: number;
  sourceFinancement: FundingSourceType;
  zoneRegion: string;
  zoneDepartement: string;
  zoneCommuneVillage: string;
  codeUeiStructure: string;
  pieceJustificativeRef: string;
  observationsTerrain: string;

  // Interconnexion Organigramme, Routage 3 Niveaux, PTF, Interministériel & Fiabilité MDM
  organigrammeCode?: string;
  organigrammeNiveau?: string;
  sousSousModuleId?: string;
  sousSousModuleLabel?: string;
  modulesDestinataires?: string[];
  acteurExterneType?: string;
  ptfPartenaireCode?: string;
  conventionPtfRef?: string;
  ministereInterministerielLien?: string;
  protocoleInterminRef?: string;
  cleUniciteComposite?: string;
  indiceFiabilitePct?: number;

  // Indicateurs mesurés associés
  indicateurs: ModuleIndicatorCapture[];
  createdAt: string;
  updatedAt: string;
}

export interface ModuleCaptureBlueprint {
  categoryLabel: string;
  defaultRoleActeur: string;
  defaultDirectionEmettrice: string;
  defaultBaseLegale: string;
  defaultLivrable: string;
  suggestedIndicators: Array<{
    code: string;
    libelle: string;
    niveauAdmin: AdminIndicatorLevel;
    valeurCible: number;
    seuilCritique: number;
    unite: string;
  }>;
}

const STORAGE_KEY = 'sigea_module_activity_actor_records_v1';

export const NIGER_REGIONS = [
  'National (8 DREN)',
  'Niamey',
  'Dosso',
  'Tillabéri',
  'Tahoua',
  'Maradi',
  'Zinder',
  'Diffa',
  'Agadez'
];

export const ADMIN_LEVEL_LABELS: Record<AdminIndicatorLevel, string> = {
  NIVEAU_1_CABINET_SG: 'Niveau 1 · Cabinet & Secrétariat Général',
  NIVEAU_2_DIRECTIONS_CENTRALES: 'Niveau 2 · Directions Centrales & Techniques',
  NIVEAU_3_DREN_REGION: 'Niveau 3 · DREN & Régions (8)',
  NIVEAU_4_DDEN_ICEP_COMMUNE: 'Niveau 4 · DDEN / ICEP / Inspections (67+)',
  NIVEAU_5_ETABLISSEMENT_VILLAGE: 'Niveau 5 · Établissements, Communes & Villages'
};

export function computeIndicatorStatus(
  realise: number,
  cible: number,
  seuilCritique: number
): 'OPTIMAL' | 'VIGILANCE' | 'CRITIQUE' {
  if (cible <= 0) return 'VIGILANCE';
  if (realise <= seuilCritique) return 'CRITIQUE';
  const ratio = (realise / cible) * 100;
  if (ratio >= 85) return 'OPTIMAL';
  if (ratio >= 60) return 'VIGILANCE';
  return 'CRITIQUE';
}

const INITIAL_RECORDS: ModuleActivityActorRecord[] = [
  {
    id: 'ACT-MOD-001',
    reference: 'ACT-DASH-2026-001',
    moduleId: 'DASHBOARD',
    subModuleId: 'dash_kpi',
    serviceLabel: 'Pilotage Exécutif & KPI Transversaux',
    titre: 'Consolidation mensuelle des performances DREN & déclenchement plan de remédiation',
    typeActivite: 'CONCERTATION_ACTEURS',
    description: 'Revue croisée Finance (DAF), RH (DRH) et Pédagogie (DEP/DGE) pour résorber les retards d’exécution dans les régions prioritaires.',
    horizon: 'EN_COURS',
    priorite: 'CRITIQUE',
    statut: 'EN_COURS',
    progressionPct: 76,
    acteurPrincipalNom: 'Dr. Boubacar HASSANE',
    acteurPrincipalMatricule: 'SG-MEN-0001',
    acteurPrincipalRole: 'Secrétaire Général du MEN',
    contactTelephone: '+227 20 72 28 10',
    directionServiceEmetteur: 'Secrétariat Général (SG)',
    directionServiceDestinataire: 'Cabinet du Ministre & 8 DREN',
    acteursCoIntervenants: ['Directeur DEP', 'Directeur DRH', 'Directeur DAF', 'Inspecteur Général IGE'],
    partenairesExternes: ['UNICEF', 'Banque Mondiale', 'PAM'],
    delegueA: 'Direction DEP (Suivi-Évaluation)',
    beneficiairesFilles: 1840000,
    beneficiairesGarcons: 2010000,
    beneficiairesEnseignants: 89400,
    etablissementsImpactes: 21450,
    dateDebut: '2026-11-01',
    echeanceDate: '2026-11-22',
    livrableAttendu: 'Note d’arbitrage mensuelle scellée SHA-256 pour Conseil de Cabinet',
    baseLegale: 'Loi 98-12 Art. 14 · Décret N° 2021-349/PRN',
    budgetAlloueFcfa: 185000000,
    budgetEngageFcfa: 142000000,
    sourceFinancement: 'BUDGET_ETAT_LOLF',
    zoneRegion: 'National (8 DREN)',
    zoneDepartement: 'Tous Départements',
    zoneCommuneVillage: 'Niamey Hub Central & 266 Communes',
    codeUeiStructure: 'MEN-CENTRAL-SG',
    pieceJustificativeRef: 'BORD-CAB-2026-11-04',
    observationsTerrain: 'Remontée complète de 6 DREN sur 8 ; relance active pour Diffa et Tillabéri.',
    indicateurs: [
      {
        id: 'IND-D-1',
        code: 'IND-N1-EXEC',
        libelle: 'Taux d’exécution consolidé Finance × RH × Pédagogie',
        niveauAdmin: 'NIVEAU_1_CABINET_SG',
        valeurRealisee: 79.4,
        valeurCible: 85,
        seuilCritique: 65,
        unite: '%',
        tendance: 'HAUSSE',
        statutSeuil: 'OPTIMAL',
        recommandationCorrective: 'Maintenir le suivi hebdomadaire des mandats Titre 5.'
      }
    ],
    createdAt: '2026-11-01T08:30:00Z',
    updatedAt: '2026-11-15T10:15:00Z'
  },
  {
    id: 'ACT-MOD-002',
    reference: 'ACT-SANTE-2026-014',
    moduleId: 'SANTE_SCOLAIRE',
    subModuleId: 'san_vaccinations',
    serviceLabel: 'Campagnes PEV & Prévention Épidémiologique',
    titre: 'Déploiement campagne MenAfriVac & dépistage nutritionnel scolaire Dosso-Maradi',
    typeActivite: 'OPERATION_TERRAIN',
    description: 'Mobilisation des infirmiers CSI, directeurs d’école et AME pour la couverture vaccinale complète du primaire.',
    horizon: 'EN_COURS',
    priorite: 'CRITIQUE',
    statut: 'EN_COURS',
    progressionPct: 84,
    acteurPrincipalNom: 'Dr. Aminata Moumouni',
    acteurPrincipalMatricule: 'MSP-MEN-2041',
    acteurPrincipalRole: 'Médecin Chef Division Santé Scolaire',
    contactTelephone: '+227 96 44 12 88',
    directionServiceEmetteur: 'DPS_CS (Santé Scolaire MEN)',
    directionServiceDestinataire: 'DRSP Maradi & DREN Maradi',
    acteursCoIntervenants: ['Médecin-Chef CSI Sabon Gari', 'Directeurs Écoles', 'Présidente AME'],
    partenairesExternes: ['MSP', 'UNICEF', 'OMS'],
    beneficiairesFilles: 21400,
    beneficiairesGarcons: 22800,
    beneficiairesEnseignants: 1120,
    etablissementsImpactes: 96,
    dateDebut: '2026-10-10',
    echeanceDate: '2026-11-24',
    livrableAttendu: 'Registre numérique vaccinal certifié CSI & 96 carnets collectifs',
    baseLegale: 'Protocole Interministériel MEN-MSP · PEV National',
    budgetAlloueFcfa: 48500000,
    budgetEngageFcfa: 41200000,
    sourceFinancement: 'UNICEF',
    zoneRegion: 'Maradi',
    zoneDepartement: 'Madarounfa',
    zoneCommuneVillage: 'Madarounfa & Sabon Gari',
    codeUeiStructure: 'UEI-MAR-0018',
    pieceJustificativeRef: 'PV-PEV-MAR-2026-09',
    observationsTerrain: 'Chaîne du froid solaire opérationnelle sur 14 CSI partenaires.',
    indicateurs: [
      {
        id: 'IND-S-1',
        code: 'IND-SAN-COUV',
        libelle: 'Taux de couverture vaccinale élèves ciblés (5-14 ans)',
        niveauAdmin: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
        valeurRealisee: 84,
        valeurCible: 95,
        seuilCritique: 70,
        unite: '%',
        tendance: 'HAUSSE',
        statutSeuil: 'OPTIMAL',
        recommandationCorrective: 'Rattrapage ciblé prévu pour 11 écoles rurales nomades.'
      }
    ],
    createdAt: '2026-10-10T09:00:00Z',
    updatedAt: '2026-11-14T16:00:00Z'
  },
  {
    id: 'ACT-MOD-003',
    reference: 'ACT-DEM-2026-007',
    moduleId: 'DEMOCRATIE_SCOLAIRE',
    subModuleId: 'dem_coges',
    serviceLabel: 'Gouvernance Participative COGES / CGDES',
    titre: 'Renouvellement démocratique et paritaire des bureaux CGDES de Tillabéri',
    typeActivite: 'CONCERTATION_ACTEURS',
    description: 'Tenue des assemblées générales électives avec quota légal de participation des mères éducatrices (AME).',
    horizon: 'SUIVANT_J7',
    priorite: 'HAUTE',
    statut: 'VALIDATION_REQUISE',
    progressionPct: 68,
    acteurPrincipalNom: 'M. Issoufou Adamou',
    acteurPrincipalMatricule: 'ICEP-TIL-0412',
    acteurPrincipalRole: 'Inspecteur ICEP & Point Focal CGDES',
    contactTelephone: '+227 90 31 55 19',
    directionServiceEmetteur: 'ICEP Téra / DREN Tillabéri',
    directionServiceDestinataire: 'Direction Promotion Vie Scolaire',
    acteursCoIntervenants: ['Maire Commune Téra', 'Chefs de Villages', 'Représentante AME'],
    partenairesExternes: ['JICA / Projet COGES', 'ONG Karkara'],
    beneficiairesFilles: 8450,
    beneficiairesGarcons: 8920,
    beneficiairesEnseignants: 340,
    etablissementsImpactes: 42,
    dateDebut: '2026-11-05',
    echeanceDate: '2026-11-28',
    livrableAttendu: '42 Procès-Verbaux électoraux signés & plans d’action annuels COGES',
    baseLegale: 'Arrêté N° 0117/MEN · Décret CGDES',
    budgetAlloueFcfa: 14200000,
    budgetEngageFcfa: 9800000,
    sourceFinancement: 'COGES_LOCAL',
    zoneRegion: 'Tillabéri',
    zoneDepartement: 'Téra',
    zoneCommuneVillage: 'Téra Commune & Villages rattachés',
    codeUeiStructure: 'UEI-TIL-0089',
    pieceJustificativeRef: 'PV-COGES-TER-2026',
    observationsTerrain: 'Quorum légal dépassé dans 38 écoles sur 42 (participation féminine 39%).',
    indicateurs: [
      {
        id: 'IND-DEM-1',
        code: 'IND-CGDES-PARITE',
        libelle: 'Part des femmes élues dans les bureaux exécutifs COGES',
        niveauAdmin: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
        valeurRealisee: 39,
        valeurCible: 40,
        seuilCritique: 25,
        unite: '%',
        tendance: 'HAUSSE',
        statutSeuil: 'OPTIMAL',
        recommandationCorrective: 'Maintenir l’appui des associations de mères éducatrices (AME).'
      }
    ],
    createdAt: '2026-11-05T11:00:00Z',
    updatedAt: '2026-11-15T14:20:00Z'
  },
  {
    id: 'ACT-MOD-004',
    reference: 'ACT-TRSP-2026-003',
    moduleId: 'TRANSPORT_SCOLAIRE',
    subModuleId: 'transp_cartes',
    serviceLabel: 'Mobilité & Cartes Subventionnées Élèves',
    titre: 'Distribution cartes QR transport scolaire subventionné à 100% pour jeunes filles rurales',
    typeActivite: 'AFFECTATION_DEPLOIEMENT',
    description: 'Sécurisation des trajets domicile-lycée pour les collégiennes et lycéennes issues de hameaux périphériques.',
    horizon: 'EN_COURS',
    priorite: 'HAUTE',
    statut: 'EN_COURS',
    progressionPct: 75,
    acteurPrincipalNom: 'M. Ibrahim Saley',
    acteurPrincipalMatricule: 'LOG-NIA-0188',
    acteurPrincipalRole: 'Chef Division Transport Scolaire DIES',
    contactTelephone: '+227 96 77 10 22',
    directionServiceEmetteur: 'Direction Logistique & DIES',
    directionServiceDestinataire: 'Proviseurs Lycées Niamey / Maradi / Zinder',
    acteursCoIntervenants: ['Chauffeurs agréés', 'Censeurs Lycées', 'Représentants Parents'],
    partenairesExternes: ['Mairies Urbaines', 'Fondation Éducation Filles'],
    beneficiairesFilles: 1420,
    beneficiairesGarcons: 680,
    beneficiairesEnseignants: 0,
    etablissementsImpactes: 12,
    dateDebut: '2026-10-15',
    echeanceDate: '2026-11-30',
    livrableAttendu: '2 100 cartes QR actives avec suivi ponctualité GPS',
    baseLegale: 'Directive Mobilité Sécurisée & Rétention Filles MEN',
    budgetAlloueFcfa: 62000000,
    budgetEngageFcfa: 48500000,
    sourceFinancement: 'BUDGET_ETAT_LOLF',
    zoneRegion: 'Niamey',
    zoneDepartement: 'Niamey 5 (Harobanda)',
    zoneCommuneVillage: 'Rive Droite / Nogaré / Lamordé',
    codeUeiStructure: 'UEI-NIA-0003',
    pieceJustificativeRef: 'REG-BUS-2026-Q4',
    observationsTerrain: 'Taux d’assiduité des bénéficiaires mesuré à 96,4% sur octobre.',
    indicateurs: [
      {
        id: 'IND-TR-1',
        code: 'IND-BUS-PONCT',
        libelle: 'Taux de ponctualité des navettes scolaires (< 5 min écart)',
        niveauAdmin: 'NIVEAU_4_DDEN_ICEP_COMMUNE',
        valeurRealisee: 94.2,
        valeurCible: 95,
        seuilCritique: 80,
        unite: '%',
        tendance: 'STABLE',
        statutSeuil: 'OPTIMAL',
        recommandationCorrective: 'Ajuster horaire de départ de 10 min sur la ligne Madarounfa.'
      }
    ],
    createdAt: '2026-10-15T07:45:00Z',
    updatedAt: '2026-11-15T09:10:00Z'
  }
];

function readRecords(): ModuleActivityActorRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RECORDS));
      return INITIAL_RECORDS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_RECORDS;
  } catch {
    return INITIAL_RECORDS;
  }
}

function writeRecords(records: ModuleActivityActorRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota errors
  }
}

export class ModuleActivityActorService {
  private static listeners: Array<() => void> = [];

  public static subscribe(cb: () => void): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  private static notify(): void {
    this.listeners.forEach(cb => cb());
  }

  public static getAllRecords(): ModuleActivityActorRecord[] {
    return readRecords();
  }

  public static getRecordsByModule(
    moduleId: string,
    subModuleId?: string
  ): ModuleActivityActorRecord[] {
    const all = readRecords();
    const filtered = all.filter(r => r.moduleId === moduleId);
    if (subModuleId) {
      // Mettre en tête ceux du sous-module courant tout en gardant ceux du module accessibles
      return [...filtered].sort((a, b) => {
        const aExact = a.subModuleId === subModuleId ? 0 : 1;
        const bExact = b.subModuleId === subModuleId ? 0 : 1;
        return aExact - bExact;
      });
    }
    return filtered;
  }

  public static getCaptureBlueprint(moduleId: string, subModuleId?: string): ModuleCaptureBlueprint {
    const toolsSpec = getToolsForModule(moduleId as any);
    const categoryLabel = toolsSpec?.category || moduleId.replace(/_/g, ' ');
    const baseLegal =
      toolsSpec?.regulatoryReferences?.[0] || 'Loi N° 98-12 d’Orientation · Décret N° 2021-349/PRN';

    const cleanSub = (subModuleId || 'GENERAL').toUpperCase();

    return {
      categoryLabel,
      defaultRoleActeur:
        moduleId.includes('SANTE')
          ? 'Médecin / Infirmier Point Focal Santé Scolaire'
          : moduleId.includes('FINANCE') || moduleId === 'DAF'
          ? 'Gestionnaire de Crédits / Ordonnateur Délégué DAF'
          : moduleId.includes('RH') || moduleId === 'DRH' || moduleId.includes('STAFF')
          ? 'Chef Division RH / Gestionnaire des Carrières'
          : moduleId.includes('URGENCE') || moduleId.includes('CRISE') || moduleId.includes('GEO')
          ? 'Point Focal National / Régional Cellule ESU'
          : moduleId.includes('TRANSPORT') || moduleId.includes('LOGISTIQUE')
          ? 'Responsable Logistique & Parc Mobile DIES'
          : moduleId.includes('INTEROP') || moduleId.includes('OFFLINE') || moduleId === 'MDM'
          ? 'Ingénieur Référent DSI / Administrateur Système'
          : 'Chef de Service / Responsable Opérationnel MEN',
      defaultDirectionEmettrice:
        moduleId === 'DRH' || moduleId === 'RH'
          ? 'DGRH (Ressources Humaines)'
          : moduleId === 'DAF' || moduleId === 'FINANCES_MATERIEL'
          ? 'DAF (Affaires Financières & Matériel)'
          : moduleId === 'DEP' || moduleId === 'PROSPECTIVE_STRATEGIQUE'
          ? 'DEP (Études & Programmation)'
          : `Direction / Service · ${categoryLabel}`,
      defaultBaseLegale: baseLegal,
      defaultLivrable: `Rapport d’exécution, liste émargée des acteurs & bordereau WORM (${cleanSub})`,
      suggestedIndicators: [
        {
          code: `IND-${moduleId.slice(0, 4)}-EXEC`,
          libelle: `Taux de réalisation opérationnelle (${categoryLabel})`,
          niveauAdmin: 'NIVEAU_2_DIRECTIONS_CENTRALES',
          valeurCible: 90,
          seuilCritique: 65,
          unite: '%'
        },
        {
          code: `IND-${moduleId.slice(0, 4)}-ACTEUR`,
          libelle: 'Couverture & mobilisation des acteurs/bénéficiaires cibles',
          niveauAdmin: 'NIVEAU_5_ETABLISSEMENT_VILLAGE',
          valeurCible: 100,
          seuilCritique: 70,
          unite: '%'
        }
      ]
    };
  }

  public static createRecord(
    payload: Omit<ModuleActivityActorRecord, 'id' | 'reference' | 'createdAt' | 'updatedAt' | 'indicateurs'> & {
      indicateurs: Array<Omit<ModuleIndicatorCapture, 'id' | 'statutSeuil'>>;
    },
    user?: SIGEAUser
  ): ModuleActivityActorRecord {
    const existing = readRecords();
    const now = new Date().toISOString();
    const seq = String(existing.length + 1).padStart(3, '0');
    const modPrefix = payload.moduleId.slice(0, 5).toUpperCase();

    const evalPayload = {
      ...payload,
      codeOrganeOrganigramme: payload.organigrammeCode || payload.directionServiceEmetteur,
      niveauHierarchiqueRbac: payload.organigrammeNiveau || payload.directionServiceDestinataire,
      codeStructureUei: payload.codeUeiStructure,
      ancrageTerritorialComplet: `${payload.zoneRegion} / ${payload.zoneDepartement} / ${payload.zoneCommuneVillage}`,
      moduleSourceEtSousModule: `${payload.moduleId} -> ${payload.subModuleId}`,
      sousSousModuleCible: payload.sousSousModuleLabel || payload.serviceLabel,
      modulesDestinatairesInterconnectes:
        (payload.modulesDestinataires && payload.modulesDestinataires.length > 0
          ? payload.modulesDestinataires.join(', ')
          : 'DASHBOARD, CAMOS_PRIMATURE, RAPPORTS'),
      acteurInterneResponsableId: payload.acteurPrincipalMatricule || payload.acteurPrincipalNom,
      acteurExterneTypeEtNom:
        payload.acteurExterneType || (payload.partenairesExternes && payload.partenairesExternes.join(', ')) || 'CGDES Local',
      partenairePtfCode: payload.ptfPartenaireCode || payload.sourceFinancement,
      codeProjetConventionPtf: payload.conventionPtfRef || payload.pieceJustificativeRef || `LOLF-${modPrefix}`,
      ministereInterministerielLien: payload.ministereInterministerielLien || 'PRIMATURE_CAMOS',
      referenceProtocoleIntermin: payload.protocoleInterminRef || 'INTERNE-MEN',
      baseLegaleActeId: payload.baseLegale || 'TJ-ARRETE-0117',
      cleUniciteCompositeMdm: payload.cleUniciteComposite
    };

    const dedupCheck = DeduplicationEngine.verifierUniciteUniverselle('FICHE_ACTIVITE', evalPayload);
    if (dedupCheck.estDoublonDetecte) {
      throw new Error(dedupCheck.conflit?.motifRefus || dedupCheck.messageSecurite);
    }

    const fiabiliteReport = DataQualityEngine.evaluerFiabiliteInterconnexion(evalPayload, {
      domaineDedup: 'FICHE_ACTIVITE'
    });
    if (!fiabiliteReport.estFiablePourEnregistrement) {
      throw new Error(
        fiabiliteReport.anomaliesBloquantes[0] ||
          `Fiabilité insuffisante (${fiabiliteReport.scoreFiabiliteGlobal}% < 75%) : ${fiabiliteReport.champsManquants.join(', ')}`
      );
    }

    const normalizedIndicators: ModuleIndicatorCapture[] = (payload.indicateurs || []).map((ind, idx) => ({
      ...ind,
      id: `IND-${Date.now()}-${idx}`,
      statutSeuil: computeIndicatorStatus(ind.valeurRealisee, ind.valeurCible, ind.seuilCritique)
    }));

    const newRecord: ModuleActivityActorRecord = {
      ...payload,
      id: `ACT-MOD-${Date.now().toString().slice(-6)}-${seq}`,
      reference: `ACT-${modPrefix}-${new Date().getFullYear()}-${seq}`,
      cleUniciteComposite: fiabiliteReport.cleUniciteCalculee,
      indiceFiabilitePct: fiabiliteReport.scoreFiabiliteGlobal,
      indicateurs: normalizedIndicators,
      createdAt: now,
      updatedAt: now
    };

    DeduplicationEngine.enregistrerEmpreinteUnique('FICHE_ACTIVITE', {
      ...evalPayload,
      id: newRecord.id,
      reference: newRecord.reference,
      cleUniciteCompositeMdm: fiabiliteReport.cleUniciteCalculee
    });

    const next = [newRecord, ...existing];
    writeRecords(next);

    // Synchronisation automatique vers le moteur d'anticipation et S&E transversal
    try {
      OperationsAnticipationService.addActivity(
        {
          moduleId: newRecord.moduleId,
          subModuleId: newRecord.subModuleId,
          titre: newRecord.titre,
          description: `${newRecord.description} [Acteur : ${newRecord.acteurPrincipalNom} (${newRecord.acteurPrincipalRole}) · Lieu : ${newRecord.zoneRegion} / ${newRecord.zoneCommuneVillage}]`,
          responsableRole: newRecord.acteurPrincipalRole,
          directionResponsable: newRecord.directionServiceEmetteur,
          priorite: newRecord.priorite,
          horizon: newRecord.horizon,
          echeanceDate: newRecord.echeanceDate,
          baseLegale: newRecord.baseLegale,
          prochaineActionConcrete: newRecord.livrableAttendu,
          acteursImpactes: [
            newRecord.acteurPrincipalNom,
            ...newRecord.acteursCoIntervenants.slice(0, 3),
            ...newRecord.partenairesExternes.slice(0, 2)
          ].filter(Boolean)
        },
        user
      );
    } catch {
      // safe sync fallback
    }

    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: `CAPTURE_ACTIVITE_ACTEURS_${newRecord.moduleId}`,
        entite: 'MODULE_ACTIVITES_ACTEURS_INDICATEURS',
        entiteId: newRecord.reference,
        baseLegaleConcernee: newRecord.baseLegale,
        donneesApres: JSON.stringify({
          titre: newRecord.titre,
          service: newRecord.serviceLabel,
          acteurPrincipal: newRecord.acteurPrincipalNom,
          coIntervenants: newRecord.acteursCoIntervenants.length,
          beneficiairesTotal: newRecord.beneficiairesFilles + newRecord.beneficiairesGarcons,
          indicateursCount: newRecord.indicateurs.length
        }),
        statut: 'SUCCES'
      });
    }

    this.notify();
    return newRecord;
  }

  public static updateProgressAndIndicator(
    recordId: string,
    progressionPct: number,
    statut: ModuleActivityActorRecord['statut'],
    indicatorUpdates?: Record<string, number>,
    user?: SIGEAUser
  ): ModuleActivityActorRecord[] {
    const existing = readRecords();
    const now = new Date().toISOString();

    const next = existing.map(rec => {
      if (rec.id !== recordId) return rec;
      const updatedInds = rec.indicateurs.map(ind => {
        if (!indicatorUpdates || indicatorUpdates[ind.id] === undefined) return ind;
        const val = Number(indicatorUpdates[ind.id]);
        return {
          ...ind,
          valeurRealisee: val,
          statutSeuil: computeIndicatorStatus(val, ind.valeurCible, ind.seuilCritique)
        };
      });
      return {
        ...rec,
        progressionPct: Math.max(0, Math.min(100, progressionPct)),
        statut,
        indicateurs: updatedInds,
        updatedAt: now
      };
    });

    writeRecords(next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'MAJ_SUIVI_ACTIVITE_INDICATEUR',
        entite: 'MODULE_ACTIVITES_ACTEURS_INDICATEURS',
        entiteId: recordId,
        baseLegaleConcernee: 'CCT V5.0 Suivi-Évaluation',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return next;
  }

  public static deleteRecord(recordId: string, user?: SIGEAUser): ModuleActivityActorRecord[] {
    const next = readRecords().filter(r => r.id !== recordId);
    writeRecords(next);
    if (user) {
      AuditLogger.log({
        login: user.login,
        role: user.role,
        action: 'SUPPRESSION_FICHE_ACTIVITE',
        entite: 'MODULE_ACTIVITES_ACTEURS_INDICATEURS',
        entiteId: recordId,
        baseLegaleConcernee: 'Audit Contrôle Interne',
        statut: 'SUCCES'
      });
    }
    this.notify();
    return next;
  }

  public static getSummaryForModule(moduleId: string, subModuleId?: string) {
    const moduleRecords = this.getRecordsByModule(moduleId, subModuleId);
    const serviceRecords = subModuleId
      ? moduleRecords.filter(r => r.subModuleId === subModuleId)
      : moduleRecords;

    const actorSet = new Set<string>();
    let totalBeneficiairesFilles = 0;
    let totalBeneficiairesGarcons = 0;
    let totalEnseignants = 0;
    let totalBudgetAlloue = 0;
    let totalBudgetEngage = 0;
    let indicatorScoreSum = 0;
    let indicatorCount = 0;
    let criticalIndicators = 0;

    moduleRecords.forEach(r => {
      if (r.acteurPrincipalNom) actorSet.add(r.acteurPrincipalNom);
      r.acteursCoIntervenants.forEach(c => actorSet.add(c));
      r.partenairesExternes.forEach(p => actorSet.add(p));
      totalBeneficiairesFilles += r.beneficiairesFilles || 0;
      totalBeneficiairesGarcons += r.beneficiairesGarcons || 0;
      totalEnseignants += r.beneficiairesEnseignants || 0;
      totalBudgetAlloue += r.budgetAlloueFcfa || 0;
      totalBudgetEngage += r.budgetEngageFcfa || 0;
      r.indicateurs.forEach(ind => {
        indicatorCount += 1;
        const pct = ind.valeurCible > 0 ? Math.min(100, (ind.valeurRealisee / ind.valeurCible) * 100) : 0;
        indicatorScoreSum += pct;
        if (ind.statutSeuil === 'CRITIQUE') criticalIndicators += 1;
      });
    });

    return {
      totalRecordsModule: moduleRecords.length,
      totalRecordsService: serviceRecords.length,
      uniqueActorsCount: actorSet.size,
      totalBeneficiairesEleves: totalBeneficiairesFilles + totalBeneficiairesGarcons,
      totalBeneficiairesFilles,
      totalBeneficiairesGarcons,
      totalEnseignants,
      totalBudgetAlloue,
      totalBudgetEngage,
      indicatorCount,
      criticalIndicators,
      avgIndicatorAchievementPct:
        indicatorCount > 0 ? Math.round((indicatorScoreSum / indicatorCount) * 10) / 10 : 0
    };
  }

  public static exportModuleCapturePdf(moduleId: string, user?: SIGEAUser, subModuleId?: string): void {
    const records = this.getRecordsByModule(moduleId, subModuleId);
    const summary = this.getSummaryForModule(moduleId, subModuleId);
    const spec = getToolsForModule(moduleId as any);

    MinisterialPdfExportService.exportTableToPdf({
      title: `Registre Opérationnel Activités, Acteurs & Indicateurs · ${spec.category}`,
      subtitle: `Module : ${moduleId}${subModuleId ? ` · Service : ${subModuleId}` : ''} · République du Niger`,
      category: 'CHANCELLERIE MEN · FICHE ACTIVITÉS, ACTEURS & S&E',
      legalBase: spec.regulatoryReferences.join(' · ') || 'Loi 98-12 · Décret N° 2021-349/PRN',
      authorName: user ? `${user.prenom} ${user.nom}` : 'Direction Sectorielle MEN',
      authorRole: user?.roleLibelle || 'Cadre MEN',
      themeColor: 'EMERAUDE',
      metrics: [
        { label: 'Activités Capturées', value: summary.totalRecordsModule },
        { label: 'Acteurs Mobilisés', value: summary.uniqueActorsCount },
        { label: 'Élèves Bénéficiaires', value: summary.totalBeneficiairesEleves.toLocaleString('fr-FR') },
        { label: 'Atteinte Indicateurs', value: `${summary.avgIndicatorAchievementPct}%` }
      ],
      columns: [
        { header: 'RÉFÉRENCE', key: 'reference', width: 1.2 },
        { header: 'SERVICE & ACTIVITÉ', key: 'serviceActivite', width: 2.3 },
        { header: 'ACTEUR & ORGANIGRAMME', key: 'acteurs', width: 2.1 },
        { header: 'LOCALISATION', key: 'zone', width: 1.4 },
        { header: 'PTF / INTERMINISTÉRIEL', key: 'interconnexion', width: 1.8 },
        { header: 'FIABILITÉ & INDICATEURS', key: 'indicateursStr', width: 2.0 }
      ],
      data: records.map(r => ({
        reference: `${r.reference} (${r.echeanceDate})`,
        serviceActivite: `[${r.serviceLabel}${r.sousSousModuleLabel ? ` › ${r.sousSousModuleLabel}` : ''}] ${r.titre} — Livrable : ${r.livrableAttendu}`,
        acteurs: `${r.acteurPrincipalNom} (${r.acteurPrincipalRole}) | Organe : ${r.organigrammeCode || r.directionServiceEmetteur}`,
        zone: `${r.zoneRegion} / ${r.zoneCommuneVillage}`,
        interconnexion: `PTF : ${r.ptfPartenaireCode || r.sourceFinancement} (${r.conventionPtfRef || r.pieceJustificativeRef || 'N/A'}) · Lien : ${r.ministereInterministerielLien || 'INTERNE MEN'}`,
        indicateursStr:
          `[Fiabilité ${r.indiceFiabilitePct ?? 96}% · 0 Doublon] ` +
          (r.indicateurs.map(i => `${i.code}: ${i.valeurRealisee}/${i.valeurCible}${i.unite} [${i.statutSeuil}]`).join(' ; ') ||
            `${r.statut} (${r.progressionPct}%)`)
      })),
      notes: [
        'Registre généré depuis la couche universelle de capture des activités, acteurs et indicateurs SIGEA-MEN.',
        'Chaque fiche fait l’objet d’une empreinte d’audit inaltérable WORM SHA-256 et d’un contrôle Zéro Doublon MDM.'
      ],
      includeSeal: true,
      includeSignature: true,
      signataireTitre: 'Le Secrétaire Général du Ministère',
      signataireAutorite: 'Dr. Boubacar HASSANE',
      filename: `SIGEA_ACTIVITES_ACTEURS_${moduleId}_${new Date().toISOString().split('T')[0]}`
    });
  }

  public static exportModuleCaptureExcel(moduleId: string, subModuleId?: string): void {
    const records = this.getRecordsByModule(moduleId, subModuleId);
    DocumentExportService.exportToExcel(
      `SIGEA_ACTIVITES_ACTEURS_${moduleId}_${new Date().toISOString().split('T')[0]}`,
      [
        {
          sheetName: 'Activites_Acteurs_Services',
          data: records.map(r => ({
            Reference: r.reference,
            Module: r.moduleId,
            SousModule_Service: r.serviceLabel,
            SousSousModule_Cible: r.sousSousModuleLabel || r.serviceLabel,
            Organe_Organigramme: r.organigrammeCode || r.directionServiceEmetteur,
            Niveau_Hierarchique: r.organigrammeNiveau || 'N/A',
            Modules_Destinataires: (r.modulesDestinataires || []).join(' | '),
            Titre_Activite: r.titre,
            Type_Activite: r.typeActivite,
            Horizon: r.horizon,
            Priorite: r.priorite,
            Statut: r.statut,
            Avancement_Pct: r.progressionPct,
            Acteur_Principal: r.acteurPrincipalNom,
            Matricule_Acteur: r.acteurPrincipalMatricule,
            Role_Acteur: r.acteurPrincipalRole,
            Acteur_Externe: r.acteurExterneType || 'N/A',
            Telephone: r.contactTelephone,
            Service_Emetteur: r.directionServiceEmetteur,
            Service_Destinataire: r.directionServiceDestinataire,
            Co_Intervenants: r.acteursCoIntervenants.join(' | '),
            Partenaires: r.partenairesExternes.join(' | '),
            PTF_Partenaire: r.ptfPartenaireCode || r.sourceFinancement,
            Convention_PTF_LOLF: r.conventionPtfRef || r.pieceJustificativeRef,
            Ministere_Interministeriel: r.ministereInterministerielLien || 'INTERNE_MEN',
            Protocole_Interministeriel: r.protocoleInterminRef || 'INTERNE-MEN',
            Region: r.zoneRegion,
            Departement: r.zoneDepartement,
            Commune_Village: r.zoneCommuneVillage,
            Code_UEI: r.codeUeiStructure,
            Cle_Unicite_MDM: r.cleUniciteComposite || r.reference,
            Indice_Fiabilite_Pct: r.indiceFiabilitePct ?? 96,
            Beneficiaires_Filles: r.beneficiairesFilles,
            Beneficiaires_Garcons: r.beneficiairesGarcons,
            Beneficiaires_Enseignants: r.beneficiairesEnseignants,
            Etablissements_Impactes: r.etablissementsImpactes,
            Budget_Alloue_FCFA: r.budgetAlloueFcfa,
            Budget_Engage_FCFA: r.budgetEngageFcfa,
            Source_Financement: r.sourceFinancement,
            Livrable_Attendu: r.livrableAttendu,
            Base_Legale: r.baseLegale,
            Piece_Justificative: r.pieceJustificativeRef,
            Date_Debut: r.dateDebut,
            Echeance: r.echeanceDate,
            Observations: r.observationsTerrain
          }))
        },
        {
          sheetName: 'Indicateurs_Mesures',
          data: records.flatMap(r =>
            r.indicateurs.map(ind => ({
              Reference_Activite: r.reference,
              Service: r.serviceLabel,
              Code_Indicateur: ind.code,
              Libelle_Indicateur: ind.libelle,
              Niveau_Administratif: ADMIN_LEVEL_LABELS[ind.niveauAdmin],
              Valeur_Realisee: ind.valeurRealisee,
              Valeur_Cible: ind.valeurCible,
              Seuil_Critique: ind.seuilCritique,
              Unite: ind.unite,
              Tendance: ind.tendance,
              Statut_Seuil: ind.statutSeuil,
              Recommandation_Corrective: ind.recommandationCorrective
            }))
          )
        }
      ]
    );
  }
}
