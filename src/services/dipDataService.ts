/**
 * SIGEA-MEN Niger - Service Métier 'Direction de l'Inspection Pédagogique' (DIP)
 * Conforme au Décret N° 2021-349/PRN/MEN et au Guide National de l'Inspection Pédagogique (FORM_ICEP_01).
 * 
 * Sous-modules couverts :
 * 1. Suivi des Rapports de Visite de Classe & Grille Multicritères Officielle (/20)
 * 2. Programmation des Inspections par Circonscription (Tournées IEP & IPR)
 * 3. Base de Données Centralisée des Recommandations Pédagogiques Adressées aux Enseignants
 * 4. Synthèse & Indicateurs de Qualité Pédagogique pour la DRH et la DFIC
 */

import { AuditLogger } from './auditLogger';
import { CentralDataRegistryService } from './centralDataRegistryService';

export type MentionInspection = 'TRES_BIEN' | 'BIEN' | 'ASSEZ_BIEN' | 'PASSABLE' | 'INSUFFISANT';
export type AvisTitularisation = 'FAVORABLE_AVEC_FELICITATIONS' | 'FAVORABLE' | 'A_ENCOURAGER' | 'AJOURNE_CONTRE_VISITE';
export type StatutProgrammation = 'PLANIFIEE' | 'CONFIRMEE' | 'REALISEE' | 'REPORTEE';
export type StatutRecommandation = 'PRESCRITE' | 'EN_COURS_APPLICATION' | 'CONTRE_VISITE_VALIDEE' | 'NON_CONFORME';

export interface RapportVisiteClasse {
  id: string;
  codeRapport: string;
  dateVisite: string;
  enseignantMatricule: string;
  enseignantNom: string;
  statutEnseignant: 'TITULAIRE' | 'CONTRACTUEL' | 'STAGIAIRE_CAP';
  etablissement: string;
  circonscription: string;
  region: string;
  cycle: 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
  classeTenue: string;
  effectifPresents: number;
  discipline: string;
  titreLeçon: string;
  
  // Grille multicritères officielle (/20)
  notePreparationEcrite: number; // sur 4
  noteDemarcheDidactique: number; // sur 6
  noteClimatEtParticipation: number; // sur 4
  noteTenueCahiersEleves: number; // sur 3
  noteMaterielDidactique: number; // sur 3
  noteGlobale: number; // sur 20
  
  mention: MentionInspection;
  avisPromotionDRH: AvisTitularisation;
  pointsForts: string;
  pointsAmeliorer: string;
  recommandationsPrescrites: string[];
  inspecteurNom: string;
  inspecteurMatricule: string;
  signatureElectronique: string;
}

export interface TourneeInspectionProgrammee {
  id: string;
  codeMission: string;
  circonscription: string;
  region: string;
  inspecteurNom: string;
  dateDebut: string;
  dateFin: string;
  typeVisite: 'TITULARISATION_CAP' | 'AVANCEMENT_ECHELON' | 'VISITE_CONSEIL_DEBUTANT' | 'CONTRE_VISITE_REMEDIATION';
  quotaEnseignantsPrevus: number;
  enseignantsInspectesRealises: number;
  statut: StatutProgrammation;
  vehiculeOuLogistique: string;
  observations: string;
}

export interface RecommandationPedagogique {
  id: string;
  codeRecommandation: string;
  enseignantMatricule: string;
  enseignantNom: string;
  etablissement: string;
  circonscription: string;
  region: string;
  datePrescription: string;
  echeanceApplication: string;
  domaine: 'DIDACTIQUE_DISCIPLINE' | 'GESTION_CLASSE' | 'CORRECTION_CAHIERS' | 'PREPARATION_ECRITE' | 'EVALUATION_FORMATIVE';
  descriptionPrescription: string;
  urgence: 'IMPERATIF' | 'ELEVE' | 'RECOMMANDE';
  statut: StatutRecommandation;
  inspecteurAuteur: string;
  dateContreVisitePrevue?: string;
  resultatContreVisite?: string;
}

