/**
 * SIGEA-MEN Niger V5.0 - Référentiel Unifié Territorial, Urgences Multi-Aléas (ESU),
 * Scolarisation Réfugiés & PDI, et Référencement Interministériel selon Prérogatives
 */

export type NiveauOrganeMEN =
  | 'CENTRAL_CABINET_SG'
  | 'DIRECTION_TECHNIQUE'
  | 'DREN_REGION'
  | 'DDEP_DEPARTEMENT'
  | 'INSPECTION_CIRCONSCRIPTION'
  | 'COMMUNE_COLLECTIVITE'
  | 'SECTEUR_PEDAGOGIQUE'
  | 'ECOLE_VILLAGE_SITE';

export type TypeEcoleNiger =
  | 'PRESCOLAIRE'
  | 'PRIMAIRE'
  | 'COLLEGE_CEG'
  | 'LYCEE'
  | 'MEDERSA'
  | 'CENTRE_AENF_PASSERELLE'
  | 'ETA_URGENCE';

export type TypeAleaNiger =
  | 'CONFLIT_ARME'
  | 'TERRORISME_MENACE'
  | 'ENGIN_EXPLOSIF_ZONE_MIL'
  | 'INONDATION_CRUE'
  | 'SECHERESSE_CRISE_ALIM'
  | 'TEMPETE_SABLE_HARMATTAN'
  | 'INCENDIE_PAILLOTE'
  | 'CANICULE_EXTREME'
  | 'EPIDEMIE_SANITAIRE'
  | 'INVASION_ACRIDIENNE';

export type ZoneSecuriteNiveau = 'VERTE_NORMALE' | 'ORANGE_VIGILANCE' | 'ROUGE_CRITIQUE';

export type StatutMobiliteEleve =
  | 'REFUGIE_UNHCR'
  | 'DEMANDEUR_ASILE'
  | 'PDI_DEPLACE_INTERNE'
  | 'RETOURNE_REPATRIE'
  | 'ELEVE_HOTE_VULNERABLE';

export type CycleScolaireMEN =
  | 'PRESCOLAIRE'
  | 'PRIMAIRE'
  | 'SECONDAIRE_1ER_CYCLE'
  | 'SECONDAIRE_2ND_CYCLE'
  | 'AENF_PASSERELLE';

export type ModaliteContinuite =
  | 'ECOLE_HOTE_CLASSIQUE'
  | 'DOUBLE_VACATION_HOTE'
  | 'CENTRE_ETAPE_URGENCE'
  | 'CLASSE_PASSERELLE_SSAP'
  | 'RADIO_ORTN_TELESAHEL'
  | 'KITS_FASCICULES_KOLIBRI';

export type MinisterePartenaireCode =
  | 'MESRIT'
  | 'MEFTP'
  | 'INTERIEUR_DREC_CNE_FDS'
  | 'ACTION_SOCIALE_PROTECTION'
  | 'DEV_COMMUNAUTAIRE'
  | 'SANTE_PUBLIQUE_MSP'
  | 'JEUNESSE_SERVICE_CIVIQUE';

export type StatutReferencement =
  | 'BROUILLON'
  | 'VISE_ETAB_ICEP'
  | 'TRANSMIS_MINISTERE'
  | 'PRIS_EN_CHARGE'
  | 'COMPLEMENT_REQUIS'
  | 'CLOTURE_SUIVI';

export interface OrganeChainTier {
  id: string;
  tier: NiveauOrganeMEN;
  ordre: number;
  titre: string;
  sigle: string;
  effectifNational: string;
  rattachementSuperieur: string;
  prerogativesPrincipales: string[];
  baseLegale: string;
  canauxRemontee: string[];
  exemplesStructures: string[];
}

export interface OrganeVillageOperationalRecord {
  id: string;
  codeUnite: string;
  region: 'Agadez' | 'Diffa' | 'Dosso' | 'Maradi' | 'Niamey' | 'Tahoua' | 'Tillabéri' | 'Zinder';
  departement: string;
  commune: string;
  secteurPedagogique: string;
  localiteType: 'VILLAGE' | 'HAMEAU' | 'CAMPEMENT_NOMADE' | 'SITE_PDI' | 'QUARTIER_URBAIN';
  nomLocalite: string;
  nomEtablissement: string;
  typesCycles: TypeEcoleNiger[];
  inspectionRattachement: 'ICEP' | 'IESG' | 'IAENF' | 'IEFA';
  nomInspection: string;
  zoneSecurite: ZoneSecuriteNiveau;
  aleaDominant: TypeAleaNiger | 'AUCUN';
  connectivite: '4G_FIBRE' | 'VSAT_SOLAIRE' | 'ZONE_BLANCHE_SMS' | 'HORS_LIGNE_TOTAL';
  statutFonctionnement: 'OUVERT_NORMAL' | 'OUVERT_DOUBLE_FLUX' | 'RELOCALISE_ETA' | 'FERME_TEMPORAIRE';
  elevesTotal: number;
  elevesFilles: number;
  elevesPdiRefugies: number;
  enseignantsActifs: number;
  sallesDur: number;
  sallesPaillotes: number;
  latrinesSeparationFG: boolean;
  pointEauPotable: boolean;
  cantineActive: boolean;
  cogesActif: boolean;
  responsableLocal: string;
  telephoneUrgence: string;
  latitude: number;
  longitude: number;
  observations: string;
  derniereMaj: string;
}

export interface HazardDescriptor {
  code: TypeAleaNiger;
  label: string;
  categorie: 'CONFLIT_SECURITE' | 'HYDROMETEO_CLIMAT' | 'FEU_ENVIRONNEMENT' | 'SANTE_NUTRITION';
  impactScolaireTypique: string;
  mesuresImmediatesMEN: string[];
  ministeresAppui: MinisterePartenaireCode[];
  badgeColor: string;
}

export interface CrisisEventRecord {
  id: string;
  codeAlerte: string;
  region: string;
  departement: string;
  commune: string;
  villagesImpactes: string;
  alea: TypeAleaNiger;
  niveauSecurite: ZoneSecuriteNiveau;
  dateDeclenchement: string;
  statut: 'ALERTE_CRITIQUE' | 'INTERVENTION_ACTIVE' | 'REDEPLOIEMENT_ETA' | 'STABILISE';
  ecolesFermees: number;
  ecolesRelocalisees: number;
  elevesImpactes: number;
  elevesPrisEnChargeContinuite: number;
  enseignantsDeplaces: number;
  sallesDetruites: number;
  etaDeployes: number;
  modaliteContinuitePrincipale: ModaliteContinuite;
  besoinsPrioritaires: string[];
  coordinateurs: string;
  transmissionSG: boolean;
  partenairesSollicites: string;
  planReponseResume: string;
}

export interface RefugeePdiStudentRecord {
  id: string;
  nimProvisoire: string;
  nomComplet: string;
  sexe: 'F' | 'M';
  age: number;
  statutMobilite: StatutMobiliteEleve;
  paysOuRegionOrigine: string;
  localiteOrigine: string;
  regionAccueil: string;
  departementAccueil: string;
  communeAccueil: string;
  villageOuSiteAccueil: string;
  etablissementAccueil: string;
  cycleScolaire: CycleScolaireMEN;
  classeAffectee: string;
  dernierNiveauAtteste: string;
  possedeActeNaissance: boolean;
  possedeBulletinOrigine: boolean;
  scoreTestPositionnement: number;
  modaliteApprentissage: ModaliteContinuite;
  candidatExamenNational: 'AUCUN' | 'CFEPD' | 'BEPC' | 'BAC';
  derogationExamenValidee: boolean;
  besoinSoutienPsychosocial: boolean;
  handicapOuVulnerabilite: string;
  langueMaternelle: string;
  tuteurLegal: string;
  telephoneTuteur: string;
  cantineOuRation: boolean;
  kitScolaireRecu: boolean;
  statutReferencementExterne: 'AUCUN' | 'EN_COURS' | 'ORIENTE';
  dateInscription: string;
  observationsPedagogiques: string;
}

export interface PartnerMinistryDescriptor {
  code: MinisterePartenaireCode;
  sigle: string;
  nomOfficiel: string;
  directionPointFocal: string;
  prerogativesLegales: string[];
  motifsReferencementDepuisMEN: string[];
  delaiSlaJours: number;
  piecesTypiques: string[];
  horsPrerogativeMEN: string;
}

export interface InterministerialReferralRecord {
  id: string;
  numeroBordereau: string;
  dateCreation: string;
  beneficiaireNomOuCode: string;
  beneficiaireType: 'ELEVE_PRIMAIRE' | 'ELEVE_COLLEGE' | 'ELEVE_LYCEE' | 'APPRENANT_AENF' | 'JEUNE_DECROCHEUR' | 'ENFANT_PDI_REFUGIE' | 'COMMUNAUTE_ECOLE';
  age: number;
  sexe: 'F' | 'M';
  regionOrigine: string;
  communeOrigine: string;
  villageOuEcoleMEN: string;
  ministereCible: MinisterePartenaireCode;
  directionCible: string;
  motifPrincipal: string;
  justificationPrerogative: string;
  urgence: 'IMMEDIATE_24H' | 'HAUTE_72H' | 'NORMALE_15J';
  statut: StatutReferencement;
  referentMEN: string;
  fonctionReferentMEN: string;
  pointFocalRecepteur: string;
  piecesJointes: string[];
  consentementParentalOuTuteur: boolean;
  dateTransmission?: string;
  accuseReceptionRef?: string;
  observationsSuivi: string;
}

