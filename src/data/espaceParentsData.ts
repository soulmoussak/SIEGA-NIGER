// Données du Guichet Numérique « Espace Parents & Communauté »
// Conforme au décret portant organisation et fonctionnement des COGES / APE en République du Niger
// Prise en charge des paiements Mobile Money sahéliens : Airtel Money, Moov Money Flooz, Al Izza, Zamani

export interface ParentProfil {
  id: string;
  nomComplet: string;
  telephone: string;
  profession: string;
  commune: string;
  region: string;
  enfantsRattachesIds: string[];
  languePreferee: 'FRANCAIS' | 'HAOUSSA' | 'ZARMA' | 'TAMASHEQ' | 'FULFULDE';
  notificationsSmsActives: boolean;
}

export interface EnfantScolarise {
  id: string;
  nim: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  genre: 'M' | 'F';
  etablissementId: string;
  etablissementNom: string;
  classeNom: string;
  maitreNom: string;
  telephoneMaitre: string;
  anneeScolaire: string;
  
  // Synthèse académique
  moyenneTrimestre1: number;
  moyenneTrimestre2: number;
  moyenneTrimestre3?: number;
  rangClasse: string;
  appreciationConseil: string;
  
  // Assiduité
  totalAbsencesTrimestre: number;
  absencesJustifiees: number;
  retards: number;
  
  // Situation COGES
  statutCotisationCoges: 'PAYE' | 'PARTIEL' | 'EN_ATTENTE';
  montantCotisationDu: number;
  montantCotisationPaye: number;
}

export interface MatiereBulletin {
  id: string;
  nomMatiere: string;
  noteSur20: number;
  coefficient: number;
  moyenneClasse: number;
  appreciation: string;
}

export interface BulletinTrimestriel {
  enfantId: string;
  trimestre: '1er Trimestre' | '2ème Trimestre' | '3ème Trimestre';
  anneeScolaire: string;
  matieres: MatiereBulletin[];
  moyenneGenerale: number;
  rang: number;
  effectifClasse: number;
  conduite: string;
  avisPassage?: string;
  dateDeliberation: string;
  signatureDirecteurUrl?: string;
}

export interface QuittancePaiementCoges {
  id: string;
  referenceWorm: string;
  parentNom: string;
  parentTelephone: string;
  enfantId: string;
  enfantNom: string;
  classeNom: string;
  etablissementNom: string;
  montantFcfa: number;
  objetPaiement: 'COTISATION_VOLONTAIRE_COGES' | 'FRAIS_INSCRIPTION_APE' | 'SOUTIEN_CANTINE_SCOLAIRE' | 'CAISSE_SECOURS_SANTE';
  moyenPaiement: 'AIRTEL_MONEY' | 'MOOV_MONEY_FLOOZ' | 'AL_IZZA_CASH' | 'ZAMANI_TELECOM' | 'ESPECES_TRESORIER';
  numeroTransactionOperateur: string;
  datePaiement: string;
  statut: 'VALIDE_CERTIFIE' | 'EN_COURS' | 'REJETE';
  codeSecuriteQr: string;
}

export interface MessageCorrespondance {
  id: string;
  enfantId: string;
  expediteurRole: 'DIRECTEUR' | 'MAITRE' | 'PARENT' | 'PRESIDENT_COGES';
  expediteurNom: string;
  destinataireNom: string;
  sujet: string;
  contenu: string;
  dateEnvoi: string;
  estLu: boolean;
  type: 'INFO_GENERALE' | 'CONVOCATION_AG' | 'ALERTE_ABSENCE' | 'DISCIPLINE' | 'SANTE';
}

// Profils parents démo
export const PARENTS_DEMO: ParentProfil[] = [
  {
    id: 'PAR-001',
    nomComplet: 'Hadiza Boubacar Amadou',
    telephone: '+227 96 12 34 56',
    profession: 'Commerçante maraîchère & Membre AME',
    commune: 'Dantchandou',
    region: 'Tillabéri',
    enfantsRattachesIds: ['ENF-001', 'ENF-002'],
    languePreferee: 'ZARMA',
    notificationsSmsActives: true
  },
  {
    id: 'PAR-002',
    nomComplet: 'Elhadj Moussa Sani Garba',
    telephone: '+227 90 44 21 88',
    profession: 'Agro-éleveur & Trésorier adjoint COGES',
    commune: 'Dan Issa',
    region: 'Maradi',
    enfantsRattachesIds: ['ENF-003'],
    languePreferee: 'HAOUSSA',
    notificationsSmsActives: true
  }
];

