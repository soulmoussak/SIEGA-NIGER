import React, { useState, useEffect, useMemo } from 'react';
import {
  DollarSign,
  FileText,
  CreditCard,
  Building,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Filter,
  Save,
  CheckSquare,
  ArrowRight,
  Boxes,
  Truck,
  Sparkles,
  Download,
  AlertTriangle,
  Receipt,
  FileCheck2,
  Lock
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  DAFDataService,
  LigneBudgetaireLOLF,
  MandatExecutionDepense,
  CreditDelegueTerritoire,
  ImmobilisationMatiere
} from '../../../services/dafDataService';

interface ModuleDAFCompletProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleDAFComplet: React.FC<ModuleDAFCompletProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<
    'GESTION_BUDGET' | 'EXECUTION_DEPENSES' | 'CREDITS_DELEGUES' | 'REDDITION_COMPTES' | 'COMPTABILITE_MATIERES'
  >('GESTION_BUDGET');

  // Synchronisation avec sous-module actif
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule.includes('budget')) setActiveTab('GESTION_BUDGET');
    else if (activeSubModule.includes('depenses') || activeSubModule.includes('mandat')) setActiveTab('EXECUTION_DEPENSES');
    else if (activeSubModule.includes('delegues') || activeSubModule.includes('credits')) setActiveTab('CREDITS_DELEGUES');
    else if (activeSubModule.includes('reddition') || activeSubModule.includes('comptes')) setActiveTab('REDDITION_COMPTES');
    else if (activeSubModule.includes('comptable') || activeSubModule.includes('matiere')) setActiveTab('COMPTABILITE_MATIERES');
  }, [activeSubModule]);

  // Données du service DAF
  const [lignesBudget, setLignesBudget] = useState<LigneBudgetaireLOLF[]>(() => DAFDataService.getLignesBudgetaires());
  const [mandats, setMandats] = useState<MandatExecutionDepense[]>(() => DAFDataService.getMandats());
  const [creditsDelegues, setCreditsDelegues] = useState<CreditDelegueTerritoire[]>(() => DAFDataService.getCreditsDelegues());
  const [matieres, setMatieres] = useState<ImmobilisationMatiere[]>(() => DAFDataService.getImmobilisations());

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showNewMandatModal, setShowNewMandatModal] = useState(false);
  const [selectedDelegationReddition, setSelectedDelegationReddition] = useState<CreditDelegueTerritoire | null>(null);

  // Formulaire nouveau mandat
  const [newMandatLigne, setNewMandatLigne] = useState('MEN-P021-T3-6120');
  const [newMandatBeneficiaire, setNewMandatBeneficiaire] = useState('');
  const [newMandatNIF, setNewMandatNIF] = useState('');
  const [newMandatMontant, setNewMandatMontant] = useState<number>(50000000);
  const [newMandatObjet, setNewMandatObjet] = useState('');
  const [newMandatFacture, setNewMandatFacture] = useState('');

  // Formulaire de reddition de comptes
  const [redditionMontantJustifie, setRedditionMontantJustifie] = useState<number>(0);
  const [redditionPiecesCount, setRedditionPiecesCount] = useState<number>(12);
  const [redditionDecision, setRedditionDecision] = useState<'QUITUS_DELIVRE' | 'RESERVES_MISES'>('QUITUS_DELIVRE');

  useEffect(() => {
    const unsub = DAFDataService.subscribe(() => {
      setLignesBudget(DAFDataService.getLignesBudgetaires());
      setMandats(DAFDataService.getMandats());
      setCreditsDelegues(DAFDataService.getCreditsDelegues());
      setMatieres(DAFDataService.getImmobilisations());
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Sommes globales
  const totalBudgetOuvert = useMemo(() => {
    return lignesBudget.reduce((acc, l) => acc + l.creditsOuvertsFCFA, 0);
  }, [lignesBudget]);

  const totalEngagements = useMemo(() => {
    return lignesBudget.reduce((acc, l) => acc + l.engagementsFCFA, 0);
  }, [lignesBudget]);

  const totalMandatements = useMemo(() => {
    return lignesBudget.reduce((acc, l) => acc + l.mandatementsFCFA, 0);
  }, [lignesBudget]);

  // Handler création mandat
  const handleCreateMandat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMandatBeneficiaire.trim() || !newMandatObjet.trim() || newMandatMontant <= 0) {
      showToast('Veuillez remplir tous les champs du mandat.');
      return;
    }

    const mandatNum = `MANDAT-MEN-2026-N°0${mandats.length + 960}`;
    const mandat: MandatExecutionDepense = {
      id: `MND-${Date.now()}`,
      referenceMandat: mandatNum,
      codeLigneBudgetaire: newMandatLigne,
      dateEmission: new Date().toISOString().slice(0, 10),
      beneficiaireNom: newMandatBeneficiaire.trim(),
      beneficiaireNIF: newMandatNIF.trim() || 'NIF-EN-COURS',
      montantFCFA: newMandatMontant,
      objetDepense: newMandatObjet.trim(),
      etapeChaine: 'ENGAGEMENT',
      visaControleurFinancier: true,
      dateVisaCF: new Date().toISOString().slice(0, 10),
      bonEngagementNumero: `BE-DAF-2026-${Math.floor(100 + Math.random() * 900)}`,
      factureNumero: newMandatFacture.trim() || 'FACT-PROFORMA-01',
      statutValidation: 'EN_INSTRUCTION'
    };

    DAFDataService.enregistrerMandat(mandat, `${currentUser.prenom} ${currentUser.nom}`);
    setShowNewMandatModal(false);
    setNewMandatBeneficiaire('');
    setNewMandatObjet('');
    showToast(`✓ Mandat de dépense créé avec succès : ${mandat.referenceMandat} (${mandat.montantFCFA.toLocaleString()} FCFA)`);
  };

  // Handler soumission reddition
  const handleSaveReddition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDelegationReddition) return;

    DAFDataService.validerRedditionComptes(
      selectedDelegationReddition.id,
      redditionDecision,
      redditionMontantJustifie,
      `${currentUser.prenom} ${currentUser.nom}`
    );

    setSelectedDelegationReddition(null);
    showToast(`✓ Reddition de comptes validée avec succès pour ${selectedDelegationReddition.structureBeneficiaire} !`);
  };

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

      {/* En-tête républicain DAF */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1.5 flex">
          <div className="w-1/3 bg-[#E05206]" />
          <div className="w-1/3 bg-white border-y border-slate-200" />
          <div className="w-1/3 bg-[#0D8738]" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 font-mono">
                BUDGET-PROGRAMME LOLF · DÉCRET 2021-349 ART. 11
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                DOTATION NATIONALE : 315.4 MILLIARDS FCFA
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                CONTRÔLE FINANCIER & REDDITION DE COMPTES
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <DollarSign className="w-7 h-7 text-amber-600" />
              Direction des Affaires Financières (DAF)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Programmation budgétaire pluriannuelle, chaîne de la dépense publique (engagements, liquidations, ordonnancements), suivi des crédits délégués aux 8 DRENs et comptabilité matières.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              onClick={() => setShowNewMandatModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Engager une Dépense</span>
            </button>
            <button
              onClick={() => setActiveTab('REDDITION_COMPTES')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Receipt className="w-4 h-4 text-emerald-400" />
              <span>Reddition de Comptes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Barre de navigation des sous-modules DAF */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('GESTION_BUDGET')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'GESTION_BUDGET'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-amber-600" />
          <span>1. Gestion Budgétaire LOLF ({lignesBudget.length} Lignes)</span>
        </button>

        <button
          onClick={() => setActiveTab('EXECUTION_DEPENSES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'EXECUTION_DEPENSES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4 text-indigo-600" />
          <span>2. Chaîne de la Dépense & Mandats ({mandats.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CREDITS_DELEGUES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CREDITS_DELEGUES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4 text-blue-600" />
          <span>3. Crédits Délégués Territoires ({creditsDelegues.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('REDDITION_COMPTES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'REDDITION_COMPTES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Receipt className="w-4 h-4 text-emerald-600" />
          <span>4. Formulaires de Reddition de Comptes & Quitus</span>
        </button>

        <button
          onClick={() => setActiveTab('COMPTABILITE_MATIERES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'COMPTABILITE_MATIERES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Boxes className="w-4 h-4 text-purple-600" />
          <span>5. Suivi Comptable & Matières ({matieres.length})</span>
        </button>
      </div>

      {/* ONGLET 1 : GESTION BUDGÉTAIRE LOLF */}
      {activeTab === 'GESTION_BUDGET' && (
        <div className="space-y-6">
          {/* Ratios majeurs LOLF */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Crédits Ouverts LOLF 2026</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 block mt-1">
                {(totalBudgetOuvert / 1000000000).toFixed(1)} Md FCFA
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">Loi de Finances N° 2025-48</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Engagements Cumulés (T3)</span>
              <span className="text-xl sm:text-2xl font-black text-amber-700 block mt-1">
                {(totalEngagements / 1000000000).toFixed(1)} Md FCFA
              </span>
              <span className="text-[10px] text-amber-700 font-bold block mt-1">
                Taux d'engagement : {((totalEngagements / totalBudgetOuvert) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block">Mandatements / Ordonnancements</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-700 block mt-1">
                {(totalMandatements / 1000000000).toFixed(1)} Md FCFA
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                Taux d'exécution : {((totalMandatements / totalBudgetOuvert) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Tableau détaillé des lignes LOLF */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-600" />
                Tableau de Suivi des Crédits Budgétaires LOLF (Programmes 021, 022, 023)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ventilation par titre de dépenses (Titre 2 Personnels, Titre 3 Matériel & COGES, Titre 5 Investissements DIES).
              </p>
            </div>

            <div className="space-y-4">
              {lignesBudget.map(ligne => (
                <div
                  key={ligne.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-amber-300 transition-all space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 font-mono">
                          {ligne.codeLigne}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                          {ligne.programme.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800">
                          {ligne.titre.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {ligne.libelle}
                      </h4>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-slate-900 block">
                        {(ligne.creditsOuvertsFCFA / 1000000000).toFixed(2)} Md FCFA
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Dispo : {(ligne.soldeDisponibleFCFA / 1000000000).toFixed(2)} Md FCFA
                      </span>
                    </div>
                  </div>

                  {/* Barre d'avancement du mandatement */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                      <span>Mandaté : {(ligne.mandatementsFCFA / 1000000000).toFixed(2)} Md FCFA</span>
                      <span className="text-emerald-700">{ligne.tauxExecution}% exécuté</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-emerald-600 h-full"
                        style={{ width: `${ligne.tauxExecution}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : EXÉCUTION DES DÉPENSES & MANDATS */}
      {activeTab === 'EXECUTION_DEPENSES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  Journal des Mandats d'Ordonnancement et Règlements
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Suivi rigoureux de la chaîne d'exécution : Bon d'engagement ➔ Liquidation sur facture ➔ Mandat SG ➔ Quittance du Trésor.
                </p>
              </div>

              <button
                onClick={() => setShowNewMandatModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouveau Mandat de Dépense</span>
              </button>
            </div>

            <div className="space-y-3">
              {mandats.map(m => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 transition-all space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono font-bold text-slate-900 text-xs">{m.referenceMandat}</span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-[10px] font-semibold text-slate-500">{m.dateEmission}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 font-mono">
                          {m.codeLigneBudgetaire}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            m.etapeChaine === 'PAYE_TRESOR'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.etapeChaine}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {m.objetDepense}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Bénéficiaire : <strong>{m.beneficiaireNom}</strong> ({m.beneficiaireNIF})
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-slate-900 block font-mono">
                        {m.montantFCFA.toLocaleString()} FCFA
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Engagement : {m.bonEngagementNumero}
                      </span>
                    </div>
                  </div>

                  {/* Actions de progression de chaîne */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs flex-wrap gap-2">
                    <span className="text-[11px] text-slate-500">
                      {m.quittanceTresorNumero ? (
                        <span className="font-mono text-emerald-700 font-bold">Quittance Trésor : {m.quittanceTresorNumero}</span>
                      ) : (
                        <span>Facture justificative : {m.factureNumero}</span>
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      {m.etapeChaine === 'ENGAGEMENT' && (
                        <button
                          onClick={() => {
                            DAFDataService.passerEtapeMandat(m.id, 'LIQUIDATION', `${currentUser.prenom} ${currentUser.nom}`);
                            showToast(`✓ Mandat ${m.referenceMandat} liquidé (Service fait constaté) !`);
                          }}
                          className="px-3 py-1 rounded-lg bg-amber-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Constater Liquidation
                        </button>
                      )}
                      {m.etapeChaine === 'LIQUIDATION' && (
                        <button
                          onClick={() => {
                            DAFDataService.passerEtapeMandat(m.id, 'ORDONNANCEMENT', `${currentUser.prenom} ${currentUser.nom}`);
                            showToast(`✓ Mandat ${m.referenceMandat} ordonnancé par le Secrétariat Général !`);
                          }}
                          className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Émettre Ordonnancement
                        </button>
                      )}
                      {m.etapeChaine === 'ORDONNANCEMENT' && (
                        <button
                          onClick={() => {
                            DAFDataService.passerEtapeMandat(m.id, 'PAYE_TRESOR', `${currentUser.prenom} ${currentUser.nom}`);
                            showToast(`✓ Règlement Trésor Public validé pour ${m.referenceMandat} !`);
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Confirmer Paiement Trésor
                        </button>
                      )}
                      {m.etapeChaine === 'PAYE_TRESOR' && (
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ✓ Règlement Effectif
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : CRÉDITS DÉLÉGUÉS TERRITOIRES */}
      {activeTab === 'CREDITS_DELEGUES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Building className="w-4 h-4 text-blue-600" />
                Suivi des Crédits Délégués Déconcentrés (DREN, DDEN & COGES)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Surveillance de la consommation des dotations décentralisées et du respect des échéances de justification.
              </p>
            </div>

            <div className="space-y-4">
              {creditsDelegues.map(del => (
                <div
                  key={del.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 transition-all space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono font-bold text-slate-900 text-xs">{del.referenceDelegation}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                          {del.typeStructure}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">Région : {del.region}</span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900">
                        {del.structureBeneficiaire}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Objet : {del.objetDotation}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-slate-900 block font-mono">
                        {del.montantDelegueFCFA.toLocaleString()} FCFA
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Justifié : <strong>{del.montantDepenseJustifieFCFA.toLocaleString()} FCFA</strong> ({del.tauxJustification}%)
                      </span>
                    </div>
                  </div>

                  {/* Barre de justification */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                      <span>Pièces fournies : {del.piecesFourniesCount} pièces</span>
                      <span className="font-mono text-emerald-700">Solde restant : {del.soldeRestantFCFA.toLocaleString()} FCFA</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full"
                        style={{ width: `${del.tauxJustification}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs flex-wrap gap-2">
                    <span className="text-[11px] text-slate-500">
                      Statut : <strong className="text-slate-800">{del.statutReddition.replace(/_/g, ' ')}</strong>
                    </span>

                    <button
                      onClick={() => {
                        setSelectedDelegationReddition(del);
                        setRedditionMontantJustifie(del.montantDepenseJustifieFCFA);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                    >
                      Examiner la Reddition
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 4 : FORMULAIRES DE REDDITION DE COMPTES */}
      {activeTab === 'REDDITION_COMPTES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                Guichet Sécurisé de Reddition de Comptes & Délivrance des Quitus Financiers
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Audit des pièces justificatives de dépenses présentées par les régisseurs régionaux et comptables de COGES.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {creditsDelegues.map(del => (
                <div
                  key={del.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-900">{del.referenceDelegation}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          del.statutReddition === 'QUITUS_DELIVRE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {del.statutReddition}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900">
                      {del.structureBeneficiaire}
                    </h4>

                    <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
                      <p><strong>Montant Délégué :</strong> {del.montantDelegueFCFA.toLocaleString()} FCFA</p>
                      <p><strong>Dépenses Justifiées :</strong> {del.montantDepenseJustifieFCFA.toLocaleString()} FCFA</p>
                      <p><strong>Taux d'Apurement :</strong> {del.tauxJustification}%</p>
                    </div>

                    <p className="text-xs text-slate-500 italic">
                      Visa : {del.visaComptableDAF}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">Échéance : {del.dateLimiteReddition}</span>
                    <button
                      onClick={() => {
                        setSelectedDelegationReddition(del);
                        setRedditionMontantJustifie(del.montantDepenseJustifieFCFA);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                    >
                      Instruire & Valider Quitus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 5 : SUIVI COMPTABLE & MATIÈRES */}
      {activeTab === 'COMPTABILITE_MATIERES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Boxes className="w-4 h-4 text-purple-600" />
                Registre Général de la Comptabilité Matières & Immobilisations
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inventaire physique centralisé des mobiliers scolaires, véhicules de liaison et parcs informatiques de l'État.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3 px-4">Code Inventaire</th>
                    <th className="py-3 px-4">Désignation Matière</th>
                    <th className="py-3 px-4">Catégorie</th>
                    <th className="py-3 px-4">Localisation & Région</th>
                    <th className="py-3 px-4">Quantité</th>
                    <th className="py-3 px-4">Valeur d'Acquisition</th>
                    <th className="py-3 px-4">État Matériel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {matieres.map(mat => (
                    <tr key={mat.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {mat.codeInventaire}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {mat.designation}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          Affectataire : {mat.responsableAffectataire}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-purple-700 font-medium">
                        {mat.categorie.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        <span>{mat.localisationStructure}</span>
                        <span className="block text-[10px] text-slate-400 font-semibold">{mat.region}</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {mat.quantite.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {mat.valeurAcquisitionFCFA.toLocaleString()} FCFA
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            mat.etatMateriel === 'NEUF' || mat.etatMateriel === 'BON_ETAT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {mat.etatMateriel}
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

      {/* MODAL NOUVEAU MANDAT DE DÉPENSE */}
      {showNewMandatModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-600" />
                Émettre un Mandat d'Engagement de Dépense LOLF
              </h3>
              <button
                onClick={() => setShowNewMandatModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMandat} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ligne Budgétaire LOLF :</label>
                <select
                  value={newMandatLigne}
                  onChange={e => setNewMandatLigne(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                >
                  {lignesBudget.map(l => (
                    <option key={l.id} value={l.codeLigne}>
                      {l.codeLigne} - {l.libelle.slice(0, 45)}...
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bénéficiaire / Prestataire :</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Entreprise INDAP"
                    value={newMandatBeneficiaire}
                    onChange={e => setNewMandatBeneficiaire(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NIF Bénéficiaire :</label>
                  <input
                    type="text"
                    placeholder="Ex: NIF-12345"
                    value={newMandatNIF}
                    onChange={e => setNewMandatNIF(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Montant de la Dépense (FCFA) :</label>
                  <input
                    type="number"
                    required
                    value={newMandatMontant}
                    onChange={e => setNewMandatMontant(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Réf. Facture / Contrat :</label>
                  <input
                    type="text"
                    placeholder="Ex: FACT-2026-09"
                    value={newMandatFacture}
                    onChange={e => setNewMandatFacture(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Objet Détaillé de la Dépense :</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Justification et descriptif de la prestation..."
                  value={newMandatObjet}
                  onChange={e => setNewMandatObjet(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewMandatModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                >
                  Engager le Mandat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INSTRUCTION REDDITION DE COMPTES */}
      {selectedDelegationReddition && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                Instruction de Reddition de Comptes DAF
              </h3>
              <button
                onClick={() => setSelectedDelegationReddition(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveReddition} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <p><strong>Bénéficiaire :</strong> {selectedDelegationReddition.structureBeneficiaire}</p>
                <p><strong>Montant Délégué :</strong> {selectedDelegationReddition.montantDelegueFCFA.toLocaleString()} FCFA</p>
                <p><strong>Objet :</strong> {selectedDelegationReddition.objetDotation}</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Montant des Dépenses Justifiées (FCFA) :</label>
                <input
                  type="number"
                  required
                  value={redditionMontantJustifie}
                  onChange={e => setRedditionMontantJustifie(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nombre de Pièces Reçues :</label>
                  <input
                    type="number"
                    value={redditionPiecesCount}
                    onChange={e => setRedditionPiecesCount(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Décision de Reddition :</label>
                  <select
                    value={redditionDecision}
                    onChange={e => setRedditionDecision(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="QUITUS_DELIVRE">Quitus Financier Délivré</option>
                    <option value="RESERVES_MISES">Quitus Sous Réserves</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedDelegationReddition(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Valider Quitus DAF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
