// Registre Détaillé des Fiches Établissements & Dossiers Complets de Classe (SIGEA-MEN)
// Conforme au Cahier des Charges Fonctionnel, à la Loi 98-12 et aux Arrêtés 0116 & 0117

export interface LivreAttribue {
  id: string;
  eleveId: string;
  eleveNom: string;
  titreLivre: string;
  matiere: string;
  codeInventaire: string;
  enseignantAttributionMatricule: string;
  enseignantAttributionNom: string;
  dateAttribution: string;
  etatLivre: 'NEUF' | 'BON_ETAT' | 'USAGE' | 'A_RENOUVELER';
}

export interface DossierEleveClasse {
  id: string;
  ine: string; // Numéro National Identifiant Unique Élève (NINA / INE)
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  dateNaissance: string;
  lieuNaissance: string;
  acteNaissance: {
    numeroRegistre: string;
    dateDelivrance: string;
    communeDeclaration: string;
    officierCivil: string;
    certifieANId: boolean;
  };
  tuteur: {
    nomComplet: string;
    lienParente: 'PERE' | 'MERE' | 'ONCLE' | 'TUTEUR_LEGAL' | 'AUTRE';
    telephone: string;
    profession: string;
    adresseVillageHameau: string;
  };
  sante: {
    groupeSanguin: string;
    allergiesOuMaladies: string;
    certificatMedicalValide: boolean;
    dateVisiteMedicale: string;
  };
  dossierReglementaire: {
    statutInscription: 'REGULIER' | 'DEPLACE_INTERNE_EDI' | 'REFUGIE' | 'BOURSIER_ETAT';
    exemptionFrais: boolean;
    livretScolaireArchivé: boolean;
    dossierVerifiableAdministration: boolean;
    dateInscriptionOfficielle: string;
    moyenneAnnuelleDerniere?: number;
    decisionPassage: 'ADMIS_SUPERIEUR' | 'REDOUBLANT' | 'NOUVEAU_CYCLE';
  };
}

export interface EnseignantClasseDossier {
  matricule: string;
  nom: string;
  prenom: string;
  corps: 'INSTITUTEUR_TITULAIRE' | 'INSTITUTEUR_ADJOINT' | 'PROFESSEUR_COLLEGE_CEG' | 'PROFESSEUR_LYCEE_IESG' | 'CONTRACTUEL_ETAT' | 'COMMUNAUTAIRE';
  gradeEchelon: string;
  diplomeAcademique: string;
  diplomePedagogique: string; // CAPED, CEAP, CAPES, etc.
  matierePrincipale: string;
  volumeHoraireHebdo: number; // en heures
  acteAffectationOfficiel: string; // Ex: Arrêté n° 0412/MEN/DRH
  datePriseService: string;
  dossierVerifieAdministration: boolean;
  contactTelephone: string;
}

export interface EquipementClasse {
  id: string;
  designation: string;
  quantiteRequise: number;
  quantiteDisponible: number;
  unite: string;
  etat: 'EXCELLENT' | 'BON' | 'MOYEN' | 'DEFECTUEUX_URGENT';
  critiquePourCours: boolean;
  dateDernierInventaire: string;
}

export interface InspectionVisite {
  id: string;
  dateVisite: string;
  inspecteurNom: string;
  inspecteurTitre: string; // ICEP / IESG / IPR
  typeInspection: 'TITULARISATION' | 'CONSEIL_PEDAGOGIQUE' | 'CONTROLE_INOPINE' | 'EVALUATION_ANNUELLE';
  notePedagogiqueSur20: number;
  mention: 'TRES_BIEN' | 'BIEN' | 'ASSEZ_BIEN' | 'PASSABLE' | 'A_REVOIR';
  pointsForts: string;
  recommandations: string;
  visaDirecteurSigne: boolean;
}

export interface FichePreparationLecon {
  id: string;
  datePrevue: string;
  matiere: string;
  titreLecon: string;
  objectifsOperationnels: string;
  dureeMinutes: number;
  materielDidactiqueUtilise: string;
  deroulementDidactique: string;
  evaluationFormative: string;
  statut: 'DISPENSEE_CONFORME' | 'PLANIFIEE' | 'REPORTEE';
  visaDirecteur: boolean;
}

export interface DossierCompletClasse {
  id: string;
  codeClasse: string;
  nom: string; // Ex: 'CM2 Section A'
  niveau: 'CI' | 'CP' | 'CE1' | 'CE2' | 'CM1' | 'CM2' | '6EME' | '5EME' | '4EME' | '3EME' | '2NDE' | '1ERE' | 'TLE' | 'CAP_1' | 'BEP_2';
  cycle: 'PRIMAIRE' | 'SECONDAIRE_COLLEGE' | 'LYCEE_GENERAL' | 'TECHNIQUE_PROFESSIONNEL_FPT';
  sallePhysique: {
    numeroSalle: string;
    nomBatiment: string;
    typeStructure: 'DUR_BETON_NORMALISE' | 'SEMI_DUR' | 'PAILLOTE_EN_RESORPTION' | 'LABORATOIRE' | 'ATELIER';
    capaciteTablesBancs: number;
    eclairageSolaire: boolean;
  };
  effectifEleves: number;
  eleves: DossierEleveClasse[];
  enseignants: EnseignantClasseDossier[];
  equipements: EquipementClasse[];
  trousseMedicaleClasse: {
    estComplete: boolean;
    dateDernierControle: string;
    medicamentsEssentiels: string[];
    responsableTrousse: string;
  };
  inspections: {
    historique: InspectionVisite[];
    prochaineVisiteProgrammee: {
      date: string;
      inspecteurNom: string;
      ordreDuJour: string;
      statut: 'CONFIRMEE' | 'EN_ATTENTE_ORDRE_MISSION';
    };
  };
  cahierPreparation: {
    progressionNationalePct: number;
    semaineEnCours: string;
    fichesPedagogiques: FichePreparationLecon[];
    derniereVerificationDirecteur: string;
  };
  livresAttribues: LivreAttribue[];
}

export interface FicheDetailleeEtablissement {
  id: string;
  codeUEI: string; // Identifiant Master Data National
  nom: string;
  typeEtablissement: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE' | 'COMPLEXE_FRANCO_ARABE' | 'TECHNIQUE_FPT';
  dateCreation: string;
  
  // Localisation territoriale exhaustive
  localisation: {
    region: string;
    departement: string;
    commune: string;
    village: string;
    hameau: string;
    quartier: string;
    gps: { lat: number; lng: number };
    distanceChefLieuKm: number;
  };

  // Références juridiques et légales de création
  referencesLegalesCreation: {
    typeActe: 'ARRETE_MINISTERIEL' | 'DECRET_PRESIDENTIEL' | 'DECISION_GOUVERNEUR';
    numeroActe: string;
    dateSignature: string;
    datePublicationJournalOfficiel: string;
    numeroJournalOfficiel: string;
    visaDirectionLegislation: string;
    autoriteSignataire: string;
    hashSha256Acte: string;
    scanDocumentUrl: string;
  };

  // Fondateur & Promoteur
  fondateur: {
    nom: string;
    qualite: 'ETAT_DU_NIGER' | 'COMMUNAUTE_VILLAGEOISE_COGES' | 'MISSION_CATHOLIQUE' | 'ASSOCIATION_ISLAMIQUE' | 'FONDATION_CARITATIVE' | 'PARTICULIER_AGREE';
    anneeFondation: number;
    historiqueCreation: string;
  };

