import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Truck, 
  Boxes, 
  ClipboardList, 
  PlusCircle, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ArrowRight, 
  FileText, 
  Download, 
  FileSpreadsheet, 
  Send, 
  Building2, 
  MapPin, 
  Eye, 
  QrCode, 
  Layers, 
  CheckSquare, 
  RefreshCw, 
  Archive, 
  BarChart3, 
  Calendar, 
  UserCheck, 
  ShieldCheck, 
  BookOpen,
  AlertOctagon,
  Zap,
  Flame,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Maximize2,
  XCircle,
  Network
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { ValidationService } from '../../services/validationService';
import { D3LogistiqueFluxCartographie } from './logistique/D3LogistiqueFluxCartographie';

interface ModuleLogistiqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export interface StockMonthlyTrend {
  mois: string;          // Ex: 'Avr 26', 'Mai 26', 'Juin 26', 'Juil 26', 'Août 26', 'Sept 26'
  stockNiveau: number;   // Niveau de stock disponible à la fin du mois
  consommation: number;  // Quantité distribuée / consommée au cours du mois
  dotationRecue: number; // Quantité reçue en réassort durant le mois
  seuilCritique: number; // Seuil critique de sécurité pour référence visuelle
}

export interface StockArticle {
  id: string;
  codeArticle: string;
  designation: string;
  categorie: 'FOURNITURES_ELEVES' | 'MANUELS_LIVRETS' | 'MATERIEL_DIDACTIQUE' | 'MOBILIER_SCOLAIRE' | 'KITS_URGENCE';
  entrepotPrincipal: string;
  quantiteTotale: number;
  quantiteReservee: number;
  quantiteDisponible: number;
  seuilAlerte: number;
  seuilCritique: number; // Seuil sous lequel l'article passe en alerte rouge avec proposition de réapprovisionnement automatique
  uniteMesure: string;
  conditionnement: string;
  coutUnitaireEstime: number; // en FCFA
  derniereReception: string;
  statut: 'DISPONIBLE' | 'ALERTE_STOCK' | 'RUPTURE_IMMINENTE';
  reapprovisionnementAutoId?: string;
  dateDernierReapproAuto?: string;
  quantiteReapproAutoCommandee?: number;
  historiqueMensuel: StockMonthlyTrend[];
  consommationMoyenneMensuelle?: number;
  autonomieEstimeeMois?: number;
}

export interface DistributionShipment {
  id: string;
  numeroBordereau: string;
  dateExpedition: string;
  dateReceptionPrevue: string;
  dateReceptionEffective?: string;
  origineEntrepot: string;
  destinationEtablissement: string;
  codeUEI: string;
  region: string;
  departement: string;
  transporteur: string;
  chauffeurContact: string;
  articles: Array<{ designation: string; quantite: number; unite: string }>;
  statut: 'EN_PREPARATION' | 'EN_TRANSIT' | 'LIVRE_CONFORME' | 'RECEPTIONNE_AVEC_RESERVES';
  baseLegale: string;
  responsableReception?: string;
}

export interface DemandeMateriel {
  id: string;
  numeroRequisition: string;
  codeUEI: string;
  etablissementNom: string;
  region: string;
  departement: string;
  dateDemande: string;
  demandeurNom: string;
  demandeurRole: string;
  effectifEleves: number;
  nombreSallesClasses: number;
  urgence: 'NORMALE' | 'HAUTE' | 'URGENCE_ABSOLUE_CRIS';
  motifJustification: string;
  articlesDemandes: Array<{
    designation: string;
    quantiteDemandee: number;
    quantiteAccordee?: number;
    unite: string;
  }>;
  statut: 'SOUMISE' | 'VALIDEE_INSPECTION' | 'APPROUVEE_DOTATION' | 'EN_LIVRAISON' | 'CLOTUREE' | 'REJETEE';
  avisInspecteur?: string;
  motifRejet?: string;
  historiqueValidation?: Array<{
    etape: string;
    acteurNom: string;
    acteurRole: string;
    action: string;
    date: string;
    commentaire?: string;
  }>;
}

const INITIAL_STOCKS: StockArticle[] = [
  {
    id: 'STK-001',
    codeArticle: 'MAN-CP-FR-2026',
    designation: 'Manuels de Lecture et Français CP (Édition Officielle MEN)',
    categorie: 'MANUELS_LIVRETS',
    entrepotPrincipal: 'Magasin Central MEN - Zone Industrielle Niamey',
    quantiteTotale: 180000,
    quantiteReservee: 145000,
    quantiteDisponible: 35000,
    seuilAlerte: 25000,
    seuilCritique: 20000,
    uniteMesure: 'Exemplaires',
    conditionnement: 'Cartons de 50 manuels',
    coutUnitaireEstime: 2800,
    derniereReception: '2026-09-12',
    statut: 'DISPONIBLE',
    consommationMoyenneMensuelle: 16700,
    autonomieEstimeeMois: 2.1,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 120000, consommation: 14000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Mai 26', stockNiveau: 102000, consommation: 18000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Juin 26', stockNiveau: 88000, consommation: 14000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Juil 26', stockNiveau: 80000, consommation: 8000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Août 26', stockNiveau: 62000, consommation: 18000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Sept 26', stockNiveau: 35000, consommation: 27000, dotationRecue: 0, seuilCritique: 20000 }
    ]
  },
  {
    id: 'STK-002',
    codeArticle: 'KIT-ECOL-PRIM-NER',
    designation: 'Kits Scolaires Individuels Élève (Cahiers 100p, Stylos, Ardoise, Craies, Règle)',
    categorie: 'FOURNITURES_ELEVES',
    entrepotPrincipal: 'Dépôt Régional DREN Maradi',
    quantiteTotale: 320000,
    quantiteReservee: 290000,
    quantiteDisponible: 30000,
    seuilAlerte: 50000,
    seuilCritique: 40000, // 30000 < 40000 -> CRITIQUE
    uniteMesure: 'Kits Complets',
    conditionnement: 'Lots de 20 kits',
    coutUnitaireEstime: 4500,
    derniereReception: '2026-09-08',
    statut: 'ALERTE_STOCK',
    consommationMoyenneMensuelle: 31500,
    autonomieEstimeeMois: 0.9,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 185000, consommation: 28000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Mai 26', stockNiveau: 152000, consommation: 33000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Juin 26', stockNiveau: 128000, consommation: 24000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Juil 26', stockNiveau: 112000, consommation: 16000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Août 26', stockNiveau: 82000, consommation: 30000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Sept 26', stockNiveau: 30000, consommation: 52000, dotationRecue: 0, seuilCritique: 40000 }
    ]
  },
  {
    id: 'STK-003',
    codeArticle: 'TAB-BANC-BI-2026',
    designation: 'Tables-Bancs Métalliques Biplaces Homologuées MEN (Norme Sahel)',
    categorie: 'MOBILIER_SCOLAIRE',
    entrepotPrincipal: 'Dépôt Régional DREN Tillabéri',
    quantiteTotale: 14500,
    quantiteReservee: 13800,
    quantiteDisponible: 700,
    seuilAlerte: 1500,
    seuilCritique: 1000, // 700 < 1000 -> CRITIQUE
    uniteMesure: 'Unités',
    conditionnement: 'Unités sous housse',
    coutUnitaireEstime: 32000,
    derniereReception: '2026-08-28',
    statut: 'RUPTURE_IMMINENTE',
    consommationMoyenneMensuelle: 1150,
    autonomieEstimeeMois: 0.6,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 6500, consommation: 1100, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Mai 26', stockNiveau: 5200, consommation: 1300, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Juin 26', stockNiveau: 4200, consommation: 1000, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Juil 26', stockNiveau: 3400, consommation: 800, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Août 26', stockNiveau: 2300, consommation: 1100, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Sept 26', stockNiveau: 700, consommation: 1600, dotationRecue: 0, seuilCritique: 1000 }
    ]
  },
  {
    id: 'STK-004',
    codeArticle: 'MAT-DID-GEOM-ENS',
    designation: 'Boîtes Pédagogiques Grand Format Maître (Règle, Compas, Équerre pour Tableau Noir)',
    categorie: 'MATERIEL_DIDACTIQUE',
    entrepotPrincipal: 'Magasin Central MEN - Zone Industrielle Niamey',
    quantiteTotale: 9200,
    quantiteReservee: 6400,
    quantiteDisponible: 2800,
    seuilAlerte: 1000,
    seuilCritique: 500,
    uniteMesure: 'Boîtes',
    conditionnement: 'Cartons de 10 boîtes',
    coutUnitaireEstime: 18500,
    derniereReception: '2026-09-02',
    statut: 'DISPONIBLE',
    consommationMoyenneMensuelle: 760,
    autonomieEstimeeMois: 3.7,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 6800, consommation: 750, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Mai 26', stockNiveau: 5900, consommation: 900, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Juin 26', stockNiveau: 5200, consommation: 700, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Juil 26', stockNiveau: 4700, consommation: 500, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Août 26', stockNiveau: 3950, consommation: 750, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Sept 26', stockNiveau: 2800, consommation: 1150, dotationRecue: 0, seuilCritique: 500 }
    ]
  },
  {
    id: 'STK-005',
    codeArticle: 'KIT-URG-TENTE-ESU',
    designation: 'Kits d\'Urgence ESU (Tente Éducative 50 places + Équipements de Résilience)',
    categorie: 'KITS_URGENCE',
    entrepotPrincipal: 'Dépôt Prépositionné DREN Diffa',
    quantiteTotale: 450,
    quantiteReservee: 380,
    quantiteDisponible: 70,
    seuilAlerte: 100,
    seuilCritique: 80, // 70 < 80 -> CRITIQUE
    uniteMesure: 'Kits Tentes',
    conditionnement: 'Palettes complètes',
    coutUnitaireEstime: 420000,
    derniereReception: '2026-09-18',
    statut: 'ALERTE_STOCK',
    consommationMoyenneMensuelle: 30,
    autonomieEstimeeMois: 2.3,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 220, consommation: 25, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Mai 26', stockNiveau: 190, consommation: 30, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Juin 26', stockNiveau: 165, consommation: 25, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Juil 26', stockNiveau: 130, consommation: 35, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Août 26', stockNiveau: 98, consommation: 32, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Sept 26', stockNiveau: 70, consommation: 28, dotationRecue: 0, seuilCritique: 80 }
    ]
  },
  {
    id: 'STK-006',
    codeArticle: 'MAN-CALC-CM2-2026',
    designation: 'Livrets d\'Apprentissage Mathématiques & Calcul Quotidien CM2',
    categorie: 'MANUELS_LIVRETS',
    entrepotPrincipal: 'Dépôt Régional DREN Zinder',
    quantiteTotale: 110000,
    quantiteReservee: 88000,
    quantiteDisponible: 22000,
    seuilAlerte: 15000,
    seuilCritique: 12000,
    uniteMesure: 'Exemplaires',
    conditionnement: 'Cartons de 50 livrets',
    coutUnitaireEstime: 2600,
    derniereReception: '2026-09-14',
    statut: 'DISPONIBLE',
    consommationMoyenneMensuelle: 10600,
    autonomieEstimeeMois: 2.1,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 75000, consommation: 9000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Mai 26', stockNiveau: 63000, consommation: 12000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Juin 26', stockNiveau: 54000, consommation: 9000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Juil 26', stockNiveau: 48000, consommation: 6000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Août 26', stockNiveau: 40000, consommation: 8000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Sept 26', stockNiveau: 22000, consommation: 18000, dotationRecue: 0, seuilCritique: 12000 }
    ]
  }
];

