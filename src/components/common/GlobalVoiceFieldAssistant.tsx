import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  X,
  ChevronDown,
  Check,
  Minimize2,
  Maximize2,
  AlertCircle
} from 'lucide-react';
import { VoiceDictationService, SUPPORTED_VOICE_LANGUAGES } from '../../services/voiceDictationService';

interface GlobalVoiceFieldAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDock?: () => void;
}

interface FloatingFieldAnchor {
  top: number;
  left: number;
  label: string;
}

const IGNORED_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'range',
  'file',
  'color',
  'hidden',
  'submit',
  'button',
  'reset',
  'image',
  'password',
  'date',
  'time',
  'datetime-local',
  'month',
  'week'
]);

const isDictatableField = (el: HTMLElement | null): el is HTMLInputElement | HTMLTextAreaElement => {
  if (!el) return false;
  if (el.tagName === 'TEXTAREA') {
    const ta = el as HTMLTextAreaElement;
    if (ta.disabled || ta.readOnly) return false;
    if (ta.closest('.voice-input-wrapper') || ta.closest('[data-voice-inline="ignore"]')) return false;
    return true;
  }
  if (el.tagName === 'INPUT') {
    const inp = el as HTMLInputElement;
    if (inp.disabled || inp.readOnly) return false;
    const type = (inp.type || 'text').toLowerCase();
    if (IGNORED_INPUT_TYPES.has(type)) return false;
    if (inp.closest('.voice-input-wrapper') || inp.closest('[data-voice-inline="ignore"]')) return false;
    return true;
  }
  return false;
};

