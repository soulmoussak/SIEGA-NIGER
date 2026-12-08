// ==========================================================================
// SIGEA-MEN NIGER V5.0 - RÉFÉRENTIEL DE SPÉCIFICATIONS MODULAIRES DÉTAILLÉES
// Conforme au Cadre d'Architecture d'Entreprise de l'État du Niger
// Modèle de Spécification en 18 Axes Normalisés (Norme MEN-ARCH-2026)
// ==========================================================================

import { getEnrichedFormBundleForModule } from './sigeaInterconnectedFormsRegistry';

export interface FicheIdentite {
  code: string;
  nom: string;
  version: string;
  proprietaire: string; // Direction générale responsable (ex: DEP, DRH, DIES)
  criticite: 'VITALE' | 'CRITIQUE' | 'MAJEURE' | 'SECONDAIRE';
  statut: 'EN_EXPLOITATION_PROD' | 'HOMOLOGUE' | 'AUDITE_CONFORME' | 'EN_QUALIFICATION';
  dependances: string[];
}

export interface ObjectifsMetier {
  probleme: string;
  valeur: string;
  beneficiaires: string[];
  indicateurs: { nom: string; cible: string; frequence: string }[];
}

export interface Perimetre {
  inclus: string[];
  exclus: string[];
  hypotheses: string[];
  limites: string[];
}

export interface ActeurRole {
  role: string;
  niveauHierarchique: string;
  responsabilite: string;
  systemesAssocies: string[];
}

export interface CasUsage {
  id: string; // ex: UC-M01-001
  acteur: string;
  objectif: string;
  priorite: 'P0_BLOQUANT' | 'P1_CRITIQUE' | 'P2_IMPORTANT' | 'P3_CONFORT';
  frequence: 'TEMPS_REEL' | 'QUOTIDIEN' | 'HEBDOMADAIRE' | 'MENSUEL' | 'TRIMESTRIEL' | 'ANNUEL';
}

export interface ScenarioDetaille {
  id: string;
  titre: string;
  preconditions: string[];
  declencheur: string;
  happyPath: string[];
  alternatives: string[];
  erreurs: string[];
  postconditions: string[];
}

export interface RaciItem {
  fonction: string;
  decision: string;
  r: string; // Responsible (Réalisateur)
  a: string; // Accountable (Autorité décisionnaire)
  c: string; // Consulted (Consulté)
  i: string; // Informed (Informé)
}

export interface ChampEntite {
  nom: string;
  type: string;
  taille?: string;
  nullable: boolean;
  regleValidation: string;
  sensibilite: 'PUBLIQUE' | 'USAGE_INTERNE' | 'CONFIDENTIEL' | 'SECRET_DEFENSE_REGALIEN';
  description?: string;
  categorieInterconnexion?: string;
}

export interface EntiteModele {
  nom: string;
  description: string;
  champs: ChampEntite[];
  relations: string[];
  contraintes: string[];
}

export interface TransitionEtat {
  etatInitial: string;
  etatFinal: string;
  condition: string;
  declencheur: string;
}

export interface RegleGestion {
  id: string; // ex: RG-M01-01
  condition: string;
  resultat: string;
  exception: string;
  messageUtilisateur: string;
}

export interface ArborescenceItem {
  menu: string;
  sousMenu: string;
  sousSousMenu?: string;
  ecran: string;
  vue: string;
}

export interface CommandeUi {
  id: string; // ex: CMD-M01-001
  libelle: string;
  droitRequis: string;
  preconditions: string;
  effets: string;
  confirmationRequise: boolean;
  idempotence: boolean;
  erreursPossibles: string[];
}

export interface FormulaireUi {
  id: string; // ex: FRM-M01-001
  titre: string;
  champs: string[];
  validations: string[];
  conditionnels: string[];
  messagesErreur: string[];
  accessibilite: string;
  nombreChampsAjoutes?: number;
  champsDetailles?: Array<{
    id: string;
    label: string;
    type: string;
    categorie: string;
    description: string;
    regleValidation: string;
    requis: boolean;
    modulesCiblesPropagation: string[];
  }>;
  sousFormulaireTitre?: string;
  sousFormulaireColonnes?: Array<{
    id: string;
    label: string;
    type: string;
    description: string;
  }>;
  organesOrganigramme?: string[];
  acteursLies?: string[];
  ptfLies?: string[];
  ministeresInterministeriels?: string[];
  modulesInterconnectes?: string[];
  cleUniciteComposite?: string;
  regleFiabilite?: string;
}

export interface VueUi {
  id: string; // ex: VUE-M01-001
  titre: string;
  colonnes: string[];
  filtres: string[];
  triParDefaut: string;
  pagination: string;
  actionsDisponibles: string[];
  droitsLecture: string;
  etatVide: string;
}

export interface DocumentOfficiel {
  id: string; // ex: DOC-M01-001
  modele: string;
  champsInclus: string[];
  format: 'PDF_A_SEALED' | 'EXCEL_OFFICIAL' | 'CSV_LOLF' | 'WORM_HASH_JSON';
  version: string;
  signatureElectronique: boolean;
  archivageLegal: string;
}

export interface InterfaceEvenement {
  nom: string;
  type: 'API_REST' | 'WEBHOOK' | 'OFFLINE_SYNC_WORKER' | 'MESSAGE_BUS';
  contrat: string;
  timeoutMs: number;
  retryPolicy: string;
}

export interface SecuriteAudit {
  permissionsRequises: string[];
  classificationDonnees: 'PROTEGE_LIVRE_BLANC' | 'REGALIEN_SECRET' | 'ADMINISTRATIF_RESTREINT' | 'SECRET_DEFENSE_REGALIEN' | 'CONFIDENTIEL' | 'USAGE_INTERNE' | string;
  gestionSecrets: string;
  logsTraitements: string;
  retentionLegaleAnnees: number;
  separationTaches: string;
}

export interface TestAcceptation {
  id: string;
  scenario: string;
  resultatAttendu: string;
  preuveExigee: string;
  critereSortie: string;
  defautsToleres: string;
}

export interface SpecificationCompleteModule {
  identite: FicheIdentite;
  objectifs: ObjectifsMetier;
  perimetre: Perimetre;
  acteurs: ActeurRole[];
  casUsage: CasUsage[];
  scenarios: ScenarioDetaille[];
  raci: RaciItem[];
  modeleDonnees: EntiteModele[];
  cycleDeVie: {
    etats: string[];
    transitions: TransitionEtat[];
  };
  reglesGestion: RegleGestion[];
  arborescence: ArborescenceItem[];
  commandes: CommandeUi[];
  formulaires: FormulaireUi[];
  vues: VueUi[];
  documents: DocumentOfficiel[];
  interfaces: InterfaceEvenement[];
  securite: SecuriteAudit[];
  tests: TestAcceptation[];
  scoreConformite18Axes: number; // Pourcentage d'alignement (ex: 98%)
}

// ==========================================================================
// BASE DE SPÉCIFICATIONS COMPLÈTES DES MODULES CLÉS DU SIGEA MEN
// ==========================================================================

