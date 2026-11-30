// Données Républicaines pour le Suivi de l'Inventaire du Mobilier / Équipements Scolaires
// et le Sous-Module de Santé Scolaire (Vaccinations PEV, Dossiers Médicaux & Pharmacie d'Urgence)
// Conforme aux directives du Ministère de l'Éducation Nationale (DIES / DRFM) et du Ministère de la Santé Publique

export interface EquipementMobilierItem {
  id: string;
  codeInventaire: string;
  designation: string;
  categorie: 'MOBILIER' | 'DIDACTIQUE_SCIENCES' | 'INFORMATIQUE_SOLAIRE' | 'SPORT_EPS' | 'ADMINISTRATION';
  unite: string;
  quantiteRequise: number;
  quantiteDisponible: number;
  seuilCritique: number;
  etat: 'NEUF' | 'EXCELLENT' | 'BON' | 'MOYEN' | 'DEFECTUEUX_URGENT';
  emplacement: string;
  dateDernierInventaire: string;
  sourceDotation: 'DIES_MINISTERE' | 'DRFM' | 'COGES' | 'DON_PARTENAIRE';
  remarques?: string;
}

export interface VaccinationEleve {
  vaccinId: string;
  nomVaccin: string;
  dose: string;
  statut: 'ADMINISTRE' | 'A_FAIRE' | 'RETARD_CRITIQUE' | 'EXEMPTE';
  dateAdministration?: string;
  centreVaccinateur?: string;
  prochainRappelDate?: string;
}

export interface ConsultationSante {
  id: string;
  date: string;
  heure: string;
  motif: string;
  symptomes: string;
  soinsAdministres: string;
  medicamentsDonnes: string;
  soignantNom: string;
  decision: 'RETOUR_CLASSE' | 'REPOS_INFIRMERIE' | 'EVACUATION_CSI';
}

export interface FicheMedicaleEleve {
  id: string;
  eleveId: string;
  ine: string;
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  classeNom: string;
  dateNaissance: string;
  groupeSanguin: string; // Ex: A+, O+, B+, AB-
  electrophorese: 'AA' | 'AS' | 'SS' | 'AC' | 'SC' | 'NON_TESTE';
  allergies: string[];
  pathologiesChroniques: string[];
  acuiteVisuelle: 'NORMALE' | 'DEFICIT_MODERE' | 'LUNETTES_REQUISES' | 'NON_TESTEE';
  aptitudeSport: 'APTE' | 'DISPENSE_TEMPORAIRE' | 'DISPENSE_ANNUELLE';
  visiteAnnuelleRealisee: boolean;
  dateDerniereVisite: string;
  antecedentsMedicaux?: string[];
  personneAContacterNom?: string;
  personneAContacterTel?: string;
  vaccinations: VaccinationEleve[];
  consultations: ConsultationSante[];
}

export interface PharmacieUrgenceItem {
  id: string;
  designation: string;
  categorie: 'ANALGESIQUE' | 'ANTISEPTIQUE' | 'PANSEMENT' | 'PALUDISME_TDR' | 'DIARRHEE_SRO' | 'INSTRUMENTAL';
  forme: string;
  quantiteStock: number;
  unite: string;
  seuilAlerteMin: number;
  datePeremption: string;
  lotNumero: string;
  statut: 'OPTIMAL' | 'ALERTE_REAPPRO' | 'RUPTURE_CRITIQUE' | 'PERIME';
}

export interface CampagneVaccinationItem {
  id: string;
  nomCampagne: string;
  cible: string;
  dateDebut: string;
  dateFin: string;
  statut: 'PLANIFIEE' | 'EN_COURS' | 'TERMINEE';
  partenaireAppui: string;
}

