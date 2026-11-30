// Types pour le Module DigitalCredentialIssuer (Émission et Vérification de Titres Sécurisés)
// Conforme aux directives du Ministère de l'Éducation Nationale du Niger (MEN / DSI / DEXCO)
// Cartes d'Identité Scolaire Numérique (CISN) & Actes Régaliens Certifiés Électroniques (ARCE)

export type CredentialType = 'STUDENT_ID' | 'MINISTERIAL_DOCUMENT';

export type MinisterialDocType = 
  | 'ARRETE_NOMINATION'
  | 'ATTESTATION_SCOLARITE'
  | 'CERTIFICAT_RADIATION'
  | 'RELEVE_NOTES_EXAMEN'
  | 'AGREMENT_ETAB_PRIVE'
  | 'DIPLOME_HOMOLOGUE';

export type CredentialStatus = 'VALIDE' | 'EXPIRE' | 'REVOQUE';

export interface StudentIdCardCredential {
  id: string;
  securitySerial: string; // Ex: CISN-2026-NE-08941
  ine: string; // Identifiant National Élève (ex: NER-DGE-2026-0001842)
  nom: string;
  prenom: string;
  dateNaissance: string;
  lieuNaissance: string;
  genre: 'M' | 'F';
  etablissementNom: string;
  codeUEI: string;
  classeNom: string;
  cycle: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'TECHNIQUE';
  region: string;
  departement: string;
  anneeScolaire: string;
  photoUrl: string;
  nomTuteur: string;
  contactTuteur: string;
  groupeSanguin?: string;
  dateEmission: string;
  dateExpiration: string;
  statut: CredentialStatus;
  qrPayloadRaw: string;
  qrCodeDataUrl: string;
  cryptographicSignature: string; // SHA-256 HMAC
  verificationHash: string;
  delivrePar: string;
}

export interface MinisterialDocumentCredential {
  id: string;
  securitySerial: string; // Ex: ARCE-2026-MEN-00412
  referenceNumero: string; // Ex: ARR-2026-0305/MEN/SG
  typeDocument: MinisterialDocType;
  titre: string;
  beneficiaireNom: string;
  beneficiaireIdentifiant: string; // INE ou Matricule
  beneficiaireFonctionOuClasse?: string;
  etablissementOuStructure: string;
  region: string;
  autoriteSignataireNom: string;
  autoriteSignataireTitre: string;
  dateSignature: string;
  dateEffet: string;
  contenuSynthetique: string;
  mentionsLegales: string;
  statut: CredentialStatus;
  qrPayloadRaw: string;
  qrCodeDataUrl: string;
  cryptographicSignature: string;
  verificationHash: string;
}

export interface CredentialVerificationResult {
  status: 'VERIFIED_VALID' | 'SIGNATURE_TAMPERED' | 'EXPIRED' | 'REVOKED' | 'NOT_FOUND';
  verifiedAt: string;
  credentialType?: CredentialType;
  securitySerial?: string;
  beneficiaryName?: string;
  issuerAuthority?: string;
  details?: Record<string, any>;
  integrityScore: number; // 0 à 100
  antiFraudMessage: string;
  rawPayloadDecoded?: Record<string, any>;
}
