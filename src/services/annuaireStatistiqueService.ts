/**
 * SIGEA-MEN Niger - Service du Référentiel de l'Annuaire Statistique National
 * Modélisation exhaustive des données de l'Annuaire Officiel des Statistiques de l'Éducation de Base et de l'Alphabétisation
 * Direction des Statistiques (DS) & Direction des Études et de la Programmation (DEP)
 * Conforme aux normes UNESCO-ISU, UNICEF et RGPH 2012
 */

export interface FinancementEducation {
  annee: string;
  budgetGeneralMilliards: number;
  budgetMenMilliards: number;
  partBudgetMenPct: number;
}

export interface IndicateurPrescolaire {
  annee: string;
  effectifsTotal: { garcons: number; filles: number; total: number };
  effectifsRural: { garcons: number; filles: number; total: number };
  effectifsCommunautaire: { garcons: number; filles: number; total: number };
  effectifsPrive: { garcons: number; filles: number; total: number };
  tbsPct: { garcons: number; filles: number; total: number };
  etablissements: { total: number; rural: number; communautaire: number; prive: number };
  salles: { total: number; rural: number; communautaire: number; prive: number };
  equipements: { latrinesFonctionnelles: number; pemEauPotable: number; electricite: number };
  enseignants: { total: number; femmesPct: number; inspecteurs: number };
}

export interface RegionIndicateursPrimaire {
  region: string;
  tbaCi: { total: number; garcons: number; filles: number; indicePariteFG: number; indiceRegional: number };
  tbs: { total: number; garcons: number; filles: number; indicePariteFG: number; indiceRegional: number };
  tap: { total: number; garcons: number; filles: number; indicePariteFG: number; indiceRegional: number };
  cfepdReussitePct: { total: number; filles: number };
}

export interface RecensementEcolesInspection {
  region: string;
  inspection: string;
  zone: 'Urbaine' | 'Rurale';
  ecoles: number;
  sallesUtilisees: number;
  maitresChargesCours: number;
  eleves: number;
  ratioElevesMaitre: number;
  publicEcoles: number;
  priveEcoles: number;
  communautaireEcoles: number;
  fillesPct: number;
}

export interface CgdesStatistiques {
  region: string;
  bilansValides: number;
  cgdesConstruitClasses: number;
  classesPaillotesConstruites: number;
  coursRattrapageHeures: number;
  tutoratNuitHeures: number;
  fondsMobilisesCgdesFcfa: number;
  contributionMairiesFcfa: number;
}

export interface AlphabetisationStatistiques {
  campagne: string;
  apprenantsDebut: { hommes: number; femmes: number; total: number };
  apprenantsFin: { hommes: number; femmes: number; total: number };
  frequentationPct: { hommes: number; femmes: number; total: number };
  alphabetisesTestFinal: { hommes: number; femmes: number; total: number };
  reussitePct: { hommes: number; femmes: number; total: number };
  centresTotal: number;
  centresRural: number;
  centresUrbain: number;
  centresFinancementPtf: number;
  centresFinancementEtat: number;
  bibliothequesVillageoises: number;
  pressesVillageoises: number;
  alphabetiseurs: { total: number; femmes: number; femmesPct: number };
}

export interface EcolesNormalesStatistiques {
  annee: string;
  elevesMaitresTotal: number;
  femmes: number;
  femmesPct: number;
  instituteurs: number;
  instituteursAdjoints: number;
  sectionSpeciale: number;
  partPrivePct: number;
  etablissements: number;
  salles: number;
  ratioElevesSalle: number;
  encadreurs: number;
}

export class AnnuaireStatistiqueService {
  // 1. Données de Financement (Tableau 1 de l'Annuaire officiel)
  public static getFinancementHistorique(): FinancementEducation[] {
    return [
      { annee: '2011', budgetGeneralMilliards: 1006.70, budgetMenMilliards: 103.20, partBudgetMenPct: 10.30 },
      { annee: '2012', budgetGeneralMilliards: 1262.80, budgetMenMilliards: 113.05, partBudgetMenPct: 9.00 },
      { annee: '2013', budgetGeneralMilliards: 1450.03, budgetMenMilliards: 140.80, partBudgetMenPct: 9.70 },
      { annee: '2014', budgetGeneralMilliards: 1676.90, budgetMenMilliards: 166.70, partBudgetMenPct: 9.90 }
    ];
  }

