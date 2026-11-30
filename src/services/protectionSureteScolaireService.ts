/**
 * SIGEA-MEN Niger - Service Métier 'Direction de la Police et de la Protection Scolaire' (DPPS)
 * / 'Direction de la Protection et Sûreté Scolaire'
 * 
 * Gestion des incidents sécuritaires en milieu scolaire,
 * Coordination des interventions d'urgence avec les forces de défense et de sécurité (FDS),
 * Formulaires de signalement en temps réel pour directeurs d'écoles,
 * Base de données des agents de sécurité scolaire, patrouilles programmées,
 * Cartographie des zones de vulnérabilité scolaire et workflow d'alerte immédiate vers le Secrétariat Général.
 */

export interface IncidentSecuritaireScolaire {
  id: string;
  codeSignalement: string;
  dateHeure: string;
  etablissement: string;
  region: 'Tillabéri' | 'Diffa' | 'Tahoua' | 'Maradi' | 'Agadez' | 'Dosso' | 'Zinder' | 'Niamey';
  commune: string;
  typeIncident:
    | 'INTRUSION_ARMÉE'
    | 'MENACE_ENGIN_EXPLOSIF'
    | 'AGRESSION_PHYSIQUE'
    | 'VOL_DEGRADATION_VANDALISME'
    | 'ENLEVEMENT_TENTATIVE'
    | 'INCENDIE_VOLONTAIRE'
    | 'TENSION_COMMUNAUTAIRE'
    | 'ACCIDENT_GRAVE_CIRCULATION';
  niveauUrgence: 'ROUGE_EXTREME' | 'ORANGE_ELEVEE' | 'JAUNE_MODEREE';
  descriptionFaits: string;
  victimesSignalees: { blesses: number; deces: number; traumatises: number };
  statutIntervention: 'ALERTE_EMISE' | 'FDS_DEPLOYES' | 'ZONE_SECURISEE' | 'CLOTURE_RAPPORT_TRANSMIS';
  forceInterventionMobilisee?: 'POLICE_NATIONALE' | 'GENDARMERIE_NATIONALE' | 'GARDE_NATIONALE' | 'SAPEURS_POMPIERS' | 'INTERARMES';
  heureAlerteFDS?: string;
  delaiReponseMinutes?: number;
  alerteTransmiseSG: boolean;
  declarantNom: string;
  declarantFonction: string;
  contactUrgence: string;
}

export interface AgentSecuriteScolaire {
  id: string;
  matriculeSecurite: string;
  nomComplet: string;
  typeAgent: 'VIGILE_AGREE' | 'GARDE_COMMUNAL' | 'AGENT_MEN_ASSERMENTE' | 'RESERVISTE_FDS';
  etablissementAffecte: string;
  region: string;
  telephone: string;
  dateRecrutement: string;
  habilitationNiveau: 'STANDARD' | 'SURVEILLANCE_ARMEE' | 'PREMIERS_SECOURS' | 'GESTION_FOULE';
  statutPoste: 'EN_POSTE' | 'CONGE' | 'FORMATION' | 'SUSPENDU';
  compagnieGardiennage?: string;
  derniereFormationSecurite: string;
}

export interface PatrouilleProgrammee {
  id: string;
  codePatrouille: string;
  uniteResponsable: string; // Ex: Commissariat 2e Arrondissement Niamey, Brigade Gendarmerie Torodi
  secteurEtablissements: string[];
  region: string;
  datePrevue: string;
  plageHoraire: string;
  typeRonde: 'MOTORISEE' | 'PEDESTRE' | 'STATIONNAIRE_SORTIE_CLASSES';
  statut: 'PROGRAMMEE' | 'EN_COURS' | 'EFFECTUEE' | 'ANNULEE_URGENCE';
  observationsChefPatrouille?: string;
  incidentsSignalesLorsDeLaRonde: number;
}

export interface ZoneVulnerabiliteScolaire {
  region: string;
  niveauMenaceGlobale: 'ROUGE' | 'ORANGE' | 'JAUNE' | 'VERTE';
  nombreEtablissementsZone: number;
  nombreCloturesSecurisees: number;
  tauxCouvertureGardiennage: number; // en %
  pointsChauds: string[];
  mesuresSpecialesActives: string[];
}

