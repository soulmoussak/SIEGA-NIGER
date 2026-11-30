/**
 * SIGEA-MEN (Système Intégré de Gestion de l'Éducation et de l'Administration du Niger)
 * Cahier des Charges Technique Intégral et Contractuel - Version 5.0
 * Architecture des Types, Référentiels MDM, Rôles et Gouvernance
 */

// --- 23 NIVEAUX HIERARCHIQUES (Titre II) ---
export type HierarchyLevel = 
  | 0  // Ministre
  | 1  // Cabinet du Ministre
  | 2  // Secrétariat Général (SG)
  | 3  // Inspection Générale des Services (IGS)
  | 4  // Directions Générales (DGE, DGPQ, DGAENF)
  | 5  // Directions Techniques (13)
  | 6  // Directions d'Appui (8)
  | 7  // Divisions Centrales (~47)
  | 8  // Cellules et Points Focaux Centraux
  | 9  // DREN (Directeur Régional)
  | 10 // IPR (Inspection Pédagogique Régionale)
  | 11 // Écoles Normales (EN)
  | 12 // DDEN (Direction Départementale)
  | 13 // ICEP (Inspection Primaire)
  | 14 // IESG (Inspection Secondaire Général)
  | 15 // IA/ENF (Inspection Alphabétisation)
  | 16 // IEFA (Inspection Franco-Arabe)
  | 17 // Secteurs Pédagogiques
  | 18 // Établissements d'Enseignement & Centres AENF
  | 19 // Organes Collégiaux
  | 20 // Acteurs Communautaires & Externes
  | 21 // Personnel d'Appui
  | 22 // Structures de Gouvernance du SIGEA
  | 23; // Super Administrateur / DSI

