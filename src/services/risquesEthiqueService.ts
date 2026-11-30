/**
 * SIGEA-MEN Niger - Service Métier 'Direction du Contrôle des Risques et Éthique' (DCRE)
 * Matrice des risques opérationnels inter-services, base de données de signalement d'incidents
 * éthiques pour les agents (canal d'alerte déontologique), et auto-évaluation de la culture organisationnelle.
 */

export interface RisqueOperationnelInterServices {
  id: string;
  codeRisque: string;
  directionsImpactees: ('DRH' | 'DAF' | 'DEP' | 'DREN' | 'INSPECTION' | 'LOGISTIQUE')[];
  familleRisque: 'FRAUDE_INTEGRITE' | 'RUPTURE_CONTINUITE' | 'DEFAUT_CONFORMITE' | 'CYBER_SYSTEME' | 'CONFLIT_INTERET';
  intituleRisque: string;
  causeRacine: string;
  consequencesPotentielles: string;
  probabilite: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  scoreCriticite: number; // proba * impact (max 25)
  niveauRisque: 'CRITIQUE' | 'ELEVE' | 'MOYEN' | 'FAIBLE';
  mesuresAttenuation: string[];
  responsableAttribution: string;
  statutMaitrise: 'A_TRAITER' | 'EN_COURS_ATTENUATION' | 'MAITRISE';
}

export interface SignalementEthiqueAgent {
  id: string;
  numeroDossierSecret: string;
  dateSignalement: string;
  directionConcernee: string;
  etablissementOuService: string;
  region: string;
  categorieManquement:
    | 'MONNAYAGE_INSCRIPTION_OU_SERVICE'
    | 'ABSENTEISME_ABUSIF_FONCTIONNAIRE'
    | 'CONFLIT_INTERETS_MARCHES'
    | 'HARCELEMENT_ABUS_POUVOIR'
    | 'FRAUDE_EVALUATION_OU_EXAMEN'
    | 'DETOURNEMENT_VIVRES_CANTINE';
  descriptionFaits: string;
  anonyme: boolean;
  statutEnquete: 'RECU_EN_VERIFICATION' | 'COMMISSION_DISCIPLINE_SAISIE' | 'SANCTION_PRONONCEE' | 'CLASSE_SANS_SUITE';
  elementsDePreuveFournis: string[];
  suiviRecommandations?: string;
}

export interface AutoEvaluationCultureEthique {
  codeDirection: string;
  nomDirection: string;
  noteGlobaleTransparence: number; // sur 100
  dimensions: {
    transparenceGestion: number;
    equiteNominations: number;
    adhesionCharteDeontologique: number;
    protectionLanceursAlerte: number;
    rapiditeTraitementRequetes: number;
  };
  pointsForts: string[];
  zonesDeVulnerabilite: string[];
  dateEvaluation: string;
}

export class RisquesEthiqueService {
  private static STORAGE_RISQUES = 'sigea_dcre_risques';
  private static STORAGE_SIGNALEMENTS = 'sigea_dcre_signalements';

