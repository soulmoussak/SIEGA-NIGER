import { WorkflowInstance, ActeRegalien } from '../types/sigea';

export const WORKFLOWS_INITIAL_INSTANCES: WorkflowInstance[] = [
  {
    id: 'WF-INST-001',
    type: 'STAFF_DECLARATION',
    codeWorkflow: 'WF_DECLARATION_STAFF',
    titre: 'Déclaration et validation annuelle du personnel - EP Château 1',
    initiateur: 'M. Boubacar Seyni (Directeur)',
    dateInitiation: '2026-09-18T09:00:00Z',
    etapesTotales: 9,
    etapeActuelleIndex: 4,
    etapeActuelleLibelle: 'Validation par l\'Inspection (ICEP Niamey Nord)',
    acteursConcernes: ['ROLE_ETAB_DIR_PRIMAIRE', 'ROLE_ICEP_INSPECTOR', 'ROLE_DDEN_DIRECTOR', 'ROLE_DATA_OFFICER'],
    statut: 'EN_COURS',
    baseLegaleId: 'TJ-ARRETE-0117',
    donneesFormulaire: {
      etablissementCode: 'UEI-NIA-EP-0012',
      etablissementNom: 'École Primaire Château 1',
      effectifEnseignants: 12,
      effectifAppui: 2,
      besoinPosteAdditionnel: '1 Enseignant CM1 (Départ retraite)',
      validationCGDES: true
    },
    historiqueEtapes: [
      { etape: '1. Saisie directeur d\'école', acteur: 'Boubacar Seyni', role: 'ROLE_ETAB_DIR_PRIMAIRE', action: 'SOUMIS', date: '2026-09-18T09:15:00Z', commentaire: 'Effectif complet saisi avec 12 enseignants et 2 agents appui' },
      { etape: '2. Complétion fiches agents', acteur: 'Boubacar Seyni', role: 'ROLE_ETAB_DIR_PRIMAIRE', action: 'VALIDE', date: '2026-09-18T10:00:00Z' },
      { etape: '3. Validation directeur', acteur: 'Boubacar Seyni', role: 'ROLE_ETAB_DIR_PRIMAIRE', action: 'VALIDE', date: '2026-09-18T10:30:00Z' },
      { etape: '4. Transmission inspection', acteur: 'Système SIGEA', role: 'ROLE_ETAB_DIR_PRIMAIRE', action: 'VALIDE', date: '2026-09-18T10:35:00Z' }
    ]
  },
  {
    id: 'WF-INST-002',
    type: 'ACTE_REGALIEN',
    codeWorkflow: 'WF_NOM_DR',
    titre: 'Projet d\'Arrêté Ministériel portant nomination du Directeur Régional DREN Maradi',
    initiateur: 'DRH Centrale MEN',
    dateInitiation: '2026-09-20T11:00:00Z',
    etapesTotales: 5,
    etapeActuelleIndex: 3,
    etapeActuelleLibelle: 'Signature du Ministre (Parapheur Électronique)',
    acteursConcernes: ['ROLE_DIR_DRH', 'ROLE_SG', 'ROLE_MINISTRE', 'ROLE_DREN_DIRECTOR'],
    statut: 'EN_COURS',
    baseLegaleId: 'TJ-ARRETE-0117',
    estActeRegalien: true,
    hashSha256: '7b54a23de814407bfa7e562181bc76d8b9818818f918882dfc728eecb8932450',
    codeQrCrypt: 'SIGEA-REGAL-NOM-DR-MARADI-2026-0041',
    donneesFormulaire: {
      candidatNom: 'M. Ibrahim Dan Kande',
      matricule: 'AGT-84729',
      grade: 'Inspecteur Principal de l\'Enseignement',
      structureDestination: 'DREN Maradi',
      visaDL: 'Favorable - Conforme à l\'art. 4 Arrêté 0117'
    },
    historiqueEtapes: [
      { etape: '1. Proposition DRH', acteur: 'Directeur DRH', role: 'ROLE_DIR_DRH', action: 'SOUMIS', date: '2026-09-20T11:20:00Z', commentaire: 'Proposition conforme au profil et ancienneté' },
      { etape: '2. Visa Secrétaire Général', acteur: 'Amadou Kassoum', role: 'ROLE_SG', action: 'VISE', date: '2026-09-21T08:45:00Z', commentaire: 'Dossier vérifié et visé pour signature du Ministre' }
    ]
  },
  {
    id: 'WF-INST-003',
    type: 'TRANSFERT_ELEVE',
    codeWorkflow: 'WF_TRANSFERT',
    titre: 'Demande de transfert élève: Balkissa Seydou (vers CEG Kollo)',
    initiateur: 'Mme Zeinabou Hamani (Tuteur)',
    dateInitiation: '2026-09-22T08:00:00Z',
    etapesTotales: 4,
    etapeActuelleIndex: 2,
    etapeActuelleLibelle: 'Validation par le Directeur (EP Château 1)',
    acteursConcernes: ['ROLE_PARENT', 'ROLE_ETAB_DIR_PRIMAIRE', 'ROLE_ICEP_INSPECTOR'],
    statut: 'EN_COURS',
    baseLegaleId: 'TJ-LOI-98-12',
    donneesFormulaire: {
      idEleveNational: 'NER-DGE-2026-0001843',
      nomEleve: 'Seydou Balkissa',
      classeActuelle: 'CM2 Section B',
      etablissementOrigine: 'École Primaire Château 1',
      etablissementAccueil: 'École Primaire Kollo Centre',
      motif: 'Mutation professionnelle des parents'
    },
    historiqueEtapes: [
      { etape: '1. Demande parentale', acteur: 'Zeinabou Hamani', role: 'ROLE_PARENT', action: 'SOUMIS', date: '2026-09-22T08:15:00Z' }
    ]
  },
  {
    id: 'WF-INST-004',
    type: 'CRISE_URGENCE',
    codeWorkflow: 'WF_SIGNALEMENT_CRISE',
    titre: 'Alerte Crise Inondation & Déplacement Scolaire - Zone Fleuve Niamey 4',
    initiateur: 'Directrice CEG Gamkalley',
    dateInitiation: '2026-09-23T06:30:00Z',
    etapesTotales: 5,
    etapeActuelleIndex: 3,
    etapeActuelleLibelle: 'Plan de contingence & Continuité pédagogique (DREN/SG)',
    acteursConcernes: ['ROLE_ETAB_DIR_CEG', 'ROLE_DDEN_DIRECTOR', 'ROLE_CELLULE_CRISE', 'ROLE_SG', 'ROLE_MINISTRE'],
    statut: 'EN_COURS',
    baseLegaleId: 'TJ-CONST-2010',
    donneesFormulaire: {
      typeCrise: 'INONDATION',
      niveauGravite: 'NIVEAU_3_CRITIQUE',
      etablissementsTouches: ['CEG Gamkalley', 'EP Gamkalley 2'],
      elevesDeplacesEstimes: 420,
      mesuresUrgentes: 'Mise en place d\'abris temporaires et réaffectation vers le Complexe Mariama'
    },
    historiqueEtapes: [
      { etape: '1. Signalement initial', acteur: 'Hadiza Saley', role: 'ROLE_ETAB_DIR_CEG', action: 'SOUMIS', date: '2026-09-23T06:45:00Z' },
      { etape: '2. Qualification DDEN', acteur: 'Ousseini Hamidou', role: 'ROLE_DDEN_DIRECTOR', action: 'VALIDE', date: '2026-09-23T07:30:00Z', commentaire: 'Gravité avérée. Alerte transmise à la Cellule de Crise centrale.' }
    ]
  },
  {
    id: 'WF-INST-005',
    type: 'MDM_FUSION',
    codeWorkflow: 'WF_FUSION_ENTITE',
    titre: 'Résolution doublon identifié sur l\'élève Ousmane Salifou',
    initiateur: 'Moteur MDM Détection Automatique',
    dateInitiation: '2026-09-24T14:00:00Z',
    etapesTotales: 4,
    etapeActuelleIndex: 2,
    etapeActuelleLibelle: 'Arbitrage par le Data Officer (DS/PI)',
    acteursConcernes: ['ROLE_DATA_OFFICER', 'ROLE_DG_ENSEIGNEMENTS'],
    statut: 'EN_COURS',
    baseLegaleId: 'TJ-LOI-98-12',
    donneesFormulaire: {
      entiteMaitre: 'REF_ELEVE',
      idSource: 'NER-DGE-TEMP-99812',
      idCible: 'NER-DGE-2026-0001844',
      scoreSimilaritePhonetique: '96%',
      motifDoublon: 'Erreur de saisie double lors de la rentrée scolaire'
    },
    historiqueEtapes: [
      { etape: '1. Détection automatique et mise en quarantaine', acteur: 'Moteur MDM Daemon', role: 'ROLE_DATA_OFFICER', action: 'SOUMIS', date: '2026-09-24T14:00:05Z' }
    ]
  }
];