  // 2. Données de l'Enseignement Préscolaire (Tableaux 2 à 5)
  public static getPrescolaireDonnees(): IndicateurPrescolaire[] {
    return [
      {
        annee: '2010-2011',
        effectifsTotal: { garcons: 47580, filles: 48442, total: 96022 },
        effectifsRural: { garcons: 18027, filles: 18381, total: 36408 },
        effectifsCommunautaire: { garcons: 10991, filles: 11710, total: 22701 },
        effectifsPrive: { garcons: 6955, filles: 7012, total: 13967 },
        tbsPct: { garcons: 5.6, filles: 5.7, total: 5.7 },
        etablissements: { total: 1283, rural: 683, communautaire: 446, prive: 160 },
        salles: { total: 2332, rural: 857, communautaire: 529, prive: 355 },
        equipements: { latrinesFonctionnelles: 385, pemEauPotable: 423, electricite: 181 },
        enseignants: { total: 3410, femmesPct: 88.5, inspecteurs: 42 }
      },
      {
        annee: '2011-2012',
        effectifsTotal: { garcons: 54909, filles: 55266, total: 110175 },
        effectifsRural: { garcons: 21170, filles: 21221, total: 42391 },
        effectifsCommunautaire: { garcons: 12850, filles: 12974, total: 25824 },
        effectifsPrive: { garcons: 7038, filles: 6942, total: 13980 },
        tbsPct: { garcons: 6.4, filles: 6.3, total: 6.3 },
        etablissements: { total: 1500, rural: 800, communautaire: 547, prive: 154 },
        salles: { total: 2528, rural: 970, communautaire: 627, prive: 328 },
        equipements: { latrinesFonctionnelles: 457, pemEauPotable: 532, electricite: 203 },
        enseignants: { total: 3890, femmesPct: 89.0, inspecteurs: 48 }
      },
      {
        annee: '2012-2013',
        effectifsTotal: { garcons: 65952, filles: 67035, total: 132987 },
        effectifsRural: { garcons: 26799, filles: 27067, total: 53866 },
        effectifsCommunautaire: { garcons: 16316, filles: 16772, total: 33088 },
        effectifsPrive: { garcons: 8686, filles: 8263, total: 16949 },
        tbsPct: { garcons: 7.3, filles: 7.5, total: 7.4 },
        etablissements: { total: 2076, rural: 1178, communautaire: 830, prive: 198 },
        salles: { total: 3571, rural: 1286, communautaire: 791, prive: 571 },
        equipements: { latrinesFonctionnelles: 535, pemEauPotable: 618, electricite: 231 },
        enseignants: { total: 4335, femmesPct: 89.2, inspecteurs: 52 }
      },
      {
        annee: '2013-2014',
        effectifsTotal: { garcons: 70203, filles: 71355, total: 141558 },
        effectifsRural: { garcons: 28526, filles: 28811, total: 57338 },
        effectifsCommunautaire: { garcons: 17368, filles: 17853, total: 35221 },
        effectifsPrive: { garcons: 9246, filles: 8796, total: 18041 },
        tbsPct: { garcons: 6.4, filles: 6.7, total: 6.6 },
        etablissements: { total: 2193, rural: 1244, communautaire: 877, prive: 209 },
        salles: { total: 3464, rural: 1367, communautaire: 873, prive: 382 },
        equipements: { latrinesFonctionnelles: 565, pemEauPotable: 653, electricite: 244 },
        enseignants: { total: 5021, femmesPct: 89.5, inspecteurs: 58 }
      }
    ];
  }

