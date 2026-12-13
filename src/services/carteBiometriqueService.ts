/**
 * SIGEA-MEN Niger - Service de Carte Professionnelle Biométrique (CPB-MEN)
 * Système centralisé de sécurisation et de contrôle des effectifs du Ministère de l'Éducation Nationale
 * Populations couvertes :
 * 1. Établissements et leur personnel administratif et technique
 * 2. Directions Centrales et leurs démembrements territoriaux (DREN, DDEN, ICEP, IESG)
 * 3. Enseignants du Public (Titulaires et Contractuels de l'État)
 * 4. Enseignants et personnels du Privé (Laïc, Franco-Arabe, Confessionnel)
 */

export type CategoriePersonnel =
  | 'ETABLISSEMENT_ADMIN_TECH'
  | 'DIRECTIONS_DEMEMBREMENTS'
  | 'ENSEIGNANT_PUBLIC'
  | 'ENSEIGNANT_PRIVE';

export type StatutBiometrique =
  | 'ENROLE_CERTIFIE'
  | 'EN_ATTENTE_CAPTURE'
  | 'LITIGE_ANOMALIE'
  | 'SUSPENDU_REVOQUE';

export type TypeSecteur = 'PUBLIC_ETAT' | 'PRIVE_AUTORISE' | 'CONTRACTUEL_ETAT';

export interface PointageBiometrique {
  dateHeureDernierPointage: string;
  terminalUtilise: string; // Ex: 'Terminal Fixe CEG Zinder' ou 'Scanner Mobile IGS-04'
  statutPresence: 'EN_POSTE_EFFECTIF' | 'ABSENCE_JUSTIFIEE' | 'ABSENCE_IRREGULIERE' | 'EN_MISSION_DREN';
  tauxAssiduiteMensuelPct: number;
}

export interface PersonnelBiometrique {
  id: string;
  numeroCarte: string; // Ex: CPB-MEN-2026-08421
  matriculeFonctionPublique: string; // Ex: 104582/K ou 'PRIV-NIA-2024-089'
  codeNID: string; // Identifiant Biométrique Unique (14 chiffres)
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  dateNaissance: string;
  lieuNaissance: string;
  photoUrl: string;
  categorie: CategoriePersonnel;
  secteur: TypeSecteur;
  corpsOuFonction: string;
  gradeEchelon: string;
  structureRattachement: string;
  typeStructure: 'ECOLE_PRIMAIRE' | 'COLLEGE_CEG' | 'LYCEE' | 'DIRECTION_CENTRALE' | 'DREN' | 'DDEN' | 'INSPECTION_ICEP' | 'ETABLISSEMENT_PRIVE';
  commune: string;
  region: 'Agadez' | 'Diffa' | 'Dosso' | 'Maradi' | 'Niamey' | 'Tahoua' | 'Tillabéri' | 'Zinder';
  groupeSanguin: 'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-';
  dateDelivrance: string;
  dateExpiration: string;
  statutBiometrique: StatutBiometrique;
  // Attributs cryptographiques
  puceNfcUid: string;
  cleSignatureSha256: string;
  qualiteEmpreinteNfiq: number; // 1 (excellent) à 5 (médiocre)
  reconnaissanceFacialeValidee: boolean;
  mrzLigne1: string;
  mrzLigne2: string;
  mrzLigne3: string;
  // Données de contrôle et d'assiduité
  pointage: PointageBiometrique;
  alerteControle?: string;
  economiePotentielleFcfa?: number; // si poste fantôme détecté
}

