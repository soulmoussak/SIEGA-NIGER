import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  CreditCard, 
  FileText, 
  Package, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  Download, 
  PlusCircle, 
  Building2,
  PieChart,
  Boxes,
  UtensilsCrossed,
  Printer,
  ShieldCheck,
  Search,
  Filter,
  X,
  Send,
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { FinancesPredictiveWaterfallD3 } from './finances/FinancesPredictiveWaterfallD3';

interface ModuleFinancesMaterielProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleFinancesMateriel: React.FC<ModuleFinancesMaterielProps> = ({ 
  currentUser,
  activeSubModule 
}) => {
  const [activeTab, setActiveTab] = useState<'BUDGET' | 'WATERFALL_PREDICTIF' | 'DEPENSES' | 'CANTINES' | 'STOCKS' | 'REDDITIONS'>('BUDGET');
  const [showEngagementModal, setShowEngagementModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Synchronisation avec sous-menu
  useEffect(() => {
    if (activeSubModule === 'fin_lolf') {
      setActiveTab('BUDGET');
    } else if (activeSubModule === 'fin_waterfall') {
      setActiveTab('WATERFALL_PREDICTIF');
    } else if (activeSubModule === 'fin_cantines') {
      setActiveTab('CANTINES');
    } else if (activeSubModule === 'fin_mandats') {
      setActiveTab('DEPENSES');
    }
  }, [activeSubModule]);

  const [budgetLines, setBudgetLines] = useState([
    { code: 'L-2101', libelle: 'Personnel Enseignant Contractuel (Subventions Communes)', alloue: 42500000000, engage: 31875000000, liquide: 31875000000, taux: '75.0%' },
    { code: 'L-2102', libelle: 'Manuels Scolaires & Kits Pédagogiques Nationaux', alloue: 8200000000, engage: 7100000000, liquide: 6400000000, taux: '86.5%' },
    { code: 'L-2201', libelle: 'Cantines Scolaires en Zones Vulnérables (Alimentation)', alloue: 5400000000, engage: 4200000000, liquide: 3950000000, taux: '77.7%' },
    { code: 'L-2301', libelle: 'Organisation des Examens Nationaux (CEP, BEPC, BAC)', alloue: 6800000000, engage: 6500000000, liquide: 6500000000, taux: '95.5%' },
    { code: 'L-2401', libelle: 'Réhabilitation des Écoles & Remplacement des Paillotes', alloue: 14500000000, engage: 9800000000, liquide: 7200000000, taux: '67.5%' }
  ]);

  const [recentExpenses, setRecentExpenses] = useState([
    { id: 'DEP-2026-081', objet: 'Acquisition de 25 000 livrets de mathématiques CM2', beneficiaire: 'Imprimerie Nationale du Niger', montant: 45000000, date: '2026-09-15', statut: 'ORDONNANCE', baseLegale: 'TJ-ARRETE-0116', ligne: 'L-2102' },
    { id: 'DEP-2026-082', objet: 'Dotation trimestrielle cantines primaires Tillabéri Nord', beneficiaire: 'Régie DREN Tillabéri', montant: 120000000, date: '2026-09-18', statut: 'PAYE', baseLegale: 'TJ-ARRETE-0116', ligne: 'L-2201' },
    { id: 'DEP-2026-083', objet: 'Fourniture de 1 200 tables-bancs CEG Niamey 4', beneficiaire: 'Menuiserie Moderne Niger', montant: 36000000, date: '2026-09-21', statut: 'EN_ENGAGEMENT', baseLegale: 'TJ-ARRETE-0116', ligne: 'L-2401' }
  ]);

  // Cantines et vivres PAM
  const [cantinesData, setCantinesData] = useState([
    { id: 'CANT-01', region: 'Tillabéri', departement: 'Filingué', etabs: 42, rationnaires: 6850, vivresDispoKg: 48200, autonomieJours: 45, partenaire: 'PAM / MEN Subvention', statut: 'APPROVISIONNE' },
    { id: 'CANT-02', region: 'Tahoua', departement: 'Madaoua', etabs: 38, rationnaires: 5900, vivresDispoKg: 39500, autonomieJours: 38, partenaire: 'PAM / Gouv Niger', statut: 'APPROVISIONNE' },
    { id: 'CANT-03', region: 'Maradi', departement: 'Guidan Roumdji', etabs: 51, rationnaires: 8400, vivresDispoKg: 28000, autonomieJours: 20, partenaire: 'PAM / Banque Mondiale', statut: 'REAPPRO_URGENT' },
    { id: 'CANT-04', region: 'Diffa', departement: 'Maine Soroa', etabs: 26, rationnaires: 4100, vivresDispoKg: 31200, autonomieJours: 42, partenaire: 'PAM / UNICEF', statut: 'APPROVISIONNE' }
  ]);

  const stockInventory = [
    { article: 'Manuels de Français CP (Édition MEN 2026)', stockCentral: 120000, distribue: 98000, restant: 22000, unite: 'Exemplaires' },
    { article: 'Kits Écoliers Primaire (Ardoises, Cahiers, Stylos)', stockCentral: 350000, distribue: 310000, restant: 40000, unite: 'Kits' },
    { article: 'Guides Pédagogiques pour Enseignants CI-CM2', stockCentral: 45000, distribue: 42000, restant: 3000, unite: 'Exemplaires' },
    { article: 'Tables-Bancs Métalliques Biplaces Normalisés', stockCentral: 18000, distribue: 15400, restant: 2600, unite: 'Unités' }
  ];

  const redditionsList = [
    { code: 'REDD-CGDES-01', etab: 'EP Château 1 Niamey', tresorier: 'Elhadj Salifou Mounkaila', montantRecu: 4500000, montantDepense: 4120000, solde: 380000, pvDate: '2026-09-10', statut: 'APPROUVE_DDEN' },
    { code: 'REDD-CGDES-02', etab: 'CEG Gamkalley', tresorier: 'Mme Balkissa Daouda', montantRecu: 8200000, montantDepense: 7900000, solde: 300000, pvDate: '2026-09-14', statut: 'APPROUVE_DDEN' }
  ];

  // État formulaire nouvel engagement
  const [formData, setFormData] = useState({
    ligneCode: 'L-2102',
    objet: '',
    beneficiaire: '',
    montant: 15000000,
    baseLegale: 'Arrêté n°0116/MEN/SG/DL (Direction DRFM)',
    typeDepense: 'FOURNITURES',
    modePaiement: 'VIREMENT_TRESOR'
  });

  const handleCreateEngagement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.objet || !formData.beneficiaire || formData.montant <= 0) return;

    const newId = `DEP-2026-${String(recentExpenses.length + 84).padStart(3, '0')}`;
    const newExpense = {
      id: newId,
      objet: formData.objet,
      beneficiaire: formData.beneficiaire,
      montant: Number(formData.montant),
      date: new Date().toISOString().split('T')[0],
      statut: 'EN_ENGAGEMENT',
      baseLegale: formData.baseLegale,
      ligne: formData.ligneCode
    };

    setRecentExpenses([newExpense, ...recentExpenses]);

    // Mettre à jour l'exécution budgétaire
    setBudgetLines(lines => lines.map(line => {
      if (line.code === formData.ligneCode) {
        const newEngage = line.engage + Number(formData.montant);
        const newTaux = ((newEngage / line.alloue) * 100).toFixed(1) + '%';
        return { ...line, engage: newEngage, taux: newTaux };
      }
      return line;
    }));

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'CREATION_ENGAGEMENT_BUDGETAIRE_DRFM',
      entite: 'FINANCE_ENGAGEMENT',
      entiteId: newId,
      baseLegaleConcernee: formData.baseLegale,
      donneesApres: JSON.stringify(newExpense),
      statut: 'SUCCES'
    });

    setShowEngagementModal(false);
    setSuccessToast(`Engagement budgétaire ${newId} créé avec succès (Montant: ${Number(formData.montant).toLocaleString()} FCFA).`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  const totalAlloue = budgetLines.reduce((acc, l) => acc + l.alloue, 0);
  const totalEngage = budgetLines.reduce((acc, l) => acc + l.engage, 0);
  const totalLiquide = budgetLines.reduce((acc, l) => acc + l.liquide, 0);
  const tauxEngagePct = totalAlloue > 0 ? ((totalEngage / totalAlloue) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-3">
      {/* Header Titre II.6 DRFM & Titre V.6 */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                Direction DRFM · Titre V.6
              </span>
              <span aria-hidden="true">·</span>
              <span>15 Documents Financiers &amp; Gestion du Matériel</span>
            </div>
            <h2
              className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Gestion Budgétaire, Dépenses Publiques &amp; Stocks de Matériels
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
              Suivi du Budget Programme de l&apos;État, prévisions en cascade des écarts fiscaux (D3), exécution des crédits délégués aux DREN/DDEN, inventaires des manuels scolaires et redditions de comptes décentralisées (CGDES/COGES).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowEngagementModal(true)}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Nouvel Engagement (FORM_DRFM_02)
            </button>
          </div>
        </div>

        {successToast && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Global Finance Stats */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Budget MEN Alloué 2026</span>
            <div className="text-lg font-black text-slate-900 dark:text-white mt-1 tabular-nums">
              {totalAlloue.toLocaleString('fr-FR')} FCFA
            </div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Crédits Engagés</span>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
              {totalEngage.toLocaleString('fr-FR')} FCFA ({tauxEngagePct}%)
            </div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Ordonnancé Trésor Public</span>
            <div className="text-lg font-black text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
              {totalLiquide.toLocaleString('fr-FR')} FCFA
            </div>
          </div>
        </div>
      </div>

      {/* Menu d'onglets compact et optimisé sans débordement */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setActiveTab('BUDGET')}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'BUDGET'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <PieChart className="w-3.5 h-3.5 shrink-0" />
          <span>Budget Programme LOLF</span>
        </button>

        <button
          onClick={() => setActiveTab('WATERFALL_PREDICTIF')}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'WATERFALL_PREDICTIF'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Cascade Prédictive &amp; Écarts (D3)</span>
        </button>

        <button
          onClick={() => setActiveTab('CANTINES')}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'CANTINES'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Cantines &amp; Vivres PAM</span>
        </button>

        <button
          onClick={() => setActiveTab('DEPENSES')}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'DEPENSES'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 shrink-0" />
          <span>Engagements &amp; Mandats</span>
        </button>

        <button
          onClick={() => setActiveTab('STOCKS')}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'STOCKS'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Boxes className="w-3.5 h-3.5 shrink-0" />
          <span>Stocks &amp; Dotations</span>
        </button>

        <button
          onClick={() => setActiveTab('REDDITIONS')}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'REDDITIONS'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>Redditions CGDES/COGES</span>
        </button>
      </div>

      {/* TAB 1: BUDGET PROGRAMME + APERÇU CASCADE D3 */}
      {activeTab === 'BUDGET' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Nomenclature Budgétaire &amp; Suivi des Dotations Sectorielles
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                  Répartition des crédits votés, engagements validés et liquidations effectives par ligne budgétaire LOLF.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('WATERFALL_PREDICTIF')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Analyse Cascade D3 Complète</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase font-semibold text-[10px] border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-2.5 px-3">Ligne</th>
                    <th className="py-2.5 px-3">Libellé de la Dotation</th>
                    <th className="py-2.5 px-3 text-right">Crédits Votés (FCFA)</th>
                    <th className="py-2.5 px-3 text-right">Engagés (FCFA)</th>
                    <th className="py-2.5 px-3 text-right">Liquidé (FCFA)</th>
                    <th className="py-2.5 px-3 text-center">Taux Consommation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {budgetLines.map(line => (
                    <tr key={line.code} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">{line.code}</td>
                      <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 font-semibold">{line.libelle}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">{line.alloue.toLocaleString('fr-FR')}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{line.engage.toLocaleString('fr-FR')}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-emerald-800 dark:text-emerald-400">{line.liquide.toLocaleString('fr-FR')}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{line.taux}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <FinancesPredictiveWaterfallD3
            currentUser={currentUser}
            budgetLines={budgetLines}
            recentExpenses={recentExpenses}
            compact
            onOpenFullView={() => setActiveTab('WATERFALL_PREDICTIF')}
          />
        </div>
      )}

      {/* TAB 1B: CASCADE PREDICTIVE D3 COMPLETE */}
      {activeTab === 'WATERFALL_PREDICTIF' && (
        <FinancesPredictiveWaterfallD3
          currentUser={currentUser}
          budgetLines={budgetLines}
          recentExpenses={recentExpenses}
        />
      )}

      {/* TAB CANTINES: CANTINES SCOLAIRES & VIVRES PAM */}
      {activeTab === 'CANTINES' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-amber-600" />
                Dispositif National des Cantines Scolaires &amp; Stocks Vivres PAM
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                Suivi des rations alimentaires journalières, des dotations en céréales et légumineuses, et de la prévention des ruptures en zones de vulnérabilité.
              </p>
            </div>
            <button
              onClick={() => {
                setFormData(f => ({ ...f, ligneCode: 'L-2201', objet: 'Réapprovisionnement d\'urgence vivres cantines départementales', typeDepense: 'ALIMENTATION' }));
                setShowEngagementModal(true);
              }}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Réapprovisionner Vivres (L-2201)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
              <span className="text-amber-800 font-semibold block">Élèves Rationnaires</span>
              <div className="text-lg font-black text-amber-900 mt-1 tabular-nums">25 250 Élèves</div>
              <span className="text-[11px] text-amber-700">157 Cantines Ouvertes</span>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
              <span className="text-emerald-800 font-semibold block">Stocks Vivres en Magasin</span>
              <div className="text-lg font-black text-emerald-900 mt-1 tabular-nums">146.9 Tonnes</div>
              <span className="text-[11px] text-emerald-700">Riz, Niébé, Huile, Sel</span>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-blue-800 font-semibold block">Autonomie Moyenne</span>
              <div className="text-lg font-black text-blue-900 mt-1 tabular-nums">36.2 Jours</div>
              <span className="text-[11px] text-blue-700">Objectif min : 30 jours</span>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <span className="text-purple-800 font-semibold block">Partenariat PAM / ÉTAT</span>
              <div className="text-lg font-black text-purple-900 mt-1 tabular-nums">100% Couvert</div>
              <span className="text-[11px] text-purple-700">Régions Prioritaires</span>
            </div>
          </div>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Région</th>
                  <th className="py-2.5 px-3">Département</th>
                  <th className="py-2.5 px-3 text-center">Établissements</th>
                  <th className="py-2.5 px-3 text-right">Rationnaires</th>
                  <th className="py-2.5 px-3 text-right">Vivres Dispo (Kg)</th>
                  <th className="py-2.5 px-3 text-center">Autonomie</th>
                  <th className="py-2.5 px-3">Partenaire</th>
                  <th className="py-2.5 px-3 text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {cantinesData.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{c.region}</td>
                    <td className="py-2.5 px-3 text-slate-700">{c.departement}</td>
                    <td className="py-2.5 px-3 text-center font-semibold">{c.etabs}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{c.rationnaires.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-800">{c.vivresDispoKg.toLocaleString()} kg</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        c.autonomieJours < 25 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {c.autonomieJours} jours
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 text-[11px]">{c.partenaire}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.statut === 'REAPPRO_URGENT' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {c.statut === 'REAPPRO_URGENT' ? 'Réappro Urgente' : 'Approvisionné'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DEPENSES */}
      {activeTab === 'DEPENSES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Journal des Engagements et Mandats Financiers
          </h3>

          <div className="space-y-3">
            {recentExpenses.map(exp => (
              <div key={exp.id} className="p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{exp.id}</span>
                    <span className="font-bold text-slate-800">{exp.objet}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Bénéficiaire : <strong>{exp.beneficiaire}</strong> · Date : {exp.date} · Base : {exp.baseLegale}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-900 tabular-nums">{exp.montant.toLocaleString()} FCFA</div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                      {exp.statut}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STOCKS & MATERIEL */}
      {activeTab === 'STOCKS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Inventaire Centralisé des Manuels & Équipements Pédagogiques (Titre V.6 N° 10)
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Désignation de l'Article</th>
                  <th className="py-2.5 px-3 text-right">Stock Initial Magasin</th>
                  <th className="py-2.5 px-3 text-right">Distribué aux Écoles</th>
                  <th className="py-2.5 px-3 text-right">Disponible Magasin</th>
                  <th className="py-2.5 px-3 text-center">Unité</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {stockInventory.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{item.article}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{item.stockCentral.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">{item.distribue.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-emerald-800">{item.restant.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-center text-slate-500">{item.unite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: REDDITIONS CGDES / COGES */}
      {activeTab === 'REDDITIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Reddition de Comptes des Comités de Gestion Décentralisée (Titre V.6 N° 7)
          </h3>

          <div className="space-y-3">
            {redditionsList.map(r => (
              <div key={r.code} className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">{r.code}</span>
                    <span className="font-bold text-slate-900">{r.etab}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    Trésorier : {r.tresorier} · PV d'approbation : {r.pvDate}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Dotation: {r.montantRecu.toLocaleString()} F</div>
                    <div className="text-xs font-bold text-slate-900">Dépensé: {r.montantDepense.toLocaleString()} F</div>
                    <div className="text-[11px] font-mono text-emerald-700">Solde caisse: {r.solde.toLocaleString()} F</div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded">
                    {r.statut}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL : NOUVEL ENGAGEMENT BUDGETAIRE (FORM_DRFM_02) */}
      {showEngagementModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-sm font-bold">Nouvel Engagement Budgétaire</h3>
                  <p className="text-[11px] text-emerald-200 font-mono">FORM_DRFM_02 · Direction DRFM</p>
                </div>
              </div>
              <button
                onClick={() => setShowEngagementModal(false)}
                className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEngagement} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Ligne Budgétaire Imputation (LOLF Prog 021) *</label>
                <select
                  value={formData.ligneCode}
                  onChange={e => setFormData({ ...formData, ligneCode: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {budgetLines.map(l => (
                    <option key={l.code} value={l.code}>
                      {l.code} - {l.libelle} (Dispo: {(l.alloue - l.engage).toLocaleString()} F)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Montant de l'Engagement (FCFA) *</label>
                  <input
                    type="number"
                    min="1000"
                    step="50000"
                    value={formData.montant}
                    onChange={e => setFormData({ ...formData, montant: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Mode de Paiement Trésor *</label>
                  <select
                    value={formData.modePaiement}
                    onChange={e => setFormData({ ...formData, modePaiement: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="VIREMENT_TRESOR">Virement Direct Trésor Public (BCEAO)</option>
                    <option value="REGIE_AVANCE">Régie d'Avance Déconcentrée DREN</option>
                    <option value="BON_CAISSE">Bon de Caisse Normalisé</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Bénéficiaire / Prestataire Agréé *</label>
                <input
                  type="text"
                  placeholder="Ex: Imprimerie Nationale, Régie DREN Maradi, Entreprise XYZ"
                  value={formData.beneficiaire}
                  onChange={e => setFormData({ ...formData, beneficiaire: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Objet de la Dépense / Description *</label>
                <textarea
                  rows={3}
                  placeholder="Justification technique de la dépense, conformité aux ratios ministériels..."
                  value={formData.objet}
                  onChange={e => setFormData({ ...formData, objet: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Base légale appliquée : <strong>{formData.baseLegale}</strong> (Visa contrôleur financier requis).</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEngagementModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Valider et Imputer l'Engagement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
