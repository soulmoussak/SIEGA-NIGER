import React, { useState, useMemo } from 'react';
import {
  Calculator,
  DollarSign,
  TrendingUp,
  Users,
  ShieldCheck,
  Building,
  Award,
  Download,
  Printer,
  Sparkles,
  Info,
  Calendar,
  CheckCircle2,
  FileText,
  AlertCircle,
  HelpCircle,
  Briefcase,
  Layers,
  ChevronRight,
  MapPin
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, AreaChart, Area } from 'recharts';
import { SIGEAUser } from '../../../types/sigea';

interface ModuleSimulationSoldeProps {
  currentUser?: SIGEAUser;
}

// Grille indiciaire fonction publique nigérienne (Enseignement)
interface GrilleEchelon {
  echelon: number;
  indice: number;
  dureeAnnees: number;
}

interface CorpsEnseignement {
  code: string;
  libelle: string;
  categorie: 'A1' | 'A2' | 'B1' | 'B2' | 'C' | 'CONTRACTUEL';
  baseIndiciaire: number;
  echelons: GrilleEchelon[];
}

const CORPS_ENSEIGNEMENT_DATA: CorpsEnseignement[] = [
  {
    code: 'IA_B2',
    libelle: 'Instituteur Adjoint (IA)',
    categorie: 'B2',
    baseIndiciaire: 350,
    echelons: [
      { echelon: 1, indice: 350, dureeAnnees: 2 },
      { echelon: 2, indice: 375, dureeAnnees: 2 },
      { echelon: 3, indice: 405, dureeAnnees: 2 },
      { echelon: 4, indice: 435, dureeAnnees: 2 },
      { echelon: 5, indice: 470, dureeAnnees: 2 },
      { echelon: 6, indice: 505, dureeAnnees: 2 },
      { echelon: 7, indice: 540, dureeAnnees: 2 },
      { echelon: 8, indice: 580, dureeAnnees: 2 },
      { echelon: 9, indice: 620, dureeAnnees: 2 },
      { echelon: 10, indice: 660, dureeAnnees: 2 },
      { echelon: 11, indice: 700, dureeAnnees: 2 },
      { echelon: 12, indice: 745, dureeAnnees: 2 }
    ]
  },
  {
    code: 'IT_B1',
    libelle: 'Instituteur Titulaire (IT)',
    categorie: 'B1',
    baseIndiciaire: 430,
    echelons: [
      { echelon: 1, indice: 430, dureeAnnees: 2 },
      { echelon: 2, indice: 465, dureeAnnees: 2 },
      { echelon: 3, indice: 505, dureeAnnees: 2 },
      { echelon: 4, indice: 550, dureeAnnees: 2 },
      { echelon: 5, indice: 595, dureeAnnees: 2 },
      { echelon: 6, indice: 645, dureeAnnees: 2 },
      { echelon: 7, indice: 695, dureeAnnees: 2 },
      { echelon: 8, indice: 750, dureeAnnees: 2 },
      { echelon: 9, indice: 805, dureeAnnees: 2 },
      { echelon: 10, indice: 865, dureeAnnees: 2 },
      { echelon: 11, indice: 925, dureeAnnees: 2 },
      { echelon: 12, indice: 990, dureeAnnees: 2 }
    ]
  },
  {
    code: 'PESG_A2',
    libelle: 'Professeur Enseignement Secondaire Général (PESG)',
    categorie: 'A2',
    baseIndiciaire: 550,
    echelons: [
      { echelon: 1, indice: 550, dureeAnnees: 2 },
      { echelon: 2, indice: 595, dureeAnnees: 2 },
      { echelon: 3, indice: 650, dureeAnnees: 2 },
      { echelon: 4, indice: 710, dureeAnnees: 2 },
      { echelon: 5, indice: 775, dureeAnnees: 2 },
      { echelon: 6, indice: 840, dureeAnnees: 2 },
      { echelon: 7, indice: 910, dureeAnnees: 2 },
      { echelon: 8, indice: 980, dureeAnnees: 2 },
      { echelon: 9, indice: 1055, dureeAnnees: 2 },
      { echelon: 10, indice: 1130, dureeAnnees: 2 },
      { echelon: 11, indice: 1210, dureeAnnees: 2 },
      { echelon: 12, indice: 1290, dureeAnnees: 2 }
    ]
  },
  {
    code: 'PC_CAPES_A1',
    libelle: 'Professeur Certifié / CAPES (Lycée & Écoles Normales)',
    categorie: 'A1',
    baseIndiciaire: 650,
    echelons: [
      { echelon: 1, indice: 650, dureeAnnees: 2 },
      { echelon: 2, indice: 710, dureeAnnees: 2 },
      { echelon: 3, indice: 780, dureeAnnees: 2 },
      { echelon: 4, indice: 855, dureeAnnees: 2 },
      { echelon: 5, indice: 935, dureeAnnees: 2 },
      { echelon: 6, indice: 1020, dureeAnnees: 2 },
      { echelon: 7, indice: 1110, dureeAnnees: 2 },
      { echelon: 8, indice: 1205, dureeAnnees: 2 },
      { echelon: 9, indice: 1300, dureeAnnees: 2 },
      { echelon: 10, indice: 1400, dureeAnnees: 2 },
      { echelon: 11, indice: 1510, dureeAnnees: 2 },
      { echelon: 12, indice: 1620, dureeAnnees: 2 }
    ]
  },
  {
    code: 'INSPECTEUR_A1',
    libelle: 'Inspecteur Pédagogique (ICEP / DREN)',
    categorie: 'A1',
    baseIndiciaire: 800,
    echelons: [
      { echelon: 1, indice: 800, dureeAnnees: 2 },
      { echelon: 2, indice: 880, dureeAnnees: 2 },
      { echelon: 3, indice: 970, dureeAnnees: 2 },
      { echelon: 4, indice: 1070, dureeAnnees: 2 },
      { echelon: 5, indice: 1180, dureeAnnees: 2 },
      { echelon: 6, indice: 1290, dureeAnnees: 2 },
      { echelon: 7, indice: 1410, dureeAnnees: 2 },
      { echelon: 8, indice: 1530, dureeAnnees: 2 },
      { echelon: 9, indice: 1660, dureeAnnees: 2 },
      { echelon: 10, indice: 1790, dureeAnnees: 2 },
      { echelon: 11, indice: 1920, dureeAnnees: 2 },
      { echelon: 12, indice: 2050, dureeAnnees: 2 }
    ]
  },
  {
    code: 'CONTRACTUEL_ETAT',
    libelle: 'Enseignant Contractuel de l’État (Contrat FP)',
    categorie: 'CONTRACTUEL',
    baseIndiciaire: 380,
    echelons: [
      { echelon: 1, indice: 380, dureeAnnees: 2 },
      { echelon: 2, indice: 410, dureeAnnees: 2 },
      { echelon: 3, indice: 440, dureeAnnees: 2 },
      { echelon: 4, indice: 475, dureeAnnees: 2 },
      { echelon: 5, indice: 510, dureeAnnees: 2 },
      { echelon: 6, indice: 550, dureeAnnees: 2 },
      { echelon: 7, indice: 590, dureeAnnees: 2 },
      { echelon: 8, indice: 630, dureeAnnees: 2 }
    ]
  }
];

