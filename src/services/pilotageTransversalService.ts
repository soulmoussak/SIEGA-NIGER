/**
 * SIGEA-MEN Niger - Service Métier 'Tableau de Bord de Pilotage Transversal du Secrétaire Général'
 * Agrégation en temps réel des KPI des modules DRH, DAF et DEP,
 * Alertes visuelles sur écarts budgétaires / retards administratifs,
 * et Parapheur de Signature Électronique Rapide pour décisions urgentes du SG.
 */

export interface KpiSectorielConsolide {
  codeDirection: 'DRH' | 'DAF' | 'DEP';
  nomDirection: string;
  responsableNom: string;
  tauxExecutionGlobal: number; // en %
  statutTransmission: 'A_JOUR' | 'RETARD_LEGER' | 'RETARD_CRITIQUE';
  derniereTransmission: string;
  kpisCles: {
    label: string;
    valeur: string | number;
    cible: string | number;
    unite?: string;
    tendance: 'HAUSSE' | 'STABLE' | 'BAISSE';
    statut: 'VERT' | 'ORANGE' | 'ROUGE';
  }[];
}

export interface AlertePilotageTransversal {
  id: string;
  directionOrigine: 'DRH' | 'DAF' | 'DEP';
  typeAlerte: 'ECART_BUDGETAIRE' | 'RETARD_SAISIE' | 'RUPTURE_EFFECTIF' | 'ANOMALIE_STATUTAIRE';
  titre: string;
  description: string;
  valeurConstatee: string;
  seuilTolerable: string;
  severite: 'CRITIQUE' | 'MAJEURE' | 'ATTENTION';
  dateDetection: string;
  actionRecommandeeSG: string;
  statutPriseEnCompte: 'NOUVEAU' | 'EN_TRAITEMENT_SG' | 'DECISION_SIGNEE' | 'CLOTURE';
}

export interface DecisionUrgenteSG {
  id: string;
  referenceOrdre: string;
  dateCreation: string;
  destinataires: string[];
  directionConcernee: 'DRH' | 'DAF' | 'DEP' | 'TOUTES';
  objet: string;
  motifs: string;
  instructions: string[];
  delaiExecutionHeures: number;
  estSignee: boolean;
  dateSignature?: string;
  signataireNom?: string;
  signataireTitre?: string;
  empreinteNumeriqueSHA256?: string;
  qrCodeVerification?: string;
}

export class PilotageTransversalService {
  private static STORAGE_ALERTES = 'sigea_sg_alertes_transversales';
  private static STORAGE_DECISIONS = 'sigea_sg_decisions_urgentes';

