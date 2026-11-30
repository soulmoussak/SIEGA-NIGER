// Module Gestion des Remplacements d'Urgence - SIGEA Niger
// Automatisation de l'affectation d'enseignants suppléants en cas d'absence imprévue
// Prise en compte de la proximité géographique (géolocalisation/distance km) et des compétences requises

import React, { useState } from 'react';
import {
  UserCheck,
  MapPin,
  Clock,
  AlertTriangle,
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  ChevronRight,
  Shield,
  Send,
  Navigation,
  FileText,
  UserX,
  Phone,
  Zap,
  RefreshCw,
  Sliders,
  Check,
  Building,
  GraduationCap,
  Users,
  Sparkles,
  Download,
  Printer
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { PRESET_USERS } from '../../data/masterData';

interface AbsenceDeclaration {
  id: string;
  enseignantTitulaire: string;
  matricule: string;
  etablissement: string;
  commune: string;
  region: string;
  coordonneesGps: { lat: number; lng: number };
  discipline: string;
  niveauEnseignement: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
  motifAbsence: 'MALADIE' | 'MATERNITE' | 'STAGE_FORMATION' | 'MISSION_OFFICIELLE' | 'FORCE_MAJEURE';
  dateDebut: string;
  dateFin: string;
  dureeJours: number;
  heuresHebdoAImpact: number;
  classesImpactees: string[];
  statut: 'NON_COUVERT' | 'EN_COURS_AFFECTATION' | 'COUVERT';
  remplacantAffecteId?: string;
  remplacantNom?: string;
  distanceKmRemplacant?: number;
  dateAffectation?: string;
}

interface EnseignantSuppleant {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  telephone: string;
  communeBase: string;
  region: string;
  coordonneesGps: { lat: number; lng: number };
  statutContrat: 'TITULAIRE_REMPLACANT_TZR' | 'CONTRACTUEL_SUPPLEANT' | 'VIVIER_VACATAIRE';
  disciplinePrincipale: string;
  disciplinesSecondaires: string[];
  niveauxHabilites: ('PRIMAIRE' | 'COLLEGE' | 'LYCEE')[];
  disponible: boolean;
  rayonMobiliteKm: number;
  remplacementsEffectuesAnnee: number;
  tauxSatisfactionChefEtab: number; // %
}

interface ModuleGestionRemplacementsProps {
  currentUser?: SIGEAUser;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
  activeSubModule?: string;
}

export const ModuleGestionRemplacements: React.FC<ModuleGestionRemplacementsProps> = ({
  currentUser,
  onNavigateToModule,
  activeSubModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'ABSENCES_SIGNALÉES' | 'POOL_REMPLACANTS' | 'SIMULATEUR_AFFECTATION' | 'STATISTIQUES'>(() => {
    if (activeSubModule === 'pool') return 'POOL_REMPLACANTS';
    if (activeSubModule === 'simulateur') return 'SIMULATEUR_AFFECTATION';
    if (activeSubModule === 'statistiques') return 'STATISTIQUES';
    return 'ABSENCES_SIGNALÉES';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('ALL');
  const [selectedDiscipline, setSelectedDiscipline] = useState('ALL');
  const [selectedMotif, setSelectedMotif] = useState('ALL');
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // Modal d'affectation manuelle ou guidée
  const [selectedAbsenceForAffectation, setSelectedAbsenceForAffectation] = useState<AbsenceDeclaration | null>(null);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 4500);
  };

  // Coordonnées approximatives pour calcul de proximité en km
  const calculateDistance = (gps1: { lat: number; lng: number }, gps2: { lat: number; lng: number }): number => {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (gps2.lat - gps1.lat) * (Math.PI / 180);
    const dLon = (gps2.lng - gps1.lng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(gps1.lat * (Math.PI / 180)) * Math.cos(gps2.lat * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  // Liste des absences déclarées
  const [absences, setAbsences] = useState<AbsenceDeclaration[]>([
    {
      id: 'ABS-2026-042',
      enseignantTitulaire: 'Moussa Ousmane',
      matricule: 'MEN-89211',
      etablissement: 'Lycée Dan Baskoré de Maradi',
      commune: 'Maradi Ville',
      region: 'Maradi',
      coordonneesGps: { lat: 13.5000, lng: 7.1017 },
      discipline: 'Mathématiques',
      niveauEnseignement: 'LYCEE',
      motifAbsence: 'MALADIE',
      dateDebut: '2026-10-10',
      dateFin: '2026-10-25',
      dureeJours: 15,
      heuresHebdoAImpact: 18,
      classesImpactees: ['2nde C1', '1ère D2', 'Terminale C'],
      statut: 'NON_COUVERT'
    },
    {
      id: 'ABS-2026-043',
      enseignantTitulaire: 'Zeinabou Mahamadou',
      matricule: 'MEN-76129',
      etablissement: 'CES Rive Droite de Niamey',
      commune: 'Niamey V',
      region: 'Niamey',
      coordonneesGps: { lat: 13.5137, lng: 2.1098 },
      discipline: 'Français',
      niveauEnseignement: 'COLLEGE',
      motifAbsence: 'MATERNITE',
      dateDebut: '2026-10-12',
      dateFin: '2026-12-12',
      dureeJours: 60,
      heuresHebdoAImpact: 20,
      classesImpactees: ['6ème A', '5ème B', '3ème C'],
      statut: 'NON_COUVERT'
    },
    {
      id: 'ABS-2026-044',
      enseignantTitulaire: 'Harouna Djibo',
      matricule: 'MEN-91044',
      etablissement: 'CES Bilingue d’Agadez',
      commune: 'Agadez Centre',
      region: 'Agadez',
      coordonneesGps: { lat: 16.9706, lng: 7.9911 },
      discipline: 'Sciences Physiques',
      niveauEnseignement: 'COLLEGE',
      motifAbsence: 'STAGE_FORMATION',
      dateDebut: '2026-10-15',
      dateFin: '2026-10-29',
      dureeJours: 14,
      heuresHebdoAImpact: 16,
      classesImpactees: ['4ème A', '3ème 1'],
      statut: 'COUVERT',
      remplacantAffecteId: 'SUP-003',
      remplacantNom: 'Kader Ag Alassane',
      distanceKmRemplacant: 4,
      dateAffectation: '2026-10-06'
    },
    {
      id: 'ABS-2026-045',
      enseignantTitulaire: 'Salifou Koudou',
      matricule: 'MEN-64301',
      etablissement: 'Lycée Kassaï de Tillabéri',
      commune: 'Tillabéri Ville',
      region: 'Tillabéri',
      coordonneesGps: { lat: 14.2078, lng: 1.4542 },
      discipline: 'Histoire - Géographie',
      niveauEnseignement: 'LYCEE',
      motifAbsence: 'MISSION_OFFICIELLE',
      dateDebut: '2026-10-14',
      dateFin: '2026-10-21',
      dureeJours: 7,
      heuresHebdoAImpact: 15,
      classesImpactees: ['1ère A', 'Terminale A4'],
      statut: 'NON_COUVERT'
    }
  ]);

  // Pool national & régional des remplaçants
  const [suppleants, setSuppleants] = useState<EnseignantSuppleant[]>([
    {
      id: 'SUP-001',
      matricule: 'MEN-TZR-102',
      nom: 'SOULEY',
      prenom: 'Abdoulaye',
      telephone: '+227 96 12 34 56',
      communeBase: 'Maradi Ville',
      region: 'Maradi',
      coordonneesGps: { lat: 13.5040, lng: 7.0980 },
      statutContrat: 'TITULAIRE_REMPLACANT_TZR',
      disciplinePrincipale: 'Mathématiques',
      disciplinesSecondaires: ['Sciences Physiques'],
      niveauxHabilites: ['COLLEGE', 'LYCEE'],
      disponible: true,
      rayonMobiliteKm: 45,
      remplacementsEffectuesAnnee: 4,
      tauxSatisfactionChefEtab: 96
    },
    {
      id: 'SUP-002',
      matricule: 'MEN-SUP-204',
      nom: 'BOUBACAR',
      prenom: 'Hadiza Idi',
      telephone: '+227 90 23 45 67',
      communeBase: 'Niamey II',
      region: 'Niamey',
      coordonneesGps: { lat: 13.5200, lng: 2.1150 },
      statutContrat: 'CONTRACTUEL_SUPPLEANT',
      disciplinePrincipale: 'Français',
      disciplinesSecondaires: ['Histoire - Géographie'],
      niveauxHabilites: ['COLLEGE', 'LYCEE'],
      disponible: true,
      rayonMobiliteKm: 25,
      remplacementsEffectuesAnnee: 6,
      tauxSatisfactionChefEtab: 98
    },
    {
      id: 'SUP-003',
      matricule: 'MEN-TZR-305',
      nom: 'AG ALASSANE',
      prenom: 'Kader',
      telephone: '+227 94 34 56 78',
      communeBase: 'Agadez Centre',
      region: 'Agadez',
      coordonneesGps: { lat: 16.9730, lng: 7.9940 },
      statutContrat: 'TITULAIRE_REMPLACANT_TZR',
      disciplinePrincipale: 'Sciences Physiques',
      disciplinesSecondaires: ['Mathématiques'],
      niveauxHabilites: ['COLLEGE', 'LYCEE'],
      disponible: false,
      rayonMobiliteKm: 60,
      remplacementsEffectuesAnnee: 5,
      tauxSatisfactionChefEtab: 94
    },
    {
      id: 'SUP-004',
      matricule: 'MEN-VAC-409',
      nom: 'TCHIROMA',
      prenom: 'Ibrahim Dan Ladi',
      telephone: '+227 88 45 67 89',
      communeBase: 'Gazaoua',
      region: 'Maradi',
      coordonneesGps: { lat: 13.5500, lng: 7.6000 },
      statutContrat: 'VIVIER_VACATAIRE',
      disciplinePrincipale: 'Mathématiques',
      disciplinesSecondaires: ['Informatique'],
      niveauxHabilites: ['COLLEGE'],
      disponible: true,
      rayonMobiliteKm: 30,
      remplacementsEffectuesAnnee: 2,
      tauxSatisfactionChefEtab: 91
    },
    {
      id: 'SUP-005',
      matricule: 'MEN-TZR-512',
      nom: 'MAÏGA',
      prenom: 'Salimata',
      telephone: '+227 97 56 78 90',
      communeBase: 'Tillabéri Ville',
      region: 'Tillabéri',
      coordonneesGps: { lat: 14.2120, lng: 1.4590 },
      statutContrat: 'TITULAIRE_REMPLACANT_TZR',
      disciplinePrincipale: 'Histoire - Géographie',
      disciplinesSecondaires: ['Français'],
      niveauxHabilites: ['COLLEGE', 'LYCEE'],
      disponible: true,
      rayonMobiliteKm: 50,
      remplacementsEffectuesAnnee: 3,
      tauxSatisfactionChefEtab: 95
    }
  ]);

  // Algorithme d'affectation automatique géolocalisée
  const handleAffectationAutomatique = (absence: AbsenceDeclaration) => {
    // Remplaçants disponibles de la même discipline principale ou secondaire
    const candidatsDisponibles = suppleants.filter(s => {
      const matchDiscipline =
        s.disciplinePrincipale.toLowerCase() === absence.discipline.toLowerCase() ||
        s.disciplinesSecondaires.some(d => d.toLowerCase() === absence.discipline.toLowerCase());
      const matchNiveau = s.niveauxHabilites.includes(absence.niveauEnseignement);
      return s.disponible && matchDiscipline && matchNiveau;
    });

    if (candidatsDisponibles.length === 0) {
      showToast(`⚠️ Aucun remplaçant disponible pour la discipline ${absence.discipline} (${absence.niveauEnseignement}). Ouverture de vacation recommandée.`);
      return;
    }

    // Calculer distance en km pour chaque candidat et trier par proximité
    const candidatsAvecDistance = candidatsDisponibles.map(c => {
      const distanceKm = calculateDistance(absence.coordonneesGps, c.coordonneesGps);
      // Score composite : Proximité (50%) + Statut TZR (30%) + Satisfaction (20%)
      const bonusStatut = c.statutContrat === 'TITULAIRE_REMPLACANT_TZR' ? 30 : c.statutContrat === 'CONTRACTUEL_SUPPLEANT' ? 20 : 10;
      const scoreProximite = Math.max(0, 50 - distanceKm);
      const scoreTotal = Math.round(scoreProximite + bonusStatut + (c.tauxSatisfactionChefEtab * 0.2));

      return {
        candidat: c,
        distanceKm,
        scoreTotal
      };
    });

    candidatsAvecDistance.sort((a, b) => b.scoreTotal - a.scoreTotal);
    const bestMatch = candidatsAvecDistance[0];

    // Effectuer l'affectation
    setAbsences(prev => prev.map(a => {
      if (a.id === absence.id) {
        return {
          ...a,
          statut: 'COUVERT',
          remplacantAffecteId: bestMatch.candidat.id,
          remplacantNom: `${bestMatch.candidat.prenom} ${bestMatch.candidat.nom}`,
          distanceKmRemplacant: bestMatch.distanceKm,
          dateAffectation: new Date().toISOString().split('T')[0]
        };
      }
      return a;
    }));

    // Mettre à jour la disponibilité du remplaçant
    setSuppleants(prev => prev.map(s => {
      if (s.id === bestMatch.candidat.id) {
        return {
          ...s,
          disponible: false,
          remplacementsEffectuesAnnee: s.remplacementsEffectuesAnnee + 1
        };
      }
      return s;
    }));

    showToast(`✅ Affectation d'urgence réussie ! ${bestMatch.candidat.prenom} ${bestMatch.candidat.nom} (${bestMatch.distanceKm} km du site) affecté(e). Ordre de mission et SMS d'alerte envoyés.`);
  };

  // Filtrage des absences
  const filteredAbsences = absences.filter(a => {
    const matchSearch = (a.enseignantTitulaire + ' ' + a.etablissement + ' ' + a.discipline + ' ' + a.id)
      .toLowerCase().includes(searchQuery.toLowerCase());
    const matchRegion = selectedRegion === 'ALL' || a.region === selectedRegion;
    const matchDisc = selectedDiscipline === 'ALL' || a.discipline.includes(selectedDiscipline);
    const matchMotif = selectedMotif === 'ALL' || a.motifAbsence === selectedMotif;
    return matchSearch && matchRegion && matchDisc && matchMotif;
  });

  return (
    <div className="space-y-6">
      {/* Toast d'alerte */}
      {notificationToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-lg bg-slate-900 text-white border border-amber-500/50 p-4 rounded-2xl shadow-2xl flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm font-medium leading-relaxed">{notificationToast}</div>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="GESTION_REMPLACEMENTS"
        currentUser={currentUser || PRESET_USERS[0]}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Gestion des Remplacements & Suppléance Géolocalisée"
      />

      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-blue-700/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30">
              <Navigation className="w-3.5 h-3.5" />
              Direction des Ressources Humaines (DRH/MEN) • Guichet d'Urgence Continuité
            </div>
            <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Gestion Intelligente des Remplacements & Suppléances
            </h1>
            <p className="text-blue-200/90 text-sm max-w-3xl">
              Affectation automatisée en temps réel d'enseignants suppléants en cas d'absence imprévue.
              Algorithme de ciblage par proximité géographique (géolocalisation GPS), habilitation disciplinaire et statut contractuel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                showToast('📋 Téléchargement du Bulletin Quotidien des Suppléances et Continuité Pédagogique (Format PDF Officiel)');
              }}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Éditer Rapport d'Urgence
            </button>
            <button
              onClick={() => {
                const nonCouvertes = absences.filter(a => a.statut === 'NON_COUVERT');
                if (nonCouvertes.length === 0) {
                  showToast('✅ Toutes les absences signalées sont actuellement couvertes par des suppléants !');
                } else {
                  nonCouvertes.forEach(a => handleAffectationAutomatique(a));
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-black transition flex items-center gap-2 shadow-lg shadow-amber-900/30 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Lancer Auto-Affectation Globale
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-blue-700/50">
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-blue-300 font-medium">Absences Signalées</div>
            <div className="text-2xl font-black text-white mt-0.5">{absences.length}</div>
            <div className="text-[11px] text-blue-200/70 mt-1">Dont 1 longue durée (maternité)</div>
          </div>
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-blue-300 font-medium">Postes Non Couverts</div>
            <div className="text-2xl font-black text-rose-400 mt-0.5">
              {absences.filter(a => a.statut === 'NON_COUVERT').length}
            </div>
            <div className="text-[11px] text-rose-200/70 mt-1">Alerte temps réel activée</div>
          </div>
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-blue-300 font-medium">Suppléants Mobilisables</div>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">
              {suppleants.filter(s => s.disponible).length} / {suppleants.length}
            </div>
            <div className="text-[11px] text-emerald-200/70 mt-1">Rayon moyen : 38 km</div>
          </div>
          <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <div className="text-xs text-blue-300 font-medium">Heures de Cours Sauvées</div>
            <div className="text-2xl font-black text-amber-400 mt-0.5">69 h / sem</div>
            <div className="text-[11px] text-amber-200/70 mt-1">Taux de remplacement : 75%</div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white rounded-xl p-1 shadow-sm gap-1 ">
        <button
          onClick={() => setActiveTab('ABSENCES_SIGNALÉES')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'ABSENCES_SIGNALÉES'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Absences Signalées</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-rose-500 text-white">
            {absences.filter(a => a.statut === 'NON_COUVERT').length} urgentes
          </span>
        </button>

        <button
          onClick={() => setActiveTab('POOL_REMPLACANTS')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'POOL_REMPLACANTS'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Pool des Suppléants & TZR</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-white/20">
            {suppleants.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SIMULATEUR_AFFECTATION')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'SIMULATEUR_AFFECTATION'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>Matrice Géographique & Proximité</span>
        </button>

        <button
          onClick={() => setActiveTab('STATISTIQUES')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'STATISTIQUES'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Bilan & Continuité des Cours</span>
        </button>
      </div>

      {/* CONTENU ONGLET 1: ABSENCES SIGNALÉES */}
      {activeTab === 'ABSENCES_SIGNALÉES' && (
        <div className="space-y-6">
          {/* Filtres */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher par enseignant, établissement, discipline, identifiant..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={selectedRegion}
                onChange={e => setSelectedRegion(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-medium focus:outline-none"
              >
                <option value="ALL">Toutes Régions</option>
                <option value="Maradi">Maradi</option>
                <option value="Niamey">Niamey</option>
                <option value="Agadez">Agadez</option>
                <option value="Tillabéri">Tillabéri</option>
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
                <option value="Histoire">Histoire-Géo</option>
              </select>

              <select
                value={selectedMotif}
                onChange={e => setSelectedMotif(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-medium focus:outline-none"
              >
                <option value="ALL">Tous Motifs</option>
                <option value="MALADIE">Maladie</option>
                <option value="MATERNITE">Maternité</option>
                <option value="STAGE_FORMATION">Stage de Formation</option>
                <option value="MISSION_OFFICIELLE">Mission Officielle</option>
              </select>
            </div>
          </div>

          {/* Grille des déclarations d'absence */}
          <div className="space-y-4">
            {filteredAbsences.map(abs => (
              <div
                key={abs.id}
                className={`bg-white rounded-2xl border p-5 shadow-sm transition space-y-4 ${
                  abs.statut === 'NON_COUVERT'
                    ? 'border-rose-200 hover:border-rose-400 bg-rose-50/20'
                    : 'border-slate-200 hover:border-blue-400'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {abs.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        abs.statut === 'NON_COUVERT'
                          ? 'bg-rose-100 text-rose-800 animate-pulse'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {abs.statut === 'NON_COUVERT' ? 'Poste Vacant Urgent' : 'Suppléant en Poste'}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        {abs.niveauEnseignement}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {abs.enseignantTitulaire} <span className="text-xs font-normal text-slate-500">({abs.matricule})</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Building className="w-3.5 h-3.5 text-blue-600" />
                        <b>{abs.etablissement}</b> ({abs.commune}, {abs.region})
                      </span>
                      <span>Discipline : <b className="text-slate-900">{abs.discipline}</b></span>
                      <span>Motif : <b className="text-amber-800">{abs.motifAbsence}</b></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right text-xs">
                      <div className="text-slate-500 font-medium">Impact hebdomadaire :</div>
                      <div className="font-black text-rose-700 text-sm">{abs.heuresHebdoAImpact} heures/semaine</div>
                      <div className="text-[11px] text-slate-400">{abs.dureeJours} jours d'absence</div>
                    </div>

                    {abs.statut === 'NON_COUVERT' ? (
                      <button
                        onClick={() => handleAffectationAutomatique(abs)}
                        className="px-4 py-2.5 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-amber-300" />
                        <span>Affecter Suppléant</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          showToast(`📄 Ordre de mission officiel de ${abs.remplacantNom} téléchargé avec cachet ministériel.`);
                        }}
                        className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Ordre de Mission</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Détails d'affectation si couvert */}
                {abs.statut === 'COUVERT' && abs.remplacantNom && (
                  <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-bold text-emerald-950">Suppléant en mission : </span>
                        <span className="text-emerald-900">{abs.remplacantNom}</span>
                        <span className="text-emerald-700 text-[11px] ml-2">
                          (Affecté le {abs.dateAffectation} • Distance domicile-école : {abs.distanceKmRemplacant} km)
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded-md">
                      Continuité 100% assurée
                    </span>
                  </div>
                )}

                {/* Classes affectées */}
                <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                  <span>Classes concernées :</span>
                  <div className="flex gap-1.5">
                    {abs.classesImpactees.map((cl, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                        {cl}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 2: POOL DES SUPPLÉANTS */}
      {activeTab === 'POOL_REMPLACANTS' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                <Users className="w-4 h-4 text-blue-600" />
                Pool de Réserve : Titulaires en Zone de Remplacement (TZR) & Suppléants Contractuels
              </div>
              <p className="text-xs text-blue-800 leading-relaxed max-w-2xl">
                Ces enseignants sont pré-affectés à des circonscriptions régionales. En cas d'alerte, l'algorithme calcule la distance géographique exacte et propose la mise en route immédiate.
              </p>
            </div>
            <div className="text-xs text-blue-900 font-semibold px-3 py-2 bg-blue-200/60 rounded-xl">
              Prise en charge indemnité de déplacement réglementaire (Décret MEN 2024)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {suppleants.map(sup => (
              <div
                key={sup.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-blue-400 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                      {sup.matricule}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {sup.prenom} {sup.nom}
                    </h3>
                    <p className="text-xs text-blue-700 font-semibold">{sup.disciplinePrincipale}</p>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    sup.disponible
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {sup.disponible ? 'Disponible' : 'En Mission'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Statut :</span>
                    <span className="font-bold text-slate-800">{sup.statutContrat.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Commune de base :</span>
                    <span className="font-bold text-slate-800">{sup.communeBase} ({sup.region})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Rayon max :</span>
                    <span className="font-bold text-slate-800">{sup.rayonMobiliteKm} km</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Satisfaction Chefs Étab. :</span>
                    <span className="font-bold text-emerald-700">{sup.tauxSatisfactionChefEtab}%</span>
                  </div>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <div className="text-[11px] font-bold text-slate-600">Niveaux d'enseignement autorisés :</div>
                  <div className="flex gap-1.5">
                    {sup.niveauxHabilites.map((nv, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-700">
                        {nv}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                    <span>{sup.telephone}</span>
                  </div>

                  <button
                    onClick={() => {
                      showToast(`📞 Contact direct établi avec ${sup.prenom} ${sup.nom}. Fiche de disponibilité envoyée sur WhatsApp.`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold transition cursor-pointer"
                  >
                    Contacter
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 3: MATRICE GÉOGRAPHIQUE */}
      {activeTab === 'SIMULATEUR_AFFECTATION' && (
        <div className="space-y-6">
          <div className="bg-emerald-800 dark:bg-slate-800 text-white rounded-2xl p-6 relative overflow-hidden border border-emerald-900 dark:border-slate-700">
            <div className="space-y-2 relative z-10">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/15 border border-white/25 text-white inline-block">
                Cartographie & Distance Routière
              </span>
              <h2 className="text-xl font-bold text-white">Matrice d'Affectation selon le Rayon Kilométrique</h2>
              <p className="text-emerald-100 dark:text-slate-300 text-xs max-w-2xl">
                La règle de priorité privilégie systématiquement l'enseignant le plus proche du site pour limiter le temps de trajet, réduire les coûts d'indemnités de déplacement et garantir une présence dans la classe sous 24 heures.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Simulation en Temps Réel : Proximités des Suppléants par rapport au Lycée Dan Baskoré (Maradi)
            </h3>

            <div className="space-y-3">
              {[
                { nom: 'Abdoulaye SOULEY (TZR Mathématiques)', distance: 4, temps: '10 min', priorite: 'PRIORITÉ 1 - Affectation Immédiate', color: 'emerald' },
                { nom: 'Ibrahim Dan Ladi TCHIROMA (Vacataire Math)', distance: 38, temps: '45 min', priorite: 'PRIORITÉ 2 - En Réserve', color: 'amber' },
                { nom: 'Kader AG ALASSANE (TZR Sciences Physiques)', distance: 540, temps: 'Hors zone (Agadez)', priorite: 'NON RETENU (Trop distant)', color: 'rose' }
              ].map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{item.nom}</div>
                    <div className="text-slate-500 mt-0.5">
                      Distance calculée : <b>{item.distance} km</b> ({item.temps})
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                    item.color === 'emerald'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.color === 'amber'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {item.priorite}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET 4: STATISTIQUES */}
      {activeTab === 'STATISTIQUES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Taux de Couverture des Remplacements par DREN
            </h3>
            <div className="space-y-3">
              {[
                { reg: 'Niamey', taux: 94, couvertes: '47 / 50' },
                { reg: 'Maradi', taux: 88, couvertes: '38 / 43' },
                { reg: 'Zinder', taux: 84, couvertes: '32 / 38' },
                { reg: 'Tahoua', taux: 79, couvertes: '27 / 34' },
                { reg: 'Tillabéri', taux: 75, couvertes: '24 / 32' },
                { reg: 'Agadez', taux: 82, couvertes: '18 / 22' },
                { reg: 'Diffa', taux: 72, couvertes: '13 / 18' },
                { reg: 'Dosso', taux: 86, couvertes: '25 / 29' }
              ].map((r, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{r.reg}</span>
                    <span className="font-bold text-slate-900">{r.taux}% ({r.couvertes})</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${r.taux}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Indicateurs de Performance DRH
            </h3>
            <div className="space-y-4 text-xs text-slate-600">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <div className="font-bold text-emerald-950 text-sm">Délai Moyen d'Affectation : 18 Heures</div>
                <p className="text-emerald-800">
                  Grâce à l'algorithme géolocalisé, 82% des cours sont réattribués avant la fin du deuxième jour d'absence imprévue du titulaire.
                </p>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                <div className="font-bold text-blue-950 text-sm">Économie Budgétaire sur les Indemnités</div>
                <p className="text-blue-800">
                  La priorité donnée aux remplaçants du même arrondissement a réduit les frais de déplacement inter-villes de 34% par rapport à l'année précédente.
                </p>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                <div className="font-bold text-amber-950 text-sm">96.4% d'Assiduité des Remplaçants</div>
                <p className="text-amber-800">
                  Les ordres de missions dématérialisés avec signature ministérielle et validation par l'Inspecteur d'Arrondissement garantissent la prise de poste effective.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
