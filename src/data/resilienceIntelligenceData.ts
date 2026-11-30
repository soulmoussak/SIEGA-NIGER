/**
 * SIGEA-MEN Niger V5.0 - Référentiel de Résilience Scolaire Communale
 * & Veille / Intelligence Scolaire (Zones de Conflits, PDI, Incidents Sécuritaires, Établissements Vulnérables)
 */

import { ZoneSecuriteNiveau } from './nigerTerritorialCrisisReferralData';

export type NigerRegion =
  | 'Agadez'
  | 'Diffa'
  | 'Dosso'
  | 'Maradi'
  | 'Niamey'
  | 'Tahoua'
  | 'Tillabéri'
  | 'Zinder';

export type ModaliteContinuiteBadge =
  | 'ETA'
  | 'DOUBLE_FLUX'
  | 'RADIO_ORTN'
  | 'KOLIBRI_OFFLINE'
  | 'ECOLE_HOTE';

export interface CommuneResilienceKpi {
  codeCommune: string;
  commune: string;
  departement: string;
  region: NigerRegion;
  dren: string;
  latitude: number;
  longitude: number;
  niveauZone: ZoneSecuriteNiveau;
  enfantsRefugiesScolarisables: number;
  enfantsRefugiesScolarises: number;
  tauxScolarisationRefugiesPct: number;
  elevesPdi: number;
  elevesZoneCriseTotal: number;
  personnelActifCrise: number;
  enseignantsVolontairesEta: number;
  ratioPersonnelEleves: number;
  joursInterruptionTrimestre: number;
  tauxContinuitePedagogiquePct: number;
  modalitesContinuite: ModaliteContinuiteBadge[];
  ecolesOuvertes: number;
  ecolesRelocalisees: number;
  ecolesFermees: number;
}

export type TypeMenaceConflit =
  | 'INCURSION_ARMEE'
  | 'MENACE_FERMETURE'
  | 'INTIMIDATION_PERSONNEL'
  | 'ENGIN_EXPLOSIF'
  | 'DEPLACEMENT_MASSIF'
  | 'DESTRUCTION_INFRA';

export type SeveriteAlerteConflit = 'CRITIQUE' | 'ELEVEE' | 'MODEREE';
export type StatutAlerteConflit = 'ACTIVE' | 'VERIFIEE_ICEP' | 'ESCALADEE_CABINET' | 'MAITRISEE';

export interface ConflictZoneAlert {
  id: string;
  codeAlerte: string;
  dateSignalement: string;
  region: NigerRegion;
  departement: string;
  commune: string;
  localite: string;
  latitude: number;
  longitude: number;
  typeMenace: TypeMenaceConflit;
  severite: SeveriteAlerteConflit;
  statut: StatutAlerteConflit;
  source: string;
  ecolesAffectees: number;
  elevesExposes: number;
  enseignantsExposes: number;
  resumeSituation: string;
  mesureImmediate: string;
  etaActivee: boolean;
}

export type TypeSitePdi =
  | 'SITE_PDI_AMENAGE'
  | 'QUARTIER_HOTE'
  | 'CAMP_REFUGIES_MIXTE'
  | 'CENTRE_ETAPE';

export interface PdiTerritorialSite {
  id: string;
  codeSite: string;
  nomSite: string;
  commune: string;
  departement: string;
  region: NigerRegion;
  latitude: number;
  longitude: number;
  typeSite: TypeSitePdi;
  elevesPdiTotal: number;
  elevesPdiFilles: number;
  elevesPdiGarcons: number;
  enfantsRefugiesAssocies: number;
  repartitionCycles: {
    prescolaire: number;
    primaire: number;
    college: number;
    lycee: number;
    aenfPasserelle: number;
  };
  ecolesHotesMobilisees: number;
  classesEtaInstallees: number;
  enseignantsAffectes: number;
  tauxContinuitePct: number;
  tauxCouvertureKitsPct: number;
  besoinPrioritaire: string;
}

export type CategorieIncidentSecuritaire =
  | 'INTRUSION_ARMEE'
  | 'MENACE_ENSEIGNANTS'
  | 'FERMETURE_FORCEE'
  | 'PILLAGE_VANDALISME'
  | 'INCIDENT_PERIMETRE_FDS'
  | 'INCENDIE_CRIMINEL';

export type GraviteIncident = 'P0_URGENCE_VITALE' | 'P1_GRAVE' | 'P2_MODERE';
export type StatutTraitementIncident =
  | 'OUVERT'
  | 'ENQUETE_DPPS_FDS'
  | 'MESURES_REPLI_ETA'
  | 'CLOTURE';

export interface SchoolSecurityIncidentReport {
  id: string;
  numeroRapport: string;
  dateIncident: string;
  heureIncident: string;
  region: NigerRegion;
  departement: string;
  commune: string;
  etablissementCode: string;
  etablissementNom: string;
  latitude: number;
  longitude: number;
  categorie: CategorieIncidentSecuritaire;
  gravite: GraviteIncident;
  statutTraitement: StatutTraitementIncident;
  elevesImpactes: number;
  personnelImpacte: number;
  degatsMateriels: string;
  description: string;
  actionsEntreprises: string;
  rapporteur: string;
  visaHierarchique: string;
}

export type NiveauVulnerabiliteEcole = 'CRITIQUE' | 'ELEVE' | 'MODERE' | 'SOUS_SURVEILLANCE';
export type StatutOperationnelEcole =
  | 'OUVERT_SOUS_ESCORT_FDS'
  | 'DOUBLE_FLUX_HOTE'
  | 'RELOCALISE_ETA'
  | 'FERME_SECURITE';

export interface VulnerableSchoolGeoNode {
  id: string;
  codeUEI: string;
  nomEtablissement: string;
  cycle: 'PRIMAIRE' | 'COLLEGE_CEG' | 'LYCEE' | 'ETA_PASSERELLE';
  region: NigerRegion;
  departement: string;
  commune: string;
  village: string;
  latitude: number;
  longitude: number;
  niveauVulnerabilite: NiveauVulnerabiliteEcole;
  statutOperationnel: StatutOperationnelEcole;
  elevesTotal: number;
  elevesPdi: number;
  elevesRefugies: number;
  enseignantsActifs: number;
  ratioPersonnelEleves: number;
  tauxContinuitePct: number;
  modalitePrincipale: ModaliteContinuiteBadge;
  distanceFrontiereKm: number;
  incidentsRecentsCount: number;
  alertesActivesCount: number;
  dernierSignalement: string;
  mesuresProtection: string[];
}

