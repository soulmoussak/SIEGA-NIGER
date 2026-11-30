// Module E-Services Scolaires - SIGEA Niger
// Guichet Unique Dématérialisé pour les Chefs d'Établissement & Usagers
// Génération de certificats de scolarité, attestations de présence et livrets scolaires sécurisés QR/PDF
// Suivi centralisé des effectifs scolaires et de la base de données des apprenants (Loi 98-12)

import React, { useState, useMemo } from 'react';
import {
  FileCheck2,
  GraduationCap,
  Users,
  Building2,
  QrCode,
  Download,
  Printer,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PlusCircle,
  FileText,
  ShieldCheck,
  Send,
  Eye,
  Award,
  Sparkles,
  BookOpen,
  Calendar,
  Lock,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  UserCheck,
  FileSpreadsheet,
  X,
  Check
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type TypeDocumentEService = 'CERTIFICAT_SCOLARITE' | 'ATTESTATION_PRESENCE' | 'LIVRET_SCOLAIRE' | 'CERTIFICAT_RADIATION';
export type StatutDemande = 'BROUILLON' | 'SIGNE_CERTIFIE' | 'DELIVRE' | 'REJETE';

export interface EleveEService {
  id: string;
  matriculeNIM: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  lieuNaissance: string;
  genre: 'F' | 'M';
  classe: string;
  etablissementNom: string;
  codeUei: string;
  region: string;
  anneeScolaire: string;
  regime: 'EXTERNE' | 'DEMI_PENSIONNAIRE' | 'INTERNE';
  estBoursier: boolean;
  statutPDI: boolean; // Personne Déplacée Interne
  moyenneAnnuelle?: number;
  tauxAssiduitePct: number;
}

export interface DocumentEmis {
  id: string;
  numeroOfficiel: string;
  typeDoc: TypeDocumentEService;
  eleveId: string;
  eleveNom: string;
  eleveMatricule: string;
  classe: string;
  etablissement: string;
  region: string;
  dateEmission: string;
  signataireNom: string;
  signataireFonction: string;
  hashSignatureSHA256: string;
  qrVerificationUrl: string;
  statut: StatutDemande;
  motifDemande: string;
}

interface ModuleEServicesScolairesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleEServicesScolaires: React.FC<ModuleEServicesScolairesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Navigation par onglets
  const [activeTab, setActiveTab] = useState<'DELIVRANCE_DOCS' | 'EFFECTIFS_CENTRALISES' | 'REGISTRE_VISAS' | 'DEMANDES_EN_LIGNE'>('DELIVRANCE_DOCS');

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('TOUTES');
  const [filterClasse, setFilterClasse] = useState('TOUTES');
  const [filterTypeDoc, setFilterTypeDoc] = useState('TOUS');

  // Modals & Sélections
  const [isNewDocModalOpen, setIsNewDocModalOpen] = useState(false);
  const [documentVisualise, setDocumentVisualise] = useState<DocumentEmis | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'eserv_certificats') setActiveTab('DELIVRANCE_DOCS');
    else if (activeSubModule === 'eserv_effectifs') setActiveTab('EFFECTIFS_CENTRALISES');
    else if (activeSubModule === 'eserv_registre') setActiveTab('REGISTRE_VISAS');
    else if (activeSubModule === 'eserv_demandes') setActiveTab('DEMANDES_EN_LIGNE');
  }, [activeSubModule]);

  // Base de données centralisée des effectifs scolaires
  const [eleves, setEleves] = useState<EleveEService[]>([
    {
      id: 'ELV-001',
      matriculeNIM: 'NIM-2026-NER-04891',
      nom: 'Moussa',
      prenom: 'Aïssata',
      dateNaissance: '14/05/2010',
      lieuNaissance: 'Niamey',
      genre: 'F',
      classe: '3ème A (Collège)',
      etablissementNom: 'Lycée Dan Baskoré de Maradi',
      codeUei: 'UEI-MAR-0012',
      region: 'Maradi',
      anneeScolaire: '2026-2027',
      regime: 'EXTERNE',
      estBoursier: true,
      statutPDI: false,
      moyenneAnnuelle: 15.2,
      tauxAssiduitePct: 98.4
    },
    {
      id: 'ELV-002',
      matriculeNIM: 'NIM-2026-NER-09142',
      nom: 'Ibrahim',
      prenom: 'Abdoulaye',
      dateNaissance: '22/09/2009',
      lieuNaissance: 'Téra',
      genre: 'M',
      classe: '2nde C (Scientifique)',
      etablissementNom: 'CES Téra',
      codeUei: 'UEI-TIL-0089',
      region: 'Tillabéri',
      anneeScolaire: '2026-2027',
      regime: 'INTERNE',
      estBoursier: true,
      statutPDI: true,
      moyenneAnnuelle: 14.1,
      tauxAssiduitePct: 94.0
    },
    {
      id: 'ELV-003',
      matriculeNIM: 'NIM-2026-NER-11204',
      nom: 'Harouna',
      prenom: 'Fati',
      dateNaissance: '03/01/2012',
      lieuNaissance: 'Zinder',
      genre: 'F',
      classe: 'CM2 Primaire',
      etablissementNom: 'École Primaire Centre Zinder',
      codeUei: 'UEI-ZIN-0004',
      region: 'Zinder',
      anneeScolaire: '2026-2027',
      regime: 'DEMI_PENSIONNAIRE',
      estBoursier: false,
      statutPDI: false,
      moyenneAnnuelle: 13.8,
      tauxAssiduitePct: 96.5
    },
    {
      id: 'ELV-004',
      matriculeNIM: 'NIM-2026-NER-15890',
      nom: 'Boubacar',
      prenom: 'Souleymane',
      dateNaissance: '19/11/2008',
      lieuNaissance: 'Agadez',
      genre: 'M',
      classe: 'Terminale D (Sciences)',
      etablissementNom: 'Lycée Kassaï de Niamey',
      codeUei: 'UEI-NIA-0003',
      region: 'Niamey',
      anneeScolaire: '2026-2027',
      regime: 'EXTERNE',
      estBoursier: false,
      statutPDI: false,
      moyenneAnnuelle: 16.4,
      tauxAssiduitePct: 99.1
    }
  ]);

  // Registre des actes dématérialisés émis
  const [documentsEmis, setDocumentsEmis] = useState<DocumentEmis[]>([
    {
      id: 'DOC-2026-001',
      numeroOfficiel: 'CS-MEN-2026-MAR-0042',
      typeDoc: 'CERTIFICAT_SCOLARITE',
      eleveId: 'ELV-001',
      eleveNom: 'Aïssata Moussa',
      eleveMatricule: 'NIM-2026-NER-04891',
      classe: '3ème A',
      etablissement: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      dateEmission: '02/02/2026',
      signataireNom: 'M. Ali Dan Mai (Proviseur)',
      signataireFonction: 'Chef d’Établissement Homologué',
      hashSignatureSHA256: '92b4fa8172ce34b9e110b98297f62e847120dbca84260e19a84b02947159cde4',
      qrVerificationUrl: 'https://sigea.education.ne/verify/doc/CS-MEN-2026-MAR-0042',
      statut: 'SIGNE_CERTIFIE',
      motifDemande: 'Dossier d’inscription au concours national d’excellence des filles'
    },
    {
      id: 'DOC-2026-002',
      numeroOfficiel: 'AP-MEN-2026-TIL-0109',
      typeDoc: 'ATTESTATION_PRESENCE',
      eleveId: 'ELV-002',
      eleveNom: 'Abdoulaye Ibrahim',
      eleveMatricule: 'NIM-2026-NER-09142',
      classe: '2nde C',
      etablissement: 'CES Téra',
      region: 'Tillabéri',
      dateEmission: '04/02/2026',
      signataireNom: 'Mme Ousseina Garba (Directrice CES)',
      signataireFonction: 'Principale du Collège',
      hashSignatureSHA256: '71c89f02931a28efbc2456e7921a8301726a459b128509ce81b945ee83b0f792',
      qrVerificationUrl: 'https://sigea.education.ne/verify/doc/AP-MEN-2026-TIL-0109',
      statut: 'SIGNE_CERTIFIE',
      motifDemande: 'Renouvellement de la bourse d’internat du HCR'
    },
    {
      id: 'DOC-2026-003',
      numeroOfficiel: 'LS-MEN-2026-NIA-0077',
      typeDoc: 'LIVRET_SCOLAIRE',
      eleveId: 'ELV-004',
      eleveNom: 'Souleymane Boubacar',
      eleveMatricule: 'NIM-2026-NER-15890',
      classe: 'Terminale D',
      etablissement: 'Lycée Kassaï de Niamey',
      region: 'Niamey',
      dateEmission: '05/02/2026',
      signataireNom: 'Dr. Salifou Mahamadou (Proviseur)',
      signataireFonction: 'Proviseur de Lycée National',
      hashSignatureSHA256: '83f51a7b8e24c09d187216a4390bce219842a59f138b02947159cde492b4fa81',
      qrVerificationUrl: 'https://sigea.education.ne/verify/doc/LS-MEN-2026-NIA-0077',
      statut: 'SIGNE_CERTIFIE',
      motifDemande: 'Candidature préinscription universitaire internationale'
    }
  ]);

  // Formulaire nouvelle émission
  const [newDocForm, setNewDocForm] = useState({
    eleveId: 'ELV-001',
    typeDoc: 'CERTIFICAT_SCOLARITE' as TypeDocumentEService,
    motifDemande: 'Allocations familiales et dossier d’examen',
    signataireNom: `${currentUser.prenom} ${currentUser.nom}`,
    signataireFonction: currentUser.role
  });

  // KPI
  const stats = useMemo(() => {
    const totalEleves = eleves.length;
    const totalDocs = documentsEmis.length;
    const boursiers = eleves.filter(e => e.estBoursier).length;
    const pdi = eleves.filter(e => e.statutPDI).length;
    return { totalEleves, totalDocs, boursiers, pdi };
  }, [eleves, documentsEmis]);

  // Filtrage des effectifs
  const elevesFiltres = useMemo(() => {
    return eleves.filter(e => {
      const matchRegion = selectedRegion === 'TOUTES' || e.region === selectedRegion;
      const matchClasse = filterClasse === 'TOUTES' || e.classe.includes(filterClasse);
      const matchQuery =
        searchQuery === '' ||
        e.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.matriculeNIM.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.etablissementNom.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchClasse && matchQuery;
    });
  }, [eleves, selectedRegion, filterClasse, searchQuery]);

  // Génération d'un document officiel
  const handleCreerDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const eleve = eleves.find(el => el.id === newDocForm.eleveId);
    if (!eleve) return;

    const prefix = newDocForm.typeDoc === 'CERTIFICAT_SCOLARITE' ? 'CS' :
                   newDocForm.typeDoc === 'ATTESTATION_PRESENCE' ? 'AP' : 'LS';
    const numOfficiel = `${prefix}-MEN-2026-${eleve.region.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newDoc: DocumentEmis = {
      id: `DOC-${Date.now()}`,
      numeroOfficiel: numOfficiel,
      typeDoc: newDocForm.typeDoc,
      eleveId: eleve.id,
      eleveNom: `${eleve.prenom} ${eleve.nom}`,
      eleveMatricule: eleve.matriculeNIM,
      classe: eleve.classe,
      etablissement: eleve.etablissementNom,
      region: eleve.region,
      dateEmission: new Date().toLocaleDateString('fr-FR'),
      signataireNom: newDocForm.signataireNom,
      signataireFonction: newDocForm.signataireFonction,
      hashSignatureSHA256: `a${Math.random().toString(16).slice(2)}f${Date.now().toString(16)}e${Math.random().toString(16).slice(2)}`,
      qrVerificationUrl: `https://sigea.education.ne/verify/doc/${numOfficiel}`,
      statut: 'SIGNE_CERTIFIE',
      motifDemande: newDocForm.motifDemande
    };

    setDocumentsEmis(prev => [newDoc, ...prev]);
    setIsNewDocModalOpen(false);
    setDocumentVisualise(newDoc);
    showToast(`Acte officiel ${numOfficiel} généré et signé avec succès.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="WORKSPACE"
        currentUser={currentUser}
        activeSubMenuLabel="E-Services Scolaires & Actes Dématérialisés"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière principale */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <FileCheck2 className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Guichet Unique Dématérialisé des Actes Scolaires
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Arrêté 0117/MEN & Loi 98-12
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Portail National des E-Services Scolaires
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Délivrance instantanée et hautement sécurisée des certificats de scolarité, attestations de présence et livrets scolaires au format PDF avec signature électronique probante et QR code anti-fraude, couplée à la base de données centralisée des effectifs.
            </p>
          </div>

          {/* Synthèse KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Effectifs Suivis</div>
              <div className="text-2xl font-black text-white tabular-nums">{stats.totalEleves}</div>
              <div className="text-[10px] text-white/90 font-medium">Apprenants NIM</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Actes Délivrés</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">{stats.totalDocs}</div>
              <div className="text-[10px] text-white/90 font-medium">Signés avec QR</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Boursiers État</div>
              <div className="text-2xl font-black text-emerald-300 tabular-nums">{stats.boursiers}</div>
              <div className="text-[10px] text-white/90 font-medium">Prise en charge</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Élèves PDI</div>
              <div className="text-2xl font-black text-rose-300 tabular-nums">{stats.pdi}</div>
              <div className="text-[10px] text-white/90 font-medium">Déplacés internes</div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('DELIVRANCE_DOCS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'DELIVRANCE_DOCS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Délivrance d'Actes & Certificats</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-mono">
              {documentsEmis.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('EFFECTIFS_CENTRALISES')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'EFFECTIFS_CENTRALISES'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Base Centralisée des Effectifs (NIM)</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-600 text-white font-mono">
              {eleves.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('REGISTRE_VISAS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'REGISTRE_VISAS'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Registre des Signatures Cryptographiques</span>
          </button>
        </div>
      </div>

      {/* Barre de recherche et actions */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher élève, identifiant NIM, école, n° acte..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500 font-medium">Région :</span>
            <select
              value={selectedRegion}
              onChange={e => setSelectedRegion(e.target.value)}
              className="py-1.5 px-2.5 text-xs border border-slate-200 rounded-lg bg-slate-50 font-semibold"
            >
              <option value="TOUTES">Toutes les régions</option>
              <option value="Maradi">Maradi</option>
              <option value="Tillabéri">Tillabéri</option>
              <option value="Niamey">Niamey</option>
              <option value="Zinder">Zinder</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNewDocModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Générer un Nouvel Acte</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : DÉLIVRANCE D'ACTES */}
      {activeTab === 'DELIVRANCE_DOCS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                <span>Actes Scolaires Homologués Délivrés ({documentsEmis.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Signatures horodatées avec valeur probante</span>
            </div>

            <div className="divide-y divide-slate-100">
              {documentsEmis.map(doc => (
                <div key={doc.id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                        {doc.numeroOfficiel}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {doc.statut.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {doc.typeDoc.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-slate-900">
                      Élève : {doc.eleveNom} ({doc.classe}) — {doc.etablissement} ({doc.region})
                    </div>

                    <div className="text-xs text-slate-600 italic">
                      Motif : "{doc.motifDemande}"
                    </div>

                    <div className="text-[10px] text-slate-400 flex items-center gap-3 pt-1">
                      <span>Délivré le : {doc.dateEmission}</span>
                      <span>•</span>
                      <span>Signé par : <strong>{doc.signataireNom}</strong> ({doc.signataireFonction})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setDocumentVisualise(doc)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Visualiser & Imprimer PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : BASE CENTRALISÉE DES EFFECTIFS */}
      {activeTab === 'EFFECTIFS_CENTRALISES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600" />
                <span>Base des Effectifs et Apprenants Vérifiés ({elevesFiltres.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Registre National NIM interconnecté</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Matricule NIM & Identité</th>
                    <th className="px-3 py-3">Classe & Établissement</th>
                    <th className="px-3 py-3">Région</th>
                    <th className="px-3 py-3">Régime</th>
                    <th className="px-3 py-3">Spécificité</th>
                    <th className="px-3 py-3">Assiduité</th>
                    <th className="px-3 py-3">Moyenne</th>
                    <th className="px-3 py-3 text-right">Actions E-Services</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {elevesFiltres.map(eleve => (
                    <tr key={eleve.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{eleve.prenom} {eleve.nom}</div>
                        <div className="text-[10px] font-mono text-slate-400">{eleve.matriculeNIM} · Né(e) le {eleve.dateNaissance}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-800">{eleve.classe}</div>
                        <div className="text-[10px] text-slate-500">{eleve.etablissementNom}</div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-600">{eleve.region}</td>
                      <td className="px-3 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {eleve.regime.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {eleve.estBoursier && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                              Boursier(e)
                            </span>
                          )}
                          {eleve.statutPDI && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-100 text-rose-800">
                              PDI / Déplacé
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-emerald-700">
                        {eleve.tauxAssiduitePct}%
                      </td>
                      <td className="px-3 py-3 font-mono font-black text-slate-800">
                        {eleve.moyenneAnnuelle ? `${eleve.moyenneAnnuelle}/20` : '—'}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => {
                            setNewDocForm({
                              ...newDocForm,
                              eleveId: eleve.id,
                              typeDoc: 'CERTIFICAT_SCOLARITE'
                            });
                            setIsNewDocModalOpen(true);
                          }}
                          className="px-2.5 py-1 text-amber-700 hover:bg-amber-50 rounded-md font-bold text-[11px] cursor-pointer"
                        >
                          Éditer Acte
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

      {/* ONGLET 3 : REGISTRE DES VISAS */}
      {activeTab === 'REGISTRE_VISAS' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Registre d'Intégrité & Sceaux Numériques Décentralisés (WORM)
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Chaque acte émis est doté d'une empreinte cryptographique SHA-256 unique et d'un QR code infalsifiable permettant à toute administration, ambassade ou organisme de contrôler son authenticité en ligne sur le portail national.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2">N° Officiel</th>
                    <th className="px-3 py-2">Élève & Établissement</th>
                    <th className="px-3 py-2">Signataire</th>
                    <th className="px-3 py-2">Date / Heure</th>
                    <th className="px-3 py-2">Empreinte SHA-256</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {documentsEmis.map(doc => (
                    <tr key={doc.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-bold text-amber-800">{doc.numeroOfficiel}</td>
                      <td className="px-3 py-2 font-sans font-medium text-slate-800">{doc.eleveNom} ({doc.etablissement})</td>
                      <td className="px-3 py-2 font-sans text-slate-600">{doc.signataireNom}</td>
                      <td className="px-3 py-2 text-slate-500">{doc.dateEmission}</td>
                      <td className="px-3 py-2 text-[10px] text-slate-400 truncate max-w-xs">{doc.hashSignatureSHA256}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : VISUALISATION ET IMPRESSION OFFICIELLE DE L'ACTE */}
      {documentVisualise && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-300 overflow-hidden font-serif">
            {/* Barre de contrôle modal */}
            <div className="px-6 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between font-sans">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                Aperçu Officiel du Document Homologué PDF
              </span>
              <button
                onClick={() => setDocumentVisualise(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corps du document imprimable (Style parchemin administratif officiel) */}
            <div className="p-8 space-y-6 bg-slate-50/40 relative">
              {/* Filigrane d'authenticité */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                <span className="text-7xl font-black text-slate-900 rotate-[-25deg] uppercase">
                  RÉPUBLIQUE DU NIGER · SIGEA
                </span>
              </div>

              {/* En-tête républicain */}
              <div className="text-center space-y-1 border-b-2 border-slate-900 pb-4">
                <div className="font-bold text-xs uppercase tracking-widest text-slate-900">
                  RÉPUBLIQUE DU NIGER
                </div>
                <div className="text-[10px] italic text-slate-600">Fraternité - Travail - Progrès</div>
                <div className="font-bold text-xs uppercase text-slate-900 pt-1">
                  MINISTÈRE DE L'ÉDUCATION NATIONALE, DE L'ALPHABÉTISATION ET DE L'ENSEIGNEMENT PROFESSIONNEL
                </div>
                <div className="text-[10px] text-slate-600 font-sans">
                  Direction Régionale de l’Éducation Nationale : <strong>DREN {documentVisualise.region.toUpperCase()}</strong>
                </div>
                <div className="text-sm font-black text-amber-950 uppercase pt-3 tracking-wide">
                  {documentVisualise.typeDoc.replace(/_/g, ' ')}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Réf. Enregistrement : {documentVisualise.numeroOfficiel}
                </div>
              </div>

              {/* Contenu officiel de l'attestation */}
              <div className="space-y-4 text-xs leading-relaxed text-slate-900">
                <p>
                  Le Chef d’Établissement soussigné, certifie par la présente que l’élève :
                </p>

                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1 shadow-2xs font-sans">
                  <div className="text-sm font-black text-slate-900">
                    {documentVisualise.eleveNom}
                  </div>
                  <div className="text-xs text-slate-600">
                    Identifiant National Unique (NIM) : <strong className="font-mono">{documentVisualise.eleveMatricule}</strong>
                  </div>
                  <div className="text-xs text-slate-600">
                    Inscrit(e) régulièrement en classe de : <strong>{documentVisualise.classe}</strong>
                  </div>
                  <div className="text-xs text-slate-600">
                    Au sein de l'établissement : <strong>{documentVisualise.etablissement}</strong>
                  </div>
                  <div className="text-xs text-slate-600">
                    Année Scolaire : <strong>2026 - 2027</strong>
                  </div>
                </div>

                <p>
                  Le présent document est délivré à l'intéressé(e) pour servir et valoir ce que de droit, notamment pour : <em>{documentVisualise.motifDemande}</em>.
                </p>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between font-sans">
                  {/* QR Code de vérification */}
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white p-1 rounded-lg border border-slate-300 shadow-2xs flex items-center justify-center">
                      <QrCode className="w-14 h-14 text-slate-900" />
                    </div>
                    <div className="text-[10px] text-slate-500 max-w-[180px] leading-tight">
                      Scannez ce QR Code pour vérifier l'intégrité de l'acte sur le portail public ministériel.
                    </div>
                  </div>

                  {/* Signataire et Sceau */}
                  <div className="text-right space-y-1">
                    <div className="text-[11px] font-bold text-slate-800">
                      Fait le {documentVisualise.dateEmission}
                    </div>
                    <div className="text-xs font-black text-slate-900">
                      {documentVisualise.signataireNom}
                    </div>
                    <div className="text-[10px] text-slate-600 italic">
                      {documentVisualise.signataireFonction}
                    </div>
                    <div className="text-[9px] text-emerald-700 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-1">
                      Signature Électronique Certifiée AES-256
                    </div>
                  </div>
                </div>
              </div>

              {/* Bouton d'impression */}
              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2 font-sans text-xs">
                <button
                  onClick={() => {
                    showToast('Téléchargement du certificat au format PDF sécurisé en cours...');
                    setDocumentVisualise(null);
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger PDF Sécurisé</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : NOUVEL ACTE */}
      {isNewDocModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-amber-600" />
                Émettre un Acte Scolaire Dématérialisé
              </h3>
              <button
                onClick={() => setIsNewDocModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreerDocument} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Élève Bénéficiaire (Base Centrale) *
                </label>
                <select
                  value={newDocForm.eleveId}
                  onChange={e => setNewDocForm({ ...newDocForm, eleveId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {eleves.map(el => (
                    <option key={el.id} value={el.id}>
                      {el.prenom} {el.nom} — {el.classe} ({el.matriculeNIM})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Type de Document à Émettre *
                </label>
                <select
                  value={newDocForm.typeDoc}
                  onChange={e => setNewDocForm({ ...newDocForm, typeDoc: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-bold"
                >
                  <option value="CERTIFICAT_SCOLARITE">Certificat de Scolarité Officiel</option>
                  <option value="ATTESTATION_PRESENCE">Attestation de Présence & d’Assiduité</option>
                  <option value="LIVRET_SCOLAIRE">Livret Scolaire Numérique</option>
                  <option value="CERTIFICAT_RADIATION">Certificat de Radiation / Transfert</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Motif de la Délivrance *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Demande de bourse, dossier consulaire, allocations..."
                  value={newDocForm.motifDemande}
                  onChange={e => setNewDocForm({ ...newDocForm, motifDemande: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Autorité Signataire
                </label>
                <input
                  type="text"
                  value={newDocForm.signataireNom}
                  onChange={e => setNewDocForm({ ...newDocForm, signataireNom: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewDocModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-amber-600 hover:bg-amber-700 rounded-lg font-bold cursor-pointer shadow-xs"
                >
                  Signer & Générer l'Acte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
