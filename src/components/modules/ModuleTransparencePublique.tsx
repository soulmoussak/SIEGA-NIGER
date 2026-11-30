import React, { useState, useMemo } from 'react';
import {
  Globe,
  DollarSign,
  Heart,
  TrendingUp,
  Download,
  ShieldCheck,
  CheckCircle2,
  Building2,
  MapPin,
  Users,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  QrCode,
  FileText,
  Share2,
  Sparkles,
  Award,
  Check,
  Copy,
  Info,
  Calendar,
  AlertCircle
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
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';
import { TableDataExportService } from '../../services/tableExportService';
import { GlobalTableExportButton } from '../common/GlobalTableExportButton';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleTransparencePubliqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export interface BudgetDrenAllocation {
  id: string;
  region: string;
  dotationTotaleFcfa: number;
  tauxExecutionPct: number;
  depensesSalairesPecules: number;
  depensesCantinesAlimentation: number;
  depensesInfrastructuresZeroPaillote: number;
  depensesManuelsKitsFilles: number;
  nombreEtablissements: number;
  elevesBeneficiaires: number;
}

export interface DiasporaProjectNeed {
  id: string;
  codeEtablissement: string;
  nomEtablissement: string;
  region: string;
  departement: string;
  commune: string;
  typeBesoin: 'ZERO_PAILLOTE' | 'FORAGE_SOLAIRE' | 'SALLE_INFORMATIQUE' | 'BOURSE_FILLES' | 'CANTINE_COMMUNAUTAIRE';
  titre: string;
  description: string;
  montantRequisFcfa: number;
  montantCollecteFcfa: number;
  nombreContributeurs: number;
  urgence: 'CRITIQUE' | 'HAUTE' | 'NORMALE';
  photoUrl?: string;
  impactPrevu: string;
}

export interface DiasporaDonation {
  id: string;
  date: string;
  donateurAnonyme: string;
  paysResidence: string;
  etablissementCible: string;
  region: string;
  montantFcfa: number;
  deviseOrigine: 'EUR' | 'USD' | 'FCFA' | 'CAD' | 'SAR';
  montantDeviseOrigine: number;
  statut: 'VALIDE_WORM' | 'EN_VIREMENT_TRESOR' | 'ALLOCATION_DIRECTE';
  recuHashSha256: string;
}

export const ModuleTransparencePublique: React.FC<ModuleTransparencePubliqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme, isDarkMode } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'BUDGET_OPEN' | 'GUICHET_DIASPORA' | 'PARRAINAGE_SIMULATEUR' | 'OPEN_DATA_REPERTOIRE'>('GUICHET_DIASPORA');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNeed, setSelectedNeed] = useState<DiasporaProjectNeed | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronisation avec activeSubModule
  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'transp_budget') setActiveTab('BUDGET_OPEN');
    else if (activeSubModule === 'transp_diaspora') setActiveTab('GUICHET_DIASPORA');
    else if (activeSubModule === 'transp_simulateur') setActiveTab('PARRAINAGE_SIMULATEUR');
    else if (activeSubModule === 'transp_opendata') setActiveTab('OPEN_DATA_REPERTOIRE');
  }, [activeSubModule]);

  // Données des dotations budgétaires des 8 DRENs du Niger (Loi de Finances LOLF 2026)
  const budgetAllocations: BudgetDrenAllocation[] = useMemo(() => [
    {
      id: 'DREN-MARADI',
      region: 'Maradi',
      dotationTotaleFcfa: 18450000000,
      tauxExecutionPct: 78.4,
      depensesSalairesPecules: 11200000000,
      depensesCantinesAlimentation: 2450000000,
      depensesInfrastructuresZeroPaillote: 3200000000,
      depensesManuelsKitsFilles: 1600000000,
      nombreEtablissements: 1420,
      elevesBeneficiaires: 495000
    },
    {
      id: 'DREN-ZINDER',
      region: 'Zinder',
      dotationTotaleFcfa: 19820000000,
      tauxExecutionPct: 81.2,
      depensesSalairesPecules: 11800000000,
      depensesCantinesAlimentation: 2800000000,
      depensesInfrastructuresZeroPaillote: 3520000000,
      depensesManuelsKitsFilles: 1700000000,
      nombreEtablissements: 1530,
      elevesBeneficiaires: 520000
    },
    {
      id: 'DREN-TAHOUA',
      region: 'Tahoua',
      dotationTotaleFcfa: 15600000000,
      tauxExecutionPct: 74.9,
      depensesSalairesPecules: 9500000000,
      depensesCantinesAlimentation: 2100000000,
      depensesInfrastructuresZeroPaillote: 2600000000,
      depensesManuelsKitsFilles: 1400000000,
      nombreEtablissements: 1180,
      elevesBeneficiaires: 385000
    },
    {
      id: 'DREN-TILLABERI',
      region: 'Tillabéri',
      dotationTotaleFcfa: 14950000000,
      tauxExecutionPct: 72.1,
      depensesSalairesPecules: 9100000000,
      depensesCantinesAlimentation: 2050000000,
      depensesInfrastructuresZeroPaillote: 2500000000,
      depensesManuelsKitsFilles: 1300000000,
      nombreEtablissements: 1120,
      elevesBeneficiaires: 360000
    },
    {
      id: 'DREN-NIAMEY',
      region: 'Niamey',
      dotationTotaleFcfa: 16200000000,
      tauxExecutionPct: 86.5,
      depensesSalairesPecules: 11500000000,
      depensesCantinesAlimentation: 950000000,
      depensesInfrastructuresZeroPaillote: 2450000000,
      depensesManuelsKitsFilles: 1300000000,
      nombreEtablissements: 640,
      elevesBeneficiaires: 340000
    },
    {
      id: 'DREN-DOSSO',
      region: 'Dosso',
      dotationTotaleFcfa: 11400000000,
      tauxExecutionPct: 79.3,
      depensesSalairesPecules: 7100000000,
      depensesCantinesAlimentation: 1600000000,
      depensesInfrastructuresZeroPaillote: 1800000000,
      depensesManuelsKitsFilles: 900000000,
      nombreEtablissements: 890,
      elevesBeneficiaires: 275000
    },
    {
      id: 'DREN-DIFFA',
      region: 'Diffa',
      dotationTotaleFcfa: 8750000000,
      tauxExecutionPct: 83.7,
      depensesSalairesPecules: 5100000000,
      depensesCantinesAlimentation: 1550000000,
      depensesInfrastructuresZeroPaillote: 1400000000,
      depensesManuelsKitsFilles: 700000000,
      nombreEtablissements: 540,
      elevesBeneficiaires: 165000
    },
    {
      id: 'DREN-AGADEZ',
      region: 'Agadez',
      dotationTotaleFcfa: 8120000000,
      tauxExecutionPct: 76.8,
      depensesSalairesPecules: 5050000000,
      depensesCantinesAlimentation: 1200000000,
      depensesInfrastructuresZeroPaillote: 1220000000,
      depensesManuelsKitsFilles: 650000000,
      nombreEtablissements: 480,
      elevesBeneficiaires: 140000
    }
  ], []);

  // Besoins d'établissements ouverts au parrainage par la Diaspora
  const [diasporaNeeds, setDiasporaNeeds] = useState<DiasporaProjectNeed[]>([
    {
      id: 'PARR-2026-001',
      codeEtablissement: 'ECO-MAR-082',
      nomEtablissement: 'École Primaire Dan Issa 2',
      region: 'Maradi',
      departement: 'Madarounfa',
      commune: 'Dan Issa',
      typeBesoin: 'ZERO_PAILLOTE',
      titre: 'Remplacement de 4 classes sous paillote en matériaux durables',
      description: 'Construction de 4 salles de classe bioclimatiques en briques de terre comprimée stabilisées (BTS) avec toiture isolée et latrines écologiques.',
      montantRequisFcfa: 24000000,
      montantCollecteFcfa: 18500000,
      nombreContributeurs: 47,
      urgence: 'CRITIQUE',
      impactPrevu: '220 élèves protégés contre les intempéries et la chaleur extrême'
    },
    {
      id: 'PARR-2026-002',
      codeEtablissement: 'CEG-TIL-114',
      nomEtablissement: 'Collège d’Enseignement Général de Filingué',
      region: 'Tillabéri',
      departement: 'Filingué',
      commune: 'Filingué',
      typeBesoin: 'FORAGE_SOLAIRE',
      titre: 'Forage d’eau potable solaire avec borne-fontaine et abreuvage',
      description: 'Pompage photovoltaïque autonome à 65m de profondeur avec château d’eau de 10 m³, approvisionnant l’école et le quartier riverain.',
      montantRequisFcfa: 8500000,
      montantCollecteFcfa: 8500000,
      nombreContributeurs: 32,
      urgence: 'HAUTE',
      impactPrevu: '740 collégiens et 1 200 villageois alimentés en eau potable'
    },
    {
      id: 'PARR-2026-003',
      codeEtablissement: 'LYC-ZIN-029',
      nomEtablissement: 'Lycée Communal de Mirriah',
      region: 'Zinder',
      departement: 'Mirriah',
      commune: 'Mirriah',
      typeBesoin: 'SALLE_INFORMATIQUE',
      titre: 'Laboratoire numérique solaire & 20 tablettes pédagogiques',
      description: 'Kit de 20 tablettes éducatives robustes INDAP, serveur local déconnecté Kiwix/Wikipédia et 4 panneaux solaires avec batteries lithium.',
      montantRequisFcfa: 7200000,
      montantCollecteFcfa: 5400000,
      nombreContributeurs: 19,
      urgence: 'NORMALE',
      impactPrevu: '850 lycéens formés aux compétences numériques et codage'
    },
    {
      id: 'PARR-2026-004',
      codeEtablissement: 'CEG-DIF-018',
      nomEtablissement: 'CEG Franco-Arabe de Mainé-Soroa',
      region: 'Diffa',
      departement: 'Mainé-Soroa',
      commune: 'Mainé-Soroa',
      typeBesoin: 'BOURSE_FILLES',
      titre: 'Bourses de rétention & kits de dignité pour 50 jeunes filles rurales',
      description: 'Prise en charge intégrale des fournitures, trousseau d’hygiène menstruelle, vélo tout-terrain et allocation mensuelle pour le maintien scolaire.',
      montantRequisFcfa: 6000000,
      montantCollecteFcfa: 4900000,
      nombreContributeurs: 28,
      urgence: 'CRITIQUE',
      impactPrevu: '50 collégiennes maintenues jusqu’au BEPC sans décrochage'
    },
    {
      id: 'PARR-2026-005',
      codeEtablissement: 'ECO-TAH-077',
      nomEtablissement: 'École Primaire Nomade de Kao',
      region: 'Tahoua',
      departement: 'Tchintabaraden',
      commune: 'Kao',
      typeBesoin: 'CANTINE_COMMUNAUTAIRE',
      titre: 'Alimentation scolaire locale (Farines enrichies & vivres de mil)',
      description: 'Dotation en vivres nutritifs pour garantir 2 repas chauds équilibrés par jour pendant l’année scolaire aux enfants des éleveurs nomades.',
      montantRequisFcfa: 5500000,
      montantCollecteFcfa: 3800000,
      nombreContributeurs: 15,
      urgence: 'HAUTE',
      impactPrevu: '180 élèves nomades nourris quotidiennement (taux de présence 98%)'
    },
    {
      id: 'PARR-2026-006',
      codeEtablissement: 'LYC-AGA-005',
      nomEtablissement: 'Lycée Professionnel d’Agadez (Aïr)',
      region: 'Agadez',
      departement: 'Tchirozérine',
      commune: 'Agadez',
      typeBesoin: 'SALLE_INFORMATIQUE',
      titre: 'Atelier didactique de maintenance solaire et génie mécanique',
      description: 'Équipement d’un atelier professionnel avec bancs de test photovoltaïque, outillage et imprimante 3D pour les filières techniques de l’Aïr.',
      montantRequisFcfa: 12000000,
      montantCollecteFcfa: 11200000,
      nombreContributeurs: 24,
      urgence: 'NORMALE',
      impactPrevu: '310 apprentis certifiés avec insertion professionnelle immédiate'
    }
  ]);

  // Contributions récentes de la Diaspora (France, Côte d'Ivoire, USA, Sénégal, etc.)
  const recentDonations: DiasporaDonation[] = useMemo(() => [
    {
      id: 'DON-2026-881',
      date: '2026-10-28',
      donateurAnonyme: 'Ressortissant Maradi (Association Amitié Paris-Niger)',
      paysResidence: 'France',
      etablissementCible: 'École Primaire Dan Issa 2',
      region: 'Maradi',
      montantFcfa: 1500000,
      deviseOrigine: 'EUR',
      montantDeviseOrigine: 2286,
      statut: 'VALIDE_WORM',
      recuHashSha256: '9d4f1a8e2b7c6d5e0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f'
    },
    {
      id: 'DON-2026-882',
      date: '2026-10-26',
      donateurAnonyme: 'Cadre Diaspora Abidjan (Réseau Alumni ENS Zinder)',
      paysResidence: 'Côte d’Ivoire',
      etablissementCible: 'Lycée Communal de Mirriah',
      region: 'Zinder',
      montantFcfa: 650000,
      deviseOrigine: 'FCFA',
      montantDeviseOrigine: 650000,
      statut: 'VALIDE_WORM',
      recuHashSha256: '3c8e5f1a2b9d0e7f4a6b8c1d3e5f7a9b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e1f'
    },
    {
      id: 'DON-2026-883',
      date: '2026-10-24',
      donateurAnonyme: 'Ingénieur Télécoms (Niger Diaspora USA - Maryland)',
      paysResidence: 'États-Unis',
      etablissementCible: 'Collège d’Enseignement Général de Filingué',
      region: 'Tillabéri',
      montantFcfa: 2000000,
      deviseOrigine: 'USD',
      montantDeviseOrigine: 3305,
      statut: 'VALIDE_WORM',
      recuHashSha256: '7a1b3c5d9e2f4a6b8c0d1e3f5a7b9c1d3e5f7a9b0c2d4e6f8a0b2c4d6e8f0a1b'
    },
    {
      id: 'DON-2026-884',
      date: '2026-10-22',
      donateurAnonyme: 'Collectif Femmes Nigériennes à Dakar',
      paysResidence: 'Sénégal',
      etablissementCible: 'CEG Franco-Arabe de Mainé-Soroa',
      region: 'Diffa',
      montantFcfa: 800000,
      deviseOrigine: 'FCFA',
      montantDeviseOrigine: 800000,
      statut: 'VALIDE_WORM',
      recuHashSha256: '5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1c3d5e7f'
    }
  ], []);

  // Simulateur de don interactif
  const [simulatorAmountFcfa, setSimulatorAmountFcfa] = useState<number>(100000);
  const [simulatorCurrency, setSimulatorCurrency] = useState<'FCFA' | 'EUR' | 'USD'>('FCFA');
  const [simulatorDonorName, setSimulatorDonorName] = useState('Nigérien de la Diaspora');
  const [simulatorDonorEmail, setSimulatorDonorEmail] = useState('diaspora@niger-solidarite.org');
  const [simulatorDonorCountry, setSimulatorDonorCountry] = useState('France');
  const [selectedTargetProject, setSelectedTargetProject] = useState<string>('PARR-2026-001');

  // Conversion instantanée
  const conversionRate = simulatorCurrency === 'EUR' ? 655.957 : simulatorCurrency === 'USD' ? 605.0 : 1;
  const equivalentFcfa = simulatorCurrency === 'FCFA' ? simulatorAmountFcfa : Math.round(simulatorAmountFcfa * conversionRate);

  // Filtrage des besoins
  const filteredNeeds = useMemo(() => {
    return diasporaNeeds.filter(need => {
      const matchRegion = selectedRegion === 'TOUTES' || need.region.toLowerCase() === selectedRegion.toLowerCase();
      const matchSearch = searchQuery === '' || 
        need.nomEtablissement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        need.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        need.commune.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchSearch;
    });
  }, [diasporaNeeds, selectedRegion, searchQuery]);

  // Données de répartition par région pour les graphiques
  const chartDataBudgets = useMemo(() => {
    return budgetAllocations.map(b => ({
      name: b.region,
      dotationMds: +(b.dotationTotaleFcfa / 1000000000).toFixed(2),
      tauxPct: b.tauxExecutionPct
    }));
  }, [budgetAllocations]);

  // Téléchargement d'un reçu fiscal certifié WORM pour donateur diaspora
  const handleDownloadTaxReceipt = async (donation: DiasporaDonation) => {
    setIsExporting(true);
    try {
      await MinisterialPdfSecurityService.generateSecurePdf({
        titre: `REÇU DE MÉCÉNAT ÉDUCATIF & DÉDUCTION FISCALE`,
        referenceActe: `REC-DIASPORA-${donation.id}`,
        signataireNom: `${currentUser.prenom} ${currentUser.nom}`,
        signataireTitre: currentUser.roleLibelle || 'Direction des Affaires Financières',
        dateEmission: donation.date,
        classificationNiveau: 'PUBLIC',
        entiteEmettrice: 'Ministère de l\'Éducation Nationale - Compte Éduc-Diaspora',
        resumeContenu: `Attestation officielle de mécénat patriotique émise pour ${donation.donateurAnonyme} (${donation.paysResidence}). Montant : ${donation.montantFcfa.toLocaleString('fr-FR')} FCFA au profit de l'établissement ${donation.etablissementCible} (${donation.region}). Allocation directe sans intermédiaire sous contrôle inaltérable WORM.`,
        empreinteSha256: donation.recuHashSha256,
        donneesTableau: {
          colonnes: ['Poste d’Affectation', 'Pourcentage', 'Garantie de Traçabilité'],
          lignes: [
            ['Travaux / Fournitures Directes', '95.0%', 'Factures certifiées par le COGES & l’Inspection'],
            ['Contrôle Technique & Réception DIES', '5.0%', 'Procès-verbal géoréférencé avec photos'],
            ['Frais Administratifs / Intermédiation', '0.0%', 'Prise en charge intégrale par le budget de l’État']
          ]
        }
      });
      setToastMessage('Reçu fiscal officiel généré avec succès avec QR code et scellé cryptographique.');
    } catch (e) {
      console.error(e);
      setToastMessage('Erreur lors de la génération du reçu fiscal.');
    } finally {
      setIsExporting(false);
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  // Traitement d'un nouveau don virtuel
  const handleConfirmSimulatorDonation = () => {
    const target = diasporaNeeds.find(n => n.id === selectedTargetProject);
    if (!target) return;

    const newDonation: DiasporaDonation = {
      id: `DON-2026-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      donateurAnonyme: `${simulatorDonorName} (${simulatorDonorCountry})`,
      paysResidence: simulatorDonorCountry,
      etablissementCible: target.nomEtablissement,
      region: target.region,
      montantFcfa: equivalentFcfa,
      deviseOrigine: simulatorCurrency,
      montantDeviseOrigine: simulatorAmountFcfa,
      statut: 'VALIDE_WORM',
      recuHashSha256: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    };

    // Mise à jour du besoin
    setDiasporaNeeds(prev => prev.map(item => {
      if (item.id === target.id) {
        return {
          ...item,
          montantCollecteFcfa: Math.min(item.montantRequisFcfa, item.montantCollecteFcfa + equivalentFcfa),
          nombreContributeurs: item.nombreContributeurs + 1
        };
      }
      return item;
    }));

    handleDownloadTaxReceipt(newDonation);
  };

  return (
    <div className="space-y-6">
      {/* Toast de confirmation */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-emerald-500 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      {onNavigateToModule && (
        <ModuleInterconnectionBar
          currentModuleId="TRANSPARENCE_PUBLIQUE"
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* En-tête Républicain du Module */}
      <div 
        className="rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0d8738 100%)'
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <Globe className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
              SOUVERAINETÉ & ENGAGEMENT PATRIOTIQUE DE LA DIASPORA
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Transparence Budgétaire & Guichet Diaspora
            </h1>
            <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
              Consultez en libre accès les dotations scolaires de l’État pour chaque région et permettez aux Nigériens de l’extérieur de parrainer directement des écoles avec traçabilité inaltérable WORM, photos géolocalisées et reçus fiscaux officiels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('PARRAINAGE_SIMULATEUR')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg transition-transform active:scale-95"
            >
              <Heart className="w-4 h-4 fill-slate-950" />
              <span>Parrainer une École</span>
            </button>
            <button
              onClick={() => setActiveTab('OPEN_DATA_REPERTOIRE')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Télécharger Open Data</span>
            </button>
          </div>
        </div>

        {/* 4 Chiffres Clés en Bandeau */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div>
            <div className="text-xs text-slate-400 font-medium">Dotation Éducative Totale 2026</div>
            <div className="text-xl md:text-2xl font-black text-white mt-1">113.3 Mds FCFA</div>
            <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">Loi de Finances (LOLF)</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Établissements Bénéficiaires</div>
            <div className="text-xl md:text-2xl font-black text-amber-400 mt-1">7 660 Écoles</div>
            <div className="text-[11px] text-slate-300 font-medium mt-0.5">8 DRENs interconnectées</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Fonds Diaspora Collectés</div>
            <div className="text-xl md:text-2xl font-black text-emerald-400 mt-1">45.3 M FCFA</div>
            <div className="text-[11px] text-emerald-300 font-medium mt-0.5">141 Donateurs vérifiés</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Audits & Intégrité WORM</div>
            <div className="text-xl md:text-2xl font-black text-cyan-400 mt-1">100.0%</div>
            <div className="text-[11px] text-cyan-300 font-medium mt-0.5">SHA-256 sans intermédiaire</div>
          </div>
        </div>
      </div>

      {/* Onglets de Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 ">
        <button
          onClick={() => setActiveTab('GUICHET_DIASPORA')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'GUICHET_DIASPORA'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Guichet Diaspora & Parrainage</span>
          <span className="px-1.5 py-0.5 rounded-full text-xs bg-amber-400 text-slate-900 font-black">
            {diasporaNeeds.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PARRAINAGE_SIMULATEUR')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'PARRAINAGE_SIMULATEUR'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Simulateur & Reçu Fiscal</span>
        </button>

        <button
          onClick={() => setActiveTab('BUDGET_OPEN')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'BUDGET_OPEN'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Dotations & Budgets Régionaux (LOLF)</span>
        </button>

        <button
          onClick={() => setActiveTab('OPEN_DATA_REPERTOIRE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
            activeTab === 'OPEN_DATA_REPERTOIRE'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Répertoire Open Data & API Publique</span>
        </button>
      </div>

      {/* CONTENU ONGLET 1 : GUICHET DIASPORA & PARRAINAGE */}
      {activeTab === 'GUICHET_DIASPORA' && (
        <div className="space-y-6">
          {/* Filtres & Recherche */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between shadow-xs">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Rechercher par école, commune ou type de besoin..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500">Région :</span>
              <select
                value={selectedRegion}
                onChange={e => setSelectedRegion(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                <option value="TOUTES">Toutes les 8 Régions</option>
                <option value="Agadez">Agadez</option>
                <option value="Diffa">Diffa</option>
                <option value="Dosso">Dosso</option>
                <option value="Maradi">Maradi</option>
                <option value="Niamey">Niamey</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Zinder">Zinder</option>
              </select>
            </div>
          </div>

          {/* Grille des Projets d'Écoles en Attente de Parrainage */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNeeds.map(need => {
              const avancementPct = Math.round((need.montantCollecteFcfa / need.montantRequisFcfa) * 100);
              const isFinanced = avancementPct >= 100;

              return (
                <div
                  key={need.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        need.typeBesoin === 'ZERO_PAILLOTE' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                        need.typeBesoin === 'FORAGE_SOLAIRE' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                        need.typeBesoin === 'BOURSE_FILLES' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {need.typeBesoin.replace('_', ' ')}
                      </span>

                      <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        {need.region}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white text-base leading-snug">
                        {need.nomEtablissement}
                      </h3>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Dép. {need.departement} • Commune de {need.commune}
                      </div>
                    </div>

                    <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                      {need.titre}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {need.description}
                    </p>

                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1.5 border border-slate-100 dark:border-slate-800">
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Impact concret mesurable :</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                        {need.impactPrevu}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-slate-100 dark:border-slate-800 mt-3 space-y-3">
                    <div className="pt-3">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span className="text-slate-600 dark:text-slate-400">Collecté : {need.montantCollecteFcfa.toLocaleString('fr-FR')} FCFA</span>
                        <span className="text-amber-600 dark:text-amber-400">{avancementPct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                          style={{ width: `${Math.min(100, avancementPct)}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 flex justify-between">
                        <span>Objectif : {need.montantRequisFcfa.toLocaleString('fr-FR')} FCFA</span>
                        <span>{need.nombreContributeurs} donateurs</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedTargetProject(need.id);
                        setActiveTab('PARRAINAGE_SIMULATEUR');
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-amber-600 dark:bg-slate-800 dark:hover:bg-amber-600 text-white font-bold text-xs transition-colors shadow-xs"
                    >
                      <Heart className="w-3.5 h-3.5 text-rose-400" />
                      <span>{isFinanced ? 'Soutenir une extension' : 'Co-financer ce projet'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Registre des Dons Récents de la Diaspora avec Horodatage WORM */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  Journal Inaltérable des Contributions Diaspora (WORM)
                </h3>
                <p className="text-xs text-slate-500">
                  Chaque versement est signé cryptographiquement SHA-256 et viré sur le compte séquestre de l’école au Trésor Public.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <GlobalTableExportButton
                  variant="compact"
                  filename={`SIGEA_CONTRIBUTIONS_DIASPORA_${new Date().toISOString().split('T')[0]}`}
                  title="Registre Inaltérable des Contributions Diaspora - Éduc-Niger"
                  subtitle="Extraction Officielle WORM pour Rapports Administratifs & Fiscaux"
                />
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300">
                  100% Sans Frais
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Réf / Date</th>
                    <th className="py-2.5 px-3">Donateur Patriotique</th>
                    <th className="py-2.5 px-3">Pays Résidence</th>
                    <th className="py-2.5 px-3">Établissement Cible</th>
                    <th className="py-2.5 px-3">Montant FCFA</th>
                    <th className="py-2.5 px-3">Empreinte SHA-256</th>
                    <th className="py-2.5 px-3 text-right">Reçu Légal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentDonations.map(don => (
                    <tr key={don.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-300">
                        {don.id}<br />
                        <span className="text-[10px] text-slate-400 font-normal">{don.date}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                        {don.donateurAnonyme}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-600 dark:text-slate-400">
                        {don.paysResidence}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{don.etablissementCible}</div>
                        <div className="text-[10px] text-slate-500">Région de {don.region}</div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {don.montantFcfa.toLocaleString('fr-FR')} FCFA<br />
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({don.montantDeviseOrigine.toLocaleString('fr-FR')} {don.deviseOrigine})
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[9px] text-slate-400 max-w-[140px] truncate" title={don.recuHashSha256}>
                        {don.recuHashSha256.substring(0, 16)}...
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleDownloadTaxReceipt(don)}
                          disabled={isExporting}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] border border-emerald-300 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Reçu PDF</span>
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

      {/* CONTENU ONGLET 2 : SIMULATEUR DE DON & ATTESTATION FISCALE */}
      {activeTab === 'PARRAINAGE_SIMULATEUR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Simulateur de Parrainage & Reçu Fiscal de Mécénat
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Choisissez votre projet cible au pays, votre devise de résidence et générez immédiatement votre certificat officiel de déduction fiscale.
              </p>
            </div>

            {/* Choix du projet cible */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                1. Sélectionner l'établissement ou le projet cible :
              </label>
              <select
                value={selectedTargetProject}
                onChange={e => setSelectedTargetProject(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {diasporaNeeds.map(need => (
                  <option key={need.id} value={need.id}>
                    [{need.region}] {need.nomEtablissement} — {need.titre}
                  </option>
                ))}
              </select>
            </div>

            {/* Montant et Devise */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                  2. Montant de votre contribution :
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={simulatorAmountFcfa}
                    onChange={e => setSimulatorAmountFcfa(Math.max(1, Number(e.target.value)))}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-black text-slate-900 dark:text-white focus:outline-none"
                  />
                  <div className="flex gap-1">
                    {(['FCFA', 'EUR', 'USD'] as const).map(cur => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setSimulatorCurrency(cur)}
                        className={`px-3 py-3 rounded-xl font-bold text-xs transition-all ${
                          simulatorCurrency === cur
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {cur}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                  Pays de Résidence :
                </label>
                <select
                  value={simulatorDonorCountry}
                  onChange={e => setSimulatorDonorCountry(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
                >
                  <option value="France">France</option>
                  <option value="Côte d’Ivoire">Côte d’Ivoire</option>
                  <option value="États-Unis">États-Unis</option>
                  <option value="Sénégal">Sénégal</option>
                  <option value="Canada">Canada</option>
                  <option value="Arabie Saoudite">Arabie Saoudite</option>
                  <option value="Belgique">Belgique</option>
                  <option value="Nigéria">Nigéria</option>
                  <option value="Autre Pays">Autre Pays</option>
                </select>
              </div>
            </div>

            {/* Identité du donateur */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Nom ou Collectif (Optionnel) :</label>
                <input
                  type="text"
                  value={simulatorDonorName}
                  onChange={e => setSimulatorDonorName(e.target.value)}
                  placeholder="Ex: Association des Nigériens de Lyon"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email pour le Reçu :</label>
                <input
                  type="email"
                  value={simulatorDonorEmail}
                  onChange={e => setSimulatorDonorEmail(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>

            {/* Bouton de confirmation */}
            <div className="pt-2">
              <button
                onClick={handleConfirmSimulatorDonation}
                disabled={isExporting}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-98"
              >
                <FileText className="w-4 h-4 text-emerald-200" />
                <span>Confirmer le Parrainage & Télécharger le Reçu PDF</span>
              </button>
            </div>
          </div>

          {/* Synthèse de l'Impact & Équivalence */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-gradient-to-br from-amber-500/10 via-emerald-500/10 to-transparent p-6 rounded-2xl border border-amber-300/40 dark:border-amber-700/40 space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Impact Pédagogique Immédiat
                </h3>
              </div>

              <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-amber-200 dark:border-slate-700 space-y-2">
                <div className="text-xs text-slate-500">Montant Net Réceptionné :</div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {equivalentFcfa.toLocaleString('fr-FR')} FCFA
                </div>
                <div className="text-xs text-slate-400">
                  Équivalent à {simulatorAmountFcfa.toLocaleString('fr-FR')} {simulatorCurrency}
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Finance <strong>{Math.max(1, Math.floor(equivalentFcfa / 5000))} kits scolaires complets</strong> pour les enfants vulnérables.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Permet <strong>{Math.max(1, Math.floor(equivalentFcfa / 250))} repas chauds</strong> en cantine scolaire (menu 750 Kcal).
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Sécurisé par le <strong>Trésor Public de la République du Niger</strong> avec contrôle COGES.
                  </span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-slate-800/80 rounded-xl border border-amber-200 dark:border-amber-900/40 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                ⚖️ <strong>Déductibilité Fiscale</strong> : Selon votre pays de résidence, cette quittance officielle permet de justifier un don humanitaire d'intérêt général auprès des services fiscaux (66% en France, 501(c)(3) équivalent).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3 : DOTATIONS & BUDGETS RÉGIONAUX (LOLF) */}
      {activeTab === 'BUDGET_OPEN' && (
        <div className="space-y-6">
          {/* Graphique de Répartition Budgétaire */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Dotations Budgétaires de l'État par Région (Milliards FCFA)
                </h3>
                <p className="text-xs text-slate-500">
                  Loi de Finances LOLF 2026 - Taux moyen d'exécution nationale : 79.2%
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Total : 113.3 Mds FCFA
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartDataBudgets} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit=" Mds" />
                  <Tooltip 
                    formatter={(val: any) => [`${val} Mds FCFA`, 'Dotation']}
                    contentStyle={{ borderRadius: 12, backgroundColor: isDarkMode ? '#0f172a' : '#ffffff', borderColor: '#cbd5e1' }}
                  />
                  <Bar dataKey="dotationMds" fill="#c25e20" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tableau Détaillé par DREN */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Décomposition des Crédits par Ligne de Dépense (8 DRENs)
                </h3>
                <p className="text-xs text-slate-500">
                  Loi de Finances LOLF 2026 · Crédits de paiement consolidés
                </p>
              </div>

              <GlobalTableExportButton
                variant="compact"
                filename={`SIGEA_DOTATIONS_BUDGETAIRES_LOLF_${new Date().toISOString().split('T')[0]}`}
                title="Décomposition des Dotations Budgétaires Éducatives par Région (LOLF 2026)"
                subtitle="Ministère de l'Éducation Nationale · Rapport Financier Territorial"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Région / DREN</th>
                    <th className="py-2.5 px-3">Dotation Globale</th>
                    <th className="py-2.5 px-3">Salaires / Pécules</th>
                    <th className="py-2.5 px-3">Cantines / Vivres</th>
                    <th className="py-2.5 px-3">Zéro Paillote</th>
                    <th className="py-2.5 px-3">Établissements</th>
                    <th className="py-2.5 px-3">Taux Exécution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {budgetAllocations.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                        {item.region}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {(item.dotationTotaleFcfa / 1000000000).toFixed(2)} Mds
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400">
                        {(item.depensesSalairesPecules / 1000000000).toFixed(2)} Mds
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400">
                        {(item.depensesCantinesAlimentation / 1000000000).toFixed(2)} Mds
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400">
                        {(item.depensesInfrastructuresZeroPaillote / 1000000000).toFixed(2)} Mds
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        {item.nombreEtablissements.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                          {item.tauxExecutionPct}%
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

      {/* CONTENU ONGLET 4 : OPEN DATA & REPERTOIRE API */}
      {activeTab === 'OPEN_DATA_REPERTOIRE' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-emerald-600" />
              Répertoire National des Données Ouvertes de l'Éducation
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Conformément à la directive UEMOA sur la transparence des finances publiques et aux standards d'Open Data de la République du Niger.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-sm text-slate-900 dark:text-white">
                  Jeu de Données : Dotations DREN & LOLF 2026
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800">
                  JSON / CSV
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Ensemble des dotations budgétaires validées par l'Assemblée Nationale ventilées par inspection, département et commune.
              </p>
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(budgetAllocations, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `sigea_open_data_budgets_${new Date().toISOString().split('T')[0]}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger le Fichier JSON</span>
              </button>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-sm text-slate-900 dark:text-white">
                  Jeu de Données : Projets Diaspora & Zéro Paillote
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
                  JSON / WORM
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Liste exhaustive des besoins d'infrastructures prioritaires et historique des co-financements de la diaspora certifiés.
              </p>
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(diasporaNeeds, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `sigea_open_data_diaspora_needs_${new Date().toISOString().split('T')[0]}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger le Fichier JSON</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
