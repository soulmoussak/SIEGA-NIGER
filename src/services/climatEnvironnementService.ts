/**
 * SIGEA-MEN Niger - Service Métier 'Gestion de l'Environnement et Climat Scolaire' (GECS)
 * Suivi des projets de reforestation scolaire (Opération 'Une école, un bosquet'),
 * installations solaires photovoltaïques, gestion et valorisation des déchets,
 * et tableau de bord du bilan carbone des infrastructures scolaires par région.
 */

export interface ProjetReforestationScolaire {
  id: string;
  codeProjet: string;
  nomProjet: string;
  etablissement: string;
  region: string;
  commune: string;
  essencesPlantees: string[]; // ex: Neem, Acacia Sénégal, Manguier, Moringa, Baobab
  nombreArbresPlantes: number;
  nombreArbresSurvie: number;
  tauxSurviePct: number;
  surfaceReboiseeHectares: number;
  systemeArrosage: 'FORAGE_SOLAIRE' | 'PUITS_MANUEL' | 'EAUX_PLUVIALES_RECUP' | 'RESEAU_SEEN';
  dateLancement: string;
  partenaireAppui?: string; // ex: Grande Muraille Verte, PAM, UNICEF, ONG Sahel Vert
  statut: 'EN_COURS' | 'REUSSI' | 'VULNERABLE_STRESS_HYDRIQUE';
}

export interface EquipementSolaireEtablissement {
  id: string;
  etablissement: string;
  region: string;
  puissanceInstalleeKwc: number;
  nombrePanneaux: number;
  batteriesStockageKwh: number;
  usagesAlimentes: ('ECLAIRAGE_CLASSES' | 'POMPAGE_EAU_POTABLE' | 'SALLE_INFORMATIQUE' | 'CANTINE_CONSERVATION')[];
  dateInstallation: string;
  etatFonctionnement: 'OPERATIONNEL' | 'MAINTENANCE_REQUISE' | 'HORS_SERVICE';
  economieGazFcfaMois: number;
  reductionCo2TonnesAn: number;
}

export interface MaintenanceSolaireItem {
  id: string;
  codeMaintenance: string;
  etablissement: string;
  region: string;
  puissanceInstalleeKwc: number;
  typeIntervention:
    | 'DEPOUSSIERAGE_PANNEAUX'
    | 'CONTROLE_BATTERIES'
    | 'INSPECTION_ONDULEUR_MPPT'
    | 'VERIFICATION_CABLAGE_TERRE'
    | 'MAINTENANCE_PREVENTIVE_COMPLETE';
  frequence: 'MENSUELLE' | 'TRIMESTRIELLE' | 'SEMESTRIELLE';
  technicienAssigne: string;
  structureResponsable: string;
  dateDerniereVisite: string;
  dateProchaineVisite: string;
  statut: 'PLANIFIEE' | 'EN_COURS' | 'EFFECTUEE' | 'EN_RETARD';
  priorite: 'NORMALE' | 'ELEVEE' | 'CRITIQUE';
  observations?: string;
  tauxRendementApresInterventionPct?: number;
}

export interface GestionDechetsScolaire {
  id: string;
  etablissement: string;
  region: string;
  typeTriPratique: ('PLASTIQUE_RECYCLAGE' | 'COMPOSTAGE_DECHETS_CANTINE' | 'PAPIER_CARTON')[];
  quantiteCompostKgMois: number;
  potagerScolaireAlimente: boolean;
  bacsTriInstalles: number;
  sensibilisationElevesEffectuee: boolean;
}

export interface BilanCarboneRegional {
  region: string;
  nombreEtablissementsSuivis: number;
  emissionsTotalesTonnesCo2eq: number;
  emissionsEviteesSolaireTonnes: number;
  absorptionCarboneArbresTonnes: number;
  soldeNetTonnesCo2eq: number;
  indiceVerdissementScolaire: number; // sur 100
  rangNational: number;
}