// --- ROLES SI OFFICIELS (Titre II & Annexes) ---
export type SIRole =
  // Niveau Présidence & Primature (Souveraineté de l'État)
  | 'ROLE_PRESIDENCE'
  | 'ROLE_PRIMATURE'
  // Niveau 0 & 1
  | 'ROLE_MINISTRE'
  | 'ROLE_CABINET'
  | 'ROLE_CHEF_CABINET'
  | 'ROLE_SECRETAIRE_PARTICULIER'
  | 'ROLE_RESP_COMMUNICATION'
  | 'ROLE_CONSEILLER_TECHNIQUE'
  // Niveau 2 & 3
  | 'ROLE_SG'
  | 'ROLE_SG_ADJOINT'
  | 'ROLE_CHEF_BUREAU_ORDRE'
  | 'ROLE_IGS'
  | 'ROLE_INSPECTEUR_SERVICES'
  // Niveau 4
  | 'ROLE_DG'
  | 'ROLE_DG_ENSEIGNEMENTS'
  | 'ROLE_DG_QUALITE'
  | 'ROLE_DG_AENF'
  // Niveau 5 & 6
  | 'ROLE_DIR_TECH'
  | 'ROLE_CHEF_DIVISION'
  | 'ROLE_CHEF_SERVICE'
  | 'ROLE_DIR_DEPP'
  | 'ROLE_DIR_DESG'
  | 'ROLE_DIR_DEFA'
  | 'ROLE_DIR_DEPRI'
  | 'ROLE_DIR_DEPS'
  | 'ROLE_DIR_DPSF'
  | 'ROLE_DIR_DCPLN'
  | 'ROLE_DIR_DFIC'
  | 'ROLE_DIR_DECOS'
  | 'ROLE_DIR_DAGE'
  | 'ROLE_DIR_DPAFA'
  | 'ROLE_DIR_DENF'
  | 'ROLE_DIR_DSE'
  | 'ROLE_DIR_APPUI'
  | 'ROLE_DIR_DEP'
  | 'ROLE_DIR_DAF'
  | 'ROLE_DIR_DGEPP'
  | 'ROLE_DIR_DGAENF'
  | 'ROLE_DIR_DPS_CS'
  | 'ROLE_DIR_DESP'
  | 'ROLE_DIR_DSPI'
  | 'ROLE_DIR_DRH'
  | 'ROLE_DIR_DRFM'
  | 'ROLE_DIR_DIES'
  | 'ROLE_DIR_DL'
  | 'ROLE_DIR_DAIDRP'
  | 'ROLE_DIR_DMPDSP'
  // Niveau 7 & 8
  | 'ROLE_DIV_CENTRALE'
  | 'ROLE_CELLULE'
  | 'ROLE_CELLULE_CRISE'
  | 'ROLE_CELLULE_GENRE'
  | 'ROLE_CELLULE_DSI'
  | 'ROLE_CELLULE_JURIDIQUE'
  | 'ROLE_CELLULE_MARCHES'
  | 'ROLE_CELLULE_CONTROLE'
  | 'ROLE_RSSI'
  | 'ROLE_DATA_OFFICER'
  // Niveau 9, 10, 11
  | 'ROLE_DREN'
  | 'ROLE_DREN_DIRECTOR'
  | 'ROLE_DREN_ADJOINT'
  | 'ROLE_CORRESPONDANT_DREN'
  | 'ROLE_IPR'
  | 'ROLE_IPR_COORDINATOR'
  | 'ROLE_IPR_INSPECTOR'
  | 'ROLE_EN'
  | 'ROLE_EN_DIRECTOR'
  // Niveau 12, 13, 14, 15, 16, 17
  | 'ROLE_DDEN'
  | 'ROLE_DDEN_DIRECTOR'
  | 'ROLE_CORRESPONDANT_DDEN'
  | 'ROLE_ICEP'
  | 'ROLE_ICEP_INSPECTOR'
  | 'ROLE_IESG'
  | 'ROLE_IESG_INSPECTOR'
  | 'ROLE_IAENF'
  | 'ROLE_IAENF_INSPECTOR'
  | 'ROLE_IEFA'
  | 'ROLE_IEFA_INSPECTOR'
  | 'ROLE_SECTEUR'
  | 'ROLE_SECTEUR_CHIEF'
  // Niveau 18: Établissements
  | 'ROLE_ETAB'
  | 'ROLE_ETAB_DIR_PRIMAIRE'
  | 'ROLE_ETAB_DIR_CEG'
  | 'ROLE_ETAB_PROVISEUR'
  | 'ROLE_ETAB_DIR_JARDIN'
  | 'ROLE_LYCEE_CENSEUR'
  | 'ROLE_CEG_SURV_GEN'
  | 'ROLE_LYCEE_SURV_GEN'
  | 'ROLE_CEG_INTENDANT'
  | 'ROLE_LYCEE_INTENDANT'
  | 'ROLE_CEG_PROF_PRINCIPAL'
  | 'ROLE_LYCEE_PROF_PRINCIPAL'
  | 'ROLE_REFERENT_ETAB'
  | 'ROLE_ENSEIGNANT'
  | 'ROLE_ELEVE'
  | 'ROLE_PARENT'
  // Niveau 19 & 20: Organes collégiaux et Communautés
  | 'ROLE_ORGANE'
  | 'ROLE_CRE'
  | 'ROLE_CSRE'
  | 'ROLE_CAPED'
  | 'ROLE_CGDES'
  | 'ROLE_COGES'
  | 'ROLE_COMMUNAUTE'
  | 'ROLE_COMMUNAUTE_CHEF'
  | 'ROLE_PREFET'
  | 'ROLE_MAIRE'
  | 'ROLE_PCR'
  | 'ROLE_GOUVERNEUR'
  | 'ROLE_PTF'
  | 'ROLE_CITOYEN'
  // Niveau 21 & 22
  | 'ROLE_APPUI'
  | 'ROLE_COMPTABLE'
  | 'ROLE_REGISSEUR'
  | 'ROLE_GOUVERNANCE_SIGEA'
  | 'ROLE_COPIL_SIGEA'
  | 'ROLE_COMTECH_SIGEA'
  | 'ROLE_CSSI'
  | 'ROLE_DATA_GOV'
  | 'ROLE_COMITE_METIER';

// --- LANGUES NATIONALES OFFICIELLES (Titre IX & Annexe D) ---
export type SupportedLanguage = 'fr' | 'ha' | 'za' | 'ff' | 'tm';

// --- 28 ENTITES MAITRES DU MASTER DATA MANAGEMENT (Titre IX.1.1) ---
export type MDMEntityCode =
  | 'REF_UNITE_ADMINISTRATIVE'
  | 'REF_STRUCTURE'
  | 'REF_SERVICE'
  | 'REF_DIVISION'
  | 'REF_BUREAU'
  | 'REF_CELLULE'
  | 'REF_POINT_FOCAL'
  | 'REF_AGENT'
  | 'REF_ENSEIGNANT'
  | 'REF_ELEVE'
  | 'REF_ETABLISSEMENT'
  | 'REF_CLASSE'
  | 'REF_MATIERE'
  | 'REF_ANNEE_SCOLAIRE'
  | 'REF_TEXTE_JURIDIQUE'
  | 'REF_DOCUMENT'
  | 'REF_ACTE'
  | 'REF_COMPTE_UTILISATEUR'
  | 'REF_ROLE'
  | 'REF_PERMISSION'
  | 'REF_ORGANE'
  | 'REF_PARTENAIRE'
  | 'REF_PROJET'
  | 'REF_INFRASTRUCTURE'
  | 'REF_EQUIPEMENT'
  | 'REF_ORGANIGRAMME'
  | 'REF_AFFECTATION'
  | 'REF_LISTE_ELEVES';

