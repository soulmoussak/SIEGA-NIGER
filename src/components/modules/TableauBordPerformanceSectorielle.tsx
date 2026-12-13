/**
 * SIGEA-MEN Niger - Composant 'Tableau de Bord de Performance Sectorielle'
 * Visualisation en temps réel des KPI directement issus des missions de la fiche de poste
 * de chaque Directeur Sectoriel (DRH, DAF, DEP).
 */

import React, { useState } from 'react';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Target,
  FileCheck2,
  Scale,
  ShieldCheck,
  UserCheck,
  DollarSign,
  BarChart3,
  Calendar
} from 'lucide-react';
import { DirectionCode } from '../../services/centralDataRegistryService';
import { SIGEAUser } from '../../types/sigea';
import {
  InstitutionalHeaderBanner,
  InstitutionalTrackingHeader
} from '../common/InstitutionalHeaderBanner';

interface PerformanceDirecteurItem {
  id: string;
  missionFichePoste: string;
  kpiLabel: string;
  valeurActuelle: string | number;
  valeurCible: string | number;
  unite?: string;
  tauxAtteintePct: number;
  statut: 'ATTEINT' | 'EN_COURS' | 'RETARD_CRITIQUE';
  tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
  baseReglementaire: string;
  derniereEvaluation: string;
}

interface TableauBordPerformanceSectorielleProps {
  directionActive?: DirectionCode;
  currentUser: SIGEAUser;
}