  public static getKpisConsolides(): KpiSectorielConsolide[] {
    return [
      {
        codeDirection: 'DRH',
        nomDirection: 'Direction des Ressources Humaines',
        responsableNom: 'M. Moustapha Kindo (Directeur DRH)',
        tauxExecutionGlobal: 86.4,
        statutTransmission: 'RETARD_LEGER',
        derniereTransmission: '2026-03-24 16:30',
        kpisCles: [
          { label: 'Effectifs enseignants actifs', valeur: 84210, cible: 87500, tendance: 'STABLE', statut: 'VERT' },
          { label: 'Taux de remplacement postes vacants', valeur: 74.2, cible: 95.0, unite: '%', tendance: 'BAISSE', statut: 'ORANGE' },
          { label: 'Dossiers départ retraite traités', valeur: 412, cible: 520, tendance: 'HAUSSE', statut: 'VERT' },
          { label: 'Retard visa avancements d\'échelon', valeur: 18, cible: 5, unite: 'jours', tendance: 'HAUSSE', statut: 'ROUGE' }
        ]
      },
      {
        codeDirection: 'DAF',
        nomDirection: 'Direction des Affaires Financières',
        responsableNom: 'Mme Aïssatou Boubacar (Directrice DAF)',
        tauxExecutionGlobal: 79.1,
        statutTransmission: 'A_JOUR',
        derniereTransmission: '2026-03-25 09:15',
        kpisCles: [
          { label: 'Taux engagement budget annuel', valeur: 68.5, cible: 75.0, unite: '%', tendance: 'HAUSSE', statut: 'VERT' },
          { label: 'Écart budgétaire fournitures scolaires', valeur: '+14.2', cible: '< 5', unite: '%', tendance: 'HAUSSE', statut: 'ROUGE' },
          { label: 'Délai moyen paiement prestataires cantines', valeur: 32, cible: 25, unite: 'jours', tendance: 'BAISSE', statut: 'ORANGE' },
          { label: 'Taux décaissement appuis PTF', valeur: 82.0, cible: 80.0, unite: '%', tendance: 'HAUSSE', statut: 'VERT' }
        ]
      },
      {
        codeDirection: 'DEP',
        nomDirection: 'Direction des Études et de la Programmation',
        responsableNom: 'Dr. Ousmane Djibo (Directeur DEP)',
        tauxExecutionGlobal: 92.8,
        statutTransmission: 'A_JOUR',
        derniereTransmission: '2026-03-25 11:45',
        kpisCles: [
          { label: 'Couverture remontées annuaire statistique', valeur: 94.6, cible: 98.0, unite: '%', tendance: 'HAUSSE', statut: 'VERT' },
          { label: 'Délai saisie données régionales DREN', valeur: 12, cible: 7, unite: 'jours', tendance: 'HAUSSE', statut: 'ORANGE' },
          { label: 'Ratio moyen élèves par maître (primaire)', valeur: 43.8, cible: 40.0, unite: 'élèves', tendance: 'BAISSE', statut: 'VERT' },
          { label: 'Cartographie des besoins en infrastructures', valeur: 100, cible: 100, unite: '%', tendance: 'STABLE', statut: 'VERT' }
        ]
      }
    ];
  }

  public static getAlertesTransversales(): AlertePilotageTransversal[] {
    const raw = localStorage.getItem(this.STORAGE_ALERTES);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    const def: AlertePilotageTransversal[] = [
      {
        id: 'ALT-SG-01',
        directionOrigine: 'DAF',
        typeAlerte: 'ECART_BUDGETAIRE',
        titre: 'Dépassement de la ligne d\'urgence cantines - Région Tillabéri',
        description: 'La ligne d\'approvisionnement d\'urgence affiche un taux d\'engagement de 114.2% sur le 1er trimestre 2026 consécutivement au déplacement d\'élèves.',
        valeurConstatee: '114.2% engagé',
        seuilTolerable: '100% max',
        severite: 'CRITIQUE',
        dateDetection: '2026-03-23',
        actionRecommandeeSG: 'Décision de virement de crédits d\'urgence depuis la réserve de contingence DAF.',
        statutPriseEnCompte: 'NOUVEAU'
      },
      {
        id: 'ALT-SG-02',
        directionOrigine: 'DRH',
        typeAlerte: 'RETARD_SAISIE',
        titre: 'Retard de saisie des affectations de suppléants à Diffa et Tahoua',
        description: '142 postes d\'enseignants suppléants n\'ont toujours pas de notification enregistrée dans SIGEA, causant des classes sans maître.',
        valeurConstatee: '142 postes en souffrance (>15 jours)',
        seuilTolerable: '0 poste au-delà de 7 jours',
        severite: 'CRITIQUE',
        dateDetection: '2026-03-24',
        actionRecommandeeSG: 'Sommation d\'arbitrage par le DRH et délégation spéciale aux DREN sous 48h.',
        statutPriseEnCompte: 'EN_TRAITEMENT_SG'
      },
      {
        id: 'ALT-SG-03',
        directionOrigine: 'DEP',
        typeAlerte: 'RETARD_SAISIE',
        titre: 'Défaut de remontée des fiches d\'effectifs trimestriels par la DREN Agadez',
        description: 'Le bloc statistique du 2e trimestre de la zone rurale d\'Agadez manque à la consolidation ministérielle.',
        valeurConstatee: '11 jours de retard',
        seuilTolerable: '5 jours',
        severite: 'MAJEURE',
        dateDetection: '2026-03-22',
        actionRecommandeeSG: 'Rappel à l\'ordre du Directeur Régional de l\'Éducation Nationale.',
        statutPriseEnCompte: 'DECISION_SIGNEE'
      }
    ];
    localStorage.setItem(this.STORAGE_ALERTES, JSON.stringify(def));
    return def;
  }