export interface MDMEntityMeta {
  code: MDMEntityCode;
  nom: string;
  identifiantUnique: string;
  regleUnicite: string;
  proprietaire: string;
  totalRecords: number;
  qualiteScore: number;
  completudeScore: number;
  exactitudeScore: number;
  doublonsDetectes: number;
}

// --- TEXTE JURIDIQUE OFFICIEL (Titre I, 1.7, Titre V.14) ---
export type StatutTexte = 'PROJET' | 'EN_VALIDATION' | 'SIGNE' | 'PUBLIE' | 'EN_VIGUEUR' | 'MODIFIE' | 'ABROGE' | 'SUSPENDU' | 'CONSOLIDE';

export interface TexteJuridique {
  id: string;
  refTexte: string;
  titre: string;
  type: 'LOI' | 'DECRET' | 'ARRETE' | 'DECISION' | 'CIRCULAIRE' | 'NOTE_SERVICE' | 'CONVENTION';
  auteur: string;
  signataire: string;
  dateSignature: string;
  dateVigueur: string;
  dateAbrogation?: string;
  statut: StatutTexte;
  resume: string;
  baseLegaleSuperieure?: string;
  articlesCles: string[];
  structuresConcernees: string[];
  rolesConcernes: SIRole[];
  fichiers: string;
  hashSha256: string;
}

// --- STRUCTURE ADMINISTRATIVE / ETABLISSEMENT (Titre II & IV) ---
export interface StructureAdministrative {
  id: string;
  codeStructure: string;
  nom: string;
  type: 'CENTRAL' | 'DREN' | 'DDEN' | 'ICEP' | 'IESG' | 'IEFA' | 'IAENF' | 'SECTEUR' | 'ETABLISSEMENT' | 'EN';
  niveau: HierarchyLevel;
  region: string;
  departement?: string;
  commune?: string;
  statut: 'ACTIF' | 'EN_CREATION' | 'FERME' | 'EN_ATTENTE_ACTIVATION';
  baseLegaleId: string;
  responsableNom?: string;
  responsableMatricule?: string;
  gpsCoordonnees?: { lat: number; lng: number };
  effectifPersonnelTotal: number;
  effectifElevesTotal?: number;
  estConformeStaff: boolean; // Règle 1.8: aucun établissement validé sans liste minimale de personnel
}

// --- ELEVE (Titre I.9, Titre V.4) ---
export interface Eleve {
  id: string;
  idEleveNational: string; // MDM Unique
  nom: string;
  prenom: string;
  dateNaissance: string;
  lieuNaissance: string;
  genre: 'M' | 'F';
  etablissementId: string;
  etablissementNom: string;
  classeId: string;
  classeNom: string;
  nomTuteur: string;
  contactTuteur: string;
  statut: 'INSCRIT' | 'TRANSFERE' | 'ABANDONNE' | 'RADIE' | 'REINTEGRE';
  derniereMiseAJour: string;
  baseLegaleActeId?: string;
}

// --- AGENT & ENSEIGNANT (Titre I.8, Titre III.58) ---
export interface AgentPersonnel {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  type: 'FONCTIONNAIRE' | 'CONTRACTUEL' | 'COMMUNAUTAIRE' | 'REMPLACANT' | 'STAGIAIRE';
  corps: 'ENSEIGNANT' | 'ADMINISTRATIF' | 'TECHNIQUE' | 'APPUI';
  structureId: string;
  structureNom: string;
  roleFonctionnel: string;
  roleSI: SIRole;
  classesAffectees?: string[]; // IDs des classes
  matieresEnseignees?: string[];
  statut: 'ACTIF' | 'DEPART' | 'MUTATION' | 'CONGE' | 'DISPONIBILITE' | 'RETRAITE';
  datePriseFonction: string;
  baseLegaleNominationId: string;
  compteActif: boolean;
  login: string;
  authentification2FA: boolean;
}