export interface AuditEnergetiqueEtablissement {
  id: string;
  codeAudit: string;
  etablissement: string;
  region: string;
  commune: string;
  sourceEnergiePrincipale: 'RESEAU_NIGELEC' | 'GROUPE_ELECTROGENE' | 'SOLAIRE_AUTONOME' | 'SANS_ELECTRICITE';
  consommationMensuelleKwh: number;
  factureMensuelleFcfa: number;
  carburantGroupeLitresMois: number;
  puissanceSouscriteKva: number;
  equipementsEnergivores: string[];
  potentielSolaireKwcRecommande: number;
  devisEstimeSolaireFcfa: number;
  reductionEmpreinteCo2TonnesAn: number;
  statutRecommandation: 'URGENT_SOLAIRE' | 'OPTIMISATION_USAGE' | 'CONFORME_ECO';
  dateAudit: string;
  auditeurNom: string;
}

export class ClimatEnvironnementService {
  private static STORAGE_REFOREST = 'sigea_gecs_reforestation';
  private static STORAGE_SOLAIRE = 'sigea_gecs_solaire';
  private static STORAGE_DECHETS = 'sigea_gecs_dechets';

  private static reforestInitiaux: ProjetReforestationScolaire[] = [
    {
      id: 'REF-2026-001',
      codeProjet: 'BOSQUET-TIL-01',
      nomProjet: 'Bosquet Scolaire Ceinture Verte Torodi',
      etablissement: 'Complexe Scolaire Torodi Centre',
      region: 'Tillabéri',
      commune: 'Torodi',
      essencesPlantees: ['Acacia Sénégal (Gommier)', 'Neem', 'Moringa'],
      nombreArbresPlantes: 1200,
      nombreArbresSurvie: 1040,
      tauxSurviePct: 86.6,
      surfaceReboiseeHectares: 1.5,
      systemeArrosage: 'FORAGE_SOLAIRE',
      dateLancement: '2025-07-10',
      partenaireAppui: 'Projet Grande Muraille Verte',
      statut: 'EN_COURS'
    },
    {
      id: 'REF-2026-002',
      codeProjet: 'BOSQUET-MAR-04',
      nomProjet: 'Verger Éducatif & Brise-Vent Dan Baskoré',
      etablissement: 'Lycée Dan Baskoré (Maradi)',
      region: 'Maradi',
      commune: 'Maradi Ville',
      essencesPlantees: ['Manguier greffé', 'Citronnier', 'Goyavier', 'Eucalyptus'],
      nombreArbresPlantes: 850,
      nombreArbresSurvie: 780,
      tauxSurviePct: 91.7,
      surfaceReboiseeHectares: 2.0,
      systemeArrosage: 'FORAGE_SOLAIRE',
      dateLancement: '2024-08-03',
      partenaireAppui: 'ONG Sahel Éco-Éducation',
      statut: 'REUSSI'
    },
    {
      id: 'REF-2026-003',
      codeProjet: 'BOSQUET-DIF-02',
      nomProjet: 'Fixation des Dunes Scolaires Mainé-Soroa',
      etablissement: 'CES Mainé-Soroa',
      region: 'Diffa',
      commune: 'Mainé-Soroa',
      essencesPlantees: ['Balanites aegyptiaca', 'Acacia raddiana', 'Prosopis'],
      nombreArbresPlantes: 1500,
      nombreArbresSurvie: 1100,
      tauxSurviePct: 73.3,
      surfaceReboiseeHectares: 2.5,
      systemeArrosage: 'EAUX_PLUVIALES_RECUP',
      dateLancement: '2025-06-25',
      partenaireAppui: 'Programme PAM / Résilience',
      statut: 'VULNERABLE_STRESS_HYDRIQUE'
    }
  ];

