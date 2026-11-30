/**
 * SIGEA-MEN Niger - Baromètre Interactif de Qualité de Données
 * Affiche en temps réel le score de complétude, de conformité des formats et de base légale
 */

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  FileCheck, 
  HelpCircle,
  Sparkles,
  Scale
} from 'lucide-react';
import { RapportQualiteDonnee } from '../../services/dataQualityEngine';

interface DataQualityBarometerProps {
  rapport: RapportQualiteDonnee;
  titre?: string;
  showDetailsDefault?: boolean;
  compact?: boolean;
}

export const DataQualityBarometer: React.FC<DataQualityBarometerProps> = ({
  rapport,
  titre = 'Indice Républicain de Qualité & Conformité des Données',
  showDetailsDefault = false,
  compact = false
}) => {
  const [showDetails, setShowDetails] = useState(showDetailsDefault);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-700 bg-emerald-50 border-emerald-300';
    if (score >= 75) return 'text-amber-700 bg-amber-50 border-amber-300';
    return 'text-rose-700 bg-rose-50 border-rose-300';
  };

  const getBarColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-600';
    if (score >= 75) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  if (compact) {
    return (
      <div className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-3 ${getScoreColor(rapport.scoreGlobal)}`}>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span className="font-bold">Indice Qualité :</span>
          <span className="font-mono font-black">{rapport.scoreGlobal}%</span>
          <span className="text-[11px] opacity-80">({rapport.statut === 'EXCELLENT' ? 'Conforme CCT' : rapport.statut === 'ACCEPTABLE' ? 'Acceptable' : 'Anomalies'})</span>
        </div>
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="text-[11px] underline font-bold cursor-pointer"
        >
          {showDetails ? 'Masquer' : 'Détails'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
      {/* Entête du Baromètre */}
      <div className="p-3.5 sm:p-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border shadow-2xs ${getScoreColor(rapport.scoreGlobal)}`}>
            {rapport.scoreGlobal}%
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                Titre IX & Annexe N · MDM
              </span>
              <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${getScoreColor(rapport.scoreGlobal)}`}>
                {rapport.statut === 'EXCELLENT' && '✓ Qualité Maximale'}
                {rapport.statut === 'ACCEPTABLE' && '⚠ Niveau Acceptable'}
                {rapport.statut === 'NON_CONFORME_BLOQUANT' && '✕ Non-Conforme'}
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">
              {titre}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {rapport.estValidePourProduction ? (
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Prêt pour Enregistrement WORM
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Correction Obligatoire
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            title="Afficher/Masquer les critères"
          >
            {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Jauges des 4 Piliers Républicains */}
      <div className="p-3.5 sm:p-4 grid grid-cols-2 md:grid-cols-4 gap-3 bg-white">
        <div className="space-y-1 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-600 font-medium">Complétude</span>
            <span className="font-mono font-bold text-slate-900">{rapport.scoresPiliers.completude}%</span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${getBarColor(rapport.scoresPiliers.completude)}`} style={{ width: `${rapport.scoresPiliers.completude}%` }} />
          </div>
        </div>

        <div className="space-y-1 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-600 font-medium">Format Républicain</span>
            <span className="font-mono font-bold text-slate-900">{rapport.scoresPiliers.conformite}%</span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${getBarColor(rapport.scoresPiliers.conformite)}`} style={{ width: `${rapport.scoresPiliers.conformite}%` }} />
          </div>
        </div>

        <div className="space-y-1 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-600 font-medium">Base Légale</span>
            <span className="font-mono font-bold text-slate-900">{rapport.scoresPiliers.baseLegale}%</span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${getBarColor(rapport.scoresPiliers.baseLegale)}`} style={{ width: `${rapport.scoresPiliers.baseLegale}%` }} />
          </div>
        </div>

        <div className="space-y-1 p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-600 font-medium">Exactitude</span>
            <span className="font-mono font-bold text-slate-900">{rapport.scoresPiliers.exactitude}%</span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${getBarColor(rapport.scoresPiliers.exactitude)}`} style={{ width: `${rapport.scoresPiliers.exactitude}%` }} />
          </div>
        </div>
      </div>

      {/* Détails déroulants des critères & anomalies */}
      {showDetails && (
        <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-3 animate-fadeIn">
          {rapport.anomaliesBloquantes.length > 0 && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                Anomalies à corriger avant enregistrement officiel :
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-2 text-[11px]">
                {rapport.anomaliesBloquantes.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Audit détaillé des points de contrôle :
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {rapport.criteres.map((c) => (
                <div 
                  key={c.code}
                  className={`p-2 rounded-md border text-xs flex items-start gap-2 ${
                    c.estConforme ? 'bg-white border-slate-200 text-slate-700' : 'bg-rose-50/70 border-rose-200 text-rose-950'
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {c.estConforme ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[11px]">{c.nom}</div>
                    <div className="text-[10px] text-slate-500 leading-tight">{c.message}</div>
                    {c.recommandation && !c.estConforme && (
                      <div className="text-[10px] text-amber-800 font-medium mt-0.5">
                        💡 {c.recommandation}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
