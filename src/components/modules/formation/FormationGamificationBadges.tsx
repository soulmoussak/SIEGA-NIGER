// Système de Badges et Gamification Professionnelle (SIGEA Niger - DFPC)
// Récompense l'assiduité, la complétion des quiz, les contributions sur le forum et l'excellence pédagogique

import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  Star,
  BookOpen,
  MessageSquare,
  TrendingUp,
  ShieldCheck,
  Flame,
  Check,
  Share2,
  Download,
  ExternalLink,
  QrCode,
  Copy,
  X,
  FileCheck2
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { StaffTrainingProfile } from '../../../types/formationContinue';
import { useSahelianTheme } from '../../../context/ThemeContext';

export interface GamificationBadge {
  id: string;
  titre: string;
  description: string;
  categorie: 'ASSIDUITE' | 'PEDAGOGIE' | 'COMMUNAUTE' | 'EXCELLENCE' | 'NUMERIQUE';
  icon: string;
  pointsRecompense: number;
  estDebloque: boolean;
  dateObtention?: string;
  criteres: string;
  progressionActuelle: number; // ex: 80%
}

interface FormationGamificationBadgesProps {
  currentUser: SIGEAUser;
  profile: StaffTrainingProfile | null;
}

export const FormationGamificationBadges: React.FC<FormationGamificationBadgesProps> = ({
  currentUser,
  profile
}) => {
  const { theme } = useSahelianTheme();

  const [selectedVaeBadge, setSelectedVaeBadge] = useState<GamificationBadge | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const badgesList: GamificationBadge[] = [
    {
      id: 'BADGE-VAE-01',
      titre: 'Expert VAE - Didactique Fondamentale',
      description: 'Compétences pédagogiques validées par le Jury Académique VAE de la DFPC selon le référentiel républicain.',
      categorie: 'EXCELLENCE',
      icon: 'Award',
      pointsRecompense: 500,
      estDebloque: true,
      dateObtention: '2026-01-15',
      criteres: 'Validation intégrale du dossier de preuves VAE homologué (Arrêté 0117/MEN)',
      progressionActuelle: 100
    },
    {
      id: 'BADGE-VAE-02',
      titre: 'Maître-Formateur VAE - Pédagogie Inclusive',
      description: 'Certification de leadership pédagogique et de mentorat reconnue par le Ministère.',
      categorie: 'PEDAGOGIE',
      icon: 'Star',
      pointsRecompense: 400,
      estDebloque: true,
      dateObtention: '2026-02-01',
      criteres: 'Audit de pratique professionnelle et soutenance devant le jury VAE',
      progressionActuelle: 100
    },
    {
      id: 'BADGE-01',
      titre: 'Pionnier du Numérique Éducatif',
      description: 'A validé avec brio le module TICE et utilise régulièrement le carnet journal numérique hors-ligne.',
      categorie: 'NUMERIQUE',
      icon: 'Laptop',
      pointsRecompense: 150,
      estDebloque: true,
      dateObtention: '2025-11-20',
      criteres: 'Compléter le module DFPC-2025-TIC-02 avec une note supérieure à 16/20',
      progressionActuelle: 100
    },
    {
      id: 'BADGE-02',
      titre: 'Assiduité Exemplaire DFPC',
      description: 'Présence à 100% des séances plénières et ateliers de stage sans aucun retard constaté.',
      categorie: 'ASSIDUITE',
      icon: 'Clock',
      pointsRecompense: 200,
      estDebloque: true,
      dateObtention: '2026-09-30',
      criteres: 'Totaliser au moins 40 heures de formation homologuée sur l’année scolaire',
      progressionActuelle: 100
    },
    {
      id: 'BADGE-03',
      titre: 'Contributeur Actif du Forum',
      description: 'A partagé au moins 3 fiches didactiques et répondu de manière constructive aux questions des collègues.',
      categorie: 'COMMUNAUTE',
      icon: 'MessageSquare',
      pointsRecompense: 100,
      estDebloque: true,
      dateObtention: '2026-10-02',
      criteres: 'Publier 5 réponses utiles ou sujets validés par un formateur',
      progressionActuelle: 100
    },
    {
      id: 'BADGE-04',
      titre: 'Major de Promotion Didactique',
      description: 'Obtention de la mention Très Bien (note >= 18/20) lors de l’évaluation finale d’une session DFPC.',
      categorie: 'EXCELLENCE',
      icon: 'Award',
      pointsRecompense: 250,
      estDebloque: true,
      dateObtention: '2025-11-20',
      criteres: 'Mention Très Bien obtenue sur une attestation officielle',
      progressionActuelle: 100
    },
    {
      id: 'BADGE-05',
      titre: 'Ambassadeur Pédagogie Bilingue 2P',
      description: 'Expérimentation réussie du transfert linguistique en classe expérimentale et partage d’enregistrements.',
      categorie: 'PEDAGOGIE',
      icon: 'Languages',
      pointsRecompense: 300,
      estDebloque: false,
      criteres: 'Valider la session DFPC-2026-BIL-03 et soumettre 2 fiches bilingues en peer-review',
      progressionActuelle: 65
    },
    {
      id: 'BADGE-06',
      titre: 'Mentor Référent Bienveillant',
      description: 'A accompagné un enseignant débutant pendant un trimestre complet avec 4 séances de coaching documentées.',
      categorie: 'COMMUNAUTE',
      icon: 'HeartHandshake',
      pointsRecompense: 200,
      estDebloque: false,
      criteres: 'Jumelage actif et validation du carnet de mentorat par l’inspecteur ICEP',
      progressionActuelle: 50
    }
  ];

  const totalPoints = badgesList.filter(b => b.estDebloque).reduce((acc, b) => acc + b.pointsRecompense, 0);
  const unlockedCount = badgesList.filter(b => b.estDebloque).length;

  return (
    <div className="space-y-6">
      {/* En-tête Statut & Score Républicain */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Valorisation des Talents Enseignants
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Reconnaissance de l'Engagement Pédagogique</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-700" />
            <span>Badges Républicains & Succès Professionnels</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Récompensez votre régularité, votre participation active sur le forum et la réussite de vos quiz de formation par des distinctions reconnues lors des avancements.
          </p>
        </div>

        {/* Score & Niveau */}
        <div className="flex items-center gap-4 bg-amber-50/70 p-3 rounded-xl border border-amber-200 self-start md:self-center">
          <div className="text-center">
            <span className="text-[10px] font-bold uppercase text-amber-800 block">Points de Mérite</span>
            <span className="text-2xl font-black text-amber-950 flex items-center gap-1 justify-center">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>{totalPoints}</span>
            </span>
          </div>
          <div className="w-px h-8 bg-amber-300" />
          <div className="text-center">
            <span className="text-[10px] font-bold uppercase text-amber-800 block">Distinctions</span>
            <span className="text-2xl font-black text-emerald-800">
              {unlockedCount} / {badgesList.length}
            </span>
          </div>
        </div>
      </div>

      {/* Grille des Badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {badgesList.map((badge) => (
          <div
            key={badge.id}
            className={`p-5 rounded-xl border transition-all flex flex-col justify-between space-y-4 ${
              badge.estDebloque
                ? 'bg-white border-amber-300 shadow-2xs hover:shadow-md'
                : 'bg-slate-50/60 border-slate-200 opacity-75'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div 
                  className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                    badge.estDebloque
                      ? 'bg-amber-100 text-amber-800 border border-amber-300 shadow-xs'
                      : 'bg-slate-200 text-slate-400 border border-slate-300'
                  }`}
                >
                  {badge.estDebloque ? (
                    <Award className="w-6 h-6 text-amber-700" />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400" />
                  )}
                </div>

                <div className="text-right">
                  <span className="text-xs font-black text-amber-900 bg-amber-100/70 px-2 py-0.5 rounded border border-amber-200 block">
                    +{badge.pointsRecompense} pts
                  </span>
                  {badge.estDebloque && badge.dateObtention && (
                    <span className="text-[10px] text-slate-400 block mt-1">
                      Obtenu le {badge.dateObtention}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-black text-slate-900 leading-snug">
                  {badge.titre}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {badge.description}
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span className="font-bold text-slate-700 block">Critère d’attribution :</span>
                <span>{badge.criteres}</span>
              </div>
            </div>

            {/* Barre de progression ou bouton Partage Open Badge */}
            <div className="pt-2">
              {badge.estDebloque ? (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Validé VAE / DFPC
                  </span>
                  <button
                    onClick={() => {
                      setSelectedVaeBadge(badge);
                      setCopySuccess(false);
                    }}
                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>Partager Open Badge</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="font-semibold text-slate-500">Progression :</span>
                    <span className="font-bold text-slate-600">
                      {badge.progressionActuelle}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${badge.progressionActuelle}%`,
                        backgroundColor: '#d97706'
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Partage Open Badge VAE */}
      {selectedVaeBadge && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                Partage Professionnel Open Badge (Norme W3C / 1EdTech)
              </h3>
              <button
                onClick={() => setSelectedVaeBadge(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Carte visuelle du badge */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-emerald-50 border border-amber-200 text-center space-y-2">
                <div className="w-16 h-16 rounded-2xl bg-amber-600 text-white flex items-center justify-center mx-auto shadow-md">
                  <Award className="w-8 h-8" />
                </div>
                <div className="text-base font-black text-slate-900">{selectedVaeBadge.titre}</div>
                <div className="text-xs text-slate-600 max-w-sm mx-auto">{selectedVaeBadge.description}</div>
                <div className="text-[11px] font-mono text-emerald-800 font-bold bg-white/80 py-1 px-3 rounded-full inline-block border border-emerald-300">
                  ID : {selectedVaeBadge.id} • Émis par le MEN Niger (DFPC)
                </div>
              </div>

              {/* Lien vérifiable */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lien de vérification public & cryptographique :
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`https://sigea.education.ne/verify/badge/${selectedVaeBadge.id}`}
                    className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `https://sigea.education.ne/verify/badge/${selectedVaeBadge.id}`
                      );
                      setCopySuccess(true);
                      setTimeout(() => setCopySuccess(false), 2500);
                    }}
                    className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-black cursor-pointer"
                  >
                    {copySuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copySuccess ? 'Copié !' : 'Copier'}</span>
                  </button>
                </div>
              </div>

              {/* Boutons de partage réseaux sociaux professionnels */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">Partager directement sur vos réseaux :</div>
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://sigea.education.ne/verify/badge/${selectedVaeBadge.id}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-[#0077b5] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90"
                  >
                    <span>LinkedIn</span>
                  </a>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`J’ai obtenu mon Open Badge officiel VAE "${selectedVaeBadge.titre}" certifié par le Ministère de l’Éducation Nationale du Niger ! Vérifier l’authenticité : https://sigea.education.ne/verify/badge/${selectedVaeBadge.id}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-[#25D366] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90"
                  >
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Certification VAE validée : Open Badge "${selectedVaeBadge.titre}" @MEN_Niger https://sigea.education.ne/verify/badge/${selectedVaeBadge.id}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-[#1DA1F2] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90"
                  >
                    <span>X / Twitter</span>
                  </a>
                </div>
              </div>

              {/* Assertion JSON Open Badge */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    const badgeJson = {
                      '@context': 'https://w3id.org/openbadges/v2',
                      type: 'BadgeClass',
                      id: `https://sigea.education.ne/badges/${selectedVaeBadge.id}.json`,
                      name: selectedVaeBadge.titre,
                      description: selectedVaeBadge.description,
                      image: `https://sigea.education.ne/badges/images/${selectedVaeBadge.id}.png`,
                      criteria: selectedVaeBadge.criteres,
                      issuer: {
                        name: 'Ministère de l’Éducation Nationale du Niger - DFPC',
                        url: 'https://education.gouv.ne'
                      }
                    };
                    const blob = new Blob([JSON.stringify(badgeJson, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `openbadge_${selectedVaeBadge.id}.json`;
                    a.click();
                  }}
                  className="text-xs text-amber-700 hover:text-amber-800 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger Métadonnées Open Badge (JSON-LD)</span>
                </button>

                <button
                  onClick={() => setSelectedVaeBadge(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