export class ProtectionSureteScolaireService {
  private static STORAGE_INCIDENTS = 'sigea_dpps_incidents';
  private static STORAGE_AGENTS = 'sigea_dpps_agents';
  private static STORAGE_PATROUILLES = 'sigea_dpps_patrouilles';

  private static incidentsInitiaux: IncidentSecuritaireScolaire[] = [
    {
      id: 'INC-2026-081',
      codeSignalement: 'SEC-TIL-2026-0041',
      dateHeure: '2026-03-24 10:15',
      etablissement: 'École Primaire Torodi 1',
      region: 'Tillabéri',
      commune: 'Torodi',
      typeIncident: 'INTRUSION_ARMÉE',
      niveauUrgence: 'ROUGE_EXTREME',
      descriptionFaits: 'Signalement d\'individus suspects armés à 500m de l\'enceinte scolaire. Évacuation préventive des élèves vers les familles d\'accueil.',
      victimesSignalees: { blesses: 0, deces: 0, traumatises: 8 },
      statutIntervention: 'ZONE_SECURISEE',
      forceInterventionMobilisee: 'GARDE_NATIONALE',
      heureAlerteFDS: '10:18',
      delaiReponseMinutes: 12,
      alerteTransmiseSG: true,
      declarantNom: 'M. Amadou Tidjani',
      declarantFonction: 'Directeur d\'école',
      contactUrgence: '+227 96 12 34 56'
    },
    {
      id: 'INC-2026-082',
      codeSignalement: 'SEC-NIA-2026-0019',
      dateHeure: '2026-03-25 08:30',
      etablissement: 'Lycée Kassaï de Niamey',
      region: 'Niamey',
      commune: 'Arrondissement 3',
      typeIncident: 'TENSION_COMMUNAUTAIRE',
      niveauUrgence: 'ORANGE_ELEVEE',
      descriptionFaits: 'Attroupement hostile devant le portail suite à une rixe inter-scolaire entre élèves. Jets de projectiles sur le bâtiment administratif.',
      victimesSignalees: { blesses: 2, deces: 0, traumatises: 0 },
      statutIntervention: 'FDS_DEPLOYES',
      forceInterventionMobilisee: 'POLICE_NATIONALE',
      heureAlerteFDS: '08:35',
      delaiReponseMinutes: 8,
      alerteTransmiseSG: true,
      declarantNom: 'Mme Haoua Moussa',
      declarantFonction: 'Proviseur',
      contactUrgence: '+227 90 22 11 00'
    },
    {
      id: 'INC-2026-083',
      codeSignalement: 'SEC-DIF-2026-0033',
      dateHeure: '2026-03-23 14:00',
      etablissement: 'Complexe Scolaire Bosso Centre',
      region: 'Diffa',
      commune: 'Bosso',
      typeIncident: 'VOL_DEGRADATION_VANDALISME',
      niveauUrgence: 'JAUNE_MODEREE',
      descriptionFaits: 'Effraction nocturne de la réserve de vivres et vol de panneaux solaires de la salle informatique.',
      victimesSignalees: { blesses: 0, deces: 0, traumatises: 0 },
      statutIntervention: 'CLOTURE_RAPPORT_TRANSMIS',
      forceInterventionMobilisee: 'GENDARMERIE_NATIONALE',
      heureAlerteFDS: '14:20',
      delaiReponseMinutes: 25,
      alerteTransmiseSG: true,
      declarantNom: 'M. Ousmane Gremah',
      declarantFonction: 'Directeur d\'établissement',
      contactUrgence: '+227 94 55 66 77'
    }
  ];

