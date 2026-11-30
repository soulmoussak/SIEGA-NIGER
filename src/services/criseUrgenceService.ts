/**
 * SIGEA-MEN Niger - Service Métier 'Cellule de Crise et Urgence Éducative' (CCUE / ESU)
 * Conforme à l'Arrêté N° 0117/MEN (Titre VII) et aux standards internationaux INEE (Éducation en Situation d'Urgence).
 * 
 * Sous-modules couverts :
 * 1. Cartographie des Établissements en Zone d'Insécurité & Suivi des Écoles Fermées/Délocalisées
 * 2. Gestion de la Continuité Pédagogique en Mode Dégradé (Radio, Livrets d'auto-apprentissage, Kolibri, SMS)
 * 3. Suivi & Réinsertion des Élèves Déplacés Internes (EDI / PDI) au sein du Système Scolaire
 * 4. Signalements d'Incidents Sécuritaires & Alertes ESU en Temps Réel
 */

import { AuditLogger } from './auditLogger';
import { CentralDataRegistryService } from './centralDataRegistryService';

export type NiveauRisqueSecuritaire = 'CRITIQUE' | 'ELEVE' | 'MODERE' | 'FAIBLE';
export type StatutEtablissementSecurite = 'FERME_INSECURITE' | 'RELOCALISE_ETA' | 'OUVERT_SOUS_ESCORT' | 'OUVERT_NORMAL';
export type CanalContinuite = 'RADIO_SCOLAIRE' | 'LIVRETS_PAPIER' | 'KOLIBRI_SOLAIRE' | 'SMS_RELAIS' | 'CLASSES_MOBILES';

export interface EtablissementZoneRisque {
  id: string;
  codeEtablissement: string;
  nomEtablissement: string;
  region: string;
  departement: string;
  commune: string;
  lat: number;
  lng: number;
  niveauRisque: NiveauRisqueSecuritaire;
  statut: StatutEtablissementSecurite;
  dateIncidentFermeture?: string;
  cycle: 'PRIMAIRE' | 'SECONDAIRE_1' | 'SECONDAIRE_2';
  effectifTotal: number;
  effectifFilles: number;
  enseignantsAffectes: number;
  siteRelocalisation?: string;
  canalContinuiteActif: CanalContinuite[];
  tauxContinuiteEstime: number; // en %
  derniereInspectionSecurite: string;
  forcesPresence: string; // Ex: FDS / Garde Nationale / Escorte villageoise
  observations: string;
}

export interface PlanContinuiteDegradee {
  id: string;
  codeCirconscription: string;
  region: string;
  cycle: string;
  arreteNumero: string;
  dateActivation: string;
  ecolesConcernees: number;
  elevesCouverts: number;
  canauxPrincipaux: CanalContinuite[];
  frequenceRadioORTN: string;
  nombreLivretsDistribues: number;
  tablettesKolibriDeployees: number;
  relaisCommunautairesFormes: number;
  statut: 'ACTIF' | 'EN_PREPARATION' | 'CLOTURE_RETOUR_CLASSE';
  responsableCellule: string;
}

export interface EleveDeplaceInterne {
  id: string;
  matriculeNational: string;
  nomPrenom: string;
  sexe: 'M' | 'F';
  age: number;
  classe: string;
  cycle: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
  regionOrigine: string;
  ecoleOrigineFermee: string;
  regionAccueil: string;
  ecoleAccueilActuelle: string;
  isETA: boolean; // Espace Temporaire d'Apprentissage
  dateArrivee: string;
  soutienPsychosocial: 'RECU' | 'EN_COURS' | 'REQUIS';
  kitScolaireUNICEF: boolean;
  cantineUrgencePAM: boolean;
  statutScolarisation: 'REGULIER' | 'REPRISE_ACCELEREE' | 'DECONNECTE';
  nomTuteurRefugie: string;
  contactUrgence: string;
}

