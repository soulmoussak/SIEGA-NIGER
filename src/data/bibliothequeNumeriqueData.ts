/**
 * SIGEA-MEN Niger - Données de la Bibliothèque Numérique & Équipements Numériques
 * Catalogue des ressources pédagogiques numériques, suivi des tablettes scolaires durcies
 * et inventaire consolidé des manuels par cycle d'enseignement (Primaire, Collège, Lycée, Franco-Arabe)
 * Conforme au Projet National d'Éducation Numérique et aux normes DIES/INDAP
 */

export type CycleScolaire = 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'FRANCO_ARABE' | 'TECHNIQUE_FPT';

export type TypeRessourceNumerique = 
  | 'MANUEL_INTERACTIF'
  | 'CAPSULE_VIDEO_OFFLINE'
  | 'FICHE_DIDACTIQUE_PDF'
  | 'COURS_AUDIO_RADIO'
  | 'EVALUATION_QCM';

export interface RessourceNumeriqueItem {
  id: string;
  titre: string;
  discipline: string;
  cycle: CycleScolaire;
  niveau: string;
  type: TypeRessourceNumerique;
  format: 'PDF_INTERACTIF' | 'EPUB3' | 'MP4_H264' | 'MP3' | 'SCORM_HTML5';
  tailleMo: number;
  auteur: string;
  editeurProgramme: string;
  telechargeableOffline: boolean;
  licence: 'MEN_NIGER_OFFICIEL' | 'CREATIVE_COMMONS_BY_NC' | 'INDAP_PROTEGE';
  description: string;
  derniereMiseAJour: string;
}

export interface TabletteScolaireItem {
  id: string;
  numeroSerie: string;
  codeInventaire: string;
  modele: string;
  dotationSource: 'PROJET_ECOLES_NUMERIQUES_BM' | 'UNICEF_EDUCATION' | 'DIES_ETAT' | 'COGES_SOLAIRE';
  anneeDotation: number;
  valiseSolaireRef: string;
  etatMateriel: 'EXCELLENT' | 'BON' | 'REPARATION_REQUISE' | 'EN_PANNE_RETIREE';
  autonomieBatterieHeures: number;
  panneauSolaireInclus: boolean;
  // Affectation nominative
  statutPret: 'DISPONIBLE' | 'PRETEE_ELEVE' | 'PRETEE_ENSEIGNANT' | 'EN_MAINTENANCE';
  beneficiaireNom?: string;
  beneficiaireIne?: string;
  beneficiaireClasse?: string;
  beneficiaireRole?: 'ELEVE' | 'ENSEIGNANT';
  dateAttribution?: string;
  dateRetourPrevue?: string;
  numeroBordereauPret?: string;
  observations?: string;
}

export interface InventaireLivresParCycleItem {
  cycle: CycleScolaire;
  nomCycle: string;
  effectifEleves: number;
  totalTitresHomologues: number;
  totalExemplairesPhysiques: number;
  totalExemplairesNumeriques: number;
  exemplairesDisponibles: number;
  exemplairesPretes: number;
  exemplairesDegrades: number;
  ratioLivreParEleve: number;
  normeMinisterielleRecommandee: number;
  tauxCouverturePct: number;
  besoinReassortUnites: number;
}

