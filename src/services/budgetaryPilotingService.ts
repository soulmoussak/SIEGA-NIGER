/**
 * SIGEA-MEN Niger - Service de Pilotage Budgétaire des Réformes Administratives (LOLF)
 * Corrélation stricte entre décisions organisationnelles, restructurations RH
 * et lignes budgétaires correspondantes (Programmes LOLF 021, 022, 023).
 */

import { SIGEAUser } from '../types/sigea';
import { AuditLogger } from './auditLogger';

export interface LigneBudgetaireLOLF {
  codeLigne: string;
  programme: 'PROG_021_FONDAMENTAL' | 'PROG_022_SECONDAIRE' | 'PROG_023_PILOTAGE_SOUTIEN';
  libelleProgramme: string;
  action: string;
  chapitreDepense: string;
  dotationAnnuelleFCFA: number;
  creditsEngagesFCFA: number;
  creditsDisponiblesFCFA: number;
  tauxExecutionPourcent: number;
  structuresRattachees: string[];
}

export interface ImpactBudgetaireReforme {
  id: string;
  reformeTitre: string;
  typeReforme: 'RESTRUCTURATION_DIRECTION' | 'REDISTRIBUTION_POSTES' | 'CREATION_CORPS' | 'REGULARISATION_GRADES' | 'DEPLOIEMENT_TERRITORIAL';
  structuresConcernees: string[];
  ligneBudgetaireImpactee: string;
  programmeLOLF: string;
  effectifPostesImpactes: number;
  variationMasseSalarialeMensuelleFCFA: number;
  incidenceFinanciereAnnuelleFCFA: number;
  economiesIdentifieesAnnuelleFCFA: number;
  soldeNetBudgetaireFCFA: number; // positif = coût net, négatif = économie nette
  statutFinancement: 'COUVERT_PAR_LOLF' | 'ARBITRAGE_MINISTERE_FINANCES' | 'FINANCEMENT_PTF_ACQUIS';
  partenaireFinancierAppui?: string; // Ex: Banque Mondiale (PEEF), AFD, PME
  dateValidation: string;
  validePar: string;
}

export class BudgetaryPilotingService {
  private static storageLignesKey = 'SIGEA_BUDGET_LIGNES_LOLF_V1';
  private static storageImpactsKey = 'SIGEA_BUDGET_IMPACTS_REFORMES_V1';

  private static lignesInitiales: LigneBudgetaireLOLF[] = [
    {
      codeLigne: 'LOLF-021-ACT1-PER',
      programme: 'PROG_021_FONDAMENTAL',
      libelleProgramme: 'Prog. 021 - Développement de l\'Enseignement Fondamental',
      action: 'Action 1 : Rémunérations et Traitements du Corps Enseignant Primaire',
      chapitreDepense: 'Titre II - Dépenses de Personnel',
      dotationAnnuelleFCFA: 145800000000, // 145.8 Milliards FCFA
      creditsEngagesFCFA: 109350000000,
      creditsDisponiblesFCFA: 36450000000,
      tauxExecutionPourcent: 75.0,
      structuresRattachees: ['STR-MEN-DGE', 'STR-DREN-NMY', 'STR-DREN-MRD', 'STR-DREN-ZND', 'STR-DREN-TLL', 'STR-DREN-THQ', 'STR-DREN-DSO', 'STR-DREN-DFA', 'STR-DREN-AGZ']
    },
    {
      codeLigne: 'LOLF-022-ACT2-PER',
      programme: 'PROG_022_SECONDAIRE',
      libelleProgramme: 'Prog. 022 - Enseignement Secondaire Général et Technique',
      action: 'Action 2 : Traitements et Allocations des Professeurs Certifiés et CEG',
      chapitreDepense: 'Titre II - Dépenses de Personnel',
      dotationAnnuelleFCFA: 68400000000, // 68.4 Milliards FCFA
      creditsEngagesFCFA: 51300000000,
      creditsDisponiblesFCFA: 17100000000,
      tauxExecutionPourcent: 75.0,
      structuresRattachees: ['STR-MEN-DESG', 'STR-DREN-NMY', 'STR-DREN-MRD', 'STR-DREN-ZND']
    },
    {
      codeLigne: 'LOLF-023-ACT3-ADM',
      programme: 'PROG_023_PILOTAGE_SOUTIEN',
      libelleProgramme: 'Prog. 023 - Pilotage Stratégique, Administration Centrale & SIGEA',
      action: 'Action 3 : Gouvernance Numérique, Audit WORM et Conduite des Réformes',
      chapitreDepense: 'Titre III - Dépenses de Fonctionnement & Modernisation SI',
      dotationAnnuelleFCFA: 14200000000, // 14.2 Milliards FCFA
      creditsEngagesFCFA: 10650000000,
      creditsDisponiblesFCFA: 3550000000,
      tauxExecutionPourcent: 75.0,
      structuresRattachees: ['STR-MEN-CABINET', 'STR-MEN-SG', 'STR-MEN-DEP', 'STR-MEN-DRH', 'STR-MEN-DRFM']
    },
    {
      codeLigne: 'LOLF-023-ACT4-PTF',
      programme: 'PROG_023_PILOTAGE_SOUTIEN',
      libelleProgramme: 'Prog. 023 - Fonds de Contrepartie & Projets Bailleurs',
      action: 'Action 4 : Appui aux Réformes Institutionnelles et Régularisations Statutaires',
      chapitreDepense: 'Titre V - Investissements & Appui aux Réformes',
      dotationAnnuelleFCFA: 22500000000, // 22.5 Milliards FCFA
      creditsEngagesFCFA: 15750000000,
      creditsDisponiblesFCFA: 6750000000,
      tauxExecutionPourcent: 70.0,
      structuresRattachees: ['STR-MEN-DEP', 'STR-MEN-CABINET']
    }
  ];