  private static solaireInitiaux: EquipementSolaireEtablissement[] = [
    {
      id: 'SOL-2026-001',
      etablissement: 'Lycée Dan Baskoré (Maradi)',
      region: 'Maradi',
      puissanceInstalleeKwc: 15.4,
      nombrePanneaux: 48,
      batteriesStockageKwh: 30,
      usagesAlimentes: ['ECLAIRAGE_CLASSES', 'SALLE_INFORMATIQUE', 'POMPAGE_EAU_POTABLE'],
      dateInstallation: '2024-11-15',
      etatFonctionnement: 'OPERATIONNEL',
      economieGazFcfaMois: 350000,
      reductionCo2TonnesAn: 18.2
    },
    {
      id: 'SOL-2026-002',
      etablissement: 'CES Torodi',
      region: 'Tillabéri',
      puissanceInstalleeKwc: 8.5,
      nombrePanneaux: 26,
      batteriesStockageKwh: 15,
      usagesAlimentes: ['ECLAIRAGE_CLASSES', 'POMPAGE_EAU_POTABLE'],
      dateInstallation: '2025-03-20',
      etatFonctionnement: 'OPERATIONNEL',
      economieGazFcfaMois: 195000,
      reductionCo2TonnesAn: 9.8
    },
    {
      id: 'SOL-2026-003',
      etablissement: 'Complexe Scolaire Bosso Centre',
      region: 'Diffa',
      puissanceInstalleeKwc: 6.0,
      nombrePanneaux: 18,
      batteriesStockageKwh: 10,
      usagesAlimentes: ['ECLAIRAGE_CLASSES', 'POMPAGE_EAU_POTABLE'],
      dateInstallation: '2023-12-10',
      etatFonctionnement: 'MAINTENANCE_REQUISE',
      economieGazFcfaMois: 120000,
      reductionCo2TonnesAn: 6.5
    }
  ];

  private static dechetsInitiaux: GestionDechetsScolaire[] = [
    {
      id: 'DEC-2026-001',
      etablissement: 'Lycée Kassaï Niamey',
      region: 'Niamey',
      typeTriPratique: ['PLASTIQUE_RECYCLAGE', 'PAPIER_CARTON', 'COMPOSTAGE_DECHETS_CANTINE'],
      quantiteCompostKgMois: 420,
      potagerScolaireAlimente: true,
      bacsTriInstalles: 18,
      sensibilisationElevesEffectuee: true
    },
    {
      id: 'DEC-2026-002',
      etablissement: 'École Primaire Château 1',
      region: 'Niamey',
      typeTriPratique: ['COMPOSTAGE_DECHETS_CANTINE', 'PLASTIQUE_RECYCLAGE'],
      quantiteCompostKgMois: 210,
      potagerScolaireAlimente: true,
      bacsTriInstalles: 12,
      sensibilisationElevesEffectuee: true
    }
  ];

