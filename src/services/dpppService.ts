/**
 * SIGEA-MEN Niger - Service Métier 'Direction des Partenariats Public-Privé' (DPPP)
 * Suivi contractuel, gestion des conventions de financement,
 * évaluation de l'impact socio-éducatif des projets portés par les ONG et partenaires privés,
 * et workflow de reporting mensuel avec validation hiérarchique.
 */

export interface ConventionPartenariatPPP {
  id: string;
  codeConvention: string;
  titreConvention: string;
  typePartenaire: 'ONG_INTERNATIONALE' | 'ENTREPRISE_RSE' | 'FONDATION_PRIVEE' | 'BAILLEUR_CONSORTIUM';
  partenaireNom: string;
  montantTotalFcfa: number;
  montantDecaisseFcfa: number;
  tauxDecaissementPct: number;
  dateSignature: string;
  dateFinPrevue: string;
  etablissementsBeneficiaires: string[];
  regionsImpactees: string[];
  voletsIntervention: (
    | 'INFRASTRUCTURES_SOLAIRES'
    | 'CANTINES_AGRICOLES'
    | 'NUMERIQUE_LABS'
    | 'BOURSE_FILLES'
    | 'FORMATION_ENSEIGNANTS'
    | 'REHABILITATION_SALLES'
  )[];
  statutConvention: 'EN_NEGOCIATION' | 'SIGNEE_ACTIVE' | 'CLOTUREE' | 'SUSPENDUE';
  responsableDpppSuivi: string;
  impactSocioEducatif: {
    elevesBeneficiairesDirects: number;
    dontFillesPct: number;
    sallesConstruitesOuEquipees: number;
    manuelsFournis: number;
    tauxReussiteExamensApresProjetPct: number;
    reductionTauxAbandonPct: number;
  };
}

export interface RapportMensuelPPP {
  id: string;
  mois: string; // ex: "Mars 2026"
  conventionId: string;
  codeConvention: string;
  partenaireNom: string;
  titreProjet: string;
  region: string;
  activitesMois: string;
  depensesMoisFcfa: number;
  difficultesRencontrees: string;
  mesuresCorrectives: string;
  statutWorkflow: 'SOUMIS_ONG' | 'VISE_DREN' | 'VALIDE_DPPP' | 'APPROUVE_SG';
  dateSoumission: string;
  visaDrenDate?: string;
  visaDrenSignataire?: string;
  visaDpppDate?: string;
  visaDpppSignataire?: string;
  visaApprobatifSgDate?: string;
}

export interface StatistiqueConsolideePPP {
  totalConventionsActives: number;
  montantTotalEngageFcfa: number;
  montantTotalDecaisseFcfa: number;
  tauxDecaissementMoyenPct: number;
  totalElevesImpactes: number;
  nombreEtablissementsBeneficiaires: number;
  rapportsMensuelsEnAttenteVisa: number;
}

export interface TacheDelegationSuiviPPP {
  id: string;
  codeTache: string; // ex: TSK-DPPP-001
  conventionId: string;
  codeConvention: string;
  titreConvention: string;
  partenaireNom: string;
  intituleTache: string;
  descriptionMission: string;
  agentSubordonneNom: string;
  agentSubordonneRole: string;
  superieurHierarchiqueNom: string;
  dateDelegation: string;
  echeanceDate: string;
  priorite: 'NORMALE' | 'HAUTE' | 'URGENTE';
  statut: 'DELEGUEE' | 'EN_COURS' | 'RAPPORT_SOUMIS' | 'VALIDEE_SUPERIEUR' | 'CLOTUREE';
  livrableAttendu: string;
  rapportSoumisDate?: string;
  rapportContenu?: string;
  visaSuperieurDate?: string;
  visaSuperieurCommentaire?: string;
  scoreQualiteExecution?: number; // sur 100
}

export class DPPPService {
  private static STORAGE_CONVENTIONS = 'sigea_dppp_conventions_v1';
  private static STORAGE_RAPPORTS = 'sigea_dppp_rapports_mensuels_v1';
  private static STORAGE_TACHES = 'sigea_dppp_taches_delegation_v1';

