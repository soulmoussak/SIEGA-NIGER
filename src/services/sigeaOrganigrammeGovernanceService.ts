/**
 * Service de Paramétrage et Gouvernance de l'Organigramme du MEN Niger
 * Décret N° 2021-349/PRN & Arrêtés N° 0116/0117/MEN
 * 
 * Assure les règles fondamentales :
 * 1. Paramétrage dynamique de la structure administrative & technique en 23 niveaux
 * 2. Remontée ascendante des informations & données (Bas -> Haut)
 * 3. Respect et exécution des ordres du supérieur hiérarchique (Haut -> Bas)
 * 4. Cloisonnement régional strict (Chaque région ne gère que son personnel & établissements)
 * 5. Seule la hiérarchie nationale accède à la vue consolidée de toutes les régions
 */

import { SIGEAUser, HierarchyLevel } from '../types/sigea';

export interface NiveauOrganigrammeConfig {
  niveau: number;
  code: string;
  libelle: string;
  typeEchelon: 'CENTRAL_MINISTERIEL' | 'CENTRAL_DIRECTION' | 'REGIONAL_DREN' | 'DEPARTEMENTAL_INSPECTION' | 'ETABLISSEMENT_LOCAL' | 'COMMUNAUTAIRE';
  tutelleDirecteCode: string;
  peutVoirToutesRegions: boolean;
  peutEmettreOrdres: boolean;
  peutValiderRemontees: boolean;
  delaiExecutionOrdresJours: number;
  statutActif: boolean;
}

export interface RegleRemonteeDonnees {
  id: string;
  typeDonnee: 'EFFECTIFS_ELEVES' | 'AFFECTATION_PERSONNEL' | 'AUDIT_ENERGETIQUE' | 'BUDGET_ETABLISSEMENT' | 'PV_EXAMENS' | 'INCIDENT_SECURITAIRE' | 'CONVENTION_PPP';
  libelle: string;
  niveauDepart: number; // Ex: 16 (Établissement)
  niveauArrivee: number; // Ex: 13 (Inspection) ou 9 (DREN)
  jalonsObligatoires: number[]; // Liste ordonnée des niveaux devant viser
  validationBloquante: boolean;
  visaElectroniqueRequis: boolean;
  delaiTransmissionHeures: number;
}

export interface OrdreHierarchiqueInstance {
  id: string;
  referenceOrdre: string;
  emetteurNom: string;
  emetteurRole: string;
  emetteurNiveau: number;
  destinataireRegion: string; // 'National' ou région spécifique
  destinataireNiveaux: number[];
  titre: string;
  instructions: string;
  typeOrdre: 'CIRCULAIRE_MINISTERIELLE' | 'NOTE_SERVICE' | 'INSTRUCTION_URGENTE' | 'DIRECTIVE_PEDAGOGIQUE' | 'ORDRE_MISSION';
  priorite: 'URGENTE_48H' | 'HAUTE' | 'NORMALE';
  dateEmission: string;
  delaiLimite: string;
  statutExecution: 'EN_ATTENTE_ACCUSE' | 'EN_COURS_EXECUTION' | 'EXECUTE_CONFORME' | 'NON_CONFORME';
  accuseReceptionPar: string[];
  justificatifExecution?: string;
  dateValidationSuperieur?: string;
}

export interface GovernanceOrganigrammeConfig {
  modeCloisonnementRegionalStrict: boolean;
  bloquerSautEchelonRemontee: boolean;
  forcerAccuseReceptionOrdres: boolean;
  delaiAlerteOrdreNonExecuteHeures: number;
  niveauxAutorisesVueNationale: number[]; // Niveaux ayant la vue globale (0 à 8)
  regionsActives: string[];
}

export class SigeaOrganigrammeGovernanceService {
  private static STORAGE_CONFIG = 'sigea_organigramme_governance_config_v1';
  private static STORAGE_NIVEAUX = 'sigea_organigramme_niveaux_v1';
  private static STORAGE_REGLES_REMONTEE = 'sigea_regles_remontee_v1';
  private static STORAGE_ORDRES = 'sigea_ordres_hierarchiques_v1';

  public static readonly REGIONS_OFFICIELLES: string[] = [
    'Agadez',
    'Diffa',
    'Dosso',
    'Maradi',
    'Niamey',
    'Tahoua',
    'Tillabéri',
    'Zinder'
  ];

