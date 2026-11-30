/**
 * SIGEA-MEN Niger - Service Transversal 'Carrière, Mobilité & Prédiction Recrutement DRH'
 * Centralise les données d'avancement, de promotion et de mobilité du module Carrière & Promotion,
 * et les croise en temps réel avec les départs à la retraite (DRHDataService) et les mutations (MobiliteMutationsService)
 * pour modéliser les besoins prévisionnels en recrutement.
 */

import { DRHDataService, DossierDepartRetraite, MouvementPersonnel } from './drhDataService';
import { MobiliteMutationsService } from './mobiliteMutationsService';
import { AuditLogger } from './auditLogger';

export type CorpsCarriereId =
  | 'INSTITUTEUR_ADJOINT'
  | 'INSTITUTEUR'
  | 'PROFESSEUR_CEG'
  | 'PROFESSEUR_LYCEE';

export interface EnseignantCarriere {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  corps: CorpsCarriereId;
  echelonActuel: number; // 1 à 12
  indiceActuel: number;
  salaireBaseFcfa: number;
  dateDernierAvancement: string;
  ancienneteEchelonAnnees: number;
  noteAdministrative: number; // sur 20
  notePedagogique: number; // sur 20
  zoneDifficile: boolean;
  region: string;
  etablissement: string;
  estEligiblePromotion: boolean;
  rythmeAvancement: 'GRAND_CHOIX' | 'CHOIX' | 'ANCIENNETE';
  pointsTotal: number;
  // Champs de liaison prospective Mobilité & Retraite (DRH)
  horizonRetraiteAnnees?: number;
  intentionMobilite?: 'STABLE' | 'DEMANDE_MUTATION' | 'RECLASSEMENT_CORPS_SUP' | 'FIN_SEJOUR_ZONE_DIFFICILE';
  regionCibleMobilite?: string;
  specialite?: string;
}

const STORAGE_KEY_CARRIERE = 'sigea_carriere_promotion_agents_v1';
const CARRIERE_UPDATED_EVENT = 'sigea:carriere_data_updated';

export const INITIAL_ENSEIGNANTS_CARRIERE: EnseignantCarriere[] = [
  {
    id: 'ENS-01',
    matricule: 'ENS-NER-10492',
    nom: 'Sani',
    prenom: 'Ibrahim',
    corps: 'INSTITUTEUR',
    echelonActuel: 5,
    indiceActuel: 480,
    salaireBaseFcfa: 215000,
    dateDernierAvancement: '2023-10-01',
    ancienneteEchelonAnnees: 3,
    noteAdministrative: 18.5,
    notePedagogique: 17.5,
    zoneDifficile: true,
    region: 'Tillabéri',
    etablissement: 'EP Sakoïra',
    estEligiblePromotion: true,
    rythmeAvancement: 'GRAND_CHOIX',
    pointsTotal: 84.5,
    horizonRetraiteAnnees: 11,
    intentionMobilite: 'FIN_SEJOUR_ZONE_DIFFICILE',
    regionCibleMobilite: 'Niamey',
    specialite: 'Enseignement Fondamental'
  },
  {
    id: 'ENS-02',
    matricule: 'ENS-NER-08241',
    nom: 'Seyni',
    prenom: 'Aïchatou',
    corps: 'PROFESSEUR_LYCEE',
    echelonActuel: 7,
    indiceActuel: 620,
    salaireBaseFcfa: 310000,
    dateDernierAvancement: '2024-01-15',
    ancienneteEchelonAnnees: 2.6,
    noteAdministrative: 19.0,
    notePedagogique: 18.5,
    zoneDifficile: false,
    region: 'Niamey',
    etablissement: 'Lycée Kassaï',
    estEligiblePromotion: true,
    rythmeAvancement: 'GRAND_CHOIX',
    pointsTotal: 88.0,
    horizonRetraiteAnnees: 4,
    intentionMobilite: 'RECLASSEMENT_CORPS_SUP',
    regionCibleMobilite: 'Niamey',
    specialite: 'Sciences Physiques'
  },
  {
    id: 'ENS-03',
    matricule: 'ENS-NER-12903',
    nom: 'Boubacar',
    prenom: 'Salifou',
    corps: 'PROFESSEUR_CEG',
    echelonActuel: 3,
    indiceActuel: 380,
    salaireBaseFcfa: 185000,
    dateDernierAvancement: '2024-11-01',
    ancienneteEchelonAnnees: 1.8,
    noteAdministrative: 16.0,
    notePedagogique: 15.5,
    zoneDifficile: true,
    region: 'Diffa',
    etablissement: "CEG N'Guigmi",
    estEligiblePromotion: false,
    rythmeAvancement: 'CHOIX',
    pointsTotal: 69.5,
    horizonRetraiteAnnees: 18,
    intentionMobilite: 'DEMANDE_MUTATION',
    regionCibleMobilite: 'Zinder',
    specialite: 'Mathématiques'
  },
  {
    id: 'ENS-04',
    matricule: 'ENS-NER-07154',
    nom: 'Hamissou',
    prenom: 'Moussa',
    corps: 'INSTITUTEUR_ADJOINT',
    echelonActuel: 6,
    indiceActuel: 395,
    salaireBaseFcfa: 190000,
    dateDernierAvancement: '2023-04-12',
    ancienneteEchelonAnnees: 3.5,
    noteAdministrative: 17.0,
    notePedagogique: 16.5,
    zoneDifficile: true,
    region: 'Tahoua',
    etablissement: 'EP Illéla Centre',
    estEligiblePromotion: true,
    rythmeAvancement: 'CHOIX',
    pointsTotal: 78.0,
    horizonRetraiteAnnees: 9,
    intentionMobilite: 'FIN_SEJOUR_ZONE_DIFFICILE',
    regionCibleMobilite: 'Maradi',
    specialite: 'Enseignement Fondamental'
  },
  {
    id: 'ENS-05',
    matricule: 'ENS-NER-05419',
    nom: 'Garba',
    prenom: 'Mariama',
    corps: 'PROFESSEUR_CEG',
    echelonActuel: 9,
    indiceActuel: 575,
    salaireBaseFcfa: 278000,
    dateDernierAvancement: '2023-09-01',
    ancienneteEchelonAnnees: 3.2,
    noteAdministrative: 18.0,
    notePedagogique: 17.5,
    zoneDifficile: false,
    region: 'Maradi',
    etablissement: 'CEG 2 Maradi',
    estEligiblePromotion: true,
    rythmeAvancement: 'GRAND_CHOIX',
    pointsTotal: 85.0,
    horizonRetraiteAnnees: 2,
    intentionMobilite: 'RECLASSEMENT_CORPS_SUP',
    regionCibleMobilite: 'Maradi',
    specialite: 'Français & Lettres'
  },
  {
    id: 'ENS-06',
    matricule: 'ENS-NER-06388',
    nom: 'Abdou',
    prenom: 'Hassane',
    corps: 'INSTITUTEUR',
    echelonActuel: 10,
    indiceActuel: 590,
    salaireBaseFcfa: 264000,
    dateDernierAvancement: '2022-10-01',
    ancienneteEchelonAnnees: 4.0,
    noteAdministrative: 17.5,
    notePedagogique: 17.0,
    zoneDifficile: false,
    region: 'Zinder',
    etablissement: 'EP Birni Zinder',
    estEligiblePromotion: true,
    rythmeAvancement: 'CHOIX',
    pointsTotal: 81.2,
    horizonRetraiteAnnees: 1,
    intentionMobilite: 'STABLE',
    specialite: 'Direction Primaire'
  },
  {
    id: 'ENS-07',
    matricule: 'ENS-NER-11204',
    nom: 'Inoussa',
    prenom: 'Ramatou',
    corps: 'PROFESSEUR_LYCEE',
    echelonActuel: 4,
    indiceActuel: 510,
    salaireBaseFcfa: 255000,
    dateDernierAvancement: '2024-02-01',
    ancienneteEchelonAnnees: 2.7,
    noteAdministrative: 18.0,
    notePedagogique: 18.0,
    zoneDifficile: true,
    region: 'Agadez',
    etablissement: 'Lycée Agadez',
    estEligiblePromotion: true,
    rythmeAvancement: 'GRAND_CHOIX',
    pointsTotal: 86.0,
    horizonRetraiteAnnees: 15,
    intentionMobilite: 'FIN_SEJOUR_ZONE_DIFFICILE',
    regionCibleMobilite: 'Dosso',
    specialite: 'Mathématiques'
  },
  {
    id: 'ENS-08',
    matricule: 'ENS-NER-09115',
    nom: 'Souleymane',
    prenom: 'Kadi',
    corps: 'INSTITUTEUR',
    echelonActuel: 8,
    indiceActuel: 540,
    salaireBaseFcfa: 242000,
    dateDernierAvancement: '2023-06-15',
    ancienneteEchelonAnnees: 3.3,
    noteAdministrative: 17.0,
    notePedagogique: 16.5,
    zoneDifficile: false,
    region: 'Dosso',
    etablissement: 'EP Dogondoutchi 1',
    estEligiblePromotion: true,
    rythmeAvancement: 'CHOIX',
    pointsTotal: 75.5,
    horizonRetraiteAnnees: 3,
    intentionMobilite: 'DEMANDE_MUTATION',
    regionCibleMobilite: 'Niamey',
    specialite: 'Enseignement Fondamental'
  }
];

