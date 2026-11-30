// Modèle Prédictif Démographique & Planification Quinquennale (2026-2031) - SIGEA-MEN Niger
// Anticipation de la croissance démographique, besoins en infrastructures scolaires (salles de classe en dur)
// et besoins en recrutement d'enseignants selon les normes MEN & l'Objectif de Développement Durable ODD 4.

export interface AnneeProjectionQuinquennale {
  annee: string; // '2026-2027', '2027-2028', etc.
  anneeHorizon: number; // +1, +2, +3, +4, +5
  populationAgeScolaire6_18Ans: number;
  effectifScolariseTotal: number;
  tauxScolarisationBrutPct: number;
  effectifPrimaire: number;
  effectifCollege: number;
  effectifLycee: number;
  effectifFpt: number;
  
  // Besoins en salles de classe
  sallesClasseExistantesDur: number;
  sallesPaillotesRestantes: number;
  sallesPaillotesARemplacer: number;
  nouvellesSallesPourCroissance: number;
  totalSallesAConstruire: number;
  coutInvestissementSallesMillionsFCFA: number; // 14.5 M FCFA / salle solaire normalisée
  
  // Besoins en recrutement d'enseignants
  enseignantsEnPosteActif: number;
  departsRetraiteEtAttrition: number;
  nouveauxPostesPourCroissance: number;
  totalRecrutementsRequis: number;
  recrutementPrimaire: number;
  recrutementSecondaire: number;
  recrutementFpt: number;
  coutMasseSalarialeRecrutementMillionsFCFA: number;
  
  ratioElevesParClasseMoyen: number;
  ratioElevesParMaitreMoyen: number;
}

export interface RegionBesoinQuinquennal {
  region: string;
  populationActuelle: number;
  tauxCroissanceAnnuelPct: number;
  effectifActuel: number;
  effectifProj2031: number;
  paillotesActuelles: number;
  besoinTotalSalles5Ans: number;
  besoinTotalEnseignants5Ans: number;
  prioriteInvestissement: 'CRITIQUE_URGENTE' | 'HAUTE' | 'MODEREE';
  facteurSpecifique: string;
}

export interface ScenarioSimulationParams {
  tauxCroissanceDemoAnnuelPct: number; // Défaut: 3.8%
  tauxScolarisationCiblePct: number; // Défaut: 88%
  ratioElevesParClasseCible: number; // Défaut: 40
  dureeResorptionPaillotesAns: number; // Défaut: 4 ans
  coutUnitaireSalleMillionFCFA: number; // Défaut: 14.5 M FCFA
}

export const DONNEES_REGIONALES_BASE: RegionBesoinQuinquennal[] = [
  {
    region: 'Maradi',
    populationActuelle: 4850000,
    tauxCroissanceAnnuelPct: 4.1,
    effectifActuel: 780000,
    effectifProj2031: 965000,
    paillotesActuelles: 3200,
    besoinTotalSalles5Ans: 7850,
    besoinTotalEnseignants5Ans: 8200,
    prioriteInvestissement: 'CRITIQUE_URGENTE',
    facteurSpecifique: 'Forte natalité rurale et besoin d\'accélération de la scolarisation des filles.'
  },
  {
    region: 'Zinder',
    populationActuelle: 4620000,
    tauxCroissanceAnnuelPct: 4.0,
    effectifActuel: 740000,
    effectifProj2031: 910000,
    paillotesActuelles: 2950,
    besoinTotalSalles5Ans: 7200,
    besoinTotalEnseignants5Ans: 7600,
    prioriteInvestissement: 'CRITIQUE_URGENTE',
    facteurSpecifique: 'Pression démographique soutenue et résorption des abris provisoires en milieu sahélien.'
  },
  {
    region: 'Tahoua',
    populationActuelle: 4210000,
    tauxCroissanceAnnuelPct: 3.9,
    effectifActuel: 680000,
    effectifProj2031: 830000,
    paillotesActuelles: 2400,
    besoinTotalSalles5Ans: 6150,
    besoinTotalEnseignants5Ans: 6400,
    prioriteInvestissement: 'CRITIQUE_URGENTE',
    facteurSpecifique: 'Zones pastorales nécessitant des écoles mobiles et cantines solaires.'
  },
  {
    region: 'Tillabéri',
    populationActuelle: 3750000,
    tauxCroissanceAnnuelPct: 3.7,
    effectifActuel: 590000,
    effectifProj2031: 715000,
    paillotesActuelles: 2100,
    besoinTotalSalles5Ans: 5300,
    besoinTotalEnseignants5Ans: 5600,
    prioriteInvestissement: 'CRITIQUE_URGENTE',
    facteurSpecifique: 'Zone des 3 frontières : scolarisation d\'urgence des élèves déplacés internes (EDI).'
  },
  {
    region: 'Niamey',
    populationActuelle: 1820000,
    tauxCroissanceAnnuelPct: 4.2,
    effectifActuel: 490000,
    effectifProj2031: 610000,
    paillotesActuelles: 1450,
    besoinTotalSalles5Ans: 4450,
    besoinTotalEnseignants5Ans: 4800,
    prioriteInvestissement: 'HAUTE',
    facteurSpecifique: 'Urbanisation galopante, exode rural et saturation des complexes scolaires périurbains.'
  },
  {
    region: 'Dosso',
    populationActuelle: 2790000,
    tauxCroissanceAnnuelPct: 3.6,
    effectifActuel: 440000,
    effectifProj2031: 530000,
    paillotesActuelles: 1600,
    besoinTotalSalles5Ans: 3850,
    besoinTotalEnseignants5Ans: 4100,
    prioriteInvestissement: 'HAUTE',
    facteurSpecifique: 'Transition vers le collège et construction de CEG de proximité ruraux.'
  },
  {
    region: 'Diffa',
    populationActuelle: 810000,
    tauxCroissanceAnnuelPct: 3.5,
    effectifActuel: 145000,
    effectifProj2031: 175000,
    paillotesActuelles: 850,
    besoinTotalSalles5Ans: 1600,
    besoinTotalEnseignants5Ans: 1750,
    prioriteInvestissement: 'HAUTE',
    facteurSpecifique: 'Bassin du Lac Tchad : retour des populations déplacées et écoles résilientes.'
  },
  {
    region: 'Agadez',
    populationActuelle: 650000,
    tauxCroissanceAnnuelPct: 3.2,
    effectifActuel: 110000,
    effectifProj2031: 130000,
    paillotesActuelles: 450,
    besoinTotalSalles5Ans: 950,
    besoinTotalEnseignants5Ans: 1050,
    prioriteInvestissement: 'MODEREE',
    facteurSpecifique: 'Grandes distances géographiques et électrification solaire des sites isolés.'
  }
];