  public static getProjetsReforestation(): ProjetReforestationScolaire[] {
    const raw = localStorage.getItem(this.STORAGE_REFOREST);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_REFOREST, JSON.stringify(this.reforestInitiaux));
    return this.reforestInitiaux;
  }

  public static ajouterProjetReforestation(p: Omit<ProjetReforestationScolaire, 'id' | 'codeProjet' | 'tauxSurviePct'>): ProjetReforestationScolaire {
    const list = this.getProjetsReforestation();
    const newId = `REF-2026-${String(list.length + 1).padStart(3, '0')}`;
    const code = `BOSQUET-${p.region.substring(0, 3).toUpperCase()}-${String(list.length + 1).padStart(2, '0')}`;
    const tx = p.nombreArbresPlantes > 0 ? Number(((p.nombreArbresSurvie / p.nombreArbresPlantes) * 100).toFixed(1)) : 0;
    const item: ProjetReforestationScolaire = {
      ...p,
      id: newId,
      codeProjet: code,
      tauxSurviePct: tx
    };
    list.unshift(item);
    localStorage.setItem(this.STORAGE_REFOREST, JSON.stringify(list));
    return item;
  }

  public static getEquipementsSolaires(): EquipementSolaireEtablissement[] {
    const raw = localStorage.getItem(this.STORAGE_SOLAIRE);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_SOLAIRE, JSON.stringify(this.solaireInitiaux));
    return this.solaireInitiaux;
  }

  public static getGestionDechets(): GestionDechetsScolaire[] {
    const raw = localStorage.getItem(this.STORAGE_DECHETS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_DECHETS, JSON.stringify(this.dechetsInitiaux));
    return this.dechetsInitiaux;
  }

  public static getBilanCarboneParRegion(): BilanCarboneRegional[] {
    return [
      {
        region: 'Maradi',
        nombreEtablissementsSuivis: 412,
        emissionsTotalesTonnesCo2eq: 1240,
        emissionsEviteesSolaireTonnes: 450,
        absorptionCarboneArbresTonnes: 320,
        soldeNetTonnesCo2eq: 470,
        indiceVerdissementScolaire: 82,
        rangNational: 1
      },
      {
        region: 'Tillabéri',
        nombreEtablissementsSuivis: 295,
        emissionsTotalesTonnesCo2eq: 980,
        emissionsEviteesSolaireTonnes: 310,
        absorptionCarboneArbresTonnes: 260,
        soldeNetTonnesCo2eq: 410,
        indiceVerdissementScolaire: 76,
        rangNational: 2
      },
      {
        region: 'Tahoua',
        nombreEtablissementsSuivis: 330,
        emissionsTotalesTonnesCo2eq: 1100,
        emissionsEviteesSolaireTonnes: 280,
        absorptionCarboneArbresTonnes: 210,
        soldeNetTonnesCo2eq: 610,
        indiceVerdissementScolaire: 69,
        rangNational: 3
      },
      {
        region: 'Niamey',
        nombreEtablissementsSuivis: 240,
        emissionsTotalesTonnesCo2eq: 1850,
        emissionsEviteesSolaireTonnes: 490,
        absorptionCarboneArbresTonnes: 180,
        soldeNetTonnesCo2eq: 1180,
        indiceVerdissementScolaire: 64,
        rangNational: 4
      },
      {
        region: 'Zinder',
        nombreEtablissementsSuivis: 350,
        emissionsTotalesTonnesCo2eq: 1190,
        emissionsEviteesSolaireTonnes: 260,
        absorptionCarboneArbresTonnes: 240,
        soldeNetTonnesCo2eq: 690,
        indiceVerdissementScolaire: 68,
        rangNational: 5
      },
      {
        region: 'Dosso',
        nombreEtablissementsSuivis: 280,
        emissionsTotalesTonnesCo2eq: 890,
        emissionsEviteesSolaireTonnes: 210,
        absorptionCarboneArbresTonnes: 190,
        soldeNetTonnesCo2eq: 490,
        indiceVerdissementScolaire: 71,
        rangNational: 6
      },
      {
        region: 'Diffa',
        nombreEtablissementsSuivis: 145,
        emissionsTotalesTonnesCo2eq: 520,
        emissionsEviteesSolaireTonnes: 140,
        absorptionCarboneArbresTonnes: 110,
        soldeNetTonnesCo2eq: 270,
        indiceVerdissementScolaire: 61,
        rangNational: 7
      },
      {
        region: 'Agadez',
        nombreEtablissementsSuivis: 110,
        emissionsTotalesTonnesCo2eq: 610,
        emissionsEviteesSolaireTonnes: 190,
        absorptionCarboneArbresTonnes: 75,
        soldeNetTonnesCo2eq: 345,
        indiceVerdissementScolaire: 58,
        rangNational: 8
      }
    ];
  }

  public static getReforestations(): ProjetReforestationScolaire[] {
    return this.getProjetsReforestation();
  }

  public static ajouterReforestation(p: ProjetReforestationScolaire): ProjetReforestationScolaire {
    const list = this.getProjetsReforestation();
    list.unshift(p);
    localStorage.setItem(this.STORAGE_REFOREST, JSON.stringify(list));
    return p;
  }

  public static getBilanCarboneRegional(): BilanCarboneRegional[] {
    return this.getBilanCarboneParRegion();
  }

  // --- SOUS-MODULE AUDIT ÉNERGÉTIQUE & ÉCO-RESPONSABLE ---
  private static STORAGE_AUDITS_ENERGIE = 'sigea_gecs_audits_energie_v1';

  private static auditsInitiaux: AuditEnergetiqueEtablissement[] = [
    {
      id: 'AUD-ENE-001',
      codeAudit: 'AUD-NRG-NIA-01',
      etablissement: 'Lycée Issa Korombé (Niamey)',
      region: 'Niamey',
      commune: 'Niamey 1',
      sourceEnergiePrincipale: 'RESEAU_NIGELEC',
      consommationMensuelleKwh: 3850,
      factureMensuelleFcfa: 495000,
      carburantGroupeLitresMois: 120,
      puissanceSouscriteKva: 30,
      equipementsEnergivores: ['48 ventilateurs de plafond', 'Salle info 35 PC', 'Éclairage néon vétuste'],
      potentielSolaireKwcRecommande: 15.0,
      devisEstimeSolaireFcfa: 12500000,
      reductionEmpreinteCo2TonnesAn: 18.2,
      statutRecommandation: 'URGENT_SOLAIRE',
      dateAudit: '2026-02-18',
      auditeurNom: 'Ing. Ibrahim Mounkaila (DREP Énergie)'
    },
    {
      id: 'AUD-ENE-002',
      codeAudit: 'AUD-NRG-MAR-02',
      etablissement: 'CES Sabon Gari (Maradi)',
      region: 'Maradi',
      commune: 'Maradi Ville',
      sourceEnergiePrincipale: 'GROUPE_ELECTROGENE',
      consommationMensuelleKwh: 1200,
      factureMensuelleFcfa: 0,
      carburantGroupeLitresMois: 450,
      puissanceSouscriteKva: 15,
      equipementsEnergivores: ['Groupe diesel 15 kVA continu', 'Pompe immergée puits'],
      potentielSolaireKwcRecommande: 8.5,
      devisEstimeSolaireFcfa: 7800000,
      reductionEmpreinteCo2TonnesAn: 14.5,
      statutRecommandation: 'URGENT_SOLAIRE',
      dateAudit: '2026-03-04',
      auditeurNom: 'M. Ousmane Salifou (Auditeur MEN/GECS)'
    },
    {
      id: 'AUD-ENE-003',
      codeAudit: 'AUD-NRG-TIL-03',
      etablissement: 'CEG 2 Torodi (Tillabéri)',
      region: 'Tillabéri',
      commune: 'Torodi',
      sourceEnergiePrincipale: 'SOLAIRE_AUTONOME',
      consommationMensuelleKwh: 950,
      factureMensuelleFcfa: 0,
      carburantGroupeLitresMois: 0,
      puissanceSouscriteKva: 10,
      equipementsEnergivores: ['Pompe solaire 3 kW', 'Éclairage LED basse consommation'],
      potentielSolaireKwcRecommande: 3.0,
      devisEstimeSolaireFcfa: 2500000,
      reductionEmpreinteCo2TonnesAn: 8.9,
      statutRecommandation: 'CONFORME_ECO',
      dateAudit: '2026-03-12',
      auditeurNom: 'Mme Halima Garba (Point Focal Climat DREN)'
    }
  ];

  public static getAuditsEnergetiques(): AuditEnergetiqueEtablissement[] {
    const raw = localStorage.getItem(this.STORAGE_AUDITS_ENERGIE);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_AUDITS_ENERGIE, JSON.stringify(this.auditsInitiaux));
    return this.auditsInitiaux;
  }

  public static ajouterAuditEnergetique(audit: AuditEnergetiqueEtablissement): void {
    const list = this.getAuditsEnergetiques();
    list.unshift(audit);
    localStorage.setItem(this.STORAGE_AUDITS_ENERGIE, JSON.stringify(list));
  }

  private static STORAGE_MAINTENANCE_SOLAIRE = 'sigea_gecs_maintenance_solaire_v1';

  private static maintenancesInitiales: MaintenanceSolaireItem[] = [
    {
      id: 'MNT-SOL-001',
      codeMaintenance: 'MNT-SOL-MAR-01',
      etablissement: 'Lycée Dan Baskoré (Maradi)',
      region: 'Maradi',
      puissanceInstalleeKwc: 15.4,
      typeIntervention: 'DEPOUSSIERAGE_PANNEAUX',
      frequence: 'MENSUELLE',
      technicienAssigne: 'M. Harouna Chaibou (Technicien Énergie DREN Maradi)',
      structureResponsable: 'Cellule Énergie & Équipements DREN Maradi',
      dateDerniereVisite: '2026-02-15',
      dateProchaineVisite: '2026-03-30',
      statut: 'PLANIFIEE',
      priorite: 'ELEVEE',
      observations: 'Saison des vents de sable / Harmattan. Nécessité d\'un nettoyage bi-hebdomadaire des 48 capteurs.',
      tauxRendementApresInterventionPct: 94.5
    },
    {
      id: 'MNT-SOL-002',
      codeMaintenance: 'MNT-SOL-TIL-02',
      etablissement: 'CES Torodi',
      region: 'Tillabéri',
      puissanceInstalleeKwc: 8.5,
      typeIntervention: 'CONTROLE_BATTERIES',
      frequence: 'TRIMESTRIELLE',
      technicienAssigne: 'M. Boureima Souley (Expert Solaire Partenaire Plan/MEN)',
      structureResponsable: 'Équipe Maintenance Sahélienne',
      dateDerniereVisite: '2026-01-10',
      dateProchaineVisite: '2026-04-10',
      statut: 'EN_COURS',
      priorite: 'NORMALE',
      observations: 'Contrôle de la tension des batteries gel et équilibrage des cellules de stockage 15 kWh.',
      tauxRendementApresInterventionPct: 91.0
    },
    {
      id: 'MNT-SOL-003',
      codeMaintenance: 'MNT-SOL-DIF-03',
      etablissement: 'École Primaire Diffa Centre 1',
      region: 'Diffa',
      puissanceInstalleeKwc: 4.8,
      typeIntervention: 'INSPECTION_ONDULEUR_MPPT',
      frequence: 'SEMESTRIELLE',
      technicienAssigne: 'M. Ali Maina (Ingénieur TICE/Énergie Diffa)',
      structureResponsable: 'Service Technique Départemental Diffa',
      dateDerniereVisite: '2025-11-20',
      dateProchaineVisite: '2026-03-25',
      statut: 'EN_RETARD',
      priorite: 'CRITIQUE',
      observations: 'Voyant défaut sur l\'onduleur hybride 5 kVA suite à un orage sec. Visite d\'urgence requise.',
      tauxRendementApresInterventionPct: 68.0
    },
    {
      id: 'MNT-SOL-004',
      codeMaintenance: 'MNT-SOL-NIA-04',
      etablissement: 'CES Franco-Arabe Niamey',
      region: 'Niamey',
      puissanceInstalleeKwc: 6.2,
      typeIntervention: 'MAINTENANCE_PREVENTIVE_COMPLETE',
      frequence: 'TRIMESTRIELLE',
      technicienAssigne: 'Mme Zeinabou Mahamane (Point Focal Solaire DREN Niamey)',
      structureResponsable: 'Direction des Infrastructures Scolaires MEN',
      dateDerniereVisite: '2026-03-05',
      dateProchaineVisite: '2026-06-05',
      statut: 'EFFECTUEE',
      priorite: 'NORMALE',
      observations: 'Resserrage des cosses, contrôle parafoudre et mise à terre conforme (résistance 4.8 Ohms).',
      tauxRendementApresInterventionPct: 98.2
    }
  ];

  public static getMaintenancesSolaires(): MaintenanceSolaireItem[] {
    const raw = localStorage.getItem(this.STORAGE_MAINTENANCE_SOLAIRE);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_MAINTENANCE_SOLAIRE, JSON.stringify(this.maintenancesInitiales));
    return this.maintenancesInitiales;
  }

  public static ajouterMaintenanceSolaire(item: MaintenanceSolaireItem): void {
    const list = this.getMaintenancesSolaires();
    list.unshift(item);
    localStorage.setItem(this.STORAGE_MAINTENANCE_SOLAIRE, JSON.stringify(list));
  }

  public static marquerMaintenanceEffectuee(
    id: string,
    observations: string,
    rendement: number
  ): MaintenanceSolaireItem | null {
    const list = this.getMaintenancesSolaires();
    const target = list.find((m) => m.id === id);
    if (!target) return null;

    target.statut = 'EFFECTUEE';
    target.dateDerniereVisite = new Date().toISOString().split('T')[0];
    if (observations) target.observations = observations;
    if (rendement) target.tauxRendementApresInterventionPct = rendement;

    localStorage.setItem(this.STORAGE_MAINTENANCE_SOLAIRE, JSON.stringify(list));
    return target;
  }
}

