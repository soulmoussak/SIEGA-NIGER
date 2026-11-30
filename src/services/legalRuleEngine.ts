import { TEXTES_JURIDIQUES_REF } from '../data/textesJuridiques';
import { TexteJuridique } from '../types/sigea';

export interface ValidationBaseLegaleResult {
  estValide: boolean;
  texte?: TexteJuridique;
  codeErreur?: 'BASE_LEGALE_MANQUANTE' | 'TEXTE_INTROUVABLE' | 'TEXTE_ABROGE' | 'TEXTE_SUSPENDU';
  message: string;
}

export class LegalRuleEngine {
  /**
   * Vérifie la conformité de la base légale selon l'article 1.7 du CCT SIGEA-MEN
   */
  static validerBaseLegale(baseLegaleId?: string): ValidationBaseLegaleResult {
    if (!baseLegaleId || baseLegaleId.trim() === '') {
      return {
        estValide: false,
        codeErreur: 'BASE_LEGALE_MANQUANTE',
        message: 'Violation Art. 1.7: Aucune action administrative ou modification de données ne peut être exécutée sans référence à une base légale obligatoire.'
      };
    }

    const texte = TEXTES_JURIDIQUES_REF.find(t => t.id === baseLegaleId || t.refTexte.toLowerCase().includes(baseLegaleId.toLowerCase()));
    
    if (!texte) {
      return {
        estValide: false,
        codeErreur: 'TEXTE_INTROUVABLE',
        message: `Le texte juridique référencé "${baseLegaleId}" n'est pas répertorié dans le Registre Officiel des Textes du MEN.`
      };
    }

    if (texte.statut === 'ABROGE') {
      return {
        estValide: false,
        texte,
        codeErreur: 'TEXTE_ABROGE',
        message: `Blocage légal: Le texte "${texte.refTexte}" est ABROGÉ depuis le ${texte.dateAbrogation || 'récemment'}. Toute action fondée sur ce texte est interdite.`
      };
    }

    if (texte.statut === 'SUSPENDU') {
      return {
        estValide: false,
        texte,
        codeErreur: 'TEXTE_SUSPENDU',
        message: `Blocage légal: Le texte "${texte.refTexte}" est actuellement SUSPENDU par l'autorité compétente.`
      };
    }

    return {
      estValide: true,
      texte,
      message: `Action légalement fondée sur: ${texte.refTexte} (${texte.statut})`
    };
  }

  static getTousLesTextes(): TexteJuridique[] {
    return TEXTES_JURIDIQUES_REF;
  }
}
