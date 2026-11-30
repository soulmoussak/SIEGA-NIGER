// Répertoire des Experts Formateurs Certifiés par le Ministère (SIGEA Niger - DFPC)
// Fiches des formateurs homologués, domaines d'expertise, régions et prise de contact

import React, { useState } from 'react';
import {
  UserCheck,
  Award,
  Mail,
  MapPin,
  Star,
  BookOpen,
  MessageSquare,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Send,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';

export interface ExpertTrainer {
  id: string;
  matricule: string;
  nom: string;
  titre: string;
  grade: string;
  structureAttache: string;
  regionBase: string;
  specialites: string[];
  bio: string;
  anneesExperience: number;
  sessionsAnimeesCount: number;
  noteMoyenneAvis: number; // ex: 4.9/5
  emailContact: string;
  telephoneService: string;
  disponibilite: 'DISPONIBLE' | 'EN_STAGE' | 'RESERVE_INSPECTION';
  certificatHomologation: string;
}

interface FormationTrainerDirectoryProps {
  currentUser: SIGEAUser;
}

export const FormationTrainerDirectory: React.FC<FormationTrainerDirectoryProps> = ({
  currentUser
}) => {
  const { theme } = useSahelianTheme();

  // Liste des experts formateurs agréés par le Ministère de l'Éducation Nationale
  const [trainers] = useState<ExpertTrainer[]>([
    {
      id: 'EXP-01',
      matricule: 'EXP-DFPC-001',
      nom: 'Pr. Idrissa Hassane',
      titre: 'Inspecteur Pédagogique National',
      grade: 'Inspecteur Général de l’Éducation (IGEN)',
      structureAttache: 'Direction de la Formation Pédagogique et Continue (DFPC) / ENI Niamey',
      regionBase: 'Niamey',
      specialites: ['Didactique de la Lecture & Écriture', 'Apprentissage Fondamental CP', 'Élaboration de Manuels INDAP'],
      bio: 'Plus de 22 ans au service de la pédagogie nigérienne. Auteur de guides méthodologiques nationaux sur l’apprentissage précoce de la lecture et formateur principal des maîtres d’application.',
      anneesExperience: 22,
      sessionsAnimeesCount: 48,
      noteMoyenneAvis: 4.9,
      emailContact: 'idrissa.hassane@men.ne',
      telephoneService: '+227 20 72 34 11',
      disponibilite: 'DISPONIBLE',
      certificatHomologation: 'HOM-DFPC-2024-EXP-001'
    },
    {
      id: 'EXP-02',
      matricule: 'EXP-DFPC-002',
      nom: 'Dr. Fatima Saley',
      titre: 'Chercheure en Linguistique & Didactique Bilingue',
      grade: 'Maître de Conférences / Conseillère Technique DPLN',
      structureAttache: 'Institut de Recherche en Sciences Humaines (IRSH) / Université de Maradi',
      regionBase: 'Maradi',
      specialites: ['Pédagogie Bilingue (2P)', 'Transcription Langues Nationales', 'Transferts Phonémiques Hausa/Français'],
      bio: 'Spécialiste de la transition linguistique et des curricula bilingues au Sahel. Accompagne le déploiement national des écoles expérimentales franco-hausa et franco-zarma.',
      anneesExperience: 16,
      sessionsAnimeesCount: 35,
      noteMoyenneAvis: 4.8,
      emailContact: 'fatima.saley@men.ne',
      telephoneService: '+227 20 41 12 89',
      disponibilite: 'DISPONIBLE',
      certificatHomologation: 'HOM-DFPC-2025-EXP-008'
    },
    {
      id: 'EXP-03',
      matricule: 'EXP-DFPC-003',
      nom: 'M. Ousseini Dan Gado',
      titre: 'Ingénieur en Technologies Éducatives & Architecte SIGEA',
      grade: 'Chef de Division Systèmes Numériques (DSI/MEN)',
      structureAttache: 'Direction de la Statistique et de l’Informatique (DSI) / Dosso',
      regionBase: 'Dosso',
      specialites: ['Numérique Éducatif (TICE)', 'SIGEA Mobile Hors-Ligne', 'Tablettes Éducatives Solaires'],
      bio: 'Architecte des solutions de synchronisation résiliente pour zones à faible connectivité. Forme les équipes de direction et inspecteurs à la gouvernance par la donnée scolaire.',
      anneesExperience: 14,
      sessionsAnimeesCount: 42,
      noteMoyenneAvis: 4.9,
      emailContact: 'ousseini.dangado@men.ne',
      telephoneService: '+227 20 54 88 02',
      disponibilite: 'EN_STAGE',
      certificatHomologation: 'HOM-DFPC-2025-EXP-015'
    },
    {
      id: 'EXP-04',
      matricule: 'EXP-DFPC-004',
      nom: 'Mme Aïchatou Boubacar',
      titre: 'Psychopédagogue & Experte Éducation en Situation d’Urgence',
      grade: 'Conseillère Principale d’Éducation / Spécialiste UNICEF-MEN',
      structureAttache: 'Cellule Nationale de Gestion des Crises Scolaires / Diffa',
      regionBase: 'Diffa',
      specialites: ['Soutien Psychosocial', 'Espaces Temporaires d’Apprentissage (ETA)', 'Prise en Charge des PDI'],
      bio: 'Intervient depuis 10 ans dans le bassin du Lac Tchad pour la continuité scolaire des enfants déplacés et la formation des maîtres aux traumatismes de guerre.',
      anneesExperience: 15,
      sessionsAnimeesCount: 29,
      noteMoyenneAvis: 4.7,
      emailContact: 'aichatou.boubacar@men.ne',
      telephoneService: '+227 20 54 01 44',
      disponibilite: 'DISPONIBLE',
      certificatHomologation: 'HOM-DFPC-2024-EXP-021'
    },
    {
      id: 'EXP-05',
      matricule: 'EXP-DFPC-005',
      nom: 'M. Mamane Bachir',
      titre: 'Contrôleur Financier de l’État & Formateur LOLF',
      grade: 'Auditeur Principal des Finances Publiques',
      structureAttache: 'Direction des Affaires Financières (DAF) / Tillabéri',
      regionBase: 'Tillabéri',
      specialites: ['Gouvernance Budgétaire LOLF', 'Comptabilité Matière Scolaire', 'Caisse COGES & Subventions'],
      bio: 'Formateur de référence pour les chefs d’établissement sur la conformité de la dépense publique et la justification des subventions État et partenaires.',
      anneesExperience: 18,
      sessionsAnimeesCount: 31,
      noteMoyenneAvis: 4.6,
      emailContact: 'mamane.bachir@men.ne',
      telephoneService: '+227 20 71 22 90',
      disponibilite: 'DISPONIBLE',
      certificatHomologation: 'HOM-DFPC-2023-EXP-004'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('TOUS');
  const [contactModalTrainer, setContactModalTrainer] = useState<ExpertTrainer | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const filteredTrainers = trainers.filter(t => {
    const matchSearch = searchTerm === '' ||
      t.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.specialites.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchRegion = selectedRegion === 'TOUS' || t.regionBase === selectedRegion;
    return matchSearch && matchRegion;
  });

  const handleSendContact = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackSent(false);
      setContactModalTrainer(null);
      setContactSubject('');
      setContactMessage('');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* En-tête du Répertoire */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Référentiel National des Compétences DFPC
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs font-semibold text-slate-500">Arrêté Ministériel 0117/MEN</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-700" />
            <span>Répertoire des Experts Formateurs Certifiés</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Consultez le profil des formateurs agréés par le Ministère de l’Éducation Nationale, leurs domaines d’expertise et sollicitez un accompagnement ou conseil pédagogique.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            {trainers.length} Experts Homologués d'État
          </span>
        </div>
      </div>

      {/* Barre de Recherche et Filtres */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par nom d'expert, spécialité didactique, grade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 font-medium focus:outline-none w-full md:w-auto"
        >
          <option value="TOUS">Toutes les régions d’attache</option>
          <option value="Niamey">Niamey</option>
          <option value="Maradi">Maradi</option>
          <option value="Dosso">Dosso</option>
          <option value="Diffa">Diffa</option>
          <option value="Tillabéri">Tillabéri</option>
        </select>
      </div>

      {/* Grille des Formateurs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTrainers.map((expert) => (
          <div
            key={expert.id}
            className="bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              {/* En-tête de carte */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-linear-to-tr from-amber-600 to-amber-700 text-white flex items-center justify-center font-black text-lg shadow-xs shrink-0">
                    {expert.nom.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 leading-snug">
                      {expert.nom}
                    </h3>
                    <span className="text-[11px] font-semibold text-emerald-800 block">
                      {expert.titre}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {expert.matricule}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>{expert.noteMoyenneAvis}</span>
                </div>
              </div>

              {/* Bio courte */}
              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {expert.bio}
              </p>

              {/* Spécialités */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Domaines d’Expertise DFPC :
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {expert.specialites.map((sp, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      {sp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Métadonnées */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>Région : <strong>{expert.regionBase}</strong></span>
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-slate-400" />
                  <span><strong>{expert.sessionsAnimeesCount}</strong> stages animés</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase ${
                expert.disponibilite === 'DISPONIBLE' ? 'text-emerald-700' : 'text-amber-700'
              }`}>
                ● {expert.disponibilite === 'DISPONIBLE' ? 'Disponible pour conseil' : 'En session de formation'}
              </span>

              <button
                type="button"
                onClick={() => setContactModalTrainer(expert)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer hover:opacity-95"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Contacter</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Prise de Contact avec l'Expert Formateur */}
      {contactModalTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-800">Messagerie Institutionnelle DFPC</span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  Solliciter {contactModalTrainer.nom}
                </h3>
                <span className="text-xs text-slate-500">{contactModalTrainer.titre} · {contactModalTrainer.regionBase}</span>
              </div>
              <button
                type="button"
                onClick={() => setContactModalTrainer(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedbackSent ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-900">Message Transmis avec Succès</h4>
                <p className="text-xs text-slate-600">
                  Votre demande a été notifiée à {contactModalTrainer.nom}. Vous recevrez une réponse sur votre messagerie SIGEA sous 48 heures.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendContact} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Objet de votre sollicitation :</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex : Conseil didactique sur la mise en œuvre de la méthode syllabique"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Votre message / Question pédagogique :</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Précisez votre classe (CI, CP, CM2...), le problème rencontré et l'accompagnement souhaité..."
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="p-2.5 rounded-lg bg-amber-50 text-[11px] text-amber-900 border border-amber-200">
                  Votre demande sera transmise avec vos identifiants républicains (Matricule : {currentUser.matricule}, Structure : {currentUser.structureNom || 'Établissement'}).
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setContactModalTrainer(null)}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-bold"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: theme.colors.accentPrimary }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Envoyer la Demande</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