export class DIPDataService {
  private static readonly STORAGE_KEY_RAPPORTS = 'sigea_dip_rapports_v1';
  private static readonly STORAGE_KEY_PROGRAMMATION = 'sigea_dip_programmation_v1';
  private static readonly STORAGE_KEY_RECOMMANDATIONS = 'sigea_dip_recommandations_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // --- 1. RAPPORTS INITIAUX DE VISITE DE CLASSE ---
  private static readonly DEFAULT_RAPPORTS: RapportVisiteClasse[] = [
    {
      id: 'VIS-2026-001',
      codeRapport: 'FORM-ICEP-26-0014',
      dateVisite: '2026-03-24',
      enseignantMatricule: 'ENS-NIA-1428',
      enseignantNom: 'Mme Fatima Amadou',
      statutEnseignant: 'STAGIAIRE_CAP',
      etablissement: 'École Primaire Poudrière 1',
      circonscription: 'IEP Niamey II',
      region: 'Niamey',
      cycle: 'PRIMAIRE',
      classeTenue: 'CE1 (Effectif: 48)',
      effectifPresents: 46,
      discipline: 'Français (Lecture expliquée & phonétique)',
      titreLeçon: 'Les sons complexes [oin] et [ien] en contexte de conte traditionnel',
      notePreparationEcrite: 3.5,
      noteDemarcheDidactique: 5.5,
      noteClimatEtParticipation: 3.5,
      noteTenueCahiersEleves: 2.5,
      noteMaterielDidactique: 2.5,
      noteGlobale: 17.5,
      mention: 'TRES_BIEN',
      avisPromotionDRH: 'FAVORABLE_AVEC_FELICITATIONS',
      pointsForts: 'Excellente dynamique de classe, maîtrise pédagogique remarquable, sollicitation équilibrée filles/garçons.',
      pointsAmeliorer: 'Renforcer le temps de lecture individuelle pour les 4 élèves en difficulté phonologique.',
      recommandationsPrescrites: [
        'Organiser un coin lecture de remédiation quotidienne de 15 minutes',
        'Consigner les progrès individuels sur la fiche de suivi continu'
      ],
      inspecteurNom: 'M. Harouna Oumarou (Inspecteur IEP)',
      inspecteurMatricule: 'IEP-NIA-004',
      signatureElectronique: 'SHA256-DIP-VIS-0014-VALIDATED'
    },
    {
      id: 'VIS-2026-002',
      codeRapport: 'FORM-ICEP-26-0021',
      dateVisite: '2026-03-28',
      enseignantMatricule: 'ENS-MAR-0892',
      enseignantNom: 'M. Moussa Dan-Kande',
      statutEnseignant: 'CONTRACTUEL',
      etablissement: 'École Primaire Dan-Bao',
      circonscription: 'IEP Madarounfa',
      region: 'Maradi',
      cycle: 'PRIMAIRE',
      classeTenue: 'CM2 (Effectif: 54)',
      effectifPresents: 52,
      discipline: 'Mathématiques (Calcul des surfaces)',
      titreLeçon: 'Calcul de la superficie des parcelles agricoles trapézoïdales',
      notePreparationEcrite: 3.0,
      noteDemarcheDidactique: 4.5,
      noteClimatEtParticipation: 3.0,
      noteTenueCahiersEleves: 2.0,
      noteMaterielDidactique: 2.0,
      noteGlobale: 14.5,
      mention: 'BIEN',
      avisPromotionDRH: 'FAVORABLE',
      pointsForts: 'Lien direct et concret avec le contexte rural sahélien, élèves très motivés par la manipulation.',
      pointsAmeliorer: 'Rythme un peu rapide lors de l\'institutionnalisation de la formule mathématique.',
      recommandationsPrescrites: [
        'Faire récapituler la règle par plusieurs élèves avant de passer aux exercices écrits',
        'Veiller à la correction systématique des cahiers de devoirs du soir'
      ],
      inspecteurNom: 'Mme Halimatou Seyni (Inspectrice IEP)',
      inspecteurMatricule: 'IEP-MAR-012',
      signatureElectronique: 'SHA256-DIP-VIS-0021-VALIDATED'
    },
    {
      id: 'VIS-2026-003',
      codeRapport: 'FORM-ICEP-26-0035',
      dateVisite: '2026-04-02',
      enseignantMatricule: 'ENS-TIL-0544',
      enseignantNom: 'M. Boubacar Hama',
      statutEnseignant: 'CONTRACTUEL',
      etablissement: 'CEG Ouallam Centre',
      circonscription: 'IPR Tillabéri Sud',
      region: 'Tillabéri',
      cycle: 'COLLEGE',
      classeTenue: '4ème CEG (Effectif: 62)',
      effectifPresents: 58,
      discipline: 'Sciences Physiques (Circuit électrique en boucle)',
      titreLeçon: 'Montage de panneaux solaires élémentaires en série et en dérivation',
      notePreparationEcrite: 2.5,
      noteDemarcheDidactique: 3.5,
      noteClimatEtParticipation: 2.5,
      noteTenueCahiersEleves: 1.5,
      noteMaterielDidactique: 1.5,
      noteGlobale: 11.5,
      mention: 'PASSABLE',
      avisPromotionDRH: 'A_ENCOURAGER',
      pointsForts: 'Bonne volonté et sujet très pertinent pour le Sahel.',
      pointsAmeliorer: 'Cahiers des élèves peu soignés et corrections incomplètes. Effectif pléthorique mal canalisé lors des manipulations.',
      recommandationsPrescrites: [
        'Diviser la classe en sous-groupes de 6 élèves avec un chef d\'îlot responsable du matériel',
        'Mettre à jour immédiatement les 20 cahiers non corrigés du dernier trimestre'
      ],
      inspecteurNom: 'Dr. Maman Saley (Inspecteur Régional IPR)',
      inspecteurMatricule: 'IPR-TIL-002',
      signatureElectronique: 'SHA256-DIP-VIS-0035-VALIDATED'
    }
  ];