  private static impactsReformesInitiaux: ImpactBudgetaireReforme[] = [
    {
      id: 'IMP-BUD-2026-001',
      reformeTitre: 'Régularisation indiciaire et apurement des grades A1/A2 des cadres centraux',
      typeReforme: 'REGULARISATION_GRADES',
      structuresConcernees: ['Direction Générale des Enseignements', 'Secrétariat Général', 'DGPQ'],
      ligneBudgetaireImpactee: 'LOLF-023-ACT3-ADM',
      programmeLOLF: 'Prog. 023 - Pilotage & Administration',
      effectifPostesImpactes: 48,
      variationMasseSalarialeMensuelleFCFA: 18450000,
      incidenceFinanciereAnnuelleFCFA: 221400000,
      economiesIdentifieesAnnuelleFCFA: 145000000, // Économies sur primes indues supprimées
      soldeNetBudgetaireFCFA: 76400000,
      statutFinancement: 'COUVERT_PAR_LOLF',
      partenaireFinancierAppui: 'Budget National (Trésor Public)',
      dateValidation: '2026-09-15',
      validePar: 'Mr Le Ministre de l\'Éducation Nationale'
    },
    {
      id: 'IMP-BUD-2026-002',
      reformeTitre: 'Redéploiement des postes fantômes vers les écoles rurales de Tillabéri & Diffa',
      typeReforme: 'REDISTRIBUTION_POSTES',
      structuresConcernees: ['DREN Tillabéri', 'DREN Diffa', 'DRH Centrale'],
      ligneBudgetaireImpactee: 'LOLF-021-ACT1-PER',
      programmeLOLF: 'Prog. 021 - Enseignement Fondamental',
      effectifPostesImpactes: 342,
      variationMasseSalarialeMensuelleFCFA: -24800000, // Économie brute mensuelle
      incidenceFinanciereAnnuelleFCFA: 48000000, // Primes d'incitation rurale
      economiesIdentifieesAnnuelleFCFA: 297600000, // Élimination des doubles émoluments
      soldeNetBudgetaireFCFA: -249600000, // Gain net de 249.6 M FCFA pour l'État
      statutFinancement: 'COUVERT_PAR_LOLF',
      partenaireFinancierAppui: 'Banque Mondiale (PEEF / DLI 3)',
      dateValidation: '2026-09-20',
      validePar: 'Secrétariat Général & DRFM'
    },
    {
      id: 'IMP-BUD-2026-003',
      reformeTitre: 'Création de la Direction Générale de la Transformation Numérique & SIGEA',
      typeReforme: 'RESTRUCTURATION_DIRECTION',
      structuresConcernees: ['Cabinet du Ministre', 'Cellule DSI', 'Division Informatique'],
      ligneBudgetaireImpactee: 'LOLF-023-ACT3-ADM',
      programmeLOLF: 'Prog. 023 - Pilotage & Administration',
      effectifPostesImpactes: 16,
      variationMasseSalarialeMensuelleFCFA: 9600000,
      incidenceFinanciereAnnuelleFCFA: 115200000,
      economiesIdentifieesAnnuelleFCFA: 85000000, // Remplacement prestataires externes
      soldeNetBudgetaireFCFA: 30200000,
      statutFinancement: 'FINANCEMENT_PTF_ACQUIS',
      partenaireFinancierAppui: 'Partenariat Mondial pour l\'Éducation (PME)',
      dateValidation: '2026-09-25',
      validePar: 'Mr Le Ministre de l\'Éducation Nationale'
    },
    {
      id: 'IMP-BUD-2026-004',
      reformeTitre: 'Reclassement et titularisation des 1 250 instituteurs adjoints stagiaires',
      typeReforme: 'REGULARISATION_GRADES',
      structuresConcernees: ['Inspections ICEP (Toutes Régions)', 'DRH Centrale'],
      ligneBudgetaireImpactee: 'LOLF-021-ACT1-PER',
      programmeLOLF: 'Prog. 021 - Enseignement Fondamental',
      effectifPostesImpactes: 1250,
      variationMasseSalarialeMensuelleFCFA: 87500000,
      incidenceFinanciereAnnuelleFCFA: 1050000000,
      economiesIdentifieesAnnuelleFCFA: 420000000,
      soldeNetBudgetaireFCFA: 630000000,
      statutFinancement: 'ARBITRAGE_MINISTERE_FINANCES',
      partenaireFinancierAppui: 'Loi de Finances Rectificative (LFR 2026)',
      dateValidation: '2026-09-28',
      validePar: 'Conseil de Cabinet Ministériel'
    }
  ];

