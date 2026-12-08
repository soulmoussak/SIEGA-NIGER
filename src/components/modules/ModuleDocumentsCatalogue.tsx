import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  CheckCircle2, 
  Download, 
  Printer, 
  Scale, 
  QrCode, 
  FileCheck2,
  Layers,
  ChevronRight,
  PlusCircle,
  Send,
  Eye,
  Lock,
  FileSpreadsheet,
  FileDown,
  Sparkles,
  BookOpen,
  Building2,
  Calendar,
  User,
  ShieldCheck,
  Edit3,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { 
  TOUS_LES_MODELES_ADMINISTRATIFS, 
  CATEGORIES_DOCUMENTS_OFFICIELS, 
  DocumentModelTemplate 
} from '../../data/models400Database';
import { AdministrativeWordEditor } from '../forms/AdministrativeWordEditor';
import { MasterSubFormEngine } from '../forms/MasterSubFormEngine';
import {
  getGlobalInterconnectionFieldsStats,
  getEnrichedFormBundleForModule
} from '../../data/sigeaInterconnectedFormsRegistry';
import { getAllModuleSpecifications } from '../../data/moduleDetailedSpecifications';
import { DeduplicationEngine } from '../../services/deduplicationEngine';

interface ModuleDocumentsCatalogueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

type MainTab = 'CATALOGUE_400' | 'EDITEUR_WORD' | 'FORMULAIRE_MAITRE' | 'MES_DOCUMENTS_SCELES' | 'REFERENTIEL_INTERCONNEXION';

