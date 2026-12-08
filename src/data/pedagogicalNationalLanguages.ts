/**
 * Référentiel Terminologique Pédagogique et Langues Nationales de la République du Niger
 * Conforme aux directives de la DGEP, DINF, DEPB (Direction de l'Enseignement et de la Promotion des Langues Nationales)
 * et du Cahier des Clauses Techniques Particulières (CCT V5.0 - Titre VI & XII).
 */

export interface PedagogicalTerm {
  id: string;
  category: 'PEDAGOGIE' | 'MATHEMATIQUES' | 'SCIENCES' | 'GESTION_SCOLAIRE' | 'EVALUATION' | 'CIVISME';
  french: string;
  hausa: string;
  zarma: string;
  fulfulde: string;
  tamajaq: string;
  pedagogicalDefinition: string;
  classroomUsage: string;
}

export interface NationalEducationStandard {
  code: string;
  label: string;
  targetRatio: number;
  unit: string;
  criticalThreshold: number;
  benchmarkDescription: string;
  legalReference: string;
}

export const PEDAGOGICAL_TERMS_REF: PedagogicalTerm[] = [
  {
    id: 'PED-01',
    category: 'PEDAGOGIE',
    french: 'Apprentissage bilingue / Langue nationale',
    hausa: 'Karatun harshen uwa da na kasa',
    zarma: 'Cawandiyan nda laabu ciine',
    fulfulde: 'Janngirde ɗemngal ngenndi e yumma',
    tamajaq: 'Aselmed s tatrart d tameslayt n tamurt',
    pedagogicalDefinition: 'Enseignement fondamental basé sur la langue maternelle de l\'enfant dès le CI/CP avant transition vers le français.',
    classroomUsage: '« Ga cawandiyan nda ciine » / « Da karatu da harshen hausa domin fahimta »'
  },
  {
    id: 'PED-02',
    category: 'MATHEMATIQUES',
    french: 'Numération & Calcul mental',
    hausa: 'Lissafin kai da kididdiga',
    zarma: 'Bongu hisaabu nda kabiyan',
    fulfulde: 'Limngal hoore e hisaabu',
    tamajaq: 'Asiḍen n eghef d tiḍent',
    pedagogicalDefinition: 'Maîtrise opératoire des nombres et résolution rapide d\'équations arithmétiques adaptées au contexte sahélien.',
    classroomUsage: 'Exercices de calcul rapide au tableau noir et à l\'ardoise individuelle.'
  },
  {
    id: 'PED-03',
    category: 'EVALUATION',
    french: 'Remédiation pédagogique & Soutien',
    hausa: 'Bita, gyara da karfafa fahimta',
    zarma: 'Koyandi hanseeri nda gaabandi',
    fulfulde: 'Wonnitugol e wallitugol janngude',
    tamajaq: 'Aseɣti d usilegh n inelmaden',
    pedagogicalDefinition: 'Dispositif didactique ciblé pour combler les lacunes décelées lors des évaluations formatives.',
    classroomUsage: 'Séances de remédiation post-contrôle pour les élèves sous le seuil de compétence minimale.'
  },
  {
    id: 'PED-04',
    category: 'SCIENCES',
    french: 'Éveil scientifique & Environnement',
    hausa: 'Hangen kimiyya da sanin muhalli',
    zarma: 'Goy diiti bayray nda laabu gondo',
    fulfulde: 'Gandal tagu e fannuuji nguurndam',
    tamajaq: 'Tamussni n ugama d teylewt',
    pedagogicalDefinition: 'Étude des écosystèmes locaux nigériens, lutte contre la désertification et observation de la nature.',
    classroomUsage: 'Observation pratique du cycle de l\'eau, des sols sablonneux et des plantations de neem/acacia.'
  },
  {
    id: 'PED-05',
    category: 'GESTION_SCOLAIRE',
    french: 'Comité de Gestion Décentralisée (CGDES)',
    hausa: 'Kwamitin Kula da Makarantar Al\'umma (CGDES)',
    zarma: 'Kondi kaŋ ga Cawandoo Gunguni (CGDES)',
    fulfulde: 'Kawtal toppitiingal janngirde (CGDES)',
    tamajaq: 'Asqamu n tedbelt n tinmel (CGDES)',
    pedagogicalDefinition: 'Structure participative communautaire regroupant directeurs, parents d\'élèves, maires et notabilités locales.',
    classroomUsage: 'Validation des dépenses de cantine, réfection des toitures et assiduité des filles.'
  },
  {
    id: 'PED-06',
    category: 'CIVISME',
    french: 'Éducation Civique, Patriotisme & Paix',
    hausa: 'Ilimin Kasa, Kishin Kasa da Zaman Lafiya',
    zarma: 'Laabu Cawan, Bine-Kareyanta nda Baani',
    fulfulde: 'Needi ngenndi, giggol leydi e jam',
    tamajaq: 'Aselmed n tamentert d alhir',
    pedagogicalDefinition: 'Formation du jeune citoyen nigérien au respect des symboles républicains, de l\'hymne national et de la concorde.',
    classroomUsage: 'Montée des couleurs nationale chaque lundi matin et cours d\'instruction civique.'
  },
  {
    id: 'PED-07',
    category: 'EVALUATION',
    french: 'Contrôle continu & Relevé de notes',
    hausa: 'Gwajin yau da kullum da takardar maki',
    zarma: 'Zaaman kabiyan tira nda nootey',
    fulfulde: 'Keeɓal fannu e ɗereeji nate',
    tamajaq: 'Aktazal n tikkelt d ifalan',
    pedagogicalDefinition: 'Notation périodique officielle garantissant l\'équité des évaluations sommatives et trimestrielles.',
    classroomUsage: 'Établissement des bulletins de fin de trimestre visés par le conseil des maîtres.'
  },
  {
    id: 'PED-08',
    category: 'GESTION_SCOLAIRE',
    french: 'Cantine Scolaire & Rations Énergétiques',
    hausa: 'Dakin cin abincin makaranta da abinci mai gina jiki',
    zarma: 'Cawandoo ŋaayan fuu nda alhaali ŋaari',
    fulfulde: 'Nyamirde janngirde e nyaamdu cellal',
    tamajaq: 'Ahan n wučči n tinmel d tefuk',
    pedagogicalDefinition: 'Fourniture quotidienne d\'un repas chaud aux apprenants des zones rurales vulnérables pour lutter contre la déscolarisation.',
    classroomUsage: 'Distribution de bouillie enrichie le matin et plat chaud à midi selon le stock du magasin.'
  }
];

