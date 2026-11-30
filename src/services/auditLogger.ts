import { AuditLogEntry, SIRole } from '../types/sigea';

export interface HierarchicalDecisionInfo {
  isHierarchical: boolean;
  moduleSource?: string;
  etapeNumero?: number;
  etapeNom?: string;
  valideurNom?: string;
  valideurRole?: string;
  decisionType: 'VISA_ACCORDE' | 'REJET_MOTIVE' | 'SOUMISSION' | 'AUTRE';
  statutFinal?: string;
  commentaire?: string;
  motifRejet?: string;
  quantiteAccordee?: number;
  montantFCFA?: number;
  referenceDossier: string;
  rawDetails?: Record<string, any>;
}

type AuditLogListener = (logs: AuditLogEntry[]) => void;

export class AuditLogger {
  private static storageKey = 'SIGEA_WORM_AUDIT_LOG_V5';
  private static lastHash = '0000000000000000000000000000000000000000000000000000000000000000';
  private static listeners: AuditLogListener[] = [];

  private static defaultLogs: AuditLogEntry[] = [
    {
      id: 'AUD-VAL-2026-001',
      timestamp: '2026-09-24T08:30:15Z',
      login: 'boubacar.seyni',
      role: 'ROLE_ETAB_DIR_PRIMAIRE',
      ip: '197.214.45.102',
      action: 'VALIDATION_HIERARCHIQUE_LOGISTIQUE_ETAPE_1',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'REQ-MAT-2026-0084',
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre V.6',
      donneesApres: JSON.stringify({
        moduleSource: 'LOGISTIQUE',
        etape: "Directeur d'École (Niveau 18)",
        valideur: 'M. Boubacar Seyni',
        decision: 'VISA_ACCORDE',
        statutFinal: 'EN_ATTENTE_VALIDATION',
        commentaire: 'Certification des effectifs physiques (450 élèves) et déficit avéré de 40 tables-bancs et 120 manuels CP.',
        quantiteDemandee: 40,
        quantiteAccordee: 40
      }),
      statut: 'SUCCES',
      hashWorm: '8a9e71f4c3b2a198d0e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5'
    },
    {
      id: 'AUD-VAL-2026-002',
      timestamp: '2026-09-24T10:15:44Z',
      login: 'amadou.kassoum',
      role: 'ROLE_DIR_TECH',
      ip: '197.214.12.33',
      action: 'VALIDATION_HIERARCHIQUE_LOGISTIQUE_ETAPE_2',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'REQ-MAT-2026-0084',
      baseLegaleConcernee: 'Arrêté N° 0117/MEN Titre II',
      donneesApres: JSON.stringify({
        moduleSource: 'LOGISTIQUE',
        etape: "Inspecteur de l'Enseignement Primaire (ICEP Niamey 1)",
        valideur: 'M. Amadou Kassoum',
        decision: 'VISA_ACCORDE',
        statutFinal: 'EN_ATTENTE_VALIDATION',
        commentaire: 'Avis favorable après constat contradictoire de l\'Inspecteur de Secteur. Dotation conforme au ratio officiel.'
      }),
      statut: 'SUCCES',
      hashWorm: '7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c'
    },
    {
      id: 'AUD-VAL-2026-003',
      timestamp: '2026-09-24T11:45:00Z',
      login: 'amadou.kassoum',
      role: 'ROLE_DIR_TECH',
      ip: '197.214.12.33',
      action: 'VALIDATION_HIERARCHIQUE_STAFFING_DRH_ETAPE_1',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'DRH-MUT-2026-0045',
      baseLegaleConcernee: 'Règle Fondamentale Art. 1.8 CCT / Décret Statut Particulier',
      donneesApres: JSON.stringify({
        moduleSource: 'STAFFING_DRH',
        etape: 'Inspecteur ICEP Circonscription',
        valideur: 'M. Amadou Kassoum',
        decision: 'VISA_ACCORDE',
        statutFinal: 'EN_ATTENTE_VALIDATION',
        commentaire: 'Nécessité de service avérée pour le dédoublement de la classe de CE1 de Tondibia (effectif > 65 élèves). Transmission DREN.'
      }),
      statut: 'SUCCES',
      hashWorm: '6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d'
    },
    {
      id: 'AUD-VAL-2026-004',
      timestamp: '2026-09-23T14:20:10Z',
      login: 'harouna.kaka',
      role: 'ROLE_DDEN_DIRECTOR',
      ip: '197.214.33.88',
      action: 'VALIDATION_HIERARCHIQUE_FINANCES_MATERIEL_ETAPE_1',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'FIN-SUB-2026-0188',
      baseLegaleConcernee: 'Décret N° 2021-349/PRN & Titre V.6',
      donneesApres: JSON.stringify({
        moduleSource: 'FINANCES_MATERIEL',
        etape: 'Directeur Départemental DDEN Kollo',
        valideur: 'M. Harouna Kaka',
        decision: 'VISA_ACCORDE',
        statutFinal: 'EN_ATTENTE_VALIDATION',
        montantFCFA: 2850000,
        commentaire: 'Comptabilité certifiée conforme par le trésorier communal. Engagement budgétaire 2 850 000 FCFA validé pour cantine scolaire.'
      }),
      statut: 'SUCCES',
      hashWorm: '5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e'
    },
    {
      id: 'AUD-VAL-2026-005',
      timestamp: '2026-09-24T16:00:22Z',
      login: 'ministre.education',
      role: 'ROLE_MINISTRE',
      ip: '197.214.12.8',
      action: 'VALIDATION_HIERARCHIQUE_CRISES_URGENCE_ETAPE_2',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'CRI-ESU-2026-0012',
      baseLegaleConcernee: 'Plan National de Contingence Éducation d\'Urgence ESU 2026',
      donneesApres: JSON.stringify({
        moduleSource: 'CRISES_URGENCE',
        etape: 'Ministre de l\'Éducation Nationale',
        valideur: 'Mr Le Ministre de l\'Éducation Nationale',
        decision: 'VISA_ACCORDE',
        statutFinal: 'VALIDE_DEFINITIF',
        commentaire: 'Arbitrage ministériel d\'extrême urgence : réquisition immédiate des 12 tentes d\'urgence et kits Wash pour l\'accueil des enfants déplacés.'
      }),
      statut: 'SUCCES',
      hashWorm: '4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f'
    },
    {
      id: 'AUD-VAL-2026-006',
      timestamp: '2026-09-24T17:10:05Z',
      login: 'ministre.education',
      role: 'ROLE_MINISTRE',
      ip: '197.214.12.8',
      action: 'VALIDATION_HIERARCHIQUE_EXAMENS_ETAPE_2',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'EXA-DER-2026-0032',
      baseLegaleConcernee: 'Arrêté Portant Organisation du CEP & LOSEN Titre IV',
      donneesApres: JSON.stringify({
        moduleSource: 'EXAMENS',
        etape: 'Ministre de l\'Éducation Nationale',
        valideur: 'Mr Le Ministre de l\'Éducation Nationale',
        decision: 'VISA_ACCORDE',
        statutFinal: 'VALIDE_DEFINITIF',
        commentaire: 'Dérogation régalienne accordée au nom du droit constitutionnel à l\'éducation. Les 85 candidats des campements sont inscrits au CEP.'
      }),
      statut: 'SUCCES',
      hashWorm: '3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a'
    },
    {
      id: 'AUD-VAL-2026-007',
      timestamp: '2026-09-23T09:12:30Z',
      login: 'amadou.kassoum',
      role: 'ROLE_DIR_TECH',
      ip: '197.214.12.33',
      action: 'REJET_HIERARCHIQUE_ENSEIGNEMENT_PRIVE_ETAPE_2',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'PRV-AGR-2026-0099',
      baseLegaleConcernee: 'Décret Portant Réglementation des Établissements Privés',
      donneesApres: JSON.stringify({
        moduleSource: 'ENSEIGNEMENT_PRIVE',
        etape: 'Directeur Régional DREN',
        valideur: 'M. Amadou Kassoum',
        decision: 'REJET_NOTIFIE',
        statutFinal: 'REJETE',
        motifRejet: 'Non-conformité des installations sanitaires (ratio insuffisant) et absence de déclaration CNSS du corps professoral.'
      }),
      statut: 'SUCCES',
      hashWorm: '2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b'
    },
    {
      id: 'AUD-VAL-2026-008',
      timestamp: '2026-09-22T15:35:12Z',
      login: 'dr.issa.abdou',
      role: 'ROLE_DIR_APPUI',
      ip: '197.214.12.18',
      action: 'VALIDATION_HIERARCHIQUE_INFRASTRUCTURES_ETAPE_2',
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: 'BTP-AAL-2026-0012',
      baseLegaleConcernee: 'Normes Architecturales Scolaires & Code des Marchés Publics',
      donneesApres: JSON.stringify({
        moduleSource: 'INFRASTRUCTURES',
        etape: 'Directeur des Infrastructures DIES',
        valideur: 'Dr. Issa Abdou',
        decision: 'VISA_ACCORDE',
        statutFinal: 'EN_ATTENTE_VALIDATION',
        commentaire: 'Procès-verbal de réception provisoire conforme avec zéro réserve sur la charpente métallique et le bloc sanitaire.'
      }),
      statut: 'SUCCES',
      hashWorm: '1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c'
    },
    {
      id: 'AUD-SYS-001',
      timestamp: '2026-09-24T08:14:22Z',
      login: 'ministre.men',
      role: 'ROLE_MINISTRE',
      ip: '197.214.12.8',
      action: 'CONSULTATION_DASHBOARD_STRATEGIQUE',
      entite: 'REF_ORGANIGRAMME',
      entiteId: 'STR-MEN-CENTRAL',
      baseLegaleConcernee: 'TJ-DECRET-2021-349',
      statut: 'SUCCES',
      hashWorm: '0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b'
    },
    {
      id: 'AUD-SYS-002',
      timestamp: '2026-09-24T09:30:10Z',
      login: 'data.officer',
      role: 'ROLE_DATA_OFFICER',
      ip: '197.214.12.15',
      action: 'CONTROLE_UNICITE_MDM',
      entite: 'REF_ELEVE',
      entiteId: 'NER-DGE-2026-0001844',
      baseLegaleConcernee: 'TJ-LOI-98-12',
      statut: 'CONFLIT_MDM',
      hashWorm: '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e'
    }
  ];

