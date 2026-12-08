/**
 * SIGEA-MEN Niger V5.0 - Référentiel Canonique des Champs Interconnectés,
 * Sous-Formulaires Métier & Garanties de Fiabilité / Zéro Doublon.
 *
 * Couvre l'ensemble des modules, sous-modules et sous-sous-modules pour :
 * 1. Toutes les entités et organes du MEN (Organigramme administratif & technique Niveaux 0 à 23)
 * 2. Tous les Partenaires Techniques & Financiers (PTF / FCSE / ONG)
 * 3. Tous les acteurs internes et externes (CGDES, APE, AME, Syndicats, Collectivités)
 * 4. Les liaisons interministérielles (Primature/CAMOS, MFIN, MFPTE, MESRI/T, MJCAS, MASPFPE, MSP, ANFICT)
 * 5. La garantie stricte de fiabilité des données (>= 90%) et Zéro Doublon (clé composite MDM + SHA-256).
 */

export type FieldInterconnectionCategory =
  | 'ORGANIGRAMME_MEN'
  | 'TERRITOIRE_NIGER'
  | 'ROUTAGE_MODULAIRE'
  | 'ACTEURS_INTERNES_EXTERNES'
  | 'PARTENARIATS_PTF'
  | 'INTERMINISTERIEL'
  | 'FIABILITE_ANTI_DOUBLON'
  | 'METIER_SPECIFIQUE';

export type ModuleDomainFamilyId =
  | 'PILOTAGE_CAMOS_GOUV'
  | 'ETABLISSEMENTS_INFRA_TERRITOIRE'
  | 'SCOLARITE_ELEVES_PDI_INCLUSION'
  | 'RH_STAFFING_SOLDE_CARRIERE'
  | 'FINANCES_DAF_LOGISTIQUE_CANTINES'
  | 'PEDAGOGIE_QUALITE_LANGUES_NUM'
  | 'EXAMENS_DIPLOMES_ACTES'
  | 'PARTENARIATS_COMMUNAUTE_INTERMIN'
  | 'ADMIN_MDM_MESSAGERIE_OFFLINE';

export interface InterconnectedFieldSpec {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'textarea' | 'checkbox';
  categorie: FieldInterconnectionCategory;
  description: string;
  regleValidation: string;
  requis: boolean;
  sensibilite: 'PUBLIQUE' | 'USAGE_INTERNE' | 'CONFIDENTIEL' | 'SECRET_DEFENSE_REGALIEN';
  participeCleUnicite: boolean;
  modulesCiblesPropagation: string[];
  options?: string[];
  placeholder?: string;
}

export interface SubFormColumnSpec {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date';
  description: string;
  requis: boolean;
  participeCleLigne?: boolean;
}

export interface EnrichedModuleFormsBundle {
  moduleId: string;
  familyId: ModuleDomainFamilyId;
  familyLabel: string;
  nombreChampsSocleCanonique: number;
  nombreChampsMetierAjoutes: number;
  nombreTotalChampsEnrichis: number;
  champsSocle: InterconnectedFieldSpec[];
  champsMetier: InterconnectedFieldSpec[];
  sousFormulaireMaitreTitre: string;
  sousFormulaireMaitreDescription: string;
  sousFormulaireColonnes: SubFormColumnSpec[];
  ficheSaisieTerrainTitre: string;
  organesOrganigrammeImpliques: string[];
  acteursInternesExternesLies: string[];
  partenairesPtfLies: string[];
  ministeresInterministerielsLies: string[];
  modulesEtSousModulesInterconnectes: string[];
  cleUniciteCompositeFormule: string;
  garantieFiabiliteRegles: string[];
}

export const ORGANES_MEN_REFERENTIEL = [
  'CAB-MIN (Niveau 0/1 · Cabinet du Ministre)',
  'SG-MEN (Niveau 2 · Secrétariat Général)',
  'IGE / IGS (Niveau 3 · Inspection Générale)',
  'DGE (Niveau 4 · Direction Générale des Enseignements)',
  'DGPQ (Niveau 4 · Direction Générale Promotion Qualité)',
  'DEP (Niveau 5 · Direction des Études & Programmation)',
  'DAF / DRFM (Niveau 5 · Direction Affaires Financières & Matériel)',
  'DRH (Niveau 6 · Direction des Ressources Humaines)',
  'DIES (Niveau 5 · Direction Infrastructures & Équipements)',
  'DECO (Niveau 5 · Direction Examens & Concours)',
  'DEPRI (Niveau 5 · Direction Enseignement Privé)',
  'DPPP / DPG (Niveau 5 · Partenariats & Langues Nationales)',
  'DSI (Niveau 8 · Direction des Systèmes d\'Information)',
  'DREN (Niveau 9 · Direction Régionale · 8 Régions)',
  'DDEP / DDEN (Niveau 12 · Direction Départementale · 67 Dép.)',
  'ICEP / IESG (Niveau 13-14 · Inspections Pédagogiques)',
  'DIR-ETAB (Niveau 16-18 · Direction d\'Établissement / UEI)',
  'CGDES / APE / AME (Niveau 19 · Organes Communautaires)',
  'CAMOS-PRIMATURE (Cellule Suivi PSEF / Cabinet Premier Ministre)'
];

export const PTF_PARTENAIRES_REFERENTIEL = [
  'AUCUN_PTF_ETAT_LOLF (Financement 100% Budget National)',
  'FCSE-PANIER-COMMUN (Fonds Commun Sectoriel de l\'Éducation)',
  'BANQUE_MONDIALE (LIRE / PASEC / IDA)',
  'UNICEF_NIGER (Éducation en Urgence, Filles, WASH)',
  'AFD_FRANCE (Appui Enseignement & Infrastructures)',
  'UNION_EUROPEENNE (Appui Budgétaire Sectoriel PTSEF)',
  'PAM_NIGER (Cantines Scolaires & Résilience)',
  'GPE_PARTENARIAT_MONDIAL (Financement Transformation Système)',
  'UNESCO_IIPE (Planification, EMIS & Enseignants)',
  'BAD_BID (Banque Africaine / Islamique de Développement)',
  'COOPERATION_SUISSE_LUXDEV (Alphabétisation & EFTP)',
  'ONG_SAVE_CONCERN_NRC_PLAN (Consortium ESU & Humanitaire)'
];

export const MINISTERES_INTERMINISTERIELS_REFERENTIEL = [
  'AUCUN_INTERNE_MEN (Circuit Interne MEN uniquement)',
  'PRIMATURE_CAMOS (Cellule d\'Appui à la Mise en Œuvre PSEF)',
  'MFIN_TRESOR_DGCMP (Ministère des Finances · Solde, LOLF & Marchés)',
  'MFPTE_FOP (Ministère Fonction Publique · Matricules & Carrières)',
  'MESRI_T (Ministère Enseignement Supérieur, Recherche & Innovation)',
  'MFPT_EFTP (Ministère Formation Professionnelle & Technique)',
  'MJCAS (Ministère Jeunesse, Culture, Arts & Sports)',
  'MASPFPE (Ministère Action Sociale, Promotion Femme & Enfant)',
  'MSP_SANTE (Ministère Santé Publique, Nutrition & WASH)',
  'MIN_INTERIEUR_ANFICT (Collectivités Territoriales, 266 Communes & Sécurité)',
  'INS_NIGER (Institut National de la Statistique · RGPH/EMIS)'
];

export const ACTEURS_EXTERNES_TYPES = [
  'CGDES (Comité de Gestion Décentralisée des Établissements Scolaires)',
  'APE / AME (Association des Parents / Mères d\'Élèves)',
  'COGES / Collectivité Territoriale (Mairie / Conseil Régional)',
  'Syndicat Enseignant & Partenaire Social',
  'ONG / Opérateur d\'Exécution Terrain',
  'PTF / Chef de File Bailleur de Fonds',
  'Entreprise BTP / Fournisseur SIGMAP',
  'Autorité Coutumière / Chef de Village / Campement'
];

/**
 * 16 CHAMPS CANONIQUES OBLIGATOIRES POUR INTERCONNECTER TOUS LES MODULES,
 * ORGANES DE L'ORGANIGRAMME, ACTEURS, PTF ET MINISTÈRES SANS DOUBLONS.
 */