export const EDUCATION_STANDARDS_MEN: NationalEducationStandard[] = [
  {
    code: 'RATIO_ELEVES_MAITRE',
    label: 'Ratio Élèves / Maître (Primaire)',
    targetRatio: 45,
    unit: 'élèves / enseignant',
    criticalThreshold: 60,
    benchmarkDescription: 'Norme maximale nationale pour garantir un encadrement pédagogique individualisé et qualitatif.',
    legalReference: 'Loi d\'Orientation du Système Éducatif Nigérien N° 98-12, Art. 14'
  },
  {
    code: 'RATIO_MANUELS',
    label: 'Ratio Manuels Essentiels / Élève',
    targetRatio: 1.0,
    unit: 'manuel / élève',
    criticalThreshold: 0.5,
    benchmarkDescription: 'Au moins 1 manuel de lecture et 1 de calcul par apprenant dans toutes les classes fondamentales.',
    legalReference: 'Programme Décennal de Développement de l\'Éducation (PDDE II)'
  },
  {
    code: 'RATIO_LATRINES_FILLES',
    label: 'Norme Sanitaire Latrines Filles',
    targetRatio: 40,
    unit: 'filles / cabine dédiée',
    criticalThreshold: 75,
    benchmarkDescription: 'Indispensable pour le maintien et la rétention scolaire des jeunes filles, particulièrement en milieu rural.',
    legalReference: 'Normes Nationales d\'Infrastructures Scolaires MEN / Direction de la Construction'
  },
  {
    code: 'TAUX_SALLES_PAILLOTES',
    label: 'Élimination des Salles en Paillotes',
    targetRatio: 0,
    unit: '% de salles temporaires',
    criticalThreshold: 20,
    benchmarkDescription: 'Programme Zéro Classe en Paillote : substitution par des modules préfabriqués ou maçonnerie sécurisée.',
    legalReference: 'Directive Présidentielle relative à la sécurisation des infrastructures scolaires'
  },
  {
    code: 'ENCADREMENT_INSPECTION',
    label: 'Ratio Écoles / Conseiller Pédagogique',
    targetRatio: 25,
    unit: 'écoles / conseiller',
    criticalThreshold: 45,
    benchmarkDescription: 'Fréquence minimale de deux visites d\'accompagnement didactique par école et par an.',
    legalReference: 'Cahier des Charges de l\'Inspection Générale de l\'Éducation (IGE/MEN)'
  }
];

