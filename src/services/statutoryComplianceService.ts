/**
 * SIGEA-MEN Niger - Service de Contrôle de Conformité Statutaire & Pilotage des Directives
 * Fondé sur la Loi N° 2007-26 du 23 juillet 2007 (Statut Général de la Fonction Publique Nigérienne),
 * le Décret N° 2024-042/PRN/MEN (Organisation du Ministère), le Décret N° 2021-349/PRN/MEN,
 * et l'Arrêté N° 0117/MEN/SG.
 */

import { 
  AnomalieConformiteStatutaire, 
  RapportConformiteStatutaire, 
  DirectiveMinisterielle, 
  WhatIfSimulationScenario, 
  WhatIfChaineImpact, 
  TypeOperationWhatIf,
  TypeAnomalieStatutaire,
  SeveriteAnomalieStatutaire,
  StatutResolutionAnomalie,
  CategorieFonctionPublique,
  AdministrationActeurConfig,
  ChaineApprobationReglementaire,
  SIGEAUser,
  TypeActeNomination
} from '../types/sigea';
import { AdminPlatformService, StructureOrganigrammeNode } from './adminPlatformService';
import { AuditLogger } from './auditLogger';

export class StatutoryComplianceService {
  private static anomaliesStorageKey = 'SIGEA_ANOMALIES_STATUTAIRES_V1';
  private static directivesStorageKey = 'SIGEA_DIRECTIVES_MINISTERIELLES_V1';
  private static simulationsStorageKey = 'SIGEA_WHATIF_SIMULATIONS_V1';

  // --- CATALOGUE DES RÈGLES DE CONFORMITÉ STATUTAIRE NIGÉRIENNE ---
  public static readonly REGLES_STATUTAIRES = [
    {
      code: 'REG-FP-01',
      nom: 'Exigence de Catégorie A1 pour Postes de Haut Commandement',
      baseLegale: 'Loi 2007-26, Art. 12 & Décret 2024-042, Art. 4',
      description: 'Les postes de Secrétaire Général, Directeurs Généraux, Inspecteur Général des Services et Conseillers Techniques exigent obligatoirement le grade de Catégorie A1 (Cadres de conception et de direction).',
      severite: 'BLOQUANT' as SeveriteAnomalieStatutaire
    },
    {
      code: 'REG-FP-02',
      nom: 'Compétence Liée - Nomination par Décret en Conseil des Ministres',
      baseLegale: 'Décret 2021-349 & Décret 2024-042',
      description: 'Le Secrétaire Général, les Directeurs Généraux et l\'Inspecteur Général doivent impérativement être nommés par Décret pris en Conseil des Ministres sur proposition du Ministre. Tout acte inférieur est entaché d\'incompétence juridique.',
      severite: 'BLOQUANT' as SeveriteAnomalieStatutaire
    },
    {
      code: 'REG-FP-03',
      nom: 'Incompatibilité d\'Ordonnancement et de Comptabilité Publique',
      baseLegale: 'Loi Organique LOLF & Décret Comptabilité Publique',
      description: 'Incompatibilité stricte entre ordonnateur et comptable public. Un responsable d\'ordonnancement ne peut gérer directement les caisses ou paiements.',
      severite: 'BLOQUANT' as SeveriteAnomalieStatutaire
    },
    {
      code: 'REG-FP-04',
      nom: 'Ancienneté Minimale pour Direction Régionale (DREN/DDEN)',
      baseLegale: 'Loi 2007-26, Art. 38 & Arrêté 0117/MEN',
      description: 'La fonction de Directeur Régional de l\'Éducation Nationale (DREN) requiert une ancienneté minimale de 5 années effectives en Catégorie A.',
      severite: 'MAJEUR' as SeveriteAnomalieStatutaire
    },
    {
      code: 'REG-FP-05',
      nom: 'Régularisation du Stage Probatoire (Titularisation)',
      baseLegale: 'Loi 2007-26, Art. 24',
      description: 'La durée du stage probatoire ne peut excéder 12 mois sans décision expresse de titularisation ou de prolongation dûment notifiée.',
      severite: 'MAJEUR' as SeveriteAnomalieStatutaire
    },
    {
      code: 'REG-FP-06',
      nom: 'Encadrement du Détachement et Mise à Disposition',
      baseLegale: 'Loi 2007-26, Art. 51 à 58',
      description: 'Tout fonctionnaire en détachement (projets PTF, bailleurs ou organismes internationaux) doit posséder un arrêté de détachement valide avec date de fin définie.',
      severite: 'MAJEUR' as SeveriteAnomalieStatutaire
    },
    {
      code: 'REG-FP-07',
      nom: 'Adéquation Diplôme et Qualification à l\'Inspectorat Pédagogique',
      baseLegale: 'Décret statut particulier corps enseignant',
      description: 'La fonction d\'Inspecteur Pédagogique (ICEP/IESG) nécessite l\'attestation de réussite au certificat d\'aptitude (CAPES/CAPED ou diplôme équivalent ENS/Université).',
      severite: 'MINEUR' as SeveriteAnomalieStatutaire
    }
  ];

