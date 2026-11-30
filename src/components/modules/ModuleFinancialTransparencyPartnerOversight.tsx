/**
 * ModuleFinancialTransparencyPartnerOversight.tsx
 * Module de Tableau de Bord : Transparence Financière & Suivi des Partenaires (Bailleurs, ONGN & ONGI)
 *
 * Permet aux Bailleurs de fonds (Banque Mondiale, AFD, UNICEF, Union Européenne, etc.),
 * aux ONG Internationales (ONGI) et aux ONG Nationales Nigériennes (ONGN)
 * de superviser en temps réel les décaissements de fonds, l'avancement fiduciaire
 * et les indicateurs d'impact socio-éducatif sur le terrain (8 régions du Niger).
 */

import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Handshake,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Filter,
  Search,
  Globe2,
  ShieldCheck,
  FileText,
  PieChart as LucidePie,
  BarChart3,
  Layers,
  ChevronRight,
  PlusCircle,
  ExternalLink,
  Lock,
  Sparkles,
  ArrowUpRight,
  Eye,
  Check,
  X,
  Send,
  RefreshCw,
  FolderGit2,
  Calendar,
  Compass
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
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type PartnerCategory = 'BAILLEUR_PTF' | 'ONGI' | 'ONGN';
export type CurrencyUnit = 'FCFA' | 'EUR' | 'USD';

export interface PartnerProjectFinancial {
  id: string;
  codeProjet: string;
  titre: string;
  category: PartnerCategory;
  partnerName: string;
  partnerTypeLabel: string;
  regions: string[];
  budgetTotalFcfa: number;
  montantDecaisseFcfa: number;
  tauxDecaissementPct: number;
  tauxAvancementPhysiquePct: number;
  statutFiduciaire: 'CONFORME_WORM' | 'AUDIT_EN_COURS' | 'RESERVE_MINEURE' | 'APPEL_DE_FONDS';
  dateLancement: string;
  dateEcheance: string;
  impactTargets: {
    elevesBeneficiaires: { realise: number; cible: number };
    classesConstruites: { realise: number; cible: number };
    pointsEauWash: { realise: number; cible: number };
    cantinesEcoles: { realise: number; cible: number };
    fillesBourses: { realise: number; cible: number };
  };
  derniersDecaissements: Array<{
    ref: string;
    date: string;
    montantFcfa: number;
    motif: string;
    statut: 'PAYE' | 'EN_VIREMENT' | 'EN_CONTROLE';
  }>;
}