export const PROJECTIONS_QUINQUENNALES_BASE: AnneeProjectionQuinquennale[] = [
  {
    annee: '2026-2027',
    anneeHorizon: 1,
    populationAgeScolaire6_18Ans: 6150000,
    effectifScolariseTotal: 4760000,
    tauxScolarisationBrutPct: 77.4,
    effectifPrimaire: 2620000,
    effectifCollege: 1410000,
    effectifLycee: 505000,
    effectifFpt: 225000,
    sallesClasseExistantesDur: 84500,
    sallesPaillotesRestantes: 15000,
    sallesPaillotesARemplacer: 4000,
    nouvellesSallesPourCroissance: 3500,
    totalSallesAConstruire: 7500,
    coutInvestissementSallesMillionsFCFA: 108750,
    enseignantsEnPosteActif: 118000,
    departsRetraiteEtAttrition: 4950,
    nouveauxPostesPourCroissance: 3200,
    totalRecrutementsRequis: 8150,
    recrutementPrimaire: 5200,
    recrutementSecondaire: 2500,
    recrutementFpt: 450,
    coutMasseSalarialeRecrutementMillionsFCFA: 15648,
    ratioElevesParClasseMoyen: 40.8,
    ratioElevesParMaitreMoyen: 40.3
  },
  {
    annee: '2027-2028',
    anneeHorizon: 2,
    populationAgeScolaire6_18Ans: 6380000,
    effectifScolariseTotal: 4950000,
    tauxScolarisationBrutPct: 77.6,
    effectifPrimaire: 2710000,
    effectifCollege: 1480000,
    effectifLycee: 525000,
    effectifFpt: 235000,
    sallesClasseExistantesDur: 92000,
    sallesPaillotesRestantes: 11000,
    sallesPaillotesARemplacer: 3800,
    nouvellesSallesPourCroissance: 3600,
    totalSallesAConstruire: 7400,
    coutInvestissementSallesMillionsFCFA: 107300,
    enseignantsEnPosteActif: 121200,
    departsRetraiteEtAttrition: 5100,
    nouveauxPostesPourCroissance: 3300,
    totalRecrutementsRequis: 8400,
    recrutementPrimaire: 5350,
    recrutementSecondaire: 2580,
    recrutementFpt: 470,
    coutMasseSalarialeRecrutementMillionsFCFA: 16128,
    ratioElevesParClasseMoyen: 40.2,
    ratioElevesParMaitreMoyen: 39.8
  },
  {
    annee: '2028-2029',
    anneeHorizon: 3,
    populationAgeScolaire6_18Ans: 6620000,
    effectifScolariseTotal: 5160000,
    tauxScolarisationBrutPct: 77.9,
    effectifPrimaire: 2810000,
    effectifCollege: 1560000,
    effectifLycee: 545000,
    effectifFpt: 245000,
    sallesClasseExistantesDur: 99400,
    sallesPaillotesRestantes: 7200,
    sallesPaillotesARemplacer: 3800,
    nouvellesSallesPourCroissance: 3800,
    totalSallesAConstruire: 7600,
    coutInvestissementSallesMillionsFCFA: 110200,
    enseignantsEnPosteActif: 124500,
    departsRetraiteEtAttrition: 5250,
    nouveauxPostesPourCroissance: 3450,
    totalRecrutementsRequis: 8700,
    recrutementPrimaire: 5500,
    recrutementSecondaire: 2700,
    recrutementFpt: 500,
    coutMasseSalarialeRecrutementMillionsFCFA: 16704,
    ratioElevesParClasseMoyen: 39.7,
    ratioElevesParMaitreMoyen: 39.4
  },
  {
    annee: '2029-2030',
    anneeHorizon: 4,
    populationAgeScolaire6_18Ans: 6870000,
    effectifScolariseTotal: 5380000,
    tauxScolarisationBrutPct: 78.3,
    effectifPrimaire: 2910000,
    effectifCollege: 1640000,
    effectifLycee: 570000,
    effectifFpt: 260000,
    sallesClasseExistantesDur: 107000,
    sallesPaillotesRestantes: 3400,
    sallesPaillotesARemplacer: 3400,
    nouvellesSallesPourCroissance: 4000,
    totalSallesAConstruire: 7400,
    coutInvestissementSallesMillionsFCFA: 107300,
    enseignantsEnPosteActif: 127950,
    departsRetraiteEtAttrition: 5400,
    nouveauxPostesPourCroissance: 3600,
    totalRecrutementsRequis: 9000,
    recrutementPrimaire: 5650,
    recrutementSecondaire: 2820,
    recrutementFpt: 530,
    coutMasseSalarialeRecrutementMillionsFCFA: 17280,
    ratioElevesParClasseMoyen: 39.2,
    ratioElevesParMaitreMoyen: 38.9
  },
  {
    annee: '2030-2031',
    anneeHorizon: 5,
    populationAgeScolaire6_18Ans: 7130000,
    effectifScolariseTotal: 5620000,
    tauxScolarisationBrutPct: 78.8,
    effectifPrimaire: 3020000,
    effectifCollege: 1730000,
    effectifLycee: 595000,
    effectifFpt: 275000,
    sallesClasseExistantesDur: 114400,
    sallesPaillotesRestantes: 0,
    sallesPaillotesARemplacer: 0,
    nouvellesSallesPourCroissance: 4200,
    totalSallesAConstruire: 4200,
    coutInvestissementSallesMillionsFCFA: 60900,
    enseignantsEnPosteActif: 131550,
    departsRetraiteEtAttrition: 5550,
    nouveauxPostesPourCroissance: 3750,
    totalRecrutementsRequis: 9300,
    recrutementPrimaire: 5800,
    recrutementSecondaire: 2940,
    recrutementFpt: 560,
    coutMasseSalarialeRecrutementMillionsFCFA: 17856,
    ratioElevesParClasseMoyen: 38.8,
    ratioElevesParMaitreMoyen: 38.5
  }
];

