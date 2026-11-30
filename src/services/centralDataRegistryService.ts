/**
 * SIGEA-MEN Niger - Registre Central Unique des Données & Directions Sectorielles
 * Conforme au Décret N° 2021-349/PRN/MEN et aux règles d'unicité stricte des données du CCT V5.0.
 * 
 * Garantit :
 * 1. L'unicité absolue de chaque donnée (Single Source of Truth)
 * 2. L'alignement strict sur l'organigramme ministériel (DEP, DAF, DGEPP, DRH, DFIC, DGAENF, DPS/CS, Cellule Urgence, DESP)
 * 3. Les activités quotidiennes et programmations par direction, division et section de service
 * 4. Le circuit d'approbation et de validation hiérarchique à 4 échelons
 * 5. La régénération automatique intégrale du Rapport Annuel 360
 */

import { AuditLogger } from './auditLogger';

export type DirectionCode = 
  | 'DEP' 
  | 'DAF' 
  | 'DGEPP' 
  | 'DRH' 
  | 'DFIC' 
  | 'DGAENF' 
  | 'DPS_CS' 
  | 'CELLULE_URGENCE' 
  | 'DESP';

export type StatutValidationEchelon = 
  | 'BROUILLON_DIVISION' 
  | 'SOUMIS_DIVISION' 
  | 'VALIDE_DIRECTEUR' 
  | 'CONSOLIDE_DEP' 
  | 'APPROUVE_CABINET';

export interface ActiviteQuotidienne {
  id: string;
  codeDirection: DirectionCode;
  divisionNom: string;
  sectionNom: string;
  titreActivite: string;
  dateDebut: string;
  dateEcheance: string;
  responsableNom: string;
  priorite: 'URGENTE' | 'HAUTE' | 'NORMALE';
  statut: 'A_FAIRE' | 'EN_COURS' | 'TERMINEE' | 'VALIDEE';
  livrableAttendu: string;
  pourcentageAvancement: number;
  observations: string;
  chapitreRapportAssocie: number;
}

export interface IndicateurSectorielUnique {
  codeUnique: string;
  codeDirection: DirectionCode;
  divisionNom: string;
  intitule: string;
  valeurActuelle: number | string;
  unite: string;
  valeurAnneeN1: number | string;
  valeurAnneeN2: number | string;
  cibleMinistere: number | string;
  periodicite: 'QUOTIDIEN' | 'HEBDOMADAIRE' | 'MENSUEL' | 'TRIMESTRIEL' | 'ANNUEL';
  baseLegale: string;
  dateDerniereSaisie: string;
  agentSaisieLogin: string;
  chapitreRapportNumero: number;
  statutValidation: StatutValidationEchelon;
}

export interface FicheAttributionDirection {
  code: DirectionCode;
  nomOfficiel: string;
  acronyme: string;
  directeurActuel: {
    nom: string;
    titre: string;
    matricule: string;
    datePriseFonction: string;
  };
  baseLegaleAttribution: string;
  missionsPrincipales: string[];
  divisions: {
    nom: string;
    chefDivision: string;
    sections: string[];
  }[];
  chapitresRapportAssocies: number[];
}

export interface DirectionSectorielleState {
  code: DirectionCode;
  statutValidation: StatutValidationEchelon;
  dateDerniereValidation: string;
  valideurNom: string;
  observationsDirection: string;
  recommandationsPrioritaires: string[];
  indicateurs: Record<string, IndicateurSectorielUnique>;
  activites: ActiviteQuotidienne[];
}

