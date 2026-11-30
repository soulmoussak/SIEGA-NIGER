// Référentiel National & International d'Assurance Qualité et Normes Pédagogiques (SIGEA-MEN)
// Conforme à la Loi N° 98-12, à l'Arrêté 0117/MEN (Titres I à X), aux Objectifs de Développement Durable (ODD 4),
// aux référentiels PASEC / CONFEMEN et aux normes "Écoles Amies des Enfants" de l'UNICEF.

export type NiveauCertification = 'A_PLUS' | 'A' | 'B' | 'C' | 'D';
export type StatutAudit = 'CONFORME' | 'CONFORME_AVEC_RESERVE' | 'MISE_EN_DEMEURE' | 'NON_CONFORME_CRITIQUE';

export interface CritereAuditItem {
  id: string;
  code: string; // Ex: 'PED-01', 'INF-02'
  domaine: 'PEDAGOGIE' | 'CORPS_ENSEIGNANT' | 'INFRASTRUCTURE_HYGIENE' | 'GOUVERNANCE_COGES' | 'PROTECTION_INCLUSION';
  libelle: string;
  normeLegale: string; // Référence légale (Loi 98-12, ODD 4, Décret 2021)
  standard: 'NATIONAL_MEN' | 'INTERNATIONAL_UNESCO' | 'PASEC_CONFEMEN' | 'UNICEF_WASH';
  ponderationPoints: number; // Ex: 4 ou 5
  scoreMax: number;
  noteAttribuee: number;
  statut: 'CONFORME' | 'PARTIEL' | 'NON_CONFORME';
  preuveExigee: string;
  constatInspecteur: string;
  recommandation: string;
}

export interface FicheAuditEtablissement {
  id: string;
  etablissementId: string;
  codeUEI: string;
  nomEtablissement: string;
  typeEtablissement: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'COMPLEXE_FRANCO_ARABE' | 'TECHNIQUE_FPT';
  region: string;
  commune: string;
  dateDernierAudit: string;
  inspecteurNom: string;
  inspecteurTitre: string; // Inspecteur Chef ICEP, IESG, IPR
  numeroMission: string;
  
  // Scores consolidés par domaine (sur 100)
  scoresParDomaine: {
    pedagogie: { note: number; max: 30; label: 'Pilotage Pédagogique & Réussite' };
    corpsEnseignant: { note: number; max: 20; label: 'Qualifications & Encadrement RH' };
    infrastructuresHygiene: { note: number; max: 20; label: 'Infrastructures, Hygiène WASH & Salubrité' };
    gouvernanceCoges: { note: number; max: 15; label: 'Gouvernance, Finances & COGES' };
    protectionInclusion: { note: number; max: 15; label: 'Inclusion Genre, EDI & Protection' };
  };
  scoreTotalSur100: number;
  niveauCertification: NiveauCertification;
  statutGlobal: StatutAudit;
  
  // Conformité aux standards internationaux
  conformiteInternationale: {
    unescoOdd4Pct: number; // % atteinte ODD 4 (Qualité & Parité)
    pasecLectureCalculPct: number; // % seuil de compétence PASEC
    unicefWashConforme: boolean; // Eau potable & latrines séparées
    protectionEnfantsValidee: boolean;
  };

  // Liste des critères d'audit détaillés
  criteres: CritereAuditItem[];
  
  // Non-conformités critiques et plans de redressement
  nonConformitesCritiques: Array<{
    critereCode: string;
    description: string;
    gravite: 'CRITIQUE' | 'MAJEURE' | 'MINEURE';
    actionCorrectiveExigee: string;
    delaiJours: number;
    echeanceDate: string;
    responsableNom: string;
    etatAction: 'EN_ATTENTE' | 'EN_COURS' | 'CLOTUREE';
  }>;

  visaInspecteurGeneral: boolean;
  parapheDirecteurEtablissement: boolean;
  hashWormCertification: string;
}