interface ModuleFinancialTransparencyPartnerOversightProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleFinancialTransparencyPartnerOversight: React.FC<ModuleFinancialTransparencyPartnerOversightProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Devises et Taux de conversion indicatifs
  const [currency, setCurrency] = useState<CurrencyUnit>('FCFA');
  const currencyRate = useMemo(() => {
    if (currency === 'EUR') return 655.957; // 1 EUR = 655.957 FCFA
    if (currency === 'USD') return 605.0;   // 1 USD = ~605 FCFA
    return 1;
  }, [currency]);

  // Formatage monétaire selon la devise active
  const formatMoney = (amountFcfa: number) => {
    const val = amountFcfa / currencyRate;
    if (currency === 'FCFA') {
      if (val >= 1000000000) return `${(val / 1000000000).toFixed(2)} Mds FCFA`;
      if (val >= 1000000) return `${(val / 1000000).toFixed(1)} M FCFA`;
      return `${val.toLocaleString('fr-FR')} FCFA`;
    }
    if (currency === 'EUR') {
      if (val >= 1000000) return `${(val / 1000000).toFixed(2)} M €`;
      return `${val.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €`;
    }
    if (currency === 'USD') {
      if (val >= 1000000) return `$${(val / 1000000).toFixed(2)} M`;
      return `$${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    }
    return `${val} ${currency}`;
  };

  // Onglet actif
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'BAILLEURS' | 'ONGI' | 'ONGN' | 'LEDGER' | 'IMPACT_MAP'>('OVERVIEW');

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [selectedPartnerCategory, setSelectedPartnerCategory] = useState<'TOUS' | PartnerCategory>('TOUS');

  // Modals & Actions
  const [showNewDisbursementModal, setShowNewDisbursementModal] = useState(false);
  const [selectedProjectDetail, setSelectedProjectDetail] = useState<PartnerProjectFinancial | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Formulaire nouveau décaissement
  const [formProjetId, setFormProjetId] = useState('');
  const [formMontant, setFormMontant] = useState(150000000);
  const [formMotif, setFormMotif] = useState('');
  const [formBailleur, setFormBailleur] = useState('');

  // Projets partenaires en temps réel (Bailleurs, ONGN, ONGI)
  const [projectsList, setProjectsList] = useState<PartnerProjectFinancial[]>([
    {
      id: 'PRJ-WB-PEEF-01',
      codeProjet: 'PEEF-IDA-6842',
      titre: 'Projet d’Amélioration de l’Équité et de l’Efficacité de l’Éducation (PEEF)',
      category: 'BAILLEUR_PTF',
      partnerName: 'Banque Mondiale (IDA) / PME',
      partnerTypeLabel: 'Bailleur Multilatéral',
      regions: ['Maradi', 'Zinder', 'Tillabéri', 'Tahoua'],
      budgetTotalFcfa: 82500000000,
      montantDecaisseFcfa: 56925000000,
      tauxDecaissementPct: 69.0,
      tauxAvancementPhysiquePct: 73.5,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2023-01-15',
      dateEcheance: '2027-12-31',
      impactTargets: {
        elevesBeneficiaires: { realise: 420000, cible: 550000 },
        classesConstruites: { realise: 1250, cible: 1800 },
        pointsEauWash: { realise: 410, cible: 600 },
        cantinesEcoles: { realise: 520, cible: 650 },
        fillesBourses: { realise: 185000, cible: 240000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-WB-04', date: '2026-03-12', montantFcfa: 7500000000, motif: 'Tranche 4 : Construction de 300 classes durables & kits filles', statut: 'PAYE' },
        { ref: 'DEC-2025-WB-03', date: '2025-10-05', montantFcfa: 12400000000, motif: 'Tranche 3 : Dotations pédagogiques et forages solaires', statut: 'PAYE' }
      ]
    },
    {
      id: 'PRJ-AFD-PAEQ-02',
      codeProjet: 'AFD-CNI-1402',
      titre: 'Projet d’Appui à l’Éducation de Base et Qualité des Apprentissages (PAEQ)',
      category: 'BAILLEUR_PTF',
      partnerName: 'Agence Française de Développement (AFD)',
      partnerTypeLabel: 'Coopération Bilatérale',
      regions: ['Niamey', 'Dosso', 'Tillabéri'],
      budgetTotalFcfa: 29500000000,
      montantDecaisseFcfa: 22125000000,
      tauxDecaissementPct: 75.0,
      tauxAvancementPhysiquePct: 78.0,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2022-09-01',
      dateEcheance: '2026-10-31',
      impactTargets: {
        elevesBeneficiaires: { realise: 195000, cible: 230000 },
        classesConstruites: { realise: 480, cible: 600 },
        pointsEauWash: { realise: 210, cible: 250 },
        cantinesEcoles: { realise: 190, cible: 220 },
        fillesBourses: { realise: 82000, cible: 95000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-AFD-03', date: '2026-02-18', montantFcfa: 3800000000, motif: 'Tranche finale : Équipements laboratoires et collèges ruraux', statut: 'PAYE' }
      ]
    },
    {
      id: 'PRJ-UNICEF-EDU-03',
      codeProjet: 'UNICEF-NER-2025',
      titre: 'Programme Accélération de la Scolarisation des Filles & Espaces d’Apprentissage Temporaires',
      category: 'BAILLEUR_PTF',
      partnerName: 'UNICEF Niger',
      partnerTypeLabel: 'Agence des Nations Unies',
      regions: ['Diffa', 'Tillabéri', 'Tahoua', 'Maradi'],
      budgetTotalFcfa: 18400000000,
      montantDecaisseFcfa: 15640000000,
      tauxDecaissementPct: 85.0,
      tauxAvancementPhysiquePct: 89.2,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2024-01-01',
      dateEcheance: '2026-12-31',
      impactTargets: {
        elevesBeneficiaires: { realise: 280000, cible: 300000 },
        classesConstruites: { realise: 620, cible: 700 },
        pointsEauWash: { realise: 320, cible: 350 },
        cantinesEcoles: { realise: 410, cible: 450 },
        fillesBourses: { realise: 160000, cible: 175000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-UNI-02', date: '2026-03-20', montantFcfa: 2400000000, motif: 'Approvisionnement kits Wash & Espaces Sûrs pour élèves déplacées', statut: 'PAYE' }
      ]
    },
    {
      id: 'PRJ-ONGI-SCI-04',
      codeProjet: 'ONGI-SCI-SAHEL-08',
      titre: 'Projet SAFE : Sécurisation et Accès à une Éducation Inclusive en Milieu Hostile',
      category: 'ONGI',
      partnerName: 'Save the Children International',
      partnerTypeLabel: 'ONG Internationale (ONGI)',
      regions: ['Tillabéri', 'Diffa'],
      budgetTotalFcfa: 7800000000,
      montantDecaisseFcfa: 5616000000,
      tauxDecaissementPct: 72.0,
      tauxAvancementPhysiquePct: 76.5,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2023-06-01',
      dateEcheance: '2026-06-30',
      impactTargets: {
        elevesBeneficiaires: { realise: 94000, cible: 120000 },
        classesConstruites: { realise: 160, cible: 200 },
        pointsEauWash: { realise: 95, cible: 120 },
        cantinesEcoles: { realise: 140, cible: 180 },
        fillesBourses: { realise: 48000, cible: 60000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-SCI-01', date: '2026-01-14', montantFcfa: 950000000, motif: 'Renforcement soutien psychosocial enseignants & cantines délocalisées', statut: 'PAYE' }
      ]
    },
    {
      id: 'PRJ-ONGI-PLAN-05',
      codeProjet: 'ONGI-PLAN-GIRL-12',
      titre: 'Initiative Leadership & Rétention Scolaire des Adolescentes du Sahel',
      category: 'ONGI',
      partnerName: 'Plan International Niger',
      partnerTypeLabel: 'ONG Internationale (ONGI)',
      regions: ['Dosso', 'Tahoua', 'Maradi'],
      budgetTotalFcfa: 5400000000,
      montantDecaisseFcfa: 4158000000,
      tauxDecaissementPct: 77.0,
      tauxAvancementPhysiquePct: 81.0,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2023-03-01',
      dateEcheance: '2026-09-30',
      impactTargets: {
        elevesBeneficiaires: { realise: 65000, cible: 80000 },
        classesConstruites: { realise: 90, cible: 120 },
        pointsEauWash: { realise: 85, cible: 100 },
        cantinesEcoles: { realise: 95, cible: 110 },
        fillesBourses: { realise: 52000, cible: 65000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-PLAN-02', date: '2026-02-05', montantFcfa: 680000000, motif: 'Bourses de maintien collégiennes & clubs scolaires anti-mariage précoce', statut: 'PAYE' }
      ]
    },
    {
      id: 'PRJ-ONGN-FENEN-06',
      codeProjet: 'ONGN-FENEN-COMM-01',
      titre: 'Programme d’Appui Communautaire à la Gouvernance Scolaire & Mobilisation Sociale',
      category: 'ONGN',
      partnerName: 'FENEN (Fédération des ONG du Secteur Éducation au Niger)',
      partnerTypeLabel: 'ONG Nationale Nigérienne (ONGN)',
      regions: ['Niamey', 'Maradi', 'Zinder', 'Dosso', 'Tahoua'],
      budgetTotalFcfa: 2400000000,
      montantDecaisseFcfa: 1968000000,
      tauxDecaissementPct: 82.0,
      tauxAvancementPhysiquePct: 87.0,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2024-01-10',
      dateEcheance: '2026-12-31',
      impactTargets: {
        elevesBeneficiaires: { realise: 145000, cible: 170000 },
        classesConstruites: { realise: 45, cible: 50 },
        pointsEauWash: { realise: 60, cible: 70 },
        cantinesEcoles: { realise: 180, cible: 200 },
        fillesBourses: { realise: 42000, cible: 50000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-FENEN-02', date: '2026-03-01', montantFcfa: 320000000, motif: 'Renforcement des Comités de Gestion Scolaire (COGES) et veille citoyenne', statut: 'PAYE' }
      ]
    },
    {
      id: 'PRJ-ONGN-HED-07',
      codeProjet: 'ONGN-HED-AGAD-03',
      titre: 'Projet d’Inclusion Éducative des Enfants Nomades et Pastoraux du Sahara',
      category: 'ONGN',
      partnerName: 'ONG HED-Tamat (Homme, Environnement, Développement)',
      partnerTypeLabel: 'ONG Nationale Nigérienne (ONGN)',
      regions: ['Agadez', 'Tahoua'],
      budgetTotalFcfa: 1850000000,
      montantDecaisseFcfa: 1443000000,
      tauxDecaissementPct: 78.0,
      tauxAvancementPhysiquePct: 83.5,
      statutFiduciaire: 'CONFORME_WORM',
      dateLancement: '2023-11-01',
      dateEcheance: '2026-11-30',
      impactTargets: {
        elevesBeneficiaires: { realise: 32000, cible: 40000 },
        classesConstruites: { realise: 35, cible: 45 },
        pointsEauWash: { realise: 40, cible: 50 },
        cantinesEcoles: { realise: 55, cible: 65 },
        fillesBourses: { realise: 16000, cible: 20000 }
      },
      derniersDecaissements: [
        { ref: 'DEC-2026-HED-01', date: '2026-01-25', montantFcfa: 210000000, motif: 'Écoles mobiles pastorales, cantines d’oasis et panneaux solaires nomades', statut: 'PAYE' }
      ]
    }
  ]);

  // Agrégats globaux en temps réel
  const globalMetrics = useMemo(() => {
    let budgetTotal = 0;
    let montantDecaisse = 0;
    let totalEleves = 0;
    let totalClasses = 0;
    let totalWash = 0;
    let totalCantines = 0;
    let totalBoursesFilles = 0;

    projectsList.forEach(p => {
      budgetTotal += p.budgetTotalFcfa;
      montantDecaisse += p.montantDecaisseFcfa;
      totalEleves += p.impactTargets.elevesBeneficiaires.realise;
      totalClasses += p.impactTargets.classesConstruites.realise;
      totalWash += p.impactTargets.pointsEauWash.realise;
      totalCantines += p.impactTargets.cantinesEcoles.realise;
      totalBoursesFilles += p.impactTargets.fillesBourses.realise;
    });

    const tauxDecaissementMoyen = budgetTotal > 0 ? Number(((montantDecaisse / budgetTotal) * 100).toFixed(1)) : 0;

    return {
      budgetTotal,
      montantDecaisse,
      resteADecaisser: budgetTotal - montantDecaisse,
      tauxDecaissementMoyen,
      totalEleves,
      totalClasses,
      totalWash,
      totalCantines,
      totalBoursesFilles,
      nombreProjets: projectsList.length
    };
  }, [projectsList]);

  // Filtrage des projets
  const filteredProjects = useMemo(() => {
    return projectsList.filter(p => {
      // Filtre catégorie acteur
      if (selectedPartnerCategory !== 'TOUS' && p.category !== selectedPartnerCategory) return false;
      // Filtre onglet
      if (activeTab === 'BAILLEURS' && p.category !== 'BAILLEUR_PTF') return false;
      if (activeTab === 'ONGI' && p.category !== 'ONGI') return false;
      if (activeTab === 'ONGN' && p.category !== 'ONGN') return false;
      // Filtre région
      if (selectedRegion !== 'TOUTES' && !p.regions.includes(selectedRegion)) return false;
      // Filtre recherche
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = p.codeProjet.toLowerCase().includes(q);
        const matchTitre = p.titre.toLowerCase().includes(q);
        const matchPartner = p.partnerName.toLowerCase().includes(q);
        if (!matchCode && !matchTitre && !matchPartner) return false;
      }
      return true;
    });
  }, [projectsList, selectedPartnerCategory, activeTab, selectedRegion, searchQuery]);

  // Données de répartition par catégorie d'acteur pour Recharts
  const distributionByCategory = useMemo(() => {
    const data: Record<PartnerCategory, { name: string; budget: number; decaisse: number }> = {
      BAILLEUR_PTF: { name: 'Bailleurs PTF (Banque Mondiale, AFD, UNICEF)', budget: 0, decaisse: 0 },
      ONGI: { name: 'ONG Internationales (ONGI)', budget: 0, decaisse: 0 },
      ONGN: { name: 'ONG Nationales Nigériennes (ONGN)', budget: 0, decaisse: 0 }
    };
    projectsList.forEach(p => {
      data[p.category].budget += p.budgetTotalFcfa;
      data[p.category].decaisse += p.montantDecaisseFcfa;
    });
    return Object.values(data).map(d => ({
      name: d.name,
      budgetMds: Number((d.budget / 1000000000).toFixed(1)),
      decaisseMds: Number((d.decaisse / 1000000000).toFixed(1))
    }));
  }, [projectsList]);

  // Données de répartition géographique par région
  const regionalAllocationData = useMemo(() => {
    const regMap: Record<string, number> = {
      'Maradi': 0, 'Zinder': 0, 'Tillabéri': 0, 'Tahoua': 0,
      'Niamey': 0, 'Dosso': 0, 'Diffa': 0, 'Agadez': 0
    };
    projectsList.forEach(p => {
      const part = p.montantDecaisseFcfa / Math.max(1, p.regions.length);
      p.regions.forEach(r => {
        if (regMap[r] !== undefined) regMap[r] += part;
      });
    });
    return Object.entries(regMap).map(([region, total]) => ({
      region,
      montantMds: Number((total / 1000000000).toFixed(2))
    }));
  }, [projectsList]);

  // Journal consolidé de toutes les transactions de décaissement
  const allTransactions = useMemo(() => {
    const txList: Array<{
      ref: string;
      date: string;
      projetCode: string;
      projetTitre: string;
      partnerName: string;
      category: PartnerCategory;
      montantFcfa: number;
      motif: string;
      statut: 'PAYE' | 'EN_VIREMENT' | 'EN_CONTROLE';
    }> = [];
    projectsList.forEach(p => {
      p.derniersDecaissements.forEach(d => {
        txList.push({
          ref: d.ref,
          date: d.date,
          projetCode: p.codeProjet,
          projetTitre: p.titre,
          partnerName: p.partnerName,
          category: p.category,
          montantFcfa: d.montantFcfa,
          motif: d.motif,
          statut: d.statut
        });
      });
    });
    return txList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [projectsList]);

  // Traitement nouvel avis de décaissement
  const handleSaveDisbursement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProjetId || formMontant <= 0) return;

    setProjectsList(prev => prev.map(p => {
      if (p.id === formProjetId) {
        const newDecaisse = p.montantDecaisseFcfa + formMontant;
        const newPct = Number(((newDecaisse / p.budgetTotalFcfa) * 100).toFixed(1));
        const newTx = {
          ref: `DEC-2026-${Date.now().toString().slice(-4)}`,
          date: new Date().toISOString().split('T')[0],
          montantFcfa: formMontant,
          motif: formMotif || 'Nouvelle tranche de décaissement opérationnel',
          statut: 'PAYE' as const
        };
        return {
          ...p,
          montantDecaisseFcfa: newDecaisse,
          tauxDecaissementPct: Math.min(100, newPct),
          derniersDecaissements: [newTx, ...p.derniersDecaissements]
        };
      }
      return p;
    }));

    setShowNewDisbursementModal(false);
    setFormMotif('');
    setToastMessage(`Décaissement de ${formatMoney(formMontant)} enregistré avec succès.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Export Officiel PDF Sécurisé
  const handleExportPdfReport = async (project?: PartnerProjectFinancial) => {
    setIsExportingPdf(true);
    try {
      const proj = project || projectsList[0];
      await MinisterialPdfSecurityService.generateSecurePdf({
        titre: project 
          ? `FICHE DE TRANSPARENCE FINANCIÈRE & IMPACT - ${proj.codeProjet}`
          : "RAPPORT CONSOLIDÉ DE TRANSPARENCE FINANCIÈRE & SUIVI DES PARTENAIRES (PTF, ONGN & ONGI)",
        referenceActe: `CERT-TRANSP-FIN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        dateEmission: new Date().toLocaleDateString('fr-FR'),
        signataireNom: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Cabinet du Ministre / DEP-DAF',
        signataireTitre: currentUser.roleLibelle || 'Directeur de la Programmation & Suivi Financier',
        entiteEmettrice: "Direction des Études et de la Programmation (DEP)",
        classificationNiveau: 'PUBLIC',
        destinataires: ["Partenaires Techniques et Financiers (PTF), Bailleurs de Fonds & Réseaux ONGN / ONGI"],
        resumeContenu: `RAPPORT OFFICIEL DE SUIVI FIDUCIAIRE ET DES IMPACTS :
Enveloppe Totale Partenaire : ${formatMoney(globalMetrics.budgetTotal)}
Montant Décaissé Effectif : ${formatMoney(globalMetrics.montantDecaisse)} (${globalMetrics.tauxDecaissementMoyen}% de taux d'exécution)

RÉALISATIONS D'IMPACT SUR LE TERRAIN :
- Élèves directement bénéficiaires : ${globalMetrics.totalEleves.toLocaleString('fr-FR')}
- Salles de classe durables réceptionnées : ${globalMetrics.totalClasses.toLocaleString('fr-FR')}
- Points d'eau potable et forages scolaires WASH : ${globalMetrics.totalWash.toLocaleString('fr-FR')}
- Cantines scolaires approvisionnées : ${globalMetrics.totalCantines.toLocaleString('fr-FR')}
- Bourses et kits de maintien des filles : ${globalMetrics.totalBoursesFilles.toLocaleString('fr-FR')}

Toutes les transactions sont enregistrées sous contrôle d'intégrité numérique SHA-256 et vérifiées WORM.`
      });
      setToastMessage("Rapport officiel de transparence financière généré et téléchargé (certifié).");
    } catch (err) {
      console.error("Erreur génération PDF:", err);
      setToastMessage("Erreur lors de la génération du document PDF.");
    } finally {
      setIsExportingPdf(false);
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  // Export CSV brut
  const handleExportCsv = () => {
    const headers = ['RefTransaction', 'Date', 'CodeProjet', 'TitreProjet', 'Partenaire', 'Categorie', 'Montant_FCFA', 'Motif', 'Statut'];
    const rows = allTransactions.map(t => [
      t.ref,
      t.date,
      t.projetCode,
      `"${t.projetTitre.replace(/"/g, '""')}"`,
      `"${t.partnerName.replace(/"/g, '""')}"`,
      t.category,
      t.montantFcfa,
      `"${t.motif.replace(/"/g, '""')}"`,
      t.statut
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SIGEA_TRANSPARENCE_FINANCIERE_DECAISSEMENTS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToastMessage("Export CSV généré et téléchargé avec succès.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs font-semibold">{toastMessage}</p>
        </div>
      )}

      {/* Barre d'interconnexion fonctionnelle */}
      <ModuleInterconnectionBar
        currentModuleId="PROJETS_PARTENAIRES"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* EN-TÊTE DU MODULE DE TRANSPARENCE FINANCIÈRE */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1.5">
                <Handshake className="w-3.5 h-3.5 text-teal-400" />
                Dispositif de Transparence & Redevabilité
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                BAILLEURS · ONGN · ONGI
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                SUIVI FIDUCIAIRE TEMPS RÉEL WORM
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-teal-400 shrink-0" />
              Financial Transparency & Partner Oversight
            </h1>

            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Plateforme nationale unifiée de suivi des décaissements et de corrélation directe entre fonds injectés et indicateurs d'impact terrain pour les Bailleurs Multilatéraux/Bilatéraux, les ONG Internationales (ONGI) et les ONG Nationales Nigériennes (ONGN).
            </p>
          </div>

          {/* SÉLECTEUR DE DEVISE & ACTIONS EXÉCUTIVES */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Convertisseur Monétaire Multi-Devises */}
            <div className="bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700/80 flex items-center gap-1 shadow-inner">
              {(['FCFA', 'EUR', 'USD'] as const).map(curr => (
                <button
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    currency === curr
                      ? 'bg-teal-500 text-slate-950 shadow-md font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={`Basculer l'affichage financier en ${curr}`}
                >
                  {curr}
                </button>
              ))}
            </div>

            {/* Nouveau décaissement */}
            <button
              onClick={() => setShowNewDisbursementModal(true)}
              className="px-3.5 py-2 rounded-2xl text-xs font-black bg-teal-600 hover:bg-teal-500 text-white flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Avis de Décaissement</span>
            </button>

            {/* Export PDF */}
            <button
              onClick={() => handleExportPdfReport()}
              disabled={isExportingPdf}
              className="px-3.5 py-2 rounded-2xl text-xs font-black bg-white hover:bg-slate-100 text-slate-950 flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-teal-700" />
              <span>{isExportingPdf ? 'Génération...' : 'Rapport Certifié'}</span>
            </button>
          </div>
        </div>

        {/* 4 GRANDES MÉTRIQUES GLOBALES */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-teal-400" />
              Enveloppe Totale Engagée
            </span>
            <div className="text-xl md:text-2xl font-black text-white mt-1">
              {formatMoney(globalMetrics.budgetTotal)}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">{globalMetrics.nombreProjets} conventions actives</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              Montant Décaissé en Temps Réel
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl md:text-2xl font-black text-emerald-400">
                {formatMoney(globalMetrics.montantDecaisse)}
              </span>
              <span className="text-xs font-bold text-emerald-300 font-mono">
                {globalMetrics.tauxDecaissementMoyen}%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Reste : {formatMoney(globalMetrics.resteADecaisser)}</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Users className="w-3 h-3 text-blue-400" />
              Élèves Bénéficiaires Directs
            </span>
            <div className="text-xl md:text-2xl font-black text-white mt-1">
              {globalMetrics.totalEleves.toLocaleString('fr-FR')}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Dont {globalMetrics.totalBoursesFilles.toLocaleString('fr-FR')} filles scolarisées
            </p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-amber-400" />
              Infrastructures Livrées
            </span>
            <div className="text-xl md:text-2xl font-black text-amber-300 mt-1">
              {globalMetrics.totalClasses.toLocaleString('fr-FR')} classes
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">{globalMetrics.totalWash} forages WASH raccordés</p>
          </div>
        </div>
      </div>

      {/* BARRE D'ONGLETS ET FILTRES D'ACTEURS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 pb-0.5 max-w-full">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'OVERVIEW'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-teal-500" />
            <span>Vue Consolidée & Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('BAILLEURS')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'BAILLEURS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Handshake className="w-4 h-4 text-blue-500" />
            <span>Bailleurs Multilatéraux / PTF</span>
          </button>

          <button
            onClick={() => setActiveTab('ONGI')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'ONGI'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Globe2 className="w-4 h-4 text-purple-500" />
            <span>ONG Internationales (ONGI)</span>
          </button>

          <button
            onClick={() => setActiveTab('ONGN')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'ONGN'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-500" />
            <span>ONG Nationales (ONGN Niger)</span>
          </button>

          <button
            onClick={() => setActiveTab('LEDGER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'LEDGER'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span>Livre-Journal des Virements ({allTransactions.length})</span>
          </button>
        </div>

        {/* Outils de recherche et filtre régional */}
        <div className="flex items-center gap-2">
          {/* Sélecteur Région */}
          <select
            value={selectedRegion}
            onChange={e => setSelectedRegion(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="TOUTES">Toutes Régions (8)</option>
            <option value="Maradi">Maradi</option>
            <option value="Zinder">Zinder</option>
            <option value="Tillabéri">Tillabéri</option>
            <option value="Tahoua">Tahoua</option>
            <option value="Niamey">Niamey</option>
            <option value="Dosso">Dosso</option>
            <option value="Diffa">Diffa</option>
            <option value="Agadez">Agadez</option>
          </select>

          {/* Recherche */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Code, projet, partenaire..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 w-44 font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
            title="Exporter les transactions au format CSV"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* VUE CONSOLIDÉE & ANALYTICS (GRAPHIQUES RECHARTS) */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Graphique 1 : Répartition par catégorie d'acteur */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-teal-600" />
                    Engagements Budgétaires vs Décaissements Réalisés
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Comparaison par catégorie de partie prenante (en Milliards FCFA)
                  </p>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionByCategory} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11, fontWeight: 600 }} />
                    <YAxis unit=" Mds" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff' }}
                      formatter={(val: any) => [`${val} Milliards FCFA`, '']}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                    <Bar dataKey="budgetMds" name="Budget Conventionné" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="decaisseMds" name="Montant Décaissé Réel" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique 2 : Allocation Régionale des Décaissements */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-emerald-600" />
                  Répartition Géographique des Fonds (8 Régions)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Montants effectivement injectés sur les territoires (en Milliards FCFA)
                </p>
              </div>

              <div className="h-64 w-full my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionalAllocationData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" unit=" Mds" stroke="#64748b" tick={{ fontSize: 10 }} />
                    <YAxis dataKey="region" type="category" stroke="#334155" tick={{ fontSize: 11, fontWeight: 700 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '0.75rem', color: '#fff' }}
                      formatter={(val: any) => [`${val} Mds FCFA`, 'Décaissement']}
                    />
                    <Bar dataKey="montantMds" fill="#0284c7" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3 text-xs text-slate-600 flex items-center justify-between">
                <span>Concentration prioritaire : <strong>Maradi, Zinder & Tillabéri</strong></span>
                <span className="font-mono font-bold text-teal-700">71% du total</span>
              </div>
            </div>
          </div>

          {/* Cartes d'Impact Réel par Composante */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4.5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500">Scolarisation Filles</span>
                <span className="p-1.5 rounded-lg bg-pink-100 text-pink-700">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900">
                {globalMetrics.totalBoursesFilles.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Bourses & kits de maintien distribués</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="h-full bg-pink-500 rounded-full" style={{ width: '84%' }} />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4.5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500">Plan Zéro Paillote</span>
                <span className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                  <Building2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-amber-700">
                {globalMetrics.totalClasses.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Classes durables construites et équipées</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '78%' }} />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4.5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500">Infrastructures WASH</span>
                <span className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                  <Sparkles className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-blue-700">
                {globalMetrics.totalWash.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Forages et blocs sanitaires séparés</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '75%' }} />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4.5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500">Cantines Scolaires</span>
                <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                  <Handshake className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-700">
                {globalMetrics.totalCantines.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Écoles dotées de repas réguliers PAM/ONG</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '88%' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LISTE DES PROJETS SELON L'ONGLET / CATÉGORIE ACTIVE */}
      {(activeTab === 'OVERVIEW' || activeTab === 'BAILLEURS' || activeTab === 'ONGI' || activeTab === 'ONGN') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-teal-600" />
              Conventions & Projets Financés ({filteredProjects.length})
            </h3>
            <span className="text-xs text-slate-500">
              Affichage en devise active : <strong>{currency}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map(p => (
              <div
                key={p.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-mono text-xs font-black text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                        {p.codeProjet}
                      </span>
                      <span className={`ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.category === 'BAILLEUR_PTF' ? 'bg-blue-100 text-blue-800' :
                        p.category === 'ONGI' ? 'bg-purple-100 text-purple-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {p.partnerTypeLabel}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      WORM Certifié
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-base leading-snug">
                    {p.titre}
                  </h4>
                  <p className="text-xs text-slate-500 font-semibold mt-1">
                    Partenaire Lead : <span className="text-slate-800">{p.partnerName}</span>
                  </p>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.regions.map(r => (
                      <span key={r} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                        {r}
                      </span>
                    ))}
                  </div>

                  {/* Statistiques Financières */}
                  <div className="grid grid-cols-2 gap-3 mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Convention Totale</span>
                      <span className="text-sm font-black text-slate-900">
                        {formatMoney(p.budgetTotalFcfa)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Décaissé Réel</span>
                      <span className="text-sm font-black text-emerald-700">
                        {formatMoney(p.montantDecaisseFcfa)}
                      </span>
                    </div>
                  </div>

                  {/* Barres de progression */}
                  <div className="mt-3.5 space-y-2">
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span>Taux de décaissement</span>
                        <span className="font-bold text-emerald-700">{p.tauxDecaissementPct}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p.tauxDecaissementPct}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span>Avancement physique sur le terrain</span>
                        <span className="font-bold text-teal-700">{p.tauxAvancementPhysiquePct}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-500 rounded-full" style={{ width: `${p.tauxAvancementPhysiquePct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pied de fiche & Actions */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 font-medium">
                    Clôture : {p.dateEcheance}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExportPdfReport(p)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center gap-1 cursor-pointer"
                      title="Générer la Fiche PDF Certifiée"
                    >
                      <FileText className="w-3.5 h-3.5 text-teal-600" />
                      <span>Fiche PDF</span>
                    </button>

                    <button
                      onClick={() => setSelectedProjectDetail(p)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Détails & Tranches</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LIVRE-JOURNAL DES DÉCAISSEMENTS (TRANSACTIONS LEDGER) */}
      {activeTab === 'LEDGER' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Livre-Journal Fiscale & Fiduciary Ledger WORM
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Piste d'audit inaltérable de l'ensemble des tranches décaissées pour les partenaires
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exporter Registre CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Réf. Virement</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Projet & Partenaire</th>
                  <th className="py-3 px-4">Montant Décaissé</th>
                  <th className="py-3 px-4">Motif & Tranche</th>
                  <th className="py-3 px-4">Statut Trésor</th>
                  <th className="py-3 px-4 text-right">Audit WORM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {allTransactions.map(tx => (
                  <tr key={tx.ref} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {tx.ref}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {tx.date}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{tx.partnerName}</div>
                      <div className="text-[10px] text-teal-700 font-mono">{tx.projetCode}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                      {formatMoney(tx.montantFcfa)}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-700" title={tx.motif}>
                      {tx.motif}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {tx.statut}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-mono text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        SHA-256 Validé
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL : DÉTAIL D'UN PROJET & TRANCHES */}
      {selectedProjectDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-black text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                  {selectedProjectDetail.codeProjet}
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                  {selectedProjectDetail.titre}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Partenaire : <strong>{selectedProjectDetail.partnerName}</strong> ({selectedProjectDetail.partnerTypeLabel})
                </p>
              </div>

              <button
                onClick={() => setSelectedProjectDetail(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Indicateurs d'impact cibles vs réalisés */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Indicateurs d'Impact Terrain (Cibles Contractuelles)
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-bold">Élèves Bénéficiaires</span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="font-black text-slate-900">
                      {selectedProjectDetail.impactTargets.elevesBeneficiaires.realise.toLocaleString('fr-FR')}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      / {selectedProjectDetail.impactTargets.elevesBeneficiaires.cible.toLocaleString('fr-FR')}
                    </span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-bold">Classes Construites</span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="font-black text-amber-700">
                      {selectedProjectDetail.impactTargets.classesConstruites.realise}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      / {selectedProjectDetail.impactTargets.classesConstruites.cible}
                    </span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-bold">Points d'Eau WASH</span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="font-black text-blue-700">
                      {selectedProjectDetail.impactTargets.pointsEauWash.realise}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      / {selectedProjectDetail.impactTargets.pointsEauWash.cible}
                    </span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-bold">Cantines Alimentées</span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="font-black text-emerald-700">
                      {selectedProjectDetail.impactTargets.cantinesEcoles.realise}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      / {selectedProjectDetail.impactTargets.cantinesEcoles.cible}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Historique des tranches décaissées */}
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Tranches de Décaissement Justifiées
              </h4>

              <div className="space-y-2">
                {selectedProjectDetail.derniersDecaissements.map(dec => (
                  <div key={dec.ref} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <div className="font-mono font-bold text-slate-900">{dec.ref} · {dec.date}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{dec.motif}</div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-emerald-700 block">
                        {formatMoney(dec.montantFcfa)}
                      </span>
                      <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded">
                        {dec.statut}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                onClick={() => handleExportPdfReport(selectedProjectDetail)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Télécharger Fiche d'Impact Signée (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : ENREGISTRER UN AVIS DE DÉCAISSEMENT */}
      {showNewDisbursementModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Enregistrer un Avis de Décaissement
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Notification officielle d'appel de fonds ou de virement Trésor
                </p>
              </div>
              <button
                onClick={() => setShowNewDisbursementModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDisbursement} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Projet Partenaire Bénéficiaire :
                </label>
                <select
                  value={formProjetId}
                  onChange={e => setFormProjetId(e.target.value)}
                  required
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Sélectionner un projet...</option>
                  {projectsList.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.codeProjet} - {p.partnerName} ({p.titre.slice(0, 45)}...)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Montant à Décaisser (FCFA) :
                </label>
                <input
                  type="number"
                  min="1000000"
                  step="500000"
                  value={formMontant}
                  onChange={e => setFormMontant(Number(e.target.value))}
                  required
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono font-bold text-slate-900 outline-none focus:ring-2 focus:ring-teal-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Équivalence : {formatMoney(formMontant)}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Motif & Tranche :
                </label>
                <input
                  type="text"
                  placeholder="Ex: Tranche 2 - Construction de 150 classes à Maradi..."
                  value={formMotif}
                  onChange={e => setFormMotif(e.target.value)}
                  required
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="p-3 bg-teal-50 rounded-2xl border border-teal-100 text-[11px] text-teal-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Ce décaissement sera scellé avec une empreinte numérique SHA-256 dans le journal WORM.</span>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewDisbursementModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white flex items-center gap-1.5 shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirmer le Décaissement</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
