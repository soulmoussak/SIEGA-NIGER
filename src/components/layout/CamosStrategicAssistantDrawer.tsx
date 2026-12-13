import React, { useState, useMemo } from 'react';
import {
  X,
  Crown,
  Sparkles,
  Copy,
  Check,
  ArrowUpRight,
  AlertTriangle,
  ShieldCheck,
  BarChart3,
  MessageSquare,
  Wrench,
  BookOpen
} from 'lucide-react';
import { ActiveModuleId, getNavSections } from './Sidebar';
import { TRANSLATIONS } from '../../data/translations';
import type { SIGEAUser } from '../../types/sigea';
import {
  CamosRoleProfile,
  getPoleForModule,
  TOTAL_SIGEA_MODULES_COUNT
} from '../../data/camosProfiles';
import { buildModuleHierarchy } from '../../data/moduleHierarchyRegistry';
import { CamosPrimatureService } from '../../services/camosPrimatureService';
import { CamosGovernanceEnrichmentService } from '../../services/camosGovernanceEnrichmentService';
import type { ContextualToolboxTab } from '../toolbox/ContextualModuleToolboxModal';

interface CamosStrategicAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeModule: ActiveModuleId;
  activeSubModule?: string;
  currentUser: SIGEAUser;
  activeProfile?: CamosRoleProfile | null;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  onOpenToolbox?: (tab?: ContextualToolboxTab) => void;
}

type BriefingTopic = 'CONTEXT_MODULE' | 'FCSE_BAILLEURS' | 'DREN_TERRITOIRES' | 'VISAS_ARBITRAGES';

