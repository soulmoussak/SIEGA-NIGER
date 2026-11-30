/**
 * Service Centralisé de Validation Hiérarchique Multi-Niveaux (SIGEA-MEN)
 * Conforme au Titre II (Organigramme), Titre I.8 (Staffing), Titre V.6 (Logistique) et Titre VIII (Zéro Papier)
 * Permet aux supérieurs de valider ou rejeter les demandes de tous les modules depuis leur Workspace.
 */

import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export type ModuleSourceValidation = 
  | 'LOGISTIQUE' 
  | 'STAFFING_DRH' 
  | 'INFRASTRUCTURES' 
  | 'ACTES_REGALIENS' 
  | 'CRISES_URGENCE' 
  | 'ENSEIGNEMENT_PRIVE' 
  | 'FINANCES_MATERIEL' 
  | 'EXAMENS' 
  | 'ORGANES_COMMUNAUTE';

export interface EtapeValidationCircuit {
  id: string;
  ordre: number;
  niveauHierarchique: number;
  roleLibelleAttendu: string;
  acteurAttenduTitre: string;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'NON_ATTEINT';
  valideurNom?: string;
  valideurRole?: string;
  dateAction?: string;
  commentaire?: string;
  baseLegale?: string;
}

export interface DemandeValidationItem {
  id: string;
  reference: string;
  moduleSource: ModuleSourceValidation;
  titre: string;
  descriptionDetaillee: string;
  codeUEI: string;
  structureNom: string;
  region: string;
  departement: string;
  commune: string;
  village?: string;
  hameau?: string;
  demandeurNom: string;
  demandeurRole: string;
  dateSoumission: string;
  urgence: 'NORMALE' | 'HAUTE' | 'URGENCE_ABSOLUE_CRIS';
  statutGlobal: 'EN_ATTENTE_VALIDATION' | 'VALIDE_DEFINITIF' | 'REJETE' | 'COMPLEMENT_REQUIS';
  etapeActuelleIndex: number; // 0-based
  etapes: EtapeValidationCircuit[];
  donneesMetier: Record<string, any>;
  motifRejet?: string;
  dateCloture?: string;
}

type ValidationListener = (demandes: DemandeValidationItem[]) => void;