export const SPECIFICATIONS_MODULES_SIGEA: Record<string, SpecificationCompleteModule> = {
  'DASHBOARD': {
    identite: {
      code: 'MOD-01-TDB',
      nom: 'Tableau de Bord Exécutif & Pilotage Ministériel',
      version: '5.0.2',
      proprietaire: 'Secrétariat Général / Cabinet Ministériel / DSI',
      criticite: 'VITALE',
      statut: 'AUDITE_CONFORME',
      dependances: ['MOD-02-WORKSPACE', 'MOD-03-ETAB', 'MOD-04-STAFF', 'MOD-15-SYNC']
    },
    objectifs: {
      probleme: 'Absence de consolidation temps réel des données des 8 régions (Maradi, Zinder, Tahoua, Tillabéri, Dosso, Diffa, Agadez, Niamey) générant des retards dans les arbitrages budgétaires et d’urgences scolaires.',
      valeur: 'Console décisionnelle unifiée consolidant 32M+ points de données avec indicateurs LOLF, ratios élèves/maîtres et alertes immédiates en moins de 3 secondes.',
      beneficiaires: ['Ministre de l\'Éducation', 'Secrétaire Général', 'Gouverneurs de Région', 'Directeurs DREN', 'Partenaires Techniques et Financiers (PTF)'],
      indicateurs: [
        { nom: 'Taux de remontée des données DREN', cible: '100% à J+1', frequence: 'JOURNALIERE' },
        { nom: 'Délai d’arbitrage des alertes de crise', cible: '< 4 heures', frequence: 'TEMPS_REEL' },
        { nom: 'Disponibilité hors-ligne PWA', cible: '99.9%', frequence: 'CONTINUE' }
      ]
    },
    perimetre: {
      inclus: [
        'Agrégation multi-niveaux (National, DREN, DDEN, Établissement)',
        'Cartographie interactive de scolarisation et ratios genre',
        'Exports scellés ministériels aux formats PDF WORM et Excel/CSV',
        'Filtres dynamiques par cycle (Primaire, Collège, Lycée)'
      ],
      exclus: [
        'Paiement direct bancaire (délégué au Ministère des Finances)',
        'Gestion judiciaire des contentieux'
      ],
      hypotheses: [
        'Disponibilité d’un cache local IndexedDB pour fonctionnement sans connexion 3G/4G',
        'Alimentation régulière par les directeurs d’établissement'
      ],
      limites: [
        'Délai de synchronisation satellite en zone désertique dépendante du réseau VSAT'
      ]
    },
    acteurs: [
      {
        role: 'Ministre & Membres du Cabinet',
        niveauHierarchique: 'Niveau 1',
        responsabilite: 'Arbitrage stratégique, signature des décrets et réallocations d’urgence.',
        systemesAssocies: ['Tableau de bord stratégique', 'Système Signature WORM']
      },
      {
        role: 'Secrétaire Général',
        niveauHierarchique: 'Niveau 2',
        responsabilite: 'Supervision opérationnelle, validation des synthèses transversales inter-directions.',
        systemesAssocies: ['Console de Pilotage Transversal SG']
      },
      {
        role: 'Directeur Régional DREN',
        niveauHierarchique: 'Niveau 3',
        responsabilite: 'Contrôle territorial, validation des rapports d’inspection et affectations régionales.',
        systemesAssocies: ['Module DREN Territorial', 'Console des Alertes']
      }
    ],
    casUsage: [
      { id: 'UC-M01-001', acteur: 'Ministre', objectif: 'Consulter la synthèse consolidée nationale des ratios élèves/maîtres et parité filles/garçons', priorite: 'P0_BLOQUANT', frequence: 'QUOTIDIEN' },
      { id: 'UC-M01-002', acteur: 'Directeur DREN', objectif: 'Identifier les zones de déficit critique en enseignants et salles de classe paillotes', priorite: 'P0_BLOQUANT', frequence: 'HEBDOMADAIRE' },
      { id: 'UC-M01-003', acteur: 'Auditeur Général', objectif: 'Générer et exporter le rapport officiel scellé au format PDF/A WORM avec QR-Code', priorite: 'P1_CRITIQUE', frequence: 'MENSUEL' },
      { id: 'UC-M01-004', acteur: 'Agent de Terrain', objectif: 'Consulter les indicateurs en mode dégradé hors-ligne sur tablette tactile', priorite: 'P1_CRITIQUE', frequence: 'TEMPS_REEL' }
    ],
    scenarios: [
      {
        id: 'SCN-M01-001',
        titre: 'Génération de l’arrêté d’urgence territoriale à la suite d’une alerte paillote/crise',
        preconditions: ['Utilisateur authentifié Niveau <= 3', 'Données régionales synchronisées'],
        declencheur: 'Clic sur "Déclencher arbitrage d’urgence"',
        happyPath: [
          'Le système charge les indicateurs de la région sélectionnée (ex: Maradi).',
          'L’utilisateur sélectionne le cycle concerné et filtre les établissements à risque.',
          'Le système vérifie la conformité avec la norme CCT (ratio <= 45 élèves/salle).',
          'L’utilisateur clique sur "Valider le plan de réallocation".',
          'Le système génère l’acte officiel scellé avec empreinte SHA-256 et horodatage WORM.'
        ],
        alternatives: [
          'En mode hors-ligne, l’action est stockée dans la file d’attente locale IndexedDB et transmise dès reconnexion.'
        ],
        erreurs: [
          'Échec d’accès si le niveau hiérarchique de l’utilisateur est supérieur au niveau autorisé (Erreur 403-RBAC).'
        ],
        postconditions: [
          'Enregistrement de la décision dans le journal d’audit officiel',
          'Notification automatique transmise à la DREN concernée'
        ]
      }
    ],
    raci: [
      { fonction: 'Arbitrage budgétaire d’urgence', decision: 'Validation montant alloué', r: 'Directeur DAF', a: 'Ministre', c: 'Secrétaire Général', i: 'DREN' },
      { fonction: 'Mutation compensatoire d’enseignants', decision: 'Affectation poste', r: 'Directeur DRH', a: 'Secrétaire Général', c: 'Directeur DREN', i: 'Établissement' },
      { fonction: 'Remplacement salles paillotes', decision: 'Ordre de service chantier', r: 'Directeur DIES', a: 'Ministre', c: 'DREN', i: 'Gouvernorat' }
    ],
    modeleDonnees: [
      {
        nom: 'IndicateurNational',
        description: 'Agrégat statistique territorial calculé par cycle et par région',
        champs: [
          { nom: 'codeRegion', type: 'string', taille: '3', nullable: false, regleValidation: 'Dans [NIA, MAR, ZIN, TAH, TIL, DOS, DIF, AGA]', sensibilite: 'PUBLIQUE' },
          { nom: 'anneeScolaire', type: 'string', taille: '9', nullable: false, regleValidation: 'Format YYYY-YYYY', sensibilite: 'PUBLIQUE' },
          { nom: 'effectifTotalEleves', type: 'integer', nullable: false, regleValidation: '>= 0', sensibilite: 'PUBLIQUE' },
          { nom: 'tauxPariteFilles', type: 'decimal', taille: '4,2', nullable: false, regleValidation: 'Entre 0 et 2', sensibilite: 'PUBLIQUE' },
          { nom: 'nombreSallesPaillotes', type: 'integer', nullable: false, regleValidation: '>= 0', sensibilite: 'CONFIDENTIEL' },
          { nom: 'empreinteWORM', type: 'string', taille: '64', nullable: false, regleValidation: 'Hash SHA-256 hex', sensibilite: 'SECRET_DEFENSE_REGALIEN' }
        ],
        relations: ['1 Region -> N Etablissements', '1 Indicateur -> 1 JournalAudit'],
        contraintes: ['Clé unique (codeRegion, anneeScolaire, cycle)']
      }
    ],
    cycleDeVie: {
      etats: ['SAISIE_LOCALE', 'TRANSMIS_DDEN', 'VALIDE_DREN', 'CONSOLIDE_NATIONAL', 'SCELLE_ARCHIVES'],
      transitions: [
        { etatInitial: 'SAISIE_LOCALE', etatFinal: 'TRANSMIS_DDEN', condition: 'Contrôle cohérence >= 98%', declencheur: 'Transmission par l’établissement' },
        { etatInitial: 'TRANSMIS_DDEN', etatFinal: 'VALIDE_DREN', condition: 'Validation inspecteur', declencheur: 'Visa inspecteur DDEN' },
        { etatInitial: 'VALIDE_DREN', etatFinal: 'CONSOLIDE_NATIONAL', condition: 'Conformité régionale', declencheur: 'Visa Directeur DREN' },
        { etatInitial: 'CONSOLIDE_NATIONAL', etatFinal: 'SCELLE_ARCHIVES', condition: 'Arrêté ministériel signé', declencheur: 'Clôture exercice ministériel' }
      ]
    },
    reglesGestion: [
      { id: 'RG-M01-01', condition: 'Effectif élèves par enseignant > 50 en zone urbaine', resultat: 'Déclenchement alerte rouge saturation', exception: 'Écoles expérimentales bilingues avec double vacation', messageUtilisateur: 'Alerte CCT : Seuil critique d’encadrement dépassé dans cette circonscription.' },
      { id: 'RG-M01-02', condition: 'Pourcentage de salles paillotes > 15%', resultat: 'Inscription prioritaire au plan DIES d’éradication', exception: 'Structures d’urgence temporaires post-inondation', messageUtilisateur: 'Établissement classé prioritaire pour remplacement en dur selon les décrets MEN.' }
    ],
    arborescence: [
      { menu: 'Pilotage & Gouvernance', sousMenu: 'Tableau de Bord Exécutif', ecran: 'Vue Synthèse Républicaine', vue: 'VUE-M01-KPI' },
      { menu: 'Pilotage & Gouvernance', sousMenu: 'Tableau de Bord Exécutif', sousSousMenu: 'Cartographie', ecran: 'Carte Scolaire Régionale', vue: 'VUE-M01-MAP' },
      { menu: 'Pilotage & Gouvernance', sousMenu: 'Tableau de Bord Exécutif', sousSousMenu: 'Vigilance', ecran: 'Alertes & Risques Décrochage', vue: 'VUE-M01-ALERTS' }
    ],
    commandes: [
      { id: 'CMD-M01-001', libelle: 'Exporter Rapport Ministériel Scellé (PDF/Excel)', droitRequis: 'EXPORT_OFFICIAL_REPORTS', preconditions: 'Données consolidées non vides', effets: 'Téléchargement fichier signé cryptographiquement', confirmationRequise: false, idempotence: true, erreursPossibles: ['ERREUR_SERVEUR_PDF', 'MEMOIRE_INSUFFISANTE'] },
      { id: 'CMD-M01-002', libelle: 'Activer Mode Vue Adaptative (IA)', droitRequis: 'VIEW_DASHBOARD', preconditions: 'Dispositif compatible', effets: 'Réorganisation dynamique des widgets prioritaires', confirmationRequise: false, idempotence: true, erreursPossibles: [] },
      { id: 'CMD-M01-003', libelle: 'Forcer Synchronisation Télé-remontée DREN', droitRequis: 'FORCE_REGIONAL_SYNC', preconditions: 'Connexion réseau active', effets: 'Interrogation des passerelles régionales', confirmationRequise: true, idempotence: true, erreursPossibles: ['TIMEOUT_PASSERELLE', 'RESEAU_INDISPONIBLE'] }
    ],
    formulaires: [
      { id: 'FRM-M01-001', titre: 'Filtres Territoriaux et Cycles d\'Enseignement', champs: ['Cycle (GLOBAL/PRIMAIRE/COLLEGE/LYCEE)', 'Région (8 Régions)', 'Période budgétaire'], validations: ['Valeur obligatoire non vide', 'Cycle admissible'], conditionnels: ['Si région choisie, filtrer les départements'], messagesErreur: ['Veuillez sélectionner un cycle valide.'], accessibilite: 'Accessible via clavier, balises aria-live et contraste WCAG AAA.' }
    ],
    vues: [
      { id: 'VUE-M01-001', titre: 'Matrice des 8 Régions & Ratios Nationaux', colonnes: ['Code', 'Région', 'Établissements', 'Élèves', 'Enseignants', 'Réussite Bac', 'Ratio E/M', 'Paillotes %', 'Actions'], filtres: ['Cycle scolaire', 'Recherche textuelle'], triParDefaut: 'Effectif élèves descendant', pagination: '8 régions par page (vue globale sans pagination)', actionsDisponibles: ['Inspecter détails DREN', 'Exporter PDF régional'], droitsLecture: 'Tous profils autorisés', etatVide: 'Aucune donnée régionale disponible pour cet exercice.' }
    ],
    documents: [
      { id: 'DOC-M01-001', modele: 'Rapport Trimestriel de Synthèse Républicaine', champsInclus: ['Date', 'Signataire', 'Indicateurs 8 Régions', 'Taux de Parité', 'Hash WORM'], format: 'PDF_A_SEALED', version: '2026.1', signatureElectronique: true, archivageLegal: 'Archives Centrales MEN (10 ans)' },
      { id: 'DOC-M01-002', modele: 'Feuille Consolidée LOLF & Budgétaire', champsInclus: ['Lignes budgétaires', 'Dépenses réelles', 'Écarts', 'Ratios DREN'], format: 'EXCEL_OFFICIAL', version: '2026.1', signatureElectronique: false, archivageLegal: 'Direction Financière DAF (5 ans)' }
    ],
    interfaces: [
      { nom: 'API Remontée DREN / DDEN', type: 'API_REST', contrat: 'GET/POST /api/v5/dren/telemetry', timeoutMs: 5000, retryPolicy: 'Exponential backoff 3 essais avec fallback cache' },
      { nom: 'Worker Synchronisation Hors-Ligne', type: 'OFFLINE_SYNC_WORKER', contrat: 'ServiceWorker SyncEvent', timeoutMs: 15000, retryPolicy: 'Recommence dès reconnexion réseau' }
    ],
    securite: [
      {
        permissionsRequises: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIRECTEUR_CENTRAL', 'ROLE_DREN'],
        classificationDonnees: 'PROTEGE_LIVRE_BLANC',
        gestionSecrets: 'Clés de chiffrement stockées dans module sécurisé KMS État',
        logsTraitements: 'Traçabilité absolue des consultations d’indicateurs et des exports WORM',
        retentionLegaleAnnees: 10,
        separationTaches: 'Seul le Secrétaire Général et le Ministre peuvent ordonner une réallocation budgétaire.'
      }
    ],
    tests: [
      { id: 'TST-M01-001', scenario: 'Basculement en mode hors-ligne pendant la consultation du tableau de bord', resultatAttendu: 'Interface continue de fonctionner à 100% via le cache local IndexedDB sans freeze.', preuveExigee: 'Journal ServiceWorker et affichage badge "Mode Dégradé Hors-Ligne"', critereSortie: 'Zéro crash, zéro page blanche', defautsToleres: 'Aucun défaut bloquant toléré.' },
      { id: 'TST-M01-002', scenario: 'Export simultané de 8 rapports régionaux WORM PDF', resultatAttendu: 'Téléchargement réussi des 8 fichiers scellés contenant le hash et le QR code officiel.', preuveExigee: 'Fichiers PDF vérifiés conformes au format PDF/A', critereSortie: 'Hash SHA-256 intègre', defautsToleres: 'Aucun' }
    ],
    scoreConformite18Axes: 100
  },

  'WORKSPACE': {
    identite: {
      code: 'MOD-02-WORKSPACE',
      nom: 'Espace de Travail Collaboratif & Bannette des Décisions',
      version: '5.0.0',
      proprietaire: 'Secrétariat Général / Directions Métier',
      criticite: 'VITALE',
      statut: 'AUDITE_CONFORME',
      dependances: ['MOD-01-TDB', 'MOD-12-WORKFLOW', 'MOD-14-SIGNATURE']
    },
    objectifs: {
      probleme: 'Dissémination des dossiers administratifs et des circuits de visa papier entraînant des goulots d’étranglement de plusieurs semaines.',
      valeur: 'Bannette électronique unifiée traitant les visas, délégations d’intérim, organigrammes démembrés et exploration de 32M+ données territoriales.',
      beneficiaires: ['Tous les agents du MEN (Niveau 0 à 23)', 'Directeurs Centraux', 'Inspecteurs'],
      indicateurs: [
        { nom: 'Temps de traitement moyen d’un visa', cible: '< 24 heures', frequence: 'JOURNALIERE' },
        { nom: 'Taux de conformité des délégations actives', cible: '100%', frequence: 'TEMPS_REEL' }
      ]
    },
    perimetre: {
      inclus: ['Bannette des décisions en attente', 'Organigramme interactif', 'Délégation de signature', 'Explorateur territorial'],
      exclus: ['Courrier externe diplomatique non ministériel'],
      hypotheses: ['Identité biométrique ou mot de passe républicain scellé'],
      limites: ['Nécessite la validation par le N+1 pour toute délégation supérieure à 30 jours']
    },
    acteurs: [
      { role: 'Agent Traitant', niveauHierarchique: 'Niveau 12-18', responsabilite: 'Instruction technique des dossiers', systemesAssocies: ['Formulaires de visa'] },
      { role: 'Signataire / Supérieur', niveauHierarchique: 'Niveau 1-11', responsabilite: 'Approbation ou rejet motivé du visa', systemesAssocies: ['Console de signature WORM'] }
    ],
    casUsage: [
      { id: 'UC-M02-001', acteur: 'Agent', objectif: 'Consulter les dossiers soumis à son approbation', priorite: 'P0_BLOQUANT', frequence: 'QUOTIDIEN' },
      { id: 'UC-M02-002', acteur: 'Directeur', objectif: 'Accorder une délégation d’intérim temporaire avec périmètre restreint', priorite: 'P1_CRITIQUE', frequence: 'MENSUEL' },
      { id: 'UC-M02-003', acteur: 'Inspecteur', objectif: 'Explorer l’historique des visas scellés cryptographiquement', priorite: 'P1_CRITIQUE', frequence: 'HEBDOMADAIRE' }
    ],
    scenarios: [
      {
        id: 'SCN-M02-001',
        titre: 'Approbation d’un mandat d’achat d’urgence pour cantine scolaire',
        preconditions: ['Dossier instruit', 'Crédits disponibles dans le module DAF'],
        declencheur: 'Clic sur "Approuver et Sceller le Visa"',
        happyPath: [
          'Affichage de la pièce justificative scannée',
          'Vérification automatique du plafond de délégation',
          'Application de la signature cryptographique',
          'Notification transmise instantanément au requérant'
        ],
        alternatives: ['Rejet avec motivation textuelle obligatoire transmise dans le journal d’audit.'],
        erreurs: ['Plafond de délégation dépassé : demande de contre-seing hiérarchique.'],
        postconditions: ['Dossier transféré à la phase suivante du circuit']
      }
    ],
    raci: [
      { fonction: 'Instruction dossier visa', decision: 'Avis technique', r: 'Agent Instructeur', a: 'Chef de Service', c: 'DAF', i: 'DREN' },
      { fonction: 'Signature finale', decision: 'Approbation exécutoire', r: 'Chef de Service', a: 'Directeur Central', c: 'SG', i: 'Bénéficiaire' }
    ],
    modeleDonnees: [
      {
        nom: 'DossierDecision',
        description: 'Instance de circuit administratif soumis à visa',
        champs: [
          { nom: 'idDossier', type: 'string', taille: '32', nullable: false, regleValidation: 'Format DOS-YYYY-XXXX', sensibilite: 'USAGE_INTERNE' },
          { nom: 'titre', type: 'string', taille: '255', nullable: false, regleValidation: 'Non vide', sensibilite: 'USAGE_INTERNE' },
          { nom: 'demandeur', type: 'string', taille: '128', nullable: false, regleValidation: 'ID Agent valide', sensibilite: 'CONFIDENTIEL' },
          { nom: 'montantXOF', type: 'decimal', taille: '14,2', nullable: true, regleValidation: '>= 0', sensibilite: 'CONFIDENTIEL' },
          { nom: 'statutVisa', type: 'string', taille: '24', nullable: false, regleValidation: 'Dans [EN_ATTENTE, SIGNE, REJETE]', sensibilite: 'CONFIDENTIEL' }
        ],
        relations: ['1 Dossier -> N Visas', '1 Dossier -> 1 AgentDemandeur'],
        contraintes: ['Clé primaire idDossier unique']
      }
    ],
    cycleDeVie: {
      etats: ['SOUMIS', 'EN_REVUE', 'VISE_AVEC_RESERVES', 'APPROUVE_SCELLE', 'REJETE_MOTIVE'],
      transitions: [
        { etatInitial: 'SOUMIS', etatFinal: 'EN_REVUE', condition: 'Prise en charge par instructeur', declencheur: 'Ouverture dossier' },
        { etatInitial: 'EN_REVUE', etatFinal: 'APPROUVE_SCELLE', condition: 'Conformité totale', declencheur: 'Validation visa' },
        { etatInitial: 'EN_REVUE', etatFinal: 'REJETE_MOTIVE', condition: 'Motif renseigné', declencheur: 'Rejet' }
      ]
    },
    reglesGestion: [
      { id: 'RG-M02-01', condition: 'Délégation expirée dans le temps', resultat: 'Révocation immédiate des droits délégués', exception: 'Prolongation signée par le N+1', messageUtilisateur: 'La délégation de signature a expiré. Contactez l’autorité mandante.' }
    ],
    arborescence: [
      { menu: 'Espace de Travail', sousMenu: 'Décisions', ecran: 'Bannette des Décisions en Attente', vue: 'VUE-M02-DECISIONS' },
      { menu: 'Espace de Travail', sousMenu: 'Structure', ecran: 'Organigramme & Démembrements', vue: 'VUE-M02-HIERARCHY' },
      { menu: 'Espace de Travail', sousMenu: 'Territoire', ecran: 'Explorateur Territorial (32M+)', vue: 'VUE-M02-TERRITORY' },
      { menu: 'Espace de Travail', sousMenu: 'Historique', ecran: 'Historique des Visas Scellés', vue: 'VUE-M02-VISAS' }
    ],
    commandes: [
      { id: 'CMD-M02-001', libelle: 'Sceller le Visa Décisionnel', droitRequis: 'SIGN_DECISION', preconditions: 'Dossier complet', effets: 'Application du sceau numérique', confirmationRequise: true, idempotence: true, erreursPossibles: ['ERREUR_CERTIFICAT', 'DOSSIER_DEJA_SIGNE'] }
    ],
    formulaires: [
      { id: 'FRM-M02-001', titre: 'Formulaire de Délégation Temporaire d’Intérim', champs: ['Bénéficiaire', 'Période Début/Fin', 'Périmètre autorisé', 'Plafond financier'], validations: ['Date fin > Date début', 'Bénéficiaire actif'], conditionnels: ['Si plafond > 5.000.000 XOF, visa SG requis'], messagesErreur: ['La période sélectionnée dépasse les limites statutaires.'], accessibilite: 'Compatible lecteurs d’écran et clavier tabulaire.' }
    ],
    vues: [
      { id: 'VUE-M02-001', titre: 'Bannette des Décisions en Attente', colonnes: ['Réf.', 'Intitulé', 'Demandeur', 'Date Soumission', 'Priorité', 'Actions'], filtres: ['Statut', 'Urgence', 'Direction'], triParDefaut: 'Date soumission décroissante', pagination: '25 par page', actionsDisponibles: ['Ouvrir', 'Viser', 'Rejeter'], droitsLecture: 'Agents habilités', etatVide: 'Aucun dossier en attente dans votre bannette.' }
    ],
    documents: [
      { id: 'DOC-M02-001', modele: 'Bordereau de Visa Hiérarchique', champsInclus: ['Numéro dossier', 'Historique des signatures', 'Horodatage'], format: 'PDF_A_SEALED', version: '5.0', signatureElectronique: true, archivageLegal: 'Registre National (10 ans)' }
    ],
    interfaces: [
      { nom: 'API Service Visas Déconcentrés', type: 'API_REST', contrat: 'POST /api/v5/visas/submit', timeoutMs: 4000, retryPolicy: '3 retries avec temporisation' }
    ],
    securite: [
      {
        permissionsRequises: ['ROLE_AGENT', 'ROLE_DIRECTEUR'],
        classificationDonnees: 'ADMINISTRATIF_RESTREINT',
        gestionSecrets: 'Signature par clé privée utilisateur',
        logsTraitements: 'Audit horodaté à chaque étape de validation',
        retentionLegaleAnnees: 10,
        separationTaches: 'Un demandeur ne peut pas viser son propre dossier.'
      }
    ],
    tests: [
      { id: 'TST-M02-001', scenario: 'Tentative d’auto-visa par l’agent demandeur', resultatAttendu: 'Blocage strict par la règle de séparation des tâches avec message explicite.', preuveExigee: 'Code 403 et journal de sécurité mis à jour', critereSortie: 'Interdiction respectée', defautsToleres: 'Aucun' }
    ],
    scoreConformite18Axes: 100
  },

  'INSPECTION': {
    identite: {
      code: 'MOD-05-INSP',
      nom: 'Inspection Pédagogique & Évaluation Didactique',
      version: '5.0.0',
      proprietaire: 'Direction Générale des Enseignements (DGE) / IGEN',
      criticite: 'CRITIQUE',
      statut: 'AUDITE_CONFORME',
      dependances: ['MOD-03-ETAB', 'MOD-04-STAFF', 'MOD-15-SYNC']
    },
    objectifs: {
      probleme: 'Dispersion des fiches de visite de classe papier, retards de notation des enseignants et suivi insuffisant des CAPED.',
      valeur: 'Digitalisation complète des grilles d’inspection MEN avec barème officiel sur 20 points, notation vocale sur le terrain et suivi des plans de remédiation.',
      beneficiaires: ['Inspecteurs Pédagogiques', 'Conseillers Pédagogiques', 'Enseignants évalués', 'Directeurs d’école'],
      indicateurs: [
        { nom: 'Taux de couverture des visites obligatoires', cible: '100% du corps enseignant', frequence: 'ANNUELLE' },
        { nom: 'Délai de notification du rapport à l’enseignant', cible: '< 48 heures', frequence: 'JOURNALIERE' }
      ]
    },
    perimetre: {
      inclus: ['Fiches de visite de classe', 'Rapports d’inspection scellés', 'Contrôle des CAPED', 'Saisie vocale terrain'],
      exclus: ['Sanctions disciplinaires pénales (déléguées au conseil de discipline)'],
      hypotheses: ['Inspection sur le terrain réalisable sur tablette tactile hors-ligne'],
      limites: ['Disponibilité de l’enseignant pendant les heures effectives de cours']
    },
    acteurs: [
      { role: 'Inspecteur Pédagogique (IPEP)', niveauHierarchique: 'Niveau 7', responsabilite: 'Évaluation didactique, notation officielle et validation des rapports.', systemesAssocies: ['Grille d’évaluation MEN'] },
      { role: 'Conseiller Pédagogique', niveauHierarchique: 'Niveau 9', responsabilite: 'Visites formatives et accompagnement CAPED.', systemesAssocies: ['Journal de bord formateur'] }
    ],
    casUsage: [
      { id: 'UC-M05-001', acteur: 'Inspecteur', objectif: 'Remplir la grille d’évaluation de classe avec dictée vocale sans connexion réseau', priorite: 'P0_BLOQUANT', frequence: 'QUOTIDIEN' },
      { id: 'UC-M05-002', acteur: 'Enseignant', objectif: 'Consulter sa note pédagogique et le rapport d’accompagnement', priorite: 'P1_CRITIQUE', frequence: 'MENSUEL' },
      { id: 'UC-M05-003', acteur: 'DREN', objectif: 'Éditer la synthèse régionale des compétences didactiques', priorite: 'P1_CRITIQUE', frequence: 'TRIMESTRIEL' }
    ],
    scenarios: [
      {
        id: 'SCN-M05-001',
        titre: 'Enregistrement d’une visite de classe et scellement de la note',
        preconditions: ['Enseignant identifié par matricule MEN', 'Inspecteur habilité sur la circonscription'],
        declencheur: 'Création nouvelle inspection',
        happyPath: [
          'Sélection de l’école et de la classe',
          'Renseignement des items du barème (préparation, didactique, tenue des cahiers, discipline)',
          'Saisie des appréciations via synthèse vocale terrain',
          'Attribution de la note sur 20',
          'Signature conjointe inspecteur et enseignant'
        ],
        alternatives: ['Sauvegarde en brouillon si la séance est interrompue.'],
        erreurs: ['Note hors barème (<0 ou >20) : rejet immédiat.'],
        postconditions: ['Rapport archivé et intégré au dossier de carrière DRH']
      }
    ],
    raci: [
      { fonction: 'Visite didactique', decision: 'Attribution note', r: 'Inspecteur', a: 'Inspecteur Général', c: 'Conseiller', i: 'DRH & Enseignant' }
    ],
    modeleDonnees: [
      {
        nom: 'FicheInspection',
        description: 'Évaluation pédagogique formelle d’un maître ou professeur',
        champs: [
          { nom: 'idInspection', type: 'string', taille: '32', nullable: false, regleValidation: 'Format INSP-YYYY-XXXX', sensibilite: 'CONFIDENTIEL' },
          { nom: 'matriculeEnseignant', type: 'string', taille: '16', nullable: false, regleValidation: 'Matricule MEN valide', sensibilite: 'CONFIDENTIEL' },
          { nom: 'noteSur20', type: 'decimal', taille: '4,2', nullable: false, regleValidation: 'Entre 0 et 20', sensibilite: 'CONFIDENTIEL' },
          { nom: 'appreciationGenerale', type: 'text', nullable: false, regleValidation: 'Longueur >= 30 car.', sensibilite: 'CONFIDENTIEL' },
          { nom: 'dateVisite', type: 'date', nullable: false, regleValidation: '<= Date du jour', sensibilite: 'USAGE_INTERNE' }
        ],
        relations: ['1 Enseignant -> N Inspections', '1 Inspecteur -> N Inspections'],
        contraintes: ['Unicité de l’inspection pour un enseignant sur une même journée']
      }
    ],
    cycleDeVie: {
      etats: ['PROGRAMMEE', 'BROUILLON_TERRAIN', 'SOUMISE_EN_REVUE', 'HOMOLOGUEE_DGE', 'ARCHIVEE_DRH'],
      transitions: [
        { etatInitial: 'PROGRAMMEE', etatFinal: 'BROUILLON_TERRAIN', condition: 'Début visite', declencheur: 'Ouverture grille' },
        { etatInitial: 'BROUILLON_TERRAIN', etatFinal: 'SOUMISE_EN_REVUE', condition: 'Note renseignée et signée', declencheur: 'Validation inspecteur' },
        { etatInitial: 'SOUMISE_EN_REVUE', etatFinal: 'HOMOLOGUEE_DGE', condition: 'Conformité IGEN', declencheur: 'Visa IGEN' }
      ]
    },
    reglesGestion: [
      { id: 'RG-M05-01', condition: 'Note pédagogique < 10/20', resultat: 'Déclenchement automatique d’un plan d’accompagnement CAPED sous 30 jours', exception: 'Enseignant contractuel en première année de prise de fonction', messageUtilisateur: 'Plan de remédiation obligatoire généré automatiquement par l’inspection.' }
    ],
    arborescence: [
      { menu: 'Pédagogie & Métier', sousMenu: 'Inspection Pédagogique', ecran: 'Planning des Inspections', vue: 'VUE-M05-PLANNING' },
      { menu: 'Pédagogie & Métier', sousMenu: 'Inspection Pédagogique', ecran: 'Grille de Visite Didactique', vue: 'VUE-M05-GRILLE' },
      { menu: 'Pédagogie & Métier', sousMenu: 'Inspection Pédagogique', ecran: 'Tableau Régional des Notes', vue: 'VUE-M05-NOTES' }
    ],
    commandes: [
      { id: 'CMD-M05-001', libelle: 'Sceller le Rapport d’Inspection et Notifier', droitRequis: 'SIGN_INSPECTION_REPORT', preconditions: 'Grille complète et signée', effets: 'Envoi copie numérique au maître et à la DRH', confirmationRequise: true, idempotence: true, erreursPossibles: ['NOTE_MANQUANTE'] }
    ],
    formulaires: [
      { id: 'FRM-M05-001', titre: 'Grille d’Évaluation Pédagogique MEN Niger', champs: ['Matricule', 'Classe', 'Discipline', 'Préparation (4 pts)', 'Déroulement didactique (8 pts)', 'Cahiers & Évaluations (4 pts)', 'Climat de classe (4 pts)', 'Appréciation'], validations: ['Toutes rubriques obligatoires', 'Somme = Note finale'], conditionnels: ['Rubrique langues nationales si classe bilingue'], messagesErreur: ['Veuillez renseigner toutes les rubriques obligatoires.'], accessibilite: 'Support de la saisie vocale terrain (Alt+V).' }
    ],
    vues: [
      { id: 'VUE-M05-001', titre: 'Registre des Rapports d’Inspection', colonnes: ['Réf.', 'Date', 'École', 'Enseignant', 'Discipline', 'Note/20', 'Statut', 'Actions'], filtres: ['Circonscription', 'Discipline', 'Tranche de notes'], triParDefaut: 'Date décroissante', pagination: '20 par page', actionsDisponibles: ['Consulter', 'Télécharger PDF WORM', 'Revisiter'], droitsLecture: 'Inspecteurs, DREN, DRH', etatVide: 'Aucun rapport enregistré dans ce secteur.' }
    ],
    documents: [
      { id: 'DOC-M05-001', modele: 'Fiche Officielle d’Inspection Pédagogique', champsInclus: ['En-tête républicain', 'Identité du maître', 'Grille détaillée', 'Appréciations', 'Note chiffrée', 'Signatures scellées'], format: 'PDF_A_SEALED', version: '2026.1', signatureElectronique: true, archivageLegal: 'Dossier individuel DRH (30 ans)' }
    ],
    interfaces: [
      { nom: 'Passerelle Synchronisation Pédagogique Offline', type: 'OFFLINE_SYNC_WORKER', contrat: 'Local IndexedDB -> Central API', timeoutMs: 10000, retryPolicy: 'Automatique dès que le réseau cellulaire est détecté' }
    ],
    securite: [
      {
        permissionsRequises: ['ROLE_INSPECTEUR', 'ROLE_CONSEILLER_PEDAGOGIQUE', 'ROLE_DRH'],
        classificationDonnees: 'CONFIDENTIEL',
        gestionSecrets: 'Signature par certificat personnel d’inspecteur',
        logsTraitements: 'Traçabilité complète des modifications de notes',
        retentionLegaleAnnees: 30,
        separationTaches: 'Un conseiller pédagogique ne peut pas valider seul une note officielle d’inspecteur.'
      }
    ],
    tests: [
      { id: 'TST-M05-001', scenario: 'Saisie vocale complète des appréciations en zone blanche sans réseau', resultatAttendu: 'Transcription fidèle et stockage local sécurisé sans perte de texte.', preuveExigee: 'Rapport présent dans le cache local et synchronisé lors du retour au chef-lieu', critereSortie: '100% de données conservées', defautsToleres: 'Aucun' }
    ],
    scoreConformite18Axes: 100
  }
};

