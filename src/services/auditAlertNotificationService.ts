import { NotificationService } from './notificationService';
import { AuditLogger } from './auditLogger';
import { ChapterProgressStat, AuditReportOverview } from './auditReportParserService';
import { SIRole } from '../types/sigea';

export interface ModuleManagerAlert {
  id: string;
  chapterNumber: number;
  chapterTitle: string;
  responsibleDepartment: string;
  targetRole: SIRole;
  managerTitle: string;
  percentage: number;
  threshold: number;
  missingFieldsCount: number;
  totalFieldsRequired: number;
  primaryModules: string[];
  alertLevel: 'CRITIQUE' | 'HAUTE' | 'ATTENTION';
  sentAt: string;
  acknowledged: boolean;
  message: string;
}

export class AuditAlertNotificationService {
  private static storageKey = 'SIGEA_AUDIT_MODULE_ALERTS_V5';
  private static listeners: Array<(alerts: ModuleManagerAlert[]) => void> = [];

  // Cartographie standard des Directions responsables des chapitres vers les rôles SIGEA
  public static readonly DEPARTMENT_ROLE_MAP: Record<number, { role: SIRole; title: string; dept: string }> = {
    1: {
      role: 'ROLE_DIR_DEP',
      title: 'Directeur des Études et de la Programmation (DEP / DAF)',
      dept: 'DEP / DAF (Direction des Affaires Financières)'
    },
    2: {
      role: 'ROLE_DIR_DEPP',
      title: 'Directeur de l\'Enseignement Préscolaire et Primaire (DGEPP)',
      dept: 'Direction Générale de l\'Enseignement Préscolaire & Primaire (DGEPP)'
    },
    3: {
      role: 'ROLE_DIR_DEPP',
      title: 'Directeur de l\'Enseignement Primaire Élémentaire (DGEPP / DS)',
      dept: 'DEP (Statistiques Nationales) & DGEPP'
    },
    4: {
      role: 'ROLE_DIR_DRH',
      title: 'Directeur des Ressources Humaines (DRH)',
      dept: 'DRH (Direction des Ressources Humaines) & DEP'
    },
    5: {
      role: 'ROLE_DIR_DIES',
      title: 'Directeur des Infrastructures et Équipements Scolaires (DIES)',
      dept: 'Direction des Infrastructures et des Équipements Scolaires (DIES)'
    },
    6: {
      role: 'ROLE_DIR_DFIC',
      title: 'Directeur de la Formation Initiale et Continue (DFIC)',
      dept: 'DFIC (Direction de la Formation Initiale et Continue)'
    },
    7: {
      role: 'ROLE_DG_AENF',
      title: 'Directeur Général de l\'Alphabétisation et de l\'Éducation Non Formelle (DGAENF)',
      dept: 'DGAENF (Direction Générale de l\'Alphabétisation et de l\'Éducation Non Formelle)'
    },
    8: {
      role: 'ROLE_DIR_DPSF',
      title: 'Directeur de la Scolarisation et des Cantines Scolaires (DPS/CS)',
      dept: 'Direction de la Promotion de la Scolarisation et des Cantines Scolaires (DPS/CS)'
    },
    9: {
      role: 'ROLE_CELLULE_CRISE',
      title: 'Coordonnateur de la Cellule Nationale Crises & Urgences (ESU)',
      dept: 'Cellule Nationale de Gestion des Crises Scolaires & DREN'
    },
    10: {
      role: 'ROLE_DIR_DEPRI',
      title: 'Directeur de l\'Enseignement Privé (DEP/PRIVE)',
      dept: 'Direction de l\'Enseignement Privé (DEP/PRIVE)'
    }
  };

