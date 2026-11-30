import { GlobalAlertItem, NotificationItem, SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export type NotificationImportanceThreshold =
  | 'ALL'
  | 'NORMALE_AND_ABOVE'
  | 'HAUTE_AND_ABOVE'
  | 'CRITIQUE_ONLY';

export interface NotificationModuleOption {
  id: string;
  label: string;
  group: 'PILOTAGE' | 'TERRAIN_SCOLARITE' | 'RESSOURCES' | 'TECHNIQUE';
}

export const NOTIFICATION_MODULE_OPTIONS: NotificationModuleOption[] = [
  { id: 'CRISES_URGENCE', label: 'Crises, Urgences & ESU', group: 'PILOTAGE' },
  { id: 'WORKFLOWS', label: 'Workflows & Circuits', group: 'PILOTAGE' },
  { id: 'ACTES_REGALIENS', label: 'Actes Régaliens & Parapheur', group: 'PILOTAGE' },
  { id: 'DASHBOARD', label: 'Tableau de Bord & Échéances', group: 'PILOTAGE' },
  { id: 'ASSIDUITE_DECROCHAGE', label: 'Assiduité & Décrochage', group: 'TERRAIN_SCOLARITE' },
  { id: 'BANQUE_EPREUVES', label: 'Évaluations & Épreuves', group: 'TERRAIN_SCOLARITE' },
  { id: 'INSPECTION', label: 'Inspection & CAPED', group: 'TERRAIN_SCOLARITE' },
  { id: 'AFFECTATION_ELEVES', label: 'Scolarité & Affectations', group: 'TERRAIN_SCOLARITE' },
  { id: 'CANTINES_NUTRITION', label: 'Cantines & Nutrition PAM', group: 'RESSOURCES' },
  { id: 'STAFF_ETABLISSEMENT', label: 'Personnel & Staffing RH', group: 'RESSOURCES' },
  { id: 'FINANCES_MATERIEL', label: 'Finances & Mandats LOLF', group: 'RESSOURCES' },
  { id: 'INFRASTRUCTURES', label: 'Infrastructures & DIES', group: 'RESSOURCES' },
  { id: 'MDM', label: 'Référentiel MDM & Doublons', group: 'TECHNIQUE' },
  { id: 'AUDIT', label: 'Audit & Intégrité WORM', group: 'TECHNIQUE' },
  { id: 'INTEROPERABILITE', label: 'Interopérabilité & Trésor', group: 'TECHNIQUE' },
  { id: 'ADMIN_PLATEFORME', label: 'Administration Système DSI', group: 'TECHNIQUE' },
];

export interface UserNotificationFilterPreferences {
  filterEnabled: boolean;
  minimumImportance: NotificationImportanceThreshold;
  filterByModules: boolean;
  allowedModules: string[];
  hideReadInFeed: boolean;
  quietModeNonCritical: boolean;
  updatedAt?: string;
}

const STORAGE_KEY_PREFIX = 'sigea_user_notif_filter_prefs_v1_';
const PREFS_UPDATED_EVENT = 'sigea:notification_preferences_updated';

const DEFAULT_PREFERENCES: UserNotificationFilterPreferences = {
  filterEnabled: true,
  minimumImportance: 'ALL',
  filterByModules: false,
  allowedModules: NOTIFICATION_MODULE_OPTIONS.map((m) => m.id),
  hideReadInFeed: false,
  quietModeNonCritical: false,
};

function getImportanceRank(rawSeverity?: string): number {
  const s = (rawSeverity || 'INFO').toUpperCase();
  if (s === 'CRITIQUE' || s === 'EXTREME') return 4;
  if (s === 'HAUTE' || s === 'URGENT' || s === 'MAJEURE') return 3;
  if (s === 'NORMALE' || s === 'ATTENTION' || s === 'MOYENNE') return 2;
  return 1; // INFO, BASSE, INFORMATIF
}

function getMinimumRank(threshold: NotificationImportanceThreshold): number {
  switch (threshold) {
    case 'CRITIQUE_ONLY':
      return 4;
    case 'HAUTE_AND_ABOVE':
      return 3;
    case 'NORMALE_AND_ABOVE':
      return 2;
    case 'ALL':
    default:
      return 1;
  }
}

export class UserNotificationPreferencesService {
  private static getStorageKey(userId?: string): string {
    return `${STORAGE_KEY_PREFIX}${userId || 'default'}`;
  }

  static getDefaultPreferences(): UserNotificationFilterPreferences {
    return {
      ...DEFAULT_PREFERENCES,
      allowedModules: [...DEFAULT_PREFERENCES.allowedModules],
    };
  }

  static getPreferences(userId?: string): UserNotificationFilterPreferences {
    if (typeof window === 'undefined') return this.getDefaultPreferences();
    try {
      const raw = window.localStorage.getItem(this.getStorageKey(userId));
      if (!raw) return this.getDefaultPreferences();
      const parsed = JSON.parse(raw);
      return {
        filterEnabled: parsed?.filterEnabled !== undefined ? Boolean(parsed.filterEnabled) : true,
        minimumImportance: parsed?.minimumImportance || 'ALL',
        filterByModules: Boolean(parsed?.filterByModules),
        allowedModules: Array.isArray(parsed?.allowedModules)
          ? parsed.allowedModules
          : this.getDefaultPreferences().allowedModules,
        hideReadInFeed: Boolean(parsed?.hideReadInFeed),
        quietModeNonCritical: Boolean(parsed?.quietModeNonCritical),
        updatedAt: parsed?.updatedAt,
      };
    } catch {
      return this.getDefaultPreferences();
    }
  }

  static savePreferences(
    user: SIGEAUser,
    prefs: UserNotificationFilterPreferences
  ): UserNotificationFilterPreferences {
    const normalized: UserNotificationFilterPreferences = {
      ...prefs,
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(this.getStorageKey(user.id), JSON.stringify(normalized));
      } catch {
        // Ignore storage error
      }
      window.dispatchEvent(
        new CustomEvent(PREFS_UPDATED_EVENT, { detail: { userId: user.id, prefs: normalized } })
      );
    }

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'MAJ_PREFERENCES_FILTRAGE_NOTIFICATIONS',
      entite: 'USER_NOTIFICATION_PREFERENCES',
      entiteId: user.id,
      donneesApres: JSON.stringify({
        minimumImportance: normalized.minimumImportance,
        filterByModules: normalized.filterByModules,
        allowedModulesCount: normalized.allowedModules.length,
        hideReadInFeed: normalized.hideReadInFeed,
      }),
      statut: 'SUCCES',
    });

    return normalized;
  }

  static resetPreferences(user: SIGEAUser): UserNotificationFilterPreferences {
    return this.savePreferences(user, this.getDefaultPreferences());
  }

  static isActiveFiltering(prefs: UserNotificationFilterPreferences): boolean {
    if (!prefs.filterEnabled) return false;
    return (
      prefs.minimumImportance !== 'ALL' ||
      prefs.filterByModules ||
      prefs.hideReadInFeed
    );
  }

  static matchesGlobalAlert(
    alert: GlobalAlertItem,
    prefs: UserNotificationFilterPreferences
  ): boolean {
    if (!prefs.filterEnabled) return true;

    if (prefs.hideReadInFeed && alert.isRead) return false;

    const minRank = getMinimumRank(prefs.minimumImportance);
    const alertRank = getImportanceRank(alert.severity);
    if (alertRank < minRank) return false;

    if (prefs.filterByModules) {
      const mod = (alert.targetModule || '').toUpperCase();
      if (mod && !prefs.allowedModules.includes(mod)) {
        return false;
      }
    }

    return true;
  }

  static matchesNotificationItem(
    item: NotificationItem,
    prefs: UserNotificationFilterPreferences
  ): boolean {
    if (!prefs.filterEnabled) return true;
    if (prefs.hideReadInFeed && item.lu) return false;

    const minRank = getMinimumRank(prefs.minimumImportance);
    const itemRank = getImportanceRank(item.urgence);
    if (itemRank < minRank) return false;

    if (prefs.filterByModules && item.lienAction) {
      const mod = item.lienAction.toUpperCase();
      if (!prefs.allowedModules.includes(mod)) {
        return false;
      }
    }

    return true;
  }

  static matchesCentralAlert(
    moduleId: string,
    criticite: string,
    estLue: boolean,
    prefs: UserNotificationFilterPreferences
  ): boolean {
    if (!prefs.filterEnabled) return true;
    if (prefs.hideReadInFeed && estLue) return false;

    const minRank = getMinimumRank(prefs.minimumImportance);
    const itemRank = getImportanceRank(criticite);
    if (itemRank < minRank) return false;

    if (prefs.filterByModules && moduleId) {
      if (!prefs.allowedModules.includes(moduleId.toUpperCase())) {
        return false;
      }
    }

    return true;
  }

  static subscribe(listener: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const handler = () => listener();
    window.addEventListener(PREFS_UPDATED_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }
}
