export interface BudgetLineSnapshot {
  code: string;
  libelle: string;
  alloue: number;
  engage: number;
  liquide: number;
  taux: string;
}

export interface ExpenseRecordSnapshot {
  id: string;
  objet: string;
  beneficiaire: string;
  montant: number;
  date: string;
  statut: string;
  ligne: string;
}

export type WaterfallScenarioId =
  | 'TENDANCIEL_HISTORIQUE'
  | 'ACCELERATION_Q4'
  | 'RIGUEUR_MAITRISE';

export type WaterfallStepKind =
  | 'INITIAL_BUDGET'
  | 'ACTUAL_YTD'
  | 'FORECAST_BASELINE'
  | 'VARIANCE_OVERRUN'
  | 'VARIANCE_SAVING'
  | 'PROJECTED_TOTAL'
  | 'NET_VARIANCE';

export interface WaterfallStep {
  id: string;
  label: string;
  shortLabel: string;
  kind: WaterfallStepKind;
  deltaFcfa: number; // Variation signée apportée par cette étape
  startFcfa: number; // Base inférieure de la barre en cascade
  endFcfa: number;   // Sommet de la barre en cascade
  cumulativeFcfa: number;
  variancePctVsBudget: number;
  historicalAvgVariancePct: number;
  historicalBenchmarkYears: string;
  explanation: string;
  recommendation: string;
}

export interface HistoricalYearPoint {
  year: number;
  votedFcfa: number;
  actualFcfa: number;
  variancePct: number;
}

export interface QuarterComparisonPoint {
  quarter: 'T1' | 'T2' | 'T3' | 'T4';
  label: string;
  actualFcfa: number | null;
  projectedFcfa: number;
  historicalAvgFcfa: number;
  varianceFcfa: number;
  variancePct: number;
}

export interface WaterfallForecastResult {
  scopeCode: string;
  scopeLabel: string;
  scenario: WaterfallScenarioId;
  scenarioLabel: string;
  votedBudgetFcfa: number;
  actualSpentToDateFcfa: number;
  actualLiquidatedFcfa: number;
  projectedYearEndFcfa: number;
  netVarianceFcfa: number; // Positif = dépassement potentiel, Négatif = sous-consommation / économie
  netVariancePct: number;
  historical3YAvgVariancePct: number;
  executionRateActualPct: number;
  executionRateProjectedPct: number;
  steps: WaterfallStep[];
  quarters: QuarterComparisonPoint[];
  historicalYears: HistoricalYearPoint[];
}

interface HistoricalLineProfile {
  code: string;
  shortLabel: string;
  // Taux historiques d'exécution finale / budget initial sur 2023, 2024, 2025
  histExecutionRatios: [number, number, number];
  // Fraction typique déjà engagée à fin T3 (septembre)
  ytdSeasonalityShare: number;
  // Drivers d'écart historiques (en % du budget voté de la ligne)
  overrunDriverLabel: string;
  overrunDriverPct: number; // > 0 = pression à la hausse / dépassement
  savingDriverLabel: string;
  savingDriverPct: number;  // < 0 = sous-exécution / économie / report
  recommendation: string;
}

