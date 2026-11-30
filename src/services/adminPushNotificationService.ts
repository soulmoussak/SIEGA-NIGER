/**
 * SIGEA-MEN Niger - Service Automatisé de Notifications Push Administrateur & Alertes Temps Réel
 * Alerte instantanément les acteurs clés lors de :
 * 1. Modifications de la chaîne d'approbation ministérielle (visa, seuil, transfert de compétence)
 * 2. Mises à jour, signatures ou abrogations des textes juridiques républicains
 * 3. Décisions budgétaires LOLF et franchissement d'alertes de conformité statutaire
 */

import { SIGEAUser, SIRole } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export interface AdminPushNotification {
  id: string;
  typeEvenement: 'CHAINE_APPROBATION' | 'TEXTE_JURIDIQUE' | 'BUDGET_REFORME' | 'CONFORMITE_STATUTAIRE' | 'AUDIT_SECURITE';
  titre: string;
  message: string;
  severite: 'INFO' | 'URGENT' | 'CRITIQUE_SOUVERAIN';
  destinatairesRoles: SIRole[];
  destinataireSpecifiqueMatricule?: string;
  lienModuleCible: string;
  dateEmission: string;
  estLue: boolean;
  declencheurAdmin: string;
  referenceDocumentaire?: string;
}

export type AdminPushListener = (notifications: AdminPushNotification[], nonLuesCount: number) => void;

export class AdminPushNotificationService {
  private static storageKey = 'SIGEA_ADMIN_PUSH_NOTIFICATIONS_V1';
  private static listeners: AdminPushListener[] = [];

  private static defaultPushNotifications: AdminPushNotification[] = [
    {
      id: 'PUSH-ADM-2026-001',
      typeEvenement: 'CHAINE_APPROBATION',
      titre: 'Chaîne d\'approbation modifiée : Circuit DEXCO / Examens et Concours',
      message: 'Suite à l\'arbitrage validé par Mr Le Ministre de l\'Éducation Nationale, l\'échelon intermédiaire DGE a été supprimé au profit d\'un reporting direct au SG. Gain de délai constaté : -4 jours.',
      severite: 'URGENT',
      destinatairesRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_TECH', 'ROLE_DG_ENSEIGNEMENTS'],
      lienModuleCible: 'ADMIN_PLATEFORME',
      dateEmission: new Date(Date.now() - 10 * 60000).toISOString(),
      estLue: false,
      declencheurAdmin: 'Secrétariat Général (M. Kassoum Amadou)',
      referenceDocumentaire: 'Arrêté N° 0385/MEN/SG'
    },
    {
      id: 'PUSH-ADM-2026-002',
      typeEvenement: 'TEXTE_JURIDIQUE',
      titre: 'Mise à jour en temps réel : Arrêté d\'organisation administrative publié',
      message: 'L\'Arrêté N° 0117/MEN/SG - Titre II (Organigramme et Démembrements) a fait l\'objet d\'une version révisée (v2.2) avec intégration de l\'empreinte WORM inaltérable.',
      severite: 'CRITIQUE_SOUVERAIN',
      destinatairesRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DREN', 'ROLE_DDEN', 'ROLE_DIR_DRH'],
      lienModuleCible: 'ADMIN_PLATEFORME',
      dateEmission: new Date(Date.now() - 35 * 60000).toISOString(),
      estLue: false,
      declencheurAdmin: 'Cellule Juridique & DG/MEN',
      referenceDocumentaire: 'Arrêté N° 0117/MEN/SG-v2.2'
    },
    {
      id: 'PUSH-ADM-2026-003',
      typeEvenement: 'BUDGET_REFORME',
      titre: 'Pilotage budgétaire LOLF : Économie nette constatée sur les redéploiements RH',
      message: 'Le redéploiement de 342 postes en zones rurales a généré un solde net créditeur de 249.6 Millions FCFA sur le Programme 021 de la Loi de Finances.',
      severite: 'INFO',
      destinatairesRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_DRFM'],
      lienModuleCible: 'ADMIN_PLATEFORME',
      dateEmission: new Date(Date.now() - 80 * 60000).toISOString(),
      estLue: false,
      declencheurAdmin: 'Direction DRFM (M. Mahamadou Sani)',
      referenceDocumentaire: 'Bordereau LOLF-021-ACT1'
    },
    {
      id: 'PUSH-ADM-2026-004',
      typeEvenement: 'CONFORMITE_STATUTAIRE',
      titre: 'Alerte statutaire : Incompatibilité de fonction ordonnateur/comptable régularisée',
      message: 'La décision modificative N° 0714/MEN/SG a séparé la régie d\'avances de cantines de l\'ordonnancement financier, restaurant la pleine conformité républicaine.',
      severite: 'URGENT',
      destinatairesRoles: ['ROLE_SG', 'ROLE_DIR_DRFM', 'ROLE_DIR_DRH'],
      lienModuleCible: 'ADMIN_PLATEFORME',
      dateEmission: new Date(Date.now() - 140 * 60000).toISOString(),
      estLue: true,
      declencheurAdmin: 'Contrôleur Financier de l\'État',
      referenceDocumentaire: 'Décision N° 0714/MEN/SG'
    }
  ];