  // 3. Indicateurs Nationaux et Régionaux Primaire (Cycle de Base 1) (Tableaux 6 à 16)
  public static getPrimaireRegionsIndicateurs(): RegionIndicateursPrimaire[] {
    return [
      {
        region: 'Agadez',
        tbaCi: { total: 89.4, garcons: 93.4, filles: 85.1, indicePariteFG: 0.9, indiceRegional: 1.1 },
        tbs: { total: 79.5, garcons: 80.7, filles: 78.2, indicePariteFG: 1.0, indiceRegional: 1.1 },
        tap: { total: 57.3, garcons: 55.4, filles: 59.3, indicePariteFG: 1.1, indiceRegional: 0.9 },
        cfepdReussitePct: { total: 61.2, filles: 63.2 }
      },
      {
        region: 'Diffa',
        tbaCi: { total: 60.4, garcons: 61.2, filles: 59.6, indicePariteFG: 1.0, indiceRegional: 0.7 },
        tbs: { total: 50.3, garcons: 49.0, filles: 51.7, indicePariteFG: 1.1, indiceRegional: 0.7 },
        tap: { total: 38.3, garcons: 36.3, filles: 40.4, indicePariteFG: 1.1, indiceRegional: 0.6 },
        cfepdReussitePct: { total: 79.9, filles: 82.6 }
      },
      {
        region: 'Dosso',
        tbaCi: { total: 98.0, garcons: 106.8, filles: 89.1, indicePariteFG: 0.8, indiceRegional: 1.2 },
        tbs: { total: 85.3, garcons: 94.4, filles: 76.2, indicePariteFG: 0.8, indiceRegional: 1.2 },
        tap: { total: 75.0, garcons: 87.6, filles: 62.3, indicePariteFG: 0.7, indiceRegional: 1.2 },
        cfepdReussitePct: { total: 63.5, filles: 62.5 }
      },
      {
        region: 'Maradi',
        tbaCi: { total: 87.2, garcons: 99.0, filles: 75.1, indicePariteFG: 0.8, indiceRegional: 1.1 },
        tbs: { total: 75.2, garcons: 86.5, filles: 63.8, indicePariteFG: 0.7, indiceRegional: 1.1 },
        tap: { total: 72.1, garcons: 87.0, filles: 57.5, indicePariteFG: 0.7, indiceRegional: 1.2 },
        cfepdReussitePct: { total: 52.6, filles: 49.0 }
      },
      {
        region: 'Niamey',
        tbaCi: { total: 134.1, garcons: 136.9, filles: 131.4, indicePariteFG: 1.0, indiceRegional: 1.6 },
        tbs: { total: 125.5, garcons: 126.1, filles: 125.0, indicePariteFG: 1.0, indiceRegional: 1.8 },
        tap: { total: 94.9, garcons: 94.5, filles: 95.2, indicePariteFG: 1.0, indiceRegional: 1.5 },
        cfepdReussitePct: { total: 68.9, filles: 69.1 }
      },
      {
        region: 'Tahoua',
        tbaCi: { total: 75.2, garcons: 86.0, filles: 63.9, indicePariteFG: 0.7, indiceRegional: 0.9 },
        tbs: { total: 63.4, garcons: 74.2, filles: 52.1, indicePariteFG: 0.7, indiceRegional: 0.9 },
        tap: { total: 63.1, garcons: 77.1, filles: 48.6, indicePariteFG: 0.6, indiceRegional: 1.0 },
        cfepdReussitePct: { total: 65.4, filles: 62.3 }
      },
      {
        region: 'Tillabéri',
        tbaCi: { total: 84.5, garcons: 86.9, filles: 82.0, indicePariteFG: 0.9, indiceRegional: 1.0 },
        tbs: { total: 72.7, garcons: 75.5, filles: 69.8, indicePariteFG: 0.9, indiceRegional: 1.0 },
        tap: { total: 53.5, garcons: 57.3, filles: 49.8, indicePariteFG: 0.9, indiceRegional: 0.9 },
        cfepdReussitePct: { total: 64.8, filles: 66.4 }
      },
      {
        region: 'Zinder',
        tbaCi: { total: 67.7, garcons: 71.1, filles: 64.2, indicePariteFG: 0.9, indiceRegional: 0.8 },
        tbs: { total: 55.0, garcons: 57.9, filles: 52.0, indicePariteFG: 0.9, indiceRegional: 0.8 },
        tap: { total: 44.7, garcons: 47.7, filles: 41.7, indicePariteFG: 0.9, indiceRegional: 0.7 },
        cfepdReussitePct: { total: 53.3, filles: 52.9 }
      }
    ];
  }

  // 4. Synthèse Nationale Primaire (Tableau récapitulatif officiel)
  public static getPrimaireSyntheseNationale() {
    return {
      ecolesTotal: 15900,
      ecolesRural: 13627,
      ecolesUrbain: 2273,
      ecolesPublic: 15536,
      ecolesPrive: 294,
      ecolesCommunautaire: 70,
      sallesTotal: 55388,
      sallesEnDur: 26436,
      sallesPaillotes: 26186,
      sallesARefertiliser: 2592,
      maitresTotal: 63688,
      maitresFemmes: 30595,
      maitresFemmesPct: 48.0,
      enseignantsPublic: 61490,
      enseignantsContractuels: 49564,
      partContractuelsPct: 80.6,
      elevesTotal: 2277021,
      elevesGarcons: 1251460,
      elevesFilles: 1025561,
      elevesFillesPct: 45.0,
      ratioElevesMaitreNational: 36,
      ratioElevesTableBanc: 4.5,
      ratioElevesLivreLecture: 1.2,
      ratioElevesLivreMaths: 1.2,
      tbaNationalPct: 82.9,
      tbsNationalPct: 71.3,
      tapNationalPct: 61.7,
      tauxSurvieCM2Pct: 65.4,
      reussiteCfepdPct: 60.6,
      ecolesAvecEauPct: 17.9,
      ecolesAvecElectricitePct: 4.2
    };
  }

