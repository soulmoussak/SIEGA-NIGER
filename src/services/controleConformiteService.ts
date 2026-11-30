/**
 * SIGEA-MEN Niger - Service Métier 'Direction du Contrôle de la Conformité'
 * Audit de Conformité RH, Répertoire Réglementaire et Fiches d'Écart pour le Secrétariat Général.
 * Conforme à la Loi 2007-26 (Statut général Fonction Publique), Loi 98-12 (LOSEN),
 * Décret 2021-349/PRN/MEN et Arrêté 0117/MEN/SG.
 */

export interface DossierEnseignantConformite {
  id: string;
  matricule: string;
  nomComplet: string;
  corps: string;
  gradeActuel: string;
  etablissement: string;
  region: string;
  pieces: {
    diplomeAcademique: { present: boolean; dateValidation?: string; conforme: boolean; ref?: string; alerte?: string };
    diplomePedagogique: { present: boolean; dateValidation?: string; conforme: boolean; ref?: string; alerte?: string };
    arreteNomination: { present: boolean; dateValidation?: string; conforme: boolean; ref?: string; alerte?: string };
    arreteAffectationActuelle: { present: boolean; dateValidation?: string; conforme: boolean; ref?: string; alerte?: string };
    etatsDeService: { present: boolean; derniereMiseAJour?: string; conforme: boolean; alerte?: string };
    certificatNationalite: { present: boolean; conforme: boolean };
    casierJudiciaire: { present: boolean; dateDelivrance?: string; conforme: boolean; alerte?: string };
  };
  scoreConformite: number; // 0 à 100%
  statutGlobal: 'CONFORME' | 'PIECES_MANQUANTES' | 'PIECES_PERIMEES' | 'NON_CONFORME_CRITIQUE';
  derniereVerification: string;
  auditeurDcc: string;
  fichesEcartIds: string[];
}

export interface FicheEcartConformite {
  id: string;
  dateCreation: string;
  directionSectorielle: 'DRH' | 'DAF' | 'DEP' | 'DREN' | 'ETABLISSEMENTS';
  concerneMatricule?: string;
  agentConcerne?: string;
  titreEcart: string;
  texteJuridiqueViole: string;
  articleTexte: string;
  descriptionEcart: string;
  gravite: 'CRITIQUE' | 'MAJEURE' | 'MOYENNE' | 'MINEURE';
  mesureCorrectiveRequise: string;
  delaiRegularisationJours: number;
  statut: 'TRANSMIS_SG' | 'VISE_SG' | 'EN_REGULARISATION' | 'REGULARISE' | 'SANCTION_ENGAGEE';
  visaSecretaireGeneral?: {
    dateVisa: string;
    signataire: string;
    decision: 'APPROUVE_REGULARISATION' | 'CONVOCATION_COMMISSION' | 'GEL_TRAITEMENT';
    empreinteNumerique: string;
  };
}

export interface MatriceReglementaireActivite {
  id: string;
  codeDirection: 'DRH' | 'DAF' | 'DEP';
  nomDirection: string;
  missionFichePoste: string;
  activiteOperationnelle: string;
  textesApplicables: {
    referenceTexte: string;
    titre: string;
    articlesCles: string;
    exigenceLegale: string;
  }[];
  tauxConformiteConstaté: number; // en %
  statutAudit: 'CONFORME' | 'VULNERABILITE_DETECTEE' | 'NON_CONFORMITE_AVÉRÉE';
  dernierControle: string;
}

export class ControleConformiteService {
  private static STORAGE_DOSSIERS = 'sigea_dcc_dossiers_rh';
  private static STORAGE_FICHES = 'sigea_dcc_fiches_ecart';

