/**
 * SIGEA-MEN Niger - Service Métier 'Direction des Affaires Financières (DAF)'
 * Conforme à la Loi Organique N° 2012-09 relative aux Lois de Finances (LOLF),
 * au Décret N° 2021-349/PRN/MEN et aux règles de la comptabilité publique du Niger.
 * 
 * Sous-modules :
 * 1. Gestion Budgétaire (Budget-Programme LOLF, Prog 021/022/023, Titres 2, 3 et 5, CDMT)
 * 2. Exécution des Dépenses (Chaîne Engagement -> Liquidation -> Mandat -> Paiement)
 * 3. Suivi Comptable & Comptabilité Matières (Immobilisations, inventaire, réformes)
 * 4. Reddition de Comptes & Suivi des Crédits Délégués (DREN, DDEN, IES, COGES)
 */

import { AuditLogger } from './auditLogger';
import { CentralDataRegistryService } from './centralDataRegistryService';
import { CamosCentralDbService } from './camosCentralDbService';

export type TitreDepenseLOLF = 'TITRE_2_PERSONNEL' | 'TITRE_3_BIENS_SERVICES' | 'TITRE_5_INVESTISSEMENT';
export type ProgrammeLOLF = 'PROG_021_ENSEIGNEMENT_BASE' | 'PROG_022_ENSEIGNEMENT_SECONDAIRE' | 'PROG_023_PILOTAGE_SOUTIEN';

export interface LigneBudgetaireLOLF {
  id: string;
  codeLigne: string;
  libelle: string;
  programme: ProgrammeLOLF;
  titre: TitreDepenseLOLF;
  dotationInitialeFCFA: number;
  creditsOuvertsFCFA: number;
  engagementsFCFA: number;
  liquidationsFCFA: number;
  mandatementsFCFA: number;
  tauxExecution: number;
  soldeDisponibleFCFA: number;
  statutAlerte: 'NORMAL' | 'VIGILANCE_80' | 'EPUISE';
}

export interface MandatExecutionDepense {
  id: string;
  referenceMandat: string;
  codeLigneBudgetaire: string;
  dateEmission: string;
  beneficiaireNom: string;
  beneficiaireNIF: string;
  montantFCFA: number;
  objetDepense: string;
  etapeChaine: 'ENGAGEMENT' | 'LIQUIDATION' | 'ORDONNANCEMENT' | 'PAYE_TRESOR';
  visaControleurFinancier: boolean;
  dateVisaCF?: string;
  bonEngagementNumero: string;
  factureNumero: string;
  pvReceptionNumero?: string;
  quittanceTresorNumero?: string;
  statutValidation: 'EN_INSTRUCTION' | 'VISE_DAF' | 'ORDONNANCE_SG' | 'PAYE';
}

export interface CreditDelegueTerritoire {
  id: string;
  referenceDelegation: string;
  structureBeneficiaire: string;
  typeStructure: 'DREN' | 'DDEN' | 'INSPECTION_ICEP' | 'COGES_ETABLISSEMENT';
  region: string;
  objetDotation: string;
  montantDelegueFCFA: number;
  montantDepenseJustifieFCFA: number;
  soldeRestantFCFA: number;
  tauxJustification: number;
  dateMiseADisposition: string;
  dateLimiteReddition: string;
  piecesFourniesCount: number;
  statutReddition: 'EN_ATTENTE_PIECES' | 'DOSSIER_RECU_EN_REVUE' | 'QUITUS_DELIVRE' | 'RESERVES_MISES';
  visaComptableDAF: string;
  observations: string;
}

export interface ImmobilisationMatiere {
  id: string;
  codeInventaire: string;
  designation: string;
  categorie: 'MOBILIER_SCOLAIRE' | 'VEHICULES_LOGISTIQUE' | 'PARC_INFORMATIQUE' | 'EQUIPEMENT_LABO' | 'BATIMENT_SCOLAIRE';
  localisationStructure: string;
  region: string;
  quantite: number;
  valeurAcquisitionFCFA: number;
  dateAcquisition: string;
  etatMateriel: 'NEUF' | 'BON_ETAT' | 'A_REPARER' | 'HORS_USAGE_REFORME';
  responsableAffectataire: string;
}

