// Widget Timeline des Échéances Critiques & Alertes - SIGEA Niger
// Synchronise et affiche chronologiquement les jalons majeurs de l'Agenda Événementiel
// et les alertes d'intervention urgente de la Notification Centrale

import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Bell,
  ArrowRight,
  ExternalLink,
  Filter,
  Sparkles,
  RefreshCw,
  Building2,
  Users,
  DollarSign,
  Radio,
  Vote,
  GraduationCap
} from 'lucide-react';
import { ActiveModuleId } from '../layout/Sidebar';

export type SourceType = 'AGENDA_EVENEMENTIEL' | 'NOTIFICATION_CENTRALE';
export type EcheanceCriticite = 'CRITIQUE' | 'URGENT' | 'IMPORTANT' | 'NOMINAL';

export interface EcheanceTimelineItem {
  id: string;
  source: SourceType;
  titre: string;
  description: string;
  dateEcheance: string;
  heureEcheance?: string;
  joursRestants: number; // 0 = Aujourd'hui, <0 = dépassé, >0 = dans X jours
  criticite: EcheanceCriticite;
  cibleEntite: string;
  region: string;
  targetModuleId: ActiveModuleId;
  targetSubMenuId?: string;
  badgeLabel: string;
}

interface TimelineEcheancesWidgetProps {
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
}

