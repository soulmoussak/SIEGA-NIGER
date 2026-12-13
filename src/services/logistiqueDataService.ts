/**
 * SIGEA-MEN Niger — Service Partagé Logistique Scolaire, Stocks & Distributions (DRFM / DIES)
 * Centralise les stocks de manuels/mobilier/kits, les bordereaux de distribution et les réquisitions
 * dans la base centrale partagée pour ModuleLogistique et CAMOS Primature.
 */

import { CamosCentralDbService } from './camosCentralDbService';
import type {
  DemandeMateriel,
  DistributionShipment,
  StockArticle
} from '../components/modules/ModuleLogistique';

const KEY_STOCKS = 'sigea_logistique_stocks_v1';
const KEY_DISTRIBUTIONS = 'sigea_logistique_distributions_v1';
const KEY_DEMANDES = 'sigea_logistique_demandes_v1';

export const LOGISTIQUE_INITIAL_STOCKS: StockArticle[] = [
  {
    id: 'STK-001',
    codeArticle: 'MAN-CP-FR-2026',
    designation: 'Manuels de Lecture et Français CP (Édition Officielle MEN)',
    categorie: 'MANUELS_LIVRETS',
    entrepotPrincipal: 'Magasin Central MEN - Zone Industrielle Niamey',
    quantiteTotale: 180000,
    quantiteReservee: 145000,
    quantiteDisponible: 35000,
    seuilAlerte: 25000,
    seuilCritique: 20000,
    uniteMesure: 'Exemplaires',
    conditionnement: 'Cartons de 50 manuels',
    coutUnitaireEstime: 2800,
    derniereReception: '2026-09-12',
    statut: 'DISPONIBLE',
    consommationMoyenneMensuelle: 16700,
    autonomieEstimeeMois: 2.1,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 120000, consommation: 14000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Mai 26', stockNiveau: 102000, consommation: 18000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Juin 26', stockNiveau: 88000, consommation: 14000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Juil 26', stockNiveau: 80000, consommation: 8000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Août 26', stockNiveau: 62000, consommation: 18000, dotationRecue: 0, seuilCritique: 20000 },
      { mois: 'Sept 26', stockNiveau: 35000, consommation: 27000, dotationRecue: 0, seuilCritique: 20000 }
    ]
  },
  {
    id: 'STK-002',
    codeArticle: 'KIT-ECOL-PRIM-NER',
    designation: 'Kits Scolaires Individuels Élève (Cahiers 100p, Stylos, Ardoise, Craies, Règle)',
    categorie: 'FOURNITURES_ELEVES',
    entrepotPrincipal: 'Dépôt Régional DREN Maradi',
    quantiteTotale: 320000,
    quantiteReservee: 290000,
    quantiteDisponible: 30000,
    seuilAlerte: 50000,
    seuilCritique: 40000,
    uniteMesure: 'Kits Complets',
    conditionnement: 'Lots de 20 kits',
    coutUnitaireEstime: 4500,
    derniereReception: '2026-09-08',
    statut: 'ALERTE_STOCK',
    consommationMoyenneMensuelle: 31500,
    autonomieEstimeeMois: 0.9,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 185000, consommation: 28000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Mai 26', stockNiveau: 152000, consommation: 33000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Juin 26', stockNiveau: 128000, consommation: 24000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Juil 26', stockNiveau: 112000, consommation: 16000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Août 26', stockNiveau: 82000, consommation: 30000, dotationRecue: 0, seuilCritique: 40000 },
      { mois: 'Sept 26', stockNiveau: 30000, consommation: 52000, dotationRecue: 0, seuilCritique: 40000 }
    ]
  },
  {
    id: 'STK-003',
    codeArticle: 'TAB-BANC-BI-2026',
    designation: 'Tables-Bancs Métalliques Biplaces Homologuées MEN (Norme Sahel)',
    categorie: 'MOBILIER_SCOLAIRE',
    entrepotPrincipal: 'Dépôt Régional DREN Tillabéri',
    quantiteTotale: 14500,
    quantiteReservee: 13800,
    quantiteDisponible: 700,
    seuilAlerte: 1500,
    seuilCritique: 1000,
    uniteMesure: 'Unités',
    conditionnement: 'Unités sous housse',
    coutUnitaireEstime: 32000,
    derniereReception: '2026-08-28',
    statut: 'RUPTURE_IMMINENTE',
    consommationMoyenneMensuelle: 1150,
    autonomieEstimeeMois: 0.6,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 6500, consommation: 1100, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Mai 26', stockNiveau: 5200, consommation: 1300, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Juin 26', stockNiveau: 4200, consommation: 1000, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Juil 26', stockNiveau: 3400, consommation: 800, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Août 26', stockNiveau: 2300, consommation: 1100, dotationRecue: 0, seuilCritique: 1000 },
      { mois: 'Sept 26', stockNiveau: 700, consommation: 1600, dotationRecue: 0, seuilCritique: 1000 }
    ]
  },
  {
    id: 'STK-004',
    codeArticle: 'MAT-DID-GEOM-ENS',
    designation: 'Boîtes Pédagogiques Grand Format Maître (Règle, Compas, Équerre pour Tableau Noir)',
    categorie: 'MATERIEL_DIDACTIQUE',
    entrepotPrincipal: 'Magasin Central MEN - Zone Industrielle Niamey',
    quantiteTotale: 9200,
    quantiteReservee: 6400,
    quantiteDisponible: 2800,
    seuilAlerte: 1000,
    seuilCritique: 500,
    uniteMesure: 'Boîtes',
    conditionnement: 'Cartons de 10 boîtes',
    coutUnitaireEstime: 18500,
    derniereReception: '2026-09-02',
    statut: 'DISPONIBLE',
    consommationMoyenneMensuelle: 760,
    autonomieEstimeeMois: 3.7,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 6800, consommation: 750, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Mai 26', stockNiveau: 5900, consommation: 900, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Juin 26', stockNiveau: 5200, consommation: 700, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Juil 26', stockNiveau: 4700, consommation: 500, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Août 26', stockNiveau: 3950, consommation: 750, dotationRecue: 0, seuilCritique: 500 },
      { mois: 'Sept 26', stockNiveau: 2800, consommation: 1150, dotationRecue: 0, seuilCritique: 500 }
    ]
  },
  {
    id: 'STK-005',
    codeArticle: 'KIT-URG-TENTE-ESU',
    designation: "Kits d'Urgence ESU (Tente Éducative 50 places + Équipements de Résilience)",
    categorie: 'KITS_URGENCE',
    entrepotPrincipal: 'Dépôt Prépositionné DREN Diffa',
    quantiteTotale: 450,
    quantiteReservee: 380,
    quantiteDisponible: 70,
    seuilAlerte: 100,
    seuilCritique: 80,
    uniteMesure: 'Kits Tentes',
    conditionnement: 'Palettes complètes',
    coutUnitaireEstime: 420000,
    derniereReception: '2026-09-18',
    statut: 'ALERTE_STOCK',
    consommationMoyenneMensuelle: 30,
    autonomieEstimeeMois: 2.3,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 220, consommation: 25, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Mai 26', stockNiveau: 190, consommation: 30, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Juin 26', stockNiveau: 165, consommation: 25, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Juil 26', stockNiveau: 130, consommation: 35, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Août 26', stockNiveau: 98, consommation: 32, dotationRecue: 0, seuilCritique: 80 },
      { mois: 'Sept 26', stockNiveau: 70, consommation: 28, dotationRecue: 0, seuilCritique: 80 }
    ]
  },
  {
    id: 'STK-006',
    codeArticle: 'MAN-CALC-CM2-2026',
    designation: "Livrets d'Apprentissage Mathématiques & Calcul Quotidien CM2",
    categorie: 'MANUELS_LIVRETS',
    entrepotPrincipal: 'Dépôt Régional DREN Zinder',
    quantiteTotale: 110000,
    quantiteReservee: 88000,
    quantiteDisponible: 22000,
    seuilAlerte: 15000,
    seuilCritique: 12000,
    uniteMesure: 'Exemplaires',
    conditionnement: 'Cartons de 50 livrets',
    coutUnitaireEstime: 2600,
    derniereReception: '2026-09-14',
    statut: 'DISPONIBLE',
    consommationMoyenneMensuelle: 10600,
    autonomieEstimeeMois: 2.1,
    historiqueMensuel: [
      { mois: 'Avr 26', stockNiveau: 75000, consommation: 9000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Mai 26', stockNiveau: 63000, consommation: 12000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Juin 26', stockNiveau: 54000, consommation: 9000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Juil 26', stockNiveau: 48000, consommation: 6000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Août 26', stockNiveau: 40000, consommation: 8000, dotationRecue: 0, seuilCritique: 12000 },
      { mois: 'Sept 26', stockNiveau: 22000, consommation: 18000, dotationRecue: 0, seuilCritique: 12000 }
    ]
  }
];

