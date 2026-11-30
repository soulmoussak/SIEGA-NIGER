/**
 * SIGEA-MEN Niger - Moteur d'Analyse Statistique Avancée & Corrélations (D3.js)
 * Modélisation économétrique & statistique (Pearson r, Régression MCO, Intervalle de confiance 95%,
 * Projections pluriannuelles 2026-2029) croisant :
 * - Ressources budgétaires (dotation/élève kFCFA, taux d'exécution LOLF)
 * - Ratio personnel/élèves (STR)
 * - Résultats pédagogiques & continuité en zone de crise
 */

import { VeilleIntelligenceService } from './veilleIntelligenceService';

export type StatScope = 'ALL' | 'DREN' | 'COMMUNE';

export type StatVariableKey =
  | 'budgetParEleveKFcfa'
  | 'tauxExecutionBudgetPct'
  | 'ratioElevesPersonnel'
  | 'tauxReussitePedagogiquePct'
  | 'tauxContinuitePedagogiquePct'
  | 'tauxAchevementPct';

export interface StatVariableMeta {
  key: StatVariableKey;
  label: string;
  shortLabel: string;
  unit: string;
  description: string;
  invertBetter?: boolean;
}

export const STAT_VARIABLES: StatVariableMeta[] = [
  {
    key: 'budgetParEleveKFcfa',
    label: 'Ressources Budgétaires / Élève',
    shortLabel: 'Budget/Élève',
    unit: 'kFCFA',
    description: 'Allocation annuelle consolidée (personnel, kits, cantines, fonctionnement) par élève inscrit'
  },
  {
    key: 'tauxExecutionBudgetPct',
    label: 'Exécution Budgétaire LOLF',
    shortLabel: 'Exéc. Budget',
    unit: '%',
    description: 'Taux d\'exécution réelle des crédits délégués sur la ligne territoriale'
  },
  {
    key: 'ratioElevesPersonnel',
    label: 'Ratio Élèves / Personnel (STR)',
    shortLabel: 'Ratio STR',
    unit: 'él./ens.',
    description: 'Charge d\'encadrement en classe (norme nationale cible : 40:1)',
    invertBetter: true
  },
  {
    key: 'tauxReussitePedagogiquePct',
    label: 'Résultats Pédagogiques (Examens & Acquis)',
    shortLabel: 'Résultats Pédag.',
    unit: '%',
    description: 'Taux composite de réussite CFEPD/BEPC/BAC et maîtrise des savoirs fondamentaux'
  },
  {
    key: 'tauxContinuitePedagogiquePct',
    label: 'Continuité Pédagogique',
    shortLabel: 'Continuité',
    unit: '%',
    description: 'Maintien effectif des apprentissages (présentiel, ETAPE, radio, Kolibri) sur l\'année'
  },
  {
    key: 'tauxAchevementPct',
    label: 'Taux d\'Achèvement Scolaire',
    shortLabel: 'Achèvement',
    unit: '%',
    description: 'Proportion d\'élèves achevant le cycle sans abandon ni déscolarisation'
  }
];

export interface TerritorialStatObservation {
  id: string;
  label: string;
  region: string;
  scope: 'DREN' | 'COMMUNE';
  niveauRisque: 'CRITIQUE' | 'ELEVE' | 'MODERE' | 'FAIBLE';
  effectifsEleves: number;
  elevesPdiRefugies: number;
  budgetParEleveKFcfa: number;
  tauxExecutionBudgetPct: number;
  ratioElevesPersonnel: number;
  tauxReussitePedagogiquePct: number;
  tauxContinuitePedagogiquePct: number;
  tauxAchevementPct: number;
}