// Jeu de données initial cross-modules avec circuits réels d'approbation
const INITIAL_DEMANDES_VALIDATION: DemandeValidationItem[] = [
  // 1. LOGISTIQUE : Tables-bancs & Manuels (École Primaire Château 1)
  {
    id: 'VAL-LOG-2026-001',
    reference: 'REQ-MAT-2026-0084',
    moduleSource: 'LOGISTIQUE',
    titre: 'Réquisition Prioritaire : 40 Tables-Bancs et 120 Manuels Français CP',
    descriptionDetaillee: 'Déficit constaté suite aux inscriptions massives de rentrée. 40 élèves travaillent en surnombre et 2 classes de CP n\'ont pas le ratio minimal de 1 manuel pour 2 élèves.',
    codeUEI: 'UEI-NIA-EP-0012',
    structureNom: 'École Primaire Château 1',
    region: 'Niamey',
    departement: 'Niamey 1',
    commune: 'Niamey 1',
    village: 'Château Rural',
    hameau: 'Hameau Château Est',
    demandeurNom: 'M. Boubacar Seyni',
    demandeurRole: 'Directeur d\'École Primaire (Niveau 18)',
    dateSoumission: '2026-09-24',
    urgence: 'HAUTE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // À l'étape ICEP
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 18,
        roleLibelleAttendu: 'Directeur d\'Établissement',
        acteurAttenduTitre: 'Directeur d\'École',
        statut: 'VALIDE',
        valideurNom: 'M. Boubacar Seyni',
        valideurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
        dateAction: '2026-09-24 08:30',
        commentaire: 'Demande certifiée conforme aux effectifs physiques constatés (450 élèves inscrits).'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 13,
        roleLibelleAttendu: 'Inspecteur ICEP Circonscription',
        acteurAttenduTitre: 'Inspecteur de l\'Enseignement Primaire (ICEP)',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté N° 0117/MEN Titre II'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN',
        acteurAttenduTitre: 'Directeur Régional (DREN Niamey)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Arrêté N° 0117/MEN'
      },
      {
        id: 'ETP-4',
        ordre: 4,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur DRFM Centrale',
        acteurAttenduTitre: 'Régie Centrale des Stocks (DRFM / MEN)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Arrêté N° 0116/MEN Titre V.6'
      }
    ],
    donneesMetier: {
      typeMateriel: 'MOBILIER_ET_MANUELS',
      articles: [
        { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 40, unite: 'Unités' },
        { designation: 'Manuels de Français CP', quantiteDemandee: 120, unite: 'Exemplaires' }
      ],
      effectifEleves: 450,
      sallesClasses: 8
    }
  },

  // 2. LOGISTIQUE D'URGENCE : Tentes ESU et Kits Élèves (École Primaire Bosso)
  {
    id: 'VAL-LOG-2026-002',
    reference: 'REQ-CRI-2026-0019',
    moduleSource: 'LOGISTIQUE',
    titre: 'Dotation d\'Urgence Absolue : 3 Tentes ESU et 250 Kits Scolaires Déplacés',
    descriptionDetaillee: 'Inondation majeure de la Komadougou ayant détruit 3 classes sous paillote et les stocks de fournitures. Nécessité d\'un déploiement d\'urgence sous 48h.',
    codeUEI: 'UEI-DIF-BOS-0081',
    structureNom: 'École Primaire Bosso Centre',
    region: 'Diffa',
    departement: 'Bosso',
    commune: 'Bosso',
    village: 'Bosso Rural',
    hameau: 'Campement Déplacé de Bosso Est',
    demandeurNom: 'M. Moustapha Kaka',
    demandeurRole: 'Directeur d\'École Primaire (Niveau 18)',
    dateSoumission: '2026-09-23',
    urgence: 'URGENCE_ABSOLUE_CRIS',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 2, // Validé par ICEP, actuellement chez le DREN
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 18,
        roleLibelleAttendu: 'Directeur d\'Établissement',
        acteurAttenduTitre: 'Directeur d\'École',
        statut: 'VALIDE',
        valideurNom: 'M. Moustapha Kaka',
        valideurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
        dateAction: '2026-09-23 09:15',
        commentaire: 'Urgence absolue : 340 élèves sans abri suite à la crue.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 13,
        roleLibelleAttendu: 'Inspecteur ICEP Circonscription',
        acteurAttenduTitre: 'Inspecteur ICEP Bosso',
        statut: 'VALIDE',
        valideurNom: 'Mme Aïcha Mahamadou',
        valideurRole: 'ROLE_ICEP_INSPECTOR',
        dateAction: '2026-09-23 14:00',
        commentaire: 'Constat visuel effectué avec la sous-préfecture. Transmission immédiate au DREN pour réquisition prépositionnée.'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN',
        acteurAttenduTitre: 'Directeur Régional (DREN Diffa)',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté N° 0117/MEN & Protocole ESU'
      },
      {
        id: 'ETP-4',
        ordre: 4,
        niveauHierarchique: 2,
        roleLibelleAttendu: 'Secrétaire Général / Cellule de Crise',
        acteurAttenduTitre: 'Secrétariat Général du MEN',
        statut: 'NON_ATTEINT',
        baseLegale: 'Décret N° 2021-349/PRN'
      }
    ],
    donneesMetier: {
      typeMateriel: 'KITS_URGENCE_ESU',
      articles: [
        { designation: 'Kits d\'Urgence Tentes Éducatives 50 places', quantiteDemandee: 3, unite: 'Tentes' },
        { designation: 'Kits Scolaires Individuels Élève', quantiteDemandee: 250, unite: 'Kits Complets' },
        { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 60, unite: 'Unités' }
      ],
      effectifEleves: 340
    }
  },

  // 3. STAFFING & DRH : Affectation d'un Maître Suppléant (Règle 1.8 CCT)
  {
    id: 'VAL-DRH-2026-003',
    reference: 'AFF-DRH-2026-0112',
    moduleSource: 'STAFFING_DRH',
    titre: 'Affectation Prioritaire : Enseignant Titulaire pour la Classe de CM2',
    descriptionDetaillee: 'Vacance de poste suite au départ en stage de perfectionnement de l\'enseignant titulaire. Nécessité d\'un remplacement immédiat pour préserver la préparation du CEP.',
    codeUEI: 'UEI-MAR-EP-0044',
    structureNom: 'École Primaire Gabi 1',
    region: 'Maradi',
    departement: 'Madarounfa',
    commune: 'Gabi',
    village: 'Village de Gabi',
    hameau: 'Hameau Dan Kouloulou',
    demandeurNom: 'M. Ibrahim Oumarou',
    demandeurRole: 'Directeur d\'École Primaire (Niveau 18)',
    dateSoumission: '2026-09-21',
    urgence: 'HAUTE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // En attente chez DDEN/DREN
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 18,
        roleLibelleAttendu: 'Directeur d\'Établissement',
        acteurAttenduTitre: 'Directeur d\'École',
        statut: 'VALIDE',
        valideurNom: 'M. Ibrahim Oumarou',
        valideurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
        dateAction: '2026-09-21 10:00',
        commentaire: 'Signalement de vacance de poste conforme au Titre I.8 du CCT.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN Maradi',
        acteurAttenduTitre: 'DREN Maradi (Direction des Ressources Humaines)',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté N° 0117/MEN Art. 1.8'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur DRH Centrale',
        acteurAttenduTitre: 'Direction des Ressources Humaines (DRH/MEN)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Décret N° 2021-349/PRN'
      }
    ],
    donneesMetier: {
      classeConcernee: 'CM2 Section B',
      effectifClasse: 48,
      profilRequis: 'Instituteur Adjoint ou Titulaire',
      dateEffetSouhaitee: '2026-10-01'
    }
  },

  // 4. INFRASTRUCTURES : Remplacement de 4 Salles en Paillote par du Dur (CEG Gamkalley)
  {
    id: 'VAL-INF-2026-004',
    reference: 'INFRA-BTP-2026-0041',
    moduleSource: 'INFRASTRUCTURES',
    titre: 'Projet d\'Investissement : Construction de 4 Salles en Dur & Bloc Latrines',
    descriptionDetaillee: 'Programme Zéro Paillote : 4 salles de classe construites en matériaux précaires menacent de s\'effondrer et exposent les élèves aux intempéries.',
    codeUEI: 'UEI-NIA-CEG-0004',
    structureNom: 'CEG Gamkalley Niamey',
    region: 'Niamey',
    departement: 'Niamey 4',
    commune: 'Niamey 4',
    village: 'Saga Rural',
    hameau: 'Quartier Périurbain Saga Gourma',
    demandeurNom: 'M. Salissou Garba',
    demandeurRole: 'Principal du Collège (Niveau 18)',
    dateSoumission: '2026-09-18',
    urgence: 'HAUTE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // En attente chez le DREN
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 18,
        roleLibelleAttendu: 'Chef d\'Établissement',
        acteurAttenduTitre: 'Principal du Collège',
        statut: 'VALIDE',
        valideurNom: 'M. Salissou Garba',
        valideurRole: 'ROLE_ETAB_DIR_CEG',
        dateAction: '2026-09-18 11:20',
        commentaire: 'Étude technique préalable et plan cadastral validés par le comité de gestion.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN Niamey',
        acteurAttenduTitre: 'DREN Niamey (Service des Infrastructures)',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté N° 0117/MEN'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur DIES Centrale',
        acteurAttenduTitre: 'Direction des Infrastructures et Équipements Scolaires (DIES)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Programme National Zéro Paillote'
      }
    ],
    donneesMetier: {
      budgetEstimeFCFA: 38500000,
      nombreSalles: 4,
      pointEauInclus: true,
      blocLatrinesInclus: true
    }
  },

  // 5. ACTES RÉGALIENS : Arrêté Portant Délégation de Signature Logistique
  {
    id: 'VAL-ACT-2026-005',
    reference: 'ACT-REG-2026-0092',
    moduleSource: 'ACTES_REGALIENS',
    titre: 'Projet d\'Arrêté Ministériel : Délégation de Signature pour Convois Logistiques',
    descriptionDetaillee: 'Autorisation accordée aux Directeurs Régionaux (DREN) d\'émettre directement les ordres de réapprovisionnement automatique d\'urgence au titre du Titre V.6.',
    codeUEI: 'UEI-MEN-CENTRAL',
    structureNom: 'Secrétariat Général du MEN',
    region: 'Niamey',
    departement: 'Niamey 1',
    commune: 'Niamey 1',
    demandeurNom: 'Amadou Kassoum',
    demandeurRole: 'Secrétaire Général du Ministère (Niveau 2)',
    dateSoumission: '2026-09-22',
    urgence: 'NORMALE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 0, // Chez le Ministre
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 0,
        roleLibelleAttendu: 'Ministre de l\'Éducation Nationale',
        acteurAttenduTitre: 'Mr Le Ministre de l\'Éducation Nationale',
        statut: 'EN_ATTENTE',
        baseLegale: 'Décret N° 2021-319/PM & Décret N° 2021-349/PRN'
      }
    ],
    donneesMetier: {
      natureActe: 'ARRETE_MINISTERIEL',
      typeSignature: 'PARAPHEUR_HYBRIDE_AES256',
      beneficiaires: '8 Directeurs Régionaux (DREN)'
    }
  },

  // 6. ENSEIGNEMENT PRIVÉ : Agrément d'Ouverture d'un Collège Privé
  {
    id: 'VAL-PRV-2026-006',
    reference: 'AGR-PRV-2026-0014',
    moduleSource: 'ENSEIGNEMENT_PRIVE',
    titre: 'Demande d\'Agrément d\'Ouverture : Complexe Scolaire Privé « Le Progrès »',
    descriptionDetaillee: 'Dossier de conformité technique, pédagogique et sécuritaire complet pour l\'ouverture de 6 classes du premier cycle secondaire à Maradi.',
    codeUEI: 'UEI-MAR-PRV-0089',
    structureNom: 'Groupe Scolaire Le Progrès Maradi',
    region: 'Maradi',
    departement: 'Maradi Ville',
    commune: 'Maradi 2',
    demandeurNom: 'M. Ousmane Abdou',
    demandeurRole: 'Promoteur / Fondateur Privé',
    dateSoumission: '2026-09-15',
    urgence: 'NORMALE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // Chez DREN Maradi
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 14,
        roleLibelleAttendu: 'Inspecteur IESG Secondaire',
        acteurAttenduTitre: 'Inspection Secondaire Maradi',
        statut: 'VALIDE',
        valideurNom: 'M. Salifou Garba',
        valideurRole: 'ROLE_IESG_INSPECTOR',
        dateAction: '2026-09-17 15:30',
        commentaire: 'Enquête de commodo et incommodo favorable. Bâtiments conformes aux normes d\'aération et sécurité.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN Maradi',
        acteurAttenduTitre: 'DREN Maradi',
        statut: 'EN_ATTENTE',
        baseLegale: 'Loi d\'Orientation du Système Éducatif Nigérien (LOSEN)'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur DEPRI Centrale',
        acteurAttenduTitre: 'Direction de l\'Enseignement Privé (DEPRI/MEN)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Arrêté N° 0116/MEN'
      }
    ],
    donneesMetier: {
      capaciteAccueil: 240,
      cycles: ['COLLEGE_6E_A_3E'],
      garantieBancaireValidee: true
    }
  },

  // 7. LOGISTIQUE RÉGIONALE : Dotation Manuels & Fournitures (École Primaire Gabi 1 - Maradi)
  {
    id: 'VAL-LOG-2026-007',
    reference: 'REQ-MAT-MAR-2026-0044',
    moduleSource: 'LOGISTIQUE',
    titre: 'Réquisition Matériel : 300 Manuels de Calcul CM2 et 50 Tables-Bancs',
    descriptionDetaillee: 'Dotation pour l\'école primaire du Hameau Dan Kouloulou suite au rattachement de 65 nouveaux écoliers nomades. Validation urgente requise avant la saison des pluies.',
    codeUEI: 'UEI-MAR-EP-0044',
    structureNom: 'École Primaire Gabi 1',
    region: 'Maradi',
    departement: 'Madarounfa',
    commune: 'Gabi',
    village: 'Village de Gabi',
    hameau: 'Hameau Dan Kouloulou',
    demandeurNom: 'M. Ibrahim Oumarou',
    demandeurRole: 'Directeur d\'École Primaire (Niveau 18)',
    dateSoumission: '2026-09-24',
    urgence: 'HAUTE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 2, // Validé par Directeur & ICEP, actuellement chez DREN Maradi
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 18,
        roleLibelleAttendu: 'Directeur d\'Établissement',
        acteurAttenduTitre: 'Directeur d\'École',
        statut: 'VALIDE',
        valideurNom: 'M. Ibrahim Oumarou',
        valideurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
        dateAction: '2026-09-24 09:00',
        commentaire: 'Demande vérifiée avec le comité de gestion CGDES du village.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 13,
        roleLibelleAttendu: 'Inspecteur ICEP Circonscription',
        acteurAttenduTitre: 'Inspectrice ICEP Madarounfa',
        statut: 'VALIDE',
        valideurNom: 'Mme Zeinabou Garba',
        valideurRole: 'ROLE_ICEP_INSPECTOR',
        dateAction: '2026-09-24 16:30',
        commentaire: 'Avis très favorable. Urgence avérée pour le secteur pastoral.'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN Maradi',
        acteurAttenduTitre: 'DREN Maradi (Régie des Stocks)',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté N° 0117/MEN Titre V.6'
      },
      {
        id: 'ETP-4',
        ordre: 4,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur DRFM Centrale',
        acteurAttenduTitre: 'Direction des Ressources Financières et Matérielles (DRFM)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Arrêté N° 0116/MEN'
      }
    ],
    donneesMetier: {
      typeMateriel: 'MANUELS_ET_MOBILIER',
      articles: [
        { designation: 'Livrets d\'Apprentissage Mathématiques CM2', quantiteDemandee: 300, unite: 'Exemplaires' },
        { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 50, unite: 'Unités' }
      ],
      effectifEleves: 245
    }
  },

  // 8. FINANCES & CGDES : Décaissement Subvention École Rurale (Tillabéri)
  {
    id: 'VAL-FIN-2026-008',
    reference: 'FIN-SUB-2026-0188',
    moduleSource: 'FINANCES_MATERIEL',
    titre: 'Ordonnancement de Subvention : Fonds d\'Urgence CGDES pour Cantine Scolaire',
    descriptionDetaillee: 'Allocation budgétaire déconcentrée de 2 850 000 FCFA pour l\'approvisionnement en céréales locales du réfectoire scolaire de Tondibia (320 rations quotidiennes).',
    codeUEI: 'UEI-TIL-EP-0089',
    structureNom: 'École Primaire Tondibia 2',
    region: 'Tillabéri',
    departement: 'Kollo',
    commune: 'Kollo',
    village: 'Village de Tondibia',
    hameau: 'Hameau Tondibia Fleuve',
    demandeurNom: 'M. Harouna Kaka',
    demandeurRole: 'Directeur Départemental DDEN Kollo',
    dateSoumission: '2026-09-22',
    urgence: 'HAUTE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // Chez DREN Tillabéri ou SG
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 12,
        roleLibelleAttendu: 'Directeur Départemental DDEN',
        acteurAttenduTitre: 'DDEN Kollo',
        statut: 'VALIDE',
        valideurNom: 'M. Harouna Kaka',
        valideurRole: 'ROLE_DDEN_DIRECTOR',
        dateAction: '2026-09-22 11:00',
        commentaire: 'Comptabilité certifiée conforme par le trésorier communal.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN Tillabéri',
        acteurAttenduTitre: 'DREN Tillabéri (Division Administrative et Financière)',
        statut: 'EN_ATTENTE',
        baseLegale: 'Décret N° 2021-349/PRN'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur DRFM Centrale',
        acteurAttenduTitre: 'Régie Centrale des Dépenses (DRFM)',
        statut: 'NON_ATTEINT',
        baseLegale: 'Loi de Finances'
      }
    ],
    donneesMetier: {
      montantFCFA: 2850000,
      beneficiairesEleves: 320,
      periodeCouverte: 'Trimestre 1 2026-2027',
      natureDepense: 'CANTINE_VIVRES_LOCAUX'
    }
  },

  // 9. EXAMENS : Dérogation Candidats Sans Acte d'État Civil (Niamey & Maradi)
  {
    id: 'VAL-EXA-2026-009',
    reference: 'EXA-DER-2026-0032',
    moduleSource: 'EXAMENS',
    titre: 'Dérogation Régalienne : Inscription de 85 Élèves au CEP sans Acte de Naissance',
    descriptionDetaillee: 'Dossier collectif d\'élèves en classe de CM2 issus de campements pastoraux et hameaux reculés. Présomption d\'âge délivrée par le tribunal d\'instance et certificat de scolarité SIGEA joint.',
    codeUEI: 'UEI-DEX-CENTRAL',
    structureNom: 'Direction des Examens et Concours (DECO)',
    region: 'Niamey',
    departement: 'Niamey 1',
    commune: 'Niamey 1',
    demandeurNom: 'Pr. Nouhou Seydou',
    demandeurRole: 'Directeur DECO (Niveau 5)',
    dateSoumission: '2026-09-23',
    urgence: 'HAUTE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // Chez le Ministre
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 5,
        roleLibelleAttendu: 'Directeur des Examens DECO',
        acteurAttenduTitre: 'Direction des Examens et Concours (DECO)',
        statut: 'VALIDE',
        valideurNom: 'Pr. Nouhou Seydou',
        valideurRole: 'ROLE_DIRECTEUR_CENTRAL',
        dateAction: '2026-09-23 15:45',
        commentaire: 'Enquête d\'identification biométrique positive sur le MDM national.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 0,
        roleLibelleAttendu: 'Ministre de l\'Éducation Nationale',
        acteurAttenduTitre: 'Mr Le Ministre de l\'Éducation Nationale',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté Portant Organisation du CEP & LOSEN'
      }
    ],
    donneesMetier: {
      nombreCandidats: 85,
      examenConcerne: 'CEP_SESSION_2027',
      biometrieEnrolee: true
    }
  },

  // 10. ORGANES COMMUNAUTAIRES : Approbation Plan d'Amélioration CGDES (Mirriah / Zinder)
  {
    id: 'VAL-ORG-2026-010',
    reference: 'CGDES-COP-2026-0056',
    moduleSource: 'ORGANES_COMMUNAUTE',
    titre: 'Contrat d\'Objectifs École-Communauté : Comité de Gestion CGDES Dogo',
    descriptionDetaillee: 'Convention triennale entre l\'APE, la mairie rurale de Mirriah et l\'école primaire pour l\'entretien des toitures et le maintien du taux de fréquentation des filles à plus de 90%.',
    codeUEI: 'UEI-ZIN-EP-0062',
    structureNom: 'École Primaire Dogo Centre',
    region: 'Zinder',
    departement: 'Mirriah',
    commune: 'Mirriah',
    village: 'Village de Dogo',
    hameau: 'Hameau Guidan Bado',
    demandeurNom: 'M. Mahamadou Lawan',
    demandeurRole: 'Président du Comité CGDES',
    dateSoumission: '2026-09-20',
    urgence: 'NORMALE',
    statutGlobal: 'EN_ATTENTE_VALIDATION',
    etapeActuelleIndex: 1, // Chez ICEP Mirriah
    etapes: [
      {
        id: 'ETP-1',
        ordre: 1,
        niveauHierarchique: 19,
        roleLibelleAttendu: 'Président CGDES / APE',
        acteurAttenduTitre: 'Comité de Gestion CGDES',
        statut: 'VALIDE',
        valideurNom: 'M. Mahamadou Lawan',
        valideurRole: 'ROLE_COMMUNAUTE_CGDES',
        dateAction: '2026-09-20 17:00',
        commentaire: 'Procès-verbal de l\'assemblée générale villageoise voté à l\'unanimité.'
      },
      {
        id: 'ETP-2',
        ordre: 2,
        niveauHierarchique: 13,
        roleLibelleAttendu: 'Inspecteur ICEP Circonscription',
        acteurAttenduTitre: 'Inspection ICEP Mirriah',
        statut: 'EN_ATTENTE',
        baseLegale: 'Arrêté N° 0117/MEN / Titre VII'
      },
      {
        id: 'ETP-3',
        ordre: 3,
        niveauHierarchique: 9,
        roleLibelleAttendu: 'Directeur Régional DREN Zinder',
        acteurAttenduTitre: 'DREN Zinder',
        statut: 'NON_ATTEINT',
        baseLegale: 'Arrêté N° 0117/MEN'
      }
    ],
    donneesMetier: {
      contributionVillageFCFA: 650000,
      engagementMairieFCFA: 1200000,
      cibleScolarisationFilles: '92%'
    }
  }
];