  // 5. Données des Écoles Normales d'Instituteurs (ENI) (Tableaux 31 à 36)
  public static getEcolesNormalesDonnees(): {
    historique: EcolesNormalesStatistiques[];
    repartitionRegionale: { region: string; eleves: number; salles: number; ratioElevesSalle: number }[];
  } {
    return {
      historique: [
        { annee: '2010-2011', elevesMaitresTotal: 6804, femmes: 4092, femmesPct: 60.1, instituteurs: 320, instituteursAdjoints: 6380, sectionSpeciale: 104, partPrivePct: 15.5, etablissements: 7, salles: 143, ratioElevesSalle: 48, encadreurs: 189 },
        { annee: '2011-2012', elevesMaitresTotal: 8161, femmes: 4286, femmesPct: 52.5, instituteurs: 330, instituteursAdjoints: 7725, sectionSpeciale: 106, partPrivePct: 17.2, etablissements: 7, salles: 157, ratioElevesSalle: 52, encadreurs: 242 },
        { annee: '2012-2013', elevesMaitresTotal: 10338, femmes: 6392, femmesPct: 61.8, instituteurs: 335, instituteursAdjoints: 9897, sectionSpeciale: 106, partPrivePct: 14.1, etablissements: 7, salles: 185, ratioElevesSalle: 56, encadreurs: 246 },
        { annee: '2013-2014', elevesMaitresTotal: 12684, femmes: 8333, femmesPct: 65.7, instituteurs: 378, instituteursAdjoints: 12196, sectionSpeciale: 110, partPrivePct: 20.9, etablissements: 8, salles: 211, ratioElevesSalle: 60, encadreurs: 282 }
      ],
      repartitionRegionale: [
        { region: 'Niamey', eleves: 574, salles: 11, ratioElevesSalle: 52 },
        { region: 'Agadez', eleves: 846, salles: 16, ratioElevesSalle: 53 },
        { region: 'Diffa', eleves: 540, salles: 10, ratioElevesSalle: 54 },
        { region: 'Tillabéri', eleves: 1670, salles: 30, ratioElevesSalle: 56 },
        { region: 'Tahoua', eleves: 1415, salles: 24, ratioElevesSalle: 58 },
        { region: 'Dosso', eleves: 2542, salles: 41, ratioElevesSalle: 62 },
        { region: 'Zinder', eleves: 2454, salles: 40, ratioElevesSalle: 62 },
        { region: 'Maradi', eleves: 2643, salles: 39, ratioElevesSalle: 68 }
      ]
    };
  }

