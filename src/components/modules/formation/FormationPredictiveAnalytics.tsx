// Tableau de Bord d'Analyse Prédictive de la Formation Continue (SIGEA Niger - DSI/DFPC)
// Identification des tendances de besoins en compétences par région et modélisation prédictive de la demande 2026-2030

import React, { useState } from 'react';
import {
  TrendingUp,
  MapPin,
  Users,
  AlertTriangle,
  Brain,
  Sparkles,
  BarChart2,
  FileText,
  Building,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Layers
} from 'lucide-react';
import { useSahelianTheme } from '../../../context/ThemeContext';

export const FormationPredictiveAnalytics: React.FC = () => {
  const { theme } = useSahelianTheme();

  const [selectedHorizon, setSelectedHorizon] = useState<'2026-2027' | '2027-2028' | '2028-2030'>('2026-2027');

  // Données de prédictions régionales
  const regionalNeeds = [
    {
      region: 'Maradi',
      deficitMajeur: 'Pédagogie Bilingue (Hausa/Français)',
      enseignantsConcernes: 4200,
      besoinSessionsPrevisionnel: 48,
      tauxCouvertureActuel: 38,
      tendance: '+28% de demande',
      priorite: 'CRITIQUE',
      cause: 'Généralisation du modèle 2P sur 120 nouvelles écoles expérimentales'
    },
    {
      region: 'Tillabéri',
      deficitMajeur: 'Scolarisation d’Urgence & Classes Multigrades',
      enseignantsConcernes: 3600,
      besoinSessionsPrevisionnel: 40,
      tauxCouvertureActuel: 44,
      tendance: '+35% de demande',
      priorite: 'CRITIQUE',
      cause: 'Afflux d’enfants déplacés internes (PDI) nécessitant une pédagogie de crise'
    },
    {
      region: 'Zinder',
      deficitMajeur: 'Didactique Fondamentale des Mathématiques & Sciences',
      enseignantsConcernes: 5100,
      besoinSessionsPrevisionnel: 55,
      tauxCouvertureActuel: 52,
      tendance: '+15% de demande',
      priorite: 'HAUTE',
      cause: 'Renforcement du taux de réussite au BEPC scientifique'
    },
    {
      region: 'Niamey',
      deficitMajeur: 'Numérique Éducatif & Gestion SIGEA Décentralisée',
      enseignantsConcernes: 3900,
      besoinSessionsPrevisionnel: 32,
      tauxCouvertureActuel: 78,
      tendance: '+10% de demande',
      priorite: 'MOYENNE',
      cause: 'Flotte de 4 000 tablettes solaires distribuées dans la capitale'
    },
    {
      region: 'Tahoua',
      deficitMajeur: 'Direction d’Établissement & Gouvernance LOLF',
      enseignantsConcernes: 3200,
      besoinSessionsPrevisionnel: 30,
      tauxCouvertureActuel: 48,
      tendance: '+20% de demande',
      priorite: 'HAUTE',
      cause: 'Départ à la retraite de 180 directeurs d’école et renouvellement des postes'
    },
    {
      region: 'Diffa',
      deficitMajeur: 'Soutien Psychosocial & Pédagogie de l’Urgence (EiE)',
      enseignantsConcernes: 1800,
      besoinSessionsPrevisionnel: 24,
      tauxCouvertureActuel: 60,
      tendance: '+22% de demande',
      priorite: 'CRITIQUE',
      cause: 'Consolidation des Espaces Temporaires d’Apprentissage (ETA)'
    },
    {
      region: 'Agadez',
      deficitMajeur: 'Éducation Pastorale & Écoles Mobiles Transhumantes',
      enseignantsConcernes: 1400,
      besoinSessionsPrevisionnel: 18,
      tauxCouvertureActuel: 50,
      tendance: '+18% de demande',
      priorite: 'HAUTE',
      cause: 'Adaptation des calendriers scolaires aux parcours des éleveurs nomades'
    },
    {
      region: 'Dosso',
      deficitMajeur: 'Animation de Secteur Pédagogique (CAPED)',
      enseignantsConcernes: 2800,
      besoinSessionsPrevisionnel: 26,
      tauxCouvertureActuel: 62,
      tendance: '+12% de demande',
      priorite: 'MOYENNE',
      cause: 'Redynamisation des journées de perfectionnement inter-écoles'
    }
  ];

  return (
    <div className="space-y-6">
      {/* En-tête de l'Analyse Prédictive */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Modélisation Prospective DFPC / DSI
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Plan Sectoriel de l’Éducation (PSE Niger)</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-700" />
            <span>Tableau de Bord Prédictif des Besoins en Compétences</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Modélisation algorithmique des déséquilibres didactiques et prévisions de la demande de formation continue pour optimiser les dotations budgétaires des ENI et circonscriptions.
          </p>
        </div>

        {/* Sélecteur d'horizon temporel */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold">Horizon prévisionnel :</span>
          <select
            value={selectedHorizon}
            onChange={(e) => setSelectedHorizon(e.target.value as any)}
            className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 font-bold focus:outline-none"
          >
            <option value="2026-2027">2026-2027 (Année en cours)</option>
            <option value="2027-2028">2027-2028 (Court terme)</option>
            <option value="2028-2030">2028-2030 (Moyen terme PDES)</option>
          </select>
        </div>
      </div>

      {/* Cartes d'indicateurs macroscopiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">Enseignants à Former Prioritairement</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">26 000</span>
          <span className="text-xs text-rose-600 font-semibold block mt-0.5">Sur 92 000 agents de l’État</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">Déficit Didactique Majeur</span>
          <span className="text-base font-black text-amber-900 mt-1 block truncate">Pédagogie Bilingue (2P)</span>
          <span className="text-xs text-slate-500 block mt-0.5">Niveau de couverture : 41%</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">Sessions à Budgétiser</span>
          <span className="text-2xl font-black text-indigo-700 mt-1 block">273 sessions</span>
          <span className="text-xs text-emerald-700 font-semibold block mt-0.5">+18% par rapport à 2025</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">Budget Prévisionnel Estimé</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">1,48 Mrd FCFA</span>
          <span className="text-xs text-slate-500 block mt-0.5">Fonds État & Partenaires PTF</span>
        </div>
      </div>

      {/* Tableau détaillé des besoins régionaux prédictifs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-black text-slate-800 uppercase tracking-wider">
            Cartographie Prédictive des Priorités de Formation par Région ({regionalNeeds.length} régions)
          </span>
          <span className="text-slate-500">Modèle calibré sur les rapports d’inspection 2025-2026</span>
        </div>

        <div className="divide-y divide-slate-100">
          {regionalNeeds.map((reg) => (
            <div key={reg.region} className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-slate-900 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-700" />
                    <span>Région de {reg.region}</span>
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    reg.priorite === 'CRITIQUE'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    Priorité {reg.priorite}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    {reg.tendance}
                  </span>
                </div>

                <div className="text-xs text-slate-700">
                  Besoin critique : <strong className="text-slate-900">{reg.deficitMajeur}</strong>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Facteur déclenchant : {reg.cause}
                </p>
              </div>

              {/* Ratios & Capacité */}
              <div className="flex items-center gap-6 text-xs shrink-0 self-start md:self-center">
                <div className="text-right">
                  <span className="text-slate-500 block text-[10px]">Cible Enseignants</span>
                  <strong className="text-slate-900">{reg.enseignantsConcernes.toLocaleString()}</strong>
                </div>

                <div className="text-right">
                  <span className="text-slate-500 block text-[10px]">Sessions à Ouvrir</span>
                  <strong className="text-indigo-700">{reg.besoinSessionsPrevisionnel}</strong>
                </div>

                {/* Taux de couverture jauge */}
                <div className="w-24">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-0.5">
                    <span>Couverture</span>
                    <span className="font-bold">{reg.tauxCouvertureActuel}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${reg.tauxCouvertureActuel}%`,
                        backgroundColor: reg.tauxCouvertureActuel >= 70 ? '#059669' : reg.tauxCouvertureActuel >= 45 ? '#d97706' : '#e11d48'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
