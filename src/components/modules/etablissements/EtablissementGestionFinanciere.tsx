import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  Building,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  PlusCircle,
  FileDown,
  Printer,
  ShieldCheck,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Wallet,
  X,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import { SahelianThemeConfig } from '../../../context/ThemeContext';
import { FicheDetailleeEtablissement } from '../../../data/etablissementsDetailData';
import {
  FraisInscriptionItem,
  SubventionEtatItem,
  SalairePersonnelContractuelItem,
  GrandLivreFinancierEtablissement,
  GESTION_FINANCIERE_INITIALE
} from '../../../data/gestionFinanciereEtablissementData';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';

interface EtablissementGestionFinanciereProps {
  etablissementId: string;
  etablissementNom: string;
  currentEtab: FicheDetailleeEtablissement;
  theme: SahelianThemeConfig;
  onShowToast: (msg: string) => void;
}

export const EtablissementGestionFinanciere: React.FC<EtablissementGestionFinanciereProps> = ({
  etablissementId,
  etablissementNom,
  currentEtab,
  theme,
  onShowToast
}) => {
  // Sélection onglet interne financier
  const [activeFinanceTab, setActiveFinanceTab] = useState<'FRAIS_INSCRIPTION' | 'SUBVENTIONS_ETAT' | 'SALAIRES_CONTRACTUELS' | 'GRAND_LIVRE_TRESOR'>('FRAIS_INSCRIPTION');

  // Données locales
  const donneesBase = GESTION_FINANCIERE_INITIALE[etablissementId] || {
    etablissementId,
    codeUEI: currentEtab.codeUEI,
    anneeScolaire: '2026-2027',
    compteTresorNumero: `TRESOR-${currentEtab.codeUEI}-001`,
    banqueOuAgenceTresor: `Paierie Départementale du Trésor (${currentEtab.localisation.departement})`,
    soldeInitialFCFA: 1200000,
    totalRecettesFraisInscriptionFCFA: 1800000,
    totalSubventionsEtatRecuesFCFA: 5000000,
    totalAppuisPartenairesFCFA: 800000,
    totalRecettesGlobalesFCFA: 8800000,
    totalSalairesContractuelsVersesFCFA: 3600000,
    totalDepensesFonctionnementFCFA: 1800000,
    totalDepensesMaintenanceCantineFCFA: 1400000,
    totalDepensesGlobalesFCFA: 6800000,
    soldeNetDisponibleFCFA: 2000000,
    tauxRecouvrementFraisPct: 91.5,
    fraisInscriptions: GESTION_FINANCIERE_INITIALE['STR-ETAB-EP-CHATEAU1'].fraisInscriptions,
    subventionsEtat: GESTION_FINANCIERE_INITIALE['STR-ETAB-EP-CHATEAU1'].subventionsEtat,
    salairesContractuels: GESTION_FINANCIERE_INITIALE['STR-ETAB-EP-CHATEAU1'].salairesContractuels
  };

  const [fraisList, setFraisList] = useState<FraisInscriptionItem[]>(donneesBase.fraisInscriptions);
  const [subventionsList, setSubventionsList] = useState<SubventionEtatItem[]>(donneesBase.subventionsEtat);
  const [salairesList, setSalairesList] = useState<SalairePersonnelContractuelItem[]>(donneesBase.salairesContractuels);

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatut, setFilterStatut] = useState('TOUS');

  // Modales
  const [showAddFraisModal, setShowAddFraisModal] = useState(false);
  const [showAddSubventionModal, setShowAddSubventionModal] = useState(false);
  const [showPayeModal, setShowPayeModal] = useState(false);

  // Formulaire nouveau frais
  const [newFraisForm, setNewFraisForm] = useState<Partial<FraisInscriptionItem>>({
    eleveNom: '',
    classeNom: currentEtab.classes[0]?.nom || 'CI A',
    ine: `NIM-2026-${Date.now().toString().slice(-4)}`,
    montantTotalDuFCFA: 5000,
    montantPayeFCFA: 5000,
    statutPaiement: 'PAYE_TOTAL',
    modeReglement: 'ESPECES_CAISSE',
    caissierNom: 'Trésorier COGES'
  });

  // Formulaire nouvelle subvention
  const [newSubventionForm, setNewSubventionForm] = useState<Partial<SubventionEtatItem>>({
    intituleSubvention: 'Dotation Trimestrielle Établissement',
    programmeLolf: 'PROG_021_ENSEIGNEMENT_BASE',
    tranche: 'TRANCHE_3',
    montantAlloueFCFA: 2500000,
    montantDecaisseFCFA: 2500000,
    affectationDepense: 'FONCTIONNEMENT_ECOLE',
    numeroBordereauEngagement: `BE-2026-TRES-${Date.now().toString().slice(-4)}`
  });

  // Formulaire nouveau salaire
  const [newSalaireForm, setNewSalaireForm] = useState<Partial<SalairePersonnelContractuelItem>>({
    matriculeContractuel: `CTR-2026-${Date.now().toString().slice(-3)}`,
    nomPrenom: '',
    corps: 'INSTITUTEUR_CONTRACTUEL',
    posteOccupe: 'Maître Contractuel Adjoint',
    classeAssignee: currentEtab.classes[0]?.nom || 'CP Section 1',
    moisConcerne: 'Octobre 2026',
    salaireBaseFCFA: 140000,
    primeEloignementFCFA: 15000,
    primeZoneInsecuriteFCFA: 0,
    retenuesCnssIutsFCFA: 14500,
    statutPaiement: 'PAYE_VIREMENT_TRESOR',
    observations: 'Paiement mensuel ordonnancé sur fonds délégués État.'
  });

  // Calculs financiers consolidés en temps réel
  const statsFinancieres = useMemo(() => {
    const totalFraisPercus = fraisList.reduce((acc, f) => acc + f.montantPayeFCFA, 0);
    const totalFraisExoneres = fraisList.filter(f => f.statutPaiement === 'EXONERE_LEGAL').length;
    const totalSubventionsDecaissees = subventionsList.reduce((acc, s) => acc + s.montantDecaisseFCFA, 0);
    const totalSalairesPayes = salairesList.reduce((acc, s) => acc + s.salaireNetPayeFCFA, 0);

    const soldeTheorique = donneesBase.soldeInitialFCFA + totalFraisPercus + totalSubventionsDecaissees - totalSalairesPayes;

    return {
      totalFraisPercus,
      totalFraisExoneres,
      totalSubventionsDecaissees,
      totalSalairesPayes,
      soldeTheorique,
      nbContractuelsPayes: salairesList.filter(s => s.statutPaiement === 'PAYE_VIREMENT_TRESOR').length,
      nbEnAttenteMandat: salairesList.filter(s => s.statutPaiement !== 'PAYE_VIREMENT_TRESOR').length
    };
  }, [fraisList, subventionsList, salairesList, donneesBase.soldeInitialFCFA]);

  // Enregistrement d'un paiement de frais
  const handleSaveFrais = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFraisForm.eleveNom?.trim()) return;

    const montantTotal = Number(newFraisForm.montantTotalDuFCFA) || 5000;
    const montantPaye = newFraisForm.statutPaiement === 'EXONERE_LEGAL' ? 0 : (Number(newFraisForm.montantPayeFCFA) || 0);
    const reste = Math.max(montantTotal - montantPaye, 0);

    const recuNumber = newFraisForm.statutPaiement === 'EXONERE_LEGAL' 
      ? `EX-LEG-${Date.now().toString().slice(-4)}`
      : `RC-2026-${Date.now().toString().slice(-4)}`;

    const nouveau: FraisInscriptionItem = {
      id: `FRAIS-${Date.now()}`,
      eleveId: `EL-${Date.now().toString().slice(-4)}`,
      eleveNom: newFraisForm.eleveNom.trim(),
      classeNom: newFraisForm.classeNom || 'CI A',
      ine: newFraisForm.ine || `NIM-2026-${Date.now().toString().slice(-4)}`,
      montantTotalDuFCFA: montantTotal,
      montantPayeFCFA: montantPaye,
      resteAPayerFCFA: reste,
      statutPaiement: newFraisForm.statutPaiement || 'PAYE_TOTAL',
      motifExoneration: newFraisForm.motifExoneration,
      datePaiement: new Date().toISOString().split('T')[0],
      numeroRecu: recuNumber,
      modeReglement: newFraisForm.modeReglement || 'ESPECES_CAISSE',
      caissierMatricule: 'TRES-COGES-01',
      caissierNom: newFraisForm.caissierNom || 'Trésorier COGES'
    };

    setFraisList(prev => [nouveau, ...prev]);
    setShowAddFraisModal(false);
    onShowToast(`Encaissement enregistré : Reçu ${recuNumber} pour ${nouveau.eleveNom}`);
  };

  // Enregistrement d'une subvention
  const handleSaveSubvention = (e: React.FormEvent) => {
    e.preventDefault();
    const montantAlloue = Number(newSubventionForm.montantAlloueFCFA) || 1000000;
    const montantDecaisse = Number(newSubventionForm.montantDecaisseFCFA) || montantAlloue;

    const nouvelleSub: SubventionEtatItem = {
      id: `SUB-${Date.now()}`,
      programmeLolf: newSubventionForm.programmeLolf || 'PROG_021_ENSEIGNEMENT_BASE',
      intituleSubvention: newSubventionForm.intituleSubvention || 'Dotation Étatique',
      exerciceBudgetaire: 2026,
      tranche: newSubventionForm.tranche || 'TRANCHE_3',
      montantAlloueFCFA: montantAlloue,
      montantDecaisseFCFA: montantDecaisse,
      soldeRestantFCFA: Math.max(montantAlloue - montantDecaisse, 0),
      dateOrdonnancement: new Date().toISOString().split('T')[0],
      dateDecaissementTresor: new Date().toISOString().split('T')[0],
      numeroBordereauEngagement: newSubventionForm.numeroBordereauEngagement || `BE-2026-${Date.now().toString().slice(-4)}`,
      compteTresorCredite: donneesBase.compteTresorNumero,
      statut: 'DECAISSE_TRESOR',
      affectationDepense: newSubventionForm.affectationDepense || 'FONCTIONNEMENT_ECOLE'
    };

    setSubventionsList(prev => [nouvelleSub, ...prev]);
    setShowAddSubventionModal(false);
    onShowToast(`Subvention de ${montantDecaisse.toLocaleString()} F CFA enregistrée au compte Trésor.`);
  };

  // Enregistrement d'un salaire contractuel
  const handleSaveSalaire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSalaireForm.nomPrenom?.trim()) return;

    const base = Number(newSalaireForm.salaireBaseFCFA) || 140000;
    const primeEloignement = Number(newSalaireForm.primeEloignementFCFA) || 0;
    const primeRisque = Number(newSalaireForm.primeZoneInsecuriteFCFA) || 0;
    const retenues = Number(newSalaireForm.retenuesCnssIutsFCFA) || 14000;
    const net = base + primeEloignement + primeRisque - retenues;

    const nouveauSalaire: SalairePersonnelContractuelItem = {
      id: `SAL-${Date.now()}`,
      matriculeContractuel: newSalaireForm.matriculeContractuel || `CTR-${Date.now().toString().slice(-4)}`,
      nomPrenom: newSalaireForm.nomPrenom.trim(),
      corps: newSalaireForm.corps || 'INSTITUTEUR_CONTRACTUEL',
      diplome: 'CEAP Normalisé / Baccalauréat',
      posteOccupe: newSalaireForm.posteOccupe || 'Maître de Classe',
      classeAssignee: newSalaireForm.classeAssignee || 'CP 1',
      moisConcerne: newSalaireForm.moisConcerne || 'Octobre 2026',
      salaireBaseFCFA: base,
      primeEloignementFCFA: primeEloignement,
      primeZoneInsecuriteFCFA: primeRisque,
      retenuesCnssIutsFCFA: retenues,
      salaireNetPayeFCFA: net,
      statutPaiement: newSalaireForm.statutPaiement || 'PAYE_VIREMENT_TRESOR',
      datePaiementEffectif: new Date().toISOString().split('T')[0],
      referenceVirementBancaireOuTresor: `VIR-TRES-2026-${Date.now().toString().slice(-4)}`,
      numeroBordereauPaie: `BORD-PAIE-${Date.now().toString().slice(-4)}`,
      observations: newSalaireForm.observations || 'Paiement régulier Trésor.'
    };

    setSalairesList(prev => [nouveauSalaire, ...prev]);
    setShowPayeModal(false);
    onShowToast(`Salaire de ${nouveauSalaire.nomPrenom} ordonnancé (${net.toLocaleString()} F CFA net).`);
  };

  // Export PDF Officiel du Bordereau Financier Récapitulatif
  const handleExportGrandLivrePdf = () => {
    try {
      const title = `BORDEREAU FINANCIER & RÉCAPITULATIF BUDGÉTAIRE OFFICIEL`;
      const subtitle = `Établissement: ${currentEtab.nom} (${currentEtab.codeUEI}) - Compte Trésor: ${donneesBase.compteTresorNumero}`;

      const columns = [
        { header: 'RUBRIQUE FINANCIÈRE', key: 'rubrique', width: 3.2 },
        { header: 'RÉFÉRENCE COMPTABLE', key: 'ref', width: 2.2 },
        { header: 'RECETTES (FCFA)', key: 'recettes', width: 2.0, align: 'right' as const },
        { header: 'DÉPENSES (FCFA)', key: 'depenses', width: 2.0, align: 'right' as const },
        { header: 'STATUT TRÉSOR', key: 'statut', width: 2.0, align: 'center' as const }
      ];

      const data = [
        { rubrique: 'Frais Inscription des Élèves (Recouvrement)', ref: `${fraisList.length} reçus émis`, recettes: statsFinancieres.totalFraisPercus.toLocaleString('fr-FR'), depenses: '-', statut: 'ENCAISSÉ' },
        { rubrique: 'Subventions de l\'État (Programme 021 LOLF)', ref: 'Bordereaux d\'engagement MEN', recettes: statsFinancieres.totalSubventionsDecaissees.toLocaleString('fr-FR'), depenses: '-', statut: 'DÉCAISSÉ TRESOR' },
        { rubrique: 'Salaires du Personnel Contractuel & Appui', ref: `${salairesList.length} fiches mensuelles`, recettes: '-', depenses: statsFinancieres.totalSalairesPayes.toLocaleString('fr-FR'), statut: 'ORDONNANCÉ' },
        { rubrique: 'Charges de Fonctionnement & Didactique', ref: 'Bons de caisse COGES', recettes: '-', depenses: donneesBase.totalDepensesFonctionnementFCFA.toLocaleString('fr-FR'), statut: 'PAYÉ' },
        { rubrique: 'Maintenance & Dotation Cantine Scolaire', ref: 'Factures acquittées', recettes: '-', depenses: donneesBase.totalDepensesMaintenanceCantineFCFA.toLocaleString('fr-FR'), statut: 'PAYÉ' }
      ];

      const metrics = [
        { label: 'Total Recettes Encaissées', value: `${(statsFinancieres.totalFraisPercus + statsFinancieres.totalSubventionsDecaissees).toLocaleString()} F`, sublabel: 'Frais + Subventions État' },
        { label: 'Salaires Contractuels Versés', value: `${statsFinancieres.totalSalairesPayes.toLocaleString()} F`, sublabel: `${statsFinancieres.nbContractuelsPayes} agents payés` },
        { label: 'Élèves Exonérés Légaux', value: `${statsFinancieres.totalFraisExoneres} élèves`, sublabel: 'EDI / Boursiers / Orphelins' },
        { label: 'Solde Net Disponible', value: `${statsFinancieres.soldeTheorique.toLocaleString()} F`, sublabel: 'Compte Trésor Actif' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'DRFM / DIRECTION DES RESSOURCES FINANCIÈRES & DU MATÉRIEL',
        referenceCode: `BORD-FIN-TRES-${Date.now().toString().slice(-4)}`,
        legalBase: 'Loi Organique relative aux Lois de Finances (LOLF Prog 021) & Arrêté COGES',
        orientation: 'landscape',
        columns,
        data,
        metrics,
        themeColor: 'OCRE',
        includeSeal: true,
        signataireAutorite: 'Le Président COGES & Le Chef d\'Établissement',
        signataireTitre: 'Gestion Comptable et Financière Déconcentrée',
        filename: `Bordereau_Financier_${currentEtab.codeUEI}_2026.pdf`
      });

      onShowToast('Bordereau financier officiel exporté en PDF.');
    } catch (err) {
      console.error(err);
      onShowToast('Erreur lors de l\'export PDF du bordereau financier.');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Bandeau de Synthèse Financière & Trésor */}
      <div 
        className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-700" />
                Gestion Financière & Budgétaire Déconcentrée (LOLF Prog 021)
              </span>
              <span 
                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                style={{
                  backgroundColor: theme.colors.accentLight,
                  color: theme.colors.accentPrimary,
                  borderColor: theme.colors.accentPrimary + '40'
                }}
              >
                Compte Trésor : {donneesBase.compteTresorNumero}
              </span>
            </div>
            <h2 className={`text-xl font-black ${theme.colors.textPrimary} tracking-tight mt-1.5`}>
              Finances de l'Établissement : Frais, Subventions État & Salaires Contractuels
            </h2>
            <p className={`text-xs ${theme.colors.textSecondary} max-w-3xl mt-1`}>
              Suivi scrupuleux des frais d'inscription des apprenants, ordonnancement des dotations et subventions de l'État, 
              gestion de la paie mensuelle des enseignants contractuels et solde de trésorerie publique.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleExportGrandLivrePdf}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-emerald-700 hover:bg-emerald-800"
            >
              <FileDown className="w-4 h-4" />
              Exporter Bordereau Financier (PDF)
              <span className="inline-flex items-center h-2.5 w-3.5 rounded-xs overflow-hidden border border-white/40 ml-0.5">
                <span className="w-1/3 h-full bg-[#E05A10]" />
                <span className="w-1/3 h-full bg-white" />
                <span className="w-1/3 h-full bg-[#0D8738]" />
              </span>
            </button>
          </div>
        </div>

        {/* 4 Cartes Macro Financières */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
          {/* Carte 1 : Recettes Frais */}
          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Frais d'Inscription Perçus
              <Receipt className="w-3.5 h-3.5 text-emerald-600" />
            </span>
            <div className="text-xl font-black text-emerald-700">
              {statsFinancieres.totalFraisPercus.toLocaleString('fr-FR')} F
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>{fraisList.length} élèves inscrits</span>
              <span className="font-semibold text-blue-700">{statsFinancieres.totalFraisExoneres} exonérés (EDI)</span>
            </div>
          </div>

          {/* Carte 2 : Subventions État */}
          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Subventions de l'État (Prog 021)
              <Building className="w-3.5 h-3.5 text-blue-600" />
            </span>
            <div className="text-xl font-black text-blue-700">
              {statsFinancieres.totalSubventionsDecaissees.toLocaleString('fr-FR')} F
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>{subventionsList.length} dotations Trésor</span>
              <span className="font-bold text-emerald-700">100% Décaissées</span>
            </div>
          </div>

          {/* Carte 3 : Salaires Contractuels */}
          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Salaires Contractuels Versés
              <Users className="w-3.5 h-3.5 text-purple-600" />
            </span>
            <div className="text-xl font-black text-purple-700">
              {statsFinancieres.totalSalairesPayes.toLocaleString('fr-FR')} F
            </div>
            <div className="text-[10px] text-stone-500 flex justify-between">
              <span>{statsFinancieres.nbContractuelsPayes} payés</span>
              {statsFinancieres.nbEnAttenteMandat > 0 ? (
                <span className="font-bold text-amber-700">{statsFinancieres.nbEnAttenteMandat} en mandat</span>
              ) : (
                <span className="font-bold text-emerald-700">À jour</span>
              )}
            </div>
          </div>

          {/* Carte 4 : Solde Net Disponible */}
          <div className="p-4 rounded-xl border bg-stone-50/50 space-y-1" style={{ borderColor: theme.colors.borderColorHex }}>
            <span className="text-[11px] font-bold uppercase text-stone-500 flex items-center justify-between">
              Solde Net en Compte Trésor
              <Wallet className="w-3.5 h-3.5 text-amber-600" />
            </span>
            <div className="text-xl font-black text-amber-800">
              {statsFinancieres.soldeTheorique.toLocaleString('fr-FR')} F
            </div>
            <div className="text-[10px] text-stone-500">
              Disponible pour entretien & urgences didactiques
            </div>
          </div>
        </div>

        {/* Navigation Onglets Internes */}
        <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
          <button
            onClick={() => setActiveFinanceTab('FRAIS_INSCRIPTION')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeFinanceTab === 'FRAIS_INSCRIPTION'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeFinanceTab === 'FRAIS_INSCRIPTION' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeFinanceTab === 'FRAIS_INSCRIPTION' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeFinanceTab === 'FRAIS_INSCRIPTION' ? '#FFFFFF' : undefined
            }}
          >
            <Receipt className="w-3.5 h-3.5" />
            1. Frais d'Inscription & Exonérations Légales ({fraisList.length})
          </button>

          <button
            onClick={() => setActiveFinanceTab('SUBVENTIONS_ETAT')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeFinanceTab === 'SUBVENTIONS_ETAT'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeFinanceTab === 'SUBVENTIONS_ETAT' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeFinanceTab === 'SUBVENTIONS_ETAT' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeFinanceTab === 'SUBVENTIONS_ETAT' ? '#FFFFFF' : undefined
            }}
          >
            <Building className="w-3.5 h-3.5" />
            2. Subventions de l'État & Décaissements Trésor ({subventionsList.length})
          </button>

          <button
            onClick={() => setActiveFinanceTab('SALAIRES_CONTRACTUELS')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              activeFinanceTab === 'SALAIRES_CONTRACTUELS'
                ? 'text-white shadow-xs'
                : 'bg-white hover:bg-stone-50'
            }`}
            style={{
              backgroundColor: activeFinanceTab === 'SALAIRES_CONTRACTUELS' ? theme.colors.accentPrimary : 'transparent',
              borderColor: activeFinanceTab === 'SALAIRES_CONTRACTUELS' ? theme.colors.accentPrimary : theme.colors.borderColorHex,
              color: activeFinanceTab === 'SALAIRES_CONTRACTUELS' ? '#FFFFFF' : undefined
            }}
          >
            <Users className="w-3.5 h-3.5" />
            3. Paiement des Salaires du Personnel Contractuel ({salairesList.length})
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. CONTENU ONGLET 1 : FRAIS D'INSCRIPTION & EXONÉRATIONS                  */}
      {/* ========================================================================= */}
      {activeFinanceTab === 'FRAIS_INSCRIPTION' && (
        <div 
          className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-base ${theme.colors.textPrimary} flex items-center gap-2`}>
                <Receipt className="w-5 h-5 text-emerald-600" />
                Registre des Frais d'Inscription & Reçus Déclarés
              </h3>
              <p className={`text-xs ${theme.colors.textSecondary}`}>
                Montant unitaire réglementaire fixé par le COGES. Exemption intégrale obligatoire pour enfants déplacés EDI et boursiers.
              </p>
            </div>

            <button
              onClick={() => setShowAddFraisModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-emerald-700 hover:bg-emerald-800"
            >
              <PlusCircle className="w-4 h-4" />
              + Encaisser / Exonérer un Élève
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-stone-50 text-stone-700 uppercase font-mono text-[10px] border-y border-stone-200">
                <tr>
                  <th className="py-2.5 px-3">N° Reçu / Date</th>
                  <th className="py-2.5 px-3">Élève & INE</th>
                  <th className="py-2.5 px-3">Classe</th>
                  <th className="py-2.5 px-3 text-right">Montant Dû</th>
                  <th className="py-2.5 px-3 text-right">Montant Payé</th>
                  <th className="py-2.5 px-3 text-right">Reste</th>
                  <th className="py-2.5 px-3 text-center">Statut / Exonération</th>
                  <th className="py-2.5 px-3">Mode & Caissier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {fraisList.map(item => (
                  <tr key={item.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="font-mono font-bold text-stone-900">{item.numeroRecu}</div>
                      <span className="text-[10px] text-stone-500">{item.datePaiement}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-stone-900">{item.eleveNom}</div>
                      <span className="font-mono text-[10px] text-stone-500">{item.ine}</span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-stone-700">
                      {item.classeNom}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {item.montantTotalDuFCFA.toLocaleString('fr-FR')} F
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                      {item.montantPayeFCFA.toLocaleString('fr-FR')} F
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-rose-700">
                      {item.resteAPayerFCFA > 0 ? `${item.resteAPayerFCFA.toLocaleString('fr-FR')} F` : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.statutPaiement === 'PAYE_TOTAL' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                        item.statutPaiement === 'EXONERE_LEGAL' ? 'bg-blue-100 text-blue-900 border border-blue-300' :
                        'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}>
                        {item.statutPaiement === 'PAYE_TOTAL' ? '✓ Soldé' :
                         item.statutPaiement === 'EXONERE_LEGAL' ? `Exonéré (${item.motifExoneration || 'Légal'})` :
                         'Partiel'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-stone-600">
                      <div className="font-semibold">{item.modeReglement.replace('_', ' ')}</div>
                      <span className="text-[10px] text-stone-500">{item.caissierNom}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. CONTENU ONGLET 2 : SUBVENTIONS DE L'ÉTAT                              */}
      {/* ========================================================================= */}
      {activeFinanceTab === 'SUBVENTIONS_ETAT' && (
        <div 
          className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-base ${theme.colors.textPrimary} flex items-center gap-2`}>
                <Building className="w-5 h-5 text-blue-600" />
                Dotations & Subventions Ministérielles (LOLF Programme 021)
              </h3>
              <p className={`text-xs ${theme.colors.textSecondary}`}>
                Historique des allocations budgétaires et décaissements Trésor pour fonctionnement, cantine scolaire et didactique.
              </p>
            </div>

            <button
              onClick={() => setShowAddSubventionModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-blue-700 hover:bg-blue-800"
            >
              <PlusCircle className="w-4 h-4" />
              + Enregistrer Dotation État
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subventionsList.map(sub => (
              <div 
                key={sub.id} 
                className="p-4 rounded-xl border bg-stone-50/50 space-y-2.5"
                style={{ borderColor: theme.colors.borderColorHex }}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
                    {sub.tranche} · Exercice {sub.exerciceBudgetaire}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    ✓ Décaissée
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-stone-900">{sub.intituleSubvention}</h4>
                  <span className="font-mono text-[10px] text-stone-500">Bordereau : {sub.numeroBordereauEngagement}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-white border border-stone-200 text-xs flex justify-between items-baseline">
                  <span className="text-stone-600 font-semibold">Montant Décaissé :</span>
                  <span className="text-base font-black text-blue-700">{sub.montantDecaisseFCFA.toLocaleString('fr-FR')} F</span>
                </div>

                <div className="text-[11px] text-stone-600 space-y-0.5 pt-1 border-t border-stone-200">
                  <div>Affectation : <strong>{sub.affectationDepense.replace(/_/g, ' ')}</strong></div>
                  <div>Date Décaissement : {sub.dateDecaissementTresor || sub.dateOrdonnancement}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CONTENU ONGLET 3 : SALAIRES DU PERSONNEL CONTRACTUEL                   */}
      {/* ========================================================================= */}
      {activeFinanceTab === 'SALAIRES_CONTRACTUELS' && (
        <div 
          className="p-6 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-base ${theme.colors.textPrimary} flex items-center gap-2`}>
                <Users className="w-5 h-5 text-purple-600" />
                Paiement des Salaires du Personnel Contractuel & Communautaire
              </h3>
              <p className={`text-xs ${theme.colors.textSecondary}`}>
                États de paie mensuels, primes d'éloignement, retenues CNSS et avis de virement Trésor.
              </p>
            </div>

            <button
              onClick={() => setShowPayeModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all bg-purple-700 hover:bg-purple-800"
            >
              <PlusCircle className="w-4 h-4" />
              + Ordonnancer un Salaire
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-stone-50 text-stone-700 uppercase font-mono text-[10px] border-y border-stone-200">
                <tr>
                  <th className="py-2.5 px-3">Agent & Matricule</th>
                  <th className="py-2.5 px-3">Corps & Poste</th>
                  <th className="py-2.5 px-3">Mois</th>
                  <th className="py-2.5 px-3 text-right">Base</th>
                  <th className="py-2.5 px-3 text-right">Primes</th>
                  <th className="py-2.5 px-3 text-right">Retenues CNSS</th>
                  <th className="py-2.5 px-3 text-right">Net Payé</th>
                  <th className="py-2.5 px-3 text-center">Statut Virement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {salairesList.map(item => (
                  <tr key={item.id} className="hover:bg-purple-50/40 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-stone-900">{item.nomPrenom}</div>
                      <span className="font-mono text-[10px] text-stone-500">{item.matriculeContractuel}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-stone-700">{item.posteOccupe}</div>
                      <span className="text-[10px] text-stone-500">{item.classeAssignee}</span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-stone-700">
                      {item.moisConcerne}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {item.salaireBaseFCFA.toLocaleString('fr-FR')} F
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-700">
                      +{(item.primeEloignementFCFA + item.primeZoneInsecuriteFCFA).toLocaleString('fr-FR')} F
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-stone-500">
                      -{item.retenuesCnssIutsFCFA.toLocaleString('fr-FR')} F
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-purple-700">
                      {item.salaireNetPayeFCFA.toLocaleString('fr-FR')} F
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.statutPaiement === 'PAYE_VIREMENT_TRESOR' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                        'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}>
                        {item.statutPaiement === 'PAYE_VIREMENT_TRESOR' ? '✓ Virement Trésor Effectué' : 'Mandat en Cours'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MODALE : ENCAISSER / EXONÉRER UN ÉLÈVE                                 */}
      {/* ========================================================================= */}
      {showAddFraisModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Enregistrement Frais d'Inscription
                </h3>
              </div>
              <button onClick={() => setShowAddFraisModal(false)} className="p-1 rounded-lg hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFrais} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Nom Complet de l'Élève (*)</label>
                <input
                  type="text"
                  required
                  value={newFraisForm.eleveNom}
                  onChange={(e) => setNewFraisForm({ ...newFraisForm, eleveNom: e.target.value })}
                  placeholder="Ex: Adamou Mahamadou"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Classe</label>
                  <select
                    value={newFraisForm.classeNom}
                    onChange={(e) => setNewFraisForm({ ...newFraisForm, classeNom: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  >
                    {currentEtab.classes.map(c => (
                      <option key={c.id} value={c.nom}>{c.nom}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Statut Paiement</label>
                  <select
                    value={newFraisForm.statutPaiement}
                    onChange={(e) => setNewFraisForm({ ...newFraisForm, statutPaiement: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                  >
                    <option value="PAYE_TOTAL">Paiement Total (Soldé)</option>
                    <option value="PAYE_PARTIEL">Acompte Partiel</option>
                    <option value="EXONERE_LEGAL">Exonération Légale (0 FCFA)</option>
                  </select>
                </div>
              </div>

              {newFraisForm.statutPaiement === 'EXONERE_LEGAL' ? (
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Motif Légal d'Exonération</label>
                  <select
                    value={newFraisForm.motifExoneration}
                    onChange={(e) => setNewFraisForm({ ...newFraisForm, motifExoneration: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-blue-300 bg-blue-50 text-blue-900 font-bold"
                  >
                    <option value="DEPLACE_INTERNE_EDI">Enfant Déplacé Interne (EDI / Crise)</option>
                    <option value="BOURSIER_ETAT">Boursier Officiel de l'État</option>
                    <option value="ORPHELIN_PRIS_EN_CHARGE">Orphelin Pris en Charge</option>
                    <option value="INDIGENT_COMMUNAL">Indigent Attesté par la Mairie</option>
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-600 font-bold mb-1">Montant Payé (FCFA)</label>
                    <input
                      type="number"
                      value={newFraisForm.montantPayeFCFA}
                      onChange={(e) => setNewFraisForm({ ...newFraisForm, montantPayeFCFA: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono font-bold text-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-bold mb-1">Mode de Règlement</label>
                    <select
                      value={newFraisForm.modeReglement}
                      onChange={(e) => setNewFraisForm({ ...newFraisForm, modeReglement: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                    >
                      <option value="ESPECES_CAISSE">Espèces (Caisse COGES)</option>
                      <option value="MOBILE_MONEY">Mobile Money (Airtel/Al Izza)</option>
                      <option value="VIREMENT_TRESOR">Virement Compte Trésor</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddFraisModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-emerald-700 hover:bg-emerald-800"
                >
                  Enregistrer & Émettre Reçu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. MODALE : ENREGISTRER UNE SUBVENTION ÉTAT                               */}
      {/* ========================================================================= */}
      {showAddSubventionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-blue-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Enregistrer une Dotation / Subvention État
                </h3>
              </div>
              <button onClick={() => setShowAddSubventionModal(false)} className="p-1 rounded-lg hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubvention} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Intitulé de la Subvention (*)</label>
                <input
                  type="text"
                  required
                  value={newSubventionForm.intituleSubvention}
                  onChange={(e) => setNewSubventionForm({ ...newSubventionForm, intituleSubvention: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Tranche</label>
                  <select
                    value={newSubventionForm.tranche}
                    onChange={(e) => setNewSubventionForm({ ...newSubventionForm, tranche: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  >
                    <option value="TRANCHE_1">Tranche 1 (Rentrée)</option>
                    <option value="TRANCHE_2">Tranche 2 (Janvier)</option>
                    <option value="TRANCHE_3">Tranche 3 (Avril)</option>
                    <option value="SUBVENTION_SPECIALE_URGENCE">Dotation Spéciale</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Affectation</label>
                  <select
                    value={newSubventionForm.affectationDepense}
                    onChange={(e) => setNewSubventionForm({ ...newSubventionForm, affectationDepense: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  >
                    <option value="FONCTIONNEMENT_ECOLE">Fonctionnement Général</option>
                    <option value="CANTINE_SCOLAIRE">Cantine Scolaire</option>
                    <option value="FOURNITURES_DIDACTIQUES">Fournitures & Manuels</option>
                    <option value="ENTRETIEN_BATIMENTS">Entretien Bâtiments</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Montant Décaissé au Trésor (FCFA)</label>
                <input
                  type="number"
                  required
                  value={newSubventionForm.montantDecaisseFCFA}
                  onChange={(e) => setNewSubventionForm({ ...newSubventionForm, montantDecaisseFCFA: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-blue-300 bg-white font-mono font-bold text-blue-900 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddSubventionModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-blue-700 hover:bg-blue-800"
                >
                  Valider Décaissement Trésor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. MODALE : ORDONNANCER UN SALAIRE CONTRACTUEL                             */}
      {/* ========================================================================= */}
      {showPayeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Ordonnancer Paie Enseignant Contractuel
                </h3>
              </div>
              <button onClick={() => setShowPayeModal(false)} className="p-1 rounded-lg hover:bg-stone-100 text-stone-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSalaire} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Nom et Prénom de l'Enseignant (*)</label>
                <input
                  type="text"
                  required
                  value={newSalaireForm.nomPrenom}
                  onChange={(e) => setNewSalaireForm({ ...newSalaireForm, nomPrenom: e.target.value })}
                  placeholder="Ex: M. Moussa Harouna"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Mois de Paie</label>
                  <input
                    type="text"
                    value={newSalaireForm.moisConcerne}
                    onChange={(e) => setNewSalaireForm({ ...newSalaireForm, moisConcerne: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Corps / Statut</label>
                  <select
                    value={newSalaireForm.corps}
                    onChange={(e) => setNewSalaireForm({ ...newSalaireForm, corps: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  >
                    <option value="INSTITUTEUR_CONTRACTUEL">Instituteur Contractuel État</option>
                    <option value="PROFESSEUR_CONTRACTUEL_CEG">Professeur Contractuel CEG</option>
                    <option value="PERSONNEL_APPUI_COGES">Personnel Appui Communautaire</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-stone-600 font-bold mb-1">Salaire Base</label>
                  <input
                    type="number"
                    value={newSalaireForm.salaireBaseFCFA}
                    onChange={(e) => setNewSalaireForm({ ...newSalaireForm, salaireBaseFCFA: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-600 font-bold mb-1">Primes</label>
                  <input
                    type="number"
                    value={newSalaireForm.primeEloignementFCFA}
                    onChange={(e) => setNewSalaireForm({ ...newSalaireForm, primeEloignementFCFA: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-600 font-bold mb-1">CNSS / IUTS</label>
                  <input
                    type="number"
                    value={newSalaireForm.retenuesCnssIutsFCFA}
                    onChange={(e) => setNewSalaireForm({ ...newSalaireForm, retenuesCnssIutsFCFA: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-mono text-stone-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 flex justify-between items-center text-xs">
                <span className="font-bold text-purple-900">Net Estimé à Verser :</span>
                <span className="text-base font-black text-purple-900">
                  {((newSalaireForm.salaireBaseFCFA || 0) + (newSalaireForm.primeEloignementFCFA || 0) - (newSalaireForm.retenuesCnssIutsFCFA || 0)).toLocaleString('fr-FR')} F CFA
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPayeModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-purple-700 hover:bg-purple-800"
                >
                  Ordonnancer Virement Trésor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