  public static getLignesBudgetaires(): LigneBudgetaireLOLF[] {
    try {
      const data = localStorage.getItem(this.storageLignesKey);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Erreur lecture lignes budget', e);
    }
    this.saveLignesBudgetaires(this.lignesInitiales);
    return this.lignesInitiales;
  }

  public static saveLignesBudgetaires(lignes: LigneBudgetaireLOLF[]): void {
    try {
      localStorage.setItem(this.storageLignesKey, JSON.stringify(lignes));
    } catch (e) {
      console.error('Erreur sauvegarde lignes budget', e);
    }
  }

  public static getImpactsReformes(): ImpactBudgetaireReforme[] {
    try {
      const data = localStorage.getItem(this.storageImpactsKey);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Erreur lecture impacts réformes', e);
    }
    this.saveImpactsReformes(this.impactsReformesInitiaux);
    return this.impactsReformesInitiaux;
  }

  public static saveImpactsReformes(impacts: ImpactBudgetaireReforme[]): void {
    try {
      localStorage.setItem(this.storageImpactsKey, JSON.stringify(impacts));
    } catch (e) {
      console.error('Erreur sauvegarde impacts réformes', e);
    }
  }

  public static async ajouterImpactReforme(
    impact: Omit<ImpactBudgetaireReforme, 'id' | 'dateValidation' | 'validePar'>,
    currentUser: SIGEAUser
  ): Promise<ImpactBudgetaireReforme> {
    const list = this.getImpactsReformes();
    const newImpact: ImpactBudgetaireReforme = {
      ...impact,
      id: `IMP-BUD-${Date.now().toString().slice(-6)}`,
      dateValidation: new Date().toISOString().slice(0, 10),
      validePar: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role})`
    };

    list.unshift(newImpact);
    this.saveImpactsReformes(list);

    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'AJOUT_IMPACT_BUDGETAIRE_REFORME',
      entite: 'BUDGET_REFORME_RH',
      entiteId: newImpact.id,
      baseLegaleConcernee: 'Loi Organique N° 2012-09 relative aux Lois de Finances (LOLF)',
      donneesApres: JSON.stringify({ titre: newImpact.reformeTitre, soldeNet: newImpact.soldeNetBudgetaireFCFA }),
      statut: 'SUCCES'
    });

    return newImpact;
  }

  public static getSyntheseBudgetaire() {
    const lignes = this.getLignesBudgetaires();
    const impacts = this.getImpactsReformes();

    const totalDotation = lignes.reduce((acc, l) => acc + l.dotationAnnuelleFCFA, 0);
    const totalEngage = lignes.reduce((acc, l) => acc + l.creditsEngagesFCFA, 0);
    const totalDisponible = lignes.reduce((acc, l) => acc + l.creditsDisponiblesFCFA, 0);
    const tauxMoyenExecution = Math.round((totalEngage / totalDotation) * 100);

    const totalPostesImpactes = impacts.reduce((acc, i) => acc + i.effectifPostesImpactes, 0);
    const totalEconomiesIdentifiees = impacts.reduce((acc, i) => acc + i.economiesIdentifieesAnnuelleFCFA, 0);
    const totalIncidenceFinanciere = impacts.reduce((acc, i) => acc + i.incidenceFinanciereAnnuelleFCFA, 0);
    const soldeNetGlobal = totalIncidenceFinanciere - totalEconomiesIdentifiees;

    return {
      totalDotationFCFA: totalDotation,
      totalEngageFCFA: totalEngage,
      totalDisponibleFCFA: totalDisponible,
      tauxMoyenExecution,
      totalPostesImpactes,
      totalEconomiesIdentifieesFCFA: totalEconomiesIdentifiees,
      totalIncidenceFinanciereFCFA: totalIncidenceFinanciere,
      soldeNetGlobalFCFA: soldeNetGlobal
    };
  }
}