// Enfants scolarisés rattachés aux parents
export const ENFANTS_SCOLARISES_INITIAL: EnfantScolarise[] = [
  {
    id: 'ENF-001',
    nim: 'NIM-2024-849201',
    nom: 'Moussa Oumarou',
    prenom: 'Amina',
    dateNaissance: '2013-05-14',
    genre: 'F',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    classeNom: 'CM2 - A (Pionnière)',
    maitreNom: 'M. Ousmane Djibo (Instituteur Titulaire)',
    telephoneMaitre: '+227 97 88 99 00',
    anneeScolaire: '2025-2026',
    moyenneTrimestre1: 14.85,
    moyenneTrimestre2: 15.20,
    rangClasse: '3ème sur 48',
    appreciationConseil: 'Élève très studieuse et dynamique. Bonne régularité retrouvée grâce à l\'appui du COGES.',
    totalAbsencesTrimestre: 4,
    absencesJustifiees: 3,
    retards: 1,
    statutCotisationCoges: 'PAYE',
    montantCotisationDu: 5000,
    montantCotisationPaye: 5000
  },
  {
    id: 'ENF-002',
    nim: 'NIM-2024-849212',
    nom: 'Moussa Oumarou',
    prenom: 'Souleymane',
    dateNaissance: '2016-09-22',
    genre: 'M',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    classeNom: 'CE1 - B',
    maitreNom: 'Mme Zeinabou Mahamadou',
    telephoneMaitre: '+227 96 33 22 11',
    anneeScolaire: '2025-2026',
    moyenneTrimestre1: 12.40,
    moyenneTrimestre2: 13.10,
    rangClasse: '12ème sur 52',
    appreciationConseil: 'Travail sérieux. Doit poursuivre ses efforts en calcul écrit.',
    totalAbsencesTrimestre: 2,
    absencesJustifiees: 2,
    retards: 0,
    statutCotisationCoges: 'PAYE',
    montantCotisationDu: 5000,
    montantCotisationPaye: 5000
  },
  {
    id: 'ENF-003',
    nim: 'NIM-2024-849230',
    nom: 'Moussa Sani',
    prenom: 'Ibrahim',
    dateNaissance: '2012-02-18',
    genre: 'M',
    etablissementId: 'ETAB-002',
    etablissementNom: 'Complexe Scolaire Sabon Gari',
    classeNom: '6ème Générale 1',
    maitreNom: 'M. Harouna Abdou (Professeur Principal)',
    telephoneMaitre: '+227 90 11 44 77',
    anneeScolaire: '2025-2026',
    moyenneTrimestre1: 13.75,
    moyenneTrimestre2: 14.15,
    rangClasse: '7ème sur 58',
    appreciationConseil: 'Bon trimestre. Esprit méthodique en sciences et mathématiques.',
    totalAbsencesTrimestre: 1,
    absencesJustifiees: 1,
    retards: 0,
    statutCotisationCoges: 'PAYE',
    montantCotisationDu: 7500,
    montantCotisationPaye: 7500
  }
];

// Bulletin détaillé pour l'élève Amina Moussa
export const BULLETIN_AMINA_T2: BulletinTrimestriel = {
  enfantId: 'ENF-001',
  trimestre: '2ème Trimestre',
  anneeScolaire: '2025-2026',
  moyenneGenerale: 15.20,
  rang: 3,
  effectifClasse: 48,
  conduite: 'Exemplaire',
  avisPassage: 'Proposée pour le Concours d\'Entrée en 6ème & CEP 2026',
  dateDeliberation: '2026-03-27',
  matieres: [
    { id: 'MAT-01', nomMatiere: 'Français (Lecture & Compréhension)', noteSur20: 16.5, coefficient: 3, moyenneClasse: 11.8, appreciation: 'Très bonne expression et diction claire.' },
    { id: 'MAT-02', nomMatiere: 'Français (Grammaire & Orthographe)', noteSur20: 14.0, coefficient: 2, moyenneClasse: 10.4, appreciation: 'Bonne maîtrise des accords.' },
    { id: 'MAT-03', nomMatiere: 'Calcul & Mathématiques', noteSur20: 16.0, coefficient: 4, moyenneClasse: 12.1, appreciation: 'Excellents raisonnements sur les problèmes de partage et surfaces.' },
    { id: 'MAT-04', nomMatiere: 'Éveil Scientifique & Environnement', noteSur20: 15.5, coefficient: 2, moyenneClasse: 13.0, appreciation: 'Connaissances solides sur le cycle de l\'eau et la faune sahélienne.' },
    { id: 'MAT-05', nomMatiere: 'Histoire, Géographie & Éducation Civique', noteSur20: 14.5, coefficient: 2, moyenneClasse: 12.5, appreciation: 'Bonne assimilation des repères républicains du Niger.' },
    { id: 'MAT-06', nomMatiere: 'Dessin, Activités Pratiques & Couture', noteSur20: 17.0, coefficient: 1, moyenneClasse: 14.2, appreciation: 'Très créative et soignée.' },
    { id: 'MAT-07', nomMatiere: 'Éducation Physique & Sportive (EPS)', noteSur20: 15.0, coefficient: 1, moyenneClasse: 14.8, appreciation: 'Participative et dynamique.' }
  ]
};