  // --- INITIALISATION DES ANOMALIES STATUTAIRES DÉTECTÉES ---
  private static anomaliesInitiales: AnomalieConformiteStatutaire[] = [
    {
      id: 'ANOM-STAT-2026-001',
      acteurId: 'ACT-DIR-CENTRALE-003',
      matricule: 'MAT-FP-88412-B',
      nomComplet: 'M. Oumarou Moussa Daouda',
      genre: 'M',
      roleSI: 'ROLE_DIR_TECH',
      posteActuel: 'Directeur de la Promotion de la Scolarisation des Filles (DPSF)',
      niveauHierarchique: 5,
      structureId: 'STR-MEN-DPSF',
      structureNom: 'Direction de la Promotion de la Scolarisation des Filles',
      region: 'Niamey',
      typePersonnel: 'FONCTIONNAIRE',
      corps: 'Cadre de l\'Administration Scolaire',
      cadre: 'Secrétaires Principaux d\'Administration',
      categorieFP: 'B1',
      echelon: 6,
      indice: 1120,
      dateNomination: '2024-03-12',
      acteNominationReference: 'Arrêté N° 0214/MEN/SG',
      acteNominationType: 'ARRETE_MINISTERIEL',
      acteNominationSignataire: 'Ministre de l\'Éducation Nationale',
      typeAnomalie: 'GRADE_INCOMPATIBLE',
      severite: 'BLOQUANT',
      titreAnomalie: 'Catégorie B1 occupant un poste de Directeur Technique Central (Exige A1)',
      description: 'L\'agent titulaire d\'un grade de catégorie B1 exerce la fonction de Directeur Technique (Niveau 5), en violation des statuts régissant les emplois de direction centrale de l\'État.',
      texteDeLoiViole: 'Loi 2007-26, Art. 12 & Décret 2024-042, Art. 18',
      exigenceLegale: 'Les Directions Techniques Centrales sont exclusivement réservées aux fonctionnaires de Catégorie A1 ayant au moins 5 ans d\'ancienneté dans le corps.',
      situationActuelle: 'Cadre de Catégorie B1 (Secrétaire Principal) affecté comme ordonnateur technique de direction centrale.',
      impactRisque: 'Risque d\'annulation contentieuse de tous les visas techniques émis et blocage des audits de conformité de la Banque Mondiale / PTF.',
      recommandationCorrective: 'Régulariser par nomination d\'un cadre A1 et proposer pour l\'agent actuel une affectation de Chef de Division ou Adjoint technique conforme à son grade B1.',
      projetActeCorrection: {
        typeActeSuggere: 'ARRETE_MINISTERIEL',
        titreProjet: 'Arrêté ministériel portant nomination du Directeur de la DPSF et réaffectation statutaire',
        signataireRequis: 'Mr Le Ministre de l\'Éducation Nationale',
        visaRequis: 'Visa préalable du Ministre de la Fonction Publique et du SG/MEN',
        delaiRegularisationJours: 15
      },
      statutResolution: 'A_TRAITER',
      dateDetection: '2026-09-18',
      derniereVerification: '2026-09-29'
    },
    {
      id: 'ANOM-STAT-2026-002',
      acteurId: 'ACT-DIR-009',
      matricule: 'MAT-FP-99041-A',
      nomComplet: 'Mme Zeinabou Boubacar Saley',
      genre: 'F',
      roleSI: 'ROLE_DG_QUALITE',
      posteActuel: 'Directrice Générale de la Promotion de la Qualité (DGPQ)',
      niveauHierarchique: 4,
      structureId: 'STR-MEN-DGPQ',
      structureNom: 'Direction Générale de la Promotion de la Qualité',
      region: 'Niamey',
      typePersonnel: 'FONCTIONNAIRE',
      corps: 'Cadre Supérieur de l\'Enseignement',
      cadre: 'Inspecteurs Pédagogiques Principaux',
      categorieFP: 'A1',
      echelon: 5,
      indice: 1650,
      dateNomination: '2025-06-10',
      acteNominationReference: 'Arrêté Ministériel N° 0642/MEN',
      acteNominationType: 'ARRETE_MINISTERIEL',
      acteNominationSignataire: 'Ministre de l\'Éducation Nationale',
      typeAnomalie: 'TYPE_ACTE_ILLEGAL',
      severite: 'BLOQUANT',
      titreAnomalie: 'Directrice Générale nommée par Arrêté au lieu d\'un Décret en Conseil des Ministres',
      description: 'La nomination au poste de Directrice Générale (Niveau 4) a été formalisée par un simple Arrêté Ministériel au lieu d\'un Décret délibéré en Conseil des Ministres.',
      texteDeLoiViole: 'Décret N° 2024-042/PRN/MEN, Art. 6 & Constitution / Titre Régalien',
      exigenceLegale: 'Les Directeurs Généraux d\'administration centrale sont nommés par Décret du Président de la République pris en Conseil des Ministres, sur proposition du Ministre de tutelle.',
      situationActuelle: 'Nomination sous Arrêté Ministériel sans Décret présidentiel de confirmation au Journal Officiel.',
      impactRisque: 'Fragilité juridique des actes réglementaires et des homologations pédagogiques signées par la Direction Générale.',
      recommandationCorrective: 'Soumettre d\'urgence le projet de Décret individuel de nomination en Conseil des Ministres sous visa de Mr Le Ministre de l\'Éducation Nationale.',
      projetActeCorrection: {
        typeActeSuggere: 'DECRET_PRESIDENTIEL',
        titreProjet: 'Décret portant confirmation et nomination de la Directrice Générale de la DGPQ',
        signataireRequis: 'Mr Le Président, Chef de l\'État & Mr Le Premier Ministre',
        visaRequis: 'Rapport conjoint MEN / Fonction Publique',
        delaiRegularisationJours: 30
      },
      statutResolution: 'EN_COURS_REGULARISATION',
      dateDetection: '2026-09-15',
      derniereVerification: '2026-09-29'
    },
    {
      id: 'ANOM-STAT-2026-003',
      acteurId: 'ACT-DREN-DIFFA-001',
      matricule: 'MAT-FP-10492-C',
      nomComplet: 'M. Harouna Mounkaila Lawali',
      genre: 'M',
      roleSI: 'ROLE_DREN',
      posteActuel: 'Directeur Régional de l\'Éducation Nationale de Diffa',
      niveauHierarchique: 9,
      structureId: 'STR-DREN-DIFFA',
      structureNom: 'Direction Régionale de l\'Éducation Nationale (DREN) de Diffa',
      region: 'Diffa',
      typePersonnel: 'FONCTIONNAIRE',
      corps: 'Cadre de l\'Enseignement Secondaire',
      cadre: 'Professeurs Certifiés de CEG',
      categorieFP: 'A2',
      echelon: 2,
      indice: 1040,
      dateNomination: '2025-11-04',
      acteNominationReference: 'Arrêté N° 0881/MEN/SG/DRH',
      acteNominationType: 'ARRETE_MINISTERIEL',
      acteNominationSignataire: 'Ministre de l\'Éducation Nationale',
      typeAnomalie: 'ANCIENNETE_INSUFFISANTE',
      severite: 'MAJEUR',
      titreAnomalie: 'Ancienneté insuffisante pour fonction de commandement territorial DREN (2 ans vs 5 ans requis)',
      description: 'L\'agent a été promu Directeur Régional avec seulement 2 années et 3 mois d\'ancienneté en catégorie A2, alors que la réglementation exige au moins 5 années effectives.',
      texteDeLoiViole: 'Arrêté N° 0117/MEN/SG, Art. 45 & Loi 2007-26, Art. 38',
      exigenceLegale: 'Les postes de commandement régional DREN requièrent au minimum 5 ans d\'ancienneté effective dans le grade de Catégorie A1 ou A2.',
      situationActuelle: 'Ancienneté effective au 29/09/2026 : 2 ans et 4 mois.',
      impactRisque: 'Contestation hiérarchique par les chefs d\'inspection ICEP plus gradés et risque de grief devant le Conseil d\'État.',
      recommandationCorrective: 'Adjoindre un Conseiller Technique Principal ou régulariser par dérogation ministérielle motivée pour zone de souveraineté sécuritaire (Diffa).',
      projetActeCorrection: {
        typeActeSuggere: 'ARRETE_MINISTERIEL',
        titreProjet: 'Arrêté portant dérogation exceptionnelle d\'ancienneté pour impératif de service en zone frontalière',
        signataireRequis: 'Mr Le Ministre de l\'Éducation Nationale',
        visaRequis: 'Avis motivé du Gouverneur de la Région de Diffa',
        delaiRegularisationJours: 20
      },
      statutResolution: 'A_TRAITER',
      dateDetection: '2026-09-20',
      derniereVerification: '2026-09-29'
    },
    {
      id: 'ANOM-STAT-2026-004',
      acteurId: 'ACT-PTF-COORD-002',
      matricule: 'MAT-FP-77215-D',
      nomComplet: 'Mme Fati Malam Chaibou',
      genre: 'F',
      roleSI: 'ROLE_CELLULE',
      posteActuel: 'Coordonnatrice Adjointe Projet Banque Mondiale (PEEF)',
      niveauHierarchique: 8,
      structureId: 'STR-MEN-DEP',
      structureNom: 'Direction des Études et de la Programmation (DEP)',
      region: 'Niamey',
      typePersonnel: 'FONCTIONNAIRE',
      corps: 'Planificateurs de l\'Éducation',
      cadre: 'Administrateurs de l\'Éducation',
      categorieFP: 'A1',
      echelon: 4,
      indice: 1420,
      dateNomination: '2023-01-15',
      acteNominationReference: 'Arrêté N° 0041/MFP/MEN',
      acteNominationType: 'ARRETE_MINISTERIEL',
      acteNominationSignataire: 'Ministre de la Fonction Publique',
      typeAnomalie: 'DETACHEMENT_EXPIRE_OU_IRREGULIER',
      severite: 'MAJEUR',
      titreAnomalie: 'Arrêté de détachement auprès du projet bailleur expiré depuis 9 mois',
      description: 'L\'arrêté de détachement triennal auprès de la cellule fiduciaire du projet bailleur est arrivé à terme le 31 décembre 2025 sans renouvellement exprès.',
      texteDeLoiViole: 'Loi 2007-26, Art. 53 (Positions Statutaires - Détachement)',
      exigenceLegale: 'Le détachement est accordé pour une durée maximale de 3 ans, renouvelable expressément par arrêté conjoint MFP/MEN. À défaut, l\'agent doit être réintégré.',
      situationActuelle: 'Détachement échu depuis 9 mois, maintien irrégulier sur la grille de primes projet sans base légale en vigueur.',
      impactRisque: 'Risque de rejet des décaissements et non-éligibilité des salaires lors de l\'audit semestriel de la Banque Mondiale.',
      recommandationCorrective: 'Instruire immédiatement la DRH pour transmission de la demande de renouvellement au Ministère de la Fonction Publique.',
      projetActeCorrection: {
        typeActeSuggere: 'ARRETE_MINISTERIEL',
        titreProjet: 'Arrêté conjoint portant renouvellement de détachement auprès du PEEF',
        signataireRequis: 'Ministre de la Fonction Publique & Mr Le Ministre de l\'Éducation Nationale',
        visaRequis: 'Attestation de disponibilité de crédits du Coordonnateur Projet',
        delaiRegularisationJours: 10
      },
      statutResolution: 'EN_COURS_REGULARISATION',
      dateDetection: '2026-09-12',
      derniereVerification: '2026-09-29'
    },
    {
      id: 'ANOM-STAT-2026-005',
      acteurId: 'ACT-DRFM-COMPTA-001',
      matricule: 'MAT-FP-65231-X',
      nomComplet: 'M. Mahamadou Sani Bello',
      genre: 'M',
      roleSI: 'ROLE_DIR_DRFM',
      posteActuel: 'Chef de Division de l\'Exécution Budgétaire & Régisseur Spécial Cantines',
      niveauHierarchique: 7,
      structureId: 'STR-MEN-DRFM',
      structureNom: 'Direction des Ressources Financières et du Matériel (DRFM)',
      region: 'Niamey',
      typePersonnel: 'FONCTIONNAIRE',
      corps: 'Cadre des Services Financiers',
      cadre: 'Inspecteurs du Trésor et des Finances',
      categorieFP: 'A1',
      echelon: 3,
      indice: 1350,
      dateNomination: '2024-09-01',
      acteNominationReference: 'Décision N° 0714/MEN/SG',
      acteNominationType: 'DECISION_SG',
      acteNominationSignataire: 'Secrétaire Général du MEN',
      typeAnomalie: 'CUMUL_ORDONNATEUR_COMPTABLE',
      severite: 'BLOQUANT',
      titreAnomalie: 'Cumul prohibé de fonctions : Ordonnancement de dépenses et Régie d\'avances cantines',
      description: 'L\'agent cumule les fonctions d\'ordonnateur secondaire délégué (engagement de mandats LOLF) et de régisseur spécial d\'avances vivres.',
      texteDeLoiViole: 'Loi Organique N° 2012-09 relative aux Lois de Finances & Décret portant Règlement Général sur la Comptabilité Publique',
      exigenceLegale: 'Principe républicain fondamental d\'incompatibilité stricte entre les fonctions d\'ordonnateur et de comptable/régisseur de deniers publics.',
      situationActuelle: 'Double attribution informatique : visa d\'ordonnancement financier et scellement des paiements directs aux fournisseurs.',
      impactRisque: 'Risque de mise en débet par la Cour des Comptes du Niger et blocage de la certification des comptes publics 2026.',
      recommandationCorrective: 'Séparer immédiatement les attributions en nommant un régisseur distinct sous cautionnement du Trésor Public et révoquer les privilèges d\'ordonnancement.',
      projetActeCorrection: {
        typeActeSuggere: 'DECISION_SG',
        titreProjet: 'Décision portant nomination d\'un régisseur titulaire et cessation de cumul',
        signataireRequis: 'Secrétaire Général du MEN sous visa de Mr Le Ministre de l\'Éducation Nationale',
        visaRequis: 'Visa obligatoire du Contrôleur Financier de l\'État',
        delaiRegularisationJours: 5
      },
      statutResolution: 'A_TRAITER',
      dateDetection: '2026-09-22',
      derniereVerification: '2026-09-29'
    },
    {
      id: 'ANOM-STAT-2026-006',
      acteurId: 'ACT-DIR-EP-014',
      matricule: 'MAT-FP-11883-M',
      nomComplet: 'M. Souley Amadou Garba',
      genre: 'M',
      roleSI: 'ROLE_ETAB_DIR_PRIMAIRE',
      posteActuel: 'Directeur de l\'École Primaire Publique Gamkallé 2',
      niveauHierarchique: 18,
      structureId: 'STR-ETAB-EP-GAMKALLE2',
      structureNom: 'École Primaire Gamkallé 2 (Niamey IV)',
      region: 'Niamey',
      typePersonnel: 'FONCTIONNAIRE',
      corps: 'Cadre de l\'Enseignement du 1er Degré',
      cadre: 'Instituteurs Adjoints',
      categorieFP: 'C',
      echelon: 8,
      indice: 780,
      dateNomination: '2023-10-01',
      acteNominationReference: 'Décision DREN N° 0451/DREN/NMY',
      acteNominationType: 'DECISION_SG',
      acteNominationSignataire: 'Directeur Régional DREN Niamey',
      typeAnomalie: 'GRADE_INCOMPATIBLE',
      severite: 'MINEUR',
      titreAnomalie: 'Instituteur Adjoint (Catégorie C) affecté à la direction d\'un groupe scolaire de plus de 12 classes',
      description: 'L\'école compte 14 classes pédagogiques alors que la réglementation réserve la direction des groupes scolaires de plus de 6 classes aux Instituteurs Titulaires (Catégorie B1/B2).',
      texteDeLoiViole: 'Arrêté N° 0117/MEN/SG, Art. 62 & Statut des Écoles Primaires',
      exigenceLegale: 'La direction d\'une école primaire de plus de 6 classes exige la qualification d\'Instituteur Titulaire (Catégorie B). Les instituteurs adjoints ne peuvent diriger que des écoles de moins de 4 classes.',
      situationActuelle: 'Instituteur Adjoint Catégorie C en charge d\'un effectif de 720 élèves.',
      impactRisque: 'Difficultés dans l\'encadrement pédagogique des maîtres titulaires subordonnés et non-conformité aux normes ministérielles.',
      recommandationCorrective: 'Nommer un Instituteur Titulaire lors du prochain mouvement national de mutations et maintenir l\'agent comme adjoint pédagogique.',
      projetActeCorrection: {
        typeActeSuggere: 'NOTE_SERVICE',
        titreProjet: 'Note de service portant réorganisation de la direction de l\'EP Gamkallé 2',
        signataireRequis: 'Directeur Régional de l\'Éducation Nationale (DREN) Niamey',
        visaRequis: 'Visa de l\'Inspecteur Chef d\'ICEP Niamey IV',
        delaiRegularisationJours: 45
      },
      statutResolution: 'A_TRAITER',
      dateDetection: '2026-09-05',
      derniereVerification: '2026-09-29'
    }
  ];