export const GRILLE_CRITERES_TYPES: CritereAuditItem[] = [
  // 1. Pédagogie (30 pts)
  {
    id: 'crit-ped-1',
    code: 'PED-01',
    domaine: 'PEDAGOGIE',
    libelle: 'Conformité du Ratio Élèves par Classe à la Norme Républicaine (<= 40)',
    normeLegale: 'Loi 98-12 Art. 12 & Arrêté 0117 Titre II',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 8,
    scoreMax: 8,
    noteAttribuee: 7,
    statut: 'CONFORME',
    preuveExigee: 'Registre matricule officiel et listes d\'émargement',
    constatInspecteur: 'Effectif moyen de 38 élèves par classe. Aucun dédoublement sauvage constaté.',
    recommandation: 'Maintenir le plafond strict lors des réinscriptions de rentrée.'
  },
  {
    id: 'crit-ped-2',
    code: 'PED-02',
    domaine: 'PEDAGOGIE',
    libelle: 'Disponibilité des Manuels Scolaires 1 Livre / 1 Élève',
    normeLegale: 'Standard INDAP / MEN 2024 & ODD 4.1',
    standard: 'INTERNATIONAL_UNESCO',
    ponderationPoints: 8,
    scoreMax: 8,
    noteAttribuee: 8,
    statut: 'CONFORME',
    preuveExigee: 'Registre d\'inventaire de la bibliothèque et fiches d\'attribution par élève',
    constatInspecteur: 'Dotation complète en manuels de lecture et mathématiques. Tous les élèves ont leur manuel.',
    recommandation: 'Poursuivre le suivi de restitution en fin d\'année scolaire.'
  },
  {
    id: 'crit-ped-3',
    code: 'PED-03',
    domaine: 'PEDAGOGIE',
    libelle: 'Tenue des Cahiers de Préparation & Progression du Programme National',
    normeLegale: 'Arrêté 0117 Titre III & Directives Inspection Générale',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 7,
    scoreMax: 7,
    noteAttribuee: 6,
    statut: 'CONFORME',
    preuveExigee: 'Fiches journalières visées par le Directeur et progression hebdomadaire',
    constatInspecteur: 'Cahiers vérifiés chaque vendredi. Progression conforme à 92% du calendrier national.',
    recommandation: 'Renforcer la remédiation pour les élèves en difficulté d\'apprentissage.'
  },
  {
    id: 'crit-ped-4',
    code: 'PED-04',
    domaine: 'PEDAGOGIE',
    libelle: 'Seuils Fondamentaux PASEC/CONFEMEN en Lecture et Numératie',
    normeLegale: 'Référentiel PASEC 2024 / CONFEMEN',
    standard: 'PASEC_CONFEMEN',
    ponderationPoints: 7,
    scoreMax: 7,
    noteAttribuee: 6,
    statut: 'CONFORME',
    preuveExigee: 'Évaluations formatives semestrielles et tests diagnostiques',
    constatInspecteur: '74% des élèves atteignent le niveau de compétence requis en fin de cycle.',
    recommandation: 'Mettre en place des ateliers de lecture expressive animés par le COGES.'
  },

  // 2. Corps Enseignant (20 pts)
  {
    id: 'crit-rh-1',
    code: 'RH-01',
    domaine: 'CORPS_ENSEIGNANT',
    libelle: 'Diplômes Académiques & Pédagogiques Homologués (CEAP / CAPED / CAPES)',
    normeLegale: 'Statut Général de la Fonction Publique & Décret Statut Enseignant',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 7,
    scoreMax: 7,
    noteAttribuee: 7,
    statut: 'CONFORME',
    preuveExigee: 'Dossiers administratifs certifiés conformes avec copies légalisées',
    constatInspecteur: '100% des maîtres titulaires possèdent un diplôme professionnel reconnu.',
    recommandation: 'Prévoir le plan d\'encadrement pour la titularisation des contractuels.'
  },
  {
    id: 'crit-rh-2',
    code: 'RH-02',
    domaine: 'CORPS_ENSEIGNANT',
    libelle: 'Assiduité, Ponctualité & Volume Horaire Réglementaire Respecté',
    normeLegale: 'Arrêté 0117 Titre I & Barème Officiel de Notation',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 7,
    scoreMax: 7,
    noteAttribuee: 6,
    statut: 'CONFORME',
    preuveExigee: 'Cahier de présence officiel et fiches d\'heures effectives',
    constatInspecteur: 'Taux de présence effectif de 97.4%. Heures de cours intégralement dispensées.',
    recommandation: 'Assurer le remplacement sans délai en cas de congé maternité ou maladie.'
  },
  {
    id: 'crit-rh-3',
    code: 'RH-03',
    domaine: 'CORPS_ENSEIGNANT',
    libelle: 'Participation Active aux Animations Pédagogiques (CAPED / Cellules)',
    normeLegale: 'Directives DREN & Cellules Sectorielles d\'Animation',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 6,
    scoreMax: 6,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Procès-verbaux des journées pédagogiques sectorielles',
    constatInspecteur: 'Participation régulière des enseignants aux travaux de groupe de la zone.',
    recommandation: 'Partager les innovations didactiques sur la plateforme SIGEA.'
  },

  // 3. Infrastructures & Hygiène (20 pts)
  {
    id: 'crit-inf-1',
    code: 'INF-01',
    domaine: 'INFRASTRUCTURE_HYGIENE',
    libelle: 'Bâtiments en Dur Normalisé & Zéro Paillote Dangereuse',
    normeLegale: 'Normes DIES 2022 & Programme National Zéro Paillote',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 8,
    scoreMax: 8,
    noteAttribuee: 8,
    statut: 'CONFORME',
    preuveExigee: 'PV de réception technique DIES et fiches d\'audit bâtiment',
    constatInspecteur: 'Toutes les salles de classe sont en dur avec toiture étanche et dalle béton.',
    recommandation: 'Entretenir les peintures extérieures et la clôture périmétrique.'
  },
  {
    id: 'crit-inf-2',
    code: 'INF-02',
    domaine: 'INFRASTRUCTURE_HYGIENE',
    libelle: 'Dispositif Eau, Assainissement & Hygiène Séparée Filles / Garçons (WASH)',
    normeLegale: 'Standard UNICEF WASH in Schools & ODD 6',
    standard: 'UNICEF_WASH',
    ponderationPoints: 7,
    scoreMax: 7,
    noteAttribuee: 6,
    statut: 'CONFORME',
    preuveExigee: 'Point d\'eau potable fonctionnel et blocs de latrines genrés avec verrous',
    constatInspecteur: 'Point d\'eau fonctionnel. 4 cabines de latrines propres avec savon et eau.',
    recommandation: 'Sensibiliser le comité d\'hygiène des élèves à la gestion quotidienne de l\'eau.'
  },
  {
    id: 'crit-inf-3',
    code: 'INF-03',
    domaine: 'INFRASTRUCTURE_HYGIENE',
    libelle: 'Éclairage Solaire & Sécurité Périmétrique de l\'Établissement',
    normeLegale: 'Directives Sécurité des Écoles 2024 / MEN',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Installation photovoltaïque opérationnelle et clôture avec portail surveillé',
    constatInspecteur: 'Système solaire 2.5 kW alimentant les salles, la direction et les lampadaires.',
    recommandation: 'Nettoyer périodiquement les panneaux solaires contre la poussière sahelienne.'
  },

  // 4. Gouvernance & COGES (15 pts)
  {
    id: 'crit-gov-1',
    code: 'GOV-01',
    domaine: 'GOUVERNANCE_COGES',
    libelle: 'Homologation Officielle & Renouvellement Démocratique du Bureau COGES',
    normeLegale: 'Arrêté d\'Homologation des COGES / CGDES & Titre VII Loi 98-12',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Arrêté préfectoral d\'homologation et PV d\'Assemblée Générale',
    constatInspecteur: 'Bureau régulièrement élu avec représentation paritaire femmes (AME) et notables.',
    recommandation: 'Préparer l\'AG de fin d\'exercice pour la reddition publique des comptes.'
  },
  {
    id: 'crit-gov-2',
    code: 'GOV-02',
    domaine: 'GOUVERNANCE_COGES',
    libelle: 'Tenue Comptable Rigoureuse & Compte Trésor National Actif',
    normeLegale: 'Règlement Financier des Établissements Scolaires (Prog 021)',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Grand livre de caisse, relevés Trésor et reçus à souche numérotés',
    constatInspecteur: 'Comptabilité exemplaire. Chaque dépense est justifiée par un bon de commande visé.',
    recommandation: 'Conserver les pièces justificatives pendant la durée réglementaire de 10 ans.'
  },
  {
    id: 'crit-gov-3',
    code: 'GOV-03',
    domaine: 'GOUVERNANCE_COGES',
    libelle: 'Plan d\'Action Opérationnel (PAO) & Réalisations Communautaires',
    normeLegale: 'Guide de Gestion Participative COGES / Partenariat Communautaire',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 4,
    statut: 'CONFORME',
    preuveExigee: 'Document PAO annuel chiffré et état d\'avancement des projets',
    constatInspecteur: 'Réfection des tables-bancs et clôture financées à 100% sur fonds communautaires.',
    recommandation: 'Accroître l\'investissement sur le reboisement et la cour de récréation.'
  },

  // 5. Protection & Inclusion (15 pts)
  {
    id: 'crit-pro-1',
    code: 'PRO-01',
    domaine: 'PROTECTION_INCLUSION',
    libelle: 'Inclusion des Enfants Déplacés Internes (EDI) & Réfugiés sans Frais',
    normeLegale: 'Protocole Humanitaire MEN / Crises Sécuritaires & ODD 4.5',
    standard: 'INTERNATIONAL_UNESCO',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Registres d\'inscription spéciale EDI et attestations de gratuité',
    constatInspecteur: 'Tous les élèves déplacés sont accueillis, scolarisés et exemptés de toute charge.',
    recommandation: 'Poursuivre le soutien psycho-social avec le relais du centre de santé.'
  },
  {
    id: 'crit-pro-2',
    code: 'PRO-02',
    domaine: 'PROTECTION_INCLUSION',
    libelle: 'Maintien Scolaire des Filles & Lutte Contre les Abandons / Mariages Précoces',
    normeLegale: 'Stratégie Nationale de Scolarisation de la Fille (DPSP/AME)',
    standard: 'INTERNATIONAL_UNESCO',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Statistiques de parité, cellule AME active et kits de maintien',
    constatInspecteur: 'Taux de parité de 49.2%. Cellule d\'alerte précoce opérationnelle.',
    recommandation: 'Organiser des causeries éducatives régulières avec les mères éducatrices.'
  },
  {
    id: 'crit-pro-3',
    code: 'PRO-03',
    domaine: 'PROTECTION_INCLUSION',
    libelle: 'Santé Scolaire, Pharmacie d\'Urgence & Vaccination Complète PEV',
    normeLegale: 'Protocole Conjoint Ministère Santé / MEN Niger',
    standard: 'NATIONAL_MEN',
    ponderationPoints: 5,
    scoreMax: 5,
    noteAttribuee: 5,
    statut: 'CONFORME',
    preuveExigee: 'Fiches médicales individuelles, trousse d\'urgence complète et registre PEV',
    constatInspecteur: 'Pharmacie dotée de tous les médicaments d\'urgence. Visite médicale annuelle réalisée.',
    recommandation: 'Vérifier la date de péremption des désinfectants chaque trimestre.'
  }
];