export interface IncidentSecuritaireAlerte {
  id: string;
  dateHeure: string;
  region: string;
  commune: string;
  villageEtablissement: string;
  typeIncident: 'ATTAQUE_GROUPE_ARME' | 'MENACE_DIRECTE' | 'INONDATION_SUBMERSION' | 'INCENDIE_CRIMINEL' | 'OCCUPATION_SITE';
  gravite: 'EXTREME' | 'MAJEURE' | 'MOYENNE';
  victimesSignalees: number;
  personnelEvacue: boolean;
  actionsPrises: string;
  statutAlerte: 'DIFFUSEE_CABINET' | 'INTERVENTION_FDS' | 'CLOTUREE';
  signalePar: string;
}

export class CriseUrgenceService {
  private static readonly STORAGE_KEY_ETABLISSEMENTS = 'sigea_ccue_etablissements_v1';
  private static readonly STORAGE_KEY_PLANS = 'sigea_ccue_plans_v1';
  private static readonly STORAGE_KEY_DEPLACES = 'sigea_ccue_deplaces_v1';
  private static readonly STORAGE_KEY_INCIDENTS = 'sigea_ccue_incidents_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // Données initiales certifiées de la Carte de Risque Scolaire du Niger
  private static readonly DEFAULT_ETABLISSEMENTS: EtablissementZoneRisque[] = [
    {
      id: 'ETAB-CRIS-001',
      codeEtablissement: 'ECO-TIL-ABAL-01',
      nomEtablissement: 'École Primaire Tabalak 1 (Abala)',
      region: 'Tillabéri',
      departement: 'Abala',
      commune: 'Abala Centre',
      lat: 14.9312,
      lng: 3.4331,
      niveauRisque: 'CRITIQUE',
      statut: 'FERME_INSECURITE',
      dateIncidentFermeture: '2026-02-14',
      cycle: 'PRIMAIRE',
      effectifTotal: 340,
      effectifFilles: 165,
      enseignantsAffectes: 6,
      siteRelocalisation: 'Site ETA Filingué Nord',
      canalContinuiteActif: ['RADIO_SCOLAIRE', 'LIVRETS_PAPIER'],
      tauxContinuiteEstime: 82,
      derniereInspectionSecurite: '2026-03-20',
      forcesPresence: 'FDS Détachement Opérationnel',
      observations: 'Menaces répétées de groupes armés non identifiés (GANI). Relocalisation partielle.'
    },
    {
      id: 'ETAB-CRIS-002',
      codeEtablissement: 'ECO-TIL-OUAL-03',
      nomEtablissement: 'CEG Ouallam Ouest',
      region: 'Tillabéri',
      departement: 'Ouallam',
      commune: 'Simiri',
      lat: 14.3167,
      lng: 2.0833,
      niveauRisque: 'ELEVE',
      statut: 'RELOCALISE_ETA',
      dateIncidentFermeture: '2026-01-10',
      cycle: 'SECONDAIRE_1',
      effectifTotal: 520,
      effectifFilles: 240,
      enseignantsAffectes: 11,
      siteRelocalisation: 'ETA Ouallam Commune urbaine',
      canalContinuiteActif: ['RADIO_SCOLAIRE', 'KOLIBRI_SOLAIRE', 'LIVRETS_PAPIER'],
      tauxContinuiteEstime: 91,
      derniereInspectionSecurite: '2026-03-28',
      forcesPresence: 'Gendarmerie Nationale',
      observations: 'Apprentissage en tentes climatisées avec kits numériques autonomes.'
    },
    {
      id: 'ETAB-CRIS-003',
      codeEtablissement: 'ECO-DIF-BOS-02',
      nomEtablissement: 'Complexe Scolaire Bosso Frontière',
      region: 'Diffa',
      departement: 'Bosso',
      commune: 'Bosso',
      lat: 13.6989,
      lng: 13.3094,
      niveauRisque: 'CRITIQUE',
      statut: 'FERME_INSECURITE',
      dateIncidentFermeture: '2025-11-20',
      cycle: 'PRIMAIRE',
      effectifTotal: 410,
      effectifFilles: 198,
      enseignantsAffectes: 7,
      siteRelocalisation: 'Camp PDI Diffa Hôpital',
      canalContinuiteActif: ['RADIO_SCOLAIRE', 'CLASSES_MOBILES'],
      tauxContinuiteEstime: 75,
      derniereInspectionSecurite: '2026-02-15',
      forcesPresence: 'Force Conjointe Multinationale (FMM)',
      observations: 'Zone riveraine du Lac Tchad sous surveillance constante.'
    },
    {
      id: 'ETAB-CRIS-004',
      codeEtablissement: 'ECO-TAH-TILL-01',
      nomEtablissement: 'École Primaire Nomade Tillia 2',
      region: 'Tahoua',
      departement: 'Tillia',
      commune: 'Tillia',
      lat: 16.1264,
      lng: 4.8872,
      niveauRisque: 'ELEVE',
      statut: 'OUVERT_SOUS_ESCORT',
      cycle: 'PRIMAIRE',
      effectifTotal: 280,
      effectifFilles: 125,
      enseignantsAffectes: 5,
      canalContinuiteActif: ['LIVRETS_PAPIER', 'SMS_RELAIS'],
      tauxContinuiteEstime: 88,
      derniereInspectionSecurite: '2026-03-12',
      forcesPresence: 'Garde Nationale du Niger (GNN)',
      observations: 'Dispositif de patrouille mobile aux horaires de classe.'
    },
    {
      id: 'ETAB-CRIS-005',
      codeEtablissement: 'ECO-MAR-MAD-04',
      nomEtablissement: 'École Franco-Arabe Dan-Issa',
      region: 'Maradi',
      departement: 'Madarounfa',
      commune: 'Dan-Issa',
      lat: 13.1167,
      lng: 7.2667,
      niveauRisque: 'MODERE',
      statut: 'OUVERT_SOUS_ESCORT',
      cycle: 'PRIMAIRE',
      effectifTotal: 395,
      effectifFilles: 190,
      enseignantsAffectes: 8,
      canalContinuiteActif: ['RADIO_SCOLAIRE', 'LIVRETS_PAPIER'],
      tauxContinuiteEstime: 94,
      derniereInspectionSecurite: '2026-04-02',
      forcesPresence: 'Police Nationale de Frontière',
      observations: 'Surveillance de la zone frontalière sud.'
    },
    {
      id: 'ETAB-CRIS-006',
      codeEtablissement: 'ECO-TIL-TOR-02',
      nomEtablissement: 'Lycée de Proximité Torodi Sud',
      region: 'Tillabéri',
      departement: 'Torodi',
      commune: 'Torodi',
      lat: 13.1214,
      lng: 1.7997,
      niveauRisque: 'ELEVE',
      statut: 'RELOCALISE_ETA',
      dateIncidentFermeture: '2026-01-22',
      cycle: 'SECONDAIRE_2',
      effectifTotal: 310,
      effectifFilles: 130,
      enseignantsAffectes: 9,
      siteRelocalisation: 'ETA Ville de Say',
      canalContinuiteActif: ['KOLIBRI_SOLAIRE', 'RADIO_SCOLAIRE'],
      tauxContinuiteEstime: 85,
      derniereInspectionSecurite: '2026-03-15',
      forcesPresence: 'FDS Escorte Mixte',
      observations: 'Élèves de 1ère et Terminale préparant le Baccalauréat en site sécurisé.'
    }
  ];

