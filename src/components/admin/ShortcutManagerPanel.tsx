/**
 * ShortcutManagerPanel.tsx
 * Panneau d'administration et de personnalisation des raccourcis clavier applicatifs (SIGEA Niger).
 * Permet aux utilisateurs et administrateurs de reconfigurer dynamiquement les raccourcis
 * (ex: changer Ctrl+M pour la messagerie vers une combinaison personnalisée),
 * avec détection des conflits de touches, enregistreur interactif et persistance localStorage.
 */

import React, { useState, useEffect } from 'react';
import {
  Keyboard,
  RotateCcw,
  Check,
  AlertTriangle,
  Search,
  Sparkles,
  Command,
  Save,
  CheckCircle2,
  Sliders,
  Download,
  Upload,
  Info,
  X,
  Play
} from 'lucide-react';
import {
  ShortcutManagerService,
  ShortcutDefinition,
  KeyBinding
} from '../../services/shortcutManagerService';

export const ShortcutManagerPanel: React.FC = () => {
  const [shortcuts, setShortcuts] = useState<ShortcutDefinition[]>(() =>
    ShortcutManagerService.getShortcuts()
  );
  const [editingShortcutId, setEditingShortcutId] = useState<string | null>(null);
  const [recordedBinding, setRecordedBinding] = useState<KeyBinding | null>(null);
  const [collisionWarning, setCollisionWarning] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TOUS');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Testeur de raccourcis en direct
  const [lastTestedAction, setLastTestedAction] = useState<{
    label: string;
    keyString: string;
    timestamp: number;
  } | null>(null);

  // Recharger la liste quand un raccourci change
  const refreshShortcuts = () => {
    setShortcuts(ShortcutManagerService.getShortcuts());
  };

  useEffect(() => {
    const handleShortcutsChanged = () => {
      refreshShortcuts();
    };
    window.addEventListener('sigea:shortcuts-changed', handleShortcutsChanged);
    return () => window.removeEventListener('sigea:shortcuts-changed', handleShortcutsChanged);
  }, []);

  // Écouteur pour l'enregistrement interactif des touches
  useEffect(() => {
    if (!editingShortcutId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorer si on appuie sur Échap pour annuler
      if (e.key === 'Escape' && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        setEditingShortcutId(null);
        setRecordedBinding(null);
        setCollisionWarning(null);
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const binding = ShortcutManagerService.parseEventToBinding(e);
      if (!binding) return; // Touche modificatrice seule

      setRecordedBinding(binding);

      // Vérifier collision
      const collision = ShortcutManagerService.checkCollision(binding, editingShortcutId);
      if (collision) {
        setCollisionWarning(`Attention : cette combinaison est déjà utilisée par « ${collision.label} ».`);
      } else {
        setCollisionWarning(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [editingShortcutId]);

  // Écouteur global pour tester les raccourcis dans le bac à sable
  useEffect(() => {
    const handleTestKeyDown = (e: KeyboardEvent) => {
      // Si en train d'enregistrer, ne pas tester
      if (editingShortcutId) return;

      const currentList = ShortcutManagerService.getShortcuts();
      for (const sc of currentList) {
        if (ShortcutManagerService.matchesAction(e, sc.id)) {
          setLastTestedAction({
            label: sc.label,
            keyString: ShortcutManagerService.formatBinding(sc.currentBinding),
            timestamp: Date.now()
          });
          break;
        }
      }
    };

    window.addEventListener('keydown', handleTestKeyDown);
    return () => window.removeEventListener('keydown', handleTestKeyDown);
  }, [editingShortcutId]);

  const handleStartEditing = (shortcut: ShortcutDefinition) => {
    setEditingShortcutId(shortcut.id);
    setRecordedBinding(shortcut.currentBinding);
    setCollisionWarning(null);
  };

  const handleSaveBinding = (actionId: string) => {
    if (!recordedBinding) return;

    const result = ShortcutManagerService.updateShortcut(actionId, recordedBinding);
    if (result.success) {
      setToastMessage('Raccourci clavier mis à jour avec succès.');
      setEditingShortcutId(null);
      setRecordedBinding(null);
      setCollisionWarning(null);
      refreshShortcuts();
      setTimeout(() => setToastMessage(null), 3500);
    } else {
      setCollisionWarning(result.error || 'Erreur lors de la mise à jour.');
    }
  };

  const handleResetSingle = (actionId: string) => {
    ShortcutManagerService.resetShortcut(actionId);
    refreshShortcuts();
    setToastMessage('Raccourci réinitialisé à sa valeur par défaut.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleResetAll = () => {
    if (window.confirm('Voulez-vous rétablir l\'ensemble des raccourcis clavier aux paramètres d\'usine ?')) {
      ShortcutManagerService.resetShortcut();
      refreshShortcuts();
      setToastMessage('Tous les raccourcis ont été réinitialisés aux valeurs d\'usine.');
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  // Export JSON
  const handleExportJson = () => {
    const data = ShortcutManagerService.getShortcuts().map(s => ({
      id: s.id,
      label: s.label,
      currentBinding: s.currentBinding
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SIGEA_RACCOURCIS_CLAVIER_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToastMessage('Configuration des raccourcis exportée au format JSON.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtrage
  const filteredShortcuts = shortcuts.filter(s => {
    if (selectedCategory !== 'TOUS' && s.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const bindingStr = ShortcutManagerService.formatBinding(s.currentBinding).toLowerCase();
      return (
        s.label.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        bindingStr.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs font-semibold">{toastMessage}</p>
        </div>
      )}

      {/* BANNIÈRE D'EN-TÊTE DU PANNEAU */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-indigo-400" />
                Accessibilité & Productivité Opérationnelle
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                PERSISTANCE LOCALE (LOCALSTORAGE)
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <Sliders className="w-8 h-8 text-indigo-400 shrink-0" />
              Personnalisation des Raccourcis Clavier Globaux
            </h2>

            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Configurez et réassignez les touches de raccourci de l'application selon vos préférences de travail (ex: modifier <strong>Ctrl+M</strong> pour la messagerie vers une combinaison personnalisée). Détection anti-collision intégrée.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={handleExportJson}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
              title="Exporter la configuration au format JSON"
            >
              <Download className="w-4 h-4 text-slate-300" />
              <span>Exporter JSON</span>
            </button>

            <button
              onClick={handleResetAll}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-800 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Rétablir tous les raccourcis aux paramètres d'usine"
            >
              <RotateCcw className="w-4 h-4 text-rose-400" />
              <span>Réinitialiser Tous</span>
            </button>
          </div>
        </div>

        {/* BAC À SABLE DE TEST EN DIRECT */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300 font-semibold">
              Testeur en direct : appuyez sur une combinaison de touches au clavier pour vérifier son déclenchement !
            </span>
          </div>

          {lastTestedAction ? (
            <div className="flex items-center gap-2 bg-indigo-950/90 text-indigo-200 px-3 py-1 rounded-xl border border-indigo-500/40 font-mono text-[11px] animate-in fade-in duration-200">
              <Play className="w-3 h-3 text-emerald-400" />
              <span>Déclenché : <strong>{lastTestedAction.label}</strong> ({lastTestedAction.keyString})</span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic">En attente d'une touche...</span>
          )}
        </div>
      </div>

      {/* BARRE DE FILTRES ET RECHERCHE */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
            Catégorie :
          </span>
          {(['TOUS', 'NAVIGATION', 'OUTILS', 'ACCESSIBILITE', 'SYSTEME'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs font-black'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat === 'TOUS' && 'Tous les raccourcis'}
              {cat === 'NAVIGATION' && 'Navigation'}
              {cat === 'OUTILS' && 'Outils Métier'}
              {cat === 'ACCESSIBILITE' && 'Accessibilité'}
              {cat === 'SYSTEME' && 'Système'}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher une action ou touche..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 w-60 font-medium text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* LISTE DES RACCOURCIS SOUS FORME DE CARTES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredShortcuts.map(sc => {
          const isEditing = editingShortcutId === sc.id;
          const displayBinding = isEditing && recordedBinding
            ? ShortcutManagerService.formatBinding(recordedBinding)
            : ShortcutManagerService.formatBinding(sc.currentBinding);

          return (
            <div
              key={sc.id}
              className={`bg-white rounded-2xl border p-5 transition-all shadow-xs flex flex-col justify-between ${
                isEditing
                  ? 'border-indigo-500 ring-2 ring-indigo-200 bg-indigo-50/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    sc.category === 'NAVIGATION' ? 'bg-blue-100 text-blue-800' :
                    sc.category === 'OUTILS' ? 'bg-emerald-100 text-emerald-800' :
                    sc.category === 'ACCESSIBILITE' ? 'bg-purple-100 text-purple-800' :
                    'bg-slate-100 text-slate-800'
                  }`}>
                    {sc.category}
                  </span>

                  {sc.isCustomized && (
                    <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md border border-amber-300">
                      Personnalisé
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-black text-slate-900">
                  {sc.label}
                </h3>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {sc.description}
                </p>
              </div>

              {/* ZONE COMBINAISON DE TOUCHES & ACTIONS */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {displayBinding.split(' + ').map((part, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && <span className="text-slate-400 font-bold text-xs">+</span>}
                        <kbd className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black border shadow-2xs ${
                          isEditing
                            ? 'bg-indigo-600 text-white border-indigo-700 animate-pulse'
                            : 'bg-slate-100 text-slate-800 border-slate-300'
                        }`}>
                          {part}
                        </kbd>
                      </React.Fragment>
                    ))}
                  </div>

                  {!isEditing ? (
                    <div className="flex items-center gap-1.5">
                      {sc.isCustomized && (
                        <button
                          type="button"
                          onClick={() => handleResetSingle(sc.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          title="Rétablir la touche par défaut"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleStartEditing(sc)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all cursor-pointer shadow-2xs"
                      >
                        Modifier
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingShortcutId(null);
                          setRecordedBinding(null);
                          setCollisionWarning(null);
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveBinding(sc.id)}
                        disabled={Boolean(collisionWarning)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 shadow-xs disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Valider</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* État d'enregistrement actif */}
                {isEditing && (
                  <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                      <span>Mode Enregistrement Actif</span>
                    </div>
                    <p className="text-[11px] text-indigo-700">
                      Appuyez directement sur la nouvelle combinaison souhaitée au clavier (ex: <strong>Ctrl + J</strong> ou <strong>Alt + M</strong>).
                    </p>
                    {collisionWarning && (
                      <p className="text-[11px] font-bold text-rose-700 flex items-center gap-1 pt-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        {collisionWarning}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