export interface RegressionSummary {
  xKey: StatVariableKey;
  yKey: StatVariableKey;
  n: number;
  pearsonR: number;
  rSquared: number;
  slope: number;
  intercept: number;
  rmse: number;
  tStat: number;
  pValueLabel: string;
  strengthLabel: string;
  directionLabel: string;
  xMean: number;
  yMean: number;
  minX: number;
  maxX: number;
  bandPoints: {
    x: number;
    yHat: number;
    ciLow: number;
    ciHigh: number;
  }[];
  residuals: {
    id: string;
    label: string;
    region: string;
    actualY: number;
    predictedY: number;
    residual: number;
  }[];
}

export interface CorrelationCell {
  rowKey: StatVariableKey;
  colKey: StatVariableKey;
  r: number;
  rSquared: number;
}

export interface StrategicSimulationParams {
  budgetDeltaPct: number; // -10 to +45 (%)
  targetStr: number; // 32 to 55
  executionGainPct: number; // 0 to +15 (%)
  continuityPackagePct: number; // 0 to +30 (%)
}

export interface ProjectionYearPoint {
  annee: number;
  baselineReussite: number;
  simulatedReussite: number;
  low95: number;
  high95: number;
  baselineContinuite: number;
  simulatedContinuite: number;
  strProj: number;
  budgetMrdsFcfa: number;
}

export interface StrategicProjectionResult {
  trajectory: ProjectionYearPoint[];
  gainReussite2029: number;
  gainContinuite2029: number;
  strReduction: number;
  coutIncrementalMrdsFcfa: number;
  elevesImpactes: number;
  elasticiteBudgetReussite: number;
  elasticiteStrReussite: number;
}

const DREN_STAT_BASE: TerritorialStatObservation[] = [
  {
    id: 'DREN-NIAMEY',
    label: 'DREN Niamey',
    region: 'Niamey',
    scope: 'DREN',
    niveauRisque: 'FAIBLE',
    effectifsEleves: 512000,
    elevesPdiRefugies: 6400,
    budgetParEleveKFcfa: 92.4,
    tauxExecutionBudgetPct: 91.5,
    ratioElevesPersonnel: 36.2,
    tauxReussitePedagogiquePct: 74.8,
    tauxContinuitePedagogiquePct: 96.4,
    tauxAchevementPct: 83.2
  },
  {
    id: 'DREN-AGADEZ',
    label: 'DREN Agadez',
    region: 'Agadez',
    scope: 'DREN',
    niveauRisque: 'MODERE',
    effectifsEleves: 148000,
    elevesPdiRefugies: 4850,
    budgetParEleveKFcfa: 86.1,
    tauxExecutionBudgetPct: 87.0,
    ratioElevesPersonnel: 38.4,
    tauxReussitePedagogiquePct: 68.5,
    tauxContinuitePedagogiquePct: 88.2,
    tauxAchevementPct: 76.1
  },
  {
    id: 'DREN-DOSSO',
    label: 'DREN Dosso',
    region: 'Dosso',
    scope: 'DREN',
    niveauRisque: 'FAIBLE',
    effectifsEleves: 564000,
    elevesPdiRefugies: 2950,
    budgetParEleveKFcfa: 74.2,
    tauxExecutionBudgetPct: 85.4,
    ratioElevesPersonnel: 42.1,
    tauxReussitePedagogiquePct: 64.9,
    tauxContinuitePedagogiquePct: 92.5,
    tauxAchevementPct: 72.4
  },
  {
    id: 'DREN-MARADI',
    label: 'DREN Maradi',
    region: 'Maradi',
    scope: 'DREN',
    niveauRisque: 'ELEVE',
    effectifsEleves: 918000,
    elevesPdiRefugies: 24300,
    budgetParEleveKFcfa: 63.8,
    tauxExecutionBudgetPct: 81.2,
    ratioElevesPersonnel: 49.5,
    tauxReussitePedagogiquePct: 57.6,
    tauxContinuitePedagogiquePct: 83.6,
    tauxAchevementPct: 65.8
  },
  {
    id: 'DREN-ZINDER',
    label: 'DREN Zinder',
    region: 'Zinder',
    scope: 'DREN',
    niveauRisque: 'MODERE',
    effectifsEleves: 842000,
    elevesPdiRefugies: 7200,
    budgetParEleveKFcfa: 66.5,
    tauxExecutionBudgetPct: 82.8,
    ratioElevesPersonnel: 47.8,
    tauxReussitePedagogiquePct: 59.2,
    tauxContinuitePedagogiquePct: 86.4,
    tauxAchevementPct: 67.3
  },
  {
    id: 'DREN-TAHOUA',
    label: 'DREN Tahoua',
    region: 'Tahoua',
    scope: 'DREN',
    niveauRisque: 'ELEVE',
    effectifsEleves: 689000,
    elevesPdiRefugies: 19800,
    budgetParEleveKFcfa: 61.9,
    tauxExecutionBudgetPct: 78.6,
    ratioElevesPersonnel: 51.4,
    tauxReussitePedagogiquePct: 54.4,
    tauxContinuitePedagogiquePct: 79.1,
    tauxAchevementPct: 61.9
  },
  {
    id: 'DREN-DIFFA',
    label: 'DREN Diffa',
    region: 'Diffa',
    scope: 'DREN',
    niveauRisque: 'CRITIQUE',
    effectifsEleves: 176000,
    elevesPdiRefugies: 46200,
    budgetParEleveKFcfa: 58.4,
    tauxExecutionBudgetPct: 74.9,
    ratioElevesPersonnel: 56.8,
    tauxReussitePedagogiquePct: 49.8,
    tauxContinuitePedagogiquePct: 71.5,
    tauxAchevementPct: 55.2
  },
  {
    id: 'DREN-TILLABERI',
    label: 'DREN Tillabéri',
    region: 'Tillabéri',
    scope: 'DREN',
    niveauRisque: 'CRITIQUE',
    effectifsEleves: 511000,
    elevesPdiRefugies: 54900,
    budgetParEleveKFcfa: 53.7,
    tauxExecutionBudgetPct: 72.1,
    ratioElevesPersonnel: 59.2,
    tauxReussitePedagogiquePct: 46.5,
    tauxContinuitePedagogiquePct: 66.8,
    tauxAchevementPct: 52.4
  }
];

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

