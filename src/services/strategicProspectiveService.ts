/**
 * SIGEA-MEN Niger - Service de Veille Stratégique & Prospective Éducative (2026-2035)
 * Analyse des impacts à long terme des réformes éducatives,
 * alignement avec le PSEF, le PNDES et les indicateurs DLI des Partenaires Techniques et Financiers (PTF).
 */

export interface IndicateurPerformanceNational {
  id: string;
  code: string;
  nom: string;
  domaine: 'ACCES_EQUITE' | 'QUALITE_APPRENTISSAGE' | 'GOUVERNANCE_RH' | 'INFRASTRUCTURES_RESILIENCE';
  valeurReference2024: number;
  valeurActuelle2026: number;
  cible2028: number;
  cible2035_ODD4: number;
  unite: '%' | 'Ratio' | 'Élèves' | 'Salles';
  sensObjectif: 'HAUSSE' | 'BAISSE';
  engagementPTFPrincipal: string; // Ex: Banque Mondiale (PEEF), AFD, PME, UNICEF
  statutTrajectoire: 'EN_AVANCE' | 'SUR_TRAJECTOIRE' | 'RISQUE_DECROCHAGE' | 'VIGILANCE_CRITIQUE';
  descriptionPolitique: string;
  actionsAccélératricesRecommandees: string[];
}

export interface EngagementBailleurPTF {
  id: string;
  partenaireNom: string;
  sigle: string;
  programmeTitre: string;
  montantTotalUSD: number;
  montantDecaisseUSD: number;
  tauxDecaissement: number;
  indicateursDLIConcernes: string[];
  declencheursDecaissementProchain: string;
  dateEcheanceProchaineRevue: string;
  statutConvention: 'ACTIF_CONFORME' | 'EN_REVISION_TECHNIQUE' | 'RISQUE_RETARD';
}

export interface ScenarioProspectiveProjection {
  annee: number;
  tbsPrimaireTendanciel: number; // Taux Brut de Scolarisation
  tbsPrimaireReformeAcceleree: number;
  ratioElevesMaitreTendanciel: number;
  ratioElevesMaitreReformeAcceleree: number;
  indicePariteGenreTendanciel: number;
  indicePariteGenreReformeAcceleree: number;
  pourcentageClassesDurables: number;
}