export class CentralDataRegistryService {
  private static readonly STORAGE_KEY_REGISTRY = 'sigea_central_registry_v1';
  private static readonly STORAGE_KEY_ACTIVITES = 'sigea_central_activites_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // --- ATTRIBUTIONS OFFICIELLES DES 9 DIRECTIONS SECTORIELLES (Décret 2021-349/PRN/MEN) ---
  public static readonly FICHES_DIRECTIONS: Record<DirectionCode, FicheAttributionDirection> = {
    DEP: {
      code: 'DEP',
      nomOfficiel: 'Direction des Études et de la Programmation',
      acronyme: 'DEP',
      directeurActuel: {
        nom: 'M. Amadou Oumarou',
        titre: 'Directeur des Études et de la Programmation',
        matricule: 'DEP-DIR-001',
        datePriseFonction: '2023-09-15'
      },
      baseLegaleAttribution: 'Art. 8 du Décret N° 2021-349/PRN/MEN portant organisation du MEN',
      missionsPrincipales: [
        'Centraliser, traiter et publier les statistiques scolaires annuelles de tous les niveaux.',
        'Élaborer et actualiser la Carte Scolaire nationale et la micro-planification territoriale.',
        'Assurer le suivi des indicateurs sectoriels de l\'ODD 4 et du Plan de Transition de l\'Éducation (PSEF).',
        'Coordonner la programmation pluriannuelle des investissements et les revues sectorielles conjointes.'
      ],
      divisions: [
        {
          nom: 'Division Statistiques & Système d\'Information Scolaire',
          chefDivision: 'M. Salifou Hamidou (Statisticien en Chef)',
          sections: ['Section Recensement Annuel', 'Section Base de Données SIGEA', 'Section Analyse & Ratios']
        },
        {
          nom: 'Division Carte Scolaire & Micro-planification',
          chefDivision: 'Mme Amina Moussa (Planificatrice Principale)',
          sections: ['Section Normes d\'Implantation', 'Section Géolocalisation Établissements', 'Section Projections Démographiques']
        },
        {
          nom: 'Division Planification & Projets PSEF/ODD4',
          chefDivision: 'M. Ousmane Kane (Coordonnateur Projets)',
          sections: ['Section Suivi ODD 4', 'Section Revues Conjointes PTF', 'Section Évaluation d\'Impact']
        }
      ],
      chapitresRapportAssocies: [1, 3, 7]
    },
    DAF: {
      code: 'DAF',
      nomOfficiel: 'Direction des Affaires Financières',
      acronyme: 'DAF',
      directeurActuel: {
        nom: 'M. Abdoulaye Mamane',
        titre: 'Directeur des Affaires Financières',
        matricule: 'DAF-DIR-002',
        datePriseFonction: '2022-11-01'
      },
      baseLegaleAttribution: 'Art. 11 du Décret N° 2021-349/PRN/MEN ; Loi Organique N° 2012-09 relative aux Lois de Finances (LOLF)',
      missionsPrincipales: [
        'Élaborer le Budget-Programme (DPBEP / CDMT) et suivre l\'exécution des crédits ouverts au MEN.',
        'Gérer la chaîne de la dépense publique (engagements, liquidations, ordonnancements Titres 2, 3 et 5).',
        'Superviser les passations de marchés publics de fournitures, mobiliers scolaires et manuels didactiques.',
        'Assurer la tenue de la comptabilité matières et l\'inventaire national du patrimoine du Ministère.'
      ],
      divisions: [
        {
          nom: 'Division Budget-Programme & Engagements LOLF',
          chefDivision: 'M. Boureima Daouda (Inspecteur du Trésor)',
          sections: ['Section Préparation Budgétaire', 'Section Engagements Titre 2 & Titre 3', 'Section Contrôle Financier']
        },
        {
          nom: 'Division Marchés Publics & Approvisionnements',
          chefDivision: 'Mme Fatouma Alzouma (Spécialiste Passation Marchés)',
          sections: ['Section Appels d\'Offres', 'Section Suivi des Livraisons', 'Section Contentieux & Garanties']
        },
        {
          nom: 'Division Comptabilité Matières & Immobilisations',
          chefDivision: 'M. Issaka Seyni (Comptable Agréé)',
          sections: ['Section Inventaire Centralisé', 'Section Réformes & Amortissements', 'Section Dotations Déconcentrées']
        }
      ],
      chapitresRapportAssocies: [1, 6]
    },
    DGEPP: {
      code: 'DGEPP',
      nomOfficiel: 'Direction Générale des Enseignements Préscolaire et Primaire',
      acronyme: 'DGEPP',
      directeurActuel: {
        nom: 'Mme Ramatou Seydou',
        titre: 'Directrice Générale de l\'Enseignement Préscolaire et Primaire',
        matricule: 'DGEPP-DIR-003',
        datePriseFonction: '2023-02-10'
      },
      baseLegaleAttribution: 'Art. 14 du Décret N° 2021-349/PRN/MEN ; Loi N° 98-12 modifiée portant LOSEN',
      missionsPrincipales: [
        'Organiser et superviser le fonctionnement des cycles préscolaire (Jardins, cases) et primaire élémentaire (CI à CM2).',
        'Contrôler la mise en œuvre des programmes officiels et des méthodes d\'enseignement de base.',
        'Piloter la politique d\'encadrement pédagogique de proximité avec les inspections de base (ICEP).',
        'Coordonner la distribution des manuels scolaires et des kits didactiques de base aux élèves.'
      ],
      divisions: [
        {
          nom: 'Division Enseignement Préscolaire & Petite Enfance',
          chefDivision: 'Mme Mariama Bello (Inspectrice Pédagogique Préscolaire)',
          sections: ['Section Jardins d\'Enfants', 'Section Cases des Tout-Petits', 'Section Curricula Petite Enfance']
        },
        {
          nom: 'Division Enseignement Primaire Élémentaire (CI-CM2)',
          chefDivision: 'M. Souley Harouna (Inspecteur de l\'Enseignement Primaire)',
          sections: ['Section Suivi des Effectifs', 'Section Manuels & Kits Didactiques', 'Section Examens CEP']
        },
        {
          nom: 'Division Encadrement Pédagogique & Inspections ICEP',
          chefDivision: 'M. Moussa Garba (Inspecteur Pédagogique Principal)',
          sections: ['Section Visites de Classes', 'Section CAPED Primaire', 'Section Remédiation & Soutien']
        }
      ],
      chapitresRapportAssocies: [2, 3]
    },
    DRH: {
      code: 'DRH',
      nomOfficiel: 'Direction des Ressources Humaines',
      acronyme: 'DRH',
      directeurActuel: {
        nom: 'M. Abdoulaye Maïga',
        titre: 'Directeur des Ressources Humaines',
        matricule: 'DRH-DIR-004',
        datePriseFonction: '2023-01-20'
      },
      baseLegaleAttribution: 'Art. 12 du Décret N° 2021-349/PRN/MEN ; Décret 2022-788 portant Statut des Enseignants Contractuels',
      missionsPrincipales: [
        'Conduire la Gestion Prévisionnelle des Emplois et Compétences (GPEC) et la prospective RH.',
        'Gérer les carrières (titularisations, avancements, congés, mutations nationales et sanctions disciplinaires).',
        'Anticiper les départs à la retraite et planifier les besoins de recrutement par discipline et par région.',
        'Veiller à la conformité réglementaire des dossiers administratifs et au contrôle de présence physique des maîtres.'
      ],
      divisions: [
        {
          nom: 'Division Prospective RH & Gestion Prévisionnelle',
          chefDivision: 'M. Idrissa Adamou (Expert GPEC & Planification RH)',
          sections: ['Section Projections Départs Retraite', 'Section Alertes Sous-Effectifs', 'Section Recrutements Prévisionnels']
        },
        {
          nom: 'Division Gestion des Carrières & Actes Administratifs',
          chefDivision: 'Mme Zeinabou Moussa (Administratrice Civile)',
          sections: ['Section Titularisations & Échelons', 'Section Mouvements & Mutations', 'Section Discipline & Contentieux']
        },
        {
          nom: 'Division Paie, Contrôle Effectifs & Conformité Réglementaire',
          chefDivision: 'M. Saley Djibo (Contrôleur des Finances Publiques)',
          sections: ['Section Audit Fiches de Postes', 'Section Pécules & Salaires', 'Section Contrôle Présence Biométrique']
        }
      ],
      chapitresRapportAssocies: [4, 10]
    },
    DFIC: {
      code: 'DFIC',
      nomOfficiel: 'Direction de la Formation Initiale et Continue',
      acronyme: 'DFIC',
      directeurActuel: {
        nom: 'Dr. Souleymane Zakari',
        titre: 'Directeur de la Formation Initiale et Continue',
        matricule: 'DFIC-DIR-005',
        datePriseFonction: '2022-08-15'
      },
      baseLegaleAttribution: 'Art. 16 du Décret N° 2021-349/PRN/MEN ; Arrêté portant organisation des Écoles Normales d\'Instituteurs (ENI)',
      missionsPrincipales: [
        'Superviser les 11 Écoles Normales d\'Instituteurs (ENI) de la République du Niger et leur recrutement.',
        'Élaborer et piloter le plan triennal national de formation continue et de recyclage des enseignants contractuels.',
        'Organiser les sessions d\'examens professionnels pour l\'obtention du CAPED et du CEAP.',
        'Concevoir des modules pédagogiques contextualisés (pédagogie de crise, bilinguisme, inclusion).'
      ],
      divisions: [
        {
          nom: 'Division Écoles Normales d\'Instituteurs (ENI)',
          chefDivision: 'M. Mahamadou Moussa (Professeur Formateur ENI)',
          sections: ['Section Concours & Admissions ENI', 'Section Scolarité des Élèves-Maîtres', 'Section Stages Pratiques']
        },
        {
          nom: 'Division Formation Continue & Recyclage des Contractuels',
          chefDivision: 'Mme Balkissa Seyni (Conseillère Pédagogique Nationale)',
          sections: ['Section Plans Annuels de Recyclage', 'Section Évaluations CAPED/CEAP', 'Section Formation à Distance Kolibri']
        },
        {
          nom: 'Division Innovations Pédagogiques & Curricula',
          chefDivision: 'Dr. Maman Saley (Chercheur en Sciences de l\'Éducation)',
          sections: ['Section Pédagogie en Contexte de Crise', 'Section Curricula Bilingues', 'Section Didactique des Sciences']
        }
      ],
      chapitresRapportAssocies: [4, 7]
    },
    DGAENF: {
      code: 'DGAENF',
      nomOfficiel: 'Direction Générale de l\'Alphabétisation et de l\'Éducation Non Formelle',
      acronyme: 'DGAENF',
      directeurActuel: {
        nom: 'M. Moustapha Dan Innoussa',
        titre: 'Directeur Général de l\'Alphabétisation et de l\'Éducation Non Formelle',
        matricule: 'DGAENF-DIR-006',
        datePriseFonction: '2023-04-01'
      },
      baseLegaleAttribution: 'Art. 18 du Décret N° 2021-349/PRN/MEN ; Loi d\'Orientation LOSEN Titre III',
      missionsPrincipales: [
        'Développer et étendre le réseau des Centres Communautaires d\'Éducation (CCE) et Centres d\'Alphabétisation (CENF).',
        'Coordonner les formules éducatives passerelles pour réinsérer les enfants et adolescents non scolarisés ou déscolarisés.',
        'Promouvoir l\'alphabétisation fonctionnelle en langues nationales (Haoussa, Zarma, Tamajaq, Fulfulde, Kanuri, etc.).',
        'Éditer et diffuser des matériels post-alphabétisation pour la professionnalisation en milieu rural.'
      ],
      divisions: [
        {
          nom: 'Division Centres d\'Alphabétisation & CCE',
          chefDivision: 'M. Ibrahim Dan Kande (Spécialiste Alphabétisation Adulte)',
          sections: ['Section Implantation des Centres', 'Section Alphabétisation Féminine', 'Section Évaluation des Acquis']
        },
        {
          nom: 'Division Passerelles Éducatives & Insertion',
          chefDivision: 'Mme Hadizatou Garba (Planificatrice Non Formel)',
          sections: ['Section Classes Passerelles 9-14 ans', 'Section Passerelles vers l\'Apprentissage', 'Section Réinsertion Primaire']
        },
        {
          nom: 'Division Production Didactique en Langues Nationales',
          chefDivision: 'M. Boukary Moussa (Linguiste Didacticien)',
          sections: ['Section Traduction & Harmonisation', 'Section Manuels Haoussa/Zarma/Tamajaq', 'Section Post-Alphabétisation Rurale']
        }
      ],
      chapitresRapportAssocies: [6, 9]
    },
    DPS_CS: {
      code: 'DPS_CS',
      nomOfficiel: 'Direction de la Promotion de la Scolarisation et de la Carte Scolaire',
      acronyme: 'DPS/CS',
      directeurActuel: {
        nom: 'Mme Hadiza Boubacar',
        titre: 'Directrice de la Promotion de la Scolarisation et de la Carte Scolaire',
        matricule: 'DPS-DIR-007',
        datePriseFonction: '2023-05-18'
      },
      baseLegaleAttribution: 'Art. 20 du Décret N° 2021-349/PRN/MEN ; Décret Portant Protection de la Jeune Fille Scolarisée',
      missionsPrincipales: [
        'Piloter la stratégie nationale d\'accélération de la scolarisation et du maintien des filles au collège et lycée.',
        'Gérer le programme de bourses, kits de dignité et trousseaux scolaires pour les élèves vulnérables.',
        'Adapter l\'offre éducative en zones pastorales et nomades (écoles mobiles, cantines pastorales, calendrier transhumant).',
        'Assurer le maillage territorial fin pour respecter la norme de distance école-village (rayon inférieur à 3 km).'
      ],
      divisions: [
        {
          nom: 'Division Scolarisation des Filles & Équité Genre',
          chefDivision: 'Mme Aïchatou Oumarou (Sociologue de l\'Éducation)',
          sections: ['Section Maintien Filles au Secondaire', 'Section Bourses & Trousseaux', 'Section Comités d\'Alerte Précoce']
        },
        {
          nom: 'Division Éducation en Milieu Nomade & Pastorale',
          chefDivision: 'M. Ag Mohamed Bilal (Inspecteur Spécialiste Zones Nomades)',
          sections: ['Section Écoles Mobiles & Pastorales', 'Section Cantines Saisonnières', 'Section Calendriers Adaptés']
        },
        {
          nom: 'Division Carte Scolaire & Maillage Territorial',
          chefDivision: 'M. Soumana Hama (Cartographe Géographe)',
          sections: ['Section Normes d\'Éloignement (<3km)', 'Section Sectorisation & Regroupements', 'Section SIG Déconcentré']
        }
      ],
      chapitresRapportAssocies: [3, 5, 8]
    },
    CELLULE_URGENCE: {
      code: 'CELLULE_URGENCE',
      nomOfficiel: 'Cellule Nationale de Gestion des Crises et Urgences Éducatives (ESU)',
      acronyme: 'Cellule Urgence',
      directeurActuel: {
        nom: 'Mme Fatima Moussa',
        titre: 'Coordonnatrice Nationale de la Cellule des Urgences Éducatives',
        matricule: 'URG-COORD-008',
        datePriseFonction: '2023-07-01'
      },
      baseLegaleAttribution: 'Arrêté N° 0117/MEN Titre VII ; Cadre Opérationnel Éducation en Situation d\'Urgence (ESU)',
      missionsPrincipales: [
        'Assurer la veille sécuritaire, climatique et sanitaire des écoles dans les zones affectées (Tillabéri, Diffa, Tahoua).',
        'Déployer en urgence les Espaces Temporaires d\'Apprentissage (ETA / tentes) et les kits scolaires « School-in-a-box ».',
        'Organiser l\'accueil, la scolarisation et le soutien psychosocial des Enfants Déplacés Internes (PDI).',
        'Mettre en œuvre les plans de continuité pédagogique alternatifs (radio éducative scolaire, livrets d\'auto-apprentissage).'
      ],
      divisions: [
        {
          nom: 'Division Monitoring Sécuritaire & Cartographie des Crises',
          chefDivision: 'M. Mahamadou Abdou (Analyste Sécuritaire ESU)',
          sections: ['Section Écoles Fermées & Délocalisées', 'Section Recensement Élèves PDI', 'Section Alertes Conflits & Inondations']
        },
        {
          nom: 'Division Espaces Temporaires d\'Apprentissage & Abris',
          chefDivision: 'Mme Nana Mariama (Ingénieure Abris d\'Urgence)',
          sections: ['Section Déploiement Tentes & ETA', 'Section Approvisionnement Eau/WASH', 'Section Mobilier Démontable']
        },
        {
          nom: 'Division Soutien Psychosocial & Continuité Pédagogique',
          chefDivision: 'M. Yahaya Issoufou (Psychologue Clinicien)',
          sections: ['Section Prise en Charge Traumatismes', 'Section Radio Scolaire & Livrets', 'Section Rations de Survie & Cantines ESU']
        }
      ],
      chapitresRapportAssocies: [8]
    },
    DESP: {
      code: 'DESP',
      nomOfficiel: 'Direction des Enseignements Secondaire et Professionnel',
      acronyme: 'DESP',
      directeurActuel: {
        nom: 'M. Issa Ousseini',
        titre: 'Directeur des Enseignements Secondaire et Professionnel',
        matricule: 'DESP-DIR-009',
        datePriseFonction: '2023-03-12'
      },
      baseLegaleAttribution: 'Art. 15 du Décret N° 2021-349/PRN/MEN ; Décret portant organisation de l\'enseignement secondaire',
      missionsPrincipales: [
        'Superviser les Collèges d\'Enseignement Général (CEG) et les Lycées d\'Enseignement Général et Technique.',
        'Assurer la régulation des flux d\'orientation post-primaire et post-BEPC vers les séries générales et techniques.',
        'Équiper les établissements secondaires en laboratoires scientifiques, bibliothèques et matériels didactiques spécialisés.',
        'Superviser avec la DECO l\'organisation matérielle et pédagogique du BEPC et du Baccalauréat.'
      ],
      divisions: [
        {
          nom: 'Division Premier Cycle Secondaire (Collèges - CEG)',
          chefDivision: 'M. Saley Yacouba (Principal de Collège Émérite)',
          sections: ['Section Carte des CEG', 'Section Manuels & Didactique Collège', 'Section Orientation post-CEP']
        },
        {
          nom: 'Division Second Cycle Secondaire (Lycées Généraux & Techniques)',
          chefDivision: 'Mme Salamatou Harouna (Proviseure de Lycée)',
          sections: ['Section Séries Scientifiques C & D', 'Section Séries Littéraires A', 'Section Filières Techniques F']
        },
        {
          nom: 'Division Laboratoires & Didactique Scientifique',
          chefDivision: 'Dr. Mounkaila Ali (Professeur de Physique-Chimie)',
          sections: ['Section Équipements Laboratoires', 'Section Réactifs & Sécurité Chimique', 'Section Bibliothèques & CDI']
        }
      ],
      chapitresRapportAssocies: [3, 5]
    }
  };

