// Visionneuse de Simulations Interactives de Gestion de Classe (SIGEA Niger - DFPC)
// Simulations interactives de scénarios didactiques sahéliens (classes pléthoriques, médiation, bilinguisme)

import React, { useState } from 'react';
import {
  Eye,
  Play,
  RotateCcw,
  Sparkles,
  Users,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Maximize2,
  BookOpen,
  Volume2,
  VolumeX,
  Compass
} from 'lucide-react';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface SimulationScenario {
  id: string;
  titre: string;
  contexte: string;
  effectifClasse: number;
  cycle: string;
  difficulte: 'INITIATION' | 'INTERMEDIAIRE' | 'EXPERT';
  descriptionSituation: string;
  choixPedagogiques: {
    id: string;
    action: string;
    impactClimat: string;
    impactApprentissage: string;
    estRecommandeDFPC: boolean;
    explicationDidactique: string;
  }[];
}

export const FormationSimulationClassroom: React.FC = () => {
  const { theme } = useSahelianTheme();

  const scenarios: SimulationScenario[] = [
    {
      id: 'SCEN-01',
      titre: 'Gestion d’une Classe à Effectif Pléthorique (78 Élèves de CP)',
      contexte: 'École Primaire de Banifandou 2 (Niamey) - Séance d’écriture et de sons au tableau',
      effectifClasse: 78,
      cycle: 'Cours Primaire (CP)',
      difficulte: 'INTERMEDIAIRE',
      descriptionSituation: 'Les rangées du fond sous la paillote sont agitées et dissipées car les élèves n’entendent pas le décodage syllabique. Seuls les 15 premiers élèves participent.',
      choixPedagogiques: [
        {
          id: 'CH-1',
          action: 'Hausser la voix et menacer les élèves du fond de retenue',
          impactClimat: 'Négatif (Stress et démobilisation)',
          impactApprentissage: 'Faible (Élèves passifs)',
          estRecommandeDFPC: false,
          explicationDidactique: 'Augmente le niveau sonore général sans améliorer la perception phonologique des apprenants.'
        },
        {
          id: 'CH-2',
          action: 'Diviser la classe en 3 îlots avec tuteurs d’îlots et étiquettes syllabiques au sol',
          impactClimat: 'Très Positif (Responsabilisation mutuelle)',
          impactApprentissage: 'Élevé (Engagement actif de 100% des élèves)',
          estRecommandeDFPC: true,
          explicationDidactique: 'Méthode recommandée par l’ENI : l’organisation en cercles d’apprentissage maximise l’entraide entre pairs.'
        },
        {
          id: 'CH-3',
          action: 'Poursuivre la leçon uniquement avec les élèves attentifs du premier rang',
          impactClimat: 'Moyen (Fracture dans la classe)',
          impactApprentissage: 'Très Faible (Décrochage des 60 autres élèves)',
          estRecommandeDFPC: false,
          explicationDidactique: 'Cause majeure de décrochage précoce et d’échec en fin de CP selon les rapports d’inspection.'
        }
      ]
    },
    {
      id: 'SCEN-02',
      titre: 'Transition Bilingue Conjointe (Hausa -> Français au CE1)',
      contexte: 'École Expérimentale Franco-Hausa de Dan Issa (Maradi) - Découverte de la division',
      effectifClasse: 52,
      cycle: 'Cours Élémentaire (CE1)',
      difficulte: 'EXPERT',
      descriptionSituation: 'Les élèves ne comprennent pas la consigne de partage équitable formulée en français ("partager équitablement 24 mangues entre 4 paniers").',
      choixPedagogiques: [
        {
          id: 'CH-4',
          action: 'Répéter la même consigne en français plus lentement',
          impactClimat: 'Neutre',
          impactApprentissage: 'Insuffisant (Blocage conceptuel)',
          estRecommandeDFPC: false,
          explicationDidactique: 'La difficulté n’est pas le débit mais le transfert du vocabulaire mathématique.'
        },
        {
          id: 'CH-5',
          action: 'Mobiliser le concept de partage en Hausa ("raba daidai") puis formaliser la règle en français avec des cailloux',
          impactClimat: 'Très Positif (Rassurance culturelle)',
          impactApprentissage: 'Optimal (Ancrage du concept mathématique)',
          estRecommandeDFPC: true,
          explicationDidactique: 'Modèle de la Pédagogie Convergente (2P) : la langue maternelle sert de passerelle cognitive.'
        }
      ]
    }
  ];

  const [activeScenario, setActiveScenario] = useState<SimulationScenario>(scenarios[0]);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  const currentChoice = activeScenario.choixPedagogiques.find(c => c.id === selectedChoiceId);

  return (
    <div className="space-y-6">
      {/* En-tête de la Simulation */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Laboratoire Didactique Numérique DFPC
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Mises en Situation Pratique</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Eye className="w-5 h-5 text-indigo-700" />
            <span>Simulateur Interactif de Conduite de Classe (AR / 3D)</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Testez vos réflexes professionnels dans des situations réalistes d’écoles nigériennes : gestion d'effectifs de 70+ apprenants, transitions bilingues et remédiations immédiates.
          </p>
        </div>

        {/* Sélecteur de scénario */}
        <div className="flex items-center gap-2">
          {scenarios.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setActiveScenario(sc);
                setSelectedChoiceId(null);
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                activeScenario.id === sc.id
                  ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Scénario #{i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Cadre de la simulation visuelle */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-md border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
        {/* Scène simulée stylisée de la classe sahélienne */}
        <div className="relative p-8 min-h-[280px] bg-gradient-to-b from-amber-50/70 to-stone-100 dark:from-slate-800 dark:to-slate-900 flex flex-col justify-between overflow-hidden">
          {/* Éléments de décor didactique (tableau ardoise scolaire) */}
          <div className="relative md:absolute md:top-4 md:left-6 border-4 border-amber-800 bg-emerald-950 px-5 py-2.5 rounded-lg shadow-inner max-w-md mb-4 md:mb-0">
            <span className="text-[10px] text-amber-300 uppercase font-mono block">Tableau Scolaire Central :</span>
            <span className="text-xs font-mono text-emerald-200 block mt-1">
              {activeScenario.id === 'SCEN-01' ? 'ba - be - bi - bo - bu · "Baba ya sha madara"' : 'Partage : 24 / 4 = ? · Raba daidai'}
            </span>
          </div>

          <div className="md:absolute md:top-4 md:right-6 md:text-right mb-3 md:mb-0">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-mono block">Scène Didactique Immersion</span>
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400 block">Effectif : {activeScenario.effectifClasse} Élèves</span>
          </div>

          {/* Disposition de la classe en infographie */}
          <div className="my-auto md:pt-16 pb-4 max-w-xl mx-auto text-center space-y-2">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">{activeScenario.titre}</h3>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed bg-white/90 dark:bg-slate-800/90 p-3.5 rounded-xl border border-amber-200 dark:border-slate-700 shadow-xs">
              {activeScenario.descriptionSituation}
            </p>
          </div>

          {/* Statut de simulation */}
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-amber-200/70 dark:border-slate-700">
            <span>Contexte : {activeScenario.contexte}</span>
            <span className="text-amber-700 dark:text-amber-400 font-bold">Niveau : {activeScenario.difficulte}</span>
          </div>
        </div>

        {/* Panneau de choix pédagogiques interactifs */}
        <div className="p-6 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-700 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-600" />
            <span>Que décidez-vous de faire en tant que maître de classe ?</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeScenario.choixPedagogiques.map((choix, i) => {
              const isSelected = selectedChoiceId === choix.id;
              return (
                <button
                  key={choix.id}
                  type="button"
                  onClick={() => setSelectedChoiceId(choix.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-600 ring-2 ring-amber-400/50 shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-amber-50/40 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 font-bold uppercase block">
                    Option {String.fromCharCode(65 + i)}
                  </span>
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                    {choix.action}
                  </p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block pt-1">
                    Cliquer pour simuler l'impact
                  </span>
                </button>
              );
            })}
          </div>

          {/* Retour pédagogique et débriefing IGEN */}
          {currentChoice && (
            <div 
              className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
                currentChoice.estRecommandeDFPC
                  ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/80 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {currentChoice.estRecommandeDFPC ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>Décision Homologuée par la DFPC & l’Inspection</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                    <span>Pratique Non Conforme aux Directives Ministérielles</span>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>Climat scolaire : <strong>{currentChoice.impactClimat}</strong></div>
                <div>Acquisition des savoirs : <strong>{currentChoice.impactApprentissage}</strong></div>
              </div>

              <p className="text-[11px] pt-1 leading-relaxed text-slate-300">
                <strong>Analyse des formateurs ENI :</strong> {currentChoice.explicationDidactique}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
