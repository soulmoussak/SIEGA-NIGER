// Module d'Inventaire et Suivi du Cycle de Vie du Matériel Pédagogique & Informatique (SIGEA Niger - DIES / DGM)
// Suivi du cycle de vie des équipements dans les établissements scolaires et alertes automatiques pour la maintenance préventive

import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Search,
  Filter,
  PlusCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Wrench,
  Laptop,
  FlaskConical,
  Sun,
  ShieldCheck,
  Calendar,
  Building2,
  MapPin,
  FileText,
  Printer,
  ChevronRight,
  TrendingDown,
  RefreshCw,
  QrCode,
  SlidersHorizontal,
  X,
  FileDown,
  Sparkles,
  AlertCircle,
  Info,
  Check,
  Zap,
  Activity,
  HardDriveDownload,
  PenTool
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';

export type CategorieMateriel =
  | 'INFORMATIQUE'
  | 'PEDAGOGIQUE_SCIENCES'
  | 'SOLAIRE_ENERGIE'
  | 'MOBILIER_SPECIALISE';

export type EtapeCycleVie =
  | 'ACQUISITION_RECENTE'
  | 'EN_SERVICE_OPTIMAL'
  | 'MAINTENANCE_PREVENTIVE_REQUISE'
  | 'EN_PANNE_REPARATION'
  | 'FIN_DE_VIE_DECLASSEMENT';

export type NiveauUrgenceAlerte = 'CRITIQUE' | 'ATTENTION' | 'NORMAL';

export interface EquipementInventaire {
  id: string;
  codeInventaire: string; // Ex: MIN-MAT-2024-NMY-0842
  designation: string;
  categorie: CategorieMateriel;
  etablissementId: string;
  etablissementNom: string;
  region: string;
  salleLocalisation: string;
  marqueModele: string;
  numeroSerie: string;
  dateAcquisition: string; // YYYY-MM-DD
  coutAcquisitionFcfa: number;
  fournisseurOuBailleur: string;
  dureeVieEstimeeAns: number;
  etapeCycleVie: EtapeCycleVie;
  etatPhysique: 'NEUF' | 'BON' | 'USAGE' | 'DEGRADE' | 'HORS_SERVICE';
  derniereMaintenanceDate: string;
  prochaineMaintenanceDate: string;
  frequenceMaintenanceMois: number;
  alerteMaintenance: {
    active: boolean;
    niveau: NiveauUrgenceAlerte;
    motif: string;
    actionRecommandee: string;
  };
  historiqueInterventions: {
    id: string;
    date: string;
    technicien: string;
    type: 'PREVENTIVE' | 'CURATIVE' | 'CALIBRAGE';
    rapport: string;
    coutFcfa: number;
  }[];
  specificationsTechniques?: string;
}

interface ModuleInventaireMaterielProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleInventaireMateriel: React.FC<ModuleInventaireMaterielProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglets de navigation
  const [activeTab, setActiveTab] = useState<
    'PARC_EQUIPEMENTS' | 'ALERTES_PREVENTIVES' | 'ORDRES_INTERVENTION' | 'CYCLE_VIE_ANALYTICS'
  >('PARC_EQUIPEMENTS');

  // Synchronisation avec les sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'mat_parc') setActiveTab('PARC_EQUIPEMENTS');
    else if (activeSubModule === 'mat_alertes') setActiveTab('ALERTES_PREVENTIVES');
    else if (activeSubModule === 'mat_interventions') setActiveTab('ORDRES_INTERVENTION');
    else if (activeSubModule === 'mat_analytics') setActiveTab('CYCLE_VIE_ANALYTICS');
  }, [activeSubModule]);

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState<string>('TOUS');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUS');
  const [selectedEtape, setSelectedEtape] = useState<string>('TOUS');
  const [filterAlertesSeulement, setFilterAlertesSeulement] = useState(false);

  // Modal détails équipement
  const [selectedItem, setSelectedItem] = useState<EquipementInventaire | null>(null);
  // Modal nouvel équipement
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  // Modal nouvelle intervention
  const [interventionModalItem, setInterventionModalItem] = useState<EquipementInventaire | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Base initiale de données d'inventaire national et d'établissements
  const [equipements, setEquipements] = useState<EquipementInventaire[]>([
    {
      id: 'EQ-2024-001',
      codeInventaire: 'MIN-MAT-2024-NMY-101',
      designation: 'Armoire Mobile de 25 Tablettes Solaires Enseignants/Élèves',
      categorie: 'INFORMATIQUE',
      etablissementId: 'ETAB-NMY-01',
      etablissementNom: 'Lycée Privilège Kassey (Niamey)',
      region: 'Niamey',
      salleLocalisation: 'Laboratoire Multimédia Numérique (Bloc C)',
      marqueModele: 'SahelTab Pro v3 - Batterie LiFePO4',
      numeroSerie: 'SN-ST2024-88419',
      dateAcquisition: '2024-02-15',
      coutAcquisitionFcfa: 4200000,
      fournisseurOuBailleur: 'Partenariat UNICEF / DIES',
      dureeVieEstimeeAns: 5,
      etapeCycleVie: 'MAINTENANCE_PREVENTIVE_REQUISE',
      etatPhysique: 'BON',
      derniereMaintenanceDate: '2025-10-10',
      prochaineMaintenanceDate: '2026-04-10',
      frequenceMaintenanceMois: 6,
      alerteMaintenance: {
        active: true,
        niveau: 'ATTENTION',
        motif: 'Échéance semestrielle dépassée : dépoussiérage des connecteurs de charge et calibrage BMS',
        actionRecommandee: 'Nettoyage contacts anti-poussière harmattan & mise à jour firmware'
      },
      historiqueInterventions: [
        {
          id: 'INT-01',
          date: '2025-10-10',
          technicien: 'M. Harouna Moussa (Technicien DIES)',
          type: 'PREVENTIVE',
          rapport: 'Remplacement de 2 câbles USB-C usés, test d’autonomie nominale à 94%',
          coutFcfa: 15000
        }
      ],
      specificationsTechniques: 'Écrans 10.1 pouces durcis, système Android Éducation Niger préchargé, protection surtension.'
    },
    {
      id: 'EQ-2023-018',
      codeInventaire: 'MIN-MAT-2023-MAR-042',
      designation: 'Kit Onduleur Hybride & Système Énergie Solaire 5 kVA',
      categorie: 'SOLAIRE_ENERGIE',
      etablissementId: 'ETAB-MAR-03',
      etablissementNom: 'CES Dan Baskoré de Maradi',
      region: 'Maradi',
      salleLocalisation: 'Local Technique Solaire & Baie de Brassage',
      marqueModele: 'Victron MultiPlus 48/5000 + 4x Batteries 200Ah',
      numeroSerie: 'VTR-2023-MAR-9901',
      dateAcquisition: '2023-09-01',
      coutAcquisitionFcfa: 7500000,
      fournisseurOuBailleur: 'Programme Banque Mondiale PEQPES',
      dureeVieEstimeeAns: 8,
      etapeCycleVie: 'MAINTENANCE_PREVENTIVE_REQUISE',
      etatPhysique: 'BON',
      derniereMaintenanceDate: '2025-08-20',
      prochaineMaintenanceDate: '2026-02-20',
      frequenceMaintenanceMois: 3,
      alerteMaintenance: {
        active: true,
        niveau: 'CRITIQUE',
        motif: 'Alerte Harmattan : accumulation de sable sur filtres de ventilation et vérification niveau électrolyte',
        actionRecommandee: 'Dépoussiérage immédiat des ventilateurs et test de tenue en charge sous 40°C'
      },
      historiqueInterventions: [
        {
          id: 'INT-02',
          date: '2025-08-20',
          technicien: 'Entreprise Énergie Solaire Maradi',
          type: 'PREVENTIVE',
          rapport: 'Nettoyage des 16 panneaux photovoltaïques en toiture et resserrage des borniers cuivre',
          coutFcfa: 45000
        }
      ],
      specificationsTechniques: 'Capacité 5000 VA / 4000 W, régulateur MPPT 150/70, monitoring Bluetooth.'
    },
    {
      id: 'EQ-2024-055',
      codeInventaire: 'MIN-MAT-2024-DSS-009',
      designation: 'Ensemble de 12 Microscopes Optiques Binoculaires de Laboratoire',
      categorie: 'PEDAGOGIQUE_SCIENCES',
      etablissementId: 'ETAB-DSS-02',
      etablissementNom: 'École Normale d’Instituteurs (ENI) de Dosso',
      region: 'Dosso',
      salleLocalisation: 'Laboratoire de Didactique des Sciences Expérimentales',
      marqueModele: 'Optika B-150 Series Grossissement 1000x',
      numeroSerie: 'LOT-OPT-DSS-2024',
      dateAcquisition: '2024-01-20',
      coutAcquisitionFcfa: 3600000,
      fournisseurOuBailleur: 'Budget National d’Investissement (BIE)',
      dureeVieEstimeeAns: 10,
      etapeCycleVie: 'EN_SERVICE_OPTIMAL',
      etatPhysique: 'NEUF',
      derniereMaintenanceDate: '2025-12-15',
      prochaineMaintenanceDate: '2026-06-15',
      frequenceMaintenanceMois: 6,
      alerteMaintenance: {
        active: false,
        niveau: 'NORMAL',
        motif: 'Équipement en cycle nominal, entretien régulier effectué',
        actionRecommandee: 'Prochaine vérification optique et déshumidification programmée pour Juin 2026'
      },
      historiqueInterventions: [
        {
          id: 'INT-03',
          date: '2025-12-15',
          technicien: 'Atelier de Pédagogie Scientifique DREN Dosso',
          type: 'CALIBRAGE',
          rapport: 'Nettoyage des prismes et lentilles à l’éther optique, graissage de la commande micrométrique',
          coutFcfa: 20000
        }
      ],
      specificationsTechniques: 'Objectifs achromatiques 4x, 10x, 40x, 100x immersion, éclairage LED blanc rechargeable.'
    },
    {
      id: 'EQ-2022-094',
      codeInventaire: 'MIN-MAT-2022-TAH-088',
      designation: 'Vidéoprojecteur Laser Interactif Courte Focale',
      categorie: 'INFORMATIQUE',
      etablissementId: 'ETAB-TAH-01',
      etablissementNom: 'Complexe d’Enseignement Secondaire Ader (Tahoua)',
      region: 'Tahoua',
      salleLocalisation: 'Salle de Conférence Pédagogique et Formation Continue',
      marqueModele: 'Epson EB-735Fi Laser 3600 Lumens',
      numeroSerie: 'EPS-LSR-TAH-4412',
      dateAcquisition: '2022-11-10',
      coutAcquisitionFcfa: 1850000,
      fournisseurOuBailleur: 'Coopération Bilatérale',
      dureeVieEstimeeAns: 6,
      etapeCycleVie: 'EN_PANNE_REPARATION',
      etatPhysique: 'DEGRADE',
      derniereMaintenanceDate: '2025-05-18',
      prochaineMaintenanceDate: '2025-11-18',
      frequenceMaintenanceMois: 6,
      alerteMaintenance: {
        active: true,
        niveau: 'CRITIQUE',
        motif: 'Erreur capteur thermique due à l’obstruction des ouïes d’aération lors des tempêtes de poussière',
        actionRecommandee: 'Nettoyage ultrasons du bloc ventilateur et test d’allumage sous tension régulée'
      },
      historiqueInterventions: [
        {
          id: 'INT-04',
          date: '2025-05-18',
          technicien: 'M. Abdoulaye Garba',
          type: 'CURATIVE',
          rapport: 'Remplacement du filtre à air électrostatique et recalibrage des stylets interactifs',
          coutFcfa: 35000
        }
      ],
      specificationsTechniques: 'Affichage jusqu’à 100 pouces, connectique HDMI, Wi-Fi Miracast intégré, stylets tactiles.'
    },
    {
      id: 'EQ-2025-003',
      codeInventaire: 'MIN-MAT-2025-TIL-014',
      designation: 'Serveur Pédagogique Hors-Ligne Kolibri & Médiathèque Numérique',
      categorie: 'INFORMATIQUE',
      etablissementId: 'ETAB-TIL-01',
      etablissementNom: 'Lycée de Tillabéri',
      region: 'Tillabéri',
      salleLocalisation: 'Centre de Documentation et d’Information (CDI)',
      marqueModele: 'Micro-Serveur Durci HP ProLiant MicroServer Gen10+',
      numeroSerie: 'HP-KB-TIL-2025-03',
      dateAcquisition: '2025-01-10',
      coutAcquisitionFcfa: 1600000,
      fournisseurOuBailleur: 'DFPC / Ministère de l’Éducation',
      dureeVieEstimeeAns: 5,
      etapeCycleVie: 'EN_SERVICE_OPTIMAL',
      etatPhysique: 'NEUF',
      derniereMaintenanceDate: '2026-01-15',
      prochaineMaintenanceDate: '2026-07-15',
      frequenceMaintenanceMois: 6,
      alerteMaintenance: {
        active: false,
        niveau: 'NORMAL',
        motif: 'Synchronisation et sauvegarde miroir à jour',
        actionRecommandee: 'Contrôle semestriel de l’espace disque et dépoussiérage préventif'
      },
      historiqueInterventions: [
        {
          id: 'INT-05',
          date: '2026-01-15',
          technicien: 'Équipe DSI/MEN Niamey',
          type: 'PREVENTIVE',
          rapport: 'Mise à jour des contenus pédagogiques nigériens du CP au CM2 et des annales du BEPC',
          coutFcfa: 0
        }
      ],
      specificationsTechniques: 'Processeur Xeon E-2224, 32 Go RAM, 2x SSD 2 To en RAID-1 miroir, hotspot Wi-Fi 6.'
    },
    {
      id: 'EQ-2021-077',
      codeInventaire: 'MIN-MAT-2021-ZND-091',
      designation: 'Lot de 50 Tables-Bancs Biplaces Métalliques à Haute Durabilité',
      categorie: 'MOBILIER_SPECIALISE',
      etablissementId: 'ETAB-ZND-04',
      etablissementNom: 'CEG 1 de Zinder',
      region: 'Zinder',
      salleLocalisation: 'Salles de Classe 6ème A et 6ème B',
      marqueModele: 'Modèle National DIES Renforcé Tube Rond 32mm',
      numeroSerie: 'LOT-ZND-2021-TB50',
      dateAcquisition: '2021-10-05',
      coutAcquisitionFcfa: 2750000,
      fournisseurOuBailleur: 'Artisans Métallurgistes de Zinder / Fonds Commun',
      dureeVieEstimeeAns: 8,
      etapeCycleVie: 'MAINTENANCE_PREVENTIVE_REQUISE',
      etatPhysique: 'USAGE',
      derniereMaintenanceDate: '2025-03-12',
      prochaineMaintenanceDate: '2026-03-12',
      frequenceMaintenanceMois: 12,
      alerteMaintenance: {
        active: true,
        niveau: 'ATTENTION',
        motif: 'Révision annuelle : resserrage des boulons d’ancrage et retouche peinture antirouille',
        actionRecommandee: 'Campagne de révision par l’artisan COGES avant la rentrée scolaire'
      },
      historiqueInterventions: [
        {
          id: 'INT-06',
          date: '2025-03-12',
          technicien: 'Soudure Artisanale Zinder',
          type: 'PREVENTIVE',
          rapport: 'Reprise des soudures sur 6 pupitres et remplacement des patins plastiques anti-bruit',
          coutFcfa: 40000
        }
      ],
      specificationsTechniques: 'Plateau bois rouge traité anti-termites, structure métallique avec crochets cartable.'
    }
  ]);

  // Formulaire pour nouvel équipement
  const [newEquipForm, setNewEquipForm] = useState({
    designation: '',
    categorie: 'INFORMATIQUE' as CategorieMateriel,
    etablissementNom: 'Lycée Privilège Kassey (Niamey)',
    region: 'Niamey',
    salleLocalisation: 'Salle Informatique Principale',
    marqueModele: '',
    numeroSerie: '',
    coutAcquisitionFcfa: 500000,
    fournisseurOuBailleur: 'Budget État - DIES',
    dureeVieEstimeeAns: 5,
    frequenceMaintenanceMois: 6,
    specificationsTechniques: ''
  });

  const userFullName = `${currentUser.prenom} ${currentUser.nom}`.trim() || 'Technicien DIES';

  // Formulaire nouvelle intervention
  const [newInterventionForm, setNewInterventionForm] = useState({
    technicien: userFullName,
    type: 'PREVENTIVE' as 'PREVENTIVE' | 'CURATIVE' | 'CALIBRAGE',
    rapport: '',
    coutFcfa: 15000,
    nouvelleEtape: 'EN_SERVICE_OPTIMAL' as EtapeCycleVie
  });

  // Données filtrées
  const filteredEquipements = useMemo(() => {
    return equipements.filter((item) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = item.designation.toLowerCase().includes(query);
        const matchCode = item.codeInventaire.toLowerCase().includes(query);
        const matchEtab = item.etablissementNom.toLowerCase().includes(query);
        const matchModel = item.marqueModele.toLowerCase().includes(query);
        if (!matchTitle && !matchCode && !matchEtab && !matchModel) return false;
      }

      if (selectedCategorie !== 'TOUS' && item.categorie !== selectedCategorie) {
        return false;
      }

      if (selectedRegion !== 'TOUS' && item.region !== selectedRegion) {
        return false;
      }

      if (selectedEtape !== 'TOUS' && item.etapeCycleVie !== selectedEtape) {
        return false;
      }

      if (filterAlertesSeulement && !item.alerteMaintenance.active) {
        return false;
      }

      return true;
    });
  }, [equipements, searchQuery, selectedCategorie, selectedRegion, selectedEtape, filterAlertesSeulement]);

  // Alertes actives
  const alertesActives = useMemo(() => {
    return equipements.filter((e) => e.alerteMaintenance.active);
  }, [equipements]);

  // Statistiques calculées
  const stats = useMemo(() => {
    const total = equipements.length;
    const valeurTotale = equipements.reduce((acc, curr) => acc + curr.coutAcquisitionFcfa, 0);
    const alertesCritiques = equipements.filter((e) => e.alerteMaintenance.active && e.alerteMaintenance.niveau === 'CRITIQUE').length;
    const alertesAttention = equipements.filter((e) => e.alerteMaintenance.active && e.alerteMaintenance.niveau === 'ATTENTION').length;
    const enPanne = equipements.filter((e) => e.etapeCycleVie === 'EN_PANNE_REPARATION').length;
    const optimal = equipements.filter((e) => e.etapeCycleVie === 'EN_SERVICE_OPTIMAL').length;

    return { total, valeurTotale, alertesCritiques, alertesAttention, enPanne, optimal };
  }, [equipements]);

  // Gestion de soumission d'un nouvel équipement
  const handleCreateEquipement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEquipForm.designation.trim()) {
      showToast('Veuillez renseigner la désignation de l’équipement');
      return;
    }

    const nextId = `EQ-2026-${Math.floor(100 + Math.random() * 900)}`;
    const regionCode = newEquipForm.region.substring(0, 3).toUpperCase();
    const codeInv = `MIN-MAT-2026-${regionCode}-${Math.floor(100 + Math.random() * 900)}`;

    const todayStr = new Date().toISOString().split('T')[0];
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + newEquipForm.frequenceMaintenanceMois);
    const nextDateStr = nextDate.toISOString().split('T')[0];

    const newItem: EquipementInventaire = {
      id: nextId,
      codeInventaire: codeInv,
      designation: newEquipForm.designation,
      categorie: newEquipForm.categorie,
      etablissementId: `ETAB-${regionCode}-99`,
      etablissementNom: newEquipForm.etablissementNom,
      region: newEquipForm.region,
      salleLocalisation: newEquipForm.salleLocalisation,
      marqueModele: newEquipForm.marqueModele || 'Modèle Républicain Agréé',
      numeroSerie: newEquipForm.numeroSerie || `SN-REG-${Date.now().toString().slice(-6)}`,
      dateAcquisition: todayStr,
      coutAcquisitionFcfa: Number(newEquipForm.coutAcquisitionFcfa) || 0,
      fournisseurOuBailleur: newEquipForm.fournisseurOuBailleur,
      dureeVieEstimeeAns: Number(newEquipForm.dureeVieEstimeeAns) || 5,
      etapeCycleVie: 'EN_SERVICE_OPTIMAL',
      etatPhysique: 'NEUF',
      derniereMaintenanceDate: todayStr,
      prochaineMaintenanceDate: nextDateStr,
      frequenceMaintenanceMois: Number(newEquipForm.frequenceMaintenanceMois) || 6,
      alerteMaintenance: {
        active: false,
        niveau: 'NORMAL',
        motif: 'Équipement neuf mis en service',
        actionRecommandee: `Prochaine révision préventive programmée pour le ${nextDateStr}`
      },
      historiqueInterventions: [
        {
          id: `INT-${Date.now()}`,
          date: todayStr,
          technicien: userFullName,
          type: 'PREVENTIVE',
          rapport: 'Mise en service initiale, test de bon fonctionnement et étiquetage code-barres SIGEA',
          coutFcfa: 0
        }
      ],
      specificationsTechniques: newEquipForm.specificationsTechniques
    };

    setEquipements([newItem, ...equipements]);
    setIsAddModalOpen(false);
    showToast(`Équipement "${newItem.designation}" enregistré sous le code ${newItem.codeInventaire} !`);
  };

  // Traitement d'une intervention de maintenance
  const handleValiderIntervention = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interventionModalItem) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + interventionModalItem.frequenceMaintenanceMois);
    const nextDateStr = nextDate.toISOString().split('T')[0];

    const updated = equipements.map((eq) => {
      if (eq.id === interventionModalItem.id) {
        return {
          ...eq,
          etapeCycleVie: newInterventionForm.nouvelleEtape,
          etatPhysique: newInterventionForm.nouvelleEtape === 'EN_SERVICE_OPTIMAL' ? ('BON' as const) : eq.etatPhysique,
          derniereMaintenanceDate: todayStr,
          prochaineMaintenanceDate: nextDateStr,
          alerteMaintenance: {
            active: newInterventionForm.nouvelleEtape !== 'EN_SERVICE_OPTIMAL',
            niveau: newInterventionForm.nouvelleEtape === 'EN_SERVICE_OPTIMAL' ? ('NORMAL' as const) : eq.alerteMaintenance.niveau,
            motif: newInterventionForm.nouvelleEtape === 'EN_SERVICE_OPTIMAL' ? 'Maintenance préventive effectuée avec succès' : eq.alerteMaintenance.motif,
            actionRecommandee: `Prochain contrôle préventif prévu le ${nextDateStr}`
          },
          historiqueInterventions: [
            {
              id: `INT-${Date.now()}`,
              date: todayStr,
              technicien: newInterventionForm.technicien,
              type: newInterventionForm.type,
              rapport: newInterventionForm.rapport || 'Intervention préventive réalisée conformément au protocole technique national.',
              coutFcfa: Number(newInterventionForm.coutFcfa) || 0
            },
            ...eq.historiqueInterventions
          ]
        };
      }
      return eq;
    });

    setEquipements(updated);
    setInterventionModalItem(null);
    showToast(`Rapport d'intervention validé pour ${interventionModalItem.codeInventaire} ! Alerte réinitialisée.`);
  };

  // Helper de badge statut du cycle de vie
  const getCycleBadge = (etape: EtapeCycleVie) => {
    switch (etape) {
      case 'EN_SERVICE_OPTIMAL':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> En Service Optimal
          </span>
        );
      case 'MAINTENANCE_PREVENTIVE_REQUISE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" /> Maintenance Requise
          </span>
        );
      case 'EN_PANNE_REPARATION':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-900 border border-rose-300 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-600" /> En Panne / Réparation
          </span>
        );
      case 'ACQUISITION_RECENTE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-600" /> Acquisition Récente
          </span>
        );
      case 'FIN_DE_VIE_DECLASSEMENT':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-800 border border-slate-300 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-slate-600" /> Déclassement / Réforme
          </span>
        );
    }
  };

  const getCategorieIcon = (cat: CategorieMateriel) => {
    switch (cat) {
      case 'INFORMATIQUE':
        return <Laptop className="w-4 h-4 text-cyan-600" />;
      case 'PEDAGOGIQUE_SCIENCES':
        return <FlaskConical className="w-4 h-4 text-purple-600" />;
      case 'SOLAIRE_ENERGIE':
        return <Sun className="w-4 h-4 text-amber-600" />;
      case 'MOBILIER_SPECIALISE':
        return <Boxes className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="INVENTAIRE_MATERIEL"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* En-tête officiel du module */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 font-mono">
                DIES · DGM · CYCLE DE VIE
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                PROACTION HORS-LIGNE
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Boxes className="w-7 h-7 text-emerald-700" />
              Inventaire du Matériel Pédagogique & Maintenance Préventive
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Suivi exhaustif du cycle de vie des équipements informatiques, didactiques et solaires des établissements scolaires du Niger. Détection automatique des cycles d'entretien et gestion des ordres d'intervention préventifs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Enregistrer un Équipement</span>
            </button>
            <button
              onClick={() => {
                window.print();
                showToast('Génération du bordereau officiel d’inventaire pour impression.');
              }}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Bordereau Inventaire</span>
            </button>
          </div>
        </div>

        {/* Cartes d'indicateurs clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 block">Total Parc Suivi</span>
            <div className="text-xl font-black text-slate-900 mt-0.5 flex items-center justify-between">
              <span>{stats.total} équipements</span>
              <Boxes className="w-4 h-4 text-slate-400" />
            </div>
            <span className="text-[10px] text-slate-500 font-mono mt-1 block">
              {(stats.valeurTotale / 1000000).toFixed(1)} M FCFA valeur
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
            <span className="text-[11px] font-bold text-rose-700 block">Alertes Critiques</span>
            <div className="text-xl font-black text-rose-900 mt-0.5 flex items-center justify-between">
              <span>{stats.alertesCritiques}</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <span className="text-[10px] text-rose-600 font-medium mt-1 block">
              Risque d'arrêt pédagogique
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 block">Alertes Préventives</span>
            <div className="text-xl font-black text-amber-900 mt-0.5 flex items-center justify-between">
              <span>{stats.alertesAttention}</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-[10px] text-amber-700 font-medium mt-1 block">
              Harmattan & poussière
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 block">En Service Optimal</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5 flex items-center justify-between">
              <span>{stats.optimal}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-[10px] text-emerald-700 font-medium mt-1 block">
              {Math.round((stats.optimal / stats.total) * 100)}% de disponibilité
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 col-span-2 lg:col-span-1">
            <span className="text-[11px] font-bold text-purple-800 block">En Panne / Atelier</span>
            <div className="text-xl font-black text-purple-900 mt-0.5 flex items-center justify-between">
              <span>{stats.enPanne}</span>
              <Wrench className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-[10px] text-purple-700 font-medium mt-1 block">
              Sous intervention DIES
            </span>
          </div>
        </div>
      </div>

      {/* Toast de notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'onglets */}
      <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 pt-2 rounded-t-xl shadow-xs">
        <button
          onClick={() => setActiveTab('PARC_EQUIPEMENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'PARC_EQUIPEMENTS'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>1. Parc & Cycle de Vie ({filteredEquipements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ALERTES_PREVENTIVES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'ALERTES_PREVENTIVES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>2. Alertes Maintenance Automatiques ({alertesActives.length})</span>
          {alertesActives.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-600 text-white font-mono">
              {alertesActives.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('ORDRES_INTERVENTION')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'ORDRES_INTERVENTION'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>3. Ordres de Travail & Interventions</span>
        </button>

        <button
          onClick={() => setActiveTab('CYCLE_VIE_ANALYTICS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'CYCLE_VIE_ANALYTICS'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>4. Tableau Analytique & Amortissement</span>
        </button>
      </div>

      {/* --- ONGLET 1: PARC D'ÉQUIPEMENTS & CYCLE DE VIE --- */}
      {activeTab === 'PARC_EQUIPEMENTS' && (
        <div className="space-y-4">
          {/* Filtres de recherche */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Rechercher par désignation, code, modèle, établissement..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <select
                  value={selectedCategorie}
                  onChange={(e) => setSelectedCategorie(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Toutes Catégories</option>
                  <option value="INFORMATIQUE">Informatique & Numérique</option>
                  <option value="PEDAGOGIQUE_SCIENCES">Sciences & Laboratoires</option>
                  <option value="SOLAIRE_ENERGIE">Énergie Solaire & Onduleurs</option>
                  <option value="MOBILIER_SPECIALISE">Mobilier Spécialisé</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Toutes Régions</option>
                  <option value="Niamey">Niamey</option>
                  <option value="Dosso">Dosso</option>
                  <option value="Maradi">Maradi</option>
                  <option value="Tahoua">Tahoua</option>
                  <option value="Tillabéri">Tillabéri</option>
                  <option value="Zinder">Zinder</option>
                  <option value="Diffa">Diffa</option>
                  <option value="Agadez">Agadez</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedEtape}
                  onChange={(e) => setSelectedEtape(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Toutes Étapes Cycle</option>
                  <option value="EN_SERVICE_OPTIMAL">En Service Optimal</option>
                  <option value="MAINTENANCE_PREVENTIVE_REQUISE">Maintenance Requise</option>
                  <option value="EN_PANNE_REPARATION">En Panne / Réparation</option>
                  <option value="FIN_DE_VIE_DECLASSEMENT">Déclassement</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={filterAlertesSeulement}
                    onChange={(e) => setFilterAlertesSeulement(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>Afficher uniquement les équipements en alerte</span>
                </label>
              </div>
              <div className="text-slate-400">
                {filteredEquipements.length} équipement(s) répertorié(s)
              </div>
            </div>
          </div>

          {/* Liste des équipements en grille */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEquipements.map((item) => (
              <div
                key={item.id}
                className={`bg-white rounded-xl border p-4.5 shadow-xs transition-all hover:shadow-md flex flex-col justify-between ${
                  item.alerteMaintenance.active && item.alerteMaintenance.niveau === 'CRITIQUE'
                    ? 'border-rose-300 ring-1 ring-rose-300'
                    : item.alerteMaintenance.active
                    ? 'border-amber-300'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-slate-100">
                        {getCategorieIcon(item.categorie)}
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-500 block">
                          {item.codeInventaire}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                          {item.designation}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{item.etablissementNom}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.salleLocalisation} ({item.region})</span>
                    </div>
                  </div>

                  {/* Alerte préventive contextuelle si active */}
                  {item.alerteMaintenance.active && (
                    <div
                      className={`p-2.5 rounded-lg text-xs space-y-1 ${
                        item.alerteMaintenance.niveau === 'CRITIQUE'
                          ? 'bg-rose-50 text-rose-900 border border-rose-200'
                          : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-[11px]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Alerte Préventive : {item.alerteMaintenance.niveau}</span>
                      </div>
                      <p className="text-[11px] leading-tight text-slate-700">
                        {item.alerteMaintenance.motif}
                      </p>
                    </div>
                  )}

                  {/* Dates du cycle */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Dernier entretien :</span>
                      <span className="font-semibold text-slate-700">{item.derniereMaintenanceDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Prochaine révision :</span>
                      <span
                        className={`font-semibold ${
                          item.alerteMaintenance.active ? 'text-amber-700' : 'text-slate-700'
                        }`}
                      >
                        {item.prochaineMaintenanceDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>{getCycleBadge(item.etapeCycleVie)}</div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setInterventionModalItem(item);
                        setNewInterventionForm({
                          technicien: userFullName,
                          type: item.etapeCycleVie === 'EN_PANNE_REPARATION' ? 'CURATIVE' : 'PREVENTIVE',
                          rapport: item.alerteMaintenance.actionRecommandee || 'Intervention de routine',
                          coutFcfa: 15000,
                          nouvelleEtape: 'EN_SERVICE_OPTIMAL'
                        });
                      }}
                      title="Déclencher une maintenance préventive"
                      className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50 cursor-pointer border border-amber-200"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setSelectedItem(item)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer flex items-center gap-1"
                    >
                      <span>Fiche</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: ALERTES MAINTENANCE AUTOMATIQUES --- */}
      {activeTab === 'ALERTES_PREVENTIVES' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <Zap className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-xs font-black text-amber-900 uppercase">
                Système Automatique d'Alertes Préventives du Matériel Pédagogique
              </h3>
              <p className="text-xs text-amber-800 mt-1">
                Le SIGEA calcule quotidiennement les durées d'exposition à l'harmattan, les heures de fonctionnement solaire et les dates anniversaires d'entretien. Les alertes ci-dessous préviennent les pannes critiques avant interruption des cours.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {alertesActives.map((eq) => (
              <div
                key={eq.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        eq.alerteMaintenance.niveau === 'CRITIQUE'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {eq.alerteMaintenance.niveau}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {eq.codeInventaire}
                    </span>
                    <span className="text-xs font-bold text-slate-800">· {eq.designation}</span>
                  </div>

                  <p className="text-xs font-semibold text-slate-900">
                    Motif : {eq.alerteMaintenance.motif}
                  </p>

                  <div className="text-xs text-slate-600 flex items-center gap-2">
                    <span className="font-bold text-emerald-800">Action recommandée :</span>
                    <span>{eq.alerteMaintenance.actionRecommandee}</span>
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center gap-3">
                    <span>Établissement : <strong>{eq.etablissementNom}</strong></span>
                    <span>Localisation : <strong>{eq.salleLocalisation}</strong></span>
                    <span>Dernier contrôle : <strong>{eq.derniereMaintenanceDate}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setInterventionModalItem(eq);
                      setNewInterventionForm({
                        technicien: userFullName,
                        type: 'PREVENTIVE',
                        rapport: eq.alerteMaintenance.actionRecommandee,
                        coutFcfa: 15000,
                        nouvelleEtape: 'EN_SERVICE_OPTIMAL'
                      });
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Lancer Intervention</span>
                  </button>
                  <button
                    onClick={() => setSelectedItem(eq)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: ORDRES D'INTERVENTION --- */}
      {activeTab === 'ORDRES_INTERVENTION' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Journal Central des Interventions de Maintenance
              </h3>
              <span className="text-xs text-slate-500">
                Traçabilité des maintenances préventives, curatives et calibrages de précision
              </span>
            </div>
            <button
              onClick={() => {
                window.print();
                showToast('Export du registre officiel de maintenance...');
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimer Registre</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                <tr>
                  <th className="p-3 font-semibold">Date</th>
                  <th className="p-3 font-semibold">Code / Équipement</th>
                  <th className="p-3 font-semibold">Établissement</th>
                  <th className="p-3 font-semibold">Type</th>
                  <th className="p-3 font-semibold">Technicien Assigné</th>
                  <th className="p-3 font-semibold">Rapport Technique</th>
                  <th className="p-3 font-semibold text-right">Coût (FCFA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {equipements.flatMap((eq) =>
                  eq.historiqueInterventions.map((hist) => (
                    <tr key={hist.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-medium text-slate-600">{hist.date}</td>
                      <td className="p-3">
                        <span className="font-mono font-bold text-emerald-800 block">{eq.codeInventaire}</span>
                        <span className="text-[11px] text-slate-500 line-clamp-1">{eq.designation}</span>
                      </td>
                      <td className="p-3 text-[11px]">{eq.etablissementNom}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            hist.type === 'PREVENTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : hist.type === 'CURATIVE'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {hist.type}
                        </span>
                      </td>
                      <td className="p-3 font-medium">{hist.technicien}</td>
                      <td className="p-3 max-w-xs text-[11px] text-slate-600">{hist.rapport}</td>
                      <td className="p-3 font-mono font-bold text-right text-slate-900">
                        {hist.coutFcfa.toLocaleString()} F
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ONGLET 4: TABLEAU ANALYTIQUE & AMORTISSEMENT --- */}
      {activeTab === 'CYCLE_VIE_ANALYTICS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-700" />
              Répartition par Catégorie de Matériel
            </h3>

            <div className="space-y-3">
              {[
                { label: 'Informatique & Numérique Éducatif', cat: 'INFORMATIQUE', count: 3, pct: '50%' },
                { label: 'Sciences, Didactique & Laboratoires', cat: 'PEDAGOGIQUE_SCIENCES', count: 1, pct: '17%' },
                { label: 'Énergie Solaire & Onduleurs 5kVA', cat: 'SOLAIRE_ENERGIE', count: 1, pct: '17%' },
                { label: 'Mobilier & Pupitres Métalliques', cat: 'MOBILIER_SPECIALISE', count: 1, pct: '16%' }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-700">
                    <span>{item.label}</span>
                    <span className="font-mono text-slate-900">{item.count} lots ({item.pct})</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: item.pct,
                        backgroundColor: theme.colors.accentPrimary
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Politique Nationale de Maintenance Préventive en Milieu Sahélien
            </h3>
            <div className="text-xs text-slate-600 space-y-2.5">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">1. Protocole Harmattan (Nov - Mars) :</span>
                Fréquence de dépoussiérage portée à 30 jours pour tous les onduleurs, ordinateurs et vidéoprojecteurs.
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">2. Protection Hivernage (Juil - Sept) :</span>
                Contrôle de mise à la terre des parafoudres solaires et vérification de l'étanchéité des toitures de salles informatiques.
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">3. Déclassement Réglementaire :</span>
                Tout équipement réformé après 8 ans fait l'objet d'un recyclage certifié par la DIES et la commission d'inventaire.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE 1: DÉTAILS D'UN ÉQUIPEMENT (FICHE TECHNIQUE & QR) --- */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  {selectedItem.codeInventaire}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  {selectedItem.designation}
                </h3>
                <span className="text-xs text-slate-500">
                  {selectedItem.etablissementNom} · {selectedItem.salleLocalisation}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block">Marque / Modèle :</span>
                <span className="font-bold text-slate-800">{selectedItem.marqueModele}</span>
              </div>
              <div>
                <span className="text-slate-400 block">N° de Série :</span>
                <span className="font-mono font-bold text-slate-800">{selectedItem.numeroSerie}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Date d'Acquisition :</span>
                <span className="font-semibold text-slate-800">{selectedItem.dateAcquisition}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Coût d'Acquisition :</span>
                <span className="font-bold text-slate-900 font-mono">
                  {selectedItem.coutAcquisitionFcfa.toLocaleString()} FCFA
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Bailleur / Financement :</span>
                <span className="font-medium text-slate-800">{selectedItem.fournisseurOuBailleur}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Durée de Vie Estimée :</span>
                <span className="font-medium text-slate-800">{selectedItem.dureeVieEstimeeAns} ans</span>
              </div>
            </div>

            {selectedItem.specificationsTechniques && (
              <div className="text-xs space-y-1">
                <span className="font-bold text-slate-700">Spécifications Techniques :</span>
                <p className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-600">
                  {selectedItem.specificationsTechniques}
                </p>
              </div>
            )}

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                  <QrCode className="w-9 h-9 text-slate-800" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-800 block">Étiquette Inventaire Officielle</span>
                  <span className="text-[10px] text-slate-500 font-mono">SIGEA-ID: {selectedItem.id}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-white flex items-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Imprimer QR</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE 2: NOUVEL ÉQUIPEMENT AU PARC --- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  Direction des Infrastructures & Équipements Scolaires
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  Enregistrer un Nouvel Équipement au Parc
                </h3>
                <span className="text-xs text-slate-500">
                  Attribution automatique de code inventaire national et planification préventive
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEquipement} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Désignation de l'Équipement *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Lot de 15 Ordinateurs Portables Solaires Durcis"
                  value={newEquipForm.designation}
                  onChange={(e) => setNewEquipForm({ ...newEquipForm, designation: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Catégorie *</label>
                  <select
                    value={newEquipForm.categorie}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, categorie: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="INFORMATIQUE">Informatique & Numérique</option>
                    <option value="PEDAGOGIQUE_SCIENCES">Sciences & Laboratoire</option>
                    <option value="SOLAIRE_ENERGIE">Énergie Solaire & Onduleurs</option>
                    <option value="MOBILIER_SPECIALISE">Mobilier Spécialisé</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région *</label>
                  <select
                    value={newEquipForm.region}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, region: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Établissement Bénéficiaire</label>
                  <input
                    type="text"
                    required
                    value={newEquipForm.etablissementNom}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, etablissementNom: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Salle / Emplacement</label>
                  <input
                    type="text"
                    required
                    value={newEquipForm.salleLocalisation}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, salleLocalisation: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Marque & Modèle</label>
                  <input
                    type="text"
                    placeholder="Ex : Dell Latitude 3420 Éducation"
                    value={newEquipForm.marqueModele}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, marqueModele: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">N° de Série Constructeur</label>
                  <input
                    type="text"
                    placeholder="Ex : SN-2026-NGR-881"
                    value={newEquipForm.numeroSerie}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, numeroSerie: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Coût Achat (FCFA)</label>
                  <input
                    type="number"
                    min={0}
                    value={newEquipForm.coutAcquisitionFcfa}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, coutAcquisitionFcfa: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bailleur / Dotation</label>
                  <input
                    type="text"
                    value={newEquipForm.fournisseurOuBailleur}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, fournisseurOuBailleur: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cycle Entretien (Mois)</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={newEquipForm.frequenceMaintenanceMois}
                    onChange={(e) => setNewEquipForm({ ...newEquipForm, frequenceMaintenanceMois: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Spécifications & Remarques</label>
                <textarea
                  rows={2}
                  value={newEquipForm.specificationsTechniques}
                  onChange={(e) => setNewEquipForm({ ...newEquipForm, specificationsTechniques: e.target.value })}
                  placeholder="Caractéristiques techniques, accessoires inclus, état des batteries..."
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Valider et Générer Fiche Inventaire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODALE 3: NOUVELLE INTERVENTION DE MAINTENANCE --- */}
      {interventionModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  Ordre de Travail Technique
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  Intervention de Maintenance
                </h3>
                <span className="text-xs text-slate-500">
                  {interventionModalItem.codeInventaire} · {interventionModalItem.designation}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInterventionModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleValiderIntervention} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Technicien / Prestataire</label>
                  <input
                    type="text"
                    required
                    value={newInterventionForm.technicien}
                    onChange={(e) => setNewInterventionForm({ ...newInterventionForm, technicien: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type d'Intervention</label>
                  <select
                    value={newInterventionForm.type}
                    onChange={(e) => setNewInterventionForm({ ...newInterventionForm, type: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold"
                  >
                    <option value="PREVENTIVE">Maintenance Préventive</option>
                    <option value="CURATIVE">Maintenance Curative (Panne)</option>
                    <option value="CALIBRAGE">Calibrage / Contrôle Qualité</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Statut Post-Intervention</label>
                  <select
                    value={newInterventionForm.nouvelleEtape}
                    onChange={(e) => setNewInterventionForm({ ...newInterventionForm, nouvelleEtape: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold text-emerald-800"
                  >
                    <option value="EN_SERVICE_OPTIMAL">En Service Optimal (Alerte levée)</option>
                    <option value="EN_PANNE_REPARATION">En attente de pièces détachées</option>
                    <option value="FIN_DE_VIE_DECLASSEMENT">Déclassé pour réforme</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Coût Intervention (FCFA)</label>
                  <input
                    type="number"
                    min={0}
                    value={newInterventionForm.coutFcfa}
                    onChange={(e) => setNewInterventionForm({ ...newInterventionForm, coutFcfa: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Rapport & Travaux Réalisés</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Dépoussiérage des ventilateurs, contrôle du serrage, remplacement câbles, test charge..."
                  value={newInterventionForm.rapport}
                  onChange={(e) => setNewInterventionForm({ ...newInterventionForm, rapport: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInterventionModalItem(null)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer l'Intervention & Clore l'Alerte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
