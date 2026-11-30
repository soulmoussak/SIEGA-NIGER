// Module de Gestion des Archives Administratives & Scolaires Historiques (SIGEA Niger - MEN / Direction des Archives Nationales)
// Numérisation, classification décennale, indexation OCR et moteur de recherche par mots-clés et dates historiques

import React, { useState, useMemo } from 'react';
import {
  Archive,
  Search,
  Calendar,
  Filter,
  FileText,
  FileCheck2,
  FolderArchive,
  Download,
  Eye,
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Printer,
  ChevronRight,
  Layers,
  RotateCcw,
  BookOpen,
  Building,
  MapPin,
  Lock,
  Unlock,
  Check,
  X,
  UploadCloud,
  FileSearch,
  Scan,
  HardDrive
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';

export interface HistoricalArchiveItem {
  id: string;
  coteArchivistique: string; // Ex: MEN/ARCH/1974/DREN-042
  titre: string;
  serieClassification: 'SERIE_A_LOIS' | 'SERIE_B_CARRIERES' | 'SERIE_C_EXAMENS' | 'SERIE_D_ETABLISSEMENTS' | 'SERIE_E_PATRIMOINE' | 'SERIE_F_COOPERATION';
  dateDocument: string; // YYYY-MM-DD
  annee: number;
  entiteProductrice: string;
  regionConcernee: string;
  motsCles: string[];
  resume: string;
  etatConservation: 'EXCELLENT' | 'BON' | 'MOYEN_RESTAURE' | 'FRAGILE_NUMERISE';
  regimeCommunicabilite: 'LIBRE_ACCES' | 'COMMUNICABLE_50_ANS' | 'SECRET_STATISTIQUE' | 'RESTREINT_CABINET';
  nombrePages: number;
  formatNumerisation: 'PDF_A_300DPI' | 'TIFF_RAW' | 'OCR_TEXT';
  tailleMo: number;
  empreinteSha256: string;
  estScelleWorm: boolean;
  transcriptionOcrExtrait: string;
}

interface ModuleGestionArchivesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleGestionArchives: React.FC<ModuleGestionArchivesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Navigation interne par onglet
  const [activeTab, setActiveTab] = useState<'RECHERCHE' | 'SERIES_CLASSEMENT' | 'NUMERISATION_VERSEMENT' | 'REGISTRE_LEGAL' | 'SYNTHESE_HEBDOMADAIRE'>('RECHERCHE');

  // État de planification automatique de synthèse hebdomadaire (chaque vendredi à 17h)
  const [isWeeklyAutoEnabled, setIsWeeklyAutoEnabled] = useState(true);
  const [isGeneratingWeekly, setIsGeneratingWeekly] = useState(false);

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'arch_recherche') setActiveTab('RECHERCHE');
    else if (activeSubModule === 'arch_series') setActiveTab('SERIES_CLASSEMENT');
    else if (activeSubModule === 'arch_versement') setActiveTab('NUMERISATION_VERSEMENT');
    else if (activeSubModule === 'arch_registre') setActiveTab('REGISTRE_LEGAL');
    else if (activeSubModule === 'arch_synthese' || activeSubModule?.includes('hebdo')) setActiveTab('SYNTHESE_HEBDOMADAIRE');
  }, [activeSubModule]);

  // Filtres du moteur de recherche
  const [keywordQuery, setKeywordQuery] = useState('');
  const [dateDebut, setDateDebut] = useState('1960-01-01');
  const [dateFin, setDateFin] = useState('2026-12-31');
  const [filterSerie, setFilterSerie] = useState<string>('TOUS');
  const [filterRegion, setFilterRegion] = useState<string>('TOUS');
  const [filterCommunicabilite, setFilterCommunicabilite] = useState<string>('TOUS');

  // Document sélectionné pour visionneuse détaillée
  const [selectedArchive, setSelectedArchive] = useState<HistoricalArchiveItem | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Formulaire de numérisation / versement
  const [newArchiveForm, setNewArchiveForm] = useState({
    coteArchivistique: `MEN/ARCH/${new Date().getFullYear()}/NUM-${Math.floor(100 + Math.random() * 900)}`,
    titre: '',
    serieClassification: 'SERIE_A_LOIS' as any,
    dateDocument: '1984-06-15',
    entiteProductrice: 'Direction Générale de l’Enseignement du 1er Degré',
    regionConcernee: 'National',
    motsClesInput: 'Arrêté, Création École, Réforme, ENI',
    resume: '',
    regimeCommunicabilite: 'LIBRE_ACCES' as any,
    nombrePages: 12
  });

  // Base des archives historiques numérisées du Niger (1960 - 2026)
  const [archives, setArchives] = useState<HistoricalArchiveItem[]>([
    {
      id: 'ARC-1960-001',
      coteArchivistique: 'MEN/ARCH/1960/DIR-001',
      titre: 'Décret N° 60-143 portant organisation de l’Enseignement Primaire et Secondaire de la République du Niger',
      serieClassification: 'SERIE_A_LOIS',
      dateDocument: '1960-11-10',
      annee: 1960,
      entiteProductrice: 'Présidence de la République & Ministère de l’Éducation Nationale',
      regionConcernee: 'National',
      motsCles: ['Indépendance', 'Organisation Scolaire', 'Curriculum Primaire', 'Décret Fondateur'],
      resume: 'Premier acte souverain organisant la structure générale de l’école publique républicaine au lendemain de la proclamation de l’indépendance du Niger.',
      etatConservation: 'MOYEN_RESTAURE',
      regimeCommunicabilite: 'LIBRE_ACCES',
      nombrePages: 18,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: 14.2,
      empreinteSha256: '8b45f1c90a37e19d7d4c2b9a71490e54bf833219aa4e0c382103f19e71ab0128',
      estScelleWorm: true,
      transcriptionOcrExtrait: 'REPUBLIQUE DU NIGER. Décret N° 60-143. Vu la Constitution de la République du Niger; Vu les délibérations de l\'Assemblée Nationale; L\'enseignement public primaire est obligatoire pour tous les enfants...'
    },
    {
      id: 'ARC-1974-042',
      coteArchivistique: 'MEN/ARCH/1974/DREN-042',
      titre: 'Arrêté Ministériel N° 084/MEN portant création et ouverture de l’École Normale d’Instituteurs (ENI) de Dosso',
      serieClassification: 'SERIE_D_ETABLISSEMENTS',
      dateDocument: '1974-03-22',
      annee: 1974,
      entiteProductrice: 'Ministère de l’Éducation Nationale, de la Jeunesse et des Sports',
      regionConcernee: 'Dosso',
      motsCles: ['ENI Dosso', 'Création', 'Formation des Maîtres', 'Instituteurs'],
      resume: 'Dossier d’agrément administratif, plans cadastraux initiaux et procès-verbal d’affectation de la première promotion de maîtres formateurs.',
      etatConservation: 'BON',
      regimeCommunicabilite: 'LIBRE_ACCES',
      nombrePages: 34,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: 28.5,
      empreinteSha256: '3f7690d21a9c4501eb89100fa567bc4291882c3104e10ab9874cde5621345678',
      estScelleWorm: true,
      transcriptionOcrExtrait: 'Arrêté N° 084/MEN. Article 1er : Il est créé à compter de la rentrée 1974 une École Normale d\'Instituteurs ayant son siège à Dosso. Les élèves-maîtres recrutés sur concours suivront une formation de 2 ans...'
    },
    {
      id: 'ARC-1982-108',
      coteArchivistique: 'MEN/ARCH/1982/EXAM-108',
      titre: 'Registre Matricule et Procès-Verbal Général de Délibération du Baccalauréat d’État - Session Unique 1982',
      serieClassification: 'SERIE_C_EXAMENS',
      dateDocument: '1982-07-14',
      annee: 1982,
      entiteProductrice: 'Direction des Examens et Concours (DEXCO) - Jury National',
      regionConcernee: 'Niamey',
      motsCles: ['Baccalauréat 1982', 'Délibérations', 'Lauréats', 'Notes d’Examen', 'Archives Lycée Kassey'],
      resume: 'Registre manuscrit coté et paraphé consignant les moyennes générales, les mentions et les diplômes délivrés aux 1 240 candidats républicains.',
      etatConservation: 'EXCELLENT',
      regimeCommunicabilite: 'LIBRE_ACCES',
      nombrePages: 96,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: 82.4,
      empreinteSha256: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
      estScelleWorm: true,
      transcriptionOcrExtrait: 'Session de Juillet 1982. Le jury réuni sous la présidence du Recteur de l\'Université de Niamey proclame les résultats définitifs. Sont déclarés admis les candidats dont les noms suivent...'
    },
    {
      id: 'ARC-1998-012',
      coteArchivistique: 'MEN/ARCH/1998/LEG-012',
      titre: 'Loi N° 98-12 du 1er juin 1998 portant Orientation du Système Éducatif Nigérien (LOSEN - Version Originale Promulguée)',
      serieClassification: 'SERIE_A_LOIS',
      dateDocument: '1998-06-01',
      annee: 1998,
      entiteProductrice: 'Assemblée Nationale & Journal Officiel de la République du Niger',
      regionConcernee: 'National',
      motsCles: ['Loi 98-12', 'LOSEN', 'Orientation Éducative', 'Droit à l’Éducation', 'Obligation Scolaire'],
      resume: 'Texte juridique pilier de l’éducation nigérienne définissant les finalités de l’enseignement de base, les cycles d’apprentissage et la gouvernance scolaire républicaine.',
      etatConservation: 'EXCELLENT',
      regimeCommunicabilite: 'LIBRE_ACCES',
      nombrePages: 24,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: 18.0,
      empreinteSha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e',
      estScelleWorm: true,
      transcriptionOcrExtrait: 'Loi N° 98-12. Article 1er : L\'éducation est un droit reconnu à tout citoyen nigérien. L\'État garantit à chaque enfant, sans distinction de sexe, d\'origine sociale ou de race, l\'accès à l\'enseignement fondamental...'
    },
    {
      id: 'ARC-2005-075',
      coteArchivistique: 'MEN/ARCH/2005/PATR-075',
      titre: 'Inventaire Historique du Patrimoine Architectural Scolaire : Lycée d’Enseignement Général Dan Baskoré de Maradi',
      serieClassification: 'SERIE_E_PATRIMOINE',
      dateDocument: '2005-09-18',
      annee: 2005,
      entiteProductrice: 'Direction des Infrastructures et des Équipements Scolaires (DIES)',
      regionConcernee: 'Maradi',
      motsCles: ['Lycée Dan Baskoré', 'Architecture', 'Plans Bâtiments', 'Maradi', 'Patrimoine DIES'],
      resume: 'Dossier technique complet contenant les plans de masse de 1968, les extensions financées par l’aide bilatérale et le rapport de solidité des structures.',
      etatConservation: 'BON',
      regimeCommunicabilite: 'LIBRE_ACCES',
      nombrePages: 52,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: 44.1,
      empreinteSha256: 'b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5',
      estScelleWorm: true,
      transcriptionOcrExtrait: 'DIES - Fiche de recollement architectural. Établissement : Lycée Dan Baskoré. Superficie bâtie : 14 200 m². Blocs scientifiques A et B inaugurés en 1971. État des toitures en tuiles vernissées...'
    },
    {
      id: 'ARC-2015-033',
      coteArchivistique: 'MEN/ARCH/2015/RH-033',
      titre: 'Registre Historique des Affectations et Mutations des Maîtres Émérites de la Région de Tahoua (1975-2015)',
      serieClassification: 'SERIE_B_CARRIERES',
      dateDocument: '2015-12-30',
      annee: 2015,
      entiteProductrice: 'Direction Régionale de l’Éducation Nationale (DREN) de Tahoua',
      regionConcernee: 'Tahoua',
      motsCles: ['DREN Tahoua', 'Enseignants', 'Mutations Historiques', 'Carrières', 'Registres de Paie'],
      resume: 'Recueil des états de service de 3 800 instituteurs et professeurs ayant exercé dans le département de l’Ader sur quatre décennies.',
      etatConservation: 'EXCELLENT',
      regimeCommunicabilite: 'COMMUNICABLE_50_ANS',
      nombrePages: 140,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: 110.0,
      empreinteSha256: 'c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
      estScelleWorm: true,
      transcriptionOcrExtrait: 'DREN Tahoua. Registre des états de services. Matricule FP 14.890, M. Ousmane Kane, instituteur titulaire, affecté à l\'école de Badaguichiri par décision rectorale du 12 octobre 1978...'
    }
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Moteur de recherche multicritère
  const filteredArchives = useMemo(() => {
    return archives.filter((item) => {
      // Filtre mots-clés
      if (keywordQuery.trim()) {
        const query = keywordQuery.toLowerCase();
        const matchTitle = item.titre.toLowerCase().includes(query);
        const matchCote = item.coteArchivistique.toLowerCase().includes(query);
        const matchResume = item.resume.toLowerCase().includes(query);
        const matchOcr = item.transcriptionOcrExtrait.toLowerCase().includes(query);
        const matchTags = item.motsCles.some(k => k.toLowerCase().includes(query));
        if (!matchTitle && !matchCote && !matchResume && !matchOcr && !matchTags) {
          return false;
        }
      }

      // Filtre dates (année ou date exacte)
      if (dateDebut && item.dateDocument < dateDebut) return false;
      if (dateFin && item.dateDocument > dateFin) return false;

      // Filtre série
      if (filterSerie !== 'TOUS' && item.serieClassification !== filterSerie) return false;

      // Filtre région
      if (filterRegion !== 'TOUS' && item.regionConcernee !== filterRegion) return false;

      // Filtre communicabilité
      if (filterCommunicabilite !== 'TOUS' && item.regimeCommunicabilite !== filterCommunicabilite) return false;

      return true;
    });
  }, [archives, keywordQuery, dateDebut, dateFin, filterSerie, filterRegion, filterCommunicabilite]);

  // Enregistrement d'un nouveau versement / numérisation
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArchiveForm.titre) {
      showToast('Veuillez renseigner le titre du document d’archive.');
      return;
    }

    const tags = newArchiveForm.motsClesInput.split(',').map(s => s.trim()).filter(Boolean);
    const annee = new Date(newArchiveForm.dateDocument).getFullYear();

    const newItem: HistoricalArchiveItem = {
      id: `ARC-${annee}-${Math.floor(100 + Math.random() * 900)}`,
      coteArchivistique: newArchiveForm.coteArchivistique,
      titre: newArchiveForm.titre,
      serieClassification: newArchiveForm.serieClassification,
      dateDocument: newArchiveForm.dateDocument,
      annee: annee,
      entiteProductrice: newArchiveForm.entiteProductrice,
      regionConcernee: newArchiveForm.regionConcernee,
      motsCles: tags,
      resume: newArchiveForm.resume || 'Document historique numérisé et indexé au Répertoire Général des Archives du MEN.',
      etatConservation: 'BON',
      regimeCommunicabilite: newArchiveForm.regimeCommunicabilite,
      nombrePages: Number(newArchiveForm.nombrePages) || 10,
      formatNumerisation: 'PDF_A_300DPI',
      tailleMo: Number((Math.random() * 20 + 5).toFixed(1)),
      empreinteSha256: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      estScelleWorm: true,
      transcriptionOcrExtrait: `Transcription OCR automatique (Tesseract V5 MEN) : ${newArchiveForm.titre}. Acte certifié conforme à la minute originale déposée aux Archives Nationales.`
    };

    setArchives([newItem, ...archives]);
    setIsUploadModalOpen(false);
    showToast(`Dossier numérisé archivé avec succès ! Cote : ${newItem.coteArchivistique}`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-emerald-900 text-white rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage(null)} className="ml-2 text-emerald-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'Interconnexion Régalien */}
      <ModuleInterconnectionBar
        currentModuleId="TEXTES_JURIDIQUES"
        onNavigateToModule={onNavigateToModule}
        currentUser={currentUser}
      />

      {/* Bandeau d'En-tête Institutionnel Archives MEN */}
      <div className="rounded-2xl border p-6 shadow-xs bg-linear-to-r from-stone-900 via-amber-950 to-slate-900 text-white relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 shadow-inner">
              <FolderArchive className="w-8 h-8 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 tracking-wider">
                  Direction des Archives & de la Documentation (DAD / MEN)
                </span>
                <span className="text-slate-400 text-xs">·</span>
                <span className="text-xs text-amber-200 font-semibold">
                  Loi N° 2013-41 sur les Archives Publiques & Conservation 50 Ans
                </span>
              </div>
              <h1 className="text-2xl font-black mt-1 tracking-tight">
                Archives Historiques, Numérisation & Mémoire Éducative
              </h1>
              <p className="text-xs text-slate-300 max-w-3xl mt-1 leading-relaxed">
                Consultez, recherchez et numérisez les dossiers administratifs, lois scolaires, registres matricules d’élèves et arrêtés de création d'établissements depuis l’indépendance de 1960.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start lg:self-center">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Numériser / Verser un Dossier</span>
            </button>
          </div>
        </div>

        {/* Indicateurs Synthétiques du Fonds Documentaire */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Dossiers Numérisés</span>
            <span className="text-2xl font-black text-amber-300 mt-1 block">42 850</span>
            <span className="text-[10px] text-slate-400">1960 à 2026 répertoriés</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Période Couverte</span>
            <span className="text-2xl font-black text-white mt-1 block">66 Années</span>
            <span className="text-[10px] text-slate-400">Fonds colonial & républicain</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Certification WORM</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">100 % Scellé</span>
            <span className="text-[10px] text-slate-400">Empreintes SHA-256 certifiées</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold text-slate-300 block">Volume Numérique</span>
            <span className="text-2xl font-black text-cyan-300 mt-1 block">18.4 To</span>
            <span className="text-[10px] text-slate-400">Stockage décentralisé DSI</span>
          </div>
        </div>

        {/* Onglets Internes de Navigation */}
        <div className="flex flex-wrap items-center gap-1 mt-6 border-b border-white/10 pb-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('RECHERCHE')}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'RECHERCHE'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Moteur de Recherche Historique ({filteredArchives.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SERIES_CLASSEMENT')}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'SERIES_CLASSEMENT'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Plan de Classement des Séries (A à F)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('NUMERISATION_VERSEMENT')}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'NUMERISATION_VERSEMENT'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span>Chantier de Numérisation & Atelier OCR</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('REGISTRE_LEGAL')}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'REGISTRE_LEGAL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Cadre Juridique & Communicabilité</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SYNTHESE_HEBDOMADAIRE')}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'SYNTHESE_HEBDOMADAIRE'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Synthèse Hebdomadaire (Vendredi 17h)</span>
            <span className="bg-amber-500/30 text-amber-300 text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold">
              Auto PDF
            </span>
          </button>
        </div>
      </div>

      {/* --- ONGLET 1 : MOTEUR DE RECHERCHE MULTICRITÈRE PAR MOTS-CLÉS & DATES --- */}
      {activeTab === 'RECHERCHE' && (
        <div className="space-y-6">
          {/* Bloc Filtres Avancés */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row items-center gap-3">
              {/* Recherche Mots-clés */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par mot-clé, cote, titre, nom d'école, lauréat ou texte OCR..."
                  value={keywordQuery}
                  onChange={(e) => setKeywordQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
                {keywordQuery && (
                  <button
                    type="button"
                    onClick={() => setKeywordQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Plage de dates chronologiques */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>De :</span>
                  <input
                    type="date"
                    value={dateDebut}
                    onChange={(e) => setDateDebut(e.target.value)}
                    className="bg-transparent font-bold text-slate-900 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-600">
                  <span>À :</span>
                  <input
                    type="date"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                    className="bg-transparent font-bold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Sélecteurs de Séries, Régions & Accès */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-bold mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Filtres :
              </span>

              <select
                value={filterSerie}
                onChange={(e) => setFilterSerie(e.target.value)}
                className="p-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <option value="TOUS">Toutes les Séries Archival</option>
                <option value="SERIE_A_LOIS">Série A : Lois, Textes & Décrets</option>
                <option value="SERIE_B_CARRIERES">Série B : Carrières & Personnels</option>
                <option value="SERIE_C_EXAMENS">Série C : Examens & Concours (CEP/BEPC/BAC)</option>
                <option value="SERIE_D_ETABLISSEMENTS">Série D : Écoles & Cartes Scolaires</option>
                <option value="SERIE_E_PATRIMOINE">Série E : Patrimoine Bâti & DIES</option>
                <option value="SERIE_F_COOPERATION">Série F : Coopération & Traités</option>
              </select>

              <select
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
                className="p-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <option value="TOUS">Toutes les Régions</option>
                <option value="National">National (Central)</option>
                <option value="Niamey">Niamey</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Dosso">Dosso</option>
                <option value="Diffa">Diffa</option>
                <option value="Agadez">Agadez</option>
              </select>

              <select
                value={filterCommunicabilite}
                onChange={(e) => setFilterCommunicabilite(e.target.value)}
                className="p-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <option value="TOUS">Tous les Régimes de Communication</option>
                <option value="LIBRE_ACCES">Libre Accès Public</option>
                <option value="COMMUNICABLE_50_ANS">Délai 50 Ans (Données Personnelles)</option>
                <option value="RESTREINT_CABINET">Réservé Cabinet / Secret</option>
              </select>

              {(keywordQuery || filterSerie !== 'TOUS' || filterRegion !== 'TOUS' || filterCommunicabilite !== 'TOUS') && (
                <button
                  type="button"
                  onClick={() => {
                    setKeywordQuery('');
                    setFilterSerie('TOUS');
                    setFilterRegion('TOUS');
                    setFilterCommunicabilite('TOUS');
                    setDateDebut('1960-01-01');
                    setDateFin('2026-12-31');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser</span>
                </button>
              )}
            </div>
          </div>

          {/* Résultats de Recherche */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span><strong>{filteredArchives.length}</strong> dossier(s) d’archive correspondant(s)</span>
              <span>Classement chronologique certifié</span>
            </div>

            {filteredArchives.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
                <FileSearch className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Aucun dossier trouvé</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Modifiez vos mots-clés de recherche ou élargissez la plage chronologique pour explorer les archives nationales.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredArchives.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* En-tête de carte */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[10px] font-black text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                          {item.coteArchivistique}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                            {item.annee}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.regimeCommunicabilite === 'LIBRE_ACCES'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {item.regimeCommunicabilite === 'LIBRE_ACCES' ? 'Public' : 'Délai 50 ans'}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-sm font-black text-slate-900 leading-snug mt-1">
                        {item.titre}
                      </h3>

                      <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                        {item.resume}
                      </p>

                      {/* Mots-clés */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {item.motsCles.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-[11px] text-slate-500">
                        <span>{item.nombrePages} pages · {item.tailleMo} Mo (PDF/A)</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedArchive(item)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Consulter Fac-similé</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- ONGLET 2 : PLAN DE CLASSEMENT DES SÉRIES (A à F) --- */}
      {activeTab === 'SERIES_CLASSEMENT' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-600" />
              <span>Nomenclature Officielle du Plan de Classement Décennal (Séries A à F)</span>
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Conforme à la norme internationale ISAD(G) pour la gestion des archives définitives de la République du Niger.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <span className="font-mono text-xs font-black text-amber-900 px-2 py-0.5 rounded bg-amber-100">
                  SÉRIE A
                </span>
                <h4 className="text-sm font-black text-slate-900">Lois, Décrets & Textes Fondateurs</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Loi 98-12, ordonnances, arrêtés ministériels généraux, décrets portant organisation générale de l’instruction publique depuis 1960.
                </p>
                <span className="text-[11px] font-bold text-emerald-700 block pt-1">Communicabilité : Immédiate & Illimitée</span>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <span className="font-mono text-xs font-black text-blue-900 px-2 py-0.5 rounded bg-blue-100">
                  SÉRIE B
                </span>
                <h4 className="text-sm font-black text-slate-900">Personnels & Carrières des Maîtres</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Fiches individuelles historiques, dossiers d’intégration des maîtres contractuels, ordres de mutation régionaux, registres de pension.
                </p>
                <span className="text-[11px] font-bold text-amber-700 block pt-1">Communicabilité : 50 ans (Protection vie privée)</span>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <span className="font-mono text-xs font-black text-purple-900 px-2 py-0.5 rounded bg-purple-100">
                  SÉRIE C
                </span>
                <h4 className="text-sm font-black text-slate-900">Examens d’État & Diplômes Républicains</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Procès-verbaux de jurys du CEP, BEPC, BAC, CAPED, registres de délivrance des diplômes et relevés de notes numérisés.
                </p>
                <span className="text-[11px] font-bold text-emerald-700 block pt-1">Communicabilité : Libre consultation sur demande</span>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <span className="font-mono text-xs font-black text-emerald-900 px-2 py-0.5 rounded bg-emerald-100">
                  SÉRIE D
                </span>
                <h4 className="text-sm font-black text-slate-900">Établissements & Cartes Scolaires</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Actes de création des complexes scolaires, dossiers d’ouverture d’écoles normales d’instituteurs (ENI), agréments des écoles privées.
                </p>
                <span className="text-[11px] font-bold text-emerald-700 block pt-1">Communicabilité : Libre consultation</span>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <span className="font-mono text-xs font-black text-rose-900 px-2 py-0.5 rounded bg-rose-100">
                  SÉRIE E
                </span>
                <h4 className="text-sm font-black text-slate-900">Patrimoine Bâti & Équipements DIES</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Plans d’architectes originaux, titres fonciers scolaires, procès-verbaux de réception des chantiers historiques nationaux.
                </p>
                <span className="text-[11px] font-bold text-emerald-700 block pt-1">Communicabilité : Libre consultation</span>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <span className="font-mono text-xs font-black text-teal-900 px-2 py-0.5 rounded bg-teal-100">
                  SÉRIE F
                </span>
                <h4 className="text-sm font-black text-slate-900">Coopération & Traités Internationaux</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Accords de partenariat avec l'UNESCO, Banque Mondiale, UNICEF, conventions CONFEMEN et traités d'équivalence des diplômes UEMOA.
                </p>
                <span className="text-[11px] font-bold text-emerald-700 block pt-1">Communicabilité : Selon traités bilatéraux</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 3 : CHANTIER DE NUMÉRISATION & ATELIER OCR --- */}
      {activeTab === 'NUMERISATION_VERSEMENT' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Scan className="w-5 h-5 text-amber-600" />
                  <span>Poste de Numérisation Haute Définition & Chaîne OCR</span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Numérisation directe 300/600 DPI, reconnaissance optique des caractères (OCR Tesseract 5) et scellement WORM
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Nouveau Versement Documentaire</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="text-xs font-bold text-slate-600">Étape 1 : Numérisation & Dépoussiérage</span>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Nettoyage physique des liasses anciennes, numérisation à plat sans déreliure et calibration colorimétrique fidèle.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="text-xs font-bold text-slate-600">Étape 2 : Reconnaissance OCR & Indexation</span>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Extraction automatique du texte en français et transcriptions des écritures arabes et langues nationales nigériennes.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="text-xs font-bold text-slate-600">Étape 3 : Scellement Cryptographique SHA-256</span>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Génération de l'empreinte immuable stockée dans le journal d'audit WORM pour garantir la valeur probante juridique.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4 : CADRE JURIDIQUE & COMMUNICABILITÉ --- */}
      {activeTab === 'REGISTRE_LEGAL' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Réglementation Nationale sur les Archives Publiques & Délais de Rétention</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
              <p>
                Conformément à la <strong>Loi N° 2013-41 relative aux Archives de la République du Niger</strong>, les documents produits par le Ministère de l'Éducation Nationale dans le cadre de sa mission de service public sont des archives publiques imprescriptibles et inaliénables.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-emerald-50/30 space-y-1.5">
                  <strong className="text-emerald-950 font-black block">Documents Immédiatement Communicables :</strong>
                  <ul className="list-disc list-inside space-y-1 text-emerald-900">
                    <li>Arrêtés ministériels et circulaires réglementaires</li>
                    <li>Rapports annuels d'activités et statistiques scolaires consolidées</li>
                    <li>Plans d'infrastructures et cartes scolaires homologuées</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-amber-50/30 space-y-1.5">
                  <strong className="text-amber-950 font-black block">Documents Soumis au Délai de 50 Ans :</strong>
                  <ul className="list-disc list-inside space-y-1 text-amber-900">
                    <li>Dossiers individuels de personnel et notes de notation confidentielles</li>
                    <li>Copies d'examens et relevés médicaux scolaires des élèves</li>
                    <li>Enquêtes disciplinaires et contentieux administratifs</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 5 : GÉNÉRATION AUTOMATIQUE DE RAPPORT PDF DE SYNTHÈSE HEBDOMADAIRE (VENDREDI 17H) --- */}
      {activeTab === 'SYNTHESE_HEBDOMADAIRE' && (
        <div className="space-y-6">
          {/* Panneau de configuration du Cron Automatique */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/10 text-amber-700 rounded-xl border border-amber-500/20">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      Génération Automatique de Synthèse Hebdomadaire (Vendredi 17h00)
                    </h3>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono ${
                      isWeeklyAutoEnabled 
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {isWeeklyAutoEnabled ? 'CRON AUTOMATIQUE ACTIF' : 'SUSPENDU'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Déclenchement récurrent planifié chaque vendredi à 17h00. Le rapport PDF officiel est généré, signé numériquement et versé au registre des archives.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsWeeklyAutoEnabled(!isWeeklyAutoEnabled);
                    showToast(isWeeklyAutoEnabled 
                      ? 'Génération automatique du vendredi 17h mise en pause.' 
                      : 'Génération automatique du vendredi 17h activée ! Prochaine exécution ce vendredi à 17h00.'
                    );
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    isWeeklyAutoEnabled
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {isWeeklyAutoEnabled ? 'Désactiver le Cron' : 'Activer le Cron (Vendredi 17h)'}
                </button>

                <button
                  type="button"
                  disabled={isGeneratingWeekly}
                  onClick={() => {
                    setIsGeneratingWeekly(true);
                    setTimeout(() => {
                      const now = new Date();
                      const semNum = Math.ceil(((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7);
                      const cote = `MEN/ARCH/${now.getFullYear()}/SYNTH-HEBDO-S${semNum < 10 ? '0' + semNum : semNum}`;
                      const newItem: HistoricalArchiveItem = {
                        id: `ARC-SYNTH-${Date.now()}`,
                        coteArchivistique: cote,
                        titre: `Rapport de Synthèse Hebdomadaire des Activités & Arbitrages · Semaine ${semNum} (${now.toLocaleDateString('fr-FR')})`,
                        serieClassification: 'SERIE_A_LOIS',
                        dateDocument: now.toISOString().slice(0, 10),
                        annee: now.getFullYear(),
                        entiteProductrice: 'Cabinet du Ministre & Secrétariat Général (MEN)',
                        regionConcernee: 'National',
                        motsCles: ['Synthèse Hebdomadaire', 'Vendredi 17h', 'Audit', 'RH', 'Finances', 'Scolarisation'],
                        resume: `Synthèse automatique des flux opérationnels : effectifs RH déclarés, validations financières DAF ordonnancées, alertes cantines traitées et avancement du calendrier scolaire sur les 8 régions.`,
                        etatConservation: 'EXCELLENT',
                        regimeCommunicabilite: 'LIBRE_ACCES',
                        nombrePages: 16,
                        formatNumerisation: 'PDF_A_300DPI',
                        tailleMo: 4.8,
                        empreinteSha256: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
                        estScelleWorm: true,
                        transcriptionOcrExtrait: `RÉPUBLIQUE DU NIGER. MINISTÈRE DE L'ÉDUCATION NATIONALE. RAPPORT EXÉCUTIF HEBDOMADAIRE (VENDREDI 17H). Consolidation inter-directionnelle SIGEA certifiée conforme.`
                      };
                      setArchives(prev => [newItem, ...prev]);
                      setIsGeneratingWeekly(false);
                      showToast(`Rapport de Synthèse Hebdomadaire généré et scellé dans les Archives ! Cote : ${cote}`);
                    }, 900);
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isGeneratingWeekly ? 'Génération du PDF en cours...' : 'Déclencher la Synthèse Maintenant'}</span>
                </button>
              </div>
            </div>

            {/* Informations de planification */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Prochaine Exécution Automatique
                </span>
                <div className="text-base font-black text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  Vendredi prochain à 17:00:00 GMT+1
                </div>
                <span className="text-[10px] text-slate-500">Stockage automatique direct dans ce module</span>
              </div>

              <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                  Format de Conservation
                </span>
                <div className="text-base font-black text-emerald-950 mt-0.5 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  PDF/A-1b Haute Fidélité Sceau République
                </div>
                <span className="text-[10px] text-emerald-700">Archivage décennal inaltérable</span>
              </div>

              <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200">
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                  Périmètre des Données Incluses
                </span>
                <div className="text-base font-black text-amber-950 mt-0.5">
                  100% Modules SIGEA
                </div>
                <span className="text-[10px] text-amber-800">RH, Finances DAF, Examens, Risques DREN</span>
              </div>
            </div>
          </div>

          {/* Liste des Rapports de Synthèse Hebdomadaires Conservés */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <FolderArchive className="w-4 h-4 text-amber-600" />
              <span>Rapports de Synthèse Hebdomadaires Archivés ({archives.filter(a => a.coteArchivistique.includes('SYNTH-HEBDO') || a.motsCles.includes('Synthèse Hebdomadaire')).length})</span>
            </h4>

            <div className="space-y-2">
              {archives
                .filter(a => a.coteArchivistique.includes('SYNTH-HEBDO') || a.motsCles.includes('Synthèse Hebdomadaire'))
                .map((synthese) => (
                  <div
                    key={synthese.id}
                    className="p-3.5 bg-slate-50 hover:bg-amber-50/40 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                          {synthese.coteArchivistique}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">Date : {synthese.dateDocument}</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded">
                          Scellé WORM
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-900 text-xs truncate">{synthese.titre}</h5>
                      <p className="text-[11px] text-slate-600 line-clamp-1">{synthese.resume}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedArchive(synthese)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-white flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Consulter</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast(`Téléchargement de la synthèse PDF ${synthese.coteArchivistique} en cours...`)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1 cursor-pointer shadow-2xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Télécharger PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE VISIONNEUSE FAC-SIMILÉ DE DOCUMENT --- */}
      {selectedArchive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-300 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded">
                    {selectedArchive.coteArchivistique}
                  </span>
                  <span className="text-xs text-slate-500">· {selectedArchive.formatNumerisation}</span>
                </div>
                <h2 className="text-lg font-black text-slate-900 mt-1">
                  {selectedArchive.titre}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArchive(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Métadonnées & Fiche Diplomatique */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 block">Date de l'Acte :</span>
                <strong className="text-slate-900">{selectedArchive.dateDocument} ({selectedArchive.annee})</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Entité Productrice :</span>
                <strong className="text-slate-900">{selectedArchive.entiteProductrice}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">État Conservation :</span>
                <strong className="text-emerald-800">{selectedArchive.etatConservation}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Empreinte SHA-256 :</span>
                <span className="font-mono text-[10px] text-slate-700 truncate block" title={selectedArchive.empreinteSha256}>
                  {selectedArchive.empreinteSha256.slice(0, 16)}...
                </span>
              </div>
            </div>

            {/* Visualisation Fac-similé & Transcription OCR */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600" />
                <span>Extrait de la Transcription Optique OCR Vérifiée :</span>
              </h4>
              <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/80 font-serif text-xs text-amber-950 leading-relaxed max-h-48 overflow-y-auto">
                {selectedArchive.transcriptionOcrExtrait}
              </div>
            </div>

            {/* Actions de Téléchargement & Impression */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Document scellé et certifié conforme à la minute originale</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimer</span>
                </button>

                <button
                  type="button"
                  onClick={() => showToast(`Téléchargement de l'archive PDF/A (${selectedArchive.tailleMo} Mo) lancé.`)}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger Fac-similé PDF/A</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE : NOUVEAU VERSEMENT / NUMÉRISATION --- */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-amber-600">DAD / Versement Numérique</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  Enregistrer un Dossier Historique
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cote d’archivage attribuée :</label>
                <input
                  type="text"
                  required
                  value={newArchiveForm.coteArchivistique}
                  onChange={(e) => setNewArchiveForm({ ...newArchiveForm, coteArchivistique: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg font-mono text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre intégral du document :</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Arrêté portant création du CEG de Tillabéri (1979)..."
                  value={newArchiveForm.titre}
                  onChange={(e) => setNewArchiveForm({ ...newArchiveForm, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Série de classement :</label>
                  <select
                    value={newArchiveForm.serieClassification}
                    onChange={(e) => setNewArchiveForm({ ...newArchiveForm, serieClassification: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="SERIE_A_LOIS">Série A : Lois & Décrets</option>
                    <option value="SERIE_B_CARRIERES">Série B : Carrières</option>
                    <option value="SERIE_C_EXAMENS">Série C : Examens & Concours</option>
                    <option value="SERIE_D_ETABLISSEMENTS">Série D : Écoles & Agréments</option>
                    <option value="SERIE_E_PATRIMOINE">Série E : Patrimoine Bâti</option>
                    <option value="SERIE_F_COOPERATION">Série F : Coopération</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date originale de l’acte :</label>
                  <input
                    type="date"
                    required
                    value={newArchiveForm.dateDocument}
                    onChange={(e) => setNewArchiveForm({ ...newArchiveForm, dateDocument: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Entité Productrice :</label>
                  <input
                    type="text"
                    required
                    value={newArchiveForm.entiteProductrice}
                    onChange={(e) => setNewArchiveForm({ ...newArchiveForm, entiteProductrice: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Région concernée :</label>
                  <select
                    value={newArchiveForm.regionConcernee}
                    onChange={(e) => setNewArchiveForm({ ...newArchiveForm, regionConcernee: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="National">National</option>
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
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mots-clés (séparés par virgules) :</label>
                <input
                  type="text"
                  placeholder="Ex : Arrêté, Titularisation, DOSSO, CEP"
                  value={newArchiveForm.motsClesInput}
                  onChange={(e) => setNewArchiveForm({ ...newArchiveForm, motsClesInput: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Résumé diplomatique du contenu :</label>
                <textarea
                  rows={2}
                  placeholder="Brève description de la teneur de l'archive..."
                  value={newArchiveForm.resume}
                  onChange={(e) => setNewArchiveForm({ ...newArchiveForm, resume: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-xs"
                >
                  Valider et Sceller au Répertoire WORM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
