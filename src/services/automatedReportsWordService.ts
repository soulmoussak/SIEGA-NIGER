/**
 * SIGEA-MEN Niger - Générateur Microsoft Word (.docx) 100% Éditable
 * pour les Rapports Périodiques et Annuels Académiques Automatisés par Acteur.
 * Permet à chaque acteur et au Comité Chargé des Rapports Nationaux de réviser,
 * enrichir et valider le document officiel avec en-tête de la République du Niger.
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  WidthType,
  BorderStyle,
  Header,
  Footer,
  PageNumber
} from 'docx';
import { AutomatedPeriodicReport } from './automatedReportsService';

export class AutomatedReportsWordService {
  private static readonly COLOR_EMERALD = '0D8738';
  private static readonly COLOR_AMBER = 'C25E20';
  private static readonly COLOR_SLATE_DARK = '0F172A';
  private static readonly COLOR_SLATE_LIGHT = 'F8FAFC';
  private static readonly COLOR_WHITE = 'FFFFFF';
  private static readonly COLOR_BORDER = 'CBD5E1';

  private static createCell(
    text: string,
    options: { isHeader?: boolean; widthPct?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; bg?: string; bold?: boolean } = {}
  ): TableCell {
    const isHeader = Boolean(options.isHeader);
    const bg = options.bg || (isHeader ? this.COLOR_EMERALD : this.COLOR_WHITE);
    const color = isHeader ? this.COLOR_WHITE : this.COLOR_SLATE_DARK;

    return new TableCell({
      width: { size: options.widthPct || 25, type: WidthType.PERCENTAGE },
      shading: { fill: bg },
      margins: { top: 110, bottom: 110, left: 130, right: 130 },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 1, color: this.COLOR_BORDER },
        bottom: { style: BorderStyle.SINGLE, size: 1, color: this.COLOR_BORDER },
        left: { style: BorderStyle.SINGLE, size: 1, color: this.COLOR_BORDER },
        right: { style: BorderStyle.SINGLE, size: 1, color: this.COLOR_BORDER }
      },
      children: [
        new Paragraph({
          alignment: options.align || AlignmentType.LEFT,
          children: [
            new TextRun({
              text: String(text || '—'),
              bold: isHeader || Boolean(options.bold),
              color,
              size: isHeader ? 19 : 18,
              font: 'Calibri'
            })
          ]
        })
      ]
    });
  }

  private static createSectionHeading(num: string, title: string): Paragraph {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 260, after: 100 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: this.COLOR_EMERALD }
      },
      children: [
        new TextRun({
          text: `${num}. ${title}`,
          bold: true,
          color: this.COLOR_EMERALD,
          size: 24,
          font: 'Calibri'
        })
      ]
    });
  }

  private static createMultiLineParagraphs(body: string): Paragraph[] {
    const lines = (body || '').split('\n').filter((l) => l.trim().length > 0);
    if (lines.length === 0) {
      return [
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: 'Section ouverte à révision par l\'acteur.', italics: true, size: 20, font: 'Calibri' })]
        })
      ];
    }
    return lines.map(
      (line) =>
        new Paragraph({
          spacing: { after: 90 },
          children: [
            new TextRun({
              text: line.trim(),
              size: 21,
              color: this.COLOR_SLATE_DARK,
              font: 'Calibri'
            })
          ]
        })
    );
  }

  public static buildDocxDocument(report: AutomatedPeriodicReport): Document {
    const deadlineFr = new Date(report.delaiAttributionDate).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    const generatedFr = new Date(report.generatedAtIso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const metaRows: [string, string, string, string][] = [
      ['Référence Officielle', report.referenceOfficielle, 'Périodicité', report.periodicityLabel],
      ['Année Académique', report.academicYear, 'Période Couverte', report.periodeCibleLabel],
      ['Acteur Rédacteur / Validateur', report.actorName, 'Structure', report.structureNom],
      ['Délai Attribué Transmission', deadlineFr, 'Statut Validation', report.stage.replace(/_/g, ' ')],
      ['Sources Données Plateforme', report.dataSources.join(' · '), 'Date Synthèse Auto', generatedFr]
    ];

    const kpiRows = [
      new TableRow({
        tableHeader: true,
        children: [
          this.createCell('Indicateur Clé Agrégé', { isHeader: true, widthPct: 30 }),
          this.createCell('Réalisation Plateforme', { isHeader: true, widthPct: 20, align: AlignmentType.RIGHT }),
          this.createCell('Cible Stratégique', { isHeader: true, widthPct: 16, align: AlignmentType.RIGHT }),
          this.createCell('Écart / Observation', { isHeader: true, widthPct: 16, align: AlignmentType.RIGHT }),
          this.createCell('Module Source', { isHeader: true, widthPct: 18 })
        ]
      }),
      ...report.kpisSnapshot.map(
        (k, idx) =>
          new TableRow({
            children: [
              this.createCell(k.indicateur, {
                widthPct: 30,
                bold: true,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(k.realise, {
                widthPct: 20,
                align: AlignmentType.RIGHT,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(k.cible, {
                widthPct: 16,
                align: AlignmentType.RIGHT,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(k.ecart, {
                widthPct: 16,
                align: AlignmentType.RIGHT,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(k.sourceModule, {
                widthPct: 18,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              })
            ]
          })
      )
    ];

    const revisionRows = [
      new TableRow({
        tableHeader: true,
        children: [
          this.createCell('Horodatage', { isHeader: true, widthPct: 20 }),
          this.createCell('Intervenant / Rôle', { isHeader: true, widthPct: 28 }),
          this.createCell('Action Réalisée', { isHeader: true, widthPct: 26 }),
          this.createCell('Note / Visa', { isHeader: true, widthPct: 26 })
        ]
      }),
      ...report.revisionHistory.slice(0, 8).map(
        (rev, idx) =>
          new TableRow({
            children: [
              this.createCell(new Date(rev.dateIso).toLocaleString('fr-FR'), {
                widthPct: 20,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(`${rev.auteur} (${rev.role})`, {
                widthPct: 28,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(rev.action, {
                widthPct: 26,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              }),
              this.createCell(rev.commentaire, {
                widthPct: 26,
                bg: idx % 2 === 1 ? this.COLOR_SLATE_LIGHT : this.COLOR_WHITE
              })
            ]
          })
      )
    ];

    return new Document({
      creator: 'SIGEA-MEN Niger — Comité des Rapports Nationaux',
      title: report.titre,
      description: `Document Word éditable (${report.periodicityLabel}) pour révision acteur et validation Comité National`,
      sections: [
        {
          properties: {},
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "RÉPUBLIQUE DU NIGER  ·  MINISTÈRE DE L'ÉDUCATION NATIONALE, DE L'ALPHABÉTISATION ET DE LA PROMOTION DES LANGUES",
                      bold: true,
                      size: 16,
                      color: this.COLOR_EMERALD,
                      font: 'Calibri'
                    })
                  ]
                })
              ]
            })
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `SIGEA-MEN · Réf : ${report.referenceOfficielle} · Éditable pour révision acteur & Comité National · Page `,
                      size: 16,
                      color: '64748B',
                      font: 'Calibri'
                    }),
                    new TextRun({ children: [PageNumber.CURRENT], size: 16, font: 'Calibri' }),
                    new TextRun({ text: ' / ', size: 16, font: 'Calibri' }),
                    new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, font: 'Calibri' })
                  ]
                })
              ]
            })
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 60 },
              children: [
                new TextRun({
                  text: 'RÉPUBLIQUE DU NIGER',
                  bold: true,
                  size: 28,
                  color: this.COLOR_EMERALD,
                  font: 'Calibri'
                })
              ]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 140 },
              children: [
                new TextRun({
                  text: "Fraternité - Travail - Progrès\nMINISTÈRE DE L'ÉDUCATION NATIONALE, DE L'ALPHABÉTISATION ET DE LA PROMOTION DES LANGUES",
                  bold: true,
                  size: 20,
                  color: this.COLOR_AMBER,
                  font: 'Calibri'
                })
              ]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 120, after: 180 },
              children: [
                new TextRun({
                  text: report.titre.toUpperCase(),
                  bold: true,
                  size: 26,
                  color: this.COLOR_SLATE_DARK,
                  font: 'Calibri'
                })
              ]
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: metaRows.map(
                ([k1, v1, k2, v2]) =>
                  new TableRow({
                    children: [
                      this.createCell(k1, { widthPct: 22, bold: true, bg: this.COLOR_SLATE_LIGHT }),
                      this.createCell(v1, { widthPct: 28 }),
                      this.createCell(k2, { widthPct: 22, bold: true, bg: this.COLOR_SLATE_LIGHT }),
                      this.createCell(v2, { widthPct: 28 })
                    ]
                  })
              )
            }),

            this.createSectionHeading('1', 'Synthèse Exécutive (Zone Éditable Acteur)'),
            ...this.createMultiLineParagraphs(report.syntheseExecutive),

            this.createSectionHeading('2', 'Indicateurs Clés Consolidés depuis la Plateforme SIGEA'),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: kpiRows
            }),

            this.createSectionHeading('3', 'Réalisations & Activités Produites par la Structure'),
            ...this.createMultiLineParagraphs(report.realisationsClefs),

            this.createSectionHeading('4', 'Difficultés, Alertes & Goulots d\'Étranglement Identifiés'),
            ...this.createMultiLineParagraphs(report.difficultesIdentifiees),

            this.createSectionHeading('5', 'Recommandations Opérationnelles & Plan d\'Action'),
            ...this.createMultiLineParagraphs(report.recommandations),

            this.createSectionHeading('6', 'Avis de l\'Acteur & Observations du Comité Chargé des Rapports Nationaux'),
            new Paragraph({
              spacing: { after: 80 },
              children: [
                new TextRun({ text: 'Avis & Certification de l\'Acteur : ', bold: true, size: 20, font: 'Calibri' }),
                new TextRun({
                  text: report.avisActeur || '[À compléter par l\'acteur avant validation et transmission]',
                  size: 20,
                  font: 'Calibri'
                })
              ]
            }),
            new Paragraph({
              spacing: { after: 140 },
              children: [
                new TextRun({
                  text: 'Visa Comité Chargé des Rapports Nationaux : ',
                  bold: true,
                  size: 20,
                  font: 'Calibri'
                }),
                new TextRun({
                  text:
                    report.observationComiteNational ||
                    '[En attente d\'examen et d\'homologation par le Comité National]',
                  size: 20,
                  font: 'Calibri'
                })
              ]
            }),

            this.createSectionHeading('7', 'Journal d\'Audit & Historique des Révisions'),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: revisionRows
            })
          ]
        }
      ]
    });
  }

  public static async downloadEditableWordReport(report: AutomatedPeriodicReport): Promise<void> {
    const doc = this.buildDocxDocument(report);
    const blob = await Packer.toBlob(doc);
    const cleanRef = report.id.replace(/[^A-Za-z0-9_-]/g, '_');
    const filename = `SIGEA_MEN_${cleanRef}_${report.academicYear}.docx`;

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }
}