export const FICHES_AUDIT_INITIALES: FicheAuditEtablissement[] = [
  {
    id: 'AUDIT-2026-CHATEAU1',
    etablissementId: 'STR-ETAB-EP-CHATEAU1',
    codeUEI: 'UEI-NIA-EP-0012',
    nomEtablissement: 'École Primaire Château 1',
    typeEtablissement: 'PRIMAIRE',
    region: 'Niamey',
    commune: 'Arrondissement Communal 1',
    dateDernierAudit: '2026-09-18',
    inspecteurNom: 'Mme Aïchatou Boubacar',
    inspecteurTitre: 'Inspectrice Chef de Circonscription (ICEP Niamey 1)',
    numeroMission: 'ORD-MISS-2026-0418/DREN-NIA',
    scoresParDomaine: {
      pedagogie: { note: 27, max: 30, label: 'Pilotage Pédagogique & Réussite' },
      corpsEnseignant: { note: 18, max: 20, label: 'Qualifications & Encadrement RH' },
      infrastructuresHygiene: { note: 19, max: 20, label: 'Infrastructures, Hygiène WASH & Salubrité' },
      gouvernanceCoges: { note: 14, max: 15, label: 'Gouvernance, Finances & COGES' },
      protectionInclusion: { note: 15, max: 15, label: 'Inclusion Genre, EDI & Protection' }
    },
    scoreTotalSur100: 93,
    niveauCertification: 'A_PLUS',
    statutGlobal: 'CONFORME',
    conformiteInternationale: {
      unescoOdd4Pct: 94.5,
      pasecLectureCalculPct: 88.2,
      unicefWashConforme: true,
      protectionEnfantsValidee: true
    },
    criteres: GRILLE_CRITERES_TYPES,
    nonConformitesCritiques: [],
    visaInspecteurGeneral: true,
    parapheDirecteurEtablissement: true,
    hashWormCertification: '4c891f7a049d21e8b3401fa9e672b8d0c64112eaf739281a9bc34891f7a049e2'
  },
  {
    id: 'AUDIT-2026-CEG25',
    etablissementId: 'STR-ETAB-CEG-25NIA',
    codeUEI: 'UEI-NIA-CEG-0025',
    nomEtablissement: 'CEG 25 Niamey (Collège d\'Enseignement Général)',
    typeEtablissement: 'COLLEGE',
    region: 'Niamey',
    commune: 'Arrondissement Communal 4',
    dateDernierAudit: '2026-09-24',
    inspecteurNom: 'M. Ibrahim Mamane',
    inspecteurTitre: 'Inspecteur Pédagogique Régional (IPR DREN Niamey)',
    numeroMission: 'ORD-MISS-2026-0512/DREN-NIA',
    scoresParDomaine: {
      pedagogie: { note: 24, max: 30, label: 'Pilotage Pédagogique & Réussite' },
      corpsEnseignant: { note: 17, max: 20, label: 'Qualifications & Encadrement RH' },
      infrastructuresHygiene: { note: 16, max: 20, label: 'Infrastructures, Hygiène WASH & Salubrité' },
      gouvernanceCoges: { note: 13, max: 15, label: 'Gouvernance, Finances & COGES' },
      protectionInclusion: { note: 14, max: 15, label: 'Inclusion Genre, EDI & Protection' }
    },
    scoreTotalSur100: 84,
    niveauCertification: 'A',
    statutGlobal: 'CONFORME',
    conformiteInternationale: {
      unescoOdd4Pct: 86.0,
      pasecLectureCalculPct: 79.5,
      unicefWashConforme: true,
      protectionEnfantsValidee: true
    },
    criteres: GRILLE_CRITERES_TYPES.map(c => ({
      ...c,
      noteAttribuee: c.domaine === 'INFRASTRUCTURE_HYGIENE' ? Math.max(c.scoreMax - 2, 1) : c.noteAttribuee
    })),
    nonConformitesCritiques: [
      {
        critereCode: 'INF-02',
        description: 'Capacité insuffisante des latrines suite à la hausse des effectifs en classe de 6ème.',
        gravite: 'MAJEURE',
        actionCorrectiveExigee: 'Construction de 2 cabines supplémentaires avec appui COGES / DIES.',
        delaiJours: 45,
        echeanceDate: '2026-11-15',
        responsableNom: 'Le Principal & Le Président COGES',
        etatAction: 'EN_COURS'
      }
    ],
    visaInspecteurGeneral: true,
    parapheDirecteurEtablissement: true,
    hashWormCertification: '8f129a01c34891e8b3401fa9e672b8d0c739112eaf739281a9bc34891f7a049e'
  },
  {
    id: 'AUDIT-2026-LYCEE-SARRAOUNIA',
    etablissementId: 'STR-ETAB-LYCEE-SARRAOUNIA',
    codeUEI: 'UEI-DOS-LYC-0003',
    nomEtablissement: 'Lycée Sarraounia Mangou Dosso',
    typeEtablissement: 'LYCEE',
    region: 'Dosso',
    commune: 'Commune Urbaine de Dosso',
    dateDernierAudit: '2026-09-12',
    inspecteurNom: 'Dr. Ousmane Mahamadou',
    inspecteurTitre: 'Inspecteur Général de l\'Éducation (IGE / Cabinet)',
    numeroMission: 'ORD-MISS-2026-0390/IGE-MEN',
    scoresParDomaine: {
      pedagogie: { note: 25, max: 30, label: 'Pilotage Pédagogique & Réussite' },
      corpsEnseignant: { note: 16, max: 20, label: 'Qualifications & Encadrement RH' },
      infrastructuresHygiene: { note: 17, max: 20, label: 'Infrastructures, Hygiène WASH & Salubrité' },
      gouvernanceCoges: { note: 12, max: 15, label: 'Gouvernance, Finances & COGES' },
      protectionInclusion: { note: 13, max: 15, label: 'Inclusion Genre, EDI & Protection' }
    },
    scoreTotalSur100: 83,
    niveauCertification: 'A',
    statutGlobal: 'CONFORME',
    conformiteInternationale: {
      unescoOdd4Pct: 84.0,
      pasecLectureCalculPct: 81.0,
      unicefWashConforme: true,
      protectionEnfantsValidee: true
    },
    criteres: GRILLE_CRITERES_TYPES,
    nonConformitesCritiques: [],
    visaInspecteurGeneral: true,
    parapheDirecteurEtablissement: true,
    hashWormCertification: '3b91a7c049d21e8b3401fa9e672b8d0c64112eaf739281a9bc34891f7a049d23'
  },
  {
    id: 'AUDIT-2026-CFA-MARADI',
    etablissementId: 'STR-ETAB-CFA-MARADI',
    codeUEI: 'UEI-MAR-CFA-0002',
    nomEtablissement: 'Complexe Franco-Arabe Al-Hikma de Maradi',
    typeEtablissement: 'COMPLEXE_FRANCO_ARABE',
    region: 'Maradi',
    commune: 'Maradi Ville 2',
    dateDernierAudit: '2026-09-20',
    inspecteurNom: 'M. Moustapha Seyni',
    inspecteurTitre: 'Inspecteur d\'Enseignement Franco-Arabe (IEFA Maradi)',
    numeroMission: 'ORD-MISS-2026-0488/DREN-MAR',
    scoresParDomaine: {
      pedagogie: { note: 22, max: 30, label: 'Pilotage Pédagogique & Réussite' },
      corpsEnseignant: { note: 15, max: 20, label: 'Qualifications & Encadrement RH' },
      infrastructuresHygiene: { note: 14, max: 20, label: 'Infrastructures, Hygiène WASH & Salubrité' },
      gouvernanceCoges: { note: 11, max: 15, label: 'Gouvernance, Finances & COGES' },
      protectionInclusion: { note: 13, max: 15, label: 'Inclusion Genre, EDI & Protection' }
    },
    scoreTotalSur100: 75,
    niveauCertification: 'B',
    statutGlobal: 'CONFORME_AVEC_RESERVE',
    conformiteInternationale: {
      unescoOdd4Pct: 76.2,
      pasecLectureCalculPct: 71.4,
      unicefWashConforme: false,
      protectionEnfantsValidee: true
    },
    criteres: GRILLE_CRITERES_TYPES.map(c => ({
      ...c,
      noteAttribuee: c.domaine === 'INFRASTRUCTURE_HYGIENE' ? Math.max(c.scoreMax - 3, 1) : c.noteAttribuee
    })),
    nonConformitesCritiques: [
      {
        critereCode: 'INF-02',
        description: 'Point d\'eau principal taré pendant la saison chaude (mars-mai).',
        gravite: 'CRITIQUE',
        actionCorrectiveExigee: 'Raccordement au réseau SEEN ou forage solaire d\'urgence.',
        delaiJours: 60,
        echeanceDate: '2026-11-30',
        responsableNom: 'Le Directeur & Comité Hydraulique Villageoise',
        etatAction: 'EN_COURS'
      },
      {
        critereCode: 'PED-02',
        description: 'Déficit en manuels d\'arabe bilingues niveau 4ème et 3ème.',
        gravite: 'MAJEURE',
        actionCorrectiveExigee: 'Dotation spéciale par la Direction des Programmes Franco-Arabes.',
        delaiJours: 30,
        echeanceDate: '2026-10-25',
        responsableNom: 'L\'Inspecteur Spécialiste & DREN Maradi',
        etatAction: 'EN_ATTENTE'
      }
    ],
    visaInspecteurGeneral: true,
    parapheDirecteurEtablissement: true,
    hashWormCertification: '1f7a049e24c891f7a049d21e8b3401fa9e672b8d0c64112eaf739281a9bc34891'
  },
  {
    id: 'AUDIT-2026-LT-ZINDER',
    etablissementId: 'STR-ETAB-LT-ZINDER',
    codeUEI: 'UEI-ZIN-LT-0001',
    nomEtablissement: 'Lycée Technique et Professionnel Dan Baskoré de Zinder',
    typeEtablissement: 'TECHNIQUE_FPT',
    region: 'Zinder',
    commune: 'Commune Urbaine Zinder 1',
    dateDernierAudit: '2026-09-08',
    inspecteurNom: 'Ing. Salissou Garba',
    inspecteurTitre: 'Inspecteur Spécialisé FPT (Direction Enseignement Technique)',
    numeroMission: 'ORD-MISS-2026-0375/DGETP',
    scoresParDomaine: {
      pedagogie: { note: 28, max: 30, label: 'Pilotage Pédagogique & Réussite' },
      corpsEnseignant: { note: 19, max: 20, label: 'Qualifications & Encadrement RH' },
      infrastructuresHygiene: { note: 18, max: 20, label: 'Infrastructures, Hygiène WASH & Salubrité' },
      gouvernanceCoges: { note: 14, max: 15, label: 'Gouvernance, Finances & COGES' },
      protectionInclusion: { note: 14, max: 15, label: 'Inclusion Genre, EDI & Protection' }
    },
    scoreTotalSur100: 93,
    niveauCertification: 'A_PLUS',
    statutGlobal: 'CONFORME',
    conformiteInternationale: {
      unescoOdd4Pct: 92.5,
      pasecLectureCalculPct: 89.0,
      unicefWashConforme: true,
      protectionEnfantsValidee: true
    },
    criteres: GRILLE_CRITERES_TYPES,
    nonConformitesCritiques: [],
    visaInspecteurGeneral: true,
    parapheDirecteurEtablissement: true,
    hashWormCertification: '9d21e8b3401fa9e672b8d0c64112eaf739281a9bc34891f7a049e24c891f7a04'
  }
];