export const DONNEES_PERSONNEL_INITIALES: PersonnelBiometrique[] = [
  // --- 1. ETABLISSEMENT ADMIN & TECH ---
  {
    id: 'PERS-001',
    numeroCarte: 'CPB-MEN-2026-00104',
    matriculeFonctionPublique: '098421/M',
    codeNID: '20261048920145',
    nom: 'IBRAHIM',
    prenom: 'Moussa',
    genre: 'M',
    dateNaissance: '14/05/1978',
    lieuNaissance: 'Madaoua',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    categorie: 'ETABLISSEMENT_ADMIN_TECH',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Proviseur de Lycée d\'Enseignement Général',
    gradeEchelon: 'Professeur Titulaire Classe Excep. 2e Éch.',
    structureRattachement: 'Lycée Kassaï de Niamey',
    typeStructure: 'LYCEE',
    commune: 'Niamey IV',
    region: 'Niamey',
    groupeSanguin: 'O+',
    dateDelivrance: '05/01/2026',
    dateExpiration: '04/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:A2:8F:B1:3C:99:80',
    cleSignatureSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER098421<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '7805144M3101046NER<<<<<<<<<<<4',
    mrzLigne3: 'IBRAHIM<<MOUSSA<<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:42:15',
      terminalUtilise: 'Borne Biométrique Porte Principale Lycée Kassaï',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 98.5
    }
  },
  {
    id: 'PERS-002',
    numeroCarte: 'CPB-MEN-2026-00105',
    matriculeFonctionPublique: '112840/B',
    codeNID: '20261128408901',
    nom: 'SEYDOU',
    prenom: 'Fatouma',
    genre: 'F',
    dateNaissance: '22/09/1984',
    lieuNaissance: 'Dosso',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
    categorie: 'ETABLISSEMENT_ADMIN_TECH',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Intendante / Gestionnaire Comptable d\'Établissement',
    gradeEchelon: 'Contrôleur des Services Financiers 1re Classe',
    structureRattachement: 'CEG 1 Dogondoutchi',
    typeStructure: 'COLLEGE_CEG',
    commune: 'Dogondoutchi',
    region: 'Dosso',
    groupeSanguin: 'B+',
    dateDelivrance: '12/01/2026',
    dateExpiration: '11/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:C5:11:7A:4E:22:91',
    cleSignatureSha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER112840<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8409228F3101112NER<<<<<<<<<<<8',
    mrzLigne3: 'SEYDOU<<FATOUMA<<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:55:00',
      terminalUtilise: 'Scanner Mobile DREN Dosso',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 96.0
    }
  },
  {
    id: 'PERS-003',
    numeroCarte: 'CPB-MEN-2026-00106',
    matriculeFonctionPublique: '140291/K',
    codeNID: '20261402910034',
    nom: 'SOUMAILA',
    prenom: 'Abdoulaye',
    genre: 'M',
    dateNaissance: '18/11/1989',
    lieuNaissance: 'Téra',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    categorie: 'ETABLISSEMENT_ADMIN_TECH',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Technicien de Laboratoire & Maintenance Numérique',
    gradeEchelon: 'Agent Technique Spécialisé 2e Échelon',
    structureRattachement: 'Lycée Professionnel Dan Kassawa de Maradi',
    typeStructure: 'LYCEE',
    commune: 'Maradi Ville',
    region: 'Maradi',
    groupeSanguin: 'A+',
    dateDelivrance: '20/01/2026',
    dateExpiration: '19/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:98:F4:01:29:83:CC',
    cleSignatureSha256: 'c3ab8ff13720e8ad9047dd39466b3c8974e592c2fa383d4a3960714caef0c4f2',
    qualiteEmpreinteNfiq: 2,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER140291<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8911181M3101193NER<<<<<<<<<<<2',
    mrzLigne3: 'SOUMAILA<<ABDOULAYE<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 08:05:12',
      terminalUtilise: 'Pointage Atelier Lycée Dan Kassawa',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 94.2
    }
  },

  // --- 2. DIRECTIONS CENTRALES ET DEMEMBREMENTS ---
  {
    id: 'PERS-004',
    numeroCarte: 'CPB-MEN-2026-00201',
    matriculeFonctionPublique: '071420/A',
    codeNID: '20260714201089',
    nom: 'SALIFOU',
    prenom: 'Mahamadou',
    genre: 'M',
    dateNaissance: '04/03/1971',
    lieuNaissance: 'Zinder',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
    categorie: 'DIRECTIONS_DEMEMBREMENTS',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Directeur Régional de l\'Éducation Nationale (DREN)',
    gradeEchelon: 'Inspecteur Général de l\'Éducation Hors Classe',
    structureRattachement: 'DREN Zinder (Région de Zinder)',
    typeStructure: 'DREN',
    commune: 'Zinder',
    region: 'Zinder',
    groupeSanguin: 'O-',
    dateDelivrance: '02/01/2026',
    dateExpiration: '01/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:1A:3B:5C:7D:9E:0F',
    cleSignatureSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER071420<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '7103049M3101021NER<<<<<<<<<<<6',
    mrzLigne3: 'SALIFOU<<MAHAMADOU<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:30:45',
      terminalUtilise: 'Portail d\'Accès Sécurisé Direction Régionale Zinder',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 100.0
    }
  },
  {
    id: 'PERS-005',
    numeroCarte: 'CPB-MEN-2026-00202',
    matriculeFonctionPublique: '085931/L',
    codeNID: '20260859310012',
    nom: 'HAMIDOU',
    prenom: 'Aïchatou',
    genre: 'F',
    dateNaissance: '15/12/1976',
    lieuNaissance: 'Tahoua',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80',
    categorie: 'DIRECTIONS_DEMEMBREMENTS',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Directrice des Études et de la Programmation (DEP / Cabinet)',
    gradeEchelon: 'Administrateur Général de l\'Éducation 3e Éch.',
    structureRattachement: 'DEP - Ministère Central (Niamey Plateau)',
    typeStructure: 'DIRECTION_CENTRALE',
    commune: 'Niamey I',
    region: 'Niamey',
    groupeSanguin: 'AB+',
    dateDelivrance: '03/01/2026',
    dateExpiration: '02/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:22:99:AA:BB:CC:DD',
    cleSignatureSha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER085931<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '7612154F3101035NER<<<<<<<<<<<9',
    mrzLigne3: 'HAMIDOU<<AICHATOU<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:15:20',
      terminalUtilise: 'Tourniquet Biométrique Ministère Central MEN',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 99.2
    }
  },
  {
    id: 'PERS-006',
    numeroCarte: 'CPB-MEN-2026-00203',
    matriculeFonctionPublique: '102384/P',
    codeNID: '20261023847761',
    nom: 'OUAMAROU',
    prenom: 'Boubacar',
    genre: 'M',
    dateNaissance: '09/08/1981',
    lieuNaissance: 'Tillabéri',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80',
    categorie: 'DIRECTIONS_DEMEMBREMENTS',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Inspecteur Chef d\'Antenne Pédagogique (ICEP)',
    gradeEchelon: 'Inspecteur de l\'Enseignement Primaire 2e Classe',
    structureRattachement: 'Inspection ICEP Téra (DREN Tillabéri)',
    typeStructure: 'INSPECTION_ICEP',
    commune: 'Téra',
    region: 'Tillabéri',
    groupeSanguin: 'O+',
    dateDelivrance: '10/01/2026',
    dateExpiration: '09/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:DD:EE:FF:00:11:22',
    cleSignatureSha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER102384<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8108092M3101108NER<<<<<<<<<<<1',
    mrzLigne3: 'OUAMAROU<<BOUBACAR<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:48:10',
      terminalUtilise: 'Terminal ICEP Téra',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 95.8
    }
  },

  // --- 3. ENSEIGNANTS DU PUBLIC ---
  {
    id: 'PERS-007',
    numeroCarte: 'CPB-MEN-2026-00301',
    matriculeFonctionPublique: '124902/D',
    codeNID: '20261249024451',
    nom: 'ADAMOU',
    prenom: 'Issoufou',
    genre: 'M',
    dateNaissance: '30/01/1987',
    lieuNaissance: 'Tahoua',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PUBLIC',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Professeur de Mathématiques Certifié (Secondaire)',
    gradeEchelon: 'Professeur Certifié CAPES 1re Classe 2e Éch.',
    structureRattachement: 'Lycée Agabba de Tahoua',
    typeStructure: 'LYCEE',
    commune: 'Tahoua Ville',
    region: 'Tahoua',
    groupeSanguin: 'B+',
    dateDelivrance: '15/01/2026',
    dateExpiration: '14/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:55:66:77:88:99:AA',
    cleSignatureSha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER124902<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8701306M3101157NER<<<<<<<<<<<3',
    mrzLigne3: 'ADAMOU<<ISSOUFOU<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:50:33',
      terminalUtilise: 'Salle des Professeurs Lycée Agabba',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 97.4
    }
  },
  {
    id: 'PERS-008',
    numeroCarte: 'CPB-MEN-2026-00302',
    matriculeFonctionPublique: '138592/E',
    codeNID: '20261385921209',
    nom: 'GARBA',
    prenom: 'Mariama',
    genre: 'F',
    dateNaissance: '12/06/1992',
    lieuNaissance: 'Maradi',
    photoUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PUBLIC',
    secteur: 'CONTRACTUEL_ETAT',
    corpsOuFonction: 'Institutrice Titulaire Fondamental 1 (Primaire)',
    gradeEchelon: 'Enseignante Contractuelle de l\'État Catégorie B',
    structureRattachement: 'École Primaire Centre Guidan Roumdji',
    typeStructure: 'ECOLE_PRIMAIRE',
    commune: 'Guidan Roumdji',
    region: 'Maradi',
    groupeSanguin: 'O+',
    dateDelivrance: '18/01/2026',
    dateExpiration: '17/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:33:44:11:00:88:77',
    cleSignatureSha256: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER138592<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '9206129F3101184NER<<<<<<<<<<<5',
    mrzLigne3: 'GARBA<<MARIAMA<<<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:35:10',
      terminalUtilise: 'Scanner Mobile Direction d\'École',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 98.0
    }
  },
  {
    id: 'PERS-009',
    numeroCarte: 'CPB-MEN-2026-00303',
    matriculeFonctionPublique: '155902/W',
    codeNID: '20261559029981',
    nom: 'ALZOUMA',
    prenom: 'Harouna',
    genre: 'M',
    dateNaissance: '05/10/1995',
    lieuNaissance: 'Diffa',
    photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PUBLIC',
    secteur: 'CONTRACTUEL_ETAT',
    corpsOuFonction: 'Professeur de SVT (Sciences de la Vie et de la Terre)',
    gradeEchelon: 'Contractuel d\'État Niveau Licence 1re Éch.',
    structureRattachement: 'CEG N\'Guigmi (Lac Tchad)',
    typeStructure: 'COLLEGE_CEG',
    commune: 'N\'Guigmi',
    region: 'Diffa',
    groupeSanguin: 'A-',
    dateDelivrance: '22/01/2026',
    dateExpiration: '21/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:12:34:56:78:90:AB',
    cleSignatureSha256: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    qualiteEmpreinteNfiq: 2,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNER155902<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '9510058M3101229NER<<<<<<<<<<<7',
    mrzLigne3: 'ALZOUMA<<HAROUNA<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:44:00',
      terminalUtilise: 'Terminal CEG N\'Guigmi',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 91.5
    }
  },

  // --- 4. ENSEIGNANTS ET PERSONNELS DU PRIVE ---
  {
    id: 'PERS-010',
    numeroCarte: 'CPB-MEN-2026-00401',
    matriculeFonctionPublique: 'PRIV-NIA-2024-0418',
    codeNID: '20269941801234',
    nom: 'KANE',
    prenom: 'Ousmane',
    genre: 'M',
    dateNaissance: '19/04/1983',
    lieuNaissance: 'Niamey',
    photoUrl: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PRIVE',
    secteur: 'PRIVE_AUTORISE',
    corpsOuFonction: 'Professeur de Français / Lettres (Privé Laïc)',
    gradeEchelon: 'Enseignant Agréé MEN / Titre Homologué',
    structureRattachement: 'Complexe Scolaire Privé Mariama de Niamey',
    typeStructure: 'ETABLISSEMENT_PRIVE',
    commune: 'Niamey II',
    region: 'Niamey',
    groupeSanguin: 'O+',
    dateDelivrance: '25/01/2026',
    dateExpiration: '24/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:77:88:99:00:11:22',
    cleSignatureSha256: '04f8996da763b7a969b1028ee3007569eaf3a635486ddab211d512c85b9df8fb',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNERPRIV418<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8304193M3101254NER<<<<<<<<<<<4',
    mrzLigne3: 'KANE<<OUSMANE<<<<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:38:40',
      terminalUtilise: 'Badgeuse Privée Validée MEN CS Mariama',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 99.0
    }
  },
  {
    id: 'PERS-011',
    numeroCarte: 'CPB-MEN-2026-00402',
    matriculeFonctionPublique: 'PRIV-ZIN-2025-0912',
    codeNID: '20269991204561',
    nom: 'ELHADJI',
    prenom: 'Moustapha',
    genre: 'M',
    dateNaissance: '11/02/1980',
    lieuNaissance: 'Mirriah',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PRIVE',
    secteur: 'PRIVE_AUTORISE',
    corpsOuFonction: 'Enseignant Bilingue Franco-Arabe / Medersa',
    gradeEchelon: 'Maître Titulaire Diplôme d\'Études Islamiques',
    structureRattachement: 'Medersa Centrale Al-Falah de Zinder',
    typeStructure: 'ETABLISSEMENT_PRIVE',
    commune: 'Zinder',
    region: 'Zinder',
    groupeSanguin: 'B+',
    dateDelivrance: '28/01/2026',
    dateExpiration: '27/01/2031',
    statutBiometrique: 'ENROLE_CERTIFIE',
    puceNfcUid: '04:AA:BB:CC:DD:EE:FF',
    cleSignatureSha256: '4355a46b19d348dc2f57c046f8ef63d4538ebb936000f3c9ee954a27460dd865',
    qualiteEmpreinteNfiq: 1,
    reconnaissanceFacialeValidee: true,
    mrzLigne1: 'IDNERPRIV912<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8002117M3101281NER<<<<<<<<<<<6',
    mrzLigne3: 'ELHADJI<<MOUSTAPHA<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: '09/10/2026 à 07:50:00',
      terminalUtilise: 'Borne Pointage ICEP Zinder',
      statutPresence: 'EN_POSTE_EFFECTIF',
      tauxAssiduiteMensuelPct: 95.5
    }
  },

  // --- 5. CAS CRITIQUES D'AUDIT : SUSPICION DE POSTES FANTÔMES ET DOUBLONS ---
  {
    id: 'PERS-012',
    numeroCarte: 'CPB-MEN-2026-00999',
    matriculeFonctionPublique: '184920/Z',
    codeNID: '20261849200000',
    nom: 'INCONNU',
    prenom: 'Agent Fictif / Doublon',
    genre: 'M',
    dateNaissance: '01/01/1985',
    lieuNaissance: 'Non Renseigné',
    photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PUBLIC',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Enseignant Fictif (Sans affectation réelle)',
    gradeEchelon: 'Instituteur Adjoint Prétendu',
    structureRattachement: 'École Primaire Inexistante de Filingué',
    typeStructure: 'ECOLE_PRIMAIRE',
    commune: 'Filingué',
    region: 'Tillabéri',
    groupeSanguin: 'O+',
    dateDelivrance: '01/01/2026',
    dateExpiration: '31/12/2026',
    statutBiometrique: 'LITIGE_ANOMALIE',
    puceNfcUid: '00:00:00:00:00:00:00',
    cleSignatureSha256: '0000000000000000000000000000000000000000000000000000000000000000',
    qualiteEmpreinteNfiq: 5,
    reconnaissanceFacialeValidee: false,
    mrzLigne1: 'IDNER184920<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8501010M2612310NER<<<<<<<<<<<0',
    mrzLigne3: 'INCONNU<<FICTIF<<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: 'AUCUN POINTAGE DEPUIS 18 MOIS',
      terminalUtilise: 'Non Détecté',
      statutPresence: 'ABSENCE_IRREGULIERE',
      tauxAssiduiteMensuelPct: 0.0
    },
    alerteControle: 'ANOMALIE MAJEURE : Aucun pointage biométrique constaté sur le terrain depuis 18 mois malgré émission de solde.',
    economiePotentielleFcfa: 2450000
  },
  {
    id: 'PERS-013',
    numeroCarte: 'CPB-MEN-2026-00998',
    matriculeFonctionPublique: '192014/X',
    codeNID: '20261920141122',
    nom: 'DOUBLE',
    prenom: 'Perception Cumul',
    genre: 'M',
    dateNaissance: '12/12/1982',
    lieuNaissance: 'Tahoua',
    photoUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80',
    categorie: 'ENSEIGNANT_PUBLIC',
    secteur: 'PUBLIC_ETAT',
    corpsOuFonction: 'Professeur de Collège (Doublon Solde)',
    gradeEchelon: 'Professeur Adjoint 2e Échelon',
    structureRattachement: 'CEG Illéla (Tahoua) & Privé Niamey',
    typeStructure: 'COLLEGE_CEG',
    commune: 'Illéla',
    region: 'Tahoua',
    groupeSanguin: 'A+',
    dateDelivrance: '01/01/2026',
    dateExpiration: '31/12/2026',
    statutBiometrique: 'LITIGE_ANOMALIE',
    puceNfcUid: '04:99:99:99:99:99:99',
    cleSignatureSha256: '9999999999999999999999999999999999999999999999999999999999999999',
    qualiteEmpreinteNfiq: 4,
    reconnaissanceFacialeValidee: false,
    mrzLigne1: 'IDNER192014<<<<<<<<<<<<<<<<<<',
    mrzLigne2: '8212128M2612318NER<<<<<<<<<<<1',
    mrzLigne3: 'DOUBLE<<CUMUL<<<<<<<<<<<<<<<<<',
    pointage: {
      dateHeureDernierPointage: 'Détecté à Niamey lors d\'un jour ouvré à Illéla',
      terminalUtilise: 'Scanner Mobile IGS Contrôle',
      statutPresence: 'ABSENCE_IRREGULIERE',
      tauxAssiduiteMensuelPct: 15.0
    },
    alerteControle: 'DOUBLON BIOMÉTRIQUE : Même empreinte identifiée dans la Fonction Publique à Illéla et sous contrat privé à temps plein à Niamey.',
    economiePotentielleFcfa: 2800000
  }
];

