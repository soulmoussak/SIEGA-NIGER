import React, { useState, useEffect } from 'react';
import { 
  FolderGit2, 
  Handshake, 
  DollarSign, 
  FileText, 
  Search, 
  CheckCircle2, 
  Clock, 
  PlusCircle,
  TrendingUp,
  Globe,
  Heart,
  Award,
  X,
  Send,
  PieChart as LucidePieChart,
  ShieldCheck,
  Download,
  BarChart3
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';

interface ModuleProjetsPartenairesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleProjetsPartenaires: React.FC<ModuleProjetsPartenairesProps> = ({ 
  currentUser,
  activeSubModule 
}) => {
  const [activeTab, setActiveTab] = useState<'PROJETS' | 'UNICEF' | 'FIDUCIAIRE' | 'PARTENAIRES' | 'ANALYTICS_ONG'>('PROJETS');
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Synchronisation avec sous-menu
  useEffect(() => {
    if (activeSubModule === 'ptf_projets') {
      setActiveTab('PROJETS');
    } else if (activeSubModule === 'ptf_unicef') {
      setActiveTab('UNICEF');
    } else if (activeSubModule === 'ptf_fiduciaire') {
      setActiveTab('FIDUCIAIRE');
    } else if (activeSubModule === 'ptf_analytics') {
      setActiveTab('ANALYTICS_ONG');
    }
  }, [activeSubModule]);

  const [projetsList, setProjetsList] = useState([
    {
      code: 'PRJ-PUSEB',
      nom: 'Projet d\'Urgence pour l\'Éducation de Base (PUSEB)',
      ptf: 'Banque Mondiale (IDA)',
      budgetGlobal: 65000000000,
      decaisse: 42000000000,
      tauxDecaissement: '64.6%',
      zonesIntervention: 'Tillabéri, Diffa, Tahoua, Maradi',
      statut: 'EN_EXECUTION',
      dateCloture: 'Décembre 2027',
      objectifs: 'Construction de 1 200 salles de classe, kits pour 250 000 filles, cantines d\'urgence.'
    },
    {
      code: 'PRJ-PRODEC',
      nom: 'Programme d\'Appui au Développement de l\'Éducation des Filles',
      ptf: 'Agence Française de Développement (AFD)',
      budgetGlobal: 24000000000,
      decaisse: 18500000000,
      tauxDecaissement: '77.0%',
      zonesIntervention: 'Zinder, Maradi, Dosso',
      statut: 'EN_EXECUTION',
      dateCloture: 'Juin 2028',
      objectifs: 'Bourses de rétention au collège pour 45 000 jeunes filles, sensibilisation communautaire.'
    },
    {
      code: 'PRJ-EIE-UNICEF',
      nom: 'Éducation en Situation d\'Urgence et Résilience Scolaire',
      ptf: 'UNICEF Niger',
      budgetGlobal: 12500000000,
      decaisse: 11200000000,
      tauxDecaissement: '89.6%',
      zonesIntervention: 'Tillabéri, Diffa',
      statut: 'EN_EXECUTION',
      dateCloture: 'Décembre 2026',
      objectifs: 'Espaces Temporaires d\'Apprentissage, soutien psychosocial, kits écoliers nomades.'
    }
  ]);

  const partenairesList = [
    { sigle: 'BM / IDA', nom: 'Banque Mondiale', type: 'Multilatéral', conventionCadre: 'Accord-Cadre Partenariat Éducation 2022-2027', engagementsTotal: '140 Milliards FCFA' },
    { sigle: 'AFD', nom: 'Agence Française de Développement', type: 'Bilatéral', conventionCadre: 'Convention FED/AFD Niger Éducation', engagementsTotal: '45 Milliards FCFA' },
    { sigle: 'UNICEF', nom: 'Fonds des Nations Unies pour l\'Enfance', type: 'Agence ONU', conventionCadre: 'Programme Pays Éducation de Base', engagementsTotal: '30 Milliards FCFA' },
    { sigle: 'PAM', nom: 'Programme Alimentaire Mondial', type: 'Agence ONU', conventionCadre: 'Protocole Cantines Scolaires d\'Urgence', engagementsTotal: '22 Milliards FCFA' },
    { sigle: 'JICA', nom: 'Agence Japonaise de Coopération Internationale', type: 'Bilatéral', conventionCadre: 'Projet Écoles pour Tous (COGES)', engagementsTotal: '18 Milliards FCFA' }
  ];

  // Actions Filles UNICEF
  const unicefActions = [
    { id: 'ACT-UNICEF-01', titre: 'Bourses de Maintien Scolaire Collège Filles (Bourses Mamans)', cibles: '45 000 collégiennes', regions: 'Maradi, Zinder, Tahoua', impact: 'Baisse de 72% des mariages précoces scolaires', budget: '4.8 Milliards FCFA' },
    { id: 'ACT-UNICEF-02', titre: 'Kits Dignité & Hygiène Menstruelle en Milieu Scolaire', cibles: '80 000 jeunes filles', regions: 'Ensemble des 8 DRENs', impact: 'Assiduité mensuelle portée à 96%', budget: '1.2 Milliards FCFA' },
    { id: 'ACT-UNICEF-03', titre: 'Classes Passerelles & Réinsertion Adolescentes Déscolarisées', cibles: '12 500 adolescentes', regions: 'Tillabéri & Diffa', impact: 'Réintégration dans le cycle normal', budget: '2.5 Milliards FCFA' }
  ];

  // Données Analytiques ONG & Régions (Recharts)
  const dataFinancementParRegion = [
    { region: 'Niamey', alloueMilliards: 18.5, decaisseMilliards: 14.8, tauxPct: 80, ongsActives: 14 },
    { region: 'Tillabéri', alloueMilliards: 34.2, decaisseMilliards: 28.5, tauxPct: 83, ongsActives: 22 },
    { region: 'Dosso', alloueMilliards: 15.8, decaisseMilliards: 12.1, tauxPct: 76, ongsActives: 12 },
    { region: 'Tahoua', alloueMilliards: 24.6, decaisseMilliards: 18.9, tauxPct: 77, ongsActives: 18 },
    { region: 'Maradi', alloueMilliards: 38.0, decaisseMilliards: 30.2, tauxPct: 79, ongsActives: 26 },
    { region: 'Zinder', alloueMilliards: 31.4, decaisseMilliards: 24.8, tauxPct: 79, ongsActives: 21 },
    { region: 'Diffa', alloueMilliards: 26.5, decaisseMilliards: 22.8, tauxPct: 86, ongsActives: 19 },
    { region: 'Agadez', alloueMilliards: 12.0, decaisseMilliards: 8.9, tauxPct: 74, ongsActives: 9 }
  ];

  const dataImpactSocioEducatif = [
    { name: 'Salles Écologiques & Écoles en Dur', valeurMds: 52.5, pourcentage: 26, fill: '#0d9488' },
    { name: 'Bourses & Rétention des Filles', valeurMds: 44.0, pourcentage: 22, fill: '#e11d48' },
    { name: 'Cantines Scolaires & Nutrition', valeurMds: 36.5, pourcentage: 18, fill: '#f59e0b' },
    { name: 'Infrastructures Solaires & Eau', valeurMds: 28.0, pourcentage: 14, fill: '#10b981' },
    { name: 'Kits Numériques & Tablettes TICE', valeurMds: 22.0, pourcentage: 11, fill: '#6366f1' },
    { name: 'Formation Continue Enseignants', valeurMds: 18.0, pourcentage: 9, fill: '#8b5cf6' }
  ];

  // Formulaire nouveau projet
  const [formData, setFormData] = useState({
    nom: '',
    ptf: 'Banque Mondiale (IDA)',
    budgetGlobal: 25000000000,
    zonesIntervention: 'Maradi, Zinder, Tillabéri',
    dateCloture: 'Décembre 2028',
    objectifs: '',
    conventionRef: 'CONV-PTF-2026-081',
    baseLegale: 'Arrêté n°0116/MEN/SG/DL (Direction DEP)'
  });

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCode = `PRJ-${formData.ptf.split(' ')[0].toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const newPrj = {
      code: newCode,
      nom: formData.nom,
      ptf: formData.ptf,
      budgetGlobal: Number(formData.budgetGlobal),
      decaisse: 0,
      tauxDecaissement: '0.0%',
      zonesIntervention: formData.zonesIntervention,
      statut: 'EN_DEMARRAGE',
      dateCloture: formData.dateCloture,
      objectifs: formData.objectifs
    };

    setProjetsList([newPrj, ...projetsList]);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'CREATION_FICHE_PROJET_PTF_DEP',
      entite: 'PTF_PROJET',
      entiteId: newCode,
      baseLegaleConcernee: formData.baseLegale,
      donneesApres: JSON.stringify(newPrj),
      statut: 'SUCCES'
    });

    setShowNewProjectModal(false);
    setSuccessToast(`Projet « ${formData.nom} » enregistré avec succès sous le code ${newCode}.`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Titre II.6 DEP & Titre V.10 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Direction DEP · Titre V.10
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Partenaires Techniques et Financiers (PTF) & Projets
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Programmation Sectorielle, Conventions PTF & Projets Éducatifs
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Coordination du Plan de Transition du Secteur de l'Éducation (PTSE/PSEF), conventions de financement bilatérales/multilatérales et suivi fiduciaire rigoureux.
            </p>
          </div>

          <button
            onClick={() => setShowNewProjectModal(true)}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Nouvelle Fiche Projet (FORM_DEP_03)
          </button>
        </div>

        {successToast && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1 ">
        <button
          onClick={() => setActiveTab('PROJETS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'PROJETS' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          Projets & Programmes PTF (PEEF, BM...)
        </button>

        <button
          onClick={() => setActiveTab('UNICEF')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'UNICEF' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Heart className="w-3.5 h-3.5 text-rose-600" />
          Partenariats UNICEF & Scolarisation Filles
        </button>

        <button
          onClick={() => setActiveTab('FIDUCIAIRE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'FIDUCIAIRE' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5 text-amber-600" />
          Suivi des Décaissements & Fiduciaire
        </button>

        <button
          onClick={() => setActiveTab('PARTENAIRES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'PARTENAIRES' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Handshake className="w-3.5 h-3.5" />
          Répertoire des Bailleurs & Accords-Cadres
        </button>

        <button
          onClick={() => setActiveTab('ANALYTICS_ONG')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'ANALYTICS_ONG' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
          Tableau Analytique Recharts (ONG & Régions)
        </button>
      </div>

      {/* TAB 1: PROJETS */}
      {activeTab === 'PROJETS' && (
        <div className="space-y-4">
          {projetsList.map(prj => (
            <div key={prj.code} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded mr-2">{prj.code}</span>
                  <strong className="text-sm text-slate-900">{prj.nom}</strong>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {prj.statut}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">Bailleur de Fonds :</span>
                  <div className="font-bold text-slate-900 mt-0.5">{prj.ptf}</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">Budget Global Alloué :</span>
                  <div className="font-bold text-slate-900 mt-0.5">{prj.budgetGlobal.toLocaleString()} FCFA</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">Décaissements Réalisés :</span>
                  <div className="font-bold text-emerald-700 mt-0.5">{prj.decaisse.toLocaleString()} FCFA ({prj.tauxDecaissement})</div>
                </div>
              </div>

              <div className="text-xs text-slate-600">
                <strong>Objectifs Stratégiques :</strong> {prj.objectifs}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: UNICEF & FILLES */}
      {activeTab === 'UNICEF' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-600" />
                Programmes Prioritaires Scolarisation & Rétention des Filles (Partenariat UNICEF)
              </h3>
              <p className="text-xs text-slate-500">
                Lutte contre la déscolarisation précoce, bourses directes aux mères d'élèves et espaces protecteurs en milieu scolaire.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-rose-50 rounded-lg border border-rose-200">
              <span className="text-rose-800 font-semibold block">Filles Boursières Actives</span>
              <div className="text-xl font-black text-rose-900 mt-1 tabular-nums">45 000 Collégiennes</div>
              <span className="text-[11px] text-rose-700">Taux de rétention : 93.8%</span>
            </div>
            <div className="p-3.5 bg-emerald-50 rounded-lg border border-emerald-200">
              <span className="text-emerald-800 font-semibold block">Latrines Séparées F/G Réalisées</span>
              <div className="text-xl font-black text-emerald-900 mt-1 tabular-nums">1 840 Blocs Sanitaires</div>
              <span className="text-[11px] text-emerald-700">Normes hygiène OMS</span>
            </div>
            <div className="p-3.5 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-blue-800 font-semibold block">Enseignantes Tutrices Mentor</span>
              <div className="text-xl font-black text-blue-900 mt-1 tabular-nums">3 200 Formatrices</div>
              <span className="text-[11px] text-blue-700">Encadrement de proximité</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {unicefActions.map(act => (
              <div key={act.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-rose-900 bg-rose-100 px-2 py-0.5 rounded">{act.id}</span>
                    <strong className="text-slate-900 text-sm">{act.titre}</strong>
                  </div>
                  <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    {act.budget}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                  <div><strong>Cibles :</strong> {act.cibles} ({act.regions})</div>
                  <div><strong>Impact Mesuré :</strong> <span className="text-emerald-700 font-semibold">{act.impact}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FIDUCIAIRE */}
      {activeTab === 'FIDUCIAIRE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                Tableau de Suivi Fiduciaire & Taux de Décaissement des Bailleurs
              </h3>
              <p className="text-xs text-slate-500">
                Alignement sur les procédures de gestion financière de l'État et des accords de dons/prêts des partenaires.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Projet</th>
                  <th className="py-2.5 px-3">Bailleur</th>
                  <th className="py-2.5 px-3 text-right">Convention (FCFA)</th>
                  <th className="py-2.5 px-3 text-right">Décaissement Réalisé</th>
                  <th className="py-2.5 px-3 text-right">Solde Disponible</th>
                  <th className="py-2.5 px-3 text-center">Taux Exécution</th>
                  <th className="py-2.5 px-3 text-center">Échéance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {projetsList.map(prj => {
                  const solde = prj.budgetGlobal - prj.decaisse;
                  return (
                    <tr key={prj.code} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{prj.code}</td>
                      <td className="py-2.5 px-3 text-slate-700">{prj.ptf}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{prj.budgetGlobal.toLocaleString()} F</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-emerald-700">{prj.decaisse.toLocaleString()} F</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">{solde.toLocaleString()} F</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          {prj.tauxDecaissement}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-500">{prj.dateCloture}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PARTENAIRES */}
      {activeTab === 'PARTENAIRES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Répertoire des Partenaires Techniques & Financiers (Titre V.10 N° 2)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partenairesList.map((ptf, i) => (
              <div key={i} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold border-b border-slate-200 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono bg-slate-200 text-slate-800 px-2 py-0.5 rounded text-[10px]">{ptf.sigle}</span>
                    <span className="text-slate-900">{ptf.nom}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">{ptf.type}</span>
                </div>
                <div className="text-slate-700"><strong>Cadre d'intervention :</strong> {ptf.conventionCadre}</div>
                <div className="text-emerald-800 font-bold">Engagements cumulés : {ptf.engagementsTotal}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: TABLEAU DE BORD ANALYTIQUE ONG & IMPACT (RECHARTS) */}
      {activeTab === 'ANALYTICS_ONG' && (
        <div className="space-y-5">
          {/* Bannière de synthèse analytique */}
          <div className="bg-linear-to-r from-indigo-950 via-slate-900 to-teal-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Analytique Avancée Recharts · DEP / PTF
                  </span>
                  <span className="text-xs text-slate-300">Cartographie Financière & Retombées ODD4</span>
                </div>
                <h3 className="text-xl font-black text-white flex items-center gap-2.5">
                  <BarChart3 className="w-6 h-6 text-indigo-400" />
                  Répartition des Financements ONG par Région & Typologie d'Impact
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                  Visualisation multi-critères des engagements et décaissements des ONG et partenaires multilatéraux/bilatéraux à travers les 8 académies régionales du Niger et ventilation par domaines d'impact socio-éducatif direct.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setSuccessToast('Export analytique consolidé téléchargé au format officiel DEP/PTF.');
                    setTimeout(() => setSuccessToast(null), 4000);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Exporter Données (XLSX/PDF)
                </button>
              </div>
            </div>

            {/* 4 Chiffres analytiques clés */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-indigo-300 uppercase font-black block">Total Financements ONG</span>
                <span className="text-lg font-black text-white font-mono mt-0.5 block">
                  {dataFinancementParRegion.reduce((acc, r) => acc + r.alloueMilliards, 0).toFixed(1)} Mds FCFA
                </span>
                <p className="text-[10px] text-slate-300">Sur les 8 régions du Niger</p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-teal-300 uppercase font-black block">Montant Décaissé Effectif</span>
                <span className="text-lg font-black text-teal-300 font-mono mt-0.5 block">
                  {dataFinancementParRegion.reduce((acc, r) => acc + r.decaisseMilliards, 0).toFixed(1)} Mds FCFA
                </span>
                <p className="text-[10px] text-slate-300">
                  Taux moyen : {((dataFinancementParRegion.reduce((acc, r) => acc + r.decaisseMilliards, 0) / dataFinancementParRegion.reduce((acc, r) => acc + r.alloueMilliards, 0)) * 100).toFixed(1)}%
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-rose-300 uppercase font-black block">Domaines d'Impact Prioritaires</span>
                <span className="text-lg font-black text-white font-mono mt-0.5 block">
                  6 Volets ODD4
                </span>
                <p className="text-[10px] text-slate-300">Infrastructures, filles, cantines...</p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-amber-300 uppercase font-black block">Organisations Actives</span>
                <span className="text-lg font-black text-amber-300 font-mono mt-0.5 block">
                  {dataFinancementParRegion.reduce((acc, r) => acc + r.ongsActives, 0)} Antennes
                </span>
                <p className="text-[10px] text-slate-300">Présentes sur le terrain</p>
              </div>
            </div>
          </div>

          {/* Deux graphiques Recharts côte à côte */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Graphique 1 : Financements par zone géographique (BarChart Recharts) */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    Répartition Géographique des Financements (en Milliards FCFA)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Comparatif des fonds alloués vs décaissés par région
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  8 Régions (DREN)
                </span>
              </div>

              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dataFinancementParRegion}
                    margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="region"
                      tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      unit=" Mds"
                    />
                    <Tooltip
                      formatter={(value: any, name: any) => [
                        `${Number(value).toFixed(1)} Milliards FCFA`,
                        name === 'alloueMilliards' ? 'Budget Alloué' : 'Montant Décaissé'
                      ]}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 'bold'
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                      formatter={(value) => (value === 'alloueMilliards' ? 'Budget Alloué (Mds)' : 'Décaissé Réel (Mds)')}
                    />
                    <Bar dataKey="alloueMilliards" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="decaisseMilliards" fill="#0d9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600 flex items-center justify-between">
                <span>Région la plus dotée : <strong className="text-slate-900">Maradi (38.0 Mds FCFA)</strong></span>
                <span>Meilleur taux de décaissement : <strong className="text-teal-700">Diffa (86.0%)</strong></span>
              </div>
            </div>

            {/* Graphique 2 : Typologie d'Impact Socio-Éducatif (PieChart Recharts) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <LucidePieChart className="w-4 h-4 text-teal-600" />
                    Répartition par Type d'Impact Socio-Éducatif
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Ventilation des ressources par domaine d'intervention
                  </p>
                </div>
              </div>

              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={dataImpactSocioEducatif}
                      dataKey="valeurMds"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={45}
                      paddingAngle={3}
                    >
                      {dataImpactSocioEducatif.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any, name: any) => [
                        `${Number(value).toFixed(1)} Mds FCFA`,
                        name
                      ]}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 'bold'
                      }}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>

              {/* Légende détaillée avec pourcentages */}
              <div className="grid grid-cols-2 gap-2 text-[10.5px] pt-1 border-t border-slate-100">
                {dataImpactSocioEducatif.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                    <span className="text-slate-600 truncate">{item.name}</span>
                    <strong className="text-slate-900 ml-auto">{item.pourcentage}%</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tableau Récapitulatif par Région & Couverture ONG */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h4 className="text-sm font-black text-slate-900">
              Tableau de Bord Territorial de Performance Financière des ONG par Région
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50/70">
                    <th className="py-2.5 px-3">Région (DREN)</th>
                    <th className="py-2.5 px-3 text-right">Budget Alloué</th>
                    <th className="py-2.5 px-3 text-right">Montant Décaissé</th>
                    <th className="py-2.5 px-3 text-center">Taux Décaissement</th>
                    <th className="py-2.5 px-3 text-center">ONG / Partenaires Actifs</th>
                    <th className="py-2.5 px-3">Statut Performance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {dataFinancementParRegion.map((row) => (
                    <tr key={row.region} className="hover:bg-slate-50/70 transition">
                      <td className="py-2.5 px-3 font-black text-slate-900">{row.region}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">{row.alloueMilliards.toFixed(1)} Mds FCFA</td>
                      <td className="py-2.5 px-3 text-right font-mono text-teal-700 font-black">{row.decaisseMilliards.toFixed(1)} Mds FCFA</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 font-black text-[11px] border border-teal-200">
                          {row.tauxPct}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-800">{row.ongsActives}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          row.tauxPct >= 80 ? 'bg-emerald-100 text-emerald-800' :
                          row.tauxPct >= 75 ? 'bg-blue-100 text-blue-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {row.tauxPct >= 80 ? 'Excellente Exécution' : row.tauxPct >= 75 ? 'Conforme aux Prévisions' : 'Accélération Requise'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : NOUVELLE FICHE PROJET (FORM_DEP_03) */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-sm font-bold">Nouvelle Fiche de Projet Éducatif (PTF)</h3>
                  <p className="text-[11px] text-emerald-200 font-mono">FORM_DEP_03 · Direction DEP</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewProjectModal(false)}
                className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Intitulé Officiel du Projet *</label>
                <input
                  type="text"
                  placeholder="Ex: Projet d'Appui à la Résilience de l'Éducation de Base"
                  value={formData.nom}
                  onChange={e => setFormData({ ...formData, nom: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Partenaire Technique & Financier *</label>
                  <select
                    value={formData.ptf}
                    onChange={e => setFormData({ ...formData, ptf: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Banque Mondiale (IDA)">Banque Mondiale (IDA)</option>
                    <option value="Agence Française de Développement (AFD)">Agence Française de Développement (AFD)</option>
                    <option value="UNICEF Niger">UNICEF Niger</option>
                    <option value="PAM Niger">PAM Niger</option>
                    <option value="JICA (Japon)">JICA (Japon)</option>
                    <option value="Union Européenne (UE)">Union Européenne (UE)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Budget Global (FCFA) *</label>
                  <input
                    type="number"
                    min="100000000"
                    step="500000000"
                    value={formData.budgetGlobal}
                    onChange={e => setFormData({ ...formData, budgetGlobal: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Zones d'Intervention Régionales *</label>
                  <input
                    type="text"
                    value={formData.zonesIntervention}
                    onChange={e => setFormData({ ...formData, zonesIntervention: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Date de Clôture Prévue *</label>
                  <input
                    type="text"
                    value={formData.dateCloture}
                    onChange={e => setFormData({ ...formData, dateCloture: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Objectifs Stratégiques Sectoriels *</label>
                <textarea
                  rows={3}
                  placeholder="Composantes principales, indicateurs clés de performance..."
                  value={formData.objectifs}
                  onChange={e => setFormData({ ...formData, objectifs: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Base légale appliquée : <strong>{formData.baseLegale}</strong> (Arrêté d'accord-cadre interministériel).</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewProjectModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Enregistrer et Activer la Fiche Projet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