export const LOGISTIQUE_INITIAL_DISTRIBUTIONS: DistributionShipment[] = [
  {
    id: 'SHP-2026-001',
    numeroBordereau: 'BL-MEN-2026-0842',
    dateExpedition: '2026-09-20',
    dateReceptionPrevue: '2026-09-24',
    dateReceptionEffective: '2026-09-24',
    origineEntrepot: 'Magasin Central MEN Niamey',
    destinationEtablissement: 'École Primaire Château 1 (UEI-NIA-EP-0012)',
    codeUEI: 'UEI-NIA-EP-0012',
    region: 'Niamey',
    departement: 'Niamey 1',
    transporteur: 'Flotte Logistique MEN (Camion Régie NER-8492-RN)',
    chauffeurContact: 'M. Souley Mamane (+227 96 11 22 33)',
    articles: [
      { designation: 'Manuels de Lecture CP', quantite: 450, unite: 'Exemplaires' },
      { designation: 'Kits Scolaires Individuels Élève', quantite: 480, unite: 'Kits' },
      { designation: 'Boîtes Pédagogiques Maître', quantite: 8, unite: 'Boîtes' }
    ],
    statut: 'LIVRE_CONFORME',
    baseLegale: 'TJ-ARRETE-0116 / Titre V.6',
    responsableReception: 'M. Boubacar Seyni (Directeur)'
  },
  {
    id: 'SHP-2026-002',
    numeroBordereau: 'BL-MEN-2026-0843',
    dateExpedition: '2026-09-22',
    dateReceptionPrevue: '2026-09-26',
    origineEntrepot: 'Dépôt Régional DREN Tillabéri',
    destinationEtablissement: 'Circonscription ICEP Kollo (14 Écoles de brousse)',
    codeUEI: 'UEI-TIL-ICEP-KOL',
    region: 'Tillabéri',
    departement: 'Kollo',
    transporteur: 'Transport Express Sahélien (Convoi sécurisé)',
    chauffeurContact: 'M. Abdoulaye Garba (+227 90 44 55 66)',
    articles: [
      { designation: 'Tables-Bancs Métalliques Biplaces', quantite: 320, unite: 'Unités' },
      { designation: 'Kits Scolaires Individuels Élève', quantite: 1800, unite: 'Kits' }
    ],
    statut: 'EN_TRANSIT',
    baseLegale: 'TJ-ARRETE-0117'
  },
  {
    id: 'SHP-2026-003',
    numeroBordereau: 'BL-MEN-2026-0844',
    dateExpedition: '2026-09-24',
    dateReceptionPrevue: '2026-09-28',
    origineEntrepot: 'Magasin Central MEN Niamey',
    destinationEtablissement: 'Direction Départementale DDEN Mirriah',
    codeUEI: 'UEI-ZIN-DDEN-MIR',
    region: 'Zinder',
    departement: 'Mirriah',
    transporteur: 'Convoi Logistique Interurbain National',
    chauffeurContact: 'M. Chaibou Issoufou (+227 94 33 22 11)',
    articles: [
      { designation: "Livrets d'Apprentissage Mathématiques CM2", quantite: 4200, unite: 'Exemplaires' },
      { designation: 'Kits Scolaires Individuels Élève', quantite: 5000, unite: 'Kits' }
    ],
    statut: 'EN_PREPARATION',
    baseLegale: 'TJ-ARRETE-0116'
  }
];