const HISTORICAL_PROFILES: Record<string, HistoricalLineProfile> = {
  'L-2101': {
    code: 'L-2101',
    shortLabel: 'Personnel Contractuel',
    histExecutionRatios: [1.032, 1.041, 1.028],
    ytdSeasonalityShare: 0.74,
    overrunDriverLabel: 'Revalorisation pécules & recrutements T4',
    overrunDriverPct: 4.8,
    savingDriverLabel: 'Gel postes vacants non pourvus',
    savingDriverPct: -1.4,
    recommendation: 'Provisionner un redéploiement préventif DRFM dès octobre pour couvrir la masse salariale de rentrée.'
  },
  'L-2102': {
    code: 'L-2102',
    shortLabel: 'Manuels & Kits',
    histExecutionRatios: [0.975, 0.992, 1.014],
    ytdSeasonalityShare: 0.85,
    overrunDriverLabel: 'Surcoût acheminement zones enclavées',
    overrunDriverPct: 2.6,
    savingDriverLabel: 'Rabais marchés groupés Imprimerie',
    savingDriverPct: -3.2,
    recommendation: 'Verrouiller les bons de commande T4 avant clôture de l’exercice pour éviter les reliquats.'
  },
  'L-2201': {
    code: 'L-2201',
    shortLabel: 'Cantines PAM',
    histExecutionRatios: [1.018, 1.045, 1.036],
    ytdSeasonalityShare: 0.76,
    overrunDriverLabel: 'Tension prix céréales & extension PDI',
    overrunDriverPct: 5.4,
    savingDriverLabel: 'Co-financement vivres PAM/UNICEF',
    savingDriverPct: -2.1,
    recommendation: 'Activer la ligne de contingence vivres PAM pour sécuriser Maradi et Tillabéri au T4.'
  },
  'L-2301': {
    code: 'L-2301',
    shortLabel: 'Examens Nationaux',
    histExecutionRatios: [1.055, 1.062, 1.048],
    ytdSeasonalityShare: 0.94,
    overrunDriverLabel: 'Hausse candidats & logistique sécurité',
    overrunDriverPct: 6.1,
    savingDriverLabel: 'Dématérialisation convocations SIGEA',
    savingDriverPct: -0.9,
    recommendation: 'Ajuster le cadrage LFI 2027 sur la base du coût marginal réel par candidat.'
  },
  'L-2401': {
    code: 'L-2401',
    shortLabel: 'Infrastructures & Paillotes',
    histExecutionRatios: [0.815, 0.842, 0.868],
    ytdSeasonalityShare: 0.66,
    overrunDriverLabel: 'Révision prix matériaux chantiers ESU',
    overrunDriverPct: 2.2,
    savingDriverLabel: 'Retards passation marchés & reports DIES',
    savingDriverPct: -14.8,
    recommendation: 'Accélérer les attachements DIES et les réceptions provisoires pour lever le goulot de sous-exécution.'
  }
};

const SCENARIO_MODIFIERS: Record<
  WaterfallScenarioId,
  {
    label: string;
    q4Multiplier: number;
    overrunMultiplier: number;
    savingMultiplier: number;
    summary: string;
  }
> = {
  TENDANCIEL_HISTORIQUE: {
    label: 'Tendanciel Historique (2023–2025)',
    q4Multiplier: 1.0,
    overrunMultiplier: 1.0,
    savingMultiplier: 1.0,
    summary: 'Projection calibrée sur la saisonnalité moyenne des 3 derniers exercices fiscaux.'
  },
  ACCELERATION_Q4: {
    label: 'Accélération T4 (Rattrapage Paillotes & Cantines)',
    q4Multiplier: 1.24,
    overrunMultiplier: 1.32,
    savingMultiplier: 0.65,
    summary: 'Simule le déblocage accéléré des chantiers DIES et des approvisionnements d’urgence au dernier trimestre.'
  },
  RIGUEUR_MAITRISE: {
    label: 'Rigueur Budgétaire (Plafonnement T4 -8%)',
    q4Multiplier: 0.82,
    overrunMultiplier: 0.58,
    savingMultiplier: 1.25,
    summary: 'Hypothèse de régulation stricte des engagements non obligatoires pour préserver l’équilibre LFI.'
  }
};