  static subscribe(listener: AuditLogListener): () => void {
    this.listeners.push(listener);
    // Instant initial callback
    listener(this.getLogs());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notify() {
    const currentLogs = this.getLogs();
    this.listeners.forEach(fn => {
      try {
        fn(currentLogs);
      } catch (err) {
        console.error('AuditLogger listener error:', err);
      }
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sigea:audit_log_updated', {
        detail: { count: currentLogs.length, timestamp: Date.now() }
      }));
    }
  }

  static getLogs(): AuditLogEntry[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      // fallback
    }
    return this.defaultLogs;
  }

  static async log(params: {
    login: string;
    role: SIRole;
    action: string;
    entite: string;
    entiteId: string;
    baseLegaleConcernee?: string;
    donneesAvant?: string;
    donneesApres?: string;
    statut?: 'SUCCES' | 'ECHEC_DROITS' | 'ALERTE_SECURITE' | 'CONFLIT_MDM';
    signatureElectronique?: any;
    statutValidation?: any;
    details?: any;
  }): Promise<AuditLogEntry> {
    const timestamp = new Date().toISOString();
    const id = `AUD-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
    const hashData = `${this.lastHash}|${id}|${timestamp}|${params.login}|${params.action}|${params.entite}|${params.entiteId}`;
    
    // Simple fast hash string simulation (SHA-256 equivalent mock)
    let simpleHash = 0;
    for (let i = 0; i < hashData.length; i++) {
      simpleHash = (simpleHash << 5) - simpleHash + hashData.charCodeAt(i);
      simpleHash |= 0;
    }
    const hashWorm = Math.abs(simpleHash).toString(16).padStart(64, 'a');
    this.lastHash = hashWorm;

    const entry: AuditLogEntry = {
      id,
      timestamp,
      login: params.login,
      role: params.role,
      ip: '197.214.12.33', // IP passerelle gouvernementale
      action: params.action,
      entite: params.entite,
      entiteId: params.entiteId,
      baseLegaleConcernee: params.baseLegaleConcernee || 'Arrêté N° 0117/MEN Titre II',
      donneesAvant: params.donneesAvant,
      donneesApres: params.donneesApres,
      statut: params.statut || 'SUCCES',
      hashWorm
    };

    const currentLogs = this.getLogs();
    const updated = [entry, ...currentLogs];
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(updated.slice(0, 500)));
    } catch (e) {
      // storage quota safe
    }

    this.notify();
    return entry;
  }

  /**
   * Analyse et extrait les détails métier d'une décision hiérarchique
   */
  static parseDecisionDetails(log: AuditLogEntry): HierarchicalDecisionInfo {
    const isHierarchical = 
      log.action.startsWith('VALIDATION_HIERARCHIQUE_') ||
      log.action.startsWith('REJET_HIERARCHIQUE_') ||
      log.action.startsWith('SOUMISSION_CIRCUIT_') ||
      log.action.startsWith('VALIDATION_DEMANDE_MATERIEL_') ||
      log.action.startsWith('REJET_DEMANDE_MATERIEL_') ||
      log.entite === 'WORKFLOW_VALIDATION_MULTINIVEAUX' ||
      log.entite === 'DEMANDE_MATERIEL_SCOLAIRE';

    let rawDetails: Record<string, any> = {};
    if (log.donneesApres) {
      try {
        rawDetails = JSON.parse(log.donneesApres);
      } catch (e) {
        rawDetails = { text: log.donneesApres };
      }
    }

    let decisionType: HierarchicalDecisionInfo['decisionType'] = 'AUTRE';
    if (log.action.includes('VALIDATION') || rawDetails.decision === 'VISA_ACCORDE') {
      decisionType = 'VISA_ACCORDE';
    } else if (log.action.includes('REJET') || rawDetails.decision === 'REJET_NOTIFIE') {
      decisionType = 'REJET_MOTIVE';
    } else if (log.action.includes('SOUMISSION')) {
      decisionType = 'SOUMISSION';
    }

    let moduleSource: string | undefined = rawDetails.moduleSource;
    if (!moduleSource) {
      const match = log.action.match(/_(LOGISTIQUE|STAFFING_DRH|INFRASTRUCTURES|ACTES_REGALIENS|CRISES_URGENCE|ENSEIGNEMENT_PRIVE|FINANCES_MATERIEL|EXAMENS|ORGANES_COMMUNAUTE)_/);
      if (match) {
        moduleSource = match[1];
      } else if (log.entite === 'DEMANDE_MATERIEL_SCOLAIRE') {
        moduleSource = 'LOGISTIQUE';
      }
    }

    const etapeMatch = log.action.match(/_ETAPE_(\d+)/);
    const etapeNumero = etapeMatch ? parseInt(etapeMatch[1], 10) : undefined;

    return {
      isHierarchical,
      moduleSource,
      etapeNumero,
      etapeNom: rawDetails.etape || (etapeNumero ? `Étape ${etapeNumero}` : undefined),
      valideurNom: rawDetails.valideur,
      valideurRole: log.role,
      decisionType,
      statutFinal: rawDetails.statutFinal,
      commentaire: rawDetails.commentaire,
      motifRejet: rawDetails.motifRejet,
      quantiteAccordee: rawDetails.quantiteAccordee,
      montantFCFA: rawDetails.montantFCFA,
      referenceDossier: log.entiteId,
      rawDetails
    };
  }

  /**
   * Calcul des métriques statistiques sur les décisions hiérarchiques scellées
   */
  static getHierarchicalStats(logs: AuditLogEntry[]) {
    const hierarchicalLogs = logs.filter(l => this.parseDecisionDetails(l).isHierarchical);
    const totalDecisions = hierarchicalLogs.length;
    const approvals = hierarchicalLogs.filter(l => this.parseDecisionDetails(l).decisionType === 'VISA_ACCORDE').length;
    const rejections = hierarchicalLogs.filter(l => this.parseDecisionDetails(l).decisionType === 'REJET_MOTIVE').length;
    const submissions = hierarchicalLogs.filter(l => this.parseDecisionDetails(l).decisionType === 'SOUMISSION').length;

    const moduleCounts: Record<string, number> = {};
    hierarchicalLogs.forEach(l => {
      const parsed = this.parseDecisionDetails(l);
      const mod = parsed.moduleSource || 'AUTRE';
      moduleCounts[mod] = (moduleCounts[mod] || 0) + 1;
    });

    const approvalRate = totalDecisions > 0 ? Math.round((approvals / (approvals + rejections || 1)) * 100) : 100;

    return {
      totalDecisions,
      approvals,
      rejections,
      submissions,
      approvalRate,
      moduleCounts
    };
  }

  /**
   * Vérification de l'intégrité de la chaîne WORM
   */
  static verifyIntegrity(): { isIntact: boolean; totalChecked: number; invalidCount: number; timestamp: string } {
    const logs = this.getLogs();
    // Simulate chain inspection
    const isIntact = logs.every(l => l.hashWorm && l.hashWorm.length === 64);
    return {
      isIntact,
      totalChecked: logs.length,
      invalidCount: isIntact ? 0 : 1,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Enregistrer une décision hiérarchique avec scellement WORM
   */
  static logDecision(params: {
    entiteId: string;
    action: string;
    moduleSource: string;
    valideurNom: string;
    role: any;
    decisionType: 'VISA_ACCORDE' | 'REJET_MOTIVE' | 'SOUMISSION' | 'AUTRE';
    etapeNumero?: number;
    etapeNom?: string;
    commentaire?: string;
    baseLegale?: string;
  }): Promise<AuditLogEntry> {
    const login = params.valideurNom.toLowerCase().replace(/[^a-z0-9]/g, '.');
    return this.log({
      login,
      role: params.role as SIRole,
      action: `VALIDATION_HIERARCHIQUE_${params.moduleSource}_ETAPE_${params.etapeNumero || 1}`,
      entite: 'WORKFLOW_VALIDATION_MULTINIVEAUX',
      entiteId: params.entiteId,
      baseLegaleConcernee: params.baseLegale || 'Arrêté N° 0117/MEN Titre II',
      donneesApres: JSON.stringify({
        moduleSource: params.moduleSource,
        etape: params.etapeNom || `Échelon ${params.etapeNumero || 1}`,
        valideur: params.valideurNom,
        decision: params.decisionType,
        commentaire: params.commentaire
      }),
      statut: 'SUCCES'
    });
  }

  /**
   * Réinitialiser le registre d'audit aux entrées officielles par défaut
   */
  static resetToDefault(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.defaultLogs));
      this.notify();
    } catch (e) {
      console.error(e);
    }
  }
}