  private static conventionsInitiales: ConventionPartenariatPPP[] = [
    {
      id: 'PPP-2026-001',
      codeConvention: 'CONV-DPPP-ONG-01',
      titreConvention: 'Programme Énergie Solaire & Cantines Scolaires en Milieu Rural',
      typePartenaire: 'ONG_INTERNATIONALE',
      partenaireNom: 'Plan International Niger & Fondation Sahel Vert',
      montantTotalFcfa: 450000000,
      montantDecaisseFcfa: 315000000,
      tauxDecaissementPct: 70.0,
      dateSignature: '2025-01-15',
      dateFinPrevue: '2027-12-31',
      etablissementsBeneficiaires: [
        'CEG 2 Torodi',
        'École Primaire Banibangou',
        'CES Franco-Arabe Dosso',
        'Lycée Dan Baskoré Maradi'
      ],
      regionsImpactees: ['Tillabéri', 'Dosso', 'Maradi'],
      voletsIntervention: ['INFRASTRUCTURES_SOLAIRES', 'CANTINES_AGRICOLES', 'BOURSE_FILLES'],
      statutConvention: 'SIGNEE_ACTIVE',
      responsableDpppSuivi: 'M. Idrissa Moussa (Chef Division PPP Énergie)',
      impactSocioEducatif: {
        elevesBeneficiairesDirects: 8400,
        dontFillesPct: 54.2,
        sallesConstruitesOuEquipees: 24,
        manuelsFournis: 3200,
        tauxReussiteExamensApresProjetPct: 82.5,
        reductionTauxAbandonPct: 18.4
      }
    },
    {
      id: 'PPP-2026-002',
      codeConvention: 'CONV-DPPP-RSE-02',
      titreConvention: 'Laboratoires Numériques et Connectivité pour Collèges de Filles',
      typePartenaire: 'ENTREPRISE_RSE',
      partenaireNom: 'Consortium Télécoms RSE Niger (Airtel / Moov Africa)',
      montantTotalFcfa: 280000000,
      montantDecaisseFcfa: 224000000,
      tauxDecaissementPct: 80.0,
      dateSignature: '2025-06-10',
      dateFinPrevue: '2026-12-31',
      etablissementsBeneficiaires: [
        'Collège Filles Mariama Niamey',
        'Lycée Oumoul Qoura Zinder',
        'CES 1 Agadez'
      ],
      regionsImpactees: ['Niamey', 'Zinder', 'Agadez'],
      voletsIntervention: ['NUMERIQUE_LABS', 'FORMATION_ENSEIGNANTS'],
      statutConvention: 'SIGNEE_ACTIVE',
      responsableDpppSuivi: 'Mme Fatouma Saley (Chef Division PPP TICE)',
      impactSocioEducatif: {
        elevesBeneficiairesDirects: 4600,
        dontFillesPct: 78.0,
        sallesConstruitesOuEquipees: 12,
        manuelsFournis: 1800,
        tauxReussiteExamensApresProjetPct: 89.2,
        reductionTauxAbandonPct: 22.1
      }
    },
    {
      id: 'PPP-2026-003',
      codeConvention: 'CONV-DPPP-FOND-03',
      titreConvention: 'Remplacement des Classes sous Paillote par des Modules Écologiques',
      typePartenaire: 'FONDATION_PRIVEE',
      partenaireNom: 'Fondation BTP & Développement Sahel',
      montantTotalFcfa: 600000000,
      montantDecaisseFcfa: 420000000,
      tauxDecaissementPct: 70.0,
      dateSignature: '2024-09-01',
      dateFinPrevue: '2027-06-30',
      etablissementsBeneficiaires: [
        'École Primaire Sabon Gari Maradi',
        'CES Abalak Tahoua',
        'École Diffa Centre 1'
      ],
      regionsImpactees: ['Maradi', 'Tahoua', 'Diffa'],
      voletsIntervention: ['REHABILITATION_SALLES', 'INFRASTRUCTURES_SOLAIRES'],
      statutConvention: 'SIGNEE_ACTIVE',
      responsableDpppSuivi: 'M. Abdourahamane Boubacar (Ingénieur Suivi DPPP)',
      impactSocioEducatif: {
        elevesBeneficiairesDirects: 12500,
        dontFillesPct: 51.0,
        sallesConstruitesOuEquipees: 48,
        manuelsFournis: 5000,
        tauxReussiteExamensApresProjetPct: 76.8,
        reductionTauxAbandonPct: 15.6
      }
    }
  ];