  // --- 2. PROGRAMMATION INITIALE DES TOURNÉES D'INSPECTION ---
  private static readonly DEFAULT_PROGRAMMATIONS: TourneeInspectionProgrammee[] = [
    {
      id: 'PROG-2026-01',
      codeMission: 'TOURN-IEP-NIA-03',
      circonscription: 'IEP Niamey I & II',
      region: 'Niamey',
      inspecteurNom: 'M. Harouna Oumarou (Chef de Mission)',
      dateDebut: '2026-04-14',
      dateFin: '2026-04-25',
      typeVisite: 'TITULARISATION_CAP',
      quotaEnseignantsPrevus: 25,
      enseignantsInspectesRealises: 18,
      statut: 'CONFIRMEE',
      vehiculeOuLogistique: 'Véhicule MEN DREN 01 avec dotation carburant Titre 2',
      observations: 'Priorité aux 15 stagiaires sortants de l\'ENI Niamey en attente de titularisation.'
    },
    {
      id: 'PROG-2026-02',
      codeMission: 'TOURN-IEP-MAR-05',
      circonscription: 'IEP Madarounfa & Guidan-Roumdji',
      region: 'Maradi',
      inspecteurNom: 'Mme Halimatou Seyni (Inspectrice IEP)',
      dateDebut: '2026-04-20',
      dateFin: '2026-05-08',
      typeVisite: 'AVANCEMENT_ECHELON',
      quotaEnseignantsPrevus: 35,
      enseignantsInspectesRealises: 0,
      statut: 'PLANIFIEE',
      vehiculeOuLogistique: '2 Motos tout-terrain pour accès aux écoles rurales isolées',
      observations: 'Vérification de l\'application des nouveaux manuels de mathématiques.'
    },
    {
      id: 'PROG-2026-03',
      codeMission: 'TOURN-IPR-TIL-02',
      circonscription: 'IPR Tillabéri Nord & ETA',
      region: 'Tillabéri',
      inspecteurNom: 'Dr. Maman Saley (IPR Sciences)',
      dateDebut: '2026-04-10',
      dateFin: '2026-04-22',
      typeVisite: 'VISITE_CONSEIL_DEBUTANT',
      quotaEnseignantsPrevus: 20,
      enseignantsInspectesRealises: 12,
      statut: 'CONFIRMEE',
      vehiculeOuLogistique: 'Escorte sécurisée mixte DREN-FDS pour les sites de Filingué et Ouallam',
      observations: 'Accompagnement pédagogique des enseignants opérant dans les Espaces Temporaires (ETA).'
    },
    {
      id: 'PROG-2026-04',
      codeMission: 'TOURN-IEP-ZIN-04',
      circonscription: 'IEP Mirriah & Gouré',
      region: 'Zinder',
      inspecteurNom: 'M. Moustapha Dan Innoussa',
      dateDebut: '2026-05-02',
      dateFin: '2026-05-18',
      typeVisite: 'CONTRE_VISITE_REMEDIATION',
      quotaEnseignantsPrevus: 15,
      enseignantsInspectesRealises: 0,
      statut: 'PLANIFIEE',
      vehiculeOuLogistique: 'Véhicule 4x4 DREN Zinder',
      observations: 'Contrôle de levée des réserves pédagogiques pour 15 enseignants contractuels.'
    }
  ];

