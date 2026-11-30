// Données de la Banque Nationale d'Épreuves Mutualisées et Ressources Didactiques CAPED
// Sous l'égide de la Direction Générale des Enseignements (DGE) & Direction des Examens et Concours (DEXCO / DECO)

export type CycleEpreuve = 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'TECHNIQUE_FPT' | 'FRANCO_ARABE';

export type TypeEpreuve = 'EXAMEN_BLANC_REGIONAL' | 'COMPOSITION_TRIMESTRIELLE' | 'DEVOIR_SURVEILLE' | 'ANNALE_OFFICIELLE_CEP_BEPC_BAC' | 'FICHE_PEDAGOGIQUE_CAPED';

export type DifficulteEpreuve = 'FONDAMENTAL' | 'INTERMEDIAIRE' | 'AVANCE_SELECTIF';

export interface QuestionBanque {
  id: string;
  enonce: string;
  baremePoints: number;
  competenceVisee: string;
  elementsReponse: string;
}

export interface EpreuveHomologuee {
  id: string;
  codeEpreuve: string;
  titre: string;
  cycle: CycleEpreuve;
  classeNiveau: string; // Ex: CM2, 3ème, Terminale D, Terminale A
  matiere: string;
  type: TypeEpreuve;
  anneeSession: string;
  dureeMinutes: number;
  coefficient: number;
  difficulte: DifficulteEpreuve;
  regionOrigine: string;
  inspectionOuEtablissement: string;
  auteurOuCommission: string;
  statutValidation: 'HOMOLOGUE_DGE' | 'VALIDE_INSPECTION_ICEP' | 'PROPOSE_CAPED';
  totalPoints: number;
  resumeContenu: string;
  questions: QuestionBanque[];
  baremeDetaille: string;
  conseilsJury: string;
  telechargementsCount: number;
  dateMiseEnLigne: string;
}

export interface FichePedagogiqueCaped {
  id: string;
  titreLecon: string;
  cycle: CycleEpreuve;
  classe: string;
  discipline: string;
  dureeSeanceMinutes: number;
  objectifsPedagogiques: string[];
  prerequis: string[];
  materielDidactique: string[];
  deroulementEtapes: {
    etape: string;
    dureeMin: number;
    activiteMaitre: string;
    activiteEleves: string;
    modaliteTravail: 'COLLECTIF' | 'GROUPE' | 'INDIVIDUEL';
  }[];
  evaluationFormative: string;
  inspecteurValidateur: string;
}

