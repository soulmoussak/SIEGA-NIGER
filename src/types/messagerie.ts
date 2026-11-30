/**
 * Types pour la Messagerie Administrative Interne Sécurisée
 * Ministère de l'Éducation Nationale du Niger (SIGEA-MEN)
 */

import { HierarchyLevel, SIRole } from './sigea';

export type MessagePriority = 'NORMAL' | 'URGENT' | 'TRES_URGENT' | 'SECRET_ETAT';
export type MessageCategory = 
  | 'INSTRUCTION_MINISTERIELLE'
  | 'NOTE_SERVICE'
  | 'BORDEREAU_ENVOI'
  | 'CIRCULAIRE'
  | 'DEMANDE_EXPLICATION'
  | 'RAPPORT_URGENT'
  | 'CONVOCATION'
  | 'COMMUNICATION_INTERNE';

export interface MessageAttachment {
  id: string;
  nom: string;
  taille: string;
  type: string;
  sha256Hash: string;
  estScelle: boolean;
}

export interface MessageActionLink {
  label: string;
  moduleId: string;
  subModuleId?: string;
  entityId?: string;
}

export interface InternalMessage {
  id: string;
  referenceOfficielle: string;
  expediteurId: string;
  expediteurNom: string;
  expediteurRole: SIRole;
  expediteurNiveau: HierarchyLevel;
  expediteurStructure: string;
  destinataires: {
    role: SIRole;
    niveau: HierarchyLevel;
    nomStructure: string;
    estLu: boolean;
    dateLecture?: string;
  }[];
  priorite: MessagePriority;
  categorie: MessageCategory;
  objet: string;
  corps: string;
  baseLegale: string;
  piecesJointes: MessageAttachment[];
  dateEnvoi: string;
  estConfidentiel: boolean;
  estAccuseReceptionExige: boolean;
  accusesReception: {
    destinataireRole: string;
    dateAccuse: string;
    signatureHash: string;
  }[];
  statutTransmission: 'TRANSMIS' | 'RECU' | 'EN_TRAITEMENT' | 'CLOTURE';
  actionLink?: MessageActionLink;
  deadlineIso?: string;
  isAutomatedReportNotice?: boolean;
}