// --- CLASSE (Titre I.9) ---
export interface Classe {
  id: string;
  codeClasse: string;
  nom: string;
  niveau: 'CI' | 'CP' | 'CE1' | 'CE2' | 'CM1' | 'CM2' | '6EME' | '5EME' | '4EME' | '3EME' | '2NDE' | '1ERE' | 'TLE';
  cycle: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'FRANCO_ARABE' | 'AENF';
  etablissementId: string;
  anneeScolaire: string;
  capaciteMax: number;
  effectifActuel: number;
  enseignantPrincipalMatricule: string;
  enseignantPrincipalNom: string;
  estMultigrade: boolean;
}

// --- WORKFLOW (Titre VI - 150+ Workflows) ---
export type WorkflowType = 
  | 'NOMINATION'
  | 'AFFECTATION'
  | 'CREATION_ETABLISSEMENT'
  | 'INSCRIPTION_SCOLAIRE'
  | 'TRANSFERT_ELEVE'
  | 'ABANDON_ELEVE'
  | 'VALIDATION_NOTES'
  | 'CRISE_URGENCE'
  | 'ACTE_REGALIEN'
  | 'MDM_FUSION'
  | 'STAFF_DECLARATION'
  | 'TEXTE_JURIDIQUE'
  | 'MUTATION_ENSEIGNANT'
  | 'AGREMENT_PRIVE';

export interface WorkflowInstance {
  id: string;
  type: WorkflowType;
  codeWorkflow: string;
  titre: string;
  initiateur: string;
  dateInitiation: string;
  etapesTotales: number;
  etapeActuelleIndex: number;
  etapeActuelleLibelle: string;
  acteursConcernes: SIRole[];
  statut: 'EN_COURS' | 'VALIDE' | 'REJETE' | 'EN_SUSPENS' | 'ARCHIVE';
  baseLegaleId: string;
  donneesFormulaire: Record<string, any>;
  historiqueEtapes: {
    etape: string;
    acteur: string;
    role: SIRole;
    action: 'SOUMIS' | 'VISE' | 'SIGNE' | 'VALIDE' | 'REJETE' | 'COMMENTE' | 'TRANSMIS' | 'ARCHIVE';
    date: string;
    commentaire?: string;
  }[];
  estActeRegalien?: boolean;
  hashSha256?: string;
  codeQrCrypt?: string;
  delaiMaxJours?: number;
  dateEcheance?: string;
  degreUrgence?: 'NORMALE' | 'HAUTE' | 'URGENCE_ABSOLUE_CRIS';
  structureNom?: string;
  region?: string;
  departement?: string;
  joursEcoules?: number;
  statutDelai?: 'DANS_LES_DELAIS' | 'VIGILANCE' | 'EN_RETARD';
}

// --- SIGNATURE ÉLECTRONIQUE CRYPTOGRAPHIQUE SÉCURISÉE (Titre VIII & Loi 2017-28) ---
export interface SignatureElectroniqueActe {
  estSigne: boolean;
  signataireNom: string;
  signataireRole: string;
  horodatageUtc: string;
  certificatSerie: string;
  empreinteCertificatSha256: string;
  methodeSignature: 'CERTIFICAT_NUMERIQUE_PKI' | 'TRACE_MANUSCRIT_AUTHENTIFIE' | 'PIN_SECURISE';
  preuveNonRepudiation: string;
  tracéSignatureDataUrl?: string;
}

// --- ACTE REGALIEN HYBRIDE (Titre VIII - 39 Actes) ---
export interface ActeRegalien {
  id: string;
  referenceActe: string;
  titre: string;
  typeActe: string;
  baseLegaleId: string;
  autoriteSignataire: string;
  dateGeneration: string;
  statutHybride: 'PROJET_NUMERIQUE' | 'IMPRIME_POUR_SIGNATURE' | 'SIGNE_PHYSIQUEMENT' | 'SIGNE_ELECTRONIQUEMENT_CERTIFIE' | 'SCANNE_ET_RECONCILIE' | 'ACTIVE_DANS_SI' | 'ARCHIVE_WORM';
  hashSha256: string;
  codeQrCrypt: string;
  urlDocumentProjet?: string;
  urlDocumentScanne?: string;
  dateReconciliation?: string;
  effetsAppliques: string[];
  signatureElectronique?: SignatureElectroniqueActe;
}