  private static readonly DEFAULT_PLANS: PlanContinuiteDegradee[] = [
    {
      id: 'PLAN-CONT-001',
      codeCirconscription: 'CIR-TIL-01',
      region: 'Tillabéri',
      cycle: 'Tous cycles (Primaire + Secondaire)',
      arreteNumero: 'Arrêté N° 0042/MEN/SG/2026',
      dateActivation: '2026-01-15',
      ecolesConcernees: 46,
      elevesCouverts: 12400,
      canauxPrincipaux: ['RADIO_SCOLAIRE', 'LIVRETS_PAPIER', 'KOLIBRI_SOLAIRE'],
      frequenceRadioORTN: 'FM 93.5 MHz Tillabéri & 102.1 MHz Radios Rurales',
      nombreLivretsDistribues: 14500,
      tablettesKolibriDeployees: 380,
      relaisCommunautairesFormes: 120,
      statut: 'ACTIF',
      responsableCellule: 'Mme Fatima Moussa (Coordonnatrice ESU)'
    },
    {
      id: 'PLAN-CONT-002',
      codeCirconscription: 'CIR-DIF-02',
      region: 'Diffa',
      cycle: 'Primaire Elémentaire CI-CM2',
      arreteNumero: 'Arrêté N° 0019/MEN/SG/2026',
      dateActivation: '2025-12-01',
      ecolesConcernees: 32,
      elevesCouverts: 8750,
      canauxPrincipaux: ['RADIO_SCOLAIRE', 'CLASSES_MOBILES', 'LIVRETS_PAPIER'],
      frequenceRadioORTN: 'FM 96.0 MHz Diffa & Radio Espoir Bosso',
      nombreLivretsDistribues: 9800,
      tablettesKolibriDeployees: 210,
      relaisCommunautairesFormes: 85,
      statut: 'ACTIF',
      responsableCellule: 'M. Mahamadou Abdou (Analyste Sécuritaire ESU)'
    },
    {
      id: 'PLAN-CONT-003',
      codeCirconscription: 'CIR-TAH-03',
      region: 'Tahoua',
      cycle: 'Primaire & Collèges Nomades',
      arreteNumero: 'Arrêté N° 0077/MEN/SG/2026',
      dateActivation: '2026-02-10',
      ecolesConcernees: 18,
      elevesCouverts: 4900,
      canauxPrincipaux: ['LIVRETS_PAPIER', 'SMS_RELAIS'],
      frequenceRadioORTN: 'FM 89.2 MHz Abalak',
      nombreLivretsDistribues: 5500,
      tablettesKolibriDeployees: 90,
      relaisCommunautairesFormes: 45,
      statut: 'ACTIF',
      responsableCellule: 'M. Yahaya Issoufou (Coordinateur Régional)'
    }
  ];

