// Module Vivier de Talents & Leadership Pédagogique - SIGEA Niger
// Détection, suivi et valorisation des enseignants à fort potentiel
// Attribution automatique de missions de formateurs, mentorat et développement de l'excellence éducative

import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  Users,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Send,
  BookOpen,
  Star,
  MapPin,
  ChevronRight,
  TrendingUp,
  FileText,
  Shield,
  Briefcase,
  Layers,
  GraduationCap,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sliders,
  ChevronDown,
  UserCheck,
  Compass,
  Zap,
  Printer
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { PRESET_USERS } from '../../data/masterData';

interface TalentTeacher {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
  etablissement: string;
  region: string;
  discipline: string;
  grade: string;
  ancienneteAnnees: number;
  scorePotentiel: number; // 0 - 100
  rangVivier: 'EMERGENT' | 'CONFIRME' | 'MAITRE_FORMATEUR' | 'EXPERT_NATIONAL';
  competencesCles: string[];
  languesMaitrisees: string[];
  derniereNoteInspection: number; // /20
  dateDerniereInspection: string;
  statutDisponibilite: 'DISPONIBLE' | 'EN_MISSION' | 'DEJA_ENGAGE';
  nombreMissionsRealisees: number;
  mentoratActifs: number;
  tauxSatisfactionMissions: number; // %
  projetsInnovants: string;
  biographieCourt: string;
}

interface FormateurMission {
  id: string;
  titre: string;
  typeMission: 'FORMATION_CONTINUE' | 'ECRITURE_MANUELS' | 'MENTORAT_NOUVEAUX' | 'ANIMATION_PEDAGOGIQUE' | 'INSPECTION_CONSEIL';
  cadreProgramme: string; // ex: IFADEM, APPRENDRE, FENI, MEN-DFPC
  regionCible: string;
  disciplineCible: string;
  dureeJours: number;
  dateDebut: string;
  dateFin: string;
  placesDisponibles: number;
  statut: 'OUVERTE' | 'EN_SELECTION' | 'ATTRIBUEE' | 'CLOTUREE';
  criteresExiges: {
    noteInspectionMin: number;
    ancienneteMin: number;
    scorePotentielMin: number;
    rangRequis: ('EMERGENT' | 'CONFIRME' | 'MAITRE_FORMATEUR' | 'EXPERT_NATIONAL')[];
  };
  formateursAttribues: {
    talentId: string;
    nomComplet: string;
    scoreAdequation: number;
    dateAttribution: string;
    statutOrdreMission: 'EN_ATTENTE' | 'VALIDE_DREN' | 'SIGNE_SG';
  }[];
}

interface MentoratBinome {
  id: string;
  mentorNom: string;
  mentorDiscipline: string;
  mentorRegion: string;
  mentoreNom: string;
  mentoreEtablissement: string;
  mentorePromotion: string;
  objectifs: string[];
  seancesRealisees: number;
  progressionPct: number;
  statut: 'ACTIF' | 'VALIDE' | 'TERMINE';
  dateLancement: string;
}

interface ModuleVivierTalentsProps {
  currentUser?: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  activeSubModule?: string;
}