// 1. INVENTAIRE INITIAL PAR ÉTABLISSEMENT
export const INVENTAIRE_INITIAL_PAR_ETAB: Record<string, EquipementMobilierItem[]> = {
  'STR-ETAB-EP-CHATEAU1': [
    {
      id: 'EQ-CH1-001',
      codeInventaire: 'MOB-TB-2025-01',
      designation: 'Tables-bancs biplaces normalisés en bois dur et métal',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 230,
      quantiteDisponible: 185,
      seuilCritique: 200,
      etat: 'BON',
      emplacement: 'Salles 1 à 10',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DIES_MINISTERE',
      remarques: 'Déficit de 45 tables-bancs : environ 90 élèves assis à 3 par banc ou sur nattes d’appoint.'
    },
    {
      id: 'EQ-CH1-002',
      codeInventaire: 'MOB-CP-2025-02',
      designation: 'Chaises de maître pour enseignants',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 16,
      quantiteDisponible: 14,
      seuilCritique: 12,
      etat: 'BON',
      emplacement: 'Salles de classe et Direction',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DIES_MINISTERE'
    },
    {
      id: 'EQ-CH1-003',
      codeInventaire: 'MOB-BM-2025-03',
      designation: 'Bureaux de maître à 2 tiroirs verrouillables',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 14,
      quantiteDisponible: 10,
      seuilCritique: 12,
      etat: 'MOYEN',
      emplacement: 'Salles de classe',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'COGES',
      remarques: '4 bureaux défectueux nécessitent consolidation de menuiserie.'
    },
    {
      id: 'EQ-CH1-004',
      codeInventaire: 'MOB-TB-2025-04',
      designation: 'Tableaux blancs triptyques muraux effaçables à sec',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 14,
      quantiteDisponible: 14,
      seuilCritique: 10,
      etat: 'NEUF',
      emplacement: 'Toutes les salles',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DON_PARTENAIRE'
    },
    {
      id: 'EQ-CH1-005',
      codeInventaire: 'MOB-AM-2025-05',
      designation: 'Armoires métalliques sécurisées pour archives et dossiers élèves',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 14,
      quantiteDisponible: 7,
      seuilCritique: 10,
      etat: 'MOYEN',
      emplacement: 'Salles et Bureau Directeur',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DIES_MINISTERE',
      remarques: 'Déficit de 7 armoires pour sécuriser les livrets scolaires et registres ANId.'
    },
    {
      id: 'EQ-CH1-006',
      codeInventaire: 'DID-KG-2025-06',
      designation: 'Kits didactiques de géométrie grand format pour tableau (règle, équerre, compas)',
      categorie: 'DIDACTIQUE_SCIENCES',
      unite: 'Kits',
      quantiteRequise: 14,
      quantiteDisponible: 12,
      seuilCritique: 10,
      etat: 'BON',
      emplacement: 'Salles CE1 à CM2',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DIES_MINISTERE'
    },
    {
      id: 'EQ-CH1-007',
      codeInventaire: 'DID-MS-2025-07',
      designation: 'Mallettes de sciences d’observation et découverte du milieu',
      categorie: 'DIDACTIQUE_SCIENCES',
      unite: 'Mallettes',
      quantiteRequise: 6,
      quantiteDisponible: 2,
      seuilCritique: 4,
      etat: 'MOYEN',
      emplacement: 'Salle des maîtres',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DRFM',
      remarques: 'Manque critique de lentilles, tubes et réactifs de base pour la leçon de sciences CM1/CM2.'
    },
    {
      id: 'EQ-CH1-008',
      codeInventaire: 'DID-GT-2025-08',
      designation: 'Globes terrestres politiques et cartes murales du Niger / Afrique',
      categorie: 'DIDACTIQUE_SCIENCES',
      unite: 'Unités',
      quantiteRequise: 14,
      quantiteDisponible: 9,
      seuilCritique: 10,
      etat: 'BON',
      emplacement: 'Salles de classe',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DIES_MINISTERE'
    },
    {
      id: 'EQ-CH1-009',
      codeInventaire: 'NRG-SOL-2025-09',
      designation: 'Système solaire autonome 24V (4 panneaux 280W + onduleur + batterie gel)',
      categorie: 'INFORMATIQUE_SOLAIRE',
      unite: 'Kit complet',
      quantiteRequise: 1,
      quantiteDisponible: 1,
      seuilCritique: 1,
      etat: 'EXCELLENT',
      emplacement: 'Toiture Direction & Salle des Maîtres',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DON_PARTENAIRE',
      remarques: 'Fournit 100% de l’autonomie électrique pour l’éclairage et la recharge des tablettes SIGEA.'
    },
    {
      id: 'EQ-CH1-010',
      codeInventaire: 'INF-TAB-2025-10',
      designation: 'Tablettes numériques durcies pour enseignants et directeurs SIGEA',
      categorie: 'INFORMATIQUE_SOLAIRE',
      unite: 'Unités',
      quantiteRequise: 15,
      quantiteDisponible: 8,
      seuilCritique: 12,
      etat: 'BON',
      emplacement: 'Coffre Direction',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'DIES_MINISTERE',
      remarques: '7 tablettes en attente de déploiement par la DSI/MEN pour les classes de CP et CE1.'
    },
    {
      id: 'EQ-CH1-011',
      codeInventaire: 'SPT-BAL-2025-11',
      designation: 'Ballons de football et de handball pour cours d’EPS et récréation',
      categorie: 'SPORT_EPS',
      unite: 'Ballons',
      quantiteRequise: 12,
      quantiteDisponible: 5,
      seuilCritique: 6,
      etat: 'MOYEN',
      emplacement: 'Magasin EPS',
      dateDernierInventaire: '2025-11-20',
      sourceDotation: 'COGES'
    }
  ],

  'STR-ETAB-LYCEE-KASSEY': [
    {
      id: 'EQ-KAS-001',
      codeInventaire: 'MOB-TB-2025-101',
      designation: 'Tables-bancs lycéens métalliques renforcés',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 620,
      quantiteDisponible: 540,
      seuilCritique: 580,
      etat: 'BON',
      emplacement: 'Bâtiments A, B, C',
      dateDernierInventaire: '2025-11-25',
      sourceDotation: 'DIES_MINISTERE',
      remarques: 'Déficit de 80 tables-bancs sur l’ensemble du second cycle (2nde et 1ère).'
    },
    {
      id: 'EQ-KAS-002',
      codeInventaire: 'LAB-MIC-2025-102',
      designation: 'Microscopes optiques binoculaires avec éclairage miroir et LED',
      categorie: 'DIDACTIQUE_SCIENCES',
      unite: 'Unités',
      quantiteRequise: 24,
      quantiteDisponible: 8,
      seuilCritique: 16,
      etat: 'MOYEN',
      emplacement: 'Laboratoire SVT',
      dateDernierInventaire: '2025-11-25',
      sourceDotation: 'DRFM',
      remarques: 'Stock critique : 1 microscope pour 6 élèves en travaux pratiques de Terminale D.'
    },
    {
      id: 'EQ-KAS-003',
      codeInventaire: 'LAB-CHIM-2025-103',
      designation: 'Verrerie graduée et réactifs de laboratoire de Chimie (Béchers, éprouvettes, burettes)',
      categorie: 'DIDACTIQUE_SCIENCES',
      unite: 'Kits',
      quantiteRequise: 12,
      quantiteDisponible: 5,
      seuilCritique: 8,
      etat: 'MOYEN',
      emplacement: 'Laboratoire Chimie',
      dateDernierInventaire: '2025-11-25',
      sourceDotation: 'DIES_MINISTERE',
      remarques: 'Rupture d’indicateurs colorés et éprouvettes 250ml pour les épreuves du Baccalauréat blanc.'
    },
    {
      id: 'EQ-KAS-004',
      codeInventaire: 'INF-SALLE-2025-104',
      designation: 'Postes d’ordinateurs de bureau reconditionnés pour la salle multimédia',
      categorie: 'INFORMATIQUE_SOLAIRE',
      unite: 'Postes',
      quantiteRequise: 35,
      quantiteDisponible: 20,
      seuilCritique: 25,
      etat: 'BON',
      emplacement: 'Salle Informatique Bloc C',
      dateDernierInventaire: '2025-11-25',
      sourceDotation: 'DON_PARTENAIRE'
    }
  ],

  'STR-ETAB-CEG-GAMKALLEY': [
    {
      id: 'EQ-GAM-001',
      codeInventaire: 'MOB-TB-2025-201',
      designation: 'Tables-bancs collégiens',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 340,
      quantiteDisponible: 280,
      seuilCritique: 310,
      etat: 'BON',
      emplacement: 'Salles 6ème à 3ème',
      dateDernierInventaire: '2025-11-18',
      sourceDotation: 'DIES_MINISTERE',
      remarques: 'Déficit de 60 places assises.'
    },
    {
      id: 'EQ-GAM-002',
      codeInventaire: 'MOB-TAB-2025-202',
      designation: 'Tableaux d’affichage mural en liège pour annonces scolaires',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 12,
      quantiteDisponible: 6,
      seuilCritique: 8,
      etat: 'MOYEN',
      emplacement: 'Couloirs et Salle des professeurs',
      dateDernierInventaire: '2025-11-18',
      sourceDotation: 'COGES'
    }
  ]
};

