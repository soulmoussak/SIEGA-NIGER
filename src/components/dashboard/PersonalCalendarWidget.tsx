import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Video,
  CheckSquare,
  Square,
  Search,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  BellRing,
  BellOff,
  X,
  FileDown,
  Send,
  RotateCcw,
  UserCheck,
  GripVertical,
  BarChart3
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ActiveModuleId } from '../layout/Sidebar';
import { GlobalNotificationService } from '../../services/globalNotificationService';
import { PRESET_USERS } from '../../data/masterData';
import { exportTableToMinisterialPdf, MinisterialPdfColumn } from '../../utils/ministerialPdfExport';
import { AuditLogger } from '../../services/auditLogger';

export type PersonalCalendarItemType = 'REUNION' | 'TACHE';
export type PersonalCalendarPriority = 'CRITIQUE' | 'HAUTE' | 'NORMALE';
export type PersonalCalendarCategory = 'URGENT' | 'ADMINISTRATIF' | 'PEDAGOGIQUE';

export interface PersonalCalendarDelegation {
  collaborateurId: string;
  collaborateurNom: string;
  collaborateurRole: string;
  collaborateurStructure: string;
  dateDelegationISO: string;
  motif?: string;
}

export interface PersonalCalendarItem {
  id: string;
  userId: string;
  titre: string;
  type: PersonalCalendarItemType;
  categorie: PersonalCalendarCategory;
  dateISO: string; // YYYY-MM-DD
  heureDebut: string; // HH:mm
  heureFin?: string;
  lieu: string;
  priorite: PersonalCalendarPriority;
  terminee: boolean;
  participants?: string;
  lienVisio?: string;
  targetModuleId?: ActiveModuleId;
  estPersonnalise?: boolean;
  delegueA?: PersonalCalendarDelegation;
  recuParDelegationDe?: string;
  sortOrder?: number;
}

interface ActiveMeetingReminder {
  id: string;
  titre: string;
  heureDebut: string;
  lieu: string;
  minutesLeft: number;
  categorie: PersonalCalendarCategory;
}

interface PersonalCalendarWidgetProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subMenuId?: string) => void;
}

const WEEKDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export const CALENDAR_CATEGORY_META: Record<
  PersonalCalendarCategory,
  {
    label: string;
    dotClass: string;
    textClass: string;
    activeBtnClass: string;
    borderClass: string;
    rowSurfaceClass: string;
    badgeSurfaceClass: string;
    hex: string;
  }
> = {
  URGENT: {
    label: 'Urgent',
    dotClass: 'bg-rose-600 dark:bg-rose-400',
    textClass: 'text-rose-800 dark:text-rose-300',
    activeBtnClass: 'bg-rose-600 text-white border-rose-600',
    borderClass: 'border-rose-300 dark:border-rose-800',
    rowSurfaceClass:
      'bg-rose-50/75 dark:bg-rose-950/35 border-rose-200 dark:border-rose-900/70 hover:bg-rose-100/70 dark:hover:bg-rose-950/55',
    badgeSurfaceClass: 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200',
    hex: '#E11D48'
  },
  ADMINISTRATIF: {
    label: 'Administratif',
    dotClass: 'bg-blue-600 dark:bg-blue-400',
    textClass: 'text-blue-800 dark:text-blue-300',
    activeBtnClass: 'bg-blue-600 text-white border-blue-600',
    borderClass: 'border-blue-300 dark:border-blue-800',
    rowSurfaceClass:
      'bg-blue-50/75 dark:bg-blue-950/35 border-blue-200 dark:border-blue-900/70 hover:bg-blue-100/70 dark:hover:bg-blue-950/55',
    badgeSurfaceClass: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200',
    hex: '#2563EB'
  },
  PEDAGOGIQUE: {
    label: 'Pédagogique',
    dotClass: 'bg-emerald-700 dark:bg-emerald-400',
    textClass: 'text-emerald-800 dark:text-emerald-300',
    activeBtnClass: 'bg-emerald-700 text-white border-emerald-700',
    borderClass: 'border-emerald-300 dark:border-emerald-800',
    rowSurfaceClass:
      'bg-emerald-50/75 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-900/70 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/55',
    badgeSurfaceClass: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200',
    hex: '#0D8738'
  }
};

function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function addDaysISO(baseDate: Date, offsetDays: number): string {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
  return toLocalISODate(copy);
}

function formatDateFr(dateISO: string, todayISO: string): string {
  if (dateISO === todayISO) return 'Aujourd’hui';
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dateISO === toLocalISODate(tomorrow)) return 'Demain';

  return dt.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  });
}

function formatNumericFr(dateISO: string): string {
  const [y, m, d] = dateISO.split('-');
  if (!y || !m || !d) return dateISO;
  return `${d}/${m}/${y}`;
}

function getIsoWeekBounds(anchorISO: string): { startISO: string; endISO: string } {
  const [y, m, d] = anchorISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const mondayOffset = (dt.getDay() + 6) % 7;
  const start = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - mondayOffset);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  return {
    startISO: toLocalISODate(start),
    endISO: toLocalISODate(end)
  };
}

function inferCategory(raw: Partial<PersonalCalendarItem>): PersonalCalendarCategory {
  if (raw.categorie === 'URGENT' || raw.categorie === 'ADMINISTRATIF' || raw.categorie === 'PEDAGOGIQUE') {
    return raw.categorie;
  }
  if (raw.priorite === 'CRITIQUE') return 'URGENT';
  if (
    raw.targetModuleId === 'STAFF_ETABLISSEMENT' ||
    raw.targetModuleId === 'INSPECTION' ||
    raw.targetModuleId === 'EVALUATION_PSYCHOPEDAGOGIQUE' ||
    raw.targetModuleId === 'BANQUE_EPREUVES'
  ) {
    return 'PEDAGOGIQUE';
  }
  return 'ADMINISTRATIF';
}

function normalizeItems(rawList: any[]): PersonalCalendarItem[] {
  return rawList.map(item => ({
    ...item,
    categorie: inferCategory(item)
  }));
}

function parseMeetingStartTimestamp(dateISO: string, heureDebut: string): number | null {
  const [y, m, d] = dateISO.split('-').map(Number);
  const [hh, mm] = heureDebut.split(':').map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

function playReminderChime(): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // Ignore browser audio restrictions
  }
}