// Zones d'indemnité d'éloignement / sujétion territoriale au Niger
export const ZONES_GEOGRAPHIQUES_DATA = [
  {
    code: 'ZONE_1',
    label: 'Zone 1 : Niamey Urbain (Grandes agglomérations)',
    indemniteZoneFCFA: 10000,
    description: 'Chef-lieu national, infrastructures complètes.'
  },
  {
    code: 'ZONE_2',
    label: 'Zone 2 : Chefs-lieux régionaux (Maradi, Zinder, Dosso, Tahoua, Tillabéri, Agadez-Ville)',
    indemniteZoneFCFA: 25000,
    description: 'Villes régionales, accès réseau routier et commodités.'
  },
  {
    code: 'ZONE_3',
    label: 'Zone 3 : Communes rurales éloignées & Postes isolés',
    indemniteZoneFCFA: 45000,
    description: 'Postes de brousse, zone d’accès difficile, sujétion d’isolement.'
  },
  {
    code: 'ZONE_4',
    label: 'Zone 4 : Zones d’insécurité / Frontières & Grand Nord désertique (Diffa, Tillabéri Nord, Bilma)',
    indemniteZoneFCFA: 65000,
    description: 'Zone d’urgence sécuritaire et de très grand éloignement saharien.'
  }
];