// 1. Catalogue des ressources numériques pédagogiques homologuées MEN Niger
export const RESSOURCES_NUMERIQUES_INITIAL: RessourceNumeriqueItem[] = [
  {
    id: 'RES-NUM-001',
    titre: 'Mathématiques Sahel CM2 - Version Numérique Enrichie avec Audio',
    discipline: 'Mathématiques',
    cycle: 'PRIMAIRE',
    niveau: 'CM2',
    type: 'MANUEL_INTERACTIF',
    format: 'PDF_INTERACTIF',
    tailleMo: 45.2,
    auteur: 'Commission Nationale Didactique des Mathématiques',
    editeurProgramme: 'INDAP / DGE Niger',
    telechargeableOffline: true,
    licence: 'MEN_NIGER_OFFICIEL',
    description: 'Manuel officiel complet avec synthèses vocales en français, hausa et zarma pour les démonstrations géométriques.',
    derniereMiseAJour: '2026-08-15'
  },
  {
    id: 'RES-NUM-002',
    titre: 'Sciences Physiques & Énergies Renouvelables 3ème BEPC',
    discipline: 'Sciences Physiques',
    cycle: 'COLLEGE',
    niveau: '3ème',
    type: 'MANUEL_INTERACTIF',
    format: 'EPUB3',
    tailleMo: 62.8,
    auteur: 'Dr. Salifou Garba & IESG Sciences',
    editeurProgramme: 'INDAP - Éditions du Sahel',
    telechargeableOffline: true,
    licence: 'MEN_NIGER_OFFICIEL',
    description: 'Simulations interactives sur les circuits solaires photovoltaïques et l’optique géométrique adaptées au programme nigérien.',
    derniereMiseAJour: '2026-09-02'
  },
  {
    id: 'RES-NUM-003',
    titre: 'Capsule Vidéo : Les Écosystèmes du Fleuve Niger & Bassin du Lac Tchad',
    discipline: 'SVT',
    cycle: 'COLLEGE',
    niveau: '4ème / 3ème',
    type: 'CAPSULE_VIDEO_OFFLINE',
    format: 'MP4_H264',
    tailleMo: 110.5,
    auteur: 'Centre National de Production Audiovisuelle Éducative (CNPAE)',
    editeurProgramme: 'Ministère de l’Éducation Nationale',
    telechargeableOffline: true,
    licence: 'CREATIVE_COMMONS_BY_NC',
    description: 'Vidéo documentaire pédagogique de 14 minutes illustrant la biodiversité sahélienne, la faune de la réserve du W et la lutte contre l’ensablement.',
    derniereMiseAJour: '2026-07-20'
  },
  {
    id: 'RES-NUM-004',
    titre: 'Annales Officielles Corrigées du BEPC Niger (Sessions 2021 à 2026)',
    discipline: 'Multi-disciplines',
    cycle: 'COLLEGE',
    niveau: '3ème',
    type: 'FICHE_DIDACTIQUE_PDF',
    format: 'PDF_INTERACTIF',
    tailleMo: 28.4,
    auteur: 'Direction des Examens et Concours (DEXCO)',
    editeurProgramme: 'MEN Niger',
    telechargeableOffline: true,
    licence: 'MEN_NIGER_OFFICIEL',
    description: 'Recueil officiel des sujets d’examen du BEPC avec grilles de correction détaillées et conseils méthodologiques.',
    derniereMiseAJour: '2026-08-30'
  },
  {
    id: 'RES-NUM-005',
    titre: 'Cours Enregistré Radio Scolaire : Initiation à la Philosophie en Terminale',
    discipline: 'Philosophie',
    cycle: 'LYCEE',
    niveau: 'Terminale A/D',
    type: 'COURS_AUDIO_RADIO',
    format: 'MP3',
    tailleMo: 35.0,
    auteur: 'Prof. Abdourahamane Idrissa / IESG',
    editeurProgramme: 'Voix du Sahel & MEN Pédagogie',
    telechargeableOffline: true,
    licence: 'MEN_NIGER_OFFICIEL',
    description: 'Cycle de 8 leçons radiophoniques consacrées à l’État, la liberté, la justice et la pensée philosophique africaine.',
    derniereMiseAJour: '2026-09-10'
  },
  {
    id: 'RES-NUM-006',
    titre: 'Banque de 500 QCM Interactifs d’Entraînement au CEP (Élèves du CM2)',
    discipline: 'Français & Calcul',
    cycle: 'PRIMAIRE',
    niveau: 'CM2',
    type: 'EVALUATION_QCM',
    format: 'SCORM_HTML5',
    tailleMo: 18.2,
    auteur: 'Inspection de l’Enseignement Primaire (IEP)',
    editeurProgramme: 'Plateforme e-Scolaire Niger',
    telechargeableOffline: true,
    licence: 'MEN_NIGER_OFFICIEL',
    description: 'Auto-évaluation autonome utilisable sans connexion internet sur les tablettes scolaires durcies.',
    derniereMiseAJour: '2026-09-14'
  }
];

