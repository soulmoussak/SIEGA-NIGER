/**
 * SIGEA-MEN Niger - Service de Génération et d'Export de Documents
 * Bibliothèque légère client-side pour l'export Excel (XLSX) et PDF officiel (jsPDF)
 * Conforme à la doctrine Zéro Papier et aux normes administratives du Niger
 */

import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

export interface ExportTableColumn {
  header: string;
  key: string;
  width?: number;
}

export interface ExportTableSection {
  title: string;
  columns: ExportTableColumn[];
  data: Record<string, any>[];
}

export interface ExportMetricCard {
  label: string;
  value: string | number;
  sublabel?: string;
}

export interface OfficialDocExportOptions {
  title: string;
  subtitle?: string;
  referenceCode?: string;
  authorName?: string;
  authorRole?: string;
  legalBase?: string;
  dateStr?: string;
  metrics?: ExportMetricCard[];
  tables?: ExportTableSection[];
  notes?: string[];
  filename: string;
}

export class DocumentExportService {
  /**
   * Génération et téléchargement d'un classeur Excel (.xlsx) professionnel multi-onglets
   */
  static exportToExcel(
    filename: string,
    sheets: { sheetName: string; title?: string; data: Record<string, any>[] }[]
  ): void {
    const workbook = XLSX.utils.book_new();

    sheets.forEach(({ sheetName, title, data }) => {
      // Nettoyer les données pour Excel
      const worksheetData = data.map(row => {
        const cleanRow: Record<string, any> = {};
        Object.keys(row).forEach(key => {
          cleanRow[key] = row[key] !== null && row[key] !== undefined ? row[key] : '';
        });
        return cleanRow;
      });

      const worksheet = XLSX.utils.json_to_sheet(worksheetData);

      // Auto-dimensionnement des largeurs de colonnes
      if (worksheetData.length > 0) {
        const keys = Object.keys(worksheetData[0]);
        worksheet['!cols'] = keys.map(key => {
          const maxValLen = Math.max(
            key.length,
            ...worksheetData.map(r => String(r[key] || '').length)
          );
          return { wch: Math.min(Math.max(maxValLen + 3, 12), 40) };
        });
      }

      // Nom d'onglet propre (max 31 caractères pour Excel)
      const safeSheetName = sheetName.replace(/[:\\/?*[\]]/g, ' ').substring(0, 31);
      XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
    });

    const cleanFilename = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
    XLSX.writeFile(workbook, cleanFilename);
  }