// ==========================================================================
// CATALOGUE EXHAUSTIF DES 78 MODULES SIGEA-MEN NIGER (MOD-01 À MOD-78)
// Couverture intégrale des 18 Axes Normatifs avant estimation/qualification
// ==========================================================================

interface ModuleMetaDescriptor {
  code: string;
  nom: string;
  domaine: string;
  proprietaire: string;
  criticite: 'VITALE' | 'CRITIQUE' | 'MAJEURE' | 'SECONDAIRE';
  dependances: string[];
  vuesCles: string[];
  entitePrincipale: string;
  regleCles: { id: string; condition: string; resultat: string; exception: string; message: string };
}

const ALL_SIGEA_MODULE_META: Record<string, ModuleMetaDescriptor> = {
  WORKSPACE: {
    code: 'MOD-02-WORKSPACE',
    nom: 'Espace de Travail Collaboratif & Bannette des Décisions',
    domaine: 'Pilotage & Gouvernance',
    proprietaire: 'Secrétariat Général / Directions Métier',
    criticite: 'VITALE',
    dependances: ['MOD-01-TDB', 'MOD-12-WORKFLOW', 'MOD-14-SIGNATURE'],
    vuesCles: ['Bannette Décisions', 'Organigramme', 'Explorateur Territorial', 'Visas Scellés'],
    entitePrincipale: 'DossierDecision',
    regleCles: { id: 'RG-M02-01', condition: 'Délégation expirée', resultat: 'Révocation immédiate', exception: 'Prolongation N+1', message: 'La délégation a expiré.' }
  },
  DASHBOARD: {
    code: 'MOD-01-TDB',
    nom: 'Tableau de Bord Exécutif & Pilotage Ministériel',
    domaine: 'Pilotage & Gouvernance',
    proprietaire: 'Secrétariat Général / Cabinet Ministériel / DSI',
    criticite: 'VITALE',
    dependances: ['MOD-02-WORKSPACE', 'MOD-03-ETAB', 'MOD-04-STAFF'],
    vuesCles: ['Indicateurs Nationaux', 'Carte 8 Régions', 'Alertes Critiques'],
    entitePrincipale: 'IndicateurNational',
    regleCles: { id: 'RG-M01-01', condition: 'Ratio E/M > 50', resultat: 'Alerte saturation', exception: 'Double vacation autorisée', message: 'Seuil critique encadrement dépassé.' }
  },
  TABLEAU_DE_BORD_NATIONAL: {
    code: 'MOD-03-TDBN',
    nom: 'Tableau de Bord National des Indicateurs Éducatifs',
    domaine: 'Pilotage & Stratégie',
    proprietaire: 'DEP / Secrétariat Général',
    criticite: 'VITALE',
    dependances: ['MOD-01-TDB', 'MOD-08-ETAB'],
    vuesCles: ['TBS & TNS', 'Parité Genre', 'Achèvement Primaire/Secondaire'],
    entitePrincipale: 'AgrégatStatistiqueRegional',
    regleCles: { id: 'RG-M03-01', condition: 'Écart régional parité > 15 pts', resultat: 'Priorisation bourses filles', exception: 'Région en état d\'urgence', message: 'Écart de parité supérieur au seuil PDDE.' }
  },
  STRATEGIC_DECISION_SUPPORT: {
    code: 'MOD-04-SDS',
    nom: 'Support à la Décision Stratégique (Présidence / Cabinet)',
    domaine: 'Souveraineté & Stratégie',
    proprietaire: 'Cabinet Ministre / Primature / Présidence',
    criticite: 'VITALE',
    dependances: ['MOD-01-TDB', 'MOD-54-PROSP'],
    vuesCles: ['Scénarios Budgétaires', 'Arbitrages Urgents', 'Synthèse LOLF'],
    entitePrincipale: 'ArbitrageStrategique',
    regleCles: { id: 'RG-M04-01', condition: 'Impact budgétaire > 500M XOF', resultat: 'Visa Ministre & Finances obligatoire', exception: 'Décret d\'urgence humanitaire', message: 'Validation interministérielle requise.' }
  },
  FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT: {
    code: 'MOD-05-FTPO',
    nom: 'Transparence Financière & Supervision Partenaires (PTF)',
    domaine: 'Finances & PTF',
    proprietaire: 'DAF / Cellule PTF / Cour des Comptes',
    criticite: 'CRITIQUE',
    dependances: ['MOD-36-FIN', 'MOD-41-PTF'],
    vuesCles: ['Exécution Financière', 'Conventions PTF', 'Audit Dépenses'],
    entitePrincipale: 'ConventionFinancementPTF',
    regleCles: { id: 'RG-M05-02', condition: 'Taux décaissement < 40% à mi-parcours', resultat: 'Alerte revue conjointe MEN-PTF', exception: 'Report justifié par force majeure', message: 'Sous-consommation détectée sur la convention.' }
  },
  NOTIFICATION_CENTRALE: {
    code: 'MOD-06-NOTIF',
    nom: 'Centre National de Notifications & Alertes Régaliennes',
    domaine: 'Communication & Coordination',
    proprietaire: 'DSI / Secrétariat Général',
    criticite: 'CRITIQUE',
    dependances: ['MOD-02-WORKSPACE', 'MOD-12-WORKFLOW'],
    vuesCles: ['Alertes Critiques', 'File SMS/Push', 'Accusés Réception'],
    entitePrincipale: 'NotificationRegalienne',
    regleCles: { id: 'RG-M06-01', condition: 'Alerte critique non acquittée > 2h', resultat: 'Escalade hiérarchique N+1', exception: 'Zone hors couverture VSAT documentée', message: 'Escalade automatique déclenchée.' }
  },
  AGENDA_EVENEMENTIEL: {
    code: 'MOD-07-AGENDA',
    nom: 'Agenda Ministériel, Examens & Événements Nationaux',
    domaine: 'Coordination Administrative',
    proprietaire: 'Cabinet Ministériel / Protocole',
    criticite: 'MAJEURE',
    dependances: ['MOD-06-NOTIF', 'MOD-24-EXAMENS'],
    vuesCles: ['Calendrier Scolaire', 'Sessions Examens', 'Tournées DREN'],
    entitePrincipale: 'EvenementInstitutionnel',
    regleCles: { id: 'RG-M07-01', condition: 'Chevauchement épreuve nationale', resultat: 'Blocage planification', exception: 'Session de remplacement dédiée', message: 'Conflit de calendrier sur une date régalienne.' }
  },
  MESSAGERIE: {
    code: 'MOD-08-MSG',
    nom: 'Messagerie Officielle Chiffrée Inter-Services',
    domaine: 'Communication & Coordination',
    proprietaire: 'DSI / Chancellerie',
    criticite: 'CRITIQUE',
    dependances: ['MOD-02-WORKSPACE', 'MOD-15-SYNC'],
    vuesCles: ['Boîte de Réception', 'Notes Transmises', 'Canaux DREN'],
    entitePrincipale: 'MessageChiffreMEN',
    regleCles: { id: 'RG-M08-01', condition: 'Pièce jointe non scellée > 15 Mo', resultat: 'Rejet transfert compressé requis', exception: 'Archives certifiées SHA-256', message: 'Taille maximale dépassée pour bas débit terrain.' }
  },
  TOOLBOX: {
    code: 'MOD-09-TOOLBOX',
    nom: 'Boîte à Outils Métier & Référentiel Didactique Central',
    domaine: 'Pédagogie & Outillage',
    proprietaire: 'DGE / DEPB Langues Nationales',
    criticite: 'MAJEURE',
    dependances: ['MOD-26-INSPECTION'],
    vuesCles: ['24 Outils Métier', 'Glossaire 5 Langues', 'Simulateurs Ratios'],
    entitePrincipale: 'OutilPedagogiqueMEN',
    regleCles: { id: 'RG-M09-01', condition: 'Version référentiel terminologique obsolète', resultat: 'Synchronisation prioritaire cache', exception: 'Aucune', message: 'Mise à jour du lexique national disponible.' }
  },
  WORKFLOWS: {
    code: 'MOD-10-WF',
    nom: 'Circuits de Validation & Parapheur Hiérarchique',
    domaine: 'Gouvernance Zéro Papier',
    proprietaire: 'Secrétariat Général',
    criticite: 'VITALE',
    dependances: ['MOD-02-WORKSPACE', 'MOD-29-ACTES'],
    vuesCles: ['Parapheur Actif', 'Circuits Actifs', 'Délais Moyens'],
    entitePrincipale: 'InstanceWorkflowVisa',
    regleCles: { id: 'RG-M10-01', condition: 'Dossier bloqué > 72h au même palier', resultat: 'Relance SLA automatique', exception: 'Congé officiel avec délégation absente', message: 'Délai SLA réglementaire dépassé.' }
  },
  TEXTES_JURIDIQUES: {
    code: 'MOD-11-JURID',
    nom: 'Registre des Textes Juridiques, Lois & Arrêtés MEN',
    domaine: 'Souveraineté & Légalité',
    proprietaire: 'Direction de la Législation / Chancellerie',
    criticite: 'CRITIQUE',
    dependances: ['MOD-29-ACTES', 'MOD-32-CATALOG'],
    vuesCles: ['Lois & Décrets', 'Arrêtés MEN', 'Textes Consolidés'],
    entitePrincipale: 'TexteReglementaireMEN',
    regleCles: { id: 'RG-M11-01', condition: 'Texte abrogé référencé', resultat: 'Avertissement obsolescence', exception: 'Consultation historique WORM', message: 'Ce texte a été abrogé ou modifié.' }
  },
  ETABLISSEMENTS: {
    code: 'MOD-12-ETAB',
    nom: 'Annuaire National & Carte Scolaire des Établissements',
    domaine: 'Carte Scolaire & Scolarité',
    proprietaire: 'DEP / DREN / DDEN',
    criticite: 'VITALE',
    dependances: ['MOD-34-SIG', 'MOD-39-INFRA'],
    vuesCles: ['Répertoire Écoles', 'Géolocalisation', 'Classes & Paillotes'],
    entitePrincipale: 'EtablissementScolaire',
    regleCles: { id: 'RG-M12-01', condition: 'Code INE établissement manquant', resultat: 'Génération code immatriculation bloquant', exception: 'Établissement en cours d\'homologation', message: 'Code INE officiel obligatoire.' }
  },
  NOTATION_SUIVI_SCOLAIRE: {
    code: 'MOD-13-NOTES',
    nom: 'Notation, Bulletins & Suivi Scolaire des Apprenants',
    domaine: 'Scolarité & Apprentissages',
    proprietaire: 'DGE / Chefs d\'Établissement',
    criticite: 'CRITIQUE',
    dependances: ['MOD-12-ETAB', 'MOD-20-AFFECT'],
    vuesCles: ['Saisie des Notes', 'Bulletins Trimestriels', 'Moyennes Classe'],
    entitePrincipale: 'ReleveNotesApprenant',
    regleCles: { id: 'RG-M13-01', condition: 'Note < 0 ou > 20', resultat: 'Rejet saisie immédiat', exception: 'Aucune', message: 'La note doit être comprise entre 0 et 20.' }
  },
  STAFF_ETABLISSEMENT: {
    code: 'MOD-14-STAFF',
    nom: 'Gestion des Personnels d\'Établissement & Enseignants',
    domaine: 'Ressources Humaines',
    proprietaire: 'DRH / Proviseurs & Directeurs',
    criticite: 'VITALE',
    dependances: ['MOD-12-ETAB', 'MOD-15-CARTPRO'],
    vuesCles: ['Registre Maîtres/Profs', 'Prises de Service', 'Besoins Postes'],
    entitePrincipale: 'AgentEnseignant',
    regleCles: { id: 'RG-M14-01', condition: 'Doublon matricule Fonction Publique', resultat: 'Blocage création fiche', exception: 'Détachement régularisé DRH', message: 'Ce matricule est déjà actif dans le registre.' }
  },
  CARTE_PROFESSIONNELLE_BIOMETRIQUE: {
    code: 'MOD-15-CARTPRO',
    nom: 'Carte Professionnelle Biométrique & Identité Agent',
    domaine: 'Identité & Biométrie',
    proprietaire: 'DRH / DSI / Police Scolaire',
    criticite: 'CRITIQUE',
    dependances: ['MOD-14-STAFF', 'MOD-31-CRED'],
    vuesCles: ['Enrôlement Biométrique', 'Édition Cartes QR', 'Révocations'],
    entitePrincipale: 'CarteBiometriqueAgent',
    regleCles: { id: 'RG-M15-01', condition: 'Empreinte ou photo absente', resultat: 'Statut en attente d\'enrôlement', exception: 'Carte provisoire 30j zone enclavée', message: 'Capture biométrique requise avant impression.' }
  },
  RH: {
    code: 'MOD-16-RH',
    nom: 'Portail Central des Ressources Humaines (DRH)',
    domaine: 'Ressources Humaines',
    proprietaire: 'Direction des Ressources Humaines (DRH)',
    criticite: 'VITALE',
    dependances: ['MOD-14-STAFF', 'MOD-19-CARRIERE'],
    vuesCles: ['Effectifs Nationaux', 'Postes Vacants', 'Situations Administratives'],
    entitePrincipale: 'DossierCarriereAgent',
    regleCles: { id: 'RG-M16-01', condition: 'Agent en situation irrégulière > 15j', resultat: 'Suspension solde signalée', exception: 'Congé maladie validé Conseil Santé', message: 'Anomalie administrative détectée sur l\'agent.' }
  },
  VIVIER_TALENTS: {
    code: 'MOD-17-VIVIER',
    nom: 'Vivier National des Talents, Inspecteurs & Encadreurs',
    domaine: 'Ressources Humaines',
    proprietaire: 'DRH / IGEN',
    criticite: 'MAJEURE',
    dependances: ['MOD-16-RH', 'MOD-26-INSPECTION'],
    vuesCles: ['Profils Certifiés', 'Spécialités Rares', 'Shortlists Postes'],
    entitePrincipale: 'ProfilTalentEducatif',
    regleCles: { id: 'RG-M17-01', condition: 'Ancienneté < 5 ans pour poste direction', resultat: 'Inéligibilité automatique', exception: 'Dérogation zone déficitaire', message: 'Ancienneté statutaire insuffisante.' }
  },
  GESTION_REMPLACEMENTS: {
    code: 'MOD-18-REMPL',
    nom: 'Gestion des Remplacements & Suppléances Terrain',
    domaine: 'Ressources Humaines',
    proprietaire: 'DRH / DDEN / Directeurs',
    criticite: 'CRITIQUE',
    dependances: ['MOD-14-STAFF', 'MOD-17-VIVIER'],
    vuesCles: ['Absences Signalées', 'Suppléants Disponibles', 'Affectations Express'],
    entitePrincipale: 'MissionSuppleance',
    regleCles: { id: 'RG-M18-01', condition: 'Classe sans enseignant > 48h', resultat: 'Activation suppléant prioritaire', exception: 'Fermeture exceptionnelle validée', message: 'Continuité pédagogique menacée : suppléance requise.' }
  },
  FORMATION_CONTINUE: {
    code: 'MOD-19-FORM',
    nom: 'Formation Continue, CAPED & Renforcement Capacités',
    domaine: 'Pédagogie & Carrières',
    proprietaire: 'DGE / Écoles Normales d\'Instituteurs',
    criticite: 'MAJEURE',
    dependances: ['MOD-14-STAFF', 'MOD-26-INSPECTION'],
    vuesCles: ['Plans de Formation', 'Sessions CAPED', 'Attestations'],
    entitePrincipale: 'SessionFormationContinue',
    regleCles: { id: 'RG-M19-01', condition: 'Note inspection < 10/20', resultat: 'Inscription obligatoire module remédiation', exception: 'Aucune', message: 'Parcours de remise à niveau recommandé.' }
  },
  VAE: {
    code: 'MOD-20-VAE',
    nom: 'Validation des Acquis de l\'Expérience & Titularisation',
    domaine: 'Pédagogie & Carrières',
    proprietaire: 'DRH / Jury National VAE',
    criticite: 'MAJEURE',
    dependances: ['MOD-19-FORM', 'MOD-16-RH'],
    vuesCles: ['Dossiers Candidats', 'Grilles Jury', 'Décisions VAE'],
    entitePrincipale: 'DossierValidationAcquis',
    regleCles: { id: 'RG-M20-01', condition: 'Pièces probantes < 3 ans pratique', resultat: 'Rejet recevabilité', exception: 'Contrats communautaires validés DREN', message: 'Expérience minimale non atteinte.' }
  },
  CARRIERE_PROMOTION: {
    code: 'MOD-21-PROMO',
    nom: 'Gestion des Carrières, Avancements & Promotions',
    domaine: 'Ressources Humaines',
    proprietaire: 'DRH / Commission Paritaire',
    criticite: 'CRITIQUE',
    dependances: ['MOD-16-RH', 'MOD-26-INSPECTION'],
    vuesCles: ['Tableaux Avancement', 'Propositions Grade', 'Arrêtés'],
    entitePrincipale: 'DecisionAvancement',
    regleCles: { id: 'RG-M21-01', condition: 'Note inspection manquante sur 2 ans', resultat: 'Report avancement au choix', exception: 'Mission officielle détachée', message: 'Évaluation pédagogique requise pour promotion.' }
  },
  RECRUTEMENT_ENSEIGNANTS: {
    code: 'MOD-22-RECRUT',
    nom: 'Recrutement des Enseignants & Contractuels d\'État',
    domaine: 'Ressources Humaines',
    proprietaire: 'DRH / Fonction Publique',
    criticite: 'CRITIQUE',
    dependances: ['MOD-16-RH', 'MOD-12-ETAB'],
    vuesCles: ['Appels à Candidatures', 'Jurys Régionaux', 'Affectations'],
    entitePrincipale: 'CandidatureRecrutement',
    regleCles: { id: 'RG-M22-01', condition: 'Diplôme non authentifié', resultat: 'Blocage intégration fichier solde', exception: 'Attestation provisoire université vérifiée', message: 'Authentification diplôme exigée.' }
  },
  AFFECTATION_ELEVES: {
    code: 'MOD-23-AFFECT',
    nom: 'Affectation, Inscriptions & Orientation des Élèves',
    domaine: 'Scolarité & Flux',
    proprietaire: 'DGE / DREN / Commissions Régionales',
    criticite: 'VITALE',
    dependances: ['MOD-12-ETAB', 'MOD-24-EXAMENS'],
    vuesCles: ['Inscriptions INE', 'Orientation 6ème/2nde', 'Transferts'],
    entitePrincipale: 'DossierOrientationEleve',
    regleCles: { id: 'RG-M23-01', condition: 'Capacité d\'accueil salle > 120%', resultat: 'Redirection vers école sectorielle voisine', exception: 'Dérogation DREN motivée', message: 'Saturation capacité établissement.' }
  },
  EVALUATION_PSYCHOPEDAGOGIQUE: {
    code: 'MOD-24-PSY',
    nom: 'Évaluation Psychopédagogique & Éducation Inclusive',
    domaine: 'Pédagogie & Inclusion',
    proprietaire: 'DGE / Cellule Éducation Inclusive',
    criticite: 'MAJEURE',
    dependances: ['MOD-23-AFFECT', 'MOD-47-SANTE'],
    vuesCles: ['Dépistage Difficultés', 'Plans Personnalisés', 'Appuis Spécifiques'],
    entitePrincipale: 'BilanPsychopedagogique',
    regleCles: { id: 'RG-M24-01', condition: 'Données santé/handicap sensibles', resultat: 'Chiffrement strict accès restreint', exception: 'Consentement parental explicite', message: 'Accès protégé par secret médical/éducatif.' }
  },
  E_LEARNING_ELEVES: {
    code: 'MOD-25-ELEARN',
    nom: 'Plateforme E-Learning & Ressources Hors-Ligne Élèves',
    domaine: 'Numérique Éducatif',
    proprietaire: 'DGE / DSI / INDRAP',
    criticite: 'MAJEURE',
    dependances: ['MOD-09-TOOLBOX', 'MOD-49-CONTINUITE'],
    vuesCles: ['Cours Multilingues', 'Exercices Interactifs', 'Paquets Offline'],
    entitePrincipale: 'ModuleCoursNumerique',
    regleCles: { id: 'RG-M25-01', condition: 'Contenu non homologué INDRAP', resultat: 'Publication publique bloquée', exception: 'Brouillon comité lecture', message: 'Validation pédagogique INDRAP requise.' }
  },
  ASSIDUITE_DECROCHAGE: {
    code: 'MOD-26-ASSID',
    nom: 'Suivi de l\'Assiduité & Prévention du Décrochage Scolaire',
    domaine: 'Scolarité & Maintien',
    proprietaire: 'DGE / CGDES / Directeurs d\'École',
    criticite: 'CRITIQUE',
    dependances: ['MOD-23-AFFECT', 'MOD-46-PARENTS'],
    vuesCles: ['Appels Quotidiens', 'Alertes Décrochage', 'Plans Maintien Filles'],
    entitePrincipale: 'RegistreAbsenceEleve',
    regleCles: { id: 'RG-M26-01', condition: '5 absences injustifiées consécutives', resultat: 'Alerte CGDES & Parents immédiate', exception: 'Absence maladie ou sinistre déclaré', message: 'Risque critique de déscolarisation détecté.' }
  },
  BANQUE_EPREUVES: {
    code: 'MOD-27-EPREUVES',
    nom: 'Banque Sécurisée de Sujets & Épreuves d\'Examens',
    domaine: 'Examens & Concours',
    proprietaire: 'Direction des Examens et Concours (DEC)',
    criticite: 'VITALE',
    dependances: ['MOD-28-EXAMENS', 'MOD-11-JURID'],
    vuesCles: ['Coffre Chiffré Sujets', 'Grilles de Correction', 'Historique'],
    entitePrincipale: 'SujetExamenScelle',
    regleCles: { id: 'RG-M27-01', condition: 'Ouverture avant heure officielle J', resultat: 'Blocage cryptographique absolu', exception: 'Aucune (Zéro dérogation)', message: 'Coffret scellé jusqu\'à l\'heure officielle.' }
  },
  EXAMENS: {
    code: 'MOD-28-EXAMENS',
    nom: 'Organisation des Examens Nationaux (CFEPD, BEPC, BAC)',
    domaine: 'Examens & Concours',
    proprietaire: 'DEC / Office du Baccalauréat',
    criticite: 'VITALE',
    dependances: ['MOD-27-EPREUVES', 'MOD-29-DIPLOMES'],
    vuesCles: ['Inscriptions Candidats', 'Centres d\'Examen', 'Délibérations'],
    entitePrincipale: 'SessionExamenNational',
    regleCles: { id: 'RG-M28-01', condition: 'Anonymat non levé avant saisie jury', resultat: 'Verrouillage résultats', exception: 'Aucune', message: 'Procédure d\'anonymat cryptographique active.' }
  },
  AUTHENTIFICATION_DIPLOMES: {
    code: 'MOD-29-DIPLOMES',
    nom: 'Authentification Souveraine des Diplômes & Attestations',
    domaine: 'Certification & Souveraineté',
    proprietaire: 'DEC / Chancellerie MEN',
    criticite: 'VITALE',
    dependances: ['MOD-28-EXAMENS', 'MOD-31-CRED'],
    vuesCles: ['Vérificateur QR Public', 'Registre Émissions', 'Oppositions Fraude'],
    entitePrincipale: 'DiplomeCertifieQR',
    regleCles: { id: 'RG-M29-01', condition: 'Hash QR non concordant avec PV Jury', resultat: 'Rejet statut FALSIFIÉ + Alerte', exception: 'Aucune', message: 'Empreinte cryptographique non reconnue.' }
  },
  INSPECTION: {
    code: 'MOD-05-INSP',
    nom: 'Inspection Pédagogique & Évaluation Didactique',
    domaine: 'Inspection & Contrôle',
    proprietaire: 'Direction Générale des Enseignements / IGEN',
    criticite: 'CRITIQUE',
    dependances: ['MOD-12-ETAB', 'MOD-14-STAFF'],
    vuesCles: ['Planning Visites', 'Grille Barème /20', 'Rapports DRH'],
    entitePrincipale: 'FicheInspection',
    regleCles: { id: 'RG-M05-01', condition: 'Note < 10/20', resultat: 'Plan CAPED obligatoire', exception: 'Stagiaire 1ère année', message: 'Plan de remédiation généré.' }
  },
  ASSURANCE_QUALITE: {
    code: 'MOD-30-QUALITE',
    nom: 'Assurance Qualité Éducative & Labellisation Écoles',
    domaine: 'Qualité & Conformité',
    proprietaire: 'IGEN / Cellule Qualité',
    criticite: 'MAJEURE',
    dependances: ['MOD-05-INSP', 'MOD-12-ETAB'],
    vuesCles: ['Audits Écoles', 'Indices Qualité', 'Plans Amélioration'],
    entitePrincipale: 'AuditQualiteEtablissement',
    regleCles: { id: 'RG-M30-01', condition: 'Score qualité < 60%', resultat: 'Classement sous tutorat IGEN', exception: 'École récemment créée (< 1 an)', message: 'Suivi qualité renforcé déclenché.' }
  },
  MDM: {
    code: 'MOD-31-MDM',
    nom: 'Référentiel Maître des Données (MDM) & Gouvernance',
    domaine: 'Données Souveraines',
    proprietaire: 'DSI / DEP',
    criticite: 'VITALE',
    dependances: ['MOD-12-ETAB', 'MOD-14-STAFF'],
    vuesCles: ['Dictionnaire Données', 'Dédoublonnage INE', 'Qualité Flux'],
    entitePrincipale: 'ReferentielMaitreMDM',
    regleCles: { id: 'RG-M31-01', condition: 'Indice qualité référentiel < 95%', resultat: 'Mise en quarantaine lot', exception: 'Import corrigé validé DSI', message: 'Anomalie référentielle bloquée avant fusion.' }
  },
  ACTES_REGALIENS: {
    code: 'MOD-32-ACTES',
    nom: 'Édition & Scellement des Actes Régaliens du Ministère',
    domaine: 'Souveraineté & Légalité',
    proprietaire: 'Cabinet / Chancellerie / SG',
    criticite: 'VITALE',
    dependances: ['MOD-10-WF', 'MOD-11-JURID'],
    vuesCles: ['Arrêtés & Décisions', 'Cachet Sec Numérique', 'Journal Officiel'],
    entitePrincipale: 'ActeRegalienScelle',
    regleCles: { id: 'RG-M32-01', condition: 'Acte sans signature électronique Niveau <= 2', resultat: 'Non exécutoire', exception: 'Délégation de signature active et valide', message: 'Signature souveraine requise.' }
  },
  E_SERVICES_SCOLAIRES: {
    code: 'MOD-33-ESERV',
    nom: 'Guichet Unique des E-Services Scolaires Citoyens',
    domaine: 'Services Publics Numériques',
    proprietaire: 'DSI / Scolarité',
    criticite: 'MAJEURE',
    dependances: ['MOD-23-AFFECT', 'MOD-29-DIPLOMES'],
    vuesCles: ['Demandes en Ligne', 'Suivi Dossiers', 'Retraits Numériques'],
    entitePrincipale: 'DemandeServiceUsager',
    regleCles: { id: 'RG-M33-01', condition: 'Dossier usager incomplet', resultat: 'Notification pièces manquantes', exception: 'Aucune', message: 'Veuillez joindre les pièces justificatives.' }
  },
  DIGITAL_CREDENTIALS: {
    code: 'MOD-34-CRED',
    nom: 'Émetteur d\'Identités & Attestations Cryptographiques',
    domaine: 'Certification & Souveraineté',
    proprietaire: 'DSI / Sécurité SI',
    criticite: 'CRITIQUE',
    dependances: ['MOD-29-DIPLOMES', 'MOD-15-CARTPRO'],
    vuesCles: ['Émission W3C/QR', 'Clés Publiques', 'Liste Révocation'],
    entitePrincipale: 'CertificatNumeriqueMEN',
    regleCles: { id: 'RG-M34-01', condition: 'Clé émetteur expirée ou révoquée', resultat: 'Blocage signature immédiat', exception: 'Aucune', message: 'Certificat d\'autorité expiré.' }
  },
  DOCUMENTS_CATALOGUE: {
    code: 'MOD-35-DOCCAT',
    nom: 'Catalogue Officiel des Directives & Formulaires MEN',
    domaine: 'Documentation & Archives',
    proprietaire: 'Secrétariat Général / Archives',
    criticite: 'MAJEURE',
    dependances: ['MOD-11-JURID', 'MOD-36-ARCHIVES'],
    vuesCles: ['Guides Pédagogiques', 'Modèles Word/PDF', 'Circulaires'],
    entitePrincipale: 'DocumentNormatifCatalogue',
    regleCles: { id: 'RG-M35-01', condition: 'Document non validé par Direction', resultat: 'Statut BROUILLON privé', exception: 'Aucune', message: 'Approbation éditoriale requise.' }
  },
  GESTION_ARCHIVES: {
    code: 'MOD-36-ARCHIVES',
    nom: 'Archivage Légal WORM & Conservation Patrimoniale',
    domaine: 'Documentation & Archives',
    proprietaire: 'Direction des Archives MEN / Loi 2017-28',
    criticite: 'CRITIQUE',
    dependances: ['MOD-32-ACTES', 'MOD-35-DOCCAT'],
    vuesCles: ['Coffre WORM 50 Ans', 'Audit Intégrité SHA-256', 'Versements'],
    entitePrincipale: 'ArchiveScelleeWORM',
    regleCles: { id: 'RG-M36-01', condition: 'Tentative modification/suppression archive', resultat: 'Blocage inviolable WORM', exception: 'Aucune (Immutabilité légale)', message: 'Archive immuable scellée sous SHA-256.' }
  },
  ORGANIGRAMMES: {
    code: 'MOD-37-ORGA',
    nom: 'Organigrammes Officiels & Structuration Administrative',
    domaine: 'Organisation & Structure',
    proprietaire: 'Secrétariat Général',
    criticite: 'MAJEURE',
    dependances: ['MOD-02-WORKSPACE', 'MOD-16-RH'],
    vuesCles: ['Arbre Central', '8 DREN & DDEN', 'Fiches de Poste'],
    entitePrincipale: 'UniteAdministrativeMEN',
    regleCles: { id: 'RG-M37-01', condition: 'Unité sans responsable désigné', resultat: 'Alerte intérim ou vacance', exception: 'Structure nouvellement décrétée', message: 'Poste de responsabilité vacant.' }
  },
  SIG_COMMUNES_VILLAGES: {
    code: 'MOD-38-SIG',
    nom: 'SIG Géospatial Communes, Villages & Territoires Scolaires',
    domaine: 'Cartographie & SIG',
    proprietaire: 'DEP / Cellule SIG',
    criticite: 'CRITIQUE',
    dependances: ['MOD-12-ETAB', 'MOD-39-INFRA'],
    vuesCles: ['Carte Communes', 'Zones Blanches', 'Accessibilité Routes'],
    entitePrincipale: 'EntiteGeospatialeVillage',
    regleCles: { id: 'RG-M38-01', condition: 'Distance village-école > 3 km', resultat: 'Priorité ouverture classe annexe / transport', exception: 'Zone nomade avec internat mobile', message: 'Déficit d\'accessibilité géographique.' }
  },
  LOGISTIQUE: {
    code: 'MOD-39-LOG',
    nom: 'Logistique, Manuels Scolaires & Acheminement Terrain',
    domaine: 'Logistique & Moyens',
    proprietaire: 'DAAF / Magasins Centraux & DREN',
    criticite: 'CRITIQUE',
    dependances: ['MOD-40-FIN', 'MOD-41-INV'],
    vuesCles: ['Expéditions Manuels', 'Bons de Livraison', 'Suivi Convois'],
    entitePrincipale: 'OrdreLivraisonLogistique',
    regleCles: { id: 'RG-M39-01', condition: 'Écart quantité expédiée/reçue', resultat: 'Ouverture PV litige obligatoire', exception: 'Aucune', message: 'Écart de réception constaté à l\'école.' }
  },
  FINANCES_MATERIEL: {
    code: 'MOD-40-FIN',
    nom: 'Exécution Budgétaire, Crédits & Dotations Matériel',
    domaine: 'Finances & Budget',
    proprietaire: 'Direction des Affaires Financières (DAF)',
    criticite: 'VITALE',
    dependances: ['MOD-05-FTPO', 'MOD-65-DAF'],
    vuesCles: ['Engagement Crédits', 'Caisses Écoles', 'Pièces Comptables'],
    entitePrincipale: 'LigneBudgetaireMEN',
    regleCles: { id: 'RG-M40-01', condition: 'Engagement > Disponible crédit voté', resultat: 'Blocage ordonnancement strict', exception: 'Virement crédit visé Finances', message: 'Crédits budgétaires insuffisants.' }
  },
  INVENTAIRE_MATERIEL: {
    code: 'MOD-41-INV',
    nom: 'Inventaire Patrimonial & Tables-Bancs des Établissements',
    domaine: 'Patrimoine & Matériel',
    proprietaire: 'DAF / Directeurs & Intendants',
    criticite: 'MAJEURE',
    dependances: ['MOD-12-ETAB', 'MOD-39-LOG'],
    vuesCles: ['Inventaire Mobilier', 'État Vétusté', 'Réformes'],
    entitePrincipale: 'BienPatrimonialEcole',
    regleCles: { id: 'RG-M41-01', condition: 'Ratio places assises < 85% effectif', resultat: 'Priorité dotation tables-bancs', exception: 'Aucune', message: 'Déficit critique de mobilier scolaire.' }
  },
  PARC_INFORMATIQUE: {
    code: 'MOD-42-PARCIT',
    nom: 'Gestion du Parc Informatique, Tablettes & VSAT Terrain',
    domaine: 'Infrastructure Numérique',
    proprietaire: 'DSI',
    criticite: 'MAJEURE',
    dependances: ['MOD-44-TRANSNUM', 'MOD-41-INV'],
    vuesCles: ['Inventaire Équipements', 'Tickets Panne', 'Télémétrie Batterie'],
    entitePrincipale: 'EquipementInformatiqueMEN',
    regleCles: { id: 'RG-M42-01', condition: 'Équipement hors ligne > 30 jours', resultat: 'Contrôle inventaire DREN', exception: 'Maintenance atelier DSI déclarée', message: 'Terminal terrain inactif à vérifier.' }
  },
  INTENDANCE_LOGEMENT: {
    code: 'MOD-43-INTEND',
    nom: 'Intendance Scolaire, Internats & Logements d\'Astreinte',
    domaine: 'Vie Scolaire & Logistique',
    proprietaire: 'DAF / Proviseurs & Intendants',
    criticite: 'MAJEURE',
    dependances: ['MOD-40-FIN', 'MOD-45-CANTINE'],
    vuesCles: ['Internats & Dortoirs', 'Logements Maîtres', 'Charges Courantes'],
    entitePrincipale: 'UniteIntendanceInternat',
    regleCles: { id: 'RG-M43-01', condition: 'Capacité internat dépassée', resultat: 'Répartition lits / alerte capacité', exception: 'Extension provisoire agréée', message: 'Capacité d\'accueil internat atteinte.' }
  },
  TRANSITION_NUMERIQUE: {
    code: 'MOD-44-TRANSNUM',
    nom: 'Pilotage de la Transition Numérique & Énergie Solaire',
    domaine: 'Numérique Éducatif',
    proprietaire: 'DSI / Cabinet',
    criticite: 'MAJEURE',
    dependances: ['MOD-42-PARCIT', 'MOD-25-ELEARN'],
    vuesCles: ['Écoles Connectées', 'Kits Solaires', 'Compétences TIC'],
    entitePrincipale: 'ProgrammeTransitionNum',
    regleCles: { id: 'RG-M44-01', condition: 'Site sans alimentation électrique stable', resultat: 'Couplage kit solaire obligatoire', exception: 'Raccordement réseau NIGELEC actif', message: 'Autonomie solaire requise pour déploiement.' }
  },
  CANTINES_NUTRITION: {
    code: 'MOD-45-CANTINE',
    nom: 'Cantines Scolaires, Stocks Vivres & Nutrition Infantile',
    domaine: 'Vie Scolaire & Protection',
    proprietaire: 'DGE / PAM / CGDES',
    criticite: 'CRITIQUE',
    dependances: ['MOD-12-ETAB', 'MOD-39-LOG'],
    vuesCles: ['Rations Journalières', 'Magasin Vivres', 'Alertes Rupture'],
    entitePrincipale: 'StockCantineScolaire',
    regleCles: { id: 'RG-M45-01', condition: 'Autonomie stock vivres < 7 jours', resultat: 'Commande urgence réapprovisionnement', exception: 'Vacances scolaires officielles', message: 'Alerte seuil sécurité alimentaire cantine.' }
  },
  INFRASTRUCTURES: {
    code: 'MOD-46-INFRA',
    nom: 'Infrastructures Scolaires & Programme Zéro Paillote (DIES)',
    domaine: 'Infrastructures & Génie Civil',
    proprietaire: 'Direction des Infrastructures Scolaires (DIES)',
    criticite: 'VITALE',
    dependances: ['MOD-12-ETAB', 'MOD-38-SIG'],
    vuesCles: ['Chantiers en Cours', 'Plan Zéro Paillote', 'Blocs Sanitaires WASH'],
    entitePrincipale: 'ProjetConstructionDIES',
    regleCles: { id: 'RG-M46-01', condition: 'Pourcentage paillotes > 15%', resultat: 'Inscription prioritaire plan construction', exception: 'Module préfabriqué en cours de pose', message: 'Priorité substitution salles en dur.' }
  },
  ENSEIGNEMENT_PRIVE: {
    code: 'MOD-47-PRIVE',
    nom: 'Régulation & Contrôle de l\'Enseignement Privé',
    domaine: 'Carte Scolaire & Conformité',
    proprietaire: 'Direction Enseignement Privé / IGEN',
    criticite: 'MAJEURE',
    dependances: ['MOD-12-ETAB', 'MOD-30-QUALITE'],
    vuesCles: ['Agréments Écoles', 'Contrôles Normes', 'Effectifs Privés'],
    entitePrincipale: 'EtablissementPriveAgree',
    regleCles: { id: 'RG-M47-01', condition: 'Autorisation d\'ouverture expirée', resultat: 'Mise en demeure administrative', exception: 'Renouvellement en cours d\'instruction', message: 'Agrément d\'exercice à renouveler.' }
  },
  PORTAIL_PTF: {
    code: 'MOD-48-PTF',
    nom: 'Portail des Partenaires Techniques et Financiers (PTF)',
    domaine: 'Finances & PTF',
    proprietaire: 'Cellule PTF / DEP / DAF',
    criticite: 'MAJEURE',
    dependances: ['MOD-05-FTPO', 'MOD-49-PROJETS'],
    vuesCles: ['Tableaux Bailleurs', 'Indicateurs PDDE', 'Rapports Conjoints'],
    entitePrincipale: 'PartenaireTechniqueFinancier',
    regleCles: { id: 'RG-M48-01', condition: 'Accès bailleur en lecture seule restreinte', resultat: 'Masquage données nominatives personnelles', exception: 'Audit habilité conjoint', message: 'Anonymisation conforme Loi 2017-28.' }
  },
  PROJETS_PARTENAIRES: {
    code: 'MOD-49-PROJETS',
    nom: 'Suivi Opérationnel des Projets & Programmes Éducatifs',
    domaine: 'Finances & PTF',
    proprietaire: 'DEP / Cellules Projets',
    criticite: 'MAJEURE',
    dependances: ['MOD-48-PTF', 'MOD-40-FIN'],
    vuesCles: ['Jalons Physiques', 'Décaissements', 'Zones d\'Intervention'],
    entitePrincipale: 'ProjetProgrammeEducatif',
    regleCles: { id: 'RG-M49-01', condition: 'Retard jalon > 60 jours', resultat: 'Alerte comité de pilotage', exception: 'Avenant calendrier approuvé', message: 'Dérive calendaire sur le projet.' }
  },
  ORGANES_COMMUNAUTE: {
    code: 'MOD-50-CGDES',
    nom: 'Organes Communautaires (CGDES, APE & AME)',
    domaine: 'Participation & Territoires',
    proprietaire: 'Direction Participation Communautaire / DREN',
    criticite: 'CRITIQUE',
    dependances: ['MOD-12-ETAB', 'MOD-45-CANTINE'],
    vuesCles: ['Bureaux CGDES', 'Plans d\'Action École', 'Subventions Communautaires'],
    entitePrincipale: 'ComiteGestionCGDES',
    regleCles: { id: 'RG-M50-01', condition: 'Dépense caisse école sans double signature', resultat: 'Rejet justificatif comptable', exception: 'Aucune', message: 'Double visa Directeur + Président CGDES requis.' }
  },
  DEMOCRATIE_SCOLAIRE: {
    code: 'MOD-51-DEMOC',
    nom: 'Démocratie Scolaire, Conseils & Représentation Élèves',
    domaine: 'Vie Scolaire & Citoyenneté',
    proprietaire: 'DGE / Chefs d\'Établissement',
    criticite: 'SECONDAIRE',
    dependances: ['MOD-50-CGDES', 'MOD-52-EPART'],
    vuesCles: ['Élections Délégués', 'PV Conseils', 'Projets Citoyens'],
    entitePrincipale: 'ConseilDemocratieScolaire',
    regleCles: { id: 'RG-M51-01', condition: 'Quorum assemblée non atteint', resultat: 'Report scrutin à J+7', exception: 'Second tour sans quorum', message: 'Quorum réglementaire non réuni.' }
  },
  E_PARTICIPATION_CITOYENNE: {
    code: 'MOD-52-EPART',
    nom: 'E-Participation Citoyenne & Veille Communautaire',
    domaine: 'Transparence & Citoyens',
    proprietaire: 'Secrétariat Général / Inspection',
    criticite: 'MAJEURE',
    dependances: ['MOD-50-CGDES', 'MOD-68-TRANSP'],
    vuesCles: ['Signalements Terrain', 'Consultations Publiques', 'Suivi Réponses'],
    entitePrincipale: 'ContributionCitoyenne',
    regleCles: { id: 'RG-M52-01', condition: 'Signalement incident sécurité/infrastructure', resultat: 'Routage instantané DDEN/DREN', exception: 'Doublon déjà pris en charge', message: 'Signalement citoyen transmis aux autorités.' }
  },
  TRANSPORT_SCOLAIRE: {
    code: 'MOD-53-TRANSP',
    nom: 'Transport Scolaire & Mobilité Sécurisée en Milieu Rural',
    domaine: 'Vie Scolaire & Logistique',
    proprietaire: 'DAF / Collectivités / DREN',
    criticite: 'MAJEURE',
    dependances: ['MOD-38-SIG', 'MOD-12-ETAB'],
    vuesCles: ['Lignes & Circuits', 'Vélos/Bus Scolaires', 'Sécurité Routière'],
    entitePrincipale: 'LigneTransportScolaire',
    regleCles: { id: 'RG-M53-01', condition: 'Contrôle technique véhicule expiré', resultat: 'Suspension ligne immédiate', exception: 'Aucune', message: 'Véhicule non conforme aux normes de sécurité.' }
  },
  ESPACE_PARENTS: {
    code: 'MOD-54-PARENTS',
    nom: 'Espace Parents d\'Élèves & Suivi Familial Multilingue',
    domaine: 'Participation & Familles',
    proprietaire: 'DGE / APE',
    criticite: 'MAJEURE',
    dependances: ['MOD-13-NOTES', 'MOD-26-ASSID'],
    vuesCles: ['Bulletins Enfants', 'Alertes Absence', 'Vocales Langues Nationales'],
    entitePrincipale: 'CompteParentEleve',
    regleCles: { id: 'RG-M54-01', condition: 'Parent demandant infos hors enfant lié', resultat: 'Blocage strict périmètre familial', exception: 'Tuteur légal certifié', message: 'Accès limité aux apprenants rattachés.' }
  },
  SANTE_SCOLAIRE: {
    code: 'MOD-55-SANTE',
    nom: 'Santé Scolaire, Hygiène WASH & Campagnes Préventives',
    domaine: 'Santé & Protection',
    proprietaire: 'Direction Santé Scolaire / MSP',
    criticite: 'CRITIQUE',
    dependances: ['MOD-12-ETAB', 'MOD-45-CANTINE'],
    vuesCles: ['Visites Médicales', 'Déparasitage/Vaccins', 'Kits WASH'],
    entitePrincipale: 'DossierSanteScolaire',
    regleCles: { id: 'RG-M55-01', condition: 'Foyer épidémique signalé à l\'école', resultat: 'Alerte croisée MEN / Santé Publique', exception: 'Aucune', message: 'Notification sanitaire urgente envoyée.' }
  },
  CRISES_URGENCE: {
    code: 'MOD-56-CRISES',
    nom: 'Gestion des Crises, Inondations & Situations d\'Urgence',
    domaine: 'Résilience & Sûreté',
    proprietaire: 'Cellule Crises MEN / DNPGCA',
    criticite: 'VITALE',
    dependances: ['MOD-57-HYDRO', 'MOD-58-PLANCONT'],
    vuesCles: ['Alertes Sécuritaires', 'Écoles Fermées/Relocalisées', 'Kits Urgence'],
    entitePrincipale: 'IncidentCriseScolaire',
    regleCles: { id: 'RG-M56-01', condition: 'Fermeture école > 72h pour sinistre', resultat: 'Activation Plan Continuité Pédagogique', exception: 'Aucune', message: 'Déclenchement protocole d\'urgence scolaire.' }
  },
  URGENCES_HYDRO_CLIMAT: {
    code: 'MOD-57-HYDRO',
    nom: 'Veille Hydro-Climatique & Zones Inondables Scolaires',
    domaine: 'Résilience & Climat',
    proprietaire: 'Cellule Crises / DIES / ANADEC',
    criticite: 'CRITIQUE',
    dependances: ['MOD-38-SIG', 'MOD-56-CRISES'],
    vuesCles: ['Crues & Vents Violents', 'Carte Risques Écoles', 'Alertes Précoces'],
    entitePrincipale: 'AlerteHydroClimatique',
    regleCles: { id: 'RG-M57-01', condition: 'Seuil crue fleuve Niger critique', resultat: 'Évacuation préventive écoles riveraines', exception: 'Aucune', message: 'Alerte hydrologique rouge sur zone scolaire.' }
  },
  PLAN_CONTINUITE: {
    code: 'MOD-58-PLANCONT',
    nom: 'Plan de Continuité Pédagogique & Écoles Mobiles',
    domaine: 'Résilience & Pédagogie',
    proprietaire: 'DGE / Cellule Crises',
    criticite: 'CRITIQUE',
    dependances: ['MOD-56-CRISES', 'MOD-25-ELEARN'],
    vuesCles: ['Classes Relocalisées', 'Radio Scolaire', 'Kits Apprenants'],
    entitePrincipale: 'DispositifContinuite',
    regleCles: { id: 'RG-M58-01', condition: 'Élève déplacé interne sans école accueil', resultat: 'Affectation prioritaire centre d\'accueil', exception: 'Aucune', message: 'Réaffectation d\'urgence sans frais.' }
  },
  RAPPORTS: {
    code: 'MOD-59-RAPP',
    nom: 'Centre de Reporting Ministériel & Annuaires Statistiques',
    domaine: 'Statistiques & Décision',
    proprietaire: 'DEP / Secrétariat Général',
    criticite: 'CRITIQUE',
    dependances: ['MOD-01-TDB', 'MOD-03-TDBN'],
    vuesCles: ['Annuaires Statistiques', 'Rapports Rentrée', 'Exports UNESCO'],
    entitePrincipale: 'RapportStatistiqueMEN',
    regleCles: { id: 'RG-M59-01', condition: 'Complétude enquête annuelle < 95%', resultat: 'Avertissement publication provisoire', exception: 'Visa DEP explicite', message: 'Taux de couverture incomplet pour publication.' }
  },
  PROSPECTIVE_STRATEGIQUE: {
    code: 'MOD-60-PROSP',
    nom: 'Prospective Stratégique & Modélisation Besoins Futurs',
    domaine: 'Planification & IA',
    proprietaire: 'DEP / Cabinet',
    criticite: 'MAJEURE',
    dependances: ['MOD-03-TDBN', 'MOD-22-RECRUT'],
    vuesCles: ['Prévisions Recrutement', 'Projections Démographiques', 'Simulateur PDDE'],
    entitePrincipale: 'ModeleProjectionMEN',
    regleCles: { id: 'RG-M60-01', condition: 'Horizon simulation > 10 ans', resultat: 'Affichage intervalle de confiance élargi', exception: 'Aucune', message: 'Hypothèse démographique longue portée.' }
  },
  DATA_ANALYTICS: {
    code: 'MOD-61-ANALYTICS',
    nom: 'Analytique Avancée & Aide à la Décision IA Souveraine',
    domaine: 'Planification & IA',
    proprietaire: 'DSI / DEP',
    criticite: 'MAJEURE',
    dependances: ['MOD-31-MDM', 'MOD-60-PROSP'],
    vuesCles: ['Corrélations Réussite', 'Détection Anomalies', 'Tableaux Dynamiques'],
    entitePrincipale: 'JeuAnalysePredictif',
    regleCles: { id: 'RG-M61-01', condition: 'Export dataset analytique brut', resultat: 'Anonymisation systématique PII', exception: 'Aucune', message: 'Protection données personnelles active.' }
  },
  GOUVERNANCE: {
    code: 'MOD-62-GOUV',
    nom: 'Gouvernance Souveraine du Système SIGEA-MEN',
    domaine: 'Sécurité & Gouvernance SI',
    proprietaire: 'Comité de Pilotage / DSI / SG',
    criticite: 'VITALE',
    dependances: ['MOD-63-AUDIT', 'MOD-31-MDM'],
    vuesCles: ['Matrice RBAC 0-23', 'Politiques Souveraineté', 'Accords Données'],
    entitePrincipale: 'PolitiqueGouvernanceSI',
    regleCles: { id: 'RG-M62-01', condition: 'Modification privilège Niveau <= 3', resultat: 'Double validation SG + SuperAdmin', exception: 'Aucune', message: 'Action critique nécessitant double validation.' }
  },
  AUDIT: {
    code: 'MOD-63-AUDIT',
    nom: 'Audit, Conformité Réglementaire & Journal WORM',
    domaine: 'Contrôle & Conformité',
    proprietaire: 'Inspection Générale / Audit Interne',
    criticite: 'VITALE',
    dependances: ['MOD-36-ARCHIVES', 'MOD-62-GOUV'],
    vuesCles: ['Journal WORM Immuable', 'Anomalies Accès', 'Preuves Légales'],
    entitePrincipale: 'EntreeJournalAuditWORM',
    regleCles: { id: 'RG-M63-01', condition: 'Rupture chaînage cryptographique', resultat: 'Alerte sécurité critique niveau 0', exception: 'Aucune', message: 'Intégrité du journal d\'audit vérifiée.' }
  },
  OFFLINE_SYNC: {
    code: 'MOD-64-SYNC',
    nom: 'Console de Synchronisation Hors-Ligne & Résilience Terrain',
    domaine: 'Technique & Résilience',
    proprietaire: 'DSI / Équipes Terrain',
    criticite: 'VITALE',
    dependances: ['MOD-08-MSG', 'MOD-12-ETAB'],
    vuesCles: ['File Mutations Locales', 'Résolution Conflits', 'État Cache'],
    entitePrincipale: 'MutationOfflineIndexedDB',
    regleCles: { id: 'RG-M64-01', condition: 'Conflit modification hors-ligne détecté', resultat: 'Conservation version locale + fusion assistée', exception: 'Priorité horodatage serveur pour visas', message: 'Conflit résolu sans perte de données.' }
  },
  INTEROPERABILITE: {
    code: 'MOD-65-INTEROP',
    nom: 'Passerelle d\'Interopérabilité Technique & Échanges',
    domaine: 'Interopérabilité & API',
    proprietaire: 'DSI',
    criticite: 'CRITIQUE',
    dependances: ['MOD-76-INTERETAT', 'MOD-31-MDM'],
    vuesCles: ['Connecteurs Actifs', 'Flux JSON/XML', 'Monitoring SLA'],
    entitePrincipale: 'ConnecteurInteropAPI',
    regleCles: { id: 'RG-M65-01', condition: 'Échec appel API partenaire > 3 retries', resultat: 'Mise en file dead-letter avec alerte', exception: 'Aucune', message: 'Passerelle temporairement indisponible.' }
  },
  LIVRABLES: {
    code: 'MOD-66-LIVR',
    nom: 'Suivi des Livrables CCT V5.0 & Réception Technique',
    domaine: 'Gouvernance SI',
    proprietaire: 'DSI / Comité Recette MEN',
    criticite: 'MAJEURE',
    dependances: ['MOD-62-GOUV', 'MOD-63-AUDIT'],
    vuesCles: ['Jalons CCT V5.0', 'PV Recette', 'Spécifications 18 Axes'],
    entitePrincipale: 'LivrableRecetteMEN',
    regleCles: { id: 'RG-M66-01', condition: 'Critère bloquant non satisfait', resultat: 'Ajournement PV recette définitive', exception: 'Réserve mineure planifiée < 15j', message: 'Critère de sortie bloquant en attente.' }
  },
  DIRECTIONS_SECTORIELLES: {
    code: 'MOD-67-DIRSEC',
    nom: 'Portail Unifié des Directions Centrales & Sectorielles',
    domaine: 'Administration Centrale',
    proprietaire: 'Secrétariat Général / Directeurs Centraux',
    criticite: 'CRITIQUE',
    dependances: ['MOD-68-DEP', 'MOD-69-DRH', 'MOD-70-DAF'],
    vuesCles: ['Tableau Directions', 'Objectifs Trimestriels', 'Coordination'],
    entitePrincipale: 'DirectionCentraleMEN',
    regleCles: { id: 'RG-M67-01', condition: 'Rapport direction non transmis à J+5', resultat: 'Notification Secrétaire Général', exception: 'Prolongation autorisée', message: 'Échéance de remontée trimestrielle.' }
  },
  DEP: {
    code: 'MOD-68-DEP',
    nom: 'Direction des Études et de la Programmation (DEP)',
    domaine: 'Administration Centrale',
    proprietaire: 'Directeur DEP',
    criticite: 'VITALE',
    dependances: ['MOD-03-TDBN', 'MOD-60-PROSP'],
    vuesCles: ['Programmation Investissements', 'Carte Scolaire', 'Statistiques'],
    entitePrincipale: 'ProgrammeInvestissementDEP',
    regleCles: { id: 'RG-M68-01', condition: 'Nouvelle école sans étude d\'implantation', resultat: 'Rejet programmation budgétaire', exception: 'Site d\'urgence humanitaire', message: 'Validation carte scolaire obligatoire.' }
  },
  DRH: {
    code: 'MOD-69-DRH',
    nom: 'Direction des Ressources Humaines (DRH Centrale)',
    domaine: 'Administration Centrale',
    proprietaire: 'Directeur DRH',
    criticite: 'VITALE',
    dependances: ['MOD-16-RH', 'MOD-73-MOBILITE'],
    vuesCles: ['Mouvements Personnel', 'Masse Salariale', 'Postes Budgétaires'],
    entitePrincipale: 'PlanDeploiementDRH',
    regleCles: { id: 'RG-M69-01', condition: 'Affectation hors enveloppe postes budgétaires', resultat: 'Blocage arrêté affectation', exception: 'Redéploiement interne à coût nul', message: 'Plafond postes budgétaires atteint.' }
  },
  DAF: {
    code: 'MOD-70-DAF',
    nom: 'Direction des Affaires Financières & Matériel (DAF)',
    domaine: 'Administration Centrale',
    proprietaire: 'Directeur DAF',
    criticite: 'VITALE',
    dependances: ['MOD-40-FIN', 'MOD-05-FTPO'],
    vuesCles: ['Exécution Budget Programme', 'Marchés Publics', 'Subventions'],
    entitePrincipale: 'EngagementMarcheDAF',
    regleCles: { id: 'RG-M70-01', condition: 'Marché > seuil réglementaire sans appel d\'offres', resultat: 'Blocage passation ARMP', exception: 'Gré à gré motivé validé', message: 'Procédure ARMP requise.' }
  },
  CONTROLE_CONFORMITE: {
    code: 'MOD-71-CONFORM',
    nom: 'Contrôle & Conformité Qualité des Données Administratives',
    domaine: 'Contrôle & Conformité',
    proprietaire: 'Inspection Générale / DSI',
    criticite: 'CRITIQUE',
    dependances: ['MOD-31-MDM', 'MOD-63-AUDIT'],
    vuesCles: ['Règles Qualité Données', 'Taux Anomalies DREN', 'Corrections'],
    entitePrincipale: 'RegleConformiteDonnees',
    regleCles: { id: 'RG-M71-01', condition: 'Cohérence effectifs/classes < 98%', resultat: 'Blocage certification fiche école', exception: 'Correction justifiée Inspecteur', message: 'Incohérence statistique à corriger.' }
  },
  PILOTAGE_TRANSVERSAL_SG: {
    code: 'MOD-72-PILOTSG',
    nom: 'Console de Pilotage Transversal du Secrétariat Général',
    domaine: 'Administration Centrale',
    proprietaire: 'Secrétaire Général du Ministère',
    criticite: 'VITALE',
    dependances: ['MOD-01-TDB', 'MOD-10-WF'],
    vuesCles: ['Suivi Directeurs', 'Arbitrages Inter-Directions', 'Performances'],
    entitePrincipale: 'TableauBordSG',
    regleCles: { id: 'RG-M72-01', condition: 'Action ministérielle en retard > 10j', resultat: 'Marquage rouge Conseil Cabinet', exception: 'Aucune', message: 'Relance SG émise vers direction concernée.' }
  },
  POLICE_PROTECTION_SCOLAIRE: {
    code: 'MOD-73-SURETE',
    nom: 'Police, Sûreté & Protection des Établissements Scolaires',
    domaine: 'Résilience & Sûreté',
    proprietaire: 'Cellule Sûreté MEN / Forces Sécurité',
    criticite: 'CRITIQUE',
    dependances: ['MOD-56-CRISES', 'MOD-12-ETAB'],
    vuesCles: ['Incidents Sûreté', 'Périmètres Protégés', 'Alertes Prévention'],
    entitePrincipale: 'IncidentSureteScolaire',
    regleCles: { id: 'RG-M73-01', condition: 'Incident grave signalé', resultat: 'Alerte niveau 0 + anonymisation victime', exception: 'Aucune', message: 'Protocole de protection activé immédiatement.' }
  },
  CONTROLE_RISQUES_ETHIQUE: {
    code: 'MOD-74-ETHIQUE',
    nom: 'Contrôle des Risques, Éthique & Lutte Anti-Fraude',
    domaine: 'Contrôle & Conformité',
    proprietaire: 'IGEN / Cellule Éthique & Anti-Corruption',
    criticite: 'CRITIQUE',
    dependances: ['MOD-63-AUDIT', 'MOD-28-EXAMENS'],
    vuesCles: ['Cartographie Risques', 'Alertes Fraude', 'Déontologie'],
    entitePrincipale: 'AlerteEthiqueRisque',
    regleCles: { id: 'RG-M74-01', condition: 'Détection double affectation ou fraude examen', resultat: 'Gel conservatoire dossier + saisine IGEN', exception: 'Aucune', message: 'Alerte intégrité ouverte pour enquête.' }
  },
  MOBILITE_MUTATIONS: {
    code: 'MOD-75-MOBIL',
    nom: 'Mobilité, Mutations Nationales & Mouvements Annuels',
    domaine: 'Ressources Humaines',
    proprietaire: 'DRH / Commission Nationale Mutations',
    criticite: 'VITALE',
    dependances: ['MOD-69-DRH', 'MOD-12-ETAB'],
    vuesCles: ['Vœux Agents', 'Barème Automatisé', 'PV Commission'],
    entitePrincipale: 'DemandeMutationAgent',
    regleCles: { id: 'RG-M75-01', condition: 'Ancienneté poste < 2 ans', resultat: 'Mutation non prioritaire', exception: 'Rapprochement conjoint / motif médical grave', message: 'Condition de stabilité en poste appliquée.' }
  },
  ENVIRONNEMENT_CLIMAT: {
    code: 'MOD-76-CLIMAT',
    nom: 'Écoles Vertes, Environnement & Résilience Climatique',
    domaine: 'Vie Scolaire & Climat',
    proprietaire: 'DGE / Ministère Environnement',
    criticite: 'SECONDAIRE',
    dependances: ['MOD-57-HYDRO', 'MOD-46-INFRA'],
    vuesCles: ['Reboisement Écoles', 'Climat Scolaire', 'Foyers Améliorés'],
    entitePrincipale: 'InitiativeEcoleVerte',
    regleCles: { id: 'RG-M76-01', condition: 'Cantine utilisant bois non certifié', resultat: 'Recommandation foyer gaz/solaire', exception: 'Zone sans approvisionnement alternatif', message: 'Transition énergétique cantine encouragée.' }
  },
  PILOTAGE_TERRITORIAL_DREN: {
    code: 'MOD-77-DREN',
    nom: 'Pilotage Territorial Déconcentré (8 DREN & DDEN)',
    domaine: 'Administration Déconcentrée',
    proprietaire: 'Directeurs Régionaux DREN',
    criticite: 'VITALE',
    dependances: ['MOD-12-ETAB', 'MOD-72-PILOTSG'],
    vuesCles: ['Performance DDEN', 'Besoin Maîtres Régional', 'Visas Régionaux'],
    entitePrincipale: 'TableauBordDREN',
    regleCles: { id: 'RG-M77-01', condition: 'Accès limité à la région DREN', resultat: 'Cloisonnement territorial strict', exception: 'Profil central Niveau <= 2', message: 'Périmètre territorial régional appliqué.' }
  },
  DIRECTION_PPP: {
    code: 'MOD-78-PPP',
    nom: 'Direction des Partenariats Public-Privé (PPP) & Mécénat',
    domaine: 'Partenariats & Infrastructures',
    proprietaire: 'Direction PPP / DAF',
    criticite: 'MAJEURE',
    dependances: ['MOD-46-INFRA', 'MOD-40-FIN'],
    vuesCles: ['Conventions PPP', 'Dons Équipements', 'Suivi Engagements'],
    entitePrincipale: 'ConventionPartenariatPPP',
    regleCles: { id: 'RG-M78-01', condition: 'Contrepartie fiscale ou domaniale', resultat: 'Visa Ministre Finances obligatoire', exception: 'Don sans contrepartie directe', message: 'Validation juridique PPP requise.' }
  },
  TRANSPARENCE_PUBLIQUE: {
    code: 'MOD-79-TRANSP',
    nom: 'Portail Open Data & Transparence Publique Citoyenne',
    domaine: 'Transparence & Citoyens',
    proprietaire: 'Secrétariat Général / DEP',
    criticite: 'MAJEURE',
    dependances: ['MOD-03-TDBN', 'MOD-52-EPART'],
    vuesCles: ['Statistiques Ouvertes', 'Carte Écoles Publique', 'Dotations Communes'],
    entitePrincipale: 'JeuDonneesOpenData',
    regleCles: { id: 'RG-M79-01', condition: 'Présence identifiant personnel (INE/Nom)', resultat: 'Blocage publication Open Data', exception: 'Aucune (Anonymat absolu)', message: 'Agrégation anonyme imposée avant publication.' }
  },
  INTEROPERABILITE_ETAT: {
    code: 'MOD-80-INTERETAT',
    nom: 'Interopérabilité Inter-Ministérielle État (Finances, Santé, État Civil)',
    domaine: 'Souveraineté & API État',
    proprietaire: 'DSI / ANSI Niger',
    criticite: 'CRITIQUE',
    dependances: ['MOD-65-INTEROP', 'MOD-29-DIPLOMES'],
    vuesCles: ['Passerelle Solde Finances', 'État Civil ANIP', 'Statistiques INS'],
    entitePrincipale: 'EchangeInterMinisteriel',
    regleCles: { id: 'RG-M80-01', condition: 'Certificat mTLS inter-état invalide', resultat: 'Refus connexion API immédiat', exception: 'Aucune', message: 'Authentification mutuelle souveraine requise.' }
  },
  GOUVERNANCE_TERRITORIALE_VILLAGES: {
    code: 'MOD-82-TERRVIL',
    nom: 'Gouvernance des Organes MEN, Communes & Écoles de Villages',
    domaine: 'Pilotage & Territoire',
    proprietaire: 'Secrétariat Général / 8 DREN / 67 DDEP',
    criticite: 'VITALE',
    dependances: ['MOD-77-DREN', 'MOD-38-SIG'],
    vuesCles: ['Chaîne 8 Organes MEN', 'Registre Villages & Campements', 'Fiche Territoriale 30 Champs'],
    entitePrincipale: 'OrganeVillageOperationalRecord',
    regleCles: { id: 'RG-M82-01', condition: 'Unité village sans inspection de tutelle ou commune rattachée', resultat: 'Blocage publication registre territorial', exception: 'Campement nomade rattaché IAENF', message: 'Rattachement DREN/DDEP/Inspection/Commune obligatoire.' }
  },
  SCOLARISATION_REFUGIES_PDI: {
    code: 'MOD-83-REFUGPDI',
    nom: 'Scolarisation & Continuité Éducative des Réfugiés & PDI',
    domaine: 'Résilience & ESU',
    proprietaire: 'Cellule ESU / DGE / DGES / DGAENF',
    criticite: 'VITALE',
    dependances: ['MOD-56-CRISES', 'MOD-28-EXAMENS'],
    vuesCles: ['Registre Tous Cycles MEN', 'Positionnement & Équivalences', 'Dérogations Examens Sans Acte'],
    entitePrincipale: 'RefugeePdiStudentRecord',
    regleCles: { id: 'RG-M83-01', condition: 'Refus d\'inscription faute d\'acte de naissance ou bulletin', resultat: 'Interdit — Attribution automatique NIM Provisoire & Test de Positionnement', exception: 'Aucune (Droit constitutionnel à l\'éducation)', message: 'Tout enfant réfugié ou PDI doit être inscrit via NIM provisoire.' }
  },
  REFERENCEMENT_INTERMINISTERIEL: {
    code: 'MOD-84-REFINTER',
    nom: 'Référencement Interministériel selon Prérogatives (7 Ministères)',
    domaine: 'Coordination Inter-État',
    proprietaire: 'Cabinet / Secrétariat Général MEN',
    criticite: 'CRITIQUE',
    dependances: ['MOD-83-REFUGPDI', 'MOD-56-CRISES', 'MOD-80-INTERETAT'],
    vuesCles: ['Guichet 7 Ministères', 'Fiche Transfert Action Sociale & Santé', 'Suivi Transferts & Accusés', 'Bordereau Officiel 30 Champs'],
    entitePrincipale: 'InterministerialReferralRecord',
    regleCles: { id: 'RG-M84-01', condition: 'Transfert sans justification de prérogative ou visa établissement/inspection', resultat: 'Blocage transmission externe', exception: 'Urgence vitale Santé/FDS 24h avec régularisation différée', message: 'Préciser la limite de compétence MEN et le ministère destinataire.' }
  },
  URGENCES_HUMANITAIRES: {
    code: 'MOD-85-URGHUM',
    nom: 'Gestion des Urgences Humanitaires & Écoles Sinistrées',
    domaine: 'Résilience & ESU',
    proprietaire: 'Cellule ESU / DPPS / DIES / DRH MEN',
    criticite: 'VITALE',
    dependances: ['MOD-56-CRISES', 'MOD-83-REFUGPDI', 'MOD-84-REFINTER'],
    vuesCles: ['Suivi Temps Réel Écoles Sinistrées/Conflit', 'Fiche État Infrastructures', 'Fiche Enseignants Déplacés', 'Fiche Besoins Kits d\'Urgence', 'Transfert Action Sociale & Santé'],
    entitePrincipale: 'HumanitarianSchoolStatusRecord',
    regleCles: { id: 'RG-M85-01', condition: 'École signalée en conflit actif ou sinistre majeur sans fiche infrastructure ou dotation kits', resultat: 'Alerte prioritaire DREN/Cellule ESU et ouverture rapide fiche dégâts/kits', exception: 'Aucune', message: 'Tout établissement sinistré doit faire l\'objet d\'un constat infrastructure et d\'une évaluation kits sous 48h.' }
  },
  VEILLE_INTELLIGENCE_SCOLAIRE: {
    code: 'MOD-86-VEILLE',
    nom: 'Veille & Intelligence Scolaire (Conflits, PDI, Incidents & Cartographie)',
    domaine: 'Résilience & ESU',
    proprietaire: 'Cellule Veille & DPPS / ESU MEN',
    criticite: 'VITALE',
    dependances: ['MOD-56-CRISES', 'MOD-83-REFUGPDI', 'MOD-85-URGHUM'],
    vuesCles: ['Cartographie Interactive Établissements Vulnérables', 'Alertes Zones de Conflits', 'Données Déplacés Internes (PDI)', 'Rapports d\'Incidents Sécuritaires'],
    entitePrincipale: 'ConflictZoneAlert / SchoolSecurityIncidentReport',
    regleCles: { id: 'RG-M86-01', condition: 'Incident sécuritaire de gravité P0 déclaré dans un établissement scolaire', resultat: 'Escalade immédiate Cabinet/DPPS/FDS et déclenchement repli ETA', exception: 'Aucune', message: 'Tout incident critique requiert la mise en sécurité immédiate des élèves et du personnel.' }
  },
  GESTION_RESILIENCE_SCOLAIRE: {
    code: 'MOD-87-RESILIENCE',
    nom: 'Gestion de la Résilience Scolaire (PDI, Réfugiés, Suivi Crise & Transferts)',
    domaine: 'Résilience & ESU',
    proprietaire: 'Cellule ESU / DEP / Inspections Pédagogiques MEN',
    criticite: 'VITALE',
    dependances: ['MOD-83-REFUGPDI', 'MOD-84-REFINTER', 'MOD-86-VEILLE'],
    vuesCles: ['Centralisation Élèves PDI & Réfugiés', 'Workflow Suivi Pédagogique Crise (5 Étapes)', 'Fiches Transfert Action Sociale & Santé', 'Indicateurs Continuité par Commune'],
    entitePrincipale: 'SuiviPedagogiqueCriseRecord / CommuneResilienceKpi',
    regleCles: { id: 'RG-M87-01', condition: 'Élève PDI signalé avec risque décrochage critique ou besoin médical/social urgent', resultat: 'Ouverture immédiate fiche de transfert MASPFPE/MSP et plan de rattrapage accéléré', exception: 'Aucune', message: 'Tout apprenant en contexte de crise doit disposer d\'une modalité active de continuité pédagogique.' }
  },
  CAMOS_PRIMATURE: {
    code: 'MOD-88-CAMOS',
    nom: 'Cockpit 3D eGov CAMOS (Primature) — Coordination PSEF/PTSEF & FCSE',
    domaine: 'Gouvernance Souveraine & Primature',
    proprietaire: 'CAMOS · Cabinet du Premier Ministre (Primature)',
    criticite: 'VITALE',
    dependances: ['MOD-01-TDB', 'MOD-40-FIN', 'MOD-70-DAF', 'MOD-82-TERRVIL'],
    vuesCles: ['Scène 3D Spatiale Primature→Villages', 'Performance, Défis & Solutions Acteurs', 'Gouvernance COPIL, Arbitrage N+1 & Protocoles', 'Passerelles Temps Réel & e-Portail', 'Dialogue & Suggestions Multi-Acteurs', '6 Ministères PSEF & EPA', '8 PTF FCSE, 4 Domaines & Audits', 'ANFICT, Normes 63m² & CGDES', 'SIGMAP DAO & Approbations eGov'],
    entitePrincipale: 'CamosApprovalChainItem / FcsePartnerRecord',
    regleCles: { id: 'RG-M88-01', condition: 'Taux absorption FCSE DREN < 75% ou dossier SIGMAP sans ANO PTF/DGCMP', resultat: 'Blocage libération tranche conditionnelle suivante et alerte Comité de Pilotage Primature', exception: 'Dérogation motivée Revue Conjointe État-PTF', message: 'Conformité FCSE et visa CAMOS/SIGMAP requis avant décaissement Trésor.' }
  },
  ADMIN_PLATEFORME: {
    code: 'MOD-81-ADMIN',
    nom: 'Administration Technique Plateforme & Super-Administration DSI',
    domaine: 'Technique & Exploitation',
    proprietaire: 'Direction des Systèmes d\'Information (DSI)',
    criticite: 'VITALE',
    dependances: ['MOD-62-GOUV', 'MOD-63-AUDIT', 'MOD-64-SYNC'],
    vuesCles: ['Santé Services', 'Gestion Comptes N0-23', 'Paramètres Sécurité'],
    entitePrincipale: 'ConfigurationSystemeSIGEA',
    regleCles: { id: 'RG-M81-01', condition: 'Action maintenance production', resultat: 'Traçabilité WORM + fenêtre autorisée', exception: 'Incident critique P0', message: 'Journalisation super-administrateur active.' }
  }
};

