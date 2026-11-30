/**
 * SIGEA-MEN Niger - Module 'Gestion de la Résilience Scolaire'
 * Centralisation des élèves déplacés internes (PDI) et réfugiés,
 * workflow de suivi pédagogique adapté aux contextes de crise,
 * fiches de transfert interministériel vers l'Action Sociale (MASPFPE) et la Santé (MSP),
 * et indicateurs de continuité pédagogique par commune.
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../../types/sigea';
import { ActiveModuleId } from '../../layout/Sidebar';
import {
  CycleScolaireMEN,
  InterministerialReferralRecord,
  ModaliteContinuite,
  RefugeePdiStudentRecord,
  StatutMobiliteEleve,
  StatutReferencement
} from '../../../data/nigerTerritorialCrisisReferralData';
import { EsuReferralStorageService } from '../../../services/esuReferralStorageService';
import {
  EtapeSuiviPedagogique,
  ResilienceWorkflowService,
  SuiviPedagogiqueCriseRecord,
  WORKFLOW_PEDAGOGIQUE_STAGES
} from '../../../services/resilienceWorkflowService';
import { VeilleIntelligenceService } from '../../../services/veilleIntelligenceService';
import { FicheTransfertSocialSante } from '../interministeriel/FicheTransfertSocialSante';
import { D3StatisticalCorrelationPanel } from '../../analytics/D3StatisticalCorrelationPanel';
import { ModuleInterconnectionBar } from '../../common/ModuleInterconnectionBar';
import { GlobalTableExportButton } from '../../common/GlobalTableExportButton';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';

interface ModuleGestionResilienceScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

type ResilienceTab =
  | 'CENTRAL_PDI_REFUGIES'
  | 'WORKFLOW_PEDAGO'
  | 'TRANSFERTS_SOCIAL_SANTE'
  | 'CONTINUITE_COMMUNES';

const MODALITE_LABELS: Record<ModaliteContinuite, string> = {
  ECOLE_HOTE_CLASSIQUE: 'École Hôte Classique',
  DOUBLE_VACATION_HOTE: 'Double Flux / Double Vacation',
  CENTRE_ETAPE_URGENCE: 'Espace Temporaire (ETAPE)',
  CLASSE_PASSERELLE_SSAP: 'Classe Passerelle Accélérée (SSA-P)',
  RADIO_ORTN_TELESAHEL: 'Radio ORTN / Télé-Sahel',
  KITS_FASCICULES_KOLIBRI: 'Kits & Serveur Kolibri Solaire'
};

const CYCLE_LABELS: Record<CycleScolaireMEN, string> = {
  PRESCOLAIRE: 'Préscolaire',
  PRIMAIRE: 'Primaire',
  SECONDAIRE_1ER_CYCLE: 'Collège (CEG)',
  SECONDAIRE_2ND_CYCLE: 'Lycée',
  AENF_PASSERELLE: 'Passerelle AENF'
};

const STATUT_REF_LABELS: Record<StatutReferencement, string> = {
  BROUILLON: 'Brouillon',
  VISE_ETAB_ICEP: 'Visé École / ICEP',
  TRANSMIS_MINISTERE: 'Transmis Ministère',
  PRIS_EN_CHARGE: 'Pris en Charge',
  COMPLEMENT_REQUIS: 'Complément Requis',
  CLOTURE_SUIVI: 'Clôturé'
};

const REGIONS_NIGER = ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'];

export const ModuleGestionResilienceScolaire: React.FC<ModuleGestionResilienceScolaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const [activeTab, setActiveTab] = useState<ResilienceTab>(() => {
    if (activeSubModule === 'res_suivi_pedago') return 'WORKFLOW_PEDAGO';
    if (activeSubModule === 'res_fiches_social_sante') return 'TRANSFERTS_SOCIAL_SANTE';
    if (activeSubModule === 'res_continuite_communes') return 'CONTINUITE_COMMUNES';
    return 'CENTRAL_PDI_REFUGIES';
  });
  const [students, setStudents] = useState<RefugeePdiStudentRecord[]>(() =>
    EsuReferralStorageService.getPdiStudents()
  );
  const [workflowMap, setWorkflowMap] = useState<Record<string, SuiviPedagogiqueCriseRecord>>(() =>
    ResilienceWorkflowService.getWorkflowMap()
  );
  const [referrals, setReferrals] = useState<InterministerialReferralRecord[]>(() =>
    EsuReferralStorageService.getReferrals()
  );
  const [communeKpis, setCommuneKpis] = useState(() =>
    VeilleIntelligenceService.getCommuneResilienceKpis()
  );

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('TOUTES');
  const [statusFilter, setStatusFilter] = useState<'TOUS' | StatutMobiliteEleve>('TOUS');
  const [workflowStageFilter, setWorkflowStageFilter] = useState<EtapeSuiviPedagogique | 'TOUTES'>('TOUTES');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modales
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<RefugeePdiStudentRecord | null>(null);
  const [editModalite, setEditModalite] = useState<ModaliteContinuite>('CENTRE_ETAPE_URGENCE');
  const [editScore, setEditScore] = useState<number>(65);
  const [editRisque, setEditRisque] = useState<'CRITIQUE' | 'MODERE' | 'STABLE'>('MODERE');
  const [editPlan, setEditPlan] = useState('');
  const [editTutoratHeures, setEditTutoratHeures] = useState(6);

  const [newStudentForm, setNewStudentForm] = useState({
    nomComplet: '',
    sexe: 'F' as 'F' | 'M',
    age: 11,
    statutMobilite: 'PDI_DEPLACE_INTERNE' as StatutMobiliteEleve,
    paysOuRegionOrigine: 'Tillabéri (Banibangou)',
    regionAccueil: currentUser.region || 'Tillabéri',
    communeAccueil: 'Torodi',
    etablissementAccueil: 'Centre ETAPE Torodi 1',
    cycleScolaire: 'PRIMAIRE' as CycleScolaireMEN,
    classeAffectee: 'CM1',
    modaliteApprentissage: 'CENTRE_ETAPE_URGENCE' as ModaliteContinuite,
    scoreTestPositionnement: 62,
    besoinSoutienPsychosocial: true,
    tuteurLegal: '',
    telephoneTuteur: '+227 96 00 00 00'
  });

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'res_eleves_pdi') setActiveTab('CENTRAL_PDI_REFUGIES');
    else if (activeSubModule === 'res_suivi_pedago') setActiveTab('WORKFLOW_PEDAGO');
    else if (activeSubModule === 'res_fiches_social_sante') setActiveTab('TRANSFERTS_SOCIAL_SANTE');
    else if (activeSubModule === 'res_continuite_communes') setActiveTab('CONTINUITE_COMMUNES');
  }, [activeSubModule]);

  useEffect(() => {
    const syncEsu = () => {
      setStudents(EsuReferralStorageService.getPdiStudents());
      setReferrals(EsuReferralStorageService.getReferrals());
      setWorkflowMap(ResilienceWorkflowService.getWorkflowMap());
    };
    const syncWorkflow = () => {
      setWorkflowMap(ResilienceWorkflowService.getWorkflowMap());
    };
    const syncVeille = () => {
      setCommuneKpis(VeilleIntelligenceService.getCommuneResilienceKpis());
    };
    window.addEventListener('sigea:esu_data_updated', syncEsu);
    window.addEventListener('sigea:resilience_workflow_updated', syncWorkflow);
    window.addEventListener('sigea:veille_data_updated', syncVeille);
    return () => {
      window.removeEventListener('sigea:esu_data_updated', syncEsu);
      window.removeEventListener('sigea:resilience_workflow_updated', syncWorkflow);
      window.removeEventListener('sigea:veille_data_updated', syncVeille);
    };
  }, []);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Synthèse globale
  const summaryStats = useMemo(() => {
    const totalPdiRegistry = students.length;
    const totalCommuneEleves = communeKpis.reduce((s, c) => s + c.elevesZoneCriseTotal, 0);
    const avgContinuity =
      communeKpis.length > 0
        ? (
            communeKpis.reduce((s, c) => s + c.tauxContinuitePedagogiquePct, 0) /
            communeKpis.length
          ).toFixed(1)
        : '0.0';
    const workflowEntries = Object.values(workflowMap);
    const highRiskCount = workflowEntries.filter(w => w.niveauRisqueDecrochage === 'CRITIQUE').length;
    const socialHealthCount = referrals.filter(
      r =>
        r.ministereCible === 'ACTION_SOCIALE_PROTECTION' ||
        r.ministereCible === 'SANTE_PUBLIQUE_MSP'
    ).length;

    return {
      totalPdiRegistry,
      totalCommuneEleves,
      avgContinuity,
      highRiskCount,
      socialHealthCount
    };
  }, [students, communeKpis, workflowMap, referrals]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter(s => {
      if (regionFilter !== 'TOUTES' && s.regionAccueil !== regionFilter) return false;
      if (statusFilter !== 'TOUS' && s.statutMobilite !== statusFilter) return false;
      if (q) {
        const hay = `${s.nomComplet} ${s.nimProvisoire} ${s.communeAccueil} ${s.etablissementAccueil}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [students, regionFilter, statusFilter, searchQuery]);

  const filteredWorkflowStudents = useMemo(() => {
    return filteredStudents.filter(s => {
      if (workflowStageFilter === 'TOUTES') return true;
      const wf = workflowMap[s.id];
      return wf?.etapeActuelle === workflowStageFilter;
    });
  }, [filteredStudents, workflowMap, workflowStageFilter]);

  const socialHealthReferrals = useMemo(
    () =>
      referrals.filter(
        r =>
          r.ministereCible === 'ACTION_SOCIALE_PROTECTION' ||
          r.ministereCible === 'SANTE_PUBLIQUE_MSP'
      ),
    [referrals]
  );

  const filteredCommunes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return communeKpis.filter(c => {
      if (regionFilter !== 'TOUTES' && c.region !== regionFilter) return false;
      if (q && !`${c.commune} ${c.departement} ${c.region}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [communeKpis, regionFilter, searchQuery]);

  const handleOpenWorkflowEdit = (student: RefugeePdiStudentRecord) => {
    const wf = workflowMap[student.id];
    setEditingStudent(student);
    setEditModalite(student.modaliteApprentissage);
    setEditScore(student.scoreTestPositionnement);
    setEditRisque(wf?.niveauRisqueDecrochage || 'MODERE');
    setEditPlan(wf?.planRattrapageActif || '');
    setEditTutoratHeures(wf?.heuresTutoratHebdo || 6);
  };

  const handleSaveWorkflowUpdate = (advanceNextStage: boolean) => {
    if (!editingStudent) return;
    if (advanceNextStage) {
      const nextMap = ResilienceWorkflowService.advanceStage(editingStudent.id, currentUser, {
        niveauRisqueDecrochage: editRisque,
        planRattrapageActif: editPlan,
        heuresTutoratHebdo: editTutoratHeures,
        newModalite: editModalite,
        newScore: editScore
      });
      setWorkflowMap(nextMap);
      notify(`Étape pédagogique avancée pour ${editingStudent.nomComplet}`);
    } else {
      const nextMap = ResilienceWorkflowService.updateRecord(
        editingStudent.id,
        {
          niveauRisqueDecrochage: editRisque,
          planRattrapageActif: editPlan,
          heuresTutoratHebdo: editTutoratHeures
        },
        currentUser
      );
      setWorkflowMap(nextMap);
      EsuReferralStorageService.updatePdiPlacement(
        editingStudent.id,
        {
          classeAffectee: editingStudent.classeAffectee,
          modaliteApprentissage: editModalite,
          scoreTestPositionnement: editScore
        },
        currentUser
      );
      setStudents(EsuReferralStorageService.getPdiStudents());
      notify(`Plan pédagogique mis à jour pour ${editingStudent.nomComplet}`);
    }
    setEditingStudent(null);
  };

  const handleCreatePdiStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentForm.nomComplet.trim()) return;
    const created = EsuReferralStorageService.addPdiStudent(
      {
        nomComplet: newStudentForm.nomComplet.trim(),
        sexe: newStudentForm.sexe,
        age: Number(newStudentForm.age || 10),
        statutMobilite: newStudentForm.statutMobilite,
        paysOuRegionOrigine: newStudentForm.paysOuRegionOrigine,
        localiteOrigine: newStudentForm.paysOuRegionOrigine,
        regionAccueil: newStudentForm.regionAccueil,
        departementAccueil: newStudentForm.communeAccueil,
        communeAccueil: newStudentForm.communeAccueil,
        villageOuSiteAccueil: newStudentForm.communeAccueil,
        etablissementAccueil: newStudentForm.etablissementAccueil,
        cycleScolaire: newStudentForm.cycleScolaire,
        classeAffectee: newStudentForm.classeAffectee,
        dernierNiveauAtteste: newStudentForm.classeAffectee,
        possedeActeNaissance: false,
        possedeBulletinOrigine: false,
        scoreTestPositionnement: Number(newStudentForm.scoreTestPositionnement || 60),
        modaliteApprentissage: newStudentForm.modaliteApprentissage,
        candidatExamenNational: 'AUCUN',
        derogationExamenValidee: false,
        besoinSoutienPsychosocial: newStudentForm.besoinSoutienPsychosocial,
        handicapOuVulnerabilite: 'Aucune',
        langueMaternelle: 'Zarma',
        tuteurLegal: newStudentForm.tuteurLegal || 'Tuteur désigné site accueil',
        telephoneTuteur: newStudentForm.telephoneTuteur,
        cantineOuRation: true,
        kitScolaireRecu: true,
        statutReferencementExterne: 'AUCUN',
        dateInscription: new Date().toISOString().split('T')[0],
        observationsPedagogiques: 'Enrôlé via Gestion de la Résilience Scolaire.'
      },
      currentUser
    );
    setStudents(EsuReferralStorageService.getPdiStudents());
    setWorkflowMap(ResilienceWorkflowService.getWorkflowMap());
    setShowEnrollModal(false);
    setNewStudentForm(prev => ({ ...prev, nomComplet: '', tuteurLegal: '' }));
    notify(`Élève PDI/Réfugié inscrit sous NIM Provisoire ${created.nimProvisoire}`);
  };

  const handleExportModulePdf = () => {
    MinisterialPdfExportService.exportTableToPdf({
      title: 'RAPPORT DE GESTION DE LA RÉSILIENCE SCOLAIRE (PDI & RÉFUGIÉS)',
      subtitle: `Continuité pédagogique communale (${summaryStats.avgContinuity}%) & Transferts Action Sociale / Santé`,
      category: 'CELLULE ÉDUCATION EN SITUATION D\'URGENCE (ESU) · MEN NIGER',
      referenceCode: `RES-MEN-${new Date().toISOString().split('T')[0]}`,
      themeColor: 'EMERAUDE',
      authorName: `${currentUser.prenom} ${currentUser.nom}`,
      authorRole: currentUser.roleLibelle,
      columns: [
        { header: 'Commune (DREN)', key: 'commune', width: 42 },
        { header: 'PDI & Réfugiés', key: 'eleves', width: 28 },
        { header: 'Scolarisation (%)', key: 'scolarisation', width: 28 },
        { header: 'Ratio Pers./Él.', key: 'ratio', width: 26 },
        { header: 'Continuité (%)', key: 'continuite', width: 26 },
        { header: 'Jours Interr.', key: 'interruption', width: 22 }
      ],
      data: filteredCommunes.map(c => ({
        commune: `${c.commune} (${c.region})`,
        eleves: c.elevesZoneCriseTotal.toLocaleString('fr-FR'),
        scolarisation: `${c.tauxScolarisationRefugiesPct}%`,
        ratio: `${c.ratioPersonnelEleves}:1`,
        continuite: `${c.tauxContinuitePedagogiquePct}%`,
        interruption: `${c.joursInterruptionTrimestre} j`
      })),
      metrics: [
        { label: 'Élèves PDI/Réf. Communes', value: summaryStats.totalCommuneEleves.toLocaleString('fr-FR') },
        { label: 'Continuité Moyenne', value: `${summaryStats.avgContinuity}%` },
        { label: 'Fiches Social/Santé', value: `${summaryStats.socialHealthCount}` },
        { label: 'Cas Risque Critique', value: `${summaryStats.highRiskCount}` }
      ],
      recommendations: [
        'Déployer en priorité les passerelles accélérées SSA-P et kits Kolibri dans les communes affichant >15 jours d\'interruption.',
        'Systématiser l\'émission de fiches de transfert MASPFPE / MSP pour les élèves PDI en situation de vulnérabilité psychosociale ou sanitaire.',
        'Maintenir l\'enrôlement sans exclusion documentaire via le NIM Provisoire jusqu\'à régularisation par l\'État Civil.'
      ],
      filename: `Gestion_Resilience_Scolaire_MEN_${new Date().toISOString().split('T')[0]}.pdf`
    });
  };

  return (
    <div className="space-y-5">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-800 text-white text-xs font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* En-tête du module */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Cellule Éducation en Situation d'Urgence (ESU) · MEN Niger</span>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                {communeKpis.length} communes suivies
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Gestion de la Résilience Scolaire (PDI, Réfugiés &amp; Continuité)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Centralisation des élèves déplacés et réfugiés, workflow pédagogique adapté aux crises, fiches de transfert vers l'Action Sociale et la Santé Publique, et pilotage de la continuité par commune.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowEnrollModal(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Inscrire Élève PDI/Réfugié</span>
            </button>

            <GlobalTableExportButton
              title="Registre Résilience Scolaire PDI & Communes"
              filename={`Resilience_Scolaire_${new Date().toISOString().split('T')[0]}`}
              columns={[
                { header: 'NIM Provisoire', key: 'nim' },
                { header: 'Nom Complet', key: 'nom' },
                { header: 'Statut', key: 'statut' },
                { header: 'Région', key: 'region' },
                { header: 'Commune', key: 'commune' },
                { header: 'Modalité', key: 'modalite' },
                { header: 'Étape Workflow', key: 'etape' }
              ]}
              data={filteredStudents.map(s => ({
                nim: s.nimProvisoire,
                nom: s.nomComplet,
                statut: s.statutMobilite,
                region: s.regionAccueil,
                commune: s.communeAccueil,
                modalite: MODALITE_LABELS[s.modaliteApprentissage],
                etape: workflowMap[s.id]?.etapeActuelle || 'ACCUEIL_SANS_EXCLUSION'
              }))}
              variant="compact"
            />

            <button
              type="button"
              onClick={handleExportModulePdf}
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4" />
              <span>Rapport PDF MEN</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés consolidés */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Élèves PDI &amp; Réfugiés (Communes)
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white tabular-nums mt-0.5">
              {summaryStats.totalCommuneEleves.toLocaleString('fr-FR')}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
              {summaryStats.totalPdiRegistry} dossiers individuels suivis
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Continuité Pédagogique Moyenne
            </div>
            <div className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
              {summaryStats.avgContinuity} %
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              ETAPE · Radio ORTN · Kolibri · SSA-P
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Transferts Action Sociale &amp; Santé
            </div>
            <div className="text-2xl font-black font-mono text-amber-700 dark:text-amber-400 tabular-nums mt-0.5">
              {summaryStats.socialHealthCount}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              Fiches MASPFPE &amp; MSP actives
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Suivis Pédagogiques Prioritaires
            </div>
            <div className="text-2xl font-black font-mono text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
              {summaryStats.highRiskCount}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              Risque décrochage élevé / soutien requis
            </div>
          </div>
        </div>
      </div>

      {/* Navigation inter-modules */}
      {onNavigateToModule && (
        <ModuleInterconnectionBar
          currentModuleId="GESTION_RESILIENCE_SCOLAIRE"
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}

      {/* Onglets & Filtres globaux */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('CENTRAL_PDI_REFUGIES')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === 'CENTRAL_PDI_REFUGIES'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>1. Centralisation PDI &amp; Réfugiés ({filteredStudents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('WORKFLOW_PEDAGO')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === 'WORKFLOW_PEDAGO'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>2. Workflow Pédagogique Crise</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('TRANSFERTS_SOCIAL_SANTE')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === 'TRANSFERTS_SOCIAL_SANTE'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>3. Transferts Action Sociale &amp; Santé ({socialHealthReferrals.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CONTINUITE_COMMUNES')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === 'CONTINUITE_COMMUNES'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>4. Continuité par Commune ({filteredCommunes.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher élève, NIM, commune..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white w-52"
            />
          </div>

          <select
            value={regionFilter}
            onChange={e => setRegionFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
          >
            <option value="TOUTES">Toutes Régions (DREN)</option>
            {REGIONS_NIGER.map(r => (
              <option key={r} value={r}>
                DREN {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1 : CENTRALISATION DONNEES ELEVES PDI & REFUGIES */}
      {activeTab === 'CENTRAL_PDI_REFUGIES' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Registre Centralisé des Élèves Déplacés Internes (PDI) &amp; Réfugiés
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Suivi consolidé avec NIM Provisoire, modalité d'apprentissage, étape pédagogique et accès direct aux transferts Action Sociale / Santé.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
              {([
                { id: 'TOUS', label: 'Tous' },
                { id: 'PDI_DEPLACE_INTERNE', label: 'PDI Internes' },
                { id: 'REFUGIE_UNHCR', label: 'Réfugiés' },
                { id: 'RETOURNE_REPATRIE', label: 'Retournés' }
              ] as const).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px] font-bold">
                <tr>
                  <th className="py-2.5 px-3">NIM &amp; Élève</th>
                  <th className="py-2.5 px-3">Statut &amp; Provenance</th>
                  <th className="py-2.5 px-3">Commune &amp; École Hôte</th>
                  <th className="py-2.5 px-3">Cycle &amp; Modalité Crise</th>
                  <th className="py-2.5 px-3 text-right">Score Pos.</th>
                  <th className="py-2.5 px-3">Workflow / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map(st => {
                  const wf = workflowMap[st.id];
                  const stageMeta = WORKFLOW_PEDAGOGIQUE_STAGES.find(
                    w => w.code === wf?.etapeActuelle
                  );
                  return (
                    <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3">
                        <div className="font-mono font-bold text-amber-700 dark:text-amber-400">
                          {st.nimProvisoire}
                        </div>
                        <div className="font-black text-slate-900 dark:text-white">
                          {st.nomComplet}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {st.sexe} · {st.age} ans · {st.possedeActeNaissance ? 'Acte OK' : 'Sans acte (NIM)'}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {st.statutMobilite === 'PDI_DEPLACE_INTERNE'
                            ? 'Déplacé Interne (PDI)'
                            : st.statutMobilite === 'REFUGIE_UNHCR'
                            ? 'Réfugié UNHCR'
                            : st.statutMobilite === 'RETOURNE_REPATRIE'
                            ? 'Retourné / Rapatrié'
                            : 'Demandeur / Hôte Vulnérable'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Origine : {st.paysOuRegionOrigine}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {st.communeAccueil} ({st.regionAccueil})
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {st.etablissementAccueil}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {CYCLE_LABELS[st.cycleScolaire]} · {st.classeAffectee}
                        </div>
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          {MODALITE_LABELS[st.modaliteApprentissage]}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900 dark:text-white tabular-nums">
                        {st.scoreTestPositionnement}/100
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                          {stageMeta?.titre || '1. Enrôlement'}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenWorkflowEdit(st)}
                            className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            Suivi Péda
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('TRANSFERTS_SOCIAL_SANTE')}
                            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            Transférer
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2 : WORKFLOW DE SUIVI PEDAGOGIQUE ADAPTE AUX CONTEXTES DE CRISE */}
      {activeTab === 'WORKFLOW_PEDAGO' && (
        <div className="space-y-4">
          {/* Pipeline visuel des 5 étapes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {WORKFLOW_PEDAGOGIQUE_STAGES.map(stage => {
              const count = students.filter(
                s => workflowMap[s.id]?.etapeActuelle === stage.code
              ).length;
              const isSelected = workflowStageFilter === stage.code;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onClick={() =>
                    setWorkflowStageFilter(prev =>
                      prev === stage.code ? 'TOUTES' : stage.code
                    )
                  }
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase ${
                        isSelected ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Étape {stage.ordre}/5
                    </span>
                    <span
                      className={`text-lg font-black font-mono tabular-nums ${
                        isSelected ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <div className="text-xs font-black leading-snug">{stage.titre}</div>
                  <p
                    className={`text-[11px] mt-1 leading-snug ${
                      isSelected ? 'text-emerald-50' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {stage.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Fiches actives du workflow pédagogique */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Suivi Pédagogique Individualisé en Contexte de Crise ({filteredWorkflowStudents.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gestion des tests de positionnement, plans de rattrapage accélérés SSA-P/ETAPE/Kolibri, heures de tutorat et dérogations examens.
                </p>
              </div>
              {workflowStageFilter !== 'TOUTES' && (
                <button
                  type="button"
                  onClick={() => setWorkflowStageFilter('TOUTES')}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Afficher toutes les étapes
                </button>
              )}
            </div>

            <div className="space-y-3">
              {filteredWorkflowStudents.map(st => {
                const wf = workflowMap[st.id];
                const stageMeta =
                  WORKFLOW_PEDAGOGIQUE_STAGES.find(w => w.code === wf?.etapeActuelle) ||
                  WORKFLOW_PEDAGOGIQUE_STAGES[0];
                const progressPct = stageMeta.ordre * 20;

                return (
                  <div
                    key={st.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                            {st.nimProvisoire}
                          </span>
                          <span className="font-black text-slate-900 dark:text-white">
                            {st.nomComplet}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">·</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {st.communeAccueil} ({st.regionAccueil})
                          </span>
                          <span
                            className={`font-bold ${
                              wf?.niveauRisqueDecrochage === 'CRITIQUE'
                                ? 'text-rose-700 dark:text-rose-400'
                                : wf?.niveauRisqueDecrochage === 'MODERE'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            · Risque : {wf?.niveauRisqueDecrochage || 'MODERE'}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>Dispositif :</strong> {MODALITE_LABELS[st.modaliteApprentissage]} ·{' '}
                          <strong>Plan :</strong> {wf?.planRattrapageActif}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          <span>Positionnement : <strong className="text-slate-900 dark:text-white">{st.scoreTestPositionnement}/100</strong></span>
                          <span>Assiduité : <strong className="text-slate-900 dark:text-white">{wf?.tauxAssiduiteDernierMoisPct ?? 85}%</strong></span>
                          <span>Tutorat : <strong className="text-slate-900 dark:text-white">{wf?.heuresTutoratHebdo ?? 5} h/sem.</strong></span>
                          <span>Référent : <strong className="text-slate-900 dark:text-white">{wf?.referentPedagogique}</strong></span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {st.candidatExamenNational !== 'AUCUN' && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = EsuReferralStorageService.toggleDerogationExamenPdi(
                                st.id,
                                currentUser
                              );
                              setStudents(next);
                              notify(`Dérogation ${st.candidatExamenNational} actualisée pour ${st.nomComplet}`);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                              st.derogationExamenValidee
                                ? 'bg-emerald-700 text-white'
                                : 'border border-amber-500 text-amber-800 dark:text-amber-300 bg-white dark:bg-slate-900'
                            }`}
                          >
                            {st.derogationExamenValidee
                              ? `Dérogation ${st.candidatExamenNational} Validée`
                              : `Valider Dérogation ${st.candidatExamenNational}`}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenWorkflowEdit(st)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>Actualiser / Avancer Étape</span>
                        </button>
                      </div>
                    </div>

                    {/* Barre de progression du parcours */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {stageMeta.titre}
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                          {progressPct}% · Jalon : {wf?.prochainJalon}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3 : FICHES DE TRANSFERT INTERMINISTERIEL ACTION SOCIALE & SANTE */}
      {activeTab === 'TRANSFERTS_SOCIAL_SANTE' && (
        <div className="space-y-5">
          <FicheTransfertSocialSante
            currentUser={currentUser}
            preselectedRegion={regionFilter !== 'TOUTES' ? regionFilter : 'Tillabéri'}
          />

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-rose-600" />
                  <span>Suivi des Fiches Transmises à l'Action Sociale (MASPFPE) &amp; Santé (MSP)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Traçabilité en direct des transferts sociaux et sanitaires avec progression de statut et bordereau certifié.
                </p>
              </div>
              {onNavigateToModule && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigateToModule('REFERENCEMENT_INTERMINISTERIEL', 'ref_suivi')
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Guichet Complet 7 Ministères</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Bordereau &amp; Élève</th>
                    <th className="py-2.5 px-3">Ministère Destinataire</th>
                    <th className="py-2.5 px-3">Motif &amp; Urgence</th>
                    <th className="py-2.5 px-3">Statut Actuel</th>
                    <th className="py-2.5 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {socialHealthReferrals.map(ref => (
                    <tr key={ref.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3">
                        <div className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {ref.numeroBordereau}
                        </div>
                        <div className="font-black text-slate-900 dark:text-white">
                          {ref.beneficiaireNomOuCode}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {ref.villageOuEcoleMEN} ({ref.communeOrigine})
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {ref.ministereCible === 'ACTION_SOCIALE_PROTECTION'
                            ? 'Action Sociale (MASPFPE)'
                            : 'Santé Publique (MSP)'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {ref.directionCible}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 max-w-xs">
                        <div className="text-slate-800 dark:text-slate-200 line-clamp-2">
                          {ref.motifPrincipal}
                        </div>
                        <div className="text-[11px] font-bold text-rose-700 dark:text-rose-400 mt-0.5">
                          SLA : {ref.urgence}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-400">
                        {STATUT_REF_LABELS[ref.statut]}
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ref.statut !== 'PRIS_EN_CHARGE' && ref.statut !== 'CLOTURE_SUIVI' && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus: StatutReferencement =
                                  ref.statut === 'BROUILLON' || ref.statut === 'VISE_ETAB_ICEP'
                                    ? 'TRANSMIS_MINISTERE'
                                    : 'PRIS_EN_CHARGE';
                                const updated = EsuReferralStorageService.updateReferralStatus(
                                  ref.id,
                                  nextStatus,
                                  `Statut actualisé vers ${STATUT_REF_LABELS[nextStatus]} depuis Résilience Scolaire.`,
                                  currentUser
                                );
                                setReferrals(updated);
                                notify(`Transfert ${ref.numeroBordereau} passé en ${STATUT_REF_LABELS[nextStatus]}`);
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                            >
                              {ref.statut === 'TRANSMIS_MINISTERE'
                                ? 'Confirmer Prise en Charge'
                                : 'Transmettre'}
                            </button>
                          )}
                          {ref.statut === 'PRIS_EN_CHARGE' && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = EsuReferralStorageService.updateReferralStatus(
                                  ref.id,
                                  'CLOTURE_SUIVI',
                                  'Prise en charge sociale/sanitaire achevée et continuité scolaire confirmée.',
                                  currentUser
                                );
                                setReferrals(updated);
                                notify(`Dossier ${ref.numeroBordereau} clôturé avec succès`);
                              }}
                              className="px-2.5 py-1 rounded bg-slate-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                            >
                              Clôturer Suivi
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4 : INDICATEURS DE CONTINUITE PEDAGOGIQUE PAR COMMUNE + CORRELATION D3 */}
      {activeTab === 'CONTINUITE_COMMUNES' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Indicateurs de Continuité Pédagogique &amp; Résilience par Commune
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Comparatif communal du taux de continuité, de la scolarisation des PDI/réfugiés et des jours d'interruption.
                </p>
              </div>
              {onNavigateToModule && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigateToModule('VEILLE_INTELLIGENCE_SCOLAIRE', 'veille_carte')
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Cartographie Vulnérabilité Veille</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={filteredCommunes.slice(0, 12)}
                  margin={{ top: 10, right: 16, left: 0, bottom: 26 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="commune"
                    tick={{ fontSize: 10, fill: '#64748B' }}
                    interval={0}
                    angle={-22}
                    textAnchor="end"
                  />
                  <YAxis yAxisId="left" domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 10, fill: '#E11D48' }}
                  />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    yAxisId="left"
                    dataKey="tauxContinuitePedagogiquePct"
                    name="Continuité pédagogique (%)"
                    fill="#059669"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="tauxScolarisationRefugiesPct"
                    name="Scolarisation PDI/Réfugiés (%)"
                    fill="#D97706"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="joursInterruptionTrimestre"
                    name="Jours d'interruption"
                    stroke="#E11D48"
                    strokeWidth={2.5}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Commune / Région</th>
                    <th className="py-2.5 px-3 text-right">PDI &amp; Réf.</th>
                    <th className="py-2.5 px-3 text-right">Scolarisation</th>
                    <th className="py-2.5 px-3 text-right">Ratio Pers./Él.</th>
                    <th className="py-2.5 px-3 text-right">Continuité</th>
                    <th className="py-2.5 px-3 text-right">Jours Interr.</th>
                    <th className="py-2.5 px-3">Modalités Actives</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                  {filteredCommunes.map(c => (
                    <tr key={c.codeCommune} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3">
                        <div className="font-black text-slate-900 dark:text-white">{c.commune}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {c.departement} · DREN {c.region}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {c.elevesZoneCriseTotal.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">
                        {c.tauxScolarisationRefugiesPct}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {c.ratioPersonnelEleves}:1
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-700 dark:text-emerald-400">
                        {c.tauxContinuitePedagogiquePct}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-700 dark:text-rose-400">
                        {c.joursInterruptionTrimestre} j
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300">
                        {c.modalitesContinuite.join(' · ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <D3StatisticalCorrelationPanel
            currentUser={currentUser}
            title="Corrélation Statistique D3 : Ratio Personnel/Élèves, Budget & Continuité Communale"
            subtitle="Analyse en direct des 16 communes vulnérables et projections d'amélioration pédagogique."
            initialScope="COMMUNE"
            initialXKey="ratioElevesPersonnel"
            initialYKey="tauxContinuitePedagogiquePct"
            compact
            contextTag="Résilience Communale · Statistique D3"
          />
        </div>
      )}

      {/* MODAL EDITION WORKFLOW PEDAGOGIQUE */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                  {editingStudent.nimProvisoire} · Workflow Pédagogique Crise
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {editingStudent.nomComplet}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Modalité d'apprentissage adaptée
                </label>
                <select
                  value={editModalite}
                  onChange={e => setEditModalite(e.target.value as ModaliteContinuite)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {(Object.keys(MODALITE_LABELS) as ModaliteContinuite[]).map(m => (
                    <option key={m} value={m}>
                      {MODALITE_LABELS[m]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Score Pos. (/100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editScore}
                    onChange={e => setEditScore(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Tutorat (h/sem)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editTutoratHeures}
                    onChange={e => setEditTutoratHeures(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Risque Décrochage
                  </label>
                  <select
                    value={editRisque}
                    onChange={e => setEditRisque(e.target.value as 'CRITIQUE' | 'MODERE' | 'STABLE')}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="STABLE">Stable</option>
                    <option value="MODERE">Modéré</option>
                    <option value="CRITIQUE">Critique</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Plan de rattrapage &amp; suivi psychosocial
                </label>
                <textarea
                  rows={2}
                  value={editPlan}
                  onChange={e => setEditPlan(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleSaveWorkflowUpdate(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Enregistrer Plan
              </button>
              <button
                type="button"
                onClick={() => handleSaveWorkflowUpdate(true)}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                Valider &amp; Avancer à l'Étape Suivante
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ENROLEMENT RAPIDE ELEVE PDI / REFUGIE */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-700" />
                <span>Inscrire un Élève PDI ou Réfugié (NIM Provisoire Immédiat)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowEnrollModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePdiStudent} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Nom complet de l'élève *
                </label>
                <input
                  type="text"
                  required
                  value={newStudentForm.nomComplet}
                  onChange={e => setNewStudentForm(f => ({ ...f, nomComplet: e.target.value }))}
                  placeholder="Ex: Haoua Souleymane"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Statut mobilité
                </label>
                <select
                  value={newStudentForm.statutMobilite}
                  onChange={e =>
                    setNewStudentForm(f => ({
                      ...f,
                      statutMobilite: e.target.value as StatutMobiliteEleve
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="PDI_DEPLACE_INTERNE">Déplacé Interne (PDI)</option>
                  <option value="REFUGIE_UNHCR">Réfugié UNHCR</option>
                  <option value="RETOURNE_REPATRIE">Retourné / Rapatrié</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Sexe</label>
                  <select
                    value={newStudentForm.sexe}
                    onChange={e => setNewStudentForm(f => ({ ...f, sexe: e.target.value as 'F' | 'M' }))}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="F">Féminin</option>
                    <option value="M">Masculin</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Âge</label>
                  <input
                    type="number"
                    min={4}
                    max={25}
                    value={newStudentForm.age}
                    onChange={e => setNewStudentForm(f => ({ ...f, age: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Région d'accueil (DREN)
                </label>
                <select
                  value={newStudentForm.regionAccueil}
                  onChange={e => setNewStudentForm(f => ({ ...f, regionAccueil: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {REGIONS_NIGER.map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Commune d'accueil *
                </label>
                <input
                  type="text"
                  required
                  value={newStudentForm.communeAccueil}
                  onChange={e => setNewStudentForm(f => ({ ...f, communeAccueil: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Établissement / Centre ETAPE
                </label>
                <input
                  type="text"
                  required
                  value={newStudentForm.etablissementAccueil}
                  onChange={e => setNewStudentForm(f => ({ ...f, etablissementAccueil: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Modalité de continuité
                </label>
                <select
                  value={newStudentForm.modaliteApprentissage}
                  onChange={e =>
                    setNewStudentForm(f => ({
                      ...f,
                      modaliteApprentissage: e.target.value as ModaliteContinuite
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {(Object.keys(MODALITE_LABELS) as ModaliteContinuite[]).map(m => (
                    <option key={m} value={m}>
                      {MODALITE_LABELS[m]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                >
                  Inscrire &amp; Ouvrir Workflow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