// Données initiales des épreuves homologuées
export const EPREUVES_HOMOLOGUEES_INITIAL: EpreuveHomologuee[] = [
  {
    id: 'EPR-2026-001',
    codeEpreuve: 'EPR-CEP-MATH-2026-TIL',
    titre: 'Examen Blanc Régional du CEP - Épreuve de Calcul & Raisonnement Mathématique',
    cycle: 'PRIMAIRE',
    classeNiveau: 'CM2',
    matiere: 'Mathématiques',
    type: 'EXAMEN_BLANC_REGIONAL',
    anneeSession: 'Session 2026',
    dureeMinutes: 60,
    coefficient: 3,
    difficulte: 'INTERMEDIAIRE',
    regionOrigine: 'Tillabéri',
    inspectionOuEtablissement: 'ICEP Kollo & Secteur Pédagogique Dantchandou',
    auteurOuCommission: 'Commission Pédagogique Primaire DREN Tillabéri',
    statutValidation: 'HOMOLOGUE_DGE',
    totalPoints: 20,
    resumeContenu: 'Opérations sur les nombres décimaux, calcul d\'intérêts simples, problème de périmètre et clôture d\'un jardin maraîcher sahélien avec retenue d\'eau.',
    questions: [
      {
        id: 'Q-01',
        enonce: 'Opérations : Pose et effectue : a) 47 850,75 + 9 685,4 = ? ; b) 12 500 - 3 748,65 = ? ; c) 456,8 × 37 = ?',
        baremePoints: 6,
        competenceVisee: 'Maîtrise des techniques opératoires sur entiers et décimaux',
        elementsReponse: 'a) 57 536,15 (2 pts) ; b) 8 751,35 (2 pts) ; c) 16 901,6 (2 pts)'
      },
      {
        id: 'Q-02',
        enonce: 'Conversion & Mesures : Convertis dans l\'unité demandée : a) 4,5 km en mètres ; b) 3 500 kg en quintaux ; c) 2,5 ha en m²',
        baremePoints: 4,
        competenceVisee: 'Utilisation correcte du système métrique décimal',
        elementsReponse: 'a) 4 500 m (1 pt) ; b) 35 q (1.5 pt) ; c) 25 000 m² (1.5 pt)'
      },
      {
        id: 'Q-03',
        enonce: 'Problème : Une coopérative maraîchère de Dantchandou possède un champ rectangulaire de 120 m de long sur 80 m de large. 1) Calcule le périmètre du champ. 2) La coopérative décide de le clôturer avec 3 rangs de fil de fer en laissant une ouverture de 4 m pour la barrière. Quelle longueur totale de fil de fer faut-il acheter ? 3) Si le mètre de fil coûte 250 FCFA, quelle est la dépense totale ?',
        baremePoints: 10,
        competenceVisee: 'Résolution méthodique d\'un problème concret de périmètre et de coût',
        elementsReponse: '1) Périmètre = (120 + 80) × 2 = 400 m (3 pts). 2) Longueur pour 1 rang = 400 - 4 = 396 m. Pour 3 rangs = 396 × 3 = 1 188 m de fil (4 pts). 3) Dépense = 1 188 × 250 = 297 000 FCFA (3 pts).'
      }
    ],
    baremeDetaille: 'Notation stricte sur 20 points. Accorder la moitié des points de raisonnement même si le résultat numérique final comporte une erreur de calcul isolée.',
    conseilsJury: 'Insister auprès des candidats sur la clarté de la présentation : colonne des solutions à gauche et colonne des opérations posées à droite.',
    telechargementsCount: 428,
    dateMiseEnLigne: '2026-03-15'
  },
  {
    id: 'EPR-2026-002',
    codeEpreuve: 'EPR-BEPC-FR-2026-MAR',
    titre: 'Composition Harmonisée du BEPC - Épreuve de Dictée & Questions de Français',
    cycle: 'COLLEGE',
    classeNiveau: '3ème',
    matiere: 'Français',
    type: 'COMPOSITION_TRIMESTRIELLE',
    anneeSession: 'Session 2026',
    dureeMinutes: 120,
    coefficient: 3,
    difficulte: 'INTERMEDIAIRE',
    regionOrigine: 'Maradi',
    inspectionOuEtablissement: 'Inspection de l\'Enseignement Secondaire Général (IESG) Maradi',
    auteurOuCommission: 'Cellule d\'Animation Pédagogique de Français (CAPED)',
    statutValidation: 'HOMOLOGUE_DGE',
    totalPoints: 20,
    resumeContenu: 'Texte d\'auteur africain sur la sauvegarde de l\'environnement sahélien, la lutte contre l\'avancée du désert et la Grande Muraille Verte. Questions de compréhension, grammaire et paragraphe d\'argumentation.',
    questions: [
      {
        id: 'Q-01',
        enonce: 'Dictée (10 points) : Texte de 12 lignes extrait de "Le Chant du Sahel". Barème : 1 faute d\'accord = -1 pt ; 1 faute d\'usage = -0.5 pt.',
        baremePoints: 10,
        competenceVisee: 'Orthographe grammaticale et d\'usage',
        elementsReponse: 'Respect rigoureux de la grille officielle de notation de la dictée du BEPC.'
      },
      {
        id: 'Q-02',
        enonce: 'Compréhension & Vocabulaire : 1) Donnez un titre au texte et justifiez-le. 2) Expliquez l\'expression "les arbres sont les boucliers vivants de nos villages". 3) Donnez deux mots de la même famille que "désert".',
        baremePoints: 4,
        competenceVisee: 'Analyse lexicale et compréhension de texte',
        elementsReponse: '1) Titre valorisant le reboisement (1 pt). 2) Explication de l\'effet brise-vent et rétention des sols (2 pts). 3) Désertification, désertique, désertifier (1 pt).'
      },
      {
        id: 'Q-03',
        enonce: 'Grammaire & Maniement de la langue : 1) Analysez la nature et la fonction des propositions dans la phrase suivante : "Quand la première pluie tombe, les cultivateurs rejoignent leurs champs pour semer le mil." 2) Mettez cette phrase au passé composé.',
        baremePoints: 6,
        competenceVisee: 'Analyse syntaxique et conjugaison',
        elementsReponse: '1) "Quand la première pluie tombe" = proposition subordonnée conjonctive, complément circonstanciel de temps de "rejoignent" (2 pts). "les cultivateurs rejoignent leurs champs" = proposition principale (1 pt). "pour semer le mil" = proposition subordonnée infinitive de but (1 pt). 2) Concordance exacte au passé composé (2 pts).'
      }
    ],
    baremeDetaille: 'Dictée notée sur 10, Questions notées sur 10. Total sur 20 points.',
    conseilsJury: 'Veiller à ce que la ponctuation soit bien dictée conformément aux instructions ministérielles.',
    telechargementsCount: 312,
    dateMiseEnLigne: '2026-03-10'
  },
  {
    id: 'EPR-2026-003',
    codeEpreuve: 'EPR-BAC-PC-2026-NIA',
    titre: 'Épreuve Blanche Régionale du Baccalauréat Série D - Sciences Physiques & Chimie',
    cycle: 'LYCEE',
    classeNiveau: 'Terminale D',
    matiere: 'Sciences Physiques & Chimie',
    type: 'ANNALE_OFFICIELLE_CEP_BEPC_BAC',
    anneeSession: 'Session 2026',
    dureeMinutes: 180,
    coefficient: 4,
    difficulte: 'AVANCE_SELECTIF',
    regionOrigine: 'Niamey',
    inspectionOuEtablissement: 'Lycée Kassaï & Complexe Issa Béri',
    auteurOuCommission: 'Collectif des Professeurs de Sciences Physiques de Niamey',
    statutValidation: 'HOMOLOGUE_DGE',
    totalPoints: 20,
    resumeContenu: 'Chimie : Dosage acido-basique d\'un vinaigre local, cinétique chimique. Physique : Mouvement d\'une particule chargée dans un champ magnétique uniforme, oscillateur mécanique et circuit RLC.',
    questions: [
      {
        id: 'Q-01',
        enonce: 'Chimie (6 points) : Étude d\'une solution d\'acide éthanoïque dosée par une solution d\'hydroxyde de sodium. Détermination du point d\'équivalence et du pKa du couple.',
        baremePoints: 6,
        competenceVisee: 'Courbes de titrage et équilibres acido-basiques',
        elementsReponse: 'Exploitation méthodique de la courbe pH-métrique par la méthode des tangentes.'
      },
      {
        id: 'Q-02',
        enonce: 'Physique 1 (7 points) : Mouvement d\'un proton injecté dans un champ magnétique B uniforme avec une vitesse V0 perpendiculaire aux lignes de champ. Trajectoire circulaire uniforme et déflexion magnétique.',
        baremePoints: 7,
        competenceVisee: 'Application de la 2nde Loi de Newton et force de Lorentz',
        elementsReponse: 'Démonstration du caractère plan et circulaire uniforme, calcul du rayon de courbure R = (m.v)/(q.B).'
      },
      {
        id: 'Q-03',
        enonce: 'Physique 2 (7 points) : Circuit RLC série alimenté par un GBF sinusoïdal. Étude de la résonance d\'intensité, facteur de qualité et puissance moyenne consommée.',
        baremePoints: 7,
        competenceVisee: 'Oscillations électriques forcées en régime sinusoïdal',
        elementsReponse: 'Construction de Fresnel, impédance minimale à la résonance Z = R, calcul de la bande passante.'
      }
    ],
    baremeDetaille: 'Notation sur 20 selon les critères DEXCO Niger. Prise en compte rigoureuse des unités SI et des chiffres significatifs.',
    conseilsJury: 'Pénaliser l\'absence d\'unités à hauteur de 0,25 pt par occurrence.',
    telechargementsCount: 580,
    dateMiseEnLigne: '2026-03-02'
  }
];