  public static getNotifications(): AdminPushNotification[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Erreur lecture notifications admin push', e);
    }
    this.saveNotifications(this.defaultPushNotifications);
    return this.defaultPushNotifications;
  }

  public static saveNotifications(notifs: AdminPushNotification[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(notifs));
      this.notifyListeners();
    } catch (e) {
      console.error('Erreur sauvegarde notifications push', e);
    }
  }

  public static subscribe(listener: AdminPushListener): () => void {
    this.listeners.push(listener);
    const notifs = this.getNotifications();
    listener(notifs, notifs.filter(n => !n.estLue).length);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notifyListeners(): void {
    const notifs = this.getNotifications();
    const unread = notifs.filter(n => !n.estLue).length;
    this.listeners.forEach(l => l(notifs, unread));
  }

  public static async emettreNotificationPush(
    notif: Omit<AdminPushNotification, 'id' | 'dateEmission' | 'estLue'>,
    emetteurUser?: SIGEAUser
  ): Promise<AdminPushNotification> {
    const list = this.getNotifications();
    const newNotif: AdminPushNotification = {
      ...notif,
      id: `PUSH-ADM-${Date.now().toString().slice(-6)}`,
      dateEmission: new Date().toISOString(),
      estLue: false
    };

    list.unshift(newNotif);
    this.saveNotifications(list);

    // Déclencher notification visuelle navigateur si permise
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(newNotif.titre, {
          body: newNotif.message,
          icon: '/favicon.ico'
        });
      } catch (err) {
        console.warn('Notification native bloquée ou non supportée', err);
      }
    }

    // Traçabilité WORM
    if (emetteurUser) {
      await AuditLogger.log({
        login: emetteurUser.login,
        role: emetteurUser.role,
        action: 'EMISSION_PUSH_NOTIFICATION_ADMIN',
        entite: 'NOTIFICATION_PUSH',
        entiteId: newNotif.id,
        baseLegaleConcernee: newNotif.referenceDocumentaire || 'Règlement Intérieur Plateforme',
        donneesApres: JSON.stringify({ titre: newNotif.titre, type: newNotif.typeEvenement }),
        statut: 'SUCCES'
      });
    }

    return newNotif;
  }

  public static marquerCommeLue(id: string): void {
    const list = this.getNotifications();
    const notif = list.find(n => n.id === id);
    if (notif) {
      notif.estLue = true;
      this.saveNotifications(list);
    }
  }

  public static toutMarquerCommeLu(): void {
    const list = this.getNotifications().map(n => ({ ...n, estLue: true }));
    this.saveNotifications(list);
  }
}
