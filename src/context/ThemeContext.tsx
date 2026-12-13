import React, { createContext, useContext, useState, useEffect } from 'react';

export type SahelianThemeId =
  | 'camos-primature'
  | 'tenere-ocre'
  | 'fleuve-oasis'
  | 'air-tiguidit'
  | 'savane-harmattan'
  | 'window-men';

export interface SahelianThemeConfig {
  id: SahelianThemeId;
  name: string;
  shortName: string;
  tagline: string;
  emoji: string;
  colors: {
    // Fond global de l'application (toujours clair et lumineux, sans noir)
    bgApp: string;
    bgCard: string;
    bgCardAlt: string;
    bgSidebar: string;
    bgSidebarItemHover: string;
    bgSidebarActive: string;
    bgHeader: string;
    bgBanner: string;
    // Bordures douces inspirées de la terre
    border: string;
    borderColorHex: string;
    borderLight: string;
    borderAccent: string;
    // Typographie contrastée et chaleureuse
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    textPrimaryHex: string;
    textSecondaryHex: string;
    textMutedHex: string;
    // Accents sahélo-nigériens
    accentPrimary: string;
    accentHover: string;
    accentSecondary: string;
    accentLight: string;
    accentText: string;
    // Badges et statuts
    badgeBg: string;
    badgeText: string;
    // Surfaces et cartes neutres
    bgSurface: string;
    bgSurfaceHover: string;
    bgTag: string;
    bgSidebarHex: string;
  };
}

