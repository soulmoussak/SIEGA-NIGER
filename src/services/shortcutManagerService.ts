/**
 * shortcutManagerService.ts
 * Service centralisé de gestion et personnalisation des raccourcis clavier applicatifs (SIGEA Niger).
 * Permet aux utilisateurs et administrateurs de reconfigurer dynamiquement les raccourcis
 * (ex: modifier Ctrl+M pour la messagerie vers une combinaison personnalisée),
 * avec validation anti-collision et persistance locale (localStorage).
 */

export interface KeyBinding {
  key: string;            // Ex: 'm', 'k', 'b', 'Enter', 'Escape'
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
}

export interface ShortcutDefinition {
  id: string;
  label: string;
  description: string;
  category: 'NAVIGATION' | 'OUTILS' | 'ACCESSIBILITE' | 'SYSTEME';
  defaultBinding: KeyBinding;
  currentBinding: KeyBinding;
  isCustomized: boolean;
}

const STORAGE_KEY = 'SIGEA_KEYBOARD_SHORTCUTS_V1';

const DEFAULT_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: 'OPEN_MESSAGING',
    label: 'Ouvrir la Messagerie Officielle',
    description: 'Accès direct aux télégrammes et échanges ministériels sécurisés',
    category: 'NAVIGATION',
    defaultBinding: { key: 'm', ctrlKey: true },
    currentBinding: { key: 'm', ctrlKey: true },
    isCustomized: false
  },
  {
    id: 'OPEN_COMMAND_PALETTE',
    label: 'Palette de Commande Rapide',
    description: 'Recherche globale d\'acteurs, modules et actions républicaines',
    category: 'NAVIGATION',
    defaultBinding: { key: 'k', ctrlKey: true },
    currentBinding: { key: 'k', ctrlKey: true },
    isCustomized: false
  },
  {
    id: 'OPEN_DASHBOARD',
    label: 'Tableau de Bord Exécutif',
    description: 'Vue d\'ensemble républicaine et indicateurs prioritaires',
    category: 'NAVIGATION',
    defaultBinding: { key: 'b', ctrlKey: true },
    currentBinding: { key: 'b', ctrlKey: true },
    isCustomized: false
  },
  {
    id: 'TOGGLE_FOCUS_IA',
    label: 'Basculer le Mode Focus IA',
    description: 'Masque les éléments périphériques pour alléger la charge cognitive',
    category: 'OUTILS',
    defaultBinding: { key: 'f', altKey: true },
    currentBinding: { key: 'f', altKey: true },
    isCustomized: false
  },
  {
    id: 'TOGGLE_DARK_MODE',
    label: 'Basculer le Mode Sombre / Clair',
    description: 'Active la palette sombre à contraste élevé conforme aux normes d\'accessibilité',
    category: 'ACCESSIBILITE',
    defaultBinding: { key: 'd', altKey: true },
    currentBinding: { key: 'd', altKey: true },
    isCustomized: false
  },
  {
    id: 'TOGGLE_FULLSCREEN',
    label: 'Mode Plein Écran',
    description: 'Maximise l\'espace de travail pour les séances de travail intensives',
    category: 'SYSTEME',
    defaultBinding: { key: 'Enter', altKey: true },
    currentBinding: { key: 'Enter', altKey: true },
    isCustomized: false
  },
  {
    id: 'OPEN_WORKSPACE',
    label: 'Espace de Travail (Workspace)',
    description: 'Retour immédiat à la bannette des décisions et organigramme',
    category: 'NAVIGATION',
    defaultBinding: { key: 'w', altKey: true },
    currentBinding: { key: 'w', altKey: true },
    isCustomized: false
  },
  {
    id: 'OPEN_DATA_SNAPSHOT',
    label: 'Snapshot & Archivage de Données',
    description: 'Génère un export chiffré JSON ou CSV de l\'état actuel',
    category: 'OUTILS',
    defaultBinding: { key: 's', altKey: true },
    currentBinding: { key: 's', altKey: true },
    isCustomized: false
  },
  {
    id: 'OPEN_STRATEGIC_DECISION',
    label: 'Support Décision Stratégique',
    description: 'Tableau de bord macro-sectoriel des KPI présidentiels et ministériels',
    category: 'NAVIGATION',
    defaultBinding: { key: 'c', altKey: true },
    currentBinding: { key: 'c', altKey: true },
    isCustomized: false
  },
  {
    id: 'CLOSE_MODAL',
    label: 'Fermer la Fenêtre Active / Modal',
    description: 'Ferme les palettes, fenêtres modales et menus déroulants',
    category: 'SYSTEME',
    defaultBinding: { key: 'Escape' },
    currentBinding: { key: 'Escape' },
    isCustomized: false
  }
];

