/**
 * Panneau CAMOS Primature — Suivi-Évaluation, Apprentissage & Leçons Apprises (MEAL)
 * Sépare strictement les données, indicateurs, constats et leçons apprises :
 *   Volet 1 : Ministères Sectoriels, Directions & EPA / DREN (Action Publique de l'État)
 *   Volet 2 : Partenaires Techniques & Financiers (PTF / Bailleurs FCSE & Coopération)
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Lightbulb,
  Plus,
  Search,
  ShieldCheck
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import {
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../../common/InstitutionalHeaderBanner';
import {
  CamosMealLessonRecord,
  CamosMealService,
  MealActorVolet,
  MealAdoptionStatus,
  MealDomain
} from '../../../services/camosMealService';
import { CamosMinistrySector, FcsePartnerRecord } from '../../../services/camosPrimatureService';

interface CamosMealSeparationPanelProps {
  currentUser: SIGEAUser;
  lessons: CamosMealLessonRecord[];
  ministries: CamosMinistrySector[];
  partners: FcsePartnerRecord[];
  onLessonsChange: (next: CamosMealLessonRecord[]) => void;
  onNotify: (msg: string) => void;
  initialVolet?: 'COMPARATIF' | MealActorVolet;
}

const DOMAIN_LABELS: Record<MealDomain, string> = {
  EXECUTION_FINANCIERE_LOLF: 'Exécution Financière & LOLF',
  PEDAGOGIE_EXAMENS_QUALITE: 'Pédagogie, Examens & Qualité',
  RH_BIOMETRIE_CAPACITES: 'RH, Biométrie & Capacités',
  INFRA_ANFICT_CANTINES: 'Infrastructures ANFICT & Cantines',
  GOUVERNANCE_CONDITIONNALITES: 'Gouvernance & Conditionnalités'
};

const STATUS_LABELS: Record<MealAdoptionStatus, string> = {
  CAPITALISEE: 'Capitalisée & Institutionnalisée',
  EN_DEPLOIEMENT: 'En cours de déploiement',
  ARBITRAGE_REQUIS: 'Arbitrage Primature requis'
};

export const CamosMealSeparationPanel: React.FC<CamosMealSeparationPanelProps> = ({
  currentUser,
  lessons,
  ministries,
  partners,
  onLessonsChange,
  onNotify,
  initialVolet = 'COMPARATIF'
}) => {
  const [voletFilter, setVoletFilter] = useState<'COMPARATIF' | MealActorVolet>(initialVolet);
  const [domainFilter, setDomainFilter] = useState<'ALL' | MealDomain>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setVoletFilter(initialVolet);
  }, [initialVolet]);

  const [newLesson, setNewLesson] = useState({
    volet: 'MINISTERES_ETAT' as MealActorVolet,
    acteurNom: 'Ministère de l’Éducation Nationale — Direction / DREN',
    acteurSigle: 'MEN / DREN',
    domaine: 'EXECUTION_FINANCIERE_LOLF' as MealDomain,
    periode: 'T4 2026',
    titreEvaluation: '',
    constatEvaluation: '',
    apprentissageCle: '',
    leconApprise: '',
    recommandationAction: '',
    sourceEvidenceSigea: 'Registres SIGEA-MEN Centralisés',
    impactMesure: '',
    niveauPriorite: 'HAUTE' as CamosMealLessonRecord['niveauPriorite'],
    responsableSuivi: ''
  });

  // Calculs comparatifs séparés : État vs Partenaires PTF
  const stateMetrics = useMemo(() => {
    const budgetTotal = ministries.reduce((acc, m) => acc + m.budgetAlloueMdsFcfa, 0);
    const avgExec =
      ministries.reduce((acc, m) => acc + m.tauxExecutionPct, 0) / Math.max(1, ministries.length);
    const stateLessons = lessons.filter((l) => l.volet === 'MINISTERES_ETAT');
    const capitalisees = stateLessons.filter((l) => l.statutAdoption === 'CAPITALISEE').length;
    const arbitrages = stateLessons.filter((l) => l.statutAdoption === 'ARBITRAGE_REQUIS').length;
    return {
      budgetTotal: budgetTotal.toFixed(1),
      avgExec: avgExec.toFixed(1),
      lessonsCount: stateLessons.length,
      capitalisees,
      arbitrages
    };
  }, [ministries, lessons]);

  const partnerMetrics = useMemo(() => {
    const engaged = partners.reduce((acc, p) => acc + p.engagementMdsFcfa, 0);
    const disbursed = partners.reduce((acc, p) => acc + p.decaisseMdsFcfa, 0);
    const tauxDecaissement = engaged > 0 ? (disbursed / engaged) * 100 : 0;
    const ptfLessons = lessons.filter((l) => l.volet === 'PARTENAIRES_PTF');
    const capitalisees = ptfLessons.filter((l) => l.statutAdoption === 'CAPITALISEE').length;
    const arbitrages = ptfLessons.filter((l) => l.statutAdoption === 'ARBITRAGE_REQUIS').length;
    return {
      engaged: engaged.toFixed(1),
      disbursed: disbursed.toFixed(1),
      tauxDecaissement: tauxDecaissement.toFixed(1),
      lessonsCount: ptfLessons.length,
      capitalisees,
      arbitrages
    };
  }, [partners, lessons]);

  const filterLessonList = (volet: MealActorVolet) => {
    const q = searchQuery.trim().toLowerCase();
    return lessons.filter((l) => {
      if (l.volet !== volet) return false;
      if (domainFilter !== 'ALL' && l.domaine !== domainFilter) return false;
      if (!q) return true;
      return (
        l.reference.toLowerCase().includes(q) ||
        l.acteurNom.toLowerCase().includes(q) ||
        l.acteurSigle.toLowerCase().includes(q) ||
        l.titreEvaluation.toLowerCase().includes(q) ||
        l.leconApprise.toLowerCase().includes(q) ||
        l.sourceEvidenceSigea.toLowerCase().includes(q)
      );
    });
  };

  const stateLessonsFiltered = useMemo(
    () => filterLessonList('MINISTERES_ETAT'),
    [lessons, domainFilter, searchQuery]
  );

  const ptfLessonsFiltered = useMemo(
    () => filterLessonList('PARTENAIRES_PTF'),
    [lessons, domainFilter, searchQuery]
  );

  const handleStatusChange = (id: string, nextStatus: MealAdoptionStatus) => {
    const updated = CamosMealService.updateAdoptionStatus(id, nextStatus, currentUser);
    onLessonsChange(updated);
    onNotify(`Statut MEAL actualisé (${STATUS_LABELS[nextStatus]}) et scellé dans la base centrale.`);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLesson.titreEvaluation.trim() || !newLesson.leconApprise.trim()) return;

    const updated = CamosMealService.addLesson(
      {
        volet: newLesson.volet,
        acteurNom: newLesson.acteurNom.trim(),
        acteurSigle: newLesson.acteurSigle.trim() || (newLesson.volet === 'MINISTERES_ETAT' ? 'MEN / ÉTAT' : 'PTF / FCSE'),
        domaine: newLesson.domaine,
        periode: newLesson.periode.trim() || 'T4 2026',
        titreEvaluation: newLesson.titreEvaluation.trim(),
        constatEvaluation:
          newLesson.constatEvaluation.trim() || 'Constat documenté à partir des données SIGEA vérifiées.',
        apprentissageCle:
          newLesson.apprentissageCle.trim() || 'Enseignement opérationnel tiré de la revue périodique.',
        leconApprise: newLesson.leconApprise.trim(),
        recommandationAction:
          newLesson.recommandationAction.trim() || 'Déploiement planifié au prochain cycle trimestriel.',
        sourceEvidenceSigea: newLesson.sourceEvidenceSigea.trim() || 'SIGEA Central',
        impactMesure: newLesson.impactMesure.trim() || 'Impact suivi via indicateurs sectoriels CAMOS',
        niveauPriorite: newLesson.niveauPriorite,
        responsableSuivi: newLesson.responsableSuivi.trim() || `${currentUser.prenom} ${currentUser.nom}`
      },
      currentUser
    );
    onLessonsChange(updated);
    setShowAddForm(false);
    setNewLesson((prev) => ({
      ...prev,
      titreEvaluation: '',
      constatEvaluation: '',
      apprentissageCle: '',
      leconApprise: '',
      recommandationAction: '',
      impactMesure: ''
    }));
    onNotify(
      `Nouvelle leçon apprise enregistrée dans le volet strict ${
        newLesson.volet === 'MINISTERES_ETAT' ? 'Ministères & État' : 'Partenaires PTF'
      }.`
    );
  };

  const renderLessonCard = (lesson: CamosMealLessonRecord, isPartner: boolean) => {
    const borderAccent = isPartner
      ? 'border-l-4 border-l-sky-600 dark:border-l-sky-500'
      : 'border-l-4 border-l-[#15803D] dark:border-l-emerald-500';
    const statusTextClass =
      lesson.statutAdoption === 'CAPITALISEE'
        ? 'text-[#15803D] dark:text-emerald-400'
        : lesson.statutAdoption === 'EN_DEPLOIEMENT'
          ? 'text-sky-700 dark:text-sky-400'
          : 'text-[#B91C1C] dark:text-rose-400';

    return (
      <div
        key={lesson.id}
        className={`bg-white dark:bg-slate-900 rounded-xl border border-[#E2E8F0] dark:border-slate-700 ${borderAccent} p-4 space-y-3 shadow-2xs`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span className="font-mono font-bold text-[#064E3B] dark:text-emerald-300">{lesson.reference}</span>
              <span>·</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{lesson.acteurSigle}</span>
              <span>·</span>
              <span>{DOMAIN_LABELS[lesson.domaine]}</span>
              <span>·</span>
              <span>{lesson.periode}</span>
            </div>
            <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
              {lesson.titreEvaluation}
            </h4>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Acteur évalué : <strong className="text-slate-900 dark:text-white">{lesson.acteurNom}</strong> · Responsable suivi :{' '}
              <strong className="text-slate-800 dark:text-slate-200">{lesson.responsableSuivi}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className={`text-xs font-extrabold ${statusTextClass} mr-1`}>
              {STATUS_LABELS[lesson.statutAdoption]}
            </span>
            <select
              aria-label={`Statut d'adoption pour ${lesson.reference}`}
              value={lesson.statutAdoption}
              onChange={(e) => handleStatusChange(lesson.id, e.target.value as MealAdoptionStatus)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="EN_DEPLOIEMENT">En déploiement</option>
              <option value="CAPITALISEE">Capitalisée</option>
              <option value="ARBITRAGE_REQUIS">Arbitrage requis</option>
            </select>
          </div>
        </div>

        {/* 4 blocs structurés MEAL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 space-y-1">
            <div className="font-extrabold text-slate-800 dark:text-slate-200 uppercase text-[10px] tracking-wider">
              1. Constat d&apos;Évaluation (Données SIGEA)
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{lesson.constatEvaluation}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 space-y-1">
            <div className="font-extrabold text-slate-800 dark:text-slate-200 uppercase text-[10px] tracking-wider">
              2. Apprentissage Clé Identifié
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{lesson.apprentissageCle}</p>
          </div>

          <div className="p-3 rounded-lg bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 space-y-1">
            <div className="font-extrabold text-[#064E3B] dark:text-emerald-300 uppercase text-[10px] tracking-wider flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-[#15803D]" />
              <span>3. Leçon Apprise Formalisée</span>
            </div>
            <p className="text-[#064E3B] dark:text-emerald-100 font-semibold leading-relaxed">
              {lesson.leconApprise}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 space-y-1">
            <div className="font-extrabold text-slate-800 dark:text-slate-200 uppercase text-[10px] tracking-wider flex items-center gap-1">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#15803D]" />
              <span>4. Action Correctrice &amp; Impact Mesuré</span>
            </div>
            <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{lesson.recommandationAction}</p>
            <div className="pt-1 text-[11px] font-bold text-[#15803D] dark:text-emerald-400">
              Impact : {lesson.impactMesure}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          <span>
            Source vérifiable : <strong className="text-slate-700 dark:text-slate-200">{lesson.sourceEvidenceSigea}</strong>
          </span>
          <span className="tabular-nums">
            Priorité : <strong className="text-slate-800 dark:text-slate-200">{lesson.niveauPriorite}</strong> · Capitalisée le{' '}
            {lesson.dateCapitalisation} par {lesson.auteurNom}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* En-tête MEAL & Séparation stricte */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-2xs">
        <InstitutionalTrackingHeader
          variant="subtle"
          icon={BookOpenCheck}
          kickerSegments={['Suivi-Évaluation, Apprentissage & Leçons Apprises (MEAL)', 'Cloisonnement strict État / PTF']}
          title="Registre Séparé Ministères & Partenaires — Apprentissage et Capitalisation CAMOS"
          description="Séparation analytique et comptable stricte entre l'action publique des ministères/DREN/EPA et les appuis extérieurs des partenaires PTF/FCSE pour fiabiliser les revues sectorielles et les décisions d'arbitrage."
          actions={
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddForm ? 'Fermer le formulaire' : 'Capitaliser une Leçon'}</span>
            </button>
          }
        />

        {/* Formulaire de saisie d'une nouvelle leçon avec choix explicite du Volet */}
        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#CBD5E1] dark:border-slate-700 space-y-3 text-xs"
          >
            <div className="font-black text-sm text-[#064E3B] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              <span>Nouvelle Fiche MEAL (Sélection obligatoire du Volet Institutionnel)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Volet d&apos;appartenance (séparation stricte) *
                </label>
                <select
                  value={newLesson.volet}
                  onChange={(e) => {
                    const nextVolet = e.target.value as MealActorVolet;
                    setNewLesson((p) => ({
                      ...p,
                      volet: nextVolet,
                      acteurNom:
                        nextVolet === 'MINISTERES_ETAT'
                          ? 'Ministère de l’Éducation Nationale — Direction / DREN'
                          : 'Pool Bailleurs FCSE / Partenaire Technique & Financier',
                      acteurSigle: nextVolet === 'MINISTERES_ETAT' ? 'MEN / DREN' : 'PTF / FCSE'
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                >
                  <option value="MINISTERES_ETAT">Volet A · Ministères, État, EPA &amp; DREN</option>
                  <option value="PARTENAIRES_PTF">Volet B · Partenaires PTF / Bailleurs FCSE</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Domaine MEAL *</label>
                <select
                  value={newLesson.domaine}
                  onChange={(e) => setNewLesson((p) => ({ ...p, domaine: e.target.value as MealDomain }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                >
                  {Object.entries(DOMAIN_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Priorité &amp; Période</label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newLesson.niveauPriorite}
                    onChange={(e) =>
                      setNewLesson((p) => ({
                        ...p,
                        niveauPriorite: e.target.value as CamosMealLessonRecord['niveauPriorite']
                      }))
                    }
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                  >
                    <option value="STRATEGIQUE">Stratégique</option>
                    <option value="HAUTE">Haute</option>
                    <option value="MOYENNE">Moyenne</option>
                  </select>
                  <input
                    type="text"
                    value={newLesson.periode}
                    onChange={(e) => setNewLesson((p) => ({ ...p, periode: e.target.value }))}
                    placeholder="T4 2026"
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Structure / Acteur Concerné *
                </label>
                <input
                  required
                  type="text"
                  value={newLesson.acteurNom}
                  onChange={(e) => setNewLesson((p) => ({ ...p, acteurNom: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Titre de l&apos;Évaluation / Revue *
                </label>
                <input
                  required
                  type="text"
                  value={newLesson.titreEvaluation}
                  onChange={(e) => setNewLesson((p) => ({ ...p, titreEvaluation: e.target.value }))}
                  placeholder="Ex. Réduction des délais de mandatement des bourses et crédits délégués..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Constat factuel (basé sur données SIGEA)
                </label>
                <textarea
                  rows={2}
                  value={newLesson.constatEvaluation}
                  onChange={(e) => setNewLesson((p) => ({ ...p, constatEvaluation: e.target.value }))}
                  placeholder="Écart mesuré ou résultat observé dans les modules..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Leçon Apprise Formalisée *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newLesson.leconApprise}
                  onChange={(e) => setNewLesson((p) => ({ ...p, leconApprise: e.target.value }))}
                  placeholder="Principe d'action à reproduire ou corriger durablement..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Apprentissage Clé</label>
                <input
                  type="text"
                  value={newLesson.apprentissageCle}
                  onChange={(e) => setNewLesson((p) => ({ ...p, apprentissageCle: e.target.value }))}
                  placeholder="Ce que l'expérience démontre..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Recommandation &amp; Responsable
                </label>
                <input
                  type="text"
                  value={newLesson.recommandationAction}
                  onChange={(e) => setNewLesson((p) => ({ ...p, recommandationAction: e.target.value }))}
                  placeholder="Action concrète attendue..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Impact Mesuré / Attendu</label>
                <input
                  type="text"
                  value={newLesson.impactMesure}
                  onChange={(e) => setNewLesson((p) => ({ ...p, impactMesure: e.target.value }))}
                  placeholder="Ex. -15 jours sur le cycle de visa..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={INSTITUTIONAL_BUTTON_STYLES.surfaceOutline}
              >
                Annuler
              </button>
              <button type="submit" className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Enregistrer dans le Volet Sélectionné</span>
              </button>
            </div>
          </form>
        )}

        {/* Double carte comparative stricte : Ministères & État vs Partenaires PTF */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Volet A : État */}
          <div className="rounded-xl border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/35 p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#15803D] dark:text-emerald-300">
                    Volet A · Gouvernance Publique Nationale
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-[#064E3B] dark:text-white">
                    Portefeuille Public : {ministries.length} Ministères, EPA &amp; 8 DREN
                  </h3>
                </div>
              </div>
              <span className="font-mono text-xs font-black text-[#064E3B] dark:text-emerald-200 tabular-nums whitespace-nowrap">
                {stateMetrics.lessonsCount} fiches MEAL
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-right tabular-nums">
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-[#E2E8F0] dark:border-slate-700 text-left">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Budget État Consolidé</div>
                <div className="text-sm sm:text-base font-black text-[#064E3B] dark:text-white tabular-nums">
                  {stateMetrics.budgetTotal} Mds
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-[#E2E8F0] dark:border-slate-700 text-left">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Exécution Moyenne</div>
                <div className="text-sm sm:text-base font-black text-[#15803D] dark:text-emerald-400 tabular-nums">
                  {stateMetrics.avgExec}%
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-[#E2E8F0] dark:border-slate-700 text-left">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Capitalisées / Arbitrages</div>
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {stateMetrics.capitalisees} / <span className="text-rose-700 dark:text-rose-400">{stateMetrics.arbitrages}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Volet B : Partenaires PTF */}
          <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sky-800 text-white flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    Volet B · Coopération &amp; Fonds Mutuel
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    Appui Extérieur : {partners.length} Partenaires PTF / FCSE
                  </h3>
                </div>
              </div>
              <span className="font-mono text-xs font-black text-sky-900 dark:text-sky-200 tabular-nums whitespace-nowrap">
                {partnerMetrics.lessonsCount} fiches MEAL
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-right tabular-nums">
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-[#E2E8F0] dark:border-slate-700 text-left">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Engagé / Décaissé FCSE</div>
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {partnerMetrics.disbursed} / {partnerMetrics.engaged} Mds
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-[#E2E8F0] dark:border-slate-700 text-left">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Taux Décaissement PTF</div>
                <div className="text-sm sm:text-base font-black text-sky-800 dark:text-sky-300 tabular-nums">
                  {partnerMetrics.tauxDecaissement}%
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-[#E2E8F0] dark:border-slate-700 text-left">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Capitalisées / Arbitrages</div>
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {partnerMetrics.capitalisees} / <span className="text-rose-700 dark:text-rose-400">{partnerMetrics.arbitrages}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filtres de séparation & recherche */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'COMPARATIF' as const, label: `Vue Comparée (2 Volets Séparés · ${lessons.length})` },
              { id: 'MINISTERES_ETAT' as const, label: `Volet 1 · Ministères, État & DREN (${stateMetrics.lessonsCount})` },
              { id: 'PARTENAIRES_PTF' as const, label: `Volet 2 · Partenaires PTF / FCSE (${partnerMetrics.lessonsCount})` }
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setVoletFilter(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  voletFilter === btn.id
                    ? 'bg-[#064E3B] dark:bg-[#15803D] text-white border-[#064E3B] dark:border-emerald-500 shadow-2xs'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher leçon, constat, acteur..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as 'ALL' | MealDomain)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Tous Domaines MEAL</option>
              {Object.entries(DOMAIN_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION SÉPARÉE 1 : MINISTÈRES & ÉTAT */}
      {(voletFilter === 'COMPARATIF' || voletFilter === 'MINISTERES_ETAT') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#BBF7D0] dark:border-emerald-800 p-4 sm:p-5 space-y-3 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#15803D] shrink-0" />
              <div>
                <h3 className="text-base font-black text-[#064E3B] dark:text-white">
                  Volet A — Suivi-Évaluation, Apprentissage &amp; Leçons Apprises · Ministères &amp; État
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Données exclusivement rattachées aux 6 ministères sectoriels, EPA, 8 DREN/URSE, communes ANFICT et CGDES.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-black text-[#15803D] dark:text-emerald-300 tabular-nums shrink-0">
              {stateLessonsFiltered.length} fiche(s) affichée(s)
            </span>
          </div>

          {stateLessonsFiltered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Aucune fiche MEAL gouvernementale ne correspond aux filtres sélectionnés.
            </div>
          ) : (
            <div className="space-y-3">{stateLessonsFiltered.map((l) => renderLessonCard(l, false))}</div>
          )}
        </div>
      )}

      {/* SECTION SÉPARÉE 2 : PARTENAIRES TECHNIQUES & FINANCIERS (PTF) */}
      {(voletFilter === 'COMPARATIF' || voletFilter === 'PARTENAIRES_PTF') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-sky-200 dark:border-sky-800 p-4 sm:p-5 space-y-3 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Volet B — Suivi-Évaluation, Apprentissage &amp; Leçons Apprises · Partenaires Techniques &amp; Financiers (PTF)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Données et enseignements exclusifs du Pool des 8 Bailleurs FCSE, tranches conditionnelles, ANO et coopérations bilatérales.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-black text-sky-800 dark:text-sky-300 tabular-nums shrink-0">
              {ptfLessonsFiltered.length} fiche(s) affichée(s)
            </span>
          </div>

          {ptfLessonsFiltered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Aucune fiche MEAL Partenaire PTF ne correspond aux filtres sélectionnés.
            </div>
          ) : (
            <div className="space-y-3">{ptfLessonsFiltered.map((l) => renderLessonCard(l, true))}</div>
          )}
        </div>
      )}
    </div>
  );
};
