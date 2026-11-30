/**
 * SIGEA-MEN Niger V5.0 - Module Gouvernance Territoriale Intégrale :
 * Tous les organes du MEN : Cabinet / SG -> 8 DREN -> 67 DDEP -> Inspections (ICEP/IESG/IAENF/IEFA)
 * -> 266 Communes -> Secteurs Pédagogiques -> Villages, Hameaux, Campements & Écoles
 */

import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Building2,
  Network,
  Search,
  FileDown,
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Wifi,
  WifiOff,
  Radio,
  Users,
  Compass,
  Eye,
  X,
  ArrowRight,
  ShieldAlert,
  BookOpen
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  ORGANES_CHAIN_MEN,
  OrganeVillageOperationalRecord,
  HAZARDS_ESU_NIGER
} from '../../../data/nigerTerritorialCrisisReferralData';
import { COMMUNES_NIGER_DATA } from '../../../data/communesNigerData';
import { EsuReferralStorageService } from '../../../services/esuReferralStorageService';
import {
  RichMultiSectionForm,
  RichFormField,
  RichFormSection
} from '../../forms/RichMultiSectionForm';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../../services/tableExportService';
import { SpeechDictationButton } from '../../common/SpeechDictationButton';

interface ModuleGouvernanceTerritorialeVillagesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

type TerrTab = 'CHAINE' | 'VILLAGES' | 'INSPECTIONS' | 'FICHE30' | 'RAPPORTS';

const TERR_FORM_SECTIONS: RichFormSection[] = [
  {
    id: 'SEC_HIER',
    titre: 'Rattachement Organique & Administratif MEN',
    description: 'Positionnement exact de l\'établissement dans la chaîne du Ministère jusqu\'à la commune et au secteur pédagogique.'
  },
  {
    id: 'SEC_LOC',
    titre: 'Localité, Village / Campement & Géolocalisation',
    description: 'Identification géographique du village, hameau, campement nomade ou site d\'accueil PDI et connectivité.'
  },
  {
    id: 'SEC_INFRA',
    titre: 'Capacités Physiques, Salles, Paillotes & WASH',
    description: 'État des salles en dur, classes en paillotes, abris temporaires ETA, eau potable et latrines séparées F/G.'
  },
  {
    id: 'SEC_EFF',
    titre: 'Effectifs Élèves (y compris Réfugiés/PDI) & Corps Enseignant',
    description: 'Données démographiques scolaires, parité filles/garçons et personnel actif sur le terrain.'
  },
  {
    id: 'SEC_SEC',
    titre: 'Exposition Aléas, Sécurité, Gouvernance CGDES & Relais Local',
    description: 'Qualification du risque sécuritaire ou climatique, cantine, fonctionnement CGDES et coordonnées du répondant.'
  }
];