export class ShortcutManagerService {
  /**
   * Récupère la liste de tous les raccourcis configurés
   */
  public static getShortcuts(): ShortcutDefinition[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return DEFAULT_SHORTCUTS;

      const parsed: Record<string, KeyBinding> = JSON.parse(stored);
      return DEFAULT_SHORTCUTS.map(def => {
        if (parsed[def.id]) {
          return {
            ...def,
            currentBinding: parsed[def.id],
            isCustomized: !this.areBindingsEqual(def.defaultBinding, parsed[def.id])
          };
        }
        return def;
      });
    } catch (err) {
      console.warn('[ShortcutManager] Erreur lecture localStorage, fallback par défaut', err);
      return DEFAULT_SHORTCUTS;
    }
  }

  /**
   * Formate une combinaison de touches en chaîne lisible (ex: "Ctrl + M", "Alt + F")
   */
  public static formatBinding(binding: KeyBinding): string {
    const parts: string[] = [];
    if (binding.ctrlKey) parts.push('Ctrl');
    if (binding.altKey) parts.push('Alt');
    if (binding.shiftKey) parts.push('Shift');
    if (binding.metaKey) parts.push('Cmd/Win');

    let displayKey = binding.key;
    if (displayKey === ' ') displayKey = 'Espace';
    else if (displayKey === 'Escape') displayKey = 'Échap';
    else if (displayKey === 'Enter') displayKey = 'Entrée';
    else if (displayKey.length === 1) displayKey = displayKey.toUpperCase();

    parts.push(displayKey);
    return parts.join(' + ');
  }

  /**
   * Convertit un événement KeyboardEvent en KeyBinding normalisé
   */
  public static parseEventToBinding(e: KeyboardEvent): KeyBinding | null {
    // Ne pas enregistrer une touche modificatrice isolée
    const modifierKeys = ['Control', 'Alt', 'Shift', 'Meta', 'AltGraph'];
    if (modifierKeys.includes(e.key)) {
      return null;
    }

    return {
      key: e.key,
      ctrlKey: e.ctrlKey || undefined,
      altKey: e.altKey || undefined,
      shiftKey: e.shiftKey || undefined,
      metaKey: e.metaKey || undefined
    };
  }

  /**
   * Vérifie si deux KeyBindings sont identiques
   */
  public static areBindingsEqual(a: KeyBinding, b: KeyBinding): boolean {
    const keyA = (a.key || '').toLowerCase();
    const keyB = (b.key || '').toLowerCase();
    return (
      keyA === keyB &&
      Boolean(a.ctrlKey) === Boolean(b.ctrlKey) &&
      Boolean(a.altKey) === Boolean(b.altKey) &&
      Boolean(a.shiftKey) === Boolean(b.shiftKey) &&
      Boolean(a.metaKey) === Boolean(b.metaKey)
    );
  }

  /**
   * Détecte si une combinaison de touches est déjà assignée à un autre raccourci
   */
  public static checkCollision(binding: KeyBinding, targetActionId: string): ShortcutDefinition | null {
    const shortcuts = this.getShortcuts();
    for (const sc of shortcuts) {
      if (sc.id !== targetActionId && this.areBindingsEqual(sc.currentBinding, binding)) {
        return sc;
      }
    }
    return null;
  }

  /**
   * Met à jour et sauvegarde une nouvelle combinaison de touches pour une action donnée
   */
  public static updateShortcut(actionId: string, newBinding: KeyBinding): { success: boolean; collisionWith?: string; error?: string } {
    if (!newBinding || !newBinding.key) {
      return { success: false, error: 'Touche invalide.' };
    }

    const collision = this.checkCollision(newBinding, actionId);
    if (collision) {
      return {
        success: false,
        collisionWith: collision.label,
        error: `Cette combinaison est déjà assignée à : « ${collision.label} ».`
      };
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed: Record<string, KeyBinding> = stored ? JSON.parse(stored) : {};
      parsed[actionId] = newBinding;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));

      // Émission d'un événement global pour synchronisation immédiate sans rechargement
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sigea:shortcuts-changed', {
          detail: { actionId, newBinding }
        }));
      }

      return { success: true };
    } catch (err: any) {
      console.error('[ShortcutManager] Erreur sauvegarde raccourci', err);
      return { success: false, error: err?.message || 'Erreur lors de l\'enregistrement.' };
    }
  }

  /**
   * Rétablit un raccourci ou tous les raccourcis aux valeurs par défaut d'usine
   */
  public static resetShortcut(actionId?: string): void {
    try {
      if (actionId) {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed: Record<string, KeyBinding> = JSON.parse(stored);
          delete parsed[actionId];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sigea:shortcuts-changed', {
          detail: { actionId: actionId || 'ALL' }
        }));
      }
    } catch (err) {
      console.error('[ShortcutManager] Erreur reset', err);
    }
  }

  /**
   * Teste si un KeyboardEvent correspond à l'action demandée
   */
  public static matchesAction(e: KeyboardEvent, actionId: string): boolean {
    const shortcuts = this.getShortcuts();
    const target = shortcuts.find(s => s.id === actionId);
    if (!target) return false;

    const b = target.currentBinding;
    const eventKey = e.key.toLowerCase();
    const bindingKey = (b.key || '').toLowerCase();

    // Gestion de la touche Ctrl ou Cmd (sur Mac)
    const hasCtrlOrMeta = Boolean(b.ctrlKey || b.metaKey);
    const eventCtrlOrMeta = Boolean(e.ctrlKey || e.metaKey);

    if (hasCtrlOrMeta !== eventCtrlOrMeta) return false;
    if (Boolean(b.altKey) !== Boolean(e.altKey)) return false;
    if (Boolean(b.shiftKey) !== Boolean(e.shiftKey)) return false;

    return eventKey === bindingKey;
  }
}
