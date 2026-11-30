// Module Plan de Continuité Pédagogique (SIGEA Niger - Direction Générale des Enseignements / Cellule de Crise)
// Basculement instantané des emplois du temps en mode distanciel ou hybride en cas de fermeture d'établissement
// Calendrier de déploiement des ressources éducatives numériques (Radio ORTN, SMS COGES, Kolibri, Fascicules)

import React, { useState, useMemo } from 'react';
import {
  Radio,
  Wifi,
  WifiOff,
  Laptop,
  BookOpen,
  Calendar,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shuffle,
  Send,
  Smartphone,
  Download,
  Search,
  Filter,
  PlusCircle,
  Printer,
  X,
  Layers,
  Activity,
  FileText,
  Sparkles,
  ShieldCheck,
  Eye,
  Users,
  Building2,
  MapPin,
  RotateCcw,
  Volume2,
  PlayCircle,
  FileCheck,
  Zap,
  Info,
  Tv,
  ExternalLink,
  MessageSquare,
  RefreshCw
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';

export type ModeContinuite = 'PRESENTIEL_NOMINAL' | 'DISTANCIEL_100' | 'HYBRIDE_50_50';

export type CanalDiffusionContinuite =
  | 'RADIO_SCOLAIRE_ORTN'
  | 'TELE_SAHEL_EDUC'
  | 'SMS_VOCAL_COGES'
  | 'KOLIBRI_HORS_LIGNE'
  | 'CLASSE_VIRTUELLE_LEGER'
  | 'FASCICULE_IMPRIME';

export type MotifFermeture =
  | 'INONDATION_FLEUVE'
  | 'INSECURITE_ZONE'
  | 'CANICULE_EXTREME_HARMATTAN'
  | 'EPIDEMIE_SANITAIRE'
  | 'TRAVAUX_URGENCE';

export interface CreneauContinuite {
  id: string;
  jour: 'LUNDI' | 'MARDI' | 'MERCREDI' | 'JEUDI' | 'VENDREDI' | 'SAMEDI';
  trancheHoraire: string; // Ex: '08h00 - 10h00'
  matiere: string;
  enseignantNom: string;
  classe: string;
  salleInitiale: string;
  // Attributs basculés
  modeActif: 'PRESENTIEL' | 'DISTANCIEL_RADIO' | 'DISTANCIEL_VISIO' | 'DISTANCIEL_KOLIBRI' | 'DEVOIR_SMS';
  canalDiffusion: CanalDiffusionContinuite;
  frequenceOuLien: string; // Ex: 'FM 93.5 MHz (ORTN)' ou 'Canal Télé-Sahel' ou 'Code SMS #104'
  ressourceAssocieeTitre?: string;
  statutTransmission: 'TRANSMIS' | 'EN_ATTENTE' | 'CONFIRME_PAR_COGES';
}

export interface EtablissementFerme {
  id: string;
  nom: string;
  region: string;
  departement: string;
  motifFermeture: MotifFermeture;
  dateFermeture: string;
  dateReouverturePrevue: string;
  effectifEleves: number;
  nombreEnseignants: number;
  modeContinuiteActif: ModeContinuite;
  statutPlan: 'ACTIF' | 'EN_PREPARATION' | 'CLOTURE';
  tauxCouvertureEleves: number; // en %
  responsableContinuite: string;
}

export interface JalonRessourceNumerique {
  id: string;
  semaineJalon: string; // Ex: 'Semaine 1 (J+1 à J+7)'
  dateDebut: string;
  dateFin: string;
  titreAction: string;
  description: string;
  canalPrioritaire: CanalDiffusionContinuite;
  publicCible: string; // Ex: 'Classes d'examen CM2, 3ème, Tle'
  statut: 'DEPLOYE' | 'EN_COURS' | 'PLANIFIE';
  volumeRessources: number; // Ex: 18 livrets ou 24 podcasts
}

export interface RessourceEducative {
  id: string;
  titre: string;
  niveau: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
  classeCible: string; // Ex: 'CM2' ou '3ème' ou 'Terminale D'
  discipline: string;
  format: 'PDF_LIVRET_BASSE_RES' | 'PODCAST_RADIO_MP3' | 'CAPSULE_VIDEO_MP4' | 'MODULE_KOLIBRI_ZIP';
  tailleMo: number;
  dureeMinutes?: number;
  canalRecommande: CanalDiffusionContinuite;
  langue: 'FRANCAIS' | 'HAOUSSA' | 'ZARMA' | 'BILINGUE';
  descriptionPeda: string;
}

interface ModulePlanContinuitePedagogiqueProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: any, subModuleId?: string) => void;
}