const TERR_FORM_FIELDS: RichFormField[] = [
  { key: 'codeUnite', label: '1. Code Unité / Code INE Établissement', type: 'text', sectionId: 'SEC_HIER', required: true, placeholder: 'Ex: TIL-TOR-MAK-012' },
  {
    key: 'region',
    label: '2. Région / DREN de Rattachement',
    type: 'select',
    sectionId: 'SEC_HIER',
    required: true,
    defaultValue: 'Tillabéri',
    options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => ({ value: r, label: `DREN ${r}` }))
  },
  { key: 'departement', label: '3. Département / DDEP', type: 'text', sectionId: 'SEC_HIER', required: true, placeholder: 'Ex: Torodi, Bosso, Bilma...' },
  { key: 'commune', label: '4. Commune (Urbaine / Rurale)', type: 'text', sectionId: 'SEC_HIER', required: true, placeholder: 'Ex: Commune Rurale de Makalondi' },
  {
    key: 'inspectionRattachement',
    label: '5. Type d\'Inspection de Tutelle',
    type: 'select',
    sectionId: 'SEC_HIER',
    required: true,
    defaultValue: 'ICEP',
    options: [
      { value: 'ICEP', label: 'ICEP (Enseignement Primaire)' },
      { value: 'IESG', label: 'IESG (Enseignement Secondaire Général)' },
      { value: 'IAENF', label: 'IAENF (Alphabétisation & Éd. Non Formelle)' },
      { value: 'IEFA', label: 'IEFA (Enseignement Franco-Arabe / Medersa)' }
    ]
  },
  { key: 'nomInspection', label: '6. Circonscription d\'Inspection Exacte', type: 'text', sectionId: 'SEC_HIER', required: true, placeholder: 'Ex: ICEP Torodi' },
  { key: 'secteurPedagogique', label: '7. Secteur Pédagogique / UP', type: 'text', sectionId: 'SEC_LOC', required: true, placeholder: 'Ex: Secteur Pédagogique Makalondi' },
  {
    key: 'localiteType',
    label: '8. Typologie de la Localité',
    type: 'select',
    sectionId: 'SEC_LOC',
    required: true,
    defaultValue: 'VILLAGE',
    options: [
      { value: 'VILLAGE', label: 'Village administratif' },
      { value: 'HAMEAU', label: 'Hameau / Écart isolé' },
      { value: 'CAMPEMENT_NOMADE', label: 'Campement nomade / Transhumant' },
      { value: 'SITE_PDI', label: 'Site d\'accueil PDI / Réfugiés' },
      { value: 'QUARTIER_URBAIN', label: 'Quartier urbain / Périurbain' }
    ]
  },
  { key: 'nomLocalite', label: '9. Nom exact du Village / Hameau / Site', type: 'text', sectionId: 'SEC_LOC', required: true, placeholder: 'Ex: Diagoga' },
  { key: 'nomEtablissement', label: '10. Dénomination Officielle de l\'École / Centre', type: 'text', sectionId: 'SEC_LOC', required: true, placeholder: 'Ex: École Primaire Diagoga 1', colSpan: 2 },
  {
    key: 'typesCycles',
    label: '11. Cycles & Structures Dispensés (Multi-choix)',
    type: 'checkboxGroup',
    sectionId: 'SEC_LOC',
    required: true,
    defaultValue: ['PRIMAIRE'],
    options: [
      { value: 'PRESCOLAIRE', label: 'Préscolaire' },
      { value: 'PRIMAIRE', label: 'Primaire (CI-CM2)' },
      { value: 'COLLEGE_CEG', label: 'Collège / CEG (6e-3e)' },
      { value: 'LYCEE', label: 'Lycée (2nde-Tle)' },
      { value: 'MEDERSA', label: 'Medersa / Franco-Arabe' },
      { value: 'CENTRE_AENF_PASSERELLE', label: 'Centre AENF / Passerelle' },
      { value: 'ETA_URGENCE', label: 'Espace Temporaire ETA' }
    ],
    colSpan: 3
  },
  { key: 'latitude', label: '12. Latitude GPS (Décimal)', type: 'number', sectionId: 'SEC_LOC', defaultValue: 13.51 },
  { key: 'longitude', label: '13. Longitude GPS (Décimal)', type: 'number', sectionId: 'SEC_LOC', defaultValue: 2.11 },
  {
    key: 'connectivite',
    label: '14. Couverture Réseau & Transmission',
    type: 'select',
    sectionId: 'SEC_LOC',
    required: true,
    defaultValue: 'ZONE_BLANCHE_SMS',
    options: [
      { value: '4G_FIBRE', label: '4G / Fibre opérationnelle' },
      { value: 'VSAT_SOLAIRE', label: 'Terminal VSAT Solaire' },
      { value: 'ZONE_BLANCHE_SMS', label: 'Zone Blanche · Relais SMS / Offline' },
      { value: 'HORS_LIGNE_TOTAL', label: 'Enclavement Total · Collecte Papier/Courrier' }
    ]
  },
  { key: 'sallesDur', label: '15. Nombre de Salles en Matériaux Définitifs (Dur)', type: 'number', sectionId: 'SEC_INFRA', defaultValue: 3 },
  { key: 'sallesPaillotes', label: '16. Nombre de Classes en Paillotes / Hangars', type: 'number', sectionId: 'SEC_INFRA', defaultValue: 2 },
  { key: 'etatMobilier', label: '17. Déficit estimé en Tables-Bancs (Unités)', type: 'number', sectionId: 'SEC_INFRA', defaultValue: 25 },
  { key: 'pointEauPotable', label: '18. Accès Eau Potable Fonctionnel (Forage/Borne)', type: 'checkbox', sectionId: 'SEC_INFRA', defaultValue: true, helperText: 'Oui — Point d\'eau actif sur site ou < 200m' },
  { key: 'latrinesSeparationFG', label: '19. Latrines Séparées Filles / Garçons Conformes WASH', type: 'checkbox', sectionId: 'SEC_INFRA', defaultValue: true, helperText: 'Oui — Blocs sanitaires distincts fonctionnels' },
  { key: 'electrificationSolaire', label: '20. Kit Électrification Solaire / Éclairage Pédagogique', type: 'checkbox', sectionId: 'SEC_INFRA', defaultValue: false, helperText: 'Oui — Panneaux solaires opérationnels' },
  { key: 'elevesTotal', label: '21. Effectif Total Élèves Inscrits', type: 'number', sectionId: 'SEC_EFF', required: true, defaultValue: 180 },
  { key: 'elevesFilles', label: '22. Effectif Filles Inscrits', type: 'number', sectionId: 'SEC_EFF', required: true, defaultValue: 88 },
  { key: 'elevesPdiRefugies', label: '23. Dont Élèves PDI ou Réfugiés Accueillis', type: 'number', sectionId: 'SEC_EFF', defaultValue: 35 },
  { key: 'enseignantsActifs', label: '24. Nombre d\'Enseignants Présents au Poste', type: 'number', sectionId: 'SEC_EFF', required: true, defaultValue: 4 },
  {
    key: 'zoneSecurite',
    label: '25. Niveau d\'Alerte Sécuritaire & Accessibilité',
    type: 'select',
    sectionId: 'SEC_SEC',
    required: true,
    defaultValue: 'ORANGE_VIGILANCE',
    options: [
      { value: 'VERTE_NORMALE', label: 'Zone Verte · Accès normal et sûr' },
      { value: 'ORANGE_VIGILANCE', label: 'Zone Orange · Vigilance / Aléa saisonnier' },
      { value: 'ROUGE_CRITIQUE', label: 'Zone Rouge · Conflit / Menace / Enclavement critique' }
    ]
  },
  {
    key: 'aleaDominant',
    label: '26. Aléa / Risque Dominant de la Localité',
    type: 'select',
    sectionId: 'SEC_SEC',
    required: true,
    defaultValue: 'AUCUN',
    options: [
      { value: 'AUCUN', label: 'Aucun aléa actif' },
      ...HAZARDS_ESU_NIGER.map(h => ({ value: h.code, label: h.label }))
    ]
  },
  {
    key: 'statutFonctionnement',
    label: '27. Statut Actuel de Continuité des Cours',
    type: 'select',
    sectionId: 'SEC_SEC',
    required: true,
    defaultValue: 'OUVERT_NORMAL',
    options: [
      { value: 'OUVERT_NORMAL', label: 'Ouvert · Rythme normal' },
      { value: 'OUVERT_DOUBLE_FLUX', label: 'Ouvert · Double vacation (accueil PDI)' },
      { value: 'RELOCALISE_ETA', label: 'Relocalisé en Espace Temporaire (ETA)' },
      { value: 'FERME_TEMPORAIRE', label: 'Fermé temporairement (Cours radio/fascicules)' }
    ]
  },
  { key: 'cantineActive', label: '28. Cantine Scolaire / Rations PAM Actives', type: 'checkbox', sectionId: 'SEC_SEC', defaultValue: true, helperText: 'Oui — Repas scolaires servis' },
  { key: 'cogesActif', label: '29. Comité CGDES / COGES Élu et Opérationnel', type: 'checkbox', sectionId: 'SEC_SEC', defaultValue: true, helperText: 'Oui — CGDES actif avec représentants parents' },
  { key: 'responsableLocal', label: '30a. Directeur / Responsable Local & Téléphone Urgence', type: 'text', sectionId: 'SEC_SEC', required: true, placeholder: 'Ex: M. Ali Seydou (+227 96 XX XX XX)' },
  { key: 'observations', label: '30b. Observations Terrain & Besoins Prioritaires de Proximité', type: 'textarea', sectionId: 'SEC_SEC', colSpan: 3, placeholder: 'Décrivez l\'accessibilité piste, besoins en tentes, maîtres ou appui interministériel...' }
];