const INITIAL_DISTRIBUTIONS: DistributionShipment[] = [
  {
    id: 'SHP-2026-001',
    numeroBordereau: 'BL-MEN-2026-0842',
    dateExpedition: '2026-09-20',
    dateReceptionPrevue: '2026-09-24',
    dateReceptionEffective: '2026-09-24',
    origineEntrepot: 'Magasin Central MEN Niamey',
    destinationEtablissement: 'École Primaire Château 1 (UEI-NIA-EP-0012)',
    codeUEI: 'UEI-NIA-EP-0012',
    region: 'Niamey',
    departement: 'Niamey 1',
    transporteur: 'Flotte Logistique MEN (Camion Régie NER-8492-RN)',
    chauffeurContact: 'M. Souley Mamane (+227 96 11 22 33)',
    articles: [
      { designation: 'Manuels de Lecture CP', quantite: 450, unite: 'Exemplaires' },
      { designation: 'Kits Scolaires Individuels Élève', quantite: 480, unite: 'Kits' },
      { designation: 'Boîtes Pédagogiques Maître', quantite: 8, unite: 'Boîtes' }
    ],
    statut: 'LIVRE_CONFORME',
    baseLegale: 'TJ-ARRETE-0116 / Titre V.6',
    responsableReception: 'M. Boubacar Seyni (Directeur)'
  },
  {
    id: 'SHP-2026-002',
    numeroBordereau: 'BL-MEN-2026-0843',
    dateExpedition: '2026-09-22',
    dateReceptionPrevue: '2026-09-26',
    origineEntrepot: 'Dépôt Régional DREN Tillabéri',
    destinationEtablissement: 'Circonscription ICEP Kollo (14 Écoles de brousse)',
    codeUEI: 'UEI-TIL-ICEP-KOL',
    region: 'Tillabéri',
    departement: 'Kollo',
    transporteur: 'Transport Express Sahélien (Convoi sécurisé)',
    chauffeurContact: 'M. Abdoulaye Garba (+227 90 44 55 66)',
    articles: [
      { designation: 'Tables-Bancs Métalliques Biplaces', quantite: 320, unite: 'Unités' },
      { designation: 'Kits Scolaires Individuels Élève', quantite: 1800, unite: 'Kits' }
    ],
    statut: 'EN_TRANSIT',
    baseLegale: 'TJ-ARRETE-0117'
  },
  {
    id: 'SHP-2026-003',
    numeroBordereau: 'BL-MEN-2026-0844',
    dateExpedition: '2026-09-24',
    dateReceptionPrevue: '2026-09-28',
    origineEntrepot: 'Magasin Central MEN Niamey',
    destinationEtablissement: 'Direction Départementale DDEN Mirriah',
    codeUEI: 'UEI-ZIN-DDEN-MIR',
    region: 'Zinder',
    departement: 'Mirriah',
    transporteur: 'Convoi Logistique Interurbain National',
    chauffeurContact: 'M. Chaibou Issoufou (+227 94 33 22 11)',
    articles: [
      { designation: 'Livrets d\'Apprentissage Mathématiques CM2', quantite: 4200, unite: 'Exemplaires' },
      { designation: 'Kits Scolaires Individuels Élève', quantite: 5000, unite: 'Kits' }
    ],
    statut: 'EN_PREPARATION',
    baseLegale: 'TJ-ARRETE-0116'
  }
];

const INITIAL_DEMANDES: DemandeMateriel[] = [
  {
    id: 'REQ-2026-019',
    numeroRequisition: 'REQ-EP-CH1-2026-04',
    codeUEI: 'UEI-NIA-EP-0012',
    etablissementNom: 'École Primaire Château 1',
    region: 'Niamey',
    departement: 'Niamey 1',
    dateDemande: '2026-09-18',
    demandeurNom: 'M. Boubacar Seyni',
    demandeurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
    effectifEleves: 482,
    nombreSallesClasses: 8,
    urgence: 'NORMALE',
    motifJustification: 'Arrivée de nouveaux inscrits au CI et usure de 40 tables-bancs survenue durant l\'hivernage.',
    articlesDemandes: [
      { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 40, quantiteAccordee: 35, unite: 'Unités' },
      { designation: 'Kits Scolaires Individuels Élève', quantiteDemandee: 120, quantiteAccordee: 120, unite: 'Kits' },
      { designation: 'Craies Blanches & Couleurs (Paquets)', quantiteDemandee: 60, quantiteAccordee: 60, unite: 'Paquets de 100' }
    ],
    statut: 'APPROUVEE_DOTATION',
    avisInspecteur: 'Besoin avéré suite au contrôle de rentrée de la circonscription ICEP.'
  },
  {
    id: 'REQ-2026-020',
    numeroRequisition: 'REQ-CEG-GAM-2026-02',
    codeUEI: 'UEI-NIA-CEG-0004',
    etablissementNom: 'CEG Gamkalley Niamey',
    region: 'Niamey',
    departement: 'Niamey 4',
    dateDemande: '2026-09-22',
    demandeurNom: 'M. Salissou Garba',
    demandeurRole: 'ROLE_CEG_DIR',
    effectifEleves: 620,
    nombreSallesClasses: 12,
    urgence: 'HAUTE',
    motifJustification: 'Déficit aigu de manuels de sciences physiques et de géométrie pour les classes de 4ème et 3ème.',
    articlesDemandes: [
      { designation: 'Manuels de Sciences Physiques 3ème', quantiteDemandee: 150, unite: 'Exemplaires' },
      { designation: 'Boîtes Pédagogiques Maître', quantiteDemandee: 12, unite: 'Boîtes' }
    ],
    statut: 'VALIDEE_INSPECTION',
    avisInspecteur: 'Conforme aux effectifs déclarés dans le SIGEA au titre de l\'article 1.9.'
  },
  {
    id: 'REQ-2026-021',
    numeroRequisition: 'REQ-EP-BOS-2026-01',
    codeUEI: 'UEI-DIF-BOS-0081',
    etablissementNom: 'École Primaire Bosso Centre',
    region: 'Diffa',
    departement: 'Bosso',
    dateDemande: '2026-09-23',
    demandeurNom: 'M. Moustapha Kaka',
    demandeurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
    effectifEleves: 340,
    nombreSallesClasses: 6,
    urgence: 'URGENCE_ABSOLUE_CRIS',
    motifJustification: 'Inondation majeure ayant détruit le magasin de vivres et le mobilier de 3 classes sous paillote.',
    articlesDemandes: [
      { designation: 'Kits d\'Urgence ESU Tentes Éducatives', quantiteDemandee: 3, unite: 'Kits Tentes' },
      { designation: 'Kits Scolaires Individuels Élève', quantiteDemandee: 250, unite: 'Kits' },
      { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 60, unite: 'Unités' }
    ],
    statut: 'SOUMISE',
    avisInspecteur: 'Transmission prioritaire demandée à la Cellule de Crise et à la DRFM.'
  }
];