  private static defaultNiveaux: NiveauOrganigrammeConfig[] = [
    { niveau: 0, code: 'NIV-00-MINISTRE', libelle: 'Ministre de l\'Éducation Nationale', typeEchelon: 'CENTRAL_MINISTERIEL', tutelleDirecteCode: 'PRESIDENCE_PRIMATURE', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 2, statutActif: true },
    { niveau: 1, code: 'NIV-01-CABINET', libelle: 'Cabinet du Ministre & Conseillers', typeEchelon: 'CENTRAL_MINISTERIEL', tutelleDirecteCode: 'NIV-00-MINISTRE', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 3, statutActif: true },
    { niveau: 2, code: 'NIV-02-SG', libelle: 'Secrétariat Général du MEN', typeEchelon: 'CENTRAL_MINISTERIEL', tutelleDirecteCode: 'NIV-00-MINISTRE', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 3, statutActif: true },
    { niveau: 3, code: 'NIV-03-DGE', libelle: 'Direction Générale des Enseignements', typeEchelon: 'CENTRAL_DIRECTION', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 5, statutActif: true },
    { niveau: 4, code: 'NIV-04-DEP', libelle: 'Direction des Études & Programmation', typeEchelon: 'CENTRAL_DIRECTION', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 5, statutActif: true },
    { niveau: 5, code: 'NIV-05-DPPP', libelle: 'Direction des Partenariats Public-Privé (DPPP)', typeEchelon: 'CENTRAL_DIRECTION', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 5, statutActif: true },
    { niveau: 6, code: 'NIV-06-DRH', libelle: 'Direction des Ressources Humaines', typeEchelon: 'CENTRAL_DIRECTION', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 5, statutActif: true },
    { niveau: 7, code: 'NIV-07-DFM', libelle: 'Direction des Finances et du Matériel', typeEchelon: 'CENTRAL_DIRECTION', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 5, statutActif: true },
    { niveau: 8, code: 'NIV-08-ADMIN', libelle: 'Direction des Systèmes d\'Information & Admin', typeEchelon: 'CENTRAL_DIRECTION', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: true, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 2, statutActif: true },
    { niveau: 9, code: 'NIV-09-DREN', libelle: 'Direction Régionale de l\'Éducation (DREN)', typeEchelon: 'REGIONAL_DREN', tutelleDirecteCode: 'NIV-02-SG', peutVoirToutesRegions: false, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 7, statutActif: true },
    { niveau: 12, code: 'NIV-12-DDEN', libelle: 'Direction Départementale (DDEN)', typeEchelon: 'DEPARTEMENTAL_INSPECTION', tutelleDirecteCode: 'NIV-09-DREN', peutVoirToutesRegions: false, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 7, statutActif: true },
    { niveau: 13, code: 'NIV-13-IES', libelle: 'Inspection Pédagogique (IES/IDEN)', typeEchelon: 'DEPARTEMENTAL_INSPECTION', tutelleDirecteCode: 'NIV-12-DDEN', peutVoirToutesRegions: false, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 7, statutActif: true },
    { niveau: 16, code: 'NIV-16-DIR-ETAB', libelle: 'Direction d\'Établissement Scolaire', typeEchelon: 'ETABLISSEMENT_LOCAL', tutelleDirecteCode: 'NIV-13-IES', peutVoirToutesRegions: false, peutEmettreOrdres: true, peutValiderRemontees: true, delaiExecutionOrdresJours: 10, statutActif: true },
    { niveau: 18, code: 'NIV-18-ENSEIGNANT', libelle: 'Corps Enseignant Titulaire / Contractuel', typeEchelon: 'ETABLISSEMENT_LOCAL', tutelleDirecteCode: 'NIV-16-DIR-ETAB', peutVoirToutesRegions: false, peutEmettreOrdres: false, peutValiderRemontees: false, delaiExecutionOrdresJours: 5, statutActif: true },
    { niveau: 19, code: 'NIV-19-COGES', libelle: 'Comité de Gestion Scolaire (COGES)', typeEchelon: 'COMMUNAUTAIRE', tutelleDirecteCode: 'NIV-16-DIR-ETAB', peutVoirToutesRegions: false, peutEmettreOrdres: false, peutValiderRemontees: false, delaiExecutionOrdresJours: 15, statutActif: true }
  ];