  // --- CATALOGUE DES DIRECTIVES MINISTÉRIELLES RÉCENTES (2026) ---
  private static directivesInitiales: DirectiveMinisterielle[] = [
    {
      id: 'DIR-MEN-2026-012',
      reference: 'Directive N° 012/2026/MENAPLN/CAB',
      titre: 'Transmission obligatoire et scellement WORM des états nominatifs et matriculaires des personnels',
      dateSignature: '2026-08-25',
      dateEffet: '2026-09-01',
      signataire: 'Mr Le Ministre de l\'Éducation Nationale',
      signataireRole: 'Ministre de l\'Éducation Nationale, de l\'Alphabétisation et de la Promotion des Langues Nationales',
      priorite: 'URGENTE',
      delaiExecutionJours: 10,
      structuresCiblesCount: 248,
      structuresAyantReponduCount: 236,
      tauxPriseEnCompte: 95.16,
      delaiMoyenPriseEnCompteHeures: 18.4,
      resume: 'Obligation de télédéclarer sous 10 jours l\'état exhaustif des agents en poste dans chaque structure déconcentrée afin d\'éliminer les postes fantômes avant la rentrée 2026.',
      domaine: 'Ressources Humaines & MDM',
      repartitionReponsesTemps: {
        moins24h: 142,
        de24ha48h: 58,
        de48ha72h: 24,
        plus72h: 12,
        nonRepondu: 12
      },
      reponsesParRegion: [
        { region: 'Niamey', total: 42, repondu: 42, taux: 100, delaiMoyenHeures: 8.5 },
        { region: 'Dosso', total: 32, repondu: 32, taux: 100, delaiMoyenHeures: 14.2 },
        { region: 'Tahoua', total: 38, repondu: 36, taux: 94.7, delaiMoyenHeures: 19.8 },
        { region: 'Maradi', total: 40, repondu: 39, taux: 97.5, delaiMoyenHeures: 16.1 },
        { region: 'Zinder', total: 38, repondu: 36, taux: 94.7, delaiMoyenHeures: 21.0 },
        { region: 'Tillabéri', total: 30, repondu: 27, taux: 90.0, delaiMoyenHeures: 26.4 },
        { region: 'Diffa', total: 16, repondu: 14, taux: 87.5, delaiMoyenHeures: 29.8 },
        { region: 'Agadez', total: 12, repondu: 10, taux: 83.3, delaiMoyenHeures: 34.0 }
      ],
      reponsesParNiveau: [
        { niveauLabel: 'Cabinet & Directions Centrales', niveauCode: 'CENTRAL', total: 24, repondu: 24, taux: 100 },
        { niveauLabel: 'Directions Régionales (DREN)', niveauCode: 'DREN', total: 8, repondu: 8, taux: 100 },
        { niveauLabel: 'Directions Départementales (DDEN)', niveauCode: 'DDEN', total: 36, repondu: 35, taux: 97.2 },
        { niveauLabel: 'Inspections de Base (ICEP/IESG)', niveauCode: 'ICEP', total: 180, repondu: 169, taux: 93.8 }
      ],
      statut: 'EXECUTE_TOTALEMENT'
    },
    {
      id: 'DIR-MEN-2026-015',
      reference: 'Directive N° 015/2026/MENAPLN/SG',
      titre: 'Mise en conformité statutaire immédiate des délégations de signatures financières et cantines',
      dateSignature: '2026-09-05',
      dateEffet: '2026-09-08',
      signataire: 'Mr Le Ministre de l\'Éducation Nationale',
      signataireRole: 'Ministre de l\'Éducation Nationale, de l\'Alphabétisation et de la Promotion des Langues Nationales',
      priorite: 'STRATEGIQUE',
      delaiExecutionJours: 7,
      structuresCiblesCount: 195,
      structuresAyantReponduCount: 178,
      tauxPriseEnCompte: 91.28,
      delaiMoyenPriseEnCompteHeures: 22.6,
      resume: 'Interdiction absolue de tout cumul ordonnateur/comptable et obligation de déposer les spécimens de signatures électroniques PKI certifiés au niveau central.',
      domaine: 'Finances Publiques & Gouvernance',
      repartitionReponsesTemps: {
        moins24h: 96,
        de24ha48h: 48,
        de48ha72h: 22,
        plus72h: 12,
        nonRepondu: 17
      },
      reponsesParRegion: [
        { region: 'Niamey', total: 36, repondu: 36, taux: 100, delaiMoyenHeures: 11.2 },
        { region: 'Dosso', total: 25, repondu: 24, taux: 96.0, delaiMoyenHeures: 18.0 },
        { region: 'Tahoua', total: 30, repondu: 27, taux: 90.0, delaiMoyenHeures: 24.5 },
        { region: 'Maradi', total: 32, repondu: 30, taux: 93.8, delaiMoyenHeures: 21.3 },
        { region: 'Zinder', total: 30, repondu: 27, taux: 90.0, delaiMoyenHeures: 25.1 },
        { region: 'Tillabéri', total: 24, repondu: 20, taux: 83.3, delaiMoyenHeures: 31.7 },
        { region: 'Diffa', total: 10, repondu: 8, taux: 80.0, delaiMoyenHeures: 36.2 },
        { region: 'Agadez', total: 8, repondu: 6, taux: 75.0, delaiMoyenHeures: 39.0 }
      ],
      reponsesParNiveau: [
        { niveauLabel: 'Cabinet & Directions Centrales', niveauCode: 'CENTRAL', total: 20, repondu: 20, taux: 100 },
        { niveauLabel: 'Directions Régionales (DREN)', niveauCode: 'DREN', total: 8, repondu: 8, taux: 100 },
        { niveauLabel: 'Directions Départementales (DDEN)', niveauCode: 'DDEN', total: 36, repondu: 34, taux: 94.4 },
        { niveauLabel: 'Inspections de Base (ICEP/IESG)', niveauCode: 'ICEP', total: 131, repondu: 116, taux: 88.5 }
      ],
      statut: 'EN_COURS_DEPLOIEMENT'
    },
    {
      id: 'DIR-MEN-2026-019',
      reference: 'Directive N° 019/2026/MENAPLN/CAB',
      titre: 'Application stricte de la Règle Zéro Orphelin et rattachement des agents non affectés',
      dateSignature: '2026-09-12',
      dateEffet: '2026-09-15',
      signataire: 'Mr Le Ministre de l\'Éducation Nationale',
      signataireRole: 'Ministre de l\'Éducation Nationale, de l\'Alphabétisation et de la Promotion des Langues Nationales',
      priorite: 'URGENTE',
      delaiExecutionJours: 5,
      structuresCiblesCount: 220,
      structuresAyantReponduCount: 204,
      tauxPriseEnCompte: 92.73,
      delaiMoyenPriseEnCompteHeures: 16.8,
      resume: 'Mise en demeure des DREN et DDEN de régulariser tout personnel sans supérieur N+1 ou sans rattachement officiel à un code structure de l\'organigramme.',
      domaine: 'Organigramme & Hiérarchie',
      repartitionReponsesTemps: {
        moins24h: 128,
        de24ha48h: 52,
        de48ha72h: 16,
        plus72h: 8,
        nonRepondu: 16
      },
      reponsesParRegion: [
        { region: 'Niamey', total: 38, repondu: 38, taux: 100, delaiMoyenHeures: 7.9 },
        { region: 'Dosso', total: 28, repondu: 27, taux: 96.4, delaiMoyenHeures: 13.5 },
        { region: 'Tahoua', total: 34, repondu: 32, taux: 94.1, delaiMoyenHeures: 17.2 },
        { region: 'Maradi', total: 35, repondu: 34, taux: 97.1, delaiMoyenHeures: 15.0 },
        { region: 'Zinder', total: 33, repondu: 31, taux: 93.9, delaiMoyenHeures: 19.4 },
        { region: 'Tillabéri', total: 26, repondu: 23, taux: 88.5, delaiMoyenHeures: 24.1 },
        { region: 'Diffa', total: 14, repondu: 11, taux: 78.6, delaiMoyenHeures: 27.5 },
        { region: 'Agadez', total: 12, repondu: 8, taux: 66.7, delaiMoyenHeures: 32.0 }
      ],
      reponsesParNiveau: [
        { niveauLabel: 'Cabinet & Directions Centrales', niveauCode: 'CENTRAL', total: 22, repondu: 22, taux: 100 },
        { niveauLabel: 'Directions Régionales (DREN)', niveauCode: 'DREN', total: 8, repondu: 8, taux: 100 },
        { niveauLabel: 'Directions Départementales (DDEN)', niveauCode: 'DDEN', total: 36, repondu: 35, taux: 97.2 },
        { niveauLabel: 'Inspections de Base (ICEP/IESG)', niveauCode: 'ICEP', total: 154, repondu: 139, taux: 90.3 }
      ],
      statut: 'EN_COURS_DEPLOIEMENT'
    },
    {
      id: 'DIR-MEN-2026-022',
      reference: 'Directive N° 022/2026/MENAPLN/SG',
      titre: 'Garantie de continuité de service en mode hors-ligne dans les établissements du Sahel et zones d\'urgence',
      dateSignature: '2026-09-18',
      dateEffet: '2026-09-20',
      signataire: 'Mr Le Ministre de l\'Éducation Nationale',
      signataireRole: 'Ministre de l\'Éducation Nationale, de l\'Alphabétisation et de la Promotion des Langues Nationales',
      priorite: 'STRATEGIQUE',
      delaiExecutionJours: 14,
      structuresCiblesCount: 310,
      structuresAyantReponduCount: 265,
      tauxPriseEnCompte: 85.48,
      delaiMoyenPriseEnCompteHeures: 31.5,
      resume: 'Déploiement des kits de synchronisation locale résiliente et chiffrement AES-256 pour les écoles des zones à connectivité intermittente de Tillabéri, Diffa et Agadez.',
      domaine: 'Infrastructures & Résilience',
      repartitionReponsesTemps: {
        moins24h: 88,
        de24ha48h: 74,
        de48ha72h: 56,
        plus72h: 47,
        nonRepondu: 45
      },
      reponsesParRegion: [
        { region: 'Niamey', total: 48, repondu: 48, taux: 100, delaiMoyenHeures: 12.0 },
        { region: 'Dosso', total: 38, repondu: 36, taux: 94.7, delaiMoyenHeures: 22.3 },
        { region: 'Tahoua', total: 46, repondu: 40, taux: 87.0, delaiMoyenHeures: 33.1 },
        { region: 'Maradi', total: 48, repondu: 44, taux: 91.7, delaiMoyenHeures: 28.5 },
        { region: 'Zinder', total: 45, repondu: 39, taux: 86.7, delaiMoyenHeures: 34.8 },
        { region: 'Tillabéri', total: 40, repondu: 29, taux: 72.5, delaiMoyenHeures: 46.2 },
        { region: 'Diffa', total: 25, repondu: 16, taux: 64.0, delaiMoyenHeures: 52.0 },
        { region: 'Agadez', total: 20, repondu: 13, taux: 65.0, delaiMoyenHeures: 50.4 }
      ],
      reponsesParNiveau: [
        { niveauLabel: 'Cabinet & Directions Centrales', niveauCode: 'CENTRAL', total: 24, repondu: 24, taux: 100 },
        { niveauLabel: 'Directions Régionales (DREN)', niveauCode: 'DREN', total: 8, repondu: 8, taux: 100 },
        { niveauLabel: 'Directions Départementales (DDEN)', niveauCode: 'DDEN', total: 36, repondu: 33, taux: 91.7 },
        { niveauLabel: 'Inspections de Base (ICEP/IESG)', niveauCode: 'ICEP', total: 242, repondu: 200, taux: 82.6 }
      ],
      statut: 'EN_COURS_DEPLOIEMENT'
    }
  ];

