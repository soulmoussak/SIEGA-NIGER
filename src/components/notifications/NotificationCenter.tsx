import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  Clock, 
  GitBranch, 
  Check, 
  CheckCheck, 
  AlertTriangle, 
  Calendar, 
  ExternalLink, 
  Filter, 
  Sparkles, 
  X,
  Volume2,
  VolumeX,
  ShieldAlert
} from 'lucide-react';
import { NotificationItem, SIGEAUser, SIRole } from '../../types/sigea';
import { NotificationService } from '../../services/notificationService';
import { useSahelianTheme } from '../../context/ThemeContext';
import { UserNotificationPreferencesService } from '../../services/userNotificationPreferencesService';

interface NotificationCenterProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: any) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filterType, setFilterType] = useState<'ALL' | 'ECHEANCE' | 'WORKFLOW' | 'UNREAD'>('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [justArrivedToast, setJustArrivedToast] = useState<NotificationItem | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Jouer un bip sonore discret lors de l'arrivée d'une notification (Web Audio API natif)
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      // AudioContext non supporté ou bloqué par le navigateur
    }
  };

  const updateState = () => {
    const prefs = UserNotificationPreferencesService.getPreferences(currentUser.id);
    const list = NotificationService.getNotificationsForRole(currentUser.role).filter(n =>
      UserNotificationPreferencesService.matchesNotificationItem(n, prefs)
    );
    setNotifications(list);
    setUnreadCount(list.filter(n => !n.lu).length);
  };

  useEffect(() => {
    updateState();
    const unsub = NotificationService.subscribe(() => {
      updateState();
    });
    const unsubPrefs = UserNotificationPreferencesService.subscribe(() => {
      updateState();
    });
    return () => {
      unsub();
      unsubPrefs();
    };
  }, [currentUser.id, currentUser.role]);

  // Fermer la popover si on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkAsRead = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    NotificationService.markAsRead(id);
    updateState();
  };

  const handleMarkAllRead = () => {
    NotificationService.markAllAsRead(currentUser.role);
    updateState();
  };

  const handleSimulateNewNotification = () => {
    const created = NotificationService.triggerSampleRealtimeEvent(currentUser.role);
    updateState();
    playChime();
    setJustArrivedToast(created);
    setTimeout(() => {
      setJustArrivedToast(null);
    }, 4500);
  };

  const handleActionClick = (notif: NotificationItem) => {
    handleMarkAsRead(notif.id);
    if (notif.lienAction && onNavigateToModule) {
      onNavigateToModule(notif.lienAction);
      setIsOpen(false);
    }
  };

  // Filtrage
  const filteredNotifications = notifications.filter(n => {
    if (filterType === 'UNREAD') return !n.lu;
    if (filterType === 'ECHEANCE') return n.type === 'ECHEANCE';
    if (filterType === 'WORKFLOW') return n.type === 'WORKFLOW';
    return true;
  });

  const getUrgenceBadge = (urgence: NotificationItem['urgence']) => {
    switch (urgence) {
      case 'CRITIQUE':
        return <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded">Critique</span>;
      case 'HAUTE':
        return <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">Haute Priorité</span>;
      case 'NORMALE':
        return <span className="text-[10px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">Normal</span>;
      default:
        return <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">Info</span>;
    }
  };

  const getTypeIcon = (type?: NotificationItem['type']) => {
    if (type === 'ECHEANCE') return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
    if (type === 'WORKFLOW') return <GitBranch className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
    if (type === 'CRISE') return <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />;
    return <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
  };

  const { theme } = useSahelianTheme();

  return (
    <div className="relative" ref={containerRef}>
      {/* Bouton Cloche de Notification dans l'en-tête */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications et alertes administratives"
        className={`relative p-2 rounded-lg border transition-all flex items-center justify-center ${
          isOpen
            ? 'text-white shadow-2xs'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
        }`}
        style={{
          backgroundColor: isOpen ? theme.colors.accentPrimary : undefined,
          borderColor: isOpen ? theme.colors.accentPrimary : undefined
        }}
        title="Alertes administratives & échéances en temps réel"
      >
        <Bell className="w-4 h-4" />
        
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-600 text-[10px] font-black text-white ring-2 ring-white tabular-nums animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Toast flottant temporaire lors de l'arrivée d'une alerte en direct (sans fond noir) */}
      {justArrivedToast && (
        <div 
          onClick={() => {
            handleActionClick(justArrivedToast);
            setJustArrivedToast(null);
          }}
          className="fixed bottom-4 right-4 z-50 bg-white text-slate-900 p-4 rounded-2xl shadow-2xl border-2 max-w-sm cursor-pointer animate-in slide-in-from-bottom-5 duration-200 flex items-start gap-3"
          style={{ borderColor: theme.colors.accentPrimary }}
        >
          <div 
            className="p-2 rounded-xl shrink-0 mt-0.5 text-white"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <Bell className="w-4 h-4 animate-bounce" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <span 
                className="text-[10px] font-mono uppercase font-black"
                style={{ color: theme.colors.accentPrimary }}
              >
                Nouvelle Alerte SIGEA
              </span>
              <button 
                onClick={(e) => { e.stopPropagation(); setJustArrivedToast(null); }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-xs font-bold text-slate-900 line-clamp-1">
              {justArrivedToast.titre}
            </div>
            <p className="text-[11px] text-slate-600 line-clamp-2">
              {justArrivedToast.message}
            </p>
          </div>
        </div>
      )}

      {/* Popover Panneau des Notifications (sans fond noir) */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 flex flex-col max-h-[82vh] animate-in fade-in zoom-in-95 duration-150">
          {/* Header Popover avec thème sahélien sans aucun noir */}
          <div 
            className="p-3.5 text-white flex items-center justify-between"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-200" />
              <div>
                <h3 className="text-xs font-black tracking-wide uppercase">
                  Alertes & Mises à Jour
                </h3>
                <span className="text-[10px] text-white/80 block">
                  {unreadCount} non lue{unreadCount > 1 ? 's' : ''} · Rôle : {currentUser.role}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-1.5 rounded transition-colors ${
                  soundEnabled ? 'text-amber-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-800'
                }`}
                title={soundEnabled ? "Alerte sonore activée" : "Alerte sonore désactivée"}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] text-slate-300 hover:text-white font-medium flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-800 transition-colors"
                  title="Marquer tout comme lu"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tout lire</span>
                </button>
              )}
            </div>
          </div>

          {/* Filtres de Catégories */}
          <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-1 text-[11px]">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilterType('ALL')}
                className={`px-2 py-1 rounded transition-colors font-semibold ${
                  filterType === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Toutes ({notifications.length})
              </button>

              <button
                onClick={() => setFilterType('ECHEANCE')}
                className={`px-2 py-1 rounded transition-colors font-semibold flex items-center gap-1 ${
                  filterType === 'ECHEANCE'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Clock className="w-3 h-3 text-amber-500" />
                Échéances
              </button>

              <button
                onClick={() => setFilterType('WORKFLOW')}
                className={`px-2 py-1 rounded transition-colors font-semibold flex items-center gap-1 ${
                  filterType === 'WORKFLOW'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <GitBranch className="w-3 h-3 text-emerald-500" />
                Workflows
              </button>

              <button
                onClick={() => setFilterType('UNREAD')}
                className={`px-2 py-1 rounded transition-colors font-semibold ${
                  filterType === 'UNREAD'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Non lues ({unreadCount})
              </button>
            </div>
          </div>

          {/* Liste des Notifications */}
          <div className="overflow-y-auto divide-y divide-slate-100 flex-1 max-h-[380px]">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 space-y-1">
                <Bell className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">Aucune alerte dans cette vue</p>
                <p className="text-[11px] text-slate-400">Toutes vos échéances administratives sont à jour.</p>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const isUnread = !notif.lu;
                return (
                  <div
                    key={notif.id}
                    onClick={() => handleActionClick(notif)}
                    className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer space-y-1.5 relative ${
                      isUnread ? 'bg-amber-50/30' : 'bg-white'
                    }`}
                  >
                    {isUnread && (
                      <div className="absolute left-1 top-4 w-1.5 h-1.5 rounded-full bg-amber-500" />
                    )}

                    <div className="flex items-start justify-between gap-2 pl-2">
                      <div className="flex items-center gap-1.5">
                        {getTypeIcon(notif.type)}
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
                          {notif.type || 'NOTIFICATION'}
                        </span>
                        {getUrgenceBadge(notif.urgence)}
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(notif.dateEnvoi).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {isUnread && (
                          <button
                            onClick={(e) => handleMarkAsRead(notif.id, e)}
                            title="Marquer comme lu"
                            className="text-slate-400 hover:text-emerald-700 p-0.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="pl-2">
                      <h4 className={`text-xs ${isUnread ? 'font-black text-slate-900' : 'font-semibold text-slate-700'}`}>
                        {notif.titre}
                      </h4>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                        {notif.message}
                      </p>
                    </div>

                    {/* Échéance date si présente */}
                    {notif.echeanceDate && (
                      <div className="ml-2 mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100/70 text-amber-900 font-mono text-[10px] font-semibold border border-amber-200">
                        <Clock className="w-3 h-3 text-amber-700" />
                        <span>Date limite : {notif.echeanceDate}</span>
                      </div>
                    )}

                    {/* Action rapide */}
                    {notif.lienAction && (
                      <div className="ml-2 pt-1 flex items-center justify-between text-[11px]">
                        <span className="text-emerald-700 font-bold hover:underline flex items-center gap-1">
                          Consulter dans le module {notif.lienAction}
                          <ExternalLink className="w-3 h-3" />
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Canal: {notif.canal}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Popover avec simulateur d'événement temps réel */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
            <button
              onClick={handleSimulateNewNotification}
              className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5 px-2 py-1 rounded hover:bg-emerald-50 transition-colors border border-emerald-200/80"
              title="Déclencher l'arrivée d'une alerte en direct"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Simuler Événement Temps Réel</span>
            </button>

            <span className="text-[10px] text-slate-400 font-mono">
              SIGEA Push v5.0
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
