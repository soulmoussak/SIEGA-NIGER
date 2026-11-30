/**
 * SIGEA-MEN Niger V5.0 - Module Scolarisation & Continuité Éducative des Élèves Réfugiés,
 * Déplacés Internes (PDI) et Retournés — Tous Cycles MEN (Préscolaire, Primaire, Collège, Lycée, AENF/Passerelles)
 */

import React, { useState, useMemo } from 'react';
import {
  Users,
  GraduationCap,
  ShieldCheck,
  Search,
  Plus,
  FileDown,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Award,
  ArrowRight,
  Sliders,
  Eye,
  X,
  HeartPulse,
  Send
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  RefugeePdiStudentRecord,
  CycleScolaireMEN,
  ModaliteContinuite
} from '../../../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from '../../../services/esuReferralStorageService';
import {
  RichMultiSectionForm,
  RichFormField,
  RichFormSection
} from '../../forms/RichMultiSectionForm';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../../services/tableExportService';
import { SpeechDictationButton } from '../../common/SpeechDictationButton';

interface ModuleScolarisationRefugiesPdiProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

type PdiTab = 'REGISTRE' | 'PARCOURS' | 'ETA_MODE' | 'EXAMENS' | 'FICHE30';

const CYCLE_LABELS: Record<CycleScolaireMEN, string> = {
  PRESCOLAIRE: 'Préscolaire',
  PRIMAIRE: 'Primaire (CI-CM2)',
  SECONDAIRE_1ER_CYCLE: 'Collège / 1er Cycle (6e-3e)',
  SECONDAIRE_2ND_CYCLE: 'Lycée / 2nd Cycle (2nde-Tle)',
  AENF_PASSERELLE: 'AENF / Classes Passerelles (SSA-P)'
};

const MODALITE_LABELS: Record<ModaliteContinuite, string> = {
  ECOLE_HOTE_CLASSIQUE: 'École Hôte Classique',
  DOUBLE_VACATION_HOTE: 'Double Vacation (École Hôte)',
  CENTRE_ETAPE_URGENCE: 'Centre ETAPE / Tentes Urgence',
  CLASSE_PASSERELLE_SSAP: 'Classe Passerelle Accélérée (SSA-P)',
  RADIO_ORTN_TELESAHEL: 'Radio ORTN / Télé-Sahel',
  KITS_FASCICULES_KOLIBRI: 'Kits Fascicules & Serveur Kolibri'
};

const PDI_FORM_SECTIONS: RichFormSection[] = [
  {
    id: 'SEC_IDENT',
    titre: 'Identité, Statut de Mobilité & Provenance (Crise/Asile)',
    description: 'Enrôlement sans pièce obligatoire grâce au NIM Provisoire MEN et traçabilité d\'origine.'
  },
  {
    id: 'SEC_ACCUEIL',
    titre: 'Localisation d\'Accueil au Niger (Jusqu\'au Village / Site)',
    description: 'Rattachement DREN, DDEP, Commune, Village ou Camp d\'accueil et établissement récepteur.'
  },
  {
    id: 'SEC_PEDAGO',
    titre: 'Positionnement Pédagogique, Équivalence & Niveau MEN',
    description: 'Affectation dans les limites des prérogatives MEN : Préscolaire, Primaire, Collège, Lycée ou AENF/Passerelle.'
  },
  {
    id: 'SEC_EXAM',
    titre: 'Pièces Justificatives & Dérogation Examens Nationaux',
    description: 'Gestion des absences d\'actes de naissance et candidatures dérogatoires CFEPD, BEPC ou BAC.'
  },
  {
    id: 'SEC_PROT',
    titre: 'Protection, Santé, Soutien Psychosocial & Besoins Interministériels',
    description: 'Dépistage vulnérabilité, cantine, kit scolaire et préparation passerelle vers autres ministères.'
  }
];