  private static rapportsInitiaux: RapportMensuelPPP[] = [
    {
      id: 'RAP-PPP-2026-03-01',
      mois: 'Mars 2026',
      conventionId: 'PPP-2026-001',
      codeConvention: 'CONV-DPPP-ONG-01',
      partenaireNom: 'Plan International Niger',
      titreProjet: 'Installation des forages solaires et approvisionnement des cantines de Torodi',
      region: 'Tillabéri',
      activitesMois: 'Finalisation des travaux de raccordement solaire sur 3 écoles. Livraison de 15 tonnes de vivres locaux pour les cantines.',
      depensesMoisFcfa: 18500000,
      difficultesRencontrees: 'Retard de 4 jours sur la livraison des panneaux dû aux contraintes de transport.',
      mesuresCorrectives: 'Augmentation des équipes techniques locales d\'installation.',
      statutWorkflow: 'VISE_DREN',
      dateSoumission: '2026-03-25',
      visaDrenDate: '2026-03-27',
      visaDrenSignataire: 'M. Seydou Seyni (DREN Tillabéri)'
    },
    {
      id: 'RAP-PPP-2026-03-02',
      mois: 'Mars 2026',
      conventionId: 'PPP-2026-002',
      codeConvention: 'CONV-DPPP-RSE-02',
      partenaireNom: 'Consortium Télécoms RSE',
      titreProjet: 'Formation de 60 enseignantes aux logiciels éducatifs et livraison des tablettes à Niamey',
      region: 'Niamey',
      activitesMois: 'Session de formation pédagogique intensive de 5 jours. Dotation de 120 tablettes solaires au Collège Mariama.',
      depensesMoisFcfa: 14200000,
      difficultesRencontrees: 'Néant.',
      mesuresCorrectives: 'Poursuite du déploiement selon planning initial homologué.',
      statutWorkflow: 'VALIDE_DPPP',
      dateSoumission: '2026-03-22',
      visaDrenDate: '2026-03-24',
      visaDrenSignataire: 'Mme Aïssata Garba (DREN Niamey)',
      visaDpppDate: '2026-03-28',
      visaDpppSignataire: 'M. Mamane Sani (Directeur PPP MEN)'
    },
    {
      id: 'RAP-PPP-2026-03-03',
      mois: 'Mars 2026',
      conventionId: 'PPP-2026-003',
      codeConvention: 'CONV-DPPP-FOND-03',
      partenaireNom: 'Fondation BTP & Développement Sahel',
      titreProjet: 'Réception provisoire de 8 blocs de 3 classes en dur à Maradi',
      region: 'Maradi',
      activitesMois: 'Contrôle technique de conformité avec les services du génie civil scolaire. Remplacement complet des anciennes paillotes.',
      depensesMoisFcfa: 36000000,
      difficultesRencontrees: 'Approvisionnement en ciment résistant aux hautes températures du Sahel.',
      mesuresCorrectives: 'Validation d\'un fournisseur certifié par le laboratoire national d\'essais.',
      statutWorkflow: 'APPROUVE_SG',
      dateSoumission: '2026-03-20',
      visaDrenDate: '2026-03-22',
      visaDrenSignataire: 'Mme Aïchatou Garba (DREN Maradi)',
      visaDpppDate: '2026-03-25',
      visaDpppSignataire: 'M. Mamane Sani (Directeur PPP MEN)',
      visaApprobatifSgDate: '2026-03-29'
    }
  ];

  public static getConventions(): ConventionPartenariatPPP[] {
    const raw = localStorage.getItem(this.STORAGE_CONVENTIONS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_CONVENTIONS, JSON.stringify(this.conventionsInitiales));
    return this.conventionsInitiales;
  }

  public static ajouterConvention(conv: ConventionPartenariatPPP): void {
    const list = this.getConventions();
    list.unshift(conv);
    localStorage.setItem(this.STORAGE_CONVENTIONS, JSON.stringify(list));
  }

  public static getRapportsMensuels(): RapportMensuelPPP[] {
    const raw = localStorage.getItem(this.STORAGE_RAPPORTS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_RAPPORTS, JSON.stringify(this.rapportsInitiaux));
    return this.rapportsInitiaux;
  }

  public static soumettreRapportMensuel(rap: RapportMensuelPPP): void {
    const list = this.getRapportsMensuels();
    list.unshift(rap);
    localStorage.setItem(this.STORAGE_RAPPORTS, JSON.stringify(list));
  }

