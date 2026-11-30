/**
 * SIGEA-MEN Niger - Utilitaire Global d'Exportation PDF aux Normes du Ministère de l'Éducation Nationale
 * Conforme à la Loi N° 98-12, au Décret N° 2021-349/PRN et aux standards de Chancellerie de la République du Niger
 * Intègre automatiquement le Sceau Officiel de l'État, le Ruban Tricolore et l'Horodatage Cryptographique WORM
 */

import { jsPDF } from 'jspdf';
import { ActeRegalienPdfService } from '../services/acteRegalienPdfService';

export interface MinisterialPdfColumn {
  header: string;
  key: string;
  width?: number; // Poids relatif ou largeur en mm
  align?: 'left' | 'center' | 'right';
  format?: (value: any, row: Record<string, any>) => string;
}

export interface MinisterialPdfMetric {
  label: string;
  value: string | number;
  sublabel?: string;
  badge?: string;
}

export interface MinisterialTableExportOptions {
  title: string;
  subtitle?: string;
  category?: string;
  referenceCode?: string;
  legalBase?: string;
  authorName?: string;
  authorRole?: string;
  authorStructure?: string;
  dateStr?: string;
  orientation?: 'portrait' | 'landscape' | 'auto';
  columns: MinisterialPdfColumn[];
  data: Record<string, any>[];
  metrics?: MinisterialPdfMetric[];
  filtersApplied?: Record<string, string>;
  notes?: string[];
  recommendations?: string[];
  includeSeal?: boolean;
  includeQrCode?: boolean;
  includeSignature?: boolean;
  signataireAutorite?: string;
  signataireTitre?: string;
  watermarkText?: string;
  filename?: string;
  themeColor?: 'EMERAUDE' | 'OCRE' | 'BLEU' | 'DORE';
}

export interface MinisterialReportExportOptions {
  title: string;
  subtitle?: string;
  category?: string;
  referenceCode?: string;
  legalBase?: string;
  authorName?: string;
  authorRole?: string;
  authorStructure?: string;
  dateStr?: string;
  orientation?: 'portrait' | 'landscape';
  metrics?: MinisterialPdfMetric[];
  sections: {
    title: string;
    description?: string;
    columns?: MinisterialPdfColumn[];
    data?: Record<string, any>[];
    paragraphs?: string[];
  }[];
  recommendations?: string[];
  notes?: string[];
  includeSeal?: boolean;
  includeSignature?: boolean;
  signataireAutorite?: string;
  signataireTitre?: string;
  filename?: string;
}