import { CamosCentralDbService } from './camosCentralDbService';

const KEY_BIOMETRIE = 'sigea_biometrie_personnels_v1';

export class CarteBiometriqueService {
  private static loadPersonnels(): PersonnelBiometrique[] {
    const stored = CamosCentralDbService.readCollection<PersonnelBiometrique[]>(KEY_BIOMETRIE, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_BIOMETRIE, DONNEES_PERSONNEL_INITIALES);
    return [...DONNEES_PERSONNEL_INITIALES];
  }

  private static savePersonnels(list: PersonnelBiometrique[]): void {
    CamosCentralDbService.writeCollection(KEY_BIOMETRIE, list);
  }

  public static getPersonnels(filtres?: {
    categorie?: string;
    region?: string;
    statut?: string;
    secteur?: string;
    recherche?: string;
  }): PersonnelBiometrique[] {
    const personnels = this.loadPersonnels();
    return personnels.filter((p) => {
      const matchCat = !filtres?.categorie || filtres.categorie === 'TOUTES' || p.categorie === filtres.categorie;
      const matchReg = !filtres?.region || filtres.region === 'TOUTES' || p.region === filtres.region;
      const matchStatut = !filtres?.statut || filtres.statut === 'TOUS' || p.statutBiometrique === filtres.statut;
      const matchSecteur = !filtres?.secteur || filtres.secteur === 'TOUS' || p.secteur === filtres.secteur;

      const q = filtres?.recherche?.toLowerCase() || '';
      const matchQ =
        !q ||
        p.nom.toLowerCase().includes(q) ||
        p.prenom.toLowerCase().includes(q) ||
        p.matriculeFonctionPublique.toLowerCase().includes(q) ||
        p.numeroCarte.toLowerCase().includes(q) ||
        p.structureRattachement.toLowerCase().includes(q) ||
        p.commune.toLowerCase().includes(q);

      return matchCat && matchReg && matchStatut && matchSecteur && matchQ;
    });
  }

