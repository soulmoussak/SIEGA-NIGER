// Tour Guidé Interactif (Joyride) du SIGEA Niger
// Présentation dynamique et ciblée selon le profil métier de l'utilisateur connecté
// (Enseignant, Inspecteur, Directeur d'établissement, Ministre/SG, Parent/COGES, Administrateur)
// Conforme au Décret 2021-349 et à l'Arrêté 0117/MEN

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
  UserCheck,
  GraduationCap,
  Building,
  ShieldCheck,
  BookOpen,
  MapPin,
  TrendingUp,
  FileText,
  DollarSign,
  Wifi,
  HeartHandshake,
  Smartphone,
  Eye,
  Sliders,
  RotateCcw,
  Check,
  QrCode,
  Bell,
  Award
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { ActiveModuleId } from '../layout/Sidebar';
import { useSahelianTheme } from '../../context/ThemeContext';
import { PRESET_USERS } from '../../data/masterData';

export type TourRoleCategory = 'ENSEIGNANT' | 'INSPECTEUR' | 'DIRECTEUR' | 'MINISTRE' | 'PARENT' | 'ADMIN';

export interface TourStep {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  targetSelector?: string; // CSS selector of element to highlight
  targetModule?: ActiveModuleId;
  targetSubModule?: string;
  icon: React.ReactNode;
  content: string;
  bulletPoints?: string[];
  callToActionLabel?: string;
  legalReference?: string;
}

interface GuidedJoyrideTourProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: SIGEAUser;
  onSelectUser?: (user: SIGEAUser) => void;
  onNavigateToModule: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

// Fonction utilitaire pour déterminer la catégorie de rôle
export function getRoleCategory(user: SIGEAUser): TourRoleCategory {
  const role = user.role;
  if (role === 'ROLE_ENSEIGNANT') return 'ENSEIGNANT';
  if (role.includes('INSPECT') || role.includes('IPR') || role.includes('CAPED') || role.includes('SECTEUR')) return 'INSPECTEUR';
  if (role.includes('DIR_PRIMAIRE') || role.includes('DIR_CEG') || role.includes('PROVISEUR')) return 'DIRECTEUR';
  if (role.includes('MINISTRE') || role.includes('PRESIDENCE') || role.includes('PRIMATURE') || role.includes('CABINET') || role.includes('SG') || role.includes('DG_') || role.includes('DREN')) return 'MINISTRE';
  if (role.includes('COMMUNAUTE') || role.includes('CGDES') || role.includes('PARENT')) return 'PARENT';
  return 'ADMIN';
}

