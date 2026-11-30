import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  Eye, 
  Sparkles, 
  Sun, 
  Moon, 
  Type, 
  ShieldCheck, 
  Check, 
  RotateCcw,
  User,
  Building2,
  Lock,
  Palette,
  HelpCircle,
  Monitor,
  Bell,
  Sliders
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme, SahelianThemeId } from '../../context/ThemeContext';
import {
  UserNotificationPreferencesService,
  UserNotificationFilterPreferences,
  NotificationImportanceThreshold,
  NOTIFICATION_MODULE_OPTIONS
} from '../../services/userNotificationPreferencesService';
import { GlobalNotificationService } from '../../services/globalNotificationService';

interface UserSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: SIGEAUser;
}

export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser
}) => {
  const {
    currentThemeId,
    theme,
    setTheme,
    availableThemes,
    colorMode,
    setColorMode,
    isDarkMode,
    systemPrefersDark,
    highContrast,
    setHighContrast,
    toggleHighContrast,
    accessibleFont,
    setAccessibleFont,
    toggleAccessibleFont
  } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'ACCESSIBILITY' | 'THEME' | 'NOTIFICATIONS' | 'PROFILE'>('ACCESSIBILITY');
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [notifPrefs, setNotifPrefs] = useState<UserNotificationFilterPreferences>(() =>
    UserNotificationPreferencesService.getPreferences(currentUser.id)
  );

  React.useEffect(() => {
    if (isOpen) {
      setNotifPrefs(UserNotificationPreferencesService.getPreferences(currentUser.id));
    }
  }, [isOpen, currentUser.id]);

  if (!isOpen) return null;

  const updateNotifPrefs = (next: UserNotificationFilterPreferences, toastMessage?: string) => {
    setNotifPrefs(next);
    UserNotificationPreferencesService.savePreferences(currentUser, next);
    if (toastMessage) {
      setSaveToast(toastMessage);
      setTimeout(() => setSaveToast(null), 3000);
    }
  };

  const handleToggleModule = (moduleId: string) => {
    const exists = notifPrefs.allowedModules.includes(moduleId);
    const nextModules = exists
      ? notifPrefs.allowedModules.filter((m) => m !== moduleId)
      : [...notifPrefs.allowedModules, moduleId];
    updateNotifPrefs({
      ...notifPrefs,
      filterByModules: true,
      allowedModules: nextModules,
    });
  };

  const handleResetDefaults = () => {
    setHighContrast(false);
    setAccessibleFont(false);
    setColorMode('system');
    setTheme('tenere-ocre');
    const resetNotif = UserNotificationPreferencesService.resetPreferences(currentUser);
    setNotifPrefs(resetNotif);
    setSaveToast('Paramètres et filtres de notifications réinitialisés aux valeurs par défaut.');
    setTimeout(() => setSaveToast(null), 3500);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-settings-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-700 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-900 dark:text-slate-100">
        
        {/* En-tête de la modale avec bandeau tricolore nigérien */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl text-white flex items-center justify-center shadow-xs shrink-0"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="user-settings-title" className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                  Paramètres Utilisateur & Accessibilité
                </h2>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-700">
                  WCAG AAA
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Préférences ergonomiques, contrastes solaires et confort visuel personnalisé
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Fermer la boîte de dialogue des paramètres"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barre d'onglets ergonomique */}
        <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-800/70 px-4 pt-2">
          <button
            onClick={() => setActiveTab('ACCESSIBILITY')}
            style={activeTab === 'ACCESSIBILITY' ? { borderColor: theme.colors.accentText, color: theme.colors.accentText } : undefined}
            className={`px-3 py-2 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'ACCESSIBILITY'
                ? 'bg-white dark:bg-slate-900 rounded-t-lg font-black'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-4 h-4" style={{ color: activeTab === 'ACCESSIBILITY' ? theme.colors.accentText : undefined }} />
            <span>Accessibilité & Vue</span>
            {(highContrast || accessibleFont) && (
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.colors.accentText }}></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('THEME')}
            style={activeTab === 'THEME' ? { borderColor: theme.colors.accentText, color: theme.colors.accentText } : undefined}
            className={`px-3 py-2 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'THEME'
                ? 'bg-white dark:bg-slate-900 rounded-t-lg font-black'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Palette className="w-4 h-4" style={{ color: activeTab === 'THEME' ? theme.colors.accentText : undefined }} />
            <span>Thèmes & Lumière</span>
          </button>

          <button
            onClick={() => setActiveTab('NOTIFICATIONS')}
            style={activeTab === 'NOTIFICATIONS' ? { borderColor: theme.colors.accentText, color: theme.colors.accentText } : undefined}
            className={`px-3 py-2 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'NOTIFICATIONS'
                ? 'bg-white dark:bg-slate-900 rounded-t-lg font-black'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bell className="w-4 h-4" style={{ color: activeTab === 'NOTIFICATIONS' ? theme.colors.accentText : undefined }} />
            <span>Flux & Notifications</span>
            {UserNotificationPreferencesService.isActiveFiltering(notifPrefs) && (
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.colors.accentText }} />
            )}
          </button>

          <button
            onClick={() => setActiveTab('PROFILE')}
            style={activeTab === 'PROFILE' ? { borderColor: theme.colors.accentText, color: theme.colors.accentText } : undefined}
            className={`px-3 py-2 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'PROFILE'
                ? 'bg-white dark:bg-slate-900 rounded-t-lg font-black'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <User className="w-4 h-4" style={{ color: activeTab === 'PROFILE' ? theme.colors.accentText : undefined }} />
            <span>Profil de l&apos;Agent</span>
          </button>
        </div>

        {/* Corps des onglets défilant */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">

          {/* Toast de confirmation temporaire */}
          {saveToast && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between shadow-xs animate-in fade-in duration-150">
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {saveToast}
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-700">ACTIF</span>
            </div>
          )}

          {/* =============================================================
              ONGLET 1 : ACCESSIBILITÉ & ERGONOMIE VISUELLE
              ============================================================= */}
          {activeTab === 'ACCESSIBILITY' && (
            <div className="space-y-5">
              
              {/* Option 1 : Mode Haute Lisibilité (Noir sur Blanc pur forcé) */}
              <div className="p-4 rounded-xl border-2 transition-all bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-[#0F6CBD] text-white">
                        <Eye className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-black text-slate-950 dark:text-white">
                        Mode Haute Lisibilité (Contraste Solaire WCAG AAA)
                      </h3>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-[#0F6CBD] text-white uppercase font-mono">
                        Classe: high-contrast
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                      Applique des contrastes de couleurs forcés (<strong>Noir pur #000000 sur Blanc pur #FFFFFF</strong>), des bordures renforcées et supprime tout effet de flou ou dégradé. 
                      Conçu pour les utilisateurs souffrant de déficiences visuelles sévères, astigmatisme ou travaillant sous un ensoleillement direct intense (terrain sahélien, extérieur).
                    </p>
                  </div>

                  {/* Switch Toggle */}
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={toggleHighContrast}
                      className="sr-only peer"
                      aria-label="Activer le mode haute lisibilité noir sur blanc"
                    />
                    <div className="w-12 h-6 bg-slate-300 peer-focus:outline-hidden peer-focus:ring-2 peer-focus:ring-amber-500 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F6CBD]"></div>
                  </label>
                </div>

                {/* Bloc d'aperçu en direct du mode Haute Lisibilité */}
                <div className="mt-3.5 p-3 rounded-lg border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0F6CBD]"></span>
                    <span>Aperçu : Texte contrasté haute lisibilité sur fond clair sans ombre</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase font-mono bg-[#0F6CBD] text-white px-2 py-0.5 rounded">
                    {highContrast ? 'ACTIF (FORCÉ)' : 'DÉSACTIVÉ'}
                  </span>
                </div>
              </div>

              {/* Option 2 : Typographie Accessible Dyslexie (OpenDyslexic) */}
              <div className="p-4 rounded-xl border-2 transition-all bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-emerald-600 text-white">
                        <Type className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-black text-slate-950 dark:text-white">
                        Typographie Adaptée Dyslexie (OpenDyslexic)
                      </h3>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-700 text-white uppercase font-mono">
                        Classe: font-accessible
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                      Remplace la police standard par <strong>OpenDyslexic</strong> avec une assise renforcée au bas des lettres pour éliminer l'inversion et la confusion de caractères (b/d, p/q).
                      Augmente également <strong>l'espacement entre les lignes (interlignage 1.85x)</strong> et l'espacement inter-lettres pour faciliter la lecture fluide.
                    </p>
                  </div>

                  {/* Switch Toggle */}
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={accessibleFont}
                      onChange={toggleAccessibleFont}
                      className="sr-only peer"
                      aria-label="Activer la typographie adaptée pour la dyslexie"
                    />
                    <div className="w-12 h-6 bg-slate-300 peer-focus:outline-hidden peer-focus:ring-2 peer-focus:ring-emerald-500 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {/* Bloc d'aperçu typographique */}
                <div 
                  className="mt-3.5 p-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 text-xs"
                  style={{ fontFamily: accessibleFont ? 'OpenDyslexic, sans-serif' : 'inherit', lineHeight: accessibleFont ? '1.85' : '1.4' }}
                >
                  <p className="font-semibold">
                    « L'éducation est l'arme la plus puissante pour transformer la République du Niger. »
                  </p>
                  <div className="text-[10px] text-emerald-800 dark:text-emerald-400 mt-1 font-mono flex items-center justify-between">
                    <span>Police : {accessibleFont ? 'OpenDyslexic (Actif)' : 'Police Système Standard'}</span>
                    <span>Interlignage : {accessibleFont ? '1.85x (Aéré)' : '1.4x (Normal)'}</span>
                  </div>
                </div>
              </div>

              {/* Raccourcis et Informations Normes WCAG */}
              <div className="p-3 bg-amber-50 dark:bg-slate-800/80 rounded-xl border border-amber-200 dark:border-slate-700 text-xs text-amber-900 dark:text-slate-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-400">
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Conformité & Raccourcis d'Accessibilité</span>
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                  Ces options modifient directement les classes du conteneur racine <code>&lt;html&gt;</code> et sont sauvegardées dans votre profil local pour rester actives lors de vos prochaines visites.
                </p>
              </div>

            </div>
          )}

          {/* =============================================================
              ONGLET 2 : THÈMES ET LUMINOSITÉ
              ============================================================= */}
          {activeTab === 'THEME' && (
            <div className="space-y-5">
              
              {/* Choix Mode Système OS / Clair / Sombre */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  Mode d'Affichage & Thème du Système d'Exploitation (OS)
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setColorMode('system')}
                    style={colorMode === 'system' ? { borderColor: theme.colors.accentPrimary, backgroundColor: isDarkMode ? 'rgba(51, 65, 85, 0.85)' : theme.colors.accentLight } : undefined}
                    className={`p-3 rounded-xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                      colorMode === 'system'
                        ? 'text-slate-950 dark:text-white font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Monitor className="w-5 h-5 shrink-0" style={{ color: theme.colors.accentText }} />
                    <div className="text-left min-w-0">
                      <div className="text-xs font-bold truncate">Thème OS (Windows)</div>
                      <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">
                        {systemPrefersDark ? 'OS : Sombre détecté' : 'OS : Clair détecté'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setColorMode('light')}
                    className={`p-3 rounded-xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                      colorMode === 'light'
                        ? 'border-amber-600 bg-amber-50 text-amber-950 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Sun className="w-5 h-5 text-amber-600 shrink-0" />
                    <div className="text-left min-w-0">
                      <div className="text-xs font-bold truncate">Mode Clair Pur</div>
                      <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">Bureaux & salles de classe</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setColorMode('dark')}
                    className={`p-3 rounded-xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                      colorMode === 'dark'
                        ? 'border-indigo-400 bg-slate-700 text-white font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Moon className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div className="text-left min-w-0">
                      <div className="text-xs font-bold truncate">Mode Sombre Reposant</div>
                      <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">Lecture nocturne ardoise</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Sélection des Thèmes Sahéliens */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  Ambiances Chromatiques du Niger ({availableThemes.length})
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableThemes.map(t => {
                    const isSelected = t.id === currentThemeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        style={
                          isSelected
                            ? {
                                borderColor: t.colors.accentPrimary,
                                backgroundColor: isDarkMode ? 'rgba(51, 65, 85, 0.85)' : t.colors.accentLight
                              }
                            : undefined
                        }
                        className={`p-3 rounded-xl border-2 text-left flex items-start justify-between gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-base">{t.emoji}</span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
                            {t.tagline}
                          </p>
                          <div className="flex items-center gap-1.5 pt-1">
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-black/20" 
                              style={{ backgroundColor: t.colors.accentPrimary }}
                            />
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-black/20" 
                              style={{ backgroundColor: t.colors.accentSecondary }}
                            />
                            <span className="text-[10px] text-slate-500 font-mono">Palette MEN</span>
                          </div>
                        </div>

                        {isSelected && (
                          <span 
                            className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                            style={{ backgroundColor: t.colors.accentPrimary }}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* =============================================================
              ONGLET 3 : FILTRAGE DU FLUX D'ACTIVITÉ & NOTIFICATIONS
              ============================================================= */}
          {activeTab === 'NOTIFICATIONS' && (() => {
            const allUserAlerts = GlobalNotificationService.getAlertsForUser(currentUser);
            const keptAlerts = allUserAlerts.filter((a) =>
              UserNotificationPreferencesService.matchesGlobalAlert(a, notifPrefs)
            );
            const hiddenCount = Math.max(0, allUserAlerts.length - keptAlerts.length);

            return (
              <div className="space-y-4">
                {/* En-tête de réduction de charge cognitive */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">
                        Filtrage du Flux d&apos;Activité &amp; Anti-Surcharge Cognitive
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {keptAlerts.length} / {allUserAlerts.length} visibles ({hiddenCount} filtrées)
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Filtrez automatiquement le flux d&apos;activité et le compteur de notifications par module métier et niveau d&apos;importance pour ne conserver que les signaux pertinents à votre prise de décision.
                  </p>

                  {/* Préréglages rapides */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateNotifPrefs(
                          UserNotificationPreferencesService.getDefaultPreferences(),
                          'Mode Flux Complet activé.'
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      Flux Complet
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateNotifPrefs(
                          {
                            ...notifPrefs,
                            filterEnabled: true,
                            minimumImportance: 'HAUTE_AND_ABOVE',
                            filterByModules: false,
                            hideReadInFeed: true,
                          },
                          'Mode Focus activé (Haute & Critique uniquement).'
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100 cursor-pointer whitespace-nowrap"
                    >
                      Mode Focus (Haute &amp; Critique)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateNotifPrefs(
                          {
                            ...notifPrefs,
                            filterEnabled: true,
                            minimumImportance: 'HAUTE_AND_ABOVE',
                            filterByModules: true,
                            allowedModules: ['CRISES_URGENCE', 'WORKFLOWS', 'ACTES_REGALIENS'],
                            hideReadInFeed: true,
                          },
                          'Profil Veille Crises & Workflows activé.'
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
                    >
                      Crises &amp; Workflows Seulement
                    </button>
                  </div>
                </div>

                {/* 1. Niveau d'importance minimum */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    1. Seuil d&apos;Importance Minimal Affiché
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'ALL',
                          title: 'Toutes les importances',
                          desc: 'Info, Normale, Haute et Critique',
                        },
                        {
                          id: 'NORMALE_AND_ABOVE',
                          title: 'Normale & Supérieure',
                          desc: 'Masque les notices purement informatives',
                        },
                        {
                          id: 'HAUTE_AND_ABOVE',
                          title: 'Haute & Critique',
                          desc: 'Uniquement dossiers urgents et prioritaires',
                        },
                        {
                          id: 'CRITIQUE_ONLY',
                          title: 'Critiques Uniquement',
                          desc: 'Alertes critiques ESU, ruptures et parapheur urgent',
                        },
                      ] as { id: NotificationImportanceThreshold; title: string; desc: string }[]
                    ).map((opt) => {
                      const active = notifPrefs.minimumImportance === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateNotifPrefs({
                              ...notifPrefs,
                              filterEnabled: true,
                              minimumImportance: opt.id,
                            })
                          }
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 text-slate-900 dark:text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">{opt.title}</span>
                            {active && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {opt.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Filtrage par Module Source */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        2. Filtrer le Flux par Module Source
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {notifPrefs.filterByModules
                          ? `${notifPrefs.allowedModules.length} module(s) activé(s) sur ${NOTIFICATION_MODULE_OPTIONS.length}`
                          : 'Tous les modules sont actuellement affichés dans votre flux'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateNotifPrefs({
                            ...notifPrefs,
                            filterByModules: !notifPrefs.filterByModules,
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                          notifPrefs.filterByModules
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {notifPrefs.filterByModules ? 'Filtrage par Module Actif' : 'Activer Filtre Modules'}
                      </button>
                    </div>
                  </div>

                  {notifPrefs.filterByModules && (
                    <>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-slate-500 dark:text-slate-400">
                          Cochez les modules dont vous souhaitez recevoir les notifications :
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateNotifPrefs({
                                ...notifPrefs,
                                allowedModules: NOTIFICATION_MODULE_OPTIONS.map((m) => m.id),
                              })
                            }
                            className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            Tout cocher
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateNotifPrefs({
                                ...notifPrefs,
                                allowedModules: ['CRISES_URGENCE'],
                              })
                            }
                            className="font-bold text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
                          >
                            Essentiel seul
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[190px] overflow-y-auto pr-1">
                        {NOTIFICATION_MODULE_OPTIONS.map((mod) => {
                          const checked = notifPrefs.allowedModules.includes(mod.id);
                          return (
                            <label
                              key={mod.id}
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                                checked
                                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/25 text-slate-900 dark:text-slate-100 font-semibold'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleModule(mod.id)}
                                className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                              />
                              <span className="truncate">{mod.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                {/* 3. Options complémentaires de sérénité */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-2.5 text-xs">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        Masquer automatiquement les notifications déjà lues
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        N&apos;affiche que les éléments nécessitant encore une attention ou un visa
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifPrefs.hideReadInFeed}
                      onChange={(e) =>
                        updateNotifPrefs({ ...notifPrefs, hideReadInFeed: e.target.checked })
                      }
                      className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600 h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        Mode silencieux hors alertes critiques
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Désactive les signaux sonores pour les notifications de priorité normale ou info
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifPrefs.quietModeNonCritical}
                      onChange={(e) =>
                        updateNotifPrefs({ ...notifPrefs, quietModeNonCritical: e.target.checked })
                      }
                      className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600 h-4 w-4"
                    />
                  </label>
                </div>
              </div>
            );
          })()}

          {/* =============================================================
              ONGLET 4 : PROFIL DE L'AGENT CONNECTÉ
              ============================================================= */}
          {activeTab === 'PROFILE' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-xl text-white flex items-center justify-center font-black text-sm shadow-xs"
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                  >
                    N{currentUser.niveau}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {currentUser.prenom} {currentUser.nom}
                    </h3>
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
                      {currentUser.role}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Matricule : {currentUser.matricule || 'MEN-NIG-2026-0042'}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Structure Administrative</span>
                    <span className="font-bold text-slate-900 dark:text-slate-200">{currentUser.structureNom}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Région de Rattachement</span>
                    <span className="font-bold text-slate-900 dark:text-slate-200">{currentUser.region || 'Territoire National (Niamey)'}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50 dark:bg-slate-800/80 rounded-xl border border-emerald-300 dark:border-slate-700 text-xs flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-emerald-950 dark:text-emerald-200">
                    Sceau Républicain & Journalisation WORM
                  </div>
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-400">
                    Toutes les modifications de configuration sont horodatées et scellées sous empreinte SHA-256.
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Pied de page avec boutons de validation */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-5 py-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            title="Rétablir les paramètres d'usine"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl transition cursor-pointer"
            >
              Fermer
            </button>
            <button
              type="button"
              onClick={() => {
                setSaveToast('Préférences d’accessibilité enregistrées avec succès !');
                setTimeout(() => {
                  setSaveToast(null);
                  onClose();
                }, 700);
              }}
              className="px-5 py-2 text-xs font-bold text-white rounded-xl shadow-xs transition cursor-pointer active:scale-95 flex items-center gap-1.5"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Check className="w-4 h-4" />
              <span>Appliquer</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