export const ModuleSimulationSolde: React.FC<ModuleSimulationSoldeProps> = ({ currentUser }) => {
  // Mode de vue : Enseignant (bulletin individuel) vs Administrateur (projection budgétaire 5 ans)
  const [viewMode, setViewMode] = useState<'ENSEIGNANT' | 'ADMIN_5ANS'>('ENSEIGNANT');

  // Paramètres de simulation Enseignant
  const [selectedCorpsCode, setSelectedCorpsCode] = useState<string>('IT_B1');
  const [selectedEchelon, setSelectedEchelon] = useState<number>(3);
  const [selectedZoneCode, setSelectedZoneCode] = useState<string>('ZONE_3');
  const [hasPrimeCraie, setHasPrimeCraie] = useState<boolean>(true);
  const [hasPrimeEncadrement, setHasPrimeEncadrement] = useState<boolean>(false);
  const [hasIndemniteLogement, setHasIndemniteLogement] = useState<boolean>(true);
  const [nbEnfants, setNbEnfants] = useState<number>(2);
  const [valeurPointIndice, setValeurPointIndice] = useState<number>(275); // FCFA par point d'indice

  // Paramètres de projection Administrateur (5 ans)
  const [tauxGVTAnnuel, setTauxGVTAnnuel] = useState<number>(3.2); // Glissement Vieillesse Technicité
  const [recrutementsAnnuels, setRecrutementsAnnuels] = useState<number>(3500); // Nouveaux enseignants par an
  const [revalorisationZonePct, setRevalorisationZonePct] = useState<number>(5); // Revalorisation zone difficile

  // Calculs Enseignant
  const corpsSelectionne = useMemo(() => {
    return CORPS_ENSEIGNEMENT_DATA.find(c => c.code === selectedCorpsCode) || CORPS_ENSEIGNEMENT_DATA[1];
  }, [selectedCorpsCode]);

  const echelonData = useMemo(() => {
    return corpsSelectionne.echelons.find(e => e.echelon === selectedEchelon) || corpsSelectionne.echelons[0];
  }, [corpsSelectionne, selectedEchelon]);

  const zoneSelectionnee = useMemo(() => {
    return ZONES_GEOGRAPHIQUES_DATA.find(z => z.code === selectedZoneCode) || ZONES_GEOGRAPHIQUES_DATA[2];
  }, [selectedZoneCode]);

  // Salaire de base indiciaire (SBI)
  const salaireBaseIndiciaire = useMemo(() => {
    return echelonData.indice * valeurPointIndice;
  }, [echelonData, valeurPointIndice]);

  // Primes & Indemnités
  const primeCraieMontant = hasPrimeCraie ? 25000 : 0; // Fixe officielle MEN
  const primeEncadrementMontant = hasPrimeEncadrement ? 35000 : 0; // Direction / tutorat
  const primeLogementMontant = hasIndemniteLogement 
    ? (corpsSelectionne.categorie === 'A1' ? 45000 : corpsSelectionne.categorie === 'A2' ? 35000 : 25000)
    : 0;
  const indemniteZoneMontant = zoneSelectionnee.indemniteZoneFCFA;
  const allocationsFamiliales = nbEnfants * 2500; // 2500 FCFA par enfant au Niger

  const totalPrimesEtIndemnites = primeCraieMontant + primeEncadrementMontant + primeLogementMontant + indemniteZoneMontant + allocationsFamiliales;
  const salaireBrutMensuel = salaireBaseIndiciaire + totalPrimesEtIndemnites;

  // Retenues légales au Niger
  // Caisse de Retraite du Niger (CRN) = 6% du salaire de base
  const retenueCRN = Math.round(salaireBaseIndiciaire * 0.06);
  // Impôt Unique sur les Traitements et Salaires (IUTS) progressif estimé
  const baseImposable = Math.max(0, salaireBrutMensuel - retenueCRN - allocationsFamiliales);
  const retenueIUTS = Math.round(baseImposable * 0.095);
  // Total retenues
  const totalRetenues = retenueCRN + retenueIUTS;
  // Net à payer
  const salaireNetMensuel = salaireBrutMensuel - totalRetenues;

  // Projections Budgétaires 5 Ans pour Administrateur (2026 à 2030)
  const projection5AnsData = useMemo(() => {
    const anneeBase = 2026;
    const effectifBase = 68420; // Effectif total enseignants au Niger
    const masseSalarialeBase = 142.5; // Milliards FCFA en 2026

    const annees = [2026, 2027, 2028, 2029, 2030];
    return annees.map((annee, idx) => {
      const cohorteRecrutement = idx * recrutementsAnnuels;
      const effectifTotal = effectifBase + cohorteRecrutement;
      const facteurGVT = Math.pow(1 + (tauxGVTAnnuel / 100), idx);
      const facteurZone = Math.pow(1 + (revalorisationZonePct / 100), idx);

      const masseSalaireBase = (masseSalarialeBase * 0.65) * facteurGVT * (effectifTotal / effectifBase);
      const massePrimes = (masseSalarialeBase * 0.25) * facteurZone * (effectifTotal / effectifBase);
      const masseRetenuesEtCharges = (masseSalarialeBase * 0.10) * facteurGVT * (effectifTotal / effectifBase);
      const budgetTotal = Math.round((masseSalaireBase + massePrimes + masseRetenuesEtCharges) * 10) / 10;

      return {
        annee: `${annee}`,
        effectifEnseignants: effectifTotal,
        nouveauxRecrues: idx === 0 ? 0 : recrutementsAnnuels,
        salaireBaseMilliards: Math.round(masseSalaireBase * 10) / 10,
        primesMilliards: Math.round(massePrimes * 10) / 10,
        chargesMilliards: Math.round(masseRetenuesEtCharges * 10) / 10,
        budgetTotalMilliards: budgetTotal
      };
    });
  }, [tauxGVTAnnuel, recrutementsAnnuels, revalorisationZonePct]);

  // Impression du bulletin
  const handleImprimerBulletin = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* En-tête du sous-module Solde */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 rounded-2xl p-6 text-white border border-emerald-800/40 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Direction de la Solde & Gestion Prévisionnelle RH (DGRH)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono text-emerald-200">
                Grille Indiciaire & Primes Réglementaires
              </span>
            </div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Calculator className="w-6 h-6 text-emerald-400" />
              Simulation de Solde, Primes & Projections Budgétaires
            </h2>
            <p className="text-xs text-emerald-200/80 max-w-3xl leading-relaxed">
              Outil officiel de simulation des bulletins de paie enseignants (échelon, primes de craie, zone géographique, allocations) et de projection pluriannuelle de la masse salariale du Ministère de l'Éducation Nationale.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-emerald-900/60 p-1.5 rounded-xl border border-emerald-500/30">
            <button
              onClick={() => setViewMode('ENSEIGNANT')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'ENSEIGNANT'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Vue Enseignant (Bulletin)</span>
            </button>
            <button
              onClick={() => setViewMode('ADMIN_5ANS')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'ADMIN_5ANS'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-300 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Vue Administrateur (5 Ans)</span>
            </button>
          </div>
        </div>
      </div>

      {/* --- VUE 1 : ENSEIGNANT (SIMULATION BULLETIN INDIVIDUEL) --- */}
      {viewMode === 'ENSEIGNANT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Formulaire des paramètres de l'enseignant */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Briefcase className="w-4 h-4 text-emerald-700" />
                Paramètres de Carrière & Affectation
              </h3>

              {/* Corps / Cadre */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Corps de l'Enseignement :</label>
                <select
                  value={selectedCorpsCode}
                  onChange={(e) => setSelectedCorpsCode(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                >
                  {CORPS_ENSEIGNEMENT_DATA.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.libelle} (Cat. {c.categorie})
                    </option>
                  ))}
                </select>
              </div>

              {/* Échelon */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-slate-700">Échelon Actuel :</label>
                  <span className="font-mono font-bold text-emerald-800">
                    Échelon {selectedEchelon} (Indice {echelonData.indice})
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={corpsSelectionne.echelons.length}
                  value={selectedEchelon}
                  onChange={(e) => setSelectedEchelon(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Échelon 1 ({corpsSelectionne.echelons[0].indice})</span>
                  <span>Échelon {corpsSelectionne.echelons.length} ({corpsSelectionne.echelons[corpsSelectionne.echelons.length - 1].indice})</span>
                </div>
              </div>

              {/* Zone Géographique */}
              <div className="space-y-1 pt-1">
                <label className="text-xs font-bold text-slate-700 block">Zone d'Affectation Géographique :</label>
                <select
                  value={selectedZoneCode}
                  onChange={(e) => setSelectedZoneCode(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                >
                  {ZONES_GEOGRAPHIQUES_DATA.map(z => (
                    <option key={z.code} value={z.code}>
                      {z.label} (+{z.indemniteZoneFCFA.toLocaleString('fr-FR')} FCFA)
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 italic mt-0.5">
                  {zoneSelectionnee.description}
                </p>
              </div>

              {/* Primes Spécifiques */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-800 block">Primes & Indemnités d'Enseignement :</span>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 transition">
                  <input
                    type="checkbox"
                    checked={hasPrimeCraie}
                    onChange={(e) => setHasPrimeCraie(e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                  <div className="text-xs flex-1">
                    <span className="font-bold text-slate-800">Prime de Craie & Sujétion Pédagogique</span>
                    <span className="text-[11px] text-slate-500 block">25 000 FCFA / mois (Titre statutaire MEN)</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 transition">
                  <input
                    type="checkbox"
                    checked={hasPrimeEncadrement}
                    onChange={(e) => setHasPrimeEncadrement(e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                  <div className="text-xs flex-1">
                    <span className="font-bold text-slate-800">Indemnité d'Encadrement / Direction</span>
                    <span className="text-[11px] text-slate-500 block">35 000 FCFA / mois (Directeur / Maître tuteur)</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 transition">
                  <input
                    type="checkbox"
                    checked={hasIndemniteLogement}
                    onChange={(e) => setHasIndemniteLogement(e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                  <div className="text-xs flex-1">
                    <span className="font-bold text-slate-800">Indemnité Représentative de Logement</span>
                    <span className="text-[11px] text-slate-500 block">
                      {corpsSelectionne.categorie === 'A1' ? '45 000' : corpsSelectionne.categorie === 'A2' ? '35 000' : '25 000'} FCFA / mois
                    </span>
                  </div>
                </label>
              </div>

              {/* Charge de famille */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-slate-700">Enfants à Charge :</label>
                  <span className="font-mono font-bold text-slate-900">{nbEnfants} enfants (+{(nbEnfants * 2500).toLocaleString('fr-FR')} FCFA)</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  value={nbEnfants}
                  onChange={(e) => setNbEnfants(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Bulletin de paie officiel simulé */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl border-2 border-slate-300 p-6 shadow-md print:border-none print:shadow-none space-y-5">
              {/* En-tête officiel du bulletin */}
              <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1">
                <div className="text-xs font-serif font-black tracking-widest text-slate-900 uppercase">
                  RÉPUBLIQUE DU NIGER
                </div>
                <div className="text-[11px] font-serif text-slate-700">
                  Ministère de l'Éducation Nationale · Direction Générale des Ressources Humaines
                </div>
                <div className="text-[10px] font-mono text-emerald-800 font-bold uppercase tracking-wider">
                  BULLETIN DE PAIE SIMULÉ · EXERCICE 2026
                </div>
              </div>

              {/* Fiche signalétique agent */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-medium">
                <div>
                  <span className="text-[10px] text-slate-500 block">Grade / Corps</span>
                  <span className="font-bold text-slate-900">{corpsSelectionne.libelle}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Échelon & Indice</span>
                  <span className="font-bold text-slate-900">Éch. {selectedEchelon} · Ind. {echelonData.indice}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Zone d'Affectation</span>
                  <span className="font-bold text-slate-900">{zoneSelectionnee.code}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Valeur du Point</span>
                  <span className="font-mono font-bold text-slate-900">{valeurPointIndice} FCFA</span>
                </div>
              </div>

              {/* Détail des rubriques */}
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Rubrique de Solde</th>
                      <th className="py-2 px-3 text-right">Gains (FCFA)</th>
                      <th className="py-2 px-3 text-right">Retenues (FCFA)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        Traitement de Base Indiciaire (SBI)
                        <span className="text-[10px] text-slate-400 block font-normal">
                          {echelonData.indice} points × {valeurPointIndice} FCFA
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        {salaireBaseIndiciaire.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-400">-</td>
                    </tr>

                    {hasPrimeCraie && (
                      <tr>
                        <td className="py-2 px-3 text-slate-700">Prime de Craie & Sujétion Pédagogique</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-900">
                          {primeCraieMontant.toLocaleString('fr-FR')}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                      </tr>
                    )}

                    {hasPrimeEncadrement && (
                      <tr>
                        <td className="py-2 px-3 text-slate-700">Prime d'Encadrement & Responsabilité</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-900">
                          {primeEncadrementMontant.toLocaleString('fr-FR')}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                      </tr>
                    )}

                    {hasIndemniteLogement && (
                      <tr>
                        <td className="py-2 px-3 text-slate-700">Indemnité de Logement (Cat. {corpsSelectionne.categorie})</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-900">
                          {primeLogementMontant.toLocaleString('fr-FR')}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                      </tr>
                    )}

                    <tr>
                      <td className="py-2 px-3 text-slate-700">
                        Indemnité de Zone & Éloignement ({zoneSelectionnee.code})
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-900">
                        {indemniteZoneMontant.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                    </tr>

                    {allocationsFamiliales > 0 && (
                      <tr>
                        <td className="py-2 px-3 text-slate-700">
                          Allocations Familiales ({nbEnfants} enfants à charge)
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-900">
                          {allocationsFamiliales.toLocaleString('fr-FR')}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                      </tr>
                    )}

                    {/* Retenues */}
                    <tr className="bg-rose-50/50">
                      <td className="py-2 px-3 text-slate-700">
                        Caisse de Retraite du Niger (CRN - 6%)
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-rose-700">
                        {retenueCRN.toLocaleString('fr-FR')}
                      </td>
                    </tr>

                    <tr className="bg-rose-50/50">
                      <td className="py-2 px-3 text-slate-700">
                        Impôt sur les Traitements & Salaires (IUTS)
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-400">-</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-rose-700">
                        {retenueIUTS.toLocaleString('fr-FR')}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td className="py-2.5 px-3 text-slate-800">Sous-totaux Bruts & Retenues</td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-800">
                        {salaireBrutMensuel.toLocaleString('fr-FR')} F
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-rose-800">
                        {totalRetenues.toLocaleString('fr-FR')} F
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Résumé Net à Payer */}
              <div className="bg-emerald-50 border-2 border-emerald-500/40 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                    Salaire Net Mensuel à Payer
                  </span>
                  <div className="text-2xl font-black text-emerald-900 font-mono">
                    {salaireNetMensuel.toLocaleString('fr-FR')} FCFA
                  </div>
                  <span className="text-[10px] text-emerald-700">
                    Payable sur compte Trésor Public / Banque primaire
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleImprimerBulletin}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Imprimer Fiche</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- VUE 2 : ADMINISTRATEUR (PROJECTIONS BUDGÉTAIRES SUR 5 ANS) --- */}
      {viewMode === 'ADMIN_5ANS' && (
        <div className="space-y-6">
          {/* Panneau de configuration des hypothèses */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                Hypothèses de Cadrage Macro-Budgétaire MEN (Horizon 2026 - 2030)
              </span>
              <span className="text-xs text-slate-500 font-mono">LOLF & Programme LOSEN V5</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Taux GVT Annuel :</span>
                  <span className="font-mono font-black text-emerald-700">{tauxGVTAnnuel}% / an</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={6.0}
                  step={0.1}
                  value={tauxGVTAnnuel}
                  onChange={(e) => setTauxGVTAnnuel(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">
                  Glissement Vieillesse-Technicité (Avancements biennaux d'échelon).
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Recrutements Annuels :</span>
                  <span className="font-mono font-black text-blue-700">+{recrutementsAnnuels} maîtres</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={7000}
                  step={250}
                  value={recrutementsAnnuels}
                  onChange={(e) => setRecrutementsAnnuels(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">
                  Cohortes annuelles pour résorption des classes sous paillote.
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Revalorisation Zone :</span>
                  <span className="font-mono font-black text-purple-700">+{revalorisationZonePct}% / an</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={revalorisationZonePct}
                  onChange={(e) => setRevalorisationZonePct(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">
                  Incitation financière pour le maintien des enseignants en brousse.
                </span>
              </div>
            </div>
          </div>

          {/* Graphique de projection pluriannuelle */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-700" />
                  Trajectoire Pluriannuelle de la Masse Salariale Enseignante (Milliards FCFA)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ventilation par traitement de base, primes de craie/zone et charges sociales sur 5 ans.
                </p>
              </div>

              <div className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                Budget 2030 Projeté : <span className="font-black font-mono">{projection5AnsData[4].budgetTotalMilliards} Mds FCFA</span>
              </div>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projection5AnsData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="annee" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} unit=" Mds" />
                  <Tooltip
                    formatter={(val: any) => [`${val} Milliards FCFA`]}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="salaireBaseMilliards" name="Traitement de Base Indiciaire" fill="#059669" stackId="a" />
                  <Bar dataKey="primesMilliards" name="Primes (Craie, Zone, Logement)" fill="#0284c7" stackId="a" />
                  <Bar dataKey="chargesMilliards" name="Charges & Retenues Patronales" fill="#e11d48" stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tableau détaillé des projections quinquennales */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Ventilation Quinquennale Consolidée (2026 - 2030)
            </h4>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Exercice</th>
                    <th className="py-2.5 px-3 text-right">Effectif Total</th>
                    <th className="py-2.5 px-3 text-right">Nouveaux Recrutés</th>
                    <th className="py-2.5 px-3 text-right">Base Indiciaire (Mds)</th>
                    <th className="py-2.5 px-3 text-right">Primes & Zones (Mds)</th>
                    <th className="py-2.5 px-3 text-right">Charges Sociales (Mds)</th>
                    <th className="py-2.5 px-3 text-right font-black">Budget Global (Mds FCFA)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {projection5AnsData.map((row) => (
                    <tr key={row.annee} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 font-bold text-slate-900 font-mono">
                        {row.annee}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {row.effectifEnseignants.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-blue-700">
                        {row.nouveauxRecrues > 0 ? `+${row.nouveauxRecrues.toLocaleString('fr-FR')}` : 'Base'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {row.salaireBaseMilliards} Mds
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-sky-700">
                        {row.primesMilliards} Mds
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-rose-700">
                        {row.chargesMilliards} Mds
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-800">
                        {row.budgetTotalMilliards} Mds FCFA
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