export class StrategicProspectiveService {
  private static indicateursNationaux: IndicateurPerformanceNational[] = [
    {
      id: 'IND-PSEF-01',
      code: 'TBS-PRIM-NAT',
      nom: 'Taux Brut de Scolarisation au Primaire (Global National)',
      domaine: 'ACCES_EQUITE',
      valeurReference2024: 73.2,
      valeurActuelle2026: 79.8,
      cible2028: 86.0,
      cible2035_ODD4: 100.0,
      unite: '%',
      sensObjectif: 'HAUSSE',
      engagementPTFPrincipal: 'Banque Mondiale & Partenariat Mondial pour l\'Éducation (PME)',
      statutTrajectoire: 'SUR_TRAJECTOIRE',
      descriptionPolitique: 'Accélération impulsée par Mr Le Ministre de l\'Éducation Nationale à travers la gratuité effective et la déconcentration des cantines scolaires dans les zones rurales.',
      actionsAccélératricesRecommandees: [
        'Extension des cantines PAM dans 450 nouvelles écoles des zones nomades',
        'Campagne d\'enregistrement automatique des naissances à l\'état civil à l\'entrée au CI'
      ]
    },
    {
      id: 'IND-PSEF-02',
      code: 'IPS-GENRE-FOND',
      nom: 'Indice de Parité entre les Sexes (IPS Filles/Garçons) au Fondamental',
      domaine: 'ACCES_EQUITE',
      valeurReference2024: 0.81,
      valeurActuelle2026: 0.89,
      cible2028: 0.95,
      cible2035_ODD4: 1.00,
      unite: 'Ratio',
      sensObjectif: 'HAUSSE',
      engagementPTFPrincipal: 'UNICEF & Coopération Française (AFD)',
      statutTrajectoire: 'EN_AVANCE',
      descriptionPolitique: 'Impact décisif du programme national de bourses d\'appui et des internats de proximité pour jeunes filles rurales (Maradi, Zinder, Tahoua).',
      actionsAccélératricesRecommandees: [
        'Sécurisation physique des trajets scolaires et dortoirs équipés',
        'Dotation prioritaire en manuels scolaires et kits d\'hygiène'
      ]
    },
    {
      id: 'IND-PSEF-03',
      code: 'REM-RATIO-ENS',
      nom: 'Ratio Élèves / Maître (REM) dans l\'Enseignement Primaire Public',
      domaine: 'QUALITE_APPRENTISSAGE',
      valeurReference2024: 48.5,
      valeurActuelle2026: 41.2,
      cible2028: 38.0,
      cible2035_ODD4: 35.0,
      unite: 'Ratio',
      sensObjectif: 'BAISSE',
      engagementPTFPrincipal: 'Banque Mondiale (PEEF / DLI 2)',
      statutTrajectoire: 'SUR_TRAJECTOIRE',
      descriptionPolitique: 'Éradication des postes fantômes et redéploiement équitable grâce au couplage du matricule Fonction Publique et de la carte SIGEA.',
      actionsAccélératricesRecommandees: [
        'Affectation obligatoire de 2 000 sortants des Écoles Normales d\'Instituteurs (ENI) en zones déficitaires',
        'Interdiction stricte des mises à disposition non régularisées'
      ]
    },
    {
      id: 'IND-PSEF-04',
      code: 'INF-ZERO-PAILLOTE',
      nom: 'Taux d\'Élimination des Classes en Paillotes (Salles en Matériaux Durables)',
      domaine: 'INFRASTRUCTURES_RESILIENCE',
      valeurReference2024: 58.4,
      valeurActuelle2026: 74.6,
      cible2028: 88.0,
      cible2035_ODD4: 100.0,
      unite: '%',
      sensObjectif: 'HAUSSE',
      engagementPTFPrincipal: 'Fonds Spécial Investissement État & Banque Ouest Africaine de Développement',
      statutTrajectoire: 'EN_AVANCE',
      descriptionPolitique: 'Programme d\'urgence souverain « Zéro Paillote » : construction standardisée bioclimatique en briques de terre compressée (BTC).',
      actionsAccélératricesRecommandees: [
        'Géoréférencement systématique et certification des procès-verbaux de réception technique DIES sur SIGEA',
        'Priorité aux départements à haut risque d\'incendie saisonnier'
      ]
    },
    {
      id: 'IND-PSEF-05',
      code: 'ACH-COLLEGE-CYCLE',
      nom: 'Taux d\'Achèvement du 1er Cycle du Secondaire (Collège / BEPC)',
      domaine: 'QUALITE_APPRENTISSAGE',
      valeurReference2024: 28.6,
      valeurActuelle2026: 36.4,
      cible2028: 45.0,
      cible2035_ODD4: 70.0,
      unite: '%',
      sensObjectif: 'HAUSSE',
      engagementPTFPrincipal: 'Union Européenne & AFD',
      statutTrajectoire: 'RISQUE_DECROCHAGE',
      descriptionPolitique: 'Points de rupture observés lors de la transition CM2 → 6ème en milieu rural éloigné. Rapprochement des collèges ruraux requis.',
      actionsAccélératricesRecommandees: [
        'Transformation de 120 écoles primaires isolées en Complexes Éducatifs Intégrés (CI au BEPC)',
        'Accompagnement pédagogique renforcé par les Inspecteurs IESG'
      ]
    }
  ];

  private static engagementsPTF: EngagementBailleurPTF[] = [
    {
      id: 'PTF-BM-PEEF',
      partenaireNom: 'Banque Mondiale (Banque Internationale pour la Reconstruction et le Développement)',
      sigle: 'BM - PEEF',
      programmeTitre: 'Projet d\'Amélioration de l\'Accès et de la Qualité de l\'Éducation au Niger (PEEF)',
      montantTotalUSD: 140000000,
      montantDecaisseUSD: 89600000,
      tauxDecaissement: 64.0,
      indicateursDLIConcernes: ['TBS-PRIM-NAT', 'REM-RATIO-ENS', 'GOUVERNANCE_RH_WORM'],
      declencheursDecaissementProchain: 'Certification de l\'unicité absolue des matricules enseignants et validation du rapport d\'audit WORM 2026.',
      dateEcheanceProchaineRevue: '2026-11-15',
      statutConvention: 'ACTIF_CONFORME'
    },
    {
      id: 'PTF-PME-SYS',
      partenaireNom: 'Partenariat Mondial pour l\'Éducation (Global Partnership for Education)',
      sigle: 'PME',
      programmeTitre: 'Programme de Transformation du Système Éducatif et Résilience du Sahel',
      montantTotalUSD: 85000000,
      montantDecaisseUSD: 52700000,
      tauxDecaissement: 62.0,
      indicateursDLIConcernes: ['TBS-PRIM-NAT', 'INF-ZERO-PAILLOTE'],
      declencheursDecaissementProchain: 'Audit technique indépendant des 1 400 nouvelles classes construites en dur et alimentation du SIGEA.',
      dateEcheanceProchaineRevue: '2026-12-01',
      statutConvention: 'ACTIF_CONFORME'
    },
    {
      id: 'PTF-AFD-EFE',
      partenaireNom: 'Agence Française de Développement',
      sigle: 'AFD',
      programmeTitre: 'Appui à la Scolarisation et Rétention des Filles en Milieu Rural',
      montantTotalUSD: 45000000,
      montantDecaisseUSD: 31500000,
      tauxDecaissement: 70.0,
      indicateursDLIConcernes: ['IPS-GENRE-FOND', 'ACH-COLLEGE-CYCLE'],
      declencheursDecaissementProchain: 'Bilan intermédiaire de la rentrée scolaire 2026-2027 et octroi certifié des trousseaux scolaires.',
      dateEcheanceProchaineRevue: '2026-10-30',
      statutConvention: 'ACTIF_CONFORME'
    },
    {
      id: 'PTF-PAM-CANTINES',
      partenaireNom: 'Programme Alimentaire Mondial des Nations Unies',
      sigle: 'PAM - Cantines',
      programmeTitre: 'Stratégie Nationale des Cantines et Approvisionnement Endogène',
      montantTotalUSD: 35000000,
      montantDecaisseUSD: 28000000,
      tauxDecaissement: 80.0,
      indicateursDLIConcernes: ['TBS-PRIM-NAT', 'RETENTION_SCOLAIRE'],
      declencheursDecaissementProchain: 'Transmission certifiée des bordereaux électroniques de livraison de vivres via le module Logistique du SIGEA.',
      dateEcheanceProchaineRevue: '2026-11-20',
      statutConvention: 'ACTIF_CONFORME'
    }
  ];

