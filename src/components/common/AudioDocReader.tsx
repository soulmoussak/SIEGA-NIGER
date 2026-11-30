import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Pause, Play, Square, FastForward, Sparkles, CheckCircle2 } from 'lucide-react';

export interface AudioDocReaderProps {
  title: string;
  text: string;
  subtitle?: string;
  variant?: 'button' | 'compact' | 'player';
  size?: 'sm' | 'md';
  className?: string;
  label?: string;
}

export const AudioDocReader: React.FC<AudioDocReaderProps> = ({
  title,
  text,
  subtitle,
  variant = 'button',
  size = 'sm',
  className = '',
  label = 'Lecture Audio'
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [showPlayer, setShowPlayer] = useState<boolean>(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleStartPlay = () => {
    if (!isSupported) {
      return;
    }

    window.speechSynthesis.cancel();

    // Nettoyer le texte pour une lecture naturelle et solennelle
    const cleanText = text
      .replace(/[*_#`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const fullSpeech = `${title}. ${subtitle ? subtitle + '.' : ''} ${cleanText}`;
    const utterance = new SpeechSynthesisUtterance(fullSpeech);

    // Voix française si disponible
    const voices = window.speechSynthesis.getVoices();
    const frenchVoice = voices.find(v => v.lang.startsWith('fr') || v.lang.includes('FR'));
    if (frenchVoice) {
      utterance.voice = frenchVoice;
    }

    utterance.lang = 'fr-FR';
    utterance.rate = speechRate;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
      setShowPlayer(true);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePause = () => {
    if (!isPlaying) {
      handleStartPlay();
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleCycleRate = () => {
    const nextRate = speechRate === 1 ? 1.25 : speechRate === 1.25 ? 1.5 : 1;
    setSpeechRate(nextRate);
    if (isPlaying) {
      // Relancer avec le nouveau débit
      handleStartPlay();
    }
  };

  if (!isSupported) {
    return null;
  }

  // Variant compacte (pour les lignes de tableaux ou fiches réduites)
  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (isPlaying) {
            handleStop();
          } else {
            handleStartPlay();
          }
        }}
        title={isPlaying ? "Arrêter la lecture audio" : `Lecture Audio TTS : ${title}`}
        className={`p-1.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
          isPlaying
            ? 'bg-amber-500 text-white border-amber-600 shadow-xs animate-pulse'
            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
        } ${className}`}
      >
        {isPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-amber-700" />}
      </button>
    );
  }

  return (
    <div className={`inline-flex flex-col gap-1.5 ${className}`}>
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isPlaying) {
              handleTogglePause();
            } else {
              handleStartPlay();
            }
          }}
          className={`font-bold transition-all rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs ${
            size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
          } ${
            isPlaying
              ? 'bg-amber-600 hover:bg-amber-700 text-white ring-2 ring-amber-300'
              : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
          }`}
          title={`Écouter le document officiel par synthèse vocale TTS : ${title}`}
        >
          {isPlaying ? (
            isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Reprendre Audio</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span className="flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  En Lecture Audio
                </span>
              </>
            )
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>{label}</span>
            </>
          )}
        </button>

        {isPlaying && (
          <div className="flex items-center gap-1 bg-amber-100/80 px-2 py-1 rounded-lg border border-amber-300 text-xs">
            {/* Bouton Arrêt */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStop();
              }}
              className="p-1 text-slate-700 hover:text-red-700 hover:bg-white/80 rounded transition-colors"
              title="Arrêter la lecture"
            >
              <Square className="w-3 h-3 fill-current" />
            </button>

            {/* Sélecteur de vitesse */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCycleRate();
              }}
              className="px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-950 hover:bg-white/80 rounded transition-colors"
              title="Changer la vitesse de lecture"
            >
              {speechRate}x
            </button>
          </div>
        )}
      </div>

      {/* Barre d'état sonore dynamique quand la lecture est en cours */}
      {isPlaying && !isPaused && (
        <div className="flex items-center gap-1 px-1">
          <span className="text-[10px] text-amber-800 font-medium">Synthèse TTS :</span>
          <div className="flex items-end gap-0.5 h-2.5">
            <span className="w-1 bg-amber-500 rounded-full animate-bounce h-2" style={{ animationDelay: '0ms' }} />
            <span className="w-1 bg-amber-600 rounded-full animate-bounce h-3" style={{ animationDelay: '150ms' }} />
            <span className="w-1 bg-amber-500 rounded-full animate-bounce h-1.5" style={{ animationDelay: '300ms' }} />
            <span className="w-1 bg-amber-700 rounded-full animate-bounce h-2.5" style={{ animationDelay: '75ms' }} />
          </div>
          <span className="text-[9px] text-slate-500 font-mono truncate max-w-[140px]">{title}</span>
        </div>
      )}
    </div>
  );
};
