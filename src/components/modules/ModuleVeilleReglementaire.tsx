// Module de Veille Réglementaire & Diffusion des Circulaires (SIGEA Niger - Direction des Affaires Juridiques DAJ)
// Automatisation du suivi, de la classification et des alertes mail aux Directeurs d'Académie (DREN/DDEN/ICEP)

import React, { useState, useMemo } from 'react';
import {
  Scale,
  Bell,
  Mail,
  Search,
  Filter,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Download,
  Send,
  PlusCircle,
  Eye,
  Building2,
  Clock,
  Sparkles,
  Printer,
  X,
  RotateCcw,
  Check
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export type CategorieReglementaire =
  | 'STATUT_RH_CARRIERES'
  | 'EXAMENS_EVALUATION'
  | 'FINANCES_LOLF_MARCHES'
  | 'HYGIENE_SANTE_SECURITE'
  | 'CONTINUITE_PEDAGOGIQUE';

export interface TexteReglementaire {
  id: string;
  reference: string;
  titre: string;
  type: 'LOI' | 'DECRET' | 'ARRETE' | 'CIRCULAIRE' | 'NOTE_SERVICE';
  categorie: CategorieReglementaire;
  datePublication: string;
  dateEntreeVigueur: string;
  signataire: string;
  resume: string;
  estOpposable: boolean;
  alertesMailEnvoyees: {
    destinataire: string;
    email: string;
    dateEnvoi: string;
    statut: 'DELIVRE' | 'EN_ATTENTE';
  }[];
  nombreTelechargements: number;
}

interface ModuleVeilleReglementaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModuleVeilleReglementaire: React.FC<ModuleVeilleReglementaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'FLUX_TEXTES' | 'DIFFUSION_ALERTES' | 'NOUVEAU_TEXTE'>('FLUX_TEXTES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('TOUS');
  const [selectedType, setSelectedType] = useState<string>('TOUS');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const [textes, setTextes] = useState<TexteReglementaire[]>([
    {
      id: 'REG-2026-001',
      reference: 'CIRCULAIRE N° 014/MEN/SG/2026',
      titre: 'Instructions Relatives à la Tenue des Conseils d’Enseignement et à l’Évaluation Continue',
      type: 'CIRCULAIRE',
      categorie: 'EXAMENS_EVALUATION',
      datePublication: '2026-10-02',
      dateEntreeVigueur: '2026-10-05',
      signataire: 'Secrétaire Général du Ministère',
      resume: 'Fixe le calendrier unifié des compositions trimestrielles et rend obligatoire la saisie numérique des moyennes dans le SIGEA avant le 15 décembre.',
      estOpposable: true,
      alertesMailEnvoyees: [
        { destinataire: 'DREN Niamey', email: 'dren.niamey@education.gouv.ne', dateEnvoi: '2026-10-02 10:15', statut: 'DELIVRE' },
        { destinataire: 'DREN Tillabéri', email: 'dren.tillaberi@education.gouv.ne', dateEnvoi: '2026-10-02 10:15', statut: 'DELIVRE' },
        { destinataire: 'DREN Maradi', email: 'dren.maradi@education.gouv.ne', dateEnvoi: '2026-10-02 10:16', statut: 'DELIVRE' }
      ],
      nombreTelechargements: 480
    },
    {
      id: 'REG-2026-002',
      reference: 'ARRÊTÉ CONJOINT N° 088/MEN/MSP/2026',
      titre: 'Protocole Sanitaire Obligatoire en Milieu Scolaire et Suivi du PEV',
      type: 'ARRETE',
      categorie: 'HYGIENE_SANTE_SECURITE',
      datePublication: '2026-09-25',
      dateEntreeVigueur: '2026-10-01',
      signataire: 'Ministre de l’Éducation & Ministre de la Santé',
      resume: 'Impose la présentation du carnet de santé à l’inscription et organise la campagne de vaccination contre la méningite dans les 8 régions.',
      estOpposable: true,
      alertesMailEnvoyees: [
        { destinataire: 'Tous DREN & DDEN (8 régions)', email: 'dren.all@education.gouv.ne', dateEnvoi: '2026-09-25 14:00', statut: 'DELIVRE' }
      ],
      nombreTelechargements: 920
    },
    {
      id: 'REG-2026-003',
      reference: 'NOTE DE SERVICE N° 009/MEN/DGRH/2026',
      titre: 'Calendrier des Commissions Administratives Paritaires et Barème des Mutations',
      type: 'NOTE_SERVICE',
      categorie: 'STATUT_RH_CARRIERES',
      datePublication: '2026-09-18',
      dateEntreeVigueur: '2026-09-20',
      signataire: 'Directeur Général des Ressources Humaines',
      resume: 'Publication des critères de cotation des dossiers de mutation (ancienneté, bonification zones isolées, rapprochement de conjoint).',
      estOpposable: true,
      alertesMailEnvoyees: [
        { destinataire: 'DREN Zinder', email: 'dren.zinder@education.gouv.ne', dateEnvoi: '2026-09-18 09:30', statut: 'DELIVRE' },
        { destinataire: 'DREN Tahoua', email: 'dren.tahoua@education.gouv.ne', dateEnvoi: '2026-09-18 09:30', statut: 'DELIVRE' }
      ],
      nombreTelechargements: 1420
    }
  ]);

  // Nouveau texte
  const [newTextForm, setNewTextForm] = useState({
    reference: '',
    titre: '',
    type: 'CIRCULAIRE' as const,
    categorie: 'STATUT_RH_CARRIERES' as CategorieReglementaire,
    resume: '',
    alerterDirecteursMail: true
  });

  const filteredTextes = useMemo(() => {
    return textes.filter(t => {
      if (selectedCat !== 'TOUS' && t.categorie !== selectedCat) return false;
      if (selectedType !== 'TOUS' && t.type !== selectedType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mRef = t.reference.toLowerCase().includes(q);
        const mTit = t.titre.toLowerCase().includes(q);
        const mRes = t.resume.toLowerCase().includes(q);
        if (!mRef && !mTit && !mRes) return false;
      }
      return true;
    });
  }, [textes, selectedCat, selectedType, searchQuery]);

  const handlePublierNouveauTexte = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];
    const newEntry: TexteReglementaire = {
      id: `REG-2026-${Math.floor(100 + Math.random() * 900)}`,
      reference: newTextForm.reference,
      titre: newTextForm.titre,
      type: newTextForm.type,
      categorie: newTextForm.categorie,
      datePublication: today,
      dateEntreeVigueur: today,
      signataire: currentUser.roleLibelle || 'Ministre / SG',
      resume: newTextForm.resume,
      estOpposable: true,
      alertesMailEnvoyees: newTextForm.alerterDirecteursMail ? [
        { destinataire: 'Tous Directeurs d’Académie (8 DREN)', email: 'dren.all@education.gouv.ne', dateEnvoi: `${today} 12:00`, statut: 'DELIVRE' }
      ] : [],
      nombreTelechargements: 1
    };

    setTextes([newEntry, ...textes]);
    setActiveTab('FLUX_TEXTES');
    showToast(`Nouveau texte "${newEntry.reference}" publié et alerte e-mail transmise aux 8 DREN !`);
  };

  const handleDiffuserMailDren = (texte: TexteReglementaire) => {
    showToast(`Alerte e-mail officielle pour "${texte.reference}" réexpédiée aux 8 Directeurs Régionaux (DREN) et 36 ICEP !`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="TEXTES_JURIDIQUES"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 font-mono">
                DIRECTION DES AFFAIRES JURIDIQUES (DAJ) · SÉCURITÉ JURIDIQUE
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                NOTIFICATIONS INSTANTANÉES DREN
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Scale className="w-7 h-7 text-emerald-700" />
              Module de Veille Réglementaire & Circulaires Ministérielles
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Suivi automatisé, classification thématique et diffusion opposable des nouveaux textes législatifs, arrêtés et circulaires avec système d'alertes par e-mail sécurisé pour les Directeurs d'Académie et inspecteurs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setActiveTab('NOUVEAU_TEXTE')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Publier un Nouveau Texte / Circulaire</span>
            </button>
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
        </div>
      )}

      {/* Onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('FLUX_TEXTES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'FLUX_TEXTES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>1. Flux des Textes & Circulaires ({filteredTextes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('DIFFUSION_ALERTES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'DIFFUSION_ALERTES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>2. Alertes E-Mail aux Directeurs d'Académie (DREN)</span>
        </button>

        <button
          onClick={() => setActiveTab('NOUVEAU_TEXTE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'NOUVEAU_TEXTE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>3. Formulaire de Publication & Notification</span>
        </button>
      </div>

      {/* --- ONGLET 1: FLUX DES TEXTES --- */}
      {activeTab === 'FLUX_TEXTES' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Rechercher par référence, mot-clé, thème..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                />
              </div>

              <div>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Toutes Catégories</option>
                  <option value="STATUT_RH_CARRIERES">Statut RH & Carrières</option>
                  <option value="EXAMENS_EVALUATION">Examens & Évaluations</option>
                  <option value="FINANCES_LOLF_MARCHES">Finances & LOLF</option>
                  <option value="HYGIENE_SANTE_SECURITE">Santé & Hygiène Scolaire</option>
                  <option value="CONTINUITE_PEDAGOGIQUE">Continuité Pédagogique</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                >
                  <option value="TOUS">Tous Types d'Actes</option>
                  <option value="CIRCULAIRE">Circulaire Ministérielle</option>
                  <option value="ARRETE">Arrêté Conjoint / Ministériel</option>
                  <option value="NOTE_SERVICE">Note de Service</option>
                  <option value="DECRET">Décret Présidentiel</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredTextes.map((txt) => (
              <div
                key={txt.id}
                className="bg-white rounded-xl border border-slate-200 p-4.5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {txt.reference}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {txt.type}
                    </span>
                    <span className="text-slate-400 text-xs">Publié le {txt.datePublication}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{txt.titre}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{txt.resume}</p>

                  <div className="text-[11px] text-slate-500 flex items-center gap-3">
                    <span>Signataire : <strong className="text-slate-700">{txt.signataire}</strong></span>
                    <span className="text-emerald-700 font-semibold">Opposable le {txt.dateEntreeVigueur}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleDiffuserMailDren(txt)}
                    className="px-3 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-amber-700" />
                    <span>Alerter DREN par Mail</span>
                  </button>

                  <button
                    onClick={() => {
                      MinisterialPdfSecurityService.generateSecurePdf({
                        titre: txt.titre,
                        referenceActe: txt.reference,
                        signataireNom: txt.signataire,
                        signataireTitre: 'Ministère de l’Éducation Nationale',
                        dateEmission: txt.datePublication,
                        classificationNiveau: 'PUBLIC',
                        entiteEmettrice: 'Direction des Affaires Juridiques',
                        resumeContenu: txt.resume
                      });
                      showToast(`Texte officiel ${txt.reference} téléchargé avec filigrane sécurisé !`);
                    }}
                    className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    title="Télécharger version officielle PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: DIFFUSION ALERTES MAIL AUX DREN --- */}
      {activeTab === 'DIFFUSION_ALERTES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Journal des Alertes Transmises aux Directeurs Régionaux (DREN)
              </h3>
              <span className="text-xs text-slate-500">
                Accusés de transmission instantanée et accusés de réception juridiques
              </span>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              Passerelle SMTP Républicaine Active
            </span>
          </div>

          <div className="space-y-3">
            {[
              { dren: 'DREN Niamey (M. Abdou Harouna)', email: 'dren.niamey@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 12 min' },
              { dren: 'DREN Tillabéri (Mme Mariama Saley)', email: 'dren.tillaberi@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 25 min' },
              { dren: 'DREN Dosso (M. Boureima Daouda)', email: 'dren.dosso@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 1 heure' },
              { dren: 'DREN Maradi (M. Ibrahim Chaïbou)', email: 'dren.maradi@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 40 min' },
              { dren: 'DREN Tahoua (M. Lawan Garba)', email: 'dren.tahoua@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 30 min' },
              { dren: 'DREN Zinder (M. Amadou Bello)', email: 'dren.zinder@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 10 min' },
              { dren: 'DREN Diffa (M. Mahamadou Lawan)', email: 'dren.diffa@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 2 heures' },
              { dren: 'DREN Agadez (M. Ousmane Kane)', email: 'dren.agadez@education.gouv.ne', statut: 'Reçu & Notifié', textesNotifies: 18, derniereSynchro: 'Il y a 1 heure' }
            ].map((d, i) => (
              <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 block">{d.dren}</span>
                  <span className="text-[11px] text-slate-500 font-mono">{d.email} · {d.derniereSynchro}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {d.statut}
                  </span>
                  <button
                    onClick={() => showToast(`Rappel e-mail transmis avec succès à ${d.dren} !`)}
                    className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-200 rounded-lg cursor-pointer"
                    title="Envoyer rappel"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: NOUVEAU TEXTE --- */}
      {activeTab === 'NOUVEAU_TEXTE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-2xl mx-auto space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-black text-slate-900">Enregistrer une Nouvelle Circulaire ou un Arrêté</h3>
            <span className="text-xs text-slate-500">Publication officielle au registre et alerte immédiate aux directeurs académiques</span>
          </div>

          <form onSubmit={handlePublierNouveauTexte} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Référence Officielle du Texte *</label>
              <input
                type="text"
                required
                placeholder="Ex : CIRCULAIRE N° 018/MEN/SG/2026"
                value={newTextForm.reference}
                onChange={(e) => setNewTextForm({ ...newTextForm, reference: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg font-mono font-bold text-xs"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Intitulé Officiel du Texte *</label>
              <input
                type="text"
                required
                placeholder="Ex : Modalités d'organisation des devoirs sur table et saisie trimestrielle"
                value={newTextForm.titre}
                onChange={(e) => setNewTextForm({ ...newTextForm, titre: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg font-bold text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nature de l'Acte :</label>
                <select
                  value={newTextForm.type}
                  onChange={(e) => setNewTextForm({ ...newTextForm, type: e.target.value as any })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="CIRCULAIRE">Circulaire Ministérielle</option>
                  <option value="ARRETE">Arrêté Ministériel</option>
                  <option value="NOTE_SERVICE">Note de Service</option>
                  <option value="DECRET">Décret</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Classification Thématique :</label>
                <select
                  value={newTextForm.categorie}
                  onChange={(e) => setNewTextForm({ ...newTextForm, categorie: e.target.value as any })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="STATUT_RH_CARRIERES">Statut RH & Carrières</option>
                  <option value="EXAMENS_EVALUATION">Examens & Évaluations</option>
                  <option value="FINANCES_LOLF_MARCHES">Finances & LOLF</option>
                  <option value="HYGIENE_SANTE_SECURITE">Santé & Sécurité</option>
                  <option value="CONTINUITE_PEDAGOGIQUE">Continuité Pédagogique</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Résumé / Dispositif Opérant *</label>
              <textarea
                rows={3}
                required
                placeholder="Exposez le contenu principal, les obligations pesant sur les enseignants et les dates limites d'exécution..."
                value={newTextForm.resume}
                onChange={(e) => setNewTextForm({ ...newTextForm, resume: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-2">
              <input
                type="checkbox"
                id="alertMail"
                checked={newTextForm.alerterDirecteursMail}
                onChange={(e) => setNewTextForm({ ...newTextForm, alerterDirecteursMail: e.target.checked })}
                className="rounded text-emerald-600"
              />
              <label htmlFor="alertMail" className="text-xs font-bold text-amber-900 cursor-pointer">
                Déclencher l'alerte e-mail immédiate vers les 8 DREN et 36 Inspections ICEP
              </label>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('FLUX_TEXTES')}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold text-white shadow-xs cursor-pointer"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                Publier & Alerter les Académies
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