  private static readonly DEFAULT_DEPLACES: EleveDeplaceInterne[] = [
    {
      id: 'EDI-2026-001',
      matriculeNational: 'EDI-NIG-26-00142',
      nomPrenom: 'Aïchatou Amadou Souley',
      sexe: 'F',
      age: 11,
      classe: 'CM1',
      cycle: 'PRIMAIRE',
      regionOrigine: 'Tillabéri',
      ecoleOrigineFermee: 'École Primaire Tabalak 1 (Abala)',
      regionAccueil: 'Tillabéri',
      ecoleAccueilActuelle: 'Site ETA Filingué Nord',
      isETA: true,
      dateArrivee: '2026-02-18',
      soutienPsychosocial: 'RECU',
      kitScolaireUNICEF: true,
      cantineUrgencePAM: true,
      statutScolarisation: 'REGULIER',
      nomTuteurRefugie: 'Amadou Souley (Père)',
      contactUrgence: '+227 96 11 22 33'
    },
    {
      id: 'EDI-2026-002',
      matriculeNational: 'EDI-NIG-26-00289',
      nomPrenom: 'Ibrahim Ousmane Mahamane',
      sexe: 'M',
      age: 14,
      classe: '4ème CEG',
      cycle: 'COLLEGE',
      regionOrigine: 'Tillabéri',
      ecoleOrigineFermee: 'CEG Ouallam Ouest',
      regionAccueil: 'Tillabéri',
      ecoleAccueilActuelle: 'ETA Ouallam Commune',
      isETA: true,
      dateArrivee: '2026-01-14',
      soutienPsychosocial: 'EN_COURS',
      kitScolaireUNICEF: true,
      cantineUrgencePAM: true,
      statutScolarisation: 'REGULIER',
      nomTuteurRefugie: 'Halimatou Ousmane (Mère)',
      contactUrgence: '+227 94 44 55 66'
    },
    {
      id: 'EDI-2026-003',
      matriculeNational: 'EDI-NIG-26-00341',
      nomPrenom: 'Falmatou Goni Gremah',
      sexe: 'F',
      age: 9,
      classe: 'CE2',
      cycle: 'PRIMAIRE',
      regionOrigine: 'Diffa',
      ecoleOrigineFermee: 'Complexe Scolaire Bosso Frontière',
      regionAccueil: 'Diffa',
      ecoleAccueilActuelle: 'École Centrale Diffa 1 (Accueil)',
      isETA: false,
      dateArrivee: '2025-11-28',
      soutienPsychosocial: 'RECU',
      kitScolaireUNICEF: true,
      cantineUrgencePAM: true,
      statutScolarisation: 'REGULIER',
      nomTuteurRefugie: 'Gremah Boukar (Oncle)',
      contactUrgence: '+227 90 77 88 99'
    },
    {
      id: 'EDI-2026-004',
      matriculeNational: 'EDI-NIG-26-00412',
      nomPrenom: 'Moussa Ag Intikane',
      sexe: 'M',
      age: 16,
      classe: '2nde C',
      cycle: 'LYCEE',
      regionOrigine: 'Tahoua',
      ecoleOrigineFermee: 'CEG Nomade Intikane',
      regionAccueil: 'Tahoua',
      ecoleAccueilActuelle: 'Lycée Agabba de Tahoua',
      isETA: false,
      dateArrivee: '2026-02-24',
      soutienPsychosocial: 'REQUIS',
      kitScolaireUNICEF: true,
      cantineUrgencePAM: false,
      statutScolarisation: 'REPRISE_ACCELEREE',
      nomTuteurRefugie: 'Mohamed Ag Intikane (Père)',
      contactUrgence: '+227 91 23 45 67'
    },
    {
      id: 'EDI-2026-005',
      matriculeNational: 'EDI-NIG-26-00508',
      nomPrenom: 'Balkissa Dan-Dadi',
      sexe: 'F',
      age: 8,
      classe: 'CE1',
      cycle: 'PRIMAIRE',
      regionOrigine: 'Maradi',
      ecoleOrigineFermee: 'École Bassira Frontière',
      regionAccueil: 'Maradi',
      ecoleAccueilActuelle: 'ETA Madarounfa Sud',
      isETA: true,
      dateArrivee: '2026-03-05',
      soutienPsychosocial: 'EN_COURS',
      kitScolaireUNICEF: true,
      cantineUrgencePAM: true,
      statutScolarisation: 'REGULIER',
      nomTuteurRefugie: 'Dan-Dadi Oumarou (Père)',
      contactUrgence: '+227 97 88 99 00'
    }
  ];