export const SOCLE_CANONIQUE_16_CHAMPS: InterconnectedFieldSpec[] = [
  {
    id: 'codeOrganeOrganigramme',
    label: 'Organe / Entité MEN Émettrice (Organigramme)',
    type: 'select',
    categorie: 'ORGANIGRAMME_MEN',
    description: 'Identifie l\'organe administratif ou technique exact du Ministère (Cabinet, SG, Direction Centrale, DREN, DDEP, Inspection ou Établissement) produisant la fiche.',
    regleValidation: 'Code organigramme officiel obligatoire (Décret 2021-349/PRN)',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: true,
    modulesCiblesPropagation: ['ORGANIGRAMMES', 'WORKSPACE', 'CAMOS_PRIMATURE'],
    options: ORGANES_MEN_REFERENTIEL
  },
  {
    id: 'niveauHierarchiqueRbac',
    label: 'Niveau Hiérarchique & Tutelle N+1 de Validation',
    type: 'text',
    categorie: 'ORGANIGRAMME_MEN',
    description: 'Précise le niveau hiérarchique (0 à 23) et le supérieur direct N+1 habilité à viser ou arbitrer la remontée sans saut d\'échelon.',
    regleValidation: 'Niveau 0..23 + référence valideur N+1 non vide',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['WORKFLOWS', 'GOUVERNANCE', 'AUDIT'],
    placeholder: 'Ex: Niveau 9 (DREN) -> Visa N+1 : SG-MEN (Niveau 2)'
  },
  {
    id: 'codeStructureUei',
    label: 'Code Structure / UEI Unique Référentiel MDM',
    type: 'text',
    categorie: 'TERRITOIRE_NIGER',
    description: 'Code d\'immatriculation unique national (UEI ou code direction) reliant la saisie au registre maître MDM des 22 890+ structures.',
    regleValidation: 'Format ^[A-Z0-9-]{4,24}$ présent dans REF_STRUCTURE / REF_ETABLISSEMENT',
    requis: true,
    sensibilite: 'PUBLIQUE',
    participeCleUnicite: true,
    modulesCiblesPropagation: ['MDM', 'ETABLISSEMENTS', 'CARTE_SCOLAIRE'],
    placeholder: 'Ex: UEI-NIA-EP-0012 ou DIR-DEP-CENTRAL'
  },
  {
    id: 'ancrageTerritorialComplet',
    label: 'Chaîne Territoriale Complète (DREN · DDEP · Commune ANFICT · Village)',
    type: 'text',
    categorie: 'TERRITOIRE_NIGER',
    description: 'Rattachement géographique complet jusqu\'au niveau village/hameau et code commune ANFICT permettant l\'agrégation territoriale automatique.',
    regleValidation: 'Région officielle + Département/Commune obligatoires',
    requis: true,
    sensibilite: 'PUBLIQUE',
    participeCleUnicite: true,
    modulesCiblesPropagation: ['TERRITOIRE_VILLAGES', 'DASHBOARD', 'CAMOS_PRIMATURE'],
    placeholder: 'Ex: Tillabéri / Kollo / Commune Kollo / Village Tondibia'
  },
  {
    id: 'moduleSourceEtSousModule',
    label: 'Module & Sous-Module Producteur (Routage 3 Niveaux)',
    type: 'text',
    categorie: 'ROUTAGE_MODULAIRE',
    description: 'Identifie le couple Module → Sous-Module exact à l\'origine de la donnée pour tracer la provenance dans l\'architecture modulaire SIGEA.',
    regleValidation: 'Identifiant module et sous-module valides dans moduleHierarchyRegistry',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: true,
    modulesCiblesPropagation: ['TOOLBOX', 'MDM', 'TABLEAU_DE_BORD_NATIONAL'],
    placeholder: 'Ex: LOGISTIQUE -> log_stocks'
  },
  {
    id: 'sousSousModuleCible',
    label: 'Sous-Sous-Module / Écran Spécialisé Cible',
    type: 'text',
    categorie: 'ROUTAGE_MODULAIRE',
    description: 'Précise le sous-sous-module fonctionnel (niveau 3) afin d\'orienter les workflows, alertes et consolidations statistiques vers le bon écran métier.',
    regleValidation: 'Longueur >= 3 caractères',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['WORKSPACE', 'RAPPORTS', 'AUDIT'],
    placeholder: 'Ex: Fiche Constat Dotation Mobilier & Manuels'
  },
  {
    id: 'modulesDestinatairesInterconnectes',
    label: 'Modules Récepteurs Interconnectés (Propagation Auto)',
    type: 'text',
    categorie: 'ROUTAGE_MODULAIRE',
    description: 'Liste des modules SIGEA synchronisés automatiquement lors de la validation (ex: DAF, DRH, DEP, CAMOS_PRIMATURE, RAPPORTS).',
    regleValidation: 'Au moins 1 module cible d\'interconnexion renseigné',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['DASHBOARD', 'RAPPORTS', 'CAMOS_PRIMATURE'],
    placeholder: 'Ex: DASHBOARD, CAMOS_PRIMATURE, RAPPORTS, DAF'
  },
  {
    id: 'acteurInterneResponsableId',
    label: 'Acteur Interne Responsable & Créateur (Matricule / NPI)',
    type: 'text',
    categorie: 'ACTEURS_INTERNES_EXTERNES',
    description: 'Identifiant unique de l\'agent créateur garantissant la Règle 1.4 de paternité souveraine et le suivi nominatif de performance.',
    regleValidation: 'Matricule ou identifiant agent actif sans collision MDM',
    requis: true,
    sensibilite: 'CONFIDENTIEL',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['RH', 'MDM', 'DELEGATIONS', 'AUDIT'],
    placeholder: 'Ex: AGT-84729 · M. Ibrahim Dan Kande'
  },
  {
    id: 'acteurExterneTypeEtNom',
    label: 'Acteur Externe / Communautaire Impliqué (CGDES · APE · ONG · Mairie)',
    type: 'select',
    categorie: 'ACTEURS_INTERNES_EXTERNES',
    description: 'Relie l\'enregistrement aux acteurs externes partenaires du système éducatif (CGDES, APE, AME, syndicats, collectivités, ONG terrain).',
    regleValidation: 'Type acteur externe sélectionné (ou Non Applicable motivé)',
    requis: true,
    sensibilite: 'PUBLIQUE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['ORGANES_COMMUNAUTE', 'ESPACE_PARENTS', 'CAMOS_PRIMATURE'],
    options: ACTEURS_EXTERNES_TYPES
  },
  {
    id: 'partenairePtfCode',
    label: 'Partenaire Technique & Financier (PTF / Bailleur / FCSE)',
    type: 'select',
    categorie: 'PARTENARIATS_PTF',
    description: 'Identifie le PTF, bailleur ou guichet FCSE co-finançant ou appuyant l\'activité afin d\'alimenter la transparence financière et les revues conjointes.',
    regleValidation: 'Code PTF issu du référentiel REF_PARTENAIRE',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['PROJETS_PARTENAIRES', 'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT', 'CAMOS_PRIMATURE'],
    options: PTF_PARTENAIRES_REFERENTIEL
  },
  {
    id: 'codeProjetConventionPtf',
    label: 'N° Convention / Projet / ILD / Ligne Budgétaire LOLF',
    type: 'text',
    categorie: 'PARTENARIATS_PTF',
    description: 'Référence unique de convention PTF, d\'Indicateur Lié au Décaissement (ILD) ou d\'imputation budgétaire LOLF assurant le suivi financier sans double comptage.',
    regleValidation: 'Format ^[A-Z0-9/_-]{3,40}$',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: true,
    modulesCiblesPropagation: ['FINANCES', 'DAF', 'PROJETS_PARTENAIRES'],
    placeholder: 'Ex: FCSE-2026-ILD4 / LOLF-6241'
  },
  {
    id: 'ministereInterministerielLien',
    label: 'Ministère / Institution Interministérielle Partenaire',
    type: 'select',
    categorie: 'INTERMINISTERIEL',
    description: 'Établit la passerelle officielle avec la Primature (CAMOS), MFIN, MFPTE, MESRI/T, MJCAS, MASPFPE, MSP ou Intérieur/ANFICT.',
    regleValidation: 'Institution issue du répertoire interministériel de l\'État',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['INTEROPERABILITE_ETAT', 'CAMOS_PRIMATURE', 'RESILIENCE_SCOLAIRE'],
    options: MINISTERES_INTERMINISTERIELS_REFERENTIEL
  },
  {
    id: 'referenceProtocoleIntermin',
    label: 'Référence Passerelle / Bordereau de Transfert Interministériel',
    type: 'text',
    categorie: 'INTERMINISTERIEL',
    description: 'Numéro de protocole d\'échange, référence SIGMAP/RSF Trésor ou bordereau de référencement social/santé reliant l\'enregistrement aux autres ministères.',
    regleValidation: 'Format alphanumérique horodaté ou "INTERNE-MEN" si circuit interne',
    requis: true,
    sensibilite: 'CONFIDENTIEL',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['INTEROPERABILITE', 'INTEROPERABILITE_ETAT', 'CAMOS_PRIMATURE'],
    placeholder: 'Ex: PASS-CAMOS-MFIN-2026-041 ou INTERNE-MEN'
  },
  {
    id: 'baseLegaleActeId',
    label: 'Base Légale Opposable (Art. 1.7 · Décret / Arrêté / Loi)',
    type: 'text',
    categorie: 'FIABILITE_ANTI_DOUBLON',
    description: 'Référence juridique en vigueur fondant la légalité de la saisie ou décision administrative (Loi 98-12 LOSEN, Décret 2021-349/PRN, Arrêtés 0116/0117).',
    regleValidation: 'Doit exister dans LegalRuleEngine (statut EN_VIGUEUR)',
    requis: true,
    sensibilite: 'PUBLIQUE',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['TEXTES_JURIDIQUES', 'ACTES_REGALIENS', 'AUDIT'],
    placeholder: 'Ex: TJ-ARRETE-0117'
  },
  {
    id: 'cleUniciteCompositeMdm',
    label: 'Clé Composite Anti-Doublon MDM (Zéro Doublon Garanti)',
    type: 'text',
    categorie: 'FIABILITE_ANTI_DOUBLON',
    description: 'Empreinte composite normalisée (Organe + Module + Territoire + Période + Identifiant Métier) vérifiée en temps réel par DeduplicationEngine pour interdire tout doublon.',
    regleValidation: 'Unicité absolue (0 collision exacte ou phonétique >= 85%)',
    requis: true,
    sensibilite: 'USAGE_INTERNE',
    participeCleUnicite: true,
    modulesCiblesPropagation: ['MDM', 'AUDIT'],
    placeholder: 'Calculée automatiquement : MOD|ORG|UEI|PERIODE|ID'
  },
  {
    id: 'indiceFiabiliteDonneePct',
    label: 'Indice de Fiabilité & Certification WORM SHA-256',
    type: 'number',
    categorie: 'FIABILITE_ANTI_DOUBLON',
    description: 'Score composite (0–100%) calculé par DataQualityEngine vérifiant complétude, formats républicains, cohérence inter-modules et absence de doublon (seuil >= 75%, cible >= 95%).',
    regleValidation: 'Score >= 75% obligatoire pour soumission production',
    requis: true,
    sensibilite: 'CONFIDENTIEL',
    participeCleUnicite: false,
    modulesCiblesPropagation: ['MDM', 'AUDIT', 'CAMOS_PRIMATURE'],
    placeholder: '98'
  }
];

interface FamilyPackTemplate {
  familyLabel: string;
  champsMetier: InterconnectedFieldSpec[];
  sousFormulaireMaitreTitre: string;
  sousFormulaireMaitreDescription: string;
  sousFormulaireColonnes: SubFormColumnSpec[];
  ficheSaisieTerrainTitre: string;
  organes: string[];
  acteurs: string[];
  ptf: string[];
  ministeres: string[];
  modulesLies: string[];
}