  // Sources de financement
  sourcesFinancement: Array<{
    source: 'ETATIQUE' | 'PRIVE' | 'ORPHELINAT' | 'COMMUNAUTAIRE_CGDES' | 'PARTENAIRE_PTF' | 'AUTRE';
    pourcentage: number;
    organismeResponsable: string;
    imputationBudgetaire?: string;
  }>;

  // Effectifs consolidés
  effectifsConsolides: {
    enseignants: {
      total: number;
      hommes: number;
      femmes: number;
      titulairesEtat: number;
      contractuels: number;
      communautaires: number;
      ratioElevesParMaitre: number;
    };
    eleves: {
      total: number;
      garcons: number;
      filles: number;
      boursiers: number;
      deplacesRefugiesEDI: number;
      elevesBesoinsSpecifiques: number;
      orphelinsPrisEnCharge: number;
    };
    administration: {
      totalStaff: number;
      direction: number;
      surveillanceEtCenseurs: number;
      appuiEtGardiennage: number;
      cantineEtCuisiniers: number;
    };
  };

  // Répartition des classes par catégorie
  repartitionClasses: {
    classesPrimaire: number;
    classesCollegeSecondaire: number;
    classesLyceeGeneral: number;
    classesTechniqueFPT: number;
    totalClasses: number;
  };

  // Administration de l'établissement (Dossiers complets)
  administrationStaff: Array<{
    matricule: string;
    nom: string;
    prenom: string;
    fonctionOfficielle: string; // Proviseur, Directeur, Censeur, Surveillant général, Économe, Gardien
    datePriseService: string;
    diplomeVerifie: string;
    arreteNomination: string;
    dossierCompletVerifie: boolean;
    telephoneProfessionnel: string;
    emailOfficiel: string;
  }>;

  // Le COGES (Comité de Gestion des Établissements Scolaires)
  coges: {
    idCoges: string;
    statutHomologation: 'HOMOLOGUE_OFFICIEL' | 'EN_COURS_RENOUVELLEMENT';
    arreteHomologationNumero: string;
    bureauExecutif: {
      presidentNom: string;
      presidentQualite: 'REPRESENTANT_PARENTS_APE' | 'NOTABLE_VILLAGE';
      tresorierNom: string;
      secretaireNom: string;
      representantMeresEducatricesAME: string;
      representantEnseignants: string;
      representantEleves?: string;
    };
    dateDerniereElectionAG: string;
    compteBancaireTresor: string;
    soldeAnnuelFCFA: number;
    budgetAnnuelEntretienFCFA: number;
    projetsCommunautairesEnCours: string[];
    pvAssembleeGeneraleArchivé: boolean;
  };

  // Services de Sécurité Territoriale
  servicesSecurite: {
    unitePrincipale: string; // Ex: Brigade Territoriale de Gendarmerie de Niamey
    commandantUnite: string;
    telephoneUrgence247: string;
    frequenceRondes: string;
    postePoliceOuGardeNationale: string;
    distancePosteSecuriteKm: number;
    chefVillageOuQuartier: {
      nom: string;
      titreTraditionnel: string;
      telephone: string;
    };
    protocoleAlerteInondationOuCrise: string;
  };

  // Santé Scolaire & Médecin Référent
  santeScolaire: {
    centreSanteNom: string; // CSI le plus proche
    typeStructureSante: 'CSI_TYPE_1' | 'CSI_TYPE_2' | 'CASE_DE_SANTE' | 'HOPITAL_DE_DISTRICT';
    distanceKm: number;
    medecinOuMajorReferent: string;
    telephoneUrgenceAmbulance: string;
    troussesPremiersSecoursDisponibles: number;
    visiteMedicaleAnnuelleRealisee: boolean;
  };

  // Dossiers complets de toutes les classes
  classes: DossierCompletClasse[];
}

