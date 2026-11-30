// Module de Sondages Administratifs & Consultations Nationales (SIGEA Niger - Secrétariat Général / DFPC)
// Permet à la direction centrale de consulter les enseignants et personnels sur des réformes pédagogiques spécifiques
// Avec graphiques de synthèse en temps réel et ventilation régionale

import React, { useState } from 'react';
import {
  Vote,
  BarChart2,
  PieChart,
  CheckCircle2,
  Clock,
  Users,
  Send,
  PlusCircle,
  AlertCircle,
  FileText,
  Filter,
  Sparkles,
  ChevronRight,
  TrendingUp,
  MapPin,
  Check,
  X,
  Building
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface SondageOption {
  id: string;
  libelle: string;
  nbVotes: number;
}

export interface AdministrativeSurvey {
  id: string;
  code: string;
  titre: string;
  reformeCiblee: string;
  initiateur: string; // ex: Cabinet de la Ministre / DFPC
  dateOuverture: string;
  dateCloture: string;
  estActif: boolean;
  publicCible: string[];
  description: string;
  options: SondageOption[];
  totalRepondants: number;
  tauxParticipationEstime: number; // ex: 68%
  repartitionRegionale: {
    region: string;
    tauxAdhesion: number;
    nbRepondants: number;
  }[];
  userVoteOptionId?: string;
}

interface ModuleSondagesAdministratifsProps {
  currentUser: SIGEAUser;
}

export const ModuleSondagesAdministratifs: React.FC<ModuleSondagesAdministratifsProps> = ({
  currentUser
}) => {
  const { theme } = useSahelianTheme();

  const [surveys, setSurveys] = useState<AdministrativeSurvey[]>([
    {
      id: 'SOND-2026-01',
      code: 'REF-DFPC-01',
      titre: 'Généralisation du Modèle Bi-Plurilingue (Langue Nationale + Français) au CI et CP',
      reformeCiblee: 'Réforme Curriculaire Loi 98-12 & Cadre Décennal PEEF',
      initiateur: 'Direction de la Formation Pédagogique et Continue (DFPC) & Cabinet MEN',
      dateOuverture: '2026-09-15',
      dateCloture: '2026-11-30',
      estActif: true,
      publicCible: ['ENSEIGNANTS', 'DIRECTEURS', 'INSPECTEURS'],
      description: 'Consultation nationale relative à l’extension de l’enseignement des mathématiques et de l’éveil scientifique en langues nationales (Hausa, Zarma-Songhay, Tamajaq, Fulfulde, Kanuri) dès le début du cycle primaire.',
      options: [
        { id: 'OPT-1', libelle: 'Favorable sans réserve (accélère la compréhension des concepts de base)', nbVotes: 4820 },
        { id: 'OPT-2', libelle: 'Favorable sous réserve de manuels traduits suffisants et de stages ENI préalables', nbVotes: 6140 },
        { id: 'OPT-3', libelle: 'Défavorable (crainte de transition difficile vers le français au CM2)', nbVotes: 1250 },
        { id: 'OPT-4', libelle: 'Sans opinion / Demande d’expérimentation supplémentaire', nbVotes: 630 }
      ],
      totalRepondants: 12840,
      tauxParticipationEstime: 74,
      repartitionRegionale: [
        { region: 'Niamey', tauxAdhesion: 78, nbRepondants: 2210 },
        { region: 'Maradi', tauxAdhesion: 88, nbRepondants: 2940 },
        { region: 'Zinder', tauxAdhesion: 84, nbRepondants: 2650 },
        { region: 'Tahoua', tauxAdhesion: 82, nbRepondants: 1980 },
        { region: 'Tillabéri', tauxAdhesion: 79, nbRepondants: 1320 },
        { region: 'Dosso', tauxAdhesion: 81, nbRepondants: 1140 },
        { region: 'Diffa', tauxAdhesion: 76, nbRepondants: 380 },
        { region: 'Agadez', tauxAdhesion: 80, nbRepondants: 220 }
      ],
      userVoteOptionId: undefined
    },
    {
      id: 'SOND-2026-02',
      code: 'REF-CALENDRIER-02',
      titre: 'Aménagement du Calendrier Scolaire Sahélien face aux Inondations et Canicules',
      reformeCiblee: 'Adaptation Climatique des Périodes d’Enseignement',
      initiateur: 'Secrétariat Général du MEN & Comité National de Veille',
      dateOuverture: '2026-10-01',
      dateCloture: '2026-12-15',
      estActif: true,
      publicCible: ['TOUS_PERSONNELS'],
      description: 'Proposition d’avancement de la rentrée à début septembre et d’octroi d’une trêve caniculaire élargie en mai pour les zones sahéliennes méridionales.',
      options: [
        { id: 'CAL-1', libelle: 'Pour la rentrée avancée au 1er septembre + trêve caniculaire en mai', nbVotes: 5120 },
        { id: 'CAL-2', libelle: 'Pour le maintien du calendrier classique (octobre à juin)', nbVotes: 3240 },
        { id: 'CAL-3', libelle: 'Pour un calendrier différencié selon les zones écologiques (Nord vs Sud)', nbVotes: 4410 }
      ],
      totalRepondants: 12770,
      tauxParticipationEstime: 69,
      repartitionRegionale: [
        { region: 'Tillabéri', tauxAdhesion: 89, nbRepondants: 2100 },
        { region: 'Niamey', tauxAdhesion: 82, nbRepondants: 2850 },
        { region: 'Maradi', tauxAdhesion: 71, nbRepondants: 2400 },
        { region: 'Zinder', tauxAdhesion: 73, nbRepondants: 2200 },
        { region: 'Tahoua', tauxAdhesion: 75, nbRepondants: 1620 },
        { region: 'Dosso', tauxAdhesion: 84, nbRepondants: 980 },
        { region: 'Diffa', tauxAdhesion: 69, nbRepondants: 410 },
        { region: 'Agadez', tauxAdhesion: 65, nbRepondants: 210 }
      ],
      userVoteOptionId: 'CAL-1'
    }
  ]);

  const [selectedSurveyId, setSelectedSurveyId] = useState<string>(surveys[0]?.id || '');
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentSurvey = surveys.find(s => s.id === selectedSurveyId) || surveys[0];

  const handleVote = (surveyId: string, optionId: string) => {
    setSurveys(prev =>
      prev.map(s => {
        if (s.id === surveyId) {
          const updatedOptions = s.options.map(opt =>
            opt.id === optionId ? { ...opt, nbVotes: opt.nbVotes + 1 } : opt
          );
          return {
            ...s,
            options: updatedOptions,
            totalRepondants: s.totalRepondants + 1,
            userVoteOptionId: optionId
          };
        }
        return s;
      })
    );
    setToastMessage('Votre avis officiel a été enregistré et transmis au Secrétariat Général.');
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-emerald-900 text-white rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage(null)} className="ml-2 text-emerald-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* En-tête Institutionnel Sondages */}
      <div className="rounded-2xl border p-5 shadow-xs bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
              <Vote className="w-7 h-7 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  Démocratie Participative & Concertation DFPC/MEN
                </span>
                <span className="text-slate-400 text-xs">·</span>
                <span className="text-xs text-slate-300">Secrétariat Général du Ministère</span>
              </div>
              <h2 className="text-2xl font-black mt-1 tracking-tight">
                Sondages Administratifs & Réformes Pédagogiques
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                Exprimez votre avis de praticien sur les réformes nationales en cours. Vos réponses alimentent en temps réel les arbitrages ministériels et les commissions d'orientation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white/10 p-2.5 rounded-xl border border-white/10 self-start lg:self-center">
            <Users className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white">
              {surveys.reduce((a, b) => a + b.totalRepondants, 0).toLocaleString()} voix citoyennes
            </span>
          </div>
        </div>
      </div>

      {/* Liste des Consultations Ouvertes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {surveys.map((survey) => {
          const isSelected = survey.id === currentSurvey.id;
          const hasVoted = Boolean(survey.userVoteOptionId);

          return (
            <div
              key={survey.id}
              onClick={() => setSelectedSurveyId(survey.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/20 shadow-md ring-2 ring-indigo-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900">
                  {survey.code}
                </span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  hasVoted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {hasVoted ? '✓ Votre vote enregistré' : 'À voter'}
                </span>
              </div>

              <h3 className="text-sm font-black text-slate-900 leading-snug">
                {survey.titre}
              </h3>

              <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                {survey.description}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{survey.totalRepondants.toLocaleString()} participants</span>
                <span className="font-bold text-indigo-700 flex items-center gap-1">
                  Voir la synthèse <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Détail du Sondage Sélectionné & Graphiques de Synthèse en Temps Réel */}
      {currentSurvey && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              {currentSurvey.reformeCiblee}
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-1">
              {currentSurvey.titre}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed max-w-4xl">
              {currentSurvey.description}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formulaire de Vote Interactif */}
            <div className="space-y-4">
              <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Vote className="w-4 h-4 text-indigo-600" />
                <span>Options de Consultation</span>
              </h4>

              <div className="space-y-2.5">
                {currentSurvey.options.map((opt) => {
                  const isUserVote = currentSurvey.userVoteOptionId === opt.id;
                  const isSelected = selectedOptionId === opt.id;
                  const percentage = currentSurvey.totalRepondants > 0
                    ? Math.round((opt.nbVotes / currentSurvey.totalRepondants) * 100)
                    : 0;

                  return (
                    <div
                      key={opt.id}
                      onClick={() => !currentSurvey.userVoteOptionId && setSelectedOptionId(opt.id)}
                      className={`p-4 rounded-xl border transition-all ${
                        isUserVote
                          ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                          : isSelected
                          ? 'border-indigo-600 bg-indigo-50/30'
                          : 'border-slate-200 bg-slate-50/40 hover:bg-slate-50'
                      } ${!currentSurvey.userVoteOptionId ? 'cursor-pointer' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-slate-800 leading-snug">
                          {opt.libelle}
                        </span>
                        {isUserVote && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-black shrink-0">
                            Votre Choix
                          </span>
                        )}
                      </div>

                      {/* Barre de Proportion en Temps Réel */}
                      <div className="mt-3 flex items-center gap-3">
                        <div className="grow bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isUserVote ? 'bg-emerald-600' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-black text-slate-900 shrink-0 w-10 text-right">
                          {percentage}%
                        </span>
                        <span className="text-[11px] text-slate-500 shrink-0">
                          ({opt.nbVotes.toLocaleString()} votes)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!currentSurvey.userVoteOptionId && (
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={!selectedOptionId}
                    onClick={() => handleVote(currentSurvey.id, selectedOptionId)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>Enregistrer mon Avis Officiel</span>
                  </button>
                </div>
              )}
            </div>

            {/* Ventilation Régionale & Taux de Participation */}
            <div className="space-y-4">
              <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-emerald-600" />
                <span>Synthèse Régionale en Direct</span>
              </h4>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">
                  Taux d'adhésion favorable par région du Niger :
                </span>

                <div className="space-y-2">
                  {currentSurvey.repartitionRegionale.map((reg) => (
                    <div key={reg.region} className="flex items-center gap-3 text-xs">
                      <span className="w-20 font-bold text-slate-800 truncate">{reg.region}</span>
                      <div className="grow bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${reg.tauxAdhesion}%` }}
                        />
                      </div>
                      <span className="w-10 text-right font-black text-slate-900">{reg.tauxAdhesion}%</span>
                      <span className="text-[10px] text-slate-500 w-16 text-right">({reg.nbRepondants})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
