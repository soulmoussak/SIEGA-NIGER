/**
 * SIGEA-MEN Niger - Service persistant de Messagerie Administrative & Notifications de Rapports
 * Stocke les messages internes en localStorage et permet l'injection automatique de liens
 * d'accès direct lors de la production de rapports périodiques et annuels par acteur.
 */

import { INITIAL_INTERNAL_MESSAGES } from '../data/messagerieData';
import { InternalMessage } from '../types/messagerie';
import { HierarchyLevel, SIRole } from '../types/sigea';

const STORAGE_KEY = 'SIGEA_MESSAGERIE_MESSAGES_V5';

export interface AutomatedReportNoticeInput {
  reportId: string;
  reportTitle: string;
  periodicityLabel: string;
  academicYear: string;
  targetActorName: string;
  targetActorRole: SIRole;
  targetActorLevel: HierarchyLevel;
  targetStructure: string;
  deadlineIso: string;
  senderName?: string;
  senderRole?: SIRole;
  senderStructure?: string;
  isRevisionRequest?: boolean;
  committeeComment?: string;
}

export class MessagerieStorageService {
  private static emitUpdated(detail?: Record<string, unknown>) {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('sigea:messagerie_updated', { detail }));
    }
  }

  public static getMessages(): InternalMessage[] {
    if (typeof localStorage === 'undefined') {
      return [...INITIAL_INTERNAL_MESSAGES];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback initial seed
    }
    return [...INITIAL_INTERNAL_MESSAGES];
  }

  public static saveMessages(messages: InternalMessage[]): void {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      } catch {
        // Ignore quota errors cleanly
      }
    }
    this.emitUpdated({ count: messages.length });
  }

  public static addMessage(message: InternalMessage): InternalMessage[] {
    const current = this.getMessages();
    const updated = [message, ...current];
    this.saveMessages(updated);
    return updated;
  }

  public static signReceipt(
    messageId: string,
    signerRoleLabel: string,
    signatureHash: string
  ): InternalMessage[] {
    const current = this.getMessages();
    const updated = current.map((m) => {
      if (m.id !== messageId) return m;
      return {
        ...m,
        accusesReception: [
          ...m.accusesReception,
          {
            destinataireRole: signerRoleLabel,
            dateAccuse: new Date().toISOString(),
            signatureHash
          }
        ],
        statutTransmission: 'RECU' as const
      };
    });
    this.saveMessages(updated);
    return updated;
  }

  public static markAsRead(messageId: string): InternalMessage[] {
    const current = this.getMessages();
    const nowIso = new Date().toISOString();
    const updated = current.map((m) => {
      if (m.id !== messageId) return m;
      return {
        ...m,
        destinataires: m.destinataires.map((d) => ({
          ...d,
          estLu: true,
          dateLecture: d.dateLecture || nowIso
        }))
      };
    });
    this.saveMessages(updated);
    return updated;
  }

  /**
   * Envoie automatiquement un message dans la boîte de messagerie de l'acteur concerné
   * avec un lien direct vers le rapport généré pour avis, mise à jour Word et validation
   * avant transmission au Comité National des Rapports.
   */
  public static sendAutomatedReportLinkNotification(
    input: AutomatedReportNoticeInput
  ): InternalMessage {
    const now = new Date();
    const randSuffix = Math.floor(1000 + Math.random() * 9000);
    const deadlineFormatted = new Date(input.deadlineIso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const isRevision = Boolean(input.isRevisionRequest);
    const msg: InternalMessage = {
      id: `MSG-AUTO-RAP-${now.getTime()}-${randSuffix}`,
      referenceOfficielle: `MEN/COMITE-RAP/${input.academicYear}/${randSuffix}`,
      expediteurId: 'COMITE-NATIONAL-RAPPORTS',
      expediteurNom: input.senderName || 'Comité Chargé des Rapports Nationaux & SG',
      expediteurRole: input.senderRole || 'ROLE_SG',
      expediteurNiveau: 2,
      expediteurStructure:
        input.senderStructure || 'Secrétariat Général · Comité des Rapports Nationaux MEN',
      destinataires: [
        {
          role: input.targetActorRole,
          niveau: input.targetActorLevel,
          nomStructure: `${input.targetActorName} — ${input.targetStructure}`,
          estLu: false
        }
      ],
      priorite: isRevision ? 'TRES_URGENT' : 'URGENT',
      categorie: isRevision ? 'DEMANDE_EXPLICATION' : 'BORDEREAU_ENVOI',
      objet: isRevision
        ? `[COMPLÉMENT REQUIS] Révision attendue : ${input.reportTitle}`
        : `[AVIS & VALIDATION] Rapport ${input.periodicityLabel} (${input.academicYear}) prêt pour révision Word`,
      corps: [
        `À l'attention de : ${input.targetActorName} (${input.targetStructure}).`,
        '',
        isRevision
          ? `Le Comité Chargé des Rapports Nationaux demande un complément d'analyse et une mise à jour de votre rapport (${input.reportId}).`
          : `Votre rapport ${input.periodicityLabel.toLowerCase()} pour l'année académique ${input.academicYear} a été généré automatiquement sur la base des données et activités produites par votre structure sur SIGEA-MEN.`,
        input.committeeComment ? `Observation du Comité : « ${input.committeeComment} »` : '',
        '',
        `Délai attribué de transmission et validation : ${deadlineFormatted}.`,
        `Action requise : Ouvrez le rapport via le lien direct ci-dessous pour consulter les chiffres agrégés, télécharger ou éditer la version MS Word (.docx), formuler votre avis/mise à jour et valider la transmission au Comité National.`
      ]
        .filter((line) => line !== undefined)
        .join('\n'),
      baseLegale: 'Titre X CCT V5.0 & Arrêté MEN portant Calendrier de Reporting National',
      piecesJointes: [
        {
          id: `PJ-${input.reportId}`,
          nom: `${input.reportId}_Version_Editable.docx`,
          taille: '284 Ko',
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          sha256Hash: `worm_${input.reportId.toLowerCase().replace(/[^a-z0-9]/g, '')}_${now.getTime().toString(16)}`,
          estScelle: true
        }
      ],
      dateEnvoi: now.toISOString(),
      estConfidentiel: false,
      estAccuseReceptionExige: true,
      accusesReception: [],
      statutTransmission: 'TRANSMIS',
      deadlineIso: input.deadlineIso,
      isAutomatedReportNotice: true,
      actionLink: {
        label: 'Ouvrir le rapport pour avis, mise à jour Word & validation',
        moduleId: 'RAPPORTS',
        subModuleId: 'rap_campagnes_auto',
        entityId: input.reportId
      }
    };

    this.addMessage(msg);
    return msg;
  }
}