  private static risquesInitiaux: RisqueOperationnelInterServices[] = [
    {
      id: 'RSK-OPS-001',
      codeRisque: 'RSK-INTER-01',
      directionsImpactees: ['DRH', 'DAF'],
      familleRisque: 'FRAUDE_INTEGRITE',
      intituleRisque: 'Maintien sur état de solde d\'agents décédés, démissionnaires ou en abandon de poste',
      causeRacine: 'Absence d\'interconnexion temps réel entre les constats d\'absence DREN et la solde MEF/DAF',
      consequencesPotentielles: 'Déperdition financière pour le budget de l\'État et distorsion des ratios RH',
      probabilite: 4,
      impact: 5,
      scoreCriticite: 20,
      niveauRisque: 'CRITIQUE',
      mesuresAttenuation: [
        'Pointage biométrique obligatoire via carte professionnelle SIGEA',
        'Rapprochement mensuel automatisé fichier solde et base SIGEA',
        'Sanction disciplinaire pour chefs d\'établissement taisant les abandons'
      ],
      responsableAttribution: 'Inspection Générale / DRH',
      statutMaitrise: 'EN_COURS_ATTENUATION'
    },
    {
      id: 'RSK-OPS-002',
      codeRisque: 'RSK-INTER-02',
      directionsImpactees: ['DAF', 'LOGISTIQUE', 'DREN'],
      familleRisque: 'FRAUDE_INTEGRITE',
      intituleRisque: 'Détournement ou avarie des vivres des cantines scolaires lors du transport et stockage',
      causeRacine: 'Magasins de stockage non conformes et contrôles sporadiques des bordereaux de livraison',
      consequencesPotentielles: 'Famine scolaire, désertion des salles de classe par les élèves vulnérables',
      probabilite: 3,
      impact: 4,
      scoreCriticite: 12,
      niveauRisque: 'ELEVE',
      mesuresAttenuation: [
        'Double visa obligatoire (Directeur d\'école + Président Comité Gestion Scolaire COGES)',
        'Contrôle inopiné par les auditeurs internes DCC/DCRE'
      ],
      responsableAttribution: 'Direction Cantines & DAF',
      statutMaitrise: 'EN_COURS_ATTENUATION'
    },
    {
      id: 'RSK-OPS-003',
      codeRisque: 'RSK-INTER-03',
      directionsImpactees: ['DEP', 'DREN'],
      familleRisque: 'RUPTURE_CONTINUITE',
      intituleRisque: 'Manipulation des chiffres d\'effectifs pour majoration indue des dotations budgétaires',
      causeRacine: 'Absence de recoupement entre les listes nominatives d\'élèves et les fiches globales déclaratives',
      consequencesPotentielles: 'Allocation inefficace des ressources et sous-dotation des écoles réellement dans le besoin',
      probabilite: 3,
      impact: 3,
      scoreCriticite: 9,
      niveauRisque: 'MOYEN',
      mesuresAttenuation: [
        'Génération automatique de l\'Identifiant Unique Élève (IUE)',
        'Audits de cohérence par échantillonnage'
      ],
      responsableAttribution: 'Directeur DEP',
      statutMaitrise: 'MAITRISE'
    }
  ];

  private static signalementsInitiaux: SignalementEthiqueAgent[] = [
    {
      id: 'SIG-ETH-001',
      numeroDossierSecret: 'ETH-2026-CONF-042',
      dateSignalement: '2026-03-10',
      directionConcernee: 'DREN Maradi / Etablissement secondaire',
      etablissementOuService: 'Collège Privé conventionné de Maradi',
      region: 'Maradi',
      categorieManquement: 'MONNAYAGE_INSCRIPTION_OU_SERVICE',
      descriptionFaits: 'Exigence de frais de réinscription illégaux de 5 000 FCFA par élève sous peine de refus de délivrance du relevé de notes.',
      anonyme: true,
      statutEnquete: 'COMMISSION_DISCIPLINE_SAISIE',
      elementsDePreuveFournis: ['Récépissés manuscrits illégaux', 'Témoignages de 4 parents d\'élèves'],
      suiviRecommandations: 'Suspension conservatoire du gestionnaire et transmission au Parquet.'
    },
    {
      id: 'SIG-ETH-002',
      numeroDossierSecret: 'ETH-2026-CONF-043',
      dateSignalement: '2026-03-18',
      directionConcernee: 'DRH / Circonscription pédagogique',
      etablissementOuService: 'Inspection Primaire Dosso 2',
      region: 'Dosso',
      categorieManquement: 'ABSENTEISME_ABUSIF_FONCTIONNAIRE',
      descriptionFaits: 'Enseignant émargeant régulièrement mais résidant à Niamey, ne s\'étant pas présenté en classe depuis 2 mois consécutifs.',
      anonyme: false,
      statutEnquete: 'RECU_EN_VERIFICATION',
      elementsDePreuveFournis: ['Feuilles de présence certifiées par le directeur', 'Rapport du COGES'],
      suiviRecommandations: 'Inspection inopinée ordonnée par la DCRE pour constat d\'abandon.'
    }
  ];