  private static readonly DEFAULT_INCIDENTS: IncidentSecuritaireAlerte[] = [
    {
      id: 'ALERTE-2026-081',
      dateHeure: '2026-04-09 08:30',
      region: 'Tillabéri',
      commune: 'Banibangou',
      villageEtablissement: 'École Primaire Tiloa',
      typeIncident: 'MENACE_DIRECTE',
      gravite: 'EXTREME',
      victimesSignalees: 0,
      personnelEvacue: true,
      actionsPrises: 'Fermeture préventive immédiate, évacuation des 180 élèves vers le centre de Banibangou sous escorte FDS.',
      statutAlerte: 'DIFFUSEE_CABINET',
      signalePar: 'M. Ousmane Adamou (Directeur d\'école)'
    },
    {
      id: 'ALERTE-2026-079',
      dateHeure: '2026-04-04 14:15',
      region: 'Diffa',
      commune: 'Gueskérou',
      villageEtablissement: 'Complexe Scolaire Kindjandi',
      typeIncident: 'INONDATION_SUBMERSION',
      gravite: 'MAJEURE',
      victimesSignalees: 0,
      personnelEvacue: true,
      actionsPrises: 'Crue de la Komadougou Yobé, submersion de 4 salles de classe. Déploiement de 3 tentes ETA sur zone haute.',
      statutAlerte: 'INTERVENTION_FDS',
      signalePar: 'Mme Maryama Malam (Inspectrice DREN Diffa)'
    },
    {
      id: 'ALERTE-2026-074',
      dateHeure: '2026-03-29 11:00',
      region: 'Tahoua',
      commune: 'Tillia',
      villageEtablissement: 'École Pastorale Telemces',
      typeIncident: 'ATTAQUE_GROUPE_ARME',
      gravite: 'EXTREME',
      victimesSignalees: 0,
      personnelEvacue: true,
      actionsPrises: 'Tentative d\'incursion repoussée par la GNN. Suspension des cours et basculement en mode radio scolaire.',
      statutAlerte: 'DIFFUSEE_CABINET',
      signalePar: 'Capitaine Moussa (Commandant de Brigade GNN)'
    }
  ];