export const INITIAL_COMMUNE_RESILIENCE_KPIS: CommuneResilienceKpi[] = [
  {
    codeCommune: 'COM-TIL-04',
    commune: 'Banibangou',
    departement: 'Banibangou',
    region: 'Tillabéri',
    dren: 'DREN Tillabéri',
    latitude: 15.0418,
    longitude: 2.7052,
    niveauZone: 'ROUGE_CRITIQUE',
    enfantsRefugiesScolarisables: 1420,
    enfantsRefugiesScolarises: 895,
    tauxScolarisationRefugiesPct: 63.0,
    elevesPdi: 4820,
    elevesZoneCriseTotal: 11450,
    personnelActifCrise: 154,
    enseignantsVolontairesEta: 32,
    ratioPersonnelEleves: 74,
    joursInterruptionTrimestre: 14,
    tauxContinuitePedagogiquePct: 71.5,
    modalitesContinuite: ['ETA', 'RADIO_ORTN', 'DOUBLE_FLUX'],
    ecolesOuvertes: 28,
    ecolesRelocalisees: 16,
    ecolesFermees: 19
  },
  {
    codeCommune: 'COM-TIL-12',
    commune: 'Torodi',
    departement: 'Torodi',
    region: 'Tillabéri',
    dren: 'DREN Tillabéri',
    latitude: 13.1185,
    longitude: 1.7995,
    niveauZone: 'ROUGE_CRITIQUE',
    enfantsRefugiesScolarisables: 1850,
    enfantsRefugiesScolarises: 1210,
    tauxScolarisationRefugiesPct: 65.4,
    elevesPdi: 5340,
    elevesZoneCriseTotal: 13200,
    personnelActifCrise: 188,
    enseignantsVolontairesEta: 41,
    ratioPersonnelEleves: 70,
    joursInterruptionTrimestre: 12,
    tauxContinuitePedagogiquePct: 74.2,
    modalitesContinuite: ['ETA', 'DOUBLE_FLUX', 'KOLIBRI_OFFLINE'],
    ecolesOuvertes: 34,
    ecolesRelocalisees: 14,
    ecolesFermees: 15
  },
  {
    codeCommune: 'COM-TIL-08',
    commune: 'Téra',
    departement: 'Téra',
    region: 'Tillabéri',
    dren: 'DREN Tillabéri',
    latitude: 14.0102,
    longitude: 0.7531,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 2140,
    enfantsRefugiesScolarises: 1626,
    tauxScolarisationRefugiesPct: 76.0,
    elevesPdi: 6150,
    elevesZoneCriseTotal: 18400,
    personnelActifCrise: 292,
    enseignantsVolontairesEta: 38,
    ratioPersonnelEleves: 63,
    joursInterruptionTrimestre: 6,
    tauxContinuitePedagogiquePct: 84.8,
    modalitesContinuite: ['ECOLE_HOTE', 'DOUBLE_FLUX', 'RADIO_ORTN'],
    ecolesOuvertes: 58,
    ecolesRelocalisees: 9,
    ecolesFermees: 6
  },
  {
    codeCommune: 'COM-TIL-02',
    commune: 'Ayorou',
    departement: 'Ayorou',
    region: 'Tillabéri',
    dren: 'DREN Tillabéri',
    latitude: 14.7312,
    longitude: 0.9189,
    niveauZone: 'ROUGE_CRITIQUE',
    enfantsRefugiesScolarisables: 3420,
    enfantsRefugiesScolarises: 2599,
    tauxScolarisationRefugiesPct: 76.0,
    elevesPdi: 3290,
    elevesZoneCriseTotal: 10900,
    personnelActifCrise: 165,
    enseignantsVolontairesEta: 45,
    ratioPersonnelEleves: 66,
    joursInterruptionTrimestre: 9,
    tauxContinuitePedagogiquePct: 79.4,
    modalitesContinuite: ['ETA', 'ECOLE_HOTE', 'KOLIBRI_OFFLINE'],
    ecolesOuvertes: 31,
    ecolesRelocalisees: 11,
    ecolesFermees: 8
  },
  {
    codeCommune: 'COM-TIL-01',
    commune: 'Abala',
    departement: 'Abala',
    region: 'Tillabéri',
    dren: 'DREN Tillabéri',
    latitude: 14.9371,
    longitude: 3.4335,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 4180,
    enfantsRefugiesScolarises: 3218,
    tauxScolarisationRefugiesPct: 77.0,
    elevesPdi: 2640,
    elevesZoneCriseTotal: 12100,
    personnelActifCrise: 195,
    enseignantsVolontairesEta: 36,
    ratioPersonnelEleves: 62,
    joursInterruptionTrimestre: 5,
    tauxContinuitePedagogiquePct: 86.1,
    modalitesContinuite: ['ETA', 'ECOLE_HOTE', 'RADIO_ORTN'],
    ecolesOuvertes: 42,
    ecolesRelocalisees: 7,
    ecolesFermees: 4
  },
  {
    codeCommune: 'COM-TIL-09',
    commune: 'Ouallam',
    departement: 'Ouallam',
    region: 'Tillabéri',
    dren: 'DREN Tillabéri',
    latitude: 14.3164,
    longitude: 2.0859,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 1960,
    enfantsRefugiesScolarises: 1529,
    tauxScolarisationRefugiesPct: 78.0,
    elevesPdi: 4410,
    elevesZoneCriseTotal: 15800,
    personnelActifCrise: 268,
    enseignantsVolontairesEta: 29,
    ratioPersonnelEleves: 59,
    joursInterruptionTrimestre: 5,
    tauxContinuitePedagogiquePct: 85.4,
    modalitesContinuite: ['DOUBLE_FLUX', 'ECOLE_HOTE', 'RADIO_ORTN'],
    ecolesOuvertes: 52,
    ecolesRelocalisees: 6,
    ecolesFermees: 4
  },
  {
    codeCommune: 'COM-DIF-01',
    commune: 'Diffa',
    departement: 'Diffa',
    region: 'Diffa',
    dren: 'DREN Diffa',
    latitude: 13.3154,
    longitude: 12.6113,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 5620,
    enfantsRefugiesScolarises: 4496,
    tauxScolarisationRefugiesPct: 80.0,
    elevesPdi: 7890,
    elevesZoneCriseTotal: 22400,
    personnelActifCrise: 386,
    enseignantsVolontairesEta: 54,
    ratioPersonnelEleves: 58,
    joursInterruptionTrimestre: 4,
    tauxContinuitePedagogiquePct: 88.5,
    modalitesContinuite: ['ECOLE_HOTE', 'DOUBLE_FLUX', 'ETA', 'KOLIBRI_OFFLINE'],
    ecolesOuvertes: 64,
    ecolesRelocalisees: 8,
    ecolesFermees: 3
  },
  {
    codeCommune: 'COM-DIF-03',
    commune: 'Chétimari',
    departement: 'Diffa',
    region: 'Diffa',
    dren: 'DREN Diffa',
    latitude: 13.1972,
    longitude: 12.4221,
    niveauZone: 'ROUGE_CRITIQUE',
    enfantsRefugiesScolarisables: 3180,
    enfantsRefugiesScolarises: 2067,
    tauxScolarisationRefugiesPct: 65.0,
    elevesPdi: 5920,
    elevesZoneCriseTotal: 11800,
    personnelActifCrise: 171,
    enseignantsVolontairesEta: 39,
    ratioPersonnelEleves: 69,
    joursInterruptionTrimestre: 11,
    tauxContinuitePedagogiquePct: 75.8,
    modalitesContinuite: ['ETA', 'RADIO_ORTN', 'DOUBLE_FLUX'],
    ecolesOuvertes: 24,
    ecolesRelocalisees: 12,
    ecolesFermees: 9
  },
  {
    codeCommune: 'COM-DIF-04',
    commune: 'Gueskérou',
    departement: 'Diffa',
    region: 'Diffa',
    dren: 'DREN Diffa',
    latitude: 13.4824,
    longitude: 12.8421,
    niveauZone: 'ROUGE_CRITIQUE',
    enfantsRefugiesScolarisables: 2890,
    enfantsRefugiesScolarises: 1792,
    tauxScolarisationRefugiesPct: 62.0,
    elevesPdi: 4760,
    elevesZoneCriseTotal: 9650,
    personnelActifCrise: 136,
    enseignantsVolontairesEta: 31,
    ratioPersonnelEleves: 71,
    joursInterruptionTrimestre: 13,
    tauxContinuitePedagogiquePct: 72.4,
    modalitesContinuite: ['ETA', 'RADIO_ORTN'],
    ecolesOuvertes: 19,
    ecolesRelocalisees: 10,
    ecolesFermees: 11
  },
  {
    codeCommune: 'COM-DIF-07',
    commune: 'Maïné-Soroa',
    departement: 'Maïné-Soroa',
    region: 'Diffa',
    dren: 'DREN Diffa',
    latitude: 13.2114,
    longitude: 12.0241,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 2450,
    enfantsRefugiesScolarises: 1862,
    tauxScolarisationRefugiesPct: 76.0,
    elevesPdi: 3180,
    elevesZoneCriseTotal: 12600,
    personnelActifCrise: 221,
    enseignantsVolontairesEta: 25,
    ratioPersonnelEleves: 57,
    joursInterruptionTrimestre: 4,
    tauxContinuitePedagogiquePct: 87.0,
    modalitesContinuite: ['ECOLE_HOTE', 'KOLIBRI_OFFLINE'],
    ecolesOuvertes: 44,
    ecolesRelocalisees: 5,
    ecolesFermees: 2
  },
  {
    codeCommune: 'COM-MAR-14',
    commune: 'Guidan Roumdji',
    departement: 'Guidan Roumdji',
    region: 'Maradi',
    dren: 'DREN Maradi',
    latitude: 13.6575,
    longitude: 6.6958,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 4920,
    enfantsRefugiesScolarises: 3592,
    tauxScolarisationRefugiesPct: 73.0,
    elevesPdi: 4120,
    elevesZoneCriseTotal: 19300,
    personnelActifCrise: 288,
    enseignantsVolontairesEta: 34,
    ratioPersonnelEleves: 67,
    joursInterruptionTrimestre: 7,
    tauxContinuitePedagogiquePct: 81.9,
    modalitesContinuite: ['DOUBLE_FLUX', 'ECOLE_HOTE', 'ETA'],
    ecolesOuvertes: 62,
    ecolesRelocalisees: 8,
    ecolesFermees: 5
  },
  {
    codeCommune: 'COM-MAR-19',
    commune: 'Madarounfa',
    departement: 'Madarounfa',
    region: 'Maradi',
    dren: 'DREN Maradi',
    latitude: 13.3036,
    longitude: 7.1558,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 4310,
    enfantsRefugiesScolarises: 3276,
    tauxScolarisationRefugiesPct: 76.0,
    elevesPdi: 2980,
    elevesZoneCriseTotal: 17500,
    personnelActifCrise: 278,
    enseignantsVolontairesEta: 28,
    ratioPersonnelEleves: 63,
    joursInterruptionTrimestre: 5,
    tauxContinuitePedagogiquePct: 85.2,
    modalitesContinuite: ['ECOLE_HOTE', 'DOUBLE_FLUX', 'RADIO_ORTN'],
    ecolesOuvertes: 59,
    ecolesRelocalisees: 6,
    ecolesFermees: 3
  },
  {
    codeCommune: 'COM-TAH-18',
    commune: 'Tassara',
    departement: 'Tassara',
    region: 'Tahoua',
    dren: 'DREN Tahoua',
    latitude: 16.9214,
    longitude: 5.6542,
    niveauZone: 'ORANGE_VIGILANCE',
    enfantsRefugiesScolarisables: 1640,
    enfantsRefugiesScolarises: 1132,
    tauxScolarisationRefugiesPct: 69.0,
    elevesPdi: 2290,
    elevesZoneCriseTotal: 7850,
    personnelActifCrise: 129,
    enseignantsVolontairesEta: 21,
    ratioPersonnelEleves: 61,
    joursInterruptionTrimestre: 8,
    tauxContinuitePedagogiquePct: 78.6,
    modalitesContinuite: ['ETA', 'RADIO_ORTN', 'KOLIBRI_OFFLINE'],
    ecolesOuvertes: 22,
    ecolesRelocalisees: 7,
    ecolesFermees: 5
  },
  {
    codeCommune: 'COM-TAH-21',
    commune: 'Tillia',
    departement: 'Tillia',
    region: 'Tahoua',
    dren: 'DREN Tahoua',
    latitude: 16.1245,
    longitude: 4.7821,
    niveauZone: 'ROUGE_CRITIQUE',
    enfantsRefugiesScolarisables: 1980,
    enfantsRefugiesScolarises: 1228,
    tauxScolarisationRefugiesPct: 62.0,
    elevesPdi: 3560,
    elevesZoneCriseTotal: 8900,
    personnelActifCrise: 131,
    enseignantsVolontairesEta: 28,
    ratioPersonnelEleves: 68,
    joursInterruptionTrimestre: 12,
    tauxContinuitePedagogiquePct: 73.1,
    modalitesContinuite: ['ETA', 'RADIO_ORTN'],
    ecolesOuvertes: 18,
    ecolesRelocalisees: 9,
    ecolesFermees: 10
  },
  {
    codeCommune: 'COM-AGA-01',
    commune: 'Agadez Commune',
    departement: 'Tchirozérine',
    region: 'Agadez',
    dren: 'DREN Agadez',
    latitude: 16.9706,
    longitude: 7.9899,
    niveauZone: 'VERTE_NORMALE',
    enfantsRefugiesScolarisables: 1120,
    enfantsRefugiesScolarises: 963,
    tauxScolarisationRefugiesPct: 86.0,
    elevesPdi: 940,
    elevesZoneCriseTotal: 4200,
    personnelActifCrise: 86,
    enseignantsVolontairesEta: 10,
    ratioPersonnelEleves: 49,
    joursInterruptionTrimestre: 1,
    tauxContinuitePedagogiquePct: 95.4,
    modalitesContinuite: ['ECOLE_HOTE', 'KOLIBRI_OFFLINE'],
    ecolesOuvertes: 48,
    ecolesRelocalisees: 0,
    ecolesFermees: 0
  },
  {
    codeCommune: 'COM-NIA-01',
    commune: 'Niamey I (Accueil PDI)',
    departement: 'Niamey',
    region: 'Niamey',
    dren: 'DREN Niamey',
    latitude: 13.5116,
    longitude: 2.1254,
    niveauZone: 'VERTE_NORMALE',
    enfantsRefugiesScolarisables: 2680,
    enfantsRefugiesScolarises: 2439,
    tauxScolarisationRefugiesPct: 91.0,
    elevesPdi: 3840,
    elevesZoneCriseTotal: 8100,
    personnelActifCrise: 159,
    enseignantsVolontairesEta: 18,
    ratioPersonnelEleves: 51,
    joursInterruptionTrimestre: 0,
    tauxContinuitePedagogiquePct: 97.8,
    modalitesContinuite: ['ECOLE_HOTE', 'DOUBLE_FLUX'],
    ecolesOuvertes: 68,
    ecolesRelocalisees: 0,
    ecolesFermees: 0
  }
];

