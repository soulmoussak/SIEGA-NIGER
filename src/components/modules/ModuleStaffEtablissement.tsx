import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Building, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  FileText,
  Clock,
  Key,
  BadgeCheck,
  Search,
  Lock,
  Unlock,
  Edit3,
  Award,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { AgentPersonnel, SIGEAUser, DataRecordOwnership } from '../../types/sigea';
import { PERSONNEL_REF, STRUCTURES_REF, PRESET_USERS } from '../../data/masterData';
import { DynamicFormEngine, FormFieldDef } from '../forms/DynamicFormEngine';
import { AuditLogger } from '../../services/auditLogger';
import { DataQualityEngine, RapportQualiteDonnee } from '../../services/dataQualityEngine';
import { DeduplicationEngine } from '../../services/deduplicationEngine';
import { DelegationEngine, VerificationDroitResult } from '../../services/delegationEngine';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { RecordOwnershipBanner } from '../common/RecordOwnershipBanner';
import { DataQualityBarometer } from '../common/DataQualityBarometer';
import { MinisterialExportButton } from '../common/MinisterialExportButton';
import { ActiveModuleId } from '../layout/Sidebar';
import { StaffEtablissementsAnalytics } from './staff/StaffEtablissementsAnalytics';
import { OutilRapportsRHCarrieres } from './staff/OutilRapportsRHCarrieres';
import { ModuleSimulationSolde } from './staff/ModuleSimulationSolde';
import { ModuleCouverturePostesBudgetaires } from './staff/ModuleCouverturePostesBudgetaires';
import { BarChart3, Calculator, Filter, SlidersHorizontal, FileSpreadsheet, MapPin, X } from 'lucide-react';
import { ModalExportCsvStaff } from '../staff/ModalExportCsvStaff';
import { SpeechDictationButton } from '../common/SpeechDictationButton';

interface ModuleStaffEtablissementProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
  activeSubModule?: string;
}