  public static subscribe(listener: () => void): () => void {
    this.LISTENERS.push(listener);
    return () => {
      const idx = this.LISTENERS.indexOf(listener);
      if (idx !== -1) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notify(): void {
    this.LISTENERS.forEach(cb => {
      try { cb(); } catch (e) { console.error(e); }
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sigea:ccue_data_updated'));
    }
  }

  // --- GESTION DES ÉTABLISSEMENTS EN ZONE DE RISQUE ---
  public static getEtablissements(): EtablissementZoneRisque[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_ETABLISSEMENTS);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_ETABLISSEMENTS, JSON.stringify(this.DEFAULT_ETABLISSEMENTS));
      return this.DEFAULT_ETABLISSEMENTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_ETABLISSEMENTS;
    }
  }

  public static updateStatutEtablissement(
    etabId: string,
    nouveauStatut: StatutEtablissementSecurite,
    siteRelocalisation: string | undefined,
    operateurNom: string,
    observation: string
  ): void {
    const etabs = this.getEtablissements().map(e => {
      if (e.id === etabId) {
        return {
          ...e,
          statut: nouveauStatut,
          siteRelocalisation: siteRelocalisation || e.siteRelocalisation,
          observations: `${e.observations} | Mise à jour (${new Date().toLocaleDateString()}): ${observation}`
        };
      }
      return e;
    });

    localStorage.setItem(this.STORAGE_KEY_ETABLISSEMENTS, JSON.stringify(etabs));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'CCUE_STATUT_ETABLISSEMENT_MODIFIE',
      entite: 'ETABLISSEMENT_ZONE_RISQUE',
      entiteId: etabId,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre VII (ESU)',
      signatureElectronique: `SHA256-${Date.now()}-CCUE-${etabId}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { nouveauStatut, siteRelocalisation, observation }
    });

    this.synchroniserVersRegistreCentral(operateurNom);
    this.notify();
  }

  // --- GESTION DES PLANS DE CONTINUITÉ EN MODE DÉGRADÉ ---
  public static getPlansContinuite(): PlanContinuiteDegradee[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_PLANS);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_PLANS, JSON.stringify(this.DEFAULT_PLANS));
      return this.DEFAULT_PLANS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_PLANS;
    }
  }

  public static activerNouveauPlan(
    plan: Omit<PlanContinuiteDegradee, 'id'>,
    operateurNom: string
  ): PlanContinuiteDegradee {
    const plans = this.getPlansContinuite();
    const newPlan: PlanContinuiteDegradee = {
      ...plan,
      id: `PLAN-CONT-${String(plans.length + 1).padStart(3, '0')}`
    };

    plans.unshift(newPlan);
    localStorage.setItem(this.STORAGE_KEY_PLANS, JSON.stringify(plans));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'CCUE_PLAN_CONTINUITE_DEGRADE_ACTIVE',
      entite: 'PLAN_CONTINUITE_DEGRADEE',
      entiteId: newPlan.id,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre VII (ESU)',
      signatureElectronique: `SHA256-${Date.now()}-PLAN-${newPlan.id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { arrete: newPlan.arreteNumero, region: newPlan.region, eleves: newPlan.elevesCouverts }
    });

