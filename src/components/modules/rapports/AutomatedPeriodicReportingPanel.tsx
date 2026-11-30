import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck2,
  FileDown,
  FileText,
  Mail,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  ACADEMIC_YEARS,
  AutomatedPeriodicReport,
  AutomatedReportsService,
  PERIODICITY_META,
  PLATFORM_REPORT_ACTORS,
  ReportPeriodicity,
  ReportValidationStage
} from '../../../services/automatedReportsService';
import { AutomatedReportsWordService } from '../../../services/automatedReportsWordService';
import { MinisterialPdfExportService } from '../../../utils/ministerialPdfExport';
import { ActiveModuleId } from '../../layout/Sidebar';

interface AutomatedPeriodicReportingPanelProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

const STAGE_LABEL_MAP: Record<ReportValidationStage, { label: string; style: string }> = {
  GENERE_AUTO: {
    label: 'Généré Auto',
    style: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
  },
  ENVOYE_POUR_AVIS: {
    label: 'Envoyé Messagerie (Avis Acteur)',
    style: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800'
  },
  EN_REVISION_ACTEUR: {
    label: 'En Révision Acteur',
    style: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
  },
  VALIDE_ACTEUR: {
    label: 'Validé par Acteur',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
  },
  SOUMIS_COMITE_NATIONAL: {
    label: 'Soumis Comité National',
    style: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800'
  },
  VALIDE_COMITE_NATIONAL: {
    label: 'Homologué Comité National',
    style: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/70 dark:text-emerald-100 dark:border-emerald-700'
  },
  COMPLEMENT_REQUIS: {
    label: 'Complément Requis',
    style: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800'
  }
};