  private static defaultRegles: RegleRemonteeDonnees[] = [
    {
      id: 'REG-REM-01',
      typeDonnee: 'EFFECTIFS_ELEVES',
      libelle: 'Remontée des Effectifs & Inscriptions Scolaires',
      niveauDepart: 16,
      niveauArrivee: 4, // DEP
      jalonsObligatoires: [16, 13, 9, 4], // Établissement -> IES -> DREN -> DEP
      validationBloquante: true,
      visaElectroniqueRequis: true,
      delaiTransmissionHeures: 48
    },
    {
      id: 'REG-REM-02',
      typeDonnee: 'AUDIT_ENERGETIQUE',
      libelle: 'Bilans de Consommation Électrique & Maintenance Solaire',
      niveauDepart: 16,
      niveauArrivee: 8, // DSI/Admin & DFM
      jalonsObligatoires: [16, 9, 8], // Établissement -> DREN -> Direction Centrale
      validationBloquante: true,
      visaElectroniqueRequis: true,
      delaiTransmissionHeures: 72
    },
    {
      id: 'REG-REM-03',
      typeDonnee: 'AFFECTATION_PERSONNEL',
      libelle: 'État du Personnel & Demandes de Mutation',
      niveauDepart: 16,
      niveauArrivee: 6, // DRH
      jalonsObligatoires: [16, 13, 9, 6],
      validationBloquante: true,
      visaElectroniqueRequis: true,
      delaiTransmissionHeures: 48
    },
    {
      id: 'REG-REM-04',
      typeDonnee: 'CONVENTION_PPP',
      libelle: 'Rapports Mensuels d\'Exécution Conventions ONG/PTF',
      niveauDepart: 9, // DREN ou Antenne régionale DPPP
      niveauArrivee: 5, // DPPP
      jalonsObligatoires: [9, 5, 2], // DREN -> DPPP -> Secrétaire Général
      validationBloquante: true,
      visaElectroniqueRequis: true,
      delaiTransmissionHeures: 96
    }
  ];

  private static ordresInitiaux: OrdreHierarchiqueInstance[] = [
    {
      id: 'ORD-2026-001',
      referenceOrdre: 'CIRC/MEN/CAB/2026/014',
      emetteurNom: 'Mr Le Ministre de l\'Éducation Nationale',
      emetteurRole: 'Ministre de l\'Éducation Nationale',
      emetteurNiveau: 0,
      destinataireRegion: 'National',
      destinataireNiveaux: [9, 12, 13, 16],
      titre: 'Directive Impérative : Remontée Complète des Bilans Énergétiques et Recensement Solaire',
      instructions: 'Toutes les DREN et chefs d\'établissements doivent effectuer l\'audit électrique exhaustif sous 15 jours. Tout manquement entraînera une mise en demeure administrative.',
      typeOrdre: 'CIRCULAIRE_MINISTERIELLE',
      priorite: 'URGENTE_48H',
      dateEmission: '2026-10-01T08:00:00Z',
      delaiLimite: '2026-10-15T18:00:00Z',
      statutExecution: 'EN_COURS_EXECUTION',
      accuseReceptionPar: ['DREN Tillabéri', 'DREN Niamey', 'DREN Dosso', 'DREN Maradi'],
      justificatifExecution: 'Campagne d\'audit lancée sur 100% des lycées prioritaires.'
    },
    {
      id: 'ORD-2026-002',
      referenceOrdre: 'NS/MEN/SG/2026/089',
      emetteurNom: 'M. Ali Dan Bouzou',
      emetteurRole: 'Secrétaire Général du MEN',
      emetteurNiveau: 2,
      destinataireRegion: 'Tillabéri',
      destinataireNiveaux: [9, 13, 16],
      titre: 'Instruction Spécifique DREN Tillabéri : Déploiement Sécurisé du Suivi des Conventions DPPP',
      instructions: 'La Direction Régionale de Tillabéri doit désigner un point focal DPPP dédié pour la validation contradictoire des livrables de la convention CONV-DPPP-ONG-01.',
      typeOrdre: 'INSTRUCTION_URGENTE',
      priorite: 'HAUTE',
      dateEmission: '2026-10-05T09:30:00Z',
      delaiLimite: '2026-10-12T17:00:00Z',
      statutExecution: 'EXECUTE_CONFORME',
      accuseReceptionPar: ['DREN Tillabéri (M. Oumarou Amadou)'],
      justificatifExecution: 'Arrêté régional N° 2026/DREN/TIL portant désignation du point focal DPPP transmis au SG.',
      dateValidationSuperieur: '2026-10-11T14:20:00Z'
    }
  ];

  /**
   * Récupère la configuration globale
   */
  public static getConfig(): GovernanceOrganigrammeConfig {
    try {
      const stored = localStorage.getItem(this.STORAGE_CONFIG);
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      modeCloisonnementRegionalStrict: true,
      bloquerSautEchelonRemontee: true,
      forcerAccuseReceptionOrdres: true,
      delaiAlerteOrdreNonExecuteHeures: 48,
      niveauxAutorisesVueNationale: [0, 1, 2, 3, 4, 5, 6, 7, 8], // Ministre jusqu'aux Directeurs Centraux & Admin
      regionsActives: [...this.REGIONS_OFFICIELLES]
    };
  }