  public static getDecisionsUrgentes(): DecisionUrgenteSG[] {
    const raw = localStorage.getItem(this.STORAGE_DECISIONS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    const def: DecisionUrgenteSG[] = [
      {
        id: 'DEC-SG-2026-012',
        referenceOrdre: 'CIRC-SG/MEN-012/2026',
        dateCreation: '2026-03-24',
        destinataires: ['Directeur des Ressources Humaines', 'DREN Diffa', 'DREN Tahoua'],
        directionConcernee: 'DRH',
        objet: 'Affectation immédiate et d\'office des enseignants du volant national dans les zones sous pression',
        motifs: 'Constat de vacance prolongée de classes primaires préjudiciable à l\'obligation de continuité pédagogique (Loi LOSEN Art. 8).',
        instructions: [
          'Déployer sous 48h les 80 enseignants disponibles du contingent national.',
          'Délivrer les ordres de mission avec prise en charge forfaitaire immédiate par la DAF.',
          'Rendre compte quotidiennement au Secrétariat Général via SIGEA.'
        ],
        delaiExecutionHeures: 48,
        estSignee: true,
        dateSignature: '2026-03-24 18:20',
        signataireNom: 'Dr. Maman Salissou',
        signataireTitre: 'Secrétaire Général du Ministère de l\'Éducation Nationale',
        empreinteNumeriqueSHA256: 'SHA256-MEN-SG-DEC-012-7F89B2A4E091DCBA',
        qrCodeVerification: 'https://men.gouv.ne/verify/decision/DEC-SG-2026-012'
      },
      {
        id: 'DEC-SG-2026-013',
        referenceOrdre: 'NOTE-URG-SG/MEN-013/2026',
        dateCreation: '2026-03-25',
        destinataires: ['Directrice des Affaires Financières', 'Contrôleur Financier MEN'],
        directionConcernee: 'DAF',
        objet: 'Ouverture d\'une ligne de réapprovisionnement exceptionnel pour les cantines scolaires déplacées',
        motifs: 'Afflux imprévu de 3 450 élèves déplacés dans la commune de Tillabéri nécessitant rationnement alimentaire immédiat.',
        instructions: [
          'Procéder au virement d\'urgence de 45 000 000 FCFA depuis le compte d\'imprévus de fonctionnement.',
          'Noter le bon à payer sans visa préalable bloquant sous réserve de régularisation sous quinzaine.'
        ],
        delaiExecutionHeures: 24,
        estSignee: false
      }
    ];
    localStorage.setItem(this.STORAGE_DECISIONS, JSON.stringify(def));
    return def;
  }

  public static signerDecisionUrgente(
    decisionId: string,
    signataireNom: string,
    signataireTitre: string
  ): DecisionUrgenteSG | null {
    const raw = this.getDecisionsUrgentes();
    const index = raw.findIndex(d => d.id === decisionId);
    if (index === -1) return null;

    const sha = 'SHA256-MEN-SG-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + Date.now().toString(16).toUpperCase();
    const updated: DecisionUrgenteSG = {
      ...raw[index],
      estSignee: true,
      dateSignature: new Date().toISOString().replace('T', ' ').slice(0, 16),
      signataireNom,
      signataireTitre,
      empreinteNumeriqueSHA256: sha,
      qrCodeVerification: `https://men.gouv.ne/verify/decision/${decisionId}`
    };
    raw[index] = updated;
    localStorage.setItem(this.STORAGE_DECISIONS, JSON.stringify(raw));
    return updated;
  }

  public static creerDecisionUrgente(dec: Omit<DecisionUrgenteSG, 'id' | 'dateCreation' | 'estSignee'>): DecisionUrgenteSG {
    const raw = this.getDecisionsUrgentes();
    const newId = `DEC-SG-2026-${String(raw.length + 1).padStart(3, '0')}`;
    const item: DecisionUrgenteSG = {
      ...dec,
      id: newId,
      dateCreation: new Date().toISOString().slice(0, 10),
      estSignee: false
    };
    raw.unshift(item);
    localStorage.setItem(this.STORAGE_DECISIONS, JSON.stringify(raw));
    return item;
  }
}