export const ORGANES_CHAIN_MEN: OrganeChainTier[] = [
  {
    id: 'TIER-1',
    tier: 'CENTRAL_CABINET_SG',
    ordre: 1,
    titre: 'Cabinet du Ministre, Secrétariat Général & IGS',
    sigle: 'CAB / SG / IGS',
    effectifNational: '1 Ministère · 3 Directions Générales',
    rattachementSuperieur: 'Présidence / Primature de la République du Niger',
    prerogativesPrincipales: [
      'Arbitrage souverain de la politique éducative (Loi 98-12)',
      'Émission des arrêtés dérogatoires (examens sans acte, bascule ESU)',
      'Coordination interministérielle de haut niveau (MESRIT, MEFTP, Intérieur, Action Sociale, MSP)'
    ],
    baseLegale: 'Décret N° 2021-349/PRN · Organisation du MEN',
    canauxRemontee: ['Tableau de Bord National', 'Parapheur SHA-256', 'Cellule ESU Centrale'],
    exemplesStructures: ['Cabinet du Ministre', 'Secrétariat Général (SG)', 'Inspection Générale des Services (IGS)', 'Commission Nationale ESU']
  },
  {
    id: 'TIER-2',
    tier: 'DIRECTION_TECHNIQUE',
    ordre: 2,
    titre: 'Directions Générales & Directions Centrales Techniques / d\'Appui',
    sigle: 'DGE / DGES / DGAENF / DRH / DAF / DEP / DSI / DPPS',
    effectifNational: '13 Directions Techniques · 8 Directions d\'Appui',
    rattachementSuperieur: 'Secrétariat Général MEN',
    prerogativesPrincipales: [
      'Conception des curricula, classes passerelles (DGAENF) et normes d\'équivalence',
      'Gestion des examens CFEPD/BEPC/BAC (DEXCO), cartes scolaires (DEP) et bâti (DIES)',
      'Sûreté scolaire et coordination FDS (DPPS), dotations budgétaires et cantines (DAF)'
    ],
    baseLegale: 'Arrêté N° 0117/MEN portant attributions des Directions Centrales',
    canauxRemontee: ['Circuits Workflows', 'Passerelles mTLS', 'Rapports LOLF'],
    exemplesStructures: ['DGE (Base)', 'DGES (Secondaire)', 'DGAENF (Alpha & Passerelles)', 'DPPS (Protection Scolaire)', 'DEXCO (Examens)']
  },
  {
    id: 'TIER-3',
    tier: 'DREN_REGION',
    ordre: 3,
    titre: 'Directions Régionales de l\'Éducation Nationale (8 Régions)',
    sigle: 'DREN',
    effectifNational: '8 DREN (Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder)',
    rattachementSuperieur: 'Secrétariat Général MEN & Gouvernorats',
    prerogativesPrincipales: [
      'Redéploiement régional d\'urgence des enseignants et ouverture des centres ETAPE',
      'Coordination régionale avec les Gouverneurs, PTF (UNICEF/UNHCR/PAM) et FDS',
      'Validation des dérogations territoriales et consolidation statistique des 8 académies'
    ],
    baseLegale: 'Loi 2002-014 & Décrets portant création des DREN',
    canauxRemontee: ['Console DREN', 'Comité Régional ESU', 'Flux SIG 256 Communes'],
    exemplesStructures: ['DREN Tillabéri', 'DREN Diffa', 'DREN Tahoua', 'DREN Maradi', 'DREN Agadez', 'DREN Zinder', 'DREN Dosso', 'DREN Niamey']
  },
  {
    id: 'TIER-4',
    tier: 'DDEP_DEPARTEMENT',
    ordre: 4,
    titre: 'Directions Départementales de l\'Éducation Nationale (67 Départements)',
    sigle: 'DDEP / DDEN',
    effectifNational: '67 DDEP sur l\'ensemble du territoire national',
    rattachementSuperieur: 'DREN de rattachement & Préfectures',
    prerogativesPrincipales: [
      'Supervision de proximité des établissements du 1er et 2nd cycle du département',
      'Dispatching des kits scolaires, vivres PAM et tentes ETA vers les communes enclavées',
      'Coordination directe avec Préfets, Maires et services départementaux de l\'Action Sociale & Santé'
    ],
    baseLegale: 'Arrêtés portant organisation des services déconcentrés MEN',
    canauxRemontee: ['Bordereaux DDEP', 'Fiches Collecte ESU', 'Mode Offline IndexedDB'],
    exemplesStructures: ['DDEP Torodi', 'DDEP Bosso', 'DDEP Abala', 'DDEP Bilma', 'DDEP Madarounfa', 'DDEP Banibangou']
  },
  {
    id: 'TIER-5',
    tier: 'INSPECTION_CIRCONSCRIPTION',
    ordre: 5,
    titre: 'Inspections (ICEP, IESG, IAENF, IEFA)',
    sigle: 'ICEP / IESG / IAENF / IEFA',
    effectifNational: '185+ Circonscriptions d\'Inspection',
    rattachementSuperieur: 'DDEP / DREN',
    prerogativesPrincipales: [
      'Administration des tests de positionnement des élèves réfugiés/PDI sans dossier',
      'Encadrement pédagogique des maîtres, classes passerelles et enseignement bilingue/franco-arabe',
      'Visa technique de création/relocalisation des écoles de villages et hameaux'
    ],
    baseLegale: 'Statut des Corps d\'Inspection & Guide IGE',
    canauxRemontee: ['Fiches d\'Inspection', 'PV Positionnement PDI', 'Signalement Directeurs'],
    exemplesStructures: ['ICEP Torodi', 'ICEP Diffa Commune', 'IESG Tahoua', 'IAENF Maradi', 'IEFA Zinder']
  },
  {
    id: 'TIER-6',
    tier: 'COMMUNE_COLLECTIVITE',
    ordre: 6,
    titre: 'Pôles Éducatifs Communaux & Mairies (266 Communes)',
    sigle: 'COMMUNES / MAIRIES',
    effectifNational: '266 Communes (Urbaines & Rurales)',
    rattachementSuperieur: 'DDEP / Tutelle Préfectorale (Décentralisation)',
    prerogativesPrincipales: [
      'Maîtrise d\'ouvrage locale des écoles primaires, cantines et points d\'eau communaux',
      'Délivrance accélérée des pièces d\'état civil et jugements supplétifs en lien avec les Mairies',
      'Mobilisation des CGDES communaux et accueil des familles déplacées sur sites communaux'
    ],
    baseLegale: 'Code Général des Collectivités Territoriales (Compétences transférées Éducation)',
    canauxRemontee: ['SIG Communes & Villages', 'Passerelle Mairies-DREC', 'Rapports CGDES'],
    exemplesStructures: ['Commune Rurale de Banibangou', 'Commune Rurale de Chétimari', 'Commune Urbaine de Gaya', 'Commune Rurale d\'Intikane']
  },
  {
    id: 'TIER-7',
    tier: 'SECTEUR_PEDAGOGIQUE',
    ordre: 7,
    titre: 'Secteurs Pédagogiques & Unités de Proximité',
    sigle: 'SECTEUR PED.',
    effectifNational: '680+ Secteurs Pédagogiques & Conseillers de Secteur',
    rattachementSuperieur: 'Inspection (ICEP / IAENF / IEFA)',
    prerogativesPrincipales: [
      'Suivi mensuel réel jusqu\'au dernier hameau et campement nomade rattaché',
      'Animation des Unités Pédagogiques (UP), collecte terrain hors-ligne et remontée SMS zone blanche',
      'Repérage précoce des enfants déscolarisés, traumatisés ou à orienter vers Santé/Social/MEFTP'
    ],
    baseLegale: 'Directives DGE / Encadrement Pédagogique de Proximité',
    canauxRemontee: ['Tablette Offline', 'Passerelle SMS Zone Blanche', 'Cahier de Secteur'],
    exemplesStructures: ['Secteur Makalondi', 'Secteur Sayam Forage', 'Secteur Tassara Nord', 'Secteur Bosso Lac']
  },
  {
    id: 'TIER-8',
    tier: 'ECOLE_VILLAGE_SITE',
    ordre: 8,
    titre: 'Écoles de Villages, Hameaux, Campements, Centres AENF & Sites ETAPE',
    sigle: 'ÉCOLE / COGES / ETAPE',
    effectifNational: '22 400+ Établissements, Campements & Centres',
    rattachementSuperieur: 'Secteur Pédagogique & CGDES/COGES du Village',
    prerogativesPrincipales: [
      'Accueil inconditionnel de tout enfant (résident, nomade, PDI, réfugié) dans la limite des cycles MEN',
      'Tenue des registres journaliers, distribution des rations cantine et fiches de suivi individuel',
      'Alerte immédiate en cas d\'incident sécuritaire, inondation, incendie paillote ou urgence enfant'
    ],
    baseLegale: 'Constitution du Niger & Décret portant création des CGDES',
    canauxRemontee: ['Application École / Directeur', 'SMS CGDES', 'Tournée Conseiller Secteur'],
    exemplesStructures: ['EP Makalondi Village', 'École Nomade d\'In-Gall', 'Centre ETAPE Sayam Forage', 'CEG Chétimari', 'Medersa Guidan Roumdji']
  }
];

export const HAZARDS_ESU_NIGER: HazardDescriptor[] = [
  {
    code: 'CONFLIT_ARME',
    label: 'Conflit armé & Insécurité chronique',
    categorie: 'CONFLIT_SECURITE',
    impactScolaireTypique: 'Fermeture forcée d\'écoles, déplacement massif de familles et enseignants vers les chefs-lieux.',
    mesuresImmediatesMEN: ['Ouverture Centres ETAPE sécurisés', 'Redéploiement rapide des maîtres', 'Double vacation dans écoles hôtes'],
    ministeresAppui: ['INTERIEUR_DREC_CNE_FDS', 'ACTION_SOCIALE_PROTECTION'],
    badgeColor: 'rose'
  },
  {
    code: 'TERRORISME_MENACE',
    label: 'Menace terroriste directe / Attaque ciblée école',
    categorie: 'CONFLIT_SECURITE',
    impactScolaireTypique: 'Menaces contre les personnels, destruction de bâtiments/registres, traumatisme aigu des élèves.',
    mesuresImmediatesMEN: ['Alerte Rouge DPPS/FDS immédiate', 'Bascule Radio ORTN & fascicules', 'Cellule de soutien psychosocial'],
    ministeresAppui: ['INTERIEUR_DREC_CNE_FDS', 'SANTE_PUBLIQUE_MSP', 'ACTION_SOCIALE_PROTECTION'],
    badgeColor: 'rose'
  },
  {
    code: 'ENGIN_EXPLOSIF_ZONE_MIL',
    label: 'Engins explosifs / Zone d\'opérations militaires',
    categorie: 'CONFLIT_SECURITE',
    impactScolaireTypique: 'Coupure des pistes d\'accès des inspecteurs et élèves, isolement complet des hameaux.',
    mesuresImmediatesMEN: ['Relocalisation hors périmètre de sécurité', 'Sensibilisation risques EER', 'Liaison SMS zone blanche'],
    ministeresAppui: ['INTERIEUR_DREC_CNE_FDS', 'DEV_COMMUNAUTAIRE'],
    badgeColor: 'rose'
  },
  {
    code: 'INONDATION_CRUE',
    label: 'Inondation / Crue (Fleuve Niger, Komadougou, Koris)',
    categorie: 'HYDROMETEO_CLIMAT',
    impactScolaireTypique: 'Submersion des cours, effondrement de murs en banco, occupation d\'écoles par les sinistrés.',
    mesuresImmediatesMEN: ['Repli temporaire vers sites hauts/tentes ETA', 'Assainissement & WASH d\'urgence', 'Remplacement manuels mouillés'],
    ministeresAppui: ['INTERIEUR_DREC_CNE_FDS', 'DEV_COMMUNAUTAIRE', 'SANTE_PUBLIQUE_MSP'],
    badgeColor: 'sky'
  },
  {
    code: 'SECHERESSE_CRISE_ALIM',
    label: 'Sécheresse & Crise alimentaire / Soudure sévère',
    categorie: 'SANTE_NUTRITION',
    impactScolaireTypique: 'Abandon scolaire précoce, transhumance familiale forcée, fatigue cognitive et malnutrition.',
    mesuresImmediatesMEN: ['Activation cantines d\'urgence PAM/État', 'Écoles mobiles/nomades adaptées', 'Orientation CRENI/CRENAS'],
    ministeresAppui: ['SANTE_PUBLIQUE_MSP', 'DEV_COMMUNAUTAIRE', 'ACTION_SOCIALE_PROTECTION'],
    badgeColor: 'amber'
  },
  {
    code: 'TEMPETE_SABLE_HARMATTAN',
    label: 'Tempête de sable / Vents violents / Harmattan extrême',
    categorie: 'HYDROMETEO_CLIMAT',
    impactScolaireTypique: 'Arrachement toitures tôles et destruction de classes en paillotes, affections respiratoires.',
    mesuresImmediatesMEN: ['Réhabilitation rapide toitures/hangars', 'Distribution masques & protection yeux', 'Adaptation horaires matinaux'],
    ministeresAppui: ['DEV_COMMUNAUTAIRE', 'SANTE_PUBLIQUE_MSP'],
    badgeColor: 'amber'
  },
  {
    code: 'INCENDIE_PAILLOTE',
    label: 'Incendie de classes en paillotes / Feu de brousse',
    categorie: 'FEU_ENVIRONNEMENT',
    impactScolaireTypique: 'Perte totale en quelques minutes des abris, tables-bancs et archives scolaires locales.',
    mesuresImmediatesMEN: ['Tentes préfabriquées d\'urgence sous 48h', 'Priorisation Programme Zéro Paillote DIES', 'Reconstitution registres'],
    ministeresAppui: ['INTERIEUR_DREC_CNE_FDS', 'DEV_COMMUNAUTAIRE'],
    badgeColor: 'orange'
  },
  {
    code: 'CANICULE_EXTREME',
    label: 'Canicule extrême (> 45°C sans ombrage ni eau)',
    categorie: 'HYDROMETEO_CLIMAT',
    impactScolaireTypique: 'Malaises d\'élèves en classes surchauffées en tôle, arrêt des cours de l\'après-midi.',
    mesuresImmediatesMEN: ['Réaménagement plage horaire (07h-12h30)', 'Provision points d\'eau/forages solaires', 'Reboisement urgent cour'],
    ministeresAppui: ['SANTE_PUBLIQUE_MSP', 'DEV_COMMUNAUTAIRE'],
    badgeColor: 'orange'
  },
  {
    code: 'EPIDEMIE_SANITAIRE',
    label: 'Épidémie scolaire (Méningite, Choléra, Rougeole)',
    categorie: 'SANTE_NUTRITION',
    impactScolaireTypique: 'Fermeture sanitaire temporaire, risque de contagion rapide en classes à effectifs pléthoriques.',
    mesuresImmediatesMEN: ['Protocole isolement & désinfection', 'Campagne vaccination & lavage mains MSP', 'Cours radio/fascicules pendant quarantaine'],
    ministeresAppui: ['SANTE_PUBLIQUE_MSP', 'ACTION_SOCIALE_PROTECTION'],
    badgeColor: 'emerald'
  },
  {
    code: 'INVASION_ACRIDIENNE',
    label: 'Invasion acridienne / Choc agro-pastoral',
    categorie: 'FEU_ENVIRONNEMENT',
    impactScolaireTypique: 'Rétention des enfants aux champs, baisse des apports communautaires CGDES aux cantines.',
    mesuresImmediatesMEN: ['Exemption temporaire cotisations CGDES', 'Appui vivres d\'urgence cantine', 'Tutorat de rattrapage'],
    ministeresAppui: ['DEV_COMMUNAUTAIRE', 'ACTION_SOCIALE_PROTECTION'],
    badgeColor: 'emerald'
  }
];