  /**
   * Récupère l'historique des alertes d'audit stockées
   */
  public static getAllAlerts(): ModuleManagerAlert[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Erreur lecture alertes audit', e);
    }
    return [];
  }

  /**
   * Sauvegarde les alertes et notifie les souscripteurs
   */
  private static saveAlerts(alerts: ModuleManagerAlert[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(alerts));
    } catch (e) {
      console.error('Erreur sauvegarde alertes audit', e);
    }
    this.notifyListeners(alerts);
  }

  /**
   * Souscription aux mises à jour d'alertes
   */
  public static subscribe(listener: (alerts: ModuleManagerAlert[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notifyListeners(alerts: ModuleManagerAlert[]): void {
    this.listeners.forEach(l => {
      try {
        l(alerts);
      } catch (e) {
        console.error(e);
      }
    });
  }

  /**
   * Évalue les chapitres par rapport au seuil critique (par défaut 70%)
   * et déclenche les notifications destinées aux responsables de modules
   * ainsi qu'au Ministre et Secrétaire Général (SG).
   */
  public static checkAndTriggerCriticalThresholdAlerts(
    chaptersStats: ChapterProgressStat[],
    threshold: number = 70,
    triggeredByUserName: string = 'Superviseur Audit DEP'
  ): {
    triggeredAlerts: ModuleManagerAlert[];
    count: number;
    notifiedRoles: SIRole[];
  } {
    const existingAlerts = this.getAllAlerts();
    const newAlerts: ModuleManagerAlert[] = [];
    const notifiedRolesSet = new Set<SIRole>();

    // Identifier les chapitres sous le seuil critique ou déconnectés
    const criticalChapters = chaptersStats.filter(
      chap => chap.percentage < threshold || chap.disconnectedCount > 0
    );

    for (const chap of criticalChapters) {
      const deptInfo = this.DEPARTMENT_ROLE_MAP[chap.chapterNumber] || {
        role: 'ROLE_DIR_DEP' as SIRole,
        title: 'Direction Responsable',
        dept: 'Direction Technique MEN'
      };

      const alertLevel: 'CRITIQUE' | 'HAUTE' | 'ATTENTION' =
        chap.percentage < 50 || chap.disconnectedCount > 0 ? 'CRITIQUE' : 'HAUTE';

      const alertMessage = `Alerte Seuil Critique : La complétude des données du Chapitre ${chap.chapterNumber} ("${chap.chapterTitle}") est de seulement ${chap.percentage}% (< seuil requis de ${threshold}%). Il manque ${chap.missingFieldsCount} champ(s) obligatoire(s) sur ${chap.totalFieldsRequired} requis pour l'Annuaire Statistique Officiel. Modules : ${chap.primaryModules.join(', ')}. Une action immédiate de télé-versement et d'apurement des données est requise.`;

      const alertItem: ModuleManagerAlert = {
        id: `ALT-AUD-${Date.now()}-${chap.chapterNumber}`,
        chapterNumber: chap.chapterNumber,
        chapterTitle: chap.chapterTitle,
        responsibleDepartment: deptInfo.dept,
        targetRole: deptInfo.role,
        managerTitle: deptInfo.title,
        percentage: chap.percentage,
        threshold,
        missingFieldsCount: chap.missingFieldsCount,
        totalFieldsRequired: chap.totalFieldsRequired,
        primaryModules: chap.primaryModules,
        alertLevel,
        sentAt: new Date().toISOString(),
        acknowledged: false,
        message: alertMessage
      };

      newAlerts.push(alertItem);
      notifiedRolesSet.add(deptInfo.role);

      // 1. Envoyer une notification directe via le NotificationService officiel du SIGEA
      NotificationService.addNotification({
        destinataireRole: deptInfo.role,
        type: 'ECHEANCE',
        titre: `Alerte Audit Annuaire MEN : Chapitre ${chap.chapterNumber} critique (${chap.percentage}%)`,
        message: alertMessage,
        canal: 'PUSH',
        urgence: alertLevel === 'CRITIQUE' ? 'CRITIQUE' : 'HAUTE',
        echeanceDate: 'Régularisation immédiate sous 48h',
        lienAction: 'RAPPORT_ANNUEL_GENERATOR'
      });

      // 2. Alerter également le SG et le Ministre pour arbitrage en cas d'alerte critique
      if (alertLevel === 'CRITIQUE') {
        NotificationService.addNotification({
          destinataireRole: 'ROLE_SG',
          type: 'WORKFLOW',
          titre: `Rupture de Données Annuaire : Chapitre ${chap.chapterNumber} (${chap.percentage}%)`,
          message: `Rapport d'alerte adressé à ${deptInfo.title} pour défaillance de saisie sur le chapitre "${chap.chapterTitle}".`,
          canal: 'EMAIL',
          urgence: 'CRITIQUE',
          lienAction: 'RAPPORT_ANNUEL_GENERATOR'
        });
      }
    }

    if (newAlerts.length > 0) {
      // Enregistrer dans le registre WORM d'audit
      AuditLogger.log({
        login: triggeredByUserName,
        role: 'ROLE_DATA_OFFICER',
        action: 'ALERTE_SEUIL_CRITIQUE_CHAPITRE_RAPPORT_ANNUEL',
        entite: 'MODULE_AUDIT_ALERT_SYSTEM',
        entiteId: `ALERT_BATCH_${Date.now()}`,
        baseLegaleConcernee: 'CCT V5.0 Titre I.5 & Arrêté N° 0117/MEN - Suivi de Production du Rapport Annuel',
        donneesApres: JSON.stringify({
          threshold,
          alertesEmisesCount: newAlerts.length,
          chapitresAlertees: newAlerts.map(a => ({ chap: a.chapterNumber, pct: a.percentage, role: a.targetRole }))
        }),
        statut: 'SUCCES'
      });

      // Sauvegarder dans le cache local des alertes d'audit
      const combined = [...newAlerts, ...existingAlerts].slice(0, 50);
      this.saveAlerts(combined);
    }

    return {
      triggeredAlerts: newAlerts,
      count: newAlerts.length,
      notifiedRoles: Array.from(notifiedRolesSet)
    };
  }

  /**
   * Acquitter une alerte par un responsable
   */
  public static acknowledgeAlert(alertId: string, ackUser: string): void {
    const alerts = this.getAllAlerts();
    const updated = alerts.map(a => {
      if (a.id === alertId) {
        return { ...a, acknowledged: true };
      }
      return a;
    });
    this.saveAlerts(updated);

    AuditLogger.log({
      login: ackUser,
      role: 'ROLE_DIR_TECH',
      action: 'ACQUITTEMENT_ALERTE_AUDIT_SEUIL_CRITIQUE',
      entite: 'MODULE_AUDIT_ALERT_SYSTEM',
      entiteId: alertId,
      baseLegaleConcernee: 'CCT V5.0 Titre I.5',
      donneesApres: `Prise en charge confirmée de l'alerte audit par le responsable`
    });
  }

  /**
   * Réinitialiser ou apurer les alertes
   */
  public static clearAlerts(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (e) {}
    this.notifyListeners([]);
  }
}