  // --- SCÉNARIOS SIMULATION WHAT-IF RESTRUCTURATION ORGANIGRAMME ---
  private static scenariosWhatIfInitiaux: WhatIfSimulationScenario[] = [
    {
      id: 'SCEN-WHATIF-001',
      titre: 'Rattachement direct de la DEXCO (Examens & Concours) sous l\'autorité du Secrétariat Général',
      description: 'Simulation du transfert hiérarchique de la Direction des Examens et Concours (DEXCO) depuis la Direction Générale des Enseignements vers la tutelle directe du Secrétariat Général pour raccourcir le circuit de délibération des jurys nationaux.',
      typeOperation: 'DEPLACEMENT_SERVICE',
      sourceStructureId: 'STR-MEN-DEXCO',
      sourceStructureNom: 'Direction des Examens et Concours (DEXCO)',
      sourceStructureType: 'DIRECTION_TECHNIQUE',
      targetStructureId: 'STR-MEN-SG',
      targetStructureNom: 'Secrétariat Général du MEN',
      impactsChaines: [
        {
          chaineId: 'CHN-EXA-001',
          chaineCode: 'CHN-EXAMENS-BEPC-BAC',
          chaineNom: 'Circuit de Délibération et Homologation des Procès-Verbaux d\'Examens',
          domaine: 'EXAMENS_ET_CONCOURS',
          anciennesEtapes: [
            { ordre: 1, role: 'ROLE_DIR_TECH', roleLabel: 'Directeur DEXCO', niveau: 5, libelleEtape: 'Consolidation des PV de Délibérations', delaiJours: 2 },
            { ordre: 2, role: 'ROLE_DG_ENSEIGNEMENTS', roleLabel: 'Directeur Général des Enseignements (DGE)', niveau: 4, libelleEtape: 'Avis Technique Pédagogique', delaiJours: 3 },
            { ordre: 3, role: 'ROLE_SG', roleLabel: 'Secrétaire Général', niveau: 2, libelleEtape: 'Contrôle Réglementaire & Visa', delaiJours: 2 },
            { ordre: 4, role: 'ROLE_MINISTRE', roleLabel: 'Mr Le Ministre de l\'Éducation Nationale', niveau: 0, libelleEtape: 'Arrêté d\'Homologation Définitive', delaiJours: 2 }
          ],
          nouvellesEtapes: [
            { ordre: 1, role: 'ROLE_DIR_TECH', roleLabel: 'Directeur DEXCO', niveau: 5, libelleEtape: 'Consolidation des PV de Délibérations', delaiJours: 2 },
            { ordre: 2, role: 'ROLE_SG', roleLabel: 'Secrétaire Général', niveau: 2, libelleEtape: 'Contrôle Réglementaire Direct & Visa', delaiJours: 2 },
            { ordre: 3, role: 'ROLE_MINISTRE', roleLabel: 'Mr Le Ministre de l\'Éducation Nationale', niveau: 0, libelleEtape: 'Arrêté d\'Homologation Définitive', delaiJours: 1 }
          ],
          variationNombreEtapes: -1,
          ancienDelaiTotalJours: 9,
          nouveauDelaiTotalJours: 5,
          gainOuPerteDelaiJours: -4,
          goulotsEtranglementDetectes: [
            'Augmentation modérée de la charge de révision du SG (+15 dossiers sensibles par session)',
            'Suppression du visa intermédiaire DGE compensée par rapport conjoint'
          ],
          alertesConformiteReglementaire: [
            'Conforme à la Loi 2007-26 : Le SG a compétence générale de coordination de tous les services techniques.',
            'Nécessite la modification de l\'article 14 du Décret d\'organisation N° 2024-042/PRN/MEN.'
          ],
          estConformeLoi2007_26: true
        },
        {
          chaineId: 'CHN-FIN-003',
          chaineCode: 'CHN-INDEMNITES-JURYS',
          chaineNom: 'Ordonnancement et Paiement des Indemnités des Correcteurs et Présidents de Centres',
          domaine: 'FINANCES_LOLF',
          anciennesEtapes: [
            { ordre: 1, role: 'ROLE_DIR_TECH', roleLabel: 'Directeur DEXCO', niveau: 5, libelleEtape: 'État liquidatif des vacations', delaiJours: 3 },
            { ordre: 2, role: 'ROLE_DG_ENSEIGNEMENTS', roleLabel: 'DG Enseignements', niveau: 4, libelleEtape: 'Contrôle des présences effectives', delaiJours: 4 },
            { ordre: 3, role: 'ROLE_DIR_DRFM', roleLabel: 'Directeur DRFM', niveau: 5, libelleEtape: 'Engagement LOLF', delaiJours: 3 },
            { ordre: 4, role: 'ROLE_SG', roleLabel: 'Secrétaire Général', niveau: 2, libelleEtape: 'Visa d\'Ordonnancement', delaiJours: 2 }
          ],
          nouvellesEtapes: [
            { ordre: 1, role: 'ROLE_DIR_TECH', roleLabel: 'Directeur DEXCO', niveau: 5, libelleEtape: 'État liquidatif direct avec pièces justificatives', delaiJours: 3 },
            { ordre: 2, role: 'ROLE_DIR_DRFM', roleLabel: 'Directeur DRFM', niveau: 5, libelleEtape: 'Engagement LOLF direct', delaiJours: 2 },
            { ordre: 3, role: 'ROLE_SG', roleLabel: 'Secrétaire Général', niveau: 2, libelleEtape: 'Visa d\'Ordonnancement', delaiJours: 2 }
          ],
          variationNombreEtapes: -1,
          ancienDelaiTotalJours: 12,
          nouveauDelaiTotalJours: 7,
          gainOuPerteDelaiJours: -5,
          goulotsEtranglementDetectes: [
            'Aucun goulot : allégement substantiel du circuit évitant les retards de paiement aux enseignants.'
          ],
          alertesConformiteReglementaire: [
            'Respecte l\'incompatibilité ordonnateur / comptable (DRFM engage, SG ordonnance, Trésor paie).'
          ],
          estConformeLoi2007_26: true
        }
      ],
      scoreFluiditeAvant: 68,
      scoreFluiditeApres: 89,
      variationChargeTravailCible: 12.5,
      indiceRisqueJuridique: 'FAIBLE',
      statutFaisabilite: 'RECOMMANDÉ',
      syntheseImpactAvis: 'Scénario fortement bénéfique : Réduction de 4 à 5 jours des délais critiques de proclamation des examens nationaux et des paiements de vacation, sans enfreindre la séparation des compétences républicaines.',
      dateCreation: '2026-09-25'
    },
    {
      id: 'SCEN-WHATIF-002',
      titre: 'Création d\'une Direction Générale de la Transformation Numérique & SIGEA (DGTN-SIGEA)',
      description: 'Simulation du regroupement de la Division Informatique, de la Cellule Statistiques Scolaires et de la Cellule Cartographie au sein d\'une Direction Générale dédiée (Niveau 4) avec rattachement de tous les administrateurs SIGEA régionaux.',
      typeOperation: 'CREATION_NOUVELLE_DIRECTION',
      sourceStructureId: 'DIV-INFO-MEN',
      sourceStructureNom: 'Division Informatique & DSI',
      sourceStructureType: 'DIVISION',
      targetStructureId: 'STR-MEN-CABINET',
      targetStructureNom: 'Cabinet du Ministre (Sous tutelle directe)',
      impactsChaines: [
        {
          chaineId: 'CHN-ADM-002',
          chaineCode: 'CHN-HABILITATIONS-SIGEA',
          chaineNom: 'Attribution et Révocation des Droits Régaliens & Scellement WORM',
          domaine: 'ADMINISTRATION_SECURITE',
          anciennesEtapes: [
            { ordre: 1, role: 'ROLE_CELLULE_DSI', roleLabel: 'Chef Cellule DSI', niveau: 8, libelleEtape: 'Instruction technique', delaiJours: 1 },
            { ordre: 2, role: 'ROLE_DIR_TECH', roleLabel: 'Directeur DEP', niveau: 5, libelleEtape: 'Avis opportunité', delaiJours: 2 },
            { ordre: 3, role: 'ROLE_SG', roleLabel: 'Secrétaire Général', niveau: 2, libelleEtape: 'Visa d\'habilitation', delaiJours: 3 }
          ],
          nouvellesEtapes: [
            { ordre: 1, role: 'ROLE_DG', roleLabel: 'Directeur Général DGTN', niveau: 4, libelleEtape: 'Validation cryptographique & décision directe', delaiJours: 1 },
            { ordre: 2, role: 'ROLE_SG', roleLabel: 'Secrétaire Général', niveau: 2, libelleEtape: 'Contrôle à postériori et scellement WORM', delaiJours: 1 }
          ],
          variationNombreEtapes: -1,
          ancienDelaiTotalJours: 6,
          nouveauDelaiTotalJours: 2,
          gainOuPerteDelaiJours: -4,
          goulotsEtranglementDetectes: [
            'Exige la nomination par Décret en Conseil des Ministres d\'un cadre A1 spécialisé en informatique de l\'État.'
          ],
          alertesConformiteReglementaire: [
            'La création d\'une Direction Générale relève impérativement de la compétence du Président de la République par Décret en Conseil des Ministres (Art. 12 Loi 2007-26).'
          ],
          estConformeLoi2007_26: true
        }
      ],
      scoreFluiditeAvant: 60,
      scoreFluiditeApres: 92,
      variationChargeTravailCible: -8.0,
      indiceRisqueJuridique: 'FAIBLE',
      statutFaisabilite: 'RECOMMANDÉ',
      syntheseImpactAvis: 'Scénario souverain 2026 : Donne au SIGEA et à la souveraineté numérique du Niger le rang institutionnel requis pour interagir à égalité avec les partenaires financiers et les ministères régaliens.',
      dateCreation: '2026-09-28'
    },
    {
      id: 'SCEN-WHATIF-003',
      titre: 'Fusion des Directions Régionales DREN Tillabéri et Niamey-Périphérie',
      description: 'Scénario test de fusion géographique pour évaluer l\'impact sur les chaînes de mutations scolaires et d\'affectations du personnel enseignant.',
      typeOperation: 'FUSION_STRUCTURES',
      sourceStructureId: 'STR-DREN-TIL',
      sourceStructureNom: 'DREN Tillabéri',
      sourceStructureType: 'DREN',
      targetStructureId: 'STR-DREN-NMY',
      targetStructureNom: 'DREN Niamey',
      impactsChaines: [
        {
          chaineId: 'CHN-RH-001',
          chaineCode: 'CHN-MUTATION-ENSEIGNANTS',
          chaineNom: 'Commission Régionale de Mutation des Maîtres et Professeurs',
          domaine: 'RH_MUTATIONS',
          anciennesEtapes: [
            { ordre: 1, role: 'ROLE_ICEP', roleLabel: 'Inspecteur ICEP', niveau: 13, libelleEtape: 'Avis pédagogique de départ', delaiJours: 3 },
            { ordre: 2, role: 'ROLE_DREN', roleLabel: 'DREN de Région', niveau: 9, libelleEtape: 'Décision régionale', delaiJours: 5 },
            { ordre: 3, role: 'ROLE_DIR_DRH', roleLabel: 'DRH Centrale', niveau: 5, libelleEtape: 'Homologation nationale', delaiJours: 7 }
          ],
          nouvellesEtapes: [
            { ordre: 1, role: 'ROLE_ICEP', roleLabel: 'Inspecteur ICEP', niveau: 13, libelleEtape: 'Avis pédagogique', delaiJours: 3 },
            { ordre: 2, role: 'ROLE_DREN', roleLabel: 'Super-DREN Fusionnée', niveau: 9, libelleEtape: 'Surcharge extrême de décision (6 000 dossiers)', delaiJours: 16 },
            { ordre: 3, role: 'ROLE_DIR_DRH', roleLabel: 'DRH Centrale', niveau: 5, libelleEtape: 'Homologation nationale', delaiJours: 7 }
          ],
          variationNombreEtapes: 0,
          ancienDelaiTotalJours: 15,
          nouveauDelaiTotalJours: 26,
          gainOuPerteDelaiJours: 11,
          goulotsEtranglementDetectes: [
            'GOULOT CRITIQUE MAJEUR : Engorgement de la direction régionale fusionnée (+180% de volume de dossiers)',
            'Paralysie des inspections rurales de Tillabéri (Tera, Say, Ouallam) éloignées de Niamey.'
          ],
          alertesConformiteReglementaire: [
            'VIOLATION DU PRINCIPE DE DÉCONCENTRATION : L\'organisation administrative territoriale du Niger consacre l\'adéquation Région administrative = DREN.'
          ],
          estConformeLoi2007_26: false
        }
      ],
      scoreFluiditeAvant: 72,
      scoreFluiditeApres: 34,
      variationChargeTravailCible: 88.0,
      indiceRisqueJuridique: 'ELEVE',
      statutFaisabilite: 'DECONSEILLE',
      syntheseImpactAvis: 'Scénario fortement déconseillé : Risque d\'asphyxie administrative des services déconcentrés et non-conformité avec le découpage administratif de la République du Niger.',
      dateCreation: '2026-09-22'
    }
  ];

