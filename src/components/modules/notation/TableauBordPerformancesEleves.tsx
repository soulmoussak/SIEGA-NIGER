import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Building2,
  TrendingUp,
  BarChart3,
  Award,
  Search,
  Filter,
  Download,
  Printer,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  CheckCircle2,
  Users,
  Sparkles,
  Layers,
  Calendar,
  Eye,
  RefreshCw,
  BookOpen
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
  LineChart,
  Line,
  AreaChart,
  Area,
  ReferenceLine
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';
import { MinisterialPdfSecurityService } from '../../../services/ministerialPdfSecurityService';

export type CycleScolaire = 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'TECHNIQUE';

export interface PerformanceEtablissement {
  id: string;
  nom: string;
  codeUAI: string;
  region: string;
  commune: string;
  cycle: CycleScolaire;
  type: 'PUBLIC' | 'PRIVE' | 'FRANCO_ARABE';
  milieu: 'URBAIN' | 'RURAL';
  effectifTotal: number;
  effectifFilles: number;
  effectifGarcons: number;
  moyenneT1: number;
  moyenneT2: number;
  moyenneT3: number;
  moyenneAnnuelle: number;
  moyenneFilles: number;
  moyenneGarcons: number;
  tauxReussitePct: number; // >= 10/20
  tauxExcellencePct: number; // >= 14/20
  tauxEchecTauxPct: number; // < 8/20
  deltaAnneePrecedente: number; // vs 2024-2025
  historique3Ans: {
    '2023-2024': number;
    '2024-2025': number;
    '2025-2026': number;
  };
  repartitionMatieres: {
    matiere: string;
    moyenne: number;
  }[];
}

interface TableauBordPerformancesElevesProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const TableauBordPerformancesEleves: React.FC<TableauBordPerformancesElevesProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Filtres
  const [selectedCycle, setSelectedCycle] = useState<string>('TOUS');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUTES');
  const [selectedMilieu, setSelectedMilieu] = useState<string>('TOUS');
  const [selectedType, setSelectedType] = useState<string>('TOUS');
  const [selectedTrimestre, setSelectedTrimestre] = useState<'T1' | 'T2' | 'T3' | 'ANNUEL'>('T2');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEtablissementModal, setSelectedEtablissementModal] = useState<PerformanceEtablissement | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Base de données des performances par établissement du Niger
  const etablissementsData: PerformanceEtablissement[] = useMemo(() => [
    {
      id: 'ETAB-01',
      nom: 'Lycée Sarraounia Mangou',
      codeUAI: 'DOS-LYC-001',
      region: 'Dosso',
      commune: 'Dosso Ville',
      cycle: 'LYCEE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 1240,
      effectifFilles: 610,
      effectifGarcons: 630,
      moyenneT1: 12.4,
      moyenneT2: 13.2,
      moyenneT3: 13.8,
      moyenneAnnuelle: 13.1,
      moyenneFilles: 13.4,
      moyenneGarcons: 12.8,
      tauxReussitePct: 78.5,
      tauxExcellencePct: 26.4,
      tauxEchecTauxPct: 6.2,
      deltaAnneePrecedente: 1.2,
      historique3Ans: { '2023-2024': 11.5, '2024-2025': 12.3, '2025-2026': 13.1 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 12.8 },
        { matiere: 'Français', moyenne: 13.6 },
        { matiere: 'SVT', moyenne: 13.9 },
        { matiere: 'Physique-Chimie', moyenne: 12.4 },
        { matiere: 'Histoire-Géo', moyenne: 14.1 }
      ]
    },
    {
      id: 'ETAB-02',
      nom: 'CES Franco-Arabe de Maradi',
      codeUAI: 'MAR-CES-042',
      region: 'Maradi',
      commune: 'Maradi Commune 2',
      cycle: 'COLLEGE',
      type: 'FRANCO_ARABE',
      milieu: 'URBAIN',
      effectifTotal: 980,
      effectifFilles: 470,
      effectifGarcons: 510,
      moyenneT1: 11.8,
      moyenneT2: 12.6,
      moyenneT3: 13.1,
      moyenneAnnuelle: 12.5,
      moyenneFilles: 12.7,
      moyenneGarcons: 12.3,
      tauxReussitePct: 74.2,
      tauxExcellencePct: 21.0,
      tauxEchecTauxPct: 8.5,
      deltaAnneePrecedente: 0.9,
      historique3Ans: { '2023-2024': 11.1, '2024-2025': 11.7, '2025-2026': 12.5 },
      repartitionMatieres: [
        { matiere: 'Arabe', moyenne: 14.5 },
        { matiere: 'Français', moyenne: 11.8 },
        { matiere: 'Mathématiques', moyenne: 12.1 },
        { matiere: 'Sciences', moyenne: 12.4 },
        { matiere: 'Éducation Civique', moyenne: 13.8 }
      ]
    },
    {
      id: 'ETAB-03',
      nom: 'Lycée Kassey de Niamey',
      codeUAI: 'NIA-LYC-003',
      region: 'Niamey',
      commune: 'Niamey 1er',
      cycle: 'LYCEE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 1850,
      effectifFilles: 920,
      effectifGarcons: 930,
      moyenneT1: 13.6,
      moyenneT2: 14.2,
      moyenneT3: 14.8,
      moyenneAnnuelle: 14.2,
      moyenneFilles: 14.3,
      moyenneGarcons: 14.1,
      tauxReussitePct: 86.4,
      tauxExcellencePct: 34.2,
      tauxEchecTauxPct: 3.5,
      deltaAnneePrecedente: 0.8,
      historique3Ans: { '2023-2024': 12.9, '2024-2025': 13.5, '2025-2026': 14.2 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 14.1 },
        { matiere: 'Français', moyenne: 14.4 },
        { matiere: 'Philosophie', moyenne: 13.5 },
        { matiere: 'Physique-Chimie', moyenne: 14.0 },
        { matiere: 'Anglais', moyenne: 14.8 }
      ]
    },
    {
      id: 'ETAB-04',
      nom: 'CEG 25 de Niamey',
      codeUAI: 'NIA-CEG-025',
      region: 'Niamey',
      commune: 'Niamey 4ème',
      cycle: 'COLLEGE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 1420,
      effectifFilles: 740,
      effectifGarcons: 680,
      moyenneT1: 11.2,
      moyenneT2: 12.0,
      moyenneT3: 12.5,
      moyenneAnnuelle: 11.9,
      moyenneFilles: 12.1,
      moyenneGarcons: 11.7,
      tauxReussitePct: 69.8,
      tauxExcellencePct: 18.5,
      tauxEchecTauxPct: 11.2,
      deltaAnneePrecedente: 0.6,
      historique3Ans: { '2023-2024': 10.8, '2024-2025': 11.4, '2025-2026': 11.9 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 11.2 },
        { matiere: 'Français', moyenne: 12.4 },
        { matiere: 'SVT', moyenne: 12.2 },
        { matiere: 'Histoire-Géo', moyenne: 12.8 },
        { matiere: 'Anglais', moyenne: 11.0 }
      ]
    },
    {
      id: 'ETAB-05',
      nom: 'École Primaire Annexe Normale Niamey',
      codeUAI: 'NIA-PRI-002',
      region: 'Niamey',
      commune: 'Niamey 2ème',
      cycle: 'PRIMAIRE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 620,
      effectifFilles: 320,
      effectifGarcons: 300,
      moyenneT1: 13.8,
      moyenneT2: 14.5,
      moyenneT3: 15.1,
      moyenneAnnuelle: 14.5,
      moyenneFilles: 14.8,
      moyenneGarcons: 14.2,
      tauxReussitePct: 91.2,
      tauxExcellencePct: 41.5,
      tauxEchecTauxPct: 2.1,
      deltaAnneePrecedente: 1.1,
      historique3Ans: { '2023-2024': 12.8, '2024-2025': 13.6, '2025-2026': 14.5 },
      repartitionMatieres: [
        { matiere: 'Calcul & Numération', moyenne: 14.6 },
        { matiere: 'Lecture-Écriture', moyenne: 14.8 },
        { matiere: 'Éveil Scientifique', moyenne: 14.2 },
        { matiere: 'Langue Nationale', moyenne: 15.0 }
      ]
    },
    {
      id: 'ETAB-06',
      nom: 'École Primaire Pilote de Maradi',
      codeUAI: 'MAR-PRI-014',
      region: 'Maradi',
      commune: 'Maradi Ville',
      cycle: 'PRIMAIRE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 740,
      effectifFilles: 380,
      effectifGarcons: 360,
      moyenneT1: 12.9,
      moyenneT2: 13.7,
      moyenneT3: 14.2,
      moyenneAnnuelle: 13.6,
      moyenneFilles: 13.9,
      moyenneGarcons: 13.3,
      tauxReussitePct: 83.5,
      tauxExcellencePct: 31.0,
      tauxEchecTauxPct: 4.8,
      deltaAnneePrecedente: 0.9,
      historique3Ans: { '2023-2024': 12.1, '2024-2025': 12.8, '2025-2026': 13.6 },
      repartitionMatieres: [
        { matiere: 'Calcul', moyenne: 13.5 },
        { matiere: 'Français', moyenne: 13.8 },
        { matiere: 'Sciences d\'observation', moyenne: 13.9 },
        { matiere: 'Histoire', moyenne: 13.4 }
      ]
    },
    {
      id: 'ETAB-07',
      nom: 'Lycée Dan Baskoré de Maradi',
      codeUAI: 'MAR-LYC-002',
      region: 'Maradi',
      commune: 'Maradi Ville',
      cycle: 'LYCEE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 1620,
      effectifFilles: 780,
      effectifGarcons: 840,
      moyenneT1: 12.1,
      moyenneT2: 12.9,
      moyenneT3: 13.5,
      moyenneAnnuelle: 12.8,
      moyenneFilles: 12.9,
      moyenneGarcons: 12.7,
      tauxReussitePct: 76.8,
      tauxExcellencePct: 24.5,
      tauxEchecTauxPct: 7.2,
      deltaAnneePrecedente: 0.7,
      historique3Ans: { '2023-2024': 11.6, '2024-2025': 12.2, '2025-2026': 12.8 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 12.6 },
        { matiere: 'Français', moyenne: 13.1 },
        { matiere: 'Physique', moyenne: 12.4 },
        { matiere: 'SVT', moyenne: 13.4 }
      ]
    },
    {
      id: 'ETAB-08',
      nom: 'Lycée Technique Dan Kassawa',
      codeUAI: 'MAR-TECH-001',
      region: 'Maradi',
      commune: 'Maradi Ville',
      cycle: 'TECHNIQUE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 840,
      effectifFilles: 310,
      effectifGarcons: 530,
      moyenneT1: 11.5,
      moyenneT2: 12.4,
      moyenneT3: 13.0,
      moyenneAnnuelle: 12.3,
      moyenneFilles: 12.6,
      moyenneGarcons: 12.1,
      tauxReussitePct: 72.1,
      tauxExcellencePct: 19.8,
      tauxEchecTauxPct: 8.9,
      deltaAnneePrecedente: 1.0,
      historique3Ans: { '2023-2024': 10.7, '2024-2025': 11.5, '2025-2026': 12.3 },
      repartitionMatieres: [
        { matiere: 'Génie Mécanique', moyenne: 12.8 },
        { matiere: 'Électrotechnique', moyenne: 12.4 },
        { matiere: 'Mathématiques Appliquées', moyenne: 11.7 },
        { matiere: 'Français', moyenne: 12.2 }
      ]
    },
    {
      id: 'ETAB-09',
      nom: 'CES d\'Agadez (Aïr)',
      codeUAI: 'AGZ-CES-001',
      region: 'Agadez',
      commune: 'Agadez Commune',
      cycle: 'COLLEGE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 890,
      effectifFilles: 430,
      effectifGarcons: 460,
      moyenneT1: 11.4,
      moyenneT2: 12.1,
      moyenneT3: 12.7,
      moyenneAnnuelle: 12.1,
      moyenneFilles: 12.3,
      moyenneGarcons: 11.9,
      tauxReussitePct: 70.5,
      tauxExcellencePct: 17.8,
      tauxEchecTauxPct: 9.6,
      deltaAnneePrecedente: 0.5,
      historique3Ans: { '2023-2024': 11.2, '2024-2025': 11.7, '2025-2026': 12.1 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 11.6 },
        { matiere: 'Français', moyenne: 12.5 },
        { matiere: 'SVT', moyenne: 12.3 },
        { matiere: 'Anglais', moyenne: 12.0 }
      ]
    },
    {
      id: 'ETAB-10',
      nom: 'Lycée Amadou Kouran Daga de Zinder',
      codeUAI: 'ZIN-LYC-001',
      region: 'Zinder',
      commune: 'Zinder Ville',
      cycle: 'LYCEE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 1750,
      effectifFilles: 810,
      effectifGarcons: 940,
      moyenneT1: 12.0,
      moyenneT2: 12.7,
      moyenneT3: 13.3,
      moyenneAnnuelle: 12.7,
      moyenneFilles: 12.8,
      moyenneGarcons: 12.5,
      tauxReussitePct: 75.4,
      tauxExcellencePct: 23.2,
      tauxEchecTauxPct: 7.8,
      deltaAnneePrecedente: 0.6,
      historique3Ans: { '2023-2024': 11.5, '2024-2025': 12.1, '2025-2026': 12.7 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 12.3 },
        { matiere: 'Français', moyenne: 13.0 },
        { matiere: 'Philosophie', moyenne: 12.5 },
        { matiere: 'SVT', moyenne: 13.1 }
      ]
    },
    {
      id: 'ETAB-11',
      nom: 'École Primaire Birni Lokoyo de Dosso',
      codeUAI: 'DOS-PRI-008',
      region: 'Dosso',
      commune: 'Dosso Rural',
      cycle: 'PRIMAIRE',
      type: 'PUBLIC',
      milieu: 'RURAL',
      effectifTotal: 480,
      effectifFilles: 245,
      effectifGarcons: 235,
      moyenneT1: 11.8,
      moyenneT2: 12.7,
      moyenneT3: 13.2,
      moyenneAnnuelle: 12.6,
      moyenneFilles: 12.9,
      moyenneGarcons: 12.3,
      tauxReussitePct: 73.8,
      tauxExcellencePct: 19.5,
      tauxEchecTauxPct: 7.9,
      deltaAnneePrecedente: 1.4,
      historique3Ans: { '2023-2024': 10.6, '2024-2025': 11.5, '2025-2026': 12.6 },
      repartitionMatieres: [
        { matiere: 'Calcul', moyenne: 12.4 },
        { matiere: 'Français', moyenne: 12.8 },
        { matiere: 'Sciences', moyenne: 12.7 }
      ]
    },
    {
      id: 'ETAB-12',
      nom: 'CEG 1 de Tillabéri',
      codeUAI: 'TIL-CEG-001',
      region: 'Tillabéri',
      commune: 'Tillabéri',
      cycle: 'COLLEGE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 1050,
      effectifFilles: 510,
      effectifGarcons: 540,
      moyenneT1: 10.9,
      moyenneT2: 11.6,
      moyenneT3: 12.2,
      moyenneAnnuelle: 11.6,
      moyenneFilles: 11.8,
      moyenneGarcons: 11.4,
      tauxReussitePct: 66.4,
      tauxExcellencePct: 15.2,
      tauxEchecTauxPct: 13.2,
      deltaAnneePrecedente: 0.5,
      historique3Ans: { '2023-2024': 10.7, '2024-2025': 11.2, '2025-2026': 11.6 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 11.0 },
        { matiere: 'Français', moyenne: 12.0 },
        { matiere: 'SVT', moyenne: 11.9 }
      ]
    },
    {
      id: 'ETAB-13',
      nom: 'Lycée Professionnel Issa Béri de Niamey',
      codeUAI: 'NIA-TECH-002',
      region: 'Niamey',
      commune: 'Niamey 3ème',
      cycle: 'TECHNIQUE',
      type: 'PUBLIC',
      milieu: 'URBAIN',
      effectifTotal: 720,
      effectifFilles: 330,
      effectifGarcons: 390,
      moyenneT1: 12.2,
      moyenneT2: 13.0,
      moyenneT3: 13.6,
      moyenneAnnuelle: 12.9,
      moyenneFilles: 13.2,
      moyenneGarcons: 12.7,
      tauxReussitePct: 77.2,
      tauxExcellencePct: 24.0,
      tauxEchecTauxPct: 6.8,
      deltaAnneePrecedente: 0.9,
      historique3Ans: { '2023-2024': 11.4, '2024-2025': 12.1, '2025-2026': 12.9 },
      repartitionMatieres: [
        { matiere: 'Technologies Numériques', moyenne: 13.8 },
        { matiere: 'Comptabilité-Gestion', moyenne: 13.1 },
        { matiere: 'Français Professionnel', moyenne: 12.5 }
      ]
    },
    {
      id: 'ETAB-14',
      nom: 'Complexe Scolaire Privé Al-Baraka',
      codeUAI: 'NIA-PRV-018',
      region: 'Niamey',
      commune: 'Niamey 5ème',
      cycle: 'LYCEE',
      type: 'PRIVE',
      milieu: 'URBAIN',
      effectifTotal: 650,
      effectifFilles: 340,
      effectifGarcons: 310,
      moyenneT1: 13.2,
      moyenneT2: 13.9,
      moyenneT3: 14.4,
      moyenneAnnuelle: 13.8,
      moyenneFilles: 14.0,
      moyenneGarcons: 13.6,
      tauxReussitePct: 84.0,
      tauxExcellencePct: 32.5,
      tauxEchecTauxPct: 4.1,
      deltaAnneePrecedente: 0.7,
      historique3Ans: { '2023-2024': 12.6, '2024-2025': 13.2, '2025-2026': 13.8 },
      repartitionMatieres: [
        { matiere: 'Mathématiques', moyenne: 13.9 },
        { matiere: 'Français', moyenne: 14.1 },
        { matiere: 'Anglais', moyenne: 14.2 }
      ]
    }
  ], []);

  // Filtrage
  const filteredEtablissements = useMemo(() => {
    return etablissementsData.filter(e => {
      if (selectedCycle !== 'TOUS' && e.cycle !== selectedCycle) return false;
      if (selectedRegion !== 'TOUTES' && e.region !== selectedRegion) return false;
      if (selectedMilieu !== 'TOUS' && e.milieu !== selectedMilieu) return false;
      if (selectedType !== 'TOUS' && e.type !== selectedType) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          e.nom.toLowerCase().includes(q) ||
          e.codeUAI.toLowerCase().includes(q) ||
          e.commune.toLowerCase().includes(q) ||
          e.region.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [etablissementsData, selectedCycle, selectedRegion, selectedMilieu, selectedType, searchQuery]);

  // Moyenne sélectionnée selon le trimestre
  const getMoyenneCourante = (e: PerformanceEtablissement) => {
    if (selectedTrimestre === 'T1') return e.moyenneT1;
    if (selectedTrimestre === 'T2') return e.moyenneT2;
    if (selectedTrimestre === 'T3') return e.moyenneT3;
    return e.moyenneAnnuelle;
  };

  // Indicateurs globaux agrégés
  const statsGlobales = useMemo(() => {
    if (filteredEtablissements.length === 0) {
      return {
        moyenneGenerale: 0,
        tauxReussite: 0,
        pariteRatio: 1,
        totalEleves: 0,
        meilleurEtab: null,
        deltaMoyen: 0
      };
    }

    const totalElv = filteredEtablissements.reduce((acc, e) => acc + e.effectifTotal, 0);
    const somMoyPonderee = filteredEtablissements.reduce((acc, e) => acc + (getMoyenneCourante(e) * e.effectifTotal), 0);
    const moyGen = Math.round((somMoyPonderee / totalElv) * 100) / 100;

    const somReussite = filteredEtablissements.reduce((acc, e) => acc + (e.tauxReussitePct * e.effectifTotal), 0);
    const txReussite = Math.round((somReussite / totalElv) * 10) / 10;

    const somF = filteredEtablissements.reduce((acc, e) => acc + (e.moyenneFilles * e.effectifFilles), 0);
    const totalF = filteredEtablissements.reduce((acc, e) => acc + e.effectifFilles, 0);
    const moyF = totalF > 0 ? somF / totalF : 0;

    const somG = filteredEtablissements.reduce((acc, e) => acc + (e.moyenneGarcons * e.effectifGarcons), 0);
    const totalG = filteredEtablissements.reduce((acc, e) => acc + e.effectifGarcons, 0);
    const moyG = totalG > 0 ? somG / totalG : 0;

    const parite = moyG > 0 ? Math.round((moyF / moyG) * 100) / 100 : 1;

    const trie = [...filteredEtablissements].sort((a, b) => getMoyenneCourante(b) - getMoyenneCourante(a));
    const deltaSom = filteredEtablissements.reduce((acc, e) => acc + e.deltaAnneePrecedente, 0);
    const deltaMoy = Math.round((deltaSom / filteredEtablissements.length) * 10) / 10;

    return {
      moyenneGenerale: moyGen,
      tauxReussite: txReussite,
      pariteRatio: parite,
      totalEleves: totalElv,
      meilleurEtab: trie[0],
      deltaMoyen: deltaMoy
    };
  }, [filteredEtablissements, selectedTrimestre]);

  // Données pour le graphique 1 : Comparatif des établissements
  const dataChartEtablissements = useMemo(() => {
    return filteredEtablissements.slice(0, 10).map(e => ({
      name: e.nom.length > 18 ? e.nom.slice(0, 16) + '...' : e.nom,
      Moyenne: getMoyenneCourante(e),
      Filles: e.moyenneFilles,
      Garcons: e.moyenneGarcons,
      Seuil: 10
    }));
  }, [filteredEtablissements, selectedTrimestre]);

  // Données pour le graphique 2 : Progression temporelle (Trimestres et Pluriannuel)
  const dataChartProgressionTemporelle = useMemo(() => {
    // Évolution trimestrielle 2025-2026 vs Années précédentes
    const t1Moy = Math.round((filteredEtablissements.reduce((acc, e) => acc + e.moyenneT1, 0) / (filteredEtablissements.length || 1)) * 100) / 100;
    const t2Moy = Math.round((filteredEtablissements.reduce((acc, e) => acc + e.moyenneT2, 0) / (filteredEtablissements.length || 1)) * 100) / 100;
    const t3Moy = Math.round((filteredEtablissements.reduce((acc, e) => acc + e.moyenneT3, 0) / (filteredEtablissements.length || 1)) * 100) / 100;

    const anN2 = Math.round((filteredEtablissements.reduce((acc, e) => acc + e.historique3Ans['2023-2024'], 0) / (filteredEtablissements.length || 1)) * 100) / 100;
    const anN1 = Math.round((filteredEtablissements.reduce((acc, e) => acc + e.historique3Ans['2024-2025'], 0) / (filteredEtablissements.length || 1)) * 100) / 100;
    const anActuelle = Math.round((filteredEtablissements.reduce((acc, e) => acc + e.historique3Ans['2025-2026'], 0) / (filteredEtablissements.length || 1)) * 100) / 100;

    return [
      { periode: '2023-2024 (N-2)', 'Moyenne Nationale': anN2, 'Cible CCT': 11.5 },
      { periode: '2024-2025 (N-1)', 'Moyenne Nationale': anN1, 'Cible CCT': 12.0 },
      { periode: 'T1 (2025-2026)', 'Moyenne Nationale': t1Moy, 'Cible CCT': 12.5 },
      { periode: 'T2 (En cours)', 'Moyenne Nationale': t2Moy, 'Cible CCT': 12.5 },
      { periode: 'T3 (Projection)', 'Moyenne Nationale': t3Moy, 'Cible CCT': 13.0 }
    ];
  }, [filteredEtablissements]);

  // Données pour le graphique 3 : Comparatif par Cycle
  const dataChartComparatifCycles = useMemo(() => {
    const cycles: CycleScolaire[] = ['PRIMAIRE', 'COLLEGE', 'LYCEE', 'TECHNIQUE'];
    return cycles.map(c => {
      const items = etablissementsData.filter(e => e.cycle === c);
      const total = items.length || 1;
      const moy = Math.round((items.reduce((acc, e) => acc + e.moyenneAnnuelle, 0) / total) * 10) / 10;
      const tx = Math.round((items.reduce((acc, e) => acc + e.tauxReussitePct, 0) / total) * 10) / 10;
      const elv = items.reduce((acc, e) => acc + e.effectifTotal, 0);

      const labels: Record<CycleScolaire, string> = {
        PRIMAIRE: 'Primaire (CI-CM2)',
        COLLEGE: 'Collège (6e-3e)',
        LYCEE: 'Lycée Général (2nde-Tle)',
        TECHNIQUE: 'Enseignement Technique'
      };

      return {
        cycle: labels[c],
        'Moyenne Cycle': moy,
        'Taux Réussite (%)': tx,
        Effectif: elv
      };
    });
  }, [etablissementsData]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Code UAI', 'Nom Établissement', 'Région', 'Commune', 'Cycle', 'Type', 'Effectif Total', 'Moyenne T1', 'Moyenne T2', 'Moyenne T3', 'Moyenne Annuelle', 'Taux Réussite (%)', 'Progression vs N-1'];
    const rows = filteredEtablissements.map(e => [
      e.codeUAI,
      `"${e.nom}"`,
      e.region,
      e.commune,
      e.cycle,
      e.type,
      e.effectifTotal,
      e.moyenneT1,
      e.moyenneT2,
      e.moyenneT3,
      e.moyenneAnnuelle,
      `${e.tauxReussitePct}%`,
      `+${e.deltaAnneePrecedente} pt`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PERFORMANCES_SCOLAIRES_ETABLISSEMENTS_SIGEA_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Export CSV des performances des établissements téléchargé avec succès !');
  };

  // Export Synthèse PDF
  const handleExportPDF = async () => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: 'TABLEAU DE BORD NATIONAL DES PERFORMANCES SCOLAIRES',
      referenceActe: `TDB-PERF-${new Date().getFullYear()}-${selectedCycle}-${selectedRegion}`,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: `${currentUser.role} · Inspection & Suivi Pédagogique`,
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Ministère de l\'Éducation Nationale / Direction de l\'Évaluation Continue',
      resumeContenu: `Synthèse analytique des performances des élèves par établissement et par cycle. Moyenne consolidée : ${statsGlobales.moyenneGenerale}/20 (Taux de réussite : ${statsGlobales.tauxReussite}%, Parité F/G : ${statsGlobales.pariteRatio}). Analyse portant sur ${filteredEtablissements.length} établissements et ${statsGlobales.totalEleves.toLocaleString()} élèves.`,
      donneesTableau: {
        colonnes: ['Établissement', 'Région', 'Cycle', 'Effectif', 'Moyenne T2', 'Moyenne Annuelle', 'Taux Réussite'],
        lignes: filteredEtablissements.slice(0, 15).map(e => [
          e.nom,
          e.region,
          e.cycle,
          `${e.effectifTotal}`,
          `${e.moyenneT2}/20`,
          `${e.moyenneAnnuelle}/20`,
          `${e.tauxReussitePct}%`
        ])
      }
    });

    showToast('Document PDF officiel des performances généré et certifié !');
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-950 dark:text-white text-xs font-semibold flex items-center justify-between shadow-md border border-emerald-200 dark:border-slate-700 animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button type="button" onClick={() => setToastMessage(null)} className="text-emerald-700 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white cursor-pointer">✕</button>
        </div>
      )}

      {/* En-tête officiel du tableau de bord */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden relative">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-800 font-mono">
                SUIVI PÉDAGOGIQUE & NOTATION CONTINU
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                COMPARATIF INTER-ÉTABLISSEMENTS & MULTI-CYCLES
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                PROJECTIONS TEMPORELLES 3 ANS
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-indigo-700" />
              Tableau de Bord des Performances Élèves
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-4xl">
              Analyse comparative des moyennes scolaires par établissement et par cycle d'enseignement (Primaire, Collège, Lycée, Technique).
              Suivi de la progression temporelle trimestrielle et pluriannuelle, identification des pôles d'excellence et alertes de sous-performance.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-xs flex items-center gap-2 cursor-pointer transition-all"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Exporter CSV</span>
            </button>

            <button
              onClick={handleExportPDF}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Printer className="w-4 h-4" />
              <span>Générer Bilan PDF</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés bandeau */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200">
            <span className="text-[11px] font-semibold text-indigo-800 block">Moyenne Consolidée</span>
            <div className="text-xl font-black text-indigo-900 mt-0.5">
              {statsGlobales.moyenneGenerale} / 20
            </div>
            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5 mt-0.5">
              <ArrowUpRight className="w-3 h-3" />
              +{statsGlobales.deltaMoyen} pt vs 2024-2025
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-semibold text-emerald-800 block">Taux de Réussite (≥ 10)</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">
              {statsGlobales.tauxReussite}%
            </div>
            <span className="text-[10px] text-emerald-700">Seuil ministériel validé</span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-semibold text-purple-800 block">Indice de Parité F / G</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">
              {statsGlobales.pariteRatio}
            </div>
            <span className="text-[10px] text-purple-700">Quasi-parité des résultats</span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-semibold text-amber-800 block">Établissement Leader</span>
            <div className="text-sm font-black text-amber-900 mt-1 truncate">
              {statsGlobales.meilleurEtab?.nom || 'N/A'}
            </div>
            <span className="text-[10px] text-amber-700 block">
              {statsGlobales.meilleurEtab ? `${statsGlobales.meilleurEtab.moyenneAnnuelle} / 20 (${statsGlobales.meilleurEtab.region})` : ''}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2 md:col-span-1">
            <span className="text-[11px] font-semibold text-slate-700 block">Effectif Suivi</span>
            <div className="text-xl font-black text-slate-900 mt-0.5">
              {statsGlobales.totalEleves.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500">
              {filteredEtablissements.length} établissements actifs
            </span>
          </div>
        </div>
      </div>

      {/* Barre de filtres multicritères */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Cycle d'Enseignement</label>
          <select
            value={selectedCycle}
            onChange={e => setSelectedCycle(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-bold bg-white text-slate-800"
          >
            <option value="TOUS">Tous les Cycles</option>
            <option value="PRIMAIRE">Primaire (CI - CM2)</option>
            <option value="COLLEGE">Collège (6e - 3e)</option>
            <option value="LYCEE">Lycée Général (2nde - Tle)</option>
            <option value="TECHNIQUE">Enseignement Technique</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Région</label>
          <select
            value={selectedRegion}
            onChange={e => setSelectedRegion(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-semibold bg-white text-slate-800"
          >
            <option value="TOUTES">Toutes les Régions (8)</option>
            <option value="Niamey">Niamey</option>
            <option value="Maradi">Maradi</option>
            <option value="Zinder">Zinder</option>
            <option value="Dosso">Dosso</option>
            <option value="Tahoua">Tahoua</option>
            <option value="Tillabéri">Tillabéri</option>
            <option value="Diffa">Diffa</option>
            <option value="Agadez">Agadez</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Milieu</label>
          <select
            value={selectedMilieu}
            onChange={e => setSelectedMilieu(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-semibold bg-white text-slate-800"
          >
            <option value="TOUS">Tous Milieux</option>
            <option value="URBAIN">Urbain</option>
            <option value="RURAL">Rural</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Type d'Établissement</label>
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg font-semibold bg-white text-slate-800"
          >
            <option value="TOUS">Tous Types</option>
            <option value="PUBLIC">Public</option>
            <option value="PRIVE">Privé Agréé</option>
            <option value="FRANCO_ARABE">Franco-Arabe</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Période d'Évaluation</label>
          <select
            value={selectedTrimestre}
            onChange={e => setSelectedTrimestre(e.target.value as any)}
            className="w-full p-2 border border-slate-300 rounded-lg font-bold bg-white text-slate-800"
          >
            <option value="T1">Trimestre 1</option>
            <option value="T2">Trimestre 2 (En cours)</option>
            <option value="T3">Trimestre 3</option>
            <option value="ANNUEL">Moyenne Annuelle Consolidée</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Recherche</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Nom, UAI, commune..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>
        </div>
      </div>

      {/* SECTION DES GRAPHIQUES RECHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GRAPHIQUE 1 : Comparatif des Moyennes par Établissement */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-700" />
                Comparatif des Moyennes par Établissement ({selectedTrimestre})
              </h2>
              <p className="text-[11px] text-slate-500">
                Discipline et parité filles/garçons avec ligne de passage fixée à 10/20.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
              Top {dataChartEtablissements.length}
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataChartEtablissements} margin={{ top: 10, right: 20, left: -10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" angle={-25} textAnchor="end" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 20]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#FFF', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '15px' }} />
                <ReferenceLine y={10} stroke="#EF4444" strokeDasharray="4 4" label={{ value: 'Seuil 10/20', fill: '#EF4444', fontSize: 10 }} />
                <Bar dataKey="Moyenne" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Filles" fill="#EC4899" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Garcons" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRAPHIQUE 2 : Progression Temporelle (Trimestrielle & Pluriannuelle) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                Trajectoire & Progression Temporelle (2023 à 2026)
              </h2>
              <p className="text-[11px] text-slate-500">
                Évolution temporelle des moyennes scolaires consolidées vs cible CCT ministérielle.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700">
              Dynamique 3 Ans
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataChartProgressionTemporelle} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorMoy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D8738" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0D8738" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="periode" tick={{ fontSize: 10 }} />
                <YAxis domain={[9, 15]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#FFF', fontSize: '11px' }}
                />
                <Legend />
                <Area type="monotone" dataKey="Moyenne Nationale" stroke="#0D8738" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMoy)" />
                <Line type="monotone" dataKey="Cible CCT" stroke="#F59E0B" strokeDasharray="5 5" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRAPHIQUE 3 : Comparatif Inter-Cycles (Primaire, Collège, Lycée, Technique) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-700" />
                Performances Comparées par Cycle d'Enseignement
              </h2>
              <p className="text-[11px] text-slate-500">
                Moyenne annuelle consolidée et taux de réussite (≥10/20) par niveau.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700">
              4 Cycles
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataChartComparatifCycles} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="cycle" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" domain={[0, 20]} tick={{ fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#FFF', fontSize: '11px' }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="Moyenne Cycle" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="Taux Réussite (%)" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRAPHIQUE 4 : Répartition par Tranche de Performance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  Diagnostic Pédagogique & Typologie des Établissements
                </h2>
                <p className="text-[11px] text-slate-500">
                  Répartition des établissements selon les seuils d'excellence et d'alerte.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] text-emerald-700 font-bold uppercase block">Pôles d'Excellence (≥ 13.5)</span>
                <span className="text-lg font-black text-emerald-900">
                  {filteredEtablissements.filter(e => e.moyenneAnnuelle >= 13.5).length} établissements
                </span>
                <span className="text-[10px] text-slate-600 mt-1 block">Ex: Lycée Kassey, Éc. Normale</span>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] text-blue-700 font-bold uppercase block">Conformes & Réguliers (11.5 - 13.4)</span>
                <span className="text-lg font-black text-blue-900">
                  {filteredEtablissements.filter(e => e.moyenneAnnuelle >= 11.5 && e.moyenneAnnuelle < 13.5).length} établissements
                </span>
                <span className="text-[10px] text-slate-600 mt-1 block">Progression stable conforme</span>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] text-amber-700 font-bold uppercase block">En Vigilance Pédagogique (10.0 - 11.4)</span>
                <span className="text-lg font-black text-amber-900">
                  {filteredEtablissements.filter(e => e.moyenneAnnuelle >= 10.0 && e.moyenneAnnuelle < 11.5).length} établissements
                </span>
                <span className="text-[10px] text-slate-600 mt-1 block">Renforcement méthodologique requis</span>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                <span className="text-[10px] text-rose-700 font-bold uppercase block">Zone d'Alerte / Soutien (&lt; 10.0)</span>
                <span className="text-lg font-black text-rose-900">
                  {filteredEtablissements.filter(e => e.moyenneAnnuelle < 10.0).length} établissement
                </span>
                <span className="text-[10px] text-rose-700 mt-1 block">Mission d'inspection prioritaire</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
            <span>Données synchronisées en direct avec les livrets d'évaluation du Ministère.</span>
            <span className="font-bold text-slate-800">CCT V5.0 Compatible</span>
          </div>
        </div>
      </div>

      {/* TABLEAU DÉTAILLÉ DE COMPARAISON DES ÉTABLISSEMENTS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-700" />
              Classement Comparatif des Établissements ({filteredEtablissements.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cliquez sur un établissement pour consulter la fiche analytique détaillée par discipline et l'historique sur 3 ans.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Tri par :</span>
            <span className="font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg">
              Moyenne Décroissante ({selectedTrimestre})
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Rang</th>
                <th className="p-3.5">Établissement & Commune</th>
                <th className="p-3.5">Région</th>
                <th className="p-3.5">Cycle</th>
                <th className="p-3.5">Effectif Total</th>
                <th className="p-3.5">Moyenne {selectedTrimestre}</th>
                <th className="p-3.5">Moyenne Annuelle</th>
                <th className="p-3.5">Parité (F / G)</th>
                <th className="p-3.5">Taux Réussite</th>
                <th className="p-3.5">Progression N-1</th>
                <th className="p-3.5 text-center">Fiche</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...filteredEtablissements]
                .sort((a, b) => getMoyenneCourante(b) - getMoyenneCourante(a))
                .map((e, index) => {
                  const moy = getMoyenneCourante(e);
                  return (
                    <tr
                      key={e.id}
                      onClick={() => setSelectedEtablissementModal(e)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="p-3.5 font-bold text-slate-600">
                        <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[11px] font-bold ${
                          index === 0 ? 'bg-amber-100 text-amber-800' :
                          index === 1 ? 'bg-slate-200 text-slate-800' :
                          index === 2 ? 'bg-amber-50 text-amber-700' : 'text-slate-600'
                        }`}>
                          {index + 1}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span className="font-bold text-slate-900 block">{e.nom}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{e.codeUAI} · {e.commune}</span>
                      </td>

                      <td className="p-3.5 font-medium text-slate-700">{e.region}</td>

                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          e.cycle === 'PRIMAIRE' ? 'bg-emerald-100 text-emerald-800' :
                          e.cycle === 'COLLEGE' ? 'bg-blue-100 text-blue-800' :
                          e.cycle === 'LYCEE' ? 'bg-purple-100 text-purple-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {e.cycle}
                        </span>
                      </td>

                      <td className="p-3.5 font-semibold text-slate-800">
                        {e.effectifTotal.toLocaleString()}
                        <span className="text-[10px] text-slate-500 block">({e.effectifFilles} F / {e.effectifGarcons} G)</span>
                      </td>

                      <td className="p-3.5 font-mono font-black text-indigo-900 bg-indigo-50/20 text-sm">
                        {moy} / 20
                      </td>

                      <td className="p-3.5 font-mono font-bold text-slate-800">
                        {e.moyenneAnnuelle} / 20
                      </td>

                      <td className="p-3.5 font-medium text-slate-600">
                        <span className="text-[11px]">{e.moyenneFilles} (F) / {e.moyenneGarcons} (G)</span>
                      </td>

                      <td className="p-3.5">
                        <span className={`font-bold ${
                          e.tauxReussitePct >= 80 ? 'text-emerald-700' :
                          e.tauxReussitePct >= 70 ? 'text-blue-700' : 'text-amber-700'
                        }`}>
                          {e.tauxReussitePct}%
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span className="text-emerald-700 font-bold flex items-center gap-0.5 text-[11px]">
                          <ArrowUpRight className="w-3 h-3" />
                          +{e.deltaAnneePrecedente} pt
                        </span>
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setSelectedEtablissementModal(e);
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-800 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL FICHE DÉTAILLÉE DE L'ÉTABLISSEMENT */}
      {selectedEtablissementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scale-in my-8">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
                    {selectedEtablissementModal.cycle} · {selectedEtablissementModal.type}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                    {selectedEtablissementModal.region} · {selectedEtablissementModal.commune}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {selectedEtablissementModal.nom}
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Identifiant UAI National : {selectedEtablissementModal.codeUAI}
                </span>
              </div>
              <button
                onClick={() => setSelectedEtablissementModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg text-lg"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Moyenne Annuelle</span>
                <span className="text-lg font-black text-indigo-900">{selectedEtablissementModal.moyenneAnnuelle} / 20</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Taux de Réussite</span>
                <span className="text-lg font-black text-emerald-800">{selectedEtablissementModal.tauxReussitePct}%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Effectif Filles / Garçons</span>
                <span className="text-sm font-bold text-slate-800">
                  {selectedEtablissementModal.effectifFilles} F / {selectedEtablissementModal.effectifGarcons} G
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Progression N-1</span>
                <span className="text-sm font-bold text-emerald-700">+{selectedEtablissementModal.deltaAnneePrecedente} pt</span>
              </div>
            </div>

            {/* Historique 3 ans */}
            <div>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                Historique de Performance sur 3 Ans :
              </h4>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-100 text-center">
                  <span className="text-[10px] text-slate-500 block">2023-2024</span>
                  <span className="font-black text-slate-800">{selectedEtablissementModal.historique3Ans['2023-2024']} / 20</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-100 text-center">
                  <span className="text-[10px] text-slate-500 block">2024-2025</span>
                  <span className="font-black text-slate-800">{selectedEtablissementModal.historique3Ans['2024-2025']} / 20</span>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-100 text-center">
                  <span className="text-[10px] text-emerald-800 font-bold block">2025-2026 (Actuel)</span>
                  <span className="font-black text-emerald-900">{selectedEtablissementModal.historique3Ans['2025-2026']} / 20</span>
                </div>
              </div>
            </div>

            {/* Répartition par matière */}
            <div>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                Moyennes par Matière & Discipline :
              </h4>
              <div className="space-y-2 text-xs">
                {selectedEtablissementModal.repartitionMatieres.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="font-semibold text-slate-800">{m.matiere}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${(m.moyenne / 20) * 100}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-slate-900 w-12 text-right">{m.moyenne} / 20</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedEtablissementModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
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