  private static dossiersInitiaux: DossierEnseignantConformite[] = [
    {
      id: 'DOS-RH-2026-001',
      matricule: 'ENS-09482-NI',
      nomComplet: 'Ibrahim Ousmane Dan Mallam',
      corps: 'Professeur d\'Enseignement Secondaire (PES)',
      gradeActuel: '1er Échelon, Grade Principal',
      etablissement: 'Lycée Dan Baskoré (Maradi)',
      region: 'Maradi',
      pieces: {
        diplomeAcademique: { present: true, dateValidation: '2019-06-15', conforme: true, ref: 'Master Mathématiques UAM' },
        diplomePedagogique: { present: true, dateValidation: '2020-07-20', conforme: true, ref: 'CAPES ENS Niamey' },
        arreteNomination: { present: true, dateValidation: '2021-01-10', conforme: true, ref: 'Arrêté N°0412/MEN/DRH' },
        arreteAffectationActuelle: { present: true, dateValidation: '2023-09-01', conforme: true, ref: 'Note Serv N°2023-88' },
        etatsDeService: { present: true, derniereMiseAJour: '2025-10-15', conforme: true },
        certificatNationalite: { present: true, conforme: true },
        casierJudiciaire: { present: true, dateDelivrance: '2025-08-10', conforme: true }
      },
      scoreConformite: 100,
      statutGlobal: 'CONFORME',
      derniereVerification: '2026-02-14',
      auditeurDcc: 'Mme Zeinabou Mahamane (Inspectrice DCC)',
      fichesEcartIds: []
    },
    {
      id: 'DOS-RH-2026-002',
      matricule: 'ENS-11304-TI',
      nomComplet: 'Fatouma Souley Amadou',
      corps: 'Instituteur Titulaire (B2)',
      gradeActuel: '3e Échelon',
      etablissement: 'École Primaire Centre (Abalak, Tahoua)',
      region: 'Tahoua',
      pieces: {
        diplomeAcademique: { present: true, dateValidation: '2018-07-02', conforme: true, ref: 'BEPC Option Franco-Arabe' },
        diplomePedagogique: { present: false, conforme: false, alerte: 'CAP Instituteur manquant au dossier physique' },
        arreteNomination: { present: true, dateValidation: '2020-03-12', conforme: true, ref: 'Arrêté N°0189/MEN' },
        arreteAffectationActuelle: { present: true, dateValidation: '2022-10-01', conforme: true, ref: 'Affectation DREN-TA' },
        etatsDeService: { present: false, conforme: false, alerte: 'États de service non transmis depuis 2 ans' },
        certificatNationalite: { present: true, conforme: true },
        casierJudiciaire: { present: true, dateDelivrance: '2023-02-01', conforme: false, alerte: 'Casier expiré (> 2 ans)' }
      },
      scoreConformite: 58,
      statutGlobal: 'PIECES_MANQUANTES',
      derniereVerification: '2026-03-01',
      auditeurDcc: 'M. Harouna Saidou (Auditeur DCC)',
      fichesEcartIds: ['FEC-2026-001']
    },
    {
      id: 'DOS-RH-2026-003',
      matricule: 'ENS-08219-DF',
      nomComplet: 'Boubacar Adamou Garba',
      corps: 'Professeur de Collège (PC)',
      gradeActuel: '2e Échelon',
      etablissement: 'CES Franco-Arabe (Diffa Commune)',
      region: 'Diffa',
      pieces: {
        diplomeAcademique: { present: true, dateValidation: '2016-09-12', conforme: true, ref: 'Licence Lettres Modernes' },
        diplomePedagogique: { present: true, dateValidation: '2017-06-30', conforme: true, ref: 'CEAP Lettres' },
        arreteNomination: { present: true, dateValidation: '2018-01-20', conforme: true, ref: 'Arrêté N°0032/MEN' },
        arreteAffectationActuelle: { present: false, conforme: false, alerte: 'Affectation physique non concordante avec SIGEA' },
        etatsDeService: { present: true, derniereMiseAJour: '2024-06-30', conforme: false, alerte: 'Absence d\'évaluation annuelle par le chef d\'établissement' },
        certificatNationalite: { present: true, conforme: true },
        casierJudiciaire: { present: false, conforme: false, alerte: 'Bulletin n°3 absent' }
      },
      scoreConformite: 50,
      statutGlobal: 'NON_CONFORME_CRITIQUE',
      derniereVerification: '2026-03-12',
      auditeurDcc: 'Mme Zeinabou Mahamane (Inspectrice DCC)',
      fichesEcartIds: ['FEC-2026-002']
    },
    {
      id: 'DOS-RH-2026-004',
      matricule: 'ENS-14552-AY',
      nomComplet: 'Aïchatou Mounkaila Ali',
      corps: 'Instituteur Adjoint (C1)',
      gradeActuel: '1er Échelon',
      etablissement: 'Complexe Scolaire Sabon Gari (Agadez)',
      region: 'Agadez',
      pieces: {
        diplomeAcademique: { present: true, dateValidation: '2021-08-10', conforme: true, ref: 'BEPC Général' },
        diplomePedagogique: { present: true, dateValidation: '2022-07-15', conforme: true, ref: 'CFEN Écoles Normales' },
        arreteNomination: { present: true, dateValidation: '2023-01-05', conforme: true, ref: 'Arrêté N°0811/MEN' },
        arreteAffectationActuelle: { present: true, dateValidation: '2024-09-15', conforme: true, ref: 'Arrêté DREN-AGZ' },
        etatsDeService: { present: true, derniereMiseAJour: '2025-11-20', conforme: true },
        certificatNationalite: { present: true, conforme: true },
        casierJudiciaire: { present: true, dateDelivrance: '2024-04-12', conforme: false, alerte: 'Casier judiciaire périmé (validité légale 1 an)' }
      },
      scoreConformite: 85,
      statutGlobal: 'PIECES_PERIMEES',
      derniereVerification: '2026-03-20',
      auditeurDcc: 'M. Abdoulkarim Saley (Inspecteur DCC)',
      fichesEcartIds: ['FEC-2026-003']
    }
  ];