const PDI_FORM_FIELDS: RichFormField[] = [
  { key: 'nomComplet', label: '1. Nom et Prénoms de l\'Apprenant(e)', type: 'text', sectionId: 'SEC_IDENT', required: true, placeholder: 'Ex: Ibrahim Moussa Kaka' },
  {
    key: 'sexe',
    label: '2. Sexe',
    type: 'select',
    sectionId: 'SEC_IDENT',
    required: true,
    defaultValue: 'F',
    options: [
      { value: 'F', label: 'Féminin' },
      { value: 'M', label: 'Masculin' }
    ]
  },
  { key: 'age', label: '3. Âge estimé ou attesté (ans)', type: 'number', sectionId: 'SEC_IDENT', required: true, defaultValue: 11, min: 3, max: 25 },
  {
    key: 'statutMobilite',
    label: '4. Statut de Mobilité / Déplacement',
    type: 'select',
    sectionId: 'SEC_IDENT',
    required: true,
    defaultValue: 'PDI_DEPLACE_INTERNE',
    options: [
      { value: 'REFUGIE_UNHCR', label: 'Réfugié(e) (Enregistré UNHCR / CNE)' },
      { value: 'DEMANDEUR_ASILE', label: 'Demandeur d\'asile transfrontalier' },
      { value: 'PDI_DEPLACE_INTERNE', label: 'Déplacé(e) Interne (PDI Niger)' },
      { value: 'RETOURNE_REPATRIE', label: 'Retourné(e) / Rapatrié(e)' },
      { value: 'ELEVE_HOTE_VULNERABLE', label: 'Élève Communauté Hôte Vulnérable' }
    ]
  },
  { key: 'causeDeplacement', label: '5. Cause Principale du Déplacement / Choc', type: 'select', sectionId: 'SEC_IDENT', required: true, defaultValue: 'CONFLIT_ARME', options: [
    { value: 'CONFLIT_ARME', label: 'Conflit armé / Violences' },
    { value: 'TERRORISME', label: 'Attaque / Menace terroriste' },
    { value: 'INONDATION', label: 'Inondation / Catastrophe naturelle' },
    { value: 'SECHERESSE', label: 'Sécheresse / Crise alimentaire' },
    { value: 'AUTRE', label: 'Autre choc humanitaire' }
  ] },
  { key: 'paysOuRegionOrigine', label: '6. Pays ou Région d\'Origine', type: 'text', sectionId: 'SEC_IDENT', required: true, placeholder: 'Ex: Mali (Ménaka), Nigeria (Borno), Niger (Tillabéri)...' },
  { key: 'localiteOrigine', label: '7. Ville / Village d\'Origine', type: 'text', sectionId: 'SEC_IDENT', required: true, placeholder: 'Ex: Damasak, Diagoga, Seytenga...' },
  { key: 'langueMaternelle', label: '8. Langue Maternelle / Langue d\'Apprentissage', type: 'text', sectionId: 'SEC_IDENT', required: true, defaultValue: 'Hausa / Français', placeholder: 'Hausa, Zarma, Tamajaq, Fulfulde, Kanuri, Arabe...' },
  { key: 'dateInscription', label: '9. Date d\'Accueil & d\'Inscription', type: 'date', sectionId: 'SEC_ACCUEIL', required: true, defaultValue: '2026-09-25' },
  {
    key: 'regionAccueil',
    label: '10. Région d\'Accueil (DREN)',
    type: 'select',
    sectionId: 'SEC_ACCUEIL',
    required: true,
    defaultValue: 'Diffa',
    options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => ({ value: r, label: `DREN ${r}` }))
  },
  { key: 'departementAccueil', label: '11. Département d\'Accueil (DDEP)', type: 'text', sectionId: 'SEC_ACCUEIL', required: true, placeholder: 'Ex: Diffa, Torodi, Abalak...' },
  { key: 'communeAccueil', label: '12. Commune d\'Accueil', type: 'text', sectionId: 'SEC_ACCUEIL', required: true, placeholder: 'Ex: Chétimari, Makalondi...' },
  { key: 'villageOuSiteAccueil', label: '13. Village, Site PDI ou Camp d\'Accueil', type: 'text', sectionId: 'SEC_ACCUEIL', required: true, placeholder: 'Ex: Camp Sayam Forage, Site Tillabéri Nord...' },
  { key: 'etablissementAccueil', label: '14. Établissement / Centre ETAPE / AENF d\'Affectation', type: 'text', sectionId: 'SEC_ACCUEIL', required: true, colSpan: 2, placeholder: 'Ex: CEG Chétimari / Centre Éducatif Sayam' },
  { key: 'dernierNiveauAtteste', label: '15. Dernier Niveau Déclaré / Pays Scolaire Précédent', type: 'text', sectionId: 'SEC_PEDAGO', required: true, placeholder: 'Ex: 4ème Collège (Burkina) ou Primary 5 (Nigeria)' },
  { key: 'moisInterruption', label: '16. Durée d\'Interruption Scolaire (Mois)', type: 'number', sectionId: 'SEC_PEDAGO', defaultValue: 4 },
  { key: 'scoreTestPositionnement', label: '17. Note Test de Positionnement ICEP/IESG (/100)', type: 'number', sectionId: 'SEC_PEDAGO', required: true, defaultValue: 68, min: 0, max: 100 },
  {
    key: 'cycleScolaire',
    label: '18. Cycle Scolaire MEN Assigné',
    type: 'select',
    sectionId: 'SEC_PEDAGO',
    required: true,
    defaultValue: 'PRIMAIRE',
    options: [
      { value: 'PRESCOLAIRE', label: 'Préscolaire (3-5 ans)' },
      { value: 'PRIMAIRE', label: 'Primaire (CI à CM2)' },
      { value: 'SECONDAIRE_1ER_CYCLE', label: 'Secondaire 1er Cycle / Collège (6e à 3e)' },
      { value: 'SECONDAIRE_2ND_CYCLE', label: 'Secondaire 2nd Cycle / Lycée (2nde à Tle)' },
      { value: 'AENF_PASSERELLE', label: 'AENF / Classe Passerelle Accélérée (SSA-P)' }
    ]
  },
  { key: 'classeAffectee', label: '19. Classe / Cohorte Exacte d\'Intégration', type: 'text', sectionId: 'SEC_PEDAGO', required: true, placeholder: 'Ex: CM2 A, 4ème B, Terminale D, Passerelle Niv.2' },
  {
    key: 'modaliteApprentissage',
    label: '20. Modalité de Continuité Pédagogique',
    type: 'select',
    sectionId: 'SEC_PEDAGO',
    required: true,
    defaultValue: 'ECOLE_HOTE_CLASSIQUE',
    options: Object.entries(MODALITE_LABELS).map(([k, v]) => ({ value: k, label: v }))
  },
  { key: 'possedeActeNaissance', label: '21. Possède un Acte de Naissance / Carte CNE ?', type: 'checkbox', sectionId: 'SEC_EXAM', defaultValue: false, helperText: 'Oui — Pièce d\'état civil disponible (sinon NIM Provisoire généré)' },
  { key: 'possedeBulletinOrigine', label: '22. Possède Bulletin ou Attestation Scolaire d\'Origine ?', type: 'checkbox', sectionId: 'SEC_EXAM', defaultValue: false, helperText: 'Oui — Relevé ou certificat d\'origine joint' },
  {
    key: 'candidatExamenNational',
    label: '23. Candidature Examen National MEN (Année en cours)',
    type: 'select',
    sectionId: 'SEC_EXAM',
    required: true,
    defaultValue: 'AUCUN',
    options: [
      { value: 'AUCUN', label: 'Non concerné (classe intermédiaire)' },
      { value: 'CFEPD', label: 'CFEPD (Fin Primaire)' },
      { value: 'BEPC', label: 'BEPC (Fin Collège)' },
      { value: 'BAC', label: 'Baccalauréat (Fin Lycée)' }
    ]
  },
  { key: 'derogationExamenValidee', label: '24. Dérogation Examen Sans Acte Demandée / Accordée', type: 'checkbox', sectionId: 'SEC_EXAM', defaultValue: false, helperText: 'Oui — Inscription dérogatoire DEXCO activée sous NIM provisoire' },
  { key: 'tuteurLegal', label: '25. Nom du Parent / Tuteur Légal ou Chef de Site', type: 'text', sectionId: 'SEC_PROT', required: true, placeholder: 'Ex: Moussa Ali (Père) ou Tuteur HCR' },
  { key: 'telephoneTuteur', label: '26. Téléphone Tuteur / Point Focal Site', type: 'text', sectionId: 'SEC_PROT', required: true, placeholder: '+227 9X XX XX XX' },
  { key: 'besoinSoutienPsychosocial', label: '27. Besoin de Soutien Psychosocial (Traumatisme Crise) ?', type: 'checkbox', sectionId: 'SEC_PROT', defaultValue: true, helperText: 'Oui — Orientation vers cellule d\'écoute scolaire / MSP' },
  { key: 'cantineOuRation', label: '28. Bénéficie de Cantine Scolaire / Ration PAM ?', type: 'checkbox', sectionId: 'SEC_PROT', defaultValue: true, helperText: 'Oui — Prise en charge alimentaire scolaire active' },
  { key: 'kitScolaireRecu', label: '29. Kit Scolaire & Manuels d\'Urgence Remis ?', type: 'checkbox', sectionId: 'SEC_PROT', defaultValue: true, helperText: 'Oui — Kit complet remis' },
  { key: 'handicapOuVulnerabilite', label: '30a. Vulnérabilité Spécifique (ENA, Handicap, Malnutrition, Risque VBG)', type: 'text', sectionId: 'SEC_PROT', placeholder: 'Ex: Enfant non accompagné, Malvoyant, Aucune...' },
  { key: 'observationsPedagogiques', label: '30b. Observations Pédagogiques & Orientation Interministérielle Éventuelle', type: 'textarea', sectionId: 'SEC_PROT', colSpan: 3, placeholder: 'Préciser les besoins en tutorat, jugement supplétif Intérieur, CRENI Santé, Action Sociale, MEFTP ou MESRIT...' }
];