export const SAHELIAN_THEMES: Record<SahelianThemeId, SahelianThemeConfig> = {
  'camos-primature': {
    id: 'camos-primature',
    name: 'CAMOS Primature · Vert Souverain Niger',
    shortName: 'CAMOS Primature',
    tagline: 'Palette officielle Primature : Vert Souverain #064E3B, Émeraude #15803D, surfaces blanches #FFFFFF (WCAG 2.2 AA)',
    emoji: '🏛️',
    colors: {
      bgApp: 'bg-[#F8FAFC]',
      bgCard: 'bg-white',
      bgCardAlt: 'bg-[#F8FAFC]',
      bgSidebar: 'bg-white',
      bgSidebarItemHover: 'hover:bg-[#F0FDF4]',
      bgSidebarActive: 'bg-[#ECFDF5] text-[#064E3B] font-bold',
      bgHeader: 'bg-white',
      bgBanner: 'bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#047857]',
      border: 'border-[#E2E8F0]',
      borderColorHex: '#E2E8F0',
      borderLight: 'border-[#F1F5F9]',
      borderAccent: 'border-[#16A34A]',
      textPrimary: 'text-[#064E3B]',
      textSecondary: 'text-slate-700',
      textMuted: 'text-slate-500',
      textPrimaryHex: '#064E3B',
      textSecondaryHex: '#334155',
      textMutedHex: '#64748B',
      accentPrimary: '#064E3B',
      accentHover: '#065F46',
      accentSecondary: '#15803D',
      accentLight: '#ECFDF5',
      accentText: '#15803D',
      badgeBg: 'bg-[#ECFDF5]',
      badgeText: 'text-[#15803D]',
      bgSurface: '#FFFFFF',
      bgSurfaceHover: '#F8FAFC',
      bgTag: '#ECFDF5',
      bgSidebarHex: '#FFFFFF'
    }
  },

  'tenere-ocre': {
    id: 'tenere-ocre',
    name: 'Ténéré Doré & Ocre Sahélien',
    shortName: 'Ténéré & Ocre',
    tagline: 'Palette officielle Ténéré : Ocre noble, ambre solaire et contrastes administratifs purs',
    emoji: '🏜️',
    colors: {
      bgApp: 'bg-[#FDFBF7]',
      bgCard: 'bg-white',
      bgCardAlt: 'bg-[#F9F5EE]',
      bgSidebar: 'bg-[#F7F1E7]',
      bgSidebarItemHover: 'hover:bg-[#EFE5D6]',
      bgSidebarActive: 'bg-[#B45309] text-white',
      bgHeader: 'bg-white',
      bgBanner: 'bg-gradient-to-r from-[#8C3A0E] via-[#B45309] to-[#D97706]',
      border: 'border-[#E7DFD5]',
      borderColorHex: '#E7DFD5',
      borderLight: 'border-[#F2ECE3]',
      borderAccent: 'border-[#B45309]',
      textPrimary: 'text-slate-950',
      textSecondary: 'text-slate-800',
      textMuted: 'text-slate-600',
      textPrimaryHex: '#0F172A',
      textSecondaryHex: '#1E293B',
      textMutedHex: '#475569',
      accentPrimary: '#B45309',
      accentHover: '#92400E',
      accentSecondary: '#D97706',
      accentLight: '#FEF3C7',
      accentText: '#92400E',
      badgeBg: 'bg-[#FEF3C7]',
      badgeText: 'text-[#92400E]',
      bgSurface: '#FFFFFF',
      bgSurfaceHover: '#FBF6EE',
      bgTag: '#FEF3C7',
      bgSidebarHex: '#F7F1E7'
    }
  },

  'fleuve-oasis': {
    id: 'fleuve-oasis',
    name: 'Fleuve Niger & Oasis Fertiles',
    shortName: 'Fleuve & Oasis',
    tagline: 'Palette officielle Fleuve & Oasis : Vert républicain du Niger, contrastes équilibrés et sérénité opérationnelle',
    emoji: '🌴',
    colors: {
      bgApp: 'bg-[#F4FBF7]',
      bgCard: 'bg-white',
      bgCardAlt: 'bg-[#EBF7F0]',
      bgSidebar: 'bg-[#E7F5ED]',
      bgSidebarItemHover: 'hover:bg-[#D5EFE0]',
      bgSidebarActive: 'bg-[#0D8738] text-white',
      bgHeader: 'bg-white',
      bgBanner: 'bg-gradient-to-r from-[#0A5C28] via-[#0D8738] to-[#047857]',
      border: 'border-[#CCE8D7]',
      borderColorHex: '#CCE8D7',
      borderLight: 'border-[#DFEFE6]',
      borderAccent: 'border-[#0D8738]',
      textPrimary: 'text-slate-950',
      textSecondary: 'text-slate-800',
      textMuted: 'text-slate-600',
      textPrimaryHex: '#0F172A',
      textSecondaryHex: '#1E293B',
      textMutedHex: '#475569',
      accentPrimary: '#0D8738',
      accentHover: '#0A6E2D',
      accentSecondary: '#0284C7',
      accentLight: '#E6F7ED',
      accentText: '#0A5C28',
      badgeBg: 'bg-[#E6F7ED]',
      badgeText: 'text-[#0A5C28]',
      bgSurface: '#FFFFFF',
      bgSurfaceHover: '#F2FAF5',
      bgTag: '#E6F7ED',
      bgSidebarHex: '#E7F5ED'
    }
  },

  'air-tiguidit': {
    id: 'air-tiguidit',
    name: 'Monts Bagzane & Grès de Tiguidit',
    shortName: 'Aïr & Tiguidit',
    tagline: 'Palette officielle Aïr & Tiguidit : Grès minéral, cuivre chaleureux et clarté des décisions stratégiques',
    emoji: '⛰️',
    colors: {
      bgApp: 'bg-[#FAF5F4]',
      bgCard: 'bg-white',
      bgCardAlt: 'bg-[#F7EBE9]',
      bgSidebar: 'bg-[#F5E8E5]',
      bgSidebarItemHover: 'hover:bg-[#EBD7D2]',
      bgSidebarActive: 'bg-[#A33F31] text-white',
      bgHeader: 'bg-white',
      bgBanner: 'bg-gradient-to-r from-[#702419] via-[#A33F31] to-[#C05621]',
      border: 'border-[#EBD5D0]',
      borderColorHex: '#EBD5D0',
      borderLight: 'border-[#F4E4E1]',
      borderAccent: 'border-[#A33F31]',
      textPrimary: 'text-slate-950',
      textSecondary: 'text-slate-800',
      textMuted: 'text-slate-600',
      textPrimaryHex: '#0F172A',
      textSecondaryHex: '#1E293B',
      textMutedHex: '#475569',
      accentPrimary: '#A33F31',
      accentHover: '#882E22',
      accentSecondary: '#C05621',
      accentLight: '#FDF0ED',
      accentText: '#852C20',
      badgeBg: 'bg-[#FDF0ED]',
      badgeText: 'text-[#852C20]',
      bgSurface: '#FFFFFF',
      bgSurfaceHover: '#FDF7F6',
      bgTag: '#FDF0ED',
      bgSidebarHex: '#F5E8E5'
    }
  },

  'savane-harmattan': {
    id: 'savane-harmattan',
    name: 'Savane Sahélienne & Brume d\'Harmattan',
    shortName: 'Savane & Harmattan',
    tagline: 'Palette officielle Savane & Harmattan : Teintes végétales dorées, haute lisibilité et douceur oculaire',
    emoji: '🌾',
    colors: {
      bgApp: 'bg-[#FAF8F1]',
      bgCard: 'bg-white',
      bgCardAlt: 'bg-[#F4EEDC]',
      bgSidebar: 'bg-[#F2ECD7]',
      bgSidebarItemHover: 'hover:bg-[#E7DFC5]',
      bgSidebarActive: 'bg-[#854D0E] text-white',
      bgHeader: 'bg-white',
      bgBanner: 'bg-gradient-to-r from-[#59470F] via-[#854D0E] to-[#B45309]',
      border: 'border-[#E7DFCB]',
      borderColorHex: '#E7DFCB',
      borderLight: 'border-[#EFE9DA]',
      borderAccent: 'border-[#854D0E]',
      textPrimary: 'text-slate-950',
      textSecondary: 'text-slate-800',
      textMuted: 'text-slate-600',
      textPrimaryHex: '#0F172A',
      textSecondaryHex: '#1E293B',
      textMutedHex: '#475569',
      accentPrimary: '#854D0E',
      accentHover: '#713F12',
      accentSecondary: '#B45309',
      accentLight: '#FEF9C3',
      accentText: '#713F12',
      badgeBg: 'bg-[#FEF9C3]',
      badgeText: 'text-[#713F12]',
      bgSurface: '#FFFFFF',
      bgSurfaceHover: '#FBF9F2',
      bgTag: '#FEF9C3',
      bgSidebarHex: '#F2ECD7'
    }
  },

  'window-men': {
    id: 'window-men',
    name: 'WindowMEN · Microsoft 365 Dynamic',
    shortName: 'WindowMEN 365',
    tagline: 'Environnement WindowMEN 365 : Interface bureautique dynamique haute productivité, ruban compact et clarté totale',
    emoji: '🪟',
    colors: {
      bgApp: 'bg-[#F1F5F9]',
      bgCard: 'bg-white',
      bgCardAlt: 'bg-[#F8FAFC]',
      bgSidebar: 'bg-[#F8FAFC]',
      bgSidebarItemHover: 'hover:bg-[#E2E8F0]',
      bgSidebarActive: 'bg-[#0067B8] text-white font-bold',
      bgHeader: 'bg-white',
      bgBanner: 'bg-gradient-to-r from-[#0067B8] via-[#0F6CBD] to-[#107C41]',
      border: 'border-[#CBD5E1]',
      borderColorHex: '#CBD5E1',
      borderLight: 'border-[#E2E8F0]',
      borderAccent: 'border-[#0067B8]',
      textPrimary: 'text-slate-950',
      textSecondary: 'text-slate-800',
      textMuted: 'text-slate-600',
      textPrimaryHex: '#0F172A',
      textSecondaryHex: '#1E293B',
      textMutedHex: '#475569',
      accentPrimary: '#0067B8',
      accentHover: '#005293',
      accentSecondary: '#107C41',
      accentLight: '#EFF6FC',
      accentText: '#005293',
      badgeBg: 'bg-[#EFF6FC]',
      badgeText: 'text-[#0067B8]',
      bgSurface: '#FFFFFF',
      bgSurfaceHover: '#F8FAFC',
      bgTag: '#EFF6FC',
      bgSidebarHex: '#F8FAFC'
    }
  }
};