const FAMILY_PACKS: Record<ModuleDomainFamilyId, FamilyPackTemplate> = {
  PILOTAGE_CAMOS_GOUV: {
    familyLabel: 'Pilotage Exécutif, CAMOS Primature, Planification & Rapports',
    sousFormulaireMaitreTitre: 'Sous-Formulaire d\'Arbitrage Exécutif, KPI Multi-Acteurs & Jalons PSEF',
    sousFormulaireMaitreDescription: 'Ventilation des indicateurs cibles, engagements interministériels et mesures correctives par région ou direction.',
    ficheSaisieTerrainTitre: 'Fiche de Consolidation Exécutive & Transmission Inter-Institutionnelle',
    organes: ['CAB-MIN (Niveau 0)', 'SG-MEN (Niveau 2)', 'DEP (Niveau 5)', 'DREN (Niveau 9)', 'CAMOS-PRIMATURE'],
    acteurs: ['Ministre & Cabinet', 'Secrétaire Général', 'Directeurs Centraux & DREN', 'Points Focaux CAMOS'],
    ptf: ['FCSE-PANIER-COMMUN', 'BANQUE_MONDIALE', 'UNICEF_NIGER', 'UNION_EUROPEENNE'],
    ministeres: ['PRIMATURE_CAMOS', 'MFIN_TRESOR_DGCMP', 'INS_NIGER', 'MIN_INTERIEUR_ANFICT'],
    modulesLies: ['DASHBOARD', 'CAMOS_PRIMATURE', 'TABLEAU_DE_BORD_NATIONAL', 'STRATEGIC_DECISION_SUPPORT', 'RAPPORTS', 'GOUVERNANCE'],
    champsMetier: [
      {
        id: 'axeStrategiquePtsef',
        label: 'Axe Stratégique PSEF / PTSEF Ciblé',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Relie la donnée aux 3 piliers du Plan Sectoriel (Accès & Équité, Qualité des Apprentissages, Gouvernance & Pilotage).',
        regleValidation: 'Axe officiel obligatoire',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CAMOS_PRIMATURE', 'STRATEGIC_DECISION_SUPPORT'],
        options: ['Axe 1 : Accès, Équité & Rétention', 'Axe 2 : Qualité Pédagogique & Apprentissages', 'Axe 3 : Gouvernance, Finance & Résilience']
      },
      {
        id: 'periodeReportingOfficielle',
        label: 'Période de Reporting (Hebdo / Mensuel / Trimestriel / Annuel)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Cadence officielle d\'agrégation pour la production automatique des rapports nationaux et revues CAMOS.',
        regleValidation: 'Période valide obligatoire',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['RAPPORTS', 'CAMOS_PRIMATURE'],
        options: ['Hebdomadaire', 'Mensuel', 'Trimestriel', 'Mi-Parcours', 'Annuel Académique']
      },
      {
        id: 'indicateurKpiCodeLolf',
        label: 'Code Indicateur KPI / LOLF Mesuré',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Identifiant normalisé de l\'indicateur (ex: TBS_PRIM, RATIO_ELEVE_MAITRE, IQSE_NAT, ABSORPTION_FCSE).',
        regleValidation: 'Code alphanumérique majuscule',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['TABLEAU_DE_BORD_NATIONAL', 'DASHBOARD'],
        placeholder: 'Ex: IQSE-NAT-2026'
      },
      {
        id: 'valeurRealiseeVsCible',
        label: 'Valeur Réalisée vs Cible Officielle (%)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Niveau d\'atteinte mesuré comparé à l\'objectif du contrat de performance.',
        regleValidation: 'Nombre >= 0 et <= 200',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DASHBOARD', 'CAMOS_PRIMATURE']
      },
      {
        id: 'defiIdentifieTerrain',
        label: 'Défi / Goulot d\'Étranglement Identifié',
        type: 'textarea',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Description factuelle du blocage administratif, financier, sécuritaire ou logistique remonté au Cabinet et à la CAMOS.',
        regleValidation: 'Min 10 caractères si écart critique',
        requis: false,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CAMOS_PRIMATURE', 'WORKFLOWS']
      },
      {
        id: 'solutionProposeeEtEcheance',
        label: 'Mesure Corrective / Solution Proposée & Échéance',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Action concrète engagée ou arbitrage sollicité avec date cible d\'achèvement.',
        regleValidation: 'Texte descriptif',
        requis: false,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CAMOS_PRIMATURE', 'AGENDA_EVENEMENTIEL']
      },
      {
        id: 'validationComiteRapports',
        label: 'Statut Validation Comité des Rapports Nationaux',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Indique l\'étape de revue contradictoire (Acteurs -> DREN -> DEP -> Comité National -> CAMOS).',
        regleValidation: 'Statut workflow officiel',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['RAPPORTS', 'MESSAGERIE'],
        options: ['BROUILLON_ACTEUR', 'REVISION_WORD_EN_COURS', 'VALIDE_COMITE_NATIONAL', 'CERTIFIE_CAMOS_WORM']
      },
      {
        id: 'modeCollectePasserelle',
        label: 'Canal d\'Ingestion (SIGEA Direct / API État / e-Portail)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Trace la source d\'acquisition de la donnée pour garantir la traçabilité entre API temps réel et e-Portail de suppléance.',
        regleValidation: 'Canal valide',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INTEROPERABILITE_ETAT', 'CAMOS_PRIMATURE'],
        options: ['API_SIGEA_DIRECT', 'API_INTERMINISTERIELLE', 'SYNCHRO_BATCH_OFFLINE', 'EPORTAIL_SUPPLEANCE']
      }
    ],
    sousFormulaireColonnes: [
      { id: 'entiteCible', label: 'Entité / Région / Ministère', type: 'text', description: 'Unité administrative ou partenaire concerné', requis: true, participeCleLigne: true },
      { id: 'indicateurCode', label: 'Code KPI / Action', type: 'text', description: 'Indicateur ou livrable suivi', requis: true, participeCleLigne: true },
      { id: 'realise', label: 'Réalisé', type: 'number', description: 'Valeur réalisée certifiée', requis: true },
      { id: 'cible', label: 'Cible', type: 'number', description: 'Objectif contractuel', requis: true },
      { id: 'statutArbitrage', label: 'Statut Arbitrage', type: 'select', description: 'État de validation N+1 / CAMOS', requis: true }
    ]
  },

  ETABLISSEMENTS_INFRA_TERRITOIRE: {
    familyLabel: 'Établissements, Carte Scolaire, Villages, Infrastructures 63m² & Climat',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Technique Bâtiments, Salles 63m², WASH & Énergie Solaire',
    sousFormulaireMaitreDescription: 'Inventaire physique des blocs pédagogiques, paillotes à résorber, points d\'eau WASH et équipements solaires par site UEI.',
    ficheSaisieTerrainTitre: 'Fiche Signalétique Complète Établissement / Chantier DIES / ANFICT',
    organes: ['DIES (Niveau 5)', 'DEP Carte Scolaire', 'DREN (Niveau 9)', 'DIR-ETAB (Niveau 16)', 'CGDES (Niveau 19)'],
    acteurs: ['Chef d\'Établissement', 'CGDES Villageois', 'Maire / ANFICT', 'Entreprise BTP SIGMAP'],
    ptf: ['FCSE-PANIER-COMMUN', 'AFD_FRANCE', 'BANQUE_MONDIALE', 'UNICEF_NIGER'],
    ministeres: ['MIN_INTERIEUR_ANFICT', 'MSP_SANTE', 'MFIN_TRESOR_DGCMP', 'PRIMATURE_CAMOS'],
    modulesLies: ['ETABLISSEMENTS', 'CARTE_SCOLAIRE', 'INFRASTRUCTURES', 'TERRITOIRE_VILLAGES', 'ENVIRONNEMENT_CLIMAT', 'GESTION_ENERGIE'],
    champsMetier: [
      {
        id: 'coordonneesGpsExactes',
        label: 'Coordonnées GPS Certifiées (Lat, Lng WGS84)',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Géolocalisation précise permettant d\'éviter la création de deux établissements au même point GPS et d\'alimenter la carte scolaire.',
        regleValidation: 'Latitude Niger [11.5..23.6], Longitude [0.1..16.0]',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['CARTE_SCOLAIRE', 'TERRITOIRE_VILLAGES'],
        placeholder: 'Ex: 13.5280, 2.1040'
      },
      {
        id: 'statutFoncierTitre',
        label: 'Statut Foncier & Acte d\'Affectation Territoriale',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Garantit que le terrain scolaire est sécurisé juridiquement avant tout investissement BTP de l\'État ou des PTF.',
        regleValidation: 'Statut foncier obligatoire',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INFRASTRUCTURES', 'TEXTES_JURIDIQUES'],
        options: ['Titre Foncier État', 'Acte Cession Villageoise Visé Mairie', 'Terrain Communal ANFICT', 'Site Temporaire Urgence ESU']
      },
      {
        id: 'nbSallesDurVsPaillotes',
        label: 'Nombre de Salles Paillotes / Précaires à Résorber',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Comptage exact alimentant le programme national Zéro Paillote et le calcul des besoins DIES / ANFICT.',
        regleValidation: 'Entier >= 0',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INFRASTRUCTURES', 'CAMOS_PRIMATURE']
      },
      {
        id: 'conformiteNorme63m2Pmr',
        label: 'Conformité Norme Nationale 63m² & Accessibilité PMR',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Vérifie le respect du gabarit standard nigérien 9m × 7m (63m²), rampe PMR et ventilation naturelle.',
        regleValidation: 'Statut technique requis',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INFRASTRUCTURES', 'EDUCATION_SPECIALISEE'],
        options: ['CONFORME_63M2_PMR', 'EN_COURS_MISE_A_NORMES', 'NON_CONFORME_PAILLOTE']
      },
      {
        id: 'statutWashEtLatrinesFilles',
        label: 'Accès Eau Potable (WASH) & Latrines Séparées Filles/Garçons',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Indicateur critique de rétention scolaire des filles et de salubrité contrôlé avec le Ministère de la Santé.',
        regleValidation: 'Statut WASH requis',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['SANTE_SCOLAIRE', 'ENVIRONNEMENT_CLIMAT'],
        options: ['FORAGE_ET_LATRINES_SEPAREES', 'LATRINES_SANS_POINT_EAU', 'DEFICIT_TOTAL_WASH']
      },
      {
        id: 'sourceEnergieSolaireConnectivite',
        label: 'Électrification Solaire & Connectivité VSAT/4G',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Conditionne la disponibilité énergétique pour l\'e-learning, le secrétariat et la synchronisation SIGEA.',
        regleValidation: 'Option requise',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['GESTION_ENERGIE', 'SYNC_OFFLINE'],
        options: ['SOLAIRE_AUTONOME_4G', 'RESEAU_NIGELEC_FIBRE', 'SOLAIRE_SEUL_OFFLINE', 'AUCUNE_ENERGIE']
      },
      {
        id: 'referenceMarcheSigmapAnfict',
        label: 'Référence Marché SIGMAP / Subvention ANFICT',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Lie les travaux physiques aux passations de marchés SIGMAP et aux transferts communaux ANFICT.',
        regleValidation: 'Référence marché ou "NON_APPLICABLE"',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['FINANCES', 'CAMOS_PRIMATURE'],
        placeholder: 'Ex: DAO-DIES-2026-019'
      },
      {
        id: 'visaReceptionTechnique',
        label: 'PV de Réception Technique / Visite Terrain',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Référence du procès-verbal contradictoire signé par le contrôleur technique, le CGDES et la DREN.',
        regleValidation: 'Texte ou référence PV',
        requis: false,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DOCUMENTS_CATALOGUE', 'AUDIT']
      }
    ],
    sousFormulaireColonnes: [
      { id: 'codeOuvrage', label: 'Code Bloc / Ouvrage', type: 'text', description: 'Identifiant unique de bâtiment ou salle', requis: true, participeCleLigne: true },
      { id: 'typeOuvrage', label: 'Type (Dur 63m² / Paillote / WASH / Solaire)', type: 'text', description: 'Nature de l\'infrastructure', requis: true },
      { id: 'quantiteUnites', label: 'Nb Unités / Salles', type: 'number', description: 'Nombre physique mesuré', requis: true },
      { id: 'coutEstimeFcfa', label: 'Coût / État (FCFA)', type: 'number', description: 'Montant budgétaire ou d\'entretien', requis: true },
      { id: 'etatTechnique', label: 'État Technique', type: 'select', description: 'Bon / Réhabilitation / Sinistré', requis: true }
    ]
  },

  SCOLARITE_ELEVES_PDI_INCLUSION: {
    familyLabel: 'Scolarité Élèves, PDI/Réfugiés, Inclusion, Assiduité & Résilience',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Suivi Individuel Élève (INE/NIM), PDI & Référencement Interministériel',
    sousFormulaireMaitreDescription: 'Suivi nominatif sans doublon des élèves, notes, assiduité, kits ESU et fiches de transfert vers Action Sociale (MASPFPE) et Santé (MSP).',
    ficheSaisieTerrainTitre: 'Fiche Scolaire & Résilience Élève / Cohorte (Zéro Doublon INE)',
    organes: ['DGE (Niveau 4)', 'ICEP / IESG (Niveau 13-14)', 'DIR-ETAB (Niveau 16-18)', 'Cellule Crise ESU'],
    acteurs: ['Directeur d\'École', 'Enseignant Titulaire', 'Parents / APE / AME', 'Travailleur Social & ONG ESU'],
    ptf: ['UNICEF_NIGER', 'PAM_NIGER', 'ONG_SAVE_CONCERN_NRC_PLAN', 'GPE_PARTENARIAT_MONDIAL'],
    ministeres: ['MASPFPE', 'MSP_SANTE', 'MIN_INTERIEUR_ANFICT', 'PRIMATURE_CAMOS'],
    modulesLies: ['NOTATION_SUIVI_SCOLAIRE', 'AFFECTATION_ELEVES', 'ASSIDUITE_DECROCHAGE', 'SCOLARISATION_REFUGIES_PDI', 'EDUCATION_SPECIALISEE', 'CRISES_URGENCES', 'RESILIENCE_SCOLAIRE', 'VEILLE_INTELLIGENCE_SCOLAIRE'],
    champsMetier: [
      {
        id: 'idEleveNationalOuNim',
        label: 'Identifiant National Élève (INE / NINA) ou NIM Provisoire PDI',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Identifiant unique absolu empêchant toute double inscription d\'un même élève entre deux écoles ou régions.',
        regleValidation: 'Format NER-AAAA-NNNNNN ou NIM-PDI-AAAA-NNNN',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['MDM', 'EXAMENS', 'AFFECTATION_ELEVES'],
        placeholder: 'Ex: NER-2016-001844'
      },
      {
        id: 'filiationEtatCivilActe',
        label: 'Référence Acte de Naissance / Jugement Supplétif & Tuteur',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Document d\'état civil ou déclaration de tutelle légale (Art. 1.9) nécessaire pour l\'inscription aux examens officiels.',
        regleValidation: 'Nom du tuteur + référence acte ou statut "A_REGULARISER_CEP"',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['EXAMENS', 'E_SERVICES_SCOLAIRES'],
        placeholder: 'Ex: Acte N° 412/Say · Tuteur : Moussa Salifou'
      },
      {
        id: 'statutVulnerabilitePdi',
        label: 'Statut Social / Déplacé (Standard · PDI · Réfugié · ESH)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Déclenche automatiquement les mesures d\'inclusion, cantine d\'urgence, kits scolaires et passerelles de protection.',
        regleValidation: 'Statut officiel requis',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['SCOLARISATION_REFUGIES_PDI', 'EDUCATION_SPECIALISEE', 'RESILIENCE_SCOLAIRE'],
        options: ['ELEVE_RESIDENT_STANDARD', 'DEPLACE_INTERNE_PDI', 'ENFANT_REFUGIE', 'ENFANT_BESOIN_SPECIFIQUE_ESH', 'ORPHELIN_VULNERABLE']
      },
      {
        id: 'niveauCycleEtClasse',
        label: 'Cycle, Niveau & Section Pédagogique',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Rattache l\'élève à une division pédagogique valide (Préscolaire, CI-CM2, 6e-3e, 2nde-Tle) et vérifie la capacité de la salle.',
        regleValidation: 'Code classe valide dans REF_CLASSE',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['NOTATION_SUIVI_SCOLAIRE', 'ASSIDUITE_DECROCHAGE'],
        placeholder: 'Ex: Primaire · CM2 Section A'
      },
      {
        id: 'continuitePedagogiqueCrise',
        label: 'Dispositif de Continuité Pédagogique & Rattrapage',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Trace les modalités de poursuite d\'études en zone affectée (école normale, classe passerelle, radio scolaire, cours d\'appui).',
        regleValidation: 'Option requise',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['RESILIENCE_SCOLAIRE', 'E_LEARNING_ELEVES'],
        options: ['SCOLARITE_PRESENTIELLE_NORMALE', 'CLASSE_PASSERELLE_ACCELEREE', 'DISPOSITIF_ESU_TENTE_ECOLE_HOTE', 'ENSEIGNEMENT_RADIO_HORS_LIGNE']
      },
      {
        id: 'referencementSocialMaspfpe',
        label: 'Fiche Transfert Action Sociale (MASPFPE) — N° Référencement',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Lien interministériel vers les services sociaux (protection de l\'enfance, aide alimentaire, appui psychosocial).',
        regleValidation: 'Code transfert ou "NON_REQUIS"',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['RESILIENCE_SCOLAIRE', 'CRISES_URGENCES'],
        placeholder: 'Ex: TRF-SOC-2026-019 ou NON_REQUIS'
      },
      {
        id: 'referencementSanteMsp',
        label: 'Fiche Transfert Santé & Nutrition (MSP / CSI) — N° Dossier',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Lien vers le centre de santé intégré (dépistage malnutrition, handicap sensoriel, prise en charge médicale).',
        regleValidation: 'Code transfert ou "NON_REQUIS"',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['SANTE_SCOLAIRE', 'CANTINES_NUTRITION'],
        placeholder: 'Ex: TRF-MSP-2026-084 ou NON_REQUIS'
      },
      {
        id: 'consentementProtectionDonnees',
        label: 'Attestation Consentement Tuteur & Protection Données Mineurs',
        type: 'checkbox',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Garantit la conformité juridique de la collecte des données sensibles d\'élèves mineurs.',
        regleValidation: 'Validation explicite requise pour données PDI/Santé',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['AUDIT', 'MDM']
      }
    ],
    sousFormulaireColonnes: [
      { id: 'ineOuNim', label: 'INE / NIM Élève', type: 'text', description: 'Identifiant unique élève sans doublon', requis: true, participeCleLigne: true },
      { id: 'nomPrenom', label: 'Nom & Prénom', type: 'text', description: 'État civil complet', requis: true },
      { id: 'classeStatut', label: 'Classe & Statut (Standard/PDI)', type: 'text', description: 'Division et vulnérabilité', requis: true },
      { id: 'tauxPresencePct', label: 'Assiduité (%)', type: 'number', description: 'Taux de présence mesuré', requis: true },
      { id: 'orientationTransfert', label: 'Transfert Social/Santé', type: 'select', description: 'Orientation interministérielle', requis: true }
    ]
  },

  RH_STAFFING_SOLDE_CARRIERE: {
    familyLabel: 'Ressources Humaines, Staffing, Carrière, Mobilité & Biométrie',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Affectations, Positions Statutaires, Solde MFIN & Remplacements',
    sousFormulaireMaitreDescription: 'Liaison directe entre le matricule Fonction Publique, le poste UEI occupé, la charge horaire et la passerelle Solde.',
    ficheSaisieTerrainTitre: 'Fiche Individuelle Agent / Enseignant & Mouvement de Carrière (Zéro Doublon Matricule)',
    organes: ['DRH (Niveau 6)', 'DREN Service RH (Niveau 9)', 'DDEP / ICEP', 'DIR-ETAB (Niveau 16)'],
    acteurs: ['Enseignant / Agent', 'DRH Centrale', 'Directeur d\'Établissement', 'Syndicats & Commission Paritaire'],
    ptf: ['AUCUN_PTF_ETAT_LOLF', 'UNESCO_IIPE', 'BANQUE_MONDIALE'],
    ministeres: ['MFPTE_FOP', 'MFIN_TRESOR_DGCMP', 'PRIMATURE_CAMOS'],
    modulesLies: ['RH', 'STAFF_ETABLISSEMENT', 'RECRUTEMENT_ENSEIGNANTS', 'FORMATION_CONTINUE', 'VAE', 'CARRIERE_PROMOTION', 'VIVIER_TALENTS', 'GESTION_REMPLACEMENTS', 'CARTE_PROFESSIONNELLE_BIOMETRIQUE'],
    champsMetier: [
      {
        id: 'matriculeFonctionPublique',
        label: 'Matricule Fonction Publique / Contractuel Unique',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Clé primaire nationale garantissant qu\'aucun agent ni enseignant fictif ou en double position n\'est payé ou affecté.',
        regleValidation: 'Format ^([A-Z]{2,4}-[0-9]{4,6}|[0-9]{5,6}/[A-Z])$ unique',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['MDM', 'RH', 'CARTE_PROFESSIONNELLE_BIOMETRIQUE'],
        placeholder: 'Ex: ENS-99412 ou 12458/A'
      },
      {
        id: 'statutCorpsetGrade',
        label: 'Corps, Grade & Échelon Statutaire (MFPTE)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Aligne la fiche SIGEA avec le statut général de la Fonction Publique et les grilles indiciaires du MFIN.',
        regleValidation: 'Corps statutaire obligatoire',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CARRIERE_PROMOTION', 'INTEROPERABILITE_ETAT'],
        options: ['Instituteur Titulaire (B1/B2)', 'Instituteur Adjoint (C1)', 'Professeur CEG / Lycée (A1/A2)', 'Enseignant Contractuel État', 'Inspecteur / Conseiller Pédagogique', 'Personnel Administratif & Technique']
      },
      {
        id: 'codePosteBudgetaireSolde',
        label: 'Code Poste Budgétaire & Imputation Solde Trésor',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Vérifie que l\'affectation correspond à un poste budgétaire ouvert ou une autorisation de recrutement visée par le MFIN.',
        regleValidation: 'Code poste non vide',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['FINANCES', 'DAF'],
        placeholder: 'Ex: PB-MEN-NIA-0421'
      },
      {
        id: 'disciplineEtChargeHoraire',
        label: 'Spécialité / Discipline & Charge Horaire Hebdomadaire',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Contrôle l\'adéquation profil/poste (Règle 1.8 Staffing) et détecte les sous-utilisations ou surcharges horaires.',
        regleValidation: 'Discipline + heures/semaine renseignées',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['STAFF_ETABLISSEMENT', 'GESTION_REMPLACEMENTS'],
        placeholder: 'Ex: Mathématiques · 18h/semaine'
      },
      {
        id: 'positionAdministrativeActuelle',
        label: 'Position Administrative (Activité · Détachement · Stage · Congé)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Empêche d\'affecter un agent déjà en stage, disponibilité ou suspendu, et déclenche un besoin de suppléance automatique.',
        regleValidation: 'Position statutaire valide',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['GESTION_REMPLACEMENTS', 'VIVIER_TALENTS'],
        options: ['EN_ACTIVITE_TERRAIN', 'DETACHEMENT', 'FORMATION_STAGE_LONG', 'CONGE_MALADIE_MATERNITE', 'DISPONIBILITE', 'RETRAITE_PROGRAMMEE']
      },
      {
        id: 'certificatPresenceEffective',
        label: 'Référence Certificat de Prise de Service / Présence Effective',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Preuve administrative signée par le chef d\'établissement et l\'inspecteur conditionnant le maintien de la solde et des primes.',
        regleValidation: 'Référence + date prise de fonction',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DAF', 'AUDIT'],
        placeholder: 'Ex: CPS-2026-UEI0012-09'
      },
      {
        id: 'statutEnrolementBiometrique',
        label: 'Statut Enrôlement Biométrique & Carte Pro MEN',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Certifie l\'unicité physique de l\'agent et supprime les doublons d\'identité à l\'échelle nationale.',
        regleValidation: 'Statut biométrique vérifié',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CARTE_PROFESSIONNELLE_BIOMETRIQUE', 'MDM'],
        options: ['ENROLE_BIOMETRIE_CERTIFIEE', 'CONVOCATION_ENROLEMENT_EN_COURS', 'A_REGULARISER_DRH']
      },
      {
        id: 'notePedagogiqueOuVae',
        label: 'Dernière Note d\'Inspection (/20) ou Équivalence VAE',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Relie l\'évaluation pédagogique terrain aux critères d\'avancement d\'échelon, de promotion et de formation continue.',
        regleValidation: 'Compris entre 0 et 20',
        requis: false,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INSPECTION', 'FORMATION_CONTINUE', 'VAE']
      }
    ],
    sousFormulaireColonnes: [
      { id: 'matricule', label: 'Matricule Unique', type: 'text', description: 'Matricule Fonction Publique / Contractuel', requis: true, participeCleLigne: true },
      { id: 'nomAgent', label: 'Nom & Prénom', type: 'text', description: 'Identité civile complète', requis: true },
      { id: 'disciplineGrade', label: 'Grade & Discipline', type: 'text', description: 'Qualification statutaire', requis: true },
      { id: 'heuresSemaine', label: 'Charge (h/sem)', type: 'number', description: 'Volume horaire effectif', requis: true },
      { id: 'statutAffectation', label: 'Position / Visa', type: 'select', description: 'Actif / Remplacement / Mutation', requis: true }
    ]
  },

  FINANCES_DAF_LOGISTIQUE_CANTINES: {
    familyLabel: 'Finances LOLF, Transparence PTF, Logistique, Cantines & Transport',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Chaîne de Dépense, Articles Livrés, Lots Cantines & Traçabilité Magasin',
    sousFormulaireMaitreDescription: 'Détail comptable et logistique des engagements, liquidations, réceptions contradictoires et dotations par école UEI.',
    ficheSaisieTerrainTitre: 'Bordereau Intégré Engagement / Livraison / Récolement Magasinier (Zéro Double Mandat)',
    organes: ['DAF / DRFM (Niveau 5)', 'DREN Service Financier (Niveau 9)', 'DIR-ETAB & Économe', 'CGDES Trésorier'],
    acteurs: ['Ordonnateur Délégué', 'Magasinier Régional/Central', 'Contrôleur Financier MFIN', 'Fournisseur / Comité Cantine'],
    ptf: ['FCSE-PANIER-COMMUN', 'PAM_NIGER', 'BANQUE_MONDIALE', 'AFD_FRANCE'],
    ministeres: ['MFIN_TRESOR_DGCMP', 'PRIMATURE_CAMOS', 'MIN_INTERIEUR_ANFICT'],
    modulesLies: ['DAF', 'FINANCES', 'FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT', 'LOGISTIQUE', 'INVENTAIRE_MATERIEL', 'CANTINES_NUTRITION', 'TRANSPORT_SCOLAIRE', 'BOURSES_AIDES'],
    champsMetier: [
      {
        id: 'imputationBudgetaireLolf',
        label: 'Imputation Budgétaire LOLF / Programme-Action-Article',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Nomenclature comptable UEMOA/Niger reliant la dépense au budget voté de l\'État ou du panier commun FCSE.',
        regleValidation: 'Format programme/action/compte comptable valide',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['FINANCES', 'DAF'],
        placeholder: 'Ex: PROG-204 / ACT-03 / ART-6241'
      },
      {
        id: 'referencePieceComptableOuBl',
        label: 'N° Bon Engagement / Mandat / Bordereau de Livraison Unique',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Empêche le double paiement ou la double comptabilisation d\'une même livraison de matériel ou vivres.',
        regleValidation: 'Référence unique sans doublon dans le registre DAF',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['LOGISTIQUE', 'AUDIT'],
        placeholder: 'Ex: BE-DAF-2026-0489'
      },
      {
        id: 'montantEngageFcfa',
        label: 'Montant Engagé / Valorisation (FCFA)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Montant exact en FCFA consolidé vers le tableau de bord de transparence financière et la CAMOS.',
        regleValidation: 'Montant >= 0',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT', 'CAMOS_PRIMATURE']
      },
      {
        id: 'montantLiquidePayeFcfa',
        label: 'Montant Liquidé / Ordonnancé Trésor (FCFA)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Doit impérativement rester inférieur ou égal au montant engagé (contrôle comptable bloquant).',
        regleValidation: '0 <= liquidé <= engagé',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DAF', 'FINANCES']
      },
      {
        id: 'statutVisaControleurFinancier',
        label: 'Visa Contrôle Financier & Justification RSF',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Certifie l\'existence des pièces justificatives requises pour les Rapports de Suivi Financier (RSF) État-PTF.',
        regleValidation: 'Statut contrôle financier requis',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT', 'CAMOS_PRIMATURE'],
        options: ['VISE_CF_PIECES_COMPLETES', 'EN_ATTENTE_VISA_CF', 'PIECE_JUSTIFICATIVE_MANQUANTE', 'REJET_CONTROLE_FINANCIER']
      },
      {
        id: 'entrepotOrigineEtDestination',
        label: 'Entrepôt / Magasin Expéditeur -> Structure Destinataire',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Assure la traçabilité physique bout-en-bout (Magasin Central -> DREN -> DDEP -> École) et alimente la carte des flux D3.',
        regleValidation: 'Origine et destination distinctes',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['LOGISTIQUE', 'INVENTAIRE_MATERIEL'],
        placeholder: 'Ex: Magasin Central Niamey -> DREN Maradi -> EP Gabi 1'
      },
      {
        id: 'tauxConformiteReceptionPct',
        label: 'Taux de Conformité Physique à la Réception (%)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Compare la quantité reçue à la quantité commandée pour déclencher automatiquement les alertes de rupture ou litige.',
        regleValidation: 'Entre 0 et 100',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['LOGISTIQUE', 'CANTINES_NUTRITION']
      },
      {
        id: 'origineLocaleProduitsPct',
        label: 'Part Achats Locaux / Producteurs Nigériens (%)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Mesure la part d\'approvisionnement local (céréales cantines, menuiserie tables-bancs, manuels) conformément aux directives gouvernementales.',
        regleValidation: 'Entre 0 et 100',
        requis: false,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CANTINES_NUTRITION', 'CAMOS_PRIMATURE']
      }
    ],
    sousFormulaireColonnes: [
      { id: 'codeArticleOuLigne', label: 'Code Article / Ligne LOLF', type: 'text', description: 'Identifiant nomenclature unique', requis: true, participeCleLigne: true },
      { id: 'designation', label: 'Désignation Bien / Prestation', type: 'text', description: 'Libellé officiel complet', requis: true },
      { id: 'quantite', label: 'Quantité / Volume', type: 'number', description: 'Quantité livrée ou commandée', requis: true },
      { id: 'montantFcfa', label: 'Montant (FCFA)', type: 'number', description: 'Valeur totale TTC/HT', requis: true },
      { id: 'statutControle', label: 'Visa / Réception', type: 'select', description: 'Conforme / Réserve / Bloqué', requis: true }
    ]
  },

  PEDAGOGIE_QUALITE_LANGUES_NUM: {
    familyLabel: 'Pédagogie, Inspection, Assurance Qualité, Langues Nationales & Numérique',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Grille Pédagogique, Acquis PASEC/EGRA, Langues & Ressources',
    sousFormulaireMaitreDescription: 'Évaluation critériée par compétence, suivi CAPED, usage des langues nationales (Hausa, Zarma, Fulfulde, Kanuri, Tamajaq) et remédiation.',
    ficheSaisieTerrainTitre: 'Fiche d\'Inspection / Assurance Qualité & Plan de Remédiation Pédagogique',
    organes: ['DGE / DGPQ (Niveau 4)', 'DIP (Niveau 5)', 'IGEN / ICEP / IESG (Niveau 3-14)', 'Conseillers Pédagogiques'],
    acteurs: ['Inspecteur Pédagogique', 'Conseiller Pédagogique', 'Enseignant / Animateur CAPED', 'Directeur d\'École'],
    ptf: ['BANQUE_MONDIALE', 'UNESCO_IIPE', 'COOPERATION_SUISSE_LUXDEV', 'AFD_FRANCE'],
    ministeres: ['MESRI_T', 'MFPT_EFTP', 'PRIMATURE_CAMOS'],
    modulesLies: ['INSPECTION', 'DIP', 'ASSURANCE_QUALITE', 'LANGUES_NATIONALES', 'E_LEARNING_ELEVES', 'BIBLIOTHEQUE_NUMERIQUE', 'BIBLIOTHEQUE_MANUELS', 'EVALUATION_PSYCHOPEDAGOGIQUE'],
    champsMetier: [
      {
        id: 'disciplineEtNiveauCible',
        label: 'Discipline / Champ Pédagogique & Niveau Scolaire',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Identifie la matière officielle du référentiel REF_MATIERE et la classe concernée.',
        regleValidation: 'Discipline officielle non vide',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['ASSURANCE_QUALITE', 'BIBLIOTHEQUE_MANUELS'],
        placeholder: 'Ex: Lecture-Écriture Français / Hausa · CP1'
      },
      {
        id: 'langueEnseignementUtilisee',
        label: 'Langue d\'Enseignement / Langue Nationale (ELAN/NEC)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Suit le déploiement du bilinguisme officiel et des supports didactiques en langues nationales du Niger.',
        regleValidation: 'Langue officielle requise',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['LANGUES_NATIONALES', 'DIP'],
        options: ['Français uniquement', 'Bilingue Hausa / Français', 'Bilingue Zarma-Songhaï / Français', 'Bilingue Fulfulde / Français', 'Bilingue Kanuri / Français', 'Bilingue Tamajaq / Français', 'Autre langue nationale (Tubu / Gulmancema / Boudouma / Arabe)']
      },
      {
        id: 'noteQualiteOuAcquisSur20',
        label: 'Note Pédagogique (/20) ou Indice Maîtrise Compétences',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Barème strictement borné [0..20] déclenchant automatiquement un accompagnement CAPED si inférieur à 10/20.',
        regleValidation: 'Strictement compris entre 0 et 20',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INSPECTION', 'RH', 'FORMATION_CONTINUE']
      },
      {
        id: 'ratioManuelsEleveConstate',
        label: 'Ratio Manuels Disponibles / Élève dans la Classe',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Relie le constat pédagogique de terrain aux réquisitions logistiques de manuels scolaires.',
        regleValidation: 'Format ratio ou décimal >= 0',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['BIBLIOTHEQUE_MANUELS', 'LOGISTIQUE'],
        placeholder: 'Ex: 1 manuel pour 2 élèves (0.5)'
      },
      {
        id: 'planRemediationCaped',
        label: 'Code Plan de Remédiation CAPED / Formation Associée',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Connecte les constats d\'inspection aux cellules d\'animation pédagogique et modules de formation continue.',
        regleValidation: 'Code plan ou "AUCUNE_REMEDIATION_REQUISE"',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['FORMATION_CONTINUE', 'DIP'],
        placeholder: 'Ex: CAPED-MAR-2026-07'
      },
      {
        id: 'ressourcesNumeriquesHorsLigne',
        label: 'Ressources Numériques / Kit Serveur Offline Utilisé',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Suit l\'adoption des bibliothèques numériques et contenus e-learning synchronisés hors-ligne.',
        regleValidation: 'Statut numérique requis',
        requis: false,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['E_LEARNING_ELEVES', 'BIBLIOTHEQUE_NUMERIQUE'],
        options: ['SERVEUR_OFFLINE_ACTIF', 'TABLETTES_CLASSE_MOBILES', 'MANUELS_IMPRIMES_SEULS']
      }
    ],
    sousFormulaireColonnes: [
      { id: 'critereCode', label: 'Code Critère / Item', type: 'text', description: 'Référence grille officielle MEN', requis: true, participeCleLigne: true },
      { id: 'intituleCompetence', label: 'Compétence / Rubrique Évaluée', type: 'text', description: 'Objet de l\'évaluation didactique', requis: true },
      { id: 'scoreObtenu', label: 'Note / Score', type: 'number', description: 'Points attribués', requis: true },
      { id: 'baremeMax', label: 'Barème Max', type: 'number', description: 'Plafond réglementaire', requis: true },
      { id: 'remediation', label: 'Décision / CAPED', type: 'select', description: 'Acquis / À renforcer / Remédiation', requis: true }
    ]
  },

  EXAMENS_DIPLOMES_ACTES: {
    familyLabel: 'Examens, Banque Épreuves, Diplômes QR-Code, Actes Régaliens & Juridique',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Candidats / Jurys / Signataires & Empreintes Cryptographiques',
    sousFormulaireMaitreDescription: 'Contrôle d\'éligibilité INE, anonymat des copies, procès-verbaux de délibération et signature électronique souveraine.',
    ficheSaisieTerrainTitre: 'Bordereau Régalien Certifié (Examens / Diplôme / Arrêté Scellé WORM)',
    organes: ['CAB-MIN (Niveau 0)', 'SG-MEN (Niveau 2)', 'DECO (Niveau 5)', 'Direction Législation (DL)', 'DREN Centres Examens'],
    acteurs: ['Président de Jury', 'Directeur DECO', 'Secrétaire Général / Ministre', 'Candidats & Établissements'],
    ptf: ['AUCUN_PTF_ETAT_LOLF', 'UNESCO_IIPE'],
    ministeres: ['MESRI_T', 'MFPTE_FOP', 'PRIMATURE_CAMOS'],
    modulesLies: ['EXAMENS', 'BANQUE_EPREUVES', 'AUTHENTIFICATION_DIPLOMES', 'DIGITAL_CREDENTIALS', 'ACTES_REGALIENS', 'TEXTES_JURIDIQUES', 'E_SERVICES_SCOLAIRES'],
    champsMetier: [
      {
        id: 'sessionOuExerciceJuridique',
        label: 'Session d\'Examen / Exercice Législatif Officiel',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Identifie de manière univoque la session (ex: CEP-2027, BEPC-2027, BAC-2027) ou l\'exercice d\'émission de l\'acte.',
        regleValidation: 'Format SESSION-AAAA non vide',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['EXAMENS', 'TEXTES_JURIDIQUES'],
        placeholder: 'Ex: BEPC-SESSION-2027'
      },
      {
        id: 'referenceActeOuPvSigne',
        label: 'Numéro d\'Acte / PV de Jury / Diplôme Unique',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Clé régalienne unique interdisant toute duplication de diplôme ou d\'arrêté ministériel.',
        regleValidation: 'Unicité stricte dans REF_ACTE / AUTHENTIFICATION_DIPLOMES',
        requis: true,
        sensibilite: 'SECRET_DEFENSE_REGALIEN',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['ACTES_REGALIENS', 'AUTHENTIFICATION_DIPLOMES', 'DIGITAL_CREDENTIALS'],
        placeholder: 'Ex: DIP-BEPC-2026-04912'
      },
      {
        id: 'codeCentreExamenOuParapheur',
        label: 'Code Centre d\'Examen / Circuit Parapheur Électronique',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Relie le dossier au centre physique de composition (UEI) ou au circuit de signature du Parapheur Ministériel.',
        regleValidation: 'Code centre ou circuit valide',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['WORKFLOWS', 'ETABLISSEMENTS'],
        placeholder: 'Ex: CTR-NIA-LYC01'
      },
      {
        id: 'verificationIneEtEtatCivil',
        label: 'Contrôle Conformité INE & État Civil (Zéro Candidat Fictif)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Vérifie que chaque candidat possède un INE certifié ou une dérogation judiciaire régulière.',
        regleValidation: 'Statut conformité requis',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['MDM', 'SCOLARITE_ELEVES'],
        options: ['CONFORME_INE_ET_ACTE_NAISSANCE', 'DEROGATION_JUGEMENT_SUPPLETIF', 'BLOQUE_DOUBLON_OU_ABSENCE_ACTE']
      },
      {
        id: 'qrCodeEtSceauCryptographique',
        label: 'Statut Sceau Cryptographique & QR-Code Vérifiable',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Active la vérification publique instantanée contre la falsification des diplômes et attestations.',
        regleValidation: 'Statut sceau requis',
        requis: true,
        sensibilite: 'SECRET_DEFENSE_REGALIEN',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DIGITAL_CREDENTIALS', 'E_SERVICES_SCOLAIRES'],
        options: ['SCELLE_SHA256_QR_ACTIF', 'EN_ATTENTE_SIGNATURE_AUTORITE', 'REVOQUE_OU_ANNULE']
      },
      {
        id: 'passerelleOrientationMesritMfpt',
        label: 'Passerelle Post-Examen (MESRI/T · EFTP · Fonction Publique)',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Transmet automatiquement les lauréats certifiés vers l\'orientation universitaire, professionnelle ou les vérifications d\'employeurs.',
        regleValidation: 'Cible d\'orientation renseignée',
        requis: false,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['INTEROPERABILITE_ETAT', 'CAMOS_PRIMATURE'],
        placeholder: 'Ex: Orientation MESRI/T ou MFPTE'
      }
    ],
    sousFormulaireColonnes: [
      { id: 'numeroTableOuActe', label: 'N° Table / Réf. Article', type: 'text', description: 'Identifiant unique de ligne régalienne', requis: true, participeCleLigne: true },
      { id: 'identifiantIne', label: 'INE / Signataire', type: 'text', description: 'Titulaire certifié', requis: true, participeCleLigne: true },
      { id: 'moyenneOuDispositif', label: 'Moyenne / Mention / Dispositif', type: 'text', description: 'Résultat ou clause juridique', requis: true },
      { id: 'statutDecision', label: 'Décision Jury / Visa', type: 'select', description: 'Admis / Ajourné / Signé', requis: true }
    ]
  },

  PARTENARIATS_COMMUNAUTE_INTERMIN: {
    familyLabel: 'Partenariats PTF, Interopérabilité État, Communauté CGDES, Santé & Veille',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Engagements Partenaires, Protocoles Interministériels & Actions CGDES',
    sousFormulaireMaitreDescription: 'Suivi contradictoire des cofinancements, flux interministériels, incidents sécuritaires et résolutions communautaires.',
    ficheSaisieTerrainTitre: 'Fiche de Liaison Partenaire / Communauté / Passerelle Interministérielle',
    organes: ['DPPP (Niveau 5)', 'DREN & DDEP', 'CGDES / APE / AME (Niveau 19)', 'Cellule Veille & Crise'],
    acteurs: ['PTF & ONG Exécutantes', 'Parents d\'Élèves & CGDES', 'Maires & Gouvernorats', 'Points Focaux Interministériels'],
    ptf: ['FCSE-PANIER-COMMUN', 'UNICEF_NIGER', 'BANQUE_MONDIALE', 'PAM_NIGER', 'AFD_FRANCE', 'UNION_EUROPEENNE', 'ONG_SAVE_CONCERN_NRC_PLAN'],
    ministeres: ['PRIMATURE_CAMOS', 'MIN_INTERIEUR_ANFICT', 'MASPFPE', 'MSP_SANTE', 'MJCAS', 'MESRI_T', 'MFPT_EFTP', 'MFIN_TRESOR_DGCMP'],
    modulesLies: ['PROJETS_PARTENAIRES', 'INTEROPERABILITE', 'INTEROPERABILITE_ETAT', 'ORGANES_COMMUNAUTE', 'ESPACE_PARENTS', 'SANTE_SCOLAIRE', 'SECURITE_SCOLAIRE', 'VEILLE_INTELLIGENCE_SCOLAIRE'],
    champsMetier: [
      {
        id: 'typeFluxPartenaireOuIntermin',
        label: 'Nature du Flux (Convention PTF · PV CGDES · Passerelle État · Alerte)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Catégorise l\'échange pour le router vers le bon circuit de contrôle et de consolidation CAMOS.',
        regleValidation: 'Nature obligatoire',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['CAMOS_PRIMATURE', 'INTEROPERABILITE_ETAT'],
        options: ['CONVENTION_OU_RAPPORT_PTF', 'CONTRAT_OBJECTIFS_CGDES_APE', 'FLUX_API_OU_EPORTAIL_INTERMINISTERIEL', 'ALERTE_SECURITE_OU_VEILLE_TERRAIN', 'CAMPAGNE_SANTE_VACCINATION_WASH']
      },
      {
        id: 'referenceAccordOuAssemblee',
        label: 'Référence Convention / PV Assemblée Générale / Protocole API',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Identifiant unique du document contractuel ou procès-verbal villageois évitant la double saisie d\'un même partenariat.',
        regleValidation: 'Référence unique sans collision MDM',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['PROJETS_PARTENAIRES', 'DOCUMENTS_CATALOGUE'],
        placeholder: 'Ex: CONV-DPPP-UNICEF-2026-04'
      },
      {
        id: 'contributionFinanciereOuNatureFcfa',
        label: 'Contribution Mobilisée (PTF / Collectivité / Communauté en FCFA)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Valorisation financière consolidée dans la transparence multi-bailleurs et le cockpit CAMOS.',
        regleValidation: 'Nombre >= 0',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['FINANCIAL_TRANSPARENCY_PARTNER_OVERSIGHT', 'CAMOS_PRIMATURE']
      },
      {
        id: 'niveauCriticiteOuRisqueTerrain',
        label: 'Niveau de Criticité / Alerte Sécuritaire & Sanitaire',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Déclenche l\'escalade immédiate vers la DREN, le Gouvernorat, le Cabinet et la CAMOS en cas de crise.',
        regleValidation: 'Niveau requis',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['VEILLE_INTELLIGENCE_SCOLAIRE', 'SECURITE_SCOLAIRE', 'CRISES_URGENCES'],
        options: ['NOMINAL_SUIVI_COURANT', 'VIGILANCE_RENFORCEE', 'ALERTE_HAUTE_INTERVENTION_48H', 'CRISE_URGENCE_ABSOLUE']
      },
      {
        id: 'effectifFillesOuBeneficiairesDirects',
        label: 'Bénéficiaires Directs Touchés (Élèves / Filles / Communauté)',
        type: 'number',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Mesure l\'impact réel sur le terrain pour les rapports conjoints PTF et les revues sectorielles.',
        regleValidation: 'Entier >= 0',
        requis: true,
        sensibilite: 'PUBLIQUE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DASHBOARD', 'RAPPORTS']
      },
      {
        id: 'validationContradictoirePartenaire',
        label: 'Visa Contradictoire Partenaire / Autorité Locale / Point Focal',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Nom et qualité du représentant externe ou interministériel ayant contre-validé la fiche.',
        regleValidation: 'Nom et fonction renseignés',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['WORKFLOWS', 'AUDIT'],
        placeholder: 'Ex: M. Mahamadou Lawan (Président CGDES Dogo)'
      }
    ],
    sousFormulaireColonnes: [
      { id: 'codePartenaireOuAction', label: 'Code Engagement / Jalon', type: 'text', description: 'Identifiant unique de composante', requis: true, participeCleLigne: true },
      { id: 'acteurResponsable', label: 'Acteur / Ministère Responsable', type: 'text', description: 'Structure chargée de l\'exécution', requis: true },
      { id: 'livrableCible', label: 'Livrable / Résultat Attendu', type: 'text', description: 'Produit ou service mesurable', requis: true },
      { id: 'tauxExecutionPct', label: 'Avancement (%)', type: 'number', description: 'Pourcentage d\'exécution vérifié', requis: true },
      { id: 'statutValidation', label: 'Statut Contradictoire', type: 'select', description: 'Validé / À compléter / Bloqué', requis: true }
    ]
  },

  ADMIN_MDM_MESSAGERIE_OFFLINE: {
    familyLabel: 'MDM Anti-Doublon, Workflows, GED Word, Messagerie, Sync Offline & Sécurité',
    sousFormulaireMaitreTitre: 'Sous-Formulaire Règles d\'Intégrité, Chaîne de Visas, Paternité & Synchronisation',
    sousFormulaireMaitreDescription: 'Contrôle des clés d\'unicité MDM, mandats de délégation datés, files de réconciliation hors-ligne et journaux WORM.',
    ficheSaisieTerrainTitre: 'Fiche de Gouvernance Technique, Audit WORM & Réconciliation Zéro Doublon',
    organes: ['SG-MEN (Niveau 2)', 'DSI (Niveau 8)', 'Cellule Data Governance (Niveau 22)', 'Tous Acteurs Habilités'],
    acteurs: ['Data Steward MDM', 'Administrateur Sécurité DSI', 'Validateur Délégué', 'Comité National des Rapports'],
    ptf: ['AUCUN_PTF_ETAT_LOLF', 'UNION_EUROPEENNE', 'UNESCO_IIPE'],
    ministeres: ['PRIMATURE_CAMOS', 'INS_NIGER', 'MFIN_TRESOR_DGCMP'],
    modulesLies: ['MDM', 'WORKSPACE', 'WORKFLOWS', 'MESSAGERIE', 'NOTIFICATION_CENTRALE', 'AGENDA_EVENEMENTIEL', 'SYNC_OFFLINE', 'AUDIT', 'DOCUMENTS_CATALOGUE', 'TOOLBOX', 'ADMIN_PLATEFORME'],
    champsMetier: [
      {
        id: 'entiteMaitreMdmCible',
        label: 'Table Maîtresse MDM Cible (28 Entités Référentielles)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Identifie le référentiel souverain concerné (Élève, Agent, Établissement, Acte, Partenaire, Convention) pour le contrôle d\'unicité.',
        regleValidation: 'Code REF_* officiel requis',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: true,
        modulesCiblesPropagation: ['MDM', 'AUDIT'],
        options: ['REF_ELEVE', 'REF_AGENT', 'REF_ENSEIGNANT', 'REF_ETABLISSEMENT', 'REF_STRUCTURE', 'REF_ACTE', 'REF_DOCUMENT', 'REF_PARTENAIRE', 'REF_PROJET', 'REF_INFRASTRUCTURE', 'REF_EQUIPEMENT', 'REF_ORGANE']
      },
      {
        id: 'regleUniciteEtFusionMdm',
        label: 'Algorithme d\'Unicité Appliqué (Exact + Phonétique + Composite)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Garantit que toute tentative de saisie identique ou quasi-homonyme est bloquée ou envoyée en arbitrage MDM.',
        regleValidation: 'Mode strict bloquant activé',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['MDM'],
        options: ['BLOCAGE_STRICT_EXACT_ET_PHONETIQUE', 'ARBITRAGE_FUSION_CONTROLEE', 'VERIFICATION_CLE_COMPOSITE_MULTI_MODULES']
      },
      {
        id: 'delegationMandatReference',
        label: 'Référence Délégation d\'Équipe & Date Fin Obligatoire (Règle 1.5)',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Trace les pouvoirs délégués par le créateur d\'origine avec motif et date d\'expiration obligatoire (zéro délégation permanente).',
        regleValidation: 'Référence délégation datée ou "CREATEUR_DIRECT"',
        requis: true,
        sensibilite: 'CONFIDENTIEL',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['DELEGATIONS', 'WORKSPACE'],
        placeholder: 'Ex: CREATEUR_DIRECT ou DLG-2026-014 (Fin: 2026-12-31)'
      },
      {
        id: 'statutCycleVieNeufEtats',
        label: 'Statut Réglementaire dans le Cycle de Vie (9 États)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Verrouille toute modification directe après validation/publication et impose un rectificatif tracé.',
        regleValidation: 'État officiel du cycle de vie',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['WORKFLOWS', 'GOUVERNANCE'],
        options: ['BROUILLON', 'SOUMIS', 'EN_VALIDATION', 'VALIDE', 'PUBLIE', 'RECTIFIE_ADDENDUM', 'ARCHIVE_WORM', 'REJETE_MOTIVE']
      },
      {
        id: 'modeSynchronisationPwa',
        label: 'Mode Capture & Synchronisation (Temps Réel / IndexedDB Offline)',
        type: 'select',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Assure la persistance sans perte en zone blanche rurale et la déduplication automatique lors de la reconnexion.',
        regleValidation: 'Mode sync valide',
        requis: true,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['SYNC_OFFLINE'],
        options: ['TEMPS_REEL_CONNECTE', 'FILE_OFFLINE_INDEXEDDB_RECONCILIEE', 'EXPORT_IMPORT_CHIFFRE_ZONE_BLANCHE']
      },
      {
        id: 'destinatairesMessagerieLienRapport',
        label: 'Notification Messagerie Interne & Lien Révision Word/PDF',
        type: 'text',
        categorie: 'METIER_SPECIFIQUE',
        description: 'Transmet automatiquement un lien direct dans la boîte de messagerie des acteurs concernés pour avis, révision ou validation.',
        regleValidation: 'Au moins 1 destinataire ou rôle cible',
        requis: false,
        sensibilite: 'USAGE_INTERNE',
        participeCleUnicite: false,
        modulesCiblesPropagation: ['MESSAGERIE', 'NOTIFICATION_CENTRALE', 'RAPPORTS'],
        placeholder: 'Ex: Boîte SG + Comité National des Rapports'
      }
    ],
    sousFormulaireColonnes: [
      { id: 'cleControle', label: 'Code Règle / Clé MDM', type: 'text', description: 'Identifiant de contrôle ou file sync', requis: true, participeCleLigne: true },
      { id: 'objetControle', label: 'Entité / Dossier Vérifié', type: 'text', description: 'Enregistrement contrôlé', requis: true },
      { id: 'scoreQualitePct', label: 'Fiabilité (%)', type: 'number', description: 'Score calculé sur 100', requis: true },
      { id: 'doublonsDetectes', label: 'Doublons', type: 'number', description: 'Nombre de collisions bloquées (cible 0)', requis: true },
      { id: 'verdictWorm', label: 'Verdict Intégrité', type: 'select', description: 'Certifié / Arbitrage / Rejeté', requis: true }
    ]
  }
};

