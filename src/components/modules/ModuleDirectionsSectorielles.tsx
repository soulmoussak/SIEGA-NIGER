import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  Award,
  AlertTriangle,
  GraduationCap,
  Scale,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  FileCheck2,
  Layers,
  Search,
  Filter,
  Plus,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Save,
  Compass,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  CentralDataRegistryService,
  DirectionCode,
  StatutValidationEchelon,
  ActiviteQuotidienne,
  IndicateurSectorielUnique
} from '../../services/centralDataRegistryService';

import { AssistantSaisieGuidee, SuggestionSaisie } from './AssistantSaisieGuidee';
import { TableauBordPerformanceSectorielle } from './TableauBordPerformanceSectorielle';
import { OperationsAnticipationConsole } from '../toolbox/OperationsAnticipationConsole';

interface ModuleDirectionsSectoriellesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleDirectionsSectorielles: React.FC<ModuleDirectionsSectoriellesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  // Sélection de la direction active
  const [selectedDirection, setSelectedDirection] = useState<DirectionCode>(() => {
    if (activeSubModule) {
      if (activeSubModule.includes('dep')) return 'DEP';
      if (activeSubModule.includes('daf')) return 'DAF';
      if (activeSubModule.includes('dgepp')) return 'DGEPP';
      if (activeSubModule.includes('drh')) return 'DRH';
      if (activeSubModule.includes('dfic')) return 'DFIC';
      if (activeSubModule.includes('dgaenf')) return 'DGAENF';
      if (activeSubModule.includes('dps')) return 'DPS_CS';
      if (activeSubModule.includes('urgence')) return 'CELLULE_URGENCE';
      if (activeSubModule.includes('desp')) return 'DESP';
    }
    return 'DEP';
  });

  // Onglet intérieur à la direction
  const [activeTab, setActiveTab] = useState<
    'ACTIVITES' | 'SAISIE_METIER' | 'PERFORMANCE_SECTORIELLE' | 'FICHES_POSTE' | 'CIRCUIT_VALIDATION' | 'VUE_GLOBALE_CABINET' | 'OPERATIONS_INTER_DIR'
  >('ACTIVITES');

  // Données du Registre Central
  const [registry, setRegistry] = useState(() => CentralDataRegistryService.getRegistryData());
  const [activites, setActivites] = useState(() => CentralDataRegistryService.getActivites());

  // Message de feedback / Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // État du formulaire de nouvelle activité
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [newActTitre, setNewActTitre] = useState('');
  const [newActDivision, setNewActDivision] = useState('');
  const [newActSection, setNewActSection] = useState('');
  const [newActResponsable, setNewActResponsable] = useState(
    currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Chargé d\'Études'
  );
  const [newActPriorite, setNewActPriorite] = useState<'URGENTE' | 'HAUTE' | 'NORMALE'>('HAUTE');
  const [newActDateEcheance, setNewActDateEcheance] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [newActLivrable, setNewActLivrable] = useState('');
  const [newActObservations, setNewActObservations] = useState('');

  // État du formulaire de saisie de nouvel indicateur / mise à jour
  const [editingIndicateurCode, setEditingIndicateurCode] = useState<string | null>(null);
  const [tempIndicateurValeur, setTempIndicateurValeur] = useState<string>('');

  // Observation pour visa hiérarchique
  const [observationVisa, setObservationVisa] = useState<string>('');

  // Filtre recherche activités
  const [searchQuery, setSearchQuery] = useState('');

  // Synchronisation avec les mises à jour externes du registre
  useEffect(() => {
    const unsubscribe = CentralDataRegistryService.subscribe(() => {
      setRegistry(CentralDataRegistryService.getRegistryData());
      setActivites(CentralDataRegistryService.getActivites());
    });
    return unsubscribe;
  }, []);

  // Synchronisation via le prop activeSubModule
  useEffect(() => {
    if (activeSubModule) {
      if (activeSubModule === 'dir_circuit_validation' || activeSubModule === 'dir_unicite_registre') {
        setActiveTab('VUE_GLOBALE_CABINET');
      } else if (activeSubModule.includes('dep')) {
        setSelectedDirection('DEP');
      } else if (activeSubModule.includes('daf')) {
        setSelectedDirection('DAF');
      } else if (activeSubModule.includes('dgepp')) {
        setSelectedDirection('DGEPP');
      } else if (activeSubModule.includes('drh')) {
        setSelectedDirection('DRH');
      } else if (activeSubModule.includes('dfic')) {
        setSelectedDirection('DFIC');
      } else if (activeSubModule.includes('dgaenf')) {
        setSelectedDirection('DGAENF');
      } else if (activeSubModule.includes('dps')) {
        setSelectedDirection('DPS_CS');
      } else if (activeSubModule.includes('urgence')) {
        setSelectedDirection('CELLULE_URGENCE');
      } else if (activeSubModule.includes('desp')) {
        setSelectedDirection('DESP');
      }
    }
  }, [activeSubModule]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  const currentFiche = CentralDataRegistryService.FICHES_DIRECTIONS[selectedDirection];
  const currentDirState = registry[selectedDirection];

  // Activités filtrées de la direction courante
  const directionActivites = useMemo(() => {
    const list = activites.filter(a => a.codeDirection === selectedDirection);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      a =>
        a.titreActivite.toLowerCase().includes(q) ||
        a.divisionNom.toLowerCase().includes(q) ||
        a.responsableNom.toLowerCase().includes(q) ||
        a.livrableAttendu.toLowerCase().includes(q)
    );
  }, [activites, selectedDirection, searchQuery]);

  // Handler de création d'activité
  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActTitre.trim()) {
      showToast('Veuillez renseigner un intitulé d\'activité.');
      return;
    }

    const divisionChoice = newActDivision || currentFiche.divisions[0]?.nom || 'Division Centrale';
    const sectionChoice = newActSection || currentFiche.divisions[0]?.sections[0] || 'Section Opérationnelle';

    const newAct: ActiviteQuotidienne = {
      id: `ACT-${selectedDirection}-${Date.now().toString().slice(-4)}`,
      codeDirection: selectedDirection,
      divisionNom: divisionChoice,
      sectionNom: sectionChoice,
      titreActivite: newActTitre.trim(),
      dateDebut: new Date().toISOString().slice(0, 10),
      dateEcheance: newActDateEcheance,
      responsableNom: newActResponsable.trim(),
      priorite: newActPriorite,
      statut: 'EN_COURS',
      livrableAttendu: newActLivrable.trim() || 'Rapport sectoriel validé',
      pourcentageAvancement: 10,
      observations: newActObservations.trim() || 'Activité inscrite au planning opérationnel',
      chapitreRapportAssocie: currentFiche.chapitresRapportAssocies[0] || 1
    };

    CentralDataRegistryService.saveActivite(
      newAct,
      `${currentUser.prenom} ${currentUser.nom}`
    );

    setShowAddActivityModal(false);
    setNewActTitre('');
    setNewActLivrable('');
    setNewActObservations('');
    showToast(`✓ Activité "${newAct.titreActivite}" ajoutée avec succès au planning ${currentFiche.acronyme} !`);
  };

  // Handler de mise à jour d'avancement d'activité
  const handleUpdateActivityProgress = (act: ActiviteQuotidienne, newProgress: number) => {
    const updated: ActiviteQuotidienne = {
      ...act,
      pourcentageAvancement: newProgress,
      statut: newProgress === 100 ? 'TERMINEE' : newProgress > 0 ? 'EN_COURS' : 'A_FAIRE'
    };
    CentralDataRegistryService.saveActivite(
      updated,
      `${currentUser.prenom} ${currentUser.nom}`
    );
    showToast(`✓ Avancement de l'activité mis à jour : ${newProgress}%`);
  };

  // Handler de validation de la valeur d'un indicateur métier
  const handleSaveIndicateurValeur = (ind: IndicateurSectorielUnique) => {
    if (!tempIndicateurValeur.trim()) return;

    CentralDataRegistryService.updateIndicateur(
      selectedDirection,
      ind.codeUnique,
      tempIndicateurValeur.trim(),
      `${currentUser.prenom} ${currentUser.nom}`
    );

    setEditingIndicateurCode(null);
    setTempIndicateurValeur('');
    showToast(`✓ Donnée unique "${ind.intitule}" enregistrée dans le Master Data Registry. Valeur : ${tempIndicateurValeur}`);
  };

  // Handler de passage d'échelon hiérarchique
  const handleWorkflowValidation = (nouvelEchelon: StatutValidationEchelon) => {
    const valideur = `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle || 'Validateur Autorisé'})`;
    const obs = observationVisa.trim() || `Validation au niveau ${nouvelEchelon} selon les règles de conformité MEN.`;

    CentralDataRegistryService.validerDirectionEchelon(
      selectedDirection,
      nouvelEchelon,
      valideur,
      obs
    );

    setObservationVisa('');
    showToast(`✓ Visa enregistré avec succès : Direction ${currentFiche.acronyme} passée au statut ${nouvelEchelon} !`);
  };

  // Navigation directe vers le Rapport Annuel 360
  const handleJumpToRapport360 = () => {
    if (onNavigateToModule) {
      onNavigateToModule('AUDIT', 'aud_rapport_360');
    }
  };

  // Liste des 9 directions pour le sélecteur rapide
  const directionsList: { code: DirectionCode; label: string; icon: React.ReactNode; color: string }[] = [
    { code: 'DEP', label: 'DEP · Programmation & Stats', icon: <TrendingUp className="w-4 h-4" />, color: 'emerald' },
    { code: 'DAF', label: 'DAF · Finances & Budget LOLF', icon: <DollarSign className="w-4 h-4" />, color: 'amber' },
    { code: 'DGEPP', label: 'DGEPP · Préscolaire & Primaire', icon: <GraduationCap className="w-4 h-4" />, color: 'blue' },
    { code: 'DRH', label: 'DRH · Personnel & Prospective', icon: <Users className="w-4 h-4" />, color: 'indigo' },
    { code: 'DFIC', label: 'DFIC · Formation ENI & Recyclage', icon: <Award className="w-4 h-4" />, color: 'purple' },
    { code: 'DGAENF', label: 'DGAENF · Alphabétisation', icon: <Briefcase className="w-4 h-4" />, color: 'teal' },
    { code: 'DPS_CS', label: 'DPS/CS · Filles & Carte Scolaire', icon: <Compass className="w-4 h-4" />, color: 'pink' },
    { code: 'CELLULE_URGENCE', label: 'Cellule Urgence · ESU', icon: <AlertTriangle className="w-4 h-4" />, color: 'rose' },
    { code: 'DESP', label: 'DESP · Secondaire CEG/Lycées', icon: <Building2 className="w-4 h-4" />, color: 'sky' }
  ];

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-950 dark:text-white text-xs font-semibold flex items-center justify-between shadow-md border border-emerald-200 dark:border-slate-700 animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-700 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white px-2 py-1 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Bandeau Supérieur Républicain */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1.5 flex">
          <div className="w-1/3 bg-[#E05206]" />
          <div className="w-1/3 bg-white border-y border-slate-200" />
          <div className="w-1/3 bg-[#0D8738]" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 font-mono">
                ORGANIGRAMME OFFICIEL MEN · DÉCRET N° 2021-349/PRN/MEN
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                PÔLE DES 9 DIRECTIONS SECTORIELLES
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                UNICITÉ ABSOLUE DES DONNÉES SIGEA
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Pôle des Directions Sectorielles Métier du Ministère
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
              Espace opérationnel des directeurs sectoriels (DEP, DAF, DGEPP, DRH, DFIC, DGAENF, DPS/CS, Cellule Urgence, DESP). Saisie unique des données, programmation quotidienne des divisions et sections de service, et régénération automatique du Rapport Annuel 360.
            </p>
          </div>

          {/* Bouton passerelle vers le Rapport Annuel 360 */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleJumpToRapport360}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-xs flex items-center gap-2 hover:from-emerald-700 hover:to-teal-800 transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4 text-emerald-200" />
              <span>Voir Rapport Annuel 360</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-200" />
            </button>
            <button
              onClick={() => setActiveTab('VUE_GLOBALE_CABINET')}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
                activeTab === 'VUE_GLOBALE_CABINET'
                  ? 'bg-theme-accent text-white border-transparent shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-4 h-4 text-amber-500" />
              <span>Circuit Global de Consolidation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sélecteur des 9 Directions Sectorielles */}
      <div className="bg-slate-100 p-2 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5">
          {directionsList.map(item => {
            const isSelected = selectedDirection === item.code && activeTab !== 'VUE_GLOBALE_CABINET';
            const state = registry[item.code];
            const isValidated = state?.statutValidation === 'APPROUVE_CABINET' || state?.statutValidation === 'CONSOLIDE_DEP';

            return (
              <button
                key={item.code}
                onClick={() => {
                  setSelectedDirection(item.code);
                  if (activeTab === 'VUE_GLOBALE_CABINET') {
                    setActiveTab('ACTIVITES');
                  }
                }}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-md shadow-slate-200 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span className={`p-1 rounded-md ${isSelected ? 'bg-theme-accent text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {isValidated && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" title="Validé / Consolidé" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'VUE_GLOBALE_CABINET' ? (
        /* ================= VUE GLOBALE CONSOLIDATION CABINET / SG ================= */
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  Matrice Nationale de Validation & Consolidation Métier (9 Directions)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Circuit et procédures d'approbation et de validation hiérarchique : Division ➔ Directeur ➔ Consolidation DEP ➔ Approbation Cabinet / SG
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Année Scolaire 2025-2026</span>
                <button
                  onClick={() => {
                    // Consolider tout à la DEP
                    directionsList.forEach(d => {
                      CentralDataRegistryService.validerDirectionEchelon(
                        d.code,
                        'CONSOLIDE_DEP',
                        'M. Amadou Oumarou (Directeur DEP)',
                        'Consolidation ministérielle validée par la DEP.'
                      );
                    });
                    showToast('✓ Toutes les 9 directions sectorielles ont été consolidées par la DEP !');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 cursor-pointer"
                >
                  Consolidation Globale DEP
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3 px-4">Direction Sectorielle</th>
                    <th className="py-3 px-4">Directeur / Responsable</th>
                    <th className="py-3 px-4">Statut Validation</th>
                    <th className="py-3 px-4">Dernière Validation</th>
                    <th className="py-3 px-4">Indicateurs Uniques</th>
                    <th className="py-3 px-4">Activités Actives</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {directionsList.map(item => {
                    const fiche = CentralDataRegistryService.FICHES_DIRECTIONS[item.code];
                    const state = registry[item.code];
                    const indCount = Object.keys(state?.indicateurs || {}).length;
                    const actCount = activites.filter(a => a.codeDirection === item.code).length;

                    return (
                      <tr key={item.code} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          <div className="flex items-center gap-2">
                            <span className="p-1 rounded bg-slate-100 text-slate-700">
                              {item.icon}
                            </span>
                            <div>
                              <span>{fiche.acronyme}</span>
                              <p className="text-[10px] font-normal text-slate-500 truncate max-w-xs">{fiche.nomOfficiel}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <span className="font-semibold">{fiche.directeurActuel.nom}</span>
                          <span className="block text-[10px] text-slate-400 font-mono">{fiche.directeurActuel.matricule}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                              state?.statutValidation === 'APPROUVE_CABINET'
                                ? 'bg-emerald-100 text-emerald-800'
                                : state?.statutValidation === 'CONSOLIDE_DEP'
                                ? 'bg-blue-100 text-blue-800'
                                : state?.statutValidation === 'VALIDE_DIRECTEUR'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {state?.statutValidation || 'BROUILLON_DIVISION'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                          {state?.dateDerniereValidation ? state.dateDerniereValidation.slice(0, 10) : '—'}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-700">
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono">{indCount} indicateurs</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-700">
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono">{actCount} tâches</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedDirection(item.code);
                              setActiveTab('CIRCUIT_VALIDATION');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Viser & Gérer
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ================= VUE DÉTAILLÉE DE LA DIRECTION CHOISIE ================= */
        <div className="space-y-6">
          {/* Fiche d'identification de la Direction */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-theme-accent-soft text-theme-accent border border-current/20 font-mono">
                    {currentFiche.acronyme}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {currentFiche.baseLegaleAttribution}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {currentFiche.nomOfficiel}
                </h2>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-600 flex-wrap">
                  <span className="flex items-center gap-1 font-semibold text-slate-900">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    Directeur : {currentFiche.directeurActuel.nom}
                  </span>
                  <span className="font-mono text-slate-500">
                    Matricule : {currentFiche.directeurActuel.matricule}
                  </span>
                  <span className="text-slate-500">
                    En fonction depuis : {currentFiche.directeurActuel.datePriseFonction}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Statut : {currentDirState?.statutValidation || 'BROUILLON_DIVISION'}
                  </span>
                </div>
              </div>

              {/* Bouton d'action directe de synchronisation vers le rapport annuel */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    CentralDataRegistryService.validerDirectionEchelon(
                      selectedDirection,
                      'VALIDE_DIRECTEUR',
                      currentFiche.directeurActuel.nom,
                      'Données sectorielles visées et conformes aux instructions officielles.'
                    );
                    showToast(`✓ Validation appliquée par ${currentFiche.directeurActuel.nom} !`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-theme-accent hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Viser en tant que Directeur</span>
                </button>
                <button
                  onClick={handleJumpToRapport360}
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Régénérer Chapitre 360</span>
                </button>
              </div>
            </div>

            {/* Navigation des sous-onglets de la direction */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 mt-6 py-1.5 gap-y-1 ">
              <button
                onClick={() => setActiveTab('ACTIVITES')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'ACTIVITES'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Activités Quotidiennes & Programmations ({directionActivites.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('SAISIE_METIER')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'SAISIE_METIER'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Fiches & Formulaires de Saisie Métier ({Object.keys(currentDirState?.indicateurs || {}).length})</span>
              </button>
              <button
                onClick={() => setActiveTab('PERFORMANCE_SECTORIELLE')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'PERFORMANCE_SECTORIELLE'
                    ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50 rounded-t-lg font-black'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="w-4 h-4 text-indigo-600" />
                <span>Tableau de Bord Performance Sectorielle (Fiche de Poste)</span>
              </button>
              <button
                onClick={() => setActiveTab('FICHES_POSTE')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'FICHES_POSTE'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Scale className="w-4 h-4" />
                <span>Fiche de Poste & Attributions ({currentFiche.divisions.length} Divisions)</span>
              </button>
              <button
                onClick={() => setActiveTab('CIRCUIT_VALIDATION')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'CIRCUIT_VALIDATION'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Circuit de Validation &amp; Visa</span>
              </button>
              <button
                onClick={() => setActiveTab('OPERATIONS_INTER_DIR')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'OPERATIONS_INTER_DIR'
                    ? 'border-amber-600 text-amber-800 bg-amber-50/60 rounded-t-lg font-black'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Send className="w-4 h-4 text-amber-600" />
                <span>Anticipation, Inter-Directions &amp; S&amp;E</span>
              </button>
            </div>
          </div>

          {activeTab === 'OPERATIONS_INTER_DIR' && (
            <OperationsAnticipationConsole
              currentUser={currentUser}
              activeModuleId={selectedDirection === 'CELLULE_URGENCE' ? 'URGENCES_HUMANITAIRES' : 'DIRECTIONS_SECTORIELLES'}
              initialTab="INTER_DIRECTIONS"
              onNavigateToModule={onNavigateToModule}
            />
          )}

          {/* CONTENU SOUS-ONGLET 1: ACTIVITÉS QUOTIDIENNES & PROGRAMMATIONS */}
          {activeTab === 'ACTIVITES' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      Activités Quotidiennes et Programmations Opérationnelles ({currentFiche.acronyme})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Chaque division et section de service planifie et documente ses tâches quotidiennes avec livrables attendus et traçabilité WORM.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Rechercher une tâche..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 outline-none w-48 sm:w-64"
                      />
                    </div>
                    <button
                      onClick={() => setShowAddActivityModal(true)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Nouvelle Activité</span>
                    </button>
                  </div>
                </div>

                {directionActivites.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700">Aucune activité programmée correspondant aux critères.</p>
                    <button
                      onClick={() => setShowAddActivityModal(true)}
                      className="mt-3 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Programmer une première tâche</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {directionActivites.map(act => (
                      <div
                        key={act.id}
                        className="p-4 rounded-xl border border-slate-200 hover:border-emerald-300 transition-all bg-white hover:shadow-sm"
                      >
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 font-mono">
                                {act.divisionNom}
                              </span>
                              <span className="text-slate-400 text-xs">›</span>
                              <span className="text-[11px] font-semibold text-slate-600">
                                {act.sectionNom}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  act.priorite === 'URGENTE'
                                    ? 'bg-rose-100 text-rose-800'
                                    : act.priorite === 'HAUTE'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {act.priorite}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  act.statut === 'TERMINEE'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {act.statut}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900">
                              {act.titreActivite}
                            </h4>
                            <p className="text-xs text-slate-600">
                              <span className="font-semibold text-slate-700">Livrable attendu :</span> {act.livrableAttendu}
                            </p>
                            {act.observations && (
                              <p className="text-xs text-slate-500 italic">
                                Note : {act.observations}
                              </p>
                            )}
                          </div>

                          <div className="flex md:flex-col items-end justify-between md:justify-start gap-2 shrink-0 text-right">
                            <div className="text-xs text-slate-500">
                              <span className="block font-semibold text-slate-800">{act.responsableNom}</span>
                              <span className="font-mono text-[11px]">Échéance : {act.dateEcheance}</span>
                            </div>
                            <div className="w-32">
                              <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 mb-1">
                                <span>Progression</span>
                                <span>{act.pourcentageAvancement}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    act.pourcentageAvancement === 100
                                      ? 'bg-emerald-500'
                                      : 'bg-emerald-600'
                                  }`}
                                  style={{ width: `${act.pourcentageAvancement}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Contrôles d'avancement rapide */}
                        <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                          <span className="text-[11px] text-slate-400">
                            Chapitre Rapport Annuel associé : <strong className="text-slate-600">Ch. {act.chapitreRapportAssocie}</strong>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleUpdateActivityProgress(act, 25)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              25%
                            </button>
                            <button
                              onClick={() => handleUpdateActivityProgress(act, 50)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              50%
                            </button>
                            <button
                              onClick={() => handleUpdateActivityProgress(act, 75)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              75%
                            </button>
                            <button
                              onClick={() => handleUpdateActivityProgress(act, 100)}
                              className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 cursor-pointer"
                            >
                              ✓ 100% (Terminée)
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CONTENU SOUS-ONGLET 2: FICHES ET FORMULAIRES DE SAISIE MÉTIER */}
          {activeTab === 'SAISIE_METIER' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-600" />
                      Formulaires de Saisie Métier & Indicateurs Déclaratifs ({currentFiche.acronyme})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Toute information saisie alimente directement le Registre Central du SIGEA et régénère les chapitres correspondants du Rapport Annuel 360.
                    </p>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    Garantie d'Unicité : Active
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.values(currentDirState?.indicateurs || {}).map(ind => {
                    const isEditing = editingIndicateurCode === ind.codeUnique;

                    return (
                      <div
                        key={ind.codeUnique}
                        className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all space-y-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
                              {ind.codeUnique}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900 mt-1">
                              {ind.intitule}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {ind.divisionNom} · Périodicité : {ind.periodicite}
                            </p>
                          </div>

                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800">
                            Ch. {ind.chapitreRapportNumero}
                          </span>
                        </div>

                        {/* Valeurs et tendances */}
                        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl text-center">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-semibold">N-2 (2023)</span>
                            <span className="text-xs font-bold text-slate-600">{ind.valeurAnneeN2}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-semibold">N-1 (2024)</span>
                            <span className="text-xs font-bold text-slate-600">{ind.valeurAnneeN1}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-emerald-600 block font-bold">Cible MEN</span>
                            <span className="text-xs font-black text-emerald-700">{ind.cibleMinistere}</span>
                          </div>
                        </div>

                        {/* Zone de saisie / modification */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-semibold">Valeur Officielle Actuelle</span>
                            {isEditing ? (
                              <input
                                type="text"
                                value={tempIndicateurValeur}
                                onChange={e => setTempIndicateurValeur(e.target.value)}
                                className="px-2.5 py-1 text-sm font-black text-slate-900 border border-emerald-500 rounded-lg outline-none focus:ring-2 focus:ring-emerald-400 w-36"
                                autoFocus
                              />
                            ) : (
                              <div className="flex items-baseline gap-1">
                                <span className="text-lg font-black text-slate-900">
                                  {ind.valeurActuelle}
                                </span>
                                <span className="text-xs font-bold text-slate-500">{ind.unite}</span>
                              </div>
                            )}
                          </div>

                          <div>
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleSaveIndicateurValeur(ind)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>Sauver</span>
                                </button>
                                <button
                                  onClick={() => setEditingIndicateurCode(null)}
                                  className="px-2 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingIndicateurCode(ind.codeUnique);
                                  setTempIndicateurValeur(String(ind.valeurActuelle));
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <span>Modifier</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Base légale et date saisie */}
                        <div className="text-[10px] text-slate-400 flex items-center justify-between">
                          <span className="truncate max-w-[200px]" title={ind.baseLegale}>
                            Réf : {ind.baseLegale}
                          </span>
                          <span>Modifié le : {ind.dateDerniereSaisie}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* CONTENU SOUS-ONGLET : TABLEAU DE BORD DE PERFORMANCE SECTORIELLE */}
          {activeTab === 'PERFORMANCE_SECTORIELLE' && (
            <TableauBordPerformanceSectorielle directionActive={selectedDirection} currentUser={currentUser} />
          )}

          {/* CONTENU SOUS-ONGLET 3: FICHES DE POSTE ET ATTRIBUTIONS */}
          {activeTab === 'FICHES_POSTE' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="mb-6">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Scale className="w-4 h-4 text-emerald-600" />
                    Missions Républicaines & Organigramme des Divisions ({currentFiche.acronyme})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Conforme au Décret N° 2021-349/PRN/MEN portant organisation du Ministère de l'Éducation Nationale.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  {/* Fiche de poste du Directeur */}
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/30 border border-slate-200 space-y-3">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 font-mono">
                      FICHE DE POSTE NIVEAU 5 · DIRECTEUR SECTORIEL
                    </span>
                    <h4 className="text-base font-black text-slate-900">
                      {currentFiche.directeurActuel.titre}
                    </h4>
                    <div className="space-y-1 text-xs text-slate-600">
                      <p><strong>Titulaire du poste :</strong> {currentFiche.directeurActuel.nom}</p>
                      <p><strong>Matricule de l'État :</strong> {currentFiche.directeurActuel.matricule}</p>
                      <p><strong>Autorité hiérarchique :</strong> Secrétaire Général du MEN & Cabinet du Ministre</p>
                      <p><strong>Base légale :</strong> {currentFiche.baseLegaleAttribution}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200">
                      <h5 className="text-xs font-bold text-slate-800 mb-1.5">Attributions & Missions Principales :</h5>
                      <ul className="space-y-1">
                        {currentFiche.missionsPrincipales.map((m, idx) => (
                          <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Divisions & Sections */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-black text-slate-900">
                      Démembrements Administratifs & Divisions ({currentFiche.divisions.length})
                    </h4>
                    {currentFiche.divisions.map((div, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 hover:border-emerald-300 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-slate-900">
                            {div.nom}
                          </h5>
                          <span className="text-[10px] font-semibold text-slate-500 font-mono">
                            Division {idx + 1}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-semibold">
                          Responsable : {div.chefDivision}
                        </p>
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          {div.sections.map((sec, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700"
                            >
                              {sec}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CONTENU SOUS-ONGLET 4: CIRCUIT DE VALIDATION ET VISA */}
          {activeTab === 'CIRCUIT_VALIDATION' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="mb-6">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Circuit Hiérarchique de Validation & Visa Métier ({currentFiche.acronyme})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Procédures d'approbation républicaines en 4 échelons successifs avant publication définitive dans le Rapport Annuel 360.
                  </p>
                </div>

                {/* Échelons visuels */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-8">
                  {[
                    { echelon: 'SOUMIS_DIVISION', titre: '1. Saisie Division', desc: 'Renseigné par les chefs de division' },
                    { echelon: 'VALIDE_DIRECTEUR', titre: '2. Visa Directeur', desc: `Approuvé par ${currentFiche.directeurActuel.nom}` },
                    { echelon: 'CONSOLIDE_DEP', titre: '3. Consolidation DEP', desc: 'Contrôle statistique et sectoriel' },
                    { echelon: 'APPROUVE_CABINET', titre: '4. Visa SG / Cabinet', desc: 'Scellement final et signature WORM' }
                  ].map((step, idx) => {
                    const isPassed =
                      (step.echelon === 'SOUMIS_DIVISION' && currentDirState?.statutValidation !== 'BROUILLON_DIVISION') ||
                      (step.echelon === 'VALIDE_DIRECTEUR' &&
                        ['VALIDE_DIRECTEUR', 'CONSOLIDE_DEP', 'APPROUVE_CABINET'].includes(currentDirState?.statutValidation || '')) ||
                      (step.echelon === 'CONSOLIDE_DEP' &&
                        ['CONSOLIDE_DEP', 'APPROUVE_CABINET'].includes(currentDirState?.statutValidation || '')) ||
                      currentDirState?.statutValidation === 'APPROUVE_CABINET';

                    const isCurrent = currentDirState?.statutValidation === step.echelon;

                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border transition-all ${
                          isCurrent
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-400/20'
                            : isPassed
                            ? 'bg-slate-50 border-slate-300'
                            : 'bg-white border-slate-200 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold text-slate-400 font-mono">ÉCHELON {idx + 1}</span>
                          {isPassed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <span className="w-4 h-4 rounded-full border border-slate-300 inline-block" />
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-slate-900">{step.titre}</h4>
                        <p className="text-[11px] text-slate-500 mt-1">{step.desc}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Panneau d'action de signature */}
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Émettre un Visa ou Passer au Statut Supérieur
                  </h4>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Observations et Recommandations de la Direction :
                    </label>
                    <textarea
                      rows={3}
                      value={observationVisa}
                      onChange={e => setObservationVisa(e.target.value)}
                      placeholder={`Saisissez vos remarques officielles pour la validation de ${currentFiche.acronyme}...`}
                      className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => handleWorkflowValidation('SOUMIS_DIVISION')}
                      className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-all cursor-pointer"
                    >
                      Soumettre Division
                    </button>
                    <button
                      onClick={() => handleWorkflowValidation('VALIDE_DIRECTEUR')}
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Viser (Directeur Sectoriel)
                    </button>
                    <button
                      onClick={() => handleWorkflowValidation('CONSOLIDE_DEP')}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Consolider (DEP)
                    </button>
                    <button
                      onClick={() => handleWorkflowValidation('APPROUVE_CABINET')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Approuver (Cabinet / SG)
                    </button>
                  </div>

                  {currentDirState?.dateDerniereValidation && (
                    <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                      Dernier visa enregistré par : <strong>{currentDirState.valideurNom}</strong> le{' '}
                      <span className="font-mono">{currentDirState.dateDerniereValidation}</span>.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL AJOUT NOUVELLE ACTIVITÉ QUOTIDIENNE */}
      {showAddActivityModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" />
                Programmer une Activité Quotidienne ({currentFiche.acronyme})
              </h3>
              <button
                onClick={() => setShowAddActivityModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateActivity} className="space-y-3 text-xs">
              {/* ASSISTANT DE SAISIE GUIDÉE CONTEXTUEL */}
              <AssistantSaisieGuidee
                directionCode={selectedDirection}
                onAppliquerSuggestion={(sugg: SuggestionSaisie) => {
                  setNewActTitre(sugg.intitule);
                  setNewActDivision(sugg.divisionConseillee);
                  setNewActSection(sugg.sectionConseillee);
                  setNewActLivrable(sugg.livrableAttendu);
                  setNewActPriorite(sugg.prioriteConseillee);
                  setNewActObservations(`${sugg.missionFichePosteLien} (Base légale: ${sugg.referenceLegale}). ${sugg.observationsSuggerees}`);
                  showToast(`✓ Champs pré-remplis avec succès selon la fiche de poste de la ${selectedDirection} !`);
                }}
              />

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Intitulé de l'Activité :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Révision des effectifs prévisionnels par école..."
                  value={newActTitre}
                  onChange={e => setNewActTitre(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Division Responsable :</label>
                  <select
                    value={newActDivision}
                    onChange={e => {
                      setNewActDivision(e.target.value);
                      const divFound = currentFiche.divisions.find(d => d.nom === e.target.value);
                      if (divFound && divFound.sections[0]) {
                        setNewActSection(divFound.sections[0]);
                      }
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {currentFiche.divisions.map((d, i) => (
                      <option key={i} value={d.nom}>{d.nom}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Section Opérationnelle :</label>
                  <input
                    type="text"
                    value={newActSection}
                    onChange={e => setNewActSection(e.target.value)}
                    placeholder="Section..."
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Responsable / Agent :</label>
                  <input
                    type="text"
                    value={newActResponsable}
                    onChange={e => setNewActResponsable(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priorité :</label>
                  <select
                    value={newActPriorite}
                    onChange={e => setNewActPriorite(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="URGENTE">Urgente</option>
                    <option value="HAUTE">Haute</option>
                    <option value="NORMALE">Normale</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date d'Échéance :</label>
                  <input
                    type="date"
                    value={newActDateEcheance}
                    onChange={e => setNewActDateEcheance(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Livrable Attendu :</label>
                  <input
                    type="text"
                    placeholder="Ex : Tableau validé, rapport..."
                    value={newActLivrable}
                    onChange={e => setNewActLivrable(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Observations :</label>
                <textarea
                  rows={2}
                  placeholder="Instructions spécifiques..."
                  value={newActObservations}
                  onChange={e => setNewActObservations(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Enregistrer l'Activité
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