  // 6. Données Alphabétisation & Éducation Non Formelle (Tableaux 38 à 51)
  public static getAlphabetisationDonnees(): {
    historique: AlphabetisationStatistiques[];
    repartitionRegionale: { region: string; centres: number; frequentationPct: number; reussitePct: number; bibliotheques: number; presses: number }[];
    educationNonFormelle: { type: string; centres: number; apprenants: number; abandons: number; frequentationPct: number }[];
  } {
    return {
      historique: [
        {
          campagne: '2010-2011',
          apprenantsDebut: { hommes: 22584, femmes: 40381, total: 62965 },
          apprenantsFin: { hommes: 12046, femmes: 23605, total: 35651 },
          frequentationPct: { hommes: 53.34, femmes: 58.46, total: 56.62 },
          alphabetisesTestFinal: { hommes: 6513, femmes: 11715, total: 18228 },
          reussitePct: { hommes: 54.0, femmes: 50.0, total: 51.0 },
          centresTotal: 2038,
          centresRural: 1847,
          centresUrbain: 191,
          centresFinancementPtf: 1944,
          centresFinancementEtat: 11,
          bibliothequesVillageoises: 944,
          pressesVillageoises: 15,
          alphabetiseurs: { total: 1945, femmes: 887, femmesPct: 45.6 }
        },
        {
          campagne: '2011-2012',
          apprenantsDebut: { hommes: 14342, femmes: 30033, total: 44375 },
          apprenantsFin: { hommes: 11441, femmes: 26533, total: 37974 },
          frequentationPct: { hommes: 79.80, femmes: 88.30, total: 85.60 },
          alphabetisesTestFinal: { hommes: 7562, femmes: 14329, total: 21891 },
          reussitePct: { hommes: 66.0, femmes: 54.0, total: 58.0 },
          centresTotal: 1816,
          centresRural: 1505,
          centresUrbain: 311,
          centresFinancementPtf: 1534,
          centresFinancementEtat: 256,
          bibliothequesVillageoises: 1091,
          pressesVillageoises: 34,
          alphabetiseurs: { total: 1741, femmes: 682, femmesPct: 39.2 }
        },
        {
          campagne: '2012-2013',
          apprenantsDebut: { hommes: 13251, femmes: 29837, total: 43088 },
          apprenantsFin: { hommes: 11099, femmes: 28495, total: 39594 },
          frequentationPct: { hommes: 83.76, femmes: 95.50, total: 91.89 },
          alphabetisesTestFinal: { hommes: 6935, femmes: 14872, total: 21807 },
          reussitePct: { hommes: 62.48, femmes: 52.19, total: 55.08 },
          centresTotal: 1731,
          centresRural: 1592,
          centresUrbain: 139,
          centresFinancementPtf: 1411,
          centresFinancementEtat: 294,
          bibliothequesVillageoises: 1209,
          pressesVillageoises: 34,
          alphabetiseurs: { total: 1699, femmes: 746, femmesPct: 43.91 }
        }
      ],
      repartitionRegionale: [
        { region: 'Agadez', centres: 108, frequentationPct: 82.99, reussitePct: 64.39, bibliotheques: 27, presses: 0 },
        { region: 'Diffa', centres: 74, frequentationPct: 92.95, reussitePct: 63.43, bibliotheques: 0, presses: 0 },
        { region: 'Dosso', centres: 302, frequentationPct: 126.75, reussitePct: 54.70, bibliotheques: 73, presses: 0 },
        { region: 'Maradi', centres: 490, frequentationPct: 92.23, reussitePct: 53.74, bibliotheques: 619, presses: 5 },
        { region: 'Niamey', centres: 47, frequentationPct: 80.94, reussitePct: 60.91, bibliotheques: 18, presses: 0 },
        { region: 'Tahoua', centres: 178, frequentationPct: 87.46, reussitePct: 55.38, bibliotheques: 172, presses: 29 },
        { region: 'Tillabéry', centres: 193, frequentationPct: 82.30, reussitePct: 61.76, bibliotheques: 169, presses: 0 },
        { region: 'Zinder', centres: 339, frequentationPct: 92.42, reussitePct: 49.04, bibliotheques: 131, presses: 0 }
      ],
      educationNonFormelle: [
        { type: 'Classes de Seconde Chance', centres: 57, apprenants: 1406, abandons: 58, frequentationPct: 95.87 },
        { type: 'Passerelles d\'Insertion', centres: 124, apprenants: 3454, abandons: 142, frequentationPct: 95.89 },
        { type: 'Centres d\'Éducation Alternative (CEA)', centres: 10, apprenants: 259, abandons: 3, frequentationPct: 98.84 }
      ]
    };
  }

  // 7. Données des CGDES (Tableaux 24 à 26)
  public static getCgdesDonnees(): CgdesStatistiques[] {
    return [
      { region: 'Agadez', bilansValides: 470, cgdesConstruitClasses: 190, classesPaillotesConstruites: 229, coursRattrapageHeures: 20970, tutoratNuitHeures: 10013, fondsMobilisesCgdesFcfa: 97624130, contributionMairiesFcfa: 4054000 },
      { region: 'Diffa', bilansValides: 762, cgdesConstruitClasses: 581, classesPaillotesConstruites: 1084, coursRattrapageHeures: 27156, tutoratNuitHeures: 37575, fondsMobilisesCgdesFcfa: 59697990, contributionMairiesFcfa: 503000 },
      { region: 'Dosso', bilansValides: 2128, cgdesConstruitClasses: 1543, classesPaillotesConstruites: 3745, coursRattrapageHeures: 152587, tutoratNuitHeures: 103661, fondsMobilisesCgdesFcfa: 260053135, contributionMairiesFcfa: 3744990 },
      { region: 'Maradi', bilansValides: 2640, cgdesConstruitClasses: 2394, classesPaillotesConstruites: 5765, coursRattrapageHeures: 115446, tutoratNuitHeures: 149744, fondsMobilisesCgdesFcfa: 411153105, contributionMairiesFcfa: 2401550 },
      { region: 'Niamey', bilansValides: 777, cgdesConstruitClasses: 249, classesPaillotesConstruites: 432, coursRattrapageHeures: 54687, tutoratNuitHeures: 2137, fondsMobilisesCgdesFcfa: 337667240, contributionMairiesFcfa: 2063000 },
      { region: 'Tahoua', bilansValides: 2700, cgdesConstruitClasses: 2656, classesPaillotesConstruites: 3607, coursRattrapageHeures: 215805, tutoratNuitHeures: 119859, fondsMobilisesCgdesFcfa: 445247450, contributionMairiesFcfa: 4011000 },
      { region: 'Tillabéri', bilansValides: 3114, cgdesConstruitClasses: 2358, classesPaillotesConstruites: 4327, coursRattrapageHeures: 164953, tutoratNuitHeures: 125031, fondsMobilisesCgdesFcfa: 494372705, contributionMairiesFcfa: 2267610 },
      { region: 'Zinder', bilansValides: 2687, cgdesConstruitClasses: 2416, classesPaillotesConstruites: 5458, coursRattrapageHeures: 109123, tutoratNuitHeures: 91873, fondsMobilisesCgdesFcfa: 340764875, contributionMairiesFcfa: 4315600 }
    ];
  }