// Fiches pédagogiques CAPED types
export const FICHES_PEDAGOGIQUES_CAPED_INITIAL: FichePedagogiqueCaped[] = [
  {
    id: 'FICH-CAPED-01',
    titreLecon: 'Calcul : Les fractions simples et les partages équitables au cours moyen',
    cycle: 'PRIMAIRE',
    classe: 'CM1',
    discipline: 'Mathématiques',
    dureeSeanceMinutes: 45,
    objectifsPedagogiques: [
      'Comprendre le concept de fraction comme partage équitable d\'une unité',
      'Identifier le numérateur et le dénominateur',
      'Représenter graphiquement 1/2, 1/4, 3/4 sur des figures géométriques (disque, rectangle)'
    ],
    prerequis: ['Division exacte', 'Notions de moitié et de quart dans la vie quotidienne'],
    materielDidactique: ['Bâtonnets de bois', 'Bandes de papier pliables', 'Craies de couleur', 'Ardoises des élèves'],
    deroulementEtapes: [
      {
        etape: '1. Phase de motivation & révision',
        dureeMin: 5,
        activiteMaitre: 'Pose une situation de départ : partager une galette de mil entre 4 enfants équitablement.',
        activiteEleves: 'Proposent des solutions concrètes et verbalisent la notion de part égale.',
        modaliteTravail: 'COLLECTIF'
      },
      {
        etape: '2. Découverte & manipulation',
        dureeMin: 15,
        activiteMaitre: 'Fait plier une bande de papier en 2, puis en 4 parties égales. Introduit les termes numérateur et dénominateur.',
        activiteEleves: 'Chaque élève plie sa bande de papier et colorie une part pour représenter 1/4.',
        modaliteTravail: 'INDIVIDUEL'
      },
      {
        etape: '3. Synthèse & institutionnalisation',
        dureeMin: 15,
        activiteMaitre: 'Écrit la règle au tableau : le dénominateur indique en combien de parts l\'unité est partagée, le numérateur indique combien de parts on prend.',
        activiteEleves: 'Copient la trace écrite dans le cahier de cours.',
        modaliteTravail: 'COLLECTIF'
      },
      {
        etape: '4. Évaluation formative',
        dureeMin: 10,
        activiteMaitre: 'Dicte 3 fractions à représenter sur les ardoises : 1/2, 2/4, 3/4.',
        activiteEleves: 'Lèvent les ardoises simultanément.',
        modaliteTravail: 'INDIVIDUEL'
      }
    ],
    evaluationFormative: '85% des élèves doivent réussir au moins 2 représentations sur 3.',
    inspecteurValidateur: 'Inspecteur Hamani Soumana (ICEP Kollo)'
  }
];
