// Assistant Intelligent de Micro-Formations Quotidiennes (SIGEA Niger - DFPC)
// Suggère dynamiquement des micro-modules de 5 minutes basés sur l'actualité pédagogique et les besoins des rapports d'inspection

import React, { useState } from 'react';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Award,
  ChevronRight,
  TrendingUp,
  Brain,
  RotateCcw,
  Play,
  Check,
  X,
  FileText,
  HelpCircle,
  Flame,
  Calendar,
  Share2,
  Lightbulb,
  ShieldCheck
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface MicroModule {
  id: string;
  titre: string;
  sourceDeclenchement: 'RAPPORT_INSPECTION' | 'ACTUALITE_PEDAGOGIQUE' | 'REFORME_CURRICULAIRE';
  contexteInspection: string;
  dureeMinutes: number;
  categorie: string;
  pointsCredits: number; // ex: 0.5h
  objectifs: string[];
  pointsCles: {
    point: string;
    explication: string;
    conseilTerrain: string;
  }[];
  quizFlash: {
    question: string;
    options: string[];
    bonneReponseIndex: number;
    explication: string;
  }[];
  estComplete?: boolean;
}

interface FormationDailyMicroLearningProps {
  currentUser: SIGEAUser;
  onCreditEarned?: (heures: number) => void;
}