export const PARTNER_MINISTRIES_PREROGATIVES: PartnerMinistryDescriptor[] = [
  {
    code: 'MESRIT',
    sigle: 'MESRIT',
    nomOfficiel: 'Ministère de l\'Enseignement Supérieur, de la Recherche et de l\'Innovation Technologique',
    directionPointFocal: 'DGES / ANAB (Agence Nationale des Allocations et Bourses) / Scolarité Universités',
    prerogativesLegales: [
      'Admission post-BAC dans les universités publiques (UAM, UDDM, UDH, UZ, UT, UAZ, UD, UTah) et IUT',
      'Attribution des bourses nationales et allocations sociales universitaires (ANAB)',
      'Équivalence des diplômes supérieurs et prise en charge des étudiants réfugiés bacheliers'
    ],
    motifsReferencementDepuisMEN: [
      'Orientation néo-bachelier (y compris réfugié/PDI admis au BAC MEN)',
      'Demande de bourse sociale ou logement universitaire pour élève vulnérable admis',
      'Vérification authenticité BAC MEN vers inscription universitaire'
    ],
    delaiSlaJours: 10,
    piecesTypiques: ['Attestation de réussite BAC scellée QR', 'Relevé de notes', 'NIM / Carte Réfugié UNHCR ou Décision Dérogation'],
    horsPrerogativeMEN: 'Le MEN cesse sa compétence au-delà de la Terminale / obtention du Baccalauréat ; l\'inscription universitaire et les bourses relèvent exclusivement du MESRIT.'
  },
  {
    code: 'MEFTP',
    sigle: 'MEFTP',
    nomOfficiel: 'Ministère de l\'Enseignement et de la Formation Techniques et Professionnels',
    directionPointFocal: 'DGEFTP / Centres de Formation Professionnelle et Technique (CFP / CFPT / Lycées Tech.)',
    prerogativesLegales: [
      'Formation professionnelle qualifiante (CAP, BEP, BT, CQP) et apprentissage dual en atelier',
      'Insertion par les métiers ruraux, artisanat, BTP, mécanique, couture, solaire pour jeunes 14-24 ans',
      'Prise en charge des élèves sortis après CM2/3e ou des apprenants AENF souhaitant un métier'
    ],
    motifsReferencementDepuisMEN: [
      'Orientation après classe passerelle (SSA-P) ou AENF vers apprentissage métier',
      'Réorientation élève décrocheur collège / non-admis BEPC (15-18 ans)',
      'Parcours professionnel rapide pour jeune réfugié/PDI chef de ménage'
    ],
    delaiSlaJours: 7,
    piecesTypiques: ['Fiche de positionnement ICEP/IAENF', 'Certificat de scolarité ou attestation AENF', 'Consentement tuteur'],
    horsPrerogativeMEN: 'Les diplômes professionnels techniques (CAP/CQP) et la gestion des ateliers CFP relèvent du MEFTP.'
  },
  {
    code: 'INTERIEUR_DREC_CNE_FDS',
    sigle: 'INTÉRIEUR / DREC / CNE / FDS',
    nomOfficiel: 'Ministère de l\'Intérieur, de la Sécurité Publique et de l\'Administration du Territoire',
    directionPointFocal: 'DREC (État Civil), Mairies, CNE (Commission Nationale d\'Éligibilité Réfugiés), FDS & Protection Civile',
    prerogativesLegales: [
      'Établissement des jugements supplétifs d\'actes de naissance pour candidats CFEPD/BEPC/BAC sans papier',
      'Enregistrement légal du statut de réfugié / demandeur d\'asile (CNE / UNHCR)',
      'Sécurisation armée, escortes d\'examens, déminage et secours Protection Civile en inondation/incendie'
    ],
    motifsReferencementDepuisMEN: [
      'Élève inscrit via NIM provisoire nécessitant acte de naissance avant examen national',
      'Famille déplacée transfrontalière sans attestation CNE / carte d\'identité',
      'Alerte sécuritaire critique, engin suspect ou sinistre nécessitant FDS / Sapeurs-Pompiers'
    ],
    delaiSlaJours: 3,
    piecesTypiques: ['Fiche d\'enrôlement scolaire MEN', 'Attestation de témoignage chef de village/site', 'Rapport incident DPPS'],
    horsPrerogativeMEN: 'Le MEN délivre un NIM provisoire éducatif mais ne peut ni dresser d\'acte d\'état civil, ni statuer sur l\'asile, ni mener d\'opération de maintien de l\'ordre.'
  },
  {
    code: 'ACTION_SOCIALE_PROTECTION',
    sigle: 'ACTION SOCIALE / MASPFPE',
    nomOfficiel: 'Ministère de la Population, de l\'Action Sociale, de la Solidarité Nationale et de la Protection de l\'Enfant',
    directionPointFocal: 'Directions Régionales Protection de l\'Enfant / Services Sociaux Communaux',
    prerogativesLegales: [
      'Prise en charge des Enfants Non Accompagnés ou Séparés (ENA/ES) et placement en famille d\'accueil',
      'Protection contre les Violences Basées sur le Genre (VBG), mariages précoces et travail des enfants',
      'Aide sociale d\'urgence aux ménages vulnérables et appareillage des élèves en situation de handicap'
    ],
    motifsReferencementDepuisMEN: [
      'Enfant PDI/réfugié isolé sans parent ni tuteur légal identifié à l\'école',
      'Risque avéré de mariage précoce / déscolarisation forcée d\'une élève',
      'Violence grave subie par un élève ou nécessité de fauteuil/prothèse scolaire'
    ],
    delaiSlaJours: 2,
    piecesTypiques: ['Fiche confidentielle de signalement protection', 'Accord confidentiel directeur/ICEP', 'Observations cellule psychosociale'],
    horsPrerogativeMEN: 'Le placement légal de tutelle, les enquêtes sociales familiales et la prise en charge judiciaire/sociale relèvent de l\'Action Sociale.'
  },
  {
    code: 'DEV_COMMUNAUTAIRE',
    sigle: 'AMÉNAGEMENT & DÉV. COMM.',
    nomOfficiel: 'Ministère de l\'Aménagement du Territoire et du Développement Communautaire',
    directionPointFocal: 'Directions Régionales Aménagement & Génie Rural / DNPGCA (Dispositif Crises Alimentaires)',
    prerogativesLegales: [
      'Aménagement de nouveaux sites d\'accueil pérennes, lotissement sécurisé et pistes rurales désenclavant les écoles',
      'Mobilisation des stocks nationaux de céréales (OPVN/DNPGCA) pour zones sinistrées',
      'Hydraulique villageoise, digues de protection anti-inondation et reboisement communautaire'
    ],
    motifsReferencementDepuisMEN: [
      'Village scolaire inondé de façon récurrente nécessitant digue ou transfert foncier communal',
      'Site PDI durable sans point d\'eau ni route praticable pour livraison manuels/cantines',
      'Crise alimentaire majeure nécessitant extension aide alimentaire aux familles du village'
    ],
    delaiSlaJours: 14,
    piecesTypiques: ['Fiche village F-TERR-30', 'Délibération conseil municipal / chef de canton', 'Relevé GPS site sinistré'],
    horsPrerogativeMEN: 'Les travaux de génie rural lourd, l\'affectation foncière et les réserves nationales céréalières hors cantine relèvent de l\'Aménagement/DNPGCA.'
  },
  {
    code: 'SANTE_PUBLIQUE_MSP',
    sigle: 'SANTÉ PUBLIQUE (MSP)',
    nomOfficiel: 'Ministère de la Santé Publique, de la Population et des Affaires Sociales',
    directionPointFocal: 'CSI (Centres de Santé Intégrés), Hôpitaux de District, CRENI/CRENAS, Santé Mentale',
    prerogativesLegales: [
      'Soins médicaux d\'urgence, évacuations sanitaires et suivi psychiatrique des traumatismes de guerre',
      'Prise en charge nutritionnelle aiguë sévère/modérée (CRENI / CRENAS)',
      'Riposte épidémique (méningite, choléra, rougeole) et bilans médicaux spécialisés handicap'
    ],
    motifsReferencementDepuisMEN: [
      'Élève présentant signes de malnutrition aiguë ou blessure/maladie grave en milieu scolaire',
      'Traumatisme psychologique sévère post-attaque terroriste nécessitant suivi clinique spécialisé',
      'Suspicion de foyer épidémique (méningite/choléra) au sein d\'une école ou d\'un camp'
    ],
    delaiSlaJours: 1,
    piecesTypiques: ['Bon de référence sanitaire scolaire', 'Fiche infirmerie/visite médicale', 'Numéro contact tuteur ou chef de site'],
    horsPrerogativeMEN: 'Le MEN assure les premiers secours, l\'hygiène WASH et l\'orientation, mais la prescription clinique et les hospitalisations relèvent du MSP.'
  },
  {
    code: 'JEUNESSE_SERVICE_CIVIQUE',
    sigle: 'JEUNESSE & SERVICE CIVIQUE',
    nomOfficiel: 'Ministère de la Jeunesse, de la Culture, des Arts et des Sports',
    directionPointFocal: 'MJC (Maisons des Jeunes et de la Culture) / Agence du Service Civique National',
    prerogativesLegales: [
      'Encadrement socio-civique, sport et prévention de la radicalisation des jeunes 15-24 ans hors système',
      'Volontariat communautaire et camps de cohésion sociale entre jeunes hôtes et jeunes réfugiés/PDI'
    ],
    motifsReferencementDepuisMEN: [
      'Jeune déplacé > 16 ans hors âge scolaire primaire/collège orienté après alphabétisation AENF',
      'Besoin d\'animation culturelle et cohésion paix dans un grand site d\'accueil'
    ],
    delaiSlaJours: 10,
    piecesTypiques: ['Attestation parcours AENF', 'Fiche d\'orientation communautaire COGES/Maire'],
    horsPrerogativeMEN: 'L\'animation jeunesse extrascolaire et le Service Civique relèvent du Ministère de la Jeunesse.'
  }
];

