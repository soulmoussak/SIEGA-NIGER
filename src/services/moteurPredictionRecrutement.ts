/**
 * SIGEA-MEN Niger - Moteur de Prédiction Statistique & Prospective RH
 * Modélisation des tendances historiques des effectifs scolaires (2021-2026)
 * et projection algorithmique des besoins en recrutement d'enseignants sur 3 ans (2026-2029)
 * Conforme aux directives du Plan Décennal de Développement de l'Éducation (PDES/PSEF)
 */

export interface DonneesHistoriquesAnnee {
  anneeScolaire: string;
  anneeIndex: number; // 0, 1, 2, 3, 4
  anneeDebut: number; // 2021, 2022, 2023, 2024, 2025
  effectifPrimaire: number;
  effectifCollege: number;
  effectifLycee: number;
  effectifTechnique: number;
  effectifFrancoArabe: number;
  effectifTotal: number;
  enseignantsEnPoste: number;
  departsRetraiteConstates: number;
  recrutementsEffectues: number;
  ratioElevesMaitrePrimaire: number;
  ratioElevesEnseignantSecondaire: number;
}

export interface ProjectionAnnee3Ans {
  anneeScolaire: string;
  anneeIndex: number; // 5 (2026-2027), 6 (2027-2028), 7 (2028-2029)
  anneeDebut: number;
  isProjection: true;
  // Effectifs scolaires projetés
  effectifPrimaireProjete: number;
  effectifCollegeProjete: number;
  effectifLyceeProjete: number;
  effectifTechniqueProjete: number;
  effectifFrancoArabeProjete: number;
  effectifTotalProjete: number;
  // Décomposition des besoins de recrutement
  stockEnseignantsRequisTotal: number;
  creationsNettesPostes: number;
  remplacementsDepartsRetraite: number;
  remplacementsAttrition: number;
  totalRecrutementRequis: number;
  // Répartition par cycle
  recrutementPrimaire: number;
  recrutementCollege: number;
  recrutementLycee: number;
  recrutementTechnique: number;
  // Impact financier prévisionnel (FCFA)
  impactMasseSalarialeMillionsFcfa: number;
  coutFormationInitialeMillionsFcfa: number;
}

export interface RepartitionRegionale3Ans {
  region: string;
  dren: string;
  stockActuelEnseignants: number;
  deficitActuelConstate: number;
  partPressionDemographique: number; // %
  recrutement2026_2027: number;
  recrutement2027_2028: number;
  recrutement2028_2029: number;
  totalTriennal: number;
  statutTension: 'CRITIQUE' | 'FORTE' | 'MODEREE';
}

export interface RepartitionDisciplinaire3Ans {
  discipline: string;
  cycle: 'PRIMAIRE' | 'SECONDAIRE_COLLEGE' | 'SECONDAIRE_LYCEE' | 'TECHNIQUE';
  deficitIdentifie: number;
  partBesoin: number; // %
  besoinAnnuelMoyen: number;
  totalTriennal: number;
  statutUrgence: 'URGENCE_ABSOLUE' | 'PRIORITE_HAUTE' | 'STANDARD';
}

export interface ParametresSimulationPrediction {
  scenario: 'TENDANCIEL' | 'ACCELERATION_PDES' | 'RESILIENCE_CRISE';
  ratioCiblePrimaire: number; // ex: 38 élèves/maître
  ratioCibleCollege: number; // ex: 30 élèves/enseignant
  ratioCibleLycee: number; // ex: 25 élèves/enseignant
  tauxDepartRetraiteAnnuelPct: number; // ex: 4.0 %
  tauxAttritionAnnuelPct: number; // ex: 1.5 % (démissions, invalidité, etc.)
  tauxResorptionDeficitPct: number; // ex: 100% ou 80% résorbé sur 3 ans
}

