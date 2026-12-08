/**
 * Données Officielles des 22+ Niveaux de l'Organigramme du Ministère de l'Éducation Nationale (Niger)
 * Conforme au Titre II du Cahier des Charges Technique Intégral (CCT V5.0)
 * Décrets N° 2021-319/PM, 2021-349/PRN et Arrêtés N° 0116 / 0117 / MEN
 */

import { SOCLE_CANONIQUE_16_CHAMPS } from './sigeaInterconnectedFormsRegistry';

export interface OrganigrammePoste {
  titre: string;
  titulaire: string;
  matricule?: string;
  statut: 'POURVU' | 'VACANT' | 'INTERIM';
  baseLegale: string;
  contact?: string;
}

export interface OrganigrammeNiveau {
  niveau: number;
  code: string;
  libelleCourt: string;
  libelleOfficiel: string;
  tutelleSuperieure: string;
  baseLegaleFondatrice: string;
  missionAutomatisee: {
    description: string;
    objectifsCles: string[];
    frequenceRapport: string;
    indicateursClefs: string[];
    declencheurAlerteAuto: string;
  };
  formulaireActiviteDef: {
    titreFormulaire: string;
    nombreChampsAjoutes?: number;
    cleUniciteComposite?: string;
    organesEtActeursInterconnectes?: string[];
    champs: Array<{
      id: string;
      label: string;
      type: 'text' | 'textarea' | 'select' | 'number' | 'date';
      options?: string[];
      placeholder?: string;
      requis: boolean;
      description?: string;
    }>;
  };
  postesReglementaires: OrganigrammePoste[];
  actionsDisponibles: string[];
}