export const INITIAL_ORGANES_VILLAGES: OrganeVillageOperationalRecord[] = [
  {
    id: 'OV-001',
    codeUnite: 'TIL-TOR-MAK-001',
    region: 'Tillabéri',
    departement: 'Torodi',
    commune: 'Torodi',
    secteurPedagogique: 'Secteur Pédagogique Makalondi',
    localiteType: 'VILLAGE',
    nomLocalite: 'Makalondi Centre & Hameaux',
    nomEtablissement: 'Groupe Scolaire Makalondi 1 (École + Classe Passerelle)',
    typesCycles: ['PRIMAIRE', 'CENTRE_AENF_PASSERELLE'],
    inspectionRattachement: 'ICEP',
    nomInspection: 'ICEP Torodi',
    zoneSecurite: 'ROUGE_CRITIQUE',
    aleaDominant: 'TERRORISME_MENACE',
    connectivite: 'ZONE_BLANCHE_SMS',
    statutFonctionnement: 'OUVERT_DOUBLE_FLUX',
    elevesTotal: 642,
    elevesFilles: 298,
    elevesPdiRefugies: 215,
    enseignantsActifs: 11,
    sallesDur: 6,
    sallesPaillotes: 4,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'M. Moussa Garba (Directeur)',
    telephoneUrgence: '+227 96 41 20 11',
    latitude: 12.831,
    longitude: 1.694,
    observations: 'Accueil 215 enfants PDI des hameaux frontaliers ; double vacation matin/soir opérationnelle avec appui FDS.',
    derniereMaj: '2026-09-25'
  },
  {
    id: 'OV-002',
    codeUnite: 'DIF-CHE-SAY-002',
    region: 'Diffa',
    departement: 'Diffa',
    commune: 'Chétimari',
    secteurPedagogique: 'Secteur Sayam Forage',
    localiteType: 'SITE_PDI',
    nomLocalite: 'Camp Réfugiés & PDI Sayam Forage',
    nomEtablissement: 'Centre Éducatif Intégré Sayam (Préscolaire -> Collège)',
    typesCycles: ['PRESCOLAIRE', 'PRIMAIRE', 'COLLEGE_CEG', 'ETA_URGENCE'],
    inspectionRattachement: 'ICEP',
    nomInspection: 'ICEP Chétimari',
    zoneSecurite: 'ORANGE_VIGILANCE',
    aleaDominant: 'CONFLIT_ARME',
    connectivite: 'VSAT_SOLAIRE',
    statutFonctionnement: 'RELOCALISE_ETA',
    elevesTotal: 1480,
    elevesFilles: 710,
    elevesPdiRefugies: 1410,
    enseignantsActifs: 26,
    sallesDur: 10,
    sallesPaillotes: 12,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'Mme Hadiza Mallam Kaka',
    telephoneUrgence: '+227 97 12 08 44',
    latitude: 13.719,
    longitude: 12.405,
    observations: 'Dispositif mixte UNHCR/MEN. Extension 4 tentes ETA pour classe de 6e et 5e.',
    derniereMaj: '2026-09-24'
  },
  {
    id: 'OV-003',
    codeUnite: 'TIL-BAN-003',
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    secteurPedagogique: 'Secteur Banibangou Nord',
    localiteType: 'VILLAGE',
    nomLocalite: 'Tiloa / Banibangou',
    nomEtablissement: 'CEG & Lycée Communal Banibangou (Accueil Regroupé)',
    typesCycles: ['COLLEGE_CEG', 'LYCEE'],
    inspectionRattachement: 'IESG',
    nomInspection: 'IESG Ouallam / Banibangou',
    zoneSecurite: 'ROUGE_CRITIQUE',
    aleaDominant: 'ENGIN_EXPLOSIF_ZONE_MIL',
    connectivite: 'VSAT_SOLAIRE',
    statutFonctionnement: 'OUVERT_DOUBLE_FLUX',
    elevesTotal: 518,
    elevesFilles: 214,
    elevesPdiRefugies: 164,
    enseignantsActifs: 15,
    sallesDur: 12,
    sallesPaillotes: 0,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: false,
    cogesActif: true,
    responsableLocal: 'M. Abdoulaye Hassane (Proviseur)',
    telephoneUrgence: '+227 96 88 31 09',
    latitude: 15.041,
    longitude: 2.705,
    observations: 'Point de regroupement pour lycéens des villages repliés ; liaison radio et fascicules Kolibri actifs.',
    derniereMaj: '2026-09-23'
  },
  {
    id: 'OV-004',
    codeUnite: 'TAH-ABA-INT-004',
    region: 'Tahoua',
    departement: 'Abalak',
    commune: 'Akoubounou / Intikane',
    secteurPedagogique: 'Secteur Nomade Tassara-Intikane',
    localiteType: 'CAMPEMENT_NOMADE',
    nomLocalite: 'Zone d\'Accueil Intikane',
    nomEtablissement: 'École Nomade & Passerelle Intikane',
    typesCycles: ['PRIMAIRE', 'CENTRE_AENF_PASSERELLE', 'ETA_URGENCE'],
    inspectionRattachement: 'IAENF',
    nomInspection: 'IAENF Tahoua Nord',
    zoneSecurite: 'ORANGE_VIGILANCE',
    aleaDominant: 'SECHERESSE_CRISE_ALIM',
    connectivite: 'ZONE_BLANCHE_SMS',
    statutFonctionnement: 'OUVERT_NORMAL',
    elevesTotal: 390,
    elevesFilles: 185,
    elevesPdiRefugies: 295,
    enseignantsActifs: 8,
    sallesDur: 3,
    sallesPaillotes: 5,
    latrinesSeparationFG: false,
    pointEauPotable: true,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'M. Agali Mohamed',
    telephoneUrgence: '+227 94 55 17 22',
    latitude: 15.894,
    longitude: 5.568,
    observations: 'Accueil élèves réfugiés maliens et nomades locaux. Besoin urgent de 2 blocs latrines séparés F/G.',
    derniereMaj: '2026-09-22'
  },
  {
    id: 'OV-005',
    codeUnite: 'MAR-MAD-005',
    region: 'Maradi',
    departement: 'Madarounfa',
    commune: 'Gabi',
    secteurPedagogique: 'Secteur Gabi Sud',
    localiteType: 'VILLAGE',
    nomLocalite: 'Village Opportunité N\'Yelwa',
    nomEtablissement: 'EP & Medersa Franco-Arabe N\'Yelwa',
    typesCycles: ['PRIMAIRE', 'MEDERSA'],
    inspectionRattachement: 'IEFA',
    nomInspection: 'IEFA Maradi',
    zoneSecurite: 'ORANGE_VIGILANCE',
    aleaDominant: 'INONDATION_CRUE',
    connectivite: '4G_FIBRE',
    statutFonctionnement: 'OUVERT_DOUBLE_FLUX',
    elevesTotal: 810,
    elevesFilles: 392,
    elevesPdiRefugies: 440,
    enseignantsActifs: 14,
    sallesDur: 8,
    sallesPaillotes: 6,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'Oustaz Ibrahim Danjuma',
    telephoneUrgence: '+227 90 34 78 51',
    latitude: 13.218,
    longitude: 7.185,
    observations: 'Intégration franco-arabe et classes passerelles Hausa-Français pour réfugiés du nord Nigeria.',
    derniereMaj: '2026-09-25'
  },
  {
    id: 'OV-006',
    codeUnite: 'DOS-GAY-006',
    region: 'Dosso',
    departement: 'Gaya',
    commune: 'Tanda',
    secteurPedagogique: 'Secteur Fleuve Tanda',
    localiteType: 'HAMEAU',
    nomLocalite: 'Tanda-Goungou (Îlot Fleuve)',
    nomEtablissement: 'EP Tanda-Goungou',
    typesCycles: ['PRIMAIRE'],
    inspectionRattachement: 'ICEP',
    nomInspection: 'ICEP Gaya',
    zoneSecurite: 'ORANGE_VIGILANCE',
    aleaDominant: 'INONDATION_CRUE',
    connectivite: 'ZONE_BLANCHE_SMS',
    statutFonctionnement: 'RELOCALISE_ETA',
    elevesTotal: 225,
    elevesFilles: 112,
    elevesPdiRefugies: 75,
    enseignantsActifs: 5,
    sallesDur: 3,
    sallesPaillotes: 2,
    latrinesSeparationFG: false,
    pointEauPotable: false,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'M. Soumana Seydou',
    telephoneUrgence: '+227 96 04 92 18',
    latitude: 11.981,
    longitude: 3.312,
    observations: 'École relocalisée sur plateau haut suite à crue saisonnière ; 2 tentes ETA et point d\'eau mobile demandés.',
    derniereMaj: '2026-09-24'
  },
  {
    id: 'OV-007',
    codeUnite: 'AGA-BIL-007',
    region: 'Agadez',
    departement: 'Bilma',
    commune: 'Fachi',
    secteurPedagogique: 'Secteur Kawar-Ténéré',
    localiteType: 'VILLAGE',
    nomLocalite: 'Oasis de Fachi',
    nomEtablissement: 'EP & CEG Fachi',
    typesCycles: ['PRIMAIRE', 'COLLEGE_CEG'],
    inspectionRattachement: 'ICEP',
    nomInspection: 'ICEP Bilma',
    zoneSecurite: 'VERTE_NORMALE',
    aleaDominant: 'TEMPETE_SABLE_HARMATTAN',
    connectivite: 'VSAT_SOLAIRE',
    statutFonctionnement: 'OUVERT_NORMAL',
    elevesTotal: 312,
    elevesFilles: 151,
    elevesPdiRefugies: 18,
    enseignantsActifs: 9,
    sallesDur: 8,
    sallesPaillotes: 0,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'M. Elhadji Mahaman',
    telephoneUrgence: '+227 98 20 11 04',
    latitude: 18.104,
    longitude: 11.592,
    observations: 'Enclavement saharien ; alimentation solaire autonome, suivi mensuel VSAT opérationnel.',
    derniereMaj: '2026-09-20'
  },
  {
    id: 'OV-008',
    codeUnite: 'ZIN-TAN-008',
    region: 'Zinder',
    departement: 'Tanout',
    commune: 'Oléléwa',
    secteurPedagogique: 'Secteur Oléléwa Rural',
    localiteType: 'VILLAGE',
    nomLocalite: 'Oléléwa Village',
    nomEtablissement: 'EP & Centre AENF Oléléwa',
    typesCycles: ['PRIMAIRE', 'CENTRE_AENF_PASSERELLE'],
    inspectionRattachement: 'IAENF',
    nomInspection: 'IAENF Tanout',
    zoneSecurite: 'VERTE_NORMALE',
    aleaDominant: 'INCENDIE_PAILLOTE',
    connectivite: 'ZONE_BLANCHE_SMS',
    statutFonctionnement: 'OUVERT_NORMAL',
    elevesTotal: 465,
    elevesFilles: 220,
    elevesPdiRefugies: 24,
    enseignantsActifs: 9,
    sallesDur: 5,
    sallesPaillotes: 3,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: true,
    cogesActif: true,
    responsableLocal: 'Mme Balkissa Oumarou',
    telephoneUrgence: '+227 96 71 53 00',
    latitude: 14.512,
    longitude: 8.514,
    observations: 'Remplacement de 3 paillotes détruites par incendie en mars en cours par DIES.',
    derniereMaj: '2026-09-21'
  },
  {
    id: 'OV-009',
    codeUnite: 'NIA-N5-009',
    region: 'Niamey',
    departement: 'Niamey',
    commune: 'Niamey V',
    secteurPedagogique: 'Secteur Kirkissoye / Harobanda',
    localiteType: 'QUARTIER_URBAIN',
    nomLocalite: 'Kirkissoye Bas-Fond',
    nomEtablissement: 'CES & EP Kirkissoye',
    typesCycles: ['PRESCOLAIRE', 'PRIMAIRE', 'COLLEGE_CEG'],
    inspectionRattachement: 'ICEP',
    nomInspection: 'ICEP Niamey V',
    zoneSecurite: 'ORANGE_VIGILANCE',
    aleaDominant: 'INONDATION_CRUE',
    connectivite: '4G_FIBRE',
    statutFonctionnement: 'OUVERT_DOUBLE_FLUX',
    elevesTotal: 1920,
    elevesFilles: 945,
    elevesPdiRefugies: 145,
    enseignantsActifs: 38,
    sallesDur: 28,
    sallesPaillotes: 2,
    latrinesSeparationFG: true,
    pointEauPotable: true,
    cantineActive: false,
    cogesActif: true,
    responsableLocal: 'M. Boubacar Seyni',
    telephoneUrgence: '+227 96 10 44 77',
    latitude: 13.489,
    longitude: 2.112,
    observations: 'École d\'accueil pour sinistrés des crues du Niger ; dispositif digue + pompage Protection Civile.',
    derniereMaj: '2026-09-25'
  }
];