export const TableauBordPerformanceSectorielle: React.FC<TableauBordPerformanceSectorielleProps> = ({
  directionActive = 'DEP',
  currentUser
}) => {
  const [selectedDirection, setSelectedDirection] = useState<'DEP' | 'DAF' | 'DRH'>(() => {
    if (directionActive === 'DAF' || directionActive === 'DRH' || directionActive === 'DEP') {
      return directionActive;
    }
    return 'DEP';
  });

  const performancesParDirection: Record<'DEP' | 'DAF' | 'DRH', {
    titreDirecteur: string;
    nomDirecteur: string;
    decretNomination: string;
    scoreGlobalPerformancePct: number;
    kpis: PerformanceDirecteurItem[];
  }> = {
    DEP: {
      titreDirecteur: 'Directeur des Études et de la Programmation (DEP)',
      nomDirecteur: 'Dr. Ousmane Djibo (Directeur DEP)',
      decretNomination: 'Décret N° 2024-112/PRN/MEN / Décret 2021-349 Art. 14',
      scoreGlobalPerformancePct: 91.5,
      kpis: [
        {
          id: 'DEP-KPI-01',
          missionFichePoste: 'Mission 1 : Publication et certification de l\'Annuaire Statistique National de l\'Éducation',
          kpiLabel: 'Taux de collecte et fiabilisation des données scolaires des 8 régions',
          valeurActuelle: 94.6,
          valeurCible: 98.0,
          unite: '%',
          tauxAtteintePct: 96.5,
          statut: 'ATTEINT',
          tendance: 'HAUSSE',
          baseReglementaire: 'Arrêté N° 0117/MEN/SG Art. 6',
          derniereEvaluation: '2026-03-24'
        },
        {
          id: 'DEP-KPI-02',
          missionFichePoste: 'Mission 2 : Réduction des disparités territoriales et carte scolaire',
          kpiLabel: 'Ratio moyen national élèves / enseignant (Primaire fondamental)',
          valeurActuelle: 43.8,
          valeurCible: 40.0,
          unite: 'élèves/maître',
          tauxAtteintePct: 91.3,
          statut: 'EN_COURS',
          tendance: 'BAISSE',
          baseReglementaire: 'Loi N° 98-12 LOSEN Art. 15',
          derniereEvaluation: '2026-03-20'
        },
        {
          id: 'DEP-KPI-03',
          missionFichePoste: 'Mission 3 : Planification des infrastructures et collèges de proximité',
          kpiLabel: 'Taux de couverture géographique des collèges de premier cycle (< 5 km)',
          valeurActuelle: 78.4,
          valeurCible: 85.0,
          unite: '%',
          tauxAtteintePct: 92.2,
          statut: 'EN_COURS',
          tendance: 'HAUSSE',
          baseReglementaire: 'Schéma National d\'Aménagement Scolaire',
          derniereEvaluation: '2026-03-15'
        }
      ]
    },
    DAF: {
      titreDirecteur: 'Directrice des Affaires Financières et du Matériel (DAF)',
      nomDirecteur: 'Mme Aïssatou Boubacar (Directrice DAF)',
      decretNomination: 'Décret N° 2024-098/PRN/MEN / Décret 2021-349 Art. 16',
      scoreGlobalPerformancePct: 84.8,
      kpis: [
        {
          id: 'DAF-KPI-01',
          missionFichePoste: 'Mission 1 : Exécution budgétaire en mode LOLF et engagement des dépenses',
          kpiLabel: 'Taux d\'engagement des crédits du programme Enseignement Fondamental',
          valeurActuelle: 72.4,
          valeurCible: 75.0,
          unite: '%',
          tauxAtteintePct: 96.5,
          statut: 'ATTEINT',
          tendance: 'HAUSSE',
          baseReglementaire: 'Loi Organique LOLF N° 2012-09',
          derniereEvaluation: '2026-03-25'
        },
        {
          id: 'DAF-KPI-02',
          missionFichePoste: 'Mission 2 : Gestion des cantines scolaires et alimentation d\'urgence',
          kpiLabel: 'Délai moyen de règlement des prestataires de vivres locaux',
          valeurActuelle: 32,
          valeurCible: 20,
          unite: 'jours',
          tauxAtteintePct: 62.5,
          statut: 'RETARD_CRITIQUE',
          tendance: 'BAISSE',
          baseReglementaire: 'Code des Marchés Publics Art. 48',
          derniereEvaluation: '2026-03-22'
        },
        {
          id: 'DAF-KPI-03',
          missionFichePoste: 'Mission 3 : Maîtrise des écarts budgétaires des fournitures',
          kpiLabel: 'Taux de déviation budgétaire constaté sur le matériel didactique',
          valeurActuelle: '+14.2',
          valeurCible: '< 5',
          unite: '%',
          tauxAtteintePct: 70.0,
          statut: 'RETARD_CRITIQUE',
          tendance: 'HAUSSE',
          baseReglementaire: 'Plafonds de dépenses Arrêté des Finances 2026',
          derniereEvaluation: '2026-03-24'
        }
      ]
    },
    DRH: {
      titreDirecteur: 'Directeur des Ressources Humaines (DRH)',
      nomDirecteur: 'M. Moustapha Kindo (Directeur DRH)',
      decretNomination: 'Décret N° 2024-042/PRN/MEN / Décret 2021-349 Art. 17',
      scoreGlobalPerformancePct: 87.2,
      kpis: [
        {
          id: 'DRH-KPI-01',
          missionFichePoste: 'Mission 1 : Gestion des carrières et avancements d\'échelon',
          kpiLabel: 'Délai d\'instruction des arrêtés d\'avancement après avis de la CAP',
          valeurActuelle: 18,
          valeurCible: 5,
          unite: 'jours',
          tauxAtteintePct: 72.0,
          statut: 'RETARD_CRITIQUE',
          tendance: 'HAUSSE',
          baseReglementaire: 'Loi N° 2007-26 Statut Général Art. 34',
          derniereEvaluation: '2026-03-24'
        },
        {
          id: 'DRH-KPI-02',
          missionFichePoste: 'Mission 2 : Équilibre territorial et couverture des postes vacants',
          kpiLabel: 'Taux de remplacement effectif des enseignants dans les zones enclavées',
          valeurActuelle: 74.2,
          valeurCible: 95.0,
          unite: '%',
          tauxAtteintePct: 78.1,
          statut: 'EN_COURS',
          tendance: 'STABLE',
          baseReglementaire: 'Décret N° 2024-042 Statut des Enseignants',
          derniereEvaluation: '2026-03-20'
        },
        {
          id: 'DRH-KPI-03',
          missionFichePoste: 'Mission 3 : Traitement des départs à la retraite et liaison MEF',
          kpiLabel: 'Dossiers de liquidation de pension transmis dans les délais légaux',
          valeurActuelle: 88.5,
          valeurCible: 90.0,
          unite: '%',
          tauxAtteintePct: 98.3,
          statut: 'ATTEINT',
          tendance: 'HAUSSE',
          baseReglementaire: 'Loi N° 2007-26 Art. 62 (Retraites)',
          derniereEvaluation: '2026-03-25'
        }
      ]
    }
  };

  const currentData = performancesParDirection[selectedDirection];

  return (
    <div className="space-y-4">
      <InstitutionalHeaderBanner
        icon={Target}
        headingAs="h2"
        kickerSegments={['Directions Centrales MEN', 'Contrat de Performance & Fiches de Poste']}
        kickerHighlight={`Score ${currentData.scoreGlobalPerformancePct}%`}
        title="Tableau de Bord de Performance Sectorielle (DEP · DAF · DRH)"
        description="Évaluation en temps réel des indicateurs clés de performance (KPI) rattachés aux missions réglementaires des Directions Centrales et à la chaîne d'exécution LOLF."
      />

      {/* Sélecteur de direction */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 shadow-2xs">
        {(['DEP', 'DAF', 'DRH'] as const).map(code => (
          <button
            key={code}
            type="button"
            onClick={() => setSelectedDirection(code)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              selectedDirection === code
                ? 'bg-[#064E3B] text-white shadow-xs'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
            }`}
          >
            {code} · {code === 'DEP' ? 'Planification (DEP)' : code === 'DAF' ? 'Finances & Matériel (DAF)' : 'Ressources Humaines (DRH)'}
          </button>
        ))}
      </div>

      {/* Carte Fiche de Poste du Directeur */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 shadow-xs space-y-4">
        <InstitutionalTrackingHeader
          variant="subtle"
          icon={Award}
          kickerSegments={['Fiche de Poste Réglementaire', currentData.decretNomination]}
          kickerHighlight={`Performance : ${currentData.scoreGlobalPerformancePct}%`}
          title={currentData.titreDirecteur}
          description={
            <>
              Titulaire : <strong className="text-slate-900 dark:text-white">{currentData.nomDirecteur}</strong> · Suivi contractuel des objectifs assignés.
            </>
          }
          actions={
            <div className="px-3.5 py-2 rounded-xl bg-[#064E3B] text-white text-center shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">
                Atteinte Globale
              </span>
              <span className="text-lg font-black tabular-nums">
                {currentData.scoreGlobalPerformancePct}%
              </span>
            </div>
          }
        />

        {/* Liste des KPI reliés aux missions */}
        <div className="space-y-3 pt-1">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            Indicateurs Clés de Performance (KPI) assignés par la Fiche de Poste
          </h4>

          {currentData.kpis.map(kpi => (
            <div key={kpi.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-xs text-indigo-900">{kpi.missionFichePoste}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase self-start sm:self-auto ${
                    kpi.statut === 'ATTEINT'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : kpi.statut === 'EN_COURS'
                      ? 'bg-blue-100 text-blue-800 border border-blue-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}
                >
                  {kpi.statut.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Indicateur Suivi :</span>
                  <span className="font-bold text-slate-800">{kpi.kpiLabel}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[11px]">Valeur Actuelle / Cible :</span>
                  <span className="font-mono font-bold text-slate-900">
                    {kpi.valeurActuelle} {kpi.unite}
                  </span>
                  <span className="text-slate-500 text-[11px]"> (Cible: {kpi.valeurCible} {kpi.unite})</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[11px]">Fondement Juridique :</span>
                  <span className="text-emerald-800 font-semibold">{kpi.baseReglementaire}</span>
                </div>
              </div>

              {/* Jauge de progression */}
              <div className="pt-2 border-t border-slate-200/60">
                <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                  <span className="text-slate-600">Taux d'accomplissement de la mission :</span>
                  <span className="font-mono text-slate-900">{kpi.tauxAtteintePct}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      kpi.tauxAtteintePct >= 90 ? 'bg-emerald-500' : kpi.tauxAtteintePct >= 75 ? 'bg-blue-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, kpi.tauxAtteintePct)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