export const GlobalVoiceFieldAssistant: React.FC<GlobalVoiceFieldAssistantProps> = ({
  isOpen,
  onClose,
  onOpenDock
}) => {
  const [isListening, setIsListening] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('fr-FR');
  const [activeFieldName, setActiveFieldName] = useState<string | null>(null);
  const [interimText, setInterimText] = useState('');
  const [lastInsertedText, setLastInsertedText] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [floatingAnchor, setFloatingAnchor] = useState<FloatingFieldAnchor | null>(null);
  const [showManualFallback, setShowManualFallback] = useState(false);
  const [manualInputValue, setManualInputValue] = useState('');
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const activeInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const resolveFieldLabel = useCallback((input: HTMLInputElement | HTMLTextAreaElement): string => {
    const placeholder = input.placeholder;
    const ariaLabel = input.getAttribute('aria-label');
    const name = input.name || input.id;
    const labelEl = input.id ? document.querySelector(`label[for="${input.id}"]`) : null;
    const closestLabel = input.closest('label');
    const labelText = (labelEl?.textContent || closestLabel?.textContent)?.replace('*', '').trim();
    return labelText || ariaLabel || placeholder || name || 'Champ de saisie actif';
  }, []);

  const updateAnchorPosition = useCallback(() => {
    const target = activeInputRef.current;
    if (!target || !document.body.contains(target)) {
      setFloatingAnchor(null);
      return;
    }
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0 || rect.bottom < 0 || rect.top > window.innerHeight) {
      setFloatingAnchor(null);
      return;
    }
    setFloatingAnchor({
      top: Math.max(8, Math.min(window.innerHeight - 40, rect.top + 4)),
      left: Math.max(8, Math.min(window.innerWidth - 38, rect.right - 32)),
      label: resolveFieldLabel(target)
    });
  }, [resolveFieldLabel]);

  // Détection universelle en continu de tout champ de formulaire administratif ciblé dans le DOM
  useEffect(() => {
    const handleFocusChange = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (isDictatableField(target)) {
        activeInputRef.current = target;
        setActiveFieldName(resolveFieldLabel(target));
        updateAnchorPosition();
      }
    };

    const handleFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as HTMLElement | null;
      if (next && next.closest('[data-voice-assistant-ui="true"]')) {
        return;
      }
      setTimeout(() => {
        const currentActive = document.activeElement as HTMLElement | null;
        if (currentActive?.closest('[data-voice-assistant-ui="true"]')) return;
        if (!isDictatableField(currentActive)) {
          setFloatingAnchor(null);
        }
      }, 150);
    };

    document.addEventListener('focusin', handleFocusChange);
    document.addEventListener('focusout', handleFocusOut);
    window.addEventListener('scroll', updateAnchorPosition, true);
    window.addEventListener('resize', updateAnchorPosition);

    return () => {
      document.removeEventListener('focusin', handleFocusChange);
      document.removeEventListener('focusout', handleFocusOut);
      window.removeEventListener('scroll', updateAnchorPosition, true);
      window.removeEventListener('resize', updateAnchorPosition);
    };
  }, [resolveFieldLabel, updateAnchorPosition]);

  // Injection universelle de texte dans le champ actif du DOM avec notification React
  const injectTextIntoActiveElement = useCallback((text: string) => {
    let target = activeInputRef.current;

    if (!target || !document.body.contains(target)) {
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
        target = activeEl as HTMLInputElement | HTMLTextAreaElement;
      }
    }

    if (!target) {
      setLastInsertedText(`Dicté : « ${text} » (Sélectionnez un champ)`);
      return;
    }

    const isNumeric = (target as HTMLInputElement).type === 'number';
    const processedText = isNumeric
      ? String(VoiceDictationService.parseSpokenNumber(text))
      : VoiceDictationService.formatPunctuation(text);

    try {
      const start = target.selectionStart ?? target.value.length;
      const end = target.selectionEnd ?? target.value.length;
      const currentValue = target.value || '';

      const separator = currentValue && start > 0 && !currentValue.charAt(start - 1).match(/\s/) ? ' ' : '';
      const newValue = isNumeric
        ? processedText
        : currentValue.slice(0, start) + separator + processedText + currentValue.slice(end);

      const prototype =
        target.tagName === 'INPUT'
          ? window.HTMLInputElement.prototype
          : window.HTMLTextAreaElement.prototype;
      const nativeSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;

      if (nativeSetter) {
        nativeSetter.call(target, newValue);
      } else {
        target.value = newValue;
      }

      target.dispatchEvent(new Event('input', { bubbles: true }));
      target.dispatchEvent(new Event('change', { bubbles: true }));

      if (!isNumeric && typeof target.setSelectionRange === 'function') {
        const newCursorPos = start + separator.length + processedText.length;
        try {
          target.setSelectionRange(newCursorPos, newCursorPos);
        } catch {}
      }

      setLastInsertedText(processedText);
    } catch (err) {
      console.warn('Erreur injection saisie vocale:', err);
    }
  }, []);

  // Configuration Web Speech API permanente (dès que l'assistant est ouvert ou via bouton contextuel)
  useEffect(() => {
    if (!VoiceDictationService.isSupported()) {
      return;
    }

    const recognition = VoiceDictationService.createRecognition({
      language: selectedLanguage,
      continuous: true,
      interimResults: true
    });

    if (!recognition) return;

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let currentInterim = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += text;
        } else {
          currentInterim += text;
        }
      }

      setInterimText(currentInterim);

      if (finalTranscript.trim()) {
        injectTextIntoActiveElement(finalTranscript.trim());
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('VoiceAssistant Recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setVoiceWarning('Accès au microphone refusé par le navigateur.');
        setIsListening(false);
      } else if (event.error !== 'no-speech') {
        setVoiceWarning(`Reconnaissance interrompue (${event.error}).`);
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText('');
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, [selectedLanguage, injectTextIntoActiveElement]);

  const toggleListening = () => {
    if (!VoiceDictationService.isSupported()) {
      setShowManualFallback(prev => !prev);
      setVoiceWarning('API vocale navigateur inactive : saisie assistée sans clavier disponible ci-dessous.');
      if (!isOpen && onOpenDock) onOpenDock();
      return;
    }

    if (!recognitionRef.current) return;

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
      setInterimText('');
    } else {
      setVoiceWarning(null);
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.warn('Impossible de démarrer la reconnaissance:', e);
        setIsListening(false);
      }
    }
  };

  const handleSubmitManualFallback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInputValue.trim()) return;
    injectTextIntoActiveElement(manualInputValue.trim());
    setManualInputValue('');
    setShowManualFallback(false);
  };

  const currentLangObj =
    SUPPORTED_VOICE_LANGUAGES.find(l => l.code === selectedLanguage) || SUPPORTED_VOICE_LANGUAGES[0];

  return (
    <>
      {/* 1. Bouton Microphone Contextuel Automatique ancré sur TOUT champ administratif ciblé */}
      {floatingAnchor && !isOpen && (
        <div
          data-voice-assistant-ui="true"
          style={{ top: `${floatingAnchor.top}px`, left: `${floatingAnchor.left}px` }}
          className="fixed z-40 flex items-center gap-1 animate-in fade-in duration-150"
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={toggleListening}
            title={
              isListening
                ? `Arrêter la dictée vocale sur : ${floatingAnchor.label}`
                : `Dicter au micro dans : ${floatingAnchor.label} (Saisie terrain)`
            }
            className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-md border transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700 animate-pulse ring-2 ring-rose-400'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
            }`}
            aria-label={`Activer la saisie vocale pour ${floatingAnchor.label}`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>

          {isListening && interimText && (
            <div className="absolute right-9 top-0 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-lg border-2 border-emerald-600 whitespace-nowrap max-w-[220px] truncate">
              « {interimText} »
            </div>
          )}
        </div>
      )}

      {/* 2. Dock Principal de Saisie Vocale Terrain (Alt+V) */}
      {isOpen && (
        <div
          data-voice-assistant-ui="true"
          className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200 select-none"
        >
          <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border-2 border-emerald-600/70 p-3.5 w-80 sm:w-96">
            {/* En-tête du dock vocal */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
                  <Mic className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Dictée Vocale Terrain</span>
                    <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded font-mono font-bold border border-emerald-300 dark:border-emerald-700">
                      MEN V5.0
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                    Universelle sur tous les champs administratifs
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                  title={isMinimized ? "Agrandir l'assistant vocal" : 'Réduire'}
                >
                  {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                  title="Fermer l'assistant de saisie vocale"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Corps principal */}
            {!isMinimized && (
              <div className="py-2.5 space-y-2.5">
                {/* Indicateur de champ ciblé */}
                <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2.5 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[9.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                      Champ Cible Actif :
                    </span>
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 truncate block">
                      {activeFieldName || 'Touchez un champ du formulaire...'}
                    </span>
                  </div>

                  {/* Sélecteur de langue parlée */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                      className="px-2 py-1 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1 border border-slate-300 dark:border-slate-600 shadow-2xs transition cursor-pointer"
                      title="Changer la langue de reconnaissance vocale"
                    >
                      <span>{currentLangObj.flag}</span>
                      <span className="hidden sm:inline">{currentLangObj.label.split(' ')[0]}</span>
                      <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-300" />
                    </button>

                    {isLangMenuOpen && (
                      <div className="absolute right-0 bottom-full mb-1 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1 z-50">
                        <div className="px-2 py-1 text-[9px] font-bold uppercase text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700 mb-1">
                          Langue de Dictée
                        </div>
                        {SUPPORTED_VOICE_LANGUAGES.map(lang => (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => {
                              setSelectedLanguage(lang.code);
                              setIsLangMenuOpen(false);
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition cursor-pointer ${
                              selectedLanguage === lang.code
                                ? 'bg-emerald-600 text-white font-bold'
                                : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <span>{lang.flag}</span>
                              <span>{lang.label}</span>
                            </span>
                            {selectedLanguage === lang.code && <Check className="w-3 h-3" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bouton d'action principal */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={toggleListening}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98 ${
                      isListening
                        ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse ring-4 ring-rose-400/30'
                        : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-4 h-4 animate-bounce" />
                        <span>À l'écoute... (Cliquez pour stopper)</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Démarrer la Dictée Vocale</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Avertissement / Repli inline sans window.prompt */}
                {voiceWarning && (
                  <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 text-[10.5px] text-amber-950 dark:text-amber-100 flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                    <span>{voiceWarning}</span>
                  </div>
                )}

                {showManualFallback && (
                  <form onSubmit={handleSubmitManualFallback} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={manualInputValue}
                      onChange={(e) => setManualInputValue(e.target.value)}
                      placeholder="Saisie assistée à injecter..."
                      className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Insérer
                    </button>
                  </form>
                )}

                {/* Affichage de la parole en direct */}
                {isListening && (
                  <div className="bg-rose-50 dark:bg-rose-950/60 p-2.5 rounded-xl border border-rose-300 dark:border-rose-700 text-xs">
                    <div className="flex items-center gap-1.5 text-rose-800 dark:text-rose-200 font-bold text-[10px] uppercase tracking-wider mb-1">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                      <span>Enregistrement en direct :</span>
                    </div>
                    <div className="text-slate-800 dark:text-slate-100 italic font-mono text-[11px] min-h-[20px]">
                      {interimText ? `« ${interimText} »` : 'Parlez distinctement dans le microphone...'}
                    </div>
                  </div>
                )}

                {/* Dernier texte inséré */}
                {lastInsertedText && !isListening && (
                  <div className="text-[10.5px] text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 p-1.5 rounded-lg flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">Dernière insertion : « {lastInsertedText} »</span>
                  </div>
                )}

                {/* Guide rapide des commandes orales */}
                <div className="text-[9.5px] text-slate-600 dark:text-slate-300 flex items-center justify-between pt-1">
                  <span>Commandes : « virgule », « point », « à la ligne »</span>
                  <span className="text-amber-800 dark:text-amber-300 font-mono font-bold">Alt+V</span>
                </div>
              </div>
            )}

            {/* Vue compacte réduite */}
            {isMinimized && (
              <div className="pt-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {activeFieldName || 'Prêt pour la dictée'}
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={toggleListening}
                  className={`p-1.5 rounded-lg text-white font-bold transition cursor-pointer ${
                    isListening ? 'bg-rose-600 animate-pulse' : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