export const INITIAL_CRISIS_EVENTS: CrisisEventRecord[] = [
  {
    id: 'CRI-2026-01',
    codeAlerte: 'ESU-TIL-2026-014',
    region: 'Tillabéri',
    departement: 'Torodi',
    commune: 'Torodi',
    villagesImpactes: 'Makalondi, Diagoga, Doubalma, Alambéré',
    alea: 'TERRORISME_MENACE',
    niveauSecurite: 'ROUGE_CRITIQUE',
    dateDeclenchement: '2026-09-12',
    statut: 'REDEPLOIEMENT_ETA',
    ecolesFermees: 18,
    ecolesRelocalisees: 11,
    elevesImpactes: 2840,
    elevesPrisEnChargeContinuite: 2490,
    enseignantsDeplaces: 52,
    sallesDetruites: 6,
    etaDeployes: 14,
    modaliteContinuitePrincipale: 'CENTRE_ETAPE_URGENCE',
    besoinsPrioritaires: ['Escorte FDS convois vivres', '8 tentes ETA supplémentaires', 'Cellule traumatisme MSP', 'Kits radio ORTN'],
    coordinateurs: 'DREN Tillabéri · DDEP Torodi · DPPS · FDS Secteur',
    transmissionSG: true,
    partenairesSollicites: 'UNICEF, HCR, Protection Civile, FDS',
    planReponseResume: 'Regroupement des élèves vers Makalondi et Torodi Centre en double vacation ; distribution de 1 200 kits et 420 postes radio solaires.'
  },
  {
    id: 'CRI-2026-02',
    codeAlerte: 'ESU-DIF-2026-009',
    region: 'Diffa',
    departement: 'Bosso',
    commune: 'Bosso / Toumour',
    villagesImpactes: 'Bosso Centre, Yébi, Baroua',
    alea: 'CONFLIT_ARME',
    niveauSecurite: 'ROUGE_CRITIQUE',
    dateDeclenchement: '2026-09-05',
    statut: 'INTERVENTION_ACTIVE',
    ecolesFermees: 12,
    ecolesRelocalisees: 9,
    elevesImpactes: 3150,
    elevesPrisEnChargeContinuite: 2890,
    enseignantsDeplaces: 64,
    sallesDetruites: 9,
    etaDeployes: 18,
    modaliteContinuitePrincipale: 'DOUBLE_VACATION_HOTE',
    besoinsPrioritaires: ['Classes passerelles 10-14 ans', 'Cantines PAM renforcées', 'Jugements supplétifs CFEPD/BEPC'],
    coordinateurs: 'DREN Diffa · DDEP Bosso · CNE/HCR',
    transmissionSG: true,
    partenairesSollicites: 'UNHCR, PAM, Croix-Rouge Nigérienne',
    planReponseResume: 'Intégration directe des réfugiés et PDI dans les centres ETAPE de Chétimari et Diffa ; suivi médical CRENI activé.'
  },
  {
    id: 'CRI-2026-03',
    codeAlerte: 'ESU-DOS-2026-021',
    region: 'Dosso',
    departement: 'Gaya',
    commune: 'Tanda / Gaya',
    villagesImpactes: 'Tanda-Goungou, Sia, Tara, Malanville-Rive',
    alea: 'INONDATION_CRUE',
    niveauSecurite: 'ORANGE_VIGILANCE',
    dateDeclenchement: '2026-09-18',
    statut: 'INTERVENTION_ACTIVE',
    ecolesFermees: 9,
    ecolesRelocalisees: 7,
    elevesImpactes: 1760,
    elevesPrisEnChargeContinuite: 1580,
    enseignantsDeplaces: 29,
    sallesDetruites: 14,
    etaDeployes: 10,
    modaliteContinuitePrincipale: 'CENTRE_ETAPE_URGENCE',
    besoinsPrioritaires: ['Motopompes Protection Civile', 'Manuels scolaires de remplacement', 'Latrines mobiles WASH'],
    coordinateurs: 'DREN Dosso · DDEP Gaya · Mairie Tanda',
    transmissionSG: true,
    partenairesSollicites: 'Protection Civile, UNICEF WASH, OPVN',
    planReponseResume: 'Transfert des classes inondées sur les hauteurs de Tanda avec tentes ETA et distribution d\'urgence de kits de rentrée.'
  },
  {
    id: 'CRI-2026-04',
    codeAlerte: 'ESU-MAR-2026-004',
    region: 'Maradi',
    departement: 'Guidan Roumdji',
    commune: 'Tibiri / Chadakori',
    villagesImpactes: 'Dan Kano, Garin Gona, Souloulou',
    alea: 'INCENDIE_PAILLOTE',
    niveauSecurite: 'ORANGE_VIGILANCE',
    dateDeclenchement: '2026-09-20',
    statut: 'STABILISE',
    ecolesFermees: 3,
    ecolesRelocalisees: 3,
    elevesImpactes: 485,
    elevesPrisEnChargeContinuite: 485,
    enseignantsDeplaces: 9,
    sallesDetruites: 11,
    etaDeployes: 6,
    modaliteContinuitePrincipale: 'CENTRE_ETAPE_URGENCE',
    besoinsPrioritaires: ['Programme Zéro Paillote DIES (11 classes dur)', '220 tables-bancs', 'Extincteurs & pare-feu'],
    coordinateurs: 'DREN Maradi · DIES Régional · CGDES',
    transmissionSG: true,
    partenairesSollicites: 'DIES MEN, Sapeurs-Pompiers Maradi',
    planReponseResume: '100% des élèves réinstallés sous abris semi-durables et tentes en 48h ; marché de construction dur en cours.'
  },
  {
    id: 'CRI-2026-05',
    codeAlerte: 'ESU-TAH-2026-011',
    region: 'Tahoua',
    departement: 'Tassara',
    commune: 'Tassara',
    villagesImpactes: 'Tassara, Agharous, In-Gall-Sud',
    alea: 'SECHERESSE_CRISE_ALIM',
    niveauSecurite: 'ORANGE_VIGILANCE',
    dateDeclenchement: '2026-09-08',
    statut: 'INTERVENTION_ACTIVE',
    ecolesFermees: 4,
    ecolesRelocalisees: 2,
    elevesImpactes: 1120,
    elevesPrisEnChargeContinuite: 980,
    enseignantsDeplaces: 12,
    sallesDetruites: 0,
    etaDeployes: 4,
    modaliteContinuitePrincipale: 'KITS_FASCICULES_KOLIBRI',
    besoinsPrioritaires: ['Rations PAM renforcées 2 repas/j', 'Forages solaires', 'Référence CRENI 18 enfants'],
    coordinateurs: 'DREN Tahoua · IAENF Abalak · DNPGCA',
    transmissionSG: true,
    partenairesSollicites: 'PAM, DNPGCA, Santé Publique Tahoua',
    planReponseResume: 'Extension des cantines scolaires et maintien de la fréquentation par distribution de vivres familiaux conditionnels.'
  },
  {
    id: 'CRI-2026-06',
    codeAlerte: 'ESU-ZIN-2026-003',
    region: 'Zinder',
    departement: 'Magaria',
    commune: 'Magaria',
    villagesImpactes: 'Dantchiao, Bandé, Magaria Secteur 3',
    alea: 'EPIDEMIE_SANITAIRE',
    niveauSecurite: 'ORANGE_VIGILANCE',
    dateDeclenchement: '2026-09-22',
    statut: 'INTERVENTION_ACTIVE',
    ecolesFermees: 5,
    ecolesRelocalisees: 0,
    elevesImpactes: 1410,
    elevesPrisEnChargeContinuite: 1210,
    enseignantsDeplaces: 0,
    sallesDetruites: 0,
    etaDeployes: 0,
    modaliteContinuitePrincipale: 'RADIO_ORTN_TELESAHEL',
    besoinsPrioritaires: ['Campagne vaccination MSP écoles', 'Chlore & dispositifs lavage mains', 'Fascicules révision CM2/3e'],
    coordinateurs: 'DREN Zinder · Direction Santé Zinder · ICEP Magaria',
    transmissionSG: true,
    partenairesSollicites: 'MSP District Magaria, OMS/UNICEF',
    planReponseResume: 'Fermeture sanitaire préventive de 7 jours avec diffusion radio des cours et vaccination systématique sur site.'
  }
];