// --- 39 ACTES REGALIENS (Titre VIII CCT) ---
export const ACTES_REGALIENS_REF: ActeRegalien[] = [
  {
    id: 'ACTE-01',
    referenceActe: 'ARR-2026-0091/MEN/SG',
    titre: 'Arrêté portant création de l\'École Primaire Publique de Château 1 Niamey',
    typeActe: 'Création d\'établissement public',
    baseLegaleId: 'TJ-ARRETE-0117',
    autoriteSignataire: 'Ministre de l\'Éducation Nationale',
    dateGeneration: '2021-09-01',
    statutHybride: 'ACTIVE_DANS_SI',
    hashSha256: '9a31a98ffc10427ecb8429188d8b9a099f6655c683b5b1cb30058e0a8f82cb33',
    codeQrCrypt: 'SIGEA-ACTE-ARR-2026-0091-MEN-SG-SHA256',
    dateReconciliation: '2021-09-05',
    effetsAppliques: ['Création code UEI-NIA-EP-0012', 'Ouverture des classes CI à CM2', 'Attribution budget de dotation']
  },
  {
    id: 'ACTE-02',
    referenceActe: 'ARR-2026-0144/MEN/SG',
    titre: 'Arrêté portant nomination du Directeur Régional de Niamey (DREN)',
    typeActe: 'Nomination Directeur Régional',
    baseLegaleId: 'TJ-ARRETE-0117',
    autoriteSignataire: 'Ministre de l\'Éducation Nationale',
    dateGeneration: '2024-10-15',
    statutHybride: 'ACTIVE_DANS_SI',
    hashSha256: 'e83c746d0a794e6bf755a90998f4803975ba665809bb4532cf2b60451cf1534e',
    codeQrCrypt: 'SIGEA-ACTE-ARR-2026-0144-MEN-SG-SHA256',
    dateReconciliation: '2024-10-18',
    effetsAppliques: ['Activation rôle ROLE_DREN_DIRECTOR sur login aissata.garba', 'Signature habilitée ordonnateur secondaire']
  },
  {
    id: 'ACTE-03',
    referenceActe: 'ARR-2026-0210/MEN/SG',
    titre: 'Arrêté portant nomination des membres du Conseil Régional de l\'Éducation de Niamey (CRE)',
    typeActe: 'Arrêté de création organe collégial',
    baseLegaleId: 'TJ-DECRET-2016-076',
    autoriteSignataire: 'Gouverneur de la Région de Niamey',
    dateGeneration: '2025-01-20',
    statutHybride: 'ACTIVE_DANS_SI',
    hashSha256: 'b281cfd89167ac2e105e6089725f778a48ef4396013e89547dca9cf13988421f',
    codeQrCrypt: 'SIGEA-ACTE-ARR-2026-0210-MEN-SG-SHA256',
    dateReconciliation: '2025-01-25',
    effetsAppliques: ['Activation espace CRE Niamey', 'Délégation de suivi des projets régionaux']
  },
  {
    id: 'ACTE-04',
    referenceActe: 'ARR-2026-0305/MEN/SG-PRJ',
    titre: 'Projet d\'Arrêté Ministériel de nomination du Directeur Régional de Maradi',
    typeActe: 'Nomination Directeur Régional',
    baseLegaleId: 'TJ-ARRETE-0117',
    autoriteSignataire: 'Ministre de l\'Éducation Nationale',
    dateGeneration: '2026-09-20',
    statutHybride: 'IMPRIME_POUR_SIGNATURE',
    hashSha256: '7b54a23de814407bfa7e562181bc76d8b9818818f918882dfc728eecb8932450',
    codeQrCrypt: 'SIGEA-REGAL-NOM-DR-MARADI-2026-0041',
    effetsAppliques: ['En attente de signature physique par le Ministre et scan réconciliation GED']
  }
];