  private static fichesEcartInitiales: FicheEcartConformite[] = [
    {
      id: 'FEC-2026-001',
      dateCreation: '2026-03-01',
      directionSectorielle: 'DRH',
      concerneMatricule: 'ENS-11304-TI',
      agentConcerne: 'Fatouma Souley Amadou (Tahoua)',
      titreEcart: 'Défaut de diplôme pédagogique certifié & états de service caducs',
      texteJuridiqueViole: 'Décret N° 2024-042/PRN/MEN portant statuts particuliers des corps de l\'Éducation',
      articleTexte: 'Article 18 (Exigibilité du CAP avant avancement au 3e échelon)',
      descriptionEcart: 'L\'agente a bénéficié d\'un passage d\'échelon sans intégration au dossier du diplôme professionnel certifié conforme, violant l\'ordonnancement réglementaire.',
      gravite: 'MAJEURE',
      mesureCorrectiveRequise: 'Sommation d\'apport du diplôme authentifié sous 30 jours et actualisation des états de service avec avis de l\'IEP.',
      delaiRegularisationJours: 30,
      statut: 'VISE_SG',
      visaSecretaireGeneral: {
        dateVisa: '2026-03-05',
        signataire: 'Dr. Maman Salissou, Secrétaire Général MEN',
        decision: 'APPROUVE_REGULARISATION',
        empreinteNumerique: 'SHA256-DCC-SG-2026-9812401-OK'
      }
    },
    {
      id: 'FEC-2026-002',
      dateCreation: '2026-03-12',
      directionSectorielle: 'DRH',
      concerneMatricule: 'ENS-08219-DF',
      agentConcerne: 'Boubacar Adamou Garba (Diffa)',
      titreEcart: 'Incohérence manifeste entre affectation terrain et arrêté ministériel',
      texteJuridiqueViole: 'Loi N° 2007-26 portant statut général des fonctionnaires de l\'État',
      articleTexte: 'Article 44 (Affectation régulière et droit au poste)',
      descriptionEcart: 'L\'enseignant émarge dans un CES à Diffa alors que son dernier arrêté officiel l\'assignait à la DREN Maradi. Déplacement sans visa ministériel ni avis de la CAP.',
      gravite: 'CRITIQUE',
      mesureCorrectiveRequise: 'Régularisation immédiate par arrêté ministériel ou réintégration dans la structure d\'origine, avec audition de la DREN.',
      delaiRegularisationJours: 15,
      statut: 'TRANSMIS_SG'
    },
    {
      id: 'FEC-2026-003',
      dateCreation: '2026-03-20',
      directionSectorielle: 'DRH',
      concerneMatricule: 'ENS-14552-AY',
      agentConcerne: 'Aïchatou Mounkaila Ali (Agadez)',
      titreEcart: 'Casier judiciaire non renouvelé dans le dossier administratif',
      texteJuridiqueViole: 'Loi N° 2007-26',
      articleTexte: 'Article 12 (Conditions de moralité et mise à jour des pièces)',
      descriptionEcart: 'Dépassement de la durée légale de validité du bulletin N°3.',
      gravite: 'MINEURE',
      mesureCorrectiveRequise: 'Production du certificat de casier judiciaire datant de moins de 3 mois.',
      delaiRegularisationJours: 45,
      statut: 'EN_REGULARISATION'
    }
  ];