export const INITIAL_PDI_REFUGEES: RefugeePdiStudentRecord[] = [
  {
    id: 'PDI-001',
    nimProvisoire: 'NIM-PDI-2026-0142',
    nomComplet: 'Aïchatou Abubakar Mallam',
    sexe: 'F',
    age: 11,
    statutMobilite: 'REFUGIE_UNHCR',
    paysOuRegionOrigine: 'Nigeria (État de Borno)',
    localiteOrigine: 'Damasak',
    regionAccueil: 'Diffa',
    departementAccueil: 'Diffa',
    communeAccueil: 'Chétimari',
    villageOuSiteAccueil: 'Camp Sayam Forage',
    etablissementAccueil: 'Centre Éducatif Intégré Sayam (Primaire)',
    cycleScolaire: 'PRIMAIRE',
    classeAffectee: 'CM2 B (Passerelle Bilingue)',
    dernierNiveauAtteste: 'Primary 5 (Nigeria)',
    possedeActeNaissance: false,
    possedeBulletinOrigine: false,
    scoreTestPositionnement: 74,
    modaliteApprentissage: 'CENTRE_ETAPE_URGENCE',
    candidatExamenNational: 'CFEPD',
    derogationExamenValidee: true,
    besoinSoutienPsychosocial: true,
    handicapOuVulnerabilite: 'Orpheline de père · Traumatisme léger',
    langueMaternelle: 'Kanuri / Hausa',
    tuteurLegal: 'Kaka Fati Mallam (Tante)',
    telephoneTuteur: '+227 97 44 10 82',
    cantineOuRation: true,
    kitScolaireRecu: true,
    statutReferencementExterne: 'EN_COURS',
    dateInscription: '2026-09-10',
    observationsPedagogiques: 'Très bonne progression en français après 3 mois en classe passerelle ; dossier transmis à l\'Intérieur/Mairie pour jugement supplétif avant CFEPD.'
  },
  {
    id: 'PDI-002',
    nimProvisoire: 'NIM-PDI-2026-0289',
    nomComplet: 'Idrissa Salifou Soumaïla',
    sexe: 'M',
    age: 14,
    statutMobilite: 'PDI_DEPLACE_INTERNE',
    paysOuRegionOrigine: 'Niger - Tillabéri (Zone Anzourou)',
    localiteOrigine: 'Zibane Koira',
    regionAccueil: 'Tillabéri',
    departementAccueil: 'Tillabéri',
    communeAccueil: 'Tillabéri',
    villageOuSiteAccueil: 'Site PDI Tillabéri Nord',
    etablissementAccueil: 'CEG Tillabéri 2 (Double Vacation)',
    cycleScolaire: 'SECONDAIRE_1ER_CYCLE',
    classeAffectee: '3ème C',
    dernierNiveauAtteste: '4ème admise (2025)',
    possedeActeNaissance: false,
    possedeBulletinOrigine: true,
    scoreTestPositionnement: 68,
    modaliteApprentissage: 'DOUBLE_VACATION_HOTE',
    candidatExamenNational: 'BEPC',
    derogationExamenValidee: false,
    besoinSoutienPsychosocial: false,
    handicapOuVulnerabilite: 'Aucune',
    langueMaternelle: 'Zarma',
    tuteurLegal: 'Salifou Soumaïla (Père)',
    telephoneTuteur: '+227 96 55 31 04',
    cantineOuRation: false,
    kitScolaireRecu: true,
    statutReferencementExterne: 'EN_COURS',
    dateInscription: '2026-09-15',
    observationsPedagogiques: 'Acte de naissance perdu lors du déplacement. Dérogation BEPC en attente de validation DREN + référé DREC.'
  },
  {
    id: 'PDI-003',
    nimProvisoire: 'NIM-PDI-2026-0317',
    nomComplet: 'Fadimata Ag Mohamed',
    sexe: 'F',
    age: 17,
    statutMobilite: 'REFUGIE_UNHCR',
    paysOuRegionOrigine: 'Mali (Région de Ménaka)',
    localiteOrigine: 'Anderamboukane',
    regionAccueil: 'Tahoua',
    departementAccueil: 'Abalak',
    communeAccueil: 'Abalak',
    villageOuSiteAccueil: 'Zone d\'Accueil Intikane',
    etablissementAccueil: 'Lycée d\'Abalak (Internat / Famille Hôte)',
    cycleScolaire: 'SECONDAIRE_2ND_CYCLE',
    classeAffectee: 'Terminale D',
    dernierNiveauAtteste: '11ème Sciences Exactes (Mali)',
    possedeActeNaissance: true,
    possedeBulletinOrigine: true,
    scoreTestPositionnement: 82,
    modaliteApprentissage: 'ECOLE_HOTE_CLASSIQUE',
    candidatExamenNational: 'BAC',
    derogationExamenValidee: true,
    besoinSoutienPsychosocial: false,
    handicapOuVulnerabilite: 'Réfugiée UNHCR · Bourse sociale souhaitée post-BAC',
    langueMaternelle: 'Tamajaq',
    tuteurLegal: 'Mohamed Ag Alhassane',
    telephoneTuteur: '+227 94 19 88 12',
    cantineOuRation: true,
    kitScolaireRecu: true,
    statutReferencementExterne: 'ORIENTE',
    dateInscription: '2026-09-08',
    observationsPedagogiques: 'Excellente élève en mathématiques ; pré-référencement préparé vers le MESRIT / ANAB pour admission universitaire post-BAC.'
  },
  {
    id: 'PDI-004',
    nimProvisoire: 'NIM-PDI-2026-0405',
    nomComplet: 'Boureima Sawadogo',
    sexe: 'M',
    age: 16,
    statutMobilite: 'DEMANDEUR_ASILE',
    paysOuRegionOrigine: 'Burkina Faso (Sahel - Dori)',
    localiteOrigine: 'Seytenga',
    regionAccueil: 'Tillabéri',
    departementAccueil: 'Téra',
    communeAccueil: 'Diagourou',
    villageOuSiteAccueil: 'Site Accueil Diagourou',
    etablissementAccueil: 'Centre AENF / Passerelle Diagourou',
    cycleScolaire: 'AENF_PASSERELLE',
    classeAffectee: 'Alphabétisation Niveau 2 + Métier',
    dernierNiveauAtteste: 'Déscolarisé 3 ans (CE2 interrompu)',
    possedeActeNaissance: false,
    possedeBulletinOrigine: false,
    scoreTestPositionnement: 51,
    modaliteApprentissage: 'CLASSE_PASSERELLE_SSAP',
    candidatExamenNational: 'AUCUN',
    derogationExamenValidee: false,
    besoinSoutienPsychosocial: true,
    handicapOuVulnerabilite: 'Jeune chef de famille déplacé',
    langueMaternelle: 'Fulfulde / Mooré',
    tuteurLegal: 'Autonome / Oncle Mamoudou Diallo',
    telephoneTuteur: '+227 96 77 12 65',
    cantineOuRation: true,
    kitScolaireRecu: true,
    statutReferencementExterne: 'EN_COURS',
    dateInscription: '2026-09-19',
    observationsPedagogiques: 'Souhaite apprendre la mécanique solaire après validation niveau AENF : dossier préparé vers MEFTP (CFP Téra).'
  },
  {
    id: 'PDI-005',
    nimProvisoire: 'NIM-PDI-2026-0512',
    nomComplet: 'Mariam Ibrahim Saleh',
    sexe: 'F',
    age: 5,
    statutMobilite: 'PDI_DEPLACE_INTERNE',
    paysOuRegionOrigine: 'Niger - Diffa (Îles Lac Tchad)',
    localiteOrigine: 'Karamga',
    regionAccueil: 'Diffa',
    departementAccueil: 'Diffa',
    communeAccueil: 'Diffa',
    villageOuSiteAccueil: 'Quartier Kwaya / Site Hôte',
    etablissementAccueil: 'Jardin d\'Enfants Public Kwaya',
    cycleScolaire: 'PRESCOLAIRE',
    classeAffectee: 'Grande Section Préscolaire',
    dernierNiveauAtteste: 'Première scolarisation',
    possedeActeNaissance: false,
    possedeBulletinOrigine: false,
    scoreTestPositionnement: 65,
    modaliteApprentissage: 'ECOLE_HOTE_CLASSIQUE',
    candidatExamenNational: 'AUCUN',
    derogationExamenValidee: false,
    besoinSoutienPsychosocial: true,
    handicapOuVulnerabilite: 'Malnutrition modérée dépistée',
    langueMaternelle: 'Buduma / Kanuri',
    tuteurLegal: 'Zara Kolo (Mère)',
    telephoneTuteur: '+227 99 21 04 33',
    cantineOuRation: true,
    kitScolaireRecu: true,
    statutReferencementExterne: 'ORIENTE',
    dateInscription: '2026-09-21',
    observationsPedagogiques: 'Éveil ludique et nutrition scolaire matin ; orientée en parallèle vers CSI Diffa (CRENAS - MSP).'
  },
  {
    id: 'PDI-006',
    nimProvisoire: 'NIM-PDI-2026-0608',
    nomComplet: 'Ousmane Abdoulaye Bako',
    sexe: 'M',
    age: 9,
    statutMobilite: 'RETOURNE_REPATRIE',
    paysOuRegionOrigine: 'Nigeria (État de Katsina - Retourné)',
    localiteOrigine: 'Jibia',
    regionAccueil: 'Maradi',
    departementAccueil: 'Madarounfa',
    communeAccueil: 'Gabi',
    villageOuSiteAccueil: 'N\'Yelwa Village',
    etablissementAccueil: 'EP Franco-Arabe N\'Yelwa',
    cycleScolaire: 'PRIMAIRE',
    classeAffectee: 'CE2 Bilingue Hausa-Français',
    dernierNiveauAtteste: 'Medersa / CE1',
    possedeActeNaissance: true,
    possedeBulletinOrigine: false,
    scoreTestPositionnement: 71,
    modaliteApprentissage: 'ECOLE_HOTE_CLASSIQUE',
    candidatExamenNational: 'AUCUN',
    derogationExamenValidee: false,
    besoinSoutienPsychosocial: false,
    handicapOuVulnerabilite: 'Aucune',
    langueMaternelle: 'Hausa',
    tuteurLegal: 'Abdoulaye Bako (Père)',
    telephoneTuteur: '+227 90 12 58 90',
    cantineOuRation: true,
    kitScolaireRecu: true,
    statutReferencementExterne: 'AUCUN',
    dateInscription: '2026-09-14',
    observationsPedagogiques: 'Bonne adaptation en classe bilingue ; acquis en arabe et calcul mental solides.'
  }
];

export const INITIAL_INTERMINISTERIAL_REFERRALS: InterministerialReferralRecord[] = [
  {
    id: 'REF-001',
    numeroBordereau: 'REF-MEN-INT-2026-0041',
    dateCreation: '2026-09-16',
    beneficiaireNomOuCode: 'Idrissa Salifou Soumaïla (NIM-PDI-2026-0289)',
    beneficiaireType: 'ELEVE_COLLEGE',
    age: 14,
    sexe: 'M',
    regionOrigine: 'Tillabéri',
    communeOrigine: 'Tillabéri',
    villageOuEcoleMEN: 'CEG Tillabéri 2',
    ministereCible: 'INTERIEUR_DREC_CNE_FDS',
    directionCible: 'DREC / Mairie de Tillabéri (Guichet État Civil Forain)',
    motifPrincipal: 'Établissement jugement supplétif d\'acte de naissance pour candidat BEPC 2027',
    justificationPrerogative: 'L\'élève PDI a été admis à l\'école sur NIM provisoire ; la délivrance de l\'acte légal d\'état civil relève du Ministère de l\'Intérieur / Justice / Mairies avant la clôture des listes DEXCO.',
    urgence: 'HAUTE_72H',
    statut: 'TRANSMIS_MINISTERE',
    referentMEN: 'M. Issaka Amadou (Principal CEG)',
    fonctionReferentMEN: 'Chef d\'Établissement / IESG',
    pointFocalRecepteur: 'Chef Service État Civil Mairie Tillabéri',
    piecesJointes: ['Attestation d\'enrôlement SIGEA', 'Déclaration de témoignage parent/chef site', 'Fiche test positionnement'],
    consentementParentalOuTuteur: true,
    dateTransmission: '2026-09-17',
    accuseReceptionRef: 'DREC-TIL-2026-119',
    observationsSuivi: 'Audience foraine programmée le 04/10 à la Mairie de Tillabéri.'
  },
  {
    id: 'REF-002',
    numeroBordereau: 'REF-MEN-MES-2026-0018',
    dateCreation: '2026-09-11',
    beneficiaireNomOuCode: 'Fadimata Ag Mohamed (NIM-PDI-2026-0317)',
    beneficiaireType: 'ELEVE_LYCEE',
    age: 17,
    sexe: 'F',
    regionOrigine: 'Tahoua',
    communeOrigine: 'Abalak',
    villageOuEcoleMEN: 'Lycée d\'Abalak',
    ministereCible: 'MESRIT',
    directionCible: 'DGES / ANAB (Agence Nationale des Allocations et Bourses)',
    motifPrincipal: 'Pré-orientation post-BAC réfugiée et sollicitation bourse sociale universitaire UAM',
    justificationPrerogative: 'Achèvement du cycle secondaire MEN en Terminale D ; l\'admission à l\'université publique et les bourses relèvent exclusivement du MESRIT.',
    urgence: 'NORMALE_15J',
    statut: 'PRIS_EN_CHARGE',
    referentMEN: 'Proviseur Lycée Abalak & DREN Tahoua',
    fonctionReferentMEN: 'Conseiller d\'Orientation Scolaire',
    pointFocalRecepteur: 'Direction Scolarité ANAB / MESRIT Niamey',
    piecesJointes: ['Relevés notes 1ère & Tle', 'Attestation statut réfugié UNHCR/CNE', 'Avis favorable Proviseur'],
    consentementParentalOuTuteur: true,
    dateTransmission: '2026-09-12',
    accuseReceptionRef: 'ANAB-2026-0842',
    observationsSuivi: 'Éligibilité confirmée dans le quota bourses sociales jeunes filles des zones vulnérables.'
  },
  {
    id: 'REF-003',
    numeroBordereau: 'REF-MEN-MFP-2026-0055',
    dateCreation: '2026-09-20',
    beneficiaireNomOuCode: 'Boureima Sawadogo (NIM-PDI-2026-0405)',
    beneficiaireType: 'APPRENANT_AENF',
    age: 16,
    sexe: 'M',
    regionOrigine: 'Tillabéri',
    communeOrigine: 'Diagourou',
    villageOuEcoleMEN: 'Centre AENF Diagourou',
    ministereCible: 'MEFTP',
    directionCible: 'Centre de Formation Professionnelle et Technique (CFP) de Téra',
    motifPrincipal: 'Passerelle métier électricité solaire & maintenance rurale pour jeune demandeur d\'asile',
    justificationPrerogative: 'L\'apprenant a acquis l\'alphabétisation fonctionnelle via DGAENF (MEN) ; la formation qualifiante CQP/CAP relève du MEFTP.',
    urgence: 'NORMALE_15J',
    statut: 'VISE_ETAB_ICEP',
    referentMEN: 'Inspecteur IAENF Téra',
    fonctionReferentMEN: 'Inspecteur Alphabétisation & Éducation Non Formelle',
    pointFocalRecepteur: 'Directeur CFP Téra (MEFTP)',
    piecesJointes: ['Attestation niveau AENF', 'Fiche orientation professionnelle', 'Accord tuteur'],
    consentementParentalOuTuteur: true,
    observationsSuivi: 'En attente visa final DREN/DDEP pour intégration cohorte octobre.'
  },
  {
    id: 'REF-004',
    numeroBordereau: 'REF-MEN-ACT-2026-0092',
    dateCreation: '2026-09-23',
    beneficiaireNomOuCode: 'Dossier Anonymisé ENA-DIF-2026-07 (Enfant 10 ans)',
    beneficiaireType: 'ENFANT_PDI_REFUGIE',
    age: 10,
    sexe: 'F',
    regionOrigine: 'Diffa',
    communeOrigine: 'Bosso',
    villageOuEcoleMEN: 'Site ETAPE Diffa Commune',
    ministereCible: 'ACTION_SOCIALE_PROTECTION',
    directionCible: 'Direction Régionale Protection de l\'Enfant Diffa (MASPFPE)',
    motifPrincipal: 'Enfant non accompagnée (ENA) séparée de sa famille — recherche familiale & tutelle',
    justificationPrerogative: 'Scolarisation assurée au centre ETAPE par le MEN, mais la protection légale, l\'enquête sociale et le placement en famille d\'accueil relèvent de l\'Action Sociale.',
    urgence: 'IMMEDIATE_24H',
    statut: 'PRIS_EN_CHARGE',
    referentMEN: 'Point Focal Protection DREN Diffa',
    fonctionReferentMEN: 'Coordinatrice ESU Régionale',
    pointFocalRecepteur: 'Chef Service Protection Enfant MASPFPE Diffa',
    piecesJointes: ['Fiche confidentielle ENA', 'Signalement Directeur Centre ETAPE'],
    consentementParentalOuTuteur: true,
    dateTransmission: '2026-09-23',
    accuseReceptionRef: 'MAS-DIF-ENA-402',
    observationsSuivi: 'Enfant placée en famille d\'accueil certifiée tout en conservant sa place scolaire à l\'école hôte.'
  },
  {
    id: 'REF-005',
    numeroBordereau: 'REF-MEN-MSP-2026-0033',
    dateCreation: '2026-09-22',
    beneficiaireNomOuCode: 'Mariam Ibrahim Saleh (NIM-PDI-2026-0512)',
    beneficiaireType: 'ENFANT_PDI_REFUGIE',
    age: 5,
    sexe: 'F',
    regionOrigine: 'Diffa',
    communeOrigine: 'Diffa',
    villageOuEcoleMEN: 'Jardin d\'Enfants Public Kwaya',
    ministereCible: 'SANTE_PUBLIQUE_MSP',
    directionCible: 'CSI Diffa / Unité CRENAS District Sanitaire',
    motifPrincipal: 'Dépistage malnutrition aiguë modérée (Périmètre Brachial < 120 mm) en préscolaire',
    justificationPrerogative: 'Dépistage effectué lors de l\'accueil préscolaire ; protocole thérapeutique Plumpy\'Sup et suivi clinique relèvent du Ministère de la Santé Publique.',
    urgence: 'IMMEDIATE_24H',
    statut: 'PRIS_EN_CHARGE',
    referentMEN: 'Directrice Jardin d\'Enfants Kwaya',
    fonctionReferentMEN: 'Éducatrice Préscolaire / Santé Scolaire',
    pointFocalRecepteur: 'Major CSI Kwaya Diffa',
    piecesJointes: ['Bon de référence santé scolaire', 'Carnet poids/taille'],
    consentementParentalOuTuteur: true,
    dateTransmission: '2026-09-22',
    accuseReceptionRef: 'CSI-DIF-774',
    observationsSuivi: 'Prise en charge CRENAS démarrée ; ration enrichie maintenue au jardin d\'enfants.'
  },
  {
    id: 'REF-006',
    numeroBordereau: 'REF-MEN-DEV-2026-0014',
    dateCreation: '2026-09-24',
    beneficiaireNomOuCode: 'École Primaire & Village de Tanda-Goungou (225 élèves)',
    beneficiaireType: 'COMMUNAUTE_ECOLE',
    age: 8,
    sexe: 'M',
    regionOrigine: 'Dosso',
    communeOrigine: 'Tanda',
    villageOuEcoleMEN: 'EP Tanda-Goungou',
    ministereCible: 'DEV_COMMUNAUTAIRE',
    directionCible: 'Direction Régionale Aménagement Territoire Dosso & Génie Rural',
    motifPrincipal: 'Relocalisation foncière pérenne & digue anti-crue suite à inondations récurrentes',
    justificationPrerogative: 'La construction scolaire DIES nécessite un terrain hors zone inondable affecté et protégé par l\'Aménagement du Territoire et la Commune.',
    urgence: 'HAUTE_72H',
    statut: 'TRANSMIS_MINISTERE',
    referentMEN: 'DDEP Gaya & Chef Secteur Tanda',
    fonctionReferentMEN: 'Directeur Départemental Éducation',
    pointFocalRecepteur: 'Directeur Régional Génie Rural Dosso',
    piecesJointes: ['Relevés GPS crue', 'PV Conseil Municipal Tanda', 'Fiche F-TERR-30'],
    consentementParentalOuTuteur: true,
    dateTransmission: '2026-09-24',
    accuseReceptionRef: 'MATDC-DOS-091',
    observationsSuivi: 'Visite conjointe de bornage de la parcelle haute prévue sous 72 heures.'
  }
];