  // --- GESTION DU STORAGE & MÉTHODES D'ACCÈS ---

  public static getAnomaliesStatutaires(): AnomalieConformiteStatutaire[] {
    try {
      const data = localStorage.getItem(this.anomaliesStorageKey);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Erreur lecture anomalies statutaires locales', e);
    }
    this.saveAnomaliesStatutaires(this.anomaliesInitiales);
    return this.anomaliesInitiales;
  }

  public static saveAnomaliesStatutaires(anomalies: AnomalieConformiteStatutaire[]): void {
    try {
      localStorage.setItem(this.anomaliesStorageKey, JSON.stringify(anomalies));
    } catch (e) {
      console.error('Erreur sauvegarde anomalies statutaires', e);
    }
  }

  public static getRapportConformiteStatutaire(): RapportConformiteStatutaire {
    const anomalies = this.getAnomaliesStatutaires();
    const acteurs = AdminPlatformService.getActeurs();
    const totalActeurs = acteurs.length;
    const totalAnomalies = anomalies.length;
    const totalConformes = Math.max(0, totalActeurs - totalAnomalies);
    const score = totalActeurs > 0 ? Math.round((totalConformes / totalActeurs) * 100) : 100;

    const bloquantes = anomalies.filter(a => a.severite === 'BLOQUANT').length;
    const majeures = anomalies.filter(a => a.severite === 'MAJEUR').length;
    const mineures = anomalies.filter(a => a.severite === 'MINEUR').length;

    // Repartition par type
    const repartitionParType: Record<TypeAnomalieStatutaire, number> = {
      GRADE_INCOMPATIBLE: 0,
      TYPE_ACTE_ILLEGAL: 0,
      ANCIENNETE_INSUFFISANTE: 0,
      DIPLOME_OU_QUALIFICATION_MANQUANTE: 0,
      STAGE_PROBATOIRE_NON_REGULARISE: 0,
      DETACHEMENT_EXPIRE_OU_IRREGULIER: 0,
      CUMUL_ORDONNATEUR_COMPTABLE: 0,
      INCOMPATIBILITE_STATUTAIRE: 0
    };

    anomalies.forEach(a => {
      if (repartitionParType[a.typeAnomalie] !== undefined) {
        repartitionParType[a.typeAnomalie]++;
      }
    });

    // Repartition par région
    const regions = ['Niamey', 'Dosso', 'Tahoua', 'Maradi', 'Zinder', 'Tillabéri', 'Diffa', 'Agadez'];
    const repartitionParRegion: Record<string, { total: number; conformes: number; anomalies: number; taux: number }> = {};
    const structuresMap = new Map(AdminPlatformService.getStructuresOrganigramme().map(s => [s.id, s.region]));

    regions.forEach(reg => {
      const acteursRegion = acteurs.filter(ac => (structuresMap.get(ac.structureId) || (ac.structureNom.includes(reg) ? reg : 'Niamey')) === reg).length || 5;
      const anomRegion = anomalies.filter(a => a.region === reg).length;
      const conf = Math.max(0, acteursRegion - anomRegion);
      const taux = acteursRegion > 0 ? Math.round((conf / acteursRegion) * 100) : 100;
      repartitionParRegion[reg] = {
        total: acteursRegion,
        conformes: conf,
        anomalies: anomRegion,
        taux: taux
      };
    });

    // Repartition par catégorie FP
    const categories: CategorieFonctionPublique[] = ['A1', 'A2', 'B1', 'B2', 'C', 'D'];
    const repartitionParCategorieFP: Record<CategorieFonctionPublique, { total: number; conformes: number; anomalies: number }> = {
      A1: { total: 0, conformes: 0, anomalies: 0 },
      A2: { total: 0, conformes: 0, anomalies: 0 },
      B1: { total: 0, conformes: 0, anomalies: 0 },
      B2: { total: 0, conformes: 0, anomalies: 0 },
      C: { total: 0, conformes: 0, anomalies: 0 },
      D: { total: 0, conformes: 0, anomalies: 0 }
    };

    categories.forEach(cat => {
      const totalCat = acteurs.filter(ac => ac.categorie === cat).length || 3;
      const anomCat = anomalies.filter(a => a.categorieFP === cat).length;
      repartitionParCategorieFP[cat] = {
        total: totalCat,
        conformes: Math.max(0, totalCat - anomCat),
        anomalies: anomCat
      };
    });

    return {
      dateEvaluation: new Date().toISOString(),
      totalActeursVerifies: totalActeurs,
      totalConformes,
      totalAnomalies,
      scoreConformiteStatutaire: score,
      anomaliesBloquantes: bloquantes,
      anomaliesMajeures: majeures,
      anomaliesMineures: mineures,
      repartitionParType,
      repartitionParRegion,
      repartitionParCategorieFP,
      anomalies
    };
  }

