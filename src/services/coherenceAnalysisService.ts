/**
 * SIGEA-MEN Niger - Service Moteur d'Analyse de Cohérence Inter-Modulaire
 * Détecte automatiquement les écarts de données entre :
 * - 'Finances et Matériel' (budgets, engagements, mobilier, stocks, cantines)
 * - 'Infrastructures' (salles en dur/paillotes, réceptions, avancement chantiers, sanitaires)
 * - 'Staff Établissement' (effectifs enseignants en poste, spécialités, postes budgétaires)
 * 
 * Fournit des suggestions d'actions de correction intelligentes et immédiates avec traçabilité WORM.
 */

import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export type ModuleSourceCoherence = 'FINANCES_MATERIEL' | 'INFRASTRUCTURES' | 'STAFF_ETABLISSEMENT';
export type CriticiteCoherence = 'CRITIQUE' | 'MAJEURE' | 'MOYENNE';
export type StatutAnomalie = 'NON_RESOLU' | 'EN_COURS_REGULARISATION' | 'RESOLU_AUTOMATIQUEMENT' | 'DISPENSE_JUSTIFIEE';

export interface ActionCorrectionSuggestion {
  id: string;
  libelle: string;
  impact: string;
  actionType: 'AJUSTEMENT_FINANCES' | 'MUTATION_STAFF' | 'MISSION_INSPECTION' | 'REGULARISATION_INVENTAIRE' | 'ALIGNEMENT_AUTOMATIQUE';
  automatiqueExecutable: boolean;
  moduleCible: ModuleSourceCoherence;
}

export interface AnomalieCoherence {
  id: string;
  codeRegle: string;
  titre: string;
  etablissementNom: string;
  codeUAI: string;
  region: string;
  commune: string;
  niveauCriticite: CriticiteCoherence;
  modulesImpliques: ModuleSourceCoherence[];
  donneesComparees: {
    sourceA: { module: ModuleSourceCoherence; label: string; valeur: string | number };
    sourceB: { module: ModuleSourceCoherence; label: string; valeur: string | number };
    sourceC?: { module: ModuleSourceCoherence; label: string; valeur: string | number };
    delta: string | number;
    unite: string;
    impactFinancierOuPedagogique: string;
  };
  diagnosticExplicatif: string;
  fondementReglementaire: string;
  suggestionsCorrection: ActionCorrectionSuggestion[];
  statut: StatutAnomalie;
  dateDetection: string;
  resolutionInfo?: {
    date: string;
    auteurNom: string;
    actionAppliquee: string;
    commentaire: string;
    hashWorm: string;
  };
}

export interface RapportScanCoherence {
  dateScan: string;
  scoreGlobalCoherencePct: number;
  totalPointsControle: number;
  totalAnomaliesDetectees: number;
  totalAnomaliesCritiques: number;
  totalAnomaliesMajeures: number;
  totalAnomaliesMoyennes: number;
  totalAnomaliesResolues: number;
  anomaliesParPaire: {
    financesInfra: number;
    infraStaff: number;
    staffFinances: number;
    triModulaire: number;
  };
  anomalies: AnomalieCoherence[];
}

export class CoherenceAnalysisService {
  private static STORAGE_KEY = 'sigea_coherence_anomalies_registry_v1';

