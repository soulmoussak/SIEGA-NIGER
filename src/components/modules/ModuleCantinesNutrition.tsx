import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Utensils,
  Wheat,
  Truck,
  Apple,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  Printer,
  FileDown,
  Building2,
  PlusCircle,
  Clock,
  Filter,
  Search,
  Users,
  ShieldCheck,
  Package,
  Activity,
  MapPin,
  TrendingUp,
  X,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  CantineEtablissement,
  StockAlimentaireItem,
  MenuScolaireJour,
  ConvoiLivraisonPAM,
  CANTINES_ETABLISSEMENTS_INITIAL,
  STOCKS_ALIMENTAIRES_INITIAL,
  MENU_HEBDOMADAIRE_SAHELIEN,
  CONVOIS_LOGISTIQUE_INITIAL
} from '../../data/cantinesNutritionData';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { CantinesDataService } from '../../services/cantinesDataService';
import { CamosCentralDbService } from '../../services/camosCentralDbService';

interface ModuleCantinesNutritionProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleCantinesNutrition: React.FC<ModuleCantinesNutritionProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Onglet actif
  const [activeTab, setActiveTab] = useState<
    'CARTOGRAPHIE' | 'GESTION_STOCKS' | 'EQUILIBRE_NUTRITION' | 'CIRCUITS_COURTS' | 'SIMULATEUR'
  >('CARTOGRAPHIE');

  // Données d'état connectées à la base centrale partagée
  const [cantines, setCantines] = useState<CantineEtablissement[]>(() =>
    CantinesDataService.getCantines()
  );
  const [stocks, setStocks] = useState<StockAlimentaireItem[]>(() =>
    CantinesDataService.getStocks()
  );
  const [convois, setConvois] = useState<ConvoiLivraisonPAM[]>(() =>
    CantinesDataService.getConvois()
  );
  const [selectedCantineId, setSelectedCantineId] = useState<string>(
    () => CantinesDataService.getCantines()[0]?.id || CANTINES_ETABLISSEMENTS_INITIAL[0].id
  );
  const isFirstMountRef = useRef(true);
  const suppressSaveRef = useRef(false);

  useEffect(() => {
    const unsub = CamosCentralDbService.subscribe((changedKey) => {
      if (!changedKey || changedKey.startsWith('sigea_cantines_')) {
        suppressSaveRef.current = true;
        setCantines(CantinesDataService.getCantines());
        setStocks(CantinesDataService.getStocks());
        setConvois(CantinesDataService.getConvois());
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (suppressSaveRef.current) {
      suppressSaveRef.current = false;
      return;
    }
    CantinesDataService.saveCantines(cantines);
    CantinesDataService.saveStocks(stocks);
    CantinesDataService.saveConvois(convois);
  }, [cantines, stocks, convois]);

  // Filtres
  const [regionFilter, setRegionFilter] = useState<string>('TOUTES');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modale Réception Stock
  const [isStockModalOpen, setIsStockModalOpen] = useState<boolean>(false);
  const [newStockForm, setNewStockForm] = useState({
    denree: 'MIL_LOCAL' as any,
    nomCommercial: 'Mil local sahélien 1er choix (Sacs 100 kg)',
    categorie: 'CEREALES' as any,
    quantiteKg: 1000,
    consommationJournaliereKg: 50,
    datePeremption: '2026-12-31',
    lotNumero: 'LOT-MIL-2026-N01',
    origineProduction: 'Coopérative Céréalière Locale'
  });

  // Paramètres Simulateur
  const [simJoursRestants, setSimJoursRestants] = useState<number>(45);
  const [simEffectifRationnaires, setSimEffectifRationnaires] = useState<number>(350);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronisation avec subModule de la Sidebar si fourni
  React.useEffect(() => {
    if (activeSubModule === 'cant_carto') setActiveTab('CARTOGRAPHIE');
    else if (activeSubModule === 'cant_stocks') setActiveTab('GESTION_STOCKS');
    else if (activeSubModule === 'cant_nutrition') setActiveTab('EQUILIBRE_NUTRITION');
    else if (activeSubModule === 'cant_convois') setActiveTab('CIRCUITS_COURTS');
    else if (activeSubModule === 'cant_simu') setActiveTab('SIMULATEUR');
  }, [activeSubModule]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Cantine actuellement sélectionnée
  const currentCantine = useMemo(() => {
    return cantines.find((c) => c.id === selectedCantineId) || cantines[0];
  }, [cantines, selectedCantineId]);

  // Stocks associés à la cantine courante
  const currentStocks = useMemo(() => {
    return stocks.filter((s) => s.cantineId === selectedCantineId);
  }, [stocks, selectedCantineId]);

  // Synthèse globale
  const globalStats = useMemo(() => {
    const totalRationnaires = cantines.reduce((acc, c) => acc + c.effectifRationnaires, 0);
    const totalFilles = cantines.reduce((acc, c) => acc + c.filles, 0);
    const cantinesCritiques = cantines.filter(
      (c) => c.statutFonctionnement === 'STOCK_CRITIQUE' || c.statutFonctionnement === 'RUPTURE_IMMINENTE'
    ).length;
    const stockTotalMilKg = stocks
      .filter((s) => s.denree === 'MIL_LOCAL')
      .reduce((acc, s) => acc + s.quantiteEnStockKg, 0);

    return {
      totalRationnaires,
      totalFilles,
      tauxFilles: totalRationnaires > 0 ? Math.round((totalFilles / totalRationnaires) * 100) : 0,
      cantinesCritiques,
      stockTotalMilKg
    };
  }, [cantines, stocks]);

  // Données graphiques
  const dataStocksParDenree = [
    { denree: 'Mil local', stockTonnes: 3.45, alerteTonnes: 2.0 },
    { denree: 'Niébé (Haricot)', stockTonnes: 1.67, alerteTonnes: 1.0 },
    { denree: 'Huile Vit. A', stockTonnes: 0.38, alerteTonnes: 0.1 },
    { denree: 'Farine CSB+', stockTonnes: 0.52, alerteTonnes: 0.15 },
    { denree: 'Sel iodé Bilma', stockTonnes: 0.11, alerteTonnes: 0.05 }
  ];

  const dataCaloriesMenu = MENU_HEBDOMADAIRE_SAHELIEN.map((m) => ({
    jour: m.jour,
    calories: m.apportCaloriqueKcal,
    cible: 750
  }));

  // Enregistrement d'une nouvelle livraison de vivres
  const handleAjouterStock = async (e: React.FormEvent) => {
    e.preventDefault();
    const nouvelArticle: StockAlimentaireItem = {
      id: `STK-${Date.now().toString().slice(-4)}`,
      cantineId: selectedCantineId,
      denree: newStockForm.denree,
      nomCommercial: newStockForm.nomCommercial,
      categorie: newStockForm.categorie,
      quantiteEnStockKg: Number(newStockForm.quantiteKg),
      seuilAlerteKg: Math.round(Number(newStockForm.quantiteKg) * 0.25),
      consommationJournaliereKg: Number(newStockForm.consommationJournaliereKg),
      datePeremptionDLC: newStockForm.datePeremption,
      lotNumero: newStockForm.lotNumero,
      origineProduction: newStockForm.origineProduction,
      etatConformite: 'CONFORME'
    };

    setStocks([nouvelArticle, ...stocks]);
    setIsStockModalOpen(false);

    // Mettre à jour l'autonomie de la cantine
    setCantines((prev) =>
      prev.map((c) =>
        c.id === selectedCantineId
          ? {
              ...c,
              statutFonctionnement: 'ACTIVE_PLEIN_REGIME',
              stockJoursRestants: c.stockJoursRestants + Math.round(nouvelArticle.quantiteEnStockKg / 50)
            }
          : c
      )
    );

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'RECEPTION_VIVRES_CANTINE',
      entite: 'CANTINES_NUTRITION',
      entiteId: currentCantine.id,
      donneesApres: JSON.stringify({
        cantine: currentCantine.etablissementNom,
        denree: nouvelArticle.nomCommercial,
        quantiteKg: nouvelArticle.quantiteEnStockKg
      })
    });

    showToast(`Réception de stock enregistrée avec succès pour ${currentCantine.etablissementNom}.`);
  };

  // Export PDF officiel
  const handleExportRapportCantinePdf = () => {
    try {
      const columns = [
        { header: 'DENRÉE', key: 'denree' },
        { header: 'CATÉGORIE', key: 'categorie' },
        { header: 'STOCK DISPONIBLE', key: 'stock' },
        { header: 'CONSO/JOUR', key: 'conso' },
        { header: 'DATE DLC', key: 'dlc' },
        { header: 'ORIGINE PRODUCTION', key: 'origine' },
        { header: 'CONFORMITÉ', key: 'conformite' }
      ];
      const data = currentStocks.map((s) => ({
        denree: s.nomCommercial,
        categorie: s.categorie,
        stock: `${s.quantiteEnStockKg} kg`,
        conso: `${s.consommationJournaliereKg} kg/j`,
        dlc: s.datePeremptionDLC,
        origine: s.origineProduction,
        conformite: s.etatConformite
      }));

      const metrics = [
        { label: 'Effectif Rationnaires', value: `${currentCantine.effectifRationnaires}`, sublabel: 'Élèves nourris' },
        { label: 'Part des Filles', value: `${currentCantine.filles} (${Math.round((currentCantine.filles / currentCantine.effectifRationnaires) * 100)}%)`, sublabel: 'Rétention filles' },
        { label: 'Autonomie en Vivres', value: `${currentCantine.stockJoursRestants} jours`, sublabel: 'Jusqu\'au réappro.' },
        { label: 'Circuit d\'Achat', value: currentCantine.modeApprovisionnement.replace(/_/g, ' '), sublabel: 'Source locale' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title: 'CARNET OFFICIEL DE GESTION DES CANTINES & NUTRITION SCOLAIRE',
        subtitle: `${currentCantine.etablissementNom} (${currentCantine.region} - ${currentCantine.commune})`,
        category: 'PROGRAMME NATIONAL D\'ALIMENTATION SCOLAIRE (MEN / DIES / PAM)',
        referenceCode: `CANTINE-MEN-PAM-2026-${Date.now().toString().slice(-4)}`,
        columns,
        data,
        metrics,
        filename: `Rapport_Cantine_${currentCantine.codeCantine}.pdf`
      });

      showToast('Bordereau officiel de gestion de cantine exporté au format PDF scellé.');
    } catch (e) {
      console.error(e);
      showToast('Erreur lors de la génération du document PDF.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl bg-amber-900 border border-amber-500 text-white text-sm font-medium animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* En-tête du Module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border bg-gradient-to-r from-amber-950/40 via-slate-900 to-emerald-950/30 border-amber-500/30 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Alimentation & Nutrition Scolaire
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Partenariat État du Niger • PAM / DIES
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
            <Utensils className="w-7 h-7 text-amber-400" />
            Nutrition Scolaire & Approvisionnement des Cantines
          </h1>
          <p className="text-slate-300 text-sm max-w-3xl mt-1">
            Suivi des stocks de vivres locaux (mil, niébé, huile fortifiée), apport calorique journalier (750 Kcal/enfant),
            achats directs aux coopératives sahéliennes et coordination des convois logistiques d'urgence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsStockModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-lg transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            Enregistrer Livraison Vivres
          </button>
          <button
            onClick={handleExportRapportCantinePdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 shadow transition-all"
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            PV Réception PDF
          </button>
        </div>
      </div>

      {/* Cartes KPI Synthétiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Rationnaires</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">{globalStats.totalRationnaires}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Dont <strong className="text-pink-300">{globalStats.totalFilles} filles</strong> ({globalStats.tauxFilles}%)
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Cantines en Tension</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 mt-2">{globalStats.cantinesCritiques}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Autonomie vivres inférieure à 10 jours
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Stock Mil Local (Magasins)</span>
            <Wheat className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">{(globalStats.stockTotalMilKg / 1000).toFixed(1)} t</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Céréales achetées 100% au Niger
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Convois PAM en Route</span>
            <Truck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 mt-2">{convois.filter((c) => c.statutConvoi === 'EN_ROUTE').length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Acheminement vers Diffa et Maradi
          </div>
        </div>
      </div>

      {/* Barre d'onglets interne */}
      <div className="flex flex-wrap border-b border-slate-700/80 gap-2 pb-1">
        <button
          onClick={() => setActiveTab('CARTOGRAPHIE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'CARTOGRAPHIE'
              ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Building2 className="w-4 h-4" />
          1. Cartographie & État des Cantines ({cantines.length})
        </button>

        <button
          onClick={() => setActiveTab('GESTION_STOCKS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'GESTION_STOCKS'
              ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Package className="w-4 h-4" />
          2. Gestion des Stocks de Vivres
        </button>

        <button
          onClick={() => setActiveTab('EQUILIBRE_NUTRITION')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'EQUILIBRE_NUTRITION'
              ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Apple className="w-4 h-4 text-emerald-400" />
          3. Équilibre Nutritionnel (Menu PAM 750 Kcal)
        </button>

        <button
          onClick={() => setActiveTab('CIRCUITS_COURTS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'CIRCUITS_COURTS'
              ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Truck className="w-4 h-4 text-cyan-400" />
          4. Circuits Courts & Convois PAM
        </button>

        <button
          onClick={() => setActiveTab('SIMULATEUR')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
            activeTab === 'SIMULATEUR'
              ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          5. Simulateur de Réapprovisionnement
        </button>
      </div>

      {/* CONTENU ONGLET 1 : CARTOGRAPHIE & ETAT DES CANTINES */}
      {activeTab === 'CARTOGRAPHIE' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border bg-slate-900/60 border-slate-700/60">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher cantine ou commune..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white w-64"
                />
              </div>

              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 border border-slate-700 text-white font-bold"
              >
                <option value="TOUTES">Toutes les Régions</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Maradi">Maradi</option>
                <option value="Diffa">Diffa</option>
                <option value="Tahoua">Tahoua</option>
              </select>
            </div>

            <div className="text-xs text-slate-400">
              Sélectionnez une cantine pour afficher ses stocks détaillés
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cantines
              .filter(
                (c) =>
                  (regionFilter === 'TOUTES' || c.region === regionFilter) &&
                  (c.etablissementNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    c.commune.toLowerCase().includes(searchTerm.toLowerCase()))
              )
              .map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedCantineId(c.id)}
                  className={`p-5 rounded-xl border cursor-pointer transition-all ${
                    selectedCantineId === c.id
                      ? 'bg-slate-800/90 border-amber-500 shadow-lg ring-1 ring-amber-500/50'
                      : 'bg-slate-900/60 border-slate-700/60 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400 font-bold">{c.codeCantine}</span>
                      <h4 className="text-sm font-bold text-white mt-0.5">{c.etablissementNom}</h4>
                      <div className="text-xs text-slate-400">
                        {c.commune} • Dép. {c.departement} ({c.region})
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        c.statutFonctionnement === 'ACTIVE_PLEIN_REGIME'
                          ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-900/60 text-rose-300 border border-rose-500/40 animate-pulse'
                      }`}
                    >
                      {c.statutFonctionnement === 'ACTIVE_PLEIN_REGIME' ? 'Plein Régime' : 'Stock Critique'}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded bg-slate-800/80 border border-slate-700/60">
                      <div className="text-slate-400 text-[10px]">Rationnaires</div>
                      <div className="font-bold text-white text-sm mt-0.5">{c.effectifRationnaires}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-800/80 border border-slate-700/60">
                      <div className="text-slate-400 text-[10px]">Part Filles</div>
                      <div className="font-bold text-pink-300 text-sm mt-0.5">{c.filles}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-800/80 border border-slate-700/60">
                      <div className="text-slate-400 text-[10px]">Autonomie</div>
                      <div
                        className={`font-black text-sm mt-0.5 ${
                          c.stockJoursRestants < 15 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {c.stockJoursRestants} jours
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800 pt-2.5">
                    <span>Source : <strong className="text-slate-300">{c.modeApprovisionnement.replace(/_/g, ' ')}</strong></span>
                    <span>Énergie : <strong className="text-slate-300">{c.sourceEnergie.replace(/_/g, ' ')}</strong></span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : GESTION DES STOCKS DE VIVRES */}
      {activeTab === 'GESTION_STOCKS' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border bg-slate-900/80 border-slate-700/80 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400">Établissement sélectionné :</span>
              <h3 className="text-base font-bold text-white">{currentCantine.etablissementNom}</h3>
              <p className="text-xs text-amber-400 mt-0.5 font-semibold">
                Autonomie actuelle : {currentCantine.stockJoursRestants} jours de rationnement garanti ({currentCantine.effectifRationnaires} enfants nourris)
              </p>
            </div>

            <button
              onClick={() => setIsStockModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              Réceptionner un Lot de Vivres
            </button>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 overflow-hidden shadow">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-300 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Désignation de la Denrée</th>
                    <th className="p-3">Catégorie</th>
                    <th className="p-3 text-right">Stock Disponible</th>
                    <th className="p-3 text-right">Conso. / Jour</th>
                    <th className="p-3 text-center">Date Limite (DLC)</th>
                    <th className="p-3">Origine Production</th>
                    <th className="p-3 text-center">Conformité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {currentStocks.map((stk) => (
                    <tr key={stk.id} className="hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-white">
                        {stk.nomCommercial}
                        <div className="text-[10px] font-mono text-slate-500">{stk.lotNumero}</div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                          {stk.categorie}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <span
                          className={`font-black text-sm ${
                            stk.quantiteEnStockKg <= stk.seuilAlerteKg ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {stk.quantiteEnStockKg} kg
                        </span>
                      </td>

                      <td className="p-3 text-right text-slate-300">
                        {stk.consommationJournaliereKg} kg/j
                      </td>

                      <td className="p-3 text-center font-mono text-slate-300">
                        {stk.datePeremptionDLC}
                      </td>

                      <td className="p-3 text-slate-300 text-[11px]">
                        {stk.origineProduction}
                      </td>

                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            stk.etatConformite === 'CONFORME'
                              ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40'
                              : 'bg-amber-900/60 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {stk.etatConformite}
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

      {/* CONTENU ONGLET 3 : EQUILIBRE NUTRITIONNEL */}
      {activeTab === 'EQUILIBRE_NUTRITION' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 flex items-start gap-3">
            <Apple className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-emerald-300">
                Norme Nutritionnelle Nationale des Cantines Sahéliennes (Objectif PAM : 750 Kcal / repas)
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Le menu est équilibré pour couvrir 40 % des besoins énergétiques journaliers de l'écolier en pleine croissance,
                avec un apport ciblé en fer hautement biodisponible, vitamine A fortifiée et protéines végétales (niébé).
              </p>
            </div>
          </div>

          {/* Grille du Menu Hebdomadaire */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {MENU_HEBDOMADAIRE_SAHELIEN.map((plat, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-700/80 bg-slate-900/60 flex flex-col justify-between"
              >
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-500/20 text-amber-300">
                    {plat.jour}
                  </span>
                  <h4 className="text-xs font-bold text-white mt-2 leading-snug">{plat.nomPlat}</h4>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                    {plat.ingredients.map((ing, i) => (
                      <div key={i} className="flex justify-between">
                        <span>• {ing.denree}</span>
                        <span className="font-mono text-slate-300">{ing.quantiteGrammes}g</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Énergie :</span>
                    <span className="font-black text-emerald-400">{plat.apportCaloriqueKcal} Kcal</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    P: {plat.proteinesGrammes}g | L: {plat.lipidesGrammes}g | G: {plat.glucidesGrammes}g
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Graphique Recharts Apport Calorique */}
          <div className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/60 shadow">
            <h3 className="text-sm font-bold text-white mb-1">
              Conformité Calorique Journalière par Rapport à la Norme PAM (750 Kcal)
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Garantie d'un repas équilibré réduisant les carences et favorisant la concentration scolaire
            </p>

            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataCaloriesMenu}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="jour" stroke="#94a3b8" />
                  <YAxis domain={[500, 900]} stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar dataKey="calories" name="Calories Servies (Kcal)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="cible" name="Norme PAM Cible (750 Kcal)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : CIRCUITS COURTS & CONVOIS */}
      {activeTab === 'CIRCUITS_COURTS' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border bg-slate-900/60 border-slate-700/60 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-cyan-400" />
                Suivi Logistique des Convois d'Approvisionnement PAM / DIES
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Surveillance des camions gros porteurs desservant les zones d'urgence et enclavées du Niger.
              </p>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-700">
              {convois.length} convois enregistrés
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {convois.map((cnv) => (
              <div
                key={cnv.id}
                className="p-5 rounded-xl border border-slate-700/80 bg-slate-900/70 shadow space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">{cnv.codeBordereau}</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{cnv.transporteur}</h4>
                    <div className="text-xs text-slate-400">
                      Véhicule : <span className="font-mono text-white">{cnv.immatriculationVehicule}</span> • Chauffeur : {cnv.chauffeurNom}
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      cnv.statutConvoi === 'LIVRE_CONFORME'
                        ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40'
                        : 'bg-cyan-900/60 text-cyan-300 border border-cyan-500/40 animate-pulse'
                    }`}
                  >
                    {cnv.statutConvoi.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-800/60 text-xs text-slate-300 space-y-1.5 border border-slate-700/60">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tonnage Transporté :</span>
                    <span className="font-black text-amber-400">{cnv.tonnageTotalTonnes} Tonnes de vivres</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Régions Desservies :</span>
                    <span className="font-semibold text-white">{cnv.regionsDesservies.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Arrivée Prévue :</span>
                    <span className="font-mono text-slate-300">{cnv.dateArriveePrevue}</span>
                  </div>
                </div>

                {cnv.escorteSecurite && (
                  <div className="p-2 rounded bg-cyan-950/40 border border-cyan-700/40 text-[11px] text-cyan-300 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Convoi sécurisé par détachement de protection des convois humanitaires.</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 5 : SIMULATEUR DE RÉAPPROVISIONNEMENT */}
      {activeTab === 'SIMULATEUR' && (
        <div className="p-6 rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-white dark:bg-slate-800 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              Simulateur Prévisionnel de Besoins en Vivres (Norme DIES / MEN)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Calculez instantanément les tonnages de mil, niébé et huile nécessaires pour alimenter votre effectif jusqu'à la fin de l'année scolaire.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Effectif de Rationnaires (Élèves)
                </label>
                <input
                  type="number"
                  value={simEffectifRationnaires}
                  onChange={(e) => setSimEffectifRationnaires(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nombre de Jours d'Alimentation Prévus
                </label>
                <input
                  type="number"
                  value={simJoursRestants}
                  onChange={(e) => setSimJoursRestants(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                />
              </div>
            </div>

            {/* Résultats du calcul */}
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-slate-900/60 border border-amber-200 dark:border-slate-700 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                Dotation Recommandée Calculée :
              </span>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Mil Local (150g / élève / jour) :</span>
                  <span className="font-black text-amber-700 dark:text-amber-400 text-sm">
                    {((simEffectifRationnaires * simJoursRestants * 0.15) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Niébé Sahélien (80g / élève / jour) :</span>
                  <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                    {((simEffectifRationnaires * simJoursRestants * 0.08) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Huile Végétale Fortifiée (20g / jour) :</span>
                  <span className="font-black text-cyan-700 dark:text-cyan-400 text-sm">
                    {(simEffectifRationnaires * simJoursRestants * 0.02).toFixed(0)} Litres
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Sel Iodé de Bilma (5g / jour) :</span>
                  <span className="font-black text-purple-700 dark:text-purple-400 text-sm">
                    {(simEffectifRationnaires * simJoursRestants * 0.005).toFixed(0)} kg
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALE : RECEPTION VIVRES */}
      {isStockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Enregistrement d'une Réception de Vivres</h3>
              </div>
              <button type="button" onClick={() => setIsStockModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAjouterStock} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Type de Denrée</label>
                <select
                  value={newStockForm.denree}
                  onChange={(e) => setNewStockForm({ ...newStockForm, denree: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                >
                  <option value="MIL_LOCAL">Mil Local Sahélien</option>
                  <option value="NIEBE">Niébé Blanc (Haricot)</option>
                  <option value="RIZ_LOCAL">Riz Local du Fleuve</option>
                  <option value="HUILE_FORTIFIEE_VITA">Huile Végétale Fortifiée Vitamine A</option>
                  <option value="SEL_IODE_BILMA">Sel Gemme Iodé de Bilma</option>
                  <option value="FARINE_CSB_PLUS">Supercéréale CSB+ (PAM)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Quantité Réceptionnée (kg)</label>
                  <input
                    type="number"
                    value={newStockForm.quantiteKg}
                    onChange={(e) => setNewStockForm({ ...newStockForm, quantiteKg: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Conso. Journalière Estimée (kg)</label>
                  <input
                    type="number"
                    value={newStockForm.consommationJournaliereKg}
                    onChange={(e) =>
                      setNewStockForm({ ...newStockForm, consommationJournaliereKg: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Numéro de Lot / Bordereau</label>
                  <input
                    type="text"
                    value={newStockForm.lotNumero}
                    onChange={(e) => setNewStockForm({ ...newStockForm, lotNumero: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Date Limite de Consommation (DLC)</label>
                  <input
                    type="date"
                    value={newStockForm.datePeremption}
                    onChange={(e) => setNewStockForm({ ...newStockForm, datePeremption: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Origine de Production / Fournisseur</label>
                <input
                  type="text"
                  value={newStockForm.origineProduction}
                  onChange={(e) => setNewStockForm({ ...newStockForm, origineProduction: e.target.value })}
                  placeholder="Ex: Coopérative Maraîchère de Kollo"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsStockModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg font-bold bg-amber-600 hover:bg-amber-700 text-white shadow cursor-pointer"
                >
                  Valider Réception
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