// --- AUDIT LOG INALTERABLE WORM (Titre I.5, Titre IX.1.2) ---
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  login: string;
  role: SIRole;
  ip: string;
  action: string;
  entite: string;
  entiteId: string;
  donneesAvant?: string;
  donneesApres?: string;
  baseLegaleConcernee?: string;
  statut: 'SUCCES' | 'ECHEC_DROITS' | 'ALERTE_SECURITE' | 'CONFLIT_MDM';
  hashWorm: string;
  signatureElectronique?: any;
  statutValidation?: any;
  details?: any;
}

// --- NOTIFICATION MULTI-CANAUX (Titre I.10, Titre III) ---
export interface NotificationItem {
  id: string;
  destinataireRole: SIRole;
  destinataireId?: string;
  titre: string;
  message: string;
  canal: 'EMAIL' | 'SMS' | 'PUSH' | 'USSD';
  urgence: 'BASSE' | 'NORMALE' | 'HAUTE' | 'CRITIQUE';
  dateEnvoi: string;
  lu: boolean;
  lienAction?: string;
  type?: 'ECHEANCE' | 'WORKFLOW' | 'CRISE' | 'SYSTEME' | 'APPROVAL' | 'PEDAGOGIQUE' | 'MAINTENANCE';
  echeanceDate?: string;
}

// Catégories du Centre Global de Notifications Unifiées
export type GlobalNotificationCategory = 'PENDING_APPROVAL' | 'PEDAGOGICAL_UPDATE' | 'SYSTEM_MAINTENANCE' | 'GENERAL_ALERT';

export interface GlobalAlertItem {
  id: string;
  category: GlobalNotificationCategory;
  title: string;
  message: string;
  severity: 'INFO' | 'NORMALE' | 'HAUTE' | 'CRITIQUE';
  channel: 'PUSH' | 'SMS' | 'EMAIL' | 'RADIO_COMMUNAUTAIRE';
  targetRoles: SIRole[];
  targetRegion?: string;
  createdAt: string;
  isRead: boolean;
  isAcknowledged?: boolean;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  targetModule: string;
  targetSubModule?: string;
  referenceDoc?: string;
  legalBase?: string;
  approvalDetails?: {
    dossierId: string;
    requesterName: string;
    requesterRole: string;
    status: 'EN_ATTENTE' | 'APPROUVE' | 'REJETE';
    amountFCFA?: number;
    beneficiary?: string;
    validatedAt?: string;
    validatorName?: string;
    rejectionReason?: string;
  };
  pedagogicalDetails?: {
    levelOrCycle?: string;
    subject?: string;
    impactedStudentsCount?: number;
    actionRequired?: string;
    deadline?: string;
  };
  maintenanceDetails?: {
    maintenanceWindow?: string;
    impactedServices?: string[];
    offlineModeAvailable: boolean;
    technicalContact?: string;
    wormIntegrityChecked?: boolean;
  };
}

// --- GOUVERNANCE DE LA DONNÉE & DÉLÉGATION D'AUTORITÉ (PATERNITÉ SOUVERAINE) ---
export type TypePouvoirDelegue = 'MODIFICATION' | 'VALIDATION' | 'COMPLETE';
export type PerimetreDelegation = 'TOUT' | 'ETABLISSEMENTS' | 'SCOLARITE' | 'RH' | 'INSPECTIONS' | 'WORKFLOWS' | 'ACTES';

export interface DelegationAutorisation {
  id: string;
  createurId: string;
  createurNom: string;
  createurRole: SIRole;
  delegataireId: string;
  delegataireNom: string;
  delegataireRole: SIRole;
  delegataireMatricule?: string;
  typePouvoir: TypePouvoirDelegue;
  perimetre: PerimetreDelegation;
  motif: string;
  baseLegale?: string;
  dateDebut: string;
  dateFin: string;
  statut: 'ACTIF' | 'REVOQUE' | 'EXPIRE';
  dateCreation: string;
  empreinteWormSha256: string;
}

export interface DataRecordOwnership {
  createurId: string;
  createurNom: string;
  createurRole: SIRole;
  dateCreation: string;
  modifieParId?: string;
  modifieParNom?: string;
  modifieParRole?: SIRole;
  derniereModification?: string;
  estParDelegation?: boolean;
  delegationId?: string;
  mandantNom?: string;
  empreinteWormSha256?: string;
}

export interface VerificationDeduplicationResult {
  estDoublon: boolean;
  tauxSimilarite: number;
  entiteCode: MDMEntityCode;
  identifiantConflit?: string;
  nomConflit?: string;
  message: string;
  recommandation: 'BLOQUER_CREATION' | 'SOUMETTRE_ARBITRAGE' | 'VALIDE_SANS_CONFLIT';
}

