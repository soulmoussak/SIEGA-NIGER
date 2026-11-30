import React, { useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  Building2,
  Users,
  Compass,
  FileText,
  Send,
  Zap,
  RefreshCw
} from 'lucide-react';

interface Recommendation {
  id: string;
  priorite: 'URGENTE' | 'STRATEGIQUE' | 'OPTIMISATION';
  domaine: 'RH_AFFECTATION' | 'CANTINES' | 'INFRASTRUCTURES' | 'EXAMENS';
  titre: string;
  constat: string;
  sourceModule: string;
  recommandation: string;
  gainAttendu: string;
  actionLabel: string;
  executee: boolean;
}

export const AssistantPilotageNational: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [recommendations, setRecommendations] = useState<Recommendation[]>([
    {
      id: 'REC-2026-001',
      priorite: 'URGENTE',
      domaine: 'RH_AFFECTATION',
      titre: 'Déficit critique d\'enseignants scientifiques dans les collèges de Tillabéri & Diffa',
      constat: 'Ratio élèves/professeur de mathématiques supérieur à 65:1 dans 38 CEG ruraux, contre une moyenne nationale de 38:1.',
      sourceModule: 'Module RH & Postes Budgétaires',
      recommandation: 'Déployer d\'urgence 45 enseignants contractuels scientifiques du vivier national vers les inspections de Tillabéri et Diffa.',
      gainAttendu: 'Réduction de 40% du déficit et reprise des cours pour 3 800 élèves de 3ème.',
      actionLabel: 'Initier Plan d\'Affectation d\'Urgence',
      executee: false
    },
    {
      id: 'REC-2026-002',
      priorite: 'URGENTE',
      domaine: 'CANTINES',
      titre: 'Alerte stock vivres cantines scolaires dans 42 écoles de brousse (Maradi & Tahoua)',
      constat: 'Les réserves de céréales descendent sous le seuil critique de 10 jours ouvrés avec risque de déscolarisation immédiat.',
      sourceModule: 'Module Cantines & Nutrition',
      recommandation: 'Déclencher la commande groupée d\'urgence DAF auprès de l\'OPVN avec convoyage sécurisé.',
      gainAttendu: 'Maintien de la fréquentation scolaire de 14 200 élèves en zone vulnérable.',
      actionLabel: 'Activer Dotation d\'Urgence DAF',
      executee: false
    },
    {
      id: 'REC-2026-003',
      priorite: 'STRATEGIQUE',
      domaine: 'INFRASTRUCTURES',
      titre: 'Résorption des classes paillotes : priorisation Zinder Sud et Dosso Ouest',
      constat: '94 salles sous paillote subissent de fortes dégradations avec le vent saharien avant la saison des pluies.',
      sourceModule: 'Module Infrastructures & Carte Scolaire',
      recommandation: 'Réallouer 320 millions FCFA du budget PTF / Banque Mondiale sur les kits préfabriqués modulaires durables.',
      gainAttendu: 'Remplacement pérenne de 94 paillotes par des salles semi-durables sécurisées.',
      actionLabel: 'Valider Arbitrage Budgétaire PTF',
      executee: false
    },
    {
      id: 'REC-2026-004',
      priorite: 'OPTIMISATION',
      domaine: 'EXAMENS',
      titre: 'Pré-inscription BEPC & Baccalauréat 2026 : anticipation des centres délocalisés',
      constat: 'Taux de conformité biométrique des candidats atteint 94.2% à Niamey contre 71% à Agadez.',
      sourceModule: 'Module Examens & Authentification',
      recommandation: 'Dépêcher deux équipes mobiles de certification biométrique pour clôturer les listes définitives.',
      gainAttendu: '100% de candidats audités sans risque de fraude sur l\'identité.',
      actionLabel: 'Déployer Équipes Mobiles',
      executee: false
    }
  ]);

  const handleExecuteAction = (id: string, actionLabel: string) => {
    setRecommendations(prev => prev.map(r => r.id === id ? { ...r, executee: true } : r));
    setFeedback(`Action déclenchée : « ${actionLabel} ». Ordre de mission et workflow transmis aux directions sectorielles !`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleRerunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setFeedback('Analyse prédictive de l\'Assistant Pilotage mise à jour avec les dernières remontées DREN.');
      setTimeout(() => setFeedback(null), 4000);
    }, 800);
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-lg border border-indigo-800/60 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-800/50 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/30">
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white">
                Assistant Pilotage Stratégique · Recommandations Proactives
              </h3>
              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" /> IA Décisionnelle MEN
              </span>
            </div>
            <p className="text-xs text-indigo-200/80">
              Détection automatique des tendances critiques et propositions d'arbitrages prioritaires pour le Ministre et les Directeurs
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRerunAnalysis}
          disabled={isAnalyzing}
          className="px-3 py-1.5 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-indigo-400/30"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin text-amber-300' : ''}`} />
          <span>Actualiser l'Analyse</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 rounded-xl text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Grille des recommandations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {recommendations.map((rec) => {
          const isUrgente = rec.priorite === 'URGENTE';
          const isStrat = rec.priorite === 'STRATEGIQUE';

          return (
            <div
              key={rec.id}
              className={`p-4 rounded-xl border transition-all space-y-2.5 ${
                rec.executee
                  ? 'bg-slate-800/40 border-emerald-500/40 opacity-90'
                  : isUrgente
                  ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-400'
                  : isStrat
                  ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400'
                  : 'bg-indigo-950/30 border-indigo-500/30 hover:border-indigo-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full font-mono ${
                    isUrgente
                      ? 'bg-rose-500/30 text-rose-300 border border-rose-500/50'
                      : isStrat
                      ? 'bg-amber-500/30 text-amber-300 border border-amber-500/50'
                      : 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                  }`}
                >
                  {rec.priorite} · {rec.domaine.replace(/_/g, ' ')}
                </span>
                <span className="text-[10px] text-indigo-300 font-mono">{rec.sourceModule}</span>
              </div>

              <h4 className="font-bold text-white text-xs leading-snug">{rec.titre}</h4>

              <p className="text-[11px] text-slate-300 bg-black/20 p-2 rounded-lg border border-white/5">
                <strong className="text-amber-300">Constat : </strong>
                {rec.constat}
              </p>

              <div className="text-[11px] text-indigo-100">
                <strong className="text-emerald-400">Recommandation du système : </strong>
                {rec.recommandation}
              </div>

              <div className="text-[10px] text-emerald-300/90 font-medium">
                ✨ Impact visé : {rec.gainAttendu}
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                {rec.executee ? (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Action transmise aux services
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleExecuteAction(rec.id, rec.actionLabel)}
                    className="w-full py-1.5 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <span>{rec.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