class ValidationEngineService {
  private demandes: DemandeValidationItem[] = [...INITIAL_DEMANDES_VALIDATION];
  private listeners: ValidationListener[] = [];

  // Abonnement aux modifications d'état
  subscribe(listener: ValidationListener): () => void {
    this.listeners.push(listener);
    listener([...this.demandes]);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const copy = [...this.demandes];
    this.listeners.forEach(l => l(copy));
  }

  // Récupérer toutes les demandes
  getAllDemandes(): DemandeValidationItem[] {
    return [...this.demandes];
  }

  // Filtrer les demandes en attente spécifiquement pour un acteur selon son niveau et sa zone
  getPendingForUser(user: SIGEAUser): DemandeValidationItem[] {
    return this.demandes.filter(item => {
      if (item.statutGlobal !== 'EN_ATTENTE_VALIDATION') return false;
      const etape = item.etapes[item.etapeActuelleIndex];
      if (!etape || etape.statut !== 'EN_ATTENTE') return false;

      // 1. Concordance de niveau hiérarchique
      const isLevelMatch = etape.niveauHierarchique === user.niveau ||
        (user.niveau === 0) || // Ministre peut arbitrer les étapes ministérielles ou dérogatoires
        (user.niveau === 2 && etape.niveauHierarchique <= 4) || // SG supervise les directions
        (user.niveau === 9 && etape.niveauHierarchique === 9) || // DREN
        (user.niveau === 12 && etape.niveauHierarchique === 12) || // DDEN
        (user.niveau === 13 && etape.niveauHierarchique === 13); // ICEP

      // 2. Concordance territoriale (sauf niveau central 0 à 7 qui a juridiction nationale)
      if (user.niveau >= 8 && user.region) {
        if (item.region && item.region !== user.region) {
          return false;
        }
      }

      return isLevelMatch;
    });
  }