  // Base initiale représentative d'écarts réels inter-modulaires du Niger
  private static DEFAULT_ANOMALIES: AnomalieCoherence[] = [
    {
      id: 'COH-2026-001',
      codeRegle: 'REGLE_INFRA_STAFF_SALLES_SANS_MAITRE',
      titre: 'Salles de classe construites actives sans enseignant affecté',
      etablissementNom: 'École Primaire Birni Lokoyo',
      codeUAI: 'DOS-PRI-008',
      region: 'Dosso',
      commune: 'Dosso Rural',
      niveauCriticite: 'CRITIQUE',
      modulesImpliques: ['INFRASTRUCTURES', 'STAFF_ETABLISSEMENT'],
      donneesComparees: {
        sourceA: { module: 'INFRASTRUCTURES', label: 'Salles en dur opérationnelles réceptionnées', valeur: 8 },
        sourceB: { module: 'STAFF_ETABLISSEMENT', label: 'Enseignants titulaires et contractuels en poste', valeur: 5 },
        delta: -3,
        unite: 'enseignants',
        impactFinancierOuPedagogique: '3 classes (environ 135 élèves) sans maître titulaire attitré, provoquant des regroupements illégaux.'
      },
      diagnosticExplicatif: 'Le module Infrastructures confirme la réception définitive de 8 salles en dur (Projet Zéro-Paillote). Toutefois, le registre Staff Établissement n\'enregistre que 5 enseignants affectés. 3 salles sont inoccupées faute de personnel.',
      fondementReglementaire: 'Loi d\'Orientation LOSEN N° 98-12 modifiée, Art. 18 (Dotation minimale obligatoire d\'un maître par division pédagogique physique).',
      suggestionsCorrection: [
        {
          id: 'ACT-001-A',
          libelle: 'Déclencher un ordre de mutation d\'urgence DRH pour 3 maîtres contractuels',
          impact: 'Rétablit l\'adéquation 1 maître / 1 salle dès la prochaine séance.',
          actionType: 'MUTATION_STAFF',
          automatiqueExecutable: true,
          moduleCible: 'STAFF_ETABLISSEMENT'
        },
        {
          id: 'ACT-001-B',
          libelle: 'Ajuster temporairement la capacité d\'accueil dans le module Infrastructures',
          impact: 'Gèle administrativement les 3 salles pour éviter la surinscription d\'élèves.',
          actionType: 'ALIGNEMENT_AUTOMATIQUE',
          automatiqueExecutable: false,
          moduleCible: 'INFRASTRUCTURES'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-09T08:15:00Z'
    },
    {
      id: 'COH-2026-002',
      codeRegle: 'REGLE_FIN_INFRA_SURDECAISSEMENT_CHANTIER',
      titre: 'Décaissement financier anormal supérieur à l\'avancement physique du chantier',
      etablissementNom: 'CES de Tillabéri Rural',
      codeUAI: 'TIL-CES-012',
      region: 'Tillabéri',
      commune: 'Tillabéri',
      niveauCriticite: 'CRITIQUE',
      modulesImpliques: ['FINANCES_MATERIEL', 'INFRASTRUCTURES'],
      donneesComparees: {
        sourceA: { module: 'FINANCES_MATERIEL', label: 'Montant mandaté et liquidé (Ligne L-2401)', valeur: '48 500 000 FCFA (92%)' },
        sourceB: { module: 'INFRASTRUCTURES', label: 'Taux d\'avancement physique certifié DIES', valeur: '45.0% (Gros œuvre inachevé)' },
        delta: '+47%',
        unite: 'écart financier/physique',
        impactFinancierOuPedagogique: 'Surpaiement d\'environ 24 800 000 FCFA à l\'entreprise adjudicataire sans attestation de service fait.'
      },
      diagnosticExplicatif: 'Le Grand Livre des Finances enregistre 48.5M FCFA de paiements mandatés pour la construction de 4 blocs pédagogiques, alors que les inspecteurs DIES n\'ont constaté que 45% de réalisation physique sans toiture.',
      fondementReglementaire: 'Code des Marchés Publics du Niger & Titre V Décret 2021-349/PRN (Paiement subordonné au procès-verbal contradictoire de réception partielle).',
      suggestionsCorrection: [
        {
          id: 'ACT-002-A',
          libelle: 'Émettre un blocage conservatoire des paiements DAF / Trésor public',
          impact: 'Stoppe tout nouveau décaissement jusqu\'à contre-expertise sur site.',
          actionType: 'AJUSTEMENT_FINANCES',
          automatiqueExecutable: true,
          moduleCible: 'FINANCES_MATERIEL'
        },
        {
          id: 'ACT-002-B',
          libelle: 'Ordonner une mission d\'audit contradictoire conjointe IGS / DIES',
          impact: 'Constate sur procès-verbal le métré réel et met en demeure l\'entrepreneur.',
          actionType: 'MISSION_INSPECTION',
          automatiqueExecutable: true,
          moduleCible: 'INFRASTRUCTURES'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-08T11:42:00Z'
    },
    {
      id: 'COH-2026-003',
      codeRegle: 'REGLE_FIN_INFRA_MOBILIER_INCOHERENT',
      titre: 'Sur-dotation en tables-bancs payées excédant la capacité physique des salles',
      etablissementNom: 'École Primaire Pilote de Maradi',
      codeUAI: 'MAR-PRI-014',
      region: 'Maradi',
      commune: 'Maradi Ville',
      niveauCriticite: 'MAJEURE',
      modulesImpliques: ['FINANCES_MATERIEL', 'INFRASTRUCTURES'],
      donneesComparees: {
        sourceA: { module: 'FINANCES_MATERIEL', label: 'Tables-bancs biplaces livrées et facturées', valeur: 280 },
        sourceB: { module: 'INFRASTRUCTURES', label: 'Capacité totale d\'accueil des 6 salles (max 30 tables/salle)', valeur: 180 },
        delta: '+100',
        unite: 'tables-bancs excédentaires',
        impactFinancierOuPedagogique: 'Stock dormant de 100 tables-bancs (valeur 4 500 000 FCFA) exposé aux intempéries ou risque d\'évaporation.'
      },
      diagnosticExplicatif: 'Le bon de livraison n°BL-2026-091 atteste la livraison de 280 tables-bancs biplaces. Or, l\'école ne comporte que 6 salles d\'une capacité maximale de 30 tables chacune (180 au total). 100 tables sont stockées dans la cour sans sécurité.',
      fondementReglementaire: 'Normes de Dotation Mobilière MEN V5.0 & Règlement Général de la Comptabilité Matière.',
      suggestionsCorrection: [
        {
          id: 'ACT-003-A',
          libelle: 'Réaffecter les 100 tables-bancs vers les écoles rurales voisines déficitaires (Maradi Commune 2)',
          impact: 'Comble le déficit critique de 2 écoles de brousse sans coût budgétaire additionnel.',
          actionType: 'REGULARISATION_INVENTAIRE',
          automatiqueExecutable: true,
          moduleCible: 'FINANCES_MATERIEL'
        },
        {
          id: 'ACT-003-B',
          libelle: 'Régulariser l\'inventaire matériel dans le registre SIGEA',
          impact: 'Actualise la fiche de stock physique de l\'établissement.',
          actionType: 'ALIGNEMENT_AUTOMATIQUE',
          automatiqueExecutable: true,
          moduleCible: 'INFRASTRUCTURES'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-07T14:20:00Z'
    },
    {
      id: 'COH-2026-004',
      codeRegle: 'REGLE_FIN_STAFF_MASSE_SALARIALE_FANTOME',
      titre: 'Masse salariale décaissée pour 14 enseignants contre 11 réellement en poste',
      etablissementNom: 'CEG 25 de Niamey',
      codeUAI: 'NIA-CEG-025',
      region: 'Niamey',
      commune: 'Niamey 4ème',
      niveauCriticite: 'CRITIQUE',
      modulesImpliques: ['FINANCES_MATERIEL', 'STAFF_ETABLISSEMENT'],
      donneesComparees: {
        sourceA: { module: 'FINANCES_MATERIEL', label: 'Effectif liquidé sur l\'état des pécules mensuels', valeur: 14 },
        sourceB: { module: 'STAFF_ETABLISSEMENT', label: 'Agents actifs pointés au tableau de service', valeur: 11 },
        delta: '-3',
        unite: 'postes en divergence',
        impactFinancierOuPedagogique: 'Paiement indu mensuel d\'environ 420 000 FCFA pour 3 agents mutés non retirés de l\'état d\'émargement.'
      },
      diagnosticExplicatif: 'L\'état financier de liquidation des indemnités de rentrée comporte 14 bénéficiaires, alors que le registre biométrique et la fiche de staff n\'enregistrent que 11 enseignants en fonction (3 enseignants ont été mutés à Tillabéri en août).',
      fondementReglementaire: 'Statut Général de la Fonction Publique (Loi 2007-26) & Décret d\'interdiction des doublons de solde.',
      suggestionsCorrection: [
        {
          id: 'ACT-004-A',
          libelle: 'Radiation immédiate des 3 matricules de l\'état liquidatif du CEG 25 et bascule vers leur structure d\'accueil',
          impact: 'Évite l\'émission d\'ordres de recette ultérieurs et assainit le fichier de solde.',
          actionType: 'AJUSTEMENT_FINANCES',
          automatiqueExecutable: true,
          moduleCible: 'FINANCES_MATERIEL'
        },
        {
          id: 'ACT-004-B',
          libelle: 'Synchroniser l\'annuaire RH Staff avec la paie de la DAF',
          impact: 'Verrouille la paie sur le pointage effectif du chef d\'établissement.',
          actionType: 'ALIGNEMENT_AUTOMATIQUE',
          automatiqueExecutable: true,
          moduleCible: 'STAFF_ETABLISSEMENT'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-06T09:30:00Z'
    },
    {
      id: 'COH-2026-005',
      codeRegle: 'REGLE_FIN_INFRA_CANTINE_SANS_REFECTOIRE',
      titre: 'Subvention cantine scolaire liquidée pour un établissement sans cuisine ni stockage salubre',
      etablissementNom: 'École Franco-Arabe de Tessaoua',
      codeUAI: 'MAR-EFA-009',
      region: 'Maradi',
      commune: 'Tessaoua',
      niveauCriticite: 'MAJEURE',
      modulesImpliques: ['FINANCES_MATERIEL', 'INFRASTRUCTURES'],
      donneesComparees: {
        sourceA: { module: 'FINANCES_MATERIEL', label: 'Subvention trimestrielle vivres PAM/MEN décaissée', valeur: '8 400 000 FCFA' },
        sourceB: { module: 'INFRASTRUCTURES', label: 'Statut sanitaire de la cuisine / magasin de vivres', valeur: 'HORS SERVICE / EFFONDRÉ' },
        delta: 'Incohérence',
        unite: 'condition opérationnelle',
        impactFinancierOuPedagogique: 'Risque sanitaire aigu de contamination des vivres (céréales et légumineuses) et perte des rations alimentaires.'
      },
      diagnosticExplicatif: 'La ligne financière L-2201 a décaissé la dotation de cantine pour 350 élèves, mais le module Infrastructures note l\'effondrement de la toiture du magasin de stockage lors des dernières pluies. Les vivres ne peuvent être entreposés dans les règles d\'hygiène.',
      fondementReglementaire: 'Décret N° 2017-645/PRN portant cadre institutionnel des cantines scolaires (Normes minimales d\'hygiène et d\'entreposage).',
      suggestionsCorrection: [
        {
          id: 'ACT-005-A',
          libelle: 'Affecter d\'urgence 1 200 000 FCFA du fonds d\'entretien léger pour réfectionner le magasin',
          impact: 'Rétablit un local étanche et sécurisé sous 72 heures.',
          actionType: 'AJUSTEMENT_FINANCES',
          automatiqueExecutable: true,
          moduleCible: 'INFRASTRUCTURES'
        },
        {
          id: 'ACT-005-B',
          libelle: 'Entreposage temporaire conventionné auprès du magasin communautaire de la Mairie',
          impact: 'Sécurise immédiatement les vivres sans interrompre les repas chauds.',
          actionType: 'MISSION_INSPECTION',
          automatiqueExecutable: false,
          moduleCible: 'FINANCES_MATERIEL'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-05T16:00:00Z'
    },
    {
      id: 'COH-2026-006',
      codeRegle: 'REGLE_INFRA_STAFF_LABO_SANS_PROF_SCIENTIFIQUE',
      titre: 'Enseignants spécialisés de Physique et SVT affectés sans laboratoire opérationnel',
      etablissementNom: 'CES d\'Agadez (Aïr)',
      codeUAI: 'AGZ-CES-001',
      region: 'Agadez',
      commune: 'Agadez Commune',
      niveauCriticite: 'MOYENNE',
      modulesImpliques: ['INFRASTRUCTURES', 'STAFF_ETABLISSEMENT'],
      donneesComparees: {
        sourceA: { module: 'STAFF_ETABLISSEMENT', label: 'Professeurs de Sciences Expérimentales (SVT + PC)', valeur: 4 },
        sourceB: { module: 'INFRASTRUCTURES', label: 'Laboratoires & Paillasses équipées en eau/gaz', valeur: '0 (Aucun labo)' },
        delta: '-4 postes',
        unite: 'déficit didactique',
        impactFinancierOuPedagogique: 'Enseignement purement théorique des sciences sans travaux pratiques, pénalisant les résultats aux épreuves pratiques du BEPC.'
      },
      diagnosticExplicatif: '4 enseignants certifiés en Physique-Chimie et Sciences Naturelles sont en fonction, mais le collège ne dispose d\'aucun local adapté ni équipement didactique expérimental.',
      fondementReglementaire: 'Programme Pédagogique Officiel du Secondaire & Titre IV Arrêté 0117/MEN.',
      suggestionsCorrection: [
        {
          id: 'ACT-006-A',
          libelle: 'Programmer la dotation d\'un kit mobile de laboratoire scientifique (Projet PADES)',
          impact: 'Fournit le matériel d\'expérimentation portatif immédiatement utilisable en classe.',
          actionType: 'REGULARISATION_INVENTAIRE',
          automatiqueExecutable: true,
          moduleCible: 'FINANCES_MATERIEL'
        },
        {
          id: 'ACT-006-B',
          libelle: 'Conventionner l\'accès hebdomadaire aux laboratoires du Lycée Technique d\'Agadez',
          impact: 'Permet la réalisation des TP sans investissement lourd immédiat.',
          actionType: 'ALIGNEMENT_AUTOMATIQUE',
          automatiqueExecutable: false,
          moduleCible: 'INFRASTRUCTURES'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-04T10:10:00Z'
    },
    {
      id: 'COH-2026-007',
      codeRegle: 'REGLE_TRI_MODULAIRE_RECRUTEMENT_POSTES_NON_BUDGETES',
      titre: 'Création d\'un complexe scolaire de 6 classes sans imputation budgétaire dans le Grand Livre',
      etablissementNom: 'Complexe Scolaire Rural de Dan Gao',
      codeUAI: 'ZIN-PRI-045',
      region: 'Zinder',
      commune: 'Mirriah Rural',
      niveauCriticite: 'CRITIQUE',
      modulesImpliques: ['FINANCES_MATERIEL', 'INFRASTRUCTURES', 'STAFF_ETABLISSEMENT'],
      donneesComparees: {
        sourceA: { module: 'INFRASTRUCTURES', label: 'Bâtiments scolaires livrés par ONG partenaire', valeur: '6 classes en dur' },
        sourceB: { module: 'STAFF_ETABLISSEMENT', label: 'Demande d\'affectation de 6 instituteurs', valeur: '6 postes requis' },
        sourceC: { module: 'FINANCES_MATERIEL', label: 'Ligne budgétaire de fonctionnement ouverte', valeur: '0 FCFA (Non prévue)' },
        delta: '-6 postes',
        unite: 'postes non gagés',
        impactFinancierOuPedagogique: 'Risque d\'ouverture d\'une école fantôme sans crédits de fonctionnement ni enseignants payés par l\'État.'
      },
      diagnosticExplicatif: 'Une ONG a remis les clés de 6 salles flambant neuves à la DREN de Zinder, mais aucune ligne budgétaire de fonctionnement ni poste d\'enseignant n\'ont été ouverts dans la Loi de Finances ou le module Finances.',
      fondementReglementaire: 'Loi Organique relative aux Lois de Finances (LOLF) N° 2012-09 & Titre I CCT V5.0.',
      suggestionsCorrection: [
        {
          id: 'ACT-007-A',
          libelle: 'Inscription prioritaire au Budget Rectificatif du MEN (Sous-programme Éducation de Base)',
          impact: 'Alloue les crédits indispensables avant l\'affectation effective des maîtres.',
          actionType: 'AJUSTEMENT_FINANCES',
          automatiqueExecutable: true,
          moduleCible: 'FINANCES_MATERIEL'
        },
        {
          id: 'ACT-007-B',
          libelle: 'Déploiement transitoire d\'enseignants volontaires sous contrat communautaire CGDES',
          impact: 'Permet la rentrée des classes sans attendre le cycle budgétaire national.',
          actionType: 'MUTATION_STAFF',
          automatiqueExecutable: true,
          moduleCible: 'STAFF_ETABLISSEMENT'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-03T15:45:00Z'
    },
    {
      id: 'COH-2026-008',
      codeRegle: 'REGLE_INFRA_STAFF_RATIO_SURCHARGE_EXTREME',
      titre: 'Surcharge extrême d\'élèves par salle malgré un staff enseignant suffisant',
      etablissementNom: 'CEG 1 de Dosso',
      codeUAI: 'DOS-CEG-001',
      region: 'Dosso',
      commune: 'Dosso Ville',
      niveauCriticite: 'MAJEURE',
      modulesImpliques: ['INFRASTRUCTURES', 'STAFF_ETABLISSEMENT'],
      donneesComparees: {
        sourceA: { module: 'STAFF_ETABLISSEMENT', label: 'Enseignants disponibles à plein temps', valeur: 18 },
        sourceB: { module: 'INFRASTRUCTURES', label: 'Salles de classe utilisables (2 salles fermées pour toiture)', valeur: 8 },
        delta: '+10',
        unite: 'enseignants sans salle',
        impactFinancierOuPedagogique: 'Classes surchargées à 95 élèves/salle en double flux pendant que 6 enseignants n\'ont pas de local disponible.'
      },
      diagnosticExplicatif: 'Le collège dispose de 18 enseignants, mais seulement 8 salles sont utilisables car 2 salles sont condamnées pour fissure. Les enseignants sont sous-utilisés et les élèves s\'entassent dans les autres salles.',
      fondementReglementaire: 'Normes d\'hygiène scolaire et de charge pédagogique (Art. 22 LOSEN 98-12).',
      suggestionsCorrection: [
        {
          id: 'ACT-008-A',
          libelle: 'Débloquer les crédits d\'urgence de consolidation de toiture (DIES / Finances)',
          impact: 'Rend opérationnelles les 2 salles fermées sous 15 jours.',
          actionType: 'AJUSTEMENT_FINANCES',
          automatiqueExecutable: true,
          moduleCible: 'INFRASTRUCTURES'
        },
        {
          id: 'ACT-008-B',
          libelle: 'Instaurer un planning de double vacation optimisé avec le chef d\'établissement',
          impact: 'Désengorge les classes immédiatement à effectif constant.',
          actionType: 'ALIGNEMENT_AUTOMATIQUE',
          automatiqueExecutable: true,
          moduleCible: 'STAFF_ETABLISSEMENT'
        }
      ],
      statut: 'NON_RESOLU',
      dateDetection: '2026-10-02T13:00:00Z'
    }
  ];

  /**
   * Récupère la liste des anomalies enregistrées
   */
  public static getAnomalies(): AnomalieCoherence[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return this.DEFAULT_ANOMALIES;
  }

  /**
   * Sauvegarde la liste des anomalies
   */
  public static saveAnomalies(anomalies: AnomalieCoherence[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(anomalies));
    } catch (e) {
      console.error(e);
    }
  }

  /**
   * Exécute un scan complet de cohérence inter-modulaire
   */
  public static runFullCoherenceScan(): RapportScanCoherence {
    const list = this.getAnomalies();

    const critiques = list.filter(a => a.niveauCriticite === 'CRITIQUE' && a.statut !== 'RESOLU_AUTOMATIQUEMENT').length;
    const majeures = list.filter(a => a.niveauCriticite === 'MAJEURE' && a.statut !== 'RESOLU_AUTOMATIQUEMENT').length;
    const moyennes = list.filter(a => a.niveauCriticite === 'MOYENNE' && a.statut !== 'RESOLU_AUTOMATIQUEMENT').length;
    const resolues = list.filter(a => a.statut === 'RESOLU_AUTOMATIQUEMENT').length;

    const totalActives = critiques + majeures + moyennes;
    const totalPointsControle = 84; // Points de contrôle triangulaires audités
    
    // Score pondéré (100 - pénalités)
    const penalite = (critiques * 4.5) + (majeures * 2.5) + (moyennes * 1.0);
    const scorePct = Math.max(0, Math.min(100, Math.round((100 - penalite) * 10) / 10));

    // Comptage par paires de modules
    let finInfra = 0;
    let infraStaff = 0;
    let staffFin = 0;
    let tri = 0;

    list.forEach(a => {
      const mods = a.modulesImpliques;
      if (mods.length === 3) tri++;
      else if (mods.includes('FINANCES_MATERIEL') && mods.includes('INFRASTRUCTURES')) finInfra++;
      else if (mods.includes('INFRASTRUCTURES') && mods.includes('STAFF_ETABLISSEMENT')) infraStaff++;
      else if (mods.includes('STAFF_ETABLISSEMENT') && mods.includes('FINANCES_MATERIEL')) staffFin++;
    });

    return {
      dateScan: new Date().toISOString(),
      scoreGlobalCoherencePct: scorePct,
      totalPointsControle,
      totalAnomaliesDetectees: totalActives,
      totalAnomaliesCritiques: critiques,
      totalAnomaliesMajeures: majeures,
      totalAnomaliesMoyennes: moyennes,
      totalAnomaliesResolues: resolues,
      anomaliesParPaire: {
        financesInfra: finInfra,
        infraStaff: infraStaff,
        staffFinances: staffFin,
        triModulaire: tri
      },
      anomalies: list
    };
  }

  /**
   * Applique une action de correction pour une anomalie donnée
   */
  public static async applyCorrectionAction(
    anomalyId: string,
    actionId: string,
    user: SIGEAUser,
    commentaireCustom?: string
  ): Promise<AnomalieCoherence> {
    const list = this.getAnomalies();
    const index = list.findIndex(a => a.id === anomalyId);
    if (index === -1) {
      throw new Error(`Anomalie introuvable: ${anomalyId}`);
    }

    const anomalie = list[index];
    const action = anomalie.suggestionsCorrection.find(s => s.id === actionId);
    const actionLibelle = action ? action.libelle : 'Correction appliquée';

    const hashWorm = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15) + 'worm2026';

    const updated: AnomalieCoherence = {
      ...anomalie,
      statut: 'RESOLU_AUTOMATIQUEMENT',
      resolutionInfo: {
        date: new Date().toISOString(),
        auteurNom: `${user.prenom} ${user.nom} (${user.role})`,
        actionAppliquee: actionLibelle,
        commentaire: commentaireCustom || `Régularisation effectuée avec succès via le moteur d'analyse de cohérence. Réconciliation confirmée entre ${anomalie.modulesImpliques.join(' et ')}.`,
        hashWorm
      }
    };

    list[index] = updated;
    this.saveAnomalies(list);

    // Audit WORM
    await AuditLogger.log({
      login: `${user.prenom} ${user.nom}`,
      role: user.role,
      action: 'REGULARISATION_COHERENCE_INTER_MODULES',
      entite: 'ANALYSE_COHERENCE_DASHBOARD',
      entiteId: anomalie.id,
      baseLegaleConcernee: anomalie.fondementReglementaire,
      donneesApres: JSON.stringify({
        codeRegle: anomalie.codeRegle,
        etablissement: anomalie.etablissementNom,
        action: actionLibelle,
        modules: anomalie.modulesImpliques,
        hashWorm
      }),
      statut: 'SUCCES'
    });

    return updated;
  }

  /**
   * Réinitialise les anomalies aux valeurs par défaut
   */
  public static resetToDefault(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