export interface ModuleProfessionalToolsSpec {
  moduleId: string;
  category: string;
  pedagogicalFocus: string;
  quickTools: {
    id: string;
    label: string;
    actionType: 'CALCULATOR' | 'DOCUMENT' | 'COMPLIANCE' | 'SIMULATOR' | 'EXPORT' | 'TERMINOLOGY';
    description: string;
    badge?: string;
  }[];
  regulatoryReferences: string[];
}

export const MODULE_TOOLS_CATALOG: Record<string, ModuleProfessionalToolsSpec> = {
  DASHBOARD: {
    moduleId: 'DASHBOARD',
    category: 'Pilotage & Stratégie',
    pedagogicalFocus: 'Suivi de la performance académique nationale et cartographie des disparités régionales (Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder).',
    quickTools: [
      {
        id: 'calc_ratios_men',
        label: 'Calculateur de Ratios & Normes CCT',
        actionType: 'CALCULATOR',
        description: 'Vérification instantanée de conformité des ratios élèves/classe, manuels et latrines par rapport aux seuils républicains.',
        badge: 'Norme CCT'
      },
      {
        id: 'lexique_national',
        label: 'Glossaire Pédagogique Bilingue',
        actionType: 'TERMINOLOGY',
        description: 'Transposition terminologique didactique officielle (Français, Hausa, Zarma, Fulfulde, Tamajaq).',
        badge: '5 Langues'
      },
      {
        id: 'export_tableau_bord',
        label: 'Générateur de Bulletin Synthétique MEN',
        actionType: 'EXPORT',
        description: 'Édition d\'un bordereau de synthèse nationale prêt pour le Conseil de Cabinet et la Présidence.',
        badge: 'Officiel'
      }
    ],
    regulatoryReferences: ['Loi 98-12 d\'Orientation', 'PNDS 2026-2030', 'CCT SIGEA Titre XII']
  },
  ETABLISSEMENTS: {
    moduleId: 'ETABLISSEMENTS',
    category: 'Scolarité & Carte Scolaire',
    pedagogicalFocus: 'Gestion du cycle de vie des écoles, collèges, lycées et centres de formation professionnelle du Niger.',
    quickTools: [
      {
        id: 'sim_paillotes',
        label: 'Diagnostic Zéro Paillote & Salles en Dur',
        actionType: 'SIMULATOR',
        description: 'Évaluation des besoins de construction pour remplacer les structures temporaires à risque incendie.',
        badge: 'Sécurité'
      },
      {
        id: 'fiche_etab_securisee',
        label: 'Fiche Signalétique Homologuée (QR Code)',
        actionType: 'DOCUMENT',
        description: 'Génération de la fiche républicaine d\'identification de l\'établissement avec coordonnées GPS et code INE.',
        badge: 'Sceau MEN'
      },
      {
        id: 'audit_sanitaire',
        label: 'Calculateur Eau, Latrines & Hygiène (WASH)',
        actionType: 'CALCULATOR',
        description: 'Contrôle des points d\'eau potable (forages/bornes) et séparation des blocs sanitaires filles/garçons.',
        badge: 'WASH'
      }
    ],
    regulatoryReferences: ['Décret Portant Création et Homologation des Établissements', 'Normes WASH Scolaires']
  },
  STAFF_ETABLISSEMENT: {
    moduleId: 'STAFF_ETABLISSEMENT',
    category: 'Ressources Humaines & Enseignants',
    pedagogicalFocus: 'Administration du corps enseignant, conseillers pédagogiques, directeurs et surveillants généraux.',
    quickTools: [
      {
        id: 'sim_bareme_mutation',
        label: 'Simulateur de Barème d\'Affectation & Mutations',
        actionType: 'SIMULATOR',
        description: 'Calcul des points selon l\'ancienneté, zone enclavée (Diffa, Tillabéri Nord, Bilma) et situation matrimoniale.',
        badge: 'Équité'
      },
      {
        id: 'acte_prise_service',
        label: 'Procès-Verbal de Prise de Service Numérisé',
        actionType: 'DOCUMENT',
        description: 'Génération instantanée de l\'attestation officielle signée avec horodatage cryptographique.',
        badge: 'Zéro Papier'
      },
      {
        id: 'calc_indemnites_zone',
        label: 'Calculateur d\'Indemnités de Sujétion et d\'Éloignement',
        actionType: 'CALCULATOR',
        description: 'Application des grilles indiciaires et primes de risque selon les arrêtés conjoints MEN/Finances.',
        badge: 'Finances'
      }
    ],
    regulatoryReferences: ['Statut Général de la Fonction Publique Nigérienne', 'Statut Particulier du Personnel de l\'Éducation']
  },
  BANQUE_EPREUVES: {
    moduleId: 'BANQUE_EPREUVES',
    category: 'Évaluations & Examens',
    pedagogicalFocus: 'Élaboration, sécurisation et harmonisation des sujets d\'examens nationaux (CFEPD, BEPC, BAC, BEP).',
    quickTools: [
      {
        id: 'grille_harmonisation',
        label: 'Grille d\'Harmonisation des Barèmes Nationaux',
        actionType: 'CALCULATOR',
        description: 'Vérification de la pondération des coefficients, niveaux taxonomiques de Bloom et temps alloué.',
        badge: 'Pédagogie'
      },
      {
        id: 'bordereau_anonymat',
        label: 'Générateur de Clés d\'Anonymat Cryptographiques',
        actionType: 'DOCUMENT',
        description: 'Création des souches inviolables avec QR codes asymétriques pour les centres de correction.',
        badge: 'Confidentialité'
      },
      {
        id: 'glossaire_matieres',
        label: 'Lexique Didactique des Épreuves Bilingues',
        actionType: 'TERMINOLOGY',
        description: 'Traduction certifiée des consignes d\'examen dans les langues nationales homologuées.',
        badge: 'Langues Nationales'
      }
    ],
    regulatoryReferences: ['Règlement Général des Examens et Concours du Niger', 'Arrêté d\'Organisation du Baccalauréat']
  },
  INSPECTION: {
    moduleId: 'INSPECTION',
    category: 'Inspection & Contrôle Pédagogique',
    pedagogicalFocus: 'Accompagnement professionnel continu des maîtres, visites de classe et titularisation (CAPED, CEAP).',
    quickTools: [
      {
        id: 'fiche_visite_classe',
        label: 'Fiche Normalisée d\'Inspection Pédagogique',
        actionType: 'DOCUMENT',
        description: 'Grille multicritères (préparation pédagogique, gestion du tableau, participation inclusive, langues d\'appui).',
        badge: 'IGE/MEN'
      },
      {
        id: 'suivi_remediation',
        label: 'Protocole de Remédiation Immédiate',
        actionType: 'SIMULATOR',
        description: 'Plan d\'actions correctives personnalisé remis au maître à l\'issue de l\'entretien d\'inspection.',
        badge: 'Didactique'
      },
      {
        id: 'conformite_horaire',
        label: 'Contrôleur de Volume Horaire Réglementaire',
        actionType: 'COMPLIANCE',
        description: 'Vérification du respect des 900 heures annuelles d\'enseignement effectif.',
        badge: 'Réglementaire'
      }
    ],
    regulatoryReferences: ['Directives IGE 2026', 'Guide Méthodologique de l\'Inspecteur Pédagogique']
  },
  CANTINES_NUTRITION: {
    moduleId: 'CANTINES_NUTRITION',
    category: 'Vie Scolaire & Santé',
    pedagogicalFocus: 'Alimentation scolaire, maintien des effectifs et stimulation cognitive par une nutrition saine.',
    quickTools: [
      {
        id: 'calc_rations_alimentaires',
        label: 'Calculateur de Rations Journalières (Grammes/Élève)',
        actionType: 'CALCULATOR',
        description: 'Dosage équilibré selon les standards PAM/MEN : mil/sorgho, niébé, huile végétale et sel iodé.',
        badge: 'Nutrition'
      },
      {
        id: 'bon_livraison_vivres',
        label: 'Bon de Prise en Charge et Magasinage Sécurisé',
        actionType: 'DOCUMENT',
        description: 'Traçabilité des livraisons de vivres avec validation conjointe Directeur / Représentant APE-CGDES.',
        badge: 'Traçabilité'
      },
      {
        id: 'alerte_rupture_stock',
        label: 'Détecteur Prédictif de Rupture de Stock',
        actionType: 'SIMULATOR',
        description: 'Estimation de l\'autonomie en jours restants par rapport au nombre d\'élèves inscrits.',
        badge: 'Anticipation'
      }
    ],
    regulatoryReferences: ['Politique Nationale d\'Alimentation Scolaire du Niger', 'Accords Conjoints PAM-MEN']
  },
  ACTES_REGALIENS: {
    moduleId: 'ACTES_REGALIENS',
    category: 'Souveraineté & Légalité',
    pedagogicalFocus: 'Signature et diffusion des arrêtés, décisions, circulaires et notes de service du Ministère.',
    quickTools: [
      {
        id: 'generateur_arrete_officiel',
        label: 'Modèle Normalisé d\'Arrêté Ministériel (Sceau d\'État)',
        actionType: 'DOCUMENT',
        description: 'Mise en page républicaine conforme avec visa constitutionnel et dispositif légal.',
        badge: 'Sceau d\'État'
      },
      {
        id: 'verif_visa_juridique',
        label: 'Vérificateur Automatisé de Visas Juridiques',
        actionType: 'COMPLIANCE',
        description: 'Validation de conformité par rapport aux 28 lois et ordonnances en vigueur.',
        badge: 'Sécurité Juridique'
      },
      {
        id: 'cachet_sec_qr',
        label: 'Générateur de Filigrane Sécurisé & Hash SHA-256',
        actionType: 'EXPORT',
        description: 'Application de la signature cryptographique SIGEA MEN empêchant toute falsification.',
        badge: 'Inviolable'
      }
    ],
    regulatoryReferences: ['Constitution de la République du Niger', 'Loi d\'Orientation Éducative 98-12']
  },
  GOUVERNANCE_TERRITORIALE_VILLAGES: {
    moduleId: 'GOUVERNANCE_TERRITORIALE_VILLAGES',
    category: 'Territoire, Communes & Écoles de Villages',
    pedagogicalFocus: 'Couverture de bout en bout du Cabinet aux 266 Communes, Secteurs et Écoles de Villages/Campements.',
    quickTools: [
      { id: 'fiche_terr_30', label: 'Fiche Territoriale Village (F-TERR-30)', actionType: 'DOCUMENT', description: 'Enrôlement complet à 30 champs d\'une école rurale, hameau ou campement nomade.', badge: '30 Champs' },
      { id: 'calc_zone_blanche', label: 'Protocole Relais SMS Zone Blanche', actionType: 'COMPLIANCE', description: 'Encodage synthétique des effectifs et urgences en l\'absence de réseau 4G.', badge: 'Offline' }
    ],
    regulatoryReferences: ['Loi 2002-014 Transfert Communal', 'Arrêté Création CGDES']
  },
  SCOLARISATION_REFUGIES_PDI: {
    moduleId: 'SCOLARISATION_REFUGIES_PDI',
    category: 'ESU · Continuité Réfugiés & PDI',
    pedagogicalFocus: 'Intégration sans exclusion du Préscolaire à la Terminale & Classes Passerelles AENF.',
    quickTools: [
      { id: 'test_positionnement_pdi', label: 'Grille de Test de Positionnement & Équivalences', actionType: 'SIMULATOR', description: 'Correspondance immédiate des niveaux Mali/Burkina/Nigeria/Tchad vers le système nigérien.', badge: 'ESU' },
      { id: 'derogation_nim_prov', label: 'Générateur NIM Provisoire & Dérogation Examen', actionType: 'DOCUMENT', description: 'Inscription immédiate aux cours et examens CFEPD/BEPC/BAC sans acte de naissance.', badge: 'DEXCO' }
    ],
    regulatoryReferences: ['Déclaration Écoles Sûres Niger', 'Directives DGAENF / DEXCO Urgence']
  },
  REFERENCEMENT_INTERMINISTERIEL: {
    moduleId: 'REFERENCEMENT_INTERMINISTERIEL',
    category: 'Passerelles & Référencement État',
    pedagogicalFocus: 'Orientation officielle vers Action Sociale, Santé MSP, MESRIT, MEFTP, Intérieur, Dév. Comm. & Jeunesse.',
    quickTools: [
      { id: 'matrice_prerogatives_7', label: 'Matrice Légale des 7 Ministères Partenaires', actionType: 'COMPLIANCE', description: 'Vérification instantanée de la compétence juridique avant transfert de dossier.', badge: 'Prérogatives' },
      { id: 'bordereau_ref_pdf', label: 'Fiche Structurée Transfert Action Sociale & Santé', actionType: 'EXPORT', description: 'Redirection officielle des élèves vulnérables vers MASPFPE et MSP.', badge: 'PDF Scellé' }
    ],
    regulatoryReferences: ['Décret Attributions Ministères Niger', 'Protocole Interministériel Protection Enfant']
  },
  URGENCES_HUMANITAIRES: {
    moduleId: 'URGENCES_HUMANITAIRES',
    category: 'Urgences Humanitaires & Zones Sinistrées',
    pedagogicalFocus: 'Suivi temps réel des écoles en conflit/sinistres, constats infrastructures, enseignants déplacés & kits ESU.',
    quickTools: [
      { id: 'grille_infra_sinistree', label: 'Grille d\'Évaluation Dégâts Infrastructures & ETA', actionType: 'DOCUMENT', description: 'Calcul rapide des tentes ETA 72m² et besoins WASH après conflit ou crue.', badge: 'F-HUM-INF' },
      { id: 'protocole_transfert_ss', label: 'Protocole Transfert Élève Vulnérable Social/Santé', actionType: 'COMPLIANCE', description: 'Critères d\'urgence 24h pour orientation CRENI/CRENAS et Protection Enfant.', badge: 'MASPFPE/MSP' }
    ],
    regulatoryReferences: ['Plan National de Contingence ESU', 'Standards INEE Éducation en Situations d\'Urgence']
  },
  VEILLE_INTELLIGENCE_SCOLAIRE: {
    moduleId: 'VEILLE_INTELLIGENCE_SCOLAIRE',
    category: 'Veille Sécuritaire & Intelligence Territoriale',
    pedagogicalFocus: 'Suivi temps réel des zones de conflits, élèves PDI, incidents DPPS et continuité pédagogique des écoles vulnérables.',
    quickTools: [
      { id: 'protocole_ecoles_sures', label: 'Protocole Écoles Sûres & Confinement Terrain', actionType: 'COMPLIANCE', description: 'Procédure d\'alerte rapide directeur → ICEP → DPPS/FDS et évacuation préventive ETA.', badge: 'DPPS' },
      { id: 'grille_resilience_commune', label: 'Grille de Résilience Scolaire par Commune', actionType: 'SIMULATOR', description: 'Calcul instantané du taux réfugiés, ratio personnel/élèves en crise et couverture radio/Kolibri.', badge: 'KPI ESU' }
    ],
    regulatoryReferences: ['Déclaration sur la Sécurité dans les Écoles (Niger)', 'Plan National de Contingence ESU']
  },
  GESTION_RESILIENCE_SCOLAIRE: {
    moduleId: 'GESTION_RESILIENCE_SCOLAIRE',
    category: 'Résilience Scolaire & Continuité Pédagogique',
    pedagogicalFocus: 'Centralisation des élèves PDI et réfugiés, workflow de suivi pédagogique adapté aux crises, transferts Action Sociale / Santé et indicateurs communaux.',
    quickTools: [
      { id: 'workflow_pedago_crise', label: 'Workflow Pédagogique Adapté Crise (5 Étapes)', actionType: 'COMPLIANCE', description: 'Positionnement sans acte, placement SSA-P / ETAPE / Kolibri, tutorat et dérogation DEXCO.', badge: '5 Étapes' },
      { id: 'fiche_transfert_social_sante', label: 'Fiche Transfert Action Sociale (MASPFPE) & Santé (MSP)', actionType: 'DOCUMENT', description: 'Émission de bordereaux de transfert certifiés pour prise en charge sociale ou sanitaire urgente.', badge: 'MASPFPE/MSP' }
    ],
    regulatoryReferences: ['Directive ESU Sans Exclusion Documentaire', 'Protocole Interministériel Protection Enfant & Santé']
  },
  CAMOS_PRIMATURE: {
    moduleId: 'CAMOS_PRIMATURE',
    category: 'Pilotage Primature PSEF / PTSEF & FCSE',
    pedagogicalFocus: 'Coordination interministérielle 6 ministères, suivi des 8 PTF FCSE, péréquation ANFICT 63m², CGDES et chaînes SIGMAP/ARCOP.',
    quickTools: [
      { id: 'camos_perequation_calc', label: 'Calculateur Péréquation ANFICT (45/28/17/10)', actionType: 'CALCULATOR', description: 'Évaluation immédiate de la dotation communale selon paillotes, population 7-12 ans, pauvreté et performance.', badge: 'ANFICT' },
      { id: 'camos_rsf_fcse_check', label: 'Contrôleur Conditionnalité FCSE & RSF BCEAO', actionType: 'COMPLIANCE', description: 'Vérification du seuil d\'absorption 75% et additionnalité budgétaire pour déblocage de tranche PTF.', badge: 'FCSE' }
    ],
    regulatoryReferences: ['Protocole FCSE du 5 Juillet 2017', 'Loi 98-12 & Normes Techniques DIES/ANFICT 63m²']
  }
};