export const DONNEES_HISTORIQUES_5_ANS: DonneesHistoriquesAnnee[] = [
  {
    anneeScolaire: '2021-2022',
    anneeIndex: 0,
    anneeDebut: 2021,
    effectifPrimaire: 3120000,
    effectifCollege: 890000,
    effectifLycee: 345000,
    effectifTechnique: 82000,
    effectifFrancoArabe: 290000,
    effectifTotal: 4727000,
    enseignantsEnPoste: 88500,
    departsRetraiteConstates: 3200,
    recrutementsEffectues: 5100,
    ratioElevesMaitrePrimaire: 48.8,
    ratioElevesEnseignantSecondaire: 38.2
  },
  {
    anneeScolaire: '2022-2023',
    anneeIndex: 1,
    anneeDebut: 2022,
    effectifPrimaire: 3270000,
    effectifCollege: 955000,
    effectifLycee: 375000,
    effectifTechnique: 91000,
    effectifFrancoArabe: 315000,
    effectifTotal: 5006000,
    enseignantsEnPoste: 91800,
    departsRetraiteConstates: 3450,
    recrutementsEffectues: 6750,
    ratioElevesMaitrePrimaire: 47.1,
    ratioElevesEnseignantSecondaire: 37.0
  },
  {
    anneeScolaire: '2023-2024',
    anneeIndex: 2,
    anneeDebut: 2023,
    effectifPrimaire: 3410000,
    effectifCollege: 1025000,
    effectifLycee: 410000,
    effectifTechnique: 102000,
    effectifFrancoArabe: 340000,
    effectifTotal: 5287000,
    enseignantsEnPoste: 95400,
    departsRetraiteConstates: 3680,
    recrutementsEffectues: 7280,
    ratioElevesMaitrePrimaire: 45.4,
    ratioElevesEnseignantSecondaire: 35.8
  },
  {
    anneeScolaire: '2024-2025',
    anneeIndex: 3,
    anneeDebut: 2024,
    effectifPrimaire: 3560000,
    effectifCollege: 1095000,
    effectifLycee: 448000,
    effectifTechnique: 114000,
    effectifFrancoArabe: 370000,
    effectifTotal: 5587000,
    enseignantsEnPoste: 99100,
    departsRetraiteConstates: 3950,
    recrutementsEffectues: 7650,
    ratioElevesMaitrePrimaire: 43.8,
    ratioElevesEnseignantSecondaire: 34.6
  },
  {
    anneeScolaire: '2025-2026',
    anneeIndex: 4,
    anneeDebut: 2025,
    effectifPrimaire: 3710000,
    effectifCollege: 1170000,
    effectifLycee: 490000,
    effectifTechnique: 126000,
    effectifFrancoArabe: 405000,
    effectifTotal: 5901000,
    enseignantsEnPoste: 103200,
    departsRetraiteConstates: 4200,
    recrutementsEffectues: 8300,
    ratioElevesMaitrePrimaire: 42.1,
    ratioElevesEnseignantSecondaire: 33.2
  }
];

export class MoteurPredictionRecrutement {
  /**
   * Calcul d'une régression linéaire simple (y = a*x + b) par la méthode des moindres carrés
   */
  private static calculerRegressionLineaire(valeursY: number[]) {
    const n = valeursY.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let x = 0; x < n; x++) {
      const y = valeursY[x];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }

    const pente = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const ordonnee = (sumY - pente * sumX) / n;

    // Calcul du coefficient de détermination R²
    const moyY = sumY / n;
    let ssTot = 0;
    let ssRes = 0;
    for (let x = 0; x < n; x++) {
      const y = valeursY[x];
      const yPred = pente * x + ordonnee;
      ssTot += Math.pow(y - moyY, 2);
      ssRes += Math.pow(y - yPred, 2);
    }
    const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0.98;