export const ETABLISSEMENTS_DETAILLES_DATA: FicheDetailleeEtablissement[] = [
  {
    id: 'STR-ETAB-EP-CHATEAU1',
    codeUEI: 'UEI-NIA-EP-0012',
    nom: 'École Primaire Château 1',
    typeEtablissement: 'PRIMAIRE',
    dateCreation: '15 Octobre 1978',
    localisation: {
      region: 'Niamey',
      departement: 'Niamey 1',
      commune: 'Arrondissement Communal Niamey 1',
      village: 'Niamey Métropole',
      hameau: 'Château d\'Eau Nord',
      quartier: 'Château 1 (Zone Résidentielle Scolaire)',
      gps: { lat: 13.5280, lng: 2.1040 },
      distanceChefLieuKm: 2.5
    },
    referencesLegalesCreation: {
      typeActe: 'ARRETE_MINISTERIEL',
      numeroActe: 'Arrêté n° 0342/MEN/CAB du 12 Septembre 1978',
      dateSignature: '1978-09-12',
      datePublicationJournalOfficiel: '1978-10-01',
      numeroJournalOfficiel: 'JON n° 19 / 1978 page 612',
      visaDirectionLegislation: 'VISA-DL-1978-0091-CONFORME',
      autoriteSignataire: 'Ministre de l\'Éducation Nationale de la République du Niger',
      hashSha256Acte: '9b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
      scanDocumentUrl: 'arrete_creation_ep_chateau1_1978.pdf'
    },
    fondateur: {
      nom: 'République du Niger & Association des Parents d\'Élèves du Quartier Château',
      qualite: 'ETAT_DU_NIGER',
      anneeFondation: 1978,
      historiqueCreation: 'Créée pour désengorger le groupe scolaire Gaweye et offrir un enseignement primaire de référence aux enfants du quartier Château d\'Eau.'
    },
    sourcesFinancement: [
      { source: 'ETATIQUE', pourcentage: 80, organismeResponsable: 'Budget Général de l\'État (Programme 021 Enseignement Primaire)', imputationBudgetaire: 'L-2102-EP' },
      { source: 'COMMUNAUTAIRE_CGDES', pourcentage: 15, organismeResponsable: 'Cotisations COGES et Activités Génératrices Scolaires' },
      { source: 'PARTENAIRE_PTF', pourcentage: 5, organismeResponsable: 'Appui PAM Cantines Scolaires & UNICEF Kits' }
    ],
    effectifsConsolides: {
      enseignants: {
        total: 14,
        hommes: 6,
        femmes: 8,
        titulairesEtat: 10,
        contractuels: 4,
        communautaires: 0,
        ratioElevesParMaitre: 32.8
      },
      eleves: {
        total: 460,
        garcons: 224,
        filles: 236,
        boursiers: 42,
        deplacesRefugiesEDI: 18,
        elevesBesoinsSpecifiques: 6,
        orphelinsPrisEnCharge: 12
      },
      administration: {
        totalStaff: 5,
        direction: 1,
        surveillanceEtCenseurs: 1,
        appuiEtGardiennage: 2,
        cantineEtCuisiniers: 1
      }
    },
    repartitionClasses: {
      classesPrimaire: 6,
      classesCollegeSecondaire: 0,
      classesLyceeGeneral: 0,
      classesTechniqueFPT: 0,
      totalClasses: 6
    },
    administrationStaff: [
      {
        matricule: 'MAT-DIR-00941',
        nom: 'Seyni',
        prenom: 'Boubacar',
        fonctionOfficielle: 'Directeur de l\'École Primaire (Chef d\'Établissement)',
        datePriseService: '2021-09-15',
        diplomeVerifie: 'Certificat d\'Aptitude Pédagogique (CAPED) - École Normale Supérieure',
        arreteNomination: 'Arrêté n° 0812/MEN/SG/DRH/DP du 25 Août 2021',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 96 41 20 11',
        emailOfficiel: 'boubacar.seyni@men.edu.ne'
      },
      {
        matricule: 'MAT-ADJ-00822',
        nom: 'Garba',
        prenom: 'Aïssata',
        fonctionOfficielle: 'Directrice Adjointe & Chargée des Affaires Pédagogiques',
        datePriseService: '2022-10-01',
        diplomeVerifie: 'Diplôme de Conseiller Pédagogique Itinérant (CPI)',
        arreteNomination: 'Décision n° 0214/DREN/NIA du 18 Septembre 2022',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 90 12 34 56',
        emailOfficiel: 'aissata.garba@men.edu.ne'
      },
      {
        matricule: 'MAT-GEST-01103',
        nom: 'Mounkaila',
        prenom: 'Harouna',
        fonctionOfficielle: 'Comptable Gestionnaire & Régisseur Cantine',
        datePriseService: '2023-01-10',
        diplomeVerifie: 'BTS Comptabilité & Gestion Financière',
        arreteNomination: 'Lettre d\'affectation DRFM n° 0045/2023',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 94 55 66 77',
        emailOfficiel: 'harouna.mounkaila@men.edu.ne'
      },
      {
        matricule: 'MAT-GAR-00214',
        nom: 'Adamou',
        prenom: 'Saley',
        fonctionOfficielle: 'Agent de Sécurité & Gardien Chef',
        datePriseService: '2019-03-01',
        diplomeVerifie: 'Certificat de Sécurité & Surveillance Établissement',
        arreteNomination: 'Contrat Municipal Commune Niamey 1',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 97 88 99 00',
        emailOfficiel: 'saley.adamou@men.edu.ne'
      }
    ],
    coges: {
      idCoges: 'COGES-NIA1-EP-CHATEAU1-2026',
      statutHomologation: 'HOMOLOGUE_OFFICIEL',
      arreteHomologationNumero: 'Arrêté d\'homologation n° 082/DDEN/NIA1 du 14 Novembre 2024',
      bureauExecutif: {
        presidentNom: 'Elhadj Moussa Dan Mallam (Ingénieur agronome)',
        presidentQualite: 'REPRESENTANT_PARENTS_APE',
        tresorierNom: 'Mme Balkissa Souley (Commerçante)',
        secretaireNom: 'M. Ibrahim Oumarou (Professeur retraité)',
        representantMeresEducatricesAME: 'Mme Fatouma Abdou (Présidente AME Château 1)',
        representantEnseignants: 'Mme Aminata Seyni (Maîtresse CM2)',
        representantEleves: 'Idrissa Amadou (Délégué général CM2)'
      },
      dateDerniereElectionAG: '2024-11-05',
      compteBancaireTresor: 'COMPTE-TRESOR-NIG-NIA1-COGES-7741',
      soldeAnnuelFCFA: 3850000,
      budgetAnnuelEntretienFCFA: 4200000,
      projetsCommunautairesEnCours: [
        'Raccordement réseau eau potable foré solaire',
        'Réfection toiture de 2 salles de classe',
        'Dotation de 80 tables-bancs neufs financés par la diaspora du quartier'
      ],
      pvAssembleeGeneraleArchivé: true
    },
    servicesSecurite: {
      unitePrincipale: 'Commissariat de Police du 1er Arrondissement de Niamey',
      commandantUnite: 'Commissaire Divisionnaire Ousmane Kane',
      telephoneUrgence247: '+227 20 72 24 55 / 17',
      frequenceRondes: 'Patrouille motorisée 3 fois par jour (Matin 07h30, Midi 12h30, Sortie 17h30)',
      postePoliceOuGardeNationale: 'Poste Avancé Police Château d\'Eau (500m)',
      distancePosteSecuriteKm: 0.5,
      chefVillageOuQuartier: {
        nom: 'Honorable Chef de Quartier Maïmouna Abdoulaye',
        titreTraditionnel: 'Chef Coutumier de Château 1',
        telephone: '+227 96 11 22 33'
      },
      protocoleAlerteInondationOuCrise: 'Ligne directe rouge Police-Gendarmerie-Protection Civile avec évacuation préétablie vers la salle polyvalente de la Maison des Jeunes.'
    },
    santeScolaire: {
      centreSanteNom: 'Centre de Santé Intégré (CSI) Château 1',
      typeStructureSante: 'CSI_TYPE_2',
      distanceKm: 0.8,
      medecinOuMajorReferent: 'Dr. Halimatou Yacouba (Médecin Chef de District Niamey 1)',
      telephoneUrgenceAmbulance: '+227 20 73 30 12 / 15',
      troussesPremiersSecoursDisponibles: 6,
      visiteMedicaleAnnuelleRealisee: true
    },
    classes: [
      {
        id: 'CLS-EP-CH1-CM2A',
        codeClasse: 'CM2-A-2026',
        nom: 'CM2 Section A (Préparation Examen CEP)',
        niveau: 'CM2',
        cycle: 'PRIMAIRE',
        sallePhysique: {
          numeroSalle: 'Salle 06',
          nomBatiment: 'Bâtiment Principal Pavillon Ouest',
          typeStructure: 'DUR_BETON_NORMALISE',
          capaciteTablesBancs: 50,
          eclairageSolaire: true
        },
        effectifEleves: 48,
        eleves: [
          {
            id: 'ELE-2026-001',
            ine: 'NER-2015-NIA1-004128',
            nom: 'Abdourahamane',
            prenom: 'Ibrahim',
            genre: 'M',
            dateNaissance: '2014-04-12',
            lieuNaissance: 'Niamey',
            acteNaissance: {
              numeroRegistre: 'ACTE-NAIS-NIA1-2014-08912',
              dateDelivrance: '2014-04-18',
              communeDeclaration: 'Niamey 1',
              officierCivil: 'Maire Délégué Arrondissement 1',
              certifieANId: true
            },
            tuteur: {
              nomComplet: 'Moussa Abdourahamane',
              lienParente: 'PERE',
              telephone: '+227 96 55 44 33',
              profession: 'Agent Administratif',
              adresseVillageHameau: 'Quartier Château 1, Rue CH-12'
            },
            sante: {
              groupeSanguin: 'O+',
              allergiesOuMaladies: 'Aucune allergie connue',
              certificatMedicalValide: true,
              dateVisiteMedicale: '2026-09-10'
            },
            dossierReglementaire: {
              statutInscription: 'REGULIER',
              exemptionFrais: false,
              livretScolaireArchivé: true,
              dossierVerifiableAdministration: true,
              dateInscriptionOfficielle: '2026-09-02',
              moyenneAnnuelleDerniere: 15.4,
              decisionPassage: 'ADMIS_SUPERIEUR'
            }
          },
          {
            id: 'ELE-2026-002',
            ine: 'NER-2014-TIL-008914',
            nom: 'Seydou',
            prenom: 'Hadiza',
            genre: 'F',
            dateNaissance: '2014-08-22',
            lieuNaissance: 'Abala (Tillabéri)',
            acteNaissance: {
              numeroRegistre: 'ACTE-NAIS-ABALA-2014-0112',
              dateDelivrance: '2014-09-02',
              communeDeclaration: 'Commune Rurale d\'Abala',
              officierCivil: 'Officier d\'État Civil Délégué',
              certifieANId: true
            },
            tuteur: {
              nomComplet: 'Mariama Seydou',
              lienParente: 'MERE',
              telephone: '+227 90 22 11 00',
              profession: 'Couturière',
              adresseVillageHameau: 'Zone d\'Accueil Déplacés Château 1'
            },
            sante: {
              groupeSanguin: 'B+',
              allergiesOuMaladies: 'Asthme léger sous surveillance',
              certificatMedicalValide: true,
              dateVisiteMedicale: '2026-09-12'
            },
            dossierReglementaire: {
              statutInscription: 'DEPLACE_INTERNE_EDI',
              exemptionFrais: true,
              livretScolaireArchivé: true,
              dossierVerifiableAdministration: true,
              dateInscriptionOfficielle: '2026-09-05',
              moyenneAnnuelleDerniere: 14.8,
              decisionPassage: 'ADMIS_SUPERIEUR'
            }
          },
          {
            id: 'ELE-2026-003',
            ine: 'NER-2015-NIA1-009941',
            nom: 'Oumarou',
            prenom: 'Mahamadou',
            genre: 'M',
            dateNaissance: '2015-01-15',
            lieuNaissance: 'Niamey',
            acteNaissance: {
              numeroRegistre: 'ACTE-NAIS-NIA1-2015-00451',
              dateDelivrance: '2015-01-20',
              communeDeclaration: 'Niamey 1',
              officierCivil: 'Officier d\'État Civil Principal',
              certifieANId: true
            },
            tuteur: {
              nomComplet: 'Salissou Oumarou',
              lienParente: 'ONCLE',
              telephone: '+227 94 33 22 11',
              profession: 'Commerçant',
              adresseVillageHameau: 'Avenue de la Francophonie'
            },
            sante: {
              groupeSanguin: 'A+',
              allergiesOuMaladies: 'Aucune',
              certificatMedicalValide: true,
              dateVisiteMedicale: '2026-09-08'
            },
            dossierReglementaire: {
              statutInscription: 'BOURSIER_ETAT',
              exemptionFrais: false,
              livretScolaireArchivé: true,
              dossierVerifiableAdministration: true,
              dateInscriptionOfficielle: '2026-09-01',
              moyenneAnnuelleDerniere: 16.2,
              decisionPassage: 'ADMIS_SUPERIEUR'
            }
          }
        ],
        enseignants: [
          {
            matricule: 'ENS-99412',
            nom: 'Seyni',
            prenom: 'Aminata',
            corps: 'INSTITUTEUR_TITULAIRE',
            gradeEchelon: 'Catégorie A2 - Échelon 6',
            diplomeAcademique: 'Licence en Sciences de l\'Éducation (UAM)',
            diplomePedagogique: 'Certificat d\'Aptitude Pédagogique (CAPED)',
            matierePrincipale: 'Toutes Matières Fondamentales (Français, Calcul, Sciences, Histoire-Géo, Morale)',
            volumeHoraireHebdo: 30,
            acteAffectationOfficiel: 'Arrêté d\'affectation ministériel n° 0319/MEN/DRH/DP',
            datePriseService: '2022-09-20',
            dossierVerifieAdministration: true,
            contactTelephone: '+227 96 88 77 66'
          }
        ],
        equipements: [
          {
            id: 'EQP-01',
            designation: 'Tables-Bancs Biplaces en Bois et Métal Normalisé',
            quantiteRequise: 25,
            quantiteDisponible: 25,
            unite: 'Unités',
            etat: 'BON',
            critiquePourCours: true,
            dateDernierInventaire: '2026-09-15'
          },
          {
            id: 'EQP-02',
            designation: 'Tableau Noir Triptyque avec Boîtes de Craies Blanches & Couleur',
            quantiteRequise: 1,
            quantiteDisponible: 1,
            unite: 'Ensemble',
            etat: 'EXCELLENT',
            critiquePourCours: true,
            dateDernierInventaire: '2026-09-15'
          },
          {
            id: 'EQP-03',
            designation: 'Armoire Métallique Sécurisée Fermant à Clé pour Registres & Copies',
            quantiteRequise: 1,
            quantiteDisponible: 1,
            unite: 'Unité',
            etat: 'BON',
            critiquePourCours: true,
            dateDernierInventaire: '2026-09-15'
          },
          {
            id: 'EQP-04',
            designation: 'Kit Géométrie pour Tableau (Règle 1m, Équerre, Rapporteur, Compas)',
            quantiteRequise: 1,
            quantiteDisponible: 1,
            unite: 'Boîte',
            etat: 'BON',
            critiquePourCours: false,
            dateDernierInventaire: '2026-09-15'
          },
          {
            id: 'EQP-05',
            designation: 'Carte Murale Physique & Politique du Niger et de l\'Afrique de l\'Ouest',
            quantiteRequise: 2,
            quantiteDisponible: 2,
            unite: 'Cartes',
            etat: 'EXCELLENT',
            critiquePourCours: false,
            dateDernierInventaire: '2026-09-15'
          }
        ],
        trousseMedicaleClasse: {
          estComplete: true,
          dateDernierControle: '2026-09-18',
          medicamentsEssentiels: [
            'Antiseptique Bétadine dermique',
            'Compresses stériles & Bandes velpeau',
            'Paracétamol sirop et comprimés 500mg',
            'Sels de Réhydratation Orale (SRO PAM/UNICEF)',
            'Thermomètre digital infrarouge',
            'Ciseaux chirurgicaux et sparadrap'
          ],
          responsableTrousse: 'Mme Aminata Seyni (Maîtresse titulaire formée aux premiers secours)'
        },
        inspections: {
          historique: [
            {
              id: 'INSP-2025-081',
              dateVisite: '2025-11-14',
              inspecteurNom: 'Mahamadou Harouna (Inspecteur Chef ICEP Niamey Nord)',
              inspecteurTitre: 'Inspecteur de l\'Enseignement Primaire (ICEP)',
              typeInspection: 'EVALUATION_ANNUELLE',
              notePedagogiqueSur20: 17.5,
              mention: 'TRES_BIEN',
              pointsForts: 'Excellente maîtrise didactique en calcul mental et lecture expressive. Participation active des filles de la classe.',
              recommandations: 'Poursuivre les exercices d\'application en groupes hétérogènes et valoriser les productions écrites affichées.',
              visaDirecteurSigne: true
            },
            {
              id: 'INSP-2026-012',
              dateVisite: '2026-03-20',
              inspecteurNom: 'Mme Mariama Moussa (Conseillère Pédagogique Itinérante)',
              inspecteurTitre: 'Conseillère Pédagogique ICEP',
              typeInspection: 'CONSEIL_PEDAGOGIQUE',
              notePedagogiqueSur20: 18.0,
              mention: 'TRES_BIEN',
              pointsForts: 'Tenue irréprochable du cahier journal et des fiches de préparation. Utilisation efficace des manuels fournis par le MEN.',
              recommandations: 'Renforcer la préparation aux épreuves types de l\'examen blanc du CEP.',
              visaDirecteurSigne: true
            }
          ],
          prochaineVisiteProgrammee: {
            date: '2026-10-25',
            inspecteurNom: 'Mahamadou Harouna (Inspecteur Chef ICEP)',
            ordreDuJour: 'Visite d\'encadrement pédagogique de rentrée & audit préparatoire des candidats officiels au CEP 2027',
            statut: 'CONFIRMEE'
          }
        },
        cahierPreparation: {
          progressionNationalePct: 94.2,
          semaineEnCours: 'Semaine 04 (Trimestre 1)',
          derniereVerificationDirecteur: '2026-09-28',
          fichesPedagogiques: [
            {
              id: 'LECON-01',
              datePrevue: '2026-09-29',
              matiere: 'Mathématiques / Calcul',
              titreLecon: 'Les Fractions Décimales : Écriture et Conversion en Nombres Décimaux',
              objectifsOperationnels: 'À la fin de la séance, l\'élève doit être capable de convertir une fraction décimale en nombre à virgule et réciproquement sans erreur sur 5 opérations.',
              dureeMinutes: 45,
              materielDidactiqueUtilise: 'Règles graduées, bandes de papier quadrillé, tableau interactif/craie',
              deroulementDidactique: '1. Rappel prérequis (10 min) - 2. Phase de recherche individuelle (15 min) - 3. Synthèse au tableau et règle générale (10 min) - 4. Évaluation formative individuelle (10 min).',
              evaluationFormative: 'Exercices n° 3 et 4 page 42 du livret officiel de mathématiques MEN.',
              statut: 'DISPENSEE_CONFORME',
              visaDirecteur: true
            },
            {
              id: 'LECON-02',
              datePrevue: '2026-09-30',
              matiere: 'Français / Grammaire',
              titreLecon: 'La Proposition Subordonnée Relative et les Pronoms Relatifs (qui, que, où, dont)',
              objectifsOperationnels: 'L\'élève doit identifier le pronom relatif et son antécédent dans un texte court de 10 lignes et construire 3 phrases complexes.',
              dureeMinutes: 45,
              materielDidactiqueUtilise: 'Texte d\'appui extrait de "L\'Arbre à palabres du Niger", cahiers d\'exercices',
              deroulementDidactique: 'Observation de phrases au tableau, manipulation des propositions, formalisation de la règle et exercices d\'application.',
              evaluationFormative: 'Test d\'identification sur 5 phrases types.',
              statut: 'DISPENSEE_CONFORME',
              visaDirecteur: true
            },
            {
              id: 'LECON-03',
              datePrevue: '2026-10-01',
              matiere: 'Sciences & Technologie',
              titreLecon: 'Le Cycle de l\'Eau dans la Nature et la Protection des Nappes Phréatiques au Niger',
              objectifsOperationnels: 'L\'élève sera capable de schématiser les 4 étapes du cycle de l\'eau (évaporation, condensation, précipitations, infiltration) et citer 2 comportements écologiques.',
              dureeMinutes: 60,
              materielDidactiqueUtilise: 'Schéma mural, maquette solaire miniature, récipient chauffant',
              deroulementDidactique: 'Expérience d\'évaporation et condensation en classe, analyse des pluies au Sahel et débat citoyen.',
              evaluationFormative: 'Schéma à légender individuellement sur le cahier d\'expériences.',
              statut: 'PLANIFIEE',
              visaDirecteur: true
            }
          ]
        },
        livresAttribues: [
          {
            id: 'LIV-ATT-001',
            eleveId: 'ELE-2026-001',
            eleveNom: 'Abdourahamane Ibrahim',
            titreLivre: 'Mon Livre de Lecture et de Français CM2 (Édition Nationale MEN)',
            matiere: 'Français',
            codeInventaire: 'INV-CH1-FR-0412',
            enseignantAttributionMatricule: 'ENS-99412',
            enseignantAttributionNom: 'Mme Aminata Seyni',
            dateAttribution: '2026-09-16',
            etatLivre: 'NEUF'
          },
          {
            id: 'LIV-ATT-002',
            eleveId: 'ELE-2026-001',
            eleveNom: 'Abdourahamane Ibrahim',
            titreLivre: 'Mathématiques & Résolution de Problèmes CM2 (Institut National Pédagogique INDRAP)',
            matiere: 'Mathématiques',
            codeInventaire: 'INV-CH1-MATH-0891',
            enseignantAttributionMatricule: 'ENS-99412',
            enseignantAttributionNom: 'Mme Aminata Seyni',
            dateAttribution: '2026-09-16',
            etatLivre: 'BON_ETAT'
          },
          {
            id: 'LIV-ATT-003',
            eleveId: 'ELE-2026-002',
            eleveNom: 'Seydou Hadiza',
            titreLivre: 'Mon Livre de Lecture et de Français CM2 (Édition Nationale MEN)',
            matiere: 'Français',
            codeInventaire: 'INV-CH1-FR-0413',
            enseignantAttributionMatricule: 'ENS-99412',
            enseignantAttributionNom: 'Mme Aminata Seyni',
            dateAttribution: '2026-09-16',
            etatLivre: 'NEUF'
          },
          {
            id: 'LIV-ATT-004',
            eleveId: 'ELE-2026-002',
            eleveNom: 'Seydou Hadiza',
            titreLivre: 'Sciences d\'Observation et Éducation à l\'Environnement CM2',
            matiere: 'Sciences',
            codeInventaire: 'INV-CH1-SCI-0112',
            enseignantAttributionMatricule: 'ENS-99412',
            enseignantAttributionNom: 'Mme Aminata Seyni',
            dateAttribution: '2026-09-16',
            etatLivre: 'BON_ETAT'
          },
          {
            id: 'LIV-ATT-005',
            eleveId: 'ELE-2026-003',
            eleveNom: 'Oumarou Mahamadou',
            titreLivre: 'Histoire & Géographie du Niger et du Monde CM2 (INDRAP)',
            matiere: 'Histoire-Géo',
            codeInventaire: 'INV-CH1-HG-0205',
            enseignantAttributionMatricule: 'ENS-99412',
            enseignantAttributionNom: 'Mme Aminata Seyni',
            dateAttribution: '2026-09-16',
            etatLivre: 'NEUF'
          }
        ]
      },
      {
        id: 'CLS-EP-CH1-CM1A',
        codeClasse: 'CM1-A-2026',
        nom: 'CM1 Section A',
        niveau: 'CM1',
        cycle: 'PRIMAIRE',
        sallePhysique: {
          numeroSalle: 'Salle 05',
          nomBatiment: 'Bâtiment Principal Pavillon Ouest',
          typeStructure: 'DUR_BETON_NORMALISE',
          capaciteTablesBancs: 50,
          eclairageSolaire: true
        },
        effectifEleves: 45,
        eleves: [],
        enseignants: [
          {
            matricule: 'ENS-78901',
            nom: 'Amadou',
            prenom: 'Fatima',
            corps: 'INSTITUTEUR_TITULAIRE',
            gradeEchelon: 'Catégorie A2 - Échelon 5',
            diplomeAcademique: 'DEUG Lettres Modernes',
            diplomePedagogique: 'CAPED',
            matierePrincipale: 'Enseignement Polyvalent CM1',
            volumeHoraireHebdo: 30,
            acteAffectationOfficiel: 'Arrêté d\'affectation n° 0118/MEN/DRH',
            datePriseService: '2021-10-01',
            dossierVerifieAdministration: true,
            contactTelephone: '+227 96 33 22 11'
          }
        ],
        equipements: [
          {
            id: 'EQP-06',
            designation: 'Tables-bancs biplaces',
            quantiteRequise: 23,
            quantiteDisponible: 23,
            unite: 'Unités',
            etat: 'BON',
            critiquePourCours: true,
            dateDernierInventaire: '2026-09-15'
          }
        ],
        trousseMedicaleClasse: {
          estComplete: true,
          dateDernierControle: '2026-09-18',
          medicamentsEssentiels: ['Antiseptiques', 'Pansements', 'Paracétamol'],
          responsableTrousse: 'Mme Fatima Amadou'
        },
        inspections: {
          historique: [],
          prochaineVisiteProgrammee: {
            date: '2026-11-15',
            inspecteurNom: 'Mahamadou Harouna',
            ordreDuJour: 'Contrôle assiduité et progression calcul',
            statut: 'CONFIRMEE'
          }
        },
        cahierPreparation: {
          progressionNationalePct: 91.5,
          semaineEnCours: 'Semaine 04',
          derniereVerificationDirecteur: '2026-09-28',
          fichesPedagogiques: []
        },
        livresAttribues: []
      }
    ]
  },
  {
    id: 'STR-ETAB-LYCEE-KASSEY',
    codeUEI: 'UEI-NIA-LYC-0001',
    nom: 'Lycée Issa Korombé / Kassey Niamey',
    typeEtablissement: 'LYCEE',
    dateCreation: '01 Octobre 1962',
    localisation: {
      region: 'Niamey',
      departement: 'Niamey 2',
      commune: 'Arrondissement Communal Niamey 2',
      village: 'Niamey Métropole',
      hameau: 'Plateau Est',
      quartier: 'Zone Administrative & Lycées',
      gps: { lat: 13.5180, lng: 2.1220 },
      distanceChefLieuKm: 1.2
    },
    referencesLegalesCreation: {
      typeActe: 'DECRET_PRESIDENTIEL',
      numeroActe: 'Décret n° 62-241/PRN/MEN du 28 Septembre 1962',
      dateSignature: '1962-09-28',
      datePublicationJournalOfficiel: '1962-10-15',
      numeroJournalOfficiel: 'JON Spécial Indépendance 1962',
      visaDirectionLegislation: 'VISA-LEG-HISTORIQUE-0001',
      autoriteSignataire: 'Président de la République du Niger',
      hashSha256Acte: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
      scanDocumentUrl: 'decret_fondation_lycee_kassey_1962.pdf'
    },
    fondateur: {
      nom: 'Gouvernement de la République du Niger (Présidence de la République)',
      qualite: 'ETAT_DU_NIGER',
      anneeFondation: 1962,
      historiqueCreation: 'Premier grand lycée d\'excellence nationale d\'enseignement secondaire général et scientifique du Niger post-indépendance.'
    },
    sourcesFinancement: [
      { source: 'ETATIQUE', pourcentage: 92, organismeResponsable: 'Ministère de l\'Éducation Nationale - Programme 022 Enseignement Secondaire' },
      { source: 'COMMUNAUTAIRE_CGDES', pourcentage: 8, organismeResponsable: 'Cotisations COGES Lycée & Prestations diverses' }
    ],
    effectifsConsolides: {
      enseignants: {
        total: 58,
        hommes: 42,
        femmes: 16,
        titulairesEtat: 50,
        contractuels: 8,
        communautaires: 0,
        ratioElevesParMaitre: 31.3
      },
      eleves: {
        total: 1820,
        garcons: 980,
        filles: 840,
        boursiers: 280,
        deplacesRefugiesEDI: 35,
        elevesBesoinsSpecifiques: 14,
        orphelinsPrisEnCharge: 24
      },
      administration: {
        totalStaff: 18,
        direction: 3,
        surveillanceEtCenseurs: 6,
        appuiEtGardiennage: 6,
        cantineEtCuisiniers: 3
      }
    },
    repartitionClasses: {
      classesPrimaire: 0,
      classesCollegeSecondaire: 12,
      classesLyceeGeneral: 24,
      classesTechniqueFPT: 0,
      totalClasses: 36
    },
    administrationStaff: [
      {
        matricule: 'MAT-PROV-001',
        nom: 'Abdou',
        prenom: 'Mahamadou',
        fonctionOfficielle: 'Proviseur du Lycée (Chef d\'Établissement)',
        datePriseService: '2020-09-10',
        diplomeVerifie: 'Doctorat / Master 2 en Sciences Physiques - CAPES',
        arreteNomination: 'Décret n° 2020-512/PRN/MEN',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 96 10 10 10',
        emailOfficiel: 'proviseur.kassey@men.edu.ne'
      },
      {
        matricule: 'MAT-CENS-002',
        nom: 'Hassane',
        prenom: 'Zeinabou',
        fonctionOfficielle: 'Censeur des Études (Directrice Pédagogique Lycée)',
        datePriseService: '2021-10-01',
        diplomeVerifie: 'CAPES Mathématiques',
        arreteNomination: 'Arrêté ministériel n° 0914/MEN',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 90 20 20 20',
        emailOfficiel: 'censeur.kassey@men.edu.ne'
      }
    ],
    coges: {
      idCoges: 'COGES-LYC-KASSEY-2026',
      statutHomologation: 'HOMOLOGUE_OFFICIEL',
      arreteHomologationNumero: 'Arrêté DREN/NIA n° 0142/2023',
      bureauExecutif: {
        presidentNom: 'Dr. Boureima Salifou (Enseignant-Chercheur Université Abdou Moumouni)',
        presidentQualite: 'REPRESENTANT_PARENTS_APE',
        tresorierNom: 'M. Ousmane Mahamane (Expert Comptable)',
        secretaireNom: 'Mme Ramatou Garba',
        representantMeresEducatricesAME: 'Mme Hadiza Saley',
        representantEnseignants: 'M. Abdoulaye Mounkaila (Professeur de Maths)'
      },
      dateDerniereElectionAG: '2024-10-12',
      compteBancaireTresor: 'COMPTE-TRESOR-NIG-LYC-KASSEY-9901',
      soldeAnnuelFCFA: 14500000,
      budgetAnnuelEntretienFCFA: 18000000,
      projetsCommunautairesEnCours: [
        'Rénovation et équipement informatique du laboratoire scientifique de chimie et physique',
        'Connexion fibre optique haut débit pour la salle multimédia',
        'Réfection des sanitaires pour les lycéennes'
      ],
      pvAssembleeGeneraleArchivé: true
    },
    servicesSecurite: {
      unitePrincipale: 'Compagnie de Gendarmerie Nationale de Niamey & Commissariat Central',
      commandantUnite: 'Chef d\'Escadron Soumana Dan Tani',
      telephoneUrgence247: '+227 20 73 32 32 / 17',
      frequenceRondes: 'Poste fixe de garde à l\'entrée principale et patrouille continue',
      postePoliceOuGardeNationale: 'Commissariat Central de Niamey (400m)',
      distancePosteSecuriteKm: 0.4,
      chefVillageOuQuartier: {
        nom: 'Chef de Quartier Plateau',
        titreTraditionnel: 'Délégué Municipal Niamey 2',
        telephone: '+227 96 44 55 66'
      },
      protocoleAlerteInondationOuCrise: 'Dispositif de sécurité renforcée Vigipirate Scolaire avec filtrage strict des entrées par badge numérique scellé.'
    },
    santeScolaire: {
      centreSanteNom: 'Infirmerie Centrale du Lycée Kassey & CSI Gamkalley',
      typeStructureSante: 'CSI_TYPE_1',
      distanceKm: 0.1,
      medecinOuMajorReferent: 'Dr. Ibrahim Mamadou (Médecin Coordinateur Santé Scolaire MEN)',
      telephoneUrgenceAmbulance: '+227 20 72 21 21 / 15',
      troussesPremiersSecoursDisponibles: 12,
      visiteMedicaleAnnuelleRealisee: true
    },
    classes: [
      {
        id: 'CLS-LYC-KAS-TLE-D1',
        codeClasse: 'TLE-D1-2026',
        nom: 'Terminale D1 (Scientifique & Biologie)',
        niveau: 'TLE',
        cycle: 'LYCEE_GENERAL',
        sallePhysique: {
          numeroSalle: 'Salle 14',
          nomBatiment: 'Bâtiment Scientifique Galilée',
          typeStructure: 'DUR_BETON_NORMALISE',
          capaciteTablesBancs: 60,
          eclairageSolaire: true
        },
        effectifEleves: 52,
        eleves: [
          {
            id: 'ELE-KAS-001',
            ine: 'NER-2008-NIA-004120',
            nom: 'Dan Baba',
            prenom: 'Amina',
            genre: 'F',
            dateNaissance: '2008-02-14',
            lieuNaissance: 'Maradi',
            acteNaissance: {
              numeroRegistre: 'ACTE-MAR-2008-0142',
              dateDelivrance: '2008-02-20',
              communeDeclaration: 'Maradi 1',
              officierCivil: 'Maire de Maradi',
              certifieANId: true
            },
            tuteur: {
              nomComplet: 'Alhadji Dan Baba',
              lienParente: 'PERE',
              telephone: '+227 96 11 99 88',
              profession: 'Ingénieur Télécom',
              adresseVillageHameau: 'Niamey Plateau'
            },
            sante: {
              groupeSanguin: 'O+',
              allergiesOuMaladies: 'Aucune',
              certificatMedicalValide: true,
              dateVisiteMedicale: '2026-09-14'
            },
            dossierReglementaire: {
              statutInscription: 'BOURSIER_ETAT',
              exemptionFrais: false,
              livretScolaireArchivé: true,
              dossierVerifiableAdministration: true,
              dateInscriptionOfficielle: '2026-09-02',
              moyenneAnnuelleDerniere: 16.8,
              decisionPassage: 'ADMIS_SUPERIEUR'
            }
          }
        ],
        enseignants: [
          {
            matricule: 'ENS-PROF-0091',
            nom: 'Mounkaila',
            prenom: 'Dr. Abdoulaye',
            corps: 'PROFESSEUR_LYCEE_IESG',
            gradeEchelon: 'Professeur Titulaire Classe Exceptionnelle',
            diplomeAcademique: 'Doctorat en Mathématiques Appliquées',
            diplomePedagogique: 'CAPES Mathématiques',
            matierePrincipale: 'Mathématiques & Analyse',
            volumeHoraireHebdo: 12,
            acteAffectationOfficiel: 'Arrêté ministériel n° 0418/MEN',
            datePriseService: '2018-10-01',
            dossierVerifieAdministration: true,
            contactTelephone: '+227 96 50 50 50'
          }
        ],
        equipements: [
          {
            id: 'EQP-10',
            designation: 'Tables-Bancs Lycée et Chaises Individuelles Ergonomiques',
            quantiteRequise: 55,
            quantiteDisponible: 55,
            unite: 'Places',
            etat: 'EXCELLENT',
            critiquePourCours: true,
            dateDernierInventaire: '2026-09-20'
          },
          {
            id: 'EQP-11',
            designation: 'Projecteur Multimédia & Tableau Blanc Interactif pour Cours Scientifiques',
            quantiteRequise: 1,
            quantiteDisponible: 1,
            unite: 'Ensemble',
            etat: 'BON',
            critiquePourCours: false,
            dateDernierInventaire: '2026-09-20'
          }
        ],
        trousseMedicaleClasse: {
          estComplete: true,
          dateDernierControle: '2026-09-22',
          medicamentsEssentiels: ['Trousse de premiers secours laboratoire (brûlures, coupures, pansements stériles)'],
          responsableTrousse: 'Dr. Abdoulaye Mounkaila'
        },
        inspections: {
          historique: [
            {
              id: 'INSP-IESG-2026-04',
              dateVisite: '2026-02-18',
              inspecteurNom: 'Dr. Souleymane Harouna (Inspecteur IESG)',
              inspecteurTitre: 'Inspecteur de l\'Enseignement Secondaire Général',
              typeInspection: 'EVALUATION_ANNUELLE',
              notePedagogiqueSur20: 19.0,
              mention: 'TRES_BIEN',
              pointsForts: 'Niveau d\'excellence remarquable dans la transmission du calcul différentiel et intégral. Rigueur mathématique exemplaire.',
              recommandations: 'Accompagner les candidats aux Olympiades Panafricaines de Mathématiques.',
              visaDirecteurSigne: true
            }
          ],
          prochaineVisiteProgrammee: {
            date: '2026-11-20',
            inspecteurNom: 'Dr. Souleymane Harouna',
            ordreDuJour: 'Visite d\'homologation du programme officiel Baccalauréat Scientifique 2027',
            statut: 'CONFIRMEE'
          }
        },
        cahierPreparation: {
          progressionNationalePct: 96.5,
          semaineEnCours: 'Semaine 04 (Trimestre 1)',
          derniereVerificationDirecteur: '2026-09-29',
          fichesPedagogiques: [
            {
              id: 'LECON-LYC-01',
              datePrevue: '2026-09-30',
              matiere: 'Mathématiques',
              titreLecon: 'Les Espaces Vectoriels & Diagonalisation des Matrices Carrées',
              objectifsOperationnels: 'Déterminer les valeurs propres et les vecteurs propres d\'un endomorphisme en dimension 3.',
              dureeMinutes: 120,
              materielDidactiqueUtilise: 'Polycopiés d\'exercices types BAC C/D, tableau numérique',
              deroulementDidactique: 'Cours magistral (40 min), exercices dirigés au tableau (50 min), évaluation sommative (30 min).',
              evaluationFormative: 'Problème n° 12 du recueil officiel des annales BAC.',
              statut: 'DISPENSEE_CONFORME',
              visaDirecteur: true
            }
          ]
        },
        livresAttribues: [
          {
            id: 'LIV-KAS-01',
            eleveId: 'ELE-KAS-001',
            eleveNom: 'Dan Baba Amina',
            titreLivre: 'Mathématiques Terminale C & D - Collection Inter-Africaine (Ciam)',
            matiere: 'Mathématiques',
            codeInventaire: 'INV-LYC-MATH-0914',
            enseignantAttributionMatricule: 'ENS-PROF-0091',
            enseignantAttributionNom: 'Dr. Abdoulaye Mounkaila',
            dateAttribution: '2026-09-18',
            etatLivre: 'NEUF'
          }
        ]
      }
    ]
  },
  {
    id: 'STR-ETAB-CEG-GAMKALLEY',
    codeUEI: 'UEI-NIA-CEG-0005',
    nom: 'CEG Gamkalley Niamey',
    typeEtablissement: 'COLLEGE',
    dateCreation: '02 Octobre 1984',
    localisation: {
      region: 'Niamey',
      departement: 'Niamey 4',
      commune: 'Arrondissement Communal Niamey 4',
      village: 'Niamey Métropole',
      hameau: 'Gamkalley Golley',
      quartier: 'Gamkalley Fleuve',
      gps: { lat: 13.4980, lng: 2.1400 },
      distanceChefLieuKm: 4.8
    },
    referencesLegalesCreation: {
      typeActe: 'ARRETE_MINISTERIEL',
      numeroActe: 'Arrêté ministériel n° 0512/MEN/1984',
      dateSignature: '1984-08-20',
      datePublicationJournalOfficiel: '1984-09-01',
      numeroJournalOfficiel: 'JON n° 17 / 1984',
      visaDirectionLegislation: 'VISA-LEG-1984-0512',
      autoriteSignataire: 'Ministre de l\'Éducation Nationale',
      hashSha256Acte: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
      scanDocumentUrl: 'arrete_creation_ceg_gamkalley_1984.pdf'
    },
    fondateur: {
      nom: 'Ministère de l\'Éducation Nationale du Niger',
      qualite: 'ETAT_DU_NIGER',
      anneeFondation: 1984,
      historiqueCreation: 'Création pour absorber le flux croissant des diplômés du CEP des quartiers périphériques bordant le fleuve Niger.'
    },
    sourcesFinancement: [
      { source: 'ETATIQUE', pourcentage: 85, organismeResponsable: 'Programme 022 Enseignement Moyen' },
      { source: 'COMMUNAUTAIRE_CGDES', pourcentage: 15, organismeResponsable: 'COGES & Partenaires locaux' }
    ],
    effectifsConsolides: {
      enseignants: {
        total: 28,
        hommes: 18,
        femmes: 10,
        titulairesEtat: 20,
        contractuels: 8,
        communautaires: 0,
        ratioElevesParMaitre: 30.0
      },
      eleves: {
        total: 840,
        garcons: 430,
        filles: 410,
        boursiers: 65,
        deplacesRefugiesEDI: 42,
        elevesBesoinsSpecifiques: 8,
        orphelinsPrisEnCharge: 18
      },
      administration: {
        totalStaff: 8,
        direction: 2,
        surveillanceEtCenseurs: 2,
        appuiEtGardiennage: 3,
        cantineEtCuisiniers: 1
      }
    },
    repartitionClasses: {
      classesPrimaire: 0,
      classesCollegeSecondaire: 16,
      classesLyceeGeneral: 0,
      classesTechniqueFPT: 0,
      totalClasses: 16
    },
    administrationStaff: [
      {
        matricule: 'MAT-DIR-CEG-002',
        nom: 'Saley',
        prenom: 'Hadiza',
        fonctionOfficielle: 'Principale du Collège (Directrice CEG)',
        datePriseService: '2022-09-01',
        diplomeVerifie: 'Master Lettres & CAPES Enseignement',
        arreteNomination: 'Arrêté n° 0614/MEN/SG/DRH',
        dossierCompletVerifie: true,
        telephoneProfessionnel: '+227 96 22 33 44',
        emailOfficiel: 'hadiza.saley@men.edu.ne'
      }
    ],
    coges: {
      idCoges: 'COGES-CEG-GAMKALLEY-2026',
      statutHomologation: 'HOMOLOGUE_OFFICIEL',
      arreteHomologationNumero: 'Arrêté n° 041/DDEN/NIA4',
      bureauExecutif: {
        presidentNom: 'M. Harouna Ide',
        presidentQualite: 'REPRESENTANT_PARENTS_APE',
        tresorierNom: 'Mme Zeinabou Dan Kande',
        secretaireNom: 'M. Ali Moussa',
        representantMeresEducatricesAME: 'Mme Ramatou Seydou',
        representantEnseignants: 'M. Ousseini Hamidou'
      },
      dateDerniereElectionAG: '2025-01-18',
      compteBancaireTresor: 'COMPTE-TRESOR-NIG-CEG-GAMKALLEY-4412',
      soldeAnnuelFCFA: 4900000,
      budgetAnnuelEntretienFCFA: 6200000,
      projetsCommunautairesEnCours: [
        'Mise en place d\'un mur d\'enceinte surélevé contre les crues du fleuve',
        'Réfection des blocs sanitaires'
      ],
      pvAssembleeGeneraleArchivé: true
    },
    servicesSecurite: {
      unitePrincipale: 'Commissariat de Police du 4ème Arrondissement de Niamey',
      commandantUnite: 'Commissaire de Police Salifou Souley',
      telephoneUrgence247: '+227 20 74 11 00 / 17',
      frequenceRondes: 'Rondes quotidiennes matin et soir',
      postePoliceOuGardeNationale: 'Poste Avancé Gamkalley Fleuve',
      distancePosteSecuriteKm: 0.7,
      chefVillageOuQuartier: {
        nom: 'Chef de Quartier Gamkalley Golley',
        titreTraditionnel: 'Notable Coutumier',
        telephone: '+227 90 77 88 99'
      },
      protocoleAlerteInondationOuCrise: 'Cellule de veille crues du fleuve Niger avec sirène d\'alerte précoce en lien avec la Protection Civile.'
    },
    santeScolaire: {
      centreSanteNom: 'CSI Gamkalley',
      typeStructureSante: 'CSI_TYPE_2',
      distanceKm: 0.6,
      medecinOuMajorReferent: 'Major Infirmier Issaka Boureima',
      telephoneUrgenceAmbulance: '+227 20 74 15 15',
      troussesPremiersSecoursDisponibles: 8,
      visiteMedicaleAnnuelleRealisee: true
    },
    classes: [
      {
        id: 'CLS-CEG-GAM-3EME1',
        codeClasse: '3EME-1-2026',
        nom: '3ème Section 1 (Préparation Examen BEPC)',
        niveau: '3EME',
        cycle: 'SECONDAIRE_COLLEGE',
        sallePhysique: {
          numeroSalle: 'Salle 08',
          nomBatiment: 'Bâtiment B',
          typeStructure: 'DUR_BETON_NORMALISE',
          capaciteTablesBancs: 55,
          eclairageSolaire: true
        },
        effectifEleves: 50,
        eleves: [],
        enseignants: [],
        equipements: [
          {
            id: 'EQP-CEG-01',
            designation: 'Tables-bancs métalliques',
            quantiteRequise: 25,
            quantiteDisponible: 25,
            unite: 'Unités',
            etat: 'BON',
            critiquePourCours: true,
            dateDernierInventaire: '2026-09-15'
          }
        ],
        trousseMedicaleClasse: {
          estComplete: true,
          dateDernierControle: '2026-09-20',
          medicamentsEssentiels: ['Antiseptiques', 'Pansements', 'Paracétamol'],
          responsableTrousse: 'M. Ousseini Hamidou'
        },
        inspections: {
          historique: [],
          prochaineVisiteProgrammee: {
            date: '2026-11-10',
            inspecteurNom: 'M. Harouna Ide (Inspecteur IESG)',
            ordreDuJour: 'Audit de la préparation au BEPC',
            statut: 'CONFIRMEE'
          }
        },
        cahierPreparation: {
          progressionNationalePct: 93.0,
          semaineEnCours: 'Semaine 04',
          derniereVerificationDirecteur: '2026-09-28',
          fichesPedagogiques: []
        },
        livresAttribues: []
      }
    ]
  }
];
