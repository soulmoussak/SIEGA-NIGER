/**
 * Panneau d'Analyse Prévisionnelle par IA — Taux d'Achèvement Scolaire par Région
 * Modélisation multi-factorielle CAMOS Primature croisant les 4 axes d'activités :
 * Opérationnelles · Techniques · Administratives · Fonctionnelles (8 DREN / URSE).
 */

import React, { useMemo, useState } from 'react';
import {
  BrainCircuit,
  TrendingUp,
  SlidersHorizontal,
  FileDown,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import {
  CamosPrimatureService,
  CamosRegionDrenUrseNode
} from '../../../services/camosPrimatureService';
import { CamosActorPerformanceRecord } from '../../../services/camosGovernanceEnrichmentService';
import {
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../../common/InstitutionalHeaderBanner';

export type ForecastHorizon = '2027' | '2028' | '2030';
export type ForecastScenario = 'TENDANCIEL' | 'ACCELERATION_IA' | 'STRESS_ESU';
export type ActivityAxisFilter =
  | 'CONSOLIDE'
  | 'OPERATIONNELLE'
  | 'TECHNIQUE'
  | 'ADMINISTRATIVE'
  | 'FONCTIONNELLE';

interface CamosAiCompletionForecastPanelProps {
  currentUser: SIGEAUser;
  regions: CamosRegionDrenUrseNode[];
  actorPerformances: CamosActorPerformanceRecord[];
  onSelectRegion?: (regionCode: string) => void;
  onNotify?: (msg: string) => void;
}

interface RegionalCompletionForecastRow {
  code: string;
  nom: string;
  achevementActuelPct: number;
  achevementPrevuPct: number;
  gainPoints: number;
  intervalleBasPct: number;
  intervalleHautPct: number;
  ciblePsefPct: number;
  scoreOperationnelPct: number;
  scoreTechniquePct: number;
  scoreAdministratifPct: number;
  scoreFonctionnelPct: number;
  indiceMaturiteGlobalPct: number;
  confianceModelePct: number;
  levierPrioritaire: string;
  niveauVigilance: 'OPTIMAL' | 'VIGILANCE' | 'CRITIQUE';
}

const HORIZON_MULTIPLIER: Record<ForecastHorizon, { years: number; label: string }> = {
  '2027': { years: 1, label: 'Horizon 2027 (N+1)' },
  '2028': { years: 2, label: 'Horizon 2028 (N+2)' },
  '2030': { years: 4, label: 'Horizon 2030 (PSEF)' }
};

const SCENARIO_CONFIG: Record<
  ForecastScenario,
  {
    label: string;
    shortLabel: string;
    opBoost: number;
    techBoost: number;
    admBoost: number;
    foncBoost: number;
    volatility: number;
    summary: string;
  }
> = {
  TENDANCIEL: {
    label: 'Trajectoire Tendancielle Actuelle',
    shortLabel: 'Tendanciel',
    opBoost: 1.0,
    techBoost: 1.0,
    admBoost: 1.0,
    foncBoost: 1.0,
    volatility: 2.4,
    summary:
      'Maintien du rythme actuel d’exécution physique, des décaissements FCSE et des délais de passation SIGMAP.'
  },
  ACCELERATION_IA: {
    label: 'Optimisation IA (Réallocation & Levée Goulots)',
    shortLabel: 'Optimisation IA',
    opBoost: 1.42,
    techBoost: 1.38,
    admBoost: 1.48,
    foncBoost: 1.35,
    volatility: 1.8,
    summary:
      'Résorption accélérée des paillotes via péréquation ANFICT, réduction des délais SIGMAP (-35%) et redéploiement ciblé des enseignants ENI.'
  },
  STRESS_ESU: {
    label: 'Scénario Tension Sécuritaire / Climatique ESU',
    shortLabel: 'Stress ESU',
    opBoost: 0.72,
    techBoost: 0.78,
    admBoost: 0.85,
    foncBoost: 0.75,
    volatility: 3.6,
    summary:
      'Simulation d’aléas climatiques et pression PDI/réfugiés nécessitant un renforcement d’urgence des dispositifs de continuité pédagogique.'
  }
};

const AXIS_LABELS: Record<ActivityAxisFilter, string> = {
  CONSOLIDE: 'Tous les 4 Axes Consolidés',
  OPERATIONNELLE: 'Activités Opérationnelles',
  TECHNIQUE: 'Activités Techniques',
  ADMINISTRATIVE: 'Activités Administratives',
  FONCTIONNELLE: 'Activités Fonctionnelles'
};

// Base d'achèvement scolaire primaire/base par code région (calibrée sur annuaire SIGE/DEP)
const BASE_COMPLETION_BY_REGION: Record<string, { actuel: number; cible2030: number }> = {
  NIA: { actuel: 84.6, cible2030: 93.0 },
  DOS: { actuel: 74.2, cible2030: 87.0 },
  MAR: { actuel: 68.5, cible2030: 84.0 },
  ZIN: { actuel: 65.8, cible2030: 82.0 },
  AGA: { actuel: 67.4, cible2030: 82.5 },
  TAH: { actuel: 62.9, cible2030: 80.5 },
  DIF: { actuel: 58.4, cible2030: 78.0 },
  TIL: { actuel: 60.2, cible2030: 79.5 }
};

function clampPct(val: number, min = 0, max = 99.5): number {
  return Number(Math.max(min, Math.min(max, val)).toFixed(1));
}

export const CamosAiCompletionForecastPanel: React.FC<CamosAiCompletionForecastPanelProps> = ({
  currentUser,
  regions,
  actorPerformances,
  onSelectRegion,
  onNotify
}) => {
  const [horizon, setHorizon] = useState<ForecastHorizon>('2028');
  const [scenario, setScenario] = useState<ForecastScenario>('ACCELERATION_IA');
  const [axisFilter, setAxisFilter] = useState<ActivityAxisFilter>('CONSOLIDE');
  const [chartView, setChartView] = useState<'REGIONAL' | 'TRAJECTOIRE_AXES'>('REGIONAL');

  // Synthèse des scores moyens des acteurs transversaux (Ministères, PTF, ANFICT) pour pondérer l'analyse IA
  const centralGovernanceBoost = useMemo(() => {
    const central = actorPerformances.filter(
      (a) => a.groupe !== 'DREN_URSE'
    );
    if (central.length === 0) return { fiabilite: 90, budg: 82 };
    const fiabilite =
      central.reduce((acc, a) => acc + a.fiabiliteDonneesPct, 0) / central.length;
    const budg =
      central.reduce((acc, a) => acc + a.tauxExecutionBudgPct, 0) / central.length;
    return { fiabilite, budg };
  }, [actorPerformances]);

  const regionalForecasts = useMemo<RegionalCompletionForecastRow[]>(() => {
    const hMeta = HORIZON_MULTIPLIER[horizon];
    const sMeta = SCENARIO_CONFIG[scenario];

    return regions.map((reg) => {
      const base = BASE_COMPLETION_BY_REGION[reg.code] || { actuel: 66.0, cible2030: 83.0 };
      const linkedActor = actorPerformances.find(
        (a) =>
          a.niveauTerritorial.toLowerCase().includes(reg.nom.toLowerCase()) ||
          a.sigle.toLowerCase().includes(reg.nom.toLowerCase())
      );

      // 1. Score Activités Opérationnelles (exécution terrain, continuité ESU, couverture écoles/CGDES)
      const esuPenalty = Math.min(18, (reg.ecolesRisqueEsu / Math.max(1, reg.ecolesTotales)) * 180);
      const rawOp = reg.executionPhysiquePct * 0.72 + (100 - esuPenalty) * 0.28;
      const scoreOperationnelPct = clampPct(rawOp);

      // 2. Score Activités Techniques (normes 63m2/paillotes, ratio STR, parité IPG)
      const pailloteRatio = reg.paillotesRestantes / Math.max(1, reg.ecolesTotales * 3);
      const techInfraScore = Math.max(42, 100 - pailloteRatio * 45);
      const techStrScore = Math.max(45, 100 - Math.max(0, reg.ratioStr - 38) * 1.45);
      const scoreTechniquePct = clampPct(
        techInfraScore * 0.52 + techStrScore * 0.33 + reg.indicePariteIpg * 15
      );

      // 3. Score Activités Administratives (SIGE à jour, délais traitement acteur, passation SIGMAP)
      const sigeBonus =
        reg.statutSige === 'A_JOUR' ? 92 : reg.statutSige === 'RETARD_MINEUR' ? 76 : 64;
      const actorDelayScore = linkedActor
        ? Math.max(55, 100 - linkedActor.delaiMoyenTraitementJours * 1.6)
        : 78;
      const scoreAdministratifPct = clampPct(
        sigeBonus * 0.5 + actorDelayScore * 0.3 + centralGovernanceBoost.fiabilite * 0.2
      );

      // 4. Score Activités Fonctionnelles (absorption financière FCSE, animation CGDES/URSE)
      const cgdesCoverage = Math.min(100, (reg.cgdesActifs / Math.max(1, reg.ecolesTotales)) * 100);
      const scoreFonctionnelPct = clampPct(
        reg.tauxAbsorptionPct * 0.62 +
          cgdesCoverage * 0.23 +
          centralGovernanceBoost.budg * 0.15
      );

      // Pondération selon l'axe sélectionné par l'utilisateur
      const axisContribution =
        axisFilter === 'OPERATIONNELLE'
          ? scoreOperationnelPct * sMeta.opBoost
          : axisFilter === 'TECHNIQUE'
            ? scoreTechniquePct * sMeta.techBoost
            : axisFilter === 'ADMINISTRATIVE'
              ? scoreAdministratifPct * sMeta.admBoost
              : axisFilter === 'FONCTIONNELLE'
                ? scoreFonctionnelPct * sMeta.foncBoost
                : scoreOperationnelPct * 0.28 * sMeta.opBoost +
                  scoreTechniquePct * 0.26 * sMeta.techBoost +
                  scoreAdministratifPct * 0.22 * sMeta.admBoost +
                  scoreFonctionnelPct * 0.24 * sMeta.foncBoost;

      const indiceMaturiteGlobalPct = clampPct(
        (scoreOperationnelPct +
          scoreTechniquePct +
          scoreAdministratifPct +
          scoreFonctionnelPct) /
          4
      );

      // Modèle prévisionnel d'évolution annuelle avec saturation logistique vers 98%
      const headroom = Math.max(2, 97.5 - base.actuel);
      const annualProgressRate = Math.max(0.45, (axisContribution - 48) / 14.5);
      const projectedGain =
        headroom * (1 - Math.exp(-(annualProgressRate * hMeta.years) / 11.5));
      const achevementPrevuPct = clampPct(base.actuel + projectedGain, base.actuel - 2, 97.5);
      const gainPoints = Number((achevementPrevuPct - base.actuel).toFixed(1));

      const margin = Number(
        (sMeta.volatility * Math.sqrt(hMeta.years) * (reg.statutSige === 'VIGILANCE_CRISE' ? 1.25 : 0.9)).toFixed(1)
      );
      const intervalleBasPct = clampPct(achevementPrevuPct - margin, 40, 96);
      const intervalleHautPct = clampPct(achevementPrevuPct + margin, 45, 99);

      const ciblePsefPct = clampPct(
        base.actuel + ((base.cible2030 - base.actuel) * hMeta.years) / 4
      );

      // Détermination du levier prioritaire IA selon le maillon le plus faible des 4 axes
      const axisPairs = [
        {
          key: 'TECHNIQUE',
          val: scoreTechniquePct,
          label: `Résorption paillotes (${reg.paillotesRestantes.toLocaleString('fr-FR')}) & ratio STR (${reg.ratioStr}:1)`
        },
        {
          key: 'OPERATIONNELLE',
          val: scoreOperationnelPct,
          label:
            reg.ecolesRisqueEsu > 40
              ? `Continuité ESU & cantines (${reg.ecolesRisqueEsu} écoles à risque)`
              : `Accélération livraisons salles 63m² & kits villages`
        },
        {
          key: 'ADMINISTRATIVE',
          val: scoreAdministratifPct,
          label: `Réduction délais visas SIGMAP/Solde & mise à jour SIGE`
        },
        {
          key: 'FONCTIONNELLE',
          val: scoreFonctionnelPct,
          label: `Appui URSE absorption FCSE (${reg.tauxAbsorptionPct}%) & PAE CGDES`
        }
      ].sort((a, b) => a.val - b.val);

      const niveauVigilance: RegionalCompletionForecastRow['niveauVigilance'] =
        achevementPrevuPct >= ciblePsefPct - 1.5
          ? 'OPTIMAL'
          : achevementPrevuPct >= ciblePsefPct - 6
            ? 'VIGILANCE'
            : 'CRITIQUE';

      const confianceModelePct = clampPct(
        96 - sMeta.volatility * 1.4 - (reg.statutSige === 'VIGILANCE_CRISE' ? 3.5 : 0),
        78,
        96
      );

      return {
        code: reg.code,
        nom: reg.nom,
        achevementActuelPct: base.actuel,
        achevementPrevuPct,
        gainPoints,
        intervalleBasPct,
        intervalleHautPct,
        ciblePsefPct,
        scoreOperationnelPct,
        scoreTechniquePct,
        scoreAdministratifPct,
        scoreFonctionnelPct,
        indiceMaturiteGlobalPct,
        confianceModelePct,
        levierPrioritaire: axisPairs[0].label,
        niveauVigilance
      };
    });
  }, [regions, actorPerformances, centralGovernanceBoost, horizon, scenario, axisFilter]);

  // Trajectoire nationale consolidée 2025 -> 2030 ventilée par les 4 axes d'activités
  const trajectoryData = useMemo(() => {
    const sMeta = SCENARIO_CONFIG[scenario];
    const avgBase =
      regionalForecasts.reduce((acc, r) => acc + r.achevementActuelPct, 0) /
      Math.max(1, regionalForecasts.length);
    const avgOp =
      regionalForecasts.reduce((acc, r) => acc + r.scoreOperationnelPct, 0) /
      Math.max(1, regionalForecasts.length);
    const avgTech =
      regionalForecasts.reduce((acc, r) => acc + r.scoreTechniquePct, 0) /
      Math.max(1, regionalForecasts.length);
    const avgAdm =
      regionalForecasts.reduce((acc, r) => acc + r.scoreAdministratifPct, 0) /
      Math.max(1, regionalForecasts.length);
    const avgFonc =
      regionalForecasts.reduce((acc, r) => acc + r.scoreFonctionnelPct, 0) /
      Math.max(1, regionalForecasts.length);

    const years = [
      { annee: '2025 (Réel)', step: -1 },
      { annee: '2026 (Actuel)', step: 0 },
      { annee: '2027 (IA N+1)', step: 1 },
      { annee: '2028 (IA N+2)', step: 2 },
      { annee: '2029 (IA N+3)', step: 3 },
      { annee: '2030 (PSEF)', step: 4 }
    ];

    return years.map(({ annee, step }) => {
      const factor = step <= 0 ? step * 1.9 : step * 2.65;
      return {
        annee,
        achevementConsolide: clampPct(
          avgBase + factor * ((sMeta.opBoost + sMeta.techBoost + sMeta.admBoost + sMeta.foncBoost) / 4)
        ),
        operationnelle: clampPct(avgOp + factor * sMeta.opBoost * 0.92),
        technique: clampPct(avgTech + factor * sMeta.techBoost * 0.96),
        administrative: clampPct(avgAdm + factor * sMeta.admBoost * 0.88),
        fonctionnelle: clampPct(avgFonc + factor * sMeta.foncBoost * 0.9)
      };
    });
  }, [regionalForecasts, scenario]);

  const nationalSummary = useMemo(() => {
    const count = Math.max(1, regionalForecasts.length);
    const avgActuel = regionalForecasts.reduce((a, r) => a + r.achevementActuelPct, 0) / count;
    const avgPrevu = regionalForecasts.reduce((a, r) => a + r.achevementPrevuPct, 0) / count;
    const avgConfiance = regionalForecasts.reduce((a, r) => a + r.confianceModelePct, 0) / count;
    const criticalRegions = regionalForecasts.filter((r) => r.niveauVigilance === 'CRITIQUE');
    const topRegion = [...regionalForecasts].sort((a, b) => b.gainPoints - a.gainPoints)[0];
    return {
      avgActuel: avgActuel.toFixed(1),
      avgPrevu: avgPrevu.toFixed(1),
      avgGain: (avgPrevu - avgActuel).toFixed(1),
      avgConfiance: avgConfiance.toFixed(0),
      criticalCount: criticalRegions.length,
      topRegion
    };
  }, [regionalForecasts]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-4 sm:p-5 shadow-2xs space-y-4">
      <InstitutionalTrackingHeader
        variant="subtle"
        icon={BrainCircuit}
        kickerSegments={[
          'Intelligence Artificielle Prévisionnelle CAMOS',
          '8 Régions · 4 Axes d’Activités',
          HORIZON_MULTIPLIER[horizon].label
        ]}
        kickerHighlight={SCENARIO_CONFIG[scenario].shortLabel}
        title="Analyse Prévisionnelle IA des Taux d’Achèvement Scolaire par Région"
        description="Modélisation multi-factorielle reliant l’exécution des activités opérationnelles, techniques, administratives et fonctionnelles aux prévisions d’achèvement scolaire des 8 DREN/URSE."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                CamosPrimatureService.exportCamosOfficialPdf(
                  currentUser,
                  `Prévisions IA Achèvement Scolaire ${horizon} (${SCENARIO_CONFIG[scenario].shortLabel})`
                );
                onNotify?.(`Note prévisionnelle IA (${HORIZON_MULTIPLIER[horizon].label}) exportée en PDF.`);
              }}
              className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Exporter Prévisions IA</span>
            </button>
          </div>
        }
      />

      {/* Barre de Paramétrage du Moteur IA + 4 KPIs synthétiques */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-stretch">
        <div className="xl:col-span-7 bg-[#F8FAFC] dark:bg-slate-800/70 rounded-xl border border-[#E2E8F0] dark:border-slate-700 p-3 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#064E3B] dark:text-emerald-300 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Paramètres IA :</span>
          </div>

          <select
            aria-label="Horizon de prévision"
            value={horizon}
            onChange={(e) => setHorizon(e.target.value as ForecastHorizon)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-[#064E3B] dark:text-white cursor-pointer"
          >
            <option value="2027">Horizon 2027 (N+1)</option>
            <option value="2028">Horizon 2028 (N+2)</option>
            <option value="2030">Horizon 2030 (PSEF)</option>
          </select>

          <select
            aria-label="Scénario prévisionnel"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as ForecastScenario)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-[#064E3B] dark:text-white cursor-pointer"
          >
            <option value="ACCELERATION_IA">Optimisation IA (Levée goulots)</option>
            <option value="TENDANCIEL">Trajectoire Tendancielle</option>
            <option value="STRESS_ESU">Stress Climatique / ESU</option>
          </select>

          <select
            aria-label="Axe d'activité analysé"
            value={axisFilter}
            onChange={(e) => setAxisFilter(e.target.value as ActivityAxisFilter)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-[#064E3B] dark:text-white cursor-pointer"
          >
            {(Object.keys(AXIS_LABELS) as ActivityAxisFilter[]).map((ax) => (
              <option key={ax} value={ax}>
                {AXIS_LABELS[ax]}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-0.5 ml-auto">
            <button
              type="button"
              onClick={() => setChartView('REGIONAL')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                chartView === 'REGIONAL'
                  ? 'bg-[#064E3B] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-[#ECFDF5]'
              }`}
            >
              8 Régions
            </button>
            <button
              type="button"
              onClick={() => setChartView('TRAJECTOIRE_AXES')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                chartView === 'TRAJECTOIRE_AXES'
                  ? 'bg-[#064E3B] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-[#ECFDF5]'
              }`}
            >
              4 Axes (2025–2030)
            </button>
          </div>
        </div>

        <div className="xl:col-span-5 grid grid-cols-3 gap-2.5 tabular-nums">
          <div className="p-2.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800">
            <div className="text-[11px] font-semibold text-[#065F46] dark:text-emerald-300">
              Achèvement Prévu {horizon}
            </div>
            <div className="text-lg font-black text-[#064E3B] dark:text-white mt-0.5">
              {nationalSummary.avgPrevu}%
            </div>
            <div className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400">
              +{nationalSummary.avgGain} pts vs {nationalSummary.avgActuel}%
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Plus Forte Progression
            </div>
            <div className="text-sm font-black text-[#064E3B] dark:text-white mt-0.5 truncate">
              {nationalSummary.topRegion?.nom || '—'}
            </div>
            <div className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400">
              +{nationalSummary.topRegion?.gainPoints || 0} pts ({nationalSummary.topRegion?.achevementPrevuPct || 0}%)
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Confiance &amp; Vigilance
            </div>
            <div className="text-lg font-black text-[#064E3B] dark:text-white mt-0.5">
              {nationalSummary.avgConfiance}%
            </div>
            <div
              className={`text-[11px] font-bold ${
                nationalSummary.criticalCount > 0
                  ? 'text-[#B45309] dark:text-amber-300'
                  : 'text-[#15803D] dark:text-emerald-400'
              }`}
            >
              {nationalSummary.criticalCount} région(s) sous cible
            </div>
          </div>
        </div>
      </div>

      {/* Note contextuelle scénario */}
      <div className="px-3 py-2 rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/30 border border-[#BBF7D0] dark:border-emerald-800 text-xs text-[#064E3B] dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
          <span>
            <strong>{SCENARIO_CONFIG[scenario].label} :</strong> {SCENARIO_CONFIG[scenario].summary}
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#15803D] dark:text-emerald-300 shrink-0">
          Axe : {AXIS_LABELS[axisFilter]}
        </span>
      </div>

      {/* Graphique Principal */}
      <div className="h-[290px] w-full pt-1">
        {chartView === 'REGIONAL' ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={regionalForecasts}
              margin={{ top: 10, right: 16, left: -8, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="nom"
                tick={{ fontSize: 11, fontWeight: 700, fill: '#064E3B' }}
              />
              <YAxis
                domain={[40, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#475569' }}
              />
              <Tooltip
                formatter={(val: any, name: any) => [`${Number(val).toFixed(1)}%`, String(name)]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 700 }} />
              <ReferenceLine
                y={80}
                stroke="#15803D"
                strokeDasharray="4 4"
                label={{
                  value: 'Seuil Cible 80%',
                  position: 'insideTopRight',
                  fill: '#15803D',
                  fontSize: 10,
                  fontWeight: 700
                }}
              />
              <Bar
                dataKey="achevementActuelPct"
                name="Achèvement Actuel 2026 (%)"
                fill="#94A3B8"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="achevementPrevuPct"
                name={`Prévision IA ${horizon} (%)`}
                fill="#064E3B"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
              <Line
                type="monotone"
                dataKey="ciblePsefPct"
                name={`Cible PSEF ${horizon} (%)`}
                stroke="#B45309"
                strokeWidth={2.2}
                strokeDasharray="5 3"
                dot={{ r: 3.5, fill: '#B45309' }}
              />
              <Line
                type="monotone"
                dataKey="indiceMaturiteGlobalPct"
                name="Maturité 4 Axes (Op/Tech/Adm/Fonc)"
                stroke="#16A34A"
                strokeWidth={2.2}
                dot={{ r: 3.5, fill: '#16A34A' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={trajectoryData}
              margin={{ top: 10, right: 16, left: -8, bottom: 4 }}
            >
              <defs>
                <linearGradient id="camosAiAchGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#064E3B" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#064E3B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="annee" tick={{ fontSize: 11, fontWeight: 700, fill: '#064E3B' }} />
              <YAxis
                domain={[50, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#475569' }}
              />
              <Tooltip
                formatter={(val: any, name: any) => [`${Number(val).toFixed(1)}%`, String(name)]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 700 }} />
              <Area
                type="monotone"
                dataKey="achevementConsolide"
                name="Taux d'Achèvement National Prévu (%)"
                stroke="#064E3B"
                strokeWidth={3}
                fill="url(#camosAiAchGrad)"
              />
              <Area
                type="monotone"
                dataKey="operationnelle"
                name="Activités Opérationnelles (%)"
                stroke="#16A34A"
                strokeWidth={2}
                fillOpacity={0}
              />
              <Area
                type="monotone"
                dataKey="technique"
                name="Activités Techniques (%)"
                stroke="#0284C7"
                strokeWidth={2}
                fillOpacity={0}
              />
              <Area
                type="monotone"
                dataKey="administrative"
                name="Activités Administratives (%)"
                stroke="#B45309"
                strokeWidth={2}
                fillOpacity={0}
              />
              <Area
                type="monotone"
                dataKey="fonctionnelle"
                name="Activités Fonctionnelles (%)"
                stroke="#0F766E"
                strokeWidth={2}
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Tableau Détaillé de Matrice Prévisionnelle IA par Région & 4 Axes */}
      <div className="table-responsive">
        <table className="camos-data-table w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr>
              <th className="text-left">Région / DREN</th>
              <th className="text-right">Actuel 2026</th>
              <th className="text-right">Prévision IA {horizon}</th>
              <th className="text-right">Intervalle 90%</th>
              <th className="text-right">Opérationnelle</th>
              <th className="text-right">Technique</th>
              <th className="text-right">Administrative</th>
              <th className="text-right">Fonctionnelle</th>
              <th className="text-left">Levier Prioritaire IA</th>
              <th className="text-right">Statut</th>
            </tr>
          </thead>
          <tbody>
            {regionalForecasts.map((row) => (
              <tr
                key={row.code}
                onClick={() => onSelectRegion?.(row.code)}
                className={onSelectRegion ? 'cursor-pointer' : ''}
              >
                <td className="font-extrabold text-[#064E3B] dark:text-white whitespace-nowrap">
                  {row.nom}{' '}
                  <span className="font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    ({row.code})
                  </span>
                </td>
                <td className="text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {row.achevementActuelPct.toFixed(1)}%
                </td>
                <td className="text-right font-mono font-black text-[#064E3B] dark:text-emerald-300">
                  {row.achevementPrevuPct.toFixed(1)}%{' '}
                  <span className="text-[10.5px] font-bold text-[#15803D] dark:text-emerald-400">
                    (+{row.gainPoints.toFixed(1)})
                  </span>
                </td>
                <td className="text-right font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {row.intervalleBasPct.toFixed(1)}% – {row.intervalleHautPct.toFixed(1)}%
                </td>
                <td className="text-right font-mono font-bold text-[#064E3B] dark:text-slate-200">
                  {row.scoreOperationnelPct.toFixed(1)}%
                </td>
                <td className="text-right font-mono font-bold text-sky-800 dark:text-sky-300">
                  {row.scoreTechniquePct.toFixed(1)}%
                </td>
                <td className="text-right font-mono font-bold text-amber-800 dark:text-amber-300">
                  {row.scoreAdministratifPct.toFixed(1)}%
                </td>
                <td className="text-right font-mono font-bold text-teal-800 dark:text-teal-300">
                  {row.scoreFonctionnelPct.toFixed(1)}%
                </td>
                <td className="text-left text-[11.5px] text-slate-700 dark:text-slate-300 min-w-[220px]">
                  {row.levierPrioritaire}
                </td>
                <td className="text-right whitespace-nowrap">
                  {row.niveauVigilance === 'OPTIMAL' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <ShieldCheck className="w-3 h-3" />
                      <span>CIBLE ATTEINTE</span>
                    </span>
                  ) : row.niveauVigilance === 'VIGILANCE' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-50 dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      <AlertTriangle className="w-3 h-3" />
                      <span>VIGILANCE</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-rose-50 dark:bg-rose-950/60 text-[#B91C1C] dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                      <AlertTriangle className="w-3 h-3" />
                      <span>ACTION URGENTE</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