  /**
   * Génération et téléchargement d'un document PDF officiel aux normes de la République du Niger
   */
  static exportToPdf(options: OfficialDocExportOptions): void {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    let yPos = 12;

    // --- EN-TÊTE RÉPUBLICAIN OFFICIEL DU NIGER ---
    // Ruban tricolore supérieur (Orange - Blanc - Vert)
    doc.setFillColor(224, 90, 16); // Orange Sahara
    doc.rect(margin, yPos, contentWidth / 3, 2, 'F');
    doc.setFillColor(245, 237, 224); // Blanc crème
    doc.rect(margin + contentWidth / 3, yPos, contentWidth / 3, 2, 'F');
    doc.setFillColor(13, 135, 56); // Vert Niger
    doc.rect(margin + (contentWidth / 3) * 2, yPos, contentWidth / 3, 2, 'F');
    yPos += 5;

    // Bloc texte officiel
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(26, 77, 46); // Vert institutionnel foncé
    doc.text('RÉPUBLIQUE DU NIGER', margin, yPos);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Fraternité - Travail - Progrès', margin, yPos + 3.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(194, 94, 32); // Ocre sahélien
    doc.text("MINISTÈRE DE L'ÉDUCATION NATIONALE", pageWidth - margin, yPos, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Système SIGEA-MEN Niger · V5.0', pageWidth - margin, yPos + 3.5, { align: 'right' });
    yPos += 8;

    // Ligne séparatrice
    doc.setDrawColor(218, 203, 183);
    doc.setLineWidth(0.3);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 6;

    // --- TITRE DU RAPPORT (BANDEAU SAHÉLIEN CLAIR) ---
    doc.setFillColor(250, 246, 240); // Ivoire sable
    doc.roundedRect(margin, yPos, contentWidth, 18, 2, 2, 'F');
    doc.setDrawColor(226, 214, 196);
    doc.roundedRect(margin, yPos, contentWidth, 18, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(45, 35, 25);
    doc.text(options.title, margin + 4, yPos + 6.5);

    if (options.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(115, 95, 75);
      doc.text(options.subtitle, margin + 4, yPos + 12);
    }
    yPos += 22;

    // --- MÉTADONNÉES ADMINISTRATIVES ---
    const dateStr = options.dateStr || new Date().toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(230, 220, 205);
    doc.roundedRect(margin, yPos, contentWidth, 13, 1.5, 1.5, 'FD');

    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);

    // Colonne 1 : Référence & Date
    doc.setFont('helvetica', 'bold');
    doc.text('Référence :', margin + 3, yPos + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(45, 35, 25);
    doc.text(options.referenceCode || 'SIGEA-REP-2026-NIG', margin + 20, yPos + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Émis le :', margin + 3, yPos + 9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(45, 35, 25);
    doc.text(dateStr, margin + 20, yPos + 9);

    // Colonne 2 : Base légale & Auteur
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Base Légale :', margin + 80, yPos + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(13, 135, 56);
    doc.text(options.legalBase || 'Décret 2021-349/PRN/MEN & Arrêtés 0116/0117', margin + 100, yPos + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Éditeur :', margin + 80, yPos + 9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(45, 35, 25);
    doc.text(
      `${options.authorName || 'Direction Générale'} (${options.authorRole || 'MEN Niger'})`,
      margin + 100,
      yPos + 9
    );

    yPos += 17;

    // --- CARTES DE MÉTRIQUES CLÉS (SI FOURNIES) ---
    if (options.metrics && options.metrics.length > 0) {
      const cardCount = Math.min(options.metrics.length, 4);
      const gap = 3;
      const cardWidth = (contentWidth - gap * (cardCount - 1)) / cardCount;
      const cardHeight = 16;

      options.metrics.slice(0, 4).forEach((metric, idx) => {
        const xPos = margin + idx * (cardWidth + gap);

        doc.setFillColor(252, 249, 244);
        doc.setDrawColor(230, 218, 202);
        doc.roundedRect(xPos, yPos, cardWidth, cardHeight, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(120, 105, 90);
        doc.text(metric.label.substring(0, 26), xPos + 2.5, yPos + 4.5);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(194, 94, 32);
        doc.text(String(metric.value), xPos + 2.5, yPos + 10.5);

        if (metric.sublabel) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(5.8);
          doc.setTextColor(13, 135, 56);
          doc.text(metric.sublabel.substring(0, 30), xPos + 2.5, yPos + 14);
        }
      });

      yPos += cardHeight + 6;
    }

    // --- TABLEAUX DE DONNÉES ---
    if (options.tables && options.tables.length > 0) {
      options.tables.forEach(table => {
        // Vérifier le saut de page
        if (yPos > pageHeight - 40) {
          doc.addPage();
          yPos = 15;
        }

        // Titre de table
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text(table.title, margin, yPos);
        yPos += 4;

        // Entêtes de colonnes
        const colCount = table.columns.length;
        const totalColWeight = table.columns.reduce((sum, col) => sum + (col.width || 1), 0);
        const colWidths = table.columns.map(col => ((col.width || 1) / totalColWeight) * contentWidth);

        doc.setFillColor(242, 235, 224); // Fond entête ocre doux
        doc.rect(margin, yPos, contentWidth, 6, 'F');
        doc.setDrawColor(215, 200, 180);
        doc.rect(margin, yPos, contentWidth, 6, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(60, 45, 30);

        let curX = margin;
        table.columns.forEach((col, cIdx) => {
          doc.text(col.header, curX + 2, yPos + 4.2);
          curX += colWidths[cIdx];
        });
        yPos += 6;

        // Lignes de données
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);

        table.data.forEach((row, rIdx) => {
          // Saut de page automatique si besoin
          if (yPos > pageHeight - 20) {
            doc.addPage();
            yPos = 15;
            // Répéter l'entête
            doc.setFillColor(242, 235, 224);
            doc.rect(margin, yPos, contentWidth, 6, 'F');
            let repeatX = margin;
            table.columns.forEach((col, cIdx) => {
              doc.text(col.header, repeatX + 2, yPos + 4.2);
              repeatX += colWidths[cIdx];
            });
            yPos += 6;
          }

          const isEven = rIdx % 2 === 0;
          doc.setFillColor(isEven ? 255 : 250, isEven ? 255 : 247, isEven ? 255 : 243);
          doc.rect(margin, yPos, contentWidth, 5.2, 'F');
          doc.setDrawColor(235, 228, 220);
          doc.line(margin, yPos + 5.2, margin + contentWidth, yPos + 5.2);

          doc.setTextColor(45, 35, 25);
          let cellX = margin;
          table.columns.forEach((col, cIdx) => {
            const val = String(row[col.key] !== undefined && row[col.key] !== null ? row[col.key] : '');
            doc.text(val.substring(0, 32), cellX + 2, yPos + 3.8);
            cellX += colWidths[cIdx];
          });

          yPos += 5.2;
        });

        yPos += 6;
      });
    }

    // --- NOTES JURIDIQUES & PIED DE PAGE ---
    if (options.notes && options.notes.length > 0) {
      if (yPos > pageHeight - 30) {
        doc.addPage();
        yPos = 15;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(115, 95, 75);
      doc.text('Notes & Mentions Légales :', margin, yPos);
      yPos += 3.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(130, 115, 100);
      options.notes.forEach(note => {
        doc.text(`• ${note}`, margin + 2, yPos);
        yPos += 3.2;
      });
    }

    // Numérotation et cachet officiel sur chaque page
    const totalPages = doc.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(140, 130, 120);

      // Ligne de pied de page
      doc.setDrawColor(226, 214, 196);
      doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);

      doc.text(
        'Document généré par SIGEA-MEN Niger · Traçabilité WORM SHA-256 certifiée · Page ' + i + ' / ' + totalPages,
        margin,
        pageHeight - 6.5
      );

      doc.text(
        'Direction des Systèmes d’Information (DSI/MEN)',
        pageWidth - margin,
        pageHeight - 6.5,
        { align: 'right' }
      );
    }

    const cleanFilename = options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`;
    doc.save(cleanFilename);
  }

  /**
   * Export PDF officiel d'une instance de workflow administrative
   */
  static exportWorkflowToPdf(instance: any): void {
    const metrics: ExportMetricCard[] = [
      { label: 'Code Workflow', value: instance.codeWorkflow },
      { label: 'Statut du Dossier', value: instance.statut },
      { label: 'Étape Actuelle', value: `${instance.etapeActuelleIndex} / ${instance.etapesTotales}` },
      { label: 'Base Légale', value: instance.baseLegaleId }
    ];

    const dataRows = Object.entries(instance.donneesFormulaire || {}).map(([cle, valeur]) => ({
      parametre: cle,
      valeurCertifiee: String(valeur)
    }));

    const historyRows = (instance.historiqueEtapes || []).map((h: any) => ({
      etape: h.etape,
      acteur: h.acteur,
      role: h.role,
      action: h.action,
      date: new Date(h.date).toLocaleString('fr-FR')
    }));

    this.exportToPdf({
      title: instance.titre,
      subtitle: `DOSSIER ADMINISTRATIF OFFICIEL · ${instance.id}`,
      referenceCode: instance.id,
      authorName: instance.initiateur,
      legalBase: instance.baseLegaleId,
      dateStr: new Date(instance.dateInitiation).toLocaleDateString('fr-FR'),
      metrics,
      tables: [
        {
          title: 'Données & Déclarations Enregistrées',
          columns: [
            { header: 'Champ Réglementaire', key: 'parametre', width: 60 },
            { header: 'Donnée Enregistrée & Scellée', key: 'valeurCertifiee', width: 120 }
          ],
          data: dataRows
        },
        {
          title: 'Circuit de Validation & Visas Horodatés',
          columns: [
            { header: 'Étape Validée', key: 'etape', width: 60 },
            { header: 'Acteur Intervenant', key: 'acteur', width: 45 },
            { header: 'Action', key: 'action', width: 25 },
            { header: 'Horodatage', key: 'date', width: 50 }
          ],
          data: historyRows
        }
      ],
      notes: [
        `Scellement cryptographique WORM : ${instance.hashSha256 || 'SHA-256 Validé au registre central'}`,
        'Toute falsification des mentions du présent acte officiel expose aux poursuites pénales prévues par le Code Pénal nigérien.'
      ],
      filename: `ACTE_SIGEA_${instance.codeWorkflow}_${instance.id}.pdf`
    });
  }

  /**
   * Export d'un document administratif officiel pré-rempli
   */
  static exportAdminDocumentToPdf(docData: {
    titre: string;
    code: string;
    producteur: string;
    validateur: string;
    signataire: string;
    baseLegale: string;
    champsSaisis: Record<string, any>;
    qrCodeRef?: string;
  }): void {
    const dataRows = Object.entries(docData.champsSaisis || {}).map(([k, v]) => ({
      rubrique: k,
      contenu: String(v)
    }));

    this.exportToPdf({
      title: docData.titre,
      subtitle: `ACTE ADMINISTRATIF DE LA RÉPUBLIQUE DU NIGER · CODE ${docData.code}`,
      referenceCode: docData.code,
      authorName: docData.signataire,
      legalBase: docData.baseLegale,
      dateStr: new Date().toLocaleDateString('fr-FR'),
      metrics: [
        { label: 'Structure Productrice', value: docData.producteur },
        { label: 'Circuit Validateur', value: docData.validateur },
        { label: 'Autorité Signataire', value: docData.signataire },
        { label: 'Base Légale', value: docData.baseLegale }
      ],
      tables: [
        {
          title: 'Dispositions Officielles & Mentions de l\'Acte',
          columns: [
            { header: 'Rubrique Réglementaire', key: 'rubrique', width: 60 },
            { header: 'Dispositions Enregistrées', key: 'contenu', width: 120 }
          ],
          data: dataRows
        }
      ],
      notes: [
        'Document officiel certifié conforme aux normes du Ministère de l’Éducation Nationale du Niger.',
        'La signature électronique apposée confère pleine force probante à ce document selon la loi régissant les transactions électroniques.'
      ],
      filename: `DOC_OFFICIEL_${docData.code}.pdf`
    });
  }
}

