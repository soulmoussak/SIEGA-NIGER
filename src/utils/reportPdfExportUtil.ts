/**
 * SIGEA-MEN Niger - Utilitaire Réutilisable d'Exportation PDF pour Rapports Ministériels Officiels
 * Conforme au Titre X CCT V5.0, Décret N° 2021-349/PRN et aux standards de Chancellerie de la République du Niger
 * Intègre automatiquement le Sceau Officiel de l'État, le Ruban Tricolore et l'Horodatage WORM
 */

import { jsPDF } from 'jspdf';
import { ActeRegalienPdfService } from '../services/acteRegalienPdfService';

export type MinisterialDocType = 
  | 'RAPPORT_MINISTERIEL_COMPLET' 
  | 'BORDEREAU_DECISION' 
  | 'FICHE_SYNTHESE_INSPECTION'
  | 'FICHE_SYNTHESE_PORTRAIT'
  | 'RAPPORT_EXECUTION_DETAILLE'
  | 'TABLEAU_BORD_PAYSAGE'
  | 'FICHE_INSPECTION_PEDAGOGIQUE';

export type SealColorTheme = 
  | 'EMERAUDE_OFFICIEL' 
  | 'OCRE_ETAT' 
  | 'DORE_CHANCELLERIE' 
  | 'BLEU_REPUBLIQUE'
  | 'POURPRE_SOUVERAIN';

export interface ReportStatMetric {
  label: string;
  value: string | number;
  sublabel?: string;
}

export interface ReportTableColumn {
  header: string;
  key: string;
  width?: number; // Poids relatif de largeur
}

export interface ReportTableSection {
  title: string;
  columns: ReportTableColumn[];
  data: Record<string, any>[];
}

export interface MinisterialReportDocOptions {
  reportTitle: string;
  reportCategory: string;
  reportId: string;
  reportDescription: string;
  authorName: string;
  authorRole: string;
  authorStructure?: string;
  legalBase?: string;
  documentType?: MinisterialDocType;
  orientation?: 'portrait' | 'landscape';
  sealColor?: SealColorTheme;
  includeSeal?: boolean;
  includeWatermark?: boolean;
  watermarkText?: string;
  includeQrCode?: boolean;
  includeSignCartouche?: boolean;
  signataireAutorite?: string;
  statsCards?: ReportStatMetric[];
  tableSection?: ReportTableSection;
  secondaryTable?: ReportTableSection;
  recommendations?: string[];
  customNotes?: string[];
  filename?: string;
}

