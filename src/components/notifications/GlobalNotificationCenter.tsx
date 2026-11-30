// Centre Global de Notifications Unifiées (GlobalNotificationCenter) - SIGEA Niger
// Affiche en temps réel dans un flux unifié :
// 1. Approbations en attente (visas hiérarchiques, nominations, mandats LOLF, chantiers DIES)
// 2. Mises à jour pédagogiques urgentes (alertes décrochage, directives DGE, cantines, CAPED)
// 3. Notices de maintenance système (maintenance DSI, unicité MDM, intégrité WORM)
// Conforme au Décret 2021-349 et à l'Arrêté 0117/MEN

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  Filter,
  Search,
  ExternalLink,
  Check,
  X,
  Volume2,
  VolumeX,
  ShieldCheck,
  Maximize2,
  Minimize2,
  FileCheck2,
  BookOpen,
  Cpu,
  Sparkles,
  ArrowRight,
  Send,
  Building,
  GraduationCap,
  Scale,
  RefreshCw,
  Sliders,
  DollarSign,
  UserCheck,
  ShieldAlert
} from 'lucide-react';
import { GlobalAlertItem, GlobalNotificationCategory, SIGEAUser, SIRole } from '../../types/sigea';
import { GlobalNotificationService } from '../../services/globalNotificationService';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ActiveModuleId } from '../layout/Sidebar';
import {
  UserNotificationPreferencesService,
  UserNotificationFilterPreferences
} from '../../services/userNotificationPreferencesService';

interface GlobalNotificationCenterProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  // Option pour afficher en mode barre d'icône d'en-tête ou console autonome
  mode?: 'HEADER_TRIGGER' | 'STANDALONE_FEED';
}