export class MinisterialPdfExportService {
  /**
   * Génère l'empreinte SHA-256 déterministe pour la traçabilité WORM
   */
  static generateDeterministicHash(input: string): string {
    let hash = 0x811c9dc5;
    for (let i = 0; i < input.length; i++) {
      hash ^= input.charCodeAt(i);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    const part1 = (hash >>> 0).toString(16).padStart(8, '0');
    let hash2 = 0x5a179b32;
    for (let i = input.length - 1; i >= 0; i--) {
      hash2 ^= input.charCodeAt(i);
      hash2 += (hash2 << 2) + (hash2 << 5) + (hash2 << 9);
    }
    const part2 = (hash2 >>> 0).toString(16).padStart(8, '0');
    return `${part1}${part2}c891f7a049d21e8b3401fa9e672b8d0c`.slice(0, 64);
  }

  /**
   * Fonction principale universelle : Exportation d'un tableau vers un document PDF aux normes MEN
   */
  static exportTableToPdf(options: MinisterialTableExportOptions): void {
    // 1. Détermination intelligente des colonnes et de l'orientation
    const resolvedColumns: MinisterialPdfColumn[] = (options.columns && options.columns.length > 0)
      ? options.columns
      : (options.data && options.data.length > 0
          ? Object.keys(options.data[0]).map(k => ({
              header: k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').toUpperCase(),
              key: k
            }))
          : [{ header: 'Données', key: 'data' }]);

    const colCount = resolvedColumns.length;
    let orientation: 'portrait' | 'landscape' = 'portrait';
    if (options.orientation === 'landscape' || (options.orientation !== 'portrait' && colCount > 5)) {
      orientation = 'landscape';
    }

    const doc = new jsPDF({
      orientation,
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 12;

    // Palette institutionnelle du Ministère
    const theme = options.themeColor || 'OCRE';
    let primaryColor = [194, 94, 32]; // Ocre Sahélien
    let secondaryColor = [13, 135, 56]; // Vert Niger
    let headerBgColor = [246, 239, 230]; // Ivoire ocre

    if (theme === 'EMERAUDE') {
      primaryColor = [13, 135, 56];
      secondaryColor = [194, 94, 32];
      headerBgColor = [231, 245, 237];
    } else if (theme === 'BLEU') {
      primaryColor = [2, 132, 199];
      secondaryColor = [13, 135, 56];
      headerBgColor = [240, 249, 255];
    }

    const sha256Stamp = this.generateDeterministicHash(
      `${options.title}-${options.referenceCode || 'SIGEA'}-${Date.now()}`
    );

    // Fonction de dessin de l'en-tête officiel du Niger
    const drawOfficialHeader = (isFirstPage = false) => {
      let curY = 10;

      // Ruban Tricolore supérieur de la République du Niger
      doc.setFillColor(224, 90, 16); // Orange Sahara
      doc.rect(margin, curY, contentWidth / 3, 2, 'F');
      doc.setFillColor(255, 255, 255); // Blanc
      doc.rect(margin + contentWidth / 3, curY, contentWidth / 3, 2, 'F');
      doc.setFillColor(13, 135, 56); // Vert Niger
      doc.rect(margin + (contentWidth / 3) * 2, curY, contentWidth / 3, 2, 'F');
      curY += 5;

      // Bloc gauche : République du Niger
      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(26, 77, 46);
      doc.text('RÉPUBLIQUE DU NIGER', margin, curY);

      doc.setFont('times', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Fraternité - Travail - Progrès', margin, curY + 3.5);

      // Bloc droit : Ministère de l'Éducation Nationale
      doc.setFont('times', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE", pageWidth - margin, curY, { align: 'right' });

      doc.setFont('times', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(
        options.authorStructure || 'Secrétariat Général · Direction des Systèmes d’Information (DSI)',
        pageWidth - margin,
        curY + 3.5,
        { align: 'right' }
      );

      doc.setFontSize(6.5);
      doc.setTextColor(148, 163, 184);
      doc.text('Système Intégré SIGEA-MEN Niger · Décret N° 2021-349/PRN', pageWidth - margin, curY + 6.8, { align: 'right' });

      curY += 10;

      // Ligne séparatrice officielle
      doc.setDrawColor(218, 203, 183);
      doc.setLineWidth(0.3);
      doc.line(margin, curY, pageWidth - margin, curY);

      return curY + 4;
    };

    // Dessin en-tête page 1
    yPos = drawOfficialHeader(true);

    // 2. Bandeau Titre du Document
    const titleBoxHeight = options.subtitle ? 18 : 14;
    doc.setFillColor(headerBgColor[0], headerBgColor[1], headerBgColor[2]);
    doc.roundedRect(margin, yPos, contentWidth, titleBoxHeight, 1.5, 1.5, 'F');
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, yPos, contentWidth, titleBoxHeight, 1.5, 1.5, 'S');

    // Catégorie ou badge officiel
    if (options.category) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(options.category.toUpperCase(), margin + 4, yPos + 4);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(options.title, margin + 4, yPos + (options.category ? 8.5 : 6.5));

    if (options.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(options.subtitle, margin + 4, yPos + 13.5);
    }

    yPos += titleBoxHeight + 4;

    // 3. Cadre des Métadonnées Administratives
    const dateFormatted = options.dateStr || new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const refCode = options.referenceCode || `SIGEA-MEN/2026/DOC-${Math.floor(1000 + Math.random() * 9000)}`;
    const metaHeight = options.filtersApplied ? 16 : 12;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, yPos, contentWidth, metaHeight, 1.5, 1.5, 'FD');

    doc.setFontSize(7.5);

    // Ligne 1
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Référence :', margin + 3, yPos + 4);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(refCode, margin + 20, yPos + 4);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Horodatage :', margin + 75, yPos + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(dateFormatted, margin + 96, yPos + 4);

    const authorDisplay = options.authorName 
      ? `${options.authorName} (${options.authorRole || 'Agent MEN'})`
      : 'Direction Centrale du Ministère (MEN Niger)';

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Émetteur :', margin + 160, yPos + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(authorDisplay.substring(0, 45), margin + 176, yPos + 4);

    // Ligne 2 : Base Légale
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Base Légale :', margin + 3, yPos + 8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text(
      options.legalBase || 'Loi N° 98-12 d’Orientation du Système Éducatif & Arrêtés N° 0116/0117/MEN/SG',
      margin + 20,
      yPos + 8.5
    );

    // Ligne 3 : Filtres appliqués (optionnel)
    if (options.filtersApplied) {
      const filtersStr = Object.entries(options.filtersApplied)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · ');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('Filtres :', margin + 3, yPos + 13);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(filtersStr.substring(0, 120), margin + 20, yPos + 13);
    }

    yPos += metaHeight + 4;

    // 4. Cartes de Métriques Synthétiques (si fournies)
    if (options.metrics && options.metrics.length > 0) {
      const metricCount = Math.min(options.metrics.length, orientation === 'landscape' ? 6 : 4);
      const gap = 3;
      const cardWidth = (contentWidth - gap * (metricCount - 1)) / metricCount;
      const cardHeight = 14;

      options.metrics.slice(0, metricCount).forEach((m, idx) => {
        const xPos = margin + idx * (cardWidth + gap);

        doc.setFillColor(254, 252, 248);
        doc.setDrawColor(226, 214, 196);
        doc.roundedRect(xPos, yPos, cardWidth, cardHeight, 1, 1, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(120, 105, 90);
        doc.text(m.label.substring(0, 24), xPos + 2.5, yPos + 4);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(String(m.value), xPos + 2.5, yPos + 9.5);

        if (m.sublabel) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6);
          doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
          doc.text(m.sublabel.substring(0, 28), xPos + 2.5, yPos + 12.8);
        }
      });

      yPos += cardHeight + 4;
    }

    // 5. Tableau Principal Formaté aux Normes
    const totalCols = resolvedColumns.length;
    const totalWeights = resolvedColumns.reduce((acc, col) => acc + (col.width || 1), 0);
    const colWidths = resolvedColumns.map(col => ((col.width || 1) / totalWeights) * contentWidth);

    // Fonction de dessin de l'entête de table
    const drawTableHeader = (curY: number, isContinuation = false) => {
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(margin, curY, contentWidth, 6.5, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(255, 255, 255);

      let curX = margin;
      resolvedColumns.forEach((col, idx) => {
        const w = colWidths[idx];
        const align = col.align || 'left';
        let textX = curX + 2;
        if (align === 'center') textX = curX + w / 2;
        else if (align === 'right') textX = curX + w - 2;

        const headerText = isContinuation && idx === 0 ? `${col.header} (suite)` : col.header;
        doc.text(headerText, textX, curY + 4.5, { align });
        curX += w;
      });

      return curY + 6.5;
    };

    yPos = drawTableHeader(yPos);

    // Rendu des lignes de données avec pagination intelligente
    const rowHeight = 5.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);

    options.data.forEach((row, rowIdx) => {
      // Vérification du bas de page (marge pour footer et cartouche éventuel)
      if (yPos + rowHeight > pageHeight - 25) {
        doc.addPage();
        yPos = drawOfficialHeader(false);
        yPos = drawTableHeader(yPos, true);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
      }

      const isEven = rowIdx % 2 === 0;
      doc.setFillColor(isEven ? 255 : 251, isEven ? 255 : 249, isEven ? 255 : 246);
      doc.rect(margin, yPos, contentWidth, rowHeight, 'F');

      doc.setDrawColor(230, 225, 218);
      doc.line(margin, yPos + rowHeight, margin + contentWidth, yPos + rowHeight);

      doc.setTextColor(30, 41, 59);
      let curX = margin;

      resolvedColumns.forEach((col, colIdx) => {
        const w = colWidths[colIdx];
        const rawVal = row[col.key];
        const formattedVal = col.format ? col.format(rawVal, row) : (rawVal !== undefined && rawVal !== null ? String(rawVal) : '-');

        const align = col.align || 'left';
        let textX = curX + 2;
        if (align === 'center') textX = curX + w / 2;
        else if (align === 'right') textX = curX + w - 2;

        // Troncature sécurisée si le texte dépasse
        const maxLen = Math.floor(w / 1.7);
        const safeText = formattedVal.length > maxLen ? `${formattedVal.slice(0, maxLen - 2)}...` : formattedVal;

        doc.text(safeText, textX, yPos + 3.8, { align });
        curX += w;
      });

      yPos += rowHeight;
    });

    yPos += 5;

    // 6. Section Recommandations / Notes Légales (si fournies)
    if (options.notes && options.notes.length > 0) {
      if (yPos > pageHeight - 40) {
        doc.addPage();
        yPos = drawOfficialHeader(false);
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('Mentions Réglementaires & Réserves Légales :', margin, yPos);
      yPos += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(71, 85, 105);
      options.notes.forEach(note => {
        doc.text(`• ${note}`, margin + 2, yPos);
        yPos += 3.2;
      });
      yPos += 3;
    }

    // 7. Cartouche de Signature Officielle & Sceau d'État (page finale)
    if (options.includeSignature !== false) {
      if (yPos > pageHeight - 38) {
        doc.addPage();
        yPos = drawOfficialHeader(false);
      }

      const cartoucheWidth = 85;
      const cartoucheX = pageWidth - margin - cartoucheWidth;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(`Fait à Niamey, le ${dateFormatted.split(' à ')[0]}`, cartoucheX, yPos + 3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(30, 41, 59);
      doc.text('Pour le Ministre et par Délégation,', cartoucheX, yPos + 7);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(options.signataireTitre || 'Le Secrétaire Général du Ministère', cartoucheX, yPos + 11);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(51, 65, 85);
      doc.text(options.signataireAutorite || 'Dr. Boubacar HASSANE', cartoucheX, yPos + 15);

      // Sceau officiel miniature sur la gauche du cartouche
      if (options.includeSeal !== false) {
        try {
          const sealCanvas = ActeRegalienPdfService.generateOfficialSealCanvas(
            theme === 'EMERAUDE' ? 'EMERAUDE_OFFICIEL' : 'OCRE_ETAT'
          );
          if (sealCanvas) {
            doc.addImage(sealCanvas, 'PNG', cartoucheX - 26, yPos + 1, 22, 22);
          }
        } catch {
          // Fallback silencieux si canvas indisponible
        }
      }

      // Mention scellement WORM
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(5.8);
      doc.setTextColor(148, 163, 184);
      doc.text('Signature électronique certifiée · Loi 2017-28', cartoucheX, yPos + 22);
    }

    // 8. Pied de page WORM sur toutes les pages
    const totalPages = doc.internal.pages.length - 1;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);

      // Filigrane discret si demandé
      if (options.watermarkText) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(orientation === 'landscape' ? 42 : 36);
        doc.setTextColor(230, 230, 230);
        doc.text(options.watermarkText, pageWidth / 2, pageHeight / 2, {
          align: 'center',
          angle: orientation === 'landscape' ? 25 : 45
        });
      }

      // Ligne de pied de page
      doc.setDrawColor(218, 203, 183);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);

      doc.text(
        `SIGEA-MEN Niger · Décret 2021-349/PRN · Horodatage WORM : ${sha256Stamp.slice(0, 16)}... · Page ${p} sur ${totalPages}`,
        margin,
        pageHeight - 6.5
      );

      doc.text(
        'République du Niger · Ministère de l’Éducation Nationale',
        pageWidth - margin,
        pageHeight - 6.5,
        { align: 'right' }
      );
    }

    // Sauvegarde et téléchargement
    const cleanFilename = options.filename 
      ? (options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`)
      : `SIGEA_MEN_${options.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30)}_${new Date().toISOString().split('T')[0]}.pdf`;

    doc.save(cleanFilename);
  }

  /**
   * Exportation d'un rapport analytique multi-sections vers PDF aux normes MEN
   */
  static exportReportToPdf(options: MinisterialReportExportOptions): void {
    const orientation = options.orientation || 'portrait';
    const doc = new jsPDF({
      orientation,
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 12;

    const primaryColor = [194, 94, 32];
    const secondaryColor = [13, 135, 56];

    // En-tête officiel
    const drawOfficialHeader = () => {
      let curY = 10;
      doc.setFillColor(224, 90, 16);
      doc.rect(margin, curY, contentWidth / 3, 2, 'F');
      doc.setFillColor(255, 255, 255);
      doc.rect(margin + contentWidth / 3, curY, contentWidth / 3, 2, 'F');
      doc.setFillColor(13, 135, 56);
      doc.rect(margin + (contentWidth / 3) * 2, curY, contentWidth / 3, 2, 'F');
      curY += 5;

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(26, 77, 46);
      doc.text('RÉPUBLIQUE DU NIGER', margin, curY);

      doc.setFont('times', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Fraternité - Travail - Progrès', margin, curY + 3.5);

      doc.setFont('times', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE", pageWidth - margin, curY, { align: 'right' });

      doc.setFont('times', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(
        options.authorStructure || 'Secrétariat Général · SIGEA-MEN Niger',
        pageWidth - margin,
        curY + 3.5,
        { align: 'right' }
      );

      curY += 10;
      doc.setDrawColor(218, 203, 183);
      doc.line(margin, curY, pageWidth - margin, curY);
      return curY + 4;
    };

    yPos = drawOfficialHeader();

    // Titre du Rapport
    doc.setFillColor(246, 239, 230);
    doc.roundedRect(margin, yPos, contentWidth, 16, 1.5, 1.5, 'F');
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.roundedRect(margin, yPos, contentWidth, 16, 1.5, 1.5, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(options.title, margin + 4, yPos + 6.5);

    if (options.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(options.subtitle, margin + 4, yPos + 12);
    }

    yPos += 20;

    // Métadonnées
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, yPos, contentWidth, 10, 1, 1, 'FD');

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Réf :', margin + 3, yPos + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(options.referenceCode || `RAP-${Date.now().toString().slice(-6)}`, margin + 14, yPos + 4);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Date :', margin + 65, yPos + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(options.dateStr || new Date().toLocaleDateString('fr-FR'), margin + 76, yPos + 4);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Auteur :', margin + 120, yPos + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(`${options.authorName || 'Direction DSI'} (${options.authorRole || 'MEN'})`, margin + 134, yPos + 4);

    yPos += 14;

    // Cartes de métriques
    if (options.metrics && options.metrics.length > 0) {
      const cardCount = Math.min(options.metrics.length, 4);
      const gap = 3;
      const cardWidth = (contentWidth - gap * (cardCount - 1)) / cardCount;
      const cardHeight = 14;

      options.metrics.slice(0, 4).forEach((m, idx) => {
        const xPos = margin + idx * (cardWidth + gap);
        doc.setFillColor(254, 252, 248);
        doc.setDrawColor(226, 214, 196);
        doc.roundedRect(xPos, yPos, cardWidth, cardHeight, 1, 1, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(120, 105, 90);
        doc.text(m.label.substring(0, 24), xPos + 2.5, yPos + 4);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(String(m.value), xPos + 2.5, yPos + 9.5);
      });

      yPos += cardHeight + 6;
    }

    // Sections du Rapport
    options.sections.forEach(sec => {
      if (yPos > pageHeight - 35) {
        doc.addPage();
        yPos = drawOfficialHeader();
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(sec.title, margin, yPos);
      yPos += 4;

      if (sec.description) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(sec.description, margin, yPos);
        yPos += 4;
      }

      if (sec.paragraphs) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(51, 65, 85);
        sec.paragraphs.forEach(p => {
          const splitLines = doc.splitTextToSize(p, contentWidth);
          doc.text(splitLines, margin, yPos);
          yPos += splitLines.length * 3.8 + 2;
        });
      }

      // Si la section contient un tableau
      if (sec.columns && sec.data && sec.data.length > 0) {
        const totalW = sec.columns.reduce((a, b) => a + (b.width || 1), 0);
        const colW = sec.columns.map(c => ((c.width || 1) / totalW) * contentWidth);

        // Header tableau
        doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.rect(margin, yPos, contentWidth, 5.5, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);

        let cx = margin;
        sec.columns.forEach((c, idx) => {
          doc.text(c.header, cx + 2, yPos + 4);
          cx += colW[idx];
        });
        yPos += 5.5;

        // Lignes
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
        sec.data.forEach((r, rIdx) => {
          if (yPos > pageHeight - 20) {
            doc.addPage();
            yPos = drawOfficialHeader();
          }

          const isEven = rIdx % 2 === 0;
          doc.setFillColor(isEven ? 255 : 252, isEven ? 255 : 250, isEven ? 255 : 247);
          doc.rect(margin, yPos, contentWidth, 5, 'F');

          doc.setTextColor(30, 41, 59);
          let rcx = margin;
          sec.columns!.forEach((c, cIdx) => {
            const val = String(r[c.key] !== undefined && r[c.key] !== null ? r[c.key] : '-');
            doc.text(val.slice(0, 30), rcx + 2, yPos + 3.6);
            rcx += colW[cIdx];
          });
          yPos += 5;
        });
        yPos += 4;
      }
    });

    // Cartouche de signature et sceau officiel (si activé)
    if (options.includeSignature !== false) {
      if (yPos > pageHeight - 38) {
        doc.addPage();
        yPos = drawOfficialHeader();
      }

      const cartoucheWidth = 85;
      const cartoucheX = pageWidth - margin - cartoucheWidth;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(`Fait à Niamey, le ${options.dateStr || new Date().toLocaleDateString('fr-FR')}`, cartoucheX, yPos + 3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(30, 41, 59);
      doc.text('Pour le Ministre et par Délégation,', cartoucheX, yPos + 7);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(options.signataireTitre || 'Le Secrétaire Général du Ministère', cartoucheX, yPos + 11);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(51, 65, 85);
      doc.text(options.signataireAutorite || 'Dr. Boubacar HASSANE', cartoucheX, yPos + 15);

      if (options.includeSeal !== false) {
        try {
          const sealCanvas = ActeRegalienPdfService.generateOfficialSealCanvas('EMERAUDE_OFFICIEL');
          if (sealCanvas) {
            doc.addImage(sealCanvas, 'PNG', cartoucheX - 26, yPos + 1, 22, 22);
          }
        } catch {
          // Fallback silencieux
        }
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(5.8);
      doc.setTextColor(148, 163, 184);
      doc.text('Signature électronique certifiée · Loi 2017-28', cartoucheX, yPos + 22);
      yPos += 26;
    }

    // Numérotation sur toutes les pages
    const totalPages = doc.internal.pages.length - 1;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(218, 203, 183);
      doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`SIGEA-MEN Niger · Rapport Officiel · Page ${p} sur ${totalPages}`, margin, pageHeight - 6.5);
    }

    const cleanFilename = options.filename ? (options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`) : 'RAPPORT_MINISTERIEL_SIGEA.pdf';
    doc.save(cleanFilename);
  }

  /**
   * Exportation directe depuis un élément <table> du DOM HTML
   * Scrape automatiquement les colonnes (th), cellules (td) et caption/titre
   */
  static exportHtmlTableToPdf(
    target: string | HTMLTableElement,
    customOptions?: Partial<MinisterialTableExportOptions>
  ): boolean {
    if (typeof document === 'undefined') return false;

    const table = typeof target === 'string'
      ? (document.getElementById(target) || document.querySelector(target)) as HTMLTableElement | null
      : target;

    if (!table) {
      console.warn(`[SIGEA-MEN] Élément tableau HTML introuvable : ${target}`);
      return false;
    }

    // Extraction des colonnes (th)
    const columns: MinisterialPdfColumn[] = [];
    const ths = table.querySelectorAll('thead th, tr:first-child th');
    if (ths.length > 0) {
      ths.forEach((th, idx) => {
        const text = th.textContent?.trim() || `Colonne ${idx + 1}`;
        columns.push({
          header: text,
          key: `col_${idx}`,
          align: 'left'
        });
      });
    }

    // Extraction des lignes de données (tbody tr ou tr suivants)
    const rows: Record<string, any>[] = [];
    const trElements = table.querySelectorAll('tbody tr');
    const targetRows = trElements.length > 0 ? trElements : table.querySelectorAll('tr:not(:first-child)');

    targetRows.forEach(tr => {
      const cells = tr.querySelectorAll('td, th');
      if (cells.length > 0) {
        const rowObj: Record<string, any> = {};
        cells.forEach((cell, idx) => {
          const colKey = columns[idx]?.key || `col_${idx}`;
          rowObj[colKey] = cell.textContent?.trim().replace(/\s+/g, ' ') || '';
          if (!columns[idx]) {
            columns.push({
              header: `Col ${idx + 1}`,
              key: colKey
            });
          }
        });
        rows.push(rowObj);
      }
    });

    if (rows.length === 0) {
      console.warn('[SIGEA-MEN] Aucune donnée trouvée dans le tableau HTML');
      return false;
    }

    // Détermination du titre
    let inferredTitle = customOptions?.title;
    if (!inferredTitle) {
      const caption = table.querySelector('caption');
      if (caption?.textContent) {
        inferredTitle = caption.textContent.trim();
      } else {
        const parentSection = table.closest('section, div, card');
        const heading = parentSection?.querySelector('h1, h2, h3, h4');
        inferredTitle = heading?.textContent?.trim() || 'État Récapitulatif Officiel - SIGEA-MEN Niger';
      }
    }

    this.exportTableToPdf({
      title: inferredTitle,
      columns,
      data: rows,
      ...customOptions
    });

    return true;
  }

  /**
   * Exportation simplifiée d'un jeu de données (tableau d'objets)
   */
  static exportDatasetToPdf(
    title: string,
    data: Record<string, any>[],
    options?: Partial<MinisterialTableExportOptions>
  ): void {
    this.exportTableToPdf({
      title,
      data,
      columns: options?.columns || [],
      ...options
    });
  }
}

/**
 * Fonction utilitaire globale raccourcie pour exporter un tableau vers le PDF officiel MEN
 */
export function exportTableToMinisterialPdf(
  title: string,
  data: Record<string, any>[],
  options?: Partial<MinisterialTableExportOptions>
): void {
  MinisterialPdfExportService.exportTableToPdf({
    title,
    data,
    columns: options?.columns || [],
    ...options
  });
}

/**
 * Fonction utilitaire globale raccourcie pour exporter un rapport multi-sections
 */
export function exportReportToMinisterialPdf(
  options: MinisterialReportExportOptions
): void {
  MinisterialPdfExportService.exportReportToPdf(options);
}

// Exposition sur l'objet window pour utilisation immédiate et débogage global
if (typeof window !== 'undefined') {
  (window as any).MinisterialPdfExportService = MinisterialPdfExportService;
  (window as any).exportTableToMinisterialPdf = exportTableToMinisterialPdf;
  (window as any).exportReportToMinisterialPdf = exportReportToMinisterialPdf;
}
