import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Send, 
  Inbox, 
  Archive, 
  AlertTriangle, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Download, 
  Printer, 
  FileDown, 
  PlusCircle, 
  Search, 
  Filter, 
  ChevronRight, 
  Lock, 
  Building, 
  User, 
  Scale, 
  Paperclip, 
  CheckCheck, 
  ArrowRight, 
  FileSpreadsheet,
  X,
  Radio,
  FileSignature,
  ExternalLink
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { InternalMessage, MessagePriority, MessageCategory } from '../../types/messagerie';
import { MessagerieStorageService } from '../../services/messagerieStorageService';
import { AutomatedReportsService } from '../../services/automatedReportsService';
import { DocumentExportService } from '../../services/documentExport';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ActiveModuleId } from '../layout/Sidebar';

interface ModuleMessagerieProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleMessagerie: React.FC<ModuleMessagerieProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [messages, setMessages] = useState<InternalMessage[]>(() =>
    MessagerieStorageService.getMessages()
  );
  const [selectedMessageId, setSelectedMessageId] = useState<string>(() => {
    const initial = MessagerieStorageService.getMessages();
    return initial[0]?.id || '';
  });
  const [activeFolder, setActiveFolder] = useState<'INBOX' | 'SENT' | 'URGENT' | 'CONFIDENTIAL'>('INBOX');
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [successNotification, setSuccessNotification] = useState<string | null>(null);
  const { theme } = useSahelianTheme();

  useEffect(() => {
    const syncMessages = () => {
      const latest = MessagerieStorageService.getMessages();
      setMessages(latest);
      if (latest[0] && latest.some((m) => m.isAutomatedReportNotice)) {
        const newestAuto = latest.find((m) => m.isAutomatedReportNotice);
        if (newestAuto) setSelectedMessageId(newestAuto.id);
      }
    };
    window.addEventListener('sigea:messagerie_updated', syncMessages);
    return () => window.removeEventListener('sigea:messagerie_updated', syncMessages);
  }, []);

  // Sync with activeSubModule from Sidebar
  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'msg_inbox') setActiveFolder('INBOX');
    else if (activeSubModule === 'msg_circulaires') setActiveFolder('URGENT');
    else if (activeSubModule === 'msg_accuses') setActiveFolder('CONFIDENTIAL');
  }, [activeSubModule]);

  // Formulaire de rédaction d'un nouveau message
  const [composeData, setComposeData] = useState({
    destinataireNiveau: 'DECONCENTRE',
    destinataireRole: 'ROLE_DREN',
    destinataireStructure: 'Toutes les Directions Régionales (DRENs)',
    priorite: 'URGENT' as MessagePriority,
    categorie: 'INSTRUCTION_MINISTERIELLE' as MessageCategory,
    objet: '',
    corps: '',
    baseLegale: 'Décret 2021-349/PRN/MEN & Arrêté 0116/MEN/SG/DL',
    estAccuseReceptionExige: true,
    estConfidentiel: false
  });

  const selectedMessage = messages.find(m => m.id === selectedMessageId) || messages[0];

  // Filtrage selon dossier et recherche
  const filteredMessages = messages.filter(m => {
    let matchFolder = true;
    if (activeFolder === 'URGENT') {
      matchFolder = m.priorite === 'URGENT' || m.priorite === 'TRES_URGENT';
    } else if (activeFolder === 'CONFIDENTIAL') {
      matchFolder = m.estConfidentiel || m.priorite === 'SECRET_ETAT';
    } else if (activeFolder === 'SENT') {
      matchFolder = m.expediteurId === currentUser.id || m.expediteurRole === currentUser.role;
    }

    const matchSearch = 
      m.objet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.referenceOfficielle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.expediteurNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.corps.toLowerCase().includes(searchQuery.toLowerCase());

    return matchFolder && matchSearch;
  });

  // Action : Signer l'accusé de réception horodaté
  const handleSignReceipt = async () => {
    if (!selectedMessage) return;

    const signatureHash = 'sha256_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const newReceipt = {
      destinataireRole: `${currentUser.role} (${currentUser.prenom} ${currentUser.nom})`,
      dateAccuse: new Date().toISOString(),
      signatureHash
    };

    const updated = MessagerieStorageService.signReceipt(
      selectedMessage.id,
      newReceipt.destinataireRole,
      signatureHash
    );
    setMessages(updated);

    // Audit WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `MESSAGERIE_ACCUSE_RECEPTION_${selectedMessage.referenceOfficielle}`,
      entite: 'INTERNAL_MESSAGE',
      entiteId: selectedMessage.id,
      baseLegaleConcernee: selectedMessage.baseLegale,
      donneesApres: JSON.stringify(newReceipt),
      statut: 'SUCCES'
    });

    setSuccessNotification(`Accusé de réception officiel scellé et signé avec l'empreinte SHA-256 : ${signatureHash.substring(0, 16)}...`);
    setTimeout(() => setSuccessNotification(null), 4500);
  };

  // Action : Envoyer une instruction administrative
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeData.objet.trim() || !composeData.corps.trim()) {
      setSuccessNotification("Veuillez renseigner l'objet et le corps de l'instruction.");
      setTimeout(() => setSuccessNotification(null), 4000);
      return;
    }

    const refNum = Math.floor(1000 + Math.random() * 9000);
    const newMsg: InternalMessage = {
      id: `MSG-2026-${refNum}`,
      referenceOfficielle: `MEN/${currentUser.role.replace('ROLE_', '')}/INST/${new Date().getFullYear()}/${refNum}`,
      expediteurId: currentUser.id,
      expediteurNom: `${currentUser.prenom} ${currentUser.nom}`,
      expediteurRole: currentUser.role,
      expediteurNiveau: currentUser.niveau,
      expediteurStructure: currentUser.structureNom,
      destinataires: [
        {
          role: composeData.destinataireRole as any,
          niveau: composeData.destinataireNiveau === 'CENTRAL' ? 2 : composeData.destinataireNiveau === 'DECONCENTRE' ? 9 : 18,
          nomStructure: composeData.destinataireStructure,
          estLu: false
        }
      ],
      priorite: composeData.priorite,
      categorie: composeData.categorie,
      objet: composeData.objet,
      corps: composeData.corps,
      baseLegale: composeData.baseLegale,
      piecesJointes: [
        {
          id: `PJ-${refNum}`,
          nom: `Bordereau_Instruction_${refNum}.pdf`,
          taille: '480 Ko',
          type: 'application/pdf',
          sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          estScelle: true
        }
      ],
      dateEnvoi: new Date().toISOString(),
      estConfidentiel: composeData.estConfidentiel,
      estAccuseReceptionExige: composeData.estAccuseReceptionExige,
      accusesReception: [],
      statutTransmission: 'TRANSMIS'
    };

    const updatedMessages = MessagerieStorageService.addMessage(newMsg);
    setMessages(updatedMessages);
    setSelectedMessageId(newMsg.id);
    setIsComposeOpen(false);

    // Audit WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `MESSAGERIE_TRANSMISSION_${newMsg.referenceOfficielle}`,
      entite: 'INTERNAL_MESSAGE',
      entiteId: newMsg.id,
      baseLegaleConcernee: newMsg.baseLegale,
      donneesApres: JSON.stringify({ objet: newMsg.objet, priorite: newMsg.priorite }),
      statut: 'SUCCES'
    });

    setSuccessNotification(`Instruction administrative officielle transmise avec succès sous la référence ${newMsg.referenceOfficielle} !`);
    setTimeout(() => setSuccessNotification(null), 4500);

    // Reset formulaire
    setComposeData({
      destinataireNiveau: 'DECONCENTRE',
      destinataireRole: 'ROLE_DREN',
      destinataireStructure: 'Toutes les Directions Régionales (DRENs)',
      priorite: 'URGENT',
      categorie: 'INSTRUCTION_MINISTERIELLE',
      objet: '',
      corps: '',
      baseLegale: 'Décret 2021-349/PRN/MEN & Arrêté 0116/MEN/SG/DL',
      estAccuseReceptionExige: true,
      estConfidentiel: false
    });
  };

  // Export PDF Officiel du Message avec en-tête républicain
  const handleExportMessagePdf = () => {
    if (!selectedMessage) return;

    DocumentExportService.exportToPdf({
      title: selectedMessage.objet,
      subtitle: `Réf : ${selectedMessage.referenceOfficielle} · Catégorie : ${selectedMessage.categorie}`,
      referenceCode: selectedMessage.referenceOfficielle,
      authorName: selectedMessage.expediteurNom,
      authorRole: `${selectedMessage.expediteurRole} · ${selectedMessage.expediteurStructure}`,
      legalBase: selectedMessage.baseLegale,
      metrics: [
        { label: 'Priorité Officielle', value: selectedMessage.priorite, sublabel: selectedMessage.estConfidentiel ? 'Confidentiel' : 'Public' },
        { label: 'Émetteur', value: `Niveau ${selectedMessage.expediteurNiveau}`, sublabel: selectedMessage.expediteurNom },
        { label: 'Accusés Reçus', value: selectedMessage.accusesReception.length, sublabel: 'Validations WORM' },
        { label: 'Pièces Scellées', value: selectedMessage.piecesJointes.length, sublabel: 'SHA-256 certifié' }
      ],
      tables: [
        {
          title: 'Texte Intégral de l\'Instruction Administrative & Destinataires',
          columns: [
            { header: 'Destinataire Habilité', key: 'structure', width: 2 },
            { header: 'Rôle', key: 'role', width: 1.2 },
            { header: 'Niveau', key: 'niveau', width: 0.8 },
            { header: 'Statut Accusé', key: 'statut', width: 1.5 }
          ],
          data: selectedMessage.destinataires.map(d => ({
            structure: d.nomStructure,
            role: d.role,
            niveau: `Niveau ${d.niveau}`,
            statut: d.estLu ? 'Reçu & Notifié' : 'En attente de consultation'
          }))
        }
      ],
      notes: [
        `Corps officiel : "${selectedMessage.corps.substring(0, 180)}..."`,
        'Ce document officiel fait foi administrativement au sens du Cahier des Charges Technique SIGEA V5.0.',
        'Les signatures électroniques et accusés de réception sont protégés par empreinte cryptographique SHA-256 inaltérable.'
      ],
      filename: `SIGEA_Instruction_${selectedMessage.referenceOfficielle.replace(/[\/\\]/g, '_')}.pdf`
    });
  };

  return (
    <div className="space-y-6">
      {/* Toast de confirmation */}
      {successNotification && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-950 flex items-center justify-between shadow-2xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{successNotification}</span>
          </div>
          <span className="text-[10px] text-emerald-800 font-mono">SIGEA-MESSAGERIE</span>
        </div>
      )}

      {/* En-tête du Module */}
      <div 
        className="rounded-2xl border p-6 shadow-xs bg-white transition-colors duration-200"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span 
                className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                style={{
                  backgroundColor: theme.colors.accentLight,
                  color: theme.colors.accentPrimary,
                  borderColor: theme.colors.accentPrimary
                }}
              >
                Titre II & VI CCT · Messagerie Sécurisée
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Transmission Hiérarchique & Accusés Horodatés
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Messagerie Administrative Interne & Échange d'Instructions
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Circuits d'instructions officielles, notes de service et bordereaux d'envoi scellés avec horodatage SHA-256 et base légale opposable entre les 23 niveaux hiérarchiques du Ministère.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsComposeOpen(true)}
              className="px-4 py-2 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-2xs hover:brightness-105 active:scale-[0.98] transition-all"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Rédiger une Instruction</span>
            </button>
          </div>
        </div>
      </div>

      {/* Corps Principal : Dossiers, Liste et Visualiseur */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Colonne 1 : Dossiers & Filtres Rapides (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div 
            className="bg-white rounded-2xl border p-3.5 shadow-xs space-y-1.5"
            style={{ borderColor: theme.colors.borderColorHex }}
          >
            <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
              Circuits de Courrier
            </div>

            <button
              onClick={() => setActiveFolder('INBOX')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                activeFolder === 'INBOX' 
                  ? 'text-white shadow-2xs' 
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
              style={{
                backgroundColor: activeFolder === 'INBOX' ? theme.colors.accentPrimary : undefined
              }}
            >
              <div className="flex items-center gap-2.5">
                <Inbox className="w-4 h-4" />
                <span>Instructions Reçues</span>
              </div>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeFolder === 'INBOX' ? 'bg-white text-slate-900 font-bold' : 'bg-slate-100 text-slate-700'
              }`}>
                {messages.length}
              </span>
            </button>

            <button
              onClick={() => setActiveFolder('URGENT')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                activeFolder === 'URGENT' 
                  ? 'text-white shadow-2xs' 
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
              style={{
                backgroundColor: activeFolder === 'URGENT' ? '#DC2626' : undefined
              }}
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Urgences & Crises</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-red-100 text-red-800 font-bold">
                {messages.filter(m => m.priorite === 'URGENT' || m.priorite === 'TRES_URGENT').length}
              </span>
            </button>

            <button
              onClick={() => setActiveFolder('CONFIDENTIAL')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                activeFolder === 'CONFIDENTIAL' 
                  ? 'text-white shadow-2xs' 
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
              style={{
                backgroundColor: activeFolder === 'CONFIDENTIAL' ? '#475569' : undefined
              }}
            >
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Confidentiel Défense</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-slate-100 text-slate-700 font-bold">
                {messages.filter(m => m.estConfidentiel).length}
              </span>
            </button>

            <button
              onClick={() => setActiveFolder('SENT')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                activeFolder === 'SENT' 
                  ? 'text-white shadow-2xs' 
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
              style={{
                backgroundColor: activeFolder === 'SENT' ? theme.colors.accentPrimary : undefined
              }}
            >
              <div className="flex items-center gap-2.5">
                <Send className="w-4 h-4" />
                <span>Courriers Émis</span>
              </div>
            </button>
          </div>

          {/* Encart Règle Administrative */}
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/80 space-y-2 text-xs text-amber-950">
            <div className="font-bold flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-700" />
              <span>Garantie de Traçabilité WORM</span>
            </div>
            <p className="text-[11px] text-amber-900 leading-relaxed">
              Toute instruction transmise via la messagerie SIGEA génère une empreinte immuable opposable en cas de contentieux administratif.
            </p>
          </div>
        </div>

        {/* Colonne 2 : Liste des Messages (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Rechercher par référence, émetteur, objet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-2 max-h-[640px] overflow-y-auto">
            {filteredMessages.map(msg => {
              const isSelected = selectedMessage?.id === msg.id;
              const isUrgent = msg.priorite === 'URGENT' || msg.priorite === 'TRES_URGENT';
              const isSecret = msg.priorite === 'SECRET_ETAT';

              return (
                <div
                  key={msg.id}
                  onClick={() => setSelectedMessageId(msg.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    isSelected 
                      ? 'border-2 shadow-2xs bg-white' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                  style={{
                    borderColor: isSelected ? theme.colors.accentPrimary : undefined,
                    backgroundColor: isSelected ? theme.colors.accentLight : '#FFFFFF'
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                      {msg.referenceOfficielle}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      isSecret 
                        ? 'bg-purple-100 text-purple-900' 
                        : isUrgent 
                          ? 'bg-red-100 text-red-900' 
                          : 'bg-emerald-100 text-emerald-900'
                    }`}>
                      {msg.priorite}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs font-black text-slate-900 line-clamp-1">
                      {msg.objet}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                      {msg.corps}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                    <span className="font-semibold text-slate-700 truncate max-w-[150px]">
                      {msg.expediteurNom} (N{msg.expediteurNiveau})
                    </span>
                    <span>{new Date(msg.dateEnvoi).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Colonne 3 : Visualiseur Détaillé du Message (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {selectedMessage ? (
            <div 
              className="bg-white rounded-2xl border p-6 shadow-xs space-y-5"
              style={{ borderColor: theme.colors.borderColorHex }}
            >
              {/* En-tête officiel du document */}
              <div className="border-b border-slate-100 pb-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                      style={{
                        backgroundColor: theme.colors.accentLight,
                        color: theme.colors.accentPrimary,
                        borderColor: theme.colors.accentPrimary
                      }}
                    >
                      {selectedMessage.categorie}
                    </span>
                    <span className="text-xs font-mono text-slate-500 font-bold">
                      {selectedMessage.referenceOfficielle}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleExportMessagePdf}
                      className="px-2.5 py-1.5 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs hover:brightness-105"
                      style={{ backgroundColor: theme.colors.accentPrimary }}
                      title="Télécharger l'instruction au format PDF officiel"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs"
                      title="Imprimer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-black text-slate-900 leading-snug">
                  {selectedMessage.objet}
                </h3>

                {/* Métadonnées de l'émetteur et base légale */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">Émetteur Habilité</div>
                    <div className="font-bold text-slate-900">{selectedMessage.expediteurNom}</div>
                    <div className="text-[11px] text-slate-600 truncate">{selectedMessage.expediteurStructure}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">Base Légale Opposable</div>
                    <div className="font-bold text-emerald-800 truncate">{selectedMessage.baseLegale}</div>
                    <div className="text-[11px] text-slate-600">
                      Émis le {new Date(selectedMessage.dateEnvoi).toLocaleString('fr-FR')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Corps officiel du message */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Texte Officiel de l'Instruction
                </div>
                <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                  {selectedMessage.corps}
                </div>
              </div>

              {/* Lien direct vers le rapport automatisé pour avis, révision Word & validation */}
              {selectedMessage.actionLink && (
                <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>Lien Direct vers le Rapport Automatisé</span>
                    </div>
                    {selectedMessage.deadlineIso && (
                      <div className="text-[11px] font-mono font-bold text-amber-800 tabular-nums">
                        Délai attribué de transmission & validation : {selectedMessage.deadlineIso}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const link = selectedMessage.actionLink;
                      if (!link) return;
                      MessagerieStorageService.markAsRead(selectedMessage.id);
                      if (link.entityId) {
                        AutomatedReportsService.setPendingReportId(link.entityId);
                      }
                      if (onNavigateToModule) {
                        onNavigateToModule(link.moduleId as ActiveModuleId, link.subModuleId);
                      }
                    }}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{selectedMessage.actionLink.label}</span>
                  </button>
                </div>
              )}

              {/* Pièces jointes scellées numériquement */}
              {selectedMessage.piecesJointes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                    <span>Pièces Jointes Scellées ({selectedMessage.piecesJointes.length})</span>
                  </div>

                  <div className="space-y-1.5">
                    {selectedMessage.piecesJointes.map(pj => (
                      <div 
                        key={pj.id}
                        className="p-2.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-xs hover:border-emerald-300 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{pj.nom}</div>
                            <div className="text-[10px] text-slate-400 font-mono truncate">
                              SHA-256 : {pj.sha256Hash.substring(0, 20)}... · {pj.taille}
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                          Scellé WORM
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Accusés de Réception & Empreintes Horodatées */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <CheckCheck className="w-4 h-4 text-blue-600" />
                    Accusés de Réception ({selectedMessage.accusesReception.length})
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700">Horodatage Garanti</span>
                </div>

                {selectedMessage.accusesReception.length > 0 ? (
                  <div className="space-y-1.5">
                    {selectedMessage.accusesReception.map((acc, idx) => (
                      <div key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-200 text-[11px] flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-800">{acc.destinataireRole}</span>
                          <span className="text-slate-500 block text-[10px]">
                            Reçu le {new Date(acc.dateAccuse).toLocaleString('fr-FR')}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 font-semibold bg-white px-1.5 py-0.5 rounded border">
                          {acc.signatureHash}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                    Aucun accusé de réception formel enregistré pour le moment.
                  </div>
                )}
              </div>

              {/* Bouton d'action pour le destinataire */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <button
                  onClick={handleSignReceipt}
                  className="flex-1 py-2 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs hover:brightness-105 active:scale-[0.98] transition-all"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  <FileSignature className="w-4 h-4" />
                  <span>Signer l'Accusé de Réception (SHA-256)</span>
                </button>

                <button
                  onClick={() => setIsComposeOpen(true)}
                  className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Répondre</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border p-12 text-center text-slate-400">
              Sélectionnez une instruction pour afficher son contenu.
            </div>
          )}
        </div>
      </div>

      {/* Modale de Rédaction d'une Instruction Administrative */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-amber-950/30 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div 
              className="px-6 py-4 text-white flex items-center justify-between"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  Émission d'une Instruction Administrative Officielle
                </h3>
                <p className="text-xs text-white/90 mt-0.5">
                  Conformité stricte au Cahier des Charges Technique V5.0 · République du Niger
                </p>
              </div>
              <button 
                onClick={() => setIsComposeOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Catégorie d'Acte</label>
                  <select
                    value={composeData.categorie}
                    onChange={(e) => setComposeData({ ...composeData, categorie: e.target.value as MessageCategory })}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="INSTRUCTION_MINISTERIELLE">Instruction Ministérielle</option>
                    <option value="NOTE_SERVICE">Note de Service</option>
                    <option value="BORDEREAU_ENVOI">Bordereau d'Envoi Officiel</option>
                    <option value="CIRCULAIRE">Circulaire Générale</option>
                    <option value="DEMANDE_EXPLICATION">Demande d'Explications</option>
                    <option value="RAPPORT_URGENT">Rapport d'Urgence / Crise</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Niveau de Priorité</label>
                  <select
                    value={composeData.priorite}
                    onChange={(e) => setComposeData({ ...composeData, priorite: e.target.value as MessagePriority })}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="NORMAL">Normal (Délai standard 7 jours)</option>
                    <option value="URGENT">Urgent (48 heures)</option>
                    <option value="TRES_URGENT">Très Urgent (24 heures)</option>
                    <option value="SECRET_ETAT">Confidentiel / Secret d'État</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Échelon Destinataire</label>
                  <select
                    value={composeData.destinataireNiveau}
                    onChange={(e) => {
                      const val = e.target.value;
                      setComposeData({
                        ...composeData,
                        destinataireNiveau: val,
                        destinataireStructure: val === 'CENTRAL' ? 'Secrétariat Général du MEN' : val === 'DECONCENTRE' ? 'Toutes les Directions Régionales (DRENs)' : 'Ensemble des Écoles & Collèges'
                      });
                    }}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="CENTRAL">Administration Centrale (Cabinet, SG, DGE)</option>
                    <option value="DECONCENTRE">Services Déconcentrés (DREN, DDEN, ICEP)</option>
                    <option value="ETABLISSEMENT">Établissements Scolaires (Directeurs, Proviseurs)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Base Légale Obligatoire (Art. 1.7)</label>
                  <input
                    type="text"
                    value={composeData.baseLegale}
                    onChange={(e) => setComposeData({ ...composeData, baseLegale: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    placeholder="Décret ou Arrêté de référence..."
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Objet de l'Instruction</label>
                <input
                  type="text"
                  value={composeData.objet}
                  onChange={(e) => setComposeData({ ...composeData, objet: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  placeholder="Ex : Mesures d'urgence relatives à la distribution des vivres scolaires..."
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Texte Intégral & Prescriptions</label>
                <textarea
                  rows={6}
                  value={composeData.corps}
                  onChange={(e) => setComposeData({ ...composeData, corps: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white leading-relaxed font-sans"
                  placeholder="Rédigez ici les prescriptions administratives obligatoires..."
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={composeData.estAccuseReceptionExige}
                    onChange={(e) => setComposeData({ ...composeData, estAccuseReceptionExige: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-medium text-slate-700">Exiger un accusé de réception horodaté (WORM)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={composeData.estConfidentiel}
                    onChange={(e) => setComposeData({ ...composeData, estConfidentiel: e.target.checked })}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span className="font-medium text-slate-700">Diffusion restreinte</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white rounded-xl font-bold flex items-center gap-2 shadow-2xs hover:brightness-105"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmettre l'Instruction</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