// --- USER PROFILE DU SIGEA ---
export interface SIGEAUser {
  id: string;
  login: string;
  nom: string;
  prenom: string;
  matricule: string;
  role: SIRole;
  roleLibelle: string;
  niveau: HierarchyLevel;
  structureId: string;
  structureNom: string;
  region: string;
  departement?: string;
  avatarUrl?: string;
  est2FAActive: boolean;
  tokenExpireAt: number;
}

// --- MODULE ADMINISTRATEUR CENTRAL & GOUVERNANCE REPUBLICAINE (Titre II, IV, VII & Fonction Publique) ---

export type TypeActeNomination = 
  | 'DECRET_PRESIDENTIEL' 
  | 'DECRET_PRIMATURE' 
  | 'ARRETE_MINISTERIEL' 
  | 'DECISION_SG' 
  | 'NOTE_SERVICE';

export type PositionStatutaireFP = 
  | 'ACTIVITE' 
  | 'DETACHEMENT' 
  | 'DISPONIBILITE' 
  | 'STAGE' 
  | 'SOUS_LES_DRAPEAUX';

export type CategorieFonctionPublique = 'A1' | 'A2' | 'B1' | 'B2' | 'C' | 'D';

export type PerimetreActionTerritorial = 'NATIONAL' | 'REGIONAL' | 'DEPARTEMENTAL' | 'CIRCONSCRIPTION' | 'ETABLISSEMENT';

export interface CommandesAutoriseesConfig {
  lecture: boolean;
  saisieModification: boolean;
  visaHierarchique: boolean;
  validationRegalienne: boolean;
  signatureElectronique: boolean;
  delegationEquipe: boolean;
  scellementWorm: boolean;
  ordonnancementFinancier: boolean;
}

export interface BaseLegaleRattachement {
  typeActe: TypeActeNomination;
  reference: string;
  dateSignature: string;
  signataire: string;
  journalOfficielRef?: string;
  hashSha256: string;
}

export interface AdministrationActeurConfig {
  id: string;
  login: string;
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  dateNaissance: string;
  lieuNaissance: string;
  nina: string; // Numéro d'Identification Nationale NINA/NPI
  email: string;
  telephone: string;
  matricule: string; // MAT-XXXXX ou ENS-XXXXX
  typePersonnel: 'FONCTIONNAIRE' | 'CONTRACTUEL_ETAT' | 'APPEL_SNU' | 'VOLONTAIRE';
  corps: string; // ex: Cadre de l'Enseignement, Administration Générale, Informatique
  cadre: string;
  categorie: CategorieFonctionPublique;
  echelon: number; // 1 à 12
  indice: number; // Indice Fonction Publique
  positionStatutaire: PositionStatutaireFP;
  roleSI: SIRole;
  roleLibelle: string;
  niveau: HierarchyLevel;
  institutionRattachement: 'PRESIDENCE' | 'PRIMATURE' | 'MINISTERE_CENTRAL' | 'DREN' | 'DDEN' | 'ICEP' | 'ETABLISSEMENT';
  structureId: string;
  structureNom: string;
  superieurHierarchiqueId: string; // N+1 obligatoire (Règle Zéro Orphelin)
  superieurHierarchiqueNom: string;
  superieurHierarchiqueRole: SIRole;
  superieurHierarchiqueMatricule: string;
  superieurN2Nom?: string;
  baseLegaleNomination: BaseLegaleRattachement;
  modulesAutorises: string[]; // ActiveModuleId[]
  commandesAutorisees: CommandesAutoriseesConfig;
  perimetreTerritorial: PerimetreActionTerritorial;
  chainesApprobationAssignees: string[]; // IDs des chaînes
  statutCompte: 'ACTIF' | 'SUSPENDU' | 'EN_CREATION' | 'MUTATION_EN_COURS';
  authentification2FA: boolean;
  dateCreation: string;
  createurAdmin: string;
  empreinteWormSha256: string;
}

export interface ChaineApprobationEtape {
  ordre: number;
  niveauHierarchique: HierarchyLevel;
  roleRequis: SIRole;
  libelleEtape: string;
  typeAction: 'VISA' | 'AVIS_TECHNIQUE' | 'APPROBATION' | 'SIGNATURE_FINALE' | 'NOTIFICATION';
  delaiLegalJours: number;
  estBloquant: boolean;
  autoriseDelegation: boolean;
}