  public static getStatistiquesControle() {
    const personnels = this.loadPersonnels();
    const total = personnels.length;
    const enrolesCertifies = personnels.filter((p) => p.statutBiometrique === 'ENROLE_CERTIFIE').length;
    const litigesAnomalies = personnels.filter((p) => p.statutBiometrique === 'LITIGE_ANOMALIE').length;
    const enAttente = personnels.filter((p) => p.statutBiometrique === 'EN_ATTENTE_CAPTURE').length;
    const revoques = personnels.filter((p) => p.statutBiometrique === 'SUSPENDU_REVOQUE').length;

    const totalEtabAdminTech = personnels.filter((p) => p.categorie === 'ETABLISSEMENT_ADMIN_TECH').length;
    const totalDirections = personnels.filter((p) => p.categorie === 'DIRECTIONS_DEMEMBREMENTS').length;
    const totalEnseignantsPublic = personnels.filter((p) => p.categorie === 'ENSEIGNANT_PUBLIC').length;
    const totalEnseignantsPrive = personnels.filter((p) => p.categorie === 'ENSEIGNANT_PRIVE').length;

    // Économies réalisées pour le budget de l'État par détection des postes fantômes
    const economieTotaleFcfa = personnels
      .filter((p) => (p.statutBiometrique === 'LITIGE_ANOMALIE' || p.statutBiometrique === 'SUSPENDU_REVOQUE') && p.economiePotentielleFcfa)
      .reduce((acc, p) => acc + (p.economiePotentielleFcfa || 0), 0);

    // Taux d'assiduité moyen national
    const assiduiteMoyenne =
      Math.round(
        (personnels.reduce((acc, p) => acc + p.pointage.tauxAssiduiteMensuelPct, 0) / (total || 1)) * 10
      ) / 10;

    const alertesNominatives = personnels.filter(
      (p) => Boolean(p.alerteControle) || p.statutBiometrique === 'LITIGE_ANOMALIE' || p.statutBiometrique === 'SUSPENDU_REVOQUE'
    );

    return {
      total,
      enrolesCertifies,
      litigesAnomalies,
      enAttente,
      revoques,
      tauxCouvertureBiometriquePct: Math.round((enrolesCertifies / (total || 1)) * 100),
      totalEtabAdminTech,
      totalDirections,
      totalEnseignantsPublic,
      totalEnseignantsPrive,
      economieTotaleFcfa,
      assiduiteMoyenne,
      alertesNominatives
    };
  }

