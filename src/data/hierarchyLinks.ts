/**
 * Liens Hiérarchiques Officiels & Organigramme Intégral du Ministère de l'Éducation Nationale (Niger)
 * Conforme aux Décrets N° 2021-319/PM, 2021-349/PRN et Arrêtés N° 0116 et 0117/MEN
 */

import {
  SOCLE_CANONIQUE_16_CHAMPS,
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from './sigeaInterconnectedFormsRegistry';

export interface MasterSubFormColDef {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select';
  options?: string[];
  placeholder?: string;
  description?: string;
}

export interface MasterSubFormConfig {
  codeFormulaire: string;
  titreMaster: string;
  description: string;
  badgeLoi: string;
  nombreChampsAjoutes?: number;
  cleUniciteComposite?: string;
  champsMaster: Array<{
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'select' | 'number' | 'date';
    placeholder?: string;
    options?: string[];
    requis?: boolean;
    defaultValue?: any;
    description?: string;
  }>;
  sousFormulaireTitre: string;
  sousFormulaireDescription: string;
  sousFormulaireColonnes: MasterSubFormColDef[];
  lignesInitiales: Array<Record<string, any>>;
  colonnesTotal?: string[];
}

export interface HierarchicalLinkDef {
  niveau: number;
  code: string;
  titreOfficiel: string;
  titreCourt: string;
  tutelleSuperieure: string;
  superieurNiveau: number;
  superieurAdminTitre: string;
  superieurAdminNom: string;
  superieurTechniqueTitre: string;
  superieurTechniqueNom: string;
  baseLegale: string;
  perimetreTerritorial: string;
  subordonnesNiveaux: number[];
  subordonnesTitres: string[];
  circuitEscalade: string[];
  modulesHabilites: string[];
  masterSubFormDef: MasterSubFormConfig;
}

export const MEN_HIERARCHICAL_LINKS: Record<number, HierarchicalLinkDef> = {
  0: {
    niveau: 0,
    code: 'NIV-00-MINISTRE',
    titreOfficiel: "Ministre de l'Éducation Nationale, de l'Alphabétisation et de la Promotion des Langues Nationales",
    titreCourt: 'Ministre',
    tutelleSuperieure: 'Présidence de la République / Primature',
    superieurNiveau: -1,
    superieurAdminTitre: 'Président de la République & Premier Ministre',
    superieurAdminNom: 'Gouvernement de la République du Niger',
    superieurTechniqueTitre: 'Secrétaire Général du Gouvernement',
    superieurTechniqueNom: 'Conseil des Ministres',
    baseLegale: 'Décret N° 2021-319/PM & Décret N° 2021-349/PRN',
    perimetreTerritorial: 'Territoire National (8 Régions, 67 Départements, 266 Communes, 38 450 Hameaux)',
    subordonnesNiveaux: [1, 2, 3, 22],
    subordonnesTitres: ['Cabinet du Ministre (Niv 1)', 'Secrétariat Général (Niv 2)', 'Inspection Générale des Services (Niv 3)', 'Gouvernance SIGEA (Niv 22)'],
    circuitEscalade: ['Ministre (Niv 0)', 'Présidence / Primature'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'ACTES_REGALIENS', 'WORKFLOWS', 'GOUVERNANCE', 'AUDIT', 'DOCUMENTS_CATALOGUE', 'RAPPORTS', 'MESSAGERIE'],
    masterSubFormDef: {
      codeFormulaire: 'ARRET-MINISTRE-001',
      titreMaster: "Projet d'Arrêté Ministériel & Arbitrage Régalien",
      description: "Élaboration d'actes d'arbitrage régalien avec tableau de ventilation budgétaire ou affectation",
      badgeLoi: 'Décret 2021-349/PRN Titre II',
      champsMaster: [
        { id: 'refProjet', label: 'Référence Officielle du Projet', type: 'text', defaultValue: 'CAB/MEN/ARRET/2026/089', requis: true },
        { id: 'domaine', label: "Domaine d'Arbitrage Régalien", type: 'select', options: ['Dotation Budgétaire Exceptionnelle', 'Nomination Cadres Supérieurs', 'Homologation Calendrier Scolaire', 'Plan Continuité Crise Sécuritaire'], defaultValue: 'Dotation Budgétaire Exceptionnelle', requis: true },
        { id: 'objet', label: "Objet de l'Arrêté", type: 'text', defaultValue: "Arbitrage national pour le renforcement des cantines scolaires d'urgence", requis: true },
        { id: 'visasLegaux', label: 'Visas Juridiques Applicables', type: 'textarea', defaultValue: 'Vu la Constitution ; Vu le décret 2021-319/PM ; Vu les nécessités de service', requis: true }
      ],
      sousFormulaireTitre: 'Ventilation Détaillée par Région Cible',
      sousFormulaireDescription: 'Répartition territoriale des crédits et dotations sous autorité ministérielle',
      sousFormulaireColonnes: [
        { id: 'region', label: 'Région Cible', type: 'select', options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'] },
        { id: 'nbEtablissements', label: 'Établissements Bénéficiaires', type: 'number', placeholder: 'Ex: 120' },
        { id: 'nbEleves', label: 'Élèves Couverts', type: 'number', placeholder: 'Ex: 15000' },
        { id: 'montantFCFA', label: 'Dotation Allouée (FCFA)', type: 'number', placeholder: 'Ex: 25000000' }
      ],
      lignesInitiales: [
        { region: 'Tillabéri', nbEtablissements: 145, nbEleves: 18500, montantFCFA: 35000000 },
        { region: 'Diffa', nbEtablissements: 98, nbEleves: 12200, montantFCFA: 24500000 },
        { region: 'Maradi', nbEtablissements: 210, nbEleves: 32000, montantFCFA: 48000000 }
      ],
      colonnesTotal: ['nbEtablissements', 'nbEleves', 'montantFCFA']
    }
  },
  1: {
    niveau: 1,
    code: 'NIV-01-CABINET',
    titreOfficiel: 'Cabinet du Ministre & Conseillers Techniques',
    titreCourt: 'Cabinet Ministériel',
    tutelleSuperieure: "Ministre de l'Éducation Nationale",
    superieurNiveau: 0,
    superieurAdminTitre: "Ministre de l'Éducation Nationale",
    superieurAdminNom: 'Mr Le Ministre de l\'Éducation Nationale',
    superieurTechniqueTitre: 'Directeur de Cabinet',
    superieurTechniqueNom: 'Pr. Nouhou Seydou',
    baseLegale: 'Arrêté N° 0116/MEN Art. 3 à 12',
    perimetreTerritorial: 'Coordination politique, dossiers réservés et partenariats PTF',
    subordonnesNiveaux: [7],
    subordonnesTitres: ['Secrétariat Particulier', 'Cellule Communication & PTF'],
    circuitEscalade: ['Cabinet (Niv 1)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'ACTES_REGALIENS', 'WORKFLOWS', 'PROJETS_PARTENAIRES', 'RAPPORTS', 'MESSAGERIE'],
    masterSubFormDef: {
      codeFormulaire: 'NOTE-CAB-001',
      titreMaster: "Note d'Orientation Stratégique & Arbitrage PTF",
      description: 'Instruction de dossiers politiques et conventions techniques pour soumission au Ministre',
      badgeLoi: 'Arrêté 0116/MEN Art. 4',
      champsMaster: [
        { id: 'refNote', label: 'N° Enregistrement Cabinet', type: 'text', defaultValue: 'CAB/NOTE/2026/045', requis: true },
        { id: 'partenaire', label: 'Institution / Partenaire Concerné', type: 'select', options: ['Banque Mondiale (Projet LIQAT)', 'UNICEF Niger', 'AFD / Union Européenne', 'PAM / Cantines', 'Syndicats Enseignants'], defaultValue: 'Banque Mondiale (Projet LIQAT)', requis: true },
        { id: 'avisConseiller', label: 'Avis Technique du Conseiller', type: 'select', options: ['Favorable sans réserve', 'Favorable sous conditions', 'Réservé - Analyse complémentaire requise', 'Défavorable'], defaultValue: 'Favorable sans réserve', requis: true }
      ],
      sousFormulaireTitre: 'Composantes Techniques & Engagements Financiers',
      sousFormulaireDescription: 'Livrables prévus au protocole d’accord sectoriel',
      sousFormulaireColonnes: [
        { id: 'composante', label: 'Intitulé Composante', type: 'text', placeholder: 'Ex: Rénovation 50 collèges' },
        { id: 'echeance', label: 'Échéance', type: 'text', placeholder: 'T4 2026' },
        { id: 'budgetDevise', label: 'Budget (USD / EUR / FCFA)', type: 'number', placeholder: '50000000' }
      ],
      lignesInitiales: [
        { composante: 'Construction de 400 salles de classe écologiques', echeance: 'Décembre 2026', budgetDevise: 1200000000 },
        { composante: 'Distribution de 150 000 manuels mathématiques', echeance: 'Novembre 2026', budgetDevise: 450000000 }
      ],
      colonnesTotal: ['budgetDevise']
    }
  },
  2: {
    niveau: 2,
    code: 'NIV-02-SG',
    titreOfficiel: "Secrétariat Général du Ministère de l'Éducation Nationale",
    titreCourt: 'Secrétariat Général',
    tutelleSuperieure: "Ministre de l'Éducation Nationale",
    superieurNiveau: 0,
    superieurAdminTitre: "Ministre de l'Éducation Nationale",
    superieurAdminNom: 'Mr Le Ministre de l\'Éducation Nationale',
    superieurTechniqueTitre: 'Cabinet du Ministre',
    superieurTechniqueNom: 'Pr. Nouhou Seydou',
    baseLegale: 'Décret N° 2021-349/PRN Art. 8 à 15 & Arrêté 0116',
    perimetreTerritorial: 'Administration centrale, 8 DREN et ensemble des services du MEN',
    subordonnesNiveaux: [3, 4, 6, 7, 8, 9],
    subordonnesTitres: ['Secrétariat Général Adjoint (Niv 3)', 'Directions Générales (Niv 4)', 'Directions d’Appui & DRH (Niv 6)', 'Cellules Spécialisées (Niv 7)', 'Direction DSI (Niv 8)', 'Directeurs Régionaux DREN (Niv 9)'],
    circuitEscalade: ['Secrétariat Général (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'WORKFLOWS', 'ACTES_REGALIENS', 'STAFF_ETABLISSEMENT', 'LOGISTIQUE', 'INFRASTRUCTURES', 'MDM', 'AUDIT', 'RAPPORTS', 'MESSAGERIE'],
    masterSubFormDef: {
      codeFormulaire: 'CIRC-SG-001',
      titreMaster: 'Circulaire Administrative & Tableau des Instructions Intersectorielles',
      description: 'Ordre de mission et directives de rentrée scolaire à destination des 8 DRENs et DGs',
      badgeLoi: 'Décret 2021-349/PRN Art. 9',
      champsMaster: [
        { id: 'refCirculaire', label: 'Référence Circulaire SG', type: 'text', defaultValue: 'SG/MEN/DIR/2026/102', requis: true },
        { id: 'theme', label: 'Objet de la Décision Administrative', type: 'select', options: ['Déploiement National du Staffing Rentrée', 'Campagne de Recensement BNE/MDM', 'Contrôle Interne & Assiduité des Agents', 'Protocole Sanitaire & Sécuritaire'], defaultValue: 'Déploiement National du Staffing Rentrée', requis: true },
        { id: 'delaiApplication', label: 'Délai Impératif de Conformité', type: 'date', defaultValue: '2026-10-15', requis: true }
      ],
      sousFormulaireTitre: 'Délégations de Contrôle & Quotas par Région',
      sousFormulaireDescription: 'Objectifs assignés aux Directeurs Régionaux',
      sousFormulaireColonnes: [
        { id: 'dren', label: 'Direction Régionale (DREN)', type: 'select', options: ['DREN Agadez', 'DREN Diffa', 'DREN Dosso', 'DREN Maradi', 'DREN Niamey', 'DREN Tahoua', 'DREN Tillabéri', 'DREN Zinder'] },
        { id: 'postesACombler', label: 'Postes d’Enseignants à Pourvoir', type: 'number', placeholder: '45' },
        { id: 'quotasManuels', label: 'Dotations Manuels (Lots)', type: 'number', placeholder: '1200' },
        { id: 'dateInspection', label: 'Date Mission Contrôle', type: 'text', placeholder: '2026-10-08' }
      ],
      lignesInitiales: [
        { dren: 'DREN Niamey', postesACombler: 35, quotasManuels: 5000, dateInspection: '2026-10-05' },
        { dren: 'DREN Maradi', postesACombler: 120, quotasManuels: 12000, dateInspection: '2026-10-10' },
        { dren: 'DREN Zinder', postesACombler: 110, quotasManuels: 11500, dateInspection: '2026-10-12' }
      ],
      colonnesTotal: ['postesACombler', 'quotasManuels']
    }
  },
  3: {
    niveau: 3,
    code: 'NIV-03-IGS',
    titreOfficiel: 'Inspection Générale des Services (IGS)',
    titreCourt: 'Inspection Générale',
    tutelleSuperieure: "Ministre de l'Éducation Nationale",
    superieurNiveau: 0,
    superieurAdminTitre: "Ministre de l'Éducation Nationale",
    superieurAdminNom: 'Mr Le Ministre de l\'Éducation Nationale',
    superieurTechniqueTitre: 'Secrétariat Général',
    superieurTechniqueNom: 'Amadou Kassoum',
    baseLegale: 'Arrêté N° 0116/MEN Art. 13 à 20',
    perimetreTerritorial: 'Contrôle de légalité, enquêtes disciplinaires sur toutes les structures',
    subordonnesNiveaux: [10],
    subordonnesTitres: ['Brigades Régionales d’Inspection', 'Auditeurs Pédagogiques'],
    circuitEscalade: ['IGS (Niv 3)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'AUDIT', 'WORKFLOWS', 'TEXTES_JURIDIQUES', 'STAFF_ETABLISSEMENT', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'PV-IGS-001',
      titreMaster: 'Procès-Verbal de Contrôle & Mission d’Audit de Légalité',
      description: 'Rapport d’inspection inopinée des registres, présences et caisses scolaires',
      badgeLoi: 'Arrêté 0116/MEN Art. 14',
      champsMaster: [
        { id: 'ordreMission', label: 'Ordre de Mission IGS', type: 'text', defaultValue: 'IGS/OM/2026/044', requis: true },
        { id: 'entiteControlee', label: 'Structure Contrôlée', type: 'text', defaultValue: 'DREN Maradi - DDEN Madarounfa', requis: true },
        { id: 'avisGlobal', label: 'Conclusion de Légalité', type: 'select', options: ['Conforme sans réserve', 'Irrégularités mineures - Régularisation', 'Infractions graves - Saisine disciplinaire', 'Présomption de détournement - Transmission Justice'], defaultValue: 'Conforme sans réserve', requis: true }
      ],
      sousFormulaireTitre: 'Détail des Constats par Établissement Inspecté',
      sousFormulaireDescription: 'Observations contradictoires consignées',
      sousFormulaireColonnes: [
        { id: 'etablissement', label: 'Établissement / Service', type: 'text', placeholder: 'Ex: CEG 1 Madarounfa' },
        { id: 'ecartEffectif', label: 'Écart Présence Enseignants', type: 'number', placeholder: '0' },
        { id: 'etatCaisse', label: 'Solde Caisse CGDES (FCFA)', type: 'number', placeholder: '450000' },
        { id: 'decision', label: 'Mesure Conservatoire', type: 'text', placeholder: 'Mise en demeure' }
      ],
      lignesInitiales: [
        { etablissement: 'CEG 1 Madarounfa', ecartEffectif: 0, etatCaisse: 850000, decision: 'Régulier' },
        { etablissement: 'École Primaire Gabi 1', ecartEffectif: 1, etatCaisse: 340000, decision: 'Justification demandée' }
      ],
      colonnesTotal: ['ecartEffectif', 'etatCaisse']
    }
  },
  4: {
    niveau: 4,
    code: 'NIV-04-DG',
    titreOfficiel: 'Directions Générales Sectorielles (DGE, DGPQ, DGAENF)',
    titreCourt: 'Direction Générale',
    tutelleSuperieure: 'Secrétaire Général (SG)',
    superieurNiveau: 2,
    superieurAdminTitre: 'Secrétaire Général (SG/MEN)',
    superieurAdminNom: 'Amadou Kassoum',
    superieurTechniqueTitre: 'Secrétaire Général Adjoint',
    superieurTechniqueNom: 'Mme Fatouma Djibo',
    baseLegale: 'Arrêté N° 0116/MEN Art. 41 à 58',
    perimetreTerritorial: 'Pilotage pédagogique, curricula, examens et enseignement national',
    subordonnesNiveaux: [5],
    subordonnesTitres: ['Directions Techniques (DEPP, DESG, DEFA, DECOS, DPSF)'],
    circuitEscalade: ['DG (Niv 4)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'INSPECTION', 'EXAMENS', 'AFFECTATION_ELEVES', 'WORKFLOWS', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'PROG-DG-001',
      titreMaster: 'Plan de Déploiement des Curricula & Évaluations Nationales',
      description: 'Programmation des sessions d’évaluations et dotations en manuels par ordre d’enseignement',
      badgeLoi: 'Arrêté 0116/MEN Art. 42',
      champsMaster: [
        { id: 'dg', label: 'Direction Générale', type: 'select', options: ['DGE (Enseignements)', 'DGPQ (Promotion Qualité)', 'DGAENF (Alphabétisation)'], defaultValue: 'DGE (Enseignements)', requis: true },
        { id: 'cycle', label: 'Cycle d’Enseignement Cible', type: 'select', options: ['Préscolaire & Primaire', 'Secondaire Général', 'Franco-Arabe', 'Éducation Non Formelle'], defaultValue: 'Secondaire Général', requis: true },
        { id: 'anneeScolaire', label: 'Année Scolaire', type: 'text', defaultValue: '2026-2027', requis: true }
      ],
      sousFormulaireTitre: 'Objectifs Trimestriels par Ordre d’Enseignement',
      sousFormulaireDescription: 'Livrables pédagogiques et calendrier officiel',
      sousFormulaireColonnes: [
        { id: 'activite', label: 'Activité Clé', type: 'text', placeholder: 'Ex: Épreuve blanche BEPC' },
        { id: 'cibleCandidats', label: 'Candidats Prévus', type: 'number', placeholder: '85000' },
        { id: 'dateValidation', label: 'Date Validation', type: 'text', placeholder: '2026-11-20' }
      ],
      lignesInitiales: [
        { activite: 'Évaluation diagnostique nationale 6ème', cibleCandidats: 145000, dateValidation: '2026-10-25' },
        { activite: 'Examen blanc régional BEPC', cibleCandidats: 82000, dateValidation: '2027-02-15' }
      ],
      colonnesTotal: ['cibleCandidats']
    }
  },
  5: {
    niveau: 5,
    code: 'NIV-05-DIR-TECH',
    titreOfficiel: 'Directions Techniques Centrales (DEPP, DESG, DEFA, DECOS, DPSF)',
    titreCourt: 'Direction Technique',
    tutelleSuperieure: 'Directions Générales / SG',
    superieurNiveau: 4,
    superieurAdminTitre: 'Directeur Général des Enseignements (DGE)',
    superieurAdminNom: 'Dr. Salifou Garba',
    superieurTechniqueTitre: 'Secrétariat Général',
    superieurTechniqueNom: 'Amadou Kassoum',
    baseLegale: 'Arrêté N° 0116/MEN Art. 59 à 95',
    perimetreTerritorial: 'Normes de gestion pédagogique et examens par filière',
    subordonnesNiveaux: [11],
    subordonnesTitres: ['Divisions Pédagogiques Régionales DREN', 'Centres d’Examens'],
    circuitEscalade: ['Direction Technique (Niv 5)', 'DG (Niv 4)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'EXAMENS', 'AFFECTATION_ELEVES', 'INSPECTION', 'WORKFLOWS', 'DOCUMENTS_CATALOGUE'],
    masterSubFormDef: {
      codeFormulaire: 'TECH-EXAM-001',
      titreMaster: 'Grille Officielle des Centres d’Examens & Quotas des Jurys',
      description: 'Attribution des jurys, centres d’écrit et correcteurs par région',
      badgeLoi: 'Arrêté 0116/MEN Art. 85',
      champsMaster: [
        { id: 'examen', label: 'Session d’Examen', type: 'select', options: ['CFEPD / CEP', 'BEPC', 'BAC Général', 'BAC Franco-Arabe'], defaultValue: 'BEPC', requis: true },
        { id: 'session', label: 'Session Annuelle', type: 'text', defaultValue: 'Session Normale Juin 2027', requis: true }
      ],
      sousFormulaireTitre: 'Centres d’Écrit & Effectifs Candidats',
      sousFormulaireDescription: 'Répartition départementale des épreuves',
      sousFormulaireColonnes: [
        { id: 'centreNom', label: 'Nom du Centre d’Écrit', type: 'text', placeholder: 'Ex: Lycée Kassey' },
        { id: 'region', label: 'Région', type: 'select', options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'] },
        { id: 'effectifFilles', label: 'Candidats Filles', type: 'number', placeholder: '240' },
        { id: 'effectifGarcons', label: 'Candidats Garçons', type: 'number', placeholder: '280' }
      ],
      lignesInitiales: [
        { centreNom: 'Lycée Issa Korombé (Niamey)', region: 'Niamey', effectifFilles: 320, effectifGarcons: 290 },
        { centreNom: 'Lycée Dan Baskoré (Maradi)', region: 'Maradi', effectifFilles: 210, effectifGarcons: 280 }
      ],
      colonnesTotal: ['effectifFilles', 'effectifGarcons']
    }
  },
  6: {
    niveau: 6,
    code: 'NIV-06-DIR-APPUI',
    titreOfficiel: 'Directions d’Appui Transversal (DRH, DAGE, DSI, DEP, DL, DRFM)',
    titreCourt: 'Direction d’Appui / DRH',
    tutelleSuperieure: 'Secrétaire Général (SG)',
    superieurNiveau: 2,
    superieurAdminTitre: 'Secrétaire Général (SG/MEN)',
    superieurAdminNom: 'Amadou Kassoum',
    superieurTechniqueTitre: 'Secrétariat Général',
    superieurTechniqueNom: 'Amadou Kassoum',
    baseLegale: 'Arrêté N° 0116/MEN Art. 96 à 135',
    perimetreTerritorial: 'Ressources humaines, finances, matériel, logistique et carte scolaire',
    subordonnesNiveaux: [9],
    subordonnesTitres: ['Divisions RH & Logistique des 8 DREN'],
    circuitEscalade: ['Direction d’Appui (Niv 6)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'STAFF_ETABLISSEMENT', 'LOGISTIQUE', 'FINANCES_MATERIEL', 'INFRASTRUCTURES', 'WORKFLOWS', 'AUDIT'],
    masterSubFormDef: {
      codeFormulaire: 'DRH-MOUV-001',
      titreMaster: 'Mouvement National du Personnel Enseignant & Mutations',
      description: 'Affectation et régularisation des postes vacants selon la règle du staffing CCT 1.8',
      badgeLoi: 'Arrêté 0116/MEN Art. 102 & Titre I.8',
      champsMaster: [
        { id: 'typeMouvement', label: 'Nature du Mouvement', type: 'select', options: ['Rentrée Scolaire Nationale', 'Régularisation Postes Critiques', 'Mutation Disciplinaire', 'Permutation Volontaire'], defaultValue: 'Rentrée Scolaire Nationale', requis: true },
        { id: 'cadre', label: 'Cadre Concerné', type: 'select', options: ['Professeurs Certifiés Lycée', 'Professeurs Collège CEG', 'Instituteurs Titulaires', 'Directeurs d’Établissement'], defaultValue: 'Professeurs Certifiés Lycée', requis: true }
      ],
      sousFormulaireTitre: 'Liste Nominative des Mutations Accordées',
      sousFormulaireDescription: 'Agents mutés avec matricule et établissement d’arrivée',
      sousFormulaireColonnes: [
        { id: 'matricule', label: 'Matricule FUP', type: 'text', placeholder: 'ENS-78902' },
        { id: 'nomAgent', label: 'Nom & Prénom', type: 'text', placeholder: 'M. Harouna Souley' },
        { id: 'structureDepart', label: 'Structure Départ', type: 'text', placeholder: 'CEG Tillabéri' },
        { id: 'structureArrivee', label: 'Structure Affectation', type: 'text', placeholder: 'Lycée Kassey Niamey' }
      ],
      lignesInitiales: [
        { matricule: 'ENS-78902', nomAgent: 'M. Harouna Souley', structureDepart: 'CEG Say', structureArrivee: 'EP Château 1 Niamey' },
        { matricule: 'ENS-44102', nomAgent: 'Mme Fatouma Ali', structureDepart: 'Lycée Agadez', structureArrivee: 'Lycée Kassey Niamey' }
      ]
    }
  },
  7: {
    niveau: 7,
    code: 'NIV-07-CELLULES',
    titreOfficiel: 'Cellules Rattachées & Points Focaux Spéciaux (Crise, Passation Marchés, Genre)',
    titreCourt: 'Cellule Spéciale',
    tutelleSuperieure: 'Secrétaire Général / Ministre',
    superieurNiveau: 2,
    superieurAdminTitre: 'Secrétaire Général (SG/MEN)',
    superieurAdminNom: 'Amadou Kassoum',
    superieurTechniqueTitre: 'Directeur de Cabinet',
    superieurTechniqueNom: 'Pr. Nouhou Seydou',
    baseLegale: 'Arrêté N° 0116/MEN Art. 136 à 150',
    perimetreTerritorial: 'Gestion des urgences, sécurisation scolaire, marchés publics et scolarisation filles',
    subordonnesNiveaux: [9],
    subordonnesTitres: ['Points Focaux Crises DREN / DDEN'],
    circuitEscalade: ['Cellule (Niv 7)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'CRISES_URGENCE', 'WORKFLOWS', 'PROJETS_PARTENAIRES', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'CRISE-ACT-001',
      titreMaster: 'Plan de Continuité Éducative & Prise en Charge Enfants Déplacés',
      description: 'Dispositif d’urgence en zone d’insécurité ou inondation avec espaces temporaires d’apprentissage',
      badgeLoi: 'Arrêté 0116/MEN Art. 138 & Titre VII',
      champsMaster: [
        { id: 'zoneCrise', label: 'Zone ou Région Affectée', type: 'select', options: ['Zone Tillabéri Nord / Anzourou', 'Zone Diffa / Bassin du Lac', 'Zone Maradi Sud / Madarounfa', 'Zone Tahoua Nord'], defaultValue: 'Zone Tillabéri Nord / Anzourou', requis: true },
        { id: 'typeCrise', label: 'Type d’Urgence', type: 'select', options: ['Insécurité / Fermeture d’écoles', 'Inondation Fluviale', 'Épidémie / Crise Sanitaire'], defaultValue: 'Insécurité / Fermeture d’écoles', requis: true }
      ],
      sousFormulaireTitre: 'Espaces Temporaires d’Apprentissage (ETA) & Effectifs Réfugiés',
      sousFormulaireDescription: 'Recensement des enfants déplacés accueillis',
      sousFormulaireColonnes: [
        { id: 'siteAccueil', label: 'Site d’Accueil / Ville', type: 'text', placeholder: 'Site Relogement Tillabéri' },
        { id: 'nbClassesTentes', label: 'Tentes Scolaires Érigées', type: 'number', placeholder: '8' },
        { id: 'elevesDeplaces', label: 'Élèves Déplacés Inscrits', type: 'number', placeholder: '320' },
        { id: 'rationsVivres', label: 'Rations Vivres (Jours)', type: 'number', placeholder: '60' }
      ],
      lignesInitiales: [
        { siteAccueil: 'Site Tillabéri Commune', nbClassesTentes: 12, elevesDeplaces: 480, rationsVivres: 45 },
        { siteAccueil: 'Site Diffa Centre', nbClassesTentes: 8, elevesDeplaces: 310, rationsVivres: 60 }
      ],
      colonnesTotal: ['nbClassesTentes', 'elevesDeplaces']
    }
  },
  8: {
    niveau: 8,
    code: 'NIV-08-DSI',
    titreOfficiel: 'Direction des Systèmes d’Information & Master Data Management (DSI / DS-PI)',
    titreCourt: 'Direction DSI / MDM',
    tutelleSuperieure: 'Secrétaire Général (SG)',
    superieurNiveau: 2,
    superieurAdminTitre: 'Secrétaire Général (SG/MEN)',
    superieurAdminNom: 'Amadou Kassoum',
    superieurTechniqueTitre: 'Comité de Pilotage SIGEA',
    superieurTechniqueNom: 'DSI Centrale',
    baseLegale: 'Arrêté N° 0116/MEN Art. 115 à 120 & Titre IX CCT',
    perimetreTerritorial: 'Infrastructure numérique, MDM BNE/FUP, réplication offline et scellement WORM',
    subordonnesNiveaux: [9],
    subordonnesTitres: ['Correspondants Informatiques DREN (8 Régions)'],
    circuitEscalade: ['DSI (Niv 8)', 'SG (Niv 2)', 'Gouvernance SIGEA (Niv 22)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'MDM', 'AUDIT', 'OFFLINE_SYNC', 'INTEROPERABILITE', 'GOUVERNANCE', 'WORKFLOWS', 'LIVRABLES'],
    masterSubFormDef: {
      codeFormulaire: 'MDM-SYNC-001',
      titreMaster: 'Rapport National de Synchronisation MDM & Intégrité WORM',
      description: 'État d’indexation des 32 050 000 données territoriales et contrôle des paquets offline',
      badgeLoi: 'CCT V5.0 Titre IX.1.1',
      champsMaster: [
        { id: 'cycleAudit', label: 'Période d’Audit Système', type: 'select', options: ['Journalier (24h)', 'Hebdomadaire consolidé', 'Mensuel opposable'], defaultValue: 'Journalier (24h)', requis: true },
        { id: 'etatGlobalMDM', label: 'Statut de Concordance MDM', type: 'select', options: ['100% Conforme - Zéro divergence', 'Synchronisation différée en cours', 'Conflits résolus automatiquement'], defaultValue: '100% Conforme - Zéro divergence', requis: true }
      ],
      sousFormulaireTitre: 'Télémétrie par Nœud Régional de Réplication',
      sousFormulaireDescription: 'Volumes de blocs synchronisés par région',
      sousFormulaireColonnes: [
        { id: 'region', label: 'Nœud Régional', type: 'select', options: ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'] },
        { id: 'blocsWorm', label: 'Blocs WORM Scellés', type: 'number', placeholder: '1240' },
        { id: 'fichesEleves', label: 'Fiches Élèves Validées', type: 'number', placeholder: '18500' },
        { id: 'tauxSynchro', label: 'Taux Synchro (%)', type: 'number', placeholder: '99' }
      ],
      lignesInitiales: [
        { region: 'Niamey', blocsWorm: 3450, fichesEleves: 45000, tauxSynchro: 100 },
        { region: 'Maradi', blocsWorm: 2890, fichesEleves: 62000, tauxSynchro: 98 },
        { region: 'Tillabéri', blocsWorm: 2100, fichesEleves: 38000, tauxSynchro: 95 }
      ],
      colonnesTotal: ['blocsWorm', 'fichesEleves']
    }
  },
  9: {
    niveau: 9,
    code: 'NIV-09-DREN',
    titreOfficiel: 'Directions Régionales de l’Éducation Nationale (DREN - 8 Régions)',
    titreCourt: 'Direction Régionale (DREN)',
    tutelleSuperieure: 'Secrétaire Général (SG)',
    superieurNiveau: 2,
    superieurAdminTitre: 'Secrétaire Général (SG/MEN)',
    superieurAdminNom: 'Amadou Kassoum',
    superieurTechniqueTitre: 'Directeur Général des Enseignements (DGE)',
    superieurTechniqueNom: 'Dr. Salifou Garba',
    baseLegale: 'Arrêté N° 0117/MEN Art. 3 à 14',
    perimetreTerritorial: 'Ensemble des départements, communes et établissements de la Région',
    subordonnesNiveaux: [10, 11, 12],
    subordonnesTitres: ['Secrétariat Général DREN (Niv 10)', 'Divisions Régionales Examens/Pédagogie (Niv 11)', 'Directeurs Départementaux DDEN (Niv 12)'],
    circuitEscalade: ['DREN (Niv 9)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'WORKFLOWS', 'ACTES_REGALIENS', 'AFFECTATION_ELEVES', 'EXAMENS', 'STAFF_ETABLISSEMENT', 'LOGISTIQUE', 'INFRASTRUCTURES', 'INSPECTION', 'ENSEIGNEMENT_PRIVE', 'RAPPORTS', 'AUDIT'],
    masterSubFormDef: {
      codeFormulaire: 'DREN-CONSOL-001',
      titreMaster: 'Consolidation Régionale des Dotations & Mouvements de Rentrée',
      description: 'Fiche d’arbitrage régional des effectifs, manuels scolaires et matériels distribués aux DDENs',
      badgeLoi: 'Arrêté 0117/MEN Art. 4 & Titre IV',
      champsMaster: [
        { id: 'regionNom', label: 'Région Administrative', type: 'select', options: ['Niamey', 'Agadez', 'Diffa', 'Dosso', 'Maradi', 'Tahoua', 'Tillabéri', 'Zinder'], defaultValue: 'Niamey', requis: true },
        { id: 'refBordereau', label: 'Bordereau de Consolidation Régionale', type: 'text', defaultValue: 'DREN-NIA/CONSOL/2026/088', requis: true },
        { id: 'statutRentree', label: 'Niveau d’Opérationnalité Régionale', type: 'select', options: ['100% Opérationnel dans tous les départements', 'Opérationnel avec besoin d’arbitrage urgent', 'Perturbé en zone périphérique'], defaultValue: '100% Opérationnel dans tous les départements', requis: true }
      ],
      sousFormulaireTitre: 'Ventilation par Direction Départementale (DDEN)',
      sousFormulaireDescription: 'Quotas alloués aux départements de la région',
      sousFormulaireColonnes: [
        { id: 'departement', label: 'Département (DDEN)', type: 'text', placeholder: 'Ex: Niamey 1' },
        { id: 'nbEcoles', label: 'Écoles / Collèges', type: 'number', placeholder: '45' },
        { id: 'effectifTotal', label: 'Élèves Inscrits', type: 'number', placeholder: '14500' },
        { id: 'tablesBancsLivres', label: 'Tables-Bancs Livrés', type: 'number', placeholder: '850' },
        { id: 'manuelsDistribues', label: 'Manuels Scolaires', type: 'number', placeholder: '4200' }
      ],
      lignesInitiales: [
        { departement: 'Niamey 1 (Arrondissement 1)', nbEcoles: 68, effectifTotal: 28400, tablesBancsLivres: 1200, manuelsDistribues: 18500 },
        { departement: 'Niamey 2 (Arrondissement 2)', nbEcoles: 74, effectifTotal: 31200, tablesBancsLivres: 1450, manuelsDistribues: 21000 },
        { departement: 'Niamey 3 (Arrondissement 3)', nbEcoles: 52, effectifTotal: 22100, tablesBancsLivres: 980, manuelsDistribues: 14200 }
      ],
      colonnesTotal: ['nbEcoles', 'effectifTotal', 'tablesBancsLivres', 'manuelsDistribues']
    }
  },
  10: {
    niveau: 10,
    code: 'NIV-10-IPR',
    titreOfficiel: 'Inspections Pédagogiques Régionales (IPR)',
    titreCourt: 'Inspection Pédagogique (IPR)',
    tutelleSuperieure: 'Directeur Régional DREN',
    superieurNiveau: 9,
    superieurAdminTitre: 'Directeur Régional (DREN)',
    superieurAdminNom: 'Mme Aïssata Garba',
    superieurTechniqueTitre: 'DGPQ Centrale',
    superieurTechniqueNom: 'Direction Générale Qualité',
    baseLegale: 'Arrêté N° 0117/MEN Art. 15 à 22',
    perimetreTerritorial: 'Contrôle pédagogique des lycées et collèges de la région',
    subordonnesNiveaux: [14],
    subordonnesTitres: ['Conseillers Pédagogiques du Secondaire'],
    circuitEscalade: ['IPR (Niv 10)', 'DREN (Niv 9)', 'DGE (Niv 4)', 'SG (Niv 2)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'INSPECTION', 'EXAMENS', 'WORKFLOWS', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'IPR-EVAL-001',
      titreMaster: 'Rapport d’Inspection Pédagogique des Professeurs du Secondaire',
      description: 'Fiche d’évaluation continue et notation pédagogique officielle des enseignants de lycée et CEG',
      badgeLoi: 'Arrêté 0117/MEN Art. 16',
      champsMaster: [
        { id: 'discipline', label: 'Discipline Évaluée', type: 'select', options: ['Mathématiques', 'Sciences Physiques', 'Français', 'Histoire-Géographie', 'SVT', 'Anglais'], defaultValue: 'Mathématiques', requis: true },
        { id: 'etabNom', label: 'Lycée / Collège Inspecté', type: 'text', defaultValue: 'Lycée Issa Korombé', requis: true }
      ],
      sousFormulaireTitre: 'Enseignants Visés & Notes Pédagogiques',
      sousFormulaireDescription: 'Évaluation des prestations de classe',
      sousFormulaireColonnes: [
        { id: 'nomEnseignant', label: 'Nom Enseignant', type: 'text', placeholder: 'M. Abdoulaye Seyni' },
        { id: 'classe', label: 'Classe Observée', type: 'text', placeholder: '2nde C' },
        { id: 'noteSur20', label: 'Note Pédagogique /20', type: 'number', placeholder: '16' },
        { id: 'mention', label: 'Mention', type: 'text', placeholder: 'Très Bien' }
      ],
      lignesInitiales: [
        { nomEnseignant: 'M. Abdoulaye Seyni', classe: '1ère D', noteSur20: 16.5, mention: 'Très Bien' },
        { nomEnseignant: 'Mme Amina Zakari', classe: '2nde C', noteSur20: 15.0, mention: 'Bien' }
      ],
      colonnesTotal: ['noteSur20']
    }
  },
  11: {
    niveau: 11,
    code: 'NIV-11-EN',
    titreOfficiel: 'Écoles Normales d’Instituteurs (ENI / EN)',
    titreCourt: 'École Normale (ENI)',
    tutelleSuperieure: 'Directeur Régional DREN / DGFP',
    superieurNiveau: 9,
    superieurAdminTitre: 'Directeur Régional (DREN)',
    superieurAdminNom: 'Mme Aïssata Garba',
    superieurTechniqueTitre: 'Direction de la Formation Professionnelle',
    superieurTechniqueNom: 'DGFP / MEN',
    baseLegale: 'Arrêté N° 0117/MEN Art. 23 à 30',
    perimetreTerritorial: 'Formation initiale et continue des élèves-maîtres',
    subordonnesNiveaux: [18],
    subordonnesTitres: ['Écoles d’Application & Maîtres de Stage'],
    circuitEscalade: ['ENI (Niv 11)', 'DREN (Niv 9)', 'DGE (Niv 4)', 'SG (Niv 2)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'STAFF_ETABLISSEMENT', 'INSPECTION', 'EXAMENS', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'ENI-STAGE-001',
      titreMaster: 'Affectation des Élèves-Maîtres en Stage Pratique dans les Écoles d’Application',
      description: 'Répartition de la promotion sortante dans les circonscriptions primaires',
      badgeLoi: 'Arrêté 0117/MEN Art. 25',
      champsMaster: [
        { id: 'promotion', label: 'Promotion', type: 'text', defaultValue: 'Promotion 2026-2027 (CAP/CEAP)', requis: true },
        { id: 'nbElevesMaitres', label: 'Effectif Total Promotion', type: 'number', defaultValue: 350, requis: true }
      ],
      sousFormulaireTitre: 'Écoles Primaires Partenaires d’Accueil',
      sousFormulaireDescription: 'Lieux de stage assignés',
      sousFormulaireColonnes: [
        { id: 'ecoleApplication', label: 'École d’Application', type: 'text', placeholder: 'EP Château 1' },
        { id: 'circonscription', label: 'Inspection ICEP', type: 'text', placeholder: 'ICEP Niamey Nord' },
        { id: 'nbStagiaires', label: 'Stagiaires Affectés', type: 'number', placeholder: '8' }
      ],
      lignesInitiales: [
        { ecoleApplication: 'École Primaire Château 1', circonscription: 'ICEP Niamey Nord', nbStagiaires: 6 },
        { ecoleApplication: 'École Primaire Gamkalley 2', circonscription: 'ICEP Niamey Sud', nbStagiaires: 8 }
      ],
      colonnesTotal: ['nbStagiaires']
    }
  },
  12: {
    niveau: 12,
    code: 'NIV-12-DDEN',
    titreOfficiel: 'Directions Départementales de l’Éducation Nationale (DDEN - 67 Départements)',
    titreCourt: 'Direction Départementale (DDEN)',
    tutelleSuperieure: 'Directeur Régional DREN',
    superieurNiveau: 9,
    superieurAdminTitre: 'Directeur Régional (DREN)',
    superieurAdminNom: 'Mme Aïssata Garba',
    superieurTechniqueTitre: 'Secrétariat Général DREN',
    superieurTechniqueNom: 'M. Idrissa Tankari',
    baseLegale: 'Arrêté N° 0117/MEN Art. 31 à 45',
    perimetreTerritorial: 'Arrondissements, communes et écoles de la circonscription départementale',
    subordonnesNiveaux: [13, 16, 17],
    subordonnesTitres: ['Inspecteurs ICEP (Niv 13)', 'Proviseurs Lycées (Niv 16)', 'Principaux CEG (Niv 17)'],
    circuitEscalade: ['DDEN (Niv 12)', 'DREN (Niv 9)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'WORKFLOWS', 'STAFF_ETABLISSEMENT', 'LOGISTIQUE', 'INFRASTRUCTURES', 'EXAMENS', 'AFFECTATION_ELEVES', 'FINANCES_MATERIEL', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'DDEN-DOT-001',
      titreMaster: 'Bordereau Départemental d’Acheminement des Vivres & Manuels',
      description: 'Répartition départementale des fournitures scolaires aux inspections et collèges',
      badgeLoi: 'Arrêté 0117/MEN Art. 33',
      champsMaster: [
        { id: 'departement', label: 'Département', type: 'text', defaultValue: 'Niamey 1 (Arrondissement 1)', requis: true },
        { id: 'bordereauRef', label: 'N° Bordereau', type: 'text', defaultValue: 'DDEN-01/BL/2026/055', requis: true }
      ],
      sousFormulaireTitre: 'Inspections & Collèges Destinataires',
      sousFormulaireDescription: 'Lignes de livraison physique',
      sousFormulaireColonnes: [
        { id: 'destinataire', label: 'Structure Cible', type: 'text', placeholder: 'ICEP Niamey Nord' },
        { id: 'nbCantinesRations', label: 'Sacs de Céréales (Cantine)', type: 'number', placeholder: '150' },
        { id: 'nbCartonsCahiers', label: 'Cartons Cahiers & Stylos', type: 'number', placeholder: '80' }
      ],
      lignesInitiales: [
        { destinataire: 'ICEP Niamey Nord (32 Écoles)', nbCantinesRations: 240, nbCartonsCahiers: 120 },
        { destinataire: 'CEG Goudel (Collège)', nbCantinesRations: 80, nbCartonsCahiers: 45 }
      ],
      colonnesTotal: ['nbCantinesRations', 'nbCartonsCahiers']
    }
  },
  13: {
    niveau: 13,
    code: 'NIV-13-ICEP',
    titreOfficiel: 'Inspections de l’Enseignement Primaire & Préscolaire (ICEP / IEP)',
    titreCourt: 'Inspection Primaire (ICEP)',
    tutelleSuperieure: 'Directeur Départemental DDEN',
    superieurNiveau: 12,
    superieurAdminTitre: 'Directeur Départemental (DDEN)',
    superieurAdminNom: 'M. Ousseini Dan Baki',
    superieurTechniqueTitre: 'Direction Régionale DREN',
    superieurTechniqueNom: 'Mme Aïssata Garba',
    baseLegale: 'Arrêté N° 0117/MEN Art. 46 à 62',
    perimetreTerritorial: 'Écoles primaires, jardins d’enfants et secteurs pédagogiques de la circonscription',
    subordonnesNiveaux: [14, 15, 18],
    subordonnesTitres: ['Conseillers Pédagogiques CAPED (Niv 14)', 'Chefs de Secteur CSP (Niv 15)', 'Directeurs d’Écoles Primaires (Niv 18)'],
    circuitEscalade: ['ICEP (Niv 13)', 'DDEN (Niv 12)', 'DREN (Niv 9)', 'SG (Niv 2)', 'Ministre (Niv 0)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'INSPECTION', 'AFFECTATION_ELEVES', 'STAFF_ETABLISSEMENT', 'LOGISTIQUE', 'EXAMENS', 'WORKFLOWS', 'ORGANES_COMMUNAUTE', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'ICEP-INSP-001',
      titreMaster: 'Procès-Verbal de Contrôle de Conformité & Visite d’Établissement Primaire',
      description: 'Audit sur place des effectifs d’élèves, présence des maîtres et tenue des registres',
      badgeLoi: 'Arrêté 0117/MEN Art. 48 & Règle 1.8 CCT',
      champsMaster: [
        { id: 'circonscription', label: 'Circonscription ICEP', type: 'text', defaultValue: 'ICEP Niamey Nord', requis: true },
        { id: 'typeVisite', label: 'Nature du Contrôle', type: 'select', options: ['Inspection Pédagogique Ordinaire', 'Contrôle Inopiné Staffing Règle 1.8', 'Audit Cantine & Hygiène WASH', 'Enquête Administrative'], defaultValue: 'Contrôle Inopiné Staffing Règle 1.8', requis: true }
      ],
      sousFormulaireTitre: 'Écoles Primaires Contrôlées & Statut de Présence',
      sousFormulaireDescription: 'Bilan contradictoire de la visite',
      sousFormulaireColonnes: [
        { id: 'ecoleNom', label: 'Nom de l’École', type: 'text', placeholder: 'EP Château 1' },
        { id: 'maitresPresents', label: 'Maîtres Présents au Poste', type: 'number', placeholder: '12' },
        { id: 'maitresAbsents', label: 'Absences Injustifiées', type: 'number', placeholder: '0' },
        { id: 'effectifElevesJour', label: 'Écoliers Présents', type: 'number', placeholder: '450' }
      ],
      lignesInitiales: [
        { ecoleNom: 'École Primaire Château 1', maitresPresents: 14, maitresAbsents: 0, effectifElevesJour: 460 },
        { ecoleNom: 'École Primaire Château 2', maitresPresents: 11, maitresAbsents: 1, effectifElevesJour: 380 }
      ],
      colonnesTotal: ['maitresPresents', 'maitresAbsents', 'effectifElevesJour']
    }
  },
  14: {
    niveau: 14,
    code: 'NIV-14-CAPED',
    titreOfficiel: 'Cellules d’Animation Pédagogique & Encadrement (CAPED / CPI)',
    titreCourt: 'Conseiller Pédagogique (CAPED)',
    tutelleSuperieure: 'Inspecteur ICEP',
    superieurNiveau: 13,
    superieurAdminTitre: 'Inspecteur ICEP',
    superieurAdminNom: 'Mme Mariama Moussa',
    superieurTechniqueTitre: 'Inspection Pédagogique Régionale (IPR)',
    superieurTechniqueNom: 'Dr. Maman Saley',
    baseLegale: 'Arrêté N° 0117/MEN Art. 63 à 70',
    perimetreTerritorial: 'Animation pédagogique, formation continue et visites conseils aux maîtres',
    subordonnesNiveaux: [18],
    subordonnesTitres: ['Enseignants Titulaires & Adjoints'],
    circuitEscalade: ['CAPED (Niv 14)', 'ICEP (Niv 13)', 'DDEN (Niv 12)', 'DREN (Niv 9)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'INSPECTION', 'DOCUMENTS_CATALOGUE', 'WORKFLOWS', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'CAPED-ANIM-001',
      titreMaster: 'Fiche d’Atelier d’Animation Pédagogique des Maîtres (CAPED)',
      description: 'Session mensuelle de perfectionnement sur la lecture, le calcul et les langues nationales',
      badgeLoi: 'Arrêté 0117/MEN Art. 65',
      champsMaster: [
        { id: 'themeAtelier', label: 'Module de Renforcement', type: 'select', options: ['Didactique de la Lecture en Langue Nationale', 'Résolution de Problèmes Mathématiques au CM2', 'Gestion de Classe à Effectif Pléthorique'], defaultValue: 'Didactique de la Lecture en Langue Nationale', requis: true },
        { id: 'lieuAtelier', label: 'Centre d’Animation', type: 'text', defaultValue: 'Groupe Scolaire Château Niamey', requis: true }
      ],
      sousFormulaireTitre: 'Enseignants Participants & Évaluation des Acquis',
      sousFormulaireDescription: 'Émargement des instituteurs participants',
      sousFormulaireColonnes: [
        { id: 'matricule', label: 'Matricule', type: 'text', placeholder: 'ENS-78902' },
        { id: 'nomEnseignant', label: 'Nom Enseignant', type: 'text', placeholder: 'M. Harouna Souley' },
        { id: 'ecole', label: 'École de Rattachement', type: 'text', placeholder: 'EP Château 1' },
        { id: 'evaluation', label: 'Validation Acquis', type: 'select', options: ['Validé', 'À consolider'] }
      ],
      lignesInitiales: [
        { matricule: 'ENS-78902', nomEnseignant: 'M. Harouna Souley', ecole: 'EP Château 1', evaluation: 'Validé' },
        { matricule: 'ENS-65401', nomEnseignant: 'Mme Zeinabou Garba', ecole: 'EP Château 2', evaluation: 'Validé' }
      ]
    }
  },
  15: {
    niveau: 15,
    code: 'NIV-15-CSP',
    titreOfficiel: 'Chefs de Secteur Pédagogique (CSP)',
    titreCourt: 'Chef de Secteur (CSP)',
    tutelleSuperieure: 'Inspecteur ICEP',
    superieurNiveau: 13,
    superieurAdminTitre: 'Inspecteur ICEP',
    superieurAdminNom: 'Mme Mariama Moussa',
    superieurTechniqueTitre: 'Conseiller Pédagogique CAPED',
    superieurTechniqueNom: 'M. Issoufou Kane',
    baseLegale: 'Arrêté N° 0117/MEN Art. 71 à 78',
    perimetreTerritorial: 'Supervision de proximité d’un groupe de 8 à 15 écoles primaires',
    subordonnesNiveaux: [18],
    subordonnesTitres: ['Directeurs d’Écoles du Secteur'],
    circuitEscalade: ['CSP (Niv 15)', 'ICEP (Niv 13)', 'DDEN (Niv 12)', 'DREN (Niv 9)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'INSPECTION', 'STAFF_ETABLISSEMENT', 'AFFECTATION_ELEVES', 'LOGISTIQUE', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'CSP-ROND-001',
      titreMaster: 'Ronde Mensuelle de Supervision de Proximité du Secteur Scolaire',
      description: 'Vérification de l’ouverture quotidienne des classes et de la ponctualité des directeurs',
      badgeLoi: 'Arrêté 0117/MEN Art. 73',
      champsMaster: [
        { id: 'secteurNom', label: 'Secteur Pédagogique', type: 'text', defaultValue: 'Secteur Pédagogique N° 2 Niamey Nord', requis: true },
        { id: 'dateRonde', label: 'Date de la Tournée', type: 'date', defaultValue: '2026-09-25', requis: true }
      ],
      sousFormulaireTitre: 'État des Écoles du Secteur Pédagogique',
      sousFormulaireDescription: 'Relevé de terrain instantané',
      sousFormulaireColonnes: [
        { id: 'ecole', label: 'École', type: 'text', placeholder: 'EP Château 1' },
        { id: 'classesOuvertes', label: 'Classes Ouvertes', type: 'number', placeholder: '6' },
        { id: 'effectifPresent', label: 'Élèves Présents', type: 'number', placeholder: '320' },
        { id: 'cantineFonctionnelle', label: 'Cantine Active', type: 'select', options: ['OUI', 'NON'] }
      ],
      lignesInitiales: [
        { ecole: 'EP Château 1', classesOuvertes: 12, effectifPresent: 460, cantineFonctionnelle: 'OUI' },
        { ecole: 'EP Goudel 3', classesOuvertes: 6, effectifPresent: 210, cantineFonctionnelle: 'OUI' }
      ],
      colonnesTotal: ['classesOuvertes', 'effectifPresent']
    }
  },
  16: {
    niveau: 16,
    code: 'NIV-16-LYCEE',
    titreOfficiel: 'Établissements Secondaires - Proviseurs de Lycée',
    titreCourt: 'Proviseur de Lycée',
    tutelleSuperieure: 'Directeur Départemental DDEN & DREN',
    superieurNiveau: 12,
    superieurAdminTitre: 'Directeur Départemental (DDEN)',
    superieurAdminNom: 'M. Ousseini Dan Baki',
    superieurTechniqueTitre: 'Inspection Pédagogique Régionale (IPR)',
    superieurTechniqueNom: 'Dr. Maman Saley',
    baseLegale: 'Décret N° 2021-349/PRN & Arrêté 0117 Art. 79 à 88',
    perimetreTerritorial: 'Administration, classes de 2nde à Terminale, corps professoral et discipline du lycée',
    subordonnesNiveaux: [21],
    subordonnesTitres: ['Censeur', 'Surveillant Général Lycée (Niv 21)', 'Professeurs Principaux'],
    circuitEscalade: ['Proviseur (Niv 16)', 'DDEN (Niv 12)', 'DREN (Niv 9)', 'SG (Niv 2)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'STAFF_ETABLISSEMENT', 'AFFECTATION_ELEVES', 'EXAMENS', 'LOGISTIQUE', 'FINANCES_MATERIEL', 'WORKFLOWS', 'ORGANES_COMMUNAUTE', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'LYC-BAC-001',
      titreMaster: 'Procès-Verbal de Conseil de Classe & Inscription au Baccalauréat',
      description: 'Validation officielle des moyennes trimestrielles et transmission des dossiers BAC à la DREN',
      badgeLoi: 'Arrêté 0117/MEN Art. 82',
      champsMaster: [
        { id: 'lyceeNom', label: 'Nom du Lycée', type: 'text', defaultValue: 'Lycée Issa Korombé (Niamey)', requis: true },
        { id: 'serie', label: 'Série du Baccalauréat', type: 'select', options: ['Série A4 (Lettres)', 'Série D (Scientifique)', 'Série C (Maths)', 'Série G (Technique)'], defaultValue: 'Série D (Scientifique)', requis: true }
      ],
      sousFormulaireTitre: 'Élèves Candidats Officiels de la Terminale D',
      sousFormulaireDescription: 'Moyennes annuelles et avis d’inscription au BAC',
      sousFormulaireColonnes: [
        { id: 'nim', label: 'Identifiant National (NIM)', type: 'text', placeholder: 'NIM-2026-00412' },
        { id: 'nomEleve', label: 'Nom & Prénom', type: 'text', placeholder: 'Moussa Abdou' },
        { id: 'moyenneAnnuelle', label: 'Moyenne Annuelle /20', type: 'number', placeholder: '14.5' },
        { id: 'avisConseil', label: 'Avis Conseil', type: 'select', options: ['Très Favorable', 'Favorable', 'Réservé'] }
      ],
      lignesInitiales: [
        { nim: 'NIM-2026-00412', nomEleve: 'Ibrahim Salifou', moyenneAnnuelle: 15.2, avisConseil: 'Très Favorable' },
        { nim: 'NIM-2026-00413', nomEleve: 'Amina Moussa', moyenneAnnuelle: 14.8, avisConseil: 'Très Favorable' }
      ],
      colonnesTotal: ['moyenneAnnuelle']
    }
  },
  17: {
    niveau: 17,
    code: 'NIV-17-CEG',
    titreOfficiel: 'Établissements Moyens - Principaux de Collège (CEG)',
    titreCourt: 'Principal de Collège (CEG)',
    tutelleSuperieure: 'Directeur Départemental DDEN',
    superieurNiveau: 12,
    superieurAdminTitre: 'Directeur Départemental (DDEN)',
    superieurAdminNom: 'M. Ousseini Dan Baki',
    superieurTechniqueTitre: 'Directeur Régional DREN',
    superieurTechniqueNom: 'Mme Aïssata Garba',
    baseLegale: 'Décret N° 2021-349/PRN & Arrêté 0117 Art. 89 à 96',
    perimetreTerritorial: 'Gestion du collège, de la 6ème à la 3ème, professeurs de CEG et examens BEPC',
    subordonnesNiveaux: [21],
    subordonnesTitres: ['Surveillant Général CEG (Niv 21)', 'Professeurs Principaux'],
    circuitEscalade: ['Principal CEG (Niv 17)', 'DDEN (Niv 12)', 'DREN (Niv 9)', 'SG (Niv 2)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'STAFF_ETABLISSEMENT', 'AFFECTATION_ELEVES', 'EXAMENS', 'LOGISTIQUE', 'FINANCES_MATERIEL', 'WORKFLOWS', 'ORGANES_COMMUNAUTE', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'CEG-BEPC-001',
      titreMaster: 'Dossier d’Inscription & Fiche Pédagogique du BEPC',
      description: 'Recensement des candidats de 3ème et vérification des livrets scolaires',
      badgeLoi: 'Arrêté 0117/MEN Art. 91',
      champsMaster: [
        { id: 'cegNom', label: 'Nom du Collège', type: 'text', defaultValue: 'CEG Gamkalley Niamey', requis: true },
        { id: 'nbClasses3eme', label: 'Nombre de Divisions de 3ème', type: 'number', defaultValue: 4, requis: true }
      ],
      sousFormulaireTitre: 'Candidats Inscrits & Contrôle Continu',
      sousFormulaireDescription: 'Données individuelles d’épreuve',
      sousFormulaireColonnes: [
        { id: 'nim', label: 'NIM Élève', type: 'text', placeholder: 'NIM-2026-00891' },
        { id: 'nomEleve', label: 'Nom Élève', type: 'text', placeholder: 'Ali Soumana' },
        { id: 'langueChoisie', label: 'LV2 / Arabe', type: 'select', options: ['Anglais', 'Arabe'] },
        { id: 'moyenne3eme', label: 'Moyenne Trimestrielle', type: 'number', placeholder: '13.5' }
      ],
      lignesInitiales: [
        { nim: 'NIM-2026-00891', nomEleve: 'Ali Soumana', langueChoisie: 'Anglais', moyenne3eme: 13.8 },
        { nim: 'NIM-2026-00892', nomEleve: 'Mariama Seydou', langueChoisie: 'Arabe', moyenne3eme: 14.2 }
      ],
      colonnesTotal: ['moyenne3eme']
    }
  },
  18: {
    niveau: 18,
    code: 'NIV-18-ECOLE-PRIMAIRE',
    titreOfficiel: 'Établissements Primaires - Directeurs d’École & Enseignants Titulaires',
    titreCourt: 'Directeur d’École Primaire',
    tutelleSuperieure: 'Inspecteur de Circonscription ICEP',
    superieurNiveau: 13,
    superieurAdminTitre: 'Inspecteur ICEP',
    superieurAdminNom: 'Mme Mariama Moussa',
    superieurTechniqueTitre: 'Conseiller Pédagogique CAPED',
    superieurTechniqueNom: 'M. Issoufou Kane',
    baseLegale: 'Loi N° 98-12 & Arrêté N° 0117/MEN Art. 97 à 110',
    perimetreTerritorial: 'École primaire, registre matricule, classes CI à CM2, cantine et comité CGDES',
    subordonnesNiveaux: [19, 20, 21],
    subordonnesTitres: ['Comité CGDES (Niv 19)', 'Association APE/AME (Niv 20)', 'Gardien & Cantinière (Niv 21)'],
    circuitEscalade: ['Directeur École (Niv 18)', 'ICEP (Niv 13)', 'DDEN (Niv 12)', 'DREN (Niv 9)', 'SG (Niv 2)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'AFFECTATION_ELEVES', 'STAFF_ETABLISSEMENT', 'LOGISTIQUE', 'FINANCES_MATERIEL', 'ORGANES_COMMUNAUTE', 'EXAMENS', 'WORKFLOWS', 'DOCUMENTS_CATALOGUE', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'ECOLE-REG-001',
      titreMaster: 'Registre Matricule & Émargement Journalier de l’École Primaire',
      description: 'Tenue officielle des effectifs par classe (Art. 1.9) et conformité staffing (Art. 1.8)',
      badgeLoi: 'Loi 98-12 & Titre I.8 / I.9 CCT V5.0',
      champsMaster: [
        { id: 'ecoleNom', label: 'Nom de l’École Primaire', type: 'text', defaultValue: 'École Primaire Château 1', requis: true },
        { id: 'codeStructure', label: 'Code UEI MDM', type: 'text', defaultValue: 'UEI-NIA-EP-0012', requis: true },
        { id: 'directeurNom', label: 'Nom du Directeur Titulaire', type: 'text', defaultValue: 'M. Boubacar Seyni', requis: true },
        { id: 'effectifTotalInscrit', label: 'Effectif Global Scolarisé', type: 'number', defaultValue: 460, requis: true }
      ],
      sousFormulaireTitre: 'Répartition des Classes & Émargement des Enseignants',
      sousFormulaireDescription: 'Pointage quotidien de conformité légale',
      sousFormulaireColonnes: [
        { id: 'classe', label: 'Classe / Niveau', type: 'select', options: ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'] },
        { id: 'maitreTitulaire', label: 'Enseignant Affecté', type: 'text', placeholder: 'M. Harouna Souley' },
        { id: 'filles', label: 'Filles Inscrites', type: 'number', placeholder: '24' },
        { id: 'garcons', label: 'Garçons Inscrits', type: 'number', placeholder: '22' },
        { id: 'presenceJour', label: 'Présence au Poste', type: 'select', options: ['Présent', 'Absent Justifié', 'Absent Non Justifié'] }
      ],
      lignesInitiales: [
        { classe: 'CM2', maitreTitulaire: 'M. Harouna Souley', filles: 28, garcons: 26, presenceJour: 'Présent' },
        { classe: 'CM1', maitreTitulaire: 'Mme Aïssa Seyni', filles: 30, garcons: 28, presenceJour: 'Présent' },
        { classe: 'CE2', maitreTitulaire: 'M. Amadou Bello', filles: 32, garcons: 30, presenceJour: 'Présent' },
        { classe: 'CE1', maitreTitulaire: 'Mme Hadiza Moussa', filles: 35, garcons: 31, presenceJour: 'Présent' },
        { classe: 'CP', maitreTitulaire: 'M. Saley Tankari', filles: 38, garcons: 34, presenceJour: 'Présent' },
        { classe: 'CI', maitreTitulaire: 'Mme Ramatou Garba', filles: 42, garcons: 38, presenceJour: 'Présent' }
      ],
      colonnesTotal: ['filles', 'garcons']
    }
  },
  19: {
    niveau: 19,
    code: 'NIV-19-CGDES',
    titreOfficiel: 'Comités de Gestion Décentralisés des Établissements Scolaires (CGDES)',
    titreCourt: 'Comité CGDES',
    tutelleSuperieure: 'Directeur d’École & Maire de la Commune',
    superieurNiveau: 18,
    superieurAdminTitre: 'Directeur d’Établissement Scolaire',
    superieurAdminNom: 'M. Boubacar Seyni',
    superieurTechniqueTitre: 'Inspecteur ICEP & Mairie',
    superieurTechniqueNom: 'Mme Mariama Moussa',
    baseLegale: 'Décret N° 2021-349/PRN Titre III & Arrêté CGDES',
    perimetreTerritorial: 'Gestion communautaire des fonds, de la cantine scolaire et de l’entretien des locaux',
    subordonnesNiveaux: [20],
    subordonnesTitres: ['Association des Mères Éducatrices (AME)', 'Commissions Spécialisées'],
    circuitEscalade: ['CGDES (Niv 19)', 'Directeur École (Niv 18)', 'ICEP (Niv 13)', 'DDEN (Niv 12)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'ORGANES_COMMUNAUTE', 'FINANCES_MATERIEL', 'INFRASTRUCTURES', 'LOGISTIQUE', 'WORKFLOWS', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'CGDES-FIN-001',
      titreMaster: 'Livre de Caisse Communautaire & Gestion des Vivres Cantine',
      description: 'Comptabilité certifiée des cotisations de parents, subventions de l’État et vivres du PAM',
      badgeLoi: 'Décret CGDES N° 2021-349/PRN',
      champsMaster: [
        { id: 'cgdesNom', label: 'Nom du CGDES', type: 'text', defaultValue: 'CGDES École Primaire Château 1', requis: true },
        { id: 'presidentNom', label: 'Président du Comité', type: 'text', defaultValue: 'Elhadj Salifou Mounkaila', requis: true },
        { id: 'exercice', label: 'Trimestre de Gestion', type: 'select', options: ['1er Trimestre (Oct-Déc)', '2ème Trimestre (Jan-Mar)', '3ème Trimestre (Avr-Juin)'], defaultValue: '1er Trimestre (Oct-Déc)', requis: true }
      ],
      sousFormulaireTitre: 'Recettes & Dépenses Communautaires Justifiées',
      sousFormulaireDescription: 'Livre-journal des opérations de caisse',
      sousFormulaireColonnes: [
        { id: 'libelle', label: 'Nature de l’Opération', type: 'text', placeholder: 'Achat condiments cantine' },
        { id: 'typeMouvement', label: 'Sens', type: 'select', options: ['RECETTE', 'DEPENSE'] },
        { id: 'montant', label: 'Montant (FCFA)', type: 'number', placeholder: '45000' },
        { id: 'pieceRef', label: 'N° Facture / Reçu', type: 'text', placeholder: 'FAC-2026-012' }
      ],
      lignesInitiales: [
        { libelle: 'Subvention État Rentrée Scolaire', typeMouvement: 'RECETTE', montant: 500000, pieceRef: 'VIR-MEN-2026-904' },
        { libelle: 'Cotisations Parents d’Élèves (APE)', typeMouvement: 'RECETTE', montant: 230000, pieceRef: 'REC-APE-001' },
        { libelle: 'Réparation Forage & Pompe Eau Potable', typeMouvement: 'DEPENSE', montant: 145000, pieceRef: 'FAC-PLOMB-2026' },
        { libelle: 'Achat de savons et kits hygiène WASH', typeMouvement: 'DEPENSE', montant: 65000, pieceRef: 'FAC-PHARM-088' }
      ],
      colonnesTotal: ['montant']
    }
  },
  20: {
    niveau: 20,
    code: 'NIV-20-COMMUNAUTE',
    titreOfficiel: 'Acteurs Communautaires, Associations des Parents d’Élèves & Mères Éducatrices (APE / AME)',
    titreCourt: 'Association Parents & Mères (APE/AME)',
    tutelleSuperieure: 'Comité CGDES & Directeur d’Établissement',
    superieurNiveau: 18,
    superieurAdminTitre: 'Directeur d’École Primaire',
    superieurAdminNom: 'M. Boubacar Seyni',
    superieurTechniqueTitre: 'Président CGDES',
    superieurTechniqueNom: 'Elhadj Salifou Mounkaila',
    baseLegale: 'Arrêté N° 0117/MEN Titre III & Règlements APE/AME',
    perimetreTerritorial: 'Mobilisation communautaire, scolarisation et maintien des filles, veille contre l’abandon',
    subordonnesNiveaux: [],
    subordonnesTitres: ['Familles, Chefs de Village et Mères de Quartier'],
    circuitEscalade: ['APE/AME (Niv 20)', 'CGDES (Niv 19)', 'Directeur École (Niv 18)', 'ICEP (Niv 13)'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'ORGANES_COMMUNAUTE', 'AFFECTATION_ELEVES', 'WORKFLOWS', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'AME-FILLES-001',
      titreMaster: 'Cahier de Mobilisation & Sensibilisation à la Scolarisation des Filles',
      description: 'Suivi porte-à-porte dans les hameaux et campements pour le maintien des filles à l’école',
      badgeLoi: 'Arrêté APE/AME & Stratégie DPSF',
      champsMaster: [
        { id: 'villageQuartier', label: 'Quartier / Village / Campement', type: 'text', defaultValue: 'Quartier Château & Hameau Peulh', requis: true },
        { id: 'presidenteNom', label: 'Présidente de l’AME', type: 'text', defaultValue: 'Mme Zeinabou Dan Baba', requis: true }
      ],
      sousFormulaireTitre: 'Filles Identifiées & Réintégrées à l’École',
      sousFormulaireDescription: 'Lutte contre la déscolarisation précoce',
      sousFormulaireColonnes: [
        { id: 'nomFille', label: 'Nom & Prénom Élève', type: 'text', placeholder: 'Fati Moussa' },
        { id: 'age', label: 'Âge', type: 'number', placeholder: '9' },
        { id: 'classe', label: 'Classe', type: 'select', options: ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'] },
        { id: 'motifRisque', label: 'Obstacle Levé', type: 'text', placeholder: 'Kits hygiène + Rations cantine' }
      ],
      lignesInitiales: [
        { nomFille: 'Fati Moussa', age: 9, classe: 'CE2', motifRisque: 'Kits hygiène et appui fournitures octroyés' },
        { nomFille: 'Mariama Abdou', age: 11, classe: 'CM1', motifRisque: 'Médiation familiale réussie, maintien en classe' }
      ]
    }
  },
  21: {
    niveau: 21,
    code: 'NIV-21-APPUI',
    titreOfficiel: 'Personnel de Surveillance, d’Intendance, de Sécurité & d’Entretien Établissement',
    titreCourt: 'Surveillance & Intendance',
    tutelleSuperieure: 'Chef d’Établissement (Proviseur / Principal / Directeur)',
    superieurNiveau: 18,
    superieurAdminTitre: 'Chef d’Établissement',
    superieurAdminNom: 'M. Mahamadou Abdou / M. Boubacar Seyni',
    superieurTechniqueTitre: 'Intendant Scolaire',
    superieurTechniqueNom: 'M. Adamou Seydou',
    baseLegale: 'Arrêté N° 0117/MEN Art. 111 à 125 & Statut Général',
    perimetreTerritorial: 'Enceinte de l’établissement, sécurité des élèves, entretien du point d’eau et des latrines',
    subordonnesNiveaux: [],
    subordonnesTitres: ['Équipes d’Entretien et Gardiens de Nuit'],
    circuitEscalade: ['Personnel Appui (Niv 21)', 'Chef d’Établissement (Niv 18/17/16)', 'ICEP / DDEN'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'INFRASTRUCTURES', 'LOGISTIQUE', 'STAFF_ETABLISSEMENT', 'WORKFLOWS'],
    masterSubFormDef: {
      codeFormulaire: 'SURV-SEC-001',
      titreMaster: 'Fiche Journalière de Sécurité, Entretien des Latrines & Salubrité Scolaire',
      description: 'Pointage de l’état des clôtures, de l’eau potable et des dortoirs / cantines',
      badgeLoi: 'Arrêté 0117/MEN Art. 115',
      champsMaster: [
        { id: 'responsableNom', label: 'Agent de Surveillance / Intendant', type: 'text', defaultValue: 'M. Adamou Seydou', requis: true },
        { id: 'dateRonde', label: 'Date de Vérification', type: 'date', defaultValue: '2026-09-27', requis: true }
      ],
      sousFormulaireTitre: 'Points de Contrôle des Infrastructures Scolaires',
      sousFormulaireDescription: 'Relevé technique des installations',
      sousFormulaireColonnes: [
        { id: 'element', label: 'Installation Contrôlée', type: 'text', placeholder: 'Point d’eau potable' },
        { id: 'statut', label: 'État de Fonctionnement', type: 'select', options: ['Parfaitement Fonctionnel', 'Fuite Mineure', 'Hors d’Usage - Réparation Urgente'] },
        { id: 'actionPrise', label: 'Action Corrective Prise', type: 'text', placeholder: 'Vanne remplacée' }
      ],
      lignesInitiales: [
        { element: 'Forage / Borne Fontaine École', statut: 'Parfaitement Fonctionnel', actionPrise: 'Pression vérifiée, eau limpide' },
        { element: 'Bloc Latrines Filles (4 cabines)', statut: 'Parfaitement Fonctionnel', actionPrise: 'Nettoyage et désinfection effectués' },
        { element: 'Clôture Ouest (Portail)', statut: 'Fuite Mineure', actionPrise: 'Cadenas changé, surveillance renforcée' }
      ]
    }
  },
  22: {
    niveau: 22,
    code: 'NIV-22-GOUVERNANCE-SIGEA',
    titreOfficiel: 'Comité de Pilotage Stratégique, Cellule d’Administration Centrale DSI & Piste d’Audit WORM',
    titreCourt: 'Gouvernance SIGEA & Contrôle WORM',
    tutelleSuperieure: 'Secrétariat Général / Primature',
    superieurNiveau: 2,
    superieurAdminTitre: 'Secrétaire Général du MEN & Primature',
    superieurAdminNom: 'Comité Interministériel SIGEA',
    superieurTechniqueTitre: 'Super Administrateur DSI',
    superieurTechniqueNom: 'M. Karimou Hamadou',
    baseLegale: 'Cahier des Charges Technique Intégral Version 5.0 (Titre IX & Annexe B)',
    perimetreTerritorial: 'Supervision régalienne, intégrité cryptographique SHA-256 et gouvernance de la plateforme',
    subordonnesNiveaux: [8],
    subordonnesTitres: ['Direction DSI (Niv 8)', 'Auditeurs Sécurité & Cryptographie'],
    circuitEscalade: ['Gouvernance SIGEA (Niv 22)', 'SG (Niv 2)', 'Ministre (Niv 0)', 'Primature'],
    modulesHabilites: ['WORKSPACE', 'DASHBOARD', 'AUDIT', 'GOUVERNANCE', 'MDM', 'OFFLINE_SYNC', 'INTEROPERABILITE', 'WORKFLOWS', 'ACTES_REGALIENS', 'LIVRABLES', 'RAPPORTS'],
    masterSubFormDef: {
      codeFormulaire: 'WORM-AUDIT-001',
      titreMaster: 'Procès-Verbal de Scellement Périodique WORM & Certification d’Inviolabilité',
      description: 'Audit cryptographique d’État validant la chaîne de non-répudiation des actes et registres',
      badgeLoi: 'CCT V5.0 Titre IX.1.2 & Décret N° 2021-349/PRN',
      champsMaster: [
        { id: 'auditeurNom', label: 'Auditeur Responsable', type: 'text', defaultValue: 'M. Karimou Hamadou (Super-Admin SIGEA)', requis: true },
        { id: 'empreinteRootSha', label: 'Empreinte Racine SHA-256 du Registre', type: 'text', defaultValue: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', requis: true },
        { id: 'statutInviolabilite', label: 'Résultat du Contrôle Cryptographique', type: 'select', options: ['100% Intègre - Aucune altération détectée', 'Alerte Tentative de Modification Hors-Workflow'], defaultValue: '100% Intègre - Aucune altération détectée', requis: true }
      ],
      sousFormulaireTitre: 'Blocs et Modules Métier Certifiés Conformes',
      sousFormulaireDescription: 'Horodatage et preuve cryptographique par registre d’État',
      sousFormulaireColonnes: [
        { id: 'registreMetier', label: 'Registre d’État Audité', type: 'text', placeholder: 'BNE Élèves' },
        { id: 'nbTransactions', label: 'Transactions Scellées', type: 'number', placeholder: '45000' },
        { id: 'hashExtrait', label: 'Hash SHA-256 (Extrait)', type: 'text', placeholder: 'a1b2c3d4e5...' },
        { id: 'conformite', label: 'Conformité WORM', type: 'select', options: ['CONFORME_OPPOSABLE', 'EN_ATTENTE_SCELLEMENT'] }
      ],
      lignesInitiales: [
        { registreMetier: 'Base Nationale des Élèves (BNE - 4.36M fiches)', nbTransactions: 4360000, hashExtrait: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', conformite: 'CONFORME_OPPOSABLE' },
        { registreMetier: 'Fichier Unique du Personnel (FUP - 78 540 agents)', nbTransactions: 78540, hashExtrait: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', conformite: 'CONFORME_OPPOSABLE' },
        { registreMetier: 'Parapheur des Actes Régaliens & Décisions', nbTransactions: 12450, hashExtrait: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a', conformite: 'CONFORME_OPPOSABLE' }
      ],
      colonnesTotal: ['nbTransactions']
    }
  }
};

// Enrichissement systématique des 23 niveaux (0..22) avec champs d'interconnexion,
// descriptions de champs, colonnes de traçabilité et garantie Zéro Doublon.
Object.values(MEN_HIERARCHICAL_LINKS).forEach(link => {
  const cfg = link.masterSubFormDef;
  const existingIds = new Set(cfg.champsMaster.map(c => c.id));
  const extraMasterFields = SOCLE_CANONIQUE_16_CHAMPS.filter(
    f =>
      f.type !== 'checkbox' &&
      !existingIds.has(f.id) &&
      f.id !== 'niveauHierarchiqueRbac' &&
      f.id !== 'indiceFiabiliteDonneePct'
  ).map(f => {
    let defaultVal: any = undefined;
    if (f.id === 'codeOrganeOrganigramme') {
      defaultVal =
        ORGANES_MEN_REFERENTIEL.find(o => o.includes(`Niveau ${link.niveau}`) || o.includes(link.titreCourt)) ||
        ORGANES_MEN_REFERENTIEL[0];
    } else if (f.id === 'codeStructureUei') {
      defaultVal = `UEI-${link.code}-001`;
    } else if (f.id === 'ancrageTerritorialComplet') {
      defaultVal = link.perimetreTerritorial;
    } else if (f.id === 'moduleSourceEtSousModule') {
      defaultVal = `${link.modulesHabilites[0] || 'WORKSPACE'} -> niveau_${link.niveau}`;
    } else if (f.id === 'sousSousModuleCible') {
      defaultVal = cfg.titreMaster;
    } else if (f.id === 'modulesDestinatairesInterconnectes') {
      defaultVal = link.modulesHabilites.slice(0, 5).join(', ');
    } else if (f.id === 'acteurInterneResponsableId') {
      defaultVal = `${link.titreCourt} · ${link.superieurAdminNom}`;
    } else if (f.id === 'acteurExterneTypeEtNom') {
      defaultVal = ACTEURS_EXTERNES_TYPES[0];
    } else if (f.id === 'partenairePtfCode') {
      defaultVal = PTF_PARTENAIRES_REFERENTIEL[0];
    } else if (f.id === 'codeProjetConventionPtf') {
      defaultVal = `LOLF-${link.code}-2026`;
    } else if (f.id === 'ministereInterministerielLien') {
      defaultVal = MINISTERES_INTERMINISTERIELS_REFERENTIEL[1];
    } else if (f.id === 'referenceProtocoleIntermin') {
      defaultVal = 'INTERNE-MEN';
    } else if (f.id === 'baseLegaleActeId') {
      defaultVal = link.baseLegale;
    } else if (f.id === 'cleUniciteCompositeMdm') {
      defaultVal = `${cfg.codeFormulaire}|${link.code}|AUTO`;
    }

    return {
      id: f.id,
      label: f.label,
      type: (f.type === 'checkbox' ? 'text' : f.type) as 'text' | 'textarea' | 'select' | 'number' | 'date',
      placeholder: f.placeholder,
      options: f.options,
      requis: f.requis,
      defaultValue: defaultVal,
      description: f.description
    };
  });

  cfg.champsMaster = [
    ...cfg.champsMaster.map(c => ({
      ...c,
      description: c.description || `Champ hiérarchique obligatoire (${link.code}) — ${cfg.badgeLoi}`
    })),
    ...extraMasterFields
  ];

  const colIds = new Set(cfg.sousFormulaireColonnes.map(col => col.id));
  if (!colIds.has('codeUeiLigne')) {
    cfg.sousFormulaireColonnes.push({
      id: 'codeUeiLigne',
      label: 'Code Structure / UEI',
      type: 'text',
      placeholder: 'UEI-MEN-001',
      description: 'Code unique MDM de la structure rattachée à la ligne'
    });
  }
  if (!colIds.has('ptfOuActeurLigne')) {
    cfg.sousFormulaireColonnes.push({
      id: 'ptfOuActeurLigne',
      label: 'PTF / Acteur Externe / Ministère',
      type: 'text',
      placeholder: 'État LOLF / CGDES / PTF',
      description: 'Co-financeur, acteur externe ou passerelle interministérielle de la ligne'
    });
  }
  cfg.sousFormulaireColonnes = cfg.sousFormulaireColonnes.map(col => ({
    ...col,
    description: col.description || `Colonne tabulaire vérifiée (${cfg.sousFormulaireTitre})`
  }));

  cfg.lignesInitiales = cfg.lignesInitiales.map((row, idx) => ({
    ...row,
    codeUeiLigne: row.codeUeiLigne || `UEI-NIV${String(link.niveau).padStart(2, '0')}-${String(idx + 1).padStart(3, '0')}`,
    ptfOuActeurLigne: row.ptfOuActeurLigne || 'Budget État LOLF · MEN / CGDES'
  }));

  cfg.nombreChampsAjoutes = extraMasterFields.length + 2;
  cfg.cleUniciteComposite = `${cfg.codeFormulaire} + codeOrganeOrganigramme + codeStructureUei + periode`;
});

/**
 * Fonctions Utilitaires d'Accès aux Liens Hiérarchiques de l'Organigramme
 */
export const getHierarchicalLink = (niveau: number): HierarchicalLinkDef => {
  return MEN_HIERARCHICAL_LINKS[niveau] || MEN_HIERARCHICAL_LINKS[0];
};

export const getHierarchicalSuperiors = (niveau: number): {
  admin: HierarchicalLinkDef | null;
  technique: { titre: string; nom: string } | null;
  escalade: HierarchicalLinkDef[];
} => {
  const current = getHierarchicalLink(niveau);
  const escalade: HierarchicalLinkDef[] = [];
  
  let currNiv = current.superieurNiveau;
  while (currNiv >= 0 && MEN_HIERARCHICAL_LINKS[currNiv]) {
    const parent = MEN_HIERARCHICAL_LINKS[currNiv];
    escalade.push(parent);
    if (currNiv === 0) break;
    currNiv = parent.superieurNiveau;
  }

  const admin = current.superieurNiveau >= 0 ? getHierarchicalLink(current.superieurNiveau) : null;
  const technique = {
    titre: current.superieurTechniqueTitre,
    nom: current.superieurTechniqueNom
  };

  return { admin, technique, escalade };
};

export const getHierarchicalSubordinates = (niveau: number): HierarchicalLinkDef[] => {
  const current = getHierarchicalLink(niveau);
  return current.subordonnesNiveaux.map(subNiv => getHierarchicalLink(subNiv)).filter(Boolean);
};