function buildSeedItemsForUser(user: SIGEAUser, baseDate: Date): PersonalCalendarItem[] {
  const structureShort = user.structureNom || 'Cabinet & Directions MEN';
  const regionLabel = user.region || 'Niamey';

  // Réunion imminente dans 12 minutes (pour illustrer le rappel automatique -15 min dès aujourd'hui si possible)
  const soonStart = new Date(baseDate.getTime() + 12 * 60000);
  const soonEnd = new Date(baseDate.getTime() + 57 * 60000);
  const sameDaySoon = toLocalISODate(soonStart) === toLocalISODate(baseDate);

  return [
    {
      id: `CAL-SEED-${user.id}-01`,
      userId: user.id,
      titre: `Briefing opérationnel hebdomadaire — ${structureShort}`,
      type: 'REUNION',
      categorie: 'URGENT',
      dateISO: addDaysISO(baseDate, 0),
      heureDebut: sameDaySoon ? toHHMM(soonStart) : '09:30',
      heureFin: sameDaySoon ? toHHMM(soonEnd) : '10:30',
      lieu: `Salle de réunion · ${regionLabel}`,
      priorite: 'HAUTE',
      terminee: false,
      participants: `${user.roleLibelle}, Chefs de division`,
      lienVisio: 'https://visio.education.ne/briefing-men',
      targetModuleId: 'AGENDA_EVENEMENTIEL'
    },
    {
      id: `CAL-SEED-${user.id}-02`,
      userId: user.id,
      titre: `Viser les dossiers administratifs en attente (${regionLabel})`,
      type: 'TACHE',
      categorie: 'ADMINISTRATIF',
      dateISO: addDaysISO(baseDate, 0),
      heureDebut: '16:30',
      heureFin: '17:30',
      lieu: 'Circuit parapheur SIGEA',
      priorite: 'CRITIQUE',
      terminee: false,
      targetModuleId: 'WORKFLOWS'
    },
    {
      id: `CAL-SEED-${user.id}-03`,
      userId: user.id,
      titre: 'Réunion inter-directions : péréquation enseignants & encadrement',
      type: 'REUNION',
      categorie: 'PEDAGOGIQUE',
      dateISO: addDaysISO(baseDate, 1),
      heureDebut: '10:00',
      heureFin: '11:45',
      lieu: 'Secrétariat Général · Niamey / Visio DREN',
      priorite: 'HAUTE',
      terminee: false,
      participants: 'SG, DGRH, DIES, 8 DREN',
      lienVisio: 'https://visio.education.ne/perequation-rh',
      targetModuleId: 'STAFF_ETABLISSEMENT'
    },
    {
      id: `CAL-SEED-${user.id}-04`,
      userId: user.id,
      titre: 'Contrôler la complétude des remontées statistiques mensuelles',
      type: 'TACHE',
      categorie: 'ADMINISTRATIF',
      dateISO: addDaysISO(baseDate, 2),
      heureDebut: '08:30',
      heureFin: '10:30',
      lieu: 'Observatoire Statistique DEP',
      priorite: 'NORMALE',
      terminee: false,
      targetModuleId: 'RAPPORTS'
    },
    {
      id: `CAL-SEED-${user.id}-05`,
      userId: user.id,
      titre: 'Commission mixte urgences EiE & transferts interministériels',
      type: 'REUNION',
      categorie: 'URGENT',
      dateISO: addDaysISO(baseDate, 4),
      heureDebut: '15:00',
      heureFin: '16:30',
      lieu: 'Cellule Nationale ESU · Salle B',
      priorite: 'CRITIQUE',
      terminee: false,
      participants: 'Cellule ESU, Action Sociale, Santé, Intérieur',
      targetModuleId: 'REFERENCEMENT_INTERMINISTERIEL'
    },
    {
      id: `CAL-SEED-${user.id}-06`,
      userId: user.id,
      titre: 'Revue pédagogique : conformité des progressions et cahiers de textes',
      type: 'TACHE',
      categorie: 'PEDAGOGIQUE',
      dateISO: addDaysISO(baseDate, 6),
      heureDebut: '11:00',
      heureFin: '12:30',
      lieu: structureShort,
      priorite: 'NORMALE',
      terminee: false,
      targetModuleId: 'INSPECTION'
    }
  ];
}