// ============================================================================
// 5. GESTION DES URGENCES HUMANITAIRES (TEMPS RÉEL, INFRA, ENSEIGNANTS, KITS)
// ============================================================================

export type StatutOperationnelHumanitaire =
  | 'EN_CONFLIT_ACTIF'
  | 'SINISTRE_CATASTROPHE'
  | 'FERME_SECURITE'
  | 'RELOCALISE_ETA'
  | 'OUVERT_DOUBLE_FLUX'
  | 'REOUVERT_SOUS_ESCORTE';

export interface HumanitarianSchoolStatusRecord {
  id: string;
  codeEtablissement: string;
  nomEtablissement: string;
  region: 'Agadez' | 'Diffa' | 'Dosso' | 'Maradi' | 'Niamey' | 'Tahoua' | 'Tillabéri' | 'Zinder';
  departement: string;
  commune: string;
  localite: string;
  typeCrise: 'CONFLIT_INSECURITE' | 'CATASTROPHE_NATURELLE' | 'MIXTE_CONFLIT_SINISTRE';
  aleaActif: TypeAleaNiger;
  statutOperationnel: StatutOperationnelHumanitaire;
  niveauSecurite: ZoneSecuriteNiveau;
  elevesInscrits: number;
  elevesPdiAccueillis: number;
  elevesEnRupture: number;
  enseignantsRequis: number;
  enseignantsPresents: number;
  sallesUtilisables: number;
  sallesSinistrees: number;
  besoinKitsPrioritaire: 'CRITIQUE' | 'ELEVE' | 'MODERE' | 'COUVERT';
  dernierSignalement: string;
  sourceRemontee: string;
  pointFocalDirecteur: string;
  telephoneFocal: string;
}

export interface InfrastructureDamageSheetRecord {
  id: string;
  numeroFiche: string;
  dateConstat: string;
  region: string;
  commune: string;
  nomEtablissement: string;
  causeSinistre: TypeAleaNiger;
  sallesDurDetruites: number;
  sallesDurEndommagees: number;
  paillotesBruleesOuDetruites: number;
  toituresArrachees: number;
  latrinesHorsService: number;
  pointEauEndommage: boolean;
  clotureEndommagee: boolean;
  tentesEtaNecessaires: number;
  inspectionGenieDiesRequise: boolean;
  degatsMobilierManuels: string;
  coutEstimeFcfa: number;
  redacteurNom: string;
  observationsTerrain: string;
}

export type StatutEnseignantDeplace =
  | 'REDEPLOYE_ECOLE_HOTE'
  | 'AFFECTE_CENTRE_ETAPE'
  | 'EN_ATTENTE_REDEPLOIEMENT'
  | 'INJOIGNABLE_ZONE_CRISE'
  | 'EN_SOIN_SOUTIEN_PSY';

export interface DisplacedTeacherRecord {
  id: string;
  matricule: string;
  nomComplet: string;
  sexe: 'F' | 'M';
  corpsGrade: string;
  regionOrigine: string;
  ecoleOrigineFermee: string;
  communeOrigine: string;
  localiteAccueil: string;
  etablissementRedepoiement: string;
  statut: StatutEnseignantDeplace;
  continuiteSalaire: 'ASSUREE' | 'SUSPENDUE_ALERTE' | 'PRIME_ZONE_DIFF_EN_COURS';
  besoinSoutienPsy: boolean;
  besoinLogementUrgence: boolean;
  dateDeplacement: string;
  telephone: string;
  observations: string;
}

export type StatutLivraisonKit =
  | 'DEMANDE'
  | 'VALIDE_DREN'
  | 'EN_ACHEMINEMENT'
  | 'LIVRE_CONFORME';

export interface EmergencyKitNeedRecord {
  id: string;
  numeroDemande: string;
  dateDemande: string;
  region: string;
  commune: string;
  siteOuEtablissement: string;
  priorite: 'IMMEDIATE_48H' | 'HAUTE_7J' | 'NORMALE_15J';
  kitsElevesQte: number;
  kitsEnseignantsQte: number;
  tentesEta72m2Qte: number;
  mallesRecreativesQte: number;
  kitsDigniteWashFillesQte: number;
  kitsRadioSolaireKolibriQte: number;
  statutLivraison: StatutLivraisonKit;
  partenaireLogistique: string;
  demandeurNom: string;
  justificationBesoins: string;
}

export const INITIAL_HUMANITARIAN_SCHOOLS: HumanitarianSchoolStatusRecord[] = [
  {
    id: 'HUM-SCH-001',
    codeEtablissement: 'TIL-TOR-MAK-01',
    nomEtablissement: 'Groupe Scolaire Makalondi 1 & Centre Passerelle',
    region: 'Tillabéri',
    departement: 'Torodi',
    commune: 'Torodi',
    localite: 'Makalondi',
    typeCrise: 'CONFLIT_INSECURITE',
    aleaActif: 'TERRORISME_MENACE',
    statutOperationnel: 'OUVERT_DOUBLE_FLUX',
    niveauSecurite: 'ROUGE_CRITIQUE',
    elevesInscrits: 642,
    elevesPdiAccueillis: 215,
    elevesEnRupture: 34,
    enseignantsRequis: 14,
    enseignantsPresents: 11,
    sallesUtilisables: 8,
    sallesSinistrees: 2,
    besoinKitsPrioritaire: 'CRITIQUE',
    dernierSignalement: '2026-09-25 08:42',
    sourceRemontee: 'Relais SMS Zone Blanche · Directeur',
    pointFocalDirecteur: 'M. Moussa Garba',
    telephoneFocal: '+227 96 41 20 11'
  },
  {
    id: 'HUM-SCH-002',
    codeEtablissement: 'DIF-BOS-YEB-04',
    nomEtablissement: 'EP Yébi & Regroupement Chétimari',
    region: 'Diffa',
    departement: 'Bosso',
    commune: 'Bosso',
    localite: 'Yébi / Chétimari',
    typeCrise: 'MIXTE_CONFLIT_SINISTRE',
    aleaActif: 'CONFLIT_ARME',
    statutOperationnel: 'RELOCALISE_ETA',
    niveauSecurite: 'ROUGE_CRITIQUE',
    elevesInscrits: 490,
    elevesPdiAccueillis: 380,
    elevesEnRupture: 52,
    enseignantsRequis: 10,
    enseignantsPresents: 7,
    sallesUtilisables: 5,
    sallesSinistrees: 4,
    besoinKitsPrioritaire: 'CRITIQUE',
    dernierSignalement: '2026-09-25 09:15',
    sourceRemontee: 'VSAT Solaire · ICEP Bosso',
    pointFocalDirecteur: 'Mme Zara Mallam',
    telephoneFocal: '+227 97 33 19 04'
  },
  {
    id: 'HUM-SCH-003',
    codeEtablissement: 'DOS-GAY-TAN-02',
    nomEtablissement: 'EP Tanda-Goungou (Zone Fluviale)',
    region: 'Dosso',
    departement: 'Gaya',
    commune: 'Tanda',
    localite: 'Tanda-Goungou',
    typeCrise: 'CATASTROPHE_NATURELLE',
    aleaActif: 'INONDATION_CRUE',
    statutOperationnel: 'SINISTRE_CATASTROPHE',
    niveauSecurite: 'ORANGE_VIGILANCE',
    elevesInscrits: 225,
    elevesPdiAccueillis: 75,
    elevesEnRupture: 18,
    enseignantsRequis: 6,
    enseignantsPresents: 5,
    sallesUtilisables: 2,
    sallesSinistrees: 4,
    besoinKitsPrioritaire: 'ELEVE',
    dernierSignalement: '2026-09-25 07:55',
    sourceRemontee: 'Application Tablette · DDEP Gaya',
    pointFocalDirecteur: 'M. Soumana Seydou',
    telephoneFocal: '+227 96 04 92 18'
  },
  {
    id: 'HUM-SCH-004',
    codeEtablissement: 'TIL-BAN-TIL-03',
    nomEtablissement: 'EP Tiloa Banibangou (Zone Opérations)',
    region: 'Tillabéri',
    departement: 'Banibangou',
    commune: 'Banibangou',
    localite: 'Tiloa',
    typeCrise: 'CONFLIT_INSECURITE',
    aleaActif: 'ENGIN_EXPLOSIF_ZONE_MIL',
    statutOperationnel: 'FERME_SECURITE',
    niveauSecurite: 'ROUGE_CRITIQUE',
    elevesInscrits: 310,
    elevesPdiAccueillis: 0,
    elevesEnRupture: 95,
    enseignantsRequis: 7,
    enseignantsPresents: 3,
    sallesUtilisables: 4,
    sallesSinistrees: 2,
    besoinKitsPrioritaire: 'CRITIQUE',
    dernierSignalement: '2026-09-25 06:30',
    sourceRemontee: 'Liaison DPPS / FDS Secteur Nord',
    pointFocalDirecteur: 'M. Hamidou Ali',
    telephoneFocal: '+227 96 81 02 77'
  },
  {
    id: 'HUM-SCH-005',
    codeEtablissement: 'MAR-GUI-DAN-05',
    nomEtablissement: 'EP Dan Kano (Incendie Paillotes)',
    region: 'Maradi',
    departement: 'Guidan Roumdji',
    commune: 'Tibiri',
    localite: 'Dan Kano',
    typeCrise: 'CATASTROPHE_NATURELLE',
    aleaActif: 'INCENDIE_PAILLOTE',
    statutOperationnel: 'RELOCALISE_ETA',
    niveauSecurite: 'ORANGE_VIGILANCE',
    elevesInscrits: 268,
    elevesPdiAccueillis: 42,
    elevesEnRupture: 0,
    enseignantsRequis: 6,
    enseignantsPresents: 6,
    sallesUtilisables: 5,
    sallesSinistrees: 3,
    besoinKitsPrioritaire: 'MODERE',
    dernierSignalement: '2026-09-24 17:10',
    sourceRemontee: '4G · Secteur Pédagogique Tibiri',
    pointFocalDirecteur: 'M. Lawali Sani',
    telephoneFocal: '+227 90 45 28 19'
  },
  {
    id: 'HUM-SCH-006',
    codeEtablissement: 'NIA-N5-KIR-06',
    nomEtablissement: 'CES & EP Kirkissoye (Accueil Crues)',
    region: 'Niamey',
    departement: 'Niamey',
    commune: 'Niamey V',
    localite: 'Kirkissoye',
    typeCrise: 'CATASTROPHE_NATURELLE',
    aleaActif: 'INONDATION_CRUE',
    statutOperationnel: 'REOUVERT_SOUS_ESCORTE',
    niveauSecurite: 'ORANGE_VIGILANCE',
    elevesInscrits: 1920,
    elevesPdiAccueillis: 145,
    elevesEnRupture: 12,
    enseignantsRequis: 38,
    enseignantsPresents: 37,
    sallesUtilisables: 27,
    sallesSinistrees: 3,
    besoinKitsPrioritaire: 'MODERE',
    dernierSignalement: '2026-09-25 08:10',
    sourceRemontee: '4G Fibre · ICEP Niamey V',
    pointFocalDirecteur: 'M. Boubacar Seyni',
    telephoneFocal: '+227 96 10 44 77'
  }
];