  public static getRisques(): RisqueOperationnelInterServices[] {
    const raw = localStorage.getItem(this.STORAGE_RISQUES);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_RISQUES, JSON.stringify(this.risquesInitiaux));
    return this.risquesInitiaux;
  }

  public static getSignalements(): SignalementEthiqueAgent[] {
    const raw = localStorage.getItem(this.STORAGE_SIGNALEMENTS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_SIGNALEMENTS, JSON.stringify(this.signalementsInitiaux));
    return this.signalementsInitiaux;
  }

  public static creerSignalement(sig: Omit<SignalementEthiqueAgent, 'id' | 'numeroDossierSecret' | 'dateSignalement' | 'statutEnquete'>): SignalementEthiqueAgent {
    const list = this.getSignalements();
    const newId = `SIG-ETH-${String(list.length + 1).padStart(3, '0')}`;
    const codeSecret = `ETH-2026-CONF-${Math.floor(100 + Math.random() * 900)}`;
    const item: SignalementEthiqueAgent = {
      ...sig,
      id: newId,
      numeroDossierSecret: codeSecret,
      dateSignalement: new Date().toISOString().slice(0, 10),
      statutEnquete: 'RECU_EN_VERIFICATION'
    };
    list.unshift(item);
    localStorage.setItem(this.STORAGE_SIGNALEMENTS, JSON.stringify(list));
    return item;
  }

  public static getAutoEvaluations(): AutoEvaluationCultureEthique[] {
    return [
      {
        codeDirection: 'DRH',
        nomDirection: 'Direction des Ressources Humaines',
        noteGlobaleTransparence: 84,
        dimensions: {
          transparenceGestion: 80,
          equiteNominations: 82,
          adhesionCharteDeontologique: 88,
          protectionLanceursAlerte: 78,
          rapiditeTraitementRequetes: 92
        },
        pointsForts: ['Dématérialisation des dossiers', 'Publication des arrêtés sur SIGEA'],
        zonesDeVulnerabilite: ['Délai de traitement des contentieux d\'affectation', 'Pressions pour mutations urbaines'],
        dateEvaluation: '2026-03-01'
      },
      {
        codeDirection: 'DAF',
        nomDirection: 'Direction des Affaires Financières',
        noteGlobaleTransparence: 88,
        dimensions: {
          transparenceGestion: 90,
          equiteNominations: 85,
          adhesionCharteDeontologique: 92,
          protectionLanceursAlerte: 84,
          rapiditeTraitementRequetes: 89
        },
        pointsForts: ['Traçabilité bancaire des paiements cantines', 'Audit préalable des bons de commande'],
        zonesDeVulnerabilite: ['Contrôle physique des magasins régionaux'],
        dateEvaluation: '2026-03-05'
      },
      {
        codeDirection: 'DEP',
        nomDirection: 'Direction des Études et de la Programmation',
        noteGlobaleTransparence: 91,
        dimensions: {
          transparenceGestion: 94,
          equiteNominations: 90,
          adhesionCharteDeontologique: 92,
          protectionLanceursAlerte: 88,
          rapiditeTraitementRequetes: 91
        },
        pointsForts: ['Open Data sur les statistiques scolaires', 'Audit par échantillonnage terrain'],
        zonesDeVulnerabilite: ['Sous-déclaration temporaire en zones d\'insécurité'],
        dateEvaluation: '2026-03-08'
      }
    ];
  }

  public static getRisquesInterServices(): RisqueOperationnelInterServices[] {
    return this.getRisques();
  }

  public static getSignalementsEthiques(): SignalementEthiqueAgent[] {
    return this.getSignalements();
  }

  public static ajouterSignalement(sig: SignalementEthiqueAgent): SignalementEthiqueAgent {
    const list = this.getSignalements();
    list.unshift(sig);
    localStorage.setItem(this.STORAGE_SIGNALEMENTS, JSON.stringify(list));
    return sig;
  }

  public static getAutoEvaluationsCulture(): AutoEvaluationCultureEthique[] {
    return this.getAutoEvaluations();
  }
}