const UNIVERSAL_OPERATIONS_TOOLS: ModuleProfessionalToolsSpec['quickTools'] = [
  {
    id: 'anticiper_taches_module',
    label: 'Console Anticipation & Activités Suivantes',
    actionType: 'SIMULATOR',
    description: 'Planifie et anticipe automatiquement les tâches en cours, suivantes (J+7) et trimestrielles du module.',
    badge: 'Anticipation'
  },
  {
    id: 'echanges_inter_directions_se',
    label: 'Flux Inter-Directions, Interministériel & Suivi-Évaluation',
    actionType: 'COMPLIANCE',
    description: 'Instruction des rapports inter-directions, opérations conjointes interministérielles et matrice S&E.',
    badge: 'S&E'
  },
  {
    id: 'indicateurs_stat_multiniveaux',
    label: 'Indicateurs Statistiques Étendus (5 Niveaux)',
    actionType: 'CALCULATOR',
    description: 'Exploration du Cabinet aux Écoles de Villages pour anticiper les collectes et besoins statistiques.',
    badge: '5 Niveaux'
  }
];

/**
 * Récupère les outils professionnels adaptés au module en cours, enrichis systématiquement
 * avec les outils universels d'anticipation des activités, échanges inter-directions/interministériels,
 * suivi-évaluation et indicateurs statistiques multi-niveaux.
 */
