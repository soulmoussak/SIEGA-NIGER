// Données de Gestion de la Nutrition Scolaire et Approvisionnement des Cantines (PAM / DIES / MEN)
// Référence : Cadre Stratégique National de l'Alimentation Scolaire intégrée liée à la production locale (HCNLS / MEN / PAM)

export interface CantineEtablissement {
  id: string;
  codeCantine: string;
  etablissementId: string;
  etablissementNom: string;
  region: string;
  departement: string;
  commune: string;
  typeZone: 'RURALE_VULNERABLE' | 'PASTORALE' | 'ZONE_CONFLIT_PDI' | 'PERIURBAINE';
  effectifRationnaires: number;
  garcons: number;
  filles: number;
  statutFonctionnement: 'ACTIVE_PLEIN_REGIME' | 'STOCK_CRITIQUE' | 'RUPTURE_IMMINENTE' | 'SUSPENDUE';
  joursAlimentationParSemaine: number;
  stockJoursRestants: number;
  modeApprovisionnement: 'CIRCUIT_COURT_COMMUNAL' | 'CONVOI_PAM_DIES' | 'COGES_COMMUNAUTAIRE';
  cooperativePartenaire?: string;
  responsableCantineNom: string;
  telephoneResponsable: string;
  sourceEnergie: 'BOIS_ECONOMIQUE' | 'GAZ_BUTANE' | 'FOUR_SOLAIRE';
  dateDerniereLivraison: string;
}

export interface StockAlimentaireItem {
  id: string;
  cantineId: string;
  denree: 'MIL_LOCAL' | 'NIEBE' | 'RIZ_LOCAL' | 'HUILE_FORTIFIEE_VITA' | 'SEL_IODE_BILMA' | 'FARINE_CSB_PLUS' | 'SORGHO';
  nomCommercial: string;
  categorie: 'CEREALES' | 'LEGUMINEUSES' | 'LIPIDES' | 'MICRONUTRIMENTS' | 'FARINES_ENRICHIES';
  quantiteEnStockKg: number;
  seuilAlerteKg: number;
  consommationJournaliereKg: number;
  datePeremptionDLC: string;
  lotNumero: string;
  origineProduction: string; // Ex: Coopérative Maraîchère de Mayahi
  etatConformite: 'CONFORME' | 'A_SURVEILLER' | 'EXPIRE';
}

export interface MenuScolaireJour {
  jour: string;
  nomPlat: string;
  ingredients: { denree: string; quantiteGrammes: number }[];
  apportCaloriqueKcal: number;
  proteinesGrammes: number;
  lipidesGrammes: number;
  glucidesGrammes: number;
  micronutrimentsCles: string[];
}

export interface ConvoiLivraisonPAM {
  id: string;
  codeBordereau: string;
  transporteur: string;
  immatriculationVehicule: string;
  chauffeurNom: string;
  dateDepart: string;
  dateArriveePrevue: string;
  regionsDesservies: string[];
  tonnageTotalTonnes: number;
  statutConvoi: 'CHARGE_MAGASIN' | 'EN_ROUTE' | 'LIVRE_CONFORME' | 'INCIDENT_PISTE';
  escorteSecurite: boolean;
}

