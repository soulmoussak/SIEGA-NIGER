import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Sparkles, Sun, Moon, Monitor } from 'lucide-react';
import { useSahelianTheme, SahelianThemeId } from '../../context/ThemeContext';

export const ThemeSelector: React.FC = () => {
  const { 
    currentThemeId, 
    theme, 
    setTheme, 
    availableThemes,
    colorMode,
    setColorMode,
    isDarkMode,
    effectiveMode,
    systemPrefersDark,
    highContrast,
    toggleHighContrast,
    accessibleFont,
    toggleAccessibleFont
  } = useSahelianTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        style={{
          backgroundColor: isDarkMode ? '#1e293b' : theme.colors.accentLight,
          borderColor: theme.colors.accentPrimary,
          color: isDarkMode ? '#f8fafc' : theme.colors.textPrimaryHex
        }}
        title="Changer le Thème Sahélien et le Mode Sombre/Clair"
      >
        <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: theme.colors.accentText }} />
        <span className="hidden 2xl:inline font-bold">{theme.shortName}</span>
        <span className="text-xs">{theme.emoji}</span>
        {isDarkMode ? (
          <Moon className="w-3 h-3 text-indigo-400" />
        ) : (
          <Sun className="w-3 h-3 text-amber-600" />
        )}
      </button>

      {isOpen && (
        <div 
          className="fixed sm:absolute right-2 sm:right-0 left-2 sm:left-auto mt-2 sm:w-80 max-w-[calc(100vw-1rem)] max-h-[78vh] overflow-y-auto rounded-xl shadow-xl border p-2.5 z-50 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700"
        >
          {/* Sélection Mode d'affichage Système / Clair / Sombre */}
          <div className="mb-2 p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
              Mode d'affichage (Détection OS)
            </span>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => setColorMode('system')}
                style={colorMode === 'system' ? { backgroundColor: theme.colors.accentPrimary } : undefined}
                className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded text-[11px] font-bold transition-all ${
                  colorMode === 'system'
                    ? 'text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
                title="S'aligne automatiquement sur les réglages de votre système d'exploitation"
              >
                <Monitor className="w-3 h-3" />
                <span>Auto OS</span>
              </button>

              <button
                type="button"
                onClick={() => setColorMode('light')}
                style={colorMode === 'light' ? { backgroundColor: theme.colors.accentPrimary } : undefined}
                className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded text-[11px] font-bold transition-all ${
                  colorMode === 'light'
                    ? 'text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
                title="Forcer le mode clair lumineux"
              >
                <Sun className="w-3 h-3" />
                <span>Clair</span>
              </button>

              <button
                type="button"
                onClick={() => setColorMode('dark')}
                style={colorMode === 'dark' ? { backgroundColor: theme.colors.accentPrimary } : undefined}
                className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded text-[11px] font-bold transition-all ${
                  colorMode === 'dark'
                    ? 'text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
                title="Activer le mode sombre reposant"
              >
                <Moon className="w-3 h-3" />
                <span>Sombre</span>
              </button>
            </div>
            <div className="text-[9px] text-slate-600 dark:text-slate-300 mt-1.5 flex items-center justify-between gap-2">
              <span>Actif : <strong className="uppercase">{effectiveMode === 'dark' ? 'Sombre' : 'Clair'}</strong> ({systemPrefersDark ? 'OS Windows Sombre' : 'OS Windows Clair'})</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">Sync OS active</span>
            </div>
          </div>

          {/* Section Accessibilité & Ergonomie Sahélienne */}
          <div className="mb-2 p-2 bg-amber-50/60 dark:bg-slate-900/40 rounded-lg border border-amber-200 dark:border-slate-700">
            <span className="text-[10px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              Accessibilité & Inclusion
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={toggleHighContrast}
                style={highContrast ? { backgroundColor: theme.colors.accentPrimary, borderColor: theme.colors.accentPrimary } : undefined}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded text-[10px] font-bold transition-all border cursor-pointer ${
                  highContrast
                    ? 'text-white shadow-xs font-black'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-300 dark:border-slate-700'
                }`}
                title="Active le Mode Haute Lisibilité (contraste forcé Noir sur Blanc pur pour malvoyance et plein soleil direct)"
              >
                <span>{highContrast ? '✓ Haute Lisibilité' : 'Haute Lisibilité'}</span>
              </button>

              <button
                type="button"
                onClick={toggleAccessibleFont}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded text-[10px] font-bold transition-all border cursor-pointer ${
                  accessibleFont
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs font-black'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700 border-slate-300 dark:border-slate-700'
                }`}
                title="Active la typographie adaptée pour la dyslexie (police OpenDyslexic et interlignage 1.85x)"
              >
                <span>{accessibleFont ? '✓ Dyslexie (OpenDyslexic)' : 'Dyslexie (OpenDyslexic)'}</span>
              </button>
            </div>
          </div>

          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Thèmes & Environnements ({availableThemes.length})
              </span>
            </div>
            <span className="text-[10px] text-[#064E3B] dark:text-emerald-300 font-semibold bg-[#ECFDF5] dark:bg-slate-700 px-1.5 py-0.5 rounded border border-[#16A34A]/40">
              CAMOS &amp; MEN
            </span>
          </div>

          <div className="space-y-1">
            {availableThemes.map(t => {
              const isSelected = t.id === currentThemeId;
              const isWindow = t.id === 'window-men';
              const isCamos = t.id === 'camos-primature';
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg transition-all flex items-start justify-between gap-2 cursor-pointer ${
                    isSelected ? 'ring-2' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                  } ${isCamos ? 'border border-[#064E3B]/30' : isWindow ? 'border border-[#0F6CBD]/30' : ''}`}
                  style={{
                    backgroundColor: isSelected ? (isDarkMode ? 'rgba(51, 65, 85, 0.85)' : t.colors.accentLight) : undefined,
                    borderColor: isSelected ? t.colors.accentPrimary : undefined
                  }}
                >
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm">{t.emoji}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</span>
                      {isCamos && (
                        <span className="text-[8.5px] font-mono font-bold bg-[#064E3B] text-white px-1.5 py-0.2 rounded">
                          PRIMATURE
                        </span>
                      )}
                      {isWindow && (
                        <span className="text-[8.5px] font-mono font-bold bg-[#0F6CBD] text-white px-1 rounded">
                          OFFICE 365
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 line-clamp-1">
                      {t.tagline}
                    </p>
                    <div className="flex items-center gap-1 pt-1">
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-2xs" 
                        style={{ backgroundColor: t.colors.accentPrimary }}
                        title="Couleur Primaire"
                      />
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-2xs" 
                        style={{ backgroundColor: t.colors.accentSecondary }}
                        title="Couleur Secondaire"
                      />
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25 shadow-2xs" 
                        style={{ backgroundColor: isDarkMode ? '#1E293B' : t.colors.bgSidebarHex }}
                        title="Fond Menu"
                      />
                    </div>
                  </div>

                  {isSelected && (
                    <div 
                      className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: t.colors.accentPrimary }}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-2 mt-2 bg-amber-50/70 dark:bg-slate-800/80 rounded-lg border border-amber-200 dark:border-slate-700 text-[10px] text-amber-900 dark:text-amber-300 leading-snug">
            🪟 <strong>WindowMEN</strong> offre une ergonomie dynamique Microsoft 365 haute densité, éliminant les espaces perdus avec un ruban d'outils professionnel.
          </div>
        </div>
      )}
    </div>
  );
};