export const GuidedJoyrideTour: React.FC<GuidedJoyrideTourProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  onNavigateToModule
}) => {
  const { currentTheme, theme } = useSahelianTheme();

  // Déterminer la catégorie de profil par défaut
  const initialCategory = useMemo(() => getRoleCategory(currentUser), [currentUser]);
  const [selectedCategory, setSelectedCategory] = useState<TourRoleCategory>(initialCategory);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(false);

  // Synchroniser la catégorie si le currentUser change
  useEffect(() => {
    setSelectedCategory(getRoleCategory(currentUser));
    setCurrentStepIndex(0);
  }, [currentUser]);

  // Définition des parcours ciblés par rôle
  const tourJourneys: Record<TourRoleCategory, { roleName: string; description: string; avatarIcon: React.ReactNode; steps: TourStep[] }> = useMemo(() => {
    return {
      ENSEIGNANT: {
        roleName: 'Enseignant / Maître de Classe',
        description: 'Espace centré sur l’animation pédagogique journalière, l’appel numérique et la gestion didactique.',
        avatarIcon: <GraduationCap className="w-5 h-5 text-emerald-600" />,
        steps: [
          {
            id: 'ens_intro',
            title: 'Bienvenue dans votre Espace Pédagogique Journalier',
            subtitle: 'Portail républicain dédié aux professeurs et maîtres titulaires',
            badge: 'Pédagogie',
            targetSelector: '[data-tour="header-identity"]',
            icon: <GraduationCap className="w-6 h-6 text-emerald-600" />,
            content: 'En tant qu’enseignant titulaire ou contractuel de la République du Niger, vous disposez d’une console unifiée pour suivre vos élèves, préparer vos cours et saisir vos évaluations dans le respect des programmes nationaux.',
            bulletPoints: [
              'Conformité stricte avec les instructions officielles de la Direction Générale des Enseignements (DGE)',
              'Accès direct aux fiches de préparation et au cahier journal électronique',
              'Fonctionnement résilient en mode hors-ligne pour les zones à connectivité limitée'
            ],
            legalReference: 'Loi 98-12 d’Orientation du Système Éducatif Nigérien & Arrêté 0117/MEN'
          },
          {
            id: 'ens_assiduite',
            title: 'Assiduité Numérique & Détection du Décrochage',
            subtitle: 'Appel journalier en classe & signaux précoces',
            badge: 'Présences',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'ASSIDUITE_DECROCHAGE',
            targetSubModule: 'ass_appel',
            icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
            content: 'Faites l’appel en quelques clics dès la première heure. Le système calcule immédiatement le taux d’assiduité et déclenche des alertes automatiques en cas d’absence répétée avant que l’élève ne décroche.',
            bulletPoints: [
              'Pointage individuel : Présent, Absence Justifiée, Absence Non-Justifiée, Retard',
              'Alerte SMS immédiate envoyée aux tuteurs et relais communautaires',
              'Médiation de proximité en collaboration avec les comités de gestion COGES'
            ],
            callToActionLabel: 'Ouvrir l’Appel Journalier',
            legalReference: 'Circulaire MEN sur la fréquentation et la rétention scolaire des filles'
          },
          {
            id: 'ens_banque',
            title: 'Banque Nationale d’Épreuves & Ressources CAPED',
            subtitle: 'Mutualisation didactique et sujets d’examens officiels',
            badge: 'CAPED & Didactique',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'BANQUE_EPREUVES',
            targetSubModule: 'banq_repertoire',
            icon: <BookOpen className="w-6 h-6 text-blue-600" />,
            content: 'Accédez à des centaines d’épreuves homologuées par la DEXCO/DECO pour le CEP, BEPC et BAC, avec barèmes officiels et fiches pédagogiques validées par les cellules d’animation pédagogique.',
            bulletPoints: [
              'Téléchargement de sujets d’examens blancs régionaux et corrigés types',
              'Fiches de préparation maîtres homologuées par cycle (CI au CM2, 6ème à Terminale)',
              'Générateur automatisé d’épreuves avec en-tête républicain officiel'
            ],
            callToActionLabel: 'Explorer la Banque d’Épreuves',
            legalReference: 'Directives de la Direction des Examens et Concours (DEXCO / DECO)'
          },
          {
            id: 'ens_formation',
            title: 'Formation Continue & Certifications DFPC',
            subtitle: 'Suivi de vos 40h annuelles, inscriptions et attestations scellées',
            badge: 'Développement Pro',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'FORMATION_CONTINUE',
            targetSubModule: 'fc_jalons',
            icon: <Award className="w-6 h-6 text-emerald-600" />,
            content: 'Développez vos compétences didactiques au fil de votre carrière : candidatez aux sessions en présentiel ENI ou hybrides, suivez vos quotas horaires de 40h/an et téléchargez vos diplômes officiels scellés par QR code.',
            bulletPoints: [
              'Catalogue national des sessions DFPC (Lecture CP, Mathématiques, TICE, Bilinguisme)',
              'Jalons de carrière statutaires (CAP/CEAP, avancement d’échelon, référent CAPED)',
              'Attestations numériques avec signatures ministérielles vérifiables'
            ],
            callToActionLabel: 'Consulter mes Formations',
            legalReference: 'Arrêté DFPC/MEN sur la Formation Continue Obligatoire'
          },
          {
            id: 'ens_manuels',
            title: 'Bibliothèque & Prêts de Manuels Scolaires',
            subtitle: 'Suivi individuel des livres confiés aux apprenants',
            badge: 'INDAP & Manuels',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'ETABLISSEMENTS',
            targetSubModule: 'etab_biblio',
            icon: <FileText className="w-6 h-6 text-amber-600" />,
            content: 'Gérez le stock de manuels scolaires attribués à votre classe. Émettez des bordereaux de prêt avec code-barres et enregistrez les retours d’ouvrages en fin d’année avec constat d’état.',
            bulletPoints: [
              'Dotation officielle des manuels de lecture, calcul et sciences',
              'Contrat de responsabilité signé avec les parents d’élèves',
              'Calcul automatique des taux d’usure et réassort auprès de la logistique'
            ],
            callToActionLabel: 'Voir la Bibliothèque Scolaire',
            legalReference: 'Programme National d’Équipement en Manuels Scolaires (INDAP/MEN)'
          },
          {
            id: 'ens_offline',
            title: 'Continuité Numérique en Mode Hors-Ligne',
            subtitle: 'Le Sahel connecté même en zone blanche',
            badge: 'Résilience Sahel',
            targetSelector: '[data-tour="header-offline"]',
            targetModule: 'OFFLINE_SYNC',
            targetSubModule: 'off_queue',
            icon: <Wifi className="w-6 h-6 text-emerald-600" />,
            content: 'Enseignez sereinement même en absence de réseau internet : saisissez vos présences et vos notes sans connexion. Dès que votre smartphone ou tablette capte le réseau, la synchronisation sécurisée s’opère automatiquement.',
            bulletPoints: [
              'Base de données locale chiffrée (IndexedDB / SQLite WORM)',
              'File d’attente des modifications avec horodatage strict',
              'Réconciliation automatique et sans conflit avec la base centrale'
            ],
            callToActionLabel: 'Vérifier la Synchronisation',
            legalReference: 'Titre IX.3 de l’Arrêté 0117/MEN (Infrastructures résilientes)'
          }
        ]
      },

      INSPECTEUR: {
        roleName: 'Inspecteur / Conseiller Pédagogique (ICEP / IPR)',
        description: 'Supervision pédagogique, grilles d’audit de conformité, notation des maîtres et animation CAPED.',
        avatarIcon: <ShieldCheck className="w-5 h-5 text-blue-600" />,
        steps: [
          {
            id: 'ins_intro',
            title: 'Console de Contrôle de Légalité & Supervision Pédagogique',
            subtitle: 'Missions d’inspection, notation et encadrement des maîtres',
            badge: 'Corps d’Inspection',
            targetSelector: '[data-tour="header-identity"]',
            icon: <ShieldCheck className="w-6 h-6 text-blue-600" />,
            content: 'Bienvenue, Madame/Monsieur l’Inspecteur. Cette interface vous permet de piloter votre circonscription scolaire (ICEP/IPR), de planifier vos visites de classe et d’authentifier vos rapports d’inspection avec scellé cryptographique.',
            bulletPoints: [
              'Périmètre d’action déconcentré conforme à l’Article 1.8 de l’Arrêté 0117/MEN',
              'Visas et conclusions de légalité opposables aux tiers',
              'Intégration directe avec la DRH pour l’avancement statutaire des enseignants'
            ],
            legalReference: 'Statut Particulier des Fonctionnaires de l’Éducation & Décret 2021-349'
          },
          {
            id: 'ins_qualite',
            title: 'Assurance Qualité & Grilles d’Audit (25 Critères)',
            subtitle: 'Mesure de conformité aux standards nationaux et internationaux',
            badge: 'Audit & Normes',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'ASSURANCE_QUALITE',
            targetSubModule: 'qual_grilles',
            icon: <Sparkles className="w-6 h-6 text-amber-600" />,
            content: 'Évaluez chaque établissement selon la grille officielle des 25 critères répartis sur 5 piliers : gouvernance, hygiène/sécurité, qualité des enseignements, rétention des filles et partenariats.',
            bulletPoints: [
              'Barème chiffré sur 100 points avec seuils d’homologation républicaine',
              'Génération automatique des plans de redressement pédagogique',
              'Alertes de mise en demeure pour les écoles en non-conformité critique'
            ],
            callToActionLabel: 'Consulter la Grille d’Audit',
            legalReference: 'Cadre National d’Assurance Qualité de l’Éducation (DGPQ/MEN)'
          },
          {
            id: 'ins_notations',
            title: 'Visites de Classes & Notations Chiffrées des Maîtres',
            subtitle: 'Évaluation pédagogique annuelle et rapports de titularisation',
            badge: 'Inspections',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'INSPECTION',
            targetSubModule: 'ins_notations',
            icon: <FileText className="w-6 h-6 text-blue-600" />,
            content: 'Rédigez directement vos procès-verbaux de visite, attribuez la note pédagogique sur 20 et formulez les conseils méthodologiques. Vos rapports sont certifiés et enregistrés dans le dossier carrière de l’enseignant.',
            bulletPoints: [
              'Notations d’avancement, de confirmation et de promotion au choix',
              'Observations détaillées sur la tenue du cahier journal et la didactique',
              'Transmission instantanée au Chef de Secteur et à la Direction Régionale (DREN)'
            ],
            callToActionLabel: 'Accéder aux Rapports d’Inspection',
            legalReference: 'Arrêté portant organisation des inspections pédagogiques au Niger'
          },
          {
            id: 'ins_caped',
            title: 'Animation Pédagogique & Commissions CAPED',
            subtitle: 'Mutualisation inter-écoles et perfectionnement continu',
            badge: 'Animation CAPED',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'INSPECTION',
            targetSubModule: 'ins_caped',
            icon: <HeartHandshake className="w-6 h-6 text-emerald-600" />,
            content: 'Animez les journées pédagogiques de secteur. Mutualisez les bonnes pratiques didactiques, identifiez les besoins en renforcement de compétences et suivez la participation des maîtres.',
            bulletPoints: [
              'Calendrier semestriel des thèmes pédagogiques retenus par l’ICEP',
              'Fiches didactiques produites et validées en atelier collégial',
              'Suivi du crédit d’heures de formation continue par enseignant'
            ],
            callToActionLabel: 'Voir les Commissions CAPED',
            legalReference: 'Dispositif National de Formation Continue des Enseignants'
          }
        ]
      },

      DIRECTEUR: {
        roleName: 'Directeur d’Établissement (Primaire / CEG / Lycée)',
        description: 'Pilotage opérationnel de l’école : effectifs, cantines PAM, gestion financière et organes communautaires.',
        avatarIcon: <Building className="w-5 h-5 text-amber-600" />,
        steps: [
          {
            id: 'dir_intro',
            title: 'Tableau de Bord de Pilotage de l’Établissement',
            subtitle: 'Vision synthétique des apprenants, locaux et personnels',
            badge: 'Direction d’École',
            targetSelector: '[data-tour="header-identity"]',
            icon: <Building className="w-6 h-6 text-amber-600" />,
            content: 'En tant que chef d’établissement, vous assurez la direction pédagogique, administrative et matérielle de l’école. Retrouvez ici la situation complète de votre structure en temps réel.',
            bulletPoints: [
              'Gestion des classes, effectifs filles/garçons et ratios d’encadrement',
              'Identifiant Unique d’Établissement (Code UEI) reconnu nationalement',
              'Tableau de bord de rentrée et déclarations officielles de début d’année'
            ],
            legalReference: 'Décret portant organisation des établissements scolaires en République du Niger'
          },
          {
            id: 'dir_effectifs',
            title: 'Listes Officielles d’Élèves & Répartition Pédagogique',
            subtitle: 'Conformité stricte à l’Article 1.9 de l’Arrêté 0117',
            badge: 'Effectifs & Classes',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'AFFECTATION_ELEVES',
            targetSubModule: 'aff_classes',
            icon: <GraduationCap className="w-6 h-6 text-emerald-600" />,
            content: 'Constituez vos divisions pédagogiques, contrôlez l’âge légal d’admission et veillez à l’équilibre des effectifs par classe pour éviter la surcharge des salles.',
            bulletPoints: [
              'Attribution automatique de l’Identifiant National Unique pour chaque élève',
              'Suivi des transferts inter-établissements avec certificat de radiation électronique',
              'Impression des listes officielles avec QR Code de scellé républicain'
            ],
            callToActionLabel: 'Gérer les Classes',
            legalReference: 'Arrêté 0117/MEN - Article 1.9 (Listes nominatives homologuées)'
          },
          {
            id: 'dir_cantines',
            title: 'Cantines Scolaires & Approvisionnement PAM',
            subtitle: 'Sécurité alimentaire et équilibre nutritionnel (Ration 750 Kcal)',
            badge: 'Nutrition Scolaire',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'CANTINES_NUTRITION',
            targetSubModule: 'cant_stocks',
            icon: <HeartHandshake className="w-6 h-6 text-rose-600" />,
            content: 'Supervisez la ration quotidienne servie aux élèves. Surveillez le stock de sécurité en céréales locales (mil, niébé), huile enrichie et farine composée avec alerte automatique de rupture.',
            bulletPoints: [
              'Comptabilisation quotidienne des rationnaires présents',
              'Traçabilité des livraisons de vivres PAM et achats de circuits courts locaux',
              'Impact direct sur la réduction de l’absentéisme et la scolarisation des filles'
            ],
            callToActionLabel: 'Consulter les Stocks de Cantine',
            legalReference: 'Cadre Stratégique National de l’Alimentation Scolaire (HCNLS / PAM)'
          },
          {
            id: 'dir_finances',
            title: 'Gestion Financière & Salaires du Personnel Contractuel',
            subtitle: 'Suivi transparent des fonds publics et cotisations',
            badge: 'Finances Scolaires',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'ETABLISSEMENTS',
            targetSubModule: 'etab_finances',
            icon: <DollarSign className="w-6 h-6 text-emerald-600" />,
            content: 'Assurez la tenue rigoureuse du registre des dépenses et recettes : frais d’inscription, subventions d’équilibre allouées par l’État et liquidation des salaires des agents contractuels.',
            bulletPoints: [
              'Livre de caisse et conciliation bancaire avec le Trésor Public',
              'Reçus électroniques horodatés et conformité avec les règles de gestion publique',
              'Émargement numérique des paiements de salaires des contractuels'
            ],
            callToActionLabel: 'Ouvrir la Gestion Financière',
            legalReference: 'Directive UEMOA sur la gestion financière publique & Arrêté MEN'
          },
          {
            id: 'dir_credentials',
            title: 'Cartes Scolaires Numériques (CISN) & Sceau QR',
            subtitle: 'Génération instantanée de cartes d’élèves sécurisées avec QR code inviolable',
            badge: 'Titres Sécurisés QR',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'DIGITAL_CREDENTIALS',
            targetSubModule: 'cred_cartes',
            icon: <QrCode className="w-6 h-6 text-emerald-600" />,
            content: 'Générez des cartes d’identité scolaires numériques officielles équipées d’un QR code cryptographique scellé par l’État pour protéger vos élèves et éliminer les faux certificats.',
            bulletPoints: [
              'Vérification instantanée de la signature HMAC SHA-256 sans connexion internet requise',
              'Génération par lot pour l’ensemble des élèves d’une classe ou de l’école',
              'Impression recto/verso aux normes ISO avec photo d’identité et contact du tuteur'
            ],
            callToActionLabel: 'Générer les Cartes d’Élèves',
            legalReference: 'Loi 98-12 d’Orientation Scolaire & Arrêté MEN sur la Sécurité des Titres'
          }
        ]
      },

      MINISTRE: {
        roleName: 'Ministre / Cabinet / Secrétariat Général / Directeurs Nationaux',
        description: 'Tour de contrôle stratégique républicaine : prospective 10 ans, LOLF, cartographie D3 et synthèses IA.',
        avatarIcon: <TrendingUp className="w-5 h-5 text-amber-600" />,
        steps: [
          {
            id: 'min_intro',
            title: 'Tour de Contrôle Stratégique Républicaine',
            subtitle: 'Vision holistique nationale : 8 régions, 4.1M d’élèves, 92 000 agents',
            badge: 'Haute Décision',
            targetSelector: '[data-tour="header-identity"]',
            icon: <TrendingUp className="w-6 h-6 text-amber-600" />,
            content: 'Bienvenue au niveau de commandement stratégique de l’État. Vous disposez d’indicateurs macroscopiques fiables et d’outils d’aide à la décision pour orienter les politiques éducatives du Niger.',
            bulletPoints: [
              'Alignement sur les Objectifs de Développement Durable (ODD 4) et le PDES',
              'Pilotage par objectifs conforme à la Loi Organique sur les Lois de Finances (LOLF)',
              'Surveillance en temps réel des alertes de gouvernance et de sécurité territoriale'
            ],
            legalReference: 'Constitution du Niger, Loi LOLF & Décret portant attributions du Ministre'
          },
          {
            id: 'min_prospective',
            title: 'Modélisation Prospective 10 Ans & Recrutement RH',
            subtitle: 'Anticipation des flux démographiques 2026-2035 avec Recharts',
            badge: 'Prospective 2035',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'PROSPECTIVE_STRATEGIQUE',
            targetSubModule: 'pros_effectifs',
            icon: <TrendingUp className="w-6 h-6 text-emerald-600" />,
            content: 'Simulez l’impact de la croissance démographique sur les 10 prochaines années : prévoyez les besoins exacts en recrutement d’enseignants et le nombre de salles de classe à construire.',
            bulletPoints: [
              'Scénarios paramétrables : Baseline PDES, Accélération ODD4, Résilience Sahel',
              'Déficit prévisionnel régionalisé de salles de classe en dur',
              'Programmation pluriannuelle du budget de recrutement des maîtres dans les ENI'
            ],
            callToActionLabel: 'Explorer la Prospective 10 Ans',
            legalReference: 'Plan de Développement Économique et Social (PDES 2026-2035)'
          },
          {
            id: 'min_carto',
            title: 'Cartographie Interactive D3.js des Infrastructures',
            subtitle: 'Clusters géographiques, chantiers DIES et indices d’accessibilité',
            badge: 'Cartographie D3.js',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'INFRASTRUCTURES',
            targetSubModule: 'inf_mapping',
            icon: <MapPin className="w-6 h-6 text-purple-600" />,
            content: 'Visualisez la répartition spatiale des infrastructures scolaires à travers les 8 régions du Niger : suivez le programme national de résorption intégrale des paillotes et l’avancement des chantiers.',
            bulletPoints: [
              'Clusters géographiques par densité d’établissements et type d’accès (pistes/routes)',
              'Indice d’accessibilité scolaire et proximité des centres de santé',
              'Suivi en direct des réceptions techniques provisoires et définitives'
            ],
            callToActionLabel: 'Ouvrir la Cartographie D3',
            legalReference: 'Programme National Zéro Classe Paillote & Direction des Infrastructures (DIES)'
          },
          {
            id: 'min_analytics',
            title: 'Advanced Data Analytics & Policy Briefs IA Gemini',
            subtitle: 'Synthèses automatisées et recommandations de politique sectorielle',
            badge: 'IA Décisionnelle',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'DATA_ANALYTICS',
            targetSubModule: 'ana_briefs',
            icon: <Sparkles className="w-6 h-6 text-amber-600" />,
            content: 'Mobilisez l’intelligence artificielle pour transformer des millions de points de données brutes en notes d’orientation stratégique rédigées selon les standards du Conseil des Ministres.',
            bulletPoints: [
              'Génération instantanée de synthèses macro-éducatives par région ou thématique',
              'Alertes précoces sur les déséquilibres d’affectation des enseignants',
              'Exportation en format PDF institutionnel prêt pour communication officielle'
            ],
            callToActionLabel: 'Voir les Policy Briefs IA',
            legalReference: 'Direction de la Statistique et de l’Informatique (DSI / DEP)'
          },
          {
            id: 'min_crises',
            title: 'Gestion des Crises & Scolarisation d’Urgence',
            subtitle: 'Cellule de veille, inondations et enfants déplacés internes (PDI)',
            badge: 'Cellule de Crise',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'CRISES_URGENCE',
            targetSubModule: 'cri_veille',
            icon: <ShieldCheck className="w-6 h-6 text-rose-600" />,
            content: 'Activez en temps réel les plans de contingence face aux aléas climatiques et sécuritaires : déploiement d’Espaces Temporaires d’Apprentissage (ETA) et kits scolaires d’urgence.',
            bulletPoints: [
              'Suivi nominatif des élèves déplacés internes avec réintégration prioritaire',
              'Reconnaissance automatique des écoles inondées le long du fleuve Niger',
              'Coordination opérationnelle avec le Ministère de l’Action Humanitaire et l’UNICEF'
            ],
            callToActionLabel: 'Surveiller la Cellule de Crise',
            legalReference: 'Plan National de Réponse aux Urgences dans le Secteur Éducatif'
          }
        ]
      },

      PARENT: {
        roleName: 'Parent d’Élève & Représentant Communautaire (COGES / APE)',
        description: 'Guichet famille : bulletins scolaires, cotisations via Mobile Money sahélien et assiduité des enfants.',
        avatarIcon: <HeartHandshake className="w-5 h-5 text-emerald-600" />,
        steps: [
          {
            id: 'par_intro',
            title: 'Bienvenue sur le Guichet Numérique Espace Parents',
            subtitle: 'Lien direct et transparent entre l’école républicaine et les familles',
            badge: 'Famille & École',
            targetSelector: '[data-tour="header-identity"]',
            icon: <HeartHandshake className="w-6 h-6 text-emerald-600" />,
            content: 'Ce guichet vous donne un accès direct et confidentiel à toute la scolarité de vos enfants inscrits dans les établissements publics ou privés du Niger, sans déplacement contraignant.',
            bulletPoints: [
              'Consultation sécurisée liée à votre numéro de téléphone tuteur',
              'Prise en compte des réalités locales : interface simplifiée et multilingue',
              'Participation active à la gouvernance locale via le COGES'
            ],
            legalReference: 'Décret portant organisation et fonctionnement des COGES en République du Niger'
          },
          {
            id: 'par_bulletins',
            title: 'Bulletins Scolaires & Suivi des Notes Trimestrielles',
            subtitle: 'Résultats scolaires et avis des enseignants en toute transparence',
            badge: 'Bulletins & Notes',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'ESPACE_PARENTS',
            targetSubModule: 'par_bulletins',
            icon: <GraduationCap className="w-6 h-6 text-blue-600" />,
            content: 'Consultez les moyennes, rangs et appréciations des maîtres pour chaque matière dès validation du conseil de classe. Téléchargez les bulletins officiels munis du cachet de l’établissement.',
            bulletPoints: [
              'Affichage clair des notes par trimestre et comparaison avec la moyenne de classe',
              'Historique complet de la scolarité de l’enfant depuis le primaire',
              'Téléchargement de relevés certifiés pour les inscriptions et concours'
            ],
            callToActionLabel: 'Voir les Bulletins de Notes',
            legalReference: 'Réglementation nationale sur l’évaluation continue des apprentissages'
          },
          {
            id: 'par_mobile_money',
            title: 'Paiement Sécurisé des Cotisations via Mobile Money',
            subtitle: 'Airtel Money Niger, Moov Money Flooz, Al Izza Cash & Zamani',
            badge: 'Paiement Sahel',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'ESPACE_PARENTS',
            targetSubModule: 'par_mobile_money',
            icon: <Smartphone className="w-6 h-6 text-emerald-600" />,
            content: 'Réglez vos cotisations annuelles COGES, frais de fournitures ou d’examen instantanément depuis votre téléphone portable, avec délivrance d’un reçu numérique officiel vérifiable par QR Code.',
            bulletPoints: [
              'Intégration directe avec les 4 grands réseaux de paiement mobile du Niger',
              'Zéro frais cachés : montant exact approuvé par l’Assemblée Générale des Parents',
              'Reçu numérique immédiat et archivage sécurisé pour faire valoir ce que de droit'
            ],
            callToActionLabel: 'Consulter l’Espace Cotisations',
            legalReference: 'Cadre Réglementaire UEMOA sur la monnaie électronique et la bancarisation'
          }
        ]
      },

      ADMIN: {
        roleName: 'Administrateur Plateforme & Maître des Données (DSI / MDM)',
        description: 'Administration centrale, matrice des 23 niveaux, audit WORM et intégrité des 28 tables du MDM.',
        avatarIcon: <Sliders className="w-5 h-5 text-indigo-600" />,
        steps: [
          {
            id: 'adm_intro',
            title: 'Console d’Administration Centrale & Souveraineté Numérique',
            subtitle: 'Architecture technique, intégrité des référentiels et contrôle d’accès',
            badge: 'Administration DSI',
            targetSelector: '[data-tour="header-identity"]',
            icon: <Sliders className="w-6 h-6 text-indigo-600" />,
            content: 'Vous administrez le cœur battant du SIGEA. Veillez au respect des habilitations sur les 23 niveaux hiérarchiques, supervisez l’intégrité des données et les chaînes de signature ministérielles.',
            bulletPoints: [
              'Référentiel Master Data Management (MDM) de 28 tables fondamentales',
              'Journalisation sécurisée non-répudiable sur support WORM (Write Once Read Many)',
              'Vérificateur de conformité statutaire et légale en continu'
            ],
            legalReference: 'Arrêté 0116/0117/MEN & Cadre National d’Interopérabilité de l’ANSI Niger'
          },
          {
            id: 'adm_mdm',
            title: 'Master Data Management (MDM) & Unicité Nationale',
            subtitle: 'Détection des doublons et règles d’intégrité référentielle',
            badge: '28 Tables MDM',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'MDM',
            targetSubModule: 'mdm_tables',
            icon: <Sliders className="w-6 h-6 text-blue-600" />,
            content: 'Garantissez l’unicité des identifiants nationaux (Code UEI des écoles, matricules agents, identifiants biométriques élèves) pour éliminer les doublons et les inscriptions fantômes.',
            bulletPoints: [
              'Algorithme de déduplication phonétique adapté aux patronymes sahéliens',
              'Baromètre de qualité des données calculé en temps réel par région',
              'Pistes d’audit exhaustives sur chaque modification d’entité maîtresse'
            ],
            callToActionLabel: 'Explorer le Référentiel MDM',
            legalReference: 'Titre IX.1.1 de l’Arrêté 0117/MEN (Référentiel des Entités Maîtresses)'
          },
          {
            id: 'adm_audit',
            title: 'Journal Sécurisé d’Audit WORM & Preuve Cryptographique',
            subtitle: 'Scellés SHA-256 et non-répudiation des actes administratifs',
            badge: 'Audit Cryptographique',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'AUDIT',
            targetSubModule: 'aud_registre',
            icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
            content: 'Chaque décision, validation de note ou acte réglementaire est signé numériquement et ancré dans le registre d’audit infalsifiable avec horodatage certifié.',
            bulletPoints: [
              'Empreintes cryptographiques SHA-256 chaînées garantissant l’inviolabilité',
              'Preuve juridique opposable en cas de contentieux administratif ou judiciaire',
              'Simulateur de validation hiérarchique pour tester la résilience des circuits'
            ],
            callToActionLabel: 'Consulter le Journal d’Audit',
            legalReference: 'Loi sur la Cybersécurité et la Protection des Données Personnelles au Niger'
          },
          {
            id: 'adm_credentials',
            title: 'Émetteur de Titres Sécurisés & QR Codes Anti-Fraude',
            subtitle: 'Cartes scolaires (CISN) et Actes régaliens certifiés (ARCE)',
            badge: 'Titres & Anti-Fraude',
            targetSelector: '[data-tour="sidebar-nav"]',
            targetModule: 'DIGITAL_CREDENTIALS',
            targetSubModule: 'cred_cartes',
            icon: <QrCode className="w-6 h-6 text-emerald-600" />,
            content: 'Supervisez la génération de QR codes sécurisés pour les cartes d’élèves et les actes officiels du Ministère afin de prévenir la contrefaçon et certifier la conformité républicaine.',
            bulletPoints: [
              'Vérification cryptographique instantanée avec détection d’altération',
              'Registre national des titres certifiés, expirés ou révoqués',
              'Scanner universel pour vérification mobile sur le terrain'
            ],
            callToActionLabel: 'Ouvrir les Titres Sécurisés',
            legalReference: 'Arrêté MEN/DEXCO - Sécurisation Numérique des Titres & Documents Régaliens'
          },
          {
            id: 'adm_notifications',
            title: 'Centre Global de Notifications Unifiées',
            subtitle: 'Alertes en temps réel : approbations, pédagogie et maintenance',
            badge: 'Alertes Temps Réel',
            targetSelector: '[data-tour="header-notifications"]',
            icon: <Bell className="w-6 h-6 text-amber-600" />,
            content: 'Accédez à tout moment au flux unifié d’alertes critiques : circuits de validation en attente, signaux de décrochage scolaire et avis de maintenance technique.',
            bulletPoints: [
              'Filtrage par catégorie (Approbations, Pédagogie, Maintenance)',
              'Traitement direct en un clic avec visa d’approbation ou rejet motivé',
              'Alertes sonores paramétrables et synchronisation multi-terminaux'
            ],
            callToActionLabel: 'Voir le Centre d’Alertes',
            legalReference: 'Décret 2021-349 sur la Continuité Administrative Numérique'
          }
        ]
      }
    };
  }, []);

  const activeJourney = tourJourneys[selectedCategory];
  const currentStep = activeJourney.steps[currentStepIndex] || activeJourney.steps[0];
  const totalSteps = activeJourney.steps.length;

  // Repérer l'élément cible dans le DOM pour le spotlight
  useEffect(() => {
    if (!isOpen) {
      setTargetRect(null);
      return;
    }

    const updateRect = () => {
      if (currentStep?.targetSelector) {
        const el = document.querySelector(currentStep.targetSelector);
        if (el) {
          const rect = el.getBoundingClientRect();
          setTargetRect(rect);
          // Faire défiler doucement jusqu'à l'élément si nécessaire
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
      }
      setTargetRect(null);
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect);

    return () => {
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [isOpen, currentStep]);

  // Gestion des touches clavier (Flèche droite = Suivant, Flèche gauche = Précédent, Échap = Fermer)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStepIndex, totalSteps]);

  const handleNext = () => {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    if (dontShowAgain) {
      try {
        localStorage.setItem('sigea_joyride_completed', 'true');
        localStorage.setItem(`sigea_joyride_role_${currentUser.role}`, 'true');
      } catch (e) {
        // Ignorer si localStorage désactivé
      }
    }
    onClose();
  };

  const handleClose = () => {
    if (dontShowAgain) {
      try {
        localStorage.setItem('sigea_joyride_completed', 'true');
      } catch (e) {
        // Ignorer
      }
    }
    onClose();
  };

  const handleNavigateStepModule = () => {
    if (currentStep.targetModule) {
      onNavigateToModule(currentStep.targetModule, currentStep.targetSubModule);
    }
  };

  const handleSwitchCategory = (category: TourRoleCategory) => {
    setSelectedCategory(category);
    setCurrentStepIndex(0);

    // Optionnel : si l'utilisateur souhaite tester en activant un profil réel correspondant
    if (onSelectUser) {
      const match = PRESET_USERS.find(u => {
        if (category === 'ENSEIGNANT') return u.role === 'ROLE_ENSEIGNANT';
        if (category === 'INSPECTEUR') return u.role === 'ROLE_ICEP_INSPECTOR';
        if (category === 'DIRECTEUR') return u.role === 'ROLE_ETAB_DIR_PRIMAIRE';
        if (category === 'MINISTRE') return u.role === 'ROLE_MINISTRE';
        if (category === 'PARENT') return u.role === 'ROLE_COMMUNAUTE';
        return u.role === 'ROLE_GOUVERNANCE_SIGEA';
      });
      if (match && match.id !== currentUser.id) {
        onSelectUser(match);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* 1. Backdrop sombre & SVG Cutout pour le Spotlight interactif */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none transition-all duration-300"
        style={{ zIndex: 51 }}
      >
        <defs>
          <mask id="joyride-mask">
            {/* Tout est blanc = opaque (fond sombre) */}
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {/* Trou découpé noir = transparent sur la cible */}
            {targetRect && (
              <rect
                x={Math.max(0, targetRect.left - 8)}
                y={Math.max(0, targetRect.top - 8)}
                width={targetRect.width + 16}
                height={targetRect.height + 16}
                rx="10"
                fill="black"
              />
            )}
          </mask>
        </defs>
        {/* Voile sombre appliqué via le masque */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.72)"
          mask="url(#joyride-mask)"
        />
      </svg>

      {/* Cadre pulsant autour de l'élément cible */}
      {targetRect && (
        <div
          className="absolute pointer-events-none transition-all duration-300 rounded-xl border-2 shadow-2xl z-52 animate-pulse"
          style={{
            left: Math.max(0, targetRect.left - 8),
            top: Math.max(0, targetRect.top - 8),
            width: targetRect.width + 16,
            height: targetRect.height + 16,
            borderColor: theme.colors.accentPrimary,
            boxShadow: `0 0 25px ${theme.colors.accentPrimary}60`
          }}
        />
      )}

      {/* 2. Fenêtre Flottante & Interactive du Tour Joyride */}
      <div 
        className="fixed inset-0 z-53 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            // Clic sur l'arrière-plan
          }
        }}
      >
        <div 
          className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col my-auto transition-all transform animate-in fade-in zoom-in-95 duration-200"
          style={{ maxHeight: '92vh' }}
        >
          {/* En-tête Institutionnel Républicain */}
          <div 
            className="p-4 sm:p-5 text-white flex items-center justify-between relative overflow-hidden"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            {/* Liseré Sahel Décoratif */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#E05A10] via-white to-[#0D8738]"></div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-xs shadow-xs border border-white/20">
                <Compass className="w-5 h-5 text-amber-200 animate-spin-slow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold tracking-widest uppercase bg-white/20 px-2 py-0.5 rounded-full text-white/95">
                    Tour Guidé Interactif · SIGEA Niger
                  </span>
                  <span className="text-[11px] text-amber-200 font-mono hidden sm:inline">
                    Étape {currentStepIndex + 1}/{totalSteps}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white mt-0.5">
                  Présentation des Rôles & Métiers Républicains
                </h2>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              title="Quitter le tour guidé (Échap)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sélecteur de Parcours par Rôle (Enseignant, Inspecteur, Directeur, Ministre, Parent, Admin) */}
          <div className="bg-slate-50 border-b border-slate-200 p-2 sm:p-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase px-2 shrink-0 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-amber-600" />
              Parcours métier :
            </span>

            {(['ENSEIGNANT', 'INSPECTEUR', 'DIRECTEUR', 'MINISTRE', 'PARENT', 'ADMIN'] as TourRoleCategory[]).map(cat => {
              const isSelected = selectedCategory === cat;
              const isCurrentRole = getRoleCategory(currentUser) === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleSwitchCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-800 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {cat === 'ENSEIGNANT' && <GraduationCap className="w-3.5 h-3.5" />}
                  {cat === 'INSPECTEUR' && <ShieldCheck className="w-3.5 h-3.5" />}
                  {cat === 'DIRECTEUR' && <Building className="w-3.5 h-3.5" />}
                  {cat === 'MINISTRE' && <TrendingUp className="w-3.5 h-3.5" />}
                  {cat === 'PARENT' && <HeartHandshake className="w-3.5 h-3.5" />}
                  {cat === 'ADMIN' && <Sliders className="w-3.5 h-3.5" />}
                  <span>{cat.charAt(0) + cat.slice(1).toLowerCase()}</span>
                  {isCurrentRole && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Votre rôle actuel" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Barre de Progression Visuelle */}
          <div className="w-full bg-slate-100 h-1.5 relative overflow-hidden">
            <div 
              className="h-full transition-all duration-300 ease-out"
              style={{ 
                width: `${((currentStepIndex + 1) / totalSteps) * 100}%`,
                backgroundColor: theme.colors.accentPrimary 
              }}
            />
          </div>

          {/* Corps de l'Étape Actuelle */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
            {/* En-tête de l'étape */}
            <div className="flex items-start gap-4">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs border"
                style={{
                  backgroundColor: theme.colors.accentLight,
                  borderColor: theme.colors.accentPrimary + '40'
                }}
              >
                {currentStep.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span 
                    className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md border"
                    style={{
                      backgroundColor: theme.colors.accentLight,
                      color: theme.colors.accentPrimary,
                      borderColor: theme.colors.accentPrimary
                    }}
                  >
                    {currentStep.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Pour : <strong className="text-slate-800">{activeJourney.roleName}</strong>
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {currentStep.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {currentStep.subtitle}
                </p>
              </div>
            </div>

            {/* Description principale */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {currentStep.content}
            </div>

            {/* Points clés ou fonctionnalités métier */}
            {currentStep.bulletPoints && currentStep.bulletPoints.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Fonctionnalités Clés Associées :
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {currentStep.bulletPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Bouton d'action directe pour tester le module */}
            {currentStep.targetModule && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs text-amber-900">
                  <span className="font-bold block">Explorer cette fonctionnalité en direct :</span>
                  <span className="text-[11px] text-amber-700">Basculez directement sur le module sans quitter la visite.</span>
                </div>
                <button
                  type="button"
                  onClick={handleNavigateStepModule}
                  className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {currentStep.callToActionLabel || 'Ouvrir le Module'}
                </button>
              </div>
            )}

            {/* Mention légale & réglementaire */}
            {currentStep.legalReference && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="truncate">
                  Référence : <em className="text-slate-700 font-medium">{currentStep.legalReference}</em>
                </span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-600 shrink-0">
                  Arrêté 0117/MEN
                </span>
              </div>
            )}
          </div>

          {/* Pied de page avec actions et case à cocher "Ne plus afficher" */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none order-2 sm:order-1">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={e => setDontShowAgain(e.target.checked)}
                className="rounded border-slate-300 text-amber-700 focus:ring-amber-600 w-4 h-4 cursor-pointer"
              />
              <span>Ne plus afficher automatiquement au démarrage</span>
            </label>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end order-1 sm:order-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStepIndex === 0}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Précédent
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                style={{ backgroundColor: theme.colors.accentPrimary }}
              >
                {currentStepIndex < totalSteps - 1 ? (
                  <>
                    Suivant
                    <ChevronRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Terminer le Guide
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
