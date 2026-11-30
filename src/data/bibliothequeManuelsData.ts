/**
 * SIGEA-MEN Niger - Données de la Bibliothèque Scolaire & Prêts de Manuels
 * Gestion des manuels scolaires par matière, cycle, classe et suivi nominatif des prêts aux élèves
 * Conforme aux normes du Ministère de l'Éducation Nationale (DGE / DRFM / INDAP)
 * Décret N° 2021-349/PRN & Circulaire ministérielle sur la gratuité des manuels de base
 */

export type MatiereScolaire = 
  | 'FRANCAIS'
  | 'MATHEMATIQUES'
  | 'SCIENCES_PHYSIQUES'
  | 'SVT'
  | 'HISTOIRE_GEO'
  | 'ANGLAIS'
  | 'PHILOSOPHIE'
  | 'EDUCATION_CIVIQUE'
  | 'LANGUES_NATIONALES';

export type NiveauClasse = 
  | 'CI' | 'CP' | 'CE1' | 'CE2' | 'CM1' | 'CM2'
  | '6EME' | '5EME' | '4EME' | '3EME'
  | '2NDE' | '1ERE' | 'TLE';

export type CycleEnseignement = 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';

export interface ManuelScolaireItem {
  id: string;
  codeInventaire: string;
  isbn: string;
  titre: string;
  auteur: string;
  matiere: MatiereScolaire;
  niveau: NiveauClasse;
  cycle: CycleEnseignement;
  editeur: string;
  programmeAnnee: string;
  quantiteTotale: number;
  quantiteDisponible: number;
  quantitePretee: number;
  quantiteDegradee: number;
  seuilSecurite: number;
  etatGeneral: 'NEUF' | 'EXCELLENT' | 'TRES_BON' | 'BON' | 'USURE_NORMALE' | 'A_RELIER';
  armoireEmplacement: string;
  valeurUnitaireFCFA: number;
}

export interface PretManuelEleve {
  id: string;
  numeroBordereauPret: string;
  manuelId: string;
  manuelTitre: string;
  manuelMatiere: MatiereScolaire;
  codeExemplaire: string;
  eleveId: string;
  eleveIne: string;
  eleveNom: string;
  elevePrenom: string;
  eleveClasse: string;
  tuteurNom: string;
  tuteurTelephone: string;
  dateEmprunt: string;
  dateEcheanceRetour: string;
  dateRetourEffective?: string;
  etatInitial: 'NEUF' | 'EXCELLENT' | 'TRES_BON' | 'BON' | 'PASSABLE';
  etatRetour?: 'CONFORME' | 'DEGRADE_MINEUR' | 'DEGRADE_MAJEUR' | 'PERDU';
  statut: 'EN_COURS' | 'RESTITUE' | 'EN_RETARD' | 'AVARIE_COGES';
  penaliteFCFA?: number;
  quitusDelivre: boolean;
  enseignantResponsable: string;
  observations?: string;
}

export interface DotationBibliothequeItem {
  id: string;
  numeroBordereau: string;
  dateReception: string;
  sourceDotation: 'MINISTERE_DRFM' | 'PARTENAIRE_AFD_BM' | 'DON_COGES' | 'INDAP_NIGER';
  totalManuels: number;
  statutControle: 'RECEPTIONNE_CONFORME' | 'AVEC_RESERVES' | 'EN_ATTENTE_INSPECTION';
  procesVerbalRef: string;
}