export const StatisticalCorrelationD3Service = {
  getDataset(scope: StatScope = 'ALL', regionFilter: string = 'TOUTES'): TerritorialStatObservation[] {
    const communesKpis = VeilleIntelligenceService.getCommuneResilienceKpis();

    const communeObservations: TerritorialStatObservation[] = communesKpis.map(c => {
      const jitter = deterministicHash(c.codeCommune);
      const continuity = c.tauxContinuitePedagogiquePct;
      const ratio = c.ratioPersonnelEleves;

      const niveauRisque: TerritorialStatObservation['niveauRisque'] =
        c.niveauZone === 'ROUGE_CRITIQUE'
          ? 'CRITIQUE'
          : c.niveauZone === 'ORANGE_VIGILANCE'
          ? 'ELEVE'
          : continuity < 80
          ? 'MODERE'
          : 'FAIBLE';

      // Calcul réaliste cohérent entre allocation/élève, exécution budgétaire, STR et réussite pédagogique
      const baseBudget =
        86 -
        (ratio - 35) * 0.85 +
        (continuity - 75) * 0.28 +
        (jitter - 0.5) * 6;
      const budgetParEleveKFcfa = Number(Math.max(41, Math.min(98, baseBudget)).toFixed(1));

      const tauxExecutionBudgetPct = Number(
        Math.max(
          64,
          Math.min(95, 70 + (continuity - 55) * 0.45 + (jitter - 0.5) * 5)
        ).toFixed(1)
      );

      const reussiteRaw =
        34 +
        (budgetParEleveKFcfa - 40) * 0.44 -
        (ratio - 35) * 0.38 +
        (continuity - 60) * 0.25 +
        (jitter - 0.5) * 4.5;
      const tauxReussitePedagogiquePct = Number(Math.max(36, Math.min(81, reussiteRaw)).toFixed(1));

      const achevementRaw =
        tauxReussitePedagogiquePct + 5.5 + (continuity - 75) * 0.14;

      return {
        id: c.codeCommune,
        label: `${c.commune} (${c.region})`,
        region: c.region,
        scope: 'COMMUNE',
        niveauRisque,
        effectifsEleves: Math.max(4500, c.elevesZoneCriseTotal * 4),
        elevesPdiRefugies: c.elevesZoneCriseTotal,
        budgetParEleveKFcfa,
        tauxExecutionBudgetPct,
        ratioElevesPersonnel: ratio,
        tauxReussitePedagogiquePct,
        tauxContinuitePedagogiquePct: continuity,
        tauxAchevementPct: Number(Math.max(40, Math.min(89, achevementRaw)).toFixed(1))
      };
    });

    let all: TerritorialStatObservation[] = [];
    if (scope === 'DREN') all = [...DREN_STAT_BASE];
    else if (scope === 'COMMUNE') all = communeObservations;
    else all = [...DREN_STAT_BASE, ...communeObservations];

    if (regionFilter && regionFilter !== 'TOUTES') {
      all = all.filter(d => d.region === regionFilter);
    }
    return all;
  },

  computePearsonR(xs: number[], ys: number[]): number {
    const n = Math.min(xs.length, ys.length);
    if (n < 2) return 0;
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanY = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0;
    let denX = 0;
    let denY = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - meanX;
      const dy = ys[i] - meanY;
      num += dx * dy;
      denX += dx * dx;
      denY += dy * dy;
    }
    const den = Math.sqrt(denX * denY);
    if (den === 0) return 0;
    return Math.max(-1, Math.min(1, num / den));
  },

  computeLinearRegression(
    data: TerritorialStatObservation[],
    xKey: StatVariableKey,
    yKey: StatVariableKey
  ): RegressionSummary {
    const n = data.length;
    if (n < 2) {
      return {
        xKey,
        yKey,
        n,
        pearsonR: 0,
        rSquared: 0,
        slope: 0,
        intercept: 0,
        rmse: 0,
        tStat: 0,
        pValueLabel: 'N/A',
        strengthLabel: 'Échantillon insuffisant',
        directionLabel: 'Neutre',
        xMean: 0,
        yMean: 0,
        minX: 0,
        maxX: 100,
        bandPoints: [],
        residuals: []
      };
    }

    const xs = data.map(d => d[xKey]);
    const ys = data.map(d => d[yKey]);
    const xMean = xs.reduce((a, b) => a + b, 0) / n;
    const yMean = ys.reduce((a, b) => a + b, 0) / n;

    let sxx = 0;
    let sxy = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - xMean;
      sxx += dx * dx;
      sxy += dx * (ys[i] - yMean);
    }

    const slope = sxx === 0 ? 0 : sxy / sxx;
    const intercept = yMean - slope * xMean;
    const pearsonR = this.computePearsonR(xs, ys);
    const rSquared = pearsonR * pearsonR;

    const residuals = data.map(d => {
      const predictedY = intercept + slope * d[xKey];
      const residual = d[yKey] - predictedY;
      return {
        id: d.id,
        label: d.label,
        region: d.region,
        actualY: d[yKey],
        predictedY: Number(predictedY.toFixed(2)),
        residual: Number(residual.toFixed(2))
      };
    });

    const sse = residuals.reduce((acc, r) => acc + r.residual * r.residual, 0);
    const df = Math.max(1, n - 2);
    const s = Math.sqrt(sse / df);
    const rmse = Math.sqrt(sse / n);

    const tStat =
      Math.abs(pearsonR) >= 0.9999
        ? 99
        : Math.abs(pearsonR) * Math.sqrt(df / (1 - rSquared));

    let pValueLabel = 'p > 0.05';
    if (tStat >= 3.6) pValueLabel = 'p < 0.001 ***';
    else if (tStat >= 2.75) pValueLabel = 'p < 0.01 **';
    else if (tStat >= 2.05) pValueLabel = 'p < 0.05 *';

    const absR = Math.abs(pearsonR);
    let strengthLabel = 'Corrélation faible';
    if (absR >= 0.8) strengthLabel = 'Très forte corrélation';
    else if (absR >= 0.6) strengthLabel = 'Forte corrélation';
    else if (absR >= 0.35) strengthLabel = 'Corrélation modérée';

    const directionLabel =
      pearsonR > 0.05 ? 'Positive (+)' : pearsonR < -0.05 ? 'Négative (−)' : 'Neutre';

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const steps = 24;
    const tCrit = 2.06; // t_0.975 pour df ~ 22-25
    const bandPoints = Array.from({ length: steps + 1 }, (_, idx) => {
      const x = minX + ((maxX - minX) * idx) / steps;
      const yHat = intercept + slope * x;
      const seMean =
        sxx === 0 ? s : s * Math.sqrt(1 / n + Math.pow(x - xMean, 2) / sxx);
      return {
        x: Number(x.toFixed(2)),
        yHat: Number(yHat.toFixed(2)),
        ciLow: Number((yHat - tCrit * seMean).toFixed(2)),
        ciHigh: Number((yHat + tCrit * seMean).toFixed(2))
      };
    });

    return {
      xKey,
      yKey,
      n,
      pearsonR: Number(pearsonR.toFixed(3)),
      rSquared: Number(rSquared.toFixed(3)),
      slope: Number(slope.toFixed(4)),
      intercept: Number(intercept.toFixed(2)),
      rmse: Number(rmse.toFixed(2)),
      tStat: Number(tStat.toFixed(2)),
      pValueLabel,
      strengthLabel,
      directionLabel,
      xMean: Number(xMean.toFixed(2)),
      yMean: Number(yMean.toFixed(2)),
      minX,
      maxX,
      bandPoints,
      residuals: [...residuals].sort((a, b) => Math.abs(b.residual) - Math.abs(a.residual))
    };
  },

  computeCorrelationMatrix(data: TerritorialStatObservation[]): {
    variables: StatVariableMeta[];
    cells: CorrelationCell[];
  } {
    const matrixVars = STAT_VARIABLES.filter(v =>
      [
        'budgetParEleveKFcfa',
        'ratioElevesPersonnel',
        'tauxReussitePedagogiquePct',
        'tauxContinuitePedagogiquePct'
      ].includes(v.key)
    );

    const cells: CorrelationCell[] = [];
    for (const row of matrixVars) {
      for (const col of matrixVars) {
        const r = this.computePearsonR(
          data.map(d => d[row.key]),
          data.map(d => d[col.key])
        );
        cells.push({
          rowKey: row.key,
          colKey: col.key,
          r: Number(r.toFixed(2)),
          rSquared: Number((r * r).toFixed(2))
        });
      }
    }

    return { variables: matrixVars, cells };
  },

  computeStrategicProjection(
    data: TerritorialStatObservation[],
    params: StrategicSimulationParams
  ): StrategicProjectionResult {
    const safeData = data.length > 0 ? data : DREN_STAT_BASE;
    const n = safeData.length;
    const avgBudget = safeData.reduce((s, d) => s + d.budgetParEleveKFcfa, 0) / n;
    const avgStr = safeData.reduce((s, d) => s + d.ratioElevesPersonnel, 0) / n;
    const avgReussite = safeData.reduce((s, d) => s + d.tauxReussitePedagogiquePct, 0) / n;
    const avgContinuite = safeData.reduce((s, d) => s + d.tauxContinuitePedagogiquePct, 0) / n;
    const avgExec = safeData.reduce((s, d) => s + d.tauxExecutionBudgetPct, 0) / n;
    const totalStudents = safeData.reduce((s, d) => s + d.effectifsEleves, 0);

    const regBudgetReussite = this.computeLinearRegression(
      safeData,
      'budgetParEleveKFcfa',
      'tauxReussitePedagogiquePct'
    );
    const regStrReussite = this.computeLinearRegression(
      safeData,
      'ratioElevesPersonnel',
      'tauxReussitePedagogiquePct'
    );

    const deltaBudgetK = avgBudget * (params.budgetDeltaPct / 100);
    const strReduction = Math.max(0, avgStr - params.targetStr);

    // Effets estimés sur 3 ans pondérés pour éviter un double comptage entre colinéarité Budget et STR
    const effectBudget = Math.max(0, regBudgetReussite.slope) * deltaBudgetK * 0.55;
    const effectStr = Math.abs(Math.min(0, regStrReussite.slope)) * strReduction * 0.55;
    const effectExec = (params.executionGainPct / 100) * 18.0;
    const effectContinuite = (params.continuityPackagePct / 100) * 14.5;

    const totalGainReussite = effectBudget + effectStr + effectExec + effectContinuite * 0.35;
    const totalGainContinuite =
      effectContinuite * 0.85 + Math.max(0, params.budgetDeltaPct) * 0.18 + strReduction * 0.25;

    const baseBudgetTotalMrds = (totalStudents * avgBudget) / 1_000_000;
    const years = [2026, 2027, 2028, 2029];
    const weights = [0, 0.34, 0.72, 1.0];

    const trajectory: ProjectionYearPoint[] = years.map((annee, idx) => {
      const w = weights[idx];
      const baselineDrift = idx * 0.85;
      const baselineReussite = Number(Math.min(92, avgReussite + baselineDrift).toFixed(1));
      const simulatedReussite = Number(
        Math.min(96, baselineReussite + totalGainReussite * w).toFixed(1)
      );
      const marginError = idx === 0 ? 0.5 : 1.3 + idx * 0.75;
      const low95 = Number(Math.max(30, simulatedReussite - marginError).toFixed(1));
      const high95 = Number(Math.min(98.5, simulatedReussite + marginError).toFixed(1));

      const baselineContinuite = Number(Math.min(95, avgContinuite + idx * 0.6).toFixed(1));
      const simulatedContinuite = Number(
        Math.min(99, baselineContinuite + totalGainContinuite * w).toFixed(1)
      );
      const strProj = Number((avgStr - strReduction * w).toFixed(1));
      const budgetMrdsFcfa = Number(
        (
          baseBudgetTotalMrds *
          (1 + (params.budgetDeltaPct / 100) * w + (params.continuityPackagePct / 100) * 0.22 * w)
        ).toFixed(1)
      );

      return {
        annee,
        baselineReussite,
        simulatedReussite,
        low95,
        high95,
        baselineContinuite,
        simulatedContinuite,
        strProj,
        budgetMrdsFcfa
      };
    });

    const last = trajectory[trajectory.length - 1];
    const first = trajectory[0];

    // Impact élève: proportion améliorée de l'effectif couvert + gain taux d'exécution
    const boostAvg = avgExec > 0 ? Math.max(0.05, totalGainReussite / 100) : 0.05;

    return {
      trajectory,
      gainReussite2029: Number((last.simulatedReussite - last.baselineReussite).toFixed(1)),
      gainContinuite2029: Number((last.simulatedContinuite - last.baselineContinuite).toFixed(1)),
      strReduction: Number(strReduction.toFixed(1)),
      coutIncrementalMrdsFcfa: Number((last.budgetMrdsFcfa - first.budgetMrdsFcfa).toFixed(1)),
      elevesImpactes: Math.round(totalStudents * Math.min(0.65, boostAvg * 1.4)),
      elasticiteBudgetReussite: Number((regBudgetReussite.slope * 10).toFixed(2)), // pts par +10k FCFA/élève
      elasticiteStrReussite: Number((regStrReussite.slope * -5).toFixed(2)) // pts par -5 élèves/ens.
    };
  }
};
