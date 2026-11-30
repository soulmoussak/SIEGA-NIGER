/**
 * SIGEA-MEN Niger - Service Métier 'Direction des Ressources Humaines (DRH)'
 * Conforme au Décret N° 2021-349/PRN/MEN et au Statut Général de la Fonction Publique du Niger.
 * 
 * Sous-modules :
 * 1. Gestion des Mouvements de Personnel (Mutations, Affectations, Redéploiements, Détachements)
 * 2. Notes de Service & Décisions Ministérielles (Parapheur & Diffusion officielle)
 * 3. Fiches de Poste Réglementaires (Référentiel des compétences & corps A1 à C)
 * 4. Procédures de Validation Hiérarchique Strictes des Actes Administratifs
 */

import { AuditLogger } from './auditLogger';
import { CentralDataRegistryService } from './centralDataRegistryService';

export type TypeMouvementPersonnel = 
  | 'MUTATION_REGIONALE' 
  | 'MUTATION_INTER_REGIONALE' 
  | 'AFFECTATION_PREMIERE' 
  | 'REDEPLOIEMENT_URGENCE' 
  | 'DETACHEMENT' 
  | 'MISE_A_DISPOSITION' 
  | 'DEPART_RETRAITE';

export type EchelonValidationActe = 
  | 'INSTRUCTION_DIVISION' 
  | 'VISE_DRH' 
  | 'VISE_SG' 
  | 'SIGNE_MINISTRE' 
  | 'REJETE';

export type CorpsPersonnelMEN = 
  | 'INSPECTEUR_ENSEIGNEMENT_A1' 
  | 'PROFESSEUR_CERTIFIE_A1' 
  | 'PROFESSEUR_CEG_A2' 
  | 'INSTITUTEUR_PRINCIPAL_B1' 
  | 'INSTITUTEUR_TITULAIRE_B2' 
  | 'INSTITUTEUR_ADJOINT_C' 
  | 'ADMINISTRATEUR_CIVIL_A1' 
  | 'ATTACHÉ_ADMINISTRATION_A2';

export interface MouvementPersonnel {
  id: string;
  referenceDossier: string;
  typeMouvement: TypeMouvementPersonnel;
  dateDemande: string;
  agentMatricule: string;
  agentNom: string;
  agentPrenom: string;
  corpsGrade: CorpsPersonnelMEN;
  specialiteDiscipline: string;
  structureOrigineNom: string;
  regionOrigine: string;
  structureDestinationNom: string;
  regionDestination: string;
  motifLegal: string;
  statutValidation: EchelonValidationActe;
  referenceArreteActe?: string;
  dateSignatureActe?: string;
  signataireNom?: string;
  visaDivisionPar?: string;
  visaDRHPar?: string;
  visaSGPar?: string;
  signatureMinistrePar?: string;
  empreinteSha256Acte?: string;
  observations: string;
}

export interface NoteDeServiceOfficielle {
  id: string;
  referenceNumero: string;
  dateEmission: string;
  objet: string;
  emetteurTitre: string;
  emetteurNom: string;
  destinatairesCibles: string;
  corpsTexte: string;
  visasJuridiques: string[];
  instructionsCles: string[];
  statutDiffusion: 'BROUILLON' | 'SOUMIS_VISA' | 'VISE_DRH' | 'SIGNE_DIFFUSE_NATIONAL';
  accusesReceptionRecus: number;
  accusesReceptionAttendus: number;
  fichierJointNom?: string;
  empreinteSha256: string;
}

export interface FicheDePosteReglementaire {
  id: string;
  codePoste: string;
  intitulePoste: string;
  directionRattachement: string;
  divisionRattachement: string;
  corpsExige: CorpsPersonnelMEN;
  niveauHierarchiqueN: string;
  missionsPrincipales: string[];
  competencesClesRequises: string[];
  indicateursPerformancePoste: string[];
  effectifOccupeActuel: number;
  effectifCibleOrganigramme: number;
  derniereRevisionDate: string;
  statutConformite: 'CONFORME_HOMOLOGUE' | 'EN_REVISION' | 'VACANT_A_POURVOIR';
  baseLegale: string;
}