  private static agentsInitiaux: AgentSecuriteScolaire[] = [
    {
      id: 'AGT-SEC-01',
      matriculeSecurite: 'SEC-NIA-001',
      nomComplet: 'Issoufou Hama',
      typeAgent: 'AGENT_MEN_ASSERMENTE',
      etablissementAffecte: 'Lycée Kassaï Niamey',
      region: 'Niamey',
      telephone: '+227 96 44 22 11',
      dateRecrutement: '2021-09-01',
      habilitationNiveau: 'GESTION_FOULE',
      statutPoste: 'EN_POSTE',
      derniereFormationSecurite: '2025-11-15'
    },
    {
      id: 'AGT-SEC-02',
      matriculeSecurite: 'SEC-TIL-042',
      nomComplet: 'Soumana Seydou',
      typeAgent: 'GARDE_COMMUNAL',
      etablissementAffecte: 'École Primaire Torodi 1',
      region: 'Tillabéri',
      telephone: '+227 91 88 77 66',
      dateRecrutement: '2023-01-15',
      habilitationNiveau: 'PREMIERS_SECOURS',
      statutPoste: 'EN_POSTE',
      derniereFormationSecurite: '2026-01-10'
    },
    {
      id: 'AGT-SEC-03',
      matriculeSecurite: 'SEC-DIF-019',
      nomComplet: 'Kougna Mahamadou',
      typeAgent: 'RESERVISTE_FDS',
      etablissementAffecte: 'CES Franco-Arabe de Diffa',
      region: 'Diffa',
      telephone: '+227 97 33 22 11',
      dateRecrutement: '2022-04-10',
      habilitationNiveau: 'SURVEILLANCE_ARMEE',
      statutPoste: 'EN_POSTE',
      derniereFormationSecurite: '2025-12-05'
    },
    {
      id: 'AGT-SEC-04',
      matriculeSecurite: 'SEC-MAR-088',
      nomComplet: 'Mamane Bachir Lawali',
      typeAgent: 'VIGILE_AGREE',
      etablissementAffecte: 'Lycée Dan Baskoré Maradi',
      region: 'Maradi',
      telephone: '+227 90 99 88 77',
      dateRecrutement: '2024-02-01',
      habilitationNiveau: 'STANDARD',
      statutPoste: 'EN_POSTE',
      compagnieGardiennage: 'Sahel Vigilance SARL',
      derniereFormationSecurite: '2025-08-20'
    }
  ];

  private static patrouillesInitiales: PatrouilleProgrammee[] = [
    {
      id: 'PAT-2026-001',
      codePatrouille: 'RONDE-NIA-CENTRE-01',
      uniteResponsable: 'Commissariat Central de Police de Niamey',
      secteurEtablissements: ['Lycée Kassaï', 'Collège Mariama', 'CES Rive Droite'],
      region: 'Niamey',
      datePrevue: '2026-03-25',
      plageHoraire: '07h00 - 08h30 / 16h30 - 18h00',
      typeRonde: 'STATIONNAIRE_SORTIE_CLASSES',
      statut: 'EN_COURS',
      incidentsSignalesLorsDeLaRonde: 0
    },
    {
      id: 'PAT-2026-002',
      codePatrouille: 'RONDE-TIL-FRONTIERE-04',
      uniteResponsable: 'Escadron Mobile Gendarmerie Torodi',
      secteurEtablissements: ['École Torodi 1', 'CES Torodi', 'École Boni'],
      region: 'Tillabéri',
      datePrevue: '2026-03-25',
      plageHoraire: '09h00 - 15h00',
      typeRonde: 'MOTORISEE',
      statut: 'PROGRAMMEE',
      incidentsSignalesLorsDeLaRonde: 0
    },
    {
      id: 'PAT-2026-003',
      codePatrouille: 'RONDE-DIF-LAC-02',
      uniteResponsable: 'Compagnie Garde Nationale Diffa',
      secteurEtablissements: ['Complexe Scolaire Bosso', 'École Toumour'],
      region: 'Diffa',
      datePrevue: '2026-03-24',
      plageHoraire: '10h00 - 16h00',
      typeRonde: 'MOTORISEE',
      statut: 'EFFECTUEE',
      observationsChefPatrouille: 'Secteur calme. Contact établi avec les directeurs d\'écoles. Aucun mouvement suspect.',
      incidentsSignalesLorsDeLaRonde: 0
    }
  ];

  public static getIncidents(): IncidentSecuritaireScolaire[] {
    const raw = localStorage.getItem(this.STORAGE_INCIDENTS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_INCIDENTS, JSON.stringify(this.incidentsInitiaux));
    return this.incidentsInitiaux;
  }