  // Valider une étape du circuit
  async validerEtape(
    demandeId: string, 
    user: SIGEAUser, 
    commentaire: string = 'Vu et validé avec visa hiérarchique conforme',
    quantiteAccordeeModifiee?: number
  ): Promise<boolean> {
    const item = this.demandes.find(d => d.id === demandeId);
    if (!item) return false;

    const etapeIndex = item.etapeActuelleIndex;
    const etapeCourante = item.etapes[etapeIndex];
    if (!etapeCourante) return false;

    // Mettre à jour l'étape courante
    etapeCourante.statut = 'VALIDE';
    etapeCourante.valideurNom = `${user.prenom} ${user.nom}`;
    etapeCourante.valideurRole = user.role;
    etapeCourante.dateAction = new Date().toLocaleString('fr-FR');
    etapeCourante.commentaire = commentaire;

    // Si modification de quantité (ex: matériel logistique)
    if (quantiteAccordeeModifiee !== undefined && item.donneesMetier?.articles) {
      item.donneesMetier.articles = item.donneesMetier.articles.map((art: any) => ({
        ...art,
        quantiteAccordee: quantiteAccordeeModifiee
      }));
    }

    const isLastEtape = etapeIndex >= item.etapes.length - 1;

    if (isLastEtape) {
      item.statutGlobal = 'VALIDE_DEFINITIF';
      item.dateCloture = new Date().toISOString().split('T')[0];
    } else {
      item.etapeActuelleIndex = etapeIndex + 1;
      const prochaineEtape = item.etapes[item.etapeActuelleIndex];
      if (prochaineEtape) {
        prochaineEtape.statut = 'EN_ATTENTE';
      }
    }

    // Journalisation WORM opposable
    await AuditLogger.log({
      login: user.login,
      role: user.role,
      action: `VALIDATION_HIERARCHIQUE_${item.moduleSource}_ETAPE_${etapeIndex + 1}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: item.reference,
      baseLegaleConcernee: etapeCourante.baseLegale || 'Arrêté N° 0117/MEN Titre II',
      donneesApres: JSON.stringify({
        moduleSource: item.moduleSource,
        etape: etapeCourante.acteurAttenduTitre,
        etapeNumero: etapeIndex + 1,
        totalEtapes: item.etapes.length,
        valideur: `${user.prenom} ${user.nom}`,
        valideurRole: user.role,
        decision: 'VISA_ACCORDE',
        statutFinal: item.statutGlobal,
        commentaire,
        structure: item.structureNom,
        region: item.region,
        titreDossier: item.titre,
        quantiteAccordee: quantiteAccordeeModifiee,
        montantFCFA: item.donneesMetier?.montantEstime || item.donneesMetier?.montantFCFA
      }),
      statut: 'SUCCES'
    });

    this.notify();
    return true;
  }

  // Rejeter une demande
  async rejeterEtape(
    demandeId: string, 
    user: SIGEAUser, 
    motifRejet: string
  ): Promise<boolean> {
    const item = this.demandes.find(d => d.id === demandeId);
    if (!item) return false;

    const etapeIndex = item.etapeActuelleIndex;
    const etapeCourante = item.etapes[etapeIndex];
    if (!etapeCourante) return false;

    etapeCourante.statut = 'REJETE';
    etapeCourante.valideurNom = `${user.prenom} ${user.nom}`;
    etapeCourante.valideurRole = user.role;
    etapeCourante.dateAction = new Date().toLocaleString('fr-FR');
    etapeCourante.commentaire = `[REJET NOTIFIÉ] : ${motifRejet}`;

    item.statutGlobal = 'REJETE';
    item.motifRejet = motifRejet;
    item.dateCloture = new Date().toISOString().split('T')[0];

    await AuditLogger.log({
      login: user.login,
      role: user.role,
      action: `REJET_HIERARCHIQUE_${item.moduleSource}_ETAPE_${etapeIndex + 1}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: item.reference,
      baseLegaleConcernee: etapeCourante.baseLegale || 'Arrêté N° 0117/MEN Titre II',
      donneesApres: JSON.stringify({
        moduleSource: item.moduleSource,
        etape: etapeCourante.acteurAttenduTitre,
        etapeNumero: etapeIndex + 1,
        totalEtapes: item.etapes.length,
        valideur: `${user.prenom} ${user.nom}`,
        valideurRole: user.role,
        decision: 'REJET_NOTIFIE',
        statutFinal: 'REJETE',
        motifRejet,
        structure: item.structureNom,
        region: item.region,
        titreDossier: item.titre
      }),
      statut: 'SUCCES'
    });

    this.notify();
    return true;
  }

  // Ajouter une nouvelle demande dans le système
  async creerDemande(nouvelleDemande: DemandeValidationItem, user: SIGEAUser): Promise<void> {
    this.demandes = [nouvelleDemande, ...this.demandes];

    await AuditLogger.log({
      login: user.login,
      role: user.role,
      action: `SOUMISSION_CIRCUIT_${nouvelleDemande.moduleSource}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: nouvelleDemande.reference,
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre II',
      donneesApres: JSON.stringify({
        reference: nouvelleDemande.reference,
        titre: nouvelleDemande.titre,
        urgence: nouvelleDemande.urgence
      }),
      statut: 'SUCCES'
    });

    this.notify();
  }
}

export const ValidationService = new ValidationEngineService();
