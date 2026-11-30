// Composant Graphique du Parcours de Formation & Suivi des Compétences Acquises (SIGEA Niger)
// Affiche le cheminement de carrière suggéré selon le grade/rôle et la progression par domaine de compétence

import React, { useState } from 'react';
import {
  TrendingUp,
  Award,
  Layers,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  ArrowRight,
  Sparkles,
  Compass,
  GraduationCap,
  Briefcase,
  HelpCircle,
  BarChart2,
  ShieldCheck,
  Check
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { StaffTrainingProfile, TrainingSession, TrainingCategory } from '../../../types/formationContinue';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface FormationCareerPathSkillsProps {
  currentUser: SIGEAUser;
  profile: StaffTrainingProfile | null;
  sessions: TrainingSession[];
  onSelectSession: (session: TrainingSession) => void;
  onEnrollSession: (session: TrainingSession) => void;
}

interface CareerStage {
  id: string;
  gradeCode: string;
  titre: string;
  niveauHierarchique: string;
  estActuel: boolean;
  estAcquis: boolean;
  heuresRequises: number;
  formationsRecommandees: string[]; // Codes session
  competencesCibles: string[];
  description: string;
}

interface SkillDomain {
  id: TrainingCategory;
  titre: string;
  niveauMaitrise: number; // 0 à 100%
  creditsCumules: number;
  creditsObjectif: number;
  competences: {
    nom: string;
    statut: 'ACQUIS' | 'EN_COURS' | 'A_ACQUERIR';
    note?: number;
  }[];
}

export const FormationCareerPathSkills: React.FC<FormationCareerPathSkillsProps> = ({
  currentUser,
  profile,
  sessions,
  onSelectSession,
  onEnrollSession
}) => {
  const { theme } = useSahelianTheme();

  // Échelons de carrière républicaine des enseignants et cadres éducatifs du Niger
  const careerStages: CareerStage[] = [
    {
      id: 'STAGE-1',
      gradeCode: 'IA-STAGE',
      titre: 'Instituteur Adjoint Stagiaire (IA)',
      niveauHierarchique: 'Niveau d’entrée ENI',
      estActuel: false,
      estAcquis: true,
      heuresRequises: 60,
      formationsRecommandees: ['DFPC-2026-LIT-01', 'DFPC-2026-TIC-02'],
      competencesCibles: ['Tenue des registres scolaires', 'Gestion de l’autorité de classe', 'Préparation didactique journalière'],
      description: 'Phase probatoire de titularisation au terme de la formation initiale en École Normale d’Instituteurs.'
    },
    {
      id: 'STAGE-2',
      gradeCode: 'IT-TITULAIRE',
      titre: 'Instituteur Titulaire (IT / CEAP-CAP)',
      niveauHierarchique: 'Enseignant Titulaire de la Fonction Publique',
      estActuel: true,
      estAcquis: true,
      heuresRequises: 120,
      formationsRecommandees: ['DFPC-2026-BIL-03', 'DFPC-2026-URG-05'],
      competencesCibles: ['Didactique bilingue convergente', 'Évaluation formative critériée', 'Gestion des classes plurigrades'],
      description: 'Grade de pleine titularisation républicaine avec avancement d’échelon conditionné aux 40h de formation continue/an.'
    },
    {
      id: 'STAGE-3',
      gradeCode: 'IP-PRINCIPAL',
      titre: 'Instituteur Principal / Maître d’Application',
      niveauHierarchique: 'Cadre Pédagogique Confirmé',
      estActuel: false,
      estAcquis: false,
      heuresRequises: 180,
      formationsRecommandees: ['DFPC-2026-DIR-06', 'DFPC-2026-LDF-04'],
      competencesCibles: ['Tutorat de maîtres stagiaires', 'Animation d’ateliers de secteur CAPED', 'Recherche-action didactique'],
      description: 'Grade d’excellence pédagogique habilité à accueillir des élèves-maîtres et animer des cellules d’animation.'
    },
    {
      id: 'STAGE-4',
      gradeCode: 'CP-CONSEILLER',
      titre: 'Conseiller Pédagogique / Directeur d’Établissement',
      niveauHierarchique: 'Encadrement Intermédiaire & Direction',
      estActuel: false,
      estAcquis: false,
      heuresRequises: 240,
      formationsRecommandees: ['DFPC-2026-LDF-04', 'DFPC-2026-DIR-06'],
      competencesCibles: ['Pilotage de projet d’école', 'Gestion financière et caisse COGES', 'Supervision clinique non-évaluative'],
      description: 'Direction administrative et managériale de l’établissement ou encadrement de proximité au sein de l’ICEP.'
    },
    {
      id: 'STAGE-5',
      gradeCode: 'IPR-INSPECTEUR',
      titre: 'Inspecteur de l’Enseignement Primaire (ICEP / IPR)',
      niveauHierarchique: 'Corps d’Inspection de l’État',
      estActuel: false,
      estAcquis: false,
      heuresRequises: 300,
      formationsRecommandees: ['DFPC-2026-DIR-06'],
      competencesCibles: ['Audits d’assurance qualité', 'Rapports d’homologation républicaine', 'Pilotage stratégique de circonscription'],
      description: 'Inspection officielle, titularisation des maîtres et garantie de l’application des directives nationales.'
    }
  ];

  // Domaines de compétences professionnelles
  const skillDomains: SkillDomain[] = [
    {
      id: 'PEDAGOGIE_DISCIPLINAIRE',
      titre: 'Didactique Fondamentale (Français & Mathématiques)',
      niveauMaitrise: 85,
      creditsCumules: 40,
      creditsObjectif: 50,
      competences: [
        { nom: 'Conscience phonologique et méthode syllabique au CP', statut: 'ACQUIS', note: 18 },
        { nom: 'Résolution de problèmes et numération au cycle moyen', statut: 'ACQUIS', note: 16 },
        { nom: 'Différenciation pédagogique pour élèves en difficulté', statut: 'EN_COURS', note: 14 },
        { nom: 'Pratique de l’évaluation critériée par compétences', statut: 'ACQUIS', note: 17 }
      ]
    },
    {
      id: 'NUMERIQUE_EDUCATIF_TICE',
      titre: 'Numérique Éducatif & SIGEA Hors-Ligne',
      niveauMaitrise: 90,
      creditsCumules: 30,
      creditsObjectif: 30,
      competences: [
        { nom: 'Tenue du cahier journal numérique sans connexion', statut: 'ACQUIS', note: 19 },
        { nom: 'Gestion dématérialisée des absences et alertes', statut: 'ACQUIS', note: 18 },
        { nom: 'Exploitation des ressources pédagogiques INDAP', statut: 'ACQUIS', note: 17 },
        { nom: 'Synchronisation sécurisée sur tablettes solaires', statut: 'ACQUIS', note: 19 }
      ]
    },
    {
      id: 'LANGUES_NATIONALES',
      titre: 'Pédagogie Bilingue & Langues Nationales (2P)',
      niveauMaitrise: 65,
      creditsCumules: 30,
      creditsObjectif: 45,
      competences: [
        { nom: 'Transcription orthographique officielle (Hausa/Zarma)', statut: 'ACQUIS', note: 15 },
        { nom: 'Transition de la langue première vers le français', statut: 'EN_COURS', note: 13 },
        { nom: 'Production de contes et récits bilingues adaptés', statut: 'EN_COURS', note: 14 },
        { nom: 'Didactique convergente des concepts mathématiques', statut: 'A_ACQUERIR' }
      ]
    },
    {
      id: 'GESTION_ADMIN_LOLF',
      titre: 'Gestion Administrative, LOLF & Climat d’École',
      niveauMaitrise: 40,
      creditsCumules: 15,
      creditsObjectif: 40,
      competences: [
        { nom: 'Règles de gestion des deniers scolaires et COGES', statut: 'EN_COURS', note: 12 },
        { nom: 'Comptabilité matière et inventaire des manuels', statut: 'ACQUIS', note: 15 },
        { nom: 'Plans de prévention et sécurité des élèves', statut: 'A_ACQUERIR' },
        { nom: 'Partenariat avec les associations de mères éducatrices (AME)', statut: 'A_ACQUERIR' }
      ]
    },
    {
      id: 'LEADERSHIP_ETABLISSEMENT',
      titre: 'Animation Pédagogique & Leadership de Secteur (CAPED)',
      niveauMaitrise: 50,
      creditsCumules: 25,
      creditsObjectif: 50,
      competences: [
        { nom: 'Facilitation d’ateliers d’analyse de pratiques', statut: 'ACQUIS', note: 16 },
        { nom: 'Tutorat et accompagnement d’un enseignant débutant', statut: 'EN_COURS', note: 14 },
        { nom: 'Conception de fiches de remédiation collégiales', statut: 'EN_COURS', note: 13 },
        { nom: 'Restitution de bilans d’inspection de secteur', statut: 'A_ACQUERIR' }
      ]
    },
    {
      id: 'INCLUSION_URGENCES',
      titre: 'Scolarisation d’Urgence, Soutien Psychosocial & PDI',
      niveauMaitrise: 45,
      creditsCumules: 15,
      creditsObjectif: 35,
      competences: [
        { nom: 'Accueil bienveillant des élèves déplacés internes (PDI)', statut: 'ACQUIS', note: 15 },
        { nom: 'Adaptation curriculaire en Espaces Temporaires (ETA)', statut: 'EN_COURS', note: 13 },
        { nom: 'Premiers secours pédagogiques et écoute active', statut: 'A_ACQUERIR' },
        { nom: 'Protocoles de résilience face aux crues et aléas', statut: 'A_ACQUERIR' }
      ]
    }
  ];

  const [activeTab, setActiveTab] = useState<'PARCOURS_CARRIERE' | 'RADAR_COMPETENCES'>('PARCOURS_CARRIERE');

  return (
    <div className="space-y-6">
      {/* En-tête avec commutateur d'affichage */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Direction des Ressources Humaines & DFPC
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Cadre Républicain des Métiers de l’Éducation</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-700" />
            <span>Parcours de Carrière & Suivi des Compétences</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Visualisez votre trajectoire d'avancement de grade, les formations recommandées pour votre prochain échelon et la progression de vos compétences didactiques.
          </p>
        </div>

        {/* Boutons d'onglets */}
        <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-center">
          <button
            type="button"
            onClick={() => setActiveTab('PARCOURS_CARRIERE')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'PARCOURS_CARRIERE'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Cheminement de Carrière</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('RADAR_COMPETENCES')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'RADAR_COMPETENCES'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Suivi des Compétences ({skillDomains.length})</span>
          </button>
        </div>
      </div>

      {/* VUE 1 : CHEMINEMENT DE CARRIÈRE SUGGÉRÉ */}
      {activeTab === 'PARCOURS_CARRIERE' && (
        <div className="space-y-6">
          {/* Fiche récapitulative du grade actuel */}
          <div className="p-4 rounded-xl bg-linear-to-r from-amber-50 to-orange-50 border border-amber-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm font-black text-lg">
                IT
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Grade Actuel Homologué</span>
                <h3 className="text-base font-black text-slate-900">Instituteur Titulaire (IT / CM2)</h3>
                <span className="text-xs text-slate-600">Matricule : {currentUser.matricule} · 5 ans d’ancienneté effective</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="text-right">
                <span className="text-slate-500 block">Prochaine étape de carrière :</span>
                <strong className="text-slate-900 text-sm">Instituteur Principal (IP)</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-amber-300 text-amber-950 font-bold">
                Besoin : +60h DFPC
              </div>
            </div>
          </div>

          {/* Stepper Graphique Vertical du Parcours */}
          <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
            {careerStages.map((stage, idx) => (
              <div key={stage.id} className="relative group">
                {/* Pastille indicatrice */}
                <div 
                  className={`absolute -left-6 top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all ${
                    stage.estAcquis
                      ? 'bg-emerald-600 border-white text-white shadow-xs'
                      : stage.estActuel
                      ? 'bg-amber-600 border-white text-white ring-4 ring-amber-200 shadow-xs'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  {stage.estAcquis ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>

                {/* Carte de l'échelon */}
                <div 
                  className={`p-5 rounded-xl border transition-all ${
                    stage.estActuel
                      ? 'bg-white border-amber-400 shadow-md ring-1 ring-amber-300'
                      : stage.estAcquis
                      ? 'bg-white border-emerald-200'
                      : 'bg-slate-50/70 border-slate-200 opacity-80'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-600">{stage.gradeCode}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-semibold text-slate-500">{stage.niveauHierarchique}</span>
                        {stage.estActuel && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                              Votre position actuelle
                            </span>
                          </>
                        )}
                        {stage.estAcquis && !stage.estActuel && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="text-[10px] font-black uppercase text-emerald-700">✓ Validé</span>
                          </>
                        )}
                      </div>

                      <h4 className="text-base font-black text-slate-900 mt-1">
                        {stage.titre}
                      </h4>

                      <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
                        {stage.description}
                      </p>

                      {/* Compétences cibles */}
                      <div className="mt-3">
                        <span className="text-[10px] font-bold text-slate-700 uppercase block mb-1">
                          Compétences requises pour ce palier :
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          {stage.competencesCibles.map((comp, cIdx) => (
                            <span key={cIdx} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {comp}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Formations recommandées pour cette étape */}
                    <div className="w-full md:w-72 shrink-0 p-3 rounded-lg bg-amber-50/50 border border-amber-200/80 space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-700" />
                        <span>Formations DFPC Clés :</span>
                      </span>

                      <div className="space-y-1.5">
                        {stage.formationsRecommandees.map((code) => {
                          const sess = sessions.find(s => s.code === code);
                          return (
                            <div key={code} className="text-xs flex items-center justify-between gap-2 p-1.5 rounded bg-white border border-amber-200">
                              <span className="font-semibold text-slate-800 truncate" title={sess?.titre || code}>
                                {sess?.titre || code}
                              </span>
                              {sess && (
                                <button
                                  type="button"
                                  onClick={() => onSelectSession(sess)}
                                  className="text-[10px] font-bold text-amber-800 hover:text-amber-950 underline shrink-0 cursor-pointer"
                                >
                                  Voir
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VUE 2 : RADAR & SUIVI DES COMPÉTENCES ACQUISES */}
      {activeTab === 'RADAR_COMPETENCES' && (
        <div className="space-y-6">
          {/* Synthèse globale */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Indice Moyen d'Expertise</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">68%</span>
              <span className="text-xs text-emerald-700 font-semibold block mt-0.5">Niveau : Pratiquant Confirmé</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Compétences Certifiées</span>
              <span className="text-2xl font-black text-emerald-700 mt-1 block">14 / 24</span>
              <span className="text-xs text-slate-500 block mt-0.5">Sous contrôle DFPC/IGEN</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">En Cours d'Acquisition</span>
              <span className="text-2xl font-black text-amber-700 mt-1 block">6</span>
              <span className="text-xs text-slate-500 block mt-0.5">Sessions actives 2026</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Objectif Avancement</span>
              <span className="text-2xl font-black text-indigo-700 mt-1 block">85%</span>
              <span className="text-xs text-slate-500 block mt-0.5">Requis pour Instit. Principal</span>
            </div>
          </div>

          {/* Grille des Domaines de Compétences */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skillDomains.map((domain) => (
              <div 
                key={domain.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Domaine de Compétence</span>
                    <h3 className="text-base font-black text-slate-900 mt-0.5">{domain.titre}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-black text-slate-900">{domain.niveauMaitrise}%</span>
                    <span className="text-[10px] text-slate-500 block font-semibold">{domain.creditsCumules} / {domain.creditsObjectif}h</span>
                  </div>
                </div>

                {/* Barre de progression */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${domain.niveauMaitrise}%`,
                      backgroundColor: domain.niveauMaitrise >= 75 ? '#059669' : domain.niveauMaitrise >= 50 ? '#d97706' : '#2563eb'
                    }}
                  />
                </div>

                {/* Liste des micro-compétences du domaine */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {domain.competences.map((c, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1">
                      <span className="text-slate-700 font-medium truncate max-w-[260px]" title={c.nom}>
                        {c.nom}
                      </span>
                      <div className="flex items-center gap-2">
                        {c.note && (
                          <span className="font-mono text-[10px] font-bold text-slate-500">
                            {c.note}/20
                          </span>
                        )}
                        <span 
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            c.statut === 'ACQUIS' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : c.statut === 'EN_COURS'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {c.statut === 'ACQUIS' ? '✓ Acquis' : c.statut === 'EN_COURS' ? 'En cours' : 'À acquérir'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