// Fonction génératrice de simulations dynamiques selon les paramètres utilisateur
export function calculerProjectionsDynamiques(
  base: AnneeProjectionQuinquennale[],
  params: ScenarioSimulationParams
): AnneeProjectionQuinquennale[] {
  const facteurCroissance = params.tauxCroissanceDemoAnnuelPct / 3.8;
  const ratioCible = params.ratioElevesParClasseCible;
  
  return base.map((p, idx) => {
    const croissanceEffectif = Math.round(p.effectifScolariseTotal * (1 + (facteurCroissance - 1) * 0.4 * (idx + 1) * 0.2));
    const sallesCroissance = Math.round(croissanceEffectif / ratioCible - (p.sallesClasseExistantesDur / ratioCible * 38.8));
    const ajustementSalles = Math.max(sallesCroissance, Math.round(p.nouvellesSallesPourCroissance * facteurCroissance));
    const totalSalles = ajustementSalles + p.sallesPaillotesARemplacer;
    const recrutementCroissance = Math.round(ajustementSalles * 1.05);
    const totalRecrutement = p.departsRetraiteEtAttrition + recrutementCroissance;

    return {
      ...p,
      effectifScolariseTotal: croissanceEffectif,
      nouvellesSallesPourCroissance: ajustementSalles,
      totalSallesAConstruire: totalSalles,
      coutInvestissementSallesMillionsFCFA: Math.round(totalSalles * params.coutUnitaireSalleMillionFCFA),
      nouveauxPostesPourCroissance: recrutementCroissance,
      totalRecrutementsRequis: totalRecrutement,
      coutMasseSalarialeRecrutementMillionsFCFA: Math.round(totalRecrutement * 1.92),
      ratioElevesParClasseMoyen: Number((croissanceEffectif / (p.sallesClasseExistantesDur + ajustementSalles)).toFixed(1))
    };
  });
}