export const ModulePlanContinuitePedagogique: React.FC<ModulePlanContinuitePedagogiqueProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglet actif
  const [activeTab, setActiveTab] = useState<
    'BASCULEMENT_EMPLOIS' | 'ETABLISSEMENTS_FERMES' | 'CALENDRIER_RESSOURCES' | 'CANAUX_DIFFUSION' | 'ARRETES_DECISIONS' | 'RECAP_REGIONAL_ALERTES'
  >('BASCULEMENT_EMPLOIS');

  // Synchronisation avec sous-menus latéraux
  React.useEffect(() => {
    if (activeSubModule === 'cont_basculement') setActiveTab('BASCULEMENT_EMPLOIS');
    else if (activeSubModule === 'cont_etablissements') setActiveTab('ETABLISSEMENTS_FERMES');
    else if (activeSubModule === 'cont_calendrier_num') setActiveTab('CALENDRIER_RESSOURCES');
    else if (activeSubModule === 'cont_canaux') setActiveTab('CANAUX_DIFFUSION');
    else if (activeSubModule === 'cont_arretes') setActiveTab('ARRETES_DECISIONS');
    else if (activeSubModule === 'cont_recap') setActiveTab('RECAP_REGIONAL_ALERTES');
  }, [activeSubModule]);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Liste des établissements fermés / sous plan de continuité
  const [etablissements, setEtablissements] = useState<EtablissementFerme[]>([
    {
      id: 'ETAB-TIL-01',
      nom: 'CES Abala (Région de Tillabéri)',
      region: 'Tillabéri',
      departement: 'Abala',
      motifFermeture: 'INSECURITE_ZONE',
      dateFermeture: '2026-09-15',
      dateReouverturePrevue: '2026-11-15',
      effectifEleves: 1850,
      nombreEnseignants: 34,
      modeContinuiteActif: 'DISTANCIEL_100',
      statutPlan: 'ACTIF',
      tauxCouvertureEleves: 88,
      responsableContinuite: 'M. Amadou Bello (Principal & Cellule Crise DREN)'
    },
    {
      id: 'ETAB-NMY-04',
      nom: 'Collège CEG Gamkalley (Niamey Rive Droite)',
      region: 'Niamey',
      departement: 'Arrondissement 4',
      motifFermeture: 'INONDATION_FLEUVE',
      dateFermeture: '2026-09-20',
      dateReouverturePrevue: '2026-10-30',
      effectifEleves: 1240,
      nombreEnseignants: 26,
      modeContinuiteActif: 'HYBRIDE_50_50',
      statutPlan: 'ACTIF',
      tauxCouvertureEleves: 94,
      responsableContinuite: 'Mme Fatouma Seydou (Directrice des Études)'
    },
    {
      id: 'ETAB-DIF-02',
      nom: 'Lycée de Bosso (Bassin du Lac Tchad)',
      region: 'Diffa',
      departement: 'Bosso',
      motifFermeture: 'INSECURITE_ZONE',
      dateFermeture: '2026-09-10',
      dateReouverturePrevue: '2026-12-01',
      effectifEleves: 920,
      nombreEnseignants: 22,
      modeContinuiteActif: 'DISTANCIEL_100',
      statutPlan: 'ACTIF',
      tauxCouvertureEleves: 76,
      responsableContinuite: 'M. Mahamadou Lawan (Proviseur Délégué)'
    },
    {
      id: 'ETAB-AGZ-03',
      nom: 'CEG d’Iférouane (Nord Aïr)',
      region: 'Agadez',
      departement: 'Arlit',
      motifFermeture: 'CANICULE_EXTREME_HARMATTAN',
      dateFermeture: '2026-10-01',
      dateReouverturePrevue: '2026-10-25',
      effectifEleves: 540,
      nombreEnseignants: 14,
      modeContinuiteActif: 'HYBRIDE_50_50',
      statutPlan: 'ACTIF',
      tauxCouvertureEleves: 91,
      responsableContinuite: 'M. Ibrahim Ousmane (Inspecteur Pédagogique ICEP)'
    }
  ]);

  // Établissement sélectionné pour la bascule de l'emploi du temps
  const [selectedEtabId, setSelectedEtabId] = useState<string>('ETAB-TIL-01');
  const [selectedClasse, setSelectedClasse] = useState<string>('3ème A (Classe d\'Examen BEPC)');

  const currentEtab = useMemo(() => {
    return etablissements.find(e => e.id === selectedEtabId) || etablissements[0];
  }, [etablissements, selectedEtabId]);

  // Emploi du temps de la classe sélectionnée
  const [creneaux, setCreneaux] = useState<CreneauContinuite[]>([
    {
      id: 'CR-LUN-1',
      jour: 'LUNDI',
      trancheHoraire: '08h00 - 10h00',
      matiere: 'Mathématiques (Algèbre & Géométrie)',
      enseignantNom: 'M. Moussa Salifou',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DISTANCIEL_RADIO',
      canalDiffusion: 'RADIO_SCOLAIRE_ORTN',
      frequenceOuLien: 'ORTN FM 93.5 MHz · Tranche Éducative Matinale',
      ressourceAssocieeTitre: 'Fiche d\'exercices d\'équations du 1er degré N°3',
      statutTransmission: 'CONFIRME_PAR_COGES'
    },
    {
      id: 'CR-LUN-2',
      jour: 'LUNDI',
      trancheHoraire: '10h15 - 12h15',
      matiere: 'Français (Étude de Texte & Grammaire)',
      enseignantNom: 'Mme Aïchatou Harouna',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DISTANCIEL_VISIO',
      canalDiffusion: 'CLASSE_VIRTUELLE_LEGER',
      frequenceOuLien: 'Salon WebRTC SIGEA Niger / Collège Abala',
      ressourceAssocieeTitre: 'Fascicule "Les Misérables" - Extraits annotés BEPC',
      statutTransmission: 'TRANSMIS'
    },
    {
      id: 'CR-LUN-3',
      jour: 'LUNDI',
      trancheHoraire: '15h00 - 17h00',
      matiere: 'Histoire-Géographie du Niger',
      enseignantNom: 'M. Ali Dan Baba',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DISTANCIEL_KOLIBRI',
      canalDiffusion: 'KOLIBRI_HORS_LIGNE',
      frequenceOuLien: 'Serveur Local Kolibri CDI Filingué / Clés USB',
      ressourceAssocieeTitre: 'Module Interactif Cartographie des Régions du Niger',
      statutTransmission: 'CONFIRME_PAR_COGES'
    },
    {
      id: 'CR-MAR-1',
      jour: 'MARDI',
      trancheHoraire: '08h00 - 10h00',
      matiere: 'Sciences de la Vie et de la Terre (SVT)',
      enseignantNom: 'M. Boubacar Oumarou',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Laboratoire SVT',
      modeActif: 'DISTANCIEL_RADIO',
      canalDiffusion: 'RADIO_SCOLAIRE_ORTN',
      frequenceOuLien: 'ORTN FM 93.5 MHz · Cours Radiophonique N°12',
      ressourceAssocieeTitre: 'Planche anatomique respiratoire en livret imprimé',
      statutTransmission: 'TRANSMIS'
    },
    {
      id: 'CR-MAR-2',
      jour: 'MARDI',
      trancheHoraire: '10h15 - 12h15',
      matiere: 'Physique - Chimie',
      enseignantNom: 'M. Idrissa Garba',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Laboratoire Physique',
      modeActif: 'DEVOIR_SMS',
      canalDiffusion: 'SMS_VOCAL_COGES',
      frequenceOuLien: 'Plateforme Passerelle SMS COGES #882',
      ressourceAssocieeTitre: 'QCM de 10 questions sur les forces et masses',
      statutTransmission: 'CONFIRME_PAR_COGES'
    },
    {
      id: 'CR-MER-1',
      jour: 'MERCREDI',
      trancheHoraire: '08h00 - 10h00',
      matiere: 'Anglais (Compréhension & Vocabulaire)',
      enseignantNom: 'Mme Mariama Djibo',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DISTANCIEL_RADIO',
      canalDiffusion: 'RADIO_SCOLAIRE_ORTN',
      frequenceOuLien: 'Radio Communautaire FM 98.2 MHz Abala',
      ressourceAssocieeTitre: 'Dialogue audio MP3 "At the Market" + Exercices',
      statutTransmission: 'CONFIRME_PAR_COGES'
    },
    {
      id: 'CR-JEU-1',
      jour: 'JEUDI',
      trancheHoraire: '08h00 - 10h00',
      matiere: 'Mathématiques (Géométrie & Théorème de Thalès)',
      enseignantNom: 'M. Moussa Salifou',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DISTANCIEL_RADIO',
      canalDiffusion: 'RADIO_SCOLAIRE_ORTN',
      frequenceOuLien: 'ORTN FM 93.5 MHz · Séance d\'entraînement direct',
      ressourceAssocieeTitre: 'Démonstrations géométriques pas à pas',
      statutTransmission: 'CONFIRME_PAR_COGES'
    },
    {
      id: 'CR-JEU-2',
      jour: 'JEUDI',
      trancheHoraire: '10h15 - 12h15',
      matiere: 'Français (Dictée & Rédaction BEPC)',
      enseignantNom: 'Mme Aïchatou Harouna',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DEVOIR_SMS',
      canalDiffusion: 'SMS_VOCAL_COGES',
      frequenceOuLien: 'Dictée audio vocale diffusée via boîte vocale COGES',
      ressourceAssocieeTitre: 'Texte officiel d\'annale BEPC 2024',
      statutTransmission: 'TRANSMIS'
    },
    {
      id: 'CR-VEN-1',
      jour: 'VENDREDI',
      trancheHoraire: '08h00 - 10h30',
      matiere: 'Éducation Civique & Morale / Langues Nationales',
      enseignantNom: 'M. Abdoulaye Maïga',
      classe: '3ème A (Classe d\'Examen BEPC)',
      salleInitiale: 'Salle 04 (Bâtiment A)',
      modeActif: 'DISTANCIEL_RADIO',
      canalDiffusion: 'RADIO_SCOLAIRE_ORTN',
      frequenceOuLien: 'ORTN Chaîne Nationale · Module Vivre Ensemble',
      ressourceAssocieeTitre: 'Recueil des droits civiques et concorde républicaine',
      statutTransmission: 'CONFIRME_PAR_COGES'
    }
  ]);

  // Modal d'ajustement d'un créneau
  const [editingCreneau, setEditingCreneau] = useState<CreneauContinuite | null>(null);

  // Calendrier chronologique de déploiement des ressources numériques
  const [jalonsNumeriques, setJalonsNumeriques] = useState<JalonRessourceNumerique[]>([
    {
      id: 'JAL-S1',
      semaineJalon: 'Semaine 1 (J+1 à J+7) · Déclenchement & Diagnostic',
      dateDebut: '2026-10-01',
      dateFin: '2026-10-07',
      titreAction: 'Distribution des Livrets d’Auto-Apprentissage & Clés Kolibri',
      description: 'Acheminement par les inspecteurs ICEP et les relais COGES de 5 000 livrets d’exercices imprimés et chargement des serveurs locaux hors-ligne Kolibri dans les mairies et centres d’accueil.',
      canalPrioritaire: 'FASCICULE_IMPRIME',
      publicCible: 'Élèves du Primaire (CI-CM2) & Collège',
      statut: 'DEPLOYE',
      volumeRessources: 32
    },
    {
      id: 'JAL-S2',
      semaineJalon: 'Semaine 2 (J+8 à J+14) · Lancement Radio ORTN',
      dateDebut: '2026-10-08',
      dateFin: '2026-10-14',
      titreAction: 'Grille d’Antenne Pédagogique Spéciale Classes d’Examen',
      description: 'Démarrage de la diffusion quotidienne des cours radiophoniques sur les ondes de l’ORTN et de 12 radios communautaires partenaires (Français, Maths, SVT) de 08h00 à 11h30.',
      canalPrioritaire: 'RADIO_SCOLAIRE_ORTN',
      publicCible: 'Classes d’examen CM2, 3ème & Terminale',
      statut: 'DEPLOYE',
      volumeRessources: 48
    },
    {
      id: 'JAL-S3',
      semaineJalon: 'Semaine 3 (J+15 à J+21) · Évaluations Asynchrones',
      dateDebut: '2026-10-15',
      dateFin: '2026-10-21',
      titreAction: 'Passerelle d’Évaluation par SMS & Permanence Téléphonique CAPED',
      description: 'Envoi hebdomadaire de tests courts par SMS aux parents d’élèves avec réponse gratuite. Permanence d’écoute téléphonique animée par les maîtres formateurs pour lever les blocages didactiques.',
      canalPrioritaire: 'SMS_VOCAL_COGES',
      publicCible: 'Tous niveaux d’enseignement',
      statut: 'EN_COURS',
      volumeRessources: 65
    },
    {
      id: 'JAL-S4',
      semaineJalon: 'Semaine 4+ (J+22 à J+30) · Consolidation & Rattrapage',
      dateDebut: '2026-10-22',
      dateFin: '2026-10-31',
      titreAction: 'Bilan d’Apprentissage, Synchronisation SIGEA & Réintégration',
      description: 'Centralisation des notes et fiches de suivi d’assiduité transmises par les chefs d’établissement, évaluation de rentabilité didactique et préparation du retour en classe ou reconduction.',
      canalPrioritaire: 'KOLIBRI_HORS_LIGNE',
      publicCible: 'Ensemble des 4 550 élèves bénéficiaires',
      statut: 'PLANIFIE',
      volumeRessources: 20
    }
  ]);

  // Catalogue des ressources numériques téléchargeables
  const [ressources] = useState<RessourceEducative[]>([
    {
      id: 'RES-01',
      titre: 'Pack Complet Mathématiques 3ème - Préparation BEPC en Autonomie',
      niveau: 'COLLEGE',
      classeCible: '3ème',
      discipline: 'Mathématiques',
      format: 'PDF_LIVRET_BASSE_RES',
      tailleMo: 4.2,
      canalRecommande: 'FASCICULE_IMPRIME',
      langue: 'FRANCAIS',
      descriptionPeda: '80 pages condensées avec cours résumé, 150 exercices gradués et corrigés détaillés conformes au programme officiel du Niger.'
    },
    {
      id: 'RES-02',
      titre: 'Cours Audio Radiophonique : Didactique de l’Expression Écrite BEPC',
      niveau: 'COLLEGE',
      classeCible: '3ème',
      discipline: 'Français',
      format: 'PODCAST_RADIO_MP3',
      tailleMo: 12.5,
      dureeMinutes: 35,
      canalRecommande: 'RADIO_SCOLAIRE_ORTN',
      langue: 'FRANCAIS',
      descriptionPeda: 'Émission conçue par l’Inspection Pédagogique Nationale expliquant la structure du sujet de rédaction et les connecteurs logiques.'
    },
    {
      id: 'RES-03',
      titre: 'Banque d’Expériences Numériques Hors-Ligne SVT & Physique-Chimie',
      niveau: 'COLLEGE',
      classeCible: '4ème & 3ème',
      discipline: 'Sciences Expérimentales',
      format: 'MODULE_KOLIBRI_ZIP',
      tailleMo: 45.0,
      canalRecommande: 'KOLIBRI_HORS_LIGNE',
      langue: 'FRANCAIS',
      descriptionPeda: 'Simulations interactives HTML5 intégrables dans les boîtiers Kolibri pour explorer le circuit électrique et les cycles de reproduction.'
    },
    {
      id: 'RES-04',
      titre: 'Livret d’Apprentissage Fondamental de la Lecture & Calcul CM2 (Examen CFEPD)',
      niveau: 'PRIMAIRE',
      classeCible: 'CM2',
      discipline: 'Lecture & Opérations',
      format: 'PDF_LIVRET_BASSE_RES',
      tailleMo: 3.8,
      canalRecommande: 'FASCICULE_IMPRIME',
      langue: 'BILINGUE',
      descriptionPeda: 'Fascicule officiel illustré en français et langues nationales d’appui pour sécuriser la réussite au certificat d’études primaires.'
    },
    {
      id: 'RES-05',
      titre: 'Capsule Télé-Sahel : Notions Clés de Philosophie Terminale A & D',
      niveau: 'LYCEE',
      classeCible: 'Terminale',
      discipline: 'Philosophie',
      format: 'CAPSULE_VIDEO_MP4',
      tailleMo: 28.0,
      dureeMinutes: 25,
      canalRecommande: 'TELE_SAHEL_EDUC',
      langue: 'FRANCAIS',
      descriptionPeda: 'Enregistrement de haute clarté sur les concepts de Conscience, Travail et Liberté par les professeurs du Lycée Kassey de Niamey.'
    }
  ]);

  // Filtres du catalogue de ressources
  const [filterNiveau, setFilterNiveau] = useState<string>('TOUS');
  const [filterDiscipline, setFilterDiscipline] = useState<string>('TOUS');

  const filteredRessources = useMemo(() => {
    return ressources.filter(r => {
      if (filterNiveau !== 'TOUS' && r.niveau !== filterNiveau) return false;
      if (filterDiscipline !== 'TOUS' && r.discipline !== filterDiscipline) return false;
      return true;
    });
  }, [ressources, filterNiveau, filterDiscipline]);

  // Fonction de bascule instantanée du mode de continuité
  const handleBasculerMode = (nouveauMode: ModeContinuite) => {
    // Mise à jour de l'établissement
    const updatedEtabs = etablissements.map(e => {
      if (e.id === currentEtab.id) {
        return {
          ...e,
          modeContinuiteActif: nouveauMode,
          tauxCouvertureEleves: nouveauMode === 'DISTANCIEL_100' ? 88 : nouveauMode === 'HYBRIDE_50_50' ? 95 : 100
        };
      }
      return e;
    });
    setEtablissements(updatedEtabs);

    // Transformation instantanée des créneaux
    if (nouveauMode === 'DISTANCIEL_100') {
      const converted = creneaux.map((c, idx) => ({
        ...c,
        modeActif: idx % 3 === 0 ? ('DISTANCIEL_RADIO' as const) : idx % 3 === 1 ? ('DISTANCIEL_VISIO' as const) : ('DEVOIR_SMS' as const),
        canalDiffusion: idx % 3 === 0 ? ('RADIO_SCOLAIRE_ORTN' as const) : idx % 3 === 1 ? ('CLASSE_VIRTUELLE_LEGER' as const) : ('SMS_VOCAL_COGES' as const),
        frequenceOuLien: idx % 3 === 0 ? 'ORTN FM 93.5 MHz (Tranche Officielle)' : idx % 3 === 1 ? 'Classe Virtuelle SIGEA Niger' : 'Canal SMS Automatisé COGES #882',
        statutTransmission: 'TRANSMIS' as const
      }));
      setCreneaux(converted);
      showToast(`⚡ Emploi du temps de ${currentEtab.nom} basculé instantanément en MODE 100% DISTANCIEL !`);
    } else if (nouveauMode === 'HYBRIDE_50_50') {
      const converted = creneaux.map((c, idx) => ({
        ...c,
        modeActif: idx % 2 === 0 ? ('PRESENTIEL' as const) : ('DISTANCIEL_RADIO' as const),
        canalDiffusion: idx % 2 === 0 ? ('FASCICULE_IMPRIME' as const) : ('RADIO_SCOLAIRE_ORTN' as const),
        frequenceOuLien: idx % 2 === 0 ? 'Salle de classe alternée (Demi-groupe)' : 'ORTN FM 93.5 MHz & Devoirs maison',
        statutTransmission: 'CONFIRME_PAR_COGES' as const
      }));
      setCreneaux(converted);
      showToast(`⚡ Emploi du temps de ${currentEtab.nom} basculé instantanément en MODE HYBRIDE (50% présentiel / 50% distanciel) !`);
    } else {
      const converted = creneaux.map(c => ({
        ...c,
        modeActif: 'PRESENTIEL' as const,
        canalDiffusion: 'FASCICULE_IMPRIME' as const,
        frequenceOuLien: c.salleInitiale,
        statutTransmission: 'CONFIRME_PAR_COGES' as const
      }));
      setCreneaux(converted);
      showToast(`Retour au MODE PRÉSENTIEL NOMINAL validé pour ${currentEtab.nom}.`);
    }
  };

  // Diffusion massive par SMS aux familles
  const handleDiffuserParSms = () => {
    showToast(`📱 Ordre de diffusion transmis à la passerelle télécom : 1 240 SMS envoyés aux tuteurs et élèves de ${currentEtab.nom} !`);
  };

  // Sauvegarde modification d'un créneau
  const handleSaveCreneau = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCreneau) return;
    setCreneaux(creneaux.map(c => c.id === editingCreneau.id ? editingCreneau : c));
    setEditingCreneau(null);
    showToast(`Créneau de ${editingCreneau.matiere} mis à jour avec succès !`);
  };

  // Helper de badges pour modalité
  const getBadgeModalite = (mode: CreneauContinuite['modeActif']) => {
    switch (mode) {
      case 'DISTANCIEL_RADIO':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
            <Radio className="w-3 h-3 text-amber-700" /> Radio Scolaire ORTN
          </span>
        );
      case 'DISTANCIEL_VISIO':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 flex items-center gap-1">
            <Laptop className="w-3 h-3 text-cyan-700" /> Classe Virtuelle SIGEA
          </span>
        );
      case 'DISTANCIEL_KOLIBRI':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-300 flex items-center gap-1">
            <WifiOff className="w-3 h-3 text-purple-700" /> Kolibri Hors-Ligne
          </span>
        );
      case 'DEVOIR_SMS':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-emerald-700" /> Devoir SMS & Vocal
          </span>
        );
      case 'PRESENTIEL':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-300 flex items-center gap-1">
            <Building2 className="w-3 h-3 text-slate-600" /> Présentiel en Salle
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion globale */}
      <ModuleInterconnectionBar
        currentModuleId="PLAN_CONTINUITE"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
      />

      {/* En-tête officiel du module */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 font-mono">
                DGE · CNCP · SOUVERAINETÉ ÉDUCATIVE
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                <Radio className="w-3 h-3 text-amber-700" /> PROTOCOLE D'URGENCE ACTIF
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Radio className="w-7 h-7 text-amber-600" />
              Plan de Continuité Pédagogique & Basculement d'Urgence
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Dispositif officiel permettant le basculement instantané des emplois du temps scolaires vers le mode distanciel hertzien (Radio ORTN), numérique basse bande passante et hybride en cas de fermeture d'établissement (inondations, alertes sécuritaires, canicule).
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => handleBasculerMode('DISTANCIEL_100')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 shadow-sm flex items-center gap-2 cursor-pointer transition-all"
            >
              <Zap className="w-4 h-4" />
              <span>Bascule Immédiate 100% Distanciel</span>
            </button>

            <button
              onClick={() => {
                window.print();
                showToast('Génération de l’arrêté et de l’emploi du temps basculé pour impression officielle.');
              }}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Imprimer l'Arrêté & Grille</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés de continuité */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 block">Établissements Fermés</span>
            <div className="text-xl font-black text-slate-900 mt-0.5 flex items-center justify-between">
              <span>{etablissements.length} collèges & lycées</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-[10px] text-amber-700 font-semibold mt-1 block">
              100% sous plan d'urgence
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 block">Taux de Continuité</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5 flex items-center justify-between">
              <span>88.5%</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-[10px] text-emerald-700 font-medium mt-1 block">
              4 550 élèves maintenus
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 block">Canal Principal</span>
            <div className="text-xl font-black text-amber-900 mt-0.5 flex items-center justify-between">
              <span>Radio ORTN FM</span>
              <Radio className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-[10px] text-amber-700 font-medium mt-1 block">
              92% de couverture rurale
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-cyan-50 border border-cyan-200">
            <span className="text-[11px] font-bold text-cyan-800 block">Passerelle SMS COGES</span>
            <div className="text-xl font-black text-cyan-900 mt-0.5 flex items-center justify-between">
              <span>100% Opérationnelle</span>
              <Smartphone className="w-4 h-4 text-cyan-600" />
            </div>
            <span className="text-[10px] text-cyan-700 font-medium mt-1 block">
              Diffusion instantanée parents
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 col-span-2 lg:col-span-1">
            <span className="text-[11px] font-bold text-purple-800 block">Ressources Déployées</span>
            <div className="text-xl font-black text-purple-900 mt-0.5 flex items-center justify-between">
              <span>{ressources.length} packs & livrets</span>
              <BookOpen className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-[10px] text-purple-700 font-medium mt-1 block">
              Téléchargement 2G/3G & Kolibri
            </span>
          </div>
        </div>
      </div>

      {/* Toast de notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'onglets de navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('BASCULEMENT_EMPLOIS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'BASCULEMENT_EMPLOIS'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Shuffle className="w-4 h-4" />
          <span>1. Basculement des Emplois du Temps ({creneaux.length} cours)</span>
        </button>

        <button
          onClick={() => setActiveTab('ETABLISSEMENTS_FERMES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ETABLISSEMENTS_FERMES'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>2. Établissements Fermés ({etablissements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CALENDRIER_RESSOURCES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CALENDRIER_RESSOURCES'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>3. Calendrier de Déploiement Numérique ({jalonsNumeriques.length} jalons)</span>
        </button>

        <button
          onClick={() => setActiveTab('CANAUX_DIFFUSION')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CANAUX_DIFFUSION'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>4. Canaux de Diffusion (Radio / SMS / Kolibri)</span>
        </button>

        <button
          onClick={() => setActiveTab('ARRETES_DECISIONS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ARRETES_DECISIONS'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>5. Décision Administrative & Arrêté Officiel</span>
        </button>

        <button
          onClick={() => setActiveTab('RECAP_REGIONAL_ALERTES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'RECAP_REGIONAL_ALERTES'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>6. Tableau de Bord Récapitulatif Régional & Alertes Synchro</span>
        </button>
      </div>

      {/* --- ONGLET 1: BASCULEMENT INSTANTANÉ DES EMPLOIS DU TEMPS --- */}
      {activeTab === 'BASCULEMENT_EMPLOIS' && (
        <div className="space-y-5">
          {/* Panneau de sélection d'établissement et commutateur d'état */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3 flex-wrap">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                    Établissement Impacté
                  </label>
                  <select
                    value={selectedEtabId}
                    onChange={(e) => setSelectedEtabId(e.target.value)}
                    className="p-2 text-xs font-bold border border-slate-300 rounded-lg bg-slate-50"
                  >
                    {etablissements.map(etab => (
                      <option key={etab.id} value={etab.id}>
                        {etab.nom} — Motif : {etab.motifFermeture.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                    Classe Cible
                  </label>
                  <select
                    value={selectedClasse}
                    onChange={(e) => setSelectedClasse(e.target.value)}
                    className="p-2 text-xs font-bold border border-slate-300 rounded-lg bg-slate-50"
                  >
                    <option value="3ème A (Classe d'Examen BEPC)">3ème A (Classe d'Examen BEPC)</option>
                    <option value="3ème B (Collège)">3ème B (Collège)</option>
                    <option value="4ème A (Collège)">4ème A (Collège)</option>
                    <option value="CM2 A (Examen CFEPD)">CM2 A (Examen CFEPD)</option>
                  </select>
                </div>
              </div>

              {/* Sélecteur de mode de bascule rapide */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Mode de Continuité Actuel :</span>
                <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
                  <button
                    onClick={() => handleBasculerMode('PRESENTIEL_NOMINAL')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentEtab.modeContinuiteActif === 'PRESENTIEL_NOMINAL'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Présentiel
                  </button>

                  <button
                    onClick={() => handleBasculerMode('HYBRIDE_50_50')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentEtab.modeContinuiteActif === 'HYBRIDE_50_50'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-amber-800 hover:text-amber-900'
                    }`}
                  >
                    Hybride 50/50
                  </button>

                  <button
                    onClick={() => handleBasculerMode('DISTANCIEL_100')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentEtab.modeContinuiteActif === 'DISTANCIEL_100'
                        ? 'bg-rose-700 text-white shadow-xs'
                        : 'text-rose-800 hover:text-rose-900'
                    }`}
                  >
                    100% Distanciel
                  </button>
                </div>
              </div>
            </div>

            {/* Alerte contextuelle & bouton de diffusion SMS */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <span className="text-xs font-black text-amber-900 block">
                    Mode Actif : {currentEtab.modeContinuiteActif.replace('_', ' ')}
                  </span>
                  <span className="text-[11px] text-amber-800">
                    Les créneaux ci-dessous ont été reconfigurés pour diffuser via les fréquences radio ORTN et la passerelle SMS COGES.
                  </span>
                </div>
              </div>

              <button
                onClick={handleDiffuserParSms}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Diffuser l'Emploi du Temps par SMS</span>
              </button>
            </div>
          </div>

          {/* Grille de l'emploi du temps basculé */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Emploi du Temps Réaménagé pour la Continuité Pédagogique
                </h3>
                <span className="text-xs text-slate-500">
                  Classe : <strong>{selectedClasse}</strong> · Établissement : <strong>{currentEtab.nom}</strong>
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                100% Créneaux Réassignés Sans Conflit
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {creneaux.map((cr) => (
                <div
                  key={cr.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-amber-400 transition-all shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black bg-slate-200 text-slate-800">
                        {cr.jour} · {cr.trancheHoraire}
                      </span>
                      {getBadgeModalite(cr.modeActif)}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                        {cr.matiere}
                      </h4>
                      <span className="text-[11px] text-slate-600 font-medium">
                        Enseignant : {cr.enseignantNom}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-800 font-medium text-[11px]">
                        <Radio className="w-3.5 h-3.5 text-amber-600" />
                        <span className="truncate">{cr.frequenceOuLien}</span>
                      </div>
                      {cr.ressourceAssocieeTitre && (
                        <div className="flex items-center gap-1.5 text-slate-500 text-[10px]">
                          <BookOpen className="w-3 h-3 text-purple-600" />
                          <span className="truncate">{cr.ressourceAssocieeTitre}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] font-medium text-slate-400">
                      Salle initiale : {cr.salleInitiale}
                    </span>
                    <button
                      onClick={() => setEditingCreneau(cr)}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
                    >
                      Ajuster Canal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 2: ÉTABLISSEMENTS FERMÉS & SUIVI DU PLAN --- */}
      {activeTab === 'ETABLISSEMENTS_FERMES' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Registre National des Établissements Scolaires Sous Plan de Continuité
                </h3>
                <span className="text-xs text-slate-500">
                  Suivi par département, motif de fermeture et niveau de couverture didactique
                </span>
              </div>
              <button
                onClick={() => {
                  window.print();
                  showToast('Export du rapport officiel de fermeture pour le Cabinet du Ministre.');
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimer Bilan</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                  <tr>
                    <th className="p-3 font-semibold">Établissement</th>
                    <th className="p-3 font-semibold">Région / Dépt</th>
                    <th className="p-3 font-semibold">Motif de Fermeture</th>
                    <th className="p-3 font-semibold">Effectif Élèves</th>
                    <th className="p-3 font-semibold">Mode Continuité</th>
                    <th className="p-3 font-semibold">Couverture</th>
                    <th className="p-3 font-semibold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {etablissements.map((etab) => (
                    <tr key={etab.id} className="hover:bg-slate-50/50">
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{etab.nom}</span>
                        <span className="text-[11px] text-slate-500">Réf : {etab.responsableContinuite}</span>
                      </td>
                      <td className="p-3 font-medium">
                        {etab.region} ({etab.departement})
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          {etab.motifFermeture.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-900">
                        {etab.effectifEleves.toLocaleString()} élèves
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          {etab.modeContinuiteActif.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${etab.tauxCouvertureEleves}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-[11px] text-emerald-800">
                            {etab.tauxCouvertureEleves}%
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => {
                            setSelectedEtabId(etab.id);
                            setActiveTab('BASCULEMENT_EMPLOIS');
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 cursor-pointer"
                        >
                          Voir Emploi du Temps
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 3: CALENDRIER DE DÉPLOIEMENT DES RESSOURCES NUMÉRIQUES --- */}
      {activeTab === 'CALENDRIER_RESSOURCES' && (
        <div className="space-y-6">
          {/* Chronologie des 4 jalons de déploiement */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-amber-700" />
                Calendrier Chronologique de Déploiement des Ressources Numériques & Didactiques
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Planification séquentielle de la mise à disposition des livrets, podcasts hertzien, modules Kolibri et évaluations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {jalonsNumeriques.map((jalon, idx) => (
                <div
                  key={jalon.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 relative flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-slate-500">
                        ÉTAPE 0{idx + 1}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          jalon.statut === 'DEPLOYE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : jalon.statut === 'EN_COURS'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {jalon.statut}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900">
                      {jalon.titreAction}
                    </h4>

                    <span className="text-[10px] font-semibold text-amber-800 block">
                      {jalon.semaineJalon}
                    </span>

                    <p className="text-[11px] text-slate-600 leading-tight">
                      {jalon.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-between">
                    <span>{jalon.publicCible}</span>
                    <span className="font-mono font-bold text-slate-800">
                      {jalon.volumeRessources} supports
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Catalogue des ressources numériques téléchargeables */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-700" />
                  Catalogue National des Ressources Pédagogiques Numériques en Ligne & Hors-Ligne
                </h3>
                <span className="text-xs text-slate-500">
                  Ressources compressées adaptées aux zones rurales sahéliennes (faible débit 2G/3G & Kolibri)
                </span>
              </div>

              {/* Filtres */}
              <div className="flex items-center gap-2">
                <select
                  value={filterNiveau}
                  onChange={(e) => setFilterNiveau(e.target.value)}
                  className="p-1.5 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="TOUS">Tous Niveaux</option>
                  <option value="PRIMAIRE">Primaire (CI-CM2)</option>
                  <option value="COLLEGE">Collège (6ème-3ème)</option>
                  <option value="LYCEE">Lycée (2nde-Tle)</option>
                </select>

                <select
                  value={filterDiscipline}
                  onChange={(e) => setFilterDiscipline(e.target.value)}
                  className="p-1.5 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="TOUS">Toutes Disciplines</option>
                  <option value="Mathématiques">Mathématiques</option>
                  <option value="Français">Français</option>
                  <option value="Sciences Expérimentales">Sciences</option>
                  <option value="Philosophie">Philosophie</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRessources.map((res) => (
                <div
                  key={res.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 transition-all shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
                        {res.niveau} · {res.classeCible}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {res.format.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 leading-tight">
                      {res.titre}
                    </h4>

                    <p className="text-[11px] text-slate-600">
                      {res.descriptionPeda}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500">
                      {res.tailleMo} Mo {res.dureeMinutes ? `· ${res.dureeMinutes} min` : ''}
                    </span>

                    <button
                      onClick={() => showToast(`Téléchargement amorcé : ${res.titre} (${res.tailleMo} Mo)`)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Télécharger</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4: CANAUX DE DIFFUSION & COUVERTURE DU NIGER --- */}
      {activeTab === 'CANAUX_DIFFUSION' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Radio className="w-4 h-4 text-amber-700" />
              Réseau Hertzien de Radio Scolaire ORTN & Radios Communautaires
            </h3>
            <p className="text-xs text-slate-600">
              Le Niger s'appuie sur son maillage de 42 radios communautaires et les émetteurs de l'ORTN pour diffuser les cours magistraux et les devoirs guidés, garantissant une pénétration sans dépendance à l'accès Internet.
            </p>

            <div className="space-y-3 pt-2">
              {[
                { nom: 'Niamey & Fleuve (ORTN 93.5 FM)', couverture: '96%', etat: 'Opérationnel 24h/24' },
                { nom: 'Tillabéri & Ouest (Radio Abala 98.2 FM)', couverture: '89%', etat: 'Émissions Quotidiennes' },
                { nom: 'Maradi & Centre-Sud (Radio Anfani 100.0 FM)', couverture: '94%', etat: 'Cours BEPC Actifs' },
                { nom: 'Diffa & Bassin du Tchad (Radio Goudoumaria 95.0 FM)', couverture: '78%', etat: 'Renfort Émetteur' },
                { nom: 'Agadez & Sahara (Radio Aïr 101.5 FM)', couverture: '91%', etat: 'Module Bilingue Actif' }
              ].map((c, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">{c.nom}</span>
                    <span className="text-[11px] text-slate-500">{c.etat}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {c.couverture}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-700" />
              Passerelle SMS & Réseaux Communautaires COGES
            </h3>
            <p className="text-xs text-slate-600">
              Envoi automatique d'exercices hebdomadaires par SMS court aux parents délégués, et permanence d'appui téléphonique avec les inspecteurs ICEP.
            </p>

            <div className="space-y-2.5 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">1. Envoi SMS Bidirectionnel :</span>
                Chaque vendredi, 5 questions d'évaluation par matière sont diffusées aux numéros de téléphone déclarés lors de l'inscription scolaire.
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">2. Serveurs Hors-Ligne Kolibri :</span>
                Dans les villages sans réseau mobile, les clés USB préparées par l'Inspection sont synchronisées sur le serveur autonome alimenté par panneau solaire.
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">3. Permanence Téléphonique Didactique :</span>
                Numéro vert républicain gratuit ouvert de 14h00 à 18h00 pour répondre aux interrogations des élèves et parents.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 5: DÉCISION ADMINISTRATIVE & ARRÊTÉ OFFICIEL --- */}
      {activeTab === 'ARRETES_DECISIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-1 border-b border-slate-200 pb-4">
            <span className="text-xs font-mono font-bold tracking-widest text-slate-500 uppercase block">
              RÉPUBLIQUE DU NIGER · MINISTÈRE DE L'ÉDUCATION NATIONALE
            </span>
            <span className="text-[11px] text-slate-500 block">
              Direction Générale des Enseignements · Cellule Nationale de Continuité Pédagogique
            </span>
            <h2 className="text-base font-black text-slate-900 mt-2">
              ARRÊTÉ N° 024/MEN/DGE PORTANT ACTIVATION DU PLAN DE CONTINUITÉ PÉDAGOGIQUE
            </h2>
            <span className="text-xs font-mono text-emerald-800 font-bold block">
              Applicable à l’Établissement : {currentEtab.nom} ({currentEtab.region})
            </span>
          </div>

          <div className="text-xs text-slate-700 leading-relaxed space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p>
              <strong>LE MINISTRE DE L'ÉDUCATION NATIONALE,</strong>
            </p>
            <p>
              Vu la Constitution de la République du Niger ;<br />
              Vu la Loi N° 98-12 du 1er juin 1998, portant Orientation du Système Éducatif Nigérien (LOSEN) ;<br />
              Vu le constat de fermeture temporaire pour cause de : <strong>{currentEtab.motifFermeture.replace('_', ' ')}</strong> en date du {currentEtab.dateFermeture} ;
            </p>
            <p className="font-bold text-slate-900">
              ARRÊTE :
            </p>
            <p>
              <strong>Article 1er :</strong> À compter du {currentEtab.dateFermeture}, les enseignements présentiels du <strong>{currentEtab.nom}</strong> sont basculés instantanément sous le régime du <strong>{currentEtab.modeContinuiteActif.replace('_', ' ')}</strong>.
            </p>
            <p>
              <strong>Article 2 :</strong> L'emploi du temps réaménagé annexé au présent arrêté est obligatoire pour l'ensemble des enseignants et des élèves. Les cours sont diffusés par voie hertzienne (ORTN et radios communautaires) et par supports numériques Kolibri.
            </p>
            <p>
              <strong>Article 3 :</strong> Le Directeur Régional de l'Éducation Nationale (DREN) et le bureau COGES sont chargés de la bonne exécution du présent arrêté.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block">Fait à Niamey, le {new Date().toLocaleDateString('fr-FR')}</span>
              <span className="font-bold text-slate-800">Pour le Ministre et par Délégation, Le Secrétaire Général</span>
            </div>
            <button
              onClick={() => {
                window.print();
                showToast('Impression de l’arrêté officiel avec sceau républicain...');
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer l’Arrêté Officiel Signé</span>
            </button>
          </div>
        </div>
      )}

      {/* --- ONGLET 6: TABLEAU DE BORD RÉCAPITULATIF RÉGIONAL & ALERTES SYNCHRO --- */}
      {activeTab === 'RECAP_REGIONAL_ALERTES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-700" />
                  Tableau de Bord Récapitulatif Régional du Basculement en Distanciel
                </h3>
                <span className="text-xs text-slate-500">
                  Suivi par région du pourcentage d'établissements fermés convertis et alertes de synchronisation
                </span>
              </div>
              <button
                onClick={() => showToast('Synchronisation forcée de l’ensemble des 8 régions amorcée !')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Synchroniser Toutes les Régions</span>
              </button>
            </div>

            {/* Statistiques comparatives par région */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { region: 'Tillabéri', totalEtabs: 840, fermes: 18, distanciel: 16, pctDistanciel: 88.9, statut: 'ALERTE_MOYENNE', alertesSynchro: 2, detail: '16/18 écoles converties en Radio/Kolibri' },
                { region: 'Diffa', totalEtabs: 410, fermes: 12, distanciel: 11, pctDistanciel: 91.7, statut: 'ALERTE_ELEVEE', alertesSynchro: 3, detail: 'Pénurie de clés USB Kolibri à Bosso' },
                { region: 'Niamey', totalEtabs: 620, fermes: 5, distanciel: 5, pctDistanciel: 100.0, statut: 'OPTIMAL', alertesSynchro: 0, detail: '100% en classe virtuelle & radio' },
                { region: 'Maradi', totalEtabs: 1120, fermes: 8, distanciel: 7, pctDistanciel: 87.5, statut: 'OPTIMAL', alertesSynchro: 1, detail: 'Retard diffusion Radio Anfani résolu' },
                { region: 'Tahoua', totalEtabs: 950, fermes: 6, distanciel: 5, pctDistanciel: 83.3, statut: 'ALERTE_MOYENNE', alertesSynchro: 2, detail: 'Liaison SMS COGES opérationnelle' },
                { region: 'Zinder', totalEtabs: 1280, fermes: 4, distanciel: 4, pctDistanciel: 100.0, statut: 'OPTIMAL', alertesSynchro: 0, detail: 'Kits fascicules 100% distribués' },
                { region: 'Agadez', totalEtabs: 340, fermes: 3, distanciel: 3, pctDistanciel: 100.0, statut: 'OPTIMAL', alertesSynchro: 0, detail: 'Horaires adaptés canicule + radio' },
                { region: 'Dosso', totalEtabs: 790, fermes: 2, distanciel: 2, pctDistanciel: 100.0, statut: 'OPTIMAL', alertesSynchro: 0, detail: 'Continuité hertzienne normale' }
              ].map((r, i) => (
                <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{r.region}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.statut === 'OPTIMAL' ? 'bg-emerald-100 text-emerald-800' :
                        r.statut === 'ALERTE_MOYENNE' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {r.pctDistanciel}% Distanciel
                      </span>
                    </div>

                    <div className="mt-2 space-y-1">
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${r.pctDistanciel >= 90 ? 'bg-emerald-600' : 'bg-amber-600'}`}
                          style={{ width: `${r.pctDistanciel}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 block">{r.detail}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                    <span className="text-slate-600">Alertes Synchro :</span>
                    <span className={`font-mono font-bold ${r.alertesSynchro > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {r.alertesSynchro} alerte(s)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Alertes de synchronisation des ressources par région */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Journal des Alertes de Synchronisation des Ressources Éducatives
            </h3>

            <div className="space-y-3">
              {[
                { region: 'Diffa', localite: 'N\'Guigmi / Bosso', canal: 'KOLIBRI_HORS_LIGNE', criticite: 'CRITIQUE', message: 'Rupture temporaire de clés USB préchargées Kolibri dans les camps de déplacés.', action: 'Expédition d\'urgence de 80 clés depuis la DREN Diffa' },
                { region: 'Tillabéri', localite: 'Abala Centre', canal: 'RADIO_SCOLAIRE_ORTN', criticite: 'MOYENNE', message: 'Émetteur FM local temporairement affaibli par une tempête de poussière.', action: 'Relais basculé sur la fréquence nationale 93.5 FM' },
                { region: 'Tahoua', localite: 'Tillia / Tassara', canal: 'SMS_VOCAL_COGES', criticite: 'MOYENNE', message: 'Latence de distribution de 15 minutes sur les SMS de devoirs de mathématiques.', action: 'Réacheminement via la passerelle Airtel/Zamani' }
              ].map((al, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        al.criticite === 'CRITIQUE' ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {al.criticite}
                      </span>
                      <span className="font-bold text-slate-900">{al.region} ({al.localite})</span>
                      <span className="text-slate-500 font-mono text-[11px]">· {al.canal}</span>
                    </div>
                    <p className="text-slate-700">{al.message}</p>
                    <span className="text-[11px] font-medium text-amber-900 block">Mesure prise : {al.action}</span>
                  </div>

                  <button
                    onClick={() => showToast(`Synchronisation forcée pour ${al.region} validée !`)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 shrink-0 cursor-pointer"
                  >
                    Relancer Synchro
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL D'AJUSTEMENT D'UN CRÉNEAU */}
      {editingCreneau && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-amber-800">
                  Ajustement de Créneau de Continuité
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  {editingCreneau.matiere}
                </h3>
                <span className="text-xs text-slate-500">
                  {editingCreneau.jour} · {editingCreneau.trancheHoraire}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditingCreneau(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCreneau} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Modalité de Continuité :</label>
                <select
                  value={editingCreneau.modeActif}
                  onChange={(e) => setEditingCreneau({ ...editingCreneau, modeActif: e.target.value as any })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold"
                >
                  <option value="DISTANCIEL_RADIO">Radio Scolaire ORTN / Hertzienne</option>
                  <option value="DISTANCIEL_VISIO">Classe Virtuelle Légère SIGEA</option>
                  <option value="DISTANCIEL_KOLIBRI">Serveur Hors-Ligne Kolibri</option>
                  <option value="DEVOIR_SMS">Devoirs & Exercices par SMS</option>
                  <option value="PRESENTIEL">Présentiel (Salle)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Canal & Fréquence de Diffusion :</label>
                <input
                  type="text"
                  required
                  value={editingCreneau.frequenceOuLien}
                  onChange={(e) => setEditingCreneau({ ...editingCreneau, frequenceOuLien: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Titre de la Ressource Associée :</label>
                <input
                  type="text"
                  value={editingCreneau.ressourceAssocieeTitre || ''}
                  onChange={(e) => setEditingCreneau({ ...editingCreneau, ressourceAssocieeTitre: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCreneau(null)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 shadow-xs cursor-pointer"
                >
                  Enregistrer l'Ajustement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