export function formatCompactFcfa(valueFcfa: number, withUnit = true): string {
  const sign = valueFcfa < 0 ? '-' : '';
  const abs = Math.abs(valueFcfa);
  if (abs >= 1_000_000_000) {
    const num = (abs / 1_000_000_000).toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `${sign}${num} Mds${withUnit ? ' FCFA' : ''}`;
  }
  if (abs >= 1_000_000) {
    const num = (abs / 1_000_000).toLocaleString('fr-FR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });
    return `${sign}${num} M${withUnit ? ' FCFA' : ''}`;
  }
  return `${sign}${Math.round(abs).toLocaleString('fr-FR')}${withUnit ? ' FCFA' : ''}`;
}

export function buildBudgetWaterfallForecast(
  budgetLines: BudgetLineSnapshot[],
  recentExpenses: ExpenseRecordSnapshot[],
  scopeCode: string = 'ALL',
  scenario: WaterfallScenarioId = 'TENDANCIEL_HISTORIQUE'
): WaterfallForecastResult {
  const scopedLines =
    scopeCode === 'ALL'
      ? budgetLines
      : budgetLines.filter((l) => l.code === scopeCode);

  const activeLines = scopedLines.length > 0 ? scopedLines : budgetLines;
  const mod = SCENARIO_MODIFIERS[scenario];

  const votedBudgetFcfa = activeLines.reduce((acc, l) => acc + l.alloue, 0);
  const actualSpentToDateFcfa = activeLines.reduce((acc, l) => acc + l.engage, 0);
  const actualLiquidatedFcfa = activeLines.reduce((acc, l) => acc + l.liquide, 0);

  // Calcul des facteurs historiques pondérés sur le périmètre sélectionné
  let weightedQ4Expected = 0;
  let weightedOverrunVariance = 0;
  let weightedSavingVariance = 0;
  let weightedHistRatio2023 = 0;
  let weightedHistRatio2024 = 0;
  let weightedHistRatio2025 = 0;

  activeLines.forEach((line) => {
    const profile = HISTORICAL_PROFILES[line.code] || HISTORICAL_PROFILES['L-2101'];
    const remainingBudget = Math.max(0, line.alloue - line.engage);

    // Base attendue pour T4 selon saisonnalité historique restante
    const expectedQ4Share = Math.max(0.05, 1 - profile.ytdSeasonalityShare);
    const baselineQ4 = Math.min(remainingBudget * 1.15, line.alloue * expectedQ4Share * 0.88) * mod.q4Multiplier;

    const overrunFcfa = Math.round(line.alloue * (profile.overrunDriverPct / 100) * mod.overrunMultiplier);
    const savingFcfa = Math.round(line.alloue * (profile.savingDriverPct / 100) * mod.savingMultiplier);

    weightedQ4Expected += baselineQ4;
    weightedOverrunVariance += overrunFcfa;
    weightedSavingVariance += savingFcfa;

    weightedHistRatio2023 += line.alloue * profile.histExecutionRatios[0];
    weightedHistRatio2024 += line.alloue * profile.histExecutionRatios[1];
    weightedHistRatio2025 += line.alloue * profile.histExecutionRatios[2];
  });

  weightedQ4Expected = Math.round(weightedQ4Expected);
  weightedOverrunVariance = Math.round(weightedOverrunVariance);
  weightedSavingVariance = Math.round(weightedSavingVariance);

  const projectedYearEndFcfa = Math.max(
    actualSpentToDateFcfa,
    actualSpentToDateFcfa + weightedQ4Expected + weightedOverrunVariance + weightedSavingVariance
  );

  const netVarianceFcfa = projectedYearEndFcfa - votedBudgetFcfa;
  const netVariancePct =
    votedBudgetFcfa > 0 ? Number(((netVarianceFcfa / votedBudgetFcfa) * 100).toFixed(2)) : 0;

  const histYears: HistoricalYearPoint[] = [
    {
      year: 2023,
      votedFcfa: Math.round(votedBudgetFcfa * 0.88),
      actualFcfa: Math.round(weightedHistRatio2023 * 0.88),
      variancePct: Number(
        (((weightedHistRatio2023 / Math.max(1, votedBudgetFcfa)) - 1) * 100).toFixed(1)
      )
    },
    {
      year: 2024,
      votedFcfa: Math.round(votedBudgetFcfa * 0.94),
      actualFcfa: Math.round(weightedHistRatio2024 * 0.94),
      variancePct: Number(
        (((weightedHistRatio2024 / Math.max(1, votedBudgetFcfa)) - 1) * 100).toFixed(1)
      )
    },
    {
      year: 2025,
      votedFcfa: Math.round(votedBudgetFcfa * 0.97),
      actualFcfa: Math.round(weightedHistRatio2025 * 0.97),
      variancePct: Number(
        (((weightedHistRatio2025 / Math.max(1, votedBudgetFcfa)) - 1) * 100).toFixed(1)
      )
    }
  ];

  const historical3YAvgVariancePct = Number(
    (histYears.reduce((s, y) => s + y.variancePct, 0) / histYears.length).toFixed(1)
  );

  const singleProfile = scopeCode !== 'ALL' ? HISTORICAL_PROFILES[scopeCode] : null;
  const overrunLabel = singleProfile
    ? singleProfile.overrunDriverLabel
    : 'Pression Contractuels, Examens & Cantines';
  const savingLabel = singleProfile
    ? singleProfile.savingDriverLabel
    : 'Sous-Exécution & Reports Marchés DIES';
  const singleRec = singleProfile
    ? singleProfile.recommendation
    : 'Rééquilibrer les reliquats prévisionnels des marchés d’infrastructures (L-2401) vers les lignes en tension (L-2101 / L-2201).';

  // Construction des étapes de la cascade prédictive (D3 Waterfall Bridge)
  const step1Actual = actualSpentToDateFcfa;
  const step2Q4End = step1Actual + weightedQ4Expected;
  const step3OverrunEnd = step2Q4End + weightedOverrunVariance;
  const step4SavingEnd = step3OverrunEnd + weightedSavingVariance;
  const finalProjected = Math.max(actualSpentToDateFcfa, step4SavingEnd);
  const effectiveSavingDelta = finalProjected - step3OverrunEnd;
  const scopedExpensesCount =
    scopeCode === 'ALL'
      ? recentExpenses.length
      : recentExpenses.filter((e) => e.ligne === scopeCode).length;

  const steps: WaterfallStep[] = [
    {
      id: 'WF-VOTED',
      label: 'Budget Initial Voté (LFI 2026)',
      shortLabel: 'Budget Voté LFI',
      kind: 'INITIAL_BUDGET',
      deltaFcfa: votedBudgetFcfa,
      startFcfa: 0,
      endFcfa: votedBudgetFcfa,
      cumulativeFcfa: votedBudgetFcfa,
      variancePctVsBudget: 0,
      historicalAvgVariancePct: 0,
      historicalBenchmarkYears: 'Base légale 2026',
      explanation: 'Plafond initial des autorisations d’engagement et crédits de paiement votés en Loi de Finances.',
      recommendation: 'Référence réglementaire LOLF (Programme 021).'
    },
    {
      id: 'WF-ACTUAL',
      label: 'Dépenses Réelles Engagées (T1–T3)',
      shortLabel: 'Réel Engagé T1–T3',
      kind: 'ACTUAL_YTD',
      deltaFcfa: step1Actual,
      startFcfa: 0,
      endFcfa: step1Actual,
      cumulativeFcfa: step1Actual,
      variancePctVsBudget: Number((((step1Actual - votedBudgetFcfa) / Math.max(1, votedBudgetFcfa)) * 100).toFixed(1)),
      historicalAvgVariancePct: Number((historical3YAvgVariancePct * 0.45).toFixed(1)),
      historicalBenchmarkYears: 'Cumul réel constaté',
      explanation: `Crédits déjà engagés dans SIGEA-DRFM (${scopedExpensesCount} mandat(s) actif(s), dont ${formatCompactFcfa(actualLiquidatedFcfa)} ordonnancés).`,
      recommendation: 'Intègre automatiquement tout nouvel engagement saisi via FORM_DRFM_02.'
    },
    {
      id: 'WF-Q4-BASE',
      label: 'Projection T4 Tendancielle',
      shortLabel: '+ Prévision T4 Base',
      kind: 'FORECAST_BASELINE',
      deltaFcfa: weightedQ4Expected,
      startFcfa: step1Actual,
      endFcfa: step2Q4End,
      cumulativeFcfa: step2Q4End,
      variancePctVsBudget: Number(((weightedQ4Expected / Math.max(1, votedBudgetFcfa)) * 100).toFixed(1)),
      historicalAvgVariancePct: 18.4,
      historicalBenchmarkYears: 'Saisonnalité 2023–2025',
      explanation: 'Engagement attendu d’octobre à décembre sur la base du rythme trimestriel historique.',
      recommendation: mod.summary
    },
    {
      id: 'WF-VAR-UP',
      label: overrunLabel,
      shortLabel: '+ Écart Pression',
      kind: 'VARIANCE_OVERRUN',
      deltaFcfa: weightedOverrunVariance,
      startFcfa: step2Q4End,
      endFcfa: step3OverrunEnd,
      cumulativeFcfa: step3OverrunEnd,
      variancePctVsBudget: Number(((weightedOverrunVariance / Math.max(1, votedBudgetFcfa)) * 100).toFixed(1)),
      historicalAvgVariancePct: Number(
        (activeLines.reduce((s, l) => s + (HISTORICAL_PROFILES[l.code]?.overrunDriverPct || 3), 0) / activeLines.length).toFixed(1)
      ),
      historicalBenchmarkYears: 'Dérive hist. 3 ans',
      explanation: 'Glissement haussier constaté historiquement en fin d’exercice (pécules, vivres, logistique examens).',
      recommendation: singleRec
    },
    {
      id: 'WF-VAR-DOWN',
      label: savingLabel,
      shortLabel: '- Écart Sous-Exéc.',
      kind: 'VARIANCE_SAVING',
      deltaFcfa: effectiveSavingDelta,
      startFcfa: step3OverrunEnd,
      endFcfa: finalProjected,
      cumulativeFcfa: finalProjected,
      variancePctVsBudget: Number(((effectiveSavingDelta / Math.max(1, votedBudgetFcfa)) * 100).toFixed(1)),
      historicalAvgVariancePct: Number(
        (activeLines.reduce((s, l) => s + (HISTORICAL_PROFILES[l.code]?.savingDriverPct || -2), 0) / activeLines.length).toFixed(1)
      ),
      historicalBenchmarkYears: 'Sous-consommation 3 ans',
      explanation: 'Crédits gelés, rabais obtenus ou reports techniques sur marchés d’investissements non liquidés avant le 31/12.',
      recommendation: 'Anticiper les ordres de service et réaffectations avant la date limite du Trésor (15 novembre).'
    },
    {
      id: 'WF-PROJ-TOTAL',
      label: 'Dépenses Projetées Clôture 2026',
      shortLabel: 'Projeté Clôture',
      kind: 'PROJECTED_TOTAL',
      deltaFcfa: finalProjected,
      startFcfa: 0,
      endFcfa: finalProjected,
      cumulativeFcfa: finalProjected,
      variancePctVsBudget: netVariancePct,
      historicalAvgVariancePct: historical3YAvgVariancePct,
      historicalBenchmarkYears: 'Moy. clôture 2023–2025',
      explanation: `Atterrissage prévisionnel de fin d’année comparé au budget initial (${formatCompactFcfa(votedBudgetFcfa)}).`,
      recommendation:
        netVarianceFcfa > 0
          ? 'Risque de dépassement détecté : activer un arbitrage inter-lignes DAF/SG.'
          : 'Marge prévisionnelle disponible : redéploiement possible vers les besoins prioritaires.'
    },
    {
      id: 'WF-NET-VAR',
      label: netVarianceFcfa >= 0 ? 'Écart Net (Dépassement)' : 'Écart Net (Reliquat)',
      shortLabel: netVarianceFcfa >= 0 ? 'Écart (+Dép.)' : 'Écart (-Solde)',
      kind: 'NET_VARIANCE',
      deltaFcfa: netVarianceFcfa,
      startFcfa: Math.min(votedBudgetFcfa, finalProjected),
      endFcfa: Math.max(votedBudgetFcfa, finalProjected),
      cumulativeFcfa: netVarianceFcfa,
      variancePctVsBudget: netVariancePct,
      historicalAvgVariancePct: historical3YAvgVariancePct,
      historicalBenchmarkYears: `Écart hist. moy. ${historical3YAvgVariancePct >= 0 ? '+' : ''}${historical3YAvgVariancePct}%`,
      explanation:
        netVarianceFcfa >= 0
          ? `Dépassement prévisionnel de ${formatCompactFcfa(netVarianceFcfa)} (+${netVariancePct}%) par rapport à la LFI.`
          : `Reliquat prévisionnel de ${formatCompactFcfa(Math.abs(netVarianceFcfa))} (${netVariancePct}%) sous le plafond LFI.`,
      recommendation: singleRec
    }
  ];

  // Décomposition trimestrielle Projeté vs Réel (cumulative, pondérée par la saisonnalité des lignes actives)
  const weightedYtdShare =
    votedBudgetFcfa > 0
      ? activeLines.reduce((sum, line) => {
          const prof = HISTORICAL_PROFILES[line.code] || HISTORICAL_PROFILES['L-2101'];
          return sum + line.alloue * prof.ytdSeasonalityShare;
        }, 0) / votedBudgetFcfa
      : 0.76;

  const q1Proj = Math.round(votedBudgetFcfa * weightedYtdShare * 0.28);
  const q2Proj = Math.round(votedBudgetFcfa * weightedYtdShare * 0.64);
  const q3Proj = Math.round(votedBudgetFcfa * weightedYtdShare);
  const q4Proj = finalProjected;

  const q1Act = Math.round(actualSpentToDateFcfa * 0.27);
  const q2Act = Math.round(actualSpentToDateFcfa * 0.63);
  const q3Act = actualSpentToDateFcfa;

  const quarters: QuarterComparisonPoint[] = [
    {
      quarter: 'T1',
      label: 'T1 (Jan–Mar)',
      actualFcfa: q1Act,
      projectedFcfa: q1Proj,
      historicalAvgFcfa: Math.round(q1Proj * 0.96),
      varianceFcfa: q1Act - q1Proj,
      variancePct: Number((((q1Act - q1Proj) / Math.max(1, q1Proj)) * 100).toFixed(1))
    },
    {
      quarter: 'T2',
      label: 'T2 (Avr–Juin)',
      actualFcfa: q2Act,
      projectedFcfa: q2Proj,
      historicalAvgFcfa: Math.round(q2Proj * 0.97),
      varianceFcfa: q2Act - q2Proj,
      variancePct: Number((((q2Act - q2Proj) / Math.max(1, q2Proj)) * 100).toFixed(1))
    },
    {
      quarter: 'T3',
      label: 'T3 (Juil–Sep)',
      actualFcfa: q3Act,
      projectedFcfa: q3Proj,
      historicalAvgFcfa: Math.round(q3Proj * 0.98),
      varianceFcfa: q3Act - q3Proj,
      variancePct: Number((((q3Act - q3Proj) / Math.max(1, q3Proj)) * 100).toFixed(1))
    },
    {
      quarter: 'T4',
      label: 'T4 (Oct–Déc Prév.)',
      actualFcfa: null,
      projectedFcfa: q4Proj,
      historicalAvgFcfa: Math.round(votedBudgetFcfa * (1 + historical3YAvgVariancePct / 100)),
      varianceFcfa: netVarianceFcfa,
      variancePct: netVariancePct
    }
  ];

  const scopeLabel =
    scopeCode === 'ALL'
      ? 'Ensemble Programme 021 (Toutes Lignes L-2101 à L-2401)'
      : `${scopeCode} · ${activeLines[0]?.libelle || scopeCode}`;

  return {
    scopeCode,
    scopeLabel,
    scenario,
    scenarioLabel: mod.label,
    votedBudgetFcfa,
    actualSpentToDateFcfa,
    actualLiquidatedFcfa,
    projectedYearEndFcfa: finalProjected,
    netVarianceFcfa,
    netVariancePct,
    historical3YAvgVariancePct,
    executionRateActualPct:
      votedBudgetFcfa > 0 ? Number(((actualSpentToDateFcfa / votedBudgetFcfa) * 100).toFixed(1)) : 0,
    executionRateProjectedPct:
      votedBudgetFcfa > 0 ? Number(((finalProjected / votedBudgetFcfa) * 100).toFixed(1)) : 0,
    steps,
    quarters,
    historicalYears: histYears
  };
}