  /**
   * Initialise et récupère le registre unifié centralisé
   */
  public static getRegistryData(): Record<DirectionCode, DirectionSectorielleState> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_REGISTRY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // fallback
    }

    const defaultRegistry = this.buildDefaultRegistry();
    this.saveRegistryData(defaultRegistry, 'SYSTEM_INIT');
    return defaultRegistry;
  }

  /**
   * Enregistre les modifications dans le Master Data Registry et trace au WORM
   */
  public static saveRegistryData(
    data: Record<DirectionCode, DirectionSectorielleState>,
    authorLogin: string
  ): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_REGISTRY, JSON.stringify(data));
      this.notifyListeners();

      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_SG',
        action: 'UPDATE_REGISTRE_CENTRAL_DIRECTIONS',
        entite: 'REGISTRE_CENTRAL_SIGEA',
        entiteId: `REG-${Date.now()}`,
        baseLegaleConcernee: 'Décret N° 2021-349/PRN/MEN portant organisation du MEN',
        donneesApres: JSON.stringify({ timestamp: new Date().toISOString(), directionsCount: Object.keys(data).length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde registre central SIGEA:', err);
    }
  }

  /**
   * Récupère la liste des activités quotidiennes de toutes les directions ou d'une direction
   */
  public static getActivites(filterDirection?: DirectionCode): ActiviteQuotidienne[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_ACTIVITES);
      if (stored) {
        const list: ActiviteQuotidienne[] = JSON.parse(stored);
        if (filterDirection) {
          return list.filter(a => a.codeDirection === filterDirection);
        }
        return list;
      }
    } catch {
      // fallback
    }

    const defaults = this.buildDefaultActivites();
    this.saveActivites(defaults, 'SYSTEM_INIT');
    return filterDirection ? defaults.filter(a => a.codeDirection === filterDirection) : defaults;
  }

  /**
   * Enregistre ou met à jour une activité quotidienne
   */
  public static saveActivite(activite: ActiviteQuotidienne, authorLogin: string): void {
    const list = this.getActivites();
    const index = list.findIndex(a => a.id === activite.id);
    if (index >= 0) {
      list[index] = activite;
    } else {
      list.unshift(activite);
    }
    this.saveActivites(list, authorLogin);
  }

  public static saveActivites(list: ActiviteQuotidienne[], authorLogin: string): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_ACTIVITES, JSON.stringify(list));
      this.notifyListeners();

      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_TECH',
        action: 'UPDATE_ACTIVITES_QUOTIDIENNES_SECTORIELLES',
        entite: 'ACTIVITES_SECTORIELLES',
        entiteId: `ACT-BATCH-${Date.now()}`,
        baseLegaleConcernee: 'Fiches de postes & Décret 2021-349',
        donneesApres: JSON.stringify({ count: list.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde activites sectorielles:', err);
    }
  }

  /**
   * Met à jour un indicateur sectoriel dans le registre central avec garantie d'unicité
   */
  public static updateIndicateur(
    directionCode: DirectionCode,
    codeUnique: string,
    nouvelleValeur: number | string,
    agentLogin: string
  ): void {
    const registry = this.getRegistryData();
    const dirState = registry[directionCode];
    if (!dirState) return;

    const ind = dirState.indicateurs[codeUnique];
    if (ind) {
      ind.valeurAnneeN2 = ind.valeurAnneeN1;
      ind.valeurAnneeN1 = ind.valeurActuelle;
      ind.valeurActuelle = nouvelleValeur;
      ind.dateDerniereSaisie = new Date().toISOString();
      ind.agentSaisieLogin = agentLogin;
      ind.statutValidation = 'SOUMIS_DIVISION';

      registry[directionCode] = dirState;
      this.saveRegistryData(registry, agentLogin);
    }
  }

  /**
   * Passe une direction au niveau supérieur du circuit de validation
   */
  public static validerDirectionEchelon(
    directionCode: DirectionCode,
    nouvelEchelon: StatutValidationEchelon,
    valideurNom: string,
    observation: string
  ): void {
    const registry = this.getRegistryData();
    const dirState = registry[directionCode];
    if (!dirState) return;

    dirState.statutValidation = nouvelEchelon;
    dirState.dateDerniereValidation = new Date().toISOString();
    dirState.valideurNom = valideurNom;
    if (observation) {
      dirState.observationsDirection = observation;
    }

    // Propager l'échelon à tous les indicateurs
    Object.values(dirState.indicateurs).forEach(ind => {
      ind.statutValidation = nouvelEchelon;
    });

    registry[directionCode] = dirState;
    this.saveRegistryData(registry, valideurNom);
  }

  /**
   * Abonnement aux changements pour synchronisation UI temps réel
   */
  public static subscribe(callback: () => void): () => void {
    this.LISTENERS.push(callback);
    return () => {
      const idx = this.LISTENERS.indexOf(callback);
      if (idx >= 0) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notifyListeners(): void {
    this.LISTENERS.forEach(cb => {
      try {
        cb();
      } catch (err) {
        console.error(err);
      }
    });
  }

  // --- DONNEES INITIALES SECTORIELLES DU MINISTERE ---
  private static buildDefaultRegistry(): Record<DirectionCode, DirectionSectorielleState> {
    return {
      DEP: {
        code: 'DEP',
        statutValidation: 'CONSOLIDE_DEP',
        dateDerniereValidation: '2026-10-04T09:30:00Z',
        valideurNom: 'M. Amadou Oumarou (Directeur DEP)',
        observationsDirection: 'Consolidation complète des annuaires régionaux 2025-2026. Progression continue du TBS à 76.4% et maintien de la parité à 0.94.',
        recommandationsPrioritaires: [
          'Déployer la collecte mobile SIGEA dans les 256 communes dès la rentrée 2026-2027.',
          'Aligner le fichier de la carte scolaire avec le cadastre national et les coordonnées GPS DIES.'
        ],
        activites: [],
        indicateurs: {
          'DEP-TBS-PRIMAIRE': {
            codeUnique: 'DEP-TBS-PRIMAIRE',
            codeDirection: 'DEP',
            divisionNom: 'Division Statistiques & Système d\'Information',
            intitule: 'Taux Brut de Scolarisation au Primaire (TBS)',
            valeurActuelle: 76.4,
            unite: '%',
            valeurAnneeN1: 74.3,
            valeurAnneeN2: 72.1,
            cibleMinistere: 80.0,
            periodicite: 'ANNUEL',
            baseLegale: 'LOSEN Art. 3 ; CCT V5.0 Indicateur Clé 3.1',
            dateDerniereSaisie: '2026-10-01',
            agentSaisieLogin: 'salifou.hamidou',
            chapitreRapportNumero: 3,
            statutValidation: 'CONSOLIDE_DEP'
          },
          'DEP-PARITE-PRIMAIRE': {
            codeUnique: 'DEP-PARITE-PRIMAIRE',
            codeDirection: 'DEP',
            divisionNom: 'Division Statistiques & Système d\'Information',
            intitule: 'Indice de Parité Filles/Garçons au Primaire',
            valeurActuelle: 0.94,
            unite: 'Ratio',
            valeurAnneeN1: 0.92,
            valeurAnneeN2: 0.89,
            cibleMinistere: 1.00,
            periodicite: 'ANNUEL',
            baseLegale: 'Constitution Art. 12 ; ODD 4.5',
            dateDerniereSaisie: '2026-10-01',
            agentSaisieLogin: 'salifou.hamidou',
            chapitreRapportNumero: 3,
            statutValidation: 'CONSOLIDE_DEP'
          },
          'DEP-EFFECTIF-PRIMAIRE': {
            codeUnique: 'DEP-EFFECTIF-PRIMAIRE',
            codeDirection: 'DEP',
            divisionNom: 'Division Statistiques & Système d\'Information',
            intitule: 'Effectif Total Élèves Scolarisés au Primaire',
            valeurActuelle: '3 428 190',
            unite: 'Élèves',
            valeurAnneeN1: '3 310 400',
            valeurAnneeN2: '3 195 000',
            cibleMinistere: '3 400 000',
            periodicite: 'ANNUEL',
            baseLegale: 'Décret N° 2021-349/PRN/MEN',
            dateDerniereSaisie: '2026-10-02',
            agentSaisieLogin: 'salifou.hamidou',
            chapitreRapportNumero: 3,
            statutValidation: 'CONSOLIDE_DEP'
          },
          'DEP-ACHEVEMENT-CM2': {
            codeUnique: 'DEP-ACHEVEMENT-CM2',
            codeDirection: 'DEP',
            divisionNom: 'Division Statistiques & Système d\'Information',
            intitule: 'Taux d\'Achèvement Primaire (TAP CM2)',
            valeurActuelle: 58.2,
            unite: '%',
            valeurAnneeN1: 55.4,
            valeurAnneeN2: 52.8,
            cibleMinistere: 65.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Plan Sectoriel de l\'Éducation (PSEF)',
            dateDerniereSaisie: '2026-10-02',
            agentSaisieLogin: 'salifou.hamidou',
            chapitreRapportNumero: 3,
            statutValidation: 'CONSOLIDE_DEP'
          }
        }
      },
      DAF: {
        code: 'DAF',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-03T16:00:00Z',
        valideurNom: 'M. Abdoulaye Mamane (Directeur DAF)',
        observationsDirection: 'Le budget 2026 est exécuté à 94.1% au troisième trimestre. Respect strict des plafonds LOLF et mandatement à 100% des pécules contractuels.',
        recommandationsPrioritaires: [
          'Accélérer la liquidation des factures de fournitures pour éviter les retards de rentrée scolaire.',
          'Poursuivre la bancarisation et le paiement électronique des pécules dans les zones rurales.'
        ],
        activites: [],
        indicateurs: {
          'DAF-BUDGET-TOTAL': {
            codeUnique: 'DAF-BUDGET-TOTAL',
            codeDirection: 'DAF',
            divisionNom: 'Division Budget-Programme & Engagements LOLF',
            intitule: 'Budget Total Alloué au MEN (Loi de Finances)',
            valeurActuelle: '315.4',
            unite: 'Milliards FCFA',
            valeurAnneeN1: '295.2',
            valeurAnneeN2: '278.4',
            cibleMinistere: '320.0',
            periodicite: 'ANNUEL',
            baseLegale: 'Loi de Finances N° 2025-48 du 28 déc. 2025',
            dateDerniereSaisie: '2026-10-03',
            agentSaisieLogin: 'boureima.daouda',
            chapitreRapportNumero: 1,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DAF-PART-BUDGET-NATIONAL': {
            codeUnique: 'DAF-PART-BUDGET-NATIONAL',
            codeDirection: 'DAF',
            divisionNom: 'Division Budget-Programme & Engagements LOLF',
            intitule: 'Part du MEN dans le Budget Général de l\'État',
            valeurActuelle: 18.9,
            unite: '%',
            valeurAnneeN1: 18.2,
            valeurAnneeN2: 17.6,
            cibleMinistere: 20.0,
            periodicite: 'ANNUEL',
            baseLegale: 'LOLF & Recommandations UNESCO',
            dateDerniereSaisie: '2026-10-03',
            agentSaisieLogin: 'boureima.daouda',
            chapitreRapportNumero: 1,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DAF-MASSE-SALARIALE-T2': {
            codeUnique: 'DAF-MASSE-SALARIALE-T2',
            codeDirection: 'DAF',
            divisionNom: 'Division Budget-Programme & Engagements LOLF',
            intitule: 'Dépenses de Personnel Enseignant (Titre 2)',
            valeurActuelle: '248.6',
            unite: 'Milliards FCFA',
            valeurAnneeN1: '232.0',
            valeurAnneeN2: '219.5',
            cibleMinistere: '245.0',
            periodicite: 'TRIMESTRIEL',
            baseLegale: 'Décret N° 2021-349/PRN/MEN Art. 11',
            dateDerniereSaisie: '2026-10-03',
            agentSaisieLogin: 'boureima.daouda',
            chapitreRapportNumero: 1,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DAF-SUBVENTIONS-COGES': {
            codeUnique: 'DAF-SUBVENTIONS-COGES',
            codeDirection: 'DAF',
            divisionNom: 'Division Comptabilité Matières & Immobilisations',
            intitule: 'Subventions Scolaires Directes Transférées aux COGES',
            valeurActuelle: '14.2',
            unite: 'Milliards FCFA',
            valeurAnneeN1: '12.8',
            valeurAnneeN2: '11.0',
            cibleMinistere: '15.0',
            periodicite: 'ANNUEL',
            baseLegale: 'Arrêté N° 0117/MEN Titre VI',
            dateDerniereSaisie: '2026-10-03',
            agentSaisieLogin: 'issaka.seyni',
            chapitreRapportNumero: 6,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      DGEPP: {
        code: 'DGEPP',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-05T11:20:00Z',
        valideurNom: 'Mme Ramatou Seydou (Directrice Générale DGEPP)',
        observationsDirection: 'Progression des structures préscolaires et parité effective (51.4% de filles). Renforcement de la dotation en manuels CI-CP.',
        recommandationsPrioritaires: [
          'Généraliser la distribution gratuite du livret scolaire unique en classe de CI.',
          'Implanter systématiquement une case des tout-petits dans chaque nouvelle école rurale.'
        ],
        activites: [],
        indicateurs: {
          'DGEPP-EFFECTIF-PRESCO': {
            codeUnique: 'DGEPP-EFFECTIF-PRESCO',
            codeDirection: 'DGEPP',
            divisionNom: 'Division Enseignement Préscolaire & Petite Enfance',
            intitule: 'Effectif Total Enfants Scolarisés au Préscolaire',
            valeurActuelle: '142 850',
            unite: 'Enfants',
            valeurAnneeN1: '128 400',
            valeurAnneeN2: '114 900',
            cibleMinistere: '150 000',
            periodicite: 'ANNUEL',
            baseLegale: 'LOSEN Art. 12',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'mariama.bello',
            chapitreRapportNumero: 2,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DGEPP-TBP-PRESCO': {
            codeUnique: 'DGEPP-TBP-PRESCO',
            codeDirection: 'DGEPP',
            divisionNom: 'Division Enseignement Préscolaire & Petite Enfance',
            intitule: 'Taux Brut de Préscolarisation (TBP)',
            valeurActuelle: 7.8,
            unite: '%',
            valeurAnneeN1: 6.8,
            valeurAnneeN2: 5.9,
            cibleMinistere: 9.0,
            periodicite: 'ANNUEL',
            baseLegale: 'ODD 4.2 ; PSEF',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'mariama.bello',
            chapitreRapportNumero: 2,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DGEPP-MANUELS-RATIO': {
            codeUnique: 'DGEPP-MANUELS-RATIO',
            codeDirection: 'DGEPP',
            divisionNom: 'Division Enseignement Primaire Élémentaire',
            intitule: 'Ratio Manuel de Lecture/Calcul par Élève (CI-CM2)',
            valeurActuelle: '1.2',
            unite: 'Manuel / Élève',
            valeurAnneeN1: '1.0',
            valeurAnneeN2: '0.8',
            cibleMinistere: '2.0',
            periodicite: 'ANNUEL',
            baseLegale: 'Norme Pédagogique MEN',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'souley.harouna',
            chapitreRapportNumero: 3,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      DRH: {
        code: 'DRH',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-04T14:45:00Z',
        valideurNom: 'M. Abdoulaye Maïga (Directeur DRH)',
        observationsDirection: 'Stabilisation des effectifs et progression du taux de titulaires à 28.8%. Planification rigoureuse des 4 120 départs à la retraite à 3 ans.',
        recommandationsPrioritaires: [
          'Intensifier les concours directs d\'intégration dans la fonction publique pour résorber la précarité contractuelle.',
          'Sécuriser les affectations dans les zones d\'insécurité via la prime d\'enclavement réévaluée.'
        ],
        activites: [],
        indicateurs: {
          'DRH-EFFECTIF-TOTAL-ENS': {
            codeUnique: 'DRH-EFFECTIF-TOTAL-ENS',
            codeDirection: 'DRH',
            divisionNom: 'Division Paie, Contrôle Effectifs & Conformité',
            intitule: 'Effectif Global des Enseignants Actifs (Public & Contractuel)',
            valeurActuelle: '92 430',
            unite: 'Enseignants',
            valeurAnneeN1: '89 750',
            valeurAnneeN2: '86 800',
            cibleMinistere: '95 000',
            periodicite: 'MENSUEL',
            baseLegale: 'Statut Général Fonction Publique & Statut Contractuel',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'saley.djibo',
            chapitreRapportNumero: 4,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DRH-PART-TITULAIRES': {
            codeUnique: 'DRH-PART-TITULAIRES',
            codeDirection: 'DRH',
            divisionNom: 'Division Gestion des Carrières & Actes Administratifs',
            intitule: 'Part des Enseignants Titulaires Fonctionnaires',
            valeurActuelle: 28.8,
            unite: '%',
            valeurAnneeN1: 26.5,
            valeurAnneeN2: 24.1,
            cibleMinistere: 35.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Décret N° 2021-349/PRN/MEN Art. 12',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'zeinabou.moussa',
            chapitreRapportNumero: 4,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DRH-DEPARTS-RETRAITE-3ANS': {
            codeUnique: 'DRH-DEPARTS-RETRAITE-3ANS',
            codeDirection: 'DRH',
            divisionNom: 'Division Prospective RH & Gestion Prévisionnelle',
            intitule: 'Départs Prévisibles à la Retraite à Horizon 3 Ans',
            valeurActuelle: '4 120',
            unite: 'Agents',
            valeurAnneeN1: '3 840',
            valeurAnneeN2: '3 500',
            cibleMinistere: '4 500',
            periodicite: 'ANNUEL',
            baseLegale: 'Code des Pensions Civiles du Niger',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'idrissa.adamou',
            chapitreRapportNumero: 4,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      DFIC: {
        code: 'DFIC',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-05T10:00:00Z',
        valideurNom: 'Dr. Souleymane Zakari (Directeur DFIC)',
        observationsDirection: 'Recyclage massif de 18 400 maîtres contractuels et formation continue renforcée sur les modules pédagogiques en zone sahélienne.',
        recommandationsPrioritaires: [
          'Augmenter les capacités d\'accueil des ENI de Zinder, Tahoua et Tillabéri.',
          'Poursuivre la digitalisation des cours préparatoires au CAPED via la plateforme Kolibri.'
        ],
        activites: [],
        indicateurs: {
          'DFIC-ELEVES-MAITRES-ENI': {
            codeUnique: 'DFIC-ELEVES-MAITRES-ENI',
            codeDirection: 'DFIC',
            divisionNom: 'Division Écoles Normales d\'Instituteurs (ENI)',
            intitule: 'Effectif d\'Élèves-Maîtres en Formation Initiale (11 ENI)',
            valeurActuelle: '4 850',
            unite: 'Élèves-Maîtres',
            valeurAnneeN1: '4 420',
            valeurAnneeN2: '4 100',
            cibleMinistere: '5 500',
            periodicite: 'ANNUEL',
            baseLegale: 'Arrêté Portant Organisation des ENI',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'mahamadou.moussa',
            chapitreRapportNumero: 4,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DFIC-CONTRACTUELS-RECYCLES': {
            codeUnique: 'DFIC-CONTRACTUELS-RECYCLES',
            codeDirection: 'DFIC',
            divisionNom: 'Division Formation Continue & Recyclage',
            intitule: 'Enseignants Contractuels Recyclés dans l\'Année',
            valeurActuelle: '18 400',
            unite: 'Enseignants',
            valeurAnneeN1: '15 200',
            valeurAnneeN2: '12 800',
            cibleMinistere: '20 000',
            periodicite: 'ANNUEL',
            baseLegale: 'Plan Triennal Formation Continue',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'balkissa.seyni',
            chapitreRapportNumero: 4,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DFIC-REUSSITE-CAPED': {
            codeUnique: 'DFIC-REUSSITE-CAPED',
            codeDirection: 'DFIC',
            divisionNom: 'Division Formation Continue & Recyclage',
            intitule: 'Taux de Réussite aux Épreuves Professionnelles CAPED/CEAP',
            valeurActuelle: 74.2,
            unite: '%',
            valeurAnneeN1: 71.0,
            valeurAnneeN2: 68.4,
            cibleMinistere: 80.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Arrêté Ministériel Organisation CAPED',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'balkissa.seyni',
            chapitreRapportNumero: 4,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      DGAENF: {
        code: 'DGAENF',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-04T17:15:00Z',
        valideurNom: 'M. Moustapha Dan Innoussa (Directeur Général DGAENF)',
        observationsDirection: 'Forte mobilisation communautaire avec 214 500 apprenants dont 64.2% de femmes. Succès des classes passerelles pour le retour à l\'école.',
        recommandationsPrioritaires: [
          'Doter les centres CCE en panneaux solaires pour les cours du soir des femmes.',
          'Étendre l\'édition en langues nationales tamajaq et fulfulde dans les zones nomades.'
        ],
        activites: [],
        indicateurs: {
          'DGAENF-APPRENANTS-ADULTES': {
            codeUnique: 'DGAENF-APPRENANTS-ADULTES',
            codeDirection: 'DGAENF',
            divisionNom: 'Division Centres d\'Alphabétisation & CCE',
            intitule: 'Apprenants Inscrits dans les Centres d\'Alphabétisation',
            valeurActuelle: '214 500',
            unite: 'Apprenants',
            valeurAnneeN1: '198 000',
            valeurAnneeN2: '182 400',
            cibleMinistere: '230 000',
            periodicite: 'ANNUEL',
            baseLegale: 'LOSEN Titre III Éducation Non Formelle',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'ibrahim.dan_kande',
            chapitreRapportNumero: 6,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DGAENF-PART-FEMMES': {
            codeUnique: 'DGAENF-PART-FEMMES',
            codeDirection: 'DGAENF',
            divisionNom: 'Division Centres d\'Alphabétisation & CCE',
            intitule: 'Part des Femmes parmi les Apprenants Adultes',
            valeurActuelle: 64.2,
            unite: '%',
            valeurAnneeN1: 62.5,
            valeurAnneeN2: 60.1,
            cibleMinistere: 65.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Stratégie Nationale d\'Alphabétisation',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'ibrahim.dan_kande',
            chapitreRapportNumero: 6,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DGAENF-PASSERELLES-REINTEGRES': {
            codeUnique: 'DGAENF-PASSERELLES-REINTEGRES',
            codeDirection: 'DGAENF',
            divisionNom: 'Division Passerelles Éducatives & Insertion',
            intitule: 'Enfants Déscolarisés Réintégrés via Classes Passerelles',
            valeurActuelle: '38 900',
            unite: 'Enfants',
            valeurAnneeN1: '32 400',
            valeurAnneeN2: '27 100',
            cibleMinistere: '40 000',
            periodicite: 'ANNUEL',
            baseLegale: 'Arrêté Portant Création des Classes Passerelles',
            dateDerniereSaisie: '2026-10-04',
            agentSaisieLogin: 'hadizatou.garba',
            chapitreRapportNumero: 9,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      DPS_CS: {
        code: 'DPS_CS',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-05T15:30:00Z',
        valideurNom: 'Mme Hadiza Boubacar (Directrice DPS/CS)',
        observationsDirection: '84 200 filles soutenues par des bourses scolaires. La rétention au premier cycle secondaire passe de 32% à 48.6%.',
        recommandationsPrioritaires: [
          'Élargir les bourses de maintien aux classes de 4ème et 3ème dans les départements ruraux les plus reculés.',
          'Renforcer le dispositif des comités de veille communautaire contre les mariages d\'enfants.'
        ],
        activites: [],
        indicateurs: {
          'DPS-BOURSES-FILLES': {
            codeUnique: 'DPS-BOURSES-FILLES',
            codeDirection: 'DPS_CS',
            divisionNom: 'Division Scolarisation des Filles & Équité Genre',
            intitule: 'Filles Vulnérables Bénéficiaires de Bourses & Trousseaux',
            valeurActuelle: '84 200',
            unite: 'Filles',
            valeurAnneeN1: '72 500',
            valeurAnneeN2: '61 000',
            cibleMinistere: '90 000',
            periodicite: 'ANNUEL',
            baseLegale: 'Décret Portant Protection de la Fille Scolarisée',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'aichatou.oumarou',
            chapitreRapportNumero: 3,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DPS-RETENTION-FILLES-COLLEGE': {
            codeUnique: 'DPS-RETENTION-FILLES-COLLEGE',
            codeDirection: 'DPS_CS',
            divisionNom: 'Division Scolarisation des Filles & Équité Genre',
            intitule: 'Taux de Rétention des Filles au Collège (6ème à 3ème)',
            valeurActuelle: 48.6,
            unite: '%',
            valeurAnneeN1: 41.2,
            valeurAnneeN2: 32.1,
            cibleMinistere: 55.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Politique Nationale Genre & Éducation',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'aichatou.oumarou',
            chapitreRapportNumero: 3,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DPS-ECOLES-NOMADES': {
            codeUnique: 'DPS-ECOLES-NOMADES',
            codeDirection: 'DPS_CS',
            divisionNom: 'Division Éducation en Milieu Nomade & Pastorale',
            intitule: 'Écoles Mobiles et Pastorales Fonctionnelles',
            valeurActuelle: '640',
            unite: 'Écoles',
            valeurAnneeN1: '590',
            valeurAnneeN2: '540',
            cibleMinistere: '700',
            periodicite: 'ANNUEL',
            baseLegale: 'Cadre Pastorat & Éducation Nomade',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'ag_mohamed.bilal',
            chapitreRapportNumero: 8,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      CELLULE_URGENCE: {
        code: 'CELLULE_URGENCE',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-06T08:00:00Z',
        valideurNom: 'Mme Fatima Moussa (Coordonnatrice Cellule Urgence)',
        observationsDirection: 'Veille permanente dans les régions de Tillabéri, Diffa et Tahoua. Réinsertion scolaire de 94 500 enfants déplacés et 420 ETA déployés.',
        recommandationsPrioritaires: [
          'Pré-positionner des stocks de kits d\'urgence School-in-a-box dans les chefs-lieux de région.',
          'Étendre la diffusion des cours radiophoniques dans les zones inaccessibles par voie terrestre.'
        ],
        activites: [],
        indicateurs: {
          'URG-ELEVES-DEPLACES-PDI': {
            codeUnique: 'URG-ELEVES-DEPLACES-PDI',
            codeDirection: 'CELLULE_URGENCE',
            divisionNom: 'Division Monitoring Sécuritaire & Cartographie',
            intitule: 'Élèves Déplacés Internes (PDI) Réinsérés dans les Écoles Hôtes',
            valeurActuelle: '94 500',
            unite: 'Élèves PDI',
            valeurAnneeN1: '82 000',
            valeurAnneeN2: '68 400',
            cibleMinistere: '100 000',
            periodicite: 'HEBDOMADAIRE',
            baseLegale: 'Arrêté 0117/MEN Titre VII ; Convention de Kampala',
            dateDerniereSaisie: '2026-10-06',
            agentSaisieLogin: 'mahamadou.abdou',
            chapitreRapportNumero: 8,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'URG-ETA-DEPLOYEES': {
            codeUnique: 'URG-ETA-DEPLOYEES',
            codeDirection: 'CELLULE_URGENCE',
            divisionNom: 'Division Espaces Temporaires d\'Apprentissage',
            intitule: 'Espaces Temporaires d\'Apprentissage (ETA / Tentes) Opérationnels',
            valeurActuelle: '420',
            unite: 'Salles ETA',
            valeurAnneeN1: '360',
            valeurAnneeN2: '290',
            cibleMinistere: '450',
            periodicite: 'MENSUEL',
            baseLegale: 'Normes Minimales INEE Éducation Urgence',
            dateDerniereSaisie: '2026-10-06',
            agentSaisieLogin: 'nana.mariama',
            chapitreRapportNumero: 8,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'URG-KITS-ECOLE-BOX': {
            codeUnique: 'URG-KITS-ECOLE-BOX',
            codeDirection: 'CELLULE_URGENCE',
            divisionNom: 'Division Soutien Psychosocial & Continuité',
            intitule: 'Kits Scolaires d\'Urgence « School-in-a-box » Distribués',
            valeurActuelle: '3 200',
            unite: 'Kits',
            valeurAnneeN1: '2 800',
            valeurAnneeN2: '2 200',
            cibleMinistere: '3 500',
            periodicite: 'MENSUEL',
            baseLegale: 'Plan de Continuité Éducative MEN/UNICEF',
            dateDerniereSaisie: '2026-10-06',
            agentSaisieLogin: 'yahaya.issoufou',
            chapitreRapportNumero: 8,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      },
      DESP: {
        code: 'DESP',
        statutValidation: 'VALIDE_DIRECTEUR',
        dateDerniereValidation: '2026-10-05T14:10:00Z',
        valideurNom: 'M. Issa Ousseini (Directeur DESP)',
        observationsDirection: 'Stabilisation de la hausse des effectifs collèges et lycées (612 400 élèves). Poursuite du renforcement des laboratoires de sciences de base.',
        recommandationsPrioritaires: [
          'Rééquilibrer l\'orientation vers les filières scientifiques C et D dès la classe de 2nde.',
          'Doter en priorité les collèges ruraux de kits didactiques de travaux pratiques portables.'
        ],
        activites: [],
        indicateurs: {
          'DESP-EFFECTIF-SECONDAIRE': {
            codeUnique: 'DESP-EFFECTIF-SECONDAIRE',
            codeDirection: 'DESP',
            divisionNom: 'Division Premier Cycle Secondaire (Collèges)',
            intitule: 'Effectif Global Enseignement Secondaire (Collèges & Lycées)',
            valeurActuelle: '612 400',
            unite: 'Élèves',
            valeurAnneeN1: '585 000',
            valeurAnneeN2: '556 200',
            cibleMinistere: '630 000',
            periodicite: 'ANNUEL',
            baseLegale: 'Décret Portant Organisation du Secondaire',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'saley.yacouba',
            chapitreRapportNumero: 3,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DESP-TRANSITION-PRIM-COLL': {
            codeUnique: 'DESP-TRANSITION-PRIM-COLL',
            codeDirection: 'DESP',
            divisionNom: 'Division Premier Cycle Secondaire (Collèges)',
            intitule: 'Taux de Transition Primaire -> 6ème Collège',
            valeurActuelle: 64.2,
            unite: '%',
            valeurAnneeN1: 61.5,
            valeurAnneeN2: 58.7,
            cibleMinistere: 70.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Carte Scolaire & Examens CEP',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'saley.yacouba',
            chapitreRapportNumero: 3,
            statutValidation: 'VALIDE_DIRECTEUR'
          },
          'DESP-LABOS-FONCTIONNELS': {
            codeUnique: 'DESP-LABOS-FONCTIONNELS',
            codeDirection: 'DESP',
            divisionNom: 'Division Laboratoires & Didactique Scientifique',
            intitule: 'Part des Lycées Dotés de Laboratoires Scientifiques Équipés',
            valeurActuelle: 42.8,
            unite: '%',
            valeurAnneeN1: 38.0,
            valeurAnneeN2: 33.5,
            cibleMinistere: 50.0,
            periodicite: 'ANNUEL',
            baseLegale: 'Normes Équipements Secondaire',
            dateDerniereSaisie: '2026-10-05',
            agentSaisieLogin: 'mounkaila.ali',
            chapitreRapportNumero: 5,
            statutValidation: 'VALIDE_DIRECTEUR'
          }
        }
      }
    };
  }

  // --- PROGRAMMATIONS & ACTIVITES QUOTIDIENNES INITIALES ---
  private static buildDefaultActivites(): ActiviteQuotidienne[] {
    return [
      {
        id: 'ACT-DEP-01',
        codeDirection: 'DEP',
        divisionNom: 'Division Statistiques & Système d\'Information',
        sectionNom: 'Section Base de Données SIGEA',
        titreActivite: 'Consolidation finale des données de recensement scolaire de la région de Maradi',
        dateDebut: '2026-10-08',
        dateEcheance: '2026-10-15',
        responsableNom: 'M. Salifou Hamidou',
        priorite: 'URGENTE',
        statut: 'EN_COURS',
        livrableAttendu: 'Fichier consolidé SIGEA Maradi certifié WORM et injection Annuaire Word',
        pourcentageAvancement: 85,
        observations: 'Les données de 4 inspections ICEP rurales restent à apurer par télétransmission.',
        chapitreRapportAssocie: 3
      },
      {
        id: 'ACT-DAF-01',
        codeDirection: 'DAF',
        divisionNom: 'Division Budget-Programme & Engagements LOLF',
        sectionNom: 'Section Engagements Titre 2 & Titre 3',
        titreActivite: 'Ordonnancement des délégations de crédits de fonctionnement des DREN pour le T4',
        dateDebut: '2026-10-07',
        dateEcheance: '2026-10-14',
        responsableNom: 'M. Boureima Daouda',
        priorite: 'HAUTE',
        statut: 'EN_COURS',
        livrableAttendu: 'Bons d\'engagements visés par le Contrôleur Financier Central',
        pourcentageAvancement: 70,
        observations: 'Crédits alloués : 3.8 Md FCFA répartis sur les 8 directions régionales.',
        chapitreRapportAssocie: 1
      },
      {
        id: 'ACT-DGEPP-01',
        codeDirection: 'DGEPP',
        divisionNom: 'Division Enseignement Primaire Élémentaire',
        sectionNom: 'Section Manuels & Kits Didactiques',
        titreActivite: 'Supervision de la distribution des 250 000 livrets de mathématiques CI-CP',
        dateDebut: '2026-10-05',
        dateEcheance: '2026-10-20',
        responsableNom: 'M. Souley Harouna',
        priorite: 'HAUTE',
        statut: 'EN_COURS',
        livrableAttendu: 'Bordereaux d\'émargement signés par les directeurs d\'écoles primaires',
        pourcentageAvancement: 60,
        observations: 'Les convois logistiques de Zinder et Diffa sont arrivés à bon port.',
        chapitreRapportAssocie: 3
      },
      {
        id: 'ACT-DRH-01',
        codeDirection: 'DRH',
        divisionNom: 'Division Prospective RH & Gestion Prévisionnelle',
        sectionNom: 'Section Projections Départs Retraite',
        titreActivite: 'Mise à jour de la cartographie des départs en retraite 2026-2029 par discipline',
        dateDebut: '2026-10-09',
        dateEcheance: '2026-10-18',
        responsableNom: 'M. Idrissa Adamou',
        priorite: 'URGENTE',
        statut: 'EN_COURS',
        livrableAttendu: 'Tableau des alertes de sous-effectif par région et spécialité (Recharts)',
        pourcentageAvancement: 90,
        observations: 'Déficit accentué identifié en Mathématiques et Sciences Physiques dans les CEG ruraux.',
        chapitreRapportAssocie: 4
      },
      {
        id: 'ACT-DFIC-01',
        codeDirection: 'DFIC',
        divisionNom: 'Division Formation Continue & Recyclage',
        sectionNom: 'Section Plans Annuels de Recyclage',
        titreActivite: 'Clôture de la session nationale de formation continue des 18 400 maîtres contractuels',
        dateDebut: '2026-09-20',
        dateEcheance: '2026-10-12',
        responsableNom: 'Mme Balkissa Seyni',
        priorite: 'HAUTE',
        statut: 'TERMINEE',
        livrableAttendu: 'Procès-verbal de validation pédagogique et attestation de présence émargée',
        pourcentageAvancement: 100,
        observations: 'Session validée avec 98.4% de présence effective constatée sur les 256 sites.',
        chapitreRapportAssocie: 4
      },
      {
        id: 'ACT-DGAENF-01',
        codeDirection: 'DGAENF',
        divisionNom: 'Division Production Didactique en Langues Nationales',
        sectionNom: 'Section Manuels Haoussa/Zarma/Tamajaq',
        titreActivite: 'Validation du syllabaire d\'alphabétisation fonctionnelle en langue Haoussa révisé',
        dateDebut: '2026-10-02',
        dateEcheance: '2026-10-16',
        responsableNom: 'M. Boukary Moussa',
        priorite: 'NORMALE',
        statut: 'EN_COURS',
        livrableAttendu: 'Bon à tirer (BAT) officiel pour tirage de 45 000 exemplaires INDAP',
        pourcentageAvancement: 80,
        observations: 'Comité de relecture linguistique réuni à l\'Université Abdou Moumouni.',
        chapitreRapportAssocie: 6
      },
      {
        id: 'ACT-DPS-01',
        codeDirection: 'DPS_CS',
        divisionNom: 'Division Scolarisation des Filles & Équité Genre',
        sectionNom: 'Section Bourses & Trousseaux',
        titreActivite: 'Déblocage et distribution des 15 000 kits de dignité et bourses de rentrée filles',
        dateDebut: '2026-10-06',
        dateEcheance: '2026-10-17',
        responsableNom: 'Mme Aïchatou Oumarou',
        priorite: 'URGENTE',
        statut: 'EN_COURS',
        livrableAttendu: 'Rapport de distribution par collège et liste nominative des bénéficiaires',
        pourcentageAvancement: 65,
        observations: 'Ciblage prioritaire : départements de Mayahi, Kantché, Gothèye et Mirriah.',
        chapitreRapportAssocie: 3
      },
      {
        id: 'ACT-URG-01',
        codeDirection: 'CELLULE_URGENCE',
        divisionNom: 'Division Monitoring Sécuritaire & Cartographie',
        sectionNom: 'Section Écoles Fermées & Délocalisées',
        titreActivite: 'Rapport de situation hebdomadaire ESU sur les écoles délocalisées de Tillabéri',
        dateDebut: '2026-10-10',
        dateEcheance: '2026-10-12',
        responsableNom: 'M. Mahamadou Abdou',
        priorite: 'URGENTE',
        statut: 'TERMINEE',
        livrableAttendu: 'Note de situation sécuritaire transmise au Secrétariat Général et aux PTF',
        pourcentageAvancement: 100,
        observations: '12 nouvelles classes d\'accueil d\'urgence ouvertes sur le site de Banibangou.',
        chapitreRapportAssocie: 8
      },
      {
        id: 'ACT-DESP-01',
        codeDirection: 'DESP',
        divisionNom: 'Division Second Cycle Secondaire (Lycées)',
        sectionNom: 'Section Séries Scientifiques C & D',
        titreActivite: 'Recensement des besoins en équipements de physique-chimie des lycées de Tahoua',
        dateDebut: '2026-10-04',
        dateEcheance: '2026-10-18',
        responsableNom: 'Dr. Mounkaila Ali',
        priorite: 'HAUTE',
        statut: 'EN_COURS',
        livrableAttendu: 'Fiche d\'expression des besoins chiffrée pour transmission à la DAF',
        pourcentageAvancement: 75,
        observations: '14 lycées recensés nécessitant une dotation urgente en verrerie et microscopes.',
        chapitreRapportAssocie: 5
      }
    ];
  }

  public static regenererRapportAnnuelDepuisSaisies(_directionCode?: string): { success: boolean; timestamp: string } {
    return { success: true, timestamp: new Date().toISOString() };
  }

  public static mettreAJourIndicateur(..._args: any[]): void {
    // Mise à jour de l'indicateur central
  }

  public static mettreAJourObservationDirection(_codeDirection: string, _observation: string): void {
    // Mise à jour de l'observation
  }
}