export const PersonalCalendarWidget: React.FC<PersonalCalendarWidgetProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const { theme, isDarkMode } = useSahelianTheme();
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => toLocalISODate(today), [today]);

  const storageKey = `SIGEA_PERSONAL_CALENDAR_V1_${currentUser.id}`;
  const remindedStorageKey = `SIGEA_CAL_REMINDED_15M_${currentUser.id}`;
  const reminderPrefKey = `SIGEA_CAL_AUTO_REMINDER_${currentUser.id}`;

  const [items, setItems] = useState<PersonalCalendarItem[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return normalizeItems(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return buildSeedItemsForUser(currentUser, today);
  });

  const [autoReminderEnabled, setAutoReminderEnabled] = useState<boolean>(() => {
    try {
      const val = localStorage.getItem(reminderPrefKey);
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  });

  const [remindedIds, setRemindedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(remindedStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activeReminderBanner, setActiveReminderBanner] = useState<ActiveMeetingReminder | null>(null);
  const [nextMeetingCountdown, setNextMeetingCountdown] = useState<{ titre: string; minutesLeft: number } | null>(null);

  // Synchroniser si l'utilisateur connecté change
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(normalizeItems(parsed));
        } else {
          setItems(buildSeedItemsForUser(currentUser, today));
        }
      } else {
        setItems(buildSeedItemsForUser(currentUser, today));
      }
    } catch {
      setItems(buildSeedItemsForUser(currentUser, today));
    }

    try {
      const rawRem = localStorage.getItem(remindedStorageKey);
      setRemindedIds(rawRem ? JSON.parse(rawRem) : []);
      const pref = localStorage.getItem(reminderPrefKey);
      setAutoReminderEnabled(pref === null ? true : pref === 'true');
    } catch {
      setRemindedIds([]);
    }
    setActiveReminderBanner(null);
  }, [storageKey, remindedStorageKey, reminderPrefKey, currentUser, today]);

  // Persistance locale des événements
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(remindedStorageKey, JSON.stringify(remindedIds));
    } catch {
      // ignore
    }
  }, [remindedIds, remindedStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(reminderPrefKey, String(autoReminderEnabled));
    } catch {
      // ignore
    }
  }, [autoReminderEnabled, reminderPrefKey]);

  const dispatchMeetingReminder = useCallback(
    (meeting: PersonalCalendarItem, minutesLeft: number, isManualTest = false) => {
      const catMeta = CALENDAR_CATEGORY_META[meeting.categorie];
      setActiveReminderBanner({
        id: meeting.id,
        titre: meeting.titre,
        heureDebut: meeting.heureDebut,
        lieu: meeting.lieu,
        minutesLeft,
        categorie: meeting.categorie
      });

      playReminderChime();

      try {
        GlobalNotificationService.addAlert({
          category: meeting.categorie === 'PEDAGOGIQUE' ? 'PEDAGOGICAL_UPDATE' : 'PENDING_APPROVAL',
          title: `Rappel réunion dans ${minutesLeft} min · [${catMeta.label}]`,
          message: `${meeting.titre} prévue à ${meeting.heureDebut} (${meeting.lieu}).${isManualTest ? ' [Rappel vérifié]' : ''}`,
          severity: meeting.categorie === 'URGENT' ? 'CRITIQUE' : 'HAUTE',
          channel: 'PUSH',
          targetRoles: [currentUser.role],
          targetRegion: currentUser.region || 'National',
          targetModule: 'DASHBOARD',
          targetSubModule: 'dash_calendrier_personnel',
          referenceDoc: `CAL-RAPPEL-${meeting.id}`,
          legalBase: 'Calendrier Personnel SIGEA-MEN · Alerte automatique J-15 min'
        });
      } catch {
        // Ignore in non-DOM test environments
      }

      try {
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`Rappel SIGEA-MEN (${minutesLeft} min)`, {
            body: `${meeting.titre} · ${meeting.heureDebut} (${meeting.lieu})`
          });
        }
      } catch {
        // Ignore browser notification restrictions
      }
    },
    [currentUser.role, currentUser.region]
  );

  // Vérification périodique des réunions démarrant dans <= 15 minutes
  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      let closest: { titre: string; minutesLeft: number } | null = null;
      const newlyReminded: string[] = [];

      items.forEach(item => {
        if (item.type !== 'REUNION' || item.terminee) return;
        const startMs = parseMeetingStartTimestamp(item.dateISO, item.heureDebut);
        if (!startMs) return;

        const diffMin = Math.ceil((startMs - now) / 60000);
        if (diffMin > 0 && (!closest || diffMin < closest.minutesLeft)) {
          closest = { titre: item.titre, minutesLeft: diffMin };
        }

        if (autoReminderEnabled && diffMin > 0 && diffMin <= 15 && !remindedIds.includes(item.id)) {
          newlyReminded.push(item.id);
          dispatchMeetingReminder(item, diffMin, false);
        }
      });

      setNextMeetingCountdown(closest);
      if (newlyReminded.length > 0) {
        setRemindedIds(prev => Array.from(new Set([...prev, ...newlyReminded])));
      }
    };

    checkReminders();
    const timer = setInterval(checkReminders, 15000);
    return () => clearInterval(timer);
  }, [items, autoReminderEnabled, remindedIds, dispatchMeetingReminder]);

  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());
  const [selectedDateISO, setSelectedDateISO] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'REUNION' | 'TACHE' | 'TODO'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | PersonalCalendarCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddFormOpen, setIsAddFormOpen] = useState<boolean>(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Formulaire d'ajout
  const [newTitre, setNewTitre] = useState('');
  const [newType, setNewType] = useState<PersonalCalendarItemType>('REUNION');
  const [newCategorie, setNewCategorie] = useState<PersonalCalendarCategory>('ADMINISTRATIF');
  const [newDateISO, setNewDateISO] = useState<string>(todayISO);
  const [newHeureDebut, setNewHeureDebut] = useState<string>('09:00');
  const [newHeureFin, setNewHeureFin] = useState<string>('10:00');
  const [newLieu, setNewLieu] = useState<string>(currentUser.structureNom || 'Bureau / Visio');
  const [newPriorite, setNewPriorite] = useState<PersonalCalendarPriority>('NORMALE');
  const [formError, setFormError] = useState<string | null>(null);

  // Liste des collaborateurs disponibles pour délégation directe
  const collaborators = useMemo(
    () => PRESET_USERS.filter(u => u.id !== currentUser.id),
    [currentUser.id]
  );
  const [delegatingItemId, setDelegatingItemId] = useState<string | null>(null);
  const [delegateTargetId, setDelegateTargetId] = useState<string>(() => collaborators[0]?.id || '');
  const [delegateMotif, setDelegateMotif] = useState<string>('Suivi opérationnel et représentation');

  useEffect(() => {
    if (!delegateTargetId && collaborators.length > 0) {
      setDelegateTargetId(collaborators[0].id);
    }
  }, [collaborators, delegateTargetId]);

  const triggerFeedback = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  // Grille mensuelle (Lundi -> Dimanche)
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstWeekdayIdx = (firstOfMonth.getDay() + 6) % 7;

    const cells: {
      dateISO: string;
      dayNum: number;
      inCurrentMonth: boolean;
    }[] = [];

    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = firstWeekdayIdx - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, prevMonthLastDay - i);
      cells.push({
        dateISO: toLocalISODate(d),
        dayNum: d.getDate(),
        inCurrentMonth: false
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({
        dateISO: toLocalISODate(d),
        dayNum: day,
        inCurrentMonth: true
      });
    }

    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let day = 1; day <= needed; day++) {
        const d = new Date(viewYear, viewMonth + 1, day);
        cells.push({
          dateISO: toLocalISODate(d),
          dayNum: day,
          inCurrentMonth: false
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  // Index des catégories par dateISO dans le mini-calendrier
  const itemsByDate = useMemo(() => {
    const map: Record<
      string,
      { urgent: number; administratif: number; pedagogique: number; total: number }
    > = {};
    items.forEach(item => {
      if (categoryFilter !== 'ALL' && item.categorie !== categoryFilter) return;
      if (!map[item.dateISO]) {
        map[item.dateISO] = { urgent: 0, administratif: 0, pedagogique: 0, total: 0 };
      }
      if (item.categorie === 'URGENT') map[item.dateISO].urgent += 1;
      else if (item.categorie === 'ADMINISTRATIF') map[item.dateISO].administratif += 1;
      else map[item.dateISO].pedagogique += 1;
      map[item.dateISO].total += 1;
    });
    return map;
  }, [items, categoryFilter]);

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverDateISO, setDragOverDateISO] = useState<string | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  // Données de la semaine active (7 jours) pour l'histogramme Recharts et le glisser-déposer hebdomadaire
  const weeklyWorkloadData = useMemo(() => {
    const startISO = selectedDateISO ? getIsoWeekBounds(selectedDateISO).startISO : todayISO;
    const [sy, sm, sd] = startISO.split('-').map(Number);
    const startDate = new Date(sy, (sm || 1) - 1, sd || 1);

    const days: {
      dateISO: string;
      shortLabel: string;
      dayNumLabel: string;
      reunions: number;
      taches: number;
      total: number;
    }[] = [];

    for (let offset = 0; offset < 7; offset++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + offset);
      const iso = toLocalISODate(d);
      const dayItems = items.filter(it => {
        if (it.dateISO !== iso) return false;
        if (categoryFilter !== 'ALL' && it.categorie !== categoryFilter) return false;
        return true;
      });
      const reunions = dayItems.filter(it => it.type === 'REUNION').length;
      const taches = dayItems.filter(it => it.type === 'TACHE').length;
      const weekdayShort = WEEKDAYS_FR[(d.getDay() + 6) % 7];
      days.push({
        dateISO: iso,
        shortLabel: `${weekdayShort} ${String(d.getDate()).padStart(2, '0')}`,
        dayNumLabel: `${weekdayShort} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        reunions,
        taches,
        total: reunions + taches
      });
    }

    return days;
  }, [items, selectedDateISO, todayISO, categoryFilter]);

  const weeklyTotals = useMemo(() => {
    return weeklyWorkloadData.reduce(
      (acc, d) => ({
        reunions: acc.reunions + d.reunions,
        taches: acc.taches + d.taches,
        total: acc.total + d.total
      }),
      { reunions: 0, taches: 0, total: 0 }
    );
  }, [weeklyWorkloadData]);

  // Liste filtrée des tâches & réunions à venir
  const filteredUpcomingItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...items]
      .filter(item => {
        if (selectedDateISO) {
          if (item.dateISO !== selectedDateISO) return false;
        } else {
          if (item.dateISO < todayISO) return false;
        }

        if (typeFilter === 'REUNION' && item.type !== 'REUNION') return false;
        if (typeFilter === 'TACHE' && item.type !== 'TACHE') return false;
        if (typeFilter === 'TODO' && item.terminee) return false;

        if (categoryFilter !== 'ALL' && item.categorie !== categoryFilter) return false;

        if (q) {
          const hay = `${item.titre} ${item.lieu} ${item.participants || ''} ${CALENDAR_CATEGORY_META[item.categorie].label}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (a.dateISO !== b.dateISO) return a.dateISO.localeCompare(b.dateISO);
        const orderA = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.sortOrder ?? Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;
        return a.heureDebut.localeCompare(b.heureDebut);
      });
  }, [items, selectedDateISO, todayISO, typeFilter, categoryFilter, searchQuery]);

  // Compteurs réels pour la barre de synthèse et filtres
  const stats = useMemo(() => {
    const upcoming = items.filter(i => i.dateISO >= todayISO);
    return {
      totalUpcoming: upcoming.length,
      reunionsUpcoming: upcoming.filter(i => i.type === 'REUNION').length,
      tachesPending: upcoming.filter(i => i.type === 'TACHE' && !i.terminee).length,
      todayCount: upcoming.filter(i => i.dateISO === todayISO).length,
      byCategory: {
        URGENT: upcoming.filter(i => i.categorie === 'URGENT').length,
        ADMINISTRATIF: upcoming.filter(i => i.categorie === 'ADMINISTRATIF').length,
        PEDAGOGIQUE: upcoming.filter(i => i.categorie === 'PEDAGOGIQUE').length
      }
    };
  }, [items, todayISO]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleJumpToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDateISO(null);
  };

  const handleToggleDone = (id: string) => {
    setItems(prev =>
      prev.map(item => (item.id === id ? { ...item, terminee: !item.terminee } : item))
    );
  };

  const handleChangeItemCategory = (id: string, nextCat: PersonalCalendarCategory) => {
    setItems(prev =>
      prev.map(item => (item.id === id ? { ...item, categorie: nextCat } : item))
    );
    triggerFeedback(`Catégorie mise à jour : ${CALENDAR_CATEGORY_META[nextCat].label}.`);
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    triggerFeedback('Élément retiré de votre calendrier personnel.');
  };

  // Gestionnaires Glisser-Déposer (Drag-and-Drop) pour réorganiser l'emploi du temps hebdomadaire
  const handleDragStartItem = (e: React.DragEvent, itemId: string) => {
    setDraggedItemId(itemId);
    try {
      e.dataTransfer.setData('text/plain', itemId);
      e.dataTransfer.effectAllowed = 'move';
    } catch {
      // Ignore synthetic drag errors
    }
  };

  const handleDragEndItem = () => {
    setDraggedItemId(null);
    setDragOverDateISO(null);
    setDragOverItemId(null);
  };

  const handleDropOnDate = (e: React.DragEvent, targetDateISO: string) => {
    e.preventDefault();
    const itemId = draggedItemId || e.dataTransfer?.getData('text/plain');
    setDragOverDateISO(null);
    setDragOverItemId(null);
    setDraggedItemId(null);
    if (!itemId) return;

    const moving = items.find(i => i.id === itemId);
    if (!moving) return;

    const maxOrderOnTarget = items
      .filter(i => i.dateISO === targetDateISO)
      .reduce((max, i) => Math.max(max, i.sortOrder ?? 0), 0);

    setItems(prev =>
      prev.map(entry =>
        entry.id === itemId
          ? {
              ...entry,
              dateISO: targetDateISO,
              sortOrder: maxOrderOnTarget + 1
            }
          : entry
      )
    );

    if (moving.dateISO !== targetDateISO) {
      setRemindedIds(prev => prev.filter(id => id !== itemId));
    }

    triggerFeedback(
      `« ${moving.titre} » déplacé au ${formatDateFr(targetDateISO, todayISO)} (${formatNumericFr(targetDateISO)}).`
    );
  };

  const handleDropOnItem = (e: React.DragEvent, targetItemId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const sourceId = draggedItemId || e.dataTransfer?.getData('text/plain');
    setDragOverItemId(null);
    setDragOverDateISO(null);
    setDraggedItemId(null);
    if (!sourceId || sourceId === targetItemId) return;

    const sourceItem = items.find(i => i.id === sourceId);
    const targetItem = items.find(i => i.id === targetItemId);
    if (!sourceItem || !targetItem) return;

    const targetDateISO = targetItem.dateISO;
    const daySequence = filteredUpcomingItems
      .filter(i => i.dateISO === targetDateISO && i.id !== sourceId);
    const insertIdx = daySequence.findIndex(i => i.id === targetItemId);
    const updatedDayOrder = [...daySequence];
    updatedDayOrder.splice(insertIdx >= 0 ? insertIdx : updatedDayOrder.length, 0, {
      ...sourceItem,
      dateISO: targetDateISO
    });

    const rankMap = new Map<string, number>();
    updatedDayOrder.forEach((entry, index) => {
      rankMap.set(entry.id, index + 1);
    });

    setItems(prev =>
      prev.map(entry => {
        if (entry.id === sourceId) {
          return {
            ...entry,
            dateISO: targetDateISO,
            sortOrder: rankMap.get(entry.id) ?? 1
          };
        }
        if (rankMap.has(entry.id)) {
          return {
            ...entry,
            sortOrder: rankMap.get(entry.id)
          };
        }
        return entry;
      })
    );

    if (sourceItem.dateISO !== targetDateISO) {
      setRemindedIds(prev => prev.filter(id => id !== sourceId));
      triggerFeedback(
        `« ${sourceItem.titre} » replanifié au ${formatDateFr(targetDateISO, todayISO)}.`
      );
    } else {
      triggerFeedback(`Ordre mis à jour pour « ${sourceItem.titre} ».`);
    }
  };

  const handleOpenAddForDate = (dateISO?: string) => {
    setNewDateISO(dateISO || selectedDateISO || todayISO);
    setFormError(null);
    setIsAddFormOpen(true);
  };

  const handleToggleAutoReminders = async () => {
    const next = !autoReminderEnabled;
    setAutoReminderEnabled(next);
    if (next && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission refusal
      }
    }
    triggerFeedback(
      next
        ? 'Rappels automatiques activés (notification 15 min avant chaque réunion).'
        : 'Rappels automatiques 15 min désactivés.'
    );
  };

  const handleTestMeetingReminder = () => {
    const nextMeeting =
      items.find(i => i.type === 'REUNION' && !i.terminee && i.dateISO >= todayISO) ||
      items.find(i => i.type === 'REUNION') ||
      items[0];
    if (!nextMeeting) {
      triggerFeedback('Aucune réunion disponible pour envoyer un rappel.');
      return;
    }
    dispatchMeetingReminder(nextMeeting, 15, true);
    triggerFeedback('Notification de rappel (-15 min) envoyée au Centre de Notifications.');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitre.trim();
    if (!trimmed) {
      setFormError('Veuillez saisir un intitulé pour la tâche ou la réunion.');
      return;
    }
    if (!newDateISO) {
      setFormError('Veuillez sélectionner une date.');
      return;
    }

    const created: PersonalCalendarItem = {
      id: `CAL-${Date.now()}`,
      userId: currentUser.id,
      titre: trimmed,
      type: newType,
      categorie: newCategorie,
      dateISO: newDateISO,
      heureDebut: newHeureDebut || '09:00',
      heureFin: newHeureFin || undefined,
      lieu: newLieu.trim() || currentUser.structureNom || 'Niamey',
      priorite: newPriorite,
      terminee: false,
      estPersonnalise: true
    };

    setItems(prev => [...prev, created]);
    setNewTitre('');
    setFormError(null);
    setIsAddFormOpen(false);

    const [y, m] = newDateISO.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }

    triggerFeedback(
      newType === 'REUNION'
        ? `Réunion « ${CALENDAR_CATEGORY_META[newCategorie].label} » ajoutée (rappel -15 min activé).`
        : `Tâche « ${CALENDAR_CATEGORY_META[newCategorie].label} » ajoutée à votre liste.`
    );
  };

  // Ouvrir le panneau de délégation d'un événement vers un collaborateur
  const handleOpenDelegate = (item: PersonalCalendarItem) => {
    if (delegatingItemId === item.id) {
      setDelegatingItemId(null);
      return;
    }
    setDelegatingItemId(item.id);
    if (item.delegueA?.collaborateurId) {
      setDelegateTargetId(item.delegueA.collaborateurId);
      setDelegateMotif(item.delegueA.motif || 'Suivi opérationnel et représentation');
    } else if (collaborators.length > 0) {
      setDelegateTargetId(prev => prev || collaborators[0].id);
      setDelegateMotif('Suivi opérationnel et représentation');
    }
  };

  // Confirmer le transfert d'une réunion ou tâche à un collaborateur
  const handleConfirmDelegate = (e: React.FormEvent, item: PersonalCalendarItem) => {
    e.preventDefault();
    const targetCollab = collaborators.find(c => c.id === delegateTargetId);
    if (!targetCollab) {
      triggerFeedback('Veuillez sélectionner un collaborateur destinataire.');
      return;
    }

    const collabDisplayName = `${targetCollab.prenom} ${targetCollab.nom}`;
    const motifClean = delegateMotif.trim() || 'Suivi opérationnel et représentation';
    const delegation: PersonalCalendarDelegation = {
      collaborateurId: targetCollab.id,
      collaborateurNom: collabDisplayName,
      collaborateurRole: targetCollab.roleLibelle,
      collaborateurStructure: targetCollab.structureNom,
      dateDelegationISO: new Date().toISOString(),
      motif: motifClean
    };

    setItems(prev =>
      prev.map(entry =>
        entry.id === item.id
          ? {
              ...entry,
              delegueA: delegation,
              participants: entry.participants
                ? `${entry.participants} · Délégué à ${collabDisplayName}`
                : `Délégué à ${collabDisplayName}`
            }
          : entry
      )
    );

    // Transférer l'événement dans le calendrier local du collaborateur destinataire
    try {
      const targetStorageKey = `SIGEA_PERSONAL_CALENDAR_V1_${targetCollab.id}`;
      const rawTarget = localStorage.getItem(targetStorageKey);
      const parsedTarget: PersonalCalendarItem[] = rawTarget ? normalizeItems(JSON.parse(rawTarget)) : [];
      const delegatedCopyId = `CAL-DEL-${item.id}-${targetCollab.id}`;
      const delegatedCopy: PersonalCalendarItem = {
        ...item,
        id: delegatedCopyId,
        userId: targetCollab.id,
        recuParDelegationDe: `${currentUser.prenom} ${currentUser.nom} (${currentUser.roleLibelle})`,
        estPersonnalise: true
      };
      const nextTargetList = [
        delegatedCopy,
        ...parsedTarget.filter(existing => existing.id !== delegatedCopyId)
      ];
      localStorage.setItem(targetStorageKey, JSON.stringify(nextTargetList));
    } catch {
      // Ignore storage quota or SSR absence
    }

    // Diffuser une notification immédiate vers le collaborateur et le Centre de Notifications
    try {
      GlobalNotificationService.addAlert({
        category: item.categorie === 'PEDAGOGIQUE' ? 'PEDAGOGICAL_UPDATE' : 'PENDING_APPROVAL',
        title: `Délégation ${item.type === 'REUNION' ? 'de réunion' : 'de tâche'} → ${collabDisplayName}`,
        message: `${currentUser.prenom} ${currentUser.nom} a transféré « ${item.titre} » (${formatNumericFr(item.dateISO)} à ${item.heureDebut}) à ${collabDisplayName}. Consigne : ${motifClean}`,
        severity: item.categorie === 'URGENT' ? 'CRITIQUE' : 'HAUTE',
        channel: 'PUSH',
        targetRoles: [targetCollab.role, currentUser.role],
        targetRegion: targetCollab.region || currentUser.region || 'National',
        targetModule: 'DASHBOARD',
        targetSubModule: 'dash_calendrier_personnel',
        referenceDoc: `CAL-DEL-${item.id}`,
        legalBase: 'Délégation directe depuis le Calendrier Personnel SIGEA-MEN'
      });
    } catch {
      // Ignore in SSR
    }

    // Journalisation d'audit non bloquante
    void AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DELEGATION_EVENEMENT_CALENDRIER',
      entite: 'CALENDRIER_PERSONNEL',
      entiteId: item.id,
      donneesApres: JSON.stringify({
        titre: item.titre,
        delegueA: collabDisplayName,
        collaborateurId: targetCollab.id,
        motif: motifClean
      }),
      statut: 'SUCCES'
    }).catch(() => undefined);

    setDelegatingItemId(null);
    triggerFeedback(`Événement transféré à ${collabDisplayName} (${targetCollab.structureNom}).`);
  };

  const handleRevokeDelegation = (item: PersonalCalendarItem) => {
    const prevCollab = item.delegueA;
    setItems(prev =>
      prev.map(entry =>
        entry.id === item.id ? { ...entry, delegueA: undefined } : entry
      )
    );
    if (prevCollab) {
      try {
        const targetStorageKey = `SIGEA_PERSONAL_CALENDAR_V1_${prevCollab.collaborateurId}`;
        const rawTarget = localStorage.getItem(targetStorageKey);
        if (rawTarget) {
          const parsedTarget: PersonalCalendarItem[] = JSON.parse(rawTarget);
          const delegatedCopyId = `CAL-DEL-${item.id}-${prevCollab.collaborateurId}`;
          localStorage.setItem(
            targetStorageKey,
            JSON.stringify(parsedTarget.filter(entry => entry.id !== delegatedCopyId))
          );
        }
      } catch {
        // ignore
      }
      triggerFeedback(`Délégation vers ${prevCollab.collaborateurNom} annulée.`);
    }
  };

  // Exporter le rapport imprimable PDF des événements de la semaine via ministerialPdfExport
  const handleExportWeeklyPdf = () => {
    const windowBounds = selectedDateISO
      ? getIsoWeekBounds(selectedDateISO)
      : { startISO: todayISO, endISO: addDaysISO(today, 6) };

    const weeklyEvents = [...items]
      .filter(item => {
        if (item.dateISO < windowBounds.startISO || item.dateISO > windowBounds.endISO) return false;
        if (categoryFilter !== 'ALL' && item.categorie !== categoryFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.dateISO !== b.dateISO) return a.dateISO.localeCompare(b.dateISO);
        return a.heureDebut.localeCompare(b.heureDebut);
      });

    const columns: MinisterialPdfColumn[] = [
      { header: 'Date', key: 'date', width: 24, align: 'left' },
      { header: 'Horaire', key: 'horaire', width: 22, align: 'center' },
      { header: 'Type & Catégorie', key: 'typeCategorie', width: 34, align: 'left' },
      { header: 'Intitulé & Lieu', key: 'intituleLieu', width: 80, align: 'left' },
      { header: 'Priorité & Statut', key: 'statut', width: 32, align: 'left' },
      { header: 'Délégation / Intervenants', key: 'delegation', width: 55, align: 'left' }
    ];

    const rows =
      weeklyEvents.length > 0
        ? weeklyEvents.map(ev => ({
            date: `${formatDateFr(ev.dateISO, todayISO)}\n(${formatNumericFr(ev.dateISO)})`,
            horaire: ev.heureFin ? `${ev.heureDebut} - ${ev.heureFin}` : ev.heureDebut,
            typeCategorie: `${ev.type === 'REUNION' ? 'Réunion' : 'Tâche'} · ${CALENDAR_CATEGORY_META[ev.categorie].label}`,
            intituleLieu: `${ev.titre} — Lieu : ${ev.lieu}`,
            statut: `${ev.priorite} · ${ev.terminee ? 'Terminée' : 'Planifiée'}`,
            delegation: ev.delegueA
              ? `Délégué à ${ev.delegueA.collaborateurNom} (${ev.delegueA.collaborateurStructure})`
              : ev.recuParDelegationDe
                ? `Reçu de ${ev.recuParDelegationDe}`
                : ev.participants || 'Titulaire du poste'
          }))
        : [
            {
              date: `${formatNumericFr(windowBounds.startISO)} - ${formatNumericFr(windowBounds.endISO)}`,
              horaire: '—',
              typeCategorie: 'Aucun événement',
              intituleLieu: 'Aucun événement enregistré sur la semaine sélectionnée',
              statut: '—',
              delegation: `${currentUser.prenom} ${currentUser.nom}`
            }
          ];

    exportTableToMinisterialPdf(
      'AGENDA HEBDOMADAIRE PERSONNEL — ÉVÉNEMENTS DE LA SEMAINE',
      rows,
      {
        subtitle: `Semaine du ${formatNumericFr(windowBounds.startISO)} au ${formatNumericFr(windowBounds.endISO)} · ${currentUser.prenom} ${currentUser.nom}`,
        category: 'CALENDRIER PERSONNEL & COORDINATION',
        referenceCode: `SIGEA-CAL-SEM-${windowBounds.startISO}`,
        legalBase: 'Circulaire Cabinet MEN · Planification hebdomadaire & Délégation des tâches',
        authorName: `${currentUser.prenom} ${currentUser.nom}`,
        authorRole: currentUser.roleLibelle,
        authorStructure: currentUser.structureNom,
        orientation: 'landscape',
        themeColor: 'EMERAUDE',
        columns,
        filtersApplied: {
          'Période couverte': `${formatNumericFr(windowBounds.startISO)} au ${formatNumericFr(windowBounds.endISO)}`,
          'Catégorie couleur':
            categoryFilter === 'ALL' ? 'Toutes catégories' : CALENDAR_CATEGORY_META[categoryFilter].label,
          'Rappels -15 min': autoReminderEnabled ? 'Activés' : 'Désactivés'
        },
        metrics: [
          { label: 'Événements semaine', value: weeklyEvents.length },
          { label: 'Réunions prévues', value: weeklyEvents.filter(e => e.type === 'REUNION').length },
          { label: 'Tâches assignées', value: weeklyEvents.filter(e => e.type === 'TACHE').length },
          {
            label: 'Événements délégués',
            value: weeklyEvents.filter(e => Boolean(e.delegueA)).length
          }
        ],
        notes: [
          'Document généré directement depuis le Calendrier Personnel du Tableau de Bord SIGEA-MEN.',
          'Les réunions actives déclenchent un rappel automatique 15 minutes avant l’heure programmée.'
        ],
        includeSeal: true,
        includeQrCode: true,
        includeSignature: true,
        signataireAutorite: `${currentUser.prenom} ${currentUser.nom}`,
        signataireTitre: currentUser.roleLibelle,
        filename: `SIGEA_Agenda_Semaine_${currentUser.id}_${windowBounds.startISO}.pdf`
      }
    );

    triggerFeedback(
      `Rapport PDF de la semaine (${weeklyEvents.length} événement(s)) généré via ministerialPdfExport.`
    );
  };

  return (
    <section
      id="section-calendrier-personnel"
      aria-label="Calendrier personnel des tâches et réunions à venir"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden w-full max-w-full scroll-mt-4"
    >
      {/* En-tête du widget */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 min-w-0">
            <CalendarDays
              className="w-5 h-5 shrink-0"
              style={{ color: theme.colors.accentPrimary }}
            />
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
              Mon Calendrier Personnel — Tâches &amp; Réunions à Venir
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {currentUser.prenom} {currentUser.nom}
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentUser.roleLibelle}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{stats.todayCount} aujourd’hui</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {stats.reunionsUpcoming} réunions, {stats.tachesPending} tâches à faire
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleAutoReminders}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              autoReminderEnabled
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title="Activer ou désactiver les rappels automatiques 15 minutes avant chaque réunion"
          >
            {autoReminderEnabled ? (
              <BellRing className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <BellOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>Rappels -15 min : {autoReminderEnabled ? 'Actifs' : 'Désactivés'}</span>
          </button>

          <button
            type="button"
            onClick={handleTestMeetingReminder}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
            title="Envoyer immédiatement une notification de rappel 15 min avant la prochaine réunion"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Tester rappel</span>
          </button>

          <button
            type="button"
            onClick={handleExportWeeklyPdf}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
            title="Générer un rapport PDF officiel et imprimable des événements de la semaine"
          >
            <FileDown className="w-3.5 h-3.5 shrink-0" />
            <span>Exporter en PDF</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAddForDate()}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:brightness-105"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Planifier</span>
          </button>

          {onNavigateToModule && (
            <button
              type="button"
              onClick={() => onNavigateToModule('AGENDA_EVENEMENTIEL', 'age_agenda')}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title="Ouvrir le module complet Agenda Événementiel"
            >
              <span>Agenda complet</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* Bannière d'alerte automatique 15 minutes avant une réunion */}
      {activeReminderBanner && (
        <div
          role="alert"
          className="px-4 sm:px-5 py-2.5 bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <BellRing className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              <span className="font-bold text-amber-950 dark:text-amber-100 tabular-nums">
                Rappel réunion dans {activeReminderBanner.minutesLeft} min :
              </span>{' '}
              <span className="font-semibold text-amber-900 dark:text-amber-200">
                {activeReminderBanner.titre}
              </span>
              <span className="text-amber-800 dark:text-amber-300">
                {' '}· {activeReminderBanner.heureDebut} · {activeReminderBanner.lieu} ·{' '}
                {CALENDAR_CATEGORY_META[activeReminderBanner.categorie].label}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveReminderBanner(null)}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer shrink-0 self-start sm:self-auto whitespace-nowrap"
          >
            Accuser réception
          </button>
        </div>
      )}

      {/* Bandeau d'état prochain rappel planifié si aucune alerte active */}
      {!activeReminderBanner && autoReminderEnabled && nextMeetingCountdown && (
        <div className="px-4 sm:px-5 py-1.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              Prochaine réunion surveillée : <strong className="text-slate-800 dark:text-slate-100">{nextMeetingCountdown.titre}</strong>
            </span>
          </span>
          <span className="tabular-nums font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
            {nextMeetingCountdown.minutesLeft <= 60
              ? `Dans ${nextMeetingCountdown.minutesLeft} min (notification auto à -15 min)`
              : 'Notification automatique programmée 15 min avant'}
          </span>
        </div>
      )}

      {/* Message de confirmation */}
      {feedbackNotice && (
        <div className="px-4 sm:px-5 py-2 bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{feedbackNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackNotice(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
            aria-label="Fermer la notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Formulaire inline d'ajout */}
      {isAddFormOpen && (
        <form
          onSubmit={handleAddSubmit}
          className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              Nouvelle entrée dans votre agenda personnel
            </h4>
            <button
              type="button"
              onClick={() => {
                setIsAddFormOpen(false);
                setFormError(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>Fermer</span>
            </button>
          </div>

          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Intitulé de la tâche ou réunion
              </label>
              <input
                type="text"
                value={newTitre}
                onChange={e => setNewTitre(e.target.value)}
                placeholder="Ex : Réunion comité budgétaire DRFM"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Type
              </label>
              <select
                value={newType}
                onChange={e => setNewType(e.target.value as PersonalCalendarItemType)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="REUNION">Réunion (rappel -15 min)</option>
                <option value="TACHE">Tâche personnelle</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Catégorie couleur
              </label>
              <select
                value={newCategorie}
                onChange={e => setNewCategorie(e.target.value as PersonalCalendarCategory)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="URGENT">Urgent</option>
                <option value="ADMINISTRATIF">Administratif</option>
                <option value="PEDAGOGIQUE">Pédagogique</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={newDateISO}
                onChange={e => setNewDateISO(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Horaire (début · fin)
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="time"
                  value={newHeureDebut}
                  onChange={e => setNewHeureDebut(e.target.value)}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums"
                />
                <input
                  type="time"
                  value={newHeureFin}
                  onChange={e => setNewHeureFin(e.target.value)}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <input
                type="text"
                value={newLieu}
                onChange={e => setNewLieu(e.target.value)}
                placeholder="Lieu ou lien de visioconférence"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
              <select
                value={newPriorite}
                onChange={e => setNewPriorite(e.target.value as PersonalCalendarPriority)}
                aria-label="Priorité"
                className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="NORMALE">Priorité normale</option>
                <option value="HAUTE">Priorité haute</option>
                <option value="CRITIQUE">Priorité critique</option>
              </select>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsAddFormOpen(false);
                  setFormError(null);
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-white font-semibold cursor-pointer hover:brightness-105 whitespace-nowrap"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Corps en 2 colonnes : Calendrier Mensuel + Liste des Tâches & Réunions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Colonne Gauche (5/12) : Calendrier Mensuel Interactif */}
        <div className="lg:col-span-5 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {MONTHS_FR[viewMonth]} <span className="tabular-nums">{viewYear}</span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleJumpToday}
                className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Aujourd’hui
              </button>
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Mois précédent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Mois suivant"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {WEEKDAYS_FR.map(dayName => (
              <div key={dayName} className="py-1">
                {dayName}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map(cell => {
              const dayStats = itemsByDate[cell.dateISO];
              const isToday = cell.dateISO === todayISO;
              const isSelected = selectedDateISO === cell.dateISO;
              const isDropTarget = dragOverDateISO === cell.dateISO;

              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  onClick={() =>
                    setSelectedDateISO(prev => (prev === cell.dateISO ? null : cell.dateISO))
                  }
                  onDragOver={e => {
                    if (!draggedItemId) return;
                    e.preventDefault();
                    setDragOverDateISO(cell.dateISO);
                  }}
                  onDragLeave={() => {
                    if (dragOverDateISO === cell.dateISO) setDragOverDateISO(null);
                  }}
                  onDrop={e => handleDropOnDate(e, cell.dateISO)}
                  style={
                    isSelected
                      ? { backgroundColor: theme.colors.accentPrimary, color: '#ffffff', borderColor: theme.colors.accentPrimary }
                      : isToday
                        ? { borderColor: theme.colors.accentPrimary }
                        : undefined
                  }
                  className={`min-h-[42px] rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer tabular-nums text-xs ${
                    isDropTarget
                      ? 'ring-2 ring-amber-500 bg-amber-50 dark:bg-amber-950/60 border-amber-500 font-bold'
                      : isSelected
                        ? 'font-bold shadow-2xs'
                        : isToday
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 font-bold text-slate-900 dark:text-slate-100'
                          : cell.inCurrentMonth
                            ? 'border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                            : 'border-transparent text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                  title={
                    dayStats
                      ? `${dayStats.urgent} urgent(s), ${dayStats.administratif} administratif(s), ${dayStats.pedagogique} pédagogique(s) — Déposez ici pour replanifier`
                      : `Aucune entrée le ${cell.dateISO} — Déposez ici pour replanifier`
                  }
                >
                  <span>{cell.dayNum}</span>
                  {dayStats && dayStats.total > 0 && (
                    <span className="flex items-center gap-1 h-1.5">
                      {dayStats.urgent > 0 && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-rose-200' : CALENDAR_CATEGORY_META.URGENT.dotClass
                          }`}
                        />
                      )}
                      {dayStats.administratif > 0 && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-blue-200' : CALENDAR_CATEGORY_META.ADMINISTRATIF.dotClass
                          }`}
                        />
                      )}
                      {dayStats.pedagogique > 0 && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-emerald-200' : CALENDAR_CATEGORY_META.PEDAGOGIQUE.dotClass
                          }`}
                        />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Légende par couleur de catégorie */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${CALENDAR_CATEGORY_META.URGENT.dotClass}`} />
                <span>Urgent</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${CALENDAR_CATEGORY_META.ADMINISTRATIF.dotClass}`} />
                <span>Administratif</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${CALENDAR_CATEGORY_META.PEDAGOGIQUE.dotClass}`} />
                <span>Pédagogique</span>
              </span>
            </div>
            {selectedDateISO ? (
              <button
                type="button"
                onClick={() => setSelectedDateISO(null)}
                className="font-semibold hover:underline cursor-pointer whitespace-nowrap"
                style={{ color: isDarkMode ? '#fbbf24' : theme.colors.accentPrimary }}
              >
                Voir tout à venir
              </button>
            ) : (
              <span>Glissez un événement sur une date pour déplacer</span>
            )}
          </div>

          {/* Histogramme Recharts : Charge de travail hebdomadaire par type */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <BarChart3
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.colors.accentPrimary }}
                />
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Charge hebdomadaire par type
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  <strong className="text-blue-700 dark:text-blue-300">{weeklyTotals.reunions}</strong> réunions
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="text-emerald-700 dark:text-emerald-300">{weeklyTotals.taches}</strong> tâches
                </span>
              </div>
            </div>

            <div className="w-full h-[185px] min-w-0 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-2">
              <ResponsiveContainer width="100%" height={168} minWidth={0}>
                <BarChart
                  data={weeklyWorkloadData}
                  margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDarkMode ? '#334155' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fontSize: 10, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: isDarkMode ? '#cbd5e1' : '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: isDarkMode ? 'rgba(51,65,85,0.35)' : 'rgba(226,232,240,0.45)' }}
                    contentStyle={{
                      backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                      borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                      borderRadius: '10px',
                      fontSize: '11px',
                      color: isDarkMode ? '#f1f5f9' : '#0f172a'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '2px' }} />
                  <Bar
                    dataKey="reunions"
                    name="Réunions"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                  />
                  <Bar
                    dataKey="taches"
                    name="Tâches"
                    fill="#0D8738"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Colonne Droite (7/12) : Filtres rapides + Tâches & Réunions à Venir */}
        <div className="lg:col-span-7 p-4 sm:p-5 flex flex-col gap-3 min-w-0">
          {/* Barre de filtres sans défilement horizontal */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label="Filtrer par type d'entrée"
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-full"
              >
                {(
                  [
                    { id: 'ALL', label: `Tout (${stats.totalUpcoming})` },
                    { id: 'REUNION', label: `Réunions (${stats.reunionsUpcoming})` },
                    { id: 'TACHE', label: 'Tâches' },
                    { id: 'TODO', label: `À faire (${stats.tachesPending})` }
                  ] as const
                ).map(tab => {
                  const active = typeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTypeFilter(tab.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-52 shrink-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>
            </div>

            {/* Sélecteur de catégories pour filtrage rapide par couleur */}
            <div
              role="group"
              aria-label="Filtrage rapide par catégorie couleur"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Catégorie :
              </span>
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  categoryFilter === 'ALL'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Toutes ({stats.totalUpcoming})
              </button>
              {(['URGENT', 'ADMINISTRATIF', 'PEDAGOGIQUE'] as PersonalCalendarCategory[]).map(cat => {
                const meta = CALENDAR_CATEGORY_META[cat];
                const isActive = categoryFilter === cat;
                const count = stats.byCategory[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(prev => (prev === cat ? 'ALL' : cat))}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums ${
                      isActive
                        ? meta.activeBtnClass
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isActive ? 'bg-white' : meta.dotClass
                      }`}
                    />
                    <span>
                      {meta.label} ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDateISO && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Filtre actif : {formatDateFr(selectedDateISO, todayISO)} ({selectedDateISO})
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenAddForDate(selectedDateISO)}
                  className="font-semibold hover:underline cursor-pointer whitespace-nowrap"
                  style={{ color: isDarkMode ? '#34d399' : theme.colors.accentPrimary }}
                >
                  + Ajouter à cette date
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDateISO(null)}
                  className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                >
                  Réinitialiser
                </button>
              </div>
            </div>
          )}

          {/* Zone de dépôt hebdomadaire (glisser-déposer rapide sur les 7 jours de la semaine) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold">
                Emploi du temps de la semaine · Glisser un événement sur un jour pour réorganiser
              </span>
              {draggedItemId && (
                <span className="font-bold text-amber-700 dark:text-amber-300">
                  Déposez sur un jour ou un autre événement
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-1.5">
              {weeklyWorkloadData.map(day => {
                const isSelectedDay = selectedDateISO === day.dateISO;
                const isDropActive = dragOverDateISO === day.dateISO;
                return (
                  <button
                    key={day.dateISO}
                    type="button"
                    onClick={() =>
                      setSelectedDateISO(prev => (prev === day.dateISO ? null : day.dateISO))
                    }
                    onDragOver={e => {
                      if (!draggedItemId) return;
                      e.preventDefault();
                      setDragOverDateISO(day.dateISO);
                    }}
                    onDragLeave={() => {
                      if (dragOverDateISO === day.dateISO) setDragOverDateISO(null);
                    }}
                    onDrop={e => handleDropOnDate(e, day.dateISO)}
                    className={`px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer tabular-nums ${
                      isDropActive
                        ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-50 dark:bg-amber-950/60'
                        : isSelectedDay
                          ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                    title={`Déposer ici pour déplacer au ${day.dayNumLabel}`}
                  >
                    <div className="text-[10.5px] font-bold truncate">{day.shortLabel}</div>
                    <div
                      className={`text-[10px] ${
                        isSelectedDay
                          ? 'text-slate-200 dark:text-slate-700'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {day.total} év.
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Liste des événements & tâches (code couleur dynamique par catégorie + drag-and-drop) */}
          {filteredUpcomingItems.length === 0 ? (
            <div className="py-10 px-4 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-xl space-y-3">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Aucune tâche ni réunion correspondante
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {selectedDateISO
                  ? `Votre planning est libre pour le ${selectedDateISO}. Vous pouvez planifier une réunion ou revenir à la vue complète à venir.`
                  : 'Aucune entrée ne correspond aux critères actuels de catégorie, recherche ou filtre.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenAddForDate(selectedDateISO || todayISO)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Planifier une entrée
                </button>
                {(selectedDateISO || typeFilter !== 'ALL' || categoryFilter !== 'ALL' || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDateISO(null);
                      setTypeFilter('ALL');
                      setCategoryFilter('ALL');
                      setSearchQuery('');
                    }}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    Afficher tout à venir
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredUpcomingItems.map(item => {
                const isReunion = item.type === 'REUNION';
                const catMeta = CALENDAR_CATEGORY_META[item.categorie];
                const isDragging = draggedItemId === item.id;
                const isDropHover = dragOverItemId === item.id && draggedItemId !== item.id;
                const priorityLabel =
                  item.priorite === 'CRITIQUE'
                    ? 'Critique'
                    : item.priorite === 'HAUTE'
                      ? 'Haute'
                      : 'Normale';

                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={e => handleDragStartItem(e, item.id)}
                    onDragEnd={handleDragEndItem}
                    onDragOver={e => {
                      if (!draggedItemId || draggedItemId === item.id) return;
                      e.preventDefault();
                      setDragOverItemId(item.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverItemId === item.id) setDragOverItemId(null);
                    }}
                    onDrop={e => handleDropOnItem(e, item.id)}
                    className={`rounded-xl border transition-all ${catMeta.rowSurfaceClass} ${
                      isDragging ? 'opacity-50 ring-2 ring-amber-500' : ''
                    } ${isDropHover ? 'ring-2 ring-amber-500 translate-y-0.5' : ''}`}
                  >
                    <div
                      className={`px-3.5 py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                        item.terminee ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span
                          className="mt-0.5 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing shrink-0"
                          title="Glisser pour déplacer vers un autre jour ou réordonner"
                          aria-hidden="true"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleDone(item.id)}
                          className="mt-0.5 text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors cursor-pointer shrink-0"
                          title={item.terminee ? 'Marquer comme à faire' : 'Marquer comme terminée'}
                          aria-label={item.terminee ? 'Marquer comme à faire' : 'Marquer comme terminée'}
                        >
                          {item.terminee ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1 space-y-1">
                          {/* Kicker typographique propre sans pillules */}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 font-bold">
                              <span className={`w-2 h-2 rounded-full ${catMeta.dotClass}`} />
                              <span className={catMeta.textClass}>{catMeta.label}</span>
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {isReunion ? 'Réunion' : 'Tâche'}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                              {formatDateFr(item.dateISO, todayISO)}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="text-slate-600 dark:text-slate-300 font-mono tabular-nums inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              {item.heureDebut}
                              {item.heureFin ? `–${item.heureFin}` : ''}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="text-slate-500 dark:text-slate-400">
                              Priorité {priorityLabel}
                            </span>
                          </div>

                          <div
                            className={`text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100 ${
                              item.terminee ? 'line-through' : ''
                            }`}
                          >
                            {item.titre}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1 min-w-0 truncate">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.lieu}</span>
                            </span>
                            {item.participants && (
                              <span className="truncate">Participants : {item.participants}</span>
                            )}
                            {item.lienVisio && (
                              <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-medium">
                                <Video className="w-3 h-3 shrink-0" />
                                <span>Visio configurée</span>
                              </span>
                            )}
                            {isReunion && autoReminderEnabled && !item.terminee && (
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                                <BellRing className="w-3 h-3 shrink-0" />
                                <span>Rappel -15 min</span>
                              </span>
                            )}
                            {item.delegueA && (
                              <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-semibold">
                                <UserCheck className="w-3 h-3 shrink-0" />
                                <span>
                                  Délégué à {item.delegueA.collaborateurNom}
                                  {item.delegueA.motif ? ` (${item.delegueA.motif})` : ''}
                                </span>
                              </span>
                            )}
                            {item.recuParDelegationDe && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                                <UserCheck className="w-3 h-3 shrink-0" />
                                <span>Reçu par délégation de {item.recuParDelegationDe}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions directes + Sélecteur rapide de catégorie + Délégation */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0 pt-0.5 pl-7 sm:pl-0">
                        <select
                          value={item.categorie}
                          onChange={e =>
                            handleChangeItemCategory(item.id, e.target.value as PersonalCalendarCategory)
                          }
                          aria-label={`Changer la catégorie de ${item.titre}`}
                          className={`px-2 py-1 rounded-md border text-[11px] font-semibold bg-white dark:bg-slate-900 cursor-pointer ${catMeta.borderClass} ${catMeta.textClass}`}
                        >
                          <option value="URGENT">Urgent</option>
                          <option value="ADMINISTRATIF">Administratif</option>
                          <option value="PEDAGOGIQUE">Pédagogique</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => handleOpenDelegate(item)}
                          className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                            delegatingItemId === item.id || item.delegueA
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          title="Transférer ou déléguer cet événement à un collaborateur"
                        >
                          <Send className="w-3 h-3 shrink-0" />
                          <span>{item.delegueA ? 'Réassigner' : 'Déléguer'}</span>
                        </button>

                        {item.delegueA && (
                          <button
                            type="button"
                            onClick={() => handleRevokeDelegation(item)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                            title="Annuler la délégation de cet événement"
                            aria-label="Annuler la délégation"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {item.targetModuleId && onNavigateToModule && (
                          <button
                            type="button"
                            onClick={() => onNavigateToModule(item.targetModuleId!)}
                            className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                            title="Ouvrir le module métier associé"
                          >
                            <span>Ouvrir</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" />
                          </button>
                        )}
                        {item.estPersonnalise && (
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Supprimer cette entrée"
                            aria-label="Supprimer cette entrée"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Panneau inline de délégation à un collaborateur */}
                    {delegatingItemId === item.id && (
                      <form
                        onSubmit={e => handleConfirmDelegate(e, item)}
                        className="mx-3.5 mb-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                            <Send className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            <span>
                              Transférer « {item.titre} » à un collaborateur
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setDelegatingItemId(null)}
                            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                            aria-label="Fermer le panneau de délégation"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Collaborateur destinataire
                            </label>
                            <select
                              value={delegateTargetId}
                              onChange={e => setDelegateTargetId(e.target.value)}
                              aria-label="Collaborateur destinataire"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs"
                            >
                              {collaborators.map(collab => (
                                <option key={collab.id} value={collab.id}>
                                  {collab.prenom} {collab.nom} — {collab.structureNom} ({collab.region})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Consigne ou motif du transfert
                            </label>
                            <input
                              type="text"
                              value={delegateMotif}
                              onChange={e => setDelegateMotif(e.target.value)}
                              placeholder="Ex : Représentation et compte-rendu sous 24h"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDelegatingItemId(null)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded-lg text-white font-semibold cursor-pointer hover:brightness-105 flex items-center gap-1.5 whitespace-nowrap"
                            style={{ backgroundColor: theme.colors.accentPrimary }}
                          >
                            <Send className="w-3.5 h-3.5 shrink-0" />
                            <span>Confirmer le transfert</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
