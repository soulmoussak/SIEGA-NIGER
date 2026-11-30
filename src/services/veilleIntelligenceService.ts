/**
 * SIGEA-MEN Niger V5.0 - Service Central de Veille & Intelligence Scolaire
 * & Agrégation des Indicateurs de Résilience Scolaire par Commune
 */

import {
  CommuneResilienceKpi,
  ConflictZoneAlert,
  INITIAL_COMMUNE_RESILIENCE_KPIS,
  INITIAL_CONFLICT_ZONE_ALERTS,
  INITIAL_PDI_TERRITORIAL_SITES,
  INITIAL_SECURITY_INCIDENT_REPORTS,
  INITIAL_VULNERABLE_SCHOOLS_GEO,
  PdiTerritorialSite,
  SchoolSecurityIncidentReport,
  StatutAlerteConflit,
  StatutTraitementIncident,
  VulnerableSchoolGeoNode
} from '../data/resilienceIntelligenceData';
import { AuditLogger } from './auditLogger';
import { SIGEAUser } from '../types/sigea';

const KEYS = {
  COMMUNES_RESILIENCE: 'SIGEA_RESILIENCE_COMMUNES_V5',
  CONFLICT_ALERTS: 'SIGEA_VEILLE_CONFLICTS_V5',
  PDI_SITES: 'SIGEA_VEILLE_PDI_SITES_V5',
  INCIDENTS: 'SIGEA_VEILLE_INCIDENTS_V5',
  VULNERABLE_SCHOOLS: 'SIGEA_VEILLE_SCHOOLS_GEO_V5'
} as const;

function safeLoad<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return fallback;
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback sur jeu initial
  }
  return fallback;
}

function safeSave<T>(key: string, data: T[]) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('sigea:veille_data_updated', { detail: { key } }));
  } catch {
    // Quota localStorage sécurisé
  }
}

export interface NationalResilienceSummary {
  totalCommunesSuivies: number;
  communesCritiques: number;
  enfantsRefugiesScolarisables: number;
  enfantsRefugiesScolarises: number;
  tauxScolarisationRefugiesPct: number;
  totalElevesPdi: number;
  totalElevesZoneCrise: number;
  personnelActifCrise: number;
  ratioMoyenZoneCrise: number;
  tauxMoyenContinuitePct: number;
  ecolesRelocaliseesOuFermees: number;
}

export class VeilleIntelligenceService {
  static getCommuneResilienceKpis(): CommuneResilienceKpi[] {
    return safeLoad<CommuneResilienceKpi>(KEYS.COMMUNES_RESILIENCE, INITIAL_COMMUNE_RESILIENCE_KPIS);
  }

  static getNationalResilienceSummary(
    communes: CommuneResilienceKpi[] = this.getCommuneResilienceKpis()
  ): NationalResilienceSummary {
    const totalCommunesSuivies = communes.length;
    const communesCritiques = communes.filter((c) => c.niveauZone === 'ROUGE_CRITIQUE').length;
    const enfantsRefugiesScolarisables = communes.reduce(
      (acc, c) => acc + c.enfantsRefugiesScolarisables,
      0
    );
    const enfantsRefugiesScolarises = communes.reduce(
      (acc, c) => acc + c.enfantsRefugiesScolarises,
      0
    );
    const totalElevesPdi = communes.reduce((acc, c) => acc + c.elevesPdi, 0);
    const totalElevesZoneCrise = communes.reduce((acc, c) => acc + c.elevesZoneCriseTotal, 0);
    const personnelActifCrise = communes.reduce((acc, c) => acc + c.personnelActifCrise, 0);
    const ecolesRelocaliseesOuFermees = communes.reduce(
      (acc, c) => acc + c.ecolesRelocalisees + c.ecolesFermees,
      0
    );

    const tauxScolarisationRefugiesPct =
      enfantsRefugiesScolarisables > 0
        ? Math.round((enfantsRefugiesScolarises / enfantsRefugiesScolarisables) * 1000) / 10
        : 0;

    const ratioMoyenZoneCrise =
      personnelActifCrise > 0 ? Math.round(totalElevesZoneCrise / personnelActifCrise) : 0;

    const tauxMoyenContinuitePct =
      totalCommunesSuivies > 0
        ? Math.round(
            (communes.reduce((acc, c) => acc + c.tauxContinuitePedagogiquePct, 0) /
              totalCommunesSuivies) *
              10
          ) / 10
        : 0;

    return {
      totalCommunesSuivies,
      communesCritiques,
      enfantsRefugiesScolarisables,
      enfantsRefugiesScolarises,
      tauxScolarisationRefugiesPct,
      totalElevesPdi,
      totalElevesZoneCrise,
      personnelActifCrise,
      ratioMoyenZoneCrise,
      tauxMoyenContinuitePct,
      ecolesRelocaliseesOuFermees
    };
  }

