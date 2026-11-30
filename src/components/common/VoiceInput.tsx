import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle, Volume2, Globe, Check, Sparkles } from 'lucide-react';
import { VoiceDictationService, SUPPORTED_VOICE_LANGUAGES } from '../../services/voiceDictationService';

/* ==========================================================================
   1. BOUTON MICROPHONE ISOLÉ (POUR CELLULES DE TABLEAUX OU EN-TÊTES DE CHAMPS)
   ========================================================================== */

export interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  size?: 'xs' | 'sm' | 'md';
  language?: string;
  isNumeric?: boolean;
  tooltip?: string;
  autoFormatPunctuation?: boolean;
}

export const VoiceMicButton: React.FC<VoiceMicButtonProps> = ({
  onTranscript,
  className = '',
  size = 'xs',
  language = 'fr-FR',
  isNumeric = false,
  tooltip,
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
        let processedText: string | number = finalTranscript.trim();

        if (isNumeric) {
          processedText = VoiceDictationService.parseSpokenNumber(processedText);
          onTranscript(String(processedText));
        } else {
          if (autoFormatPunctuation) {
            processedText = VoiceDictationService.formatPunctuation(processedText);
          }
          onTranscript(String(processedText));
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Erreur VoiceRecognition:', event.error);
      if (event.error === 'not-allowed') {
        setErrorMessage('Microphone refusé');
      } else if (event.error !== 'no-speech') {
        setErrorMessage(`Erreur (${event.error})`);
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
      setErrorMessage('Micro Web Speech indisponible sur ce navigateur');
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
        console.warn('Échec démarrage micro:', err);
        setIsListening(false);
      }
    }
  };

  const sizeClasses = {
    xs: 'p-1 text-[10px]',
    sm: 'px-1.5 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs'
  }[size];

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4'
  }[size];

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={toggleListening}
        title={
          tooltip ||
          (isListening
            ? "Arrêter la saisie vocale"
            : isSupported
            ? "Activer la saisie vocale (dictée terrain sans clavier)"
            : "Dictée vocale non disponible")
        }
        className={`inline-flex items-center justify-center rounded-md font-bold transition-all cursor-pointer ${
          isListening
            ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse ring-2 ring-rose-400 shadow-xs'
            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
        } ${sizeClasses} ${className}`}
      >
        {isListening ? (
          <>
            <MicOff className={iconSizes} />
            {size !== 'xs' && <span className="ml-1 text-[10px]">Écoute...</span>}
          </>
        ) : (
          <>
            <Mic className={`${iconSizes} text-emerald-700 dark:text-emerald-400`} />
            {size === 'md' && <span className="ml-1">Dicter</span>}
          </>
        )}
      </button>

      {/* Infobulle de transcription en direct (pendant l'écoute) */}
      {isListening && interimText && (
        <div className="absolute bottom-full mb-1 left-0 z-50 bg-white text-slate-900 text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap border-2 border-emerald-600 flex items-center gap-1.5 animate-fadeIn">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
          <span className="italic">« {interimText} »</span>
        </div>
      )}

      {/* Message d'erreur discret */}
      {errorMessage && (
        <span
          onClick={() => setErrorMessage(null)}
          className="absolute left-full ml-1.5 whitespace-nowrap bg-rose-900 text-rose-100 text-[10px] px-1.5 py-0.5 rounded shadow z-40 flex items-center gap-1 cursor-pointer"
        >
          <AlertCircle className="w-3 h-3 text-rose-300" />
          {errorMessage}
        </span>
      )}
    </div>
  );
};

/* ==========================================================================
   2. CHAMP DE SAISIE ENRICHI PAR DICTÉE VOCALE (VoiceInput)
   Remplace <input> avec bouton microphone intégré sur le bord droit
   ========================================================================== */

export interface VoiceInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string | number;
  onChangeValue: (value: string) => void;
  language?: string;
  isNumeric?: boolean;
  wrapperClassName?: string;
  hideMicButton?: boolean;
  appendMode?: boolean; // Si true, ajoute le texte à la suite; si false, remplace
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  value,
  onChangeValue,
  language = 'fr-FR',
  isNumeric = false,
  wrapperClassName = '',
  hideMicButton = false,
  appendMode = false,
  className = '',
  type = 'text',
  disabled,
  placeholder,
  ...props
}) => {
  const isNumberType = type === 'number' || isNumeric;

  const handleTranscript = (transcript: string) => {
    if (isNumberType) {
      const parsed = VoiceDictationService.parseSpokenNumber(transcript);
      onChangeValue(String(parsed));
      return;
    }

    if (appendMode && value) {
      const current = String(value);
      const separator = current && !current.endsWith(' ') ? ' ' : '';
      onChangeValue(`${current}${separator}${transcript}`);
    } else {
      onChangeValue(transcript);
    }
  };

  return (
    <div className={`voice-input-wrapper relative flex items-center w-full ${wrapperClassName}`}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChangeValue(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2 pl-3 ${
          !hideMicButton && !disabled ? 'pr-9' : 'pr-3'
        } font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F6CBD] disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 transition-colors ${className}`}
        {...props}
      />

      {!hideMicButton && !disabled && (
        <div className="absolute right-1.5 flex items-center">
          <VoiceMicButton
            size="xs"
            isNumeric={isNumberType}
            language={language}
            onTranscript={handleTranscript}
            tooltip="Dicter ce champ au micro (Saisie terrain)"
          />
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   3. ZONE DE TEXTE MULTILIGNE ENRICHIE PAR DICTÉE VOCALE (VoiceTextarea)
   ========================================================================== */

export interface VoiceTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChangeValue: (value: string) => void;
  language?: string;
  wrapperClassName?: string;
  hideMicButton?: boolean;
}

export const VoiceTextarea: React.FC<VoiceTextareaProps> = ({
  value,
  onChangeValue,
  language = 'fr-FR',
  wrapperClassName = '',
  hideMicButton = false,
  className = '',
  disabled,
  rows = 3,
  placeholder,
  ...props
}) => {
  const handleTranscript = (transcript: string) => {
    const current = value || '';
    const separator = current && !current.endsWith(' ') && !current.endsWith('\n') ? ' ' : '';
    onChangeValue(`${current}${separator}${transcript}`);
  };

  return (
    <div className={`voice-input-wrapper relative flex flex-col w-full ${wrapperClassName}`}>
      <textarea
        value={value}
        onChange={(e) => onChangeValue(e.target.value)}
        disabled={disabled}
        rows={rows}
        placeholder={placeholder}
        className={`w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 pb-7 font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F6CBD] disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 transition-colors ${className}`}
        {...props}
      />

      {!hideMicButton && !disabled && (
        <div className="absolute bottom-1.5 right-2 flex items-center gap-1.5 bg-white/90 dark:bg-slate-800/90 px-1 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
          <span className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">
            Dictée Vocale
          </span>
          <VoiceMicButton
            size="xs"
            isNumeric={false}
            language={language}
            onTranscript={handleTranscript}
            tooltip="Dicter ce paragraphe ou rapport au micro"
          />
        </div>
      )}
    </div>
  );
};