const DARK_ACCENT_TEXT_MAP: Record<SahelianThemeId, string> = {
  'camos-primature': '#34D399',
  'tenere-ocre': '#FBBF24',
  'fleuve-oasis': '#34D399',
  'air-tiguidit': '#FB923C',
  'savane-harmattan': '#FACC15',
  'window-men': '#60A5FA'
};

export type ColorMode = 'system' | 'light' | 'dark';

interface ThemeContextType {
  currentThemeId: SahelianThemeId;
  theme: SahelianThemeConfig;
  currentTheme: SahelianThemeConfig;
  setTheme: (themeId: SahelianThemeId) => void;
  availableThemes: SahelianThemeConfig[];
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleDarkMode: () => void;
  effectiveMode: 'light' | 'dark';
  isDarkMode: boolean;
  systemPrefersDark: boolean;
  systemPrefersContrast: boolean;
  // Accessibilité & Confort inclusif
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  toggleHighContrast: () => void;
  accessibleFont: boolean;
  setAccessibleFont: (enabled: boolean) => void;
  toggleAccessibleFont: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentThemeId, setCurrentThemeId] = useState<SahelianThemeId>(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        const camosRollout = localStorage.getItem('SIGEA_CAMOS_PRIMATURE_THEME_INIT');
        if (!camosRollout) {
          localStorage.setItem('SIGEA_CAMOS_PRIMATURE_THEME_INIT', '1');
          localStorage.setItem('SIGEA_SAHELIAN_THEME', 'camos-primature');
          return 'camos-primature';
        }
        const saved = localStorage.getItem('SIGEA_SAHELIAN_THEME');
        if (saved && SAHELIAN_THEMES[saved as SahelianThemeId]) {
          return saved as SahelianThemeId;
        }
      }
    } catch {
      // fallback
    }
    return 'camos-primature';
  });

  const [colorMode, setColorModeState] = useState<ColorMode>(() => {
    try {
      const saved = localStorage.getItem('SIGEA_COLOR_MODE');
      if (saved === 'system' || saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {}
    return 'system';
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [systemPrefersContrast, setSystemPrefersContrast] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return (
        window.matchMedia('(prefers-contrast: more)').matches ||
        window.matchMedia('(forced-colors: active)').matches
      );
    }
    return false;
  });

  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('SIGEA_HIGH_CONTRAST');
      if (saved !== null) return saved === 'true';
    } catch {}
    return false;
  });

  const [accessibleFont, setAccessibleFont] = useState<boolean>(() => {
    try {
      return localStorage.getItem('SIGEA_ACCESSIBLE_FONT') === 'true';
    } catch {
      return false;
    }
  });

  // Écouteur réactif des préférences OS (Windows Clair/Sombre & Contraste Élevé)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const contrastQuery = window.matchMedia('(prefers-contrast: more)');
    const forcedQuery = window.matchMedia('(forced-colors: active)');

    const handleDarkChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    const handleContrastChange = () => {
      const isMore = contrastQuery.matches || forcedQuery.matches;
      setSystemPrefersContrast(isMore);
    };

    darkQuery.addEventListener?.('change', handleDarkChange);
    contrastQuery.addEventListener?.('change', handleContrastChange);
    forcedQuery.addEventListener?.('change', handleContrastChange);

    return () => {
      darkQuery.removeEventListener?.('change', handleDarkChange);
      contrastQuery.removeEventListener?.('change', handleContrastChange);
      forcedQuery.removeEventListener?.('change', handleContrastChange);
    };
  }, []);

  const effectiveHighContrast = highContrast || (colorMode === 'system' && systemPrefersContrast);

  // Synchronisation des classes d'accessibilité sur document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (effectiveHighContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [effectiveHighContrast]);

  useEffect(() => {
    const root = document.documentElement;
    if (accessibleFont) {
      root.classList.add('font-accessible');
    } else {
      root.classList.remove('font-accessible');
    }
  }, [accessibleFont]);

  const effectiveMode: 'light' | 'dark' =
    effectiveHighContrast
      ? 'light'
      : colorMode === 'system'
      ? (systemPrefersDark ? 'dark' : 'light')
      : colorMode;

  const isDarkMode = effectiveMode === 'dark';

  // Synchronisation de la classe CSS sur document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    if (currentThemeId === 'window-men') {
      root.classList.add('compact-density');
    } else {
      root.classList.remove('compact-density');
    }
    root.setAttribute('data-sahel-theme', currentThemeId);
  }, [isDarkMode, currentThemeId]);

  const setTheme = (themeId: SahelianThemeId) => {
    setCurrentThemeId(themeId);
    try {
      localStorage.setItem('SIGEA_SAHELIAN_THEME', themeId);
    } catch {}
  };

  const setColorMode = (mode: ColorMode) => {
    setColorModeState(mode);
    try {
      localStorage.setItem('SIGEA_COLOR_MODE', mode);
    } catch {}
  };

  const toggleDarkMode = () => {
    const nextMode: ColorMode = isDarkMode ? 'light' : 'dark';
    setColorMode(nextMode);
  };

  const toggleHighContrast = () => {
    setHighContrast(prev => {
      const next = !prev;
      try {
        localStorage.setItem('SIGEA_HIGH_CONTRAST', String(next));
      } catch {}
      return next;
    });
  };

  const toggleAccessibleFont = () => {
    setAccessibleFont(prev => {
      const next = !prev;
      try {
        localStorage.setItem('SIGEA_ACCESSIBLE_FONT', String(next));
      } catch {}
      return next;
    });
  };

  const setHighContrastExplicit = (enabled: boolean) => {
    setHighContrast(enabled);
    try {
      localStorage.setItem('SIGEA_HIGH_CONTRAST', String(enabled));
    } catch {}
  };

  const setAccessibleFontExplicit = (enabled: boolean) => {
    setAccessibleFont(enabled);
    try {
      localStorage.setItem('SIGEA_ACCESSIBLE_FONT', String(enabled));
    } catch {}
  };

  const baseTheme = SAHELIAN_THEMES[currentThemeId];
  const darkAccentText = DARK_ACCENT_TEXT_MAP[currentThemeId] || '#FBBF24';

  // Palette sombre haute lisibilité : ardoise professionnelle (#0F172A / #1E293B / #334155),
  // zéro noir pur ni contraste sombre-sur-sombre
  const theme: SahelianThemeConfig = isDarkMode
    ? {
        ...baseTheme,
        colors: {
          ...baseTheme.colors,
          bgApp: 'bg-slate-900',
          bgCard: 'bg-slate-800',
          bgCardAlt: 'bg-slate-800',
          bgSidebar: 'bg-slate-800',
          bgSidebarItemHover: 'hover:bg-slate-700',
          bgSidebarActive: 'text-white font-bold',
          bgHeader: 'bg-slate-800',
          bgBanner: 'bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800',
          border: 'border-slate-700',
          borderColorHex: '#334155',
          borderLight: 'border-slate-700',
          borderAccent: 'border-slate-500',
          textPrimary: 'text-slate-50',
          textSecondary: 'text-slate-200',
          textMuted: 'text-slate-300',
          textPrimaryHex: '#F8FAFC',
          textSecondaryHex: '#E2E8F0',
          textMutedHex: '#CBD5E1',
          accentPrimary: baseTheme.colors.accentPrimary,
          accentHover: baseTheme.colors.accentHover,
          accentSecondary: baseTheme.colors.accentSecondary,
          accentLight: 'rgba(51, 65, 85, 0.72)',
          accentText: darkAccentText,
          badgeBg: 'bg-slate-700',
          badgeText: 'text-slate-100',
          bgSurface: '#1E293B',
          bgSurfaceHover: '#334155',
          bgTag: 'rgba(51, 65, 85, 0.85)',
          bgSidebarHex: '#1E293B'
        }
      }
    : baseTheme;

  const availableThemes = Object.values(SAHELIAN_THEMES);

  // Synchronisation dynamique des variables CSS sur document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-sahelian-theme', currentThemeId);
    root.style.setProperty('--theme-accent-primary', theme.colors.accentPrimary);
    root.style.setProperty('--theme-accent-hover', theme.colors.accentHover);
    root.style.setProperty('--theme-accent-secondary', theme.colors.accentSecondary);
    root.style.setProperty('--theme-accent-light', theme.colors.accentLight);
    root.style.setProperty('--theme-accent-text', theme.colors.accentText);
    root.style.setProperty('--theme-border-color', theme.colors.borderColorHex);
    root.style.setProperty('--theme-surface', theme.colors.bgSurface);
    root.style.setProperty('--theme-surface-hover', theme.colors.bgSurfaceHover);
    root.style.setProperty('--theme-text-primary', theme.colors.textPrimaryHex);
    root.style.setProperty('--theme-text-secondary', theme.colors.textSecondaryHex);
    root.style.setProperty('--theme-text-muted', theme.colors.textMutedHex);
    root.style.setProperty('--camos-navy', '#064E3B');
    root.style.setProperty('--camos-navy-hover', '#065F46');
    root.style.setProperty('--camos-ochre', '#15803D');
    root.style.setProperty('--camos-ochre-aa', '#166534');
    root.style.setProperty('--camos-primary', '#064E3B');
    root.style.setProperty('--camos-primary-hover', '#065F46');
    root.style.setProperty('--camos-accent', '#15803D');
    root.style.setProperty('--camos-accent-soft', isDarkMode ? '#064E3B' : '#ECFDF5');
    root.style.setProperty('--camos-surface', isDarkMode ? '#1E293B' : '#FFFFFF');
    root.style.setProperty('--camos-emerald', '#15803D');
    root.style.setProperty('--camos-amber', '#B45309');
    root.style.setProperty('--camos-crimson', '#B91C1C');
    root.style.setProperty('--camos-bg', isDarkMode ? '#0F172A' : '#F8FAFC');
    root.style.setProperty('--camos-border', isDarkMode ? '#334155' : '#E2E8F0');
    root.style.setProperty('--camos-shadow-card', '0 1px 3px rgba(6, 78, 59, 0.06)');
  }, [currentThemeId, theme, isDarkMode]);

  return (
    <ThemeContext.Provider
      value={{
        currentThemeId,
        theme,
        currentTheme: theme,
        setTheme,
        availableThemes,
        colorMode,
        setColorMode,
        toggleDarkMode,
        effectiveMode,
        isDarkMode,
        systemPrefersDark,
        systemPrefersContrast,
        highContrast: effectiveHighContrast,
        setHighContrast: setHighContrastExplicit,
        toggleHighContrast,
        accessibleFont,
        setAccessibleFont: setAccessibleFontExplicit,
        toggleAccessibleFont
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useSahelianTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useSahelianTheme must be used within a ThemeProvider');
  }
  return context;
};


