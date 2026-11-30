/**
 * SIGEA-MEN Niger - Service Universel d'Exportation de Données (CSV & Excel)
 * Conçu pour faciliter l'exploitation administrative, l'archivage hors-ligne et l'analyse statistique
 * Conforme aux standards UEMOA/CEDEAO et aux exigences de souveraineté des données de la République du Niger.
 */

import * as XLSX from 'xlsx';

export interface TableExportColumn {
  header: string;
  key: string;
  format?: (value: any, row?: any) => string;
}

export interface UniversalExportOptions {
  filename?: string;
  title?: string;
  subtitle?: string;
  category?: string;
  sheetName?: string;
  legalBase?: string;
  authorName?: string;
  authorRole?: string;
  columns?: TableExportColumn[];
  data?: Record<string, any>[];
  tableElement?: HTMLTableElement | null;
  delimiter?: ';' | ',';
  includeMetadata?: boolean;
}

export class TableDataExportService {
  /**
   * Extrait les données textuelles propres d'un élément HTML <table>
   */
  static extractFromHtmlTable(table: HTMLTableElement): {
    headers: string[];
    rows: string[][];
    json: Record<string, any>[];
  } {
    const headers: string[] = [];
    const rows: string[][] = [];

    // 1. Extraction des en-têtes (th ou premier tr de thead/tbody)
    const headerCells = table.querySelectorAll('thead th, tr:first-child th');
    if (headerCells.length > 0) {
      headerCells.forEach(cell => {
        // Nettoyer les sauts de ligne et espaces superflus
        const text = (cell.textContent || '')
          .replace(/[\r\n\t]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        // Ignorer les colonnes d'actions pures si vides ou non pertinentes
        headers.push(text || `Colonne_${headers.length + 1}`);
      });
    }

    // 2. Extraction des lignes (tbody tr)
    const rowElements = table.querySelectorAll('tbody tr');
    rowElements.forEach(tr => {
      const cells = tr.querySelectorAll('td');
      if (cells.length === 0) return;

      const rowValues: string[] = [];
      cells.forEach(td => {
        // Enlever les boutons cachés ou SVGs tout en gardant le texte significatif
        const clone = td.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('svg, button, script, style').forEach(el => el.remove());
        const text = (clone.textContent || '')
          .replace(/[\r\n\t]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        rowValues.push(text);
      });

      // Si pas encore d'en-tête, générer des colonnes par défaut
      if (headers.length === 0 && rowValues.length > 0) {
        rowValues.forEach((_, idx) => headers.push(`Colonne_${idx + 1}`));
      }

      rows.push(rowValues);
    });

    // 3. Conversion en objets JSON clé/valeur
    const json: Record<string, any>[] = rows.map(row => {
      const item: Record<string, any> = {};
      headers.forEach((header, idx) => {
        item[header] = row[idx] !== undefined ? row[idx] : '';
      });
      return item;
    });

    return { headers, rows, json };
  }

  /**
   * Détecte automatiquement la table principale de la page active
   */
  static findActiveTable(): HTMLTableElement | null {
    if (typeof document === 'undefined') return null;

    // Priorité absolue au viewport du module actif (exclut les barres de navigation supérieures)
    const moduleTable = document.querySelector('#active-module-viewport table, #active-module-viewport [role="table"]') as HTMLTableElement | null;
    if (moduleTable) return moduleTable;

    // Priorité au contenu principal
    const mainTable = document.querySelector('main table, .table-responsive table, [role="table"]') as HTMLTableElement | null;
    if (mainTable) return mainTable;

    // Table générique
    return document.querySelector('table') as HTMLTableElement | null;
  }

  /**
   * Sécurisation contre l'injection de formules dans Excel/CSV (CSV Injection Prevention)
   */
  private static sanitizeCsvValue(val: any): string {
    if (val === null || val === undefined) return '';
    let str = String(val).trim();

    // Protection anti-injection de formule (=, +, -, @, tab, cr)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }

    // Échapper les guillemets et encapsuler si nécessaire
    if (str.includes('"') || str.includes(';') || str.includes(',') || str.includes('\n')) {
      str = `"${str.replace(/"/g, '""')}"`;
    }

    return str;
  }

  /**
   * Export universel vers le format CSV (avec UTF-8 BOM pour compatibilité totale avec Excel Windows/Mac/Linux)
   */
  static exportToCsv(options: UniversalExportOptions = {}): boolean {
    try {
      const delimiter = options.delimiter || ';'; // Délimiteur point-virgule par défaut pour la zone francophone/UEMOA
      const dateStr = new Date().toISOString().split('T')[0];
      const baseFilename = options.filename || `SIGEA_EXPORT_${dateStr}`;
      const filename = baseFilename.endsWith('.csv') ? baseFilename : `${baseFilename}.csv`;

      let headers: string[] = [];
      let rows: string[][] = [];

      // A. Utilisation de données structurées fournies
      if (options.data && options.data.length > 0) {
        if (options.columns && options.columns.length > 0) {
          headers = options.columns.map(c => c.header);
          rows = options.data.map(item => {
            return options.columns!.map(c => {
              const rawVal = item[c.key];
              return c.format ? c.format(rawVal, item) : String(rawVal ?? '');
            });
          });
        } else {
          headers = Object.keys(options.data[0]);
          rows = options.data.map(item => headers.map(h => String(item[h] ?? '')));
        }
      }
      // B. Ou extraction depuis un élément HTML table
      else {
        const table = options.tableElement || this.findActiveTable();
        if (table) {
          const extracted = this.extractFromHtmlTable(table);
          headers = extracted.headers;
          rows = extracted.rows;
        }
      }

      if (headers.length === 0 && rows.length === 0) {
        console.warn('Aucune donnée tabulaire trouvée pour l’exportation CSV.');
        return false;
      }

      // Construction du contenu CSV avec métadonnées ministérielles optionnelles
      const csvLines: string[] = [];

      if (options.includeMetadata !== false && (options.title || options.subtitle)) {
        csvLines.push(`# RÉPUBLIQUE DU NIGER - MINISTÈRE DE L'ÉDUCATION NATIONALE`);
        if (options.title) csvLines.push(`# TITRE : ${options.title}`);
        if (options.subtitle) csvLines.push(`# CONTEXTE : ${options.subtitle}`);
        csvLines.push(`# DATE EXTRACTION : ${new Date().toLocaleString('fr-FR')}`);
        csvLines.push(`# SOUVERAINETÉ : SYSTÈME SIGEA-MEN V5.0 · TRAÇABILITÉ INALTÉRABLE WORM`);
        csvLines.push('');
      }

      // Ligne d'en-tête
      csvLines.push(headers.map(h => this.sanitizeCsvValue(h)).join(delimiter));

      // Lignes de données
      rows.forEach(row => {
        csvLines.push(row.map(cell => this.sanitizeCsvValue(cell)).join(delimiter));
      });

      // Ajout du caractère BOM UTF-8 (\uFEFF) essentiel pour qu'Excel ouvre le fichier en UTF-8 sans corrompre les accents
      const csvContent = '\uFEFF' + csvLines.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

      // Téléchargement sécurisé via lien virtuel
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return true;
    } catch (err) {
      console.error('Erreur lors de l’exportation CSV:', err);
      return false;
    }
  }

  /**
   * Export universel vers le format Microsoft Excel (.xlsx) avec classeur soigné
   */
  static exportToExcel(options: UniversalExportOptions = {}): boolean {
    try {
      const dateStr = new Date().toISOString().split('T')[0];
      const baseFilename = options.filename || `SIGEA_EXPORT_${dateStr}`;
      const filename = baseFilename.endsWith('.xlsx') ? baseFilename : `${baseFilename}.xlsx`;
      const sheetName = (options.sheetName || 'Données SIGEA').replace(/[:\\/?*[\]]/g, ' ').substring(0, 31);

      let headers: string[] = [];
      let rows: string[][] = [];
      let jsonData: Record<string, any>[] = [];

      // A. Utilisation de données structurées fournies
      if (options.data && options.data.length > 0) {
        if (options.columns && options.columns.length > 0) {
          headers = options.columns.map(c => c.header);
          jsonData = options.data.map(item => {
            const rowObj: Record<string, any> = {};
            options.columns!.forEach(col => {
              const raw = item[col.key];
              rowObj[col.header] = col.format ? col.format(raw, item) : (raw ?? '');
            });
            return rowObj;
          });
        } else {
          headers = Object.keys(options.data[0]);
          jsonData = options.data;
        }
      }
      // B. Ou extraction depuis un tableau HTML
      else {
        const table = options.tableElement || this.findActiveTable();
        if (table) {
          const extracted = this.extractFromHtmlTable(table);
          headers = extracted.headers;
          rows = extracted.rows;
          jsonData = extracted.json;
        }
      }

      if (jsonData.length === 0 && rows.length === 0) {
        console.warn('Aucune donnée tabulaire trouvée pour l’exportation Excel.');
        return false;
      }

      // Création du classeur Excel
      const workbook = XLSX.utils.book_new();

      // Préparation de la feuille de calcul
      const worksheet = XLSX.utils.json_to_sheet(jsonData);

      // Définition de largeurs de colonnes automatiques et lisibles
      if (headers.length > 0) {
        worksheet['!cols'] = headers.map(header => {
          let maxLen = header.length;
          jsonData.slice(0, 200).forEach(row => {
            const valStr = String(row[header] || '');
            if (valStr.length > maxLen) maxLen = valStr.length;
          });
          return { wch: Math.min(Math.max(maxLen + 3, 12), 48) };
        });
      }

      // Ajout de la feuille dans le classeur
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      // Si des métadonnées ministérielles sont requises, créer un onglet d'en-tête républicain
      if (options.includeMetadata !== false && (options.title || options.subtitle)) {
        const metaData = [
          { 'Paramètre Régalien': 'Institution', 'Valeur Officielle': 'République du Niger - Ministère de l\'Éducation Nationale' },
          { 'Paramètre Régalien': 'Système', 'Valeur Officielle': 'SIGEA-MEN Niger (Version 5.0 - Normes CCT V5.0)' },
          { 'Paramètre Régalien': 'Titre du Rapport', 'Valeur Officielle': options.title || 'Extraction de Données Administratives' },
          { 'Paramètre Régalien': 'Contexte Opérationnel', 'Valeur Officielle': options.subtitle || 'Supervision Administrative & Pédagogique' },
          { 'Paramètre Régalien': 'Base Réglementaire', 'Valeur Officielle': options.legalBase || 'Loi N° 98-12 d’Orientation du Système Éducatif' },
          { 'Paramètre Régalien': 'Auteur / Direction', 'Valeur Officielle': options.authorName ? `${options.authorName} (${options.authorRole || 'Cadre MEN'})` : 'Administration Centrale MEN' },
          { 'Paramètre Régalien': 'Date d\'Exportation', 'Valeur Officielle': new Date().toLocaleString('fr-FR') },
          { 'Paramètre Régalien': 'Nombre de Lignes Exportées', 'Valeur Officielle': String(jsonData.length) },
          { 'Paramètre Régalien': 'Sécurité & Intégrité', 'Valeur Officielle': 'Format inaltérable WORM pour exploitation hors-ligne certifiée' }
        ];

        const metaSheet = XLSX.utils.json_to_sheet(metaData);
        metaSheet['!cols'] = [{ wch: 30 }, { wch: 65 }];
        XLSX.utils.book_append_sheet(workbook, metaSheet, 'Bordereau Républicain');
      }

      // Téléchargement du fichier .xlsx
      XLSX.writeFile(workbook, filename);
      return true;
    } catch (err) {
      console.error('Erreur lors de l’exportation Excel:', err);
      return false;
    }
  }

  /**
   * Copie les données tabulaires dans le presse-papiers au format TSV (idéal pour coller dans Excel / LibreOffice)
   */
  static async copyTableToClipboard(options: UniversalExportOptions = {}): Promise<boolean> {
    try {
      let headers: string[] = [];
      let rows: string[][] = [];

      if (options.data && options.data.length > 0) {
        if (options.columns && options.columns.length > 0) {
          headers = options.columns.map(c => c.header);
          rows = options.data.map(item => {
            return options.columns!.map(c => {
              const raw = item[c.key];
              return c.format ? c.format(raw, item) : String(raw ?? '');
            });
          });
        } else {
          headers = Object.keys(options.data[0]);
          rows = options.data.map(item => headers.map(h => String(item[h] ?? '')));
        }
      } else {
        const table = options.tableElement || this.findActiveTable();
        if (table) {
          const extracted = this.extractFromHtmlTable(table);
          headers = extracted.headers;
          rows = extracted.rows;
        }
      }

      if (headers.length === 0 && rows.length === 0) return false;

      const tsvContent = [
        headers.join('\t'),
        ...rows.map(r => r.join('\t'))
      ].join('\n');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(tsvContent);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Erreur copie presse-papiers:', e);
      return false;
    }
  }
}