export const CamosStrategicAssistantDrawer: React.FC<CamosStrategicAssistantDrawerProps> = ({
  isOpen,
  onClose,
  activeModule,
  activeSubModule,
  currentUser,
  activeProfile,
  onNavigateToModule,
  onOpenToolbox
}) => {
  const [topic, setTopic] = useState<BriefingTopic>('CONTEXT_MODULE');
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => CamosPrimatureService.getExecutiveSummary(), []);
  const actors = useMemo(() => CamosGovernanceEnrichmentService.getAllActorPerformances(), []);
  const activePole = useMemo(() => getPoleForModule(activeModule), [activeModule]);
  const moduleHierarchy = useMemo(() => {
    const navItem = getNavSections(TRANSLATIONS.fr)
      .flatMap((s) => s.items)
      .find((item) => item.id === activeModule);
    return navItem ? buildModuleHierarchy(navItem) : null;
  }, [activeModule]);

  const vigilanceActors = useMemo(
    () => actors.filter((a) => a.statutPerformance !== 'PERFORMANT').slice(0, 3),
    [actors]
  );

  const briefingContent = useMemo(() => {
    const modName = moduleHierarchy?.item.label || activeModule.replace(/_/g, ' ');
    const subLabel = activeSubModule ? ` (${activeSubModule.replace(/_/g, ' ')})` : '';

    if (topic === 'FCSE_BAILLEURS') {
      return {
        title: 'Synthèse Fiduciaire FCSE & 8 Partenaires PTF',
        highlights: [
          `Décaissements consolidés : ${summary.totalDecaisseFcseMds} Mds sur ${summary.totalEngagementFcseMds} Mds FCFA engagés (${summary.tauxDecaissementFcsePct}%).`,
          `Conditionnalité d'absorption DREN dépassée (${summary.tauxAbsorptionMoyenPct}% vs seuil de tranche 75%).`,
          `Dépenses inéligibles en cours d'apurement : ${(summary.totalIneligiblesFcfa / 1000000).toFixed(1)} M FCFA sous contrôle Trésor/BCEAO.`
        ],
        recommendation:
          'Soumettre le justificatif consolidé de tranche aux PTF chefs de file (AFD, BM, PME/GPE) et activer la revue ANO SIGMAP.'
      };
    }

    if (topic === 'DREN_TERRITOIRES') {
      return {
        title: 'Territoires, 8 DREN, Communes ANFICT & Zones ESU',
        highlights: [
          `Part budgétaire déconcentrée : ${summary.partDecentraliseePct}% orientée vers les 8 DREN, 67 DDEN et 266 communes ANFICT.`,
          `Suivi d'urgence ESU : ${summary.elevesPdiRefugies.toLocaleString('fr-FR')} élèves PDI et réfugiés maintenus en scolarisation.`,
          `Maillage communautaire : 18 710 CGDES/COGES actifs sur le terrain avec fiches d'exécution locales.`
        ],
        recommendation:
          'Prioriser les livraisons de kits ESU et la réception des salles de classe 63 m² dans les communes à forte pression démographique.'
      };
    }

    if (topic === 'VISAS_ARBITRAGES') {
      return {
        title: 'Chaîne des Visas eGov & Arbitrages Primature',
        highlights: [
          `${summary.pendingApprovalsCount} dossiers critiques en attente de visa ou d'arbitrage dans le circuit CAMOS / SIGMAP / Trésor.`,
          `Fiabilité des données SIGEA certifiée : IQSE ${summary.iqseGlobal}% et Indice IFD ${summary.ifdGlobal}%.`,
          `6 ministères sectoriels PSEF alignés (MEN, EFTP, MESRI/T, MJCAS, MFPTE, MFIN) sur ${summary.budgetTotalSecteurMds} Mds FCFA.`
        ],
        recommendation:
          'Traiter les visas prioritaires dans le sous-module SIGMAP & Visas eGov puis notifier les directions initiatrices.'
      };
    }

    return {
      title: `Briefing Stratégique — ${modName}${subLabel}`,
      highlights: [
        `Pôle actif : ${activePole.order}. ${activePole.label} (${activePole.moduleIds.length} modules interconnectés).`,
        `Profil actif : ${activeProfile?.shortTitle || currentUser.roleLibelle} — Base réglementaire : ${moduleHierarchy?.toolboxSpec.category || 'Gouvernance MEN / CCT V5.0'}.`,
        `Consolidation nationale : ${summary.tauxDecaissementFcsePct}% décaissement FCSE · ${summary.tauxAbsorptionMoyenPct}% absorption DREN · ${vigilanceActors.length} entité(s) en vigilance prioritaire.`
      ],
      recommendation:
        moduleHierarchy?.toolboxSpec.quickTools[0]?.label
          ? `Action recommandée : exploiter « ${moduleHierarchy.toolboxSpec.quickTools[0].label} » et croiser avec l'Observatoire 3D CAMOS.`
          : 'Action recommandée : vérifier la complétude des indicateurs du module avant transmission vers le rapport hebdomadaire CAMOS.'
    };
  }, [topic, activeModule, activeSubModule, activePole, activeProfile, currentUser, moduleHierarchy, summary, vigilanceActors.length]);

  if (!isOpen) return null;

  const handleCopyBrief = async () => {
    const text = [
      `NOTE STRATÉGIQUE CAMOS — PRIMATURE DU NIGER`,
      `Module : ${moduleHierarchy?.item.label || activeModule} | Pôle ${activePole.order} (${activePole.label})`,
      `Profil : ${activeProfile?.shortTitle || currentUser.roleLibelle}`,
      ``,
      briefingContent.title,
      ...briefingContent.highlights.map((h) => `• ${h}`),
      ``,
      briefingContent.recommendation
    ].join('\n');

    try {
      await navigator.clipboard?.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Assistant IA CAMOS — Synthèse stratégique"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-[#E2E8F0] dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête Drawer Primature */}
        <div className="px-4 py-3.5 bg-[#064E3B] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-emerald-200">
              <Crown className="w-3.5 h-3.5 text-emerald-300" />
              <span>Primature · Aide à la Décision CAMOS</span>
            </div>
            <h2 className="text-base font-extrabold flex items-center gap-2 text-white">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>Assistant IA CAMOS</span>
            </h2>
            <p className="text-[11px] text-emerald-100/90 truncate">
              Pôle {activePole.order} · {activePole.shortLabel} · {TOTAL_SIGEA_MODULES_COUNT} modules indexés
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="Fermer l'assistant"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sélecteur de Thématique de Synthèse */}
        <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 flex flex-wrap gap-1.5 shrink-0">
          {(
            [
              { id: 'CONTEXT_MODULE', label: 'Module Actif' },
              { id: 'FCSE_BAILLEURS', label: 'FCSE & 8 PTF' },
              { id: 'DREN_TERRITOIRES', label: '8 DREN & Villages' },
              { id: 'VISAS_ARBITRAGES', label: 'Visas & Arbitrages' }
            ] as { id: BriefingTopic; label: string }[]
          ).map((btn) => {
            const active = topic === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTopic(btn.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#15803D] text-white shadow-2xs'
                    : 'bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 text-[#064E3B] dark:text-slate-200 hover:bg-[#ECFDF5]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Corps scrollable */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {/* Bandeau 3 Ratios Souverains */}
          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Décaissement</div>
              <div className="text-base font-black text-[#15803D] dark:text-emerald-400">
                {summary.tauxDecaissementFcsePct}%
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Absorption</div>
              <div className="text-base font-black text-[#064E3B] dark:text-white">
                {summary.tauxAbsorptionMoyenPct}%
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Fiabilité IQSE</div>
              <div className="text-base font-black text-[#16A34A] dark:text-emerald-300">
                {summary.iqseGlobal}%
              </div>
            </div>
          </div>

          {/* Note Stratégique Contextuelle */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-[#064E3B] dark:text-white uppercase tracking-wide">
                {briefingContent.title}
              </h3>
              <button
                type="button"
                onClick={handleCopyBrief}
                className="px-2 py-1 rounded-md bg-[#F8FAFC] dark:bg-slate-700 border border-[#E2E8F0] dark:border-slate-600 text-[10.5px] font-bold text-[#064E3B] dark:text-white flex items-center gap-1 cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3 h-3 text-[#15803D]" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {briefingContent.highlights.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="p-2.5 rounded-lg bg-[#ECFDF5] dark:bg-slate-900 border border-[#16A34A]/30 text-xs text-[#064E3B] dark:text-emerald-200 font-semibold leading-snug">
              {briefingContent.recommendation}
            </div>
          </div>

          {/* Acteurs en Vigilance Prioritaire */}
          <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#064E3B] dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C]" />
                <span>Points de Vigilance Acteurs ({vigilanceActors.length})</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onNavigateToModule('CAMOS_PRIMATURE', 'camos_acteurs_defis');
                  onClose();
                }}
                className="text-[11px] font-bold text-[#15803D] dark:text-emerald-300 hover:underline cursor-pointer"
              >
                Voir tout
              </button>
            </div>
            <div className="space-y-1.5">
              {vigilanceActors.map((act) => (
                <div
                  key={act.id}
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#064E3B] dark:text-white truncate">{act.sigle}</span>
                    <span className="font-mono text-[10.5px] font-bold text-[#B91C1C] tabular-nums shrink-0">
                      Perf. {act.scorePerformanceGlobal}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                    {act.defisMajeurs[0]?.titre || act.niveauTerritorial}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Passerelles d'Action Immédiate */}
          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Actions &amp; Outils Rapides
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onNavigateToModule('CAMOS_PRIMATURE', 'camos_cockpit_3d');
                  onClose();
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#064E3B] hover:bg-[#065F46] text-white text-xs font-bold flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Ouvrir le Cockpit 3D CAMOS</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigateToModule('CAMOS_PRIMATURE', 'camos_dialogue_acteurs');
                  onClose();
                }}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#064E3B] text-[#064E3B] dark:text-white text-xs font-bold flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Interpeller / Échanger avec un Acteur</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              {onOpenToolbox && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenToolbox('MODULE_TOOLS');
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#064E3B] text-[#064E3B] dark:text-white text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Wrench className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Ouvrir les Outils du Module Actif</span>
                  </span>
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
