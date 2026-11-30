import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Download,
  Printer,
  Search,
  Filter,
  Layers,
  Building2,
  DollarSign,
  Users,
  HardHat,
  ArrowRight,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Eye,
  Check,
  X,
  FileText,
  BadgeAlert,
  Activity,
  SlidersHorizontal,
  Lock,
  Stamp,
  HelpCircle,
  TrendingDown,
  TrendingUp,
  Scale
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
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';
import {
  CoherenceAnalysisService,
  AnomalieCoherence,
  RapportScanCoherence,
  ModuleSourceCoherence,
  ActionCorrectionSuggestion
} from '../../../services/coherenceAnalysisService';
import { MinisterialPdfSecurityService } from '../../../services/ministerialPdfSecurityService';

interface AnalyseCoherenceDashboardProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: string) => void;
}

export const AnalyseCoherenceDashboard: React.FC<AnalyseCoherenceDashboardProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [scanReport, setScanReport] = useState<RapportScanCoherence>(() =>
    CoherenceAnalysisService.runFullCoherenceScan()
  );

  const [isScanning, setIsScanning] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtres
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [filterCriticite, setFilterCriticite] = useState<string>('TOUTES');
  const [filterModule, setFilterModule] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('ACTIVES'); // ACTIVES, RESOLUES, TOUTES
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal d'action corrective
  const [selectedAnomalyForAction, setSelectedAnomalyForAction] = useState<AnomalieCoherence | null>(null);
  const [selectedActionToApply, setSelectedActionToApply] = useState<ActionCorrectionSuggestion | null>(null);
  const [actionCommentaire, setActionCommentaire] = useState<string>('');
  const [isApplyingAction, setIsApplyingAction] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Déclencheur du scan automatique
  const handleTriggerScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const rep = CoherenceAnalysisService.runFullCoherenceScan();
      setScanReport(rep);
      setIsScanning(false);
      showToast('Scan automatique achevé : réconciliation triangulaire des 3 modules effectuée avec succès !');
    }, 600);
  };

  // Application de la correction
  const handleConfirmActionCorrection = async () => {
    if (!selectedAnomalyForAction || !selectedActionToApply) return;
    try {
      setIsApplyingAction(true);
      await CoherenceAnalysisService.applyCorrectionAction(
        selectedAnomalyForAction.id,
        selectedActionToApply.id,
        currentUser,
        actionCommentaire
      );

      // Rafraîchir rapport
      const rep = CoherenceAnalysisService.runFullCoherenceScan();
      setScanReport(rep);

      showToast(`✓ Action appliquée : "${selectedActionToApply.libelle}". Écart régularisé et scellé au WORM.`);
      setSelectedAnomalyForAction(null);
      setSelectedActionToApply(null);
      setActionCommentaire('');
    } catch (err: any) {
      showToast(`Erreur : ${err?.message || 'Échec de l\'application'}`);
    } finally {
      setIsApplyingAction(false);
    }
  };

  // Filtrage des anomalies
  const filteredAnomalies = useMemo(() => {
    return scanReport.anomalies.filter(a => {
      if (filterRegion !== 'TOUTES' && a.region !== filterRegion) return false;
      if (filterCriticite !== 'TOUTES' && a.niveauCriticite !== filterCriticite) return false;
      if (filterModule !== 'TOUS') {
        if (!a.modulesImpliques.includes(filterModule as ModuleSourceCoherence)) return false;
      }
      if (filterStatut === 'ACTIVES' && a.statut === 'RESOLU_AUTOMATIQUEMENT') return false;
      if (filterStatut === 'RESOLUES' && a.statut !== 'RESOLU_AUTOMATIQUEMENT') return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          a.titre.toLowerCase().includes(q) ||
          a.etablissementNom.toLowerCase().includes(q) ||
          a.codeUAI.toLowerCase().includes(q) ||
          a.diagnosticExplicatif.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scanReport.anomalies, filterRegion, filterCriticite, filterModule, filterStatut, searchQuery]);

  // Données pour le Graphique 1 : Écarts par paire de modules
  const chartDataPaires = useMemo(() => [
    { name: 'Finances ↔ Infra', ecarts: scanReport.anomaliesParPaire.financesInfra, fill: '#E05206' },
    { name: 'Infra ↔ Staff', ecarts: scanReport.anomaliesParPaire.infraStaff, fill: '#2563EB' },
    { name: 'Staff ↔ Finances', ecarts: scanReport.anomaliesParPaire.staffFinances, fill: '#7C3AED' },
    { name: 'Tri-Modulaire (3)', ecarts: scanReport.anomaliesParPaire.triModulaire, fill: '#DC2626' }
  ], [scanReport]);

  // Données pour le Graphique 2 : Écarts par région
  const chartDataRegions = useMemo(() => {
    const regions = ['Dosso', 'Maradi', 'Niamey', 'Tillabéri', 'Agadez', 'Zinder', 'Tahoua', 'Diffa'];
    return regions.map(reg => {
      const count = scanReport.anomalies.filter(a => a.region === reg && a.statut !== 'RESOLU_AUTOMATIQUEMENT').length;
      return { region: reg, ecarts: count };
    });
  }, [scanReport]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'ID Anomalie',
      'Titre Écart',
      'Établissement',
      'Code UAI',
      'Région',
      'Commune',
      'Criticité',
      'Modules Impliqués',
      'Delta Constaté',
      'Impact Estimé',
      'Statut',
      'Date Détection'
    ];

    const rows = filteredAnomalies.map(a => [
      a.id,
      `"${a.titre.replace(/"/g, '""')}"`,
      `"${a.etablissementNom}"`,
      a.codeUAI,
      a.region,
      a.commune,
      a.niveauCriticite,
      `"${a.modulesImpliques.join(' + ')}"`,
      `"${a.donneesComparees.delta} ${a.donneesComparees.unite}"`,
      `"${a.donneesComparees.impactFinancierOuPedagogique.replace(/"/g, '""')}"`,
      a.statut,
      a.dateDetection
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ANALYSE_COHERENCE_FINANCES_INFRA_STAFF_SIGEA_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Export CSV de l\'analyse de cohérence téléchargé avec succès !');
  };

  // Export PDF Officiel
  const handleExportPDF = async () => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: 'RAPPORT OFFICIEL D\'ANALYSE DE COHÉRENCE INTER-MODULAIRE',
      referenceActe: `AUD-COH-${new Date().getFullYear()}-PV-TRIANGULAIRE`,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: `${currentUser.role} · Inspection Générale des Services / DEP`,
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Ministère de l\'Éducation Nationale / Cellule d\'Audit Inter-applicatif',
      resumeContenu: `Rapport automatisé de réconciliation triangulaire entre les modules Finances et Matériel, Infrastructures et Staff Établissement. Score de cohérence national : ${scanReport.scoreGlobalCoherencePct}%. Total anomalies actives : ${scanReport.totalAnomaliesDetectees} (dont ${scanReport.totalAnomaliesCritiques} critiques). Recommandations et actions correctives consignées pour chaque structure auditée.`,
      donneesTableau: {
        colonnes: ['ID Écart', 'Établissement', 'Région', 'Modules', 'Criticité', 'Impact / Delta', 'Statut'],
        lignes: filteredAnomalies.map(a => [
          a.id,
          a.etablissementNom,
          a.region,
          a.modulesImpliques.map(m => m === 'FINANCES_MATERIEL' ? 'Finances' : m === 'INFRASTRUCTURES' ? 'Infra' : 'Staff').join('+'),
          a.niveauCriticite,
          `${a.donneesComparees.delta} ${a.donneesComparees.unite}`,
          a.statut === 'RESOLU_AUTOMATIQUEMENT' ? 'RÉSOLU' : 'ACTIF'
        ])
      }
    });

    showToast('Document PDF officiel de l\'analyse de cohérence généré et certifié !');
  };

  const getModuleBadge = (mod: ModuleSourceCoherence) => {
    switch (mod) {
      case 'FINANCES_MATERIEL':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
            <DollarSign className="w-3 h-3 text-amber-700" />
            Finances & Matériel
          </span>
        );
      case 'INFRASTRUCTURES':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
            <Building2 className="w-3 h-3 text-blue-700" />
            Infrastructures
          </span>
        );
      case 'STAFF_ETABLISSEMENT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
            <Users className="w-3 h-3 text-purple-700" />
            Staff Établissement
          </span>
        );
    }
  };

  const getCriticiteBadge = (crit: string) => {
    switch (crit) {
      case 'CRITIQUE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">
            <ShieldAlert className="w-3 h-3 text-rose-700" />
            CRITIQUE / BLOQUANT
          </span>
        );
      case 'MAJEURE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <AlertTriangle className="w-3 h-3 text-amber-700" />
            ÉCART MAJEUR
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-300">
            <HelpCircle className="w-3 h-3 text-slate-600" />
            AJUSTEMENT RECOMMANDÉ
          </span>
        );
    }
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
          <button type="button" onClick={() => setToastMessage(null)} className="text-emerald-700 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white px-2 py-1 text-sm cursor-pointer">✕</button>
        </div>
      )}

      {/* En-tête officiel du Tableau de Bord d'Analyse de Cohérence */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden relative">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-800 font-mono">
                RÉCONCILIATION TRIANGULAIRE INTER-MODULAIRE
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                FINANCES ↔ INFRASTRUCTURES ↔ STAFF
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800">
                AUDIT CONTINU WORM SHA-256
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Scale className="w-7 h-7 text-emerald-700" />
              Tableau de Bord « Analyse de Cohérence Inter-Modulaire »
            </h1>
            <p className="text-xs text-slate-600 mt-1.5 max-w-4xl leading-relaxed">
              Moteur d'audit automatique qui croise en temps réel les données budgétaires & matérielles (<strong>Finances</strong>), 
              l'état physique des locaux & chantiers (<strong>Infrastructures</strong>) et les effectifs d'enseignants affectés (<strong>Staff Établissement</strong>). 
              Détecte les classes sans maître, les sur-décaissements de chantiers, les anomalies de paie et suggère des actions de correction applicables immédiatement.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              onClick={handleTriggerScan}
              disabled={isScanning}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scan en cours...' : 'Lancer le Scan Automatique'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-xs flex items-center gap-2 cursor-pointer transition-all"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Exporter CSV</span>
            </button>

            <button
              onClick={handleExportPDF}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-black shadow-sm flex items-center gap-2 cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Générer PV d'Audit (PDF)</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés bandeau */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-semibold text-emerald-800 block">Score Global de Cohérence</span>
            <div className="text-2xl font-black text-emerald-900 mt-0.5">
              {scanReport.scoreGlobalCoherencePct}%
            </div>
            <span className="text-[10px] text-emerald-700">Sur {scanReport.totalPointsControle} règles triangulaires</span>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
            <span className="text-[11px] font-semibold text-rose-800 block">Écarts Critiques Bloquants</span>
            <div className="text-2xl font-black text-rose-900 mt-0.5">
              {scanReport.totalAnomaliesCritiques}
            </div>
            <span className="text-[10px] text-rose-700">Risque financier ou pédagogique</span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-semibold text-amber-800 block">Écarts Majeurs</span>
            <div className="text-2xl font-black text-amber-900 mt-0.5">
              {scanReport.totalAnomaliesMajeures}
            </div>
            <span className="text-[10px] text-amber-700">Divergences matérielles ou staff</span>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-semibold text-blue-800 block">Total Écarts Actifs</span>
            <div className="text-2xl font-black text-blue-900 mt-0.5">
              {scanReport.totalAnomaliesDetectees}
            </div>
            <span className="text-[10px] text-blue-700">En attente de régularisation</span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 col-span-2 md:col-span-1">
            <span className="text-[11px] font-semibold text-purple-800 block">Anomalies Régularisées</span>
            <div className="text-2xl font-black text-purple-900 mt-0.5">
              {scanReport.totalAnomaliesResolues}
            </div>
            <span className="text-[10px] text-purple-700">Scellées au WORM SHA-256</span>
          </div>
        </div>
      </div>

      {/* MATRICE VISUELLE TRIANGULAIRE & GRAPHIQUES RECHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CARTE TRIANGULAIRE INTERACTIVE */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-700" />
                Matrice Triangulaire de Réconciliation
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                3 Pôles Croisés
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-4">
              Vérification continue des flux de données entre les 3 piliers opérationnels du système éducatif.
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-amber-900 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-amber-700" />
                    Finances ↔ Infrastructures
                  </span>
                  <span className="px-1.5 py-0.5 rounded font-black text-[10px] bg-amber-200 text-amber-900">
                    {scanReport.anomaliesParPaire.financesInfra} écarts
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 block">
                  Décaissements L-2401 vs Avancement DIES, mobilier livré vs capacité de salles.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-blue-900 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-blue-700" />
                    Infrastructures ↔ Staff
                  </span>
                  <span className="px-1.5 py-0.5 rounded font-black text-[10px] bg-blue-200 text-blue-900">
                    {scanReport.anomaliesParPaire.infraStaff} écarts
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 block">
                  Salles sans maître, ratios élèves/salle, professeurs de sciences vs labos.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-purple-900 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-purple-700" />
                    Staff ↔ Finances
                  </span>
                  <span className="px-1.5 py-0.5 rounded font-black text-[10px] bg-purple-200 text-purple-900">
                    {scanReport.anomaliesParPaire.staffFinances} écarts
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 block">
                  Masse salariale / subventions vs enseignants effectivement en poste.
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Contrôle cryptographique WORM</span>
            <span className="font-bold text-emerald-700">100% Inaltérable</span>
          </div>
        </div>

        {/* GRAPHIQUE 1 : ÉCARTS PAR PAIRE DE MODULES */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-700" />
              Répartition des Écarts par Croisement
            </h2>
          </div>
          <p className="text-[11px] text-slate-500 mb-2">
            Nombre d'incohérences identifiées par axe de confrontation.
          </p>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartDataPaires} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#FFF', fontSize: '11px' }}
                />
                <Bar dataKey="ecarts" name="Anomalies" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRAPHIQUE 2 : ÉCARTS PAR RÉGION DU NIGER */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-700" />
              Cartographie des Écarts par Région
            </h2>
          </div>
          <p className="text-[11px] text-slate-500 mb-2">
            Volume d'anomalies non résolues par direction régionale (DREN).
          </p>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartDataRegions} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#FFF', fontSize: '11px' }}
                />
                <Bar dataKey="ecarts" name="Écarts" fill="#0D8738" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* BARRE DE FILTRES MULTICRITÈRES */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Région</label>
          <select
            value={filterRegion}
            onChange={e => setFilterRegion(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-semibold bg-white text-slate-800"
          >
            <option value="TOUTES">Toutes les Régions (8)</option>
            <option value="Dosso">Dosso</option>
            <option value="Tillabéri">Tillabéri</option>
            <option value="Maradi">Maradi</option>
            <option value="Niamey">Niamey</option>
            <option value="Agadez">Agadez</option>
            <option value="Zinder">Zinder</option>
            <option value="Tahoua">Tahoua</option>
            <option value="Diffa">Diffa</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Niveau de Criticité</label>
          <select
            value={filterCriticite}
            onChange={e => setFilterCriticite(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-semibold bg-white text-slate-800"
          >
            <option value="TOUTES">Toutes Criticités</option>
            <option value="CRITIQUE">Critique / Bloquant</option>
            <option value="MAJEURE">Majeure</option>
            <option value="MOYENNE">Moyenne</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Module Cible</label>
          <select
            value={filterModule}
            onChange={e => setFilterModule(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-semibold bg-white text-slate-800"
          >
            <option value="TOUS">Tous les Modules (3)</option>
            <option value="FINANCES_MATERIEL">Finances et Matériel</option>
            <option value="INFRASTRUCTURES">Infrastructures</option>
            <option value="STAFF_ETABLISSEMENT">Staff Établissement</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Statut de Traitement</label>
          <select
            value={filterStatut}
            onChange={e => setFilterStatut(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-bold bg-white text-slate-800"
          >
            <option value="ACTIVES">Écarts Actifs / Non résolus ({scanReport.totalAnomaliesDetectees})</option>
            <option value="RESOLUES">Régularisés au WORM ({scanReport.totalAnomaliesResolues})</option>
            <option value="TOUTES">Historique Complet ({scanReport.anomalies.length})</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Recherche</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Établissement, motif, UAI..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>
        </div>
      </div>

      {/* LISTE DÉTAILLÉE DES ANOMALIES AVEC SUGGESTIONS D'ACTIONS DE CORRECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <BadgeAlert className="w-5 h-5 text-emerald-700" />
            Écarts Identifiés & Suggestions de Correction Intelligentes ({filteredAnomalies.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Cliquez sur « Appliquer la Correction » pour réconcilier immédiatement les bases.
          </span>
        </div>

        {filteredAnomalies.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h3 className="text-base font-black text-slate-800">Aucun écart de cohérence détecté</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Toutes les données entre Finances et Matériel, Infrastructures et Staff Établissement sont parfaitement alignées pour les filtres sélectionnés.
            </p>
          </div>
        ) : (
          filteredAnomalies.map(ano => {
            const isResolu = ano.statut === 'RESOLU_AUTOMATIQUEMENT';

            return (
              <div
                key={ano.id}
                className={`bg-white rounded-2xl border transition-all p-5 shadow-xs ${
                  isResolu
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : ano.niveauCriticite === 'CRITIQUE'
                    ? 'border-rose-300 ring-1 ring-rose-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* En-tête de la carte */}
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {ano.id}
                      </span>
                      {getCriticiteBadge(ano.niveauCriticite)}
                      <div className="flex items-center gap-1">
                        {ano.modulesImpliques.map(m => (
                          <React.Fragment key={m}>
                            {getModuleBadge(m)}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <h3 className="text-base font-black text-slate-900 mt-1">
                      {ano.titre}
                    </h3>

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="font-bold text-slate-800">{ano.etablissementNom}</span>
                      <span>·</span>
                      <span className="font-mono text-slate-500">{ano.codeUAI}</span>
                      <span>·</span>
                      <span>{ano.region} ({ano.commune})</span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {isResolu ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        RÉGULARISÉ AU WORM
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                        EN ATTENTE D'ACTION
                      </span>
                    )}
                  </div>
                </div>

                {/* Bloc de comparaison des données réelles des modules */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {/* Source A */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">
                      Donnée {ano.donneesComparees.sourceA.module === 'FINANCES_MATERIEL' ? 'Finances' : ano.donneesComparees.sourceA.module === 'INFRASTRUCTURES' ? 'Infrastructures' : 'Staff'}
                    </span>
                    <span className="text-xs text-slate-600 block line-clamp-1">
                      {ano.donneesComparees.sourceA.label}
                    </span>
                    <div className="text-base font-black text-slate-900 mt-1 font-mono">
                      {String(ano.donneesComparees.sourceA.valeur)}
                    </div>
                  </div>

                  {/* Source B */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">
                      Donnée {ano.donneesComparees.sourceB.module === 'FINANCES_MATERIEL' ? 'Finances' : ano.donneesComparees.sourceB.module === 'INFRASTRUCTURES' ? 'Infrastructures' : 'Staff'}
                    </span>
                    <span className="text-xs text-slate-600 block line-clamp-1">
                      {ano.donneesComparees.sourceB.label}
                    </span>
                    <div className="text-base font-black text-slate-900 mt-1 font-mono">
                      {String(ano.donneesComparees.sourceB.valeur)}
                    </div>
                  </div>

                  {/* Écart et Impact */}
                  <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200">
                    <span className="text-[10px] font-bold uppercase text-rose-700 block mb-0.5">
                      Écart / Divergence Constatée
                    </span>
                    <div className="text-base font-black text-rose-900 font-mono">
                      {String(ano.donneesComparees.delta)} {ano.donneesComparees.unite}
                    </div>
                    <span className="text-[10px] text-rose-800 mt-1 block leading-tight">
                      {ano.donneesComparees.impactFinancierOuPedagogique}
                    </span>
                  </div>
                </div>

                {/* Diagnostic et Fondement Légal */}
                <div className="mt-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <p>
                    <strong>Diagnostic de cohérence :</strong> {ano.diagnosticExplicatif}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 font-mono">
                    <strong>Fondement légal :</strong> {ano.fondementReglementaire}
                  </p>
                </div>

                {/* Si résolu : afficher le log de résolution WORM */}
                {isResolu && ano.resolutionInfo && (
                  <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center justify-between">
                    <div>
                      <span className="font-bold block">✓ Action appliquée : {ano.resolutionInfo.actionAppliquee}</span>
                      <span className="text-[11px] text-emerald-800">
                        Par {ano.resolutionInfo.auteurNom} le {new Date(ano.resolutionInfo.date).toLocaleDateString('fr-FR')} · {ano.resolutionInfo.commentaire}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded">
                      WORM: {ano.resolutionInfo.hashWorm.slice(0, 10)}...
                    </span>
                  </div>
                )}

                {/* ACTIONS CORRECTIVES SUGGÉRÉES */}
                {!isResolu && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-700" />
                      Actions de Correction Suggérées par le Moteur d'Audit :
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {ano.suggestionsCorrection.map(act => (
                        <div
                          key={act.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-500 hover:shadow-xs transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                                {act.actionType.replace(/_/g, ' ')}
                              </span>
                              {act.automatiqueExecutable && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                  1-Clic Automatisable
                                </span>
                              )}
                            </div>
                            <h4 className="text-xs font-bold text-slate-800 mb-1 leading-snug">
                              {act.libelle}
                            </h4>
                            <p className="text-[11px] text-slate-500 leading-snug">
                              {act.impact}
                            </p>
                          </div>

                          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">
                              Module impacté : {act.moduleCible === 'FINANCES_MATERIEL' ? 'Finances' : act.moduleCible === 'INFRASTRUCTURES' ? 'Infrastructures' : 'Staff'}
                            </span>
                            <button
                              onClick={() => {
                                setSelectedAnomalyForAction(ano);
                                setSelectedActionToApply(act);
                                setActionCommentaire(`Régularisation de l'écart ${ano.id} : application de ${act.libelle}.`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-all shadow-xs"
                            >
                              <span>Appliquer Correction</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* MODAL DE CONFIRMATION ET RÉGULARISATION */}
      {selectedAnomalyForAction && selectedActionToApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-in my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Stamp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Validation de l'Action de Correction
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Réconciliation {selectedAnomalyForAction.id} · {selectedAnomalyForAction.etablissementNom}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedAnomalyForAction(null);
                  setSelectedActionToApply(null);
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                  Action sélectionnée :
                </span>
                <span className="text-xs font-black text-slate-900 block">
                  {selectedActionToApply.libelle}
                </span>
                <span className="text-[11px] text-emerald-800 mt-1 block">
                  Impact attendu : {selectedActionToApply.impact}
                </span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Observations et Visa de l'Auditeur (Consigné au Registre WORM) :
                </label>
                <textarea
                  rows={3}
                  value={actionCommentaire}
                  onChange={e => setActionCommentaire(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-slate-800 leading-relaxed"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center gap-2.5 text-[11px] text-emerald-950">
                <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Cette régularisation sera immédiatement synchronisée avec les modules cibles et signée
                  avec valeur probante par <strong>{currentUser.prenom} {currentUser.nom}</strong> ({currentUser.role}).
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSelectedAnomalyForAction(null);
                  setSelectedActionToApply(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirmActionCorrection}
                disabled={isApplyingAction}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 shadow-md flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                {isApplyingAction ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Confirmer & Sceller au WORM</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