export const LOGISTIQUE_INITIAL_DEMANDES: DemandeMateriel[] = [
  {
    id: 'REQ-2026-019',
    numeroRequisition: 'REQ-EP-CH1-2026-04',
    codeUEI: 'UEI-NIA-EP-0012',
    etablissementNom: 'École Primaire Château 1',
    region: 'Niamey',
    departement: 'Niamey 1',
    dateDemande: '2026-09-18',
    demandeurNom: 'M. Boubacar Seyni',
    demandeurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
    effectifEleves: 482,
    nombreSallesClasses: 8,
    urgence: 'NORMALE',
    motifJustification: "Arrivée de nouveaux inscrits au CI et usure de 40 tables-bancs survenue durant l'hivernage.",
    articlesDemandes: [
      { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 40, quantiteAccordee: 35, unite: 'Unités' },
      { designation: 'Kits Scolaires Individuels Élève', quantiteDemandee: 120, quantiteAccordee: 120, unite: 'Kits' },
      { designation: 'Craies Blanches & Couleurs (Paquets)', quantiteDemandee: 60, quantiteAccordee: 60, unite: 'Paquets de 100' }
    ],
    statut: 'APPROUVEE_DOTATION',
    avisInspecteur: 'Besoin avéré suite au contrôle de rentrée de la circonscription ICEP.'
  },
  {
    id: 'REQ-2026-020',
    numeroRequisition: 'REQ-CEG-GAM-2026-02',
    codeUEI: 'UEI-NIA-CEG-0004',
    etablissementNom: 'CEG Gamkalley Niamey',
    region: 'Niamey',
    departement: 'Niamey 4',
    dateDemande: '2026-09-22',
    demandeurNom: 'M. Salissou Garba',
    demandeurRole: 'ROLE_CEG_DIR',
    effectifEleves: 620,
    nombreSallesClasses: 12,
    urgence: 'HAUTE',
    motifJustification: 'Déficit aigu de manuels de sciences physiques et de géométrie pour les classes de 4ème et 3ème.',
    articlesDemandes: [
      { designation: 'Manuels de Sciences Physiques 3ème', quantiteDemandee: 150, unite: 'Exemplaires' },
      { designation: 'Boîtes Pédagogiques Maître', quantiteDemandee: 12, unite: 'Boîtes' }
    ],
    statut: 'VALIDEE_INSPECTION',
    avisInspecteur: "Conforme aux effectifs déclarés dans le SIGEA au titre de l'article 1.9."
  },
  {
    id: 'REQ-2026-021',
    numeroRequisition: 'REQ-EP-BOS-2026-01',
    codeUEI: 'UEI-DIF-BOS-0081',
    etablissementNom: 'École Primaire Bosso Centre',
    region: 'Diffa',
    departement: 'Bosso',
    dateDemande: '2026-09-23',
    demandeurNom: 'M. Moustapha Kaka',
    demandeurRole: 'ROLE_ETAB_DIR_PRIMAIRE',
    effectifEleves: 340,
    nombreSallesClasses: 6,
    urgence: 'URGENCE_ABSOLUE_CRIS',
    motifJustification: "Inondation majeure ayant détruit le magasin de vivres et le mobilier de 3 classes sous paillote.",
    articlesDemandes: [
      { designation: "Kits d'Urgence ESU Tentes Éducatives", quantiteDemandee: 3, unite: 'Kits Tentes' },
      { designation: 'Kits Scolaires Individuels Élève', quantiteDemandee: 250, unite: 'Kits' },
      { designation: 'Tables-Bancs Métalliques Biplaces', quantiteDemandee: 60, unite: 'Unités' }
    ],
    statut: 'SOUMISE',
    avisInspecteur: 'Transmission prioritaire demandée à la Cellule de Crise et à la DRFM.'
  }
];

