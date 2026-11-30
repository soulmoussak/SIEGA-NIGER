/**
 * SIGEA-MEN Niger - Module 'Pilotage des Directions Régionales et Départementales' (DREN / DDEP)
 * Formulaires de remontée d'activités territoriales,
 * Suivi géographique des taux d'exécution des missions par académie/région,
 * et Vue consolidée pour le cabinet du Ministre et le Secrétariat Général.
 */

import React, { useState } from 'react';
import {
  MapPin,
  Building2,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  Filter,
  Download,
  FileText,
  UserCheck,
  Send,
  Sparkles,
  BarChart3,
  X,
  Compass
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { D3StatisticalCorrelationPanel } from '../../analytics/D3StatisticalCorrelationPanel';

export interface RemonteeActiviteTerritoriale {
  id: string;
  codeRemontee: string;
  region: string;
  departement: string;
  titreMission: string;
  directionTutelle: 'DREN' | 'DDEP' | 'INSPECTION';
  directeurSignataire: string;
  tauxExecutionPct: number;
  effectifBeneficiaires: number;
  budgetConsommeFcfa: number;
  difficultesMajeures: string;
  mesuresCorrectives: string;
  statutTransmission: 'TRANSMIS_CABINET' | 'EN_INSTRUCTION' | 'VISE_MINISTRE';
  dateSoumission: string;
}

export interface PerformanceAcademie {
  region: string;
  chefLieu: string;
  directeurNom: string;
  nombreDepartements: number;
  nombreEtablissements: number;
  tauxExecutionGlobalPct: number;
  missionsTerminees: number;
  missionsEnCours: number;
  missionsEnRetard: number;
  statutGlobal: 'EXCELLENT' | 'SATISFAISANT' | 'VIGILANCE_REQUISE';
  indiceGouvernance: number; // sur 100
}

interface ModulePilotageTerritorialProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModulePilotageTerritorial: React.FC<ModulePilotageTerritorialProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<'SUIVI_GEOGRAPHIQUE' | 'REMONTEES_ACTIVITES' | 'VUE_CABINET_MINISTRE'>('VUE_CABINET_MINISTRE');

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('suivi') || activeSubModule.includes('geo') || activeSubModule.includes('carte')) {
      setActiveTab('SUIVI_GEOGRAPHIQUE');
    } else if (activeSubModule.includes('remontee') || activeSubModule.includes('formulaire') || activeSubModule.includes('activite')) {
      setActiveTab('REMONTEES_ACTIVITES');
    } else if (activeSubModule.includes('cabinet') || activeSubModule.includes('ministre') || activeSubModule.includes('consolide')) {
      setActiveTab('VUE_CABINET_MINISTRE');
    }
  }, [activeSubModule]);

  // Données des académies
  const [academies] = useState<PerformanceAcademie[]>([
    {
      region: 'Niamey',
      chefLieu: 'Niamey Ville',
      directeurNom: 'M. Abdoulaye Boubacar (DREN)',
      nombreDepartements: 5,
      nombreEtablissements: 420,
      tauxExecutionGlobalPct: 92.4,
      missionsTerminees: 48,
      missionsEnCours: 6,
      missionsEnRetard: 1,
      statutGlobal: 'EXCELLENT',
      indiceGouvernance: 94
    },
    {
      region: 'Maradi',
      chefLieu: 'Maradi',
      directeurNom: 'Mme Aïchatou Garba (DREN)',
      nombreDepartements: 8,
      nombreEtablissements: 1140,
      tauxExecutionGlobalPct: 86.8,
      missionsTerminees: 52,
      missionsEnCours: 11,
      missionsEnRetard: 3,
      statutGlobal: 'SATISFAISANT',
      indiceGouvernance: 88
    },
    {
      region: 'Zinder',
      chefLieu: 'Zinder',
      directeurNom: 'M. Moustapha Dan Kani (DREN)',
      nombreDepartements: 10,
      nombreEtablissements: 1280,
      tauxExecutionGlobalPct: 84.5,
      missionsTerminees: 47,
      missionsEnCours: 14,
      missionsEnRetard: 4,
      statutGlobal: 'SATISFAISANT',
      indiceGouvernance: 85
    },
    {
      region: 'Tahoua',
      chefLieu: 'Tahoua',
      directeurNom: 'M. Ousmane Mahamadou (DREN)',
      nombreDepartements: 8,
      nombreEtablissements: 980,
      tauxExecutionGlobalPct: 81.2,
      missionsTerminees: 39,
      missionsEnCours: 12,
      missionsEnRetard: 5,
      statutGlobal: 'SATISFAISANT',
      indiceGouvernance: 82
    },
    {
      region: 'Dosso',
      chefLieu: 'Dosso',
      directeurNom: 'M. Issoufou Amadou (DREN)',
      nombreDepartements: 7,
      nombreEtablissements: 760,
      tauxExecutionGlobalPct: 88.3,
      missionsTerminees: 43,
      missionsEnCours: 8,
      missionsEnRetard: 2,
      statutGlobal: 'EXCELLENT',
      indiceGouvernance: 90
    },
    {
      region: 'Tillabéri',
      chefLieu: 'Tillabéri',
      directeurNom: 'M. Seydou Seyni (DREN)',
      nombreDepartements: 13,
      nombreEtablissements: 1350,
      tauxExecutionGlobalPct: 73.6,
      missionsTerminees: 34,
      missionsEnCours: 16,
      missionsEnRetard: 9,
      statutGlobal: 'VIGILANCE_REQUISE',
      indiceGouvernance: 75
    },
    {
      region: 'Diffa',
      chefLieu: 'Diffa',
      directeurNom: 'M. Harouna Malam (DREN)',
      nombreDepartements: 6,
      nombreEtablissements: 410,
      tauxExecutionGlobalPct: 76.1,
      missionsTerminees: 29,
      missionsEnCours: 9,
      missionsEnRetard: 6,
      statutGlobal: 'VIGILANCE_REQUISE',
      indiceGouvernance: 78
    },
    {
      region: 'Agadez',
      chefLieu: 'Agadez',
      directeurNom: 'Mme Fatima Ibrahim (DREN)',
      nombreDepartements: 6,
      nombreEtablissements: 320,
      tauxExecutionGlobalPct: 85.0,
      missionsTerminees: 31,
      missionsEnCours: 7,
      missionsEnRetard: 2,
      statutGlobal: 'SATISFAISANT',
      indiceGouvernance: 87
    }
  ]);

  // Remontées d'activités territoriales
  const [remontees, setRemontees] = useState<RemonteeActiviteTerritoriale[]>([
    {
      id: 'REM-2026-001',
      codeRemontee: 'DREN-MAR-T1',
      region: 'Maradi',
      departement: 'Madarounfa',
      titreMission: 'Supervision de la distribution des manuels scolaires et kits didactiques CP/CE1',
      directionTutelle: 'DREN',
      directeurSignataire: 'Mme Aïchatou Garba',
      tauxExecutionPct: 95.0,
      effectifBeneficiaires: 14200,
      budgetConsommeFcfa: 4800000,
      difficultesMajeures: 'Accessibilité difficile sur 4 écoles insulaires du Goulbi N\'Maradi.',
      mesuresCorrectives: 'Appui des pirogues du comité villageois COGES pour acheminement.',
      statutTransmission: 'VISE_MINISTRE',
      dateSoumission: '2026-03-20'
    },
    {
      id: 'REM-2026-002',
      codeRemontee: 'DDEP-TIL-04',
      region: 'Tillabéri',
      departement: 'Torodi',
      titreMission: 'Opération sécurisation et relocalisation des classes sous paillote en zone d\'insécurité',
      directionTutelle: 'DDEP',
      directeurSignataire: 'M. Idrissa Adamou (DDEP)',
      tauxExecutionPct: 72.0,
      effectifBeneficiaires: 3800,
      budgetConsommeFcfa: 8200000,
      difficultesMajeures: 'Escortes FDS indispensables ralentissant la livraison des matériaux.',
      mesuresCorrectives: 'Priorisation des cours par radio et plateformes solaires d\'urgence.',
      statutTransmission: 'TRANSMIS_CABINET',
      dateSoumission: '2026-03-24'
    },
    {
      id: 'REM-2026-003',
      codeRemontee: 'DREN-ZIN-T1',
      region: 'Zinder',
      departement: 'Mirriah',
      titreMission: 'Campagne de sensibilisation parentale pour le maintien des jeunes filles au collège',
      directionTutelle: 'DREN',
      directeurSignataire: 'M. Moustapha Dan Kani',
      tauxExecutionPct: 91.5,
      effectifBeneficiaires: 8900,
      budgetConsommeFcfa: 3100000,
      difficultesMajeures: 'Résistance dans certains hameaux ruraux.',
      mesuresCorrectives: 'Implication des chefs de canton et des marraines AME régionales.',
      statutTransmission: 'TRANSMIS_CABINET',
      dateSoumission: '2026-03-22'
    }
  ]);

  const [selectedRegionFilter, setSelectedRegionFilter] = useState('TOUTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Formulaire nouvelle remontée
  const [showRemonteeModal, setShowRemonteeModal] = useState(false);
  const [newRemontee, setNewRemontee] = useState({
    region: 'Niamey',
    departement: 'Niamey 1',
    titreMission: '',
    directionTutelle: 'DREN' as const,
    directeurSignataire: `${currentUser.prenom} ${currentUser.nom}`,
    tauxExecutionPct: 80,
    effectifBeneficiaires: 1000,
    budgetConsommeFcfa: 2000000,
    difficultesMajeures: '',
    mesuresCorrectives: ''
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateRemontee = (e: React.FormEvent) => {
    e.preventDefault();
    const created: RemonteeActiviteTerritoriale = {
      id: `REM-${Date.now()}`,
      codeRemontee: `REM-${newRemontee.region.substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`,
      region: newRemontee.region,
      departement: newRemontee.departement,
      titreMission: newRemontee.titreMission,
      directionTutelle: newRemontee.directionTutelle,
      directeurSignataire: newRemontee.directeurSignataire,
      tauxExecutionPct: Number(newRemontee.tauxExecutionPct),
      effectifBeneficiaires: Number(newRemontee.effectifBeneficiaires),
      budgetConsommeFcfa: Number(newRemontee.budgetConsommeFcfa),
      difficultesMajeures: newRemontee.difficultesMajeures || 'Aucune difficulté majeure signalée.',
      mesuresCorrectives: newRemontee.mesuresCorrectives || 'Maintien du calendrier opérationnel standard.',
      statutTransmission: 'TRANSMIS_CABINET',
      dateSoumission: new Date().toISOString().split('T')[0]
    };

    setRemontees([created, ...remontees]);
    setShowRemonteeModal(false);
    showToast(`Remontée d'activité ${created.codeRemontee} transmise au Cabinet du Ministre !`);
  };

  const handleViserCabinet = (id: string) => {
    setRemontees(prev => prev.map(r => r.id === id ? { ...r, statutTransmission: 'VISE_MINISTRE' } : r));
    showToast('Visa ministériel appliqué avec succès au dossier de remontée territoriale.');
  };

  // Moyennes nationales
  const tauxMoyenNational = Math.round(
    (academies.reduce((acc, a) => acc + a.tauxExecutionGlobalPct, 0) / academies.length) * 10
  ) / 10;
  const totalMissionsTerminees = academies.reduce((acc, a) => acc + a.missionsTerminees, 0);
  const totalMissionsRetard = academies.reduce((acc, a) => acc + a.missionsEnRetard, 0);

  const filteredRemontees = remontees.filter(r => {
    const matchReg = selectedRegionFilter === 'TOUTES' || r.region === selectedRegionFilter;
    const matchQ = r.titreMission.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   r.codeRemontee.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   r.departement.toLowerCase().includes(searchQuery.toLowerCase());
    return matchReg && matchQ;
  });

  return (
    <div className="space-y-6 p-4 sm:p-6 bg-slate-50 min-h-screen text-slate-800">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in text-xs font-bold border border-slate-700">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Administration Déconcentrée & Territoires
              </span>
              <span className="text-xs text-slate-300">Cabinet du Ministre & 8 Académies Régionales</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Compass className="w-8 h-8 text-blue-400" />
              Pilotage des Directions Régionales & Départementales (DREN / DDEP)
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Consolidation descendante et remontée en temps réel des activités opérationnelles des 8 régions et 63 départements du Niger. Tableau de bord territorial pour le Cabinet du Ministre et suivi des taux d'exécution des missions régaliennes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowRemonteeModal(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouvelle Remontée d'Activité
            </button>
            <button
              onClick={() => showToast('Synthèse territoriale consolidée téléchargée.')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition border border-white/15 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Synthèse Territoriale (PDF)
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Nationaux */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold">
              <TrendingUp className="w-4 h-4" />
              <span>Taux d'Exécution Moyen</span>
            </div>
            <div className="text-xl font-black text-white mt-1">{tauxMoyenNational}%</div>
            <p className="text-[10px] text-slate-300">Moyenne des 8 Académies</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Missions Exécutées</span>
            </div>
            <div className="text-xl font-black text-white mt-1">{totalMissionsTerminees}</div>
            <p className="text-[10px] text-slate-300">Activités régaliennes clôturées</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-rose-300 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4" />
              <span>Retards Constatés</span>
            </div>
            <div className="text-xl font-black text-white mt-1">{totalMissionsRetard}</div>
            <p className="text-[10px] text-slate-300">Missions sous vigilance</p>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <Award className="w-4 h-4" />
              <span>Indice Gouvernance</span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {Math.round(academies.reduce((acc, a) => acc + a.indiceGouvernance, 0) / academies.length)}/100
            </div>
            <p className="text-[10px] text-slate-300">Conformité des délais de visa</p>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap items-center gap-2 ">
          <button
            onClick={() => setActiveTab('VUE_CABINET_MINISTRE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'VUE_CABINET_MINISTRE'
                ? 'bg-blue-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Vue Consolidée Cabinet du Ministre (8 Académies)</span>
          </button>

          <button
            onClick={() => setActiveTab('SUIVI_GEOGRAPHIQUE')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'SUIVI_GEOGRAPHIQUE'
                ? 'bg-blue-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Suivi Géographique des Taux d'Exécution</span>
          </button>

          <button
            onClick={() => setActiveTab('REMONTEES_ACTIVITES')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'REMONTEES_ACTIVITES'
                ? 'bg-blue-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Formulaires & Registre des Remontées ({remontees.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedRegionFilter}
            onChange={(e) => setSelectedRegionFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
          >
            <option value="TOUTES">Toutes les académies (8)</option>
            {academies.map(a => (
              <option key={a.region} value={a.region}>{a.region}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ONGLET 1 : VUE CONSOLIDÉE POUR LE CABINET DU MINISTRE */}
      {activeTab === 'VUE_CABINET_MINISTRE' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-700" />
                  Baromètre Territorial National des Directeurs Régionaux (DREN)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Agrégation des performances trimestrielles directement transmises par les DREN au Cabinet ministériel.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase text-[10px]">
                    <th className="py-3 px-3">Académie / Région</th>
                    <th className="py-3 px-3">Directeur Régional</th>
                    <th className="py-3 px-3 text-right">Départements</th>
                    <th className="py-3 px-3 text-right">Établissements</th>
                    <th className="py-3 px-3 text-right">Taux Exécution</th>
                    <th className="py-3 px-3 text-right">Terminées</th>
                    <th className="py-3 px-3 text-right">En cours</th>
                    <th className="py-3 px-3 text-right">Retards</th>
                    <th className="py-3 px-3 text-center">Gouvernance</th>
                    <th className="py-3 px-3 text-center">Évaluation Cabinet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {academies.map((a) => (
                    <tr key={a.region} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3 font-black text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-blue-600" />
                        <span>{a.region}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 font-semibold">{a.directeurNom}</td>
                      <td className="py-3 px-3 text-right font-mono">{a.nombreDepartements}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">{a.nombreEtablissements}</td>
                      <td className="py-3 px-3 text-right font-mono font-black">
                        <span className={a.tauxExecutionGlobalPct >= 85 ? 'text-emerald-700' : a.tauxExecutionGlobalPct >= 75 ? 'text-blue-700' : 'text-amber-700'}>
                          {a.tauxExecutionGlobalPct}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-700 font-bold">{a.missionsTerminees}</td>
                      <td className="py-3 px-3 text-right font-mono text-blue-700">{a.missionsEnCours}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold">
                        <span className={a.missionsEnRetard > 5 ? 'text-rose-700' : 'text-slate-600'}>
                          {a.missionsEnRetard}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="font-bold font-mono text-indigo-900">{a.indiceGouvernance}/100</span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          a.statutGlobal === 'EXCELLENT' ? 'bg-emerald-100 text-emerald-800' :
                          a.statutGlobal === 'SATISFAISANT' ? 'bg-blue-100 text-blue-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {a.statutGlobal}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <D3StatisticalCorrelationPanel
            currentUser={currentUser}
            title="Corrélations DREN (D3.js) : Ressources Budgétaires ↔ Ratio Personnel/Élèves ↔ Résultats"
            subtitle="Benchmark économétrique des 8 DRENs et simulation des réallocations territoriales 2026-2029."
            initialScope="DREN"
            compact
            contextTag="Pilotage Territorial DREN · D3"
          />
        </div>
      )}

      {/* ONGLET 2 : SUIVI GÉOGRAPHIQUE */}
      {activeTab === 'SUIVI_GEOGRAPHIQUE' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {academies.map((a) => (
              <div key={a.region} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 hover:border-blue-300 transition">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                    ACADÉMIE {a.region.toUpperCase()}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    a.statutGlobal === 'EXCELLENT' ? 'bg-emerald-100 text-emerald-800' :
                    a.statutGlobal === 'SATISFAISANT' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {a.statutGlobal}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-black text-slate-900">{a.region}</h4>
                  <p className="text-[11px] text-slate-500 font-medium">{a.directeurNom}</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Taux d'exécution missions :</span>
                    <strong className="text-slate-900 font-mono">{a.tauxExecutionGlobalPct}%</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        a.tauxExecutionGlobalPct >= 85 ? 'bg-emerald-600' :
                        a.tauxExecutionGlobalPct >= 75 ? 'bg-blue-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${a.tauxExecutionGlobalPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Terminées</span>
                    <strong className="text-emerald-700 font-bold">{a.missionsTerminees}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">En cours</span>
                    <strong className="text-blue-700 font-bold">{a.missionsEnCours}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">En retard</span>
                    <strong className={a.missionsEnRetard > 5 ? 'text-rose-700 font-bold' : 'text-slate-700'}>
                      {a.missionsEnRetard}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : REMONTÉES D'ACTIVITÉS */}
      {activeTab === 'REMONTEES_ACTIVITES' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher une mission, département ou code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
              />
            </div>
            <button
              onClick={() => setShowRemonteeModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Renseigner une Activité Territoriale
            </button>
          </div>

          <div className="space-y-3">
            {filteredRemontees.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 hover:border-blue-300 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-800 font-mono font-black text-xs rounded-lg border border-blue-200">
                      {r.codeRemontee}
                    </span>
                    <span className="text-xs font-bold text-slate-600">
                      {r.region} · Dépt. de {r.departement} · Signé par {r.directeurSignataire}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                      r.statutTransmission === 'VISE_MINISTRE' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {r.statutTransmission.replace(/_/g, ' ')}
                    </span>
                    {r.statutTransmission !== 'VISE_MINISTRE' && (
                      <button
                        onClick={() => handleViserCabinet(r.id)}
                        className="px-3 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-[10px] font-bold transition cursor-pointer"
                      >
                        Apposer Visa Ministériel
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-black text-slate-900">{r.titreMission}</h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1">
                    <span>Taux d'exécution : <strong className="text-blue-700 font-black">{r.tauxExecutionPct}%</strong></span>
                    <span>Bénéficiaires : <strong className="text-slate-800">{r.effectifBeneficiaires.toLocaleString('fr-FR')} élèves/usagers</strong></span>
                    <span>Budget dépensé : <strong className="text-slate-800">{r.budgetConsommeFcfa.toLocaleString('fr-FR')} FCFA</strong></span>
                    <span>Date : <strong>{r.dateSoumission}</strong></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-500 font-bold block mb-0.5">Difficultés signalées :</span>
                    <p className="text-slate-700 text-[11px]">{r.difficultesMajeures}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
                    <span className="text-[10px] text-emerald-800 font-bold block mb-0.5">Mesures correctives prises :</span>
                    <p className="text-slate-700 text-[11px]">{r.mesuresCorrectives}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL CRÉATION REMONTÉE TERRITORIALE */}
      {showRemonteeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-600" />
                Formulaire de Remontée d'Activité Territoriale
              </h3>
              <button
                onClick={() => setShowRemonteeModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRemontee} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région</label>
                  <select
                    value={newRemontee.region}
                    onChange={(e) => setNewRemontee({ ...newRemontee, region: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {academies.map(a => (
                      <option key={a.region} value={a.region}>{a.region}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Département</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Madarounfa"
                    value={newRemontee.departement}
                    onChange={(e) => setNewRemontee({ ...newRemontee, departement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé de la Mission / Activité Réalisée</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Campagne de distribution des manuels scolaires..."
                  value={newRemontee.titreMission}
                  onChange={(e) => setNewRemontee({ ...newRemontee, titreMission: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Taux d'Exécution (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newRemontee.tauxExecutionPct}
                    onChange={(e) => setNewRemontee({ ...newRemontee, tauxExecutionPct: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bénéficiaires</label>
                  <input
                    type="number"
                    value={newRemontee.effectifBeneficiaires}
                    onChange={(e) => setNewRemontee({ ...newRemontee, effectifBeneficiaires: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Budget (FCFA)</label>
                  <input
                    type="number"
                    value={newRemontee.budgetConsommeFcfa}
                    onChange={(e) => setNewRemontee({ ...newRemontee, budgetConsommeFcfa: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Difficultés Opérationnelles Constatées</label>
                <textarea
                  rows={2}
                  placeholder="Précisez tout obstacle (logistique, sécurité, météo, rupture de stock)..."
                  value={newRemontee.difficultesMajeures}
                  onChange={(e) => setNewRemontee({ ...newRemontee, difficultesMajeures: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mesures Correctives Prises ou Préconisées</label>
                <textarea
                  rows={2}
                  placeholder="Actions de remédiation entreprises par la DREN ou demandées au SG..."
                  value={newRemontee.mesuresCorrectives}
                  onChange={(e) => setNewRemontee({ ...newRemontee, mesuresCorrectives: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRemonteeModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-black cursor-pointer shadow-sm"
                >
                  Soumettre au Cabinet du Ministre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