export function resolveModuleDomainFamily(moduleId: string): ModuleDomainFamilyId {
  const m = moduleId.toUpperCase();
  if (
    m.includes('CAMOS') ||
    m === 'DASHBOARD' ||
    m === 'TABLEAU_DE_BORD_NATIONAL' ||
    m === 'STRATEGIC_DECISION_SUPPORT' ||
    m === 'RAPPORTS' ||
    m === 'PLANIFICATION' ||
    m === 'ORGANIGRAMMES' ||
    m === 'GOUVERNANCE' ||
    m === 'PREDICTION_RISQUES'
  ) {
    return 'PILOTAGE_CAMOS_GOUV';
  }
  if (
    m.includes('ETABLISSEMENT') ||
    m.includes('CARTE_SCOLAIRE') ||
    m.includes('INFRASTRUCTURE') ||
    m.includes('TERRITOIRE') ||
    m.includes('ENVIRONNEMENT') ||
    m.includes('ENERGIE')
  ) {
    return 'ETABLISSEMENTS_INFRA_TERRITOIRE';
  }
  if (
    m.includes('ELEVE') ||
    m.includes('NOTATION') ||
    m.includes('ASSIDUITE') ||
    m.includes('REFUGIES') ||
    m.includes('PDI') ||
    m.includes('SPECIALISEE') ||
    m.includes('CRISE') ||
    m.includes('RESILIENCE') ||
    m.includes('VEILLE') ||
    m.includes('ESU')
  ) {
    return 'SCOLARITE_ELEVES_PDI_INCLUSION';
  }
  if (
    m === 'RH' ||
    m.includes('STAFF') ||
    m.includes('RECRUTEMENT') ||
    m.includes('FORMATION') ||
    m === 'VAE' ||
    m.includes('CARRIERE') ||
    m.includes('VIVIER') ||
    m.includes('REMPLACEMENT') ||
    m.includes('BIOMETRIQUE') ||
    m.includes('MOBILITE')
  ) {
    return 'RH_STAFFING_SOLDE_CARRIERE';
  }
  if (
    m === 'DAF' ||
    m.includes('FINANCE') ||
    m.includes('FINANCIAL') ||
    m.includes('LOGISTIQUE') ||
    m.includes('INVENTAIRE') ||
    m.includes('CANTINE') ||
    m.includes('TRANSPORT') ||
    m.includes('BOURSE')
  ) {
    return 'FINANCES_DAF_LOGISTIQUE_CANTINES';
  }
  if (
    m.includes('INSPECTION') ||
    m === 'DIP' ||
    m.includes('ASSURANCE_QUALITE') ||
    m.includes('LANGUE') ||
    m.includes('E_LEARNING') ||
    m.includes('BIBLIOTHEQUE') ||
    m.includes('PSYCHOPEDAGOGIQUE')
  ) {
    return 'PEDAGOGIE_QUALITE_LANGUES_NUM';
  }
  if (
    m.includes('EXAMEN') ||
    m.includes('EPREUVE') ||
    m.includes('DIPLOME') ||
    m.includes('CREDENTIALS') ||
    m.includes('ACTE') ||
    m.includes('JURIDIQUE') ||
    m.includes('E_SERVICE')
  ) {
    return 'EXAMENS_DIPLOMES_ACTES';
  }
  if (
    m.includes('PARTENAIRE') ||
    m.includes('PROJET') ||
    m.includes('INTEROPERABILITE') ||
    m.includes('ORGANES') ||
    m.includes('PARENT') ||
    m.includes('SANTE') ||
    m.includes('SECURITE')
  ) {
    return 'PARTENARIATS_COMMUNAUTE_INTERMIN';
  }
  return 'ADMIN_MDM_MESSAGERIE_OFFLINE';
}

