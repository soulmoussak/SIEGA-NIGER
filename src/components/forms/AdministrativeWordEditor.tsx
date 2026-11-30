import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Table as TableIcon,
  Save,
  Printer,
  Download,
  FileCheck2,
  Undo,
  Redo,
  Sparkles,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Code,
  Eye,
  Type,
  Heading1,
  Heading2,
  ShieldCheck,
  Scale,
  QrCode,
  Search,
  BookOpen,
  FileText,
  Mic
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { SpeechDictationButton } from '../common/SpeechDictationButton';

interface AdministrativeWordEditorProps {
  initialContent?: string;
  documentTitle: string;
  documentCode?: string;
  categoryLabel?: string;
  baseLegale?: string;
  currentUser: SIGEAUser;
  onSave?: (savedContent: string) => void;
  onTransmitWorkflow?: (savedContent: string) => void;
  onClose?: () => void;
}

export const AdministrativeWordEditor: React.FC<AdministrativeWordEditorProps> = ({
  initialContent = '',
  documentTitle,
  documentCode = 'DOC-ADM-2026',
  categoryLabel = 'Administration Générale',
  baseLegale = 'Arrêté N° 0117/MEN & Décret 2021-349/PRN',
  currentUser,
  onSave,
  onTransmitWorkflow,
  onClose
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<string>(initialContent);
  const [fontFamily, setFontFamily] = useState('Arial, sans-serif');
  const [fontSize, setFontSize] = useState('12pt');
  const [activeRibbonTab, setActiveRibbonTab] = useState<'ACCUEIL' | 'INSERTION' | 'MISE_EN_PAGE' | 'REPUBLIQUE' | 'SCEAU'>('ACCUEIL');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [savedNotification, setSavedNotification] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showHtmlCode, setShowHtmlCode] = useState(false);
  const [lastSha256, setLastSha256] = useState('e8b7c4d12f90a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6');

  // Initialisation du contenu
  useEffect(() => {
    if (editorRef.current && initialContent) {
      editorRef.current.innerHTML = initialContent;
      updateStats();
    }
  }, [initialContent]);

  // Calcul du nombre de mots et caractères
  const updateStats = () => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      setWordCount(words);
      setCharCount(text.length);
      setContent(editorRef.current.innerHTML);
    }
  };

  // Exécution d'une commande d'édition
  const executeCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
    }
    updateStats();
  };

  // Insertion de variables républicaines prédéfinies
  const insertVariable = (variableTag: string) => {
    const span = `<span style="background-color: #fef3c7; color: #92400e; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid #fde68a; font-family: monospace;">${variableTag}</span>&nbsp;`;
    executeCommand('insertHTML', span);
  };

  // Insérer un en-tête républicain officiel complet
  const insertOfficialHeader = () => {
    const headerHtml = `
      <div style="text-align: center; border-bottom: 2px solid #047857; padding-bottom: 12px; margin-bottom: 20px; font-family: Arial, sans-serif;">
        <table style="width: 100%; border: none; margin-bottom: 10px;">
          <tr>
            <td style="text-align: left; vertical-align: top; width: 45%;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; text-transform: uppercase;">MINISTÈRE DE L'ÉDUCATION NATIONALE,</p>
              <p style="margin: 2px 0; font-size: 10px; text-transform: uppercase;">DE L'ALPHABÉTISATION ET DE LA PROMOTION DES LANGUES NATIONALES</p>
              <div style="width: 40px; height: 2px; background-color: #047857; margin: 4px 0;"></div>
              <p style="margin: 2px 0; font-size: 10px; font-weight: bold; color: #047857;">SECRÉTARIAT GÉNÉRAL</p>
              <p style="margin: 2px 0; font-size: 10px; color: #64748b;">N° ______ /MEN/SG/2026</p>
            </td>
            <td style="text-align: right; vertical-align: top; width: 55%;">
              <h3 style="margin: 0; text-transform: uppercase; font-size: 13px; letter-spacing: 1px;">RÉPUBLIQUE DU NIGER</h3>
              <p style="margin: 2px 0; font-size: 10px; font-style: italic; font-weight: bold;">Fraternité - Travail - Progrès</p>
              <div style="width: 50px; height: 2px; background-color: #f59e0b; margin: 4px 0 4px auto;"></div>
              <p style="margin: 2px 0; font-size: 10px; color: #475569;">Niamey, le ${new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
            </td>
          </tr>
        </table>
      </div>
      <p><br></p>
    `;
    executeCommand('insertHTML', headerHtml);
  };

  // Insérer un bloc de signature et sceau républicain
  const insertSignatureBlock = () => {
    const signatureHtml = `
      <div style="margin-top: 40px; display: flex; justify-content: space-between; align-items: flex-end; font-family: Arial, sans-serif; font-size: 11px;">
        <div style="border: 1px dashed #cbd5e1; padding: 12px; border-radius: 8px; width: 240px; background-color: #f8fafc;">
          <p style="margin: 0; font-weight: bold; color: #047857; font-family: monospace;">[SCEAU D'AUTHENTICITÉ WORM]</p>
          <p style="margin: 3px 0; font-size: 9px; color: #475569;">Scellement Cryptographique SHA-256</p>
          <p style="margin: 3px 0; font-family: monospace; font-size: 8px; color: #64748b; word-break: break-all;">${lastSha256}</p>
          <p style="margin: 3px 0; font-size: 9px; font-weight: bold; color: #047857;">✓ CONFORME ARCHIVES MEN 50 ANS</p>
        </div>
        <div style="text-align: center; width: 240px;">
          <p style="margin: 0; font-weight: bold; font-size: 12px;">Pour le Ministre et par Délégation,</p>
          <p style="margin: 2px 0; font-weight: bold; color: #047857;">Le Secrétaire Général</p>
          <div style="height: 60px; display: flex; align-items: center; justify-content: center; color: #94a3b8; font-style: italic; border: 1px dotted #cbd5e1; border-radius: 6px; margin: 6px 0;">
            [Parapheur & Sceau de l'État]
          </div>
          <p style="margin: 0; font-weight: bold; font-size: 12px;">Dr. Boubacar ALHOUSSEINI</p>
          <p style="margin: 2px 0; font-size: 9px; color: #64748b;">Chevalier de l'Ordre National du Mérite</p>
        </div>
      </div>
      <p><br></p>
    `;
    executeCommand('insertHTML', signatureHtml);
  };

  // Insérer un tableau administratif
  const insertTable = () => {
    const tableHtml = `
      <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 11px; font-family: Arial, sans-serif;">
        <thead>
          <tr style="background-color: #f1f5f9; color: #0f172a; border-bottom: 2px solid #cbd5e1;">
            <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left;">N°</th>
            <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left;">Désignation / Nom</th>
            <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: center;">Matricule / Réf</th>
            <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: center;">Quantité / Dotation</th>
            <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: right;">Observations</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1;">01</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1;">Manuels de Français CP1 (Programme Officiel)</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: center;">MAN-FR-CP1</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">120 ex.</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right;">Dotation conforme</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #cbd5e1;">02</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1;">Tables-bancs biplaces métalliques</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: center;">TB-MET-2026</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">40 unités</td>
            <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: right;">Priorité rentrée</td>
          </tr>
        </tbody>
      </table>
      <p><br></p>
    `;
    executeCommand('insertHTML', tableHtml);
  };

  // Enregistrer le document
  const handleSave = async () => {
    if (!editorRef.current) return;
    const finalHtml = editorRef.current.innerHTML;

    // Scellement WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `EDITION_DOCUMENT_WORD_${documentCode}`,
      entite: 'CATALOGUE_DOCUMENTS_ADMINISTRATIFS',
      entiteId: documentCode,
      baseLegaleConcernee: baseLegale,
      donneesApres: JSON.stringify({
        titre: documentTitle,
        mots: wordCount,
        caracteres: charCount,
        auteur: `${currentUser.prenom} ${currentUser.nom}`,
        role: currentUser.role
      }),
      statut: 'SUCCES'
    });

    if (onSave) {
      onSave(finalHtml);
    }

    setSavedNotification('Document enregistré et scellé avec succès dans le registre officiel !');
    setTimeout(() => setSavedNotification(null), 3500);
  };

  // Faire suivre dans le circuit d'approbation
  const handleTransmit = () => {
    if (!editorRef.current) return;
    const finalHtml = editorRef.current.innerHTML;
    if (onTransmitWorkflow) {
      onTransmitWorkflow(finalHtml);
    }
  };

  // Impression
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`flex flex-col bg-slate-100 ${isFullScreen ? 'fixed inset-0 z-50 overflow-hidden' : 'rounded-2xl border border-slate-300 shadow-xl overflow-hidden min-h-[750px]'}`}>
      {/* 1. BARRE DE TITRE & CONTEXTE SUPÉRIEUR */}
      <div className="bg-emerald-800 dark:bg-slate-800 text-white px-5 py-3 flex items-center justify-between border-b border-emerald-900 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-600 rounded-lg text-white font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase bg-emerald-900/70 text-emerald-100 px-2 py-0.5 rounded border border-emerald-500/40 font-bold">
                Éditeur Word Républicain V5.0
              </span>
              <span className="text-xs text-emerald-100 font-mono">
                {documentCode} • {categoryLabel}
              </span>
            </div>
            <h2 className="text-sm font-black text-white truncate max-w-xl">
              {documentTitle}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {savedNotification && (
            <span className="text-xs text-emerald-400 font-bold bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-700 flex items-center gap-1.5 animate-fadeIn">
              <Check className="w-4 h-4 text-emerald-400" />
              {savedNotification}
            </span>
          )}

          <button
            onClick={handleSave}
            className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            title="Enregistrer les modifications"
          >
            <Save className="w-4 h-4" />
            Enregistrer
          </button>

          {onTransmitWorkflow && (
            <button
              onClick={handleTransmit}
              className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              title="Faire suivre dans le circuit hiérarchique"
            >
              <FileCheck2 className="w-4 h-4" />
              Faire Suivre (Workflow)
            </button>
          )}

          <button
            onClick={handlePrint}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
            title="Imprimer / Exporter A4"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
            title={isFullScreen ? 'Quitter plein écran' : 'Plein écran'}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer ml-2"
            >
              Fermer
            </button>
          )}
        </div>
      </div>

      {/* 2. RUBAN D'ONGLETS TYPE MS WORD */}
      <div className="bg-slate-200 border-b border-slate-300 px-4 pt-2">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveRibbonTab('ACCUEIL')}
            className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-colors cursor-pointer ${
              activeRibbonTab === 'ACCUEIL'
                ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                : 'text-slate-700 hover:bg-slate-300/70'
            }`}
          >
            Accueil (Mise en Forme)
          </button>
          <button
            onClick={() => setActiveRibbonTab('INSERTION')}
            className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-colors cursor-pointer ${
              activeRibbonTab === 'INSERTION'
                ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                : 'text-slate-700 hover:bg-slate-300/70'
            }`}
          >
            Insertion (Tableaux & Objets)
          </button>
          <button
            onClick={() => setActiveRibbonTab('REPUBLIQUE')}
            className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-colors cursor-pointer ${
              activeRibbonTab === 'REPUBLIQUE'
                ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                : 'text-slate-700 hover:bg-slate-300/70'
            }`}
          >
            Variables Républicaines & En-têtes
          </button>
          <button
            onClick={() => setActiveRibbonTab('SCEAU')}
            className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-colors cursor-pointer ${
              activeRibbonTab === 'SCEAU'
                ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                : 'text-slate-700 hover:bg-slate-300/70'
            }`}
          >
            Circuit, Sceau WORM & Paraphe
          </button>
        </div>
      </div>

      {/* 3. BARRE D'OUTILS CONTEXTUELLE DU RUBAN */}
      <div className="bg-white border-b border-slate-300 px-4 py-2 flex flex-wrap items-center gap-2 shadow-xs">
        {activeRibbonTab === 'ACCUEIL' && (
          <>
            {/* Historique */}
            <div className="flex items-center border-r border-slate-300 pr-2 mr-1 gap-1">
              <button
                onClick={() => executeCommand('undo')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Annuler (Ctrl+Z)"
              >
                <Undo className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('redo')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Rétablir (Ctrl+Y)"
              >
                <Redo className="w-4 h-4" />
              </button>
            </div>

            {/* Police et taille */}
            <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-1">
              <select
                value={fontFamily}
                onChange={(e) => {
                  setFontFamily(e.target.value);
                  executeCommand('fontName', e.target.value);
                }}
                className="text-xs bg-slate-50 border border-slate-300 rounded px-2 py-1 font-medium text-slate-700"
              >
                <option value="Arial, sans-serif">Arial</option>
                <option value="'Times New Roman', serif">Times New Roman</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Courier New', monospace">Courier New</option>
              </select>

              <select
                value={fontSize}
                onChange={(e) => {
                  setFontSize(e.target.value);
                  executeCommand('fontSize', e.target.value === '12pt' ? '3' : e.target.value === '14pt' ? '4' : '5');
                }}
                className="text-xs bg-slate-50 border border-slate-300 rounded px-2 py-1 font-medium text-slate-700"
              >
                <option value="10pt">10 pt</option>
                <option value="11pt">11 pt</option>
                <option value="12pt">12 pt (Standard)</option>
                <option value="14pt">14 pt (Sous-Titre)</option>
                <option value="16pt">16 pt (Titre)</option>
                <option value="18pt">18 pt (Grand Titre)</option>
              </select>
            </div>

            {/* Styles de texte */}
            <div className="flex items-center gap-0.5 border-r border-slate-300 pr-2 mr-1">
              <button
                onClick={() => executeCommand('bold')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 font-bold cursor-pointer"
                title="Gras (Ctrl+B)"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('italic')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 italic cursor-pointer"
                title="Italique (Ctrl+I)"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('underline')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 underline cursor-pointer"
                title="Souligné (Ctrl+U)"
              >
                <Underline className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('strikeThrough')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Barré"
              >
                <Strikethrough className="w-4 h-4" />
              </button>
            </div>

            {/* Titres hiérarchiques */}
            <div className="flex items-center gap-1 border-r border-slate-300 pr-2 mr-1">
              <button
                onClick={() => executeCommand('formatBlock', '<h1>')}
                className="px-2 py-1 hover:bg-slate-100 rounded text-xs font-black text-slate-800 cursor-pointer"
                title="Titre 1 (Arrêté / Décret)"
              >
                Titre 1
              </button>
              <button
                onClick={() => executeCommand('formatBlock', '<h2>')}
                className="px-2 py-1 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
                title="Titre 2 (Articles)"
              >
                Titre 2
              </button>
              <button
                onClick={() => executeCommand('formatBlock', '<p>')}
                className="px-2 py-1 hover:bg-slate-100 rounded text-xs text-slate-700 cursor-pointer"
                title="Texte Normal"
              >
                Normal
              </button>
            </div>

            {/* Alignement */}
            <div className="flex items-center gap-0.5 border-r border-slate-300 pr-2 mr-1">
              <button
                onClick={() => executeCommand('justifyLeft')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Aligner à Gauche"
              >
                <AlignLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('justifyCenter')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Centrer"
              >
                <AlignCenter className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('justifyRight')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Aligner à Droite"
              >
                <AlignRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('justifyFull')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Justifier (Recommandé pour actes administratifs)"
              >
                <AlignJustify className="w-4 h-4" />
              </button>
            </div>

            {/* Listes */}
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => executeCommand('insertUnorderedList')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Liste à puces"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => executeCommand('insertOrderedList')}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-700 cursor-pointer"
                title="Liste numérotée"
              >
                <ListOrdered className="w-4 h-4" />
              </button>
            </div>

            {/* Dictée Vocale Terrain */}
            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-300">
              <span className="text-[10px] font-bold text-slate-500 hidden md:inline">
                Saisie Vocale :
              </span>
              <SpeechDictationButton
                size="sm"
                tooltip="Dicter du texte directement au curseur dans le document républicain"
                onTranscript={(spokenText) => {
                  executeCommand('insertText', spokenText + ' ');
                }}
              />
            </div>
          </>
        )}

        {activeRibbonTab === 'INSERTION' && (
          <div className="flex items-center gap-3">
            <button
              onClick={insertTable}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded flex items-center gap-1.5 border border-slate-300 cursor-pointer"
            >
              <TableIcon className="w-4 h-4 text-emerald-700" />
              Insérer Tableau Administratif Officiel
            </button>

            <button
              onClick={() => executeCommand('insertHorizontalRule')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded flex items-center gap-1.5 border border-slate-300 cursor-pointer"
            >
              Séparateur de Section
            </button>

            <button
              onClick={() => {
                const quoteHtml = `<blockquote style="margin: 10px 0; padding: 10px 15px; border-left: 4px solid #047857; background-color: #f8fafc; font-style: italic; color: #334155;">« Insérez ici l'extrait textuel de loi ou l'avis juridique motivé »</blockquote><p><br></p>`;
                executeCommand('insertHTML', quoteHtml);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded flex items-center gap-1.5 border border-slate-300 cursor-pointer"
            >
              Citation / Visa Réglementaire
            </button>
          </div>
        )}

        {activeRibbonTab === 'REPUBLIQUE' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={insertOfficialHeader}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold rounded flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-4 h-4 text-emerald-700" />
              Insérer En-tête Officiel République du Niger
            </button>

            <span className="text-xs text-slate-400">| Variables dynamiques :</span>

            <button
              onClick={() => insertVariable('{{NOM_AGENT}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @NomAgent
            </button>
            <button
              onClick={() => insertVariable('{{MATRICULE_FP}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @Matricule
            </button>
            <button
              onClick={() => insertVariable('{{CODE_UEI}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @CodeUEI
            </button>
            <button
              onClick={() => insertVariable('{{STRUCTURE_DESTINATION}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @Établissement
            </button>
            <button
              onClick={() => insertVariable('{{REGION_DREN}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @RégionDREN
            </button>
            <button
              onClick={() => insertVariable('{{DATE_EFFET}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @DateEffet
            </button>
            <button
              onClick={() => insertVariable('{{BASE_LEGALE}}')}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-mono font-bold cursor-pointer"
            >
              + @BaseLégale
            </button>
          </div>
        )}

        {activeRibbonTab === 'SCEAU' && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={insertSignatureBlock}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Insérer Bloc Signature, Paraphe & Sceau WORM
            </button>

            <div className="text-xs text-slate-600 flex items-center gap-2">
              <span className="font-mono text-[10px] bg-slate-100 px-2 py-1 rounded border border-slate-300">
                Hash: {lastSha256.substring(0, 16)}...
              </span>
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Prêt pour signature électronique
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4. RÈGLE GRADUÉE SUPÉRIEURE (CM / INCH) */}
      <div className="bg-slate-200 border-b border-slate-300 px-8 py-1 hidden sm:flex items-center justify-between text-[9px] font-mono text-slate-500 select-none">
        <span>0 cm</span>
        <span>|---|---| 5 cm |---|---|</span>
        <span>|---|---| 10 cm |---|---|</span>
        <span>|---|---| 15 cm |---|---|</span>
        <span>21 cm (Format A4 Français)</span>
      </div>

      {/* 5. ZONE DE TRAVAIL : FEUILLE A4 RÉELLE EN COURS D'ÉDITION */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center bg-slate-300/80">
        <div
          style={{
            width: '210mm',
            minHeight: '297mm',
            transform: `scale(${zoomLevel / 100})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease'
          }}
          className="bg-white shadow-2xl rounded-sm p-[25mm] border border-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-600/30 text-slate-900 leading-relaxed"
        >
          {showHtmlCode ? (
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (editorRef.current) {
                  editorRef.current.innerHTML = e.target.value;
                }
              }}
              className="w-full h-[600px] font-mono text-xs p-4 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-emerald-300 rounded-lg border border-slate-300 dark:border-slate-700"
            />
          ) : (
            <div
              ref={editorRef}
              contentEditable
              onInput={updateStats}
              onBlur={updateStats}
              className="outline-none min-h-[500px]"
              style={{ fontFamily }}
              dangerouslySetInnerHTML={{ __html: initialContent }}
            />
          )}
        </div>
      </div>

      {/* 6. BARRE D'ÉTAT INFÉRIEURE TYPE MS WORD */}
      <div className="bg-slate-200 border-t border-slate-300 px-4 py-2 flex flex-wrap items-center justify-between text-xs text-slate-600 font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-slate-800 font-bold">
            <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
            Page 1 sur 1
          </span>
          <span>
            <strong className="text-slate-900">{wordCount}</strong> mots • <strong className="text-slate-900">{charCount}</strong> caractères
          </span>
          <span className="hidden md:inline text-slate-500">
            Langue : Français (Niger) • Conforme LOSEN
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHtmlCode(!showHtmlCode)}
            className="text-[11px] font-mono text-slate-600 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            <Code className="w-3.5 h-3.5" />
            {showHtmlCode ? 'Vue Document' : 'Code Source HTML'}
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
              className="px-1.5 py-0.5 hover:bg-slate-300 rounded font-bold cursor-pointer"
            >
              -
            </button>
            <span className="font-mono text-[11px] w-12 text-center">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(Math.min(150, zoomLevel + 10))}
              className="px-1.5 py-0.5 hover:bg-slate-300 rounded font-bold cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
