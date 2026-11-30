import { NotificationItem, SIRole } from '../types/sigea';

export type NotificationListener = (notifications: NotificationItem[], unreadCount: number) => void;

export class NotificationService {
  private static storageKey = 'SIGEA_NOTIFICATIONS_V5';
  private static listeners: NotificationListener[] = [];

  private static defaultNotifications: NotificationItem[] = [
    {
      id: 'NOTIF-001',
      destinataireRole: 'ROLE_MINISTRE',
      type: 'WORKFLOW',
      titre: 'Parapheur : Arrêté de nomination DREN Maradi en attente de signature',
      message: 'Le projet d\'arrêté ARR-2026-0305 a reçu le visa favorable du SG et de la Direction de la Législation.',
      canal: 'PUSH',
      urgence: 'CRITIQUE',
      dateEnvoi: new Date(Date.now() - 15 * 60000).toISOString(),
      lu: false,
      lienAction: 'ACTES_REGALIENS'
    },
    {
      id: 'NOTIF-002',
      destinataireRole: 'ROLE_ETAB_DIR_PRIMAIRE',
      type: 'ECHEANCE',
      titre: 'Échéance légale : Clôture déclaration annuelle de personnel (Art. 1.8)',
      message: 'Conformément à la circulaire ministérielle, la liste exhaustive du personnel enseignant et d\'appui doit être visée avant le 30 septembre.',
      canal: 'SMS',
      urgence: 'HAUTE',
      echeanceDate: '30 septembre 2026 à 18h00',
      dateEnvoi: new Date(Date.now() - 45 * 60000).toISOString(),
      lu: false,
      lienAction: 'STAFF_ETABLISSEMENT'
    },
    {
      id: 'NOTIF-003',
      destinataireRole: 'ROLE_SG',
      type: 'WORKFLOW',
      titre: 'Workflow Courrier Entrant : Saisine Primature N° 2026/0412',
      message: 'Transmission pour avis et visa sous 48h concernant les dotations scolaires régionales.',
      canal: 'EMAIL',
      urgence: 'HAUTE',
      echeanceDate: 'Demain à 12h00',
      dateEnvoi: new Date(Date.now() - 90 * 60000).toISOString(),
      lu: false,
      lienAction: 'WORKFLOWS'
    },
    {
      id: 'NOTIF-004',
      destinataireRole: 'ROLE_ENSEIGNANT',
      type: 'ECHEANCE',
      titre: 'Rappel Appel Journalier & Assiduité CM2 Section B',
      message: 'L\'enregistrement officiel de l\'appel de la classe CM2 Section B n\'a pas encore été finalisé pour ce matin.',
      canal: 'PUSH',
      urgence: 'NORMALE',
      echeanceDate: 'Aujourd\'hui avant 10h30',
      dateEnvoi: new Date(Date.now() - 120 * 60000).toISOString(),
      lu: false,
      lienAction: 'AFFECTATION_ELEVES'
    },
    {
      id: 'NOTIF-005',
      destinataireRole: 'ROLE_ICEP_INSPECTOR',
      type: 'WORKFLOW',
      titre: 'Workflow Staff : Validation de déclaration EP Château 1',
      message: 'Le directeur de l\'école primaire Château 1 a soumis son effectif pour validation déconcentrée ICEP.',
      canal: 'PUSH',
      urgence: 'HAUTE',
      dateEnvoi: new Date(Date.now() - 180 * 60000).toISOString(),
      lu: false,
      lienAction: 'WORKFLOWS'
    },
    {
      id: 'NOTIF-006',
      destinataireRole: 'ROLE_DATA_OFFICER',
      type: 'SYSTEME',
      titre: 'Alerte MDM : Doublon détecté sur l\'élève Ousmane Salifou',
      message: 'Indice de similarité de 98% calculé par le moteur d\'unicité. Arbitrage requis.',
      canal: 'PUSH',
      urgence: 'NORMALE',
      dateEnvoi: new Date(Date.now() - 240 * 60000).toISOString(),
      lu: true,
      lienAction: 'MDM'
    },
    {
      id: 'NOTIF-007',
      destinataireRole: 'ROLE_MINISTRE',
      type: 'ECHEANCE',
      titre: 'Échéance : Conseil des Ministres et Rapport Annuel Éducation',
      message: 'Présentation de la feuille de route du SIGEA-MEN et du bilan sectoriel 2026 programmée ce jeudi.',
      canal: 'PUSH',
      urgence: 'HAUTE',
      echeanceDate: 'Jeudi 28 septembre à 09h00',
      dateEnvoi: new Date(Date.now() - 360 * 60000).toISOString(),
      lu: true,
      lienAction: 'DASHBOARD'
    },
    {
      id: 'NOTIF-008',
      destinataireRole: 'ROLE_ETAB_DIR_PRIMAIRE',
      type: 'WORKFLOW',
      titre: 'Workflow Transfert : Demande tuteur pour Balkissa Seydou',
      message: 'Dossier de transfert soumis par la famille vers Kollo. Vérification du certificat de radiation requise.',
      canal: 'SMS',
      urgence: 'NORMALE',
      dateEnvoi: new Date(Date.now() - 480 * 60000).toISOString(),
      lu: true,
      lienAction: 'WORKFLOWS'
    }
  ];