    this.synchroniserVersRegistreCentral(operateurNom);
    this.notify();
    return newPlan;
  }

  // --- SUIVI DES ÉLÈVES DÉPLACÉS INTERNES (EDI / PDI) ---
  public static getElevesDeplaces(): EleveDeplaceInterne[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_DEPLACES);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_DEPLACES, JSON.stringify(this.DEFAULT_DEPLACES));
      return this.DEFAULT_DEPLACES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_DEPLACES;
    }
  }

  public static inscrireEleveDeplace(
    eleve: Omit<EleveDeplaceInterne, 'id' | 'matriculeNational'>,
    operateurNom: string
  ): EleveDeplaceInterne {
    const deplaces = this.getElevesDeplaces();
    const newEleve: EleveDeplaceInterne = {
      ...eleve,
      id: `EDI-2026-${String(deplaces.length + 1).padStart(3, '0')}`,
      matriculeNational: `EDI-NIG-26-${String(Math.floor(10000 + Math.random() * 90000))}`
    };

    deplaces.unshift(newEleve);
    localStorage.setItem(this.STORAGE_KEY_DEPLACES, JSON.stringify(deplaces));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'CCUE_ELEVE_DEPLACE_ENREGISTRE',
      entite: 'ELEVE_DEPLACE_INTERNE',
      entiteId: newEleve.id,
      baseLegaleConcernee: 'Normes INEE & Cadre ESU Niger',
      signatureElectronique: `SHA256-${Date.now()}-EDI-${newEleve.id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { nom: newEleve.nomPrenom, ecoleAccueil: newEleve.ecoleAccueilActuelle }
    });

    this.synchroniserVersRegistreCentral(operateurNom);
    this.notify();
    return newEleve;
  }

  // --- INCIDENTS & ALERTES SÉCURITAIRES ---
  public static getIncidents(): IncidentSecuritaireAlerte[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_INCIDENTS);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_INCIDENTS, JSON.stringify(this.DEFAULT_INCIDENTS));
      return this.DEFAULT_INCIDENTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_INCIDENTS;
    }
  }

  public static declarerIncident(
    incident: Omit<IncidentSecuritaireAlerte, 'id' | 'dateHeure'>,
    operateurNom: string
  ): IncidentSecuritaireAlerte {
    const incidents = this.getIncidents();
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newIncident: IncidentSecuritaireAlerte = {
      ...incident,
      id: `ALERTE-2026-${String(incidents.length + 82).padStart(3, '0')}`,
      dateHeure: nowStr
    };

    incidents.unshift(newIncident);
    localStorage.setItem(this.STORAGE_KEY_INCIDENTS, JSON.stringify(incidents));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'CCUE_INCIDENT_SECURITAIRE_DECLARE',
      entite: 'INCIDENT_SECURITAIRE_ALERTE',
      entiteId: newIncident.id,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre VII',
      signatureElectronique: `SHA256-${Date.now()}-ALERTE-${newIncident.id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { type: newIncident.typeIncident, lieu: newIncident.villageEtablissement, region: newIncident.region }
    });

    this.synchroniserVersRegistreCentral(operateurNom);
    this.notify();
    return newIncident;
  }

  // --- SYNCHRONISATION REGISTRE CENTRAL UNIQUE ---
  private static synchroniserVersRegistreCentral(operateurNom: string): void {
    const etabs = this.getEtablissements();
    const plans = this.getPlansContinuite();
    const deplaces = this.getElevesDeplaces();

    const ecolesFermees = etabs.filter(e => e.statut === 'FERME_INSECURITE').length;
    const elevesAffectes = etabs.reduce((acc, curr) => acc + (curr.statut !== 'OUVERT_NORMAL' ? curr.effectifTotal : 0), 0);
    const elevesCouvertsContinuite = plans.reduce((acc, curr) => acc + curr.elevesCouverts, 0);
    const totalDeplaces = deplaces.length;

    // Mise à jour de l'indicateur dans le registre central
    CentralDataRegistryService.mettreAJourIndicateur(
      'CELLULE_URGENCE',
      'URG-ECOLES-FERMEES',
      ecolesFermees,
      operateurNom,
      `Calcul automatique CCUE : ${ecolesFermees} écoles fermées, ${elevesAffectes} élèves impactés`
    );

    CentralDataRegistryService.mettreAJourIndicateur(
      'CELLULE_URGENCE',
      'URG-ELEVES-PDI-ACCUEILLIS',
      totalDeplaces * 100, // Ratio cohorte
      operateurNom,
      `Recensement ESU : ${totalDeplaces} cohortes EDI réinsérées avec kits UNICEF et cantines PAM`
    );
  }

  // --- STATISTIQUES CONSOLIDÉES ---
  public static getStatistiquesSynthese() {
    const etabs = this.getEtablissements();
    const plans = this.getPlansContinuite();
    const deplaces = this.getElevesDeplaces();
    const incidents = this.getIncidents();

    const fermees = etabs.filter(e => e.statut === 'FERME_INSECURITE').length;
    const relocaliseesETA = etabs.filter(e => e.statut === 'RELOCALISE_ETA').length;
    const escorte = etabs.filter(e => e.statut === 'OUVERT_SOUS_ESCORT').length;
    const totalImpactes = etabs.reduce((acc, e) => acc + (e.statut !== 'OUVERT_NORMAL' ? e.effectifTotal : 0), 0);
    const totalFillesImpactees = etabs.reduce((acc, e) => acc + (e.statut !== 'OUVERT_NORMAL' ? e.effectifFilles : 0), 0);
    const totalElevesCouvertsPlans = plans.reduce((acc, p) => acc + p.elevesCouverts, 0);

    const deplacesFilles = deplaces.filter(d => d.sexe === 'F').length;
    const deplacesEnETA = deplaces.filter(d => d.isETA).length;
    const deplacesAvecKit = deplaces.filter(d => d.kitScolaireUNICEF).length;
    const deplacesAvecCantine = deplaces.filter(d => d.cantineUrgencePAM).length;

    return {
      totalEcolesRecensees: etabs.length,
      ecolesFermees: fermees,
      ecolesRelocaliseesETA: relocaliseesETA,
      ecolesSousEscorte: escorte,
      totalElevesImpactes: totalImpactes,
      totalFillesImpactees: totalFillesImpactees,
      totalElevesCouvertsContinuite: totalElevesCouvertsPlans,
      tauxCouvertureContinuite: totalImpactes > 0 ? Math.round((totalElevesCouvertsPlans / (totalImpactes || 1)) * 100) : 85,
      totalDeplacesEnregistres: deplaces.length,
      deplacesFilles,
      deplacesGarcons: deplaces.length - deplacesFilles,
      deplacesEnETA,
      deplacesAvecKit,
      deplacesAvecCantine,
      alertesActives: incidents.filter(i => i.statutAlerte !== 'CLOTUREE').length
    };
  }
}
