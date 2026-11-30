// Module de Transition Numérique - SIGEA Niger (DSIM / DIES / Cabinet MEN)
// Pilotage du déploiement des infrastructures numériques éducatives,
// suivi de la couverture internet par établissement, gestion du parc de tablettes et maintenance

import React, { useState, useMemo } from 'react';
import {
  Wifi,
  WifiOff,
  Tablet,
  Laptop,
  Server,
  Zap,
  Radio,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Filter,
  PlusCircle,
  FileDown,
  Printer,
  RotateCcw,
  ShieldCheck,
  Building2,
  MapPin,
  Sparkles,
  QrCode,
  Activity,
  Layers,
  BarChart3,
  ExternalLink,
  ChevronRight,
  HardDrive,
  Cpu,
  Settings2,
  Sliders,
  Check,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleTransitionNumeriqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

// Types des équipements et de la connectivité
export type TypeConnectivite = 'VSAT_SOLAIRE' | 'FIBRE_OPTIQUE' | '4G_RURALE' | 'HORS_LIGNE_KOLIBRI' | 'AUCUNE';
export type StatutEquipement = 'OPERATIONNEL' | 'MAINTENANCE_PREVENTIVE' | 'EN_PANNE' | 'EN_REPARATION' | 'REFORME';
export type SourceFinancement = 'PROJET_PEEF_BM' | 'DOTATION_ETAT' | 'UNICEF' | 'AFD_FSD' | 'PARTENARIAT_PRIVE';

export interface EtablissementConnectivite {
  id: string;
  nom: string;
  codeUei: string;
  region: string;
  typeEtab: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
  typeConnectivite: TypeConnectivite;
  debitMbps: number;
  fournisseur: string;
  sourceEnergie: 'SOLAIRE_AUTONOME' | 'NIGELEC' | 'HYBRIDE' | 'GROUPE_ELECTROGENE' | 'AUCUNE';
  tauxCouvertureWifiEtab: number; // en %
  nbTablettesTotal: number;
  nbTablettesFonctionnelles: number;
  dateDernierPing: string;
  statutLiaison: 'EN_LIGNE' | 'INSTABLE' | 'HORS_LIGNE';
}

export interface TabletteEducative {
  id: string;
  numeroSerie: string;
  modele: string;
  etablissementId: string;
  etablissementNom: string;
  region: string;
  assignation: 'CLASSE_MOBILE' | 'SALLE_INFORMATIQUE' | 'ENSEIGNANT' | 'ELEVE_BOURSIER';
  dateDistribution: string;
  sourceFinancement: SourceFinancement;
  statut: StatutEquipement;
  etatBatteriePct: number;
  derniereSynchroContenu: string;
  verrouillageMDM: boolean;
  panneSignalee?: string;
}

export interface TicketMaintenanceNumerique {
  id: string;
  numeroTicket: string;
  etablissement: string;
  region: string;
  typeProbleme: 'ECRAN_CASSE' | 'BATTERIE_HS' | 'PANNE_ROUTEUR_VSAT' | 'ONDELEUR_SOLAIRE' | 'SYSTEME_BLOQUE' | 'AUTRE';
  urgence: 'CRITIQUE' | 'ELEVEE' | 'NORMALE';
  dateOuverture: string;
  technicienAssigne: string;
  statut: 'OUVERT' | 'DIAGNOSTIC' | 'EN_COURS' | 'RESOLU';
  description: string;
}

export const ModuleTransitionNumerique: React.FC<ModuleTransitionNumeriqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglets
  const [activeTab, setActiveTab] = useState<'COUVERTURE' | 'PARC_TABLETTES' | 'TICKETS' | 'KOLIBRI_SERVEURS'>('COUVERTURE');

  // Filtres
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterConnectivite, setFilterConnectivite] = useState<string>('TOUS');
  const [filterStatutTablette, setFilterStatutTablette] = useState<string>('TOUS');

  // Modals
  const [isNewTabletModalOpen, setIsNewTabletModalOpen] = useState(false);
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec subMenu
  React.useEffect(() => {
    if (activeSubModule === 'trans_couverture') setActiveTab('COUVERTURE');
    else if (activeSubModule === 'trans_tablettes') setActiveTab('PARC_TABLETTES');
    else if (activeSubModule === 'trans_tickets') setActiveTab('TICKETS');
    else if (activeSubModule === 'trans_kolibri') setActiveTab('KOLIBRI_SERVEURS');
  }, [activeSubModule]);

  // Données initiales des établissements connectés
  const [etablissements, setEtablissements] = useState<EtablissementConnectivite[]>([
    {
      id: 'ETAB-01',
      nom: 'Lycée Dan Baskoré de Maradi',
      codeUei: 'UEI-MAR-0012',
      region: 'Maradi',
      typeEtab: 'LYCEE',
      typeConnectivite: 'FIBRE_OPTIQUE',
      debitMbps: 50,
      fournisseur: 'Niger Telecoms',
      sourceEnergie: 'NIGELEC',
      tauxCouvertureWifiEtab: 85,
      nbTablettesTotal: 120,
      nbTablettesFonctionnelles: 114,
      dateDernierPing: 'Il y a 4 min',
      statutLiaison: 'EN_LIGNE'
    },
    {
      id: 'ETAB-02',
      nom: 'CES Téra (Zone Rurale Ouest)',
      codeUei: 'UEI-TIL-0089',
      region: 'Tillabéri',
      typeEtab: 'COLLEGE',
      typeConnectivite: 'VSAT_SOLAIRE',
      debitMbps: 15,
      fournisseur: 'Starlink For Schools / DIES',
      sourceEnergie: 'SOLAIRE_AUTONOME',
      tauxCouvertureWifiEtab: 65,
      nbTablettesTotal: 80,
      nbTablettesFonctionnelles: 72,
      dateDernierPing: 'Il y a 12 min',
      statutLiaison: 'EN_LIGNE'
    },
    {
      id: 'ETAB-03',
      nom: 'Lycée Kassaï de Niamey',
      codeUei: 'UEI-NIA-0003',
      region: 'Niamey',
      typeEtab: 'LYCEE',
      typeConnectivite: 'FIBRE_OPTIQUE',
      debitMbps: 100,
      fournisseur: 'Niger Telecoms',
      sourceEnergie: 'HYBRIDE',
      tauxCouvertureWifiEtab: 95,
      nbTablettesTotal: 250,
      nbTablettesFonctionnelles: 242,
      dateDernierPing: 'Il y a 1 min',
      statutLiaison: 'EN_LIGNE'
    },
    {
      id: 'ETAB-04',
      nom: 'Complexe Scolaire Diffa Commune',
      codeUei: 'UEI-DIF-0044',
      region: 'Diffa',
      typeEtab: 'COLLEGE',
      typeConnectivite: '4G_RURALE',
      debitMbps: 8,
      fournisseur: 'Airtel Niger Business',
      sourceEnergie: 'SOLAIRE_AUTONOME',
      tauxCouvertureWifiEtab: 45,
      nbTablettesTotal: 60,
      nbTablettesFonctionnelles: 48,
      dateDernierPing: 'Il y a 32 min',
      statutLiaison: 'INSTABLE'
    },
    {
      id: 'ETAB-05',
      nom: 'École Primaire Bilingue N\'Gourti',
      codeUei: 'UEI-DIF-0102',
      region: 'Diffa',
      typeEtab: 'PRIMAIRE',
      typeConnectivite: 'HORS_LIGNE_KOLIBRI',
      debitMbps: 0,
      fournisseur: 'Serveur RACHEL / Kolibri Offline',
      sourceEnergie: 'SOLAIRE_AUTONOME',
      tauxCouvertureWifiEtab: 30,
      nbTablettesTotal: 40,
      nbTablettesFonctionnelles: 37,
      dateDernierPing: 'Synchro Hebdo (Hier)',
      statutLiaison: 'EN_LIGNE'
    },
    {
      id: 'ETAB-06',
      nom: 'CES Agadez 2 (Aderbissinat)',
      codeUei: 'UEI-AGA-0056',
      region: 'Agadez',
      typeEtab: 'COLLEGE',
      typeConnectivite: 'VSAT_SOLAIRE',
      debitMbps: 20,
      fournisseur: 'Starlink / DIES',
      sourceEnergie: 'SOLAIRE_AUTONOME',
      tauxCouvertureWifiEtab: 70,
      nbTablettesTotal: 90,
      nbTablettesFonctionnelles: 85,
      dateDernierPing: 'Il y a 9 min',
      statutLiaison: 'EN_LIGNE'
    },
    {
      id: 'ETAB-07',
      nom: 'Lycée Amadou Kouran Daga de Zinder',
      codeUei: 'UEI-ZIN-0015',
      region: 'Zinder',
      typeEtab: 'LYCEE',
      typeConnectivite: 'FIBRE_OPTIQUE',
      debitMbps: 40,
      fournisseur: 'Niger Telecoms',
      sourceEnergie: 'HYBRIDE',
      tauxCouvertureWifiEtab: 80,
      nbTablettesTotal: 160,
      nbTablettesFonctionnelles: 151,
      dateDernierPing: 'Il y a 6 min',
      statutLiaison: 'EN_LIGNE'
    },
    {
      id: 'ETAB-08',
      nom: 'Collège Rural de Konni',
      codeUei: 'UEI-TAH-0072',
      region: 'Tahoua',
      typeEtab: 'COLLEGE',
      typeConnectivite: '4G_RURALE',
      debitMbps: 12,
      fournisseur: 'Zamani Telecom',
      sourceEnergie: 'NIGELEC',
      tauxCouvertureWifiEtab: 50,
      nbTablettesTotal: 75,
      nbTablettesFonctionnelles: 69,
      dateDernierPing: 'Il y a 18 min',
      statutLiaison: 'EN_LIGNE'
    }
  ]);

  // Données du parc de tablettes
  const [tablettes, setTablettes] = useState<TabletteEducative[]>([
    {
      id: 'TAB-NER-00101',
      numeroSerie: 'SN-EDUTAB-2026-0041',
      modele: 'EduTab Sahel Pro 10.1" (Android 14 Éducatif)',
      etablissementId: 'ETAB-01',
      etablissementNom: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      assignation: 'CLASSE_MOBILE',
      dateDistribution: '15/10/2025',
      sourceFinancement: 'PROJET_PEEF_BM',
      statut: 'OPERATIONNEL',
      etatBatteriePct: 92,
      derniereSynchroContenu: 'Hier à 16:30',
      verrouillageMDM: true
    },
    {
      id: 'TAB-NER-00102',
      numeroSerie: 'SN-EDUTAB-2026-0042',
      modele: 'EduTab Sahel Pro 10.1"',
      etablissementId: 'ETAB-01',
      etablissementNom: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      assignation: 'CLASSE_MOBILE',
      dateDistribution: '15/10/2025',
      sourceFinancement: 'PROJET_PEEF_BM',
      statut: 'EN_PANNE',
      etatBatteriePct: 15,
      derniereSynchroContenu: '02/02/2026',
      verrouillageMDM: true,
      panneSignalee: 'Écran tactile fissuré suite à une chute'
    },
    {
      id: 'TAB-NER-00201',
      numeroSerie: 'SN-EDUTAB-2026-0118',
      modele: 'EduTab Sahel Pro 10.1"',
      etablissementId: 'ETAB-02',
      etablissementNom: 'CES Téra',
      region: 'Tillabéri',
      assignation: 'ELEVE_BOURSIER',
      dateDistribution: '04/11/2025',
      sourceFinancement: 'UNICEF',
      statut: 'OPERATIONNEL',
      etatBatteriePct: 88,
      derniereSynchroContenu: 'Ce matin à 08:15',
      verrouillageMDM: true
    },
    {
      id: 'TAB-NER-00202',
      numeroSerie: 'SN-EDUTAB-2026-0119',
      modele: 'EduTab Sahel Pro 10.1"',
      etablissementId: 'ETAB-02',
      etablissementNom: 'CES Téra',
      region: 'Tillabéri',
      assignation: 'ENSEIGNANT',
      dateDistribution: '04/11/2025',
      sourceFinancement: 'UNICEF',
      statut: 'MAINTENANCE_PREVENTIVE',
      etatBatteriePct: 54,
      derniereSynchroContenu: '28/01/2026',
      verrouillageMDM: true,
      panneSignalee: 'Batterie à recalibrer et connecteur USB-C encrassé'
    },
    {
      id: 'TAB-NER-00301',
      numeroSerie: 'SN-EDUTAB-2026-0294',
      modele: 'Lenovo Tab M10 Plus Gen 3',
      etablissementId: 'ETAB-03',
      etablissementNom: 'Lycée Kassaï de Niamey',
      region: 'Niamey',
      assignation: 'SALLE_INFORMATIQUE',
      dateDistribution: '12/09/2025',
      sourceFinancement: 'DOTATION_ETAT',
      statut: 'OPERATIONNEL',
      etatBatteriePct: 97,
      derniereSynchroContenu: 'Il y a 1 heure',
      verrouillageMDM: true
    },
    {
      id: 'TAB-NER-00401',
      numeroSerie: 'SN-EDUTAB-2026-0410',
      modele: 'EduTab Sahel Rugged 8" Renforcée',
      etablissementId: 'ETAB-04',
      etablissementNom: 'Complexe Scolaire Diffa Commune',
      region: 'Diffa',
      assignation: 'CLASSE_MOBILE',
      dateDistribution: '08/01/2026',
      sourceFinancement: 'UNICEF',
      statut: 'EN_REPARATION',
      etatBatteriePct: 40,
      derniereSynchroContenu: '25/01/2026',
      verrouillageMDM: true,
      panneSignalee: 'Port de charge endommagé - Pièce détachée envoyée par DIES'
    }
  ]);

  // Données des tickets de maintenance
  const [tickets, setTickets] = useState<TicketMaintenanceNumerique[]>([
    {
      id: 'TCK-2026-042',
      numeroTicket: 'TICK-DIES-0042',
      etablissement: 'Complexe Scolaire Diffa Commune',
      region: 'Diffa',
      typeProbleme: 'ONDELEUR_SOLAIRE',
      urgence: 'CRITIQUE',
      dateOuverture: '02/02/2026',
      technicienAssigne: 'Moussa Seyni (Antenne DREN Diffa)',
      statut: 'EN_COURS',
      description: 'L’onduleur 3kVA du système solaire de la salle numérique disjoncte par intermittence.'
    },
    {
      id: 'TCK-2026-043',
      numeroTicket: 'TICK-DIES-0043',
      etablissement: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      typeProbleme: 'ECRAN_CASSE',
      urgence: 'NORMALE',
      dateOuverture: '03/02/2026',
      technicienAssigne: 'Ibrahim Ousmane (Atelier Régional)',
      statut: 'DIAGNOSTIC',
      description: 'Lot de 6 tablettes éducatives avec dalles tactiles fissurées par manipulation des élèves.'
    },
    {
      id: 'TCK-2026-044',
      numeroTicket: 'TICK-DIES-0044',
      etablissement: 'CES Téra',
      region: 'Tillabéri',
      typeProbleme: 'PANNE_ROUTEUR_VSAT',
      urgence: 'ELEVEE',
      dateOuverture: '01/02/2026',
      technicienAssigne: 'Équipe Mobile DIES Niamey-Tillabéri',
      statut: 'RESOLU',
      description: 'Réalignement antenne Starlink et remplacement câble Ethernet blindé résolu avec succès.'
    }
  ]);

  // Formulaire d'ajout de tablette
  const [newTabForm, setNewTabForm] = useState({
    numeroSerie: '',
    modele: 'EduTab Sahel Pro 10.1"',
    etablissementNom: 'Lycée Dan Baskoré de Maradi',
    region: 'Maradi',
    assignation: 'CLASSE_MOBILE' as TabletteEducative['assignation'],
    sourceFinancement: 'PROJET_PEEF_BM' as SourceFinancement
  });

  // Formulaire de nouveau ticket
  const [newTicketForm, setNewTicketForm] = useState({
    etablissement: '',
    region: 'Niamey',
    typeProbleme: 'ECRAN_CASSE' as TicketMaintenanceNumerique['typeProbleme'],
    urgence: 'NORMALE' as TicketMaintenanceNumerique['urgence'],
    description: ''
  });

  // KPI globaux calculés
  const kpiStats = useMemo(() => {
    const totalEtabs = etablissements.length;
    const etabsConnectes = etablissements.filter(e => e.typeConnectivite !== 'AUCUNE').length;
    const pctCouverture = Math.round((etabsConnectes / totalEtabs) * 100);

    const totalTablettes = tablettes.length;
    const tablettesOperationnelles = tablettes.filter(t => t.statut === 'OPERATIONNEL').length;
    const pctDispo = totalTablettes > 0 ? Math.round((tablettesOperationnelles / totalTablettes) * 100) : 0;

    const ticketsOuverts = tickets.filter(t => t.statut !== 'RESOLU').length;
    const debitMoyen = Math.round(
      etablissements.reduce((acc, curr) => acc + curr.debitMbps, 0) / (etablissements.length || 1)
    );

    return {
      totalEtabs,
      etabsConnectes,
      pctCouverture,
      totalTablettes,
      tablettesOperationnelles,
      pctDispo,
      ticketsOuverts,
      debitMoyen
    };
  }, [etablissements, tablettes, tickets]);

  // Filtrage des établissements
  const filteredEtablissements = useMemo(() => {
    return etablissements.filter(e => {
      const matchRegion = selectedRegion === 'TOUTES' || e.region === selectedRegion;
      const matchType = filterConnectivite === 'TOUS' || e.typeConnectivite === filterConnectivite;
      const matchQuery =
        searchQuery === '' ||
        e.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.codeUei.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.region.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchType && matchQuery;
    });
  }, [etablissements, selectedRegion, filterConnectivite, searchQuery]);

  // Filtrage des tablettes
  const filteredTablettes = useMemo(() => {
    return tablettes.filter(t => {
      const matchRegion = selectedRegion === 'TOUTES' || t.region === selectedRegion;
      const matchStatut = filterStatutTablette === 'TOUS' || t.statut === filterStatutTablette;
      const matchQuery =
        searchQuery === '' ||
        t.numeroSerie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.etablissementNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.modele.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchStatut && matchQuery;
    });
  }, [tablettes, selectedRegion, filterStatutTablette, searchQuery]);

  // Soumission nouvelle tablette
  const handleCreateTablet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTabForm.numeroSerie) {
      showToast('⚠️ Veuillez spécifier le numéro de série.');
      return;
    }
    const createdTab: TabletteEducative = {
      id: `TAB-NER-${Date.now()}`,
      numeroSerie: newTabForm.numeroSerie.trim().toUpperCase(),
      modele: newTabForm.modele,
      etablissementId: 'ETAB-AUTO',
      etablissementNom: newTabForm.etablissementNom,
      region: newTabForm.region,
      assignation: newTabForm.assignation,
      dateDistribution: new Date().toLocaleDateString('fr-FR'),
      sourceFinancement: newTabForm.sourceFinancement,
      statut: 'OPERATIONNEL',
      etatBatteriePct: 100,
      derniereSynchroContenu: 'Initialisée aujourd’hui',
      verrouillageMDM: true
    };
    setTablettes(prev => [createdTab, ...prev]);
    setIsNewTabletModalOpen(false);
    setNewTabForm({
      numeroSerie: '',
      modele: 'EduTab Sahel Pro 10.1"',
      etablissementNom: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      assignation: 'CLASSE_MOBILE',
      sourceFinancement: 'PROJET_PEEF_BM'
    });
    showToast(`Tablette ${createdTab.numeroSerie} ajoutée au parc avec succès.`);
  };

  // Soumission nouveau ticket
  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketForm.etablissement || !newTicketForm.description) {
      showToast('⚠️ Veuillez remplir l’établissement et la description.');
      return;
    }
    const createdTicket: TicketMaintenanceNumerique = {
      id: `TCK-${Date.now()}`,
      numeroTicket: `TICK-DIES-${Math.floor(1000 + Math.random() * 9000)}`,
      etablissement: newTicketForm.etablissement,
      region: newTicketForm.region,
      typeProbleme: newTicketForm.typeProbleme,
      urgence: newTicketForm.urgence,
      dateOuverture: new Date().toLocaleDateString('fr-FR'),
      technicienAssigne: `Technicien Antenne DREN ${newTicketForm.region}`,
      statut: 'OUVERT',
      description: newTicketForm.description
    };
    setTickets(prev => [createdTicket, ...prev]);
    setIsNewTicketModalOpen(false);
    setNewTicketForm({
      etablissement: '',
      region: 'Niamey',
      typeProbleme: 'ECRAN_CASSE',
      urgence: 'NORMALE',
      description: ''
    });
    showToast(`Ticket ${createdTicket.numeroTicket} enregistré et transmis au pôle technique.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast de confirmation */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="WORKSPACE"
        currentUser={currentUser}
        activeSubMenuLabel="Transition Numérique & Parc Éducatif"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière d'en-tête */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <Wifi className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Plan National Numérique Éducatif (PNNE 2026-2030)
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                DIES / DGM / DREN Niger
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Pilotage de la Transition Numérique & Parc de Tablettes
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Supervision en temps réel du déploiement des infrastructures numériques, du taux de couverture internet par établissement (VSAT solaire, Fibre, 4G rurale), de l'état de maintenance du parc de tablettes éducatives et des serveurs de ressources Kolibri hors-ligne.
            </p>
          </div>

          {/* KPI en-tête */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Couverture Internet</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{kpiStats.pctCouverture}%</div>
              <div className="text-[10px] text-white/90 font-medium">{kpiStats.etabsConnectes}/{kpiStats.totalEtabs} ciblés</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Tablettes en Service</div>
              <div className="text-2xl font-black text-white tabular-nums">{kpiStats.tablettesOperationnelles}</div>
              <div className="text-[10px] text-emerald-200 font-semibold">{kpiStats.pctDispo}% dispos</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Tickets Maintenance</div>
              <div className="text-2xl font-black text-rose-300 tabular-nums">{kpiStats.ticketsOuverts}</div>
              <div className="text-[10px] text-white/90 font-medium">Interventions actives</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Débit Moyen</div>
              <div className="text-2xl font-black text-white tabular-nums">{kpiStats.debitMoyen} Mbps</div>
              <div className="text-[10px] text-white/90 font-medium">Liaisons haut débit</div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('COUVERTURE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'COUVERTURE'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Wifi className="w-4 h-4" />
            <span>Couverture Internet & Débit</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-mono">
              {etablissements.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('PARC_TABLETTES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'PARC_TABLETTES'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Tablet className="w-4 h-4" />
            <span>Parc de Tablettes & Maintenance</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-600 text-white font-mono">
              {tablettes.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('TICKETS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'TICKETS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span>Ticketing & Dépannage Réseau</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-mono">
              {tickets.filter(t => t.statut !== 'RESOLU').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('KOLIBRI_SERVEURS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'KOLIBRI_SERVEURS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Serveurs Hors-Ligne Kolibri & RACHEL</span>
          </button>
        </div>
      </div>

      {/* Barre de filtres et recherche */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par établissement, n° série, UEI, ville..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500 font-medium">Région :</span>
            <select
              value={selectedRegion}
              onChange={e => setSelectedRegion(e.target.value)}
              className="py-1.5 px-2.5 text-xs border border-slate-200 rounded-lg bg-slate-50 font-semibold text-slate-700"
            >
              <option value="TOUTES">Toutes les 8 Régions</option>
              <option value="Niamey">Niamey</option>
              <option value="Tillabéri">Tillabéri</option>
              <option value="Dosso">Dosso</option>
              <option value="Tahoua">Tahoua</option>
              <option value="Maradi">Maradi</option>
              <option value="Zinder">Zinder</option>
              <option value="Diffa">Diffa</option>
              <option value="Agadez">Agadez</option>
            </select>
          </div>

          {activeTab === 'COUVERTURE' && (
            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-medium">Technologie :</span>
              <select
                value={filterConnectivite}
                onChange={e => setFilterConnectivite(e.target.value)}
                className="py-1.5 px-2.5 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-700"
              >
                <option value="TOUS">Toutes technologies</option>
                <option value="VSAT_SOLAIRE">VSAT Solaire (Starlink/Sotelgui)</option>
                <option value="FIBRE_OPTIQUE">Fibre Optique</option>
                <option value="4G_RURALE">4G Rurale</option>
                <option value="HORS_LIGNE_KOLIBRI">Kolibri Hors-Ligne</option>
              </select>
            </div>
          )}

          {activeTab === 'PARC_TABLETTES' && (
            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-medium">État matériel :</span>
              <select
                value={filterStatutTablette}
                onChange={e => setFilterStatutTablette(e.target.value)}
                className="py-1.5 px-2.5 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-700"
              >
                <option value="TOUS">Tous statuts</option>
                <option value="OPERATIONNEL">Opérationnel</option>
                <option value="MAINTENANCE_PREVENTIVE">Maintenance Préventive</option>
                <option value="EN_PANNE">En Panne</option>
                <option value="EN_REPARATION">En Réparation</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'PARC_TABLETTES' && (
            <button
              onClick={() => setIsNewTabletModalOpen(true)}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Enregistrer Tablette</span>
            </button>
          )}

          {activeTab === 'TICKETS' && (
            <button
              onClick={() => setIsNewTicketModalOpen(true)}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ouvrir Ticket Incident</span>
            </button>
          )}

          <button
            onClick={() => showToast('Rapport de transition numérique exporté en PDF.')}
            className="px-3 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimer Bilan</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : COUVERTURE INTERNET */}
      {activeTab === 'COUVERTURE' && (
        <div className="space-y-6">
          {/* Synthèse visuelle des modes de raccordement */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900">VSAT Solaire Éducatif</span>
                <Radio className="w-4 h-4 text-blue-600" />
              </div>
              <div className="mt-2 text-2xl font-black text-blue-800">42 Établissements</div>
              <div className="text-[11px] text-blue-700 mt-1">Starlink & Eutelsat pour zones rurales isolées</div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Fibre Optique</span>
                <Wifi className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-2 text-2xl font-black text-emerald-800">28 Établissements</div>
              <div className="text-[11px] text-emerald-700 mt-1">Débit &gt; 40 Mbps (Chefs-lieux de région)</div>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900">4G Rurale Institutionnelle</span>
                <Zap className="w-4 h-4 text-amber-600" />
              </div>
              <div className="mt-2 text-2xl font-black text-amber-800">65 Établissements</div>
              <div className="text-[11px] text-amber-700 mt-1">Routeurs industriels et forfaits groupés MEN</div>
            </div>

            <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-900">Kolibri / RACHEL Hors-Ligne</span>
                <Server className="w-4 h-4 text-purple-600" />
              </div>
              <div className="mt-2 text-2xl font-black text-purple-800">114 Établissements</div>
              <div className="text-[11px] text-purple-700 mt-1">Ressources complètes sans connexion permanente</div>
            </div>
          </div>

          {/* Tableau des établissements */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-600" />
                <span>Statut de Connectivité des Établissements Scolaires ({filteredEtablissements.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Télémétrie actualisée toutes les 10 minutes</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Établissement & UEI</th>
                    <th className="px-3 py-3">Région</th>
                    <th className="px-3 py-3">Technologie</th>
                    <th className="px-3 py-3">Débit</th>
                    <th className="px-3 py-3">Énergie</th>
                    <th className="px-3 py-3">Couverture Wi-Fi</th>
                    <th className="px-3 py-3">Tablettes</th>
                    <th className="px-3 py-3">Statut Liaison</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEtablissements.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{e.nom}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{e.codeUei} · {e.typeEtab}</div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">{e.region}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          e.typeConnectivite === 'FIBRE_OPTIQUE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : e.typeConnectivite === 'VSAT_SOLAIRE'
                            ? 'bg-blue-100 text-blue-800'
                            : e.typeConnectivite === '4G_RURALE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          <Wifi className="w-3 h-3" />
                          {e.typeConnectivite.replace(/_/g, ' ')}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">{e.fournisseur}</div>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-slate-800">
                        {e.debitMbps > 0 ? `${e.debitMbps} Mbps` : 'Hors-ligne local'}
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-[11px] font-medium text-slate-700 flex items-center gap-1">
                          <Zap className="w-3 h-3 text-amber-500" />
                          {e.sourceEnergie.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="w-24 bg-slate-100 rounded-full h-2">
                          <div
                            className="bg-amber-500 h-2 rounded-full"
                            style={{ width: `${e.tauxCouvertureWifiEtab}%` }}
                          ></div>
                        </div>
                        <div className="text-[10px] text-slate-500 font-semibold mt-0.5">{e.tauxCouvertureWifiEtab}% de la cour</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-800">{e.nbTablettesFonctionnelles} / {e.nbTablettesTotal}</div>
                        <div className="text-[10px] text-slate-400">
                          {Math.round((e.nbTablettesFonctionnelles / e.nbTablettesTotal) * 100)}% opérationnelles
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          e.statutLiaison === 'EN_LIGNE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : e.statutLiaison === 'INSTABLE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            e.statutLiaison === 'EN_LIGNE' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                          }`}></span>
                          {e.statutLiaison}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">{e.dateDernierPing}</div>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => showToast(`Ping télémétrique envoyé à ${e.nom}. Latence : 42ms.`)}
                          className="px-2 py-1 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-md font-semibold text-[11px] cursor-pointer"
                        >
                          Tester Ping
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : PARC DE TABLETTES */}
      {activeTab === 'PARC_TABLETTES' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="text-xs font-bold text-emerald-900">Tablettes 100% Opérationnelles</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {tablettes.filter(t => t.statut === 'OPERATIONNEL').length} unités
              </div>
              <div className="text-[11px] text-emerald-800 mt-0.5">Verrouillage MDM actif · Contenus à jour</div>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="text-xs font-bold text-amber-900">En Maintenance / Révision</div>
              <div className="text-2xl font-black text-amber-700 mt-1">
                {tablettes.filter(t => t.statut === 'MAINTENANCE_PREVENTIVE' || t.statut === 'EN_REPARATION').length} unités
              </div>
              <div className="text-[11px] text-amber-800 mt-0.5">Batteries & connecteurs en cours de révision</div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl">
              <div className="text-xs font-bold text-rose-900">Tablettes Hors Service / Pannes</div>
              <div className="text-2xl font-black text-rose-700 mt-1">
                {tablettes.filter(t => t.statut === 'EN_PANNE').length} unités
              </div>
              <div className="text-[11px] text-rose-800 mt-0.5">Écrans fissurés ou pannes carte mère</div>
            </div>
          </div>

          {/* Grille des tablettes */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Tablet className="w-4 h-4 text-emerald-600" />
                <span>Inventaire National des Terminaux et Tablettes Éducatives ({filteredTablettes.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Télésurveillance MDM intégrée</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Numéro de Série & Modèle</th>
                    <th className="px-3 py-3">Établissement</th>
                    <th className="px-3 py-3">Région</th>
                    <th className="px-3 py-3">Assignation</th>
                    <th className="px-3 py-3">Bailleur / Financement</th>
                    <th className="px-3 py-3">Santé Batterie</th>
                    <th className="px-3 py-3">Statut Matériel</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTablettes.map(tab => (
                    <tr key={tab.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 font-mono flex items-center gap-1.5">
                          <Tablet className="w-3.5 h-3.5 text-slate-400" />
                          {tab.numeroSerie}
                        </div>
                        <div className="text-[10px] text-slate-500">{tab.modele}</div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-800">{tab.etablissementNom}</td>
                      <td className="px-3 py-3 text-slate-600 font-medium">{tab.region}</td>
                      <td className="px-3 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {tab.assignation.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{tab.sourceFinancement.replace(/_/g, ' ')}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                tab.etatBatteriePct > 60
                                  ? 'bg-emerald-500'
                                  : tab.etatBatteriePct > 25
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${tab.etatBatteriePct}%` }}
                            ></div>
                          </div>
                          <span className="font-mono text-[10px] font-bold text-slate-700">{tab.etatBatteriePct}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tab.statut === 'OPERATIONNEL'
                            ? 'bg-emerald-100 text-emerald-800'
                            : tab.statut === 'MAINTENANCE_PREVENTIVE'
                            ? 'bg-blue-100 text-blue-800'
                            : tab.statut === 'EN_REPARATION'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {tab.statut.replace(/_/g, ' ')}
                        </span>
                        {tab.panneSignalee && (
                          <div className="text-[10px] text-rose-600 font-medium mt-0.5 truncate max-w-xs">
                            {tab.panneSignalee}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => {
                            showToast(`Commande MDM de verrouillage/synchronisation envoyée à ${tab.numeroSerie}`);
                          }}
                          className="px-2 py-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-md font-semibold text-[11px] cursor-pointer"
                        >
                          Synchroniser MDM
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : TICKETS DE MAINTENANCE */}
      {activeTab === 'TICKETS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-rose-600" />
                <span>Registre des Incidents & Interventions Techniques Régionales</span>
              </h3>
              <span className="text-xs text-slate-500">Service Helpdesk DIES / Support TIC</span>
            </div>

            <div className="divide-y divide-slate-100">
              {tickets.map(ticket => (
                <div key={ticket.id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                        {ticket.numeroTicket}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ticket.urgence === 'CRITIQUE'
                          ? 'bg-rose-100 text-rose-800'
                          : ticket.urgence === 'ELEVEE'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {ticket.urgence}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ticket.statut === 'RESOLU'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {ticket.statut}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900">
                      {ticket.etablissement} ({ticket.region}) — {ticket.typeProbleme.replace(/_/g, ' ')}
                    </div>

                    <div className="text-xs text-slate-600">
                      {ticket.description}
                    </div>

                    <div className="text-[10px] text-slate-400 flex items-center gap-3 pt-1">
                      <span>Ouvert le : {ticket.dateOuverture}</span>
                      <span>•</span>
                      <span>Assigné à : {ticket.technicienAssigne}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {ticket.statut !== 'RESOLU' ? (
                      <button
                        onClick={() => {
                          setTickets(prev =>
                            prev.map(t => (t.id === ticket.id ? { ...t, statut: 'RESOLU' } : t))
                          );
                          showToast(`Ticket ${ticket.numeroTicket} marqué comme RÉSOLU.`);
                        }}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Clôturer Résolu</span>
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-bold text-xs flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Résolu
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 4 : SERVEURS KOLIBRI / RACHEL */}
      {activeTab === 'KOLIBRI_SERVEURS' && (
        <div className="space-y-6">
          <div className="p-5 bg-purple-50 border border-purple-200 rounded-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black text-purple-950 flex items-center gap-2">
                  <Server className="w-5 h-5 text-purple-700" />
                  Réseau de Micro-Serveurs Hors-Ligne Kolibri & RACHEL Plus
                </h3>
                <p className="text-xs text-purple-800 mt-1 max-w-2xl leading-relaxed">
                  Dispositif de continuité pédagogique pour les zones blanches et écoles enclavées du Niger. Les micro-serveurs (Raspberry Pi 4 / mini-PC industriels solaires) diffusent la plateforme Kolibri en Wi-Fi local sans nécessiter de forfait Internet.
                </p>
              </div>

              <button
                onClick={() => showToast('Mise à jour des catalogues pédagogiques Kolibri déployée sur le CDN local.')}
                className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
              >
                Diffuser Mise à Jour Pédagogique
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Micro-serveurs déployés</div>
              <div className="text-2xl font-black text-slate-800 mt-1">114 Serveurs</div>
              <div className="text-xs text-emerald-600 font-semibold mt-1">100% alimentés par kits solaires</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Ressources hébergées</div>
              <div className="text-2xl font-black text-slate-800 mt-1">12 400 Leçons</div>
              <div className="text-xs text-slate-500 mt-1">Manuels officiels INDRAP, Khan Academy Fr, audio ORTN</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Élèves connectés par jour</div>
              <div className="text-2xl font-black text-slate-800 mt-1">~38 500 Élèves</div>
              <div className="text-xs text-slate-500 mt-1">Consultation quotidienne en classe</div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : NOUVELLE TABLETTE */}
      {isNewTabletModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Tablet className="w-4 h-4 text-emerald-600" />
                Enregistrer un Terminal Éducatif
              </h3>
              <button
                onClick={() => setIsNewTabletModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTablet} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Numéro de Série (S/N) ou IMEI *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: SN-EDUTAB-2026-0599"
                  value={newTabForm.numeroSerie}
                  onChange={e => setNewTabForm({ ...newTabForm, numeroSerie: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Modèle</label>
                <input
                  type="text"
                  value={newTabForm.modele}
                  onChange={e => setNewTabForm({ ...newTabForm, modele: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Région</label>
                  <select
                    value={newTabForm.region}
                    onChange={e => setNewTabForm({ ...newTabForm, region: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assignation</label>
                  <select
                    value={newTabForm.assignation}
                    onChange={e => setNewTabForm({ ...newTabForm, assignation: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  >
                    <option value="CLASSE_MOBILE">Classe Mobile</option>
                    <option value="SALLE_INFORMATIQUE">Salle Informatique</option>
                    <option value="ENSEIGNANT">Enseignant</option>
                    <option value="ELEVE_BOURSIER">Élève Boursier</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Établissement Bénéficiaire</label>
                <input
                  type="text"
                  value={newTabForm.etablissementNom}
                  onChange={e => setNewTabForm({ ...newTabForm, etablissementNom: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source de Financement</label>
                <select
                  value={newTabForm.sourceFinancement}
                  onChange={e => setNewTabForm({ ...newTabForm, sourceFinancement: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                >
                  <option value="PROJET_PEEF_BM">Projet PEEF (Banque Mondiale)</option>
                  <option value="DOTATION_ETAT">Budget National / État</option>
                  <option value="UNICEF">Programme Éducation UNICEF</option>
                  <option value="AFD_FSD">Coopération AFD</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewTabletModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg font-bold cursor-pointer"
                >
                  Enregistrer & Sceller
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : NOUVEAU TICKET D'INCIDENT */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-amber-600" />
                Déclarer un Incident Technique Numérique
              </h3>
              <button
                onClick={() => setIsNewTicketModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Établissement Scolaire Concerné *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: CES Téra ou Lycée Dan Baskoré"
                  value={newTicketForm.etablissement}
                  onChange={e => setNewTicketForm({ ...newTicketForm, etablissement: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Région</label>
                  <select
                    value={newTicketForm.region}
                    onChange={e => setNewTicketForm({ ...newTicketForm, region: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Urgence</label>
                  <select
                    value={newTicketForm.urgence}
                    onChange={e => setNewTicketForm({ ...newTicketForm, urgence: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  >
                    <option value="NORMALE">Normale</option>
                    <option value="ELEVEE">Élevée</option>
                    <option value="CRITIQUE">Critique (Bloque les cours)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Type de Panne</label>
                <select
                  value={newTicketForm.typeProbleme}
                  onChange={e => setNewTicketForm({ ...newTicketForm, typeProbleme: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                >
                  <option value="ECRAN_CASSE">Écran de tablette cassé</option>
                  <option value="BATTERIE_HS">Batterie hors d'usage</option>
                  <option value="PANNE_ROUTEUR_VSAT">Panne Antenne / Routeur VSAT</option>
                  <option value="ONDELEUR_SOLAIRE">Panne Onduleur / Batterie Solaire</option>
                  <option value="SYSTEME_BLOQUE">Système bloqué / Mot de passe perdu</option>
                  <option value="AUTRE">Autre dysfonctionnement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description Détaillée *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Expliquez la panne constatée et les circonstances..."
                  value={newTicketForm.description}
                  onChange={e => setNewTicketForm({ ...newTicketForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewTicketModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs text-white bg-amber-600 hover:bg-amber-700 rounded-lg font-bold cursor-pointer"
                >
                  Transmettre au Pôle Support
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
