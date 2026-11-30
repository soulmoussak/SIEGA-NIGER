import React, { useState, useMemo } from 'react';
import {
  Laptop,
  Tablet,
  BookOpen,
  FileText,
  Video,
  Radio,
  FileCheck,
  Search,
  Filter,
  PlusCircle,
  Download,
  Printer,
  FileDown,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Building2,
  Users,
  Sun,
  BatteryCharging,
  Layers,
  Check,
  X,
  Eye,
  WifiOff,
  Clock,
  HardDrive
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { SahelianThemeConfig } from '../../../context/ThemeContext';
import {
  CycleScolaire,
  TypeRessourceNumerique,
  RessourceNumeriqueItem,
  TabletteScolaireItem,
  InventaireLivresParCycleItem,
  RESSOURCES_NUMERIQUES_INITIAL,
  TABLETTES_SCOLAIRES_INITIAL,
  INVENTAIRE_PAR_CYCLE_INITIAL
} from '../../../data/bibliothequeNumeriqueData';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { FicheDetailleeEtablissement } from '../../../data/etablissementsDetailData';

interface EtablissementBibliothequeNumeriqueProps {
  etablissementId: string;
  etablissementNom: string;
  currentEtab: FicheDetailleeEtablissement;
  theme: SahelianThemeConfig;
  onShowToast: (msg: string) => void;
}

export const EtablissementBibliothequeNumerique: React.FC<EtablissementBibliothequeNumeriqueProps> = ({
  etablissementNom,
  currentEtab,
  theme,
  onShowToast
}) => {
  // Onglet interne de la bibliothèque numérique
  const [activeTab, setActiveTab] = useState<'CATALOGUE_RESSOURCES' | 'PRETS_TABLETTES' | 'INVENTAIRE_PAR_CYCLE'>('CATALOGUE_RESSOURCES');

  // Données locales
  const [ressources, setRessources] = useState<RessourceNumeriqueItem[]>(RESSOURCES_NUMERIQUES_INITIAL);
  const [tablettes, setTablettes] = useState<TabletteScolaireItem[]>(TABLETTES_SCOLAIRES_INITIAL);
  const [inventaireCycles, setInventaireCycles] = useState<InventaireLivresParCycleItem[]>(INVENTAIRE_PAR_CYCLE_INITIAL);

  // Filtres Catalogue
  const [searchRessourceQuery, setSearchRessourceQuery] = useState<string>('');
  const [filterCycle, setFilterCycle] = useState<string>('TOUS');
  const [filterType, setFilterType] = useState<string>('TOUS');

  // Filtres Tablettes
  const [searchTabletteQuery, setSearchTabletteQuery] = useState<string>('');
  const [filterStatutTablette, setFilterStatutTablette] = useState<string>('TOUS');

  // Modales
  const [showAddRessourceModal, setShowAddRessourceModal] = useState<boolean>(false);
  const [showPretTabletteModal, setShowPretTabletteModal] = useState<boolean>(false);
  const [selectedTabletteForRetour, setSelectedTabletteForRetour] = useState<TabletteScolaireItem | null>(null);
  const [previewRessource, setPreviewRessource] = useState<RessourceNumeriqueItem | null>(null);

  // Formulaire nouvelle ressource
  const [newRessourceForm, setNewRessourceForm] = useState<Partial<RessourceNumeriqueItem>>({
    titre: '',
    discipline: 'Mathématiques',
    cycle: 'COLLEGE',
    niveau: '3ème',
    type: 'MANUEL_INTERACTIF',
    format: 'PDF_INTERACTIF',
    tailleMo: 30,
    auteur: 'Inspection Pédagogique MEN Niger',
    editeurProgramme: 'INDAP - Niamey',
    telechargeableOffline: true,
    licence: 'MEN_NIGER_OFFICIEL',
    description: ''
  });

  // Formulaire prêt tablette
  const [newPretTabletteForm, setNewPretTabletteForm] = useState<{
    tabletteId: string;
    beneficiaireNom: string;
    beneficiaireIne: string;
    beneficiaireClasse: string;
    beneficiaireRole: 'ELEVE' | 'ENSEIGNANT';
    dateRetourPrevue: string;
    observations: string;
  }>({
    tabletteId: TABLETTES_SCOLAIRES_INITIAL.find(t => t.statutPret === 'DISPONIBLE')?.id || '',
    beneficiaireNom: '',
    beneficiaireIne: '',
    beneficiaireClasse: currentEtab.classes[0]?.nom || 'CM2 A',
    beneficiaireRole: 'ELEVE',
    dateRetourPrevue: '2027-06-15',
    observations: 'Tablette solaire durcie avec coque de protection et pack pédagogique hors-ligne préinstallé.'
  });

  // Formulaire retour tablette
  const [retourTabletteForm, setRetourTabletteForm] = useState<{
    etatMateriel: 'EXCELLENT' | 'BON' | 'REPARATION_REQUISE';
    autonomieBatterieHeures: number;
    observations: string;
  }>({
    etatMateriel: 'EXCELLENT',
    autonomieBatterieHeures: 14,
    observations: 'Restitution conforme, chargeur solaire intact.'
  });

  // Ratios consolidés de la bibliothèque numérique
  const statsNumeriques = useMemo(() => {
    const totalRessources = ressources.length;
    const totalTablettes = tablettes.length;
    const tablettesPretees = tablettes.filter(t => t.statutPret === 'PRETEE_ELEVE' || t.statutPret === 'PRETEE_ENSEIGNANT').length;
    const tablettesDispo = tablettes.filter(t => t.statutPret === 'DISPONIBLE').length;
    const tablettesMaintenance = tablettes.filter(t => t.statutPret === 'EN_MAINTENANCE').length;

    const totalLivresPhysiques = inventaireCycles.reduce((acc, c) => acc + c.totalExemplairesPhysiques, 0);
    const totalLivresNumeriques = inventaireCycles.reduce((acc, c) => acc + c.totalExemplairesNumeriques, 0);
    const totalBesoinReassort = inventaireCycles.reduce((acc, c) => acc + c.besoinReassortUnites, 0);

    return {
      totalRessources,
      totalTablettes,
      tablettesPretees,
      tablettesDispo,
      tablettesMaintenance,
      totalLivresPhysiques,
      totalLivresNumeriques,
      totalBesoinReassort
    };
  }, [ressources, tablettes, inventaireCycles]);

  // Filtrage du catalogue de ressources
  const filteredRessources = useMemo(() => {
    return ressources.filter(r => {
      const matchSearch = searchRessourceQuery === '' ||
        r.titre.toLowerCase().includes(searchRessourceQuery.toLowerCase()) ||
        r.discipline.toLowerCase().includes(searchRessourceQuery.toLowerCase()) ||
        r.auteur.toLowerCase().includes(searchRessourceQuery.toLowerCase());

      const matchCycle = filterCycle === 'TOUS' || r.cycle === filterCycle;
      const matchType = filterType === 'TOUS' || r.type === filterType;

      return matchSearch && matchCycle && matchType;
    });
  }, [ressources, searchRessourceQuery, filterCycle, filterType]);

  // Filtrage de la flotte de tablettes
  const filteredTablettes = useMemo(() => {
    return tablettes.filter(t => {
      const matchSearch = searchTabletteQuery === '' ||
        t.codeInventaire.toLowerCase().includes(searchTabletteQuery.toLowerCase()) ||
        t.numeroSerie.toLowerCase().includes(searchTabletteQuery.toLowerCase()) ||
        (t.beneficiaireNom && t.beneficiaireNom.toLowerCase().includes(searchTabletteQuery.toLowerCase()));

      const matchStatut = filterStatutTablette === 'TOUS' || t.statutPret === filterStatutTablette;

      return matchSearch && matchStatut;
    });
  }, [tablettes, searchTabletteQuery, filterStatutTablette]);

  // Enregistrement d'une nouvelle ressource
  const handleSaveRessource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRessourceForm.titre?.trim()) return;

    const created: RessourceNumeriqueItem = {
      id: `RES-NUM-${Date.now().toString().slice(-4)}`,
      titre: newRessourceForm.titre.trim(),
      discipline: newRessourceForm.discipline || 'Général',
      cycle: newRessourceForm.cycle || 'COLLEGE',
      niveau: newRessourceForm.niveau || 'Toutes classes',
      type: newRessourceForm.type || 'MANUEL_INTERACTIF',
      format: newRessourceForm.format || 'PDF_INTERACTIF',
      tailleMo: Number(newRessourceForm.tailleMo) || 25,
      auteur: newRessourceForm.auteur || 'MEN Niger',
      editeurProgramme: newRessourceForm.editeurProgramme || 'INDAP',
      telechargeableOffline: true,
      licence: newRessourceForm.licence || 'MEN_NIGER_OFFICIEL',
      description: newRessourceForm.description || 'Ressource pédagogique numérique officielle.',
      derniereMiseAJour: new Date().toISOString().split('T')[0]
    };

    setRessources(prev => [created, ...prev]);
    setShowAddRessourceModal(false);
    onShowToast(`Ressource "${created.titre}" ajoutée au catalogue numérique.`);
  };

  // Attribution d'un prêt de tablette
  const handleConfirmPretTablette = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPretTabletteForm.beneficiaireNom.trim() || !newPretTabletteForm.tabletteId) return;

    const bordereau = `BORD-TAB-2026-${Date.now().toString().slice(-4)}`;

    setTablettes(prev => prev.map(t => {
      if (t.id === newPretTabletteForm.tabletteId) {
        return {
          ...t,
          statutPret: newPretTabletteForm.beneficiaireRole === 'ELEVE' ? 'PRETEE_ELEVE' : 'PRETEE_ENSEIGNANT',
          beneficiaireNom: newPretTabletteForm.beneficiaireNom.trim(),
          beneficiaireIne: newPretTabletteForm.beneficiaireIne.trim() || `INE-${Date.now().toString().slice(-6)}`,
          beneficiaireClasse: newPretTabletteForm.beneficiaireClasse,
          beneficiaireRole: newPretTabletteForm.beneficiaireRole,
          dateAttribution: new Date().toISOString().split('T')[0],
          dateRetourPrevue: newPretTabletteForm.dateRetourPrevue,
          numeroBordereauPret: bordereau,
          observations: newPretTabletteForm.observations
        };
      }
      return t;
    }));

    setShowPretTabletteModal(false);
    onShowToast(`Tablette attribuée à ${newPretTabletteForm.beneficiaireNom}. Bordereau ${bordereau} généré.`);
  };

  // Confirmation retour tablette
  const handleConfirmRetourTablette = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTabletteForRetour) return;

    const isEnPanne = retourTabletteForm.etatMateriel === 'REPARATION_REQUISE';

    setTablettes(prev => prev.map(t => {
      if (t.id === selectedTabletteForRetour.id) {
        return {
          ...t,
          statutPret: isEnPanne ? 'EN_MAINTENANCE' : 'DISPONIBLE',
          etatMateriel: retourTabletteForm.etatMateriel,
          autonomieBatterieHeures: retourTabletteForm.autonomieBatterieHeures,
          beneficiaireNom: undefined,
          beneficiaireIne: undefined,
          beneficiaireClasse: undefined,
          dateAttribution: undefined,
          dateRetourPrevue: undefined,
          numeroBordereauPret: undefined,
          observations: retourTabletteForm.observations
        };
      }
      return t;
    }));

    setSelectedTabletteForRetour(null);
    onShowToast(`Tablette ${selectedTabletteForRetour.codeInventaire} restituée et réintégrée dans la valise solaire.`);
  };

  // Export PDF de l'inventaire des livres par cycle
  const handleExportInventaireCyclesPdf = () => {
    try {
      const title = `INVENTAIRE CONSOLIDÉ DES MANUELS & LIVRES PAR CYCLE D'ENSEIGNEMENT`;
      const subtitle = `Établissement: ${currentEtab.nom} (${currentEtab.codeUEI}) - Conformité Norme MEN 1 Livre / 1 Élève`;

      const columns = [
        { header: 'CYCLE D\'ENSEIGNEMENT', key: 'cycle', width: 3.0 },
        { header: 'EFFECTIF', key: 'effectif', width: 1.2, align: 'right' as const },
        { header: 'TITRES', key: 'titres', width: 1.1, align: 'right' as const },
        { header: 'PHYS. DISPO', key: 'dispo', width: 1.4, align: 'right' as const },
        { header: 'PRÊTÉS', key: 'pretes', width: 1.2, align: 'right' as const },
        { header: 'NUMÉRIQUES', key: 'numerique', width: 1.4, align: 'right' as const },
        { header: 'RATIO (LIVRE/ÉLÈVE)', key: 'ratio', width: 1.8, align: 'center' as const },
        { header: 'COUVERTURE', key: 'taux', width: 1.4, align: 'right' as const },
        { header: 'RÉASSORT REQUIS', key: 'reassort', width: 1.6, align: 'right' as const }
      ];

      const data = inventaireCycles.map(c => ({
        cycle: c.nomCycle,
        effectif: c.effectifEleves.toString(),
        titres: c.totalTitresHomologues.toString(),
        dispo: c.exemplairesDisponibles.toString(),
        pretes: c.exemplairesPretes.toString(),
        numerique: `${c.totalExemplairesNumeriques} e-books`,
        ratio: `${c.ratioLivreParEleve} (Cible: 1.0)`,
        taux: `${c.tauxCouverturePct}%`,
        reassort: c.besoinReassortUnites > 0 ? `${c.besoinReassortUnites} ex.` : 'Aucun (Complet)'
      }));

      const metrics = [
        { label: 'Total Livres Physiques', value: statsNumeriques.totalLivresPhysiques.toString(), sublabel: 'Fonds matériel' },
        { label: 'Ressources Numériques e-Books', value: statsNumeriques.totalLivresNumeriques.toString(), sublabel: 'Licences d\'accès' },
        { label: 'Flotte Tablettes Scolaires', value: `${statsNumeriques.totalTablettes} unités`, sublabel: `${statsNumeriques.tablettesPretees} en prêt actif` },
        { label: 'Besoin Réassort Total', value: `${statsNumeriques.totalBesoinReassort} exemplaires`, sublabel: 'Demande DRFM/INDAP' }
      ];

      MinisterialPdfExportService.exportTableToPdf({
        title,
        subtitle,
        category: 'DIES / DIRECTION DES ÉQUIPEMENTS & PÉDAGOGIE NUMÉRIQUE',
        referenceCode: `INV-CYCLES-MEN-${Date.now().toString().slice(-5)}`,
        legalBase: 'Arrêté ministériel fixant le ratio d’équipement en manuels scolaires et ressources numériques par cycle',
        columns,
        data,
        metrics,
        themeColor: 'BLEU',
        orientation: 'landscape',
        includeSeal: true,
        signataireAutorite: 'Le Chef d’Établissement & Le Responsable Pédagogique',
        signataireTitre: 'Commission Pédagogique et Équipements Numériques',
        filename: `SIGEA_Inventaire_Livres_Cycles_${currentEtab.codeUEI}.pdf`
      });

      onShowToast('Inventaire des manuels par cycle exporté en PDF.');
    } catch (err) {
      console.error(err);
      onShowToast('Erreur lors de l’export PDF de l’inventaire par cycle.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. EN-TÊTE DU SOUS-MODULE BIBLIOTHÈQUE NUMÉRIQUE & STATS                   */}
      {/* ========================================================================= */}
      <div 
        className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: theme.colors.borderColorHex }}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                  EdTech & Numérique Éducatif
                </span>
                <span className="text-xs font-semibold text-stone-500">
                  Programme National des Écoles Connectées du Sahel
                </span>
              </div>
              <h2 className={`text-lg font-black ${theme.colors.textPrimary} mt-0.5`}>
                Sous-Module Bibliothèque Numérique, Tablettes & Inventaire par Cycle
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddRessourceModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              + Ajouter Ressource
            </button>

            <button
              onClick={() => setShowPretTabletteModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Tablet className="w-4 h-4" />
              + Prêter Tablette
            </button>

            <button
              onClick={handleExportInventaireCyclesPdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-300 text-stone-700 bg-white hover:bg-stone-50 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <FileDown className="w-4 h-4 text-emerald-700" />
              Inventaire par Cycle (PDF)
            </button>
          </div>
        </div>

        {/* Cartes KPI Numériques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold ${theme.colors.textMuted}`}>Ressources Pédagogiques</span>
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <span className={`text-2xl font-black ${theme.colors.textPrimary} mt-0.5 block`}>
              {statsNumeriques.totalRessources}
            </span>
            <span className="text-[10px] text-stone-500">
              Manuels ePub, vidéos, fiches TD
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold ${theme.colors.textMuted}`}>Flotte Tablettes Solaires</span>
              <Sun className="w-4 h-4 text-amber-600" />
            </div>
            <span className={`text-2xl font-black ${theme.colors.textPrimary} mt-0.5 block`}>
              {statsNumeriques.totalTablettes}
            </span>
            <span className="text-[10px] text-stone-500">
              {statsNumeriques.tablettesPretees} prêtées · {statsNumeriques.tablettesDispo} en valise
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold ${theme.colors.textMuted}`}>Fonds Livres Numériques</span>
              <HardDrive className="w-4 h-4 text-emerald-600" />
            </div>
            <span className={`text-2xl font-black ${theme.colors.textPrimary} mt-0.5 block`}>
              {statsNumeriques.totalLivresNumeriques}
            </span>
            <span className="text-[10px] text-stone-500">
              e-Books tous cycles confondus
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border ${theme.colors.bgCardAlt} ${theme.colors.border}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold ${theme.colors.textMuted}`}>Mode Hors-Ligne (Nomade)</span>
              <WifiOff className="w-4 h-4 text-stone-500" />
            </div>
            <span className="text-2xl font-black text-emerald-700 mt-0.5 block">
              100%
            </span>
            <span className="text-[10px] text-stone-500">
              Consultable sans réseau internet
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ONGLETS DE NAVIGATION DU SOUS-MODULE                                   */}
      {/* ========================================================================= */}
      <div 
        className="flex flex-wrap gap-2 border-b pb-1"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <button
          onClick={() => setActiveTab('CATALOGUE_RESSOURCES')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'CATALOGUE_RESSOURCES'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeTab === 'CATALOGUE_RESSOURCES' ? theme.colors.accentPrimary : undefined }}
        >
          <BookOpen className="w-4 h-4" />
          1. Catalogue des Ressources Pédagogiques ({ressources.length})
        </button>

        <button
          onClick={() => setActiveTab('PRETS_TABLETTES')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'PRETS_TABLETTES'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeTab === 'PRETS_TABLETTES' ? theme.colors.accentPrimary : undefined }}
        >
          <Tablet className="w-4 h-4" />
          2. Suivi des Prêts de Tablettes Scolaires ({tablettes.length})
        </button>

        <button
          onClick={() => setActiveTab('INVENTAIRE_PAR_CYCLE')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'INVENTAIRE_PAR_CYCLE'
              ? 'text-white shadow-xs'
              : 'text-stone-600 bg-stone-100 hover:bg-stone-200'
          }`}
          style={{ backgroundColor: activeTab === 'INVENTAIRE_PAR_CYCLE' ? theme.colors.accentPrimary : undefined }}
        >
          <Layers className="w-4 h-4" />
          3. Inventaire des Livres par Cycle d'Enseignement
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 3. ONGLET 1: CATALOGUE DES RESSOURCES PÉDAGOGIQUES NUMÉRIQUES              */}
      {/* ========================================================================= */}
      {activeTab === 'CATALOGUE_RESSOURCES' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher une ressource par titre, matière, auteur..."
                value={searchRessourceQuery}
                onChange={(e) => setSearchRessourceQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterCycle}
                onChange={(e) => setFilterCycle(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
              >
                <option value="TOUS">Tous Cycles</option>
                <option value="PRIMAIRE">Primaire</option>
                <option value="COLLEGE">Collège</option>
                <option value="LYCEE">Lycée</option>
                <option value="FRANCO_ARABE">Franco-Arabe</option>
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
              >
                <option value="TOUS">Tous Types</option>
                <option value="MANUEL_INTERACTIF">Manuels Interactifs</option>
                <option value="CAPSULE_VIDEO_OFFLINE">Capsules Vidéo</option>
                <option value="FICHE_DIDACTIQUE_PDF">Fiches Didactiques & Annales</option>
                <option value="COURS_AUDIO_RADIO">Cours Audio Radio</option>
                <option value="EVALUATION_QCM">QCM Interactifs</option>
              </select>
            </div>
          </div>

          {/* Grille des Ressources Numériques */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRessources.map((res) => (
              <div 
                key={res.id}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50 hover:bg-white hover:border-amber-400 hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                      {res.cycle} · {res.niveau}
                    </span>
                    <span className="text-[10px] font-mono text-stone-500 font-bold">
                      {res.format} ({res.tailleMo} Mo)
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-stone-900 leading-snug">
                    {res.titre}
                  </h3>

                  <p className="text-xs text-stone-600 line-clamp-2">
                    {res.description}
                  </p>

                  <div className="text-[11px] text-stone-500 pt-1 border-t border-stone-200/60">
                    Discipline : <strong className="text-stone-800">{res.discipline}</strong> · Auteur : <strong>{res.auteur}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-stone-200">
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold">
                    <Check className="w-3 h-3" /> Hors-Ligne OK
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewRessource(res)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> Aperçu
                    </button>
                    <button
                      onClick={() => onShowToast(`Téléchargement de "${res.titre}" initialisé en mémoire locale.`)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 cursor-pointer flex items-center gap-1 shadow-xs"
                    >
                      <Download className="w-3 h-3" /> Charger
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. ONGLET 2: SUIVI DES PRÊTS DE TABLETTES SCOLAIRES                       */}
      {/* ========================================================================= */}
      {activeTab === 'PRETS_TABLETTES' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-4"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par n° de série, code inventaire ou nom de l'élève..."
                value={searchTabletteQuery}
                onChange={(e) => setSearchTabletteQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white text-stone-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filterStatutTablette}
                onChange={(e) => setFilterStatutTablette(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
              >
                <option value="TOUS">Tous Statuts</option>
                <option value="DISPONIBLE">🟢 Disponibles en Valise</option>
                <option value="PRETEE_ELEVE">Prêtées à des Élèves</option>
                <option value="PRETEE_ENSEIGNANT">Prêtées à des Enseignants</option>
                <option value="EN_MAINTENANCE">⚠️ En Maintenance / Réparation</option>
              </select>
            </div>
          </div>

          {/* Tableau de la flotte des tablettes */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${theme.colors.border} ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                  <th className="py-2.5 px-3">Code / Modèle</th>
                  <th className="py-2.5 px-3">N° Série / Dotation</th>
                  <th className="py-2.5 px-3">Batterie Solaire</th>
                  <th className="py-2.5 px-3 text-center">Statut Prêt</th>
                  <th className="py-2.5 px-3">Bénéficiaire Actuel</th>
                  <th className="py-2.5 px-3 text-center">Échéance</th>
                  <th className="py-2.5 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredTablettes.map((t) => (
                  <tr key={t.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-2.5 px-3 font-mono">
                      <strong className="text-stone-900 block">{t.codeInventaire}</strong>
                      <span className="text-[10px] text-stone-500 font-sans">{t.modele}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-mono text-[11px] text-stone-800">{t.numeroSerie}</div>
                      <span className="text-[10px] text-stone-400">{t.dotationSource.replace(/_/g, ' ')} ({t.anneeDotation})</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <BatteryCharging className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-stone-800">{t.autonomieBatterieHeures}h</span>
                      </div>
                      <span className="text-[10px] text-stone-500">Panneau solaire 15W inclus</span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.statutPret === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-800' :
                        t.statutPret === 'PRETEE_ELEVE' ? 'bg-blue-100 text-blue-800' :
                        t.statutPret === 'PRETEE_ENSEIGNANT' ? 'bg-purple-100 text-purple-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {t.statutPret === 'DISPONIBLE' ? 'Disponible' :
                         t.statutPret === 'PRETEE_ELEVE' ? 'Prêtée Élève' :
                         t.statutPret === 'PRETEE_ENSEIGNANT' ? 'Prêtée Enseignant' : 'Maintenance'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {t.beneficiaireNom ? (
                        <div>
                          <strong className="text-stone-900 block">{t.beneficiaireNom}</strong>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {t.beneficiaireClasse} · INE: {t.beneficiaireIne}
                          </span>
                        </div>
                      ) : (
                        <span className="text-stone-400 italic">Aucun bénéficiaire (En réserve)</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-stone-700">
                      {t.dateRetourPrevue || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {t.statutPret === 'DISPONIBLE' ? (
                        <button
                          onClick={() => {
                            setNewPretTabletteForm(prev => ({ ...prev, tabletteId: t.id }));
                            setShowPretTabletteModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-xs"
                        >
                          Attribuer
                        </button>
                      ) : t.statutPret.startsWith('PRETEE') ? (
                        <button
                          onClick={() => setSelectedTabletteForRetour(t)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 cursor-pointer"
                        >
                          Restituer
                        </button>
                      ) : (
                        <span className="text-[11px] text-rose-700 font-semibold">En atelier DIES</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ONGLET 3: INVENTAIRE DES LIVRES PAR CYCLE D'ENSEIGNEMENT               */}
      {/* ========================================================================= */}
      {activeTab === 'INVENTAIRE_PAR_CYCLE' && (
        <div 
          className="p-5 rounded-2xl border bg-white shadow-xs space-y-6"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
            <div>
              <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                Répartition Analytique de l'Inventaire par Cycle d'Enseignement
              </h3>
              <p className={`text-xs ${theme.colors.textSecondary} mt-0.5`}>
                Comparaison entre effectifs scolarisés, exemplaires physiques en rayon et ressources e-Books numériques par cycle.
              </p>
            </div>

            <button
              onClick={handleExportInventaireCyclesPdf}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer flex items-center gap-1.5"
              style={{ backgroundColor: '#0D8738' }}
            >
              <FileDown className="w-4 h-4" />
              Télécharger l'Inventaire (PDF)
            </button>
          </div>

          {/* Graphique Recharts de l'inventaire par cycle */}
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventaireCycles} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0E5D6" />
                <XAxis dataKey="nomCycle" tick={{ fontSize: 10, fill: '#5C4D3E', fontWeight: 600 }} />
                <YAxis tick={{ fontSize: 11, fill: '#5C4D3E' }} />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as InventaireLivresParCycleItem;
                      return (
                        <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xl text-xs space-y-1.5">
                          <strong className="text-stone-900 block border-b pb-1">{data.nomCycle}</strong>
                          <div>Effectif élèves : <strong>{data.effectifEleves}</strong></div>
                          <div>Manuels physiques : <strong>{data.totalExemplairesPhysiques}</strong> (Dispo: {data.exemplairesDisponibles})</div>
                          <div>Ressources numériques : <strong>{data.totalExemplairesNumeriques}</strong></div>
                          <div>Ratio Livre/Élève : <strong className={data.ratioLivreParEleve >= 1.0 ? 'text-emerald-700' : 'text-amber-700'}>{data.ratioLivreParEleve}</strong></div>
                          {data.besoinReassortUnites > 0 && (
                            <div className="text-rose-700 font-bold">Besoin de réassort : {data.besoinReassortUnites} exemplaires</div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 10, fontSize: 11 }} />
                <Bar dataKey="totalExemplairesPhysiques" name="Manuels Physiques (Rayon)" fill="#C25E20" radius={[4, 4, 0, 0]} />
                <Bar dataKey="totalExemplairesNumeriques" name="Ressources Numériques (e-Books)" fill="#0284C7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="effectifEleves" name="Effectif des Élèves" fill="#0D8738" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tableau détaillé par cycle */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${theme.colors.border} ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                  <th className="py-2.5 px-3">Cycle d'Enseignement</th>
                  <th className="py-2.5 px-3 text-right">Effectif</th>
                  <th className="py-2.5 px-3 text-right">Titres</th>
                  <th className="py-2.5 px-3 text-right">Ex. Physiques</th>
                  <th className="py-2.5 px-3 text-right">Ex. Numériques</th>
                  <th className="py-2.5 px-3 text-center">Ratio Livre/Élève</th>
                  <th className="py-2.5 px-3 text-center">Norme MEN</th>
                  <th className="py-2.5 px-3 text-right">Réassort Nécessaire</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {inventaireCycles.map((c) => (
                  <tr key={c.cycle} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-stone-900">
                      {c.nomCycle}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-stone-800">
                      {c.effectifEleves}
                    </td>
                    <td className="py-2.5 px-3 text-right text-stone-700">
                      {c.totalTitresHomologues}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                      {c.totalExemplairesPhysiques}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-blue-700">
                      {c.totalExemplairesNumeriques}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded font-black text-xs ${
                        c.ratioLivreParEleve >= 1.0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {c.ratioLivreParEleve}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center text-stone-500 font-semibold">
                      ≥ 1.0 (1:1)
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {c.besoinReassortUnites > 0 ? (
                        <span className="font-bold text-rose-700">
                          {c.besoinReassortUnites} exemplaires
                        </span>
                      ) : (
                        <span className="font-bold text-emerald-700">✓ Dotation complète</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. MODALE : NOUVELLE RESSOURCE NUMÉRIQUE PÉDAGOGIQUE                       */}
      {/* ========================================================================= */}
      {showAddRessourceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Ajouter une Ressource Pédagogique au Catalogue
                </h3>
              </div>
              <button 
                onClick={() => setShowAddRessourceModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRessource} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Titre de la Ressource (*)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Manuel Numérique Mathématiques 3ème avec Exercices Corrigés"
                  value={newRessourceForm.titre}
                  onChange={(e) => setNewRessourceForm({ ...newRessourceForm, titre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Discipline</label>
                  <input
                    type="text"
                    required
                    value={newRessourceForm.discipline}
                    onChange={(e) => setNewRessourceForm({ ...newRessourceForm, discipline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Cycle d'Enseignement</label>
                  <select
                    value={newRessourceForm.cycle}
                    onChange={(e) => setNewRessourceForm({ ...newRessourceForm, cycle: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
                  >
                    <option value="PRIMAIRE">Primaire (CI-CM2)</option>
                    <option value="COLLEGE">Collège (6ème-3ème)</option>
                    <option value="LYCEE">Lycée (2nde-Tle)</option>
                    <option value="FRANCO_ARABE">Franco-Arabe</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Type de Ressource</label>
                  <select
                    value={newRessourceForm.type}
                    onChange={(e) => setNewRessourceForm({ ...newRessourceForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
                  >
                    <option value="MANUEL_INTERACTIF">Manuel Interactif</option>
                    <option value="CAPSULE_VIDEO_OFFLINE">Capsule Vidéo Hors-ligne</option>
                    <option value="FICHE_DIDACTIQUE_PDF">Fiche Didactique PDF</option>
                    <option value="COURS_AUDIO_RADIO">Cours Audio Radio</option>
                    <option value="EVALUATION_QCM">QCM Interactif</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Format de Fichier</label>
                  <select
                    value={newRessourceForm.format}
                    onChange={(e) => setNewRessourceForm({ ...newRessourceForm, format: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
                  >
                    <option value="PDF_INTERACTIF">PDF Interactif</option>
                    <option value="EPUB3">ePub3 Audio</option>
                    <option value="MP4_H264">Vidéo MP4 H.264</option>
                    <option value="MP3">Audio MP3</option>
                    <option value="SCORM_HTML5">Module SCORM HTML5</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Description / Objectifs Pédagogiques</label>
                <textarea
                  rows={2}
                  value={newRessourceForm.description}
                  onChange={(e) => setNewRessourceForm({ ...newRessourceForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddRessourceModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Intégrer au Catalogue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. MODALE : ATTRIBUER UN PRÊT DE TABLETTE SCOLAIRE                        */}
      {/* ========================================================================= */}
      {showPretTabletteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Tablet className="w-5 h-5 text-blue-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Attribution Nominative d'une Tablette Solaire
                </h3>
              </div>
              <button 
                onClick={() => setShowPretTabletteModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPretTablette} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">Sélectionner la Tablette Disponible (*)</label>
                <select
                  required
                  value={newPretTabletteForm.tabletteId}
                  onChange={(e) => setNewPretTabletteForm({ ...newPretTabletteForm, tabletteId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                >
                  {tablettes.map(t => (
                    <option key={t.id} value={t.id} disabled={t.statutPret !== 'DISPONIBLE'}>
                      {t.codeInventaire} - {t.modele} ({t.statutPret === 'DISPONIBLE' ? '✓ Disponible' : 'Occupée'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Bénéficiaire (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Moussa Amina"
                    value={newPretTabletteForm.beneficiaireNom}
                    onChange={(e) => setNewPretTabletteForm({ ...newPretTabletteForm, beneficiaireNom: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Qualité / Rôle</label>
                  <select
                    value={newPretTabletteForm.beneficiaireRole}
                    onChange={(e) => setNewPretTabletteForm({ ...newPretTabletteForm, beneficiaireRole: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-800"
                  >
                    <option value="ELEVE">Élève de l'établissement</option>
                    <option value="ENSEIGNANT">Enseignant / Pédagogue</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Classe / Niveau (*)</label>
                  <input
                    type="text"
                    required
                    value={newPretTabletteForm.beneficiaireClasse}
                    onChange={(e) => setNewPretTabletteForm({ ...newPretTabletteForm, beneficiaireClasse: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Date Retour Prévue (*)</label>
                  <input
                    type="date"
                    required
                    value={newPretTabletteForm.dateRetourPrevue}
                    onChange={(e) => setNewPretTabletteForm({ ...newPretTabletteForm, dateRetourPrevue: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Observations / Engagement Matériel</label>
                <textarea
                  rows={2}
                  value={newPretTabletteForm.observations}
                  onChange={(e) => setNewPretTabletteForm({ ...newPretTabletteForm, observations: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPretTabletteModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-blue-700 hover:bg-blue-800"
                >
                  Valider l'Attribution & Émettre Bordereau
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. MODALE : RESTITUTION DE TABLETTE SCOLAIRE                              */}
      {/* ========================================================================= */}
      {selectedTabletteForRetour && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Restitution de Tablette Numérique
                </h3>
              </div>
              <button 
                onClick={() => setSelectedTabletteForRetour(null)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-stone-50 rounded-xl space-y-1 border border-stone-200 text-stone-700">
              <div>Tablette : <strong>{selectedTabletteForRetour.codeInventaire}</strong> ({selectedTabletteForRetour.modele})</div>
              <div>Bénéficiaire : <strong>{selectedTabletteForRetour.beneficiaireNom}</strong> ({selectedTabletteForRetour.beneficiaireClasse})</div>
              <div>N° Série : <span className="font-mono">{selectedTabletteForRetour.numeroSerie}</span></div>
            </div>

            <form onSubmit={handleConfirmRetourTablette} className="space-y-3">
              <div>
                <label className="block text-stone-600 font-bold mb-1">État du Matériel à la Restitution (*)</label>
                <select
                  value={retourTabletteForm.etatMateriel}
                  onChange={(e) => setRetourTabletteForm({ ...retourTabletteForm, etatMateriel: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                >
                  <option value="EXCELLENT">✓ Excellent état (Écran & batterie intacts)</option>
                  <option value="BON">Bon état d'usage</option>
                  <option value="REPARATION_REQUISE">⚠️ Réparation requise (Port USB ou écran rayé)</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">Observations / Visa de Réintégration</label>
                <textarea
                  rows={2}
                  value={retourTabletteForm.observations}
                  onChange={(e) => setRetourTabletteForm({ ...retourTabletteForm, observations: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedTabletteForRetour(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer bg-emerald-700 hover:bg-emerald-800"
                >
                  Confirmer la Restitution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. MODALE : APERÇU DE LA RESSOURCE NUMÉRIQUE                              */}
      {/* ========================================================================= */}
      {previewRessource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-xl rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-600" />
                <h3 className={`font-bold text-base ${theme.colors.textPrimary}`}>
                  Aperçu de la Ressource Pédagogique
                </h3>
              </div>
              <button 
                onClick={() => setPreviewRessource(null)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-stone-50 rounded-xl space-y-2 border border-stone-200">
                <h4 className="font-black text-sm text-stone-900">{previewRessource.titre}</h4>
                <div className="grid grid-cols-2 gap-2 text-stone-700">
                  <div>Cycle : <strong>{previewRessource.cycle}</strong> ({previewRessource.niveau})</div>
                  <div>Discipline : <strong>{previewRessource.discipline}</strong></div>
                  <div>Format : <span className="font-mono font-bold text-blue-700">{previewRessource.format}</span></div>
                  <div>Poids : <strong>{previewRessource.tailleMo} Mo</strong></div>
                  <div>Auteur : <strong>{previewRessource.auteur}</strong></div>
                  <div>Éditeur : <strong>{previewRessource.editeurProgramme}</strong></div>
                </div>
                <div className="pt-2 border-t border-stone-200 text-stone-600 leading-relaxed">
                  {previewRessource.description}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setPreviewRessource(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Fermer
              </button>
              <button
                onClick={() => {
                  onShowToast(`Ouverture de la visionneuse hors-ligne pour ${previewRessource.titre}.`);
                  setPreviewRessource(null);
                }}
                className="px-5 py-2 rounded-xl font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                Lancer la Lecture Numérique
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