  public static avancerWorkflowRapport(
    rapportId: string,
    signataireNom: string,
    role: string
  ): RapportMensuelPPP | null {
    const list = this.getRapportsMensuels();
    const target = list.find((r) => r.id === rapportId);
    if (!target) return null;

    const dateAujourdhui = new Date().toISOString().split('T')[0];

    if (target.statutWorkflow === 'SOUMIS_ONG') {
      target.statutWorkflow = 'VISE_DREN';
      target.visaDrenDate = dateAujourdhui;
      target.visaDrenSignataire = `${signataireNom} (${role})`;
    } else if (target.statutWorkflow === 'VISE_DREN') {
      target.statutWorkflow = 'VALIDE_DPPP';
      target.visaDpppDate = dateAujourdhui;
      target.visaDpppSignataire = `${signataireNom} (Direction PPP)`;
    } else if (target.statutWorkflow === 'VALIDE_DPPP') {
      target.statutWorkflow = 'APPROUVE_SG';
      target.visaApprobatifSgDate = dateAujourdhui;
    }

    localStorage.setItem(this.STORAGE_RAPPORTS, JSON.stringify(list));
    return target;
  }

  public static getStatistiquesConsolidees(): StatistiqueConsolideePPP {
    const conventions = this.getConventions();
    const rapports = this.getRapportsMensuels();

    const montantEngage = conventions.reduce((sum, c) => sum + c.montantTotalFcfa, 0);
    const montantDecaisse = conventions.reduce((sum, c) => sum + c.montantDecaisseFcfa, 0);
    const totalEleves = conventions.reduce((sum, c) => sum + c.impactSocioEducatif.elevesBeneficiairesDirects, 0);
    
    // Etablissements uniques
    const etabsSet = new Set<string>();
    conventions.forEach((c) => c.etablissementsBeneficiaires.forEach((e) => etabsSet.add(e)));

    return {
      totalConventionsActives: conventions.filter((c) => c.statutConvention === 'SIGNEE_ACTIVE').length,
      montantTotalEngageFcfa: montantEngage,
      montantTotalDecaisseFcfa: montantDecaisse,
      tauxDecaissementMoyenPct: montantEngage > 0 ? Math.round((montantDecaisse / montantEngage) * 100) : 0,
      totalElevesImpactes: totalEleves,
      nombreEtablissementsBeneficiaires: etabsSet.size,
      rapportsMensuelsEnAttenteVisa: rapports.filter((r) => r.statutWorkflow !== 'APPROUVE_SG').length
    };
  }

