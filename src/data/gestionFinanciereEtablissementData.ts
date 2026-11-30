// Données de Gestion Financière des Établissements Scolaires (SIGEA-MEN)
// Conforme au Règlement Général sur la Comptabilité Publique (RGCP), à la LOLF (Programme 021)
// et aux Arrêtés Ministériels régissant les COGES / CGDES en République du Niger.

export interface FraisInscriptionItem {
  id: string;
  eleveId: string;
  eleveNom: string;
  classeNom: string;
  ine: string;
  montantTotalDuFCFA: number;
  montantPayeFCFA: number;
  resteAPayerFCFA: number;
  statutPaiement: 'PAYE_TOTAL' | 'PAYE_PARTIEL' | 'EXONERE_LEGAL';
  motifExoneration?: 'DEPLACE_INTERNE_EDI' | 'BOURSIER_ETAT' | 'ORPHELIN_PRIS_EN_CHARGE' | 'INDIGENT_COMMUNAL';
  datePaiement: string;
  numeroRecu: string;
  modeReglement: 'ESPECES_CAISSE' | 'MOBILE_MONEY' | 'VIREMENT_TRESOR';
  caissierMatricule: string;
  caissierNom: string;
}

export interface SubventionEtatItem {
  id: string;
  programmeLolf: 'PROG_021_ENSEIGNEMENT_BASE' | 'PROG_022_ENSEIGNEMENT_SECONDAIRE' | 'PROG_023_FPT' | 'FONDS_COMMUN_PTF';
  intituleSubvention: string;
  exerciceBudgetaire: number;
  tranche: 'TRANCHE_1' | 'TRANCHE_2' | 'TRANCHE_3' | 'TRANCHE_4' | 'SUBVENTION_SPECIALE_URGENCE';
  montantAlloueFCFA: number;
  montantDecaisseFCFA: number;
  soldeRestantFCFA: number;
  dateOrdonnancement: string;
  dateDecaissementTresor?: string;
  numeroBordereauEngagement: string;
  compteTresorCredite: string;
  statut: 'DECAISSE_TRESOR' | 'ORDONNANCE_EN_COURS' | 'ENGAGEMENT_VALIDE' | 'EN_ATTENTE_REGULATION';
  affectationDepense: 'FONCTIONNEMENT_ECOLE' | 'CANTINE_SCOLAIRE' | 'ENTRETIEN_BATIMENTS' | 'FOURNITURES_DIDACTIQUES';
}

export interface SalairePersonnelContractuelItem {
  id: string;
  matriculeContractuel: string;
  nomPrenom: string;
  corps: 'INSTITUTEUR_CONTRACTUEL' | 'PROFESSEUR_CONTRACTUEL_CEG' | 'PROFESSEUR_CONTRACTUEL_LYCEE' | 'PERSONNEL_APPUI_COGES';
  diplome: string;
  posteOccupe: string;
  classeAssignee: string;
  moisConcerne: string; // Ex: 'Septembre 2026', 'Octobre 2026'
  salaireBaseFCFA: number;
  primeEloignementFCFA: number;
  primeZoneInsecuriteFCFA: number;
  retenuesCnssIutsFCFA: number;
  salaireNetPayeFCFA: number;
  statutPaiement: 'PAYE_VIREMENT_TRESOR' | 'MANDATEMENT_EN_COURS' | 'EN_INSTANCE_VALIDATION';
  datePaiementEffectif?: string;
  referenceVirementBancaireOuTresor?: string;
  numeroBordereauPaie: string;
  observations: string;
}

export interface GrandLivreFinancierEtablissement {
  etablissementId: string;
  codeUEI: string;
  anneeScolaire: string;
  compteTresorNumero: string;
  banqueOuAgenceTresor: string;
  
  // Soldes consolidés
  soldeInitialFCFA: number;
  totalRecettesFraisInscriptionFCFA: number;
  totalSubventionsEtatRecuesFCFA: number;
  totalAppuisPartenairesFCFA: number;
  totalRecettesGlobalesFCFA: number;
  
  totalSalairesContractuelsVersesFCFA: number;
  totalDepensesFonctionnementFCFA: number;
  totalDepensesMaintenanceCantineFCFA: number;
  totalDepensesGlobalesFCFA: number;
  
  soldeNetDisponibleFCFA: number;
  tauxRecouvrementFraisPct: number;
  
