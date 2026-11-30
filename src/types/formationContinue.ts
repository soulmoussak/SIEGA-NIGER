// Types pour le Module Formation Continue & Certifications (SIGEA Niger)
// Suivi des jalons de développement professionnel, inscriptions aux sessions et registres de certifications numériques
// Conforme aux directives de la DFPC (Direction de la Formation Pédagogique et Continue) et de la Loi 98-12

export type TrainingCategory = 
  | 'PEDAGOGIE_DISCIPLINAIRE'
  | 'NUMERIQUE_EDUCATIF_TICE'
  | 'GESTION_ADMIN_LOLF'
  | 'LEADERSHIP_ETABLISSEMENT'
  | 'LANGUES_NATIONALES'
  | 'INCLUSION_URGENCES';

export type TrainingAudience = 
  | 'TOUS'
  | 'ENSEIGNANTS'
  | 'DIRECTEURS'
  | 'INSPECTEURS'
  | 'ADMINISTRATIFS';

export type TrainingFormat = 
  | 'PRESENTIEL_ENI'
  | 'DISTANCIEL_SIGEA'
  | 'HYBRIDE'
  | 'ATELIER_CAPED';

export type TrainingLevel = 
  | 'INITIATION'
  | 'INTERMEDIAIRE'
  | 'AVANCE'
  | 'EXPERT';

export type SessionStatus = 
  | 'OUVERTE'
  | 'BIENTOT_COMPLETE'
  | 'COMPLETE'
  | 'EN_COURS'
  | 'CLOTUREE';

export type EnrollmentStatus = 
  | 'NON_INSCRIT'
  | 'EN_ATTENTE_VALIDATION'
  | 'INSCRIT_CONFIRME'
  | 'EN_COURS'
  | 'CERTIFIE'
  | 'ANNULE';

export interface TrainingSession {
  id: string;
  code: string; // Ex: FC-2026-PED-041
  titre: string;
  description: string;
  categorie: TrainingCategory;
  publicCible: TrainingAudience[];
  format: TrainingFormat;
  niveau: TrainingLevel;
  heuresCredit: number; // Ex: 30 heures
  dateDebut: string;
  dateFin: string;
  lieuOuLien: string; // Ex: "École Normale d'Instituteurs (ENI) de Niamey" ou "Plateforme E-learning SIGEA"
  region: string; // Ex: "Niamey", "Maradi", "National"
  formateurNom: string;
  formateurTitre: string;
  capaciteMax: number;
  inscritsCount: number;
  prerequis: string[];
  objectifsPedagogiques: string[];
  organismeOrganisateur: string; // Ex: "DFPC / Ministère de l'Éducation Nationale", "DREN Niamey", "Partenariat UNICEF"
  statut: SessionStatus;
  documentProgrammeUrl?: string;
  sessionCloturee?: boolean;
}

export interface ProfessionalMilestone {
  id: string;
  codeJalon: string; // Ex: JALON-STATUT-01
  titre: string;
  domaine: TrainingCategory;
  statut: 'ACQUIS' | 'EN_COURS' | 'A_VENIR';
  creditsObtenus: number;
  creditsRequis: number;
  progressionPct: number;
  dateValidation?: string;
  description: string;
  competencesCibles: string[];
  impactCarriere: string; // Ex: "Condition d'avancement au grade d'Instituteur Principal", "Habilitation Directeur"
  validateurNom?: string;
  validateurRole?: string;
}

export interface DigitalCertificate {
  id: string;
  certificatNumero: string; // Ex: CERT-DFPC-2026-NE-00892
  beneficiaireId: string;
  beneficiaireNom: string;
  beneficiaireMatricule: string;
  beneficiaireRole: string;
  beneficiaireStructure: string;
  sessionTitre: string;
  sessionCode: string;
  categorie: TrainingCategory;
  heuresValidees: number;
  mention: 'TRES_BIEN' | 'BIEN' | 'ASSEZ_BIEN' | 'VALIDE';
  noteFinale: number; // Sur 20 (ex: 18.5)
  dateDelivrance: string;
  dateExpiration?: string;
  autoriteSignataireNom: string;
  autoriteSignataireTitre: string;
  qrPayload: string;
  qrCodeDataUrl: string;
  signatureSha256: string;
  statut: 'VALIDE' | 'ARCHIVE' | 'REVOQUE';
  competencesValidees: string[];
}

export interface StaffTrainingProfile {
  userId: string;
  userNom: string;
  userMatricule: string;
  userRole: string;
  userStructure: string;
  userRegion: string;
  totalHeuresValidees: number;
  objectifHeuresAnnuelles: number; // 40h standard selon arrêté DFPC/MEN
  pourcentageObjectif: number;
  inscriptions: {
    sessionId: string;
    dateInscription: string;
    statut: EnrollmentStatus;
    motivation?: string;
    progressionPct?: number;
    presenceHeures?: number;
    noteEvaluation?: number;
  }[];
  jalons: ProfessionalMilestone[];
  certificatsIds: string[];
}