export const ModuleScolarisationRefugiesPdi: React.FC<ModuleScolarisationRefugiesPdiProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<PdiTab>('REGISTRE');
  const [students, setStudents] = useState<RefugeePdiStudentRecord[]>(() =>
    EsuReferralStorageService.getPdiStudents()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [cycleFilter, setCycleFilter] = useState<string>('ALL');
  const [statutFilter, setStatutFilter] = useState<string>('ALL');
  const [selectedStudent, setSelectedStudent] = useState<RefugeePdiStudentRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // État pour l'outil d'équivalence / placement rapide
  const [editingPlacementId, setEditingPlacementId] = useState<string | null>(null);
  const [placementClass, setPlacementClass] = useState('');
  const [placementModalite, setPlacementModalite] = useState<ModaliteContinuite>('ECOLE_HOTE_CLASSIQUE');

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  React.useEffect(() => {
    const refresh = () => setStudents(EsuReferralStorageService.getPdiStudents());
    window.addEventListener('sigea:esu_data_updated', refresh);
    return () => window.removeEventListener('sigea:esu_data_updated', refresh);
  }, []);

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'pdi_registre') setActiveTab('REGISTRE');
    else if (activeSubModule === 'pdi_parcours') setActiveTab('PARCOURS');
    else if (activeSubModule === 'pdi_eta_mode') setActiveTab('ETA_MODE');
    else if (activeSubModule === 'pdi_examens') setActiveTab('EXAMENS');
    else if (activeSubModule === 'pdi_fiche30') setActiveTab('FICHE30');
  }, [activeSubModule]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return students.filter(s => {
      if (cycleFilter !== 'ALL' && s.cycleScolaire !== cycleFilter) return false;
      if (statutFilter !== 'ALL' && s.statutMobilite !== statutFilter) return false;
      if (!q) return true;
      return (
        s.nomComplet.toLowerCase().includes(q) ||
        s.nimProvisoire.toLowerCase().includes(q) ||
        s.regionAccueil.toLowerCase().includes(q) ||
        s.communeAccueil.toLowerCase().includes(q) ||
        s.etablissementAccueil.toLowerCase().includes(q) ||
        s.paysOuRegionOrigine.toLowerCase().includes(q)
      );
    });
  }, [students, searchQuery, cycleFilter, statutFilter]);

  const stats = useMemo(() => {
    const sansActe = students.filter(s => !s.possedeActeNaissance).length;
    const examCandidats = students.filter(s => s.candidatExamenNational !== 'AUCUN').length;
    const soutienPsy = students.filter(s => s.besoinSoutienPsychosocial).length;
    const filles = students.filter(s => s.sexe === 'F').length;
    const parCycle: Record<CycleScolaireMEN, number> = {
      PRESCOLAIRE: students.filter(s => s.cycleScolaire === 'PRESCOLAIRE').length,
      PRIMAIRE: students.filter(s => s.cycleScolaire === 'PRIMAIRE').length,
      SECONDAIRE_1ER_CYCLE: students.filter(s => s.cycleScolaire === 'SECONDAIRE_1ER_CYCLE').length,
      SECONDAIRE_2ND_CYCLE: students.filter(s => s.cycleScolaire === 'SECONDAIRE_2ND_CYCLE').length,
      AENF_PASSERELLE: students.filter(s => s.cycleScolaire === 'AENF_PASSERELLE').length
    };
    return { total: students.length, sansActe, examCandidats, soutienPsy, filles, parCycle };
  }, [students]);

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'Registre National de Continuité Éducative des Élèves Réfugiés & PDI',
      subtitle: 'Prise en charge dans tous les cycles MEN (Préscolaire, Primaire, Collège, Lycée, AENF)',
      category: 'Éducation en Situations d\'Urgence (ESU / EiE)',
      referenceCode: 'MEN-PDI-2026',
      legalBase: 'Constitution du Niger · Protocole Écoles Sûres · Directives DEXCO/DGAENF',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'NIM Provisoire', key: 'nimProvisoire', width: 32 },
        { header: 'Élève & Statut', key: 'eleve', width: 42 },
        { header: 'Origine', key: 'paysOuRegionOrigine', width: 35 },
        { header: 'Accueil & École', key: 'accueil', width: 45 },
        { header: 'Cycle / Classe', key: 'cycleClasse', width: 35 },
        { header: 'Acte / Examen', key: 'etatCivil', width: 30 }
      ],
      data: filteredStudents.map(s => ({
        nimProvisoire: s.nimProvisoire,
        eleve: `${s.nomComplet} (${s.sexe}, ${s.age}a) · ${s.statutMobilite}`,
        paysOuRegionOrigine: s.paysOuRegionOrigine,
        accueil: `${s.regionAccueil} · ${s.etablissementAccueil}`,
        cycleClasse: `${CYCLE_LABELS[s.cycleScolaire]} · ${s.classeAffectee}`,
        etatCivil: `${s.possedeActeNaissance ? 'Acte OK' : 'Sans Acte'} · ${s.candidatExamenNational}`
      })),
      metrics: [
        { label: 'Apprenants PDI/Réf.', value: stats.total },
        { label: 'Filles', value: stats.filles },
        { label: 'Sans Acte (NIM Prov.)', value: stats.sansActe },
        { label: 'Candidats Examens', value: stats.examCandidats }
      ],
      filename: `SIGEA_Refugies_PDI_${new Date().toISOString().split('T')[0]}`,
      themeColor: 'OCRE'
    });
  };

  const handleExportExcel = () => {
    TableDataExportService.exportToExcel({
      filename: `SIGEA_Refugies_PDI_${new Date().toISOString().split('T')[0]}`,
      title: 'Registre Scolarisation Réfugiés & PDI (Tous Cycles MEN)',
      sheetName: 'Refugies_PDI',
      data: filteredStudents.map(s => ({
        NIM_Provisoire: s.nimProvisoire,
        Nom: s.nomComplet,
        Sexe: s.sexe,
        Age: s.age,
        Statut: s.statutMobilite,
        Origine: `${s.paysOuRegionOrigine} (${s.localiteOrigine})`,
        Region_Accueil: s.regionAccueil,
        Commune: s.communeAccueil,
        Etablissement: s.etablissementAccueil,
        Cycle: CYCLE_LABELS[s.cycleScolaire],
        Classe: s.classeAffectee,
        Modalite: MODALITE_LABELS[s.modaliteApprentissage],
        Acte_Naissance: s.possedeActeNaissance ? 'OUI' : 'NON',
        Examen_National: s.candidatExamenNational,
        Derogation_Examen: s.derogationExamenValidee ? 'VALIDEE' : 'EN_ATTENTE',
        Soutien_PSS: s.besoinSoutienPsychosocial ? 'OUI' : 'NON'
      }))
    });
  };

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-700 text-white shadow-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* En-tête Institutionnel */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <span>CONTINUITÉ ÉDUCATIVE EN SITUATION D'URGENCE</span>
              <span>·</span>
              <span>PRÉSCOLAIRE → PRIMAIRE → COLLÈGE → LYCÉE → AENF</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <GraduationCap className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              Scolarisation des Réfugiés, Déplacés Internes (PDI) &amp; Zones Difficiles
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Garantie du droit à l'éducation dans les prérogatives du MEN : inscription immédiate sans pièce d'état civil via NIM provisoire, test de positionnement, équivalences transfrontalières, classes passerelles (SSA-P), centres ETAPE, cours radio/Kolibri et dérogations aux examens (CFEPD, BEPC, BAC).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Excel
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              PDF Registre
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('FICHE30')}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Enrôler Élève Réfugié / PDI (30 Champs)
            </button>
          </div>
        </div>

        {/* Répartition par Cycle MEN */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Enrôlés</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{stats.total}</div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">{stats.filles} filles</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Préscolaire &amp; Primaire</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {stats.parCycle.PRESCOLAIRE + stats.parCycle.PRIMAIRE}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">CI–CM2 &amp; Jardins</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Collège (1er Cycle)</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {stats.parCycle.SECONDAIRE_1ER_CYCLE}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">6ème à 3ème</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Lycée (2nd Cycle)</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {stats.parCycle.SECONDAIRE_2ND_CYCLE}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">2nde à Terminale</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">AENF &amp; Passerelles</div>
            <div className="text-xl font-black font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">
              {stats.parCycle.AENF_PASSERELLE}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Rattrapage accéléré</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Sans Acte / Examens</div>
            <div className="text-xl font-black font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-0.5">
              {stats.sansActe} / {stats.examCandidats}
            </div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold">NIM Provisoire actif</div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 gap-y-1 ">
        {[
          { id: 'REGISTRE', label: `1. Registre Tous Niveaux (${students.length})`, icon: <Users className="w-4 h-4" /> },
          { id: 'PARCOURS', label: '2. Positionnement & Équivalences', icon: <Sliders className="w-4 h-4" /> },
          { id: 'ETA_MODE', label: '3. Centres ETAPE & Modalités Alternatives', icon: <Radio className="w-4 h-4" /> },
          { id: 'EXAMENS', label: `4. Dérogations Examens CFEPD/BEPC/BAC (${stats.examCandidats})`, icon: <Award className="w-4 h-4" /> },
          { id: 'FICHE30', label: '5. Fiche Enrôlement Complète (30 Champs)', icon: <Plus className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as PdiTab)}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-amber-600 text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1 : REGISTRE */}
      {activeTab === 'REGISTRE' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher élève, NIM provisoire, commune, origine..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <SpeechDictationButton size="sm" iconOnly onTranscript={t => setSearchQuery(t)} />
            </div>

            <select
              value={cycleFilter}
              onChange={e => setCycleFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous Cycles MEN (Préscolaire → Tle &amp; AENF)</option>
              {Object.entries(CYCLE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>

            <select
              value={statutFilter}
              onChange={e => setStatutFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous Statuts Mobilité</option>
              <option value="REFUGIE_UNHCR">Réfugié UNHCR</option>
              <option value="DEMANDEUR_ASILE">Demandeur d'asile</option>
              <option value="PDI_DEPLACE_INTERNE">Déplacé Interne (PDI)</option>
              <option value="RETOURNE_REPATRIE">Retourné / Rapatrié</option>
            </select>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-black uppercase text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-3">NIM Provisoire &amp; Élève</th>
                    <th className="py-3 px-3">Statut &amp; Origine</th>
                    <th className="py-3 px-3">Accueil (DREN / École)</th>
                    <th className="py-3 px-3">Cycle &amp; Classe Affectée</th>
                    <th className="py-3 px-3">État Civil &amp; Examen</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredStudents.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-amber-700 dark:text-amber-400">{s.nimProvisoire}</div>
                        <div className="font-black text-slate-900 dark:text-white">{s.nomComplet}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {s.sexe === 'F' ? 'Fille' : 'Garçon'} · {s.age} ans · {s.langueMaternelle}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{s.statutMobilite}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{s.paysOuRegionOrigine}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{s.etablissementAccueil}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          {s.regionAccueil} · {s.communeAccueil} ({s.villageOuSiteAccueil})
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-emerald-700 dark:text-emerald-400">{CYCLE_LABELS[s.cycleScolaire]}</div>
                        <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">{s.classeAffectee}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{MODALITE_LABELS[s.modaliteApprentissage]}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className={`font-bold ${s.possedeActeNaissance ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {s.possedeActeNaissance ? 'Acte Naissance OK' : 'Sans Acte · NIM Provisoire'}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          {s.candidatExamenNational !== 'AUCUN'
                            ? `Candidat ${s.candidatExamenNational} (${s.derogationExamenValidee ? 'Validé' : 'En attente'})`
                            : 'Hors année d\'examen'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(s)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Dossier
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

      {/* TAB 2 : POSITIONNEMENT & EQUIVALENCES */}
      {activeTab === 'PARCOURS' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Commission Pédagogique d'Équivalence &amp; Placement Rapide (ICEP / IESG / IAENF)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Règle MEN : Aucun enfant réfugié ou déplacé ne peut être refoulé faute de bulletin. Le test de positionnement détermine sa classe exacte ou son orientation en classe passerelle (SSA-P).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {students.map(s => {
                const isEditing = editingPlacementId === s.id;
                return (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-400">
                          {s.nimProvisoire} · Origine : {s.dernierNiveauAtteste}
                        </div>
                        <div className="text-sm font-black text-slate-900 dark:text-white">{s.nomComplet}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Test positionnement : <span className="font-mono font-bold">{s.scoreTestPositionnement}/100</span> · {CYCLE_LABELS[s.cycleScolaire]}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditing) {
                            setEditingPlacementId(null);
                          } else {
                            setEditingPlacementId(s.id);
                            setPlacementClass(s.classeAffectee);
                            setPlacementModalite(s.modaliteApprentissage);
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        {isEditing ? 'Annuler' : 'Ajuster Placement'}
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={placementClass}
                          onChange={e => setPlacementClass(e.target.value)}
                          placeholder="Classe affectée"
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        />
                        <select
                          value={placementModalite}
                          onChange={e => setPlacementModalite(e.target.value as ModaliteContinuite)}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        >
                          {Object.entries(MODALITE_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = EsuReferralStorageService.updatePdiPlacement(
                              s.id,
                              { classeAffectee: placementClass, modaliteApprentissage: placementModalite },
                              currentUser
                            );
                            setStudents(updated);
                            setEditingPlacementId(null);
                            notify(`Placement pédagogique mis à jour pour ${s.nomComplet}`);
                          }}
                          className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Valider Repositionnement ICEP/IESG
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-700 dark:text-slate-300">
                        Affectation actuelle : <span className="font-bold text-slate-900 dark:text-white">{s.classeAffectee}</span> ({MODALITE_LABELS[s.modaliteApprentissage]})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3 : CENTRES ETAPE & MODALITES */}
      {activeTab === 'ETA_MODE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(MODALITE_LABELS).map(([code, label]) => {
            const count = students.filter(s => s.modaliteApprentissage === code).length;
            return (
              <div key={code} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">{code}</span>
                  <span className="font-mono text-lg font-black tabular-nums text-slate-900 dark:text-white">{count} él.</span>
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">{label}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {code === 'CENTRE_ETAPE_URGENCE' && 'Espaces Temporaires d\'Apprentissage et de Protection de l\'Enfant sous tentes préfabriquées dans les camps et sites de repli.'}
                  {code === 'DOUBLE_VACATION_HOTE' && 'Accueil matin/après-midi dans les écoles hôtes de villages sans exclusion des élèves résidents.'}
                  {code === 'CLASSE_PASSERELLE_SSAP' && 'Programme accéléré 9 mois (Stratégie de Scolarisation Accélérée / Passerelle) pour réintégrer le cursus formel.'}
                  {code === 'RADIO_ORTN_TELESAHEL' && 'Leçons diffusées sur Voix du Sahel et radios communautaires rurales en zones fermées pour insécurité.'}
                  {code === 'KITS_FASCICULES_KOLIBRI' && 'Fascicules auto-portants bilingues + micro-serveurs solaires Kolibri hors-ligne avec tutorat communautaire.'}
                  {code === 'ECOLE_HOTE_CLASSIQUE' && 'Intégration directe en classe ordinaire (Préscolaire, Primaire, CEG ou Lycée) avec gratuité des frais.'}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4 : DEROGATIONS EXAMENS */}
      {activeTab === 'EXAMENS' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Procédure Dérogatoire Examens Nationaux (CFEPD, BEPC, BAC) &amp; Passerelle État Civil
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Tout candidat PDI ou réfugié ayant perdu ses documents civils bénéficie d'une inscription dérogatoire DEXCO sur NIM provisoire pendant que le dossier est référé au Ministère de l'Intérieur / Mairies.
              </p>
            </div>
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_protection_etatcivil')}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Référer Sans-Acte à l'Intérieur / DREC
              </button>
            )}
          </div>

          <div className="space-y-3">
            {students.filter(s => s.candidatExamenNational !== 'AUCUN' || !s.possedeActeNaissance).map(s => (
              <div key={s.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{s.nimProvisoire}</span>
                    <span>·</span>
                    <span className="font-black text-slate-900 dark:text-white">{s.nomComplet}</span>
                    <span>·</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {s.candidatExamenNational !== 'AUCUN' ? `Candidat ${s.candidatExamenNational}` : CYCLE_LABELS[s.cycleScolaire]}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {s.etablissementAccueil} ({s.regionAccueil}) · {s.possedeActeNaissance ? 'Acte disponible' : 'Acte de naissance absent'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {s.candidatExamenNational !== 'AUCUN' && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = EsuReferralStorageService.toggleDerogationExamenPdi(s.id, currentUser);
                        setStudents(next);
                        notify(`Statut dérogation ${s.candidatExamenNational} actualisé pour ${s.nomComplet}`);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        s.derogationExamenValidee
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white dark:bg-slate-900 border border-amber-500 text-amber-800 dark:text-amber-300 hover:bg-amber-50'
                      }`}
                    >
                      {s.derogationExamenValidee ? `Dérogation ${s.candidatExamenNational} Validée` : `Accorder Dérogation ${s.candidatExamenNational}`}
                    </button>
                  )}
                  {onNavigateToModule && (
                    <button
                      type="button"
                      onClick={() => onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_fiche30')}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Ouvrir Bordereau Référencement
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5 : FICHE 30 CHAMPS */}
      {activeTab === 'FICHE30' && (
        <RichMultiSectionForm
          formCode="F-PDI-30"
          title="Dossier Individuel Complet d'Enrôlement & Continuité Élève Réfugié / PDI"
          subtitle="Formulaire détaillé (30+ champs) couvrant l'accueil scolaire sans exclusion du Préscolaire à la Terminale et AENF"
          legalBasis="Loi 98-12 · Directive Ministérielle ESU Sans Exclusion Documentaire"
          sections={PDI_FORM_SECTIONS}
          fields={PDI_FORM_FIELDS}
          currentUser={currentUser}
          submitLabel="Inscrire & Générer NIM Provisoire"
          onSubmitForm={vals => {
            const created = EsuReferralStorageService.addPdiStudent(
              {
                nomComplet: vals.nomComplet,
                sexe: vals.sexe || 'F',
                age: Number(vals.age || 10),
                statutMobilite: vals.statutMobilite,
                paysOuRegionOrigine: vals.paysOuRegionOrigine,
                localiteOrigine: vals.localiteOrigine,
                regionAccueil: vals.regionAccueil,
                departementAccueil: vals.departementAccueil,
                communeAccueil: vals.communeAccueil,
                villageOuSiteAccueil: vals.villageOuSiteAccueil,
                etablissementAccueil: vals.etablissementAccueil,
                cycleScolaire: vals.cycleScolaire,
                classeAffectee: vals.classeAffectee,
                dernierNiveauAtteste: vals.dernierNiveauAtteste,
                possedeActeNaissance: Boolean(vals.possedeActeNaissance),
                possedeBulletinOrigine: Boolean(vals.possedeBulletinOrigine),
                scoreTestPositionnement: Number(vals.scoreTestPositionnement || 60),
                modaliteApprentissage: vals.modaliteApprentissage,
                candidatExamenNational: vals.candidatExamenNational || 'AUCUN',
                derogationExamenValidee: Boolean(vals.derogationExamenValidee),
                besoinSoutienPsychosocial: Boolean(vals.besoinSoutienPsychosocial),
                handicapOuVulnerabilite: vals.handicapOuVulnerabilite || 'Aucune',
                langueMaternelle: vals.langueMaternelle || 'Hausa',
                tuteurLegal: vals.tuteurLegal,
                telephoneTuteur: vals.telephoneTuteur,
                cantineOuRation: Boolean(vals.cantineOuRation),
                kitScolaireRecu: Boolean(vals.kitScolaireRecu),
                statutReferencementExterne: 'AUCUN',
                dateInscription: vals.dateInscription || new Date().toISOString().split('T')[0],
                observationsPedagogiques: vals.observationsPedagogiques || 'Inscrit en continuité ESU.'
              },
              currentUser
            );
            setStudents(EsuReferralStorageService.getPdiStudents());
            notify(`Élève inscrit sous NIM Provisoire ${created.nimProvisoire}`);
          }}
        />
      )}

      {/* MODAL DETAIL ELEVE */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                  {selectedStudent.nimProvisoire} · {selectedStudent.statutMobilite}
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {selectedStudent.nomComplet}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {CYCLE_LABELS[selectedStudent.cycleScolaire]} · {selectedStudent.classeAffectee} · {selectedStudent.etablissementAccueil}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Provenance</div>
                <div className="font-bold text-slate-900 dark:text-white">{selectedStudent.paysOuRegionOrigine} ({selectedStudent.localiteOrigine})</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Tuteur / Contact</div>
                <div className="font-bold text-slate-900 dark:text-white">{selectedStudent.tuteurLegal} · {selectedStudent.telephoneTuteur}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Positionnement &amp; Modalité</div>
                <div className="font-bold text-slate-900 dark:text-white">Score {selectedStudent.scoreTestPositionnement}/100 · {MODALITE_LABELS[selectedStudent.modaliteApprentissage]}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Protection &amp; Santé</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedStudent.besoinSoutienPsychosocial ? 'Suivi Psychosocial Requis · ' : ''}{selectedStudent.handicapOuVulnerabilite}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-white">Observations pédagogiques : </span>
              {selectedStudent.observationsPedagogiques}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              {onNavigateToModule && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStudent(null);
                    onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_fiche30');
                  }}
                  className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Référer vers Ministère Partenaire (Intérieur / Social / Santé / MEFTP / MESRIT)
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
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