// Quittances de paiement Mobile Money
export const QUITTANCES_PAIEMENT_INITIAL: QuittancePaiementCoges[] = [
  {
    id: 'QUIT-2026-0091',
    referenceWorm: 'REC-COGES-TIL-2026-0091',
    parentNom: 'Hadiza Boubacar Amadou',
    parentTelephone: '+227 96 12 34 56',
    enfantId: 'ENF-001',
    enfantNom: 'Amina Moussa Oumarou',
    classeNom: 'CM2 - A',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    montantFcfa: 5000,
    objetPaiement: 'COTISATION_VOLONTAIRE_COGES',
    moyenPaiement: 'AIRTEL_MONEY',
    numeroTransactionOperateur: 'TXN-AM-894102948',
    datePaiement: '2026-01-14 10:24',
    statut: 'VALIDE_CERTIFIE',
    codeSecuriteQr: 'SIGEA-REC-96123456-5000-WORM'
  },
  {
    id: 'QUIT-2026-0092',
    referenceWorm: 'REC-COGES-TIL-2026-0092',
    parentNom: 'Hadiza Boubacar Amadou',
    parentTelephone: '+227 96 12 34 56',
    enfantId: 'ENF-002',
    enfantNom: 'Souleymane Moussa Oumarou',
    classeNom: 'CE1 - B',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    montantFcfa: 5000,
    objetPaiement: 'COTISATION_VOLONTAIRE_COGES',
    moyenPaiement: 'AIRTEL_MONEY',
    numeroTransactionOperateur: 'TXN-AM-894102949',
    datePaiement: '2026-01-14 10:28',
    statut: 'VALIDE_CERTIFIE',
    codeSecuriteQr: 'SIGEA-REC-96123456-5000-WORM-B'
  }
];

// Messages de correspondance
export const MESSAGES_CORRESPONDANCE_INITIAL: MessageCorrespondance[] = [
  {
    id: 'MSG-001',
    enfantId: 'ENF-001',
    expediteurRole: 'DIRECTEUR',
    expediteurNom: 'M. Moussa Hachimou (Directeur de l\'école)',
    destinataireNom: 'Hadiza Boubacar Amadou',
    sujet: 'Félicitations pour le bulletin du 2ème trimestre & Préparation CEP',
    contenu: 'Chère Madame, nous vous félicitons pour les excellents résultats d\'Amina au second trimestre (15,20/20, 3ème de la classe). Les cours de renforcement pour le Certificat de Fin d\'Études du Premier Degré (CFEPD/CEP) débuteront le samedi 18 avril.',
    dateEnvoi: '2026-03-29 11:30',
    estLu: true,
    type: 'INFO_GENERALE'
  },
  {
    id: 'MSG-002',
    enfantId: 'ENF-001',
    expediteurRole: 'PRESIDENT_COGES',
    expediteurNom: 'Amadou Garba (Président COGES Dantchandou)',
    destinataireNom: 'Hadiza Boubacar Amadou',
    sujet: 'Assemblée Générale Ordinaire COGES - Clôture des comptes',
    contenu: 'Tous les parents d\'élèves sont conviés à l\'Assemblée Générale trimestrielle le dimanche 12 avril à 09h00 dans la cour de l\'école. Ordre du jour : Bilan de la cantine scolaire, réfection des toitures avant l\'hivernage.',
    dateEnvoi: '2026-03-31 16:45',
    estLu: false,
    type: 'CONVOCATION_AG'
  }
];