// 2. Flotte initiale de tablettes scolaires durcies pour l'établissement
export const TABLETTES_SCOLAIRES_INITIAL: TabletteScolaireItem[] = [
  {
    id: 'TAB-SOLAR-001',
    numeroSerie: 'SN-EDUTAB-2025-0841',
    codeInventaire: 'NUM-DIES-TAB-001',
    modele: 'SahelTab Pro 10.1 Ruggedized IP67',
    dotationSource: 'PROJET_ECOLES_NUMERIQUES_BM',
    anneeDotation: 2025,
    valiseSolaireRef: 'VALISE-SOLAIRE-BAT-01',
    etatMateriel: 'EXCELLENT',
    autonomieBatterieHeures: 14,
    panneauSolaireInclus: true,
    statutPret: 'PRETEE_ELEVE',
    beneficiaireNom: 'Moussa Amina',
    beneficiaireIne: '19782025000101A',
    beneficiaireClasse: 'CM2 A',
    beneficiaireRole: 'ELEVE',
    dateAttribution: '2026-09-20',
    dateRetourPrevue: '2027-06-15',
    numeroBordereauPret: 'BORD-TAB-2026-0012',
    observations: 'Tablette avec coque antichoc renforcée et chargeur solaire individuel 15W.'
  },
  {
    id: 'TAB-SOLAR-002',
    numeroSerie: 'SN-EDUTAB-2025-0842',
    codeInventaire: 'NUM-DIES-TAB-002',
    modele: 'SahelTab Pro 10.1 Ruggedized IP67',
    dotationSource: 'PROJET_ECOLES_NUMERIQUES_BM',
    anneeDotation: 2025,
    valiseSolaireRef: 'VALISE-SOLAIRE-BAT-01',
    etatMateriel: 'BON',
    autonomieBatterieHeures: 13,
    panneauSolaireInclus: true,
    statutPret: 'PRETEE_ELEVE',
    beneficiaireNom: 'Amadou Zeinabou',
    beneficiaireIne: '19782025000844H',
    beneficiaireClasse: '3ème B',
    beneficiaireRole: 'ELEVE',
    dateAttribution: '2026-09-22',
    dateRetourPrevue: '2027-06-15',
    numeroBordereauPret: 'BORD-TAB-2026-0015',
    observations: 'Prêt pour préparation active de l’examen du BEPC.'
  },
  {
    id: 'TAB-SOLAR-003',
    numeroSerie: 'SN-EDUTAB-2025-0843',
    codeInventaire: 'NUM-DIES-TAB-003',
    modele: 'SahelTab Pro 10.1 Ruggedized IP67',
    dotationSource: 'UNICEF_EDUCATION',
    anneeDotation: 2025,
    valiseSolaireRef: 'VALISE-SOLAIRE-BAT-01',
    etatMateriel: 'EXCELLENT',
    autonomieBatterieHeures: 14,
    panneauSolaireInclus: true,
    statutPret: 'PRETEE_ENSEIGNANT',
    beneficiaireNom: 'M. Ousmane Kane',
    beneficiaireIne: 'ENS-MAT-199482',
    beneficiaireClasse: 'CM2 A',
    beneficiaireRole: 'ENSEIGNANT',
    dateAttribution: '2026-09-15',
    dateRetourPrevue: '2027-06-30',
    numeroBordereauPret: 'BORD-TAB-2026-0008',
    observations: 'Tablette enseignant configurée avec le portail SIGEA et les guides du maître.'
  },
  {
    id: 'TAB-SOLAR-004',
    numeroSerie: 'SN-EDUTAB-2025-0844',
    codeInventaire: 'NUM-DIES-TAB-004',
    modele: 'SahelTab Pro 10.1 Ruggedized IP67',
    dotationSource: 'PROJET_ECOLES_NUMERIQUES_BM',
    anneeDotation: 2025,
    valiseSolaireRef: 'VALISE-SOLAIRE-BAT-01',
    etatMateriel: 'EXCELLENT',
    autonomieBatterieHeures: 14,
    panneauSolaireInclus: true,
    statutPret: 'DISPONIBLE',
    observations: 'En réserve dans la valise solaire de rechargement sécurisée.'
  },
  {
    id: 'TAB-SOLAR-005',
    numeroSerie: 'SN-EDUTAB-2025-0845',
    codeInventaire: 'NUM-DIES-TAB-005',
    modele: 'SahelTab Pro 10.1 Ruggedized IP67',
    dotationSource: 'PROJET_ECOLES_NUMERIQUES_BM',
    anneeDotation: 2025,
    valiseSolaireRef: 'VALISE-SOLAIRE-BAT-01',
    etatMateriel: 'REPARATION_REQUISE',
    autonomieBatterieHeures: 6,
    panneauSolaireInclus: true,
    statutPret: 'EN_MAINTENANCE',
    observations: 'Connecteur USB-C solaire à ressouder au service technique DIES Niamey.'
  },
  {
    id: 'TAB-SOLAR-006',
    numeroSerie: 'SN-EDUTAB-2025-0846',
    codeInventaire: 'NUM-DIES-TAB-006',
    modele: 'SahelTab Pro 10.1 Ruggedized IP67',
    dotationSource: 'COGES_SOLAIRE',
    anneeDotation: 2026,
    valiseSolaireRef: 'VALISE-SOLAIRE-BAT-02',
    etatMateriel: 'EXCELLENT',
    autonomieBatterieHeures: 15,
    panneauSolaireInclus: true,
    statutPret: 'DISPONIBLE',
    observations: 'Tablette neuve réceptionnée en dotation complémentaire de rentrée.'
  }
];