export class LogistiqueDataService {
  static getStocks(): StockArticle[] {
    const stored = CamosCentralDbService.readCollection<StockArticle[]>(KEY_STOCKS, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_STOCKS, LOGISTIQUE_INITIAL_STOCKS);
    return LOGISTIQUE_INITIAL_STOCKS;
  }

  static saveStocks(next: StockArticle[]): void {
    CamosCentralDbService.writeCollection(KEY_STOCKS, next);
  }

  static getDistributions(): DistributionShipment[] {
    const stored = CamosCentralDbService.readCollection<DistributionShipment[]>(KEY_DISTRIBUTIONS, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_DISTRIBUTIONS, LOGISTIQUE_INITIAL_DISTRIBUTIONS);
    return LOGISTIQUE_INITIAL_DISTRIBUTIONS;
  }

  static saveDistributions(next: DistributionShipment[]): void {
    CamosCentralDbService.writeCollection(KEY_DISTRIBUTIONS, next);
  }

  static getDemandes(): DemandeMateriel[] {
    const stored = CamosCentralDbService.readCollection<DemandeMateriel[]>(KEY_DEMANDES, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_DEMANDES, LOGISTIQUE_INITIAL_DEMANDES);
    return LOGISTIQUE_INITIAL_DEMANDES;
  }

  static saveDemandes(next: DemandeMateriel[]): void {
    CamosCentralDbService.writeCollection(KEY_DEMANDES, next);
  }

  static getAggregatedSummary() {
    const stocks = this.getStocks();
    const distributions = this.getDistributions();
    const demandes = this.getDemandes();

    const articlesCritiques = stocks.filter((s) => s.quantiteDisponible < s.seuilCritique);
    const valeurStockDisponibleFcfa = stocks.reduce(
      (acc, s) => acc + s.quantiteDisponible * s.coutUnitaireEstime,
      0
    );
    const expeditionsLivrees = distributions.filter((d) => d.statut === 'LIVRE_CONFORME').length;
    const expeditionsEnTransit = distributions.filter(
      (d) => d.statut === 'EN_TRANSIT' || d.statut === 'EN_PREPARATION'
    ).length;
    const demandesUrgenceEsu = demandes.filter((d) => d.urgence === 'URGENCE_ABSOLUE_CRIS').length;

    return {
      stocks,
      distributions,
      demandes,
      totalArticlesReferences: stocks.length,
      articlesCritiquesCount: articlesCritiques.length,
      valeurStockDisponibleFcfa,
      totalExpeditions: distributions.length,
      expeditionsLivrees,
      expeditionsEnTransit,
      totalDemandes: demandes.length,
      demandesUrgenceEsu
    };
  }
}