  // 8. Échantillon de données d'inspections réelles issues des Tableaux I.1 à I.4
  public static getRecensementInspections(): RecensementEcolesInspection[] {
    return [
      // AGADEZ
      { region: 'Agadez', inspection: 'Aderbissanat', zone: 'Rurale', ecoles: 49, sallesUtilisees: 87, maitresChargesCours: 90, eleves: 2509, ratioElevesMaitre: 28, publicEcoles: 48, priveEcoles: 0, communautaireEcoles: 1, fillesPct: 47.0 },
      { region: 'Agadez', inspection: 'Agadez Commune', zone: 'Urbaine', ecoles: 51, sallesUtilisees: 436, maitresChargesCours: 485, eleves: 21659, ratioElevesMaitre: 45, publicEcoles: 47, priveEcoles: 4, communautaireEcoles: 0, fillesPct: 52.3 },
      { region: 'Agadez', inspection: 'Arlit', zone: 'Rurale', ecoles: 36, sallesUtilisees: 62, maitresChargesCours: 66, eleves: 1521, ratioElevesMaitre: 23, publicEcoles: 36, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 36.4 },
      { region: 'Agadez', inspection: 'Arlit', zone: 'Urbaine', ecoles: 43, sallesUtilisees: 352, maitresChargesCours: 587, eleves: 15998, ratioElevesMaitre: 27, publicEcoles: 37, priveEcoles: 5, communautaireEcoles: 1, fillesPct: 49.0 },
      { region: 'Agadez', inspection: 'Bilma', zone: 'Rurale', ecoles: 21, sallesUtilisees: 100, maitresChargesCours: 125, eleves: 3201, ratioElevesMaitre: 26, publicEcoles: 21, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 49.3 },
      { region: 'Agadez', inspection: 'Tchirozérine', zone: 'Rurale', ecoles: 119, sallesUtilisees: 314, maitresChargesCours: 365, eleves: 9484, ratioElevesMaitre: 26, publicEcoles: 110, priveEcoles: 1, communautaireEcoles: 8, fillesPct: 43.0 },

      // DIFFA
      { region: 'Diffa', inspection: 'Bosso', zone: 'Rurale', ecoles: 41, sallesUtilisees: 110, maitresChargesCours: 121, eleves: 3203, ratioElevesMaitre: 26, publicEcoles: 41, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 50.5 },
      { region: 'Diffa', inspection: 'Diffa Commune', zone: 'Urbaine', ecoles: 30, sallesUtilisees: 203, maitresChargesCours: 279, eleves: 7164, ratioElevesMaitre: 26, publicEcoles: 23, priveEcoles: 7, communautaireEcoles: 0, fillesPct: 54.2 },
      { region: 'Diffa', inspection: 'Goudoumaria', zone: 'Rurale', ecoles: 145, sallesUtilisees: 361, maitresChargesCours: 372, eleves: 7416, ratioElevesMaitre: 20, publicEcoles: 144, priveEcoles: 0, communautaireEcoles: 1, fillesPct: 49.8 },
      { region: 'Diffa', inspection: 'Maïné Soroa', zone: 'Rurale', ecoles: 179, sallesUtilisees: 379, maitresChargesCours: 407, eleves: 8424, ratioElevesMaitre: 21, publicEcoles: 176, priveEcoles: 0, communautaireEcoles: 3, fillesPct: 51.6 },

      // DOSSO
      { region: 'Dosso', inspection: 'Boboye', zone: 'Rurale', ecoles: 146, sallesUtilisees: 511, maitresChargesCours: 568, eleves: 17400, ratioElevesMaitre: 31, publicEcoles: 146, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 45.2 },
      { region: 'Dosso', inspection: 'Dosso Commune', zone: 'Urbaine', ecoles: 59, sallesUtilisees: 456, maitresChargesCours: 610, eleves: 16573, ratioElevesMaitre: 27, publicEcoles: 53, priveEcoles: 6, communautaireEcoles: 0, fillesPct: 50.6 },
      { region: 'Dosso', inspection: 'Doutchi', zone: 'Rurale', ecoles: 168, sallesUtilisees: 491, maitresChargesCours: 518, eleves: 22256, ratioElevesMaitre: 43, publicEcoles: 167, priveEcoles: 1, communautaireEcoles: 0, fillesPct: 45.7 },
      { region: 'Dosso', inspection: 'Gaya', zone: 'Rurale', ecoles: 207, sallesUtilisees: 637, maitresChargesCours: 654, eleves: 21155, ratioElevesMaitre: 32, publicEcoles: 205, priveEcoles: 2, communautaireEcoles: 0, fillesPct: 39.3 },

      // MARADI
      { region: 'Maradi', inspection: 'Aguié', zone: 'Rurale', ecoles: 94, sallesUtilisees: 370, maitresChargesCours: 388, eleves: 19980, ratioElevesMaitre: 51, publicEcoles: 93, priveEcoles: 1, communautaireEcoles: 0, fillesPct: 45.1 },
      { region: 'Maradi', inspection: 'Dakoro', zone: 'Rurale', ecoles: 246, sallesUtilisees: 592, maitresChargesCours: 627, eleves: 25962, ratioElevesMaitre: 41, publicEcoles: 243, priveEcoles: 0, communautaireEcoles: 3, fillesPct: 39.1 },
      { region: 'Maradi', inspection: 'Guidan Roumdji', zone: 'Rurale', ecoles: 275, sallesUtilisees: 748, maitresChargesCours: 784, eleves: 39603, ratioElevesMaitre: 51, publicEcoles: 275, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 42.7 },
      { region: 'Maradi', inspection: 'Kornaka', zone: 'Rurale', ecoles: 297, sallesUtilisees: 854, maitresChargesCours: 869, eleves: 42457, ratioElevesMaitre: 49, publicEcoles: 297, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 34.3 },
      { region: 'Maradi', inspection: 'Maradi Commune 1', zone: 'Urbaine', ecoles: 45, sallesUtilisees: 544, maitresChargesCours: 630, eleves: 31241, ratioElevesMaitre: 50, publicEcoles: 37, priveEcoles: 8, communautaireEcoles: 0, fillesPct: 50.4 },

      // NIAMEY
      { region: 'Niamey', inspection: 'Niamey I', zone: 'Urbaine', ecoles: 96, sallesUtilisees: 813, maitresChargesCours: 1119, eleves: 34060, ratioElevesMaitre: 30, publicEcoles: 55, priveEcoles: 41, communautaireEcoles: 0, fillesPct: 51.3 },
      { region: 'Niamey', inspection: 'Niamey II', zone: 'Urbaine', ecoles: 67, sallesUtilisees: 707, maitresChargesCours: 860, eleves: 39098, ratioElevesMaitre: 45, publicEcoles: 48, priveEcoles: 19, communautaireEcoles: 0, fillesPct: 50.8 },
      { region: 'Niamey', inspection: 'Niamey IV', zone: 'Urbaine', ecoles: 115, sallesUtilisees: 963, maitresChargesCours: 1250, eleves: 50355, ratioElevesMaitre: 40, publicEcoles: 98, priveEcoles: 17, communautaireEcoles: 0, fillesPct: 50.5 },

      // TAHOUA
      { region: 'Tahoua', inspection: 'Abalak', zone: 'Rurale', ecoles: 207, sallesUtilisees: 454, maitresChargesCours: 481, eleves: 15490, ratioElevesMaitre: 32, publicEcoles: 205, priveEcoles: 0, communautaireEcoles: 2, fillesPct: 42.0 },
      { region: 'Tahoua', inspection: 'Birnin Konni', zone: 'Rurale', ecoles: 143, sallesUtilisees: 476, maitresChargesCours: 481, eleves: 20704, ratioElevesMaitre: 43, publicEcoles: 141, priveEcoles: 0, communautaireEcoles: 2, fillesPct: 33.2 },
      { region: 'Tahoua', inspection: 'Illéla', zone: 'Rurale', ecoles: 158, sallesUtilisees: 582, maitresChargesCours: 593, eleves: 28975, ratioElevesMaitre: 49, publicEcoles: 158, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 39.3 },
      { region: 'Tahoua', inspection: 'Madaoua', zone: 'Rurale', ecoles: 134, sallesUtilisees: 327, maitresChargesCours: 358, eleves: 16718, ratioElevesMaitre: 47, publicEcoles: 131, priveEcoles: 2, communautaireEcoles: 1, fillesPct: 39.8 },

      // TILLABERY
      { region: 'Tillabéri', inspection: 'Abala', zone: 'Rurale', ecoles: 136, sallesUtilisees: 335, maitresChargesCours: 352, eleves: 16903, ratioElevesMaitre: 48, publicEcoles: 136, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 43.9 },
      { region: 'Tillabéri', inspection: 'Banibangou', zone: 'Rurale', ecoles: 197, sallesUtilisees: 473, maitresChargesCours: 488, eleves: 21037, ratioElevesMaitre: 43, publicEcoles: 197, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 48.5 },
      { region: 'Tillabéri', inspection: 'Filingué', zone: 'Rurale', ecoles: 69, sallesUtilisees: 182, maitresChargesCours: 187, eleves: 8799, ratioElevesMaitre: 47, publicEcoles: 68, priveEcoles: 0, communautaireEcoles: 1, fillesPct: 44.9 },
      { region: 'Tillabéri', inspection: 'Kollo', zone: 'Rurale', ecoles: 152, sallesUtilisees: 650, maitresChargesCours: 832, eleves: 20247, ratioElevesMaitre: 24, publicEcoles: 150, priveEcoles: 0, communautaireEcoles: 2, fillesPct: 48.6 },

      // ZINDER
      { region: 'Zinder', inspection: 'Belbédji', zone: 'Rurale', ecoles: 101, sallesUtilisees: 255, maitresChargesCours: 283, eleves: 11395, ratioElevesMaitre: 40, publicEcoles: 90, priveEcoles: 0, communautaireEcoles: 11, fillesPct: 39.9 },
      { region: 'Zinder', inspection: 'Dungass', zone: 'Rurale', ecoles: 204, sallesUtilisees: 469, maitresChargesCours: 464, eleves: 19075, ratioElevesMaitre: 41, publicEcoles: 204, priveEcoles: 0, communautaireEcoles: 0, fillesPct: 45.5 },
      { region: 'Zinder', inspection: 'Magaria', zone: 'Rurale', ecoles: 106, sallesUtilisees: 399, maitresChargesCours: 408, eleves: 14652, ratioElevesMaitre: 36, publicEcoles: 105, priveEcoles: 1, communautaireEcoles: 0, fillesPct: 44.4 },
      { region: 'Zinder', inspection: 'Zinder Commune 1', zone: 'Urbaine', ecoles: 63, sallesUtilisees: 463, maitresChargesCours: 590, eleves: 20451, ratioElevesMaitre: 35, publicEcoles: 56, priveEcoles: 7, communautaireEcoles: 0, fillesPct: 49.0 }
    ];
  }