function computeDaysRemaining(deadlineDate: string): number {
  const target = new Date(`${deadlineDate}T23:59:59`).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export const AutomatedPeriodicReportingPanel: React.FC<AutomatedPeriodicReportingPanelProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [reports, setReports] = useState<AutomatedPeriodicReport[]>(() =>
    AutomatedReportsService.getAllReports()
  );

  // Sélection et filtres
  const [selectedReportId, setSelectedReportId] = useState<string>(() => {
    const pending = AutomatedReportsService.consumePendingReportId();
    if (pending) return pending;
    const all = AutomatedReportsService.getAllReports();
    return all[0]?.id || '';
  });
  const [filterPeriodicity, setFilterPeriodicity] = useState<'ALL' | ReportPeriodicity>('ALL');
  const [filterYear, setFilterYear] = useState<string>('ALL');
  const [filterStage, setFilterStage] = useState<'ALL' | ReportValidationStage>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [workspaceMode, setWorkspaceMode] = useState<'EDITION_ACTEUR' | 'COMITE_NATIONAL'>(
    'EDITION_ACTEUR'
  );

  // Formulaire de génération automatique
  const [genPeriodicity, setGenPeriodicity] = useState<ReportPeriodicity>('ANNUEL_ACADEMIQUE');
  const [genAcademicYear, setGenAcademicYear] = useState<string>('2026-2027');
  const [genActorCode, setGenActorCode] = useState<string>('ALL_ACTORS');
  const [genDeadlineDate, setGenDeadlineDate] = useState<string>(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 14);
    return dt.toISOString().slice(0, 10);
  });

  // États d'édition du rapport sélectionné
  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedReportId) || reports[0] || null,
    [reports, selectedReportId]
  );

  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftSynthese, setDraftSynthese] = useState<string>('');
  const [draftRealisations, setDraftRealisations] = useState<string>('');
  const [draftDifficultes, setDraftDifficultes] = useState<string>('');
  const [draftRecommandations, setDraftRecommandations] = useState<string>('');
  const [draftAvisActeur, setDraftAvisActeur] = useState<string>('');
  const [draftDeadline, setDraftDeadline] = useState<string>('');
  const [committeeObservation, setCommitteeObservation] = useState<string>('');

  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  // Synchronisation lorsque l'utilisateur clique un lien profond depuis Messagerie
  useEffect(() => {
    const pending = AutomatedReportsService.consumePendingReportId();
    if (pending) {
      setSelectedReportId(pending);
      setWorkspaceMode('EDITION_ACTEUR');
    }

    const handleUpdated = () => {
      setReports(AutomatedReportsService.getAllReports());
      const nextPending = AutomatedReportsService.consumePendingReportId();
      if (nextPending) setSelectedReportId(nextPending);
    };

    window.addEventListener('sigea:automated_reports_updated', handleUpdated);
    return () => window.removeEventListener('sigea:automated_reports_updated', handleUpdated);
  }, []);

  // Chargement des champs éditables à la sélection d'un rapport
  useEffect(() => {
    if (!selectedReport) return;
    setDraftTitle(selectedReport.titre);
    setDraftSynthese(selectedReport.syntheseExecutive);
    setDraftRealisations(selectedReport.realisationsClefs);
    setDraftDifficultes(selectedReport.difficultesIdentifiees);
    setDraftRecommandations(selectedReport.recommandations);
    setDraftAvisActeur(selectedReport.avisActeur);
    setDraftDeadline(selectedReport.delaiAttributionDate);
    setCommitteeObservation(selectedReport.observationComiteNational || '');
  }, [selectedReport?.id, selectedReport?.stage, selectedReport?.lastInboxSentIso]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filterPeriodicity !== 'ALL' && r.periodicity !== filterPeriodicity) return false;
      if (filterYear !== 'ALL' && r.academicYear !== filterYear) return false;
      if (filterStage !== 'ALL' && r.stage !== filterStage) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.titre.toLowerCase().includes(q) ||
          r.actorName.toLowerCase().includes(q) ||
          r.structureNom.toLowerCase().includes(q) ||
          r.referenceOfficielle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reports, filterPeriodicity, filterYear, filterStage, searchQuery]);

  // Compteurs récapitulatifs
  const summaryStats = useMemo(() => {
    const total = reports.length;
    const pendingActor = reports.filter(
      (r) =>
        r.stage === 'ENVOYE_POUR_AVIS' ||
        r.stage === 'EN_REVISION_ACTEUR' ||
        r.stage === 'COMPLEMENT_REQUIS'
    ).length;
    const pendingCommittee = reports.filter((r) => r.stage === 'SOUMIS_COMITE_NATIONAL').length;
    const approved = reports.filter((r) => r.stage === 'VALIDE_COMITE_NATIONAL').length;
    return { total, pendingActor, pendingCommittee, approved };
  }, [reports]);

  // Génération automatique (acteur unique ou campagne complète tous acteurs) + notification Messagerie
  const handleGenerateAutomatedReports = () => {
    if (genActorCode === 'ALL_ACTORS') {
      const batch = AutomatedReportsService.generateCampaignBatchForAllActors({
        periodicity: genPeriodicity,
        academicYear: genAcademicYear,
        delaiAttributionDate: genDeadlineDate,
        currentUser
      });
      setReports(AutomatedReportsService.getAllReports());
      if (batch[0]) setSelectedReportId(batch[0].id);
      showToast(
        `${batch.length} rapports (${PERIODICITY_META[genPeriodicity].label} · ${genAcademicYear}) générés automatiquement et liens envoyés dans la messagerie de chaque acteur.`
      );
    } else {
      const created = AutomatedReportsService.generateAndDispatchReport({
        actorCode: genActorCode,
        periodicity: genPeriodicity,
        academicYear: genAcademicYear,
        delaiAttributionDate: genDeadlineDate,
        currentUser,
        sendInboxLink: true
      });
      setReports(AutomatedReportsService.getAllReports());
      setSelectedReportId(created.id);
      showToast(
        `Rapport « ${created.id} » généré depuis les données plateforme et lien envoyé dans la boîte de messagerie de ${created.actorName}.`
      );
    }
  };

  const handleSaveDraft = () => {
    if (!selectedReport) return;
    const updated = AutomatedReportsService.updateReportDraft(
      selectedReport.id,
      {
        titre: draftTitle,
        syntheseExecutive: draftSynthese,
        realisationsClefs: draftRealisations,
        difficultesIdentifiees: draftDifficultes,
        recommandations: draftRecommandations,
        avisActeur: draftAvisActeur,
        delaiAttributionDate: draftDeadline
      },
      currentUser
    );
    if (updated) {
      setReports(AutomatedReportsService.getAllReports());
      showToast(`Révisions enregistrées pour ${updated.referenceOfficielle}.`);
    }
  };

  const handleResendInboxLink = () => {
    if (!selectedReport) return;
    const updated = AutomatedReportsService.resendActorInboxLink(selectedReport.id, currentUser);
    if (updated) {
      setReports(AutomatedReportsService.getAllReports());
      showToast(
        `Lien d'accès direct envoyé dans la boîte de messagerie de ${updated.actorName} (délai : ${updated.delaiAttributionDate}).`
      );
    }
  };

  const handleActorValidateAndSubmit = () => {
    if (!selectedReport) return;
    AutomatedReportsService.updateReportDraft(
      selectedReport.id,
      {
        titre: draftTitle,
        syntheseExecutive: draftSynthese,
        realisationsClefs: draftRealisations,
        difficultesIdentifiees: draftDifficultes,
        recommandations: draftRecommandations,
        avisActeur: draftAvisActeur,
        delaiAttributionDate: draftDeadline
      },
      currentUser
    );
    const submitted = AutomatedReportsService.validateAndSubmitToCommittee(
      selectedReport.id,
      draftAvisActeur,
      currentUser
    );
    if (submitted) {
      setReports(AutomatedReportsService.getAllReports());
      showToast(
        `Rapport validé par l'acteur et transmis au Comité Chargé des Rapports Nationaux.`
      );
    }
  };

  const handleCommitteeApprove = () => {
    if (!selectedReport) return;
    const approved = AutomatedReportsService.committeeValidateReport(
      selectedReport.id,
      committeeObservation,
      currentUser
    );
    if (approved) {
      setReports(AutomatedReportsService.getAllReports());
      showToast(
        `Rapport « ${approved.referenceOfficielle} » homologué par le Comité Chargé des Rapports Nationaux.`
      );
    }
  };

  const handleCommitteeRequestRevision = () => {
    if (!selectedReport) return;
    const note =
      committeeObservation.trim() ||
      'Complément chiffré et mise à jour des recommandations requis avant homologation finale.';
    const returned = AutomatedReportsService.committeeRequestRevision(
      selectedReport.id,
      note,
      draftDeadline || selectedReport.delaiAttributionDate,
      currentUser
    );
    if (returned) {
      setReports(AutomatedReportsService.getAllReports());
      showToast(
        `Demande de complément enregistrée et lien urgent transmis dans la messagerie de ${returned.actorName}.`
      );
    }
  };

  const handleExportWord = async () => {
    if (!selectedReport) return;
    setIsExportingWord(true);
    try {
      const mergedReport: AutomatedPeriodicReport = {
        ...selectedReport,
        titre: draftTitle || selectedReport.titre,
        syntheseExecutive: draftSynthese || selectedReport.syntheseExecutive,
        realisationsClefs: draftRealisations || selectedReport.realisationsClefs,
        difficultesIdentifiees: draftDifficultes || selectedReport.difficultesIdentifiees,
        recommandations: draftRecommandations || selectedReport.recommandations,
        avisActeur: draftAvisActeur || selectedReport.avisActeur,
        delaiAttributionDate: draftDeadline || selectedReport.delaiAttributionDate,
        observationComiteNational:
          committeeObservation || selectedReport.observationComiteNational
      };
      await AutomatedReportsWordService.downloadEditableWordReport(mergedReport);
      showToast(`Document MS Word éditable (.docx) téléchargé pour ${selectedReport.id}.`);
    } catch (err) {
      console.error('Erreur génération Word:', err);
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleExportOfficialPdf = () => {
    if (!selectedReport) return;
    const mergedTitle = draftTitle || selectedReport.titre;
    MinisterialPdfExportService.exportReportToPdf({
      title: mergedTitle,
      subtitle: `${selectedReport.periodicityLabel} · Année Académique ${selectedReport.academicYear} · Délai attribué : ${draftDeadline || selectedReport.delaiAttributionDate}`,
      category: `REPORTING_${selectedReport.periodicity}`,
      referenceCode: selectedReport.referenceOfficielle,
      legalBase: "Décret N° 2021-349/PRN/MEN & Titre X du Cahier des Charges Technique SIGEA V5.0",
      authorName: selectedReport.actorName,
      authorRole: selectedReport.actorRole,
      authorStructure: selectedReport.structureNom,
      metrics: [
        {
          label: 'Périodicité',
          value: PERIODICITY_META[selectedReport.periodicity].shortLabel,
          sublabel: selectedReport.academicYear
        },
        {
          label: 'Délai Attribué',
          value: draftDeadline || selectedReport.delaiAttributionDate,
          sublabel: STAGE_LABEL_MAP[selectedReport.stage].label
        },
        {
          label: 'Indicateurs Agrégés',
          value: selectedReport.kpisSnapshot.length,
          sublabel: 'Données live plateforme'
        },
        {
          label: 'Révisions Tracées',
          value: selectedReport.revisionHistory.length,
          sublabel: 'Audit WORM SHA-256'
        }
      ],
      sections: [
        {
          title: '1. Synthèse Exécutive & Consolidation des Données Acteur',
          description: `Structure productrice : ${selectedReport.structureNom} (${selectedReport.periodeCibleLabel})`,
          paragraphs: [draftSynthese || selectedReport.syntheseExecutive]
        },
        {
          title: '2. Tableau des Indicateurs Clés Produits sur la Plateforme',
          columns: [
            { header: 'Indicateur Clé', key: 'indicateur', width: 2.2 },
            { header: 'Réalisé', key: 'realise', width: 1.3, align: 'right' },
            { header: 'Cible', key: 'cible', width: 1.0, align: 'right' },
            { header: 'Écart / Statut', key: 'ecart', width: 1.3, align: 'right' },
            { header: 'Source Module', key: 'sourceModule', width: 1.4 }
          ],
          data: selectedReport.kpisSnapshot
        },
        {
          title: '3. Réalisations Clés & Difficultés Opérationnelles',
          paragraphs: [
            `Réalisations :\n${draftRealisations || selectedReport.realisationsClefs}`,
            `Difficultés identifiées :\n${draftDifficultes || selectedReport.difficultesIdentifiees}`
          ]
        },
        {
          title: '4. Avis de l\'Acteur & Visa du Comité National des Rapports',
          paragraphs: [
            `Avis de l'acteur (${selectedReport.actorName}) : ${draftAvisActeur || selectedReport.avisActeur || 'En attente de validation acteur.'}`,
            `Comité Chargé des Rapports Nationaux : ${committeeObservation || selectedReport.observationComiteNational || 'En cours d\'instruction.'}`
          ]
        }
      ],
      recommendations: (draftRecommandations || selectedReport.recommandations)
        .split('\n')
        .filter((line) => line.trim().length > 0),
      notes: [
        'Document officiel édité avec en-tête de la République du Niger et du Ministère de l\'Éducation Nationale.',
        'Traçabilité complète du circuit Acteur -> Messagerie -> Comité Chargé des Rapports Nationaux.'
      ],
      includeSeal: true,
      includeSignature: true,
      signataireTitre:
        selectedReport.stage === 'VALIDE_COMITE_NATIONAL'
          ? 'Le Président du Comité Chargé des Rapports Nationaux'
          : selectedReport.structureNom,
      signataireAutorite:
        selectedReport.committeeValidatorName || selectedReport.actorName,
      filename: `MEN_OFFICIEL_${selectedReport.id}_${selectedReport.academicYear}`
    });
    showToast(`PDF officiel du Ministère généré pour « ${selectedReport.referenceOfficielle} ».`);
  };

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-bold text-emerald-900 dark:text-emerald-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          {onNavigateToModule && (
            <button
              type="button"
              onClick={() => onNavigateToModule('MESSAGERIE', 'msg_inbox')}
              className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ouvrir Messagerie
            </button>
          )}
        </div>
      )}

      {/* En-tête & Générateur Automatique Multi-Périodicités */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Automatisation Multi-Périodicités · Word Éditable · Messagerie · Comité National</span>
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Rédaction Automatique, Révision par Acteur & Validation des Rapports Nationaux
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl">
              Génération automatique des rapports hebdomadaires, mensuels, trimestriels, à mi-parcours et annuels par année académique à partir des données de chaque acteur, avec envoi automatique d'un lien dans sa messagerie avant le délai attribué.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Rapports</div>
              <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">{summaryStats.total}</div>
            </div>
            <div className="px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40">
              <div className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 uppercase">En Révision Acteur</div>
              <div className="text-base font-black text-blue-900 dark:text-blue-100 tabular-nums">{summaryStats.pendingActor}</div>
            </div>
            <div className="px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40">
              <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 uppercase">Comité National</div>
              <div className="text-base font-black text-amber-900 dark:text-amber-100 tabular-nums">{summaryStats.pendingCommittee}</div>
            </div>
            <div className="px-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40">
              <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 uppercase">Homologués</div>
              <div className="text-base font-black text-emerald-900 dark:text-emerald-100 tabular-nums">{summaryStats.approved}</div>
            </div>
          </div>
        </div>

        {/* Formulaire de Lancement Automatique */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3 items-end bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="xl:col-span-3 space-y-1">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Périodicité du Rapport
            </label>
            <select
              value={genPeriodicity}
              onChange={(e) => setGenPeriodicity(e.target.value as ReportPeriodicity)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              {(Object.keys(PERIODICITY_META) as ReportPeriodicity[]).map((key) => (
                <option key={key} value={key}>
                  {PERIODICITY_META[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-2 space-y-1">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Année Académique
            </label>
            <select
              value={genAcademicYear}
              onChange={(e) => setGenAcademicYear(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
            >
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-3 space-y-1">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Acteur / Structure Productrice
            </label>
            <select
              value={genActorCode}
              onChange={(e) => setGenActorCode(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="ALL_ACTORS">Tous les acteurs de la plateforme (9 structures)</option>
              {PLATFORM_REPORT_ACTORS.map((actor) => (
                <option key={actor.code} value={actor.code}>
                  {actor.actorName} — {actor.code}
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-2 space-y-1">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Délai Attribué Transmission
            </label>
            <input
              type="date"
              value={genDeadlineDate}
              onChange={(e) => setGenDeadlineDate(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
            />
          </div>

          <div className="xl:col-span-2">
            <button
              type="button"
              onClick={handleGenerateAutomatedReports}
              className="w-full px-3.5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Produire & Notifier</span>
            </button>
          </div>
        </div>
      </div>

      {/* Corps principal : Liste des Rapports à gauche, Atelier Word / Comité National à droite */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Colonne gauche (5 cols) : File des Rapports Générés & Délais */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wide">
              Registre des Rapports & Délais ({filteredReports.length})
            </h3>
            {onNavigateToModule && (
              <button
                type="button"
                onClick={() => onNavigateToModule('MESSAGERIE', 'msg_inbox')}
                className="text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Voir Boîte Messagerie</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="relative sm:col-span-3">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrer par acteur, structure, référence..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <select
              value={filterPeriodicity}
              onChange={(e) => setFilterPeriodicity(e.target.value as 'ALL' | ReportPeriodicity)}
              className="px-2 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Toutes périodicités</option>
              {(Object.keys(PERIODICITY_META) as ReportPeriodicity[]).map((key) => (
                <option key={key} value={key}>
                  {PERIODICITY_META[key].shortLabel}
                </option>
              ))}
            </select>

            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-2 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 tabular-nums"
            >
              <option value="ALL">Toutes années</option>
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <select
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value as 'ALL' | ReportValidationStage)}
              className="px-2 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Tous statuts</option>
              {(Object.keys(STAGE_LABEL_MAP) as ReportValidationStage[]).map((st) => (
                <option key={st} value={st}>
                  {STAGE_LABEL_MAP[st].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
            {filteredReports.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                Aucun rapport ne correspond aux filtres sélectionnés.
              </div>
            ) : (
              filteredReports.map((rep) => {
                const isSelected = selectedReport?.id === rep.id;
                const stageMeta = STAGE_LABEL_MAP[rep.stage];
                const daysLeft = computeDaysRemaining(rep.delaiAttributionDate);
                return (
                  <div
                    key={rep.id}
                    onClick={() => setSelectedReportId(rep.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-colors space-y-2 ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 dark:border-emerald-500'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400 truncate">
                        {rep.referenceOfficielle}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${stageMeta.style}`}>
                        {stageMeta.label}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                      {rep.titre}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-medium truncate max-w-[190px]">
                        {rep.actorName}
                      </span>
                      <span
                        className={`font-mono font-bold tabular-nums flex items-center gap-1 ${
                          daysLeft < 0
                            ? 'text-red-600 dark:text-red-400'
                            : daysLeft <= 3
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {rep.delaiAttributionDate} ({daysLeft >= 0 ? `J-${daysLeft}` : `Retard ${Math.abs(daysLeft)}j`})
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Colonne droite (7 cols) : Atelier Éditable Acteur / Word / PDF / Comité National */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          {selectedReport ? (
            <>
              {/* Barre supérieure d'actions Word + PDF Officiel MEN + Mode */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {selectedReport.periodicityLabel}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums font-bold">{selectedReport.academicYear}</span>
                    <span>·</span>
                    <span>{selectedReport.referenceOfficielle}</span>
                  </div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                    {selectedReport.structureNom}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleExportWord}
                    disabled={isExportingWord}
                    className="px-3 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {isExportingWord ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    <span>Word Éditable (.docx)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportOfficialPdf}
                    className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>PDF Officiel MEN</span>
                  </button>
                </div>
              </div>

              {/* Sélecteur Acteur vs Comité Chargé des Rapports Nationaux */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setWorkspaceMode('EDITION_ACTEUR')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      workspaceMode === 'EDITION_ACTEUR'
                        ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 border border-slate-200 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>1. Révision & Validation Acteur</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWorkspaceMode('COMITE_NATIONAL')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      workspaceMode === 'COMITE_NATIONAL'
                        ? 'bg-white dark:bg-slate-900 text-indigo-800 dark:text-indigo-300 border border-slate-200 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>2. Comité Chargé des Rapports Nationaux</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResendInboxLink}
                  className="px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Notifier Lien Messagerie</span>
                </button>
              </div>

              {/* Tableau des KPI agrégés automatiquement depuis la plateforme */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                  Données & Indicateurs Synthétisés Automatiquement depuis SIGEA
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                      <tr>
                        <th className="py-2 px-3 font-bold">Indicateur</th>
                        <th className="py-2 px-3 font-bold text-right">Réalisation</th>
                        <th className="py-2 px-3 font-bold text-right">Cible</th>
                        <th className="py-2 px-3 font-bold text-right">Écart</th>
                        <th className="py-2 px-3 font-bold">Source</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedReport.kpisSnapshot.map((k, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">
                            {k.indicateur}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                            {k.realise}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                            {k.cible}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                            {k.ecart}
                          </td>
                          <td className="py-2 px-3 text-[11px] text-slate-500 dark:text-slate-400">
                            {k.sourceModule}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {workspaceMode === 'EDITION_ACTEUR' ? (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Titre Officiel du Rapport
                      </label>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Délai Attribué Validation</span>
                      </label>
                      <input
                        type="date"
                        value={draftDeadline}
                        onChange={(e) => setDraftDeadline(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      1. Synthèse Exécutive (Révisable par l'acteur)
                    </label>
                    <textarea
                      rows={3}
                      value={draftSynthese}
                      onChange={(e) => setDraftSynthese(e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        2. Réalisations & Activités Produites
                      </label>
                      <textarea
                        rows={4}
                        value={draftRealisations}
                        onChange={(e) => setDraftRealisations(e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 leading-relaxed"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        3. Difficultés & Goulots Identifiés
                      </label>
                      <textarea
                        rows={4}
                        value={draftDifficultes}
                        onChange={(e) => setDraftDifficultes(e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        4. Recommandations Prioritaires
                      </label>
                      <textarea
                        rows={3}
                        value={draftRecommandations}
                        onChange={(e) => setDraftRecommandations(e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 leading-relaxed"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        5. Avis Formel de l'Acteur avant Transmission
                      </label>
                      <textarea
                        rows={3}
                        value={draftAvisActeur}
                        onChange={(e) => setDraftAvisActeur(e.target.value)}
                        placeholder="Saisissez votre avis, précisions ou réserves avant validation..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Enregistrer Révision</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleActorValidateAndSubmit}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileCheck2 className="w-4 h-4" />
                      <span>Valider & Transmettre au Comité National</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Vue Comité Chargé des Rapports Nationaux */
                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-black text-indigo-950 dark:text-indigo-100 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Examen par le Comité Chargé des Rapports Nationaux</span>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-indigo-800 dark:text-indigo-300 tabular-nums">
                        Délai fixé : {selectedReport.delaiAttributionDate}
                      </span>
                    </div>
                    <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong>Avis transmis par l'acteur ({selectedReport.actorName}) :</strong>{' '}
                      {selectedReport.avisActeur || 'Aucun avis formalisé transmis pour le moment.'}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Observations & Décision du Comité Chargé des Rapports Nationaux
                    </label>
                    <textarea
                      rows={3}
                      value={committeeObservation}
                      onChange={(e) => setCommitteeObservation(e.target.value)}
                      placeholder="Visa d'homologation nationale ou précisions demandées à l'acteur..."
                      className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={handleCommitteeRequestRevision}
                      className="px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-800 dark:text-red-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retourner à l'Acteur (Lien Urgent Messagerie)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCommitteeApprove}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Homologuer (Validation Comité National)</span>
                    </button>
                  </div>

                  {/* Historique d'audit des révisions */}
                  <div className="space-y-1.5 pt-2">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                      Journal de Traçabilité & Révisions ({selectedReport.revisionHistory.length})
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {selectedReport.revisionHistory.map((rev, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                        >
                          <div>
                            <div className="font-bold text-slate-800 dark:text-slate-200">
                              {rev.action}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {rev.auteur} ({rev.role}) · {rev.commentaire}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {new Date(rev.dateIso).toLocaleString('fr-FR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Sélectionnez ou générez un rapport périodique ou annuel pour démarrer la révision.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
