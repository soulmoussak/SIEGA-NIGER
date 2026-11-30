import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { VoiceDictationService } from '../../services/voiceDictationService';

export interface SpeechDictationButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  size?: 'xs' | 'sm' | 'md';
  language?: string;
  isNumeric?: boolean;
  tooltip?: string;
  iconOnly?: boolean;
  autoFormatPunctuation?: boolean;
}

export const SpeechDictationButton: React.FC<SpeechDictationButtonProps> = ({
  onTranscript,
  className = '',
  size = 'sm',
  language = 'fr-FR',
  isNumeric = false,
  tooltip,
  iconOnly = false,
  autoFormatPunctuation = true
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [interimText, setInterimText] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!VoiceDictationService.isSupported()) {
      setIsSupported(false);
      return;
    }

    const recognition = VoiceDictationService.createRecognition({
      language,
      continuous: true,
      interimResults: true
    });

    if (!recognition) {
      setIsSupported(false);
      return;
    }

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
        let processed: string | number = finalTranscript.trim();

        if (isNumeric) {
          processed = VoiceDictationService.parseSpokenNumber(processed);
          onTranscript(String(processed));
        } else {
          if (autoFormatPunctuation) {
            processed = VoiceDictationService.formatPunctuation(processed);
          }
          onTranscript(String(processed));
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('SpeechRecognition error:', event.error);
      if (event.error === 'not-allowed') {
        setErrorMessage('Accès micro refusé');
      } else if (event.error !== 'no-speech') {
        setErrorMessage(`Erreur micro (${event.error})`);
      }
      setIsListening(false);
      setInterimText('');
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
  }, [language, isNumeric, autoFormatPunctuation, onTranscript]);

  const toggleListening = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSupported) {
      setErrorMessage('Reconnaissance vocale non disponible sur ce navigateur');
      setTimeout(() => setErrorMessage(null), 4000);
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
      setErrorMessage(null);
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Impossible de démarrer la reconnaissance vocale:', err);
        setIsListening(false);
      }
    }
  };

  const isSmall = size === 'sm';
  const isXs = size === 'xs';

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={toggleListening}
        title={
          tooltip ||
          (isListening
            ? 'Arrêter la dictée vocale'
            : isSupported
            ? 'Cliquer pour dicter au micro (Saisie terrain sans clavier)'
            : 'Dictée vocale')
        }
        className={`inline-flex items-center justify-center font-bold rounded-lg transition-all cursor-pointer ${
          isListening
            ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse ring-2 ring-rose-400 shadow-xs'
            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
        } ${isXs ? 'p-1 text-[10px]' : isSmall ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'} ${className}`}
      >
        {isListening ? (
          <>
            <MicOff className={isXs ? 'w-2.5 h-2.5' : isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
            {!iconOnly && !isXs && <span className="ml-1">À l'écoute...</span>}
          </>
        ) : (
          <>
            <Mic className={`${isXs ? 'w-2.5 h-2.5' : isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-emerald-600 dark:text-emerald-400`} />
            {!iconOnly && !isXs && <span className="ml-1">Dicter</span>}
          </>
        )}
      </button>

      {/* Rendu temporaire pendant la parole */}
      {isListening && interimText && (
        <div className="absolute bottom-full mb-1 left-0 z-50 bg-white text-slate-900 text-[10px] font-bold px-2.5 py-1 rounded-md shadow-xl whitespace-nowrap border-2 border-emerald-600 flex items-center gap-1.5 animate-fadeIn">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
          <span className="italic">« {interimText} »</span>
        </div>
      )}

      {errorMessage && (
        <span
          className="absolute left-full ml-1.5 whitespace-nowrap bg-rose-900 text-rose-100 text-[10px] px-2 py-0.5 rounded shadow-md z-30 flex items-center gap-1 cursor-pointer"
          onClick={() => setErrorMessage(null)}
        >
          <AlertCircle className="w-3 h-3 text-rose-400" />
          {errorMessage}
        </span>
      )}
    </div>
  );
};
