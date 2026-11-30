import { InternalMessage } from '../types/messagerie';

export const INITIAL_INTERNAL_MESSAGES: InternalMessage[] = [
  {
    id: 'MSG-2026-001',
    referenceOfficielle: 'CAB/MEN/INST/2026/0892',
    expediteurId: 'USER-001',
    expediteurNom: 'Mr Le Ministre de l\'Éducation Nationale',
    expediteurRole: 'ROLE_MINISTRE',
    expediteurNiveau: 0,
    expediteurStructure: 'Cabinet du Ministre de l\'Éducation Nationale',
    destinataires: [
      { role: 'ROLE_SG', niveau: 2, nomStructure: 'Secrétariat Général', estLu: true, dateLecture: '2026-09-24T08:15:00Z' },
      { role: 'ROLE_DREN', niveau: 9, nomStructure: 'Toutes DRENs (8 Régions)', estLu: true, dateLecture: '2026-09-24T09:30:00Z' },
      { role: 'ROLE_DDEN', niveau: 12, nomStructure: 'Toutes DDENs (36 Départements)', estLu: false }
    ],
    priorite: 'TRES_URGENT',
    categorie: 'INSTRUCTION_MINISTERIELLE',
    objet: 'Instruction Ferme : Rentrée Scolaire 2026-2027 et Contrôle de Présence Immédiat',
    corps: 'En application des orientations gouvernementales et du Décret 2021-349/PRN/MEN, il est ordonné à l\'ensemble des Directeurs Régionaux (DREN) et Inspecteurs Pédagogiques de veiller à l\'effectivité de la rentrée sur tout le territoire national.\n\nChaque établissement doit procéder sans délai au pointage biométrique journalier et à la validation des listes d\'élèves conformément à la règle Art. 1.9 du CCT. Aucun élève ne doit être refoulé pour défaut d\'acte d\'état civil à la rentrée (l\'établissement doit délivrer le formulaire transitoire FORM_SCOL_ETAT_CIVIL).\n\nUn rapport de situation consolidé est attendu au Secrétariat Général chaque jour ouvré à 14h00 précises.',
    baseLegale: 'Décret 2021-349/PRN/MEN & Arrêté 0116/MEN/SG/DL',
    piecesJointes: [
      {
        id: 'PJ-001',
        nom: 'Circulaire_Rentree_2026_2027_Signee.pdf',
        taille: '1.2 Mo',
        type: 'application/pdf',
        sha256Hash: 'a89c47e8b10f27c36a495991b7852b8559d83b0c44298fc1c149afbf4c8996fb',
        estScelle: true
      },
      {
        id: 'PJ-002',
        nom: 'Calendrier_Officiel_Examens_Nationaux_2027.xlsx',
        taille: '450 Ko',
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        sha256Hash: 'c4e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b85',
        estScelle: true
      }
    ],
    dateEnvoi: '2026-09-24T08:00:00Z',
    estConfidentiel: false,
    estAccuseReceptionExige: true,
    accusesReception: [
      { destinataireRole: 'ROLE_SG', dateAccuse: '2026-09-24T08:16:12Z', signatureHash: '7f9a12c8e...f0b3' },
      { destinataireRole: 'ROLE_DREN (Niamey)', dateAccuse: '2026-09-24T09:32:05Z', signatureHash: '4d8e76a1c...b89e' },
      { destinataireRole: 'ROLE_DREN (Maradi)', dateAccuse: '2026-09-24T09:44:21Z', signatureHash: '9a3b61c7d...e201' }
    ],
    statutTransmission: 'EN_TRAITEMENT'
  },
  {
    id: 'MSG-2026-002',
    referenceOfficielle: 'SG/MEN/NOTE/2026/0412',
    expediteurId: 'USER-003',
    expediteurNom: 'Amadou Kassoum',
    expediteurRole: 'ROLE_SG',
    expediteurNiveau: 2,
    expediteurStructure: 'Secrétariat Général du MEN',
    destinataires: [
      { role: 'ROLE_DIR_TECH', niveau: 5, nomStructure: 'Direction des Ressources Humaines (DRH)', estLu: true, dateLecture: '2026-09-25T07:10:00Z' },
      { role: 'ROLE_DREN', niveau: 9, nomStructure: 'DREN Maradi & Zinder', estLu: true, dateLecture: '2026-09-25T07:45:00Z' }
    ],
    priorite: 'URGENT',
    categorie: 'NOTE_SERVICE',
    objet: 'Déploiement Prioritaire de 4 500 Enseignants Contractuels - Règle STR 40:1',
    corps: 'Faisant suite aux conclusions du dernier Conseil de Cabinet et à l\'audit des ratios d\'encadrement pédagogique révélant un ratio de 59 élèves par enseignant dans les régions de Maradi et Zinder, il est prescrit d\'activer immédiatement le module WF_AFF_FONCT.\n\nLa priorité absolue doit être donnée aux écoles rurales à classe unique et aux zones d\'accueil des élèves déplacés (EiE). Les arrêtés de prise de service devront être visés dans un délai strict de 72 heures.',
    baseLegale: 'Arrêté 0116/MEN/SG/DL Art. 36 & Décret 2016-075/PRN/MEN',
    piecesJointes: [
      {
        id: 'PJ-003',
        nom: 'Repartition_Contingent_4500_Enseignants.xlsx',
        taille: '820 Ko',
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        sha256Hash: '5e8b10f27c36a495991b7852b8559d83b0c44298fc1c149afbf4c8996fba89c4',
        estScelle: true
      }
    ],
    dateEnvoi: '2026-09-25T06:45:00Z',
    estConfidentiel: false,
    estAccuseReceptionExige: true,
    accusesReception: [
      { destinataireRole: 'ROLE_DIR_TECH (DRH)', dateAccuse: '2026-09-25T07:12:00Z', signatureHash: '2b4c6e8a0...1f3d' }
    ],
    statutTransmission: 'TRANSMIS'
  },
  {
    id: 'MSG-2026-003',
    referenceOfficielle: 'DREN/TIL/SEC/2026/0128',
    expediteurId: 'USER-010',
    expediteurNom: 'M. Ibrahim Oumarou',
    expediteurRole: 'ROLE_DREN',
    expediteurNiveau: 9,
    expediteurStructure: 'Direction Régionale de Tillabéri (DREN)',
    destinataires: [
      { role: 'ROLE_SG', niveau: 2, nomStructure: 'Secrétariat Général', estLu: true, dateLecture: '2026-09-25T07:20:00Z' },
      { role: 'ROLE_CABINET', niveau: 1, nomStructure: 'Point Focal Crises & EiE (Cabinet)', estLu: true, dateLecture: '2026-09-25T07:22:00Z' }
    ],
    priorite: 'TRES_URGENT',
    categorie: 'RAPPORT_URGENT',
    objet: 'Rapport Sécuritaire : Réouverture de 4 Établissements Scolaires Sécurisés dans le Département d\'Ouallam',
    corps: 'Monsieur le Secrétaire Général, j\'ai l\'honneur de vous rendre compte de la réouverture effective ce matin de 4 écoles primaires dans le département d\'Ouallam, après sécurisation complète par les Forces de Défense et de Sécurité (FDS).\n\nEffectif réintégré : 842 élèves dont 415 filles. Des kits d\'urgence scolaire et des vivres pour cantine d\'urgence (PAM/MEN) ont été acheminés avec succès. Le système SIGEA a été réactivé en mode synchronisation asynchrone sécurisée.',
    baseLegale: 'Arrêté 0117 Art. 4 & Titre I.10 CCT (Éducation en Situation d\'Urgence)',
    piecesJointes: [
      {
        id: 'PJ-004',
        nom: 'PV_Reouverture_Ecoles_Ouallam_Signe_FDS.pdf',
        taille: '2.4 Mo',
        type: 'application/pdf',
        sha256Hash: '7c36a495991b7852b8559d83b0c44298fc1c149afbf4c8996fba89c45e8b10f2',
        estScelle: true
      }
    ],
    dateEnvoi: '2026-09-25T07:05:00Z',
    estConfidentiel: false,
    estAccuseReceptionExige: true,
    accusesReception: [
      { destinataireRole: 'ROLE_SG', dateAccuse: '2026-09-25T07:21:15Z', signatureHash: '3c8e10f27...a959' }
    ],
    statutTransmission: 'RECU'
  },
  {
    id: 'MSG-2026-004',
    referenceOfficielle: 'IGS/MEN/CONF/2026/0073',
    expediteurId: 'USER-005',
    expediteurNom: 'Inspecteur Général Boureima',
    expediteurRole: 'ROLE_IGS',
    expediteurNiveau: 3,
    expediteurStructure: 'Inspection Générale des Services (IGS)',
    destinataires: [
      { role: 'ROLE_MINISTRE', niveau: 0, nomStructure: 'Ministre de l\'Éducation Nationale', estLu: true, dateLecture: '2026-09-24T18:00:00Z' },
      { role: 'ROLE_SG', niveau: 2, nomStructure: 'Secrétariat Général', estLu: true, dateLecture: '2026-09-24T18:05:00Z' }
    ],
    priorite: 'SECRET_ETAT',
    categorie: 'NOTE_SERVICE',
    objet: 'Audit Spécial Confidentiel : Conformité des Passations de Marchés Tables-Bancs et Bâti Scolaire',
    corps: 'À l\'attention exclusive de Monsieur le Ministre :\n\nL\'Inspection Générale des Services a finalisé l\'audit de conformité sur le programme de remplacement des classes paillotes dans la région de Dosso et Tahoua. L\'intégrité des données du MDM a permis de valider 98.6% des livraisons physiques. Deux cas d\'incohérences de bordereaux font l\'objet d\'une mise en demeure administrative conservatoire.',
    baseLegale: 'Décret 2021-349/PRN/MEN Art. 12 & Arrêté 0116 Art. 24',
    piecesJointes: [
      {
        id: 'PJ-005',
        nom: 'Rapport_Audit_IGS_Confidentiel_Chiffre.pdf',
        taille: '4.8 Mo',
        type: 'application/pdf',
        sha256Hash: '991b7852b8559d83b0c44298fc1c149afbf4c8996fba89c45e8b10f27c36a495',
        estScelle: true
      }
    ],
    dateEnvoi: '2026-09-24T17:30:00Z',
    estConfidentiel: true,
    estAccuseReceptionExige: true,
    accusesReception: [
      { destinataireRole: 'ROLE_MINISTRE', dateAccuse: '2026-09-24T18:02:10Z', signatureHash: 'ff8b10f27...7852' }
    ],
    statutTransmission: 'CLOTURE'
  }
];