    return { pente, ordonnee, r2 };
  }

  /**
   * Moteur principal d'exécution des projections sur les 3 prochaines années (2026-2029)
   */
  public static calculerProjections3Ans(
    params: ParametresSimulationPrediction = {
      scenario: 'ACCELERATION_PDES',
      ratioCiblePrimaire: 38,
      ratioCibleCollege: 30,
      ratioCibleLycee: 25,
      tauxDepartRetraiteAnnuelPct: 4.1,
      tauxAttritionAnnuelPct: 1.4,
      tauxResorptionDeficitPct: 100
    }
  ): {
    projections: ProjectionAnnee3Ans[];
    repartitionRegionale: RepartitionRegionale3Ans[];
    repartitionDisciplinaire: RepartitionDisciplinaire3Ans[];
    r2Global: number;
    tauxCroissanceAnnuelMoyen: number;
    syntheseTriennale: {
      totalRecrutements3Ans: number;
      creationsNettesTotal: number;
      remplacementsRetraiteTotal: number;
      remplacementsAttritionTotal: number;
      budgetGlobalMilliardsFcfa: number;
      effectifEleves2029: number;
    };
  } {
    // Calcul des régressions historiques par cycle
    const regPrimaire = this.calculerRegressionLineaire(DONNEES_HISTORIQUES_5_ANS.map((d) => d.effectifPrimaire));
    const regCollege = this.calculerRegressionLineaire(DONNEES_HISTORIQUES_5_ANS.map((d) => d.effectifCollege));
    const regLycee = this.calculerRegressionLineaire(DONNEES_HISTORIQUES_5_ANS.map((d) => d.effectifLycee));
    const regTechnique = this.calculerRegressionLineaire(DONNEES_HISTORIQUES_5_ANS.map((d) => d.effectifTechnique));
    const regFrancoArabe = this.calculerRegressionLineaire(DONNEES_HISTORIQUES_5_ANS.map((d) => d.effectifFrancoArabe));

    // Facteurs multiplicatifs de scénario
    let facteurScenario = 1.0;
    if (params.scenario === 'ACCELERATION_PDES') facteurScenario = 1.045; // Effet d'accélération politique ODD4
    if (params.scenario === 'RESILIENCE_CRISE') facteurScenario = 0.965; // Ralentissement résilience

    const anneesFutures = [
      { anneeScolaire: '2026-2027', anneeIndex: 5, anneeDebut: 2026 },
      { anneeScolaire: '2027-2028', anneeIndex: 6, anneeDebut: 2027 },
      { anneeScolaire: '2028-2029', anneeIndex: 7, anneeDebut: 2028 }
    ];

    let stockEnseignantsCourant = DONNEES_HISTORIQUES_5_ANS[4].enseignantsEnPoste;

    const projections: ProjectionAnnee3Ans[] = anneesFutures.map((anneeObj, idx) => {
      const x = anneeObj.anneeIndex;
      const boostProgressif = Math.pow(facteurScenario, idx + 1);

      const effectifPrimaire = Math.round((regPrimaire.pente * x + regPrimaire.ordonnee) * boostProgressif);
      const effectifCollege = Math.round((regCollege.pente * x + regCollege.ordonnee) * boostProgressif);
      const effectifLycee = Math.round((regLycee.pente * x + regLycee.ordonnee) * boostProgressif);
      const effectifTechnique = Math.round((regTechnique.pente * x + regTechnique.ordonnee) * boostProgressif);
      const effectifFrancoArabe = Math.round((regFrancoArabe.pente * x + regFrancoArabe.ordonnee) * boostProgressif);
      const effectifTotal = effectifPrimaire + effectifCollege + effectifLycee + effectifTechnique;

      // Calcul des besoins théoriques en enseignants par cycle pour atteindre les ratios cibles
      const besoinsTheoriquesPrimaire = Math.round(effectifPrimaire / params.ratioCiblePrimaire);
      const besoinsTheoriquesCollege = Math.round(effectifCollege / params.ratioCibleCollege);
      const besoinsTheoriquesLycee = Math.round(effectifLycee / params.ratioCibleLycee);
      const besoinsTheoriquesTechnique = Math.round(effectifTechnique / 18); // Ratio technique cible = 18:1

      const stockRequisTotal =
        besoinsTheoriquesPrimaire + besoinsTheoriquesCollege + besoinsTheoriquesLycee + besoinsTheoriquesTechnique;

      // Départs à la retraite calculés sur le stock en poste
      const departsRetraite = Math.round(stockEnseignantsCourant * (params.tauxDepartRetraiteAnnuelPct / 100));
      const attrition = Math.round(stockEnseignantsCourant * (params.tauxAttritionAnnuelPct / 100));

      // Création nette requise pour converger vers la cible
      const ecartStock = Math.max(0, stockRequisTotal - stockEnseignantsCourant);
      // Répartition de l'écart sur les 3 ans selon taux de résorption
      const partAnnuelleResorption = (params.tauxResorptionDeficitPct / 100) / 3;
      const creationsNettes = Math.round(ecartStock * partAnnuelleResorption + (stockRequisTotal - stockEnseignantsCourant) * 0.12);

      const totalRecrutement = creationsNettes + departsRetraite + attrition;

      // Répartition par cycle
      const partPrimaire = besoinsTheoriquesPrimaire / stockRequisTotal;
      const partCollege = besoinsTheoriquesCollege / stockRequisTotal;
      const partLycee = besoinsTheoriquesLycee / stockRequisTotal;
      const partTechnique = besoinsTheoriquesTechnique / stockRequisTotal;

      const recPrimaire = Math.round(totalRecrutement * partPrimaire);
      const recCollege = Math.round(totalRecrutement * partCollege);
      const recLycee = Math.round(totalRecrutement * partLycee);
      const recTechnique = totalRecrutement - (recPrimaire + recCollege + recLycee);

      // Impact financier (Salaire moyen instituteur / prof = ~2.2M FCFA/an; Coût formation initiale ENI/ENS = 650 000 FCFA)
      const impactMasseSalariale = Math.round((totalRecrutement * 2.25)); // en Millions FCFA
      const coutFormationInitiale = Math.round((totalRecrutement * 0.75));

      // Mise à jour de l'état pour l'année suivante
      stockEnseignantsCourant += creationsNettes;

      return {
        anneeScolaire: anneeObj.anneeScolaire,
        anneeIndex: anneeObj.anneeIndex,
        anneeDebut: anneeObj.anneeDebut,
        isProjection: true,
        effectifPrimaireProjete: effectifPrimaire,
        effectifCollegeProjete: effectifCollege,
        effectifLyceeProjete: effectifLycee,
        effectifTechniqueProjete: effectifTechnique,
        effectifFrancoArabeProjete: effectifFrancoArabe,
        effectifTotalProjete: effectifTotal,
        stockEnseignantsRequisTotal: stockRequisTotal,
        creationsNettesPostes: creationsNettes,
        remplacementsDepartsRetraite: departsRetraite,
        remplacementsAttrition: attrition,
        totalRecrutementRequis: totalRecrutement,
        recrutementPrimaire: recPrimaire,
        recrutementCollege: recCollege,
        recrutementLycee: recLycee,
        recrutementTechnique: recTechnique,
        impactMasseSalarialeMillionsFcfa: impactMasseSalariale,
        coutFormationInitialeMillionsFcfa: coutFormationInitiale
      };
    });

    const totalRecrutements3Ans = projections.reduce((acc, p) => acc + p.totalRecrutementRequis, 0);

    // Répartition Régionale triennale pondérée par les 8 DRENs du Niger
    const regionsConfig = [
      { region: 'Maradi', dren: 'DREN Maradi', stock: 24200, deficit: 3400, partPression: 23.5, tension: 'CRITIQUE' as const },
      { region: 'Zinder', dren: 'DREN Zinder', stock: 23100, deficit: 3100, partPression: 22.0, tension: 'CRITIQUE' as const },
      { region: 'Tahoua', dren: 'DREN Tahoua', stock: 18700, deficit: 2200, partPression: 17.5, tension: 'FORTE' as const },
      { region: 'Tillabéri', dren: 'DREN Tillabéri', stock: 16500, deficit: 1900, partPression: 15.0, tension: 'FORTE' as const },
      { region: 'Dosso', dren: 'DREN Dosso', stock: 12100, deficit: 1100, partPression: 10.5, tension: 'MODEREE' as const },
      { region: 'Niamey', dren: 'DREN Niamey', stock: 10400, deficit: 450, partPression: 5.5, tension: 'MODEREE' as const },
      { region: 'Diffa', dren: 'DREN Diffa', stock: 3900, deficit: 550, partPression: 3.5, tension: 'FORTE' as const },
      { region: 'Agadez', dren: 'DREN Agadez', stock: 3100, deficit: 320, partPression: 2.5, tension: 'MODEREE' as const }
    ];

    const repartitionRegionale: RepartitionRegionale3Ans[] = regionsConfig.map((r) => {
      const part = r.partPression / 100;
      const rec1 = Math.round(projections[0].totalRecrutementRequis * part);
      const rec2 = Math.round(projections[1].totalRecrutementRequis * part);
      const rec3 = Math.round(projections[2].totalRecrutementRequis * part);
      return {
        region: r.region,
        dren: r.dren,
        stockActuelEnseignants: r.stock,
        deficitActuelConstate: r.deficit,
        partPressionDemographique: r.partPression,
        recrutement2026_2027: rec1,
        recrutement2027_2028: rec2,
        recrutement2028_2029: rec3,
        totalTriennal: rec1 + rec2 + rec3,
        statutTension: r.tension
      };
    });

    // Répartition Disciplinaire pour le Secondaire et Technique
    const disciplinesConfig: Array<{
      discipline: string;
      cycle: 'PRIMAIRE' | 'SECONDAIRE_COLLEGE' | 'SECONDAIRE_LYCEE' | 'TECHNIQUE';
      deficit: number;
      part: number;
      urgence: 'URGENCE_ABSOLUE' | 'PRIORITE_HAUTE' | 'STANDARD';
    }> = [
      { discipline: 'Instituteurs Polyvalents Fondamental 1', cycle: 'PRIMAIRE', deficit: 6800, part: 58.0, urgence: 'URGENCE_ABSOLUE' },
      { discipline: 'Mathématiques (Secondaire)', cycle: 'SECONDAIRE_COLLEGE', deficit: 1450, part: 11.5, urgence: 'URGENCE_ABSOLUE' },
      { discipline: 'Sciences Physiques & SVT', cycle: 'SECONDAIRE_COLLEGE', deficit: 1120, part: 9.0, urgence: 'URGENCE_ABSOLUE' },
      { discipline: 'Français / Lettres Modernes', cycle: 'SECONDAIRE_COLLEGE', deficit: 980, part: 8.0, urgence: 'PRIORITE_HAUTE' },
      { discipline: 'Enseignement Franco-Arabe & Bilingue', cycle: 'PRIMAIRE', deficit: 750, part: 5.5, urgence: 'PRIORITE_HAUTE' },
      { discipline: 'Anglais (Secondaire)', cycle: 'SECONDAIRE_LYCEE', deficit: 420, part: 3.5, urgence: 'STANDARD' },
      { discipline: 'Génie Mécanique, Électrique & Agro-pastoral', cycle: 'TECHNIQUE', deficit: 380, part: 2.5, urgence: 'PRIORITE_HAUTE' },
      { discipline: 'Histoire-Géo & Philosophie', cycle: 'SECONDAIRE_LYCEE', deficit: 260, part: 2.0, urgence: 'STANDARD' }
    ];

    const repartitionDisciplinaire: RepartitionDisciplinaire3Ans[] = disciplinesConfig.map((d) => {
      const total = Math.round(totalRecrutements3Ans * (d.part / 100));
      return {
        discipline: d.discipline,
        cycle: d.cycle,
        deficitIdentifie: d.deficit,
        partBesoin: d.part,
        besoinAnnuelMoyen: Math.round(total / 3),
        totalTriennal: total,
        statutUrgence: d.urgence
      };
    });

    const creationsNettesTotal = projections.reduce((acc, p) => acc + p.creationsNettesPostes, 0);
    const remplacementsRetraiteTotal = projections.reduce((acc, p) => acc + p.remplacementsDepartsRetraite, 0);
    const remplacementsAttritionTotal = projections.reduce((acc, p) => acc + p.remplacementsAttrition, 0);
    const budgetGlobalMilliardsFcfa = Math.round(
      projections.reduce((acc, p) => acc + p.impactMasseSalarialeMillionsFcfa + p.coutFormationInitialeMillionsFcfa, 0) / 1000
    );

    return {
      projections,
      repartitionRegionale,
      repartitionDisciplinaire,
      r2Global: parseFloat(((regPrimaire.r2 + regCollege.r2 + regLycee.r2) / 3).toFixed(3)),
      tauxCroissanceAnnuelMoyen: 5.4,
      syntheseTriennale: {
        totalRecrutements3Ans,
        creationsNettesTotal,
        remplacementsRetraiteTotal,
        remplacementsAttritionTotal,
        budgetGlobalMilliardsFcfa,
        effectifEleves2029: projections[2].effectifTotalProjete
      }
    };
  }
}