export const INITIAL_CONFLICT_ZONE_ALERTS: ConflictZoneAlert[] = [
  {
    id: 'ALR-C-001',
    codeAlerte: 'VEIL-TIL-2026-041',
    dateSignalement: '2026-11-28 08:15',
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    localite: 'Tiloa / Secteur Nord',
    latitude: 15.112,
    longitude: 2.742,
    typeMenace: 'INCURSION_ARMEE',
    severite: 'CRITIQUE',
    statut: 'ESCALADEE_CABINET',
    source: 'ICEP Circonscription',
    ecolesAffectees: 7,
    elevesExposes: 1480,
    enseignantsExposes: 26,
    resumeSituation:
      'Mouvements de groupes armés signalés à 6 km de Tiloa entraînant le repli préventif de 7 écoles rurales vers le chef-lieu de Banibangou.',
    mesureImmediate:
      'Activation de 4 tentes ETA au Centre d’Accueil Banibangou + bascule immédiate sur diffusion Radio ORTN pour le cycle primaire.',
    etaActivee: true
  },
  {
    id: 'ALR-C-002',
    codeAlerte: 'VEIL-DIF-2026-038',
    dateSignalement: '2026-11-27 14:40',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Gueskérou',
    localite: 'Bassin Komadougou Yobé',
    latitude: 13.4824,
    longitude: 12.8421,
    typeMenace: 'DEPLACEMENT_MASSIF',
    severite: 'CRITIQUE',
    statut: 'ACTIVE',
    source: 'DDEP / FDS',
    ecolesAffectees: 5,
    elevesExposes: 1120,
    enseignantsExposes: 19,
    resumeSituation:
      'Arrivée nocturne de 420 ménages PDI le long de l’axe Gueskérou-Diffa après alerte sécuritaire riveraine ; saturation des écoles hôtes.',
    mesureImmediate:
      'Ouverture du double flux scolaire dès lundi et attribution de NIM provisoires sans pièce pour 640 nouveaux élèves.',
    etaActivee: true
  },
  {
    id: 'ALR-C-003',
    codeAlerte: 'VEIL-TIL-2026-036',
    dateSignalement: '2026-11-26 10:20',
    region: 'Tillabéri',
    departement: 'Torodi',
    commune: 'Torodi',
    localite: 'Makalondi / Corridor RN6',
    latitude: 12.8331,
    longitude: 1.6942,
    typeMenace: 'MENACE_FERMETURE',
    severite: 'ELEVEE',
    statut: 'VERIFIEE_ICEP',
    source: 'Directeur École',
    ecolesAffectees: 4,
    elevesExposes: 910,
    enseignantsExposes: 15,
    resumeSituation:
      'Menaces verbales proférées contre le maintien du français à l’école primaire de Makalondi-Est ; patrouille FDS sollicitée.',
    mesureImmediate:
      'Escorte FDS aux heures d’entrée/sortie et distribution de kits hors-ligne Kolibri aux élèves du secondaire.',
    etaActivee: false
  },
  {
    id: 'ALR-C-004',
    codeAlerte: 'VEIL-TAH-2026-029',
    dateSignalement: '2026-11-25 16:05',
    region: 'Tahoua',
    departement: 'Tillia',
    commune: 'Tillia',
    localite: 'Zone Pastorale Telemcès',
    latitude: 16.1245,
    longitude: 4.7821,
    typeMenace: 'INTIMIDATION_PERSONNEL',
    severite: 'ELEVEE',
    statut: 'VERIFIEE_ICEP',
    source: 'Comité Protection CGDES',
    ecolesAffectees: 3,
    elevesExposes: 620,
    enseignantsExposes: 11,
    resumeSituation:
      'Deux enseignants menacés lors de leur trajet inter-villages ; demande de redéploiement sécurisé vers le pôle ETA de Tillia-Centre.',
    mesureImmediate:
      'Transfert temporaire des enseignants et maintien des cours par groupes communautaires sous supervision IAENF.',
    etaActivee: true
  },
  {
    id: 'ALR-C-005',
    codeAlerte: 'VEIL-MAR-2026-024',
    dateSignalement: '2026-11-24 09:50',
    region: 'Maradi',
    departement: 'Guidan Roumdji',
    commune: 'Guidan Roumdji',
    localite: 'Tibiri-Sud / Axe Frontalier',
    latitude: 13.524,
    longitude: 6.721,
    typeMenace: 'DEPLACEMENT_MASSIF',
    severite: 'MODEREE',
    statut: 'MAITRISEE',
    source: 'Relais SMS Zone Blanche',
    ecolesAffectees: 6,
    elevesExposes: 1340,
    enseignantsExposes: 24,
    resumeSituation:
      'Afflux transfrontalier continu de familles cherchant protection ; capacité d’accueil du CEG de Guidan Roumdji portée à 145%.',
    mesureImmediate:
      'Déploiement de 6 enseignants contractuels d’appoint et installation de 3 hangars semi-durables financés UNICEF/MEN.',
    etaActivee: true
  },
  {
    id: 'ALR-C-006',
    codeAlerte: 'VEIL-DIF-2026-022',
    dateSignalement: '2026-11-22 11:30',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Chétimari',
    localite: 'Camp Sayam Forage / Axe Nord',
    latitude: 13.372,
    longitude: 12.405,
    typeMenace: 'ENGIN_EXPLOSIF',
    severite: 'CRITIQUE',
    statut: 'ESCALADEE_CABINET',
    source: 'DDEP / FDS',
    ecolesAffectees: 3,
    elevesExposes: 780,
    enseignantsExposes: 14,
    resumeSituation:
      'Découverte et neutralisation d’un engin suspect sur la piste menant à 3 écoles satellites ; périmètre bouclé par le génie militaire.',
    mesureImmediate:
      'Suspension préventive de 48h sur les pistes rurales et prise en charge des élèves au centre ETAPE de Chétimari.',
    etaActivee: true
  }
];