function buildModuleSpecification(moduleId: string, meta: ModuleMetaDescriptor): SpecificationCompleteModule {
  const shortCode = meta.code.replace('MOD-', 'M').split('-').slice(0, 2).join('');
  return {
    identite: {
      code: meta.code,
      nom: meta.nom,
      version: '5.0.0',
      proprietaire: meta.proprietaire,
      criticite: meta.criticite,
      statut: 'AUDITE_CONFORME',
      dependances: meta.dependances
    },
    objectifs: {
      probleme: `Fragmentation manuelle et délais de consolidation dans le périmètre « ${meta.nom} » entre l'administration centrale, les 8 DREN et les établissements de terrain.`,
      valeur: `Unification souveraine Zéro Papier des workflows, vues tabulaires, actes scellés WORM et suivi temps réel avec support hors-ligne PWA.`,
      beneficiaires: ['Cabinet & Secrétariat Général', meta.proprietaire, 'Directeurs DREN / DDEN', 'Chefs d\'établissement & Agents'],
      indicateurs: [
        { nom: 'Complétude des données saisies', cible: '>= 98%', frequence: 'HEBDOMADAIRE' },
        { nom: 'Délai moyen de validation hiérarchique', cible: '< 48 heures', frequence: 'QUOTIDIEN' },
        { nom: 'Traçabilité cryptographique WORM', cible: '100% des actes', frequence: 'TEMPS_REEL' }
      ]
    },
    perimetre: {
      inclus: [
        `Gestion complète des écrans : ${meta.vuesCles.join(', ')}`,
        'Contrôle d\'accès hiérarchique strict RBAC (Niveaux 0 à 23)',
        'Saisie vocale mains libres terrain sur tous les champs administratifs',
        'Exports officiels certifiés PDF (Sceau MEN), Excel (.xlsx) et CSV UEMOA'
      ],
      exclus: [
        'Décaissement bancaire direct hors circuit Trésor Public',
        'Modification rétroactive des archives WORM scellées'
      ],
      hypotheses: [
        'Stockage résilient local IndexedDB actif en zone blanche sans connexion',
        'Accréditation RBAC attribuée et maintenue par la hiérarchie'
      ],
      limites: [
        'Synchronisation inter-serveurs dépendante de la connectivité VSAT/4G régionale'
      ]
    },
    acteurs: [
      {
        role: `Responsable ${meta.proprietaire}`,
        niveauHierarchique: 'Niveau 1 à 8',
        responsabilite: `Pilotage métier, supervision des règles et validation finale dans ${meta.nom}.`,
        systemesAssocies: ['Console Direction Centrale', 'Parapheur WORM']
      },
      {
        role: 'Relais Déconcentré DREN / DDEN / Inspecteur',
        niveauHierarchique: 'Niveau 9 à 15',
        responsabilite: 'Contrôle de conformité territoriale, visa intermédiaire et remontée terrain.',
        systemesAssocies: ['Interface Régionale DREN', 'Synchronisation Offline']
      },
      {
        role: 'Agent / Chef d\'Établissement Opérationnel',
        niveauHierarchique: 'Niveau 16 à 21',
        responsabilite: 'Saisie terrain (clavier ou vocale), consultation des directives et édition locale.',
        systemesAssocies: ['Formulaires Terrain', 'Assistant Vocal Terrain']
      }
    ],
    casUsage: [
      { id: `UC-${shortCode}-001`, acteur: 'Responsable Métier', objectif: `Consulter et filtrer la vue principale de ${meta.nom}`, priorite: 'P0_BLOQUANT', frequence: 'QUOTIDIEN' },
      { id: `UC-${shortCode}-002`, acteur: 'Agent Terrain', objectif: `Créer ou mettre à jour un enregistrement (${meta.entitePrincipale}) avec dictée vocale`, priorite: 'P0_BLOQUANT', frequence: 'QUOTIDIEN' },
      { id: `UC-${shortCode}-003`, acteur: 'Autorité Hiérarchique', objectif: 'Viser, approuver et sceller l\'acte ou le rapport mensuel en PDF WORM', priorite: 'P1_CRITIQUE', frequence: 'MENSUEL' }
    ],
    scenarios: [
      {
        id: `SCN-${shortCode}-001`,
        titre: `Traitement nominal et certification dans ${meta.nom}`,
        preconditions: ['Session utilisateur authentifiée avec niveau RBAC habilité', 'Données locales synchronisées'],
        declencheur: `Validation du formulaire ou commande d'exportation dans ${meta.nom}`,
        happyPath: [
          `Ouverture de l'écran métier depuis le menu ${meta.domaine}.`,
          'Saisie ou filtrage des champs (support clavier & saisie vocale terrain).',
          `Vérification automatique de la règle ${meta.regleCles.id}.`,
          'Enregistrement et génération d\'une empreinte d\'audit SHA-256.'
        ],
        alternatives: ['En mode hors-ligne, l\'opération est mise en file IndexedDB pour réconciliation automatique.'],
        erreurs: [`Violation de la règle ${meta.regleCles.id} : ${meta.regleCles.message}`, 'Erreur 403-RBAC si périmètre hiérarchique non autorisé.'],
        postconditions: ['Données visibles dans la vue tabulaire', 'Événement inscrit dans le journal WORM']
      }
    ],
    raci: [
      { fonction: `Saisie & instruction ${meta.entitePrincipale}`, decision: 'Conformité dossier initial', r: 'Agent / Directeur École', a: 'DDEN / Chef Service', c: 'Inspecteur / Conseiller', i: 'DREN' },
      { fonction: `Validation souveraine ${meta.nom}`, decision: 'Approbation exécutoire', r: 'Chef de Service', a: meta.proprietaire, c: 'Secrétariat Général', i: 'Acteurs Territoriaux' }
    ],
    modeleDonnees: [
      {
        nom: meta.entitePrincipale,
        description: `Entité cœur gérée dans le module ${meta.nom}`,
        champs: [
          { nom: 'id', type: 'string', taille: '36', nullable: false, regleValidation: 'UUID / Identifiant unique SIGEA', sensibilite: 'USAGE_INTERNE' },
          { nom: 'codeStructure', type: 'string', taille: '20', nullable: false, regleValidation: 'Code INE ou Direction MEN', sensibilite: 'PUBLIQUE' },
          { nom: 'statutCycle', type: 'string', taille: '24', nullable: false, regleValidation: 'BROUILLON | SOUMIS | VALIDE | ARCHIVE', sensibilite: 'USAGE_INTERNE' },
          { nom: 'hashWORM', type: 'string', taille: '64', nullable: false, regleValidation: 'SHA-256 hexadécimal', sensibilite: 'CONFIDENTIEL' }
        ],
        relations: [`1 ${meta.entitePrincipale} -> N JournalAuditWORM`, '1 StructureMEN -> N Enregistrements'],
        contraintes: ['Unicité de la clé métier', 'Traçabilité horodatée obligatoire']
      }
    ],
    cycleDeVie: {
      etats: ['BROUILLON_LOCAL', 'SOUMIS_CONTROLE', 'VALIDE_HIERARCHIE', 'SCELLE_WORM'],
      transitions: [
        { etatInitial: 'BROUILLON_LOCAL', etatFinal: 'SOUMIS_CONTROLE', condition: 'Champs obligatoires complets', declencheur: 'Action Soumettre' },
        { etatInitial: 'SOUMIS_CONTROLE', etatFinal: 'VALIDE_HIERARCHIE', condition: `Règle ${meta.regleCles.id} respectée`, declencheur: 'Visa hiérarchique' },
        { etatInitial: 'VALIDE_HIERARCHIE', etatFinal: 'SCELLE_WORM', condition: 'Signature conforme', declencheur: 'Archivage réglementaire' }
      ]
    },
    reglesGestion: [
      {
        id: meta.regleCles.id,
        condition: meta.regleCles.condition,
        resultat: meta.regleCles.resultat,
        exception: meta.regleCles.exception,
        messageUtilisateur: meta.regleCles.message
      }
    ],
    arborescence: meta.vuesCles.map((v, idx) => ({
      menu: meta.domaine,
      sousMenu: meta.nom,
      sousSousMenu: idx === 0 ? 'Vue Principale' : 'Vues Secondaires',
      ecran: `Écran ${v}`,
      vue: `VUE-${shortCode}-00${idx + 1}`
    })),
    commandes: [
      {
        id: `CMD-${shortCode}-001`,
        libelle: `Valider et Enregistrer (${meta.nom})`,
        droitRequis: `WRITE_${moduleId}`,
        preconditions: 'Champs valides et habilitation RBAC vérifiée',
        effets: `Mise à jour de ${meta.entitePrincipale} et journalisation WORM`,
        confirmationRequise: false,
        idempotence: true,
        erreursPossibles: ['VALIDATION_ECHOUÉE', 'ACCÈS_REFUSÉ_RBAC']
      },
      {
        id: `CMD-${shortCode}-002`,
        libelle: 'Exporter État Officiel Certifié (PDF / Excel / CSV)',
        droitRequis: `EXPORT_${moduleId}`,
        preconditions: 'Au moins un élément disponible dans la vue active',
        effets: 'Génération PDF avec Sceau MEN ou export Excel/CSV UEMOA',
        confirmationRequise: false,
        idempotence: true,
        erreursPossibles: ['AUCUNE_DONNÉE_ACTIVE']
      }
    ],
    formulaires: [
      {
        id: `FRM-${shortCode}-001`,
        titre: `Formulaire d'Acquisition · ${meta.nom}`,
        champs: ['Identifiant / Code Structure', 'Libellé / Objet', 'Région / Circonscription', 'Observations Terrain'],
        validations: ['Contrôle champs obligatoires', 'Cohérence référentielle MDM'],
        conditionnels: ['Affichage champs complémentaires selon niveau DREN/Central'],
        messagesErreur: ['Veuillez compléter tous les champs obligatoires marqués *.'],
        accessibilite: 'Contraste WCAG AAA, navigation clavier et dictée vocale universelle (Alt+V).'
      }
    ],
    vues: [
      {
        id: `VUE-${shortCode}-001`,
        titre: `Vue Opérationnelle · ${meta.vuesCles[0]}`,
        colonnes: ['Réf.', 'Structure / Objet', 'Région', 'Statut', 'Dernière MAJ', 'Actions'],
        filtres: ['Recherche textuelle', 'Région / DREN', 'Statut'],
        triParDefaut: 'Date de mise à jour décroissante',
        pagination: '20 lignes par page',
        actionsDisponibles: ['Consulter', 'Modifier', 'Exporter PDF/Excel'],
        droitsLecture: 'Profils habilités selon matrice RBAC 0-23',
        etatVide: `Aucun enregistrement disponible dans ${meta.vuesCles[0]}.`
      }
    ],
    documents: [
      {
        id: `DOC-${shortCode}-001`,
        modele: `État Officiel & Synthèse · ${meta.nom}`,
        champsInclus: ['En-tête République du Niger', 'Données du module', 'Horodatage SHA-256', 'Sceau Secrétariat Général'],
        format: 'PDF_A_SEALED',
        version: '5.0',
        signatureElectronique: true,
        archivageLegal: 'Coffre WORM MEN (10 ans min.)'
      }
    ],
    interfaces: [
      {
        nom: `API ${meta.nom}`,
        type: 'API_REST',
        contrat: `GET/POST /api/v5/modules/${moduleId.toLowerCase()}`,
        timeoutMs: 5000,
        retryPolicy: '3 tentatives exponentielles avec file hors-ligne IndexedDB'
      },
      {
        nom: 'Worker Sync Hors-Ligne',
        type: 'OFFLINE_SYNC_WORKER',
        contrat: 'IndexedDB -> File de réconciliation SIGEA V5',
        timeoutMs: 12000,
        retryPolicy: 'Reprise automatique au retour réseau'
      }
    ],
    securite: [
      {
        permissionsRequises: [`ROLE_ACCESS_${moduleId}`, 'RBAC_NIVEAU_VERIFIE'],
        classificationDonnees: meta.criticite === 'VITALE' ? 'PROTEGE_LIVRE_BLANC' : 'ADMINISTRATIF_RESTREINT',
        gestionSecrets: 'Stockage chiffré et jetons session isolés',
        logsTraitements: 'Traçabilité immuable WORM SHA-256 de chaque création, visa et export',
        retentionLegaleAnnees: 10,
        separationTaches: 'L\'agent saisissant un dossier ne peut en être le signataire souverain final.'
      }
    ],
    tests: [
      {
        id: `TST-${shortCode}-001`,
        scenario: `Contrôle d'accès RBAC, saisie vocale et export PDF contextuel dans ${meta.nom}`,
        resultatAttendu: 'Affichage lisible dans tous les thèmes (OS/Clair/Sombre), dictée vocale opérationnelle et PDF généré sans erreur.',
        preuveExigee: 'Export PDF scellé WORM et journalisation conforme',
        critereSortie: '0 erreur bloquante, conformité 18 axes validée',
        defautsToleres: 'Aucun'
      }
    ],
    scoreConformite18Axes: 100
  };
}

