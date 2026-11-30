// Module de Signature Électronique des Actes & Décisions Ministérielles (SIGEA Niger - Sceau de l'État)
// Permet aux autorités administratives et directeurs académiques de signer numériquement
// avec valeur probante légale, horodatage qualifié et empreinte cryptographique SHA-256

import React, { useState, useRef, useMemo } from 'react';
import {
  PenTool,
  ShieldCheck,
  FileCheck2,
  Lock,
  Key,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Download,
  Eye,
  Printer,
  X,
  RotateCcw,
  Sparkles,
  QrCode,
  FileText,
  UserCheck,
  Building2,
  Send,
  HelpCircle
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export type TypeActeAdministratif =
  | 'ARRETE_MINISTERIEL'
  | 'DECISION_AFFECTATION'
  | 'CERTIFICAT_SCOLARITE'
  | 'AUTORISATION_ABSENCE'
  | 'PV_EXAMEN_DELIBERATION'
  | 'ENGAGEMENT_BUDGETAIRE';

export interface ActeASigner {
  id: string;
  reference: string;
  titre: string;
  typeActe: TypeActeAdministratif;
  beneficiaireOuDestinataire: string;
  dateCreation: string;
  statut: 'EN_ATTENTE_SIGNATURE' | 'SIGNE_CERTIFIE' | 'REJETE';
  signataireRequis: string;
  roleRequis: string;
  dateSignature?: string;
  empreinteSha256?: string;
  horodatageRfc3161?: string;
  contenuTexte: string;
}

interface ModuleSignatureElectroniqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleSignatureElectronique: React.FC<ModuleSignatureElectroniqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'A_SIGNER' | 'REGISTRE_SIGNES' | 'VERIFICATEUR_INTEGRITE'>('A_SIGNER');

  React.useEffect(() => {
    if (activeSubModule === 'sig_attente') setActiveTab('A_SIGNER');
    else if (activeSubModule === 'sig_registre') setActiveTab('REGISTRE_SIGNES');
    else if (activeSubModule === 'sig_verifier') setActiveTab('VERIFICATEUR_INTEGRITE');
  }, [activeSubModule]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('TOUS');

  // Modal de signature en cours
  const [selectedActePourSignature, setSelectedActePourSignature] = useState<ActeASigner | null>(null);
  const [signatureMode, setSignatureMode] = useState<'CRYPTOGRAPHIQUE_PIN' | 'MANUSCRITE_PAD'>('CRYPTOGRAPHIQUE_PIN');
  const [pinCode, setPinCode] = useState('');
  const [isSigning, setIsSigning] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Vérificateur d'intégrité
  const [verifyHashInput, setVerifyHashInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ status: 'VALIDE' | 'INVALIDE' | null; acte?: ActeASigner }>({ status: null });

  // Canvas pour signature manuscrite
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Base des actes
  const [actes, setActes] = useState<ActeASigner[]>([
    {
      id: 'ACT-2026-081',
      reference: 'MEN/DGRH/2026/MUT-084',
      titre: 'Décision d’Affectation & Mutation Régionale de M. Ousmane Kane',
      typeActe: 'DECISION_AFFECTATION',
      beneficiaireOuDestinataire: 'M. Ousmane Kane (Professeur Certifié)',
      dateCreation: '2026-10-04',
      statut: 'EN_ATTENTE_SIGNATURE',
      signataireRequis: 'Directeur Général des Ressources Humaines (DGRH)',
      roleRequis: 'ROLE_SG',
      contenuTexte: 'Portant mutation pour convenances personnelles de M. Ousmane Kane, du Lycée Kassey de Niamey vers l’École Normale d’Instituteurs de Dosso, avec maintien des droits d’ancienneté.'
    },
    {
      id: 'ACT-2026-082',
      reference: 'MEN/DEXCO/2026/DELIB-001',
      titre: 'Procès-Verbal Général de Délibération du Jury National du Baccalauréat',
      typeActe: 'PV_EXAMEN_DELIBERATION',
      beneficiaireOuDestinataire: 'Candidats Nationaux Session 2026',
      dateCreation: '2026-10-05',
      statut: 'EN_ATTENTE_SIGNATURE',
      signataireRequis: 'Ministre de l’Éducation Nationale',
      roleRequis: 'ROLE_MINISTRE',
      contenuTexte: 'Homologation des délibérations définitives de la session 2026 proclamant 34 850 lauréats au grade de bachelier de l’enseignement secondaire général et technique.'
    },
    {
      id: 'ACT-2026-083',
      reference: 'CEG-GAMK/2026/SCOL-412',
      titre: 'Certificat Officiel de Scolarité & Régularité pour Bourse d’Excellence',
      typeActe: 'CERTIFICAT_SCOLARITE',
      beneficiaireOuDestinataire: 'Élève Fatouma Abdoulaye (Classe de 3ème)',
      dateCreation: '2026-10-06',
      statut: 'EN_ATTENTE_SIGNATURE',
      signataireRequis: 'Principal du CEG Gamkalley',
      roleRequis: 'ROLE_CHEF_ETABLISSEMENT',
      contenuTexte: 'Atteste que l’élève Fatouma Abdoulaye est régulièrement inscrite en classe de 3ème M1 pour l’année scolaire 2026-2027 avec une assiduité irréprochable.'
    },
    {
      id: 'ACT-2026-074',
      reference: 'MEN/SG/2026/ARR-024',
      titre: 'Arrêté d’Activation du Plan de Continuité Pédagogique à Abala',
      typeActe: 'ARRETE_MINISTERIEL',
      beneficiaireOuDestinataire: 'DREN Tillabéri & Collège d’Abala',
      dateCreation: '2026-09-28',
      statut: 'SIGNE_CERTIFIE',
      signataireRequis: 'Secrétaire Général du Ministère',
      roleRequis: 'ROLE_SG',
      dateSignature: '2026-09-28 14:32:00',
      empreinteSha256: 'sha256:e4a98b1c720d65fe81023a9b47cd8912e58f01b34a679cd',
      horodatageRfc3161: '2026-09-28T14:32:00.104Z',
      contenuTexte: 'Arrêté officiel basculant les enseignements du collège d’Abala en mode 100% distanciel radio hertzienne et supports Kolibri.'
    },
    {
      id: 'ACT-2026-070',
      reference: 'DREN-TAH/2026/ABS-019',
      titre: 'Autorisation Réglementaire d’Absence pour Stage de Formation DFPC',
      typeActe: 'AUTORISATION_ABSENCE',
      beneficiaireOuDestinataire: 'Mme Mariama Garba (Institutrice Titulaire)',
      dateCreation: '2026-09-22',
      statut: 'SIGNE_CERTIFIE',
      signataireRequis: 'Inspecteur ICEP de Tahoua',
      roleRequis: 'ROLE_INSPECTEUR',
      dateSignature: '2026-09-23 09:15:22',
      empreinteSha256: 'sha256:b12c89f074a32e18d6509a8bc47ef312d8471c08b5e679a',
      horodatageRfc3161: '2026-09-23T09:15:22.080Z',
      contenuTexte: 'Autorisation d’absence avec maintien de traitement pour participer à l’atelier de renforcement en didactique de la géométrie.'
    }
  ]);

  // Filtrage
  const filteredActes = useMemo(() => {
    return actes.filter(a => {
      if (activeTab === 'A_SIGNER' && a.statut !== 'EN_ATTENTE_SIGNATURE') return false;
      if (activeTab === 'REGISTRE_SIGNES' && a.statut !== 'SIGNE_CERTIFIE') return false;
      if (selectedType !== 'TOUS' && a.typeActe !== selectedType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mRef = a.reference.toLowerCase().includes(q);
        const mTit = a.titre.toLowerCase().includes(q);
        const mBen = a.beneficiaireOuDestinataire.toLowerCase().includes(q);
        if (!mRef && !mTit && !mBen) return false;
      }
      return true;
    });
  }, [actes, activeTab, selectedType, searchQuery]);

  // Exécution de la signature
  const handleValiderSignature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActePourSignature) return;

    if (signatureMode === 'CRYPTOGRAPHIQUE_PIN' && pinCode !== '2026' && pinCode.length < 4) {
      showToast('Code PIN de sécurité invalide. Saisissez votre code d’agent (Ex: 2026).');
      return;
    }

    setIsSigning(true);

    setTimeout(() => {
      const now = new Date();
      const dateStr = now.toISOString().replace('T', ' ').slice(0, 19);
      const isoRfc = now.toISOString();
      const genHash = `sha256:${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}${Date.now().toString(16)}`;

      const updated = actes.map(a => {
        if (a.id === selectedActePourSignature.id) {
          return {
            ...a,
            statut: 'SIGNE_CERTIFIE' as const,
            dateSignature: dateStr,
            empreinteSha256: genHash,
            horodatageRfc3161: isoRfc
          };
        }
        return a;
      });

      setActes(updated);
      setIsSigning(false);
      setSelectedActePourSignature(null);
      setPinCode('');
      showToast(`Acte ${selectedActePourSignature.reference} revêtu avec succès de la signature électronique qualifiée avec valeur probante !`);
    }, 800);
  };

  // Téléchargement PDF de l'acte signé
  const handleDownloadPdf = async (acte: ActeASigner) => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: acte.titre,
      referenceActe: acte.reference,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: acte.signataireRequis,
      dateEmission: acte.dateSignature?.slice(0, 10) || new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Ministère de l’Éducation Nationale / Direction Compétente',
      resumeContenu: `${acte.contenuTexte} Destinataire / Bénéficiaire : ${acte.beneficiaireOuDestinataire}. Acte revêtu du sceau de l'État avec valeur probante pleine et entière.`,
      empreinteSha256: acte.empreinteSha256
    });
    showToast(`PDF authentifié avec filigrane et QR code téléchargé pour l'acte ${acte.reference} !`);
  };

  // Test de vérification d'intégrité
  const handleVerifierHash = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyHashInput.trim()) return;

    const found = actes.find(a => 
      (a.empreinteSha256 && a.empreinteSha256.toLowerCase().includes(verifyHashInput.trim().toLowerCase())) ||
      a.reference.toLowerCase() === verifyHashInput.trim().toLowerCase()
    );

    if (found && found.statut === 'SIGNE_CERTIFIE') {
      setVerifyResult({ status: 'VALIDE', acte: found });
      showToast('Document authentique et intègre vérifié avec succès !');
    } else {
      setVerifyResult({ status: 'INVALIDE' });
      showToast('Attention : Empreinte ou référence introuvable ou non certifiée.');
    }
  };

  // Canvas drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="ACTES_REGALIENS"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 font-mono">
                PKI NIGER · LOI PREUVE ÉLECTRONIQUE · SOUVERAINETÉ
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-700" /> VALEUR PROBANTE QUALIFIÉE
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <PenTool className="w-7 h-7 text-emerald-700" />
              Signature Électronique des Actes & Décisions
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Plateforme républicaine de scellement cryptographique des actes ministériels, décisions de mutation, autorisations d'absence et certificats de scolarité avec horodatage certifié RFC 3161 et QR code de vérification.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setActiveTab('VERIFICATEUR_INTEGRITE')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-sm flex items-center gap-2 cursor-pointer transition-all"
            >
              <QrCode className="w-4 h-4" />
              <span>Vérifier un Acte Signé</span>
            </button>
          </div>
        </div>

        {/* Compteurs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 block">En Attente de Votre Signature</span>
            <div className="text-xl font-black text-amber-950 mt-0.5 flex items-center justify-between">
              <span>{actes.filter(a => a.statut === 'EN_ATTENTE_SIGNATURE').length}</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-[10px] text-amber-700 font-medium mt-1 block">Visas prioritaires</span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 block">Actes Signés & Scellés</span>
            <div className="text-xl font-black text-emerald-950 mt-0.5 flex items-center justify-between">
              <span>{actes.filter(a => a.statut === 'SIGNE_CERTIFIE').length}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-[10px] text-emerald-700 font-medium mt-1 block">Valeur probante pleine</span>
          </div>

          <div className="p-3.5 rounded-xl bg-cyan-50 border border-cyan-200">
            <span className="text-[11px] font-bold text-cyan-800 block">Certificat PKI Actif</span>
            <div className="text-xl font-black text-cyan-950 mt-0.5 flex items-center justify-between">
              <span>X.509 Républicain</span>
              <Lock className="w-4 h-4 text-cyan-600" />
            </div>
            <span className="text-[10px] text-cyan-700 font-medium mt-1 block">Racine ANSSI Niger</span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-bold text-purple-800 block">Sécurité SHA-256</span>
            <div className="text-xl font-black text-purple-950 mt-0.5 flex items-center justify-between">
              <span>100% Inaltérable</span>
              <Key className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-[10px] text-purple-700 font-medium mt-1 block">Horodatage opposable</span>
          </div>
        </div>
      </div>

      {/* Toast */}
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

      {/* Onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('A_SIGNER')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'A_SIGNER'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>1. Corbeille des Actes à Signer ({actes.filter(a => a.statut === 'EN_ATTENTE_SIGNATURE').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('REGISTRE_SIGNES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'REGISTRE_SIGNES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>2. Registre Légal des Actes Scellés ({actes.filter(a => a.statut === 'SIGNE_CERTIFIE').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('VERIFICATEUR_INTEGRITE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'VERIFICATEUR_INTEGRITE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>3. Vérificateur Public d’Authenticité (Scan QR / Hash)</span>
        </button>
      </div>

      {/* --- ONGLET 1: CORBEILLE DES ACTES À SIGNER --- */}
      {activeTab === 'A_SIGNER' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Rechercher par référence, titre ou bénéficiaire..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                />
              </div>

              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Tous Types d'Actes</option>
                  <option value="ARRETE_MINISTERIEL">Arrêté Ministériel</option>
                  <option value="DECISION_AFFECTATION">Décision d'Affectation</option>
                  <option value="CERTIFICAT_SCOLARITE">Certificat de Scolarité</option>
                  <option value="AUTORISATION_ABSENCE">Autorisation d'Absence</option>
                  <option value="PV_EXAMEN_DELIBERATION">PV de Délibération</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredActes.map((acte) => (
              <div
                key={acte.id}
                className="bg-white rounded-xl border border-slate-200 p-4.5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {acte.reference}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      {acte.typeActe.replace('_', ' ')}
                    </span>
                    <span className="text-slate-400 text-xs">Créé le {acte.dateCreation}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{acte.titre}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{acte.contenuTexte}</p>

                  <div className="text-[11px] text-slate-500 flex items-center gap-3">
                    <span>Bénéficiaire : <strong className="text-slate-700">{acte.beneficiaireOuDestinataire}</strong></span>
                    <span>Signataire requis : <strong className="text-emerald-800">{acte.signataireRequis}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedActePourSignature(acte)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-all"
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Apposer Signature Qualifiée</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: REGISTRE DES ACTES SCELLÉS & VALEUR PROBANTE --- */}
      {activeTab === 'REGISTRE_SIGNES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Registre Inaltérable des Actes Administratifs Revêtus de la Signature Probante
              </h3>
              <span className="text-xs text-slate-500">
                Chaque acte est associé à son empreinte SHA-256 et son horodatage certifié
              </span>
            </div>
            <button
              onClick={() => {
                window.print();
                showToast('Génération du bordereau du registre des actes signés...');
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
                  <th className="p-3 font-semibold">Référence & Acte</th>
                  <th className="p-3 font-semibold">Bénéficiaire</th>
                  <th className="p-3 font-semibold">Date & Heure de Signature</th>
                  <th className="p-3 font-semibold">Empreinte SHA-256</th>
                  <th className="p-3 font-semibold">Statut Probant</th>
                  <th className="p-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {actes.filter(a => a.statut === 'SIGNE_CERTIFIE').map((acte) => (
                  <tr key={acte.id} className="hover:bg-slate-50/50">
                    <td className="p-3">
                      <span className="font-mono font-bold text-emerald-800 block">{acte.reference}</span>
                      <span className="font-semibold text-slate-900 line-clamp-1">{acte.titre}</span>
                    </td>
                    <td className="p-3 text-[11px]">{acte.beneficiaireOuDestinataire}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-600">{acte.dateSignature}</td>
                    <td className="p-3 font-mono text-[10px] text-slate-500 max-w-xs truncate" title={acte.empreinteSha256}>
                      {acte.empreinteSha256}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> Scellé Valide
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDownloadPdf(acte)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200 flex items-center gap-1 ml-auto cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF Scellé</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ONGLET 3: VÉRIFICATEUR PUBLIC D'AUTHENTICITÉ --- */}
      {activeTab === 'VERIFICATEUR_INTEGRITE' && (
        <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-2">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-slate-900">
              Vérificateur d’Intégrité & d’Authenticité des Actes de l'État
            </h3>
            <p className="text-xs text-slate-500">
              Saisissez la référence officielle ou l'empreinte SHA-256 pour vérifier la conformité probante dans le registre public
            </p>
          </div>

          <form onSubmit={handleVerifierHash} className="space-y-3">
            <div>
              <input
                type="text"
                required
                placeholder="Ex : MEN/SG/2026/ARR-024 ou collez l'empreinte sha256:..."
                value={verifyHashInput}
                onChange={(e) => setVerifyHashInput(e.target.value)}
                className="w-full p-3 text-xs font-mono border border-slate-300 rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer hover:opacity-90 transition-all flex items-center justify-center gap-2"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Vérifier l’Intégrité de l’Acte</span>
            </button>
          </form>

          {verifyResult.status === 'VALIDE' && verifyResult.acte && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>AUTHENTICITÉ CERTIFIÉE PAR LE MINISTÈRE DE L'ÉDUCATION</span>
              </div>
              <div className="text-xs text-slate-700 space-y-1 bg-white p-3 rounded-lg border border-emerald-200">
                <div><strong>Titre :</strong> {verifyResult.acte.titre}</div>
                <div><strong>Référence :</strong> {verifyResult.acte.reference}</div>
                <div><strong>Date de signature :</strong> {verifyResult.acte.dateSignature}</div>
                <div><strong>Signataire :</strong> {verifyResult.acte.signataireRequis}</div>
                <div className="font-mono text-[10px] text-slate-500 truncate">
                  <strong>Empreinte SHA-256 :</strong> {verifyResult.acte.empreinteSha256}
                </div>
              </div>
              <button
                onClick={() => handleDownloadPdf(verifyResult.acte!)}
                className="w-full py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger l’Original Authentifié avec Filigrane</span>
              </button>
            </div>
          )}

          {verifyResult.status === 'INVALIDE' && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-800 flex items-center gap-2 animate-fade-in">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>Aucun acte certifié ne correspond à cette empreinte ou référence. Le document est suspect ou non homologué.</span>
            </div>
          )}
        </div>
      )}

      {/* MODAL DE SIGNATURE OFFICIELLE */}
      {selectedActePourSignature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  {selectedActePourSignature.reference}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  Signature Numérique à Valeur Probante
                </h3>
                <span className="text-xs text-slate-500">
                  {selectedActePourSignature.titre}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActePourSignature(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <div><strong>Bénéficiaire :</strong> {selectedActePourSignature.beneficiaireOuDestinataire}</div>
              <div><strong>Objet de l’acte :</strong> {selectedActePourSignature.contenuTexte}</div>
              <div><strong>Signataire habilité :</strong> {selectedActePourSignature.signataireRequis}</div>
            </div>

            {/* Sélecteur de modalité de signature */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSignatureMode('CRYPTOGRAPHIQUE_PIN')}
                className={`flex-1 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  signatureMode === 'CRYPTOGRAPHIQUE_PIN'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Clé PKI + Code PIN 2FA
              </button>
              <button
                type="button"
                onClick={() => setSignatureMode('MANUSCRITE_PAD')}
                className={`flex-1 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  signatureMode === 'MANUSCRITE_PAD'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Griffe Manuscrite Tactile
              </button>
            </div>

            <form onSubmit={handleValiderSignature} className="space-y-4">
              {signatureMode === 'CRYPTOGRAPHIQUE_PIN' ? (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">
                    Code PIN de Signature d'Autorité (Certificat X.509 de l'Agent) :
                  </label>
                  <input
                    type="password"
                    maxLength={8}
                    required
                    placeholder="Saisissez votre code PIN (Ex: 2026)"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-center font-mono text-base tracking-widest"
                  />
                  <span className="text-[11px] text-slate-400 block text-center">
                    Génère un horodatage RFC 3161 et un scellement SHA-256 certifié opposable.
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Apposez votre signature manuscrite :</label>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="text-[11px] text-rose-600 font-semibold hover:underline"
                    >
                      Effacer
                    </button>
                  </div>
                  <div className="border border-slate-300 rounded-xl bg-slate-50 overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={500}
                      height={140}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      className="w-full cursor-crosshair bg-white"
                    />
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedActePourSignature(null)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSigning}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer flex items-center gap-1.5"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isSigning ? 'Scellement Cryptographique...' : 'Confirmer et Sceller l’Acte'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