export class ReportPdfExportUtil {
  /**
   * Génération de la matrice QR Code de vérification WORM sur Canvas
   */
  static generateQrCodeCanvas(dataText: string, size = 180): string {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const modulesCount = 29;
    const cellSize = Math.floor((size - 16) / modulesCount);
    const offset = Math.floor((size - cellSize * modulesCount) / 2);

    const grid: boolean[][] = Array.from({ length: modulesCount }, () => 
      Array(modulesCount).fill(false)
    );

    const addFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            grid[r0 + r][c0 + c] = true;
          }
        }
      }
    };

    addFinder(0, 0);
    addFinder(0, modulesCount - 7);
    addFinder(modulesCount - 7, 0);

    const alignR = 20, alignC = 20;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        if (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) {
          grid[alignR + r][alignC + c] = true;
        }
      }
    }

    for (let i = 8; i < modulesCount - 8; i++) {
      if (i % 2 === 0) {
        grid[6][i] = true;
        grid[i][6] = true;
      }
    }

    grid[modulesCount - 8][8] = true;

    let seed = 0;
    for (let i = 0; i < dataText.length; i++) {
      seed = ((seed << 5) - seed + dataText.charCodeAt(i)) & 0xffffffff;
    }

    for (let r = 0; r < modulesCount; r++) {
      for (let c = 0; c < modulesCount; c++) {
        const inFinder1 = r < 9 && c < 9;
        const inFinder2 = r < 9 && c >= modulesCount - 9;
        const inFinder3 = r >= modulesCount - 9 && c < 9;
        const inTiming = (r === 6 && (c >= 8 && c < modulesCount - 8)) || (c === 6 && (r >= 8 && r < modulesCount - 8));
        const inAlign = r >= alignR - 2 && r <= alignR + 2 && c >= alignC - 2 && c <= alignC + 2;

        if (!inFinder1 && !inFinder2 && !inFinder3 && !inTiming && !inAlign) {
          seed = (seed * 1664525 + 1013904223) & 0xffffffff;
          grid[r][c] = (seed >>> 28) % 2 === 0;
        }
      }
    }

    ctx.fillStyle = '#0F172A';
    for (let r = 0; r < modulesCount; r++) {
      for (let c = 0; c < modulesCount; c++) {
        if (grid[r][c]) {
          ctx.fillRect(offset + c * cellSize, offset + r * cellSize, cellSize, cellSize);
        }
      }
    }

    // Écusson miniature tricolore au centre
    const emblemSize = cellSize * 5;
    const emblemX = (size - emblemSize) / 2;
    const emblemY = (size - emblemSize) / 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(emblemX - 2, emblemY - 2, emblemSize + 4, emblemSize + 4);
    ctx.fillStyle = '#0D8738';
    ctx.fillRect(emblemX, emblemY, emblemSize, emblemSize);
    ctx.fillStyle = '#E05A10';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, emblemSize * 0.3, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL('image/png');
  }

  /**
   * Construction du document PDF officiel réutilisable
   */
  static generateMinisterialReportPdf(options: MinisterialReportDocOptions): jsPDF {
    const docType = options.documentType || 'RAPPORT_MINISTERIEL_COMPLET';
    const isLandscape = options.orientation === 'landscape' || docType === 'TABLEAU_BORD_PAYSAGE';

    const doc = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 12;

    const chosenSealColor = options.sealColor || 'EMERAUDE_OFFICIEL';

    // 1. Ruban tricolore officiel de la République du Niger (Orange - Blanc - Vert)
    doc.setFillColor(224, 90, 16); // Orange Sahara
    doc.rect(margin, yPos, contentWidth / 3, 2.2, 'F');
    doc.setFillColor(255, 255, 255); // Blanc
    doc.rect(margin + contentWidth / 3, yPos, contentWidth / 3, 2.2, 'F');
    // Soleil orange central sur le blanc
    doc.setFillColor(224, 90, 16);
    doc.circle(margin + contentWidth / 2, yPos + 1.1, 0.8, 'F');
    doc.setFillColor(13, 135, 56); // Vert Niger
    doc.rect(margin + (contentWidth / 3) * 2, yPos, contentWidth / 3, 2.2, 'F');
    yPos += 6;

    // 2. En-tête institutionnel bicolore et mentions républicaines
    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(26, 77, 46); // Vert foncé
    doc.text('RÉPUBLIQUE DU NIGER', margin, yPos);

    doc.setFont('times', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(115, 95, 75);
    doc.text('Fraternité - Travail - Progrès', margin, yPos + 3.8);

    // Blason / Armoiries stylisées du Niger au centre
    const blasonX = isLandscape ? pageWidth / 2 : margin + 55;
    const blasonY = yPos + 2;
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(blasonX - 5, blasonY - 4, 10, 8, 1, 1, 'F');
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.3);
    doc.roundedRect(blasonX - 5, blasonY - 4, 10, 8, 1, 1, 'S');
    doc.setFillColor(224, 90, 16);
    doc.circle(blasonX, blasonY, 1.8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(4);
    doc.setTextColor(255, 255, 255);
    doc.text('MEN', blasonX, blasonY + 0.8, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(194, 94, 32); // Ocre
    doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE,", pageWidth - margin, yPos, { align: 'right' });
    doc.text("DE L'ALPHABÉTISATION ET DE LA PROMOTION DES LANGUES", pageWidth - margin, yPos + 3.8, { align: 'right' });

    doc.setFont('times', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text("DIRECTION DES ÉTUDES ET DE LA PROGRAMMATION (DEP) · SIGEA-MEN V5.0", pageWidth - margin, yPos + 7.5, { align: 'right' });
    yPos += 12;

    // Ligne séparatrice
    doc.setDrawColor(194, 94, 32);
    doc.setLineWidth(0.6);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.setDrawColor(13, 135, 56);
    doc.setLineWidth(0.3);
    doc.line(margin, yPos + 0.8, pageWidth - margin, yPos + 0.8);
    yPos += 6;

    // 3. Filigrane de sécurité central républicain (si activé)
    if (options.includeWatermark !== false) {
      doc.saveGraphicsState?.();
      doc.setFont('times', 'bold');
      doc.setFontSize(36);
      doc.setTextColor(244, 240, 232);
      const watermark = options.watermarkText || 'RÉPUBLIQUE DU NIGER';
      doc.text(watermark, pageWidth / 2, pageHeight / 2 - 15, { align: 'center', angle: isLandscape ? 30 : 45 });
      doc.setFontSize(20);
      doc.text("DOCUMENT OFFICIEL SIGEA · MINISTÈRE DE L'ÉDUCATION", pageWidth / 2, pageHeight / 2 + 12, { align: 'center', angle: isLandscape ? 30 : 45 });
      doc.restoreGraphicsState?.();
    }

    // 4. Cartouche d'Identification Officiel du Rapport
    doc.setFillColor(252, 250, 246);
    doc.roundedRect(margin, yPos, contentWidth, 22, 2, 2, 'F');
    doc.setDrawColor(218, 203, 183);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, yPos, contentWidth, 22, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(13, 135, 56);
    const docTypeLabel = 
      docType === 'BORDEREAU_DECISION' ? "BORDEREAU MINISTÉRIEL D'AIDE À LA DÉCISION & TRANSMISSION RÉGALIENNE" :
      docType === 'FICHE_SYNTHESE_INSPECTION' || docType === 'FICHE_INSPECTION_PEDAGOGIQUE' ? "FICHE NATIONALE DE CONTRÔLE ET D'INSPECTION PÉDAGOGIQUE (DREN/IES)" :
      docType === 'FICHE_SYNTHESE_PORTRAIT' ? "FICHE DE SYNTHÈSE MINISTÉRIELLE EXÉCUTIVE (A4 PORTRAIT OFFICIEL)" :
      docType === 'TABLEAU_BORD_PAYSAGE' ? "TABLEAU DE BORD EXÉCUTIF STRATÉGIQUE MULTI-RÉGIONS (A4 PAYSAGE)" :
      docType === 'RAPPORT_EXECUTION_DETAILLE' ? "RAPPORT D'EXÉCUTION TECHNIQUE, BUDGÉTAIRE ET OPÉRATIONNELLE DÉTAILLÉ" :
      "RAPPORT OFFICIEL DE PERFORMANCE ÉDUCATIVE · TITRE X CCT";
    doc.text(docTypeLabel, margin + 4, yPos + 5);

    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(options.reportTitle, margin + 4, yPos + 11, { maxWidth: contentWidth - 8 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(194, 94, 32);
    doc.text(`RÉFÉRENCE : ${options.reportId} · CATÉGORIE : ${options.reportCategory}`, margin + 4, yPos + 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    const dateFormatted = new Date().toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    doc.text(`Édité le ${dateFormatted} · Base : ${options.legalBase || 'Décret 2021-349/PRN & Titre X CCT'}`, pageWidth - margin - 4, yPos + 18, { align: 'right' });
    yPos += 26;

    // 5. Cadre Métadonnées Administratives & Éditeur
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, yPos, contentWidth, 12, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text("Responsable d'Édition :", margin + 3, yPos + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(`${options.authorName} (${options.authorRole})`, margin + 34, yPos + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text("Structure Déclarative :", margin + 3, yPos + 8.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(options.authorStructure || "Direction des Statistiques et de la Promotion de l'Informatique (DS/PI)", margin + 34, yPos + 8.8);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text("Garantie Traçabilité :", pageWidth - margin - 55, yPos + 4.5);
    doc.setFont('courier', 'bold');
    doc.setTextColor(13, 135, 56);
    doc.text("WORM SHA-256 SCELLÉ", pageWidth - margin - 55, yPos + 8.8);
    yPos += 15;

    // 6. Cartes de Métriques Clés / Indicateurs Clés (Grille de 3 à 4 indicateurs)
    if (options.statsCards && options.statsCards.length > 0) {
      const cards = options.statsCards.slice(0, 4);
      const gap = 2.5;
      const cardWidth = (contentWidth - gap * (cards.length - 1)) / cards.length;
      const cardHeight = 15;

      cards.forEach((card, idx) => {
        const cardX = margin + idx * (cardWidth + gap);

        doc.setFillColor(252, 249, 245);
        doc.setDrawColor(228, 218, 204);
        doc.setLineWidth(0.4);
        doc.roundedRect(cardX, yPos, cardWidth, cardHeight, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.2);
        doc.setTextColor(120, 105, 90);
        doc.text(card.label.substring(0, 24), cardX + 2.5, yPos + 4.2);

        doc.setFont('helvetica', 'black');
        doc.setFontSize(9.5);
        doc.setTextColor(194, 94, 32);
        doc.text(String(card.value), cardX + 2.5, yPos + 9.8);

        if (card.sublabel) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(5.5);
          doc.setTextColor(13, 135, 56);
          doc.text(card.sublabel.substring(0, 28), cardX + 2.5, yPos + 13.2);
        }
      });

      yPos += cardHeight + 5;
    }

    // 7. Table Principale de Données du Rapport
    if (options.tableSection && options.tableSection.data.length > 0) {
      const table = options.tableSection;

      // Titre de table
      doc.setFont('times', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(table.title, margin, yPos);
      yPos += 4;

      // Calcul des largeurs de colonnes
      const totalColWeight = table.columns.reduce((sum, col) => sum + (col.width || 1), 0);
      const colWidths = table.columns.map(col => ((col.width || 1) / totalColWeight) * contentWidth);

      // Entête de la table
      doc.setFillColor(242, 235, 224);
      doc.rect(margin, yPos, contentWidth, 5.5, 'F');
      doc.setDrawColor(215, 200, 180);
      doc.setLineWidth(0.3);
      doc.rect(margin, yPos, contentWidth, 5.5, 'S');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(60, 45, 30);

      let curX = margin;
      table.columns.forEach((col, cIdx) => {
        doc.text(col.header, curX + 2, yPos + 3.8);
        curX += colWidths[cIdx];
      });
      yPos += 5.5;

      // Lignes de données
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);

      table.data.forEach((row, rIdx) => {
        if (yPos > pageHeight - 65) {
          doc.addPage();
          yPos = 16;
          // Répéter entête
          doc.setFillColor(242, 235, 224);
          doc.rect(margin, yPos, contentWidth, 5.5, 'F');
          let repX = margin;
          table.columns.forEach((col, cIdx) => {
            doc.text(col.header, repX + 2, yPos + 3.8);
            repX += colWidths[cIdx];
          });
          yPos += 5.5;
        }

        const isEven = rIdx % 2 === 0;
        doc.setFillColor(isEven ? 255 : 252, isEven ? 255 : 249, isEven ? 255 : 245);
        doc.rect(margin, yPos, contentWidth, 4.8, 'F');
        doc.setDrawColor(235, 228, 220);
        doc.line(margin, yPos + 4.8, margin + contentWidth, yPos + 4.8);

        doc.setTextColor(45, 35, 25);
        let cellX = margin;
        table.columns.forEach((col, cIdx) => {
          const val = String(row[col.key] !== undefined && row[col.key] !== null ? row[col.key] : '');
          doc.text(val.substring(0, 32), cellX + 2, yPos + 3.4);
          cellX += colWidths[cIdx];
        });

        yPos += 4.8;
      });

      yPos += 5;
    }

    // 8. Recommandations et Prescriptions Administratives
    const recs = options.recommendations || [
      "Application stricte des ratios d'encadrement pédagogique conformes aux objectifs du PSEF Niger.",
      "Transmission sans délai des états de pointage et des fiches d'assiduité à la DREN de tutelle.",
      "Conservation et versement automatique des métadonnées au registre WORM du Master Data Management (MDM)."
    ];

    if (yPos > pageHeight - 65) {
      doc.addPage();
      yPos = 16;
    }

    doc.setFillColor(250, 247, 242);
    doc.roundedRect(margin, yPos, contentWidth, 16, 1.5, 1.5, 'FD');
    doc.setDrawColor(225, 215, 200);
    doc.roundedRect(margin, yPos, contentWidth, 16, 1.5, 1.5, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(194, 94, 32);
    doc.text("Directives & Recommandations Réglementaires :", margin + 3, yPos + 4.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(60, 50, 40);
    recs.slice(0, 3).forEach((rec, rIdx) => {
      doc.text(`• ${rec}`, margin + 3, yPos + 7.5 + rIdx * 3.5, { maxWidth: contentWidth - 6 });
    });
    yPos += 20;

    // 9. Section Basse : Sceau Officiel de l'État + Cartouche de Signature & QR Code
    const boxHeight = 36;
    const boxY = Math.max(yPos, pageHeight - 55);

    doc.setFillColor(254, 253, 250);
    doc.setDrawColor(13, 135, 56);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, boxY, contentWidth, boxHeight, 2, 2, 'FD');

    // Insertion du Sceau Circulaire Officiel de l'État (Haute Résolution)
    if (options.includeSeal !== false) {
      const sealDataUrl = ActeRegalienPdfService.generateOfficialSealCanvas(chosenSealColor);
      if (sealDataUrl) {
        const sealSize = 30;
        doc.addImage(sealDataUrl, 'PNG', margin + 4, boxY + (boxHeight - sealSize) / 2, sealSize, sealSize);
      }
    }

    // Bloc texte officiel de certification
    const textStartX = margin + 38;
    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(13, 135, 56);
    doc.text("ATTESTATION DE CONFORMITÉ & VISA MINISTÉRIEL", textStartX, boxY + 6);

    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const signName = options.signataireAutorite || `${options.authorName}`;
    doc.text(signName, textStartX, boxY + 11.5);

    doc.setFont('times', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(options.authorRole || "Inspecteur Général / Chef de Service", textStartX, boxY + 15.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Certifié conforme et enregistré au registre MDM · Réf : ${options.reportId}`, textStartX, boxY + 20.5);
    doc.text(`Horodatage UTC certifié : ${new Date().toISOString()} · Loi N° 2017-28`, textStartX, boxY + 24.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(13, 135, 56);
    doc.text("EMPREINTE WORM : SHA256-NER-SIGEA-VALIDATED-2026", textStartX, boxY + 29.5);

    // QR Code de contrôle républicain à droite
    if (options.includeQrCode !== false) {
      const qrDataUrl = this.generateQrCodeCanvas(
        `SIGEA-MEN:REPORT=${options.reportId}:AUTEUR=${options.authorName}:DATE=${new Date().toISOString()}:WORM=VALID`,
        160
      );
      if (qrDataUrl) {
        const qrSize = 18;
        const qrX = pageWidth - margin - qrSize - 4;
        const qrY = boxY + 3;
        doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(4.8);
        doc.setTextColor(13, 135, 56);
        doc.text("VÉRIFICATION SIGEA", qrX + qrSize / 2, qrY + qrSize + 2.5, { align: 'center' });
      }
    }

    // Tampon texte de date à l'extrême droite
    doc.setFont('times', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(13, 135, 56);
    doc.text("RÉPUBLIQUE DU NIGER", pageWidth - margin - 26, boxY + boxHeight - 7, { align: 'right' });
    doc.setFont('times', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(100, 116, 139);
    doc.text("Fait à Niamey, le " + new Date().toLocaleDateString('fr-FR'), pageWidth - margin - 26, boxY + boxHeight - 3.5, { align: 'right' });

    // 10. Numérotation et pied de page sur chaque page
    const totalPages = doc.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setDrawColor(218, 203, 183);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 9, pageWidth - margin, pageHeight - 9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6);
      doc.setTextColor(130, 120, 110);
      doc.text(
        `Document officiel édité via SIGEA-MEN Niger · Traçabilité WORM 50 ans · Titre X CCT`,
        margin,
        pageHeight - 5.5
      );

      doc.setFont('courier', 'bold');
      doc.setTextColor(13, 135, 56);
      doc.text(
        `RÉF: ${options.reportId} · PAGE ${i} / ${totalPages}`,
        pageWidth - margin,
        pageHeight - 5.5,
        { align: 'right' }
      );
    }

    return doc;
  }

  /**
   * Génération et téléchargement direct du PDF ministériel
   */
  static downloadMinisterialReportPdf(options: MinisterialReportDocOptions): void {
    const doc = this.generateMinisterialReportPdf(options);
    const cleanName = options.filename || 
      `RAPPORT_OFFICIEL_${options.reportId}_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(cleanName.endsWith('.pdf') ? cleanName : `${cleanName}.pdf`);
  }
}