export const MEN_ORGANIGRAMME_22_NIVEAUX: OrganigrammeNiveau[] = [
  {
    niveau: 0,
    code: 'NIV-00-MINISTRE',
    libelleCourt: 'Ministre de l\'Éducation',
    libelleOfficiel: 'Ministre de l\'Éducation Nationale, de l\'Alphabétisation et de la Promotion des Langues Nationales',
    tutelleSuperieure: 'Présidence de la République / Primature',
    baseLegaleFondatrice: 'Décret N° 2021-319/PM & Décret N° 2021-349/PRN',
    missionAutomatisee: {
      description: 'Définition, impulsion et arbitrage suprême de la politique éducative nationale. Signature régalienne des décrets, arrêtés ministériels, nominations de hauts fonctionnaires et ratification des conventions internationales.',
      objectifsCles: [
        'Garantir l\'accès universel et équitable à l\'éducation',
        'Améliorer les acquis scolaires et la qualité des enseignements',
        'Piloter la résilience du système face aux urgences sécuritaires et climatiques'
      ],
      frequenceRapport: 'Hebdomadaire (Conseil des Ministres) & Mensuelle',
      indicateursClefs: ['Taux Brut de Scolarisation (TBS)', 'Parité Fille/Garçon (IPG)', 'Taux de diplomation BAC/BEPC/CFEPD'],
      declencheurAlerteAuto: 'Baisse > 5% des effectifs dans une région ou crise sécuritaire majeure'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Acte de Décision Ministérielle & Arbitrage National',
      champs: [
        { id: 'refActe', label: 'Référence Officielle du Projet', type: 'text', placeholder: 'CAB/MEN/ARRET/2026/0...', requis: true },
        { id: 'domaine', label: 'Domaine d\'Arbitrage', type: 'select', options: ['Nomination Cadres Supérieurs', 'Budget & Finances Scolaires', 'Réforme des Programmes', 'Crise Sécuritaire & Continuité', 'Examens Nationaux'], requis: true },
        { id: 'objet', label: 'Objet de la Décision', type: 'text', placeholder: 'Objet détaillé de l\'acte ministériel...', requis: true },
        { id: 'motifUrgence', label: 'Motivation Juridique & Opportunité', type: 'textarea', placeholder: 'Considérant la loi 98-12 et les nécessités de service...', requis: true },
        { id: 'destinataires', label: 'Délégations & Notifications Régionales', type: 'select', options: ['Toutes DREN (8 Régions)', 'DREN Tillabéri & Diffa (Zone Prioritaire)', 'Secrétariat Général & DGE', 'Primature & Finances'], requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Ministre de l\'Éducation Nationale', titulaire: 'Mr Le Ministre de l\'Éducation Nationale', matricule: 'MIN-001-NER', statut: 'POURVU', baseLegale: 'Décret 2023-025/PM' },
      { titre: 'Directeur de Cabinet', titulaire: 'Pr. Nouhou Seydou', matricule: 'CAB-002-NER', statut: 'POURVU', baseLegale: 'Arrêté 0116/MEN Art. 4' }
    ],
    actionsDisponibles: ['Signature Parapheur Électronique', 'Arbitrage Budgétaire', 'Décret d\'Urgence', 'Audience DREN']
  },
  {
    niveau: 1,
    code: 'NIV-01-CABINET',
    libelleCourt: 'Cabinet du Ministre',
    libelleOfficiel: 'Cabinet du Ministre & Conseillers Techniques',
    tutelleSuperieure: 'Ministre de l\'Éducation Nationale',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 3 à 12',
    missionAutomatisee: {
      description: 'Instruction politique et technique des dossiers soumis au Ministre, relations avec les institutions de la République, partenaires techniques et financiers (PTF) et pilotage de la communication stratégique.',
      objectifsCles: [
        'Analyse des notes techniques sectorielles',
        'Coordination de la revue conjointe du secteur éducatif',
        'Veille médiatique et communication d\'urgence'
      ],
      frequenceRapport: 'Quotidienne',
      indicateursClefs: ['Délai moyen d\'instruction des requêtes', 'Taux de validation des notes au Ministre'],
      declencheurAlerteAuto: 'Dossier urgent non instruit sous 48h'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Fiche d\'Instruction de Cabinet & Avis Technique',
      champs: [
        { id: 'referenceOrigine', label: 'Bordereau / Courrier d\'Origine', type: 'text', placeholder: 'Ex: CR-ARRIV-2026-1044', requis: true },
        { id: 'axeTechnique', label: 'Axe Technique', type: 'select', options: ['Pédagogie & Réformes', 'Planification & Carte Scolaire', 'Partenariat PTF / Banque Mondiale', 'Relations Sociales & Syndicats'], requis: true },
        { id: 'avisConseiller', label: 'Avis du Conseiller Technique', type: 'select', options: ['Avis Favorable sans réserve', 'Avis Favorable avec réserves', 'Complément d\'information requis', 'Avis Défavorable motivé'], requis: true },
        { id: 'syntheseRecommandations', label: 'Recommandations Stratégiques', type: 'textarea', placeholder: 'Synthèse pour décision du Ministre...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur de Cabinet', titulaire: 'Pr. Nouhou Seydou', statut: 'POURVU', baseLegale: 'Art. 4 Arr. 0116' },
      { titre: 'Conseiller Technique Principal', titulaire: 'Dr. Zeinabou Mahamane', statut: 'POURVU', baseLegale: 'Art. 7 Arr. 0116' },
      { titre: 'Chef du Secrétariat Particulier', titulaire: 'M. Ali Moussa', statut: 'POURVU', baseLegale: 'Art. 8 Arr. 0116' },
      { titre: 'Responsable Communication & Relations Publiques', titulaire: 'Mme Amina Souley', statut: 'POURVU', baseLegale: 'Art. 11 Arr. 0116' }
    ],
    actionsDisponibles: ['Émettre Avis Technique', 'Programmer Audience', 'Transmettre Note au Ministre', 'Diffuser Communiqué']
  },
  {
    niveau: 2,
    code: 'NIV-02-SG',
    libelleCourt: 'Secrétariat Général (SG)',
    libelleOfficiel: 'Secrétariat Général du Ministère de l\'Éducation Nationale',
    tutelleSuperieure: 'Ministre de l\'Éducation Nationale',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 36 à 40',
    missionAutomatisee: {
      description: 'Coordination générale de l\'administration centrale et déconcentrée, contrôle de régularité administrative et juridique, animation de la chaîne de dépense et présidence du Comité Technique du SIGEA.',
      objectifsCles: [
        'Coordination inter-directionnelle continue',
        'Contrôle de conformité juridique des projets d\'actes',
        'Garantie du calendrier des examens et rentrées scolaires'
      ],
      frequenceRapport: 'Bi-mensuelle & Hebdomadaire',
      indicateursClefs: ['Taux d\'exécution des décisions du Conseil de Cabinet', 'Conformité juridique des dossiers visés'],
      declencheurAlerteAuto: 'Blocage de chaîne de visa sur un acte régalien > 7 jours'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Visa Réglementaire & Transmission Administrative (SG)',
      champs: [
        { id: 'numeroDossier', label: 'N° Dossier Workflow', type: 'text', placeholder: 'WF-INST-...', requis: true },
        { id: 'directionInitiatrice', label: 'Direction Initiatrice', type: 'select', options: ['DGE (Enseignements)', 'DGPQ (Qualité)', 'DRH (Ressources Humaines)', 'DAGE (Finances)', 'DEP (Planification)', 'DSI (Informatique)'], requis: true },
        { id: 'decisionVisa', label: 'Décision du Secrétaire Général', type: 'select', options: ['Visa Accordé pour Signature Ministre', 'Visa avec Modification Mineure', 'Renvoi pour Régularisation Juridique', 'Rejet pour Incompétence/Vice'], requis: true },
        { id: 'observations', label: 'Observations & Directives d\'Exécution', type: 'textarea', placeholder: 'Consignes de mise en œuvre immédiate...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Secrétaire Général (SG)', titulaire: 'M. Amadou Kassoum', matricule: 'SG-001-MEN', statut: 'POURVU', baseLegale: 'Art. 36 Arr. 0116' },
      { titre: 'Secrétaire Général Adjoint (SGA)', titulaire: 'Mme Hadiza Oumarou', matricule: 'SGA-002-MEN', statut: 'POURVU', baseLegale: 'Art. 37 Arr. 0116' },
      { titre: 'Chef du Bureau du Courrier & Ordre Central', titulaire: 'M. Abdoulkarim B.', matricule: 'BOC-010-MEN', statut: 'POURVU', baseLegale: 'Art. 39 Arr. 0116' }
    ],
    actionsDisponibles: ['Viser Dossier Hiérarchique', 'Arbitrer Litige Administratif', 'Convoquer Réunion DGs', 'Transmettre au Parapheur']
  },
  {
    niveau: 3,
    code: 'NIV-03-IGS',
    libelleCourt: 'Inspection Générale des Services (IGS)',
    libelleOfficiel: 'Inspection Générale des Services de l\'Éducation',
    tutelleSuperieure: 'Ministre de l\'Éducation Nationale',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 13 à 20',
    missionAutomatisee: {
      description: 'Contrôle a posteriori, audit organisationnel, vérification de la régularité des examens, enquêtes disciplinaires administratives et suivi des recommandations des corps de contrôle de l\'État.',
      objectifsCles: [
        'Auditer la conformité des structures éducatives',
        'Enquêter sur les signalements de dysfonctionnement ou fraude',
        'Contrôler la régularité des centres d\'examens'
      ],
      frequenceRapport: 'Trimestrielle et Missions Ponctuelles',
      indicateursClefs: ['Nombre d\'audits réalisés / programmés', 'Taux de résorption des anomalies décelées'],
      declencheurAlerteAuto: 'Suspicion d\'irrégularité dans l\'attribution d\'un examen ou détournement'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Procès-Verbal de Contrôle & Mission d\'Audit IGS',
      champs: [
        { id: 'ordreMission', label: 'N° Ordre de Mission IGS', type: 'text', placeholder: 'IGS/OM/2026/044', requis: true },
        { id: 'structureAuditee', label: 'Structure Contrôlée', type: 'select', options: ['DREN Maradi', 'DREN Tillabéri', 'DDEN Diffa', 'Centre d\'Examen BAC Niamey', 'Direction Centrale DRFM'], requis: true },
        { id: 'constatsMajeurs', label: 'Constats d\'Audit & Écarts Règlementaires', type: 'textarea', placeholder: 'Analyse des pièces comptables, registres et effectifs...', requis: true },
        { id: 'graviteAnomalie', label: 'Gravité des Écarts', type: 'select', options: ['Faible (Régularisation formelle)', 'Moyenne (Avertissement avec délai)', 'Élevée (Procédure disciplinaire / Révocation)', 'Pénale (Saisine Autorités Judiciaires)'], requis: true },
        { id: 'mesuresConservatoires', label: 'Mesures Conservatoires Préconisées', type: 'text', placeholder: 'Suspension de signature, mise sous tutelle...', requis: false }
      ]
    },
    postesReglementaires: [
      { titre: 'Inspecteur Général des Services (Coordonnateur)', titulaire: 'M. Djibo Maïga', statut: 'POURVU', baseLegale: 'Art. 14 Arr. 0116' },
      { titre: 'Inspecteur des Services Administratifs & Financiers', titulaire: 'Mme Ramatou Seydou', statut: 'POURVU', baseLegale: 'Art. 16 Arr. 0116' },
      { titre: 'Inspecteur de la Pédagogie & Déontologie', titulaire: 'M. Souleymane Bello', statut: 'POURVU', baseLegale: 'Art. 17 Arr. 0116' }
    ],
    actionsDisponibles: ['Déclencher Audit Inopiné', 'Rédiger Rapport Confidentiel', 'Saisine Conseil Discipline', 'Vérification Registres']
  },
  {
    niveau: 4,
    code: 'NIV-04-DG',
    libelleCourt: 'Directions Générales (DGE, DGPQ, DGAENF)',
    libelleOfficiel: 'Directions Générales Sectorielles du MEN',
    tutelleSuperieure: 'Secrétaire Général (SG)',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 41 à 58',
    missionAutomatisee: {
      description: 'Pilotage sectoriel des politiques de scolarisation (DGE), de la qualité pédagogique et des réformes curriculaires (DGPQ), et de l\'alphabétisation / éducation non formelle (DGAENF).',
      objectifsCles: [
        'Superviser les 13 directions techniques',
        'Harmoniser les directives nationales d\'enseignement',
        'Évaluer trimestriellement la réalisation des plans de travail annuels'
      ],
      frequenceRapport: 'Mensuelle',
      indicateursClefs: ['Taux d\'exécution des plans d\'action des directions', 'Indice national de qualité des apprentissages'],
      declencheurAlerteAuto: 'Retard de transmission des épreuves ou curricula > 10 jours'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Circulaire d\'Orientation Pédagogique & Validation Sectorielle',
      champs: [
        { id: 'dgEmettrice', label: 'Direction Générale Émettrice', type: 'select', options: ['DGE (Enseignements)', 'DGPQ (Promotion Qualité)', 'DGAENF (Alphabétisation)'], requis: true },
        { id: 'titreInstruction', label: 'Titre de l\'Instruction Directrice', type: 'text', placeholder: 'Directives nationales d\'application pour...', requis: true },
        { id: 'cycleConcerne', label: 'Ordre d\'Enseignement Cible', type: 'select', options: ['Enseignement Préscolaire & Primaire', 'Enseignement Secondaire Général', 'Enseignement Franco-Arabe', 'Centres AENF & Passerelles'], requis: true },
        { id: 'contenuDirectives', label: 'Corps des Directives Pédagogiques', type: 'textarea', placeholder: 'Prescriptions méthodologiques et calendrier obligatoire...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur Général des Enseignements (DGE)', titulaire: 'Dr. Salifou Garba', statut: 'POURVU', baseLegale: 'Art. 42 Arr. 0116' },
      { titre: 'Directeur Général Promotion de la Qualité (DGPQ)', titulaire: 'Mme Fati Malam', statut: 'POURVU', baseLegale: 'Art. 49 Arr. 0116' },
      { titre: 'Directeur Général Alphabétisation & ENF (DGAENF)', titulaire: 'M. Idrissa Harouna', statut: 'POURVU', baseLegale: 'Art. 54 Arr. 0116' }
    ],
    actionsDisponibles: ['Diffuser Circulaire Pédagogique', 'Valider Matériel Didactique', 'Programmer Réunion Nationale', 'Approuver Calendrier Scolaire']
  },
  {
    niveau: 5,
    code: 'NIV-05-DIR-TECH',
    libelleCourt: 'Directions Techniques (13 Directions)',
    libelleOfficiel: 'Directions Techniques Centrales Métier (DEPP, DESG, DEFA, DEPRI, DEPS, etc.)',
    tutelleSuperieure: 'Directions Générales / SG',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 59 à 95',
    missionAutomatisee: {
      description: 'Gestion opérationnelle spécialisée par ordre d\'enseignement : enseignement préscolaire et primaire (DEPP), secondaire général (DESG), franco-arabe (DEFA), promotion scolarisation des filles (DPSF), examens et concours (DECOS).',
      objectifsCles: [
        'Concevoir les normes et standards par cycle',
        'Organiser les sessions d\'examens officiels d\'État',
        'Contrôler la conformité des établissements privés'
      ],
      frequenceRapport: 'Mensuelle',
      indicateursClefs: ['Taux d\'inscription par cycle', 'Pourcentage de réussite aux examens officiels'],
      declencheurAlerteAuto: 'Déficit de manuels scolaires signalé dans > 20 départements'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Fiche Technique d\'Opérationnalisation Sectorielle',
      champs: [
        { id: 'dirTech', label: 'Direction Technique', type: 'select', options: ['DEPP (Primaire)', 'DESG (Secondaire)', 'DEFA (Franco-Arabe)', 'DECOS (Examens)', 'DPSF (Filles)'], requis: true },
        { id: 'intituleProgramme', label: 'Intitulé de l\'Action Pédagogique', type: 'text', placeholder: 'Déploiement des livrets de calcul...', requis: true },
        { id: 'nombreBeneficiaires', label: 'Effectif Cible Estimé', type: 'number', placeholder: '125000', requis: true },
        { id: 'planDeploiement', label: 'Stratégie de Déploiement Territorial', type: 'textarea', placeholder: 'Acheminement via les 8 DREN avec bordereaux...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur DEPP (Primaire)', titulaire: 'M. Ousmane Mahamane', statut: 'POURVU', baseLegale: 'Art. 60 Arr. 0116' },
      { titre: 'Directeur DESG (Secondaire Général)', titulaire: 'Mme Balkis Issaka', statut: 'POURVU', baseLegale: 'Art. 65 Arr. 0116' },
      { titre: 'Directeur DEFA (Franco-Arabe)', titulaire: 'Dr. Bachir Cheick', statut: 'POURVU', baseLegale: 'Art. 70 Arr. 0116' },
      { titre: 'Directeur DECOS (Examens & Concours)', titulaire: 'M. Abdoulaye Zada', statut: 'POURVU', baseLegale: 'Art. 85 Arr. 0116' }
    ],
    actionsDisponibles: ['Valider Épreuves d\'Examen', 'Autoriser Ouverture Privée', 'Attribuer Quotas Manuels', 'Émettre Recommandation']
  },
  {
    niveau: 6,
    code: 'NIV-06-DIR-APPUI',
    libelleCourt: 'Directions d\'Appui (8 Directions)',
    libelleOfficiel: 'Directions d\'Appui Transversal (DRH, DAGE, DSI, DEP, DL, DAEC, DRFM)',
    tutelleSuperieure: 'Secrétaire Général (SG)',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 96 à 135',
    missionAutomatisee: {
      description: 'Gestion des ressources humaines, exécution financière de la loi de finances, maintenance du SIGEA et des infrastructures numériques (DSI), prospective et statistiques (DEP), contentieux juridique (DL).',
      objectifsCles: [
        'Gérer le fichier unique du personnel (FUP)',
        'Assurer l\'intégrité des données du SIGEA',
        'Exécuter les crédits budgétaires conformément aux règles des marchés publics'
      ],
      frequenceRapport: 'Hebdomadaire et Mensuelle',
      indicateursClefs: ['Taux d\'engagement budgétaire', 'Taux de mise à jour des matricules RH dans le SIGEA'],
      declencheurAlerteAuto: 'Retard de solde ou discordance de matricule sur > 50 agents'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Acte de Gestion des Ressources & Support Transversal',
      champs: [
        { id: 'dirAppui', label: 'Direction d\'Appui', type: 'select', options: ['DRH (Personnel)', 'DAGE (Finances/Matériel)', 'DSI (Informatique SIGEA)', 'DEP (Statistiques/Carte)', 'DL (Législation/Contentieux)'], requis: true },
        { id: 'natureOperation', label: 'Nature de l\'Opération', type: 'select', options: ['Mutation / Affectation d\'Enseignant', 'Engagement Dépense Budgétaire', 'Audit Sécurité SIGEA & WORM', 'Publication Annuaire Statistique', 'Mémoire en Défense Contentieux'], requis: true },
        { id: 'montantOuVolume', label: 'Volume d\'Agents ou Montant (FCFA)', type: 'text', placeholder: 'Ex: 140 agents ou 45 000 000 FCFA', requis: true },
        { id: 'justificatifLegal', label: 'Visa Comptable ou Texte de Référence', type: 'text', placeholder: 'Code Marché ou Arrêté de référence...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur DRH', titulaire: 'M. Moussa Dan Babalé', statut: 'POURVU', baseLegale: 'Art. 98 Arr. 0116' },
      { titre: 'Directeur DAGE', titulaire: 'Mme Fatouma Djibrilla', statut: 'POURVU', baseLegale: 'Art. 104 Arr. 0116' },
      { titre: 'Directeur DSI (Systèmes d\'Information)', titulaire: 'M. Karimou Hamadou', statut: 'POURVU', baseLegale: 'Art. 112 Arr. 0116' },
      { titre: 'Directeur DEP (Études & Programmation)', titulaire: 'Dr. Hassane Amadou', statut: 'POURVU', baseLegale: 'Art. 120 Arr. 0116' }
    ],
    actionsDisponibles: ['Traiter Fiche de Solde', 'Consolider Annuaire Statistique', 'Sauvegarde WORM SIGEA', 'Régulariser Litige RH']
  },
  {
    niveau: 7,
    code: 'NIV-07-DIVISIONS',
    libelleCourt: 'Divisions Centrales (~47 Divisions)',
    libelleOfficiel: 'Divisions Techniques et Administratives Centrales du MEN',
    tutelleSuperieure: 'Directions Techniques & d\'Appui correspondantes',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN dispositions relatives aux divisions',
    missionAutomatisee: {
      description: 'Instruction directe des dossiers techniques, traitement des données statistiques, confection des arrêtés de bourses, gestion des carrières des fonctionnaires et contractuels de l\'éducation.',
      objectifsCles: [
        'Traiter les dossiers individuels dans les délais légaux',
        'Préparer les projets de documents administratifs',
        'Contrôler la saisie dans le SIGEA'
      ],
      frequenceRapport: 'Bi-mensuelle',
      indicateursClefs: ['Nombre de fiches d\'avancement traitées', 'Délai d\'immatriculation des nouveaux diplômés'],
      declencheurAlerteAuto: 'Dossier individuel en instance > 15 jours'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Bordereau Analytique de Division Centrale',
      champs: [
        { id: 'divisionNom', label: 'Nom de la Division', type: 'text', placeholder: 'Ex: Division Gestion des Carrières Enseignantes', requis: true },
        { id: 'typeTraitement', label: 'Type de Traitement', type: 'select', options: ['Avancement d\'Échelon', 'Reconstitution de Carrière', 'Validation de Titre Scolaire', 'Contrôle Fichier Paie'], requis: true },
        { id: 'matriculeAgent', label: 'Matricule Agent / Référence Dossier', type: 'text', placeholder: 'AGT-NER-...', requis: true },
        { id: 'conclusionsAnalyse', label: 'Conclusions Techniques', type: 'textarea', placeholder: 'Dossier régulier, projet de décision établi...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Chef Division Gestion Carrières', titulaire: 'M. Moustapha Issa', statut: 'POURVU', baseLegale: 'Arr. 0116' },
      { titre: 'Chef Division Statistique & SIGE', titulaire: 'Mme Zeinabou Dan Baba', statut: 'POURVU', baseLegale: 'Arr. 0116' },
      { titre: 'Chef Division Cartographie Scolaire', titulaire: 'M. Lawali Chaibou', statut: 'POURVU', baseLegale: 'Arr. 0116' }
    ],
    actionsDisponibles: ['Instruire Requête Individuelle', 'Éditer Projet Décision', 'Valider Contrôle Cohérence', 'Archiver Bordereau']
  },
  {
    niveau: 8,
    code: 'NIV-08-CELLULES',
    libelleCourt: 'Cellules & Points Focaux Centraux',
    libelleOfficiel: 'Cellules Spéciales Rattachées (Cellule de Crise, Passation Marchés, Genre, etc.)',
    tutelleSuperieure: 'Cabinet du Ministre / SG',
    baseLegaleFondatrice: 'Arrêté N° 0116/MEN Art. 21 à 35',
    missionAutomatisee: {
      description: 'Veille d\'urgence en éducation en situations d\'urgence (ESU), intégration du genre et maintien des filles à l\'école, contrôle des marchés publics de construction et cantines.',
      objectifsCles: [
        'Veille sécuritaire continue sur les écoles fermées pour insécurité',
        'Audit de passation des marchés de vivres et fournitures',
        'Promotion de la parité et lutte contre les violences en milieu scolaire'
      ],
      frequenceRapport: 'En temps réel (Crises) et Hebdomadaire',
      indicateursClefs: ['Nombre d\'écoles fermées réouvertes', 'Nombre d\'élèves déplacés internes (EDI) rescolarisés'],
      declencheurAlerteAuto: 'Attaque ou inondation fermant au moins un établissement'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Fiche d\'Alerte & Réponse d\'Urgence (Cellule Spéciale)',
      champs: [
        { id: 'cellule', label: 'Cellule Émettrice', type: 'select', options: ['Cellule Gestion Crises & Urgences (CGCE)', 'Cellule Genre & Promotion Filles', 'Cellule Passation Marchés'], requis: true },
        { id: 'zoneConcernee', label: 'Localisation / Région', type: 'select', options: ['Diffa (Bassin du Lac)', 'Tillabéri (Trois Frontières)', 'Tahoua (Nord/Frontière Mali)', 'Maradi (Sud/Bande frontalière)', 'National'], requis: true },
        { id: 'natureIncident', label: 'Nature de l\'Incident ou Action', type: 'text', placeholder: 'Attaque, crue de fleuve, rupture vivres cantine...', requis: true },
        { id: 'mesuresPrises', label: 'Mesures d\'Atténuation & Plan Déployé', type: 'textarea', placeholder: 'Déploiement tentes d\'urgence, transfert élèves...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Coordonnateur Cellule de Crise & Urgences', titulaire: 'Colonel (R) Mahamadou Lawan', statut: 'POURVU', baseLegale: 'Art. 22 Arr. 0116' },
      { titre: 'Point Focal National Genre', titulaire: 'Dr. Halima Adamou', statut: 'POURVU', baseLegale: 'Art. 25 Arr. 0116' }
    ],
    actionsDisponibles: ['Déclencher Alerte ESU', 'Mobiliser Tentes & Vivres', 'Rapport Conjoint ONU/UNICEF', 'Activer Numéro Vert']
  },
  {
    niveau: 9,
    code: 'NIV-09-DREN',
    libelleCourt: 'DREN (Directeurs Régionaux - 8 Régions)',
    libelleOfficiel: 'Directions Régionales de l\'Éducation Nationale (Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder)',
    tutelleSuperieure: 'Secrétaire Général / Ministre',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 3 à 6',
    missionAutomatisee: {
      description: 'Représentation déconcentrée du MEN au niveau régional, coordination des DDEN, organisation déconcentrée des examens, répartition des moyens financiers et matériels, régulation du corps enseignant régional.',
      objectifsCles: [
        'Piloter la carte scolaire régionale',
        'Coordonner les affectations régionales et interdépartementales',
        'Garantir le déroulement sans incident des examens d\'État'
      ],
      frequenceRapport: 'Mensuelle et Trimestrielle',
      indicateursClefs: ['Taux brut régional de scolarisation', 'Ratio Élèves/Enseignant régional', 'Taux de couverture des besoins en cantines'],
      declencheurAlerteAuto: 'Écart de dotation en enseignants > 15% par rapport à la moyenne nationale'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Rapport Opérationnel Régional & Décision d\'Affectation DREN',
      champs: [
        { id: 'regionDren', label: 'Région Administrative', type: 'select', options: ['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Tillabéri', 'Dosso', 'Diffa', 'Agadez'], requis: true },
        { id: 'typeDecision', label: 'Type d\'Acte Régional', type: 'select', options: ['Affectation Régionale d\'Enseignants', 'Plan Régional de Contingence', 'Validation Carte Scolaire Régionale', 'Dotation Tables-Bancs et Matériel'], requis: true },
        { id: 'departementCible', label: 'Département Bénéficiaire', type: 'text', placeholder: 'Ex: Département de Kollo ou Say', requis: true },
        { id: 'contenuDecision', label: 'Prescriptions & Motivation Régionale', type: 'textarea', placeholder: 'En application des orientations ministérielles...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur Régional de l\'Éducation Nationale (DREN Niamey)', titulaire: 'Mme Aïssata Garba', matricule: 'DREN-NIA-001', statut: 'POURVU', baseLegale: 'Art. 4 Arr. 0117' },
      { titre: 'Directeur Régional Adjoint', titulaire: 'M. Harouna Ide', statut: 'POURVU', baseLegale: 'Art. 4 Arr. 0117' },
      { titre: 'Chef Division Études & Statistiques (DREN)', titulaire: 'M. Ali Gado', statut: 'POURVU', baseLegale: 'Art. 5 Arr. 0117' }
    ],
    actionsDisponibles: ['Signer Décision d\'Affectation Régionale', 'Valider Rapport Trimestriel DREN', 'Convoquer Conseil Régional Éducation', 'Inspecter DDEN']
  },
  {
    niveau: 10,
    code: 'NIV-10-IPR',
    libelleCourt: 'IPR (Inspections Pédagogiques Régionales)',
    libelleOfficiel: 'Inspection Pédagogique Régionale de l\'Enseignement Secondaire',
    tutelleSuperieure: 'DREN / DGPQ',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 19 à 20',
    missionAutomatisee: {
      description: 'Encadrement pédagogique des professeurs des lycées et collèges, harmonisation des progressions académiques, contrôle des devoirs et compositions régionales.',
      objectifsCles: [
        'Inspecter et noter les professeurs de collège et lycée',
        'Former les professeurs vacataires et contractuels',
        'Élaborer les sujets des examens blancs régionaux'
      ],
      frequenceRapport: 'Trimestrielle',
      indicateursClefs: ['Taux d\'inspection des enseignants du secondaire', 'Moyennes régionales aux examens blancs'],
      declencheurAlerteAuto: 'Plus de 40% des professeurs non inspectés depuis 2 ans'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Fiche d\'Inspection Pédagogique du Secondaire (IPR)',
      champs: [
        { id: 'discipline', label: 'Discipline Enseignée', type: 'select', options: ['Mathématiques', 'Français', 'Sciences Physiques', 'SVT', 'Histoire-Géographie', 'Philosophie', 'Anglais', 'Arabe'], requis: true },
        { id: 'nomProfesseur', label: 'Nom & Prénom de l\'Enseignant', type: 'text', placeholder: 'M. / Mme...', requis: true },
        { id: 'etablissement', label: 'Établissement (Lycée / CEG)', type: 'text', placeholder: 'Ex: Lycée Kassaï Niamey', requis: true },
        { id: 'notePedagogique', label: 'Note Pédagogique Chiffrée (/20)', type: 'number', placeholder: '15.5', requis: true },
        { id: 'appreciationGenerale', label: 'Appréciation & Recommandations Didactiques', type: 'textarea', placeholder: 'Maîtrise des contenus, gestion de la classe...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Inspecteur Pédagogique Régional Coordonnateur', titulaire: 'M. Ibrahima Saley', statut: 'POURVU', baseLegale: 'Art. 19 Arr. 0117' },
      { titre: 'IPR Sciences & Technologies', titulaire: 'Mme Zeinabou Dan Kano', statut: 'POURVU', baseLegale: 'Art. 20 Arr. 0117' }
    ],
    actionsDisponibles: ['Enregistrer Note Pédagogique', 'Animer Séminaire Disciplinaire', 'Valider Sujet Examen Blanc', 'Diligenter Inspection']
  },
  {
    niveau: 11,
    code: 'NIV-11-ENI',
    libelleCourt: 'Écoles Normales (ENI & Centres de Formation)',
    libelleOfficiel: 'Écoles Normales d\'Instituteurs (ENI de Tillabéri, Dosso, Maradi, Zinder, etc.)',
    tutelleSuperieure: 'DGPQ / DGE',
    baseLegaleFondatrice: 'Décret portant statut des ENI & Arrêté 0116/MEN',
    missionAutomatisee: {
      description: 'Formation initiale et certifiante des instituteurs et maîtres de l\'enseignement primaire et préscolaire. Évaluation continue des élèves-maîtres et gestion des stages pratiques.',
      objectifsCles: [
        'Assurer la diplomation annuelle des cohortes d\'instituteurs',
        'Piloter les stages d\'immersion dans les écoles d\'application',
        'Intégrer les nouvelles technologies et langues nationales'
      ],
      frequenceRapport: 'Semestrielle',
      indicateursClefs: ['Taux d\'admission au Certificat de Fin d\'Études Normales', 'Effectif des élèves-maîtresses diplômées'],
      declencheurAlerteAuto: 'Retard de calendrier des stages en milieu rural'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Procès-Verbal de Validation de Cohorte Élèves-Maîtres (ENI)',
      champs: [
        { id: 'nomEni', label: 'École Normale d\'Instituteurs', type: 'select', options: ['ENI Tillabéri', 'ENI Dosso', 'ENI Maradi', 'ENI Zinder', 'ENI Tahoua', 'ENI Diffa'], requis: true },
        { id: 'promotionAnnee', label: 'Promotion Scolaire', type: 'text', placeholder: 'Ex: Promotion 2025-2027', requis: true },
        { id: 'effectifTotal', label: 'Effectif Présenté', type: 'number', placeholder: '250', requis: true },
        { id: 'effectifAdmis', label: 'Effectif Admis à l\'Examen', type: 'number', placeholder: '241', requis: true },
        { id: 'observationsJury', label: 'Observations du Jury Académique', type: 'textarea', placeholder: 'Résultats satisfaisants en didactique...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur Général de l\'ENI', titulaire: 'Pr. Nouhoum Boureima', statut: 'POURVU', baseLegale: 'Décret ENI' },
      { titre: 'Directeur des Études & Stages', titulaire: 'Mme Nana Assane', statut: 'POURVU', baseLegale: 'Décret ENI' }
    ],
    actionsDisponibles: ['Certifier Promotion Élèves-Maîtres', 'Organiser Examen de Sortie', 'Affecter en École d\'Application', 'Bilan Annuel']
  },
  {
    niveau: 12,
    code: 'NIV-12-DDEN',
    libelleCourt: 'DDEN (Directions Départementales - 36 Dpts)',
    libelleOfficiel: 'Directions Départementales de l\'Éducation Nationale',
    tutelleSuperieure: 'DREN',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 7 à 9',
    missionAutomatisee: {
      description: 'Échelon de proximité départemental assurant la liaison entre la région et les inspections primaires/secondaires. Gestion de la logistique d\'examen, des approvisionnements en cantines et suivi des effectifs.',
      objectifsCles: [
        'Superviser les ICEP et collèges du département',
        'Contrôler la répartition des fournitures scolaires',
        'Consolider les statistiques départementales de rentrée'
      ],
      frequenceRapport: 'Mensuelle',
      indicateursClefs: ['Taux de transmission des statistiques des écoles', 'Taux de présence des enseignants aux postes'],
      declencheurAlerteAuto: 'École sans maître titulaire signalée > 10 jours'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Bordereau Départemental de Consolidation & Besoins (DDEN)',
      champs: [
        { id: 'dptNom', label: 'Département', type: 'text', placeholder: 'Ex: Niamey 1, Madarounfa, Mirriah, Kollo...', requis: true },
        { id: 'natureBesoins', label: 'Nature des Besoins d\'Urgence', type: 'select', options: ['Besoin en Enseignants Titulaires', 'Rupture Stocks Vivres Cantines', 'Déficit Tables-Bancs', 'Classes Sous Paillotes à Remplacer'], requis: true },
        { id: 'quantiteOuPostes', label: 'Quantité Demandée', type: 'number', placeholder: '15', requis: true },
        { id: 'rapportSituation', label: 'Rapport Succinct de Situation', type: 'textarea', placeholder: 'Exposé des motifs pour arbitrage DREN...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur Départemental (DDEN)', titulaire: 'M. Ousseini Hamidou', matricule: 'DDEN-NIA1-001', statut: 'POURVU', baseLegale: 'Art. 8 Arr. 0117' },
      { titre: 'Chef Service Enseignements (DDEN)', titulaire: 'M. Abdou Salifou', statut: 'POURVU', baseLegale: 'Art. 9 Arr. 0117' },
      { titre: 'Chef Service RH, Finances & Matériel', titulaire: 'M. Moussa B.', statut: 'POURVU', baseLegale: 'Art. 9 Arr. 0117' }
    ],
    actionsDisponibles: ['Acheminer Fournitures aux Écoles', 'Arbitrer Litige Local', 'Transmettre Fiches Staff à la DREN', 'Contrôler Cantines']
  },
  {
    niveau: 13,
    code: 'NIV-13-ICEP',
    libelleCourt: 'ICEP (Inspections Primaires)',
    libelleOfficiel: 'Inspection de l\'Enseignement Primaire',
    tutelleSuperieure: 'DDEN / DREN',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 10 à 18',
    missionAutomatisee: {
      description: 'Contrôle pédagogique et administratif direct des écoles primaires, validation annuelle du personnel (Art. 1.8), animation des journées pédagogiques (CAPED), organisation du CFEPD.',
      objectifsCles: [
        'Visiter chaque école au moins 2 fois par an',
        'Contrôler la régularité des registres d\'inscription et d\'appel',
        'Valider les fiches de déclaration du personnel des écoles'
      ],
      frequenceRapport: 'Mensuelle',
      indicateursClefs: ['Nombre de visites d\'inspection réalisées', 'Taux de conformité des déclarations de personnel (Art. 1.8)'],
      declencheurAlerteAuto: 'Non soumission de la déclaration annuelle par un directeur d\'école'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Procès-Verbal de Contrôle & Validation d\'École (ICEP)',
      champs: [
        { id: 'icepNom', label: 'Inspection Émettrice', type: 'text', placeholder: 'Ex: ICEP Niamey Nord', requis: true },
        { id: 'ecoleControlee', label: 'École Contrôlée', type: 'text', placeholder: 'Ex: École Primaire Château 1', requis: true },
        { id: 'objetControle', label: 'Objet du Contrôle', type: 'select', options: ['Validation Déclaration Personnel (Art 1.8)', 'Inspection Pédagogique d\'Enseignant', 'Vérification Registres d\'Appel & Assiduité', 'Contrôle Gestion Financière CGDES'], requis: true },
        { id: 'avisInspecteur', label: 'Avis & Décision de l\'Inspecteur', type: 'select', options: ['Validation sans réserve', 'Validation sous condition de régularisation', 'Dossier rejeté pour irrégularités'], requis: true },
        { id: 'recommandations', label: 'Directives Pédagogiques Données au Directeur', type: 'textarea', placeholder: 'Mesures d\'amélioration prescrites...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Inspectrice de l\'Enseignement Primaire', titulaire: 'Mme Mariama Moussa', matricule: 'ICEP-NIA-N-001', statut: 'POURVU', baseLegale: 'Art. 10 Arr. 0117' },
      { titre: 'Conseiller Pédagogique Chef de Secteur 1', titulaire: 'M. Mounkaila I.', statut: 'POURVU', baseLegale: 'Art. 18 Arr. 0117' },
      { titre: 'Conseiller Pédagogique Chef de Secteur 2', titulaire: 'Mme Hadiza B.', statut: 'POURVU', baseLegale: 'Art. 18 Arr. 0117' }
    ],
    actionsDisponibles: ['Valider Déclaration Staff (Art 1.8)', 'Rédiger Bulletin d\'Inspection', 'Convoquer CAPED', 'Approuver Transfert Élève']
  },
  {
    niveau: 14,
    code: 'NIV-14-IESG',
    libelleCourt: 'IESG (Inspections Secondaire Général)',
    libelleOfficiel: 'Inspection de l\'Enseignement Secondaire Général',
    tutelleSuperieure: 'DDEN / DREN',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 19',
    missionAutomatisee: {
      description: 'Supervision technique et administrative des Collèges d\'Enseignement Général (CEG) et Lycées de proximité, évaluation des directeurs de CEG et suivi des programmes de tronc commun.',
      objectifsCles: [
        'Évaluer le fonctionnement des CEG ruraux et urbains',
        'Contrôler le respect des programmes nationaux du BEPC',
        'Faciliter les mutations de proximité des enseignants contractuels'
      ],
      frequenceRapport: 'Trimestrielle',
      indicateursClefs: ['Taux d\'achèvement du programme de 3ème', 'Taux de réussite au BEPC par établissement'],
      declencheurAlerteAuto: 'Retard important dans le programme scolaire dans une discipline clé'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Fiche d\'Évaluation Pédagogique d\'Établissement Secondaire (IESG)',
      champs: [
        { id: 'nomCeg', label: 'Collège / Lycée Inspecté', type: 'text', placeholder: 'Ex: CEG Gamkalley Niamey', requis: true },
        { id: 'effectifTotal', label: 'Effectif Total Élèves', type: 'number', placeholder: '620', requis: true },
        { id: 'disciplineEnDeficit', label: 'Discipline avec Déficit Enseignant', type: 'select', options: ['Aucun déficit', 'Mathématiques', 'Sciences Physiques', 'Anglais', 'Histoire-Géo'], requis: true },
        { id: 'avisInspecteurSecondaire', label: 'Appréciation du Conseil d\'Enseignement', type: 'textarea', placeholder: 'Qualité du cahier de textes, assiduité...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Inspecteur Secondaire Responsable de Zone', titulaire: 'M. Boureima Soumana', statut: 'POURVU', baseLegale: 'Art. 19 Arr. 0117' }
    ],
    actionsDisponibles: ['Inspecter CEG', 'Contrôler Cahiers de Textes', 'Valider Tableaux d\'Honneur', 'Organiser Examen Blanc BEPC']
  },
  {
    niveau: 15,
    code: 'NIV-15-IA-ENF',
    libelleCourt: 'IA/ENF (Inspections Alphabétisation)',
    libelleOfficiel: 'Inspection de l\'Alphabétisation et de l\'Éducation Non Formelle',
    tutelleSuperieure: 'DREN / DGAENF',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN & Arrêté 0116/MEN Art. 54',
    missionAutomatisee: {
      description: 'Supervision des Centres d\'Alphabétisation et de Formation (CAF), des Centres d\'Éducation Non Formelle (CENF) et des centres de formation aux métiers (CFM) pour adolescents déscolarisés.',
      objectifsCles: [
        'Alphabétiser les jeunes et adultes en langues nationales (Haoussa, Zarma, Tamajaq, Kanuri, Fulfulde, etc.)',
        'Intégrer les passerelles vers le système formel',
        'Contrôler l\'assiduité des apprenants ruraux'
      ],
      frequenceRapport: 'Trimestrielle',
      indicateursClefs: ['Nombre d\'apprenants certifiés en alphabétisation fonctionnelle', 'Taux de réinsertion des déscolarisés'],
      declencheurAlerteAuto: 'Fermeture saisonnière non autorisée d\'un centre CAF'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Bilan de Session d\'Alphabétisation & Éducation Non Formelle',
      champs: [
        { id: 'centreNom', label: 'Nom du Centre CAF / CENF', type: 'text', placeholder: 'Ex: Centre CAF Dan Tchandalo', requis: true },
        { id: 'langueNationale', label: 'Langue Nationale Enseignée', type: 'select', options: ['Haoussa', 'Zarma-Sonraï', 'Tamajaq', 'Kanuri', 'Fulfulde', 'Tubu', 'Arabe'], requis: true },
        { id: 'effectifFemmes', label: 'Nombre d\'Apprenantes Femmes', type: 'number', placeholder: '35', requis: true },
        { id: 'effectifHommes', label: 'Nombre d\'Apprenants Hommes', type: 'number', placeholder: '15', requis: true },
        { id: 'competencesAcquises', label: 'Niveau d\'Acquisition & Débouchés', type: 'textarea', placeholder: 'Lecture, écriture, calcul commercial...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Inspecteur IA/ENF', titulaire: 'M. Adamou Ousmane', statut: 'POURVU', baseLegale: 'Art. 54 Arr. 0116' }
    ],
    actionsDisponibles: ['Certifier Apprenants CAF', 'Distribuer Manuels Langues Nationales', 'Ouvrir Centre Passerelle', 'Rapport Non Formel']
  },
  {
    niveau: 16,
    code: 'NIV-16-IEFA',
    libelleCourt: 'IEFA (Inspections Franco-Arabe)',
    libelleOfficiel: 'Inspection de l\'Enseignement Franco-Arabe',
    tutelleSuperieure: 'DREN / DEFA',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN & Arrêté 0116 Art. 70',
    missionAutomatisee: {
      description: 'Supervision pédagogique et administrative des medersas, collèges et lycées franco-arabes. Contrôle de l\'équilibre bilingue français/arabe et respect des programmes nationaux.',
      objectifsCles: [
        'Veiller à la parité horaire entre disciplines francophones et arabophones',
        'Harmoniser les examens certificatifs bilingues',
        'Former les maîtres coraniques intégrés'
      ],
      frequenceRapport: 'Trimestrielle',
      indicateursClefs: ['Effectif scolarisé en medersa formelle', 'Taux de réussite aux examens franco-arabes'],
      declencheurAlerteAuto: 'Non-respect des programmes officiels en français dans un établissement'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Rapport d\'Évaluation Pédagogique Franco-Arabe (IEFA)',
      champs: [
        { id: 'etabNom', label: 'Établissement Medersa / Lycée FA', type: 'text', placeholder: 'Ex: Medersa Centrale de Zinder', requis: true },
        { id: 'cycle', label: 'Cycle d\'Enseignement', type: 'select', options: ['Primaire Franco-Arabe', 'Secondaire 1er Cycle FA', 'Lycée Franco-Arabe'], requis: true },
        { id: 'respectParite', label: 'Respect de la Répartition Bilingue', type: 'select', options: ['Parfaitement Conforme (50/50)', 'Déficit Langue Française', 'Déficit Langue Arabe'], requis: true },
        { id: 'observationsDidactiques', label: 'Observations Pédagogiques & Directives', type: 'textarea', placeholder: 'Évaluation des compétences de communication...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Inspecteur IEFA', titulaire: 'Dr. Cheikh Mansour', statut: 'POURVU', baseLegale: 'Art. 70 Arr. 0116' }
    ],
    actionsDisponibles: ['Inspecter Medersa', 'Valider Épreuves Franco-Arabes', 'Certifier Diplôme d\'Études Arabes', 'Bilan Annuel']
  },
  {
    niveau: 17,
    code: 'NIV-17-SECTEURS',
    libelleCourt: 'Secteurs Pédagogiques (CAPED)',
    libelleOfficiel: 'Secteurs Pédagogiques & Cellules d\'Animation Pédagogique (CAPED)',
    tutelleSuperieure: 'ICEP',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 18',
    missionAutomatisee: {
      description: 'Animation pédagogique de proximité regroupant 5 à 10 écoles primaires. Organisation des journées CAPED, formation continue des maîtres aux pratiques d\'enseignement de la lecture et du calcul.',
      objectifsCles: [
        'Animer au moins 4 journées CAPED par an par secteur',
        'Accompagner les maîtres débutants et contractuels',
        'Diffuser les fiches pédagogiques standardisées du MEN'
      ],
      frequenceRapport: 'Mensuelle',
      indicateursClefs: ['Taux de participation des enseignants aux CAPED', 'Nombre de leçons modèles animées'],
      declencheurAlerteAuto: 'Non tenue d\'une session CAPED obligatoire'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Procès-Verbal de Session Pédagogique de Secteur (CAPED)',
      champs: [
        { id: 'secteurNumero', label: 'Numéro / Nom du Secteur', type: 'text', placeholder: 'Ex: Secteur Pédagogique N° 2 Niamey Nord', requis: true },
        { id: 'themeSession', label: 'Thème Pédagogique Débattu', type: 'select', options: ['Didactique de la Lecture au CP/CE1', 'Enseignement de la Numération et Calcul', 'Gestion des Grandes Classes (> 60 élèves)', 'Intégration des Enfants Handicapés'], requis: true },
        { id: 'maitresPresents', label: 'Nombre d\'Enseignants Présents', type: 'number', placeholder: '42', requis: true },
        { id: 'syntheseRecommandations', label: 'Synthèse des Travaux & Résolutions', type: 'textarea', placeholder: 'Difficultés identifiées, résolutions prises...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Conseiller Pédagogique Responsable de Secteur', titulaire: 'M. Mounkaila I.', statut: 'POURVU', baseLegale: 'Art. 18 Arr. 0117' }
    ],
    actionsDisponibles: ['Enregistrer PV de CAPED', 'Diffuser Fiche Pratique', 'Suivre Maître Stagiaire', 'Organiser Leçon Modèle']
  },
  {
    niveau: 18,
    code: 'NIV-18-ETABLISSEMENTS',
    libelleCourt: 'Établissements & Directeurs d\'École',
    libelleOfficiel: 'Écoles Primaires, Collèges (CEG) et Lycées du Niger',
    tutelleSuperieure: 'ICEP (Primaire) / IESG (Secondaire)',
    baseLegaleFondatrice: 'Arrêté N° 0117/MEN Art. 21 à 25 & Titre I CCT V5.0',
    missionAutomatisee: {
      description: 'Direction administrative et pédagogique quotidienne de l\'établissement. Obligation légale de déclaration annuelle exhaustive du personnel (Art. 1.8), certification de la liste des élèves (Art. 1.9), tenue du registre d\'appel et gestion de la cantine.',
      objectifsCles: [
        'Déclarer l\'intégralité du personnel avant le 30 octobre',
        'Certifier les effectifs réels des élèves sans doublons',
        'Garantir la sécurité physique et sanitaire des élèves'
      ],
      frequenceRapport: 'Journalière (Appel) & Annuelle (Staff Art 1.8)',
      indicateursClefs: ['Taux d\'assiduité des élèves', 'Conformité de la déclaration de personnel', 'Disponibilité des kits d\'urgence'],
      declencheurAlerteAuto: 'Absence non justifiée d\'un enseignant > 48h ou rupture cantine'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Déclaration & Rapport Quotidien du Directeur d\'Établissement',
      champs: [
        { id: 'nomEtab', label: 'Nom de l\'Établissement', type: 'text', placeholder: 'Ex: École Primaire Château 1', requis: true },
        { id: 'typeRapport', label: 'Type d\'Enregistrement', type: 'select', options: ['Déclaration Personnel Annuel (Art 1.8)', 'Validation Appel Journalier Consolidé', 'Signalement Dégradation Infrastructure', 'Incident de Santé / Évacuation Urgence'], requis: true },
        { id: 'effectifTotalPresents', label: 'Total Élèves Présents ce Jour', type: 'number', placeholder: '482', requis: true },
        { id: 'observationsDirecteur', label: 'Observations du Directeur', type: 'textarea', placeholder: 'État des classes, assiduité, besoins immédiats...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Directeur d\'École Primaire', titulaire: 'M. Boubacar Seyni', matricule: 'DIR-EP-CH1-001', statut: 'POURVU', baseLegale: 'Art. 21 Arr. 0117' },
      { titre: 'Directeur Adjoint & Maître CM2', titulaire: 'M. Harouna Souley', statut: 'POURVU', baseLegale: 'Art. 21 Arr. 0117' },
      { titre: 'Responsable Cantine Scolaire', titulaire: 'Mme Aïchatou B.', statut: 'POURVU', baseLegale: 'Art. 4.7 CCT' }
    ],
    actionsDisponibles: ['Soumettre Déclaration Staff Art 1.8', 'Valider Appel Journalier', 'Délivrer Certificat Scolarité', 'Commander Vivres Cantine']
  },
  {
    niveau: 19,
    code: 'NIV-19-ORGANES-COLLEGIAUX',
    libelleCourt: 'Organes Collégiaux (Conseil des Maîtres, CGDES)',
    libelleOfficiel: 'Comités de Gestion Décentralisée des Établissements Scolaires (CGDES/COGES) & Conseils des Maîtres',
    tutelleSuperieure: 'Établissement / ICEP',
    baseLegaleFondatrice: 'Décret N° 2016-075/PRN & Arrêté portant CGDES',
    missionAutomatisee: {
      description: 'Gouvernance participative locale réunissant communauté, enseignants et parents d\'élèves. Gestion transparente des subventions de l\'État et des cotisations, validation du plan de développement de l\'école (PDE).',
      objectifsCles: [
        'Élaborer et exécuter le Projet d\'École (PDE)',
        'Assurer la reddition des comptes financiers annuels',
        'Mobiliser les artisans locaux pour l\'entretien des classes'
      ],
      frequenceRapport: 'Trimestrielle',
      indicateursClefs: ['Taux d\'exécution du PDE', 'Régularité des bilans financiers affichés publiquement'],
      declencheurAlerteAuto: 'Absence de reddition de comptes à la fin de l\'année scolaire'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Procès-Verbal de Reddition de Comptes du CGDES / COGES',
      champs: [
        { id: 'nomEcoleCgdes', label: 'École Concernée', type: 'text', placeholder: 'Ex: EP Château 1', requis: true },
        { id: 'montantRecettes', label: 'Total Recettes / Subventions (FCFA)', type: 'number', placeholder: '1500000', requis: true },
        { id: 'montantDepenses', label: 'Total Dépenses Justifiées (FCFA)', type: 'number', placeholder: '1350000', requis: true },
        { id: 'natureDepenses', label: 'Principaux Postes de Dépense', type: 'select', options: ['Réfection Toitures & Latrines', 'Achat Craies & Petit Matériel', 'Appui Vivres Cantine', 'Gardiennage & Clôture'], requis: true },
        { id: 'approbationAssemblee', label: 'Résolution de l\'Assemblée Générale', type: 'textarea', placeholder: 'Comptes approuvés à l\'unanimité des parents...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Président du CGDES (Élu Communautaire)', titulaire: 'Elhadj Amadou Nouhou', statut: 'POURVU', baseLegale: 'Décret 2016-075' },
      { titre: 'Trésorier Général CGDES', titulaire: 'Mme Habsatou Ousmane', statut: 'POURVU', baseLegale: 'Décret 2016-075' },
      { titre: 'Secrétaire Général (Directeur d\'école)', titulaire: 'M. Boubacar Seyni', statut: 'POURVU', baseLegale: 'Décret 2016-075' }
    ],
    actionsDisponibles: ['Soumettre Reddition CGDES', 'Voter Projet d\'École', 'Engager Travaux Réfection', 'Afficher Compte-Rendu Public']
  },
  {
    niveau: 20,
    code: 'NIV-20-COMMUNAUTAIRES',
    libelleCourt: 'Acteurs Communautaires (APE, AME, Maires)',
    libelleOfficiel: 'Associations de Parents d\'Élèves (APE), Associations des Mères Éducatrices (AME) & Collectivités Territoriales (Maires)',
    tutelleSuperieure: 'Municipalité / Ministère de l\'Éducation',
    baseLegaleFondatrice: 'Code Général des Collectivités Territoriales du Niger & Décret 2016-075',
    missionAutomatisee: {
      description: 'Appui citoyen à la fréquentation scolaire, lutte contre l\'abandon des filles (AME), prise en charge des salaires des enseignants contractuels communaux par les mairies.',
      objectifsCles: [
        'Sensibiliser les familles pour l\'inscription précoce à 6 ans',
        'Octroyer les bourses communales et trousseaux scolaires',
        'Assurer le paiement ponctuel des pécules communaux'
      ],
      frequenceRapport: 'Semestrielle',
      indicateursClefs: ['Taux d\'inscription des filles en CI/CP', 'Taux de régularité de paie des contractuels communaux'],
      declencheurAlerteAuto: 'Retard de paiement des pécules contractuels communaux > 30 jours'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Convention & Suivi Communal de l\'Éducation (Mairie / APE)',
      champs: [
        { id: 'communeNom', label: 'Commune / Municipalité', type: 'text', placeholder: 'Ex: Commune Urbaine de Niamey 1', requis: true },
        { id: 'acteurDeclarant', label: 'Structure Déclarante', type: 'select', options: ['Mairie (Service Éducation)', 'Association des Parents d\'Élèves (APE)', 'Association des Mères Éducatrices (AME)', 'Chef Coutumier / Religieux'], requis: true },
        { id: 'actionConduite', label: 'Action Réalisée pour les Écoles', type: 'select', options: ['Dotation en Fournitures & Manuels', 'Paiement Pécules Contractuels Communaux', 'Campagne de Sensibilisation Filles', 'Construction Salle de Classe Définitive'], requis: true },
        { id: 'detailsAppui', label: 'Détails de l\'Appui Financier / Matériel', type: 'textarea', placeholder: 'Montants alloués, nombre d\'écoles bénéficiaires...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Maire de la Commune (Responsable Éducation Locale)', titulaire: 'Hon. Salifou Garba', statut: 'POURVU', baseLegale: 'Code des Collectivités' },
      { titre: 'Présidente de l\'AME', titulaire: 'Mme Ramatoulaye Dan Bouzou', statut: 'POURVU', baseLegale: 'Décret 2016-075' }
    ],
    actionsDisponibles: ['Valider Subvention Communale', 'Déclarer Recrutement Communal', 'Lancer Campagne Maintien Filles', 'Bilan Partenariat']
  },
  {
    niveau: 21,
    code: 'NIV-21-APPUI-SERVICES',
    libelleCourt: 'Personnel d\'Appui & Services Généraux',
    libelleOfficiel: 'Personnel d\'Appui, Surveillants, Gardiens, Chauffeurs et Cuisinières des Écoles',
    tutelleSuperieure: 'Direction d\'Établissement / DREN',
    baseLegaleFondatrice: 'Décret statut général de la fonction publique & CCT Titre IV',
    missionAutomatisee: {
      description: 'Maintien de l\'ordre, sécurité matérielle des locaux scolaires, préparation hygiénique des repas de cantines et intendance logistique des établissements de l\'État.',
      objectifsCles: [
        'Veiller au respect du règlement intérieur et à la sécurité',
        'Préparer les repas de cantine dans le respect des règles nutritionnelles',
        'Assurer la maintenance de base des installations hydrauliques et solaires'
      ],
      frequenceRapport: 'Journalière',
      indicateursClefs: ['Indice de salubrité de l\'enceinte scolaire', 'Taux de présence aux postes de surveillance'],
      declencheurAlerteAuto: 'Défaillance du point d\'eau ou incident de sécurité nocturne'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Cahier d\'Intendance, Sécurité & Logistique d\'Établissement',
      champs: [
        { id: 'etablissement', label: 'Établissement', type: 'text', placeholder: 'Ex: École Primaire Château 1', requis: true },
        { id: 'posteDeclarant', label: 'Poste d\'Appui', type: 'select', options: ['Gardien de Nuit / Sécurité', 'Surveillant Général / Adjoint', 'Responsable Cuisine Cantine', 'Agent d\'Entretien Hydraulique'], requis: true },
        { id: 'etatInstallations', label: 'État du Point d\'Eau & Latrines', type: 'select', options: ['Parfaitement Fonctionnels', 'Fuite / Panne Mineure', 'Arrêt Total Eau Potable', 'Latrines Saturées / À Vidanger'], requis: true },
        { id: 'evenementsNotable', label: 'Événements Notables du Jour / Nuit', type: 'textarea', placeholder: 'Ronde effectuée, aucune intrusion, matériel sous scellé...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Surveillant Général Adjoint', titulaire: 'M. Adamou Seydou', statut: 'POURVU', baseLegale: 'CCT Titre IV' },
      { titre: 'Gardien Titulaire', titulaire: 'M. Moussa Garba', statut: 'POURVU', baseLegale: 'CCT Titre IV' }
    ],
    actionsDisponibles: ['Enregistrer Fiche de Ronde', 'Signaler Incident Sécurité', 'Bilan Stock Vivres Cantine', 'Validation Maintenance']
  },
  {
    niveau: 22,
    code: 'NIV-22-GOUVERNANCE-SIGEA',
    libelleCourt: 'Structures de Gouvernance du SIGEA',
    libelleOfficiel: 'Comité de Pilotage Stratégique, Cellule d\'Administration Centrale DSI & Piste d\'Audit WORM',
    tutelleSuperieure: 'Secrétariat Général / Primature',
    baseLegaleFondatrice: 'Cahier des Charges Technique Intégral Version 5.0 (Titre IX & Annexe B)',
    missionAutomatisee: {
      description: 'Supervision régalienne de la plateforme SIGEA-MEN. Contrôle de l\'immuabilité des journaux WORM, audit cryptographique des actes d\'État, gestion des référentiels MDM (établissements, grades, classes) et conformité RGPD/protection des données personnelles.',
      objectifsCles: [
        'Garantir 99.9% de disponibilité du système d\'information',
        'Contrôler l\'inaltérabilité de la chaîne de signatures et des hash SHA-256',
        'Sanctionner immédiatement toute tentative d\'intrusion ou de falsification de note'
      ],
      frequenceRapport: 'En continu (Télémétrie 24/7)',
      indicateursClefs: ['Nombre de blocs audités WORM', 'Taux de concordance des matricules FUP/SIGEA', 'Latence moyenne des workflows'],
      declencheurAlerteAuto: 'Tentative d\'accès non autorisé ou modification hors circuit légal'
    },
    formulaireActiviteDef: {
      titreFormulaire: 'Audit Système, Scellement Cryptographique & Contrôle WORM',
      champs: [
        { id: 'typeAudit', label: 'Nature de l\'Opération Système', type: 'select', options: ['Scellement Périodique Registre WORM', 'Certification des Hashes d\'Actes Régaliens', 'Révocation / Attribution Habilitation Super-Admin', 'Purger Cache & Re-synchroniser MDM'], requis: true },
        { id: 'perimetreAudit', label: 'Périmètre Concerné', type: 'select', options: ['Base Nationale des Élèves (BNE)', 'Fichier Unique du Personnel (FUP)', 'Circuit des Actes & Nominations', 'Intégralité du Système SIGEA'], requis: true },
        { id: 'empreinteSha', label: 'Hash SHA-256 de Contrôle', type: 'text', placeholder: 'Calculé automatiquement à la validation...', requis: false },
        { id: 'rapportSecurite', label: 'Rapport d\'Intégrité & Déclaration de Conformité', type: 'textarea', placeholder: 'Tous les registres sont conformes à la règle de non-répudiation...', requis: true }
      ]
    },
    postesReglementaires: [
      { titre: 'Super Administrateur SIGEA / DSI', titulaire: 'M. Karimou Hamadou', matricule: 'ADM-SIGEA-001', statut: 'POURVU', baseLegale: 'CCT Titre IX' },
      { titre: 'Auditeur Sécurité & Cryptographie', titulaire: 'Dr. Ousmane Zada', matricule: 'SEC-SIGEA-002', statut: 'POURVU', baseLegale: 'CCT Titre IX' }
    ],
    actionsDisponibles: ['Déclencher Scellement WORM', 'Exporter Journal d\'Audit Complet', 'Forcer Synchronisation MDM', 'Révoquer Accès Suspect']
  }
];

MEN_ORGANIGRAMME_22_NIVEAUX.forEach(niv => {
  const existingIds = new Set(niv.formulaireActiviteDef.champs.map(c => c.id));
  const extraChamps = SOCLE_CANONIQUE_16_CHAMPS.filter(
    f => f.type !== 'checkbox' && !existingIds.has(f.id) && f.id !== 'indiceFiabiliteDonneePct'
  ).map(f => ({
    id: f.id,
    label: f.label,
    type: (f.type === 'checkbox' ? 'text' : f.type) as 'text' | 'textarea' | 'select' | 'number' | 'date',
    options: f.options,
    placeholder: f.placeholder,
    requis: f.requis,
    description: f.description
  }));

  niv.formulaireActiviteDef.champs = [
    ...niv.formulaireActiviteDef.champs.map(c => ({
      ...c,
      description: c.description || `Champ d'activité niveau ${niv.niveau} (${niv.code}) — ${niv.baseLegaleFondatrice}`
    })),
    ...extraChamps
  ];
  niv.formulaireActiviteDef.nombreChampsAjoutes = extraChamps.length;
  niv.formulaireActiviteDef.cleUniciteComposite = `${niv.code}|codeStructureUei|periode|referenceActe`;
  niv.formulaireActiviteDef.organesEtActeursInterconnectes = [
    niv.libelleCourt,
    niv.tutelleSuperieure,
    'CAMOS Primature',
    'PTF / FCSE & Acteurs Externes'
  ];
});