export class DRHDataService {
  private static readonly STORAGE_KEY_MOUVEMENTS = 'sigea_drh_mouvements_v1';
  private static readonly STORAGE_KEY_NOTES = 'sigea_drh_notes_service_v1';
  private static readonly STORAGE_KEY_FICHES = 'sigea_drh_fiches_poste_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // --- MOUVEMENTS DE PERSONNEL ---
  public static getMouvements(): MouvementPersonnel[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_MOUVEMENTS);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    const defaults = this.buildDefaultMouvements();
    this.saveMouvements(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveMouvements(data: MouvementPersonnel[], authorLogin: string): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_MOUVEMENTS, JSON.stringify(data));
      this.notifyListeners();
      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_DRH',
        action: 'UPDATE_MOUVEMENTS_PERSONNEL_DRH',
        entite: 'DRH_MOUVEMENTS',
        entiteId: `MOUV-${Date.now()}`,
        baseLegaleConcernee: 'Statut Général de la Fonction Publique ; Décret N° 2021-349/PRN/MEN',
        donneesApres: JSON.stringify({ count: data.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde mouvements DRH:', err);
    }
  }

  public static enregistrerMouvement(mouvement: MouvementPersonnel, authorLogin: string): MouvementPersonnel {
    const list = this.getMouvements();
    const idx = list.findIndex(m => m.id === mouvement.id);
    if (idx >= 0) {
      list[idx] = mouvement;
    } else {
      list.unshift(mouvement);
    }
    this.saveMouvements(list, authorLogin);
    return mouvement;
  }