  // 9. Analyse du Goulot d'Étranglement Historique (Pourquoi le Ministère a des mois de retard)
  public static getDiagnosticPerformanceMinisterielle() {
    return {
      delaiHistoriqueMoyenMois: '9 à 14 mois de retard (parfois jamais publié)',
      causesPrincipales: [
        'Collecte sur questionnaires papier (fiche école 16 pages) distribués physiquement à travers 15 900 écoles',
        'Ressaisies manuelles multiples et redondantes : école -> secteur -> inspection -> DREN -> DEP centrale',
        'Fichiers Excel et Access disparates, sans validation d\'intégrité, causant des erreurs de formules et doublons',
        'Absence de synchronisation hors-ligne pour les écoles et inspections enclavées du Sahel',
        'Arbitrages budgétaires et réconciliations tardives avec les données de solde de la Fonction Publique',
        'Processus de rédaction du rapport Word entièrement artisanal sans gabarit dynamique automatisé'
      ],
      solutionSigeaMen: {
        delaiProductionSigea: 'Génération instantanée en temps réel (1 clic)',
        gainsTempsPct: 98,
        avantages: [
          'Saisie à la source via fiches numériques normalisées (en ligne et hors-ligne synchronisé)',
          'Validation en temps réel avec contrôles de cohérence algorithmiques (cohérence âges, sexes, redoublants)',
          'Agrégation automatique instantanée : Établissement -> Inspection -> DREN -> Niveau National',
          'Production native du document complet en Microsoft Word (.docx éditable) et PDF certifié WORM',
          'Atelier collaboratif en ligne permettant à chaque direction technique d\'enrichir ses commentaires'
        ]
      }
    };
  }
}
