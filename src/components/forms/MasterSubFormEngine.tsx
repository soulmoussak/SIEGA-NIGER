import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Save,
  Send,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Printer,
  Download,
  ShieldCheck,
  ChevronRight,
  Layers,
  Building2,
  Calendar,
  User,
  Calculator,
  Edit3,
  FileCheck,
  Clock,
  Sparkles,
  ArrowRight,
  Mic
} from 'lucide-react';
import { SIGEAUser, SIRole } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { ValidationService } from '../../services/validationService';
import { LegalRuleEngine } from '../../services/legalRuleEngine';
import { AdministrativeWordEditor } from './AdministrativeWordEditor';
import { VoiceInput, VoiceTextarea, VoiceMicButton } from '../common/VoiceInput';
import { InterconnectedSigeaFieldsBlock } from '../common/InterconnectedSigeaFieldsBlock';
import { AntiDoublonModal } from '../common/AntiDoublonModal';
import { DeduplicationEngine, ConflitDoublon } from '../../services/deduplicationEngine';
import { DataQualityEngine } from '../../services/dataQualityEngine';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from '../../data/sigeaInterconnectedFormsRegistry';

export type SubFormTemplateType = 
  | 'LOGISTIQUE_ARTICLES' 
  | 'STAFFING_ENSEIGNANTS' 
  | 'FINANCES_ENGAGEMENT' 
  | 'BTP_ETAPES_TRAVAUX' 
  | 'EXAMENS_JURY_CENTRE';

export interface SubFormLineItem {
  id: string;
  champ1: string;
  champ2: string;
  champ3: string;
  champ4: number;
  champ5: number;
  champ6: string;
  statutLigne?: 'CONFORME' | 'NON_CONFORME' | 'EN_REVUE';
}

export interface MasterFormState {
  reference: string;
  titre: string;
  moduleSource: string;
  codeUEI: string;
  structureNom: string;
  region: string;
  departement: string;
  demandeurNom: string;
  demandeurRole: string;
  dateSoumission: string;
  urgence: 'NORMALE' | 'HAUTE' | 'URGENCE_ABSOLUE_CRIS';
  statutGlobal: 'BROUILLON' | 'EN_ATTENTE_VALIDATION' | 'VALIDE_DEFINITIF' | 'REJETE';
  baseLegaleId: string;
  motifRejet?: string;
  observationGenerale: string;
  codeOrganeOrganigramme?: string;
  niveauHierarchiqueRbac?: string;
  codeStructureUei?: string;
  ancrageTerritorialComplet?: string;
  moduleSourceEtSousModule?: string;
  sousSousModuleCible?: string;
  modulesDestinatairesInterconnectes?: string;
  acteurInterneResponsableId?: string;
  acteurExterneTypeEtNom?: string;
  partenairePtfCode?: string;
  codeProjetConventionPtf?: string;
  ministereInterministerielLien?: string;
  referenceProtocoleIntermin?: string;
  cleUniciteCompositeMdm?: string;
  indiceFiabiliteDonneePct?: number;
}

interface MasterSubFormEngineProps {
  initialMaster?: Partial<MasterFormState>;
  initialLines?: SubFormLineItem[];
  templateType: SubFormTemplateType;
  currentUser: SIGEAUser;
  onSaveSuccess?: (master: MasterFormState, lines: SubFormLineItem[]) => void;
  onTransmitSuccess?: (master: MasterFormState, lines: SubFormLineItem[]) => void;
  onClose?: () => void;
}