  static getAllNotifications(): NotificationItem[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {}
    return this.defaultNotifications;
  }

  static getNotificationsForRole(role: SIRole): NotificationItem[] {
    const all = this.getAllNotifications();
    // Les super-rôles (Ministre, SG, Data Officer) peuvent voir les notifications globales ou transversales
    if (role === 'ROLE_MINISTRE' || role === 'ROLE_SG') {
      return all;
    }
    return all.filter(n => n.destinataireRole === role || n.destinataireRole === 'ROLE_MINISTRE' && n.type === 'ECHEANCE');
  }

  static getUnreadCount(role: SIRole): number {
    return this.getNotificationsForRole(role).filter(n => !n.lu).length;
  }

  static markAsRead(id: string): void {
    const all = this.getAllNotifications();
    const updated = all.map(n => n.id === id ? { ...n, lu: true } : n);
    this.save(updated);
  }

  static markAllAsRead(role: SIRole): void {
    const all = this.getAllNotifications();
    const updated = all.map(n => {
      if (n.destinataireRole === role || role === 'ROLE_MINISTRE' || role === 'ROLE_SG') {
        return { ...n, lu: true };
      }
      return n;
    });
    this.save(updated);
  }

  static addNotification(item: Omit<NotificationItem, 'id' | 'dateEnvoi' | 'lu'>): NotificationItem {
    const all = this.getAllNotifications();
    const newItem: NotificationItem = {
      ...item,
      id: `NOTIF-${Date.now().toString(36).toUpperCase()}`,
      dateEnvoi: new Date().toISOString(),
      lu: false
    };
    const updated = [newItem, ...all];
    this.save(updated);
    return newItem;
  }

  private static save(items: NotificationItem[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
    } catch (e) {}
    this.notify();
  }

  static subscribe(listener: NotificationListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notify(): void {
    const all = this.getAllNotifications();
    this.listeners.forEach(l => l(all, all.filter(n => !n.lu).length));
  }

  /**
   * Simule l'arrivée en temps réel d'une notification événementielle
   */
  static triggerSampleRealtimeEvent(role: SIRole): NotificationItem {
    const samples = [
      {
        destinataireRole: role,
        type: 'WORKFLOW' as const,
        titre: 'Mise à jour Workflow : Visa apposé par la Direction',
        message: 'Le dossier N° WF-INST-001 a progressé à l\'étape supérieure de validation hiérarchique.',
        canal: 'PUSH' as const,
        urgence: 'HAUTE' as const,
        lienAction: 'WORKFLOWS'
      },
      {
        destinataireRole: role,
        type: 'ECHEANCE' as const,
        titre: 'Alerte Échéance : Date limite de transmission des notes',
        message: 'Rappel légal : Clôture du télé-versement des notes du 1er trimestre dans 48 heures.',
        canal: 'SMS' as const,
        urgence: 'CRITIQUE' as const,
        echeanceDate: 'Dans 48h (vendredi 18h)',
        lienAction: 'AFFECTATION_ELEVES'
      },
      {
        destinataireRole: role,
        type: 'WORKFLOW' as const,
        titre: 'Nouveau document signé : Décision d\'affectation publiée',
        message: 'L\'acte officiel réconcilié par scan GED est maintenant actif dans le SIGEA.',
        canal: 'PUSH' as const,
        urgence: 'NORMALE' as const,
        lienAction: 'ACTES_REGALIENS'
      }
    ];

    const pick = samples[Math.floor(Math.random() * samples.length)];
    return this.addNotification(pick);
  }
}