  public static getDossiers(): DossierEnseignantConformite[] {
    const raw = localStorage.getItem(this.STORAGE_DOSSIERS);
    if (!raw) {
      localStorage.setItem(this.STORAGE_DOSSIERS, JSON.stringify(this.dossiersInitiaux));
      return this.dossiersInitiaux;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.dossiersInitiaux;
    }
  }

  public static saveDossiers(dossiers: DossierEnseignantConformite[]): void {
    localStorage.setItem(this.STORAGE_DOSSIERS, JSON.stringify(dossiers));
  }

  public static getFichesEcart(): FicheEcartConformite[] {
    const raw = localStorage.getItem(this.STORAGE_FICHES);
    if (!raw) {
      localStorage.setItem(this.STORAGE_FICHES, JSON.stringify(this.fichesEcartInitiales));
      return this.fichesEcartInitiales;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.fichesEcartInitiales;
    }
  }

  public static saveFichesEcart(fiches: FicheEcartConformite[]): void {
    localStorage.setItem(this.STORAGE_FICHES, JSON.stringify(fiches));
  }

  public static addFicheEcart(fiche: Omit<FicheEcartConformite, 'id' | 'dateCreation'>): FicheEcartConformite {
    const fiches = this.getFichesEcart();
    const newId = `FEC-2026-${String(fiches.length + 1).padStart(3, '0')}`;
    const newFiche: FicheEcartConformite = {
      ...fiche,
      id: newId,
      dateCreation: new Date().toISOString().slice(0, 10)
    };
    fiches.unshift(newFiche);
    this.saveFichesEcart(fiches);
    return newFiche;
  }

  public static viserFicheParSG(
    ficheId: string,
    decision: 'APPROUVE_REGULARISATION' | 'CONVOCATION_COMMISSION' | 'GEL_TRAITEMENT',
    signataire: string
  ): boolean {
    const fiches = this.getFichesEcart();
    const index = fiches.findIndex(f => f.id === ficheId);
    if (index === -1) return false;

    const hash = 'SHA256-SG-MEN-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + Date.now().toString(36).toUpperCase();
    fiches[index].statut = 'VISE_SG';
    fiches[index].visaSecretaireGeneral = {
      dateVisa: new Date().toISOString().slice(0, 10),
      signataire,
      decision,
      empreinteNumerique: hash
    };
    this.saveFichesEcart(fiches);
    return true;
  }