  private static tachesInitiales: TacheDelegationSuiviPPP[] = [
    {
      id: 'TSK-2026-001',
      codeTache: 'TSK-DPPP-TIL-01',
      conventionId: 'PPP-2026-001',
      codeConvention: 'CONV-DPPP-ONG-01',
      titreConvention: 'Programme Énergie Solaire & Cantines Scolaires en Milieu Rural',
      partenaireNom: 'Plan International Niger',
      intituleTache: 'Audit technique in situ des forages solaires et des stocks vivriers à Torodi',
      descriptionMission: 'Se rendre au CEG 2 Torodi pour inspecter les panneaux solaires, la pompe immergée et vérifier la qualité du stockage des denrées alimentaires de la cantine scolaire.',
      agentSubordonneNom: 'M. Idrissa Moussa',
      agentSubordonneRole: 'Chef Division Suivi Technique DPPP / Point Focal Tillabéri',
      superieurHierarchiqueNom: 'M. Mamane Sani (Directeur DPPP)',
      dateDelegation: '2026-03-10',
      echeanceDate: '2026-03-28',
      priorite: 'HAUTE',
      statut: 'RAPPORT_SOUMIS',
      livrableAttendu: 'Procès-verbal de réception technique avec photographies géolocalisées et signature du COGES',
      rapportSoumisDate: '2026-03-24',
      rapportContenu: 'Mission effectuée le 22 mars 2026. Forage solaire opérationnel débit 4.2 m3/h. Stock cantine de 15 tonnes conforme aux normes sanitaires. Présence de 3 panneaux nécessitant un dépoussiérage accru.'
    },
    {
      id: 'TSK-2026-002',
      codeTache: 'TSK-DPPP-NIA-02',
      conventionId: 'PPP-2026-002',
      codeConvention: 'CONV-DPPP-RSE-02',
      titreConvention: 'Laboratoires Numériques et Connectivité pour Collèges de Filles',
      partenaireNom: 'Consortium Télécoms RSE (Airtel / Moov)',
      intituleTache: 'Vérification de l\'inventaire des 120 tablettes solaires au Collège Mariama',
      descriptionMission: 'Procéder au recollement des numéros de série, contrôle des logiciels pédagogiques préinstallés et signature du registre d\'émargement avec la principale de l\'établissement.',
      agentSubordonneNom: 'Mme Fatouma Saley',
      agentSubordonneRole: 'Ingénieure TICE · Division Innovation DPPP',
      superieurHierarchiqueNom: 'M. Mamane Sani (Directeur DPPP)',
      dateDelegation: '2026-03-15',
      echeanceDate: '2026-03-30',
      priorite: 'NORMALE',
      statut: 'VALIDEE_SUPERIEUR',
      livrableAttendu: 'Fiche d\'inventaire certifiée avec visa DREN Niamey et tampon de l\'établissement',
      rapportSoumisDate: '2026-03-25',
      rapportContenu: '120 tablettes vérifiées, inventoriées dans SIGEA MDM et remises à l\'équipe pédagogique. Session de prise en main réalisée auprès des 60 enseignantes.',
      visaSuperieurDate: '2026-03-27',
      visaSuperieurCommentaire: 'Excellent travail de déploiement et de traçabilité. Données injectées dans le catalogue central.',
      scoreQualiteExecution: 95
    },
    {
      id: 'TSK-2026-003',
      codeTache: 'TSK-DPPP-MAR-03',
      conventionId: 'PPP-2026-003',
      codeConvention: 'CONV-DPPP-FOND-03',
      titreConvention: 'Remplacement des Classes sous Paillote par des Modules Écologiques',
      partenaireNom: 'Fondation BTP & Développement Sahel',
      intituleTache: 'Contrôle de résistance et conformité du béton des 8 salles construites à Sabon Gari',
      descriptionMission: 'Superviser les tests de laboratoire sur les briques écologiques stabilisées et s\'assurer du respect des normes thermiques et parasismiques définies dans le cahier des charges DPPP.',
      agentSubordonneNom: 'M. Abdourahamane Boubacar',
      agentSubordonneRole: 'Ingénieur Génie Civil Scolaire · DPPP',
      superieurHierarchiqueNom: 'M. Mamane Sani (Directeur DPPP)',
      dateDelegation: '2026-03-20',
      echeanceDate: '2026-04-10',
      priorite: 'URGENTE',
      statut: 'EN_COURS',
      livrableAttendu: 'Rapport d\'expertise géotechnique et PV de conformité structurelle'
    }
  ];

  public static getTachesDelegation(): TacheDelegationSuiviPPP[] {
    const raw = localStorage.getItem(this.STORAGE_TACHES);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    localStorage.setItem(this.STORAGE_TACHES, JSON.stringify(this.tachesInitiales));
    return this.tachesInitiales;
  }

  public static creerTacheDelegation(tache: TacheDelegationSuiviPPP): void {
    const list = this.getTachesDelegation();
    list.unshift(tache);
    localStorage.setItem(this.STORAGE_TACHES, JSON.stringify(list));
  }

  public static soumettreRapportTache(id: string, rapportContenu: string): TacheDelegationSuiviPPP | null {
    const list = this.getTachesDelegation();
    const target = list.find((t) => t.id === id);
    if (!target) return null;

    target.statut = 'RAPPORT_SOUMIS';
    target.rapportSoumisDate = new Date().toISOString().split('T')[0];
    target.rapportContenu = rapportContenu;

    localStorage.setItem(this.STORAGE_TACHES, JSON.stringify(list));
    return target;
  }

  public static validerTacheHierarchie(
    id: string,
    superieurNom: string,
    visaCommentaire: string,
    score: number
  ): TacheDelegationSuiviPPP | null {
    const list = this.getTachesDelegation();
    const target = list.find((t) => t.id === id);
    if (!target) return null;

    target.statut = 'VALIDEE_SUPERIEUR';
    target.visaSuperieurDate = new Date().toISOString().split('T')[0];
    target.visaSuperieurCommentaire = visaCommentaire || `Validé conforme par ${superieurNom}`;
    target.scoreQualiteExecution = score;

    localStorage.setItem(this.STORAGE_TACHES, JSON.stringify(list));
    return target;
  }

  public static cloturerTache(id: string): TacheDelegationSuiviPPP | null {
    const list = this.getTachesDelegation();
    const target = list.find((t) => t.id === id);
    if (!target) return null;

    target.statut = 'CLOTUREE';
    localStorage.setItem(this.STORAGE_TACHES, JSON.stringify(list));
    return target;
  }
}
