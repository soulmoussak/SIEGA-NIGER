import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  FileDown,
  FileWarning,
  Filter,
  Layers,
  MapPin,
  Plus,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  Tent,
  Users,
  X
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ActiveModuleId } from '../layout/Sidebar';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { VeilleIntelligenceService } from '../../services/veilleIntelligenceService';
import {
  CategorieIncidentSecuritaire,
  ConflictZoneAlert,
  GraviteIncident,
  NigerRegion,
  NiveauVulnerabiliteEcole,
  PdiTerritorialSite,
  SchoolSecurityIncidentReport,
  SeveriteAlerteConflit,
  StatutAlerteConflit,
  StatutTraitementIncident,
  TypeMenaceConflit,
  VulnerableSchoolGeoNode
} from '../../data/resilienceIntelligenceData';
import {
  D3VeilleVulnerabiliteMap,
  VeilleMapLayersState
} from '../sig/D3VeilleVulnerabiliteMap';

interface ModuleVeilleIntelligenceScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenDelegationModal?: () => void;
  onOpenInterconnectionModal?: () => void;
}

type VeilleTab = 'CARTOGRAPHIE' | 'CONFLITS' | 'PDI' | 'INCIDENTS';

const REGIONS_NIGER: NigerRegion[] = [
  'Tillabéri',
  'Diffa',
  'Tahoua',
  'Maradi',
  'Niamey',
  'Dosso',
  'Zinder',
  'Agadez'
];

const REGION_COORDS: Record<NigerRegion, { lat: number; lng: number }> = {
  Tillabéri: { lat: 14.2071, lng: 1.4542 },
  Diffa: { lat: 13.3154, lng: 12.6113 },
  Tahoua: { lat: 15.85, lng: 5.2692 },
  Maradi: { lat: 13.5, lng: 7.1017 },
  Niamey: { lat: 13.5116, lng: 2.1254 },
  Dosso: { lat: 13.049, lng: 3.1937 },
  Zinder: { lat: 13.8072, lng: 8.9881 },
  Agadez: { lat: 16.9706, lng: 7.9899 }
};

export const ModuleVeilleIntelligenceScolaire: React.FC<
  ModuleVeilleIntelligenceScolaireProps
> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule,
  onOpenDelegationModal,
  onOpenInterconnectionModal
}) => {
  const { theme, isDarkMode } = useSahelianTheme();

  const mapSubModuleToTab = (sub?: string): VeilleTab => {
    if (sub === 'veille_conflits') return 'CONFLITS';
    if (sub === 'veille_pdi') return 'PDI';
    if (sub === 'veille_incidents') return 'INCIDENTS';
    return 'CARTOGRAPHIE';
  };

  const [activeTab, setActiveTab] = useState<VeilleTab>(() =>
    mapSubModuleToTab(activeSubModule)
  );
  const [regionFilter, setRegionFilter] = useState<string>('TOUTES');
  const [vulnerabilityFilter, setVulnerabilityFilter] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Données chargées via VeilleIntelligenceService
  const [conflictAlerts, setConflictAlerts] = useState<ConflictZoneAlert[]>(() =>
    VeilleIntelligenceService.getConflictAlerts()
  );
  const [pdiSites] = useState<PdiTerritorialSite[]>(() =>
    VeilleIntelligenceService.getPdiSites()
  );
  const [incidents, setIncidents] = useState<SchoolSecurityIncidentReport[]>(() =>
    VeilleIntelligenceService.getSecurityIncidents()
  );
  const [vulnerableSchools] = useState<VulnerableSchoolGeoNode[]>(() =>
    VeilleIntelligenceService.getVulnerableSchoolsGeo()
  );
  const [communeResilience] = useState(() =>
    VeilleIntelligenceService.getCommuneResilienceKpis()
  );

  // Sélection sur la carte interactive
  const [selectedSchool, setSelectedSchool] = useState<VulnerableSchoolGeoNode | null>(
    () => vulnerableSchools[0] || null
  );
  const [layers, setLayers] = useState<VeilleMapLayersState>({
    showSchools: true,
    showConflictAlerts: true,
    showPdiSites: true,
    showIncidents: true
  });

  // Modales de création d'alerte conflit & incident sécuritaire
  const [isNewAlertModalOpen, setIsNewAlertModalOpen] = useState(false);
  const [isNewIncidentModalOpen, setIsNewIncidentModalOpen] = useState(false);

  const [alertForm, setAlertForm] = useState<{
    region: NigerRegion;
    departement: string;
    commune: string;
    localite: string;
    typeMenace: TypeMenaceConflit;
    severite: SeveriteAlerteConflit;
    source: string;
    ecolesAffectees: number;
    elevesExposes: number;
    enseignantsExposes: number;
    resumeSituation: string;
    mesureImmediate: string;
    etaActivee: boolean;
  }>({
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    localite: '',
    typeMenace: 'MENACE_FERMETURE',
    severite: 'ELEVEE',
    source: 'ICEP Circonscription',
    ecolesAffectees: 2,
    elevesExposes: 380,
    enseignantsExposes: 8,
    resumeSituation: '',
    mesureImmediate: '',
    etaActivee: true
  });

  const [incidentForm, setIncidentForm] = useState<{
    region: NigerRegion;
    departement: string;
    commune: string;
    etablissementCode: string;
    etablissementNom: string;
    categorie: CategorieIncidentSecuritaire;
    gravite: GraviteIncident;
    elevesImpactes: number;
    personnelImpacte: number;
    degatsMateriels: string;
    description: string;
    actionsEntreprises: string;
  }>({
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    etablissementCode: 'UEI-TIL-0412',
    etablissementNom: 'École Primaire Tiloa Nord',
    categorie: 'MENACE_ENSEIGNANTS',
    gravite: 'P1_GRAVE',
    elevesImpactes: 240,
    personnelImpacte: 5,
    degatsMateriels: 'Aucun dégât matériel majeur constaté',
    description: '',
    actionsEntreprises: ''
  });

  // Synchronisation avec la barre latérale
  useEffect(() => {
    if (activeSubModule === 'veille_carte') setActiveTab('CARTOGRAPHIE');
    else if (activeSubModule === 'veille_conflits') setActiveTab('CONFLITS');
    else if (activeSubModule === 'veille_pdi') setActiveTab('PDI');
    else if (activeSubModule === 'veille_incidents') setActiveTab('INCIDENTS');
  }, [activeSubModule]);

  const showNotice = (msg: string) => {
    setNoticeMessage(msg);
    setTimeout(() => setNoticeMessage(null), 4000);
  };

  // Filtrage territorial transversal
  const filteredSchools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vulnerableSchools.filter((s) => {
      const okRegion = regionFilter === 'TOUTES' || s.region === regionFilter;
      const okVuln =
        vulnerabilityFilter === 'TOUS' || s.niveauVulnerabilite === vulnerabilityFilter;
      const okSearch =
        !q ||
        s.nomEtablissement.toLowerCase().includes(q) ||
        s.commune.toLowerCase().includes(q) ||
        s.codeUEI.toLowerCase().includes(q) ||
        s.village.toLowerCase().includes(q);
      return okRegion && okVuln && okSearch;
    });
  }, [vulnerableSchools, regionFilter, vulnerabilityFilter, searchQuery]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conflictAlerts.filter((a) => {
      const okRegion = regionFilter === 'TOUTES' || a.region === regionFilter;
      const okSearch =
        !q ||
        a.commune.toLowerCase().includes(q) ||
        a.localite.toLowerCase().includes(q) ||
        a.codeAlerte.toLowerCase().includes(q) ||
        a.resumeSituation.toLowerCase().includes(q);
      return okRegion && okSearch;
    });
  }, [conflictAlerts, regionFilter, searchQuery]);

  const filteredPdiSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pdiSites.filter((p) => {
      const okRegion = regionFilter === 'TOUTES' || p.region === regionFilter;
      const okSearch =
        !q ||
        p.nomSite.toLowerCase().includes(q) ||
        p.commune.toLowerCase().includes(q) ||
        p.codeSite.toLowerCase().includes(q);
      return okRegion && okSearch;
    });
  }, [pdiSites, regionFilter, searchQuery]);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return incidents.filter((inc) => {
      const okRegion = regionFilter === 'TOUTES' || inc.region === regionFilter;
      const okSearch =
        !q ||
        inc.etablissementNom.toLowerCase().includes(q) ||
        inc.commune.toLowerCase().includes(q) ||
        inc.numeroRapport.toLowerCase().includes(q) ||
        inc.description.toLowerCase().includes(q);
      return okRegion && okSearch;
    });
  }, [incidents, regionFilter, searchQuery]);

  // Synthèse exécutive Veille
  const summaryStats = useMemo(() => {
    const criticalSchools = vulnerableSchools.filter(
      (s) => s.niveauVulnerabilite === 'CRITIQUE'
    ).length;
    const activeAlerts = conflictAlerts.filter((a) => a.statut !== 'MAITRISEE').length;
    const escalatedAlerts = conflictAlerts.filter(
      (a) => a.statut === 'ESCALADEE_CABINET'
    ).length;
    const totalPdi = pdiSites.reduce((acc, s) => acc + s.elevesPdiTotal, 0);
    const totalRefugies = pdiSites.reduce((acc, s) => acc + s.enfantsRefugiesAssocies, 0);
    const avgContinuity =
      pdiSites.length > 0
        ? Math.round(
            (pdiSites.reduce((acc, s) => acc + s.tauxContinuitePct, 0) / pdiSites.length) * 10
          ) / 10
        : 0;
    const openIncidents = incidents.filter((i) => i.statutTraitement !== 'CLOTURE').length;

    return {
      totalSchools: vulnerableSchools.length,
      criticalSchools,
      activeAlerts,
      escalatedAlerts,
      totalPdi,
      totalRefugies,
      avgContinuity,
      totalIncidents: incidents.length,
      openIncidents
    };
  }, [vulnerableSchools, conflictAlerts, pdiSites, incidents]);

  // Données Recharts PDI par site
  const pdiChartData = useMemo(() => {
    return filteredPdiSites.map((s) => ({
      site: s.commune,
      primaire: s.repartitionCycles.primaire,
      secondaire: s.repartitionCycles.college + s.repartitionCycles.lycee,
      prescolaireAenf: s.repartitionCycles.prescolaire + s.repartitionCycles.aenfPasserelle,
      continuitePct: s.tauxContinuitePct
    }));
  }, [filteredPdiSites]);

  // Données Recharts Incidents par catégorie
  const incidentsByCategoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredIncidents.forEach((inc) => {
      const label = inc.categorie.replace(/_/g, ' ');
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([categorie, total]) => ({
      categorie,
      total
    }));
  }, [filteredIncidents]);

  // Actions workflow
  const handleAdvanceAlertStatus = (id: string, statut: StatutAlerteConflit) => {
    const updated = VeilleIntelligenceService.updateConflictAlertStatus(id, statut, currentUser);
    setConflictAlerts(updated);
    showNotice(`Statut de l'alerte mis à jour : ${statut.replace(/_/g, ' ')}.`);
  };

  const handleAdvanceIncidentStatus = (id: string, statut: StatutTraitementIncident) => {
    const updated = VeilleIntelligenceService.updateIncidentStatus(id, statut, currentUser);
    setIncidents(updated);
    showNotice(`Rapport d'incident passé au statut : ${statut.replace(/_/g, ' ')}.`);
  };

  const handleCreateConflictAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertForm.localite.trim() || !alertForm.resumeSituation.trim()) return;
    const coords = REGION_COORDS[alertForm.region];
    const created = VeilleIntelligenceService.addConflictAlert(
      {
        dateSignalement: new Date().toISOString().slice(0, 16).replace('T', ' '),
        region: alertForm.region,
        departement: alertForm.departement || alertForm.commune,
        commune: alertForm.commune,
        localite: alertForm.localite,
        latitude: coords.lat + (Math.random() - 0.5) * 0.25,
        longitude: coords.lng + (Math.random() - 0.5) * 0.25,
        typeMenace: alertForm.typeMenace,
        severite: alertForm.severite,
        statut: 'ACTIVE',
        source: alertForm.source,
        ecolesAffectees: Number(alertForm.ecolesAffectees) || 1,
        elevesExposes: Number(alertForm.elevesExposes) || 100,
        enseignantsExposes: Number(alertForm.enseignantsExposes) || 4,
        resumeSituation: alertForm.resumeSituation,
        mesureImmediate:
          alertForm.mesureImmediate || 'Déclenchement protocole Écoles Sûres & repli ETA.',
        etaActivee: alertForm.etaActivee
      },
      currentUser
    );
    setConflictAlerts((prev) => [created, ...prev]);
    setIsNewAlertModalOpen(false);
    setAlertForm((prev) => ({ ...prev, localite: '', resumeSituation: '', mesureImmediate: '' }));
    showNotice(`Alerte ${created.codeAlerte} enregistrée et transmise à la cellule de veille.`);
  };

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentForm.etablissementNom.trim() || !incidentForm.description.trim()) return;
    const coords = REGION_COORDS[incidentForm.region];
    const created = VeilleIntelligenceService.addSecurityIncident(
      {
        dateIncident: new Date().toISOString().slice(0, 10),
        heureIncident: new Date().toTimeString().slice(0, 5),
        region: incidentForm.region,
        departement: incidentForm.departement || incidentForm.commune,
        commune: incidentForm.commune,
        etablissementCode: incidentForm.etablissementCode || 'UEI-NIGER-NEW',
        etablissementNom: incidentForm.etablissementNom,
        latitude: coords.lat + (Math.random() - 0.5) * 0.2,
        longitude: coords.lng + (Math.random() - 0.5) * 0.2,
        categorie: incidentForm.categorie,
        gravite: incidentForm.gravite,
        statutTraitement: 'OUVERT',
        elevesImpactes: Number(incidentForm.elevesImpactes) || 0,
        personnelImpacte: Number(incidentForm.personnelImpacte) || 0,
        degatsMateriels: incidentForm.degatsMateriels,
        description: incidentForm.description,
        actionsEntreprises:
          incidentForm.actionsEntreprises || 'Mise en sécurité immédiate et notification ICEP/DPPS.',
        rapporteur: `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle})`,
        visaHierarchique: 'En attente de visa hiérarchique'
      },
      currentUser
    );
    setIncidents((prev) => [created, ...prev]);
    setIsNewIncidentModalOpen(false);
    setIncidentForm((prev) => ({ ...prev, description: '', actionsEntreprises: '' }));
    showNotice(`Rapport d'incident ${created.numeroRapport} journalisé avec scellé WORM.`);
  };

  const handleOpenIncidentForSchool = (school: VulnerableSchoolGeoNode) => {
    setIncidentForm({
      region: school.region,
      departement: school.departement,
      commune: school.commune,
      etablissementCode: school.codeUEI,
      etablissementNom: school.nomEtablissement,
      categorie: 'MENACE_ENSEIGNANTS',
      gravite: school.niveauVulnerabilite === 'CRITIQUE' ? 'P0_URGENCE_VITALE' : 'P1_GRAVE',
      elevesImpactes: school.elevesTotal,
      personnelImpacte: school.enseignantsActifs,
      degatsMateriels: 'Constat en cours sur site',
      description: '',
      actionsEntreprises: ''
    });
    setIsNewIncidentModalOpen(true);
  };

  const handleExportVeillePdf = () => {
    MinisterialPdfExportService.exportReportToPdf({
      title: 'Bulletin National de Veille & Intelligence Scolaire (ESU / DPPS)',
      subtitle:
        'Centralisation des alertes en zones de conflits, suivi des déplacés internes (PDI), incidents sécuritaires et établissements vulnérables',
      category: 'CELLULE NATIONALE DE VEILLE & PROTECTION SCOLAIRE (MEN)',
      referenceCode: `SIGEA-VEILLE-${new Date().toISOString().slice(0, 10)}`,
      legalBase: 'Déclaration sur la Sécurité dans les Écoles & Plan National de Contingence ESU',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.role,
      authorStructure: currentUser.structureNom || 'Cellule Veille & Intelligence Scolaire',
      metrics: [
        {
          label: 'Écoles Vulnérables',
          value: `${summaryStats.totalSchools}`,
          sublabel: `${summaryStats.criticalSchools} critiques`
        },
        {
          label: 'Alertes Conflits Actives',
          value: `${summaryStats.activeAlerts}`,
          sublabel: `${summaryStats.escalatedAlerts} escaladées Cabinet`
        },
        {
          label: 'Élèves PDI Suivis',
          value: summaryStats.totalPdi.toLocaleString('fr-FR'),
          sublabel: `Continuité moy. ${summaryStats.avgContinuity}%`
        },
        {
          label: 'Incidents Ouverts',
          value: `${summaryStats.openIncidents} / ${summaryStats.totalIncidents}`,
          sublabel: 'Suivi DPPS & FDS'
        }
      ],
      sections: [
        {
          title: '1. Alertes Actives en Provenance des Zones de Conflits',
          description: 'Signalements consolidés des circonscriptions ICEP, DDEP et FDS.',
          columns: [
            { header: 'Code', key: 'code', width: 1.3 },
            { header: 'Région / Commune', key: 'zone', width: 1.8 },
            { header: 'Menace', key: 'menace', width: 1.5 },
            { header: 'Sévérité', key: 'severite', width: 1.1 },
            { header: 'Élèves Exposés', key: 'eleves', width: 1.1 },
            { header: 'Statut', key: 'statut', width: 1.3 }
          ],
          data: filteredAlerts.map((a) => ({
            code: a.codeAlerte,
            zone: `${a.region} · ${a.commune}`,
            menace: a.typeMenace.replace(/_/g, ' '),
            severite: a.severite,
            eleves: a.elevesExposes.toLocaleString('fr-FR'),
            statut: a.statut.replace(/_/g, ' ')
          }))
        },
        {
          title: '2. Rapports d’Incidents Sécuritaires en Milieu Scolaire',
          description: 'Journal officiel des incidents et mesures de protection appliquées.',
          columns: [
            { header: 'Rapport', key: 'numero', width: 1.4 },
            { header: 'Date', key: 'date', width: 1 },
            { header: 'Établissement', key: 'ecole', width: 2 },
            { header: 'Commune', key: 'commune', width: 1.3 },
            { header: 'Gravité', key: 'gravite', width: 1.2 },
            { header: 'Traitement', key: 'statut', width: 1.3 }
          ],
          data: filteredIncidents.map((inc) => ({
            numero: inc.numeroRapport,
            date: inc.dateIncident,
            ecole: inc.etablissementNom,
            commune: inc.commune,
            gravite: inc.gravite.replace(/_/g, ' '),
            statut: inc.statutTraitement.replace(/_/g, ' ')
          }))
        }
      ],
      recommendations: [
        'Maintenir les escortes FDS et les comités communautaires de veille CGDES dans les communes rouges de Tillabéri et Diffa.',
        'Renforcer le déploiement des tentes ETA et des kits radio ORTN/Kolibri pour garantir une continuité pédagogique supérieure à 80%.'
      ],
      includeSeal: true,
      includeSignature: true,
      filename: `Bulletin_Veille_Intelligence_Scolaire_${new Date().toISOString().slice(0, 10)}.pdf`
    });
    showNotice('Bulletin PDF certifié de Veille & Intelligence Scolaire généré.');
  };

  const getSeverityStyle = (sev: SeveriteAlerteConflit | NiveauVulnerabiliteEcole) => {
    if (sev === 'CRITIQUE') {
      return 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800';
    }
    if (sev === 'ELEVEE' || sev === 'ELEVE') {
      return 'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-200 border-orange-200 dark:border-orange-800';
    }
    return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800';
  };

  return (
    <div className="space-y-4">
      {noticeMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between shadow-xs">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            {noticeMessage}
          </span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="VEILLE_INTELLIGENCE_SCOLAIRE"
        currentUser={currentUser}
        activeSubMenuLabel={activeSubModule}
        onNavigateToModule={onNavigateToModule}
        onOpenInterconnectionModal={onOpenInterconnectionModal}
        onOpenDelegationModal={onOpenDelegationModal}
      />

      {/* En-tête du Module */}
      <div
        className={`${theme.colors.bgBanner} text-white p-5 rounded-2xl shadow-sm border border-black/10`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/90">
              <span className="inline-flex items-center gap-1.5 font-bold bg-white/15 px-2.5 py-0.5 rounded border border-white/25">
                <Radio className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Cellule Veille &amp; Sécurité Scolaire (DPPS / ESU)
              </span>
              <span>·</span>
              <span>Synchronisation DREN, DDEP, ICEP, FDS &amp; CGDES</span>
            </div>
            <h2
              className="text-2xl sm:text-3xl font-black tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Veille &amp; Intelligence Scolaire
            </h2>
            <p className="text-sm sm:text-base text-white/90 max-w-3xl leading-relaxed">
              Centralisation des alertes en provenance des zones de conflits, suivi territorial des
              élèves déplacés internes (PDI), journalisation des incidents sécuritaires et
              cartographie interactive des établissements vulnérables.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsNewAlertModalOpen(true)}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Émettre Alerte Conflit</span>
            </button>
            <button
              type="button"
              onClick={() => setIsNewIncidentModalOpen(true)}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors border border-rose-400/40"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Déclarer Incident</span>
            </button>
            <button
              type="button"
              onClick={handleExportVeillePdf}
              className="px-3.5 py-2 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 border border-white/30 cursor-pointer transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>Bulletin PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPIs de synthèse */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Établissements Vulnérables</span>
            <Building2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {summaryStats.totalSchools} sites
          </div>
          <div className="text-xs text-rose-700 dark:text-rose-300 font-semibold tabular-nums">
            {summaryStats.criticalSchools} en alerte critique · suivi GPS actif
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Alertes Zones de Conflits</span>
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {summaryStats.activeAlerts} actives
          </div>
          <div className="text-xs text-amber-700 dark:text-amber-300 font-semibold tabular-nums">
            {summaryStats.escalatedAlerts} escaladées Cabinet &amp; FDS
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Déplacés Internes (PDI) &amp; Réf.</span>
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {summaryStats.totalPdi.toLocaleString('fr-FR')} PDI
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold tabular-nums">
            +{summaryStats.totalRefugies.toLocaleString('fr-FR')} réfugiés · Continuité{' '}
            {summaryStats.avgContinuity}%
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Incidents Sécuritaires Milieu Scolaire</span>
            <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {summaryStats.openIncidents} en cours
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 font-semibold tabular-nums">
            Sur {summaryStats.totalIncidents} rapports enregistrés (DPPS)
          </div>
        </div>
      </div>

      {/* Barre de navigation des sous-vues + Filtres globaux */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('CARTOGRAPHIE')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'CARTOGRAPHIE'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Cartographie Établissements Vulnérables</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CONFLITS')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'CONFLITS'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Alertes Zones de Conflits ({filteredAlerts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PDI')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'PDI'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Tent className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Données PDI &amp; Continuité ({filteredPdiSites.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('INCIDENTS')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'INCIDENTS'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileWarning className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Incidents Sécuritaires ({filteredIncidents.length})</span>
          </button>
        </div>

        {/* Filtres Territoriaux & Recherche */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Commune, école, code alerte..."
              className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-48"
            />
          </div>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <option value="TOUTES">Toutes les DREN (8 régions)</option>
            {REGIONS_NIGER.map((r) => (
              <option key={r} value={r}>
                DREN {r}
              </option>
            ))}
          </select>

          {activeTab === 'CARTOGRAPHIE' && (
            <select
              value={vulnerabilityFilter}
              onChange={(e) => setVulnerabilityFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <option value="TOUS">Tous niveaux de risque</option>
              <option value="CRITIQUE">Critique uniquement</option>
              <option value="ELEVE">Risque Élevé</option>
              <option value="MODERE">Modéré</option>
              <option value="SOUS_SURVEILLANCE">Sous surveillance</option>
            </select>
          )}
        </div>
      </div>

      {/* VUE 1 : CARTOGRAPHIE INTERACTIVE DES ÉTABLISSEMENTS VULNÉRABLES */}
      {activeTab === 'CARTOGRAPHIE' && (
        <div className="space-y-4">
          {/* Toggles de couches cartographiques */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
              <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Couches Cartographiques :</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'showSchools', label: 'Établissements Vulnérables' },
                  { key: 'showConflictAlerts', label: 'Alertes Zones Conflits' },
                  { key: 'showPdiSites', label: 'Sites PDI' },
                  { key: 'showIncidents', label: 'Incidents Récents' }
                ] as const
              ).map((layer) => {
                const active = layers[layer.key];
                return (
                  <button
                    key={layer.key}
                    type="button"
                    onClick={() => setLayers((prev) => ({ ...prev, [layer.key]: !prev[layer.key] }))}
                    className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {layer.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Carte D3 interactive */}
            <div className="lg:col-span-8">
              <D3VeilleVulnerabiliteMap
                schools={filteredSchools}
                conflictAlerts={filteredAlerts}
                pdiSites={filteredPdiSites}
                incidents={filteredIncidents}
                selectedSchoolId={selectedSchool?.id || null}
                onSelectSchool={(school) => setSelectedSchool(school)}
                layers={layers}
                isDarkMode={isDarkMode}
              />
            </div>

            {/* Volet latéral d'inspection de l'établissement vulnérable */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
              {selectedSchool ? (
                <>
                  <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                        {selectedSchool.codeUEI}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityStyle(
                          selectedSchool.niveauVulnerabilite
                        )}`}
                      >
                        {selectedSchool.niveauVulnerabilite}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                      {selectedSchool.nomEtablissement}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {selectedSchool.commune} · Dép. {selectedSchool.departement} (
                        {selectedSchool.region})
                      </span>
                    </div>
                  </div>

                  {/* Métriques de résilience de l'établissement */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                        Effectif Total / PDI-Réf.
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {selectedSchool.elevesTotal}{' '}
                        <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                          ({selectedSchool.elevesPdi + selectedSchool.elevesRefugies} vuln.)
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                        Ratio Personnel / Élèves
                      </div>
                      <div className="text-sm font-black text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
                        {selectedSchool.ratioPersonnelEleves} : 1{' '}
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          ({selectedSchool.enseignantsActifs} ens.)
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                        Continuité Pédagogique
                      </div>
                      <div className="text-sm font-black text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                        {selectedSchool.tauxContinuitePct}% · {selectedSchool.modalitePrincipale}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                        Distance Frontière
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {selectedSchool.distanceFrontiereKm} km
                      </div>
                    </div>
                  </div>

                  {/* Statut opérationnel & mesures de protection */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                      <span className="font-semibold text-amber-900 dark:text-amber-200">
                        Statut Opérationnel :
                      </span>
                      <span className="font-bold text-amber-950 dark:text-amber-100">
                        {selectedSchool.statutOperationnel.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div>
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                        Dispositifs de Protection &amp; Continuité :
                      </div>
                      <ul className="space-y-1">
                        {selectedSchool.mesuresProtection.map((m) => (
                          <li
                            key={m}
                            className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenIncidentForSchool(selectedSchool)}
                      className="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Déclarer un Incident sur cet Établissement</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateToModule('SCOLARISATION_REFUGIES_PDI', 'pdi_registre')}
                      className="w-full py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
                    >
                      <span>Passerelle Élèves Réfugiés &amp; PDI</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  Cliquez sur un marqueur d&apos;établissement sur la carte pour afficher sa fiche de
                  vulnérabilité détaillée.
                </div>
              )}
            </div>
          </div>

          {/* Liste rapide des établissements vulnérables filtrés */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Registre Géolocalisé des Établissements Vulnérables ({filteredSchools.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sélectionnez une ligne pour centrer l&apos;inspection sur la carte interactive
                </p>
              </div>
              <GlobalTableExportButton
                variant="compact"
                filename="SIGEA_Etablissements_Vulnerables"
                title="Registre des Établissements Scolaires Vulnérables"
                tableSelector="#table-ecoles-vulnerables"
              />
            </div>

            <div className="overflow-x-auto">
              <table id="table-ecoles-vulnerables" className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">UEI &amp; Établissement</th>
                    <th className="py-2.5 px-3">Commune / Région</th>
                    <th className="py-2.5 px-3">Vulnérabilité</th>
                    <th className="py-2.5 px-3">Statut</th>
                    <th className="py-2.5 px-3">Élèves (PDI / Réf.)</th>
                    <th className="py-2.5 px-3">Ratio É/P</th>
                    <th className="py-2.5 px-3">Continuité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredSchools.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedSchool(s)}
                      className={`cursor-pointer transition-colors ${
                        selectedSchool?.id === s.id
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {s.nomEtablissement}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          {s.codeUEI} · {s.cycle}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        {s.commune} ({s.region})
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityStyle(
                            s.niveauVulnerabilite
                          )}`}
                        >
                          {s.niveauVulnerabilite}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        {s.statutOperationnel.replace(/_/g, ' ')}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-800 dark:text-slate-200">
                        <strong>{s.elevesTotal}</strong>{' '}
                        <span className="text-[11px] text-indigo-700 dark:text-indigo-300">
                          ({s.elevesPdi} PDI / {s.elevesRefugies} Réf.)
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-amber-700 dark:text-amber-300">
                        {s.ratioPersonnelEleves}:1
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {s.tauxContinuitePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VUE 2 : ALERTES ZONES DE CONFLITS */}
      {activeTab === 'CONFLITS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Flux Centralisé des Alertes en Zones de Conflits ({filteredAlerts.length})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Remontées ICEP, Directeurs d&apos;écoles, Relais SMS et Brigades FDS
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNewAlertModalOpen(true)}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nouvelle Alerte</span>
                </button>
              </div>

              <div className="space-y-3">
                {filteredAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                          {alert.codeAlerte}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityStyle(
                            alert.severite
                          )}`}
                        >
                          {alert.severite}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {alert.region} · {alert.commune} ({alert.localite})
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {alert.dateSignalement}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {alert.resumeSituation}
                    </p>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-emerald-900 dark:text-emerald-200">
                      <strong>Réponse immédiate :</strong> {alert.mesureImmediate}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                      <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300 tabular-nums">
                        <span>
                          Écoles : <strong>{alert.ecolesAffectees}</strong>
                        </span>
                        <span>
                          Élèves exposés :{' '}
                          <strong>{alert.elevesExposes.toLocaleString('fr-FR')}</strong>
                        </span>
                        <span>
                          Source : <strong>{alert.source}</strong>
                        </span>
                        <span>
                          Statut :{' '}
                          <strong className="text-slate-900 dark:text-white">
                            {alert.statut.replace(/_/g, ' ')}
                          </strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {alert.statut === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceAlertStatus(alert.id, 'VERIFIEE_ICEP')}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold cursor-pointer"
                          >
                            Vérifier ICEP
                          </button>
                        )}
                        {alert.statut !== 'ESCALADEE_CABINET' && alert.statut !== 'MAITRISEE' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleAdvanceAlertStatus(alert.id, 'ESCALADEE_CABINET')
                            }
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-semibold cursor-pointer"
                          >
                            Escalader Cabinet
                          </button>
                        )}
                        {alert.statut !== 'MAITRISEE' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceAlertStatus(alert.id, 'MAITRISEE')}
                            className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-semibold cursor-pointer"
                          >
                            Marquer Maîtrisée
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Synthèse Résilience Communale liée aux conflits */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                Communes en Vigilance Rouge &amp; Continuité
              </h3>
              <div className="space-y-2.5">
                {communeResilience
                  .filter((c) => c.niveauZone === 'ROUGE_CRITIQUE')
                  .map((c) => (
                    <div
                      key={c.codeCommune}
                      className="p-3 rounded-lg bg-red-50/60 dark:bg-red-950/30 border border-red-200 dark:border-red-900 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                        <span>
                          {c.commune} ({c.region})
                        </span>
                        <span className="tabular-nums text-red-700 dark:text-red-300">
                          Ratio {c.ratioPersonnelEleves}:1
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                        <span>Scolarisation Réfugiés : {c.tauxScolarisationRefugiesPct}%</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          Continuité {c.tauxContinuitePedagogiquePct}%
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {c.ecolesOuvertes} ouvertes · {c.ecolesRelocalisees} ETA · {c.ecolesFermees}{' '}
                        fermées
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VUE 3 : DONNÉES SUR LES DÉPLACÉS INTERNES (PDI) */}
      {activeTab === 'PDI' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Répartition des Élèves Déplacés Internes (PDI) par Site &amp; Cycle Éducatif
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Suivi des effectifs accueillis en écoles hôtes, centres ETAPE et classes
                  passerelles AENF
                </p>
              </div>
              <GlobalTableExportButton
                variant="compact"
                filename="SIGEA_Suivi_Sites_PDI"
                title="Données Centralisées des Sites PDI"
                tableSelector="#table-pdi-sites"
              />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pdiChartData} margin={{ top: 10, right: 15, left: -10, bottom: 5 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDarkMode ? '#334155' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="site"
                    tick={{ fontSize: 11, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: isDarkMode ? '#94a3b8' : '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                      borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                      color: isDarkMode ? '#f8fafc' : '#0f172a',
                      borderRadius: '10px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="primaire"
                    stackId="pdi"
                    name="Primaire PDI"
                    fill="#0D8738"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="secondaire"
                    stackId="pdi"
                    name="Collège & Lycée PDI"
                    fill="#2563EB"
                  />
                  <Bar
                    dataKey="prescolaireAenf"
                    stackId="pdi"
                    name="Préscolaire & Passerelles AENF"
                    fill="#E05A10"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table id="table-pdi-sites" className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Site &amp; Commune</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Élèves PDI (F / G)</th>
                    <th className="py-2.5 px-3">Réfugiés Associés</th>
                    <th className="py-2.5 px-3">Hôtes / Classes ETA</th>
                    <th className="py-2.5 px-3">Continuité</th>
                    <th className="py-2.5 px-3">Kits ESU</th>
                    <th className="py-2.5 px-3">Besoin Prioritaire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPdiSites.map((site) => (
                    <tr
                      key={site.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {site.nomSite}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {site.commune} · DREN {site.region} ({site.codeSite})
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        {site.typeSite.replace(/_/g, ' ')}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">
                        <strong className="text-slate-900 dark:text-white">
                          {site.elevesPdiTotal.toLocaleString('fr-FR')}
                        </strong>{' '}
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          ({site.elevesPdiFilles} F / {site.elevesPdiGarcons} G)
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {site.enfantsRefugiesAssocies.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {site.ecolesHotesMobilisees} écoles · {site.classesEtaInstallees} ETA
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {site.tauxContinuitePct}%
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-amber-700 dark:text-amber-300">
                        {site.tauxCouvertureKitsPct}%
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300">
                        {site.besoinPrioritaire}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VUE 4 : RAPPORTS D'INCIDENTS SÉCURITAIRES EN MILIEU SCOLAIRE */}
      {activeTab === 'INCIDENTS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Registre Officiel des Incidents Sécuritaires en Milieu Scolaire (
                    {filteredIncidents.length})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Journalisation DPPS / Protocole Écoles Sûres avec traçabilité WORM
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <GlobalTableExportButton
                    variant="compact"
                    filename="SIGEA_Incidents_Securitaires_Scolaires"
                    title="Rapports d'Incidents Sécuritaires en Milieu Scolaire"
                    tableSelector="#table-incidents-securitaires"
                  />
                  <button
                    type="button"
                    onClick={() => setIsNewIncidentModalOpen(true)}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Déclarer Incident</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table id="table-incidents-securitaires" className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">N° Rapport &amp; Date</th>
                      <th className="py-2.5 px-3">Établissement &amp; Commune</th>
                      <th className="py-2.5 px-3">Catégorie &amp; Gravité</th>
                      <th className="py-2.5 px-3">Impact Élèves</th>
                      <th className="py-2.5 px-3">Statut &amp; Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredIncidents.map((inc) => (
                      <tr
                        key={inc.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <td className="py-2.5 px-3 align-top">
                          <div className="font-mono font-bold text-slate-900 dark:text-white">
                            {inc.numeroRapport}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {inc.dateIncident} · {inc.heureIncident}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-top">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {inc.etablissementNom}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {inc.etablissementCode} · {inc.commune} ({inc.region})
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                            {inc.description}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-top space-y-1">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {inc.categorie.replace(/_/g, ' ')}
                          </div>
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                              inc.gravite === 'P0_URGENCE_VITALE'
                                ? 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                            }`}
                          >
                            {inc.gravite.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 align-top tabular-nums">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {inc.elevesImpactes} élèves
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {inc.personnelImpacte} personnels
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-top space-y-1.5">
                          <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                            {inc.statutTraitement.replace(/_/g, ' ')}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {inc.statutTraitement === 'OUVERT' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdvanceIncidentStatus(inc.id, 'ENQUETE_DPPS_FDS')
                                }
                                className="px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-semibold cursor-pointer"
                              >
                                Saisir DPPS/FDS
                              </button>
                            )}
                            {inc.statutTraitement !== 'MESURES_REPLI_ETA' &&
                              inc.statutTraitement !== 'CLOTURE' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAdvanceIncidentStatus(inc.id, 'MESURES_REPLI_ETA')
                                  }
                                  className="px-2 py-0.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] font-semibold cursor-pointer"
                                >
                                  Activer Repli ETA
                                </button>
                              )}
                            {inc.statutTraitement !== 'CLOTURE' && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceIncidentStatus(inc.id, 'CLOTURE')}
                                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[10px] font-semibold cursor-pointer"
                              >
                                Clôturer
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Graphique Incidents par Typologie */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                Typologie des Incidents Recensés
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={incidentsByCategoryData}
                    layout="vertical"
                    margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke={isDarkMode ? '#334155' : '#e2e8f0'}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                    />
                    <YAxis
                      type="category"
                      dataKey="categorie"
                      width={110}
                      tick={{ fontSize: 9, fill: isDarkMode ? '#cbd5e1' : '#334155' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                        borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                        color: isDarkMode ? '#f8fafc' : '#0f172a',
                        borderRadius: '8px',
                        fontSize: '11px'
                      }}
                    />
                    <Bar dataKey="total" name="Incidents" radius={[0, 4, 4, 0]}>
                      {incidentsByCategoryData.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={idx % 2 === 0 ? '#be123c' : '#d97706'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">
                  Protocole Écoles Sûres (MEN / DPPS)
                </div>
                <p className="text-[11px] leading-relaxed">
                  Tout incident de gravité P0 déclenche automatiquement l&apos;alerte Cabinet, le
                  repli vers les Espaces Temporaires d&apos;Apprentissage (ETA) et la coordination
                  FDS.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALE : ÉMETTRE ALERTE ZONE DE CONFLIT */}
      {isNewAlertModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateConflictAlert}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden"
          >
            <div className="bg-amber-700 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <AlertTriangle className="w-5 h-5 text-amber-200" />
                <span>Émettre une Alerte en Zone de Conflit</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewAlertModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Région (DREN)
                  </label>
                  <select
                    value={alertForm.region}
                    onChange={(e) =>
                      setAlertForm((p) => ({ ...p, region: e.target.value as NigerRegion }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {REGIONS_NIGER.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Commune
                  </label>
                  <input
                    type="text"
                    required
                    value={alertForm.commune}
                    onChange={(e) => setAlertForm((p) => ({ ...p, commune: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Localité / Secteur Pédagogique
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Axe Tiloa / Secteur Nord"
                    value={alertForm.localite}
                    onChange={(e) => setAlertForm((p) => ({ ...p, localite: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Type de Menace &amp; Sévérité
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={alertForm.typeMenace}
                      onChange={(e) =>
                        setAlertForm((p) => ({
                          ...p,
                          typeMenace: e.target.value as TypeMenaceConflit
                        }))
                      }
                      className="w-2/3 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="INCURSION_ARMEE">Incursion armée</option>
                      <option value="MENACE_FERMETURE">Menace fermeture</option>
                      <option value="INTIMIDATION_PERSONNEL">Intimidation personnel</option>
                      <option value="ENGIN_EXPLOSIF">Engin suspect / Périmètre</option>
                      <option value="DEPLACEMENT_MASSIF">Déplacement massif</option>
                      <option value="DESTRUCTION_INFRA">Destruction infrastructure</option>
                    </select>
                    <select
                      value={alertForm.severite}
                      onChange={(e) =>
                        setAlertForm((p) => ({
                          ...p,
                          severite: e.target.value as SeveriteAlerteConflit
                        }))
                      }
                      className="w-1/3 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="CRITIQUE">Critique</option>
                      <option value="ELEVEE">Élevée</option>
                      <option value="MODEREE">Modérée</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Écoles affectées
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={alertForm.ecolesAffectees}
                    onChange={(e) =>
                      setAlertForm((p) => ({ ...p, ecolesAffectees: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Élèves exposés
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={alertForm.elevesExposes}
                    onChange={(e) =>
                      setAlertForm((p) => ({ ...p, elevesExposes: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Source terrain
                  </label>
                  <input
                    type="text"
                    value={alertForm.source}
                    onChange={(e) => setAlertForm((p) => ({ ...p, source: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Résumé de la situation sécuritaire
                </label>
                <textarea
                  required
                  rows={2}
                  value={alertForm.resumeSituation}
                  onChange={(e) =>
                    setAlertForm((p) => ({ ...p, resumeSituation: e.target.value }))
                  }
                  placeholder="Décrivez les faits signalés par l'établissement ou la circonscription..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mesure immédiate de continuité / repli
                </label>
                <input
                  type="text"
                  value={alertForm.mesureImmediate}
                  onChange={(e) =>
                    setAlertForm((p) => ({ ...p, mesureImmediate: e.target.value }))
                  }
                  placeholder="Ex: Activation tentes ETA, escorte FDS, bascule Radio ORTN..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNewAlertModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 cursor-pointer"
              >
                Transmettre l&apos;Alerte
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODALE : DÉCLARER UN INCIDENT SÉCURITAIRE EN MILIEU SCOLAIRE */}
      {isNewIncidentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateIncident}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden"
          >
            <div className="bg-rose-700 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 text-rose-200" />
                <span>Déclarer un Incident Sécuritaire en Milieu Scolaire (DPPS)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewIncidentModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Région (DREN)
                  </label>
                  <select
                    value={incidentForm.region}
                    onChange={(e) =>
                      setIncidentForm((p) => ({ ...p, region: e.target.value as NigerRegion }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {REGIONS_NIGER.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Commune
                  </label>
                  <input
                    type="text"
                    required
                    value={incidentForm.commune}
                    onChange={(e) => setIncidentForm((p) => ({ ...p, commune: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nom de l&apos;Établissement
                  </label>
                  <input
                    type="text"
                    required
                    value={incidentForm.etablissementNom}
                    onChange={(e) =>
                      setIncidentForm((p) => ({ ...p, etablissementNom: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Code UEI
                  </label>
                  <input
                    type="text"
                    value={incidentForm.etablissementCode}
                    onChange={(e) =>
                      setIncidentForm((p) => ({ ...p, etablissementCode: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Catégorie d&apos;Incident
                  </label>
                  <select
                    value={incidentForm.categorie}
                    onChange={(e) =>
                      setIncidentForm((p) => ({
                        ...p,
                        categorie: e.target.value as CategorieIncidentSecuritaire
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="INTRUSION_ARMEE">Intrusion armée</option>
                    <option value="MENACE_ENSEIGNANTS">Menace sur enseignants</option>
                    <option value="FERMETURE_FORCEE">Fermeture forcée</option>
                    <option value="PILLAGE_VANDALISME">Pillage / Vandalisme</option>
                    <option value="INCIDENT_PERIMETRE_FDS">Incident périmètre FDS</option>
                    <option value="INCENDIE_CRIMINEL">Incendie criminel</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Niveau de Gravité
                  </label>
                  <select
                    value={incidentForm.gravite}
                    onChange={(e) =>
                      setIncidentForm((p) => ({
                        ...p,
                        gravite: e.target.value as GraviteIncident
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="P0_URGENCE_VITALE">P0 — Urgence Vitale</option>
                    <option value="P1_GRAVE">P1 — Incident Grave</option>
                    <option value="P2_MODERE">P2 — Modéré</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Élèves impactés
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={incidentForm.elevesImpactes}
                    onChange={(e) =>
                      setIncidentForm((p) => ({ ...p, elevesImpactes: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Personnel impacté
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={incidentForm.personnelImpacte}
                    onChange={(e) =>
                      setIncidentForm((p) => ({
                        ...p,
                        personnelImpacte: Number(e.target.value)
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description factuelle de l&apos;incident
                </label>
                <textarea
                  required
                  rows={2}
                  value={incidentForm.description}
                  onChange={(e) =>
                    setIncidentForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Circonstances, heure, zone affectée..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Actions d&apos;urgence entreprises
                </label>
                <input
                  type="text"
                  value={incidentForm.actionsEntreprises}
                  onChange={(e) =>
                    setIncidentForm((p) => ({ ...p, actionsEntreprises: e.target.value }))
                  }
                  placeholder="Évacuation, confinement, alerte brigade FDS, activation ETA..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNewIncidentModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
              >
                Enregistrer le Rapport DPPS
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