export const ModuleGouvernanceTerritorialeVillages: React.FC<ModuleGouvernanceTerritorialeVillagesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<TerrTab>('CHAINE');
  const [records, setRecords] = useState<OrganeVillageOperationalRecord[]>(() =>
    EsuReferralStorageService.getOrganesVillages()
  );
  const [selectedTierId, setSelectedTierId] = useState<string>('TIER-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [cycleFilter, setCycleFilter] = useState('ALL');
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState<OrganeVillageOperationalRecord | null>(null);
  const [communeInspectRegion, setCommuneInspectRegion] = useState<string>('Tillabéri');

  React.useEffect(() => {
    const refresh = () => setRecords(EsuReferralStorageService.getOrganesVillages());
    window.addEventListener('sigea:esu_data_updated', refresh);
    return () => window.removeEventListener('sigea:esu_data_updated', refresh);
  }, []);

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'terr_chaine') setActiveTab('CHAINE');
    else if (activeSubModule === 'terr_villages') setActiveTab('VILLAGES');
    else if (activeSubModule === 'terr_inspections') setActiveTab('INSPECTIONS');
    else if (activeSubModule === 'terr_fiche30') setActiveTab('FICHE30');
    else if (activeSubModule === 'terr_rapports') setActiveTab('RAPPORTS');
  }, [activeSubModule]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return records.filter(r => {
      if (regionFilter !== 'ALL' && r.region !== regionFilter) return false;
      if (zoneFilter !== 'ALL' && r.zoneSecurite !== zoneFilter) return false;
      if (cycleFilter !== 'ALL' && !r.typesCycles.includes(cycleFilter as any)) return false;
      if (!q) return true;
      return (
        r.nomEtablissement.toLowerCase().includes(q) ||
        r.nomLocalite.toLowerCase().includes(q) ||
        r.commune.toLowerCase().includes(q) ||
        r.departement.toLowerCase().includes(q) ||
        r.secteurPedagogique.toLowerCase().includes(q) ||
        r.codeUnite.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, regionFilter, zoneFilter, cycleFilter]);

  const kpis = useMemo(() => {
    const totalEleves = records.reduce((s, r) => s + r.elevesTotal, 0);
    const totalPdi = records.reduce((s, r) => s + r.elevesPdiRefugies, 0);
    const zoneBlanche = records.filter(r => r.connectivite === 'ZONE_BLANCHE_SMS' || r.connectivite === 'HORS_LIGNE_TOTAL').length;
    const zoneRouge = records.filter(r => r.zoneSecurite === 'ROUGE_CRITIQUE').length;
    const totalVillagesRef = COMMUNES_NIGER_DATA.reduce((acc, c) => acc + c.villagesPrincipaux.length, 0);
    return {
      communesCouvertes: COMMUNES_NIGER_DATA.length,
      villagesReferentiel: totalVillagesRef,
      totalEleves,
      totalPdi,
      zoneBlanche,
      zoneRouge
    };
  }, [records]);

  const communesRegionSample = useMemo(() => {
    return COMMUNES_NIGER_DATA.filter(c => c.region === communeInspectRegion);
  }, [communeInspectRegion]);

  const selectedTier = useMemo(
    () => ORGANES_CHAIN_MEN.find(t => t.id === selectedTierId) || ORGANES_CHAIN_MEN[0],
    [selectedTierId]
  );

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'Répertoire Opérationnel des Organes MEN, Communes & Écoles de Villages',
      subtitle: 'Couverture nationale du Cabinet jusqu\'aux hameaux, campements et sites d\'accueil',
      category: 'Gouvernance Territoriale & Carte Scolaire',
      referenceCode: 'MEN-TERR-2026',
      legalBase: 'Loi 98-12 & Loi 2002-014 (256+ Communes & Démembrements MEN)',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'Code Unité', key: 'codeUnite', width: 28 },
        { header: 'Région / DDEP', key: 'regionDept', width: 32 },
        { header: 'Commune & Village', key: 'communeVillage', width: 42 },
        { header: 'Établissement', key: 'nomEtablissement', width: 45 },
        { header: 'Élèves (PDI)', key: 'effectifs', width: 25 },
        { header: 'Statut & Réseau', key: 'statut', width: 35 }
      ],
      data: filteredRecords.map(r => ({
        codeUnite: r.codeUnite,
        regionDept: `${r.region} · ${r.departement}`,
        communeVillage: `${r.commune} / ${r.nomLocalite}`,
        nomEtablissement: r.nomEtablissement,
        effectifs: `${r.elevesTotal} (${r.elevesPdiRefugies} PDI)`,
        statut: `${r.statutFonctionnement} · ${r.connectivite}`
      })),
      metrics: [
        { label: 'Communes Niger', value: kpis.communesCouvertes },
        { label: 'Villages Réf.', value: kpis.villagesReferentiel },
        { label: 'Unités Actives', value: filteredRecords.length },
        { label: 'Zones Blanches', value: kpis.zoneBlanche }
      ],
      filename: `SIGEA_Organes_Villages_${new Date().toISOString().split('T')[0]}`,
      themeColor: 'EMERAUDE'
    });
  };

  const handleExportExcel = () => {
    TableDataExportService.exportToExcel({
      filename: `SIGEA_Territorial_Villages_${new Date().toISOString().split('T')[0]}`,
      title: 'Organes MEN, Communes et Écoles de Villages',
      sheetName: 'Villages_Scolaires',
      data: filteredRecords.map(r => ({
        Code: r.codeUnite,
        Region: r.region,
        Departement: r.departement,
        Commune: r.commune,
        Secteur: r.secteurPedagogique,
        Localite: r.nomLocalite,
        TypeLocalite: r.localiteType,
        Etablissement: r.nomEtablissement,
        Inspection: `${r.inspectionRattachement} ${r.nomInspection}`,
        Cycles: r.typesCycles.join(', '),
        ElevesTotal: r.elevesTotal,
        ElevesFilles: r.elevesFilles,
        ElevesPDI_Refugies: r.elevesPdiRefugies,
        Enseignants: r.enseignantsActifs,
        SallesDur: r.sallesDur,
        Paillotes: r.sallesPaillotes,
        ZoneSecurite: r.zoneSecurite,
        Connectivite: r.connectivite,
        Responsable: r.responsableLocal
      }))
    });
  };

  return (
    <div className="space-y-5">
      {/* En-tête Institutionnel à Contraste Élevé (Clair / Sombre / OS) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span>MINISTÈRE DE L'ÉDUCATION NATIONALE</span>
              <span>·</span>
              <span>CHAÎNE TERRITORIALE COMPLÈTE (8 TIERS)</span>
              <span>·</span>
              <span>256+ COMMUNES &amp; VILLAGES</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <Compass className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              Gouvernance des Organes du MEN, Communes &amp; Écoles de Villages
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Pilotage hiérarchique et opérationnel de bout en bout : Cabinet Central, Directions Techniques, 8 DREN, 67 DDEP, Inspections (ICEP/IESG/IAENF/IEFA), Communes, Secteurs Pédagogiques et jusqu'au plus petit village, hameau ou campement nomade disposant d'une école.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Excel
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              PDF Officiel
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('FICHE30')}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Saisir Fiche Village (30 Champs)
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Communes Couvertes</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{kpis.communesCouvertes}</div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">8 DREN · 67 DDEP</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Villages Référentiel</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{kpis.villagesReferentiel}+</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Villages &amp; hameaux</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Unités Suivies</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{records.length}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Fiches F-TERR-30</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Élèves Consolidés</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{kpis.totalEleves.toLocaleString('fr-FR')}</div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">{kpis.totalPdi.toLocaleString('fr-FR')} PDI/Réf.</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Zones Blanches SMS</div>
            <div className="text-xl font-black font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">{kpis.zoneBlanche}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Sync différée / SMS</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Alerte Rouge Sécurité</div>
            <div className="text-xl font-black font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-0.5">{kpis.zoneRouge}</div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold">Escorte / ETA activés</div>
          </div>
        </div>
      </div>

      {/* Navigation Sous-Modules */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 gap-y-1 ">
        {[
          { id: 'CHAINE', label: '1. Chaîne des Organes MEN (8 Niveaux)', icon: <Network className="w-4 h-4" /> },
          { id: 'VILLAGES', label: `2. Registre Villages, Hameaux & Écoles (${records.length})`, icon: <MapPin className="w-4 h-4" /> },
          { id: 'INSPECTIONS', label: '3. Inspections, Secteurs & 256 Communes', icon: <Building2 className="w-4 h-4" /> },
          { id: 'FICHE30', label: '4. Fiche Complète Organe/Village (30 Champs)', icon: <Plus className="w-4 h-4" /> },
          { id: 'RAPPORTS', label: '5. Synthèses & Couverture Territoriale', icon: <BookOpen className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as TerrTab)}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-emerald-600 text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1 : CHAINE DES 8 ORGANES */}
      {activeTab === 'CHAINE' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2.5">
            {ORGANES_CHAIN_MEN.map(tier => {
              const active = tier.id === selectedTierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400">
                      <span>NIVEAU {tier.ordre}</span>
                      <span>·</span>
                      <span>{tier.sigle}</span>
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {tier.titre}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {tier.effectifNational}
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 shrink-0 mt-1 ${active ? 'text-emerald-600' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-5">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                TIER {selectedTier.ordre} / 8 · {selectedTier.sigle} · {selectedTier.baseLegale}
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                {selectedTier.titre}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Rattachement hiérarchique direct : <span className="font-bold text-slate-900 dark:text-white">{selectedTier.rattachementSuperieur}</span>
              </p>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Prérogatives &amp; Missions Opérationnelles
              </h3>
              <ul className="space-y-2">
                {selectedTier.prerogativesPrincipales.map((p, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <h4 className="text-xs font-black text-slate-900 dark:text-white mb-2">
                  Structures &amp; Organes Déployés
                </h4>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {selectedTier.exemplesStructures.map((s, idx) => (
                    <li key={idx}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <h4 className="text-xs font-black text-slate-900 dark:text-white mb-2">
                  Canaux de Remontée &amp; Résilience
                </h4>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {selectedTier.canauxRemontee.map((c, idx) => (
                    <li key={idx}>• {c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('VILLAGES')}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                Voir les Écoles de Villages Rattachées
              </button>
              {onNavigateToModule && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateToModule('CRISES_URGENCE', 'cri_veille')}
                    className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs font-bold cursor-pointer"
                  >
                    Ouvrir Cellule Crises Multi-Aléas
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_guichet')}
                    className="px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-bold cursor-pointer"
                  >
                    Passerelles Autres Ministères
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2 : REGISTRE VILLAGES & HAMEAUX */}
      {activeTab === 'VILLAGES' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher village, hameau, commune, école ou code..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <SpeechDictationButton size="sm" iconOnly onTranscript={t => setSearchQuery(t)} />
            </div>

            <select
              value={regionFilter}
              onChange={e => setRegionFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Toutes les 8 Régions</option>
              {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
                <option key={r} value={r}>DREN {r}</option>
              ))}
            </select>

            <select
              value={cycleFilter}
              onChange={e => setCycleFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous Cycles MEN</option>
              <option value="PRESCOLAIRE">Préscolaire</option>
              <option value="PRIMAIRE">Primaire</option>
              <option value="COLLEGE_CEG">Collège / CEG</option>
              <option value="LYCEE">Lycée</option>
              <option value="MEDERSA">Medersa / Franco-Arabe</option>
              <option value="CENTRE_AENF_PASSERELLE">Centre AENF / Passerelle</option>
            </select>

            <select
              value={zoneFilter}
              onChange={e => setZoneFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Toutes Zones Sécurité</option>
              <option value="VERTE_NORMALE">Zone Verte</option>
              <option value="ORANGE_VIGILANCE">Zone Orange</option>
              <option value="ROUGE_CRITIQUE">Zone Rouge</option>
            </select>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-black uppercase text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-3">Code / Rattachement</th>
                    <th className="py-3 px-3">Commune · Village / Site</th>
                    <th className="py-3 px-3">Établissement &amp; Cycles</th>
                    <th className="py-3 px-3 text-right">Élèves (PDI)</th>
                    <th className="py-3 px-3">Réseau &amp; Sécurité</th>
                    <th className="py-3 px-3">Statut Cours</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredRecords.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-slate-900 dark:text-white">{r.codeUnite}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          {r.region} · {r.departement} · {r.inspectionRattachement}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{r.nomLocalite}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          Commune {r.commune} · {r.localiteType}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{r.nomEtablissement}</div>
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          {r.typesCycles.join(' · ')}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <div className="font-black text-slate-900 dark:text-white">{r.elevesTotal}</div>
                        <div className="text-[11px] text-amber-700 dark:text-amber-400">
                          {r.elevesPdiRefugies} PDI/Réf.
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className={`font-bold ${
                          r.zoneSecurite === 'ROUGE_CRITIQUE'
                            ? 'text-rose-700 dark:text-rose-400'
                            : r.zoneSecurite === 'ORANGE_VIGILANCE'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}>
                          {r.zoneSecurite}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          {r.connectivite.includes('ZONE_BLANCHE') ? <WifiOff className="w-3 h-3 text-amber-600" /> : <Wifi className="w-3 h-3 text-emerald-600" />}
                          <span>{r.connectivite}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{r.statutFonctionnement}</span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(r)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Détails
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                        Aucune unité village/établissement ne correspond aux filtres sélectionnés.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3 : INSPECTIONS, SECTEURS & 256 COMMUNES */}
      {activeTab === 'INSPECTIONS' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Explorateur Référentiel des 256+ Communes &amp; Villages Scolaires (par DREN)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Vue directe des communes rattachées aux DREN/DDEP/ICEP et des villages ou hameaux recensés.
              </p>
            </div>
            <select
              value={communeInspectRegion}
              onChange={e => setCommuneInspectRegion(e.target.value)}
              className="px-3 py-2 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
                <option key={r} value={r}>Région {r}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {communesRegionSample.map(c => (
              <div key={c.codeCommune} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-bold">
                      {c.codeCommune} · {c.type}
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-white">{c.nom}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      DDEP {c.departement} · {c.icepRattachement}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs">
                    <div className="font-black text-emerald-700 dark:text-emerald-400">{c.nombreEtablissementsTotal} éc.</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">{c.effectifElevesCommune.toLocaleString('fr-FR')} él.</div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Villages rattachés ({c.villagesPrincipaux.length}) :
                  </div>
                  <div className="space-y-1">
                    {c.villagesPrincipaux.slice(0, 4).map(v => (
                      <div key={v.codeVillage} className="flex items-center justify-between text-[11px] text-slate-700 dark:text-slate-300">
                        <span>• {v.nom} ({v.nombreEcoles} éc.)</span>
                        <span className="font-mono tabular-nums">{v.effectifTotalEleves} él.</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4 : FICHE 30 CHAMPS */}
      {activeTab === 'FICHE30' && (
        <RichMultiSectionForm
          formCode="F-TERR-30"
          title="Fiche Détaillée Organe Déconcentré, Commune & École de Village / Campement"
          subtitle="Saisie complète à 30+ champs pour l'enrôlement et la supervision de proximité jusqu'au dernier village"
          legalBasis="Loi 98-12 & Loi 2002-014 (Transfert Éducation aux Communes)"
          sections={TERR_FORM_SECTIONS}
          fields={TERR_FORM_FIELDS}
          currentUser={currentUser}
          submitLabel="Enregistrer Unité Village & Sceller WORM"
          onSubmitForm={vals => {
            const respStr = String(vals.responsableLocal || '');
            const phoneMatch = respStr.match(/\+?\d[\d\s]{6,}/);
            EsuReferralStorageService.addOrganeVillage(
              {
                codeUnite: vals.codeUnite,
                region: vals.region,
                departement: vals.departement,
                commune: vals.commune,
                secteurPedagogique: vals.secteurPedagogique,
                localiteType: vals.localiteType,
                nomLocalite: vals.nomLocalite,
                nomEtablissement: vals.nomEtablissement,
                typesCycles: Array.isArray(vals.typesCycles) ? vals.typesCycles : ['PRIMAIRE'],
                inspectionRattachement: vals.inspectionRattachement || 'ICEP',
                nomInspection: vals.nomInspection,
                zoneSecurite: vals.zoneSecurite,
                aleaDominant: vals.aleaDominant,
                connectivite: vals.connectivite,
                statutFonctionnement: vals.statutFonctionnement,
                elevesTotal: Number(vals.elevesTotal || 0),
                elevesFilles: Number(vals.elevesFilles || 0),
                elevesPdiRefugies: Number(vals.elevesPdiRefugies || 0),
                enseignantsActifs: Number(vals.enseignantsActifs || 0),
                sallesDur: Number(vals.sallesDur || 0),
                sallesPaillotes: Number(vals.sallesPaillotes || 0),
                latrinesSeparationFG: Boolean(vals.latrinesSeparationFG),
                pointEauPotable: Boolean(vals.pointEauPotable),
                cantineActive: Boolean(vals.cantineActive),
                cogesActif: Boolean(vals.cogesActif),
                responsableLocal: vals.responsableLocal,
                telephoneUrgence: phoneMatch ? phoneMatch[0] : '+227 96 00 00 00',
                latitude: Number(vals.latitude || 13.5),
                longitude: Number(vals.longitude || 2.1),
                observations: vals.observations || 'Enregistrement terrain validé.',
                derniereMaj: new Date().toISOString().split('T')[0]
              },
              currentUser
            );
            setRecords(EsuReferralStorageService.getOrganesVillages());
          }}
        />
      )}

      {/* TAB 5 : SYNTHESES & RAPPORTS */}
      {activeTab === 'RAPPORTS' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Consolidation Territoriale par DREN &amp; Préparation Rapports ESU
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Agrégation des communes, unités suivies, paillotes, élèves PDI et zones blanches nécessitant un relais SMS.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Exporter Rapport Territorial PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(reg => {
              const regComs = COMMUNES_NIGER_DATA.filter(c => c.region === reg);
              const regUnits = records.filter(r => r.region === reg);
              const regPdi = regUnits.reduce((s, r) => s + r.elevesPdiRefugies, 0);
              return (
                <div key={reg} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="text-sm font-black text-slate-900 dark:text-white">DREN {reg}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    Communes : <span className="font-bold text-slate-900 dark:text-white">{regComs.length}</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    Unités Villages Suivies : <span className="font-bold text-slate-900 dark:text-white">{regUnits.length}</span>
                  </div>
                  <div className="text-xs text-amber-700 dark:text-amber-400 font-mono tabular-nums font-bold">
                    Élèves PDI/Réfugiés : {regPdi}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL DETAIL UNITE VILLAGE */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {selectedRecord.codeUnite} · {selectedRecord.region} · {selectedRecord.departement}
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {selectedRecord.nomEtablissement}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {selectedRecord.nomLocalite} ({selectedRecord.commune}) · {selectedRecord.secteurPedagogique}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Effectif Total</div>
                <div className="font-black text-base font-mono tabular-nums text-slate-900 dark:text-white">{selectedRecord.elevesTotal}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Dont Filles</div>
                <div className="font-black text-base font-mono tabular-nums text-slate-900 dark:text-white">{selectedRecord.elevesFilles}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Réfugiés / PDI</div>
                <div className="font-black text-base font-mono tabular-nums text-amber-700 dark:text-amber-400">{selectedRecord.elevesPdiRefugies}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Salles Dur / Paillotes</div>
                <div className="font-black text-sm font-mono tabular-nums text-slate-900 dark:text-white">{selectedRecord.sallesDur} dur · {selectedRecord.sallesPaillotes} paillotes</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Eau &amp; Latrines F/G</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedRecord.pointEauPotable ? 'Eau OK' : 'Sans Eau'} · {selectedRecord.latrinesSeparationFG ? 'WASH OK' : 'Déficit WASH'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Répondant Local</div>
                <div className="font-bold text-slate-900 dark:text-white">{selectedRecord.responsableLocal}</div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-white">Observations terrain : </span>
              {selectedRecord.observations}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              {onNavigateToModule && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecord(null);
                      onNavigateToModule('SCOLARISATION_REFUGIES_PDI', 'pdi_registre');
                    }}
                    className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Gérer Élèves PDI du Site
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecord(null);
                      onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_fiche30');
                    }}
                    className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Référer Besoin vers Ministère Partenaire
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