export const ModuleStaffEtablissement: React.FC<ModuleStaffEtablissementProps> = ({ 
  currentUser,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal,
  activeSubModule
}) => {
  const [personnelList, setPersonnelList] = useState<AgentPersonnel[]>(PERSONNEL_REF);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('STR-ETAB-EP-CHATEAU1');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState<AgentPersonnel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [paternityAlert, setPaternityAlert] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'DECLARATION' | 'SIMULATION_SOLDE' | 'POSTES_BUDGETAIRES' | 'ANALYTICS' | 'RAPPORTS_RH'>('DECLARATION');

  // États pour le panneau latéral de filtrage avancé
  const [isAdvancedFilterOpen, setIsAdvancedFilterOpen] = useState(false);
  const [filterZone, setFilterZone] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [filterSpecialite, setFilterSpecialite] = useState<string>('TOUS');

  // Modal d'exportation CSV
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);

  // Observation rapide par agent (dictée vocale)
  const [agentObservations, setAgentObservations] = useState<Record<string, string>>({});

  useEffect(() => {
    if (activeSubModule === 'stf_analytics') {
      setActiveTab('ANALYTICS');
    } else if (activeSubModule === 'stf_rapports_rh') {
      setActiveTab('RAPPORTS_RH');
    } else if (activeSubModule === 'stf_simulation_solde' || activeSubModule === 'rh_solde') {
      setActiveTab('SIMULATION_SOLDE');
    } else if (activeSubModule === 'stf_postes_budgetaires' || activeSubModule === 'rh_postes') {
      setActiveTab('POSTES_BUDGETAIRES');
    } else if (activeSubModule === 'stf_declaration' || activeSubModule === 'stf_fiches') {
      setActiveTab('DECLARATION');
    }
  }, [activeSubModule]);

  const selectedSchool = STRUCTURES_REF.find(s => s.id === selectedSchoolId) || STRUCTURES_REF[5];

  const currentSchoolStaff = personnelList.filter(p => p.structureId === selectedSchoolId);
  const filteredStaff = currentSchoolStaff.filter(p => {
    // Recherche textuelle
    const q = searchQuery.toLowerCase().trim();
    const matchSearch = !q || (
      p.nom.toLowerCase().includes(q) ||
      p.prenom.toLowerCase().includes(q) ||
      p.matricule.toLowerCase().includes(q) ||
      p.roleFonctionnel.toLowerCase().includes(q)
    );

    // Filtre Statut administratif (Titulaire, Contractuel, Stagiaire, Détaché)
    const matchStatut = filterStatut === 'TOUS' || (
      filterStatut === 'FONCTIONNAIRE' ? p.type === 'FONCTIONNAIRE' :
      filterStatut === 'CONTRACTUEL' ? p.type === 'CONTRACTUEL' :
      filterStatut === 'STAGIAIRE' ? p.roleFonctionnel.toLowerCase().includes('stagiaire') || (p.statut as string) === 'INACTIF' :
      filterStatut === 'DETACHE' ? (p.statut as string) === 'SUSPENDU' || p.statut === 'DISPONIBILITE' : true
    );

    // Filtre Spécialité pédagogique
    const matchSpecialite = filterSpecialite === 'TOUS' || (
      filterSpecialite === 'MATHEMATIQUES' ? p.roleFonctionnel.toLowerCase().includes('math') || (p as any).specialite?.includes('Math') :
      filterSpecialite === 'FRANCAIS' ? p.roleFonctionnel.toLowerCase().includes('français') || (p as any).specialite?.includes('Français') :
      filterSpecialite === 'SCIENCES_SVT' ? p.roleFonctionnel.toLowerCase().includes('svt') || p.roleFonctionnel.toLowerCase().includes('physique') :
      filterSpecialite === 'PRIMAIRE_POLYVALENT' ? p.roleFonctionnel.toLowerCase().includes('primaire') || p.roleFonctionnel.toLowerCase().includes('instituteur') :
      filterSpecialite === 'ADMINISTRATION' ? p.corps === 'ADMINISTRATIF' || p.roleFonctionnel.toLowerCase().includes('directeur') : true
    );

    // Filtre Zone géographique (DREN / CIS)
    const matchZone = filterZone === 'TOUS' || (
      filterZone === 'CIS_URBAIN' ? (selectedSchool as any).milieu === 'URBAIN' || selectedSchool.codeStructure.includes('URB') :
      filterZone === 'CIS_RURAL' ? (selectedSchool as any).milieu === 'RURAL' || !selectedSchool.codeStructure.includes('URB') :
      filterZone.includes(selectedSchool.region.toUpperCase())
    );

    return matchSearch && matchStatut && matchSpecialite && matchZone;
  });

  const isEtablissementConforme = currentSchoolStaff.length >= 3; // Règle 1.8 : seuil minimal de validation

  // Simulation de la paternité de chaque enregistrement de personnel
  const getAgentOwnership = (agent: AgentPersonnel): DataRecordOwnership => {
    // Si l'agent est Seyni Aminata, le créateur est le Directeur Primaire (USER-004 : Aïssata Garba)
    if (agent.matricule === 'ENS-99412') {
      return {
        createurId: 'USER-004',
        createurNom: 'Aïssata Garba',
        createurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
        dateCreation: '2026-09-01T08:00:00Z',
        empreinteWormSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
      };
    }
    // Si c'est Harouna Souley, créé par l'Inspecteur ICEP (USER-006 : Mahamadou Harouna)
    if (agent.matricule === 'ENS-78901' || agent.matricule === 'MAT-78104') {
      return {
        createurId: 'USER-006',
        createurNom: 'Mahamadou Harouna',
        createurRole: 'ROLE_ICEP',
        dateCreation: '2026-09-10T10:15:00Z',
        empreinteWormSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
      };
    }
    // Par défaut, créé par le Directeur de l'école ou le Ministre
    return {
      createurId: 'USER-001',
      createurNom: 'Dr. Amadou Boubacar',
      createurRole: 'ROLE_MINISTRE',
      dateCreation: '2026-08-25T14:30:00Z',
      empreinteWormSha256: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0'
    };
  };

  // Score consolidé de qualité de données du personnel
  const staffQualityReport: RapportQualiteDonnee = useMemo(() => {
    return DataQualityEngine.evaluerQualiteGenerique([
      { nom: 'effectifTotal', valeur: currentSchoolStaff.length >= 3 ? currentSchoolStaff.length : '', requis: true, label: 'Effectif minimal légal (Art. 1.8)' },
      { nom: 'directeurPresent', valeur: currentSchoolStaff.some(p => p.roleSI === 'ROLE_ETAB_DIR_PRIMAIRE') ? 'OUI' : '', requis: true, label: 'Direction d\'établissement désignée' },
      { nom: 'conformiteMatricules', valeur: currentSchoolStaff.every(p => /^[A-Z0-9\/-]{5,15}$/.test(p.matricule)) ? 'CONFORME' : '', requis: true, label: 'Matricules Fonction Publique validés' },
      { nom: 'affectationClasses', valeur: currentSchoolStaff.some(p => p.classesAffectees && p.classesAffectees.length > 0) ? 'OUI' : '', requis: true, label: 'Affectation pédagogique aux classes' }
    ], 'TJ-ARRETE-0117');
  }, [currentSchoolStaff]);

  // Tentative de modification protégée par Paternité et Délégation
  const handleAttemptEditAgent = (agent: AgentPersonnel) => {
    const ownership = getAgentOwnership(agent);
    const droit: VerificationDroitResult = DelegationEngine.verifierDroitModification(
      currentUser,
      ownership,
      'RH',
      'MODIFICATION'
    );

    if (!droit.autorise) {
      setPaternityAlert(droit.message);
      return;
    }

    setPaternityAlert(null);
    setEditingAgent(agent);
    setShowAddForm(false);
  };

  const staffFormFields: FormFieldDef[] = [
    { name: 'matricule', label: 'Matricule Fonction Publique / Contractuel', type: 'text', required: true, placeholder: 'Ex: ENS-99412', validationRegex: /^[A-Z]{3}-[0-9]{4,6}$/, validationMessage: 'Format matricule requis: AAA-12345' },
    { name: 'nom', label: 'Nom de famille', type: 'text', required: true, placeholder: 'Ex: Seyni' },
    { name: 'prenom', label: 'Prénom(s)', type: 'text', required: true, placeholder: 'Ex: Aminata' },
    { 
      name: 'type', 
      label: 'Statut Administratif', 
      type: 'select', 
      required: true,
      options: [
        { value: 'FONCTIONNAIRE', label: 'Fonctionnaire titulaire de l\'État' },
        { value: 'CONTRACTUEL', label: 'Contractuel (Mairie / Conseil Régional)' },
        { value: 'COMMUNAUTAIRE', label: 'Enseignant Communautaire' },
        { value: 'REMPLACANT', label: 'Remplaçant affecté' },
        { value: 'STAGIAIRE', label: 'Stagiaire École Normale' }
      ]
    },
    { 
      name: 'corps', 
      label: 'Corps de Métier', 
      type: 'select', 
      required: true,
      options: [
        { value: 'ENSEIGNANT', label: 'Corps Enseignant' },
        { value: 'ADMINISTRATIF', label: 'Corps Administratif de Direction' },
        { value: 'TECHNIQUE', label: 'Corps Technique & Laboratoire' },
        { value: 'APPUI', label: 'Personnel d\'Appui / Gardiennage / Cantine' }
      ]
    },
    { name: 'roleFonctionnel', label: 'Rôle Fonctionnel au sein de l\'école', type: 'text', required: true, placeholder: 'Ex: Maître titulaire CE2' },
    { 
      name: 'roleSI', 
      label: 'Rôle Système SIGEA Attribué', 
      type: 'select', 
      required: true,
      options: [
        { value: 'ROLE_ENSEIGNANT', label: 'ROLE_ENSEIGNANT (Accès listes de classe)' },
        { value: 'ROLE_ETAB_DIR_PRIMAIRE', label: 'ROLE_ETAB_DIR_PRIMAIRE (Direction école)' },
        { value: 'ROLE_APPUI', label: 'ROLE_APPUI (Services)' }
      ]
    },
    { name: 'datePriseFonction', label: 'Date d\'installation / Prise de fonction', type: 'date', required: true }
  ];

  const handleSuccessStaff = (newData: Record<string, any>) => {
    const newAgent: AgentPersonnel = {
      id: `AGT-${Date.now()}`,
      matricule: newData.matricule,
      nom: newData.nom,
      prenom: newData.prenom,
      type: newData.type,
      corps: newData.corps,
      structureId: selectedSchoolId,
      structureNom: selectedSchool.nom,
      roleFonctionnel: newData.roleFonctionnel,
      roleSI: newData.roleSI,
      classesAffectees: [],
      statut: 'ACTIF',
      datePriseFonction: newData.datePriseFonction,
      baseLegaleNominationId: newData.baseLegaleId,
      compteActif: true,
      login: `${newData.prenom.toLowerCase()}.${newData.nom.toLowerCase()}`,
      authentification2FA: false
    };

    setPersonnelList(prev => [newAgent, ...prev]);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Barre d'Interconnexion des Modules & Acteurs */}
      <ModuleInterconnectionBar
        currentModuleId="STAFF_ETABLISSEMENT"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* Alerte Paternité Souveraine si accès refusé */}
      {paternityAlert && (
        <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-200 rounded-lg text-amber-900 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800">
                Paternité Souveraine Protégée · Titre II & VIII CCT
              </div>
              <div className="text-xs font-bold mt-0.5">
                {paternityAlert}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDelegationModal && (
              <button
                type="button"
                onClick={onOpenDelegationModal}
                className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                Vérifier / Demander Délégation
              </button>
            )}
            <button
              type="button"
              onClick={() => setPaternityAlert(null)}
              className="p-1.5 text-amber-800 hover:bg-amber-200 rounded-lg text-xs transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Barre de navigation des modes : Registre vs Simulation de Solde vs Couverture Postes vs Analytique */}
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
          <BarChart3 className="w-4 h-4 text-amber-600" />
          <span>4. Tableau Analytique RH</span>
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
          <span>5. Rapports RH & Carrières</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-purple-100 text-purple-900">
            DGRH
          </span>
        </button>
      </div>

      {activeTab === 'SIMULATION_SOLDE' ? (
        <ModuleSimulationSolde currentUser={currentUser} />
      ) : activeTab === 'POSTES_BUDGETAIRES' ? (
        <ModuleCouverturePostesBudgetaires currentUser={currentUser} />
      ) : activeTab === 'RAPPORTS_RH' ? (
        <OutilRapportsRHCarrieres />
      ) : activeTab === 'ANALYTICS' ? (
        <StaffEtablissementsAnalytics />
      ) : (
        <>
      {/* Header Règle 1.8 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Règle Fondamentale Art. 1.8
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Gestion Exhaustive du Personnel par Établissement
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Registre Officiel du Personnel & Affectations Pédagogiques
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Chaque établissement scolaire doit maintenir et auditer la liste exhaustive de son personnel (enseignant, administratif, appui). Aucun établissement ne peut être considéré comme actif sans liste minimale validée.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setEditingAgent(null);
                setPaternityAlert(null);
              }}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              {showAddForm ? 'Fermer Formulaire' : 'Déclarer un Agent (FORM_ETAB_25)'}
            </button>
          </div>
        </div>

        {/* Établissement Sélecteur & Indicateur de Conformité */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-600">Établissement sélectionné :</span>
            <select
              value={selectedSchoolId}
              onChange={(e) => setSelectedSchoolId(e.target.value)}
              className="bg-slate-50 font-bold text-slate-900 border border-slate-300 rounded-md p-1.5 focus:ring-2 focus:ring-emerald-600"
            >
              {STRUCTURES_REF.filter(s => s.type === 'ETABLISSEMENT').map(s => (
                <option key={s.id} value={s.id}>
                  {s.nom} ({s.codeStructure})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {isEtablissementConforme ? (
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-4 h-4" /> Établissement Actif & Conforme au CCT
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                <AlertCircle className="w-4 h-4" /> Effectif Incomplet - Non Conforme
              </span>
            )}
          </div>
        </div>

        {/* Baromètre de Qualité des Données RH de l'Établissement */}
        <div className="pt-2">
          <DataQualityBarometer
            rapport={staffQualityReport}
            titre={`Contrôle Qualité de l'Effectif RH · ${selectedSchool.nom}`}
            compact={false}
          />
        </div>
      </div>

      {/* Formulaire Dynamique d'ajout ou modification d'agent */}
      {(showAddForm || editingAgent) && (
        <DynamicFormEngine
          config={{
            formId: 'FORM_ETAB_25',
            codeDocument: editingAgent ? `MODIF_AGENT_${editingAgent.matricule}` : 'FORM_ETAB_25 - Déclaration d\'agent',
            formTitle: editingAgent 
              ? `Modification de la fiche de ${editingAgent.prenom} ${editingAgent.nom}`
              : `Enregistrement d'un nouvel agent pour ${selectedSchool.nom}`,
            description: 'Saisie conforme aux statuts de la fonction publique nigérienne et aux arrêtés déconcentrés.',
            fields: staffFormFields,
            entiteMaitreCible: 'REF_AGENT',
            defaultBaseLegaleId: 'TJ-ARRETE-0117',
            recordOwnership: editingAgent ? getAgentOwnership(editingAgent) : undefined,
            perimetre: 'RH',
            onSuccessSubmit: (newData) => {
              if (editingAgent) {
                setPersonnelList(prev => prev.map(p => p.id === editingAgent.id ? { ...p, ...newData } : p));
                setEditingAgent(null);
              } else {
                handleSuccessStaff(newData);
              }
            }
          }}
          currentUser={currentUser}
          onCancel={() => {
            setShowAddForm(false);
            setEditingAgent(null);
          }}
          onOpenDelegationModal={onOpenDelegationModal}
        />
      )}

      {/* Tableau du Personnel de l'Établissement */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par nom, matricule ou rôle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Bouton pour afficher/masquer le panneau latéral de filtrage avancé */}
            <button
              type="button"
              onClick={() => setIsAdvancedFilterOpen(!isAdvancedFilterOpen)}
              className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                isAdvancedFilterOpen || filterZone !== 'TOUS' || filterStatut !== 'TOUS' || filterSpecialite !== 'TOUS'
                  ? 'bg-amber-100 text-amber-950 border border-amber-300 ring-2 ring-amber-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
              }`}
              title="Filtrer par DREN/CIS, statut administratif et spécialité pédagogique"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtres Avancés</span>
              {(filterZone !== 'TOUS' || filterStatut !== 'TOUS' || filterSpecialite !== 'TOUS') && (
                <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse ml-0.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="text-xs text-slate-600 font-medium">
              {filteredStaff.length} agent(s)
            </div>

            {/* Bouton Exportation CSV avec filtre de colonnes pour la paie */}
            <button
              type="button"
              onClick={() => setIsCsvModalOpen(true)}
              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              title="Exporter les colonnes sélectionnées vers CSV pour le traitement de la paie"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Exporter CSV (Paie)</span>
            </button>

            <MinisterialExportButton
              title={`Tableau Officiel du Personnel - ${selectedSchool.nom}`}
              subtitle={`Code Établissement : ${selectedSchool.codeStructure} · Région : ${selectedSchool.region} · Année 2025-2026`}
              category="RÉPERTOIRE RH OFFICIEL MEN"
              legalBase="Loi N° 98-12, Statut Général de la Fonction Publique Nigérienne & Décret N° 2021-349/PRN"
              themeColor="EMERAUDE"
              buttonLabel="Exporter PDF Certifié MEN"
              variant="primary"
              showMenu={true}
              filename={`ETAT_PERSONNEL_${selectedSchool.codeStructure}_${new Date().toISOString().split('T')[0]}`}
              columns={[
                { header: "MATRICULE", key: "matricule", width: 1.2 },
                { header: "NOM & PRÉNOM", key: "nom", width: 2.2, format: (_v, r) => `${r.nom} ${r.prenom}` },
                { header: "STATUT / CORPS", key: "statut", width: 1.5, format: (v, r) => `${v} - ${r.corps || ''}` },
                { header: "RÔLE FONCTIONNEL", key: "roleFonctionnel", width: 2 },
                { header: "RÔLE SI SIGEA", key: "roleSI", width: 1.2 },
                { header: "TYPE AGENT", key: "type", width: 1.2, format: (v) => v || '-' },
              ]}
              data={filteredStaff}
              metrics={[
                { label: "Total Effectif", value: filteredStaff.length },
                { label: "Fonctionnaires", value: filteredStaff.filter(s => s.type === 'FONCTIONNAIRE').length },
                { label: "Contractuels", value: filteredStaff.filter(s => s.type === 'CONTRACTUEL').length },
                { label: "Administratifs", value: filteredStaff.filter(s => s.corps === 'ADMINISTRATIF').length },
              ]}
              notes={[
                "Document certifié conforme issu du registre des ressources humaines du Ministère de l'Éducation Nationale.",
                "Authentifié par horodatage cryptographique WORM et scellé par l'autorité administrative compétente."
              ]}
            />
          </div>
        </div>

        {/* PANNEAU LATÉRAL / AVANCÉ DE FILTRAGE (DREN/CIS, STATUT, SPÉCIALITÉ) */}
        {isAdvancedFilterOpen && (
          <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-200 space-y-3 animate-in fade-in slide-in-from-top-1 text-xs">
            <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-700" />
                <span className="font-bold text-amber-950 uppercase tracking-wide">
                  Panneau de Filtrage Avancé du Personnel
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFilterZone('TOUS');
                  setFilterStatut('TOUS');
                  setFilterSpecialite('TOUS');
                }}
                className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline"
              >
                Réinitialiser les filtres
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* 1. Zone Géographique (DREN / CIS) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-600" /> Zone Géographique (DREN / CIS) :
                </label>
                <select
                  value={filterZone}
                  onChange={(e) => setFilterZone(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="TOUS">Toutes les Zones / Régions</option>
                  <option value="CIS_URBAIN">CIS Urbain (Villes & Communes Chef-lieu)</option>
                  <option value="CIS_RURAL">CIS Rural (Écoles de Brousse & Villages)</option>
                  <option value="NIAMEY">DREN Niamey (Urbain Capitale)</option>
                  <option value="MARADI">DREN Maradi</option>
                  <option value="ZINDER">DREN Zinder</option>
                  <option value="TAHOUA">DREN Tahoua</option>
                  <option value="TILLABERI">DREN Tillabéri</option>
                  <option value="DOSSO">DREN Dosso</option>
                  <option value="DIFFA">DREN Diffa</option>
                  <option value="AGADEZ">DREN Agadez</option>
                </select>
              </div>

              {/* 2. Statut Administratif */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Statut Administratif Fonction Publique :
                </label>
                <select
                  value={filterStatut}
                  onChange={(e) => setFilterStatut(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="TOUS">Tous les statuts</option>
                  <option value="FONCTIONNAIRE">Titulaire (Fonctionnaire de l'État)</option>
                  <option value="CONTRACTUEL">Contractuel de l'Éducation (EC)</option>
                  <option value="STAGIAIRE">Stagiaire / ENI en formation</option>
                  <option value="DETACHE">Détaché / Mise à disposition</option>
                </select>
              </div>

              {/* 3. Spécialité Pédagogique */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Spécialité Pédagogique & Discipline :
                </label>
                <select
                  value={filterSpecialite}
                  onChange={(e) => setFilterSpecialite(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="TOUS">Toutes les Spécialités</option>
                  <option value="MATHEMATIQUES">Mathématiques & Informatique</option>
                  <option value="FRANCAIS">Français & Lettres Modernes</option>
                  <option value="SCIENCES_SVT">Sciences de la Vie et de la Terre (SVT)</option>
                  <option value="PRIMAIRE_POLYVALENT">Instituteur Primaire Polyvalent</option>
                  <option value="ADMINISTRATION">Administration Scolaire & Direction</option>
                </select>
              </div>
            </div>

            <div className="text-[10px] text-amber-900 bg-amber-100/60 p-2 rounded-lg font-medium flex items-center justify-between">
              <span>Filtre actif : {filteredStaff.length} agent(s) correspondent aux critères.</span>
              <button
                type="button"
                onClick={() => setIsAdvancedFilterOpen(false)}
                className="font-bold underline text-amber-950"
              >
                Fermer le panneau
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Matricule</th>
                <th className="py-2.5 px-3">Nom & Prénom</th>
                <th className="py-2.5 px-3">Statut & Corps</th>
                <th className="py-2.5 px-3">Rôle Fonctionnel</th>
                <th className="py-2.5 px-3">Rôle SI</th>
                <th className="py-2.5 px-3">Notes & Dictée Vocale</th>
                <th className="py-2.5 px-3">Paternité & Gouvernance</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredStaff.map((agent) => {
                const ownership = getAgentOwnership(agent);
                const droit = DelegationEngine.verifierDroitModification(currentUser, ownership, 'RH', 'MODIFICATION');
                const isCreator = currentUser.id === ownership.createurId;

                return (
                  <tr key={agent.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {agent.matricule}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      <div>{agent.prenom} {agent.nom}</div>
                      <span className="text-[10px] text-slate-500 font-normal">Prise de fonction: {agent.datePriseFonction}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {agent.type}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">{agent.corps}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {agent.roleFonctionnel}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[10px] text-emerald-800 font-bold">
                      {agent.roleSI}
                    </td>
                    <td className="py-2.5 px-3 min-w-[200px]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="Note pédagogique/RH..."
                            value={agentObservations[agent.id] || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAgentObservations(prev => ({ ...prev, [agent.id]: val }));
                            }}
                            className="w-full text-[11px] p-1 rounded border border-slate-200 bg-white"
                          />
                          <SpeechDictationButton
                            size="sm"
                            onTranscript={(text) => {
                              const prev = agentObservations[agent.id] || '';
                              const sep = prev && !prev.endsWith(' ') ? ' ' : '';
                              setAgentObservations(p => ({ ...p, [agent.id]: `${prev}${sep}${text}` }));
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1 text-[11px]">
                          {droit.autorise ? (
                            <Unlock className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Lock className="w-3 h-3 text-amber-600" />
                          )}
                          <span className={`font-bold ${droit.autorise ? 'text-emerald-800' : 'text-slate-700'}`}>
                            {isCreator ? 'Votre création' : `Créé par ${ownership.createurNom}`}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {droit.typeDroit === 'DELEGATAIRE_HABILITE' && '★ Délégation d\'équipe active'}
                          {droit.typeDroit === 'CREATEUR_ORIGINAL' && '✓ Paternité souveraine'}
                          {droit.typeDroit === 'SUPERVISEUR_SOUVERAIN' && '⚖ Tutelle supérieure'}
                          {droit.typeDroit === 'REFUS_PATERNITE' && '🔒 Modification restreinte'}
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleAttemptEditAgent(agent)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ml-auto transition-colors cursor-pointer ${
                          droit.autorise
                            ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-2xs'
                            : 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300'
                        }`}
                        title={droit.autorise ? 'Modifier cette fiche d\'agent' : droit.message}
                      >
                        {droit.autorise ? (
                          <>
                            <Edit3 className="w-3 h-3" />
                            Modifier
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3 text-amber-700" />
                            Verrouillé
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}

      {/* MODAL D'EXPORTATION CSV PERSONNALISÉE (PAIE DAF/TRÉSOR) */}
      <ModalExportCsvStaff
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        staffData={filteredStaff}
        structureNom={selectedSchool.nom}
      />
    </div>
  );
};