export const getToolsForModule = (moduleId: string): ModuleProfessionalToolsSpec => {
  const spec = MODULE_TOOLS_CATALOG[moduleId];
  if (spec) {
    const existingIds = new Set(spec.quickTools.map(t => t.id));
    const missingUniversal = UNIVERSAL_OPERATIONS_TOOLS.filter(t => !existingIds.has(t.id));
    return {
      ...spec,
      quickTools: [...spec.quickTools, ...missingUniversal]
    };
  }
  // Configuration par défaut avancée pour tous les autres modules
  return {
    moduleId,
    category: 'Outils Professionnels & Pédagogie Générale',
    pedagogicalFocus: 'Outils transversaux de gestion républicaine, conformité légale et bilinguisme didactique.',
    quickTools: [
      {
        id: 'calc_ratios_men_gen',
        label: 'Calculateur des Ratios & Normes Scolaires CCT',
        actionType: 'CALCULATOR',
        description: 'Calculateur automatique des seuils de conformité élèves/salles/latrines et paillotes.',
        badge: 'Norme MEN'
      },
      {
        id: 'lexique_national_gen',
        label: 'Glossaire Pédagogique des Langues Nationales',
        actionType: 'TERMINOLOGY',
        description: 'Référentiel didactique en 5 langues nationales (Hausa, Zarma, Fulfulde, Tamajaq).',
        badge: 'Didactique'
      },
      {
        id: 'verif_textes_loi',
        label: 'Vérificateur Textes Juridiques Républicains',
        actionType: 'COMPLIANCE',
        description: 'Contrôle instantané des bases légales applicables au dossier selon la Loi 98-12.',
        badge: 'Base Légale'
      },
      ...UNIVERSAL_OPERATIONS_TOOLS,
      {
        id: 'export_fiche_navette',
        label: 'Fiche Navette & Bordereau de Transmission',
        actionType: 'EXPORT',
        description: 'Bordereau officiel d\'acheminement hiérarchique avec code de suivi WORM.',
        badge: 'Zéro Papier'
      }
    ],
    regulatoryReferences: ['Loi 98-12 d\'Orientation', 'Cahier des Clauses Techniques SIGEA V5.0']
  };
};