// Données initiales des cantines scolaires
export const CANTINES_ETABLISSEMENTS_INITIAL: CantineEtablissement[] = [
  {
    id: 'CANT-001',
    codeCantine: 'CANT-TIL-014',
    etablissementId: 'ETAB-001',
    etablissementNom: 'École Primaire Villageoise de Dantchandou',
    region: 'Tillabéri',
    departement: 'Kollo',
    commune: 'Dantchandou',
    typeZone: 'RURALE_VULNERABLE',
    effectifRationnaires: 342,
    garcons: 160,
    filles: 182,
    statutFonctionnement: 'ACTIVE_PLEIN_REGIME',
    joursAlimentationParSemaine: 5,
    stockJoursRestants: 38,
    modeApprovisionnement: 'CIRCUIT_COURT_COMMUNAL',
    cooperativePartenaire: 'Union des Producteurs Maraîchers de Kollo',
    responsableCantineNom: 'Mariama Seydou (Animatrice Cantine COGES)',
    telephoneResponsable: '+227 96 45 78 12',
    sourceEnergie: 'BOIS_ECONOMIQUE',
    dateDerniereLivraison: '2026-03-12'
  },
  {
    id: 'CANT-002',
    codeCantine: 'CANT-MAR-082',
    etablissementId: 'ETAB-002',
    etablissementNom: 'Complexe Scolaire Sabon Gari',
    region: 'Maradi',
    departement: 'Madarounfa',
    commune: 'Dan Issa',
    typeZone: 'RURALE_VULNERABLE',
    effectifRationnaires: 485,
    garcons: 235,
    filles: 250,
    statutFonctionnement: 'ACTIVE_PLEIN_REGIME',
    joursAlimentationParSemaine: 5,
    stockJoursRestants: 45,
    modeApprovisionnement: 'CIRCUIT_COURT_COMMUNAL',
    cooperativePartenaire: 'Coopérative Céréalière Alheri de Madarounfa',
    responsableCantineNom: 'Aïssata Dan Bouzou',
    telephoneResponsable: '+227 90 22 33 44',
    sourceEnergie: 'GAZ_BUTANE',
    dateDerniereLivraison: '2026-03-20'
  },
  {
    id: 'CANT-003',
    codeCantine: 'CANT-DIF-009',
    etablissementId: 'ETAB-003',
    etablissementNom: 'École d\'Urgence et d\'Intégration de N\'Guigmi',
    region: 'Diffa',
    departement: 'N\'Guigmi',
    commune: 'N\'Guigmi',
    typeZone: 'ZONE_CONFLIT_PDI',
    effectifRationnaires: 520,
    garcons: 255,
    filles: 265,
    statutFonctionnement: 'STOCK_CRITIQUE',
    joursAlimentationParSemaine: 5,
    stockJoursRestants: 9,
    modeApprovisionnement: 'CONVOI_PAM_DIES',
    cooperativePartenaire: 'Programme Conjoint PAM / DIES',
    responsableCantineNom: 'Boulama Abba Kaka',
    telephoneResponsable: '+227 94 88 77 66',
    sourceEnergie: 'BOIS_ECONOMIQUE',
    dateDerniereLivraison: '2026-02-15'
  },
  {
    id: 'CANT-004',
    codeCantine: 'CANT-TAH-045',
    etablissementId: 'ETAB-004',
    etablissementNom: 'École Primaire Pastorale de Tchin-Tabaraden',
    region: 'Tahoua',
    departement: 'Tchin-Tabaraden',
    commune: 'Tchin-Tabaraden',
    typeZone: 'PASTORALE',
    effectifRationnaires: 290,
    garcons: 152,
    filles: 138,
    statutFonctionnement: 'ACTIVE_PLEIN_REGIME',
    joursAlimentationParSemaine: 5,
    stockJoursRestants: 26,
    modeApprovisionnement: 'CONVOI_PAM_DIES',
    cooperativePartenaire: 'Magasin Régional DIES Tahoua',
    responsableCantineNom: 'Fatimata Wallet Mohamed',
    telephoneResponsable: '+227 97 11 22 33',
    sourceEnergie: 'FOUR_SOLAIRE',
    dateDerniereLivraison: '2026-03-05'
  }
];