// 3. Inventaire consolidé des livres par cycle d'enseignement
export const INVENTAIRE_PAR_CYCLE_INITIAL: InventaireLivresParCycleItem[] = [
  {
    cycle: 'PRIMAIRE',
    nomCycle: 'Enseignement Primaire (CI à CM2)',
    effectifEleves: 240,
    totalTitresHomologues: 14,
    totalExemplairesPhysiques: 235,
    totalExemplairesNumeriques: 380,
    exemplairesDisponibles: 70,
    exemplairesPretes: 158,
    exemplairesDegrades: 7,
    ratioLivreParEleve: 0.98,
    normeMinisterielleRecommandee: 1.0,
    tauxCouverturePct: 98.0,
    besoinReassortUnites: 15
  },
  {
    cycle: 'COLLEGE',
    nomCycle: 'Premier Cycle du Secondaire (6ème à 3ème - CEG)',
    effectifEleves: 310,
    totalTitresHomologues: 22,
    totalExemplairesPhysiques: 345,
    totalExemplairesNumeriques: 520,
    exemplairesDisponibles: 85,
    exemplairesPretes: 248,
    exemplairesDegrades: 12,
    ratioLivreParEleve: 1.11,
    normeMinisterielleRecommandee: 1.0,
    tauxCouverturePct: 100.0,
    besoinReassortUnites: 0
  },
  {
    cycle: 'LYCEE',
    nomCycle: 'Second Cycle Général & Technique (2nde à Terminale)',
    effectifEleves: 195,
    totalTitresHomologues: 18,
    totalExemplairesPhysiques: 175,
    totalExemplairesNumeriques: 410,
    exemplairesDisponibles: 38,
    exemplairesPretes: 132,
    exemplairesDegrades: 5,
    ratioLivreParEleve: 0.90,
    normeMinisterielleRecommandee: 1.0,
    tauxCouverturePct: 89.7,
    besoinReassortUnites: 25
  },
  {
    cycle: 'FRANCO_ARABE',
    nomCycle: 'Enseignement Franco-Arabe (Primaire & Collège Médersa)',
    effectifEleves: 120,
    totalTitresHomologues: 12,
    totalExemplairesPhysiques: 105,
    totalExemplairesNumeriques: 220,
    exemplairesDisponibles: 22,
    exemplairesPretes: 80,
    exemplairesDegrades: 3,
    ratioLivreParEleve: 0.88,
    normeMinisterielleRecommandee: 1.0,
    tauxCouverturePct: 87.5,
    besoinReassortUnites: 20
  }
];