  public static simulerPointage(id: string): PersonnelBiometrique | null {
    const personnels = this.loadPersonnels();
    const idx = personnels.findIndex((item) => item.id === id);
    if (idx < 0) return null;

    const now = new Date();
    const dateStr = `${now.toLocaleDateString('fr-FR')} à ${now.toLocaleTimeString('fr-FR')}`;

    const updated: PersonnelBiometrique = {
      ...personnels[idx],
      pointage: {
        dateHeureDernierPointage: dateStr,
        terminalUtilise: 'Scanner Mobile Contrôle IGS / DREN',
        statutPresence: 'EN_POSTE_EFFECTIF',
        tauxAssiduiteMensuelPct: Math.min(100, personnels[idx].pointage.tauxAssiduiteMensuelPct + 1.2)
      }
    };
    personnels[idx] = updated;
    this.savePersonnels(personnels);
    return updated;
  }

  public static revoquerCarte(id: string, motif: string): boolean {
    const personnels = this.loadPersonnels();
    const idx = personnels.findIndex((item) => item.id === id);
    if (idx < 0) return false;

    personnels[idx] = {
      ...personnels[idx],
      statutBiometrique: 'SUSPENDU_REVOQUE',
      alerteControle: `CARTE RÉVOQUÉE : ${motif}`
    };
    this.savePersonnels(personnels);
    return true;
  }