  public static enregistrerIncident(incident: Omit<IncidentSecuritaireScolaire, 'id' | 'codeSignalement' | 'dateHeure' | 'statutIntervention' | 'alerteTransmiseSG'>): IncidentSecuritaireScolaire {
    const list = this.getIncidents();
    const newId = `INC-2026-${String(list.length + 1).padStart(3, '0')}`;
    const code = `SEC-${incident.region.substring(0, 3).toUpperCase()}-2026-${String(list.length + 1).padStart(4, '0')}`;
    const item: IncidentSecuritaireScolaire = {
      ...incident,
      id: newId,
      codeSignalement: code,
      dateHeure: new Date().toISOString().replace('T', ' ').slice(0, 16),
      statutIntervention: 'ALERTE_EMISE',
      alerteTransmiseSG: true
    };
    list.unshift(item);
    localStorage.setItem(this.STORAGE_INCIDENTS, JSON.stringify(list));
    return item;
  }

  public static mettreAJourStatutIncident(
    id: string,
    statut: IncidentSecuritaireScolaire['statutIntervention'],
    force?: IncidentSecuritaireScolaire['forceInterventionMobilisee'],
    delai?: number
  ): boolean {
    const list = this.getIncidents();
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return false;
    list[idx].statutIntervention = statut;
    if (force) list[idx].forceInterventionMobilisee = force;
    if (delai) list[idx].delaiReponseMinutes = delai;
    localStorage.setItem(this.STORAGE_INCIDENTS, JSON.stringify(list));
    return true;
  }

  public static getAgents(): AgentSecuriteScolaire[] {
    const raw = localStorage.getItem(this.STORAGE_AGENTS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_AGENTS, JSON.stringify(this.agentsInitiaux));
    return this.agentsInitiaux;
  }

  public static getPatrouilles(): PatrouilleProgrammee[] {
    const raw = localStorage.getItem(this.STORAGE_PATROUILLES);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_PATROUILLES, JSON.stringify(this.patrouillesInitiales));
    return this.patrouillesInitiales;
  }

  public static getZonesVulnerabilite(): ZoneVulnerabiliteScolaire[] {
    return [
      {
        region: 'Tillabéri',
        niveauMenaceGlobale: 'ROUGE',
        nombreEtablissementsZone: 1840,
        nombreCloturesSecurisees: 512,
        tauxCouvertureGardiennage: 42,
        pointsChauds: ['Torodi', 'Ayorou', 'Banibangou', 'Mangaïzé'],
        mesuresSpecialesActives: ['Patrouilles FDS renforcées', 'Plan de continuité radio', 'Alerte SMS directe SG']
      },
      {
        region: 'Diffa',
        niveauMenaceGlobale: 'ORANGE',
        nombreEtablissementsZone: 920,
        nombreCloturesSecurisees: 340,
        tauxCouvertureGardiennage: 58,
        pointsChauds: ['Bosso', 'Toumour', 'Gueskérou'],
        mesuresSpecialesActives: ['Agents réservistes en poste', 'Clôtures barbelées', 'Point de contact gendarmerie 24/7']
      },
      {
        region: 'Tahoua',
        niveauMenaceGlobale: 'ORANGE',
        nombreEtablissementsZone: 2150,
        nombreCloturesSecurisees: 890,
        tauxCouvertureGardiennage: 51,
        pointsChauds: ['Tillia', 'Tassara', 'Bagaroua'],
        mesuresSpecialesActives: ['Patrouilles mixtes périodiques', 'Système d\'alerte communautaire']
      },
      {
        region: 'Maradi',
        niveauMenaceGlobale: 'JAUNE',
        nombreEtablissementsZone: 2980,
        nombreCloturesSecurisees: 1420,
        tauxCouvertureGardiennage: 67,
        pointsChauds: ['Madarounfa (bande frontière)', 'Guidan Roumdji'],
        mesuresSpecialesActives: ['Surveillance frontalière renforcée', 'Coordination avec vigiles agréés']
      },
      {
        region: 'Niamey',
        niveauMenaceGlobale: 'VERTE',
        nombreEtablissementsZone: 760,
        nombreCloturesSecurisees: 690,
        tauxCouvertureGardiennage: 92,
        pointsChauds: ['Rive Droite (Arrondissement 5)', 'Nord CEG 25'],
        mesuresSpecialesActives: ['Présence policière aux entrées/sorties', 'Vigiles permanents']
      }
    ];
  }
}