  // --- 3. BASE DE DONNÉES CENTRALISÉE DES RECOMMANDATIONS PÉDAGOGIQUES ---
  private static readonly DEFAULT_RECOMMANDATIONS: RecommandationPedagogique[] = [
    {
      id: 'REC-2026-001',
      codeRecommandation: 'REC-DID-NIA-014',
      enseignantMatricule: 'ENS-NIA-1428',
      enseignantNom: 'Mme Fatima Amadou',
      etablissement: 'École Primaire Poudrière 1',
      circonscription: 'IEP Niamey II',
      region: 'Niamey',
      datePrescription: '2026-03-24',
      echeanceApplication: '2026-04-30',
      domaine: 'DIDACTIQUE_DISCIPLINE',
      descriptionPrescription: 'Mettre en place un créneau quotidien de 15 minutes pour le renforcement phonétique individualisé des élèves lents en lecture.',
      urgence: 'RECOMMANDE',
      statut: 'EN_COURS_APPLICATION',
      inspecteurAuteur: 'M. Harouna Oumarou (Inspecteur IEP)',
      dateContreVisitePrevue: '2026-05-12'
    },
    {
      id: 'REC-2026-002',
      codeRecommandation: 'REC-CAH-TIL-035',
      enseignantMatricule: 'ENS-TIL-0544',
      enseignantNom: 'M. Boubacar Hama',
      etablissement: 'CEG Ouallam Centre',
      circonscription: 'IPR Tillabéri Sud',
      region: 'Tillabéri',
      datePrescription: '2026-04-02',
      echeanceApplication: '2026-04-20',
      domaine: 'CORRECTION_CAHIERS',
      descriptionPrescription: 'Procéder à la correction intégrale et détaillée des cahiers d\'exercices de sciences physiques avec annotations constructives.',
      urgence: 'IMPERATIF',
      statut: 'PRESCRITE',
      inspecteurAuteur: 'Dr. Maman Saley (Inspecteur Régional IPR)',
      dateContreVisitePrevue: '2026-04-25'
    },
    {
      id: 'REC-2026-003',
      codeRecommandation: 'REC-GES-MAR-008',
      enseignantMatricule: 'ENS-MAR-0892',
      enseignantNom: 'M. Moussa Dan-Kande',
      etablissement: 'École Primaire Dan-Bao',
      circonscription: 'IEP Madarounfa',
      region: 'Maradi',
      datePrescription: '2026-03-28',
      echeanceApplication: '2026-05-15',
      domaine: 'EVALUATION_FORMATIVE',
      descriptionPrescription: 'Intégrer systématiquement une phase de formalisation écrite de la règle mathématique avant les devoirs individuels.',
      urgence: 'ELEVE',
      statut: 'EN_COURS_APPLICATION',
      inspecteurAuteur: 'Mme Halimatou Seyni (Inspectrice IEP)',
      dateContreVisitePrevue: '2026-05-20'
    },
    {
      id: 'REC-2026-004',
      codeRecommandation: 'REC-PRE-DOS-002',
      enseignantMatricule: 'ENS-DOS-0311',
      enseignantNom: 'M. Issaka Mamane',
      etablissement: 'École Centrale Dosso 2',
      circonscription: 'IEP Dosso Commune',
      region: 'Dosso',
      datePrescription: '2026-02-15',
      echeanceApplication: '2026-03-15',
      domaine: 'PREPARATION_ECRITE',
      descriptionPrescription: 'Tenir un cahier journal de classe hebdomadaire rigoureux avec indication précise des compétences APC visées.',
      urgence: 'IMPERATIF',
      statut: 'CONTRE_VISITE_VALIDEE',
      inspecteurAuteur: 'M. Ali Djibo (Inspecteur Principal)',
      dateContreVisitePrevue: '2026-03-20',
      resultatContreVisite: 'Levée complète des réserves. Cahier journal parfaitement tenu et conforme aux standards APC.'
    }
  ];