export const INITIAL_PDI_TERRITORIAL_SITES: PdiTerritorialSite[] = [
  {
    id: 'PDI-S-01',
    codeSite: 'SITE-DIF-001',
    nomSite: 'Site PDI & Hôte Kindjandi / Diffa',
    commune: 'Diffa',
    departement: 'Diffa',
    region: 'Diffa',
    latitude: 13.318,
    longitude: 12.605,
    typeSite: 'SITE_PDI_AMENAGE',
    elevesPdiTotal: 4280,
    elevesPdiFilles: 2110,
    elevesPdiGarcons: 2170,
    enfantsRefugiesAssocies: 1840,
    repartitionCycles: { prescolaire: 380, primaire: 2790, college: 640, lycee: 210, aenfPasserelle: 260 },
    ecolesHotesMobilisees: 11,
    classesEtaInstallees: 18,
    enseignantsAffectes: 74,
    tauxContinuitePct: 89.2,
    tauxCouvertureKitsPct: 84.0,
    besoinPrioritaire: 'Tables-bancs (320 unités) & 6 latrines séparées F/G'
  },
  {
    id: 'PDI-S-02',
    codeSite: 'SITE-DIF-002',
    nomSite: 'Centre ETAPE & Site Chétimari',
    commune: 'Chétimari',
    departement: 'Diffa',
    region: 'Diffa',
    latitude: 13.1972,
    longitude: 12.4221,
    typeSite: 'CENTRE_ETAPE',
    elevesPdiTotal: 3640,
    elevesPdiFilles: 1790,
    elevesPdiGarcons: 1850,
    enfantsRefugiesAssocies: 1420,
    repartitionCycles: { prescolaire: 290, primaire: 2380, college: 510, lycee: 140, aenfPasserelle: 320 },
    ecolesHotesMobilisees: 8,
    classesEtaInstallees: 15,
    enseignantsAffectes: 53,
    tauxContinuitePct: 76.4,
    tauxCouvertureKitsPct: 71.5,
    besoinPrioritaire: 'Renfort 14 enseignants contractuels + cantine urgence'
  },
  {
    id: 'PDI-S-03',
    codeSite: 'SITE-TIL-001',
    nomSite: 'Pôle Résilience Banibangou Centre',
    commune: 'Banibangou',
    departement: 'Banibangou',
    region: 'Tillabéri',
    latitude: 15.0418,
    longitude: 2.7052,
    typeSite: 'SITE_PDI_AMENAGE',
    elevesPdiTotal: 3910,
    elevesPdiFilles: 1880,
    elevesPdiGarcons: 2030,
    enfantsRefugiesAssocies: 690,
    repartitionCycles: { prescolaire: 240, primaire: 2610, college: 580, lycee: 170, aenfPasserelle: 310 },
    ecolesHotesMobilisees: 9,
    classesEtaInstallees: 16,
    enseignantsAffectes: 56,
    tauxContinuitePct: 72.0,
    tauxCouvertureKitsPct: 68.0,
    besoinPrioritaire: 'Kits solaires Radio ORTN & sécurisation périmètre FDS'
  },
  {
    id: 'PDI-S-04',
    codeSite: 'SITE-TIL-002',
    nomSite: 'Quartier Hôte & ETA Torodi',
    commune: 'Torodi',
    departement: 'Torodi',
    region: 'Tillabéri',
    latitude: 13.1185,
    longitude: 1.7995,
    typeSite: 'QUARTIER_HOTE',
    elevesPdiTotal: 4120,
    elevesPdiFilles: 2010,
    elevesPdiGarcons: 2110,
    enfantsRefugiesAssocies: 980,
    repartitionCycles: { prescolaire: 310, primaire: 2740, college: 620, lycee: 195, aenfPasserelle: 255 },
    ecolesHotesMobilisees: 12,
    classesEtaInstallees: 14,
    enseignantsAffectes: 61,
    tauxContinuitePct: 74.8,
    tauxCouvertureKitsPct: 75.0,
    besoinPrioritaire: '8 salles préfabriquées & appui psychosocial DPPS'
  },
  {
    id: 'PDI-S-05',
    codeSite: 'SITE-TIL-003',
    nomSite: 'Camp Mixte & Hôtes Téra-Est',
    commune: 'Téra',
    departement: 'Téra',
    region: 'Tillabéri',
    latitude: 14.0102,
    longitude: 0.7531,
    typeSite: 'CAMP_REFUGIES_MIXTE',
    elevesPdiTotal: 3480,
    elevesPdiFilles: 1725,
    elevesPdiGarcons: 1755,
    enfantsRefugiesAssocies: 1510,
    repartitionCycles: { prescolaire: 280, primaire: 2210, college: 560, lycee: 210, aenfPasserelle: 220 },
    ecolesHotesMobilisees: 10,
    classesEtaInstallees: 11,
    enseignantsAffectes: 58,
    tauxContinuitePct: 85.0,
    tauxCouvertureKitsPct: 82.0,
    besoinPrioritaire: 'Point d’eau potable forage + manuels CE2/CM2'
  },
  {
    id: 'PDI-S-06',
    codeSite: 'SITE-MAR-001',
    nomSite: 'Zone d’Accueil Guidan Roumdji (Opportunité)',
    commune: 'Guidan Roumdji',
    departement: 'Guidan Roumdji',
    region: 'Maradi',
    latitude: 13.6575,
    longitude: 6.6958,
    typeSite: 'CAMP_REFUGIES_MIXTE',
    elevesPdiTotal: 2940,
    elevesPdiFilles: 1490,
    elevesPdiGarcons: 1450,
    enfantsRefugiesAssocies: 2450,
    repartitionCycles: { prescolaire: 260, primaire: 1940, college: 430, lycee: 130, aenfPasserelle: 180 },
    ecolesHotesMobilisees: 9,
    classesEtaInstallees: 12,
    enseignantsAffectes: 47,
    tauxContinuitePct: 82.4,
    tauxCouvertureKitsPct: 79.0,
    besoinPrioritaire: '10 enseignants bilingues Haoussa/Français'
  },
  {
    id: 'PDI-S-07',
    codeSite: 'SITE-TAH-001',
    nomSite: 'Site Relocalisé Tillia / Telemcès',
    commune: 'Tillia',
    departement: 'Tillia',
    region: 'Tahoua',
    latitude: 16.1245,
    longitude: 4.7821,
    typeSite: 'SITE_PDI_AMENAGE',
    elevesPdiTotal: 2560,
    elevesPdiFilles: 1210,
    elevesPdiGarcons: 1350,
    enfantsRefugiesAssocies: 820,
    repartitionCycles: { prescolaire: 170, primaire: 1780, college: 340, lycee: 85, aenfPasserelle: 185 },
    ecolesHotesMobilisees: 6,
    classesEtaInstallees: 11,
    enseignantsAffectes: 39,
    tauxContinuitePct: 73.5,
    tauxCouvertureKitsPct: 66.0,
    besoinPrioritaire: 'Serveurs Kolibri solaires + tentes familiales'
  }
];