export class DAFDataService {
  private static readonly STORAGE_KEY_BUDGET = 'sigea_daf_lignes_budget_v1';
  private static readonly STORAGE_KEY_DEPENSES = 'sigea_daf_mandats_depenses_v1';
  private static readonly STORAGE_KEY_DELEGATIONS = 'sigea_daf_credits_delegues_v1';
  private static readonly STORAGE_KEY_MATIERES = 'sigea_daf_immobilisations_v1';
  private static readonly LISTENERS: Array<() => void> = [];

  // --- GESTION BUDGÉTAIRE ---
  public static getLignesBudgetaires(): LigneBudgetaireLOLF[] {
    const stored = CamosCentralDbService.readCollection<LigneBudgetaireLOLF[]>(this.STORAGE_KEY_BUDGET, []);
    if (stored.length > 0) return stored;
    const defaults = this.buildDefaultBudget();
    this.saveLignesBudgetaires(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveLignesBudgetaires(data: LigneBudgetaireLOLF[], authorLogin: string): void {
    try {
      CamosCentralDbService.writeCollection(this.STORAGE_KEY_BUDGET, data);
      this.notifyListeners();
      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_DAF',
        action: 'UPDATE_LIGNES_BUDGETAIRES_DAF',
        entite: 'DAF_BUDGET_LOLF',
        entiteId: `BUD-${Date.now()}`,
        baseLegaleConcernee: 'Loi de Finances N° 2025-48 ; LOLF N° 2012-09',
        donneesApres: JSON.stringify({ count: data.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde budget DAF:', err);
    }
  }

  // --- EXÉCUTION DES DÉPENSES ---
  public static getMandats(): MandatExecutionDepense[] {
    const stored = CamosCentralDbService.readCollection<MandatExecutionDepense[]>(this.STORAGE_KEY_DEPENSES, []);
    if (stored.length > 0) return stored;
    const defaults = this.buildDefaultMandats();
    this.saveMandats(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveMandats(data: MandatExecutionDepense[], authorLogin: string): void {
    try {
      CamosCentralDbService.writeCollection(this.STORAGE_KEY_DEPENSES, data);
      this.notifyListeners();
      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_DAF',
        action: 'UPDATE_MANDATS_EXECUTION_DEPENSES',
        entite: 'DAF_MANDATS',
        entiteId: `DEP-${Date.now()}`,
        baseLegaleConcernee: 'Règlement Général sur la Comptabilité Publique',
        donneesApres: JSON.stringify({ count: data.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde mandats DAF:', err);
    }
  }

  public static enregistrerMandat(mandat: MandatExecutionDepense, authorLogin: string): MandatExecutionDepense {
    const list = this.getMandats();
    const idx = list.findIndex(m => m.id === mandat.id);
    if (idx >= 0) {
      list[idx] = mandat;
    } else {
      list.unshift(mandat);
    }
    this.saveMandats(list, authorLogin);

    // Mettre à jour CentralDataRegistryService
    CentralDataRegistryService.updateIndicateur(
      'DAF',
      'DAF-BUDGET-TOTAL',
      '315.4',
      authorLogin
    );

    return mandat;
  }

  public static passerEtapeMandat(mandatId: string, nouvelleEtape: 'LIQUIDATION' | 'ORDONNANCEMENT' | 'PAYE_TRESOR', authorLogin: string): void {
    const list = this.getMandats();
    const m = list.find(mand => mand.id === mandatId);
    if (m) {
      m.etapeChaine = nouvelleEtape;
      if (nouvelleEtape === 'ORDONNANCEMENT') {
        m.statutValidation = 'ORDONNANCE_SG';
      } else if (nouvelleEtape === 'PAYE_TRESOR') {
        m.statutValidation = 'PAYE';
        m.quittanceTresorNumero = `QUIT-TRESOR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      }
      this.saveMandats(list, authorLogin);
    }
  }

  // --- REDDITION DE COMPTES & CRÉDITS DÉLÉGUÉS ---
  public static getCreditsDelegues(): CreditDelegueTerritoire[] {
    const stored = CamosCentralDbService.readCollection<CreditDelegueTerritoire[]>(this.STORAGE_KEY_DELEGATIONS, []);
    if (stored.length > 0) return stored;
    const defaults = this.buildDefaultCreditsDelegues();
    this.saveCreditsDelegues(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveCreditsDelegues(data: CreditDelegueTerritoire[], authorLogin: string): void {
    try {
      CamosCentralDbService.writeCollection(this.STORAGE_KEY_DELEGATIONS, data);
      this.notifyListeners();
      AuditLogger.log({
        login: authorLogin,
        role: 'ROLE_DIR_DAF',
        action: 'UPDATE_CREDITS_DELEGUES_REDDITION',
        entite: 'DAF_DELEGATIONS',
        entiteId: `DEL-${Date.now()}`,
        baseLegaleConcernee: 'Nomenclature des Pièces Justificatives des Dépenses Publiques',
        donneesApres: JSON.stringify({ count: data.length }),
        statut: 'SUCCES'
      });
    } catch (err) {
      console.error('Erreur sauvegarde délégations DAF:', err);
    }
  }

  public static validerRedditionComptes(delegationId: string, nouveauStatut: 'QUITUS_DELIVRE' | 'RESERVES_MISES', montantJustifie: number, authorLogin: string): void {
    const list = this.getCreditsDelegues();
    const d = list.find(del => del.id === delegationId);
    if (d) {
      d.montantDepenseJustifieFCFA = montantJustifie;
      d.soldeRestantFCFA = Math.max(0, d.montantDelegueFCFA - montantJustifie);
      d.tauxJustification = Math.min(100, Math.round((montantJustifie / d.montantDelegueFCFA) * 100));
      d.statutReddition = nouveauStatut;
      d.visaComptableDAF = `Visa Payeur Central DAF - ${authorLogin} - ${new Date().toISOString().slice(0, 10)}`;
      this.saveCreditsDelegues(list, authorLogin);
    }
  }

  // --- IMMOBILISATIONS & COMPTABILITÉ MATIÈRES ---
  public static getImmobilisations(): ImmobilisationMatiere[] {
    const stored = CamosCentralDbService.readCollection<ImmobilisationMatiere[]>(this.STORAGE_KEY_MATIERES, []);
    if (stored.length > 0) return stored;
    const defaults = this.buildDefaultImmobilisations();
    this.saveImmobilisations(defaults, 'SYSTEM_INIT');
    return defaults;
  }

  public static saveImmobilisations(data: ImmobilisationMatiere[], authorLogin: string): void {
    try {
      CamosCentralDbService.writeCollection(this.STORAGE_KEY_MATIERES, data);
      this.notifyListeners();
    } catch (err) {
      console.error('Erreur sauvegarde immobilisations:', err);
    }
  }

  public static getAggregatedLolfSummary() {
    const lignes = this.getLignesBudgetaires();
    const mandats = this.getMandats();
    const delegations = this.getCreditsDelegues();

    const totalCreditsOuvertsFcfa = lignes.reduce((acc, l) => acc + l.creditsOuvertsFCFA, 0);
    const totalEngagementsFcfa = lignes.reduce((acc, l) => acc + l.engagementsFCFA, 0);
    const totalMandatementsFcfa = lignes.reduce((acc, l) => acc + l.mandatementsFCFA, 0);
    const tauxExecutionPonderePct =
      totalCreditsOuvertsFcfa > 0
        ? Number(((totalEngagementsFcfa / totalCreditsOuvertsFcfa) * 100).toFixed(1))
        : 0;
    const lignesEnVigilance = lignes.filter((l) => l.statutAlerte !== 'NORMAL').length;

    const totalMandatsFcfa = mandats.reduce((acc, m) => acc + m.montantFCFA, 0);
    const mandatsPayes = mandats.filter((m) => m.statutValidation === 'PAYE').length;

    const totalDelegueFcfa = delegations.reduce((acc, d) => acc + d.montantDelegueFCFA, 0);
    const totalJustifieFcfa = delegations.reduce((acc, d) => acc + d.montantDepenseJustifieFCFA, 0);
    const tauxJustificationMoyenPct =
      totalDelegueFcfa > 0 ? Number(((totalJustifieFcfa / totalDelegueFcfa) * 100).toFixed(1)) : 0;
    const delegationsAvecReservesOuAttente = delegations.filter(
      (d) => d.statutReddition === 'RESERVES_MISES' || d.statutReddition === 'EN_ATTENTE_PIECES'
    ).length;

    return {
      lignes,
      mandats,
      delegations,
      lignesCount: lignes.length,
      lignesEnVigilance,
      totalCreditsOuvertsFcfa,
      totalEngagementsFcfa,
      totalMandatementsFcfa,
      tauxExecutionPonderePct,
      mandatsCount: mandats.length,
      mandatsPayes,
      totalMandatsFcfa,
      delegationsCount: delegations.length,
      totalDelegueFcfa,
      totalJustifieFcfa,
      tauxJustificationMoyenPct,
      delegationsAvecReservesOuAttente
    };
  }

  // --- LISTENERS ---
  public static subscribe(cb: () => void): () => void {
    this.LISTENERS.push(cb);
    return () => {
      const idx = this.LISTENERS.indexOf(cb);
      if (idx >= 0) this.LISTENERS.splice(idx, 1);
    };
  }

  private static notifyListeners(): void {
    this.LISTENERS.forEach(cb => {
      try { cb(); } catch (err) { console.error(err); }
    });
  }

  // --- DONNÉES PAR DÉFAUT DU MINISTÈRE ---
  private static buildDefaultBudget(): LigneBudgetaireLOLF[] {
    return [
      {
        id: 'LIG-01',
        codeLigne: 'MEN-P021-T2-6011',
        libelle: 'Rémunérations & Traitements des Enseignants Titulaires de Base (CI à CM2)',
        programme: 'PROG_021_ENSEIGNEMENT_BASE',
        titre: 'TITRE_2_PERSONNEL',
        dotationInitialeFCFA: 145000000000,
        creditsOuvertsFCFA: 148500000000,
        engagementsFCFA: 141200000000,
        liquidationsFCFA: 139800000000,
        mandatementsFCFA: 139800000000,
        tauxExecution: 94.1,
        soldeDisponibleFCFA: 7300000000,
        statutAlerte: 'NORMAL'
      },
      {
        id: 'LIG-02',
        codeLigne: 'MEN-P021-T2-6012',
        libelle: 'Pécules des Enseignants Contractuels de l\'Éducation de Base',
        programme: 'PROG_021_ENSEIGNEMENT_BASE',
        titre: 'TITRE_2_PERSONNEL',
        dotationInitialeFCFA: 98000000000,
        creditsOuvertsFCFA: 100100000000,
        engagementsFCFA: 96800000000,
        liquidationsFCFA: 95400000000,
        mandatementsFCFA: 95400000000,
        tauxExecution: 95.3,
        soldeDisponibleFCFA: 3300000000,
        statutAlerte: 'NORMAL'
      },
      {
        id: 'LIG-03',
        codeLigne: 'MEN-P021-T3-6120',
        libelle: 'Dotations en Manuels Didactiques, Fournitures Scolaires & Kits INDAP',
        programme: 'PROG_021_ENSEIGNEMENT_BASE',
        titre: 'TITRE_3_BIENS_SERVICES',
        dotationInitialeFCFA: 18500000000,
        creditsOuvertsFCFA: 18500000000,
        engagementsFCFA: 17200000000,
        liquidationsFCFA: 16100000000,
        mandatementsFCFA: 15800000000,
        tauxExecution: 85.4,
        soldeDisponibleFCFA: 1300000000,
        statutAlerte: 'VIGILANCE_80'
      },
      {
        id: 'LIG-04',
        codeLigne: 'MEN-P021-T3-6145',
        libelle: 'Subventions de Fonctionnement Décentralisées aux Comités COGES/CGDES',
        programme: 'PROG_021_ENSEIGNEMENT_BASE',
        titre: 'TITRE_3_BIENS_SERVICES',
        dotationInitialeFCFA: 14200000000,
        creditsOuvertsFCFA: 14200000000,
        engagementsFCFA: 14200000000,
        liquidationsFCFA: 13800000000,
        mandatementsFCFA: 13800000000,
        tauxExecution: 97.2,
        soldeDisponibleFCFA: 0,
        statutAlerte: 'EPUISE'
      },
      {
        id: 'LIG-05',
        codeLigne: 'MEN-P022-T5-7010',
        libelle: 'Investissements Équipements Didactiques & Laboratoires des Lycées',
        programme: 'PROG_022_ENSEIGNEMENT_SECONDAIRE',
        titre: 'TITRE_5_INVESTISSEMENT',
        dotationInitialeFCFA: 22400000000,
        creditsOuvertsFCFA: 22400000000,
        engagementsFCFA: 19800000000,
        liquidationsFCFA: 18200000000,
        mandatementsFCFA: 17500000000,
        tauxExecution: 78.1,
        soldeDisponibleFCFA: 2600000000,
        statutAlerte: 'NORMAL'
      },
      {
        id: 'LIG-06',
        codeLigne: 'MEN-P023-T5-7025',
        libelle: 'Programme National de Remplacement des Paillotes (Zéro Paillote DIES)',
        programme: 'PROG_023_PILOTAGE_SOUTIEN',
        titre: 'TITRE_5_INVESTISSEMENT',
        dotationInitialeFCFA: 44400000000,
        creditsOuvertsFCFA: 44400000000,
        engagementsFCFA: 42100000000,
        liquidationsFCFA: 39500000000,
        mandatementsFCFA: 38900000000,
        tauxExecution: 87.6,
        soldeDisponibleFCFA: 2300000000,
        statutAlerte: 'NORMAL'
      }
    ];
  }

  private static buildDefaultMandats(): MandatExecutionDepense[] {
    return [
      {
        id: 'MND-2026-001',
        referenceMandat: 'MANDAT-MEN-2026-N°0894',
        codeLigneBudgetaire: 'MEN-P021-T3-6120',
        dateEmission: '2026-09-22',
        beneficiaireNom: 'Imprimerie Nationale du Niger (INDAP)',
        beneficiaireNIF: 'NIF-INDAP-002148',
        montantFCFA: 1250000000,
        objetDepense: 'Tirage et livraison de 350 000 manuels de lecture et calcul CI-CP pour les 8 DRENs',
        etapeChaine: 'PAYE_TRESOR',
        visaControleurFinancier: true,
        dateVisaCF: '2026-09-25',
        bonEngagementNumero: 'BE-DAF-2026-0314',
        factureNumero: 'FACT-INDAP-2026-091',
        pvReceptionNumero: 'PV-DIES-REC-2026-042',
        quittanceTresorNumero: 'QUIT-TRESOR-2026-8812',
        statutValidation: 'PAYE'
      },
      {
        id: 'MND-2026-002',
        referenceMandat: 'MANDAT-MEN-2026-N°0912',
        codeLigneBudgetaire: 'MEN-P021-T3-6145',
        dateEmission: '2026-09-28',
        beneficiaireNom: 'Régie Centrale des Subventions Scolaires COGES',
        beneficiaireNIF: 'NIF-MEN-REGIE-01',
        montantFCFA: 4200000000,
        objetDepense: 'Virement de la 1ère tranche des subventions directes aux 18 500 comités COGES',
        etapeChaine: 'PAYE_TRESOR',
        visaControleurFinancier: true,
        dateVisaCF: '2026-09-29',
        bonEngagementNumero: 'BE-DAF-2026-0388',
        factureNumero: 'ETAT-SUBV-COGES-T1',
        quittanceTresorNumero: 'QUIT-TRESOR-2026-9041',
        statutValidation: 'PAYE'
      },
      {
        id: 'MND-2026-003',
        referenceMandat: 'MANDAT-MEN-2026-N°0955',
        codeLigneBudgetaire: 'MEN-P022-T5-7010',
        dateEmission: '2026-10-04',
        beneficiaireNom: 'Société Nigérienne de Didactique & Sciences (SONIDIS)',
        beneficiaireNIF: 'NIF-SONIDIS-8841',
        montantFCFA: 680000000,
        objetDepense: 'Dotation de 42 lycées en kits de verrerie, microscopes et réactifs de laboratoire',
        etapeChaine: 'ORDONNANCEMENT',
        visaControleurFinancier: true,
        dateVisaCF: '2026-10-06',
        bonEngagementNumero: 'BE-DAF-2026-0422',
        factureNumero: 'FACT-SONIDIS-2026-18',
        pvReceptionNumero: 'PV-DESP-REC-2026-11',
        statutValidation: 'ORDONNANCE_SG'
      }
    ];
  }

  private static buildDefaultCreditsDelegues(): CreditDelegueTerritoire[] {
    return [
      {
        id: 'DEL-2026-01',
        referenceDelegation: 'DEL-CREDIT-DREN-MAR-01',
        structureBeneficiaire: 'Direction Régionale de l\'Éducation de Maradi (DREN Maradi)',
        typeStructure: 'DREN',
        region: 'Maradi',
        objetDotation: 'Frais de fonctionnement des examens blancs CEP et carburant des inspections',
        montantDelegueFCFA: 145000000,
        montantDepenseJustifieFCFA: 140000000,
        soldeRestantFCFA: 5000000,
        tauxJustification: 96.6,
        dateMiseADisposition: '2026-08-15',
        dateLimiteReddition: '2026-10-15',
        piecesFourniesCount: 42,
        statutReddition: 'QUITUS_DELIVRE',
        visaComptableDAF: 'Visa Payeur Central DAF - M. Issaka Seyni - 2026-10-02',
        observations: 'Dossier de reddition complet avec factures acquittées et bons de caisse réguliers.'
      },
      {
        id: 'DEL-2026-02',
        referenceDelegation: 'DEL-CREDIT-DREN-TIL-02',
        structureBeneficiaire: 'Direction Régionale de l\'Éducation de Tillabéri (DREN Tillabéri)',
        typeStructure: 'DREN',
        region: 'Tillabéri',
        objetDotation: 'Appui d\'urgence aux écoles délocalisées ESU et cantines d\'accueil des PDI',
        montantDelegueFCFA: 180000000,
        montantDepenseJustifieFCFA: 162000000,
        soldeRestantFCFA: 18000000,
        tauxJustification: 90.0,
        dateMiseADisposition: '2026-08-20',
        dateLimiteReddition: '2026-10-20',
        piecesFourniesCount: 56,
        statutReddition: 'DOSSIER_RECU_EN_REVUE',
        visaComptableDAF: 'En cours d\'apurement comptable',
        observations: 'Régie d\'avances contrôlée sur pièces. Quelques factures de vivres à contresigner.'
      },
      {
        id: 'DEL-2026-03',
        referenceDelegation: 'DEL-CREDIT-COGES-NIA-03',
        structureBeneficiaire: 'Régie des COGES Arrondissement Niamey 1',
        typeStructure: 'COGES_ETABLISSEMENT',
        region: 'Niamey',
        objetDotation: 'Subventions directes pour menue maintenance des salles de classe et produits d\'hygiène',
        montantDelegueFCFA: 85000000,
        montantDepenseJustifieFCFA: 85000000,
        soldeRestantFCFA: 0,
        tauxJustification: 100.0,
        dateMiseADisposition: '2026-09-01',
        dateLimiteReddition: '2026-10-30',
        piecesFourniesCount: 88,
        statutReddition: 'QUITUS_DELIVRE',
        visaComptableDAF: 'Visa Payeur Central DAF - M. Issaka Seyni - 2026-10-05',
        observations: 'Quitus financier délivré après vérification des PV d\'assemblées générales COGES.'
      }
    ];
  }

  private static buildDefaultImmobilisations(): ImmobilisationMatiere[] {
    return [
      {
        id: 'MAT-01',
        codeInventaire: 'MEN-INV-2026-MOB-014',
        designation: 'Lot de 25 000 Tables-bancs biplaces en bois local et fer forgé',
        categorie: 'MOBILIER_SCOLAIRE',
        localisationStructure: 'Écoles Primaires et CEG Région de Maradi',
        region: 'Maradi',
        quantite: 25000,
        valeurAcquisitionFCFA: 875000000,
        dateAcquisition: '2026-09-10',
        etatMateriel: 'BON_ETAT',
        responsableAffectataire: 'DREN Maradi / IES'
      },
      {
        id: 'MAT-02',
        codeInventaire: 'MEN-INV-2026-LOG-004',
        designation: 'Véhicules 4x4 Tout-Terrain pour Inspections Itinérantes ICEP',
        categorie: 'VEHICULES_LOGISTIQUE',
        localisationStructure: 'Parc Automobile Central DAF Niamey',
        region: 'Niamey',
        quantite: 16,
        valeurAcquisitionFCFA: 480000000,
        dateAcquisition: '2026-07-20',
        etatMateriel: 'NEUF',
        responsableAffectataire: 'Chef Division Logistique DAF'
      },
      {
        id: 'MAT-03',
        codeInventaire: 'MEN-INV-2026-INF-088',
        designation: 'Serveurs Locaux Hors-Ligne Kolibri & Flotte de 1 200 Tablettes Solaires',
        categorie: 'PARC_INFORMATIQUE',
        localisationStructure: 'Centres de Formation ENI et Écoles Pilotes',
        region: 'Zinder',
        quantite: 1200,
        valeurAcquisitionFCFA: 192000000,
        dateAcquisition: '2026-08-05',
        etatMateriel: 'NEUF',
        responsableAffectataire: 'DFIC & DSI'
      }
    ];
  }
}