  public static getMatriceReglementaire(): MatriceReglementaireActivite[] {
    return [
      {
        id: 'MAT-DRH-01',
        codeDirection: 'DRH',
        nomDirection: 'Direction des Ressources Humaines',
        missionFichePoste: 'Gestion des carrières, titularisation, avancement et affectations des personnels enseignants et administratifs',
        activiteOperationnelle: 'Élaboration des arrêtés de nomination et d\'affectation inter-régionale',
        textesApplicables: [
          {
            referenceTexte: 'Loi N° 2007-26',
            titre: 'Statut Général de la Fonction Publique',
            articlesCles: 'Articles 14, 22 et 44',
            exigenceLegale: 'Consultation obligatoire des CAP, vérification de conformité des diplômes et interdiction d\'affectation sans poste vacant certifié'
          },
          {
            referenceTexte: 'Décret N° 2024-042/PRN/MEN',
            titre: 'Statuts particuliers du cadre de l\'Enseignement',
            articlesCles: 'Articles 12 à 30',
            exigenceLegale: 'Respect des conditions d\'ancienneté et de qualification pédagogique (CEAP, CAP, CAPES)'
          }
        ],
        tauxConformiteConstaté: 88,
        statutAudit: 'VULNERABILITE_DETECTEE',
        dernierControle: '2026-03-10'
      },
      {
        id: 'MAT-DAF-01',
        codeDirection: 'DAF',
        nomDirection: 'Direction des Affaires Financières et du Matériel',
        missionFichePoste: 'Exécution du budget ministériel, ordonnancement des dépenses, passation des marchés de fournitures et cantines',
        activiteOperationnelle: 'Engagement des bons de commande et liquidation des prestations scolaires',
        textesApplicables: [
          {
            referenceTexte: 'Décret N° 2016-641/PRN/PM/MEF',
            titre: 'Code des Marchés Publics et des Délégations de Service Public',
            articlesCles: 'Articles 35, 48 et 82',
            exigenceLegale: 'Publicité obligatoire des appels d\'offres, seuils de dispense et certification du service fait par le magasinier central'
          },
          {
            referenceTexte: 'Loi Organique N° 2012-09',
            titre: 'Loi Relative aux Lois de Finances (LOLF)',
            articlesCles: 'Articles 18 et 64',
            exigenceLegale: 'Respect des plafonds par programme ministériel et interdiction de virer des crédits d\'investissement vers le fonctionnement'
          }
        ],
        tauxConformiteConstaté: 94,
        statutAudit: 'CONFORME',
        dernierControle: '2026-03-14'
      },
      {
        id: 'MAT-DEP-01',
        codeDirection: 'DEP',
        nomDirection: 'Direction des Études et de la Programmation',
        missionFichePoste: 'Planification stratégique, production de l\'annuaire statistique national, carte scolaire et allocation des ressources',
        activiteOperationnelle: 'Consolidation des données scolaires des 8 régions et publication des ratios officiels',
        textesApplicables: [
          {
            referenceTexte: 'Loi N° 98-12 modifiée (LOSEN)',
            titre: 'Loi d\'Orientation du Système Éducatif Nigérien',
            articlesCles: 'Articles 8, 15 et 29',
            exigenceLegale: 'Objectif de scolarisation universelle jusqu\'à 16 ans, respect de la carte scolaire nationale et ratios max de 50 élèves par division'
          },
          {
            referenceTexte: 'Arrêté N° 0117/MEN/SG',
            titre: 'Attributions et organisation de la DEP',
            articlesCles: 'Articles 4 à 9',
            exigenceLegale: 'Publication de l\'annuaire statistique avant le 31 janvier de l\'année académique en cours'
          }
        ],
        tauxConformiteConstaté: 91,
        statutAudit: 'CONFORME',
        dernierControle: '2026-03-08'
      }
    ];
  }
}