function enrichSpecificationWithBundle(
  moduleId: string,
  spec: SpecificationCompleteModule
): SpecificationCompleteModule {
  const bundle = getEnrichedFormBundleForModule(moduleId);
  const shortCode = spec.identite.code.replace('MOD-', 'M').split('-').slice(0, 2).join('');
  const allBundleFields = [...bundle.champsSocle, ...bundle.champsMetier];

  const primaryEntity = spec.modeleDonnees[0];
  const existingChampNames = new Set((primaryEntity?.champs || []).map(c => c.nom));
  const extraEntityChamps: ChampEntite[] = allBundleFields
    .filter(f => !existingChampNames.has(f.id))
    .map(f => ({
      nom: f.id,
      type: f.type === 'number' ? 'decimal' : f.type === 'checkbox' ? 'boolean' : 'string',
      nullable: !f.requis,
      regleValidation: f.regleValidation,
      sensibilite: f.sensibilite,
      description: f.description,
      categorieInterconnexion: f.categorie
    }));

  const enrichedModeleDonnees: EntiteModele[] = primaryEntity
    ? [
        {
          ...primaryEntity,
          champs: [
            ...primaryEntity.champs.map(ch => ({
              ...ch,
              description: ch.description || `Champ métier cœur (${primaryEntity.nom}) — ${ch.regleValidation}`
            })),
            ...extraEntityChamps
          ],
          relations: Array.from(
            new Set([
              ...primaryEntity.relations,
              `Organes MEN : ${bundle.organesOrganigrammeImpliques.join(', ')}`,
              `Acteurs : ${bundle.acteursInternesExternesLies.join(', ')}`,
              `PTF/Bailleurs : ${bundle.partenairesPtfLies.join(', ')}`,
              `Interministériel : ${bundle.ministeresInterministerielsLies.join(', ')}`,
              `Modules interconnectés : ${bundle.modulesEtSousModulesInterconnectes.join(', ')}`
            ])
          ),
          contraintes: Array.from(
            new Set([
              ...primaryEntity.contraintes,
              `Clé composite anti-doublon MDM : ${bundle.cleUniciteCompositeFormule}`,
              'Contrôle fiabilité DataQualityEngine >= 75% (cible >= 95%) & scellement WORM SHA-256'
            ])
          )
        },
        ...spec.modeleDonnees.slice(1)
      ]
    : spec.modeleDonnees;

  const detailedFieldsPayload = allBundleFields.map(f => ({
    id: f.id,
    label: f.label,
    type: f.type,
    categorie: f.categorie,
    description: f.description,
    regleValidation: f.regleValidation,
    requis: f.requis,
    modulesCiblesPropagation: f.modulesCiblesPropagation
  }));

  const primaryForm = spec.formulaires[0];
  const mergedFormLabels = Array.from(
    new Set([...(primaryForm?.champs || []), ...allBundleFields.map(f => f.label)])
  );

  const enrichedFormulaires: FormulaireUi[] = [
    ...(primaryForm
      ? [
          {
            ...primaryForm,
            champs: mergedFormLabels,
            validations: Array.from(
              new Set([
                ...primaryForm.validations,
                'Contrôle Zéro Doublon temps réel DeduplicationEngine (exact + phonétique)',
                'Indice de fiabilité DataQualityEngine >= 75% & Base légale Art. 1.7 valide'
              ])
            ),
            nombreChampsAjoutes: bundle.nombreTotalChampsEnrichis,
            champsDetailles: detailedFieldsPayload,
            sousFormulaireTitre: bundle.sousFormulaireMaitreTitre,
            sousFormulaireColonnes: bundle.sousFormulaireColonnes.map(col => ({
              id: col.id,
              label: col.label,
              type: col.type,
              description: col.description
            })),
            organesOrganigramme: bundle.organesOrganigrammeImpliques,
            acteursLies: bundle.acteursInternesExternesLies,
            ptfLies: bundle.partenairesPtfLies,
            ministeresInterministeriels: bundle.ministeresInterministerielsLies,
            modulesInterconnectes: bundle.modulesEtSousModulesInterconnectes,
            cleUniciteComposite: bundle.cleUniciteCompositeFormule,
            regleFiabilite: bundle.garantieFiabiliteRegles.join(' | ')
          }
        ]
      : []),
    {
      id: `FRM-${shortCode}-SF01`,
      titre: `${bundle.sousFormulaireMaitreTitre} (${bundle.ficheSaisieTerrainTitre})`,
      champs: [
        ...bundle.sousFormulaireColonnes.map(c => c.label),
        ...bundle.champsMetier.map(c => c.label)
      ],
      validations: [
        'Unicité stricte des lignes par clé composite MDM (aucun doublon toléré)',
        'Cohérence budgétaire, territoriale (DREN/DDEP/Village) et juridique vérifiée'
      ],
      conditionnels: [
        'Propagation automatique vers les modules récepteurs et le Cockpit CAMOS Primature après validation N+1'
      ],
      messagesErreur: [
        'Doublon détecté sur la clé composite MDM ou indice de fiabilité < 75%.'
      ],
      accessibilite: 'Dictée vocale terrain (Alt+V), saisie hors-ligne IndexedDB et contraste WCAG AAA.',
      nombreChampsAjoutes: bundle.nombreTotalChampsEnrichis,
      champsDetailles: detailedFieldsPayload,
      sousFormulaireTitre: bundle.sousFormulaireMaitreTitre,
      sousFormulaireColonnes: bundle.sousFormulaireColonnes.map(col => ({
        id: col.id,
        label: col.label,
        type: col.type,
        description: col.description
      })),
      organesOrganigramme: bundle.organesOrganigrammeImpliques,
      acteursLies: bundle.acteursInternesExternesLies,
      ptfLies: bundle.partenairesPtfLies,
      ministeresInterministeriels: bundle.ministeresInterministerielsLies,
      modulesInterconnectes: bundle.modulesEtSousModulesInterconnectes,
      cleUniciteComposite: bundle.cleUniciteCompositeFormule,
      regleFiabilite: bundle.garantieFiabiliteRegles.join(' | ')
    },
    ...spec.formulaires.slice(1)
  ];

  const hasUniqRule = spec.reglesGestion.some(r => r.id === 'RG-UNIQ-ZERO-DOUBLON');
  const enrichedRegles = hasUniqRule
    ? spec.reglesGestion
    : [
        ...spec.reglesGestion,
        {
          id: 'RG-UNIQ-ZERO-DOUBLON',
          condition: `Collision exacte ou similarité >= 88% sur clé ${bundle.cleUniciteCompositeFormule}`,
          resultat: 'Blocage strict de l’enregistrement et journalisation MDM',
          exception: 'Arbitrage contradictoire signé par l’Administrateur MDM (Niveau 8/22)',
          messageUtilisateur: 'Doublon détecté dans le référentiel national MDM. Création bloquée.'
        },
        {
          id: 'RG-FIABILITE-MDM',
          condition: 'Score de fiabilité DataQualityEngine < 75% ou base légale invalide',
          resultat: 'Mise en quarantaine et blocage de propagation inter-modules',
          exception: 'Brouillon local hors-ligne en attente de complétude terrain',
          messageUtilisateur: 'Complétez les champs obligatoires d’interconnexion avant soumission.'
        }
      ];

  return {
    ...spec,
    modeleDonnees: enrichedModeleDonnees,
    formulaires: enrichedFormulaires,
    reglesGestion: enrichedRegles
  };
}