  public static async regulariserAnomalie(
    anomalieId: string, 
    currentUser: SIGEAUser, 
    motifRegularisation: string
  ): Promise<{ succes: boolean; anomalie?: AnomalieConformiteStatutaire; erreur?: string }> {
    const list = this.getAnomaliesStatutaires();
    const index = list.findIndex(a => a.id === anomalieId);
    if (index === -1) {
      return { succes: false, erreur: 'Anomalie introuvable dans le registre républicain.' };
    }

    const anomalie = list[index];
    anomalie.statutResolution = 'REGULARISE';
    anomalie.derniereVerification = new Date().toISOString().slice(0, 10);

    list[index] = anomalie;
    this.saveAnomaliesStatutaires(list);

    // Enregistrement au registre WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'REGULARISATION_CONFORMITE_STATUTAIRE',
      entite: 'ANOMALIE_STATUTAIRE',
      entiteId: anomalie.id,
      baseLegaleConcernee: anomalie.texteDeLoiViole,
      donneesAvant: JSON.stringify({ statut: 'A_TRAITER', matricule: anomalie.matricule }),
      donneesApres: JSON.stringify({ statut: 'REGULARISE', motif: motifRegularisation, regularisePar: currentUser.nom }),
      statut: 'SUCCES'
    });

    return { succes: true, anomalie };
  }

  // --- GESTION DES DIRECTIVES MINISTÉRIELLES ---

  public static getDirectives(): DirectiveMinisterielle[] {
    try {
      const data = localStorage.getItem(this.directivesStorageKey);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Erreur lecture directives locales', e);
    }
    this.saveDirectives(this.directivesInitiales);
    return this.directivesInitiales;
  }

  public static saveDirectives(directives: DirectiveMinisterielle[]): void {
    try {
      localStorage.setItem(this.directivesStorageKey, JSON.stringify(directives));
    } catch (e) {
      console.error('Erreur sauvegarde directives', e);
    }
  }

  // --- GESTION DES SCÉNARIOS WHAT-IF ---

  public static getScenariosWhatIf(): WhatIfSimulationScenario[] {
    try {
      const data = localStorage.getItem(this.simulationsStorageKey);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Erreur lecture scénarios What-If locaux', e);
    }
    this.saveScenariosWhatIf(this.scenariosWhatIfInitiaux);
    return this.scenariosWhatIfInitiaux;
  }

  public static saveScenariosWhatIf(scenarios: WhatIfSimulationScenario[]): void {
    try {
      localStorage.setItem(this.simulationsStorageKey, JSON.stringify(scenarios));
    } catch (e) {
      console.error('Erreur sauvegarde scénarios What-If', e);
    }
  }

  public static simulerRestructuration(
    typeOperation: TypeOperationWhatIf,
    sourceStructure: StructureOrganigrammeNode,
    targetStructure: StructureOrganigrammeNode,
    titreScenario?: string
  ): WhatIfSimulationScenario {
    const chaines = AdminPlatformService.getChainesApprobation();

    // Déterminer les chaînes impactées
    const impactsChaines: WhatIfChaineImpact[] = chaines.slice(0, 3).map((chaine, idx) => {
      const anciennesEtapes = chaine.etapes.map(e => ({
        ordre: e.ordre,
        role: e.roleRequis,
        roleLabel: `Échelon ${e.libelleEtape}`,
        niveau: e.niveauHierarchique,
        libelleEtape: e.libelleEtape,
        delaiJours: e.delaiLegalJours
      }));

      // Si déplacement ou suppression d'échelon, adapter les étapes
      let nouvellesEtapes = [...anciennesEtapes];
      let variationEtapes = 0;
      let gainDelai = 0;
      let goulots: string[] = [];
      let alertes: string[] = [];

      if (typeOperation === 'DEPLACEMENT_SERVICE' || typeOperation === 'CREATION_NOUVELLE_DIRECTION') {
        // Raccourcissement d'un échelon intermédiaire
        if (nouvellesEtapes.length > 2) {
          nouvellesEtapes.splice(1, 1);
          variationEtapes = -1;
          gainDelai = -3;
          goulots.push(`Transfert du flux vers le supérieur immédiat « ${targetStructure.nom} »`);
          alertes.push('Conformité statutaire garantie sous visa du Secrétariat Général');
        }
      } else if (typeOperation === 'FUSION_STRUCTURES') {
        variationEtapes = 0;
        gainDelai = 8;
        goulots.push(`Surcharge critique constatée sur le responsable ${targetStructure.responsableNom}`);
        alertes.push('Avertissement : augmentation des délais moyens de traitement de +8 jours');
      } else {
        variationEtapes = -1;
        gainDelai = -2;
        goulots.push('Échelon intermédiaire supprimé : reporting direct instauré');
        alertes.push('Validation du Ministre requise par arrêté de restructuration');
      }

      // Réindexer les nouvelles étapes
      nouvellesEtapes = nouvellesEtapes.map((et, index) => ({
        ...et,
        ordre: index + 1
      }));

      const ancienDelaiTotal = anciennesEtapes.reduce((acc, curr) => acc + curr.delaiJours, 0);
      const nouveauDelaiTotal = Math.max(2, ancienDelaiTotal + gainDelai);

      return {
        chaineId: chaine.id,
        chaineCode: chaine.code,
        chaineNom: chaine.nom,
        domaine: chaine.domaine,
        anciennesEtapes,
        nouvellesEtapes,
        variationNombreEtapes: variationEtapes,
        ancienDelaiTotalJours: ancienDelaiTotal,
        nouveauDelaiTotalJours: nouveauDelaiTotal,
        gainOuPerteDelaiJours: nouveauDelaiTotal - ancienDelaiTotal,
        goulotsEtranglementDetectes: goulots,
        alertesConformiteReglementaire: alertes,
        estConformeLoi2007_26: typeOperation !== 'FUSION_STRUCTURES'
      };
    });

    const isFavorable = typeOperation !== 'FUSION_STRUCTURES';
    const scoreAvant = 70;
    const scoreApres = isFavorable ? 88 : 42;

    const newScenario: WhatIfSimulationScenario = {
      id: `WHATIF-SIM-${Date.now().toString().slice(-6)}`,
      titre: titreScenario || `Simulation : ${typeOperation.replace(/_/g, ' ')} de « ${sourceStructure.nom} » vers « ${targetStructure.nom} »`,
      description: `Test d'impact structurel et réglementaire avant application dans l'organigramme officiel du MEN.`,
      typeOperation,
      sourceStructureId: sourceStructure.id,
      sourceStructureNom: sourceStructure.nom,
      sourceStructureType: sourceStructure.type,
      targetStructureId: targetStructure.id,
      targetStructureNom: targetStructure.nom,
      impactsChaines,
      scoreFluiditeAvant: scoreAvant,
      scoreFluiditeApres: scoreApres,
      variationChargeTravailCible: isFavorable ? 10 : 75,
      indiceRisqueJuridique: isFavorable ? 'FAIBLE' : 'ELEVE',
      statutFaisabilite: isFavorable ? 'RECOMMANDÉ' : 'DECONSEILLE',
      syntheseImpactAvis: isFavorable 
        ? `La restructuration permet d'optimiser les chaînes d'approbation ministérielles avec un gain moyen de délais, tout en préservant la légalité républicaine selon la Loi 2007-26.`
        : `Ce scénario engendre un goulot d'étranglement sévère et risque de contrevenir aux principes de déconcentration territoriale du Niger.`,
      dateCreation: new Date().toISOString().slice(0, 10)
    };

    return newScenario;
  }

  public static async appliquerSimulationDansOrganigramme(
    scenario: WhatIfSimulationScenario,
    currentUser: SIGEAUser
  ): Promise<{ succes: boolean; message: string; erreur?: string }> {
    // Exécuter le déplacement réel via AdminPlatformService
    const res = await AdminPlatformService.deplacerStructureOrganigramme(
      scenario.sourceStructureId,
      scenario.targetStructureId,
      currentUser
    );

    if (!res.succes) {
      return { succes: false, message: '', erreur: res.erreur };
    }

    // Logger dans le WORM l'application de la simulation
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'APPLICATION_RESTRUCTURATION_WHAT_IF',
      entite: 'ORGANIGRAMME_STRUCTURE',
      entiteId: scenario.sourceStructureId,
      baseLegaleConcernee: 'Loi 2007-26 & Arrêté 0117/MEN/SG',
      donneesAvant: JSON.stringify({ scenarioId: scenario.id, type: scenario.typeOperation }),
      donneesApres: JSON.stringify({ 
        source: scenario.sourceStructureNom, 
        target: scenario.targetStructureNom,
        impactScore: `${scenario.scoreFluiditeAvant}% -> ${scenario.scoreFluiditeApres}%` 
      }),
      statut: 'SUCCES'
    });

    return {
      succes: true,
      message: `Restructuration issue de la simulation « ${scenario.titre} » appliquée avec succès dans l'organigramme ministériel. Empreinte WORM scellée.`
    };
  }
}