// 2. PHARMACIE D’URGENCE INITIALE PAR ÉTABLISSEMENT
export const PHARMACIE_INITIALE_PAR_ETAB: Record<string, PharmacieUrgenceItem[]> = {
  'STR-ETAB-EP-CHATEAU1': [
    {
      id: 'MED-CH1-01',
      designation: 'Paracétamol Sirop 125mg/5ml (Flacons pédiatriques)',
      categorie: 'ANALGESIQUE',
      forme: 'Flacon 100 ml',
      quantiteStock: 18,
      unite: 'Flacons',
      seuilAlerteMin: 8,
      datePeremption: '2026-08-30',
      lotNumero: 'PCM-2024-NIG-042',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-CH1-02',
      designation: 'Paracétamol Comprimés 500 mg',
      categorie: 'ANALGESIQUE',
      forme: 'Boîte de 100 comprimés',
      quantiteStock: 6,
      unite: 'Boîtes',
      seuilAlerteMin: 4,
      datePeremption: '2027-01-15',
      lotNumero: 'PCM-500-24B',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-CH1-03',
      designation: 'Bétadine dermique 10% (Antiseptique iodé)',
      categorie: 'ANTISEPTIQUE',
      forme: 'Flacon 250 ml',
      quantiteStock: 3,
      unite: 'Flacons',
      seuilAlerteMin: 5,
      datePeremption: '2026-04-10', // Bientôt périmé
      lotNumero: 'BET-23-908',
      statut: 'ALERTE_REAPPRO'
    },
    {
      id: 'MED-CH1-04',
      designation: 'Compresses de gaze stériles 40x40 cm',
      categorie: 'PANSEMENT',
      forme: 'Boîte de 50 sachets stériles',
      quantiteStock: 8,
      unite: 'Boîtes',
      seuilAlerteMin: 4,
      datePeremption: '2028-05-30',
      lotNumero: 'CMP-2023-77',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-CH1-05',
      designation: 'Bandes extensibles Velpeau 10 cm x 4 m',
      categorie: 'PANSEMENT',
      forme: 'Rouleaux individuels sous plastique',
      quantiteStock: 15,
      unite: 'Rouleaux',
      seuilAlerteMin: 10,
      datePeremption: '2028-12-31',
      lotNumero: 'VLP-2024-02',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-CH1-06',
      designation: 'SRO (Sels de Réhydratation Orale - Formule OMS)',
      categorie: 'DIARRHEE_SRO',
      forme: 'Sachet pour 1 litre d’eau potable',
      quantiteStock: 35,
      unite: 'Sachets',
      seuilAlerteMin: 20,
      datePeremption: '2026-11-20',
      lotNumero: 'SRO-UNICEF-99',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-CH1-07',
      designation: 'Tests de Diagnostic Rapide du Paludisme (TDR Pf/Pan)',
      categorie: 'PALUDISME_TDR',
      forme: 'Boîte de 25 tests avec lancettes stériles',
      quantiteStock: 1, // Rupture critique !
      unite: 'Boîte',
      seuilAlerteMin: 3,
      datePeremption: '2026-07-15',
      lotNumero: 'TDR-MAL-24A',
      statut: 'RUPTURE_CRITIQUE'
    },
    {
      id: 'MED-CH1-08',
      designation: 'Antipaludique CTA Artéméther / Luméfantrine (Pédiatrique)',
      categorie: 'PALUDISME_TDR',
      forme: 'Plaquettes de 6 comprimés dispersibles',
      quantiteStock: 4,
      unite: 'Boîtes',
      seuilAlerteMin: 6,
      datePeremption: '2026-10-30',
      lotNumero: 'ACT-PED-2024',
      statut: 'ALERTE_REAPPRO'
    },
    {
      id: 'MED-CH1-09',
      designation: 'Thermomètre médical infrarouge sans contact frontal',
      categorie: 'INSTRUMENTAL',
      forme: 'Appareil électronique médical avec piles de rechange',
      quantiteStock: 2,
      unite: 'Appareils',
      seuilAlerteMin: 2,
      datePeremption: '2030-01-01',
      lotNumero: 'THM-INF-09',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-CH1-10',
      designation: 'Gants médicaux d’examen en latex poudrés (Taille M)',
      categorie: 'INSTRUMENTAL',
      forme: 'Boîte distributrice de 100 gants',
      quantiteStock: 3,
      unite: 'Boîtes',
      seuilAlerteMin: 2,
      datePeremption: '2027-09-15',
      lotNumero: 'GNT-2024-55',
      statut: 'OPTIMAL'
    }
  ],

  'STR-ETAB-LYCEE-KASSEY': [
    {
      id: 'MED-KAS-01',
      designation: 'Paracétamol Comprimés 1000 mg',
      categorie: 'ANALGESIQUE',
      forme: 'Boîte de 100 comprimés',
      quantiteStock: 12,
      unite: 'Boîtes',
      seuilAlerteMin: 6,
      datePeremption: '2027-02-28',
      lotNumero: 'PCM-1G-24',
      statut: 'OPTIMAL'
    },
    {
      id: 'MED-KAS-02',
      designation: 'Collyre antiseptique pour irritation oculaire / harmattan',
      categorie: 'ANTISEPTIQUE',
      forme: 'Boîtes de 20 dosettes unies',
      quantiteStock: 2,
      unite: 'Boîtes',
      seuilAlerteMin: 5,
      datePeremption: '2026-05-15',
      lotNumero: 'COL-24-HAR',
      statut: 'ALERTE_REAPPRO'
    },
    {
      id: 'MED-KAS-03',
      designation: 'Tensiomètre électronique de bras pour urgences lycéennes',
      categorie: 'INSTRUMENTAL',
      forme: 'Appareil électronique avec brassard adulte',
      quantiteStock: 1,
      unite: 'Appareil',
      seuilAlerteMin: 1,
      datePeremption: '2030-01-01',
      lotNumero: 'TNS-MED-KAS',
      statut: 'OPTIMAL'
    }
  ],

  'STR-ETAB-CEG-GAMKALLEY': [
    {
      id: 'MED-GAM-01',
      designation: 'Trousse complète d’urgence premier secours collège',
      categorie: 'INSTRUMENTAL',
      forme: 'Valise métallique scellée',
      quantiteStock: 2,
      unite: 'Trousses',
      seuilAlerteMin: 2,
      datePeremption: '2027-01-01',
      lotNumero: 'TRS-GAM-01',
      statut: 'OPTIMAL'
    }
  ]
};