export interface ChaineApprobationReglementaire {
  id: string;
  code: string;
  nom: string;
  domaine: 'RH_PERSONNEL' | 'CREATION_ETABLISSEMENT' | 'ACTES_REGALIENS' | 'FINANCES_CANTINES' | 'PEDAGOGIE_INSPECTION' | 'CRISES_URGENCES';
  baseLegale: string;
  instructionOrigine: 'PRESIDENCE' | 'PRIMATURE' | 'MINISTRE' | 'SG' | 'MANUEL_PROCEDURES';
  description: string;
  etapes: ChaineApprobationEtape[];
  statut: 'EN_VIGUEUR' | 'PROJET' | 'REVISEE';
  derniereRevision: string;
}

// --- SUIVI DES VERSIONS DES TEXTES JURIDIQUES RATTACHÉS AUX STRUCTURES ---

export type StatutTexteJuridique = 'EN_VIGUEUR' | 'MODIFIE' | 'ABROGE' | 'REMPLACE';

export interface ModificationAttribution {
  domaine: string;
  avant: string;
  apres: string;
  baseArticle?: string;
}

export interface TexteJuridiqueStructureVersion {
  id: string;
  structureId: string;
  structureNom: string;
  codeStructure: string;
  typeActe: TypeActeNomination;
  reference: string;
  version: string;
  numeroVersion: number;
  titre: string;
  dateSignature: string;
  dateEffet: string;
  datePublicationJO?: string;
  numeroJO?: string;
  signataire: string;
  signataireRole: string;
  statut: StatutTexteJuridique;
  abrogeParRef?: string;
  resumeChangements: string;
  modificationsAttributions: ModificationAttribution[];
  impactOrganigramme: string;
  impactPostes: string;
  empreinteSha256: string;
  fichierRef: string;
  historiquePrecedentId?: string;
}

// --- JOURNAL D'AUDIT SÉCURISÉ DU MODULE ADMINISTRATEUR (TRAÇABILITÉ RÉPUBLICAINE) ---

export type CategorieActionAdmin = 
  | 'ORGANIGRAMME' 
  | 'DROITS_COMMANDES' 
  | 'UTILISATEURS_ACTEURS' 
  | 'TEXTES_JURIDIQUES' 
  | 'CONFORMITE_STATUTAIRE'
  | 'WHAT_IF_RESTRUCTURATION'
  | 'GOUVERNANCE_PTF';

// --- VÉRIFICATEUR DE CONFORMITÉ STATUTAIRE (Loi 2007-26, Décret 2024-042, Arrêté 0117/MEN) ---

export type TypeAnomalieStatutaire = 
  | 'GRADE_INCOMPATIBLE' 
  | 'TYPE_ACTE_ILLEGAL' 
  | 'ANCIENNETE_INSUFFISANTE' 
  | 'DIPLOME_OU_QUALIFICATION_MANQUANTE' 
  | 'STAGE_PROBATOIRE_NON_REGULARISE' 
  | 'DETACHEMENT_EXPIRE_OU_IRREGULIER' 
  | 'CUMUL_ORDONNATEUR_COMPTABLE' 
  | 'INCOMPATIBILITE_STATUTAIRE';

export type SeveriteAnomalieStatutaire = 'BLOQUANT' | 'MAJEUR' | 'MINEUR';

export type StatutResolutionAnomalie = 'A_TRAITER' | 'EN_COURS_REGULARISATION' | 'REGULARISE' | 'DEROGATION_REJETEE';

export interface AnomalieConformiteStatutaire {
  id: string;
  acteurId: string;
  matricule: string;
  nomComplet: string;
  genre: 'M' | 'F';
  roleSI: SIRole;
  posteActuel: string;
  niveauHierarchique: HierarchyLevel;
  structureId: string;
  structureNom: string;
  region: string;
  typePersonnel: 'FONCTIONNAIRE' | 'CONTRACTUEL_ETAT' | 'APPEL_SNU' | 'VOLONTAIRE';
  corps: string;
  cadre: string;
  categorieFP: CategorieFonctionPublique;
  echelon: number;
  indice: number;
  dateNomination: string;
  acteNominationReference: string;
  acteNominationType: TypeActeNomination;
  acteNominationSignataire: string;
  typeAnomalie: TypeAnomalieStatutaire;
  severite: SeveriteAnomalieStatutaire;
  titreAnomalie: string;
  description: string;
  texteDeLoiViole: string;
  exigenceLegale: string;
  situationActuelle: string;
  impactRisque: string;
  recommandationCorrective: string;
  projetActeCorrection: {
    typeActeSuggere: TypeActeNomination;
    titreProjet: string;
    signataireRequis: string;
    visaRequis: string;
    delaiRegularisationJours: number;
  };
  statutResolution: StatutResolutionAnomalie;
  dateDetection: string;
  derniereVerification: string;
}

