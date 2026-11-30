// Tableau de Bord de Transparence pour le Grand Public (SIGEA Niger - Espace Parents & Citoyens)
// Affiche des indicateurs clés anonymisés sur les performances scolaires régionales et les investissements en infrastructures du Ministère

import React, { useState } from 'react';
import {
  Building2,
  GraduationCap,
  TrendingUp,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Search,
  Filter,
  DollarSign,
  Droplets,
  Sun,
  Layers,
  ArrowUpRight,
  PieChart,
  BarChart3,
  Sparkles,
  Info,
  Calendar,
  Download
} from 'lucide-react';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface RegionalPerformance {
  region: string;
  chefLieu: string;
  nbEtablissements: number;
  effectifTotal: number;
  tauxReussiteCEP: number;
  tauxReussiteBEPC: number;
  tauxReussiteBAC: number;
  pariteFillesGarcons: number; // ex: 0.94
  classesEnDurPourcent: number;
}

interface InfrastructureInvestment {
  id: string;
  programme: string;
  region: string;
  typeTravaux: 'REMPLACEMENT_PAILLOTES' | 'FORAGE_EAU' | 'ELECTRIFICATION_SOLAIRE' | 'BLOCS_LATRINES' | 'REHABILITATION';
  description: string;
  nbClassesConstruites?: number;
  montantEngageFCFA: number;
  partenaireFinancement: string;
  anneeBudgetaire: number;
  statut: 'ACHEVE' | 'EN_COURS' | 'RECEPTION_PROVISOIRE';
}