export const ModuleLogistique: React.FC<ModuleLogistiqueProps> = ({ currentUser, activeSubModule }) => {
  const { currentTheme } = useSahelianTheme();
  const [activeTab, setActiveTab] = useState<'STOCKS' | 'DISTRIBUTIONS' | 'DEMANDES' | 'INDICATEURS' | 'FLUX_D3'>(() => {
    if (activeSubModule === 'log_flux_d3') return 'FLUX_D3';
    if (activeSubModule === 'log_expeditions' || activeSubModule === 'log_bordereaux') return 'DISTRIBUTIONS';
    if (activeSubModule === 'log_requisitions' || activeSubModule === 'log_bancs') return 'DEMANDES';
    if (activeSubModule === 'log_reappro' || activeSubModule === 'log_inventaires') return 'INDICATEURS';
    return 'STOCKS';
  });

  // Sync activeSubModule from Sidebar
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'log_flux_d3') setActiveTab('FLUX_D3');
    else if (activeSubModule === 'log_stocks') setActiveTab('STOCKS');
    else if (activeSubModule === 'log_manuels') {
      setActiveTab('STOCKS');
      setSelectedCategorie('MANUELS_LIVRETS');
    } else if (activeSubModule === 'log_expeditions' || activeSubModule === 'log_bordereaux') {
      setActiveTab('DISTRIBUTIONS');
    } else if (activeSubModule === 'log_requisitions' || activeSubModule === 'log_bancs') {
      setActiveTab('DEMANDES');
    } else if (activeSubModule === 'log_reappro' || activeSubModule === 'log_inventaires') {
      setActiveTab('INDICATEURS');
    }
  }, [activeSubModule]);
  
  // États de données
  const [stocks, setStocks] = useState<StockArticle[]>(INITIAL_STOCKS);
  const [distributions, setDistributions] = useState<DistributionShipment[]>(INITIAL_DISTRIBUTIONS);
  const [demandes, setDemandes] = useState<DemandeMateriel[]>(INITIAL_DEMANDES);

  // Filtres & recherche
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState<string>('TOUTES');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [onlyCriticalFilter, setOnlyCriticalFilter] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Règle de détection de stock critique (quantiteDisponible < seuilCritique)
  const isStockCritical = (article: StockArticle): boolean => {
    return article.quantiteDisponible < article.seuilCritique;
  };

  // Liste des articles en état critique
  const criticalArticles = stocks.filter(isStockCritical);

  // Synchronisation en temps réel avec le service de validation hiérarchique multi-niveaux
  useEffect(() => {
    const unsub = ValidationService.subscribe((list) => {
      const logValidations = list.filter(v => v.moduleSource === 'LOGISTIQUE');
      setDemandes(prev => prev.map(d => {
        const match = logValidations.find(v => v.reference === d.numeroRequisition || v.id === d.id);
        if (match) {
          let updatedStatus: DemandeMateriel['statut'] = d.statut;
          if (match.statutGlobal === 'REJETE') {
            updatedStatus = 'REJETEE';
          } else if (match.statutGlobal === 'VALIDE_DEFINITIF') {
            updatedStatus = 'APPROUVEE_DOTATION';
          } else if (match.etapeActuelleIndex >= 2) {
            updatedStatus = 'VALIDEE_INSPECTION';
          }
          return {
            ...d,
            statut: updatedStatus,
            motifRejet: match.motifRejet || d.motifRejet
          };
        }
        return d;
      }));
    });
    return () => unsub();
  }, []);

  // Modals & Vues de Tendance
  const [expandedTrendArticleId, setExpandedTrendArticleId] = useState<string | null>(null);
  const [selectedTrendModalArticle, setSelectedTrendModalArticle] = useState<StockArticle | null>(null);
  const [isNewDemandeModalOpen, setIsNewDemandeModalOpen] = useState(false);
  const [rejectModalDemande, setRejectModalDemande] = useState<DemandeMateriel | null>(null);
  const [rejectMotifInput, setRejectMotifInput] = useState('');
  const [isNewShipmentModalOpen, setIsNewShipmentModalOpen] = useState(false);
  const [isAdjustStockModalOpen, setIsAdjustStockModalOpen] = useState(false);
  const [selectedStockToAdjust, setSelectedStockToAdjust] = useState<StockArticle | null>(null);
  const [selectedDistribution, setSelectedDistribution] = useState<DistributionShipment | null>(null);

  // Formulaire nouvelle demande
  const [newDemandeForm, setNewDemandeForm] = useState({
    codeUEI: currentUser.structureId || 'UEI-NIA-EP-0012',
    etablissementNom: currentUser.structureNom || 'École Primaire Château 1',
    region: currentUser.region || 'Niamey',
    departement: 'Niamey 1',
    effectifEleves: 450,
    nombreSallesClasses: 8,
    urgence: 'NORMALE' as 'NORMALE' | 'HAUTE' | 'URGENCE_ABSOLUE_CRIS',
    motifJustification: '',
    articleDesignation: 'Kits Scolaires Individuels Élève (Cahiers 100p, Stylos, Ardoise, Craies, Règle)',
    quantiteDemandee: 100,
    unite: 'Kits'
  });

  // Formulaire nouveau bordereau d'expédition
  const [newShipmentForm, setNewShipmentForm] = useState({
    origineEntrepot: 'Magasin Central MEN - Zone Industrielle Niamey',
    destinationEtablissement: '',
    codeUEI: '',
    region: 'Maradi',
    departement: 'Madarounfa',
    transporteur: 'Flotte Logistique MEN (Régie Déconcentrée)',
    chauffeurContact: '',
    articleDesignation: 'Kits Scolaires Individuels Élève (Cahiers 100p, Stylos, Ardoise, Craies, Règle)',
    quantite: 500,
    unite: 'Kits'
  });

  // Formulaire ajustement stock
  const [stockAdjustmentQty, setStockAdjustmentQty] = useState<number>(1000);
  const [stockAdjustmentType, setStockAdjustmentType] = useState<'ENTREE' | 'SORTIE_AVARIE'>('ENTREE');
  const [stockAdjustmentMotif, setStockAdjustmentMotif] = useState('');

  // Filtrage des stocks (incluant le filtre exclusif des stocks critiques)
  const filteredStocks = stocks.filter(item => {
    const matchesSearch = item.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.codeArticle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.entrepotPrincipal.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategorie === 'TOUTES' || item.categorie === selectedCategorie;
    const matchesCritical = !onlyCriticalFilter || isStockCritical(item);
    return matchesSearch && matchesCat && matchesCritical;
  });

  // Filtrage des distributions
  const filteredDistributions = distributions.filter(item => {
    const matchesSearch = item.numeroBordereau.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.destinationEtablissement.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.transporteur.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesReg = selectedRegion === 'TOUTES' || item.region === selectedRegion;
    return matchesSearch && matchesReg;
  });

  // Filtrage des demandes
  const filteredDemandes = demandes.filter(item => {
    const matchesSearch = item.numeroRequisition.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.etablissementNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.codeUEI.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesReg = selectedRegion === 'TOUTES' || item.region === selectedRegion;
    return matchesSearch && matchesReg;
  });

  // Fonction pour déclencher une demande de réapprovisionnement automatique
  const handleAutoReplenishment = async (article: StockArticle) => {
    const deficit = Math.max(0, article.seuilCritique - article.quantiteDisponible);
    // Calcul de la dotation recommandée pour rétablir une marge de sécurité (2x le seuil critique)
    const targetQuantity = Math.max(article.seuilCritique * 2 - article.quantiteDisponible, deficit + 100);
    const roundedQty = Math.ceil(targetQuantity / 50) * 50;
    const autoRef = `CMD-AUTO-${article.codeArticle.slice(0, 8)}-${Date.now().toString().slice(-4)}`;

    const autoRequisition: DemandeMateriel = {
      id: `REQ-AUTO-${Date.now().toString().slice(-4)}`,
      numeroRequisition: autoRef,
      codeUEI: 'UEI-MEN-LOG-CENTRALE',
      etablissementNom: `Dépôt DRFM · ${article.entrepotPrincipal.split('-')[0].trim()}`,
      region: article.entrepotPrincipal.includes('Maradi') ? 'Maradi' :
              article.entrepotPrincipal.includes('Tillabéri') ? 'Tillabéri' :
              article.entrepotPrincipal.includes('Zinder') ? 'Zinder' :
              article.entrepotPrincipal.includes('Diffa') ? 'Diffa' : 'Niamey',
      departement: 'Régie Centrale Logistique DRFM',
      dateDemande: new Date().toISOString().split('T')[0],
      demandeurNom: `${currentUser.prenom} ${currentUser.nom}`,
      demandeurRole: 'DÉCLENCHEMENT_AUTOMATIQUE_SIGEA',
      effectifEleves: 0,
      nombreSallesClasses: 0,
      urgence: 'URGENCE_ABSOLUE_CRIS',
      motifJustification: `[PROTOCOLE RÉAPPROVISIONNEMENT AUTOMATIQUE] : Rupture imminente détectée par le module Logistique du SIGEA. Le stock disponible (${article.quantiteDisponible.toLocaleString('fr-FR')} ${article.uniteMesure}) est inférieur au seuil critique de sécurité (${article.seuilCritique.toLocaleString('fr-FR')} ${article.uniteMesure}). Déficit constaté : -${deficit.toLocaleString('fr-FR')} ${article.uniteMesure}. Ordre d'approvisionnement d'urgence émis d'office au titre du Titre V.6 du CCT.`,
      articlesDemandes: [
        {
          designation: article.designation,
          quantiteDemandee: roundedQty,
          quantiteAccordee: roundedQty,
          unite: article.uniteMesure
        }
      ],
      statut: 'APPROUVEE_DOTATION',
      avisInspecteur: 'Procédure automatique Titre V.6 : Bon de commande prioritaire validé sans délai par la régie centrale.'
    };

    // Scellement WORM de l'ordre automatique
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DECLENCHEMENT_REAPPROVISIONNEMENT_AUTOMATIQUE_CRITIQUE',
      entite: 'STOCK_MATERIEL_PEDAGOGIQUE',
      entiteId: article.codeArticle,
      baseLegaleConcernee: 'TJ-ARRETE-0116 / Titre V.6',
      donneesApres: JSON.stringify({
        codeArticle: article.codeArticle,
        quantiteDisponible: article.quantiteDisponible,
        seuilCritique: article.seuilCritique,
        quantiteCommandee: roundedQty,
        numeroRequisition: autoRef
      }),
      statut: 'SUCCES'
    });

    // Mettre à jour l'article de stock avec la référence de réapprovisionnement automatique
    setStocks(prev => prev.map(s => {
      if (s.id === article.id) {
        return {
          ...s,
          reapprovisionnementAutoId: autoRef,
          dateDernierReapproAuto: new Date().toLocaleDateString('fr-FR'),
          quantiteReapproAutoCommandee: roundedQty
        };
      }
      return s;
    }));

    // Ajouter la demande automatique dans les réquisitions
    setDemandes(prev => [autoRequisition, ...prev]);

    setNotification(`⚡ Réapprovisionnement automatique activé pour ${article.designation} ! Ordre ${autoRef} de ${roundedQty.toLocaleString('fr-FR')} ${article.uniteMesure} transmis.`);
    setTimeout(() => setNotification(null), 6000);
  };

  // Réapprovisionnement automatique groupé pour TOUS les articles critiques
  const handleBatchAutoReplenish = async () => {
    const unreplenished = criticalArticles.filter(a => !a.reapprovisionnementAutoId);
    if (unreplenished.length === 0) {
      setNotification(`Tous les articles critiques font déjà l'objet d'un ordre de réapprovisionnement en cours.`);
      setTimeout(() => setNotification(null), 4000);
      return;
    }

    for (const item of unreplenished) {
      await handleAutoReplenishment(item);
    }

    setNotification(`⚡ ${unreplenished.length} ordre(s) de réapprovisionnement automatique généré(s) et scellé(s) dans le journal WORM.`);
    setTimeout(() => setNotification(null), 6000);
  };

  // Soumission d'une nouvelle demande
  const handleCreateDemande = async (e: React.FormEvent) => {
    e.preventDefault();
    const generatedId = `REQ-${Date.now().toString().slice(-4)}`;
    const generatedRequisition = `REQ-${newDemandeForm.region.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`;

    const newDemandeItem: DemandeMateriel = {
      id: generatedId,
      numeroRequisition: generatedRequisition,
      codeUEI: newDemandeForm.codeUEI,
      etablissementNom: newDemandeForm.etablissementNom,
      region: newDemandeForm.region,
      departement: newDemandeForm.departement,
      dateDemande: new Date().toISOString().split('T')[0],
      demandeurNom: `${currentUser.prenom} ${currentUser.nom}`,
      demandeurRole: currentUser.role,
      effectifEleves: Number(newDemandeForm.effectifEleves),
      nombreSallesClasses: Number(newDemandeForm.nombreSallesClasses),
      urgence: newDemandeForm.urgence,
      motifJustification: newDemandeForm.motifJustification,
      articlesDemandes: [
        {
          designation: newDemandeForm.articleDesignation,
          quantiteDemandee: Number(newDemandeForm.quantiteDemandee),
          unite: newDemandeForm.unite
        }
      ],
      statut: 'SOUMISE'
    };

    // Scellement WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'SOUMISSION_DEMANDE_RESSOURCES_MATERIELLES',
      entite: 'DEMANDE_MATERIEL_SCOLAIRE',
      entiteId: generatedRequisition,
      baseLegaleConcernee: 'TJ-ARRETE-0117 / Titre V.6',
      donneesApres: JSON.stringify(newDemandeItem),
      statut: 'SUCCES'
    });

    // Enregistrement dans le service centralisé de validation hiérarchique
    await ValidationService.creerDemande({
      id: `VAL-${generatedId}`,
      reference: generatedRequisition,
      moduleSource: 'LOGISTIQUE',
      titre: `Réquisition Matériel : ${newDemandeForm.articleDesignation} (${newDemandeForm.quantiteDemandee} ${newDemandeForm.unite})`,
      descriptionDetaillee: newDemandeForm.motifJustification,
      codeUEI: newDemandeForm.codeUEI,
      structureNom: newDemandeForm.etablissementNom,
      region: newDemandeForm.region,
      departement: newDemandeForm.departement,
      commune: newDemandeForm.departement,
      demandeurNom: `${currentUser.prenom} ${currentUser.nom}`,
      demandeurRole: currentUser.role,
      dateSoumission: newDemandeItem.dateDemande,
      urgence: newDemandeForm.urgence,
      statutGlobal: 'EN_ATTENTE_VALIDATION',
      etapeActuelleIndex: 1, // Vers l'inspecteur ICEP
      etapes: [
        {
          id: 'ETP-1',
          ordre: 1,
          niveauHierarchique: 18,
          roleLibelleAttendu: 'Directeur d\'Établissement',
          acteurAttenduTitre: 'Directeur d\'École',
          statut: 'VALIDE',
          valideurNom: `${currentUser.prenom} ${currentUser.nom}`,
          valideurRole: currentUser.role,
          dateAction: new Date().toLocaleString('fr-FR'),
          commentaire: 'Demande certifiée conforme'
        },
        {
          id: 'ETP-2',
          ordre: 2,
          niveauHierarchique: 13,
          roleLibelleAttendu: 'Inspecteur ICEP Circonscription',
          acteurAttenduTitre: `Inspection ICEP ${newDemandeForm.region}`,
          statut: 'EN_ATTENTE',
          baseLegale: 'Arrêté N° 0117/MEN'
        },
        {
          id: 'ETP-3',
          ordre: 3,
          niveauHierarchique: 9,
          roleLibelleAttendu: 'Directeur Régional DREN',
          acteurAttenduTitre: `DREN ${newDemandeForm.region}`,
          statut: 'NON_ATTEINT',
          baseLegale: 'Arrêté N° 0117/MEN'
        },
        {
          id: 'ETP-4',
          ordre: 4,
          niveauHierarchique: 5,
          roleLibelleAttendu: 'Directeur DRFM Centrale',
          acteurAttenduTitre: 'DRFM Régie Centrale',
          statut: 'NON_ATTEINT',
          baseLegale: 'Arrêté N° 0116/MEN'
        }
      ],
      donneesMetier: {
        articles: newDemandeItem.articlesDemandes,
        effectifEleves: newDemandeItem.effectifEleves,
        nombreClasses: newDemandeItem.nombreSallesClasses
      }
    }, currentUser);

    setDemandes(prev => [newDemandeItem, ...prev]);
    setIsNewDemandeModalOpen(false);
    setNotification(`Demande officielle de dotation ${generatedRequisition} soumise et transmise dans le circuit hiérarchique multi-niveaux.`);
    setTimeout(() => setNotification(null), 5000);
  };

  // Validation d'une demande par l'Inspection ou la DRFM
  const handleValidateDemande = async (demandeId: string, nextStatus: DemandeMateriel['statut']) => {
    const targetDemande = demandes.find(d => d.id === demandeId);
    
    // Mettre à jour l'étape dans ValidationService si présente
    if (targetDemande) {
      const allVal = ValidationService.getAllDemandes();
      const valItem = allVal.find(v => v.reference === targetDemande.numeroRequisition || v.id === targetDemande.id);
      if (valItem && valItem.statutGlobal === 'EN_ATTENTE_VALIDATION') {
        await ValidationService.validerEtape(
          valItem.id,
          currentUser,
          `Visa accordé dans le Module Logistique par ${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle || currentUser.role})`
        );
      }
    }

    const updatedDemandes = demandes.map(d => {
      if (d.id === demandeId) {
        return {
          ...d,
          statut: nextStatus,
          avisInspecteur: d.avisInspecteur || `Avis favorable accordé le ${new Date().toLocaleDateString('fr-FR')} par ${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle || currentUser.role})`
        };
      }
      return d;
    });

    setDemandes(updatedDemandes);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `VALIDATION_DEMANDE_MATERIEL_${nextStatus}`,
      entite: 'DEMANDE_MATERIEL_SCOLAIRE',
      entiteId: demandeId,
      baseLegaleConcernee: 'TJ-ARRETE-0117',
      statut: 'SUCCES'
    });

    setNotification(`Visa hiérarchique enregistré avec succès. Statut : ${nextStatus}.`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Rejet d'une demande par un supérieur hiérarchique avec motif obligatoire
  const handleRejectDemande = async (demandeId: string, motif: string) => {
    if (!motif.trim()) return;

    const targetDemande = demandes.find(d => d.id === demandeId);

    // Mettre à jour le rejet dans ValidationService si présent
    if (targetDemande) {
      const allVal = ValidationService.getAllDemandes();
      const valItem = allVal.find(v => v.reference === targetDemande.numeroRequisition || v.id === targetDemande.id);
      if (valItem) {
        await ValidationService.rejeterEtape(
          valItem.id,
          currentUser,
          motif
        );
      }
    }

    const updatedDemandes = demandes.map(d => {
      if (d.id === demandeId) {
        return {
          ...d,
          statut: 'REJETEE' as const,
          motifRejet: motif,
          avisInspecteur: `[REJET FORMEL] : ${motif} (Par ${currentUser.prenom} ${currentUser.nom}, ${currentUser.roleLibelle || currentUser.role})`
        };
      }
      return d;
    });

    setDemandes(updatedDemandes);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'REJET_DEMANDE_MATERIEL_HIERARCHIQUE',
      entite: 'DEMANDE_MATERIEL_SCOLAIRE',
      entiteId: demandeId,
      baseLegaleConcernee: 'TJ-ARRETE-0117 / Titre V.6',
      donneesApres: JSON.stringify({
        motifRejet: motif,
        acteurRejet: `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle || currentUser.role})`
      }),
      statut: 'SUCCES'
    });

    setRejectModalDemande(null);
    setRejectMotifInput('');
    setNotification(`La demande ${demandeId} a été rejetée avec notification motivée au demandeur.`);
    setTimeout(() => setNotification(null), 5000);
  };

  // Création d'un bordereau de distribution
  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    const generatedId = `SHP-${Date.now().toString().slice(-4)}`;
    const generatedBL = `BL-MEN-2026-${Date.now().toString().slice(-4)}`;

    const newShipment: DistributionShipment = {
      id: generatedId,
      numeroBordereau: generatedBL,
      dateExpedition: new Date().toISOString().split('T')[0],
      dateReceptionPrevue: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      origineEntrepot: newShipmentForm.origineEntrepot,
      destinationEtablissement: newShipmentForm.destinationEtablissement,
      codeUEI: newShipmentForm.codeUEI || 'UEI-DEST-001',
      region: newShipmentForm.region,
      departement: newShipmentForm.departement,
      transporteur: newShipmentForm.transporteur,
      chauffeurContact: newShipmentForm.chauffeurContact || 'Conducteur désigné (+227 90 00 00 00)',
      articles: [
        {
          designation: newShipmentForm.articleDesignation,
          quantite: Number(newShipmentForm.quantite),
          unite: newShipmentForm.unite
        }
      ],
      statut: 'EN_TRANSIT',
      baseLegale: 'TJ-ARRETE-0116 / Titre V.6'
    };

    // Déduction dans les stocks disponibles
    setStocks(prev => prev.map(s => {
      if (s.designation.includes(newShipmentForm.articleDesignation.slice(0, 15))) {
        const nouvDispo = Math.max(0, s.quantiteDisponible - Number(newShipmentForm.quantite));
        return {
          ...s,
          quantiteDisponible: nouvDispo,
          quantiteReservee: s.quantiteReservee + Number(newShipmentForm.quantite),
          statut: nouvDispo <= s.seuilAlerte ? 'ALERTE_STOCK' : 'DISPONIBLE'
        };
      }
      return s;
    }));

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'CREATION_BORDEREAU_EXPEDITION_FOURNITURES',
      entite: 'EXPEDITION_LOGISTIQUE',
      entiteId: generatedBL,
      baseLegaleConcernee: 'TJ-ARRETE-0116',
      donneesApres: JSON.stringify(newShipment),
      statut: 'SUCCES'
    });

    setDistributions(prev => [newShipment, ...prev]);
    setIsNewShipmentModalOpen(false);
    setNotification(`Bordereau de livraison officiel ${generatedBL} émis avec succès. Dotation en cours d'acheminement.`);
    setTimeout(() => setNotification(null), 5000);
  };

  // Confirmer la réception conforme par l'établissement
  const handleConfirmReception = async (shipmentId: string) => {
    const updated = distributions.map(item => {
      if (item.id === shipmentId) {
        return {
          ...item,
          statut: 'LIVRE_CONFORME' as const,
          dateReceptionEffective: new Date().toISOString().split('T')[0],
          responsableReception: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`
        };
      }
      return item;
    });

    setDistributions(updated);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ACCUSE_RECEPTION_FOURNITURES_ETABLISSEMENT',
      entite: 'BORDEREAU_LIVRAISON',
      entiteId: shipmentId,
      baseLegaleConcernee: 'TJ-ARRETE-0117',
      statut: 'SUCCES'
    });

    setNotification(`Accusé de réception officiel scellé pour le bordereau. Matériel intégré à l'inventaire de l'établissement.`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Ajustement de stock (Entrée fournisseur ou réassort)
  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStockToAdjust) return;

    const diff = stockAdjustmentType === 'ENTREE' ? stockAdjustmentQty : -stockAdjustmentQty;
    const newTotale = Math.max(0, selectedStockToAdjust.quantiteTotale + diff);
    const newDispo = Math.max(0, selectedStockToAdjust.quantiteDisponible + diff);

    const updated = stocks.map(s => {
      if (s.id === selectedStockToAdjust.id) {
        return {
          ...s,
          quantiteTotale: newTotale,
          quantiteDisponible: newDispo,
          derniereReception: stockAdjustmentType === 'ENTREE' ? new Date().toISOString().split('T')[0] : s.derniereReception,
          statut: newDispo <= 0 ? 'RUPTURE_IMMINENTE' as const : newDispo <= s.seuilAlerte ? 'ALERTE_STOCK' as const : 'DISPONIBLE' as const
        };
      }
      return s;
    });

    setStocks(updated);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `AJUSTEMENT_STOCK_${stockAdjustmentType}_${selectedStockToAdjust.codeArticle}`,
      entite: 'STOCK_MATERIEL_PEDAGOGIQUE',
      entiteId: selectedStockToAdjust.id,
      baseLegaleConcernee: 'TJ-ARRETE-0116',
      donneesApres: JSON.stringify({ diff, motif: stockAdjustmentMotif }),
      statut: 'SUCCES'
    });

    setIsAdjustStockModalOpen(false);
    setSelectedStockToAdjust(null);
    setStockAdjustmentMotif('');
    setNotification(`Mise à jour du stock effectuée avec succès (${stockAdjustmentType === 'ENTREE' ? '+' : '-'}${stockAdjustmentQty} ${selectedStockToAdjust.uniteMesure}).`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Export Excel des stocks
  const handleExportStocksExcel = () => {
    const data = stocks.map(s => ({
      'Code Article': s.codeArticle,
      'Désignation du Matériel': s.designation,
      'Catégorie': s.categorie,
      'Entrepôt de Stockage': s.entrepotPrincipal,
      'Stock Total': s.quantiteTotale,
      'Quantité Réservée': s.quantiteReservee,
      'Stock Disponible': s.quantiteDisponible,
      'Seuil d\'Alerte': s.seuilAlerte,
      'Unité de Mesure': s.uniteMesure,
      'Statut Stock': s.statut,
      'Dernière Réception': s.derniereReception
    }));

    DocumentExportService.exportToExcel('INVENTAIRE_STOCKS_MATERIEL_MEN', [
      { sheetName: 'Inventaire Matériel', data }
    ]);
  };

  // Export PDF d'un bordereau de livraison
  const handleExportShipmentPdf = (shipment: DistributionShipment) => {
    DocumentExportService.exportToPdf({
      title: `Bordereau de Livraison Officiel de Fournitures Scolaires`,
      subtitle: `MINISTÈRE DE L'ÉDUCATION NATIONALE DU NIGER · RÉF : ${shipment.numeroBordereau}`,
      referenceCode: shipment.numeroBordereau,
      legalBase: shipment.baseLegale,
      authorName: currentUser.prenom + ' ' + currentUser.nom,
      metrics: [
        { label: 'Origine Entrepôt', value: shipment.origineEntrepot },
        { label: 'Établissement Cible', value: shipment.destinationEtablissement },
        { label: 'Région / Dép.', value: `${shipment.region} / ${shipment.departement}` },
        { label: 'Statut Expédition', value: shipment.statut }
      ],
      tables: [
        {
          title: 'Détail des Fournitures & Matériels Expédiés',
          columns: [
            { header: 'Désignation de la Fourniture Scolaire', key: 'designation', width: 95 },
            { header: 'Quantité Dotée', key: 'quantite', width: 35 },
            { header: 'Unité de Conditionnement', key: 'unite', width: 45 }
          ],
          data: shipment.articles
        }
      ],
      notes: [
        `Transporteur Officiel : ${shipment.transporteur} · Contact Chauffeur : ${shipment.chauffeurContact}`,
        `Scellement WORM de traçabilité d'État : SHA-256 certifié conforme.`,
        `Le directeur d'établissement est tenu de pointer chaque colis et de consigner toute avarie dans le SIGEA.`
      ],
      filename: `BORDEREAU_LIVRAISON_${shipment.numeroBordereau}.pdf`
    });
  };

  // Totaux statistiques
  const totalArticlesDisponibles = stocks.reduce((acc, s) => acc + s.quantiteDisponible, 0);
  const totalArticlesEnTransit = distributions.filter(d => d.statut === 'EN_TRANSIT').length;
  const totalDemandesEnAttente = demandes.filter(d => d.statut === 'SOUMISE' || d.statut === 'VALIDEE_INSPECTION').length;
  const articlesEnAlerte = criticalArticles.length;

  return (
    <div className="space-y-6">
      {/* Header Institutionnel Logistique */}
      <div 
        className="rounded-xl border p-6 shadow-xs"
        style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span 
                className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                style={{ 
                  backgroundColor: currentTheme.colors.bgTag, 
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.borderColorHex 
                }}
              >
                Direction DRFM & DEP · Titre V.6 & V.11 CCT
              </span>
              <span className="text-xs font-semibold" style={{ color: currentTheme.colors.textSecondary }}>
                Fournitures Scolaires, Inventaires & Dotations d'Établissements
              </span>
            </div>
            <h2 className="text-xl font-black" style={{ color: currentTheme.colors.textPrimary }}>
              Logistique Scolaire, Gestion des Stocks & Chaîne de Distribution
            </h2>
            <p className="text-xs max-w-2xl" style={{ color: currentTheme.colors.textSecondary }}>
              Plateforme nationale de traçabilité des manuels scolaires, kits élèves, mobiliers pédagogiques et kits d'urgence, du Magasin Central MEN jusqu'aux salles de classe des 8 régions du Niger.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsNewDemandeModalOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-opacity hover:opacity-95"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Nouvelle Demande d'Établissement
            </button>
            <button
              onClick={() => setIsNewShipmentModalOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
              style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary, backgroundColor: currentTheme.colors.bgSurface }}
            >
              <Truck className="w-3.5 h-3.5 text-blue-600" />
              Émettre un Bordereau de Distribution
            </button>
            <button
              onClick={handleExportStocksExcel}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
              style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary, backgroundColor: currentTheme.colors.bgSurface }}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              Export Inventaire Excel
            </button>
          </div>
        </div>

        {/* Notification feedback */}
        {notification && (
          <div className="mt-4 p-3 rounded-lg border flex items-center gap-2 text-xs font-bold bg-emerald-50 text-emerald-800 border-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* 4 Indicateurs Cartes KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-4 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
          <div className="p-3 rounded-lg border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Articles en Stock Disponible</span>
              <Boxes className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-lg font-black text-slate-900">
              {totalArticlesDisponibles.toLocaleString('fr-FR')} <span className="text-[10px] font-normal text-slate-500">unités</span>
            </div>
            <div className="text-[10px] text-emerald-700 font-semibold">Magasin central & DREN</div>
          </div>

          <div className="p-3 rounded-lg border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Convois en Transit</span>
              <Truck className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-lg font-black text-blue-700">
              {totalArticlesEnTransit} <span className="text-[10px] font-normal text-slate-500">expéditions</span>
            </div>
            <div className="text-[10px] text-blue-600 font-semibold">Suivi GPS & BL WORM</div>
          </div>

          <div className="p-3 rounded-lg border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Demandes en Instance</span>
              <ClipboardList className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-lg font-black text-amber-700">
              {totalDemandesEnAttente} <span className="text-[10px] font-normal text-slate-500">écoles / collèges</span>
            </div>
            <div className="text-[10px] text-amber-800 font-semibold">Validation ICEP / DREN requise</div>
          </div>

          <div className="p-3 rounded-lg border bg-white space-y-1 ring-1 ring-red-400/50" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span className="font-bold text-red-800">Articles en Stock Critique</span>
              <AlertOctagon className="w-3.5 h-3.5 text-red-600 animate-pulse" />
            </div>
            <div className="text-lg font-black text-red-600">
              {articlesEnAlerte} <span className="text-[10px] font-normal text-slate-500">lignes critiques</span>
            </div>
            <div className="text-[10px] text-red-700 font-bold">Rupture imminente détectée</div>
          </div>
        </div>
      </div>

      {/* Onglets de Navigation Métier */}
      <div className="flex flex-wrap items-center gap-1 border-b pb-1"style={{ borderColor: currentTheme.colors.borderColorHex }}>
        <button
          onClick={() => setActiveTab('STOCKS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'STOCKS' ? 'border-t border-x shadow-xs font-extrabold' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'STOCKS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'STOCKS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Boxes className="w-3.5 h-3.5" />
          Inventaire & Stocks en Temps Réel ({stocks.length})
        </button>

        <button
          onClick={() => setActiveTab('DISTRIBUTIONS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'DISTRIBUTIONS' ? 'border-t border-x shadow-xs font-extrabold' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'DISTRIBUTIONS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'DISTRIBUTIONS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Truck className="w-3.5 h-3.5" />
          Suivi des Distributions & Convois ({distributions.length})
        </button>

        <button
          onClick={() => setActiveTab('DEMANDES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'DEMANDES' ? 'border-t border-x shadow-xs font-extrabold' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'DEMANDES' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'DEMANDES' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Demandes de Dotation des Établissements ({demandes.length})
        </button>

        <button
          onClick={() => setActiveTab('INDICATEURS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'INDICATEURS' ? 'border-t border-x shadow-xs font-extrabold' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'INDICATEURS' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'INDICATEURS' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          Tableau de Bord & Équité Régionale
        </button>

        <button
          onClick={() => setActiveTab('FLUX_D3')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'FLUX_D3' ? 'border-t border-x shadow-xs font-extrabold' : 'hover:opacity-80'
          }`}
          style={{
            backgroundColor: activeTab === 'FLUX_D3' ? currentTheme.colors.bgSurface : 'transparent',
            borderColor: currentTheme.colors.borderColorHex,
            color: activeTab === 'FLUX_D3' ? currentTheme.colors.accentPrimary : currentTheme.colors.textSecondary
          }}
        >
          <Network className="w-3.5 h-3.5" />
          Cartographie Flux &amp; Goulots (D3.js)
        </button>
      </div>

      {/* CONTENU ONGLET 1 : INVENTAIRE ET STOCKS EN TEMPS RÉEL */}
      {activeTab === 'STOCKS' && (
        <div className="space-y-4">
          {/* Bannière Rouge de Notification Visuelle des Stocks Critiques */}
          {criticalArticles.length > 0 && (
            <div className="rounded-xl border-2 border-red-500 bg-red-50/95 p-4 shadow-md shadow-red-200/50 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-8 border-l-red-600 transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-red-600 text-white shrink-0 shadow-sm animate-pulse">
                  <AlertOctagon className="w-5 h-5 text-yellow-300" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider bg-red-600 text-white px-2.5 py-0.5 rounded shadow-2xs">
                      🚨 Alerte Rouge : Seuil Critique Atteint
                    </span>
                    <span className="text-xs font-black text-red-800">
                      {criticalArticles.length} article{criticalArticles.length > 1 ? 's' : ''} en rupture imminente ou déficit avéré
                    </span>
                  </div>
                  <p className="text-xs text-red-900 leading-snug">
                    Les articles ci-dessous ont franchi leur <strong>seuil critique réglementaire</strong>. Un protocole de réapprovisionnement automatique peut être engagé immédiatement auprès des régies centrales :
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {criticalArticles.map(a => {
                      const def = a.seuilCritique - a.quantiteDisponible;
                      return (
                        <span 
                          key={a.id} 
                          className="inline-flex items-center gap-1 bg-white border border-red-300 text-red-950 px-2 py-0.5 rounded text-[11px] font-mono font-bold shadow-2xs"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                          <span>{a.codeArticle}</span>:
                          <strong className="text-red-700">{a.quantiteDisponible}</strong> / seuil {a.seuilCritique} {a.uniteMesure}
                          <span className="text-red-600 font-extrabold">(-{def.toLocaleString('fr-FR')})</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
                <button
                  onClick={handleBatchAutoReplenish}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-black text-white bg-red-600 hover:bg-red-700 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                  Auto-Réapprovisionner Tous ({criticalArticles.filter(a => !a.reapprovisionnementAutoId).length})
                </button>
              </div>
            </div>
          )}

          <div 
            className="rounded-xl border p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par désignation, code article, entrepôt..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-md border focus:outline-none bg-white"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                />
              </div>

              <select
                value={selectedCategorie}
                onChange={(e) => setSelectedCategorie(e.target.value)}
                className="text-xs p-1.5 rounded-md border bg-white"
                style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
              >
                <option value="TOUTES">Toutes catégories</option>
                <option value="FOURNITURES_ELEVES">Fournitures Élèves</option>
                <option value="MANUELS_LIVRETS">Manuels & Livrets</option>
                <option value="MOBILIER_SCOLAIRE">Mobilier & Tables-bancs</option>
                <option value="MATERIEL_DIDACTIQUE">Matériel Didactique</option>
                <option value="KITS_URGENCE">Kits d'Urgence ESU</option>
              </select>

              {/* Filtre interactif des stocks critiques */}
              <button
                type="button"
                onClick={() => setOnlyCriticalFilter(!onlyCriticalFilter)}
                className={`text-xs px-3 py-1.5 rounded-md font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  onlyCriticalFilter 
                    ? 'bg-red-600 text-white border-red-700 shadow-xs' 
                    : 'bg-white text-red-700 border-red-300 hover:bg-red-50'
                }`}
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>Stocks Critiques Uniquement ({criticalArticles.length})</span>
              </button>
            </div>

            <div className="text-xs font-semibold text-slate-500">
              Affichage de {filteredStocks.length} sur {stocks.length} articles répertoriés
            </div>
          </div>

          {/* Grille des articles en stock avec mise en évidence rouge */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStocks.map((article) => {
              const ratioDispo = (article.quantiteDisponible / article.quantiteTotale) * 100;
              const isCritical = isStockCritical(article);
              const deficit = Math.max(0, article.seuilCritique - article.quantiteDisponible);

              return (
                <div 
                  key={article.id}
                  className={`rounded-xl border p-4 shadow-xs space-y-3 flex flex-col justify-between transition-all relative overflow-hidden ${
                    isCritical 
                      ? 'border-2 border-red-500 bg-red-50/40 shadow-md shadow-red-200/50 ring-2 ring-red-400/40 border-l-8 border-l-red-600' 
                      : 'bg-white'
                  }`}
                  style={{ borderColor: isCritical ? undefined : currentTheme.colors.border }}
                >
                  <div className="space-y-2">
                    {/* Alerte rouge proéminente en tête de carte si seuil critique franchi */}
                    {isCritical && (
                      <div className="flex items-center justify-between p-2 rounded-lg bg-red-600 text-white font-bold text-[11px] shadow-xs animate-in fade-in duration-200">
                        <div className="flex items-center gap-1.5">
                          <AlertOctagon className="w-4 h-4 text-yellow-300 fill-red-600 animate-pulse shrink-0" />
                          <span className="uppercase font-black tracking-wide">Seuil Critique Atteint</span>
                        </div>
                        <span className="font-mono bg-red-700 px-2 py-0.5 rounded text-[10px] font-black tracking-tight">
                          Déficit: -{deficit.toLocaleString('fr-FR')} {article.uniteMesure}
                        </span>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        isCritical ? 'bg-red-200 text-red-950 border border-red-300' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {article.codeArticle}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isCritical ? 'bg-red-600 text-white font-black animate-pulse shadow-2xs' :
                        article.statut === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-800' :
                        article.statut === 'ALERTE_STOCK' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {isCritical ? '🚨 Seuil Critique !' :
                         article.statut === 'DISPONIBLE' ? 'Stock Satisfaisant' :
                         article.statut === 'ALERTE_STOCK' ? 'Seuil d\'Alerte' : 'Rupture Imminente'}
                      </span>
                    </div>

                    <h4 className={`text-xs font-bold leading-snug line-clamp-2 ${isCritical ? 'text-red-950 font-black' : 'text-slate-900'}`}>
                      {article.designation}
                    </h4>

                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{article.entrepotPrincipal}</span>
                    </div>

                    {/* Jauge de niveau de stock avec mise en évidence rouge */}
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={isCritical ? 'text-red-800 font-bold' : 'text-slate-500'}>
                          Stock disponible :
                        </span>
                        <strong className={`font-mono text-xs ${isCritical ? 'text-red-600 font-black' : 'text-slate-900'}`}>
                          {article.quantiteDisponible.toLocaleString('fr-FR')} / {article.quantiteTotale.toLocaleString('fr-FR')} {article.uniteMesure}
                        </strong>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCritical ? 'bg-red-600 animate-pulse' :
                            ratioDispo > 30 ? 'bg-emerald-600' : ratioDispo > 15 ? 'bg-amber-500' : 'bg-red-600'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(8, ratioDispo))}%` }}
                        />
                      </div>
                    </div>

                    <div className={`grid grid-cols-2 gap-2 text-[10px] p-2 rounded border ${
                      isCritical ? 'bg-red-100/60 border-red-200 text-red-950' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div>
                        <span className={`block ${isCritical ? 'text-red-700 font-semibold' : 'text-slate-400'}`}>Conditionnement :</span>
                        <strong className={isCritical ? 'text-red-950' : 'text-slate-700'}>{article.conditionnement}</strong>
                      </div>
                      <div>
                        <span className={`block ${isCritical ? 'text-red-700 font-semibold' : 'text-slate-400'}`}>Seuil Critique :</span>
                        <strong className={`font-mono ${isCritical ? 'text-red-700 font-black' : 'text-slate-700'}`}>
                          {article.seuilCritique.toLocaleString('fr-FR')} {article.uniteMesure}
                        </strong>
                      </div>
                    </div>

                    {/* Graphique de Tendance Historique et Consommation Mensuelle */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setExpandedTrendArticleId(expandedTrendArticleId === article.id ? null : article.id)}
                          className="flex items-center gap-1.5 text-[11px] font-bold text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
                        >
                          <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                          <span>Tendance & Consommation Mensuelle</span>
                          {expandedTrendArticleId === article.id ? (
                            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedTrendModalArticle(article)}
                          className="text-[10px] text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                          title="Ouvrir l'analyse détaillée en grand"
                        >
                          <Maximize2 className="w-3 h-3 text-slate-600" />
                          <span>Analyse</span>
                        </button>
                      </div>

                      {/* Volet Déroulant Graphique Recharts */}
                      {expandedTrendArticleId === article.id && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50/75 p-2.5 space-y-2 animate-in fade-in duration-200">
                          <div className="flex items-center justify-between text-[10px] text-slate-600">
                            <span className="font-bold flex items-center gap-1">
                              <span className="w-2 h-2 rounded-xs bg-blue-500 inline-block"></span> Consommation mensuelle
                            </span>
                            <span className="font-bold flex items-center gap-1">
                              <span className={`w-2 h-2 rounded-full inline-block ${isCritical ? 'bg-red-500' : 'bg-emerald-500'}`}></span> Niveau de stock
                            </span>
                          </div>

                          <div className="h-44 w-full bg-white rounded-md p-1 border border-slate-100">
                            <ResponsiveContainer width="100%" height="100%">
                              <ComposedChart
                                data={article.historiqueMensuel}
                                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                <XAxis 
                                  dataKey="mois" 
                                  tick={{ fontSize: 9, fill: '#64748B', fontWeight: 600 }} 
                                  axisLine={{ stroke: '#E2E8F0' }}
                                />
                                <YAxis 
                                  tick={{ fontSize: 8, fill: '#94A3B8' }} 
                                  axisLine={{ stroke: '#E2E8F0' }}
                                />
                                <Tooltip
                                  content={({ active, payload, label }) => {
                                    if (active && payload && payload.length) {
                                      const data = payload[0].payload as StockMonthlyTrend;
                                      const isUnderCrit = data.stockNiveau < data.seuilCritique;
                                      return (
                                        <div className="bg-white text-slate-900 p-2.5 rounded-lg shadow-xl text-[11px] space-y-1.5 border border-slate-200 min-w-[175px]">
                                          <div className="font-bold text-slate-800 border-b border-slate-100 pb-1 flex items-center justify-between">
                                            <span>Mois : {label}</span>
                                            <span className="font-mono text-[10px] text-slate-500">{article.codeArticle}</span>
                                          </div>
                                          <div className="flex items-center justify-between text-blue-700 font-semibold">
                                            <span>Consommation :</span>
                                            <span className="font-mono font-bold">-{data.consommation.toLocaleString('fr-FR')} {article.uniteMesure}</span>
                                          </div>
                                          <div className="flex items-center justify-between font-semibold">
                                            <span>Stock restant :</span>
                                            <span className={`font-mono font-bold ${isUnderCrit ? 'text-red-600' : 'text-emerald-700'}`}>
                                              {data.stockNiveau.toLocaleString('fr-FR')} {article.uniteMesure}
                                            </span>
                                          </div>
                                          <div className="flex items-center justify-between text-slate-400 text-[10px] pt-0.5 border-t border-slate-100">
                                            <span>Seuil critique :</span>
                                            <span className="font-mono text-red-600 font-bold">{data.seuilCritique.toLocaleString('fr-FR')}</span>
                                          </div>
                                        </div>
                                      );
                                    }
                                    return null;
                                  }}
                                />
                                <ReferenceLine 
                                  y={article.seuilCritique} 
                                  stroke="#DC2626" 
                                  strokeDasharray="3 3"
                                  label={{ value: 'Seuil critique', fill: '#DC2626', fontSize: 8, position: 'insideTopLeft' }}
                                />
                                <Bar 
                                  dataKey="consommation" 
                                  name="Consommation" 
                                  fill="#3B82F6" 
                                  radius={[3, 3, 0, 0]} 
                                  barSize={14} 
                                />
                                <Area 
                                  type="monotone" 
                                  dataKey="stockNiveau" 
                                  name="Stock restant" 
                                  fill={isCritical ? "#FCA5A5" : "#A7F3D0"} 
                                  fillOpacity={0.25} 
                                  stroke={isCritical ? "#DC2626" : "#059669"} 
                                  strokeWidth={2} 
                                />
                              </ComposedChart>
                            </ResponsiveContainer>
                          </div>

                          {/* Indicateurs synthétiques de rotation et autonomie */}
                          <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1">
                            <div className="bg-white p-1.5 rounded border border-slate-200">
                              <span className="text-slate-400 block text-[9px]">Consommation moyenne :</span>
                              <strong className="text-blue-800 font-mono font-bold">
                                ~{article.consommationMoyenneMensuelle?.toLocaleString('fr-FR')} {article.uniteMesure}/mois
                              </strong>
                            </div>
                            <div className="bg-white p-1.5 rounded border border-slate-200">
                              <span className="text-slate-400 block text-[9px]">Autonomie estimée :</span>
                              <strong className={`font-mono font-bold ${
                                (article.autonomieEstimeeMois || 0) < 1 ? 'text-red-600' :
                                (article.autonomieEstimeeMois || 0) < 2 ? 'text-amber-600' : 'text-emerald-700'
                              }`}>
                                ~{article.autonomieEstimeeMois} mois
                              </strong>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions en bas de carte */}
                  <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 ${
                    isCritical ? 'border-red-200' : ''
                  }`} style={{ borderColor: isCritical ? undefined : currentTheme.colors.border }}>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Réassort : {article.derniereReception}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Bouton de Réapprovisionnement Automatique si article critique */}
                      {isCritical && (
                        !article.reapprovisionnementAutoId ? (
                          <button
                            onClick={() => handleAutoReplenishment(article)}
                            className="px-2.5 py-1 text-[11px] font-black rounded-md bg-red-600 hover:bg-red-700 active:scale-95 text-white transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                            title="Générer un ordre de réapprovisionnement automatique d'urgence"
                          >
                            <Zap className="w-3 h-3 text-yellow-300 fill-yellow-300" />
                            <span>Auto-Réapprovisionner</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-2xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="font-mono">{article.reapprovisionnementAutoId.slice(-8)}</span>
                          </div>
                        )
                      )}

                      <button
                        onClick={() => {
                          setSelectedStockToAdjust(article);
                          setIsAdjustStockModalOpen(true);
                        }}
                        className="px-2 py-1 text-[11px] font-bold rounded border bg-white hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: currentTheme.colors.borderColorHex }}
                      >
                        <RefreshCw className="w-3 h-3 text-slate-500" />
                        <span>Ajuster</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2 : SUIVI DES DISTRIBUTIONS & EXPÉDITIONS */}
      {activeTab === 'DISTRIBUTIONS' && (
        <div className="space-y-4">
          <div 
            className="rounded-xl border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par N° de bordereau, établissement, transporteur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-md border focus:outline-none bg-white"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                />
              </div>

              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="text-xs p-1.5 rounded-md border bg-white"
                style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
              >
                <option value="TOUTES">Toutes les 8 Régions</option>
                <option value="Niamey">Niamey</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Dosso">Dosso</option>
                <option value="Diffa">Diffa</option>
                <option value="Agadez">Agadez</option>
              </select>
            </div>

            <button
              onClick={() => setIsNewShipmentModalOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-opacity hover:opacity-90"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Émettre un Nouveau Bordereau (BL)
            </button>
          </div>

          <div className="space-y-3">
            {filteredDistributions.map((shipment) => (
              <div 
                key={shipment.id}
                className="rounded-xl border p-4 shadow-xs bg-white space-y-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                      {shipment.numeroBordereau}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      Destination : {shipment.destinationEtablissement}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">({shipment.codeUEI})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      shipment.statut === 'LIVRE_CONFORME' ? 'bg-emerald-100 text-emerald-800' :
                      shipment.statut === 'EN_TRANSIT' ? 'bg-blue-100 text-blue-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {shipment.statut === 'LIVRE_CONFORME' ? '✓ Livré & Réceptionné Conforme' :
                       shipment.statut === 'EN_TRANSIT' ? '🚚 En Acheminement / Transit' : '⚙ En Préparation Magasin'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Itinéraire Logistique</span>
                    <div className="text-slate-700">
                      <strong>Origine :</strong> {shipment.origineEntrepot}
                    </div>
                    <div className="text-slate-700">
                      <strong>Territoire :</strong> Région de {shipment.region} (Dép. {shipment.departement})
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Transport & Acheminement</span>
                    <div className="text-slate-700">
                      <strong>Vecteur :</strong> {shipment.transporteur}
                    </div>
                    <div className="text-slate-700 font-mono text-[11px]">
                      <strong>Contact :</strong> {shipment.chauffeurContact}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Calendrier d'Acheminement</span>
                    <div className="text-slate-700">
                      <strong>Départ :</strong> {shipment.dateExpedition}
                    </div>
                    <div className="text-slate-700">
                      <strong>Arrivée :</strong> {shipment.dateReceptionEffective || `Prévue le ${shipment.dateReceptionPrevue}`}
                    </div>
                  </div>
                </div>

                {/* Tableau succinct des articles de la livraison */}
                <div className="rounded-lg border bg-slate-50 p-2.5 space-y-1 text-xs" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Colis & Articles Expédiés :</span>
                  <div className="flex flex-wrap gap-2">
                    {shipment.articles.map((art, idx) => (
                      <span key={idx} className="bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-semibold text-[11px]">
                        {art.quantite.toLocaleString('fr-FR')} {art.unite} · {art.designation}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions de clôture et téléchargement de bordereau */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Cadre légal : {shipment.baseLegale} · Scellement WORM</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {shipment.statut === 'EN_TRANSIT' && (
                      <button
                        onClick={() => handleConfirmReception(shipment.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        Accuser Réception Conforme (Directeur)
                      </button>
                    )}

                    <button
                      onClick={() => handleExportShipmentPdf(shipment)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors"
                      style={{ borderColor: currentTheme.colors.borderColorHex }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Télécharger BL Officiel (PDF)
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : DEMANDES DE RESSOURCES MATÉRIELLES DES ÉTABLISSEMENTS */}
      {activeTab === 'DEMANDES' && (
        <div className="space-y-4">
          <div 
            className="rounded-xl border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par N° réquisition, école, code UEI..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-md border focus:outline-none bg-white"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                />
              </div>

              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="text-xs p-1.5 rounded-md border bg-white"
                style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
              >
                <option value="TOUTES">Toutes Régions</option>
                <option value="Niamey">Niamey</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Dosso">Dosso</option>
                <option value="Diffa">Diffa</option>
                <option value="Agadez">Agadez</option>
              </select>
            </div>

            <button
              onClick={() => setIsNewDemandeModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-opacity hover:opacity-90"
              style={{ backgroundColor: currentTheme.colors.accentPrimary }}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Soumettre une Réquisition Officielle
            </button>
          </div>

          <div className="space-y-3">
            {filteredDemandes.map((demande) => (
              <div 
                key={demande.id}
                className="rounded-xl border p-4 shadow-xs bg-white space-y-3"
                style={{ borderColor: currentTheme.colors.borderColorHex }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                      {demande.numeroRequisition}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900">
                      {demande.etablissementNom}
                    </h4>
                    <span className="text-[10px] font-mono text-slate-400">({demande.codeUEI})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      demande.urgence === 'URGENCE_ABSOLUE_CRIS' ? 'bg-red-100 text-red-800 animate-pulse' :
                      demande.urgence === 'HAUTE' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {demande.urgence === 'URGENCE_ABSOLUE_CRIS' ? '🚨 Urgence Critique ESU' :
                       demande.urgence === 'HAUTE' ? 'Priorité Haute' : 'Normal'}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      demande.statut === 'REJETEE' ? 'bg-red-600 text-white font-black' :
                      demande.statut === 'APPROUVEE_DOTATION' ? 'bg-emerald-100 text-emerald-800' :
                      demande.statut === 'VALIDEE_INSPECTION' ? 'bg-blue-100 text-blue-800' :
                      demande.statut === 'SOUMISE' ? 'bg-purple-100 text-purple-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {demande.statut === 'REJETEE' ? '✕ REJETÉE' : `Statut: ${demande.statut}`}
                    </span>
                  </div>
                </div>

                {/* Alerte si demande rejetée */}
                {demande.statut === 'REJETEE' && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-300 text-red-950 text-xs flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-black text-red-900 uppercase text-[11px]">
                        Réquisition Rejetée par l'Autorité Hiérarchique :
                      </strong>
                      <p className="text-red-800 mt-0.5">{demande.motifRejet || 'Dossier non conforme ou pièces justificatives insuffisantes.'}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Demandeur & Établissement</span>
                    <div className="text-slate-800 font-semibold">{demande.demandeurNom}</div>
                    <div className="text-[11px] text-slate-500">Rôle : {demande.demandeurRole} · Date : {demande.dateDemande}</div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Effectifs & Capacité Justificative</span>
                    <div className="text-slate-800">
                      <strong>{demande.effectifEleves} élèves</strong> inscrits dans <strong>{demande.nombreSallesClasses} classes</strong>
                    </div>
                    <div className="text-[11px] text-slate-500">Région {demande.region} · Département {demande.departement}</div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Avis Hiérarchique de l'Inspection</span>
                    <div className="text-[11px] text-slate-700 italic bg-amber-50/70 p-1.5 rounded border border-amber-200">
                      « {demande.avisInspecteur || 'Instruction en cours à la circonscription pédagogique.'} »
                    </div>
                  </div>
                </div>

                {/* Motivation du besoin */}
                <div className="p-2.5 rounded-lg border bg-slate-50 text-xs space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Exposé des Motifs & Justification :</span>
                  <p className="text-slate-700 leading-relaxed text-[11px]">{demande.motifJustification}</p>
                </div>

                {/* Articles demandés */}
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Détail des Dotations Demandées :</span>
                  <div className="flex flex-wrap gap-2">
                    {demande.articlesDemandes.map((art, i) => (
                      <span key={i} className="bg-white px-2.5 py-1 rounded border border-slate-200 text-slate-800 font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{art.quantiteDemandee} {art.unite} · {art.designation}</span>
                        {art.quantiteAccordee && (
                          <span className="text-emerald-700 font-mono text-[10px] bg-emerald-50 px-1 rounded border border-emerald-200">
                            Accordé: {art.quantiteAccordee}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Circuit Hiérarchique Multi-Niveaux (4 Étapes) */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
                    <span className="flex items-center gap-1.5 text-blue-700 font-black">
                      <Network className="w-3.5 h-3.5" />
                      Circuit Hiérarchique Multi-Niveaux · Ligne de Commandement
                    </span>
                    <span className="font-mono text-slate-400">Réf: {demande.numeroRequisition}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {/* Étape 1 : Directeur Établissement (Niv 18) */}
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="font-bold">Étape 1 · Niv. 18</span>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      </div>
                      <div className="font-bold text-[11px] truncate">Direction d'Établissement</div>
                      <div className="text-[10px] text-emerald-800">
                        Certifié par {demande.demandeurNom.split(' ')[0]} ({demande.dateDemande})
                      </div>
                    </div>

                    {/* Étape 2 : Inspection ICEP (Niv 13) */}
                    <div className={`p-2.5 rounded-lg border space-y-1 ${
                      demande.statut === 'REJETEE' ? 'bg-red-50 border-red-300 text-red-950' :
                      demande.statut !== 'SOUMISE' ? 'bg-emerald-50 border-emerald-300 text-emerald-950' :
                      'bg-amber-50 border-amber-300 text-amber-950 ring-2 ring-amber-400/40'
                    }`}>
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="font-bold">Étape 2 · Niv. 13</span>
                        {demande.statut === 'REJETEE' ? <XCircle className="w-3 h-3 text-red-600" /> :
                         demande.statut !== 'SOUMISE' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> :
                         <Clock className="w-3 h-3 text-amber-600 animate-spin" />}
                      </div>
                      <div className="font-bold text-[11px] truncate">Inspection ICEP / IESG</div>
                      <div className="text-[10px]">
                        {demande.statut === 'REJETEE' ? 'Dossier rejeté' :
                         demande.statut !== 'SOUMISE' ? 'Visé avis favorable' :
                         'En attente du visa inspecteur'}
                      </div>
                    </div>

                    {/* Étape 3 : DREN Régionale (Niv 9) */}
                    <div className={`p-2.5 rounded-lg border space-y-1 ${
                      demande.statut === 'REJETEE' ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60' :
                      demande.statut === 'APPROUVEE_DOTATION' ? 'bg-emerald-50 border-emerald-300 text-emerald-950' :
                      demande.statut === 'VALIDEE_INSPECTION' ? 'bg-amber-50 border-amber-300 text-amber-950 ring-2 ring-amber-400/40' :
                      'bg-slate-50 border-slate-200 text-slate-400'
                    }`}>
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="font-bold">Étape 3 · Niv. 9</span>
                        {demande.statut === 'APPROUVEE_DOTATION' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> :
                         demande.statut === 'VALIDEE_INSPECTION' ? <Clock className="w-3 h-3 text-amber-600 animate-spin" /> :
                         <Clock className="w-3 h-3 text-slate-400" />}
                      </div>
                      <div className="font-bold text-[11px] truncate">Direction Régionale DREN</div>
                      <div className="text-[10px]">
                        {demande.statut === 'APPROUVEE_DOTATION' ? 'Arbitré par DREN / DRFM' :
                         demande.statut === 'VALIDEE_INSPECTION' ? 'En attente d\'arbitrage DREN' :
                         'Non atteint'}
                      </div>
                    </div>

                    {/* Étape 4 : DRFM Régie Centrale (Niv 5) */}
                    <div className={`p-2.5 rounded-lg border space-y-1 ${
                      demande.statut === 'APPROUVEE_DOTATION' ? 'bg-emerald-50 border-emerald-300 text-emerald-950' :
                      'bg-slate-50 border-slate-200 text-slate-400'
                    }`}>
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="font-bold">Étape 4 · Niv. 5</span>
                        {demande.statut === 'APPROUVEE_DOTATION' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> :
                         <Clock className="w-3 h-3 text-slate-400" />}
                      </div>
                      <div className="font-bold text-[11px] truncate">Régie Centrale DRFM</div>
                      <div className="text-[10px]">
                        {demande.statut === 'APPROUVEE_DOTATION' ? 'Bon de commande émis' : 'En attente étapes préalables'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Boutons d'arbitrage hiérarchique */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <div className="text-xs text-slate-500">
                    {demande.statut === 'SOUMISE' && <span className="text-amber-800 font-semibold">Action requise : Visa Inspection ICEP (Niveau 13)</span>}
                    {demande.statut === 'VALIDEE_INSPECTION' && <span className="text-blue-800 font-semibold">Action requise : Approbation DREN / DRFM (Niveau 9 ou 5)</span>}
                    {demande.statut === 'APPROUVEE_DOTATION' && <span className="text-emerald-800 font-semibold">Dossier clôturé · Prêt pour expédition et émission du BL</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Bouton de Rejet pour les étapes en cours */}
                    {(demande.statut === 'SOUMISE' || demande.statut === 'VALIDEE_INSPECTION') && (
                      <button
                        onClick={() => {
                          setRejectModalDemande(demande);
                          setRejectMotifInput('');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5 text-red-600" />
                        Rejeter la Réquisition
                      </button>
                    )}

                    {demande.statut === 'SOUMISE' && (
                      <button
                        onClick={() => handleValidateDemande(demande.id, 'VALIDEE_INSPECTION')}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Viser & Valider (Inspection ICEP)
                      </button>
                    )}

                    {demande.statut === 'VALIDEE_INSPECTION' && (
                      <button
                        onClick={() => handleValidateDemande(demande.id, 'APPROUVEE_DOTATION')}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approuver la Dotation (DREN / DRFM)
                      </button>
                    )}

                    {demande.statut === 'APPROUVEE_DOTATION' && (
                      <button
                        onClick={() => {
                          setNewShipmentForm({
                            ...newShipmentForm,
                            destinationEtablissement: demande.etablissementNom,
                            codeUEI: demande.codeUEI,
                            region: demande.region,
                            departement: demande.departement,
                            articleDesignation: demande.articlesDemandes[0]?.designation || '',
                            quantite: demande.articlesDemandes[0]?.quantiteDemandee || 50
                          });
                          setIsNewShipmentModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Générer le Bordereau d'Expédition
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4 : TABLEAU DE BORD & ÉQUITÉ RÉGIONALE */}
      {activeTab === 'INDICATEURS' && (
        <div className="space-y-4">
          <div 
            className="rounded-xl border p-6 shadow-xs space-y-4"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <h3 className="text-sm font-bold text-slate-900">
                Indicateurs de Couverture Logistique & Équité Territoriale
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Surveillance du ratio de manuels par élève (cible nationale : 1 manuel pour 2 élèves) et résilience logistique face aux urgences.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-3.5 rounded-lg border bg-white space-y-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Taux de Satisfaction Global</span>
                <div className="text-2xl font-black text-emerald-700">88.4%</div>
                <p className="text-[11px] text-slate-600">Des besoins de rentrée scolaire honorés avant fin septembre.</p>
              </div>

              <div className="p-3.5 rounded-lg border bg-white space-y-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Délai Moyen d'Acheminement</span>
                <div className="text-2xl font-black text-blue-700">4.2 Jours</div>
                <p className="text-[11px] text-slate-600">Entre l'émission du BL et la réception en école rurale.</p>
              </div>

              <div className="p-3.5 rounded-lg border bg-white space-y-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Dotations Tables-Bancs</span>
                <div className="text-2xl font-black text-amber-700">14 500</div>
                <p className="text-[11px] text-slate-600">Unités réparties pour supprimer les classes assises à terre.</p>
              </div>

              <div className="p-3.5 rounded-lg border bg-white space-y-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Traçabilité Cryptographique</span>
                <div className="text-2xl font-black text-purple-700">100%</div>
                <p className="text-[11px] text-slate-600">Chaque BL scellé avec hash SHA-256 et QR Code officiel.</p>
              </div>
            </div>

            {/* Répartition par région */}
            <div className="p-4 rounded-lg border bg-slate-50 space-y-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700 block">
                Taux de Dotation des Écoles par Région (Année Scolaire 2026-2027)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {[
                  { region: 'Niamey', pct: 96, dotations: '42 000 kits' },
                  { region: 'Maradi', pct: 89, dotations: '68 000 kits' },
                  { region: 'Zinder', pct: 85, dotations: '64 000 kits' },
                  { region: 'Tahoua', pct: 82, dotations: '55 000 kits' },
                  { region: 'Tillabéri', pct: 79, dotations: '48 000 kits' },
                  { region: 'Dosso', pct: 88, dotations: '36 000 kits' },
                  { region: 'Diffa', pct: 91, dotations: '28 000 kits' },
                  { region: 'Agadez', pct: 94, dotations: '18 000 kits' }
                ].map((item, i) => (
                  <div key={i} className="p-2.5 rounded bg-white border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span>{item.region}</span>
                      <span className="text-emerald-700 font-mono">{item.pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${item.pct}%` }} />
                    </div>
                    <div className="text-[10px] text-slate-500">{item.dotations} livrés</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 5 : CARTOGRAPHIE INTERACTIVE D3 DES FLUX & GOULOTS LOGISTIQUES */}
      {activeTab === 'FLUX_D3' && (
        <D3LogistiqueFluxCartographie
          currentUser={currentUser}
          stocks={stocks}
          distributions={distributions}
          demandes={demandes}
          onNavigateTab={(tab) => setActiveTab(tab)}
          onTriggerAutoReplenishment={(article) => handleAutoReplenishment(article)}
          onOpenAdjustStock={(article) => {
            setSelectedStockToAdjust(article);
            setIsAdjustStockModalOpen(true);
          }}
        />
      )}

      {/* MODAL : NOUVELLE DEMANDE DE MATÉRIEL D'ÉTABLISSEMENT */}
      {isNewDemandeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div 
            className="rounded-2xl border max-w-xl w-full p-6 shadow-xl space-y-4 my-8"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                  Nouvelle Demande de Dotation Matérielle (Réquisition)
                </h3>
              </div>
              <button 
                onClick={() => setIsNewDemandeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDemande} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Code UEI Établissement</label>
                  <input
                    required
                    type="text"
                    value={newDemandeForm.codeUEI}
                    onChange={(e) => setNewDemandeForm({ ...newDemandeForm, codeUEI: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Nom de l'Établissement</label>
                  <input
                    required
                    type="text"
                    value={newDemandeForm.etablissementNom}
                    onChange={(e) => setNewDemandeForm({ ...newDemandeForm, etablissementNom: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Région</label>
                  <select
                    value={newDemandeForm.region}
                    onChange={(e) => setNewDemandeForm({ ...newDemandeForm, region: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Département / Circonscription</label>
                  <input
                    required
                    type="text"
                    value={newDemandeForm.departement}
                    onChange={(e) => setNewDemandeForm({ ...newDemandeForm, departement: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Effectif Total Élèves</label>
                  <input
                    required
                    type="number"
                    value={newDemandeForm.effectifEleves}
                    onChange={(e) => setNewDemandeForm({ ...newDemandeForm, effectifEleves: Number(e.target.value) })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Niveau d'Urgence</label>
                  <select
                    value={newDemandeForm.urgence}
                    onChange={(e) => setNewDemandeForm({ ...newDemandeForm, urgence: e.target.value as any })}
                    className="w-full p-2 rounded border bg-white"
                  >
                    <option value="NORMALE">Normale (Planification ordinaire)</option>
                    <option value="HAUTE">Haute (Surpopulation / Rentrée)</option>
                    <option value="URGENCE_ABSOLUE_CRIS">Urgence Critique ESU (Crise/Inondation)</option>
                  </select>
                </div>
              </div>

              {/* Fourniture demandée */}
              <div className="p-3 rounded-lg border bg-slate-50 space-y-3">
                <span className="font-bold text-slate-800 block">Fourniture / Matériel Requis</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] text-slate-600 font-semibold">Article Référencé MEN</label>
                    <select
                      value={newDemandeForm.articleDesignation}
                      onChange={(e) => setNewDemandeForm({ ...newDemandeForm, articleDesignation: e.target.value })}
                      className="w-full p-2 rounded border bg-white text-[11px]"
                    >
                      {stocks.map(s => (
                        <option key={s.id} value={s.designation}>{s.designation}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600 font-semibold">Quantité</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={newDemandeForm.quantiteDemandee}
                      onChange={(e) => setNewDemandeForm({ ...newDemandeForm, quantiteDemandee: Number(e.target.value) })}
                      className="w-full p-2 rounded border bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Exposé des Motifs & Justification Réglementaire</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Justification des besoins (déficit constaté, arrivée de déplacés, détérioration...)"
                  value={newDemandeForm.motifJustification}
                  onChange={(e) => setNewDemandeForm({ ...newDemandeForm, motifJustification: e.target.value })}
                  className="w-full p-2.5 rounded border bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <button
                  type="button"
                  onClick={() => setIsNewDemandeModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold border hover:bg-slate-50"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textSecondary }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs hover:opacity-95"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <Send className="w-3.5 h-3.5" />
                  Transmettre la Réquisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : ÉMETTRE UN NOUVEAU BORDEREAU DE DISTRIBUTION */}
      {isNewShipmentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div 
            className="rounded-2xl border max-w-xl w-full p-6 shadow-xl space-y-4 my-8"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-700" />
                <h3 className="text-base font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                  Émettre un Bordereau de Livraison Officiel (BL)
                </h3>
              </div>
              <button 
                onClick={() => setIsNewShipmentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateShipment} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Entrepôt Expéditeur (Origine)</label>
                <select
                  value={newShipmentForm.origineEntrepot}
                  onChange={(e) => setNewShipmentForm({ ...newShipmentForm, origineEntrepot: e.target.value })}
                  className="w-full p-2 rounded border bg-white"
                >
                  <option value="Magasin Central MEN - Zone Industrielle Niamey">Magasin Central MEN - Zone Industrielle Niamey</option>
                  <option value="Dépôt Régional DREN Maradi">Dépôt Régional DREN Maradi</option>
                  <option value="Dépôt Régional DREN Zinder">Dépôt Régional DREN Zinder</option>
                  <option value="Dépôt Régional DREN Tillabéri">Dépôt Régional DREN Tillabéri</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Établissement ou Circonscription Cible</label>
                  <input
                    required
                    type="text"
                    placeholder="Ex: École Primaire Kollo Centre"
                    value={newShipmentForm.destinationEtablissement}
                    onChange={(e) => setNewShipmentForm({ ...newShipmentForm, destinationEtablissement: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Code UEI Cible</label>
                  <input
                    type="text"
                    placeholder="Ex: UEI-TIL-KOL-001"
                    value={newShipmentForm.codeUEI}
                    onChange={(e) => setNewShipmentForm({ ...newShipmentForm, codeUEI: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Région</label>
                  <select
                    value={newShipmentForm.region}
                    onChange={(e) => setNewShipmentForm({ ...newShipmentForm, region: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Département</label>
                  <input
                    required
                    type="text"
                    value={newShipmentForm.departement}
                    onChange={(e) => setNewShipmentForm({ ...newShipmentForm, departement: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Transporteur / Convoi</label>
                  <input
                    required
                    type="text"
                    value={newShipmentForm.transporteur}
                    onChange={(e) => setNewShipmentForm({ ...newShipmentForm, transporteur: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Contact Chauffeur</label>
                  <input
                    required
                    type="text"
                    placeholder="M. Ousmane Ide (+227 90...)"
                    value={newShipmentForm.chauffeurContact}
                    onChange={(e) => setNewShipmentForm({ ...newShipmentForm, chauffeurContact: e.target.value })}
                    className="w-full p-2 rounded border bg-white"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg border bg-slate-50 space-y-2">
                <span className="font-bold text-slate-800 block">Dotation Allouée</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] text-slate-600 font-semibold">Article du Stock</label>
                    <select
                      value={newShipmentForm.articleDesignation}
                      onChange={(e) => setNewShipmentForm({ ...newShipmentForm, articleDesignation: e.target.value })}
                      className="w-full p-2 rounded border bg-white text-[11px]"
                    >
                      {stocks.map(s => (
                        <option key={s.id} value={s.designation}>{s.designation} (Dispo: {s.quantiteDisponible})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600 font-semibold">Quantité à Décharger</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={newShipmentForm.quantite}
                      onChange={(e) => setNewShipmentForm({ ...newShipmentForm, quantite: Number(e.target.value) })}
                      className="w-full p-2 rounded border bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <button
                  type="button"
                  onClick={() => setIsNewShipmentModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold border hover:bg-slate-50"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textSecondary }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs hover:opacity-95"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <Truck className="w-3.5 h-3.5" />
                  Valider l'Expédition & Générer BL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : AJUSTEMENT DU STOCK */}
      {isAdjustStockModalOpen && selectedStockToAdjust && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="rounded-2xl border max-w-md w-full p-6 shadow-xl space-y-4"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                  Ajustement de Stock · {selectedStockToAdjust.codeArticle}
                </h3>
              </div>
              <button 
                onClick={() => setIsAdjustStockModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdjustStock} className="space-y-4 text-xs">
              <div className="p-2.5 rounded bg-slate-50 border text-slate-800 font-semibold">
                {selectedStockToAdjust.designation}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Type d'Opération</label>
                <select
                  value={stockAdjustmentType}
                  onChange={(e) => setStockAdjustmentType(e.target.value as any)}
                  className="w-full p-2 rounded border bg-white"
                >
                  <option value="ENTREE">Entrée Réassort / Réception Fournisseur (+)</option>
                  <option value="SORTIE_AVARIE">Sortie pour Avarie / Destruction Procès-Verbal (-)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Quantité ({selectedStockToAdjust.uniteMesure})</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={stockAdjustmentQty}
                  onChange={(e) => setStockAdjustmentQty(Number(e.target.value))}
                  className="w-full p-2 rounded border bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Motif Réglementaire / Référence Bordereau Fournisseur</label>
                <input
                  required
                  type="text"
                  placeholder="Ex: Réception Marché N° 2026/044 Imprimerie Nationale"
                  value={stockAdjustmentMotif}
                  onChange={(e) => setStockAdjustmentMotif(e.target.value)}
                  className="w-full p-2 rounded border bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <button
                  type="button"
                  onClick={() => setIsAdjustStockModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border hover:bg-slate-50"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textSecondary }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs hover:opacity-90"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Enregistrer l'Ajustement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : ANALYSE APPROFONDIE DE LA TENDANCE HISTORIQUE & CONSOMMATION MENSUELLE */}
      {selectedTrendModalArticle && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div 
            className="rounded-2xl border max-w-4xl w-full p-6 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            {/* Header Modal */}
            <div className="flex items-start justify-between border-b pb-3.5" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-200">
                    {selectedTrendModalArticle.codeArticle}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    isStockCritical(selectedTrendModalArticle) 
                      ? 'bg-red-600 text-white animate-pulse' 
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {isStockCritical(selectedTrendModalArticle) ? '🚨 Seuil Critique Franchise' : '✓ Stock Suffisant'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {selectedTrendModalArticle.entrepotPrincipal}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  Tendance Historique & Visualisation de Consommation Mensuelle
                </h3>
                <p className="text-xs text-slate-600">
                  {selectedTrendModalArticle.designation} · Conditionnement : {selectedTrendModalArticle.conditionnement}
                </p>
              </div>

              <button 
                onClick={() => setSelectedTrendModalArticle(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-md hover:bg-slate-100 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* 4 Indicateurs Synthétiques de Consommation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Stock Disponible</span>
                <div className={`text-xl font-black ${
                  isStockCritical(selectedTrendModalArticle) ? 'text-red-600' : 'text-slate-900'
                }`}>
                  {selectedTrendModalArticle.quantiteDisponible.toLocaleString('fr-FR')}
                </div>
                <div className="text-[10px] text-slate-500">{selectedTrendModalArticle.uniteMesure} en magasin</div>
              </div>

              <div className="p-3 rounded-xl border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Consommation Moyenne</span>
                <div className="text-xl font-black text-blue-700">
                  {selectedTrendModalArticle.consommationMoyenneMensuelle?.toLocaleString('fr-FR')}
                </div>
                <div className="text-[10px] text-slate-500">{selectedTrendModalArticle.uniteMesure} / mois (6 mois)</div>
              </div>

              <div className="p-3 rounded-xl border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Autonomie Restante</span>
                <div className={`text-xl font-black ${
                  (selectedTrendModalArticle.autonomieEstimeeMois || 0) < 1 ? 'text-red-600' :
                  (selectedTrendModalArticle.autonomieEstimeeMois || 0) < 2 ? 'text-amber-600' : 'text-emerald-700'
                }`}>
                  ~{selectedTrendModalArticle.autonomieEstimeeMois} mois
                </div>
                <div className="text-[10px] text-slate-500">Au rythme moyen de distribution</div>
              </div>

              <div className="p-3 rounded-xl border bg-white space-y-1" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Seuil Critique</span>
                <div className="text-xl font-black text-red-600">
                  {selectedTrendModalArticle.seuilCritique.toLocaleString('fr-FR')}
                </div>
                <div className="text-[10px] text-slate-500">Marge min. de sécurité</div>
              </div>
            </div>

            {/* Grand Graphique Recharts */}
            <div className="p-4 rounded-xl border bg-white space-y-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  Évolution des Niveaux de Stock vs Consommation Mensuelle (Avril 2026 - Septembre 2026)
                </span>
                <div className="flex items-center gap-4 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 text-blue-700">
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-500 inline-block"></span>
                    Consommation / Sorties
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-800">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block"></span>
                    Stock Restant
                  </span>
                  <span className="flex items-center gap-1.5 text-red-600">
                    <span className="w-3 border-t-2 border-dashed border-red-500 inline-block"></span>
                    Seuil Critique
                  </span>
                </div>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={selectedTrendModalArticle.historiqueMensuel}
                    margin={{ top: 15, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="mois" 
                      tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }} 
                      axisLine={{ stroke: '#CBD5E1' }}
                    />
                    <YAxis 
                      tick={{ fontSize: 10, fill: '#64748B' }} 
                      axisLine={{ stroke: '#CBD5E1' }}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload as StockMonthlyTrend;
                          const ecart = data.stockNiveau - data.seuilCritique;
                          return (
                            <div className="bg-white text-slate-900 p-3.5 rounded-xl shadow-xl text-xs space-y-2 border border-slate-200 min-w-[210px]">
                              <div className="font-black text-slate-900 border-b border-slate-100 pb-1.5 flex items-center justify-between">
                                <span>Période : {label}</span>
                                <span className="font-mono text-[10px] text-slate-400">{selectedTrendModalArticle.codeArticle}</span>
                              </div>
                              <div className="flex items-center justify-between text-blue-700 font-bold">
                                <span>Consommation mensuelle :</span>
                                <span className="font-mono">-{data.consommation.toLocaleString('fr-FR')} {selectedTrendModalArticle.uniteMesure}</span>
                              </div>
                              <div className="flex items-center justify-between text-emerald-800 font-bold">
                                <span>Niveau stock en clôture :</span>
                                <span className="font-mono">{data.stockNiveau.toLocaleString('fr-FR')} {selectedTrendModalArticle.uniteMesure}</span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                                <span className="text-slate-500">Marge vs seuil critique :</span>
                                <span className={`font-mono font-bold ${ecart < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                                  {ecart > 0 ? `+${ecart.toLocaleString('fr-FR')}` : ecart.toLocaleString('fr-FR')} {selectedTrendModalArticle.uniteMesure}
                                </span>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <ReferenceLine 
                      y={selectedTrendModalArticle.seuilCritique} 
                      stroke="#DC2626" 
                      strokeDasharray="4 4"
                      label={{ value: 'Seuil Critique de Sécurité', fill: '#DC2626', fontSize: 10, position: 'insideTopLeft' }}
                    />
                    <Bar 
                      dataKey="consommation" 
                      name="Consommation Mensuelle" 
                      fill="#3B82F6" 
                      radius={[4, 4, 0, 0]} 
                      barSize={24} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="stockNiveau" 
                      name="Stock Restant Disponible" 
                      fill="#10B981" 
                      fillOpacity={0.18} 
                      stroke="#059669" 
                      strokeWidth={2.5} 
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tableau Détaillé des 6 Derniers Mois */}
            <div className="rounded-xl border overflow-hidden bg-white" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="p-3 bg-slate-50 border-b font-bold text-xs text-slate-800 flex items-center justify-between" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                <span>Relevé Historique Mensuel des Mouvements</span>
                <span className="text-[11px] text-slate-500 font-normal">Données certifiées conformes aux inventaires physiques</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-2.5 px-3">Mois</th>
                      <th className="py-2.5 px-3">Consommation (Sorties)</th>
                      <th className="py-2.5 px-3">Dotations Reçues</th>
                      <th className="py-2.5 px-3">Stock Restant</th>
                      <th className="py-2.5 px-3">Seuil Critique</th>
                      <th className="py-2.5 px-3">Statut de Clôture</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedTrendModalArticle.historiqueMensuel.map((item, index) => {
                      const isMonthCrit = item.stockNiveau < item.seuilCritique;
                      return (
                        <tr key={index} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-800">{item.mois}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                            -{item.consommation.toLocaleString('fr-FR')} {selectedTrendModalArticle.uniteMesure}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-600">
                            {item.dotationRecue > 0 ? `+${item.dotationRecue.toLocaleString('fr-FR')}` : '—'}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-black text-slate-900">
                            {item.stockNiveau.toLocaleString('fr-FR')}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-500">
                            {item.seuilCritique.toLocaleString('fr-FR')}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              isMonthCrit 
                                ? 'bg-red-100 text-red-800 border border-red-200' 
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {isMonthCrit ? '🚨 Seuil Critique Atteint' : '✓ Normal'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pied de modal avec actions directes */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Traçabilité SIGEA · Scellement WORM de conformité logistique Titre V.6</span>
              </div>

              <div className="flex items-center gap-2">
                {isStockCritical(selectedTrendModalArticle) && !selectedTrendModalArticle.reapprovisionnementAutoId && (
                  <button
                    onClick={() => {
                      handleAutoReplenishment(selectedTrendModalArticle);
                      setSelectedTrendModalArticle(null);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                    <span>Déclencher Réapprovisionnement Automatique</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const article = selectedTrendModalArticle;
                    setSelectedTrendModalArticle(null);
                    setSelectedStockToAdjust(article);
                    setIsAdjustStockModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Ajuster Stock</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTrendModalArticle(null)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : REJET MOTIVÉ D'UNE RÉQUISITION DE MATÉRIEL */}
      {rejectModalDemande && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="rounded-2xl border bg-white max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-red-600 font-black text-sm">
                <XCircle className="w-5 h-5" />
                <span>Rejet Hiérarchique de Réquisition</span>
              </div>
              <button
                onClick={() => setRejectModalDemande(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-1 text-xs">
              <div className="font-bold text-red-900">
                {rejectModalDemande.numeroRequisition} · {rejectModalDemande.etablissementNom}
              </div>
              <div className="text-red-800 text-[11px]">
                Demandeur : {rejectModalDemande.demandeurNom} ({rejectModalDemande.demandeurRole})
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-800 block">
                Motif Officiel et Justification du Rejet (Obligatoire) :
              </label>
              <textarea
                required
                rows={4}
                value={rejectMotifInput}
                onChange={(e) => setRejectMotifInput(e.target.value)}
                placeholder="Indiquez avec précision les éléments manquants, non conformes ou les raisons budgétaires motivant le rejet de cette réquisition..."
                className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-500 text-xs"
              />
              <span className="text-[10px] text-slate-400 italic">
                Ce motif sera notifié au demandeur et consigné de manière inaltérable dans le registre d'audit WORM.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setRejectModalDemande(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 hover:bg-slate-50 text-slate-700"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!rejectMotifInput.trim()}
                onClick={() => handleRejectDemande(rejectModalDemande.id, rejectMotifInput)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
              >
                <XCircle className="w-3.5 h-3.5" />
                Confirmer le Rejet Formel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