export const FormationDailyMicroLearning: React.FC<FormationDailyMicroLearningProps> = ({
  currentUser,
  onCreditEarned
}) => {
  const { theme } = useSahelianTheme();

  // Liste des micro-formations du jour et récentes
  const [microModules, setMicroModules] = useState<MicroModule[]>([
    {
      id: 'MICRO-01',
      titre: 'Différenciation Rapide en Classe Pléthorique : La Technique du Binôme Tutoré',
      sourceDeclenchement: 'RAPPORT_INSPECTION',
      contexteInspection: 'Détecté dans 54 rapports d’inspection de Maradi et Tahoua : 62% des élèves du fond de classe décrochent lors de la phase d’application écrite en mathématiques.',
      dureeMinutes: 5,
      categorie: 'Didactique Mathématique & Gestion de Classe',
      pointsCredits: 0.5,
      objectifs: [
        'Apparier un élève en réussite avec un élève ayant des difficultés de dénombrement',
        'Réduire le temps d’attente au tableau et favoriser l’entraide silencieuse',
        'Conserver la posture de supervision sans monopoliser la parole magistrale'
      ],
      pointsCles: [
        {
          point: '1. Constitution des duos d’apprentissage',
          explication: 'Éviter les binômes de niveau identique. Un élève "tuteur" réexplique la consigne en langue nationale si nécessaire tout en validant sur l’ardoise.',
          conseilTerrain: 'Donner un signal sonore clair (2 frappes de mains) pour débuter l’échange de 90 secondes chrono.'
        },
        {
          point: '2. L’ardoise comme témoin immédiat',
          explication: 'L’ardoise permet à l’enseignant de balayer visuellement 70 élèves en 15 secondes sans corriger chaque cahier individuellement.',
          conseilTerrain: 'Demander la levée simultanée des ardoises au compte de 3 ("Un, Deux, Ardoises en l’air !").'
        },
        {
          point: '3. Valorisation du tuteur et du tutoré',
          explication: 'Le tuteur consolide sa propre compréhension en enseignant à autrui (effet Protégé en pédagogie active).',
          conseilTerrain: 'Féliciter publiquement l’entraide solidaire avant de corriger le résultat formel.'
        }
      ],
      quizFlash: [
        {
          question: 'Lors de la mise en place du binôme tutoré en classe pléthorique, quelle est la consigne clé pour l’ardoise ?',
          options: [
            'Attendre la fin de la demi-journée pour lever les ardoises',
            'Lever simultanément les ardoises au signal sonore pour une rétroaction visuelle instantanée',
            'Laisser chaque élève venir un par un au bureau du maître'
          ],
          bonneReponseIndex: 1,
          explication: 'La levée simultanée offre à l’enseignant une vue d’ensemble immédiate sur les 70 élèves en moins de 15 secondes.'
        },
        {
          question: 'Pourquoi l’utilisation occasionnelle de la langue nationale partagée est-elle tolérée dans le binôme ?',
          options: [
            'Pour remplacer définitivement le français dans l’examen officiel',
            'Pour débloquer la compréhension conceptuelle immédiate sans bloquer sur la barrière lexicale',
            'Elle est formellement interdite par la loi'
          ],
          bonneReponseIndex: 1,
          explication: 'Dans le modèle bi-plurilingue nigérien (Loi 98-12), l’étayage en langue première lève les blocages d’abstraction immédiate.'
        }
      ],
      estComplete: false
    },
    {
      id: 'MICRO-02',
      titre: 'Adaptation aux Fortes Chaleurs Sahéliennes : Rythme Circadien & Concentration',
      sourceDeclenchement: 'ACTUALITE_PEDAGOGIQUE',
      contexteInspection: 'Alerte météo sahélienne : Période de canicule (avril-mai / octobre) avec températures scolaires supérieures à 42°C dans les classes sous tôle ou paillote.',
      dureeMinutes: 5,
      categorie: 'Bien-être & Climat Scolaire Sahélien',
      pointsCredits: 0.5,
      objectifs: [
        'Programmer les apprentissages à forte charge cognitive entre 7h30 et 9h30',
        'Intégrer des pauses d’hydratation et d’aération synchronisées',
        'Adapter la posture corporelle pour limiter l’épuisement thermique'
      ],
      pointsCles: [
        {
          point: '1. Séquençage cognitif matinal',
          explication: 'La mémoire de travail et la capacité d’attention baissent de 40% dès que la température ambiante dépasse 38°C.',
          conseilTerrain: 'Placer systématiquement la lecture fondamentale et la géométrie avant 9h30. Réserver l’après-midi aux récitations et activités d’éveil.'
        },
        {
          point: '2. Protocole de ventilation naturelle',
          explication: 'Ouvrir les impostes et volets en diagonale pour créer un courant d’air continu sans exposer au soleil direct.',
          conseilTerrain: 'Demander aux élèves de mouiller un coin de mouchoir pour humidifier leur front en milieu de séance.'
        }
      ],
      quizFlash: [
        {
          question: 'Quel créneau horaire est scientifiquement recommandé pour la charge cognitive intense lors des chaleurs sahéliennes ?',
          options: [
            'De 12h00 à 14h00',
            'De 07h30 à 09h30 le matin',
            'Après 16h30 le soir'
          ],
          bonneReponseIndex: 1,
          explication: 'Les capacités de mémoire de travail sont maximales avant la montée brutale du mercure vers 10h00.'
        }
      ],
      estComplete: true
    },
    {
      id: 'MICRO-03',
      titre: 'Remédiation Ciblée en Calcul Mental : La Règle des Décompositions par 10',
      sourceDeclenchement: 'REFORME_CURRICULAIRE',
      contexteInspection: 'Rapport national d’évaluation des acquis PASEC : Faiblesse constatée dans le passage de la dizaine au CE1 et CE2 dans les zones périurbaines.',
      dureeMinutes: 5,
      categorie: 'Mathématiques & Numération',
      pointsCredits: 0.5,
      objectifs: [
        'Automatiser le recours aux compléments à 10 avec le boulier et les capsules',
        'Développer des jeux de rapidité de 3 minutes en ouverture de chaque séance'
      ],
      pointsCles: [
        {
          point: '1. Ancrage sensoriel avec matériel de récupération',
          explication: 'Utiliser les capsules de boisson ou les bâtonnets locaux (tiges de mil) groupés par 10 avec un fil de caoutchouc.',
          conseilTerrain: 'Faire fabriquer les paquets de 10 par les élèves eux-mêmes pour ancrer physiquement la dizaine.'
        }
      ],
      quizFlash: [
        {
          question: 'Quel est l’outil local recommandé pour matérialiser le paquet de dix à coût zéro ?',
          options: [
            'Acheter des calculatrices électroniques importées',
            'Regrouper 10 tiges de mil ou capsules locales avec un lien souple',
            'Faire un schéma théorique abstrait uniquement'
          ],
          bonneReponseIndex: 1,
          explication: 'La manipulation concrète d’objets familiers renforce la conceptualisation de la base dix selon la didactique DFPC.'
        }
      ],
      estComplete: false
    }
  ]);

  // État du lecteur de micro-formation
  const [activeModule, setActiveModule] = useState<MicroModule | null>(null);
  const [activeStep, setActiveStep] = useState<'LECTURE' | 'QUIZ' | 'SUCCES'>('LECTURE');
  const [quizAnswers, setQuizAnswers] = useState<{ [qIdx: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [streakDays, setStreakDays] = useState(4);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Lancer un module
  const handleStartModule = (mod: MicroModule) => {
    setActiveModule(mod);
    setActiveStep('LECTURE');
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  // Passer au quiz flash
  const handleProceedToQuiz = () => {
    setActiveStep('QUIZ');
  };

  // Valider le quiz
  const handleValidateQuiz = () => {
    if (!activeModule) return;
    setQuizSubmitted(true);

    const allCorrect = activeModule.quizFlash.every(
      (q, idx) => quizAnswers[idx] === q.bonneReponseIndex
    );

    if (allCorrect) {
      setTimeout(() => {
        setActiveStep('SUCCES');
        // Marquer le module comme complété
        setMicroModules(prev =>
          prev.map(m => (m.id === activeModule.id ? { ...m, estComplete: true } : m))
        );
        setStreakDays(prev => prev + 1);
        if (onCreditEarned) {
          onCreditEarned(activeModule.pointsCredits);
        }
        setToastMessage(`Félicitations ! Micro-module validé (+${activeModule.pointsCredits}h ajoutée à votre quota annuel DFPC).`);
        setTimeout(() => setToastMessage(null), 5000);
      }, 1000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-emerald-900 text-white rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700 text-sm font-semibold animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage(null)} className="ml-2 text-emerald-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bandeau d'En-tête de l'Assistant IA Micro-Formations */}
      <div 
        className="rounded-2xl border p-5 shadow-xs relative overflow-hidden bg-linear-to-br from-indigo-900 via-slate-900 to-emerald-950 text-white"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 shadow-inner">
              <Brain className="w-8 h-8 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                  Assistant IA Pédagogique DFPC
                </span>
                <span className="text-slate-300 text-xs">·</span>
                <span className="text-emerald-300 text-xs font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Généré d'après 238 rapports d'inspection DREN 2026
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tight mt-1">
                Micro-Formations Flash Quotidiennes (5 min/jour)
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                Renforcez vos gestes professionnels chaque matin avec un module de 5 minutes ciblé sur les difficultés didactiques réelles relevées sur le terrain nigérien. Chaque module réussi crédite votre quota annuel DFPC.
              </p>
            </div>
          </div>

          {/* Widget Série Quotidienne & Temps Cumulé */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10 self-start lg:self-center">
            <div className="text-center px-2">
              <span className="text-[10px] font-semibold text-slate-300 uppercase block">Série en cours</span>
              <div className="flex items-center justify-center gap-1 mt-0.5">
                <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
                <span className="text-xl font-black text-amber-300">{streakDays} jours</span>
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <span className="text-[10px] font-semibold text-slate-300 uppercase block">Crédits Flash</span>
              <div className="flex items-center justify-center gap-1 mt-0.5">
                <Award className="w-5 h-5 text-emerald-400" />
                <span className="text-xl font-black text-emerald-300">
                  {microModules.filter(m => m.estComplete).length * 0.5}h
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lecteur Interactif de Module Flash si sélectionné */}
      {activeModule && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-md transition-all">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
                {activeModule.categorie}
              </span>
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {activeModule.dureeMinutes} minutes chrono
              </span>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                +{activeModule.pointsCredits}h quota DFPC
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveModule(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-900">
              {activeModule.titre}
            </h3>

            {/* Diagnostic d'Origine (Rapport d'inspection) */}
            <div className="mt-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold text-amber-950">
                  Origine du besoin ({activeModule.sourceDeclenchement === 'RAPPORT_INSPECTION' ? 'Rapport d’inspection scolaire' : 'Directive Pédagogique MEN'}) :
                </strong>
                <p className="mt-0.5 leading-relaxed text-amber-900">
                  {activeModule.contexteInspection}
                </p>
              </div>
            </div>

            {/* ÉTAPE 1 : LECTURE DIDACTIQUE DE 3 MINUTES */}
            {activeStep === 'LECTURE' && (
              <div className="mt-5 space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>Objectifs Opérationnels Visés :</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {activeModule.objectifs.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>Les Gestes Professionnels Recommandés par la DFPC :</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {activeModule.pointsCles.map((pt, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-indigo-300 transition-all">
                        <span className="text-xs font-black text-indigo-800 block">
                          {pt.point}
                        </span>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                          {pt.explication}
                        </p>
                        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] font-medium text-emerald-800 bg-emerald-50/50 p-2 rounded-lg">
                          <strong>Conseil de classe :</strong> {pt.conseilTerrain}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Lecture terminée ? Passez au quiz chrono de 60 secondes pour valider votre micro-crédit.
                  </span>
                  <button
                    type="button"
                    onClick={handleProceedToQuiz}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <span>Lancer le Quiz Chrono (60s)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 2 : QUIZ FLASH */}
            {activeStep === 'QUIZ' && (
              <div className="mt-5 space-y-5">
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-center justify-between">
                  <span className="font-semibold">
                    Répondez correctement aux questions pour débloquer votre attestation de micro-formation :
                  </span>
                  <span className="font-bold text-indigo-700">
                    {activeModule.quizFlash.length} question(s)
                  </span>
                </div>

                <div className="space-y-4">
                  {activeModule.quizFlash.map((q, qIdx) => {
                    const isSelected = quizAnswers[qIdx] !== undefined;
                    const isCorrect = quizAnswers[qIdx] === q.bonneReponseIndex;

                    return (
                      <div key={qIdx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                        <span className="text-xs font-black text-slate-900 block">
                          Question {qIdx + 1} : {q.question}
                        </span>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selectedThis = quizAnswers[qIdx] === optIdx;
                            let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100';

                            if (quizSubmitted) {
                              if (optIdx === q.bonneReponseIndex) {
                                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                              } else if (selectedThis) {
                                btnStyle = 'border-rose-400 bg-rose-50 text-rose-800';
                              }
                            } else if (selectedThis) {
                              btnStyle = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })}
                                className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && optIdx === q.bonneReponseIndex && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className={`p-2.5 rounded-lg text-xs font-medium ${isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <strong>{isCorrect ? '✓ Exact !' : '✕ Rectificatif :'}</strong> {q.explication}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveStep('LECTURE')}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                  >
                    Revoir les points clés
                  </button>

                  <button
                    type="button"
                    disabled={Object.keys(quizAnswers).length < activeModule.quizFlash.length}
                    onClick={handleValidateQuiz}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Soumettre mes Réponses</span>
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 3 : SUCCÈS & CRÉDIT VALIDÉ */}
            {activeStep === 'SUCCES' && (
              <div className="mt-5 p-6 rounded-xl bg-emerald-50 border border-emerald-300 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
                  <ShieldCheck className="w-9 h-9" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-emerald-950">
                    Félicitations, Maître {currentUser.nom} !
                  </h4>
                  <p className="text-xs text-emerald-800 max-w-md mx-auto mt-1">
                    Vous avez brillamment validé la micro-formation quotidienne. Vos acquis ont été scellés et ajoutés à votre dossier individuel DFPC.
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-emerald-200 shadow-2xs">
                  <Award className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-black text-slate-900">
                    +0.5 Heure de Formation Enregistrée
                  </span>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setActiveModule(null)}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
                  >
                    Terminer et Revenir aux Micro-Modules
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grille des Micro-Modules Disponibles */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-slate-900">
              Suggestions de l'Assistant IA pour Aujourd'hui
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
              {microModules.length} disponibles
            </span>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Renouvellement quotidien à 06h00 (Heure de Niamey)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {microModules.map((mod) => (
            <div
              key={mod.id}
              className={`rounded-2xl border p-5 bg-white shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ${
                mod.estComplete ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {mod.categorie}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {mod.estComplete ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Validé
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        5 min
                      </span>
                    )}
                  </div>
                </div>

                <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                  {mod.titre}
                </h4>

                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {mod.contexteInspection}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-black text-amber-700 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  +{mod.pointsCredits}h quota
                </span>

                <button
                  type="button"
                  onClick={() => handleStartModule(mod)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    mod.estComplete
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-2xs'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{mod.estComplete ? 'Revoir' : 'Démarrer (5 min)'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