  private static projectionsScenarios: ScenarioProspectiveProjection[] = [
    { annee: 2024, tbsPrimaireTendanciel: 73.2, tbsPrimaireReformeAcceleree: 73.2, ratioElevesMaitreTendanciel: 48.5, ratioElevesMaitreReformeAcceleree: 48.5, indicePariteGenreTendanciel: 0.81, indicePariteGenreReformeAcceleree: 0.81, pourcentageClassesDurables: 58.4 },
    { annee: 2026, tbsPrimaireTendanciel: 75.8, tbsPrimaireReformeAcceleree: 79.8, ratioElevesMaitreTendanciel: 46.2, ratioElevesMaitreReformeAcceleree: 41.2, indicePariteGenreTendanciel: 0.84, indicePariteGenreReformeAcceleree: 0.89, pourcentageClassesDurables: 74.6 },
    { annee: 2028, tbsPrimaireTendanciel: 78.4, tbsPrimaireReformeAcceleree: 86.0, ratioElevesMaitreTendanciel: 44.0, ratioElevesMaitreReformeAcceleree: 38.0, indicePariteGenreTendanciel: 0.87, indicePariteGenreReformeAcceleree: 0.95, pourcentageClassesDurables: 88.0 },
    { annee: 2030, tbsPrimaireTendanciel: 81.2, tbsPrimaireReformeAcceleree: 91.5, ratioElevesMaitreTendanciel: 42.1, ratioElevesMaitreReformeAcceleree: 36.5, indicePariteGenreTendanciel: 0.90, indicePariteGenreReformeAcceleree: 0.98, pourcentageClassesDurables: 94.0 },
    { annee: 2035, tbsPrimaireTendanciel: 86.5, tbsPrimaireReformeAcceleree: 100.0, ratioElevesMaitreTendanciel: 39.0, ratioElevesMaitreReformeAcceleree: 34.0, indicePariteGenreTendanciel: 0.93, indicePariteGenreReformeAcceleree: 1.00, pourcentageClassesDurables: 100.0 }
  ];

  public static getIndicateursNationaux(): IndicateurPerformanceNational[] {
    return this.indicateursNationaux;
  }

  public static getEngagementsPTF(): EngagementBailleurPTF[] {
    return this.engagementsPTF;
  }

  public static getProjectionsProspective(): ScenarioProspectiveProjection[] {
    return this.projectionsScenarios;
  }

  public static getSyntheseProspective() {
    const totalEngagementsUSD = this.engagementsPTF.reduce((acc, p) => acc + p.montantTotalUSD, 0);
    const totalDecaisseUSD = this.engagementsPTF.reduce((acc, p) => acc + p.montantDecaisseUSD, 0);
    const tauxMoyenDecaissement = Math.round((totalDecaisseUSD / totalEngagementsUSD) * 100);

    const indicateursEnAvance = this.indicateursNationaux.filter(i => i.statutTrajectoire === 'EN_AVANCE').length;
    const indicateursSurTrajectoire = this.indicateursNationaux.filter(i => i.statutTrajectoire === 'SUR_TRAJECTOIRE').length;
    const indicateursRisque = this.indicateursNationaux.filter(i => i.statutTrajectoire === 'RISQUE_DECROCHAGE' || i.statutTrajectoire === 'VIGILANCE_CRITIQUE').length;

    return {
      totalEngagementsUSD,
      totalDecaisseUSD,
      tauxMoyenDecaissement,
      indicateursEnAvance,
      indicateursSurTrajectoire,
      indicateursRisque,
      horizonStrategique: '2026-2035 (ODD 4)',
      autoriteSupervision: 'Mr Le Ministre de l\'Éducation Nationale'
    };
  }
}