export const ModuleDocumentsCatalogue: React.FC<ModuleDocumentsCatalogueProps> = ({ currentUser, activeSubModule }) => {
  const { currentTheme } = useSahelianTheme();
  const [activeMainTab, setActiveMainTab] = useState<MainTab>('CATALOGUE_400');
  const [selectedCategory, setSelectedCategory] = useState<string>('TOUS');
  const [selectedRendu, setSelectedRendu] = useState<string>('TOUS');
  const [selectedEchelon, setSelectedEchelon] = useState<string>('TOUS');
  const [searchDoc, setSearchDoc] = useState('');

  // Sync with activeSubModule from Sidebar
  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'doc_catalogue') setActiveMainTab('CATALOGUE_400');
    else if (activeSubModule === 'doc_editor') {
      setActiveMainTab('EDITEUR_WORD');
      if (!editorDoc) setEditorDoc(TOUS_LES_MODELES_ADMINISTRATIFS[0]);
      setIsWordEditorOpen(true);
    } else if (activeSubModule === 'doc_master') {
      setActiveMainTab('FORMULAIRE_MAITRE');
      if (!selectedDoc) setSelectedDoc(TOUS_LES_MODELES_ADMINISTRATIFS[0]);
      setIsMasterSubFormOpen(true);
    } else if (activeSubModule === 'doc_scelles') {
      setActiveMainTab('MES_DOCUMENTS_SCELES');
    }
  }, [activeSubModule]);

  // Modèle sélectionné
  const [selectedDoc, setSelectedDoc] = useState<DocumentModelTemplate | null>(null);
  const [selectedIntercoModuleId, setSelectedIntercoModuleId] = useState<string>('DASHBOARD');
  const allModuleSpecs = useMemo(() => getAllModuleSpecifications(), []);
  const globalIntercoStats = useMemo(() => getGlobalInterconnectionFieldsStats(), []);
  const dedupRegistryStats = useMemo(() => DeduplicationEngine.getRegistreUniciteStats(), [activeMainTab]);
  const activeIntercoBundle = useMemo(
    () => getEnrichedFormBundleForModule(selectedIntercoModuleId),
    [selectedIntercoModuleId]
  );

  // Modal éditeur Word Pro
  const [isWordEditorOpen, setIsWordEditorOpen] = useState(false);
  const [editorDoc, setEditorDoc] = useState<DocumentModelTemplate | null>(null);

  // Modal Concepteur Maître / Sous-Formulaire
  const [isMasterSubFormOpen, setIsMasterSubFormOpen] = useState(false);

  // Notification feedback
  const [notification, setNotification] = useState<string | null>(null);

  // Documents récemment scellés en session
  const [recentlyGenerated, setRecentlyGenerated] = useState<Array<{
    ref: string;
    titre: string;
    date: string;
    code: string;
    hashSha: string;
  }>>([
    {
      ref: 'MEN-ARR-2026-0842',
      titre: 'Arrêté portant nomination du Directeur Régional (DREN Maradi)',
      date: '2026-09-24 10:15',
      code: 'REG-002',
      hashSha: '8a9e71f4c3b2a198d0e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5'
    },
    {
      ref: 'MEN-DEC-2026-0319',
      titre: 'Décision de mutation pour nécessité absolue de service - Banifandou',
      date: '2026-09-23 14:30',
      code: 'RH-MUT-01',
      hashSha: '7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c'
    },
    {
      ref: 'MEN-BLI-2026-1104',
      titre: 'Bordereau Officiel de Livraison et Répartition des Manuels CP',
      date: '2026-09-24 08:30',
      code: 'LOG-MAN-01',
      hashSha: '6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d'
    }
  ]);

  // Modèles filtrés
  const filteredDocuments = useMemo(() => {
    return TOUS_LES_MODELES_ADMINISTRATIFS.filter(doc => {
      // Catégorie
      const matchCat = selectedCategory === 'TOUS' || doc.categorieId === selectedCategory;
      
      // Type de rendu (Arrêté, Décision, PV...)
      const matchRendu = selectedRendu === 'TOUS' || doc.typeRendu === selectedRendu;

      // Échelon hiérarchique
      let matchEchelon = true;
      if (selectedEchelon === 'MINISTRE') matchEchelon = doc.niveauHierarchiqueRequis === 0;
      else if (selectedEchelon === 'DREN') matchEchelon = doc.niveauHierarchiqueRequis >= 1 && doc.niveauHierarchiqueRequis <= 9;
      else if (selectedEchelon === 'ICEP') matchEchelon = doc.niveauHierarchiqueRequis >= 10 && doc.niveauHierarchiqueRequis <= 14;
      else if (selectedEchelon === 'ETAB') matchEchelon = doc.niveauHierarchiqueRequis >= 15;

      // Recherche texte
      const q = searchDoc.toLowerCase().trim();
      const matchSearch = !q || (
        doc.titre.toLowerCase().includes(q) ||
        doc.code.toLowerCase().includes(q) ||
        doc.objet.toLowerCase().includes(q) ||
        doc.baseLegale.toLowerCase().includes(q) ||
        doc.producteurTitre.toLowerCase().includes(q) ||
        doc.signataireOfficiel.toLowerCase().includes(q)
      );

      return matchCat && matchRendu && matchEchelon && matchSearch;
    });
  }, [selectedCategory, selectedRendu, selectedEchelon, searchDoc]);

  // Ouvrir un modèle dans l'éditeur de traitement de texte Word
  const handleOpenWordEditor = (doc: DocumentModelTemplate) => {
    setEditorDoc(doc);
    setIsWordEditorOpen(true);
  };

  // Ouvrir un modèle dans le concepteur Maître / Sous-Formulaire
  const handleOpenMasterSubForm = (doc: DocumentModelTemplate) => {
    setSelectedDoc(doc);
    setIsMasterSubFormOpen(true);
  };

  // Téléchargement direct d'attestation ou modèle
  const handleDownloadModel = (doc: DocumentModelTemplate) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(doc, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `MODELE_OFFICIEL_${doc.code}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setNotification(`Modèle officiel ${doc.code} exporté avec succès !`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* 1. EN-TÊTE DU CATALOGUE RÉPUBLICAIN */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                Titre V, VI & VIII CCT (Zéro Papier)
              </span>
              <span className="text-xs font-bold text-slate-500">
                Référentiel Exhaustif des Actes Administratifs
              </span>
              <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded">
                400+ Modèles Homologués
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Catalogue des Documents Administratifs & Traitement de Texte Word
            </h2>

            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Base complète de tous les arrêtés, décisions, circulaires, bordereaux, procès-verbaux, rapports d'inspection 
              et attestations de la République du Niger. Chaque document peut être rédigé avec l'éditeur Word intégré 
              ou articulé sous forme de formulaire maître avec sous-formulaires imbriqués.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setEditorDoc(TOUS_LES_MODELES_ADMINISTRATIFS[0]);
                setIsWordEditorOpen(true);
              }}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Nouveau Document (Éditeur Word Pro)
            </button>

            <button
              onClick={() => setIsMasterSubFormOpen(true)}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              Nouveau Dossier (Maître & Sous-Formulaires)
            </button>
          </div>
        </div>

        {notification && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg text-xs flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
        )}
      </div>

      {/* 2. ONGLETS DE NAVIGATION PRINCIPALE */}
      <div className="border-b border-slate-200">
        <nav className="flex flex-wrap space-x-2 sm:space-x-4 pb-1">
          <button
            onClick={() => setActiveMainTab('CATALOGUE_400')}
            className={`py-2.5 px-4 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeMainTab === 'CATALOGUE_400'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-600" />
            Catalogue des 400+ Modèles Officiels
            <span className="ml-1 bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded font-black">
              {TOUS_LES_MODELES_ADMINISTRATIFS.length}
            </span>
          </button>

          <button
            onClick={() => {
              setEditorDoc(selectedDoc || TOUS_LES_MODELES_ADMINISTRATIFS[0]);
              setActiveMainTab('EDITEUR_WORD');
            }}
            className={`py-2.5 px-4 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeMainTab === 'EDITEUR_WORD'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4 text-blue-600" />
            Éditeur de Traitement de Texte Type MS Word
          </button>

          <button
            onClick={() => setActiveMainTab('FORMULAIRE_MAITRE')}
            className={`py-2.5 px-4 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeMainTab === 'FORMULAIRE_MAITRE'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-600" />
            Concepteur Formulaires Maître & Sous-Formulaires
          </button>

          <button
            onClick={() => setActiveMainTab('MES_DOCUMENTS_SCELES')}
            className={`py-2.5 px-4 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeMainTab === 'MES_DOCUMENTS_SCELES'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Registre des Paraphes & Sceaux WORM
            <span className="ml-1 bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded font-bold">
              {recentlyGenerated.length}
            </span>
          </button>

          <button
            onClick={() => setActiveMainTab('REFERENTIEL_INTERCONNEXION')}
            className={`py-2.5 px-4 font-bold text-xs rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeMainTab === 'REFERENTIEL_INTERCONNEXION'
                ? 'bg-white text-emerald-800 border-t-2 border-x border-emerald-600 border-b-white -mb-px shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <FileCheck2 className="w-4 h-4 text-emerald-700" />
            Champs Interconnectés &amp; Zéro Doublon ({Object.keys(allModuleSpecs).length} modules)
          </button>
        </nav>
      </div>

      {/* 3. VUE PRINCIPALE DU CATALOGUE */}
      {activeMainTab === 'CATALOGUE_400' && (
        <div className="space-y-5">
          {/* Grille des 15 catégories ministérielles avec filtres */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
                Filtrer par Branche Administrative Officielle (15 catégories)
              </span>
              <span className="text-xs text-emerald-800 font-bold">
                {filteredDocuments.length} modèles disponibles
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedCategory('TOUS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  selectedCategory === 'TOUS'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tous les 400+ Modèles ({TOUS_LES_MODELES_ADMINISTRATIFS.length})
              </button>

              {CATEGORIES_DOCUMENTS_OFFICIELS.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-700 text-white font-bold shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.nom} ({cat.totalModeles})
                </button>
              ))}
            </div>

            {/* Barre de filtres complémentaires */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher un modèle par mot-clé, base légale, intitulé, signataire..."
                  value={searchDoc}
                  onChange={(e) => setSearchDoc(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <select
                  value={selectedRendu}
                  onChange={(e) => setSelectedRendu(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-medium text-slate-700"
                >
                  <option value="TOUS">Tous Types d'Actes</option>
                  <option value="ARRETE">Arrêtés Ministériels</option>
                  <option value="DECISION">Décisions Administratives</option>
                  <option value="PV">Procès-Verbaux (PV)</option>
                  <option value="RAPPORT">Rapports d'Inspection & EMIS</option>
                  <option value="BORDEREAU">Bordereaux de Livraison & Mandats</option>
                  <option value="CIRCULAIRE">Circulaires & Notes de Service</option>
                  <option value="ATTESTATION">Attestations Officielles</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedEchelon}
                  onChange={(e) => setSelectedEchelon(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-medium text-slate-700"
                >
                  <option value="TOUS">Tous Échelons de Validation</option>
                  <option value="MINISTRE">Niveau 0 : Ministre / SG</option>
                  <option value="DREN">Niveau 1-9 : Directeurs Centraux / DREN</option>
                  <option value="ICEP">Niveau 10-14 : DDEN / Inspecteurs ICEP</option>
                  <option value="ETAB">Niveau 15-18 : Chefs d'Établissement</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grille des cartes de modèles de documents */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.slice(0, 48).map(doc => (
              <div
                key={doc.code}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                      {doc.code}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {doc.typeRendu}
                    </span>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 leading-snug line-clamp-2">
                    {doc.titre}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {doc.objet}
                  </p>

                  <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                    <div className="flex items-center justify-between">
                      <span>Signataire Officiel :</span>
                      <strong className="text-slate-800">{doc.signataireOfficiel}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Base Légale :</span>
                      <span className="font-mono text-amber-900 bg-amber-50 px-1 rounded truncate max-w-[170px]" title={doc.baseLegale}>
                        {doc.baseLegale}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Boutons d'action sur le modèle */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenWordEditor(doc)}
                    className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Ouvrir dans l'éditeur de traitement de texte MS Word"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Rédiger (Word)
                  </button>

                  <button
                    onClick={() => handleOpenMasterSubForm(doc)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                    title="Créer dossier maître & sous-formulaires"
                  >
                    <Layers className="w-4 h-4 text-blue-700" />
                  </button>

                  <button
                    onClick={() => handleDownloadModel(doc)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                    title="Télécharger la fiche modèle"
                  >
                    <Download className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredDocuments.length > 48 && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs text-slate-600 font-medium">
              Affichage des 48 premiers modèles parmi les <strong>{filteredDocuments.length}</strong> disponibles pour cette sélection. Utilisez la recherche textuelle pour cibler un modèle précis.
            </div>
          )}
        </div>
      )}

      {/* 4. ONGLET TRAITEMENT DE TEXTE WORD PRO */}
      {activeMainTab === 'EDITEUR_WORD' && (
        <div className="space-y-4">
          <AdministrativeWordEditor
            documentTitle={editorDoc?.titre || 'Arrêté Ministériel Portant Réglementation Scolaire'}
            documentCode={editorDoc?.code || 'DOC-WORD-2026'}
            categoryLabel={editorDoc?.categorieLibelle || 'Administration Centrale'}
            baseLegale={editorDoc?.baseLegale || 'Arrêté N° 0117/MEN & Décret 2021-349'}
            currentUser={currentUser}
            initialContent={editorDoc?.contenuTypeWord}
            onSave={(content) => {
              setNotification('Document enregistré et scellé dans le registre de traitement de texte.');
            }}
            onTransmitWorkflow={(content) => {
              setNotification('Document transmis avec visa hiérarchique au supérieur direct.');
            }}
          />
        </div>
      )}

      {/* 5. ONGLET CONCEPTEUR FORMULAIRE MAÎTRE / SOUS-FORMULAIRES */}
      {activeMainTab === 'FORMULAIRE_MAITRE' && (
        <div className="space-y-4">
          <MasterSubFormEngine
            templateType="LOGISTIQUE_ARTICLES"
            currentUser={currentUser}
            initialMaster={{
              titre: 'Dossier Maître : Dotation Prioritaire en Manuels & Équipements de Rentrée',
              moduleSource: 'LOGISTIQUE',
              codeUEI: 'UEI-NIA-EP-0012',
              structureNom: 'École Primaire Château 1'
            }}
            onSaveSuccess={() => {
              setNotification('Dossier maître et sous-formulaires enregistrés en brouillon opposable.');
            }}
            onTransmitSuccess={() => {
              setNotification('Dossier transmis au circuit d\'approbation hiérarchique multi-niveaux.');
            }}
          />
        </div>
      )}

      {/* 6. ONGLET REGISTRE DES DOCUMENTS SCELLÉS */}
      {activeMainTab === 'MES_DOCUMENTS_SCELES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Registre des Actes Rédigés, Paraphés & Scellés au WORM
              </h3>
              <p className="text-xs text-slate-500">
                Traçabilité des documents édités et transmis dans le circuit républicain.
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Conservation Légale 50 Ans
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Date & Heure</th>
                  <th className="py-2.5 px-3">Référence d'Enregistrement</th>
                  <th className="py-2.5 px-3">Intitulé Officiel</th>
                  <th className="py-2.5 px-3">Modèle</th>
                  <th className="py-2.5 px-3">Empreinte WORM SHA-256</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentlyGenerated.map(doc => (
                  <tr key={doc.ref} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-slate-500">
                      {doc.date}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {doc.ref}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {doc.titre}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-emerald-800">
                      {doc.code}
                    </td>
                    <td className="py-3 px-3 font-mono text-[10px] text-slate-400">
                      {doc.hashSha.substring(0, 16)}...
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          const fakeDoc = TOUS_LES_MODELES_ADMINISTRATIFS.find(m => m.code === doc.code) || TOUS_LES_MODELES_ADMINISTRATIFS[0];
                          handleOpenWordEditor(fakeDoc);
                        }}
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded text-xs font-bold transition-colors cursor-pointer"
                      >
                        Consulter / Rééditer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. ONGLET REFERENTIEL CHAMPS INTERCONNECTES & ZERO DOUBLON */}
      {activeMainTab === 'REFERENTIEL_INTERCONNEXION' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Champs Socle + Métier / Module</div>
              <div className="text-xl font-black text-emerald-800 dark:text-emerald-400 tabular-nums mt-0.5">
                {globalIntercoStats.champsParModuleMin} – {globalIntercoStats.champsParModuleMax} champs
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {globalIntercoStats.champsSocleUniversel} canoniques + pack spécialisé
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Organes MEN &amp; Acteurs</div>
              <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                {globalIntercoStats.organesOrganigrammeCouverts} Organes · {globalIntercoStats.typesActeursExternesCouverts} Types Ext.
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                Organigramme complet Niveaux 0 à 23
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">PTF &amp; Interministériel</div>
              <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                {globalIntercoStats.partenairesPtfCouverts} PTF · {globalIntercoStats.ministeresInterministerielsCouverts} Ministères
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                LOLF, FCSE, CAMOS, MFIN, ANFICT, Santé
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Index Anti-Doublon MDM</div>
              <div className="text-xl font-black text-emerald-800 dark:text-emerald-400 tabular-nums mt-0.5">
                {dedupRegistryStats.totalEmpreintesIndexees} Empreintes · {dedupRegistryStats.doublonsBloquesSession} Bloqués
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                Taux d'unicité garanti : {dedupRegistryStats.tauxUniciteGaranti}% (8 domaines MDM)
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Inspecteur des Formulaires, Sous-Formulaires &amp; Descriptions par Module ({Object.keys(allModuleSpecs).length} Modules)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Détail complet des champs ajoutés, règles de fiabilité et clé composite anti-doublon.
                </p>
              </div>
              <select
                value={selectedIntercoModuleId}
                onChange={(e) => setSelectedIntercoModuleId(e.target.value)}
                className="text-xs font-bold px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white max-w-sm"
              >
                {Object.keys(allModuleSpecs).map((modKey) => (
                  <option key={modKey} value={modKey}>
                    {allModuleSpecs[modKey].identite.code} · {allModuleSpecs[modKey].identite.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="font-black text-slate-900 dark:text-white">
                  Sous-Formulaire Maître : {activeIntercoBundle.sousFormulaireMaitreTitre}
                </div>
                <p className="text-slate-600 dark:text-slate-300">{activeIntercoBundle.sousFormulaireMaitreDescription}</p>
                <div className="font-mono text-[11px] text-emerald-800 dark:text-emerald-300">
                  Clé Unicité : {activeIntercoBundle.cleUniciteCompositeFormule}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="font-black text-slate-900 dark:text-white">
                  Rattachements Organigramme, PTF &amp; Interministériel
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <strong>Organes MEN :</strong> {activeIntercoBundle.organesOrganigrammeImpliques.join(' · ')}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <strong>PTF &amp; Ministères :</strong> {activeIntercoBundle.partenairesPtfLies.join(', ')} · {activeIntercoBundle.ministeresInterministerielsLies.join(', ')}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-[11px] uppercase border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-2.5">#</th>
                    <th className="p-2.5">Champ Ajouté</th>
                    <th className="p-2.5">Catégorie</th>
                    <th className="p-2.5">Description Fonctionnelle</th>
                    <th className="p-2.5">Règle de Fiabilité</th>
                    <th className="p-2.5">Modules Cibles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[...activeIntercoBundle.champsSocle, ...activeIntercoBundle.champsMetier].map((ch, idx) => (
                    <tr key={ch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                      <td className="p-2.5 font-bold text-slate-900 dark:text-white">
                        {ch.label}
                        <div className="font-mono text-[10px] text-slate-400">{ch.id}</div>
                      </td>
                      <td className="p-2.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                        {ch.categorie}
                      </td>
                      <td className="p-2.5 text-slate-600 dark:text-slate-300 max-w-md">{ch.description}</td>
                      <td className="p-2.5 text-slate-700 dark:text-slate-200">{ch.regleValidation}</td>
                      <td className="p-2.5 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                        {ch.modulesCiblesPropagation.join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DU TRAITEMENT DE TEXTE WORD PRO */}
      {isWordEditorOpen && editorDoc && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-5xl h-[92vh] flex flex-col">
            <AdministrativeWordEditor
              documentTitle={editorDoc.titre}
              documentCode={editorDoc.code}
              categoryLabel={editorDoc.categorieLibelle}
              baseLegale={editorDoc.baseLegale}
              currentUser={currentUser}
              initialContent={editorDoc.contenuTypeWord}
              onSave={(content) => {
                setNotification(`Document ${editorDoc.code} scellé et enregistré avec succès !`);
              }}
              onTransmitWorkflow={(content) => {
                setNotification(`Document ${editorDoc.code} transmis dans le circuit hiérarchique.`);
                setIsWordEditorOpen(false);
              }}
              onClose={() => setIsWordEditorOpen(false)}
            />
          </div>
        </div>
      )}

      {/* MODAL DU FORMULAIRE MAÎTRE / SOUS-FORMULAIRES */}
      {isMasterSubFormOpen && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto">
            <MasterSubFormEngine
              templateType="LOGISTIQUE_ARTICLES"
              currentUser={currentUser}
              initialMaster={{
                titre: selectedDoc ? `Dossier d'Instruction : ${selectedDoc.titre}` : 'Dossier Maître Multi-Niveaux',
                baseLegaleId: selectedDoc?.baseLegale || 'Arrêté N° 0117/MEN'
              }}
              onSaveSuccess={() => {
                setNotification('Dossier maître enregistré avec succès.');
              }}
              onTransmitSuccess={() => {
                setNotification('Dossier transmis au supérieur hiérarchique.');
                setIsMasterSubFormOpen(false);
              }}
              onClose={() => setIsMasterSubFormOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