  public static subscribe(listener: () => void): () => void {
    this.LISTENERS.push(listener);
    return () => {
      const idx = this.LISTENERS.indexOf(listener);
      if (idx !== -1) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notify(): void {
    this.LISTENERS.forEach(cb => {
      try { cb(); } catch (e) { console.error(e); }
    });
  }

  // --- GETTERS ---
  public static getRapports(): RapportVisiteClasse[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_RAPPORTS);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_RAPPORTS, JSON.stringify(this.DEFAULT_RAPPORTS));
      return this.DEFAULT_RAPPORTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_RAPPORTS;
    }
  }

  public static getProgrammations(): TourneeInspectionProgrammee[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_PROGRAMMATION);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_PROGRAMMATION, JSON.stringify(this.DEFAULT_PROGRAMMATIONS));
      return this.DEFAULT_PROGRAMMATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_PROGRAMMATIONS;
    }
  }

  public static getRecommandations(): RecommandationPedagogique[] {
    const raw = localStorage.getItem(this.STORAGE_KEY_RECOMMANDATIONS);
    if (!raw) {
      localStorage.setItem(this.STORAGE_KEY_RECOMMANDATIONS, JSON.stringify(this.DEFAULT_RECOMMANDATIONS));
      return this.DEFAULT_RECOMMANDATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return this.DEFAULT_RECOMMANDATIONS;
    }
  }

  // --- ACTIONS RAPPORTS D'INSPECTION ---
  public static enregistrerRapportVisite(
    rapport: Omit<RapportVisiteClasse, 'id' | 'codeRapport' | 'signatureElectronique'>,
    operateurNom: string
  ): RapportVisiteClasse {
    const list = this.getRapports();
    const id = `VIS-2026-${String(list.length + 1).padStart(3, '0')}`;
    const codeRapport = `FORM-ICEP-26-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const signatureElectronique = `SHA256-DIP-${Date.now()}-${codeRapport}`;

    const newRapport: RapportVisiteClasse = {
      ...rapport,
      id,
      codeRapport,
      signatureElectronique
    };

    list.unshift(newRapport);
    localStorage.setItem(this.STORAGE_KEY_RAPPORTS, JSON.stringify(list));

    // Si des recommandations ont été prescrites, les inscrire dans la base centralisée
    if (newRapport.recommandationsPrescrites && newRapport.recommandationsPrescrites.length > 0) {
      const recList = this.getRecommandations();
      newRapport.recommandationsPrescrites.forEach((desc, idx) => {
        const recId = `REC-2026-${String(recList.length + idx + 1).padStart(3, '0')}`;
        recList.unshift({
          id: recId,
          codeRecommandation: `REC-${newRapport.region.substring(0, 3).toUpperCase()}-${String(Math.floor(100 + Math.random() * 900))}`,
          enseignantMatricule: newRapport.enseignantMatricule,
          enseignantNom: newRapport.enseignantNom,
          etablissement: newRapport.etablissement,
          circonscription: newRapport.circonscription,
          region: newRapport.region,
          datePrescription: newRapport.dateVisite,
          echeanceApplication: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().substring(0, 10),
          domaine: 'DIDACTIQUE_DISCIPLINE',
          descriptionPrescription: desc,
          urgence: newRapport.noteGlobale < 12 ? 'IMPERATIF' : 'RECOMMANDE',
          statut: 'PRESCRITE',
          inspecteurAuteur: newRapport.inspecteurNom
        });
      });
      localStorage.setItem(this.STORAGE_KEY_RECOMMANDATIONS, JSON.stringify(recList));
    }

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DIP_RAPPORT_VISITE_CLASSE_ENREGISTRE',
      entite: 'RAPPORT_VISITE_CLASSE',
      entiteId: id,
      baseLegaleConcernee: 'FORM_ICEP_01 & Décret N° 2021-349/PRN/MEN',
      signatureElectronique,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: {
        enseignant: newRapport.enseignantNom,
        noteGlobale: newRapport.noteGlobale,
        mention: newRapport.mention,
        avisPromotionDRH: newRapport.avisPromotionDRH
      }
    });

    this.notify();
    return newRapport;
  }

  // --- ACTIONS PROGRAMMATION DES TOURNÉES ---
  public static planifierTournee(
    mission: Omit<TourneeInspectionProgrammee, 'id' | 'codeMission'>,
    operateurNom: string
  ): TourneeInspectionProgrammee {
    const list = this.getProgrammations();
    const id = `PROG-2026-${String(list.length + 1).padStart(2, '0')}`;
    const codeMission = `TOURN-${mission.region.substring(0, 3).toUpperCase()}-${String(list.length + 1).padStart(2, '0')}`;

    const newMission: TourneeInspectionProgrammee = {
      ...mission,
      id,
      codeMission
    };

    list.unshift(newMission);
    localStorage.setItem(this.STORAGE_KEY_PROGRAMMATION, JSON.stringify(list));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DIP_TOURNEE_INSPECTION_PLANIFIEE',
      entite: 'TOURNEE_INSPECTION_PROGRAMMEE',
      entiteId: id,
      baseLegaleConcernee: 'Plan Annuel National d\'Inspection Pédagogique DIP',
      signatureElectronique: `SHA256-${Date.now()}-TOURN-${id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { mission: codeMission, circo: newMission.circonscription, quota: newMission.quotaEnseignantsPrevus }
    });

    this.notify();
    return newMission;
  }

  // --- ACTIONS BASE DES RECOMMANDATIONS ---
  public static ajouterRecommandation(
    rec: Omit<RecommandationPedagogique, 'id' | 'codeRecommandation'>,
    operateurNom: string
  ): RecommandationPedagogique {
    const list = this.getRecommandations();
    const id = `REC-2026-${String(list.length + 1).padStart(3, '0')}`;
    const code = `REC-${rec.region.substring(0, 3).toUpperCase()}-${String(list.length + 1).padStart(3, '0')}`;

    const newRec: RecommandationPedagogique = {
      ...rec,
      id,
      codeRecommandation: code
    };

    list.unshift(newRec);
    localStorage.setItem(this.STORAGE_KEY_RECOMMANDATIONS, JSON.stringify(list));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DIP_RECOMMANDATION_PEDAGOGIQUE_CREEE',
      entite: 'RECOMMANDATION_PEDAGOGIQUE',
      entiteId: id,
      baseLegaleConcernee: 'Guide National de Remédiation Pédagogique DIP',
      signatureElectronique: `SHA256-${Date.now()}-REC-${id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { enseignant: newRec.enseignantNom, prescription: newRec.descriptionPrescription }
    });

    this.notify();
    return newRec;
  }

  public static mettreAJourStatutRecommandation(
    id: string,
    statut: StatutRecommandation,
    resultatContreVisite: string | undefined,
    operateurNom: string
  ): void {
    const list = this.getRecommandations().map(r => {
      if (r.id === id) {
        return {
          ...r,
          statut,
          resultatContreVisite: resultatContreVisite || r.resultatContreVisite
        };
      }
      return r;
    });

    localStorage.setItem(this.STORAGE_KEY_RECOMMANDATIONS, JSON.stringify(list));

    AuditLogger.log({
      login: operateurNom,
      role: 'ROLE_DIR_TECH',
      action: 'DIP_RECOMMANDATION_STATUT_MIS_A_JOUR',
      entite: 'RECOMMANDATION_PEDAGOGIQUE',
      entiteId: id,
      baseLegaleConcernee: 'Suivi des Contre-Visites d\'Inspection DIP',
      signatureElectronique: `SHA256-${Date.now()}-REC-UPDATE-${id}`,
      statutValidation: 'VALIDE_DIRECTEUR',
      details: { statut, resultatContreVisite }
    });

    this.notify();
  }

  // --- STATISTIQUES CONSOLIDÉES ---
  public static getStatistiquesSynthese() {
    const rapports = this.getRapports();
    const progs = this.getProgrammations();
    const recs = this.getRecommandations();

    const moyenneNoteGlobale = rapports.length > 0
      ? Number((rapports.reduce((acc, r) => acc + r.noteGlobale, 0) / rapports.length).toFixed(1))
      : 14.5;

    const totalPrevus = progs.reduce((acc, p) => acc + p.quotaEnseignantsPrevus, 0);
    const totalRealises = progs.reduce((acc, p) => acc + p.enseignantsInspectesRealises, 0);

    const recsValidees = recs.filter(r => r.statut === 'CONTRE_VISITE_VALIDEE').length;
    const recsUrgentes = recs.filter(r => r.urgence === 'IMPERATIF').length;

    return {
      totalRapportsVisite: rapports.length,
      moyenneNoteGlobale,
      totalTourneesProgrammes: progs.length,
      tauxCouvertureTournees: totalPrevus > 0 ? Math.round((totalRealises / totalPrevus) * 100) : 68,
      totalRecommandations: recs.length,
      recommandationsValidees: recsValidees,
      recommandationsUrgentes: recsUrgentes,
      avisFavorablesTitularisation: rapports.filter(r => r.avisPromotionDRH.includes('FAVORABLE')).length
    };
  }
}