export interface RapportConformiteStatutaire {
  dateEvaluation: string;
  totalActeursVerifies: number;
  totalConformes: number;
  totalAnomalies: number;
  scoreConformiteStatutaire: number; // 0 à 100%
  anomaliesBloquantes: number;
  anomaliesMajeures: number;
  anomaliesMineures: number;
  repartitionParType: Record<TypeAnomalieStatutaire, number>;
  repartitionParRegion: Record<string, { total: number; conformes: number; anomalies: number; taux: number }>;
  repartitionParCategorieFP: Record<CategorieFonctionPublique, { total: number; conformes: number; anomalies: number }>;
  anomalies: AnomalieConformiteStatutaire[];
}

// --- DIRECTIVES MINISTÉRIELLES & INDICATEURS DE RÉACTIVITÉ ---

export interface DirectiveMinisterielle {
  id: string;
  reference: string;
  titre: string;
  dateSignature: string;
  dateEffet: string;
  signataire: string; // Ex: Mr Le Ministre de l'Éducation Nationale
  signataireRole: string;
  priorite: 'URGENTE' | 'NORMALE' | 'STRATEGIQUE';
  delaiExecutionJours: number;
  structuresCiblesCount: number;
  structuresAyantReponduCount: number;
  tauxPriseEnCompte: number; // 0 à 100%
  delaiMoyenPriseEnCompteHeures: number;
  resume: string;
  domaine: string;
  repartitionReponsesTemps: {
    moins24h: number;
    de24ha48h: number;
    de48ha72h: number;
    plus72h: number;
    nonRepondu: number;
  };
  reponsesParRegion: Array<{
    region: string;
    total: number;
    repondu: number;
    taux: number;
    delaiMoyenHeures: number;
  }>;
  reponsesParNiveau: Array<{
    niveauLabel: string;
    niveauCode: string;
    total: number;
    repondu: number;
    taux: number;
  }>;
  statut: 'EN_COURS_DEPLOIEMENT' | 'EXECUTE_TOTALEMENT' | 'RETARD_CONSTATE';
}

// --- SIMULATION WHAT-IF RESTRUCTURATION ORGANIGRAMME & CHAÎNE D'APPROBATION ---

export type TypeOperationWhatIf = 
  | 'DEPLACEMENT_SERVICE' 
  | 'FUSION_STRUCTURES' 
  | 'CREATION_NOUVELLE_DIRECTION' 
  | 'SUPPRESSION_ECHELON_INTERMEDIAIRE';

export interface WhatIfChaineImpact {
  chaineId: string;
  chaineCode: string;
  chaineNom: string;
  domaine: string;
  anciennesEtapes: Array<{
    ordre: number;
    role: SIRole;
    roleLabel: string;
    niveau: HierarchyLevel;
    libelleEtape: string;
    delaiJours: number;
  }>;
  nouvellesEtapes: Array<{
    ordre: number;
    role: SIRole;
    roleLabel: string;
    niveau: HierarchyLevel;
    libelleEtape: string;
    delaiJours: number;
  }>;
  variationNombreEtapes: number; // ex: -1 ou +1
  ancienDelaiTotalJours: number;
  nouveauDelaiTotalJours: number;
  gainOuPerteDelaiJours: number;
  goulotsEtranglementDetectes: string[];
  alertesConformiteReglementaire: string[];
  estConformeLoi2007_26: boolean;
}

export interface WhatIfSimulationScenario {
  id: string;
  titre: string;
  description: string;
  typeOperation: TypeOperationWhatIf;
  sourceStructureId: string;
  sourceStructureNom: string;
  sourceStructureType: string;
  targetStructureId: string;
  targetStructureNom: string;
  impactsChaines: WhatIfChaineImpact[];
  scoreFluiditeAvant: number;
  scoreFluiditeApres: number;
  variationChargeTravailCible: number; // %
  indiceRisqueJuridique: 'TRES_FAIBLE' | 'FAIBLE' | 'MOYEN' | 'ELEVE';
  statutFaisabilite: 'RECOMMANDÉ' | 'SOUS_CONDITION' | 'DECONSEILLE' | 'ILLEGAL';
  syntheseImpactAvis: string;
  dateCreation: string;
}


