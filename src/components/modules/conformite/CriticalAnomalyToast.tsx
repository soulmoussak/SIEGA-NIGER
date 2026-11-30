import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ShieldAlert,
  X,
  ArrowRight,
  BellRing,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

export interface CriticalAnomalyAlert {
  id: string;
  titre: string;
  sourceModule: string;
  entiteImpactee: string;
  gravite: 'CRITIQUE_HAUTE' | 'BLOQUANTE';
  description: string;
  regleViolee: string;
  horodatage: string;
}

interface CriticalAnomalyToastProps {
  alert: CriticalAnomalyAlert | null;
  onClose: () => void;
  onInspect: (alert: CriticalAnomalyAlert) => void;
  onNotifySG: (alert: CriticalAnomalyAlert) => void;
}

export const CriticalAnomalyToast: React.FC<CriticalAnomalyToastProps> = ({
  alert,
  onClose,
  onInspect,
  onNotifySG
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (alert) {
      setVisible(true);
      // Auto-fermeture après 10s si aucune interaction
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300);
      }, 10000);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [alert, onClose]);

  if (!alert || !visible) return null;

  return (
    <aside
      aria-label="Alerte anomalie critique"
      className="fixed bottom-6 right-6 z-50 w-full max-w-md bg-slate-950 text-white rounded-2xl shadow-2xl border-2 border-rose-500 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      {/* Barre supérieure d'alerte */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-red-800 px-4 py-2 flex items-center justify-between text-xs font-black tracking-wider uppercase">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
          </span>
          <span className="flex items-center gap-1.5">
            <AlertOctagon className="w-4 h-4" />
            Alerte Anomalie Critique DCC (Audit Données)
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            setTimeout(onClose, 300);
          }}
          className="text-white/80 hover:text-white p-0.5 rounded transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Contenu principal de l'anomalie */}
      <div className="p-4 space-y-2.5 text-xs">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-white text-sm leading-snug">{alert.titre}</h4>
          <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[9px] font-mono px-2 py-0.5 rounded-full shrink-0 font-bold">
            {alert.gravite}
          </span>
        </div>

        <p className="text-slate-300 text-[11px] leading-relaxed">
          {alert.description}
        </p>

        <div className="p-2 bg-white/5 rounded-lg border border-white/10 space-y-1 text-[11px]">
          <div className="flex items-center justify-between text-slate-400">
            <span>Module Source :</span>
            <strong className="text-white">{alert.sourceModule}</strong>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Entité Concernée :</span>
            <strong className="text-amber-400">{alert.entiteImpactee}</strong>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Règle Violée :</span>
            <span className="text-rose-300 font-mono text-[10px] truncate max-w-[200px]" title={alert.regleViolee}>
              {alert.regleViolee}
            </span>
          </div>
        </div>

        {/* Boutons d'action pour les administrateurs */}
        <div className="pt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onInspect(alert)}
            className="flex-1 py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition"
          >
            <span>Inspecter Dossier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onNotifySG(alert)}
            className="py-1.5 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition shrink-0"
            title="Transmettre d'urgence la fiche d'écart au Secrétaire Général"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>Alerter SG</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
