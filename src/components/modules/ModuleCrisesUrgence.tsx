/**
 * SIGEA-MEN Niger V5.0 - Module Crises Multi-Aléas & Éducation en Situations d'Urgence (ESU / EiE)
 * Prise en charge des conflits armés, terrorisme, inondations, sécheresses, incendies de paillotes,
 * tempêtes de sable, canicules, épidémies et déplacements massifs (Réfugiés / PDI).
 */

import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Tent,
  Users,
  Radio,
  Plus,
  FileDown,
  FileSpreadsheet,
  CheckCircle2,
  ArrowRight,
  Search,
  Send,
  Compass,
  BookOpen
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import {
  HAZARDS_ESU_NIGER,
  CrisisEventRecord,
  TypeAleaNiger,
  ZoneSecuriteNiveau
} from '../../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from '../../services/esuReferralStorageService';
import {
  RichMultiSectionForm,
  RichFormField,
  RichFormSection
} from '../forms/RichMultiSectionForm';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { TableDataExportService } from '../../services/tableExportService';
import { SpeechDictationButton } from '../common/SpeechDictationButton';

interface ModuleCrisesUrgenceProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

type CrisisTab = 'VEILLE' | 'MULTI_ALEAS' | 'ETA' | 'DEPLACES' | 'PLANS' | 'FICHE30';

const ESU_FORM_SECTIONS: RichFormSection[] = [
  {
    id: 'SEC_LOC',
    titre: 'Localisation Territoriale Précise (Jusqu\'au Village / Campement)',
    description: 'Circonscription DREN, DDEP, Commune et liste des villages ou hameaux touchés.'
  },
  {
    id: 'SEC_ALEA',
    titre: 'Qualification de l\'Aléa (Conflit, Terrorisme ou Catastrophe Naturelle)',
    description: 'Typologie officielle des chocs et niveau d\'alerte sécuritaire.'
  },
  {
    id: 'SEC_BILAN',
    titre: 'Bilan Humain, Pédagogique & Infrastructures Scolaires',
    description: 'Nombre d\'écoles fermées, salles détruites, élèves et enseignants déplacés ou affectés.'
  },
  {
    id: 'SEC_CONT',
    titre: 'Dispositif Immédiat de Continuité Éducative MEN',
    description: 'Tentes ETA déployées, double vacation, cours Radio ORTN / Kolibri et réouverture sécurisée.'
  },
  {
    id: 'SEC_INTER',
    titre: 'Besoins Urgents, Coordination FDS / PTF & Saisine Interministérielle',
    description: 'Arbitrage Secrétariat Général, partenaires mobilisés et actions hors prérogatives MEN.'
  }
];

