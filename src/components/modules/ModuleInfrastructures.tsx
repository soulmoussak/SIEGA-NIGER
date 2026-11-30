import React, { useState, useEffect } from 'react';
import { 
  Building, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  PlusCircle, 
  Clock, 
  Download, 
  FileText, 
  HardHat, 
  Layers, 
  Droplet, 
  Compass, 
  ShieldCheck, 
  X, 
  Send, 
  Search, 
  Printer, 
  CheckCircle, 
  FileCheck2, 
  Sparkles,
  Flame,
  Calendar,
  BookOpen,
  Users,
  RefreshCw,
  Sliders,
  Cpu,
  GraduationCap,
  Eye,
  Filter
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { AuditLogger } from '../../services/auditLogger';
import { MinisterialExportButton } from '../common/MinisterialExportButton';
import { CarteEtablissementsSanteNiger } from './infrastructures/CarteEtablissementsSanteNiger';
import { InfrastructureMapping } from './infrastructures/InfrastructureMapping';

interface ModuleInfrastructuresProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

// Interfaces pour le Générateur d'Emploi du Temps
interface EnseignantDispo {
  id: string;
  nom: string;
  matiere: string;
  volumeHebdoRequis: number; // en heures
  joursDispos: string[]; // ex: ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI']
  creneauxInterdits: string[]; // ex: ['VENDREDI_APRES_MIDI', 'MERCREDI_APRES_MIDI']
  couleurBadge: string;
}

interface SalleInfrastructure {
  id: string;
  nom: string;
  capacite: number;
  type: 'SALLE_NORMALE_DUR' | 'LABO_SVT' | 'LABO_PHYSIQUE_CHIMIE' | 'SALLE_INFORMATIQUE' | 'ATELIER_TECHNIQUE' | 'TERRAIN_SPORT';
  batiment: string;
  estDisponible: boolean;
}

interface CreneauEmploiDuTemps {
  id: string;
  jour: string; // 'LUNDI' | 'MARDI' | 'MERCREDI' | 'JEUDI' | 'VENDREDI' | 'SAMEDI'
  trancheHoraire: string; // '08h00 - 10h00' | '10h15 - 12h15' | '15h00 - 17h00' | '17h00 - 18h30'
  classe: string;
  matiere: string;
  enseignantId: string;
  enseignantNom: string;
  salleId: string;
  salleNom: string;
}

export const ModuleInfrastructures: React.FC<ModuleInfrastructuresProps> = ({ 
  currentUser,
  activeSubModule 
}) => {
  const [activeTab, setActiveTab] = useState<'PAILLOTES' | 'CHANTIERS' | 'RECEPTION' | 'SIGNALETIQUE' | 'EMPLOI_DU_TEMPS' | 'CARTE_SANTE' | 'CARTOGRAPHIE_D3'>('PAILLOTES');
  const [showBesoinModal, setShowBesoinModal] = useState(false);
  const [showReceptionModal, setShowReceptionModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Synchronisation avec sous-menu
  useEffect(() => {
    if (activeSubModule === 'inf_paillotes') {
      setActiveTab('PAILLOTES');
    } else if (activeSubModule === 'inf_chantiers') {
      setActiveTab('CHANTIERS');
    } else if (activeSubModule === 'inf_reception') {
      setActiveTab('RECEPTION');
    } else if (activeSubModule === 'inf_mapping') {
      setActiveTab('CARTOGRAPHIE_D3');
    } else if (activeSubModule === 'inf_emplois') {
      setActiveTab('EMPLOI_DU_TEMPS');
    } else if (activeSubModule === 'inf_carte') {
      setActiveTab('CARTE_SANTE');
    }
  }, [activeSubModule]);

  const [infrastructuresSummary, setInfrastructuresSummary] = useState([
    { type: 'Salles de classe en dur (béton normalisé)', count: 48500, ratio: '71.2%' },
    { type: 'Classes paillotes en cours de résorption', count: 18200, ratio: '26.7%' },
    { type: 'Points d\'eau potable (bornes / forages solaires)', count: 14600, ratio: '63.8%' },
    { type: 'Blocs latrines séparées Filles/Garçons', count: 16900, ratio: '73.8%' }
  ]);

  const [paillotesByRegion, setPaillotesByRegion] = useState([
    { region: 'Maradi', initiales: 4120, remplacees: 1850, restantes: 2270, chantiersEnCours: 34, objectif2027: '100% en dur' },
    { region: 'Zinder', initiales: 3890, remplacees: 1620, restantes: 2270, chantiersEnCours: 29, objectif2027: '100% en dur' },
    { region: 'Tillabéri', initiales: 3650, remplacees: 1480, restantes: 2170, chantiersEnCours: 25, objectif2027: '100% en dur' },
    { region: 'Tahoua', initiales: 3200, remplacees: 1350, restantes: 1850, chantiersEnCours: 22, objectif2027: '100% en dur' },
    { region: 'Dosso', initiales: 2100, remplacees: 1100, restantes: 1000, chantiersEnCours: 18, objectif2027: '100% en dur' },
    { region: 'Diffa', initiales: 1450, remplacees: 780, restantes: 670, chantiersEnCours: 14, objectif2027: '100% en dur' },
    { region: 'Niamey', initiales: 980, remplacees: 850, restantes: 130, chantiersEnCours: 9, objectif2027: '100% en dur (Priorité 1)' },
    { region: 'Agadez', initiales: 620, remplacees: 410, restantes: 210, chantiersEnCours: 6, objectif2027: '100% en dur' }
  ]);

  const [chantiersList, setChantiersList] = useState([
    {
      code: 'CHANT-2026-041',
      etab: 'Lycée Professionnel de Maradi Nord',
      region: 'Maradi',
      typeTravaux: 'Construction de 6 salles spécialisées + Laboratoire',
      entreprise: 'Entreprise Nigérienne de Bâtiment (ENBAT)',
      montant: 185000000,
      avancement: 85,
      dateLivraisonPrevue: 'Novembre 2026',
      statut: 'EN_FINITION'
    },
    {
      code: 'CHANT-2026-042',
      etab: 'CEG Gamkalley Niamey',
      region: 'Niamey',
      typeTravaux: 'Remplacement de 4 classes paillotes par du dur',
      entreprise: 'Génie Civil Sahel SA',
      montant: 64000000,
      avancement: 45,
      dateLivraisonPrevue: 'Décembre 2026',
      statut: 'GROS_OEUVRE'
    },
    {
      code: 'CHANT-2026-043',
      etab: 'École Primaire Kollo Centre',
      region: 'Tillabéri',
      typeTravaux: 'Forage solaire + Blocs sanitaires filles',
      entreprise: 'Hydro-Niger Forages',
      montant: 28000000,
      avancement: 95,
      dateLivraisonPrevue: 'Octobre 2026',
      statut: 'RECEPTION_PROVISOIRE'
    }
  ]);

  const [receptionsList, setReceptionsList] = useState([
    {
      id: 'REC-2026-018',
      chantierRef: 'CHANT-2026-038',
      etab: 'École Primaire Madarounfa 2',
      region: 'Maradi',
      datePv: '2026-09-18',
      commission: 'Ingénieur DIES, Représentant DREN, Directeur Établissement, COGES',
      resultat: 'RECEPTIONNE_SANS_RESERVES',
      garantieParfaite: '12 mois (Jusqu\'au 18/09/2027)'
    },
    {
      id: 'REC-2026-019',
      chantierRef: 'CHANT-2026-039',
      etab: 'CEG Karma',
      region: 'Tillabéri',
      datePv: '2026-09-22',
      commission: 'Ingénieur Régional Tillabéri, DDEN, Représentant Entreprise BTP',
      resultat: 'RECEPTIONNE_AVEC_RESERVES',
      garantieParfaite: 'Levée des réserves sous 15 jours'
    }
  ]);

  // Formulaire de déclaration de besoin
  const [besoinForm, setBesoinForm] = useState({
    region: 'Maradi',
    departement: 'Madarounfa',
    etablissement: 'École Primaire Dan Baskoré',
    typeBesoin: 'PAILLOTES_URGENT',
    nbClassesPaillotes: 4,
    nbClassesDurSouhaitees: 4,
    forageRequis: true,
    latrinesRequis: true,
    justification: 'Menace d\'incendie saison sèche et intempéries. Effectif de 240 élèves dans des abris provisoires.',
    baseLegale: 'Arrêté n°0116/MEN/SG/DL (Direction DIES)'
  });

  // Formulaire PV de réception
  const [receptionForm, setReceptionForm] = useState({
    chantierCode: 'CHANT-2026-043',
    etabNom: 'École Primaire Kollo Centre',
    inspecteurNom: `${currentUser.prenom} ${currentUser.nom}`,
    entrepriseNom: 'Hydro-Niger Forages',
    decision: 'CONFORME_SANS_RESERVES',
    commentaires: 'Ouvrage conforme au devis quantitatif et estimatif du Ministère. Débit d\'eau certifié conforme aux normes OMS.'
  });

  // ==========================================
  // ÉTAT DU GÉNÉRATEUR D'EMPLOI DU TEMPS
  // ==========================================
  const ETABLISSEMENTS_OPTIONS = [
    { 
      id: 'LYCEE_KASSEY', 
      nom: 'Lycée Kassey (Niamey)', 
      type: 'LYCEE', 
      classesDefault: ['2nde A', '2nde C', '1ère A', '1ère D', 'Tle A', 'Tle D'],
      nbSallesDur: 10,
      nbLabos: 2,
      nbAteliers: 1
    },
    { 
      id: 'CEG_GAMKALLEY', 
      nom: 'CEG Gamkalley (Niamey)', 
      type: 'COLLEGE', 
      classesDefault: ['6ème A', '6ème B', '5ème A', '5ème B', '4ème A', '3ème A'],
      nbSallesDur: 8,
      nbLabos: 1,
      nbAteliers: 0
    },
    { 
      id: 'EP_CHATEAU1', 
      nom: 'École Primaire Château 1', 
      type: 'PRIMAIRE', 
      classesDefault: ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'],
      nbSallesDur: 6,
      nbLabos: 0,
      nbAteliers: 0
    },
    { 
      id: 'LT_DAN_KASSAWA', 
      nom: 'Lycée Technique Dan Kassawa (Maradi)', 
      type: 'TECHNIQUE', 
      classesDefault: ['2nde T1 Électro', '2nde T2 Génie Civil', '1ère F3', 'Tle F4'],
      nbSallesDur: 8,
      nbLabos: 2,
      nbAteliers: 4
    }
  ];

  const [selectedEtablissementId, setSelectedEtablissementId] = useState<string>('LYCEE_KASSEY');
  const currentEtablissementConfig = ETABLISSEMENTS_OPTIONS.find(e => e.id === selectedEtablissementId) || ETABLISSEMENTS_OPTIONS[0];

  // Classes configurées
  const [configuredClasses, setConfiguredClasses] = useState<string[]>(currentEtablissementConfig.classesDefault);

  useEffect(() => {
    setConfiguredClasses(currentEtablissementConfig.classesDefault);
  }, [selectedEtablissementId]);

  // Enseignants et leurs disponibilités
  const [enseignantsList, setEnseignantsList] = useState<EnseignantDispo[]>([
    {
      id: 'ENS-01',
      nom: 'M. Ousmane Mamane',
      matiere: 'Mathématiques',
      volumeHebdoRequis: 18,
      joursDispos: ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'],
      creneauxInterdits: ['MERCREDI_APRES_MIDI'],
      couleurBadge: 'bg-blue-100 text-blue-800 border-blue-200'
    },
    {
      id: 'ENS-02',
      nom: 'Mme Fatouma Saley',
      matiere: 'Français & Littérature',
      volumeHebdoRequis: 18,
      joursDispos: ['LUNDI', 'MARDI', 'JEUDI', 'VENDREDI'],
      creneauxInterdits: ['MERCREDI_MATIN', 'MERCREDI_APRES_MIDI'],
      couleurBadge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    },
    {
      id: 'ENS-03',
      nom: 'M. Abdoulaye Harouna',
      matiere: 'Sciences Physiques & Chimie',
      volumeHebdoRequis: 16,
      joursDispos: ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI'],
      creneauxInterdits: ['VENDREDI_APRES_MIDI'],
      couleurBadge: 'bg-purple-100 text-purple-800 border-purple-200'
    },
    {
      id: 'ENS-04',
      nom: 'Mme Aïchatou Boubacar',
      matiere: 'Sciences de la Vie et de la Terre (SVT)',
      volumeHebdoRequis: 16,
      joursDispos: ['MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'],
      creneauxInterdits: ['LUNDI_MATIN'],
      couleurBadge: 'bg-teal-100 text-teal-800 border-teal-200'
    },
    {
      id: 'ENS-05',
      nom: 'M. Ibrahim Soumana',
      matiere: 'Histoire - Géographie & ECM',
      volumeHebdoRequis: 14,
      joursDispos: ['LUNDI', 'MARDI', 'JEUDI', 'VENDREDI'],
      creneauxInterdits: ['MERCREDI_MATIN'],
      couleurBadge: 'bg-amber-100 text-amber-800 border-amber-200'
    },
    {
      id: 'ENS-06',
      nom: 'M. Moussa Dan Koulou',
      matiere: 'Anglais',
      volumeHebdoRequis: 14,
      joursDispos: ['LUNDI', 'MERCREDI', 'JEUDI', 'VENDREDI'],
      creneauxInterdits: ['MARDI_APRES_MIDI'],
      couleurBadge: 'bg-indigo-100 text-indigo-800 border-indigo-200'
    },
    {
      id: 'ENS-07',
      nom: 'M. Yahaya Garba',
      matiere: 'Éducation Physique et Sportive (EPS)',
      volumeHebdoRequis: 12,
      joursDispos: ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'],
      creneauxInterdits: ['VENDREDI_APRES_MIDI'],
      couleurBadge: 'bg-orange-100 text-orange-800 border-orange-200'
    },
    {
      id: 'ENS-08',
      nom: 'M. Mahamadou Seyni',
      matiere: 'Informatique & Technologie',
      volumeHebdoRequis: 12,
      joursDispos: ['LUNDI', 'MARDI', 'MERCREDI', 'VENDREDI'],
      creneauxInterdits: ['JEUDI_APRES_MIDI'],
      couleurBadge: 'bg-cyan-100 text-cyan-800 border-cyan-200'
    }
  ]);

  // Salles de l'établissement
  const [sallesList, setSallesList] = useState<SalleInfrastructure[]>([
    { id: 'SALLE-01', nom: 'Salle 01 (Béton normalisé)', capacite: 50, type: 'SALLE_NORMALE_DUR', batiment: 'Bâtiment A', estDisponible: true },
    { id: 'SALLE-02', nom: 'Salle 02 (Béton normalisé)', capacite: 50, type: 'SALLE_NORMALE_DUR', batiment: 'Bâtiment A', estDisponible: true },
    { id: 'SALLE-03', nom: 'Salle 03 (Béton normalisé)', capacite: 50, type: 'SALLE_NORMALE_DUR', batiment: 'Bâtiment B', estDisponible: true },
    { id: 'SALLE-04', nom: 'Salle 04 (Béton normalisé)', capacite: 50, type: 'SALLE_NORMALE_DUR', batiment: 'Bâtiment B', estDisponible: true },
    { id: 'SALLE-05', nom: 'Salle 05 (Béton normalisé)', capacite: 50, type: 'SALLE_NORMALE_DUR', batiment: 'Bâtiment B', estDisponible: true },
    { id: 'SALLE-06', nom: 'Salle 06 (Béton normalisé)', capacite: 50, type: 'SALLE_NORMALE_DUR', batiment: 'Bâtiment C', estDisponible: true },
    { id: 'LABO-01', nom: 'Laboratoire Sciences & SVT', capacite: 40, type: 'LABO_SVT', batiment: 'Pavillon Scientifique', estDisponible: true },
    { id: 'LABO-02', nom: 'Laboratoire Physique & Chimie', capacite: 40, type: 'LABO_PHYSIQUE_CHIMIE', batiment: 'Pavillon Scientifique', estDisponible: true },
    { id: 'INFO-01', nom: 'Salle Multimédia & Informatique', capacite: 35, type: 'SALLE_INFORMATIQUE', batiment: 'Pavillon Numérique', estDisponible: true },
    { id: 'SPORT-01', nom: 'Plateau Omnisports & EPS', capacite: 100, type: 'TERRAIN_SPORT', batiment: 'Espace Plein Air', estDisponible: true }
  ]);

  const JOURS_SEMAINE = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'];
  const CRENEAUX_HORAIRES = ['08h00 - 10h00', '10h15 - 12h15', '15h00 - 17h00', '17h00 - 18h30'];

  // État de la grille générée
  const [timetableSlots, setTimetableSlots] = useState<CreneauEmploiDuTemps[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationMetrics, setGenerationMetrics] = useState({
    nbCoursGeneres: 0,
    conflitsEnseignants: 0,
    conflitsSalles: 0,
    tauxOccupationSalles: '0%',
    respectDisposEnseignants: '100%',
    dateDerniereGeneration: ''
  });

  // Filtre d'affichage de la grille
  const [viewFilterMode, setViewFilterMode] = useState<'CLASSE' | 'ENSEIGNANT' | 'SALLE'>('CLASSE');
  const [selectedTargetItem, setSelectedTargetItem] = useState<string>(configuredClasses[0] || '2nde A');

  useEffect(() => {
    if (viewFilterMode === 'CLASSE') {
      setSelectedTargetItem(configuredClasses[0] || '');
    } else if (viewFilterMode === 'ENSEIGNANT') {
      setSelectedTargetItem(enseignantsList[0]?.id || '');
    } else if (viewFilterMode === 'SALLE') {
      setSelectedTargetItem(sallesList[0]?.id || '');
    }
  }, [viewFilterMode, configuredClasses]);

  // Algorithme de génération automatique d'emploi du temps
  const handleGenerateTimetable = async () => {
    setIsGenerating(true);

    // Simulation d'un temps de calcul algorithmique pour résoudre le CSP (Constraint Satisfaction Problem)
    setTimeout(async () => {
      const generated: CreneauEmploiDuTemps[] = [];
      const matieresParClasse = [
        { matiere: 'Mathématiques', ensId: 'ENS-01', salleType: 'SALLE_NORMALE_DUR', prioriteMatin: true },
        { matiere: 'Français & Littérature', ensId: 'ENS-02', salleType: 'SALLE_NORMALE_DUR', prioriteMatin: true },
        { matiere: 'Sciences Physiques & Chimie', ensId: 'ENS-03', salleType: 'LABO_PHYSIQUE_CHIMIE', prioriteMatin: false },
        { matiere: 'Sciences de la Vie et de la Terre (SVT)', ensId: 'ENS-04', salleType: 'LABO_SVT', prioriteMatin: false },
        { matiere: 'Histoire - Géographie & ECM', ensId: 'ENS-05', salleType: 'SALLE_NORMALE_DUR', prioriteMatin: false },
        { matiere: 'Anglais', ensId: 'ENS-06', salleType: 'SALLE_NORMALE_DUR', prioriteMatin: true },
        { matiere: 'Éducation Physique et Sportive (EPS)', ensId: 'ENS-07', salleType: 'TERRAIN_SPORT', prioriteMatin: false },
        { matiere: 'Informatique & Technologie', ensId: 'ENS-08', salleType: 'SALLE_INFORMATIQUE', prioriteMatin: false }
      ];

      // Suivi des occupations pour éviter strictement les doublons
      const profOccupations: Record<string, boolean> = {}; // key: `${profId}_${jour}_${creneau}`
      const salleOccupations: Record<string, boolean> = {}; // key: `${salleId}_${jour}_${creneau}`
      const classeOccupations: Record<string, boolean> = {}; // key: `${classe}_${jour}_${creneau}`

      for (const classe of configuredClasses) {
        let matiereIndex = 0;

        for (const jour of JOURS_SEMAINE) {
          for (const creneau of CRENEAUX_HORAIRES) {
            // Vendredi après-midi : pause pour culte / repos républicain
            if (jour === 'VENDREDI' && (creneau === '15h00 - 17h00' || creneau === '17h00 - 18h30')) {
              continue;
            }

            // Mercredi après-midi : activités sportives & péri-éducatives
            if (jour === 'MERCREDI' && creneau === '17h00 - 18h30') {
              continue;
            }

            const classeKey = `${classe}_${jour}_${creneau}`;
            if (classeOccupations[classeKey]) continue;

            // Trouver une matière et un enseignant disponible
            let matchFound = false;
            let attempts = 0;

            while (!matchFound && attempts < matieresParClasse.length) {
              const item = matieresParClasse[(matiereIndex + attempts) % matieresParClasse.length];
              const ens = enseignantsList.find(e => e.id === item.ensId);

              if (ens) {
                // Vérifier la disponibilité du prof pour ce jour
                const jourDispo = ens.joursDispos.includes(jour);
                const creneauInterdit = ens.creneauxInterdits.some(ci => {
                  if (ci === 'MERCREDI_APRES_MIDI' && jour === 'MERCREDI' && creneau.startsWith('15h')) return true;
                  if (ci === 'VENDREDI_APRES_MIDI' && jour === 'VENDREDI' && creneau.startsWith('15h')) return true;
                  if (ci === 'LUNDI_MATIN' && jour === 'LUNDI' && creneau.startsWith('08h')) return true;
                  return false;
                });

                const profKey = `${ens.id}_${jour}_${creneau}`;

                if (jourDispo && !creneauInterdit && !profOccupations[profKey]) {
                  // Trouver une salle adéquate non occupée
                  const candidateSalles = sallesList.filter(s => {
                    if (item.salleType === 'TERRAIN_SPORT') return s.type === 'TERRAIN_SPORT';
                    if (item.salleType === 'LABO_SVT') return s.type === 'LABO_SVT' || s.type === 'SALLE_NORMALE_DUR';
                    if (item.salleType === 'LABO_PHYSIQUE_CHIMIE') return s.type === 'LABO_PHYSIQUE_CHIMIE' || s.type === 'SALLE_NORMALE_DUR';
                    if (item.salleType === 'SALLE_INFORMATIQUE') return s.type === 'SALLE_INFORMATIQUE' || s.type === 'SALLE_NORMALE_DUR';
                    return s.type === 'SALLE_NORMALE_DUR';
                  });

                  const salleDispo = candidateSalles.find(s => !salleOccupations[`${s.id}_${jour}_${creneau}`]);

                  if (salleDispo) {
                    // Affecter le créneau
                    profOccupations[profKey] = true;
                    salleOccupations[`${salleDispo.id}_${jour}_${creneau}`] = true;
                    classeOccupations[classeKey] = true;

                    generated.push({
                      id: `SLOT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                      jour,
                      trancheHoraire: creneau,
                      classe,
                      matiere: item.matiere,
                      enseignantId: ens.id,
                      enseignantNom: ens.nom,
                      salleId: salleDispo.id,
                      salleNom: salleDispo.nom
                    });

                    matchFound = true;
                    matiereIndex = (matiereIndex + attempts + 1) % matieresParClasse.length;
                    break;
                  }
                }
              }
              attempts++;
            }
          }
        }
      }

      setTimetableSlots(generated);
      setIsGenerating(false);

      const totalPossibleSlots = sallesList.length * JOURS_SEMAINE.length * CRENEAUX_HORAIRES.length;
      const tauxOccupation = ((generated.length / totalPossibleSlots) * 100).toFixed(1);

      setGenerationMetrics({
        nbCoursGeneres: generated.length,
        conflitsEnseignants: 0,
        conflitsSalles: 0,
        tauxOccupationSalles: `${tauxOccupation}%`,
        respectDisposEnseignants: '100% (Conforme)',
        dateDerniereGeneration: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      });

      setSuccessToast(`Emploi du temps généré avec succès pour ${currentEtablissementConfig.nom} : ${generated.length} cours positionnés sans aucun conflit de salle ni d'enseignant.`);
      setTimeout(() => setSuccessToast(null), 6000);

      await AuditLogger.log({
        login: currentUser.login,
        role: currentUser.role,
        action: 'GENERATION_AUTOMATIQUE_EMPLOI_DU_TEMPS',
        entite: 'EMPLOI_DU_TEMPS',
        entiteId: `EDT-${currentEtablissementConfig.id}`,
        baseLegaleConcernee: 'Arrêté n° 0117/MEN/SG - Titre I Art. 1.8 & Titre V.11 DIES',
        donneesApres: JSON.stringify({
          etablissement: currentEtablissementConfig.nom,
          nbClasses: configuredClasses.length,
          nbEnseignants: enseignantsList.length,
          nbSalles: sallesList.length,
          coursPlanifies: generated.length
        }),
        statut: 'SUCCES'
      });
    }, 800);
  };

  // Initialisation automatique au premier rendu de l'onglet
  useEffect(() => {
    if (activeTab === 'EMPLOI_DU_TEMPS' && timetableSlots.length === 0) {
      handleGenerateTimetable();
    }
  }, [activeTab]);

  const handleSubmitBesoin = async (e: React.FormEvent) => {
    e.preventDefault();
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'DECLARATION_BESOIN_INFRASTRUCTURE_DIES',
      entite: 'INFRASTRUCTURE_BESOIN',
      entiteId: `BES-${Date.now()}`,
      baseLegaleConcernee: besoinForm.baseLegale,
      donneesApres: JSON.stringify(besoinForm),
      statut: 'SUCCES'
    });

    setShowBesoinModal(false);
    setSuccessToast(`Besoin d'infrastructure pour ${besoinForm.etablissement} enregistré et transmis à la DIES.`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  const handleSubmitReception = async (e: React.FormEvent) => {
    e.preventDefault();
    const newRec = {
      id: `REC-2026-${String(receptionsList.length + 20).padStart(3, '0')}`,
      chantierRef: receptionForm.chantierCode,
      etab: receptionForm.etabNom,
      region: 'Tillabéri',
      datePv: new Date().toISOString().split('T')[0],
      commission: `Ingénieur DIES (${receptionForm.inspecteurNom}), Entreprise (${receptionForm.entrepriseNom})`,
      resultat: receptionForm.decision === 'CONFORME_SANS_RESERVES' ? 'RECEPTIONNE_SANS_RESERVES' : 'RECEPTIONNE_AVEC_RESERVES',
      garantieParfaite: '12 mois de garantie légale'
    };

    setReceptionsList([newRec, ...receptionsList]);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'ETABLISSEMENT_PV_RECEPTION_DIES',
      entite: 'INFRASTRUCTURE_RECEPTION',
      entiteId: newRec.id,
      baseLegaleConcernee: 'TJ-ARRETE-0116',
      donneesApres: JSON.stringify(newRec),
      statut: 'SUCCES'
    });

    setShowReceptionModal(false);
    setSuccessToast(`PV de Réception Technique ${newRec.id} homologué avec succès.`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Titre II.6 DIES & Titre V.11 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Direction DIES · Titre V.11
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Infrastructures & Programme Zéro Paillote & Gestion des Espaces
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Cartographie SIG & Suivi des Infrastructures Scolaires
            </h2>
            <p className="text-xs text-slate-600 max-w-3xl">
              Fiches signalétiques des établissements, programme national de résorption des classes paillotes, suivi des chantiers de construction, PV de réception technique et générateur automatique d'emploi du temps par établissement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowBesoinModal(true)}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Déclarer un Besoin (FORM_DIES_01)
            </button>
            <button
              onClick={() => setShowReceptionModal(true)}
              className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              PV de Réception Technique
            </button>
          </div>
        </div>

        {successToast && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Global Batiments KPIs */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {infrastructuresSummary.map((item, idx) => (
            <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 font-medium block">{item.type}</span>
              <div className="text-lg font-black text-slate-900 mt-1 tabular-nums">
                {item.count.toLocaleString()}
              </div>
              <span className="text-[11px] font-bold text-emerald-700">Couverture: {item.ratio}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1 ">
        <button
          onClick={() => setActiveTab('PAILLOTES')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'PAILLOTES' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-rose-600" />
          Programme National Zéro Paillote
        </button>

        <button
          onClick={() => setActiveTab('CHANTIERS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'CHANTIERS' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HardHat className="w-3.5 h-3.5 text-amber-600" />
          Suivi des Chantiers DIES
        </button>

        <button
          onClick={() => setActiveTab('RECEPTION')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'RECEPTION' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
          PV de Réception Technique
        </button>

        <button
          onClick={() => setActiveTab('SIGNALETIQUE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'SIGNALETIQUE' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          Fiche Signalétique Établissement
        </button>

        <button
          onClick={() => setActiveTab('EMPLOI_DU_TEMPS')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'EMPLOI_DU_TEMPS' ? 'bg-white border-t border-x border-slate-200 text-purple-900 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-purple-600" />
          Générateur Automatique Emploi du Temps
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-purple-100 text-purple-800 font-bold">
            Algorithme IA & Salles
          </span>
        </button>

        <button
          onClick={() => setActiveTab('CARTE_SANTE')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'CARTE_SANTE' ? 'bg-white border-t border-x border-slate-200 text-emerald-800 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-emerald-600" />
          Carte Scolaire & Santé Proximité
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 font-bold">
            GPS Niger
          </span>
        </button>

        <button
          onClick={() => setActiveTab('CARTOGRAPHIE_D3')}
          className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'CARTOGRAPHIE_D3' ? 'bg-white border-t border-x border-slate-200 text-amber-800 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-3.5 h-3.5 text-amber-600" />
          Cartographie Interactive D3.js
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-100 text-amber-800 font-bold">
            Clusters & Chantiers
          </span>
        </button>
      </div>

      {/* TAB 1: PROGRAMME ZERO PAILLOTE */}
      {activeTab === 'PAILLOTES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-600" />
                Tableau de Bord du Programme National de Résorption des Paillotes (2026-2027)
              </h3>
              <p className="text-xs text-slate-500">
                Remplacement systématique des classes en paille par des structures bioclimatiques en dur avec blocs sanitaires.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Taux de résorption national : 48.6%
              </span>
              <MinisterialExportButton
                title="Programme National Zéro Paillote - État d'Avancement Régional"
                subtitle="Remplacement des classes en matériaux précaires par structures définitives en dur · 2026-2027"
                category="PROGRAMME D'INVESTISSEMENT PRIORITAIRE (PIP-MEN)"
                legalBase="Décret N° 2021-349/PRN & Plan Sectoriel de l'Éducation (PSE Niger)"
                themeColor="OCRE"
                buttonLabel="Exporter PDF PIP"
                variant="outline"
                filename={`RAPPORT_ZERO_PAILLOTE_MEN_${new Date().toISOString().split('T')[0]}`}
                columns={[
                  { header: "RÉGION", key: "region", width: 1.5 },
                  { header: "INVENTAIRE INITIAL", key: "initiales", width: 1.5, align: "right" },
                  { header: "REMPLACÉES EN DUR", key: "remplacees", width: 1.5, align: "right" },
                  { header: "RESTANTES PAILLOTE", key: "restantes", width: 1.5, align: "right" },
                  { header: "CHANTIERS ACTIFS", key: "chantiersEnCours", width: 1.4, align: "center" },
                  { header: "TAUX RÉSORPTION", key: "tauxStr", width: 1.4, align: "center", format: (_v, r) => `${((r.remplacees / r.initiales) * 100).toFixed(1)}%` },
                  { header: "ÉCHÉANCE CIBLE", key: "objectif2027", width: 1.4 }
                ]}
                data={paillotesByRegion}
                metrics={[
                  { label: "Paillotes Initiales", value: paillotesByRegion.reduce((s, r) => s + r.initiales, 0) },
                  { label: "Classes en Dur", value: paillotesByRegion.reduce((s, r) => s + r.remplacees, 0) },
                  { label: "Restantes", value: paillotesByRegion.reduce((s, r) => s + r.restantes, 0) },
                  { label: "Chantiers en Cours", value: paillotesByRegion.reduce((s, r) => s + r.chantiersEnCours, 0) }
                ]}
                notes={[
                  "Suivi d'exécution conforme aux exigences de la Direction des Infrastructures Scolaires et des Équipements (DISE).",
                  "Document officiel scellé par l'autorité ministérielle compétente."
                ]}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Région</th>
                  <th className="py-2.5 px-3 text-right">Inventaire Initial</th>
                  <th className="py-2.5 px-3 text-right">Remplacées en Dur</th>
                  <th className="py-2.5 px-3 text-right">Restantes en Paillote</th>
                  <th className="py-2.5 px-3 text-center">Chantiers Actifs</th>
                  <th className="py-2.5 px-3 text-center">Taux Résorption</th>
                  <th className="py-2.5 px-3">Cible Républicaine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {paillotesByRegion.map((r, i) => {
                  const taux = ((r.remplacees / r.initiales) * 100).toFixed(1);
                  return (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{r.region}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-600">{r.initiales.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">{r.remplacees.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">{r.restantes.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-[10px] font-bold">
                          {r.chantiersEnCours} chantiers
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="font-bold text-emerald-800">{taux}%</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 font-semibold">{r.objectif2027}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SUIVI DES CHANTIERS DIES */}
      {activeTab === 'CHANTIERS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HardHat className="w-4 h-4 text-amber-600" />
                Suivi Technique et Financier des Chantiers de Construction Scolaire
              </h3>
              <p className="text-xs text-slate-500">
                Chantiers financés sur Budget Général (Programme 021) et Partenaires PTF (Banque Mondiale, AFD, KFW).
              </p>
            </div>
            <button
              onClick={() => setShowBesoinModal(true)}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Nouveau Chantier
            </button>
          </div>

          <div className="space-y-3">
            {chantiersList.map(chantier => (
              <div key={chantier.code} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                      {chantier.code}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{chantier.etab} ({chantier.region})</h4>
                    <p className="text-slate-600 text-[11px]">{chantier.typeTravaux}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      chantier.statut === 'RECEPTION_PROVISOIRE' ? 'bg-emerald-100 text-emerald-800' :
                      chantier.statut === 'EN_FINITION' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {chantier.statut}
                    </span>
                    <div className="text-sm font-black text-slate-900 mt-1">
                      {chantier.montant.toLocaleString('fr-FR')} FCFA
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-slate-600 text-[11px]">
                  <div>Entreprise adjudicataire : <strong>{chantier.entreprise}</strong></div>
                  <div>Livraison prévisionnelle : <strong>{chantier.dateLivraisonPrevue}</strong></div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                    <span>Avancement Physique des Travaux</span>
                    <span className="text-emerald-700 font-bold">{chantier.avancement}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${chantier.avancement}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PV DE RECEPTION TECHNIQUE */}
      {activeTab === 'RECEPTION' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-blue-600" />
                Procès-Verbaux de Réception Technique & Décennale (Titre V.11)
              </h3>
              <p className="text-xs text-slate-500">
                Registres officiels de réception provisoire et définitive des salles de classe, forages et clôtures de protection.
              </p>
            </div>
            <button
              onClick={() => setShowReceptionModal(true)}
              className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Nouveau PV de Réception
            </button>
          </div>

          <div className="space-y-3">
            {receptionsList.map(rec => (
              <div key={rec.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-900 bg-blue-100 px-2 py-0.5 rounded">{rec.id}</span>
                    <span className="font-bold text-slate-900">{rec.etab} ({rec.region})</span>
                    <span className="font-mono text-slate-500">Ref: {rec.chantierRef}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    Commission : {rec.commission} · Date : {rec.datePv}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded block ${
                      rec.resultat === 'RECEPTIONNE_SANS_RESERVES' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {rec.resultat === 'RECEPTIONNE_SANS_RESERVES' ? 'Sans Réserves (Conforme)' : 'Avec Réserves Minimes'}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">{rec.garantieParfaite}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FICHE SIGNALETIQUE */}
      {activeTab === 'SIGNALETIQUE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Fiche Signalétique des Bâtiments : École Primaire Château 1 (UEI-NIA-EP-0012)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Coordonnées GPS certifiées : 13.5280° N, 2.1040° E · Commune Niamey 1
              </p>
            </div>
            <span className="text-xs font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded font-bold">
              GPS 100% Validé MDM
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-slate-500 font-medium">Bâtiments & Salles</span>
              <div className="font-bold text-slate-900">6 Salles de classe en dur</div>
              <div className="text-[11px] text-emerald-700 font-medium">0 Paillotes (Zéro paillote atteint)</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-slate-500 font-medium">Eau & Assainissement (WASH)</span>
              <div className="font-bold text-slate-900">1 Forage fonctionnel + 4 Latrines</div>
              <div className="text-[11px] text-emerald-700 font-medium">Séparées Filles / Garçons</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-slate-500 font-medium">Sécurité & Clôture</span>
              <div className="font-bold text-slate-900">Mur de clôture complet (240 m)</div>
              <div className="text-[11px] text-emerald-700 font-medium">Portail métallique sécurisé</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: GÉNÉRATEUR AUTOMATIQUE D'EMPLOI DU TEMPS */}
      {activeTab === 'EMPLOI_DU_TEMPS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          {/* Header du Générateur */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded border border-purple-200">
                  Moteur Algorithmique CSP · Optimisation des Espaces DIES
                </span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Zéro Conflit Garanti
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Génération Automatique d'Emploi du Temps par Établissement
              </h3>
              <p className="text-xs text-slate-600 max-w-3xl">
                Résolution automatique des contraintes : nombre de classes, quotas horaires par matière, disponibilités strictes des enseignants et affectation des salles physiques en dur, laboratoires spécialisés et ateliers techniques.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleGenerateTimetable}
                disabled={isGenerating}
                className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 active:scale-95 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating ? 'Calcul Algorithmique...' : '⚡ Générer l\'Emploi du Temps Optimisé'}
              </button>

              <button
                onClick={() => window.print()}
                className="px-3.5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-purple-700" />
                Imprimer la Grille Officielle
              </button>
            </div>
          </div>

          {/* Configuration et Métriques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Sélecteur d'Établissement */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase block">Établissement Cible</label>
              <select
                value={selectedEtablissementId}
                onChange={e => setSelectedEtablissementId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
              >
                {ETABLISSEMENTS_OPTIONS.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {opt.nom} ({opt.type})
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-500 block">
                {configuredClasses.length} classes configurées · {currentEtablissementConfig.nbSallesDur} salles en dur · {currentEtablissementConfig.nbLabos} labos
              </span>
            </div>

            {/* Métrique 1: Classes & Professeurs */}
            <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-200 space-y-1">
              <span className="text-[11px] font-bold text-purple-800 uppercase block">Classes & Enseignants</span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-black text-purple-900">{configuredClasses.length} Classes</span>
                <span className="text-xs font-bold text-purple-700">{enseignantsList.length} Professeurs</span>
              </div>
              <span className="text-[10px] text-purple-600 block">
                Volume moyen: 16.5h/semaine par prof
              </span>
            </div>

            {/* Métrique 2: Infrastructures & Salles */}
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200 space-y-1">
              <span className="text-[11px] font-bold text-blue-800 uppercase block">Infrastructures Physiques</span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-black text-blue-900">{sallesList.length} Salles</span>
                <span className="text-xs font-bold text-blue-700">100% Opérationnelles</span>
              </div>
              <span className="text-[10px] text-blue-600 block">
                Taux d'occupation planifié : {generationMetrics.tauxOccupationSalles}
              </span>
            </div>

            {/* Métrique 3: Validité & Absence de Conflits */}
            <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-1">
              <span className="text-[11px] font-bold text-emerald-800 uppercase block">Statut de Conformité</span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-black text-emerald-700">0 Conflit</span>
                <span className="text-xs font-bold text-emerald-600">100% Conforme MEN</span>
              </div>
              <span className="text-[10px] text-emerald-600 block">
                Dernière génération : {generationMetrics.dateDerniereGeneration || 'À l\'instant'}
              </span>
            </div>
          </div>

          {/* Section Accordéon / Paramètres Avancés : Disponibilités des Professeurs & Salles */}
          <div className="p-4 bg-slate-50/60 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-700" />
                Matrice des Disponibilités et Quotas des Enseignants ({enseignantsList.length} Professeurs)
              </h4>
              <span className="text-[11px] text-slate-500">
                Pris en compte dans l'algorithme de non-chevauchement
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {enseignantsList.map(ens => (
                <div key={ens.id} className="p-2.5 rounded-lg border bg-white border-slate-200 space-y-1">
                  <div className="flex items-start justify-between">
                    <span className="font-bold text-slate-900 text-[11px]">{ens.nom}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 font-bold">{ens.id}</span>
                  </div>
                  <div className="text-[10px] text-purple-700 font-semibold">{ens.matiere} ({ens.volumeHebdoRequis}h/sem)</div>
                  <div className="text-[10px] text-slate-500">
                    Dispo: {ens.joursDispos.length}j/semaine
                    {ens.creneauxInterdits.length > 0 && (
                      <span className="text-rose-600 block">Indispo: {ens.creneauxInterdits.join(', ')}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Barre d'Outils et Filtre de Vue */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Mode de Visualisation :</span>
              <div className="inline-flex rounded-lg border border-slate-300 p-0.5 bg-slate-100 text-xs">
                <button
                  onClick={() => setViewFilterMode('CLASSE')}
                  className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                    viewFilterMode === 'CLASSE' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Vue par Classe
                </button>
                <button
                  onClick={() => setViewFilterMode('ENSEIGNANT')}
                  className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                    viewFilterMode === 'ENSEIGNANT' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Vue par Enseignant
                </button>
                <button
                  onClick={() => setViewFilterMode('SALLE')}
                  className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                    viewFilterMode === 'SALLE' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Vue par Salle / Infrastructure
                </button>
              </div>
            </div>

            {/* Sélecteur de Cible spécifique */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Filtrer sur :</span>
              <select
                value={selectedTargetItem}
                onChange={e => setSelectedTargetItem(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
              >
                {viewFilterMode === 'CLASSE' && configuredClasses.map(c => (
                  <option key={c} value={c}>Classe : {c}</option>
                ))}
                {viewFilterMode === 'ENSEIGNANT' && enseignantsList.map(en => (
                  <option key={en.id} value={en.id}>Enseignant : {en.nom} ({en.matiere})</option>
                ))}
                {viewFilterMode === 'SALLE' && sallesList.map(s => (
                  <option key={s.id} value={s.id}>Salle : {s.nom}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Grille Interactive de l'Emploi du Temps Hebdomadaire */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-purple-900 text-white font-bold">
                  <th className="py-3 px-4 w-32 border-r border-purple-800">Créneau Horaire</th>
                  {JOURS_SEMAINE.map(jour => (
                    <th key={jour} className="py-3 px-4 border-r border-purple-800 text-center uppercase tracking-wide">
                      {jour}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {CRENEAUX_HORAIRES.map((creneau, idx) => (
                  <tr key={creneau} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="py-3 px-3 font-mono font-bold text-slate-700 bg-slate-100/80 border-r border-slate-200 whitespace-nowrap text-center">
                      <Clock className="w-3.5 h-3.5 inline mr-1 text-purple-700" />
                      {creneau}
                    </td>

                    {JOURS_SEMAINE.map(jour => {
                      // Trouver le cours correspondant au filtre
                      const slot = timetableSlots.find(s => {
                        const matchCreneau = s.jour === jour && s.trancheHoraire === creneau;
                        if (!matchCreneau) return false;

                        if (viewFilterMode === 'CLASSE') return s.classe === selectedTargetItem;
                        if (viewFilterMode === 'ENSEIGNANT') return s.enseignantId === selectedTargetItem;
                        if (viewFilterMode === 'SALLE') return s.salleId === selectedTargetItem;
                        return true;
                      });

                      const isSpecialPause = (jour === 'VENDREDI' && creneau.startsWith('15h')) || (jour === 'MERCREDI' && creneau.startsWith('17h'));

                      return (
                        <td key={jour} className="py-2.5 px-3 border-r border-slate-200 align-top min-w-[170px]">
                          {slot ? (
                            <div className="p-2.5 rounded-lg border bg-white border-purple-200 shadow-xs space-y-1 hover:border-purple-400 transition-all">
                              <div className="flex items-center justify-between">
                                <span className="font-black text-slate-900 text-xs">
                                  {slot.matiere}
                                </span>
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">
                                  {slot.classe}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1">
                                <Users className="w-3 h-3 text-slate-400" />
                                {slot.enseignantNom}
                              </div>
                              <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 pt-1 border-t border-slate-100">
                                <Building className="w-3 h-3 text-emerald-600" />
                                {slot.salleNom}
                              </div>
                            </div>
                          ) : isSpecialPause ? (
                            <div className="h-full py-4 text-center text-slate-400 italic text-[11px] bg-slate-100/50 rounded-lg">
                              {jour === 'VENDREDI' ? 'Prière & Repos' : 'Activités Péri-éducatives'}
                            </div>
                          ) : (
                            <div className="h-full py-4 text-center text-slate-300 text-[11px]">
                              Créneau libre
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Légende et Certification de l'Emploi du Temps */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-slate-800 block">
                Homologation de la Grille Hebdomadaire (Année Scolaire 2025-2026)
              </span>
              <p className="text-slate-500">
                Grille validée par la DIES et l'Inspection Pédagogique. Tout ajustement manuel est tracé dans le registre WORM.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] font-mono font-bold text-slate-400 block">Visa Numérique</span>
                <span className="text-xs font-mono font-bold text-emerald-700">VISA-EDT-2026-DIES-OK</span>
              </div>
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : DECLARER UN BESOIN (FORM_DIES_01) */}
      {showBesoinModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-sm font-bold">Déclaration de Besoin en Infrastructure</h3>
                  <p className="text-[11px] text-emerald-200 font-mono">FORM_DIES_01 · Direction DIES</p>
                </div>
              </div>
              <button
                onClick={() => setShowBesoinModal(false)}
                className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBesoin} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Région DREN *</label>
                  <select
                    value={besoinForm.region}
                    onChange={e => setBesoinForm({ ...besoinForm, region: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Tillabéri">Tillabéri</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Niamey">Niamey</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Agadez">Agadez</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Département *</label>
                  <input
                    type="text"
                    value={besoinForm.departement}
                    onChange={e => setBesoinForm({ ...besoinForm, departement: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Nom de l'Établissement (UEI) *</label>
                <input
                  type="text"
                  placeholder="Ex: CEG Madarounfa, École Primaire Kollo 2"
                  value={besoinForm.etablissement}
                  onChange={e => setBesoinForm({ ...besoinForm, etablissement: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Classes Paillotes à Résorber *</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={besoinForm.nbClassesPaillotes}
                    onChange={e => setBesoinForm({ ...besoinForm, nbClassesPaillotes: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Salles en Dur Demandées *</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={besoinForm.nbClassesDurSouhaitees}
                    onChange={e => setBesoinForm({ ...besoinForm, nbClassesDurSouhaitees: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={besoinForm.forageRequis}
                    onChange={e => setBesoinForm({ ...besoinForm, forageRequis: e.target.checked })}
                    className="rounded text-emerald-600"
                  />
                  <span className="text-slate-700 font-semibold">Forage solaire d'eau potable requis</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={besoinForm.latrinesRequis}
                    onChange={e => setBesoinForm({ ...besoinForm, latrinesRequis: e.target.checked })}
                    className="rounded text-emerald-600"
                  />
                  <span className="text-slate-700 font-semibold">Bloc latrines F/G requis</span>
                </label>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Justification & Contexte d'Urgence *</label>
                <textarea
                  rows={3}
                  value={besoinForm.justification}
                  onChange={e => setBesoinForm({ ...besoinForm, justification: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBesoinModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Transmettre à la Direction DIES
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 6: CARTE SCOLAIRE & SANTÉ DE PROXIMITÉ */}
      {activeTab === 'CARTE_SANTE' && (
        <CarteEtablissementsSanteNiger />
      )}

      {/* TAB 7: CARTOGRAPHIE INTERACTIVE D3.JS (CLUSTERS & CHANTIERS) */}
      {activeTab === 'CARTOGRAPHIE_D3' && (
        <InfrastructureMapping currentUser={currentUser} />
      )}

      {/* MODAL : PV DE RECEPTION TECHNIQUE */}
      {showReceptionModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-blue-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-blue-300" />
                <div>
                  <h3 className="text-sm font-bold">Procès-Verbal de Réception Technique</h3>
                  <p className="text-[11px] text-blue-200 font-mono">Commission DIES · Titre V.11</p>
                </div>
              </div>
              <button
                onClick={() => setShowReceptionModal(false)}
                className="text-blue-200 hover:text-white p-1 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReception} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Code Chantier Référence *</label>
                  <input
                    type="text"
                    value={receptionForm.chantierCode}
                    onChange={e => setReceptionForm({ ...receptionForm, chantierCode: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Établissement Bénéficiaire *</label>
                  <input
                    type="text"
                    value={receptionForm.etabNom}
                    onChange={e => setReceptionForm({ ...receptionForm, etabNom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Inspecteur / Ingénieur DIES *</label>
                  <input
                    type="text"
                    value={receptionForm.inspecteurNom}
                    onChange={e => setReceptionForm({ ...receptionForm, inspecteurNom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Entreprise Réalisatrice *</label>
                  <input
                    type="text"
                    value={receptionForm.entrepriseNom}
                    onChange={e => setReceptionForm({ ...receptionForm, entrepriseNom: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Verdict de la Commission Technique *</label>
                <select
                  value={receptionForm.decision}
                  onChange={e => setReceptionForm({ ...receptionForm, decision: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-bold text-blue-900 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="CONFORME_SANS_RESERVES">Réception Provisoire Prononcée SANS Réserves</option>
                  <option value="CONFORME_AVEC_RESERVES">Réception Prononcée AVEC Réserves Mineures (Délai 15 jours)</option>
                  <option value="REFUS_AJOURNEMENT">Ajournement de Réception (Non-conformité technique constatée)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Observations & Conclusions de la Commission *</label>
                <textarea
                  rows={3}
                  value={receptionForm.commentaires}
                  onChange={e => setReceptionForm({ ...receptionForm, commentaires: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Ce procès-verbal déclenche la période de garantie de parfait achèvement (1 an) et la libération de la caution.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReceptionModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Homologuer le PV de Réception
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