export const TableauTransparencePublique: React.FC = () => {
  const { theme } = useSahelianTheme();

  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [selectedAnnee, setSelectedAnnee] = useState<number>(2026);
  const [filterTypeTravaux, setFilterTypeTravaux] = useState<string>('TOUS');

  // Performances régionales anonymisées (Données ouvertes certifiées MEN / DFPC)
  const regionalData: RegionalPerformance[] = [
    {
      region: 'Niamey',
      chefLieu: 'Niamey',
      nbEtablissements: 485,
      effectifTotal: 218400,
      tauxReussiteCEP: 82.4,
      tauxReussiteBEPC: 64.1,
      tauxReussiteBAC: 41.5,
      pariteFillesGarcons: 1.02,
      classesEnDurPourcent: 94.2
    },
    {
      region: 'Maradi',
      chefLieu: 'Maradi',
      nbEtablissements: 1120,
      effectifTotal: 395000,
      tauxReussiteCEP: 71.8,
      tauxReussiteBEPC: 53.2,
      tauxReussiteBAC: 36.8,
      pariteFillesGarcons: 0.89,
      classesEnDurPourcent: 68.5
    },
    {
      region: 'Zinder',
      chefLieu: 'Zinder',
      nbEtablissements: 1045,
      effectifTotal: 362000,
      tauxReussiteCEP: 69.5,
      tauxReussiteBEPC: 51.7,
      tauxReussiteBAC: 35.2,
      pariteFillesGarcons: 0.87,
      classesEnDurPourcent: 65.1
    },
    {
      region: 'Tahoua',
      chefLieu: 'Tahoua',
      nbEtablissements: 890,
      effectifTotal: 310500,
      tauxReussiteCEP: 73.1,
      tauxReussiteBEPC: 55.4,
      tauxReussiteBAC: 38.0,
      pariteFillesGarcons: 0.91,
      classesEnDurPourcent: 72.3
    },
    {
      region: 'Tillabéri',
      chefLieu: 'Tillabéri',
      nbEtablissements: 915,
      effectifTotal: 288400,
      tauxReussiteCEP: 68.2,
      tauxReussiteBEPC: 49.8,
      tauxReussiteBAC: 34.6,
      pariteFillesGarcons: 0.93,
      classesEnDurPourcent: 61.4
    },
    {
      region: 'Dosso',
      chefLieu: 'Dosso',
      nbEtablissements: 760,
      effectifTotal: 245000,
      tauxReussiteCEP: 76.3,
      tauxReussiteBEPC: 58.9,
      tauxReussiteBAC: 39.2,
      pariteFillesGarcons: 0.95,
      classesEnDurPourcent: 78.6
    },
    {
      region: 'Diffa',
      chefLieu: 'Diffa',
      nbEtablissements: 340,
      effectifTotal: 98500,
      tauxReussiteCEP: 66.4,
      tauxReussiteBEPC: 48.3,
      tauxReussiteBAC: 33.1,
      pariteFillesGarcons: 0.90,
      classesEnDurPourcent: 59.8
    },
    {
      region: 'Agadez',
      chefLieu: 'Agadez',
      nbEtablissements: 295,
      effectifTotal: 84200,
      tauxReussiteCEP: 79.1,
      tauxReussiteBEPC: 61.2,
      tauxReussiteBAC: 40.8,
      pariteFillesGarcons: 0.98,
      classesEnDurPourcent: 86.4
    }
  ];

  // Données des investissements d'infrastructures publiques
  const investments: InfrastructureInvestment[] = [
    {
      id: 'INV-2026-001',
      programme: 'Projet d’Éradication des Classes Paillotes (Zéro Paillote)',
      region: 'Maradi',
      typeTravaux: 'REMPLACEMENT_PAILLOTES',
      description: 'Construction de 84 salles de classe modulaires en dur avec tables-bancs homologués DIES à Dakoro et Madarounfa.',
      nbClassesConstruites: 84,
      montantEngageFCFA: 672000000,
      partenaireFinancement: 'Budget National d’Investissement (BSI) & Banque Mondiale',
      anneeBudgetaire: 2026,
      statut: 'EN_COURS'
    },
    {
      id: 'INV-2026-002',
      programme: 'Programme National d’Accès à l’Eau Potable en Milieu Scolaire',
      region: 'Tahoua',
      typeTravaux: 'FORAGE_EAU',
      description: 'Réalisation de 32 forages à motricité solaire et châteaux d’eau pour collèges ruraux de Konni et Illela.',
      montantEngageFCFA: 224000000,
      partenaireFinancement: 'UNICEF & Coopération Allemande (KFW)',
      anneeBudgetaire: 2026,
      statut: 'ACHEVE'
    },
    {
      id: 'INV-2026-003',
      programme: 'Lumière et Numérique au Sahel (Électrification Solaire)',
      region: 'Tillabéri',
      typeTravaux: 'ELECTRIFICATION_SOLAIRE',
      description: 'Installation de mini-centrales solaires photovoltaïques et éclairage LED pour 45 écoles d’accueil d’enfants déplacés.',
      montantEngageFCFA: 180000000,
      partenaireFinancement: 'Agence Française de Développement (AFD)',
      anneeBudgetaire: 2026,
      statut: 'EN_COURS'
    },
    {
      id: 'INV-2026-004',
      programme: 'Hygiène, Eau et Assainissement (WASH)',
      region: 'Zinder',
      typeTravaux: 'BLOCS_LATRINES',
      description: 'Construction de 120 blocs latrines séparés filles/garçons avec lave-mains adaptés dans le département de Mirriah.',
      montantEngageFCFA: 156000000,
      partenaireFinancement: 'Banque Africaine de Développement (BAD)',
      anneeBudgetaire: 2026,
      statut: 'ACHEVE'
    },
    {
      id: 'INV-2026-005',
      programme: 'Zéro Paillote - Région de Dosso',
      region: 'Dosso',
      typeTravaux: 'REMPLACEMENT_PAILLOTES',
      description: 'Remplacement de 56 classes sous hangar par des bâtiments bioclimatiques en matériaux locaux stabilisés.',
      nbClassesConstruites: 56,
      montantEngageFCFA: 448000000,
      partenaireFinancement: 'Partenariat Mondial pour l’Éducation (PME / GPE)',
      anneeBudgetaire: 2026,
      statut: 'RECEPTION_PROVISOIRE'
    }
  ];

  const filteredRegions = selectedRegion === 'TOUTES' 
    ? regionalData 
    : regionalData.filter(r => r.region === selectedRegion);

  const filteredInvestments = investments.filter(inv => {
    const matchReg = selectedRegion === 'TOUTES' || inv.region === selectedRegion;
    const matchType = filterTypeTravaux === 'TOUS' || inv.typeTravaux === filterTypeTravaux;
    return matchReg && matchType;
  });

  const totalInvesti = filteredInvestments.reduce((acc, curr) => acc + curr.montantEngageFCFA, 0);
  const totalClasses = filteredInvestments.reduce((acc, curr) => acc + (curr.nbClassesConstruites || 0), 0);

  return (
    <div className="space-y-6">
      {/* En-tête Transparence Républicaine */}
      <div 
        className="rounded-2xl border p-5 shadow-xs bg-linear-to-r from-emerald-900 via-teal-900 to-slate-900 text-white relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Transparence & Open Data République du Niger
                </span>
                <span className="text-slate-300 text-xs">·</span>
                <span className="text-xs text-slate-300">Article 14 de la Constitution & Loi 98-12</span>
              </div>
              <h2 className="text-2xl font-black mt-1 tracking-tight">
                Portail Citoyen de Transparence Éducative
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                Consultez en libre accès les indicateurs officiels consolidés sur les performances académiques des 8 régions et le suivi rigoureux des investissements publics réalisés dans nos établissements.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-white/10 border border-white/20 text-white text-xs font-bold px-3 py-2 rounded-xl backdrop-blur-md cursor-pointer"
            >
              <option value="TOUTES" className="text-slate-900">Toutes les Régions (National)</option>
              <option value="Niamey" className="text-slate-900">Région de Niamey</option>
              <option value="Maradi" className="text-slate-900">Région de Maradi</option>
              <option value="Zinder" className="text-slate-900">Région de Zinder</option>
              <option value="Tahoua" className="text-slate-900">Région de Tahoua</option>
              <option value="Tillabéri" className="text-slate-900">Région de Tillabéri</option>
              <option value="Dosso" className="text-slate-900">Région de Dosso</option>
              <option value="Diffa" className="text-slate-900">Région de Diffa</option>
              <option value="Agadez" className="text-slate-900">Région d’Agadez</option>
            </select>
          </div>
        </div>

        {/* Indicateurs Synthétiques Nationaux */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-white/10">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Taux Réussite CEP Moyen</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">73.4%</span>
            <span className="text-[10px] text-slate-400">+3.1% vs session précédente</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Investissements Engagés</span>
            <span className="text-xl font-black text-amber-300 mt-1 block">1.68 Milliard</span>
            <span className="text-[10px] text-slate-400">FCFA alloués en 2026</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Classes en Dur Bâties</span>
            <span className="text-2xl font-black text-cyan-300 mt-1 block">140 Classes</span>
            <span className="text-[10px] text-slate-400">Remplacement paillotes actif</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Parité Filles / Garçons</span>
            <span className="text-2xl font-black text-purple-300 mt-1 block">0.93</span>
            <span className="text-[10px] text-slate-400">Objectif 1.00 d’ici 2028</span>
          </div>
        </div>
      </div>

      {/* SECTION 1 : PERFORMANCES SCOLAIRES RÉGIONALES ANONYMISÉES */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-600" />
              <span>Indicateurs de Réussite Académique par Région</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Taux de réussite aux examens officiels d’État (CEP, BEPC, Baccalauréat) - Session 2025-2026
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">
              {filteredRegions.length} région(s) affichée(s)
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Région</th>
                <th className="py-3 px-3">Établissements</th>
                <th className="py-3 px-3">Effectif Élèves</th>
                <th className="py-3 px-3">Taux CEP</th>
                <th className="py-3 px-3">Taux BEPC</th>
                <th className="py-3 px-3">Taux BAC</th>
                <th className="py-3 px-3">Indice Parité F/G</th>
                <th className="py-3 px-3">Bâtiments en Dur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredRegions.map((reg) => (
                <tr key={reg.region} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{reg.region}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{reg.nbEtablissements.toLocaleString()}</td>
                  <td className="py-3 px-3 font-semibold">{reg.effectifTotal.toLocaleString()}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {reg.tauxReussiteCEP}%
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-200">
                      {reg.tauxReussiteBEPC}%
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                      {reg.tauxReussiteBAC}%
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-semibold text-slate-700">
                      {reg.pariteFillesGarcons}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full" 
                          style={{ width: `${reg.classesEnDurPourcent}%` }} 
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-700">{reg.classesEnDurPourcent}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2 : INVESTISSEMENTS PUBLICS EN INFRASTRUCTURES */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-600" />
              <span>Suivi des Investissements Publics & Chantiers Scolaires</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Chaque franc CFA engagé est traçable, du remplacement des paillotes à l’électrification solaire
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterTypeTravaux}
              onChange={(e) => setFilterTypeTravaux(e.target.value)}
              className="p-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <option value="TOUS">Tous types de travaux</option>
              <option value="REMPLACEMENT_PAILLOTES">Remplacement Paillotes</option>
              <option value="FORAGE_EAU">Forages d’Eau Potable</option>
              <option value="ELECTRIFICATION_SOLAIRE">Électrification Solaire</option>
              <option value="BLOCS_LATRINES">Blocs Latrines & Hygiène</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {filteredInvestments.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-extrabold text-[10px] uppercase">
                    {inv.programme}
                  </span>
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {inv.region}
                  </span>
                </div>

                <p className="text-xs text-slate-800 font-medium mt-1 leading-relaxed">
                  {inv.description}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-200/60 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Financement :</span>
                    <strong className="text-slate-900">{inv.partenaireFinancement}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Statut du Chantier :</span>
                    <span className={`inline-flex items-center gap-1 font-bold ${
                      inv.statut === 'ACHEVE' ? 'text-emerald-700' : 'text-amber-700'
                    }`}>
                      <CheckCircle2 className="w-3 h-3" />
                      {inv.statut === 'ACHEVE' ? 'Réceptionné & Actif' : inv.statut === 'RECEPTION_PROVISOIRE' ? 'Réception Provisoire' : 'Travaux en Cours'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Budget Alloué :</span>
                  <span className="text-sm font-black text-slate-900">
                    {inv.montantEngageFCFA.toLocaleString()} FCFA
                  </span>
                </div>
                {inv.nbClassesConstruites && (
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-lg">
                    +{inv.nbClassesConstruites} classes en dur
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