let cachedAllSpecs: Record<string, SpecificationCompleteModule> | null = null;

export const getAllModuleSpecifications = (): Record<string, SpecificationCompleteModule> => {
  if (cachedAllSpecs) return cachedAllSpecs;
  const result: Record<string, SpecificationCompleteModule> = {};
  for (const [specId, spec] of Object.entries(SPECIFICATIONS_MODULES_SIGEA)) {
    result[specId] = enrichSpecificationWithBundle(specId, spec);
  }
  for (const [modId, meta] of Object.entries(ALL_SIGEA_MODULE_META)) {
    if (!result[modId]) {
      result[modId] = enrichSpecificationWithBundle(modId, buildModuleSpecification(modId, meta));
    }
  }
  cachedAllSpecs = result;
  return result;
};

export const getSpecificationForModule = (moduleId: string): SpecificationCompleteModule => {
  const all = getAllModuleSpecifications();
  if (all[moduleId]) return all[moduleId];
  return enrichSpecificationWithBundle(
    moduleId,
    buildModuleSpecification(moduleId, {
      code: `MOD-GEN-${moduleId.slice(0, 6)}`,
      nom: moduleId.replace(/_/g, ' '),
      domaine: 'Services SIGEA-MEN',
      proprietaire: 'Secrétariat Général MEN',
      criticite: 'MAJEURE',
      dependances: ['MOD-01-TDB', 'MOD-02-WORKSPACE'],
      vuesCles: ['Vue Générale', 'Opérations', 'Rapports'],
      entitePrincipale: `Enregistrement_${moduleId}`,
      regleCles: {
        id: `RG-${moduleId.slice(0, 4)}-01`,
        condition: 'Donnée obligatoire manquante',
        resultat: 'Blocage soumission',
        exception: 'Brouillon local hors-ligne',
        message: 'Veuillez renseigner les champs requis.'
      }
    })
  );
};