// Stocks alimentaires initiaux
export const STOCKS_ALIMENTAIRES_INITIAL: StockAlimentaireItem[] = [
  {
    id: 'STK-001',
    cantineId: 'CANT-001',
    denree: 'MIL_LOCAL',
    nomCommercial: 'Mil Souna local 1er choix (Sacs 100 kg)',
    categorie: 'CEREALES',
    quantiteEnStockKg: 2800,
    seuilAlerteKg: 800,
    consommationJournaliereKg: 51.3,
    datePeremptionDLC: '2026-12-31',
    lotNumero: 'LOT-MIL-2025-KL09',
    origineProduction: 'Coopérative Agricole de Karma / Kollo',
    etatConformite: 'CONFORME'
  },
  {
    id: 'STK-002',
    cantineId: 'CANT-001',
    denree: 'NIEBE',
    nomCommercial: 'Niébé blanc du Niger (Haricot local)',
    categorie: 'LEGUMINEUSES',
    quantiteEnStockKg: 1450,
    seuilAlerteKg: 400,
    consommationJournaliereKg: 25.6,
    datePeremptionDLC: '2026-11-30',
    lotNumero: 'LOT-NIE-2025-KL02',
    origineProduction: 'Groupement Féminin de Dantchandou',
    etatConformite: 'CONFORME'
  },
  {
    id: 'STK-003',
    cantineId: 'CANT-001',
    denree: 'HUILE_FORTIFIEE_VITA',
    nomCommercial: 'Huile végétale raffinée enrichie Vitamine A',
    categorie: 'LIPIDES',
    quantiteEnStockKg: 380,
    seuilAlerteKg: 100,
    consommationJournaliereKg: 6.8,
    datePeremptionDLC: '2027-04-15',
    lotNumero: 'LOT-HUI-2025-PAM04',
    origineProduction: 'Usine Oléagineuse Maradi / Dotation PAM',
    etatConformite: 'CONFORME'
  },
  {
    id: 'STK-004',
    cantineId: 'CANT-001',
    denree: 'SEL_IODE_BILMA',
    nomCommercial: 'Sel gemme iodé naturel de Bilma',
    categorie: 'MICRONUTRIMENTS',
    quantiteEnStockKg: 110,
    seuilAlerteKg: 25,
    consommationJournaliereKg: 1.7,
    datePeremptionDLC: '2028-01-01',
    lotNumero: 'LOT-SEL-2025-AG01',
    origineProduction: 'Salines traditionnelles de Bilma (Agadez)',
    etatConformite: 'CONFORME'
  },
  {
    id: 'STK-005',
    cantineId: 'CANT-001',
    denree: 'FARINE_CSB_PLUS',
    nomCommercial: 'Super Céréale CSB+ Enrichie (Maïs-Soja fortifié)',
    categorie: 'FARINES_ENRICHIES',
    quantiteEnStockKg: 520,
    seuilAlerteKg: 150,
    consommationJournaliereKg: 10.2,
    datePeremptionDLC: '2026-09-30',
    lotNumero: 'LOT-CSB-2025-WFP12',
    origineProduction: 'Don PAM / HCR pour la nutrition infantile',
    etatConformite: 'CONFORME'
  },
  // Stocks critiques pour l'école de Diffa
  {
    id: 'STK-006',
    cantineId: 'CANT-003',
    denree: 'MIL_LOCAL',
    nomCommercial: 'Mil local de Diffa (Sacs 100 kg)',
    categorie: 'CEREALES',
    quantiteEnStockKg: 650,
    seuilAlerteKg: 1200,
    consommationJournaliereKg: 78.0,
    datePeremptionDLC: '2026-10-31',
    lotNumero: 'LOT-MIL-2025-DF03',
    origineProduction: 'Entrepôt PAM Diffa',
    etatConformite: 'A_SURVEILLER'
  },
  {
    id: 'STK-007',
    cantineId: 'CANT-003',
    denree: 'NIEBE',
    nomCommercial: 'Niébé blanc sahélien',
    categorie: 'LEGUMINEUSES',
    quantiteEnStockKg: 220,
    seuilAlerteKg: 600,
    consommationJournaliereKg: 39.0,
    datePeremptionDLC: '2026-08-31',
    lotNumero: 'LOT-NIE-2025-DF01',
    origineProduction: 'Entrepôt PAM Diffa',
    etatConformite: 'A_SURVEILLER'
  }
];