export const GlobalNotificationCenter: React.FC<GlobalNotificationCenterProps> = ({
  currentUser,
  onNavigateToModule,
  mode = 'HEADER_TRIGGER'
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // État d'ouverture
  const [isOpen, setIsOpen] = useState(mode === 'STANDALONE_FEED');
  const [isExpandedModal, setIsExpandedModal] = useState(false);

  // Données et filtres
  const [alerts, setAlerts] = useState<GlobalAlertItem[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | GlobalNotificationCategory | 'UNREAD'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifPrefs, setNotifPrefs] = useState<UserNotificationFilterPreferences>(() =>
    UserNotificationPreferencesService.getPreferences(currentUser.id)
  );
  const [bypassUserPrefs, setBypassUserPrefs] = useState(false);

  // État de modal pour motif de rejet
  const [rejectingAlert, setRejectingAlert] = useState<GlobalAlertItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Toast temporaire pour action réussie
  const [actionToast, setActionToast] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Audio Chime pour nouvelles notifications
  const playAlertChime = (severity: string) => {
    if (!soundEnabled) return;
    if (notifPrefs.quietModeNonCritical && severity !== 'CRITIQUE') return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      const freq = severity === 'CRITIQUE' ? 880 : severity === 'HAUTE' ? 659.25 : 523.25;
      osc.type = severity === 'CRITIQUE' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, audioCtx.currentTime + 0.18);
      
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      // AudioContext restreint par le navigateur
    }
  };

  // Chargement et abonnement en temps réel
  const reloadAlerts = () => {
    const list = GlobalNotificationService.getAlertsForUser(currentUser);
    setAlerts([...list]);
  };

  useEffect(() => {
    reloadAlerts();
    setNotifPrefs(UserNotificationPreferencesService.getPreferences(currentUser.id));
    const unsubscribe = GlobalNotificationService.subscribe((_updatedList, _unread) => {
      reloadAlerts();
    });
    const unsubPrefs = UserNotificationPreferencesService.subscribe(() => {
      setNotifPrefs(UserNotificationPreferencesService.getPreferences(currentUser.id));
    });
    return () => {
      unsubscribe();
      unsubPrefs();
    };
  }, [currentUser.id, currentUser.role, currentUser.region]);

  // Clic en dehors pour fermer le popover
  useEffect(() => {
    if (mode === 'STANDALONE_FEED') return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current && 
        !containerRef.current.contains(event.target as Node) &&
        !isExpandedModal
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, isExpandedModal, mode]);

  const alertsMatchingPrefs = useMemo(() => {
    if (bypassUserPrefs) return alerts;
    return alerts.filter(a => UserNotificationPreferencesService.matchesGlobalAlert(a, notifPrefs));
  }, [alerts, notifPrefs, bypassUserPrefs]);

  // Compteurs statistiques pour les badges (réduits automatiquement selon les préférences anti-surcharge)
  const stats = useMemo(() => {
    const total = alertsMatchingPrefs.length;
    const unread = alertsMatchingPrefs.filter(a => !a.isRead).length;
    const pendingApprovals = alertsMatchingPrefs.filter(a => a.category === 'PENDING_APPROVAL' && a.approvalDetails?.status === 'EN_ATTENTE').length;
    const urgentPedagogical = alertsMatchingPrefs.filter(a => a.category === 'PEDAGOGICAL_UPDATE' && (a.severity === 'CRITIQUE' || a.severity === 'HAUTE')).length;
    const systemMaintenance = alertsMatchingPrefs.filter(a => a.category === 'SYSTEM_MAINTENANCE').length;
    const filteredOutCount = Math.max(0, alerts.length - alertsMatchingPrefs.length);
    return { total, unread, pendingApprovals, urgentPedagogical, systemMaintenance, filteredOutCount };
  }, [alertsMatchingPrefs, alerts.length]);

  // Filtrage du flux unifié
  const filteredAlerts = useMemo(() => {
    return alertsMatchingPrefs.filter(alert => {
      // Filtre catégorie
      if (activeTab === 'UNREAD') {
        if (alert.isRead) return false;
      } else if (activeTab !== 'ALL') {
        if (alert.category !== activeTab) return false;
      }

      // Filtre sévérité
      if (selectedSeverity !== 'ALL') {
        if (alert.severity !== selectedSeverity) return false;
      }

      // Filtre recherche textuelle
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = alert.title.toLowerCase().includes(query);
        const matchMessage = alert.message.toLowerCase().includes(query);
        const matchRef = alert.referenceDoc?.toLowerCase().includes(query) || false;
        const matchRequester = alert.approvalDetails?.requesterName.toLowerCase().includes(query) || false;
        const matchBeneficiary = alert.approvalDetails?.beneficiary?.toLowerCase().includes(query) || false;
        if (!matchTitle && !matchMessage && !matchRef && !matchRequester && !matchBeneficiary) {
          return false;
        }
      }

      return true;
    });
  }, [alertsMatchingPrefs, activeTab, selectedSeverity, searchQuery]);

  // Actions métier
  const handleMarkAsRead = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    GlobalNotificationService.markAsRead(id);
    reloadAlerts();
  };

  const handleMarkAllRead = () => {
    GlobalNotificationService.markAllAsRead(currentUser);
    reloadAlerts();
    showToast('Toutes les notifications ont été marquées comme lues.');
  };

  const handleApproveInline = (alert: GlobalAlertItem, e: React.MouseEvent) => {
    e.stopPropagation();
    GlobalNotificationService.approveDossier(alert.id, currentUser);
    reloadAlerts();
    playAlertChime('NORMALE');
    showToast(`Dossier ${alert.approvalDetails?.dossierId || alert.id} approuvé avec succès et scellé dans le registre WORM.`);
  };

  const handleOpenRejectModal = (alert: GlobalAlertItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setRejectingAlert(alert);
    setRejectionReason('');
  };

  const handleConfirmRejection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingAlert || !rejectionReason.trim()) return;

    GlobalNotificationService.rejectDossier(rejectingAlert.id, currentUser, rejectionReason.trim());
    reloadAlerts();
    setRejectingAlert(null);
    setRejectionReason('');
    showToast(`Dossier retourné avec motif de rejet scellé.`);
  };

  const handleAcknowledge = (alert: GlobalAlertItem, e: React.MouseEvent) => {
    e.stopPropagation();
    GlobalNotificationService.acknowledgeAlert(alert.id, `${currentUser.prenom} ${currentUser.nom}`);
    reloadAlerts();
    showToast(`Accusé de réception formel enregistré.`);
  };

  const handleNavigate = (alert: GlobalAlertItem) => {
    GlobalNotificationService.markAsRead(alert.id);
    reloadAlerts();
    if (onNavigateToModule && alert.targetModule) {
      onNavigateToModule(alert.targetModule as ActiveModuleId, alert.targetSubModule);
      if (mode === 'HEADER_TRIGGER') {
        setIsOpen(false);
        setIsExpandedModal(false);
      }
    }
  };

  const handleSimulateEvent = (category: GlobalNotificationCategory) => {
    const created = GlobalNotificationService.triggerSimulatedLiveEvent(category, currentUser);
    reloadAlerts();
    playAlertChime(created.severity);
    showToast(`Nouvel événement en temps réel simulé : ${created.title}`);
  };

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => {
      setActionToast(null);
    }, 3800);
  };

  // Formatage relatif du temps
  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'À l’instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours} h`;
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  // Rendu du Badge de Sévérité
  const renderSeverityBadge = (severity: GlobalAlertItem['severity']) => {
    switch (severity) {
      case 'CRITIQUE':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            Critique
          </span>
        );
      case 'HAUTE':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
            Urgent
          </span>
        );
      case 'NORMALE':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            Normal
          </span>
        );
      case 'INFO':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
            Info
          </span>
        );
    }
  };

  // Rendu de l'icône de catégorie
  const renderCategoryIcon = (category: GlobalNotificationCategory) => {
    switch (category) {
      case 'PENDING_APPROVAL':
        return <FileCheck2 className="w-4 h-4 text-amber-600 shrink-0" />;
      case 'PEDAGOGICAL_UPDATE':
        return <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'SYSTEM_MAINTENANCE':
        return <Cpu className="w-4 h-4 text-indigo-600 shrink-0" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600 shrink-0" />;
    }
  };

  // Contenu principal du Flux Unifié
  const renderFeedContent = (isModal: boolean) => (
    <div className="flex flex-col h-full overflow-hidden text-xs font-sans">
      {UserNotificationPreferencesService.isActiveFiltering(notifPrefs) && (
        <div className="px-3 sm:px-4 py-2 bg-emerald-50 border-b border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
          <span className="font-semibold flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              Filtrage personnel actif ({bypassUserPrefs ? 'vue complète temporaire' : `${stats.filteredOutCount} masquée(s) pour limiter la surcharge`})
            </span>
          </span>
          <button
            type="button"
            onClick={() => setBypassUserPrefs(v => !v)}
            className="font-bold text-emerald-800 hover:underline cursor-pointer whitespace-nowrap"
          >
            {bypassUserPrefs ? 'Réappliquer mes préférences' : 'Tout afficher temporairement'}
          </button>
        </div>
      )}

      {/* 1. Barre d'outils et sélecteur de filtres */}
      <div className="p-3 sm:p-4 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          {/* Recherche */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher dans le flux (dossier, référence, titre)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Filtre de Sévérité */}
          <select
            value={selectedSeverity}
            onChange={e => setSelectedSeverity(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
          >
            <option value="ALL">Toutes sévérités</option>
            <option value="CRITIQUE">Critique</option>
            <option value="HAUTE">Urgent</option>
            <option value="NORMALE">Normal</option>
            <option value="INFO">Information</option>
          </select>
        </div>

        {/* Onglets des 3 Catégories Unifiées + Tout */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ALL'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span>Tous les flux</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
              activeTab === 'ALL' ? 'bg-amber-900 text-amber-100' : 'bg-slate-200 text-slate-700'
            }`}>
              {stats.total}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('PENDING_APPROVAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'PENDING_APPROVAL'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5 text-amber-500" />
            <span>Approbations en attente</span>
            {stats.pendingApprovals > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-amber-500 text-white animate-pulse">
                {stats.pendingApprovals}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('PEDAGOGICAL_UPDATE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'PEDAGOGICAL_UPDATE'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span>Mises à jour Pédagogiques</span>
            {stats.urgentPedagogical > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-rose-600 text-white">
                {stats.urgentPedagogical}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('SYSTEM_MAINTENANCE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'SYSTEM_MAINTENANCE'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-indigo-600" />
            <span>Maintenance & Système</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
              activeTab === 'SYSTEM_MAINTENANCE' ? 'bg-amber-900 text-amber-100' : 'bg-slate-200 text-slate-700'
            }`}>
              {stats.systemMaintenance}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('UNREAD')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'UNREAD'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span>Non lues</span>
            {stats.unread > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-amber-600 text-white">
                {stats.unread}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 2. Liste des Cartes d'Alertes (Unified Feed) */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 divide-y divide-slate-100">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p className="font-bold text-sm text-slate-800">Aucune alerte à signaler</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Tous vos dossiers sont à jour et le système opère à plein régime républicain.
            </p>
          </div>
        ) : (
          filteredAlerts.map(alert => (
            <div
              key={alert.id}
              onClick={() => handleMarkAsRead(alert.id)}
              className={`pt-3 first:pt-0 transition-all rounded-xl p-3 sm:p-3.5 border cursor-pointer hover:border-amber-400 ${
                !alert.isRead 
                  ? 'bg-amber-50/50 border-amber-200 shadow-2xs' 
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              {/* En-tête de la carte */}
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  {renderCategoryIcon(alert.category)}
                  <span className="font-bold text-[11px] text-slate-700 tracking-wider uppercase">
                    {alert.category === 'PENDING_APPROVAL' && 'Approbation Requise'}
                    {alert.category === 'PEDAGOGICAL_UPDATE' && 'Mise à Jour Pédagogique'}
                    {alert.category === 'SYSTEM_MAINTENANCE' && 'Notice Système DSI'}
                  </span>
                  {renderSeverityBadge(alert.severity)}
                  {alert.targetRegion && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                      {alert.targetRegion}
                    </span>
                  )}
                  {!alert.isRead && (
                    <span className="w-2 h-2 rounded-full bg-amber-600" title="Alerte non lue"></span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 shrink-0 font-medium">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(alert.createdAt)}</span>
                </div>
              </div>

              {/* Titre & Message */}
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug mb-1">
                {alert.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-2">
                {alert.message}
              </p>

              {/* Détails spécifiques selon la catégorie */}
              {alert.category === 'PENDING_APPROVAL' && alert.approvalDetails && (
                <div className="p-2.5 bg-amber-100/60 rounded-lg border border-amber-200 mb-2.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 font-medium">Demandeur : </span>
                      <strong className="text-slate-800">{alert.approvalDetails.requesterName}</strong>
                      <span className="text-slate-500"> ({alert.approvalDetails.requesterRole})</span>
                    </div>
                    {alert.approvalDetails.amountFCFA && (
                      <div className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {alert.approvalDetails.amountFCFA.toLocaleString('fr-FR')} FCFA
                      </div>
                    )}
                  </div>

                  {alert.approvalDetails.beneficiary && (
                    <div className="text-[11px] text-slate-600">
                      <span className="text-slate-500 font-medium">Bénéficiaire : </span>
                      <strong>{alert.approvalDetails.beneficiary}</strong>
                    </div>
                  )}

                  {alert.approvalDetails.status === 'APPROUVE' && (
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[11px] pt-1 border-t border-amber-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Dossier approuvé par {alert.approvalDetails.validatorName}</span>
                    </div>
                  )}

                  {alert.approvalDetails.status === 'REJETE' && (
                    <div className="text-rose-800 text-[11px] pt-1 border-t border-amber-200">
                      <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Dossier rejeté : {alert.approvalDetails.rejectionReason}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {alert.category === 'PEDAGOGICAL_UPDATE' && alert.pedagogicalDetails && (
                <div className="p-2.5 bg-emerald-50/70 rounded-lg border border-emerald-200 mb-2.5 space-y-1 text-[11px]">
                  {alert.pedagogicalDetails.levelOrCycle && (
                    <div>
                      <span className="text-slate-500">Cycle concerné : </span>
                      <strong className="text-emerald-900">{alert.pedagogicalDetails.levelOrCycle}</strong>
                    </div>
                  )}
                  {alert.pedagogicalDetails.impactedStudentsCount && (
                    <div>
                      <span className="text-slate-500">Apprenants impactés : </span>
                      <strong className="text-rose-700">{alert.pedagogicalDetails.impactedStudentsCount} élèves</strong>
                    </div>
                  )}
                  {alert.pedagogicalDetails.actionRequired && (
                    <div className="text-emerald-900">
                      <span className="font-bold">Consigne : </span>
                      <span>{alert.pedagogicalDetails.actionRequired}</span>
                    </div>
                  )}
                </div>
              )}

              {alert.category === 'SYSTEM_MAINTENANCE' && alert.maintenanceDetails && (
                <div className="p-2.5 bg-indigo-50/70 rounded-lg border border-indigo-200 mb-2.5 space-y-1 text-[11px]">
                  {alert.maintenanceDetails.maintenanceWindow && (
                    <div>
                      <span className="text-slate-500">Créneau d'intervention : </span>
                      <strong className="text-indigo-900">{alert.maintenanceDetails.maintenanceWindow}</strong>
                    </div>
                  )}
                  <div className="flex items-center gap-2 pt-0.5">
                    {alert.maintenanceDetails.offlineModeAvailable && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        Mode Hors-Ligne Actif
                      </span>
                    )}
                    {alert.maintenanceDetails.wormIntegrityChecked && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px] flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-indigo-600" />
                        Scellé SHA-256 Vérifié
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Référence légale / documentaire */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 mb-2.5">
                {alert.referenceDoc && (
                  <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                    Réf : {alert.referenceDoc}
                  </span>
                )}
                {alert.legalBase && (
                  <span className="italic truncate max-w-xs">
                    {alert.legalBase}
                  </span>
                )}
              </div>

              {/* Barre d'Actions Rapides */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  {/* Action 1 : Approbation directe pour dossiers en attente */}
                  {alert.category === 'PENDING_APPROVAL' && alert.approvalDetails?.status === 'EN_ATTENTE' && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => handleApproveInline(alert, e)}
                        className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-md text-[11px] font-bold shadow-2xs flex items-center gap-1 transition-colors cursor-pointer"
                        title="Valider immédiatement ce dossier avec scellé d'audit WORM"
                      >
                        <Check className="w-3 h-3" />
                        Approuver
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleOpenRejectModal(alert, e)}
                        className="px-2 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 rounded-md text-[11px] font-bold transition-colors cursor-pointer"
                        title="Rejeter avec motif obligatoire"
                      >
                        <X className="w-3 h-3" />
                        Rejeter
                      </button>
                    </>
                  )}

                  {/* Action 2 : Accusé de réception formel */}
                  {!alert.isAcknowledged && (
                    <button
                      type="button"
                      onClick={(e) => handleAcknowledge(alert, e)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-medium transition-colors cursor-pointer"
                      title="Accuser réception formelle de cette alerte"
                    >
                      Prendre acte
                    </button>
                  )}

                  {alert.isAcknowledged && (
                    <span className="text-[10px] text-emerald-700 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Pris en compte
                    </span>
                  )}
                </div>

                {/* Action 3 : Navigation vers le module concerné */}
                <button
                  type="button"
                  onClick={() => handleNavigate(alert)}
                  className="px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>Consulter dans le module</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 3. Pied de page avec Simulateur d'Événements Live & Actions globales */}
      <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Simulateur d'événements pour tests temps réel */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-600" />
            Simulateur Live :
          </span>
          <button
            type="button"
            onClick={() => handleSimulateEvent('PENDING_APPROVAL')}
            className="px-2 py-1 bg-white hover:bg-amber-50 border border-slate-300 text-slate-700 rounded text-[10px] font-bold transition-colors cursor-pointer"
            title="Simuler l'arrivée d'une demande d'approbation d'un établissement"
          >
            + Approbation
          </button>
          <button
            type="button"
            onClick={() => handleSimulateEvent('PEDAGOGICAL_UPDATE')}
            className="px-2 py-1 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 rounded text-[10px] font-bold transition-colors cursor-pointer"
            title="Simuler une alerte de décrochage scolaire en milieu rural"
          >
            + Pédagogie
          </button>
          <button
            type="button"
            onClick={() => handleSimulateEvent('SYSTEM_MAINTENANCE')}
            className="px-2 py-1 bg-white hover:bg-indigo-50 border border-slate-300 text-slate-700 rounded text-[10px] font-bold transition-colors cursor-pointer"
            title="Simuler une notice technique DSI"
          >
            + Maintenance
          </button>
        </div>

        <div className="flex items-center gap-2">
          {stats.unread > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer"
            >
              Tout marquer comme lu
            </button>
          )}

          {/* Bouton Agrandir si en mode popover */}
          {!isModal && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsExpandedModal(true);
              }}
              className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded text-[11px] font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
              title="Ouvrir la console en plein écran"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Console Plein Écran</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 0. MODE CONSOLE AUTONOME (STANDALONE_FEED) */}
      {mode === 'STANDALONE_FEED' && (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col h-[740px]">
          <div 
            className="p-4 sm:p-5 text-white flex items-center justify-between shrink-0"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-xs shadow-2xs">
                <Bell className="w-5 h-5 text-amber-200" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-white leading-tight">
                  Centre Global de Notifications Unifiées
                </h3>
                <p className="text-[11px] text-amber-100 font-mono">
                  {stats.unread} non lue(s) · {stats.pendingApprovals} visa(s) en attente · Surveillance temps réel multi-canaux
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{soundEnabled ? 'Sonnerie Active' : 'Muet'}</span>
              </button>
            </div>
          </div>
          {renderFeedContent(true)}
        </div>
      )}

      {/* 1. DÉCLENCHEUR DANS LE HEADER (SI MODE HEADER_TRIGGER) */}
      {mode === 'HEADER_TRIGGER' && (
        <div className="relative" ref={containerRef}>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="relative p-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-hidden border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs"
            title="Centre Global de Notifications (Approbations, Pédagogie, Maintenance)"
            aria-label="Centre de notifications"
          >
            <Bell className="w-4 h-4 text-slate-700 dark:text-slate-200" />
            
            {/* Badge Unifié */}
            {stats.unread > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-black tabular-nums shadow-xs animate-pulse">
                {stats.unread}
              </span>
            )}

            {/* Pastille dorée si approbations en attente */}
            {stats.pendingApprovals > 0 && (
              <span 
                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white dark:border-slate-900"
                title={`${stats.pendingApprovals} approbations en attente`}
              />
            )}
          </button>

          {/* Popover Déroulant Compact */}
          {isOpen && (
            <div 
              className="fixed sm:absolute right-2 sm:right-0 left-2 sm:left-auto mt-2 sm:w-96 md:w-[460px] max-w-[calc(100vw-1rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden flex flex-col text-slate-900 dark:text-slate-100"
              style={{ maxHeight: '80vh' }}
            >
              {/* En-tête du Popover */}
              <div 
                className="p-3 sm:p-4 text-white flex items-center justify-between shrink-0"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center backdrop-blur-xs">
                    <Bell className="w-4 h-4 text-amber-200" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-white leading-tight">
                      Centre Global de Notifications
                    </h3>
                    <p className="text-[10px] text-amber-100 font-mono">
                      Flux unifié en temps réel · {stats.pendingApprovals} visas requis
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-1 text-white/80 hover:text-white rounded hover:bg-white/10"
                    title={soundEnabled ? "Couper le son des alertes" : "Activer le carillon sonore"}
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setIsExpandedModal(true);
                    }}
                    className="p-1 text-white/80 hover:text-white rounded hover:bg-white/10"
                    title="Agrandir en grand écran"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1 text-white/80 hover:text-white rounded hover:bg-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Corps du Feed */}
              {renderFeedContent(false)}
            </div>
          )}
        </div>
      )}

      {/* 2. CONSOLE EXPANSIVE PLEIN ÉCRAN / GRAND MODAL */}
      {isExpandedModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-hidden">
          <div 
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            {/* En-tête Grand Format */}
            <div 
              className="p-4 sm:p-5 text-white flex items-center justify-between shrink-0"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shadow-xs">
                  <Bell className="w-5 h-5 text-amber-200" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold tracking-widest uppercase bg-white/20 px-2 py-0.5 rounded-full text-white">
                      Console Centrale Républicaine
                    </span>
                    <span className="text-xs text-amber-200 font-mono">
                      {stats.unread} non lue(s) · {stats.pendingApprovals} visa(s) en attente
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                    Centre Global de Notifications & Alertes Multi-Canaux
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{soundEnabled ? 'Sonnerie Active' : 'Muet'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpandedModal(false)}
                  className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Corps du Feed en Grand Format */}
            {renderFeedContent(true)}
          </div>
        </div>
      )}

      {/* 3. MODAL DE REJET MOTIVÉ POUR DOSSIER D'APPROBATION */}
      {rejectingAlert && (
        <div className="fixed inset-0 z-60 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-rose-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-300" />
                <h3 className="text-sm font-bold">Motivation Obligatoire du Rejet</h3>
              </div>
              <button
                type="button"
                onClick={() => setRejectingAlert(null)}
                className="text-rose-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmRejection} className="p-4 space-y-3 text-xs">
              <div className="p-2.5 bg-rose-50 rounded-lg border border-rose-200 text-rose-900">
                <p className="font-bold">Dossier : {rejectingAlert.title}</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Conformément au code de procédure administrative républicaine, tout rejet de visa doit être motivé et scellé.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Motif légal ou motif technique du rejet *</label>
                <textarea
                  rows={4}
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  placeholder="Précisez la non-conformité constatée ou les pièces justificatives manquantes..."
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectingAlert(null)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Notifier le Rejet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. TOAST DE CONFIRMATION */}
      {actionToast && (
        <div className="fixed bottom-5 right-5 z-60 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2.5 text-xs animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{actionToast}</span>
        </div>
      )}
    </>
  );
};