  fraisInscriptions: FraisInscriptionItem[];
  subventionsEtat: SubventionEtatItem[];
  salairesContractuels: SalairePersonnelContractuelItem[];
}

export const GESTION_FINANCIERE_INITIALE: Record<string, GrandLivreFinancierEtablissement> = {
  'STR-ETAB-EP-CHATEAU1': {
    etablissementId: 'STR-ETAB-EP-CHATEAU1',
    codeUEI: 'UEI-NIA-EP-0012',
    anneeScolaire: '2026-2027',
    compteTresorNumero: 'TRESOR-NIA-0012-7821',
    banqueOuAgenceTresor: 'Paierie Générale du Trésor de Niamey',
    soldeInitialFCFA: 1850000,
    totalRecettesFraisInscriptionFCFA: 2450000,
    totalSubventionsEtatRecuesFCFA: 6500000,
    totalAppuisPartenairesFCFA: 1200000,
    totalRecettesGlobalesFCFA: 12000000,
    totalSalairesContractuelsVersesFCFA: 4200000,
    totalDepensesFonctionnementFCFA: 2100000,
    totalDepensesMaintenanceCantineFCFA: 1950000,
    totalDepensesGlobalesFCFA: 8250000,
    soldeNetDisponibleFCFA: 3750000,
    tauxRecouvrementFraisPct: 94.2,
    
    // Frais d'inscription
    fraisInscriptions: [
      {
        id: 'FRAIS-001',
        eleveId: 'EL-001',
        eleveNom: 'Issoufou Moussa Amadou',
        classeNom: 'CM2 A',
        ine: 'NIM-2015-0912-NIA-001',
        montantTotalDuFCFA: 5000,
        montantPayeFCFA: 5000,
        resteAPayerFCFA: 0,
        statutPaiement: 'PAYE_TOTAL',
        datePaiement: '2026-09-16',
        numeroRecu: 'RC-2026-0042',
        modeReglement: 'ESPECES_CAISSE',
        caissierMatricule: 'TRES-COGES-01',
        caissierNom: 'M. Ali Dan Rani'
      },
      {
        id: 'FRAIS-002',
        eleveId: 'EL-002',
        eleveNom: 'Mariama Seydou Harouna',
        classeNom: 'CM2 A',
        ine: 'NIM-2016-0418-NIA-002',
        montantTotalDuFCFA: 5000,
        montantPayeFCFA: 5000,
        resteAPayerFCFA: 0,
        statutPaiement: 'PAYE_TOTAL',
        datePaiement: '2026-09-17',
        numeroRecu: 'RC-2026-0043',
        modeReglement: 'MOBILE_MONEY',
        caissierMatricule: 'TRES-COGES-01',
        caissierNom: 'M. Ali Dan Rani'
      },
      {
        id: 'FRAIS-003',
        eleveId: 'EL-003',
        eleveNom: 'Oumarou Ibrahim Abdou',
        classeNom: 'CM2 B',
        ine: 'NIM-2015-1102-NIA-003',
        montantTotalDuFCFA: 5000,
        montantPayeFCFA: 0,
        resteAPayerFCFA: 0,
        statutPaiement: 'EXONERE_LEGAL',
        motifExoneration: 'DEPLACE_INTERNE_EDI',
        datePaiement: '2026-09-18',
        numeroRecu: 'EX-EDI-2026-012',
        modeReglement: 'VIREMENT_TRESOR',
        caissierMatricule: 'TRES-COGES-01',
        caissierNom: 'M. Ali Dan Rani'
      },
      {
        id: 'FRAIS-004',
        eleveId: 'EL-004',
        eleveNom: 'Zeinabou Salifou Balla',
        classeNom: 'CM1 A',
        ine: 'NIM-2016-0814-NIA-004',
        montantTotalDuFCFA: 5000,
        montantPayeFCFA: 0,
        resteAPayerFCFA: 0,
        statutPaiement: 'EXONERE_LEGAL',
        motifExoneration: 'BOURSIER_ETAT',
        datePaiement: '2026-09-19',
        numeroRecu: 'EX-BOURSE-2026-008',
        modeReglement: 'VIREMENT_TRESOR',
        caissierMatricule: 'TRES-COGES-01',
        caissierNom: 'M. Ali Dan Rani'
      },
      {
        id: 'FRAIS-005',
        eleveId: 'EL-005',
        eleveNom: 'Balkissa Nouhou Moustapha',
        classeNom: 'CE2 B',
        ine: 'NIM-2017-0205-NIA-005',
        montantTotalDuFCFA: 5000,
        montantPayeFCFA: 3000,
        resteAPayerFCFA: 2000,
        statutPaiement: 'PAYE_PARTIEL',
        datePaiement: '2026-09-22',
        numeroRecu: 'RC-2026-0089',
        modeReglement: 'ESPECES_CAISSE',
        caissierMatricule: 'TRES-COGES-01',
        caissierNom: 'M. Ali Dan Rani'
      }
    ],

    // Subventions de l'État
    subventionsEtat: [
      {
        id: 'SUB-2026-T1',
        programmeLolf: 'PROG_021_ENSEIGNEMENT_BASE',
        intituleSubvention: 'Dotation Globale de Fonctionnement Établissement (Tranche 1)',
        exerciceBudgetaire: 2026,
        tranche: 'TRANCHE_1',
        montantAlloueFCFA: 3500000,
        montantDecaisseFCFA: 3500000,
        soldeRestantFCFA: 0,
        dateOrdonnancement: '2026-08-15',
        dateDecaissementTresor: '2026-09-02',
        numeroBordereauEngagement: 'BE-2026-NIA-0418',
        compteTresorCredite: 'TRESOR-NIA-0012-7821',
        statut: 'DECAISSE_TRESOR',
        affectationDepense: 'FONCTIONNEMENT_ECOLE'
      },
      {
        id: 'SUB-2026-CANTINE',
        programmeLolf: 'PROG_021_ENSEIGNEMENT_BASE',
        intituleSubvention: 'Subvention Alimentation Cantine Scolaire Locale (PAM / MEN)',
        exerciceBudgetaire: 2026,
        tranche: 'TRANCHE_1',
        montantAlloueFCFA: 2000000,
        montantDecaisseFCFA: 2000000,
        soldeRestantFCFA: 0,
        dateOrdonnancement: '2026-09-01',
        dateDecaissementTresor: '2026-09-12',
        numeroBordereauEngagement: 'BE-2026-CANT-019',
        compteTresorCredite: 'TRESOR-NIA-0012-7821',
        statut: 'DECAISSE_TRESOR',
        affectationDepense: 'CANTINE_SCOLAIRE'
      },
      {
        id: 'SUB-2026-T2',
        programmeLolf: 'PROG_021_ENSEIGNEMENT_BASE',
        intituleSubvention: 'Dotation Fonctionnement Pédagogique & Fournitures (Tranche 2)',
        exerciceBudgetaire: 2026,
        tranche: 'TRANCHE_2',
        montantAlloueFCFA: 3000000,
        montantDecaisseFCFA: 1000000,
        soldeRestantFCFA: 2000000,
        dateOrdonnancement: '2026-09-20',
        dateDecaissementTresor: '2026-10-01',
        numeroBordereauEngagement: 'BE-2026-NIA-0782',
        compteTresorCredite: 'TRESOR-NIA-0012-7821',
        statut: 'DECAISSE_TRESOR',
        affectationDepense: 'FOURNITURES_DIDACTIQUES'
      }
    ],

    // Salaires du personnel contractuel
    salairesContractuels: [
      {
        id: 'SAL-2026-09-01',
        matriculeContractuel: 'CTR-NIA-2021-089',
        nomPrenom: 'M. Ousmane Mahamadou Sani',
        corps: 'INSTITUTEUR_CONTRACTUEL',
        diplome: 'CEAP Pédagogique Normalisé',
        posteOccupe: 'Maître Titulaire de Classe',
        classeAssignee: 'CM1 B',
        moisConcerne: 'Septembre 2026',
        salaireBaseFCFA: 140000,
        primeEloignementFCFA: 15000,
        primeZoneInsecuriteFCFA: 0,
        retenuesCnssIutsFCFA: 14500,
        salaireNetPayeFCFA: 140500,
        statutPaiement: 'PAYE_VIREMENT_TRESOR',
        datePaiementEffectif: '2026-09-28',
        referenceVirementBancaireOuTresor: 'VIR-TRES-202609-0891',
        numeroBordereauPaie: 'BORD-PAIE-NIA-2026-09',
        observations: 'Paiement régulier conforme à la grille indiciaire contractuelle État.'
      },
      {
        id: 'SAL-2026-09-02',
        matriculeContractuel: 'CTR-NIA-2022-142',
        nomPrenom: 'Mme Fatouma Salifou Garba',
        corps: 'INSTITUTEUR_CONTRACTUEL',
        diplome: 'Baccalauréat + Formation École Normale',
        posteOccupe: 'Maîtresse de Cours',
        classeAssignee: 'CE1 A',
        moisConcerne: 'Septembre 2026',
        salaireBaseFCFA: 135000,
        primeEloignementFCFA: 15000,
        primeZoneInsecuriteFCFA: 0,
        retenuesCnssIutsFCFA: 13800,
        salaireNetPayeFCFA: 136200,
        statutPaiement: 'PAYE_VIREMENT_TRESOR',
        datePaiementEffectif: '2026-09-28',
        referenceVirementBancaireOuTresor: 'VIR-TRES-202609-0892',
        numeroBordereauPaie: 'BORD-PAIE-NIA-2026-09',
        observations: 'Paiement sans incident, assiduité 100% vérifiée.'
      },
      {
        id: 'SAL-2026-09-03',
        matriculeContractuel: 'CTR-NIA-2023-205',
        nomPrenom: 'M. Harouna Abdoulaye Boureima',
        corps: 'INSTITUTEUR_CONTRACTUEL',
        diplome: 'DEUG Lettres & Sciences de l\'Éducation',
        posteOccupe: 'Maître Adjoint Pédagogique',
        classeAssignee: 'CP Section 2',
        moisConcerne: 'Septembre 2026',
        salaireBaseFCFA: 130000,
        primeEloignementFCFA: 15000,
        primeZoneInsecuriteFCFA: 0,
        retenuesCnssIutsFCFA: 13200,
        salaireNetPayeFCFA: 131800,
        statutPaiement: 'PAYE_VIREMENT_TRESOR',
        datePaiementEffectif: '2026-09-28',
        referenceVirementBancaireOuTresor: 'VIR-TRES-202609-0893',
        numeroBordereauPaie: 'BORD-PAIE-NIA-2026-09',
        observations: 'Virement effectué sur compte Trésor individuel.'
      },
      {
        id: 'SAL-2026-09-04',
        matriculeContractuel: 'COMM-COGES-04',
        nomPrenom: 'M. Souley Amadou',
        corps: 'PERSONNEL_APPUI_COGES',
        diplome: 'Certificat Professionnel de Gardiennage',
        posteOccupe: 'Gardien de Sécurité Nocturne & Diurne',
        classeAssignee: 'Enceinte Globale Établissement',
        moisConcerne: 'Septembre 2026',
        salaireBaseFCFA: 75000,
        primeEloignementFCFA: 0,
        primeZoneInsecuriteFCFA: 10000,
        retenuesCnssIutsFCFA: 4500,
        salaireNetPayeFCFA: 80500,
        statutPaiement: 'PAYE_VIREMENT_TRESOR',
        datePaiementEffectif: '2026-09-29',
        referenceVirementBancaireOuTresor: 'VIR-COGES-202609-04',
        numeroBordereauPaie: 'BORD-PAIE-NIA-2026-09',
        observations: 'Pris en charge sur ressources propres du COGES.'
      },
      {
        id: 'SAL-2026-10-01',
        matriculeContractuel: 'CTR-NIA-2021-089',
        nomPrenom: 'M. Ousmane Mahamadou Sani',
        corps: 'INSTITUTEUR_CONTRACTUEL',
        diplome: 'CEAP Pédagogique Normalisé',
        posteOccupe: 'Maître Titulaire de Classe',
        classeAssignee: 'CM1 B',
        moisConcerne: 'Octobre 2026',
        salaireBaseFCFA: 140000,
        primeEloignementFCFA: 15000,
        primeZoneInsecuriteFCFA: 0,
        retenuesCnssIutsFCFA: 14500,
        salaireNetPayeFCFA: 140500,
        statutPaiement: 'MANDATEMENT_EN_COURS',
        numeroBordereauPaie: 'BORD-PAIE-NIA-2026-10',
        observations: 'État liquidatif déposé au Trésor pour virement fin de mois.'
      }
    ]
  }
};