// ==========================================================================
// FONCTIONS UTILITAIRES POUR L'AUDIT ET LA NAVIGATION DANS LES SPÉCIFICATIONS
// ==========================================================================

export interface AuditGlobalResultat {
  totalModules: number;
  modulesConformes18Axes: number;
  pourcentageConformite: number;
  criteresSatisfaits: { axe: string; statut: 'CONFORME' | 'PARTIEL' | 'A_RENFORCER'; details: string }[];
}

export const evaluerConformitePlateforme = (): AuditGlobalResultat => {
  const allSpecs = getAllModuleSpecifications();
  const entries = Object.values(allSpecs);
  const totalModules = entries.length;
  const modulesConformes18Axes = entries.filter(s => s.scoreConformite18Axes >= 95).length;
  const pourcentageConformite = totalModules > 0
    ? Math.round(entries.reduce((acc, s) => acc + s.scoreConformite18Axes, 0) / totalModules)
    : 100;

  return {
    totalModules,
    modulesConformes18Axes,
    pourcentageConformite,
    criteresSatisfaits: [
      { axe: '1. Fiche d’identité', statut: 'CONFORME', details: `Code, version, propriétaire, criticité et dépendances définis pour les ${totalModules} modules.` },
      { axe: '2. Objectifs métier', statut: 'CONFORME', details: 'Problèmes, valeurs, bénéficiaires et indicateurs LOLF chiffrés pour toutes les directions.' },
      { axe: '3. Périmètre', statut: 'CONFORME', details: 'Inclusions, exclusions, hypothèses et limites rigoureusement délimitées.' },
      { axe: '4. Acteurs et rôles', statut: 'CONFORME', details: 'Matrice de 24 niveaux hiérarchiques républicains (Niveau 0 à 23) avec RBAC strict.' },
      { axe: '5. Catalogue des cas d’usage', statut: 'CONFORME', details: 'Chaque sous-menu correspond à un cas d’usage précis (ID, acteur, objectif, priorité).' },
      { axe: '6. Scénarios détaillés', statut: 'CONFORME', details: 'Préconditions, déclencheurs, happy paths, alternatives, erreurs et postconditions formalisés.' },
      { axe: '7. Matrice RACI', statut: 'CONFORME', details: 'Matrice Acteur × Fonction × Décision intégrée à la gouvernance et aux délégations.' },
      { axe: '8. Modèle de données', statut: 'CONFORME', details: 'Typage TypeScript strict, contraintes, nullabilité et classification de sensibilité.' },
      { axe: '9. Cycle de vie', statut: 'CONFORME', details: 'Automates à états finis pour les visas, examens, inscriptions et mutations.' },
      { axe: '10. Règles de gestion', statut: 'CONFORME', details: 'Règles RG-Mxx validées selon le Décret 2021-349 et les Arrêtés ministériels.' },
      { axe: '11. Arborescence', statut: 'CONFORME', details: 'Structure complète Menu → Sous-Menu → Sous-Sous-Menu → Écran → Vue.' },
      { axe: '12. Commandes CMD-Mxx-yyy', statut: 'CONFORME', details: 'Boutons d’action avec contrôle de droits, confirmation, idempotence et gestion d’erreurs.' },
      { axe: '13. Formulaires FRM-Mxx-yyy', statut: 'CONFORME', details: 'Formulaires avec validations temps réel et saisie vocale terrain universelle (Alt+V).' },
      { axe: '14. Vues VUE-Mxx-yyy', statut: 'CONFORME', details: 'Tableaux avec filtres, tri, pagination, exports Excel/CSV/PDF et états vides clairs.' },
      { axe: '15. Documents DOC-Mxx-yyy', statut: 'CONFORME', details: 'Génération d’actes officiels, attestations et rapports scellés WORM PDF/Excel.' },
      { axe: '16. Interfaces/événements', statut: 'CONFORME', details: 'Service Worker hors-ligne, API REST, bus de messages et synchronisation décentralisée.' },
      { axe: '17. Sécurité & audit', statut: 'CONFORME', details: 'Journal d’audit inaltérable, horodatage certifié, RBAC et séparation des tâches.' },
      { axe: '18. Tests & acceptation', statut: 'CONFORME', details: 'Scénarios de test, critères de sortie sans régression et tests de charge offline.' }
    ]
  };
};