  public static regulariserLitige(id: string): boolean {
    const personnels = this.loadPersonnels();
    const idx = personnels.findIndex((item) => item.id === id);
    if (idx < 0) return false;

    personnels[idx] = {
      ...personnels[idx],
      statutBiometrique: 'ENROLE_CERTIFIE',
      alerteControle: undefined,
      qualiteEmpreinteNfiq: 1,
      reconnaissanceFacialeValidee: true,
      cleSignatureSha256: '4a9b8c7d6e5f403123456789abcdef0123456789abcdef0123456789abcdef01'
    };
    this.savePersonnels(personnels);
    return true;
  }

  public static enrolerPersonnel(data: {
    nom: string;
    prenom: string;
    genre: 'M' | 'F';
    dateNaissance: string;
    lieuNaissance: string;
    groupeSanguin: 'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-';
    photoUrl: string;
    categorie: CategoriePersonnel;
    secteur: TypeSecteur;
    corpsOuFonction: string;
    gradeEchelon: string;
    structureRattachement: string;
    typeStructure: 'ECOLE_PRIMAIRE' | 'COLLEGE_CEG' | 'LYCEE' | 'DIRECTION_CENTRALE' | 'DREN' | 'DDEN' | 'INSPECTION_ICEP' | 'ETABLISSEMENT_PRIVE';
    commune: string;
    region: 'Agadez' | 'Diffa' | 'Dosso' | 'Maradi' | 'Niamey' | 'Tahoua' | 'Tillabéri' | 'Zinder';
    matriculeFonctionPublique?: string;
    codeNID?: string;
    qualiteEmpreinteNfiq?: number;
    reconnaissanceFacialeValidee?: boolean;
  }): PersonnelBiometrique {
    const personnels = this.loadPersonnels();
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const newId = `PERS-${Date.now().toString().slice(-4)}`;
    const numeroCarte = `CPB-MEN-2026-${randomSuffix}`;
    const matricule = data.matriculeFonctionPublique?.trim() || `${Math.floor(100000 + Math.random() * 900000)}/M`;
    const nid = data.codeNID?.trim() || `2026${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    const nfcHex = Array.from({ length: 7 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(':');
    const shaHex = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const anneeNais = data.dateNaissance.split('/')[2] || '1985';
    const moisNais = data.dateNaissance.split('/')[1] || '01';
    const jourNais = data.dateNaissance.split('/')[0] || '01';
    const dobMrz = `${anneeNais.slice(-2)}${moisNais.padStart(2, '0')}${jourNais.padStart(2, '0')}`;

    const nouveau: PersonnelBiometrique = {
      id: newId,
      numeroCarte,
      matriculeFonctionPublique: matricule,
      codeNID: nid,
      nom: data.nom.toUpperCase().trim(),
      prenom: data.prenom.trim(),
      genre: data.genre,
      dateNaissance: data.dateNaissance,
      lieuNaissance: data.lieuNaissance,
      photoUrl: data.photoUrl,
      categorie: data.categorie,
      secteur: data.secteur,
      corpsOuFonction: data.corpsOuFonction,
      gradeEchelon: data.gradeEchelon,
      structureRattachement: data.structureRattachement,
      typeStructure: data.typeStructure,
      commune: data.commune,
      region: data.region,
      groupeSanguin: data.groupeSanguin,
      dateDelivrance: new Date().toLocaleDateString('fr-FR'),
      dateExpiration: new Date(Date.now() + 5 * 365 * 24 * 3600 * 1000).toLocaleDateString('fr-FR'),
      statutBiometrique: 'ENROLE_CERTIFIE',
      puceNfcUid: nfcHex,
      cleSignatureSha256: shaHex,
      qualiteEmpreinteNfiq: data.qualiteEmpreinteNfiq || 1,
      reconnaissanceFacialeValidee: data.reconnaissanceFacialeValidee ?? true,
      mrzLigne1: `IDNER${matricule.replace(/[^A-Z0-9]/gi, '').padEnd(9, '<').slice(0, 9)}<<<<<<<<<<<<<<<<<<`.slice(0, 30),
      mrzLigne2: `${dobMrz}7${data.genre}3101046NER<<<<<<<<<<<1`.slice(0, 30),
      mrzLigne3: `${data.nom.toUpperCase()}<<${data.prenom.toUpperCase()}<<<<<<<<<<<<<<<`.slice(0, 30),
      pointage: {
        dateHeureDernierPointage: `${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
        terminalUtilise: 'Kit Mobile Enrôlement Biométrique DRH-MEN',
        statutPresence: 'EN_POSTE_EFFECTIF',
        tauxAssiduiteMensuelPct: 100.0
      }
    };

    personnels.unshift(nouveau);
    this.savePersonnels(personnels);
    return nouveau;
  }
}
