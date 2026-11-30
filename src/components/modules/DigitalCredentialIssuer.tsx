// Module DigitalCredentialIssuer - SIGEA Niger
// Émetteur de Titres Numériques Sécurisés & Vérificateur Anti-Fraude
// Cartes d'Identité Scolaires Numériques (CISN) et Actes Régaliens Certifiés (ARCE)
// Conforme à la Loi 98-12, à l'Arrêté 0117/MEN et aux normes cryptographiques ISO/IEC 7810

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  GraduationCap,
  Building,
  UserCheck,
  Printer,
  Download,
  Search,
  Filter,
  PlusCircle,
  Eye,
  RotateCcw,
  Sparkles,
  Lock,
  Layers,
  FileText,
  Copy,
  Check,
  X,
  ShieldAlert,
  Clock,
  Scan,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Sliders,
  Send,
  Building2,
  Calendar,
  AlertOctagon
} from 'lucide-react';
import { 
  StudentIdCardCredential, 
  MinisterialDocumentCredential, 
  CredentialVerificationResult,
  MinisterialDocType,
  CredentialStatus 
} from '../../types/digitalCredential';
import { DigitalCredentialService } from '../../services/digitalCredentialService';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ELEVES_REF } from '../../data/masterData';

interface DigitalCredentialIssuerProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const DigitalCredentialIssuer: React.FC<DigitalCredentialIssuerProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Navigation interne par onglet
  const [activeTab, setActiveTab] = useState<
    'CARTES_ELEVES' | 'DOCUMENTS_REGALIENS' | 'VERIFICATEUR_SCANNER' | 'REGISTRE_NATIONAL'
  >('CARTES_ELEVES');

  // Synchronisation avec sous-menu éventuel
  useEffect(() => {
    if (activeSubModule === 'cred_cartes') {
      setActiveTab('CARTES_ELEVES');
    } else if (activeSubModule === 'cred_docs') {
      setActiveTab('DOCUMENTS_REGALIENS');
    } else if (activeSubModule === 'cred_scanner') {
      setActiveTab('VERIFICATEUR_SCANNER');
    } else if (activeSubModule === 'cred_registre') {
      setActiveTab('REGISTRE_NATIONAL');
    }
  }, [activeSubModule]);

  // Données de titres
  const [studentCards, setStudentCards] = useState<StudentIdCardCredential[]>([]);
  const [ministerialDocs, setMinisterialDocs] = useState<MinisterialDocumentCredential[]>([]);
  const [selectedStudentCard, setSelectedStudentCard] = useState<StudentIdCardCredential | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<MinisterialDocumentCredential | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Recherche & Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRegion, setFilterRegion] = useState('TOUTES');
  const [filterCycle, setFilterCycle] = useState('TOUS');

  // Modals de création
  const [isNewCardModalOpen, setIsNewCardModalOpen] = useState(false);
  const [isNewDocModalOpen, setIsNewDocModalOpen] = useState(false);
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [revokingTarget, setRevokingTarget] = useState<{ id: string; type: 'STUDENT_ID' | 'MINISTERIAL_DOCUMENT'; title: string } | null>(null);
  const [revocationReason, setRevocationReason] = useState('Perte de la carte physique déclarée par le tuteur');

  // Scanner & Vérificateur interactif
  const [scanInputPayload, setScanInputPayload] = useState('');
  const [verificationResult, setVerificationResult] = useState<CredentialVerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedSerial, setCopiedSerial] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Formulaire d'émission nouvelle carte d'élève
  const [newCardForm, setNewCardForm] = useState({
    selectedEleveId: ELEVES_REF[0]?.id || '',
    ine: ELEVES_REF[0]?.idEleveNational || 'NER-DGE-2026-0005120',
    nom: ELEVES_REF[0]?.nom || 'Moussa',
    prenom: ELEVES_REF[0]?.prenom || 'Hadiza',
    dateNaissance: ELEVES_REF[0]?.dateNaissance || '2016-05-14',
    lieuNaissance: ELEVES_REF[0]?.lieuNaissance || 'Niamey',
    genre: (ELEVES_REF[0]?.genre || 'F') as 'M' | 'F',
    etablissementNom: ELEVES_REF[0]?.etablissementNom || 'École Primaire Château 1',
    codeUEI: 'UEI-NIA-EP-CH1-01',
    classeNom: ELEVES_REF[0]?.classeNom || 'CM2 Section B',
    cycle: 'PRIMAIRE' as const,
    region: 'Niamey',
    departement: 'Niamey 1',
    anneeScolaire: '2026-2027',
    nomTuteur: ELEVES_REF[0]?.nomTuteur || 'M. Moussa Saley',
    contactTuteur: ELEVES_REF[0]?.contactTuteur || '+227 96 44 22 11',
    groupeSanguin: 'O+'
  });

  // Formulaire d'émission nouvel acte ministériel
  const [newDocForm, setNewDocForm] = useState({
    referenceNumero: `ARR-2026-${Math.floor(1000 + Math.random() * 9000)}/MEN/SG`,
    typeDocument: 'ATTESTATION_SCOLARITE' as MinisterialDocType,
    titre: 'Attestation de Réussite & Poursuite d\'Études Supérieures',
    beneficiaireNom: 'Saley Ousmane Mahamadou',
    beneficiaireIdentifiant: 'NER-BAC-2026-0419',
    beneficiaireFonctionOuClasse: 'Lycée Issa Korombé / Terminale Scientifique',
    etablissementOuStructure: 'Lycée Issa Korombé de Niamey',
    region: 'Niamey',
    autoriteSignataireNom: 'Mr Le Ministre de l\'Éducation Nationale',
    autoriteSignataireTitre: 'Ministre de l\'Éducation Nationale, de l\'Alphabétisation et des Langues',
    dateSignature: new Date().toISOString().split('T')[0],
    dateEffet: new Date().toISOString().split('T')[0],
    contenuSynthetique: 'Attestation délivrée à l\'intéressé pour faire valoir ce que de droit en vue de l\'inscription universitaire et des bourses de l\'ANAB.'
  });

  // Chargement des données
  const loadData = async () => {
    setIsLoading(true);
    const [students, docs] = await Promise.all([
      DigitalCredentialService.getAllStudentCredentials(),
      DigitalCredentialService.getAllMinisterialCredentials()
    ]);
    setStudentCards(students);
    setMinisterialDocs(docs);
    if (students.length > 0 && !selectedStudentCard) {
      setSelectedStudentCard(students[0]);
    }
    if (docs.length > 0 && !selectedDoc) {
      setSelectedDoc(docs[0]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSerial(id);
    triggerToast('Identifiant copié dans le presse-papiers.');
    setTimeout(() => setCopiedSerial(null), 2000);
  };

  // Soumission nouvelle carte scolaire
  const handleCreateStudentCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await DigitalCredentialService.issueStudentIdCard(newCardForm, currentUser);
      await loadData();
      setSelectedStudentCard(created);
      setIsNewCardModalOpen(false);
      triggerToast(`Carte scolaire émise avec succès : ${created.securitySerial}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Soumission nouvel acte ministériel
  const handleCreateMinisterialDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await DigitalCredentialService.issueMinisterialDocument(newDocForm, currentUser);
      await loadData();
      setSelectedDoc(created);
      setIsNewDocModalOpen(false);
      triggerToast(`Document certifié émis avec succès : ${created.securitySerial}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Test de vérification QR
  const handleExecuteVerification = async (payloadToVerify?: string) => {
    const payload = payloadToVerify || scanInputPayload;
    if (!payload.trim()) return;

    setIsVerifying(true);
    try {
      const res = await DigitalCredentialService.verifyCredentialPayload(payload);
      setVerificationResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsVerifying(false);
    }
  };

  // Révocation d'un titre
  const handleConfirmRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokingTarget) return;

    await DigitalCredentialService.revokeCredential(
      revokingTarget.id,
      revokingTarget.type,
      revocationReason,
      currentUser
    );
    await loadData();
    setIsRevokeModalOpen(false);
    setRevokingTarget(null);
    triggerToast(`Titre ${revokingTarget.title} révoqué administrativement.`);
  };

  // Cartes filtrées
  const filteredCards = useMemo(() => {
    return studentCards.filter(c => {
      const matchRegion = filterRegion === 'TOUTES' || c.region === filterRegion;
      const matchCycle = filterCycle === 'TOUS' || c.cycle === filterCycle;
      const matchQuery = !searchQuery.trim() || 
        c.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.ine.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.securitySerial.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.etablissementNom.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchCycle && matchQuery;
    });
  }, [studentCards, filterRegion, filterCycle, searchQuery]);

  // Documents filtrés
  const filteredDocs = useMemo(() => {
    return ministerialDocs.filter(d => {
      const matchRegion = filterRegion === 'TOUTES' || d.region === filterRegion;
      const matchQuery = !searchQuery.trim() || 
        d.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.beneficiaireNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.referenceNumero.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.securitySerial.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRegion && matchQuery;
    });
  }, [ministerialDocs, filterRegion, searchQuery]);

  return (
    <div className="space-y-6 font-sans">
      {/* 1. EN-TÊTE RÉPUBLICAIN & STATISTIQUES GLOBALES */}
      <div 
        className="rounded-2xl border p-5 sm:p-6 text-white shadow-xs relative overflow-hidden transition-all"
        style={{ backgroundColor: theme.colors.accentPrimary }}
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#E05A10] via-white to-[#0D8738]"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/20 shadow-xs">
              <QrCode className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black tracking-widest uppercase bg-white/20 px-2 py-0.5 rounded-full text-white">
                  Direction des Systèmes d'Information · DEXCO
                </span>
                <span className="text-[11px] text-amber-200 font-mono hidden sm:inline">
                  Norme Cryptographique WORM & ISO/IEC 7810
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                Émetteur de Titres Numériques Sécurisés (CISN & ARCE)
              </h1>
              <p className="text-xs text-amber-100 max-w-2xl leading-relaxed mt-1">
                Génération de QR codes infalsifiables avec signature numérique SHA-256 pour Cartes Scolaires d'Élèves et Actes Régaliens. Lutte intégrale contre la fraude documentaire et les faux diplômes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsNewCardModalOpen(true)}
              className="px-3.5 py-2 bg-white text-slate-800 hover:bg-amber-50 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-emerald-600" />
              Émettre une Carte Scolaire
            </button>
            <button
              onClick={() => setIsNewDocModalOpen(true)}
              className="px-3.5 py-2 bg-amber-800/80 hover:bg-amber-800 text-white rounded-xl text-xs font-bold shadow-xs border border-white/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4 text-amber-200" />
              Certifier un Acte Légal
            </button>
          </div>
        </div>

        {/* 4 Cartes Métriques Clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-white/15 text-xs">
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-xs">
            <div className="text-[10px] text-amber-200 uppercase font-bold">Cartes Scolaires Émises</div>
            <div className="text-lg font-black text-white mt-0.5">{studentCards.length} Titres CISN</div>
            <div className="text-[10px] text-white/80">100% avec signature HMAC</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-xs">
            <div className="text-[10px] text-amber-200 uppercase font-bold">Actes Régaliens Certifiés</div>
            <div className="text-lg font-black text-white mt-0.5">{ministerialDocs.length} Actes ARCE</div>
            <div className="text-[10px] text-white/80">Arrêtés, relevés BAC, agréments</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-xs">
            <div className="text-[10px] text-amber-200 uppercase font-bold">Intégrité Cryptographique</div>
            <div className="text-lg font-black text-emerald-300 mt-0.5">100% SHA-256</div>
            <div className="text-[10px] text-white/80">Inaltérabilité prouvée WORM</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-xs">
            <div className="text-[10px] text-amber-200 uppercase font-bold">Tentatives de Fraude Bloquées</div>
            <div className="text-lg font-black text-rose-300 mt-0.5">14 Tentatives</div>
            <div className="text-[10px] text-white/80">Détectées lors des examens</div>
          </div>
        </div>
      </div>

      {/* 2. ONGLETS DE NAVIGATION PRINCIPAUX */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full ">
        <button
          onClick={() => setActiveTab('CARTES_ELEVES')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'CARTES_ELEVES'
              ? 'bg-amber-800 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Cartes Scolaires d'Élèves (CISN)</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20">
            {studentCards.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('DOCUMENTS_REGALIENS')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'DOCUMENTS_REGALIENS'
              ? 'bg-amber-800 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Actes & Documents Régaliens (ARCE)</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20">
            {ministerialDocs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('VERIFICATEUR_SCANNER')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'VERIFICATEUR_SCANNER'
              ? 'bg-amber-800 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Scan className="w-4 h-4 text-emerald-400" />
          <span>Scanner & Contrôle Anti-Fraude</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-emerald-100 text-emerald-900 font-black">
            Direct
          </span>
        </button>

        <button
          onClick={() => setActiveTab('REGISTRE_NATIONAL')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'REGISTRE_NATIONAL'
              ? 'bg-amber-800 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Registre d'Émission WORM</span>
        </button>
      </div>

      {/* --- ONGLET 1 : CARTES SCOLAIRES D'ÉLÈVES (CISN) --- */}
      {activeTab === 'CARTES_ELEVES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Colonne Gauche : Liste des Cartes avec filtres */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-600" />
                  Cartes Émises ({filteredCards.length})
                </h3>
                <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  Année 2026-2027
                </span>
              </div>

              {/* Barre de Recherche et Région */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Élève, INE, carte..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
                <select
                  value={filterRegion}
                  onChange={e => setFilterRegion(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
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

              {/* Liste cliquable des cartes scolaires */}
              <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
                {filteredCards.map(card => {
                  const isSelected = selectedStudentCard?.id === card.id;
                  return (
                    <div
                      key={card.id}
                      onClick={() => setSelectedStudentCard(card)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-amber-50/70 border-amber-500 shadow-xs ring-1 ring-amber-500'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={card.photoUrl}
                          alt={card.nom}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-slate-900">
                              {card.prenom} {card.nom}
                            </h4>
                            <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-1 rounded">
                              {card.classeNom}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate max-w-[210px]">
                            {card.etablissementNom}
                          </p>
                          <p className="text-[10px] font-mono text-slate-400">
                            {card.securitySerial}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          card.statut === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {card.statut}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1 font-mono">
                          {card.region}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Colonne Droite : Visualiseur de Carte PVC ID-1 (Recto & Verso Républicain) */}
          <div className="lg:col-span-7 space-y-4">
            {selectedStudentCard ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Standard ISO/IEC 7810 ID-1 (Format PVC)
                    </span>
                    <h3 className="text-sm font-black text-slate-900 mt-1">
                      Aperçu de la Carte d'Identité Scolaire Numérique (CISN)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Imprimer au format carte PVC standard ou fiche A4"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-600" />
                      Imprimer
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('VERIFICATEUR_SCANNER');
                        setScanInputPayload(selectedStudentCard.qrPayloadRaw);
                        handleExecuteVerification(selectedStudentCard.qrPayloadRaw);
                      }}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                      title="Tester immédiatement l'authenticité de cette carte avec le scanner anti-fraude"
                    >
                      <Scan className="w-3.5 h-3.5" />
                      Tester le Scan
                    </button>
                  </div>
                </div>

                {/* --- CARTE PVC FORMAT ID-1 (RECTO SÉCURISÉ) --- */}
                <div className="max-w-[480px] mx-auto bg-gradient-to-br from-amber-50 via-white to-orange-50 rounded-2xl border-2 border-amber-600/40 p-4 shadow-xl relative overflow-hidden text-xs">
                  {/* Bandeau Tricolore National du Niger */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 flex">
                    <div className="w-1/3 bg-[#E05A10]" title="Bande Orange"></div>
                    <div className="w-1/3 bg-white flex items-center justify-center relative">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E05A10]"></div>
                    </div>
                    <div className="w-1/3 bg-[#0D8738]" title="Bande Verte"></div>
                  </div>

                  {/* Filigrane d'authenticité Républicain */}
                  <div className="absolute -right-10 -bottom-10 opacity-[0.06] pointer-events-none select-none">
                    <ShieldCheck className="w-64 h-64 text-slate-900" />
                  </div>

                  {/* En-tête de la carte */}
                  <div className="flex items-center justify-between border-b border-amber-900/15 pb-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md bg-[#993b00] text-white flex items-center justify-center font-bold font-serif text-[10px] shadow-2xs">
                        MEN
                      </div>
                      <div>
                        <div className="text-[9px] font-black uppercase tracking-wider text-slate-800 leading-tight">
                          République du Niger
                        </div>
                        <div className="text-[8px] font-bold text-amber-900 uppercase">
                          Ministère de l'Éducation Nationale
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] font-mono font-bold bg-amber-200/80 text-amber-950 px-1.5 py-0.5 rounded">
                        CISN 2026-2027
                      </span>
                    </div>
                  </div>

                  {/* Contenu : Photo + Informations + QR Code */}
                  <div className="flex gap-3">
                    {/* Photo + Groupe Sanguin */}
                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                      <div className="w-20 h-24 rounded-lg overflow-hidden border-2 border-amber-700/60 shadow-md relative">
                        <img
                          src={selectedStudentCard.photoUrl}
                          alt={selectedStudentCard.nom}
                          className="w-full h-full object-cover"
                        />
                        {/* Micro-tampon holographique */}
                        <div className="absolute bottom-0 inset-x-0 bg-amber-900/80 text-[7px] text-amber-100 text-center font-bold py-0.5">
                          OFFICIEL
                        </div>
                      </div>

                      {selectedStudentCard.groupeSanguin && (
                        <span className="text-[9px] font-mono font-bold bg-rose-50 text-rose-800 border border-rose-200 px-1.5 rounded">
                          GS : {selectedStudentCard.groupeSanguin}
                        </span>
                      )}
                    </div>

                    {/* Données d'état civil et scolaires */}
                    <div className="flex-1 space-y-1 min-w-0">
                      <div>
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">
                          Nom & Prénom(s)
                        </span>
                        <h4 className="text-xs font-black text-slate-900 truncate">
                          {selectedStudentCard.nom.toUpperCase()} {selectedStudentCard.prenom}
                        </h4>
                      </div>

                      <div className="grid grid-cols-2 gap-1 text-[10px]">
                        <div>
                          <span className="text-[8px] uppercase text-slate-400 font-bold block">Né(e) le</span>
                          <span className="font-bold text-slate-700">{selectedStudentCard.dateNaissance}</span>
                        </div>
                        <div>
                          <span className="text-[8px] uppercase text-slate-400 font-bold block">À</span>
                          <span className="font-bold text-slate-700 truncate block">{selectedStudentCard.lieuNaissance}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">
                          Établissement & Classe
                        </span>
                        <p className="text-[10px] font-bold text-slate-800 truncate">
                          {selectedStudentCard.etablissementNom}
                        </p>
                        <p className="text-[10px] font-mono text-amber-900 font-bold">
                          {selectedStudentCard.classeNom} · {selectedStudentCard.cycle}
                        </p>
                      </div>

                      <div>
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">
                          Identifiant National Élève (INE)
                        </span>
                        <span className="font-mono text-[10px] font-black text-slate-900 bg-white/80 px-1 py-0.2 rounded border border-slate-200">
                          {selectedStudentCard.ine}
                        </span>
                      </div>
                    </div>

                    {/* QR Code de Sécurité Inviolable */}
                    <div className="flex flex-col items-center justify-between shrink-0 pl-1 border-l border-amber-900/10">
                      {selectedStudentCard.qrCodeDataUrl ? (
                        <div className="p-1 bg-white rounded-lg border border-slate-300 shadow-xs">
                          <img
                            src={selectedStudentCard.qrCodeDataUrl}
                            alt="QR Code Vérifiable"
                            className="w-16 h-16 object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center">
                          <QrCode className="w-8 h-8 text-slate-400" />
                        </div>
                      )}

                      <span className="text-[7px] font-mono font-bold text-slate-500 uppercase tracking-tighter">
                        Scan Anti-Fraude
                      </span>

                      {/* Hologramme simulé */}
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 via-emerald-400 to-rose-400 shadow-inner flex items-center justify-center opacity-80" title="Sceau holographique républicain">
                        <div className="w-3 h-3 rounded-full bg-white/70"></div>
                      </div>
                    </div>
                  </div>

                  {/* Pied de Carte Recto avec Série Inviolable */}
                  <div className="mt-3 pt-1.5 border-t border-amber-900/15 flex items-center justify-between text-[8px] font-mono text-slate-500">
                    <span>SÉRIE : <strong>{selectedStudentCard.securitySerial}</strong></span>
                    <span>EXP : <strong>{selectedStudentCard.dateExpiration}</strong></span>
                    <span>DÉLIVRÉ PAR : <strong>DGE-MEN NIGER</strong></span>
                  </div>
                </div>

                {/* --- INFORMATIONS TECHNIQUES & SCELLÉ WORM --- */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                      Empreinte Cryptographique du Titre Scolaire
                    </span>
                    <button
                      onClick={() => handleCopy(selectedStudentCard.securitySerial, selectedStudentCard.id)}
                      className="text-amber-800 hover:text-amber-900 font-bold flex items-center gap-1 text-[11px]"
                    >
                      {copiedSerial === selectedStudentCard.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copier le N° de Série</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="font-mono text-[10px] bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700 break-all select-all">
                    <strong>HMAC-SHA256 :</strong> {selectedStudentCard.cryptographicSignature}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200">
                    <div>
                      <span className="text-slate-400 block">Tuteur Légal :</span>
                      <strong>{selectedStudentCard.nomTuteur}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Contact d'Urgence :</span>
                      <strong className="font-mono">{selectedStudentCard.contactTuteur}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Registre Central :</span>
                      <strong className="text-emerald-700 font-mono">{selectedStudentCard.verificationHash}</strong>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                <QrCode className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                <p className="font-bold">Sélectionnez une carte dans la liste pour prévisualiser son rendu PVC.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- ONGLET 2 : DOCUMENTS RÉGALIENS & ACTES MINISTÉRIELS (ARCE) --- */}
      {activeTab === 'DOCUMENTS_REGALIENS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Liste des actes */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-amber-600" />
                  Actes Officiels Certifiés ({filteredDocs.length})
                </h3>
                <button
                  onClick={() => setIsNewDocModalOpen(true)}
                  className="text-xs font-bold text-amber-800 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Nouveau
                </button>
              </div>

              <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
                {filteredDocs.map(doc => {
                  const isSelected = selectedDoc?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoc(doc)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'bg-amber-50/70 border-amber-500 shadow-xs ring-1 ring-amber-500'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                          {doc.referenceNumero}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                          {doc.statut}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                        {doc.titre}
                      </h4>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                        <span>Bénéficiaire : <strong>{doc.beneficiaireNom}</strong></span>
                        <span className="font-mono text-[10px]">{doc.dateSignature}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Prévisualisation de l'Acte avec QR Code régalien */}
          <div className="lg:col-span-7 space-y-4">
            {selectedDoc ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      Acte Régalien Certifié Électronique (ARCE)
                    </span>
                    <h3 className="text-sm font-black text-slate-900 mt-1">
                      {selectedDoc.titre}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Imprimer
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('VERIFICATEUR_SCANNER');
                        setScanInputPayload(selectedDoc.qrPayloadRaw);
                        handleExecuteVerification(selectedDoc.qrPayloadRaw);
                      }}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                    >
                      <Scan className="w-3.5 h-3.5" />
                      Contrôler la Validité
                    </button>
                  </div>
                </div>

                {/* FEUILLE OFFICIELLE MINISTÉRIELLE */}
                <div className="border border-slate-300 p-6 sm:p-8 rounded-xl bg-white shadow-sm space-y-6 text-xs text-slate-800 relative overflow-hidden">
                  {/* Filigrane d'authenticité */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                    <span className="text-6xl sm:text-8xl font-serif font-black tracking-widest text-slate-900 rotate-[-30deg]">
                      RÉPUBLIQUE DU NIGER
                    </span>
                  </div>

                  {/* En-tête officiel République du Niger */}
                  <div className="flex items-start justify-between border-b-2 border-slate-800 pb-4">
                    <div className="text-center sm:text-left space-y-0.5">
                      <h4 className="font-bold uppercase tracking-wider text-[11px] text-slate-900">
                        RÉPUBLIQUE DU NIGER
                      </h4>
                      <p className="text-[10px] text-slate-600 italic">Fraternité - Travail - Progrès</p>
                      <div className="pt-1">
                        <p className="text-[10px] font-bold text-amber-950 uppercase leading-tight">
                          Ministère de l'Éducation Nationale,
                        </p>
                        <p className="text-[9px] text-slate-700">
                          de l'Alphabétisation et des Langues Nationales
                        </p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-1 rounded border border-slate-200">
                        {selectedDoc.referenceNumero}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Niamey, le {selectedDoc.dateSignature}
                      </p>
                    </div>
                  </div>

                  {/* Titre officiel et objet */}
                  <div className="text-center py-2 space-y-1">
                    <h3 className="text-sm sm:text-base font-black uppercase tracking-tight text-slate-950">
                      {selectedDoc.titre}
                    </h3>
                    <p className="text-[11px] text-slate-600 font-medium">
                      Bénéficiaire : <strong>{selectedDoc.beneficiaireNom}</strong> ({selectedDoc.beneficiaireIdentifiant})
                    </p>
                  </div>

                  {/* Corps de l'acte */}
                  <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 leading-relaxed text-slate-700 text-justify space-y-2">
                    <p>{selectedDoc.contenuSynthetique}</p>
                    <p className="text-[11px] text-slate-500 italic pt-2 border-t border-slate-200">
                      {selectedDoc.mentionsLegales}
                    </p>
                  </div>

                  {/* Signatures & Bloc de Sécurité QR Code */}
                  <div className="flex items-end justify-between pt-4 border-t border-slate-200">
                    <div className="flex items-center gap-3">
                      {selectedDoc.qrCodeDataUrl && (
                        <div className="p-1 bg-white rounded border border-slate-300 shadow-xs">
                          <img
                            src={selectedDoc.qrCodeDataUrl}
                            alt="QR Code Légal"
                            className="w-20 h-20 object-contain"
                          />
                        </div>
                      )}
                      <div className="text-[9px] font-mono text-slate-500 space-y-0.5">
                        <p className="font-bold text-slate-800">SÉCURITÉ INVIOLABLE :</p>
                        <p>ID : {selectedDoc.securitySerial}</p>
                        <p>WORM : {selectedDoc.verificationHash}</p>
                        <p className="text-emerald-700 font-bold">CERTIFIÉ CONFORME</p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <p className="text-[10px] uppercase font-bold text-slate-500">Pour le Ministre et par ordre,</p>
                      <p className="text-xs font-bold text-slate-900">{selectedDoc.autoriteSignataireNom}</p>
                      <p className="text-[10px] text-slate-600 italic">{selectedDoc.autoriteSignataireTitre}</p>
                      {/* Sceau officiel simulé */}
                      <div className="inline-block mt-1 px-3 py-1 rounded-full border-2 border-emerald-700 text-emerald-800 font-serif font-black text-[9px] uppercase tracking-wider rotate-[-6deg]">
                        ★ RÉPUBLIQUE DU NIGER · SCEAU DU MINISTÈRE ★
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                <FileCheck2 className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                <p className="font-bold">Sélectionnez un document officiel pour consulter son scellé.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- ONGLET 3 : SCANNER & VÉRIFICATEUR ANTI-FRAUDE --- */}
      {activeTab === 'VERIFICATEUR_SCANNER' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                  Console d'Inspection & Contrôle Républicain
                </span>
                <span className="text-xs text-slate-500 font-mono">Article 164 du Code Pénal</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                Vérificateur Cryptographique & Détection Immédiate de Contrefaçon
              </h3>
              <p className="text-xs text-slate-600 max-w-2xl mt-0.5">
                Analysez n'importe quel QR Code scanné sur une carte scolaire ou un document ministériel : décodez l'empreinte mathématique et comparez-la au Registre National WORM pour déceler les faux titres.
              </p>
            </div>
          </div>

          {/* Raccourcis de Test Directs (Scénarios d'Inspection) */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Scénarios de Contrôle Rapide (Cliquez pour tester) :
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  const card = studentCards[0];
                  if (card) {
                    setScanInputPayload(card.qrPayloadRaw);
                    handleExecuteVerification(card.qrPayloadRaw);
                  }
                }}
                className="p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-lg text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Carte Élève Conforme
                </div>
                <div className="text-[11px] text-slate-500 truncate">Ibrahim Abdourahamane (CM2)</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  const doc = ministerialDocs[0];
                  if (doc) {
                    setScanInputPayload(doc.qrPayloadRaw);
                    handleExecuteVerification(doc.qrPayloadRaw);
                  }
                }}
                className="p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-lg text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
                  Arrêté Nomination Valide
                </div>
                <div className="text-[11px] text-slate-500 truncate">DREN Maradi (ARR-2026-0305)</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  // Simulation d'une altération frauduleuse (nom ou classe modifiés dans le QR)
                  const fraudPayload = JSON.stringify({
                    v: '1.0',
                    pays: 'NER',
                    autorite: 'MEN',
                    t: 'CISN',
                    id: 'CISN-2026-NIA-001842',
                    n: 'FAUX_NOM_USURPE Mahamadou',
                    e: 'École Primaire Château 1',
                    c: 'CM2 Section B',
                    sig: '4a8b72c910e5f284b3917865c0d2e41a',
                    ts: '2026-09-15',
                    url: 'https://sigea.education.gouv.ne/verify?ref=CISN-2026-NIA-001842'
                  });
                  setScanInputPayload(fraudPayload);
                  handleExecuteVerification(fraudPayload);
                }}
                className="p-2.5 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-400 rounded-lg text-left transition-all cursor-pointer ring-1 ring-rose-200"
              >
                <div className="font-bold text-rose-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                  Simulation Faux Titre
                </div>
                <div className="text-[11px] text-rose-700 truncate">Nom falsifié sur carte volée</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  // Simulation d'un document révoqué
                  const revokedPayload = JSON.stringify({
                    v: '1.0',
                    pays: 'NER',
                    autorite: 'MEN',
                    t: 'ARCE',
                    id: 'REF_INCONNUE_NON_ENREGISTREE',
                    n: 'Candidat Frauduleux',
                    e: 'Centre Examen Inconnu',
                    sig: '00000000000000000000000000000000',
                    ts: '2026-07-28'
                  });
                  setScanInputPayload(revokedPayload);
                  handleExecuteVerification(revokedPayload);
                }}
                className="p-2.5 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-lg text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Diplôme Inexistant
                </div>
                <div className="text-[11px] text-amber-700 truncate">Non répertorié au registre WORM</div>
              </button>
            </div>
          </div>

          {/* Saisie ou collage du Payload */}
          <div className="space-y-2">
            <label className="font-bold text-xs text-slate-800 block">
              Données Brutes du QR Code Scanné (Chaîne JSON ou URL de vérification) :
            </label>
            <div className="flex gap-2">
              <textarea
                rows={3}
                placeholder="Collez ici les données lues par la douchette laser ou la caméra de l'inspecteur..."
                value={scanInputPayload}
                onChange={e => setScanInputPayload(e.target.value)}
                className="flex-1 font-mono text-xs border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => handleExecuteVerification()}
                disabled={isVerifying || !scanInputPayload.trim()}
                className="px-5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1 shadow-xs transition-colors cursor-pointer shrink-0"
              >
                {isVerifying ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Scan className="w-5 h-5" />
                )}
                <span>Analyser</span>
              </button>
            </div>
          </div>

          {/* RÉSULTAT DU VERIFICATEUR ANTI-FRAUDE */}
          {verificationResult && (
            <div className={`p-5 rounded-2xl border-2 transition-all space-y-4 animate-in fade-in duration-200 ${
              verificationResult.status === 'VERIFIED_VALID'
                ? 'bg-emerald-50/80 border-emerald-500 text-emerald-950'
                : verificationResult.status === 'SIGNATURE_TAMPERED'
                ? 'bg-rose-50 border-rose-500 text-rose-950'
                : 'bg-amber-50 border-amber-500 text-amber-950'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {verificationResult.status === 'VERIFIED_VALID' && (
                    <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                  )}
                  {verificationResult.status === 'SIGNATURE_TAMPERED' && (
                    <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md animate-pulse">
                      <AlertOctagon className="w-7 h-7" />
                    </div>
                  )}
                  {(verificationResult.status === 'REVOKED' || verificationResult.status === 'EXPIRED' || verificationResult.status === 'NOT_FOUND') && (
                    <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <AlertTriangle className="w-7 h-7" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        verificationResult.status === 'VERIFIED_VALID'
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-rose-200 text-rose-900'
                      }`}>
                        Score d'Intégrité : {verificationResult.integrityScore} / 100
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        Contrôlé le {new Date(verificationResult.verifiedAt).toLocaleTimeString('fr-FR')}
                      </span>
                    </div>

                    <h4 className="text-base sm:text-lg font-black tracking-tight mt-1">
                      {verificationResult.status === 'VERIFIED_VALID' && 'DOCUMENT RÉGALIEN AUTHENTIQUE ET CONFORME'}
                      {verificationResult.status === 'SIGNATURE_TAMPERED' && 'ALERTE CONTREFAÇON : SIGNATURE INVALIDÉE OU ALTÉRÉE'}
                      {verificationResult.status === 'REVOKED' && 'TITRE RÉVOQUÉ OU ANNULÉ PAR L\'ADMINISTRATION'}
                      {verificationResult.status === 'EXPIRED' && 'TITRE EXPIRÉ (HORS PÉRIODE DE VALIDITÉ)'}
                      {verificationResult.status === 'NOT_FOUND' && 'DOCUMENT INCONNU DANS LE REGISTRE NATIONAL'}
                    </h4>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-xs font-bold bg-white/80 px-2 py-1 rounded border border-slate-300">
                    {verificationResult.securitySerial || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Message de diagnostic anti-fraude */}
              <div className="p-3 bg-white/90 rounded-xl border text-xs leading-relaxed">
                <strong>Verdict du Contrôle : </strong>
                <span>{verificationResult.antiFraudMessage}</span>
              </div>

              {/* Détails du document si authentifié */}
              {verificationResult.details && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-white/60 p-3 rounded-xl border">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">Bénéficiaire</span>
                    <strong className="text-slate-900">
                      {verificationResult.beneficiaryName || 'N/A'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">Autorité d'Émission</span>
                    <strong className="text-slate-900">
                      {verificationResult.issuerAuthority || 'DGE / DEXCO'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">Statut Actuel</span>
                    <strong className="text-emerald-700">VALIDE & ACTIF</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-bold">Ancrage WORM</span>
                    <strong className="font-mono text-[10px] text-slate-700">SHA-256 CONFORME</strong>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- ONGLET 4 : REGISTRE NATIONAL D'ÉMISSION & TRACABILITÉ WORM --- */}
      {activeTab === 'REGISTRE_NATIONAL' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600" />
                Grand Livre National des Titres Sécurisés Émis
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Chaque titre émis est horodaté et chaîné dans le registre inaltérable WORM pour garantir la traçabilité républicaine.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                Total Titres Actifs : {studentCards.length + ministerialDocs.length}
              </span>
            </div>
          </div>

          {/* Table du Registre WORM */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">N° de Série Républicain</th>
                  <th className="py-2.5 px-3">Type de Titre</th>
                  <th className="py-2.5 px-3">Bénéficiaire / Titulaire</th>
                  <th className="py-2.5 px-3">Établissement / Structure</th>
                  <th className="py-2.5 px-3">Date d'Émission</th>
                  <th className="py-2.5 px-3">Statut Légal</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {/* Cartes élèves */}
                {studentCards.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-amber-900">{c.securitySerial}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900">
                        Carte Élève (CISN)
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{c.prenom} {c.nom}</td>
                    <td className="py-2.5 px-3 text-slate-600">{c.etablissementNom} ({c.classeNom})</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">{c.dateEmission}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        c.statut === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {c.statut}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {c.statut === 'VALIDE' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRevokingTarget({ id: c.id, type: 'STUDENT_ID', title: `${c.prenom} ${c.nom} (${c.securitySerial})` });
                            setIsRevokeModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-rose-700 hover:text-rose-900 hover:underline cursor-pointer"
                        >
                          Révoquer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {/* Documents ministériels */}
                {ministerialDocs.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-900">{d.securitySerial}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">
                        Acte Légal ({d.typeDocument})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{d.beneficiaireNom}</td>
                    <td className="py-2.5 px-3 text-slate-600">{d.etablissementOuStructure}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">{d.dateSignature}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        d.statut === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {d.statut}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {d.statut === 'VALIDE' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRevokingTarget({ id: d.id, type: 'MINISTERIAL_DOCUMENT', title: `${d.referenceNumero} (${d.beneficiaireNom})` });
                            setIsRevokeModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-rose-700 hover:text-rose-900 hover:underline cursor-pointer"
                        >
                          Abroger / Révoquer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- MODAL 1 : ÉMISSION NOUVELLE CARTE D'ÉLÈVE --- */}
      {isNewCardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-amber-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-200" />
                <h3 className="text-sm font-bold">Émission d'une Carte Scolaire Sécurisée (CISN)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewCardModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStudentCard} className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
                Le QR Code de la carte intégrera la signature cryptographique SHA-256 scellée avec la clé républicaine du Ministère.
              </div>

              {/* Sélection depuis master data */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Sélectionner un Élève du Registre National *</label>
                <select
                  value={newCardForm.selectedEleveId}
                  onChange={e => {
                    const found = ELEVES_REF.find(el => el.id === e.target.value);
                    if (found) {
                      setNewCardForm({
                        ...newCardForm,
                        selectedEleveId: found.id,
                        ine: found.idEleveNational,
                        nom: found.nom,
                        prenom: found.prenom,
                        dateNaissance: found.dateNaissance,
                        lieuNaissance: found.lieuNaissance,
                        genre: found.genre,
                        etablissementNom: found.etablissementNom,
                        classeNom: found.classeNom,
                        nomTuteur: found.nomTuteur,
                        contactTuteur: found.contactTuteur
                      });
                    }
                  }}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  {ELEVES_REF.map(el => (
                    <option key={el.id} value={el.id}>
                      {el.prenom} {el.nom} — {el.classeNom} ({el.etablissementNom})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Nom de Famille *</label>
                  <input
                    type="text"
                    value={newCardForm.nom}
                    onChange={e => setNewCardForm({ ...newCardForm, nom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Prénom(s) *</label>
                  <input
                    type="text"
                    value={newCardForm.prenom}
                    onChange={e => setNewCardForm({ ...newCardForm, prenom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Date de Naissance *</label>
                  <input
                    type="date"
                    value={newCardForm.dateNaissance}
                    onChange={e => setNewCardForm({ ...newCardForm, dateNaissance: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Lieu de Naissance *</label>
                  <input
                    type="text"
                    value={newCardForm.lieuNaissance}
                    onChange={e => setNewCardForm({ ...newCardForm, lieuNaissance: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Groupe Sanguin</label>
                  <select
                    value={newCardForm.groupeSanguin}
                    onChange={e => setNewCardForm({ ...newCardForm, groupeSanguin: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold font-mono"
                  >
                    <option value="O+">O+</option>
                    <option value="A+">A+</option>
                    <option value="B+">B+</option>
                    <option value="AB+">AB+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Établissement *</label>
                  <input
                    type="text"
                    value={newCardForm.etablissementNom}
                    onChange={e => setNewCardForm({ ...newCardForm, etablissementNom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-medium"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Classe & Division *</label>
                  <input
                    type="text"
                    value={newCardForm.classeNom}
                    onChange={e => setNewCardForm({ ...newCardForm, classeNom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNewCardModalOpen(false)}
                  className="px-3.5 py-2 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white rounded-lg font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-amber-200" />
                  Générer le Titre Cryptographique
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2 : ÉMISSION NOUVEL ACTE MINISTÉRIEL CERTIFIÉ --- */}
      {isNewDocModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-amber-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-amber-200" />
                <h3 className="text-sm font-bold">Certification d'un Acte Régalien (ARCE)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewDocModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMinisterialDoc} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Type d'Acte Officiel *</label>
                  <select
                    value={newDocForm.typeDocument}
                    onChange={e => setNewDocForm({ ...newDocForm, typeDocument: e.target.value as MinisterialDocType })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-800"
                  >
                    <option value="ARRETE_NOMINATION">Arrêté de Nomination</option>
                    <option value="ATTESTATION_SCOLARITE">Attestation de Scolarité Officielle</option>
                    <option value="CERTIFICAT_RADIATION">Certificat de Radiation / Transfert</option>
                    <option value="RELEVE_NOTES_EXAMEN">Relevé de Notes Certifié (BAC/BEPC)</option>
                    <option value="AGREMENT_ETAB_PRIVE">Agrément d'Établissement Privé (DEPRI)</option>
                    <option value="DIPLOME_HOMOLOGUE">Diplôme Homologué d'État</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Référence Administrative *</label>
                  <input
                    type="text"
                    value={newDocForm.referenceNumero}
                    onChange={e => setNewDocForm({ ...newDocForm, referenceNumero: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Titre Complet de l'Acte *</label>
                <input
                  type="text"
                  value={newDocForm.titre}
                  onChange={e => setNewDocForm({ ...newDocForm, titre: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Bénéficiaire (Nom & Prénom) *</label>
                  <input
                    type="text"
                    value={newDocForm.beneficiaireNom}
                    onChange={e => setNewDocForm({ ...newDocForm, beneficiaireNom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Identifiant / INE / Matricule *</label>
                  <input
                    type="text"
                    value={newDocForm.beneficiaireIdentifiant}
                    onChange={e => setNewDocForm({ ...newDocForm, beneficiaireIdentifiant: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Contenu Synthétique / Décision Officielle *</label>
                <textarea
                  rows={3}
                  value={newDocForm.contenuSynthetique}
                  onChange={e => setNewDocForm({ ...newDocForm, contenuSynthetique: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNewDocModalOpen(false)}
                  className="px-3.5 py-2 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-900 hover:bg-amber-950 text-white rounded-lg font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-amber-200" />
                  Sceller au Registre WORM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 3 : RÉVOCATION MOTIVÉE D'UN TITRE --- */}
      {isRevokeModalOpen && revokingTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-rose-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-300" />
                <h3 className="text-sm font-bold">Révocation Administrative d'un Titre</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRevokeModalOpen(false)}
                className="text-rose-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmRevoke} className="p-4 space-y-3 text-xs">
              <div className="p-2.5 bg-rose-50 rounded-lg border border-rose-200 text-rose-950">
                <p className="font-bold">Cible : {revokingTarget.title}</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Tout titre révoqué sera immédiatement détecté comme invalide lors des scans aux examens ou aux frontières.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Motif Légal de Révocation *</label>
                <textarea
                  rows={3}
                  value={revocationReason}
                  onChange={e => setRevocationReason(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRevokeModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AlertOctagon className="w-3.5 h-3.5" />
                  Confirmer la Révocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST DE NOTIFICATION TEMPORAIRE */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-60 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2.5 text-xs animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