const ESU_FORM_FIELDS: RichFormField[] = [
  {
    key: 'region',
    label: '1. Région / DREN Sinistrée',
    type: 'select',
    sectionId: 'SEC_LOC',
    required: true,
    defaultValue: 'Tillabéri',
    options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => ({ value: r, label: `DREN ${r}` }))
  },
  { key: 'departement', label: '2. Département / DDEP', type: 'text', sectionId: 'SEC_LOC', required: true, placeholder: 'Ex: Torodi, Bosso, Gaya...' },
  { key: 'commune', label: '3. Commune(s) Impactée(s)', type: 'text', sectionId: 'SEC_LOC', required: true, placeholder: 'Ex: Commune Rurale Makalondi' },
  { key: 'inspectionLocale', label: '4. Inspection ICEP / IESG / IAENF Concernée', type: 'text', sectionId: 'SEC_LOC', required: true, defaultValue: 'ICEP Circonscription' },
  { key: 'villagesImpactes', label: '5. Villages, Hameaux, Campements ou Sites Touchés', type: 'text', sectionId: 'SEC_LOC', required: true, colSpan: 2, placeholder: 'Énumérer tous les villages concernés...' },
  { key: 'latitude', label: '6. Latitude Épicentre', type: 'number', sectionId: 'SEC_LOC', defaultValue: 13.5 },
  { key: 'longitude', label: '7. Longitude Épicentre', type: 'number', sectionId: 'SEC_LOC', defaultValue: 2.1 },
  { key: 'dateDeclenchement', label: '8. Date de Survenue de la Crise', type: 'date', sectionId: 'SEC_ALEA', required: true, defaultValue: '2026-09-25' },
  {
    key: 'alea',
    label: '9. Nature Principale de l\'Aléa / Crise',
    type: 'select',
    sectionId: 'SEC_ALEA',
    required: true,
    defaultValue: 'INONDATION_CRUE',
    options: HAZARDS_ESU_NIGER.map(h => ({ value: h.code, label: h.label }))
  },
  {
    key: 'niveauSecurite',
    label: '10. Niveau d\'Alerte & Zone Sécurité',
    type: 'select',
    sectionId: 'SEC_ALEA',
    required: true,
    defaultValue: 'ROUGE_CRITIQUE',
    options: [
      { value: 'ROUGE_CRITIQUE', label: 'ALERTE ROUGE · Danger Imminent / Fermeture' },
      { value: 'ORANGE_VIGILANCE', label: 'ALERTE ORANGE · Vigilance / Risque Élevé' },
      { value: 'VERTE_NORMALE', label: 'ALERTE VERTE · Surveillance Post-Crise' }
    ]
  },
  {
    key: 'statut',
    label: '11. Phase Opérationnelle Actuelle',
    type: 'select',
    sectionId: 'SEC_ALEA',
    required: true,
    defaultValue: 'ALERTE_CRITIQUE',
    options: [
      { value: 'ALERTE_CRITIQUE', label: 'Alerte Critique Déclenchée' },
      { value: 'INTERVENTION_ACTIVE', label: 'Intervention Terrain Active' },
      { value: 'REDEPLOIEMENT_ETA', label: 'Redéploiement en Espaces ETA' },
      { value: 'STABILISE', label: 'Situation Stabilisée' }
    ]
  },
  { key: 'accessibilitePiste', label: '12. Accessibilité Routière & Réseau Télécom', type: 'select', sectionId: 'SEC_ALEA', defaultValue: 'Piste coupée / SMS uniquement', options: [
    { value: 'Accès normal 4G OK', label: 'Accès normal · Couverture 4G OK' },
    { value: 'Escorte FDS requise', label: 'Accès sous escorte FDS uniquement' },
    { value: 'Piste coupée / SMS uniquement', label: 'Piste coupée (crue/sable) · Zone Blanche SMS' }
  ] },
  { key: 'ecolesFermees', label: '13. Nombre d\'Écoles Fermées / Suspendues', type: 'number', sectionId: 'SEC_BILAN', required: true, defaultValue: 4 },
  { key: 'ecolesRelocalisees', label: '14. Nombre d\'Écoles déjà Relocalisées', type: 'number', sectionId: 'SEC_BILAN', defaultValue: 2 },
  { key: 'sallesDetruites', label: '15. Salles de Classe Détruites / Endommagées', type: 'number', sectionId: 'SEC_BILAN', defaultValue: 5 },
  { key: 'elevesImpactes', label: '16. Effectif Total Élèves Impactés (Tous Cycles)', type: 'number', sectionId: 'SEC_BILAN', required: true, defaultValue: 620 },
  { key: 'elevesFillesImpactees', label: '17. Dont Filles Impactées', type: 'number', sectionId: 'SEC_BILAN', defaultValue: 302 },
  { key: 'enseignantsDeplaces', label: '18. Enseignants Déplacés ou Indisponibles', type: 'number', sectionId: 'SEC_BILAN', defaultValue: 11 },
  { key: 'pertesArchivesManuels', label: '19. Perte de Registres / Manuels / Vivres Cantine ?', type: 'checkbox', sectionId: 'SEC_BILAN', defaultValue: true, helperText: 'Oui — Reconstitution d\'urgence requise' },
  { key: 'etaDeployes', label: '20. Tentes / Abris Temporaires (ETA) Déployés', type: 'number', sectionId: 'SEC_CONT', defaultValue: 4 },
  { key: 'elevesPrisEnChargeContinuite', label: '21. Élèves Déjà Repris en Continuité Éducative', type: 'number', sectionId: 'SEC_CONT', defaultValue: 480 },
  {
    key: 'modaliteContinuitePrincipale',
    label: '22. Modalité Principale de Continuité Activée',
    type: 'select',
    sectionId: 'SEC_CONT',
    required: true,
    defaultValue: 'CENTRE_ETAPE_URGENCE',
    options: [
      { value: 'CENTRE_ETAPE_URGENCE', label: 'Centres Temporaires ETAPE' },
      { value: 'DOUBLE_VACATION_HOTE', label: 'Double Vacation en Écoles Hôtes' },
      { value: 'CLASSE_PASSERELLE_SSAP', label: 'Classes Passerelles Accélérées (SSA-P)' },
      { value: 'RADIO_ORTN_TELESAHEL', label: 'Radio ORTN / Télé-Sahel' },
      { value: 'KITS_FASCICULES_KOLIBRI', label: 'Kits Fascicules & Serveurs Kolibri' }
    ]
  },
  { key: 'cellulePsychosociale', label: '23. Cellule d\'Écoute Psychosociale Activée ?', type: 'checkbox', sectionId: 'SEC_CONT', defaultValue: true, helperText: 'Oui — Prise en charge traumatismes élèves & maîtres' },
  { key: 'affectationDirecteExamens', label: '24. Candidats CFEPD / BEPC / BAC Menacés d\'Exclusion ?', type: 'checkbox', sectionId: 'SEC_CONT', defaultValue: false, helperText: 'Oui — Activer délocalisation centre d\'examen & NIM provisoire' },
  {
    key: 'besoinsPrioritaires',
    label: '25. Besoins Urgents & Appuis Interministériels Requis',
    type: 'checkboxGroup',
    sectionId: 'SEC_INTER',
    required: true,
    defaultValue: ['Tentes ETA & Kits Scolaires'],
    colSpan: 3,
    options: [
      { value: 'Tentes ETA & Kits Scolaires', label: 'Tentes ETA & Kits' },
      { value: 'Escorte & Sécurité FDS (Intérieur)', label: 'Escorte FDS (Intérieur)' },
      { value: 'Protection Civile / Pompage / Digue', label: 'Protection Civile / Digue' },
      { value: 'Cantines Urgence PAM / Vivres', label: 'Cantines & Vivres PAM' },
      { value: 'Appui Santé MSP / CRENI / Vaccin', label: 'Santé MSP / CRENI' },
      { value: 'Protection ENA / Action Sociale', label: 'Action Sociale (ENA/VBG)' },
      { value: 'Jugements Supplétifs État Civil', label: 'État Civil (Mairies)' }
    ]
  },
  { key: 'coordinateurs', label: '26. Cellule de Coordination Locale (DDEP / DREN / Préfet)', type: 'text', sectionId: 'SEC_INTER', required: true, defaultValue: 'DREN · DDEP · Préfecture' },
  { key: 'partenairesSollicites', label: '27. PTF, ONG & Forces Mobilisés sur Place', type: 'text', sectionId: 'SEC_INTER', placeholder: 'Ex: UNICEF, HCR, PAM, Croix-Rouge, FDS, Protection Civile...' },
  { key: 'transmissionSG', label: '28. Alerte Transmise Immédiatement au Secrétariat Général MEN ?', type: 'checkbox', sectionId: 'SEC_INTER', defaultValue: true, helperText: 'Oui — Notification prioritaire SG / Ministre' },
  { key: 'declarantTelephone', label: '29. Identité & Téléphone du Déclarant Terrain', type: 'text', sectionId: 'SEC_INTER', required: true, placeholder: 'Inspecteur / Directeur / +227 9X XX XX XX' },
  { key: 'planReponseResume', label: '30. Plan de Réponse Opérationnel & Mesures d\'Urgence Recommandées', type: 'textarea', sectionId: 'SEC_INTER', required: true, colSpan: 3, placeholder: 'Détailler la stratégie de maintien scolaire et les référencements nécessaires...' }
];