export const ModuleVivierTalents: React.FC<ModuleVivierTalentsProps> = ({
  currentUser,
  onNavigateToModule,
  activeSubModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'ANNUAIRE_VIVIER' | 'ATTRIBUTION_AUTO' | 'PROGRAMME_MENTORAT' | 'ANALYTIQUE'>(() => {
    if (activeSubModule === 'attribution') return 'ATTRIBUTION_AUTO';
    if (activeSubModule === 'mentorat') return 'PROGRAMME_MENTORAT';
    if (activeSubModule === 'analytique') return 'ANALYTIQUE';
    return 'ANNUAIRE_VIVIER';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('ALL');
  const [selectedRang, setSelectedRang] = useState('ALL');
  const [selectedDiscipline, setSelectedDiscipline] = useState('ALL');
  const [selectedTalentDetail, setSelectedTalentDetail] = useState<TalentTeacher | null>(null);

  // Données initiales réalistes du vivier nigérien
  const [talents, setTalents] = useState<TalentTeacher[]>([
    {
      id: 'TAL-001',
      matricule: 'MEN-RH-84920',
      nom: 'MOUSSA',
      prenom: 'Ibrahim Dan Baba',
      sexe: 'M',
      etablissement: 'Lycée Dan Baskoré de Maradi',
      region: 'Maradi',
      discipline: 'Mathématiques & TICE',
      grade: 'Professeur Certifié de Classe Exceptionnelle',
      ancienneteAnnees: 14,
      scorePotentiel: 96,
      rangVivier: 'EXPERT_NATIONAL',
      competencesCles: ['Algèbre avancée', 'Intégration GeoGebra', 'Didactique Sahel', 'Formation de formateurs'],
      languesMaitrisees: ['Français', 'Haoussa', 'Anglais technique'],
      derniereNoteInspection: 19.5,
      dateDerniereInspection: '2025-11-14',
      statutDisponibilite: 'DISPONIBLE',
      nombreMissionsRealisees: 11,
      mentoratActifs: 2,
      tauxSatisfactionMissions: 98,
      projetsInnovants: 'Auteur du manuel interactif de trigonométrie pour classes de Première C et D avec simulations offline.',
      biographieCourt: 'Lauréat du Prix d’Excellence Pédagogique du Président de la République 2024. Expert consultant UNESCO/IFADEM.'
    },
    {
      id: 'TAL-002',
      matricule: 'MEN-RH-91045',
      nom: 'GARBA',
      prenom: 'Aïchatou Seydou',
      sexe: 'F',
      etablissement: 'CES Rive Droite de Niamey',
      region: 'Niamey',
      discipline: 'Français & Littérature Africaine',
      grade: 'Professeure Certifiée Principale',
      ancienneteAnnees: 10,
      scorePotentiel: 94,
      rangVivier: 'MAITRE_FORMATEUR',
      competencesCles: ['Pédagogie différenciée', 'Animation théâtrale scolaire', 'Enseignement inclusif', 'Gestion des grands groupes'],
      languesMaitrisees: ['Français', 'Zarma', 'Haoussa'],
      derniereNoteInspection: 19.0,
      dateDerniereInspection: '2026-01-20',
      statutDisponibilite: 'DISPONIBLE',
      nombreMissionsRealisees: 8,
      mentoratActifs: 3,
      tauxSatisfactionMissions: 96,
      projetsInnovants: 'Création du club national de lecture vivante et adaptation de contes sahéliens pour le cycle fondamental.',
      biographieCourt: 'Animatrice de la cellule d’animation pédagogique (CAP) de Niamey V. Formatrice certifiée du programme APPRENDRE.'
    },
    {
      id: 'TAL-003',
      matricule: 'MEN-RH-78411',
      nom: 'SIDI',
      prenom: 'Oumarou Rhissa',
      sexe: 'M',
      etablissement: 'Lycée Bilingue d’Agadez',
      region: 'Agadez',
      discipline: 'Sciences Physiques & Chimie',
      grade: 'Professeur Certifié',
      ancienneteAnnees: 8,
      scorePotentiel: 89,
      rangVivier: 'CONFIRME',
      competencesCles: ['Micro-expérimentation low-cost', 'Énergies renouvelables solaires', 'Tutorat en zone nomade'],
      languesMaitrisees: ['Français', 'Tamajaq', 'Haoussa'],
      derniereNoteInspection: 18.5,
      dateDerniereInspection: '2025-10-18',
      statutDisponibilite: 'DISPONIBLE',
      nombreMissionsRealisees: 5,
      mentoratActifs: 1,
      tauxSatisfactionMissions: 92,
      projetsInnovants: 'Conception de kits de travaux pratiques solaires avec matériel de récupération locale pour collèges ruraux.',
      biographieCourt: 'Pionnier des laboratoires mobiles en zones de transhumance pastorale d’Arlit et Tchirozérine.'
    },
    {
      id: 'TAL-004',
      matricule: 'MEN-RH-65320',
      nom: 'BOUBACAR',
      prenom: 'Fatimata Amadou',
      sexe: 'F',
      etablissement: 'Lycée Kassaï de Tillabéri',
      region: 'Tillabéri',
      discipline: 'SVT (Sciences de la Vie et de la Terre)',
      grade: 'Professeure Certifiée',
      ancienneteAnnees: 6,
      scorePotentiel: 86,
      rangVivier: 'EMERGENT',
      competencesCles: ['Écologie sahélienne', 'Lutte contre la désertification', 'Classes passerelles d’urgence', 'Soutien psychosocial'],
      languesMaitrisees: ['Français', 'Zarma', 'Peul (Fulfulde)'],
      derniereNoteInspection: 18.0,
      dateDerniereInspection: '2026-02-05',
      statutDisponibilite: 'DISPONIBLE',
      nombreMissionsRealisees: 3,
      mentoratActifs: 1,
      tauxSatisfactionMissions: 94,
      projetsInnovants: 'Programme de pépinières scolaires éducatives gérées par les élèves dans 12 collèges de la région du fleuve.',
      biographieCourt: 'Jeune enseignante leader, reconnue par l’Inspection pédagogique régionale pour sa résilience en zone sensible.'
    },
    {
      id: 'TAL-005',
      matricule: 'MEN-RH-59124',
      nom: 'ABDOULAYE',
      prenom: 'Kassoum Maman',
      sexe: 'M',
      etablissement: 'Lycée Amadou Kouran Daga de Zinder',
      region: 'Zinder',
      discipline: 'Histoire - Géographie & ECM',
      grade: 'Professeur Titulaire de Chaire',
      ancienneteAnnees: 16,
      scorePotentiel: 95,
      rangVivier: 'EXPERT_NATIONAL',
      competencesCles: ['Éducation civique républicaine', 'Prévention des conflits', 'Cartographie thématique SIG', 'Supervision d’examens'],
      languesMaitrisees: ['Français', 'Haoussa', 'Kanuri'],
      derniereNoteInspection: 19.5,
      dateDerniereInspection: '2025-12-01',
      statutDisponibilite: 'EN_MISSION',
      nombreMissionsRealisees: 14,
      mentoratActifs: 4,
      tauxSatisfactionMissions: 99,
      projetsInnovants: 'Atlas historique scolaire des sultanats et provinces nigériennes intégré dans le curriculum national.',
      biographieCourt: 'Co-rédacteur du programme national d’Éducation Civique et Morale (ECM) rénové.'
    },
    {
      id: 'TAL-006',
      matricule: 'MEN-RH-92433',
      nom: 'MAHAMAN',
      prenom: 'Rabiou Idi',
      sexe: 'M',
      etablissement: 'Complexe Scolaire Maï Manga de Diffa',
      region: 'Diffa',
      discipline: 'Philosophie & Pensée Critique',
      grade: 'Professeur Certifié',
      ancienneteAnnees: 9,
      scorePotentiel: 91,
      rangVivier: 'MAITRE_FORMATEUR',
      competencesCles: ['Éthique citoyenne', 'Débat contradictoire', 'Résilience en situation de crise', 'Orientation universitaire'],
      languesMaitrisees: ['Français', 'Kanuri', 'Haoussa'],
      derniereNoteInspection: 18.5,
      dateDerniereInspection: '2025-11-28',
      statutDisponibilite: 'DISPONIBLE',
      nombreMissionsRealisees: 6,
      mentoratActifs: 2,
      tauxSatisfactionMissions: 95,
      projetsInnovants: 'Ateliers de philosophie pratique avec les enfants déplacés pour la restauration de la cohésion sociale.',
      biographieCourt: 'Formateur de formateurs auprès de la Direction Générale de la Formation Pédagogique.'
    }
  ]);

  // Missions de formation ouvertes et planifiées
  const [missions, setMissions] = useState<FormateurMission[]>([
    {
      id: 'MIS-2026-081',
      titre: 'Renforcement National : Didactique de l’Algèbre & Numérique Éducatif',
      typeMission: 'FORMATION_CONTINUE',
      cadreProgramme: 'DFPC / Banque Mondiale - PEEQ',
      regionCible: 'Maradi & Tahoua',
      disciplineCible: 'Mathématiques & TICE',
      dureeJours: 7,
      dateDebut: '2026-10-20',
      dateFin: '2026-10-27',
      placesDisponibles: 2,
      statut: 'OUVERTE',
      criteresExiges: {
        noteInspectionMin: 18,
        ancienneteMin: 5,
        scorePotentielMin: 85,
        rangRequis: ['CONFIRME', 'MAITRE_FORMATEUR', 'EXPERT_NATIONAL']
      },
      formateursAttribues: []
    },
    {
      id: 'MIS-2026-082',
      titre: 'Écriture du Guide Didactique de Français pour Collèges Ruraux',
      typeMission: 'ECRITURE_MANUELS',
      cadreProgramme: 'CNDP / IFADEM Niger',
      regionCible: 'Niamey (Atelier National de Clôture)',
      disciplineCible: 'Français & Littérature Africaine',
      dureeJours: 10,
      dateDebut: '2026-11-03',
      dateFin: '2026-11-13',
      placesDisponibles: 2,
      statut: 'EN_SELECTION',
      criteresExiges: {
        noteInspectionMin: 18.5,
        ancienneteMin: 7,
        scorePotentielMin: 90,
        rangRequis: ['MAITRE_FORMATEUR', 'EXPERT_NATIONAL']
      },
      formateursAttribues: [
        {
          talentId: 'TAL-002',
          nomComplet: 'Aïchatou Seydou GARBA',
          scoreAdequation: 97,
          dateAttribution: '2026-10-05',
          statutOrdreMission: 'VALIDE_DREN'
        }
      ]
    },
    {
      id: 'MIS-2026-083',
      titre: 'Atelier de Pédagogie de Crise & Soutien Psychologique en Zones Vulnérables',
      typeMission: 'ANIMATION_PEDAGOGIQUE',
      cadreProgramme: 'MEN / UNICEF Éducation d’Urgence',
      regionCible: 'Diffa & Tillabéri',
      disciplineCible: 'SVT (Sciences de la Vie et de la Terre)',
      dureeJours: 5,
      dateDebut: '2026-11-15',
      dateFin: '2026-11-20',
      placesDisponibles: 1,
      statut: 'OUVERTE',
      criteresExiges: {
        noteInspectionMin: 17.5,
        ancienneteMin: 4,
        scorePotentielMin: 80,
        rangRequis: ['EMERGENT', 'CONFIRME', 'MAITRE_FORMATEUR', 'EXPERT_NATIONAL']
      },
      formateursAttribues: []
    }
  ]);

  // Binômes de mentorat
  const [binomesMentorat, setBinomesMentorat] = useState<MentoratBinome[]>([
    {
      id: 'MEN-BIN-01',
      mentorNom: 'Ibrahim Dan Baba MOUSSA',
      mentorDiscipline: 'Mathématiques & TICE',
      mentorRegion: 'Maradi',
      mentoreNom: 'Salifou Harouna',
      mentoreEtablissement: 'CES Rural de Tessaoua',
      mentorePromotion: 'Stagiaire CAPES 2025',
      objectifs: ['Gestion de classe hétérogène', 'Préparation des fiches de cours numériques', 'Évaluation formative'],
      seancesRealisees: 8,
      progressionPct: 80,
      statut: 'ACTIF',
      dateLancement: '2025-10-15'
    },
    {
      id: 'MEN-BIN-02',
      mentorNom: 'Aïchatou Seydou GARBA',
      mentorDiscipline: 'Français',
      mentorRegion: 'Niamey',
      mentoreNom: 'Zeinabou Souley',
      mentoreEtablissement: 'Lycée Municipal de Niamey',
      mentorePromotion: 'Contractuelle Reclassée 2025',
      objectifs: ['Techniques d’animation de lecture rapide', 'Correction collégiale des dissertations', 'Maîtrise de la voix'],
      seancesRealisees: 11,
      progressionPct: 92,
      statut: 'ACTIF',
      dateLancement: '2025-09-20'
    },
    {
      id: 'MEN-BIN-03',
      mentorNom: 'Kassoum Maman ABDOULAYE',
      mentorDiscipline: 'Histoire-Géo',
      mentorRegion: 'Zinder',
      mentoreNom: 'Issoufou Mahamadou',
      mentoreEtablissement: 'CES de Gouré',
      mentorePromotion: 'Volontaire National 2024',
      objectifs: ['Cartographie au tableau noir', 'Éducation aux droits de l’enfant', 'Techniques d’examen'],
      seancesRealisees: 14,
      progressionPct: 100,
      statut: 'VALIDE',
      dateLancement: '2025-04-10'
    }
  ]);

  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 4500);
  };

  // Algorithme d'attribution automatique de formateur
  const handleAttributionAutomatique = (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;

    if (mission.placesDisponibles <= mission.formateursAttribues.length) {
      showToast('⚠️ Cette mission a déjà atteint son quota de formateurs.');
      return;
    }

    // Filtrer les candidats éligibles du vivier
    const candidatsEligibles = talents.filter(t => {
      const matchDiscipline = t.discipline.toLowerCase().includes(mission.disciplineCible.toLowerCase()) ||
                              mission.disciplineCible.toLowerCase().includes(t.discipline.toLowerCase().split(' ')[0]);
      const matchInspection = t.derniereNoteInspection >= mission.criteresExiges.noteInspectionMin;
      const matchAnciennete = t.ancienneteAnnees >= mission.criteresExiges.ancienneteMin;
      const matchScore = t.scorePotentiel >= mission.criteresExiges.scorePotentielMin;
      const matchRang = mission.criteresExiges.rangRequis.includes(t.rangVivier);
      const nonDejaAttribue = !mission.formateursAttribues.some(f => f.talentId === t.id);
      const dispo = t.statutDisponibilite === 'DISPONIBLE';

      return matchDiscipline && matchInspection && matchAnciennete && matchScore && matchRang && nonDejaAttribue && dispo;
    });

    if (candidatsEligibles.length === 0) {
      showToast('⚠️ Aucun profil disponible dans le Vivier ne satisfait strictement aux critères de cette mission.');
      return;
    }

    // Trier par score de pertinence composite (score potentiel * 0.4 + note inspection * 2 + ancienneté * 0.5)
    candidatsEligibles.sort((a, b) => {
      const scoreA = a.scorePotentiel * 0.4 + a.derniereNoteInspection * 2 + a.tauxSatisfactionMissions * 0.3;
      const scoreB = b.scorePotentiel * 0.4 + b.derniereNoteInspection * 2 + b.tauxSatisfactionMissions * 0.3;
      return scoreB - scoreA;
    });

    const bestCandidate = candidatsEligibles[0];
    const scoreCalculé = Math.min(99, Math.round(bestCandidate.scorePotentiel * 0.6 + (bestCandidate.derniereNoteInspection / 20) * 40));

    // Mettre à jour la mission
    const updatedMissions = missions.map(m => {
      if (m.id === missionId) {
        const nouvelleAttribution = {
          talentId: bestCandidate.id,
          nomComplet: `${bestCandidate.prenom} ${bestCandidate.nom}`,
          scoreAdequation: scoreCalculé,
          dateAttribution: new Date().toISOString().split('T')[0],
          statutOrdreMission: 'VALIDE_DREN' as const
        };
        const nouveauxAttribues = [...m.formateursAttribues, nouvelleAttribution];
        return {
          ...m,
          formateursAttribues: nouveauxAttribues,
          statut: nouveauxAttribues.length >= m.placesDisponibles ? ('ATTRIBUEE' as const) : ('EN_SELECTION' as const)
        };
      }
      return m;
    });

    // Mettre à jour le statut du talent
    setTalents(prev => prev.map(t => {
      if (t.id === bestCandidate.id) {
        return {
          ...t,
          statutDisponibilite: 'EN_MISSION',
          nombreMissionsRealisees: t.nombreMissionsRealisees + 1
        };
      }
      return t;
    }));

    setMissions(updatedMissions);
    showToast(`🎯 Attribution réussie : ${bestCandidate.prenom} ${bestCandidate.nom} sélectionné(e) avec un score de compatibilité de ${scoreCalculé}% ! Ordre de mission généré.`);
  };

  // Filtrage du vivier
  const filteredTalents = talents.filter(t => {
    const matchSearch = (t.nom + ' ' + t.prenom + ' ' + t.discipline + ' ' + t.etablissement + ' ' + t.matricule)
      .toLowerCase().includes(searchQuery.toLowerCase());
    const matchReg = selectedRegion === 'ALL' || t.region === selectedRegion;
    const matchRang = selectedRang === 'ALL' || t.rangVivier === selectedRang;
    const matchDisc = selectedDiscipline === 'ALL' || t.discipline.includes(selectedDiscipline);
    return matchSearch && matchReg && matchRang && matchDisc;
  });

  return (
    <div className="space-y-6">
      {/* Toast de notification */}
      {notificationToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-lg bg-emerald-950 text-emerald-100 border border-emerald-500/50 p-4 rounded-2xl shadow-2xl flex items-start gap-3 animate-bounce">
          <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-sm font-medium leading-relaxed">{notificationToast}</div>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="VIVIER_TALENTS"
        currentUser={currentUser || PRESET_USERS[0]}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Vivier de Talents & Leadership Pédagogique"
      />

      {/* En-tête officiel */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-amber-700/50">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/30">
              <Award className="w-3.5 h-3.5" />
              Direction de la Formation Professionnelle et Continue (DFPC) • Cellule de Leadership
            </div>
            <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-amber-50 flex items-center gap-3">
              Vivier National de Talents & Leadership Pédagogique
            </h1>
            <p className="text-amber-200/90 text-sm max-w-3xl">
              Identification, valorisation et projection des enseignants à haut potentiel.
              Affectation automatisée de missions de formateurs certifiés et accompagnement de mentorat pour l’excellence du système éducatif nigérien.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                showToast('📄 Téléchargement du Répertoire Officiel du Vivier des Talents 2026 (Format PDF Sécurisé avec filigrane ministériel)');
              }}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Exporter Registre National
            </button>
            <button
              onClick={() => {
                showToast('⚡ Scan algorithmique exécuté : 4 nouveaux profils éligibles détectés via les inspections récentes !');
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-black transition flex items-center gap-2 shadow-lg shadow-amber-900/40 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Actualiser Détections
            </button>
          </div>
        </div>

        {/* Statistiques Rapides */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-amber-700/60">
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-amber-300 font-medium">Talents Identifiés</div>
            <div className="text-2xl font-black text-white mt-0.5">{talents.length}</div>
            <div className="text-[11px] text-amber-200/70 mt-1">100% audités par les DREN</div>
          </div>
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-amber-300 font-medium">Missions de Formateurs</div>
            <div className="text-2xl font-black text-amber-400 mt-0.5">
              {missions.filter(m => m.statut === 'ATTRIBUEE' || m.statut === 'EN_SELECTION').length} / {missions.length}
            </div>
            <div className="text-[11px] text-amber-200/70 mt-1">Attributions optimisées</div>
          </div>
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-amber-300 font-medium">Binômes de Mentorat</div>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">{binomesMentorat.length}</div>
            <div className="text-[11px] text-emerald-200/70 mt-1">Taux succès 94.6%</div>
          </div>
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-amber-300 font-medium">Note Moy. Inspection</div>
            <div className="text-2xl font-black text-white mt-0.5">18.9 / 20</div>
            <div className="text-[11px] text-amber-200/70 mt-1">Excellence pédagogique</div>
          </div>
        </div>
      </div>

      {/* Onglets de navigation */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white rounded-xl p-1 shadow-sm gap-1 ">
        <button
          onClick={() => setActiveTab('ANNUAIRE_VIVIER')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'ANNUAIRE_VIVIER'
              ? 'bg-amber-800 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Répertoire des Talents</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-white/20">
            {talents.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ATTRIBUTION_AUTO')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'ATTRIBUTION_AUTO'
              ? 'bg-amber-800 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>Attribution Auto de Missions</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-amber-500 text-slate-950 font-black">
            IA Matcher
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PROGRAMME_MENTORAT')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'PROGRAMME_MENTORAT'
              ? 'bg-amber-800 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Mentorat & Leadership</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-emerald-600 text-white">
            {binomesMentorat.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ANALYTIQUE')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'ANALYTIQUE'
              ? 'bg-amber-800 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Cartographie & Impact</span>
        </button>
      </div>

      {/* CONTENU ONGLET 1: ANNUAIRE DU VIVIER */}
      {activeTab === 'ANNUAIRE_VIVIER' && (
        <div className="space-y-6">
          {/* Barre de filtres multicritères */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher par nom, matricule, compétence, établissement..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={selectedRegion}
                onChange={e => setSelectedRegion(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-medium focus:outline-none"
              >
                <option value="ALL">Toutes les Régions</option>
                <option value="Agadez">Agadez</option>
                <option value="Diffa">Diffa</option>
                <option value="Dosso">Dosso</option>
                <option value="Maradi">Maradi</option>
                <option value="Niamey">Niamey</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Zinder">Zinder</option>
              </select>

              <select
                value={selectedRang}
                onChange={e => setSelectedRang(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-medium focus:outline-none"
              >
                <option value="ALL">Tous les Rangs</option>
                <option value="EXPERT_NATIONAL">Expert National</option>
                <option value="MAITRE_FORMATEUR">Maître Formateur</option>
                <option value="CONFIRME">Confirmé</option>
                <option value="EMERGENT">Émergent</option>
              </select>

              <select
                value={selectedDiscipline}
                onChange={e => setSelectedDiscipline(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-medium focus:outline-none"
              >
                <option value="ALL">Toutes Disciplines</option>
                <option value="Mathématiques">Mathématiques</option>
                <option value="Français">Français</option>
                <option value="Sciences Physiques">Sciences Physiques</option>
                <option value="SVT">SVT</option>
                <option value="Histoire">Histoire-Géo</option>
                <option value="Philosophie">Philosophie</option>
              </select>
            </div>
          </div>

          {/* Liste des cartes Talents */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTalents.map(t => {
              const getRangColor = (rang: string) => {
                switch (rang) {
                  case 'EXPERT_NATIONAL':
                    return 'bg-purple-100 text-purple-800 border-purple-300';
                  case 'MAITRE_FORMATEUR':
                    return 'bg-amber-100 text-amber-800 border-amber-300';
                  case 'CONFIRME':
                    return 'bg-blue-100 text-blue-800 border-blue-300';
                  default:
                    return 'bg-emerald-100 text-emerald-800 border-emerald-300';
                }
              };

              return (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-amber-400 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    {/* Header carte */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${getRangColor(t.rangVivier)}`}>
                            {t.rangVivier.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">{t.matricule}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-1 group-hover:text-amber-800 transition">
                          {t.prenom} {t.nom}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">{t.discipline}</p>
                      </div>

                      {/* Badge Score de potentiel */}
                      <div className="flex flex-col items-end">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex flex-col items-center justify-center text-white shadow-sm">
                          <span className="text-sm font-black leading-none">{t.scorePotentiel}</span>
                          <span className="text-[8px] font-semibold uppercase tracking-wider">Score</span>
                        </div>
                      </div>
                    </div>

                    {/* Établissement et région */}
                    <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-1.5 font-medium text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{t.etablissement} ({t.region})</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span>Ancienneté: <b>{t.ancienneteAnnees} ans</b></span>
                        <span>Inspection: <b className="text-emerald-700 font-bold">{t.derniereNoteInspection}/20</b></span>
                      </div>
                    </div>

                    {/* Compétences clés */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Compétences phares</div>
                      <div className="flex flex-wrap gap-1">
                        {t.competencesCles.slice(0, 3).map((comp, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium">
                            {comp}
                          </span>
                        ))}
                        {t.competencesCles.length > 3 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px]">
                            +{t.competencesCles.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Projets et biographie */}
                    <p className="text-xs text-slate-600 line-clamp-2 italic">
                      "{t.projetsInnovants}"
                    </p>
                  </div>

                  {/* Bas de carte */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        t.statutDisponibilite === 'DISPONIBLE' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`} />
                      <span className="text-[11px] font-medium text-slate-600">
                        {t.statutDisponibilite === 'DISPONIBLE' ? 'Disponible' : 'En Mission'}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedTalentDetail(t)}
                      className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>Fiche Talent</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2: ATTRIBUTION AUTOMATIQUE DE MISSIONS */}
      {activeTab === 'ATTRIBUTION_AUTO' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Algorithme d’Appariement Intelligent des Formateurs (DFPC)
              </div>
              <p className="text-xs text-amber-800 leading-relaxed max-w-2xl">
                Le système analyse en temps réel les critères requis par les missions ministérielles (note d'inspection, ancienneté, discipline, disponibilité) et suggère instantanément les formateurs du Vivier présentant le score de compatibilité optimal.
              </p>
            </div>
            <div className="text-xs text-amber-900 font-semibold px-3 py-2 bg-amber-200/60 rounded-xl">
              Barème National d'Attribution v2.6 Actif
            </div>
          </div>

          <div className="space-y-4">
            {missions.map(m => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
                        {m.id}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        {m.typeMission.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        Programme : <b>{m.cadreProgramme}</b>
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5">{m.titre}</h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-1">
                      <span>Région Cible: <b>{m.regionCible}</b></span>
                      <span>Discipline: <b>{m.disciplineCible}</b></span>
                      <span>Durée: <b>{m.dureeJours} jours</b> ({m.dateDebut} au {m.dateFin})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      m.statut === 'ATTRIBUEE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : m.statut === 'EN_SELECTION'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {m.statut === 'ATTRIBUEE' ? 'Complète' : m.statut === 'EN_SELECTION' ? 'Partiellement Pourvue' : 'Ouverte'}
                    </span>

                    {m.placesDisponibles > m.formateursAttribues.length && (
                      <button
                        onClick={() => handleAttributionAutomatique(m.id)}
                        className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-amber-200" />
                        <span>Attribution Automatique</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Critères exigés */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  <span className="font-bold text-slate-700">Critères minimaux :</span>
                  <span>Inspection : <b>≥ {m.criteresExiges.noteInspectionMin}/20</b></span>
                  <span>Ancienneté : <b>≥ {m.criteresExiges.ancienneteMin} ans</b></span>
                  <span>Score Vivier : <b>≥ {m.criteresExiges.scorePotentielMin}/100</b></span>
                  <span>Rangs autorisés : <b>{m.criteresExiges.rangRequis.join(', ')}</b></span>
                </div>

                {/* Formateurs déjà attribués */}
                {m.formateursAttribues.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Formateurs attribués ({m.formateursAttribues.length}/{m.placesDisponibles}) :</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {m.formateursAttribues.map((fa, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                          <div>
                            <div className="font-bold text-emerald-950">{fa.nomComplet}</div>
                            <div className="text-[11px] text-emerald-700">
                              Attribué le {fa.dateAttribution} • Ordre de mission : <b>{fa.statutOrdreMission}</b>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-emerald-800 bg-emerald-200/80 px-2 py-0.5 rounded-lg">
                              Adéquation {fa.scoreAdequation}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3: PROGRAMME DE MENTORAT */}
      {activeTab === 'PROGRAMME_MENTORAT' && (
        <div className="space-y-6">
          <div className="bg-emerald-900 text-white rounded-2xl p-6 relative overflow-hidden">
            <div className="space-y-2 relative z-10">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-800 border border-emerald-700 text-emerald-200">
                Dispositif National de Jumelage Pédagogique
              </span>
              <h2 className="text-xl font-bold">Mentorat des Enseignants Débutants & Stagiaires</h2>
              <p className="text-emerald-100/90 text-xs max-w-2xl">
                Chaque enseignant confirmé du Vivier de Talents accompagne un à deux jeunes collègues pendant leur première année de titularisation. Supervision mutuelle des cours, écoute active et transmission des gestes professionnels de référence.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {binomesMentorat.map(b => (
              <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {b.id}
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    b.statut === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {b.statut === 'VALIDE' ? 'Cycle Validé' : 'Mentorat Actif'}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                    <div className="text-[10px] font-bold text-amber-800 uppercase">Mentor (Vivier)</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{b.mentorNom}</div>
                    <div className="text-[11px] text-slate-500">{b.mentorDiscipline} • {b.mentorRegion}</div>
                  </div>

                  <div className="text-center text-slate-300">↓ binôme jumelé avec ↓</div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="text-[10px] font-bold text-slate-600 uppercase">Mentoré (Nouveau titulaire)</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{b.mentoreNom}</div>
                    <div className="text-[11px] text-slate-500">{b.mentoreEtablissement} ({b.mentorePromotion})</div>
                  </div>
                </div>

                {/* Progression */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Séances complétées : <b>{b.seancesRealisees}</b></span>
                    <span className="font-bold text-slate-800">{b.progressionPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${b.progressionPct}%` }}
                    />
                  </div>
                </div>

                <div className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="font-bold text-[11px] text-slate-700 mb-1">Objectifs travaillés :</div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500">
                    {b.objectifs.map((obj, i) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4: ANALYTIQUE */}
      {activeTab === 'ANALYTIQUE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-600" />
              Répartition des Talents par Région Pédagogique
            </h3>
            <div className="space-y-3">
              {[
                { reg: 'Maradi', nb: 28, pct: 24 },
                { reg: 'Niamey', nb: 24, pct: 21 },
                { reg: 'Zinder', nb: 20, pct: 17 },
                { reg: 'Tahoua', nb: 16, pct: 14 },
                { reg: 'Tillabéri', nb: 12, pct: 10 },
                { reg: 'Agadez', nb: 8, pct: 7 },
                { reg: 'Diffa', nb: 5, pct: 4 },
                { reg: 'Dosso', nb: 4, pct: 3 }
              ].map((r, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{r.reg}</span>
                    <span className="font-bold text-slate-900">{r.nb} experts ({r.pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-700 rounded-full"
                      style={{ width: `${r.pct * 3}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              Impact des Formateurs sur les Résultats Scolaires
            </h3>
            <div className="space-y-4 text-xs text-slate-600">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <div className="font-bold text-emerald-950 text-sm">+18.4% de Réussite au BEPC</div>
                <p className="text-emerald-800">
                  Dans les établissements ayant bénéficié d'interventions régulières de formateurs issus du Vivier de Talents en mathématiques et français.
                </p>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                <div className="font-bold text-blue-950 text-sm">94.8% de Rétention des Nouveaux Enseignants</div>
                <p className="text-blue-800">
                  Le programme de mentorat individuel a permis de diviser par trois les démissions précoces de jeunes contractuels en première affectation rurale.
                </p>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                <div className="font-bold text-amber-950 text-sm">98.2% de Satisfaction des DREN & Inspecteurs</div>
                <p className="text-amber-800">
                  Taux d'appréciation positif des missions conduites par les formateurs labellisés du Vivier National.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FICHE TALENT DÉTAILLÉE */}
      {selectedTalentDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full uppercase">
                  {selectedTalentDetail.rangVivier.replace('_', ' ')}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-2">
                  {selectedTalentDetail.prenom} {selectedTalentDetail.nom}
                </h2>
                <p className="text-xs text-slate-500">{selectedTalentDetail.grade} • {selectedTalentDetail.matricule}</p>
              </div>

              <button
                onClick={() => setSelectedTalentDetail(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400">Région :</span>
                <div className="font-bold text-slate-800">{selectedTalentDetail.region}</div>
              </div>
              <div>
                <span className="text-slate-400">Note Inspection :</span>
                <div className="font-bold text-emerald-700">{selectedTalentDetail.derniereNoteInspection}/20</div>
              </div>
              <div>
                <span className="text-slate-400">Missions :</span>
                <div className="font-bold text-slate-800">{selectedTalentDetail.nombreMissionsRealisees} effectuées</div>
              </div>
              <div>
                <span className="text-slate-400">Satisfaction :</span>
                <div className="font-bold text-amber-700">{selectedTalentDetail.tauxSatisfactionMissions}%</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">Compétences d'Excellence :</div>
              <div className="flex flex-wrap gap-1.5">
                {selectedTalentDetail.competencesCles.map((comp, i) => (
                  <span key={i} className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg text-xs font-medium">
                    {comp}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-700">Langues de Travail :</div>
              <div className="text-xs text-slate-600">{selectedTalentDetail.languesMaitrisees.join(' • ')}</div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-700">Projets & Innovations Pédagogiques :</div>
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                {selectedTalentDetail.projetsInnovants}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-700">Biographie Synthétique :</div>
              <div className="text-xs text-slate-600 italic">
                "{selectedTalentDetail.biographieCourt}"
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  showToast(`Mission attribuée en priorité à ${selectedTalentDetail.prenom} ${selectedTalentDetail.nom} !`);
                  setSelectedTalentDetail(null);
                }}
                className="px-4 py-2 bg-amber-800 text-white rounded-xl text-xs font-bold hover:bg-amber-900 cursor-pointer"
              >
                Assigner une Mission Spéciale
              </button>
              <button
                onClick={() => setSelectedTalentDetail(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-medium hover:bg-slate-200 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