// Menu scolaire hebdomadaire type sahélien conforme aux standards PAM (750 Kcal/jour)
export const MENU_HEBDOMADAIRE_SAHELIEN: MenuScolaireJour[] = [
  {
    jour: 'Lundi',
    nomPlat: 'Boule de Mil & Sauce Gombo au Poisson Séché du Fleuve',
    ingredients: [
      { denree: 'Farine de Mil local', quantiteGrammes: 150 },
      { denree: 'Gombo frais / séché', quantiteGrammes: 40 },
      { denree: 'Poisson séché fumé', quantiteGrammes: 25 },
      { denree: 'Huile végétale fortifiée', quantiteGrammes: 20 },
      { denree: 'Sel iodé', quantiteGrammes: 5 }
    ],
    apportCaloriqueKcal: 765,
    proteinesGrammes: 24.5,
    lipidesGrammes: 22.0,
    glucidesGrammes: 118.0,
    micronutrimentsCles: ['Vitamine A', 'Fer', 'Iode', 'Calcium']
  },
  {
    jour: 'Mardi',
    nomPlat: 'Plat de Niébé aux Condiments Sahéliens & Huile Enrichie',
    ingredients: [
      { denree: 'Niébé local', quantiteGrammes: 140 },
      { denree: 'Oignons & tomates locales', quantiteGrammes: 35 },
      { denree: 'Huile végétale fortifiée', quantiteGrammes: 22 },
      { denree: 'Sel iodé de Bilma', quantiteGrammes: 5 }
    ],
    apportCaloriqueKcal: 740,
    proteinesGrammes: 31.2,
    lipidesGrammes: 23.5,
    glucidesGrammes: 98.4,
    micronutrimentsCles: ['Protéines végétales', 'Fer folique', 'Zinc', 'Fibres']
  },
  {
    jour: 'Mercredi',
    nomPlat: 'Bouillie Enrichie CSB+ & Galettes de Céréales',
    ingredients: [
      { denree: 'Farine composée CSB+ PAM', quantiteGrammes: 110 },
      { denree: 'Sucre de canne local', quantiteGrammes: 20 },
      { denree: 'Arachides pilées locales', quantiteGrammes: 30 },
      { denree: 'Lait caillé pasteurisé', quantiteGrammes: 50 }
    ],
    apportCaloriqueKcal: 780,
    proteinesGrammes: 28.0,
    lipidesGrammes: 26.5,
    glucidesGrammes: 105.0,
    micronutrimentsCles: ['Vitamine C', 'Vitamine B12', 'Magnésium', 'Zinc']
  },
  {
    jour: 'Jeudi',
    nomPlat: 'Riz Local au Haricot (Wassa-Wassa / Niébé) & Sauce Oignon',
    ingredients: [
      { denree: 'Riz blanc local du fleuve', quantiteGrammes: 130 },
      { denree: 'Niébé précuit', quantiteGrammes: 60 },
      { denree: 'Huile fortifiée', quantiteGrammes: 20 },
      { denree: 'Sel iodé', quantiteGrammes: 5 }
    ],
    apportCaloriqueKcal: 755,
    proteinesGrammes: 22.8,
    lipidesGrammes: 21.0,
    glucidesGrammes: 116.5,
    micronutrimentsCles: ['Complexe Vitamine B', 'Glucides lents', 'Iode']
  },
  {
    jour: 'Vendredi',
    nomPlat: 'Pâte de Sorgho & Sauce Feuilles de Moringa (Kopto) aux Épices',
    ingredients: [
      { denree: 'Farine de Sorgho rouge', quantiteGrammes: 140 },
      { denree: 'Feuilles fraîches de Moringa (Kopto)', quantiteGrammes: 50 },
      { denree: 'Pâte d\'arachide locale', quantiteGrammes: 30 },
      { denree: 'Huile végétale fortifiée', quantiteGrammes: 18 },
      { denree: 'Sel iodé', quantiteGrammes: 5 }
    ],
    apportCaloriqueKcal: 795,
    proteinesGrammes: 27.4,
    lipidesGrammes: 28.2,
    glucidesGrammes: 104.0,
    micronutrimentsCles: ['Vitamine A forte', 'Vitamine C', 'Fer hautement assimilable', 'Antioxydants']
  }
];

// Convois d'approvisionnement logistique PAM / DIES
export const CONVOIS_LOGISTIQUE_INITIAL: ConvoiLivraisonPAM[] = [
  {
    id: 'CNV-2026-088',
    codeBordereau: 'BL-PAM-DIES-2026-088',
    transporteur: 'Coopérative des Transporteurs Sahéliens (CTS)',
    immatriculationVehicule: 'RN-4482-B',
    chauffeurNom: 'Maman Sani Harouna',
    dateDepart: '2026-04-01',
    dateArriveePrevue: '2026-04-06',
    regionsDesservies: ['Diffa', 'N\'Guigmi', 'Maine-Soroa'],
    tonnageTotalTonnes: 32.5,
    statutConvoi: 'EN_ROUTE',
    escorteSecurite: true
  },
  {
    id: 'CNV-2026-089',
    codeBordereau: 'BL-PAM-DIES-2026-089',
    transporteur: 'Société Logistique Nationale (SLN Niamey)',
    immatriculationVehicule: 'RN-9102-C',
    chauffeurNom: 'Abdourahamane Kane',
    dateDepart: '2026-03-25',
    dateArriveePrevue: '2026-03-28',
    regionsDesservies: ['Tillabéri', 'Kollo', 'Say'],
    tonnageTotalTonnes: 24.0,
    statutConvoi: 'LIVRE_CONFORME',
    escorteSecurite: false
  }
];