export const ModuleCrisesUrgence: React.FC<ModuleCrisesUrgenceProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<CrisisTab>('VEILLE');
  const [crises, setCrises] = useState<CrisisEventRecord[]>(() => EsuReferralStorageService.getCrises());
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [aleaFilter, setAleaFilter] = useState('ALL');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  React.useEffect(() => {
    const refresh = () => setCrises(EsuReferralStorageService.getCrises());
    window.addEventListener('sigea:esu_data_updated', refresh);
    return () => window.removeEventListener('sigea:esu_data_updated', refresh);
  }, []);

  React.useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'cri_veille' || activeSubModule === 'cri_alertes') setActiveTab('VEILLE');
    else if (activeSubModule === 'cri_multi_aleas') setActiveTab('MULTI_ALEAS');
    else if (activeSubModule === 'cri_eta') setActiveTab('ETA');
    else if (activeSubModule === 'cri_deplaces' || activeSubModule === 'cri_refugies') setActiveTab('DEPLACES');
    else if (activeSubModule === 'cri_plans' || activeSubModule === 'cri_continuite') setActiveTab('PLANS');
    else if (activeSubModule === 'cri_fiche30') setActiveTab('FICHE30');
  }, [activeSubModule]);

  const filteredCrises = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return crises.filter(c => {
      if (regionFilter !== 'ALL' && c.region !== regionFilter) return false;
      if (aleaFilter !== 'ALL' && c.alea !== aleaFilter) return false;
      if (!q) return true;
      return (
        c.codeAlerte.toLowerCase().includes(q) ||
        c.commune.toLowerCase().includes(q) ||
        c.villagesImpactes.toLowerCase().includes(q) ||
        c.planReponseResume.toLowerCase().includes(q)
      );
    });
  }, [crises, searchQuery, regionFilter, aleaFilter]);

  const kpis = useMemo(() => {
    const ecolesFermees = crises.reduce((s, c) => s + c.ecolesFermees, 0);
    const ecolesRelocalisees = crises.reduce((s, c) => s + c.ecolesRelocalisees, 0);
    const elevesImpactes = crises.reduce((s, c) => s + c.elevesImpactes, 0);
    const elevesContinuite = crises.reduce((s, c) => s + c.elevesPrisEnChargeContinuite, 0);
    const etaTotal = crises.reduce((s, c) => s + c.etaDeployes, 0);
    const tauxReprise = elevesImpactes > 0 ? Math.round((elevesContinuite / elevesImpactes) * 100) : 100;
    return { ecolesFermees, ecolesRelocalisees, elevesImpactes, elevesContinuite, etaTotal, tauxReprise };
  }, [crises]);

  const handleExportPdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'Situation Nationale des Crises Multi-Aléas & Éducation d\'Urgence (ESU)',
      subtitle: 'Conflits armés, terrorisme, inondations, sécheresses, incendies & continuité pédagogique',
      category: 'Cellule Nationale de Veille ESU MEN',
      referenceCode: 'MEN-ESU-2026',
      legalBase: 'Plan National de Contingence ESU & Déclaration sur la Sécurité dans les Écoles',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'Code Alerte', key: 'codeAlerte', width: 28 },
        { header: 'Région & Villages', key: 'loc', width: 42 },
        { header: 'Aléa & Niveau', key: 'alea', width: 35 },
        { header: 'Élèves Impactés / Repris', key: 'eleves', width: 32 },
        { header: 'ETA & Statut', key: 'statut', width: 35 }
      ],
      data: filteredCrises.map(c => ({
        codeAlerte: c.codeAlerte,
        loc: `${c.region} · ${c.commune} (${c.villagesImpactes})`,
        alea: `${c.alea} · ${c.niveauSecurite}`,
        eleves: `${c.elevesImpactes} / ${c.elevesPrisEnChargeContinuite} repris`,
        statut: `${c.etaDeployes} ETA · ${c.statut}`
      })),
      metrics: [
        { label: 'Crises Actives', value: crises.length },
        { label: 'Écoles Fermées', value: kpis.ecolesFermees },
        { label: 'Élèves Repris', value: `${kpis.tauxReprise}%` },
        { label: 'Tentes ETA', value: kpis.etaTotal }
      ],
      filename: `SIGEA_Crises_ESU_${new Date().toISOString().split('T')[0]}`,
      themeColor: 'OCRE'
    });
  };

  const handleExportExcel = () => {
    TableDataExportService.exportToExcel({
      filename: `SIGEA_Crises_ESU_${new Date().toISOString().split('T')[0]}`,
      title: 'Registre Multi-Aléas ESU MEN Niger',
      sheetName: 'Crises_ESU',
      data: filteredCrises.map(c => ({
        Code: c.codeAlerte,
        Date: c.dateDeclenchement,
        Region: c.region,
        Departement: c.departement,
        Commune: c.commune,
        Villages: c.villagesImpactes,
        Alea: c.alea,
        Niveau_Securite: c.niveauSecurite,
        Statut: c.statut,
        Ecoles_Fermees: c.ecolesFermees,
        Ecoles_Relocalisees: c.ecolesRelocalisees,
        Eleves_Impactes: c.elevesImpactes,
        Eleves_Continuite: c.elevesPrisEnChargeContinuite,
        ETA_Deployes: c.etaDeployes,
        Modalite: c.modaliteContinuitePrincipale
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

      {/* En-tête Institutionnel ESU */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
              <span>CELLULE NATIONALE ÉDUCATION EN SITUATION D'URGENCE (ESU)</span>
              <span>·</span>
              <span>10 ALÉAS NIGER COUVERTS</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
              Gestion des Crises Multi-Aléas, Conflits &amp; Catastrophes Naturelles
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Pilotage d'urgence face aux conflits armés, menaces terroristes, crues du Niger et koris, sécheresses, incendies de paillotes, tempêtes de sable, canicules et épidémies — en liaison directe avec la scolarisation Réfugiés/PDI et le référencement interministériel.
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
              PDF Situation ESU
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('FICHE30')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Déclarer Crise / Sinistre (30 Champs)
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Foyers de Crise Suivis</div>
            <div className="text-xl font-black font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-0.5">{crises.length}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Alertes actives</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Écoles Fermées / Relocalisées</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {kpis.ecolesFermees} / {kpis.ecolesRelocalisees}
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">En cours de bascule</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Élèves Impactés</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {kpis.elevesImpactes.toLocaleString('fr-FR')}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Tous aléas confondus</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Taux Reprise Continuité</div>
            <div className="text-xl font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
              {kpis.tauxReprise}%
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
              {kpis.elevesContinuite.toLocaleString('fr-FR')} élèves repris
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Tentes / Espaces ETA</div>
            <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{kpis.etaTotal}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Déployés sur sites</div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 gap-y-1 ">
        {[
          { id: 'VEILLE', label: `1. Cellule Veille & Crises Actives (${crises.length})`, icon: <ShieldAlert className="w-4 h-4" /> },
          { id: 'MULTI_ALEAS', label: '2. Matrice 10 Aléas (Conflits & Catastrophes)', icon: <AlertTriangle className="w-4 h-4" /> },
          { id: 'ETA', label: '3. Espaces Temporaires (ETA) & Relocalisations', icon: <Tent className="w-4 h-4" /> },
          { id: 'DEPLACES', label: '4. Passerelle Réfugiés/PDI & Référencement', icon: <Users className="w-4 h-4" /> },
          { id: 'PLANS', label: '5. Plans de Contingence & Continuité', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'FICHE30', label: '6. Fiche Déclaration Crise (30 Champs)', icon: <Plus className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as CrisisTab)}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-rose-600 text-rose-800 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1 : VEILLE */}
      {activeTab === 'VEILLE' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher commune, villages, code alerte..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <SpeechDictationButton size="sm" iconOnly onTranscript={t => setSearchQuery(t)} />
            </div>

            <select
              value={regionFilter}
              onChange={e => setRegionFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Toutes les 8 Régions</option>
              {['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'].map(r => (
                <option key={r} value={r}>DREN {r}</option>
              ))}
            </select>

            <select
              value={aleaFilter}
              onChange={e => setAleaFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tous Aléas (10)</option>
              {HAZARDS_ESU_NIGER.map(h => (
                <option key={h.code} value={h.code}>{h.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {filteredCrises.map(c => {
              const hazard = HAZARDS_ESU_NIGER.find(h => h.code === c.alea);
              return (
                <div key={c.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-black text-rose-700 dark:text-rose-400">{c.codeAlerte}</span>
                        <span>·</span>
                        <span className="font-bold text-slate-900 dark:text-white">{c.region} / {c.departement} / {c.commune}</span>
                        <span>·</span>
                        <span className={`font-bold ${
                          c.niveauSecurite === 'ROUGE_CRITIQUE' ? 'text-rose-700 dark:text-rose-400' : 'text-amber-700 dark:text-amber-400'
                        }`}>
                          {c.niveauSecurite}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white mt-1">
                        {hazard?.label || c.alea} — Villages : {c.villagesImpactes}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{c.planReponseResume}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={c.statut}
                        onChange={e => {
                          const next = EsuReferralStorageService.updateCrisisStatut(c.id, e.target.value as any, currentUser);
                          setCrises(next);
                          notify(`Statut crise ${c.codeAlerte} mis à jour`);
                        }}
                        className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 cursor-pointer"
                      >
                        <option value="ALERTE_CRITIQUE">Alerte Critique</option>
                        <option value="INTERVENTION_ACTIVE">Intervention Active</option>
                        <option value="REDEPLOIEMENT_ETA">Redéploiement ETA</option>
                        <option value="STABILISE">Stabilisé</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Écoles Fermées / Relocalisées : </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{c.ecolesFermees} / {c.ecolesRelocalisees}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Élèves Repris / Impactés : </span>
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{c.elevesPrisEnChargeContinuite} / {c.elevesImpactes}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Tentes ETA Déployées : </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{c.etaDeployes}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Besoins Clés : </span>
                      <span className="font-semibold text-amber-800 dark:text-amber-300">{c.besoinsPrioritaires.slice(0, 2).join(', ')}</span>
                    </div>
                  </div>

                  {onNavigateToModule && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onNavigateToModule('SCOLARISATION_REFUGIES_PDI', 'pdi_registre')}
                        className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 text-xs font-bold cursor-pointer"
                      >
                        Inscrire / Suivre Élèves PDI
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_fiche30')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                      >
                        Saisir Ministère Partenaire (FDS / Santé / Social / Aménag.)
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2 : MATRICE 10 ALEAS */}
      {activeTab === 'MULTI_ALEAS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HAZARDS_ESU_NIGER.map(h => {
            const count = crises.filter(c => c.alea === h.code).length;
            return (
              <div key={h.code} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-400">{h.categorie}</div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">{h.label}</h3>
                  </div>
                  <span className="font-mono text-sm font-black tabular-nums text-slate-900 dark:text-white">{count} cas</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{h.impactScolaireTypique}</p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Mesures Immédiates MEN :</div>
                  <ul className="space-y-0.5 text-slate-700 dark:text-slate-300">
                    {h.mesuresImmediatesMEN.map((m, idx) => <li key={idx}>• {m}</li>)}
                  </ul>
                </div>
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Ministères d'appui : {h.ministeresAppui.join(' · ')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3 : ETA */}
      {activeTab === 'ETA' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            Déploiement des Espaces Temporaires d'Apprentissage (ETA) &amp; Réouverture Sécurisée
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {crises.map(c => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">{c.codeAlerte} · {c.region}</div>
                <div className="text-sm font-black text-slate-900 dark:text-white">{c.commune} — {c.etaDeployes} Tentes ETA</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Modalité : {c.modaliteContinuitePrincipale}</div>
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {c.elevesPrisEnChargeContinuite} / {c.elevesImpactes} élèves accueillis
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4 : PASSERELLE REFUGIES / REFERENCEMENT */}
      {activeTab === 'DEPLACES' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Scolarisation Réfugiés &amp; PDI</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Accédez au registre individuel complet du Préscolaire au Lycée et AENF, tests de positionnement et dérogations examens.
            </p>
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('SCOLARISATION_REFUGIES_PDI', 'pdi_registre')}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ouvrir Module Réfugiés &amp; PDI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Référencement Interministériel</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Transférez les dossiers hors compétences MEN vers Intérieur/FDS/État Civil, Action Sociale, Santé MSP, MEFTP, MESRIT ou Dév. Comm.
            </p>
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_guichet')}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ouvrir Guichet Interministériel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Organes Communes &amp; Villages</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Consultez chaque village, hameau ou campement sinistré et sa chaîne complète DREN → DDEP → ICEP → Commune → Secteur.
            </p>
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('GOUVERNANCE_TERRITORIALE_VILLAGES', 'terr_villages')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ouvrir Villages &amp; Organes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 5 : PLANS DE CONTINGENCE */}
      {activeTab === 'PLANS' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            Plans Régionaux de Contingence ESU &amp; Protocoles d'Action Rapide
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Règle d'or MEN : Délai maximal d'interruption toléré avant activation Radio ORTN / Kits Kolibri / ETA = 72 heures ouvrées.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {[
              { titre: 'Plan Zone Rouge Frontalière', detail: 'Tillabéri Nord, Torodi, Diffa/Bosso : double vacation, escorte FDS examens, classes passerelles.' },
              { titre: 'Plan Crue Fleuve & Koris', detail: 'Niamey V, Gaya/Tanda, Diffa Komadougou : bascule sites hauts & kits WASH.' },
              { titre: 'Plan Zéro Paillote & Incendie', detail: 'Maradi, Zinder, Tahoua : tentes 48h & remplacement prioritaire DIES en dur.' },
              { titre: 'Plan Sécheresse & Nomades', detail: 'Abalak, Tassara, Bilma : cantines PAM 2 repas/j & écoles nomades mobiles.' }
            ].map((pl, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="text-sm font-black text-slate-900 dark:text-white">{pl.titre}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{pl.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6 : FICHE 30 CHAMPS */}
      {activeTab === 'FICHE30' && (
        <RichMultiSectionForm
          formCode="F-ESU-30"
          title="Déclaration Multi-Aléas de Crise Scolaire & Évaluation Rapide des Besoins (ESU)"
          subtitle="Fiche complète (30 champs) couvrant conflits armés, terrorisme et toutes catastrophes naturelles au niveau village/commune"
          legalBasis="Plan National de Contingence ESU · Décret 2021-349/PRN"
          sections={ESU_FORM_SECTIONS}
          fields={ESU_FORM_FIELDS}
          currentUser={currentUser}
          submitLabel="Déclarer Crise ESU & Notifier SG"
          onSubmitForm={vals => {
            const created = EsuReferralStorageService.addCrisis(
              {
                region: vals.region,
                departement: vals.departement,
                commune: vals.commune,
                villagesImpactes: vals.villagesImpactes,
                alea: vals.alea as TypeAleaNiger,
                niveauSecurite: vals.niveauSecurite as ZoneSecuriteNiveau,
                dateDeclenchement: vals.dateDeclenchement || new Date().toISOString().split('T')[0],
                statut: vals.statut,
                ecolesFermees: Number(vals.ecolesFermees || 0),
                ecolesRelocalisees: Number(vals.ecolesRelocalisees || 0),
                elevesImpactes: Number(vals.elevesImpactes || 0),
                elevesPrisEnChargeContinuite: Number(vals.elevesPrisEnChargeContinuite || 0),
                enseignantsDeplaces: Number(vals.enseignantsDeplaces || 0),
                sallesDetruites: Number(vals.sallesDetruites || 0),
                etaDeployes: Number(vals.etaDeployes || 0),
                modaliteContinuitePrincipale: vals.modaliteContinuitePrincipale,
                besoinsPrioritaires: Array.isArray(vals.besoinsPrioritaires) ? vals.besoinsPrioritaires : ['Tentes ETA'],
                coordinateurs: vals.coordinateurs,
                transmissionSG: Boolean(vals.transmissionSG),
                partenairesSollicites: vals.partenairesSollicites || 'UNICEF, Protection Civile',
                planReponseResume: vals.planReponseResume
              },
              currentUser
            );
            setCrises(EsuReferralStorageService.getCrises());
            notify(`Alerte crise ${created.codeAlerte} enregistrée et transmise au Secrétariat Général`);
          }}
        />
      )}
    </div>
  );
};
