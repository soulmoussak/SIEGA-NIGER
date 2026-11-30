// Service Centralisé du Centre Global de Notifications Unifiées (SIGEA Niger)
// Gère en temps réel les flux d'alertes : Approbations en attente, Mises à jour pédagogiques, Maintenance système
// Conforme au Décret 2021-349 et à l'Arrêté 0117/MEN

import { GlobalAlertItem, GlobalNotificationCategory, SIGEAUser, SIRole } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export type GlobalAlertListener = (alerts: GlobalAlertItem[], unreadCount: number) => void;

export class GlobalNotificationService {
  private static storageKey = 'SIGEA_GLOBAL_UNIFIED_ALERTS_V5';
  private static listeners: GlobalAlertListener[] = [];

  // Données initiales riches et représentatives du système éducatif nigérien
  private static initialAlerts: GlobalAlertItem[] = [
    // --- 1. APPROBATIONS EN ATTENTE (PENDING APPROVALS) ---
    {
      id: 'ALT-APP-001',
      category: 'PENDING_APPROVAL',
      title: 'Parapheur Ministériel : Arrêté de nomination DREN Maradi',
      message: 'Le projet d\'arrêté ARR-2026-0305 a reçu le visa favorable du Secrétaire Général et de la Direction de la Législation. Signature régalienne requise.',
      severity: 'CRITIQUE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_DRH'],
      targetRegion: 'Maradi',
      createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
      isRead: false,
      targetModule: 'ACTES_REGALIENS',
      targetSubModule: 'act_parapheur',
      referenceDoc: 'ARR-2026-0305/MEN/SG',
      legalBase: 'Décret N° 2021-349 portant attributions du Ministre de l\'Éducation',
      approvalDetails: {
        dossierId: 'DOS-NOM-2026-MARADI',
        requesterName: 'M. Kassoum Amadou',
        requesterRole: 'Secrétaire Général du MEN',
        status: 'EN_ATTENTE',
        beneficiary: 'M. Ibrahim Dan Kande (Nomination DREN Maradi)'
      }
    },
    {
      id: 'ALT-APP-002',
      category: 'PENDING_APPROVAL',
      title: 'Validation Déconcentrée : Staff & Effectifs École Primaire Château 1',
      message: 'Le Directeur d\'établissement M. Boubacar Seyni a soumis l\'état nominatif de son personnel pour validation statutaire ICEP avant clôture officielle.',
      severity: 'HAUTE',
      channel: 'PUSH',
      targetRoles: ['ROLE_ICEP_INSPECTOR', 'ROLE_DDEN_DIRECTOR', 'ROLE_ETAB_DIR_PRIMAIRE'],
      targetRegion: 'Niamey',
      createdAt: new Date(Date.now() - 38 * 60000).toISOString(),
      isRead: false,
      targetModule: 'STAFF_ETABLISSEMENT',
      targetSubModule: 'staff_validation',
      referenceDoc: 'DECL-STAFF-EP-CHATEAU1-2026',
      legalBase: 'Arrêté 0117/MEN - Article 1.8 (Déclaration nominative annuelle)',
      approvalDetails: {
        dossierId: 'DOS-STAFF-EP-CH1',
        requesterName: 'M. Boubacar Seyni',
        requesterRole: 'Directeur École Primaire Château 1',
        status: 'EN_ATTENTE',
        beneficiary: '14 Enseignants titulaires et 3 contractuels'
      }
    },
    {
      id: 'ALT-APP-003',
      category: 'PENDING_APPROVAL',
      title: 'Mandatement Budgétaire LOLF : Réapprovisionnement Cantines PAM Tillabéri',
      message: 'Bon d\'engagement financier pour l\'achat de 45 tonnes de mil local et 20 tonnes de niébé au profit de 38 cantines scolaires prioritaires.',
      severity: 'HAUTE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_DRFM', 'ROLE_DREN_DIRECTOR'],
      targetRegion: 'Tillabéri',
      createdAt: new Date(Date.now() - 75 * 60000).toISOString(),
      isRead: false,
      targetModule: 'FINANCES_MATERIEL',
      targetSubModule: 'fin_mandats',
      referenceDoc: 'MANDAT-LOLF-021-PAM-2026',
      legalBase: 'Loi Organique sur les Lois de Finances (Programme 021 - Action 02)',
      approvalDetails: {
        dossierId: 'DOS-FIN-PAM-TIL26',
        requesterName: 'Direction des Ressources Financières et du Matériel (DRFM)',
        requesterRole: 'Ordonnateur Délégué DRFM',
        amountFCFA: 18500000,
        status: 'EN_ATTENTE',
        beneficiary: 'Coopérative Locale des Producteurs de l\'Ouallam'
      }
    },
    {
      id: 'ALT-APP-004',
      category: 'PENDING_APPROVAL',
      title: 'Procès-Verbal Réception Technique : 6 Nouvelles Salles en Dur DIES',
      message: 'Fin des travaux de remplacement des classes paillotes au Lycée Professionnel de Maradi Nord. Visa de réception provisoire en attente.',
      severity: 'NORMALE',
      channel: 'EMAIL',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_ETAB_PROVISEUR'],
      targetRegion: 'Maradi',
      createdAt: new Date(Date.now() - 140 * 60000).toISOString(),
      isRead: true,
      targetModule: 'INFRASTRUCTURES',
      targetSubModule: 'inf_reception',
      referenceDoc: 'PV-DIES-REC-2026-041',
      legalBase: 'Programme National Zéro Paillote (Normes de Construction DIES)',
      approvalDetails: {
        dossierId: 'CHANT-2026-041',
        requesterName: 'Ingénieur DIES Régional Maradi',
        requesterRole: 'Chef de Brigade Bâtiments Scolaires',
        amountFCFA: 185000000,
        status: 'EN_ATTENTE',
        beneficiary: 'Entreprise Nigérienne de Bâtiment (ENBAT)'
      }
    },

    // --- 2. MISES À JOUR PÉDAGOGIQUES URGENTES (PEDAGOGICAL UPDATES) ---
    {
      id: 'ALT-PED-001',
      category: 'PEDAGOGICAL_UPDATE',
      title: 'Alerte Décrochage Critique : 5 élèves absents consécutifs (Torodi)',
      message: 'Détection automatique d\'une rupture d\'assiduité de 4 jours consécutifs pour 5 jeunes filles de CM1 sans motif justifié. Déclenchement de la médiation COGES.',
      severity: 'CRITIQUE',
      channel: 'SMS',
      targetRoles: ['ROLE_ENSEIGNANT', 'ROLE_ETAB_DIR_PRIMAIRE', 'ROLE_ICEP_INSPECTOR', 'ROLE_CGDES', 'ROLE_COMMUNAUTE'],
      targetRegion: 'Tillabéri',
      createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
      isRead: false,
      targetModule: 'ASSIDUITE_DECROCHAGE',
      targetSubModule: 'ass_decrochage',
      referenceDoc: 'ALERTE-DEC-2026-0091',
      legalBase: 'Circulaire Ministérielle sur la rétention scolaire et la scolarisation des filles',
      pedagogicalDetails: {
        levelOrCycle: 'Primaire (CM1)',
        subject: 'Assiduité Pédagogique Quotidienne',
        impactedStudentsCount: 5,
        actionRequired: 'Visite à domicile par le médiateur communautaire COGES & convocation des tuteurs',
        deadline: 'Sous 24 heures'
      }
    },
    {
      id: 'ALT-PED-002',
      category: 'PEDAGOGICAL_UPDATE',
      title: 'Note de Service DGE : Harmonisation Nationale des Épreuves Trimestrielles',
      message: 'La Direction Générale des Enseignements a fixé le calendrier officiel des épreuves du 1er trimestre : téléchargement obligatoire des sujets types homologués.',
      severity: 'HAUTE',
      channel: 'PUSH',
      targetRoles: ['ROLE_DREN_DIRECTOR', 'ROLE_ICEP_INSPECTOR', 'ROLE_ETAB_DIR_PRIMAIRE', 'ROLE_ETAB_DIR_CEG', 'ROLE_ENSEIGNANT'],
      targetRegion: 'National',
      createdAt: new Date(Date.now() - 95 * 60000).toISOString(),
      isRead: false,
      targetModule: 'BANQUE_EPREUVES',
      targetSubModule: 'banq_repertoire',
      referenceDoc: 'Note Circulaire N° 0048/MEN/DGE',
      legalBase: 'Cadre Réglementaire d\'Évaluation des Apprentissages Scolaires',
      pedagogicalDetails: {
        levelOrCycle: 'Tous cycles (Primaire, Moyen, Secondaire)',
        subject: 'Évaluations Sommatives & Compositions Normalisées',
        actionRequired: 'Télécharger les épreuves et corrigés types homologués DEXCO',
        deadline: '15 Novembre 2026'
      }
    },
    {
      id: 'ALT-PED-003',
      category: 'PEDAGOGICAL_UPDATE',
      title: 'Stock Vivres Critique : Rupture imminente (Tessaoua & Dogondoutchi)',
      message: 'Le stock de sécurité en farine CSB+ et niébé est tombé sous le seuil d\'alerte de 5 jours de ration. Priorisation du convoi logistique PAM n° 3.',
      severity: 'CRITIQUE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DIR_DRFM', 'ROLE_ETAB_DIR_PRIMAIRE'],
      targetRegion: 'Maradi',
      createdAt: new Date(Date.now() - 110 * 60000).toISOString(),
      isRead: false,
      targetModule: 'CANTINES_NUTRITION',
      targetSubModule: 'cant_stocks',
      referenceDoc: 'ALERTE-PAM-STK-2026-08',
      legalBase: 'Cadre Stratégique National de l\'Alimentation Scolaire (Ration 750 Kcal)',
      pedagogicalDetails: {
        levelOrCycle: 'Primaire Rural',
        impactedStudentsCount: 1420,
        actionRequired: 'Validation du convoi de délestage d\'urgence depuis l\'entrepôt régional de Maradi',
        deadline: 'Immédiat'
      }
    },
    {
      id: 'ALT-PED-004',
      category: 'PEDAGOGICAL_UPDATE',
      title: 'Mutualisation CAPED : Fiche didactique de Mathématiques homologuée',
      message: 'La Commission d\'Animation Pédagogique a validé la nouvelle séquence didactique d\'apprentissage du calcul mental rapide et de la résolution de problèmes CM2.',
      severity: 'INFO',
      channel: 'PUSH',
      targetRoles: ['ROLE_ICEP_INSPECTOR', 'ROLE_ENSEIGNANT', 'ROLE_IPR_COORDINATOR'],
      targetRegion: 'Niamey',
      createdAt: new Date(Date.now() - 210 * 60000).toISOString(),
      isRead: true,
      targetModule: 'INSPECTION',
      targetSubModule: 'ins_caped',
      referenceDoc: 'FICHE-CAPED-MATH-2026-04',
      pedagogicalDetails: {
        levelOrCycle: 'Primaire (CM2)',
        subject: 'Mathématiques & Numération',
        actionRequired: 'Consultation et application libre en classe'
      }
    },

    // --- 3. NOTICES DE MAINTENANCE SYSTÈME & INFRASTRUCTURE (SYSTEM MAINTENANCE) ---
    {
      id: 'ALT-SYS-001',
      category: 'SYSTEM_MAINTENANCE',
      title: 'Maintenance Planifiée DSI : Fenêtre de maintenance de la Base Centrale',
      message: 'Opération de maintenance préventive nocturne et optimisation des index PostgreSQL / WORM prévue ce samedi entre 23h00 et 02h00. Passage automatique en mode local résilient.',
      severity: 'NORMALE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DATA_OFFICER', 'ROLE_DREN_DIRECTOR', 'ROLE_ETAB_DIR_PRIMAIRE'],
      targetRegion: 'National',
      createdAt: new Date(Date.now() - 40 * 60000).toISOString(),
      isRead: false,
      targetModule: 'ADMIN_PLATEFORME',
      targetSubModule: 'adm_audit_log',
      referenceDoc: 'NOTE-MAINT-DSI-2026-10',
      legalBase: 'Schéma Directeur Informatique de l\'État & ANSI Niger',
      maintenanceDetails: {
        maintenanceWindow: 'Samedi 28 Septembre 2026 de 23h00 à 02h00 (3h)',
        impactedServices: ['Base Centrale MEN', 'Passerelle Mairies État Civil', 'Synchronisation MDM'],
        offlineModeAvailable: true,
        technicalContact: 'Support DSI-MEN (+227 20 72 25 41)',
        wormIntegrityChecked: true
      }
    },
    {
      id: 'ALT-SYS-002',
      category: 'SYSTEM_MAINTENANCE',
      title: 'Unicité MDM : 14 doublons d\'élèves réconciliés automatiquement',
      message: 'Le moteur de déduplication phonétique et biométrique a réconcilié 14 doublons d\'inscriptions survenues lors des transferts inter-régions avec préservation de l\'historique.',
      severity: 'INFO',
      channel: 'PUSH',
      targetRoles: ['ROLE_DATA_OFFICER', 'ROLE_SG'],
      targetRegion: 'National',
      createdAt: new Date(Date.now() - 160 * 60000).toISOString(),
      isRead: true,
      targetModule: 'MDM',
      targetSubModule: 'mdm_doublons',
      referenceDoc: 'RAP-MDM-DEDUP-2026-09',
      legalBase: 'Titre IX.1 de l\'Arrêté 0117/MEN (Unicité de l\'Identifiant National UEI)',
      maintenanceDetails: {
        impactedServices: ['Référentiel National des Élèves (REF_ELEVE)'],
        offlineModeAvailable: true,
        wormIntegrityChecked: true
      }
    },
    {
      id: 'ALT-SYS-003',
      category: 'SYSTEM_MAINTENANCE',
      title: 'Audit Cryptographique WORM : Sceau SHA-256 hebdomadaire scellé',
      message: 'Le contrôle d\'intégrité mathématique de l\'ensemble des 14 250 actes administratifs et notes officielles a confirmé l\'absence de toute falsification ou altération.',
      severity: 'NORMALE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DATA_OFFICER'],
      targetRegion: 'National',
      createdAt: new Date(Date.now() - 320 * 60000).toISOString(),
      isRead: true,
      targetModule: 'AUDIT',
      targetSubModule: 'aud_integrite',
      referenceDoc: 'SCEAU-WORM-SHA256-2026-W39',
      legalBase: 'Norme ISO/IEC 27001 & Cadre Républicain de Non-Répudiation des Données',
      maintenanceDetails: {
        impactedServices: ['Registre Général WORM', 'Chaine d\'Approbation Ministérielle'],
        offlineModeAvailable: true,
        wormIntegrityChecked: true
      }
    }
  ];

  private static memoryCache: GlobalAlertItem[] | null = null;

  public static getAllAlerts(): GlobalAlertItem[] {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.memoryCache = parsed;
          return parsed;
        }
        const seed = [...this.initialAlerts];
        localStorage.setItem(this.storageKey, JSON.stringify(seed));
        this.memoryCache = seed;
        return seed;
      }
    } catch {
      // Fallback en mémoire si localStorage est indisponible
    }
    if (!this.memoryCache) {
      this.memoryCache = [...this.initialAlerts];
    }
    return this.memoryCache;
  }

  public static getAlertsForUser(currentUser: SIGEAUser): GlobalAlertItem[] {
    const all = this.getAllAlerts();
    const role = currentUser.role;

    // Super-rôles qui ont accès à l'ensemble du flux républicain
    if (
      role === 'ROLE_MINISTRE' || 
      role === 'ROLE_PRESIDENCE' || 
      role === 'ROLE_PRIMATURE' || 
      role === 'ROLE_SG' || 
      role === 'ROLE_GOUVERNANCE_SIGEA' || 
      role === 'ROLE_DATA_OFFICER'
    ) {
      return all;
    }

    // Filtrage contextuel selon le rôle et le périmètre
    return all.filter(alert => {
      const matchesRole = alert.targetRoles.includes(role);
      const isGlobalNotice = alert.targetRoles.length === 0 || alert.targetRoles.includes('ROLE_MINISTRE' as SIRole);
      const matchesRegion = !alert.targetRegion || alert.targetRegion === 'National' || alert.targetRegion === currentUser.region;
      return (matchesRole || (isGlobalNotice && alert.category === 'SYSTEM_MAINTENANCE')) && matchesRegion;
    });
  }

  public static getUnreadCount(currentUser: SIGEAUser): number {
    return this.getAlertsForUser(currentUser).filter(a => !a.isRead).length;
  }

  public static getPendingApprovalsCount(currentUser: SIGEAUser): number {
    return this.getAlertsForUser(currentUser).filter(
      a => a.category === 'PENDING_APPROVAL' && a.approvalDetails?.status === 'EN_ATTENTE'
    ).length;
  }

  public static markAsRead(id: string): void {
    const all = this.getAllAlerts();
    const updated = all.map(a => a.id === id ? { ...a, isRead: true } : a);
    this.saveAlerts(updated);
  }

  public static markAllAsRead(currentUser: SIGEAUser): void {
    const all = this.getAllAlerts();
    const updated = all.map(a => {
      const isVisible = this.getAlertsForUser(currentUser).some(uA => uA.id === a.id);
      return isVisible ? { ...a, isRead: true } : a;
    });
    this.saveAlerts(updated);
  }

  public static acknowledgeAlert(id: string, userName: string): void {
    const all = this.getAllAlerts();
    const updated = all.map(a => {
      if (a.id === id) {
        return {
          ...a,
          isRead: true,
          isAcknowledged: true,
          acknowledgedAt: new Date().toISOString(),
          acknowledgedBy: userName
        };
      }
      return a;
    });
    this.saveAlerts(updated);

    AuditLogger.log({
      login: userName,
      role: 'ROLE_USER' as any,
      action: 'ACCUSE_RECEPTION_NOTIFICATION',
      entite: 'GLOBAL_NOTIFICATION_CENTER',
      entiteId: id,
      donneesApres: JSON.stringify({ alertId: id, acknowledgedBy: userName })
    });
  }

  // Action directe d'approbation d'un dossier
  public static approveDossier(
    alertId: string, 
    validatorUser: SIGEAUser,
    observation?: string
  ): GlobalAlertItem | null {
    const all = this.getAllAlerts();
    const target = all.find(a => a.id === alertId && a.approvalDetails);
    if (!target || !target.approvalDetails) return null;

    const updatedItem: GlobalAlertItem = {
      ...target,
      isRead: true,
      approvalDetails: {
        ...target.approvalDetails,
        status: 'APPROUVE',
        validatedAt: new Date().toISOString(),
        validatorName: `${validatorUser.prenom} ${validatorUser.nom} (${validatorUser.roleLibelle || validatorUser.role})`
      }
    };

    const updated = all.map(a => a.id === alertId ? updatedItem : a);
    this.saveAlerts(updated);

    AuditLogger.log({
      login: updatedItem.approvalDetails?.validatorName || validatorUser.login,
      role: validatorUser.role,
      action: 'APPROBATION_DIRECTE_NOTIFICATION_CENTER',
      entite: 'WORKFLOW_HIERARCHIQUE',
      entiteId: alertId,
      donneesApres: JSON.stringify({
        dossierId: updatedItem.approvalDetails?.dossierId,
        decision: 'APPROUVE',
        observation: observation || 'Approuvé via le Centre Global de Notifications'
      })
    });

    return updatedItem;
  }

  // Action directe de rejet d'un dossier avec motif obligatoire
  public static rejectDossier(
    alertId: string, 
    validatorUser: SIGEAUser,
    motifRejet: string
  ): GlobalAlertItem | null {
    const all = this.getAllAlerts();
    const target = all.find(a => a.id === alertId && a.approvalDetails);
    if (!target || !target.approvalDetails) return null;

    const updatedItem: GlobalAlertItem = {
      ...target,
      isRead: true,
      approvalDetails: {
        ...target.approvalDetails,
        status: 'REJETE',
        rejectionReason: motifRejet,
        validatedAt: new Date().toISOString(),
        validatorName: `${validatorUser.prenom} ${validatorUser.nom}`
      }
    };

    const updated = all.map(a => a.id === alertId ? updatedItem : a);
    this.saveAlerts(updated);

    AuditLogger.log({
      login: validatorUser.login,
      role: validatorUser.role,
      action: 'REJET_DOSSIER_NOTIFICATION_CENTER',
      entite: 'WORKFLOW_HIERARCHIQUE',
      entiteId: alertId,
      donneesApres: JSON.stringify({
        dossierId: updatedItem.approvalDetails?.dossierId,
        decision: 'REJETE',
        motif: motifRejet
      })
    });

    return updatedItem;
  }

  public static addAlert(alert: Omit<GlobalAlertItem, 'id' | 'createdAt' | 'isRead'>): GlobalAlertItem {
    const all = this.getAllAlerts();
    const newAlert: GlobalAlertItem = {
      ...alert,
      id: `ALT-LIVE-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      isRead: false
    };
    const updated = [newAlert, ...all];
    this.saveAlerts(updated);
    return newAlert;
  }

  public static deleteAlert(id: string): void {
    const all = this.getAllAlerts();
    const updated = all.filter(a => a.id !== id);
    this.saveAlerts(updated);
  }

  private static saveAlerts(alerts: GlobalAlertItem[]): void {
    this.memoryCache = alerts;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, JSON.stringify(alerts));
      }
    } catch {
      // Fallback silencieux sur memoryCache
    }
    this.notify(alerts);
  }

  public static subscribe(listener: GlobalAlertListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notify(alerts?: GlobalAlertItem[]): void {
    const all = alerts ?? this.getAllAlerts();
    const unread = all.filter(a => !a.isRead).length;
    this.listeners.forEach(l => l(all, unread));
  }

  /**
   * Déclenche une simulation réaliste d'événement temps réel sur le terrain
   */
  public static triggerSimulatedLiveEvent(
    category: GlobalNotificationCategory, 
    user: SIGEAUser
  ): GlobalAlertItem {
    if (category === 'PENDING_APPROVAL') {
      return this.addAlert({
        category: 'PENDING_APPROVAL',
        title: 'Nouveau Parapheur : Visa de radiation pour mutation inter-régionale',
        message: `L'inspection ICEP Niamey Sud a transmis le certificat de radiation de l'élève Hadiza Moussa pour arbitrage et validation déconcentrée.`,
        severity: 'HAUTE',
        channel: 'PUSH',
        targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_ICEP_INSPECTOR', 'ROLE_ETAB_DIR_PRIMAIRE'],
        targetRegion: user.region || 'Niamey',
        targetModule: 'WORKFLOWS',
        targetSubModule: 'wf_instances',
        referenceDoc: `MUT-2026-${Math.floor(1000 + Math.random() * 9000)}/MEN`,
        legalBase: 'Arrêté 0117/MEN - Article 2.4 (Transferts et radiations scolaires)',
        approvalDetails: {
          dossierId: `DOS-MUT-${Date.now().toString(36).toUpperCase()}`,
          requesterName: 'Mme Mariama Moussa',
          requesterRole: 'Inspectrice ICEP',
          status: 'EN_ATTENTE',
          beneficiary: 'Élève Hadiza Moussa (Transfert vers DREN Dosso)'
        }
      });
    }

    if (category === 'PEDAGOGICAL_UPDATE') {
      return this.addAlert({
        category: 'PEDAGOGICAL_UPDATE',
        title: 'Alerte Assiduité Terrain : Signalement d\'absentéisme saisonnier (Zone Nomade)',
        message: `Le pointage de ce matin signale un repli de fréquentation de 22% dans l'école nomade d'Ingall suite aux transhumances pastorales. Mesures d'accompagnement requises.`,
        severity: 'CRITIQUE',
        channel: 'SMS',
        targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DREN_DIRECTOR', 'ROLE_ENSEIGNANT', 'ROLE_COMMUNAUTE'],
        targetRegion: 'Agadez',
        targetModule: 'ASSIDUITE_DECROCHAGE',
        targetSubModule: 'ass_decrochage',
        referenceDoc: `SIG-NOMADE-AGZ-${Math.floor(100 + Math.random() * 900)}`,
        legalBase: 'Stratégie Nationale de Scolarisation en Milieu Pastoral',
        pedagogicalDetails: {
          levelOrCycle: 'Écoles Nomades & Pastorales',
          subject: 'Continuité Pédagogique Nomade',
          impactedStudentsCount: 42,
          actionRequired: 'Déploiement des cantines mobiles et distribution de fiches auto-correctives',
          deadline: 'Sous 48 heures'
        }
      });
    }

    // Default: SYSTEM_MAINTENANCE
    return this.addAlert({
      category: 'SYSTEM_MAINTENANCE',
      title: 'Notice Système : Synchronisation Passerelle Trésor Public effectuée',
      message: `La réconciliation des 4 820 mandats de paiement électroniques avec le système comptable de l'État a été clôturée avec succès à 100% de concordance.`,
      severity: 'NORMALE',
      channel: 'PUSH',
      targetRoles: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_DATA_OFFICER', 'ROLE_DIR_DRFM'],
      targetRegion: 'National',
      targetModule: 'INTEROPERABILITE',
      targetSubModule: 'api_tresor',
      referenceDoc: `REC-TRESOR-${Date.now().toString().slice(-6)}`,
      legalBase: 'Cadre d\'Interopérabilité Financière et Comptable UEMOA',
      maintenanceDetails: {
        impactedServices: ['Passerelle Trésor Public', 'Livre de Mandatement LOLF'],
        offlineModeAvailable: true,
        wormIntegrityChecked: true
      }
    });
  }
}