export const INITIAL_SECURITY_INCIDENT_REPORTS: SchoolSecurityIncidentReport[] = [
  {
    id: 'INC-2026-089',
    numeroRapport: 'DPPS-INC-2026-089',
    dateIncident: '2026-11-28',
    heureIncident: '07:45',
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    etablissementCode: 'UEI-TIL-0412',
    etablissementNom: 'École Primaire Tiloa Nord',
    latitude: 15.112,
    longitude: 2.742,
    categorie: 'FERMETURE_FORCEE',
    gravite: 'P0_URGENCE_VITALE',
    statutTraitement: 'MESURES_REPLI_ETA',
    elevesImpactes: 342,
    personnelImpacte: 6,
    degatsMateriels: 'Serrure bureau directeur forcée, registres mis en sécurité avant évacuation',
    description:
      'Injonction armée de fermeture immédiate notifiée par des individus motorisés à l’aube avant l’arrivée des élèves.',
    actionsEntreprises:
      'Évacuation complète des 6 enseignants vers Banibangou-Centre, ouverture d’un espace temporaire ETA sous protection FDS.',
    rapporteur: 'M. Moussa GARBA (Directeur UEI-TIL-0412)',
    visaHierarchique: 'Visé ICEP Banibangou & DREN Tillabéri'
  },
  {
    id: 'INC-2026-088',
    numeroRapport: 'DPPS-INC-2026-088',
    dateIncident: '2026-11-27',
    heureIncident: '15:20',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Gueskérou',
    etablissementCode: 'UEI-DIF-0194',
    etablissementNom: 'CEG Rural de Gueskérou',
    latitude: 13.4824,
    longitude: 12.8421,
    categorie: 'INCIDENT_PERIMETRE_FDS',
    gravite: 'P1_GRAVE',
    statutTraitement: 'ENQUETE_DPPS_FDS',
    elevesImpactes: 485,
    personnelImpacte: 14,
    degatsMateriels: 'Clôture grillagée nord endommagée sur 25 mètres',
    description:
      'Altercation armée dans un rayon de 1,5 km du CEG pendant les cours de l’après-midi ; confinement appliqué selon le protocole Écoles Sûres.',
    actionsEntreprises:
      'Confinement réussi pendant 90 min, évacuation escortée par la Garde Nationale, cellule d’écoute psychologique activée.',
    rapporteur: 'Mme Aïchatou MAHAMANE (Principale)',
    visaHierarchique: 'Transmis DPPS Centrale & DDEP Diffa'
  },
  {
    id: 'INC-2026-087',
    numeroRapport: 'DPPS-INC-2026-087',
    dateIncident: '2026-11-25',
    heureIncident: '11:10',
    region: 'Tillabéri',
    departement: 'Torodi',
    commune: 'Torodi',
    etablissementCode: 'UEI-TIL-0881',
    etablissementNom: 'École Primaire Makalondi-Est',
    latitude: 12.8331,
    longitude: 1.6942,
    categorie: 'MENACE_ENSEIGNANTS',
    gravite: 'P1_GRAVE',
    statutTraitement: 'ENQUETE_DPPS_FDS',
    elevesImpactes: 290,
    personnelImpacte: 5,
    degatsMateriels: 'Aucun dégât matériel',
    description:
      'Lettre de menace anonyme déposée devant la salle des maîtres exigeant l’arrêt des enseignements.',
    actionsEntreprises:
      'Dépôt d’alerte immédiate à la brigade territoriale de Torodi, mise en place de rondes FDS et dotation de tablettes Kolibri.',
    rapporteur: 'M. Issaka HASSANE (ICEP Torodi)',
    visaHierarchique: 'Visé DREN Tillabéri'
  },
  {
    id: 'INC-2026-086',
    numeroRapport: 'DPPS-INC-2026-086',
    dateIncident: '2026-11-23',
    heureIncident: '22:30',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Chétimari',
    etablissementCode: 'UEI-DIF-0211',
    etablissementNom: 'École Satellite Karguéri',
    latitude: 13.231,
    longitude: 12.468,
    categorie: 'PILLAGE_VANDALISME',
    gravite: 'P1_GRAVE',
    statutTraitement: 'OUVERT',
    elevesImpactes: 215,
    personnelImpacte: 4,
    degatsMateriels: 'Vol de 2 panneaux solaires, 1 kit Kolibri et 14 sacs de vivres cantine',
    description:
      'Intrusion nocturne hors temps scolaire dans le magasin de stockage scolaire et pillage des équipements solaires.',
    actionsEntreprises:
      'Constat d’huissier et DPPS transmis ; demande de kit d’urgence soumise via module Humanitaire.',
    rapporteur: 'M. Abba GANA (Directeur)',
    visaHierarchique: 'En attente visa DDEP Diffa'
  },
  {
    id: 'INC-2026-085',
    numeroRapport: 'DPPS-INC-2026-085',
    dateIncident: '2026-11-20',
    heureIncident: '09:00',
    region: 'Tahoua',
    departement: 'Tillia',
    commune: 'Tillia',
    etablissementCode: 'UEI-TAH-0519',
    etablissementNom: 'École Nomade Telemcès',
    latitude: 16.168,
    longitude: 4.825,
    categorie: 'INTRUSION_ARMEE',
    gravite: 'P0_URGENCE_VITALE',
    statutTraitement: 'MESURES_REPLI_ETA',
    elevesImpactes: 188,
    personnelImpacte: 4,
    degatsMateriels: '2 tentes scolaires lacérées, moto de liaison emportée',
    description:
      'Passage armé à travers le campement scolaire ; aucun blessé grâce à l’alerte précoce du comité CGDES.',
    actionsEntreprises:
      'Regroupement des élèves au site sécurisé de Tillia-Centre avec prise en charge nutritionnelle.',
    rapporteur: 'M. Agali MOHAMED (IAENF Tillia)',
    visaHierarchique: 'Visé DREN Tahoua & Cabinet'
  },
  {
    id: 'INC-2026-084',
    numeroRapport: 'DPPS-INC-2026-084',
    dateIncident: '2026-11-18',
    heureIncident: '13:45',
    region: 'Maradi',
    departement: 'Guidan Roumdji',
    commune: 'Guidan Roumdji',
    etablissementCode: 'UEI-MAR-0902',
    etablissementNom: 'École Hôte Tibiri Frontalier',
    latitude: 13.524,
    longitude: 6.721,
    categorie: 'INCENDIE_CRIMINEL',
    gravite: 'P2_MODERE',
    statutTraitement: 'CLOTURE',
    elevesImpactes: 160,
    personnelImpacte: 3,
    degatsMateriels: '2 classes en paillotes calcinées (reconstruites en abri semi-durable)',
    description:
      'Départ de feu suspect sur deux classes paillotes périphériques maîtrisé par le CGDES et les parents d’élèves.',
    actionsEntreprises:
      'Remplacement immédiat par 2 modules ETA métalliques et intégration au plan Zéro Paillote prioritaire.',
    rapporteur: 'Mme Mariama SANI (Directrice)',
    visaHierarchique: 'Clôturé DREN Maradi'
  }
];