export class CarrierePromotionStorageService {
  static getEnseignants(): EnseignantCarriere[] {
    if (typeof window === 'undefined') return [...INITIAL_ENSEIGNANTS_CARRIERE];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CARRIERE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_CARRIERE, JSON.stringify(INITIAL_ENSEIGNANTS_CARRIERE));
    } catch {
      // ignore
    }
    return [...INITIAL_ENSEIGNANTS_CARRIERE];
  }

  static saveEnseignants(list: EnseignantCarriere[], actorName = 'DGRH'): void {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY_CARRIERE, JSON.stringify(list));
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent(CARRIERE_UPDATED_EVENT));
    }
    AuditLogger.log({
      login: actorName,
      role: 'ROLE_DIR_DRH',
      action: 'SYNC_CARRIERE_PROMOTION_DRH',
      entite: 'CARRIERE_PROMOTION',
      entiteId: `CARR-${Date.now()}`,
      donneesApres: JSON.stringify({ count: list.length }),
      statut: 'SUCCES'
    });
  }

  static validerPromotionAgent(id: string, actorName: string): EnseignantCarriere[] {
    const list = this.getEnseignants();
    const updated = list.map((e) => {
      if (e.id !== id) return e;
      const nextEchelon = Math.min(12, e.echelonActuel + 1);
      const gainIndice = e.rythmeAvancement === 'GRAND_CHOIX' ? 45 : e.rythmeAvancement === 'CHOIX' ? 40 : 35;
      return {
        ...e,
        echelonActuel: nextEchelon,
        indiceActuel: e.indiceActuel + gainIndice,
        salaireBaseFcfa: e.salaireBaseFcfa + Math.round(gainIndice * 620),
        dateDernierAvancement: new Date().toISOString().slice(0, 10),
        ancienneteEchelonAnnees: 0.1,
        estEligiblePromotion: false
      };
    });
    this.saveEnseignants(updated, actorName);
    return updated;
  }

  static subscribe(listener: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const handler = () => listener();
    window.addEventListener(CARRIERE_UPDATED_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(CARRIERE_UPDATED_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }
}

// --- MOTEUR PRÉDICTIF DE RECRUTEMENT DRH (RETRAITES + FLUX CARRIÈRE & MOBILITÉ) ---

export type ForecastHorizonYears = 3 | 5;
export type CorpsFilterId =
  | 'TOUS'
  | 'INSTITUTEURS'
  | 'PROFESSEURS_CEG'
  | 'PROFESSEURS_LYCEE'
  | 'INSPECTEURS_ENCADREMENT';

export interface DrhForecastParams {
  horizonAnnees: ForecastHorizonYears;
  regionFilter: string; // 'TOUTES' | region name
  corpsFilter: CorpsFilterId;
  tauxMobiliteSortantePct: number; // 5 .. 30
  tauxReclassementCarrierePct: number; // 0 .. 40 (promotions/changements de corps libérant le poste d'origine)
  tauxCouvertureCiblePct: number; // 70 .. 100
}

export interface AnnualRecruitmentProjection {
  annee: string;
  anneeIndex: number;
  departsRetraite: number;
  fluxMobiliteSortante: number;
  vacancesPromotionsCarriere: number;
  remplacementsInternes: number;
  besoinRecrutementNet: number;
  capaciteSortieEniEns: number;
  ecartARecruter: number;
  effectifCumuleARecruter: number;
}

export interface RegionalRecruitmentNeed {
  region: string;
  effectifEstime: number;
  departsRetraite: number;
  fluxMobiliteNetSortant: number;
  vacancesPromotions: number;
  besoinRecrutementNet: number;
  dossiersRetraiteActifs: number;
  dossiersCarriereMobilite: number;
  niveauTension: 'CRITIQUE' | 'ELEVEE' | 'MODEREE';
  filierePrioritaire: string;
}

export interface CorpsRecruitmentNeed {
  corpsId: Exclude<CorpsFilterId, 'TOUS'>;
  corpsLabel: string;
  effectifActuel: number;
  departsRetraite: number;
  fluxMobiliteSortante: number;
  vacancesPromotions: number;
  besoinRecrutementNet: number;
  canalRecrutement: string;
  partHorizonPct: number;
}

export interface DrhRecruitmentForecastResult {
  params: DrhForecastParams;
  totals: {
    effectifReference: number;
    totalDepartsRetraite: number;
    totalFluxMobiliteSortante: number;
    totalVacancesPromotions: number;
    totalRemplacementsInternes: number;
    totalRecrutementNet: number;
    moyenneAnnuelleRecrutement: number;
    capaciteEniEnsHorizon: number;
    deficitConcoursExterne: number;
  };
  sourceSignals: {
    dossiersRetraiteEnCours: number;
    mouvementsRetraiteDRH: number;
    mouvementsMobiliteDRH: number;
    agentsCarriereEligibles: number;
    agentsCarriereMobiliteZoneDifficile: number;
    demandesMutationDMM: number;
    totalPostesVacantsDMM: number;
  };
  annualProjections: AnnualRecruitmentProjection[];
  regionalBreakdown: RegionalRecruitmentNeed[];
  corpsBreakdown: CorpsRecruitmentNeed[];
  regionLaPlusTendue: RegionalRecruitmentNeed | null;
  corpsLePlusTendu: CorpsRecruitmentNeed | null;
}

interface RegionalBaseline {
  region: string;
  effectifTotal: number;
  tauxRetraiteBasePct: number; // Part annuelle départs retraite
  pressionMobiliteSortante: number; // Coefficient multiplicateur de départs nets (zones enclavées > zones urbaines)
  filierePrioritaire: string;
}

const REGIONAL_BASELINES: RegionalBaseline[] = [
  { region: 'Tillabéri', effectifTotal: 14200, tauxRetraiteBasePct: 1.48, pressionMobiliteSortante: 1.42, filierePrioritaire: 'Maths / Sciences Physiques & ESU' },
  { region: 'Tahoua', effectifTotal: 14850, tauxRetraiteBasePct: 1.52, pressionMobiliteSortante: 1.24, filierePrioritaire: 'Instituteurs Fondamental & SVT' },
  { region: 'Maradi', effectifTotal: 16100, tauxRetraiteBasePct: 1.45, pressionMobiliteSortante: 1.08, filierePrioritaire: 'Instituteurs Fondamental & Lettres' },
  { region: 'Zinder', effectifTotal: 15400, tauxRetraiteBasePct: 1.46, pressionMobiliteSortante: 1.15, filierePrioritaire: 'Primaire & Maths CEG' },
  { region: 'Dosso', effectifTotal: 10900, tauxRetraiteBasePct: 1.44, pressionMobiliteSortante: 0.94, filierePrioritaire: 'Professeurs CEG & Langues' },
  { region: 'Niamey', effectifTotal: 12180, tauxRetraiteBasePct: 1.72, pressionMobiliteSortante: 0.58, filierePrioritaire: 'Sciences Physiques & Philosophie Lycée' },
  { region: 'Diffa', effectifTotal: 4650, tauxRetraiteBasePct: 1.38, pressionMobiliteSortante: 1.56, filierePrioritaire: 'Fondamental Bilingue & Anglais' },
  { region: 'Agadez', effectifTotal: 4150, tauxRetraiteBasePct: 1.41, pressionMobiliteSortante: 1.48, filierePrioritaire: 'Maths & Physique-Chimie Lycée' }
];

interface CorpsBaseline {
  corpsId: Exclude<CorpsFilterId, 'TOUS'>;
  corpsLabel: string;
  effectifActuel: number;
  poidsRetraitePct: number; // Part dans les départs à la retraite
  poidsMobilitePct: number; // Part dans les mouvements de mobilité
  poidsPromotionVacancePct: number; // Part dans les vacances créées par promotion vers corps supérieur
  canalRecrutement: string;
}

const CORPS_BASELINES: CorpsBaseline[] = [
  {
    corpsId: 'INSTITUTEURS',
    corpsLabel: 'Instituteurs & Adjoints (B1-B2-C)',
    effectifActuel: 68270,
    poidsRetraitePct: 0.61,
    poidsMobilitePct: 0.54,
    poidsPromotionVacancePct: 0.44,
    canalRecrutement: 'Concours ENI & Intégration Contractuels'
  },
  {
    corpsId: 'PROFESSEURS_CEG',
    corpsLabel: 'Professeurs de CEG (Cadre A2)',
    effectifActuel: 14500,
    poidsRetraitePct: 0.21,
    poidsMobilitePct: 0.27,
    poidsPromotionVacancePct: 0.34,
    canalRecrutement: 'ENS Niamey / Zinder & Licences Sciences'
  },
  {
    corpsId: 'PROFESSEURS_LYCEE',
    corpsLabel: 'Professeurs Certifiés Lycée (A1)',
    effectifActuel: 8420,
    poidsRetraitePct: 0.13,
    poidsMobilitePct: 0.15,
    poidsPromotionVacancePct: 0.14,
    canalRecrutement: 'Recrutement Spécial Master & CAPES'
  },
  {
    corpsId: 'INSPECTEURS_ENCADREMENT',
    corpsLabel: 'Inspecteurs & Conseillers (A1)',
    effectifActuel: 1240,
    poidsRetraitePct: 0.05,
    poidsMobilitePct: 0.04,
    poidsPromotionVacancePct: 0.08,
    canalRecrutement: 'Concours Professionnel IEN / CAPED'
  }
];

function mapCarriereCorpsToGroup(corps: CorpsCarriereId): Exclude<CorpsFilterId, 'TOUS'> {
  if (corps === 'PROFESSEUR_CEG') return 'PROFESSEURS_CEG';
  if (corps === 'PROFESSEUR_LYCEE') return 'PROFESSEURS_LYCEE';
  return 'INSTITUTEURS';
}

function mapDrhCorpsToGroup(corps: string): Exclude<CorpsFilterId, 'TOUS'> {
  if (corps.includes('INSPECTEUR') || corps.includes('ADMINISTRATEUR')) return 'INSPECTEURS_ENCADREMENT';
  if (corps.includes('PROFESSEUR_CERTIFIE')) return 'PROFESSEURS_LYCEE';
  if (corps.includes('PROFESSEUR_CEG')) return 'PROFESSEURS_CEG';
  return 'INSTITUTEURS';
}

export class DrhRecruitmentForecastEngine {
  static subscribeAllSources(listener: () => void): () => void {
    const unsubDrh = DRHDataService.subscribe(listener);
    const unsubCarriere = CarrierePromotionStorageService.subscribe(listener);
    const handleStorage = () => listener();
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorage);
    }
    return () => {
      unsubDrh();
      unsubCarriere();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorage);
      }
    };
  }

  static computeForecast(params: DrhForecastParams): DrhRecruitmentForecastResult {
    const retraites: DossierDepartRetraite[] = DRHDataService.getDepartsRetraite();
    const mouvements: MouvementPersonnel[] = DRHDataService.getMouvements();
    const carriereAgents: EnseignantCarriere[] = CarrierePromotionStorageService.getEnseignants();
    const dmmDemandes = MobiliteMutationsService.getDemandes();
    const dmmBesoins = MobiliteMutationsService.getBesoinsParRegion();

    const dossiersRetraiteEnCours = retraites.length;
    const mouvementsRetraiteDRH = mouvements.filter((m) => m.typeMouvement === 'DEPART_RETRAITE').length;
    const mouvementsMobiliteDRH = mouvements.filter(
      (m) =>
        m.typeMouvement === 'MUTATION_INTER_REGIONALE' ||
        m.typeMouvement === 'REDEPLOIEMENT_URGENCE' ||
        m.typeMouvement === 'DETACHEMENT'
    ).length;

    const agentsCarriereEligibles = carriereAgents.filter((a) => a.estEligiblePromotion).length;
    const agentsCarriereMobiliteZoneDifficile = carriereAgents.filter(
      (a) =>
        a.intentionMobilite === 'FIN_SEJOUR_ZONE_DIFFICILE' ||
        a.intentionMobilite === 'DEMANDE_MUTATION'
    ).length;
    const agentsPromotionCorpsSup = carriereAgents.filter(
      (a) => a.intentionMobilite === 'RECLASSEMENT_CORPS_SUP'
    ).length;

    const totalPostesVacantsDMM = dmmBesoins.reduce((acc, b) => acc + b.nombrePostesVacants, 0);

    // Facteur dynamique issu des signaux réels des modules Carrière & Mobilité & Retraites
    const careerMobilityPressureMultiplier =
      1 +
      (agentsCarriereMobiliteZoneDifficile * 0.03 +
        dmmDemandes.length * 0.02 +
        mouvementsMobiliteDRH * 0.025);
    const retirementSignalMultiplier =
      1 + (dossiersRetraiteEnCours * 0.015 + mouvementsRetraiteDRH * 0.02);
    const promotionVacancyMultiplier =
      1 + (agentsCarriereEligibles * 0.02 + agentsPromotionCorpsSup * 0.035);

    const corpsWeightsMap = new Map(CORPS_BASELINES.map((c) => [c.corpsId, c]));
    const selectedCorpsBaseline =
      params.corpsFilter === 'TOUS' ? null : corpsWeightsMap.get(params.corpsFilter) || null;

    const corpsRetraiteShare = selectedCorpsBaseline ? selectedCorpsBaseline.poidsRetraitePct : 1;
    const corpsMobiliteShare = selectedCorpsBaseline ? selectedCorpsBaseline.poidsMobilitePct : 1;
    const corpsPromoShare = selectedCorpsBaseline ? selectedCorpsBaseline.poidsPromotionVacancePct : 1;

    // 1. Calcul par Région
    const regionalAll: RegionalRecruitmentNeed[] = REGIONAL_BASELINES.map((base) => {
      const regRetraitesDossiers = retraites.filter((r) => r.region === base.region).length;
      const regCarriereAgents = carriereAgents.filter((a) => a.region === base.region);
      const regDmmBesoin = dmmBesoins.find((b) => b.region === base.region);
      const regOutflowMouv = mouvements.filter(
        (m) => m.regionOrigine === base.region && m.regionDestination !== base.region
      ).length;

      const regRetraiteWeight =
        (base.effectifTotal * (base.tauxRetraiteBasePct / 100)) *
        retirementSignalMultiplier *
        (1 + regRetraitesDossiers * 0.04) *
        corpsRetraiteShare;

      // Départs cumulés sur l'horizon (croissance démographique des cohortes ~ +3.8% / an)
      let horizonFactor = 0;
      for (let i = 0; i < params.horizonAnnees; i++) {
        horizonFactor += Math.pow(1.038, i);
      }

      const departsRetraite = Math.round(regRetraiteWeight * horizonFactor);

      // Flux net de mobilité sortante identifié via Carrière & Promotion + DMM
      const carriereRegOutflowSignals = regCarriereAgents.filter(
        (a) =>
          a.intentionMobilite === 'FIN_SEJOUR_ZONE_DIFFICILE' ||
          a.intentionMobilite === 'DEMANDE_MUTATION'
      ).length;
      const baseMobilityFlow =
        base.effectifTotal *
        (params.tauxMobiliteSortantePct / 100) *
        0.14 *
        base.pressionMobiliteSortante *
        careerMobilityPressureMultiplier *
        (1 + (carriereRegOutflowSignals + regOutflowMouv) * 0.08) *
        corpsMobiliteShare;
      const fluxMobiliteNetSortant = Math.round(baseMobilityFlow * (params.horizonAnnees / 3));

      // Vacances induites par avancement/reclassement de corps dans Carrière & Promotion
      const carrierePromoSignals = regCarriereAgents.filter((a) => a.estEligiblePromotion).length;
      const vacancesPromotions = Math.round(
        base.effectifTotal *
          ((10 + params.tauxReclassementCarrierePct) / 100) *
          0.028 *
          promotionVacancyMultiplier *
          (1 + carrierePromoSignals * 0.05) *
          corpsPromoShare *
          (params.horizonAnnees / 3)
      );

      const dmmVacancyBoost = regDmmBesoin ? Math.round(regDmmBesoin.besoinRecrutementNouveau * 0.25) : 0;
      const totalGrossNeed = departsRetraite + fluxMobiliteNetSortant + vacancesPromotions + dmmVacancyBoost;
      // Part couverte par redéploiement interne (~22% des flux de mobilité reviennent équilibrer)
      const internalOffset = Math.round(fluxMobiliteNetSortant * 0.22);
      const besoinRecrutementNet = Math.max(
        0,
        Math.round((totalGrossNeed - internalOffset) * (params.tauxCouvertureCiblePct / 100))
      );

      const tensionRatio = besoinRecrutementNet / Math.max(1, base.effectifTotal);
      const niveauTension: 'CRITIQUE' | 'ELEVEE' | 'MODEREE' =
        tensionRatio >= 0.085 || base.region === 'Tillabéri' || base.region === 'Diffa'
          ? 'CRITIQUE'
          : tensionRatio >= 0.068
          ? 'ELEVEE'
          : 'MODEREE';

      return {
        region: base.region,
        effectifEstime: Math.round(
          base.effectifTotal * (selectedCorpsBaseline ? selectedCorpsBaseline.effectifActuel / 92430 : 1)
        ),
        departsRetraite,
        fluxMobiliteNetSortant,
        vacancesPromotions,
        besoinRecrutementNet,
        dossiersRetraiteActifs: regRetraitesDossiers + mouvements.filter((m) => m.regionOrigine === base.region && m.typeMouvement === 'DEPART_RETRAITE').length,
        dossiersCarriereMobilite: regCarriereAgents.length + (regDmmBesoin ? 1 : 0) + regOutflowMouv,
        niveauTension,
        filierePrioritaire: base.filierePrioritaire
      };
    });

    const filteredRegional =
      params.regionFilter === 'TOUTES'
        ? regionalAll
        : regionalAll.filter((r) => r.region === params.regionFilter);

    const effectifReference = filteredRegional.reduce((s, r) => s + r.effectifEstime, 0);
    const totalDepartsRetraite = filteredRegional.reduce((s, r) => s + r.departsRetraite, 0);
    const totalFluxMobiliteSortante = filteredRegional.reduce((s, r) => s + r.fluxMobiliteNetSortant, 0);
    const totalVacancesPromotions = filteredRegional.reduce((s, r) => s + r.vacancesPromotions, 0);
    const totalRecrutementNet = filteredRegional.reduce((s, r) => s + r.besoinRecrutementNet, 0);
    const totalRemplacementsInternes = Math.round(totalFluxMobiliteSortante * 0.22);

    // 2. Projection Annuelle (3 ou 5 ans) pour Recharts ComposedChart / StackedBar
    const annualYears = ['2026-2027', '2027-2028', '2028-2029', '2029-2030', '2030-2031'].slice(
      0,
      params.horizonAnnees
    );
    const yearShares3 = [0.31, 0.34, 0.35];
    const yearShares5 = [0.175, 0.19, 0.20, 0.212, 0.223];
    const shares = params.horizonAnnees === 3 ? yearShares3 : yearShares5;

    // Capacité annuelle de sortie ENI / ENS proportionnelle au périmètre régional/corps
    const scopeShare = effectifReference / 92430;
    const annualEniEnsBase = Math.round(1380 * Math.max(0.08, scopeShare));

    let cumulRecrut = 0;
    const annualProjections: AnnualRecruitmentProjection[] = annualYears.map((annee, idx) => {
      const share = shares[idx];
      const dep = Math.round(totalDepartsRetraite * share);
      const mob = Math.round(totalFluxMobiliteSortante * share);
      const prom = Math.round(totalVacancesPromotions * share);
      const rempInt = Math.round(mob * 0.22);
      const net = Math.max(0, Math.round((dep + mob + prom - rempInt) * (params.tauxCouvertureCiblePct / 100)));
      const capacite = Math.round(annualEniEnsBase * (1 + idx * 0.04));
      cumulRecrut += net;

      return {
        annee,
        anneeIndex: idx + 1,
        departsRetraite: dep,
        fluxMobiliteSortante: mob,
        vacancesPromotionsCarriere: prom,
        remplacementsInternes: rempInt,
        besoinRecrutementNet: net,
        capaciteSortieEniEns: capacite,
        ecartARecruter: Math.max(0, net - capacite),
        effectifCumuleARecruter: cumulRecrut
      };
    });

    // 3. Répartition par Corps & Spécialité
    const regionalShareFactor =
      params.regionFilter === 'TOUTES'
        ? 1
        : Math.max(
            0.04,
            (REGIONAL_BASELINES.find((b) => b.region === params.regionFilter)?.effectifTotal || 10000) / 92430
          );

    const corpsAll: CorpsRecruitmentNeed[] = CORPS_BASELINES.map((c) => {
      const matchingCarriere = carriereAgents.filter(
        (a) =>
          mapCarriereCorpsToGroup(a.corps) === c.corpsId &&
          (params.regionFilter === 'TOUTES' || a.region === params.regionFilter)
      ).length;
      const matchingRetraites = retraites.filter(
        (r) =>
          mapDrhCorpsToGroup(r.corpsGrade) === c.corpsId &&
          (params.regionFilter === 'TOUTES' || r.region === params.regionFilter)
      ).length;

      const baseScale = regionalShareFactor * (params.horizonAnnees / 3);
      const dep = Math.round(4120 * c.poidsRetraitePct * baseScale * (1 + matchingRetraites * 0.04));
      const mob = Math.round(
        1860 *
          (params.tauxMobiliteSortantePct / 15) *
          c.poidsMobilitePct *
          baseScale *
          (1 + matchingCarriere * 0.03)
      );
      const prom = Math.round(
        980 *
          ((10 + params.tauxReclassementCarrierePct) / 25) *
          c.poidsPromotionVacancePct *
          baseScale
      );
      const net = Math.max(0, Math.round((dep + mob * 0.78 + prom) * (params.tauxCouvertureCiblePct / 100)));

      return {
        corpsId: c.corpsId,
        corpsLabel: c.corpsLabel,
        effectifActuel: Math.round(c.effectifActuel * regionalShareFactor),
        departsRetraite: dep,
        fluxMobiliteSortante: mob,
        vacancesPromotions: prom,
        besoinRecrutementNet: net,
        canalRecrutement: c.canalRecrutement,
        partHorizonPct: 0
      };
    });

    const filteredCorps =
      params.corpsFilter === 'TOUS'
        ? corpsAll
        : corpsAll.filter((c) => c.corpsId === params.corpsFilter);

    const corpsSum = Math.max(
      1,
      filteredCorps.reduce((s, c) => s + c.besoinRecrutementNet, 0)
    );
    const corpsBreakdown = filteredCorps.map((c) => ({
      ...c,
      partHorizonPct: Math.round((c.besoinRecrutementNet / corpsSum) * 1000) / 10
    }));

    const capaciteEniEnsHorizon = annualProjections.reduce((s, a) => s + a.capaciteSortieEniEns, 0);
    const sortedRegions = [...filteredRegional].sort((a, b) => b.besoinRecrutementNet - a.besoinRecrutementNet);
    const sortedCorps = [...corpsBreakdown].sort((a, b) => b.besoinRecrutementNet - a.besoinRecrutementNet);

    return {
      params,
      totals: {
        effectifReference,
        totalDepartsRetraite,
        totalFluxMobiliteSortante,
        totalVacancesPromotions,
        totalRemplacementsInternes,
        totalRecrutementNet,
        moyenneAnnuelleRecrutement: Math.round(totalRecrutementNet / params.horizonAnnees),
        capaciteEniEnsHorizon,
        deficitConcoursExterne: Math.max(0, totalRecrutementNet - capaciteEniEnsHorizon)
      },
      sourceSignals: {
        dossiersRetraiteEnCours,
        mouvementsRetraiteDRH,
        mouvementsMobiliteDRH,
        agentsCarriereEligibles,
        agentsCarriereMobiliteZoneDifficile,
        demandesMutationDMM: dmmDemandes.length,
        totalPostesVacantsDMM
      },
      annualProjections,
      regionalBreakdown: sortedRegions,
      corpsBreakdown: sortedCorps,
      regionLaPlusTendue: sortedRegions[0] || null,
      corpsLePlusTendu: sortedCorps[0] || null
    };
  }

  // ============================================================================
  // 2. MOTEUR D'ALERTES PROACTIVES RH & MOBILITÉ (ANTICIPATION POSTES VACANTS)
  // ============================================================================

  static readonly STORAGE_PROACTIVE_ALERTS_STATE = 'sigea_drh_proactive_vacancy_alerts_state_v1';
  static readonly PROACTIVE_ALERTS_EVENT = 'sigea:proactive_vacancy_alerts_updated';

  static getProactiveState(): {
    launchedIds: string[];
    broadcastedIds: string[];
    lastScanAt: string;
  } {
    const fallback = {
      launchedIds: [] as string[],
      broadcastedIds: [] as string[],
      lastScanAt: new Date().toISOString()
    };
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(this.STORAGE_PROACTIVE_ALERTS_STATE);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        launchedIds: Array.isArray(parsed?.launchedIds) ? parsed.launchedIds : [],
        broadcastedIds: Array.isArray(parsed?.broadcastedIds) ? parsed.broadcastedIds : [],
        lastScanAt: typeof parsed?.lastScanAt === 'string' ? parsed.lastScanAt : fallback.lastScanAt
      };
    } catch {
      return fallback;
    }
  }

  private static saveProactiveState(state: {
    launchedIds: string[];
    broadcastedIds: string[];
    lastScanAt: string;
  }): void {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(this.STORAGE_PROACTIVE_ALERTS_STATE, JSON.stringify(state));
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new CustomEvent(this.PROACTIVE_ALERTS_EVENT));
    }
  }

  static subscribeProactiveAlerts(listener: () => void): () => void {
    const unsubAll = this.subscribeAllSources(listener);
    if (typeof window === 'undefined') return unsubAll;
    const handler = () => listener();
    window.addEventListener(this.PROACTIVE_ALERTS_EVENT, handler);
    return () => {
      unsubAll();
      window.removeEventListener(this.PROACTIVE_ALERTS_EVENT, handler);
    };
  }

  static getProactiveVacancyAlerts(): ProactiveVacancyAlert[] {
    const retraites = DRHDataService.getDepartsRetraite();
    const mouvements = DRHDataService.getMouvements();
    const carriereAgents = CarrierePromotionStorageService.getEnseignants();
    const dmmDemandes = MobiliteMutationsService.getDemandes();
    const dmmBesoins = MobiliteMutationsService.getBesoinsParRegion();
    const state = this.getProactiveState();

    const alerts: ProactiveVacancyAlert[] = [];

    // Signal 1 : Départs imminents en zone difficile / fins de séjour identifiés dans Carrière + DMM
    const tillaberiSignals =
      carriereAgents.filter((a) => a.region === 'Tillabéri' && a.intentionMobilite !== 'STABLE').length +
      dmmDemandes.filter((d) => d.regionActuelle === 'Tillabéri').length +
      mouvements.filter((m) => m.regionOrigine === 'Tillabéri' && m.regionDestination !== 'Tillabéri').length;
    const tillaberiDmm = dmmBesoins.find((b) => b.region === 'Tillabéri');

    alerts.push({
      id: 'VAC-PROACT-TIL-SCI',
      titre: 'Déficit imminent en Mathématiques & Sciences Physiques — DREN Tillabéri',
      region: 'Tillabéri',
      corpsOuDiscipline: 'Professeurs CEG & Lycée (Sciences)',
      motifPrincipal: 'EXODE_ZONE_DIFFICILE',
      severite: 'CRITIQUE',
      horizonJours: 45,
      postesVacantsAnticipes: 84 + tillaberiSignals * 3 + (tillaberiDmm ? Math.round(tillaberiDmm.besoinRecrutementNouveau * 0.15) : 0),
      tendanceVariationPct: 24,
      agentsIdentifies: Math.max(4, tillaberiSignals * 6),
      sourceAnalyse: 'Croisement Carrière (Fins séjour 3 ans+) · Mouvements ESU · Besoins DMM',
      actionRecommandee: 'Pré-affecter la cohorte ENS Sciences et ouvrir un redéploiement incitatif avant la rentrée.',
      targetModule: 'DRH',
      targetSubModule: 'drh_sankey_mobilite',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-TIL-SCI')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-TIL-SCI')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    // Signal 2 : Départs à la retraite sans plan de remplacement ou imminents
    const zinderRetraites = retraites.filter((r) => r.region === 'Zinder');
    const aPlanifierCount = retraites.filter((r) => r.planRemplacement.statutRemplacement === 'A_PLANIFIER').length;
    alerts.push({
      id: 'VAC-PROACT-ZIN-RET',
      titre: 'Vague de départs à la retraite non encore arbitrés — DREN Zinder',
      region: 'Zinder',
      corpsOuDiscipline: 'Professeurs CEG (Maths) & Instituteurs B1',
      motifPrincipal: 'RETRAITE_IMMINENTE',
      severite: aPlanifierCount > 0 ? 'CRITIQUE' : 'HAUTE',
      horizonJours: 60,
      postesVacantsAnticipes: 62 + zinderRetraites.length * 8 + aPlanifierCount * 6,
      tendanceVariationPct: 19,
      agentsIdentifies: Math.max(6, zinderRetraites.length * 4 + carriereAgents.filter((a) => a.region === 'Zinder' && (a.horizonRetraiteAnnees ?? 10) <= 3).length * 5),
      sourceAnalyse: 'Registre Retraites DRH (60 ans / 30 ans) · Dossiers MEF à planifier',
      actionRecommandee: 'Valider les plans de remplacement MEF/ENI et déclencher le vivier de suppléants.',
      targetModule: 'DRH',
      targetSubModule: 'drh_retraite',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-ZIN-RET')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-ZIN-RET')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    // Signal 3 : Déséquilibre net de mobilité inter-DREN sur Diffa
    const diffaOutflow =
      carriereAgents.filter((a) => a.region === 'Diffa' && a.intentionMobilite !== 'STABLE').length +
      dmmDemandes.filter((d) => d.regionActuelle === 'Diffa').length;
    alerts.push({
      id: 'VAC-PROACT-DIF-MOB',
      titre: 'Solde migratoire négatif élevé sur le Fondamental — DREN Diffa',
      region: 'Diffa',
      corpsOuDiscipline: 'Instituteurs Titulaires B2 & Adjoints',
      motifPrincipal: 'DESEQUILIBRE_MUTATIONS',
      severite: 'CRITIQUE',
      horizonJours: 75,
      postesVacantsAnticipes: 95 + diffaOutflow * 7,
      tendanceVariationPct: 28,
      agentsIdentifies: Math.max(8, diffaOutflow * 9),
      sourceAnalyse: 'Matrice Mutations DMM · Intentions mobilité zone difficile Carrière',
      actionRecommandee: 'Contingenter les départs non compensés et affecter en priorité la sortie de promotion ENI Diffa.',
      targetModule: 'MOBILITE_MUTATIONS',
      targetSubModule: 'mut_besoins',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-DIF-MOB')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-DIF-MOB')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    // Signal 4 : Vacances induites par promotions / reclassements de corps (Carrière & Promotion)
    const reclassementsCount = carriereAgents.filter(
      (a) => a.intentionMobilite === 'RECLASSEMENT_CORPS_SUP' || a.estEligiblePromotion
    ).length;
    alerts.push({
      id: 'VAC-PROACT-MAR-PRO',
      titre: 'Postes libérés par reclassement de corps (CEG ➔ Lycée) — DREN Maradi',
      region: 'Maradi',
      corpsOuDiscipline: 'Professeurs CEG (Français & Lettres)',
      motifPrincipal: 'RECLASSEMENT_PROMOTION',
      severite: reclassementsCount >= 5 ? 'HAUTE' : 'VIGILANCE',
      horizonJours: 110,
      postesVacantsAnticipes: 48 + reclassementsCount * 5,
      tendanceVariationPct: 16,
      agentsIdentifies: Math.max(5, reclassementsCount * 4),
      sourceAnalyse: 'Tableau Avancements Carrière & Promotion · Commission Paritaire CAP',
      actionRecommandee: 'Prévoir la compensation simultanée des chaires de CEG dès la signature des arrêtés de promotion.',
      targetModule: 'CARRIERE_PROMOTION',
      targetSubModule: 'carr_promotions',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-MAR-PRO')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-MAR-PRO')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    // Signal 5 : Retraites imminentes encadrement & primaire à Tahoua
    const tahouaSignals =
      retraites.filter((r) => r.region === 'Tahoua').length +
      carriereAgents.filter((a) => a.region === 'Tahoua').length;
    alerts.push({
      id: 'VAC-PROACT-TAH-ENC',
      titre: 'Renouvellement d’encadrement & Primaire Rural — DREN Tahoua',
      region: 'Tahoua',
      corpsOuDiscipline: 'Inspecteurs ICEP & Instituteurs B1/B2',
      motifPrincipal: 'RETRAITE_IMMINENTE',
      severite: 'HAUTE',
      horizonJours: 95,
      postesVacantsAnticipes: 74 + tahouaSignals * 6,
      tendanceVariationPct: 15,
      agentsIdentifies: Math.max(5, tahouaSignals * 5),
      sourceAnalyse: 'Suivi Retraites DRH · Bonifications zones enclavées (Illéla / Abalak)',
      actionRecommandee: 'Ouvrir les postes au concours professionnel IEN/CP et flécher 40 postes ENI Tahoua.',
      targetModule: 'DRH',
      targetSubModule: 'drh_prediction_recrutement',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-TAH-ENC')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-TAH-ENC')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    // Signal 6 : Rapprochement conjoint & attrition vers Niamey / Dosso
    const agadezSignals =
      carriereAgents.filter((a) => a.region === 'Agadez' && a.intentionMobilite !== 'STABLE').length +
      dmmDemandes.filter((d) => d.regionActuelle === 'Agadez').length;
    alerts.push({
      id: 'VAC-PROACT-AGA-SCI',
      titre: 'Tension sur les disciplines scientifiques en zones nord — DREN Agadez',
      region: 'Agadez',
      corpsOuDiscipline: 'Professeurs Certifiés Maths & Physique',
      motifPrincipal: 'EXODE_ZONE_DIFFICILE',
      severite: 'HAUTE',
      horizonJours: 120,
      postesVacantsAnticipes: 36 + agadezSignals * 6,
      tendanceVariationPct: 14,
      agentsIdentifies: Math.max(3, agadezSignals * 5),
      sourceAnalyse: 'Parcours Mobilité Carrière · Vœux de mutation vers Dosso/Niamey',
      actionRecommandee: 'Activer un recrutement spécial sur titre (Master) assorti d’une prime d’installation zone nord.',
      targetModule: 'RECRUTEMENT_ENSEIGNANTS',
      targetSubModule: 'recrut_appels',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-AGA-SCI')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-AGA-SCI')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    // Signal 7 : Rajeunissement des chaires de spécialité à Niamey (départs retraite 60 ans)
    const niameyRetraites = retraites.filter((r) => r.region === 'Niamey').length;
    alerts.push({
      id: 'VAC-PROACT-NIA-LYC',
      titre: 'Départs à la retraite en Lycées Secondaires — DREN Niamey',
      region: 'Niamey',
      corpsOuDiscipline: 'Professeurs Certifiés A1 (Physique & Philo)',
      motifPrincipal: 'RETRAITE_IMMINENTE',
      severite: 'VIGILANCE',
      horizonJours: 150,
      postesVacantsAnticipes: 42 + niameyRetraites * 5,
      tendanceVariationPct: 11,
      agentsIdentifies: Math.max(4, niameyRetraites * 4 + 3),
      sourceAnalyse: 'Cohorte 1966-1967 DRH · Flux entrants couverts partiellement par mutations',
      actionRecommandee: 'Équilibrer par les demandes de mutation à haut barème déjà instruites dans la DMM.',
      targetModule: 'DRH',
      targetSubModule: 'drh_sankey_mobilite',
      statutAnticipation: state.launchedIds.includes('VAC-PROACT-NIA-LYC')
        ? 'PLAN_LANCE'
        : state.broadcastedIds.includes('VAC-PROACT-NIA-LYC')
        ? 'DIFFUSEE'
        : 'NOUVELLE'
    });

    const severiteOrder = { CRITIQUE: 0, HAUTE: 1, VIGILANCE: 2 };
    return alerts.sort(
      (a, b) =>
        severiteOrder[a.severite] - severiteOrder[b.severite] || a.horizonJours - b.horizonJours
    );
  }

  static launchProactiveVacancyPlan(alertId: string, actorLogin: string): void {
    const state = this.getProactiveState();
    if (!state.launchedIds.includes(alertId)) {
      state.launchedIds.push(alertId);
    }
    state.lastScanAt = new Date().toISOString();
    this.saveProactiveState(state);

    AuditLogger.log({
      login: actorLogin,
      role: 'ROLE_DIR_DRH',
      action: 'LANCEMENT_PLAN_ANTICIPATION_VACANCE_RH',
      entite: 'PROACTIVE_VACANCY_ALERT',
      entiteId: alertId,
      statut: 'SUCCES'
    });
  }

  static markAlertBroadcasted(alertId: string, actorLogin: string): void {
    const state = this.getProactiveState();
    if (!state.broadcastedIds.includes(alertId)) {
      state.broadcastedIds.push(alertId);
    }
    this.saveProactiveState(state);

    AuditLogger.log({
      login: actorLogin,
      role: 'ROLE_DIR_DRH',
      action: 'DIFFUSION_ALERTE_PROACTIVE_RH',
      entite: 'PROACTIVE_VACANCY_ALERT',
      entiteId: alertId,
      statut: 'SUCCES'
    });
  }

  static runProactiveVacancyScan(actorLogin: string): {
    totalAlerts: number;
    criticalCount: number;
    anticipatedVacancies: number;
    scannedAt: string;
  } {
    const state = this.getProactiveState();
    state.lastScanAt = new Date().toISOString();
    this.saveProactiveState(state);

    const alerts = this.getProactiveVacancyAlerts();
    const summary = {
      totalAlerts: alerts.length,
      criticalCount: alerts.filter((a) => a.severite === 'CRITIQUE').length,
      anticipatedVacancies: alerts.reduce((s, a) => s + a.postesVacantsAnticipes, 0),
      scannedAt: state.lastScanAt
    };

    AuditLogger.log({
      login: actorLogin,
      role: 'ROLE_DIR_DRH',
      action: 'SCAN_TENDANCES_RH_MOBILITE',
      entite: 'DRH_PROACTIVE_SCAN',
      entiteId: `SCAN-${Date.now()}`,
      donneesApres: JSON.stringify(summary),
      statut: 'SUCCES'
    });

    return summary;
  }

  // ============================================================================
  // 3. VISUALISATION SANKEY : PARCOURS DE MOBILITÉ INTER-DREN (DRH)
  // ============================================================================

  static computeInterDrenSankey(options?: {
    mode?: SankeyDisplayMode;
    regionFocus?: string; // 'TOUTES' ou nom d'une DREN
    motifFilter?: string; // 'TOUS' ou motif précis
  }): DrhSankeyDataset {
    const mode: SankeyDisplayMode = options?.mode || 'DIRECT_DREN';
    const regionFocus = options?.regionFocus || 'TOUTES';
    const motifFilter = options?.motifFilter || 'TOUS';

    const mouvements = DRHDataService.getMouvements();
    const dmmDemandes = MobiliteMutationsService.getDemandes();
    const carriereAgents = CarrierePromotionStorageService.getEnseignants();

    // Corridors structurels annuels observés + amplifiés en direct par les dossiers actifs DRH/DMM/Carrière
    const baseCorridors: Array<{
      origine: string;
      destination: string;
      motif: MobilityMotifCategory;
      volumeBase: number;
      corpsDominant: string;
    }> = [
      { origine: 'Tillabéri', destination: 'Niamey', motif: 'FIN_SEJOUR_ZONE_DIFFICILE', volumeBase: 148, corpsDominant: 'Professeurs CEG & Instituteurs' },
      { origine: 'Tillabéri', destination: 'Dosso', motif: 'RAPPROCHEMENT_CONJOINT', volumeBase: 54, corpsDominant: 'Instituteurs Titulaires B2' },
      { origine: 'Tillabéri', destination: 'Tahoua', motif: 'NECESSITE_SERVICE_ESU', volumeBase: 28, corpsDominant: 'Professeurs Certifiés A1' },
      { origine: 'Diffa', destination: 'Zinder', motif: 'FIN_SEJOUR_ZONE_DIFFICILE', volumeBase: 92, corpsDominant: 'Professeurs CEG (Maths/Lettres)' },
      { origine: 'Diffa', destination: 'Maradi', motif: 'FIN_SEJOUR_ZONE_DIFFICILE', volumeBase: 46, corpsDominant: 'Instituteurs Fondamental' },
      { origine: 'Diffa', destination: 'Niamey', motif: 'RAPPROCHEMENT_CONJOINT', volumeBase: 38, corpsDominant: 'Professeurs Lycée A1' },
      { origine: 'Tahoua', destination: 'Niamey', motif: 'RAPPROCHEMENT_CONJOINT', volumeBase: 76, corpsDominant: 'Instituteurs Principaux B1' },
      { origine: 'Tahoua', destination: 'Maradi', motif: 'CONVENANCE_PROMOTION', volumeBase: 64, corpsDominant: 'Professeurs CEG A2' },
      { origine: 'Tahoua', destination: 'Dosso', motif: 'FIN_SEJOUR_ZONE_DIFFICILE', volumeBase: 34, corpsDominant: 'Instituteurs Adjoints' },
      { origine: 'Agadez', destination: 'Tahoua', motif: 'FIN_SEJOUR_ZONE_DIFFICILE', volumeBase: 42, corpsDominant: 'Professeurs Sciences & CEG' },
      { origine: 'Agadez', destination: 'Dosso', motif: 'FIN_SEJOUR_ZONE_DIFFICILE', volumeBase: 31, corpsDominant: 'Professeurs Lycée A1' },
      { origine: 'Agadez', destination: 'Niamey', motif: 'CONVENANCE_PROMOTION', volumeBase: 29, corpsDominant: 'Inspecteurs & Certifiés A1' },
      { origine: 'Maradi', destination: 'Niamey', motif: 'CONVENANCE_PROMOTION', volumeBase: 68, corpsDominant: 'Professeurs Certifiés A1' },
      { origine: 'Maradi', destination: 'Zinder', motif: 'RAPPROCHEMENT_CONJOINT', volumeBase: 49, corpsDominant: 'Instituteurs B1/B2' },
      { origine: 'Zinder', destination: 'Niamey', motif: 'CONVENANCE_PROMOTION', volumeBase: 58, corpsDominant: 'Professeurs Lycée & Encadrement' },
      { origine: 'Zinder', destination: 'Maradi', motif: 'RAPPROCHEMENT_CONJOINT', volumeBase: 44, corpsDominant: 'Instituteurs Titulaires' },
      { origine: 'Dosso', destination: 'Niamey', motif: 'RAPPROCHEMENT_CONJOINT', volumeBase: 86, corpsDominant: 'Instituteurs & Professeurs CEG' },
      { origine: 'Niamey', destination: 'Tillabéri', motif: 'NECESSITE_SERVICE_ESU', volumeBase: 48, corpsDominant: 'Redéploiement Spécialistes Sciences' },
      { origine: 'Niamey', destination: 'Dosso', motif: 'NECESSITE_SERVICE_ESU', volumeBase: 32, corpsDominant: 'Encadrement & Professeurs CEG' },
      { origine: 'Maradi', destination: 'Diffa', motif: 'NECESSITE_SERVICE_ESU', volumeBase: 22, corpsDominant: 'Instituteurs Bilingues (Appui ESU)' }
    ];

    const corridors: InterDrenMobilityCorridor[] = baseCorridors
      .map((c) => {
        const mouvCount = mouvements.filter(
          (m) => m.regionOrigine === c.origine && m.regionDestination === c.destination
        ).length;
        const dmmCount = dmmDemandes.filter((d) => {
          const dest = d.affectationProposee?.region || d.vœuxDestinations[0]?.region;
          return d.regionActuelle === c.origine && dest === c.destination;
        }).length;
        const carriereCount = carriereAgents.filter(
          (a) => a.region === c.origine && a.regionCibleMobilite === c.destination
        ).length;

        const volume = c.volumeBase + mouvCount * 8 + dmmCount * 6 + carriereCount * 5;
        return {
          id: `${c.origine}->${c.destination}`,
          origine: c.origine,
          destination: c.destination,
          motif: c.motif,
          motifLabel: MOBILITY_MOTIF_LABELS[c.motif],
          volume,
          dossiersActifsSources: mouvCount + dmmCount + carriereCount,
          corpsDominant: c.corpsDominant,
          partFluxTotalPct: 0
        };
      })
      .filter((c) => {
        if (motifFilter !== 'TOUS' && c.motif !== motifFilter) return false;
        if (regionFocus !== 'TOUTES') {
          return c.origine === regionFocus || c.destination === regionFocus;
        }
        return true;
      })
      .sort((a, b) => b.volume - a.volume);

    const totalEnseignantsMobiles = corridors.reduce((s, c) => s + c.volume, 0);
    corridors.forEach((c) => {
      c.partFluxTotalPct =
        totalEnseignantsMobiles > 0
          ? Math.round((c.volume / totalEnseignantsMobiles) * 1000) / 10
          : 0;
    });

    // Construction du graphe DAG strict (zéro cycle) pour Recharts <Sankey />
    const activeOrigins = Array.from(new Set(corridors.map((c) => c.origine)));
    const activeDestinations = Array.from(new Set(corridors.map((c) => c.destination)));
    const activeMotifs = Array.from(new Set(corridors.map((c) => c.motif)));

    const nodes: DrhSankeyNode[] = [];
    const originNodeIdx = new Map<string, number>();
    const motifNodeIdx = new Map<MobilityMotifCategory, number>();
    const destNodeIdx = new Map<string, number>();

    activeOrigins.forEach((reg) => {
      originNodeIdx.set(reg, nodes.length);
      nodes.push({
        name: reg,
        displayLabel: `Départs · ${reg}`,
        region: reg,
        stage: 'ORIGINE',
        color: DREN_SANKEY_COLORS[reg] || '#64748b'
      });
    });

    if (mode === 'AVEC_MOTIF') {
      activeMotifs.forEach((motif) => {
        motifNodeIdx.set(motif, nodes.length);
        nodes.push({
          name: MOBILITY_MOTIF_LABELS[motif],
          displayLabel: MOBILITY_MOTIF_LABELS[motif],
          motif,
          stage: 'MOTIF',
          color: MOBILITY_MOTIF_COLORS[motif] || '#475569'
        });
      });
    }

    activeDestinations.forEach((reg) => {
      destNodeIdx.set(reg, nodes.length);
      nodes.push({
        name: reg,
        displayLabel: `Arrivées · ${reg}`,
        region: reg,
        stage: 'DESTINATION',
        color: DREN_SANKEY_COLORS[reg] || '#0f766e'
      });
    });

    const links: DrhSankeyLink[] = [];
    if (mode === 'DIRECT_DREN') {
      corridors.forEach((c) => {
        const sIdx = originNodeIdx.get(c.origine);
        const tIdx = destNodeIdx.get(c.destination);
        if (sIdx !== undefined && tIdx !== undefined) {
          links.push({
            source: sIdx,
            target: tIdx,
            value: c.volume,
            origine: c.origine,
            destination: c.destination,
            motifLabel: c.motifLabel,
            corpsDominant: c.corpsDominant,
            color: DREN_SANKEY_COLORS[c.origine] || '#6366f1'
          });
        }
      });
    } else {
      // Agrégation stage 1 (Origine -> Motif) et stage 2 (Motif -> Destination)
      const oToM = new Map<string, number>();
      const mToD = new Map<string, number>();

      corridors.forEach((c) => {
        const k1 = `${c.origine}|${c.motif}`;
        oToM.set(k1, (oToM.get(k1) || 0) + c.volume);
        const k2 = `${c.motif}|${c.destination}`;
        mToD.set(k2, (mToD.get(k2) || 0) + c.volume);
      });

      oToM.forEach((val, key) => {
        const [orig, mot] = key.split('|') as [string, MobilityMotifCategory];
        const sIdx = originNodeIdx.get(orig);
        const tIdx = motifNodeIdx.get(mot);
        if (sIdx !== undefined && tIdx !== undefined) {
          links.push({
            source: sIdx,
            target: tIdx,
            value: val,
            origine: orig,
            destination: MOBILITY_MOTIF_LABELS[mot],
            motifLabel: MOBILITY_MOTIF_LABELS[mot],
            color: DREN_SANKEY_COLORS[orig] || '#6366f1'
          });
        }
      });

      mToD.forEach((val, key) => {
        const [mot, dest] = key.split('|') as [MobilityMotifCategory, string];
        const sIdx = motifNodeIdx.get(mot);
        const tIdx = destNodeIdx.get(dest);
        if (sIdx !== undefined && tIdx !== undefined) {
          links.push({
            source: sIdx,
            target: tIdx,
            value: val,
            origine: MOBILITY_MOTIF_LABELS[mot],
            destination: dest,
            motifLabel: MOBILITY_MOTIF_LABELS[mot],
            color: MOBILITY_MOTIF_COLORS[mot] || '#0f766e'
          });
        }
      });
    }

    // Balance migratoire par DREN sur les corridors filtrés
    const allRegions = REGIONAL_BASELINES.map((r) => r.region);
    const drenBalances: DrenMobilityBalance[] = allRegions
      .map((region) => {
        const sortants = corridors
          .filter((c) => c.origine === region)
          .reduce((s, c) => s + c.volume, 0);
        const entrants = corridors
          .filter((c) => c.destination === region)
          .reduce((s, c) => s + c.volume, 0);
        const soldeNet = entrants - sortants;
        return {
          region,
          sortants,
          entrants,
          soldeNet,
          statut:
            soldeNet <= -35
              ? ('DEFICITAIRE_CRITIQUE' as const)
              : soldeNet < 0
              ? ('DEFICITAIRE' as const)
              : ('EXCEDENTAIRE' as const)
        };
      })
      .filter((b) => b.sortants > 0 || b.entrants > 0)
      .sort((a, b) => a.soldeNet - b.soldeNet);

    return {
      mode,
      nodes,
      links,
      corridors,
      drenBalances,
      totalEnseignantsMobiles,
      topCorridor: corridors[0] || null,
      drenPlusDeficitaire: drenBalances[0] || null,
      drenPlusAttractive:
        drenBalances.length > 0
          ? [...drenBalances].sort((a, b) => b.soldeNet - a.soldeNet)[0]
          : null
    };
  }
}

export type ProactiveVacancyMotif =
  | 'RETRAITE_IMMINENTE'
  | 'EXODE_ZONE_DIFFICILE'
  | 'RECLASSEMENT_PROMOTION'
  | 'DESEQUILIBRE_MUTATIONS';

export interface ProactiveVacancyAlert {
  id: string;
  titre: string;
  region: string;
  corpsOuDiscipline: string;
  motifPrincipal: ProactiveVacancyMotif;
  severite: 'CRITIQUE' | 'HAUTE' | 'VIGILANCE';
  horizonJours: number;
  postesVacantsAnticipes: number;
  tendanceVariationPct: number;
  agentsIdentifies: number;
  sourceAnalyse: string;
  actionRecommandee: string;
  targetModule: 'DRH' | 'CARRIERE_PROMOTION' | 'MOBILITE_MUTATIONS' | 'RECRUTEMENT_ENSEIGNANTS';
  targetSubModule?: string;
  statutAnticipation: 'NOUVELLE' | 'PLAN_LANCE' | 'DIFFUSEE';
}

export type SankeyDisplayMode = 'DIRECT_DREN' | 'AVEC_MOTIF';

export type MobilityMotifCategory =
  | 'FIN_SEJOUR_ZONE_DIFFICILE'
  | 'RAPPROCHEMENT_CONJOINT'
  | 'NECESSITE_SERVICE_ESU'
  | 'CONVENANCE_PROMOTION';

export const MOBILITY_MOTIF_LABELS: Record<MobilityMotifCategory, string> = {
  FIN_SEJOUR_ZONE_DIFFICILE: 'Fin Séjour Zone Difficile',
  RAPPROCHEMENT_CONJOINT: 'Rapprochement de Conjoint',
  NECESSITE_SERVICE_ESU: 'Nécessité Service / Appui ESU',
  CONVENANCE_PROMOTION: 'Promotion & Reclassement Corps'
};

export const MOBILITY_MOTIF_COLORS: Record<MobilityMotifCategory, string> = {
  FIN_SEJOUR_ZONE_DIFFICILE: '#d97706',
  RAPPROCHEMENT_CONJOINT: '#2563eb',
  NECESSITE_SERVICE_ESU: '#0f766e',
  CONVENANCE_PROMOTION: '#6366f1'
};

export const DREN_SANKEY_COLORS: Record<string, string> = {
  Tillabéri: '#e11d48',
  Diffa: '#d97706',
  Tahoua: '#ea580c',
  Agadez: '#9333ea',
  Maradi: '#2563eb',
  Zinder: '#0284c7',
  Dosso: '#4f46e5',
  Niamey: '#0f766e'
};

export interface InterDrenMobilityCorridor {
  id: string;
  origine: string;
  destination: string;
  motif: MobilityMotifCategory;
  motifLabel: string;
  volume: number;
  dossiersActifsSources: number;
  corpsDominant: string;
  partFluxTotalPct: number;
}

export interface DrhSankeyNode {
  name: string;
  displayLabel: string;
  region?: string;
  motif?: MobilityMotifCategory;
  stage: 'ORIGINE' | 'MOTIF' | 'DESTINATION';
  color: string;
}

export interface DrhSankeyLink {
  source: number;
  target: number;
  value: number;
  origine: string;
  destination: string;
  motifLabel: string;
  corpsDominant?: string;
  color: string;
}

export interface DrenMobilityBalance {
  region: string;
  sortants: number;
  entrants: number;
  soldeNet: number;
  statut: 'DEFICITAIRE_CRITIQUE' | 'DEFICITAIRE' | 'EXCEDENTAIRE';
}

export interface DrhSankeyDataset {
  mode: SankeyDisplayMode;
  nodes: DrhSankeyNode[];
  links: DrhSankeyLink[];
  corridors: InterDrenMobilityCorridor[];
  drenBalances: DrenMobilityBalance[];
  totalEnseignantsMobiles: number;
  topCorridor: InterDrenMobilityCorridor | null;
  drenPlusDeficitaire: DrenMobilityBalance | null;
  drenPlusAttractive: DrenMobilityBalance | null;
}