  public static saveConfig(cfg: GovernanceOrganigrammeConfig): void {
    localStorage.setItem(this.STORAGE_CONFIG, JSON.stringify(cfg));
  }

  /**
   * Vérifie si un utilisateur a le droit de voir toutes les régions
   */
  public static peutVoirToutesRegions(user: SIGEAUser): boolean {
    const cfg = this.getConfig();
    if (!cfg.modeCloisonnementRegionalStrict) return true;
    if (user.role === 'ROLE_MINISTRE' || user.role === 'ROLE_SG' || user.role === 'ROLE_CABINET' || user.role === 'ROLE_DATA_GOV' || user.role === 'ROLE_CELLULE_DSI') return true;
    if (user.niveau !== undefined && cfg.niveauxAutorisesVueNationale.includes(user.niveau)) return true;
    if (!user.region || user.region === 'National') return true;
    return false;
  }

  /**
   * Récupère la région d'action obligatoire pour un utilisateur
   * Si l'utilisateur est régional, retourne sa région stricte.
   * Si l'utilisateur est national, retourne 'TOUTES' (ou la région choisie dans un filtre).
   */
  public static getPerimetreRegional(user: SIGEAUser): { estStrictementLimite: boolean; regionImposee: string | null } {
    const aDroitNational = this.peutVoirToutesRegions(user);
    if (aDroitNational) {
      return { estStrictementLimite: false, regionImposee: null };
    }
    const regionUser = user.region && user.region !== 'National' ? user.region : 'Niamey';
    return { estStrictementLimite: true, regionImposee: regionUser };
  }

  /**
   * Niveaux de l'organigramme
   */
  public static getNiveaux(): NiveauOrganigrammeConfig[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_NIVEAUX);
      if (stored) return JSON.parse(stored);
    } catch {}
    return [...this.defaultNiveaux];
  }

  public static updateNiveau(updated: NiveauOrganigrammeConfig): void {
    const list = this.getNiveaux();
    const idx = list.findIndex(n => n.niveau === updated.niveau);
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.push(updated);
    }
    localStorage.setItem(this.STORAGE_NIVEAUX, JSON.stringify(list));
  }

  /**
   * Règles de remontée ascendante
   */
  public static getReglesRemontee(): RegleRemonteeDonnees[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_REGLES_REMONTEE);
      if (stored) return JSON.parse(stored);
    } catch {}
    return [...this.defaultRegles];
  }

  public static saveReglesRemontee(regles: RegleRemonteeDonnees[]): void {
    localStorage.setItem(this.STORAGE_REGLES_REMONTEE, JSON.stringify(regles));
  }

  /**
   * Ordres et directives hiérarchiques descendants
   */
  public static getOrdres(): OrdreHierarchiqueInstance[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_ORDRES);
      if (stored) return JSON.parse(stored);
    } catch {}
    return [...this.ordresInitiaux];
  }

  public static emettreOrdre(ordre: OrdreHierarchiqueInstance): void {
    const list = this.getOrdres();
    list.unshift(ordre);
    localStorage.setItem(this.STORAGE_ORDRES, JSON.stringify(list));
  }

  public static accuserReceptionOrdre(ordreId: string, nomActeur: string): void {
    const list = this.getOrdres();
    const item = list.find(o => o.id === ordreId);
    if (item) {
      if (!item.accuseReceptionPar.includes(nomActeur)) {
        item.accuseReceptionPar.push(nomActeur);
      }
      if (item.statutExecution === 'EN_ATTENTE_ACCUSE') {
        item.statutExecution = 'EN_COURS_EXECUTION';
      }
      localStorage.setItem(this.STORAGE_ORDRES, JSON.stringify(list));
    }
  }

  public static executerOrdre(ordreId: string, justificatif: string): void {
    const list = this.getOrdres();
    const item = list.find(o => o.id === ordreId);
    if (item) {
      item.statutExecution = 'EXECUTE_CONFORME';
      item.justificatifExecution = justificatif;
      localStorage.setItem(this.STORAGE_ORDRES, JSON.stringify(list));
    }
  }

  public static validerExecutionOrdre(ordreId: string): void {
    const list = this.getOrdres();
    const item = list.find(o => o.id === ordreId);
    if (item) {
      item.dateValidationSuperieur = new Date().toISOString();
      localStorage.setItem(this.STORAGE_ORDRES, JSON.stringify(list));
    }
  }
}