export const INITIAL_VULNERABLE_SCHOOLS_GEO: VulnerableSchoolGeoNode[] = [
  {
    id: 'VS-01',
    codeUEI: 'UEI-TIL-0412',
    nomEtablissement: 'École Primaire Tiloa Nord (Repli ETA)',
    cycle: 'PRIMAIRE',
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    village: 'Tiloa / Banibangou Centre',
    latitude: 15.048,
    longitude: 2.712,
    niveauVulnerabilite: 'CRITIQUE',
    statutOperationnel: 'RELOCALISE_ETA',
    elevesTotal: 540,
    elevesPdi: 342,
    elevesRefugies: 64,
    enseignantsActifs: 8,
    ratioPersonnelEleves: 68,
    tauxContinuitePct: 74.0,
    modalitePrincipale: 'ETA',
    distanceFrontiereKm: 18,
    incidentsRecentsCount: 2,
    alertesActivesCount: 1,
    dernierSignalement: '2026-11-28',
    mesuresProtection: ['Relocalisation ETA sécurisée', 'Patrouille FDS', 'Radio ORTN active']
  },
  {
    id: 'VS-02',
    codeUEI: 'UEI-TIL-0881',
    nomEtablissement: 'École Primaire Makalondi-Est',
    cycle: 'PRIMAIRE',
    region: 'Tillabéri',
    departement: 'Torodi',
    commune: 'Torodi',
    village: 'Makalondi',
    latitude: 12.8331,
    longitude: 1.6942,
    niveauVulnerabilite: 'CRITIQUE',
    statutOperationnel: 'OUVERT_SOUS_ESCORT_FDS',
    elevesTotal: 610,
    elevesPdi: 290,
    elevesRefugies: 115,
    enseignantsActifs: 9,
    ratioPersonnelEleves: 68,
    tauxContinuitePct: 78.5,
    modalitePrincipale: 'DOUBLE_FLUX',
    distanceFrontiereKm: 12,
    incidentsRecentsCount: 1,
    alertesActivesCount: 1,
    dernierSignalement: '2026-11-26',
    mesuresProtection: ['Escorte FDS entrée/sortie', 'Kits Kolibri distribués', 'Plan confinement Écoles Sûres']
  },
  {
    id: 'VS-03',
    codeUEI: 'UEI-TIL-0305',
    nomEtablissement: 'CEG Franco-Arabe d’Ayorou',
    cycle: 'COLLEGE_CEG',
    region: 'Tillabéri',
    departement: 'Ayorou',
    commune: 'Ayorou',
    village: 'Ayorou Centre',
    latitude: 14.7312,
    longitude: 0.9189,
    niveauVulnerabilite: 'ELEVE',
    statutOperationnel: 'DOUBLE_FLUX_HOTE',
    elevesTotal: 890,
    elevesPdi: 240,
    elevesRefugies: 310,
    enseignantsActifs: 15,
    ratioPersonnelEleves: 59,
    tauxContinuitePct: 83.2,
    modalitePrincipale: 'DOUBLE_FLUX',
    distanceFrontiereKm: 24,
    incidentsRecentsCount: 0,
    alertesActivesCount: 0,
    dernierSignalement: '2026-11-21',
    mesuresProtection: ['Clôture périmétrique', 'Comité alerte CGDES', 'NIM Provisoire actif']
  },
  {
    id: 'VS-04',
    codeUEI: 'UEI-TIL-0719',
    nomEtablissement: 'Centre ETAPE & École Hôte Téra-Est',
    cycle: 'ETA_PASSERELLE',
    region: 'Tillabéri',
    departement: 'Téra',
    commune: 'Téra',
    village: 'Téra Quartier Zongo',
    latitude: 14.0102,
    longitude: 0.7531,
    niveauVulnerabilite: 'MODERE',
    statutOperationnel: 'DOUBLE_FLUX_HOTE',
    elevesTotal: 1120,
    elevesPdi: 480,
    elevesRefugies: 390,
    enseignantsActifs: 19,
    ratioPersonnelEleves: 59,
    tauxContinuitePct: 87.5,
    modalitePrincipale: 'ECOLE_HOTE',
    distanceFrontiereKm: 35,
    incidentsRecentsCount: 0,
    alertesActivesCount: 0,
    dernierSignalement: '2026-11-19',
    mesuresProtection: ['Forage WASH dédié', 'Cantine PAM active', 'AENF Passerelle']
  },
  {
    id: 'VS-05',
    codeUEI: 'UEI-DIF-0194',
    nomEtablissement: 'CEG Rural de Gueskérou',
    cycle: 'COLLEGE_CEG',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Gueskérou',
    village: 'Gueskérou',
    latitude: 13.4824,
    longitude: 12.8421,
    niveauVulnerabilite: 'CRITIQUE',
    statutOperationnel: 'OUVERT_SOUS_ESCORT_FDS',
    elevesTotal: 745,
    elevesPdi: 360,
    elevesRefugies: 195,
    enseignantsActifs: 11,
    ratioPersonnelEleves: 68,
    tauxContinuitePct: 73.0,
    modalitePrincipale: 'ETA',
    distanceFrontiereKm: 6,
    incidentsRecentsCount: 2,
    alertesActivesCount: 1,
    dernierSignalement: '2026-11-27',
    mesuresProtection: ['Protection Garde Nationale', 'Alerte sirène manuelle', 'Cellule écoute DPPS']
  },
  {
    id: 'VS-06',
    codeUEI: 'UEI-DIF-0211',
    nomEtablissement: 'École Satellite Karguéri',
    cycle: 'PRIMAIRE',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Chétimari',
    village: 'Karguéri',
    latitude: 13.231,
    longitude: 12.468,
    niveauVulnerabilite: 'CRITIQUE',
    statutOperationnel: 'FERME_SECURITE',
    elevesTotal: 215,
    elevesPdi: 145,
    elevesRefugies: 45,
    enseignantsActifs: 3,
    ratioPersonnelEleves: 72,
    tauxContinuitePct: 62.5,
    modalitePrincipale: 'RADIO_ORTN',
    distanceFrontiereKm: 9,
    incidentsRecentsCount: 1,
    alertesActivesCount: 1,
    dernierSignalement: '2026-11-23',
    mesuresProtection: ['Repli temporaire Chétimari', 'Distribution postes radio solaires']
  },
  {
    id: 'VS-07',
    codeUEI: 'UEI-DIF-0108',
    nomEtablissement: 'Lycée & Site Accueil Kindjandi',
    cycle: 'LYCEE',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Diffa',
    village: 'Kindjandi',
    latitude: 13.318,
    longitude: 12.605,
    niveauVulnerabilite: 'ELEVE',
    statutOperationnel: 'DOUBLE_FLUX_HOTE',
    elevesTotal: 1420,
    elevesPdi: 590,
    elevesRefugies: 320,
    enseignantsActifs: 25,
    ratioPersonnelEleves: 57,
    tauxContinuitePct: 90.1,
    modalitePrincipale: 'ECOLE_HOTE',
    distanceFrontiereKm: 11,
    incidentsRecentsCount: 0,
    alertesActivesCount: 0,
    dernierSignalement: '2026-11-24',
    mesuresProtection: ['Clôture en dur complète', 'Serveur Kolibri solaire', 'Dérogation BAC DEXCO']
  },
  {
    id: 'VS-08',
    codeUEI: 'UEI-TAH-0519',
    nomEtablissement: 'École Nomade Telemcès (Repli Tillia)',
    cycle: 'PRIMAIRE',
    region: 'Tahoua',
    departement: 'Tillia',
    commune: 'Tillia',
    village: 'Telemcès',
    latitude: 16.168,
    longitude: 4.825,
    niveauVulnerabilite: 'CRITIQUE',
    statutOperationnel: 'RELOCALISE_ETA',
    elevesTotal: 295,
    elevesPdi: 188,
    elevesRefugies: 72,
    enseignantsActifs: 4,
    ratioPersonnelEleves: 74,
    tauxContinuitePct: 71.0,
    modalitePrincipale: 'ETA',
    distanceFrontiereKm: 28,
    incidentsRecentsCount: 1,
    alertesActivesCount: 1,
    dernierSignalement: '2026-11-25',
    mesuresProtection: ['Relocalisation Tillia Centre', 'Relais SMS Zone Blanche', 'Cantine d’urgence']
  },
  {
    id: 'VS-09',
    codeUEI: 'UEI-TAH-0402',
    nomEtablissement: 'CEG de Tassara',
    cycle: 'COLLEGE_CEG',
    region: 'Tahoua',
    departement: 'Tassara',
    commune: 'Tassara',
    village: 'Tassara',
    latitude: 16.9214,
    longitude: 5.6542,
    niveauVulnerabilite: 'ELEVE',
    statutOperationnel: 'DOUBLE_FLUX_HOTE',
    elevesTotal: 510,
    elevesPdi: 165,
    elevesRefugies: 120,
    enseignantsActifs: 9,
    ratioPersonnelEleves: 57,
    tauxContinuitePct: 81.2,
    modalitePrincipale: 'KOLIBRI_OFFLINE',
    distanceFrontiereKm: 42,
    incidentsRecentsCount: 0,
    alertesActivesCount: 0,
    dernierSignalement: '2026-11-20',
    mesuresProtection: ['Kit VSAT Solaire', 'Internat d’accueil sécurisé']
  },
  {
    id: 'VS-10',
    codeUEI: 'UEI-MAR-0902',
    nomEtablissement: 'École Hôte Tibiri Frontalier',
    cycle: 'PRIMAIRE',
    region: 'Maradi',
    departement: 'Guidan Roumdji',
    commune: 'Guidan Roumdji',
    village: 'Tibiri Sud',
    latitude: 13.524,
    longitude: 6.721,
    niveauVulnerabilite: 'ELEVE',
    statutOperationnel: 'DOUBLE_FLUX_HOTE',
    elevesTotal: 960,
    elevesPdi: 310,
    elevesRefugies: 420,
    enseignantsActifs: 15,
    ratioPersonnelEleves: 64,
    tauxContinuitePct: 84.5,
    modalitePrincipale: 'DOUBLE_FLUX',
    distanceFrontiereKm: 14,
    incidentsRecentsCount: 1,
    alertesActivesCount: 1,
    dernierSignalement: '2026-11-24',
    mesuresProtection: ['Modules ETA ignifugés', 'Comité veille communautaire', 'Bilingue Haoussa/Fr']
  },
  {
    id: 'VS-11',
    codeUEI: 'UEI-MAR-0614',
    nomEtablissement: 'Centre Passerelle & CEG Madarounfa',
    cycle: 'ETA_PASSERELLE',
    region: 'Maradi',
    departement: 'Madarounfa',
    commune: 'Madarounfa',
    village: 'Madarounfa',
    latitude: 13.3036,
    longitude: 7.1558,
    niveauVulnerabilite: 'SOUS_SURVEILLANCE',
    statutOperationnel: 'DOUBLE_FLUX_HOTE',
    elevesTotal: 1280,
    elevesPdi: 295,
    elevesRefugies: 510,
    enseignantsActifs: 21,
    ratioPersonnelEleves: 61,
    tauxContinuitePct: 88.9,
    modalitePrincipale: 'ECOLE_HOTE',
    distanceFrontiereKm: 19,
    incidentsRecentsCount: 0,
    alertesActivesCount: 0,
    dernierSignalement: '2026-11-18',
    mesuresProtection: ['Tests de positionnement mensuels', 'Latrines séparées WASH']
  }
];