export const INITIAL_INFRA_DAMAGE_SHEETS: InfrastructureDamageSheetRecord[] = [
  {
    id: 'INF-DMG-001',
    numeroFiche: 'HUM-INF-2026-011',
    dateConstat: '2026-09-24',
    region: 'Dosso',
    commune: 'Tanda',
    nomEtablissement: 'EP Tanda-Goungou',
    causeSinistre: 'INONDATION_CRUE',
    sallesDurDetruites: 1,
    sallesDurEndommagees: 2,
    paillotesBruleesOuDetruites: 2,
    toituresArrachees: 1,
    latrinesHorsService: 4,
    pointEauEndommage: true,
    clotureEndommagee: true,
    tentesEtaNecessaires: 3,
    inspectionGenieDiesRequise: true,
    degatsMobilierManuels: '48 tables-bancs immergés, 310 manuels CI-CM2 perdus',
    coutEstimeFcfa: 18500000,
    redacteurNom: 'M. Soumana Seydou (Directeur)',
    observationsTerrain: 'Murs en banco fissurés par stagnation d\'eau. Site de repli identifié à 400m sur plateau.'
  },
  {
    id: 'INF-DMG-002',
    numeroFiche: 'HUM-INF-2026-012',
    dateConstat: '2026-09-23',
    region: 'Tillabéri',
    commune: 'Torodi',
    nomEtablissement: 'EP Diagoga (Rattachée Makalondi)',
    causeSinistre: 'TERRORISME_MENACE',
    sallesDurDetruites: 0,
    sallesDurEndommagees: 1,
    paillotesBruleesOuDetruites: 3,
    toituresArrachees: 0,
    latrinesHorsService: 2,
    pointEauEndommage: false,
    clotureEndommagee: true,
    tentesEtaNecessaires: 4,
    inspectionGenieDiesRequise: false,
    degatsMobilierManuels: 'Bureau direction vandalisé, registres d\'appel détruits',
    coutEstimeFcfa: 9200000,
    redacteurNom: 'Conseiller Pédagogique Secteur Makalondi',
    observationsTerrain: 'Élèves accueillis en double flux à Makalondi 1 en attendant installation des tentes ETA.'
  },
  {
    id: 'INF-DMG-003',
    numeroFiche: 'HUM-INF-2026-013',
    dateConstat: '2026-09-21',
    region: 'Maradi',
    commune: 'Tibiri',
    nomEtablissement: 'EP Dan Kano',
    causeSinistre: 'INCENDIE_PAILLOTE',
    sallesDurDetruites: 0,
    sallesDurEndommagees: 0,
    paillotesBruleesOuDetruites: 3,
    toituresArrachees: 0,
    latrinesHorsService: 0,
    pointEauEndommage: false,
    clotureEndommagee: true,
    tentesEtaNecessaires: 3,
    inspectionGenieDiesRequise: true,
    degatsMobilierManuels: '35 tables-bancs brûlés, armoire pédagogique perdue',
    coutEstimeFcfa: 6800000,
    redacteurNom: 'M. Lawali Sani (Directeur)',
    observationsTerrain: 'Priorisé dans le programme Zéro Paillote DIES 2026.'
  }
];

export const INITIAL_DISPLACED_TEACHERS: DisplacedTeacherRecord[] = [
  {
    id: 'ENS-DEP-001',
    matricule: 'MEN-114892-K',
    nomComplet: 'Oumarou Djibo',
    sexe: 'M',
    corpsGrade: 'Instituteur Adjoint (Contractuel État)',
    regionOrigine: 'Tillabéri',
    ecoleOrigineFermee: 'EP Doubalma',
    communeOrigine: 'Torodi',
    localiteAccueil: 'Makalondi Centre',
    etablissementRedepoiement: 'Groupe Scolaire Makalondi 1',
    statut: 'REDEPLOYE_ECOLE_HOTE',
    continuiteSalaire: 'ASSUREE',
    besoinSoutienPsy: false,
    besoinLogementUrgence: true,
    dateDeplacement: '2026-09-12',
    telephone: '+227 96 22 41 08',
    observations: 'Assure la classe de CE2 double vacation matin.'
  },
  {
    id: 'ENS-DEP-002',
    matricule: 'MEN-098421-F',
    nomComplet: 'Fati Boubacar',
    sexe: 'F',
    corpsGrade: 'Institutrice Principale (Titulaire)',
    regionOrigine: 'Diffa',
    ecoleOrigineFermee: 'EP Baroua Nord',
    communeOrigine: 'Bosso',
    localiteAccueil: 'Camp Sayam Forage',
    etablissementRedepoiement: 'Centre Éducatif Intégré Sayam (ETAPE)',
    statut: 'AFFECTE_CENTRE_ETAPE',
    continuiteSalaire: 'PRIME_ZONE_DIFF_EN_COURS',
    besoinSoutienPsy: true,
    besoinLogementUrgence: false,
    dateDeplacement: '2026-09-06',
    telephone: '+227 97 51 80 32',
    observations: 'Spécialisée classes passerelles ; prise en charge soutien psychosocial programmée.'
  },
  {
    id: 'ENS-DEP-003',
    matricule: 'MEN-132019-M',
    nomComplet: 'Sani Issifi',
    sexe: 'M',
    corpsGrade: 'Professeur CEG (Lettres-Histoire)',
    regionOrigine: 'Tillabéri',
    ecoleOrigineFermee: 'CEG Tiloa',
    communeOrigine: 'Banibangou',
    localiteAccueil: 'Ouallam Chef-Lieu',
    etablissementRedepoiement: 'À affecter (DREN Tillabéri)',
    statut: 'EN_ATTENTE_REDEPLOIEMENT',
    continuiteSalaire: 'ASSUREE',
    besoinSoutienPsy: false,
    besoinLogementUrgence: true,
    dateDeplacement: '2026-09-19',
    telephone: '+227 96 74 09 15',
    observations: 'Proposition d\'affectation au CEG Banibangou Regroupé ou CEG Ouallam.'
  },
  {
    id: 'ENS-DEP-004',
    matricule: 'MEN-087654-R',
    nomComplet: 'Aïssa Abdou',
    sexe: 'F',
    corpsGrade: 'Institutrice (Contractuelle)',
    regionOrigine: 'Dosso',
    ecoleOrigineFermee: 'EP Sia Îlot',
    communeOrigine: 'Tanda',
    localiteAccueil: 'Tanda Plateau',
    etablissementRedepoiement: 'Site Repli ETA Tanda',
    statut: 'EN_SOIN_SOUTIEN_PSY',
    continuiteSalaire: 'ASSUREE',
    besoinSoutienPsy: true,
    besoinLogementUrgence: true,
    dateDeplacement: '2026-09-18',
    telephone: '+227 98 12 44 63',
    observations: 'Logement détruit par la crue ; hébergement provisoire mairie + suivi CSI Tanda.'
  }
];

export const INITIAL_EMERGENCY_KIT_NEEDS: EmergencyKitNeedRecord[] = [
  {
    id: 'KIT-URG-001',
    numeroDemande: 'KIT-TIL-2026-041',
    dateDemande: '2026-09-24',
    region: 'Tillabéri',
    commune: 'Torodi',
    siteOuEtablissement: 'Groupe Scolaire Makalondi 1 (Accueil 215 PDI)',
    priorite: 'IMMEDIATE_48H',
    kitsElevesQte: 250,
    kitsEnseignantsQte: 12,
    tentesEta72m2Qte: 4,
    mallesRecreativesQte: 3,
    kitsDigniteWashFillesQte: 90,
    kitsRadioSolaireKolibriQte: 15,
    statutLivraison: 'EN_ACHEMINEMENT',
    partenaireLogistique: 'UNICEF / Convoi Escorté DDEP Torodi',
    demandeurNom: 'M. Moussa Garba (Directeur)',
    justificationBesoins: 'Afflux de 215 nouveaux élèves PDI sans fournitures + classes de repli sous abri.'
  },
  {
    id: 'KIT-URG-002',
    numeroDemande: 'KIT-DIF-2026-028',
    dateDemande: '2026-09-23',
    region: 'Diffa',
    commune: 'Chétimari',
    siteOuEtablissement: 'Centre Éducatif Sayam Forage (ETAPE)',
    priorite: 'IMMEDIATE_48H',
    kitsElevesQte: 400,
    kitsEnseignantsQte: 18,
    tentesEta72m2Qte: 6,
    mallesRecreativesQte: 5,
    kitsDigniteWashFillesQte: 180,
    kitsRadioSolaireKolibriQte: 20,
    statutLivraison: 'VALIDE_DREN',
    partenaireLogistique: 'UNHCR / DREN Diffa',
    demandeurNom: 'Mme Hadiza Mallam Kaka',
    justificationBesoins: 'Ouverture 4 nouvelles classes passerelles et extension du collège d\'urgence.'
  },
  {
    id: 'KIT-URG-003',
    numeroDemande: 'KIT-DOS-2026-019',
    dateDemande: '2026-09-25',
    region: 'Dosso',
    commune: 'Tanda',
    siteOuEtablissement: 'EP Tanda-Goungou (Site Repli Plateau)',
    priorite: 'HAUTE_7J',
    kitsElevesQte: 225,
    kitsEnseignantsQte: 6,
    tentesEta72m2Qte: 3,
    mallesRecreativesQte: 2,
    kitsDigniteWashFillesQte: 65,
    kitsRadioSolaireKolibriQte: 4,
    statutLivraison: 'DEMANDE',
    partenaireLogistique: 'DDEP Gaya / Croix-Rouge / UNICEF WASH',
    demandeurNom: 'M. Soumana Seydou',
    justificationBesoins: 'Manuels et sacs perdus lors de la montée soudaine des eaux du Fleuve Niger.'
  }
];