// 3. FICHES MÉDICALES ET VACCINALES DES ÉLÈVES
export const ELEVES_SANTE_DATA: FicheMedicaleEleve[] = [
  {
    id: 'MED-EL-001',
    eleveId: 'EL-CM2A-01',
    ine: '19782025000109A',
    nom: 'Abdoulaye',
    prenom: 'Fatima',
    genre: 'F',
    classeNom: 'CM2 Section A',
    dateNaissance: '2014-04-12',
    groupeSanguin: 'O+',
    electrophorese: 'AA',
    allergies: ['Pénicilline (réaction urticaire sévère)'],
    pathologiesChroniques: [],
    acuiteVisuelle: 'NORMALE',
    aptitudeSport: 'APTE',
    visiteAnnuelleRealisee: true,
    dateDerniereVisite: '2025-10-14',
    vaccinations: [
      { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2014-04-14', centreVaccinateur: 'Maternité Centrale Niamey' },
      { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent (DTC-HepB-Hib)', dose: '3 Doses complètes', statut: 'ADMINISTRE', dateAdministration: '2014-08-20', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite (VPO/VPI)', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-09-02', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole (RR)', dose: '2 Doses (9 mois et 15 mois)', statut: 'ADMINISTRE', dateAdministration: '2015-07-10', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune (VAA)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2015-01-18', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-MENA', nomVaccin: 'Méningite A (MenAfriVac)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale Scolaire' },
      { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'ADMINISTRE', dateAdministration: '2024-05-10', centreVaccinateur: 'Santé Scolaire Château 1' },
      { vaccinId: 'V-HPV', nomVaccin: 'Papillomavirus Humain (HPV)', dose: 'Dose 1 / 2', statut: 'A_FAIRE', prochainRappelDate: '2026-03-15' }
    ],
    consultations: [
      {
        id: 'CONS-001',
        date: '2025-11-04',
        heure: '10:15',
        motif: 'Chute dans la cour pendant la récréation avec écorchure au genou droit',
        symptomes: 'Plaie superficielle souillée par le sable, saignement modéré',
        soinsAdministres: 'Lavage antiseptique à l’eau stérile et Bétadine, pansement compressif stérile avec bande Velpeau',
        medicamentsDonnes: 'Paracétamol 500mg (1 comprimé)',
        soignantNom: 'Mme Ousseina Maïga (Référente Santé Établissement)',
        decision: 'RETOUR_CLASSE'
      }
    ]
  },
  {
    id: 'MED-EL-002',
    eleveId: 'EL-CM2A-02',
    ine: '19782025000214B',
    nom: 'Moussa',
    prenom: 'Ibrahim',
    genre: 'M',
    classeNom: 'CM2 Section A',
    dateNaissance: '2013-11-03',
    groupeSanguin: 'A+',
    electrophorese: 'AS',
    allergies: ['Poussière intense de l’harmattan (conjonctivite)'],
    pathologiesChroniques: ['Trait drépanocytaire hétérozygote AS (nécessite bonne hydratation en chaleur)'],
    acuiteVisuelle: 'LUNETTES_REQUISES',
    aptitudeSport: 'APTE',
    visiteAnnuelleRealisee: true,
    dateDerniereVisite: '2025-10-14',
    vaccinations: [
      { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2013-11-05', centreVaccinateur: 'CSI Gamkallé' },
      { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent (DTC-HepB-Hib)', dose: '3 Doses complètes', statut: 'ADMINISTRE', dateAdministration: '2014-03-12', centreVaccinateur: 'CSI Gamkallé' },
      { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite (VPO/VPI)', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-04-10', centreVaccinateur: 'CSI Gamkallé' },
      { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole (RR)', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-12-10', centreVaccinateur: 'CSI Gamkallé' },
      { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune (VAA)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2014-08-15', centreVaccinateur: 'CSI Gamkallé' },
      { vaccinId: 'V-MENA', nomVaccin: 'Méningite A (MenAfriVac)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale Scolaire' },
      { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'RETARD_CRITIQUE', prochainRappelDate: '2025-01-01' }
    ],
    consultations: [
      {
        id: 'CONS-002',
        date: '2025-10-22',
        heure: '14:30',
        motif: 'Céphalées et hyperthermie fébrile (38.8°C)',
        symptomes: 'Frissons, courbatures, yeux rouges',
        soinsAdministres: 'Test TDR Paludisme réalisé (Négatif), réhydratation par SRO frais',
        medicamentsDonnes: 'Paracétamol 500mg, repos surveillé',
        soignantNom: 'Mme Ousseina Maïga',
        decision: 'REPOS_INFIRMERIE'
      }
    ]
  },
  {
    id: 'MED-EL-003',
    eleveId: 'EL-CM2A-03',
    ine: '19782025000325C',
    nom: 'Saley',
    prenom: 'Aïchatou',
    genre: 'F',
    classeNom: 'CM2 Section A',
    dateNaissance: '2014-08-25',
    groupeSanguin: 'B+',
    electrophorese: 'AA',
    allergies: [],
    pathologiesChroniques: [],
    acuiteVisuelle: 'NORMALE',
    aptitudeSport: 'APTE',
    visiteAnnuelleRealisee: true,
    dateDerniereVisite: '2025-10-15',
    vaccinations: [
      { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2014-08-27', centreVaccinateur: 'Maternité Yantala' },
      { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-12-20', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2015-01-15', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2015-10-02', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2015-05-18', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale' },
      { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'ADMINISTRE', dateAdministration: '2024-09-12', centreVaccinateur: 'Santé Scolaire' },
      { vaccinId: 'V-HPV', nomVaccin: 'Papillomavirus Humain (HPV)', dose: 'Dose 1 / 2', statut: 'ADMINISTRE', dateAdministration: '2025-10-15', centreVaccinateur: 'Campagne Scolaire HPV' }
    ],
    consultations: []
  },
  {
    id: 'MED-EL-004',
    eleveId: 'EL-CM2A-04',
    ine: '19782025000431D',
    nom: 'Hassane',
    prenom: 'Mahamadou',
    genre: 'M',
    classeNom: 'CM2 Section A',
    dateNaissance: '2013-09-19',
    groupeSanguin: 'O-',
    electrophorese: 'AA',
    allergies: ['Arachides', 'Piqûre de guêpe'],
    pathologiesChroniques: ['Asthme d’effort léger (inhalateur Ventoline disponible dans la trousse de classe)'],
    acuiteVisuelle: 'NORMALE',
    aptitudeSport: 'DISPENSE_TEMPORAIRE',
    visiteAnnuelleRealisee: true,
    dateDerniereVisite: '2025-10-15',
    vaccinations: [
      { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2013-09-22', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-01-20', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-02-15', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-11-02', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2014-06-18', centreVaccinateur: 'CSI Château d’Eau' },
      { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale' },
      { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'ADMINISTRE', dateAdministration: '2024-04-11', centreVaccinateur: 'Santé Scolaire' }
    ],
    consultations: [
      {
        id: 'CONS-003',
        date: '2025-11-12',
        heure: '11:00',
        motif: 'Gêne respiratoire après épreuve de course d’endurance EPS',
        symptomes: 'Dyspnée sifflante légère, fréquence respiratoire augmentée',
        soinsAdministres: 'Mise au repos assis au calme dans l’infirmerie, 2 bouffées de Salbutamol (Ventoline) sous contrôle de la maîtresse',
        medicamentsDonnes: 'Salbutamol 100 µg',
        soignantNom: 'Mme Ousseina Maïga',
        decision: 'REPOS_INFIRMERIE'
      }
    ]
  }
];

// 4. CAMPAGNES DE VACCINATION
export const CAMPAGNES_VACCINATION: CampagneVaccinationItem[] = [
  {
    id: 'CAMP-2026-01',
    nomCampagne: 'Campagne Nationale de Rattrapage Vaccinal Scolaire (PEV)',
    cible: 'Élèves de 6 à 14 ans (Rappels Tétanos, Polio, Vitamine A)',
    dateDebut: '2026-02-15',
    dateFin: '2026-02-28',
    statut: 'PLANIFIEE',
    partenaireAppui: 'Ministère de la Santé Publique / OMS / UNICEF'
  },
  {
    id: 'CAMP-2025-02',
    nomCampagne: 'Campagne d’Immunisation contre le Papillomavirus (HPV)',
    cible: 'Jeunes filles de 9 à 14 ans (Classes CM1, CM2, 6ème, 5ème)',
    dateDebut: '2025-10-10',
    dateFin: '2025-10-25',
    statut: 'TERMINEE',
    partenaireAppui: 'GAVI Alliance & Ministère de la Santé'
  },
  {
    id: 'CAMP-2025-03',
    nomCampagne: 'Déparasitage de Masse & Supplémentation Vitamine A',
    cible: '100% des élèves du primaire',
    dateDebut: '2025-11-03',
    dateFin: '2025-11-07',
    statut: 'TERMINEE',
    partenaireAppui: 'Programme National de Nutrition & PAM'
  }
];

// 5. REGROUPEMENT INITIAL PAR ÉTABLISSEMENT
export const ELEVES_INITIAL_PAR_ETAB: Record<string, FicheMedicaleEleve[]> = {
  'STR-ETAB-EP-CHATEAU1': ELEVES_SANTE_DATA,

  'STR-ETAB-LYCEE-KASSEY': [
    {
      id: 'MED-KAS-EL-01',
      eleveId: 'EL-TD1-01',
      ine: '19782025000511E',
      nom: 'Oumarou',
      prenom: 'Seydou',
      genre: 'M',
      classeNom: 'Terminale D1',
      dateNaissance: '2007-06-18',
      groupeSanguin: 'B+',
      electrophorese: 'AA',
      allergies: ['Pollen de neem en floraison'],
      pathologiesChroniques: ['Asthme d’effort modéré (Puffer Salbutamol requis)'],
      acuiteVisuelle: 'LUNETTES_REQUISES',
      aptitudeSport: 'APTE',
      visiteAnnuelleRealisee: true,
      dateDerniereVisite: '2025-10-18',
      antecedentsMedicaux: ['Fracture clavicule droite en 2021 guérie sans séquelle'],
      personneAContacterNom: 'M. Oumarou Salifou (Père)',
      personneAContacterTel: '+227 96 11 22 33',
      vaccinations: [
        { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2007-06-20', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2007-10-15', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2007-11-20', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2008-04-10', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2008-05-12', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne MenAfriVac' },
        { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 15 ans', statut: 'ADMINISTRE', dateAdministration: '2022-09-15', centreVaccinateur: 'Lycée Kassey Infirmerie' }
      ],
      consultations: [
        {
          id: 'CONS-KAS-01',
          date: '2025-11-10',
          heure: '09:20',
          motif: 'Crise de toux spastique en cours de sciences physiques',
          symptomes: 'Sifflement bronchique expiratoire léger, fréquence resp 22/min',
          soinsAdministres: 'Inhalation de 2 bouffées de Salbutamol sous surveillance, repos 20 min',
          medicamentsDonnes: 'Ventoline 100µg (2 bouffées)',
          soignantNom: 'Dr. Djibo (Médecin Major CSI Poudrière)',
          decision: 'RETOUR_CLASSE'
        }
      ]
    },
    {
      id: 'MED-KAS-EL-02',
      eleveId: 'EL-2C-02',
      ine: '19782025000622F',
      nom: 'Boubacar',
      prenom: 'Halima',
      genre: 'F',
      classeNom: '2nde C',
      dateNaissance: '2009-02-14',
      groupeSanguin: 'AB+',
      electrophorese: 'AA',
      allergies: ['Sulfamides (allergie documentée)'],
      pathologiesChroniques: [],
      acuiteVisuelle: 'NORMALE',
      aptitudeSport: 'APTE',
      visiteAnnuelleRealisee: true,
      dateDerniereVisite: '2025-10-18',
      antecedentsMedicaux: ['Appendicectomie en 2023'],
      personneAContacterNom: 'Mme Boubacar Hadiza (Mère)',
      personneAContacterTel: '+227 90 44 55 66',
      vaccinations: [
        { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2009-02-16', centreVaccinateur: 'Maternité Issaka Gazoby' },
        { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2009-06-20', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2009-07-25', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2009-12-10', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2010-01-15', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale' },
        { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 15 ans', statut: 'ADMINISTRE', dateAdministration: '2024-03-20', centreVaccinateur: 'Infirmerie Lycée' },
        { vaccinId: 'V-HPV', nomVaccin: 'Papillomavirus Humain (HPV)', dose: '2 Doses complètes', statut: 'ADMINISTRE', dateAdministration: '2023-11-12', centreVaccinateur: 'Campagne Scolaire HPV' }
      ],
      consultations: []
    },
    {
      id: 'MED-KAS-EL-03',
      eleveId: 'EL-1A-03',
      ine: '19782025000733G',
      nom: 'Garba',
      prenom: 'Souleymane',
      genre: 'M',
      classeNom: '1ère A',
      dateNaissance: '2008-09-05',
      groupeSanguin: 'O+',
      electrophorese: 'AS',
      allergies: [],
      pathologiesChroniques: ['Trait drépanocytaire hétérozygote AS'],
      acuiteVisuelle: 'DEFICIT_MODERE',
      aptitudeSport: 'APTE',
      visiteAnnuelleRealisee: true,
      dateDerniereVisite: '2025-10-19',
      antecedentsMedicaux: [],
      personneAContacterNom: 'M. Garba Abdou (Tuteur)',
      personneAContacterTel: '+227 94 77 88 99',
      vaccinations: [
        { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2008-09-08', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2009-01-10', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2009-02-15', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2009-08-20', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2009-09-10', centreVaccinateur: 'CSI Poudrière' },
        { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale' },
        { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 15 ans', statut: 'RETARD_CRITIQUE', prochainRappelDate: '2024-09-01' }
      ],
      consultations: []
    }
  ],

  'STR-ETAB-CEG-GAMKALLEY': [
    {
      id: 'MED-GAM-EL-01',
      eleveId: 'EL-3B-01',
      ine: '19782025000844H',
      nom: 'Amadou',
      prenom: 'Zeinabou',
      genre: 'F',
      classeNom: '3ème B',
      dateNaissance: '2010-12-01',
      groupeSanguin: 'A-',
      electrophorese: 'AA',
      allergies: ['Acariens / Poussière sableuse'],
      pathologiesChroniques: [],
      acuiteVisuelle: 'NORMALE',
      aptitudeSport: 'APTE',
      visiteAnnuelleRealisee: true,
      dateDerniereVisite: '2025-10-16',
      antecedentsMedicaux: [],
      personneAContacterNom: 'Mme Amadou Balkissa (Mère)',
      personneAContacterTel: '+227 97 12 34 56',
      vaccinations: [
        { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2010-12-03', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2011-04-10', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2011-05-15', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2011-10-20', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2011-09-05', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne MenAfriVac' },
        { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'ADMINISTRE', dateAdministration: '2021-03-10', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-HPV', nomVaccin: 'Papillomavirus Humain (HPV)', dose: 'Dose 1 / 2', statut: 'ADMINISTRE', dateAdministration: '2024-10-14', centreVaccinateur: 'Campagne Scolaire HPV' }
      ],
      consultations: []
    },
    {
      id: 'MED-GAM-EL-02',
      eleveId: 'EL-6C-02',
      ine: '19782025000955I',
      nom: 'Harouna',
      prenom: 'Issoufou',
      genre: 'M',
      classeNom: '6ème C',
      dateNaissance: '2013-05-20',
      groupeSanguin: 'O+',
      electrophorese: 'AA',
      allergies: [],
      pathologiesChroniques: [],
      acuiteVisuelle: 'LUNETTES_REQUISES',
      aptitudeSport: 'APTE',
      visiteAnnuelleRealisee: true,
      dateDerniereVisite: '2025-10-16',
      antecedentsMedicaux: [],
      personneAContacterNom: 'M. Harouna Moussa (Père)',
      personneAContacterTel: '+227 92 65 43 21',
      vaccinations: [
        { vaccinId: 'V-BCG', nomVaccin: 'BCG (Tuberculose)', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2013-05-22', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-PENTA', nomVaccin: 'Pentavalent', dose: '3 Doses', statut: 'ADMINISTRE', dateAdministration: '2013-09-18', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-POLIO', nomVaccin: 'Poliomyélite', dose: '4 Doses', statut: 'ADMINISTRE', dateAdministration: '2013-10-25', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-RR', nomVaccin: 'Rougeole - Rubéole', dose: '2 Doses', statut: 'ADMINISTRE', dateAdministration: '2014-04-12', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-VAA', nomVaccin: 'Fièvre Jaune', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2014-02-10', centreVaccinateur: 'CSI Gamkallé' },
        { vaccinId: 'V-MENA', nomVaccin: 'Méningite A', dose: 'Dose unique', statut: 'ADMINISTRE', dateAdministration: '2016-12-05', centreVaccinateur: 'Campagne Nationale' },
        { vaccinId: 'V-VAT', nomVaccin: 'Tétanos (Rappel VAT)', dose: 'Rappel 10 ans', statut: 'ADMINISTRE', dateAdministration: '2023-11-05', centreVaccinateur: 'CSI Gamkallé' }
      ],
      consultations: []
    }
  ]
};