export const TimelineEcheancesWidget: React.FC<TimelineEcheancesWidgetProps> = ({
  onNavigateToModule
}) => {
  const [filterHorizon, setFilterHorizon] = useState<'ALL' | 'URGENT_48H' | 'SEMAINE' | 'MOIS'>('ALL');
  const [filterSource, setFilterSource] = useState<'ALL' | 'AGENDA' | 'NOTIF'>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState('11:04');

  // Données synchronisées de l'Agenda Événementiel et de la Notification Centrale
  const items: EcheanceTimelineItem[] = [
    {
      id: 'ECH-001',
      source: 'NOTIFICATION_CENTRALE',
      titre: 'Alerte Crue Fleuve Niger - Déploiement ETA d’urgence',
      description: 'Tillabéri : Évacuation et réorientation des 420 élèves vers l’Espace Temporaire d’Apprentissage avant 18h00.',
      dateEcheance: 'Aujourd’hui',
      heureEcheance: '18:00',
      joursRestants: 0,
      criticite: 'CRITIQUE',
      cibleEntite: 'Inspection Tillabéri Fluvial',
      region: 'Tillabéri',
      targetModuleId: 'CRISES_URGENCE',
      targetSubMenuId: 'cri_veille',
      badgeLabel: 'Alerte Aléa Naturel'
    },
    {
      id: 'ECH-002',
      source: 'AGENDA_EVENEMENTIEL',
      titre: 'Clôture du Dépouillement des Élections COGES / CGDES',
      description: 'Date limite légale pour la validation des procès-verbaux de renouvellement des bureaux dans les 8 régions.',
      dateEcheance: 'Demain (08 Fév)',
      heureEcheance: '17:00',
      joursRestants: 1,
      criticite: 'URGENT',
      cibleEntite: 'Toutes Écoles & Collèges',
      region: 'Nationale',
      targetModuleId: 'ORGANES_COMMUNAUTE',
      targetSubMenuId: 'cog_ag',
      badgeLabel: 'Démocratie Scolaire'
    },
    {
      id: 'ECH-003',
      source: 'NOTIFICATION_CENTRALE',
      titre: 'Ravitaillement Cantines Scolaires en Rupture (PAM Dakoro)',
      description: 'Livraison d’urgence de 12 tonnes de vivres fortifiés pour 1 800 élèves rationnaires.',
      dateEcheance: '09 Février 2026',
      heureEcheance: '12:00',
      joursRestants: 2,
      criticite: 'CRITIQUE',
      cibleEntite: 'Magasins Décentralisés PAM',
      region: 'Maradi',
      targetModuleId: 'CANTINES_NUTRITION',
      targetSubMenuId: 'can_stocks',
      badgeLabel: 'Nutrition Scolaire'
    },
    {
      id: 'ECH-004',
      source: 'AGENDA_EVENEMENTIEL',
      titre: 'Verrouillage des Listes Nominatives Candidats BEPC 2026',
      description: 'Clôture de la télé-inscription et scellement cryptographique des registres d’examen de la DECO.',
      dateEcheance: '12 Février 2026',
      heureEcheance: '23:59',
      joursRestants: 5,
      criticite: 'IMPORTANT',
      cibleEntite: 'DECO / Directions Régionales',
      region: 'Nationale',
      targetModuleId: 'EXAMENS',
      targetSubMenuId: 'ex_candidats',
      badgeLabel: 'Examens & Concours'
    },
    {
      id: 'ECH-005',
      source: 'AGENDA_EVENEMENTIEL',
      titre: 'Arbitrage Budgétaire Trimestriel LOLF (Programme 021)',
      description: 'Validation en Conseil de Cabinet des mandats d’engagement pour les réquisitions de tables-bancs.',
      dateEcheance: '15 Février 2026',
      heureEcheance: '10:00',
      joursRestants: 8,
      criticite: 'IMPORTANT',
      cibleEntite: 'Cabinet MEN / DRFM',
      region: 'Niamey',
      targetModuleId: 'FINANCES_MATERIEL',
      targetSubMenuId: 'fin_lolf',
      badgeLabel: 'Finances & Budget'
    },
    {
      id: 'ECH-006',
      source: 'AGENDA_EVENEMENTIEL',
      titre: 'Revue Trimestrielle Partenaires Techniques (Banque Mondiale / UNICEF)',
      description: 'Présentation de l’état d’avancement des indicateurs de scolarisation des filles et des classes en dur.',
      dateEcheance: '20 Février 2026',
      heureEcheance: '09:00',
      joursRestants: 13,
      criticite: 'NOMINAL',
      cibleEntite: 'DEP / Cellule Partenariats',
      region: 'Niamey',
      targetModuleId: 'PROJETS_PARTENAIRES',
      targetSubMenuId: 'ptf_projets',
      badgeLabel: 'Partenaires PTF'
    }
  ];

  // Filtrage des éléments
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Filtre source
      if (filterSource === 'AGENDA' && item.source !== 'AGENDA_EVENEMENTIEL') return false;
      if (filterSource === 'NOTIF' && item.source !== 'NOTIFICATION_CENTRALE') return false;

      // Filtre horizon
      if (filterHorizon === 'URGENT_48H' && item.joursRestants > 2) return false;
      if (filterHorizon === 'SEMAINE' && item.joursRestants > 7) return false;
      if (filterHorizon === 'MOIS' && item.joursRestants > 30) return false;

      return true;
    });
  }, [items, filterSource, filterHorizon]);

  const handleManualSync = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastSyncTime(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
      setIsRefreshing(false);
    }, 500);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      {/* En-tête de la Timeline */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-slate-50 to-amber-50/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                Timeline des Échéances Critiques & Alertes Ministérielles
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span>
                Synchro Live
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Agrégation continue de l'Agenda Événementiel et des alertes de priorité haute (Notification Centrale)
            </p>
          </div>
        </div>

        {/* Contrôles et synchronisation */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleManualSync}
            disabled={isRefreshing}
            className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
            title="Forcer la synchronisation avec l'Agenda et les Notifications"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-600' : ''}`} />
            <span className="font-mono text-[11px]">{lastSyncTime}</span>
          </button>
        </div>
      </div>

      {/* Barre de filtres de la timeline */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        {/* Filtres par horizon */}
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-slate-400 font-medium mr-1 text-[11px]">Horizon :</span>
          <button
            onClick={() => setFilterHorizon('ALL')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
              filterHorizon === 'ALL'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            Toutes ({items.length})
          </button>
          <button
            onClick={() => setFilterHorizon('URGENT_48H')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
              filterHorizon === 'URGENT_48H'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertOctagon className="w-3 h-3 text-rose-300" />
            <span>&lt; 48 Heures</span>
          </button>
          <button
            onClick={() => setFilterHorizon('SEMAINE')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
              filterHorizon === 'SEMAINE'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            7 Jours
          </button>
          <button
            onClick={() => setFilterHorizon('MOIS')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
              filterHorizon === 'MOIS'
                ? 'bg-slate-700 text-white shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            Ce Mois
          </button>
        </div>

        {/* Filtres par source */}
        <div className="flex items-center gap-1.5 text-[11px]">
          <span className="text-slate-400 font-medium">Source :</span>
          <button
            onClick={() => setFilterSource('ALL')}
            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
              filterSource === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Toutes
          </button>
          <button
            onClick={() => setFilterSource('AGENDA')}
            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer flex items-center gap-1 ${
              filterSource === 'AGENDA' ? 'bg-blue-700 text-white' : 'text-blue-700 hover:bg-blue-50'
            }`}
          >
            <Calendar className="w-3 h-3" />
            Agenda
          </button>
          <button
            onClick={() => setFilterSource('NOTIF')}
            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer flex items-center gap-1 ${
              filterSource === 'NOTIF' ? 'bg-rose-700 text-white' : 'text-rose-700 hover:bg-rose-50'
            }`}
          >
            <Bell className="w-3 h-3" />
            Alertes CAAN
          </button>
        </div>
      </div>

      {/* Ligne Temporelle (Timeline Track) */}
      <div className="p-4 sm:p-6">
        <div className="relative pl-6 sm:pl-8 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 space-y-6">
          {filteredItems.map((item, idx) => (
            <div key={item.id} className="relative group">
              {/* Point jalon sur la ligne */}
              <div
                className={`absolute -left-6 sm:-left-8 top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all bg-white ${
                  item.criticite === 'CRITIQUE'
                    ? 'border-rose-500 text-rose-600 ring-4 ring-rose-100'
                    : item.criticite === 'URGENT'
                    ? 'border-amber-500 text-amber-600 ring-4 ring-amber-100'
                    : item.criticite === 'IMPORTANT'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-slate-400 text-slate-500'
                }`}
              >
                {item.source === 'NOTIFICATION_CENTRALE' ? (
                  <Bell className="w-3 h-3" />
                ) : (
                  <Calendar className="w-3 h-3" />
                )}
              </div>

              {/* Carte de l'échéance */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-amber-400 hover:shadow-xs transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          item.criticite === 'CRITIQUE'
                            ? 'bg-rose-100 text-rose-800'
                            : item.criticite === 'URGENT'
                            ? 'bg-amber-100 text-amber-800'
                            : item.criticite === 'IMPORTANT'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.criticite}
                      </span>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {item.badgeLabel}
                      </span>

                      <span className="text-[10px] text-slate-500">
                        {item.cibleEntite} ({item.region})
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                      {item.titre}
                    </h4>

                    <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                      {item.description}
                    </p>
                  </div>

                  {/* Horodatage & Décompte */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 shrink-0 pt-2 sm:pt-0">
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-slate-900 flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{item.dateEcheance}</span>
                      </div>
                      {item.heureEcheance && (
                        <div className="text-[10px] font-mono text-slate-500">
                          Heure limite : {item.heureEcheance}
                        </div>
                      )}
                    </div>

                    <span
                      className={`text-[11px] font-black px-2 py-0.5 rounded-md mt-1 ${
                        item.joursRestants === 0
                          ? 'bg-rose-600 text-white animate-pulse'
                          : item.joursRestants <= 2
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.joursRestants === 0
                        ? 'AUJOURD’HUI'
                        : item.joursRestants === 1
                        ? 'DEMAIN (J-1)'
                        : `J-${item.joursRestants}`}
                    </span>

                    {onNavigateToModule && (
                      <button
                        onClick={() => onNavigateToModule(item.targetModuleId, item.targetSubMenuId)}
                        className="mt-2 text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Traiter</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