export function getEnrichedFormBundleForModule(moduleId: string): EnrichedModuleFormsBundle {
  const familyId = resolveModuleDomainFamily(moduleId);
  const pack = FAMILY_PACKS[familyId];
  const nombreChampsSocleCanonique = SOCLE_CANONIQUE_16_CHAMPS.length;
  const nombreChampsMetierAjoutes = pack.champsMetier.length;

  return {
    moduleId,
    familyId,
    familyLabel: pack.familyLabel,
    nombreChampsSocleCanonique,
    nombreChampsMetierAjoutes,
    nombreTotalChampsEnrichis: nombreChampsSocleCanonique + nombreChampsMetierAjoutes,
    champsSocle: SOCLE_CANONIQUE_16_CHAMPS,
    champsMetier: pack.champsMetier,
    sousFormulaireMaitreTitre: pack.sousFormulaireMaitreTitre,
    sousFormulaireMaitreDescription: pack.sousFormulaireMaitreDescription,
    sousFormulaireColonnes: pack.sousFormulaireColonnes,
    ficheSaisieTerrainTitre: pack.ficheSaisieTerrainTitre,
    organesOrganigrammeImpliques: pack.organes,
    acteursInternesExternesLies: pack.acteurs,
    partenairesPtfLies: pack.ptf,
    ministeresInterministerielsLies: pack.ministeres,
    modulesEtSousModulesInterconnectes: pack.modulesLies,
    cleUniciteCompositeFormule: `${moduleId} + codeOrganeOrganigramme + codeStructureUei + ${
      pack.champsMetier.find(c => c.participeCleUnicite)?.id || 'referenceMetier'
    }`,
    garantieFiabiliteRegles: [
      'Blocage strict de soumission si indice de fiabilité < 75% (cible de certification >= 95%)',
      'Contrôle temps réel DeduplicationEngine (collision exacte = 100% + similarité phonétique >= 85%)',
      'Règle 1.7 : Base légale républicaine vérifiée dans LegalRuleEngine avant persistance',
      'Règle 1.4 & 1.5 : Seul le créateur d\'origine ou son délégataire actif peut modifier un dossier validé',
      'Scellement WORM SHA-256 immédiat et propagation synchrone vers MDM, CAMOS et modules récepteurs'
    ]
  };
}

export function getGlobalInterconnectionFieldsStats() {
  const families = Object.keys(FAMILY_PACKS) as ModuleDomainFamilyId[];
  const minFields = Math.min(...families.map(f => SOCLE_CANONIQUE_16_CHAMPS.length + FAMILY_PACKS[f].champsMetier.length));
  const maxFields = Math.max(...families.map(f => SOCLE_CANONIQUE_16_CHAMPS.length + FAMILY_PACKS[f].champsMetier.length));

  return {
    champsSocleUniversel: SOCLE_CANONIQUE_16_CHAMPS.length,
    famillesMetierCouvertes: families.length,
    champsParModuleMin: minFields,
    champsParModuleMax: maxFields,
    organesOrganigrammeCouverts: ORGANES_MEN_REFERENTIEL.length,
    partenairesPtfCouverts: PTF_PARTENAIRES_REFERENTIEL.length,
    ministeresInterministerielsCouverts: MINISTERES_INTERMINISTERIELS_REFERENTIEL.length,
    typesActeursExternesCouverts: ACTEURS_EXTERNES_TYPES.length
  };
}
