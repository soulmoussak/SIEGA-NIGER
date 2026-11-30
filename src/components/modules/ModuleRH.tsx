import React, { useState, useEffect } from 'react';
import {
  Users,
  Calculator,
  BarChart3,
  FileText,
  Building,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Award,
  Layers
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ModuleSimulationSolde } from './staff/ModuleSimulationSolde';
import { ModuleCouverturePostesBudgetaires } from './staff/ModuleCouverturePostesBudgetaires';
import { StaffEtablissementsAnalytics } from './staff/StaffEtablissementsAnalytics';
import { OutilRapportsRHCarrieres } from './staff/OutilRapportsRHCarrieres';
import { ModuleStaffEtablissement } from './ModuleStaffEtablissement';

export type RHTabType = 
  | 'DECLARATION'
  | 'SIMULATION_SOLDE'
  | 'POSTES_BUDGETAIRES'
  | 'ANALYTICS'
  | 'RAPPORTS_RH';

interface ModuleRHProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
}

export const ModuleRH: React.FC<ModuleRHProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal
}) => {
  const [activeTab, setActiveTab] = useState<RHTabType>('DECLARATION');

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'stf_simulation_solde' || activeSubModule === 'rh_solde') {
      setActiveTab('SIMULATION_SOLDE');
    } else if (activeSubModule === 'stf_postes_budgetaires' || activeSubModule === 'rh_postes') {
      setActiveTab('POSTES_BUDGETAIRES');
    } else if (activeSubModule === 'stf_analytics' || activeSubModule === 'rh_analytics') {
      setActiveTab('ANALYTICS');
    } else if (activeSubModule === 'stf_rapports_rh' || activeSubModule === 'rh_rapports') {
      setActiveTab('RAPPORTS_RH');
    } else if (activeSubModule === 'stf_declaration' || activeSubModule === 'stf_fiches') {
      setActiveTab('DECLARATION');
    }
  }, [activeSubModule]);

  return (
    <div className="space-y-6">
      {/* 1. Barre d'Interconnexion des Modules */}
      <ModuleInterconnectionBar
        currentModuleId="STAFF_ETABLISSEMENT"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* Barre de navigation d'onglets du Module RH */}
      <div className="flex flex-wrap border-b border-slate-200 gap-2 bg-white px-2 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('DECLARATION')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'DECLARATION'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>1. Registre & Déclaration (FORM_ETAB_25)</span>
        </button>

        <button
          onClick={() => setActiveTab('SIMULATION_SOLDE')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'SIMULATION_SOLDE'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calculator className="w-4 h-4 text-emerald-600" />
          <span>2. Simulation de Solde & Indemnités</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-900">
            Bulletin & 5 Ans
          </span>
        </button>

        <button
          onClick={() => setActiveTab('POSTES_BUDGETAIRES')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'POSTES_BUDGETAIRES'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <span>3. Couverture des Postes Budgétaires</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-900">
            8 Régions
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ANALYTICS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'ANALYTICS'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-amber-600" />
          <span>4. Tableau de Bord Analytique RH</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900">
            Recharts
          </span>
        </button>

        <button
          onClick={() => setActiveTab('RAPPORTS_RH')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'RAPPORTS_RH'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4 text-purple-600" />
          <span>5. Rapports RH & Carrières DGRH</span>
        </button>
      </div>

      {/* Rendu dynamique du sous-module sélectionné */}
      {activeTab === 'SIMULATION_SOLDE' && (
        <ModuleSimulationSolde currentUser={currentUser} />
      )}

      {activeTab === 'POSTES_BUDGETAIRES' && (
        <ModuleCouverturePostesBudgetaires currentUser={currentUser} />
      )}

      {activeTab === 'ANALYTICS' && (
        <StaffEtablissementsAnalytics />
      )}

      {activeTab === 'RAPPORTS_RH' && (
        <OutilRapportsRHCarrieres />
      )}

      {activeTab === 'DECLARATION' && (
        <ModuleStaffEtablissement
          currentUser={currentUser}
          activeSubModule={activeSubModule}
          onNavigateToModule={onNavigateToModule}
          onOpenDelegationModal={onOpenDelegationModal}
          onOpenInterconnectionModal={onOpenInterconnectionModal}
        />
      )}
    </div>
  );
};