  // ---- ALERTES ZONES DE CONFLIT ----
  static getConflictAlerts(): ConflictZoneAlert[] {
    return safeLoad<ConflictZoneAlert>(KEYS.CONFLICT_ALERTS, INITIAL_CONFLICT_ZONE_ALERTS);
  }

  static addConflictAlert(
    alert: Omit<ConflictZoneAlert, 'id' | 'codeAlerte'>,
    user: SIGEAUser
  ): ConflictZoneAlert {
    const current = this.getConflictAlerts();
    const regPrefix = (alert.region || 'NER').slice(0, 3).toUpperCase();
    const created: ConflictZoneAlert = {
      ...alert,
      id: `ALR-C-${Date.now().toString(36).toUpperCase()}`,
      codeAlerte: `VEIL-${regPrefix}-2026-${String(current.length + 42).padStart(3, '0')}`
    };
    const next = [created, ...current];
    safeSave(KEYS.CONFLICT_ALERTS, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'EMISSION_ALERTE_ZONE_CONFLIT',
      entite: 'VEILLE_ALERTE_CONFLIT',
      entiteId: created.codeAlerte,
      baseLegaleConcernee: 'Déclaration Écoles Sûres & Plan National Contingence ESU',
      donneesApres: JSON.stringify({
        commune: created.commune,
        typeMenace: created.typeMenace,
        severite: created.severite,
        elevesExposes: created.elevesExposes
      })
    });

    return created;
  }

  static updateConflictAlertStatus(
    id: string,
    statut: StatutAlerteConflit,
    user: SIGEAUser
  ): ConflictZoneAlert[] {
    const current = this.getConflictAlerts();
    const next = current.map((a) => (a.id === id ? { ...a, statut } : a));
    safeSave(KEYS.CONFLICT_ALERTS, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'MAJ_STATUT_ALERTE_CONFLIT',
      entite: 'VEILLE_ALERTE_CONFLIT',
      entiteId: id,
      donneesApres: JSON.stringify({ statut })
    });

    return next;
  }

  // ---- SITES PDI ----
  static getPdiSites(): PdiTerritorialSite[] {
    return safeLoad<PdiTerritorialSite>(KEYS.PDI_SITES, INITIAL_PDI_TERRITORIAL_SITES);
  }

  // ---- RAPPORTS D'INCIDENTS SECURITAIRES ----
  static getSecurityIncidents(): SchoolSecurityIncidentReport[] {
    return safeLoad<SchoolSecurityIncidentReport>(
      KEYS.INCIDENTS,
      INITIAL_SECURITY_INCIDENT_REPORTS
    );
  }

  static addSecurityIncident(
    report: Omit<SchoolSecurityIncidentReport, 'id' | 'numeroRapport'>,
    user: SIGEAUser
  ): SchoolSecurityIncidentReport {
    const current = this.getSecurityIncidents();
    const num = String(90 + current.length).padStart(3, '0');
    const created: SchoolSecurityIncidentReport = {
      ...report,
      id: `INC-2026-${num}`,
      numeroRapport: `DPPS-INC-2026-${num}`
    };
    const next = [created, ...current];
    safeSave(KEYS.INCIDENTS, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'DECLARATION_INCIDENT_SECURITAIRE_SCOLAIRE',
      entite: 'RAPPORT_INCIDENT_DPPS',
      entiteId: created.numeroRapport,
      baseLegaleConcernee: 'Protocole Écoles Sûres & Directives DPPS MEN',
      donneesApres: JSON.stringify({
        etablissement: created.etablissementNom,
        commune: created.commune,
        categorie: created.categorie,
        gravite: created.gravite,
        elevesImpactes: created.elevesImpactes
      })
    });

    return created;
  }

  static updateIncidentStatus(
    id: string,
    statutTraitement: StatutTraitementIncident,
    user: SIGEAUser
  ): SchoolSecurityIncidentReport[] {
    const current = this.getSecurityIncidents();
    const next = current.map((inc) =>
      inc.id === id ? { ...inc, statutTraitement } : inc
    );
    safeSave(KEYS.INCIDENTS, next);

    AuditLogger.log({
      login: user.login,
      role: user.role,
      action: 'MAJ_TRAITEMENT_INCIDENT_SECURITAIRE',
      entite: 'RAPPORT_INCIDENT_DPPS',
      entiteId: id,
      donneesApres: JSON.stringify({ statutTraitement })
    });

    return next;
  }

  // ---- ETABLISSEMENTS VULNERABLES GEOLOCALISES ----
  static getVulnerableSchoolsGeo(): VulnerableSchoolGeoNode[] {
    return safeLoad<VulnerableSchoolGeoNode>(
      KEYS.VULNERABLE_SCHOOLS,
      INITIAL_VULNERABLE_SCHOOLS_GEO
    );
  }
}