// Catalogue des manuels scolaires officiels du Niger
export const MANUELS_SCOLAIRES_INITIAL: ManuelScolaireItem[] = [
  {
    id: 'MAN-FR-CM2-01',
    codeInventaire: 'BIB-MEN-FR-CM2-001',
    isbn: '978-2-84129-101-2',
    titre: 'Le Flamboyant - Lecture & Expression Française CM2',
    auteur: 'Collectif Pédagogique MEN Niger / INDAP',
    matiere: 'FRANCAIS',
    niveau: 'CM2',
    cycle: 'PRIMAIRE',
    editeur: 'INDAP - Éditions du Sahel Niamey',
    programmeAnnee: 'Programme Révisé 2023',
    quantiteTotale: 120,
    quantiteDisponible: 38,
    quantitePretee: 78,
    quantiteDegradee: 4,
    seuilSecurite: 25,
    etatGeneral: 'BON',
    armoireEmplacement: 'Armoire A - Rayon 1 (Littérature)',
    valeurUnitaireFCFA: 3500
  },
  {
    id: 'MAN-MATH-CM2-02',
    codeInventaire: 'BIB-MEN-MATH-CM2-002',
    isbn: '978-2-84129-102-9',
    titre: 'Calcul & Géométrie au Sahel CM2 (Méthode Active)',
    auteur: 'Commission Nationale des Mathématiques',
    matiere: 'MATHEMATIQUES',
    niveau: 'CM2',
    cycle: 'PRIMAIRE',
    editeur: 'INDAP / Hachette Éducation Niger',
    programmeAnnee: 'Programme Harmonisé 2024',
    quantiteTotale: 115,
    quantiteDisponible: 32,
    quantitePretee: 80,
    quantiteDegradee: 3,
    seuilSecurite: 20,
    etatGeneral: 'TRES_BON',
    armoireEmplacement: 'Armoire A - Rayon 2 (Sciences Exactes)',
    valeurUnitaireFCFA: 3800
  },
  {
    id: 'MAN-FR-6E-03',
    codeInventaire: 'BIB-MEN-FR-6E-003',
    isbn: '978-2-84129-103-6',
    titre: 'L\'Afrique, mon Afrique - Textes Choisis & Grammaire 6ème',
    auteur: 'Inspecteurs Pédagogiques DGE',
    matiere: 'FRANCAIS',
    niveau: '6EME',
    cycle: 'COLLEGE',
    editeur: 'Nathan Afrique / MEN Niger',
    programmeAnnee: 'Programme National 2022',
    quantiteTotale: 95,
    quantiteDisponible: 15,
    quantitePretee: 76,
    quantiteDegradee: 4,
    seuilSecurite: 15,
    etatGeneral: 'BON',
    armoireEmplacement: 'Armoire B - Rayon 1 (Collège Français)',
    valeurUnitaireFCFA: 4200
  },
  {
    id: 'MAN-MATH-6E-04',
    codeInventaire: 'BIB-MEN-MATH-6E-004',
    isbn: '978-2-84129-104-3',
    titre: 'Mathématiques pour le Collège Nigérien - Classe de 6ème',
    auteur: 'Prof. Amadou Mahamane / IESG Maths',
    matiere: 'MATHEMATIQUES',
    niveau: '6EME',
    cycle: 'COLLEGE',
    editeur: 'INDAP - Niamey',
    programmeAnnee: 'Programme National 2023',
    quantiteTotale: 100,
    quantiteDisponible: 20,
    quantitePretee: 75,
    quantiteDegradee: 5,
    seuilSecurite: 20,
    etatGeneral: 'BON',
    armoireEmplacement: 'Armoire B - Rayon 2 (Maths Collège)',
    valeurUnitaireFCFA: 4500
  },
  {
    id: 'MAN-PC-3E-05',
    codeInventaire: 'BIB-MEN-PC-3E-005',
    isbn: '978-2-84129-105-0',
    titre: 'Physique & Chimie Fondamentale - Classe de 3ème BEPC',
    auteur: 'Groupe d\'Action Didactique des Sciences',
    matiere: 'SCIENCES_PHYSIQUES',
    niveau: '3EME',
    cycle: 'COLLEGE',
    editeur: 'Éditions Nathan / INDAP Niger',
    programmeAnnee: 'Programme BEPC 2024',
    quantiteTotale: 80,
    quantiteDisponible: 12,
    quantitePretee: 64,
    quantiteDegradee: 4,
    seuilSecurite: 15,
    etatGeneral: 'TRES_BON',
    armoireEmplacement: 'Armoire C - Rayon 1 (Sciences Physiques)',
    valeurUnitaireFCFA: 5200
  },
  {
    id: 'MAN-SVT-3E-06',
    codeInventaire: 'BIB-MEN-SVT-3E-006',
    isbn: '978-2-84129-106-7',
    titre: 'Sciences de la Vie et de la Terre - Écosystèmes Sahéliens 3ème',
    auteur: 'Dr. Ousmane Kane & Collectif IESG',
    matiere: 'SVT',
    niveau: '3EME',
    cycle: 'COLLEGE',
    editeur: 'INDAP / Éditions du Sahel',
    programmeAnnee: 'Programme Révisé 2023',
    quantiteTotale: 85,
    quantiteDisponible: 18,
    quantitePretee: 62,
    quantiteDegradee: 5,
    seuilSecurite: 15,
    etatGeneral: 'BON',
    armoireEmplacement: 'Armoire C - Rayon 2 (Biologie & Géologie)',
    valeurUnitaireFCFA: 4800
  },
  {
    id: 'MAN-HG-3E-07',
    codeInventaire: 'BIB-MEN-HG-3E-007',
    isbn: '978-2-84129-107-4',
    titre: 'Histoire & Géographie du Niger et de l\'Afrique de l\'Ouest 3ème',
    auteur: 'Pr. Djibo Hamani & Inspecteurs HG',
    matiere: 'HISTOIRE_GEO',
    niveau: '3EME',
    cycle: 'COLLEGE',
    editeur: 'INDAP - Centre Pédagogique National',
    programmeAnnee: 'Programme d\'Enseignement Général 2022',
    quantiteTotale: 90,
    quantiteDisponible: 22,
    quantitePretee: 65,
    quantiteDegradee: 3,
    seuilSecurite: 15,
    etatGeneral: 'TRES_BON',
    armoireEmplacement: 'Armoire D - Rayon 1 (Sciences Humaines)',
    valeurUnitaireFCFA: 4000
  },
  {
    id: 'MAN-ANG-4E-08',
    codeInventaire: 'BIB-MEN-ANG-4E-008',
    isbn: '978-2-84129-108-1',
    titre: 'English for the Sahel - Student\'s Book Form 2 (4ème)',
    auteur: 'Association des Enseignants d\'Anglais du Niger (ANEA)',
    matiere: 'ANGLAIS',
    niveau: '4EME',
    cycle: 'COLLEGE',
    editeur: 'Longman / INDAP Niamey',
    programmeAnnee: 'Programme Révisé 2023',
    quantiteTotale: 75,
    quantiteDisponible: 14,
    quantitePretee: 58,
    quantiteDegradee: 3,
    seuilSecurite: 12,
    etatGeneral: 'BON',
    armoireEmplacement: 'Armoire D - Rayon 2 (Langues Vivantes)',
    valeurUnitaireFCFA: 4600
  },
  {
    id: 'MAN-PHIL-TLE-09',
    codeInventaire: 'BIB-MEN-PHIL-TLE-009',
    isbn: '978-2-84129-109-8',
    titre: 'Initiation à la Pensée Philosophique & Textes Choisis - Terminale A/D',
    auteur: 'Commission Nationale de Philosophie',
    matiere: 'PHILOSOPHIE',
    niveau: 'TLE',
    cycle: 'LYCEE',
    editeur: 'INDAP / Presses Universitaires de Niamey',
    programmeAnnee: 'Programme BAC 2024',
    quantiteTotale: 60,
    quantiteDisponible: 19,
    quantitePretee: 39,
    quantiteDegradee: 2,
    seuilSecurite: 10,
    etatGeneral: 'EXCELLENT',
    armoireEmplacement: 'Armoire E - Rayon 1 (Philosophie Lycée)',
    valeurUnitaireFCFA: 5500
  },
  {
    id: 'MAN-CIV-6E-10',
    codeInventaire: 'BIB-MEN-CIV-6E-010',
    isbn: '978-2-84129-110-4',
    titre: 'Citoyenneté Républicaine, Patriotisme & Valeurs Sahéliennes 6ème/5ème',
    auteur: 'Conseil National de l\'Éducation Civique',
    matiere: 'EDUCATION_CIVIQUE',
    niveau: '6EME',
    cycle: 'COLLEGE',
    editeur: 'INDAP / Direction Générale des Enseignements',
    programmeAnnee: 'Programme Spécial Citoyenneté 2024',
    quantiteTotale: 110,
    quantiteDisponible: 45,
    quantitePretee: 62,
    quantiteDegradee: 3,
    seuilSecurite: 20,
    etatGeneral: 'NEUF',
    armoireEmplacement: 'Armoire E - Rayon 2 (Civisme & Droits)',
    valeurUnitaireFCFA: 3000
  }
];

