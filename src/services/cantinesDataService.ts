/**
 * SIGEA-MEN Niger — Service Partagé Cantines & Nutrition Scolaire (PAM / DIES / MEN)
 * Centralise les cantines, stocks alimentaires et convois pour ModuleCantinesNutrition et CAMOS Primature.
 */

import {
  CANTINES_ETABLISSEMENTS_INITIAL,
  CantineEtablissement,
  CONVOIS_LOGISTIQUE_INITIAL,
  ConvoiLivraisonPAM,
  STOCKS_ALIMENTAIRES_INITIAL,
  StockAlimentaireItem
} from '../data/cantinesNutritionData';
import { CamosCentralDbService } from './camosCentralDbService';

const KEY_CANTINES = 'sigea_cantines_etablissements_v1';
const KEY_STOCKS = 'sigea_cantines_stocks_v1';
const KEY_CONVOIS = 'sigea_cantines_convois_v1';

export class CantinesDataService {
  static getCantines(): CantineEtablissement[] {
    const stored = CamosCentralDbService.readCollection<CantineEtablissement[]>(KEY_CANTINES, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_CANTINES, CANTINES_ETABLISSEMENTS_INITIAL);
    return CANTINES_ETABLISSEMENTS_INITIAL;
  }

  static saveCantines(next: CantineEtablissement[]): void {
    CamosCentralDbService.writeCollection(KEY_CANTINES, next);
  }

  static getStocks(): StockAlimentaireItem[] {
    const stored = CamosCentralDbService.readCollection<StockAlimentaireItem[]>(KEY_STOCKS, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_STOCKS, STOCKS_ALIMENTAIRES_INITIAL);
    return STOCKS_ALIMENTAIRES_INITIAL;
  }

  static saveStocks(next: StockAlimentaireItem[]): void {
    CamosCentralDbService.writeCollection(KEY_STOCKS, next);
  }

  static getConvois(): ConvoiLivraisonPAM[] {
    const stored = CamosCentralDbService.readCollection<ConvoiLivraisonPAM[]>(KEY_CONVOIS, []);
    if (stored.length > 0) return stored;
    CamosCentralDbService.writeCollection(KEY_CONVOIS, CONVOIS_LOGISTIQUE_INITIAL);
    return CONVOIS_LOGISTIQUE_INITIAL;
  }

  static saveConvois(next: ConvoiLivraisonPAM[]): void {
    CamosCentralDbService.writeCollection(KEY_CONVOIS, next);
  }

  static getAggregatedSummary() {
    const cantines = this.getCantines();
    const stocks = this.getStocks();
    const convois = this.getConvois();

    const totalRationnaires = cantines.reduce((acc, c) => acc + c.effectifRationnaires, 0);
    const totalFilles = cantines.reduce((acc, c) => acc + c.filles, 0);
    const totalGarcons = cantines.reduce((acc, c) => acc + c.garcons, 0);
    const cantinesPleinRegime = cantines.filter((c) => c.statutFonctionnement === 'ACTIVE_PLEIN_REGIME').length;
    const cantinesCritiques = cantines.filter(
      (c) => c.statutFonctionnement === 'STOCK_CRITIQUE' || c.statutFonctionnement === 'RUPTURE_IMMINENTE'
    ).length;
    const stocksSousSeuil = stocks.filter((s) => s.quantiteEnStockKg <= s.seuilAlerteKg).length;
    const stockTotalKg = stocks.reduce((acc, s) => acc + s.quantiteEnStockKg, 0);
    const tonnageConvoisEnRoute = convois
      .filter((c) => c.statutConvoi === 'EN_ROUTE')
      .reduce((acc, c) => acc + c.tonnageTotalTonnes, 0);
    const tonnageConvoisLivres = convois
      .filter((c) => c.statutConvoi === 'LIVRE_CONFORME')
      .reduce((acc, c) => acc + c.tonnageTotalTonnes, 0);

    return {
      cantines,
      stocks,
      convois,
      totalCantines: cantines.length,
      cantinesPleinRegime,
      cantinesCritiques,
      totalRationnaires,
      totalFilles,
      totalGarcons,
      stocksSousSeuil,
      stockTotalKg,
      tonnageConvoisEnRoute,
      tonnageConvoisLivres
    };
  }
}