export const MasterSubFormEngine: React.FC<MasterSubFormEngineProps> = ({
  initialMaster,
  initialLines,
  templateType = 'LOGISTIQUE_ARTICLES',
  currentUser,
  onSaveSuccess,
  onTransmitSuccess,
  onClose
}) => {
  // Formulaire Maître
  const [master, setMaster] = useState<MasterFormState>({
    reference: initialMaster?.reference || `DOS-MEN-${Date.now().toString(36).toUpperCase()}`,
    titre: initialMaster?.titre || 'Dossier de régularisation et dotation scolaire officielle',
    moduleSource: initialMaster?.moduleSource || 'LOGISTIQUE',
    codeUEI: initialMaster?.codeUEI || 'UEI-NIA-EP-0012',
    structureNom: initialMaster?.structureNom || 'École Primaire Château 1',
    region: initialMaster?.region || currentUser.region || 'Niamey',
    departement: initialMaster?.departement || 'Niamey 1',
    demandeurNom: initialMaster?.demandeurNom || `${currentUser.prenom} ${currentUser.nom}`,
    demandeurRole: initialMaster?.demandeurRole || currentUser.role,
    dateSoumission: initialMaster?.dateSoumission || new Date().toISOString().split('T')[0],
    urgence: initialMaster?.urgence || 'NORMALE',
    statutGlobal: initialMaster?.statutGlobal || 'EN_ATTENTE_VALIDATION',
    baseLegaleId: initialMaster?.baseLegaleId || 'TJ-ARRETE-0117',
    observationGenerale: initialMaster?.observationGenerale || 'Demande instruite conformément aux ratios officiels de la scolarisation nigérienne.',
    codeOrganeOrganigramme: initialMaster?.codeOrganeOrganigramme || ORGANES_MEN_REFERENTIEL[6],
    niveauHierarchiqueRbac: initialMaster?.niveauHierarchiqueRbac || `Niveau ${currentUser.niveau} -> Visa N+1 : Tutelle Directe`,
    codeStructureUei: initialMaster?.codeStructureUei || initialMaster?.codeUEI || 'UEI-NIA-EP-0012',
    ancrageTerritorialComplet: initialMaster?.ancrageTerritorialComplet || `${initialMaster?.region || currentUser.region || 'Niamey'} / ${initialMaster?.departement || 'Niamey 1'} / Commune`,
    moduleSourceEtSousModule: initialMaster?.moduleSourceEtSousModule || `${initialMaster?.moduleSource || 'LOGISTIQUE'} -> master_subform`,
    sousSousModuleCible: initialMaster?.sousSousModuleCible || 'Dossier Maître & Sous-Formulaire Multi-Lignes',
    modulesDestinatairesInterconnectes: initialMaster?.modulesDestinatairesInterconnectes || 'DAF, CAMOS_PRIMATURE, RAPPORTS, MDM',
    acteurInterneResponsableId: initialMaster?.acteurInterneResponsableId || `${currentUser.matricule || 'MEN-2026'} · ${currentUser.prenom} ${currentUser.nom}`,
    acteurExterneTypeEtNom: initialMaster?.acteurExterneTypeEtNom || ACTEURS_EXTERNES_TYPES[0],
    partenairePtfCode: initialMaster?.partenairePtfCode || PTF_PARTENAIRES_REFERENTIEL[0],
    codeProjetConventionPtf: initialMaster?.codeProjetConventionPtf || `LOLF-${(initialMaster?.moduleSource || 'LOG').slice(0, 4)}-2026`,
    ministereInterministerielLien: initialMaster?.ministereInterministerielLien || MINISTERES_INTERMINISTERIELS_REFERENTIEL[1],
    referenceProtocoleIntermin: initialMaster?.referenceProtocoleIntermin || `PASS-MSF-${Date.now().toString(36).toUpperCase().slice(-5)}`
  });

  // Sous-Formulaire : Lignes métier dynamiques
  const [lines, setLines] = useState<SubFormLineItem[]>(() => {
    if (initialLines && initialLines.length > 0) return initialLines;
    
    // Initialisation intelligente selon le type de sous-formulaire
    switch (templateType) {
      case 'LOGISTIQUE_ARTICLES':
        return [
          { id: '1', champ1: 'MAN-FR-CP', champ2: 'Manuels Français CP1 (Édition Officielle MEN)', champ3: 'Exemplaires neufs', champ4: 120, champ5: 3500, champ6: 'Ratio 1 manuel pour 2 élèves', statutLigne: 'CONFORME' },
          { id: '2', champ1: 'TB-MET-2026', champ2: 'Tables-bancs biplaces à piètement métallique', champ3: 'Unités homologuées', champ4: 40, champ5: 45000, champ6: 'Déficit constaté suite aux inscriptions', statutLigne: 'CONFORME' },
          { id: '3', champ1: 'KID-SCI-01', champ2: 'Boîte de craie blanche sans poussière (x100)', champ3: 'Boîtes standard', champ4: 50, champ5: 1200, champ6: 'Fourniture courante trimestre 1', statutLigne: 'CONFORME' }
        ];
      case 'STAFFING_ENSEIGNANTS':
        return [
          { id: '1', champ1: 'AGT-84711', champ2: 'M. Ousseini Harouna', champ3: 'Instituteur Certifié', champ4: 48, champ5: 12, champ6: 'Affectation classe de CM2', statutLigne: 'CONFORME' },
          { id: '2', champ1: 'AGT-90244', champ2: 'Mme Balkissa Moussa', champ3: 'Institutrice Adjointe', champ4: 54, champ5: 8, champ6: 'Affectation classe de CE1', statutLigne: 'CONFORME' }
        ];
      case 'FINANCES_ENGAGEMENT':
        return [
          { id: '1', champ1: 'IMP-6241', champ2: 'Achat de vivres de cantine (Mil, Riz, Huile fortifiée)', champ3: 'Cantine scolaire', champ4: 15, champ5: 180000, champ6: 'Convention PAM/MEN', statutLigne: 'CONFORME' },
          { id: '2', champ1: 'IMP-6288', champ2: 'Frais d\'entretien et petit matériel sanitaire', champ3: 'Hygiène Wash', champ4: 1, champ5: 450000, champ6: 'Dotation trimestrielle', statutLigne: 'CONFORME' }
        ];
      default:
        return [
          { id: '1', champ1: 'REF-001', champ2: 'Désignation de la première composante', champ3: 'Standard', champ4: 10, champ5: 25000, champ6: 'Conforme', statutLigne: 'CONFORME' }
        ];
    }
  });

  // Modal d'édition dans l'éditeur de traitement de texte Word
  const [isWordEditorOpen, setIsWordEditorOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [conflitDoublon, setConflitDoublon] = useState<ConflitDoublon | null>(null);
  const [isAntiDoublonModalOpen, setIsAntiDoublonModalOpen] = useState(false);
  const [motifRejetModal, setMotifRejetModal] = useState(false);
  const [motifRejetInput, setMotifRejetInput] = useState('');

  // Configuration des colonnes selon le template
  const columnConfig = useMemo(() => {
    switch (templateType) {
      case 'LOGISTIQUE_ARTICLES':
        return {
          c1: 'Code Article',
          c2: 'Désignation Matériel / Fourniture',
          c3: 'Unité / Conditionnement',
          c4: 'Quantité Demandée',
          c5: 'Prix Unitaire Est. (FCFA)',
          c6: 'Motif Réglementaire'
        };
      case 'STAFFING_ENSEIGNANTS':
        return {
          c1: 'Matricule / NIM',
          c2: 'Nom & Prénom de l\'Enseignant',
          c3: 'Grade / Qualification',
          c4: 'Effectif Classe Élèves',
          c5: 'Ancienneté (Années)',
          c6: 'Charge Pédagogique'
        };
      case 'FINANCES_ENGAGEMENT':
        return {
          c1: 'Imputation LOLF',
          c2: 'Libellé de la Dépense / Prestation',
          c3: 'Bénéficiaire / Programme',
          c4: 'Quantité / Lots',
          c5: 'Montant Unitaire (FCFA)',
          c6: 'Justification Comptable'
        };
      case 'BTP_ETAPES_TRAVAUX':
        return {
          c1: 'N° Lot / Travaux',
          c2: 'Description de l\'Ouvrage',
          c3: 'Corps d\'État (Gros œuvre, Toiture)',
          c4: 'Taux Réalisation (%)',
          c5: 'Coût Estimatif Lot (FCFA)',
          c6: 'Avis Technique DIES'
        };
      default:
        return {
          c1: 'Référence',
          c2: 'Désignation',
          c3: 'Type / Catégorie',
          c4: 'Quantité',
          c5: 'Montant (FCFA)',
          c6: 'Observation'
        };
    }
  }, [templateType]);

  // Calculs automatiques en temps réel
  const totals = useMemo(() => {
    const totalQuantite = lines.reduce((acc, l) => acc + (Number(l.champ4) || 0), 0);
    const totalMontantFCFA = lines.reduce((acc, l) => acc + ((Number(l.champ4) || 0) * (Number(l.champ5) || 0)), 0);
    return {
      lignesCount: lines.length,
      totalQuantite,
      totalMontantFCFA
    };
  }, [lines]);

  // Ajouter une ligne au sous-formulaire
  const handleAddLine = () => {
    const newLine: SubFormLineItem = {
      id: Date.now().toString(),
      champ1: `REF-${(lines.length + 1).toString().padStart(3, '0')}`,
      champ2: 'Nouvelle désignation à préciser',
      champ3: 'Unité',
      champ4: 1,
      champ5: 10000,
      champ6: 'Conforme aux besoins',
      statutLigne: 'CONFORME'
    };
    setLines([...lines, newLine]);
  };

  // Modifier une ligne du sous-formulaire
  const handleUpdateLine = (id: string, field: keyof SubFormLineItem, value: any) => {
    setLines(lines.map(line => {
      if (line.id === id) {
        return { ...line, [field]: value };
      }
      return line;
    }));
  };

  // Supprimer une ligne
  const handleDeleteLine = (id: string) => {
    if (lines.length <= 1) {
      setNotification('Le sous-formulaire doit comporter au moins une ligne active.');
      setTimeout(() => setNotification(null), 3500);
      return;
    }
    setLines(lines.filter(line => line.id !== id));
  };

  const verifierFiabiliteEtUnicite = (): { ok: boolean; cleComposite: string; score: number } => {
    setErrorBanner(null);
    const payload = {
      ...master,
      id: master.reference,
      nom: master.titre,
      moduleId: master.moduleSource,
      region: master.region,
      periode: master.dateSoumission.slice(0, 7)
    };
    const rapport = DataQualityEngine.evaluerFiabiliteInterconnexion(payload, {
      domaineDedup: 'FORMULAIRE_MAITRE',
      idExclu: master.reference
    });

    if (rapport.verificationDoublon.estDoublonDetecte && rapport.verificationDoublon.conflit) {
      setConflitDoublon(rapport.verificationDoublon.conflit);
      setIsAntiDoublonModalOpen(true);
      setErrorBanner(rapport.verificationDoublon.conflit.motifRefus);
      return { ok: false, cleComposite: rapport.cleUniciteCalculee, score: rapport.scoreFiabiliteGlobal };
    }

    if (!rapport.estFiablePourEnregistrement) {
      setErrorBanner(
        `Fiabilité insuffisante (${rapport.scoreFiabiliteGlobal}%). ${rapport.anomaliesBloquantes.join(' ')} ${
          rapport.champsManquants.length ? `Champs requis : ${rapport.champsManquants.join(', ')}` : ''
        }`
      );
      return { ok: false, cleComposite: rapport.cleUniciteCalculee, score: rapport.scoreFiabiliteGlobal };
    }

    return { ok: true, cleComposite: rapport.cleUniciteCalculee, score: rapport.scoreFiabiliteGlobal };
  };

  // Enregistrer le dossier (Brouillon)
  const handleSaveDraft = async () => {
    const check = verifierFiabiliteEtUnicite();
    if (!check.ok) return;

    const savedMaster: MasterFormState = {
      ...master,
      cleUniciteCompositeMdm: check.cleComposite,
      indiceFiabiliteDonneePct: check.score
    };
    setMaster(savedMaster);

    DeduplicationEngine.enregistrerEmpreinteUnique('FORMULAIRE_MAITRE', {
      id: master.reference,
      nom: master.titre,
      codeStructureUei: master.codeStructureUei || master.codeUEI,
      codeOrganeOrganigramme: master.codeOrganeOrganigramme,
      region: master.region,
      periode: master.dateSoumission.slice(0, 7),
      codeProjetConventionPtf: master.codeProjetConventionPtf,
      cleUniciteCompositeMdm: check.cleComposite
    });

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `ENREGISTREMENT_BROUILLON_${master.moduleSource}_${master.reference}`,
      entite: 'FORMULAIRE_MAITRE_SOUS_FORMULAIRES',
      entiteId: master.reference,
      baseLegaleConcernee: master.baseLegaleId,
      donneesApres: JSON.stringify({
        master: savedMaster,
        lignesCount: lines.length,
        montantTotal: totals.totalMontantFCFA
      }),
      statut: 'SUCCES'
    });

    if (onSaveSuccess) {
      onSaveSuccess(savedMaster, lines);
    }

    setNotification(`Dossier maître enregistré (Fiabilité ${check.score}%, 0 Doublon) !`);
    setTimeout(() => setNotification(null), 3500);
  };

  // Valider et Faire suivre dans le circuit hiérarchique
  const handleTransmitWorkflow = async () => {
    const check = verifierFiabiliteEtUnicite();
    if (!check.ok) return;

    const updatedMaster: MasterFormState = {
      ...master,
      statutGlobal: 'EN_ATTENTE_VALIDATION',
      cleUniciteCompositeMdm: check.cleComposite,
      indiceFiabiliteDonneePct: check.score
    };
    setMaster(updatedMaster);

    DeduplicationEngine.enregistrerEmpreinteUnique('FORMULAIRE_MAITRE', {
      id: master.reference,
      nom: master.titre,
      codeStructureUei: master.codeStructureUei || master.codeUEI,
      codeOrganeOrganigramme: master.codeOrganeOrganigramme,
      region: master.region,
      periode: master.dateSoumission.slice(0, 7),
      codeProjetConventionPtf: master.codeProjetConventionPtf,
      cleUniciteCompositeMdm: check.cleComposite
    });

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `SOUMISSION_CIRCUIT_${master.moduleSource}_${master.reference}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: master.reference,
      baseLegaleConcernee: master.baseLegaleId,
      donneesApres: JSON.stringify({
        titre: master.titre,
        structure: master.structureNom,
        demandeur: master.demandeurNom,
        lignesCount: lines.length,
        totalMontantFCFA: totals.totalMontantFCFA,
        indiceFiabilitePct: check.score,
        cleUniciteCompositeMdm: check.cleComposite,
        statutFinal: 'EN_ATTENTE_VALIDATION'
      }),
      statut: 'SUCCES'
    });

    if (onTransmitSuccess) {
      onTransmitSuccess(updatedMaster, lines);
    }

    setNotification(`Dossier ${master.reference} transmis (Fiabilité ${check.score}%, Clé ${check.cleComposite}) !`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Rejeter le dossier avec motif légal
  const handleConfirmRejet = async () => {
    if (!motifRejetInput.trim()) {
      setNotification('Le motif juridique du rejet est obligatoire.');
      setTimeout(() => setNotification(null), 3500);
      return;
    }

    const updatedMaster: MasterFormState = {
      ...master,
      statutGlobal: 'REJETE',
      motifRejet: motifRejetInput
    };
    setMaster(updatedMaster);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `REJET_HIERARCHIQUE_${master.moduleSource}_${master.reference}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: master.reference,
      baseLegaleConcernee: master.baseLegaleId,
      donneesApres: JSON.stringify({
        motifRejet: motifRejetInput,
        valideur: `${currentUser.prenom} ${currentUser.nom}`,
        role: currentUser.role
      }),
      statut: 'SUCCES'
    });

    setMotifRejetModal(false);
    setNotification('Rejet motivé notifié et scellé dans le registre officiel.');
    setTimeout(() => setNotification(null), 3500);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-300 shadow-xl overflow-hidden space-y-6">
      {/* 1. EN-TÊTE OFFICIEL DE LA COMMANDE ET DU DOSSIER MAÎTRE */}
      <div className="bg-emerald-800 dark:bg-slate-800 text-white p-6 border-b border-emerald-900 dark:border-slate-700">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase text-emerald-100 bg-emerald-900/70 px-2.5 py-0.5 rounded border border-emerald-500/40">
                Formulaire Maître & Sous-Formulaires Imbriqués
              </span>
              <span className="text-xs text-emerald-100 font-mono">
                Réf: {master.reference} • {master.moduleSource}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                master.statutGlobal === 'VALIDE_DEFINITIF'
                  ? 'bg-emerald-100 text-emerald-800'
                  : master.statutGlobal === 'REJETE'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {master.statutGlobal}
              </span>
            </div>

            <h2 className="text-xl font-black text-white">
              {master.titre}
            </h2>

            <p className="text-xs text-emerald-50 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-emerald-200" />
              <span>{master.structureNom} ({master.codeUEI})</span>
              <span>•</span>
              <span>{master.departement}, Région de {master.region}</span>
            </p>
          </div>

          {/* Boutons d'Action Opérationnels */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsWordEditorOpen(true)}
              className="px-3.5 py-2 bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Ouvrir le dossier dans le traitement de texte Word Républicain"
            >
              <FileText className="w-4 h-4 text-emerald-700" />
              Éditer en Format Word Pro
            </button>

            <button
              onClick={handleSaveDraft}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Enregistrer Brouillon
            </button>

            <button
              onClick={() => setMotifRejetModal(true)}
              className="px-3.5 py-2 bg-rose-900/80 hover:bg-rose-900 text-rose-200 border border-rose-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4 text-rose-400" />
              Rejeter
            </button>

            <button
              onClick={handleTransmitWorkflow}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Faire Suivre (Transmettre)
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Bannière de notification */}
        {notification && (
          <div className="mt-4 p-3 bg-emerald-950/80 border border-emerald-700 text-emerald-300 rounded-lg text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}
        {errorBanner && (
          <div className="mt-4 p-3 bg-rose-950/80 border border-rose-700 text-rose-200 rounded-lg text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* 2. FORMULAIRE MAÎTRE (MASTER) */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-700" />
              Section 1 : Informations Générales du Dossier Maître
            </h3>
            <span className="text-[11px] font-mono text-slate-500 font-bold">
              Base : {master.baseLegaleId}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Objet / Intitulé du Dossier
              </label>
              <VoiceInput
                value={master.titre}
                onChangeValue={(val) => setMaster({ ...master, titre: val })}
                placeholder="Objet du dossier..."
                className="font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Structure UEI d'Affectation
              </label>
              <VoiceInput
                value={master.structureNom}
                onChangeValue={(val) => setMaster({ ...master, structureNom: val })}
                placeholder="Nom établissement ou structure..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Degré d'Urgence Réglementaire
              </label>
              <select
                value={master.urgence}
                onChange={(e) => setMaster({ ...master, urgence: e.target.value as any })}
                className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-600"
              >
                <option value="NORMALE">Normale (Délai standard 7 jours)</option>
                <option value="HAUTE">Haute (Priorité rentrée scolaire)</option>
                <option value="URGENCE_ABSOLUE_CRIS">Urgence Absolue / Crise ESU (24h)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Demandeur / Rapporteur
              </label>
              <VoiceInput
                value={master.demandeurNom}
                onChangeValue={(val) => setMaster({ ...master, demandeurNom: val })}
                placeholder="Nom du rapporteur..."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              Observation Circonstanciée & Motivation Légale
            </label>
            <VoiceTextarea
              rows={2}
              value={master.observationGenerale}
              onChangeValue={(val) => setMaster({ ...master, observationGenerale: val })}
              placeholder="Observation ou motivation réglementaire (saisie au clavier ou dictée vocale au micro)..."
            />
          </div>
        </div>

        {/* INTERCONNEXION ORGANES, PTF, INTERMINISTÉRIEL & FIABILITÉ */}
        <InterconnectedSigeaFieldsBlock
          moduleId={master.moduleSource}
          values={{
            ...master,
            baseLegaleActeId: master.baseLegaleId,
            budgetAlloueFcfa: totals.totalMontantFCFA
          }}
          domaineDedup="FORMULAIRE_MAITRE"
          idExclu={master.reference}
          onChange={(field, value) =>
            setMaster((prev) => ({
              ...prev,
              [field]: value,
              ...(field === 'codeStructureUei' ? { codeUEI: value } : {})
            }))
          }
          compact={false}
          defaultExpanded={false}
        />

        {/* 3. SOUS-FORMULAIRE : TABLEAU DE LIGNES DÉTAILLÉES (MASTER-DETAIL) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-700" />
                  Section 2 : Sous-Formulaire des Lignes Métier ({lines.length} articles/lignes)
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 flex items-center gap-1">
                  <Mic className="w-2.5 h-2.5 text-emerald-600" />
                  Dictée Cellules Active
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Grille interactive complète avec saisie vocale sur chaque cellule (textes, quantités orales et montants).
              </p>
            </div>

            <button
              onClick={handleAddLine}
              className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shadow-2xs"
            >
              <Plus className="w-4 h-4 text-emerald-700" />
              Ajouter une Ligne au Sous-Formulaire
            </button>
          </div>

          {/* Grille du sous-formulaire avec micro sur chaque cellule */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">{columnConfig.c1}</th>
                  <th className="py-2.5 px-3">{columnConfig.c2}</th>
                  <th className="py-2.5 px-3">{columnConfig.c3}</th>
                  <th className="py-2.5 px-3 text-center">{columnConfig.c4}</th>
                  <th className="py-2.5 px-3 text-right">{columnConfig.c5}</th>
                  <th className="py-2.5 px-3 text-right">Total Ligne (FCFA)</th>
                  <th className="py-2.5 px-3">{columnConfig.c6}</th>
                  <th className="py-2.5 px-3 text-center">Statut</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {lines.map((line, index) => {
                  const totalLigne = (Number(line.champ4) || 0) * (Number(line.champ5) || 0);
                  return (
                    <tr key={line.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      {/* Champ 1 : Code */}
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={line.champ1}
                            onChange={(e) => handleUpdateLine(line.id, 'champ1', e.target.value)}
                            className="w-20 font-mono font-bold text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-1 text-slate-900 dark:text-slate-100"
                          />
                          <VoiceMicButton
                            size="xs"
                            onTranscript={(t) => handleUpdateLine(line.id, 'champ1', t)}
                            tooltip="Dicter le code au micro"
                          />
                        </div>
                      </td>

                      {/* Champ 2 : Désignation */}
                      <td className="py-2 px-3">
                        <VoiceInput
                          value={line.champ2}
                          onChangeValue={(val) => handleUpdateLine(line.id, 'champ2', val)}
                          className="min-w-[180px] font-semibold"
                          placeholder="Désignation de l'article..."
                        />
                      </td>

                      {/* Champ 3 : Unité / Type */}
                      <td className="py-2 px-3">
                        <VoiceInput
                          value={line.champ3}
                          onChangeValue={(val) => handleUpdateLine(line.id, 'champ3', val)}
                          className="w-28 text-slate-700 dark:text-slate-300"
                          placeholder="Unité/Format..."
                        />
                      </td>

                      {/* Champ 4 : Quantité */}
                      <td className="py-2 px-3 text-center">
                        <VoiceInput
                          type="number"
                          isNumeric
                          value={line.champ4}
                          onChangeValue={(val) => handleUpdateLine(line.id, 'champ4', parseFloat(val) || 0)}
                          className="w-24 text-center font-bold"
                          min="0"
                        />
                      </td>

                      {/* Champ 5 : Montant Unitaire */}
                      <td className="py-2 px-3 text-right">
                        <VoiceInput
                          type="number"
                          isNumeric
                          value={line.champ5}
                          onChangeValue={(val) => handleUpdateLine(line.id, 'champ5', parseFloat(val) || 0)}
                          className="w-28 text-right font-mono"
                          min="0"
                        />
                      </td>

                      {/* Total Ligne Calculé */}
                      <td className="py-2 px-3 text-right font-mono font-bold text-emerald-800 dark:text-emerald-400 text-xs whitespace-nowrap">
                        {totalLigne.toLocaleString('fr-FR')} FCFA
                      </td>

                      {/* Champ 6 : Observation */}
                      <td className="py-2 px-3">
                        <VoiceInput
                          value={line.champ6}
                          onChangeValue={(val) => handleUpdateLine(line.id, 'champ6', val)}
                          className="min-w-[140px] text-slate-600 dark:text-slate-300"
                          placeholder="Observation..."
                        />
                      </td>

                      {/* Statut Ligne */}
                      <td className="py-2 px-3 text-center">
                        <select
                          value={line.statutLigne || 'CONFORME'}
                          onChange={(e) => handleUpdateLine(line.id, 'statutLigne', e.target.value)}
                          className={`text-[10px] font-bold rounded px-1.5 py-0.5 border ${
                            line.statutLigne === 'CONFORME'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          <option value="CONFORME">Conforme</option>
                          <option value="EN_REVUE">En Revue</option>
                          <option value="NON_CONFORME">Non Conforme</option>
                        </select>
                      </td>

                      {/* Suppression */}
                      <td className="py-2 px-3 text-center">
                        <button
                          onClick={() => handleDeleteLine(line.id)}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1 cursor-pointer"
                          title="Supprimer cette ligne"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Synthèse des Totaux Calculés */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              Total cumulé : <strong>{totals.lignesCount}</strong> composante(s) enregistrée(s) • Total Volume : <strong>{totals.totalQuantite}</strong> unités
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-700 uppercase">Impact Financier Global :</span>
              <span className="text-lg font-black text-emerald-800 font-mono bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-lg">
                {totals.totalMontantFCFA.toLocaleString('fr-FR')} FCFA
              </span>
            </div>
          </div>
        </div>

        {/* 4. SOUS-FORMULAIRE : CIRCUIT D'APPROBATION & TRAÇABILITÉ */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            Section 3 : Circuit d'Approbation Hiérarchique Multi-Niveaux Associé
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 rounded-lg shadow-2xs">
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 block">Étape 1 : Établissement</span>
              <span className="font-bold text-slate-900 dark:text-white block mt-0.5">{master.demandeurNom}</span>
              <span className="text-[10px] text-slate-500 font-mono">Visa Apposé • {master.dateSoumission}</span>
            </div>

            <div className="p-3 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg shadow-2xs">
              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">Étape 2 : Inspection (ICEP)</span>
              <span className="font-bold text-slate-900 dark:text-white block mt-0.5">Inspecteur de Circonscription</span>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">En attente de revue</span>
            </div>

            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs opacity-75">
              <span className="text-[10px] font-bold text-slate-500 block">Étape 3 : Région (DREN)</span>
              <span className="font-bold text-slate-700 dark:text-slate-300 block mt-0.5">Directeur Régional</span>
              <span className="text-[10px] text-slate-400">Échelon suivant</span>
            </div>

            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs opacity-75">
              <span className="text-[10px] font-bold text-slate-500 block">Étape 4 : Niveau Central (SG/MEN)</span>
              <span className="font-bold text-slate-700 dark:text-slate-300 block mt-0.5">Parapheur & Sceau de l&apos;État</span>
              <span className="text-[10px] text-slate-400">Signature finale</span>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DU TRAITEMENT DE TEXTE WORD PRO */}
      {isWordEditorOpen && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-5xl h-[92vh] flex flex-col">
            <AdministrativeWordEditor
              documentTitle={master.titre}
              documentCode={master.reference}
              categoryLabel={master.moduleSource}
              baseLegale={master.baseLegaleId}
              currentUser={currentUser}
              initialContent={`
                <h2 style="text-align: center; color: #047857; text-transform: uppercase;">RÉPUBLIQUE DU NIGER</h2>
                <p style="text-align: center; font-style: italic;">Fraternité - Travail - Progrès</p>
                <div style="border-bottom: 2px solid #047857; margin: 15px 0;"></div>
                <h3 style="text-align: center; margin: 15px 0;">DOSSIER ADMINISTRATIF RÉFÉRENCE : ${master.reference}</h3>
                <p><strong>Objet :</strong> ${master.titre}</p>
                <p><strong>Structure Bénéficiaire :</strong> ${master.structureNom} (${master.codeUEI})</p>
                <p><strong>Impact Budgétaire Estimé :</strong> ${totals.totalMontantFCFA.toLocaleString('fr-FR')} FCFA</p>
                <p style="margin-top: 15px;"><strong>Dispositif & Constatations :</strong></p>
                <p>${master.observationGenerale}</p>
                <p><br></p>
              `}
              onSave={(content) => {
                setNotification('Document officiel associé mis à jour dans le traitement de texte Word.');
              }}
              onClose={() => setIsWordEditorOpen(false)}
            />
          </div>
        </div>
      )}

      {/* MODAL DU MOTIF DE REJET */}
      {motifRejetModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-xl max-w-md w-full p-5 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-rose-700 font-black text-sm">
              <AlertTriangle className="w-5 h-5" />
              Motivation Juridique Obligatoire du Rejet
            </div>
            <p className="text-xs text-slate-600">
              Conformément au Titre II du CCT, tout refus de visa ou rejet d'un dossier maître doit obligatoirement être circonstancié avec une base légale.
            </p>
            <textarea
              rows={3}
              value={motifRejetInput}
              onChange={(e) => setMotifRejetInput(e.target.value)}
              className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-600"
              placeholder="Ex: Non-conformité des effectifs physiques constatés avec le ratio réglementaire..."
              required
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setMotifRejetModal(false)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmRejet}
                className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold"
              >
                Confirmer le Rejet Scellé
              </button>
            </div>
          </div>
        </div>
      )}

      <AntiDoublonModal
        isOpen={isAntiDoublonModalOpen}
        onClose={() => setIsAntiDoublonModalOpen(false)}
        conflit={conflitDoublon}
        donneesSaisies={master}
        onCorrigerSaisie={() => setIsAntiDoublonModalOpen(false)}
      />
    </div>
  );
};