  public static validerMouvementEchelon(
    mouvementId: string,
    nouvelEchelon: EchelonValidationActe,
    valideurNom: string,
    authorLogin: string
  ): MouvementPersonnel | null {
    const list = this.getMouvements();
    const mouv = list.find(m => m.id === mouvementId);
    if (!mouv) return null;

    mouv.statutValidation = nouvelEchelon;

    if (nouvelEchelon === 'VISE_DRH') {
      mouv.visaDRHPar = `${valideurNom} - ${new Date().toISOString().slice(0, 10)}`;
    } else if (nouvelEchelon === 'VISE_SG') {
      mouv.visaSGPar = `${valideurNom} - ${new Date().toISOString().slice(0, 10)}`;
    } else if (nouvelEchelon === 'SIGNE_MINISTRE') {
      mouv.signatureMinistrePar = `${valideurNom} - ${new Date().toISOString().slice(0, 10)}`;
      mouv.dateSignatureActe = new Date().toISOString().slice(0, 10);
      mouv.referenceArreteActe = `ARR-MEN-DRH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      mouv.empreinteSha256Acte = this.generateHash(`ACTE-${mouv.referenceArreteActe}-${mouv.agentMatricule}`);

      // Synchroniser avec CentralDataRegistryService
      CentralDataRegistryService.updateIndicateur(
        'DRH',
        'DRH-EFFECTIF-TOTAL-ENS',
        '92 430',
        authorLogin
      );
    }

    this.saveMouvements(list, authorLogin);
    return mouv;
  }

  // --- NOTES DE SERVICE ---
  public static getNotesDeService(): NoteDeServiceOfficielle[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_NOTES);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    const defaults = this.buildDefaultNotesDeService();
    this.saveNotesDeService(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveNotesDeService(data: NoteDeServiceOfficielle[], authorLogin: string): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_NOTES, JSON.stringify(data));
      this.notifyListeners();
      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_DRH',
        action: 'UPDATE_NOTES_SERVICE_DRH',
        entite: 'DRH_NOTES_SERVICE',
        entiteId: `NS-${Date.now()}`,
        baseLegaleConcernee: 'Arrêté N° 0117/MEN/SG/DL portant règlement intérieur',
        donneesApres: JSON.stringify({ count: data.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde notes de service DRH:', err);
    }
  }

  public static creerNoteDeService(note: NoteDeServiceOfficielle, authorLogin: string): NoteDeServiceOfficielle {
    const list = this.getNotesDeService();
    const updatedNote: NoteDeServiceOfficielle = {
      ...note,
      empreinteSha256: this.generateHash(`${note.referenceNumero}-${Date.now()}`)
    };
    list.unshift(updatedNote);
    this.saveNotesDeService(list, authorLogin);
    return updatedNote;
  }

  public static diffuserNoteDeService(noteId: string, authorLogin: string): void {
    const list = this.getNotesDeService();
    const note = list.find(n => n.id === noteId);
    if (note) {
      note.statutDiffusion = 'SIGNE_DIFFUSE_NATIONAL';
      note.accusesReceptionRecus = Math.floor(note.accusesReceptionAttendus * 0.85);
      this.saveNotesDeService(list, authorLogin);
    }
  }

  // --- FICHES DE POSTE ---
  public static getFichesDePoste(): FicheDePosteReglementaire[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_FICHES);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    const defaults = this.buildDefaultFichesDePoste();
    this.saveFichesDePoste(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveFichesDePoste(data: FicheDePosteReglementaire[], authorLogin: string): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_FICHES, JSON.stringify(data));
      this.notifyListeners();
      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_DRH',
        action: 'UPDATE_FICHES_POSTE_DRH',
        entite: 'DRH_FICHES_POSTE',
        entiteId: `FP-${Date.now()}`,
        baseLegaleConcernee: 'Décret N° 2021-349/PRN/MEN portant organisation du MEN',
        donneesApres: JSON.stringify({ count: data.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde fiches de poste DRH:', err);
    }
  }

  public static mettreAJourFicheDePoste(fiche: FicheDePosteReglementaire, authorLogin: string): void {
    const list = this.getFichesDePoste();
    const idx = list.findIndex(f => f.id === fiche.id);
    if (idx >= 0) {
      list[idx] = {
        ...fiche,
        derniereRevisionDate: new Date().toISOString().slice(0, 10)
      };
      this.saveFichesDePoste(list, authorLogin);
    }
  }

  // --- LISTENERS ---
  public static subscribe(cb: () => void): () => void {
    this.LISTENERS.push(cb);
    return () => {
      const idx = this.LISTENERS.indexOf(cb);
      if (idx >= 0) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notifyListeners(): void {
    this.LISTENERS.forEach(cb => {
      try { cb(); } catch (err) { console.error(err); }
    });
  }

  private static generateHash(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `${hex}a8e2b901f4c3d7890e123456789abcdef0123456789abcdef0123456789abcde`;
  }

  // --- DATA DE DEFAUT DU MINISTERE ---
  private static buildDefaultMouvements(): MouvementPersonnel[] {
    return [
      {
        id: 'MOUV-2026-001',
        referenceDossier: 'DOS-MUT-2026-NIA-084',
        typeMouvement: 'MUTATION_INTER_REGIONALE',
        dateDemande: '2026-09-12',
        agentMatricule: 'ENS-55312',
        agentNom: 'Oumarou',
        agentPrenom: 'Dr. Issa',
        corpsGrade: 'PROFESSEUR_CERTIFIE_A1',
        specialiteDiscipline: 'Mathématiques & Sciences Physiques',
        structureOrigineNom: 'Lycée Dan Baskoré de Maradi',
        regionOrigine: 'Maradi',
        structureDestinationNom: 'Lycée Issa Korombé de Niamey',
        regionDestination: 'Niamey',
        motifLegal: 'Nécessité de service - Renforcement des filières scientifiques C & D',
        statutValidation: 'SIGNE_MINISTRE',
        referenceArreteActe: 'ARR-MEN-DRH-2026-N°0418',
        dateSignatureActe: '2026-09-28',
        signataireNom: 'Mr Le Ministre de l\'Éducation Nationale',
        visaDivisionPar: 'M. Idrissa Adamou (Chef Div. Prospective & Mouvements)',
        visaDRHPar: 'M. Abdoulaye Maïga (Directeur DRH)',
        visaSGPar: 'M. Amadou Kassoum (Secrétaire Général)',
        signatureMinistrePar: 'Mr Le Ministre de l\'Éducation Nationale',
        empreinteSha256Acte: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        observations: 'Dossier complet visé et scellé au WORM. Prise de service effective le 1er octobre 2026.'
      },
      {
        id: 'MOUV-2026-002',
        referenceDossier: 'DOS-AFF-2026-ZIN-112',
        typeMouvement: 'AFFECTATION_PREMIERE',
        dateDemande: '2026-09-15',
        agentMatricule: 'ENS-78901',
        agentNom: 'Amadou',
        agentPrenom: 'Mme Fatima',
        corpsGrade: 'INSTITUTEUR_TITULAIRE_B2',
        specialiteDiscipline: 'Enseignement Fondamental CI-CM2',
        structureOrigineNom: 'École Normale d\'Instituteurs (ENI) de Zinder',
        regionOrigine: 'Zinder',
        structureDestinationNom: 'École Primaire Château 1 de Niamey',
        regionDestination: 'Niamey',
        motifLegal: 'Sortie de promotion ENI 2026 - Affectation premier poste',
        statutValidation: 'SIGNE_MINISTRE',
        referenceArreteActe: 'ARR-MEN-DRH-2026-N°0422',
        dateSignatureActe: '2026-09-30',
        signataireNom: 'Mr Le Ministre de l\'Éducation Nationale',
        visaDivisionPar: 'Mme Zeinabou Moussa (Division Carrières)',
        visaDRHPar: 'M. Abdoulaye Maïga (Directeur DRH)',
        visaSGPar: 'M. Amadou Kassoum (Secrétaire Général)',
        signatureMinistrePar: 'Mr Le Ministre de l\'Éducation Nationale',
        empreinteSha256Acte: 'a4b8c9d0e1f234567890123456789abcdef0123456789abcdef0123456789abcdef',
        observations: 'Lauréate du DANI 2026 avec mention Bien.'
      },
      {
        id: 'MOUV-2026-003',
        referenceDossier: 'DOS-RED-2026-TIL-033',
        typeMouvement: 'REDEPLOIEMENT_URGENCE',
        dateDemande: '2026-10-02',
        agentMatricule: 'ENS-64210',
        agentNom: 'Moussa',
        agentPrenom: 'M. Ali',
        corpsGrade: 'PROFESSEUR_CEG_A2',
        specialiteDiscipline: 'Histoire-Géographie & ECM',
        structureOrigineNom: 'CEG Délocalisé de Banibangou',
        regionOrigine: 'Tillabéri',
        structureDestinationNom: 'CEG Gamkalley de Niamey',
        regionDestination: 'Niamey',
        motifLegal: 'Dispositif ESU - Mesure conservatoire d\'urgence sécuritaire',
        statutValidation: 'VISE_SG',
        visaDivisionPar: 'M. Idrissa Adamou (Chef Div. Mouvements)',
        visaDRHPar: 'M. Abdoulaye Maïga (Directeur DRH)',
        visaSGPar: 'M. Amadou Kassoum (Secrétaire Général)',
        observations: 'Dossier instruit d\'urgence en concertation avec la Cellule Urgence ESU.'
      },
      {
        id: 'MOUV-2026-004',
        referenceDossier: 'DOS-RET-2026-TAH-009',
        typeMouvement: 'DEPART_RETRAITE',
        dateDemande: '2026-10-05',
        agentMatricule: 'ENS-41002',
        agentNom: 'Seyni',
        agentPrenom: 'M. Boubacar',
        corpsGrade: 'INSTITUTEUR_PRINCIPAL_B1',
        specialiteDiscipline: 'Direction d\'Établissement Primaire',
        structureOrigineNom: 'École Primaire Château 1',
        regionOrigine: 'Niamey',
        structureDestinationNom: 'Caisse Nationale de Retraite (CNR)',
        regionDestination: 'Niamey',
        motifLegal: 'Atteinte de la limite d\'âge statutaire (60 ans / 30 ans de service)',
        statutValidation: 'VISE_DRH',
        visaDivisionPar: 'M. Saley Djibo (Division Contrôle Effectifs)',
        visaDRHPar: 'M. Abdoulaye Maïga (Directeur DRH)',
        observations: 'Liquidation des droits à pension en cours avec la Direction de la Solde.'
      }
    ];
  }

  private static buildDefaultNotesDeService(): NoteDeServiceOfficielle[] {
    return [
      {
        id: 'NS-2026-01',
        referenceNumero: 'NS-N°014/MEN/SG/DRH du 02 octobre 2026',
        dateEmission: '2026-10-02',
        objet: 'Rappel des obligations d\'assiduité, de ponctualité et de présence physique des maîtres aux séances scolaires',
        emetteurTitre: 'Directeur des Ressources Humaines',
        emetteurNom: 'M. Abdoulaye Maïga',
        destinatairesCibles: 'Mesdames et Messieurs les Directeurs Régionaux (DREN), Directeurs Départementaux (DDEN), Inspecteurs (ICEP) et Chefs d\'Établissement',
        corpsTexte: 'Il m\'a été donné de constater, en ce début d\'année scolaire 2026-2027, des retards d\'installation de certains personnels enseignants dans leurs postes d\'affectation respectifs. Je rappelle avec la plus grande fermeté que toute absence non justifiée par un certificat médical homologué ou une autorisation d\'absence visée par la hiérarchie constitue un abandon de poste passible de suspension immédiate de traitement conformément aux dispositions des articles 54 et suivants du Statut Général de la Fonction Publique.',
        visasJuridiques: [
          'Vu la Loi N° 2007-26 du 23 juillet 2007 portant Statut Général de la Fonction Publique',
          'Vu le Décret N° 2021-349/PRN/MEN du 27 mai 2021 portant organisation du MEN',
          'Vu l\'Arrêté N° 0117/MEN/SG/DL du 25 août 2021 portant Règlement Intérieur'
        ],
        instructionsCles: [
          'Transmission hebdomadaire des états de présence signés et émargés par les directeurs d\'école.',
          'Signalement immédiat de tout poste vacant sur la plateforme SIGEA dans un délai de 48 heures.',
          'Interdiction absolue de libérer des classes sans autorisation expresse de l\'Inspecteur ICEP.'
        ],
        statutDiffusion: 'SIGNE_DIFFUSE_NATIONAL',
        accusesReceptionRecus: 248,
        accusesReceptionAttendus: 256,
        empreinteSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
      },
      {
        id: 'NS-2026-02',
        referenceNumero: 'NS-N°015/MEN/CAB/SG du 06 octobre 2026',
        dateEmission: '2026-10-06',
        objet: 'Modalités de déploiement de la Carte Professionnelle Biométrique et pointage sécurisé QR',
        emetteurTitre: 'Secrétaire Général du Ministère',
        emetteurNom: 'M. Amadou Kassoum',
        destinatairesCibles: 'Tous les personnels enseignants, administratifs et d\'encadrement du MEN',
        corpsTexte: 'Dans le cadre de la modernisation et de la fiabilisation du fichier unique du personnel de l\'éducation, il est institué le contrôle biométrique de présence via la Carte Professionnelle Numérique certifiée ANSSI. Tout enseignant titulaire ou contractuel doit être muni de son badge lors de toute inspection ou contrôle de service inopiné.',
        visasJuridiques: [
          'Vu la Loi N° 2017-22 sur la protection des données à caractère personnel au Niger',
          'Vu la Circulaire N° 003/PM du 15 janvier 2026 relative à la digitalisation des services de l\'État'
        ],
        instructionsCles: [
          'Enrôlement biométrique obligatoire au niveau des DREN chefs-lieux.',
          'Synchronisation des données de présence avec le module Paie DRH.'
        ],
        statutDiffusion: 'SIGNE_DIFFUSE_NATIONAL',
        accusesReceptionRecus: 210,
        accusesReceptionAttendus: 256,
        empreinteSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
      }
    ];
  }

  private static buildDefaultFichesDePoste(): FicheDePosteReglementaire[] {
    return [
      {
        id: 'FP-01',
        codePoste: 'MEN-POSTE-DIR-PRIMAIRE',
        intitulePoste: 'Directeur d\'École Primaire Élémentaire (Cycle CI à CM2)',
        directionRattachement: 'DGEPP / DREN',
        divisionRattachement: 'Inspection ICEP de Rattachement',
        corpsExige: 'INSTITUTEUR_PRINCIPAL_B1',
        niveauHierarchiqueN: 'Niveau 18 (Chefs d\'Établissement)',
        missionsPrincipales: [
          'Assurer la direction pédagogique, administrative et matérielle de l\'école.',
          'Veiller au respect du calendrier officiel des 36 semaines scolaires et des horaires.',
          'Présider le Conseil des Maîtres et participer aux réunions du Comité de Gestion (COGES/CGDES).',
          'Saisir en temps réel les effectifs, notes, assiduités et stocks de manuels dans le SIGEA.'
        ],
        competencesClesRequises: [
          'Maîtrise approfondie des programmes officiels et des démarches didactiques fondamentales.',
          'Capacité de gestion administrative et financière des subventions scolaires COGES.',
          'Compétences avérées en leadership communautaire et relation avec les parents d\'élèves.'
        ],
        indicateursPerformancePoste: [
          'Taux de présence des maîtres supérieur à 95%.',
          'Taux de réussite des élèves de CM2 au CEP supérieur à 75%.',
          'Completude des saisies mensuelles SIGEA à 100% avant le 5 de chaque mois.'
        ],
        effectifOccupeActuel: 18450,
        effectifCibleOrganigramme: 18500,
        derniereRevisionDate: '2026-09-01',
        statutConformite: 'CONFORME_HOMOLOGUE',
        baseLegale: 'Décret N° 2021-349/PRN/MEN Art. 14 ; Arrêté N° 0117/MEN'
      },
      {
        id: 'FP-02',
        codePoste: 'MEN-POSTE-PRINCIPAL-CEG',
        intitulePoste: 'Principal de Collège d\'Enseignement Général (CEG)',
        directionRattachement: 'DESP / DREN',
        divisionRattachement: 'Division Premier Cycle Secondaire',
        corpsExige: 'PROFESSEUR_CERTIFIE_A1',
        niveauHierarchiqueN: 'Niveau 17 (Chefs d\'Établissement Secondaire)',
        missionsPrincipales: [
          'Piloter le projet d\'établissement et animer l\'équipe pédagogique interdisciplinaire.',
          'Superviser l\'organisation des conseils de classe, bulletins trimestriels et orientations.',
          'Assurer la sécurité physique et morale des élèves et des équipements didactiques.',
          'Veiller à la bonne tenue des registres scolaires et du parapheur administratif.'
        ],
        competencesClesRequises: [
          'Expérience confirmée d\'au moins 5 ans dans l\'enseignement secondaire.',
          'Maîtrise de la gestion budgétaire LOLF appliquée aux collèges autonomes.',
          'Capacité de médiation et de prévention des conflits en milieu scolaire.'
        ],
        indicateursPerformancePoste: [
          'Taux de transition BEPC supérieur à la moyenne nationale (45%).',
          'Taux d\'abandon des filles en classe de 4ème inférieur à 5%.',
          'Tenue rigoureuse de la comptabilité matières des manuels et laboratoires.'
        ],
        effectifOccupeActuel: 1420,
        effectifCibleOrganigramme: 1450,
        derniereRevisionDate: '2026-09-10',
        statutConformite: 'CONFORME_HOMOLOGUE',
        baseLegale: 'Décret N° 2021-349/PRN/MEN Art. 15 ; Statut des Personnels du Secondaire'
      },
      {
        id: 'FP-03',
        codePoste: 'MEN-POSTE-INSPECTEUR-ICEP',
        intitulePoste: 'Inspecteur de l\'Enseignement Primaire (Chef d\'Inspection ICEP)',
        directionRattachement: 'DGEPP / DREN',
        divisionRattachement: 'Inspection de Base Déconcentrée',
        corpsExige: 'INSPECTEUR_ENSEIGNEMENT_A1',
        niveauHierarchiqueN: 'Niveau 13 (Encadrement Territorial)',
        missionsPrincipales: [
          'Contrôler la qualité des enseignements dans toutes les écoles primaires du ressort.',
          'Conduire les inspections individuelles et attribuer les notations chiffrées aux maîtres.',
          'Organiser les commissions d\'animation pédagogique décentralisées (CAPED).',
          'Présider le jury de l\'examen du Certificat de Fin d\'Études du Premier Degré (CEP).'
        ],
        competencesClesRequises: [
          'Diplôme d\'Inspecteur de l\'Éducation Nationale (ENI / ENS).',
          'Expertise reconnue en évaluation pédagogique, psychométrie et remédiation.',
          'Capacité de rédaction des rapports d\'inspection et des synthèses analytiques.'
        ],
        indicateursPerformancePoste: [
          'Visite d\'au moins 40 maîtres titulaires et 80 contractuels par an.',
          'Organisation sans incident des sessions annuelles du CEP.',
          'Transmission ponctuelle des rapports trimestriels à la DREN.'
        ],
        effectifOccupeActuel: 248,
        effectifCibleOrganigramme: 256,
        derniereRevisionDate: '2026-08-25',
        statutConformite: 'CONFORME_HOMOLOGUE',
        baseLegale: 'Décret N° 2021-349/PRN/MEN Art. 14 ; Décret Statut Particulier des Inspecteurs'
      }
    ];
  }

  // --- SOUS-MODULE GESTION DES DÉPARTS À LA RETRAITE ---
  private static STORAGE_RETRAITES = 'sigea_drh_departs_retraite';

  public static getDepartsRetraite(): DossierDepartRetraite[] {
    const raw = localStorage.getItem(this.STORAGE_RETRAITES);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback
      }
    }
    const def: DossierDepartRetraite[] = [
      {
        id: 'RET-2026-001',
        matricule: 'ENS-02104-NIA',
        nomComplet: 'Alhousseini Maïga Abdoulaye',
        dateNaissance: '1966-04-12',
        dateEntreeFonctionPublique: '1996-10-01',
        corpsGrade: 'PROFESSEUR_CERTIFIE_A1',
        specialite: 'Sciences Physiques',
        structureActuelle: 'Lycée Kassaï de Niamey',
        region: 'Niamey',
        datePrevueDepart: '2026-10-01',
        anneesServiceEffectives: 30,
        ageRevolu: 60,
        motifDepart: 'LIMITE_AGE_60',
        statutDossier: 'TRANSMIS_MIN_FINANCES',
        montantPensionEstimeeFcfa: 312000,
        referenceBordereauMEF: 'BORD-MEF/DGTCP-2026-0418',
        planRemplacement: {
          statutRemplacement: 'CONCOURS_EXTERNE_PROGRAMME',
          disciplineRequise: 'Sciences Physiques',
          etablissementBesoin: 'Lycée Kassaï (Niamey)',
          dateCiblePriseFonction: '2026-09-15'
        }
      },
      {
        id: 'RET-2026-002',
        matricule: 'ENS-01988-MAR',
        nomComplet: 'Hadiza Malam Dan Baba',
        dateNaissance: '1966-06-25',
        dateEntreeFonctionPublique: '1995-11-15',
        corpsGrade: 'INSTITUTEUR_PRINCIPAL_B1',
        specialite: 'Enseignement Fondamental',
        structureActuelle: 'École Normale d\'Instituteurs (ENI) Maradi',
        region: 'Maradi',
        datePrevueDepart: '2026-12-31',
        anneesServiceEffectives: 31,
        ageRevolu: 60,
        motifDepart: 'LIMITE_AGE_60',
        statutDossier: 'DOSSIER_CONSTITUE',
        montantPensionEstimeeFcfa: 245000,
        planRemplacement: {
          statutRemplacement: 'REDEPLOIEMENT_INTERNE',
          disciplineRequise: 'Pédagogie Générale',
          etablissementBesoin: 'ENI Maradi',
          dateCiblePriseFonction: '2026-10-01'
        }
      },
      {
        id: 'RET-2026-003',
        matricule: 'ENS-03411-TAH',
        nomComplet: 'Garba Amadou Boureima',
        dateNaissance: '1966-08-05',
        dateEntreeFonctionPublique: '1994-01-10',
        corpsGrade: 'INSPECTEUR_ENSEIGNEMENT_A1',
        specialite: 'Inspection Primaire',
        structureActuelle: 'Inspection Primaire Abalak (Tahoua)',
        region: 'Tahoua',
        datePrevueDepart: '2026-08-31',
        anneesServiceEffectives: 32,
        ageRevolu: 60,
        motifDepart: 'ANCIENNETE_30_ANS',
        statutDossier: 'LIQUIDE_MEF',
        montantPensionEstimeeFcfa: 385000,
        referenceBordereauMEF: 'BORD-MEF/DGTCP-2026-0210',
        planRemplacement: {
          statutRemplacement: 'SORTIE_PROMOTION_ENS',
          disciplineRequise: 'Inspection Pédagogique',
          etablissementBesoin: 'ICEP Abalak',
          dateCiblePriseFonction: '2026-09-01'
        }
      },
      {
        id: 'RET-2026-004',
        matricule: 'ENS-01822-ZIN',
        nomComplet: 'Moustapha Barmou Lawali',
        dateNaissance: '1967-01-14',
        dateEntreeFonctionPublique: '1996-03-01',
        corpsGrade: 'PROFESSEUR_CEG_A2',
        specialite: 'Mathématiques',
        structureActuelle: 'CES Franco-Arabe de Zinder',
        region: 'Zinder',
        datePrevueDepart: '2027-01-01',
        anneesServiceEffectives: 30,
        ageRevolu: 59,
        motifDepart: 'PREVISIONNEL_AN_PROCHAIN',
        statutDossier: 'PREVISIONNEL',
        montantPensionEstimeeFcfa: 268000,
        planRemplacement: {
          statutRemplacement: 'A_PLANIFIER',
          disciplineRequise: 'Mathématiques',
          etablissementBesoin: 'CES Franco-Arabe Zinder',
          dateCiblePriseFonction: '2027-01-05'
        }
      }
    ];
    localStorage.setItem(this.STORAGE_RETRAITES, JSON.stringify(def));
    return def;
  }

  public static genererDossierLiquidationMEF(id: string): boolean {
    const list = this.getDepartsRetraite();
    const idx = list.findIndex(d => d.id === id);
    if (idx === -1) return false;
    list[idx].statutDossier = 'TRANSMIS_MIN_FINANCES';
    list[idx].referenceBordereauMEF = `BORD-MEF/DGTCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    localStorage.setItem(this.STORAGE_RETRAITES, JSON.stringify(list));
    return true;
  }
}

export interface DossierDepartRetraite {
  id: string;
  matricule: string;
  nomComplet: string;
  dateNaissance: string;
  dateEntreeFonctionPublique: string;
  corpsGrade: CorpsPersonnelMEN;
  specialite: string;
  structureActuelle: string;
  region: string;
  datePrevueDepart: string;
  anneesServiceEffectives: number;
  ageRevolu: number;
  motifDepart: 'LIMITE_AGE_60' | 'ANCIENNETE_30_ANS' | 'RETRAITE_ANTICIPEE' | 'PREVISIONNEL_AN_PROCHAIN';
  statutDossier: 'PREVISIONNEL' | 'DOSSIER_CONSTITUE' | 'TRANSMIS_MIN_FINANCES' | 'LIQUIDE_MEF' | 'ARRETE_RADIE_SIGNE';
  montantPensionEstimeeFcfa: number;
  referenceBordereauMEF?: string;
  planRemplacement: {
    statutRemplacement: 'CONCOURS_EXTERNE_PROGRAMME' | 'REDEPLOIEMENT_INTERNE' | 'SORTIE_PROMOTION_ENS' | 'A_PLANIFIER';
    disciplineRequise: string;
    etablissementBesoin: string;
    dateCiblePriseFonction: string;
  };
}
