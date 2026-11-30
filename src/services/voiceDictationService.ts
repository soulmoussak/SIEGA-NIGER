/**
 * SIGEA-MEN Niger V5.0 - Service de Dictée Vocale & Saisie Terrain
 * Reconnaissance vocale Web Speech API avec conversion intelligente des nombres en français
 * et ponctuation administrative pour les agents sur le terrain sans clavier physique.
 */

export interface VoiceLanguageOption {
  code: string;
  label: string;
  flag: string;
  isNationalLanguage?: boolean;
}

export const SUPPORTED_VOICE_LANGUAGES: VoiceLanguageOption[] = [
  { code: 'fr-FR', label: 'Français (Officiel)', flag: '🇳🇪' },
  { code: 'ha-NE', label: 'Hausa (Harshen Kasa)', flag: '🇳🇪', isNationalLanguage: true },
  { code: 'dje-NE', label: 'Zarma (Ciine)', flag: '🇳🇪', isNationalLanguage: true },
  { code: 'en-US', label: 'Anglais (International)', flag: '🌐' }
];

export class VoiceDictationService {
  /**
   * Vérifie si l'API Web Speech est disponible dans le navigateur
   */
  public static isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition ||
      (window as any).mozSpeechRecognition ||
      (window as any).msSpeechRecognition
    );
  }

  /**
   * Instancie un objet SpeechRecognition configuré
   */
  public static createRecognition(options: {
    language?: string;
    continuous?: boolean;
    interimResults?: boolean;
  } = {}): any {
    if (!this.isSupported()) return null;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition ||
      (window as any).mozSpeechRecognition ||
      (window as any).msSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.lang = options.language || 'fr-FR';
    recognition.continuous = options.continuous !== undefined ? options.continuous : true;
    recognition.interimResults = options.interimResults !== undefined ? options.interimResults : true;
    recognition.maxAlternatives = 1;

    return recognition;
  }

  /**
   * Normalisation et conversion des commandes orales de ponctuation administrative
   */
  public static formatPunctuation(text: string): string {
    let formatted = text;

    // Commandes orales courantes en administration francophone
    const punctuationMap: [RegExp, string][] = [
      [/\b(point à la ligne|nouveau paragraphe)\b/gi, '\n\n'],
      [/\b(à la ligne|retour à la ligne)\b/gi, '\n'],
      [/\bpoint virgule\b/gi, ';'],
      [/\bdeux points\b/gi, ':'],
      [/\bpoint d'interrogation\b/gi, '?'],
      [/\bpoint d'exclamation\b/gi, '!'],
      [/\bpoint\b/gi, '.'],
      [/\bvirgule\b/gi, ','],
      [/\btiret\b/gi, '-'],
      [/\bouvrir la parenthèse\b/gi, '('],
      [/\bfermer la parenthèse\b/gi, ')'],
      [/\bouvrir les guillemets\b/gi, '« '],
      [/\bfermer les guillemets\b/gi, ' »'],
      [/\bpourcentage\b/gi, '%'],
      [/\barrobase\b/gi, '@']
    ];

    for (const [pattern, replacement] of punctuationMap) {
      formatted = formatted.replace(pattern, replacement);
    }

    // Nettoyage des espaces doubles et espaces avant la ponctuation
    formatted = formatted
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/\(\s+/g, '(')
      .replace(/\s+\)/g, ')')
      .trim();

    // Majuscule en début de phrase
    if (formatted.length > 0) {
      formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }

    return formatted;
  }

  /**
   * Conversion des mots numériques oraux en chiffres pour les champs de type nombre
   * Exemple : "cent vingt" -> "120", "trois mille cinq cents" -> "3500"
   */
  public static parseSpokenNumber(text: string): number | string {
    const clean = text.toLowerCase().trim();

    // 1. Si la chaîne contient déjà des chiffres directs
    const directDigits = clean.replace(/[^0-9.-]/g, '');
    if (directDigits && !isNaN(Number(directDigits))) {
      return Number(directDigits);
    }

    // 2. Dictionnaire des nombres de base en français
    const units: Record<string, number> = {
      'zéro': 0, 'zero': 0,
      'un': 1, 'une': 1,
      'deux': 2,
      'trois': 3,
      'quatre': 4,
      'cinq': 5,
      'six': 6,
      'sept': 7,
      'huit': 8,
      'neuf': 9,
      'dix': 10,
      'onze': 11,
      'douze': 12,
      'treize': 13,
      'quatorze': 14,
      'quinze': 15,
      'seize': 16,
      'dix-sept': 17, 'dix sept': 17,
      'dix-huit': 18, 'dix huit': 18,
      'dix-neuf': 19, 'dix neuf': 19,
      'vingt': 20,
      'trente': 30,
      'quarante': 40,
      'cinquante': 50,
      'soixante': 60,
      'soixante-dix': 70, 'soixante dix': 70,
      'quatre-vingt': 80, 'quatre vingt': 80, 'quatre-vingts': 80,
      'quatre-vingt-dix': 90, 'quatre vingt dix': 90
    };

    if (units[clean] !== undefined) {
      return units[clean];
    }

    // Recherche de mots connus
    const tokens = clean.split(/[\s-]+/);
    let total = 0;
    let current = 0;
    let foundNumber = false;

    for (const token of tokens) {
      if (units[token] !== undefined) {
        current += units[token];
        foundNumber = true;
      } else if (token === 'cent' || token === 'cents') {
        current = (current === 0 ? 1 : current) * 100;
        foundNumber = true;
      } else if (token === 'mille') {
        current = (current === 0 ? 1 : current) * 1000;
        total += current;
        current = 0;
        foundNumber = true;
      } else if (token === 'million' || token === 'millions') {
        current = (current === 0 ? 1 : current) * 1000000;
        total += current;
        current = 0;
        foundNumber = true;
      }
    }

    total += current;

    if (foundNumber) {
      return total;
    }

    return text;
  }
}