// Prêts nominatifs initiaux
export const PRETS_MANUELS_INITIAL: PretManuelEleve[] = [
  {
    id: 'PRT-2026-001',
    numeroBordereauPret: 'BORD-PRET-2026-0041',
    manuelId: 'MAN-FR-CM2-01',
    manuelTitre: 'Le Flamboyant - Lecture & Expression Française CM2',
    manuelMatiere: 'FRANCAIS',
    codeExemplaire: 'EX-FR-CM2-044',
    eleveId: 'EL-CM2-01',
    eleveIne: '19782025000101A',
    eleveNom: 'Moussa',
    elevePrenom: 'Amina',
    eleveClasse: 'CM2 A',
    tuteurNom: 'M. Moussa Idrissa',
    tuteurTelephone: '+227 96 11 22 33',
    dateEmprunt: '2026-09-18',
    dateEcheanceRetour: '2027-06-15',
    etatInitial: 'BON',
    statut: 'EN_COURS',
    quitusDelivre: false,
    enseignantResponsable: 'M. Ousmane Kane (Titulaire CM2 A)',
    observations: 'Prêt annuel d’appui scolaire régulier. Exemplaire protégé par couverture plastique.'
  },
  {
    id: 'PRT-2026-002',
    numeroBordereauPret: 'BORD-PRET-2026-0042',
    manuelId: 'MAN-MATH-CM2-02',
    manuelTitre: 'Calcul & Géométrie au Sahel CM2 (Méthode Active)',
    manuelMatiere: 'MATHEMATIQUES',
    codeExemplaire: 'EX-MATH-CM2-019',
    eleveId: 'EL-CM2-01',
    eleveIne: '19782025000101A',
    eleveNom: 'Moussa',
    elevePrenom: 'Amina',
    eleveClasse: 'CM2 A',
    tuteurNom: 'M. Moussa Idrissa',
    tuteurTelephone: '+227 96 11 22 33',
    dateEmprunt: '2026-09-18',
    dateEcheanceRetour: '2027-06-15',
    etatInitial: 'TRES_BON',
    statut: 'EN_COURS',
    quitusDelivre: false,
    enseignantResponsable: 'M. Ousmane Kane (Titulaire CM2 A)'
  },
  {
    id: 'PRT-2026-003',
    numeroBordereauPret: 'BORD-PRET-2026-0038',
    manuelId: 'MAN-PC-3E-05',
    manuelTitre: 'Physique & Chimie Fondamentale - Classe de 3ème BEPC',
    manuelMatiere: 'SCIENCES_PHYSIQUES',
    codeExemplaire: 'EX-PC-3E-012',
    eleveId: 'EL-3B-01',
    eleveIne: '19782025000844H',
    eleveNom: 'Amadou',
    elevePrenom: 'Zeinabou',
    eleveClasse: '3ème B',
    tuteurNom: 'Mme Amadou Balkissa',
    tuteurTelephone: '+227 97 12 34 56',
    dateEmprunt: '2026-09-20',
    dateEcheanceRetour: '2027-06-15',
    etatInitial: 'BON',
    statut: 'EN_COURS',
    quitusDelivre: false,
    enseignantResponsable: 'M. Saley Boureima (Prof. Physique-Chimie)'
  },
  {
    id: 'PRT-2026-004',
    numeroBordereauPret: 'BORD-PRET-2026-0021',
    manuelId: 'MAN-FR-6E-03',
    manuelTitre: 'L\'Afrique, mon Afrique - Textes Choisis & Grammaire 6ème',
    manuelMatiere: 'FRANCAIS',
    codeExemplaire: 'EX-FR-6E-088',
    eleveId: 'EL-6C-02',
    eleveIne: '19782025000955I',
    eleveNom: 'Harouna',
    elevePrenom: 'Issoufou',
    eleveClasse: '6ème C',
    tuteurNom: 'M. Harouna Moussa',
    tuteurTelephone: '+227 92 65 43 21',
    dateEmprunt: '2026-09-15',
    dateEcheanceRetour: '2026-09-30', // EN RETARD !
    etatInitial: 'BON',
    statut: 'EN_RETARD',
    quitusDelivre: false,
    enseignantResponsable: 'Mme Aïssata Garba (Documentaliste)',
    observations: 'Prêt court pour révision des devoirs de rentrée. Échéance dépassée de 4 jours.'
  },
  {
    id: 'PRT-2026-005',
    numeroBordereauPret: 'BORD-PRET-2026-0015',
    manuelId: 'MAN-HG-3E-07',
    manuelTitre: 'Histoire & Géographie du Niger et de l\'Afrique de l\'Ouest 3ème',
    manuelMatiere: 'HISTOIRE_GEO',
    codeExemplaire: 'EX-HG-3E-005',
    eleveId: 'EL-3A-04',
    eleveIne: '19782025000722C',
    eleveNom: 'Souley',
    elevePrenom: 'Habibou',
    eleveClasse: '3ème A',
    tuteurNom: 'M. Souley Abdou',
    tuteurTelephone: '+227 94 33 22 11',
    dateEmprunt: '2026-09-10',
    dateEcheanceRetour: '2026-09-25',
    dateRetourEffective: '2026-09-24',
    etatInitial: 'TRES_BON',
    etatRetour: 'CONFORME',
    statut: 'RESTITUE',
    quitusDelivre: true,
    enseignantResponsable: 'Mme Aïssata Garba (Documentaliste)',
    observations: 'Restitution conforme, tampon quitus apposé.'
  }
];

// Dotations et bordereaux ministériels récents
export const DOTATIONS_BIBLIOTHEQUE_INITIAL: DotationBibliothequeItem[] = [
  {
    id: 'DOT-2026-01',
    numeroBordereau: 'BORD-LIV-DRFM-2026-0114',
    dateReception: '2026-09-08',
    sourceDotation: 'MINISTERE_DRFM',
    totalManuels: 350,
    statutControle: 'RECEPTIONNE_CONFORME',
    procesVerbalRef: 'PV-REC-MEN-2026-098'
  },
  {
    id: 'DOT-2026-02',
    numeroBordereau: 'BORD-LIV-INDAP-2026-0052',
    dateReception: '2026-09-12',
    sourceDotation: 'INDAP_NIGER',
    totalManuels: 210,
    statutControle: 'RECEPTIONNE_CONFORME',
    procesVerbalRef: 'PV-REC-INDAP-2026-041'
  }
];
